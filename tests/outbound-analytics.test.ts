import assert from 'node:assert/strict';
import test from 'node:test';

import {
  outboundDestinationHost,
  reportOutboundClick,
} from '../lib/outbound-analytics';

test('outbound analytics records only a safe destination host', () => {
  assert.equal(
    outboundDestinationHost('https://github.com/oaslananka/kicad-mcp-pro'),
    'github.com',
  );
  assert.equal(outboundDestinationHost('https://www.npmjs.com/package/easyeda-mcp-pro'), 'npmjs.com');
  assert.equal(outboundDestinationHost('http://github.com/oaslananka'), null);
  assert.equal(outboundDestinationHost('https://user:pass@github.com/oaslananka'), null);
  assert.equal(outboundDestinationHost('javascript:alert(1)'), null);
});

test('outbound click events stay consent-gated and omit full URLs', () => {
  const calls: unknown[][] = [];
  const gtag = (...args: unknown[]) => calls.push(args);
  const opts = {
    gaId: 'G-TESTONLY1234',
    href: 'https://github.com/oaslananka/kicad-mcp-pro?tab=readme',
    linkType: 'source',
    gtag,
  };

  assert.equal(reportOutboundClick({ ...opts, choice: null, isAdminRoute: false }), false);
  assert.equal(reportOutboundClick({ ...opts, choice: 'essential', isAdminRoute: false }), false);
  assert.equal(reportOutboundClick({ ...opts, choice: 'analytics', isAdminRoute: true }), false);
  assert.deepEqual(calls, []);

  assert.equal(reportOutboundClick({ ...opts, choice: 'analytics', isAdminRoute: false }), true);
  assert.deepEqual(calls, [
    [
      'event',
      'click',
      {
        send_to: 'G-TESTONLY1234',
        link_type: 'source',
        outbound_host: 'github.com',
      },
    ],
  ]);
});
