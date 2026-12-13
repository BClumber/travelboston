'use strict';
/* =====================================================================
   SPACE PATROL: a space-invaders-style game at the Spaceport (an overlay, opened from the Spaceport picker).
   Your little rocket flies along the bottom over the Earth; rows of wobbly space critters march side to side and
   step down. Your sparkle beam turns a critter into a star that zooms home (no one gets hurt). Critters drop
   blobs of space slime; moon rocks shield you and crumble. A flying saucer zips across the top for bonus points.
   Levels: little (fires by itself, no slime, can't lose), kid (fires by itself, a little slime, never runs out),
   big kid (tap FIRE, 3 hearts), grown-up (classic: faster every wave, 3 hearts, high score).
   Move: drag anywhere / ◀ ▶ / arrow keys. Fire: FIRE button / space. Our own critter designs.
   ===================================================================== */
(function(){
const LV={
  little:{e:'🧸',n:'Little',a:'ages 2-4',d:'Fires by itself',rows:3,cols:6,auto:.35,slime:0,lives:0,speed:.55,step:12},
  kid:{e:'🎒',n:'Kid',a:'ages 5-7',d:'Fires by itself',rows:4,cols:7,auto:.55,slime:.25,lives:0,speed:.7,step:14},
  big:{e:'🧳',n:'Big kid',a:'ages 8-12',d:'Tap FIRE, 3 hearts',rows:4,cols:8,auto:0,slime:.6,lives:3,speed:.85,step:16},
  pro:{e:'🛸',n:'Grown-up',a:'arcade',d:'Faster every wave',rows:5,cols:10,auto:0,slime:1,lives:3,speed:1,step:18}
};
const SAY={hello:'Space Patrol! Turn the space critters into stars. Move your rocket and zap them with sparkles!',
  wave:'All the critters are stars! Here comes another wave!',ufo:'A flying saucer! Zap it for a bonus!',slimed:'Oops, space slime! Wipe it off!',
  over:'Great patrolling! Let us play again.',zap:'Zap!'};
const I={open:false,raf:0,lv:null,W:1,H:1,dpr:1,t:0,last:0,ship:null,al:[],shots:[],slime:[],fx:[],rocks:[],ufo:null,dir:1,stepT:0,beat:0,score:0,wave:1,lives:0,fireT:0,keys:{},touchX:null,over:false,stars:[],stun:0,paused0:false};
window.SPI=I;
const css=document.createElement('style');
css.textContent='#spi{position:fixed;inset:0;z-index:58;background:#03040c;color:#fff;-webkit-user-select:none;user-select:none;touch-action:none;font-family:inherit}#spi.hide,#spi .hide{display:none!important}'+
 '#spi canvas{position:absolute;inset:0;width:100%;height:100%}#spi .hud{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:center;padding:max(8px,env(safe-area-inset-top)) 10px 0;pointer-events:none}'+
 '#spi .hud button{pointer-events:auto;width:46px;height:46px;border-radius:50%;background:#ffffff22;color:#fff;font-size:22px}#spi .pl{background:#ffffff1a;border-radius:14px;padding:6px 12px;font-weight:800;font-size:18px}'+
 '#spi .pad{position:absolute;bottom:max(14px,env(safe-area-inset-bottom));display:flex;gap:10px}#spi .pad.l{left:12px}#spi .pad.r{right:12px}'+
 '#spi .pad button{width:72px;height:72px;border-radius:50%;background:#ffffff26;border:3px solid #fff8;color:#fff;font-size:28px;font-weight:800}#spi .pad .f{width:88px;height:88px;background:#e5393599;font-size:18px}#spi .pad button.on{background:#ffffff66}'+
 '#spi .big{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font-weight:800;font-size:clamp(22px,6vmin,40px);text-align:center;text-shadow:0 0 18px #7df9ff;transition:opacity .4s;opacity:0;pointer-events:none;white-space:nowrap}'+
 '#spi .pick,#spi .end{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:66px 12px 14px;overflow:auto;background:#03040cee}#spi .w{max-width:640px;width:100%;text-align:center}'+
 '#spi h2{margin:0 0 4px;font-size:clamp(24px,6vmin,36px)}#spi .w>p{opacity:.85;margin:0 0 12px}#spi .lvs{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}'+
 '#spi .lvs button{background:#fff;color:#1b2550;border-radius:20px;padding:12px 8px;display:flex;flex-direction:column;align-items:center;gap:2px;font-weight:800;font-size:19px;box-shadow:0 6px 0 #0006}#spi .lvs i{font-style:normal;font-size:40px}#spi .lvs small{font-size:13px;color:#56608a}#spi .lvs em{font-style:normal;font-size:12px;color:#7a83a8}'+
 '#spi .end .w{background:#fff;color:#1b2550;border-radius:24px;padding:18px;max-width:420px}#spi .end p{font-size:18px}#spi .end button{min-height:54px;padding:0 18px;margin:4px;border-radius:16px;font-weight:800;font-size:18px;color:#fff;background:#3b6fe0}#spi .end button.g{background:#2e9e57}';
document.head.appendChild(css);
const root=document.createElement('div');root.id='spi';root.className='hide';
root.innerHTML='<canvas></canvas><div class="hud"><button class="x" aria-label="Close">✕</button><div class="pl sc">⭐ 0</div><div class="pl wv">Wave 1</div><div class="pl lv"></div><div style="flex:1"></div><div class="pl hi"></div></div><div class="big"></div>'+
 '<div class="pad l"><button class="ml" aria-label="Left">◀</button><button class="mr" aria-label="Right">▶</button></div><div class="pad r"><button class="f" aria-label="Fire">FIRE</button></div>'+
 '<div class="pick"><div class="w"><h2>🛸 Space Patrol</h2><p>Space critters are marching! Zap them with sparkles and they turn into stars.</p><div class="lvs">'+
 Object.keys(LV).map(k=>'<button data-lv="'+k+'"><i>'+LV[k].e+'</i>'+LV[k].n+'<small>'+LV[k].a+'</small><em>'+LV[k].d+'</em></button>').join('')+'</div><p class="best" style="font-size:13px;margin-top:10px"></p></div></div>'+
 '<div class="end hide"><div class="w"><h2></h2><p></p><button class="g ag">Play again</button><button class="lvb">Levels</button><button class="bye">Back to the Spaceport</button></div></div>';
document.body.appendChild(root);
const $i=s=>root.querySelector(s),cv=$i('canvas'),g=cv.getContext('2d');
const tn=(f,d,ty,v,w)=>{try{tone(f,d,ty,v,w);}catch(e){}};
const sp=t=>{try{if(I.lv!=='pro')say(t);}catch(e){}};
let bigT=0;function big(t,ms){const b=$i('.big');b.textContent=t;b.style.opacity=1;clearTimeout(bigT);bigT=setTimeout(()=>b.style.opacity=0,ms||1800);}
function resize(){I.dpr=Math.min(2,devicePixelRatio||1);I.W=innerWidth;I.H=innerHeight;cv.width=Math.round(I.W*I.dpr);cv.height=Math.round(I.H*I.dpr);
  I.stars=[];for(let i=0;i<160;i++)I.stars.push([Math.random()*I.W,Math.random()*I.H,Math.random()*1.6+.3,Math.random()]);}
/* play area: a column in the middle (wide screens) so the march is the same on every phone */
const A=()=>{const w=Math.min(I.W-20,I.H*1.05,620);return {x:(I.W-w)/2,w,top:Math.max(70,I.H*.1),bot:I.H-Math.max(110,I.H*.16)};};

/* ---------- a wave ---------- */
function wave(){const L=LV[I.lv],a=A(),cols=L.cols,rows=Math.min(L.rows+((I.lv==='pro'||I.lv==='big')?Math.min(2,I.wave-1):0),6),cw=a.w/(cols+3),sz=Math.min(cw*.8,46);
  I.al=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)I.al.push({x:a.x+cw*(1.5+c)+cw/2,y:a.top+30+r*sz*1.15,k:r===0?2:r<3?1:0,sz,alive:true,hit:0});
  I.dir=1;I.stepT=0;I.shots=[];I.slime=[];I.ufo=null;I.cw=cw;
  if(I.lv==='little'){I.rocks=[];}else if(I.wave===1){I.rocks=[];const n=4;for(let k=0;k<n;k++){const cx=a.x+a.w*(k+.5)/n,cy=a.bot-70;for(let yy=0;yy<4;yy++)for(let xx=0;xx<7;xx++){if(yy===3&&xx>1&&xx<5)continue;if(yy===0&&(xx===0||xx===6))continue;I.rocks.push({x:cx-24+xx*8,y:cy+yy*8,hp:3});}}}
  big('🛸 Wave '+I.wave,1600);}
function start(lv){I.lv=lv;const L=LV[lv];I.score=0;I.wave=1;I.lives=L.lives;I.over=false;I.stun=0;resize();const a=A();I.ship={x:I.W/2,y:a.bot+30};wave();
  $i('.pick').classList.add('hide');$i('.end').classList.add('hide');$i('.pad.r').classList.toggle('hide',!!L.auto);hud();sp(SAY.hello);}
function hud(){$i('.sc').textContent='⭐ '+I.score;$i('.wv').textContent='Wave '+I.wave;$i('.lv').textContent=LV[I.lv].lives?'❤️'.repeat(Math.max(0,I.lives))||'💫':'';$i('.lv').classList.toggle('hide',!LV[I.lv].lives);
  let b=0;try{b=+localStorage.getItem('spi-hi')||0;}catch(e){}$i('.hi').textContent=I.lv==='pro'?'🏆 '+b:'';$i('.hi').classList.toggle('hide',I.lv!=='pro');}
function fire(){if(!I.ship||I.over||I.stun>0)return;const max=I.lv==='pro'?1:2;if(I.shots.length>=max)return;I.shots.push({x:I.ship.x,y:I.ship.y-26});tn(1200,.08,'square',.05);tn(1800,.06,'square',.03,.03);}

/* ---------- update ---------- */
function upd(dt){const L=LV[I.lv],a=A(),S=I.ship;I.t+=dt;
  /* move the rocket */const spd=Math.min(560,a.w*1.1);let mv=(I.keys.r?1:0)-(I.keys.l?1:0);
  if(I.stun>0)I.stun-=dt;else{if(I.touchX!==null){const d=I.touchX-S.x;S.x+=Math.sign(d)*Math.min(Math.abs(d),spd*dt);}else S.x+=mv*spd*dt;}
  S.x=Math.max(a.x+20,Math.min(a.x+a.w-20,S.x));
  if(L.auto){I.fireT-=dt;if(I.fireT<=0){I.fireT=L.auto;fire();}}else if(I.keys.f){I.fireT-=dt;if(I.fireT<=0){I.fireT=.28;fire();}}
  /* march: the fewer critters left, the faster (like the arcade) */
  const live=I.al.filter(q=>q.alive);if(!live.length){I.wave++;I.score+=50;hud();sp(SAY.wave);try{snd.fanfare();addStar(2);}catch(e){}wave();return;}
  const frac=live.length/I.al.length,interval=Math.max(.06,(.7-(I.wave-1)*.06)*(.25+.75*frac)/L.speed);I.stepT+=dt;
  if(I.stepT>=interval){I.stepT=0;I.beat=(I.beat+1)%4;tn([110,98,87,82][I.beat],.09,'square',.07);
    let minx=1e9,maxx=-1e9;live.forEach(q=>{minx=Math.min(minx,q.x-q.sz/2);maxx=Math.max(maxx,q.x+q.sz/2);});
    const st=I.cw*.32;if((I.dir>0&&maxx+st>a.x+a.w)||(I.dir<0&&minx-st<a.x)){I.dir*=-1;live.forEach(q=>q.y+=L.step);}else live.forEach(q=>q.x+=st*I.dir);I.frame=(I.frame||0)^1;
    /* reached the rocks / the rocket: little ones get a fresh wave, others lose a heart */
    const low=Math.max(...live.map(q=>q.y));if(low>a.bot-40){if(!L.lives){I.score+=10;wave();return;}hurt(true);if(!I.over)wave();return;}}
  /* slime drops from the bottom critter in a random column */
  if(L.slime&&Math.random()<dt*L.slime*(.6+I.wave*.15)){const cols={};live.forEach(q=>{const k=Math.round(q.x);if(!cols[k]||q.y>cols[k].y)cols[k]=q;});const arr=Object.values(cols);const q=arr[(Math.random()*arr.length)|0];if(q)I.slime.push({x:q.x,y:q.y+q.sz/2,v:I.lv==='kid'?120:170+I.wave*12});}
  /* the saucer */
  if(!I.ufo&&Math.random()<dt*.05){I.ufo={x:I.dir>0?a.x-30:a.x+a.w+30,d:I.dir>0?1:-1,y:a.top};sp(SAY.ufo);}
  if(I.ufo){I.ufo.x+=I.ufo.d*120*dt;if(((I.t*8)|0)%2)tn(I.ufo.d>0?700:640,.05,'sine',.025);if(I.ufo.x<a.x-60||I.ufo.x>a.x+a.w+60)I.ufo=null;}
  /* beams */
  for(let i=I.shots.length-1;i>=0;i--){const b=I.shots[i];b.y-=640*dt;let hit=false;
    for(const q of live){if(Math.abs(q.x-b.x)<q.sz*.45&&Math.abs(q.y-b.y)<q.sz*.4){q.alive=false;hit=true;const pts=[10,20,30][q.k];I.score+=pts;starFx(q.x,q.y,pts);hud();tn(880+q.k*220,.1,'sine',.1);tn(1320+q.k*220,.12,'sine',.07,.06);if(I.lv==='little'&&Math.random()<.2)sp(SAY.zap);break;}}
    if(!hit&&I.ufo&&Math.abs(I.ufo.x-b.x)<28&&Math.abs(I.ufo.y-b.y)<14){hit=true;const pts=[50,100,150][(Math.random()*3)|0];I.score+=pts;starFx(I.ufo.x,I.ufo.y,pts);hud();I.ufo=null;try{snd.fanfare();}catch(e){}}
    if(!hit)for(const r of I.rocks){if(r.hp>0&&Math.abs(r.x-b.x)<5&&Math.abs(r.y-b.y)<5){r.hp--;hit=true;break;}}
    if(hit||b.y<0)I.shots.splice(i,1);}
  /* slime */
  for(let i=I.slime.length-1;i>=0;i--){const s=I.slime[i];s.y+=s.v*dt;let gone=false;
    for(const r of I.rocks){if(r.hp>0&&Math.abs(r.x-s.x)<6&&Math.abs(r.y-s.y)<6){r.hp--;gone=true;break;}}
    if(!gone&&Math.abs(s.x-S.x)<20&&Math.abs(s.y-S.y)<20){gone=true;hurt(false);}
    if(gone||s.y>I.H)I.slime.splice(i,1);}
  for(let i=I.fx.length-1;i>=0;i--){const f=I.fx[i];f.t+=dt;if(f.t>1.2)I.fx.splice(i,1);}}
function starFx(x,y,pts){I.fx.push({x,y,t:0,pts});}
function hurt(big_){const L=LV[I.lv];I.stun=.9;tn(200,.3,'sawtooth',.08);tn(150,.4,'triangle',.1,.1);sp(SAY.slimed);
  if(L.lives){I.lives--;hud();if(I.lives<=0)gameOver();}}
function gameOver(){I.over=true;const e=$i('.end');let b=0;try{b=+localStorage.getItem('spi-hi')||0;}catch(x){}const nb=I.lv==='pro'&&I.score>b;if(nb)try{localStorage.setItem('spi-hi',I.score);}catch(x){}
  e.querySelector('h2').textContent=nb?'🏆 New high score!':'🚀 Great patrolling!';e.querySelector('p').textContent='⭐ '+I.score+' points · wave '+I.wave;setTimeout(()=>{if(I.open)e.classList.remove('hide');},900);try{snd.fanfare();addStar(2);}catch(x){}sp(SAY.over);}

/* ---------- drawing ---------- */
function critter(x,y,s,k,fr){g.save();g.translate(x,y);const c=['#7CFC00','#c77dff','#ffb347'][k],d=['#2e7d32','#6a1b9a','#e65100'][k];
  if(k===0){/* round blob with three feet */g.fillStyle=c;g.beginPath();g.ellipse(0,0,s*.42,s*.34,0,0,7);g.fill();for(let i=-1;i<=1;i++){g.beginPath();g.ellipse(i*s*.24,s*.3+(fr&&i?-2:0),s*.09,s*.12,0,0,7);g.fill();}}
  else if(k===1){/* jelly with wiggly arms */g.fillStyle=c;g.beginPath();g.arc(0,-s*.05,s*.36,Math.PI,0);g.lineTo(s*.36,s*.12);g.lineTo(-s*.36,s*.12);g.fill();g.strokeStyle=c;g.lineWidth=s*.08;g.lineCap='round';
    for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(i*s*.15,s*.12);g.quadraticCurveTo(i*s*.15+(fr?4:-4),s*.28,i*s*.15,s*.4);g.stroke();}}
  else{/* little star-crab with antennae */g.fillStyle=c;g.beginPath();g.ellipse(0,0,s*.4,s*.26,0,0,7);g.fill();g.strokeStyle=c;g.lineWidth=s*.07;g.lineCap='round';g.beginPath();g.moveTo(-s*.15,-s*.2);g.lineTo(-s*.25,-s*.42);g.moveTo(s*.15,-s*.2);g.lineTo(s*.25,-s*.42);g.stroke();
    g.fillStyle='#fff59d';g.beginPath();g.arc(-s*.25,-s*.44,s*.07,0,7);g.arc(s*.25,-s*.44,s*.07,0,7);g.fill();g.fillStyle=c;g.beginPath();g.ellipse(-s*.45,fr?-s*.05:s*.08,s*.12,s*.08,0,0,7);g.ellipse(s*.45,fr?s*.08:-s*.05,s*.12,s*.08,0,0,7);g.fill();}
  g.fillStyle='#fff';g.beginPath();g.arc(-s*.12,-s*.04,s*.1,0,7);g.arc(s*.12,-s*.04,s*.1,0,7);g.fill();g.fillStyle='#111';g.beginPath();g.arc(-s*.1,-s*.02,s*.05,0,7);g.arc(s*.14,-s*.02,s*.05,0,7);g.fill();
  g.strokeStyle=d;g.lineWidth=2;g.beginPath();g.arc(0,s*.06,s*.1,.2,Math.PI-.2);g.stroke();g.restore();}
