/* AeroAurum official site (production, from v0.3) — data-driven static site. No framework. */
(function(){
'use strict';
const PAGE=document.body.dataset.page;
const LANGS=['ko','ja','en'];
const qs=new URLSearchParams(location.search);
let LANG=qs.get('lang')||localStorage.getItem('aa_lang')||'ko'; if(!LANGS.includes(LANG))LANG='ko';
let D=null, T=null;
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t=(k,vars)=>{let v=k.split('.').reduce((o,p)=>o&&o[p],T)??k; if(vars)for(const[a,b]of Object.entries(vars))v=v.replace('{'+a+'}',b); return v;};
const LC={'ore-a':'lc-ore','nex-a':'lc-nex','c-lav':'lc-clav'};
const LNAME={'ore-a':'ORE-A','nex-a':'NEX-A','c-lav':'C-LAV'};
const SYM={'ore-a':'assets/brand/line-ore-a.svg','nex-a':'assets/brand/line-nex-a.svg','c-lav':'assets/brand/line-c-lav.svg'};
// script detection for lang attribute (font fallback + line breaking)
function scriptLang(s){s=String(s||''); if(/[\u0E00-\u0E7F]/.test(s))return 'th'; if(/[\u3040-\u30FF]/.test(s))return 'ja'; if(/[\uAC00-\uD7AF]/.test(s))return 'ko'; if(/[\u4E00-\u9FFF]/.test(s))return 'zh'; return 'en';}
const L=(s)=>`<span lang="${scriptLang(s)}">${esc(s)}</span>`;
// ---------- names ----------
function aName(id){ const a=D.art[id]; if(!a) return id==='ore-a-group'?'ORE-A':id;
  const n=a.name; if(a.line==='nex-a'||(!n.latin&&n.ja)) return [n.ja,n.latin].filter(Boolean).join(' ');
  if(n.ko) return `${n.latin} (${n.ko})`; if(n.ja&&LANG==='ja') return `${n.latin} (${n.ja})`; return n.latin; }
function aNameHTML(id){ return L(aName(id)); }
const fmtDate=d=>d?d.replace(/-/g,'.'):'';
function today(){ const p=qs.get('date'); if(p&&/^\d{4}-\d{2}-\d{2}$/.test(p))return p; const n=new Date(Date.now()+7*3600e3); return n.toISOString().slice(0,10);}
function link(page,params){ const u=new URLSearchParams(params||{}); if(LANG!=='ko')u.set('lang',LANG); if(qs.get('date'))u.set('date',qs.get('date')); const s=u.toString(); return page+(s?'?'+s:''); }
// ---------- data ----------
async function load(){
  const files=['i18n','artists','releases','videos','news','featured'];
  const res=await Promise.all(files.map(f=>fetch('data/'+f+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(f+' '+r.status);return r.json();})));
  const [i18n,artists,releases,videos,news,featured]=res;
  D={i18n,lines:artists.lines,artists:artists.artists,art:Object.fromEntries(artists.artists.map(a=>[a.id,a])),releases:releases.releases,rel:Object.fromEntries(releases.releases.map(r=>[r.id,r])),
     videos:videos.videos.filter(v=>v.public&&v.site_status==='display'),allVideos:videos.videos,vid:Object.fromEntries(videos.videos.map(v=>[v.id,v])),channel:videos.channel,news:news.items,featured};
}
// ---------- shared UI ----------
function img(src,alt,pos,cls,ratio){ return `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" ${cls?`class="${cls}"`:''} style="object-position:${esc(pos||'50% 50%')}" data-ratio="${ratio||''}" onerror="window.AA_imgFail(this)">`; }
window.AA_imgFail=function(el){ const fb=el.dataset.fallback; if(fb&&el.src.indexOf(fb)<0){el.src=fb;return;} const d=document.createElement('div'); d.className='img-fail'; d.style.cssText='width:100%;height:100%;aspect-ratio:'+(el.dataset.ratio||'16/9'); d.textContent='Image unavailable'; el.replaceWith(d); };
function thumbFor(v){ return v.thumb; }
function relCard(r){ const a=aName(r.artist); const pre=r.status==='pre-release';
  const cover=r.cover?img(r.cover.src,`${r.title} — ${a}`,'50% 50%','','1/1'):`<div class="cv-type"><span class="label">${esc(t('pre_release'))}</span><b>${L(r.title)}</b><span class="label">${esc(a)}</span></div>`;
  return `<a class="rel-card" href="${link('release.html',{id:r.id})}"><div class="cv">${cover}</div><div class="meta">${fmtDate(r.release_date)} · ${esc(r.format)}${r.track_count>1?' · '+r.track_count+' tracks':''}</div>${pre?`<span class="badge pre">${esc(t('pre_release'))}</span>`:''}<h3 title="${esc(r.title)}">${L(r.title)}</h3><p>${aNameHTML(r.artist)}</p></a>`; }
function vTitle(v){ return v.title; }
function vCard(v,opts={}){ const short=v.type==='short'; const meta=[t(v.type)||v.type, v.published?fmtDate(v.published):null].filter(Boolean).join(' · ');
  return `<button type="button" class="vcard ${short?'short':''}" data-yt="${v.id}" data-vertical="${short?1:0}" data-title="${esc(v.title)}"><div class="im">${img(thumbFor(v),'',v.focal||'50% 50%','',short?'9/16':'16/9').replace('<img','<img data-fallback="https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg"')}<span class="pb" aria-hidden="true"></span></div><div class="cap"><div class="meta">${esc(meta)}</div><h3 title="${esc(v.title)}">${L(v.title)}</h3></div></button>`; }
function lineChip(l){ return `<span class="linechip ${LC[l]||''}"><i></i>${LNAME[l]||esc(l)}</span>`; }
function teaser(clav){ return `<div class="teaser ${clav?'clav':''}" role="status"><span class="label">${esc(t('teaser_title'))}</span><h3>${clav?'C-LAV':''}</h3><p>${esc(t('teaser_body'))}</p></div>`; }
function stateEmpty(){ return `<div class="state empty" role="status"><h3>${esc(t('empty'))}</h3><button class="btn" data-reset>${esc(t('reset'))}</button></div>`; }
function tabs(id,items,sel){ return `<div class="tabs" role="tablist" aria-label="${esc(id)}" data-tabs="${id}">${items.map(it=>`<button role="tab" id="tab-${id}-${it.v}" aria-selected="${it.v===sel}" tabindex="${it.v===sel?0:-1}" data-v="${it.v}" ${it.disabled?'aria-disabled="true"':''}>${it.sw?`<span class="sw" style="background:${it.sw}"></span>`:''}${esc(it.label)}${it.count!=null?` <span class="count">${it.count}</span>`:''}</button>`).join('')}</div>`; }
function bindTabs(root,onChange){ $$('[role=tablist]',root).forEach(tl=>{ const tabsEl=$$('[role=tab]',tl);
  tl.addEventListener('click',e=>{const b=e.target.closest('[role=tab]'); if(!b||b.getAttribute('aria-disabled')==='true')return; select(b);});
  tl.addEventListener('keydown',e=>{const i=tabsEl.indexOf(document.activeElement); if(i<0)return; let n=null;
    if(e.key==='ArrowRight')n=(i+1)%tabsEl.length; if(e.key==='ArrowLeft')n=(i-1+tabsEl.length)%tabsEl.length; if(e.key==='Home')n=0; if(e.key==='End')n=tabsEl.length-1;
    if(n!=null){e.preventDefault(); tabsEl[n].focus(); select(tabsEl[n]);}});
  function select(b){ tabsEl.forEach(x=>{x.setAttribute('aria-selected',x===b);x.tabIndex=x===b?0:-1;}); onChange(tl.dataset.tabs,b.dataset.v); }
 }); }
function listenHTML(r,big){
  if(!r) return '';
  if(r.status==='pre-release') return `<span class="status-text">${esc(t('release_on',{d:fmtDate(r.release_date)}))}</span>`;
  const P={apple_music:'Apple Music',spotify:'Spotify',youtube_music:'YouTube Music',amazon_music:'Amazon Music',melon:'Melon',line_music:'LINE MUSIC'};
  const ls=Object.entries(r.links||{}).filter(([k,u])=>u);
  if(!ls.length) return `<span class="status-text">${esc(t('no_links'))}</span>`;
  if(ls.length===1) return `<a class="btn ${big?'':'primary'}" href="${esc(ls[0][1])}" target="_blank" rel="noopener">${esc(t('listen_on',{p:P[ls[0][0]]||ls[0][0]}))} ↗</a>`;
  return `<div class="listen"><button class="btn" aria-haspopup="true" aria-expanded="false" data-listen>${esc(t('listen'))} ▾</button><ul class="platforms" hidden>${ls.map(([k,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(P[k]||k)}<span>↗</span></a></li>`).join('')}</ul></div>`;
}
// ---------- shell ----------
function shell(){
  document.documentElement.lang=LANG;
  const nav=['home','artists','discography','videos','news','about','contact'];
  const file={home:'index.html',artists:'artists.html',discography:'discography.html',videos:'videos.html',news:'news.html',about:'about.html',contact:'contact.html'};
  const cur={artist:'artists',release:'discography'}[PAGE]||PAGE;
  const langBtns=`<div class="lang" role="group" aria-label="Language">${LANGS.map(l=>`<button type="button" data-lang="${l}" aria-pressed="${l===LANG}" lang="${l}">${{ko:'KR',ja:'JP',en:'EN'}[l]}</button>`).join('')}</div>`;
  $('#site-header').innerHTML=`<a class="skip" href="#main">${esc(t('skip'))}</a><nav class="nav" aria-label="Main"><div class="wrap"><a class="brand" href="${link('index.html')}"><img src="assets/brand/symbol.svg" alt="" width="26" height="26">AEROAURUM</a>
   <ul class="menu">${nav.slice(1).map(n=>`<li><a href="${link(file[n])}" ${n===cur?'aria-current="page"':''}>${esc(t('nav.'+n))}</a></li>`).join('')}</ul>${langBtns}
   <button class="burger" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="${esc(t('menu'))}"><span></span></button></div></nav>
   <div class="mobile-menu" id="mobile-menu" role="dialog" aria-modal="true" aria-label="${esc(t('menu'))}"><ul>${nav.map(n=>`<li><a href="${link(file[n])}" ${n===cur?'aria-current="page"':''}>${esc(t('nav.'+n))}</a></li>`).join('')}</ul>${langBtns}</div>`;
  $('#site-footer').innerHTML=`<footer><div class="wrap"><div class="ft"><div><a class="brand" href="${link('index.html')}"><img src="assets/brand/symbol.svg" alt="" width="26" height="26">AEROAURUM</a><p style="margin-top:16px;max-width:34ch;font-size:14px">${esc(t('contact'))}: <a class="mail" href="mailto:aeroaurum@proton.me">aeroaurum@proton.me</a></p></div>
   <div><h2>ARTISTS</h2><ul><li><a href="${link('artists.html')}#ore-a">ORE-A</a></li><li><a href="${link('artists.html')}#nex-a">NEX-A</a></li><li><a href="${link('artists.html')}#c-lav">C-LAV</a></li></ul></div>
   <div><h2>LABEL</h2><ul><li><a href="${link('discography.html')}">Discography</a></li><li><a href="${link('videos.html')}">Videos</a></li><li><a href="${link('news.html')}">News</a></li><li><a href="${link('about.html')}">About</a></li><li><a href="${link('contact.html')}">Contact</a></li></ul></div>
   <div><h2>FOLLOW</h2><ul><li><a href="${esc(D.channel)}" target="_blank" rel="noopener">YouTube ↗</a></li><li><a href="https://www.youtube.com/@aeroaurumjp" target="_blank" rel="noopener">YouTube Japan @aeroaurumjp ↗</a></li><li><a href="https://x.com/AeroAurum" target="_blank" rel="noopener">X @AeroAurum ↗</a></li><li><a href="https://www.instagram.com/aeroaurum/" target="_blank" rel="noopener">Instagram ↗</a></li><li><a href="https://www.tiktok.com/@aeroaurum" target="_blank" rel="noopener">TikTok ↗</a></li></ul></div></div>
   <div class="ftbig" aria-hidden="true">AEROAURUM</div><div class="legal"><span>© 2026 AEROAURUM</span><span>WORDS &amp; MUSIC: JUN</span></div></div></footer>
