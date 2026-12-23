import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import { isAllowedImageSource } from '../lib/image-policy';
import { serveMedia } from '../lib/media/serve';
import type { MediaStore } from '../lib/media/store';
import { handleMediaUpload, type MediaUploadDependencies } from '../lib/media/upload';

const writeKey = 'unit-test-write-key-only-0123456789-abcdefghij';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7+9XcAAAAASUVORK5CYII=', 'base64');
const jpeg = Buffer.from('ffd8ffc0001208000100010301110002110103110100ffd9', 'hex');
const jpegMulti = Buffer.from('ffd8ffe000104a46494600010100000100010000ffc00011080001000103011100021101031101ffd9', 'hex');
const sha = (data: Buffer) => createHash('sha256').update(data).digest('hex');

const env = {
  AGENT_CONTENT_WRITE_ENABLED: 'true',
  AGENT_API_SECRET_KEY: 'unit-test-read-key-only-0123456789-abcdefghijk',
  AGENT_API_WRITE_KEY: writeKey,
  AGENT_WRITE_ACTOR_ID: 'agent:unit-test',
  BLOB_STORE_ID: 'store_unit',
};

function memoryStore(initialBytes = 0) {
  const objects = new Map<string, Buffer>();
  const store: MediaStore = {
    async exists(pathname) { return objects.has(pathname); },
    async usedBytes() { return initialBytes + [...objects.values()].reduce((sum, b) => sum + b.length, 0); },
    async write(pathname, data) {
      if (objects.has(pathname)) throw new Error('already exists');
      objects.set(pathname, data);
    },
    async read(pathname) {
      const data = objects.get(pathname);
      return data ? { stream: new Blob([new Uint8Array(data)]).stream(), size: data.length } : null;
    },
  };
  return { objects, store };
}

function dependencies(store: MediaStore, overrides: Partial<MediaUploadDependencies> = {}): MediaUploadDependencies {
  return { env, store, admit: async () => true, ...overrides };
}

function upload(mimeType: string, data: Buffer, headers: Record<string, string> = {}) {
  return new Request('https://www.example.test/api/agent/v1/media', {
    method: 'POST',
    headers: { authorization: `Bearer ${writeKey}`, 'content-type': 'application/json', ...headers },
    body: JSON.stringify({ mimeType, contentBase64: data.toString('base64') }),
  });
}

test('an accepted image is stored once under its digest and returned as a local CMS path', async () => {
  const { objects, store } = memoryStore();

  const first = await handleMediaUpload(upload('image/png', png), dependencies(store));
  assert.equal(first.status, 201);
  const created = await first.json();
  assert.deepEqual(created, {
    url: `/media/${sha(png)}.png`, sha256: sha(png), mimeType: 'image/png', bytes: png.length, created: true,
  });
  assert.equal(isAllowedImageSource(created.url), true);
  assert.deepEqual(objects.get(`media/${sha(png)}.png`), png);

  const second = await handleMediaUpload(upload('image/png', png), dependencies(store));
  assert.equal(second.status, 200);
  assert.equal((await second.json()).created, false);
  assert.equal(objects.size, 1);
});

test('single and multi segment JPEG headers are accepted', async () => {
  for (const bytes of [jpeg, jpegMulti]) {
    const { store } = memoryStore();
    const response = await handleMediaUpload(upload('image/jpeg', bytes), dependencies(store));
    assert.equal(response.status, 201);
    assert.equal((await response.json()).url, `/media/${sha(bytes)}.jpg`);
  }
});

test('JPEG fill bytes, standalone markers and a real WebP are accepted', async () => {
  const filled = Buffer.from('ffd8ffffffd0ffc0001208000100010301110002110103110100ffd9', 'hex');
  const webp = readFileSync(path.join(process.cwd(), 'public/projects/sismo-smart/social-preview.webp'));
  const cases: Array<[string, Buffer]> = [['image/jpeg', filled], ['image/webp', webp]];
  for (const [mimeType, data] of cases) {
    const { store } = memoryStore();
    const response = await handleMediaUpload(upload(mimeType, data), dependencies(store));
    assert.equal(response.status, 201, mimeType);
  }
});

