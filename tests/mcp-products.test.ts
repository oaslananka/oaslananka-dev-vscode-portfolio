import assert from 'node:assert/strict';
import test from 'node:test';

import { getMcpProductPage, MCP_PRODUCT_PAGES } from '../lib/mcp-products-content';
import { canonicalPathFromMarkdownPath, advertisedMarkdownPath } from '../lib/public-markdown-path';

test('MCP product pages are distinct public canonical pages', () => {
  for (const [path, page] of Object.entries(MCP_PRODUCT_PAGES)) {
    assert.equal(getMcpProductPage(path), page);
    assert.equal(advertisedMarkdownPath(path), path + '.md');
    assert.equal(canonicalPathFromMarkdownPath(path + '.md'), path);
  }
  assert.equal(getMcpProductPage('/mcp/private'), null);
  assert.equal(getMcpProductPage('__proto__'), null);
  assert.equal(canonicalPathFromMarkdownPath('/mcp/private.md'), null);
});

test('product overview links to policy and terms; policy covers Google access and choices', () => {
  assert.match(MCP_PRODUCT_PAGES['/mcp'].body, /\]\(\/mcp\/privacy\)/);
  assert.match(MCP_PRODUCT_PAGES['/mcp'].body, /\]\(\/mcp\/terms\)/);
  const privacy = MCP_PRODUCT_PAGES['/mcp/privacy'].body;
  for (const term of ['AdMob', 'Search Console', 'Google Analytics', 'Google Play Console', 'Gmail', 'Google Drive', 'YouTube', 'Limited Use', 'Revocation', 'backup', 'connected client']) {
    assert.ok(privacy.includes(term), term);
  }
  assert.ok(privacy.includes('](https://developers.google.com/terms/api-services-user-data-policy)'));
  for (const page of Object.values(MCP_PRODUCT_PAGES)) {
    const approvedExternalHosts = new Set(['github.com', 'developers.google.com', 'myaccount.google.com']);
    for (const match of page.body.matchAll(/\]\((https:\/\/[^)]+)\)/g)) {
      assert.ok(approvedExternalHosts.has(new URL(match[1]).hostname));
    }
  }
});
