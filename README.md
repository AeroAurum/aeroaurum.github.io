# AeroAurum — official site

Static, data-driven site. No build step. Every page renders from `data/*.json`.

- `data/featured.json` — director-set homepage slots (start/end, UTC+7). No active slot → label hero.
- `data/releases.json`, `artists.json`, `videos.json`, `news.json` — registers. Edit these to add a release; the site grows by data, not by hand-editing pages.
- `data/assets.json` — asset register (source, focal points, edits, review state).
- `css/tokens.css` — design tokens (single source).

No CNAME file: served at https://aeroaurum.github.io/ until a custom domain is attached.

Local: `python3 -m http.server` in this folder, open http://localhost:8000/.

GitHub Pages: repo `AeroAurum/aeroaurum.github.io`, branch `main` / root.
