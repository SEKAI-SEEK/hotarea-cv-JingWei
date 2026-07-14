from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path

import cv2
import numpy as np
from jsonschema import Draft202012Validator, FormatChecker

from hotarea_cv.cli import main
from hotarea_cv.validation import validate_annotation, validate_file


def _write_image(path: Path, *, width: int = 200, height: int = 120) -> np.ndarray:
    image = np.full((height, width, 3), 245, dtype=np.uint8)
    cv2.rectangle(image, (20, 20), (70, 50), (30, 30, 30), 2)
    encoded, buffer = cv2.imencode(path.suffix, image)
    assert encoded
    buffer.tofile(path)
    return image


def _item(
    item_id: str = "ann_001",
    *,
    visual: dict[str, int] | None = None,
    hit: dict[str, int] | None = None,
) -> dict:
    visual_bbox = visual or {"x": 20, "y": 20, "width": 50, "height": 30}
    return {
        "id": item_id,
        "class": "button",
        "scene_type": "dialog",
        "interactive": True,
        "action": "tap",
        "visual_bbox": visual_bbox,
        "hit_bbox": hit or dict(visual_bbox),
        "issue_type": "none",
        "quality": "approved",
        "notes": "",
    }


def _annotation(image_path: Path, items: list[dict] | None = None) -> dict:
    return {
        "version": "1.0.0",
        "image": {"path": str(image_path), "width": 200, "height": 120},
        "items": items or [_item()],
        "metadata": {
            "created_by": "test",
            "created_at": "2026-07-13T00:00:00Z",
            "updated_at": "2026-07-13T00:00:00Z",
            "schema": "schemas/annotation.schema.json",
        },
    }


def _write_annotation(path: Path, document: dict) -> None:
    path.write_text(json.dumps(document, ensure_ascii=False), encoding="utf-8")


def _codes(report: dict) -> list[str]:
    return [result["code"] for result in report["results"]]


def test_validate_file_writes_schema_valid_clean_report(tmp_path: Path) -> None:
    image_path = tmp_path / "ui.png"
    annotation_path = tmp_path / "ui.annotation.json"
    output_path = tmp_path / "reports" / "ui.report.json"
    _write_image(image_path)
    _write_annotation(annotation_path, _annotation(image_path))

    report = validate_file(annotation_path, output_path)
    payload = json.loads(output_path.read_text(encoding="utf-8"))
    schema = json.loads(
        Path("schemas/validation-report.schema.json").read_text(encoding="utf-8")
    )
    validator = Draft202012Validator(schema, format_checker=FormatChecker())

    assert list(validator.iter_errors(payload)) == []
    assert payload == report
    assert report["summary"] == {"errors": 0, "warnings": 0, "infos": 0}
    assert report["metadata"]["created_by"] == "hotarea-cv-validator"


def test_missing_field_bounds_small_edge_and_dimension_checks(tmp_path: Path) -> None:
    image_path = tmp_path / "ui.png"
    _write_image(image_path)
    document = _annotation(
        image_path,
        [
            _item(
                visual={"x": -1, "y": 10, "width": 3, "height": 20},
                hit={"x": 0, "y": 0, "width": 3, "height": 20},
            )
        ],
    )
    document["items"][0].pop("action")
    document["items"][0]["partial"] = True
    document["image"]["width"] = 201

    report = validate_annotation(document, annotation_path=tmp_path / "a.json")

    codes = _codes(report)
    assert "missing_field" in codes
    assert "unknown_field" in codes
    assert "bbox_out_of_bounds" in codes
    assert "bbox_too_small" in codes
    assert "edge_risk" in codes
    assert "image_dimension_mismatch" in codes
    assert report["summary"]["errors"] >= 3


def test_severe_overlap_duplicate_id_and_visual_hit_offset_are_warnings(
    tmp_path: Path,
) -> None:
    image_path = tmp_path / "ui.png"
    _write_image(image_path)
    document = _annotation(
        image_path,
        [
            _item("same", visual={"x": 20, "y": 20, "width": 60, "height": 40}),
            _item(
                "same",
                visual={"x": 22, "y": 22, "width": 60, "height": 40},
                hit={"x": 150, "y": 85, "width": 30, "height": 20},
            ),
        ],
    )

    report = validate_annotation(document, annotation_path=tmp_path / "a.json")

    codes = _codes(report)
    assert "duplicate_id" in codes
    assert "bbox_overlap" in codes
    assert "hit_visual_offset" in codes


