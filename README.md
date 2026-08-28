<div align="center">
  <img src="./apps/annotator/assets/jingwei-logo.png" alt="Jingwei 经纬" width="420">

  <h1>Jingwei / 经纬</h1>
  <p><strong>Visual Perception &amp; Interaction Intelligence</strong></p>
  <p><strong>XUANSHU AI — Perception</strong></p>

  <p><strong>简体中文</strong> · <a href="./README_EN.md">English</a></p>

  <p>
    <a href="https://github.com/PowellWells/jingwei/actions/workflows/ci.yml"><img src="./docs/assets/badges/ci.svg" alt="查看 CI 状态"></a>
    <a href="./LICENSE"><img src="./docs/assets/badges/license.svg" alt="MIT License"></a>
    <a href="https://github.com/PowellWells/jingwei/stargazers"><img src="./docs/assets/badges/stars.svg" alt="查看 Stars"></a>
    <a href="https://github.com/PowellWells/jingwei/issues"><img src="./docs/assets/badges/issues.svg" alt="查看 Issues"></a>
    <img src="./docs/assets/badges/python.svg" alt="Python 3.11+">
    <img src="./docs/assets/badges/opencv.svg" alt="OpenCV 4.10+">
  </p>
</div>

> 下方截图来自本仓库当前本地应用。CI、Stars 与 Issues 徽章只链接实时页面，不固化或伪造状态与数量。

## 项目简介

Jingwei / 经纬是 XUANSHU AI 的感知产品，方向为 **Visual Perception & Interaction Intelligence**。本仓库包含 annotation-first 工具、OpenCV candidate detector、JSON Schema、本地 Moment 与专业标注界面，以及自动化测试。公开仓库不包含模型权重、权重校验值、训练截图、人工标注、私有评估素材、云端日志、内部训练清单或第三方模型代码。

### Origin & Compatibility

Hotarea CV 是 Jingwei 的原始项目名称、技术起点和现有核心基础，不再作为独立产品线。为兼容既有生态，Python 包 `hotarea_cv`、distribution 与 CLI 名称 `hotarea-cv`、Schema ID/version、内部 API、detector ID、storage key 和 JSON 数据契约暂时继续保留。

历史发布 `clickable-v0-v2.0-frozen`、既有 tags、CHANGELOG 与 MODEL_CARD 保持原义；品牌迁移不改变 Candidate Detection、Moment、Annotator、Validator 或 `visual_bbox` / `hit_bbox` 语义。

### XUANSHU AI 生态

```text
Jingwei — Perception
Hetu    — Predictive World Model
Gongshu — Embodied Action

Jingwei → Hetu → Gongshu
```

上图描述未来生态关系，不表示三个产品当前已经完成真实端到端集成。

相关模型只预测一个视觉类别 `clickable`：训练阶段经人工确认、视觉上可交互的 UI 区域。它是候选生成器，不是 UI 自动化系统，也不能证明截图背后的真实点击目标。

一颗星星可能是装饰，也可能是隐藏入口；一张卡片可能整块可点，也可能只有角落图标可点。像素相似性只能提供证据，不能替代设计意图。因此本项目始终保持：

- `visual_bbox`：视觉上看到的按钮、控件或可点击元素范围。
- `hit_bbox`：推荐或实际点击热区，与视觉范围分开保存。
- `candidates`：OpenCV 或模型提出、等待人工复核的候选区域。
- `overlay`：叠加 visual、hit、candidate 和校验提示的复核图。

`visual_bbox` 与 `hit_bbox` 都使用原图像素坐标 `{ "x", "y", "width", "height" }`。一份 annotation JSON 对应一张图片，候选框永远不能自动覆盖人工标注。

## 演示

```text
UI screenshot
    ↓
OpenCV candidate detection
    ↓  candidates.json（待复核）
Human review / dual-box annotation
    ↓  annotation.json（人工确认）
Read-only validation + overlay
```

单图检测命令：

```bash
hotarea-cv detect \
  --image path/to/ui.png \
  --output path/to/ui.candidates.json
```

Detector 会保留 `score`、`source` 和 `reasons`，包括主动弹窗层、细小碎片、文本行样式等可解释证据。这些 reason 不代表交互动作，也不会写回正式 annotation。

## 截图

<div align="center">
  <img src="./docs/assets/readme/jingwei-moment.png" alt="Jingwei Moment 当前本地界面" width="100%">
  <p><sub>Jingwei Moment：单图本地处理，不接入云端 LLM，结果需人工复核。</sub></p>
  <img src="./docs/assets/readme/annotation-workbench.png" alt="Jingwei 专业标注工作台当前界面" width="100%">
  <p><sub>专业工作台：候选检测、人工确认、双框标注、只读质检和导出保持分区。</sub></p>
</div>

## 核心功能

