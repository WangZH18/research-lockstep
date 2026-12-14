import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const gate = path.join(here, '..', 'scripts', 'gate.mjs');
const template = fs.readFileSync(path.join(here, '..', 'templates', 'understanding.md'), 'utf8');

function project(rows) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rl-'));
  fs.mkdirSync(path.join(dir, 'theory'));
  fs.writeFileSync(path.join(dir, 'theory', 'theory.md'), '# 理论\n');
  fs.writeFileSync(path.join(dir, 'understanding.md'), template + rows.join('\n') + '\n');
  return dir;
}
const run = (...args) => spawnSync(process.execPath, [gate, ...args], { encoding: 'utf8' });

test('一节里有没懂的步骤时闸门不通过', () => {
  const dir = project([
    '| T3.2.1 | a | | 懂了 | | | 2099-01-01T00:00:00Z | |',
    '| T3.2.2 | b | | 有疑问 | | | | |',
  ]);
  const r = run('check', dir, '3.2');
  assert.equal(r.status, 1);
  assert.match(r.stdout, /T3\.2\.2/);
});

test('一节全部懂了时闸门通过', () => {
  const dir = project(['| T3.3.1 | c | | 懂了 | | | 2099-01-01T00:00:00Z | |']);
  assert.equal(run('check', dir, '3.3').status, 0);
});

test('没有登记的小节不通过', () => {
  const dir = project([]);
  assert.equal(run('check', dir, '4').status, 1);
});

test('小节号前缀不会误匹配（3.1 不匹配 3.10）', () => {
  const dir = project(['| T3.10.1 | d | | 有疑问 | | | | |']);
  assert.equal(run('check', dir, '3.1').status, 1);
  assert.match(run('check', dir, '3.1').stdout, /没有 T3\.1 的讲解单元/);
});

test('确认之后理论文档改过，改为待确认', () => {
  const dir = project(['| T3.2.1 | a | | 懂了 | | | 2000-01-01T00:00:00Z | |']);
  run('stale', dir);
  assert.match(fs.readFileSync(path.join(dir, 'understanding.md'), 'utf8'), /\| T3\.2\.1 \| a \| +\| 待确认 \|/);
});
