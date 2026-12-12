'use strict';
/* =====================================================================
   TROLLEY ZOOM: a fast side-scrolling running game (an overlay, opened on top of the scene).
   Little Green, a runaway Green Line trolley, zooms through three zones:
     1. the Boylston Street tunnel  -> ends at Copley
     2. Commonwealth Avenue          -> ends at Boston College
     3. over the Charles on the viaduct -> ends at Lechmere
   Speed down hills, loop-the-loops, springs, green speed pads, gold coins, pigeons, traffic cones and gaps to jump.
   Levels:
     little (2-4)   runs by itself, tap to jump, no gaps, nothing to bump into. Can't go wrong.
     kid (5-7)      runs by itself, tap to jump, gaps with a safety net that bounces you over, cones just tip over.
     big (8-12)     hold GO / BACK, JUMP. Bumping a cone spills coins; falling in a gap starts you at the last flag.
     pro (grown-up) longer, harder zones, more cones and gaps, a clock and best times.
   Entries: a golden ticket at the end of the Green Line ride (subway.js), and the grown-up secret panel.
   Our own trolley design: no real company logos. New spoken lines use the phone's voice until recorded (trLines()).
   Physics: the track is one long line of points (it can curl into loops). On the track the trolley moves along it
   with gravity pulling along the slope; in the air it flies and lands on the floor (the track without its loops).
   ===================================================================== */
(function(){
const G=1500,STEP=12;
const LV={
  little:{e:'🧸',n:'Little',a:'ages 2-4',d:'Runs by itself. Tap to jump!',auto:560,gaps:0,cones:0,nets:0,len:.8,pig:1},
  kid:{e:'🎒',n:'Kid',a:'ages 5-7',d:'Tap to jump the gaps',auto:640,gaps:1,cones:1,nets:1,len:.9,pig:1},
  big:{e:'🧳',n:'Big kid',a:'ages 8-12',d:'Drive it yourself',auto:0,gaps:1,cones:2,nets:0,len:1,pig:1},
  pro:{e:'🏁',n:'Grown-up',a:'time trial',d:'Fast, hard, best times',auto:0,gaps:2,cones:3,nets:0,len:1.35,pig:1}
};
const ZN=[
  {k:'tunnel',n:'Boylston Street Tunnel',e:'🚇',end:'COPLEY',say:'Into the tunnel! Zoom zoom!'},
  {k:'street',n:'Commonwealth Avenue',e:'🌳',end:'BOSTON COLLEGE',say:'Up into the sunshine on Commonwealth Avenue!'},
  {k:'river',n:'Over the Charles',e:'🌉',end:'LECHMERE',say:'Over the river on the big bridge! Look at the boats!'}
];
const TSAY={
  hello:'Oh no! Little Green the trolley ran away! Let us zoom after it!',
  tap:'Tap to jump!',
  loop:'Loop the loop!',
  jump:'Jump!',
  spring:'Boing!',
  boost:'Super fast!',
  pigeon:'Coo coo! The pigeons fly away.',
  coins10:'Ten coins!',
  oops:'Oops! Try again.',
  net:'Boing! The net bounces you over.',
  end:n=>'Yay! We made it to '+n+'!',
  done:'You caught Little Green! Great driving!'
};
const T={open:false,raf:0,lv:null,zi:0,P:null,F:null,obj:[],st:null,t:0,last:0,cam:{x:0,y:0,z:1},keys:{},hold:{l:0,r:0},said:{},coins:0,time:0,fin:false,cp:0,bg:null,fly:[],paused0:false,onClose:null};
window.TZ=T;

/* ---------- seeded random so each zone has the same track every time ---------- */
let seed=1;const rr=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};
/* ---------- track building ---------- */
function build(zi){const L=LV[T.lv];seed=1000+zi*77+(T.lv==='pro'?5:0);
  const P=[];let x=0,y=0,s=0;const obj=[];
  const add=(nx,ny,f)=>{if(P.length){const q=P[P.length-1];s+=Math.hypot(nx-q.x,ny-q.y);}P.push({x:nx,y:ny,s,gap:!!(f&&f.gap),loop:!!(f&&f.loop),cp:!!(f&&f.cp)});x=nx;y=ny;};
  const flat=(l,f)=>{const n=Math.max(1,Math.round(l/STEP));for(let i=1;i<=n;i++)add(x+l/n,y,i===1?f:null);};
  const slope=(l,dy)=>{const n=Math.max(2,Math.round(l/STEP)),x0=x,y0=y;for(let i=1;i<=n;i++){const t=i/n;add(x0+l*t,y0+dy*(1-Math.cos(Math.PI*t))/2);}};
  const hill=(l,h)=>{const n=Math.max(2,Math.round(l/STEP)),x0=x,y0=y;for(let i=1;i<=n;i++){const t=i/n;add(x0+l*t,y0+h*(1-Math.cos(2*Math.PI*t))/2);}};
  const coinsAt=(s0,n,gapS,arc)=>{for(let i=0;i<n;i++)obj.push({t:'coin',s:s0+i*gapS,h:46+(arc?Math.sin(Math.PI*i/(n-1||1))*arc:0)});};
  const loop=r=>{flat(60);obj.push({t:'boost',s:s-40});const x0=x,y0=y,n=Math.round(2*Math.PI*r/STEP),w=70;
    for(let i=1;i<=n;i++){const p=2*Math.PI*i/n;add(x0+r*Math.sin(p)+w*i/n,y0+r-r*Math.cos(p),{loop:i<n});}
    obj.push({t:'loopsay',s:s-2*Math.PI*r-20});const sl=s-2*Math.PI*r;for(let i=1;i<8;i++)obj.push({t:'coin',s:sl+i*2*Math.PI*r/8,h:40});flat(80);};
  const gap=(l,rise)=>{/* a little lip, then nothing, then the far side (maybe higher: needs a spring) */
    if(rise>0){flat(40);obj.push({t:'spring',s:s-20});}else{slope(90,26);}
    const s0=s,x0=x,y0=y,n=Math.round(l/STEP);for(let i=1;i<=n;i++)add(x0+l*i/n,y0+rise*i/n,{gap:true});
    obj.push({t:'gapsay',s:s0-260,net:L.nets?{x0,x1:x,y:Math.min(y0,y)-170}:null});
    coinsAt(s0+10,5,(l-20)/4,rise>0?rise*.5+90:110);flat(70,{cp:true});};
  const pigeons=n=>{for(let i=0;i<n;i++)obj.push({t:'pig',s:s+40+i*34,ph:rr()*6});};
  const cones=n=>{for(let i=0;i<n;i++)obj.push({t:'cone',s:s+60+i*150});};
  /* the zone's script */
  flat(420,{cp:true});coinsAt(140,6,40);
  const len=Math.round((zi===0?70:zi===1?80:90)*L.len);
  const kinds=['hills','down','loop','pigs','coinrun'];if(L.gaps)kinds.push('gap','gap');if(L.gaps)kinds.push('step');if(L.cones)kinds.push('cones');if(L.gaps>1)kinds.push('gap2');
  let last='';
  for(let i=0;i<len;i++){let k;do{k=kinds[(rr()*kinds.length)|0];}while(k===last&&kinds.length>1);if(i%6===2)k='loop';last=k;
    const s0=s;
    if(k==='hills'){const n=2+((rr()*2)|0);for(let j=0;j<n;j++){coinsAt(s+60,3,30,0);hill(320+rr()*200,(40+rr()*70)*(rr()<.5?1:-1));}}
    else if(k==='down'){slope(380,-(140+rr()*120));coinsAt(s0+40,6,55,0);obj.push({t:'boost',s:s-30});flat(120);slope(360,120+rr()*120);}
    else if(k==='loop'){loop(110+rr()*30);if(T.lv==='pro'&&rr()<.4)loop(120);}
    else if(k==='pigs'){flat(140);pigeons(3+((rr()*3)|0));flat(300);}
    else if(k==='coinrun'){coinsAt(s+30,10,34,60);flat(420);}
    else if(k==='gap'){gap(160+rr()*80,0);}
    else if(k==='gap2'){gap(150,0);flat(60);gap(200,0);}
    else if(k==='step'){gap(120,150+rr()*50);}
    else if(k==='cones'){flat(120);cones(L.cones);flat(L.cones*150+100);}
    if(i%2===1)P[P.length-1].cp=true;}
  flat(300);const goal=s;flat(700);
  obj.push({t:'goal',s:goal});
  /* floor = the track without loops or gaps, sorted by x (used for landing) */
  const F=P.filter(p=>!p.loop);
  T.P=P;T.F=F;T.obj=obj;T.goalS=goal;T.endS=s;}
function idxAt(s){const P=T.P;let lo=0,hi=P.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(P[m].s<=s)lo=m;else hi=m;}return lo;}
function at(s){const P=T.P,i=Math.min(idxAt(s),P.length-2),a=P[i],b=P[i+1],t=(s-a.s)/((b.s-a.s)||1);return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,a:Math.atan2(b.y-a.y,b.x-a.x),gap:a.gap||b.gap,loop:a.loop,i};}
/* floor height at x (null over a gap) and the track position there */
function floorAt(x){const F=T.F;let lo=0,hi=F.length-1;if(x<F[0].x||x>F[hi].x)return null;while(hi-lo>1){const m=(lo+hi)>>1;if(F[m].x<=x)lo=m;else hi=m;}
  const a=F[lo],b=F[hi];if(a.gap||b.gap)return null;const t=(x-a.x)/((b.x-a.x)||1);return {y:a.y+(b.y-a.y)*t,s:a.s+(b.s-a.s)*t};}

