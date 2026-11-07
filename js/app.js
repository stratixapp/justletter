const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],R=Math.random,sleep=ms=>new Promise(r=>setTimeout(r,ms));
const stagger=el=>[...el.children].forEach((c,i)=>c.style.setProperty('--i',i));
/* ---------- slow cinematic fade between screens ---------- */
const veil=$('#veil');let busy=false;
async function fadeSwap(fn){if(busy)return;busy=true;veil.classList.add('on');await sleep(1150);fn();scrollTo(0,0);await sleep(250);veil.classList.remove('on');await sleep(900);busy=false}
function go(id){bell(660);return fadeSwap(()=>{$$('.screen').forEach(s=>s.classList.toggle('active',s.id===id));stagger($('#'+id));if(id==='memories')reelStart();else reelStop();if(id==='final')finalStart()})}
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
stagger($('#welcome'));
/* ---------- ambient decor ---------- */
(function(){const t=$('#toran'),n=26,pts=[],cols=['#ffc861','#ff5d8f','#ff9a3c','#fff1de','#c04bff'];let d='';
for(let i=0;i<=100;i++){const f=i/100,y=8+24*Math.sin(Math.PI*((f*4)%1));d+=(i?'L':'M')+i+','+y.toFixed(1)}
t.innerHTML=`<svg viewBox="0 0 100 62" preserveAspectRatio="none"><path d="${d}"/></svg>`;
for(let i=0;i<n;i++){const f=i/(n-1),y=8+24*Math.sin(Math.PI*((f*4)%1)),b=document.createElement('i');b.className='bulb';
b.style.cssText=`left:calc(${f*100}% - 4px);top:${y}px;--c:${cols[i%5]};--d:${(R()*2.4).toFixed(2)}s`;t.appendChild(b)}
const L=$('#lanterns');for(let i=0;i<9;i++){const l=document.createElement('i');l.className='lantern';l.style.cssText=`left:${R()*94}%;--w:${26+R()*32}px;--t:${18+R()*16}s;--d:${-R()*30}s`;L.appendChild(l)}
const P=$('#petals');for(let i=0;i<26;i++){const p=document.createElement('i');p.className='petal';p.style.cssText=`left:${R()*100}%;animation-duration:${9+R()*12}s;animation-delay:${-R()*18}s;transform:scale(${.6+R()})`;P.appendChild(p)}})();
/* ---------- sound: ON by default ---------- */
const song=new Audio('assets/music/song.mp3');song.loop=true;song.volume=.6;song.preload='auto';
let wantOn=true,ac=null,synth=false,synthGain=null,synthTimer=null;
function getAC(){if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(ac&&ac.state==='suspended')ac.resume();return ac}
function bell(f,v=.08){if(!wantOn)return;const a=getAC();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(a.destination);const t=a.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+2);o.start(t);o.stop(t+2.1)}
function startSynth(){const a=getAC();if(!a||synthTimer)return;synthGain=a.createGain();synthGain.gain.value=1;synthGain.connect(a.destination);const sc=[293.66,329.63,369.99,440,493.88,587.33,659.25],ch=[[146.83,220,293.66],[110,164.81,277.18],[123.47,185,246.94],[130.81,196,261.63]];let k=0;
const pad=()=>{ch[k++%4].forEach(f=>{const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.value=f;o.connect(g);g.connect(synthGain);const t=a.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+2);g.gain.linearRampToValueAtTime(0,t+6.5);o.start(t);o.stop(t+7)})};
pad();synthTimer=setInterval(pad,6000);setInterval(()=>{if(wantOn&&R()<.8)bell(sc[Math.floor(R()*sc.length)],.045)},1500)}
song.addEventListener('error',()=>{synth=true;if(wantOn)startSynth()});
function startAudio(){if(!wantOn)return;if(synth){startSynth();return}song.play().then(()=>unlock(true)).catch(()=>{})}
function unlock(done){if(done)['pointerdown','touchstart','keydown'].forEach(e=>removeEventListener(e,startAudio))}
['pointerdown','touchstart','keydown'].forEach(e=>addEventListener(e,startAudio,{passive:true}));
song.play().then(()=>unlock(true)).catch(()=>{}); /* browsers may block until first tap; the first tap starts it */
$('#soundToggle').addEventListener('click',e=>{e.stopPropagation();wantOn=!wantOn;const b=e.currentTarget;b.classList.toggle('is-on',wantOn);b.querySelector('span').textContent=wantOn?'Sound on':'Sound off';
 if(wantOn){startAudio();if(synthGain)synthGain.gain.value=1}else{song.pause();if(synthGain)synthGain.gain.value=0}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)song.pause();else if(wantOn&&!synth)song.play().catch(()=>{})});
