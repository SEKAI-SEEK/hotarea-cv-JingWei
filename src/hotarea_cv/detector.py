"""Traditional OpenCV candidate generation.

The pipeline borrows only high-level patterns from established CV projects:
separate preprocessing, contour extraction, filtering and conservative merge
stages. It does not copy third-party implementation code.
"""

from __future__ import annotations

from collections.abc import Iterable

import cv2
import numpy as np
from numpy.typing import NDArray

from hotarea_cv.active_layer import (
    candidate_center_is_active,
    candidate_is_active_container,
    detect_active_region,
    detect_close_control,
)
from hotarea_cv.models import (
    BBox,
    Candidate,
    CandidateDecision,
    DetectionDiagnostics,
    DetectionRun,
    DetectorConfig,
    RawCandidate,
)
from hotarea_cv.semantic import rerank_candidates

SOURCE = "opencv_contour"


def _clip(value: float, lower: float = 0.0, upper: float = 1.0) -> float:
    return max(lower, min(value, upper))


def _bbox_iou(first: BBox, second: BBox) -> float:
    intersection = _intersection_area(first, second)
    union = first.area + second.area - intersection
    return intersection / union if union else 0.0


def _intersection_area(first: BBox, second: BBox) -> int:
    width = max(0, min(first.right, second.right) - max(first.x, second.x))
    height = max(0, min(first.bottom, second.bottom) - max(first.y, second.y))
    return width * height


def _containment(first: BBox, second: BBox) -> float:
    smaller = min(first.area, second.area)
    return _intersection_area(first, second) / smaller if smaller else 0.0


def _union_bbox(first: BBox, second: BBox) -> BBox:
    left = min(first.x, second.x)
    top = min(first.y, second.y)
    right = max(first.right, second.right)
    bottom = max(first.bottom, second.bottom)
    return BBox(left, top, right - left, bottom - top)


def _size_delta(first: BBox, second: BBox) -> float:
    width_delta = abs(first.width - second.width) / max(first.width, second.width)
    height_delta = abs(first.height - second.height) / max(first.height, second.height)
    return max(width_delta, height_delta)


def _aspect_ratio(bbox: BBox) -> float:
    return max(bbox.width / bbox.height, bbox.height / bbox.width)


def _touch_count(bbox: BBox, image_width: int, image_height: int) -> int:
    return sum(
        (
            bbox.x <= 0,
            bbox.y <= 0,
            bbox.right >= image_width,
            bbox.bottom >= image_height,
        )
    )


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


