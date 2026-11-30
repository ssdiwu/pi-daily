# pi-daily 文档入口

## English navigation for contributors

| I want to… | Go to |
|---|---|
| Install and use the extension | [../README.md](../README.md) (English) · [../README-zh.md](../README-zh.md) (Chinese) |
| Understand the public contract (commands, time attribution, data boundary, report/language/model contracts) | [README.md → Public contract](../README.md#public-contract) · [README-zh.md → 公开契约](../README-zh.md#公开契约) |
| Develop and verify locally | [README.md → Development](../README.md#development) — `npm install && npm run verify` |
| Contribute a change | [README.md → Contributing](../README.md#contributing) · [README-zh.md → 贡献](../README-zh.md#贡献) |
| Know the implementation and verification entry points | [../src/README.md](../src/README.md) · [../tests/README.md](../tests/README.md) |
| Know the privacy and engineering boundaries | [../AGENTS.md](../AGENTS.md) (Chinese, internal) |
| Browse the docs | [doc/README.md](./README.md) |

Documentation navigation only — the current behavior is defined by the implementation and the tests.

1. [执行进度与当前状态](../PROGRESS.md)
2. [架构正文](./架构/)
3. [规格正文](./规格/)
4. [代理协作规则](../AGENTS.md)
5. [工程入口](../README.md)（英文）、[中文入口](../README-zh.md)

`doc/架构/` 是当前机制的唯一正文；`doc/规格/` 是产品定位与原则的唯一正文；`doc/references/` 只保存来源、验证证据与历史阶段记录，不作为并行需求或现行实现权威。

本机原始现场（截图、抓包、原始日志）放仓库根 `.artifacts/`，已被 Git 忽略；引用它不表示文件随仓库分发。

## 架构正文（`doc/架构/`）

| 文件 | 回答什么 |
|---|---|
| [10-系统架构.md](./架构/10-系统架构.md) | 目录结构与模块清单、数据来源、命令行为、时间窗口、输出位置、隐私、验证 |

## 规格正文（`doc/规格/`）

| 文件 | 回答什么 |
|---|---|
| [00-顶层设计.md](./规格/00-顶层设计.md) | 产品定位、目标用户、核心原则、不做什么 |

代码层的模块职责表见 [src/README.md](../src/README.md)，测试范围见 [tests/README.md](../tests/README.md)。

## 证据与历史（`doc/references/`）

只保存来源、验证记录与历史阶段，不维护第二份现行正文：

| 文件 | 内容 |
|---|---|
| [30-路线图.md](./references/30-路线图/30-路线图.md) | 命名理由、MVP 勾选记录、V0.2–V1.0 历史计划（2026-06 阶段，已归档） |
| [40-V0.0.1-本地session日报实施方案.md](./references/40-版本实施方案/40-V0.0.1-本地session日报实施方案.md) | V0.0.1 历史实施方案与 checklist（已落地，仅追溯） |

## 维护规则

- 机制变化 → 更新 `doc/架构/10-系统架构.md`；产品定位与原则变化 → 更新 `doc/规格/00-顶层设计.md`。
- 用户可感知的已完成变化 → 日常写入本仓 `CHANGELOG-zh.md`，准备发布时按版本同步进 `CHANGELOG.md`，两份 changelog 都随 npm 包发布；本机原始现场 → `.artifacts/`（Git 忽略）。
- 当前状态与接续位置 → 只更新根 `PROGRESS.md`，不从 `doc/references/` 的历史记录倒推现状。
