"""Image input and atomic candidate-document output."""

from __future__ import annotations

import json
import os
import tempfile
from datetime import UTC, datetime
from pathlib import Path

import cv2
import numpy as np

from hotarea_cv.detector import detect_candidates
from hotarea_cv.errors import ImageReadError, OutputWriteError
from hotarea_cv.models import CandidateDocument, DetectorConfig


def _utc_now() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds").replace("+00:00", "Z")


def _atomic_write_json(output_path: Path, document: CandidateDocument) -> None:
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
            json.dump(document.to_dict(), temporary, ensure_ascii=False, indent=2)
            temporary.write("\n")
        os.replace(temporary_path, output_path)
    except OSError as error:
        if temporary_path is not None:
            temporary_path.unlink(missing_ok=True)
        raise OutputWriteError(f"无法写入候选框文件：{output_path}") from error


def _read_image(image_path: Path) -> np.ndarray:
    try:
        encoded = np.fromfile(image_path, dtype=np.uint8)
    except OSError as error:
        raise ImageReadError(f"无法读取图片：{image_path}") from error
    if encoded.size == 0:
        raise ImageReadError(f"无法读取图片：{image_path}")
    image = cv2.imdecode(encoded, cv2.IMREAD_UNCHANGED)
    if image is None:
        raise ImageReadError(f"无法读取图片：{image_path}")
    return image


def detect_file(
    image_path: str | Path,
    output_path: str | Path,
    config: DetectorConfig | None = None,
) -> CandidateDocument:
    """Detect candidates from a local image and atomically write JSON."""

    input_path = Path(image_path)
    destination = Path(output_path)
    image = _read_image(input_path)
    try:
        candidates = detect_candidates(image, config)
    except (ValueError, cv2.error) as error:
        raise ImageReadError(f"无法处理图片：{input_path}") from error

    height, width = image.shape[:2]
    document = CandidateDocument(
        image_path=str(image_path),
        image_width=width,
        image_height=height,
        candidates=tuple(candidates),
        created_at=_utc_now(),
    )
    _atomic_write_json(destination, document)
    return document
