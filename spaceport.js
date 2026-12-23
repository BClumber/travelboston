'use strict';
/* =====================================================================
   SPACEPORT (mode 'spaceport'): fly a spaceship up through the sky to orbit, on to the Moon or Mars, and back home.
   Pick a craft (Moon Rocket + Moon Lander, Space Plane, Landing Rocket, Mars Rocket) and a trip (Orbit, Moon, Mars).
   Countdown, liftoff, lean over to reach orbit (lever = power, stick = lean, STAGE drops empty stages),
   then: the Moon or Mars (cruise, land with the lever and stick, an astronaut steps out, fly home)
   and the trip home: the Moon Rocket's capsule splashes down under parachutes, the Space Plane glides to the runway,
   the Landing Rocket's booster lands itself on the landing pad, the Mars Rocket flips and lands there too.
   Easy on purpose: no explosions. A hard landing bounces you back up to try again, running out of fuel offers a
   retry or the autopilot, and the 🤖 autopilot can fly any part of the trip.
   Physics: the climb is a real two-body orbit in a vertical plane (radius, up speed, sideways speed) with a time
   speed-up; landings are simple: gravity, engine push and tilt. Scenes are in spaceport_world.js.
   ===================================================================== */
const SP_GM=3.986e14,SP_REm=6.371e6;
const SPC={
  saturn:{name:'Moon Rocket',sub:'+ Moon Lander',mis:['orbit','moon'],home:'splash',st:[{a0:13,a1:36,T:150},{a0:9,a1:24,T:340},{a0:7,a1:12,T:160}],
    say:'The giant Moon rocket! It carried astronauts all the way to the Moon.'},
  shuttle:{name:'Space Plane',sub:'glides home',mis:['orbit'],home:'glide',st:[{a0:15,a1:27,T:125},{a0:9,a1:30,T:400}],
    say:'The Space Plane! It flies up like a rocket and lands like a plane.'},
  falcon:{name:'Landing Rocket',sub:'booster lands',mis:['orbit'],home:'booster',st:[{a0:13,a1:40,T:150},{a0:8,a1:30,T:380}],
    say:'The Landing Rocket! Its booster flies back and lands standing up.'},
  starship:{name:'Mars Rocket',sub:'Moon and Mars',mis:['orbit','moon','mars'],home:'ship',st:[{a0:13,a1:34,T:160},{a0:8,a1:26,T:390}],
    say:'The Mars Rocket! The biggest rocket of all. It can go to the Moon and to Mars.'}};
const SPMIS={orbit:['🌍','Orbit','around the Earth'],moon:['🌙','The Moon','land on it!'],mars:['🔴','Mars','the red planet']};
const SP={on:false,built:false,id:0,phase:'',craft:'saturn',mis:'orbit',auto:false,view:'side',env:'ground',lens:50,t:0,pt:0,warp:1,
  wpos:new V3(),kpos:new V3(),phiE:0,obj:null,M:null,A:null,L:null,G:null,R:null,deb:[],btnK:'?',hold:false,said:{},thrV:0,glowK:0,stageAt:0,
  ctrlX:0,ctrlY:0,camC:new V3(),shake:0,tries:0};
const spV=new V3(),spV2=new V3(),spQ=new THREE.Quaternion(),spUP=new V3(0,1,0);
const spEase=t=>t<0?0:t>1?1:t*t*(3-2*t);
function spSay(k,txt){if(SP.said[k])return;SP.said[k]=1;say(txt);}

/* ---------- on-screen bits (built once) ---------- */
const SPIC={
  saturn:'<svg viewBox="0 0 30 80" width="30" height="72"><path d="M15 1l1.2 8h-2.4z" fill="#e0632a"/><path d="M13 9h4l3 7H10z" fill="#ddd"/><path d="M10 16h10l2 6H8z" fill="#f4f4f0"/><rect x="8" y="22" width="14" height="15" fill="#f4f4f0"/><rect x="8" y="31" width="4" height="6" fill="#222"/><rect x="6" y="37" width="18" height="18" fill="#f4f4f0"/><rect x="6" y="37" width="18" height="2" fill="#222"/><rect x="6" y="55" width="18" height="20" fill="#f4f4f0"/><rect x="6" y="55" width="5" height="7" fill="#222"/><rect x="15" y="55" width="5" height="7" fill="#222"/><path d="M6 68l-4 8h4zM24 68l4 8h-4z" fill="#222"/></svg>',
  shuttle:'<svg viewBox="0 0 30 80" width="30" height="72"><path d="M15 3c5 4 5 9 5 14v59H10V17c0-5 0-10 5-14z" fill="#d9752f"/><path d="M5 18c0-4 4-4 4 0v58H5zM21 18c0-4 4-4 4 0v58h-4z" fill="#f4f4f2"/><path d="M15 24c3 2 3 6 3 8v36l8 8H4l8-8V32c0-2 0-6 3-8z" fill="#fff" stroke="#333" stroke-width=".8"/><path d="M13.5 29h3v3h-3z" fill="#222"/></svg>',
  falcon:'<svg viewBox="0 0 30 80" width="30" height="72"><path d="M15 2c3 1 4 4 4 8H11c0-4 1-7 4-8z" fill="#f6f6f4"/><rect x="11" y="10" width="8" height="4" fill="#ddd"/><rect x="11" y="14" width="8" height="14" fill="#f3f3f1"/><rect x="11" y="28" width="8" height="5" fill="#18191c"/><rect x="11" y="33" width="8" height="42" fill="#f3f3f1"/><path d="M11 68l-3 8h3zM19 68l3 8h-3z" fill="#222"/></svg>',
  starship:'<svg viewBox="0 0 30 80" width="30" height="72"><defs><linearGradient id="spg" x1="0" x2="1"><stop offset="0" stop-color="#9aa0a6"/><stop offset=".5" stop-color="#eceff1"/><stop offset="1" stop-color="#a4a9ae"/></linearGradient></defs><path d="M15 1c5 2 7 7 7 13v62H8V14c0-6 2-11 7-13z" fill="url(#spg)"/><rect x="8" y="35" width="14" height="2" fill="#2b2d31"/><path d="M8 8l-3 6v5l3-1zM22 8l3 6v5l-3-1zM8 26l-4 4v6l4-1zM22 26l4 4v6l-4-1z" fill="#202226"/></svg>'};
