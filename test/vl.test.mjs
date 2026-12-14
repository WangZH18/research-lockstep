import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolveHome, checkTopic } from '../scripts/vl.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const vl = path.join(here, '..', 'scripts', 'vl.mjs');
const templates = path.join(here, '..', 'templates');

// 科研项目和数据目录都放在带中文的临时路径下
function setup(rows = []) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'rl-vl-'));
  const dir = path.join(base, '我的课题');
  const home = path.join(base, '学习记录');
  fs.mkdirSync(dir, { recursive: true });
  const cfg = JSON.parse(fs.readFileSync(path.join(templates, 'research.json'), 'utf8'));
  cfg.name = '热方程差分稳定性';
  cfg.idea = '弄清显式差分什么时候不稳定';
  fs.writeFileSync(path.join(dir, 'research.json'), JSON.stringify(cfg, null, 2));
  fs.writeFileSync(path.join(dir, 'understanding.md'),
    fs.readFileSync(path.join(templates, 'understanding.md'), 'utf8') + rows.join('\n') + '\n');
  return { dir, home };
}
const run = (env, ...args) => spawnSync(process.execPath, [vl, ...args], {
  encoding: 'utf8',
  env: { ...process.env, VIBE_LEARNING_HOME: '', VISUAL_LEARNING_HOME: '', ...env },
});
const research = (dir) => JSON.parse(fs.readFileSync(path.join(dir, 'research.json'), 'utf8'));

test('Windows 上没配置数据目录时报错，不默认 C 盘', () => {
  assert.throws(() => resolveHome({}, {}, 'win32'), /VIBE_LEARNING_HOME/);
  assert.equal(resolveHome({ vibeLearning: { home: 'D:\\VL' } }, {}, 'win32').from, 'research.json 的 vibeLearning.home');
  assert.match(resolveHome({}, { VIBE_LEARNING_HOME: '/x/y' }, 'win32').from, /环境变量/);
});

test('open 建出 vibe-learning 能读的 topic.json，并记进 research.json', () => {
  const { dir, home } = setup([
    '| T3.1.1 | 写出离散格式 | theory.md §3.1 | 懂了 | | | 2099-01-01T00:00:00Z | |',
    '| T3.1.2 | 推出放大因子 | theory.md §3.1 | 未学 | | | | |',
  ]);
  const r = run({ VIBE_LEARNING_HOME: home }, 'open', dir, '3', '--json');
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.equal(out.created, true);
  assert.match(out.slug, /^[a-z0-9][a-z0-9-]*$/);
  const topic = JSON.parse(fs.readFileSync(path.join(home, out.slug, 'topic.json'), 'utf8'));
  assert.equal(topic.schema, 2);
  assert.equal(topic.slug, out.slug);
  assert.equal('preparing' in topic, false);
  assert.equal(topic.sources[0].path, path.resolve(dir));
  assert.match(topic.brief, /T3\.1\.2 推出放大因子/);
  assert.deepEqual(topic.starters, ['讲讲 T3.1.2：推出放大因子']);
  assert.deepEqual(checkTopic(topic), []);
  assert.ok(fs.existsSync(path.join(home, out.slug, 'files')));
  assert.equal(research(dir).vibeLearning.projects['3'], out.slug);
});

test('再次 open 用同一个学习项目，保留 vibe-learning 写的字段', () => {
  const { dir, home } = setup();
  const first = JSON.parse(run({ VIBE_LEARNING_HOME: home }, 'open', dir, '0', '--json').stdout);
  const tfile = path.join(home, first.slug, 'topic.json');
  const t = JSON.parse(fs.readFileSync(tfile, 'utf8'));
  t.title = '学习者改过的标题';
  t.extraField = 1;
  fs.writeFileSync(tfile, JSON.stringify(t));
  const brief = path.join(dir, '底稿.md');
  fs.writeFileSync(brief, '新的底稿');
  const again = JSON.parse(run({ VIBE_LEARNING_HOME: home }, 'open', dir, '0', '--brief', brief, '--json').stdout);
  assert.equal(again.slug, first.slug);
  assert.equal(again.created, false);
  const t2 = JSON.parse(fs.readFileSync(tfile, 'utf8'));
  assert.equal(t2.title, '学习者改过的标题');
  assert.equal(t2.extraField, 1);
  assert.equal(t2.brief, '新的底稿');
  assert.equal(t2.createdAt, t.createdAt);
});

test('数据目录也可以只写在 research.json 里', () => {
  const { dir, home } = setup();
  const cfg = research(dir);
  cfg.vibeLearning.home = home;
  fs.writeFileSync(path.join(dir, 'research.json'), JSON.stringify(cfg));
  const r = run({}, 'home', dir, '--json');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(r.stdout).home, path.resolve(home));
});

test('retells 只列第一个问答带 retell 的那一串，按时间排好', () => {
  const { dir, home } = setup();
  const { slug } = JSON.parse(run({ VIBE_LEARNING_HOME: home }, 'open', dir, '3', '--json').stdout);
  const qa = path.join(home, slug, 'data', 'qa');
  fs.mkdirSync(qa, { recursive: true });
  const put = (o) => fs.writeFileSync(path.join(qa, o.id + '.json'), JSON.stringify(o));
  put({ id: 'q0', at: '2026-12-01T00:00:00Z', q: '讲讲放大因子', blocks: [{ t: 'text', md: '放大因子是……' }] });
  put({ id: 'q2', at: '2026-12-01T00:02:00Z', q: '那 r=1/2 呢', thread: 'th1', blocks: [{ t: 'text', md: '刚好临界' }] });
  put({ id: 'q1', at: '2026-12-01T00:01:00Z', q: '我的理解是 r 不能超过 1/2', thread: 'th1', retell: { qa: 'q0' },
    blocks: [{ t: 'view', kind: 'draw', title: '对比', svg: '<svg/>' }] });
  // 普通备注，不是复述
  put({ id: 'q3', at: '2026-12-01T00:03:00Z', q: '备注', thread: 'th2', anchor: { qa: 'q0', start: 0, end: 1, text: '放' }, blocks: [] });
  const r = run({ VIBE_LEARNING_HOME: home }, 'retells', dir, '3', '--json');
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.equal(out.retells.length, 1);
  const t = out.retells[0];
  assert.equal(t.ref, `${slug}/q1`);
  assert.equal(t.about.q, '讲讲放大因子');
  assert.deepEqual(t.turns.map((x) => x.id), ['q1', 'q2']);
  assert.equal(t.turns[0].drawn, true);
});

test('没有复述时退出码为 1；阶段写错时为 2', () => {
  const { dir, home } = setup();
  run({ VIBE_LEARNING_HOME: home }, 'open', dir, '3');
  assert.equal(run({ VIBE_LEARNING_HOME: home }, 'retells', dir, '3').status, 1);
  assert.equal(run({ VIBE_LEARNING_HOME: home }, 'open', dir, '9').status, 2);
});

test('topic.json 格式对不上时给出提醒', () => {
  assert.match(checkTopic({ schema: 3, slug: 'a', title: '', sources: [], brief: '', starters: [] })[0], /schema/);
});
