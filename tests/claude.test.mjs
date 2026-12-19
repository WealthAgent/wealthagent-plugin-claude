import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, linkSync, mkdirSync, mkdtempDisposableSync, readFileSync,
  symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { build, checkPlugin } from '../scripts/claude.mjs';
import { checkSkills, root, skills, verifyExport } from '../scripts/skills.mjs';

function fixture() {
  const temporary = mkdtempDisposableSync(path.join(tmpdir(), 'claude-test-'));
  cpSync(root, temporary.path, { recursive: true });
  return temporary;
}

const reviewed = checkSkills(checkPlugin().files);

test('imports exactly seven reviewed skills and one reference without a sibling checkout', () => {
  using temporary = mkdtempDisposableSync(path.join(tmpdir(), 'skills-test-'));
  assert.equal(skills.filter(name => name.endsWith('/SKILL.md')).length, 7);
  assert.equal(skills.length, 8);
  verifyExport(temporary.path, reviewed, true);
  verifyExport(temporary.path, reviewed);
  const file = path.join(temporary.path, skills[0]);
  const original = readFileSync(file);
  for (const bytes of [Buffer.from('{}'), Buffer.from('{"../extra":"text"}'), Buffer.concat([reviewed, Buffer.from(' ')])]) {
    assert.throws(() => verifyExport(temporary.path, bytes, true), /Unreviewed/);
    assert.deepEqual(readFileSync(file), original);
  }
  appendFileSync(file, 'changed');
  assert.throws(() => verifyExport(temporary.path, reviewed), /differ/);
  verifyExport(temporary.path, reviewed, true);
  assert.deepEqual(readFileSync(file), original);
});

test('sync cannot follow linked directories or overwrite linked files', () => {
  using temporary = mkdtempDisposableSync(path.join(tmpdir(), 'links-test-'));
  const target = path.join(temporary.path, 'target');
  mkdirSync(target);
  symlinkSync(target, path.join(temporary.path, 'skills'));
  assert.throws(() => verifyExport(temporary.path, reviewed, true), /Expected a directory/);
  using copy = fixture();
  const file = path.join(copy.path, skills.at(-1));
  unlinkSync(file);
  const outside = path.join(target, 'file');
  writeFileSync(outside, 'preserved');
  for (const link of [symlinkSync, linkSync]) {
    link(outside, file);
    assert.throws(() => verifyExport(copy.path, reviewed, true), /regular file/);
    assert.equal(readFileSync(outside, 'utf8'), 'preserved');
    unlinkSync(file);
  }
});

test('rejects malformed JSON, unknown components and misleading publisher metadata', () => {
  using copy = fixture();
  const file = path.join(copy.path, '.claude-plugin/plugin.json');
  const manifest = JSON.parse(readFileSync(file));
  for (const change of [{ name: 'another' }, { author: {} }, { icon: './other.png' }, { license: '' },
    { version: '../1' }, { hooks: {} }, { mcpServers: {} }, { description: 'Write plans' }]) {
    writeFileSync(file, JSON.stringify({ ...manifest, ...change }));
    assert.throws(() => checkPlugin(copy.path));
  }
  writeFileSync(file, '{');
  assert.throws(() => checkPlugin(copy.path), SyntaxError);
});

test('allows a single exact HTTPS endpoint without headers, client IDs or local execution', () => {
  using copy = fixture();
  const file = path.join(copy.path, '.mcp.json');
  const { mcpServers } = JSON.parse(readFileSync(file));
  const server = mcpServers.wealthagent;
  for (const change of [{ type: 'sse' }, { url: 'https://example.invalid' }, { url: server.url + '/mcp' },
    { headers: { Authorization: 'example' } }, { oauth: { clientId: 'other' } }, { command: 'example' }]) {
    writeFileSync(file, JSON.stringify({ mcpServers: { wealthagent: { ...server, ...change } } }));
    assert.throws(() => checkPlugin(copy.path), /endpoint/);
  }
  writeFileSync(file, JSON.stringify({ mcpServers: { ...mcpServers, extra: server } }));
  assert.throws(() => checkPlugin(copy.path), /endpoint/);
});

test('rejects extra files, missing components, altered skills, private data and external links', () => {
  using copy = fixture();
  for (const name of ['.env', 'review.md', 'skills/.DS_Store', 'assets/private.zip']) {
    const file = path.join(copy.path, name);
    writeFileSync(file, 'extra');
    assert.throws(() => checkPlugin(copy.path), /Unexpected file/);
    unlinkSync(file);
  }
  const readme = path.join(copy.path, 'README.md');
  const original = readFileSync(readme, 'utf8');
  for (const example of ['client_secret: example', 'Bearer example', 'access_token=example']) {
    writeFileSync(readme, original + example);
    assert.throws(() => checkPlugin(copy.path), /possible credentials/);
  }
  writeFileSync(readme, original + '[More](https://example.invalid)');
  assert.throws(() => checkPlugin(copy.path), /Unexpected link/);
  writeFileSync(readme, original);
  const skill = path.join(copy.path, skills[0]);
  appendFileSync(skill, 'extra');
  assert.throws(() => checkPlugin(copy.path), /differ/);
  unlinkSync(skill);
  assert.throws(() => checkPlugin(copy.path), /Incomplete plugin/);
});

test('archives are byte-identical and contain only the plugin at the ZIP root', () => {
  using temporary = mkdtempDisposableSync(path.join(tmpdir(), 'archive-test-'));
  using copy = fixture();
  const archive = build(root, temporary.path);
  const first = readFileSync(archive);
  const { version } = checkPlugin();
  assert.equal(path.basename(archive), 'wealthagent-claude-' + version + '.zip');
  assert.deepEqual(readFileSync(build(copy.path, temporary.path)), first);

  const previous = process.cwd();
  try {
    process.chdir(temporary.path);
    const relative = build(copy.path, 'dist');
    assert.equal(path.resolve(relative), path.resolve('dist', path.basename(archive)));
    assert.deepEqual(readFileSync(relative), first);
  } finally {
    process.chdir(previous);
  }

  const files = execFileSync('unzip', ['-Z1', archive], { encoding: 'utf8' }).trim().split('\n');
  assert.deepEqual(files, ['.claude-plugin/plugin.json', '.mcp.json', 'README.md', 'assets/wealthagent-icon.png', ...skills]);
  writeFileSync(path.join(copy.path, '.mcp.json'), '{}');
  assert.throws(() => build(copy.path, temporary.path), /endpoint/);
  assert.deepEqual(readFileSync(archive), first);
});
