'use strict';
/* =====================================================================
   ARCADE PACK: nine little arcade games, each hidden somewhere real (an overlay on top of the scene).
     ducks   Duckling Crossing (Frogger-like): Mama Duck leads her ducklings across the busy street to the Public Garden pond.  Park Street (subway)
     maze    North End Cannoli Maze (Pac-Man-like): eat the cannoli, the pigeons chase; a pizza slice makes them flee.      Government Center
     stack   Container Stacker (Tetris-like): stack shipping containers on the ship; a full row sails away.                   Maverick
     paper   Paper Route (Paperboy-like): ride your bike down a Cambridge street and toss papers onto the porches.             Central
     chip    Acorn Time (whack-a-mole, kind): chipmunks pop up at the Arnold Arboretum; tap to give them acorns.             Forest Hills (end of the Orange Line)
     gull    Seagull Flap (Flappy-like): flap over Revere Beach between the lifeguard chairs, catch fish.                     Wonderland (end of the Blue Line)
     pin     Train Pinball: flippers, station bumpers, T-R-A-I-N lanes.                                                      South Station (end of the Red Line)
     lander  Moon Lander: rotate and fire the engine to land softly on a pad.                                               Spaceport picker
     snake   Train Snake: the engine picks up passengers and the train grows longer.                                         Model Trains
   Every game: four levels (little 2-4 can't really lose; kid; big kid; grown-up with a best score). Our own designs.
   ===================================================================== */
