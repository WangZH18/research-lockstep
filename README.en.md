> **Credits and notice: the visual-explanation part of this project is built on [Tasihi89/vibe-learning](https://github.com/Tasihi89/vibe-learning) (original author Tasihi89, MIT License). Windows support is ported from [chimestone/vibe-learning](https://github.com/chimestone/vibe-learning). The fork we use is [WangZH18/vibe-learning-research](https://github.com/WangZH18/vibe-learning-research); see its FORK.md for provenance and changes. Many thanks to the original author for their open-source work.**

<div align="center">

# research-lockstep · 懂了再走 ("understand, then move on")

**AI can help you through the whole research process, but no step may run ahead of your understanding.**

[中文](README.md) | English

![License: MIT](https://img.shields.io/badge/license-MIT-blue)
![Claude Code](https://img.shields.io/badge/Claude%20Code-supported-8A63D2)
![Codex](https://img.shields.io/badge/Codex-supported-10A37F)
![Windows | macOS](https://img.shields.io/badge/platform-Windows%20%7C%20macOS-lightgrey)
![Status](https://img.shields.io/badge/status-early%20development-orange)

</div>

---

## The problem

Students who are just starting to do research now lean on AI to derive formulas and write code. The AI is fast and people can't keep up; the less they understand, the more anxious they get, until they stop reading and let the AI push on by itself. The result: time and compute are spent, the student learns nothing, nobody catches the AI's mistakes, and the work has to be redone.

**research-lockstep hands the pace back to you: you move on only once you understand.**

## Three core ideas

| | How |
| --- | --- |
| **Step-by-step visual explanations** | Every derivation, paper and piece of code is explained in the browser one step and one picture at a time, like a teacher drawing on a whiteboard while talking. Select any sentence you don't get and ask about it |
| **Understanding gate** | You can ask questions or simply ask to be taught, but in the end you retell it in your own words. A step only counts as "understood" after your retelling passes and you confirm it yourself. The AI does not write code for theory you haven't understood |
| **Works with existing projects** | Half-finished projects are welcome: a read-only scan that never moves or changes your files, then it helps you catch up on what has already been done |

> The tool's interface and explanations are in Chinese.

## What it looks like

**Import a paper and get a learning route.** At the start it lays out 4 to 8 steps that follow the paper's structure; steps you've asked about or retold are ticked automatically. Formulas cite the page in the original paper, and each answer ends with "you could ask next".

![Learning route and formula explanation](docs/images/learning-route.png)

**One step, one picture, drawn as it explains.** Anything with an order is split into pages you flip through; each page adds one change, with its explanation written right next to it. On the last page the whole picture comes together.

*Flipping step by step*

![The picture, step by step](docs/images/step.png)

*The last page*

![The whole picture connected](docs/images/answer.png)

**The paper and the code sit right beside it.** The right sidebar shows the paper PDF, as well as your project's code and notes, so you can learn side by side.

*The paper*

![Paper PDF sidebar](docs/images/paper-sidebar.png)

*A code file*

![Code sidebar](docs/images/code-sidebar.png)

**Two modes: fast and deep (with Codex).** Use "fast" for follow-ups and rephrasings; use "deep" for hard derivations, where it thinks longer and searches the web live.

**Walking away doesn't cut it off, and deletions can be undone.** Switch away or close the page mid-answer and it still finishes; deleted learning projects go to a trash first and are only cleared after 30 days.

![Fast and deep](docs/images/fast-deep.png)

**The retell gate.** Explain it in your own words; the AI draws your understanding, compares it with the correct version, and marks what you got wrong or left out. The step only counts as "understood" after it passes and you confirm it.

> Screenshots are from [vibe-learning-research (a fork of vibe-learning)](https://github.com/WangZH18/vibe-learning-research); the example content is a published paper.

## The full research workflow

```
0 Set up / onboard → 1 Literature search → 2 Close reading → 3 Theory doc → 4 Code → 5 Experiments & sensitivity → 6 Write the paper
                     ≤3 papers per topic   claims cite pages  numbered steps  only "understood" parts  find the theory's limits   every claim sourced
```

Every stage has an **output** produced in Claude Code / Codex, a **visual explanation** viewed in vibe-learning, and a **gate** before the next stage. You can go back to an earlier stage; anything changed is marked "to be confirmed" and needs to be retold again.

## Install

Requires Node.js 18+ and Codex or Claude Code (either one is enough). Works on Windows and Mac.

1. **Install vibe-learning-research first** (the step-by-step pictures and the retelling live there): follow [its README](https://github.com/WangZH18/vibe-learning-research/blob/main/README.en.md#install). If you use Codex, add `-Backend codex` to its install command; see its "[Using Codex / Claude Code](https://github.com/WangZH18/vibe-learning-research/blob/main/README.en.md#using-codex--claude-code)" section. On Windows, it's ready when double-clicking "Vibe Learning" opens the home page.
2. **Then install research-lockstep**: put this repository into your skills folder, keeping the folder name `research-lockstep`.
   - Codex: `~/.agents/skills/research-lockstep` (on Windows `C:\Users\<you>\.agents\skills\research-lockstep`)
   - Claude Code: `~/.claude/skills/research-lockstep`

   ```bash
   git clone https://github.com/WangZH18/research-lockstep.git ~/.agents/skills/research-lockstep
   ```

   Without git, click the green **Code → Download ZIP** on this page, unzip it, rename `research-lockstep-main` to `research-lockstep` and put it there.
3. **Start**: open a new Codex or Claude Code conversation and say "use research-lockstep to start a research project" (or type `$research-lockstep`; `/research-lockstep` in Claude Code), or, inside a half-finished project folder, "use research-lockstep to onboard my project". It finds the installed vibe-learning and where learning records are kept by itself.
4. **Update**: run `git pull` in the `research-lockstep` folder, or download the ZIP again and overwrite. For updating vibe-learning, see its own README (on Windows, double-click "更新 Vibe Learning").

A one-click installer for both is in progress.

## Try the example first

You can see how it works before putting it in the skills folder:

```bash
git clone https://github.com/WangZH18/research-lockstep.git
cd research-lockstep
npm test                                                     # run the tests

# Try onboarding with the bundled example (high-school physics: which launch angle throws farthest)
node scripts/onboard.mjs scan examples/throw-angle-halfway   # read-only scan: see what it recognises
```

## Privacy and data

- **Your research files stay in your own project folder.** Onboarding an existing project is a read-only scan; after you confirm, it only creates two files, `research.json` (progress) and `understanding.md` (understanding tracker), and never moves or changes your existing files.
- **Learning records** (each step's explanation, follow-ups, retellings) are stored in vibe-learning's data folder, only on your computer: on Windows, the folder you chose when installing vibe-learning; on Mac, `~/.vibe-learning/`. Run `node scripts/vl.mjs home <project folder>` to see where.
- Questions use your own Claude Code or Codex login and quota. The two tools themselves send your content nowhere else; while explaining, the AI searches the web as usual.

## Common commands

| Command | What it does |
| --- | --- |
| `node scripts/init.mjs <dir> --name <name> --idea "<direction>" --vl-home <learning-data dir>` | Create a project skeleton |
| `node scripts/onboard.mjs scan <dir>` | Onboard an existing project: read-only scan, prints a checklist |
| `node scripts/onboard.mjs write <dir>` | After you confirm, creates only `research.json` and `understanding.md` |
| `node scripts/gate.mjs status <dir>` | Show understanding progress for each stage |
| `node scripts/gate.mjs check <dir> <section>` | Gate check before writing code |
| `node scripts/vl.mjs open <dir> <stage>` | Open the visual learning project for that stage |

## Repository layout

```
SKILL.md        skill entry point (shared by Claude Code and Codex)
stages/         rules for the seven stages
templates/      project templates: understanding tracker, literature table, reading notes
scripts/        init / onboard / gate / vl, Node built-in modules only
examples/       public example project
docs/           design notes, prior-art survey, development plan
```

## Status

Early development. Done: skill entry and rules for all seven stages, the understanding gate, project creation and onboarding scripts, the vibe-learning bridge script, an example project and tests. In progress: one-click install and real-project trials of each stage. See the [development plan](docs/plan.md).

## Docs (in Chinese)

- [Design notes](docs/design.md)
- [Prior-art survey](docs/prior-art.md)
- [Development plan](docs/plan.md)

## License

[MIT](LICENSE). The visual part comes from vibe-learning; see the LICENSE and FORK.md in the original repository and in the fork for its copyright and license notices.
