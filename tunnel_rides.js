'use strict';
/* =====================================================================
   CAR RIDE: the other rides. The school bus (a class field trip, Mom comes along as a chaperone), the fire truck
   (riding with the firefighters, Dad beside her), and the ambulance (Teddy bumped his paw; she rides in the back by
   the stretcher and Mom rides up front). Each one has its own getting-on story, its own lessons on the drive, its own
   inside to sit in (look out of the bus window, the fire truck cab, the back of the ambulance), and its own ending.
   tunnel.js calls in here; the minivan stays as it was.
   ===================================================================== */
const TR_NAMES=['The black minivan','The school bus','The fire truck','The ambulance'],TR_ICON=['🚐','🚌','🚒','🚑'];
/* ---- a seated grown-up (bus driver, teacher, Mom, firefighters, EMT), facing +z ---- */
function trAdult(o){const g=new THREE.Group(),sk=M(o.skin||'#e8bf9a',{roughness:.8}),tp=M(o.top,{roughness:.8}),pn=M(o.leg||'#2a3442',{roughness:.9});
  box(.42,.55,.24,tp,0,.52,0,g);sph(.15,sk,0,.98,.02,g);if(o.hair){const h=sph(.16,M(o.hair,{roughness:.95}),0,1.02,-.02,g);h.scale.set(1,.9,.92);if(o.long){const l=sph(.15,M(o.hair,{roughness:.95}),0,.9,-.06,g);l.scale.set(1.08,1.4,.6);}}
  if(o.hat){const hm=M(o.hat,{roughness:.4});const h=sph(.19,hm,0,1.06,0,g);h.scale.set(1,.7,1.15);box(.4,.03,.46,hm,0,.98,-.02,g);}
  if(o.cap){const cm=M(o.cap,{roughness:.6});const c=sph(.16,cm,0,1.06,0,g);c.scale.set(1,.55,1);box(.2,.02,.14,cm,0,1.02,.16,g);}
  if(o.phones){const pm=M('#2a2d33',{roughness:.5});[1,-1].forEach(s=>{const e=cyl(.07,.07,.06,pm,s*.15,.98,.02,g,12);e.rotation.z=Math.PI/2;});const b=new THREE.Mesh(new THREE.TorusGeometry(.16,.015,6,16,Math.PI),pm);b.position.set(0,1.0,.02);g.add(b);}
  [1,-1].forEach(s=>{const th=box(.15,.14,.42,pn,s*.11,.28,.2,g);const sn=box(.13,.4,.13,pn,s*.11,.08,.4,g);box(.14,.08,.22,M('#1b1d22'),s*.11,-.12,.45,g);const ar=box(.1,.38,.1,tp,s*.26,.5,.08,g);ar.rotation.x=-.5;});
  if(o.stand){g.children.forEach(c=>{});}g.traverse(m=>m.frustumCulled=false);return g;}
/* ---- a teddy bear (Teddy, the ambulance's patient), lying down ---- */
function trTeddy(){const g=new THREE.Group(),f=M('#a8743e',{roughness:1}),lt=M('#e0b98a',{roughness:1}),dk=M('#2a1a10');
  const bd=sph(.2,f,0,0,0,g);bd.scale.set(1,.7,1.3);sph(.05,lt,0,.11,.05,g).scale.set(1.5,.5,1.8);const hd=sph(.15,f,0,.05,.3,g);sph(.06,lt,0,.06,.43,g);sph(.022,dk,0,.08,.48,g);[1,-1].forEach(s=>{sph(.055,f,s*.11,.13,.32,g);sph(.018,dk,s*.055,.12,.42,g);sph(.07,f,s*.17,-.02,.12,g).scale.set(1,.8,1.4);sph(.075,f,s*.09,-.04,-.28,g).scale.set(1,.8,1.4);});
  const bn=box(.1,.06,.1,M('#f4f4f4'),-.19,.02,.16,g);bn.visible=false;g.userData.band=bn;return g;}
