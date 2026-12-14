#!/usr/bin/env node
// 阶段 0 新建模式：按模板建一个新的科研项目骨架。
//
//   node init.mjs <项目目录> [--name <项目名>] [--idea <一句话方向>] [--vl-home <学习记录目录>]
//
// 只新建，不覆盖：目录里已经有 research.json 或 understanding.md 就拒绝（已有项目请用 onboard.mjs）。
// 退出码：0 成功，1 拒绝，2 用法或文件错误。

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TEMPLATES = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'templates');
const DIRS = ['references', 'literature', 'theory', 'src', 'experiments', 'paper'];

export function init(dir, { name, idea, vlHome } = {}) {
  const root = path.resolve(dir);
  fs.mkdirSync(root, { recursive: true });
  const clash = ['research.json', 'understanding.md'].filter((f) => fs.existsSync(path.join(root, f)));
  if (clash.length) return { ok: false, message: `拒绝新建：已经有 ${clash.join('、')}。已有项目请用 onboard.mjs 接入。` };
  for (const d of DIRS) fs.mkdirSync(path.join(root, d), { recursive: true });
  const cfg = JSON.parse(fs.readFileSync(path.join(TEMPLATES, 'research.json'), 'utf8'));
  cfg.name = name || path.basename(root);
  cfg.idea = idea || '';
  cfg.mode = 'new';
  if (vlHome) cfg.vibeLearning.home = path.resolve(vlHome);
  const created = [];
  const put = (rel, content) => {
    const file = path.join(root, rel);
    if (fs.existsSync(file)) return; // 不覆盖他已有的同名文件
    fs.writeFileSync(file, content, { flag: 'wx' });
    created.push(rel);
  };
  put('research.json', JSON.stringify(cfg, null, 2) + '\n');
  put('understanding.md', fs.readFileSync(path.join(TEMPLATES, 'understanding.md'), 'utf8'));
  put(path.join('references', 'papers.md'), fs.readFileSync(path.join(TEMPLATES, 'papers.md'), 'utf8'));
  put(path.join('theory', 'theory.md'), `# ${cfg.name}：理论技术文档\n\n（阶段 3 先写提纲，他同意后再写正文。推导按编号步骤写，如 3.2.1。）\n`);
  return { ok: true, message: `已新建项目骨架：${root}\n新文件：${created.join('、')}`, created };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2);
  const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
  const dir = args[0];
  if (!dir || dir.startsWith('--')) {
    console.error('用法：node init.mjs <项目目录> [--name <项目名>] [--idea <一句话方向>] [--vl-home <学习记录目录>]');
    process.exit(2);
  }
  try {
    const r = init(dir, { name: opt('--name'), idea: opt('--idea'), vlHome: opt('--vl-home') });
    console.log(r.message);
    process.exit(r.ok ? 0 : 1);
  } catch (e) {
    console.error(e.message);
    process.exit(2);
  }
}
