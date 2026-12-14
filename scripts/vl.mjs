#!/usr/bin/env node
// 对接 vibe-learning：两边只通过文件交流（见 docs/design.md「架构」）。
// 只用 Node 自带模块，Claude Code 和 Codex 都能直接运行。
//
//   node vl.mjs home    [项目目录]                 显示 vibe-learning 数据目录
//   node vl.mjs open    <项目目录> <阶段> [选项]    为该阶段建好或更新学习项目（写 topic.json），给出页面地址
//   node vl.mjs retells <项目目录> <阶段> [--json]  列出该阶段学习项目里的复述记录，供判定闸门
//
// open 的选项：
//   --title <文字>        学习项目标题（默认：项目名 · 阶段名）
//   --scope <文字>        这次想弄懂什么，一句话
//   --brief <文件>        底稿（Markdown 文件）；不给就由 research.json 和 understanding.md 生成
//   --starters <文件>     起步问题，一行一个；不给就取本阶段还没「懂了」的讲解单元
//   --launch              顺便启动 vibe-learning 并在浏览器打开（需要知道它装在哪，见下）
//
// vibe-learning 程序目录：环境变量 VIBE_LEARNING_APP → research.json 的 vibeLearning.app
//   → 装好的 vibe-learning skill 里的 app-dir.txt（~/.agents/skills/vibe-learning/ 或 ~/.claude/skills/vibe-learning/，
//     安装时写的）→ Mac 上 ~/.claude/skills/vibe-learning 本身就是程序。
// 数据目录按顺序找：环境变量 VIBE_LEARNING_HOME → research.json 的 vibeLearning.home
//   → 程序目录的 data-home.txt（vibe-learning 安装时写的）
//   → 非 Windows 上用 vibe-learning 原版的默认 ~/.vibe-learning。Windows 上不猜，找不到就报错，避免写进 C 盘。
//
// 退出码：0 成功，1 没找到（学习项目或复述），2 用法、配置或文件错误。

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// 与 vibe-learning 的 render.mjs、schema.md 保持一致；升级后先改这里
export const TOPIC_SCHEMA = 2;
export const SLUG = /^[a-z0-9][a-z0-9-]*$/;
const PORT = Number(process.env.VIBE_LEARNING_PORT || process.env.VISUAL_LEARNING_PORT) || 4178;

export const STAGES = {
  0: { name: '项目总览', letters: [] },
  1: { name: '文献检索', letters: ['L'] },
  2: { name: '精读建库', letters: ['L'] },
  3: { name: '理论文档', letters: ['T'] },
  4: { name: '代码实现', letters: ['C'] },
  5: { name: '实验与敏感性分析', letters: ['E'] },
  6: { name: '写论文', letters: ['P'] },
};

const DEFAULT_LEARNER = '刚学做科研的学生。讲真概念、真术语，每个术语紧跟一句大白话；一页图只讲一个变化；他会在复述页用自己的话讲一遍，请指出偏差，不要替他下「懂了」的结论。';

class UsageError extends Error {}
const die = (msg) => { throw new UsageError(msg); };

// ---------- 读写 ----------
function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

function writeJson(file, v) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(v, null, 2) + '\n');
  fs.renameSync(tmp, file);
}

export function loadResearch(dir) {
  const file = path.join(dir, 'research.json');
  if (!fs.existsSync(file)) die(`找不到 ${file}。先用阶段 0 建项目或接入项目。`);
  const cfg = readJson(file);
  if (!cfg || typeof cfg !== 'object') die(`${file} 不是有效的 JSON。`);
  cfg.vibeLearning ??= {};
  cfg.vibeLearning.projects ??= {};
  return { file, cfg };
}

const expand = (p) => p.replace(/^~(?=[\\/]|$)/, os.homedir());

// vibe-learning 程序目录；找不到返回 ''。userHome 可注入，方便测试
export function resolveApp(cfg, env = process.env, userHome = os.homedir()) {
  const given = env.VIBE_LEARNING_APP || cfg?.vibeLearning?.app;
  if (given) return path.resolve(expand(given));
  for (const tool of ['.agents', '.claude']) {
    const skill = path.join(userHome, tool, 'skills', 'vibe-learning');
    const line = firstLine(path.join(skill, 'app-dir.txt'));
    if (line && path.isAbsolute(line) && fs.existsSync(path.join(line, 'serve.mjs'))) return line;
    if (fs.existsSync(path.join(skill, 'serve.mjs'))) return skill;
  }
  return '';
}

function firstLine(file) {
  try { return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).map((x) => x.trim()).find(Boolean) || ''; } catch { return ''; }
}