const trGlass=()=>new THREE.MeshStandardMaterial({color:C('#bfe0f0'),roughness:.05,metalness:.2,transparent:true,opacity:.18,depthWrite:false});
/* wrap what tCar built in an 'ext' group so the inside can show alone in the seat view */
function trWrap(g){const ext=new THREE.Group();[...g.children].forEach(c=>ext.add(c));g.add(ext);g.userData.ext=ext;const I=new THREE.Group();I.visible=false;g.add(I);g.userData.inside=I;return I;}

/* ---------- the school bus: rows of green seats, big windows, the driver, the teacher, the class, Mom ---------- */
function trBus(g){const U=g.userData,I=trWrap(g),gl=trGlass(),cr=M('#e9e4d6',{roughness:.8}),fl=M('#3a3f47',{roughness:.95}),gr=M('#2f6b3a',{roughness:.55}),yl=M('#f2b51c',{roughness:.4});
  box(2.56,.08,11.3,fl,0,1.0,0,I);box(2.56,.06,11.3,cr,0,3.36,0,I);for(let z=-5;z<=5;z+=1)box(2.5,.04,.12,M('#d8d2c2'),0,3.31,z,I);
  [1,-1].forEach(s=>{const x=s*1.3;box(.06,1.0,11.3,cr,x,1.5,0,I);box(.06,.42,11.3,cr,x,3.14,0,I);box(.02,.9,11.3,gl,x+s*.03,2.45,0,I);
    for(let z=-5.5;z<=5.5;z+=.9)box(.08,.9,.1,M('#c9c3b2'),x,2.45,z,I);box(.04,.04,11.3,M('#aeb3bb',{metalness:.7}),x-s*.06,2.02,0,I);});
  /* back wall with the emergency door, front with the big windshield, dash and the driver */
  box(2.56,2.4,.06,cr,0,2.2,-5.62,I);box(1,1,.02,gl,0,2.5,-5.58,I);box(2.56,.95,.4,M('#22252b',{roughness:.6}),0,1.5,5.4,I);box(2.56,1.25,.02,gl,0,2.6,5.62,I);box(2.56,.2,.08,yl,0,3.3,5.6,I);
  const sw=cyl(.24,.24,.04,M('#15171b'),.72,2.05,4.95,I,18);sw.rotation.x=1.1;box(.6,.2,.4,M('#3a3f47'),.72,1.45,4.6,I);box(.6,.6,.1,M('#3a3f47'),.72,1.8,4.38,I);
  const dr=trAdult({top:'#2f4f7f',hair:'#9a9a9a',cap:'#1f3f6f'});dr.position.set(.72,1.42,4.45);I.add(dr);
  /* green bench seats, a row each side; the girl's row is on the door (right) side, by a window */
  const rows=[];for(let z=3.6;z>=-5;z-=1.0)rows.push(z);rows.forEach(z=>[1,-1].forEach(s=>{box(1.02,.16,.48,gr,s*.72,1.45,z,I);box(1.02,.62,.12,gr,s*.72,1.81,z-.27,I);box(1.02,.06,.12,M('#245a2f'),s*.72,2.14,z-.27,I);}));
  U.seat=rows[2];
  /* the class: kids in a few seats, the teacher standing at the front, Mom (a chaperone today) next to the girl */
  [[1,rows[1]],[1,rows[2]],[-1,rows[1]],[1,rows[3]],[-1,rows[4]],[-1,rows[0]]].forEach((q,i)=>{const k=tKid(true,i%5+1);k.position.set(q[0]*.72+(i%2?.2:-.2),1.53,q[1]+.05);I.add(k);});
  const te=trAdult({top:'#b0427a',hair:'#3a2618',long:1});te.position.set(.15,2.0,4.0);te.rotation.y=Math.PI;te.children.forEach(c=>{});I.add(te);
  const mo=trAdult({top:'#3f8aa0',hair:'#7a4a24',long:1,skin:'#f0c8a8'});mo.position.set(-.48,1.53,U.seat+.03);I.add(mo);
  U.seatEye=new V3(-1.0,2.36,U.seat+.12);U.seatYaw=-1.05;U.seatTun=-.25;U.secMin=-2.8;U.secMax=1.3;U.secWrap=0;U.doorL=new V3(-1.6,0,4.7);U.closeL=new V3(-2.2,2.5,8.4);U.lookL=new V3(-1.3,1.6,4.6);
  /* the stop arm folds out and the red lights flash when the bus stops for kids */
  U.stop=g.userData.stopSign;U.flash=[1,-1].map(s=>{const m=sph(.12,GL('#ff2a1f'),s*1.0,3.3,5.82,U.ext);m.visible=false;return m;});
  I.traverse(m=>m.frustumCulled=false);return g;}

