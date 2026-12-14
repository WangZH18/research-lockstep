import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const script = (n) => path.join(here, '..', 'scripts', n);
const run = (n, ...args) => spawnSync(process.execPath, [script(n), ...args], { encoding: 'utf8' });
// 中文和空格路径：模拟 Windows 上常见的「D:\我的 科研\项目」
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), '科研 项目-'));

test('新建项目骨架，中文与空格路径可用', () => {
  const dir = path.join(tmp(), '稀疏 优化');
  const r = run('init.mjs', dir, '--idea', '一句话方向', '--vl-home', path.join(dir, '..', '学习记录'));
  assert.equal(r.status, 0, r.stderr);
  for (const d of ['references', 'literature', 'theory', 'src', 'experiments', 'paper']) assert.ok(fs.statSync(path.join(dir, d)).isDirectory());
  const cfg = JSON.parse(fs.readFileSync(path.join(dir, 'research.json'), 'utf8'));
  assert.equal(cfg.name, '稀疏 优化');
  assert.equal(cfg.mode, 'new');
  assert.equal(cfg.idea, '一句话方向');
  assert.ok(cfg.vibeLearning.home.endsWith('学习记录'));
  assert.equal(run('gate.mjs', 'status', dir).status, 0);
});

test('已有 research.json 时拒绝新建', () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, 'research.json'), '{}');
  assert.equal(run('init.mjs', dir).status, 1);
  assert.equal(fs.readFileSync(path.join(dir, 'research.json'), 'utf8'), '{}');
});

test('不覆盖已有的同名文件', () => {
  const dir = tmp();
  fs.mkdirSync(path.join(dir, 'theory'));
  fs.writeFileSync(path.join(dir, 'theory', 'theory.md'), '我写的\n');
  assert.equal(run('init.mjs', dir).status, 0);
  assert.equal(fs.readFileSync(path.join(dir, 'theory', 'theory.md'), 'utf8'), '我写的\n');
});

test('接入扫描在中文路径下可用', () => {
  const dir = path.join(tmp(), '已有 项目');
  fs.mkdirSync(path.join(dir, '笔记'), { recursive: true });
  fs.writeFileSync(path.join(dir, '笔记', '理论推导.md'), '# 推导\n## 1.1 第一步\n## 1.2 第二步\n');
  const r = JSON.parse(run('onboard.mjs', 'scan', dir, '--json').stdout);
  assert.deepEqual(r.byStage[3], ['笔记/理论推导.md']);
  assert.deepEqual(r.units.map((u) => u.id), ['T1.1', 'T1.2']);
});
