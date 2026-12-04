'use strict';
/* =====================================================================
   steam.js : the Old-Time Train. A 1950s steam train from Boston to
   Cleveland on the old Water Level Route: Worcester, Springfield, the
   Berkshire hills, Albany, the Erie Canal, Buffalo and Lake Erie.
   This file: the route, the driving, the cameras, walking through the
   cars, the captions and the sounds.
   steam_world.js builds the scenery (otBuildWorld).
   steam_cars.js builds the trains and their insides (otBuildTrain, otBuildFreight).
   ===================================================================== */
let oldt=null;
const OT={d:60,v:0,view:'out',next:1,dwell:0,done:false,said:{},fid:0,walk:false,wi:0,yaw:0,pitch:0,ch:0,ck:0,sm:0,bt:0,wp:null,wl:null};
const OTEND=12400,OTTB=5.5,OTMPH=1.8;
const OTST=[{n:'Boston',d:60,say:'South Station, Boston.'},
  {n:'Worcester',d:1500,say:'Worcester, Massachusetts.',fact:'People are getting on with their suitcases.'},
  {n:'Springfield',d:3300,say:'Springfield, Massachusetts.',fact:'Basketball was invented here!'},
  {n:'Albany',d:5400,say:'Albany, New York.',fact:'The engine is thirsty. It drinks water to make steam.'},
  {n:'Syracuse',d:7400,say:'Syracuse, New York.',fact:'The mail car picks up bags of letters.'},
  {n:'Buffalo',d:9600,say:'Buffalo, New York.',fact:'A giant waterfall is near here.'},
  {n:'Cleveland',d:OTEND,say:'Cleveland, Ohio. Union Terminal.'}];
/* stations the train rolls through with a wave and a whistle */
const OTPASS=[['Framingham',800],['Pittsfield',4400],['Schenectady',5850],['Utica',6600],['Rochester',8500],['Erie',11000]];
/* [from, to, kind]  kinds: city, town, woods, farm, hills, tunnel, bridge, canal, lake, mill */
const OTZ=[[-300,450,'city'],[450,1150,'town'],[1150,1350,'woods'],[1350,1650,'city'],[1650,2500,'farm'],[2500,3100,'woods'],[3100,3450,'city'],[3450,3600,'bridge'],
  [3600,4150,'hills'],[4150,4330,'tunnel'],[4330,4900,'hills'],[4900,5040,'farm'],[5040,5190,'bridge'],[5190,5550,'city'],[5550,6000,'town'],[6000,7200,'canal'],[7200,7600,'city'],
  [7600,8300,'farm'],[8300,8700,'town'],[8700,9350,'farm'],[9350,9850,'city'],[9850,10700,'lake'],[10700,11200,'town'],[11200,11900,'lake'],[11900,12150,'mill'],[12150,12800,'city']];
/* top speed in mph by stretch: slow up the hills, fastest along the lake */
const OTLIM=[[450,45],[3600,65],[4900,45],[9850,70],[11900,80],[1e9,50]],otLim=d=>{for(const q of OTLIM)if(d<q[0])return q[1];return 50;};
/* Things to see and learn. [distance, side offset (minus = left, plus = right, 0 = on the track), key, emoji, words, spoken]
   steam_world.js must build the thing named by "key" at that distance and side. */