/* ---------- the fire truck: the cab, firefighters in helmets, Dad beside her, headphones on ---------- */
function trFire(g){const U=g.userData,I=trWrap(g),gl=trGlass(),red=M('#c5221f',{roughness:.4,metalness:.3}),dk=M('#22252b',{roughness:.6}),gy=M('#5a5f68',{roughness:.7});
  box(2.44,.08,2.5,M('#3a3f47',{roughness:.95}),0,1.02,2.9,I);box(2.44,.06,2.5,M('#d8d8d8'),0,3.02,2.9,I);box(2.44,2,.06,red,0,2.0,1.64,I);
  box(2.44,.9,.35,dk,0,1.45,4.02,I);box(2.44,1.05,.02,gl,0,2.45,4.2,I);
  [1,-1].forEach(s=>{const x=s*1.22;box(.06,1.0,2.5,red,x,1.5,2.9,I);box(.06,.16,2.5,red,x,2.94,2.9,I);box(.02,.86,2.5,gl,x+s*.03,2.45,2.9,I);box(.08,.86,.1,red,x,2.45,2.95,I);});
  const sw=cyl(.22,.22,.04,M('#15171b'),.55,2.0,3.75,I,18);sw.rotation.x=1.0;
  [[.55,3.3],[-.55,3.3],[.55,2.2],[-.55,2.2]].forEach(q=>{box(.5,.14,.48,gy,q[0],1.5,q[1],I);box(.5,.75,.12,gy,q[0],1.92,q[1]-.27,I);});
  const ff=o=>trAdult(Object.assign({top:'#b89a5a',leg:'#b89a5a',skin:'#e0ac85'},o));
  const d1=ff({hat:'#141414'});d1.position.set(.55,1.57,3.32);I.add(d1);const d2=ff({hat:'#f2f2f2',skin:'#c99068'});d2.position.set(-.55,1.57,3.32);I.add(d2);
  const da=trAdult({top:'#5a6f3f',hair:'#3a2618',phones:1});da.position.set(.55,1.57,2.22);I.add(da);
  U.seatEye=new V3(-.8,2.42,2.34);U.seatYaw=-1.0;U.seatTun=-.2;U.secMin=-2.6;U.secMax=1.3;U.secWrap=0;U.doorL=new V3(-1.7,0,2.2);U.closeL=new V3(-2.3,2.7,5.2);U.lookL=new V3(-1.25,1.6,2.2);
  I.traverse(m=>m.frustumCulled=false);return g;}

