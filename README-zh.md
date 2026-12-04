# pi-daily

> 从本机 Pi 会话活动生成每日工作报告。

`pi-daily` 是一个 Pi Coding Agent 扩展，把本机 Pi 会话历史整理成简洁的 Markdown 日报。

<p align="center">
  <code>pi install npm:pi-daily</code>
</p>

[English](./README.md) | 简体中文

## ✨ 它做什么

| 场景 | 行为 |
|---|---|
| 运行 `/daily` | 从本机 Pi 会话生成今日日报。在 00:00–05:00 运行会追溯上一个工作日（`昨天 05:00 → 今天 05:00`），覆盖跨夜工作 |
| 运行 `/daily YYYY-MM-DD` | 生成指定日期的日报 |
| 运行 `/daily --project current` | 只统计当前工作目录 |
| 运行 `/daily 昨晚到今天凌晨` | 用自然语言选择跨夜时间窗口 |
| 运行 `/daily 最近 8 小时` | 生成相对时间窗口的日报 |
| 运行 `/daily --day-start 05:00` | 高级形式：把工作日视为 `05:00 → 次日 05:00`；05:00 之前属于上一个工作日 |
| 运行 `/daily --since 18:00 --until 02:00` | 高级形式：生成可跨午夜的自定义时间窗口 |
| 运行 `/daily --from 2026-06-12T20:00 --to 2026-06-13T03:00` | 高级形式：使用绝对时间范围 |
| 语言 | 按 `PI_LOCALE` > `LC_ALL` > `LANG` 自动检测；支持 11 种语言（zh-Hans/zh-Hant/ja/ko/de/fr/es/pt/ru/ar/en） |
| 运行 `/daily --save` | 把生成的报告保存到 `~/Documents/pi-daily-reports/` |
| AI 摘要失败 | 回退到本地规则版 Markdown 日报 |

## 🚀 安装

```bash
pi install npm:pi-daily
```

然后在 Pi 中运行：

```text
/daily
```

## 为什么需要它

Pi 已经把会话活动保存在本机。`pi-daily` 读取这些会话文件并整理成轻量的工作日志：

- 你做了什么；
- 哪些项目或具体工作项处于活动状态；
- 涉及哪些文件和工具；
- 完成了什么；
- 哪些被阻塞或值得跟进；
- 按项目／事项划分的进展、产出、风险与待跟进。

## 隐私模型

- 只读取本机 `<sessionRoot>/**/*.jsonl`。
- Pi 依次按 `--session-dir`、`PI_CODING_AGENT_SESSION_DIR`、`sessionDir` 设置选择会话目录。默认扫描 `<agentDir>/sessions`，可通过 `--agent-dir` 或 `PI_CODING_AGENT_DIR` 切换 agent 目录。报告跳过缓存预热等独立 `usage` 条目，保持对话活动统计口径一致。
- 不修改原始会话文件。
- 不上传原始会话文本。
- 只把脱敏后的结构化事实发送给当前会话模型。
- 渲染输出前对常见密钥脱敏，AI 生成的报告正文与本机回退版都经过同一道出口；错误摘要同样经过脱敏。
- 仅在显式使用 `--save` 时保存报告。

## AI 摘要模型

`pi-daily` 直接使用当前会话模型。没有独立的模型配置文件，也没有包级别的备用模型链。

当前会话模型调用失败时，`pi-daily` 会回退到本地规则版 Markdown 日报。

## 国际化

标题、统计行、AI 语言指令与 AI 提示词脚手架均已本地化，沿用 `pi-compaction-i18n` 的模式。语言按 `PI_LOCALE` > `LC_ALL` > `LANG` 自动检测，支持 11 种语言：简体中文、繁体中文、日语、韩语、德语、法语、西班牙语、葡萄牙语、俄语、阿拉伯语和英语（默认）。

这包括 AI 摘要提示词里的项目占位标题与章节脚手架，因此非中文 locale 不再继承只有中文的提示结构。

## 输出形态

AI 报告按真实项目目录和具体工作项分组。默认的工作区文件夹（如 `/Users/diwu`）不会被当作项目；其内容会拆成实际工作项。

```md
# YYYY-MM-DD 工作日报

## 今日概览

## 项目/事项一：<项目名或事项名>
### 进展
### 产出
### 阻塞 / 风险
### 待跟进

## 项目/事项二：<项目名或事项名>
### 进展
### 产出
### 阻塞 / 风险
### 待跟进

## 跨项目观察

## 工具与文件活动
```

## 当前实现