`;
  // language switch keeps position: re-render in place
  $$('[data-lang]').forEach(b=>b.addEventListener('click',()=>{ const y=scrollY; LANG=b.dataset.lang; localStorage.setItem('aa_lang',LANG); const u=new URL(location.href); if(LANG==='ko')u.searchParams.delete('lang'); else u.searchParams.set('lang',LANG); history.replaceState(null,'',u); T=D.i18n[LANG]; closeMenu(false); const mn=main(); mn.style.minHeight=mn.offsetHeight+'px'; render(); scrollTo({top:y,behavior:'instant'}); requestAnimationFrame(()=>scrollTo({top:y,behavior:'instant'})); setTimeout(()=>{mn.style.minHeight='';},2000); }));
  const burger=$('.burger'), mm=$('#mobile-menu');
  burger.addEventListener('click',()=>{ const open=burger.getAttribute('aria-expanded')!=='true'; open?openMenu():closeMenu(true); });
  mm.addEventListener('keydown',e=>{ if(e.key==='Escape')closeMenu(true); if(e.key==='Tab')trap(e,mm); });
}
function openMenu(){ const b=$('.burger'),m=$('#mobile-menu'); b.setAttribute('aria-expanded','true'); m.style.top=Math.round($('.nav').getBoundingClientRect().bottom)+'px'; m.classList.add('open'); document.body.style.overflow='hidden'; const f=$('a,button',m); f&&f.focus(); }
function closeMenu(ret){ const b=$('.burger'),m=$('#mobile-menu'); if(!b)return; b.setAttribute('aria-expanded','false'); m.classList.remove('open'); document.body.style.overflow=''; if(ret)b.focus(); }
window.AA_openMenu=openMenu;
function trap(e,root){ const f=$$('a[href],button:not([disabled]),iframe,[tabindex="0"]',root).filter(x=>x.offsetParent!==null); if(!f.length)return; const first=f[0],last=f[f.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();} else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();} }
// ---------- modal ----------
let lastTrigger=null;
function openVideo(id,title,vertical,trigger){
  lastTrigger=trigger||document.activeElement; const m=$('#modal');
  m.innerHTML=`<div class="box" role="dialog" aria-modal="true" aria-labelledby="mtitle"><div class="bar"><h2 id="mtitle">${L(title)}</h2><button class="close" type="button" data-close>${esc(t('close'))} ✕</button></div>
   <div class="frame ${vertical?'vertical':''}"><div class="loading" role="status">${esc(t('loading'))}</div></div>
   <p class="alt">${esc(t('video_trouble'))} <a href="https://www.youtube.com/watch?v=${esc(id)}" target="_blank" rel="noopener">${esc(t('open_youtube'))} ↗</a></p></div>`;
  m.classList.add('open'); document.body.style.overflow='hidden';
  const fr=$('.frame',m);
  if(!navigator.onLine){ fr.innerHTML=`<div class="loading" style="color:#fff">${esc(t('error_title'))}</div>`; }
  else { const ifr=document.createElement('iframe'); ifr.title=title; ifr.allow='autoplay; encrypted-media; fullscreen; picture-in-picture'; ifr.allowFullscreen=true; ifr.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`; ifr.addEventListener('load',()=>{const l=$('.loading',fr); l&&l.remove();}); fr.appendChild(ifr); }
  $('[data-close]',m).focus();
}
function closeVideo(){ const m=$('#modal'); if(!m.classList.contains('open'))return; m.classList.remove('open'); m.innerHTML=''; document.body.style.overflow=''; if(lastTrigger&&document.contains(lastTrigger))lastTrigger.focus(); }
window.AA_openVideo=openVideo;
document.addEventListener('click',e=>{
  const v=e.target.closest('[data-yt]'); if(v){e.preventDefault(); openVideo(v.dataset.yt,v.dataset.title||'',v.dataset.vertical==='1',v); return;}
  if(e.target.closest('[data-close]')||e.target.id==='modal'){closeVideo();return;}
  const ls=e.target.closest('[data-listen]'); $$('.platforms').forEach(p=>{ if(!ls||p!==ls.nextElementSibling){p.hidden=true; const b=p.previousElementSibling; b&&b.setAttribute('aria-expanded','false');}});
  if(ls){ const p=ls.nextElementSibling; p.hidden=!p.hidden; ls.setAttribute('aria-expanded',String(!p.hidden)); if(!p.hidden)$('a',p).focus(); }
});
document.addEventListener('keydown',e=>{ const m=$('#modal'); if(m&&m.classList.contains('open')){ if(e.key==='Escape')closeVideo(); if(e.key==='Tab')trap(e,m);} 
  if(e.key==='Escape'){ $$('.platforms').forEach(p=>{ if(!p.hidden){p.hidden=true; p.previousElementSibling.focus(); p.previousElementSibling.setAttribute('aria-expanded','false');}}); } });