/* ---------- styles + elements ---------- */
const css=document.createElement('style');
css.textContent=
'#tz{position:fixed;inset:0;z-index:58;background:#0b1430;color:#fff;-webkit-user-select:none;user-select:none;touch-action:none;font-family:inherit}#tz.hide,#tz .hide{display:none!important}'+
'#tz canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'+
'#tz .hud{position:absolute;left:0;right:0;top:0;display:flex;align-items:flex-start;gap:8px;padding:max(8px,env(safe-area-inset-top)) 10px 0;pointer-events:none}'+
'#tz .hud button{pointer-events:auto;flex:none;width:46px;height:46px;border-radius:50%;background:#0006;color:#fff;font-size:22px}'+
'#tz .pill{background:#0008;border-radius:14px;padding:6px 12px;font-weight:800;font-size:20px;line-height:1.1}#tz .pill small{display:block;font-size:11px;font-weight:700;opacity:.8}'+
'#tz .big{position:absolute;left:50%;top:22%;transform:translate(-50%,-50%);background:#0009;border-radius:20px;padding:8px 18px;font-weight:800;font-size:clamp(20px,5vmin,34px);text-align:center;pointer-events:none;transition:opacity .4s;opacity:0;white-space:nowrap}'+
'#tz .pad{position:absolute;bottom:max(14px,env(safe-area-inset-bottom));display:flex;gap:12px}#tz .pad.l{left:14px}#tz .pad.r{right:14px}'+
'#tz .pad button{width:74px;height:74px;border-radius:50%;background:#ffffff30;border:3px solid #fff8;color:#fff;font-size:30px;font-weight:800}#tz .pad button.on{background:#ffffff70}'+
'#tz .pad .j{width:92px;height:92px;background:#2e9e57cc;font-size:22px}'+
'#tz .pick,#tz .end{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;padding:66px 12px 16px;overflow:auto;background:#0b1430f0}'+
'#tz .w{max-width:680px;width:100%;text-align:center}#tz h2{margin:0 0 4px;font-size:clamp(24px,6vmin,36px)}#tz .w>p{margin:0 0 12px;opacity:.85;font-size:15px}'+
'#tz .lvs{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}'+
'#tz .lvs button{background:#fff;color:#1b2550;border-radius:20px;padding:12px 8px;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 6px 0 #0005;font-weight:800;font-size:20px}'+
'#tz .lvs button i{font-style:normal;font-size:42px;line-height:1.1}#tz .lvs small{font-size:13px;color:#56608a;font-weight:700}#tz .lvs em{font-style:normal;font-size:12px;color:#7a83a8;font-weight:600}'+
'#tz .zs{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}#tz .zs button{background:#ffffff22;color:#fff;border-radius:14px;padding:8px 12px;font-weight:700;font-size:14px}#tz .zs button.on{background:#00843d}'+
'#tz .end .w{background:#fff;color:#1b2550;border-radius:24px;padding:18px 20px;max-width:440px}#tz .end p{margin:8px 0 14px;font-size:17px;line-height:1.35}'+
'#tz .end button{min-height:54px;padding:0 18px;margin:4px;border-radius:16px;font-weight:800;font-size:18px;color:#fff;background:#3b6fe0}#tz .end button.g{background:#00843d}';
document.head.appendChild(css);
const root=document.createElement('div');root.id='tz';root.className='hide';
root.innerHTML='<canvas></canvas><div class="hud"><button class="x" aria-label="Close">✕</button><div class="pill c">🪙 0</div><div class="pill tm hide">0:00</div><div style="flex:1"></div><div class="pill zn"></div></div>'+
 '<div class="big"></div><div class="pad l hide"><button class="bl" aria-label="Back">◀</button><button class="br" aria-label="Go">▶</button></div><div class="pad r hide"><button class="j" aria-label="Jump">JUMP</button></div>'+
 '<div class="pick"><div class="w"><h2>🚋 Trolley Zoom</h2><p>Little Green the trolley ran away! Zoom after it: loops, jumps and gold coins.</p><div class="lvs">'+
 Object.keys(LV).map(k=>'<button data-lv="'+k+'"><i>'+LV[k].e+'</i>'+LV[k].n+'<small>'+LV[k].a+'</small><em>'+LV[k].d+'</em></button>').join('')+
 '</div><div class="zs">'+ZN.map((z,i)=>'<button data-z="'+i+'"'+(i===0?' class="on"':'')+'>'+z.e+' '+z.n+'</button>').join('')+'</div><p class="best" style="font-size:13px;margin-top:10px;opacity:.8"></p></div></div>'+
 '<div class="end hide"><div class="w"><h2></h2><p></p><button class="g nx">Next zone ➜</button><button class="ag">Again</button><button class="lvb">Levels</button><button class="bye">Done</button></div></div>';