test('content that is not the declared raster type is rejected and never stored', async () => {
  const badSoi = Buffer.from(jpeg); badSoi[1] = 0xd7;
  const scanBeforeFrame = Buffer.from(jpeg); scanBeforeFrame[3] = 0xda;
  const shortSegment = Buffer.from(jpeg); shortSegment[5] = 0x01;
  const cases: Array<[string, Buffer]> = [
    ['image/svg+xml', Buffer.from('<svg/>')],
    ['image/png', Buffer.from('<script>')],
    ['image/jpeg', png],
    ['image/webp', png],
    ['image/jpeg', jpeg.subarray(0, -1)],
    ['image/jpeg', badSoi],
    ['image/jpeg', scanBeforeFrame],
    ['image/jpeg', shortSegment],
  ];
  const { objects, store } = memoryStore();
  for (const [mimeType, data] of cases) {
    const response = await handleMediaUpload(upload(mimeType, data), dependencies(store));
    assert.equal(response.status, 422, `${mimeType} ${data.toString('hex').slice(0, 12)}`);
  }
  assert.equal(objects.size, 0);
});

test('uploads need the write key, the opt-in and a configured store', async () => {
  const { objects, store } = memoryStore();

  const unauthorized = await handleMediaUpload(
    upload('image/png', png, { authorization: 'Bearer wrong' }), dependencies(store));
  assert.equal(unauthorized.status, 401);

  const disabled = await handleMediaUpload(upload('image/png', png),
    dependencies(store, { env: { ...env, AGENT_CONTENT_WRITE_ENABLED: 'false' } }));
  assert.equal(disabled.status, 503);

  const unconfigured = await handleMediaUpload(upload('image/png', png),
    dependencies(store, { env: { ...env, BLOB_STORE_ID: undefined } }));
  assert.equal(unconfigured.status, 503);

  const wrongType = await handleMediaUpload(
    upload('image/png', png, { 'content-type': 'text/plain' }), dependencies(store));
  assert.equal(wrongType.status, 415);
  assert.equal(objects.size, 0);
});

test('a static read-write token configures the store as well', async () => {
  const { store } = memoryStore();
  const response = await handleMediaUpload(upload('image/png', png), dependencies(store, {
    env: { ...env, BLOB_STORE_ID: undefined, BLOB_READ_WRITE_TOKEN: 'unit-test-blob-token' },
  }));
  assert.equal(response.status, 201);
});

test('oversized, rate limited and over-quota uploads are refused', async () => {
  const large = await handleMediaUpload(
    upload('image/png', png, { 'content-length': '2900001' }), dependencies(memoryStore().store));
  assert.equal(large.status, 413);

  const limited = await handleMediaUpload(upload('image/png', png),
    dependencies(memoryStore().store, { admit: async () => false }));
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get('retry-after'), '60');

  const full = memoryStore(512 * 1024 * 1024);
  const overQuota = await handleMediaUpload(upload('image/png', png), dependencies(full.store));
  assert.equal(overQuota.status, 507);
  assert.equal(full.objects.size, 0);
});

test('a storage failure is reported without leaking its message', async () => {
  const { store } = memoryStore();
  const response = await handleMediaUpload(upload('image/png', png), dependencies({
    ...store, write: async () => { throw new Error('secret upstream detail'); },
  }));
  assert.equal(response.status, 502);
  assert.doesNotMatch(await response.text(), /secret upstream detail/);
});

test('a concurrent duplicate that wins the write is reported as existing', async () => {
  const { store } = memoryStore();
  let exists = false;
  const response = await handleMediaUpload(upload('image/png', png), dependencies({
    ...store,
    exists: async () => exists,
    write: async () => { exists = true; throw new Error('already exists'); },
  }));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).created, false);
});

test('stored media is served immutably with the type taken from its name', async () => {
  const { store } = memoryStore();
  await handleMediaUpload(upload('image/png', png), dependencies(store));
  const name = `${sha(png)}.png`;

  const response = await serveMedia(name, null, store);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'image/png');
  assert.equal(response.headers.get('content-length'), String(png.length));
  assert.match(response.headers.get('cache-control') ?? '', /s-maxage=31536000, immutable/);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), png);

  const revalidated = await serveMedia(name, `"${sha(png)}"`, store);
  assert.equal(revalidated.status, 304);
});

test('unknown names are not looked up and failures are never cached', async () => {
  let reads = 0;
  const { store } = memoryStore();
  const counting: MediaStore = { ...store, read: async (pathname) => { reads++; return store.read(pathname); } };

  for (const name of ['../secret.png', `${'a'.repeat(64)}.svg`, 'short.png', `${'a'.repeat(64)}.png.json`]) {
    const response = await serveMedia(name, null, counting);
    assert.equal(response.status, 404, name);
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
  assert.equal(reads, 0);

  const missing = await serveMedia(`${'a'.repeat(64)}.png`, null, counting);
  assert.equal(missing.status, 404);
  assert.equal(reads, 1);

  const broken = await serveMedia(`${'a'.repeat(64)}.png`, null, {
    ...store, read: async () => { throw new Error('down'); },
  });
  assert.equal(broken.status, 502);
  assert.equal(broken.headers.get('cache-control'), 'no-store');
});