/* ---------- fireworks with glowing trails ---------- */
const cv=$('#fireworks'),cx=cv.getContext('2d');let parts=[],rockets=[];
function rs(){const d=devicePixelRatio||1;cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)}addEventListener('resize',rs);rs();
const hues=[42,28,340,350,48,300];
function explode(x,y,type='burst',h=hues[Math.floor(R()*hues.length)]){
 if(type==='heart'){const s=Math.min(1,innerWidth/520)*.36;for(let i=0;i<110;i++){const t=Math.PI*2*i/110,hx=16*Math.pow(Math.sin(t),3),hy=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);
  [1,.55].forEach((m,j)=>parts.push({x,y,vx:hx*s*m,vy:-hy*s*m,d:.94,g:.012,life:150,max:150,h:j?45:345,l:68,r:2.2}))}return}
 const n=type==='ring'?60:44+Math.floor(R()*30);for(let i=0;i<n;i++){const a=Math.PI*2*i/n,sp=type==='ring'?3.4:1+R()*4;parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,d:.97,g:.03,life:70+R()*40,max:110,h:h+R()*14,l:68,r:1.7})}}
function launch(x,ty,type){rockets.push({x,y:innerHeight,vy:-(8+R()*3),ty,type})}
function burst(n=5,gap=260){for(let i=0;i<n;i++)setTimeout(()=>launch(innerWidth*(.12+R()*.76),innerHeight*(.12+R()*.4),R()<.3?'ring':'burst'),i*gap)}
(function frame(){requestAnimationFrame(frame);cx.globalCompositeOperation='destination-out';cx.fillStyle='rgba(0,0,0,.22)';cx.fillRect(0,0,innerWidth,innerHeight);cx.globalCompositeOperation='lighter';
 rockets=rockets.filter(r=>{r.y+=r.vy;r.vy*=.985;cx.fillStyle='hsl(40 100% 75%)';cx.beginPath();cx.arc(r.x,r.y,2,0,7);cx.fill();if(r.y<=r.ty||r.vy>-1.5){explode(r.x,r.y,r.type);bell(880+R()*500,.025);return false}return true});
 parts=parts.filter(p=>p.life>0);for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vx*=p.d;p.vy=p.vy*p.d+p.g;p.life--;const a=Math.max(0,p.life/p.max);cx.fillStyle=`hsla(${p.h},100%,${p.l}%,${a})`;cx.beginPath();cx.arc(p.x,p.y,p.r*(.5+a/2),0,7);cx.fill()}})();
