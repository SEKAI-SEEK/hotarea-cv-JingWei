"""Command-line interface for local candidate detection."""

from __future__ import annotations

import argparse
import sys
from collections.abc import Sequence

from hotarea_cv.benchmark import run_benchmark
from hotarea_cv.errors import ImageReadError, OutputWriteError
from hotarea_cv.io import detect_file
from hotarea_cv.validation import ValidationInputError, validate_file


class _UsageError(RuntimeError):
    pass


class _ArgumentParser(argparse.ArgumentParser):
    def error(self, message: str) -> None:
        del message
        raise _UsageError("参数无效，请运行 --help 查看用法。")

    def format_help(self) -> str:
        return super().format_help().replace("usage:", "用法:", 1)


def _configure_utf8_streams() -> None:
    for stream in (sys.stdout, sys.stderr):
        reconfigure = getattr(stream, "reconfigure", None)
        if callable(reconfigure):
            reconfigure(encoding="utf-8")


def _build_parser() -> argparse.ArgumentParser:
    parser = _ArgumentParser(
        prog="hotarea-cv",
        description="生成候选框、运行只读校验或执行基准测试。",
        add_help=False,
    )
    parser.add_argument("-h", "--help", action="help", help="显示帮助信息并退出")
    parser._positionals.title = "命令"
    parser._optionals.title = "选项"
    subparsers = parser.add_subparsers(dest="command", title="可用命令")
    detect = subparsers.add_parser(
        "detect",
        help="从本地图片生成 candidates JSON",
        add_help=False,
    )
    detect.add_argument("-h", "--help", action="help", help="显示帮助信息并退出")
    detect._positionals.title = "位置参数"
    detect._optionals.title = "选项"
    detect.add_argument("--image", help="输入图片路径")
    detect.add_argument("--output", help="输出 candidates JSON 路径")
    benchmark = subparsers.add_parser(
        "benchmark",
        help="在只读图片集上生成 detector 基准报告",
        add_help=False,
    )
    benchmark.add_argument("-h", "--help", action="help", help="显示帮助信息并退出")
    benchmark._positionals.title = "位置参数"
    benchmark._optionals.title = "选项"
    benchmark.add_argument("--dataset-dir", help="原始图片目录")
    benchmark.add_argument("--expectations", help="基准清单 JSON 路径")
    benchmark.add_argument("--output", help="输出 benchmark report JSON 路径")
    validate = subparsers.add_parser(
        "validate",
        help="只读检查 annotation 并生成 validation report",
        add_help=False,
    )
    validate.add_argument("-h", "--help", action="help", help="显示帮助信息并退出")
    validate._positionals.title = "位置参数"
    validate._optionals.title = "选项"
    validate.add_argument("--annotation", help="输入 annotation JSON 路径")
    validate.add_argument("--image", help="可选图片路径；默认使用 annotation.image.path")
    validate.add_argument("--output", help="输出 validation report JSON 路径")
    return parser


def main(argv: Sequence[str] | None = None) -> int:
    _configure_utf8_streams()
    parser = _build_parser()
    try:
        args = parser.parse_args(argv)
        if args.command not in {"detect", "benchmark", "validate"}:
            raise _UsageError("请指定 detect、validate 或 benchmark 命令。")
        if args.command == "detect" and (not args.image or not args.output):
            raise _UsageError("detect 必须提供 --image 和 --output。")
        if args.command == "benchmark" and (
            not args.dataset_dir or not args.expectations or not args.output
        ):
            raise _UsageError(
                "benchmark 必须提供 --dataset-dir、--expectations 和 --output。"
            )
        if args.command == "validate" and (not args.annotation or not args.output):
            raise _UsageError("validate 必须提供 --annotation 和 --output。")
    except _UsageError as error:
        print(f"参数错误：{error}", file=sys.stderr)
        return 2

    try:
        if args.command == "validate":
            report = validate_file(
                args.annotation,
                args.output,
                image_path=args.image,
            )
            summary = report["summary"]
            print(
                "校验完成："
                f"{summary['errors']} error，"
                f"{summary['warnings']} warning，"
                f"{summary['infos']} info：{args.output}"
            )
            return 1 if summary["errors"] or summary["warnings"] else 0
        if args.command == "benchmark":
            report = run_benchmark(
                args.dataset_dir,
                args.expectations,
                args.output,
            )
            summary = report["summary"]
            print(
                f"已完成 {summary['case_count']} 个样本的基准测试：{args.output}"
            )
            if not summary["gates_passed"]:
                print("基准回归门槛未通过。", file=sys.stderr)
                return 1
            return 0
        document = detect_file(args.image, args.output)
    except ImageReadError as error:
        print(f"图片错误：{error}", file=sys.stderr)
        return 3
    except ValidationInputError as error:
        print(f"标注错误：{error}", file=sys.stderr)
        return 3
    except OutputWriteError as error:
        print(f"输出错误：{error}", file=sys.stderr)
        return 4

    print(f"已生成 {len(document.candidates)} 个候选框：{args.output}")
    return 0