function spHud(){if($('spHud'))return;const st=document.createElement('style');st.textContent=
  '#spHud{position:fixed;inset:0;pointer-events:none;z-index:4}#spHud.hide,#spHud .hide{display:none!important}#spHud button,#spHud .lever,#spJoy{pointer-events:auto}'+
  '#spStat{position:fixed;top:76px;left:10px;padding:3px 14px;border-radius:16px;background:rgba(255,255,255,.9);font-weight:800;font-size:17px;white-space:nowrap;box-shadow:0 3px 0 #0003}#spStat.warn{background:#ffd23f;animation:pulse .8s infinite}'+
  '#spAuto{position:fixed;top:114px;left:10px;padding:7px 14px;border-radius:14px;background:#fff;font-weight:800;font-size:15px;box-shadow:0 3px 0 #0003}#spAuto.on{background:#ffd23f}'+
  '#spOrb{position:fixed;top:16px;left:50%;transform:translateX(-50%);width:min(40vw,380px);height:28px;border-radius:14px;background:rgba(13,27,68,.7);border:3px solid #fff;overflow:hidden}'+
  '#spOrb i{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,#35c46a,#7cf0a6)}#spOrb span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:14px;text-shadow:0 1px 2px #000}'+
  '#spDial{position:fixed;top:140px;right:10px;width:118px;height:118px;border-radius:50%;background:rgba(13,27,68,.72);border:4px solid #fff;box-shadow:0 5px 14px #0005}'+
  '#spStage{position:fixed;left:186px;bottom:34px;width:96px;height:96px;border-radius:50%;background:#ff8a5b;font-size:34px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;box-shadow:0 6px 0 #0004;font-weight:800}#spStage small{font-size:13px;margin-top:2px}#spStage.dim{opacity:.4}#spStage.glow{background:#ffd23f;animation:pulse .8s infinite}'+
  '#spJoy{position:fixed;left:18px;bottom:22px;width:150px;height:150px;border-radius:50%;background:#ffffff55;border:5px solid #fff;touch-action:none}#spJoy .knob{position:absolute;left:39px;top:39px;width:62px;height:62px;border-radius:50%;background:#e2572b;border:5px solid #fff;pointer-events:none;box-shadow:0 4px 8px #0005}'+
  '#spFuel{position:fixed;right:110px;bottom:24px;width:22px;height:200px;border-radius:11px;background:rgba(13,27,68,.7);border:3px solid #fff;overflow:hidden}#spFuel i{position:absolute;left:0;right:0;bottom:0;height:100%;background:#ffb347}#spFuel b{position:absolute;left:-2px;right:-2px;top:-26px;text-align:center;font-size:18px}'+
  '#spBtns{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);display:flex;gap:12px;justify-content:center;width:max-content;max-width:calc(100% - 20px);flex-wrap:wrap}'+
  '.spb{min-width:108px;height:96px;padding:4px 12px;border:0;border-radius:22px;background:#fff;box-shadow:0 5px 0 #c9d3f2,0 8px 16px #0005;font:inherit;font-weight:800;font-size:16px;color:#1b2a5c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;line-height:1.05;touch-action:manipulation}'+
  '.spb span{font-size:40px;line-height:1.05}.spb.glow{background:linear-gradient(#fff6c8,#ffd23f);animation:pulse 1s ease-in-out infinite}'+
  '#spCount{position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);font-size:min(30vh,170px);font-weight:800;color:#fff;text-shadow:0 6px 0 #5b2a86,0 10px 30px #000a;pointer-events:none}'+
  '#spSkip{top:76px;right:76px}'+
  '#spPick{position:fixed;inset:0;z-index:6;background:linear-gradient(#0d1b44cc,#0d1b4466 50%,#0d1b44cc);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:70px 12px 12px;overflow:auto;pointer-events:auto}'+
  '#spPick h2{margin:0;color:#fff;font-size:22px;text-shadow:0 2px 6px #000a}#spPick .prow button{min-width:128px}#spPick .prow button.no{opacity:.38}#spPick .prow button svg{display:block;margin:2px auto}'+
  '#spNote{min-height:20px;margin:0;color:#ffe9a8;font-weight:700;font-size:15px;text-shadow:0 1px 4px #000}'+
  '#spGo{margin-top:4px;padding:12px 30px;border-radius:28px;background:#35c46a;color:#fff;font-size:26px;font-weight:800;box-shadow:0 6px 0 #1c7a40}'+
  '@media (orientation:portrait){#spOrb{top:166px;width:70vw}#spDial{top:auto;bottom:270px;right:12px;width:100px;height:100px}#spStage{left:18px;bottom:190px;width:84px;height:84px;font-size:30px}#spFuel{height:150px}#spStat{top:76px}}'+
  '@media (orientation:landscape) and (max-height:430px){#spDial{top:6px;right:140px;width:80px;height:80px;border-width:3px}#spOrb{width:min(32vw,300px)}#spStage{width:80px;height:80px;font-size:28px;left:190px;bottom:26px}#spFuel{height:160px}.spb{height:78px;min-width:92px;font-size:14px}.spb span{font-size:32px}#spPick{padding-top:62px;gap:4px}#spPick{justify-content:flex-start!important;padding-top:10px!important}#spPick .prow button{min-width:104px!important;padding:3px 8px!important}#spPick .prow button svg{width:18px;height:40px}#spPick .prow button span{font-size:26px!important;line-height:1.1!important}#spPick .prow button i{font-size:11px!important}#spPick h2{font-size:16px!important}#spNote{margin:0!important;font-size:12px}#spGo{padding:6px 22px;font-size:19px}#spInv,#spLand{position:fixed;bottom:14px;margin:0!important;font-size:14px!important;padding:8px 12px!important}#spInv{left:14px}#spLand{right:14px}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='spHud';h.className='hide';
  h.innerHTML='<div id="spStat"></div><button id="spAuto">🤖 Autopilot</button><div id="spOrb"><i></i><span>🌍 Orbit speed</span></div><canvas id="spDial" width="236" height="236"></canvas>'+
    '<button id="spStage" aria-label="Drop the empty stage">🔥<small>STAGE</small></button><div id="spJoy"><div class="knob"></div></div><div id="spFuel"><b>⛽</b><i></i></div>'+
    '<div class="lever" id="levSp"><i class="a">🔥</i><i class="b">🛑</i><div class="knob">🚀</div></div><div id="spBtns"></div><div id="spCount"></div><button class="rb" id="spSkip" aria-label="Skip ahead">⏭</button>'+
    '<div id="spPick" class="hide"><h2>Pick your spaceship</h2><div class="prow" id="spCraft">'+Object.keys(SPC).map(k=>'<button data-c="'+k+'">'+SPIC[k]+'<b>'+SPC[k].name+'</b><i>'+SPC[k].sub+'</i></button>').join('')+'</div>'+
    '<h2>Where to?</h2><div class="prow" id="spMis">'+Object.keys(SPMIS).map(k=>'<button data-m="'+k+'"><span>'+SPMIS[k][0]+'</span><b>'+SPMIS[k][1]+'</b><i>'+SPMIS[k][2]+'</i></button>').join('')+'</div><p id="spNote"></p><button id="spGo">To the launch pad! 🚀</button><button id="spInv" style="margin-top:6px;padding:10px 18px;border-radius:16px;background:#6a1b9a;color:#fff;font-weight:800;font-size:17px">🛸 Space Patrol game</button><button id="spLand" style="margin:6px 0 0 6px;padding:10px 18px;border-radius:16px;background:#37474f;color:#fff;font-weight:800;font-size:17px">🌙 Moon Lander game</button></div>';
  document.body.appendChild(h);
  SP.lev=Lever($('levSp'));
  $('spLand').onclick=()=>{audioInit();if(typeof arOpen==='function')arOpen('lander');};
  $('spInv').onclick=()=>{audioInit();if(typeof spiOpen==='function')spiOpen();};
  const sj={x:0,y:0,id:null};SP.joy=sj;(function(){const el=$('spJoy'),k=el.querySelector('.knob');const set=(x,y)=>{sj.x=x;sj.y=y;k.style.transform='translate('+x*44+'px,'+(-y*44)+'px)';};
    const ev=e=>{const r=el.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/55,y=-(e.clientY-r.top-r.height/2)/55;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}set(x,y);e.preventDefault();};
    el.addEventListener('pointerdown',e=>{audioInit();try{el.setPointerCapture(e.pointerId);}catch(x){}sj.id=e.pointerId;ev(e);});el.addEventListener('pointermove',e=>{if(sj.id===e.pointerId)ev(e);});
    const up=e=>{if(sj.id===e.pointerId){sj.id=null;set(0,0);}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);})();
  $('spAuto').onclick=()=>{audioInit();spAutoSet(!SP.auto);};
  $('spStage').onclick=()=>{audioInit();if(SP.phase==='ascent'&&SP.A&&SP.A.wait)spStage();};
  $('spSkip').onclick=()=>{audioInit();if(SP.phase==='cruise'||SP.phase==='cruiseHome')SP.pt=SP.cdur;};
  $('spBtns').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audioInit();spAct(b.dataset.k);});
  $('spCraft').onclick=e=>{const b=e.target.closest('button');if(!b)return;audioInit();SP.craft=b.dataset.c;if(SPC[SP.craft].mis.indexOf(SP.mis)<0)SP.mis='orbit';spPickDraw();spPadModel();sayNow(SPC[SP.craft].say);};
  $('spMis').onclick=e=>{const b=e.target.closest('button');if(!b)return;audioInit();const m=b.dataset.m;
    if(SPC[SP.craft].mis.indexOf(m)<0){const t=SP.craft==='shuttle'?'The Space Plane stays close to Earth. Try the Mars Rocket or the Moon Rocket for the Moon!':SP.craft==='falcon'?'The Landing Rocket flies around the Earth. Try the Mars Rocket for the Moon or Mars!':'Only the Mars Rocket can go to Mars!';$('spNote').textContent=t;sayNow(t);return;}
    SP.mis=m;spPickDraw();sayNow({orbit:'Around the Earth! That is called orbit.',moon:'To the Moon!',mars:'All the way to Mars!'}[m]);};
  $('spGo').onclick=()=>{audioInit();spGo('pad');};
  const cb=$('camb');cb.addEventListener('click',()=>{if(typeof mode!=='undefined'&&mode==='spaceport')spNextView();});}
function spPickDraw(){document.querySelectorAll('#spCraft button').forEach(b=>b.classList.toggle('on',b.dataset.c===SP.craft));
  document.querySelectorAll('#spMis button').forEach(b=>{b.classList.toggle('on',b.dataset.m===SP.mis);b.classList.toggle('no',SPC[SP.craft].mis.indexOf(b.dataset.m)<0);});$('spNote').textContent='';}
const SPBTN={launch:['🚀','Launch!'],moon:['🌙','To the Moon!'],mars:['🔴','To Mars!'],home:['🏠','Fly home'],chute:['🪂','Parachutes!'],flip:['🔄','Flip & land!'],
  leave:['🚀','Fly home!'],again:['🔁','Play again'],retry:['🔁','Try again'],auto:['🤖','Autopilot flies'],hop:['🦘','Hop!'],wave:['👋','Wave!']};
function spBtns(keys,glow){const k=keys.join(',')+'|'+(glow||'');if(k===SP.btnK)return;SP.btnK=k;const e=$('spBtns');e.classList.toggle('hide',!keys.length);
  e.innerHTML=keys.map(q=>'<button class="spb'+(q===glow?' glow':'')+'" data-k="'+q+'"><span>'+SPBTN[q][0]+'</span>'+SPBTN[q][1]+'</button>').join('');}
function spShow(o){['spStat','spAuto','spOrb','spDial','spStage','spJoy','spFuel','levSp','spSkip'].forEach(id=>$(id).classList.toggle('hide',!o[id]));}
function spAutoSet(on){SP.auto=on;$('spAuto').classList.toggle('on',on);$('spAuto').textContent=on?'🤖 Autopilot ON':'🤖 Autopilot';if(on){msg('🤖 Autopilot is flying. Tap again to fly yourself.',3000);say('Autopilot on.');}else msg('🧑‍🚀 You are flying!',2000);}
function spAct(k){if(k==='launch')spCountStart();else if(k==='moon'||k==='mars')spGo('burn');else if(k==='home')spGoHome();else if(k==='chute'&&SP.R)SP.R.chute=1;
  else if(k==='flip'&&SP.L&&SP.L.flop)SP.L.flipT=0.001;else if(k==='leave')spGo('leave');else if(k==='again')spGo('pick');else if(k==='retry')spGo('pad');
  else if(k==='auto'){spAutoSet(true);spGo('pad');}else if(k==='hop'&&SP.astro)SP.astro.hop=1;else if(k==='wave'&&SP.astro)SP.astro.wave=1.6;}