/* ---------- the ambulance: a white box ambulance with a red stripe and flashing lights; inside, Teddy on the stretcher ---------- */
function tAmb(){const g=new THREE.Group(),wh=M('#f4f5f7',{roughness:.3,metalness:.2}),red=M('#d32f2f',{roughness:.35}),dk=M('#15171b',{roughness:.6}),gl=M('#18222e',{roughness:.08,metalness:.85}),hub=M('#aeb3bb',{metalness:.8,roughness:.3}),wheels=[];
  const wheel=(x,z,r,w)=>{const wg=new THREE.Group();wg.position.set(x,r,z);const t=cyl(r,r,w,dk,0,0,0,wg,14);t.rotation.z=Math.PI/2;const h=cyl(r*.55,r*.55,w+.04,hub,0,0,0,wg,8);h.rotation.z=Math.PI/2;box(w+.06,r*1.5,.1,dk,0,0,0,wg);g.add(wg);wheels.push(wg);};
  box(2.1,.85,1.1,wh,0,.95,3.25,g);box(2.2,1.35,1.5,wh,0,1.75,2.25,g);const ws=box(2.0,.8,.06,gl,0,2.1,3.0,g);ws.rotation.x=-.35;[1.11,-1.11].forEach(x=>box(.04,.6,.8,gl,x,2.1,2.3,g));
  box(2.5,2.5,4.6,wh,0,1.95,-.85,g);box(2.52,.24,4.62,red,0,1.3,-.85,g);box(2.22,.2,2.6,red,0,1.0,2.55,g);box(2.24,.3,2.7,dk,0,.55,1.0,g);
  /* AMBULANCE on the sides, mirror-writing on the hood so drivers read it in their mirror; the blue star of life */
  const star=(c,x,y,r)=>{c.save();c.translate(x,y);c.fillStyle='#1f5fbf';for(let i=0;i<3;i++){c.save();c.rotate(i*Math.PI/3);c.fillRect(-r*.22,-r,r*.44,r*2);c.restore();}c.fillStyle='#fff';c.fillRect(-r*.05,-r*.75,r*.1,r*1.5);c.beginPath();c.arc(0,-r*.35,r*.12,0,7);c.strokeStyle='#fff';c.lineWidth=r*.06;c.stroke();c.restore();};
  const side=cvs(512,256,(c,w,h)=>{c.fillStyle='#f4f5f7';c.fillRect(0,0,w,h);c.fillStyle='#d32f2f';c.font='900 64px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('AMBULANCE',w*.58,h*.3);star(c,w*.12,h*.3,46);c.fillStyle='#d32f2f';c.fillRect(0,h*.68,w,h*.1);});
  [1,-1].forEach(s=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(4.5,2.25),new THREE.MeshStandardMaterial({map:side,roughness:.4}));p.position.set(s*1.255,2.0,-.85);p.rotation.y=s*Math.PI/2;g.add(p);});
  const hood=cvs(256,64,(c,w,h)=>{c.fillStyle='#f4f5f7';c.fillRect(0,0,w,h);c.save();c.scale(-1,1);c.fillStyle='#d32f2f';c.font='900 40px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('AMBULANCE',-w/2,h/2);c.restore();});
  {const p=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.45),new THREE.MeshStandardMaterial({map:hood,roughness:.4}));p.position.set(0,1.1,3.81);g.add(p);}
  const back=cvs(256,256,(c,w,h)=>{c.fillStyle='#f4f5f7';c.fillRect(0,0,w,h);c.fillStyle='#1a222c';c.fillRect(20,40,96,70);c.fillRect(140,40,96,70);c.strokeStyle='#9aa0a8';c.lineWidth=3;c.beginPath();c.moveTo(128,0);c.lineTo(128,h);c.stroke();c.fillStyle='#d32f2f';c.fillRect(0,170,w,22);star(c,128,135,22);});
  {const p=new THREE.Mesh(new THREE.PlaneGeometry(2.48,2.48),new THREE.MeshStandardMaterial({map:back,roughness:.4}));p.position.set(0,1.95,-3.16);p.rotation.y=Math.PI;g.add(p);}
  box(1.9,.18,.4,dk,0,3.28,1.75,g);g.userData.beac=[box(.7,.16,.36,GL('#ff2a1f'),.5,3.34,1.75,g),box(.7,.16,.36,GL('#ffffff'),-.5,3.34,1.75,g)];
  [[1.15,1.42],[-1.15,1.42],[1.15,-3.08],[-1.15,-3.08]].forEach((q,i)=>{box(.18,.18,.12,GL('#ff2a1f'),q[0],3.1,q[1],g);});
  wheel(1.0,3.0,.42,.28);wheel(-1.0,3.0,.42,.28);wheel(1.05,-2.0,.45,.4);wheel(-1.05,-2.0,.45,.4);
  g.userData.lens=[[.72,1.15,3.81],[-.72,1.15,3.81]].map(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),new THREE.MeshBasicMaterial({color:0x8a8f98}));m.position.set(p[0],p[1],p[2]);g.add(m);return m;});
  [.9,-.9].forEach(x=>box(.3,.2,.06,GL('#ff2a1f'),x,1.0,-3.18,g));
  g.userData.wheels=wheels;g.userData.len=7.2;g.userData.eye=[.5,2.2,2.5];
  /* --- inside the back: cream walls, rear door windows, a side window, cabinets, the stretcher with Teddy, the bench with the EMT --- */
  const U=g.userData,I=trWrap(g),cr=M('#eef0ea',{roughness:.8}),glw=trGlass(),bl=M('#2f5f9f',{roughness:.6}),ch=M('#c9ced6',{metalness:.8,roughness:.25});
  box(2.36,.06,4.4,M('#9aa0a8',{roughness:.9}),0,.92,-.85,I);box(2.36,.06,4.4,cr,0,3.12,-.85,I);box(1.2,.03,.6,GL('#fffbe8'),0,3.08,-.9,I);
  /* back wall with two windows */box(2.36,.95,.06,cr,0,1.42,-3.05,I);box(2.36,.4,.06,cr,0,2.92,-3.05,I);box(.24,.82,.06,cr,0,2.31,-3.05,I);[1,-1].forEach(s=>{box(.17,.82,.06,cr,s*1.095,2.31,-3.05,I);box(.84,.78,.02,glw,s*.6,2.31,-3.08,I);});
  /* left wall (driver side) solid with cabinets; right wall with a window */box(.06,2.2,4.4,cr,1.18,2.02,-.85,I);
  box(.06,1.0,4.4,cr,-1.18,1.42,-.85,I);box(.06,.5,4.4,cr,-1.18,2.87,-.85,I);box(.06,.7,1.85,cr,-1.18,2.27,-2.13,I);box(.06,.7,.95,cr,-1.18,2.27,.95,I);box(.02,.7,1.6,glw,-1.21,2.27,-.4,I);
  /* front wall with a pass-through to the cab, Mom and the driver up front */box(2.36,2.2,.06,cr,0,2.02,1.37,I);box(.7,.5,.02,glw,-.4,2.3,1.33,I);
  for(let i=0;i<3;i++){box(.34,.5,1.1,M('#dfe3dc'),1.0,2.55,-2.4+i*1.15,I);box(.02,.44,1.0,M('#b8c8d8'),.83,2.55,-2.4+i*1.15,I);}
  [['#e53935',-2.6],['#43a047',-2.3],['#fdd835',-1.95],['#1e88e5',-1.6]].forEach(q=>box(.16,.16,.2,M(q[0]),1.02,2.05,q[1],I));
  {const mon=cvs(128,96,(c,w,h)=>{c.fillStyle='#0b1a14';c.fillRect(0,0,w,h);c.strokeStyle='#38e070';c.lineWidth=3;c.beginPath();let x=0;c.moveTo(0,60);[[30,60],[38,40],[44,76],[50,30],[56,60],[90,60],[96,46],[102,60],[128,60]].forEach(p=>c.lineTo(p[0],p[1]));c.stroke();c.fillStyle='#ff5a7a';c.font='22px sans-serif';c.fillText('❤',92,26);});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(.45,.34),new THREE.MeshBasicMaterial({map:mon}));m.position.set(1.14,2.25,-.2);m.rotation.y=-Math.PI/2;I.add(m);box(.08,.4,.52,dk,1.16,2.25,-.2,I);}
  /* the stretcher, a white sheet, Teddy with a bandage, buckled in with two straps */
  box(.62,.08,2.0,ch,.32,1.35,-1.25,I);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>cyl(.025,.025,.42,ch,.32+q[0]*.26,1.12,-1.25+q[1]*.85,I,6));box(.6,.12,1.95,M('#3a6fb0',{roughness:.7}),.32,1.46,-1.25,I);box(.58,.03,1.4,M('#ffffff',{roughness:.9}),.32,1.53,-1.5,I);
  const ted=trTeddy();ted.position.set(.32,1.62,-.95);ted.rotation.y=0;I.add(ted);[-1.3,-.7].forEach(z=>box(.64,.02,.08,M('#222'),.32,1.66,z,I));U.teddy=ted;
  box(.5,.45,2.0,bl,-.92,1.15,-1.4,I);box(.12,.6,2.0,bl,-1.1,1.65,-1.4,I);
  const emt=trAdult({top:'#1f3a6b',leg:'#1f3a6b',hair:'#3a2618',skin:'#c99068'});emt.position.set(-.85,1.42,-1.3);emt.rotation.y=-Math.PI/2;I.add(emt);
  {const mo=trAdult({top:'#3f8aa0',hair:'#7a4a24',long:1,skin:'#f0c8a8'});mo.position.set(-.5,1.22,2.0);g.userData.ext.add(mo);const dr=trAdult({top:'#1f3a6b',hair:'#2a1a10'});dr.position.set(.5,1.22,2.0);g.userData.ext.add(dr);
   const mo2=mo.clone(),dr2=dr.clone();I.add(mo2,dr2);}
  /* the captain's seat at the head of the stretcher, facing the back: that's where she sits */
  box(.5,.14,.48,bl,-.15,1.45,.85,I);box(.5,.7,.12,bl,-.15,1.85,1.12,I);
  U.seatEye=new V3(-.15,2.14,.78);U.seatYaw=-2.95;U.seatTun=-3.05;U.secMin=-4.4;U.secMax=-2.0;U.secWrap=1;U.doorL=new V3(0,0,-3.9);U.closeL=new V3(-1.0,2.6,-8.2);U.lookL=new V3(0,1.8,-3.2);
  g.traverse(m=>m.frustumCulled=false);return g;}

