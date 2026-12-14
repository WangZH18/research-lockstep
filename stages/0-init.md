# 阶段 0：建项目 / 接入已有项目

先问一句：这是新项目，还是已经做了一部分的项目？

## 新项目

1. 问清方向或创新点，一两句话即可。
2. 先运行 `node "$RL/scripts/vl.mjs" home` 看学习记录存在哪（vibe-learning 的数据目录）：装好了 vibe-learning 的，它会从安装时记下的位置找到，跟他确认一句就行。找不到再问他，Windows 上建议 `D:\VibeLearning\data`，**不要默认放 C 盘**。
3. 运行 `node "$RL/scripts/init.mjs" <项目目录> --name <项目名> --idea "<一句话方向>" --vl-home <学习记录目录>`。它建好 `references/`、`literature/`、`theory/`、`src/`、`experiments/`、`paper/`，以及 `research.json`、`understanding.md`、`references/papers.md`、`theory/theory.md`。已有 `research.json` 或 `understanding.md` 时拒绝（说明是已有项目，改用接入模式），同名文件不覆盖。
4. 用 vibe-learning 打开「项目总览」学习项目，讲一遍整个流程。本阶段没有闸门。

## 接入已有项目（接入模式）

1. 运行 `node "$RL/scripts/onboard.mjs" scan <项目目录>`。它只读扫描，列出已有的文献、笔记、理论文档、代码、实验结果、论文草稿分别属于哪个阶段，以及从理论文档拆出的讲解单元。不写任何文件。
2. 把报告给他看，逐项确认：
    - 认错的文件、「没认出来的文件」归到哪个阶段；
    - 理论文档有多个时用哪一个；
    - 每个阶段实际做到哪一步。
3. 他确认后运行 `node "$RL/scripts/onboard.mjs" write <项目目录>`（理论文档不是默认那个时加 `--theory <文件>`）。它只新建 `research.json` 和 `understanding.md`，两者任何一个已存在就拒绝；**原文件留在原位，不改动、不移动**，也不强制改成模板结构。
4. 按他的确认修改 `research.json` 的 `paths` 和 `stages`（`todo` 还没做、`partial` 做了一部分、`done` 完成）。拆出的讲解单元**全部是「未学」**，不默认他已经懂了；拆得太粗或太细，和他商量后在 `understanding.md` 里调整。
5. 先「补课」：从已有的部分开始，按阶段 2、3 的讲解流程带他过一遍。补课期间可以继续推进，但理论没标「懂了」的小节，不新增、不修改对应代码。
6. 发现已有代码和理论文档对不上，写进 `understanding.md` 的备注，由他决定改文档还是改代码。