document.body.appendChild(root);
const $t=s=>root.querySelector(s);
const cv=$t('canvas'),ctx=cv.getContext('2d');
let W=1,H=1,DPR=1;
function resize(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);T.cam.z=Math.min(H/600,W/640);}

const sp=t=>{try{if(T.lv==='pro')return;say(t);}catch(e){}};
const tn=(f,d,ty,v,w)=>{try{tone(f,d,ty,v,w);}catch(e){}};
let bigT=0;function big(t,ms){const b=$t('.big');b.innerHTML=t;b.style.opacity=1;clearTimeout(bigT);bigT=setTimeout(()=>b.style.opacity=0,ms||2200);}
const fmt=t=>{const m=(t/60)|0,s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1);};

/* ---------- start a zone ---------- */
function start(lv,zi){T.lv=lv;T.zi=zi;const L=LV[lv],Z=ZN[zi];build(zi);
  T.st={g:true,s:60,v:0,x:0,y:0,vx:0,vy:0,a:0,inv:0,spin:0};T.coins=0;T.time=0;T.fin=false;T.said={};T.fly=[];T.cp=60;T.obj.forEach(o=>{o.got=false;o.gone=0;o.fx=0;o.fy=0;});
  T.bg=makeBg(Z.k);
  $t('.pick').classList.add('hide');$t('.end').classList.add('hide');
  $t('.pad.l').classList.toggle('hide',!!L.auto);$t('.pad.r').classList.toggle('hide',false);$t('.tm').classList.toggle('hide',lv!=='pro'&&lv!=='big');
  $t('.zn').innerHTML=Z.e+' '+Z.n+'<small>to '+Z.end+'</small>';$t('.c').textContent='🪙 0';
  const p=at(T.st.s);T.cam.x=p.x+200;T.cam.y=p.y+120;
  if(zi===0&&lv!=='pro')sp(TSAY.hello);else sp(Z.say);big(Z.e+' '+Z.n,2600);
  if(L.auto)setTimeout(()=>{if(T.open&&T.lv===lv&&!T.fin)big('👆 Tap to jump!',2400);},3000);}

/* ---------- physics ---------- */
function jump(){const S=T.st;if(!S||T.fin)return;if(!S.g)return;const p=at(S.s);const nx=-Math.sin(p.a),ny=Math.cos(p.a),J=760;
  S.g=false;S.vx=Math.cos(p.a)*S.v+nx*J;S.vy=Math.sin(p.a)*S.v+ny*J;S.x=p.x+nx*4;S.y=p.y+ny*4;S.spin=1;tn(660,.12,'square',.06);tn(990,.1,'square',.04,.06);}
function step(dt){const S=T.st,L=LV[T.lv];if(!S)return;
  if(!T.fin)T.time+=dt;S.inv=Math.max(0,S.inv-dt);
  const go=(T.keys.r||T.hold.r)?1:0,back=(T.keys.l||T.hold.l)?1:0;
  if(S.g){const p=at(S.s);
    let acc=-G*Math.sin(p.a);
    if(T.fin){acc+=-Math.sign(S.v)*Math.min(Math.abs(S.v)/dt,900);}
    else if(L.auto){if(S.v<L.auto)acc+=S.v<250?1500:900;}
    else{if(go)acc+=S.v<0?1600:(S.v<300?1150:S.v<1300?780:0);if(back)acc-=S.v>0?1600:(S.v>-500?600:0);}
    S.v+=acc*dt;S.v*=Math.exp(-.12*dt);S.v=Math.max(-1600,Math.min(1700,S.v));
    S.s+=S.v*dt;if(S.s<20){S.s=20;S.v=Math.max(0,S.v);}if(S.s>T.endS-30){S.s=T.endS-30;S.v=0;}
    const q=at(S.s);S.a=q.a;S.x=q.x;S.y=q.y;if(!q.loop)S.gy=q.y;
    if(q.gap){S.g=false;S.vx=Math.cos(q.a)*S.v;S.vy=Math.sin(q.a)*S.v;}
    /* slow on the ceiling of a loop: let go and fall (like the real thing) */
    if(q.loop&&Math.cos(q.a)<-.2&&Math.abs(S.v)<330){S.g=false;S.vx=Math.cos(q.a)*S.v;S.vy=Math.sin(q.a)*S.v-60;}}
  else{if(!L.auto&&!T.fin)S.vx+=(go-back)*420*dt;else if(L.auto&&S.vx<L.auto*.8)S.vx+=300*dt;
    S.vy-=G*dt;const py=S.y;S.x+=S.vx*dt;S.y+=S.vy*dt;S.a+=(0-S.a)*Math.min(1,dt*3);
    const f=floorAt(S.x);
    if(f&&S.vy<=0&&S.y<=f.y&&py>=f.y-40){/* land */const q=at(f.s);S.g=true;S.s=f.s;S.v=S.vx*Math.cos(q.a)+S.vy*Math.sin(q.a);S.spin=0;S.y=f.y;S.a=q.a;tn(220,.08,'triangle',.08);}
    else{/* fell: the net, or back to the last flag */
      const net=T.obj.find(o=>o.t==='gapsay'&&o.net&&S.x>o.net.x0-30&&S.x<o.net.x1+30);
      if(net&&S.y<net.net.y&&S.vy<0){S.vy=1050;S.vx=Math.max(S.vx,(net.net.x1-S.x+140)/1.35);S.y=net.net.y;tn(300,.3,'sine',.12);tn(600,.25,'sine',.08,.08);if(!T.said['n'+net.s]){T.said['n'+net.s]=1;sp(TSAY.net);}}
      else if(S.y<(S.gy===undefined?0:S.gy)-650){respawn();}}}
  /* things along the track */
  const sx=S.x,sy=S.y;
  for(const o of T.obj){if(o.got)continue;const d=o.s-S.s;if(d<-400||d>500)continue;
    if(o.t==='coin'){const p=at(o.s),nx=-Math.sin(p.a),ny=Math.cos(p.a),cx=p.x+nx*o.h,cy=p.y+ny*o.h;const tx=sx-Math.sin(S.a)*28,ty=sy+Math.cos(S.a)*28;
      if(Math.hypot(cx-tx,cy-ty)<52){o.got=true;T.coins++;coinSnd();if(T.coins%10===0&&T.lv==='little'&&!T.said['c'+T.coins]){T.said['c'+T.coins]=1;if(T.coins===10)sp(TSAY.coins10);}}}
    else if(o.t==='boost'&&S.g&&Math.abs(d)<30){if(S.v<1150){S.v=1150;tn(520,.25,'sawtooth',.05);tn(780,.25,'sawtooth',.04,.08);}}
    else if(o.t==='spring'&&S.g&&Math.abs(d)<26&&S.v>-50){o.fx=1;S.g=false;S.vx=Math.max(S.v,420);S.vy=1250;S.spin=1;tn(330,.12,'sine',.15);tn(880,.25,'sine',.12,.06);if(!T.said.spring){T.said.spring=1;sp(TSAY.spring);}}
    else if(o.t==='loopsay'&&d<0&&!T.said['l'+o.s]){T.said['l'+o.s]=1;if(T.lv!=='pro')big('🔄 Loop the loop!',1800);if(!T.said.loop1){T.said.loop1=1;sp(TSAY.loop);}}
    else if(o.t==='gapsay'&&d<0&&!T.said['g'+o.s]){T.said['g'+o.s]=1;if(T.lv!=='pro')big('⤴️ JUMP!',1600);if(T.lv==='kid'||T.lv==='little')sp(TSAY.jump);}
    else if(o.t==='pig'&&Math.abs(d)<60&&!o.gone){o.gone=T.t;tn(1200,.06,'sine',.05);tn(1500,.06,'sine',.05,.07);if(!T.said.pig){T.said.pig=1;sp(TSAY.pigeon);}}
    else if(o.t==='cone'&&Math.abs(d)<44&&!o.gone){const p=at(o.s);if(Math.abs(sy-p.y)<70){
        if(!S.g&&S.vy<0||L.cones<2||S.inv>0){o.gone=T.t;tn(400,.1,'square',.06);}
        else{o.gone=T.t;hurt();}}}
    else if(o.t==='goal'&&d<0&&!T.fin){finish();}}
  /* spilled coins fly and can be grabbed back */
  for(let i=T.fly.length-1;i>=0;i--){const c=T.fly[i];c.vy-=G*.6*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;const f=floorAt(c.x);if(f&&c.y<f.y+10&&c.vy<0){c.y=f.y+10;c.vy=-c.vy*.6;}c.life-=dt;
    if(c.life<2.4&&Math.hypot(c.x-sx,c.y-(sy+30))<56){T.coins++;coinSnd();T.fly.splice(i,1);continue;}if(c.life<=0)T.fly.splice(i,1);}
  $t('.c').textContent='🪙 '+T.coins;if(!$t('.tm').classList.contains('hide'))$t('.tm').textContent='⏱ '+fmt(T.time);}
