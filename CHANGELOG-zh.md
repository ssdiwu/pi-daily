# 变更日志

本项目遵循 [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) 的基本格式。带 tag 的发布以 Git tag 为版本号；已发布版本由发布负责人负责维护英文 `CHANGELOG.md`，本文件是对应版本的中文镜像。两份日志只记录用户可感知事实，日常用中文记录，准备发布（release）时按版本同步到英文，并都随 npm 包发布。

新发布使用 `## [x.y.z] - YYYY-MM-DD` 格式的标题；条目可唯一对应 GitHub issue 时，在末尾附 `(#xx)`。历史条目保留原有标题格式。

## [0.1.6] - 2026-12-04

### Fixed

- AI 生成的报告正文现在与本机回退版走同一道脱敏出口；此前只有回退版会被脱敏，模型回显的密钥可能写进报告。
- 失败原因（`errors`）同样经过脱敏：它会进入状态栏提示和消息 details，此前会把模型或鉴权错误里的密钥原样带出去。
- 脱敏不再吞掉密钥参数后面的同级查询参数与链接右括号；`?token=…&page=2` 这类 URL 在替换密钥后仍保持完整。
- `/daily` 的 details 中 `build` 字段不再停留在 0.1.4。

## [0.1.5] - 2026-12-04

- 使用独立 agent 目录或自定义会话目录时，报告会扫描对应目录。缓存预热等独立用量记录不计入对话活动统计。

## [0.1.4] - 2026-11-25

- 支持在 Pi 1.6.0 中使用 `/daily` 生成日报。

## 0.1.3 - 2026-06-26

Focus: 恢复上游 pi-ai export 变更后的 AI 摘要兼容性。

### Fixed

- AI 摘要与基于 LLM 的时间解析不再硬编码私有的 `@earendil-works/pi-ai/dist/stream.js` 入口。`pi-daily` 现在优先使用受支持的 `@earendil-works/pi-ai/compat` export，仅在旧环境中回退到旧 `stream.js` 路径，修复上游 `pi-ai` export 变更后的 `Cannot find module .../dist/stream.js` 等回退错误。
- “Generated at” 标签现在使用真实的本地报告生成时间，而不再让 AI 从报告区间推断。发给 AI 的结构化事实新增 `generatedAt`，本地回退渲染格式化为 `YYYY-MM-DD HH:mm:ss`，避免 `2026-06-23` 报告区间显示次日 `2026-06-24` 时间戳。
- 为 `pi-ai` loader 兼容路径与真实生成时间路径新增回归测试，使未来上游 export 或渲染变更在测试中失败，而不是在运行时失败。

## 0.1.2 - 2026-06-22

Focus: LLM 优先的自然语言时间解析，带正则回退。

### Fixed

- 中文绝对日期输入（等价于 `5:00 AM on June 21 to 5:00 AM on June 22`）曾被误解析为 `2026-06-22 06:00 → 2026-06-23 06:00`。两个叠加原因：正则时钟解析器把月份名中的 `6` 当成小时，`dateByKeyword` 忽略绝对日期（只处理“昨天”“明天”等相对词）。修复方式是把绝对日期从时钟解析片段中剥离并显式返回，并新增回归测试。

### New

- LLM 优先的时间解析：非 advanced-flag 输入现在交给当前会话模型做语义时间区间理解（`natural-time-ai.ts`），处理任意表述（绝对日期、相对词、嵌在句子中的时间）。模型不可用、认证失败或返回格式错误/低置信结果时回退到正则解析器。两条路径都保留确认提示。
- 扩展 handler 调用链的冒烟测试（`tests/smoke-daily-handler.mts`）：加载 `index.ts`，通过 mock pi 注册 `/daily` 命令，并用 mock ctx 覆盖正则回退、LLM 回退与 advanced-flag 三条路径。新增 `npm run smoke` 与 `npm run verify`（check + test + smoke）。

### Docs

- AGENTS.md 现在记录三层验证纪律（单元测试 → 冒烟测试 → `pi -ne -e` 加载检查）以及 LLM 优先 + 正则回退的时间解析规则，防止再次误解析。

## 0.1.1 - 2026-06-19

Focus: 在全部支持语言里完整本地化 AI 日报脚手架。

### Fixed

- AI 摘要 prompt 脚手架现在覆盖全部 11 种支持语言，包括项目占位符、章节标题、跨项目观察标签与事实引导指令。
- 新增所有支持 locale 的 prompt 本地化测试，防止仅中文的脚手架泄漏到非中文日报。

### Docs

- README.md 与 AGENTS.md 现在记录本地化 AI prompt 脚手架规则与版本升级。

## 0.1.0 - 2026-06-17

Focus: 让隔夜工作与多语言输出成为一等能力。

### New

- 自动追踪前一工作日：00:00-05:00 运行 `/daily` 时使用 `yesterday 05:00 → today 05:00`，不遗漏隔夜工作。
- 自然语言时间窗口：“昨晚到今天清晨”“最近 8 小时”“昨晚 8 点到凌晨 2 点”等输入。
- 面向高级用户的确定性时间窗口：`--day-start`、`--since/--until`、`--from/--to`。
- 国际化：11 种语言（简体/繁体中文、日语、韩语、德语、法语、西班牙语、葡萄牙语、俄语、阿拉伯语、英语），按 `PI_LOCALE` > `LC_ALL` > `LANG` 自动检测。
- 解释自然语言区间后，生成报告前先确认，避免时间范围错误。

### Fixed

- AI 摘要不再因包加载失败而回退：`@earendil-works/pi-ai` 改为通过 `import.meta.resolve` + 变量说明符动态 `import()` 其窄入口 `stream.js`。同时消除 `No "exports" main defined`（require）与 `A dynamic import callback was not specified`（new Function）错误。

### Docs

- AGENTS.md 现在记录 Pi ESM 包加载约束，防止复发。

## 0.0.1 - 2026-06-13

首次公开发布。

- 新增 `/daily` 命令，生成本地 Pi session 日报。
- 扫描本机 `~/.pi/agent/sessions/**/*.jsonl`，不修改原始文件。
- 生成当天或指定日期的报告。
- 支持 `--project current` 与 `--save`。
- 使用当前会话模型生成 AI 摘要。
- 只把脱敏后的结构化事实发给模型，不发送完整原始 session 文本。
- AI 输出按真实项目与具体工作项分组。
- AI 摘要失败时回退到本地规则生成的 Markdown。
- 新增 TypeScript 源码、测试、文档与包元数据。