def test_fixed_row_boundary_rule_is_integrated(tmp_path: Path) -> None:
    image_path = tmp_path / "list.png"
    image = np.full((420, 520, 3), 245, dtype=np.uint8)
    cv2.putText(
        image,
        "description crosses boundary",
        (90, 158),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.65,
        (20, 20, 20),
        2,
        cv2.LINE_AA,
    )
    encoded, buffer = cv2.imencode(".png", image)
    assert encoded
    buffer.tofile(image_path)
    items = [
        _item(
            "upper",
            visual={"x": 40, "y": 40, "width": 400, "height": 100},
        ),
        _item(
            "lower",
            visual={"x": 40, "y": 145, "width": 400, "height": 110},
        ),
    ]
    for item in items:
        item["class"] = "app_link"
        item["scene_type"] = "mobile_app_store"
        item["hit_bbox"] = dict(item["visual_bbox"])
    document = _annotation(image_path, items)
    document["image"].update({"width": 520, "height": 420})

    report = validate_annotation(document, annotation_path=tmp_path / "list.json")

    assert "fixed_row_boundary_intrusion" in _codes(report)
    assert report["summary"]["warnings"] >= 1


def test_unicode_paths_and_inputs_remain_read_only(tmp_path: Path) -> None:
    folder = tmp_path / "训练图片"
    folder.mkdir()
    image_path = folder / "按钮.png"
    annotation_path = folder / "标注.json"
    output_path = folder / "报告.json"
    _write_image(image_path)
    document = _annotation(image_path)
    _write_annotation(annotation_path, document)
    image_before = image_path.read_bytes()
    annotation_before = annotation_path.read_bytes()
    document_before = deepcopy(document)

    validate_file(annotation_path, output_path)

    assert image_path.read_bytes() == image_before
    assert annotation_path.read_bytes() == annotation_before
    assert document == document_before
    assert output_path.exists()


def test_cli_validate_exit_codes(tmp_path: Path, capsys: object) -> None:
    image_path = tmp_path / "ui.png"
    annotation_path = tmp_path / "ui.json"
    clean_output = tmp_path / "clean.report.json"
    issue_output = tmp_path / "issue.report.json"
    _write_image(image_path)
    clean = _annotation(image_path)
    _write_annotation(annotation_path, clean)

    assert (
        main(
            [
                "validate",
                "--annotation",
                str(annotation_path),
                "--output",
                str(clean_output),
            ]
        )
        == 0
    )
    issue = _annotation(
        image_path,
        [_item(visual={"x": -5, "y": 20, "width": 50, "height": 30})],
    )
    _write_annotation(annotation_path, issue)
    assert (
        main(
            [
                "validate",
                "--annotation",
                str(annotation_path),
                "--output",
                str(issue_output),
            ]
        )
        == 1
    )
    assert main(["validate", "--annotation", str(annotation_path)]) == 2

    broken = tmp_path / "broken.json"
    broken.write_text("not json", encoding="utf-8")
    assert (
        main(
            [
                "validate",
                "--annotation",
                str(broken),
                "--output",
                str(tmp_path / "broken.report.json"),
            ]
        )
        == 3
    )

    captured = capsys.readouterr()  # type: ignore[attr-defined]
    assert "校验完成" in captured.out
    assert "参数错误" in captured.err
    assert "标注错误" in captured.err


def test_cli_output_failure_is_exit_four_and_removes_temporary_file(
    tmp_path: Path,
) -> None:
    image_path = tmp_path / "ui.png"
    annotation_path = tmp_path / "ui.json"
    output_path = tmp_path / "destination"
    _write_image(image_path)
    _write_annotation(annotation_path, _annotation(image_path))
    output_path.mkdir()

    code = main(
        [
            "validate",
            "--annotation",
            str(annotation_path),
            "--output",
            str(output_path),
        ]
    )

    assert code == 4
    assert list(tmp_path.glob(".destination.*.tmp")) == []
