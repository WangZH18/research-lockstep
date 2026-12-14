#!/usr/bin/env node
// 阶段 0 接入模式：只读扫描一个已经做了一部分的科研项目，列出已有文件属于哪个阶段，
// 并把已有的理论文档按小节拆成讲解单元。默认只打印报告，不写任何文件。
//
//   node onboard.mjs scan  <项目目录> [--json]   只读扫描，打印对照清单（给学习者确认）
//   node onboard.mjs write <项目目录> [--theory <文件>]
//        学习者确认后执行：只新建 research.json 和 understanding.md；
//        两个文件任何一个已存在就拒绝，绝不改动、移动、删除项目里原有的文件。
//
// 退出码：0 成功，1 拒绝写入，2 用法或文件错误。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES = path.join(HERE, '..', 'templates');
const SKIP_DIRS = new Set(['.git', 'node_modules', '__pycache__', '.venv', 'venv', '.idea', '.vscode', '.ipynb_checkpoints']);
const OWN_FILES = new Set(['research.json', 'understanding.md']);
const MAX_FILES = 5000;

// 阶段：1 文献、2 精读笔记、3 理论、4 代码、5 实验、6 论文
const STAGE_NAMES = { 1: '文献', 2: '精读笔记', 3: '理论文档', 4: '代码', 5: '实验结果', 6: '论文' };
const PATH_KEYS = { 1: 'references', 2: 'literature', 3: 'theory', 4: 'src', 5: 'experiments', 6: 'paper' };
const CODE_EXT = new Set(['.py', '.ipynb', '.m', '.jl', '.r', '.cpp', '.cc', '.c', '.h', '.hpp', '.js', '.mjs', '.ts', '.rs', '.go', '.java', '.f90']);
const DATA_EXT = new Set(['.csv', '.tsv', '.npy', '.npz', '.mat', '.h5', '.hdf5', '.pkl', '.log', '.png', '.jpg', '.jpeg', '.svg', '.pdf', '.txt', '.json']);

const has = (s, words) => words.some((w) => s.includes(w));

function classify(rel) {
  const lower = rel.toLowerCase().replaceAll('\\', '/');
  const ext = path.extname(lower);
  const parts = lower.split('/');
  const segs = parts.slice(0, -1);
  const dirs = segs.join('/');
  const name = parts.at(-1);
  const inDir = (words) => segs.some((d) => words.includes(d));
  if (ext === '.tex' || (inDir(['paper', 'manuscript', 'draft', 'writing', '论文']) && ext !== '.pdf')) return 6;
  if (inDir(['papers', 'references', 'refs', 'literature', 'bib', '文献', '参考文献']) && (ext === '.pdf' || ext === '.md' || ext === '.txt' || ext === '.bib')) {
    return has(name, ['note', '笔记', 'summary', '综述']) ? 2 : 1;
  }
  if (has(dirs, ['result', 'experiment', 'runs', 'output', 'figure', 'logs', '实验', '结果']) && (DATA_EXT.has(ext) || ext === '.md')) return 5;
  if (CODE_EXT.has(ext)) return 4;
  if (ext === '.pdf' || ext === '.bib') return 1;
  if (ext === '.md' || ext === '.txt' || ext === '.docx') {
    if (has(name, ['theory', 'derivation', 'proof', 'model', 'math', '推导', '理论', '证明', '模型', '公式'])) return 3;
    if (has(name, ['link', 'reference', 'paper', 'bib', '文献', '参考'])) return 1;
    if (has(name, ['note', 'reading', 'summary', 'review', '笔记', '综述', '阅读'])) return 2;
    if (has(dirs, ['note', '笔记'])) return 2;
  }
  return 0;
}

function walk(root) {
  const out = [];
  const stack = [''];
  while (stack.length && out.length < MAX_FILES) {
    const rel = stack.pop();
    let entries;
    try { entries = fs.readdirSync(path.join(root, rel), { withFileTypes: true }); } catch { continue; }
    for (const e of entries) {
      const r = rel ? path.join(rel, e.name) : e.name;
      if (e.isDirectory()) {
        if (!SKIP_DIRS.has(e.name) && !e.name.startsWith('.')) stack.push(r);
      } else if (e.isFile() && !(rel === '' && OWN_FILES.has(e.name)) && !e.name.startsWith('.')) {
        out.push(r);
      }
    }
  }
  return out.sort();
}

// 一组文件的共同上级目录（相对路径，统一用 /）
function commonDir(files) {
  if (!files.length) return null;
  const split = files.map((f) => f.split(/[\\/]/).slice(0, -1));
  const first = split[0];
  let n = first.length;
  for (const s of split) {
    let i = 0;
    while (i < n && s[i] === first[i]) i++;
    n = i;
  }
  return first.slice(0, n).join('/') || '.';
}

// 从理论文档的标题里拆出讲解单元。优先用带编号的标题（如「2.1 误差的递推」），
// 有子节时只取子节（叶子），没有编号就按出现顺序编号。
export function theoryUnits(text) {
  const heads = [];
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^(#{1,6})\s+(.*\S)\s*$/);
    if (!m) continue;
    const num = m[2].match(/^(\d+(?:\.\d+)*)[.、:：\s]\s*(.*)$/);
    heads.push({ level: m[1].length, num: num ? num[1] : null, title: num ? num[2] || m[2] : m[2] });
  }
  const numbered = heads.filter((h) => h.num);
  if (numbered.length) {
    return numbered
      .filter((h) => !numbered.some((o) => o !== h && o.num.startsWith(h.num + '.')))
      .map((h) => ({ id: 'T' + h.num, title: h.title }));
  }
  const body = heads.filter((h) => h.level > 1);
  return (body.length ? body : heads).map((h, i) => ({ id: 'T' + (i + 1), title: h.title }));
}