/* ---------- the stories ---------- */
const TR_INTRO={
 1:[[0,'🚌','The school bus is here!','Here comes the yellow school bus! Today my class goes on a field trip to Boston. Mom is coming too!'],[4.2,'🛑','The stop sign comes out','The red lights flash and the stop sign comes out. All the cars stop and wait.'],[8.4,'🪜','Up the big steps','I hold the rail and climb up the big steps. Hello, bus driver!'],[11.8,'💺','I sit in my seat','I sit in my seat, back against the seat, feet on the floor. Mom sits next to me.'],[15.6,'🧑‍🏫','My teacher counts','My teacher counts everybody. One, two, three, four, five... everyone is here!'],[19.6,'👀','Push the lever. Let\'s go!','Push the lever up. Let\'s look out the window on the way to Boston.']],
 2:[[0,'🚒','The fire truck!','The firefighters say we can ride in the big red fire truck! Dad is coming too.'],[4.2,'🧑‍🚒','Hello, firefighters','Hello, firefighters! They wear helmets and big strong coats.'],[8.4,'🪜','Up into the cab','Up, up, up into the cab. It is so high!'],[11.8,'🎧','Headphones on','I put on my headphones, because the truck is loud. Click, I buckle up.'],[15.6,'😊','Ready!','I am ready. I feel happy!'],[19.6,'👀','Push the lever. Let\'s go!','Push the lever up. Let\'s ride to Boston!']],
 3:[[0,'🧸','Teddy bumped his paw!','Oh no, Teddy bumped his paw! The ambulance will take Teddy to the hospital in Boston.'],[4.2,'🧑‍⚕️','The EMTs are here','The EMTs are the helpers. They are kind. They put Teddy on the stretcher, nice and gentle.'],[8.4,'🚑','In the back door','I climb in the back door so I can stay with Teddy. Mom rides up front.'],[11.8,'🔒','Click! Seat belt','Click! I buckle my seat belt. Everyone buckles up in the ambulance.'],[15.6,'🚨','Lights on!','The lights flash red and white. Wee-ooo, wee-ooo!'],[19.6,'👀','Push the lever. Let\'s go!','Push the lever up. Let\'s take Teddy to Boston.']]};
