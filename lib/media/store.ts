import { createHash } from 'node:crypto';

import { IMAGE_EXTENSIONS, type ImageMimeType } from './image';

/** Total stored bytes. Stays well below the Blob plan's hard storage limit. */
export const MEDIA_QUOTA_BYTES = 512 * 1024 * 1024;
export const MEDIA_PREFIX = 'media/';

export interface MediaStore {
  exists(pathname: string): Promise<boolean>;
  usedBytes(): Promise<number>;
  /** Must fail rather than overwrite an existing object. */
  write(pathname: string, data: Buffer, mimeType: ImageMimeType): Promise<void>;
  read(pathname: string): Promise<{ stream: ReadableStream<Uint8Array>; size: number } | null>;
}

export class MediaQuotaError extends Error {}

export interface StoredMedia {
  url: string;
  sha256: string;
  mimeType: ImageMimeType;
  bytes: number;
  created: boolean;
}

/** Content addressed: the same bytes always resolve to the same immutable URL. */
export async function storeImage(
  store: MediaStore,
  data: Buffer,
  mimeType: ImageMimeType,
): Promise<StoredMedia> {
  const sha256 = createHash('sha256').update(data).digest('hex');
  const name = `${sha256}.${IMAGE_EXTENSIONS[mimeType]}`;
  const pathname = `${MEDIA_PREFIX}${name}`;
  const result = { url: `/media/${name}`, sha256, mimeType, bytes: data.length };

  if (await store.exists(pathname)) return { ...result, created: false };
  if ((await store.usedBytes()) + data.length > MEDIA_QUOTA_BYTES) throw new MediaQuotaError();
  try {
    await store.write(pathname, data, mimeType);
  } catch (error) {
    // A concurrent upload of the same bytes may have won the write.
    if (await store.exists(pathname)) return { ...result, created: false };
    throw error;
  }
  return { ...result, created: true };
}