(function(){
const LVS={little:{e:'🧸',n:'Little',a:'ages 2-4',d:0},kid:{e:'🎒',n:'Kid',a:'ages 5-7',d:1},big:{e:'🧳',n:'Big kid',a:'ages 8-12',d:2},pro:{e:'🏆',n:'Grown-up',a:'high score',d:3}};
const A={open:false,raf:0,last:0,G:null,k:null,lv:null,d:0,W:1,H:1,dpr:1,t:0,score:0,lives:0,over:false,keys:{},onClose:null,paused0:false};
const css=document.createElement('style');css.textContent=
'#ar{position:fixed;inset:0;z-index:59;background:#0b1430;color:#fff;-webkit-user-select:none;user-select:none;touch-action:none;font-family:inherit}#ar.hide,#ar .hide{display:none!important}#ar canvas{position:absolute;inset:0;width:100%;height:100%}'+
'#ar .hud{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:center;padding:max(8px,env(safe-area-inset-top)) 10px 0;pointer-events:none}#ar .hud button{pointer-events:auto;width:46px;height:46px;border-radius:50%;background:#0006;color:#fff;font-size:22px}'+
'#ar .pl{background:#0008;border-radius:14px;padding:6px 12px;font-weight:800;font-size:18px}#ar .big{position:absolute;left:50%;top:28%;transform:translate(-50%,-50%);background:#000a;border-radius:18px;padding:8px 18px;font-weight:800;font-size:clamp(20px,5vmin,32px);opacity:0;transition:opacity .4s;pointer-events:none;white-space:nowrap}'+
'#ar .pad{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));display:flex;gap:10px;align-items:flex-end}#ar .pad.l{left:12px}#ar .pad.r{right:12px}#ar .pad button{width:68px;height:68px;border-radius:50%;background:#ffffff30;border:3px solid #fff9;color:#fff;font-size:26px;font-weight:800}#ar .pad button.on{background:#ffffff80}#ar .pad button.w{width:84px;height:84px}'+
'#ar .pick,#ar .end{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:66px 12px 14px;overflow:auto;background:#0b1430f0}#ar .w{max-width:640px;width:100%;text-align:center}#ar h2{margin:0 0 4px;font-size:clamp(24px,6vmin,36px)}#ar .w>p{opacity:.88;margin:0 0 12px}'+
'#ar .lvs{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}#ar .lvs button{background:#fff;color:#1b2550;border-radius:20px;padding:12px 8px;display:flex;flex-direction:column;align-items:center;font-weight:800;font-size:19px;box-shadow:0 6px 0 #0006}#ar .lvs i{font-style:normal;font-size:40px}#ar .lvs small{font-size:13px;color:#56608a}'+
'#ar .end .w{background:#fff;color:#1b2550;border-radius:24px;padding:18px;max-width:420px}#ar .end p{font-size:18px}#ar .end button{min-height:54px;padding:0 18px;margin:4px;border-radius:16px;font-weight:800;font-size:18px;color:#fff;background:#3b6fe0}#ar .end button.g{background:#2e9e57}';
document.head.appendChild(css);
const root=document.createElement('div');root.id='ar';root.className='hide';
root.innerHTML='<canvas></canvas><div class="hud"><button class="x" aria-label="Close">✕</button><div class="pl sc">⭐ 0</div><div class="pl lf"></div><div style="flex:1"></div><div class="pl tt"></div></div><div class="big"></div><div class="pad l"></div><div class="pad r"></div>'+
 '<div class="pick"><div class="w"><h2></h2><p class="ds"></p><p class="how" style="font-size:14px"></p><div class="lvs">'+Object.keys(LVS).map(k=>'<button data-lv="'+k+'"><i>'+LVS[k].e+'</i>'+LVS[k].n+'<small>'+LVS[k].a+'</small></button>').join('')+'</div><p class="best" style="font-size:13px;margin-top:10px"></p></div></div>'+
 '<div class="end hide"><div class="w"><h2></h2><p></p><button class="g ag">Play again</button><button class="lvb">Levels</button><button class="bye">Done</button></div></div>';
document.body.appendChild(root);
const $a=s=>root.querySelector(s),cv=$a('canvas'),g=cv.getContext('2d');
const tn=(f,d,ty,v,w)=>{try{tone(f,d,ty,v,w);}catch(e){}};
const sp=t=>{try{if(A.d<3)say(t);}catch(e){}};
const R=(a,b)=>a+Math.random()*(b-a),RI=n=>(Math.random()*n)|0,CL=(v,a,b)=>Math.max(a,Math.min(b,v));
let bigT=0;function big(t,ms){const b=$a('.big');b.textContent=t;b.style.opacity=1;clearTimeout(bigT);bigT=setTimeout(()=>b.style.opacity=0,ms||1600);}
function hud(){$a('.sc').textContent='⭐ '+A.score;$a('.lf').textContent=A.lives>0?'❤️'.repeat(Math.min(5,A.lives)):'';$a('.lf').classList.toggle('hide',!(A.lives>0));}
function pts(n){A.score+=n;hud();}
function lose(){if(A.d===0){tn(300,.15,'triangle',.08);return false;}A.lives--;hud();tn(180,.3,'sawtooth',.08);if(A.lives<=0){end();return true;}return false;}
function end(msg){if(A.over)return;A.over=true;const key='ar-'+A.k+'-'+A.lv;let b=0;try{b=+localStorage.getItem(key)||0;}catch(e){}const nb=A.score>b;if(nb)try{localStorage.setItem(key,A.score);}catch(e){}
  const e=$a('.end');e.querySelector('h2').textContent=nb&&b?'🏆 New best!':'🎉 Great playing!';e.querySelector('p').textContent=(msg?msg+' · ':'')+'⭐ '+A.score+(b&&!nb?' · best '+b:'');
  const tok=A.tok;setTimeout(()=>{if(A.open&&A.tok===tok&&A.over)e.classList.remove('hide');},700);try{snd.fanfare();confetti();addStar(2);}catch(x){}sp('Great playing!');}
function rect(x,y,w,h,c,r){g.fillStyle=c;if(r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill();}else g.fillRect(x,y,w,h);}
function circ(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();}
function emo(e,x,y,s){g.font=s+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(e,x,y);}
function txt(t,x,y,s,c,al){g.font='800 '+s+'px sans-serif';g.fillStyle=c||'#fff';g.textAlign=al||'center';g.textBaseline='middle';g.fillText(t,x,y);}

/* ===================== 1. DUCKLING CROSSING ===================== */
const ducks={t:'🦆 Duckling Crossing',ds:'Mama Duck takes her ducklings across the busy street to the pond in the Public Garden.',how:'Move with the arrows or swipe. Wait for a gap in the traffic!',pad:'dpad',
  start(){const s=this;s.cols=9;s.rows=9;s.nest=[0,0,0,0,0];s.home=0;s.p={c:4,r:8,hop:0};s.lanes=[];const d=A.d;
    /* rows: 8 sidewalk (start), 7-5 road, 4 median, 3-1 road, 0 pond edge (nests) */
    const cars=['#e53935','#1e88e5','#fdd835','#43a047','#ffffff','#8e24aa','#fb8c00'];
    for(let r=1;r<8;r++){if(r===4)continue;const dir=r%2?1:-1,sp=(.6+r%3*.25)*(.45+d*.28),n=d===0?1:2+(d>1?1:0);const cs=[];for(let i=0;i<n;i++)cs.push({x:i*(s.cols/n)+R(0,1.5),len:r===2||r===6?2:1.2,c:cars[RI(7)],k:r===2||r===6?'bus':'car'});s.lanes[r]={dir,sp,cs};}
    s.cop=d===0;A.lives=d===0?0:d===1?5:3;hud();sp('Help Mama Duck get her ducklings to the pond! Wait for the cars, then go!');},
  geo(){const s=this,top=70,bot=A.H-(A.H>A.W?170:96),cs=Math.min(A.W/s.cols,(bot-top)/s.rows);return {cs,x0:(A.W-cs*s.cols)/2,y0:top+(bot-top-cs*s.rows)/2};},
  move(dc,dr){const s=this;if(A.over)return;s.p.c=CL(s.p.c+dc,0,s.cols-1);s.p.r=CL(s.p.r+dr,0,s.rows-1);s.p.hop=.15;tn(700+s.p.r*30,.05,'sine',.06);
    if(s.p.r===0){const slot=Math.round(s.p.c/(s.cols-1)*4);if(!s.nest[slot]){s.nest[slot]=1;s.home++;pts(100);big('🐥 Duckling '+s.home+' is home!');tn(988,.15,'sine',.1);tn(1318,.2,'sine',.1,.1);
        if(s.home>=5){pts(300);sp('All the ducklings are home in the pond!');s.nest=[0,0,0,0,0];s.home=0;s.lanes.forEach(l=>{if(l)l.sp*=1.15;});big('🎉 All home! Faster now!',2200);}
        else if(s.home===1)sp('One duckling is home! Go back for the next one.');}s.p={c:4,r:8,hop:0};}},
  key(k,dn){if(dn===false)return;if(k==='ArrowLeft')this.move(-1,0);else if(k==='ArrowRight')this.move(1,0);else if(k==='ArrowUp')this.move(0,-1);else if(k==='ArrowDown')this.move(0,1);},
  swipe(dx,dy){if(Math.abs(dx)>Math.abs(dy))this.move(dx>0?1:-1,0);else this.move(0,dy>0?1:-1);},tap(x,y){const G=this.geo(),px=G.x0+(this.p.c+.5)*G.cs,py=G.y0+(this.p.r+.5)*G.cs;const dx=x-px,dy=y-py;this.swipe(dx,dy);},
  upd(dt){const s=this;s.p.hop=Math.max(0,s.p.hop-dt);const stop=s.cop&&s.p.r>0&&s.p.r<8;
    s.lanes.forEach((l,r)=>{if(!l)return;l.cs.forEach(c=>{const near=stop&&Math.abs(r-s.p.r)<=1&&Math.abs(c.x+c.len/2-(s.p.c+.5))<2.4&&((c.x+c.len/2-(s.p.c+.5))*l.dir<0);if(!near)c.x+=l.dir*l.sp*dt*1.6;if(c.x>s.cols+1)c.x=-c.len-R(0,2);if(c.x<-c.len-1)c.x=s.cols+R(0,2);
      if(r===s.p.r&&s.p.c+.85>c.x&&s.p.c+.15<c.x+c.len){tn(500,.12,'square',.08);tn(400,.12,'square',.08,.12);big('📯 Honk! Back to the sidewalk');s.p={c:4,r:8,hop:0};lose();}});});},
  draw(){const s=this,G=this.geo(),cs=G.cs;g.fillStyle='#5f9a48';g.fillRect(0,0,A.W,A.H);
    for(let r=0;r<s.rows;r++){const y=G.y0+r*cs;const c=r===0?'#3f7fb0':r===8?'#b9b3a6':r===4?'#7aa84f':'#44484f';rect(G.x0,y,cs*s.cols,cs,c);if(r>0&&r<8&&r!==4&&r!==3&&r!==7)for(let x=0;x<s.cols;x+=1)rect(G.x0+x*cs+cs*.2,y+cs-2,cs*.6,3,'#e8d27a');}
    for(let i=0;i<5;i++){const x=G.x0+(i/4*(s.cols-1)+.5)*cs,y=G.y0+cs*.5;circ(x,y,cs*.38,'#8ab866');if(s.nest[i])emo('🐥',x,y,cs*.6);}
    emo('🌳',G.x0-cs*.2,G.y0+cs*4.5,cs*.9);emo('🌳',G.x0+cs*s.cols+cs*.2,G.y0+cs*4.5,cs*.9);
    s.lanes.forEach((l,r)=>{if(!l)return;l.cs.forEach(c=>{const x=G.x0+c.x*cs,y=G.y0+r*cs;rect(x+2,y+cs*.15,c.len*cs-4,cs*.7,c.k==='bus'?'#f5b800':c.c,cs*.15);rect(x+(l.dir>0?c.len*cs*.62:4),y+cs*.22,c.len*cs*.3,cs*.56,'#1d2a33aa',cs*.08);
      circ(x+(l.dir>0?c.len*cs-4:4),y+cs*.3,cs*.07,'#fff6c0');circ(x+(l.dir>0?c.len*cs-4:4),y+cs*.7,cs*.07,'#fff6c0');});});
    if(s.cop)emo('👮',G.x0+cs*s.cols+cs*.1,G.y0+cs*4.5,cs*.8);
    const px=G.x0+(s.p.c+.5)*cs,py=G.y0+(s.p.r+.5)*cs-s.p.hop*cs*1.5;emo('🦆',px,py,cs*.8);for(let i=0;i<5-s.home;i++)if(s.p.r===8)emo('🐥',G.x0+cs*(s.cols-1-i*.5),G.y0+cs*8.6,cs*.4);}};

/* ===================== 2. NORTH END CANNOLI MAZE ===================== */
const MAZE=['###############','#.....#.#.....#','#.##.....#.##.#','#o#..###...#.o#','#.#.#...#.#.#.#','#...#.#.#.#...#','###.#.....#.###','#.....###.....#','#.###.....###.#','#.....#.#.....#','#.##..#.#..##.#','#o.#.......#.o#','#.##.###.#.##.#','#.............#','###############'];
const maze={t:'🥐 North End Maze',ds:'Eat all the cannoli in the North End! The pigeons want them too. A pizza slice makes the pigeons fly away.',how:'Swipe or use the arrows to steer.',pad:'dpad',
  start(){const s=this;s.m=MAZE.map(r=>r.split(''));s.left=0;s.m.forEach(r=>r.forEach(c=>{if(c==='.'||c==='o')s.left++;}));s.p={x:7,y:13,dx:0,dy:0,nx:0,ny:0,mv:0};s.pow=0;const d=A.d;
    s.pg=[];const st=[[7,7],[6,7],[8,7],[7,5]];for(let i=0;i<[1,2,3,4][d];i++)s.pg.push({x:st[i][0],y:st[i][1],dx:0,dy:-1,mv:0,home:0});s.spd=4.2;s.pgs=[1.6,2.6,3.4,4][d];A.lives=d===0?0:3;hud();sp('Eat all the cannoli! Watch out for the pigeons.');},
  geo(){const top=70,bot=A.H-(A.H>A.W?170:20),cs=Math.min((A.W-20)/15,(bot-top)/15);return {cs,x0:(A.W-cs*15)/2,y0:top+(bot-top-cs*15)/2};},
  open(x,y){return this.m[y]&&this.m[y][x]!=='#';},
  key(k,dn){if(dn===false)return;const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(d){this.p.nx=d[0];this.p.ny=d[1];}},swipe(dx,dy){if(Math.abs(dx)>Math.abs(dy))this.key(dx>0?'ArrowRight':'ArrowLeft');else this.key(dy>0?'ArrowDown':'ArrowUp');},
  tap(x,y){const G=this.geo(),px=G.x0+(this.p.x+.5)*G.cs,py=G.y0+(this.p.y+.5)*G.cs;this.swipe(x-px,y-py);},
  step(o,sp,dt,ai){o.mv+=sp*dt;while(o.mv>=1){o.mv-=1;if(ai)ai(o);else{if(this.open(o.x+o.nx,o.y+o.ny)&&(o.nx||o.ny)){o.dx=o.nx;o.dy=o.ny;}}if(this.open(o.x+o.dx,o.y+o.dy)){o.x+=o.dx;o.y+=o.dy;}else if(!ai){o.dx=o.dy=0;}this.eat&&o===this.p&&this.eat();}},
  eat(){const s=this,c=s.m[s.p.y][s.p.x];if(c==='.'){s.m[s.p.y][s.p.x]=' ';s.left--;pts(10);tn(880+((A.t*20)|0)%2*110,.04,'square',.04);}else if(c==='o'){s.m[s.p.y][s.p.x]=' ';s.left--;pts(50);s.pow=[10,8,6,5][A.d];big('🍕 Pizza power! The pigeons fly away!');tn(523,.1,'sine',.1);tn(784,.2,'sine',.1,.1);}
    if(s.left<=0){pts(500);big('🎉 All the cannoli! New batch!',2200);sp('You ate all the cannoli! Here comes a new batch!');s.m=MAZE.map(r=>r.split(''));s.left=0;s.m.forEach(r=>r.forEach(c=>{if(c==='.'||c==='o')s.left++;}));s.pgs*=1.1;}},
  upd(dt){const s=this;s.pow=Math.max(0,s.pow-dt);s.step(s.p,s.spd,dt);
    s.pg.forEach(o=>{if(o.home>0){o.home-=dt;if(o.home<=0){o.x=7;o.y=7;}return;}
      s.step(o,s.pow>0?s.pgs*.6:s.pgs,dt,q=>{const opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>s.open(q.x+d[0],q.y+d[1])&&!(d[0]===-q.dx&&d[1]===-q.dy));const choose=opts.length?opts:[[-q.dx,-q.dy]];
        let best=choose[0],bd=s.pow>0?-1e9:1e9;for(const d of choose){const dd=Math.hypot(q.x+d[0]-s.p.x,q.y+d[1]-s.p.y)+(A.d===0?R(0,8):R(0,2));if(s.pow>0?dd>bd:dd<bd){bd=dd;best=d;}}q.dx=best[0];q.dy=best[1];});
      if(o.x===s.p.x&&o.y===s.p.y){if(s.pow>0){o.home=3;pts(200);big('🐦 Coo! Bye bye pigeon!');tn(1200,.08,'sine',.08);tn(1500,.1,'sine',.08,.08);}
        else{if(A.d===0){big('🐦 Coo! The pigeon wants a cannoli too!');s.p.x=7;s.p.y=13;}else{big('🐦 The pigeon got you!');s.p.x=7;s.p.y=13;s.p.dx=s.p.dy=0;if(lose())return;}}}});},
  draw(){const s=this,G=this.geo(),cs=G.cs;g.fillStyle='#2b1d16';g.fillRect(0,0,A.W,A.H);
    for(let y=0;y<15;y++)for(let x=0;x<15;x++){const c=s.m[y][x],px=G.x0+x*cs,py=G.y0+y*cs;if(c==='#'){rect(px,py,cs,cs,'#9a4a36');g.fillStyle='#7a3626';g.fillRect(px,py+cs*.48,cs,cs*.06);g.fillRect(px+cs*.48,py,cs*.06,cs*.48);}
      else{rect(px,py,cs,cs,'#8f8a80');if(c==='.'){rect(px+cs*.32,py+cs*.42,cs*.36,cs*.16,'#f3d9a4',cs*.08);circ(px+cs*.32,py+cs*.5,cs*.05,'#fff');circ(px+cs*.68,py+cs*.5,cs*.05,'#fff');}else if(c==='o')emo('🍕',px+cs/2,py+cs/2,cs*.8);}}
    s.pg.forEach(o=>{if(o.home>0)return;const px=G.x0+(o.x+.5)*cs,py=G.y0+(o.y+.5)*cs;if(s.pow>0){g.globalAlpha=.6+.4*Math.sin(A.t*12);}emo('🐦',px,py,cs*.8);g.globalAlpha=1;});
    const px=G.x0+(s.p.x+.5)*cs,py=G.y0+(s.p.y+.5)*cs;circ(px,py,cs*.42,'#ffd23f');emo('😋',px,py,cs*.75);}};

/* ===================== 3. CONTAINER STACKER ===================== */
const PIECES=[[[1,1],[1,1]],[[1,1,1,1]],[[1,1,1],[0,1,0]],[[1,1,0],[0,1,1]],[[0,1,1],[1,1,0]],[[1,1,1],[1,0,0]],[[1,1,1],[0,0,1]]],EASY=[[[1,1]],[[1,1],[1,1]],[[1]],[[1,1,1]]];
const CCOL=['#d63a2f','#1e88e5','#2e7d32','#f2c230','#8e24aa','#fb8c00','#00897b'];
const stack={t:'📦 Container Stacker',ds:'Load the cargo ship! Stack the shipping containers. Fill a whole row and it gets lifted away by the crane.',how:'◀ ▶ move · ↻ turn · ⬇ drop. Or swipe.',pad:'stack',
  start(){const s=this;s.w=10;s.h=16;s.b=[];for(let y=0;y<s.h;y++)s.b.push(new Array(s.w).fill(0));s.rows=0;s.fall=[1.1,.8,.55,.42][A.d];s.ft=0;s.next=s.rnd();s.spawn();A.lives=0;hud();sp('Stack the containers on the ship! Fill a row to send it away.');},
  rnd(){const set=A.d===0?EASY:A.d===1?EASY.concat(PIECES.slice(0,3)):PIECES;return {s:set[RI(set.length)].map(r=>r.slice()),c:1+RI(7)};},
  spawn(){const s=this,p=s.next;s.next=s.rnd();s.p={s:p.s,c:p.c,x:((s.w-p.s[0].length)/2)|0,y:0};if(s.hit(s.p.s,s.p.x,s.p.y)){if(A.d===0){s.b=s.b.map(()=>new Array(s.w).fill(0));big('🚢 New ship!');}else end('The ship is full');}},
  hit(sh,x,y){for(let r=0;r<sh.length;r++)for(let c=0;c<sh[r].length;c++)if(sh[r][c]){const X=x+c,Y=y+r;if(X<0||X>=this.w||Y>=this.h||(Y>=0&&this.b[Y][X]))return true;}return false;},
  rot(){const s=this,sh=s.p.s,n=sh[0].map((_,c)=>sh.map(r=>r[c]).reverse());for(const k of[0,-1,1,-2,2])if(!s.hit(n,s.p.x+k,s.p.y)){s.p.s=n;s.p.x+=k;tn(600,.04,'square',.05);return;}},
  mv(dx){if(!this.hit(this.p.s,this.p.x+dx,this.p.y)){this.p.x+=dx;tn(400,.03,'square',.04);}},
  drop(){const s=this;while(!s.hit(s.p.s,s.p.x,s.p.y+1))s.p.y++;s.lock();},
  lock(){const s=this;s.p.s.forEach((r,ry)=>r.forEach((v,rx)=>{if(v&&s.p.y+ry>=0)s.b[s.p.y+ry][s.p.x+rx]=s.p.c;}));tn(160,.1,'triangle',.12);
    let n=0;for(let y=s.h-1;y>=0;y--){if(s.b[y].every(v=>v)){s.b.splice(y,1);s.b.unshift(new Array(s.w).fill(0));n++;y++;}}
    if(n){s.rows+=n;pts([0,100,300,500,800][n]);big(n>1?'🏗️ '+n+' rows lifted away!':'🏗️ A row lifted away!');tn(392,.15,'sine',.1);tn(523,.25,'sine',.1,.12);if(s.rows%10===0&&A.d>1)s.fall*=.85;}s.spawn();},
  key(k,dn){if(!dn)return;if(k==='ArrowLeft')this.mv(-1);else if(k==='ArrowRight')this.mv(1);else if(k==='ArrowUp')this.rot();else if(k==='ArrowDown'||k===' ')this.drop();},
  swipe(dx,dy){if(Math.abs(dx)>Math.abs(dy))this.mv(dx>0?1:-1);else if(dy>0)this.drop();else this.rot();},tap(){this.rot();},
  upd(dt){const s=this;s.ft+=dt;if(s.ft>=s.fall){s.ft=0;if(!s.hit(s.p.s,s.p.x,s.p.y+1))s.p.y++;else s.lock();}},
  draw(){const s=this,top=70,bot=A.H-(A.H>A.W?120:20),cs=Math.min((A.W-36)/(s.w+3.6),(A.W*.62)/s.w,(bot-top)/(s.h+1.5)),x0=(A.W-cs*(s.w+3.6))/2+cs*.4,y0=top;
    const sky=g.createLinearGradient(0,0,0,A.H);sky.addColorStop(0,'#5d93d6');sky.addColorStop(1,'#bcd8ee');g.fillStyle=sky;g.fillRect(0,0,A.W,A.H);
    rect(x0-cs*.45,top,Math.max(4,cs*.18),cs*s.h,'#f2c230');rect(x0-cs*.45,top-10,cs*s.w+cs*.6,10,'#f2c230');/* the crane */
    rect(x0,y0,cs*s.w,cs*s.h,'#ffffff22');const blk=(x,y,c)=>{const px=x0+x*cs,py=y0+y*cs;rect(px+1,py+1,cs-2,cs-2,CCOL[c-1],2);g.fillStyle='#0003';for(let i=1;i<4;i++)g.fillRect(px+i*cs/4,py+3,1.5,cs-6);};
    s.b.forEach((r,y)=>r.forEach((v,x)=>{if(v)blk(x,y,v);}));let gy=s.p.y;while(!s.hit(s.p.s,s.p.x,gy+1))gy++;g.globalAlpha=.25;s.p.s.forEach((r,ry)=>r.forEach((v,rx)=>{if(v)blk(s.p.x+rx,gy+ry,s.p.c);}));g.globalAlpha=1;
    s.p.s.forEach((r,ry)=>r.forEach((v,rx)=>{if(v)blk(s.p.x+rx,s.p.y+ry,s.p.c);}));
    /* the ship's hull under the stack, and the sea */rect(x0-cs,y0+cs*s.h,cs*(s.w+2),cs*1.1,'#1f3a5a');rect(x0-cs,y0+cs*s.h,cs*(s.w+2),cs*.25,'#c62828');g.fillStyle='#2b6a96';g.fillRect(0,y0+cs*(s.h+1.1),A.W,A.H);
    /* the next container, in its own box beside the ship so it always fits on a phone */const nx=x0+cs*s.w+cs*.5,nw=cs*2.9,q=cs*.62,ns=s.next.s,pw=ns[0].length*q,ph=ns.length*q;rect(nx,top,nw,cs*3.6,'#ffffffcc',10);txt('Next',nx+nw/2,top+cs*.55,Math.max(12,Math.min(18,cs*.55)),'#1b2550');ns.forEach((r,ry)=>r.forEach((v,rx)=>{if(v)rect(nx+(nw-pw)/2+rx*q,top+cs*.95+(cs*2.5-ph)/2+ry*q,q-2,q-2,CCOL[s.next.c-1],2);}));}};

/* ===================== 4. PAPER ROUTE ===================== */
const paper={t:'📰 Paper Route',ds:'Ride your bike down the street in Cambridge and toss the newspaper onto the porches with a blue flag.',how:'Steer ◀ ▶. Tap a side (or 📰 ⬅ / 📰 ➡) to throw left or right.',pad:'paper',
  start(){const s=this;s.y=0;s.x=.5;s.v=[70,95,120,150][A.d];s.items=[];s.papers=[];s.next=0;s.miss=0;s.hit=0;s.hz=0;A.lives=A.d===0?0:3;hud();sp('Toss the newspaper onto the porches with the blue flags!');},
  throwP(side){this.papers.push({x:this.x,y:this.y,side,t:0});tn(500,.08,'triangle',.06);},
  key(k,dn){if(k==='ArrowLeft')A.keys.l=dn;else if(k==='ArrowRight')A.keys.r=dn;else if(dn&&(k==='a'||k==='z'))this.throwP(-1);else if(dn&&(k==='d'||k==='x'||k===' '))this.throwP(1);},
  tap(x){this.throwP(x<A.W/2?-1:1);},swipe(dx){this.throwP(dx>0?1:-1);},
  upd(dt){const s=this;s.y+=s.v*dt;if(A.d===0){const want=.5;s.x+=(want-s.x)*dt;}else s.x=CL(s.x+((A.keys.r?1:0)-(A.keys.l?1:0))*.7*dt,.28,.72);
    while(s.next<s.y+900){s.next+=110;[-1,1].forEach(side=>s.items.push({k:'house',side,y:s.next,sub:Math.random()<.55,got:0,c:['#c94f3a','#3f8aa0','#e0a030','#8a6ad0','#6f9a4f'][RI(5)]}));
      if(A.d>0&&Math.random()<.18*A.d)s.items.push({k:['cone','dog','puddle'][RI(3)],y:s.next+55,x:R(.32,.68),got:0});}
    s.papers.forEach(p=>{p.t+=dt;p.x+=p.side*1.1*dt;});s.papers=s.papers.filter(p=>{if(p.t>.4){const h=s.items.find(i=>i.k==='house'&&i.side===p.side&&Math.abs(i.y-p.y-40)<60&&!i.got);if(h){h.got=1;if(h.sub){pts(50);s.hit++;tn(784,.1,'sine',.1);}else{pts(5);}}return false;}return true;});
    s.items.forEach(i=>{if(i.k==='house'&&i.sub&&!i.got&&i.y<s.y-60){i.got=2;s.miss++;}if(i.k!=='house'&&!i.got&&Math.abs(i.y-s.y)<16&&Math.abs(i.x-s.x)<.07){i.got=1;big(i.k==='dog'?'🐕 Woof! Slow down':'🚧 Bump!');if(i.k==='dog')tn(300,.1,'square',.06);lose();}});
    s.items=s.items.filter(i=>i.y>s.y-200);if(A.d>1)s.v+=dt*1.2;if(s.y>(A.d===0?4000:8000)&&!A.over)end('Route done! '+s.hit+' papers delivered');},
  draw(){const s=this,W=A.W,H=A.H,sy=y=>H*.78-(y-s.y)*.8,road=[W*.3,W*.7];g.fillStyle='#6f9a4f';g.fillRect(0,0,W,H);rect(road[0],0,road[1]-road[0],H,'#55595f');
    rect(road[0]-18,0,18,H,'#b9b3a6');rect(road[1],0,18,H,'#b9b3a6');for(let y=-(s.y*.8)%60;y<H;y+=60)rect(W/2-3,y,6,30,'#e8d27a');
    s.items.forEach(i=>{const y=sy(i.y);if(y<-100||y>H+100)return;if(i.k==='house'){const x=i.side<0?0:road[1]+22,w=road[0]-22;rect(i.side<0?x+4:x,y-46,w-4,70,i.c,4);g.fillStyle='#3a3230';g.beginPath();g.moveTo(i.side<0?x:x-4,y-46);g.lineTo((i.side<0?x:x)+w/2,y-74);g.lineTo((i.side<0?x:x)+w+(i.side<0?0:4),y-46);g.fill();
        const px=i.side<0?road[0]-30:road[1]+30;rect(px-12,y-6,24,16,'#d9cbb0');if(i.sub){rect(px+(i.side<0?-14:10),y-36,3,30,'#666');rect(px+(i.side<0?-14:13),y-36,14,9,'#1e88e5');}if(i.got===1&&i.sub)emo('📰',px,y,18);if(i.got===2)emo('😕',px,y-20,16);}
      else emo(i.k==='cone'?'🚧':i.k==='dog'?'🐕':'💧',W*i.x,y,26);});
    s.papers.forEach(p=>emo('📰',W*p.x,sy(p.y)-p.t*50,18));emo('🚲',W*s.x,H*.78,40);emo('👧',W*s.x,H*.78-26,26);
    txt('📰 '+s.hit+(s.miss?'  missed '+s.miss:''),W-14,90,16,'#fff','right');}};

/* ===================== 5. ACORN TIME (kind whack-a-mole) ===================== */
const chip={t:'🐿️ Acorn Time',ds:'Chipmunks at the Arnold Arboretum are hungry! When one pops up, tap it to give it an acorn. Not the skunk!',how:'Tap the chipmunks quickly.',pad:'none',
  start(){const s=this;s.holes=[];const n=A.d<2?6:9;for(let i=0;i<n;i++)s.holes.push({who:null,t:0,up:0});s.time=A.d===0?40:45;s.spawnT=0;s.fed=0;A.lives=0;hud();sp('Tap the chipmunks to give them acorns!');},
  geo(i){const n=this.holes.length,cols=3,rows=n/cols,top=110,bot=A.H-40,cw=A.W/cols,rh=(bot-top)/rows;return {x:cw*(i%cols+.5),y:top+rh*((i/cols|0)+.6),r:Math.min(cw,rh)*.32};},
  tap(x,y){const s=this;s.holes.forEach((h,i)=>{if(!h.who||h.done)return;const q=s.geo(i);if(Math.hypot(x-q.x,y-q.y)<q.r*1.4){h.done=1;h.t=Math.min(h.t,.35);if(h.who==='skunk'){big('🦨 Pee-yew! Not the skunk!');tn(200,.3,'sawtooth',.06);pts(-20);}else{s.fed++;pts(h.who==='gold'?50:10);emo('🌰',q.x,q.y,q.r);tn(880,.06,'sine',.08);tn(1175,.08,'sine',.08,.05);}}});},
  key(){},swipe(){},
  upd(dt){const s=this;s.time-=dt;$a('.tt').textContent='⏱ '+Math.max(0,Math.ceil(s.time));if(s.time<=0){end(s.fed+' chipmunks fed');return;}
    s.spawnT-=dt;if(s.spawnT<=0){s.spawnT=[1.3,1,.7,.5][A.d];const free=s.holes.filter(h=>!h.who);if(free.length){const h=free[RI(free.length)];h.who=A.d>0&&Math.random()<.15?'skunk':Math.random()<.08?'gold':'chip';h.t=[2.6,2,1.4,1.05][A.d];h.up=0;h.done=0;}}
    s.holes.forEach(h=>{if(!h.who)return;h.t-=dt;h.up=Math.min(1,h.up+dt*6);if(h.t<=0)h.who=null;});},
  draw(){const s=this;const sky=g.createLinearGradient(0,0,0,A.H);sky.addColorStop(0,'#9fd0f2');sky.addColorStop(.35,'#d9efd0');sky.addColorStop(.36,'#6f9a4f');sky.addColorStop(1,'#4f7f3a');g.fillStyle=sky;g.fillRect(0,0,A.W,A.H);
    for(let i=0;i<5;i++)emo('🌳',A.W*(.1+i*.2),A.H*.3,60);
    s.holes.forEach((h,i)=>{const q=s.geo(i);g.fillStyle='#3a2a1a';g.beginPath();g.ellipse(q.x,q.y,q.r,q.r*.4,0,0,7);g.fill();
      if(h.who){const k=Math.min(h.up,Math.max(0,h.t*4));g.save();g.beginPath();g.rect(q.x-q.r*1.2,q.y-q.r*2.4,q.r*2.4,q.r*2.4);g.clip();emo(h.who==='skunk'?'🦨':'🐿️',q.x,q.y-q.r*.9*k+q.r*.4,q.r*1.4);if(h.who==='gold')emo('✨',q.x+q.r*.6,q.y-q.r,q.r*.6);g.restore();if(h.done&&h.who!=='skunk')emo('🌰',q.x+q.r*.5,q.y-q.r*1.1,q.r*.6);}
      g.fillStyle='#5a4028';g.beginPath();g.ellipse(q.x,q.y+q.r*.12,q.r*1.1,q.r*.32,0,0,Math.PI);g.fill();});}};

/* ===================== 6. SEAGULL FLAP ===================== */
const gull={t:'🐦 Seagull Flap',ds:'Fly the seagull along Revere Beach! Flap between the lifeguard chairs and catch fish.',how:'Tap anywhere (or space) to flap.',pad:'none',
  start(){const s=this;s.y=A.H*.4;s.v=0;s.x=A.W*.28;s.pipes=[];s.pt=1;s.sp=[110,150,180,210][A.d];s.gap=[260,210,170,150][A.d]*Math.min(1,A.H/700);A.lives=A.d===0?0:A.d===1?5:3;hud();s.bump=0;s.started=false;big('👆 Tap to flap!',2000);sp('Tap to flap your wings!');},
  flap(){this.v=-[300,330,350,360][A.d]*Math.min(1.2,A.H/700);this.started=true;tn(700,.06,'sine',.05);},tap(){this.flap();},key(k,dn){if(dn&&(k===' '||k==='ArrowUp'))this.flap();},swipe(){this.flap();},
  upd(dt){const s=this;if(!s.started){s.y=A.H*.4+Math.sin(A.t*3)*10;return;}s.v+=[700,850,950,1000][A.d]*Math.min(1.2,A.H/700)*dt;s.y+=s.v*dt;s.bump=Math.max(0,s.bump-dt);
    const floor=A.H*.86;if(s.y>floor-14){s.y=floor-14;s.v=-260;if(!s.bump){s.bump=1;if(A.d>0)lose();}}if(s.y<80){s.y=80;s.v=0;}
    s.pt-=dt;if(s.pt<=0){s.pt=[2.6,2.1,1.7,1.4][A.d];const gy=R(130+s.gap/2,floor-60-s.gap/2);s.pipes.push({x:A.W+40,gy,fish:Math.random()<.7,passed:0,hit:0});}
    s.pipes.forEach(p=>{p.x-=s.sp*dt;if(!p.passed&&p.x<s.x-30){p.passed=1;pts(10);}if(p.fish&&Math.abs(p.x-s.x)<24&&Math.abs(p.gy-s.y)<26){p.fish=0;pts(20);tn(988,.08,'sine',.08);}
      if(!p.hit&&Math.abs(p.x-s.x)<30&&Math.abs(s.y-p.gy)>s.gap/2-12){p.hit=1;s.bump=.8;s.v=s.y<p.gy?160:-200;tn(250,.15,'triangle',.08);if(A.d===0)big('Bonk! Keep flying!');else lose();}});s.pipes=s.pipes.filter(p=>p.x>-60);},
  draw(){const s=this,W=A.W,H=A.H,floor=H*.86;const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#62a8e5');sky.addColorStop(.7,'#cfe9f7');g.fillStyle=sky;g.fillRect(0,0,W,H);
    g.fillStyle='#3f7fb0';g.fillRect(0,floor-50,W,50);g.fillStyle='#e9d39a';g.fillRect(0,floor,W,H-floor);emo('☀️',W*.85,110,50);
    s.pipes.forEach(p=>{const top=p.gy-s.gap/2,bot=p.gy+s.gap/2;rect(p.x-22,80,44,top-80,'#ffffff');rect(p.x-26,top-14,52,14,'#d63a2f');rect(p.x-22,bot,44,floor-bot,'#ffffff');rect(p.x-26,bot,52,14,'#d63a2f');
      g.fillStyle='#c4b49a';for(let y=bot+20;y<floor;y+=18)g.fillRect(p.x-22,y,44,3);if(p.fish)emo('🐟',p.x,p.gy,26);});
    g.save();g.translate(s.x,s.y);g.rotate(CL(s.v/700,-.5,.8));emo('🕊️',0,0,44);g.restore();}};

/* ===================== 7. TRAIN PINBALL ===================== */
const pin={t:'🎰 Train Pinball',ds:'South Station pinball! Keep the ball bouncing with the flippers. Light up T-R-A-I-N!',how:'Tap the left or right half (or ← →) for the flippers.',pad:'pin',
  start(){const s=this;s.balls=[3,3,3,3][A.d];s.lit=[0,0,0,0,0];s.reset();A.lives=0;hud();sp('Keep the ball bouncing with the flippers!');},
  reset(){const s=this;s.b={x:.92,y:.85,vx:0,vy:-1.9-R(0,.3),r:.022};s.fl=[0,0];s.save=A.d===0?999:A.d===1?8:0;},
  geo(){const h=A.H-(A.H>A.W?150:30)-70,w=Math.min(A.W-20,h*.62);return {x0:(A.W-w)/2,y0:70,w,h};},
  key(k,dn){if(k==='ArrowLeft')A.keys.l=dn;else if(k==='ArrowRight')A.keys.r=dn;},tap(){},swipe(){},
  down(x){if(x<A.W/2)A.keys.l=1;else A.keys.r=1;},up(){A.keys.l=A.keys.r=0;},
  upd(dt){const s=this,b=s.b,G=s.geo(),asp=G.h/G.w;s.save=Math.max(0,s.save-dt);const n=4;
    for(let k=0;k<n;k++){const h=dt/n;b.vy+=1.15*h;b.x+=b.vx*h;b.y+=b.vy*h/asp;
      if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)*.9;}if(b.x>1-b.r){b.x=1-b.r;b.vx=-Math.abs(b.vx)*.9;}if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy)*.9;}
      /* the launch lane wall */if(b.x>.86&&b.y>.25&&b.x<.88){b.vx=-Math.abs(b.vx);}
      /* bumpers */[[.3,.3],[.62,.28],[.46,.45],[.22,.58],[.72,.56]].forEach((q,i)=>{const dx=b.x-q[0],dy=(b.y-q[1])*asp*.62,d=Math.hypot(dx,dy);if(d<b.r+.055){const nx=dx/d,ny=dy/d;const sp=Math.max(1.6,Math.hypot(b.vx,b.vy));b.vx=nx*sp*1.05;b.vy=ny*sp*1.05;b.x=q[0]+nx*(b.r+.056);pts(25);tn(500+i*120,.06,'square',.06);s.flash=[i,.2];}});
      /* TRAIN rollovers at the top */for(let i=0;i<5;i++){const lx=.18+i*.13;if(Math.abs(b.x-lx)<.03&&b.y<.12&&!s.lit[i]){s.lit[i]=1;pts(50);tn(900+i*80,.08,'sine',.08);if(s.lit.every(v=>v)){pts(500);s.lit=[0,0,0,0,0];big('🚂 T-R-A-I-N! All aboard! +500',2000);tn(523,.2,'sine',.1);tn(784,.3,'sine',.1,.15);}}}
      /* flippers: pivots near the bottom, they swing up when held */[0,1].forEach(f=>{const on=f?A.keys.r:A.keys.l;s.fl[f]+=((on?1:0)-s.fl[f])*Math.min(1,h*30);const px=f?.66:.26,py=.9,len=.2,ang=(f?Math.PI:0)+(f?-1:1)*(.45-s.fl[f]*.95);
        const ex=px+Math.cos(ang)*len,ey=py+Math.sin(ang)*len/asp*.62;const vx=ex-px,vy=(ey-py),L2=vx*vx+vy*vy;let t=((b.x-px)*vx+(b.y-py)*vy)/L2;t=CL(t,0,1);const cx=px+vx*t,cy=py+vy*t,dx=b.x-cx,dy=(b.y-cy)*asp,d=Math.hypot(dx,dy);
        if(d<b.r+.012){const nx=dx/d,ny=dy/d;b.x=cx+nx*(b.r+.013);b.y=cy+ny*(b.r+.013)/asp;const kick=on&&s.fl[f]<.98?2.4*t+.6:0;const vn=b.vx*nx+b.vy*ny;b.vx-=1.7*vn*nx;b.vy-=1.7*vn*ny;b.vy-=kick;b.vx+=(f?-1:1)*kick*.25;}});
      if(b.y>1.05){if(s.save>0){b.y=.6;b.vy=-2.2;b.vx=R(-.3,.3);big('🛟 Ball saved!');}else{s.balls--;tn(200,.3,'triangle',.1);if(s.balls<=0){end();return;}big('Ball '+(4-s.balls)+'!');s.reset();}}}
    if(s.flash){s.flash[1]-=dt;if(s.flash[1]<=0)s.flash=null;}$a('.tt').textContent='⚪ '+s.balls;},
  draw(){const s=this,G=s.geo(),X=x=>G.x0+x*G.w,Y=y=>G.y0+y*G.h;g.fillStyle='#0b1430';g.fillRect(0,0,A.W,A.H);
    const bg=g.createLinearGradient(0,G.y0,0,G.y0+G.h);bg.addColorStop(0,'#1b2a5a');bg.addColorStop(1,'#3a1d4a');rect(G.x0,G.y0,G.w,G.h,bg,20);g.strokeStyle='#c9ced6';g.lineWidth=4;g.strokeRect(G.x0,G.y0,G.w,G.h);
    rect(X(.86),Y(.25),3,G.h*.75,'#c9ced6');txt('SOUTH STATION',X(.45),Y(.2),Math.max(12,G.w*.05),'#ffd23f');
    'TRAIN'.split('').forEach((c,i)=>{circ(X(.18+i*.13),Y(.07),G.w*.035,s.lit[i]?'#ffd23f':'#ffffff22');txt(c,X(.18+i*.13),Y(.07),G.w*.04,s.lit[i]?'#1b2550':'#fff');});
    [[.3,.3],[.62,.28],[.46,.45],[.22,.58],[.72,.56]].forEach((q,i)=>{const fl=s.flash&&s.flash[0]===i;circ(X(q[0]),Y(q[1]),G.w*.055+(fl?3:0),fl?'#fff59d':['#e53935','#1e88e5','#43a047','#fb8c00','#8e24aa'][i]);circ(X(q[0]),Y(q[1]),G.w*.03,'#ffffffaa');emo('🚉',X(q[0]),Y(q[1]),G.w*.04);});
    [0,1].forEach(f=>{const px=f?.66:.26,py=.9,len=.2,ang=(f?Math.PI:0)+(f?-1:1)*(.45-s.fl[f]*.95),asp=G.h/G.w;g.strokeStyle='#ffd23f';g.lineWidth=G.w*.03;g.lineCap='round';g.beginPath();g.moveTo(X(px),Y(py));g.lineTo(X(px+Math.cos(ang)*len),Y(py+Math.sin(ang)*len/asp*.62));g.stroke();});
    if(s.save>0&&A.d<2){g.strokeStyle='#35c46a';g.lineWidth=3;g.beginPath();g.moveTo(X(.3),Y(1.0));g.lineTo(X(.62),Y(1.0));g.stroke();}
    circ(X(s.b.x),Y(s.b.y),G.w*s.b.r,'#e3e7ec');circ(X(s.b.x)-G.w*s.b.r*.3,Y(s.b.y)-G.w*s.b.r*.3,G.w*s.b.r*.35,'#fff');}};