/* ---------- the craft in the craft scene ---------- */
function spSetObj(o){const S=SPW.craft.S;if(SP.obj&&SP.obj!==o)S.remove(SP.obj);SP.obj=o;if(o){o.position.set(0,0,0);o.rotation.set(0,0,0);o.quaternion.identity();o.visible=true;S.add(o);}}
function spPadModel(){const M=SPW.models[SP.craft];SP.M=M;M.stages.forEach(s=>{if(s.g)s.g.visible=true;(s.drop||[]).forEach(d=>d.visible=true);});M.keep.visible=true;SP_PLUMES.forEach(p=>p.visible=false);spSetObj(M.root);}
function spDebrisClear(){SP.deb.forEach(d=>SPW.craft.S.remove(d.o));SP.deb.length=0;}
function spDrop(g,push){const c=g.clone(true);c.traverse(o=>{if(SP_PLUMES.indexOf(o)>=0||o.userData&&o.userData.len)o.visible=false;});
  g.visible=false;c.rotation.copy(SP.obj.rotation);c.position.set(0,0,0);SPW.craft.S.add(c);SP.deb.push({o:c,v:new V3(0,push||-4,0).applyEuler(SP.obj.rotation),w:(Math.random()-.5)*.25,t:0});}
function spDebUpd(dt,ax,ay){for(let i=SP.deb.length-1;i>=0;i--){const d=SP.deb[i];d.t+=dt;d.v.x-=ax*dt;d.v.y-=ay*dt;d.o.position.addScaledVector(d.v,dt);d.o.rotation.z+=d.w*dt;if(d.t>40||d.o.position.length()>5000){SPW.craft.S.remove(d.o);SP.deb.splice(i,1);}}}

/* ---------- smoke and dust (ground / landing scenes) ---------- */
function spPuff(W,p,v,size,life,op,grow){const s=W.smoke[W.smI++%W.smoke.length];s.visible=true;s.position.copy(p);s.userData.v.copy(v);s.userData.life=s.userData.max=life;s.userData.g=grow||1;s.userData.s=size;s.userData.o=op||.8;s.scale.setScalar(size);s.material.opacity=op||.8;}
function spPuffUpd(W,dt){for(const s of W.smoke){if(!s.visible)continue;const u=s.userData;u.life-=dt;if(u.life<=0){s.visible=false;continue;}s.position.addScaledVector(u.v,dt);u.v.multiplyScalar(1-dt*.25);u.s*=1+dt*.35*u.g;s.scale.setScalar(u.s);s.material.opacity=u.o*Math.min(1,u.life/u.max*1.6);}}

/* ---------- climb to orbit: physics, autopilot ---------- */
function spAscNew(){const cr=SPC[SP.craft];return {r:SP_REm,vr:0,vt:0,phi:0,th:0,si:0,fuel:1,on:false,lift:false,hold:true,acc:0,thr:0,stages:cr.st,t:0,wait:0,dead:0,out:false,maxH:0};}
function spOrbEl(A){const r=A.r,v2=A.vr*A.vr+A.vt*A.vt,E=v2/2-SP_GM/r,h=r*A.vt;if(E>=0)return {apo:1e12,peri:r};const a=-SP_GM/(2*E),e=Math.sqrt(Math.max(0,1+2*E*h*h/(SP_GM*SP_GM)));return {apo:a*(1+e),peri:a*(1-e)};}
function spStageAcc(A,thr){const s=A.stages[A.si];return A.fuel>0?thr*(s.a0+(s.a1-s.a0)*(1-A.fuel)):0;}
/* the good lean for this moment (radians from straight up, toward the sea) */
function spGuide(A){const h=A.r-SP_REm;if(h<1500)return 0;if(h<38000)return 1.05*Math.pow(clamp((h-1500)/50000,0,1),.7);
  const a=Math.max(2,spStageAcc(A,1)),vrT=clamp((165000-h)*.0095,-300,1400),need=.04*(vrT-A.vr)+SP_GM/(A.r*A.r)-A.vt*A.vt/A.r;return Math.acos(clamp(need/a,-.35,.97));}
function spAscStep(A,dt,autoTh){const a=A.on&&!A.out?spStageAcc(A,A.thr):0;if(a>0){const s=A.stages[A.si];A.fuel=Math.max(0,A.fuel-A.thr*dt/s.T);}A.acc=a;
  if(autoTh!=null)A.th+=clamp(autoTh-A.th,-.5*dt,.5*dt);
  const r=A.r,g=SP_GM/(r*r),h=r-SP_REm,v=Math.hypot(A.vr,A.vt),D=v>1?Math.min(6,2.2e-5*Math.exp(-Math.max(0,h)/8500)*v*v):0;
  let ar=a*Math.cos(A.th)-g+A.vt*A.vt/r-(v>1?D*A.vr/v:0),at=a*Math.sin(A.th)-A.vr*A.vt/r-(v>1?D*A.vt/v:0);
  if(A.hold||!A.lift&&ar<=0){ar=Math.max(0,ar);at=0;if(A.hold)ar=0;}
  A.vr+=ar*dt;A.vt+=at*dt;A.r+=A.vr*dt;A.phi+=A.vt/A.r*dt;A.t+=dt;A.ax=a*Math.sin(A.th);A.ay=a*Math.cos(A.th);
  if(A.r<SP_REm){if(A.lift&&A.vr<-3)A.crash=true;A.r=SP_REm;A.vr=Math.max(0,A.vr);if(!A.lift)A.vt=0;}
  if(!A.lift&&A.r>SP_REm+2)A.lift=true;A.maxH=Math.max(A.maxH,A.r-SP_REm);}
/* test aid: fly a whole climb on autopilot in one go and report how it went */
function spTestClimb(craft){const sv=SP.craft;SP.craft=craft;const A=spAscNew();SP.craft=sv;A.hold=false;A.on=true;A.thr=1;let t=0;
  while(t<1500){spAscStep(A,.05,spGuide(A));t+=.05;if(A.fuel<=0&&A.si<A.stages.length-1){A.si++;A.fuel=1;}const el=spOrbEl(A);if(el.peri>SP_REm+110000)return {ok:true,t:+t.toFixed(0),h:(A.r-SP_REm)/1000|0,stage:A.si,fuelLeft:+A.fuel.toFixed(2),peri:(el.peri-SP_REm)/1000|0,apo:(el.apo-SP_REm)/1000|0};
    if(A.crash)return {ok:false,why:'crash',t};if(A.fuel<=0&&A.si===A.stages.length-1)return {ok:false,why:'fuel',h:(A.r-SP_REm)/1000|0,vt:A.vt|0,vr:A.vr|0,peri:(el.peri-SP_REm)/1000|0,apo:(el.apo-SP_REm)/1000|0};}
  return {ok:false,why:'time'};}
function spStage(){const A=SP.A;if(!A||A.si>=A.stages.length-1)return;const s=SP.M.stages[A.si];spDrop(s.g,s.push);A.si++;A.fuel=1;A.on=true;A.wait=0;
  ((SP.M.stages[A.si]||{}).drop||[]).forEach(d=>{spDrop(d,2);});SP.slowT=3;puff(.7,.7,700);tone(220,.3,'square',.08);$('spStage').classList.remove('glow');
  msg(['','🔥 Second stage!','🔥 Third stage!'][A.si]||'🔥 Next stage!',2500);say(A.si===1?'Stage! The empty part falls away. Second stage, go!':'Stage! Next engine, go!');}

/* ---------- landing (Moon, Mars, and the booster or Mars Rocket at home) ---------- */
function spLandNew(o){return Object.assign({x:-600,h:1500,vx:25,vy:-30,th:0,thr:0,g:1.62,aMax:4.5,drag:0,R:30,flop:false,flipT:0,done:false,legs:0},o);}
function spLandAuto(L){const vxT=clamp(-L.x*.06,-30,30),stop=L.vy*L.vy/(2*Math.max(.5,L.aMax*.85-L.g));
  L.thT=clamp((vxT-L.vx)*.06,-.4,.4);
  /* close to the ground but not over the target yet: hover and slide over before setting down */
  const vyT=Math.abs(L.x)>10&&L.h<70?clamp((35-L.h)*.4,-4,3):-Math.max(1.6,Math.min(80,L.h*.09+1.5));let thr=(L.g+(vyT-L.vy)*.9)/(L.aMax*Math.cos(L.thT));if(L.h>stop*1.6+60&&L.vy>-120&&!L.done)thr=Math.min(thr,.15);return clamp(thr,0,1);}
