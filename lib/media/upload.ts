import { verifyAgentBearer } from '@/lib/agent-api/auth';
import { agentJson } from '@/lib/agent-api/json';
import { isAgentWriteConfigured } from '@/lib/agent-api/write-policy';

import { isImageMimeType, isValidImage, MAX_IMAGE_BYTES, type ImageMimeType } from './image';
import { MediaQuotaError, storeImage, type MediaStore } from './store';

const MAX_REQUEST_BYTES = 2_900_000;
const MAX_BASE64_LENGTH = Math.ceil(MAX_IMAGE_BYTES / 3) * 4 + 4;
const BASE64 = /^(?:[a-zA-Z0-9+/]{4})*(?:[a-zA-Z0-9+/]{2}==|[a-zA-Z0-9+/]{3}=)?$/;

export interface MediaUploadEnv {
  AGENT_CONTENT_WRITE_ENABLED?: string;
  AGENT_API_SECRET_KEY?: string;
  AGENT_API_WRITE_KEY?: string;
  AGENT_WRITE_ACTOR_ID?: string;
  BLOB_STORE_ID?: string;
  BLOB_READ_WRITE_TOKEN?: string;
}

export interface MediaUploadDependencies {
  env: MediaUploadEnv;
  store: MediaStore;
  /** Returns false once the writer has used up its upload allowance. */
  admit: () => Promise<boolean>;
}

async function readBoundedText(body: ReadableStream<Uint8Array> | null): Promise<string | null> {
  if (!body) return null;
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  const reader = body.getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_REQUEST_BYTES) return null;
      chunks.push(value);
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks).toString('utf8');
}

function parseImage(text: string | null): { data: Buffer; mimeType: ImageMimeType } | null {
  if (text === null) return null;
  let input: unknown;
  try {
    input = JSON.parse(text);
  } catch {
    return null;
  }
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const record = input as Record<string, unknown>;
  const { mimeType, contentBase64 } = record;
  if (Object.keys(record).length !== 2 || !isImageMimeType(mimeType)
    || typeof contentBase64 !== 'string' || contentBase64.length > MAX_BASE64_LENGTH
    || !BASE64.test(contentBase64)) return null;
  const data = Buffer.from(contentBase64, 'base64');
  return isValidImage(data, mimeType) ? { data, mimeType } : null;
}

/**
 * Authenticated raster upload into the portfolio's own object storage. It never
 * changes CMS or publication state; those still require owner approval.
 */
export async function handleMediaUpload(
  request: Request,
  { env, store, admit }: MediaUploadDependencies,
): Promise<Response> {
  if (!isAgentWriteConfigured(env)) return agentJson({ error: 'Write API disabled' }, 503);
  if (!verifyAgentBearer(request.headers.get('authorization'), env.AGENT_API_WRITE_KEY)) {
    return agentJson({ error: 'Unauthorized' }, 401);
  }
  if (!env.BLOB_STORE_ID && !env.BLOB_READ_WRITE_TOKEN) {
    return agentJson({ error: 'Media unavailable' }, 503);
  }
  if (request.headers.get('content-type')?.toLowerCase() !== 'application/json') {
    return agentJson({ error: 'Content-Type must be application/json' }, 415);
  }
  const length = request.headers.get('content-length');
  if (length && (!/^\d+$/.test(length) || Number(length) > MAX_REQUEST_BYTES)) {
    return agentJson({ error: 'Media exceeds upload limit' }, 413);
  }
  if (!(await admit())) {
    const limited = agentJson({ error: 'Too many uploads' }, 429);
    limited.headers.set('Retry-After', '60');
    return limited;
  }
  const image = parseImage(await readBoundedText(request.body));
  if (!image) return agentJson({ error: 'Invalid media input or upload size' }, 422);
  try {
    const stored = await storeImage(store, image.data, image.mimeType);
    return agentJson(stored, stored.created ? 201 : 200);
  } catch (error) {
    if (error instanceof MediaQuotaError) {
      return agentJson({ error: 'Media storage quota exceeded' }, 507);
    }
    console.error('[media] upload failed', error);
    return agentJson({ error: 'Media unavailable' }, 502);
  }
}
