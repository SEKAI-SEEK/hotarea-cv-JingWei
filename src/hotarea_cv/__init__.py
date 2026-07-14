"""hotarea-cv public detector API."""

from hotarea_cv.benchmark import run_benchmark
from hotarea_cv.detector import detect_candidates, detect_candidates_with_diagnostics
from hotarea_cv.io import detect_file
from hotarea_cv.models import (
    ActiveRegion,
    BBox,
    Candidate,
    CandidateDocument,
    DetectionDiagnostics,
    DetectionRun,
    DetectorConfig,
)

__all__ = [
    "ActiveRegion",
    "BBox",
    "Candidate",
    "CandidateDocument",
    "DetectionDiagnostics",
    "DetectionRun",
    "DetectorConfig",
    "detect_candidates",
    "detect_candidates_with_diagnostics",
    "detect_file",
    "run_benchmark",
]
