"""Read-only real-UI benchmark for candidate detector tuning."""

from __future__ import annotations

import json
import os
import tempfile
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from hotarea_cv.detector import detect_candidates_with_diagnostics
from hotarea_cv.errors import ImageReadError, OutputWriteError
from hotarea_cv.io import _read_image
from hotarea_cv.models import BBox, Candidate, DetectorConfig


def _bbox(payload: dict[str, Any]) -> BBox:
    return BBox(*(int(payload[key]) for key in ("x", "y", "width", "height")))


def _iou(first: BBox, second: BBox) -> float:
    width = max(0, min(first.right, second.right) - max(first.x, second.x))
    height = max(0, min(first.bottom, second.bottom) - max(first.y, second.y))
    intersection = width * height
    union = first.area + second.area - intersection
    return intersection / union if union else 0.0


def _center_in(candidate: Candidate, region: BBox) -> bool:
    center_x = candidate.bbox.x + candidate.bbox.width / 2
    center_y = candidate.bbox.y + candidate.bbox.height / 2
    return region.x <= center_x <= region.right and region.y <= center_y <= region.bottom


def _atomic_write(output_path: Path, payload: dict[str, Any]) -> None:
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
            json.dump(payload, temporary, ensure_ascii=False, indent=2)
            temporary.write("\n")
        os.replace(temporary_path, output_path)
    except OSError as error:
        if temporary_path is not None:
            temporary_path.unlink(missing_ok=True)
        raise OutputWriteError(f"无法写入基准报告：{output_path}") from error


def run_benchmark(
    dataset_dir: str | Path,
    expectations_path: str | Path,
    output_path: str | Path | None = None,
    config: DetectorConfig | None = None,
) -> dict[str, Any]:
    """Run detector against a manifest without modifying images or annotations."""

    root = Path(dataset_dir)
    manifest_path = Path(expectations_path)
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise ImageReadError(f"无法读取基准清单：{manifest_path}") from error

    cases: list[dict[str, Any]] = []
    modal_correct = 0
    active_ious: list[float] = []
    positive_total = 0
    positive_hits = 0
    hard_negative_hits = 0
    visual_total = 0
    final_total = 0

    for case in manifest.get("cases", []):
        image_path = root / case["image"]
        image = _read_image(image_path)
        run = detect_candidates_with_diagnostics(image, config)
        diagnostics = run.diagnostics
        active = diagnostics.active_region
        expected_active = (
            _bbox(case["expected_active_region"])
            if case.get("expected_active_region")
            else None
        )
        modal_expected = bool(case.get("modal_expected", expected_active is not None))
        modal_detected = active is not None
        is_correct = modal_expected == modal_detected
        modal_correct += int(is_correct)
        active_iou = (
            _iou(active.bbox, expected_active)
            if active is not None and expected_active is not None
            else None
        )
        if active_iou is not None:
            active_ious.append(active_iou)

        positive_regions = [_bbox(item) for item in case.get("positive_regions", [])]
        hard_negative_regions = [
            _bbox(item) for item in case.get("hard_negative_regions", [])
        ]
        case_positive_hits = sum(
            any(_center_in(candidate, region) for candidate in run.candidates)
            for region in positive_regions
        )
        case_hard_negative_hits = sum(
            sum(_center_in(candidate, region) for candidate in run.candidates)
            for region in hard_negative_regions
        )
        outside_active = 0
        if active is not None:
            outside_active = sum(
                not _center_in(candidate, active.bbox) for candidate in run.candidates
            )

        positive_total += len(positive_regions)
        positive_hits += case_positive_hits
        hard_negative_hits += case_hard_negative_hits
        visual_total += diagnostics.visual_candidate_count
        final_total += len(run.candidates)
        cases.append(
            {
                "image": case["image"],
                "modal_expected": modal_expected,
                "modal_detected": modal_detected,
                "modal_detection_correct": is_correct,
                "active_region_iou": (
                    round(active_iou, 6) if active_iou is not None else None
                ),
                "visual_candidate_count": diagnostics.visual_candidate_count,
                "final_candidate_count": len(run.candidates),
                "active_layer_suppressed": diagnostics.active_layer_suppressed,
                "semantic_suppressed": diagnostics.semantic_suppressed,
                "positive_region_count": len(positive_regions),
                "positive_region_hits": case_positive_hits,
                "hard_negative_candidate_hits": case_hard_negative_hits,
                "outside_active_candidate_count": outside_active,
                "diagnostics": diagnostics.to_dict(),
            }
        )

    case_count = len(cases)
    summary: dict[str, Any] = {
        "case_count": case_count,
        "modal_detection_accuracy": round(modal_correct / case_count, 6)
        if case_count
        else 0.0,
        "mean_active_region_iou": round(sum(active_ious) / len(active_ious), 6)
        if active_ious
        else None,
        "visual_candidate_count": visual_total,
        "final_candidate_count": final_total,
        "candidate_reduction_ratio": round(1 - final_total / visual_total, 6)
        if visual_total
        else 0.0,
        "positive_region_recall": round(positive_hits / positive_total, 6)
        if positive_total
        else None,
        "positive_region_hits": positive_hits,
        "positive_region_count": positive_total,
        "hard_negative_candidate_hits": hard_negative_hits,
    }
    gate_results: list[dict[str, Any]] = []
    for metric, rule in manifest.get("gates", {}).items():
        actual = summary.get(metric)
        if actual is None:
            passed = False
        elif "min" in rule:
            passed = actual >= rule["min"]
        elif "max" in rule:
            passed = actual <= rule["max"]
        else:
            raise ImageReadError(f"基准门槛缺少 min 或 max：{metric}")
        gate_results.append(
            {
                "metric": metric,
                "actual": actual,
                "rule": rule,
                "passed": passed,
            }
        )
    summary["gates_passed"] = all(item["passed"] for item in gate_results)

    report = {
        "version": "1.0.0",
        "created_at": datetime.now(UTC).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "dataset_dir": str(root),
        "expectations": str(manifest_path),
        "summary": summary,
        "gates": gate_results,
        "cases": cases,
    }
    if output_path is not None:
        _atomic_write(Path(output_path), report)
    return report
