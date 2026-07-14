# GitHub Copilot Instructions for hotarea-cv

> 查询关键词：Copilot 指令、annotation-first、不要越界、visual_bbox、hit_bbox、candidates

本仓库当前处于 annotation-first MVP 阶段。生成建议时请优先保持任务边界：

- `visual_bbox` 是视觉范围。
- `hit_bbox` 是推荐或实际点击热区。
- 二者必须分开，不能混用。
- OpenCV 只能输出 candidates，不能覆盖人工标注。
- validate 只报告，不自动修复。
- overlay 只可视化，不修改数据。
- 当前阶段不要建议接入 Playwright、Appium、SikuliX、CVAT、Label Studio 或训练模型。

如果任务没有明确允许修改某个模块，不要顺手重构它。
