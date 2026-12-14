# research-lockstep · 懂了再走

> AI 可以全程帮你做科研，但每一步都不能跑在你的理解前面。

**状态：设计完成，开发中，尚不可用。**

research-lockstep 是一个同时适用于 **Claude Code** 和 **Codex** 的 skill，面向刚开始学做科研的学生。它把一套完整的科研流程（文献检索 → 建文献库 → 精读 → 理论文档 → 代码 → 实验与敏感性分析 → 论文）固定下来，并在每个阶段加入：

- **可视化讲解**：借助 [vibe-learning](https://github.com/Tasihi89/vibe-learning)，在浏览器里一步一图、边讲边画，哪句没懂选中就问。
- **理解闸门**：不会可以问、可以直接听讲，但最后要用自己的话复述。复述通过，这一步才算「懂了」；理论没懂的部分，AI 不进入代码实现。
- **接入已有项目**：做了一半的项目也能接入，不移动原文件，先帮你把已做的部分补课。

## 为什么做这个

AI 在推导和写代码上都比初学者快得多。看不懂、跟不上，就容易干脆不看，让 AI 一路往下推，最后既没学到东西，也常常要返工。这个项目把节奏交还给你：**你懂了，才往下走。**

## 组成

| 组件 | 作用 |
| --- | --- |
| research-lockstep（本仓库） | 科研流程规则、理解闸门、与 vibe-learning 的对接脚本 |
| [vibe-learning 的 fork](https://github.com/WangZH18/vibe-learning)（单独的仓库） | 可视化讲解页面；在原版基础上加入 Windows 支持、Codex 后端，以及导入自己的项目和论文（PDF）来讲解、公式按论文样式排版 |

两个仓库分开放：讲解页面保留原作者的提交历史，方便以后把改进提回原版。都做好以后再考虑合成一个；安装脚本（计划中，见 [开发计划](docs/plan.md) W8）会把两个一起装好。

## 文档

- [设计说明](docs/design.md)
- [借鉴项目调研](docs/prior-art.md)
- [开发计划与分工](docs/plan.md)

## 致谢

- [Tasihi89/vibe-learning](https://github.com/Tasihi89/vibe-learning)（MIT）：可视化讲解与复述的全部基础。
- [chimestone/vibe-learning](https://github.com/chimestone/vibe-learning)：vibe-learning 的 Windows 适配。

## 协议

[MIT](LICENSE)
