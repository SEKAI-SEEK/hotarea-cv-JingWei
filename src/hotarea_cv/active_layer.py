"""Conservative foreground/modal activity detection.

The detector requires either strong rectangular boundary contrast or supporting
evidence from a close icon in the expected top-right area. Ambiguous pages are
left unsuppressed to preserve candidate recall.
"""

from __future__ import annotations

from dataclasses import dataclass

import cv2
import numpy as np
from numpy.typing import NDArray

from hotarea_cv.models import ActiveRegion, BBox, DetectorConfig


@dataclass(frozen=True, slots=True)
class _CloseMatch:
    x: float
    y: float
    score: float
    size: float


@dataclass(frozen=True, slots=True)
class _PanelProposal:
    bbox: BBox
    boundary_score: float
    neutral_score: float
    close_score: float
    close_alignment: float
    foreground_contrast: float
    confidence: float


def _clip(value: float) -> float:
    return max(0.0, min(value, 1.0))


def _close_matches(edge: NDArray[np.uint8]) -> list[_CloseMatch]:
    height, width = edge.shape
    matches: list[_CloseMatch] = []
    for size in range(12, 49, 4):
        if size >= min(height, width):
            continue
        template = np.zeros((size, size), dtype=np.uint8)
        margin = max(2, size // 5)
        thickness = max(1, size // 12)
        cv2.line(
            template,
            (margin, margin),
            (size - margin - 1, size - margin - 1),
            255,
            thickness,
        )
        cv2.line(
            template,
            (size - margin - 1, margin),
            (margin, size - margin - 1),
            255,
            thickness,
        )
        response = cv2.matchTemplate(edge, template, cv2.TM_CCOEFF_NORMED)
        for _ in range(6):
            _, score, _, location = cv2.minMaxLoc(response)
            if score < 0.42:
                break
            center_x = location[0] + size / 2
            center_y = location[1] + size / 2
            matches.append(_CloseMatch(center_x, center_y, float(score), float(size)))
            left = max(0, location[0] - size)
            top = max(0, location[1] - size)
            right = min(response.shape[1] - 1, location[0] + size)
            bottom = min(response.shape[0] - 1, location[1] + size)
            cv2.rectangle(response, (left, top), (right, bottom), -1.0, -1)
    return matches


def _mean_difference(inner: NDArray[np.uint8], outer: NDArray[np.uint8]) -> float:
    if inner.size == 0 or outer.size == 0:
        return 0.0
    return float(np.mean(inner)) - float(np.mean(outer))


def _proposal_features(
    grey: NDArray[np.uint8],
    hsv: NDArray[np.uint8],
    bbox: BBox,
    close_matches: list[_CloseMatch],
) -> _PanelProposal:
    height, width = grey.shape
    thickness = max(2, round(min(bbox.width, bbox.height) * 0.025))
    padding = max(3, round(min(bbox.width, bbox.height) * 0.04))
    x, y, right, bottom = bbox.x, bbox.y, bbox.right, bbox.bottom

    boundaries = (
        (
            grey[y : y + thickness, x:right],
            grey[max(0, y - padding) : y, x:right],
            hsv[y : y + thickness, x:right],
        ),
        (
            grey[bottom - thickness : bottom, x:right],
            grey[bottom : min(height, bottom + padding), x:right],
            hsv[bottom - thickness : bottom, x:right],
        ),
        (
            grey[y:bottom, x : x + thickness],
            grey[y:bottom, max(0, x - padding) : x],
            hsv[y:bottom, x : x + thickness],
        ),
        (
            grey[y:bottom, right - thickness : right],
            grey[y:bottom, right : min(width, right + padding)],
            hsv[y:bottom, right - thickness : right],
        ),
    )
    contrasts = [_mean_difference(inner, outer) for inner, outer, _ in boundaries]
    positive = sorted((max(0.0, value) for value in contrasts), reverse=True)
    boundary_score = (
        min(positive[0] / 35.0, 1.0)
        + min(positive[1] / 35.0, 1.0)
        + 0.5 * min(positive[2] / 35.0, 1.0)
    ) / 2.5
    neutral_values = []
    for _, _, boundary_hsv in boundaries:
        if boundary_hsv.size == 0:
            neutral_values.append(0.0)
            continue
        neutral_values.append(
            float(np.mean((boundary_hsv[:, :, 1] < 85) & (boundary_hsv[:, :, 2] > 165)))
        )
    neutral_score = sum(neutral_values) / len(neutral_values)

    best_close_score = 0.0
    best_close_alignment = 0.0
    best_close_evidence = 0.0
    for match in close_matches:
        normalized_x = (match.x - x) / bbox.width
        normalized_y = (match.y - y) / bbox.height
        if not (0.55 <= normalized_x <= 1.08 and -0.05 <= normalized_y <= 0.30):
            continue
        alignment = float(
            np.exp(
                -((normalized_x - 0.92) / 0.18) ** 2
                -((normalized_y - 0.08) / 0.16) ** 2
            )
        )
        evidence = match.score * alignment
        if evidence > best_close_evidence:
            best_close_evidence = evidence
            best_close_score = match.score
            best_close_alignment = alignment

    inside = grey[y:bottom, x:right]
    outside_mask = np.ones(grey.shape, dtype=bool)
    outside_mask[y:bottom, x:right] = False
    foreground_contrast = _mean_difference(inside, grey[outside_mask])
    close_support = min(best_close_evidence / 0.55, 1.0)
    confidence = 0.50 * boundary_score + 0.15 * neutral_score + 0.35 * close_support
    if boundary_score >= 0.90 and foreground_contrast >= 50.0:
        confidence = max(confidence, 0.90 + 0.08 * neutral_score)
    return _PanelProposal(
        bbox=bbox,
        boundary_score=boundary_score,
        neutral_score=neutral_score,
        close_score=best_close_score,
        close_alignment=best_close_alignment,
        foreground_contrast=foreground_contrast,
        confidence=_clip(confidence),
    )


def detect_active_region(
    image: NDArray[np.uint8], config: DetectorConfig
) -> ActiveRegion | None:
    """Return a conservative foreground region or ``None`` when ambiguous."""

    original_height, original_width = image.shape[:2]
    scale = min(1.0, 300.0 / original_width)
    resized = cv2.resize(
        image,
        (round(original_width * scale), round(original_height * scale)),
        interpolation=cv2.INTER_AREA,
    )
    grey = cv2.cvtColor(resized, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(resized, cv2.COLOR_BGR2HSV)
    original_grey = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    original_edge = cv2.Canny(cv2.GaussianBlur(original_grey, (3, 3), 0), 40, 120)
    close_matches = [
        _CloseMatch(match.x * scale, match.y * scale, match.score, match.size * scale)
        for match in _close_matches(original_edge)
    ]
    height, width = grey.shape
    proposals: list[_PanelProposal] = []

    for width_ratio in np.arange(0.25, 0.81, 0.05):
        panel_width = round(width * width_ratio)
        left = round((width - panel_width) / 2)
        for height_ratio in np.arange(0.16, 0.52, 0.04):
            panel_height = round(height * height_ratio)
            aspect = max(panel_width / panel_height, panel_height / panel_width)
            if aspect > 3.0:
                continue
            for center_y_ratio in np.arange(0.22, 0.91, 0.025):
                top = round(height * center_y_ratio - panel_height / 2)
                if top < 4 or top + panel_height >= height - 4:
                    continue
                bbox = BBox(left, top, panel_width, panel_height)
                proposal = _proposal_features(grey, hsv, bbox, close_matches)
                supported_by_close = (
                    proposal.close_score >= 0.495
                    and proposal.close_alignment >= 0.45
                )
                area_ratio = bbox.area / (width * height)
                supported_by_boundary = (
                    proposal.boundary_score >= 0.90
                    and area_ratio >= 0.20
                    and proposal.foreground_contrast >= 50.0
                )
                if supported_by_close or supported_by_boundary:
                    proposals.append(proposal)

    if not proposals:
        return None
    best = max(
        proposals,
        key=lambda proposal: (
            proposal.confidence
            - (0.60 if proposal.close_score > 0.0 else 0.0)
            * proposal.bbox.area
            / (width * height),
            -proposal.bbox.area,
            -abs(proposal.bbox.y + proposal.bbox.height / 2 - height * 0.55),
        ),
    )
    if best.confidence < config.active_layer_min_confidence:
        return None
    unpadded = BBox(
        round(best.bbox.x / scale),
        round(best.bbox.y / scale),
        round(best.bbox.width / scale),
        round(best.bbox.height / scale),
    )
    horizontal_padding = round(unpadded.width * 0.02)
    top_padding_ratio = 0.12 if best.close_score < 0.495 else 0.03
    top_padding = round(unpadded.height * top_padding_ratio)
    bottom_padding = round(unpadded.height * 0.20)
    left = max(0, unpadded.x - horizontal_padding)
    top = max(0, unpadded.y - top_padding)
    right = min(original_width, unpadded.right + horizontal_padding)
    bottom = min(original_height, unpadded.bottom + bottom_padding)
    scaled_bbox = BBox(left, top, right - left, bottom - top)
    reasons = (
        "active_layer:centered_panel",
        f"active_layer:boundary={best.boundary_score:.3f}",
        f"active_layer:close={best.close_score:.3f}",
        f"active_layer:close_alignment={best.close_alignment:.3f}",
    )
    return ActiveRegion(scaled_bbox, round(best.confidence, 6), reasons)


def detect_close_control(
    image: NDArray[np.uint8], active_region: ActiveRegion
) -> tuple[BBox, float] | None:
    """Locate a modal close control using the existing X-template evidence."""

    height, width = image.shape[:2]
    grey = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    edge = cv2.Canny(cv2.GaussianBlur(grey, (3, 3), 0), 40, 120)
    region = active_region.bbox
    matches = [
        match
        for match in _close_matches(edge)
        if match.score >= 0.49
        and region.x + region.width * 0.55 <= match.x <= region.right + region.width * 0.08
        and region.y - region.height * 0.08 <= match.y <= region.y + region.height * 0.30
    ]
    if not matches:
        return None
    best = max(matches, key=lambda match: match.score)
    portrait = height > width * 1.25
    side = round(min(width, height) * (0.052 if portrait else 0.040))
    left = max(0, min(width - side, round(best.x - side / 2)))
    top = max(0, min(height - side, round(best.y - side / 2)))
    return BBox(left, top, side, side), round(best.score, 6)


def candidate_center_is_active(bbox: BBox, active_region: ActiveRegion) -> bool:
    center_x = bbox.x + bbox.width / 2
    center_y = bbox.y + bbox.height / 2
    return (
        active_region.bbox.x <= center_x <= active_region.bbox.right
        and active_region.bbox.y <= center_y <= active_region.bbox.bottom
    )


def candidate_is_active_container(bbox: BBox, active_region: ActiveRegion) -> bool:
    intersection_width = max(
        0, min(bbox.right, active_region.bbox.right) - max(bbox.x, active_region.bbox.x)
    )
    intersection_height = max(
        0, min(bbox.bottom, active_region.bbox.bottom) - max(bbox.y, active_region.bbox.y)
    )
    intersection = intersection_width * intersection_height
    smaller = min(bbox.area, active_region.bbox.area)
    return (
        smaller > 0
        and intersection / smaller >= 0.85
        and bbox.area >= active_region.bbox.area * 0.55
    )
