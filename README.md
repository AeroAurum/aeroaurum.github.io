# AeroAurum — site preview v0.3 (review build)

Static, data-driven site. No build step. Every page renders from `data/*.json`.

- `data/featured.json` — director-set homepage slots (start/end, UTC+7). No active slot → label hero. Preview any day with `?date=YYYY-MM-DD`.
- `data/releases.json`, `artists.json`, `videos.json`, `news.json` — registers. Edit these to add a release; the site grows by data, not by hand-editing pages.
- `data/assets.json` — asset register (source, focal points, edits, review state).
- `data/acceptance.json` — acceptance table shown at `acceptance.html`.
- `css/tokens.css` — design tokens (single source). `components.html`, `brand.html` — living docs.

Preview rules: every page has `<meta name="robots" content="noindex,nofollow">` and a visible PREVIEW / 审核版 bar. There is no CNAME file on purpose (no custom domain for the preview).

Local: `python3 -m http.server` in this folder, open http://localhost:8000/.

GitHub Pages: repo `AeroAurum/aeroaurum-preview`, Settings → Pages → Deploy from branch `main` / root.