- `index.ts` 注册 `/daily`。
- `src/session-scan.ts` 扫描并解析本机会话 JSONL 文件。
- `src/session-extract.ts` 从会话条目提取任务、文件、工具、错误和阻塞。
- `src/report-model.ts` 按项目／工作区聚合报告模型。
- `src/ai-summary.ts` 用当前会话模型总结结构化事实。
- `src/markdown-render.ts` 渲染本地兜底的 Markdown 报告。
- `src/redact.ts` 对明显密钥脱敏。
- 运行时逻辑在整个源码树中直接使用 TypeScript 模块。

## 公开契约

- **扩展入口**：`index.ts` 注册 `/daily` 命令；`package.json` 通过 `pi.extensions` 注册它，`pi.name` 为 `daily`。
- **命令契约**：`/daily`（今天）、`/daily YYYY-MM-DD`（指定日期）、`/daily --project current`（当前目录）、`/daily --day-start`、`--since/--until`、`--from/--to`（显式时间窗口）、`/daily --save`（保存）；自然语言窗口如 `昨晚到今天凌晨`、`最近 8 小时`。
- **时间归属**：默认窗口为自然日；凌晨 00:00–05:00 运行默认 `/daily` 自动追溯 `昨天 05:00 → 今天 05:00`。自然语言窗口在生成前会显示确认提示。
- **数据边界**：只读取本机 session JSONL，不修改原始文件，不上传原始会话文本；只把脱敏后的结构化事实交给当前会话模型；只有显式 `--save` 才写入 `~/Documents/pi-daily-reports/`。
- **报告契约**：按真实项目目录与具体工作项分组，保留进展、产出、阻塞／风险与待跟进结构；默认工作区文件夹不作为项目。
- **语言契约**：11 种语言按 `PI_LOCALE` > `LC_ALL` > `LANG` 检测；标题、统计行、AI 语言指令和提示脚手架都本地化。
- **模型契约**：直接使用当前会话模型，无独立模型配置与包级备用链；调用失败回退到本地规则版 Markdown。
- **实现位置**：模块职责见 [src/README.md](src/README.md)，测试范围见 [tests/README.md](tests/README.md)，机制正文见 [doc/架构/10-系统架构.md](doc/架构/10-系统架构.md)。

## 开发

```bash
npm install
npm run check
npm test
```

`npm run verify` 会依次执行类型检查、单元测试与 handler smoke。

## 用 Pi 本地试用

在本仓库中：

```bash
pi -e ./index.ts
```

然后运行：

```text
/daily
```

如果工作跨过午夜，可以先用自然语言。Pi 会在生成前确认解析出的时间窗口：

```text
/daily 昨晚到今天凌晨
/daily 昨晚加班
/daily 最近 8 小时
/daily 6月21号凌晨5点到6月22号凌晨5点
```

自然语言时间解析使用当前会话模型做语义理解（可处理任意措辞、绝对日期、相对词），模型不可用时回退到本地正则解析器。生成报告前总有确认提示，让你核对或取消解析出的窗口。

高级确定性形式仍然可用：

```text
/daily --day-start 05:00
/daily 2026-06-12 --since 18:00 --until 02:00
```

如果要保存报告：

```text
/daily --save
```

## 贡献

- **入口**：`index.ts`、`src/`（实现，模块职责见 [src/README.md](src/README.md)）、`tests/`（单元测试与 handler smoke，见 [tests/README.md](tests/README.md)）、`README.md` 与 `README-zh.md`（用户文档）、`AGENTS.md`（隐私与工程边界）、`doc/README.md`（文档导航）、`PROGRESS.md`（当前执行状态）。
- **本地验证**：`npm run verify`（类型检查 + 单元测试 + handler smoke）。入口或时间解析变化时补对应 smoke case；Pi 加载或 TUI 行为变化还需从当前仓库临时加载扩展并人工验证目标命令，未做真实模型调用时明确说明。
- **文档同步**：同一次改动里更新 `README.md`（英文）与 `README-zh.md`（中文），两版保留全部技术细节，并保持页面顶部互链；机制变化同步 `doc/架构/`，原则变化同步 `doc/规格/`。
- **变更记录**：日常把用户可感知的变化写入本仓 `CHANGELOG-zh.md`，准备发布时按版本同步进英文 `CHANGELOG.md`；两份 changelog 与两版 README 都随 npm 包发布。
- **打包核对**：发布前用 `npm pack --dry-run --ignore-scripts --json` 查看包清单，确认包含 `README.md`、`README-zh.md`、`CHANGELOG.md` 与 `CHANGELOG-zh.md`。
- **边界**：只读取本机 session；原始 JSONL、提示、模型输出、路径和敏感内容不得上传、写日志或进入测试夹具；报告保留可继续消费的结构，保存必须可预测且幂等。

## 项目结构

```text
pi-daily/
├── index.ts
├── src/
├── tests/
├── doc/
├── package.json
└── README.md
```

## 许可证

MIT
