/* V2.2 topic bridge (ORE-A Rap Line "Late Checkout").
   Runs after the director-approved DC01 scripts (catalog.js, rooms.js) and only adds site integration:
   - directory language wins: /kr/ /jp/ /en/ -> ko / ja / en (legacy ?lang= is honoured only without a language directory)
   - KR / JP / EN switch navigates to the same topic page in the other language directory and keeps the
     in-page state (held seconds, extensions, album/track, edit) and the scroll position; a reload resets it
   - ORE-A return links (top + footer) point to the same-language world-orea.html#rap
   No network reporting, no storage beyond one sessionStorage hand-off consumed on arrival. */
(function () {
  'use strict';
  var DIR2LANG = { kr: 'ko', jp: 'ja', en: 'en' }, LANG2DIR = { ko: 'kr', ja: 'jp', en: 'en' };
  var PAGE = 'orea-rap.html', GROUP = '#rap', KEY = 'aa-v22-rap-handoff';
  var m = location.pathname.match(/\/(kr|jp|en)\/[^\/]*$/);
  var dir = m ? m[1] : null;
  var q = new URLSearchParams(location.search).get('lang');
  var want = dir ? DIR2LANG[dir] : (['ko', 'ja', 'en'].indexOf(q) >= 0 ? q : 'en');
  var idx = langs.indexOf(want);
  if (idx !== lang) { lang = idx; translate(); }

  function fixLinks() {
    var back = document.getElementById('back');
    if (back) back.setAttribute('href', 'world-orea.html' + GROUP);
    var top = document.querySelector('.v22-back');
    if (top) top.setAttribute('href', 'world-orea.html' + GROUP);
  }
  fixLinks();
  all('.langs button').forEach(function (b) {
    b.setAttribute('aria-pressed', b.lang === langs[lang]);
  });

  function snapshot() {
    return {
      bill: bill.slice(), extensions: extensions, selected: selected, track: track,
      movie: movie, start: start, sequence: sequence.slice(),
      x: window.scrollX, y: window.scrollY
    };
  }
  function apply(s) {
    if (!s || !Array.isArray(s.bill) || s.bill.length !== 3) return;
    for (var i = 0; i < 3; i++) bill[i] = +s.bill[i] || 0;
    extensions = Math.max(0, Math.min(5, s.extensions | 0));
    if (s.selected >= 0 && s.selected < 3) selected = s.selected;
    if (Number.isInteger(s.movie) && videos[s.movie]) movie = s.movie;
    if (Array.isArray(s.sequence) && s.sequence.length <= 12 && s.sequence.every(function (n) { return Number.isInteger(n) && n >= 0 && n <= 4; })) sequence = s.sequence.slice();
    if (typeof s.start === 'number' && isFinite(s.start)) start = Math.max(0, Math.min(s.start, videos[movie].cuts[videos[movie].cuts.length - 1]));
    stop();
    select();
    record();
    if (Number.isInteger(s.track) && catalog[selected].tracks[s.track]) pick(s.track);
    receipt();
    var y = +s.y || 0, x = +s.x || 0;
    var jump = function () { window.scrollTo({ left: x, top: y, behavior: 'instant' }); };
    jump();
    // the DC01 share-hash handler scrolls to the Cutting Room 200 ms after load; restore afterwards
    setTimeout(jump, 260);
    setTimeout(jump, 520);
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
  } catch (e) { /* storage unavailable: language still switches, state starts fresh */ }

  all('.langs button').forEach(function (b) {
    b.onclick = function () {
      var target = LANG2DIR[b.lang];
      if (!target || !dir || target === dir) {
        if (langs.indexOf(b.lang) !== lang) { lang = langs.indexOf(b.lang); translate(); fixLinks(); }
        return;
      }
      try { sessionStorage.setItem(KEY, JSON.stringify({ page: PAGE, t: Date.now(), state: snapshot() })); } catch (e) {}
      var p = new URLSearchParams(location.search);
      p.delete('lang');
      var qs = p.toString();
      location.href = '/' + target + '/' + PAGE + (qs ? '?' + qs : '') + location.hash;
    };
  });
})();