/* ===================== 8. MOON LANDER ===================== */
const lander={t:'🌙 Moon Lander',ds:'Land the Moon Lander gently on a flat pad. Fire the engine to slow down. Watch your fuel!',how:'Hold 🔥 to fire. ◀ ▶ to tip. (Arrow keys / space.)',pad:'lander',
  start(){const s=this;s.lvl=1;s.newLand();A.lives=A.d===0?0:3;hud();sp('Land the Moon Lander gently on a flat pad!');},
  newLand(){const s=this,W=A.W,H=A.H,n=40;s.gr=[];let y=H*.8;const padW=[.22,.16,.11,.08][A.d]*W;s.pads=[];const pc=[.25,.7][RI(2)]*W;
    for(let i=0;i<=n;i++){const x=i/n*W;if(Math.abs(x-pc)<padW/2){s.gr.push([x,s.padY||y]);continue;}y=CL(y+R(-1,1)*H*.06,H*.6,H*.92);s.gr.push([x,y]);if(Math.abs(x+W/n-pc)<padW/2)s.padY=y;}
    s.gr=s.gr.map(p=>Math.abs(p[0]-pc)<padW/2?[p[0],s.padY]:p);s.pad={x0:pc-padW/2,x1:pc+padW/2,y:s.padY};s.p={x:W*(pc<W/2?.8:.2),y:90,vx:(pc<W/2?-1:1)*[10,20,35,45][A.d],vy:0,a:0,fuel:[999,300,200,140][A.d],fire:0,done:0};},
  key(k,dn){if(k==='ArrowLeft')A.keys.l=dn;else if(k==='ArrowRight')A.keys.r=dn;else if(k===' '||k==='ArrowUp')A.keys.f=dn;},tap(){},swipe(){},
  gy(x){const G=this.gr;for(let i=1;i<G.length;i++)if(G[i][0]>=x){const a=G[i-1],b=G[i],t=(x-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t;}return A.H;},
  upd(dt){const s=this,p=s.p;if(p.done){p.done-=dt;if(p.done<=0)s.newLand();return;}const grav=[18,26,32,36][A.d];
    if(A.d===0){p.a*=Math.exp(-dt*3);}p.a=CL(p.a+((A.keys.r?1:0)-(A.keys.l?1:0))*1.6*dt,-1.2,1.2);p.fire=A.keys.f&&p.fuel>0;
    if(p.fire){p.vx+=Math.sin(p.a)*60*dt;p.vy-=Math.cos(p.a)*60*dt;p.fuel-=dt*(A.d===0?0:20);if(((A.t*30)|0)%3===0)tn(90,.05,'sawtooth',.03);}p.vy+=grav*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.x<0||p.x>A.W)p.vx*=-1;const gy=s.gy(p.x);
    if(p.y+16>=gy){const onPad=p.x>s.pad.x0&&p.x<s.pad.x1,soft=p.vy<[60,45,32,24][A.d]&&Math.abs(p.vx)<[40,30,22,16][A.d]&&Math.abs(p.a)<.35;
      if(onPad&&soft){p.y=gy-16;pts(100+Math.round(p.fuel<900?p.fuel:100));big('🌕 The Eagle has landed! Perfect!',2200);tn(523,.15,'sine',.1);tn(784,.3,'sine',.1,.15);sp('Gentle landing! Great flying!');p.done=2.2;s.lvl++;}
      else{p.y=gy-16;big(onPad?'💥 Bump! Too fast. Try again':'🪨 Bumpy rocks! Try a flat pad',2000);tn(150,.3,'sawtooth',.08);p.done=2;if(A.d>0)lose();}}},
  draw(){const s=this,p=s.p;g.fillStyle='#03040c';g.fillRect(0,0,A.W,A.H);for(let i=0;i<80;i++){g.fillStyle='#fff'+(i%3?'8':'f');g.fillRect((i*137)%A.W,(i*71)%(A.H*.6),1.5,1.5);}
    circ(A.W*.85,120,40,'#3b7dd8');circ(A.W*.85-10,110,14,'#43a047');
    g.fillStyle='#9a9a9a';g.beginPath();g.moveTo(0,A.H);s.gr.forEach(q=>g.lineTo(q[0],q[1]));g.lineTo(A.W,A.H);g.fill();rect(s.pad.x0,s.pad.y-3,s.pad.x1-s.pad.x0,5,'#ffd23f');txt('LAND HERE',(s.pad.x0+s.pad.x1)/2,s.pad.y+16,12,'#ffd23f');
    g.save();g.translate(p.x,p.y);g.rotate(p.a);if(p.fire){g.fillStyle='#ffb300';g.beginPath();g.moveTo(-6,10);g.lineTo(0,26+Math.random()*10);g.lineTo(6,10);g.fill();}
    rect(-12,-14,24,18,'#d9d9d9',3);rect(-9,-22,18,10,'#ffd23f',3);circ(0,-17,3,'#4fc3f7');g.strokeStyle='#bbb';g.lineWidth=2;g.beginPath();g.moveTo(-10,4);g.lineTo(-16,16);g.moveTo(10,4);g.lineTo(16,16);g.stroke();g.restore();
    const sp2=Math.round(Math.hypot(p.vx,p.vy));txt('Speed '+sp2+'  ·  Fuel '+(p.fuel>900?'∞':Math.max(0,Math.round(p.fuel))),A.W/2,92,15,sp2<[60,45,32,24][A.d]?'#7CFC00':'#ff8a80');}};