const OTSIGHT=[
  [330,-40,'watertower','💧','Water tower','A water tower. Steam engines drink lots and lots of water.'],
  [620,30,'crossing','🚗','Ding ding ding!','A railroad crossing. The cars stop. The train goes first.'],
  [1000,-60,'diner','🍔','A diner','A shiny diner. Hamburgers and milkshakes!'],
  [1240,40,'deer','🦌','Deer in the woods','Shh. Deer in the woods. One, two, three deer.'],
  [1800,-70,'barn','🐄','A big red barn','A big red barn. The cows say moo. Count the cows. One, two, three, four.'],
  [2050,50,'tractor','🚜','A green tractor','A green tractor in the field. It goes slow. We go fast.'],
  [2300,-60,'horses','🐎','Horses','Horses running! Two brown horses and one white horse.'],
  [2600,36,'coveredbridge','🌉','A covered bridge','A covered bridge. It has a roof, like a little house.'],
  [2880,-50,'drivein','🎬','Drive-in movie','A drive-in movie. People watch from their cars.'],
  [3545,0,'riverbridge','🌊','Over the river','Over the wide river on a big bridge. Look down. Boats!'],
  [3700,0,'stateline1','⛰️','Going UP the hills','Mountains! The engine works hard going up. Chuff, chuff, chuff.'],
  [3950,-90,'lookout','🌲','Tall pine trees','Tall, tall pine trees. And a little cabin with smoke.'],
  [4170,0,'tunnelin','🚇','Into the tunnel','Into the tunnel. It is dark. Blow the whistle!'],
  [4425,0,'tunnelout','☀️','Out of the tunnel','Out of the tunnel. Hello, sunshine!'],
  [4600,60,'nysign','🗽','New York! State 2','A new state. New York. That is state number two.'],
  [4760,-70,'campfire','🏕️','Going DOWN','Now we roll down the hill. Down, down, down. Look, a camp fire.'],
  [5050,0,'hudson','🚢','The Hudson River','The Hudson River. A big steam boat with a paddle wheel.'],
  [5700,50,'factory','🏭','A factory','A factory with a tall chimney. They build train engines here.'],
  [6150,-36,'canalboat','🫏','The Erie Canal','The Erie Canal. A mule pulls the boat. Slow, slow, slow.'],
  [6400,40,'freightwave','🚃','A freight train','A freight train. Count the cars. And a red caboose at the end!'],
  [6900,-40,'lock','🚤','A canal lock','A canal lock. The water lifts the boat UP, like an elevator.'],
  [7120,50,'airfield','✈️','An old airplane','An airplane with spinning propellers. Planes were slow back then.'],
  [7750,-60,'windmill','🌾','A windmill','A windmill. The wind makes it spin round and round.'],
  [8000,50,'orchard','🍎','Apple trees','Apple trees. Red apples. Crunch!'],
  [8800,-56,'schoolbus','🚌','A yellow school bus','A yellow school bus at the crossing. Wave hello!'],
  [9150,150,'niagara','💦','Niagara Falls','Niagara Falls. A giant waterfall. The water falls DOWN.'],
  [9900,60,'lakesign','🌊','Lake Erie','Lake Erie. It is so big it looks like the sea.'],
  [10150,90,'lighthouse','🗼','A lighthouse','A lighthouse. Its light tells the ships where to go.'],
  [10400,-50,'vineyard','🍇','Grapes','Grapes growing in rows. Grapes are purple.'],
  [10760,-50,'pasign','🔔','Pennsylvania! State 3','A new state. Pennsylvania. That is state number three.'],
  [11300,140,'freighter','🚢','A long ship','A long, long ship on the lake. It carries rocks to make steel.'],
  [11560,-50,'ohsign','🌰','Ohio! State 4','Ohio! State number four. One, two, three, four states.'],
  [11790,0,'towerfar','🏙️','The tall tower','Look far ahead. A tall, tall tower. That is Cleveland!'],
  [11950,-70,'steelmill','🔥','Steel mills','Steel mills. Fire makes the steel hot and orange. Steel makes trains.'],
  [12200,-90,'tower','🏙️','Cleveland!','Here is the big city. Cleveland! The tall tower is right beside us.']];
const otX=d=>210*Math.sin(d/1700)+70*Math.sin(d/640+2);
function otP(d,o,y){const e=.5,dx=otX(d+e)-otX(d-e),l=Math.hypot(dx,1),tx=dx/l,tz=-1/l;o=o||0;return new V3(otX(d)-tz*o,y||0,-d+tx*o);}
const otYaw=d=>Math.atan2(otX(d+.5)-otX(d-.5),-1);
const otZone=d=>{for(const z of OTZ)if(d>=z[0]&&d<z[1])return z[2];return 'woods';};
const otDark=d=>{let k=0;OTZ.forEach(z=>{if(z[2]==='tunnel')k=Math.max(k,clamp((d-z[0]+8)/40,0,1)*clamp((z[1]+8-d)/40,0,1));});return k;};

