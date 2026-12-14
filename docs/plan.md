# 开发计划与分工

目标：先打通一条主路径（接入一个已有项目 → 理论文档逐步可视化讲解 → 复述 → 闸门 → 允许写代码），再补齐其余阶段。

## 工作包

每个工作包可以由一个独立线程并行推进。「依赖」列出必须先完成的包。

| 编号 | 工作包 | 仓库 | 内容 | 依赖 | 验收 |
| --- | --- | --- | --- | --- | --- |
| W1 | vibe-learning fork：Windows | 新仓库 vibe-learning（fork） | 以 Tasihi89 原版为基础，移植 chimestone 的 Windows 提交并注明出处；数据目录可设在任意盘 | 无 | Windows 上安装、打开、问答、复述都能用；数据不在 C 盘 |
| W2 | vibe-learning fork：Codex 后端 | 同上 | `startAgent()` 支持 codex；自动检测 claude / codex，`settings.json` 的 `backend` 可指定；实测权限、流式输出、网页搜索 | W1 | 只装 Codex 的电脑上能问答、能复述；权限差异写进 README |
| W3 | 闸门与模板 | research-lockstep | `gate.mjs` 初版和 5 个测试已完成；`stale` 按步骤内容比对；模板定稿 | 无 | `node --test` 通过 |
| W4 | vibe-learning 对接脚本 | research-lockstep | `scripts/vl.mjs`：找数据目录、为某阶段建或打开学习项目（写 topic.json）、读复述记录 | W1 | 能为示例项目建出学习项目并在页面打开；能列出复述 |
| W5 | 阶段 0 与接入模式 | research-lockstep | 进度：示例项目 `examples/throw-angle-halfway`、接入脚本 `scripts/onboard.mjs`（scan / write）和 5 个测试已完成，stages/0-init.md 已按脚本改写。新建模式脚本 `scripts/init.mjs` 也已完成；中文和空格路径有测试（Linux 上）。剩余：在真实 Windows 上实测（盘符、反斜杠）、research.json 字段定稿（等 W4 确定 vibeLearning.projects 的结构） | W3 | 示例项目能接入，原文件不变 |
| W6 | 阶段 3 主路径 | research-lockstep | 理论文档拆步、逐步讲解、复述判定、确认、闸门，整条跑通 | W4、W5 | 示例项目一节推导从「未学」走到「懂了」，之后 gate 放行 |
| W7 | 其余阶段 | research-lockstep | 阶段 1、2、4、5、6 的说明细化与实测 | W6 | 各阶段在示例项目上走一遍 |
| W8 | 安装 | research-lockstep | `scripts/install.mjs`：询问安装位置（不默认 C 盘）、下载两个仓库、设 `VIBE_LEARNING_HOME`、在 `.claude/skills` 和 `.agents/skills` 建目录链接 | W1、W4 | Windows 一条命令装好；Claude Code 和 Codex 都能识别 skill |
| W9 | 示例项目与 README 展示 | research-lockstep | 公开的简单示例科研项目；README 截图、演示视频 | W6 | README 有真实截图和演示 |

## 进度

- W4（2026-12-14）：`scripts/vl.mjs` 的 `home`、`open`、`retells` 已实现，`test/vl.test.mjs` 7 个用例通过；按上游 Tasihi89 的 `schema.md`（topic.json schema 2）写，已用上游 `serve.mjs` 实测能列出并打开建出的学习项目。待做：W1 fork 完成后在 Windows 上实测（数据目录、`--launch`、中文路径）；chimestone 版默认数据目录 `<安装目录>/data` 是否需要自动识别；阶段 3 说明里写明用 `retells` 判定复述的步骤（W6）。
- W1（2026-12-14）：fork 已建，[WangZH18/vibe-learning-research](https://github.com/WangZH18/vibe-learning-research)（原名 vibe-learning，2026-12-14 改名，以免和原版同名）。上游历史保留；chimestone 的 Windows 提交已移植并注明出处；数据目录改为 `VIBE_LEARNING_HOME` > 程序目录 `data-home.txt` > `~/.vibe-learning/`，`install.ps1` 安装时问一次、默认不放 C 盘。**剩下：在真 Windows 上按 fork 的 `FORK.md` 验收。** W4、W8 读数据目录时也要认 `data-home.txt`。
- 导入资料（2026-12-14）：fork 的首页可以带上文件夹（只记路径）或文件（PDF、笔记、代码）开项目，PDF 转成文字给 Codex 读，开题先读资料、写项目地图；公式用 KaTeX 按论文样式排、编号靠右。见 fork 的 PR 1，待在 Windows 上用真论文验收。vl.mjs 建的项目只要 `sources` 里写了文件夹，打开学习页时也会自动转其中的 PDF。
- W2 提示：上游 Tasihi89/vibe-learning 有 `codex` 分支（1.1.0-codex），开工前先看。

## 顺序

1. 第一批并行：W1、W3。
2. 第二批：W2、W4、W5。
3. 第三批：W6（主路径），然后 W7、W8。
4. 最后：W9，自用两到四周后再公开仓库。

## 约定

- 提交和 PR 不加 AI 署名，除非仓库所有者明确要求。
- 学习者的私有科研项目内容不进入本仓库、README 或演示素材。
- 只写 Claude Code 和 Codex 都能执行的通用指令；辅助脚本用 Node 18+，不用 bash 或 PowerShell 专有语法。
- W4 补充（2026-12-14）：vibe-learning 安装时会登记 skill（`~/.agents/skills/vibe-learning/app-dir.txt` 写着程序在哪，见 fork 的 PR #3）。`vl.mjs` 据此自动找程序目录（`--launch` 不用再配），再从程序的 `data-home.txt` 找数据目录。顺序：环境变量 > `research.json` > 装好的 vibe-learning > Mac/Linux 默认；Windows 上仍不猜 C 盘。
