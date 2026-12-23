import { blobMediaStore } from '@/lib/media/blob-store';
import { handleMediaUpload } from '@/lib/media/upload';
import { consumeRateLimitAttempt, MEDIA_UPLOAD_RATE_LIMIT } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  const env = {
    AGENT_CONTENT_WRITE_ENABLED: process.env.AGENT_CONTENT_WRITE_ENABLED,
    AGENT_API_SECRET_KEY: process.env.AGENT_API_SECRET_KEY,
    AGENT_API_WRITE_KEY: process.env.AGENT_API_WRITE_KEY,
    AGENT_WRITE_ACTOR_ID: process.env.AGENT_WRITE_ACTOR_ID,
    BLOB_STORE_ID: process.env.BLOB_STORE_ID,
    BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN,
  };
  return handleMediaUpload(request, {
    env,
    store: blobMediaStore,
    admit: () => consumeRateLimitAttempt(env.AGENT_WRITE_ACTOR_ID ?? '', MEDIA_UPLOAD_RATE_LIMIT),
  });
}