// ---------- pages ----------
const main=()=>$('#main');
function featuredSlot(){ const d=today(); const act=(D.featured.slots||[]).filter(s=>s.enabled&&s.start<=d&&d<=s.end).sort((a,b)=>b.priority-a.priority); return act[0]||null; }
function heroHTML(){ const s=featuredSlot();
  if(!s) return `<section class="hero fallback" aria-label="AeroAurum"><div class="wrap"><div class="grid"><div><img class="sym" src="assets/brand/symbol.svg" alt=""><h1>Music. Rooms. <em>The people who stay.</em></h1><p class="slate" style="margin-top:16px;max-width:50ch">${esc(t('label_body'))}</p><div class="hero-actions" style="margin-top:28px;display:flex;gap:12px;flex-wrap:wrap"><a class="btn primary" href="${link('artists.html')}">${esc(t('nav.artists'))}</a><a class="btn" href="${link('discography.html')}">${esc(t('nav.discography'))}</a></div></div></div></div></section>`;
  const r=s.release?D.rel[s.release]:null; const v=s.video?D.vid[s.video]:null; const title=s.title.ko||s.title.ja||s.title.en; const sub=[s.title.en&&s.title.en!==title?s.title.en:null,(s.subtitle||{}).en].filter(Boolean).join(' — ');
  const pre=r&&r.status==='pre-release';
  const watch=v&&v.public?`<button class="btn primary" data-yt="${v.id}" data-title="${esc(v.title)}"><span class="play" aria-hidden="true"></span>${esc(t(v.type==='teaser'?'watch_teaser':'watch_mv'))}</button>`:'';
  return `<section class="hero" aria-label="Featured"><div class="wrap"><div class="grid"><div class="txt">
   <span class="chip ${LC[s.line]}" style="align-self:flex-start;color:var(--lc)"><img src="${SYM[s.line]}" alt="">${LNAME[s.line]} · ${esc(aName(s.artist))}</span>
   ${pre?`<span class="badge pre" style="align-self:flex-start;margin-top:12px">${esc(t('pre_release'))} · ${fmtDate(r.release_date)}</span>`:''}
   <h1>${L(title)}</h1>${sub?`<div class="sub">${L(sub)}</div>`:''}
   <div class="actions">${watch}${r?listenHTML(r):''}${!watch&&!r?'':''}${!v?`<span class="status-text">${esc(t('no_mv'))}</span>`:''}</div>
   <div class="meta">${s.released?fmtDate(s.released)+' · ':''}WORDS &amp; MUSIC JUN</div></div>
   <div class="art"><img src="${esc(s.visual.src)}" alt="${esc(title)} — ${esc(aName(s.artist))}" style="object-position:${s.visual.focal}" data-mobile-pos="${s.visual.focal_mobile}"></div></div></div></section>`; }
