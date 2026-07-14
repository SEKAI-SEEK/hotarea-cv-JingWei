"""Explainable interaction-likelihood reranking.

This stage never infers actions and never promotes candidates to annotations.
It only penalizes common hard-negative visual patterns observed in reviewed UI
screenshots.
"""

from __future__ import annotations

from collections import Counter

from hotarea_cv.models import ActiveRegion, Candidate, CandidateDecision, DetectorConfig


def _intersection_area(first: Candidate, second: Candidate) -> int:
    width = max(0, min(first.bbox.right, second.bbox.right) - max(first.bbox.x, second.bbox.x))
    height = max(
        0, min(first.bbox.bottom, second.bbox.bottom) - max(first.bbox.y, second.bbox.y)
    )
    return width * height


def rerank_candidates(
    candidates: list[Candidate],
    image_width: int,
    image_height: int,
    config: DetectorConfig,
    active_region: ActiveRegion | None = None,
    decision_trace: list[CandidateDecision] | None = None,
) -> tuple[list[Candidate], int, dict[str, int]]:
    image_area = image_width * image_height
    penalties: Counter[str] = Counter()
    ranked: list[Candidate] = []
    ranking_scores: dict[str, float] = {}

    for candidate in candidates:
        bbox = candidate.bbox
        area_ratio = bbox.area / image_area
        height_ratio = bbox.height / image_height
        aspect = max(bbox.width / bbox.height, bbox.height / bbox.width)
        score = candidate.score
        reasons = list(candidate.reasons)
        is_close_template = candidate.source == "opencv_template_match"
        is_surface = any(reason.startswith("branch:surface_close:") for reason in reasons)
        has_nested_support = any(
            reason.startswith("merge:nested_fragments=") for reason in reasons
        )
        branch_count = sum(
            reason.startswith(("branch:canny", "branch:otsu_binary", "branch:otsu_inverse"))
            for reason in reasons
        )
        is_control_surface = (
            is_surface and height_ratio >= 0.018 and area_ratio >= 0.0004
        )
        is_strong_base_control = (
            not is_surface
            and (has_nested_support or branch_count >= 2)
            and min(bbox.width, bbox.height) / min(image_width, image_height) >= 0.015
            and area_ratio <= 0.08
        )

        if area_ratio < config.tiny_area_ratio:
            score -= 0.30
            penalties["tiny_fragment"] += 1
            reasons.append("semantic:tiny_fragment")
        if (
            aspect >= config.text_line_aspect_ratio
            and height_ratio <= config.text_line_max_height_ratio
        ):
            score -= 0.10 if is_control_surface or has_nested_support else 0.45
            penalties["text_line_like"] += 1
            reasons.append("semantic:text_line_like")
        contained_count = sum(
            other.id != candidate.id
            and bbox.x <= other.bbox.x + other.bbox.width / 2 <= bbox.right
            and bbox.y <= other.bbox.y + other.bbox.height / 2 <= bbox.bottom
            for other in candidates
        )
        if contained_count >= 3 and area_ratio >= config.container_area_ratio:
            score -= 0.25
            penalties["container_with_children"] += 1
            reasons.append(f"semantic:container_children={contained_count}")

        substantial_children = []
        for other in candidates:
            if other.id == candidate.id or other.score < 0.80:
                continue
            relative_area = other.bbox.area / bbox.area
            if not 0.18 <= relative_area <= 0.72:
                continue
            if other.bbox.height / bbox.height < 0.30:
                continue
            center_x = other.bbox.x + other.bbox.width / 2
            center_y = other.bbox.y + other.bbox.height / 2
            if bbox.x <= center_x <= bbox.right and bbox.y <= center_y <= bbox.bottom:
                substantial_children.append(other)
        separates_siblings = False
        for index, first in enumerate(substantial_children):
            for second in substantial_children[index + 1 :]:
                first_center_x = first.bbox.x + first.bbox.width / 2
                second_center_x = second.bbox.x + second.bbox.width / 2
                vertical_overlap = max(
                    0,
                    min(first.bbox.bottom, second.bbox.bottom)
                    - max(first.bbox.y, second.bbox.y),
                )
                if (
                    abs(first_center_x - second_center_x) >= bbox.width * 0.22
                    and vertical_overlap
                    >= min(first.bbox.height, second.bbox.height) * 0.50
                ):
                    separates_siblings = True
                    break
            if separates_siblings:
                break
        if separates_siblings:
            score -= 0.60
            penalties["sibling_container"] += 1
            reasons.append("semantic:sibling_container")

        width_over_height = bbox.width / bbox.height
        if is_control_surface:
            score += 0.18
            reasons.append("interaction:control_surface")
        if has_nested_support:
            score += 0.10
            reasons.append("interaction:content_support")
        if is_strong_base_control:
            score += 0.35
            reasons.append("interaction:multi_branch_control")
        if is_close_template:
            score += 0.75
            reasons.append("interaction:close_template")
        if 0.55 <= width_over_height <= 9 and 0.0005 <= area_ratio <= 0.06:
            score += 0.08
            reasons.append("interaction:control_geometry")
        center_x_ratio = (bbox.x + bbox.width / 2) / image_width
        center_y_ratio = (bbox.y + bbox.height / 2) / image_height
        if (
            active_region is None
            and image_height > image_width * 1.25
            and center_y_ratio >= 0.84
        ):
            score += 0.12
            reasons.append("interaction:bottom_navigation_prior")
        if 1.8 <= width_over_height <= 10 and 0.12 <= center_x_ratio <= 0.88:
            score += 0.08
            reasons.append("interaction:wide_action_prior")
        if active_region is not None:
            relative_y = (
                bbox.y + bbox.height / 2 - active_region.bbox.y
            ) / active_region.bbox.height
            if (
                1.5 <= width_over_height <= 10
                and relative_y >= 0.30
                and bbox.height / active_region.bbox.height >= 0.045
            ):
                score += 0.16
                reasons.append("interaction:active_action_row")

        ranking_scores[candidate.id] = score
        output_score = round(max(0.0, min(score, 1.0)), 6)
        if output_score < config.min_candidate_score:
            if decision_trace is not None:
                decision_trace.append(
                    CandidateDecision(
                        candidate=Candidate(
                            id=candidate.id,
                            bbox=bbox,
                            score=output_score,
                            source=candidate.source,
                            reasons=tuple(reasons),
                        ),
                        stage="semantic_filter",
                        reason="below_score_threshold",
                    )
                )
            continue
        ranked.append(
            Candidate(
                id=candidate.id,
                bbox=bbox,
                score=output_score,
                source=candidate.source,
                reasons=tuple(reasons),
            )
        )

    ranked.sort(
        key=lambda item: (
            -ranking_scores[item.id],
            -item.bbox.area,
            item.bbox.y,
            item.bbox.x,
        )
    )
    selected: list[Candidate] = []
    limit = config.max_candidates_active if active_region else config.max_candidates_page
    for candidate in ranked:
        if len(selected) >= limit:
            if decision_trace is not None:
                decision_trace.append(
                    CandidateDecision(
                        candidate=candidate,
                        stage="semantic_filter",
                        reason="candidate_limit",
                    )
                )
            continue
        duplicate = False
        for existing in selected:
            intersection = _intersection_area(candidate, existing)
            union = candidate.bbox.area + existing.bbox.area - intersection
            iou = intersection / union if union else 0.0
            smaller = min(candidate.bbox.area, existing.bbox.area)
            containment = intersection / smaller if smaller else 0.0
            if iou >= 0.58 or containment >= 0.94:
                duplicate = True
                break
        if duplicate:
            penalties["interaction_duplicate"] += 1
            if decision_trace is not None:
                decision_trace.append(
                    CandidateDecision(
                        candidate=candidate,
                        stage="semantic_filter",
                        reason="interaction_duplicate",
                    )
                )
            continue
        selected.append(candidate)

    suppressed = len(candidates) - len(selected)
    return selected, suppressed, dict(penalties)
