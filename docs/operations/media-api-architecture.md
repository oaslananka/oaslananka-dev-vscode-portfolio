# Portfolio media storage

Images uploaded through the owner API are stored in a **private Vercel Blob store** and served by the portfolio itself. There is no separate media service or media hostname.

## Flow

- Upload: `POST /api/agent/v1/media` (`lib/media/upload.ts`) with the existing agent write key.
- Storage: pathname `media/<sha256>.<png|jpg|webp>`; the same bytes always map to the same immutable object. There is no overwrite, delete or listing API.
- Read: `GET /media/<sha256>.<ext>` (`app/media/[name]/route.ts`), cached immutably by the Vercel CDN.
- CMS fields store the returned local path, so no extra image host or CSP exception is needed. Uploading never changes content or publication state.

## Controls

- The write API must be explicitly enabled; a read key cannot upload.
- PNG, JPEG and WebP only. The bytes are checked against the declared type, with a 2 MiB image limit and bounded dimensions.
- 10 uploads per minute per writer identity, and a 512 MiB total quota to stay below the plan's storage limit.
- Served responses carry `nosniff` and a sandboxing Content-Security-Policy.

## Setup

1. In Vercel, create a Blob store with **private** access and connect it to this project. Vercel then provides `BLOB_STORE_ID` and short-lived OIDC credentials; `BLOB_READ_WRITE_TOKEN` also works where OIDC is unavailable.
2. Deploy, upload one harmless image through the API, and open the returned path.

Without a connected store the upload endpoint answers `503` and nothing else on the site changes.

On the Hobby plan, exceeding a Blob usage limit does not bill extra but suspends Blob access for 30 days, which would break uploaded images. Check the current limits in Vercel's documentation before raising the quota.

## Retired media host

The earlier VPS media service and its `media.oaslananka.dev` host are retired. The image policy no longer accepts that origin; the three SismoSmart images it served are committed under `public/projects/sismo-smart/`. `social-preview.webp` is a copy recovered from the image cache, not the byte-identical original.
