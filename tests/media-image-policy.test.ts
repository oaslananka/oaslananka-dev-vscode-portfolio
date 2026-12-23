import assert from 'node:assert/strict';
import test from 'node:test';
import { ALLOWED_REMOTE_IMAGE_HOSTNAMES, isAllowedImageSource } from '../lib/image-policy';
import { buildPublicContentSecurityPolicy } from '../lib/content-security-policy';

test('uploaded media is referenced by local path and the retired media host is rejected', () => {
  const name = 'a'.repeat(64) + '.png';
  assert.equal(isAllowedImageSource(`/media/${name}`), true);
  assert.equal(isAllowedImageSource(`https://media.oaslananka.dev/files/${name}`), false);
  assert.deepEqual([...ALLOWED_REMOTE_IMAGE_HOSTNAMES], ['avatars.githubusercontent.com']);
});

test('public content policy no longer lists the retired media origin', () => {
  const csp = buildPublicContentSecurityPolicy({ production: true });
  assert.match(csp, /img-src 'self' /);
  assert.doesNotMatch(csp, /media\.oaslananka\.dev/);
});
