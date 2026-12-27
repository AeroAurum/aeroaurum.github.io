'use strict';
const $=q=>document.querySelector(q), all=q=>Array.from(document.querySelectorAll(q));
const words={
 rooms:['Rap Line','랩 라인','ラップライン'],records:['Records','음반','レコード'],cut:['Cutting Room','편집실','編集室'],bill:['Check out','체크아웃','チェックアウト'],
 tag:['Bags packed. Still here.','짐은 쌌어. 아직 여기야.','荷造り完了。まだいるよ。'],
 in:['Hold a name','이름을 꾹 눌러 봐','名前を長押し'],
 r:['I said I’d leave. I didn’t say when.','간다고는 했지. 언제라고는 안 했어.','帰るとは言ったよ。いつとは言ってない。'],
 e:['I cut the line. You’re welcome.','줄은 내가 잘랐어. 천만에.','線、切っといたよ。どういたしまして。'],
 k:['The key? I still have it.','열쇠? 아직 나한테 있어.','鍵？ まだ私が持ってる。'],
 clock:['Cut timing from','컷 타이밍 기준','カットのリズム'],edit:['Pick a still for each cut. Tap a number to remove it.','컷마다 사진을 골라 봐. 숫자를 누르면 빠져.','カットごとに写真を選んで。番号を押すと外せるよ。'],
 undo:['Undo','되돌리기','ひとつ戻す'],reset:['Reset','초기화','リセット'],yt:['Open MV at this cut','이 지점부터 MV 보기','ここからMVを見る'],share:['Copy edit link','편집 링크 복사','編集リンクをコピー'],
 save:['Save receipt','영수증 저장','レシートを保存'],top:['Back to top','맨 위로','トップへ'],
 thanks:['Balance due　0. You already paid attention.','결제 금액 0원. 네 시간으로 충분해.','お会計は0円。時間をもらったから。'],
 play:['Play edit','재생','再生'],pause:['Pause','일시 정지','一時停止'],
 full:['The room is yours.','이제 네 방이야.','もう、あなたの部屋。'],late:['Stay until ','체크아웃 연장　','チェックアウトを延長　'],
 added:['Link copied','복사 완료','コピーしました'],offline:['Save cut list','컷 목록 저장','カット表を保存'],
 limit:['Twelve shots per edit.','최대 12컷까지.','最大12カットです。'], receipt:['Held together','함께한 시간','一緒にいた時間'],
 apple:['Album on Apple Music','Apple Music에서 듣기','Apple Musicで聴く'], film:['Watch MV','MV 보기','MVを見る'],
 time:['Start time','시작 시간','開始時間'], replay:['Replay','다시 재생','もう一度再生']
};
const langs=['en','ko','ja'],num=x=>String(x).padStart(2,'0'),fmt=n=>num(Math.floor(n/60))+':'+num(Math.floor(n%60));
let lang=Math.max(0,langs.indexOf(new URLSearchParams(location.search).get('lang'))),t=k=>words[k][lang];
const names=catalog.map(a=>a.artist),keys=['r','e','k'],red=['#c5281b','#a04500','#b20758'],rem=matchMedia('(prefers-reduced-motion:reduce)');
function button(parent,label,fn){const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b}
const bill=[0,0,0];let extensions=0,person=-1,holdStart=0,releaseAt=0,paintId=0;
const heroes=all('.cast button');
function pose(i,u,sec){
 const x=i===0?115+214*u:115,top=i===2?244+99*u:244,alt=Math.floor(sec*2.8)%2,split=i===1?u*(alt&&!rem.matches?112:72):0;
 const pieces='M'+x+' 244H'+(603-split/3)+'V642H'+x+'Z M603 '+(244+split)+'H838V642H603Z M838 '+top+'H1220V642H838Z';
 $('#field').setAttribute('d',pieces);
 $('#lines').style.display=i===1&&split?'block':'none';
 $('#mobfield').setAttribute('d','M0 '+(385+split*.57)+'H279V1115H0Z M279 '+(385+(i===0?66*u:0))+'H520V1115H279Z M520 '+(385+(i===2?66*u:0))+'H720V1115H520Z');
 $('.wide .mast').setAttribute('transform',i===0?'translate(0 '+u*21+')':i===1?'translate('+(alt&&!rem.matches?8:-6)*u+' 0)':'');
 $('.wide use').setAttribute('transform','translate(1127 121) rotate('+(13+(i===2?u*35:0))+')');
 $('.slim .mast').setAttribute('transform','translate(0 '+u*35+')');
 $('.lead').style.setProperty('--accent',red[i]||red[0]);
 $('.lead').style.setProperty('--play',i===2?'#a30e50':i===1?'#b94900':'#ce251d');
}
function clearPose(){
 cancelAnimationFrame(paintId);person=-1;releaseAt=0;pose(-1,0,0);
 heroes.forEach(b=>b.classList.remove('active'));$('#remark').textContent='';$('.caption').removeAttribute('data-playing');$('.caption i').textContent=t('tag');
}
function draw(now){
 if(person<0)return;
 const sec=Math.max(0,(now-holdStart)/1000),f=person===1?1:Math.min(1,sec/.65);
 if(releaseAt&&now>=releaseAt){clearPose();return}
 pose(person,rem.matches?1:1-(1-f)**3,sec);
 if(!rem.matches||releaseAt)paintId=requestAnimationFrame(draw)
}
function down(i){
 if(person>=0&&!releaseAt)up(person);
 clearPose();person=i;holdStart=performance.now();
 heroes[i].classList.add('active');$('#remark').textContent=t(keys[i]);$('.caption').setAttribute('data-playing',''); if(matchMedia('(min-width:901px)').matches) $('.caption i').textContent=t(keys[i]);
 draw(holdStart)
}
function up(i){
 if(i!==person||releaseAt)return;
 const n=performance.now(),s=(n-holdStart)/1000;
 bill[i]+=s;receipt();releaseAt=n+Math.max(s<.32?1550:0,[357,0,2857][i]);
 if(rem.matches)draw(n)
}
heroes.forEach((b,i)=>{
 b.onpointerdown=e=>{if(e.button!==0)return;try{b.setPointerCapture(e.pointerId)}catch(_){}down(i)};
 b.onpointerup=()=>up(i);b.onpointercancel=()=>up(i);b.onlostpointercapture=()=>{if(person===i&&!releaseAt)up(i)};b.oncontextmenu=e=>e.preventDefault();
 b.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)down(i)}};
 b.onkeyup=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();up(i)}};b.onblur=()=>up(i);
 b.onclick=e=>{if(e.detail===0&&person!==i){down(i);up(i)}}
});
window.addEventListener('blur',()=>{if(person>=0)up(person)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&person>=0)up(person)});
let selected=0,track=7;
const albums=names.map((name,i)=>button($('#albums'),name,()=>{selected=i; track=[7,6,0][i];record()}));
const shots=['R1','E1','K3'],mshots=['R1m','E2','K2'],mvIDs=['xhuCtDiUaiw','jjsmOlGuZJo','fMdQaZAg0B0'];
function record(){
 const a=catalog[selected],s=$('.shoot');s.dataset.a=selected;
$('.shoot source').srcset='/assets/orea-v22/rap/'+mshots[selected]+'.webp';
 $('.shoot img').src='/assets/orea-v22/rap/'+shots[selected]+'.webp';$('.shoot img').alt=a.artist;
 $('.byline span').textContent=a.date.replaceAll('-',' / ');$('.byline strong').textContent=a.artist;
 albums.forEach((b,i)=>b.setAttribute('aria-pressed',i===selected));
 $('#cover').src='/assets/orea-v22/rap/c'+a.artist[0]+'.webp';$('#cover').alt=a.name;
 $('.trackside h3').textContent=a.name;
 const total=a.tracks.reduce((s,r)=>s+r[1],0);
 $('.trackside .meta').textContent=a.artist+'　 /　 '+a.tracks.length+'　·　'+fmt(Math.round(total/1000));
 $('#listen').href=a.url;$('#listen').textContent=t('apple');
 $('#film').href='https://www.youtube.com/watch?v='+mvIDs[selected];$('#film').textContent=t('film')+'　/　'+['Follow the Light','MY TEMPO','Vacuum Zone'][selected];
 const spec=$('.spectrum'),list=$('ol');spec.replaceChildren();list.replaceChildren();
 a.tracks.forEach(([title,ms],i)=>{
 const time=fmt(Math.round(ms/1000)),b=button(spec,'',()=>pick(i));b.title=title+' · '+time;b.setAttribute('aria-label',b.title);
 b.style.flex=ms+' 1 0%';b.style.setProperty('--tint','hsl('+([350,11,247][selected]+i*[2,4,9][selected])+'deg 79% '+(38+i*2.8)+'%)');
 const li=document.createElement('li');list.append(li);const row=button(li,'',()=>pick(i));
 for(const str of [num(i+1),title,time]){let cell=document.createElement('span');cell.textContent=str;row.append(cell)}
 });pick(track)
}
function pick(i){track=i;const a=catalog[selected];for(const q of ['ol button','.spectrum button'])all(q).forEach((el,n)=>el.setAttribute('aria-pressed',n===track));
 $('#now').textContent=num(i+1)+'　'+a.tracks[i][0]+'　/　'+fmt(Math.round(a.tracks[i][1]/1000))}