setInterval(()=>{if(!document.hidden&&R()<.5)launch(innerWidth*(.1+R()*.8),innerHeight*(.1+R()*.35),'burst')},4200);
/* ---------- page interactions ---------- */
$$('.mini-diya').forEach((b,i)=>b.addEventListener('click',()=>{$('#diyaMessage').textContent=b.dataset.message;bell([523,659,784][i],.1);b.animate([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:600});explode(innerWidth/2,innerHeight*.3,'ring')}));
$('#gift').addEventListener('click',e=>{e.currentTarget.classList.add('hidden');$('#giftHint').classList.add('hidden');$('#loveLetter').classList.remove('hidden');$('#toMemories').classList.remove('hidden');[523,659,784,1047].forEach((f,i)=>setTimeout(()=>bell(f,.09),i*160));burst(4)});
/* photo reel */
let reelT=null,ri=0;const figs=$$('#reel figure'),dots=$('#dots');figs.forEach(()=>dots.appendChild(document.createElement('i')));
function showReel(n){ri=n%figs.length;figs.forEach((f,i)=>f.classList.toggle('on',i===ri));[...dots.children].forEach((d,i)=>d.classList.toggle('on',i===ri))}
function reelStart(){showReel(0);clearInterval(reelT);reelT=setInterval(()=>showReel(ri+1),4300)}function reelStop(){clearInterval(reelT)}
$('#reel').addEventListener('click',()=>{showReel(ri+1);reelStart2()});function reelStart2(){clearInterval(reelT);reelT=setInterval(()=>showReel(ri+1),4300)}
/* ---------- the peak: finale ---------- */
const LINES=['Out of every light in this sky…','out of every face in every crowd…','out of every ordinary day…','my heart keeps choosing you.'];
let fin=0;
function stageShow(id){return fadeSwap(()=>{$$('#final .stage').forEach(s=>s.classList.toggle('hidden',s.id!==id));stagger($('#'+id))})}
async function finalStart(){const my=++fin;$$('#final .stage').forEach(s=>s.classList.toggle('hidden',s.id!=='st1'));$('#bigFlame').classList.add('unlit');const L=$('#lines');L.innerHTML='';await sleep(1800);
 for(const t of LINES){if(my!==fin)return;const p=document.createElement('p');p.textContent=t;L.appendChild(p);bell(523+R()*300,.06);await sleep(2800)}
 await sleep(1400);if(my!==fin)return;burst(3);await sleep(1200);if(my!==fin)return;busy=false;stageShow('st2')}
$('#lightBtn').addEventListener('click',async e=>{e.currentTarget.classList.add('hidden');$('#bigFlame').classList.remove('unlit');[392,523,659,784,1047].forEach((f,i)=>setTimeout(()=>bell(f,.1),i*220));await sleep(2600);burst(6,200);await sleep(1500);await stageShow('st3');await sleep(1600);explode(innerWidth/2,innerHeight*.27,'heart');bell(1047,.12);await sleep(900);explode(innerWidth/2,innerHeight*.27,'ring',345)});
function hearts(n){for(let i=0;i<n;i++)setTimeout(()=>{const h=document.createElement('div');h.textContent=['♡','♥','✦','❀'][i%4];h.style.cssText=`position:fixed;z-index:30;pointer-events:none;bottom:-30px;left:${R()*100}%;font-size:${14+R()*26}px;color:hsl(${340+R()*30} 100% 72%);text-shadow:0 0 14px currentColor`;document.body.appendChild(h);h.animate([{transform:'translateY(0)',opacity:0},{opacity:1,offset:.12},{transform:`translateY(-112vh) translateX(${R()*80-40}px)`,opacity:0}],{duration:6500+R()*4000}).onfinish=()=>h.remove()},i*120)}
async function grandFinale(){song.volume=.85;hearts(70);for(let i=0;i<14;i++){setTimeout(()=>{launch(innerWidth*(.1+R()*.8),innerHeight*(.1+R()*.4),['ring','burst','burst'][i%3]);if(i%5===2)explode(innerWidth/2,innerHeight*.3,'heart')},i*650)}[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>bell(f,.1),i*180))}
$$('[data-yes]').forEach(b=>b.addEventListener('click',async()=>{await stageShow('st4');grandFinale()}));
$('#again').addEventListener('click',()=>{grandFinale()});
$('#restart').addEventListener('click',()=>{song.volume=.6;$('#loveLetter').classList.add('hidden');$('#gift').classList.remove('hidden');$('#giftHint').classList.remove('hidden');$('#toMemories').classList.add('hidden');$('#lightBtn').classList.remove('hidden');go('welcome')});
setTimeout(()=>burst(2),2500);