// 数据目录。platform、userHome 可注入，方便测试
export function resolveHome(cfg, env = process.env, platform = process.platform, userHome = os.homedir()) {
  const fromEnv = env.VIBE_LEARNING_HOME || env.VISUAL_LEARNING_HOME;
  if (fromEnv) return { home: path.resolve(expand(fromEnv)), from: '环境变量 VIBE_LEARNING_HOME' };
  const fromCfg = cfg?.vibeLearning?.home;
  if (fromCfg) return { home: path.resolve(expand(fromCfg)), from: 'research.json 的 vibeLearning.home' };
  const app = resolveApp(cfg, env, userHome);
  const fromApp = app && firstLine(path.join(app, 'data-home.txt'));
  if (fromApp && path.isAbsolute(fromApp)) return { home: fromApp, from: `vibe-learning 安装时选的（${path.join(app, 'data-home.txt')}）` };
  if (platform !== 'win32') return { home: path.join(os.homedir(), '.vibe-learning'), from: 'vibe-learning 默认位置' };
  die('不知道 vibe-learning 的数据目录在哪。先装好 vibe-learning（它会记下数据目录），或设置环境变量 VIBE_LEARNING_HOME，或在 research.json 的 vibeLearning.home 里写上（例如 D:\\VibeLearning\\data）。不要放 C 盘。');
}

function stageKey(stage) {
  const k = String(stage ?? '').replace(/^阶段/, '');
  if (!(k in STAGES)) die(`阶段要写 0 到 6，收到「${stage}」。`);
  return k;
}

// understanding.md 的进度表，格式与 gate.mjs 一致
export function readUnits(dir) {
  const file = path.join(dir, 'understanding.md');
  if (!fs.existsSync(file)) return [];
  let header = null;
  const rows = [];
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (!/^\s*\|/.test(line)) continue;
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (!header) { header = cells; continue; }
    if (cells.every((c) => /^:?-+:?$/.test(c) || c === '')) continue;
    rows.push(Object.fromEntries(header.map((h, j) => [h, cells[j] ?? ''])));
  }
  return rows;
}

function stageUnits(dir, k) {
  const letters = STAGES[k].letters;
  return readUnits(dir).filter((r) => letters.includes((r['编号'] || '')[0]));
}

function newSlug(home, k) {
  let slug;
  do slug = `rl${k}-` + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  while (fs.existsSync(path.join(home, slug)));
  return slug;
}

// ---------- 兼容检查 ----------
// vibe-learning 的数据格式不是正式接口；对不上时提醒，不硬改学习者的数据
export function checkTopic(topic) {
  const warn = [];
  if (!topic || typeof topic !== 'object') return ['topic.json 读不出来'];
  if (topic.schema !== TOPIC_SCHEMA) warn.push(`topic.json 的 schema 是 ${topic.schema}，本脚本按 ${TOPIC_SCHEMA} 写的；vibe-learning 可能升级过，先核对它的 schema.md`);
  for (const f of ['slug', 'title', 'sources', 'brief', 'starters']) if (!(f in topic)) warn.push(`topic.json 缺少字段 ${f}`);
  return warn;
}

// ---------- 学习项目内容 ----------
function defaultBrief(dir, cfg, k) {
  const lines = [`# ${cfg.name || path.basename(path.resolve(dir))} · 阶段 ${k} ${STAGES[k].name}`, ''];
  if (cfg.idea) lines.push(`研究方向 / 创新点：${cfg.idea}`, '');
  lines.push(`科研项目文件夹：${path.resolve(dir)}（只读）。各类文件的位置见其中的 research.json 的 paths。`, '');
  const units = stageUnits(dir, k);
  if (units.length) {
    lines.push('本阶段的讲解单元（状态以 understanding.md 为准）：', '');
    for (const u of units) lines.push(`- ${u['编号']} ${u['讲解单元']}${u['位置'] ? `（${u['位置']}）` : ''}：${u['状态'] || '未学'}`);
    lines.push('');
  }
  lines.push('讲法：一步一图，每页只讲一个变化，公式和图对照。学习者复述时，对照原文指出遗漏和偏差，不要直接说「懂了」：是否懂了由他本人确认。');
  return lines.join('\n');
}

function defaultStarters(dir, k) {
  const todo = stageUnits(dir, k).filter((u) => u['状态'] !== '懂了');
  if (todo.length) return todo.slice(0, 4).map((u) => `讲讲 ${u['编号']}：${u['讲解单元']}`);
  if (k === '0') return ['这个科研项目要做什么、分几个阶段？', '每个阶段我要做到什么程度才算过关？'];
  return [`阶段 ${k}「${STAGES[k].name}」要做什么？`];
}