function spLandStep(L,dt){if(L.flop){L.th=Math.PI/2;L.thr=0;L.vy+=(-L.g-L.vy*L.g/90)*dt;L.vx-=L.vx*.15*dt;}
  else{if(L.flipT>0&&L.flipT<1.4){L.flipT+=dt;L.th=Math.PI/2*(1-spEase(L.flipT/1.4));L.thr=1;}else L.th+=clamp(L.thT-L.th,-1.2*dt,1.2*dt);
    const a=L.thr*L.aMax;L.vx+=(a*Math.sin(L.th)-L.drag*L.vx*Math.abs(L.vx))*dt;L.vy+=(a*Math.cos(L.th)-L.g-L.drag*L.vy*Math.abs(L.vy))*dt;}
  L.x+=L.vx*dt;L.h+=L.vy*dt;}

/* ---------- phases ---------- */
function spGo(p){SP.phase=p;SP.pt=0;SP.btnK='?';$('spCount').textContent='';const W=SPW;
  if(p==='pick'){spDebrisClear();SP.env='ground';spPadModel();SP.wpos.set(0,SP_PAD_Y,0);$('spPick').classList.remove('hide');spPickDraw();spShow({});spBtns([]);SP.view='orbitcam';
    try{engine(0,200,0,40);}catch(e){}if(!SP.said.pick){SP.said.pick=1;say('Welcome to the Boston spaceport, out in the harbor! Pick a spaceship, and pick where to go.');}return;}
  $('spPick').classList.add('hide');
  if(p==='pad'){spDebrisClear();SP.said={pick:1};SP.env='ground';spPadModel();SP.A=spAscNew();SP.wpos.set(0,SP_PAD_Y,0);SP.view='pad';SP.tries++;
    spShow({spAuto:1,levSp:1});SP.lev.set(0);spBtns(['launch'],'launch');msg('🚀 Tap Launch, or push the lever up!',5000);say('Ready on the launch pad. Tap launch, or push the lever up!');return;}
  if(p==='count'){spShow({spAuto:1,levSp:1,spStat:1});spBtns([]);return;}
  if(p==='ascent'){SP.view=SP.view==='pad'?'pad':SP.view;spShow({spStat:1,spAuto:1,spOrb:1,spDial:1,spStage:1,spJoy:1,spFuel:1,levSp:1});spBtns([]);return;}
  if(p==='orbit'){spShow({spStat:1});SP.A.on=false;spBtns(SP.mis==='orbit'?['home']:[SP.mis,'home'],SP.mis==='orbit'?'home':SP.mis);SP.view='side';
    if(SP.craft==='shuttle')spDrop(SP.M.stages[1].g,-1.5);if(SP.craft==='falcon'){/* the second stage is what reached orbit; the booster is already on its way home */}
    confetti();snd.fanfare();addStar(3);msg('🌍 You made it to orbit! ⭐⭐⭐',5000);
    say('Hooray! We are in orbit, flying all the way around the Earth!'+(SP.mis==='moon'?' Now, tap the Moon button to go to the Moon!':SP.mis==='mars'?' Now, tap the Mars button to fly to Mars!':' When you are ready, tap fly home.'));return;}
  if(p==='burn'){spBtns([]);spShow({spStat:1});SP.lev.set(1);msg(SP.mis==='moon'?'🔥 Engines on: next stop, the Moon!':'🔥 Engines on: next stop, Mars!',3500);say(SP.mis==='moon'?'Engines on! Next stop, the Moon!':'Engines on! Next stop, Mars!');return;}
  if(p==='cruise'||p==='cruiseHome'){camDip();spDebrisClear();SP.env='space';spShow({spSkip:1});spBtns([]);const toB=p==='cruise',body=SP.mis==='mars'?W.space.mars:W.space.moon,rb=SP.mis==='mars'?3390:1737;
    let o;if(SP.craft==='saturn'){o=W.csm.root;W.csm.lm.root.visible=toB;}else o=W.ship;spSetObj(o);SP.cdur=SP.mis==='mars'?22:17;
    const home=new V3(0,SP_RE+400,0).applyAxisAngle(new V3(0,0,1),-.6),bp=body.position.clone(),near=home.clone().sub(bp).normalize().multiplyScalar(rb+1400).add(bp);
    SP.cS=toB?new V3(0,SP_RE+180,0):near;SP.cE=toB?near:home;SP.cQ=SP.cS.clone().add(SP.cE).multiplyScalar(.5).add(new V3(0,22000,9000));
    if(toB)say(SP.mis==='moon'?'We are on our way to the Moon! It really takes three days. We will go super fast.':'We are on our way to Mars! It really takes about seven months. Let us go super fast!');
    else say('Goodbye! Now we fly back home to the Earth.');return;}
  if(p==='entry'){camDip();SP.env='mars';spSetObj(W.ship);spShow({spStat:1});SP.R={t:0};msg('🔥 Into the air of Mars: it gets hot!',3500);say('Into the air of Mars. Our heat shield is glowing hot!');return;}
  if(p==='land'){const L=SP.L;spShow({spStat:1,spAuto:1,spJoy:1,levSp:1});SP.lev.set(L.flop?0:0);SP.view='side';
    spBtns(L.flop?['flip']:[],L.flop?'flip':'');
    if(L.flop){msg('🔄 Falling belly first! Tap Flip & land!',5000);say('We are falling belly first, like a sky diver! When you are ready, tap flip and land!');}
    else{msg('🎯 Land on the green circle! Lever = engine, stick = lean',6000);say(SP.L.body==='earth'?'Bring the booster down on the landing pad! Push the lever up to slow down.':'Land on the green circle! Push the lever up to slow down, and lean with the stick.');}return;}
  if(p==='surface'){spShow({});spBtns(['hop','wave']);SP.astro={t:0,hop:0,wave:0};const a=W.astro;a.visible=true;a.position.set(SP.craft==='saturn'?4:7,0,SP.craft==='saturn'?3:5);
    if(SP.obj===W.ship)SP.obj.rotation.set(0,1.5,0);   /* shiny steel side toward the camera, dark heat shield away */
    confetti();snd.fanfare();addStar(5);const mo=SP.L.body==='moon';msg(mo?'🌙 You landed on the Moon! ⭐⭐⭐⭐⭐':'🔴 You landed on Mars! ⭐⭐⭐⭐⭐',5000);
    say(mo?'We landed on the Moon! The astronaut climbs out. On the Moon you are very light, so you can hop way up high!':'We landed on Mars! Mars is red and dusty, and the sky is orange. The astronaut climbs out to explore.');return;}
  if(p==='leave'){W.astro.visible=false;spBtns([]);spShow({});say('Three, two, one, blast off! Bye bye, '+(SP.L.body==='moon'?'Moon!':'Mars!'));return;}
  if(p==='reentry'){camDip();spDebrisClear();SP.env='ground';spShow({spStat:1});spBtns([]);SP.R={t:0,chute:0};const k=SPC[SP.craft].home;
    if(k==='splash'){spSetObj(W.cap.root);W.cap.ch.visible=false;}else if(k==='glide')spSetObj(W.orbiter.pivot);else spSetObj(W.ship);
    msg('🔥 Back into the air: it gets hot!',3500);say('Coming home! Our spaceship gets very hot as it rushes back into the air.');return;}
  if(p==='chutes'){spShow({spStat:1});spBtns(['chute'],'chute');msg('🪂 Tap Parachutes!',4000);say('Now we need our parachutes! Tap the parachute button!');return;}
  if(p==='glide'){spShow({spStat:1,spAuto:1,spJoy:1});spBtns([]);SP.view='chase';msg('🛬 Fly through the rings to the runway. Stick up = nose up',6000);say('Now we glide like a paper airplane. Fly through the rings, down to the runway!');return;}
  if(p==='fail'){spShow({});spBtns(['retry','auto'],'retry');SP.A.on=false;const w=SP.failWhy;
    msg(w==='up'?'😮 We went straight up! To reach orbit, lean over toward the sea.':w==='low'?'😮 Too low! Lean over a little more slowly.':'😮 Out of fuel before orbit!',6000);
    say((w==='up'?'Oops! We went straight up, and came back down. To go around the Earth, lean the rocket over toward the sea! ':w==='low'?'Whoa, too low! Next time lean over more slowly. ':'Oops! We ran out of fuel before orbit. ')+'Try again, or let the autopilot fly!');return;}
  if(p==='done'){spShow({});spBtns(['again'],'again');return;}}
function spCountStart(){if(SP.phase!=='pad')return;spGo('count');SP.cn=10;SP.cnT=0;$('spCount').textContent='10';tone(880,.12,'sine',.2);say('Countdown!');}
function spGoHome(){const k=SPC[SP.craft].home;camDip();
  if(k==='booster'){spDebrisClear();SP.env='ground';spSetObj(W_booster());spLegs(SPW.booster,0);SP.L=spLandNew({body:'earth',x:-1800,h:5000,vx:90,vy:-260,g:9.8,aMax:26,drag:.00012,R:33});
    msg('🚀 The booster is coming home!',4000);say('Look! The booster is flying back to the spaceport, all by itself. Help it land!');spGo('land');return;}
  spGo('reentry');}
const W_booster=()=>SPW.booster;
function spWin(txt,spk,st){confetti();snd.fanfare();addStar(st||3);msg(txt,6000);say(spk);spGo('done');}
function spBump(why){snd.chime();msg('⬆️ '+why+' Up we go, try again!',3500);say('Whoops! Bump! Up we go. Try again!');}

