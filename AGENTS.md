# 给维护这个仓库的 AI 看

这是 research-lockstep（懂了再走）的源码仓库：一个 Claude Code 和 Codex 通用的科研流程 skill。使用者是刚学做科研的学生，用中文。

先读：`README.md`、`docs/design.md`、`docs/plan.md`。skill 本身的入口是 `SKILL.md`，各阶段规则在 `stages/`。

## 规矩

- 提交说明、PR 不加 AI 署名（Co-Authored-By 等），除非仓库所有者明确要求。
- SKILL.md 和 stages/ 只写两家都能执行的通用指令，不引用某一家独有的工具名、hook 或子代理。
- 脚本用 Node 18+ 自带模块，不加依赖；跨平台（Windows 路径分隔符、中文路径）。
- 任何学习者私有项目的内容都不进仓库。
- 改了 understanding.md 的格式，同时改 `templates/understanding.md`、`scripts/gate.mjs` 和测试。
