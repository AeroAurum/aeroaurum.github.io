/* V2.3 RC1 ORE-A VOCAL LINE — THE LISTENING COUNTER. Adapted from delivery prototype. */
(function(){
"use strict";
const PAGE_LANG = (function(){ const d = document.documentElement.getAttribute("data-vocal-lang"); if (d && ["kr","jp","en"].includes(d)) return d; const m = location.pathname.match(/\/(kr|jp|en)\//); return m ? m[1] : "kr"; })();

    const FALLBACK_CATALOG = null; // embedded duplicate ledger removed; /data/vocal-catalog.json is the only source

    const UI_COPY = {
      en: {
        navPrelude: "01 Prelude", navVerse: "02 Console", navChorus: "03 Rooms", navBridge: "04 Living Room", navOutro: "05 Outro",
        preludeKicker: "01 · PRELUDE · PUSH THE DOOR",
        heroTitle: "THE LISTENING COUNTER",
        heroSub: "Three wired headphones on a light wood counter. No autoplay, no biography required — sit down and press play on whichever voice catches you first.",
        rotateOrder: "↻ Rotate Curatorial Order",
        counterRailLeft: "THREE WIRED HEADPHONES · EQUAL FOOTING · ZERO AUTOPLAY",
        counterRailRight: "AFTERNOON → LATE NIGHT · SINGLE AUDIO ENGINE",
        verseKicker: "02 · VERSE · VOICE DISTANCE CONSOLE",
        verseTitle: "How close do you want the voice?",
        verseLead: "Choose a listening distance and an hour. Each voice moves across rooms — nobody is locked to a single distance.",
        distanceLabel: "CURATORIAL DISTANCE",
        hourLabel: "OPTIONAL HOUR SCENE",
        seqTitle: "3-CHANNEL SEQUENTIAL COMPARE (NO OVERLAP)",
        seqStart: "▶ Play 1 → 2 → 3",
        seqStop: "■ Stop Sequence",
        chorusKicker: "03 · CHORUS · THREE MUSIC ROOMS",
        chorusTitle: "Three voices, three separate rooms.",
        chorusLead: "Three curated signature tracks per room — real covers, verified live previews where cleared, official MVs, and direct paths to full albums.",
        archiveSummary: "FULL VERIFIED DISCOGRAPHY ARCHIVE (16 PUBLIC RELEASES · AEROAURUM.COM)",
        bridgeKicker: "04 · BRIDGE · THE LIVING ROOM",
        bridgeTitle: "Where the three doors meet.",
        outroKicker: "05 · OUTRO · TAKE ONE SONG HOME",
        outroTitle: "Leave a marker for next time.",
        outroLead: "Copy a direct coordinate back to the exact song you paused on, or keep a quiet local list of tracks to revisit.",
        coordLabel: "TRACK RETURN-VISIT COORDINATE",
        coordDesc: "Bookmark or copy this address to return directly to your current counter seat and track.",
        copyCoord: "Copy Return Coordinate",
        copied: "Coordinate copied.",
        collectionLabel: "LISTENING COLLECTION LIST",
        collectionEmpty: "No saved tracks yet. Tap '+ Save' on any song to keep it here for your next visit.",
        backMain: "← AeroAurum Home", backOrea: "ORE-A World", linkRap: "Rap Unit · Late Checkout", linkDance: "Dance Unit · Still Pulse",
        playPreview: "▶ Play Preview", pausePreview: "❚❚ Pause", previewBadge: "Preview", releasePage: "Release Page ↗", audioUnavailable: "Preview unavailable — use the official MV / streaming links",
        save: "+ Save", saved: "✓ Saved", remove: "Remove", watchMv: "Official MV ↗", artistPage: "Artist Profile ↗",
        watchYoutube: "Watch Official Video on YouTube ↗",
        playerIdle: "Ready at the counter — select any voice to listen",
        fullTrack: "Full Track ↗"
      },
      kr: {
        navPrelude: "01 프렐류드", navVerse: "02 청음대", navChorus: "03 세 개의 방", navBridge: "04 거실", navOutro: "05 아웃트로",
        preludeKicker: "01 · PRELUDE · 문을 열고",
        heroTitle: "THE LISTENING COUNTER",
        heroSub: "밝은 원목 카운터 위에 놓인 세 개의 유선 헤드폰. 자동 재생도 긴 소개도 없습니다. 먼저 마음이 닿는 목소리의 재생 버튼을 눌러보세요.",
        rotateOrder: "↻ 큐레이션 순서 돌리기",
        counterRailLeft: "세 개의 유선 헤드폰 · 동등한 입구 · 자동 재생 없음",
        counterRailRight: "오후에서 심야까지 · 단일 음원 엔진",
        verseKicker: "02 · VERSE · 보이스 디스턴스 콘솔",
        verseTitle: "목소리가 얼마나 가까이 오길 원하나요?",
        verseLead: "청음 거리와 시간대를 골라보세요. 세 사람 중 누구도 한 거리에 고정되지 않으며, 곡에 따라 서로 다른 거리로 다가옵니다.",
        distanceLabel: "큐레이션 성거리",
        hourLabel: "선택 시간대",
        seqTitle: "3채널 순차 대조 청음 (동시 중첩 금지)",
        seqStart: "▶ 1 → 2 → 3 순차 재생",
        seqStop: "■ 순차 재생 멈춤",
        chorusKicker: "03 · CHORUS · 세 개의 음악 방",
        chorusTitle: "세 목소리, 세 개의 독립된 방.",
        chorusLead: "각 방마다 대표곡 세 곡만 정갈하게 골랐습니다. 실제 앨범 커버와 검증된 공식 프리뷰, 오피셜 MV, 전곡 감상 경로를 바로 잇습니다.",
        archiveSummary: "공식 공개 디스코그래피 전체 보기 (16개 정식 발매 · AEROAURUM.COM)",
        bridgeKicker: "04 · BRIDGE · 세 사람의 거실",
        bridgeTitle: "세 방의 문이 한 거실에서 만날 때.",
        outroKicker: "05 · OUTRO · 한 곡을 데려가기",
        outroTitle: "다음에 다시 앉을 자리를 남겨두세요.",
        outroLead: "방금 멈춘 곡으로 바로 돌아오는 좌표를 복사하거나, 다시 듣고 싶은 곡을 청음 보관함에 담아둘 수 있습니다.",
        coordLabel: "곡 회방 좌표 (RETURN COORDINATE)",
        coordDesc: "이 주소를 저장하거나 복사하면 지금 선택한 자리와 곡으로 바로 돌아옵니다.",
        copyCoord: "회방 좌표 복사",
        copied: "좌표가 복사되었습니다.",
        collectionLabel: "청음 보관함 (COLLECTION LIST)",
        collectionEmpty: "아직 담아둔 곡이 없습니다. 마음에 남은 곡에서 '+ 담기'를 눌러 보관해 보세요.",
        backMain: "← AeroAurum 홈", backOrea: "ORE-A 월드", linkRap: "랩 유닛 · Late Checkout", linkDance: "댄스 유닛 · Still Pulse",
        playPreview: "▶ 미리듣기", pausePreview: "❚❚ 일시정지", previewBadge: "미리듣기", releasePage: "발매 페이지 ↗", audioUnavailable: "미리듣기를 재생할 수 없습니다 — 공식 MV / 스트리밍 링크를 이용해 주세요",
        save: "+ 담기", saved: "✓ 보관됨", remove: "삭제", watchMv: "오피셜 MV ↗", artistPage: "아티스트 페이지 ↗",
        watchYoutube: "YouTube에서 공식 영상 보기 ↗",
        playerIdle: "카운터가 열려 있습니다 — 듣고 싶은 목소리를 선택하세요",
        fullTrack: "전곡 듣기 ↗"
      },
      jp: {
        navPrelude: "01 プレリュード", navVerse: "02 試聴台", navChorus: "03 三つの部屋", navBridge: "04 リビング", navOutro: "05 アウトロ",
        preludeKicker: "01 · PRELUDE · 扉を押す",
        heroTitle: "THE LISTENING COUNTER",
        heroSub: "明るい木製カウンターに並ぶ三つの有線ヘッドホン。自動再生も長い説明もありません。気になった声から、自分の手で再生を押してください。",
        rotateOrder: "↻ 並び順をローテーション",
        counterRailLeft: "三つの有線ヘッドホン · 対等な入口 · 自動再生なし",
        counterRailRight: "午後から深夜まで · 単一音源エンジン",
        verseKicker: "02 · VERSE · ボイス・ディスタンス・コンソール",
        verseTitle: "どのくらいの距離で声を聴きますか？",
        verseLead: "声の距離と時間帯を選んでみてください。三人の誰も一つの距離に固定されず、曲ごとに心地よい距離が変わります。",
        distanceLabel: "キュレーション距離",
        hourLabel: "時間帯シーン（任意）",
        seqTitle: "3チャンネル順次聴き比べ（同時再生なし）",
        seqStart: "▶ 1 → 2 → 3 順に聴く",
        seqStop: "■ 順次再生を止める",
        chorusKicker: "03 · CHORUS · 三つの音楽の部屋",
        chorusTitle: "三つの声、三つの部屋。",
        chorusLead: "各部屋に代表曲3曲を厳選。実物ジャケット、検証済みの公式プレビュー、公式MV、そしてフル音源への導線を静かに整えました。",
        archiveSummary: "公式ディスコグラフィ一覧を開く（全16作品 · AEROAURUM.COM）",
        bridgeKicker: "04 · BRIDGE · 三人のリビング",
        bridgeTitle: "三つの扉がつながる場所。",
        outroKicker: "05 · OUTRO · 一曲を持ち帰る",
        outroTitle: "また戻るための目印を残す。",
        outroLead: "立ち止まった曲へすぐ戻れる座標をコピーしたり、もう一度聴きたい曲をリストに保存できます。",
        coordLabel: "再訪座標（RETURN COORDINATE）",
        coordDesc: "このアドレスを保存・コピーすると、現在の席と曲へそのまま戻れます。",
        copyCoord: "再訪座標をコピー",
        copied: "座標をコピーしました。",
        collectionLabel: "試聴コレクションリスト",
        collectionEmpty: "まだ保存された曲はありません。気になった曲の「+ 保存」を押して残せます。",
        backMain: "← AeroAurum ホーム", backOrea: "ORE-A ワールド", linkRap: "ラップユニット · Late Checkout", linkDance: "ダンスユニット · Still Pulse",
        playPreview: "▶ 試聴する", pausePreview: "❚❚ 一時停止", previewBadge: "試聴", releasePage: "リリース ページ ↗", audioUnavailable: "試聴を再生できません — 公式MV / ストリーミングのリンクをご利用ください",
        save: "+ 保存", saved: "✓ 保存済", remove: "削除", watchMv: "公式MV ↗", artistPage: "アーティスト詳細 ↗",
        watchYoutube: "YouTubeで公式映像を見る ↗",
        playerIdle: "カウンターでお待ちしています — 聴きたい声を選んでください",
        fullTrack: "フル音源へ ↗"
      }
    };

    const state = {
      catalog: null,
      lang: PAGE_LANG,
      memberOrder: ["mia", "gyurin", "chanya"],
      distance: "close",
      hour: "15:00",
      activeTrackId: "gyurin-wish-stones",
      playingTrackId: null,
      isPlaying: false,
      seqActive: false,
      seqIndex: 0,
      screeningId: "quartz-sugar-detox",
      collection: []
    };

    const audioEl = document.getElementById("counterAudio");
    const STORAGE_KEY = "aeroaurum_listening_counter_collection_v1";

    function t(key) {
      return (UI_COPY[state.lang] && UI_COPY[state.lang][key]) || UI_COPY.en[key] || key;
    }

    function allTracks() {
      const m = state.catalog.members;
      return [...m.mia.signatureTracks, ...m.gyurin.signatureTracks, ...m.chanya.signatureTracks];
    }

    function getTrack(id) {
      return allTracks().find(x => x.id === id) || allTracks()[0];
    }

    function formatSec(sec) {
      if (!sec || !isFinite(sec)) return "0:00";
      const s = Math.floor(sec);
      return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
    }

    function loadCollection() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) state.collection = parsed;
        }
      } catch (e) {}
    }

    function saveCollection() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.collection)); } catch (e) {}
    }

    function toggleSaveTrack(trackId) {
      const idx = state.collection.indexOf(trackId);
      if (idx >= 0) state.collection.splice(idx, 1);
      else state.collection.unshift(trackId);
      saveCollection();
      renderAll();
    }

    function updateHashCoordinate() {
      const hash = "#track=" + encodeURIComponent(state.activeTrackId) +
                   "&lang=" + encodeURIComponent(PAGE_LANG) +
                   "&dist=" + encodeURIComponent(state.distance) +
                   "&hour=" + encodeURIComponent(state.hour);
      try { history.replaceState(null, "", hash); } catch (e) {}
      const fullUrl = (location.origin && location.origin !== "null" ? location.origin + location.pathname : "THE_LISTENING_COUNTER_Final_Prototype.html") + hash;
      const el = document.getElementById("coordCode");
      if (el) el.textContent = fullUrl;
    }

    function applyHashCoordinate() {
      const raw = (location.hash || "").replace(/^#/, "");
      if (!raw) return;
      const params = new URLSearchParams(raw);
      const lang = params.get("lang");
      const dist = params.get("dist");
      const hour = params.get("hour");
      const track = params.get("track");
      // language is fixed by the page path (/{kr|jp|en}/orea-vocal.html); hash lang is informational only
      if (dist && state.catalog.voiceDistanceMatrix.assignments[dist]) state.distance = dist;
      if (hour && ["15:00", "18:30", "01:40"].includes(hour)) state.hour = hour;
      if (track && allTracks().some(x => x.id === track)) state.activeTrackId = track;
    }

    const PREVIEW_ORDER = ["mia-where-he-sat", "gyurin-wish-stones", "chanya-long-shadow"];
    window.__aaMediaSession = { supported: ("mediaSession" in navigator) && typeof MediaMetadata !== "undefined", handlers: {}, metadata: null };

    function previewNeighbours(trackId, step) {
      const playable = PREVIEW_ORDER.filter(id => { const x = getTrack(id); return x && x.audioUrl; });
      if (!playable.length) return null;
      let i = playable.indexOf(trackId);
      if (i < 0) i = 0;
      return playable[(i + step + playable.length) % playable.length];
    }

    function setMsHandler(name, fn) {
      try {
        navigator.mediaSession.setActionHandler(name, fn);
        window.__aaMediaSession.handlers[name] = !!fn;
      } catch (e) { window.__aaMediaSession.handlers[name] = false; }
    }

    function setupMediaSession() {
      if (!("mediaSession" in navigator)) return;
      setMsHandler("play", () => {
        aaTrigger = "media_session";
        const id = state.playingTrackId || (getTrack(state.activeTrackId).audioUrl ? state.activeTrackId : PREVIEW_ORDER[0]);
        if (id) playTrack(id);
      });
      setMsHandler("pause", () => pauseAudio());
      setMsHandler("stop", () => pauseAudio());
      setMsHandler("previoustrack", () => { const id = previewNeighbours(state.playingTrackId || state.activeTrackId, -1); if (id) { aaTrigger = "media_session"; playTrack(id, true); } });
      setMsHandler("nexttrack", () => { const id = previewNeighbours(state.playingTrackId || state.activeTrackId, 1); if (id) { aaTrigger = "media_session"; playTrack(id, true); } });
    }

    function updateMediaSession(track) {
      if (!("mediaSession" in navigator) || !track) return;
      const member = state.catalog.members[track.memberId];
      try {
        if (typeof MediaMetadata !== "undefined") {
          const cover = new URL(track.coverUrl, location.href).href;
          navigator.mediaSession.metadata = new MediaMetadata({
            title: track.title[state.lang] || track.title.en,
            artist: member.name + " · ORE-A Vocal Line",
            album: track.releaseTitle,
            artwork: [{ src: cover, sizes: "512x512", type: "image/jpeg" }]
          });
          const md = navigator.mediaSession.metadata;
          window.__aaMediaSession.metadata = md ? { title: md.title, artist: md.artist, album: md.album, artwork: [...md.artwork].map(a => a.src) } : null;
        }
      } catch (e) {}
      try { navigator.mediaSession.playbackState = state.isPlaying ? "playing" : "paused"; } catch (e) {}
    }

    // V2.3.1 analytics hooks (no-op if /js/aa-metrics.js is absent; never throws)
    let aaTrigger = "manual";
    function aaP(kind, args) {
      try {
        if (window.aaPreview && typeof window.aaPreview[kind] === "function") window.aaPreview[kind].apply(null, args);
        else (window.__aaPreviewQueue = window.__aaPreviewQueue || []).push([kind, args]);
      } catch (e) {}
    }

    function pauseAudio() {
      aaP("pause", ["vocal", state.playingTrackId]);
      audioEl.pause();
      state.isPlaying = false;
      state.seqActive = false;
      renderAll();
      updateMediaSession(getTrack(state.playingTrackId || state.activeTrackId));
    }

    function playTrack(trackId, fromSequence = false) {
      const track = getTrack(trackId);
      state.activeTrackId = track.id;
      if (!fromSequence) state.seqActive = false;

      if (!track.audioUrl) {
        audioEl.pause();
        state.isPlaying = false;
        state.playingTrackId = null;
        updateHashCoordinate();
        renderAll();
        return;
      }

      if (state.playingTrackId === track.id && state.isPlaying && !fromSequence) {
        pauseAudio();
        return;
      }

      const wantSrc = new URL(track.audioUrl, location.href).href;
      if (audioEl.getAttribute("src") === null || audioEl.src !== wantSrc) {
        audioEl.pause();
        audioEl.src = track.audioUrl;
      }
      audioEl.currentTime = 0;
      state.playingTrackId = track.id;
      const aaTrig = aaTrigger;
      aaTrigger = "manual";
      audioEl.play().then(() => {
        aaP("play", ["vocal", track.id, aaTrig]);
        state.isPlaying = true;
        updateMediaSession(track);
        updateHashCoordinate();
        renderAll();
      }).catch(() => {
        state.isPlaying = false;
        renderAll();
      });
    }

    function toggleSequence() {
      if (state.seqActive) {
        pauseAudio();
        return;
      }
      state.seqActive = true;
      state.seqIndex = 0;
      aaTrigger = "sequence";
      const order = state.catalog.voiceDistanceMatrix.sequentialCompareOrder;
      playTrack(order[0], true);
    }

    audioEl.addEventListener("timeupdate", () => {
      if (state.playingTrackId) aaP("progress", ["vocal", state.playingTrackId, audioEl.currentTime, audioEl.duration]);
      const range = document.getElementById("playerRange");
      const timeEl = document.getElementById("playerTime");
      if (audioEl.duration && isFinite(audioEl.duration)) {
        range.value = String((audioEl.currentTime / audioEl.duration) * 100);
        timeEl.textContent = formatSec(audioEl.currentTime) + " / " + formatSec(audioEl.duration);
      }
    });

    audioEl.addEventListener("error", () => {
      if (!audioEl.getAttribute("src")) return;
      state.isPlaying = false;
      state.seqActive = false;
      const n = document.getElementById("playerTrackName");
      if (n) n.textContent = t("audioUnavailable");
    });

    audioEl.addEventListener("playing", () => {
      try { if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "playing"; } catch (e) {}
    });

    audioEl.addEventListener("ended", () => {
      if (state.playingTrackId) aaP("ended", ["vocal", state.playingTrackId, audioEl.duration]);
      if (state.seqActive) {
        const order = state.catalog.voiceDistanceMatrix.sequentialCompareOrder;
        if (state.seqIndex + 1 < order.length) {
          state.seqIndex += 1;
          aaTrigger = "sequence";
          playTrack(order[state.seqIndex], true);
          return;
        }
      }
      state.isPlaying = false;
      state.seqActive = false;
      renderAll();
    });

    document.getElementById("playerRange").addEventListener("input", (e) => {
      if (audioEl.duration && isFinite(audioEl.duration)) {
        audioEl.currentTime = (Number(e.target.value) / 100) * audioEl.duration;
      }
    });

    document.getElementById("playerToggleBtn").addEventListener("click", () => {
      const active = getTrack(state.activeTrackId);
      if (state.isPlaying) pauseAudio();
      else if (state.playingTrackId && getTrack(state.playingTrackId).audioUrl) playTrack(state.playingTrackId);
      else if (active.audioUrl) playTrack(active.id);
    });

    document.getElementById("playerSaveBtn").addEventListener("click", () => {
      toggleSaveTrack(state.activeTrackId);
    });

    document.getElementById("rotateOrderBtn").addEventListener("click", () => {
      state.memberOrder.push(state.memberOrder.shift());
      renderPrelude();
    });

    document.getElementById("seqPlayBtn").addEventListener("click", toggleSequence);

    document.getElementById("copyCoordBtn").addEventListener("click", () => {
      const text = document.getElementById("coordCode").textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      const fb = document.getElementById("copyFeedback");
      fb.textContent = t("copied");
      setTimeout(() => { fb.textContent = ""; }, 2400);
    });

    function syncLangLinks() {
      document.querySelectorAll("a.lang-btn").forEach(a => {
        a.setAttribute("href", "/" + a.dataset.lang + "/orea-vocal.html" + (location.hash || ""));
      });
    }
    window.addEventListener("hashchange", syncLangLinks);

    function quoteHtml(tr, cls) {
      const q = tr.lyricQuote && tr.lyricQuote[state.lang];
      return q ? `<p class="${cls}">“${q}”</p>` : "";
    }

    function renderStaticI18n() {
      document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (key) el.textContent = t(key);
      });
      document.querySelectorAll(".lang-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.lang === state.lang);
      });
      const langPath = state.lang;
      document.getElementById("linkMainSite").href = "/" + langPath + "/";
      document.getElementById("linkOreaWorld").href = "/" + langPath + "/world-orea.html#vocal";
      document.getElementById("linkOreaRap").href = "/" + langPath + "/orea-rap.html";
      document.getElementById("linkOreaDance").href = "/" + langPath + "/orea-dance.html";
      syncLangLinks();
    }

    function renderPrelude() {
      const grid = document.getElementById("stoolGrid");
      grid.innerHTML = "";
      state.memberOrder.forEach((mId, idx) => {
        const m = state.catalog.members[mId];
        const leadTrack = m.signatureTracks[0];
        const playing = state.isPlaying && state.playingTrackId === leadTrack.id;
        const saved = state.collection.includes(leadTrack.id);

        const card = document.createElement("article");
        card.className = "stool-card" + (playing ? " is-playing" : "");
        card.innerHTML = `
          <div class="headphone-row">
            <span class="stool-index">STOOL 0${idx + 1} · ${m.name}</span>
            <svg class="hp-svg" viewBox="0 0 48 26" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
              <path d="M8 17v-3a16 16 0 0 1 32 0v3" />
              <rect x="4" y="14" width="6" height="9" rx="2.5" />
              <rect x="38" y="14" width="6" height="9" rx="2.5" />
              <path d="M10 23c2 2 6 2 10 1" stroke-dasharray="2 2" />
            </svg>
          </div>
          <div class="sleeve-wrap">
            <img src="${leadTrack.coverUrl}" alt="${m.name} — ${leadTrack.releaseTitle}" loading="eager" />
          </div>
          <div class="stool-meta">
            <div class="stool-artist">
              <strong>${m.nameLocal[state.lang]}</strong>
              <span class="stool-index">${leadTrack.audioDurationSec}s</span>
            </div>
            <div class="stool-track">${leadTrack.title[state.lang]}</div>
            <p class="stool-hook">“${m.preludeHook[state.lang]}”</p>
          </div>
          <div class="stool-actions">
            <button class="btn-play ${playing ? "playing" : ""}" type="button" data-play="${leadTrack.id}">
              ${playing ? t("pausePreview") : t("playPreview")}
            </button>
            <button class="btn-ghost ${saved ? "saved" : ""}" type="button" data-save="${leadTrack.id}">
              ${saved ? t("saved") : t("save")}
            </button>
          </div>
        `;
        grid.appendChild(card);
      });
    }

    function renderConsole() {
      const mx = state.catalog.voiceDistanceMatrix;
      const distPills = document.getElementById("distancePills");
      distPills.innerHTML = "";
      mx.distances.forEach(d => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "console-pill" + (state.distance === d.id ? " active" : "");
        b.textContent = d.label[state.lang];
        b.addEventListener("click", () => {
          state.distance = d.id;
          state.activeTrackId = mx.assignments[state.distance][state.hour];
          updateHashCoordinate();
          renderAll();
        });
        distPills.appendChild(b);
      });

      const curDistObj = mx.distances.find(d => d.id === state.distance);
      document.getElementById("distanceDesc").textContent = curDistObj ? curDistObj.desc[state.lang] : "";
      document.getElementById("metaphorNote").textContent = mx.curatorialNote[state.lang];

      const hourPills = document.getElementById("hourPills");
      hourPills.innerHTML = "";
      mx.hours.forEach(h => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "console-pill" + (state.hour === h.id ? " active" : "");
        b.textContent = h.label[state.lang];
        b.addEventListener("click", () => {
          state.hour = h.id;
          state.activeTrackId = mx.assignments[state.distance][state.hour];
          updateHashCoordinate();
          renderAll();
        });
        hourPills.appendChild(b);
      });

      const seqBtn = document.getElementById("seqPlayBtn");
      seqBtn.textContent = state.seqActive ? t("seqStop") : t("seqStart");
      const seqSteps = document.getElementById("seqSteps");
      seqSteps.innerHTML = "";
      mx.sequentialCompareOrder.forEach((tid, idx) => {
        const tr = getTrack(tid);
        const m = state.catalog.members[tr.memberId];
        const div = document.createElement("div");
        div.className = "seq-step" + (state.seqActive && state.seqIndex === idx ? " active" : "");
        div.textContent = (idx + 1) + ". " + m.name;
        seqSteps.appendChild(div);
      });

      const trackId = mx.assignments[state.distance][state.hour];
      const track = getTrack(trackId);
      const member = state.catalog.members[track.memberId];
      const playing = state.isPlaying && state.playingTrackId === track.id;
      const saved = state.collection.includes(track.id);
      const firstStream = Object.values(track.streaming || {})[0];

      const readout = document.getElementById("consoleReadout");
      readout.innerHTML = `
        <div class="readout-head">
          <img class="readout-cover" src="${track.coverUrl}" alt="${track.releaseTitle}" />
          <div>
            <span class="readout-badge" style="background:${member.theme.surface};color:${member.theme.accent};">
              ${member.name} · ${state.hour}
            </span>
            <h3 class="readout-title">${track.title[state.lang]}</h3>
            <p class="readout-sub">${track.releaseTitle} (${track.releaseFormat} · ${track.releaseDate})</p>
          </div>
        </div>
        ${quoteHtml(track, "readout-quote")}
        ${track.audioUrl ? `<div class="status-pill">
          <span class="status-dot"></span>
          <span>${t("previewBadge")} · ${track.audioDurationSec}s</span>
        </div>` : ""}
        <div class="track-actions" style="margin-top:auto;">
          ${track.audioUrl
            ? `<button class="btn-play ${playing ? "playing" : ""}" style="flex:0 1 auto;" type="button" data-play="${track.id}">${playing ? t("pausePreview") : t("playPreview")}</button>`
            : ""
          }
          <button class="btn-ghost ${saved ? "saved" : ""}" type="button" data-save="${track.id}">${saved ? t("saved") : t("save")}</button>
          ${track.mvUrl ? `<a class="btn-ghost" href="${track.mvUrl}" target="_blank" rel="noopener">${t("watchMv")}</a>` : ""}
          ${firstStream ? `<a class="btn-ghost" href="${firstStream}" target="_blank" rel="noopener">Apple Music ↗</a>` : ""}
          ${track.audioUrl ? "" : `<a class="btn-ghost" href="release-${track.releaseId}.html">${t("releasePage")}</a>`}
        </div>
      `;
    }

    function renderRooms() {
      const stack = document.getElementById("roomsStack");
      stack.innerHTML = "";
      ["mia", "gyurin", "chanya"].forEach(mId => {
        const m = state.catalog.members[mId];
        const sec = document.createElement("article");
        sec.className = "member-room";
        sec.dataset.member = mId;

        const tracksHtml = m.signatureTracks.map(tr => {
          const playing = state.isPlaying && state.playingTrackId === tr.id;
          const saved = state.collection.includes(tr.id);
          const streamLinks = Object.entries(tr.streaming || {}).slice(0, 2).map(([k, url]) => {
            const label = k === "apple_music" ? "Apple Music ↗" : (k === "spotify" ? "Spotify ↗" : (k === "deezer" ? "Deezer ↗" : "Stream ↗"));
            return `<a class="btn-ghost" href="${url}" target="_blank" rel="noopener">${label}</a>`;
          }).join("");

          return `
            <div class="track-card ${playing ? "is-playing" : ""}">
              <img class="track-cover" src="${tr.coverUrl}" alt="${tr.releaseTitle}" loading="lazy" />
              <div class="track-main">
                <div class="track-top">
                  <div>
                    <h4 class="track-title">${tr.title[state.lang]}</h4>
                    <div class="track-album">${tr.releaseTitle} · ${tr.releaseFormat} · ${tr.releaseDate}</div>
                  </div>
                  <button class="btn-ghost ${saved ? "saved" : ""}" type="button" data-save="${tr.id}">${saved ? t("saved") : t("save")}</button>
                </div>
                ${quoteHtml(tr, "track-quote")}
                <div class="track-actions">
                  ${tr.audioUrl
                    ? `<button class="btn-play ${playing ? "playing" : ""}" style="flex:0 1 auto;padding:8px 14px;" type="button" data-play="${tr.id}">${playing ? t("pausePreview") : t("playPreview")}</button>`
                    : ""
                  }
                  ${tr.mvUrl ? `<a class="btn-ghost" href="${tr.mvUrl}" target="_blank" rel="noopener">${t("watchMv")}</a>` : ""}
                  ${streamLinks}
                  ${tr.audioUrl ? "" : `<a class="btn-ghost" href="release-${tr.releaseId}.html">${t("releasePage")}</a>`}
                </div>
              </div>
            </div>
          `;
        }).join("");

        sec.innerHTML = `
          <div class="room-aside">
            <img class="room-portrait" src="${m.portraitUrl}" alt="${m.name}" loading="lazy" />
            <div class="room-tag" style="color:${m.theme.accent};">${m.roomTag[state.lang]}</div>
            <h3 class="room-name">${m.nameLocal[state.lang]}</h3>
            <p class="room-copy">${m.roomCopy[state.lang]}</p>
            <div>
              <a class="btn-ghost" href="${m.artistPage[state.lang]}" target="_blank" rel="noopener">${t("artistPage")}</a>
            </div>
          </div>
          <div class="room-tracks">${tracksHtml}</div>
        `;
        stack.appendChild(sec);
      });

      const archGrid = document.getElementById("archiveGrid");
      archGrid.innerHTML = state.catalog.fullDiscography.map(r => `
        <div class="archive-item">
          <img src="${r.coverUrl}" alt="${r.title}" loading="lazy" />
          <div style="font-family:var(--mono);font-size:10px;color:var(--ink-muted);text-transform:uppercase;">${r.artist} · ${r.releaseDate}</div>
          <strong style="font-size:13px;line-height:1.3;">${r.title}</strong>
          <a class="btn-ghost" style="padding:5px 10px;font-size:11px;margin-top:auto;" href="${r.links.apple_music || r.releasePage}" target="_blank" rel="noopener">${r.format} (${r.trackCount}) ↗</a>
        </div>
      `).join("");
    }

    function renderBridge() {
      const lr = state.catalog.livingRoom;
      document.getElementById("livingRoomIntro").textContent = lr.intro[state.lang];
      const active = lr.screenings.find(s => s.id === state.screeningId) || lr.screenings[0];

      document.getElementById("screeningStage").innerHTML = `
        <div class="screening-thumb-wrap">
          <img src="https://i.ytimg.com/vi/${active.youtubeId}/hqdefault.jpg" alt="${active.title[state.lang]}" />
        </div>
        <div class="screening-body">
          <span class="act-kicker" style="margin:0;">${active.tag[state.lang]} · ${active.date}</span>
          <h3 style="font-family:var(--serif);font-size:28px;font-weight:600;margin:0;line-height:1.15;">${active.title[state.lang]}</h3>
          <p style="margin:0;font-size:14px;color:var(--ink-muted);">${active.note[state.lang]}</p>
          <div style="padding-top:6px;">
            <a class="btn-play" style="display:inline-flex;flex:none;text-decoration:none;" href="${active.url}" target="_blank" rel="noopener">${t("watchYoutube")}</a>
          </div>
        </div>
      `;

      const list = document.getElementById("screeningList");
      list.innerHTML = "";
      lr.screenings.forEach(s => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "screening-pick" + (s.id === active.id ? " active" : "");
        b.innerHTML = `
          <span style="font-family:var(--mono);font-size:10px;letter-spacing:0.1em;color:var(--ink-muted);">${s.tag[state.lang]} · ${s.date}</span>
          <strong style="font-size:15px;">${s.title[state.lang]}</strong>
          <span style="font-size:12.5px;color:var(--ink-muted);">${s.note[state.lang]}</span>
        `;
        b.addEventListener("click", () => {
          state.screeningId = s.id;
          renderBridge();
        });
        list.appendChild(b);
      });

      const linerEl = document.getElementById("linerGrid");
      linerEl.hidden = !(lr.linerNotes && lr.linerNotes.length);
      linerEl.innerHTML = (lr.linerNotes || []).map(n => `
        <div class="liner-card">
          <div style="font-family:var(--mono);font-size:10px;letter-spacing:0.1em;margin-bottom:6px;color:var(--ink);">${n.label[state.lang]}</div>
          <div>${n.text[state.lang]}</div>
        </div>
      `).join("");
    }

    function renderOutroAndPlayer() {
      updateHashCoordinate();
      const colEl = document.getElementById("collectionList");
      if (!state.collection.length) {
        colEl.innerHTML = `<p style="margin:0;font-size:13.5px;color:var(--ink-muted);">${t("collectionEmpty")}</p>`;
      } else {
        colEl.innerHTML = state.collection.map(id => {
          const tr = getTrack(id);
          const m = state.catalog.members[tr.memberId];
          const firstStream = Object.values(tr.streaming || {})[0];
          return `
            <div class="collection-row">
              <div style="min-width:0;">
                <div style="font-family:var(--mono);font-size:10px;color:var(--ink-muted);">${m.name} · ${tr.releaseTitle}</div>
                <strong style="font-size:14px;">${tr.title[state.lang]}</strong>
              </div>
              <div style="display:flex;gap:6px;flex-shrink:0;">
                ${tr.audioUrl ? `<button class="btn-ghost" type="button" data-play="${tr.id}">▶</button>` : ""}
                ${firstStream ? `<a class="btn-ghost" href="${firstStream}" target="_blank" rel="noopener">↗</a>` : ""}
                <button class="btn-ghost" type="button" data-save="${tr.id}">${t("remove")}</button>
              </div>
            </div>
          `;
        }).join("");
      }

      const active = getTrack(state.activeTrackId);
      const member = state.catalog.members[active.memberId];
      const playerName = document.getElementById("playerTrackName");
      const playerBtn = document.getElementById("playerToggleBtn");
      const playerSave = document.getElementById("playerSaveBtn");
      const playerStream = document.getElementById("playerStreamLink");

      if (state.playingTrackId && state.isPlaying) {
        const pt = getTrack(state.playingTrackId);
        const pm = state.catalog.members[pt.memberId];
        playerName.textContent = pm.name + " — " + pt.title[state.lang];
        playerBtn.textContent = "❚❚";
      } else if (active) {
        playerName.textContent = member.name + " — " + active.title[state.lang];
        playerBtn.textContent = "▶";
      } else {
        playerName.textContent = t("playerIdle");
        playerBtn.textContent = "▶";
      }

      const saved = state.collection.includes(state.activeTrackId);
      playerSave.textContent = saved ? t("saved") : t("save");
      const firstStream = Object.values(active.streaming || {})[0];
      playerStream.href = firstStream || ("/" + state.lang + "/discography.html");
      playerStream.textContent = t("fullTrack");
    }

    function renderAll() {
      renderStaticI18n();
      renderPrelude();
      renderConsole();
      renderRooms();
      renderBridge();
      renderOutroAndPlayer();
    }

    document.addEventListener("click", (e) => {
      const playBtn = e.target.closest("[data-play]");
      if (playBtn) {
        playTrack(playBtn.getAttribute("data-play"));
        return;
      }
      const saveBtn = e.target.closest("[data-save]");
      if (saveBtn) {
        toggleSaveTrack(saveBtn.getAttribute("data-save"));
      }
    });

    async function init() {
      loadCollection();
      try {
        // Same content as /data/vocal-catalog.json, inlined at build time so the first paint is complete (no async layout shift).
        const inline = document.getElementById("vocal-catalog-data");
        if (!inline) throw new Error("catalog missing");
        const liveData = JSON.parse(inline.textContent);
        if (!liveData || !liveData.members) throw new Error("catalog malformed");
        state.catalog = liveData;
      } catch (e) {
        const box = document.createElement("p");
        box.className = "catalog-error";
        box.setAttribute("role", "alert");
        box.textContent = "Catalog unavailable — please use the official MV / streaming links below.";
        document.querySelector("main").prepend(box);
        document.querySelectorAll("[data-play]").forEach(b => b.disabled = true);
        return;
      }
      state.lang = PAGE_LANG;
      applyHashCoordinate();
      setupMediaSession();
      renderAll();
    }

    init();
  
})();