/* stand-ins so the game still runs if a builder file is missing */
function otStubTrain(){const mk=(id,name,e,len,c)=>{const g=new THREE.Group();box(3,3.4,len-1,M(c),0,2.3,0,g);return {id,name,e,g,len,stops:[{p:[0,2.6,0],look:[-5,2.4,2],e,t:name,say:name+'.'}],upd(){}};};
  const a=[mk('loco','Steam engine','🚂',16,'#22252b'),mk('tender','Tender','🪨',9,'#22252b'),mk('mail','Mail car','✉️',22,'#3f5a4a'),mk('circus','Circus car','🎪',22,'#c5221f'),mk('coach','Coach','💺',22,'#3f5a4a'),mk('diner','Dining car','🍽️',22,'#3f5a4a'),mk('sleeper','Sleeping car','🛏️',22,'#3f5a4a'),mk('obs','Observation car','🔭',22,'#3f5a4a')];a[0].stack=[0,4.6,5];a[0].eye=[.9,3.2,-4.5];return a;}
function otStubWorld(s){const gm=new THREE.MeshStandardMaterial({color:C('#587f42'),roughness:1,side:THREE.DoubleSide});s.add(strip2(d=>otP(d,-900,0),d=>otP(d,900,0),-300,OTEND+300,gm,30));rails(otP,-300,OTEND+60,0,s,1,12,.05);rails(otP,-300,OTEND+60,OTTB,s,1,12,.05);return {upd(){}};}

function otBuild(){
  const s=new THREE.Scene(),sky=C(HAZE);s.background=sky;s.fog=new THREE.Fog(sky,700,3900);s.environment=ENV;
  const hemi=new THREE.HemisphereLight(0xd8e8ff,0x77705f,.8),sun=new THREE.DirectionalLight(0xfff0d6,1.9);goldLights(hemi,sun);s.add(hemi,sun);const lamp=new THREE.PointLight(0xfff1cf,0,120,1.4);s.add(lamp);
  const world=(typeof otBuildWorld==='function'?otBuildWorld:otStubWorld)(s)||{upd(){}};
  const cars=(typeof otBuildTrain==='function'?otBuildTrain:otStubTrain)();cars.forEach(c=>s.add(c.g));
  const fr=typeof otBuildFreight==='function'?[otBuildFreight('freight'),otBuildFreight('streamliner')]:[];fr.forEach(L=>L.forEach(c=>s.add(c.g)));
  /* smoke: a pool of soft puffs from the smokestack */
  const st=cvs(64,64,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.6,'rgba(240,240,240,.5)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h);}),puffs=[];
  for(let i=0;i<30;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:st,transparent:true,depthWrite:false,opacity:0,fog:true}));sp.visible=false;sp.userData={life:0,dyn:true};sp.frustumCulled=false;s.add(sp);puffs.push(sp);}
  s.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
  /* the walk: every stopping place inside the train, from the engine to the last car */
  const walk=[];cars.forEach((c,ci)=>(c.stops||[]).forEach(st=>walk.push({ci,st})));
  const tagM=[];s.traverse(o=>{if(o.isSprite&&o.renderOrder===5&&o.material.depthTest===false)tagM.push(o.material);});
  oldt={tagM,scene:s,hemi,sun,lamp,sky,dome:goldDome(s),world,cars,fr,puffs,walk,pi:0};
  OT.ai=fr.map((L,i)=>({L,d:2600+i*3300,v:[20,34][i]||24,len:L.reduce((a,c)=>a+c.len,0)}));
}
/* put a row of cars on the track: front of the first car at distance d, heading dir (+1 west, -1 east) on track offset o */
function otPlace(cars,d,dir,o){let a=d;cars.forEach(c=>{const m=a-dir*c.len/2,p=otP(m,o,0),f=otP(m+dir*3,o,0),b=otP(m-dir*3,o,0);c.g.position.copy(p);c.g.rotation.set(0,Math.atan2(f.x-b.x,f.z-b.z),0);c.mid=m;a-=dir*c.len;});}
const otW=(c,q,v)=>(v||new V3()).set(q[0],q[1],q[2]).applyMatrix4(c.g.matrixWorld);

