# Jingwei / 经纬本地检测与标注助手

本目录是 Jingwei / 经纬的本地浏览器前端。它使用纯 HTML、CSS、JavaScript 实现，不需要前端构建步骤。根地址默认打开面向首次用户的 Jingwei Moment；`index.html` 保留现有专业工作台。

左侧对话界面使用确定性命令路由和本地 intent 问答，不接入大模型或云端 LLM API。匹配顺序为“项目命令 → FAQ/日常问答 → 兜底”；只有白名单项目命令能调用本地操作，Python/OpenCV detector 只输出 candidates。

## 品牌与模型命名

- 产品品牌：`Jingwei / 经纬`。
- 产品方向：`Visual Perception & Interaction Intelligence`。
- 生态定位：`XUANSHU AI — Perception`。
- Jingwei（经纬）负责识别 UI 可点击区域、交互控件和热区。
- 当前默认模型：`Jingwei Nano`。
- 第一代正式模型：`Jingwei 1`。
- Slogan：`Jingwei maps where action happens.` / `经纬，标定行动发生之处。`
- Jingwei Logo 使用项目提供的原始品牌文件，不重新绘制核心图形。

## 打开方式

在仓库根目录运行以下命令启动本地 Python detector 后端，并自动打开浏览器：

```bash
python -m hotarea_cv.server \
  --annotator-dir apps/annotator \
  --dataset-root ./data \
  --open-browser
```

```text
http://127.0.0.1:8765/
```

默认端口为 8765。不要直接双击 `index.html`，`file://` 页面无法调用本地 detector。

Windows 用户也可以双击仓库根目录的 `启动 Jingwei 经纬标注平台.cmd`；它调用同一条可移植 Python 命令。旧文件名 `启动 hotarea-cv 标注平台.cmd` 仅作为兼容入口保留。

## Jingwei Moment

- 拖入或选择单张 PNG、JPG、WebP UI 截图；公开版不提供内置示例图片。
- 图像解码期间显示“读取图像”，后端请求执行期间显示“观察界面结构”；后续数量和阶段仅在真实 detector 返回后呈现，不使用定时器伪造检测进度。
- `visual_candidate_count`、最终 candidates、活动层和过滤数量均来自真实检测报告。
- `diagnostics.suppressed_candidates` 是非 schema、只读的过程诊断，只用于解释被过滤区域；不会写入 candidates schema 或 annotation。
- 高置信最终候选显示为“建议保留”，其他最终候选显示为“需要确认”；无论 Moment 如何展示，交接到专业工作台后仍全部保持 `pending`。
- 点击或键盘选择任意框，可查看规则判断、置信程度、原因、建议和原始像素 bbox。
- 点击“进入专业审核”会通过同源 IndexedDB 一次性交接当前图片、最终 candidates 和 detector `run_id`；不复制被过滤候选，不生成正式 annotation。

### 依赖评估

- [Dropzone](https://github.com/dropzone/dropzone) 主要解决上传、预览和上传进度；当前单图、本地处理场景使用原生拖放即可，因此未引入。
- [Annotorious](https://github.com/annotorious/annotorious) 适合可编辑图片 annotation；Moment 的只读矩形点击、悬停和高亮已由现有 SVG 能力覆盖，因此 POC 结论是不增加依赖，也不替换专业 annotator。
- [OmniParser](https://github.com/microsoft/OmniParser) 仅作为“截图 → 解析 → 标框 → 结构化结果”的产品流程参考，没有引入其模型。
- [Konva](https://github.com/konvajs/konva) 保留为复杂 Canvas 动画的备用评估项；本轮 CSS/SVG 动画已经满足需要。

## 当前支持能力

- 选择单张本地图片。
- 使用“检测这张图”等固定命令调用本地操作，不执行用户输入的 Shell。
- 支持 25 个本地日常/FAQ intent；问法参考 ChatterBot 中文语料并改写为 Jingwei 风格回复，不发起网络请求。
- 桌面端使用一屏化工作台布局，左侧图片标注区按可用空间等比放大，右侧面板局部滚动。
- 加载、迁移并保存 `hotarea-annotation-v0.2.2` JSON。
- 支持 `label_type`，用于区分有文字按钮、图标按钮、图片按钮、透明热区和未知对象。
- 选择 / 恢复训练集根目录，面向 Chrome / Edge 目录授权。
- 导入新图片，选择场景，自动生成 `image_id`。
- 复制导入图片到训练集 `images/`，不移动原图。
- 自动创建或更新训练集 `manifest.json`。
- 通过本地后端运行最新 Python/OpenCV detector，并显示过滤和置信度摘要。
- 候选框记录 `score`、`source`、`detector` 和 `reasons`，只作为人工建议。
- 显示 `candidates[]` 淡色候选框。
- 显示 `annotations[]` 正式标注。
- 候选确认生成 `source.type = "auto_candidate"` 的正式 annotation。
- 调整候选框后确认，生成 `correction_type = "adjusted_visual"` 的正式 annotation。
- 忽略候选并写入 `review_status = "ignored"` 与 `ignore_reason`。
- 手动新增 `source.type = "manual"` 的正式 annotation。
- 为 annotation 保存 `label` 字段，用于记录 UI 可见文字。
- 视觉优先：绘制 `visual_bbox` 时默认同步 `hit_bbox`。
- `hit_bbox_rule` 使用对象格式 `{ mode, expand_px, sync_enabled }`。
- 支持扩大点击区 6 / 10 / 15px，并 clamp 到原始图片边界。
- 支持单独绘制自定义 `hit_bbox`，保存 `correction_type = "custom_hit_area"`。
- 支持显示 / 隐藏 Overlay 预览，用浅蓝虚线、蓝色实线、橙红实线、灰色虚线和橙色点击区区分候选处理状态。
- 当前选中框使用亮黄色粗线、紫色外发光和半透明填充，其他框自动弱化；画布上方图例说明各颜色和线型。
- 点击图片中的重叠框时，按待处理、正式标注、已忽略的顺序循环选择；确认、矫正或忽略后自动跳到下一个待处理候选。
- 支持导出包含原图和 overlay 框的 PNG。
- 训练集样本支持保存 annotation 到 `annotations/`，导出 overlay 到 `overlays/`。
- 支持规则质检，生成错误 / 警告 / 提示列表。
- 支持导出结构化质检报告 JSON；训练集样本优先写入 `reports/`。
- 支持导出中文自然语言质检报告 Markdown；训练集样本优先写入 `reports/`。
- 下载并重新加载 annotation JSON。

## 坐标规则

页面显示可以缩放，但保存到 JSON 的 bbox 始终使用原始图片像素坐标：

```json
{
  "x": 0,
  "y": 0,
  "width": 100,
  "height": 50
}
```

## 当前边界

- 不做自动修复。
- 不做大模型推理或模型训练；OpenCV 只生成 candidates。
- 不允许候选框自动变成正式 annotation。
- 不做 Electron、Node 服务、数据库、云端、登录、多图批量；仅使用受控的本地 Python detector 服务。

## 日常语料来源与边界

- 问法参考 [ChatterBot 中文语料](https://github.com/gunthercox/chatterbot-corpus/tree/master/chatterbot_corpus/data/chinese)，任务指定入口为 [humor.yml](https://github.com/gunthercox/chatterbot-corpus/blob/master/chatterbot_corpus/data/chinese/humor.yml)。
- `humor.yml` 的原始笑话没有进入运行时；这里只保留问候、对话、夸奖、感谢和告别等日常表达，并归并为 25 个 intent。
- 回复均按 Jingwei 的项目角色重写；intent 匹配和回复完全在浏览器本地执行。
