import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, mkdirSync, mkdtempDisposableSync, readFileSync, renameSync, utimesSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { checkSkills, readFiles, root, sha256, skills } from './skills.mjs';

const manifest = '.claude-plugin/plugin.json';
const icon = 'assets/wealthagent-icon.png';
const inventory = [manifest, '.mcp.json', 'README.md', icon, ...skills].sort();
const endpoint = 'https://mcp.wealthagent.ca';
const possibleSecret = /-----BEGIN [^\n]*PRIVATE KEY-----|\bBearer\s+\S+|\b(?:sk|rk)[-_](?:live|test|proj|ant)[-_][\w-]+|\beyJ[\w-]+\.[\w-]+\.[\w-]+|\b(?:password|client_secret|api_key|access_token|refresh_token)["']?\s*[:=]\s*\S+/i;

export function checkPlugin(directory = root) {
  const files = readFiles(directory, inventory);
  assert.deepEqual([...files.keys()].sort(), inventory, 'Incomplete plugin');
  assert.equal(sha256(files.get(icon)), '7adbe267ce7f08a03bdb1b0d6d60029d9071ab0f4bfddb8e80a8bb3ac5893a35',
    'Use the reviewed WealthAgent icon');
  for (const [name, bytes] of files) {
    if (name === icon) continue;
    const content = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    assert(content.trim() && !possibleSecret.test(content), 'Empty file or possible credentials: ' + name);
    if (name.endsWith('.md')) {
      for (const [, link] of content.matchAll(/\]\(([^)]+)\)/g)) {
        assert(/^https:\/\/(?:wealthagent\.ca|www\.anthropic\.com)\//.test(link) ||
          (!link.includes('..') && files.has(path.posix.join(path.posix.dirname(name), link))),
        'Unexpected link in ' + name);
      }
    }
  }
  const { version, description, keywords, ...metadata } = JSON.parse(files.get(manifest));
  assert.deepEqual(metadata, {
    name: 'wealthagent', displayName: 'WealthAgent',
    author: { name: 'WealthAgent Inc.', url: 'https://wealthagent.ca/en-ca/' },
    homepage: 'https://wealthagent.ca/en-ca/', icon: './' + icon,
    privacyPolicyUrl: 'https://wealthagent.ca/privacy-policy/', license: 'Proprietary',
  }, 'Unexpected plugin metadata or executable component');
  assert(typeof version === 'string' && /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version), 'Invalid release version');
  assert(typeof description === 'string' && description.length <= 500 && /read-only/i.test(description), 'Missing read-only description');
  assert(Array.isArray(keywords) && keywords.length && keywords.every(item => typeof item === 'string' && item.trim()));
  assert.deepEqual(JSON.parse(files.get('.mcp.json')), {
    mcpServers: { wealthagent: { type: 'http', url: endpoint } },
  }, 'Only the WealthAgent HTTP endpoint is allowed');
  const readme = files.get('README.md').toString('utf8').replace(/\s+/g, ' ');
  assert(readme.trim().split(/\s+/).length >= 40 &&
    [endpoint, 'Plus', 'Premium', 'legal age in Canada.', 'Manage account', 'Connections',
      'read-only', metadata.privacyPolicyUrl, 'https://wealthagent.ca/en-ca/contact/', 'https://wealthagent.ca/terms-of-service/']
      .every(term => readme.includes(term)), 'Incomplete listing or disclosures');
  checkSkills(files);
  return { version, files };
}

export function build(directory = root, output = path.resolve(import.meta.dirname, '../artifacts')) {
  const { version, files } = checkPlugin(directory);
  mkdirSync(output, { recursive: true });
  using staging = mkdtempDisposableSync(path.join(output, 'claude-'));
  const cwd = staging.path;
  const timestamp = new Date('2000-01-01T00:00:00Z');
  for (const [name, bytes] of files) {
    const file = path.join(cwd, name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, bytes);
    chmodSync(file, 0o644);
    utimesSync(file, timestamp, timestamp);
  }
  // Store files in sorted order without machine-specific extras or compression differences.
  const env = { PATH: process.env.PATH, TZ: 'UTC', LC_ALL: 'C' };
  // zip and unzip run inside staging, even when the caller supplied a relative output path.
  const archive = path.resolve(cwd, 'plugin.zip');
  execFileSync('zip', ['-0Xq', archive, ...inventory], { cwd, env });
  const unzip = (...args) => execFileSync('unzip', args, { cwd, env });
  assert.deepEqual(unzip('-Z1', archive).toString().trim().split('\n'), inventory);
  for (const [name, bytes] of files) {
    assert(unzip('-p', archive, name).equals(bytes), 'Archive mismatch: ' + name);
  }
  const destination = path.join(output, 'wealthagent-claude-' + version + '.zip');
  renameSync(archive, destination);
  return destination;
}

if (import.meta.main) {
  const [mode, ...extra] = process.argv.slice(2);
  assert(!extra.length && ['check', 'package'].includes(mode), 'Use check or package');
  if (mode === 'package') {
    const archive = build();
    console.log('Verified archive:', archive);
    console.log('SHA-256:', sha256(readFileSync(archive)));
  } else {
    const { version, files } = checkPlugin();
    console.log('Validated WealthAgent for Claude', version, 'with', files.size, 'files.');
  }
}