function coinSnd(){tn(1318,.07,'sine',.08);tn(1976,.12,'sine',.07,.06);}
function hurt(){const S=T.st;S.inv=1.6;tn(180,.3,'sawtooth',.08);const lose=Math.min(T.coins,12);T.coins-=lose;
  for(let i=0;i<lose;i++){const a=Math.PI*(.15+.7*i/Math.max(1,lose-1));T.fly.push({x:S.x,y:S.y+40,vx:Math.cos(a)*420,vy:Math.sin(a)*520,life:3.2});}
  const p=at(S.s);S.g=false;S.vx=-Math.cos(p.a)*260;S.vy=460;}
function respawn(){const S=T.st;let cs=60;for(const p of T.P)if(p.cp&&p.s<S.s-10)cs=p.s;
  S.g=true;S.s=cs;S.v=0;S.inv=1.2;S.spin=0;const q=at(cs);S.x=q.x;S.y=q.y;S.a=q.a;tn(300,.2,'triangle',.08);big('🚩 Try again!',1400);if(T.lv!=='pro')sp(TSAY.oops);}
function finish(){T.fin=true;const Z=ZN[T.zi];tn(784,.15,'square',.06);tn(988,.15,'square',.06,.15);tn(1175,.4,'square',.06,.3);
  big('🎉 '+Z.end+'!',3000);sp(TSAY.end(Z.end.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())));
  setTimeout(()=>{if(!T.open||!T.fin)return;try{confetti();snd.fanfare();addStar(2);}catch(e){}results();},2600);}
function results(){const e=$t('.end'),Z=ZN[T.zi];e.classList.remove('hide');let line='🪙 '+T.coins+' coins';
  if(T.lv==='pro'||T.lv==='big'){const k='tz-best-'+T.lv+'-'+T.zi;let b=0;try{b=+localStorage.getItem(k)||0;}catch(_){}const nb=!b||T.time<b;if(nb)try{localStorage.setItem(k,T.time.toFixed(2));}catch(_){}
    line+='<br>⏱ '+fmt(T.time)+(nb?'  🏆 new best!':'  (best '+fmt(b)+')');}
  e.querySelector('h2').textContent=T.zi===ZN.length-1?'🚋 You caught Little Green!':'🎉 '+Z.end+'!';e.querySelector('p').innerHTML=line;
  $t('.nx').classList.toggle('hide',T.zi>=ZN.length-1);if(T.zi===ZN.length-1)sp(TSAY.done);}

/* ---------- backgrounds (made once per zone) ---------- */
function makeBg(k){seed=55;const B={k,far:[],mid:[],near:[]};
  if(k==='street'){for(let x=0;x<3000;){const w=140+rr()*160,h=300+rr()*700;B.far.push({x,w,h,c:rr()});x+=w+20+rr()*90;}
    for(let x=0;x<2400;){const w=150+rr()*60;B.mid.push({x,w,h:260+rr()*80,c:rr(),bay:rr()<.6});x+=w+4;}
    for(let x=0;x<1600;x+=160+rr()*90)B.near.push({x,h:150+rr()*60,r:70+rr()*30});}
  else if(k==='river'){for(let x=0;x<3200;){const w=120+rr()*180,h=200+rr()*900;B.far.push({x,w,h,c:rr()});x+=w+10+rr()*60;}
    for(let x=0;x<2600;x+=500+rr()*500)B.mid.push({x,c:rr()});}
  else{for(let x=0;x<1200;x+=300)B.far.push({x});}
  return B;}