const levO=Lever($('levO'));
function otWhistle(){audioInit();[587,698,880].forEach(f=>tone(f,1.1,'triangle',.11));tone(590,1.1,'sawtooth',.03);}
$('ohorn').onclick=otWhistle;$('obell').onclick=()=>{audioInit();snd.bell();setTimeout(snd.bell,420);setTimeout(snd.bell,840);};
const otBig=capQueue(otBigNow,1700,8);
function otBigNow(e,w,ms){const b=$('tbig4');b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;clearTimeout(OT.bt);OT.bt=setTimeout(()=>{b.style.opacity=0;},ms||3400);}
function otMap(){const m=$('omap'),f=d=>((d-OTST[0].d)/(OTEND-OTST[0].d)*100);m.style.setProperty('--c','#7a4a22');m.innerHTML='<i class="ln"></i>'+OTPASS.map(q=>'<i class="dot sm" data-d="'+q[1]+'" style="left:'+f(q[1])+'%"></i>').join('')+OTST.map(s=>'<i class="dot" data-d="'+s.d+'" style="left:'+f(s.d)+'%"></i>').join('')+'<i class="me">🚂</i>';}
function otReset(){otMap();OT.dots=null;OT.mq=-1;OT.sp=-1;Object.assign(OT,{d:OTST[0].d,v:0,next:1,dwell:0,done:false,said:{},view:'out',walk:false,wi:0,yaw:0,pitch:0,wp:null,wl:null});levO.set(0);$('onext').textContent='Next: '+OTST[1].n;$('ospd').textContent='0';otWalkUI();oldt.puffs.forEach(p=>{p.visible=false;p.userData.life=0;});OT.ai.forEach((a,i)=>a.d=2600+i*3300);cam.position.copy(otP(40,-26,9));}
/* ---- walking through the train ---- */
function otWalkUI(){const w=OT.walk;$('hOt').classList.toggle('walk',w);$('owalk').textContent=w?'🚪':'🚶';$('ocar').classList.toggle('hide',!w);['oprev','onxt'].forEach(i=>$(i).classList.toggle('hide',!w));if(w&&oldt){const q=oldt.walk[OT.wi],c=oldt.cars[q.ci];$('ocar').textContent=c.e+' '+c.name;$('oprev').style.opacity=OT.wi>0?1:.35;$('onxt').style.opacity=OT.wi<oldt.walk.length-1?1:.35;}}
function otWalkTo(i,quiet){const W=oldt.walk;i=clamp(i,0,W.length-1);const was=W[OT.wi],q=W[i];OT.wi=i;OT.yaw=0;OT.pitch=0;otWalkUI();if(quiet)return;const c=oldt.cars[q.ci];
  /* between the engine, the tender and the first car there is no aisle: cut there instead of gliding through the coal */
  if(was&&was.ci!==q.ci&&Math.min(was.ci,q.ci)<2){OT.wp=null;if(typeof camDip==='function')camDip();}
  /* any other far step (round a wall, a counter or a partition) would glide the eye through it: cut the same way */
  else if(OT.wp&&typeof walkBlocked==='function'){const a=OT.wp.clone().add(otP(OT.d,0,0)),b=otW(c,q.st.p);if(walkBlocked(a,b,oldt.cars.map(x=>x.g))){OT.wp=null;if(typeof camDip==='function')camDip();}}
  if(!was||was.ci!==q.ci){tone(180,.12,'square',.05);tone(140,.16,'square',.05,.14);}else tone(520,.07,'sine',.06);
  /* show this stop's words right away: fast taps must not leave old captions waiting in line */
  otBig.flush();otBigNow(q.st.e||c.e,q.st.t||c.name,4200);say(q.st.say||c.name);}
function otWalk(on){OT.walk=on;if(on){OT.wp=null;const start=oldt.walk.findIndex(q=>oldt.cars[q.ci].id==='coach');otWalkTo(OT.said.walked?OT.wi:Math.max(0,start),true);OT.said.walked=1;const q=oldt.walk[OT.wi],c=oldt.cars[q.ci];otBig('🚶','Walk through the train!',2600);otBig(q.st.e||c.e,q.st.t||c.name,3600);say('Let us walk through the train. Tap the arrows. '+(q.st.say||''));}
  else{otBig('🎥','Outside view',2000);OT.view='out';}otWalkUI();if(typeof camBlend==='function')camBlend();}