function rocket(x,y){g.save();g.translate(x,y);if(I.stun>0&&((I.t*12)|0)%2)g.globalAlpha=.4;
  const fl=10+Math.sin(I.t*40)*4;g.fillStyle='#ffb300';g.beginPath();g.moveTo(-7,18);g.lineTo(0,18+fl+8);g.lineTo(7,18);g.fill();g.fillStyle='#fff59d';g.beginPath();g.moveTo(-4,18);g.lineTo(0,18+fl);g.lineTo(4,18);g.fill();
  g.fillStyle='#d32f2f';g.beginPath();g.moveTo(-10,6);g.lineTo(-20,20);g.lineTo(-8,18);g.fill();g.beginPath();g.moveTo(10,6);g.lineTo(20,20);g.lineTo(8,18);g.fill();
  g.fillStyle='#eceff1';g.beginPath();g.moveTo(0,-26);g.quadraticCurveTo(12,-10,10,18);g.lineTo(-10,18);g.quadraticCurveTo(-12,-10,0,-26);g.fill();
  g.fillStyle='#d32f2f';g.beginPath();g.moveTo(0,-26);g.quadraticCurveTo(7,-18,8,-12);g.lineTo(-8,-12);g.quadraticCurveTo(-7,-18,0,-26);g.fill();
  g.fillStyle='#4fc3f7';g.strokeStyle='#90a4ae';g.lineWidth=2;g.beginPath();g.arc(0,-2,5,0,7);g.fill();g.stroke();
  if(I.stun>0){g.fillStyle='#76ff03aa';g.beginPath();g.ellipse(0,-4,14,10,0,0,7);g.fill();}g.restore();}
