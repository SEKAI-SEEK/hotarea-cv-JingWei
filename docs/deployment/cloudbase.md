# CloudBase 状态 / CloudBase status

[中文](#中文) · [English](#english)

## 中文

当前版本未接入腾讯云 CloudBase，不包含环境 ID、API Secret、云函数、云托管、数据库、对象存储或前端托管配置。使用本地 CLI 和标注界面不需要 CloudBase 账号，也不应创建或提交任何云凭据。

未来接入必须先评审静态前端、Python detector API、鉴权、数据隔离、区域、保留期限、删除、成本和回滚边界。凭据只能通过部署环境或密钥管理系统注入，不能出现在 Git、前端代码、文档、Issue、日志或示例配置中。云端能力也不能改变 candidates 与人工 annotation 分离的事实。

## English

The current release has no Tencent CloudBase integration and contains no environment ID, API secret, cloud function, hosting, database, object storage, or frontend-hosting configuration. Local CLI and annotation functionality requires no CloudBase account or credential.

A future integration requires prior review of static hosting, the Python detector API, identity, data isolation, region, retention, deletion, cost, and rollback. Credentials must come from the deployment environment or a secret manager and must never appear in Git, frontend code, documentation, issues, logs, or examples. Cloud services must not collapse the boundary between candidates and human annotations.
