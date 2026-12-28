/* AeroAurum V2.3.1 lightweight analytics — Plan A (Umami Cloud, zero cookie).
   Single point of configuration at the top. Silent degradation: never throws to the page. */
(function () {
  "use strict";

  // ===== 单点配置 / single-point configuration =====
  const UMAMI_WEBSITE_ID = "0e0c46be-2ce2-4f39-89ea-6c1bfcfaaa61";
  const UMAMI_SCRIPT_URL = "https://cloud.umami.is/script.js";
  const UMAMI_SEND_URL = "https://gateway.umami.is/api/send";
  // ================================================

  try {
    const LIVE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(UMAMI_WEBSITE_ID);
    const SITE_HOSTS = ["aeroaurum.com", "www.aeroaurum.com"];
    const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];

    function lang() {
      const m = location.pathname.match(/^\/(kr|jp|en)(\/|$)/);
      if (m) return m[1];
      const q = (new URLSearchParams(location.search).get("lang") || "").toLowerCase();
      return { ko: "kr", kr: "kr", ja: "jp", jp: "jp", en: "en" }[q] || "kr"; // root defaults to /kr/
    }
    function slugOf(path) {
      if (/\/$/.test(path)) return "index"; // directory URL such as /kr/
      const last = path.split("/").filter(Boolean).pop() || "";
      return !last || /^index\.html$/.test(last) ? "index" : last.replace(/\.html$/, "");
    }
    function pageTypeOf(slug) {
      if (slug === "index") return "home";
      if (/^artist(-|$)/.test(slug)) return "artist";
      if (/^world-/.test(slug)) return "world";
      if (slug === "orea-vocal") return "vocal";
      if (slug === "discography") return "discography";
      if (/^release(-|$)/.test(slug)) return "release";
      return "other";
    }
    const PAGE_SLUG = slugOf(location.pathname);
    const PAGE_TYPE = pageTypeOf(PAGE_SLUG);
    const LANG = lang();

    function referrerHost() {
      try {
        if (!document.referrer) return "";
        const h = new URL(document.referrer).hostname;
        if (h === location.hostname || SITE_HOSTS.indexOf(h) >= 0) return "internal";
        return h;
      } catch (e) { return ""; }
    }
    // UTM: memory only (never Cookie / localStorage / sessionStorage)
    const UTM = (function () {
      const out = {}, q = new URLSearchParams(location.search);
      UTM_KEYS.forEach(k => { const v = q.get(k); if (v) out[k] = v.slice(0, 100); });
      return out;
    })();
    const CONTEXT = {
      path: location.pathname,
      lang: LANG,
      referrer_host: referrerHost(),
      device_type: window.innerWidth <= 768 ? "mobile" : "desktop"
    };
    UTM_KEYS.forEach(k => { if (UTM[k]) CONTEXT[k] = UTM[k]; });

    // ---------- Umami loader (only with a real Website ID) ----------
    if (LIVE) {
      try {
        const s = document.createElement("script");
        s.defer = true;
        s.src = UMAMI_SCRIPT_URL;
        s.setAttribute("data-website-id", UMAMI_WEBSITE_ID);
        (document.head || document.documentElement).appendChild(s);
      } catch (e) {}
    }

    function umamiReady() {
      return LIVE && window.umami && typeof window.umami.track === "function";
    }
    function beacon(name, data) {
      if (!LIVE) return false;
      try {
        const body = JSON.stringify({ type: "event", payload: {
          website: UMAMI_WEBSITE_ID, hostname: location.hostname, url: location.pathname + location.search,
          referrer: document.referrer || "", screen: screen.width + "x" + screen.height,
          language: navigator.language, title: document.title, name: name, data: data } });
        if (navigator.sendBeacon) {
          // text/plain keeps it a CORS "simple" request; Umami parses the JSON body regardless of type
          if (navigator.sendBeacon(UMAMI_SEND_URL, new Blob([body], { type: "text/plain" }))) return true;
        }
        if (window.fetch) { fetch(UMAMI_SEND_URL, { method: "POST", body: body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(function () {}); return true; }
      } catch (e) {}
      return false;
    }
    const pending = []; // events fired before the Umami script finished loading
    function deliver(name, data, leaving) {
      if (!LIVE) return;
      if (leaving) {
        // page may unload: beacon first (survives unload), fall back to umami.track (fetch keepalive)
        if (beacon(name, data)) return;
        if (umamiReady()) { try { window.umami.track(name, data); } catch (e) {} }
        return;
      }
      if (umamiReady()) { try { window.umami.track(name, data); } catch (e) {} }
      else if (pending.length < 50) pending.push([name, data]);
    }
    function flush() {
      if (!umamiReady()) return;
      while (pending.length) { const e = pending.shift(); try { window.umami.track(e[0], e[1]); } catch (x) {} }
    }
    if (LIVE) { let n = 0; const t = setInterval(function () { n++; if (umamiReady() || n > 60) { flush(); clearInterval(t); } }, 250); }

    function sink(name, props) {
      try {
        const s = window.__aaMetricsSink;
        if (!s) return;
        const rec = { event: name, props: props, ts: Date.now() };
        if (typeof s === "function") s(rec);
        else if (typeof s.push === "function") s.push(rec);
      } catch (e) {}
    }

    function aaTrack(eventName, props, opts) {
      try {
        const data = Object.assign({}, props || {});
        sink(eventName, data);
        deliver(String(eventName), data, !!(opts && opts.leaving));
      } catch (e) {}
    }
    window.aaTrack = function (eventName, props) { aaTrack(eventName, props); };
    window.aaMetricsContext = CONTEXT;

    // local observation of the page context (sink only; Umami records the pageview itself)
    sink("page_context", CONTEXT);

    // ---------- ② preview hooks ----------
    const S = {}; // page_type -> session
    function base(page_type, track_id) { return { page_type: page_type, lang: LANG, track_id: track_id }; }
    const preview = {
      play: function (page_type, track_id, trigger) {
        const s = S[page_type];
        if (s && s.track_id === track_id && s.paused && !s.ended) { s.paused = false; return; } // 暂停后续播：不重复计
        S[page_type] = { track_id: track_id, paused: false, ended: false, completed: false };
        const p = base(page_type, track_id);
        p.trigger = ["manual", "sequence", "media_session"].indexOf(trigger) >= 0 ? trigger : "manual";
        aaTrack("audio_preview_play", p);
      },
      pause: function (page_type, track_id) {
        const s = S[page_type];
        if (s && (!track_id || s.track_id === track_id) && !s.ended) s.paused = true;
      },
      stop: function (page_type) { delete S[page_type]; }, // 停止：下次主动开播重新计
      progress: function (page_type, track_id, cur, dur, ended) {
        const s = S[page_type];
        if (!s || s.track_id !== track_id || s.completed) return;
        if (ended || (dur > 0 && isFinite(dur) && cur / dur >= 0.85)) {
          s.completed = true; // 单轮去重（循环轨回到 0 再跨过 85% 不再计）
          const p = base(page_type, track_id);
          p.duration_sec = dur > 0 && isFinite(dur) ? Math.round(dur * 10) / 10 : null;
          aaTrack("audio_preview_complete", p);
        }
      },
      ended: function (page_type, track_id, dur) {
        preview.progress(page_type, track_id, 0, dur, true);
        const s = S[page_type];
        if (s && s.track_id === track_id) { s.ended = true; s.paused = false; }
      }
    };
    window.aaPreview = preview;
    const q = window.__aaPreviewQueue;
    if (q && q.length) { while (q.length) { const a = q.shift(); try { if (preview[a[0]]) preview[a[0]].apply(null, a[1]); } catch (e) {} } }
    window.__aaPreviewQueue = { push: function (a) { try { if (preview[a[0]]) preview[a[0]].apply(null, a[1]); } catch (e) {} } };

    // ---------- ③ ④ link clicks (event delegation, capture phase, no DOM change) ----------
    function internalTarget(u) {
      if (u.origin !== location.origin && SITE_HOSTS.indexOf(u.hostname) < 0) return null;
      const file = u.pathname.split("/").pop() || "";
      if (/^release-.+\.html$/.test(file)) return { to_type: "release", to_slug: file.slice(0, -5) };
      if (/^orea-(vocal|rap|dance)\.html$/.test(file)) return { to_type: "topic", to_slug: file.slice(0, -5) };
      if (/^artist-.+\.html$/.test(file)) return { to_type: "artist", to_slug: file.slice(0, -5) };
      return null;
    }
    function hostMatch(h, d) { return h === d || h.slice(-(d.length + 1)) === "." + d; }
    function outbound(u) {
      const h = u.hostname.toLowerCase(), path = u.pathname;
      if (hostMatch(h, "music.apple.com")) return ["streaming", "apple_music"];
      if (hostMatch(h, "spotify.com")) return ["streaming", "spotify"];
      if (h === "music.youtube.com") return ["streaming", "youtube_music"];
      if (hostMatch(h, "deezer.com")) return ["streaming", "deezer"];
      if (hostMatch(h, "music.amazon.com")) return ["streaming", "amazon_music"];
      if (hostMatch(h, "youtube.com") || h === "youtu.be") {
        if (/^\/@aeroaurum(jp)?(\/|$)/i.test(path) || /^\/(channel|c|user)\//i.test(path)) return ["social", "youtube"];
        if (h === "youtu.be" || /^\/(watch|shorts|embed|live)(\/|$)/.test(path)) return ["video", "youtube"];
        return ["social", "youtube"];
      }
      if (hostMatch(h, "x.com") || hostMatch(h, "twitter.com")) return ["social", "x"];
      if (hostMatch(h, "tiktok.com")) return ["social", "tiktok"];
      if (hostMatch(h, "instagram.com")) return ["social", "instagram"];
      return ["other", h.replace(/^www\./, "")];
    }
    document.addEventListener("click", function (e) {
      try {
        if (e.button > 1) return;
        const t = e.target;
        const a = t && t.closest ? t.closest("a[href]") : null;
        if (!a) return;
        const raw = a.getAttribute("href") || "";
        if (!raw || raw.charAt(0) === "#" || /^(mailto|tel|javascript):/i.test(raw)) return;
        const u = new URL(a.href, location.href);
        if (!/^https?:$/.test(u.protocol)) return;
        const isInternal = u.origin === location.origin || SITE_HOSTS.indexOf(u.hostname) >= 0;
        if (isInternal) {
          const to = internalTarget(u);
          if (!to) return;
          const fromDir = (location.pathname.match(/^\/(kr|jp|en)\//) || [])[1];
          const toDir = (u.pathname.match(/^\/(kr|jp|en)\//) || [])[1];
          // 同一页面的三语切换不算作品入口
          if (slugOf(u.pathname) === PAGE_SLUG && fromDir && toDir && fromDir !== toDir) return;
          aaTrack("work_entry_click", {
            from_type: PAGE_TYPE, from_slug: PAGE_SLUG,
            to_type: to.to_type, to_slug: to.to_slug, lang: LANG
          });
          return;
        }
        const o = outbound(u);
        const newTab = a.target === "_blank" || e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1;
        aaTrack("outbound_click", {
          category: o[0], platform: o[1], page_type: PAGE_TYPE, page_slug: PAGE_SLUG,
          target_host: u.hostname, lang: LANG
        }, { leaving: !newTab });
      } catch (err) {}
    }, true);
  } catch (e) { /* silent */ }
})();
