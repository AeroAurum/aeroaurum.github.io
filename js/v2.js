/* AeroAurum V2.0 preview — shared shell, trilingual UI, language state kept in ?lang= */
(function(){
const LANGS=['ko','ja','en'];
const qs=new URLSearchParams(location.search);
// Round 2: language is fixed by the static directory (/kr/ /jp/ /en/); no ?lang= switching.
const DIR2LANG={kr:'ko',jp:'ja',en:'en'}, LANG2DIR={ko:'kr',ja:'jp',en:'en'};
const pm=location.pathname.match(/\/(kr|jp|en)\//);
const LANG=pm?DIR2LANG[pm[1]]:'ko';
const A=p=>/^\//.test(p)?p:'/'+p; // root-absolute asset path (pages live in /kr/ /jp/ /en/)
const MODE=(document.querySelector('meta[name="aa-mode"]')||{}).content||'preview';
const UI={
 ko:{skip:'본문으로 건너뛰기',menu:'메뉴',close:'닫기',listen:'듣기',watch:'MV 보기',featured:'Featured Release',worlds:'Three Worlds',latest:'Latest Releases',spotlight:'Artist Spotlight',films:'Featured Films',journal:'Journal / News',
  album:'앨범',single:'싱글',tracks:'곡',released:'발매',view_all:'전체 보기',enter:'들어가기',prev:'이전 아티스트',next:'다음 아티스트',rep:'대표 작품',artist_page:'아티스트 페이지',
  business:'비즈니스 문의',channels:'공식 채널',label:'레이블',kr_channel:'YouTube 한국 @AeroAurum',jp_channel:'YouTube Japan @aeroaurumjp',preview:'V2.0 미리보기 · 공개 사이트가 아닙니다',
  release_news:'발매',mv_news:'뮤직비디오',open_yt:'YouTube에서 보기',signature:'대표곡 · 현재 주목작',discography:'디스코그래피',selected_mv:'선별 MV',stories:'Stories / Performance',catalog:'전체 작품 목록',open:'펼치기',shut:'접기',releases_h:'앨범 · 싱글',videos_h:'영상',words:'작사·작곡: JUN',
  roster:'아티스트',selected:'선별 작품',channel:'공식 채널',all:'전체',year:'연도',language:'언어',format:'형식',artist:'아티스트',line:'라인',ore:'서울 · Vocal · Dance · Rap',coming:'공개 준비 중'},
 ja:{skip:'本文へスキップ',menu:'メニュー',close:'閉じる',listen:'聴く',watch:'MVを見る',featured:'Featured Release',worlds:'Three Worlds',latest:'Latest Releases',spotlight:'Artist Spotlight',films:'Featured Films',journal:'Journal / News',
  album:'アルバム',single:'シングル',tracks:'曲',released:'リリース',view_all:'すべて見る',enter:'見る',prev:'前のアーティスト',next:'次のアーティスト',rep:'代表作',artist_page:'アーティストページ',
  business:'ビジネスのお問い合わせ',channels:'公式チャンネル',label:'レーベル',kr_channel:'YouTube Korea @AeroAurum',jp_channel:'YouTube Japan @aeroaurumjp',preview:'V2.0 プレビュー · 公開サイトではありません',
  release_news:'リリース',mv_news:'ミュージックビデオ',open_yt:'YouTubeで見る',signature:'代表曲 · 現在の注目作',discography:'ディスコグラフィー',selected_mv:'選りすぐりのMV',stories:'Stories / Performance',catalog:'全作品リスト',open:'開く',shut:'閉じる',releases_h:'アルバム · シングル',videos_h:'映像',words:'作詞・作曲：JUN',
  roster:'アーティスト',selected:'選りすぐりの作品',channel:'公式チャンネル',all:'すべて',year:'年',language:'言語',format:'形態',artist:'アーティスト',line:'ライン',ore:'ソウル · Vocal · Dance · Rap',coming:'公開準備中'},
 en:{skip:'Skip to content',menu:'Menu',close:'Close',listen:'Listen',watch:'Watch',featured:'Featured Release',worlds:'Three Worlds',latest:'Latest Releases',spotlight:'Artist Spotlight',films:'Featured Films',journal:'Journal / News',
  album:'Album',single:'Single',tracks:'tracks',released:'Released',view_all:'View all',enter:'Enter',prev:'Previous artist',next:'Next artist',rep:'Signature work',artist_page:'Artist page',
  business:'Business enquiries',channels:'Official channels',label:'Label',kr_channel:'YouTube Korea @AeroAurum',jp_channel:'YouTube Japan @aeroaurumjp',preview:'V2.0 preview · not the public site',
  release_news:'Release',mv_news:'Music video',open_yt:'Watch on YouTube',signature:'Signature release · current focus',discography:'Discography',selected_mv:'Selected music videos',stories:'Stories / Performance',catalog:'Full catalogue',open:'Open',shut:'Close',releases_h:'Albums & singles',videos_h:'Films & talks',words:'Words & music: JUN',
  roster:'Artists',selected:'Selected works',channel:'Official channel',all:'All',year:'Year',language:'Language',format:'Format',artist:'Artist',line:'Line',ore:'Seoul · Vocal · Dance · Rap',coming:'Coming soon'}
};
const t=k=>(UI[LANG]&&UI[LANG][k])||UI.en[k]||k;
function href(page,params){const u=new URLSearchParams(params||{});
 if((page==='artist.html'||page==='release.html') && /^[a-z0-9-]+$/.test(u.get('id')||'')){
  page=page.slice(0,-5)+'-'+u.get('id')+'.html'; u.delete('id');
 } u.delete('lang'); const s=u.toString(); return page+(s?'?'+s:'');}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
// language of a proper name or title, so Korean and Japanese glyphs come from the right font
function la(s){s=String(s??'');return /[\u3040-\u30ff]/.test(s)?' lang="ja"':/[\uac00-\ud7a3]/.test(s)?' lang="ko"':/^[\x20-\x7e]*$/.test(s)?' lang="en"':'';}
const PAGE=document.body.dataset.page||'';
const NAV=[['artists','artists.html','ARTISTS'],['discography','discography.html','DISCOGRAPHY'],['videos','videos.html','VIDEOS'],['news','news.html','NEWS'],['about','about.html','ABOUT'],['contact','contact.html','CONTACT']];
const CUR={artist:'artists',release:'discography',world:'artists'}[PAGE]||PAGE;
function langHref(l){const d=LANG2DIR[l]; let p=location.pathname; if(/\/(kr|jp|en)\//.test(p)) p=p.replace(/\/(kr|jp|en)\//,'/'+d+'/'); else p='/'+d+'/';
  if(/\/(kr|jp|en)\/$/.test(p)) p+='index.html'.replace('index.html','');
  const u=new URLSearchParams(location.search); u.delete('lang'); const q=u.toString(); return p+(q?'?'+q:'')+location.hash;}
function syncLang(){document.querySelectorAll('a[data-lang]').forEach(a=>a.setAttribute('href',langHref(a.dataset.lang)));}
function langBtns(){return `<div class="lang" role="group" aria-label="Language">${LANGS.map(l=>`<a href="${esc(langHref(l))}" data-lang="${l}" aria-current="${l===LANG?'true':'false'}" hreflang="${l}" lang="${l}">${{ko:'KR',ja:'JP',en:'EN'}[l]}</a>`).join('')}</div>`;}
function buildShell(){
 document.documentElement.lang=LANG;
 const items=NAV.map(([k,f,l])=>`<li><a href="${href(f)}" ${k===CUR?'aria-current="page"':''}>${l}</a></li>`).join('');
 document.getElementById('site-header').innerHTML=`<a class="skip" href="#main">${esc(t('skip'))}</a><header class="nav"><div class="wrap"><a class="brand" href="${href('index.html')}"><img src="/assets/brand/AeroAurum.svg" alt="AeroAurum" width="1036" height="170"></a><nav aria-label="Main"><ul class="menu">${items}</ul></nav><div class="lang desk" role="group" aria-label="Language">${LANGS.map(l=>`<a href="${esc(langHref(l))}" data-lang="${l}" aria-current="${l===LANG?'true':'false'}" hreflang="${l}" lang="${l}">${{ko:'KR',ja:'JP',en:'EN'}[l]}</a>`).join('')}</div><button class="burger" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="${esc(t('menu'))}"><span></span></button></div></header>
 <div class="mobile-menu" id="mobile-menu" role="dialog" aria-modal="true" aria-label="${esc(t('menu'))}"><button class="menu-close" type="button">${esc(t('close'))} ×</button><ul><li><a href="${href('index.html')}">HOME</a></li>${items}</ul>${langBtns()}</div>`;
 const wl=[['world-orea.html','ORE-A'],['world-nexa.html','NEX-A'],['world-clav.html','C-LAV']];
 document.getElementById('site-footer').innerHTML=`<footer><div class="f1"><a class="brand" href="${href('index.html')}"><img src="/assets/brand/AeroAurum.svg" alt="AeroAurum" width="1036" height="170" loading="lazy"></a><em lang="en">Music. Rooms. The people who stay.</em></div>
 <div class="social"><a href="https://www.youtube.com/@AeroAurum" target="_blank" rel="noopener">YouTube ↗</a><a href="https://www.youtube.com/@AeroAurumJP" target="_blank" rel="noopener">YouTube Japan ↗</a><a href="mailto:aeroaurum@proton.me">aeroaurum@proton.me</a><a href="https://x.com/AeroAurum" target="_blank" rel="noopener">X ↗</a><a href="https://www.instagram.com/aeroaurum/" target="_blank" rel="noopener">Instagram ↗</a><a href="https://www.tiktok.com/@aeroaurum" target="_blank" rel="noopener">TikTok ↗</a></div>
 <div class="fnav" role="navigation" aria-label="Site">${NAV.map(([k,f,l])=>`<a href="${href(f)}">${l}</a>`).join('')}${wl.map(([f,l])=>`<a href="${href(f)}">${l}</a>`).join('')}</div>
 <div class="f2"><small>Words &amp; Music: Jun</small><small>© 2026 AeroAurum</small></div>${MODE==='prod'?'':`<p class="mode" id="ribbon">${esc(t('preview'))}</p>`}</footer>`;
 bindShell();
}
function bindShell(){
 const bg=document.querySelector('.burger'), menu=document.getElementById('mobile-menu');
 bg.onclick=()=>{if(menu.classList.contains('open'))return closeMenu();
 menu.classList.add('open');bg.setAttribute('aria-expanded','true');document.body.style.overflow='hidden';menu.querySelector('button').focus();};
 menu.querySelector('button').onclick=closeMenu;
}
function shell(){
 document.documentElement.lang=LANG;
 const hd=document.getElementById('site-header'), ft=document.getElementById('site-footer');
 // Static prerender (PoC): header/footer already in the HTML source -> keep them, only bind behaviour.
 if(hd&&ft&&hd.dataset.ssr==='1'&&ft.dataset.ssr==='1'&&hd.querySelector('.burger')&&document.getElementById('mobile-menu')){
  bindShell(); syncLang(); return;
 }
 buildShell();
}
function closeMenu(){const m=document.getElementById('mobile-menu'); if(!m?.classList.contains('open'))return;
 m.classList.remove('open');document.body.style.overflow='';const bg=document.querySelector('.burger');bg.setAttribute('aria-expanded','false');bg.focus();}
window.addEventListener('resize',()=>{if(window.innerWidth>1180)closeMenu();});
document.addEventListener('keydown',e=>{
 if(e.key!=='Tab')return;
 const active=document.querySelector('.mobile-menu.open, .modal.open');
 if(!active)return;
 const nodes=active.querySelectorAll('button,a[href],iframe'),first=nodes[0],last=nodes[nodes.length-1];
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeMenu(); closeVideo();}});
function applyI18n(){
 document.querySelectorAll('[data-t]').forEach(el=>{el.textContent=t(el.dataset.t);});
 document.querySelectorAll('[data-i18n]').forEach(el=>{ try{const o=JSON.parse(el.dataset.i18n); el.textContent=o[LANG]||o.en||o.ko||o.ja||'';}catch(e){} });
 document.querySelectorAll('[data-href]').forEach(a=>{a.setAttribute('href',href(a.dataset.href, a.dataset.params?JSON.parse(a.dataset.params):null));});
 document.querySelectorAll('[data-aria-t]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.ariaT)));
}
// video modal: opens only on user click; nothing autoplays on page load
let lastTrigger=null;
function openVideo(id,title,trigger){ lastTrigger=trigger; let m=document.getElementById('modal'); if(!m){m=document.createElement('div'); m.id='modal'; m.className='modal'; document.body.appendChild(m);}
 m.innerHTML=`<div class="box" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="bar"><h2>${esc(title)}</h2><button type="button" class="close" data-close>${esc(t('close'))} ✕</button></div><div class="frame"><iframe title="${esc(title)}" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0" allow="encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe></div><p style="margin-top:10px"><a href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener">${esc(t('open_yt'))} ↗</a></p></div>`;
 m.classList.add('open'); document.body.style.overflow='hidden'; m.querySelector('[data-close]').focus(); }
function closeVideo(){const m=document.getElementById('modal'); if(!m||!m.classList.contains('open'))return; m.classList.remove('open'); m.innerHTML=''; document.body.style.overflow=''; if(lastTrigger&&document.contains(lastTrigger))lastTrigger.focus();}
document.addEventListener('click',e=>{ const v=e.target.closest('[data-yt]'); if(v){e.preventDefault(); openVideo(v.dataset.yt,v.dataset.title||'',v); return;} if(e.target.closest('[data-close]')||e.target.id==='modal') closeVideo(); });
const hooks=[];
function renderAll(){ shell(); applyI18n(); hooks.forEach(f=>f()); }
window.V2={get lang(){return LANG}, t, href, esc, la, syncLang, asset:A, onRender:f=>hooks.push(f), renderAll, qs};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(!document.querySelector('.nav')) renderAll();}); else renderAll();
})();