function draw(){g.setTransform(I.dpr,0,0,I.dpr,0,0);const W=I.W,H=I.H;const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#03040c');bg.addColorStop(1,'#0b1a40');g.fillStyle=bg;g.fillRect(0,0,W,H);
  for(const s of I.stars){const y=(s[1]+I.t*s[2]*14)%H;g.globalAlpha=.4+.6*Math.abs(Math.sin(I.t*2+s[3]*9));g.fillStyle='#fff';g.fillRect(s[0],y,s[2],s[2]);}g.globalAlpha=1;
  /* the Earth along the bottom, with a glow */const ex=W/2,ey=H+W*1.1;const eg=g.createRadialGradient(ex,ey,W*1.1,ex,ey,W*1.25);eg.addColorStop(0,'#4fc3f799');eg.addColorStop(1,'#4fc3f700');g.fillStyle=eg;g.beginPath();g.arc(ex,ey,W*1.25,0,7);g.fill();
  const es=g.createLinearGradient(0,H-80,0,H);es.addColorStop(0,'#1e88e5');es.addColorStop(1,'#0d47a1');g.fillStyle=es;g.beginPath();g.arc(ex,ey,W*1.1+8,0,7);g.fill();
  g.fillStyle='#43a047';g.beginPath();g.ellipse(W*.3,H-6,W*.14,18,-.05,0,7);g.ellipse(W*.75,H-2,W*.1,12,.05,0,7);g.fill();
  if(!I.lv||!I.ship)return;const a=A();
  /* moon rocks */for(const r of I.rocks)if(r.hp>0){g.fillStyle=['','#616161','#8d8d8d','#bdbdbd'][r.hp];g.fillRect(r.x-4,r.y-4,8,8);}
  for(const q of I.al)if(q.alive)critter(q.x,q.y,q.sz,q.k,I.frame);
  if(I.ufo){const u=I.ufo;g.fillStyle='#b0bec5';g.beginPath();g.ellipse(u.x,u.y,28,9,0,0,7);g.fill();g.fillStyle='#80deea';g.beginPath();g.ellipse(u.x,u.y-7,12,9,0,Math.PI,0);g.fill();
    for(let i=-2;i<=2;i++){g.fillStyle=((I.t*10|0)+i)%2?'#ffeb3b':'#ff5252';g.beginPath();g.arc(u.x+i*10,u.y+2,2.5,0,7);g.fill();}}
  for(const b of I.shots){const gr=g.createLinearGradient(0,b.y-14,0,b.y+8);gr.addColorStop(0,'#fff');gr.addColorStop(1,'#7df9ff00');g.fillStyle=gr;g.fillRect(b.x-2,b.y-14,4,22);g.fillStyle='#fffde7';g.beginPath();g.arc(b.x,b.y-14,3.5,0,7);g.fill();}
  for(const s of I.slime){g.fillStyle='#76ff03';g.beginPath();g.ellipse(s.x,s.y,5,8,0,0,7);g.fill();g.fillStyle='#ccff90';g.beginPath();g.arc(s.x-1.5,s.y-3,1.5,0,7);g.fill();}
  rocket(I.ship.x,I.ship.y);
  for(const f of I.fx){const k=f.t/1.2,x=f.x+k*k*(W/2-f.x)*.6,y=f.y-k*160;g.globalAlpha=1-k;g.font=(26-k*8)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('⭐',x,y);g.fillStyle='#ffd23f';g.font='bold 14px sans-serif';g.fillText('+'+f.pts,f.x,f.y-10-k*30);g.globalAlpha=1;}}