export function scan(root) {
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) throw new Error(`不是一个文件夹：${root}`);
  const files = walk(root);
  const byStage = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const f of files) byStage[classify(f)].push(f.replaceAll('\\', '/'));
  const paths = {};
  for (const s of [1, 2, 4, 5, 6]) paths[PATH_KEYS[s]] = commonDir(byStage[s]);
  // 理论文档：取第一个（多个时由学习者确认用哪个）
  paths.theory = byStage[3][0] ?? null;
  const stages = { 0: 'done' };
  for (const s of [1, 2, 3, 4, 5, 6]) stages[s] = byStage[s].length ? 'partial' : 'todo';
  let units = [];
  if (paths.theory) units = theoryUnits(fs.readFileSync(path.join(root, paths.theory), 'utf8'));
  return { root: path.resolve(root), files: files.length, byStage, paths, stages, units, existing: [...OWN_FILES].filter((f) => fs.existsSync(path.join(root, f))) };
}

function report(r) {
  const lines = [`# 接入扫描报告`, '', `项目：${r.root}`, `共 ${r.files} 个文件。以下是建议的对照，原文件都留在原位。`, ''];
  for (const s of [1, 2, 3, 4, 5, 6]) {
    lines.push(`## 阶段 ${s}：${STAGE_NAMES[s]}（${r.byStage[s].length ? '已有部分' : '还没有'}）`);
    for (const f of r.byStage[s]) lines.push(`- ${f}`);
    lines.push('');
  }
  if (r.byStage[0].length) {
    lines.push('## 没认出来的文件（请学习者说明属于哪个阶段，或忽略）');
    for (const f of r.byStage[0]) lines.push(`- ${f}`);
    lines.push('');
  }
  lines.push('## 建议写入 research.json 的位置');
  for (const [k, v] of Object.entries(r.paths)) lines.push(`- ${k}：${v ?? '（暂无，用模板默认位置）'}`);
  lines.push('');
  if (r.byStage[3].length > 1) lines.push(`理论文档找到 ${r.byStage[3].length} 个，默认用第一个；要换用 write 的 --theory 参数。`, '');
  lines.push(`## 理论文档拆出的讲解单元（共 ${r.units.length} 个，全部从「未学」开始）`);
  for (const u of r.units) lines.push(`- ${u.id}  ${u.title}`);
  if (r.existing.length) lines.push('', `注意：项目里已经有 ${r.existing.join('、')}，write 会拒绝覆盖。`);
  return lines.join('\n');
}

function write(root, theoryOverride) {
  const r = scan(root);
  if (r.existing.length) {
    console.log(`拒绝写入：项目里已经有 ${r.existing.join('、')}。接入模式不会覆盖已有文件。`);
    process.exit(1);
  }
  if (theoryOverride) {
    const rel = path.relative(r.root, path.resolve(theoryOverride)).replaceAll('\\', '/');
    if (rel.startsWith('..') || !fs.existsSync(path.join(r.root, rel))) throw new Error(`理论文档不在项目里：${theoryOverride}`);
    r.paths.theory = rel;
    r.units = theoryUnits(fs.readFileSync(path.join(r.root, rel), 'utf8'));
  }
  const cfg = JSON.parse(fs.readFileSync(path.join(TEMPLATES, 'research.json'), 'utf8'));
  cfg.name = path.basename(r.root);
  cfg.mode = 'onboard';
  cfg.stage = 0;
  cfg.stages = r.stages;
  for (const [k, v] of Object.entries(r.paths)) if (v) cfg.paths[k] = v;
  const rows = r.units.map((u) => `| ${u.id} | ${u.title.replaceAll('|', '\\|')} | ${r.paths.theory} | 未学 | | | | 接入时从已有文档拆出 |`);
  const understanding = fs.readFileSync(path.join(TEMPLATES, 'understanding.md'), 'utf8').replace(/\s*$/, '\n') + rows.join('\n') + (rows.length ? '\n' : '');
  // wx：文件已存在就失败，防止并发情况下覆盖
  fs.writeFileSync(path.join(r.root, 'research.json'), JSON.stringify(cfg, null, 2) + '\n', { flag: 'wx' });
  fs.writeFileSync(path.join(r.root, 'understanding.md'), understanding, { flag: 'wx' });
  console.log(`已新建 research.json 和 understanding.md（${r.units.length} 个讲解单元，全部「未学」）。原有文件没有改动。`);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const [cmd, dir = '.'] = args;
  try {
    if (cmd === 'scan') {
      const r = scan(dir);
      console.log(args.includes('--json') ? JSON.stringify(r, null, 2) : report(r));
    } else if (cmd === 'write') {
      const i = args.indexOf('--theory');
      write(dir, i >= 0 ? args[i + 1] : null);
    } else {
      console.error('用法：node onboard.mjs scan|write <项目目录> [--json] [--theory <文件>]');
      process.exit(2);
    }
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
}
