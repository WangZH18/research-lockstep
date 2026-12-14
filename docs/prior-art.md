# 借鉴项目调研

调研时间：2026-12-14。只借鉴思路的项目，不复制其文字和代码。

## vibe-learning（直接复用，MIT）

- 原作者：[Tasihi89/vibe-learning](https://github.com/Tasihi89/vibe-learning)，最新提交 2026-11-18，只支持 Mac，只调用 Claude Code。
- Windows 适配：[chimestone/vibe-learning](https://github.com/chimestone/vibe-learning) = 原版 + **一个提交**（d5a950c）。新增 `platform.mjs`（找 claude.exe、Windows 打开浏览器、继承连接配置）、`windows/setup.mjs`、`install.ps1`、`test/`；改动 `serve.mjs` 约 40 行（后台启动隐藏窗口、`/__vl/stop` 停止接口、路径分隔符、`VIBE_LEARNING_EFFORT`）。它在 Windows 上默认把数据放在安装目录的 `data/`。
- 架构：浏览器页面 ⇄ `serve.mjs`（127.0.0.1:4178）⇄ `claude -p`。调用 AI 的只有 `serve.mjs` 的 `startAgent()`，作者在 AGENTS.md 里明确把它定为换 AI 的替换点。
- 数据目录：`VIBE_LEARNING_HOME`，默认 `~/.vibe-learning/`。每个学习项目 = `<slug>/topic.json` + `data/qa/<id>.json` + `files/`，格式见其 `schema.md`。
- 对我们有用的接口：
  - `topic.json` 的 `sources`：路径会作为 `--add-dir` 交给页面 AI，只读。用来让它读科研项目的文件。
  - `brief`：每次提问都会带上的底稿。放文献综述要点和讲解单元清单。
  - `starters`：起步问题。放待学的推导步骤。
  - 新建项目时若写了 `preparing: true`，后台开题会覆盖标题、底稿等；我们自己写 topic.json 时不写这个字段。
  - 复述：`data/qa/*.json` 中第一个问答带 `retell: {qa}` 的那一串。AI 的回答是一张对比图（`kind: "draw"`），没有「通过/不通过」字段。
- 页面 AI 权限：能上网；只读项目文件夹和 sources；只写 `files/`；不能运行命令。
- 设计理念：「少就是好」，作者试过并去掉了概念图、做题、复习等。科研功能不适合合进原项目，所以我们做配套 skill。
- 设计依据（其 `docs/learning-science.md`）：Mayer 多媒体原则（分段、空间接近）、自我解释（Bisra 2018）、反驳式讲解、AI 导师要有护栏（Bastani 2025 PNAS）。我们的理解闸门与这些证据一致。

## academic-research-skills（只借鉴思路，CC BY-NC 4.0，禁止商用）

- [Imbad0202/academic-research-skills](https://github.com/Imbad0202/academic-research-skills)：5 个 skill（deep-research、academic-paper、academic-paper-reviewer、sr-screener、academic-pipeline），10 阶段流水线。
- 可借鉴：每阶段完成需用户确认的检查点；不可跳过的诚信检查；用状态文件（passport）跨会话续接；最后生成「人机协作过程记录」。
- 不同：它的闸门检查论文质量，不检查人懂没懂。

## claude-scholar（只借鉴思路，MIT）

- [galaxy-dawn/claude-scholar](https://github.com/galaxy-dawn/claude-scholar)：40 多个 skill，其中 `obsidian-literature-workflow` 的文献库结构可借鉴。
- 可借鉴：一篇一份笔记，综述只放在综述文件里；每个综述结论链接到支撑它的笔记；**只读了摘要的笔记不能支撑结论**；结论标注强弱。已写进我们的阶段 2。

## 其他

- Claude Code 的 Learning / Explanatory 输出风格、ChatGPT Study Mode、socratic-quiz skill：通用的提问式教学，不绑定项目文档，也不拦截进度。
- Codex skill：与 Claude Code 同为 SKILL.md（name + description），用户级目录 `~/.agents/skills`，项目级 `.agents/skills`（[文档](https://learn.chatgpt.com/docs/build-skills)）。
- Codex 非交互：`codex exec --json` 输出 JSON Lines 事件（`thread.started`、`item.*`、`turn.completed` 等），默认只读沙盒，`--sandbox workspace-write` 可写，提示词可从标准输入读（[文档](https://learn.chatgpt.com/docs/non-interactive-mode)）。是否有逐字增量事件、如何收窄读取范围、exec 下如何开网页搜索，均待实测。