function frame(ts){if(!I.open)return;I.raf=requestAnimationFrame(frame);const dt=Math.min(.05,(ts-(I.last||ts))/1000);I.last=ts;
  if(I.lv&&!I.over&&$i('.pick').classList.contains('hide'))upd(dt);else I.t+=dt;draw();}

/* ---------- open / close / input ---------- */
function open(opt){opt=opt||{};try{audioInit();}catch(e){}if(I.open)return;I.open=true;I.onClose=opt.onClose||null;I.paused0=!!window.__quizOpen;if(typeof mode!=='undefined'&&mode!=='menu')window.__quizOpen=true;
  root.classList.remove('hide');resize();I.lv=null;I.ship=null;$i('.pick').classList.remove('hide');$i('.end').classList.add('hide');$i('.pad.r').classList.add('hide');
  let b=0;try{b=+localStorage.getItem('spi-hi')||0;}catch(e){}$i('.best').textContent=b?'Grown-up high score: '+b:'';['.sc','.wv','.lv','.hi'].forEach(s=>$i(s).textContent='');
  I.last=0;cancelAnimationFrame(I.raf);I.raf=requestAnimationFrame(frame);}
function close(){if(!I.open)return;I.open=false;cancelAnimationFrame(I.raf);root.classList.add('hide');I.lv=null;try{speechSynthesis.cancel();}catch(e){}if(!I.paused0)window.__quizOpen=false;if(I.onClose){const f=I.onClose;I.onClose=null;f();}}
$i('.lvs').addEventListener('click',e=>{const b=e.target.closest('button[data-lv]');if(b)start(b.dataset.lv);});
$i('.hud .x').onclick=()=>{if(I.lv&&$i('.pick').classList.contains('hide')){I.lv=null;I.ship=null;$i('.end').classList.add('hide');$i('.pad.r').classList.add('hide');$i('.pick').classList.remove('hide');}else close();};
$i('.ag').onclick=()=>start(I.lv);$i('.lvb').onclick=()=>{$i('.end').classList.add('hide');I.lv=null;I.ship=null;$i('.pick').classList.remove('hide');};$i('.end .bye').onclick=close;
/* drag anywhere on the sky to steer (fires too on the auto levels), or use the buttons */
cv.addEventListener('pointerdown',e=>{e.preventDefault();I.touchX=e.clientX;cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{if(I.touchX!==null)I.touchX=e.clientX;});
['pointerup','pointercancel'].forEach(ev=>cv.addEventListener(ev,()=>{I.touchX=null;}));
const hold=(sel,k)=>{const b=$i(sel),on=e=>{e.preventDefault();I.keys[k]=1;b.classList.add('on');if(k==='f'){I.fireT=0;}},off=()=>{I.keys[k]=0;b.classList.remove('on');};b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,off));};
hold('.ml','l');hold('.mr','r');hold('.f','f');
addEventListener('keydown',e=>{if(!I.open)return;const k=e.key;if(k==='ArrowLeft'||k==='a')I.keys.l=1;else if(k==='ArrowRight'||k==='d')I.keys.r=1;else if(k===' '||k==='ArrowUp'){I.keys.f=1;}else if(k==='Escape')close();else return;e.preventDefault();e.stopPropagation();},true);
addEventListener('keyup',e=>{if(!I.open)return;const k=e.key;if(k==='ArrowLeft'||k==='a')I.keys.l=0;else if(k==='ArrowRight'||k==='d')I.keys.r=0;else if(k===' '||k==='ArrowUp')I.keys.f=0;},true);
addEventListener('resize',()=>{if(I.open)resize();});
window.spiOpen=open;window.spiClose=close;window.spiStep=(dt,n)=>{for(let i=0;i<(n||1);i++)upd(dt);draw();};
})();