/* ---------- per-frame ---------- */
function spUpd(dt){if(!SP.on||!SP.built)return;SP.t+=dt;SP.pt+=dt;const W=SPW,J=SP.joy,ks=keyStick(dt);
  const cx=clamp(J.x+ks.x,-1,1),cy=clamp(J.y+(SP.phase==='glide'?ks.y:0),-1,1);
  if(SP.phase!=='glide'&&SP.lev){if(keys.ArrowUp||keys.w)SP.lev.set(SP.lev.v+dt*.9);if(keys.ArrowDown||keys.s)SP.lev.set(SP.lev.v-dt*.9);}
  let thr=0,thin=0,heat=0,shake=0,ax=0,ay=0;const P=SP.phase,M=SP.M;
  if(P==='pick'){SP.wpos.set(0,SP_PAD_Y,0);}
  else if(P==='pad'){if(SP.lev.v>.35)spCountStart();}
  else if(P==='count'){SP.cnT+=dt;if(SP.cnT>=.85){SP.cnT=0;SP.cn--;if(SP.cn>0){$('spCount').textContent=SP.cn;tone(SP.cn<=3?1100:880,.12,'sine',.2);if(SP.cn===3){SP.A.on=true;if(SP.lev.v<.5)SP.lev.set(1);say('Engines on!');}}
      else{$('spCount').textContent='🚀';setTimeout(()=>{if(SP.phase==='ascent')$('spCount').textContent='';},900);SP.A.hold=false;puff(1,2.8,110);say('Liftoff!');spGo('ascent');}}
    if(SP.A.on){SP.A.thr=SP.lev.v;thr=SP.A.thr;shake=.3;}}
  if(P==='ascent'){const A=SP.A;if(SP.auto)SP.lev.set(1);A.thr=SP.lev.v;
    if(!SP.auto)A.th=clamp(A.th+cx*.5*dt,-.25,2.1);
    let w=A.t<10?1:Math.min(12,1+(A.t-10)*.7);if(SP.slowT>0){SP.slowT-=dt;w=Math.min(w,2);}SP.warp=w;
    let sim=dt*w;const n=Math.ceil(sim/.05);for(let i=0;i<n;i++){spAscStep(A,sim/n,SP.auto?spGuide(A):null);spDebUpd(sim/n,A.ax,A.ay);}
    const h=A.r-SP_REm,el=spOrbEl(A);thr=A.acc>0?A.thr:0;thin=clamp(h/70000,0,1);shake=h<8000?thr*(1-h/8000)*.6:0;
    if(A.fuel<=0&&A.si<A.stages.length-1){A.on=false;if(!A.wait){A.wait=performance.now();$('spStage').classList.add('glow');msg('🔥 Out of fuel: push STAGE!',3000);say('This stage is empty! Push the stage button!');}
      if(SP.auto||performance.now()-A.wait>3500)spStage();}
    if(el.peri>SP_REm+110000||A.vt>Math.sqrt(SP_GM/A.r)*.999&&el.peri>SP_REm+80000){A.out=true;spGo('orbit');}
    else if(A.crash){SP.failWhy='low';spGo('fail');}
    else if(A.fuel<=0&&A.si===A.stages.length-1&&el.peri<SP_REm+80000){A.dead+=dt;if(A.dead>3){SP.failWhy=A.th<.6?'up':'fuel';spGo('fail');}}
    if(h>50000&&SP.env==='ground'){SP.env='space';camDip();say('We are in space! Look, the Earth is round!');if(SP.view==='pad')SP.view='side';}
    else if(h<46000&&SP.env==='space'){SP.env='ground';}
    if(h>100000)spSayIfNew('kar','Over one hundred kilometers high. That is where space begins!');
    if(h>1200&&h<6000)spSayIfNew('bos','Look down! There is Boston, and the harbor, and the airport!');
    if(h>9000&&h<16000)spSayIfNew('cloud','Up, up, through the clouds! The sky is getting darker.');
    if(!SP.auto&&h>2500&&h<60000&&A.th<spGuide(A)-.3&&A.acc>0){spSayIfNew('lean','Lean the rocket over! Push the stick toward the sea.');}
    if(SP.view==='pad'&&h>5000)SP.view='side';
    SP.wpos.set(A.phi*SP_REm,h+SP_PAD_Y,0);SP.kpos.set(0,SP_RE+h/1000,0);SP.phiE=A.phi;SP.obj.rotation.set(0,0,-A.th);
    ax=A.ax;ay=A.ay;}
  else if(P==='orbit'){const A=SP.A;const n=Math.ceil(dt*30/.2);for(let i=0;i<n;i++){spAscStep(A,dt*30/n,null);spDebUpd(dt*30/n,0,0);}A.th+=clamp(Math.PI/2-A.th,-dt*.4,dt*.4);
    const h=A.r-SP_REm;SP.wpos.set(0,h,0);SP.kpos.set(0,SP_RE+h/1000,0);SP.phiE=A.phi;SP.obj.rotation.set(0,0,-A.th);thin=1;}
  else if(P==='burn'){thr=1;thin=1;SP.phiE+=dt*.02;if(SP.pt>3.4)spGo('cruise');}
  else if(P==='cruise'||P==='cruiseHome'){const t=spEase(Math.min(1,SP.pt/SP.cdur)),a=SP.cS,b=SP.cQ,c=SP.cE,u=1-t;
    SP.kpos.set(u*u*a.x+2*u*t*b.x+t*t*c.x,u*u*a.y+2*u*t*b.y+t*t*c.y,u*u*a.z+2*u*t*b.z+t*t*c.z);
    spV.set(2*u*(b.x-a.x)+2*t*(c.x-b.x),2*u*(b.y-a.y)+2*t*(c.y-b.y),2*u*(b.z-a.z)+2*t*(c.z-b.z)).normalize();SP.dir=spV.clone();SP.obj.quaternion.setFromUnitVectors(spUP,spV);
    thr=SP.pt<2.5||SP.pt>SP.cdur-2.5?.8:0;thin=1;
    if(SP.pt>SP.cdur*.45)spSayIfNew('fact'+P,P==='cruiseHome'?'Look how small the Earth is from out here! It is getting bigger and bigger.':SP.mis==='moon'?'The Moon has no air, no wind, and no rain. Footprints there can last for millions of years!':'Mars has the tallest volcano anywhere, three times taller than Mount Everest!');
    if(SP.pt>=SP.cdur){if(P==='cruise'){if(SP.mis==='mars'){spGo('entry');}else{camDip();SP.env='moon';if(SP.craft==='saturn'){spSetObj(W.lm.root);W.lm.as.position.y=0;}else spSetObj(W.ship);
        SP.L=spLandNew(SP.craft==='saturn'?{body:'moon',x:-600,h:1500,vx:28,vy:-30,g:1.62,aMax:4.5}:{body:'moon',x:-500,h:1600,vx:25,vy:-35,g:1.62,aMax:6,R:30});spGo('land');}}
      else spGo('reentry');}}
  else if(P==='entry'){const R=SP.R;R.t+=dt;const k=Math.min(1,R.t/7);SP.L=null;const h=32000*(1-k)+1500*k;SP.wpos.set(-400-3000*(1-k),h,0);heat=Math.sin(k*Math.PI);shake=heat*.4;SP.obj.rotation.set(0,0,-Math.PI/2);
    if(R.t>=7){SP.L=spLandNew({body:'mars',x:-400,h:1500,vx:20,vy:-85,g:3.71,aMax:12,drag:.0001,R:30,flop:true});spGo('land');}}
  else if(P==='land'){const L=SP.L;if(L.flop){if(L.flipT>0||SP.auto&&L.h<L.vy*L.vy/(2*(L.aMax-L.g))*1.4+250||L.h<650){L.flop=false;L.flipT=L.flipT||.001;spBtns([]);say('Flip! Engines on!');tone(330,.25,'square',.08);}}
    if(!L.flop&&!(L.flipT>0&&L.flipT<1.4)){if(SP.auto){SP.lev.set(spLandAuto(L));}else{L.thT=cx*.5;}L.thr=SP.lev.v;}
    if(L.flipT>0&&L.flipT<1.4)SP.lev.set(1);
    const n=Math.ceil(dt/.02);for(let i=0;i<n;i++)spLandStep(L,dt/n);thr=L.thr;
    if(L.body==='earth'&&W.booster===SP.obj){const k=clamp((700-L.h)/300,0,1);spLegs(W.booster,Math.max(k,.0001));W.booster.userData.fins.forEach(f=>f.rotation.z=-1.2);}
    if(L.h<=0){L.h=0;const soft=L.vy>-6.5&&Math.abs(L.vx)<5&&Math.abs(L.th)<.4,near=Math.abs(L.x)<(L.body==='earth'?60:400),on=Math.abs(L.x)<L.R;
      if(soft&&near){L.done=true;SP.lev.set(0);L.thr=0;thr=0;if(L.body==='earth'){const bon=on?2:0;spWin(on?'🎯 Perfect landing on the pad! ⭐⭐⭐⭐⭐':'✅ It landed! ⭐⭐⭐',on?'Touchdown! Right on the landing pad. Perfect!':'Touchdown! It landed safe and sound. Next time try for the middle of the circle!',3+bon);}
        else{spGo('surface');}}
      else{spBump(!soft?(L.vy<=-6.5?'Too fast!':'Too tippy!'):'Missed the landing spot!');Object.assign(L,{h:260,vy:-4,vx:0,x:clamp(L.x,-80,80)*.4,th:0,thT:0});SP.lev.set(.3);}}
    if(!L.done){if(L.h<120&&L.vy<-12)spSayIfNew('slow'+(SP.tries|0),'Slow down! Push the lever up!');}
    const tgt=L.body==='earth'?new V3(SP_LZ.x,SP_LZ.y,SP_LZ.z):new V3(0,0,0);const yo=SP.obj===W.ship?2.2:0;SP.wpos.set(tgt.x+L.x,tgt.y+L.h,tgt.z);SP.obj.position.y=yo;SP.obj.rotation.set(0,0,-L.th);}
  else if(P==='surface'){const a=SP.astro,A=W.astro;a.t+=dt;const mo=SP.L.body==='moon';A.position.x+=dt*(a.t<4?1.2:0);
    if(a.hop>0){a.hop+=dt*(mo?1.1:2.2);A.position.y=Math.sin(Math.min(Math.PI,a.hop))*(mo?2.4:.7);if(a.hop>=Math.PI){a.hop=0;A.position.y=0;}}else A.position.y=mo?Math.abs(Math.sin(a.t*3))*.35:0;
    A.userData.arms[1].rotation.z=a.wave>0?2.4+Math.sin(a.t*12)*.5:.1;if(a.wave>0)a.wave-=dt;A.rotation.y=.6;
    if(a.t>5&&SP.btnK.indexOf('leave')<0){spBtns(['hop','wave','leave'],'leave');}}
  else if(P==='leave'){const k=SP.pt,up=.5*14*k*k;thr=1;if(SP.craft==='saturn'){W.lm.as.position.y=up;W.lm.pa.visible=true;spPlumeSet(W.lm.pa,1,0);}else SP.obj.position.y=2.2+up;if(k>4.5)spGo('cruiseHome');}
  else if(P==='reentry'){const R=SP.R;R.t+=dt;const k=Math.min(1,R.t/7.5),hk=Math.exp(-k*3.2),kind=SPC[SP.craft].home;heat=Math.sin(Math.min(1,k*1.15)*Math.PI)*.95;shake=heat*.5;
    if(kind==='splash'){SP.wpos.set(SP_SEA.x-60000*(1-k)-1500*k,9000+61000*hk,SP_SEA.z);SP.obj.rotation.set(0,0,.5*(1-k));W.cap.glow.material.opacity=heat*.8;if(R.t>=7.5){SP.R={t:0,vy:-120,h:9000,chute:0};spGo('chutes');}}
    else if(kind==='glide'){SP.wpos.set(SP_RWY.x0-100000*(1-k)-14000*k,3200+60000*hk,SP_RWY.z+600*k);SP.obj.rotation.set(0,0,-Math.PI/2+.7*(1-k)+.15*k);SP.obj.rotation.order='YXZ';
      if(R.t>=7.5){SP.G={x:-14000,z:600,h:3200,v:150,gam:-.21,psi:-.04,done:false};spGo('glide');}}
    else{SP.wpos.set(SP_LZ.x-30000*(1-k)-500*k,1800+58000*hk,SP_LZ.z);SP.obj.rotation.set(0,0,-Math.PI/2);SP.obj.position.y=2.2;
      if(R.t>=7.5){SP.L=spLandNew({body:'earth',x:-500,h:1800,vx:30,vy:-90,g:9.8,aMax:24,drag:.00012,R:33,flop:true});spGo('land');}}}
  else if(P==='chutes'){const R=SP.R;if(SP.auto||R.h<4200)R.chute=R.chute||1;const tv=R.chute?-9:-120;R.vy+=(tv-R.vy)*Math.min(1,dt*(R.chute?1.2:.5));
    if(R.chute&&!W.cap.ch.visible){W.cap.ch.visible=true;W.cap.ch.scale.set(.1,.1,.1);spBtns([]);say('Parachutes open! Nice and slow now.');puff(.5,.5,900);}
    if(W.cap.ch.visible){const s=W.cap.ch.scale.x;W.cap.ch.scale.setScalar(Math.min(1,s+dt*.7));}
    const w=R.chute?(R.h>600?40:R.h>120?10:2):6;R.h+=R.vy*dt*w;SP.warp=w;W.cap.glow.material.opacity=0;SP.obj.rotation.set(0,0,0);SP.wpos.set(SP_SEA.x,SP_SEA.y+Math.max(0,R.h),SP_SEA.z);
    if(R.h<=0&&!R.done){R.done=true;W.ground.ring.material.opacity=.9;W.ground.ring.scale.setScalar(2);puff(.8,1.2,300);spWin('🌊 Splashdown! Welcome home! ⭐⭐⭐⭐','Splashdown! The capsule landed in the ocean, right by the spaceport. A boat is coming to pick us up. Welcome home!',4);}}
  else if(P==='glide'){const G=SP.G;let gT,pr;if(SP.auto){const d=-G.x,hD=Math.max(0,d)*Math.tan(.21);gT=G.h<70?-.02-G.h*.0016:clamp(-.21-(G.h-hD)*.0015,-.34,-.05);pr=clamp(-G.z*.0012-G.psi*1.5,-.3,.3);}
    else{gT=G.h<90?-.21+(cy+1)*.2:clamp(-.21+cy*.2,-.34,0);pr=cx*.3;}
    G.gam+=clamp(gT-G.gam,-.45*dt,.45*dt);G.psi+=pr*dt;const v=G.v;G.v+=(-9.8*Math.sin(G.gam)-9e-5*v*v)*dt;G.x+=v*Math.cos(G.gam)*Math.cos(G.psi)*dt;G.z+=v*Math.cos(G.gam)*Math.sin(G.psi)*dt;G.h+=v*Math.sin(G.gam)*dt;
    if(G.h<300)spSayIfNew('gear','Wheels down!');if(G.h<120&&!SP.auto)spSayIfNew('flare','Pull the stick back gently, nose up, to land softly!');
    if(G.h<=0&&!G.done){const sink=-G.v*Math.sin(G.gam),onR=G.x>-50&&G.x<SP_RWY.len&&Math.abs(G.z)<50;
      if(onR&&sink<7){G.done=true;G.h=0;}else{spBump(onR?'Too hard!':'That was not the runway!');Object.assign(G,{x:-5000,z:0,h:1150,v:150,gam:-.21,psi:0});}}
    if(G.done){G.h=0;G.gam=0;G.v=Math.max(0,G.v-dt*4.5);if(G.v<=0&&SP.phase==='glide')spWin('🛬 The Space Plane landed on the runway! ⭐⭐⭐⭐','Wheels stop! The Space Plane landed on the runway, just like an airplane. Welcome home!',4);}
    SP.wpos.set(SP_RWY.x0+G.x,SP_RWY.y+G.h+3.2,SP_RWY.z+G.z);SP.obj.rotation.order='YXZ';SP.obj.rotation.set(0,-G.psi,-Math.PI/2+G.gam+.16);}
  /* engines, flames, smoke, sound */
  const A=SP.A;SP.thrV+=(thr-SP.thrV)*Math.min(1,dt*6);spPlumes(SP.thrV,thin);spSmoke(dt,thr);
  W.glow.visible=heat>.02;if(W.glow.visible){const orb=SP.obj===W.orbiter.pivot,L=orb?36:spObjL(),R=orb?5.5:spObjR();W.glow.scale.set(R*1.6,L*.6,R*1.6);W.glow.rotation.copy(SP.obj.rotation);
    W.glow.position.set(0,orb?0:L*.5,0).applyEuler(SP.obj.rotation).add(SP.obj.position);W.glow.material.opacity=heat*(.3+Math.random()*.12);}
  SP.shake=shake;const air=SP.env==='ground'||SP.env==='mars'?1:.3;try{engine(SP.thrV*.55*air+heat*.3,260+SP.thrV*500*air,SP.thrV*.09*air,30+SP.thrV*8);}catch(e){}
  spHudUpd();spCam(dt);spEnvUpd(dt);}
