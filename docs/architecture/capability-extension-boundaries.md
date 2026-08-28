# 能力扩展接口预留

> 状态：架构预留，不代表已实现。
>
> 查询关键词：能力接口、扩展边界、InferenceBackend、PostProcessor、ReviewGate、Geometry、Provenance

本文为 Jingwei / 经纬预留按能力扩展的边界，使未来模型可以服务 UI 热区之外的视觉任务，同时不改变当前 annotation-first MVP 的定位。`hotarea_cv` 包名和相关内部接口作为兼容契约继续保留。

## 当前约束

- 当前正式领域仍是 UI 点击热区，`visual_bbox` 和 `hit_bbox` 只属于该领域。
- 当前 `schemas/annotation.schema.json`、`schemas/candidates.schema.json` 和 `schemas/validation-report.schema.json` 保持不变。
- detector 仍只能产生 candidates；任何模型输出都不能绕过人工确认成为正式 annotation。
- 本次预留不创建空实现、插件加载器、领域目录、数据库或通用 CV 框架。
- 只有真实出现第二种后端、任务或领域后，才允许从具体实现中提取公共代码。

## 预留的能力边界

下列名称用于统一未来设计语言，不是当前必须实现的 Python 类。

| 能力边界 | 单一职责 | 当前可映射位置 | 触发实现的条件 |
| --- | --- | --- | --- |
| `InputAdapter` | 将一种输入资产安全解码为任务可读取的数据 | `io.py` | 出现图片以外的真实输入 |
| `Preprocessor` | 执行可复现的裁剪、缩放、归一化或去噪 | `detector.py` | 两个推理后端需要不同预处理 |
| `InferenceBackend` | 调用 OpenCV、ONNX、本地模型或远程模型产生原始预测 | `detect_candidates` | 接入第二种推理后端 |
| `ProposalGenerator` | 将原始预测转换为待人工复核的候选产物 | `Candidate`、`CandidateDocument` | 出现非 bbox 候选结果 |
| `PostProcessor` | 去重、合并、过滤或领域语义重排 | `semantic.py` | 出现第二套领域后处理规则 |
| `DomainPolicy` | 表达某一领域的标签、规则、风险和复核要求 | UI 规则目前分散在现有模块 | 出现 UI 之外的正式任务 |
| `ReviewGate` | 阻止未确认候选自动晋升为正式标注 | annotation-first 工作流 | 引入预标注或模型辅助保存 |
| `Validator` | 只报告输入、候选或标注问题，不自动修复事实数据 | validation report | 新产物需要独立校验规则 |
| `ArtifactRenderer` | 将事实产物渲染为 overlay、mask、轨迹或报告 | overlay 工作流 | 出现 bbox overlay 之外的展示 |
| `DatasetAdapter` | 读取外部数据集并保留来源和语义 | 本公开冻结版未包含 | 接入新的、许可已核验的数据集 |
| `DatasetExporter` | 显式选择语义后导出训练格式 | 本公开冻结版未包含 | 增加 COCO、分割或关键点导出 |
| `Metric` | 对一种任务计算有明确语义的评估指标 | `benchmark.py` | 出现检测以外的评估任务 |
| `ProvenanceRecorder` | 记录输入哈希、模型版本、参数和运行时间 | JSON `metadata` | 引入可训练模型或远程模型 |
| `CapabilityDescriptor` | 声明实现支持的输入、任务、几何和复核要求 | 暂无 | 出现两个可选择的实现 |
| `PrivacyPolicy` | 定义脱敏、访问和保留期限 | 暂无 | 处理敏感或受监管数据 |
| `AuditSink` | 记录模型运行与人工确认的审计事件 | 暂无 | 进入高风险或合规场景 |
| `EventSink` | 向外部系统发布运行和复核事件 | 暂无 | 出现明确的系统集成需求 |

## 通用概念的保留位

未来公共层可以讨论以下概念，但当前不得据此修改既有 schema：

- `AssetRef`：图片、视频、体数据、文档或传感器组合的引用。
- `Geometry`：bbox、polygon、mask、keypoints、trajectory 或 3D region。
- `TaskType`：classification、detection、segmentation、tracking 等任务类型。
- `CoordinateSpace`：原图像素、视频帧、物理坐标或其他明确坐标系。
- `Provenance`：输入、模型、参数、代码版本和运行时间的可追溯信息。
- `Uncertainty`：模型置信度、校准概率、数据质量和人工状态必须分开表达。

这些概念不能成为一个不断增加可选字段的“万能 JSON”。不同领域应拥有独立 schema；公共定义只在至少两个真实 schema 验证后提取。

## 未来扩展必须保持的处理顺序

```text
输入适配
  -> 预处理
  -> 推理后端
  -> 候选转换
  -> 领域后处理
  -> 人工复核门
  -> 正式标注
  -> 校验 / 评估 / 导出
```

任何领域都必须保持候选事实、人工确认事实和展示产物分离。交通、医疗、工业、农业、遥感、文档或机器人视觉可以复用能力边界，但不得复用不适合本领域的 UI 标注语义。

## 实施门槛

未来实现任一预留接口前，任务说明必须明确：

1. 真实使用场景和输入输出，而不是假设性扩展。
2. 所属领域和任务类型。
3. 是否产生候选、正式标注或仅产生派生产物。
4. schema 版本、兼容策略和回滚方式。
5. 人工复核要求及禁止自动写入的路径。
6. 最小验收数据、指标和边界测试。

未满足这些条件时，只保留本文档中的概念，不新增代码抽象。
