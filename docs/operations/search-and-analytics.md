# Search, analytics, and agent discovery

The public site already publishes canonical HTML, Markdown mirrors, structured data, sitemaps, IndexNow, and consent-gated analytics. Ranking still depends on query-aligned pages, inspectable evidence, and measurement.

## What the application owns

- Project and article HTML titles and descriptions come from `lib/seo-intent.ts`. Visible H1s keep the product or article name.
- Case-study openings and article excerpts are stored in the database. The `20261224050000_search-intent-copy` migration updates a row only when it still has the previously published wording.
- `/llms.txt`, `/llms-full.txt`, and Markdown mirrors reuse the same search copy and public evidence links.
- GA4 records a `generate_lead` event after a stored contact message, and a `click` event for project resource links. Both events stay behind analytics consent and omit names, emails, message text, and full destination URLs.

## Owner measurement

Google Search Console is already verified for `oaslananka.dev` through DNS. Use it to inspect queries, landing pages, and coverage after each content release.

Bing Webmaster Tools is the remaining search console. After adding the property:

1. Copy the `msvalidate.01` token.
2. Set `BING_SITE_VERIFICATION` in the production Doppler config.
3. Redeploy so the root metadata can emit the verification tag.
4. Submit `https://www.oaslananka.dev/sitemap.xml`.

IndexNow already notifies Bing and other participating engines when production content changes.

## Identity consistency

Keep the public role line aligned across the site, GitHub, and LinkedIn: Edge AI & Embedded Systems Engineer. MCP and EDA work belongs in the supporting sentence, not as a competing headline.

## Production content

Apply content migrations only through the guarded production workflow in `docs/operations/production-neon-target-guard.md`. Do not point local migrate, seed, or exploratory SQL at production.
