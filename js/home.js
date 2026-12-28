/* Home: Director's Cut 05. All copy is in the static HTML; this only switches rooms, sound, the store dialog and the menu. */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const D=JSON.parse($('#aa-rooms').textContent),R=D.rooms,UI=D.ui,ids=Object.keys(R),YT='https://www.youtube.com/watch?v=';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cur='mia',on=false;
const scene=k=>{const n=$('.s-'+k+' img');if(n.dataset.src){n.src=n.dataset.src;n.removeAttribute('data-src')}};
function hero(){
 const r=R[cur];
 ids.forEach(k=>{$('.s-'+k).classList.toggle('show',k===cur);const t=$('#t-'+k);t.setAttribute('aria-selected',k===cur);t.tabIndex=k===cur?0:-1;t.style.setProperty('--p',0)});
 $('#stage').setAttribute('aria-labelledby','t-'+cur);
 $('#kick').innerHTML=r.n+(r.alt?' <span></span> '+r.alt:'');
 const h=$('#title');h.lang=r.hl;h.innerHTML=r.h;
 $('#door').innerHTML=r.door;$('#mv').href=YT+r.mv;
}
function room(){
 $$('.rm').forEach(n=>{const a=n.dataset.rm===cur;n.hidden=!a;n.querySelectorAll('[data-sec]').forEach(s=>a?s.id=s.dataset.sec:s.removeAttribute('id'))});
 $$('[data-card]').forEach(n=>{n.hidden=n.dataset.card===cur});
 reveal();
}
const io='IntersectionObserver' in window&&!calm?new IntersectionObserver(q=>q.forEach(x=>{if(x.isIntersecting){x.target.classList.remove('wait');io.unobserve(x.target)}}),{threshold:.22}):null;
function reveal(){const b=$('.rm:not([hidden]) .band');if(!io)return;io.disconnect();$$('.band.wait').forEach(n=>n.classList.remove('wait'));if(b&&b.getBoundingClientRect().top>innerHeight*.8){b.classList.add('wait');io.observe(b)}}
function soundUI(){
 document.body.classList.toggle('on',on);const r=R[cur];
 $$('[data-sound]').forEach(b=>b.setAttribute('aria-pressed',on));
 $('.snd').setAttribute('aria-label',on?UI.stop:UI.hear);
 $('#sndtext').textContent=on?r.n+' — '+r.song:UI.sound;
 $('#heartext').textContent=on?r.song:UI.hear;
 $('#hearsub').innerHTML=on?UI.stop:(r.lead?'0'+r.lead+' &nbsp;':'')+r.song;
}
function langLinks(){$$('.langs a').forEach(a=>{a.href='/'+({ko:'kr',ja:'jp',en:'en'})[a.dataset.lang]+'/'+location.search+(cur==='mia'?'':'#'+cur)})}
/* sound: silent until someone asks for it */
const A={};
/* V2.3.1 analytics hooks (no-op if /js/aa-metrics.js is absent; never throws) */
function aaP(kind,args){try{if(window.aaPreview&&typeof window.aaPreview[kind]==='function')window.aaPreview[kind].apply(null,args);else(window.__aaPreviewQueue=window.__aaPreviewQueue||[]).push([kind,args])}catch(e){}}
function track(k){if(!A[k]){const a=A[k]=new Audio('/assets/audio/'+k+'.mp3');a.loop=true;a.volume=0;a.addEventListener('timeupdate',()=>{if(cur===k)aaP('progress',['home',k,a.currentTime,a.duration])})}return A[k]}
function ramp(a,to,ms,end){clearInterval(a._r);const from=a.volume,t0=performance.now();a._r=setInterval(()=>{const p=Math.min(1,(performance.now()-t0)/ms);a.volume=Math.max(0,Math.min(1,from+(to-from)*p));if(p===1){clearInterval(a._r);end&&end()}},30)}
function hush(k,ms=700){const a=A[k];if(a&&!a.paused)ramp(a,0,ms,()=>{a.pause();a.currentTime=0})}
function start(k){const a=track(k);ids.forEach(q=>q!==k&&hush(q));a.play().then(()=>{if(on&&cur===k){ramp(a,.9,700);aaP('play',['home',k,'manual'])}else hush(k,100)}).catch(()=>{if(cur===k){on=false;soundUI()}});tick()}
function sound(v){on=v;on?start(cur):ids.forEach(k=>hush(k,450));if(!on)aaP('stop',['home']);soundUI();if(!on)$('#t-'+cur).style.setProperty('--p',0)}
function tick(){if(!on)return;const a=A[cur];if(a&&a.duration)$('#t-'+cur).style.setProperty('--p',(a.currentTime/a.duration).toFixed(4));requestAnimationFrame(()=>{clearTimeout(tick.t);tick.t=setTimeout(tick,60)})}
let sw;
function go(k,top){
 if(!Object.prototype.hasOwnProperty.call(R,k))return;
 if(top){window.scrollTo({top:0,behavior:'instant'});$('#t-'+k).focus({preventScroll:true})}
 if(k===cur)return;
 cur=k;try{history.replaceState(null,'','#'+k)}catch(e){}
 scene(k);langLinks();
 document.body.classList.add('swap');ids.forEach(q=>{$('.s-'+q).classList.toggle('show',q===k);$('#t-'+q).setAttribute('aria-selected',q===k)});
 if(on)start(k);
 clearTimeout(sw);sw=setTimeout(()=>{hero();room();soundUI();document.body.classList.remove('swap')},calm?0:300);
}
const modal=$('dialog');
function choose(i){const r=R[cur].rel[i];if(!r)return;$('#year').textContent=R[cur].n+'   /   '+r.d;$('#albumtitle').textContent=r.t;$('#cover').src='/assets/rooms/'+r.c+'.webp';$('#cover').alt=r.t;$('#track').textContent=r.f;
 const s=$('#stores');s.textContent='';r.l.forEach(([n,u])=>{const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener';a.textContent=n;const x=document.createElement('span');x.setAttribute('aria-hidden','true');x.textContent='↗';a.append(x);s.append(a)});modal.showModal()}
const head=$('header'),burger=$('.burger');
function menu(o){head.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-room],[data-rel],[data-sound],.burger,#exit,a[target=_blank]');
 if(!e.target.closest('.burger'))menu(false);
 if(!t)return;
 if(t.matches('.burger')){menu(!head.classList.contains('open'));if(head.classList.contains('open'))$('nav a').focus()}
 else if(t.id==='exit')modal.close();
 else if(t.dataset.room)go(t.dataset.room,'top' in t.dataset);
 else if(t.dataset.rel)choose(+t.dataset.rel);
 else if('sound' in t.dataset)sound(!on);
 else if(on)sound(false);
});
modal.addEventListener('click',e=>{if(e.target!==modal)return;const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&head.classList.contains('open')){menu(false);burger.focus()}});
$('#tabs').addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();const k=ids[(ids.indexOf(cur)+d+4)%4];go(k);$('#t-'+k).focus()});
let tx,ty;$('.hero').addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY},{passive:true});
$('.hero').addEventListener('touchend',e=>{const x=e.changedTouches[0].clientX-tx,y=e.changedTouches[0].clientY-ty;if(Math.abs(x)>60&&Math.abs(x)>2*Math.abs(y))go(ids[(ids.indexOf(cur)+(x<0?1:-1)+4)%4])},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)sound(false)});
addEventListener('pagehide',()=>{if(on)sound(false);ids.forEach(k=>A[k]&&A[k].pause())});
const solid=()=>head.classList.toggle('solid',scrollY>$('.hero').offsetHeight-100);addEventListener('scroll',solid,{passive:true});solid();
const own=k=>Object.prototype.hasOwnProperty.call(R,k);
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(own(k))go(k,true)});
const first=location.hash.slice(1);
if(own(first)&&first!==cur){cur=first;scene(cur);hero();room();soundUI()}else reveal();
langLinks();
const rest=()=>ids.forEach(scene);
if(document.readyState==='complete')setTimeout(rest,400);else addEventListener('load',()=>setTimeout(rest,400));
})();
