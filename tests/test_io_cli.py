from __future__ import annotations

import json
from pathlib import Path

import cv2
import numpy as np
from jsonschema import Draft202012Validator, FormatChecker

from hotarea_cv.cli import _build_parser, main
from hotarea_cv.errors import ImageReadError, OutputWriteError
from hotarea_cv.io import detect_file


def _write_image(path: Path, *, blank: bool = False) -> None:
    image = np.full((120, 200, 3), 255, dtype=np.uint8)
    if not blank:
        cv2.rectangle(image, (40, 40), (160, 85), (20, 20, 20), -1)
        cv2.rectangle(image, (65, 58), (110, 66), (245, 245, 245), -1)
    encoded, buffer = cv2.imencode(path.suffix, image)
    assert encoded
    buffer.tofile(path)


def test_detect_file_writes_schema_valid_document(tmp_path: Path) -> None:
    image_path = tmp_path / "ui.png"
    output_path = tmp_path / "nested" / "ui.candidates.json"
    _write_image(image_path)

    document = detect_file(image_path, output_path)
    payload = json.loads(output_path.read_text(encoding="utf-8"))
    schema = json.loads(Path("schemas/candidates.schema.json").read_text(encoding="utf-8"))
    validator = Draft202012Validator(schema, format_checker=FormatChecker())

    assert list(validator.iter_errors(payload)) == []
    assert payload == document.to_dict()
    assert payload["metadata"]["created_by"] == "hotarea-cv-opencv-detector"
    assert payload["image"]["path"] == str(image_path)


def test_detect_file_supports_unicode_windows_paths(tmp_path: Path) -> None:
    unicode_dir = tmp_path / "训练图片集"
    unicode_dir.mkdir()
    image_path = unicode_dir / "按钮.png"
    output_path = unicode_dir / "候选框.json"
    _write_image(image_path)

    document = detect_file(image_path, output_path)

    assert output_path.exists()
    assert document.image_path == str(image_path)


def test_zero_candidates_is_a_successful_document(tmp_path: Path) -> None:
    image_path = tmp_path / "blank.png"
    output_path = tmp_path / "blank.json"
    _write_image(image_path, blank=True)

    document = detect_file(image_path, output_path)

    assert document.candidates == ()
    assert json.loads(output_path.read_text(encoding="utf-8"))["candidates"] == []


def test_unreadable_image_does_not_create_output(tmp_path: Path) -> None:
    image_path = tmp_path / "broken.png"
    output_path = tmp_path / "output.json"
    image_path.write_text("not an image", encoding="utf-8")

    try:
        detect_file(image_path, output_path)
    except ImageReadError:
        pass
    else:
        raise AssertionError("broken image should raise ImageReadError")
    assert not output_path.exists()


def test_output_failure_removes_temporary_file(tmp_path: Path) -> None:
    image_path = tmp_path / "ui.png"
    output_path = tmp_path / "destination"
    _write_image(image_path)
    output_path.mkdir()

    try:
        detect_file(image_path, output_path)
    except OutputWriteError:
        pass
    else:
        raise AssertionError("directory output should raise OutputWriteError")
    assert list(tmp_path.glob(".destination.*.tmp")) == []


def test_cli_exit_codes_and_chinese_errors(tmp_path: Path, capsys: object) -> None:
    image_path = tmp_path / "ui.png"
    output_path = tmp_path / "output.json"
    _write_image(image_path)

    assert main(["detect", "--image", str(image_path), "--output", str(output_path)]) == 0
    assert output_path.exists()
    missing_args = [
        "detect",
        "--image",
        str(tmp_path / "missing.png"),
        "--output",
        str(output_path),
    ]
    assert main(missing_args) == 3
    assert main(["detect", "--image", str(image_path)]) == 2

    captured = capsys.readouterr()  # type: ignore[attr-defined]
    assert "图片错误" in captured.err
    assert "参数错误" in captured.err


def test_cli_help_is_chinese() -> None:
    help_text = _build_parser().format_help()

    assert "用法：" in help_text or "用法:" in help_text
    assert "可用命令" in help_text
    assert "选项" in help_text
    assert "显示帮助信息并退出" in help_text