function pickLineMVs(line,n){ return D.videos.filter(v=>v.lines[0]===line&&v.lines.length===1&&v.type==='mv').slice(0,n); }
function renderHome(){
  const nRel=D.releases.filter(r=>r.status==='released').length;
  const lines=D.lines.map(l=>{ const mem=D.artists.filter(a=>a.line===l.id); const tag=l.tagline[LANG]||l.tagline.en||l.tagline.ja;
    const imgSrc={'ore-a':D.art.gyurin.portrait,'nex-a':D.art.kotoha.portrait}[l.id];
    const units=['vocal','rap','dance'].map(u=>{const m=mem.filter(a=>a.unit===u); return m.length?`<ul><li><span class="unit">${t('units.'+u)}</span></li>${m.map(a=>`<li>${aNameHTML(a.id)}</li>`).join('')}</ul>`:'';}).join('')||`<ul>${mem.map(a=>`<li>${aNameHTML(a.id)}</li>`).join('')}</ul>`;
    return `<a class="line-card ${LC[l.id]}" href="${link('artists.html')}#${l.id}"><div class="ph ${imgSrc?'':'door-ph'}">${imgSrc?img(imgSrc.src,'',imgSrc.focal,'','4/4.2')+`<img class="sym" src="${l.symbol}" alt="">`:'<div class="door" aria-hidden="true"></div>'}</div>
     <div class="info"><span class="label muted">${l.city?esc(l.city):'—'}</span><h3>${l.name}</h3>${tag?`<p class="tag">${L(tag)}</p>`:''}${units}<div class="enter">${esc(t('enter'))} ${l.name} →</div></div></a>`; }).join('');
  main().innerHTML=heroHTML()+`
  <section class="section alt" id="about"><div class="wrap"><div class="sec-head"><span class="label idx">01 — Label</span><span class="label muted">AeroAurum Entertainment</span></div>
   <div class="st-grid"><p class="st-big">Music. Rooms.<br><em>The people who stay.</em></p><div class="st-side"><p>${esc(t('label_body'))}</p><p>WORDS &amp; MUSIC: JUN</p></div></div>
   <div class="facts"><div><b>3</b><span class="label muted">${esc(t('facts.lines'))}</span></div><div><b>${D.artists.length}</b><span class="label muted">${esc(t('facts.artists'))}</span></div><div><b>${nRel}</b><span class="label muted">${esc(t('facts.releases'))}</span></div><div><b>${D.videos.length}</b><span class="label muted">${esc(t('facts.videos'))}</span></div></div></div></section>
  <section class="section"><div class="wrap"><div class="sec-head"><div><span class="label idx">02 — Artists</span><h2>${esc(t('lines'))}</h2></div><a class="more" href="${link('artists.html')}">${esc(t('view_all'))} →</a></div><div class="lines">${lines}</div></div></section>
  <section class="section alt"><div class="wrap"><div class="sec-head"><div><span class="label idx">03 — Discography</span><h2>${esc(t('latest_releases'))}</h2></div>${tabs('hrel',lineTabs(),'ore-a')}</div><div id="hrel"></div><p style="margin-top:32px"><a class="more" href="${link('discography.html')}">${esc(t('view_all'))} →</a></p></div></section>
  <section class="section"><div class="wrap"><div class="sec-head"><div><span class="label idx">04 — Videos</span><h2>${esc(t('video_wall'))}</h2></div>${tabs('hvid',lineTabs(),'ore-a')}</div><div id="hvid"></div>
   <div class="state" style="margin-top:48px;grid-template-columns:1fr auto;align-items:center;width:100%"><div><span class="label" style="color:var(--c-gold-text)">YouTube · AeroAurum</span><p style="font-size:clamp(20px,2.4vw,32px);font-weight:800;letter-spacing:-.02em">${esc(t('channel_line'))}</p></div><a class="btn gold" href="${esc(D.channel)}" target="_blank" rel="noopener">${esc(t('whole_channel'))} ↗</a></div></div></section>
  <section class="section alt"><div class="wrap"><div class="sec-head"><div><span class="label idx">05 — News</span><h2>${esc(t('news'))}</h2></div><a class="more" href="${link('news.html')}">${esc(t('view_all'))} →</a></div><ul class="news">${D.news.slice(0,6).map(newsRow).join('')}</ul></div></section>
  ${contactBand()}`;
  const relPanel=l=>{const rs=D.releases.filter(r=>r.line===l).slice(0,6); $('#hrel').innerHTML=rs.length?`<div class="grid-rel">${rs.map(relCard).join('')}</div>`:teaser(l==='c-lav');};
  const vidPanel=l=>{const vs=pickLineMVs(l,5); $('#hvid').innerHTML=vs.length?`<div class="feature-vid"><div>${vCard(vs[0])}</div><div class="side">${vs.slice(1,3).map(v=>vCard(v)).join('')}</div></div>${vs.length>3?`<div class="grid-vid" style="margin-top:32px">${vs.slice(3).map(v=>vCard(v)).join('')}</div>`:''}`:teaser(l==='c-lav');};
  relPanel('ore-a'); vidPanel('ore-a');
  bindTabs(main(),(id,v)=>{ if(id==='hrel')relPanel(v); if(id==='hvid')vidPanel(v); });
}
function lineTabs(counts){ return D.lines.map(l=>({v:l.id,label:l.name,sw:l.color,count:counts?counts[l.id]:null})); }
function newsRow(n){ const title=n.title.orig||n.title[LANG]||n.title.en; const href=n.ref.release?link('release.html',{id:n.ref.release}):null;
  const typ={release:t('releases'),upcoming:t('pre_release'),mv:'MV',short:t('short'),teaser:t('teaser')}[n.type]||n.type;
  const titleEl=n.ref.video?`<button type="button" class="t" style="all:unset;cursor:pointer;font-weight:600" data-yt="${n.ref.video}" data-title="${esc(title)}" data-vertical="${n.type==='short'?1:0}">${L(title)}</button>`:`<a class="t" href="${href}">${L(title)}</a>`;
  return `<li><span class="d">${fmtDate(n.date)}</span><span>${lineChip(n.line)} <span class="label muted" style="margin-left:6px">${esc(typ)}</span></span><span>${aNameHTML(n.artist)}<br>${titleEl}</span><span class="go" aria-hidden="true">→</span></li>`; }
