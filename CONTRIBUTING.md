# Contributing

> 查询关键词：贡献指南、PR 验收、任务边界、禁止越界

欢迎贡献 hotarea-cv。当前项目处于 annotation-first MVP 阶段，贡献重点是稳定标注数据格式、提高人工标注效率、保证输出可复核。

## 贡献前确认

提交前请先确认你的任务属于哪个模块：

- schema / examples
- annotation platform
- overlay
- validate
- dataset workflow
- OpenCV candidates
- docs / agents
- CI

一个 PR 应尽量只覆盖一个模块。

## PR 必须说明

- 修改了哪些文件。
- 没有修改哪些禁止文件。
- 如何验收。
- 跑了哪些命令。
- 生成了哪些 JSON / overlay / report。
- 是否存在风险或未完成项。

## 禁止事项

- 不要把 OpenCV candidates 写成正式 `hit_bbox`。
- 不要在 validate 中自动修复标注数据。
- 不要在 overlay 中修改标注事实。
- 不要把项目改成 UI 自动化框架。
- 不要一次性重构整个项目。