function bgDraw(g){const B=T.bg,z=T.cam.z,cx=T.cam.x,cy=T.cam.y;const Y=wy=>H/2-(wy-cy)*z;
  const rep=(arr,per,p,fn)=>{const off=cx*p;for(let k=Math.floor((off-W/z)/per)-1;k<=Math.floor((off+W/z)/per)+1;k++)for(const o of arr){const sx=W/2+(o.x+k*per-off)*z;fn(o,sx);}};
  if(B.k==='tunnel'){const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0d0f14');gr.addColorStop(1,'#20242c');g.fillStyle=gr;g.fillRect(0,0,W,H);
    /* tiled tunnel wall behind the track, lights passing */
    const top=Y(cy*.5+320),bot=Y(cy*.5-140);const off=(cx*.8)%60;g.fillStyle='#cfc7b0';g.fillRect(0,top,W,bot-top);
    g.strokeStyle='#a99f86';g.lineWidth=1;g.beginPath();for(let x=-off*z;x<W;x+=30*z){g.moveTo(x,top);g.lineTo(x,bot);}for(let y=top;y<bot;y+=15*z){g.moveTo(0,y);g.lineTo(W,y);}g.stroke();
    g.fillStyle='#2b5b3a';g.fillRect(0,top+(bot-top)*.42,W,10*z);
    rep(B.far,1200,.8,(o,sx)=>{const ly=top+16*z;const rg=g.createRadialGradient(sx,ly,2,sx,ly,90*z);rg.addColorStop(0,'#fff6d0');rg.addColorStop(.15,'#ffe9a0aa');rg.addColorStop(1,'#ffe9a000');g.fillStyle=rg;g.fillRect(sx-90*z,ly-90*z,180*z,180*z);});
    g.fillStyle='#000a';g.fillRect(0,0,W,top);return;}
  /* sky */
  const gr=g.createLinearGradient(0,0,0,H);if(B.k==='street'){gr.addColorStop(0,'#5d93d6');gr.addColorStop(.6,'#f3d39c');gr.addColorStop(1,'#f7b979');}else{gr.addColorStop(0,'#4f8fd8');gr.addColorStop(.7,'#cfe3f2');gr.addColorStop(1,'#e9eef0');}
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  const sunx=W*.78,suny=H*.22;const sg=g.createRadialGradient(sunx,suny,4,sunx,suny,120);sg.addColorStop(0,'#fffbe8');sg.addColorStop(.25,'#fff1c0aa');sg.addColorStop(1,'#fff1c000');g.fillStyle=sg;g.fillRect(sunx-120,suny-120,240,240);
  const horizon=Y(cy*.6-60);
  if(B.k==='street'){
    rep(B.far,3000,.25,(o,sx)=>{const c=Math.round(120+o.c*40);g.fillStyle='rgb('+c+','+(c+8)+','+(c+30)+')';g.globalAlpha=.75;g.fillRect(sx,horizon-o.h*z*.6,o.w*z*.6,o.h*z*.6);g.globalAlpha=1;});
    rep(B.mid,2400,.5,(o,sx)=>{const w=o.w*z,h=o.h*z,b=horizon+60*z;const r=o.c<.5?[150,72,52]:[176,108,74];g.fillStyle='rgb('+r.join(',')+')';g.fillRect(sx,b-h,w,h);
      g.fillStyle='#3a3230';g.fillRect(sx-2,b-h-8*z,w+4,10*z);g.fillStyle='#22313d';
      for(let fy=0;fy<4;fy++)for(let fx=0;fx<3;fx++)g.fillRect(sx+w*(.14+fx*.28),b-h+h*(.12+fy*.2),w*.14,h*.12);
      if(o.bay){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(sx+w*.05,b-h*.85,w*.36,h*.85);}
      g.fillStyle='#e9e2d2';g.fillRect(sx+w*.66,b-h*.22,w*.18,h*.22);});
    g.fillStyle='#6f9a4f';g.fillRect(0,horizon+60*z,W,H);
    rep(B.near,1600,.8,(o,sx)=>{const b=horizon+70*z;g.fillStyle='#4a3a2a';g.fillRect(sx-5*z,b-o.h*z,10*z,o.h*z);g.fillStyle='#3d7a3a';g.beginPath();g.arc(sx,b-o.h*z,o.r*z,0,Math.PI*2);g.fill();g.fillStyle='#5a9a4c';g.beginPath();g.arc(sx-o.r*z*.3,b-o.h*z-o.r*z*.25,o.r*z*.6,0,Math.PI*2);g.fill();});}
  else{rep(B.far,3200,.2,(o,sx)=>{const c=Math.round(115+o.c*45);g.fillStyle='rgb('+c+','+(c+10)+','+(c+28)+')';g.globalAlpha=.7;g.fillRect(sx,horizon-o.h*z*.55,o.w*z*.55,o.h*z*.55);g.globalAlpha=1;});
    g.fillStyle='#3f6f96';g.fillRect(0,horizon,W,H-horizon);
    g.strokeStyle='#ffffff55';g.lineWidth=2;g.beginPath();const off=(cx*.4)%80;for(let y=horizon+12;y<H;y+=18)for(let x=-off*z+(y*3)%60;x<W;x+=80*z){g.moveTo(x,y);g.lineTo(x+18*z,y);}g.stroke();
    rep(B.mid,2600,.45,(o,sx)=>{const b=horizon+30*z+o.c*40*z,s=z*(.8+o.c*.5);g.fillStyle='#fff';g.beginPath();g.moveTo(sx,b-6*s);g.lineTo(sx,b-80*s);g.lineTo(sx+44*s,b-10*s);g.closePath();g.fill();
      g.fillStyle='#f2f2f2';g.beginPath();g.moveTo(sx-4*s,b-70*s);g.lineTo(sx-4*s,b-12*s);g.lineTo(sx-34*s,b-12*s);g.closePath();g.fill();g.fillStyle='#c0392b';g.fillRect(sx-30*s,b-8*s,80*s,10*s);g.fillStyle='#555';g.fillRect(sx-1*s,b-82*s,2*s,76*s);});}}