function contactBand(){ return `<section class="section" id="contact"><div class="wrap"><div class="sec-head"><div><span class="label idx">06 — Contact</span><h2>${esc(t('contact'))}</h2></div></div><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:24px"><p class="slate" style="max-width:48ch">${esc(t('contact_body'))}</p><a class="btn primary" style="text-transform:none;letter-spacing:.02em;font-size:15px" href="mailto:aeroaurum@proton.me">aeroaurum@proton.me →</a></div></div></section>`; }
function pageHead(title,sub,crumb){ return `<div class="wrap page-head">${crumb||''}<h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div>`; }
function renderArtists(){
  main().innerHTML=pageHead(esc(t('nav.artists')),esc(t('label_body')))+`<div class="wrap">${D.lines.map(l=>{ const mem=D.artists.filter(a=>a.line===l.id); const tag=l.tagline[LANG]||l.tagline.en||l.tagline.ja;
   const body=l.status==='teaser'?`<div class="grid-art">${mem.map(a=>`<a class="acard ${LC[l.id]}" href="${link('artist.html',{id:a.id})}"><div class="ph door-ph" style="display:flex"><div class="door" aria-hidden="true"></div></div><div class="nm"><b>${aNameHTML(a.id)}</b><span>${esc(t('teaser_title'))}</span></div></a>`).join('')}</div>`
    :['vocal','rap','dance',null].map(u=>{const m=mem.filter(a=>a.unit===u); if(!m.length)return ''; return `${u?`<h3 class="label muted unit-h">${t('units.'+u)}</h3>`:''}<div class="grid-art">${m.map(a=>`<a class="acard ${LC[l.id]}" href="${link('artist.html',{id:a.id})}"><div class="ph">${a.portrait?img(a.portrait.src,aName(a.id),a.portrait.focal,'','4/5'):''}</div><div class="nm"><b>${aNameHTML(a.id)}</b><span>${l.name}${a.unit?' · '+t('units.'+a.unit):''}</span></div></a>`).join('')}</div>`;}).join('');
   return `<section class="line-block ${LC[l.id]}" id="${l.id}" aria-labelledby="h-${l.id}"><h2 id="h-${l.id}"><img src="${l.symbol}" alt="">${l.name}</h2>${tag?`<p class="slate" style="margin-top:8px">${L(tag)}</p>`:''}${body}</section>`; }).join('')}</div>`;
}
function renderArtist(){ const id=qs.get('id'); const a=D.art[id];
  if(!a){ main().innerHTML=pageHead(esc(t('not_found')),'')+`<div class="wrap"><div class="state error" role="alert"><h3>${esc(t('not_found'))}</h3><a class="btn" href="${link('artists.html')}">${esc(t('nav.artists'))}</a></div></div>`; return; }
  document.title=aName(id)+' — AEROAURUM';
  const l=D.lines.find(x=>x.id===a.line); const rels=D.releases.filter(r=>r.artist===id); const vids=D.videos.filter(v=>v.artists.length===1&&v.artists[0]===id);
  const mvs=vids.filter(v=>v.type!=='short'), shorts=vids.filter(v=>v.type==='short');
  const crumb=`<nav class="crumbs" aria-label="Breadcrumb"><a href="${link('artists.html')}">${esc(t('nav.artists'))}</a> / <a href="${link('artists.html')}#${l.id}">${l.name}</a></nav>`;
  const n=a.name; const native=[n.ko,n.ja].filter(Boolean).join(' · ');
  main().innerHTML=`<div class="wrap page-head">${crumb}<div class="detail ${LC[a.line]}"><div class="ph ${a.portrait?'':'door-ph'}" ${a.portrait?'':'style="display:flex"'}>${a.portrait?img(a.portrait.src,aName(id),a.portrait.focal,'','4/5'):'<div class="door"></div>'}</div>
   <div><span class="chip ${LC[a.line]}" style="color:var(--lc)"><img src="${l.symbol}" alt="">${l.name}${a.unit?' · '+t('units.'+a.unit):''}</span><h1 style="margin-top:20px">${L(n.latin||n.ja)}</h1>${native?`<p class="native">${L(native)}</p>`:''}
   <dl class="kv"><dt>${esc(t('line'))}</dt><dd>${l.name}</dd>${a.unit?`<dt>${esc(t('unit'))}</dt><dd>${t('units.'+a.unit)}</dd>`:''}<dt>${esc(t('releases'))}</dt><dd>${rels.length}</dd><dt>${esc(t('videos'))}</dt><dd>${vids.length}</dd><dt>${esc(t('credits'))}</dt><dd>JUN</dd><dt>${esc(t('label'))}</dt><dd>AeroAurum</dd></dl>
   <div class="teaser" role="status"><span class="label">Profile</span><p>${esc(t('profile_soon'))}</p></div>
   ${a.portrait?`<p class="source-note">${esc(t('source'))}: ${esc(a.portrait.source)}</p>`:''}</div></div></div>
   ${a.status==='teaser'?`<section class="section"><div class="wrap">${teaser(true)}</div></section>`:''}
   ${rels.length?`<section class="section alt"><div class="wrap"><div class="sec-head"><h2>${esc(t('releases'))}</h2></div><div class="grid-rel">${rels.map(relCard).join('')}</div></div></section>`:''}
   ${mvs.length?`<section class="section"><div class="wrap"><div class="sec-head"><h2>${esc(t('videos'))}</h2><span class="label muted">${mvs.length}</span></div><div class="grid-vid">${mvs.map(v=>vCard(v)).join('')}</div></div></section>`:''}
   ${shorts.length?`<section class="section alt"><div class="wrap"><div class="sec-head"><h2>${esc(t('shorts'))}</h2><span class="label muted">${shorts.length}</span></div><div class="grid-short" id="shorts">${shorts.slice(0,12).map(v=>vCard(v)).join('')}</div>${shorts.length>12?`<p style="margin-top:24px"><button class="btn" id="more-shorts">${esc(t('load_more'))} (${shorts.length-12})</button></p>`:''}</div></section>`:''}`;
  const mb=$('#more-shorts'); mb&&mb.addEventListener('click',()=>{$('#shorts').innerHTML=shorts.map(v=>vCard(v)).join(''); mb.remove(); $('#shorts .vcard:nth-child(13)')?.focus();});
}
let F={line:'all',artist:'all',format:'all',type:'mv'};
function renderDisco(){
  const counts=Object.fromEntries(D.lines.map(l=>[l.id,D.releases.filter(r=>r.line===l.id).length]));
  main().innerHTML=pageHead(esc(t('nav.discography')),'')+`<div class="wrap" style="padding-bottom:96px"><div class="filters">${tabs('line',[{v:'all',label:t('all'),count:D.releases.length},...lineTabs(counts)],F.line)}
   <label class="select"><span class="sr-only">${esc(t('artist'))}</span><select id="f-artist"><option value="all">${esc(t('all_artists'))}</option>${D.artists.filter(a=>D.releases.some(r=>r.artist===a.id)).map(a=>`<option value="${a.id}" ${F.artist===a.id?'selected':''}>${esc(aName(a.id))}</option>`).join('')}</select></label>
   <label class="select"><span class="sr-only">${esc(t('format'))}</span><select id="f-format"><option value="all">${esc(t('all_formats'))}</option>${['Album','Single'].map(f=>`<option ${F.format===f?'selected':''}>${f}</option>`).join('')}</select></label></div><div id="disco" aria-live="polite"></div></div>`;
  const draw=()=>{ let rs=D.releases.filter(r=>(F.line==='all'||r.line===F.line)&&(F.artist==='all'||r.artist===F.artist)&&(F.format==='all'||r.format===F.format));
    if(F.line!=='all'&&!rs.length&&F.artist==='all'&&F.format==='all'){ $('#disco').innerHTML=teaser(F.line==='c-lav'); return; }
    $('#disco').innerHTML=rs.length?`<p class="label muted" style="margin-bottom:16px">${rs.length} ${esc(t('releases'))}</p><div class="grid-rel">${rs.map(relCard).join('')}</div>`:stateEmpty(); };
  bindTabs(main(),(id,v)=>{F.line=v;draw();}); $('#f-artist').onchange=e=>{F.artist=e.target.value;draw();}; $('#f-format').onchange=e=>{F.format=e.target.value;draw();};
  main().addEventListener('click',e=>{ if(e.target.closest('[data-reset]')){F={...F,line:'all',artist:'all',format:'all'}; renderDisco();}});
  draw();
}
function renderRelease(){ const r=D.rel[qs.get('id')];
  if(!r){ main().innerHTML=pageHead(esc(t('not_found')),'')+`<div class="wrap"><div class="state error" role="alert"><h3>${esc(t('not_found'))}</h3><a class="btn" href="${link('discography.html')}">${esc(t('nav.discography'))}</a></div></div>`; return; }
  document.title=r.title+' — AEROAURUM';
  const vids=D.videos.filter(v=>v.artists.length===1&&v.artists[0]===r.artist&&v.type==='mv').slice(0,6);
  const dur=ms=>ms?`${Math.floor(ms/60000)}:${String(Math.round(ms/1000)%60).padStart(2,'0')}`:'';
  main().innerHTML=`<div class="wrap page-head"><nav class="crumbs" aria-label="Breadcrumb"><a href="${link('discography.html')}">${esc(t('nav.discography'))}</a> / <a href="${link('artist.html',{id:r.artist})}">${esc(aName(r.artist))}</a></nav>
   <div class="detail"><div class="cover">${r.cover?img(r.cover.src,r.title,'50% 50%','','1/1'):`<div class="cv-type" style="aspect-ratio:1/1"><span class="label">${esc(t('pre_release'))}</span><b style="font-size:40px">${L(r.title)}</b><span class="label">${esc(aName(r.artist))}</span></div>`}</div>
   <div>${lineChip(r.line)} ${r.status==='pre-release'?`<span class="badge pre">${esc(t('pre_release'))}</span>`:''}<h1 style="margin-top:16px">${L(r.title)}</h1><p class="native"><a href="${link('artist.html',{id:r.artist})}">${aNameHTML(r.artist)}</a></p>
    <dl class="kv"><dt>${esc(t('release_date'))}</dt><dd>${fmtDate(r.release_date)}</dd><dt>${esc(t('format'))}</dt><dd>${esc(r.format)} · ${r.track_count} tracks</dd><dt>${esc(t('label'))}</dt><dd>AeroAurum</dd><dt>${esc(t('credits'))}</dt><dd>JUN</dd></dl>
    <div style="display:flex;gap:12px;flex-wrap:wrap">${listenHTML(r,false)}</div>
    ${r.tracks&&r.tracks.length?`<h2 class="label muted" style="margin:40px 0 12px">${esc(t('tracks'))}</h2><ol class="tracks">${r.tracks.map(tr=>`<li><span class="n">${String(tr.no).padStart(2,'0')}</span><span>${L(tr.title)}</span><span class="t">${dur(tr.ms)}</span></li>`).join('')}</ol>`:''}
    <p class="source-note">${esc(t('source'))}: ${esc(r.cover?r.cover.source:r.review)}</p></div></div></div>
   ${vids.length?`<section class="section alt"><div class="wrap"><div class="sec-head"><h2>${esc(t('more_from',{a:aName(r.artist)}))}</h2></div><div class="grid-vid">${vids.map(v=>vCard(v)).join('')}</div></div></section>`:''}`;
}
let VPAGE=24;
function renderVideos(){
  const counts=Object.fromEntries(D.lines.map(l=>[l.id,D.videos.filter(v=>v.lines[0]===l.id).length]));
  if(F.line==='all')F.line='ore-a';
  main().innerHTML=pageHead(esc(t('nav.videos')),`${D.videos.length} ${esc(t('facts.videos'))} · <a class="more" href="${esc(D.channel)}" target="_blank" rel="noopener">${esc(t('whole_channel'))} ↗</a>`)+`<div class="wrap" style="padding-bottom:96px"><div class="filters">${tabs('vline',lineTabs(counts),F.line)}
   <label class="select"><span class="sr-only">${esc(t('artist'))}</span><select id="f-vartist"></select></label>${tabs('vtype',[{v:'mv',label:'MV'},{v:'short',label:t('shorts')},{v:'other',label:t('talk')+' / '+t('episode')}],F.type)}</div><div id="vids" aria-live="polite"></div></div>`;
  const fillArtists=()=>{ const as=D.artists.filter(a=>a.line===F.line&&D.videos.some(v=>v.artists.includes(a.id))); $('#f-vartist').innerHTML=`<option value="all">${esc(t('all_artists'))}</option>`+as.map(a=>`<option value="${a.id}" ${F.artist===a.id?'selected':''}>${esc(aName(a.id))}</option>`).join(''); };
  const draw=()=>{ let vs=D.videos.filter(v=>v.lines[0]===F.line&&v.lines.length===1&&(F.artist==='all'||v.artists.includes(F.artist))&&(F.type==='other'?['talk','episode','teaser','video'].includes(v.type):v.type===F.type));
    const total=D.videos.filter(v=>v.lines[0]===F.line).length;
    if(!total){ $('#vids').innerHTML=teaser(F.line==='c-lav'); return; }
    if(!vs.length){ $('#vids').innerHTML=stateEmpty(); return; }
    $('#vids').innerHTML=`<p class="label muted" style="margin-bottom:16px">${vs.length}</p><div class="${F.type==='short'?'grid-short':'grid-vid'}">${vs.slice(0,VPAGE).map(v=>vCard(v)).join('')}</div>${vs.length>VPAGE?`<p style="margin-top:32px"><button class="btn" id="vmore">${esc(t('load_more'))} (${vs.length-VPAGE})</button></p>`:''}`;
    const b=$('#vmore'); b&&b.addEventListener('click',()=>{ const k=VPAGE; VPAGE+=24; draw(); $$('#vids .vcard')[k]?.focus(); }); };
  fillArtists();
  bindTabs(main(),(id,v)=>{ VPAGE=24; if(id==='vline'){F.line=v;F.artist='all';fillArtists();} if(id==='vtype')F.type=v; draw(); });
  $('#f-vartist').onchange=e=>{F.artist=e.target.value;VPAGE=24;draw();};
  main().addEventListener('click',e=>{ if(e.target.closest('[data-reset]')){F.artist='all';F.type='mv';renderVideos();}});
  draw();
}
let NL='all';
function renderNews(){ const counts=Object.fromEntries(D.lines.map(l=>[l.id,D.news.filter(n=>n.line===l.id).length]));
  main().innerHTML=pageHead(esc(t('nav.news')),'')+`<div class="wrap" style="padding-bottom:96px"><div class="filters">${tabs('nline',[{v:'all',label:t('all'),count:D.news.length},...lineTabs(counts)],NL)}</div><div id="newslist" aria-live="polite"></div></div>`;
  const draw=()=>{ const ns=D.news.filter(n=>NL==='all'||n.line===NL); $('#newslist').innerHTML=ns.length?`<ul class="news">${ns.map(newsRow).join('')}</ul>`:teaser(NL==='c-lav'); };
  bindTabs(main(),(id,v)=>{NL=v;draw();}); draw(); }
