from __future__ import annotations

import json
from pathlib import Path

import cv2
import numpy as np

from hotarea_cv.active_layer import detect_close_control
from hotarea_cv.benchmark import run_benchmark
from hotarea_cv.detector import detect_candidates_with_diagnostics
from hotarea_cv.models import ActiveRegion, BBox, Candidate, DetectorConfig
from hotarea_cv.semantic import rerank_candidates


def _modal_image() -> np.ndarray:
    image = np.full((400, 300, 3), 55, dtype=np.uint8)
    cv2.rectangle(image, (55, 85), (245, 315), (245, 245, 245), -1)
    cv2.rectangle(image, (75, 255), (140, 295), (20, 90, 210), -1)
    cv2.rectangle(image, (160, 255), (225, 295), (20, 90, 210), -1)
    cv2.line(image, (216, 100), (232, 116), (30, 30, 30), 3)
    cv2.line(image, (232, 100), (216, 116), (30, 30, 30), 3)
    return image


def test_active_layer_suppresses_background_candidates() -> None:
    image = _modal_image()
    cv2.rectangle(image, (5, 340), (100, 385), (240, 240, 240), -1)

    run = detect_candidates_with_diagnostics(image)

    assert run.diagnostics.active_region is not None
    assert run.diagnostics.active_layer_suppressed > 0
    assert len(run.diagnostics.suppressed_candidates) >= run.diagnostics.active_layer_suppressed
    assert all(
        item.to_dict()["decision"] == "ignored"
        for item in run.diagnostics.suppressed_candidates
    )
    active = run.diagnostics.active_region.bbox
    assert all(
        active.x <= item.bbox.x + item.bbox.width / 2 <= active.right
        and active.y <= item.bbox.y + item.bbox.height / 2 <= active.bottom
        for item in run.candidates
    )


def test_active_modal_x_template_becomes_candidate() -> None:
    image = np.full((400, 300, 3), 245, dtype=np.uint8)
    cv2.line(image, (204, 84), (215, 95), (30, 30, 30), 1)
    cv2.line(image, (215, 84), (204, 95), (30, 30, 30), 1)
    active = ActiveRegion(BBox(50, 60, 200, 280), 0.9, ("test",))

    close = detect_close_control(image, active)
    assert close is not None
    bbox, score = close
    assert score >= 0.49
    assert abs(bbox.x + bbox.width / 2 - 210) <= 8
    assert abs(bbox.y + bbox.height / 2 - 90) <= 8


def test_semantic_rerank_records_explainable_penalties() -> None:
    candidates = [
        Candidate("cand_0001", BBox(10, 10, 90, 5), 0.75, "opencv_contour", ("x",)),
        Candidate("cand_0002", BBox(20, 40, 80, 40), 0.90, "opencv_contour", ("x",)),
    ]

    ranked, suppressed, penalties = rerank_candidates(
        candidates,
        200,
        120,
        DetectorConfig(min_candidate_score=0.60),
    )

    assert suppressed == 1
    assert penalties["text_line_like"] == 1
    assert [item.id for item in ranked] == ["cand_0002"]


def test_benchmark_is_read_only_and_writes_report(tmp_path: Path) -> None:
    dataset = tmp_path / "xunlian"
    dataset.mkdir()
    image_path = dataset / "modal.png"
    assert cv2.imwrite(str(image_path), _modal_image())
    before = image_path.read_bytes()
    manifest = tmp_path / "manifest.json"
    manifest.write_text(
        json.dumps(
            {
                "cases": [
                    {
                        "image": "modal.png",
                        "modal_expected": True,
                        "expected_active_region": {
                            "x": 50,
                            "y": 80,
                            "width": 200,
                            "height": 240,
                        },
                        "positive_regions": [
                            {"x": 70, "y": 250, "width": 160, "height": 50}
                        ],
                    }
                ]
            }
        ),
        encoding="utf-8",
    )
    output = tmp_path / "report.json"

    report = run_benchmark(dataset, manifest, output)

    assert report["summary"]["case_count"] == 1
    assert report["summary"]["modal_detection_accuracy"] == 1.0
    assert report["summary"]["gates_passed"] is True
    assert output.exists()
    assert image_path.read_bytes() == before
