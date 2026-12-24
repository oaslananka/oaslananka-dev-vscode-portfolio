# Changelog

All notable changes to this project are documented in this file.

## [Unreleased]

### Changed

- Shortened the homepage hero so selected work starts in the first desktop viewport, and kept project-card roles to two aligned lines.
- Gave GitHub Dark cards a raised surface, attached the committed Sismo Smart device photos, stacked the homepage engineering principles for scanning, and raised the contact message field.
- Showed the full Sismo Smart device on project cards, stacked the homepage delivery stages for scanning, and aligned the contact page with the same heading and panel rhythm.
- Updated the editor chrome to current VS Code: Dark Modern defaults, a title-bar command center, Windows window controls, and connected editor tabs. GitHub Dark remains available in Settings.
- Dark Modern writes links and accent text in the lighter VS Code link blue so they meet WCAG AA, and the command center's accessible name now includes its visible label.
- Tightened project, article, and AI-automation search titles and summaries, enriched software structured data and `llms.txt` evidence, and added consent-gated outbound click analytics plus optional Bing verification.

### Security

- Admin pages now verify the session where they read data, and the proxy covers every `/admin` path, including ones ending in a static-file extension.

### Media

- Replaced the separate VPS media service with a private Vercel Blob store: the owner API stores uploads itself and the site serves them from `/media/`.
- Committed local copies of the three SismoSmart images that lived on the retired media host.
- Removed the retired `media.oaslananka.dev` origin from the image policy, Content-Security-Policy and Next.js image configuration.

### Content and presentation

- The GitHub contribution total now reads "in the last year" instead of naming the first year of the range.
- Reconciled bundled portfolio defaults with the production CMS copy so fresh databases do not restore superseded wording.
- Tightened homepage engineering and delivery copy, normalized public terminology, and refreshed repository contribution templates.
- Replaced promotional SEO wording with precise feature descriptions and removed the false-green dependency-automation state.

### Repository hardening and governance

- Documented the owner-approved Neon branch rename: the serving branch is now the default `production` branch, the former default is `production-old-archived`, and the production identity pins are unchanged.
- Disconnected the Neon Vercel integration so Preview deployments no longer copy live data into Neon branches; Previews use bundled demo content.
- Enforced protected `main` quality gates and documented the architecture, threat model, contribution/support workflow, service-level objectives, release process, and ownership boundaries.
- Added executable client/server architecture boundary tests and a deterministic six-case agent task/evidence corpus validator integrated into `npm run verify`.
- Made local Doppler guidance explicit and fail-safe when only production configuration is available, and made fresh-clone Node installation deterministic.

### CI and supply chain

- Installed Playwright browsers through a shared action that uses only the Ubuntu apt archive and retries mirror failures, so an unavailable third-party runner repository cannot fail CI.
- Moved dependency updates from Dependabot and the Mergify queue to grouped Renovate pull requests that GitHub auto-merges once the required checks pass.
- Pinned all main CI jobs to the repository's exact Node.js version instead of the moving Node 22 line.
- Enforced critical-module coverage thresholds in the required build job.
- Added CycloneDX SBOM generation, retained CI artifacts, and GitHub artifact attestation for SBOMs generated from `main`.
- Added a repository-wide OSV Scanner gate with SARIF upload and remediated vulnerable Python security-tool transitives with explicit safety floors.
- Moved SBOM artifact provenance to the current immutable `actions/attest` v4 action.
- Raised the `fast-uri` override to the patched 3.1.7 line as a dependency security update.
- Replaced credential-dependent Renovate automation with native Dependabot for routine npm, GitHub Actions, and security updates, including a seven-day routine-update cooldown and compatibility-aware grouping.

## [3.2.0] - 2026-07-27

### Security and administration

- Activated the dedicated `admin.oaslananka.dev` perimeter through Cloudflare Access while keeping the public portfolio directly served by Vercel.
- Added a per-request nonce Content Security Policy for `/admin` rendering, redirects, and fail-closed responses; admin `script-src` and `style-src` no longer require `'unsafe-inline'`.
- Centralized CSP construction and preserved the public site's static generation, ISR, CDN caching, Markdown negotiation, and production-only `upgrade-insecure-requests` behavior.
- Added regression tests for nonce uniqueness, invalid nonce rejection, public/static CSP compatibility, admin request-header propagation, and the root layout's static-rendering boundary.
- Resolved CodeQL review findings before merge without bypassing required checks or conversation-resolution protection.

### Portfolio content and discovery

- Added editable Education data and published it consistently across About, Markdown, LLM discovery, and JSON-LD outputs.
- Added the Sismo Smart case study with explicit confidentiality and evidence boundaries.
- Refined experience, availability, contact, and homepage copy while keeping canonical URLs, sitemap entries, and machine-readable content synchronized.
- Applied and verified the forward production migration for canonical portfolio content.

### Browser and delivery reliability

- Stabilized Firefox and WebKit smoke coverage and fixed the WebKit titlebar/media stacking regression that blocked the command-palette control.
- Preserved deterministic Chromium end-to-end and visual-regression baselines after the content revision.
- Kept the mandatory free quality gate authoritative through GitHub CI, CodeQL, Semgrep, production audit, PostgreSQL migration/preflight, restore drill, browser tests, and visual regression.

### Operations

- Synchronized package and lockfile metadata at version `3.2.0` using the pinned Node.js/npm toolchain.
- Added durable design, implementation-plan, and redacted operations-checkpoint records for the CSP and release work.

## [3.1.0] - 2026-07-26

### Security and quality

- Replaced the mandatory SonarQube Cloud gate with a free authoritative merge gate built from GitHub CI, CodeQL, Semgrep, production dependency audit, pre-commit checks, visual regression, and the PostgreSQL restore drill.
- Closed production dependency advisories and hardened the content security policy without disabling incremental static regeneration.
- Added an optional, fail-closed Cloudflare Access perimeter for the admin area while keeping it disabled unless fully configured.
- Fixed confirmed runtime and test defects, including un-awaited Playwright assertions, an inaccessible terminal interaction, and an error-boundary naming collision.

### Accessibility

- Converted the command palette to a native dialog with correct focus restoration and Escape handling.
- Improved privacy-panel semantics and changed live status text to native output elements.
- Added explicit accessibility metadata and a complete visual-description track for the silent project demo video.
- Introduced theme-safe semantic status colors and enforced WCAG AA contrast with automated tests.

### Database and operations

- Upgraded `drizzle-kit` and `drizzle-orm` together to `1.0.0-rc.4`, removing the legacy `@esbuild-kit` loader chain.
- Converted all nine Drizzle migrations to the v3 timestamped-folder format while preserving every SQL file byte-for-byte.
- Added disposable PostgreSQL coverage for upgrading the legacy migration table without replaying SQL or changing stored migration timestamps.
- Updated database preflight checks to support both legacy millisecond migration records and the v3 folder format.
- Eliminated the PostgreSQL startup race in the restore-drill self-test by waiting for the final server process and a successful query.

### Delivery and browser coverage

- Added required Chromium end-to-end and visual-regression checks plus scheduled Firefox and WebKit smoke coverage.
- Made GitHub-derived browser fixtures deterministic and isolated visual baselines from mutable database tests.
- Kept Sonar analysis available only as an optional manual advisory check.
