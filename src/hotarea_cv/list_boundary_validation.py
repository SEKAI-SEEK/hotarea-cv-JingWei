"""Read-only diagnostics for vertically repeated list-item boundaries.

The module detects one focused annotation failure: a mechanically repeated row
height that lets a sibling item's boundary cut through visible foreground from
the neighbouring item.  It reports warnings only and never edits annotations.
"""

from __future__ import annotations

from collections import defaultdict
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from typing import Any

import cv2
import numpy as np
from numpy.typing import NDArray

from hotarea_cv.models import BBox

ISSUE_CODE = "fixed_row_boundary_intrusion"


@dataclass(frozen=True, slots=True)
class ListBoundaryConfig:
    """Conservative thresholds for sibling-row boundary diagnostics."""

    min_horizontal_overlap: float = 0.80
    max_gap_ratio: float = 0.20
    max_overlap_ratio: float = 0.20
    min_band_px: int = 4
    band_height_ratio: float = 0.0025
    separator_coverage: float = 0.35
    clean_edge_density: float = 0.004
    crossing_column_ratio: float = 0.012

    def validate(self) -> None:
        for name in (
            "min_horizontal_overlap",
            "max_gap_ratio",
            "max_overlap_ratio",
            "band_height_ratio",
            "separator_coverage",
            "clean_edge_density",
            "crossing_column_ratio",
        ):
            value = getattr(self, name)
            if not 0 <= value <= 1:
                raise ValueError(f"{name} 必须位于 [0, 1]。")
        if self.min_band_px < 1:
            raise ValueError("min_band_px 必须是正整数。")


@dataclass(frozen=True, slots=True)
class ListBoundaryIssue:
    """One warning compatible with the existing validation-report vocabulary."""

    upper_item_id: str
    lower_item_id: str
    lower_item_index: int
    bbox_kind: str
    boundary_y: int
    edge_density: float
    crossing_ratio: float
    separator_coverage: float
    geometry_overlap: int = 0

    def to_dict(self) -> dict[str, Any]:
        if self.geometry_overlap:
            detail = f"相邻框发生 {self.geometry_overlap}px 纵向重叠"
        else:
            detail = (
                f"边界附近前景边缘密度 {self.edge_density:.3f}，"
                f"跨界列比例 {self.crossing_ratio:.3f}"
            )
        return {
            "severity": "warning",
            "code": ISSUE_CODE,
            "message": (
                f"列表项 {self.lower_item_id} 的上边界可能侵入 "
                f"{self.upper_item_id}：{detail}；请按真实分割线或干净留白复核。"
            ),
            "path": f"/items/{self.lower_item_index}/{self.bbox_kind}/y",
            "item_id": self.lower_item_id,
            "bbox_kind": self.bbox_kind,
        }


@dataclass(frozen=True, slots=True)
class _PreparedItem:
    index: int
    item_id: str
    item_class: str
    scene_type: str
    bbox: BBox


@dataclass(frozen=True, slots=True)
class _BoundaryEvidence:
    boundary_y: int
    edge_density: float
    crossing_ratio: float
    separator_coverage: float
    has_separator: bool
    is_clean: bool


def _normalise_image(image: NDArray[np.generic]) -> NDArray[np.uint8]:
    if not isinstance(image, np.ndarray) or image.size == 0:
        raise ValueError("输入图片不能为空。")
    if image.dtype != np.uint8:
        raise ValueError("输入图片必须是 uint8 数组。")
    if image.ndim == 2:
        return image
    if image.ndim != 3:
        raise ValueError("输入图片维度无效。")
    if image.shape[2] == 1:
        return image[:, :, 0]
    if image.shape[2] == 3:
        return cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    if image.shape[2] == 4:
        return cv2.cvtColor(image, cv2.COLOR_BGRA2GRAY)
    raise ValueError("输入图片通道数无效。")


def _bbox(value: Any) -> BBox | None:
    if not isinstance(value, Mapping):
        return None
    try:
        bbox = BBox(
            x=round(float(value["x"])),
            y=round(float(value["y"])),
            width=round(float(value["width"])),
            height=round(float(value["height"])),
        )
    except (KeyError, TypeError, ValueError):
        return None
    return bbox if bbox.width > 0 and bbox.height > 0 else None


def _prepare_items(
    items: Sequence[Mapping[str, Any]], bbox_kind: str
) -> list[_PreparedItem]:
    prepared: list[_PreparedItem] = []
    for index, item in enumerate(items):
        bbox = _bbox(item.get(bbox_kind))
        item_id = item.get("id")
        item_class = item.get("class")
        scene_type = item.get("scene_type")
        if (
            bbox is None
            or not isinstance(item_id, str)
            or not isinstance(item_class, str)
            or not isinstance(scene_type, str)
        ):
            continue
        prepared.append(
            _PreparedItem(index, item_id, item_class, scene_type, bbox)
        )
    return prepared


def _horizontal_overlap(first: BBox, second: BBox) -> int:
    return max(0, min(first.right, second.right) - max(first.x, second.x))


