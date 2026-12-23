import { blobMediaStore } from '@/lib/media/blob-store';
import { handleMediaUpload, type MediaUploadEnv } from '@/lib/media/upload';
import { consumeRateLimitAttempt, MEDIA_UPLOAD_RATE_LIMIT } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request): Promise<Response> {
  return handleMediaUpload(request, {
    env: process.env as MediaUploadEnv,
    store: blobMediaStore,
    admit: () => consumeRateLimitAttempt(process.env.AGENT_WRITE_ACTOR_ID ?? '', MEDIA_UPLOAD_RATE_LIMIT),
  });
}