| 能力 | 当前行为 | 边界 |
| --- | --- | --- |
| OpenCV candidate detector | 单图生成候选框与可解释 reasons | 不读取或修改正式 annotation |
| Jingwei Moment | 本地导入 PNG、JPG、WebP 并查看候选解释 | 不接入云端 LLM，不伪造进度 |
| 专业标注工作台 | 编辑 visual/hit bbox、标签、场景和复核状态 | 正式标注必须由人确认 |
| Validator | 输出 error、warning、info 与结构化报告 | 只读，不自动修复 |
| Overlay | 可视化 visual、hit、candidate 与 warning | 不改变标注事实 |
| CLI | 提供 `detect`、`validate` 和只读 `benchmark` 命令 | 公开包不附带私有 benchmark 数据 |
| 发布边界 | 提供代码、schema、测试和通用文档 | 不分发模型权重、私有数据或内部材料 |

详细概念见[视觉范围与点击热区](./docs/concepts/visual-vs-hit-bbox.md)和[能力扩展边界](./docs/architecture/capability-extension-boundaries.md)。

## 快速开始

要求 Python 3.11 或更高版本。

```bash
git clone https://github.com/PowellWells/jingwei.git
cd jingwei
python -m pip install -e ".[dev]"
hotarea-cv --help
```

也可以使用模块入口：

```bash
python -m hotarea_cv detect --image path/to/ui.png --output path/to/ui.candidates.json
```

只读校验 annotation：

```bash
hotarea-cv validate \
  --annotation path/to/ui.annotation.json \
  --image path/to/ui.png \
  --output path/to/ui.report.json
```

启动本地标注界面：

```bash
python -m hotarea_cv.server \
  --annotator-dir apps/annotator \
  --dataset-root ./data \
  --open-browser
```

默认地址为 `http://127.0.0.1:8765/`。不要直接双击 `apps/annotator/index.html`，`file://` 页面无法调用本地 detector。Windows 用户也可双击仓库根目录的 `启动 Jingwei 经纬标注平台.cmd`。该服务只启动标注前端和 OpenCV detector，不加载或下载任何 `best.pt` 权重。详见[本地部署说明](./docs/deployment/local-annotator.md)。

## 项目结构

```text
apps/annotator/          Jingwei Moment 与专业标注工作台
src/hotarea_cv/          detector、validator、server 与 CLI
schemas/                 annotation、candidates、validation report schema
examples/                通用 annotation 示例
tests/                   工具、契约与数据边界测试
docs/concepts/           visual/hit 双框概念
docs/architecture/       能力扩展边界
docs/deployment/         本地运行与 CloudBase 状态
docs/project/            云资源与合规说明
MODEL_CARD.md            冻结模型用途与分发边界
PUBLIC_RELEASE.md        公开发布审查记录
release-manifest.json    机器可读发布清单
```

## CloudBase 配置

**当前公开版本未接入 CloudBase**：没有环境 ID、密钥、云函数、云托管、数据库或对象存储配置，本地应用也不依赖云端 LLM。使用现有功能不需要创建 CloudBase 账号或提交任何云凭据。

未来如需接入，必须先定义静态前端、Python detector API、身份鉴权、数据隔离、存储、保留和删除边界，凭据只能由环境变量或密钥管理系统注入。详见 [CloudBase 状态](./docs/deployment/cloudbase.md)和[云资源清单](./docs/project/cloud-resources.md)。

## 检查命令

```bash
python -m ruff check .
python -m pytest -q
```

GitHub Actions 还会检查公开发布必需文件并解析关键 JSON。README 不预先声称测试通过状态，请以本地输出和 [CI 页面](https://github.com/PowellWells/jingwei/actions/workflows/ci.yml)为准。

## 路线图

1. 保持 `clickable-v0-v2.0-frozen` 公开快照与发布清单一致。
2. 稳定 annotation schema、visual/hit 双框语义和人工复核边界。
3. 持续修复本地标注、只读校验与 OpenCV candidates 的可复现问题。
4. 完善安全、第三方许可和 source-only 发布审计。
5. 任何未来模型或权重分发都必须经过独立许可证、数据和隐私审查。

## 贡献方式

欢迎提交聚焦单一模块、可复核且附带验收结果的 Issue 或 Pull Request。开始前请阅读：

- [`CONTRIBUTING.md`](./CONTRIBUTING.md)
- [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md)
- [`SECURITY.md`](./SECURITY.md)
- [`CHANGELOG.md`](./CHANGELOG.md)
- [`MODEL_CARD.md`](./MODEL_CARD.md)
- [`THIRD_PARTY_NOTICE.md`](./THIRD_PARTY_NOTICE.md)
- [`docs/project/compliance.md`](./docs/project/compliance.md)

## License

仓库自身源代码与文档采用 [MIT License](./LICENSE)。该许可证不授予任何外部模型权重、数据集、截图或第三方框架的使用与再分发权。