function sources(dir, cfg) {
  const root = path.resolve(dir);
  const list = [{ path: root, note: '科研项目文件夹：理论文档、代码、文献笔记都在这里。只读。' }];
  // 接入的已有项目，文件可能不在项目文件夹里
  for (const [key, p] of Object.entries(cfg.paths ?? {})) {
    for (const one of [].concat(p)) {
      if (typeof one !== 'string' || !one) continue;
      const abs = path.resolve(root, expand(one));
      const rel = path.relative(root, abs);
      if (rel.startsWith('..') || path.isAbsolute(rel)) list.push({ path: abs, note: `research.json 的 paths.${key}` });
    }
  }
  return list;
}

function readOpt(file, what) {
  try { return fs.readFileSync(file, 'utf8'); } catch { die(`读不到${what}文件 ${file}`); }
}

// ---------- 命令 ----------
export function cmdHome(dir, env = process.env) {
  let cfg = null;
  if (dir && fs.existsSync(path.join(dir, 'research.json'))) cfg = loadResearch(dir).cfg;
  const { home, from } = resolveHome(cfg, env);
  return { home, from, exists: fs.existsSync(home) };
}

export function cmdOpen(dir, stage, opts = {}, env = process.env) {
  const k = stageKey(stage);
  const { file: rfile, cfg } = loadResearch(dir);
  const { home } = resolveHome(cfg, env);
  let slug = cfg.vibeLearning.projects[k];
  if (slug && !SLUG.test(slug)) die(`research.json 里阶段 ${k} 的学习项目名「${slug}」不合 vibe-learning 的格式。`);
  const tfile = slug ? path.join(home, slug, 'topic.json') : null;
  const old = tfile && fs.existsSync(tfile) ? readJson(tfile) : null;
  const warnings = old ? checkTopic(old) : [];
  if (slug && !old) warnings.push(`research.json 记着阶段 ${k} 的学习项目 ${slug}，但数据目录里没有，重新建一个同名的`);
  if (!slug) slug = newSlug(home, k);

  const brief = opts.brief != null ? readOpt(opts.brief, '底稿') : defaultBrief(dir, cfg, k);
  const starters = opts.starters != null
    ? readOpt(opts.starters, '起步问题').split(/\r?\n/).map((s) => s.trim()).filter(Boolean)
    : defaultStarters(dir, k);
  const profile = readJson(path.join(home, 'profile.json'));
  const topic = {
    // 保留 vibe-learning 和学习者写的其他字段
    ...(old ?? {}),
    schema: old?.schema ?? TOPIC_SCHEMA,
    slug,
    title: opts.title ?? old?.title ?? `${cfg.name || path.basename(path.resolve(dir))} · ${STAGES[k].name}`,
    scope: opts.scope ?? old?.scope ?? `弄懂阶段 ${k}「${STAGES[k].name}」的每一步`,
    learner: old?.learner ?? (typeof profile?.learner === 'string' && profile.learner.trim() ? profile.learner.trim() : DEFAULT_LEARNER),
    sources: sources(dir, cfg),
    brief,
    starters,
    createdAt: old?.createdAt ?? new Date().toISOString(),
  };
  // 写了 preparing，vibe-learning 会在后台开题，覆盖标题和底稿
  delete topic.preparing;
  writeJson(path.join(home, slug, 'topic.json'), topic);
  fs.mkdirSync(path.join(home, slug, 'files'), { recursive: true });

  if (cfg.vibeLearning.projects[k] !== slug) {
    cfg.vibeLearning.projects[k] = slug;
    writeJson(rfile, cfg);
  }
  return { slug, home, created: !old, url: `http://127.0.0.1:${PORT}/${slug}/`, warnings, app: resolveApp(cfg, env) };
}

const blockText = (blocks) => (Array.isArray(blocks) ? blocks : [])
  .map((b) => (b?.t === 'text' ? b.md : b?.t === 'view' ? `[图：${b.title || b.kind || ''}${b.alt ? ' — ' + b.alt : ''}]` : ''))
  .filter(Boolean).join('\n\n');

