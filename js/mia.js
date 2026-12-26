(async function(){
const [rel,vid,led]=await Promise.all([fetch('/data/releases.json').then(r=>r.json()),fetch('/data/videos.json').then(r=>r.json()),Promise.resolve({videos:[]})]);
const LED=new Proxy({}, {get:(_,k)=>vid.videos.find(v=>v.id===k)});
const fmt=d=>d?d.replace(/-/g,'.'):'';
const dur=ms=>{const s=Math.round(ms/1000); return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const album=rel.releases.find(r=>r.id==='mia-2026-12-11');
const display=vid.videos.filter(v=>v.public&&v.site_status==='display'&&v.artists.includes('mia'));
const byDate=(a,b)=>((LED[b.id]||{}).published||'').localeCompare((LED[a.id]||{}).published||'');
const mvs=display.filter(v=>v.type==='mv').sort(byDate);
const talks=display.filter(v=>v.type==='talk'||v.type==='episode').sort(byDate);
const SELECTED=['9H1gG5NJILg','B2UnWDHBNog','N-BnjrcnUds'];
const STORIES=['_xU8rNSEikE','nIDG3AQqA7I','Q3jFzqpqYbU'];
const card=(v)=>`<a class="film" href="https://www.youtube.com/watch?v=${v.id}" data-yt="${v.id}" data-title="${V2.esc(v.title)}"><div class="th"><img src="/thumbs/${v.id}.jpg" alt="${V2.esc(v.title)}" width="1280" height="720" loading="lazy"><span class="pl" aria-hidden="true"></span></div><div class="t"${V2.la(v.title)}>${V2.esc(v.title)}</div><div class="m">${fmt((LED[v.id]||{}).published)}</div></a>`;
function draw(){
 const t=V2.t;
 document.getElementById('mia-tracks').innerHTML=album.tracks.map(x=>`<li><span class="n">${String(x.no).padStart(2,'0')}</span><span class="tt"${V2.la(x.title)}>${V2.esc(x.title)}</span><span class="du">${dur(x.ms)}</span></li>`).join('');
 document.getElementById('mia-mvs').innerHTML=SELECTED.map(id=>display.find(v=>v.id===id)).filter(Boolean).map(card).join('');
 document.getElementById('mia-stories').innerHTML=STORIES.map(id=>display.find(v=>v.id===id)).filter(Boolean).map(card).join('');
 const rels=rel.releases.filter(r=>r.artist==='mia'&&r.status==='released');
 document.getElementById('mia-catalog').innerHTML=`<h3>${V2.esc(t('releases_h'))}</h3><ul class="cat-list">${rels.map(r=>`<li><span class="d">${fmt(r.release_date)}</span><a href="${V2.href('release.html',{id:r.id})}">${V2.esc(r.title)}</a><span class="d">${V2.esc(t(r.format==='Album'?'album':'single'))}</span></li>`).join('')}</ul>
 <h3>${V2.esc(t('videos_h'))}</h3><ul class="cat-list">${mvs.concat(talks).map(v=>`<li><span class="d">${fmt((LED[v.id]||{}).published)}</span><a href="https://www.youtube.com/watch?v=${v.id}" data-yt="${v.id}" data-title="${V2.esc(v.title)}">${V2.esc(v.title)}</a><span class="d">${v.type==='mv'?'MV':'Talk'}</span></li>`).join('')}</ul>`;
}
const ssr=id=>{const e=document.getElementById(id); return !!(e&&e.dataset&&e.dataset.ssr==='1');};
V2.onRender(()=>{ if(['mia-tracks','mia-mvs','mia-stories','mia-catalog'].every(ssr)) return; draw(); }); V2.renderAll();
})().catch(e=>console.error(e));
