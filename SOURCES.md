# Sources

Civil News Hub fetches news **only** from these 7 verified RSS feeds. News is from the original publishers — Civil News Hub only links to them and summarises them.

All 7 feeds were verified on **2026-12-09**: HTTP 200 + valid RSS 2.0.

| # | Publisher | Feed URL |
|---|-----------|----------|
| 1 | ENR (Engineering News-Record) | https://www.enr.com/rss/articles |
| 2 | Construction Dive | https://www.constructiondive.com/feeds/news/ |
| 3 | New Civil Engineer | https://www.newcivilengineer.com/feed/ |
| 4 | Construction News (UK) | https://www.constructionnews.co.uk/feed/ |
| 5 | The Construction Index | https://www.theconstructionindex.co.uk/news/rss |
| 6 | Global Construction Review | https://www.globalconstructionreview.com/feed/ |
| 7 | Construction Enquirer | https://www.constructionenquirer.com/feed/ |

## Feeds that were checked and dropped (do NOT use)

- ENR `/rss` — not a valid feed for this app (use `/rss/articles` above).
- Roads & Bridges — 404.
- ASCE / SmartBrief — 404, newsletter only.
- Agg-Net — 403 (Cloudflare).
- World Highways — flaky 403, no per-item `pubDate`.
- La Vie éco (Morocco) — stale (last items June 2026).