function renderAbout(){
  main().innerHTML=pageHead('About','AeroAurum Entertainment')+`<section class="section alt"><div class="wrap"><div class="st-grid"><p class="st-big">Music. Rooms.<br><em>The people who stay.</em></p><div class="st-side"><p>${esc(t('label_body'))}</p></div></div></div></section>
  <section class="section"><div class="wrap"><div class="sec-head"><h2>${esc(t('lines'))}</h2></div><div class="lines">${D.lines.map(l=>`<a class="line-card ${LC[l.id]}" href="${link('artists.html')}#${l.id}"><div class="info" style="border-top-width:4px"><img src="${l.symbol}" alt="" width="40" height="40"><h3 style="margin-top:16px">${l.name}</h3><p class="tag">${l.city?esc(l.city)+' · ':''}${D.artists.filter(a=>a.line===l.id).length} ${esc(t('facts.artists'))}</p><div class="enter">${esc(t('enter'))} →</div></div></a>`).join('')}</div></div></section>
  <section class="section alt"><div class="wrap"><dl class="kv"><dt>${esc(t('credits'))}</dt><dd>JUN</dd><dt>${esc(t('label'))}</dt><dd>AeroAurum</dd><dt>${esc(t('email'))}</dt><dd><a class="mail" href="mailto:aeroaurum@proton.me">aeroaurum@proton.me</a></dd><dt>YouTube</dt><dd><a class="mail" href="${esc(D.channel)}" target="_blank" rel="noopener">AeroAurum ↗</a></dd><dt>YouTube Japan</dt><dd><a class="mail" href="https://www.youtube.com/@aeroaurumjp" target="_blank" rel="noopener">AeroAurum Japan @aeroaurumjp ↗</a></dd></dl><p class="about-disclosure">${esc(t('disclosure'))}</p></div></section>`; }