/* walk buttons act the moment a finger touches them (a tap that slides a little is still a tap), with touch and mouse kept as fallbacks; never on click, which would count the same tap twice */
function otTap(id,fn){const el=$(id);let last=0;const go=e=>{if(e&&e.cancelable&&e.type==='touchstart')e.preventDefault();const now=performance.now();if(now-last<350)return;last=now;audioInit();if(window.__quizOpen||OT.done||!oldt)return;fn();};el.addEventListener('pointerdown',go);el.addEventListener('touchstart',go,{passive:false});}
otTap('owalk',()=>otWalk(!OT.walk));otTap('oprev',()=>{if(OT.wi>0)otWalkTo(OT.wi-1);});otTap('onxt',()=>{if(OT.wi<oldt.walk.length-1)otWalkTo(OT.wi+1);});
function otNextView(){if(window.__quizOpen)return;if(OT.walk){otWalk(false);return;}OT.view={out:'cab',cab:'nose',nose:'side',side:'out'}[OT.view];OT.yaw=0;OT.pitch=0;msg({out:'🎥 Outside view',cab:"🚂 The engineer leans out of the cab. Drag to look around",nose:'📷 Front of the engine',side:'💺 Window seat. Drag to look around'}[OT.view],2600);}
/* drag to look around when inside */
(function(){let id=null,lx=0,ly=0;canvas.addEventListener('pointerdown',e=>{if(mode!=='steam'||(!OT.walk&&OT.view==='out'))return;id=e.pointerId;lx=e.clientX;ly=e.clientY;});
  addEventListener('pointermove',e=>{if(e.pointerId!==id)return;OT.yaw=clamp(OT.yaw-(e.clientX-lx)*.006,-2.6,2.6);OT.pitch=clamp(OT.pitch-(e.clientY-ly)*.004,-.6,.6);lx=e.clientX;ly=e.clientY;});
  addEventListener('pointerup',e=>{if(e.pointerId===id)id=null;});addEventListener('pointercancel',e=>{if(e.pointerId===id)id=null;});})();

