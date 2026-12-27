'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const locales={
en:{stage:'Stage',motion:'Movement',film:'Films',play:'Play',pause:'Pause',save:'Save poster',study:'Eight-count photo study',beat:'Beat',phases:['Start','Extend','Turn','Hold'],floor:'Choose a dancer. Watch where she puts her weight on the fourth count.',screen:'Watch the original films and shorts on YouTube.',r:'Cut',z:'Hold',u:'Land',roxy:'My palm hits the floor. That’s the cut.',zean:'One foot. I can stay here.',ruke:'I’ve stopped. My skirt needs another count.',works:'Films',all:'All',top:'Back to top ↑',on:'Metronome on',off:'Metronome off',close:'Close',png:'Download PNG',error:'Sound unavailable'},
ko:{stage:'무대',motion:'움직임',film:'영상',play:'재생',pause:'일시 정지',save:'포스터 저장',study:'여덟 박자의 기록',beat:'박자',phases:['시작','뻗기','전환','멈춤'],floor:'한 명을 골라 보세요. 네 번째 박자에 어디에 무게를 싣는지 보세요.',screen:'뮤직비디오와 쇼츠 원본을 YouTube에서 만나 보세요.',r:'끊기',z:'버티기',u:'착지',roxy:'손바닥이 바닥에 닿는 순간, 딱 끊어.',zean:'한 발이면 돼. 이대로 더 버틸 수 있어.',ruke:'난 멈췄는데 치맛자락은 한 박자 더 가네.',works:'영상',all:'전체',top:'맨 위로 ↑',on:'박자음 켜짐',off:'박자음 꺼짐',close:'닫기',png:'PNG 다운로드',error:'소리 재생 불가'},
ja:{stage:'ステージ',motion:'動き',film:'映像',play:'再生',pause:'一時停止',save:'ポスター保存',study:'8カウントの写真習作',beat:'拍',phases:['始動','伸び','転換','静止'],floor:'ひとり選んでみて。4拍目、どこに重心を置いている？',screen:'MVやショート動画をYouTubeでご覧いただけます。',r:'切る',z:'保つ',u:'着地',roxy:'手のひらが床に触れた瞬間、切る。',zean:'片足で十分。このまま、まだいける。',ruke:'私は止まったよ。スカートは、あと一拍。',works:'映像',all:'すべて',top:'上へ ↑',on:'クリック音 オン',off:'クリック音 オフ',close:'閉じる',png:'PNGを保存',error:'音声を再生できません'}
};
const films=[
['2026-11-28','Half Spoon','RUKE','16:9','bEb-vA5oG3s'],
['2026-11-13','선은 여기 (THE LINE)','ROXY','16:9','CKNx4FLpLrk'],
['2026-11-13','조명 너무 세.  /  THE LINE','ROXY','9:16','27WzmVNGS8Q'],
['2026-10-08','3, 2, 1 같이 따라 해요','RUKE × ZEAN','9:16','1V6TOc3E73E'],
['2026-10-03','3, 2, 1 — Dance With Us!','ROXY','9:16','vHAdpDD_H2Q'],
['2026-10-03','3, 2, 1 — Dance With Us!','RANYA × RUKE','9:16','Vo_LSpgQ9pE'],
['2026-10-01','3, 2, 1 — Dance With Us!','RANYA × ZEAN','9:16','IWNM8yUJuj4'],
['2026-09-11','You Looked. ZEAN Looked Back.','ZEAN','9:16','eHkhamO_CR8'],
['2026-09-11','RIBBON ORBIT','ZEAN','16:9','6_I5XmS2Xwc'],
['2026-09-05','Act 2　EP.06　Axis // 축','ORE-A','16:9','Ryg2fDEQcsQ']
];
const playIcon=$('#play path').getAttribute('d'), img=$('#key'), stage=$('#stage'), range=$('#scrub'), wave=$('#wave');
const pad=n=>String(n).padStart(2,'0'), paths=Array.from({length:8},(_,i)=>window.framesMap?.[i+1]||'/assets/orea-v22/dance/p'+(i+1)+'.webp');
let n=4, playing=false,sound=false,ctx,member='zean',lang='en',t=locales.en,filter=0,raf=0,deadline=0;
const tick=60000/118;
const beats=paths.map((path,i)=>{
 const el=document.createElement('button');el.textContent=pad(i+1);el.onclick=()=>manual(i+1);$('.beats').append(el);return el
});
const images=paths.map(src=>{const im=new Image();im.src=src;return im});
function renderWave(){
 const w=wave.clientWidth,h=32;if(!w)return;
 const ratio=window.devicePixelRatio||1;wave.width=w*ratio;wave.height=h*ratio;
 const c=wave.getContext('2d');c.scale(ratio,ratio);
 for(let j=0;j<8;j++){
  c.strokeStyle=n===j+1?'#123585':'#acaeb5';c.lineWidth=n===j+1?1.8:1;c.beginPath();
  const amp=n===j+1?13:5;
  for(let x=0;x<=w/8;x+=.5){
   const a=x/(w/8);c.lineTo(j*w/8+x,16+amp*Math.sin(27*a)*Math.exp(-Math.pow((a-.5)*9,2)))
  }c.stroke()
 }
}
function frame(i){
 n=i;stage.dataset.frame=n;if(img.getAttribute('src')!==paths[n-1])img.src=paths[n-1];
 img.alt='ROXY, ZEAN, RUKE — '+t.beat+' '+pad(n);
 range.value=n;range.setAttribute('aria-valuetext',t.beat+' '+n);$('.rail').style.setProperty('--where',(n-1)/7*100+'%');
 beats.forEach((b,j)=>b.setAttribute('aria-pressed',j===n-1));
 $('#phase').textContent=pad(n)+' / 08 · '+t.phases[Math.floor((n-1)/2)];renderWave()
}
function clickSound(){
 if(!sound||!ctx)return;
 const now=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
 o.type='triangle';o.frequency.value=n===1?1260:860;g.gain.setValueAtTime(.085,now);g.gain.exponentialRampToValueAtTime(.0001,now+.045);
 o.connect(g).connect(ctx.destination);o.start(now);o.stop(now+.05)
}
function labels(){
 $('#play span').textContent=playing?t.pause:t.play;
 $('#play path').setAttribute('d',playing?'M7 4h6v24H7zM19 4h6v24h-6z':playIcon);
 $('#sound span').textContent=sound?t.on:t.off;$('#sound').setAttribute('aria-pressed',sound)
}
function run(time){
 if(!playing)return;
 if(time>=deadline){const steps=1+Math.floor((time-deadline)/tick);deadline+=steps*tick;frame(1+(n-1+steps)%8);clickSound()}
 raf=requestAnimationFrame(run)
}
function stop(){playing=false;cancelAnimationFrame(raf);labels()}
function manual(i){stop();const change=n!==i;frame(i);if(change)clickSound()}
$('#play').onclick=()=>{if(playing)return stop();playing=true;labels();ctx?.resume();clickSound();deadline=performance.now()+tick;raf=requestAnimationFrame(run)};
$('#sound').onclick=async()=>{
 try{ctx??=new(window.AudioContext||window.webkitAudioContext)();await ctx.resume();sound=!sound;labels();clickSound()}
 catch{$('#sound span').textContent=t.error}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.addEventListener('resize',renderWave);
range.oninput=()=>manual(Number(range.value));
let drag=null;
stage.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;drag={id:e.pointerId,x:e.clientX,n};stage.setPointerCapture(e.pointerId)};
stage.onpointermove=e=>{if(drag?.id!==e.pointerId)return;const diff=e.clientX-drag.x;if(Math.abs(diff)>6)manual(Math.max(1,Math.min(8,drag.n+Math.round(diff*10/stage.clientWidth))))};
stage.onlostpointercapture=()=>{drag=null};
function select(m){
 member=m;$('#notes').className=m;
 all('.split button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.performer===m));
 $('#role').textContent=m.toUpperCase()+'　/　04';$('#quote').textContent=t[m];$('#openWork').textContent=m.toUpperCase()+' · '+t.works+' ↓'
}
all('.split button').forEach(b=>b.onclick=()=>{select(b.dataset.performer);frame(4);stop()});
function show(f){
 filter=f;const filters=all('.filters button');filters.forEach((b,i)=>b.setAttribute('aria-pressed',f===i));
 const val=filters[f].textContent;
 $('#catalog').innerHTML=films.filter(x=>!f||x[2].includes(val)||x[3]===val).map(([date,title,artists,fmt,id])=>'<a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/'+(fmt==='9:16'?'shorts/':'watch?v=')+id+'"><time>'+date+'</time><b>'+title+'</b><span>'+artists+'</span><small>'+fmt+'</small><svg viewBox="0 0 32 32" aria-hidden="true"><path d="'+playIcon+'"/></svg></a>').join('')
}
all('.filters button').forEach((b,i)=>b.onclick=()=>show(i));
$('#openWork').onclick=()=>show(['roxy','zean','ruke'].indexOf(member)+3);
function language(l){
 lang=l;t=locales[lang];document.documentElement.lang=l;
 all('[data-t]').forEach(el=>el.textContent=t[el.dataset.t]);
 all('.langs button').forEach(el=>el.setAttribute('aria-pressed',el.lang===l));
 $('#world').href='https://aeroaurum.com/'+({ko:'kr',ja:'jp',en:'en'})[l]+'/world-orea.html';
 range.setAttribute('aria-label',t.beat);$('.beats').setAttribute('aria-label',t.study);
 labels();select(member);frame(n);show(filter)
}
all('.langs button').forEach(b=>b.onclick=()=>language(b.lang));
const requested=new URLSearchParams(location.search).get('lang');
language(['ko','ja','en'].includes(requested)?requested:'en');
document.fonts.ready.then(renderWave);
const poster=$('#poster'),download=$('#download');
$('.exit').onclick=()=>poster.close();
poster.onclick=e=>{if(e.target===poster&&e.clientX<poster.getBoundingClientRect().left)poster.close()};
$('.save').onclick=async()=>{
 stop();const current=n,photo=images[current-1],logo=$('.brand img');
 await Promise.all([document.fonts.ready,photo.decode(),logo.decode()]);
 const paper=document.createElement('canvas');paper.width=1792;paper.height=1236;
 const c=paper.getContext('2d');
 c.fillStyle='#f8f7f4';c.fillRect(0,0,paper.width,paper.height);
 c.fillStyle='#142f71';c.font='104px Title,serif';c.fillText('Still',55,112);c.font='italic 104px Title,serif';c.fillText('Pulse',60+c.measureText('Still').width+20,112);
 c.textAlign='right';c.font='bold 30px Sans,sans-serif';c.fillText('ORE-A    /    DANCE LINE                                    '+pad(current)+'   /   08',1732,103);
 c.drawImage(photo,60,158,1672,941);
 c.font='bold 25px Sans,sans-serif';c.fillText('ROXY                    ZEAN                    RUKE',1732,1180);
 c.filter='brightness(.05)';c.drawImage(logo,60,1141,270,44);
 const url=paper.toDataURL('image/png');
 $('#poster img').src=url;download.href=url;download.download='ORE-A_Still_Pulse_'+pad(current)+'.png';
 if(!poster.open)poster.showModal()
};