/* ---------- drawing ---------- */
function draw(){const g=ctx;g.setTransform(DPR,0,0,DPR,0,0);const z=T.cam.z,cx=T.cam.x,cy=T.cam.y;const X=x=>W/2+(x-cx)*z,Y=y=>H/2-(y-cy)*z;
  if(!T.P){g.fillStyle='#0b1430';g.fillRect(0,0,W,H);return;}
  bgDraw(g);
  const P=T.P,x0=cx-W/2/z-200,x1=cx+W/2/z+200,k=T.bg.k;
  /* ground under the floor (not under gaps) */
  const F=T.F;g.beginPath();let open=false;
  const gcol=k==='tunnel'?'#3a3d44':k==='street'?'#7a7166':'#6e6a64';
  for(let i=0;i<F.length;i++){const p=F[i];if(p.x<x0-STEP*2||p.x>x1+STEP*2){if(open){g.lineTo(X(F[i-1].x),H+10);g.closePath();open=false;}continue;}
    if(p.gap){if(open){g.lineTo(X(F[i-1].x),H+10);g.closePath();open=false;}continue;}
    if(!open){g.moveTo(X(p.x),H+10);open=true;}g.lineTo(X(p.x),Y(p.y-8));}
  if(open){g.lineTo(X(F[F.length-1].x),H+10);g.closePath();}
  if(k==='river'){g.fillStyle='#8a8580';g.fill();/* viaduct arches */g.fillStyle='#3f6f96';for(let x=Math.floor(x0/220)*220;x<x1;x+=220){const f=floorAt(x+110);if(!f)continue;const top=Y(f.y-60),bw=150*z;g.beginPath();g.moveTo(X(x+35),H+10);g.lineTo(X(x+35),top+bw*.5);g.arc(X(x+110),top+bw*.5,bw/2,Math.PI,0);g.lineTo(X(x+185),H+10);g.closePath();g.fill();}}
  else{g.fillStyle=gcol;g.fill();}
  /* gaps: water or darkness, and nets */
  for(const o of T.obj)if(o.t==='gapsay'&&o.net){const n=o.net;if(n.x1<x0||n.x0>x1)continue;g.strokeStyle='#e8d36a';g.lineWidth=2;g.beginPath();g.moveTo(X(n.x0-20),Y(n.y+30));
    for(let x=n.x0-20;x<=n.x1+20;x+=10)g.lineTo(X(x),Y(n.y-Math.sin((x-n.x0)/(n.x1-n.x0)*Math.PI)*24));g.lineTo(X(n.x1+20),Y(n.y+30));g.stroke();
    g.lineWidth=1;g.beginPath();for(let x=n.x0;x<=n.x1;x+=18){g.moveTo(X(x),Y(n.y-Math.sin((x-n.x0)/(n.x1-n.x0)*Math.PI)*24));g.lineTo(X(x),Y(n.y+30));}g.stroke();}
  /* overhead wire (outdoors) */
  if(k!=='tunnel'){g.strokeStyle='#22262c';g.lineWidth=1.5;g.beginPath();let on=false;for(const p of F){if(p.x<x0||p.x>x1){on=false;continue;}if(p.gap){on=false;continue;}if(!on){g.moveTo(X(p.x),Y(p.y+118));on=true;}else g.lineTo(X(p.x),Y(p.y+118));}g.stroke();
    g.fillStyle='#3a3f47';for(let x=Math.floor(x0/400)*400;x<x1;x+=400){const f=floorAt(x);if(!f)continue;g.fillRect(X(x)-3*z,Y(f.y+130),6*z,130*z);g.fillRect(X(x)-3*z,Y(f.y+126),26*z,4*z);}}
  /* the track: ballast/ties, then the rail (loops drawn as a steel ring) */
  g.lineCap='round';g.lineJoin='round';
  const path=(off,ext)=>{g.beginPath();let on=false;for(let i=0;i<P.length;i++){const p=P[i];if(p.x<x0||p.x>x1||p.gap){on=false;continue;}
      const q=P[Math.min(i+1,P.length-1)],r=P[Math.max(i-1,0)],a=Math.atan2(q.y-r.y,q.x-r.x),nx=-Math.sin(a)*off,ny=Math.cos(a)*off;if(!on){g.moveTo(X(p.x+nx),Y(p.y+ny));on=true;}else g.lineTo(X(p.x+nx),Y(p.y+ny));}};
  path(-6);g.strokeStyle=k==='tunnel'?'#2a2b2e':'#5a5048';g.lineWidth=14*z;g.stroke();
  for(let i=0;i<P.length;i+=2){const p=P[i];if(p.x<x0||p.x>x1||p.gap)continue;const q=P[Math.min(i+1,P.length-1)],a=Math.atan2(q.y-p.y,q.x-p.x);
    g.save();g.translate(X(p.x),Y(p.y));g.rotate(-a);g.fillStyle=p.loop?'#6c7684':'#4a3324';g.fillRect(-3*z,-1*z,6*z,9*z);g.restore();}
  path(0);g.strokeStyle='#c9ced6';g.lineWidth=4*z;g.stroke();path(-2);g.strokeStyle='#7d848f';g.lineWidth=1.5*z;g.stroke();
  /* loop supports */
  for(const o of T.obj)if(o.t==='loopsay'){const i=idxAt(o.s+20);const p=P[Math.min(i+2,P.length-1)];if(p.x<x0-400||p.x>x1+400)continue;g.strokeStyle='#5b6573';g.lineWidth=5*z;
    const lp=P.filter((q,j)=>j>i&&j<i+90&&q.loop);let mx=0,mn=1e9,my=-1e9,cxl=0;for(const q of lp){mx=Math.max(mx,q.x);mn=Math.min(mn,q.x);my=Math.max(my,q.y);}cxl=(mx+mn)/2;
    g.beginPath();g.moveTo(X(cxl),Y(my));g.lineTo(X(cxl),Y(p.y-6));g.moveTo(X(mn+10),Y((my+p.y)/2));g.lineTo(X(cxl),Y(p.y-6));g.lineTo(X(mx-10),Y((my+p.y)/2));g.stroke();}
  /* objects */
  for(const o of T.obj){if(o.got)continue;const p=at(o.s);if(p.x<x0||p.x>x1)continue;const sx=X(p.x),sy=Y(p.y);
    if(o.t==='coin'){const nx=-Math.sin(p.a),ny=Math.cos(p.a),qx=X(p.x+nx*o.h),qy=Y(p.y+ny*o.h),w=Math.abs(Math.cos(T.t*4+o.s*.01));
      g.fillStyle='#b8860b';g.beginPath();g.ellipse(qx,qy,13*z*Math.max(.18,w),13*z,0,0,Math.PI*2);g.fill();g.fillStyle='#ffd43b';g.beginPath();g.ellipse(qx,qy,10*z*Math.max(.12,w),10*z,0,0,Math.PI*2);g.fill();
      g.fillStyle='#fff8';g.beginPath();g.ellipse(qx-3*z*w,qy-4*z,2.5*z*w,3*z,0,0,Math.PI*2);g.fill();}
    else if(o.t==='boost'){g.save();g.translate(sx,sy);g.rotate(-p.a);g.fillStyle='#1b5e20';g.fillRect(-30*z,-4*z,60*z,5*z);g.fillStyle=(T.t*4|0)%2?'#7CFC00':'#38d26a';
      for(let i=0;i<3;i++){g.beginPath();g.moveTo((-24+i*16)*z,-3*z);g.lineTo((-14+i*16)*z,-3*z);g.lineTo((-6+i*16)*z,-8*z);g.lineTo((-14+i*16)*z,-13*z);g.lineTo((-24+i*16)*z,-13*z);g.lineTo((-16+i*16)*z,-8*z);g.closePath();g.fill();}g.restore();}
    else if(o.t==='spring'){const c=o.fx?Math.max(0,1-(T.t-(o.ft||(o.ft=T.t)))*3):0;if(c<=0)o.fx=0,o.ft=0;g.save();g.translate(sx,sy);g.rotate(-p.a);g.fillStyle='#555';g.fillRect(-18*z,-6*z,36*z,6*z);
      g.strokeStyle='#999';g.lineWidth=3*z;g.beginPath();const hh=(14+c*20)*z;for(let i=0;i<=4;i++)g.lineTo((i%2?8:-8)*z,-6*z-hh*i/4);g.stroke();g.fillStyle='#e53935';g.fillRect(-20*z,-10*z-hh,40*z,8*z);g.fillStyle='#ffd43b';g.fillRect(-20*z,-10*z-hh,40*z,3*z);g.restore();}
    else if(o.t==='pig'){const gone=o.gone?T.t-o.gone:0;if(gone>2.5)continue;const bx=sx+gone*gone*120*z,by=sy-gone*260*z-Math.abs(Math.sin(T.t*8+o.ph))*(gone?0:3)*z;
      g.fillStyle='#8f98a3';g.beginPath();g.ellipse(bx,by-10*z,13*z,9*z,0,0,Math.PI*2);g.fill();g.fillStyle='#6b7480';g.beginPath();g.arc(bx+10*z,by-19*z,6*z,0,Math.PI*2);g.fill();
      g.fillStyle='#5aa36e';g.fillRect(bx+6*z,by-15*z,6*z,3*z);g.fillStyle='#e0a040';g.beginPath();g.moveTo(bx+16*z,by-19*z);g.lineTo(bx+21*z,by-18*z);g.lineTo(bx+16*z,by-17*z);g.fill();
      if(gone){g.fillStyle='#7a838e';const f=Math.sin(T.t*30)*8*z;g.beginPath();g.ellipse(bx-2*z,by-14*z-f,12*z,4*z,-.4,0,Math.PI*2);g.fill();}else{g.strokeStyle='#d08040';g.lineWidth=1.5*z;g.beginPath();g.moveTo(bx-2*z,by-2*z);g.lineTo(bx-2*z,by+1);g.moveTo(bx+3*z,by-2*z);g.lineTo(bx+3*z,by+1);g.stroke();}}
    else if(o.t==='cone'){const gone=o.gone?T.t-o.gone:0;if(gone>1.6)continue;g.save();g.translate(sx+gone*300*z,sy-(gone*400-gone*gone*500)*z);g.rotate(-p.a+gone*8);
      g.fillStyle='#ff6d00';g.beginPath();g.moveTo(-12*z,0);g.lineTo(12*z,0);g.lineTo(3*z,-34*z);g.lineTo(-3*z,-34*z);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(-8*z,-20*z,16*z,6*z);g.fillStyle='#333';g.fillRect(-16*z,-3*z,32*z,4*z);g.restore();}
    else if(o.t==='goal'){/* station platform with a sign and people waving */const Z=ZN[T.zi];g.fillStyle='#9aa0a8';g.fillRect(sx-40*z,sy-22*z,520*z,22*z);g.fillStyle='#ffd43b';g.fillRect(sx-40*z,sy-24*z,520*z,4*z);
      g.fillStyle='#2b2f36';g.fillRect(sx+60*z,sy-190*z,8*z,168*z);g.fillStyle='#00843d';g.fillRect(sx+10*z,sy-200*z,170*z,40*z);g.fillStyle='#fff';g.font='bold '+(18*z)+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(Z.end,sx+95*z,sy-180*z);
      for(let i=0;i<5;i++){const px=sx+(200+i*55)*z,py=sy-24*z,wv=T.fin?Math.sin(T.t*10+i)*.6:0,cl=['#e53935','#1e88e5','#8e24aa','#fb8c00','#43a047'][i];
        g.fillStyle=cl;g.fillRect(px-7*z,py-46*z,14*z,26*z);g.fillStyle='#2b2f36';g.fillRect(px-6*z,py-20*z,5*z,20*z);g.fillRect(px+1*z,py-20*z,5*z,20*z);g.fillStyle='#e0ac85';g.beginPath();g.arc(px,py-54*z,8*z,0,Math.PI*2);g.fill();
        g.strokeStyle='#e0ac85';g.lineWidth=4*z;g.beginPath();g.moveTo(px+6*z,py-42*z);g.lineTo(px+6*z+Math.sin(-.8+wv)*16*z,py-42*z-Math.cos(-.8+wv)*16*z);g.stroke();}}}
  for(const c of T.fly){if(c.life<1&&((T.t*10)|0)%2)continue;g.fillStyle='#ffd43b';g.beginPath();g.ellipse(X(c.x),Y(c.y),9*z*Math.abs(Math.cos(T.t*6)),10*z,0,0,Math.PI*2);g.fill();}
  /* Little Green */
  const S=T.st;if(S&&!(S.inv>0&&((T.t*14)|0)%2)){g.save();g.translate(X(S.x),Y(S.y));g.rotate(-S.a);if(S.spin&&!S.g)g.rotate(-Math.min(.25,Math.max(-.25,S.vy/3000)));trolley(g,z,S);g.restore();}
  /* speed lines when fast */
  if(S&&Math.abs(S.g?S.v:S.vx)>1050){g.strokeStyle='#ffffff55';g.lineWidth=2;for(let i=0;i<6;i++){const yy=Y(S.y)-(20+i*14)*z,xx=X(S.x)-(80+((T.t*900+i*53)%120))*z;g.beginPath();g.moveTo(xx,yy);g.lineTo(xx-60*z,yy);g.stroke();}}}