function renderContact(){ main().innerHTML=pageHead(esc(t('contact')),esc(t('contact_body')))+`<div class="wrap" style="padding-bottom:128px"><a class="btn primary" style="text-transform:none;letter-spacing:.02em;font-size:18px;min-height:64px;padding:0 32px" href="mailto:aeroaurum@proton.me">aeroaurum@proton.me →</a>
  <dl class="kv" style="margin-top:48px"><dt>Licensing</dt><dd>aeroaurum@proton.me</dd><dt>Press</dt><dd>aeroaurum@proton.me</dd><dt>Partnership</dt><dd>aeroaurum@proton.me</dd></dl></div>`; }
const R={home:renderHome,artists:renderArtists,artist:renderArtist,discography:renderDisco,release:renderRelease,videos:renderVideos,news:renderNews,about:renderAbout,contact:renderContact};
function render(){ shell(); (R[PAGE]||window.AA_custom||(()=>{}))(D,{t,esc,L,aName,relCard,vCard,tabs,bindTabs,teaser,stateEmpty,listenHTML,lineChip,img,link}); mobilePos(); }
function mobilePos(){ const mq=matchMedia('(max-width:860px)'); $$('[data-mobile-pos]').forEach(i=>{ i.dataset.deskPos=i.dataset.deskPos||i.style.objectPosition; i.style.objectPosition=mq.matches?i.dataset.mobilePos:i.dataset.deskPos; }); }
addEventListener('resize',()=>mobilePos());
async function boot(){
  main().innerHTML=`<div class="wrap" style="padding:64px var(--margin)" aria-busy="true"><span class="sr-only" role="status">Loading</span><div class="skeleton" style="height:56px;width:50%"></div><div class="grid-rel" style="margin-top:32px">${'<div><div class="skeleton" style="aspect-ratio:1/1"></div><div class="skeleton" style="height:14px;margin-top:12px;width:70%"></div></div>'.repeat(6)}</div></div>`;
  try{ await load(); T=D.i18n[LANG]; render(); if(location.hash){const el=document.getElementById(location.hash.slice(1)); el&&el.scrollIntoView();} }
  catch(err){ console.error(err); main().innerHTML=`<div class="wrap" style="padding:64px 0"><div class="state error" role="alert"><h3>Couldn't load content / 콘텐츠를 불러오지 못했습니다</h3><p>${esc(err.message)}</p><button class="btn" onclick="location.reload()">Try again</button></div></div>`; }
}
window.AA={get D(){return D},t:(...a)=>t(...a),esc,L,aName:(...a)=>aName(...a),relCard:(...a)=>relCard(...a),vCard:(...a)=>vCard(...a),tabs:(...a)=>tabs(...a),bindTabs,teaser:(...a)=>teaser(...a),stateEmpty:(...a)=>stateEmpty(...a),listenHTML:(...a)=>listenHTML(...a),lineChip,img,link,openVideo};
boot();
})();