const frames=['G3','G2','G2m','G3','G2'],positions=['50% 50%','50% 50%','50% 32%','53% 34%','50% 73%'],zoom=[1,1,1,1.09,1.05];
let pausedAt=0;let movie=1,start=53.8,sequence=[0,1,3,2,4],playing=false,clock=0,timer=0,index=-1;
const sel=$('#movie'),seek=$('#seek'),initial=()=>movie===1?53.8:0;
videos.forEach((v,i)=>sel.add(new Option(v.name,i)));
const params=new URLSearchParams(location.hash.slice(1));
if(params.has('mix')&&Number.isInteger(Number(params.get('v')))&&videos[+params.get('v')]&&/^[0-4]{1,12}$/.test(params.get('mix'))){
 movie=+params.get('v');sequence=Array.from(params.get('mix'),Number);start=Math.max(0,Math.min(Number(params.get('s'))||0,videos[movie].cuts.at(-1)));setTimeout(()=>$('#cut').scrollIntoView(),200);
}
function still(el,n){el.src='/assets/orea-v22/rap/'+frames[n]+'.webp';el.style.objectPosition=positions[n];el.style.transformOrigin=['center','center','center','50% 0','50% 25%'][n];el.style.transform='scale('+zoom[n]+')'}
frames.forEach((_,i)=>{let b=button($('#frames'),'',()=>{if(sequence.length>=12){$('#notice').textContent=t('limit');return}stop();sequence.push(i);reel();show(sequence.length-1,start)});b.setAttribute('aria-label','+ '+(i+1));let img=new Image;img.alt='';still(img,i);b.append(img)});
function show(n,sec){if(n!==index){index=n;still($('#still'),sequence[n]??0);all('#reel button').forEach((b,i)=>b.classList.toggle('current',n===i))}
 $('#counter').textContent=fmt(sec)+'.'+num(Math.floor(sec*100)%100);seek.value=sec;
 $('#yt').href='https://www.youtube.com/watch?v='+videos[movie].id+'&t='+Math.floor(sec)+'s'
}
function reel(){
 $('#notice').textContent='';$('#reel').replaceChildren();index=-1;
 sequence.forEach((n,i)=>{button($('#reel'),num(n+1),()=>{stop();sequence.splice(i,1);reel()})});
 $('#play').disabled=$('#undo').disabled=$('#share').disabled=!sequence.length;
 show(0,start)
}
function select(){
 sel.value=movie;let v=videos[movie],end=v.cuts.at(-1);seek.max=end;
 $('#timeline').replaceChildren();for(let s of v.cuts){let el=document.createElement('i');el.style.left=100*s/end+'%';$('#timeline').append(el)}
 $('#from').textContent='00:00';$('#to').textContent=fmt(end);reel();
}
function stop(){pausedAt=0;cancelAnimationFrame(timer);playing=false;$('#play').textContent=t('play')}
function play(){
 if(playing){const previous=performance.now()-clock;stop();pausedAt=previous;return}
 playing=true;$('#play').textContent=t('pause');clock=performance.now()-pausedAt;pausedAt=0;
 let cuts=videos[movie].cuts.filter(c=>c>start+.04);
 let times=[start,...cuts.slice(0,sequence.length-1)],span=videos[movie].cuts.at(-1);
 while(times.length<sequence.length)times.push(times.at(-1)+1.2);
 function tick(now){const sec=start+(now-clock)/1000;
 let n=times.filter(s=>s<=sec).length-1;show(Math.max(0,n),Math.min(sec,span));
 if(sec>=times.at(-1)+1.1){stop();$('#play').textContent=t('replay');return}
 timer=requestAnimationFrame(tick)}
 timer=requestAnimationFrame(tick);
}
sel.onchange=()=>{stop();movie=+sel.value;start=initial();select()};
seek.oninput=()=>{stop();start=+seek.value;show(0,start)};
$('#play').onclick=play;$('#undo').onclick=()=>{stop();sequence.pop();reel()};
$('#reset').onclick=()=>{stop();sequence=[0,1,3,2,4];start=initial();reel()};
function save(url,name){const a=document.createElement('a');a.download=name;a.href=url;a.click()}
const local=location.protocol==='file:';
$('#share').onclick=async()=>{
 let link=location.href.split('#')[0].split('?')[0]+'?lang='+langs[lang]+'#mix='+sequence.join('')+'&v='+movie+'&s='+start.toFixed(2);
 if(local){save('data:text/plain;charset=utf-8,'+encodeURIComponent(videos[movie].name+'\n'+start.toFixed(2)+' s\n'+sequence.map(a=>num(a+1)).join(' / ')+'\n'+$('#yt').href),'ORE-A-cut.txt');return}
 try{await navigator.clipboard.writeText(link);$('#notice').textContent=t('added')}catch{$('#notice').textContent=link}
};
function receipt(){
 $('#charges').replaceChildren();
 names.concat(t('receipt')).forEach((name,i)=>{let row=document.createElement('p'),s=document.createElement('span');row.textContent=name;s.textContent=(i===3?bill.reduce((a,b)=>a+b,0):bill[i]).toFixed(1)+' s';row.append(s);$('#charges').append(row)});
 $('#reply').textContent=!extensions?'':extensions===5?t('full'):t('late')+(12+extensions)+':00';
 $('#extend').disabled=extensions>=5
}
$('#extend').onclick=()=>{extensions=Math.min(5,extensions+1);receipt()};
$('#download').onclick=()=>{
 const c=document.createElement('canvas');c.width=880;c.height=1090;const g=c.getContext('2d');g.fillStyle='#ce251d';g.fillRect(0,0,880,1090);g.fillStyle='#faf9f5';g.fillRect(56,56,768,978);g.fillStyle='#211f1c';g.font='bold 23px Label';g.fillText('A E R O A U R U M　 /　 O R E - A',110,148);g.font='550 134px Imbue';g.fillText('Late Checkout',105,319,666);g.font='32px Label, KR, JP, sans-serif';all('#charges p').forEach((p,i)=>{g.fillText(p.firstChild.textContent,110,444+i*88);g.textAlign='right';g.fillText(p.lastChild.textContent,770,444+i*88);g.textAlign='left'});
 g.fillStyle='#ba1d17';g.fillText($('#reply').textContent||'12:00',110,850,650);g.font='25px Label,KR,JP,sans-serif';g.fillText(t('thanks'),110,957,650);save(c.toDataURL(),'ORE-A-Late-Checkout.png')
};
function translate(){
 clearPose();document.documentElement.lang=langs[lang];all('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 if(lang===2&&matchMedia('(max-width:450px)').matches){
  $('nav a').textContent='ラップ';$('nav a:nth-child(2)').textContent='音盤';$('nav a:last-child').textContent='退室';
 }
 all('.langs button').forEach(b=>b.setAttribute('aria-pressed',b.lang===langs[lang]));
 $('#back').href='https://aeroaurum.com/'+['en','kr','jp'][lang]+'/world-orea.html';$('#play').textContent=t(playing?'pause':'play');seek.setAttribute('aria-label',t('time'));if(local)$('#share').textContent=t('offline');
 record();receipt()
}
all('.langs button').forEach(b=>b.onclick=()=>{lang=langs.indexOf(b.lang);translate()});
select();translate();