/* lessons that change for each ride (keyed by the minivan lesson's spot), and the ones only that ride has */
const TR_SWAP={
 1:{[T0+95]:['👀','I look out the bus window','I sit in my bus seat and look out the big window. I see houses.'],1000:['📣','Honk! Echo','The bus driver honks the horn. Can you hear the echo?'],1560:['😊','Still in my seat. Good riding!','I stayed in my seat the whole time. Good bus riding!']},
 2:{[T0+95]:['👀','Up high!','I sit up high in the fire truck. I can see over all the cars!'],1000:['📯','Air horn! Echo','Blast the big air horn. Can you hear the echo?'],1560:['😊','Still buckled. Good riding!','I am still buckled, with my headphones on. Good riding!']},
 3:{[T0+95]:['👀','Out the back windows','I sit by Teddy and look out the back windows. The cars are behind us.'],1000:['🚨','Siren! Wee-ooo','Turn on the siren! Can you hear the echo in the tunnel?'],1560:['🧸','Teddy is brave','I am still buckled. Teddy is being so brave.']}};
const TR_ADD={
 1:[[T0+180,'🎶','The wheels on the bus','Let\'s sing! The wheels on the bus go round and round, all the way to Boston!'],[-1600,'🚌','Buses stop a lot','A bus is big and long. The driver drives carefully and stops a lot.'],[-840,'🖐️','Hands inside','Hands and heads stay inside the bus. The windows are for looking.']],
 2:[[T0+180,'🪜','The big ladder','On top of the truck is a long ladder. It reaches way up high, to windows on tall buildings.'],[-1600,'💧','Hoses and water','The fire truck carries hoses. Firefighters spray water to put out fires.'],[-840,'🚗','Cars move over','When the lights flash, cars move over to let the fire truck go by.']],
 3:[[T0+180,'🚗','Cars move over','Look! The cars move over to let the ambulance go by. Thank you, cars!'],[-1600,'🩺','Thump thump','The EMT listens to Teddy\'s heartbeat. Thump thump. Teddy is OK!',1],[-840,'🩹','A bandage','The EMT puts a bandage on Teddy\'s paw. All better soon!',2],[1640,'🏥','The hospital','Here is the hospital. The ambulance door is right there.']]};