function spSayIfNew(k,t){if(SP.said[k])return;SP.said[k]=1;say(t);}
function spObjL(){const o=SP.obj,W=SPW;if(SP.M&&o===SP.M.root)return SP.M.L;return o===W.lm.root?7:o===W.csm.root?21:o===W.cap.root?4:o===W.ship?52:o===W.booster?48:o===W.orbiter.pivot?38:60;}
function spObjR(){const o=SP.obj,W=SPW;if(SP.M&&o===SP.M.root)return SP.M.R;return o===W.lm.root?2.2:o===W.cap.root?2:o===W.ship?4.5:o===W.booster?1.85:o===W.orbiter.pivot?12:4;}
function spPlumes(t,thin){SP_PLUMES.forEach(p=>p.visible=false);const o=SP.obj,W=SPW,P=SP.phase;if(t<.02)return;
  if(SP.M&&o===SP.M.root){const A=SP.A,st=SP.M.stages,i=A?A.si:0;
    if(SP.craft==='shuttle'){spPlumeSet(SP.M.orbPl,t,thin);if(i===0){spPlumeSet(st[0].plume,t,thin);spPlumeSet(st[0].plume2,t,thin);}}
    else if(st[i])spPlumeSet(st[i].plume,t,thin);}
  else if(o===W.lm.root){if(P==='leave')spPlumeSet(W.lm.pa,t,0);else spPlumeSet(W.lm.pd,t,0);}
  else if(o===W.csm.root)spPlumeSet(W.csm.pl,t,1);else if(o===W.ship)spPlumeSet(W.ship.userData.pl,t,SP.env==='ground'?0:.7);else if(o===W.booster)spPlumeSet(W.booster.userData.pl,t,0);}
