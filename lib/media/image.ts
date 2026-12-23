/**
 * Structural checks for the three accepted raster types. The declared MIME type
 * is never trusted: the bytes themselves must carry a matching header and sane
 * dimensions before they are stored.
 */
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export const IMAGE_EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
} as const;

export type ImageMimeType = keyof typeof IMAGE_EXTENSIONS;

export function isImageMimeType(value: unknown): value is ImageMimeType {
  return typeof value === 'string' && Object.hasOwn(IMAGE_EXTENSIONS, value);
}

function dimensions(width: number, height: number): boolean {
  return width > 0 && height > 0 && width <= 8192 && height <= 8192
    && width * height <= 20_000_000;
}

function validPng(b: Buffer): boolean {
  return b.length >= 45
    && b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    && b.toString('ascii', 12, 16) === 'IHDR'
    && b.readUInt32BE(8) === 13
    && dimensions(b.readUInt32BE(16), b.readUInt32BE(20))
    && b.subarray(-8, -4).toString('ascii') === 'IEND';
}

const JPEG_FRAME_MARKERS = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
const JPEG_SCAN_OR_END = new Set([0xda, 0xd9]);

function jpegStandalone(marker: number): boolean {
  return marker === 0x00 || marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7);
}

function hasJpegEnvelope(b: Buffer): boolean {
  return b.length >= 24 && b[0] === 255 && b[1] === 216 && b.at(-2) === 255 && b.at(-1) === 217;
}

/** Index of the marker code that follows one or more 0xFF bytes. */
function markerCodeIndex(b: Buffer, from: number): number {
  let i = from;
  while (b[i] === 255) i++;
  return i;
}

function validJpeg(b: Buffer): boolean {
  if (!hasJpegEnvelope(b)) return false;
  for (let i = 2; i < b.length - 10;) {
    if (b[i] !== 255) return false;
    i = markerCodeIndex(b, i);
    const marker = b[i];
    i++;
    if (JPEG_SCAN_OR_END.has(marker)) break;
    if (jpegStandalone(marker)) continue;
    if (i + 2 > b.length) return false;
    const length = b.readUInt16BE(i);
    if (length < 2 || i + length > b.length) return false;
    if (JPEG_FRAME_MARKERS.has(marker)) {
      return length >= 7 && dimensions(b.readUInt16BE(i + 3), b.readUInt16BE(i + 5));
    }
    i += length;
  }
  return false;
}

function validWebp(b: Buffer): boolean {
  if (b.length < 30 || b.toString('ascii', 0, 4) !== 'RIFF'
    || b.toString('ascii', 8, 12) !== 'WEBP' || b.readUInt32LE(4) !== b.length - 8) return false;
  const kind = b.toString('ascii', 12, 16);
  if (kind === 'VP8X') return dimensions(1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3));
  if (kind === 'VP8 ') return dimensions(b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383);
  if (kind === 'VP8L' && b[20] === 47) {
    return dimensions(
      1 + (((b[22] & 63) << 8) | b[21]),
      1 + (((b[24] & 15) << 10) | (b[23] << 2) | ((b[22] & 192) >> 6)),
    );
  }
  return false;
}

function matchesType(data: Buffer, mimeType: ImageMimeType): boolean {
  switch (mimeType) {
    case 'image/png':
      return validPng(data);
    case 'image/jpeg':
      return validJpeg(data);
    case 'image/webp':
      return validWebp(data);
  }
}

export function isValidImage(data: Buffer, mimeType: ImageMimeType): boolean {
  return data.length > 0 && data.length <= MAX_IMAGE_BYTES && matchesType(data, mimeType);
}