const TR_END=['Yay! We are in Boston. You stayed in your seat the whole way, with no crying. Great riding!','Yay! We made it to Boston for our field trip. Everyone stayed in their seats. Great bus riding!','We made it to Boston! Thank you, firefighters. You were a great fire truck rider!','We made it to the hospital in Boston! The doctors will take good care of Teddy. You were such a good helper.'];
function tLessons(v){if(!v)return TLESS;const sw=TR_SWAP[v]||{},out=TLESS.map(l=>{const s=sw[l.d];return s?Object.assign({},l,{e:s[0],w:s[1],s:s[2]}):l;});
  (TR_ADD[v]||[]).forEach(a=>{if(v===3&&a[0]===1640){out.forEach((l,i)=>{if(l.d===1640)out[i]=Object.assign({},l,{e:a[1],w:a[2],s:a[3]});});return;}out.push({d:a[0],e:a[1],w:a[2],s:a[3],ted:a[4]});});
  return out.sort((a,b)=>a.d-b.d);}
/* the ambulance's siren (the horn button) */
function trSiren(){for(let i=0;i<3;i++){tone(960,.32,'square',.05,i*.7);tone(720,.32,'square',.05,i*.7+.35);}}

/* ---------- getting on, for the bus, the fire truck and the ambulance ---------- */
function tIntro2(dt){const V=tun.veh[TU.veh],U=V.userData,K=tun.kid,t=(TU.it+=dt),IN=TR_INTRO[TU.veh];if(levU.v>.15&&t<19.6&&t>1)TU.it=19.6;
  {let k=TU.is;while(k+1<IN.length&&t>=IN[k+1][0])k++;if(k-TU.is>1)TU.is=k-1;}
  while(TU.is+1<IN.length&&t>=IN[TU.is+1][0]){const q=IN[++TU.is];tBig(q[1],q[2],q[0]>19?6000:3700);say(q[3]);if(TU.is===3)[1400,1900].forEach((f,i)=>tone(f,.07,'square',.09,i*.16));if(TU.is===4)snd.ding();if(TU.veh===3&&TU.is===4)trSiren();}
  const p=uP(TU.d,2.3,0);V.position.copy(p);V.rotation.set(0,tYaw(TU.d),0);V.visible=true;tun.flyer.visible=false;tun.veh.forEach((v,k)=>v.visible=k===TU.veh);
  if(U.ext){U.ext.visible=t<18.4;U.inside.visible=t>=18.4;}
  if(U.beac){const f=(performance.now()/160|0)%2;U.beac[0].visible=!!f;U.beac[1].visible=!f;}
  if(U.stop){const k=clamp((t-3.6)/1,0,1)*(1-clamp((t-17)/1,0,1));U.stop.rotation.y=Math.PI/2*(1-k);U.stop.position.x=1.42+.42*k;U.flash.forEach((m,i)=>m.visible=k>0&&((performance.now()/300|0)+i)%2===0);}
  V.updateMatrixWorld();const W=l=>V.localToWorld(l.clone()),doorP=W(U.doorL),from=doorP.clone().add(W(new V3(-9,0,U.doorL.z)).sub(W(new V3(0,0,U.doorL.z))).setLength(8)),w=clamp((t-.6)/3.4,0,1),c=clamp((t-8.4)/2.6,0,1);
  doorP.y=from.y=uP(TU.d,0,0).y;
  if(t<11){K.visible=true;const sw=Math.sin(t*9)*(w<1?.55:c>0&&c<1?.4:0);K.userData.legs[0].rotation.x=sw;K.userData.legs[1].rotation.x=-sw;K.userData.arms[0].rotation.x=-sw;K.userData.arms[1].rotation.x=sw;K.userData.knees.forEach((q,i)=>q.rotation.x=Math.abs(sw)*(.25+.9*Math.max(0,(i?1:-1)*Math.cos(t*9))));
    if(c<=0){K.position.lerpVectors(from,doorP,w);K.position.y+=Math.abs(Math.sin(t*9))*.04*(w<1?1:0);K.lookAt(doorP.x,K.position.y,doorP.z);if(w>=1){const vp=W(new V3(0,0,U.doorL.z));K.lookAt(vp.x,K.position.y,vp.z);}}
    else{const inP=W(U.seatEye.clone().setY(1.2));K.position.lerpVectors(doorP,inP,c*c*(3-2*c));K.position.y=doorP.y*(1-c)+inP.y*c+Math.sin(c*Math.PI)*.4;K.visible=c<.92;}}
  else K.visible=false;
  const tall=innerWidth<innerHeight,wide=W(new V3(-6.5,tall?5.5:4.2,(U.doorL.z>0?U.doorL.z+6:U.doorL.z-6))),close=W(U.closeL),k=clamp((t-7.2)/1.6,0,1),cp=wide.clone().lerp(close,k*k*(3-2*k));
  if(t<18.4){if(t<.1)cam.position.copy(cp);else cam.position.lerp(cp,1-Math.exp(-dt*4));const lk=K.visible?K.position.clone().setY(K.position.y+1):W(U.lookL);cam.lookAt(lk);}
  if(t>=19.6+.2&&levU.v>.05||t>=26){TU.phase='run';camBlend();}
  else if(t>=18.4){TU.view='seat';tSeatCam(V,dt);}
  const L=tun.lights;L.hemi.intensity=GOLD.h;L.sun.intensity=GOLD.s;L.lamp.intensity=0;L.head.intensity=0;tun.left.visible=true;tun.xr.visible=false;tun.nearTop.visible=true;
  tun.traf.forEach(tr=>{tr.d+=tr.v*dt;if(tr.d>T0+600)tr.d=T0-120;const q=uP(tr.d,-2.2,0);tr.g.position.copy(q);tr.g.rotation.set(0,tYaw(tr.d),0);});engine(.02,200,0,40);}
