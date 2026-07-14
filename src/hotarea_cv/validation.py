"""Read-only annotation validation and validation-report generation."""

from __future__ import annotations

import json
import math
import os
import tempfile
from collections.abc import Mapping, Sequence
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import cv2
import numpy as np

from hotarea_cv.errors import OutputWriteError
from hotarea_cv.list_boundary_validation import validate_list_boundaries
from hotarea_cv.models import BBox

_ROOT_REQUIRED = ("version", "image", "items", "metadata")
_IMAGE_REQUIRED = ("path", "width", "height")
_IMAGE_ALLOWED = (*_IMAGE_REQUIRED, "sha256")
_METADATA_REQUIRED = ("created_by", "created_at", "updated_at")
_METADATA_ALLOWED = (*_METADATA_REQUIRED, "schema")
_ITEM_REQUIRED = (
    "id",
    "class",
    "scene_type",
    "interactive",
    "action",
    "visual_bbox",
    "hit_bbox",
    "issue_type",
    "quality",
    "notes",
)
_BBOX_REQUIRED = ("x", "y", "width", "height")


class ValidationInputError(RuntimeError):
    """The annotation file could not be read as a JSON object."""


def _utc_now() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds").replace("+00:00", "Z")


def _result(
    severity: str,
    code: str,
    message: str,
    path: str,
    *,
    item_id: str | None = None,
    bbox_kind: str | None = None,
) -> dict[str, Any]:
    value: dict[str, Any] = {
        "severity": severity,
        "code": code,
        "message": message,
        "path": path,
    }
    if item_id is not None:
        value["item_id"] = item_id
    if bbox_kind is not None:
        value["bbox_kind"] = bbox_kind
    return value


def _missing(
    results: list[dict[str, Any]],
    value: Mapping[str, Any],
    fields: Sequence[str],
    path: str,
) -> None:
    for field in fields:
        if field not in value:
            results.append(
                _result(
                    "error",
                    "missing_field",
                    f"缺少必填字段：{field}",
                    f"{path}/{field}",
                )
            )


def _unknown(
    results: list[dict[str, Any]],
    value: Mapping[str, Any],
    fields: Sequence[str],
    path: str,
) -> None:
    allowed = set(fields)
    for field in value:
        if field not in allowed:
            results.append(
                _result(
                    "error",
                    "unknown_field",
                    f"schema 不允许额外字段：{field}",
                    f"{path}/{field}",
                )
            )


def _number(value: Any) -> float | None:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    number = float(value)
    return number if math.isfinite(number) else None


def _bbox(value: Any) -> BBox | None:
    if not isinstance(value, Mapping):
        return None
    numbers = [_number(value.get(field)) for field in _BBOX_REQUIRED]
    if any(number is None for number in numbers):
        return None
    x, y, width, height = (round(number) for number in numbers if number is not None)
    if width <= 0 or height <= 0:
        return None
    return BBox(x, y, width, height)


def _read_json(path: Path) -> dict[str, Any]:
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, UnicodeError, json.JSONDecodeError) as error:
        raise ValidationInputError(f"无法读取 annotation JSON：{path}") from error
    if not isinstance(payload, dict):
        raise ValidationInputError("annotation JSON 顶层必须是对象。")
    return payload


def _read_image(path: Path) -> np.ndarray | None:
    try:
        encoded = np.fromfile(path, dtype=np.uint8)
    except OSError:
        return None
    if not encoded.size:
        return None
    return cv2.imdecode(encoded, cv2.IMREAD_UNCHANGED)


def _resolve_image_path(
    annotation_path: Path,
    annotation: Mapping[str, Any],
    image_override: str | Path | None,
) -> tuple[str, Path | None]:
    if image_override is not None:
        raw = str(image_override)
    else:
        image = annotation.get("image")
        raw = str(image.get("path", "")) if isinstance(image, Mapping) else ""
    if not raw:
        return "<missing>", None
    path = Path(raw)
    if not path.is_absolute():
        path = annotation_path.parent / path
    return str(path), path