/* ===================== 9. TRAIN SNAKE ===================== */
const snake={t:'🐍 Train Snake',ds:'Drive the little engine around the model train table. Pick up passengers and your train grows longer!',how:'Swipe or use the arrows to turn.',pad:'dpad',
  start(){const s=this;s.n=A.H>A.W?14:18;s.m=A.H>A.W?Math.round(14*A.H/A.W*.75):12;s.body=[[5,5],[4,5],[3,5]];s.dir=[1,0];s.nd=[1,0];s.mt=0;s.sp=[4,6,8,10][A.d];s.food=s.place();A.lives=0;hud();sp('Pick up the passengers! Your train will grow longer.');},
  place(){const s=this;for(;;){const p=[RI(s.n),RI(s.m)];if(!s.body.some(b=>b[0]===p[0]&&b[1]===p[1]))return {p,e:['🧍','🧒','👵','🧑‍🦱','👩‍🦰'][RI(5)]};}},
  key(k,dn){if(dn===false)return;const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(d&&!(d[0]===-this.dir[0]&&d[1]===-this.dir[1]))this.nd=d;},swipe(dx,dy){if(Math.abs(dx)>Math.abs(dy))this.key(dx>0?'ArrowRight':'ArrowLeft');else this.key(dy>0?'ArrowDown':'ArrowUp');},
  geo(){const top=70,bot=A.H-(A.H>A.W?170:20),cs=Math.min((A.W-16)/this.n,(bot-top)/this.m);return {cs,x0:(A.W-cs*this.n)/2,y0:top+(bot-top-cs*this.m)/2};},
  tap(x,y){const G=this.geo(),h=this.body[0];this.swipe(x-(G.x0+(h[0]+.5)*G.cs),y-(G.y0+(h[1]+.5)*G.cs));},
  upd(dt){const s=this;s.mt+=dt*s.sp;while(s.mt>=1){s.mt-=1;s.dir=s.nd;let h=[s.body[0][0]+s.dir[0],s.body[0][1]+s.dir[1]];
      if(h[0]<0||h[0]>=s.n||h[1]<0||h[1]>=s.m){if(A.d<2){h=[(h[0]+s.n)%s.n,(h[1]+s.m)%s.m];}else{end('Off the table!');return;}}
      if(s.body.some(b=>b[0]===h[0]&&b[1]===h[1])&&A.d>0){if(A.d===1){big('🚂 Toot! Careful of your train');s.body=s.body.slice(0,Math.max(3,(s.body.length/2)|0));}else{end('The train bumped itself');return;}}
      s.body.unshift(h);if(h[0]===s.food.p[0]&&h[1]===s.food.p[1]){pts(10*(A.d+1));tn(784,.08,'sine',.08);tn(1046,.1,'sine',.08,.06);if(s.body.length%5===0)sp('Choo choo! Your train is getting long!');s.food=s.place();if(A.d>1)s.sp+=.15;}else s.body.pop();}},
  draw(){const s=this,G=s.geo(),cs=G.cs;g.fillStyle='#3a2a1a';g.fillRect(0,0,A.W,A.H);rect(G.x0-6,G.y0-6,cs*s.n+12,cs*s.m+12,'#6b4a2a',10);rect(G.x0,G.y0,cs*s.n,cs*s.m,'#6f9a4f',6);
    for(let i=0;i<12;i++)emo('🌲',G.x0+((i*97)%s.n+.5)*cs,G.y0+((i*53)%s.m+.5)*cs,cs*.6);
    emo(s.food.e,G.x0+(s.food.p[0]+.5)*cs,G.y0+(s.food.p[1]+.5)*cs,cs*.9);circ(G.x0+(s.food.p[0]+.5)*cs,G.y0+(s.food.p[1]+.9)*cs,cs*.15,'#ffd23f55');
    s.body.forEach((b,i)=>{const x=G.x0+b[0]*cs,y=G.y0+b[1]*cs;if(i===0){rect(x+2,y+2,cs-4,cs-4,'#c62828',cs*.2);circ(x+cs/2+s.dir[0]*cs*.25,y+cs/2+s.dir[1]*cs*.25,cs*.15,'#fff6c0');circ(x+cs/2,y+cs/2,cs*.12,'#222');}
      else{rect(x+3,y+3,cs-6,cs-6,['#1e88e5','#43a047','#fdd835','#8e24aa'][i%4],cs*.15);rect(x+cs*.25,y+cs*.3,cs*.5,cs*.25,'#bfe3f2');}});}};

