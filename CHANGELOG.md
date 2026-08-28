# 变更日志 / Changelog

本文件记录公开发布的重要变化。 / This file records notable public-release changes.

## [Unreleased]

- 对外品牌统一为 Jingwei / 经纬（Visual Perception & Interaction Intelligence），定位为 XUANSHU AI — Perception；保留 `hotarea_cv`、`hotarea-cv` CLI、Schema、内部 API 和历史发布兼容性。<br>
  Unified the public brand as Jingwei (Visual Perception & Interaction Intelligence), positioned as XUANSHU AI — Perception, while retaining the `hotarea_cv` package, `hotarea-cv` CLI, schemas, internal APIs, and historical-release compatibility.
- 重构中英文 README 与社区文件，加入仓库内 Banner、当前应用截图和紧凑型本地徽章；拆分本地部署、CloudBase、云资源和合规说明。<br>
  Reworked bilingual README and community files; added a repository-local banner, current application screenshots, and compact local badges; split deployment, CloudBase, cloud-resource, and compliance guidance into `docs/`.
- 修正旧记录中“公开仓库发布模型权重及 SHA-256”的错误表述；本仓库始终是 source-only，未包含权重或权重校验值。<br>
  Corrected the previous claim that weights and a SHA-256 value were published; this repository is source-only and includes neither weights nor their checksum.

## clickable-v0-v2.0-frozen

- 完成并冻结公开源码发布版。<br>
  Completed and froze the public source release.
- 发布 annotation-first 工具、OpenCV candidate detector、JSON Schema、标注界面和自动化测试。<br>
  Published annotation-first tooling, the OpenCV candidate detector, JSON schemas, the annotation UI, and automated tests.
- 明确不分发模型权重、权重校验值或第三方模型代码。<br>
  Explicitly excluded model weights, weight checksums, and third-party model code.
- 保持人工标注优先：候选框不会自动成为正式 `visual_bbox` 或 `hit_bbox`。<br>
  Preserved human authority: candidates never become formal `visual_bbox` or `hit_bbox` values automatically.
- 排除训练图片、人工标注、评估集、内部路径、云端日志和内部训练材料。<br>
  Excluded training images, annotations, evaluation sets, internal paths, cloud logs, and internal training material.

[Unreleased]: https://github.com/PowellWells/jingwei/commits/main