def _declared_dimensions(annotation: Mapping[str, Any]) -> tuple[int | None, int | None]:
    image = annotation.get("image")
    if not isinstance(image, Mapping):
        return None, None
    width = _number(image.get("width"))
    height = _number(image.get("height"))
    if width is None or height is None or width <= 0 or height <= 0:
        return None, None
    return round(width), round(height)


def _validate_structure(annotation: Mapping[str, Any], results: list[dict[str, Any]]) -> None:
    _missing(results, annotation, _ROOT_REQUIRED, "")
    _unknown(results, annotation, _ROOT_REQUIRED, "")
    if "version" in annotation and annotation["version"] != "1.0.0":
        results.append(
            _result("error", "invalid_value", "version 必须是 1.0.0。", "/version")
        )

    image = annotation.get("image")
    if isinstance(image, Mapping):
        _missing(results, image, _IMAGE_REQUIRED, "/image")
        _unknown(results, image, _IMAGE_ALLOWED, "/image")
    elif "image" in annotation:
        results.append(
            _result("error", "invalid_type", "image 必须是对象。", "/image")
        )

    metadata = annotation.get("metadata")
    if isinstance(metadata, Mapping):
        _missing(results, metadata, _METADATA_REQUIRED, "/metadata")
        _unknown(results, metadata, _METADATA_ALLOWED, "/metadata")
    elif "metadata" in annotation:
        results.append(
            _result("error", "invalid_type", "metadata 必须是对象。", "/metadata")
        )

    items = annotation.get("items")
    if "items" in annotation and (
        not isinstance(items, Sequence) or isinstance(items, (str, bytes))
    ):
        results.append(
            _result("error", "invalid_type", "items 必须是数组。", "/items")
        )


def _validate_bbox(
    value: Any,
    *,
    path: str,
    item_id: str | None,
    bbox_kind: str,
    image_width: int | None,
    image_height: int | None,
    results: list[dict[str, Any]],
) -> BBox | None:
    if not isinstance(value, Mapping):
        results.append(
            _result(
                "error",
                "invalid_bbox",
                f"{bbox_kind} 必须是 bbox 对象。",
                path,
                item_id=item_id,
                bbox_kind=bbox_kind,
            )
        )
        return None
    _missing(results, value, _BBOX_REQUIRED, path)
    _unknown(results, value, _BBOX_REQUIRED, path)
    bbox = _bbox(value)
    if bbox is None:
        results.append(
            _result(
                "error",
                "invalid_bbox",
                f"{bbox_kind} 必须包含有限数值且宽高为正。",
                path,
                item_id=item_id,
                bbox_kind=bbox_kind,
            )
        )
        return None

    if bbox.width < 4 or bbox.height < 4:
        results.append(
            _result(
                "warning",
                "bbox_too_small",
                f"{bbox_kind} 边长小于 4px，请确认是否为噪声或误框。",
                path,
                item_id=item_id,
                bbox_kind=bbox_kind,
            )
        )
    if image_width is not None and image_height is not None:
        if (
            bbox.x < 0
            or bbox.y < 0
            or bbox.right > image_width
            or bbox.bottom > image_height
        ):
            results.append(
                _result(
                    "error",
                    "bbox_out_of_bounds",
                    f"{bbox_kind} 超出声明的图片边界。",
                    path,
                    item_id=item_id,
                    bbox_kind=bbox_kind,
                )
            )
        elif (
            bbox.x <= 1
            or bbox.y <= 1
            or bbox.right >= image_width - 1
            or bbox.bottom >= image_height - 1
        ):
            results.append(
                _result(
                    "info",
                    "edge_risk",
                    f"{bbox_kind} 贴近图片边缘，请确认是否为 partial。",
                    path,
                    item_id=item_id,
                    bbox_kind=bbox_kind,
                )
            )
    return bbox