/* ===================== the shell ===================== */
const GAMES={ducks,maze,stack,paper,chip,gull,pin,lander,snake};window.ARGAMES=GAMES;
function resize(){A.dpr=Math.min(2,devicePixelRatio||1);A.W=innerWidth;A.H=innerHeight;cv.width=Math.round(A.W*A.dpr);cv.height=Math.round(A.H*A.dpr);}
function pads(kind){const l=$a('.pad.l'),r=$a('.pad.r');l.innerHTML='';r.innerHTML='';const B=(p,lab,k,cls)=>{const b=document.createElement('button');b.textContent=lab;if(cls)b.className=cls;b.dataset.k=k;p.appendChild(b);};
  if(kind==='dpad'){B(l,'◀','ArrowLeft');B(l,'▶','ArrowRight');B(r,'▲','ArrowUp');B(r,'▼','ArrowDown');}
  else if(kind==='stack'){B(l,'◀','ArrowLeft');B(l,'▶','ArrowRight');B(r,'↻','ArrowUp');B(r,'⬇','ArrowDown','w');}
  else if(kind==='paper'){if(A.d>0){B(l,'◀','ArrowLeft');B(l,'▶','ArrowRight');}B(r,'📰⬅','a');B(r,'📰➡','d');}
  else if(kind==='lander'){B(l,'◀','ArrowLeft');B(l,'▶','ArrowRight');B(r,'🔥',' ','w');}
  else if(kind==='pin'){B(l,'⤴','ArrowLeft','w');B(r,'⤴','ArrowRight','w');}}
