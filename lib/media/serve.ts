import { MEDIA_PREFIX, type MediaStore } from './store';

const NAME = /^([a-f0-9]{64})\.(png|jpg|webp)$/;
const CONTENT_TYPES: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };

function failure(status: number): Response {
  return new Response(null, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });
}

/** Public read of one content-addressed object. There is no listing. */
export async function serveMedia(
  name: string,
  ifNoneMatch: string | null,
  store: Pick<MediaStore, 'read'>,
): Promise<Response> {
  const match = NAME.exec(name);
  if (!match) return failure(404);
  const [, sha256, extension] = match;
  const headers: Record<string, string> = {
    'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    ETag: `"${sha256}"`,
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  };
  if (ifNoneMatch === headers.ETag) return new Response(null, { status: 304, headers });

  try {
    const object = await store.read(`${MEDIA_PREFIX}${name}`);
    if (!object) return failure(404);
    return new Response(object.stream, {
      headers: {
        ...headers,
        'Content-Type': CONTENT_TYPES[extension],
        'Content-Length': String(object.size),
      },
    });
  } catch (error) {
    console.error('[media] read failed', error);
    return failure(502);
  }
}
