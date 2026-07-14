from __future__ import annotations

from hashlib import sha256
from pathlib import Path

import cv2
import numpy as np

from hotarea_cv.detector import _extract_raw_candidates, detect_candidates
from hotarea_cv.models import BBox, DetectorConfig


def _canvas(width: int = 320, height: int = 200) -> np.ndarray:
    return np.full((height, width, 3), 255, dtype=np.uint8)


def _button(
    image: np.ndarray,
    left: int,
    top: int,
    right: int,
    bottom: int,
    *,
    with_fragments: bool = True,
) -> None:
    cv2.rectangle(image, (left, top), (right, bottom), (30, 30, 30), -1)
    if with_fragments:
        center_y = (top + bottom) // 2
        cv2.rectangle(
            image,
            (left + 18, center_y - 4),
            (left + 46, center_y + 4),
            (245, 245, 245),
            -1,
        )
        cv2.circle(image, (right - 24, center_y), 6, (245, 245, 245), -1)


def _iou(first: BBox, second: BBox) -> float:
    width = max(0, min(first.right, second.right) - max(first.x, second.x))
    height = max(0, min(first.bottom, second.bottom) - max(first.y, second.y))
    intersection = width * height
    union = first.area + second.area - intersection
    return intersection / union


def test_button_absorbs_internal_fragments_and_reduces_raw_count() -> None:
    image = _canvas()
    _button(image, 70, 70, 250, 130)
    config = DetectorConfig()

    raw = _extract_raw_candidates(image, config)
    candidates = detect_candidates(image, config)

    assert len(raw) >= 4
    assert len(candidates) == 1
    assert len(candidates) <= len(raw) / 2
    expected = BBox(70, 70, 181, 61)
    parent = max(candidates, key=lambda candidate: _iou(candidate.bbox, expected))
    assert _iou(parent.bbox, expected) >= 0.80
    assert any(reason.startswith("merge:nested_fragments=") for reason in parent.reasons)


def test_adjacent_buttons_are_not_merged() -> None:
    image = _canvas(360, 180)
    _button(image, 30, 60, 160, 120)
    _button(image, 200, 60, 330, 120)

    candidates = detect_candidates(image)
    expected = [BBox(30, 60, 131, 61), BBox(200, 60, 131, 61)]

    matching = [
        candidate
        for candidate in candidates
        if max(_iou(candidate.bbox, target) for target in expected) >= 0.80
    ]
    assert len(matching) == 2
    assert all(candidate.bbox.width < 180 for candidate in matching)


def test_double_border_is_deduplicated() -> None:
    image = _canvas()
    cv2.rectangle(image, (80, 70), (240, 130), (20, 20, 20), 2)
    cv2.rectangle(image, (84, 74), (236, 126), (20, 20, 20), 2)
    expected = BBox(79, 69, 163, 63)

    candidates = detect_candidates(image)
    matching = [candidate for candidate in candidates if _iou(candidate.bbox, expected) >= 0.80]

    assert len(matching) == 1
    assert any(reason.startswith("merge:") for reason in matching[0].reasons)


def test_full_screen_border_and_noise_are_filtered() -> None:
    image = _canvas()
    cv2.rectangle(image, (0, 0), (319, 199), (0, 0, 0), 3)
    for point in ((20, 20), (100, 40), (200, 160), (280, 80)):
        image[point[1], point[0]] = 0

    assert detect_candidates(image) == []


def test_small_edge_button_is_kept_with_penalty() -> None:
    image = _canvas(200, 120)
    cv2.rectangle(image, (0, 40), (48, 78), (20, 20, 20), -1)

    candidates = detect_candidates(image)

    edge_candidates = [candidate for candidate in candidates if candidate.bbox.x == 0]
    assert edge_candidates
    assert any("penalty:border_touch" in candidate.reasons for candidate in edge_candidates)


def test_ids_order_and_candidate_content_are_deterministic() -> None:
    image = _canvas(360, 180)
    _button(image, 200, 60, 330, 120)
    _button(image, 30, 60, 160, 120)

    first = detect_candidates(image)
    second = detect_candidates(image.copy())

    assert first == second
    assert [candidate.id for candidate in first] == [
        f"cand_{index:04d}" for index in range(1, len(first) + 1)
    ]
    assert all(0 <= candidate.score <= 1 for candidate in first)
    assert all(candidate.source == "opencv_contour" for candidate in first)
    assert all(candidate.reasons for candidate in first)
    assert all(
        0 <= candidate.bbox.x < candidate.bbox.right <= image.shape[1]
        and 0 <= candidate.bbox.y < candidate.bbox.bottom <= image.shape[0]
        for candidate in first
    )


def test_detector_does_not_modify_annotation_fixture() -> None:
    annotation = Path("examples/annotations/example-basic.annotation.json")
    before = sha256(annotation.read_bytes()).hexdigest()
    image = _canvas()
    _button(image, 70, 70, 250, 130)

    detect_candidates(image)

    assert sha256(annotation.read_bytes()).hexdigest() == before


def test_invalid_arrays_are_rejected() -> None:
    for invalid in (
        np.array([], dtype=np.uint8),
        np.zeros((10, 10), dtype=np.float32),
        np.zeros((10, 10, 2), dtype=np.uint8),
    ):
        try:
            detect_candidates(invalid)
        except ValueError:
            pass
        else:
            raise AssertionError("invalid image should raise ValueError")


def test_invalid_detector_config_is_rejected() -> None:
    image = _canvas()

    try:
        detect_candidates(image, DetectorConfig(canny_low=200, canny_high=100))
    except ValueError as error:
        assert "Canny" in str(error)
    else:
        raise AssertionError("invalid config should raise ValueError")
