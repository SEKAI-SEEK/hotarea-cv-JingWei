from __future__ import annotations

from copy import deepcopy

import cv2
import numpy as np

from hotarea_cv.list_boundary_validation import (
    ISSUE_CODE,
    ListBoundaryConfig,
    validate_list_boundaries,
)


def _canvas() -> np.ndarray:
    return np.full((420, 520, 3), 245, dtype=np.uint8)


def _item(item_id: str, y: int, height: int, *, partial: bool = False) -> dict:
    return {
        "id": item_id,
        "class": "app_link",
        "scene_type": "mobile_app_store",
        "visual_bbox": {"x": 40, "y": y, "width": 400, "height": height},
        "hit_bbox": {"x": 40, "y": y, "width": 400, "height": height},
        "partial": partial,
    }


def test_fixed_row_boundary_intrusion_reports_warning() -> None:
    image = _canvas()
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
    items = [_item("upper", 40, 100), _item("lower", 145, 110)]

    issues = validate_list_boundaries(image, items)

    assert len(issues) == 1
    assert issues[0].upper_item_id == "upper"
    assert issues[0].lower_item_id == "lower"
    result = issues[0].to_dict()
    assert result["code"] == ISSUE_CODE
    assert result["severity"] == "warning"
    assert result["item_id"] == "lower"
    assert result["bbox_kind"] == "visual_bbox"


def test_real_separator_allows_unequal_row_heights() -> None:
    image = _canvas()
    cv2.line(image, (40, 170), (440, 170), (170, 170, 170), 1)
    cv2.line(image, (40, 315), (440, 315), (170, 170, 170), 1)
    cv2.putText(
        image,
        "first row",
        (80, 120),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.8,
        (30, 30, 30),
        2,
        cv2.LINE_AA,
    )
    cv2.putText(
        image,
        "second row is taller",
        (80, 245),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.8,
        (30, 30, 30),
        2,
        cv2.LINE_AA,
    )
    items = [_item("first", 40, 130), _item("second", 170, 145)]

    assert validate_list_boundaries(image, items) == ()


def test_small_geometry_overlap_is_reported_without_pixel_guessing() -> None:
    image = _canvas()
    items = [_item("upper", 40, 130), _item("lower", 160, 120)]

    issues = validate_list_boundaries(image, items)

    assert len(issues) == 1
    assert issues[0].geometry_overlap == 10
    assert "10px" in issues[0].to_dict()["message"]


def test_last_partial_row_only_crops_occluded_bottom() -> None:
    image = _canvas()
    cv2.line(image, (40, 180), (440, 180), (160, 160, 160), 1)
    cv2.putText(
        image,
        "last visible row",
        (80, 250),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.8,
        (20, 20, 20),
        2,
        cv2.LINE_AA,
    )
    items = [_item("upper", 40, 140), _item("partial", 180, 90, partial=True)]

    assert validate_list_boundaries(image, items) == ()


def test_validator_does_not_mutate_image_or_annotation() -> None:
    image = _canvas()
    cv2.putText(
        image,
        "crossing",
        (90, 158),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.8,
        (20, 20, 20),
        2,
        cv2.LINE_AA,
    )
    items = [_item("upper", 40, 100), _item("lower", 145, 110)]
    image_before = image.copy()
    items_before = deepcopy(items)

    validate_list_boundaries(image, items)

    assert np.array_equal(image, image_before)
    assert items == items_before


def test_different_classes_are_not_treated_as_sibling_rows() -> None:
    image = _canvas()
    cv2.putText(
        image,
        "crossing",
        (90, 158),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.8,
        (20, 20, 20),
        2,
        cv2.LINE_AA,
    )
    upper = _item("upper", 40, 100)
    lower = _item("lower", 145, 110)
    lower["class"] = "install_button"

    assert validate_list_boundaries(image, [upper, lower]) == ()


def test_configuration_and_bbox_kind_are_validated() -> None:
    image = _canvas()

    try:
        validate_list_boundaries(image, [], bbox_kind="candidate_bbox")
    except ValueError as error:
        assert "bbox_kind" in str(error)
    else:
        raise AssertionError("unsupported bbox kind should fail")

    try:
        validate_list_boundaries(
            image,
            [],
            config=ListBoundaryConfig(crossing_column_ratio=1.5),
        )
    except ValueError as error:
        assert "crossing_column_ratio" in str(error)
    else:
        raise AssertionError("invalid config should fail")
