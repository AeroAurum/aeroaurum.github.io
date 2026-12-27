/* V2.2 topic bridge (ORE-A Dance Line "Still Pulse").
   Runs after the director-approved DC01 script (dance.js) and only adds site integration:
   - directory language wins: /kr/ /jp/ /en/ -> ko / ja / en (legacy ?lang= honoured only without a language directory)
   - KR / JP / EN switch navigates to the same topic page in the other language directory and keeps the
     selected beat, member, film filter and scroll position
   - ORE-A return links (top + footer) point to the same-language world-orea.html#dance
   - poster export: if the frame image or a font is not ready / fails, show a recoverable message instead of failing silently */
(function () {
  'use strict';
  var DIR2LANG = { kr: 'ko', jp: 'ja', en: 'en' }, LANG2DIR = { ko: 'kr', ja: 'jp', en: 'en' };
  var PAGE = 'orea-dance.html', GROUP = '#dance', KEY = 'aa-v22-dance-handoff';
  var m = location.pathname.match(/\/(kr|jp|en)\/[^\/]*$/);
  var dir = m ? m[1] : null;
  var q = new URLSearchParams(location.search).get('lang');
  var want = dir ? DIR2LANG[dir] : (['ko', 'ja', 'en'].indexOf(q) >= 0 ? q : 'en');
  if (want !== lang) language(want);

  function fixLinks() {
    var w = document.getElementById('world');
    if (w) w.setAttribute('href', 'world-orea.html' + GROUP);
    var top = document.querySelector('.v22-back');
    if (top) top.setAttribute('href', 'world-orea.html' + GROUP);
  }
  fixLinks();

  function snapshot() { return { n: n, member: member, filter: filter, x: window.scrollX, y: window.scrollY }; }
  function apply(s) {
    if (!s) return;
    if (['roxy', 'zean', 'ruke'].indexOf(s.member) >= 0) select(s.member);
    if (Number.isInteger(s.filter) && s.filter >= 0 && s.filter < 6) show(s.filter);
    if (Number.isInteger(s.n) && s.n >= 1 && s.n <= 8) frame(s.n);
    var y = +s.y || 0, x = +s.x || 0;
    var jump = function () { window.scrollTo({ left: x, top: y, behavior: 'instant' }); };
    jump();
    setTimeout(jump, 260);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(jump, 0); });
  }
  try {
    var raw = sessionStorage.getItem(KEY);
    if (raw) {
      sessionStorage.removeItem(KEY);
      var nav = (performance.getEntriesByType('navigation')[0] || {}).type;
      var data = JSON.parse(raw);
      if (nav !== 'reload' && data && data.page === PAGE && Date.now() - data.t < 60000) apply(data.state);
    }
  } catch (e) {}

  all('.langs button').forEach(function (b) {
    b.onclick = function () {
      var target = LANG2DIR[b.lang];
      if (!target || !dir || target === dir) { if (b.lang !== lang) { language(b.lang); fixLinks(); } return; }
      stop();
      try { sessionStorage.setItem(KEY, JSON.stringify({ page: PAGE, t: Date.now(), state: snapshot() })); } catch (e) {}
      location.href = '/' + target + '/' + PAGE + location.hash;
    };
  });

  // export recovery: DC01 awaits decode() without rejection handling
  var saveBtn = document.querySelector('.save');
  var base = saveBtn.onclick;
  var MSG = { en: 'Poster not ready. Tap Save poster again.', ko: '포스터를 준비하지 못했어요. 포스터 저장을 다시 눌러 주세요.', ja: 'ポスターを準備できませんでした。もう一度「ポスター保存」を押してください。' };
  var note = document.createElement('p');
  note.className = 'v22-export-note';
  note.setAttribute('role', 'status');
  note.hidden = true;
  saveBtn.parentNode.appendChild(note);
  saveBtn.onclick = async function () {
    note.hidden = true;
    saveBtn.disabled = true;
    try { await base(); }
    catch (e) { note.textContent = MSG[lang] || MSG.en; note.hidden = false; }
    finally { saveBtn.disabled = false; }
  };
})();
