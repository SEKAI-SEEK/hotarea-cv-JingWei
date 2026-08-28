"""Local annotator backend for on-demand detector runs and atomic exports."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import tempfile
import threading
import time
import webbrowser
from dataclasses import asdict, dataclass
from datetime import UTC, datetime
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlparse
from uuid import uuid4

import cv2
import numpy as np

from hotarea_cv.detector import detect_candidates_with_diagnostics
from hotarea_cv.models import CandidateDocument, DetectorConfig

PNG_SIGNATURE = b"\x89PNG\r\n\x1a\n"
SAFE_STEM = re.compile(r"[^A-Za-z0-9._-]+")
FRONTEND_VERSION = "jingwei-moment-v2"


def _now() -> str:
    return datetime.now(UTC).isoformat(timespec="seconds").replace("+00:00", "Z")


def _atomic_write(path: Path, data: bytes) -> None:
    temporary: Path | None = None
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(
            dir=path.parent,
            prefix=f".{path.name}.",
            suffix=".tmp",
            delete=False,
        ) as handle:
            temporary = Path(handle.name)
            handle.write(data)
        os.replace(temporary, path)
    finally:
        if temporary is not None:
            temporary.unlink(missing_ok=True)


def _json_bytes(payload: dict[str, Any]) -> bytes:
    return (json.dumps(payload, ensure_ascii=False, indent=2) + "\n").encode("utf-8")


def _safe_stem(value: str) -> str:
    stem = Path(value).stem.strip()
    cleaned = SAFE_STEM.sub("_", stem).strip("._")
    return cleaned or "image"


@dataclass(slots=True)
class _PendingRun:
    candidate_document: dict[str, Any]
    report: dict[str, Any]
    expires_at: float


class AnnotatorBackend:
    """In-memory detector sessions; disk writes happen only on explicit export."""

    def __init__(self, dataset_root: Path, *, run_ttl_seconds: int = 600) -> None:
        self.dataset_root = dataset_root
        self.run_ttl_seconds = run_ttl_seconds
        self._runs: dict[str, _PendingRun] = {}
        self._lock = threading.Lock()

    def cleanup(self) -> int:
        now = time.monotonic()
        with self._lock:
            expired = [key for key, run in self._runs.items() if run.expires_at <= now]
            for key in expired:
                del self._runs[key]
        return len(expired)

    def discard(self, run_id: str) -> None:
        with self._lock:
            self._runs.pop(run_id, None)

    def detect(self, image_name: str, encoded_image: bytes) -> dict[str, Any]:
        self.cleanup()
        array = np.frombuffer(encoded_image, dtype=np.uint8)
        image = cv2.imdecode(array, cv2.IMREAD_UNCHANGED)
        if image is None:
            raise ValueError("无法读取上传图片。")

        config = DetectorConfig()
        started = time.perf_counter()
        run = detect_candidates_with_diagnostics(image, config)
        elapsed_ms = round((time.perf_counter() - started) * 1000, 3)
        height, width = image.shape[:2]
        created_at = _now()
        document = CandidateDocument(
            image_path=image_name,
            image_width=width,
            image_height=height,
            candidates=run.candidates,
            created_at=created_at,
        ).to_dict()
        run_id = uuid4().hex
        report = {
            "version": "1.0.0",
            "run_id": run_id,
            "created_at": created_at,
            "image": {"path": image_name, "width": width, "height": height},
            "detector": "hotarea-cv-opencv-detector",
            "config": asdict(config),
            "elapsed_ms": elapsed_ms,
            "candidate_count": len(run.candidates),
            "diagnostics": run.diagnostics.to_dict(),
            "exported": False,
        }
        with self._lock:
            self._runs[run_id] = _PendingRun(
                candidate_document=document,
                report=report,
                expires_at=time.monotonic() + self.run_ttl_seconds,
            )
        return {
            "run_id": run_id,
            "candidate_document": document,
            "report": report,
        }

    def export(self, run_id: str, image_id: str, overlay_png: bytes) -> dict[str, Any]:
        if not overlay_png.startswith(PNG_SIGNATURE):
            raise ValueError("导出内容不是有效 PNG。")
        with self._lock:
            pending = self._runs.pop(run_id, None)
        if pending is None:
            raise KeyError("运行结果不存在或已过期，请重新导出。")

        stem = _safe_stem(image_id)
        candidates_path = self.dataset_root / "candidates" / f"{stem}.candidates.json"
        overlay_path = self.dataset_root / "overlays" / f"{stem}.overlay.png"
        report_path = self.dataset_root / "reports" / f"{stem}.report.json"
        candidate_bytes = _json_bytes(pending.candidate_document)
        exported_at = _now()
        report = {
            **pending.report,
            "exported": True,
            "exported_at": exported_at,
            "artifacts": {
                "candidates": {
                    "path": str(candidates_path),
                    "sha256": hashlib.sha256(candidate_bytes).hexdigest(),
                },
                "overlay": {
                    "path": str(overlay_path),
                    "sha256": hashlib.sha256(overlay_png).hexdigest(),
                },
                "report": {"path": str(report_path)},
            },
        }
        _atomic_write(candidates_path, candidate_bytes)
        _atomic_write(overlay_path, overlay_png)
        _atomic_write(report_path, _json_bytes(report))
        return {"run_id": run_id, "image_id": stem, "artifacts": report["artifacts"]}


class _Handler(SimpleHTTPRequestHandler):
    backend: AnnotatorBackend
    static_root: Path

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        super().__init__(*args, directory=str(self.static_root), **kwargs)

    def end_headers(self) -> None:
        # This is a local development surface. Never let a previously opened tab
        # hide frontend updates behind the browser's static-asset cache.
        self.send_header("Cache-Control", "no-store, max-age=0")
        self.send_header("Pragma", "no-cache")
        super().end_headers()

    def _send_json(self, status: HTTPStatus, payload: dict[str, Any]) -> None:
        body = _json_bytes(payload)
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_body(self) -> bytes:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > 50 * 1024 * 1024:
            raise ValueError("请求内容为空或超过 50MB。")
        return self.rfile.read(length)

    def do_POST(self) -> None:  # noqa: N802
        parsed = urlparse(self.path)
        query = parse_qs(parsed.query)
        try:
            if parsed.path == "/api/detect":
                image_name = query.get("image_name", ["image.png"])[0]
                result = self.backend.detect(image_name, self._read_body())
                self._send_json(HTTPStatus.OK, result)
                return
            if parsed.path == "/api/export":
                run_id = query.get("run_id", [""])[0]
                image_id = query.get("image_id", ["image"])[0]
                result = self.backend.export(run_id, image_id, self._read_body())
                self._send_json(HTTPStatus.OK, result)
                return
            if parsed.path == "/api/discard":
                run_id = query.get("run_id", [""])[0]
                self.backend.discard(run_id)
                self._send_json(HTTPStatus.OK, {"discarded": True})
                return
            self._send_json(HTTPStatus.NOT_FOUND, {"error": "接口不存在。"})
        except KeyError as error:
            self._send_json(HTTPStatus.GONE, {"error": str(error.args[0])})
        except (OSError, ValueError, cv2.error) as error:
            self._send_json(HTTPStatus.BAD_REQUEST, {"error": str(error)})

    def do_GET(self) -> None:  # noqa: N802
        if self.path == "/api/health":
            self.backend.cleanup()
            self._send_json(
                HTTPStatus.OK,
                {
                    "status": "ok",
                    "app": "hotarea-cv",
                    "api_version": "1.1",
                    "frontend_version": FRONTEND_VERSION,
                    "capabilities": ["detect", "export", "discard", "moment"],
                },
            )
            return
        if self.path == "/":
            self.path = "/moment.html"
        super().do_GET()

    def log_message(self, format: str, *args: Any) -> None:
        del format, args


def serve(
    annotator_dir: Path,
    dataset_root: Path,
    *,
    host: str = "127.0.0.1",
    port: int = 8765,
    open_browser: bool = False,
) -> None:
    if not (annotator_dir / "index.html").is_file() or not (
        annotator_dir / "moment.html"
    ).is_file():
        raise FileNotFoundError(f"找不到标注平台：{annotator_dir}")
    handler = type(
        "AnnotatorHandler",
        (_Handler,),
        {"backend": AnnotatorBackend(dataset_root), "static_root": annotator_dir},
    )
    server = ThreadingHTTPServer((host, port), handler)
    if open_browser:
        moment_url = f"http://{host}:{port}/moment.html?v={FRONTEND_VERSION}"
        threading.Timer(0.25, webbrowser.open, args=(moment_url,)).start()
    print(f"Jingwei Moment：http://{host}:{port}/moment.html")
    try:
        server.serve_forever(poll_interval=0.5)
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


def main() -> int:
    parser = argparse.ArgumentParser(description="启动 Jingwei / 经纬本地标注平台后端。")
    parser.add_argument("--annotator-dir", type=Path, required=True)
    parser.add_argument("--dataset-root", type=Path, required=True)
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--open-browser", action="store_true")
    args = parser.parse_args()
    serve(
        args.annotator_dir,
        args.dataset_root,
        host=args.host,
        port=args.port,
        open_browser=args.open_browser,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