def _intersection(first: BBox, second: BBox) -> int:
    width = max(0, min(first.right, second.right) - max(first.x, second.x))
    height = max(0, min(first.bottom, second.bottom) - max(first.y, second.y))
    return width * height


def _iou(first: BBox, second: BBox) -> float:
    intersection = _intersection(first, second)
    union = first.area + second.area - intersection
    return intersection / union if union else 0.0


def _validate_visual_hit_alignment(
    item_index: int,
    item_id: str | None,
    visual: BBox,
    hit: BBox,
    results: list[dict[str, Any]],
) -> None:
    center_delta = math.hypot(
        (visual.x + visual.width / 2) - (hit.x + hit.width / 2),
        (visual.y + visual.height / 2) - (hit.y + hit.height / 2),
    )
    scale = max(visual.width, visual.height, 1)
    area_ratio = hit.area / visual.area
    if _iou(visual, hit) < 0.25 or center_delta / scale > 0.50 or not 0.25 <= area_ratio <= 4:
        results.append(
            _result(
                "warning",
                "hit_visual_offset",
                "visual_bbox 与 hit_bbox 明显偏离，请分别人工确认。",
                f"/items/{item_index}/hit_bbox",
                item_id=item_id,
                bbox_kind="hit_bbox",
            )
        )


def _validate_overlaps(
    boxes: Sequence[tuple[int, str | None, BBox]],
    bbox_kind: str,
    results: list[dict[str, Any]],
) -> None:
    for position, (first_index, _first_id, first) in enumerate(boxes):
        for second_index, second_id, second in boxes[position + 1 :]:
            intersection = _intersection(first, second)
            smaller = min(first.area, second.area)
            if not smaller or intersection / smaller < 0.80:
                continue
            results.append(
                _result(
                    "warning",
                    "bbox_overlap",
                    (
                        f"{bbox_kind} 与 items[{first_index}] 严重重叠；"
                        "请确认是否把父容器和独立动作同时标注。"
                    ),
                    f"/items/{second_index}/{bbox_kind}",
                    item_id=second_id,
                    bbox_kind=bbox_kind,
                )
            )


def _validate_items(
    annotation: Mapping[str, Any],
    image_width: int | None,
    image_height: int | None,
    results: list[dict[str, Any]],
) -> list[Mapping[str, Any]]:
    raw_items = annotation.get("items")
    if not isinstance(raw_items, Sequence) or isinstance(raw_items, (str, bytes)):
        return []
    items = [item for item in raw_items if isinstance(item, Mapping)]
    ids: set[str] = set()
    visual_boxes: list[tuple[int, str | None, BBox]] = []
    hit_boxes: list[tuple[int, str | None, BBox]] = []

    for index, raw_item in enumerate(raw_items):
        item_path = f"/items/{index}"
        if not isinstance(raw_item, Mapping):
            results.append(
                _result("error", "invalid_type", "annotation item 必须是对象。", item_path)
            )
            continue
        _missing(results, raw_item, _ITEM_REQUIRED, item_path)
        _unknown(results, raw_item, _ITEM_REQUIRED, item_path)
        raw_id = raw_item.get("id")
        item_id = raw_id if isinstance(raw_id, str) and raw_id else None
        if item_id is not None:
            if item_id in ids:
                results.append(
                    _result(
                        "error",
                        "duplicate_id",
                        f"重复的 annotation item id：{item_id}",
                        f"{item_path}/id",
                        item_id=item_id,
                    )
                )
            ids.add(item_id)

        visual = _validate_bbox(
            raw_item.get("visual_bbox"),
            path=f"{item_path}/visual_bbox",
            item_id=item_id,
            bbox_kind="visual_bbox",
            image_width=image_width,
            image_height=image_height,
            results=results,
        )
        hit = _validate_bbox(
            raw_item.get("hit_bbox"),
            path=f"{item_path}/hit_bbox",
            item_id=item_id,
            bbox_kind="hit_bbox",
            image_width=image_width,
            image_height=image_height,
            results=results,
        )
        if visual is not None:
            visual_boxes.append((index, item_id, visual))
        if hit is not None:
            hit_boxes.append((index, item_id, hit))
        if visual is not None and hit is not None:
            _validate_visual_hit_alignment(index, item_id, visual, hit, results)

    _validate_overlaps(visual_boxes, "visual_bbox", results)
    _validate_overlaps(hit_boxes, "hit_bbox", results)
    return items


