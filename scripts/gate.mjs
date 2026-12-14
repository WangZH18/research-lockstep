#!/usr/bin/env node
// 理解闸门：读科研项目里的 understanding.md，报告进度，或在写代码前检查某一节是否都已「懂了」。
// 只用 Node 自带模块，Claude Code 和 Codex 都能直接运行。
//
//   node gate.mjs status <项目目录>
//   node gate.mjs check  <项目目录> <小节号>      例：check . 3.2  → 检查所有 T3.2 开头的单元
//   node gate.mjs stale  <项目目录>               把确认之后理论文档又被改过的「懂了」改成「待确认」
//
// 退出码：0 通过，1 闸门未通过，2 用法或文件错误。

import fs from 'node:fs';
import path from 'node:path';

const STATES = ['未学', '在学', '有疑问', '懂了', '待确认'];

function fail(msg, code = 2) {
  console.error(msg);
  process.exit(code);
}

function load(dir) {
  const file = path.join(dir, 'understanding.md');
  if (!fs.existsSync(file)) fail(`找不到 ${file}。先用阶段 0 建项目或接入项目。`);
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);
  const rows = [];
  let header = null;
  lines.forEach((line, i) => {
    if (!/^\s*\|/.test(line)) return;
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (!header) { header = cells; return; }
    if (cells.every((c) => /^:?-+:?$/.test(c) || c === '')) return;
    const row = Object.fromEntries(header.map((h, j) => [h, cells[j] ?? '']));
    rows.push({ ...row, _line: i });
  });
  if (!header) fail(`${file} 里没有进度表。`);
  for (const r of rows) {
    if (r['状态'] && !STATES.includes(r['状态'])) {
      console.warn(`第 ${r._line + 1} 行状态「${r['状态']}」不在 ${STATES.join('、')} 之中，按「未学」处理。`);
    }
  }
  return { file, text, lines, header, rows };
}

function status(dir) {
  const { rows } = load(dir);
  if (!rows.length) { console.log('还没有讲解单元。'); return; }
  const groups = {};
  for (const r of rows) {
    const g = (r['编号'] || '?')[0];
    (groups[g] ??= []).push(r);
  }
  const names = { L: '文献', T: '理论', C: '代码', E: '实验', P: '论文' };
  for (const [g, list] of Object.entries(groups)) {
    const done = list.filter((r) => r['状态'] === '懂了').length;
    console.log(`${names[g] ?? g}：${done}/${list.length} 懂了`);
    for (const r of list) if (r['状态'] !== '懂了') console.log(`  ${r['编号']}  ${r['状态'] || '未学'}  ${r['讲解单元']}`);
  }
}

function check(dir, section) {
  if (!section) fail('用法：node gate.mjs check <项目目录> <小节号>');
  const { rows } = load(dir);
  const id = 'T' + section.replace(/^T/i, '');
  const units = rows.filter((r) => r['编号'] === id || r['编号'].startsWith(id + '.'));
  if (!units.length) {
    console.log(`闸门未通过：understanding.md 里没有 ${id} 的讲解单元。先在阶段 3 把这一节拆步登记并学完。`);
    process.exit(1);
  }
  const todo = units.filter((r) => r['状态'] !== '懂了');
  if (todo.length) {
    console.log(`闸门未通过：${id} 还有 ${todo.length} 步没有标「懂了」。`);
    for (const r of todo) console.log(`  ${r['编号']}  ${r['状态'] || '未学'}  ${r['讲解单元']}`);
    process.exit(1);
  }
  console.log(`闸门通过：${id} 的 ${units.length} 步都已「懂了」，可以实现这一节。`);
}

function stale(dir) {
  const { file, lines, rows } = load(dir);
  let theory = path.join(dir, 'theory', 'theory.md');
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'research.json'), 'utf8'));
    if (cfg?.paths?.theory) theory = path.resolve(dir, cfg.paths.theory);
  } catch { /* 没有 research.json 就用默认位置 */ }
  if (!fs.existsSync(theory)) { console.log('没有理论文档，跳过。'); return; }
  const changed = fs.statSync(theory).mtimeMs;
  let n = 0;
  for (const r of rows) {
    if (r['状态'] !== '懂了' || !r['编号'].startsWith('T')) continue;
    const at = Date.parse(r['确认时间']);
    if (Number.isNaN(at) || changed <= at) continue;
    // 粗略做法：文档整体改过就提示重新确认。按步骤比对内容留给后续版本。
    lines[r._line] = lines[r._line].replace(/\|\s*懂了\s*\|/, '| 待确认 |');
    n++;
  }
  if (n) {
    fs.writeFileSync(file, lines.join('\n'));
    console.log(`理论文档在确认之后改过，${n} 个单元改为「待确认」。`);
  } else console.log('没有需要重新确认的单元。');
}

const [cmd, dir = '.', arg] = process.argv.slice(2);
if (cmd === 'status') status(dir);
else if (cmd === 'check') check(dir, arg);
else if (cmd === 'stale') stale(dir);
else fail('用法：node gate.mjs status|check|stale <项目目录> [小节号]');