function trolley(g,z,S){const s=z;g.scale(s,s);
  /* trucks and wheels */
  g.fillStyle='#2b2f36';g.fillRect(-46,-14,26,8);g.fillRect(20,-14,26,8);const wr=S.g?S.s/9:T.t*20;
  for(const wx of[-40,-26,26,40]){g.fillStyle='#1c1f24';g.beginPath();g.arc(wx,-7,7,0,Math.PI*2);g.fill();g.strokeStyle='#8a929c';g.lineWidth=1.5;g.beginPath();g.moveTo(wx,-7);g.lineTo(wx+Math.cos(wr)*6,-7+Math.sin(wr)*6);g.stroke();}
  /* body */
  g.fillStyle='#00843d';g.beginPath();g.moveTo(-56,-14);g.lineTo(52,-14);g.lineTo(58,-24);g.lineTo(56,-52);g.lineTo(-54,-52);g.lineTo(-58,-24);g.closePath();g.fill();
  g.fillStyle='#e9ece9';g.fillRect(-54,-60,110,9);g.fillStyle='#c9cfc9';g.fillRect(-50,-64,30,4);g.fillRect(14,-64,30,4);
  g.fillStyle='#1f2d36';g.fillRect(-50,-48,100,15);g.fillStyle='#00843d';for(const wx of[-26,-6,14,34])g.fillRect(wx,-48,3,15);
  g.fillStyle='#24323b';g.beginPath();g.moveTo(52,-48);g.lineTo(57,-48);g.lineTo(58,-30);g.lineTo(52,-30);g.closePath();g.fill();
  g.fillStyle='#ffffff22';g.fillRect(-48,-47,96,4);
  g.strokeStyle='#006b31';g.lineWidth=1.5;g.strokeRect(-36,-32,12,18);g.strokeRect(8,-32,12,18);
  g.fillStyle='#e9ece9';g.fillRect(-56,-28,114,3);
  g.fillStyle='#fff7c2';g.beginPath();g.arc(56,-20,3.5,0,Math.PI*2);g.fill();g.fillStyle='#e53935';g.fillRect(-58,-22,3,5);
  if(!T.fin&&S.g){g.fillStyle='rgba(255,247,194,.25)';g.beginPath();g.moveTo(58,-20);g.lineTo(140,-34);g.lineTo(140,-6);g.closePath();g.fill();}
  /* pantograph up to the wire */
  g.strokeStyle='#30343b';g.lineWidth=2;g.beginPath();g.moveTo(-14,-64);g.lineTo(0,-90);g.lineTo(14,-64);g.moveTo(-8,-112);g.lineTo(0,-90);g.lineTo(8,-112);g.moveTo(-14,-114);g.lineTo(14,-114);g.stroke();}

