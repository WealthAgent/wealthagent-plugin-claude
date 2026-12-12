import assert from 'node:assert/strict';
import { lstatSync, readFileSync } from 'node:fs';
import test from 'node:test';

test('public guides check for maintenance notes, credentials and unexpected links', () => {
  const base = new URL('../', import.meta.url);
  const origins = new Set(['https://wealthagent.ca', 'https://mcp.wealthagent.ca', 'https://www.anthropic.com']);
  const maintenance = /\b(?:developer\s+tool\w*|publisher|reviewer|submission|task\s+[\w-]+:|task\s+verify|[a-z-]+\.mjs|sha-?256)\b/i;
  const local = /(?:file:\/\/|\/(?:Users|home|private|absolute|tmp)\/|[a-z]:\\Users\\|localhost[:/])/i;
  const credentials = /-----BEGIN .*PRIVATE KEY-----|\bBearer\s+\S+|\b(?:client[_-]?(?:id|secret)|access_token|refresh_token|password|api_key)["']?\s*[:=]\s*\S+/i;
  for (const file of ['README.md', 'AGENTS.md', 'claude/README.md']) {
    const path = new URL(file, base);
    assert(lstatSync(path).isFile(), 'Expected a regular file: ' + file);
    const text = readFileSync(path, 'utf8');
    assert(text.trim() && !maintenance.test(text) && !local.test(text) && !credentials.test(text),
      'Check public content in ' + file);
    for (const [address] of text.matchAll(/https?:\/\/[^\s)<>\x60]+/gi)) {
      const url = new URL(address);
      assert(origins.has(url.origin) && !url.username && !url.password && !url.search,
        'Unexpected web address in ' + file);
    }
    for (const [, link] of text.matchAll(/\]\(([^)]+)\)/g)) {
      if (link.startsWith('https://')) continue;
      const target = new URL(link, path);
      assert(target.href.startsWith(base.href) && lstatSync(target).isFile(), 'Check links in ' + file);
    }
  }
});
