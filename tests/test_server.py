from __future__ import annotations

import hashlib
import json
from pathlib import Path

import cv2
import numpy as np

from hotarea_cv.server import AnnotatorBackend


def _encoded_image() -> bytes:
    image = np.full((120, 200, 3), 255, dtype=np.uint8)
    cv2.rectangle(image, (40, 40), (160, 85), (20, 20, 20), -1)
    success, encoded = cv2.imencode(".png", image)
    assert success
    return encoded.tobytes()


def test_backend_only_persists_on_export_and_overwrites_per_image(tmp_path: Path) -> None:
    backend = AnnotatorBackend(tmp_path)

    first = backend.detect("1.png", _encoded_image())
    assert list(tmp_path.rglob("*")) == []
    overlay = _encoded_image()
    exported = backend.export(first["run_id"], "1.png", overlay)

    candidates_path = tmp_path / "candidates" / "1.candidates.json"
    overlay_path = tmp_path / "overlays" / "1.overlay.png"
    report_path = tmp_path / "reports" / "1.report.json"
    assert candidates_path.exists() and overlay_path.exists() and report_path.exists()
    report = json.loads(report_path.read_text(encoding="utf-8"))
    assert report["run_id"] == first["run_id"] == exported["run_id"]
    assert report["artifacts"]["candidates"]["sha256"] == hashlib.sha256(
        candidates_path.read_bytes()
    ).hexdigest()
    assert report["artifacts"]["overlay"]["sha256"] == hashlib.sha256(
        overlay_path.read_bytes()
    ).hexdigest()

    second = backend.detect("1.png", _encoded_image())
    backend.export(second["run_id"], "1.png", overlay)
    latest = json.loads(report_path.read_text(encoding="utf-8"))
    assert latest["run_id"] == second["run_id"]
    assert len(list((tmp_path / "candidates").glob("*.json"))) == 1
    assert len(list((tmp_path / "overlays").glob("*.png"))) == 1
    assert len(list((tmp_path / "reports").glob("*.json"))) == 1


def test_discarded_run_cannot_be_exported(tmp_path: Path) -> None:
    backend = AnnotatorBackend(tmp_path)
    run = backend.detect("discard.png", _encoded_image())
    backend.discard(run["run_id"])

    try:
        backend.export(run["run_id"], "discard", _encoded_image())
    except KeyError:
        pass
    else:
        raise AssertionError("discarded run must not be exportable")
    assert list(tmp_path.rglob("*")) == []


def test_detection_report_exposes_read_only_pipeline_decisions(tmp_path: Path) -> None:
    backend = AnnotatorBackend(tmp_path)

    result = backend.detect("moment.png", _encoded_image())
    diagnostics = result["report"]["diagnostics"]

    assert diagnostics["visual_candidate_count"] >= result["report"]["candidate_count"]
    assert isinstance(diagnostics["suppressed_candidates"], list)
    assert list(tmp_path.rglob("*")) == []