const _oe=[0,0,0],_op=new THREE.Vector3(),_ol=new THREE.Vector3(),_od=new THREE.Vector3();
/* look from eye toward target, then turn by the dragged yaw and pitch */
function otLook(eye,tgt){_od.copy(tgt).sub(eye);const r=Math.max(.01,_od.length()),y0=Math.atan2(_od.x,_od.z),p0=Math.asin(clamp(_od.y/r,-1,1)),y=y0+OT.yaw,p=clamp(p0+OT.pitch,-1.2,1.2);cam.position.copy(eye);cam.lookAt(eye.x+Math.sin(y)*Math.cos(p)*10,eye.y+Math.sin(p)*10,eye.z+Math.cos(y)*Math.cos(p)*10);}
function otUpd(dt){
  const A=OT,S=OTST[A.next],T=oldt,now=performance.now()/1000;
  if(keys.ArrowUp||keys.w)levO.set(levO.v+dt*.7);if(keys.ArrowDown||keys.s)levO.set(levO.v-dt*.9);
  let vt=A.done?0:levO.v*otLim(A.d)/OTMPH;
  if(S&&!A.done){const rem=S.d-A.d;if(A.dwell<=0)vt=Math.min(vt,Math.sqrt(Math.max(0,2*3.6*(rem-.3)))+.6);
    if(rem<1.2&&A.dwell<=0&&A.v<1.2&&levO.v>.02||rem<=.3&&A.dwell<=0){A.v=0;A.d=Math.min(A.d,S.d);
      if(A.next===OTST.length-1){A.done=true;levO.set(0);addStar(3);otBig('🎉','Yay! Cleveland!',7400);say('Yay! We made it all the way to Cleveland. What a trip! Great driving!');snd.fanfare();confetti();otWhistle();const id=++A.fid;setTimeout(()=>{if(mode==='steam'&&A.done)confetti();},1800);setTimeout(()=>{if(mode==='steam'&&A.done&&A.fid===id)setMode('menu');},8500);}
      else{A.dwell=7.5;addStar(1);snd.chime();$('onext').textContent='🚉 '+S.n;otBig('🚉',S.n,4200);if(S.fact)otBig('💡',S.fact,4200);say(S.say+' '+(S.fact||''));}}}
  if(A.dwell>0){A.dwell-=dt;vt=0;if(A.dwell<=0){A.next++;$('onext').textContent='Next: '+OTST[A.next].n;say('All aboard! Next stop, '+OTST[A.next].n+'.');otBig('🎩','All aboard! Next: '+OTST[A.next].n,3600);snd.bell();setTimeout(snd.bell,420);}}
  A.v+=clamp(vt-A.v,-7*dt,(A.v<8?1.7:2.3)*dt);if(A.v<.02&&vt===0)A.v=0;A.d+=A.v*dt;{const sp=Math.round(A.v*OTMPH);if(sp!==A.sp){A.sp=sp;$('ospd').textContent=sp;}}
  if(!A.done)OTPASS.forEach((q,i)=>{if(!A.said['p'+i]&&A.d>q[1]-40&&A.d<q[1]+40&&A.v>5){A.said['p'+i]=1;otBig('👋','Passing '+q[0],2600);say(q[0]+'. No stop here. Wave!');otWhistle();}});
  {const q=Math.floor(A.d/4);if(q!==A.mq){A.mq=q;const m=$('omap'),me=m.lastChild;if(me){me.style.left=(clamp((A.d-OTST[0].d)/(OTEND-OTST[0].d),0,1)*100)+'%';const ds=A.dots||(A.dots=m.querySelectorAll('.dot'));for(let i=0;i<ds.length;i++)ds[i].classList.toggle('on',A.d>=+ds[i].dataset.d-2);}}}
  /* place the trains */
  otPlace(T.cars,A.d,1,0);T.cars.forEach(c=>{c.g.updateMatrixWorld(true);if(c.upd)c.upd(dt,now,A.v,A.d);});
  A.ai.forEach(a=>{a.d-=a.v*dt;if(a.d<A.d-600)a.d=A.d+1900+Math.random()*1500;if(a.d>OTEND-80)a.d=OTEND-80;otPlace(a.L,a.d,-1,OTTB);a.L.forEach(c=>{if(c.upd)c.upd(dt,now,a.v,a.d);});
    if(!a.h&&a.d-A.d<260&&a.d>A.d&&otDark(A.d)<.5){a.h=1;[311,370,466].forEach(f=>tone(f,.9,'sawtooth',.04));if(!A.walk&&!A.done&&A.dwell<=0&&(A.said.ot||0)<3&&!OTSIGHT.some(m=>m[0]-A.d>-60&&m[0]-A.d<330)){A.said.ot=(A.said.ot||0)+1;otBig('🚃','A train going the other way!',2600);}}if(a.d-A.d>900)a.h=0;});
  if(T.world.upd)T.world.upd(dt,now,A.d);
  /* smoke, chuff and clickety-clack */
  const loco=T.cars[0];
  A.sm-=dt;if(A.sm<=0){A.sm=A.v>1?clamp(.42-A.v*.008,.09,.42):.7;const p=T.puffs[T.pi=(T.pi+1)%T.puffs.length];otW(loco,loco.stack||[0,4.6,5],p.position);p.userData.life=1;p.userData.s=1.6+Math.random();p.userData.vx=(Math.random()-.5)*.6;p.visible=true;}
  T.puffs.forEach(p=>{const u=p.userData;if(u.life<=0)return;u.life-=dt*.3;if(u.life<=0){p.visible=false;return;}const g=1-u.life;p.position.y+=dt*(3.2-g*1.6);p.position.x+=u.vx*dt;const sc=u.s*(1.4+g*9);p.scale.set(sc,sc,1);p.material.opacity=.75*u.life*(1-otDark(A.d)*.7);});
  if(A.v>.4){A.ch-=dt;if(A.ch<=0){A.ch=clamp(1.5/A.v,.11,.75);tone(70+Math.random()*14,.09,'sawtooth',.05);tone(1900,.05,'square',.006);}A.ck+=A.v*dt;if(A.ck>26){A.ck=0;tone(150,.035,'square',.03);tone(150,.035,'square',.03,.11);}}
  engine(.03+A.v*.002,220+A.v*14,.015+A.v*.0005,48+A.v*1.6);
  /* light and sky */
  const k=otDark(A.d);T.hemi.intensity=GOLD.h*(1-.78*k);T.sun.intensity=GOLD.s*(1-k);T.dome.visible=k<.97;WU.uT.value+=dt;T.lamp.intensity=1.6*k;T.lamp.position.copy(otP(A.d-30,OTTB/2,6));T.scene.fog.near=700-560*k;T.scene.fog.far=3600-2600*k;T.scene.fog.color.setRGB(T.sky.r*(1-k)+.02*k,T.sky.g*(1-k)+.02*k,T.sky.b*(1-k)+.03*k);T.scene.background=T.scene.fog.color;
  /* things to see */
  if(!A.done)OTSIGHT.forEach((m,i)=>{if(A.d>=m[0]-90&&!A.said[i]){A.said[i]=1;if(A.d<m[0]+60&&A.dwell<=0&&!A.walk){otBig(m[3],m[4],3800);say(m[5]);}}});
  {const N=OTST[A.next];if(N&&!A.done&&A.dwell<=0&&N.d-A.d<420&&N.d-A.d>60&&!A.said['s'+A.next]){A.said['s'+A.next]=1;otBig('🚉','Coming up: '+N.n,3200);if(!A.walk)say('Coming up, '+N.n+'.');}}
  if(!A.said.go&&A.v>3){A.said.go=1;otBig('🚂','Chuff, chuff! Off we go!',3200);}
  if(!A.said.wk&&A.d>470&&!A.walk){A.said.wk=1;otBig('🚶','Tap 🚶 to walk through the train',5200);say('Tap the walking button to walk through the train.');}
  /* place-name labels float in front of everything outside; from inside the train they must stay behind the walls */
  {const ins=A.walk||A.view==='side'||A.view==='cab';if(ins!==T.tagIn){T.tagIn=ins;for(let i=0;i<T.tagM.length;i++)T.tagM[i].depthTest=ins;}}
  /* cameras */
  if(A.walk){const q=T.walk[A.wi],c=T.cars[q.ci];otW(c,q.st.p,_op);otW(c,q.st.look||[q.st.p[0]-4,q.st.p[1],q.st.p[2]],_ol);
    /* keep the eye as an offset from the engine, so walking stays smooth while the train moves */
    const R=otP(A.d,0,0);_op.sub(R);_ol.sub(R);if(!A.wp||A.wp.distanceTo(_op)>70){A.wp=_op.clone();A.wl=_ol.clone();}else{const f=1-Math.exp(-dt*3.2);A.wp.lerp(_op,f);A.wl.lerp(_ol,f);}
    otLook(_op.copy(A.wp).add(R),_ol.copy(A.wl).add(R));return;}
  A.wp=null;const tun=k>.3;
  if(A.view==='cab'){const e=loco.eye||[-1.2,3.45,-5.45],sx=e[0]<0?-1:1;_oe[0]=e[0]+sx*.78;_oe[1]=e[1]+.1;_oe[2]=e[2]+.5;otW(loco,_oe,_op);_oe[0]=e[0]+sx*.2;_oe[1]=2.7;_oe[2]=70;otW(loco,_oe,_ol);otLook(_op,_ol);}
  else if(A.view==='nose'){_op.copy(otP(A.d+.8,0,5.3));_ol.copy(otP(A.d+70,0,2.4));otLook(_op,_ol);}
  else if(A.view==='side'){const c=T.cars.find(q=>q.id==='coach')||T.cars[2];otW(c,c.seat||[-.9,2.75,2],_op);otW(c,[-60,2.4,14],_ol);otLook(_op,_ol);}
  else{/* outside: high behind the engine looking ahead, so both sides of the line are in view; it drops into line for the tunnel before it gets there */
    let f=0;OTZ.forEach(z=>{if(z[2]==='tunnel')f=Math.max(f,clamp((A.d-(z[0]-60))/70,0,1)*clamp((z[1]+125-A.d)/70,0,1));});
    const want=otP(A.d-50+10*f,-10+(10+OTTB/2)*f,12-6.6*f);if(cam.position.distanceTo(want)>500)cam.position.copy(want);else cam.position.lerp(want,1-Math.exp(-dt*5));cam.lookAt(otP(A.d+26,8*(1-f),2+f));}
}
