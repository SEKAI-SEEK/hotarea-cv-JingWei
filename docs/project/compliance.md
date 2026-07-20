# 数据与合规边界 / Data and compliance boundaries

[中文](#中文) · [English](#english)

## 中文

- 只处理任务必需的图片、annotation 和元数据；默认不提交真实用户数据、个人或敏感信息、来源不明内容和大体积训练集。
- 公开示例与品牌资源必须确认来源、许可证、署名和再分发条件。
- 官方公开数据下载仍需核对许可证、用途、署名、隐私和版权；MIT License 只覆盖本仓库自身代码与文档。
- 批量抓取、账号或消息操作、访问控制绕过、漏洞扫描等高风险自动化，必须先完成具体风险审查并取得用户对明确范围的授权。
- 不得绕过登录、验证码、技术保护或限流，不得违反服务条款和自动访问限制。
- Detector candidates、weak/silver labels 和模型输出都是派生证据，未经人工确认不能进入正式 annotation。

## English

- Process only the images, annotations, and metadata needed for the task. Do not commit real user data, personal or sensitive information, unclear-source content, or large training sets by default.
- Confirm provenance, license, attribution, and redistribution rights for public examples and brand assets.
- Official public downloads still require license, use, attribution, privacy, and copyright review. The MIT License covers only this repository's own code and documentation.
- Bulk scraping, account or messaging operations, access-control bypass, vulnerability scanning, and similar high-risk automation require a concrete risk review and informed authorization for the exact scope.
- Do not bypass login, CAPTCHA, technical protections, or rate limits, and do not violate terms or automated-access restrictions.
- Detector candidates, weak/silver labels, and model output are derived evidence and cannot enter formal annotations without human confirmation.
