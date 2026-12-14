# 阶段 0：建项目 / 接入已有项目

先问一句：这是新项目，还是已经做了一部分的项目？

## 新项目

1. 问清方向或创新点，一两句话即可。
2. 按 `$RL/templates/` 建目录：`references/`、`literature/`、`theory/`、`src/`、`experiments/`、`paper/`，以及 `research.json`、`understanding.md`。
3. 问他学习记录存在哪（vibe-learning 的数据目录）。Windows 上建议 `D:\VibeLearning\data`，**不要默认放 C 盘**。写入 `research.json` 的 `vibeLearning.home`。
4. 用 vibe-learning 打开「项目总览」学习项目，讲一遍整个流程。本阶段没有闸门。

## 接入已有项目（接入模式）

1. 扫描项目文件夹，找出已有的文献 PDF、笔记、理论文档、代码、实验结果、论文草稿。只读，不动。
2. 列出对照清单：每个已有文件对应哪个阶段、在哪里。他确认后写进 `research.json` 的 `paths`。**原文件留在原位**，不强制改成模板结构。
3. 判断每个阶段做到哪一步，他确认后写进 `research.json` 的 `stages`。
4. 已有理论文档按推导步骤拆成讲解单元写入 `understanding.md`，**全部标「未学」**，不默认他已经懂了。
5. 先「补课」：从已有的部分开始，按阶段 2、3 的讲解流程带他过一遍。补课期间可以继续推进，但理论没标「懂了」的小节，不新增、不修改对应代码。
6. 发现已有代码和理论文档对不上，写进 `understanding.md` 的备注，由他决定改文档还是改代码。
