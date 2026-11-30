# pi-daily — Agent 规范

## 文件职责与阅读顺序

- 本文件只记录每日报告扩展长期隐私、数据和交付边界，不保存当前路线图、实现技巧或发版步骤。
- 修改前读取 `README.md`、`README-zh.md`、`PROGRESS.md`（当前执行状态）、`doc/README.md`、目标目录 README、`package.json`、实现与测试；当前行为以代码和验证为准。
- `README.md` 是英文入口，`README-zh.md` 是中文入口，两份在顶部互链，内容保持语义同步；参数、时间归属、隐私、保存路径、报告 schema 或运行入口变化时，在同一次改动中更新两版，保留全部技术细节。

## 数据与隐私边界

- 只读取用户本机 Pi session；原始 JSONL、prompt、模型输出、路径和敏感内容不得上传、写日志或进入测试夹具。
- 发送给模型前只使用完成报告所需的脱敏结构；AI 不可用时必须有可理解的本地回退，不能因总结失败丢失已解析事实。
- 坏行、旧字段、缺失字段和跨午夜 session 必须显式容错；日期窗口、day-start 和保存命名属于用户契约，改变时提供迁移与跨日回归证据。
- 保存必须可预测且幂等；除非用户明确选择，不向项目工作目录写报告，不生成随机同义副本。
- 报告保留项目、事项、产出、阻塞和待跟进等可继续消费的结构，不把事实压成不可追溯散文。

## 工程边界

- Pi 依赖按实际 package `exports` 与当前类型定义加载；不要为绕过类型检查改用运行时不支持的 `require()` 或字符串执行动态 import。
- 文案和 prompt 的 locale 变更必须保持各语言变量与信息覆盖一致并有测试。
- 入口、参数解析、时间窗口、脱敏、渲染与保存保持职责分离；只有稳定重复或明确契约时才抽象。
- 调试先建立坏行、跨日或 handler smoke 的确定性复现；连续两次同类失败且范围未缩小时停止原路径。

## 验证

```bash
npm run verify
```

- `verify` 必须同时覆盖类型检查、单元测试和 handler smoke；入口或时间解析变化时补对应 smoke case。
- Pi 加载或 TUI 行为变化还需从当前仓库临时加载扩展并人工验证目标命令；未进行真实模型调用时明确说明。
- 无法运行某层时报告 blocker、影响与替代证据，不把部分通过外推为完整通过。

## 文档与 Git

- 参数、时间归属、隐私、保存路径、报告 schema 或运行入口变化时同步 `README.md` 与 `README-zh.md` 及对应 doc 权威。公开贡献入口（开发、验证命令、公开接口约束）写在 README 的 Contributing 节，`doc/README.md` 顶部提供英文贡献者导航；内部中文与历史内容保留。
- 两份变更日志都在本 GitHub 仓库维护：`CHANGELOG.md` 是英文发布记录，`CHANGELOG-zh.md` 是中文日常记录；两份只写用户可感知事实，不写验证日志、内部过程或纯文档整理。
- 日常用中文把已完成的用户可感知变化写入 `CHANGELOG-zh.md`；准备发布（release）时按版本把同一版本的用户可感知条目同步进英文 `CHANGELOG.md`，两份都保留该版本记录，并核对版本、日期与 issue 链接。
- `README.md` 是英文默认版（npm 默认展示），`README-zh.md` 是同包附带的中文版；两份 README 与两份 changelog 都随 npm 包发布。发布前用 `npm pack --dry-run --ignore-scripts --json` 核对清单包含 `README.md`、`README-zh.md`、`CHANGELOG.md`、`CHANGELOG-zh.md`。
- 内部文件（`doc/`、`AGENTS.md`、`PROGRESS.md` 等）无需全译，保留中文及历史；对外部贡献者仍生效的约束写在英文 README 贡献入口，并注明出处。
- `CHANGELOG.md` 只记录用户可感知变化，不写验证日志、内部推翻项或纯文档整理。
- 未经用户明确要求，不执行 commit、push、tag、npm publish 或写入用户报告目录。