const spSV=new V3(),spSV2=new V3();
function spSmoke(dt,thr){const W=SPW,P=SP.phase;if(SP.env==='ground'){const G=W.ground;spPuffUpd(G,dt);if(thr<.05)return;
    const h=SP.wpos.y-SP_PAD_Y;if((P==='count'||P==='ascent')&&h<300){for(let i=0;i<5;i++){const s=Math.random()<.5?1:-1;spSV.set(SP.wpos.x+rnd(-6,6),SP_PAD_Y+rnd(2,10),s*rnd(20,40));spSV2.set(rnd(-6,6),rnd(1,8),s*rnd(25,55));spPuff(G,spSV,spSV2,rnd(25,45),rnd(5,9),.85,1.6);}}
    if(P==='ascent'&&h<26000){const n=h<3000?2:1;for(let i=0;i<n;i++){spSV.set(0,-6,0).applyEuler(SP.obj.rotation).add(SP.wpos);spSV.x+=rnd(-3,3);spSV2.set(rnd(-2,2),rnd(-2,2),rnd(-2,2));spPuff(G,spSV,spSV2,Math.min(160,12+h*.004)*(SP.M.R/5+.6),rnd(8,14),.7,1);}}
    if(P==='land'&&SP.L&&SP.L.h<60){const L=SP.L;for(let i=0;i<3;i++){spSV.set(SP.wpos.x+rnd(-4,4),SP_LZ.y+1,SP.wpos.z+rnd(-4,4));spSV2.set(rnd(-30,30),rnd(1,5),rnd(-30,30));spPuff(G,spSV,spSV2,rnd(10,18),rnd(2,4),.6*(1-L.h/60),1.5);}}}
  else if(SP.env==='moon'||SP.env==='mars'){const B=SP.env==='moon'?W.moon:W.mars;spPuffUpd(B,dt);if(thr<.05||!SP.L||SP.L.h>40)return;
    for(let i=0;i<2;i++){spSV.set(SP.wpos.x+rnd(-3,3),.6,rnd(-3,3));spSV2.set(rnd(-25,25),rnd(0,3),rnd(-25,25));spPuff(B,spSV,spSV2,rnd(6,12),rnd(1.5,3),.55,1.3);}}}

/* ---------- read-outs ---------- */
function spHudUpd(){const P=SP.phase;let txt='';const mi=m=>m<1609?Math.round(m*3.28/10)*10+' ft':(m/1609).toFixed(m<16090?1:0)+' mi',mph=v=>Math.round(Math.abs(v)*2.237).toLocaleString()+' mph';
  if(P==='ascent'||P==='count'||P==='orbit'||P==='burn'){const A=SP.A,h=A.r-SP_REm,v=Math.hypot(A.vr,A.vt);txt='⬆ '+mi(h)+' · '+mph(v);
    const vo=Math.sqrt(SP_GM/A.r);$('spOrb').querySelector('i').style.width=clamp(A.vt/vo,0,1)*100+'%';$('spOrb').querySelector('span').textContent=P==='orbit'?'🌍 In orbit!':'🌍 Orbit speed '+Math.round(clamp(A.vt/vo,0,1)*100)+'%';
    $('spFuel').querySelector('i').style.height=A.fuel*100+'%';$('spStage').classList.toggle('dim',!A.wait);spDial(A);}
  else if(P==='land'){const L=SP.L;txt='⬇ '+mi(L.h)+' · '+mph(L.vy)+'  🎯 '+(Math.abs(L.x)<L.R?'✅':(L.x<0?'▶ ':'◀ ')+mi(Math.abs(L.x)));$('spStat').classList.toggle('warn',L.h<200&&L.vy<-8&&!L.flop);}
  else if(P==='glide'){const G=SP.G;txt='⬇ '+mi(G.h)+' · '+mph(G.v)+'  🛬 '+(G.x<0?mi(-G.x):'on the runway');$('spStat').classList.toggle('warn',G.h<60&&-G.v*Math.sin(G.gam)>7);}
  else if(P==='chutes'){txt='⬇ '+mi(SP.R.h)+' · '+mph(SP.R.vy);}
  else if(P==='reentry'||P==='entry'){txt='🔥 '+mi(SP.wpos.y);}
  if(P!=='land'&&P!=='glide')$('spStat').classList.remove('warn');$('spStat').textContent=txt;}
/* the lean dial: a ghost rocket shows the good lean, the white one is yours */
function spDial(A){const c=$('spDial');if(c.classList.contains('hide'))return;const g=c.getContext('2d'),w=c.width,r=w/2;g.clearRect(0,0,w,w);
  const rk=(a,col,dash)=>{g.save();g.translate(r,r*1.12);g.rotate(a);g.strokeStyle=col;g.fillStyle=dash?'transparent':col;g.lineWidth=8;if(dash)g.setLineDash([12,10]);g.beginPath();g.moveTo(0,-r*.82);g.lineTo(14,-r*.52);g.lineTo(14,r*.1);g.lineTo(-14,r*.1);g.lineTo(-14,-r*.52);g.closePath();if(dash)g.stroke();else g.fill();g.restore();};
  g.fillStyle='#5cd37f';g.fillRect(0,r*1.55,w,w);g.fillStyle='#2c79a8';g.fillRect(r*1.15,r*1.55,w,w);const t=spGuide(A),d=A.th-t;rk(t,'#7cf0a6',true);rk(A.th,Math.abs(d)<.18?'#7cf0a6':'#ffffff',false);
  g.fillStyle='#fff';g.font='800 30px system-ui';g.textAlign='center';if(!SP.auto&&A.r-SP_REm>2000)g.fillText(d<-.18?'➡':d>.18?'⬅':'👍',r,r*.42);}

/* ---------- camera ---------- */
function spCam(dt){const o=SP.obj;if(!o)return;const P=SP.phase,L=spObjL(),R=spObjR();
  if(P==='cruise'||P==='cruiseHome'){const d=SP.dir||spUP,side=spV2.copy(spUP).cross(d).normalize(),up=new V3().crossVectors(d,side),a=SP.pt/SP.cdur*Math.PI*.9+.3,D=L*3.6;
    cam.position.copy(d).multiplyScalar(-Math.cos(a)*D).addScaledVector(side,Math.sin(a)*D).addScaledVector(up,D*.25);spV.copy(d).multiplyScalar(L*.5);cam.lookAt(spV);SP.lens=50;return;}
  const c=SP.camC.set(0,L*.5,0).applyEuler(o.rotation).add(o.position);let v=SP.view;
  if(P==='pick'){const a=.25+Math.sin(SP.t*.12)*.75,D=L*2.4+30;   /* from the harbor side, so the Boston skyline stands behind the rocket */cam.position.set(Math.cos(a)*D,L*.32,Math.sin(a)*D);cam.lookAt(0,L*.48,0);SP.lens=45;return;}
  if(P==='glide'||(P==='reentry'&&o===SPW.orbiter.pivot)){const G=SP.G,ps=G?G.psi:0;cam.position.set(-Math.cos(ps)*78,24,-Math.sin(ps)*78+(P==='reentry'?60:0));cam.lookAt(Math.cos(ps)*300,-40,Math.sin(ps)*300);SP.lens=52;return;}
  if(P==='surface'){const A=SPW.astro.position;cam.position.set(A.x+9,A.y+4.5,A.z+24);cam.lookAt(A.x-5,A.y+2+L*.12,A.z-2);SP.lens=46;return;}
  if(P==='leave'){const up=SP.craft==='saturn'?SPW.lm.as.position.y:SP.obj.position.y,D=L*2.6+22+up*.5;cam.position.set(D*.55,L*.3+6+up*.6,D);cam.lookAt(4,L*.4+up,0);SP.lens=50;return;}
  if((P==='orbit'||P==='burn')&&v==='side'){const D=L*2.6;cam.position.set(c.x-D*.55,c.y+D*.5,c.z+D*.75);cam.lookAt(c.x+D*.1,c.y-D*.35,c.z);SP.lens=55;}
  else if(P==='chutes'||P==='done'&&SP.obj===SPW.cap.root){const ch=SPW.cap.ch.visible;cam.position.set(ch?95:28,ch?8:2,ch?30:8);cam.lookAt(0,ch?16:1.5,0);   /* from the sea side: the island and the city behind */SP.lens=50;}
  else if(v==='pad'&&SP.env==='ground'&&(P==='pad'||P==='count'||P==='ascent')){spV.set(380,22,170).sub(SP.wpos).add(new V3(0,SP_PAD_Y,0));cam.position.copy(spV);cam.lookAt(c);SP.lens=P==='ascent'?Math.max(30,50-(SP.wpos.y)/120):50;}
  else if(P==='ascent'&&v==='side'&&SP.env==='ground'){/* above and on the sea side, looking down and back: Boston and the harbor below */
    const D=L*2.7;cam.position.set(c.x+D*.45,c.y+D*.55,c.z+D*.75);cam.lookAt(c.x-D*.12,c.y-D*.3,c.z);SP.lens=52;}
  else if(v==='close'){spV.set(R*2.4,L*.93,R*2.6).applyEuler(o.rotation).add(o.position);cam.position.copy(spV);spV2.set(0,L*.1,0).applyEuler(o.rotation).add(o.position);cam.lookAt(spV2);SP.lens=64;}
  else{const D=(P==='land'?L*2.6+40+Math.min(SP.L.h*.12,220):P==='chutes'?(SPW.cap.ch.visible?75:30):P==='reentry'||P==='entry'?L*3:L*2.4);
    cam.position.set(c.x+D*.2,c.y-D*.05+(P==='land'?D*.22:0),c.z+D);cam.lookAt(c);SP.lens=50;}
  if(SP.shake>0){cam.position.x+=(Math.random()-.5)*SP.shake*L*.012;cam.position.y+=(Math.random()-.5)*SP.shake*L*.012;}}
