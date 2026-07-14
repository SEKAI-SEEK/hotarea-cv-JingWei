"""Candidate detector data models.

These models intentionally have no dependency on the annotation schema or an
annotation writer. Detector results remain candidates until a human confirms
them in a separate workflow.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


@dataclass(frozen=True, slots=True)
class BBox:
    """A rectangle in original-image pixel coordinates."""

    x: int
    y: int
    width: int
    height: int

    @property
    def right(self) -> int:
        return self.x + self.width

    @property
    def bottom(self) -> int:
        return self.y + self.height

    @property
    def area(self) -> int:
        return self.width * self.height

    def to_dict(self) -> dict[str, int]:
        return {
            "x": self.x,
            "y": self.y,
            "width": self.width,
            "height": self.height,
        }


@dataclass(frozen=True, slots=True)
class Candidate:
    """A reviewable detector proposal, never a formal annotation."""

    id: str
    bbox: BBox
    score: float
    source: str
    reasons: tuple[str, ...]

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "bbox": self.bbox.to_dict(),
            "score": self.score,
            "source": self.source,
            "reasons": list(self.reasons),
        }


@dataclass(frozen=True, slots=True)
class CandidateDocument:
    """A complete document matching ``candidates.schema.json``."""

    image_path: str
    image_width: int
    image_height: int
    candidates: tuple[Candidate, ...]
    created_at: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "version": "1.0.0",
            "image": {
                "path": self.image_path,
                "width": self.image_width,
                "height": self.image_height,
            },
            "candidates": [candidate.to_dict() for candidate in self.candidates],
            "metadata": {
                "created_by": "hotarea-cv-opencv-detector",
                "created_at": self.created_at,
                "schema": "schemas/candidates.schema.json",
            },
        }


@dataclass(frozen=True, slots=True)
class DetectorConfig:
    """Conservative, deterministic contour-detector settings."""

    canny_low: int = 50
    canny_high: int = 150
    close_kernel: int = 3
    close_iterations: int = 1
    min_side_px: int = 4
    min_side_ratio: float = 0.005
    min_area_ratio: float = 0.0001
    max_area_ratio: float = 0.60
    max_aspect_ratio: float = 20.0
    min_rectangularity: float = 0.20
    duplicate_iou: float = 0.82
    near_containment: float = 0.92
    near_size_delta: float = 0.10
    trusted_parent_rectangularity: float = 0.55
    trusted_parent_max_area_ratio: float = 0.25
    trusted_parent_max_aspect_ratio: float = 12.0
    child_containment: float = 0.95
    child_max_area_ratio: float = 0.10
    child_total_area_ratio: float = 0.45
    enable_active_layer: bool = True
    active_layer_min_confidence: float = 0.55
    enable_semantic_rerank: bool = True
    min_candidate_score: float = 0.45
    tiny_area_ratio: float = 0.00035
    text_line_aspect_ratio: float = 4.0
    text_line_max_height_ratio: float = 0.045
    container_area_ratio: float = 0.04
    max_candidates_active: int = 10
    max_candidates_page: int = 45

    def validate(self) -> None:
        if not 0 <= self.canny_low < self.canny_high <= 255:
            raise ValueError("Canny 阈值必须满足 0 <= low < high <= 255。")
        if self.close_kernel < 1 or self.close_kernel % 2 == 0:
            raise ValueError("闭运算核尺寸必须是正奇数。")
        if self.close_iterations < 0:
            raise ValueError("闭运算次数不能为负数。")
        if self.min_side_px < 1 or self.min_side_ratio <= 0:
            raise ValueError("最小边长配置无效。")
        if not 0 < self.min_area_ratio < self.max_area_ratio <= 1:
            raise ValueError("面积比例配置无效。")
        for name in (
            "min_rectangularity",
            "duplicate_iou",
            "near_containment",
            "near_size_delta",
            "trusted_parent_rectangularity",
            "trusted_parent_max_area_ratio",
            "child_containment",
            "child_max_area_ratio",
            "child_total_area_ratio",
            "active_layer_min_confidence",
            "min_candidate_score",
            "tiny_area_ratio",
            "text_line_max_height_ratio",
            "container_area_ratio",
        ):
            value = getattr(self, name)
            if not 0 <= value <= 1:
                raise ValueError(f"{name} 必须位于 [0, 1]。")
        if self.max_aspect_ratio < 1 or self.trusted_parent_max_aspect_ratio < 1:
            raise ValueError("最大宽高比不能小于 1。")
        if self.text_line_aspect_ratio < 1:
            raise ValueError("文本行宽高比不能小于 1。")
        if self.max_candidates_active < 1 or self.max_candidates_page < 1:
            raise ValueError("候选数量上限必须为正数。")


@dataclass(slots=True)
class RawCandidate:
    """Internal contour proposal used before candidate IDs are assigned."""

    bbox: BBox
    rectangularity: float
    solidity: float
    edge_support: float
    branches: set[str] = field(default_factory=set)
    has_hierarchy: bool = False
    touches_border: bool = False
    merge_reasons: list[str] = field(default_factory=list)
    absorbed_children: int = 0


@dataclass(frozen=True, slots=True)
class ActiveRegion:
    """A high-confidence foreground interaction region, such as a modal."""

    bbox: BBox
    confidence: float
    reasons: tuple[str, ...]

    def to_dict(self) -> dict[str, Any]:
        return {
            "bbox": self.bbox.to_dict(),
            "confidence": self.confidence,
            "reasons": list(self.reasons),
        }


@dataclass(frozen=True, slots=True)
class CandidateDecision:
    """Read-only explanation for a candidate removed before final output."""

    candidate: Candidate
    stage: str
    reason: str

    def to_dict(self) -> dict[str, Any]:
        return {
            **self.candidate.to_dict(),
            "decision": "ignored",
            "stage": self.stage,
            "decision_reason": self.reason,
        }


@dataclass(frozen=True, slots=True)
class DetectionDiagnostics:
    """Non-schema diagnostics for tuning and benchmark reports."""

    visual_candidate_count: int
    active_region: ActiveRegion | None
    active_layer_suppressed: int
    semantic_suppressed: int
    semantic_penalties: dict[str, int]
    suppressed_candidates: tuple[CandidateDecision, ...] = ()

    def to_dict(self) -> dict[str, Any]:
        return {
            "visual_candidate_count": self.visual_candidate_count,
            "active_region": self.active_region.to_dict() if self.active_region else None,
            "active_layer_suppressed": self.active_layer_suppressed,
            "semantic_suppressed": self.semantic_suppressed,
            "semantic_penalties": dict(sorted(self.semantic_penalties.items())),
            "suppressed_candidates": [item.to_dict() for item in self.suppressed_candidates],
        }


@dataclass(frozen=True, slots=True)
class DetectionRun:
    """Candidates plus diagnostics; only candidates are persisted by detect_file."""

    candidates: tuple[Candidate, ...]
    diagnostics: DetectionDiagnostics
