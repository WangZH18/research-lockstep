> **致谢与声明：本项目的可视化讲解部分基于 [Tasihi89/vibe-learning](https://github.com/Tasihi89/vibe-learning)（原作者 Tasihi89，MIT 协议）。Windows 适配移植自 [chimestone/vibe-learning](https://github.com/chimestone/vibe-learning)。我们使用的 fork 是 [WangZH18/vibe-learning-research](https://github.com/WangZH18/vibe-learning-research)，出处和改动见其 FORK.md。感谢原作者的开源工作。**

<div align="center">

# 懂了再走 · research-lockstep

**AI 可以全程帮你做科研，但每一步都不能跑在你的理解前面。**

中文 | [English](README.en.md)

![License: MIT](https://img.shields.io/badge/license-MIT-blue)
![Claude Code](https://img.shields.io/badge/Claude%20Code-supported-8A63D2)
![Codex](https://img.shields.io/badge/Codex-supported-10A37F)
![Windows | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20macOS-lightgrey)
![Status](https://img.shields.io/badge/status-early%20development-orange)

</div>

---

## 它解决什么问题

刚开始学做科研的学生，现在大多靠 AI 推公式、写代码。AI 太快，人跟不上；越看不懂越焦虑，最后干脆不看，让 AI 一路往下推。结果是：时间、算力都花了，自己没学到东西，AI 出错也发现不了，只能返工。

**research-lockstep 把节奏交还给你：你懂了，才往下走。**

## 三个核心设计

| | 做法 |
| --- | --- |
| **一步一图讲解** | 每个推导、每篇文献、每段代码，都在浏览器里一步一图地讲，像老师在白板上边讲边画；哪句没懂，选中就问 |
| **理解闸门** | 不会可以问，也可以直接听讲；但最后要用自己的话复述。复述通过、你本人确认后，这一步才算「懂了」。理论没懂的部分，AI 不写对应代码 |
| **接入已有项目** | 做了一半的项目也能用：只读扫描，不移动、不改动你的原文件，先帮你把已做的部分补课 |

## 看看它长什么样

**导入论文，排好学习路线。** 开题时按论文结构排好 4 到 8 步，问过、复述过的自动打勾；公式标注原文页码，回答末尾给出「接着可以问」。

![学习路线与公式讲解](docs/images/learning-route.png)

**一步一图，边讲边画。** 有先后的事分几页翻，每页只出一个变化，讲它的话就写在图旁边；翻到最后，整张图连起来。

*一步步翻*

![一步步翻的图](docs/images/step.png)

*翻到最后*

![整张图连起来](docs/images/answer.png)

**原文和代码就在旁边。** 右侧栏直接看论文 PDF，也能看项目里的代码和笔记，对照着学。

*论文原文*

![论文 PDF 侧栏](docs/images/paper-sidebar.png)

*代码文件*

![代码侧栏](docs/images/code-sidebar.png)

**快 / 深入两档（用 Codex 时）。** 追问、换个说法用「快」；难的推导用「深入」，多想一会儿、现场查资料。

**走开也不会断，删了还能找回。** 讲到一半切走或关掉页面，回答照样写完；删掉的学习项目先进回收站，30 天后才自动清掉。

![快与深入](docs/images/fast-deep.png)

**复述闸门。** 用自己的话讲一遍，AI 把你的理解画出来，和正确的版本对比，标出讲错和漏掉的地方。通过并经你本人确认，这一步才算「懂了」。

> 以上截图来自 [vibe-learning-research（vibe-learning 的 fork）](https://github.com/WangZH18/vibe-learning-research)，示例内容是一篇已公开发表的论文。

## 完整的科研流程

```
0 建项目 / 接入  →  1 文献检索  →  2 精读建库  →  3 理论文档  →  4 代码实现  →  5 实验与敏感性分析  →  6 写论文
                    每类 ≤3 篇      每条结论标页码    推导拆成编号步骤   只实现「懂了」的小节   找出理论的边界        结论都有出处
```

每个阶段都有：在 Claude Code / Codex 里完成的**产出**，在 vibe-learning 里看的**可视化讲解**，以及进入下一阶段前的**闸门**。阶段可以回退，改过的内容会自动标为「待确认」，需要重新复述。

## 安装

需要 Node.js 18 或以上，以及 Codex 或 Claude Code（装一个就行）。Windows、Mac 都能用。

1. **先装 vibe-learning-research**（一步一图的讲解和复述都在它里面）：照 [它的 README](https://github.com/WangZH18/vibe-learning-research#安装) 装好。用 Codex 的，安装命令加 `-Backend codex`，详见它的「[用 Codex / Claude Code](https://github.com/WangZH18/vibe-learning-research#用-codex--claude-code)」一节。Windows 上双击「Vibe Learning」能打开首页就行。
2. **再装 research-lockstep**：把本仓库放进 skill 文件夹，文件夹名保持 `research-lockstep`。
   - Codex：`~/.agents/skills/research-lockstep`（Windows 上是 `C:\Users\<你>\.agents\skills\research-lockstep`）
   - Claude Code：`~/.claude/skills/research-lockstep`

   ```bash
   git clone https://github.com/WangZH18/research-lockstep.git ~/.agents/skills/research-lockstep
   ```

   不用 git 的话，点本页绿色的 **Code → Download ZIP**，解压后把 `research-lockstep-main` 改名为 `research-lockstep` 放进去。
3. **开始用**：新开一个 Codex 或 Claude Code 对话，说「用 research-lockstep 开始一个科研项目」（也可以打 `$research-lockstep`，Claude Code 里是 `/research-lockstep`），或者在你做了一半的项目文件夹里说「用 research-lockstep 接入我的项目」。它会自己找到装好的 vibe-learning 和学习记录放在哪。
4. **更新**：在 `research-lockstep` 文件夹里 `git pull`，或者重新下载 ZIP 覆盖。vibe-learning 的更新见它自己的 README（Windows 双击「更新 Vibe Learning」）。

一键安装两样的脚本还在开发中。

## 先试一下示例

不装进 skill 文件夹也能先看看它怎么工作：

```bash
git clone https://github.com/WangZH18/research-lockstep.git
cd research-lockstep
npm test                                                     # 跑一遍测试

# 用自带的示例（高中物理：斜抛时多大角度扔得最远）体验接入模式
node scripts/onboard.mjs scan examples/throw-angle-halfway   # 只读扫描，看看它认出了什么
```

## 隐私和数据

- **你的科研项目文件留在你自己的项目文件夹里**。接入已有项目时只读扫描，确认后只新建 `research.json`（进度）和 `understanding.md`（理解进度表）两个文件，不移动、不改动你原来的文件。
- **学习记录**（每一步的讲解、追问、复述）存在 vibe-learning 的数据目录里，只在你的电脑上。Windows 上是安装 vibe-learning 时选的那个文件夹，Mac 上是 `~/.vibe-learning/`。不知道在哪，运行 `node scripts/vl.mjs home <项目目录>` 看。
- 提问用的是你自己 Claude Code 或 Codex 的登录和额度。这两个工具本身不把你的内容传到别处；讲解时 AI 会照常上网查资料。

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `node scripts/init.mjs <目录> --name <名> --idea "<方向>" --vl-home <学习记录目录>` | 新建项目骨架 |
| `node scripts/onboard.mjs scan <目录>` | 接入已有项目：只读扫描，列出对照清单 |
| `node scripts/onboard.mjs write <目录>` | 确认后只新建 `research.json` 和 `understanding.md` |
| `node scripts/gate.mjs status <目录>` | 查看各阶段的理解进度 |
| `node scripts/gate.mjs check <目录> <小节号>` | 写代码前的闸门检查 |
| `node scripts/vl.mjs open <目录> <阶段>` | 打开该阶段的可视化学习项目 |

## 仓库结构

```
SKILL.md        skill 入口（Claude Code 与 Codex 通用）
stages/         七个阶段的规则
templates/      项目模板：理解进度表、文献表、精读笔记
scripts/        init / onboard / gate / vl，只用 Node 自带模块
examples/       公开示例项目
docs/           设计说明、借鉴项目调研、开发计划
```

## 进度

早期开发中。已完成：skill 入口与七阶段规则、理解闸门、新建与接入脚本、vibe-learning 对接脚本、示例项目和测试。进行中：一键安装、各阶段在真实项目上的实测。详见 [开发计划](docs/plan.md)。

## 文档

- [设计说明](docs/design.md)
- [借鉴项目调研](docs/prior-art.md)
- [开发计划](docs/plan.md)

## 协议

[MIT](LICENSE)。可视化部分来自 vibe-learning，其版权与协议声明见原仓库与 fork 中的 LICENSE、FORK.md。