function spNextView(){const P=SP.phase;if(P==='pick')return;const ok=['side','close'];if(SP.env==='ground'&&(P==='pad'||P==='count'||P==='ascent')&&SP.wpos.y<5000)ok.unshift('pad');
  const i=ok.indexOf(SP.view);SP.view=ok[(i+1)%ok.length];msg({pad:'🎥 From the ground',side:'🎥 Side view',close:'📷 Camera on the rocket'}[SP.view],2000);}

/* ---------- scenery per frame ---------- */
const spCA=new THREE.Color(),spCB=new THREE.Color();
/* the Boston sky and haze are shared with every other mode: keep the real ones, put them back on the way out */
function spSkySave(){if(SP.sky0)return;SP.sky0={top:skyU.top.value.clone(),mid:skyU.mid.value.clone(),hor:skyU.hor.value.clone(),glow:skyU.glow.value.clone(),fog:world.fog.color.clone(),den:world.fog.density};}
function spSkyRestore(){const s=SP.sky0;if(!s)return;skyU.top.value.copy(s.top);skyU.mid.value.copy(s.mid);skyU.hor.value.copy(s.hor);skyU.glow.value.copy(s.glow);world.fog.color.copy(s.fog);world.fog.density=s.den;SP.sky0=null;}
function spEnvUpd(dt){const W=SPW,cr=W.craft;
  if(SP.env==='ground'){const G=W.ground,h=Math.max(0,SP.wpos.y),t=clamp(h/45000,0,1),tt=Math.pow(t,.55);spSkySave();const s0=SP.sky0;
    /* Boston's own golden-hour sky turns dark blue, then black, as the rocket climbs; the haze thins so the city stays in view below */
    const k1=clamp(h/5000,0,1),sb=(v,a,b,k)=>v.copy(a).lerp(spCA.set(b[0]).convertSRGBToLinear(),k1).lerp(spCB.set(b[1]).convertSRGBToLinear(),k);   /* golden hour, then clear blue, then black */
    sb(skyU.top.value,s0.top,['#2b62c0','#01020a'],tt);sb(skyU.mid.value,s0.mid,['#5e98dc','#06122e'],tt);sb(skyU.hor.value,s0.hor,['#b4d2f2','#3d6cb0'],t);
    skyU.glow.value.copy(s0.glow).multiplyScalar((1-k1*.6)*(1-t*.5));sb(world.fog.color,s0.fog,['#b4d2f2','#5d86c0'],t);world.fog.density=LOOK.fog/(1+h/2500);
    WU.uT.value+=dt;sunFollow(SP_BOS.x+SP.wpos.x,0,SP_BOS.z+SP.wpos.z,h<500?420:900);
    cr.sun.color.copy(C(LOOK.sun));cr.sun.position.copy(SD).multiplyScalar(100);cr.sun.intensity=2.4;
    G.stars.material.opacity=clamp((h-14000)/22000,0,1);G.stars.visible=G.stars.material.opacity>0;
    if(G.ring.material.opacity>0){G.ring.material.opacity=Math.max(0,G.ring.material.opacity-dt*.25);G.ring.scale.multiplyScalar(1+dt*.9);}
    cr.hemi.intensity=.75-.4*t;cr.hemi.color.set('#d6e8ff');
    const gl=SP.phase==='glide'&&SP.G&&!SP.G.done;G.rings.forEach(r=>{r.visible=gl&&r.position.x>SP.wpos.x+30;r.material.opacity=.6+.3*Math.sin(SP.t*4);});G.lzb.visible=SP.phase==='land';}
  else{cr.sun.color.set(0xffffff);cr.sun.position.copy(SP_SUN).multiplyScalar(100);cr.sun.intensity=1.7;}
  if(SP.env==='space'){const S=W.space;S.earthG.rotation.z=SP.phiE;S.clouds.rotation.y+=dt*.002;cr.hemi.intensity=.28;cr.hemi.color.set('#9fb8e0');}
  else if(SP.env!=='ground'){cr.hemi.intensity=SP.env==='mars'?.6:.22;cr.hemi.color.set(SP.env==='mars'?'#f2c7a0':'#c8d0e0');const B=SP.env==='moon'?W.moon:W.mars;B.bc.material.opacity=SP.phase==='land'?.22:0;B.tg.visible=SP.phase==='land'||SP.phase==='surface';}
  cr.fl.intensity=SP.thrV*(SP.env==='space'?1:3);cr.fl.position.set(0,-6,0).applyEuler(SP.obj?SP.obj.rotation:new THREE.Euler());}

/* ---------- drawing: the far scene first with its own camera, then the spacecraft ---------- */
const spEC=new THREE.PerspectiveCamera(50,1,1,1000);let spEmpty=null;
function spScene(){renderer.autoClearColor=true;if(!SP.on||!SP.built)return spEmpty||(spEmpty=new THREE.Scene());const W=SPW,ec=spEC;
  ec.fov=cam.fov;ec.aspect=cam.aspect;ec.quaternion.copy(cam.quaternion);let S;
  if(SP.env==='space'){ec.position.copy(cam.position).multiplyScalar(.001).add(SP.kpos);ec.near=.5;ec.far=2.2e6;S=W.space.S;}
  else if(SP.env==='ground'){/* Boston itself: spaceport metres plus where the pad sits on the map */
    ec.position.copy(cam.position).add(SP.wpos);ec.position.x+=SP_BOS.x;ec.position.z+=SP_BOS.z;ec.near=clamp(ec.position.y*.1,1,6000);ec.far=450000;S=world;
    sky.position.copy(ec.position);sunSpr.position.copy(ec.position).addScaledVector(SD,10500);W.ground.stars.position.copy(ec.position);}
  else{ec.position.copy(cam.position).add(SP.wpos);ec.near=1;ec.far=200000;S=SP.env==='moon'?W.moon.S:W.mars.S;
    if(SP.env==='mars')W.mars.sky.position.copy(ec.position);}
  ec.updateProjectionMatrix();ec.updateMatrixWorld();renderer.render(S,ec);renderer.autoClearColor=false;
  cam.near=Math.max(.2,spObjL()*.004);cam.far=60000;cam.updateProjectionMatrix();return W.craft.S;}

/* ---------- enter / leave ---------- */
function spEnter(){SP.on=true;SP.id++;const id=SP.id;spHud();
  const go=()=>{SPW.ground.root.visible=true;$('spHud').classList.remove('hide');SP.camb=false;SP.near0=cam.near;SP.far0=cam.far;spAutoSet(false);$('msg').style.opacity=0;spGo('pick');};
  if(!SP.built){$('load').textContent='🚀 Getting the spaceport ready…';$('load').classList.add('on');setTimeout(()=>{try{if(SP.on&&SP.id===id){spBuildAll();SP.built=true;go();}}finally{$('load').classList.remove('on');$('load').textContent='🚂 Getting the train ready…';}},80);}else go();}
function spLeave(){SP.on=false;SP.id++;renderer.autoClearColor=true;spSkyRestore();if(SPW.ground)SPW.ground.root.visible=false;const h=$('spHud');if(h)h.classList.add('hide');$('spPick')&&$('spPick').classList.add('hide');SP.phase='';
  cam.near=SP.near0||1;cam.far=SP.far0||14000;cam.updateProjectionMatrix();try{engine(0,200,0,40);}catch(e){}}

/* ---------- keys on a computer ---------- */
function spPrimary(){if(SP.phase==='pick'){$('spGo').click();return;}if(SP.phase==='ascent'&&SP.A&&SP.A.wait){spStage();return;}const g=document.querySelector('#spBtns .spb.glow')||document.querySelector('#spBtns .spb');if(g)g.click();}
keyTap[' ']=(o=>e=>{if(typeof mode!=='undefined'&&mode==='spaceport')spPrimary();else if(o)o(e);})(keyTap[' ']);
keyTap.Enter=(o=>e=>{if(typeof mode!=='undefined'&&mode==='spaceport')spPrimary();else if(o)o(e);})(keyTap.Enter);
keyTap.l=(o=>e=>{if(typeof mode!=='undefined'&&mode==='spaceport'){if(!$('spAuto').classList.contains('hide'))spAutoSet(!SP.auto);}else if(o)o(e);})(keyTap.l);
keyTap.p=(o=>e=>{if(typeof mode!=='undefined'&&mode==='spaceport'){if(!$('spAuto').classList.contains('hide'))spAutoSet(!SP.auto);}else if(o)o(e);})(keyTap.p);
keyTap.v=(o=>e=>{if(typeof mode!=='undefined'&&mode==='spaceport')spNextView();else if(o)o(e);})(keyTap.v);
window.__sp={SP,SPW,spGo,spTestClimb,spOrbEl,spGuide};