export function cmdRetells(dir, stage, env = process.env) {
  const k = stageKey(stage);
  const { cfg } = loadResearch(dir);
  const { home } = resolveHome(cfg, env);
  const slug = cfg.vibeLearning.projects[k];
  if (!slug) return { slug: null, retells: [], warnings: [`阶段 ${k} 还没有学习项目，先运行 open。`] };
  const qadir = path.join(home, slug, 'data', 'qa');
  const warnings = checkTopic(readJson(path.join(home, slug, 'topic.json')));
  const all = {};
  if (fs.existsSync(qadir)) {
    for (const f of fs.readdirSync(qadir)) {
      if (!f.endsWith('.json')) continue;
      const qa = readJson(path.join(qadir, f));
      if (!qa?.id) { warnings.push(`问答 ${f} 读不出来或没有 id，跳过`); continue; }
      all[qa.id] = qa;
    }
  }
  const threads = {};
  for (const qa of Object.values(all)) if (qa.thread) (threads[qa.thread] ??= []).push(qa);
  const retells = [];
  for (const [thread, list] of Object.entries(threads)) {
    list.sort((a, b) => String(a.at).localeCompare(String(b.at)));
    const first = list[0];
    if (!first.retell) continue;
    const orig = all[first.retell.qa];
    retells.push({
      ref: `${slug}/${first.id}`, // 写进 understanding.md 的「复述记录」
      thread,
      at: first.at,
      about: { qa: first.retell.qa, q: orig?.q ?? '', answer: orig ? blockText(orig.blocks) : '' },
      turns: list.map((qa) => ({
        id: qa.id, at: qa.at, q: qa.q ?? '', answer: blockText(qa.blocks),
        drawn: (qa.blocks ?? []).some((b) => b?.kind === 'draw'),
        interrupted: !!qa.interrupted,
      })),
    });
  }
  retells.sort((a, b) => String(a.at).localeCompare(String(b.at)));
  return { slug, home, retells, warnings };
}

// 启动 vibe-learning（它自己会起服务、开浏览器）
function launch(app, slug) {
  const serve = path.join(path.resolve(expand(app)), 'serve.mjs');
  if (!fs.existsSync(serve)) return `没找到 ${serve}，请手动启动 vibe-learning。`;
  spawn(process.execPath, [serve, slug], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  return '';
}

// ---------- 命令行 ----------
function parseArgs(argv) {
  const pos = [];
  const opts = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--json' || a === '--launch') opts[a.slice(2)] = true;
    else if (a.startsWith('--')) {
      if (i + 1 >= argv.length) die(`${a} 后面缺少值`);
      opts[a.slice(2)] = argv[++i];
    } else pos.push(a);
  }
  return { pos, opts };
}

function main(argv) {
  const { pos: [cmd, dir = '.', stage], opts } = parseArgs(argv);
  if (cmd === 'home') {
    const r = cmdHome(dir);
    if (opts.json) return console.log(JSON.stringify(r, null, 2));
    console.log(`${r.home}（来自${r.from}）${r.exists ? '' : '，目录还不存在'}`);
  } else if (cmd === 'open') {
    if (stage == null) die('用法：node vl.mjs open <项目目录> <阶段>');
    const r = cmdOpen(dir, stage, opts);
    for (const w of r.warnings) console.warn('注意：' + w);
    let note = '';
    if (opts.launch) note = r.app ? launch(r.app, r.slug) : '不知道 vibe-learning 装在哪：先装好 vibe-learning（安装时会登记 skill、记下位置），或设置环境变量 VIBE_LEARNING_APP，或写进 research.json 的 vibeLearning.app。';
    if (opts.json) return console.log(JSON.stringify({ ...r, note }, null, 2));
    console.log(`${r.created ? '建好' : '更新'}了阶段 ${stageKey(stage)} 的学习项目 ${r.slug}：${path.join(r.home, r.slug)}`);
    console.log(`页面：${r.url}（vibe-learning 没开的话，在它的目录里运行 node serve.mjs ${r.slug}）`);
    if (note) console.warn(note);
  } else if (cmd === 'retells') {
    if (stage == null) die('用法：node vl.mjs retells <项目目录> <阶段>');
    const r = cmdRetells(dir, stage);
    for (const w of r.warnings) console.warn('注意：' + w);
    if (opts.json) return console.log(JSON.stringify(r, null, 2));
    if (!r.retells.length) { console.log('还没有复述记录。'); process.exitCode = 1; return; }
    for (const t of r.retells) {
      console.log(`== 复述 ${t.ref}  ${t.at}`);
      console.log(`复述的是：${t.about.q || t.about.qa}`);
      for (const turn of t.turns) {
        console.log(`-- 学习者：${turn.q}`);
        if (turn.answer) console.log(`-- AI：${turn.answer}`);
        if (turn.drawn) console.log('   （AI 画了对比图，去页面上看）');
        if (turn.interrupted) console.log('   （这次回答中途断了）');
      }
      console.log('');
    }
  } else die('用法：node vl.mjs home|open|retells <项目目录> [阶段]');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); } catch (e) {
    if (e instanceof UsageError) { console.error(e.message); process.exit(2); }
    throw e;
  }
}
