# hotarea-cv

`clickable-v0-v2.0-frozen` 是一个**已完成并冻结**的 UI 可点击区域标注与候选识别代码包。

它提供用于人工复核的 annotation-first 工具和单类别 `clickable` 模型的配套接口。它不会执行点击，也不会替代人决定一个界面元素的真实意图。

## 为什么 UI 标注必须保留人的判断

UI 标注有一种天然的复杂性：视觉上相同的元素，不一定表达相同的交互意图。

一只猫可以只是装饰品，也可以是通向隐藏页面的一扇门；一个看起来像按钮的卡片可能整块可点，也可能只有右上角图标可点。仅从像素出发，任何模型都无法可靠知道设计者在这个具体界面里赋予了它什么含义。

这正是 AI 不应替代人的地方。AI 可以帮助我们更快地提出 candidates、发现漏框、整理复核图；但 `visual_bbox`、`hit_bbox` 和“是否可点击”的最终事实，仍由人确认。本项目把这条界限写进数据格式和工具行为中：候选框永远不能自动覆盖人工标注。

## 包含内容

- `src/`：OpenCV 辅助 candidate detector、标注校验、overlay 与 CLI。
- `schemas/`：稳定的 annotation、candidate、validation report JSON Schema。
- `apps/annotator/`：本地人工标注界面。
- `tests/`：工具与数据边界的自动化测试。

本公开包不包含训练截图、人工标注、私有评估素材、云端日志、内部训练清单或模型权重。

## 核心概念

- `visual_bbox`：用户视觉上看到的按钮、控件或可点击元素范围。
- `hit_bbox`：推荐或实际可点击热区；它与视觉范围分开保存。
- `candidates`：由 OpenCV 或模型提出、等待人工复核的候选区域。
- `overlay`：叠加 visual、hit、candidate 与校验提示的复核图。

`visual_bbox` 和 `hit_bbox` 都使用原图像素坐标 `{ "x", "y", "width", "height" }`。一个 annotation JSON 对应一张图片。

## 安装与使用

要求 Python 3.11 或更高版本。

```bash
python -m pip install -e ".[dev]"
hotarea-cv detect --image path/to/ui.png --output path/to/ui.candidates.json
```

也可以通过模块入口运行：

```bash
python -m hotarea_cv detect --image path/to/ui.png --output path/to/ui.candidates.json
```

candidate detector 会保留 `score`、`source` 和 `reasons`，例如主动弹窗层、细小碎片或文本行样式等证据。它只给出可复核的建议，不会写回正式 annotation。

## 模型分发

本公开 MIT 仓库不分发 `clickable-v0-v2.0-frozen` 的权重文件，也不包含任何第三方模型代码。这样可以保持代码许可证边界清晰，并避免将第三方训练框架产生的权重混入 MIT 发布物。

即使在本地接入模型，输出也只能作为 `clickable` 候选区域；不能把它当作实际点击坐标或产品交互事实。

## 项目边界

- 不是 UI 自动化框架，也不会控制第三方应用。
- 不是 Playwright、Appium 或 SikuliX 的替代品。
- 不把自动候选当作人工确认的 `visual_bbox` 或 `hit_bbox`。
- 不随模型发布训练图片、用户数据或评估集。

详见 [视觉范围与点击热区](docs/concepts/visual-vs-hit-bbox.md) 和 [能力扩展边界](docs/architecture/capability-extension-boundaries.md)。

## 版本状态

`clickable-v0-v2.0-frozen` 已完成并冻结。公开发布内容和模型分发边界见 [MODEL_CARD.md](MODEL_CARD.md)、[THIRD_PARTY_NOTICE.md](THIRD_PARTY_NOTICE.md) 与 [PUBLIC_RELEASE.md](PUBLIC_RELEASE.md)。

## License

[MIT](LICENSE)