function start(lv){const G=A.G;A.tok=(A.tok||0)+1;$a('.big').style.opacity=0;A.lv=lv;A.d=LVS[lv].d;A.score=0;A.lives=0;A.over=false;A.keys={};A.t=0;$a('.tt').textContent='';resize();G.start();hud();$a('.pick').classList.add('hide');$a('.end').classList.add('hide');pads(G.pad);}
function frame(ts){if(!A.open)return;A.raf=requestAnimationFrame(frame);const dt=Math.min(.05,(ts-(A.last||ts))/1000);A.last=ts;g.setTransform(A.dpr,0,0,A.dpr,0,0);
  if(A.lv&&!A.over&&$a('.pick').classList.contains('hide')){A.t+=dt;A.G.upd(dt);}if(A.lv)A.G.draw();else{g.fillStyle='#0b1430';g.fillRect(0,0,A.W,A.H);}}
function open(k,opt){opt=opt||{};const G=GAMES[k];if(!G)return;A.tok=(A.tok||0)+1;A.over=false;$a('.big').style.opacity=0;try{audioInit();}catch(e){}if(A.open)close();A.open=true;A.k=k;A.G=G;A.lv=null;A.onClose=opt.onClose||null;A.paused0=!!window.__quizOpen;if(typeof mode!=='undefined'&&mode!=='menu')window.__quizOpen=true;
  root.classList.remove('hide');resize();$a('.pick h2').textContent=G.t;$a('.pick .ds').textContent=G.ds;$a('.pick .how').textContent=G.how;$a('.pick').classList.remove('hide');$a('.end').classList.add('hide');$a('.pad.l').innerHTML=$a('.pad.r').innerHTML='';
  const bs=Object.keys(LVS).map(l=>{let b=0;try{b=+localStorage.getItem('ar-'+k+'-'+l)||0;}catch(e){}return b?LVS[l].e+' '+b:'';}).filter(Boolean);$a('.best').textContent=bs.length?'Best: '+bs.join(' · '):'';
  ['.sc','.lf','.tt'].forEach(s=>$a(s).textContent='');A.last=0;cancelAnimationFrame(A.raf);A.raf=requestAnimationFrame(frame);try{snd.chime();}catch(e){}}
