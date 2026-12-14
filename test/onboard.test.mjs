import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { theoryUnits } from '../scripts/onboard.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const onboard = path.join(here, '..', 'scripts', 'onboard.mjs');
const gate = path.join(here, '..', 'scripts', 'gate.mjs');
const example = path.join(here, '..', 'examples', 'throw-angle-halfway');
const run = (script, ...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

function copyExample() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rl-onboard-'));
  fs.cpSync(example, dir, { recursive: true });
  return dir;
}
function snapshot(dir) {
  const out = {};
  const walk = (rel) => {
    for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
      const r = path.join(rel, e.name);
      if (e.isDirectory()) walk(r);
      else out[r] = crypto.createHash('sha1').update(fs.readFileSync(path.join(dir, r))).digest('hex');
    }
  };
  walk('');
  return out;
}

test('scan 只读，不写任何文件', () => {
  const dir = copyExample();
  const before = snapshot(dir);
  const r = run(onboard, 'scan', dir);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /notes\/derivation\.md/);
  assert.deepEqual(snapshot(dir), before);
});

test('scan 把示例项目的文件归到正确阶段', () => {
  const r = JSON.parse(run(onboard, 'scan', copyExample(), '--json').stdout);
  assert.deepEqual(r.byStage[1], ['papers/links.md']);
  assert.deepEqual(r.byStage[2], ['notes/reading-notes.md']);
  assert.deepEqual(r.byStage[3], ['notes/derivation.md']);
  assert.deepEqual(r.byStage[4], ['code/throw.py']);
  assert.deepEqual(r.byStage[5], ['results/run-2026-12-01.txt']);
  assert.deepEqual(r.byStage[6], []);
  assert.equal(r.paths.theory, 'notes/derivation.md');
});

test('write 只新建两个文件，原文件不变，讲解单元全部未学', () => {
  const dir = copyExample();
  const before = snapshot(dir);
  const r = run(onboard, 'write', dir);
  assert.equal(r.status, 0, r.stderr);
  const after = snapshot(dir);
  for (const [f, h] of Object.entries(before)) assert.equal(after[f], h, f);
  assert.deepEqual(Object.keys(after).filter((f) => !(f in before)).sort(), ['research.json', 'understanding.md']);
  const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'research.json'), 'utf8'));
  assert.equal(cfg.mode, 'onboard');
  assert.equal(cfg.paths.theory, 'notes/derivation.md');
  assert.equal(cfg.paths.src, 'code');
  const u = fs.readFileSync(path.join(dir, 'understanding.md'), 'utf8');
  for (const id of ['T1.1', 'T1.2', 'T2.1', 'T2.2']) assert.match(u, new RegExp(`\\| ${id.replace('.', '\\.')} \\|[^\\n]*\\| 未学 \\|`));
  // 接入后闸门立即生效：没学过的小节不能写代码
  assert.equal(run(gate, 'check', dir, '2').status, 1);
});

test('已有 research.json 或 understanding.md 时拒绝写入', () => {
  const dir = copyExample();
  fs.writeFileSync(path.join(dir, 'understanding.md'), '我自己的笔记\n');
  const r = run(onboard, 'write', dir);
  assert.equal(r.status, 1);
  assert.equal(fs.readFileSync(path.join(dir, 'understanding.md'), 'utf8'), '我自己的笔记\n');
  assert.equal(fs.existsSync(path.join(dir, 'research.json')), false);
});

test('理论单元：只取叶子小节；没有编号时按顺序编号', () => {
  assert.deepEqual(theoryUnits('# 标题\n## 1 设定\n### 1.1 梯度\n### 1.2 迭代\n## 2 小结\n').map((u) => u.id), ['T1.1', 'T1.2', 'T2']);
  assert.deepEqual(theoryUnits('# 推导\n## 损失函数\n## 梯度\n').map((u) => u.id), ['T1', 'T2']);
});
