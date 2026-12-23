import { blobMediaStore } from '@/lib/media/blob-store';
import { serveMedia } from '@/lib/media/serve';

export const runtime = 'nodejs';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ name: string }> },
): Promise<Response> {
  const { name } = await params;
  return serveMedia(name, request.headers.get('if-none-match'), blobMediaStore);
}
