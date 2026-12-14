# 设计说明

完整设计文档由维护者另行保存；这里是供开发者和 AI 阅读的要点。

## 原则

1. 流程一步不省：七个阶段全部保留。
2. 可视化是核心：讲解都在 vibe-learning 里一步一图完成，默认开启。
3. 允许不会：每一步可选「我试试」「给个提示」「直接讲」。
4. 闸门考的是讲完之后：最后用自己的话复述，通过并经本人确认才算「懂了」。
5. AI 不跑在理解前面：理论小节没「懂了」，不写对应代码。
6. Claude Code 和 Codex 都能用；Windows 和 Mac 都能用。
7. 数据位置由用户决定，不默认写 C 盘。

## 架构

- research-lockstep skill 在 Claude Code 或 Codex 里推进科研；vibe-learning（fork）在浏览器里做可视化讲解。
- 两者只通过文件对接：skill 写 vibe-learning 数据目录里的 `topic.json`，读 `data/qa/` 里的复述记录。
- 闸门只认科研项目里的 `understanding.md`；学习过程的原始记录留在 vibe-learning 数据目录。

## 存储

| 内容 | 位置 | 进 git |
| --- | --- | --- |
| vibe-learning 程序、本 skill | 用户选定，如 `D:\VibeLearning\` | 否 |
| 学习过程（问答、图、复述） | `VIBE_LEARNING_HOME`，如 `D:\VibeLearning\data` | 否 |
| skill 入口 | `~/.claude/skills/`、`~/.agents/skills/` 下的目录链接 | 否 |
| 理解进度、对照文件 | 科研项目里的 `understanding.md`、`research.json` | 是 |

## 已有项目

阶段 0 的接入模式：只读扫描，记录已有文件位置，不移动不改写；所有讲解单元从「未学」开始，先补课。

## 已知风险

- Codex 的权限无法做到与 Claude Code 版一样严格（只读范围、只写 files/、不运行命令）。
- vibe-learning 的数据格式不是正式接口，升级后可能要跟着改；vl.mjs 启动时做兼容检查。
- 闸门依赖 AI 遵守 SKILL.md 和脚本结果，不是系统级强制。