def _atomic_write_json(output_path: Path, report: Mapping[str, Any]) -> None:
    temporary_path: Path | None = None
    try:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            newline="\n",
            dir=output_path.parent,
            prefix=f".{output_path.name}.",
            suffix=".tmp",
            delete=False,
        ) as temporary:
            temporary_path = Path(temporary.name)
            json.dump(report, temporary, ensure_ascii=False, indent=2)
            temporary.write("\n")
        os.replace(temporary_path, output_path)
    except OSError as error:
        if temporary_path is not None:
            temporary_path.unlink(missing_ok=True)
        raise OutputWriteError(f"无法写入 validation report：{output_path}") from error


def validate_annotation(
    annotation: Mapping[str, Any],
    *,
    annotation_path: str | Path,
    image_path: str | Path | None = None,
) -> dict[str, Any]:
    """Validate an in-memory annotation and return a report without writes."""

    source_path = Path(annotation_path)
    results: list[dict[str, Any]] = []
    _validate_structure(annotation, results)
    declared_width, declared_height = _declared_dimensions(annotation)
    resolved_image, image_file = _resolve_image_path(source_path, annotation, image_path)
    image = _read_image(image_file) if image_file is not None else None
    if image_file is None:
        results.append(
            _result("error", "missing_field", "缺少图片路径。", "/image/path")
        )
    elif image is None:
        results.append(
            _result(
                "error",
                "image_unreadable",
                f"无法读取或解码图片：{image_file}",
                "/image/path",
            )
        )
    elif declared_width is not None and declared_height is not None:
        actual_height, actual_width = image.shape[:2]
        if (declared_width, declared_height) != (actual_width, actual_height):
            results.append(
                _result(
                    "error",
                    "image_dimension_mismatch",
                    (
                        f"声明尺寸 {declared_width}x{declared_height} 与实际尺寸 "
                        f"{actual_width}x{actual_height} 不一致。"
                    ),
                    "/image",
                )
            )

    items = _validate_items(annotation, declared_width, declared_height, results)
    if image is not None and items:
        try:
            boundary_issues = validate_list_boundaries(image, items)
        except ValueError:
            boundary_issues = ()
        results.extend(issue.to_dict() for issue in boundary_issues)

    summary = {
        "errors": sum(result["severity"] == "error" for result in results),
        "warnings": sum(result["severity"] == "warning" for result in results),
        "infos": sum(result["severity"] == "info" for result in results),
    }
    return {
        "version": "1.0.0",
        "image": {
            "path": resolved_image,
            "annotation_path": str(source_path),
        },
        "summary": summary,
        "results": results,
        "metadata": {
            "created_by": "hotarea-cv-validator",
            "created_at": _utc_now(),
            "schema": "schemas/validation-report.schema.json",
        },
    }


def validate_file(
    annotation_path: str | Path,
    output_path: str | Path,
    *,
    image_path: str | Path | None = None,
) -> dict[str, Any]:
    """Read an annotation, validate it, and atomically write one report."""

    source = Path(annotation_path)
    annotation = _read_json(source)
    report = validate_annotation(
        annotation,
        annotation_path=source,
        image_path=image_path,
    )
    _atomic_write_json(Path(output_path), report)
    return report