def _looks_like_sibling_pair(
    upper: _PreparedItem,
    lower: _PreparedItem,
    config: ListBoundaryConfig,
) -> bool:
    overlap = _horizontal_overlap(upper.bbox, lower.bbox)
    min_width = min(upper.bbox.width, lower.bbox.width)
    if not min_width or overlap / min_width < config.min_horizontal_overlap:
        return False
    gap = lower.bbox.y - upper.bbox.bottom
    min_height = min(upper.bbox.height, lower.bbox.height)
    max_gap = max(config.min_band_px * 2, round(min_height * config.max_gap_ratio))
    max_overlap = max(
        config.min_band_px * 2,
        round(min_height * config.max_overlap_ratio),
    )
    return -max_overlap <= gap <= max_gap


def _boundary_evidence(
    edges: NDArray[np.uint8],
    boundary_y: int,
    left: int,
    right: int,
    radius: int,
    config: ListBoundaryConfig,
) -> _BoundaryEvidence:
    height, width = edges.shape
    boundary_y = max(0, min(boundary_y, height - 1))
    left = max(0, min(left, width - 1))
    right = max(left + 1, min(right, width))
    inset = max(1, round((right - left) * 0.02))
    if right - left > inset * 2:
        left += inset
        right -= inset

    top = max(0, boundary_y - radius)
    bottom = min(height, boundary_y + radius + 1)
    region = edges[top:bottom, left:right]
    if not region.size:
        return _BoundaryEvidence(boundary_y, 0.0, 0.0, 0.0, False, True)

    row_coverage = np.count_nonzero(region, axis=1) / max(1, region.shape[1])
    separator_coverage = float(row_coverage.max(initial=0.0))
    edge_density = float(np.count_nonzero(region)) / region.size

    upper = edges[top:boundary_y, left:right]
    lower = edges[boundary_y + 1 : bottom, left:right]
    if upper.size and lower.size:
        crossing = np.any(upper > 0, axis=0) & np.any(lower > 0, axis=0)
        crossing_ratio = float(np.count_nonzero(crossing)) / crossing.size
    else:
        crossing_ratio = 0.0

    return _BoundaryEvidence(
        boundary_y=boundary_y,
        edge_density=edge_density,
        crossing_ratio=crossing_ratio,
        separator_coverage=separator_coverage,
        has_separator=separator_coverage >= config.separator_coverage,
        is_clean=edge_density <= config.clean_edge_density,
    )


def _intrudes(evidence: _BoundaryEvidence, config: ListBoundaryConfig) -> bool:
    return (
        not evidence.has_separator
        and not evidence.is_clean
        and evidence.crossing_ratio >= config.crossing_column_ratio
    )


def validate_list_boundaries(
    image: NDArray[np.generic],
    items: Sequence[Mapping[str, Any]],
    *,
    bbox_kind: str = "visual_bbox",
    config: ListBoundaryConfig | None = None,
) -> tuple[ListBoundaryIssue, ...]:
    """Report suspicious sibling-row boundaries without mutating any input.

    Items are considered sibling rows only when they share ``class`` and
    ``scene_type``, substantially overlap horizontally, and are vertically
    adjacent.  Both sides of a small gap are checked because either the upper
    bottom edge or the lower top edge may cut foreground content.
    """

    if bbox_kind not in {"visual_bbox", "hit_bbox"}:
        raise ValueError("bbox_kind 只支持 visual_bbox 或 hit_bbox。")
    validator_config = config or ListBoundaryConfig()
    validator_config.validate()
    grey = _normalise_image(image)
    edges = cv2.Canny(cv2.GaussianBlur(grey, (3, 3), 0), 50, 150)
    radius = max(
        validator_config.min_band_px,
        round(grey.shape[0] * validator_config.band_height_ratio),
    )

    groups: dict[tuple[str, str], list[_PreparedItem]] = defaultdict(list)
    for item in _prepare_items(items, bbox_kind):
        groups[(item.item_class, item.scene_type)].append(item)

    issues: list[ListBoundaryIssue] = []
    for group in groups.values():
        ordered = sorted(group, key=lambda item: (item.bbox.y, item.bbox.x))
        for upper, lower in zip(ordered, ordered[1:], strict=False):
            if not _looks_like_sibling_pair(upper, lower, validator_config):
                continue
            gap = lower.bbox.y - upper.bbox.bottom
            left = max(upper.bbox.x, lower.bbox.x)
            right = min(upper.bbox.right, lower.bbox.right)
            if gap < 0:
                issues.append(
                    ListBoundaryIssue(
                        upper.item_id,
                        lower.item_id,
                        lower.index,
                        bbox_kind,
                        lower.bbox.y,
                        0.0,
                        0.0,
                        0.0,
                        geometry_overlap=-gap,
                    )
                )
                continue

            boundaries = sorted({upper.bbox.bottom, lower.bbox.y})
            evidence = [
                _boundary_evidence(
                    edges,
                    boundary,
                    left,
                    right,
                    radius,
                    validator_config,
                )
                for boundary in boundaries
            ]
            suspicious = [
                value for value in evidence if _intrudes(value, validator_config)
            ]
            if not suspicious:
                continue
            strongest = max(
                suspicious,
                key=lambda value: (value.crossing_ratio, value.edge_density),
            )
            issues.append(
                ListBoundaryIssue(
                    upper.item_id,
                    lower.item_id,
                    lower.index,
                    bbox_kind,
                    strongest.boundary_y,
                    strongest.edge_density,
                    strongest.crossing_ratio,
                    strongest.separator_coverage,
                )
            )

    return tuple(issues)
