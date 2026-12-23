import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

test('media upload route is write-only, rate limited and stores into the app\'s own blob store', () => {
  const source = readFileSync(path.join(process.cwd(), 'app/api/agent/v1/media/route.ts'), 'utf8');
  assert.match(source, /handleMediaUpload/);
  assert.match(source, /blobMediaStore/);
  assert.match(source, /MEDIA_UPLOAD_RATE_LIMIT/);
  assert.doesNotMatch(source, /export async function GET/);
  assert.doesNotMatch(source, /fetch\(/);
});
