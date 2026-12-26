/* Secondary preview pages: artists, discography (+filters in URL), release, videos, news, about, contact, artist, worlds */
(async function(){
const [rel,art,vid,news,led,i18n]=await Promise.all(['releases','artists','videos','news'].map(f=>fetch('/data/'+f+'.json').then(r=>r.json())).concat([Promise.resolve({videos:[]}),fetch('/data/i18n.json').then(r=>r.json())]));
const LED=new Proxy({}, {get:(_,k)=>vid.videos.find(v=>v.id===k)});
const A=Object.fromEntries(art.artists.map(a=>[a.id,a]));
const name=id=>{const a=A[id]; if(!a) return id==='ore-a-group'?'ORE-A':id; return a.name.latin||a.name.ja;};
const LINE={'ore-a':'ORE-A','nex-a':'NEX-A','c-lav':'C-LAV'};
const fmt=d=>d?d.replace(/-/g,'.'):'';
const dur=ms=>{const s=Math.round(ms/1000); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const esc=s=>V2.esc(s);
const display=vid.videos.filter(v=>v.public&&v.site_status==='display');
const released=rel.releases.filter(r=>r.status==='released').sort((a,b)=>b.release_date.localeCompare(a.release_date));
const P=document.body.dataset.page, SUB=document.body.dataset.sub||'';
const LANGNAME={ko:{ko:'한국어',ja:'韓国語',en:'Korean'},ja:{ko:'일본어',ja:'日本語',en:'Japanese'},en:{ko:'영어',ja:'英語',en:'English'},th:{ko:'태국어',ja:'タイ語',en:'Thai'}};
const aHref=id=>id==='mia'?V2.href('artist-mia.html'):V2.href('artist.html',{id});
const relCard=r=>`<a class="rel" href="${V2.href('release.html',{id:r.id})}"><div class="cv"><img src="/${r.cover.src}" alt="${esc(r.title)} — ${esc(name(r.artist))}" width="1000" height="1000" loading="lazy"></div><div class="t"${V2.la(r.title)}>${esc(r.title)}</div><div class="m">${esc(name(r.artist))} · ${esc(V2.t(r.format==='Album'?'album':'single'))} · ${fmt(r.release_date)}</div></a>`;
// The four rooms use the portraits locked in Director's Cut 05; everyone else keeps the public portrait record.
const ROOM={mia:'50% 30%',gyurin:'50% 30%',chanya:'60% 30%',kotoha:'50% 30%'};
const face=a=>`<img src="/${ROOM[a.id]?'assets/rooms/p_'+a.id+'.webp':a.portrait.src}" alt="${esc(name(a.id))}" style="object-position:${ROOM[a.id]||a.portrait.focal}" loading="lazy">`;
const filmCard=v=>`<a class="film" href="https://www.youtube.com/watch?v=${v.id}" data-yt="${v.id}" data-title="${esc(v.title)}"><div class="th"><img src="/thumbs/${v.id}.jpg" alt="${esc(v.title)}" loading="lazy" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${v.id}/hqdefault.jpg'"><span class="pl" aria-hidden="true"></span></div><div class="t"${V2.la(v.title)}>${esc(v.title)}</div><div class="m">${esc(v.artists.map(name).join(' × '))}${v.lines[0]?' · '+LINE[v.lines[0]]:''} · ${fmt((LED[v.id]||{}).published)}</div></a>`;
const root=document.getElementById('root');
const setURL=(k,v)=>{const u=new URL(location.href); if(!v||(k!=='q'&&v==='all'))u.searchParams.delete(k); else u.searchParams.set(k,v); history.replaceState(null,'',u); V2.syncLang();};
const getP=k=>new URLSearchParams(location.search).get(k)||'all';
// Static prerender (PoC): containers marked data-ssr="1" already contain the default rendered content.
const ssr=el=>!!(el&&el.dataset&&el.dataset.ssr==='1');
const hasParams=(...ks)=>{const u=new URLSearchParams(location.search); return ks.some(k=>(u.get(k)||'')!=='');};

function artists(){
 if(ssr(root)) return;
 const blocks=art.lines.map(l=>{const mem=art.artists.filter(a=>a.line===l.id);
  const cards=mem.map(a=>a.portrait?`<a class="acard" href="${aHref(a.id)}"><div class="ph">${face(a)}</div><div class="nm"${V2.la(name(a.id))}>${esc(name(a.id))}</div><div class="ln">${l.name}${a.unit?' · '+a.unit.toUpperCase():''}</div></a>`
   :`<div class="acard"><div class="ph door" aria-hidden="true"><span>C-LAV</span></div><div class="nm"${V2.la(name(a.id))}>${esc(name(a.id))}</div><div class="ln">C-LAV · ${esc(V2.t('coming'))}</div></div>`).join('');
  const wl={ 'ore-a':'world-orea.html','nex-a':'world-nexa.html','c-lav':'world-clav.html'}[l.id];
  return `<section class="sec" style="padding-top:24px" id="${l.id}"><div class="sec-head"><h2 class="sec-title" lang="en">${l.name}</h2><a class="more" href="${V2.href(wl)}">${l.name} →</a></div><div class="art-grid">${cards}</div></section>`;}).join('');
 root.innerHTML=blocks;
}
const copy={
 ko:['아티스트, 앨범 또는 곡 검색','필터 초기화','검색 결과가 없습니다.','작품','제목 언어','발매 정보를 찾을 수 없습니다.','아티스트를 찾을 수 없습니다.','더 보기','영상','공식 MV','쇼츠','비하인드','티저'],
 ja:['アーティスト・作品名・曲名で検索','条件をクリア','該当する作品はありません。','件','タイトルの言語','作品が見つかりません。','アーティストが見つかりません。','もっと見る','映像','公式MV','ショート','舞台裏','ティザー'],
 en:['Search by artist, release or track','Clear filters','No matches.','results','Title language','Release not found.','Artist not found.','Show more','Videos','Official MV','Shorts','Behind the Music','Teasers']
}[V2.lang];
const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
function discography(){
 const t=V2.t;
 const years=[...new Set(released.map(r=>r.release_date.slice(0,4)))].sort().reverse();
 const langs=[...new Set(released.map(r=>r.language))];
 const artistsWith=[...new Set(released.map(r=>r.artist))];
 const sel=(k,label,opts)=>`<label>${esc(label)}<select data-f="${k}"><option value="all">${esc(t('all'))}</option>${opts.map(([v,n])=>`<option value="${v}" ${getP(k)===v?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
 const keep=ssr(root)&&!hasParams('q','line','artist','format','year','rl')&&!!root.querySelector('#dg');
 if(!keep) root.innerHTML=`<div class="search-line"><input id="search" type="search" maxlength="160" aria-label="${esc(copy[0])}" placeholder="${esc(copy[0])}"><button class="clear" type="button" id="reset">${esc(copy[1])}</button></div><div class="filters">${sel('line',t('line'),art.lines.map(l=>[l.id,l.name]))}${sel('artist',t('artist'),artistsWith.map(a=>[a,name(a)]))}${sel('format',t('format'),[['Album',t('album')],['Single',t('single')]])}${sel('year',t('year'),years.map(y=>[y,y]))}${sel('rl',copy[4],langs.map(l=>[l,LANGNAME[l]?.[V2.lang]||l]))}</div><p id="dg-note" class="note" role="status"></p><div class="rel-grid" id="dg"></div>`;
 const input=document.getElementById('search'), selects=[...root.querySelectorAll('[data-f]')];
 input.value=new URLSearchParams(location.search).get('q')||'';
 const draw=()=>{
  const q=normalize(input.value);
  const F=Object.fromEntries(selects.map(s=>[s.dataset.f,s.value]));
  const rs=released.filter(r=>(F.line==='all'||r.line===F.line)&&(F.artist==='all'||r.artist===F.artist)&&(F.format==='all'||r.format===F.format)&&(F.year==='all'||r.release_date.startsWith(F.year))&&(F.rl==='all'||r.language===F.rl)&&
    (!q||[r.title,r.artist,...Object.values(A[r.artist]?.name||{}),...r.tracks.map(x=>x.title)].some(x=>normalize(x).includes(q))));
  document.getElementById('dg').innerHTML=rs.map(r=>{
    const hit=q&&r.tracks.find(x=>normalize(x.title).includes(q));
    return hit?relCard(r).replace('</a>',()=>`<div class="matched">♪ ${String(hit.no).padStart(2,'0')} · ${esc(hit.title)}</div></a>`):relCard(r);
  }).join('');
  document.getElementById('dg-note').textContent=rs.length?(V2.lang==='en'?rs.length+(rs.length===1?' result':' results'):V2.lang==='ko'?'작품 '+rs.length+'개':rs.length+'件'):copy[2];
 };
 selects.forEach(s=>{if(getP(s.dataset.f)!==s.value)setURL(s.dataset.f,s.value);s.onchange=()=>{setURL(s.dataset.f,s.value);draw();};});
 input.oninput=()=>{setURL('q',input.value);draw();};
 document.getElementById('reset').onclick=()=>{selects.forEach(s=>{s.value='all';setURL(s.dataset.f,'all');});input.value='';setURL('q','');draw();input.focus();};
 if(!keep) draw();
}
function release(){
 if(ssr(root)&&root.querySelector('.sig')) return;
 const id=document.body.dataset.entity||new URLSearchParams(location.search).get('id'); const r=rel.releases.find(x=>x.id===id&&x.status==='released');
 if(!r){root.innerHTML=`<h1>${esc(copy[5])}</h1><a href="discography.html">${esc(V2.t('discography'))} →</a>`; return;}
 document.title=`${r.title} — ${name(r.artist)} — AEROAURUM`;
 const PN={apple_music:'Apple Music',spotify:'Spotify',youtube_music:'YouTube Music',amazon_music:'Amazon Music',deezer:'Deezer'};
 root.innerHTML=`<div class="sig"><div class="cv"><img src="/${r.cover.src}" alt="${esc(r.title)} — ${esc(name(r.artist))}" width="1000" height="1000"></div><div>
  <span class="kicker">${LINE[r.line]} · ${esc(V2.t(r.format==='Album'?'album':'single'))}</span><h1 class="sec-title"${V2.la(r.title)}>${esc(r.title)}</h1>
  <p class="sub"><a href="${aHref(r.artist)}">${esc(name(r.artist))}</a> · ${esc(V2.t('released'))} ${fmt(r.release_date)} · ${esc(r.label||'')}</p>
  <div class="listen-row">${Object.entries(r.links).filter(([k,u])=>u).map(([k,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${PN[k]||k} ↗</a>`).join('')}</div>
  <ol class="tracks">${r.tracks.map(x=>`<li><span class="n">${String(x.no).padStart(2,'0')}</span><span class="tt"${V2.la(x.title)}>${esc(x.title)}</span><span class="du">${dur(x.ms)}</span></li>`).join('')}</ol>
  <p class="credit">${esc(V2.t('words'))}</p></div></div>`;
}
let videosHydrated=false;
function videos(){
 const tabs=[['mv',copy[9],['mv']],['stories',copy[10],['short']],['behind',copy[11],['talk','episode']],['teaser',copy[12],['teaser']]];
 const artist=Object.prototype.hasOwnProperty.call(A,getP('artist'))?getP('artist'):'all';
 const source=display.filter(v=>artist==='all'||v.artists.includes(artist));
 const groups=tabs.filter(x=>source.some(v=>x[2].includes(v.type)));
 let current=groups.find(x=>x[0]===getP('type'))||groups[0], shown=24;
 const keep=!videosHydrated&&ssr(root)&&!hasParams('artist','type')&&!!root.querySelector('#vg'); videosHydrated=true;
 if(!keep) root.innerHTML=`<div class="search-line"><label class="video-pick">${esc(V2.t('artist'))} <select id="video-artist"><option value="all">${esc(V2.t('all'))}</option>${art.artists.filter(a=>display.some(v=>v.artists.includes(a.id))).map(a=>`<option value="${esc(a.id)}" ${a.id===artist?'selected':''}>${esc(name(a.id))}</option>`).join('')}</select></label></div><div class="vtabs" role="group" aria-label="${esc(copy[8])}">${groups.map(([k,l,types])=>`<button type="button" data-vt="${k}">${esc(l)} · ${source.filter(v=>types.includes(v.type)).length}</button>`).join('')}</div><div id="vg"></div><p id="vm" style="margin-top:32px"></p>`;
 const picker=document.getElementById('video-artist');
 picker.onchange=()=>{setURL('artist',picker.value);setURL('type','all');videos();document.getElementById('video-artist').focus();};
 const buttons=[...root.querySelectorAll('[data-vt]')];
 function draw(){
  const g=document.getElementById('vg'), more=document.getElementById('vm');
  if(!current){g.textContent=copy[2];return;}
  const [key,,types]=current;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.vt===key)));
  const vs=source.filter(v=>types.includes(v.type));
  g.innerHTML=key==='stories'?`<div class="shorts">${vs.slice(0,shown).map(v=>`<a href="https://www.youtube.com/watch?v=${v.id}" data-yt="${v.id}" data-title="${esc(v.title)}"><div class="th"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy" onerror="this.hidden=true" style="width:100%;height:100%;object-fit:cover"></div><span${V2.la(v.title)}>${esc(v.title)}</span></a>`).join('')}</div>`:`<div class="mvgrid">${vs.slice(0,shown).map(filmCard).join('')}</div>`;
  more.innerHTML=vs.length>shown?`<button class="btn" type="button" id="vmore">${esc(copy[7])} · ${Math.min(24,vs.length-shown)}</button>`:'';
  bindMore();
 }
 function bindMore(){const g=document.getElementById('vg'), m=document.getElementById('vmore');
  if(m)m.onclick=()=>{const first=shown;shown+=24;draw();g.querySelectorAll('a')[first]?.focus();};}
 buttons.forEach((b,i)=>b.onclick=()=>{current=groups[i];shown=24;setURL('type',current[0]);draw();});
 if(keep) bindMore(); else draw();
}
function newsPage(){
 if(ssr(root)) return;
 const t=V2.t;
 const items=news.items.filter(n=>n.type==='release'||n.type==='mv').sort((a,b)=>b.date.localeCompare(a.date));
 root.innerHTML=`<ul class="journal">${items.map(n=>{const title=n.type==='release'?`${name(n.artist)} — ${(n.title.en||'').replace(/ — /,' · ')}`:(n.title.orig||'');
  const inner=`<span class="d">${fmt(n.date)}</span><span class="k">${esc(t(n.type==='release'?'release_news':'mv_news'))} · ${LINE[n.line]||''}</span><span class="t"${V2.la(title)}>${esc(title)}</span><span class="go" aria-hidden="true">→</span>`;
  return n.ref.release?`<li><a href="${V2.href('release.html',{id:n.ref.release})}">${inner}</a></li>`:`<li><a href="https://www.youtube.com/watch?v=${n.ref.video}" data-yt="${n.ref.video}" data-title="${esc(title)}">${inner}</a></li>`;}).join('')}</ul>`;
}
function about(){
 if(ssr(root)) return;
 const d=i18n[V2.lang];
 root.innerHTML=`<section class="statement" style="padding-top:0"><div class="rule"></div><p>Music. Rooms. The people who stay.</p><p style="font-family:var(--sans);font-style:normal;font-size:17px;color:var(--slate);margin-top:24px">${esc(d.label_body)}</p></section>
 <dl class="kv"><dt>${esc(d.credits)}</dt><dd>JUN</dd><dt>${esc(d.label)}</dt><dd>AeroAurum</dd><dt>${esc(d.email)}</dt><dd><a href="mailto:aeroaurum@proton.me">aeroaurum@proton.me</a></dd><dt>YouTube</dt><dd><a href="https://www.youtube.com/channel/UC2Kmzk3EKCvYZeFO-ak2PXQ" target="_blank" rel="noopener">AeroAurum ↗</a></dd><dt>YouTube Japan</dt><dd><a href="https://www.youtube.com/@aeroaurumjp" target="_blank" rel="noopener">AeroAurum Japan @aeroaurumjp ↗</a></dd></dl>
 <p class="disclosure">${esc(d.disclosure)}</p>`;
}
function contact(){
 if(ssr(root)) return;
 const d=i18n[V2.lang];
 root.innerHTML=`<p class="note">${esc(d.contact_body)}</p><p style="margin-top:28px"><a class="btn solid" style="text-transform:none;letter-spacing:.02em" href="mailto:aeroaurum@proton.me">aeroaurum@proton.me →</a></p><dl class="kv" style="margin-top:48px"><dt>Licensing</dt><dd>aeroaurum@proton.me</dd><dt>Press</dt><dd>aeroaurum@proton.me</dd><dt>Partnership</dt><dd>aeroaurum@proton.me</dd></dl>`;
}
function artist(){
 const room=document.body.dataset.room;
 if(ssr(root)&&(room||root.querySelector('.sig'))) return;
 const id=document.body.dataset.entity||new URLSearchParams(location.search).get('id'); const a=Object.prototype.hasOwnProperty.call(A,id)?A[id]:null;
 if(!a||!a.portrait){root.innerHTML=`<h1>${esc(copy[6])}</h1><p class="note"><a href="artists.html">ARTISTS →</a></p>`; return;}
 if(id==='mia'){location.replace(V2.href('artist-mia.html')); return;}
 document.title=`${name(id)} — AEROAURUM`;
 const l=art.lines.find(x=>x.id===a.line);
 const rs=released.filter(r=>r.artist===id);
 const mv=display.filter(v=>v.type==='mv'&&v.artists.includes(id)).sort((x,y)=>((LED[y.id]||{}).published||'').localeCompare((LED[x.id]||{}).published||''));
 const links=`<div class="artist-links"><a href="${V2.href('world-'+a.line.replace('-','')+'.html')}">${esc(l.name)} →</a>
 ${display.some(v=>v.artists.includes(id))?`<a href="${V2.href('videos.html',{artist:id})}">${esc(copy[8])} →</a>`:''}</div>`;
 if(room){
  root.innerHTML=`<div class="room-body">${links}${rs.length?`<h2 class="sec-title" style="margin-top:34px">${esc(V2.t('releases_h'))}</h2><div class="rel-grid">${rs.map(relCard).join('')}</div>`:''}
 ${mv.length?`<h2 class="sec-title" lang="en"${rs.length?'':' style="margin-top:34px"'}>MV</h2><div class="mvgrid">${mv.slice(0,6).map(filmCard).join('')}</div>`:''}</div>`;
  return;
 }
 root.innerHTML=`<div class="sig"><div class="ph" style="aspect-ratio:4/5;overflow:hidden;max-width:460px">${a.portrait?`<img src="/${a.portrait.src}" alt="${esc(name(id))}" style="width:100%;height:100%;object-fit:cover;object-position:${a.portrait.focal}">`:`<div class="door" style="height:100%"><span>C-LAV</span></div>`}</div>
 <div><span class="kicker">${l.name}${a.unit?' · '+a.unit.toUpperCase():''}</span><h1 class="sec-title"${V2.la(name(id))}>${esc(name(id))}</h1>
 <div class="artist-links"><a href="${V2.href('world-'+a.line.replace('-','')+'.html')}">${esc(l.name)} →</a>
 ${display.some(v=>v.artists.includes(id))?`<a href="${V2.href('videos.html',{artist:id})}">${esc(copy[8])} →</a>`:''}</div>
 ${rs.length?`<h3 style="margin-top:36px" class="kicker">${esc(V2.t('releases_h'))}</h3><div class="rel-grid" style="grid-template-columns:repeat(2,1fr);margin-top:16px">${rs.map(relCard).join('')}</div>`:''}</div></div>
 ${mv.length?`<h3 class="kicker" style="margin-top:72px">MV</h3><div class="mvgrid" style="margin-top:16px">${mv.slice(0,6).map(filmCard).join('')}</div>`:''}`;
}
function world(){
 const l=SUB; const mem=art.artists.filter(a=>a.line===l);
 const roster=document.getElementById('w-roster');
 if(roster&&!ssr(roster)) roster.innerHTML=mem.map(a=>a.portrait?`<a class="acard" href="${aHref(a.id)}"><div class="ph">${face(a)}</div><div class="nm"${V2.la(name(a.id))}>${esc(name(a.id))}</div><div class="ln">${a.unit?a.unit.toUpperCase():''}</div></a>`:`<div class="acard"><div class="ph door" aria-hidden="true"><span>C-LAV</span></div><div class="nm"${V2.la(name(a.id))}>${esc(name(a.id))}</div><div class="ln">${esc(V2.t('coming'))}</div></div>`).join('');
 const rs=document.getElementById('w-releases'); if(rs&&!ssr(rs)){const list=released.filter(r=>r.line===l); rs.innerHTML=list.length?`<div class="rel-grid">${list.slice(0,6).map(relCard).join('')}</div>`:'';}
 const fl=document.getElementById('w-films'); if(fl&&!ssr(fl)){const pin=l==='nex-a'?['cJYzUIxn0GE']:[];
  const list=display.filter(v=>v.type==='mv'&&v.lines[0]===l).sort((a,b)=>(pin.includes(b.id)-pin.includes(a.id))||((LED[b.id]||{}).published||'').localeCompare((LED[a.id]||{}).published||''));
  fl.innerHTML=`<div class="mvgrid">${list.slice(0,6).map(filmCard).join('')}</div>`;}
}
const R={artists,discography,release,videos,news:newsPage,about,contact,artist,world};
V2.onRender(()=>{ (R[P]||(()=>{}))(); });
V2.renderAll();
})().catch(e=>console.error(e));