def _preprocess(
    image: NDArray[np.generic], config: DetectorConfig
) -> dict[str, NDArray[np.uint8]]:
    grey = _normalise_image(image)
    blurred = cv2.GaussianBlur(grey, (3, 3), 0)
    _, otsu_binary = cv2.threshold(blurred, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    _, otsu_inverse = cv2.threshold(
        blurred, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU
    )
    canny = cv2.Canny(blurred, config.canny_low, config.canny_high)
    kernel = cv2.getStructuringElement(
        cv2.MORPH_RECT, (config.close_kernel, config.close_kernel)
    )
    masks = {
        "canny": canny,
        "otsu_binary": otsu_binary,
        "otsu_inverse": otsu_inverse,
    }
    if config.close_iterations:
        masks = {
            name: cv2.morphologyEx(
                mask,
                cv2.MORPH_CLOSE,
                kernel,
                iterations=config.close_iterations,
            )
            for name, mask in masks.items()
        }
    return masks


def _extract_branch_candidates(
    mask: NDArray[np.uint8],
    branch: str,
    image_width: int,
    image_height: int,
    config: DetectorConfig,
) -> list[RawCandidate]:
    contours, hierarchy = cv2.findContours(mask, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE)
    hierarchy_rows = hierarchy[0] if hierarchy is not None else []
    image_area = image_width * image_height
    min_width = max(config.min_side_px, round(image_width * config.min_side_ratio))
    min_height = max(config.min_side_px, round(image_height * config.min_side_ratio))
    raw: list[RawCandidate] = []

    for index, contour in enumerate(contours):
        x, y, width, height = cv2.boundingRect(contour)
        bbox = BBox(
            max(0, x),
            max(0, y),
            min(width, image_width - max(0, x)),
            min(height, image_height - max(0, y)),
        )
        if bbox.width < min_width or bbox.height < min_height:
            continue
        if bbox.area <= 0:
            continue

        bbox_area_ratio = bbox.area / image_area
        if not config.min_area_ratio <= bbox_area_ratio <= config.max_area_ratio:
            continue
        if _aspect_ratio(bbox) > config.max_aspect_ratio:
            continue

        contour_area = abs(float(cv2.contourArea(contour)))
        rectangularity = _clip(contour_area / bbox.area)
        hull = cv2.convexHull(contour)
        hull_area = abs(float(cv2.contourArea(hull)))
        solidity = _clip(contour_area / hull_area) if hull_area else 0.0
        has_child = len(hierarchy_rows) > 0 and hierarchy_rows[index][2] >= 0
        if rectangularity < config.min_rectangularity and not has_child:
            continue

        touch_count = _touch_count(bbox, image_width, image_height)
        if touch_count >= 3:
            continue
        if touch_count and bbox_area_ratio > 0.25:
            continue
        if bbox_area_ratio > 0.25 and not has_child:
            continue

        clip = mask[bbox.y : bbox.bottom, bbox.x : bbox.right]
        edge_density = float(np.count_nonzero(clip)) / bbox.area
        edge_support = _clip(edge_density / 0.15)
        raw.append(
            RawCandidate(
                bbox=bbox,
                rectangularity=rectangularity,
                solidity=solidity,
                edge_support=edge_support,
                branches={branch},
                has_hierarchy=has_child,
                touches_border=touch_count > 0,
            )
        )

    return raw


def _extract_raw_candidates(
    image: NDArray[np.generic], config: DetectorConfig
) -> list[RawCandidate]:
    image_height, image_width = image.shape[:2]
    candidates: list[RawCandidate] = []
    for branch, mask in _preprocess(image, config).items():
        candidates.extend(
            _extract_branch_candidates(mask, branch, image_width, image_height, config)
        )
    return candidates


def _extract_surface_candidates(
    image: NDArray[np.generic], config: DetectorConfig
) -> list[RawCandidate]:
    """Connect nearby edge fragments into control-surface proposals."""

    grey = _normalise_image(image)
    blurred = cv2.GaussianBlur(grey, (3, 3), 0)
    edge = cv2.Canny(blurred, 40, 120)
    image_height, image_width = grey.shape
    if image_width < 500 or image_height < 300:
        return []
    image_area = image_width * image_height
    raw: list[RawCandidate] = []
    kernel_ratios = (
        (0.004, 0.002),
        (0.008, 0.003),
        (0.015, 0.004),
        (0.025, 0.006),
        (0.040, 0.008),
    )
    for horizontal_ratio, vertical_ratio in kernel_ratios:
        kernel_width = max(3, round(image_width * horizontal_ratio)) | 1
        kernel_height = max(3, round(image_height * vertical_ratio)) | 1
        kernel = cv2.getStructuringElement(
            cv2.MORPH_RECT, (kernel_width, kernel_height)
        )
        connected = cv2.morphologyEx(edge, cv2.MORPH_CLOSE, kernel, iterations=1)
        contours, hierarchy = cv2.findContours(
            connected, cv2.RETR_TREE, cv2.CHAIN_APPROX_SIMPLE
        )
        hierarchy_rows = hierarchy[0] if hierarchy is not None else []
        branch = f"surface_close:{kernel_width}x{kernel_height}"
        for index, contour in enumerate(contours):
            x, y, width, height = cv2.boundingRect(contour)
            bbox = BBox(x, y, width, height)
            area_ratio = bbox.area / image_area
            if not 0.00025 <= area_ratio <= 0.12:
                continue
            if width < max(10, round(image_width * 0.008)):
                continue
            if height < max(10, round(image_height * 0.008)):
                continue
            if _aspect_ratio(bbox) > 16:
                continue
            contour_area = abs(float(cv2.contourArea(contour)))
            rectangularity = _clip(contour_area / bbox.area)
            hull = cv2.convexHull(contour)
            hull_area = abs(float(cv2.contourArea(hull)))
            solidity = _clip(contour_area / hull_area) if hull_area else 0.0
            has_child = len(hierarchy_rows) > 0 and hierarchy_rows[index][2] >= 0
            if rectangularity < 0.12 and not has_child:
                continue
            clip = connected[y : y + height, x : x + width]
            edge_density = float(np.count_nonzero(clip)) / bbox.area
            raw.append(
                RawCandidate(
                    bbox=bbox,
                    rectangularity=rectangularity,
                    solidity=solidity,
                    edge_support=_clip(edge_density / 0.12),
                    branches={branch},
                    has_hierarchy=has_child,
                    touches_border=_touch_count(bbox, image_width, image_height) > 0,
                )
            )
    return raw


def _merge_pair(first: RawCandidate, second: RawCandidate, reason: str) -> RawCandidate:
    return RawCandidate(
        bbox=_union_bbox(first.bbox, second.bbox),
        rectangularity=max(first.rectangularity, second.rectangularity),
        solidity=max(first.solidity, second.solidity),
        edge_support=max(first.edge_support, second.edge_support),
        branches=first.branches | second.branches,
        has_hierarchy=first.has_hierarchy or second.has_hierarchy,
        touches_border=first.touches_border or second.touches_border,
        merge_reasons=[*first.merge_reasons, *second.merge_reasons, reason],
        absorbed_children=first.absorbed_children + second.absorbed_children,
    )


def _deduplicate(
    candidates: Iterable[RawCandidate], config: DetectorConfig
) -> list[RawCandidate]:
    pending = sorted(candidates, key=lambda item: (-item.bbox.area, item.bbox.y, item.bbox.x))
    merged: list[RawCandidate] = []

    for candidate in pending:
        for index, existing in enumerate(merged):
            iou = _bbox_iou(candidate.bbox, existing.bbox)
            containment = _containment(candidate.bbox, existing.bbox)
            near_duplicate = (
                containment >= config.near_containment
                and _size_delta(candidate.bbox, existing.bbox) <= config.near_size_delta
            )
            if iou >= config.duplicate_iou or near_duplicate:
                if iou >= config.duplicate_iou:
                    reason = f"merge:duplicate_iou={iou:.3f}"
                else:
                    reason = f"merge:near_containment={containment:.3f}"
                merged[index] = _merge_pair(existing, candidate, reason)
                break
        else:
            merged.append(candidate)

    return merged


def _is_trusted_parent(
    candidate: RawCandidate, image_area: int, config: DetectorConfig
) -> bool:
    return (
        candidate.has_hierarchy
        and candidate.rectangularity >= config.trusted_parent_rectangularity
        and candidate.bbox.area / image_area <= config.trusted_parent_max_area_ratio
        and _aspect_ratio(candidate.bbox) <= config.trusted_parent_max_aspect_ratio
    )


def _absorb_nested_fragments(
    candidates: list[RawCandidate],
    image_area: int,
    config: DetectorConfig,
) -> list[RawCandidate]:
    ordered = sorted(candidates, key=lambda item: -item.bbox.area)
    removed: set[int] = set()

    for parent_index, parent in enumerate(ordered):
        if parent_index in removed or not _is_trusted_parent(parent, image_area, config):
            continue
        child_indexes: list[int] = []
        child_area = 0
        for child_index, child in enumerate(ordered):
            if child_index == parent_index or child_index in removed:
                continue
            if child.bbox.area >= parent.bbox.area:
                continue
            if _containment(parent.bbox, child.bbox) < config.child_containment:
                continue
            child_parent_area_ratio = child.bbox.area / parent.bbox.area
            if (
                child_parent_area_ratio > config.child_max_area_ratio
                and _is_trusted_parent(child, image_area, config)
            ):
                continue
            child_indexes.append(child_index)
            child_area += child.bbox.area

        if child_indexes and child_area / parent.bbox.area <= config.child_total_area_ratio:
            removed.update(child_indexes)
            parent.absorbed_children += len(child_indexes)
            parent.merge_reasons.append(f"merge:nested_fragments={len(child_indexes)}")

    return [candidate for index, candidate in enumerate(ordered) if index not in removed]


def _score(candidate: RawCandidate) -> float:
    hierarchy_support = 1.0 if candidate.has_hierarchy or candidate.absorbed_children else 0.0
    score = (
        0.35 * candidate.rectangularity
        + 0.25 * candidate.solidity
        + 0.20 * candidate.edge_support
        + 0.20 * hierarchy_support
    )
    if candidate.touches_border:
        score -= 0.20
    return round(_clip(score), 6)


def _reasons(candidate: RawCandidate) -> tuple[str, ...]:
    reasons = [f"branch:{branch}" for branch in sorted(candidate.branches)]
    reasons.extend(sorted(set(candidate.merge_reasons)))
    if candidate.touches_border:
        reasons.append("penalty:border_touch")
    reasons.extend(
        (
            f"shape:rectangularity={candidate.rectangularity:.3f}",
            f"shape:solidity={candidate.solidity:.3f}",
            f"support:edge={candidate.edge_support:.3f}",
        )
    )
    return tuple(reasons)


def _detect_visual_candidates(
    image: NDArray[np.generic], config: DetectorConfig | None = None
) -> list[Candidate]:
    detector_config = config or DetectorConfig()
    detector_config.validate()
    _normalise_image(image)
    image_height, image_width = image.shape[:2]
    raw = _extract_raw_candidates(image, detector_config)
    deduplicated = _deduplicate(raw, detector_config)
    merged = _absorb_nested_fragments(
        deduplicated, image_width * image_height, detector_config
    )
    surface_raw = _extract_surface_candidates(image, detector_config)
    surface_deduplicated = _deduplicate(surface_raw, detector_config)
    for surface in surface_deduplicated:
        if any(_bbox_iou(surface.bbox, existing.bbox) >= 0.75 for existing in merged):
            continue
        merged.append(surface)
    ordered = sorted(
        merged,
        key=lambda item: (
            item.bbox.y,
            item.bbox.x,
            item.bbox.width,
            item.bbox.height,
        ),
    )

    return [
        Candidate(
            id=f"cand_{index:04d}",
            bbox=candidate.bbox,
            score=_score(candidate),
            source=SOURCE,
            reasons=_reasons(candidate),
        )
        for index, candidate in enumerate(ordered, start=1)
    ]


def detect_candidates_with_diagnostics(
    image: NDArray[np.generic], config: DetectorConfig | None = None
) -> DetectionRun:
    """Detect candidates and retain non-schema tuning diagnostics."""

    detector_config = config or DetectorConfig()
    detector_config.validate()
    visual_candidates = _detect_visual_candidates(image, detector_config)
    decision_trace: list[CandidateDecision] = []
    active_region = (
        detect_active_region(image, detector_config)
        if detector_config.enable_active_layer and len(visual_candidates) >= 5
        else None
    )
    contextual_candidates = visual_candidates
    active_suppressed = 0
    if active_region is not None:
        contextual_candidates = []
        for candidate in visual_candidates:
            if not candidate_center_is_active(candidate.bbox, active_region):
                active_suppressed += 1
                decision_trace.append(
                    CandidateDecision(candidate, "active_layer", "outside_active_layer")
                )
                continue
            if candidate_is_active_container(candidate.bbox, active_region):
                active_suppressed += 1
                decision_trace.append(
                    CandidateDecision(candidate, "active_layer", "active_layer_container")
                )
                continue
            contextual_candidates.append(
                Candidate(
                    id=candidate.id,
                    bbox=candidate.bbox,
                    score=candidate.score,
                    source=candidate.source,
                    reasons=(*candidate.reasons, "context:active_layer"),
                )
            )
        close_control = detect_close_control(image, active_region)
        if close_control is not None:
            close_bbox, template_score = close_control
            retained_contextual: list[Candidate] = []
            for item in contextual_candidates:
                if (
                    _bbox_iou(close_bbox, item.bbox) >= 0.40
                    or _containment(close_bbox, item.bbox) >= 0.85
                ):
                    active_suppressed += 1
                    decision_trace.append(
                        CandidateDecision(item, "active_layer", "replaced_by_close_control")
                    )
                else:
                    retained_contextual.append(item)
            contextual_candidates = retained_contextual
            contextual_candidates.append(
                Candidate(
                    id="cand_close_template",
                    bbox=close_bbox,
                    score=0.92,
                    source="opencv_template_match",
                    reasons=(
                        "branch:close_template",
                        f"match:close_x={template_score:.3f}",
                        "context:active_layer",
                    ),
                )
            )

    semantic_suppressed = 0
    semantic_penalties: dict[str, int] = {}
    final_candidates = contextual_candidates
    if detector_config.enable_semantic_rerank:
        final_candidates, semantic_suppressed, semantic_penalties = rerank_candidates(
            contextual_candidates,
            image.shape[1],
            image.shape[0],
            detector_config,
            active_region,
            decision_trace,
        )

    reindexed = tuple(
        Candidate(
            id=f"cand_{index:04d}",
            bbox=candidate.bbox,
            score=candidate.score,
            source=candidate.source,
            reasons=candidate.reasons,
        )
        for index, candidate in enumerate(final_candidates, start=1)
    )
    diagnostics = DetectionDiagnostics(
        visual_candidate_count=len(visual_candidates),
        active_region=active_region,
        active_layer_suppressed=active_suppressed,
        semantic_suppressed=semantic_suppressed,
        semantic_penalties=semantic_penalties,
        suppressed_candidates=tuple(decision_trace),
    )
    return DetectionRun(reindexed, diagnostics)


def detect_candidates(
    image: NDArray[np.generic], config: DetectorConfig | None = None
) -> list[Candidate]:
    """Detect reviewable candidates without reading or writing annotations."""

    return list(detect_candidates_with_diagnostics(image, config).candidates)