/* ---------- loop ---------- */
function frame(ts){if(!T.open)return;T.raf=requestAnimationFrame(frame);let dt=Math.min(.05,(ts-(T.last||ts))/1000);T.last=ts;
  if(T.P&&$t('.pick').classList.contains('hide')&&$t('.end').classList.contains('hide')){T.t+=dt;const n=Math.ceil(dt/.008);for(let i=0;i<n;i++)step(dt/n);camUpd(dt);}
  draw();}
function camUpd(dt){const S=T.st;if(!S)return;const vx=S.g?S.v*Math.cos(S.a):S.vx;const tx=S.x+Math.max(-150,Math.min(260,vx*.22))+60,ty=S.y+90;
  T.cam.x+=(tx-T.cam.x)*Math.min(1,dt*5);T.cam.y+=(ty-T.cam.y)*Math.min(1,dt*(S.g?4:2.2));}

/* ---------- open / close / input ---------- */
function open(opt){opt=opt||{};try{audioInit();}catch(_){}if(T.open)return;T.open=true;T.onClose=opt.onClose||null;T.paused0=!!window.__quizOpen;if(typeof mode!=='undefined'&&mode!=='menu')window.__quizOpen=true;
  root.classList.remove('hide');resize();T.P=null;T.st=null;$t('.pick').classList.remove('hide');$t('.end').classList.add('hide');$t('.pad.l').classList.add('hide');$t('.pad.r').classList.add('hide');
  const bs=[];['big','pro'].forEach(l=>ZN.forEach((z,i)=>{let b=0;try{b=+localStorage.getItem('tz-best-'+l+'-'+i)||0;}catch(_){}if(b)bs.push(LV[l].n+' '+z.e+' '+fmt(b));}));$t('.best').textContent=bs.length?'Best times: '+bs.join(' · '):'';
  T.last=0;cancelAnimationFrame(T.raf);T.raf=requestAnimationFrame(frame);if(opt.level)start(opt.level,0);}
function close(){if(!T.open)return;T.open=false;cancelAnimationFrame(T.raf);root.classList.add('hide');T.lv=null;T.st=null;try{speechSynthesis.cancel();}catch(_){}
  if(!T.paused0)window.__quizOpen=false;if(T.onClose){const f=T.onClose;T.onClose=null;f();}}
let zsel=0;
$t('.zs').addEventListener('click',e=>{const b=e.target.closest('button[data-z]');if(!b)return;zsel=+b.dataset.z;root.querySelectorAll('.zs button').forEach(x=>x.classList.toggle('on',x===b));});
$t('.lvs').addEventListener('click',e=>{const b=e.target.closest('button[data-lv]');if(b)start(b.dataset.lv,zsel);});
$t('.hud .x').onclick=()=>{if(T.st&&$t('.pick').classList.contains('hide')){T.st=null;T.P=null;$t('.end').classList.add('hide');$t('.pad.l').classList.add('hide');$t('.pad.r').classList.add('hide');$t('.pick').classList.remove('hide');try{speechSynthesis.cancel();}catch(_){}}else close();};
$t('.nx').onclick=()=>start(T.lv,Math.min(ZN.length-1,T.zi+1));
$t('.ag').onclick=()=>start(T.lv,T.zi);
$t('.lvb').onclick=()=>{$t('.end').classList.add('hide');T.st=null;T.P=null;$t('.pad.l').classList.add('hide');$t('.pad.r').classList.add('hide');$t('.pick').classList.remove('hide');};
$t('.end .bye').onclick=close;
/* tapping the picture jumps (all levels); the pads drive in big kid / grown-up */
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(T.st)jump();});
const hold=(sel,k)=>{const b=$t(sel);const on=e=>{e.preventDefault();T.hold[k]=1;b.classList.add('on');},off=()=>{T.hold[k]=0;b.classList.remove('on');};
  b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,off));};
hold('.bl','l');hold('.br','r');$t('.j').addEventListener('pointerdown',e=>{e.preventDefault();jump();});
addEventListener('keydown',e=>{if(!T.open)return;const k=e.key;if(k==='ArrowRight'||k==='d')T.keys.r=1;else if(k==='ArrowLeft'||k==='a')T.keys.l=1;else if(k===' '||k==='ArrowUp'||k==='w'){jump();}else if(k==='Escape')close();else return;e.preventDefault();e.stopPropagation();},true);
addEventListener('keyup',e=>{if(!T.open)return;const k=e.key;if(k==='ArrowRight'||k==='d')T.keys.r=0;else if(k==='ArrowLeft'||k==='a')T.keys.l=0;},true);
addEventListener('resize',()=>{if(T.open)resize();});

function lines(){const a=[];for(const k in TSAY)if(typeof TSAY[k]==='string')a.push(TSAY[k]);ZN.forEach(z=>{a.push(z.say,TSAY.end(z.end.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase())));});return a;}
window.trOpen=open;window.trClose=close;window.trLines=lines;window.trStep=(dt,n)=>{for(let i=0;i<(n||1);i++){T.t+=dt;step(dt);camUpd(dt);}draw();};
})();