function close(){if(!A.open)return;A.open=false;cancelAnimationFrame(A.raf);root.classList.add('hide');A.lv=null;try{speechSynthesis.cancel();}catch(e){}if(!A.paused0)window.__quizOpen=false;if(A.onClose){const f=A.onClose;A.onClose=null;f();}}
$a('.lvs').addEventListener('click',e=>{const b=e.target.closest('button[data-lv]');if(b)start(b.dataset.lv);});
$a('.hud .x').onclick=()=>{if(A.lv&&$a('.pick').classList.contains('hide')){A.lv=null;$a('.end').classList.add('hide');$a('.pad.l').innerHTML=$a('.pad.r').innerHTML='';$a('.pick').classList.remove('hide');}else close();};
$a('.ag').onclick=()=>start(A.lv);$a('.lvb').onclick=()=>{$a('.end').classList.add('hide');A.lv=null;$a('.pick').classList.remove('hide');};$a('.end .bye').onclick=close;
/* the on-screen buttons act like keys (held) */
root.addEventListener('pointerdown',e=>{const b=e.target.closest('.pad button');if(!b||!A.lv)return;e.preventDefault();b.classList.add('on');A.G.key(b.dataset.k,true);b.onpointerup=b.onpointerleave=b.onpointercancel=()=>{b.classList.remove('on');A.G.key(b.dataset.k,false);};});
/* the picture: taps and swipes */
let sx=0,sy=0,st=0;cv.addEventListener('pointerdown',e=>{if(!A.lv||A.over)return;e.preventDefault();sx=e.clientX;sy=e.clientY;st=performance.now();if(A.G.down)A.G.down(e.clientX,e.clientY);});
cv.addEventListener('pointerup',e=>{if(!A.lv||A.over)return;if(A.G.up)A.G.up();const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.hypot(dx,dy)>28)A.G.swipe(dx,dy);else A.G.tap(e.clientX,e.clientY);});
addEventListener('keydown',e=>{if(!A.open||!A.lv)return;if(e.key==='Escape'){close();return;}A.G.key(e.key,true);if(e.key.startsWith('Arrow')||e.key===' ')e.preventDefault();e.stopPropagation();},true);
addEventListener('keyup',e=>{if(!A.open||!A.lv)return;A.G.key(e.key,false);},true);
addEventListener('resize',()=>{if(A.open)resize();});
window.arOpen=open;window.arClose=close;window.AR=A;window.arStep=(dt,n)=>{for(let i=0;i<(n||1);i++){A.t+=dt;if(!A.over)A.G.upd(dt);}g.setTransform(A.dpr,0,0,A.dpr,0,0);A.G.draw();};
})();
