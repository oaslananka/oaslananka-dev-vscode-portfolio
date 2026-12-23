import { BlobNotFoundError, get, head, list, put } from '@vercel/blob';

import { MEDIA_PREFIX, type MediaStore } from './store';

/**
 * Private Vercel Blob store: objects are reachable only through /media/[name].
 * The SDK authenticates with the connected store's OIDC token on Vercel, or with
 * BLOB_READ_WRITE_TOKEN.
 */
export const blobMediaStore: MediaStore = {
  async exists(pathname) {
    try {
      await head(pathname);
      return true;
    } catch (error) {
      if (error instanceof BlobNotFoundError) return false;
      throw error;
    }
  },

  async usedBytes() {
    let total = 0;
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: MEDIA_PREFIX, limit: 1_000, cursor });
      total += page.blobs.reduce((sum, blob) => sum + blob.size, 0);
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return total;
  },

  async write(pathname, data, mimeType) {
    await put(pathname, data, {
      access: 'private',
      contentType: mimeType,
      addRandomSuffix: false,
      allowOverwrite: false,
      cacheControlMaxAge: 31_536_000,
    });
  },

  async read(pathname) {
    const result = await get(pathname, { access: 'private' });
    return result?.statusCode === 200 ? { stream: result.stream, size: result.blob.size } : null;
  },
};
