'use strict';
function krPineM(sn){const m=flNeedle({color:sn?'#8fae90':'#5f8a5c'});if(sn){m.userData.flOwn=true;flSwap(m,'pine','winter');}return m;}
/* =====================================================================
   BOSTON GRAND PRIX (mode 'kart'): a kart-style race of the game's own vehicles.
   Racers: Little Green the trolley, a duck boat, the school bus, the fire truck, the black minivan and a
   helicopter on wheels. Pick one; the other five race against you.
   Tracks: Public Garden (a little loop round the swan boat pond), Storrow Drive (along the Charles, sailboats,
   the skyline and the big bridge), Logan Airport (between the parked planes, a jump off a baggage ramp),
   Blue Hills snow (hilly and slippery, pine trees, falling snow).
   Kind power-ups from the rainbow boxes: 🌈 boost, 🫧 bubble shield, 📯 honk (cars ahead move over and slow a bit),
   🍂 leaf pile dropped behind (a car that drives into it twirls gently). Nobody is knocked out; everybody gets a medal.
   Levels: little (gas by itself, the steering helps a lot, 2 laps), kid (gas by itself, some help),
   big kid (GO pedal, a little help), grown-up (GO pedal, no help, fast rivals, best lap times).
   Hidden on the Car Ride (tunnel.js TSEC): a green "Grand Prix" sign sparkles; its golden ticket starts this.
   Generic vehicles, no real logos or brands.
   ===================================================================== */
const KR={flags:null,crowd:null,fan:null,hd:null,on:false,built:false,scene:null,lv:'kid',veh:0,trk:0,race:null,t:0,hud:null,picked:false};
const KR_LV={
  little:{e:'🧸',n:'Little',a:'ages 2-4',d:'Goes by itself',auto:1,assist:.92,max:21,ai:.74,laps:2},
  kid:{e:'🎒',n:'Kid',a:'ages 5-7',d:'Goes by itself, you steer',auto:1,assist:.55,max:25,ai:.86,laps:3},
  big:{e:'🧳',n:'Big kid',a:'ages 8-12',d:'GO pedal + steering',auto:0,assist:.18,max:29,ai:.95,laps:3},
  pro:{e:'🏁',n:'Grown-up',a:'race',d:'No help. Fast rivals',auto:0,assist:0,max:34,ai:1.0,laps:3}
};
const KR_VEH=[['trolley','🚋','Little Green'],['duck','🦆','Duck Boat'],['bus','🚌','School Bus'],['fire','🚒','Fire Truck'],['van','🚐','Minivan'],['heli','🚁','Heli-Car']];
const KR_TRK=[
  {k:'garden',e:'🦢',n:'Public Garden',w:15,sky:['#7fb6e8','#e8f2fa'],ground:'#5f9a48',fog:'#cfe2ee'},
  {k:'storrow',e:'⛵',n:'Storrow Drive',w:17,sky:['#5d93d6','#f4d6a0'],ground:'#6f9a4f',fog:'#e6d8bd'},
  {k:'logan',e:'✈️',n:'Logan Airport',w:19,sky:['#6aa6e0','#dbe9f4'],ground:'#7f8a6a',fog:'#d8e3ea'},
  {k:'snow',e:'❄️',n:'Blue Hills Snow',w:16,sky:['#9bb7cf','#eef3f7'],ground:'#f2f5f8',fog:'#e9eef3'}
];
const KR_ITEMS=[['boost','🌈','Rainbow boost'],['bubble','🫧','Bubble shield'],['honk','📯','Honk'],['leaf','🍂','Leaf pile']];
const KR_SAY={
  hello:'Welcome to the Boston Grand Prix! Pick your racer.',
  ready:'Ready? Three. Two. One. Go!',
  lap2:'Lap two!',final:'Last lap!',
  boost:'Rainbow boost! Zoom!',bubble:'Bubble shield!',honk:'Honk honk! Move over please!',leaf:'Leaf pile!',
  twirl:'Whee! A little twirl.',
  p1:'You came in first! Gold medal!',p2:'You came in second! Silver medal!',p3:'You came in third! Bronze medal!',pN:'Great racing! Everybody gets a medal!',
  item:'Ooh, a rainbow box! Tap the button to use it.'
};
const KR_ORD=['1st','2nd','3rd','4th','5th','6th'];

/* ---------- vehicles (forward = +Z, about 5-7 m long): rounded, glossy, with real tyres and glass ---------- */
const KRV={};
function krPaint(c){return new THREE.MeshPhysicalMaterial({color:C(c),metalness:.1,roughness:.32,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:.9});}
function krMats(){if(KRV.glass)return KRV;KRV.glass=new THREE.MeshPhysicalMaterial({color:C('#16222c'),roughness:.05,metalness:.3,clearcoat:1,envMapIntensity:1.3});
  KRV.chrome=M('#e3e7ec',{metalness:1,roughness:.15});KRV.rubber=M('#18191b',{roughness:.88});KRV.dark=M('#1c1f24',{roughness:.6});KRV.rim=M('#c9ced6',{metalness:.85,roughness:.25});
  KRV.head=new THREE.MeshBasicMaterial({color:0xfff6d0});KRV.tail=new THREE.MeshBasicMaterial({color:0xff2a1f});
  /* a tyre with rounded shoulders (lathe), shared */
  const pr=[];const R=1,W=.36;pr.push(new THREE.Vector2(.62,-W));for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI/2;pr.push(new THREE.Vector2(R-.1+Math.cos(a)*.1,-W+.1+Math.sin(a)*.1+0));}
  for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;pr.push(new THREE.Vector2(R-.1+Math.cos(a)*.1,W-.1+Math.sin(a)*.1));}pr.push(new THREE.Vector2(.62,W));
  KRV.tyre=new THREE.LatheGeometry(pr,24);KRV.tyre.rotateZ(Math.PI/2);return KRV;}
/* rounded box: every edge rounded by r */
function rbox(w,h,d,r,mat,x,y,z,p){r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-h/2);s.lineTo(a,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-b);s.lineTo(w/2,b);s.quadraticCurveTo(w/2,h/2,a,h/2);
  s.lineTo(-a,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,b);s.lineTo(-w/2,-b);s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);
  const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r*.999,bevelSegments:4,curveSegments:6});g.translate(0,0,-(d-2*r)/2);
  const m=new THREE.Mesh(g,mat);m.position.set(x||0,y||0,z||0);if(p)p.add(m);return m;}
/* a side profile (x = along the car, y = up) extruded across, rounded on the edges */
function rside(pts,width,r,mat,p,y){const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const q=pts[i];if(q.length===4)s.quadraticCurveTo(q[0],q[1],q[2],q[3]);else s.lineTo(q[0],q[1]);}s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:width-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r*.95,bevelSegments:4,curveSegments:10});g.translate(0,0,-(width-2*r)/2);g.rotateY(-Math.PI/2);
  const m=new THREE.Mesh(g,mat);m.position.y=y||0;p.add(m);return m;}
function krWheel(g,x,y,z,r,w){const V=krMats(),wg=new THREE.Group();wg.position.set(x,y,z);const t=new THREE.Mesh(V.tyre,V.rubber);t.scale.set(w/.72,r,r);wg.add(t);
  const rim=cyl(r*.6,r*.6,w*.8,V.rim,0,0,0,wg,16);rim.rotation.z=Math.PI/2;const hub=cyl(r*.2,r*.2,w*.86,V.dark,0,0,0,wg,10);hub.rotation.z=Math.PI/2;
  for(let i=0;i<5;i++){const sp=box(w*.84,r*.5,r*.09,V.dark,0,0,0,wg);sp.rotation.x=i/5*Math.PI;}g.add(wg);(g.userData.W=g.userData.W||[]).push(wg);return wg;}
function krLamp(g,x,y,z,mat,r){const m=new THREE.Mesh(new THREE.SphereGeometry(r||.17,12,8),mat);m.scale.z=.45;m.position.set(x,y,z);g.add(m);return m;}
function krVehicle(k){const g=new THREE.Group(),V=krMats();
  if(k==='van'&&typeof tVan==='function'){const v=tVan('#121417');if(v.userData.kid)v.userData.kid.visible=false;g.add(v);g.userData.W=(v.userData.wheels||[]).slice();g.userData.wheelAxis='x';shadowize(g);return g;}
  if(k==='bus'&&typeof tCar==='function'&&typeof busGeo==='function'){const b=tCar(null,'bus');b.scale.setScalar(.62);g.add(b);g.userData.W=(b.userData.wheels||[]).slice();shadowize(g);return g;}
  if(k==='trolley'){const gr=krPaint('#00843d'),cr=krPaint('#efeee6');
    /* body: one rounded shell with sloped ends, cream roof band, black window band */
    rside([[-3.3,.55],[3.3,.55],[3.45,1.2],[3.25,2.95],[-3.25,2.95],[-3.45,1.2]],2.4,.22,gr,g);
    rbox(2.36,.42,6.5,.2,cr,0,3.05,0,g);rbox(2.0,.22,6.0,.1,cr,0,3.32,0,g);
    rbox(2.43,.92,6.2,.12,V.glass,0,2.38,0,g);for(const z of[-2.2,-1,.2,1.4])rbox(2.46,.95,.16,.05,gr,0,2.38,z,g);
    rbox(2.45,.07,6.5,.03,cr,0,1.82,0,g);rbox(1.5,.85,.3,.12,V.glass,0,2.3,3.3,g);rbox(1.5,.85,.3,.12,V.glass,0,2.3,-3.3,g);
    rbox(2.2,.25,.5,.1,V.dark,0,.62,3.4,g);rbox(2.2,.25,.5,.1,V.dark,0,.62,-3.4,g);
    [[-.7,1.15,3.47],[.7,1.15,3.47]].forEach(p=>krLamp(g,p[0],p[1],p[2],V.head));[[-.8,1.15,-3.47],[.8,1.15,-3.47]].forEach(p=>krLamp(g,p[0],p[1],p[2],V.tail,.13));
    /* doors: lighter panels with a line */for(const z of[-1.6,1.6]){rbox(.05,1.3,.9,.03,cr,1.21,1.25,z,g);rbox(.05,1.3,.9,.03,cr,-1.21,1.25,z,g);}
    /* pantograph */const pg=new THREE.Group();pg.position.set(0,3.45,0);g.add(pg);const pm=M('#30343b',{metalness:.7,roughness:.4});
    [-1,1].forEach(sd=>{const a=cyl(.04,.04,1.0,pm,sd*.28,.42,0,pg,6);a.rotation.z=-sd*.6;const b=cyl(.04,.04,.9,pm,sd*.24,1.15,0,pg,6);b.rotation.z=sd*.6;});const bar=cyl(.05,.05,1.3,pm,0,1.55,0,pg,8);bar.rotation.z=Math.PI/2;
    [[-1.07,-2.3],[1.07,-2.3],[-1.07,2.3],[1.07,2.3]].forEach(q=>krWheel(g,q[0],.42,q[1],.42,.3));rbox(2.0,.3,1.5,.1,V.dark,0,.55,-2.3,g);rbox(2.0,.3,1.5,.1,V.dark,0,.55,2.3,g);}
  else if(k==='duck'){const hull=krPaint('#f2c230'),bl=krPaint('#1e5aa8'),wh=krPaint('#f4f4f2');
    /* boat hull with a raked bow, sitting on six wheels */
    rside([[-3.3,.7],[1.6,.7],[3.5,1.6],[3.7,2.15],[-3.4,2.15],[-3.5,1.4]],2.5,.25,hull,g);rside([[-3.45,1.55],[3.55,1.55],[3.68,1.85],[-3.47,1.85]],2.56,.1,bl,g);
    for(const z of[-2.5,-.8,.9])for(const x of[-1.1,1.1])cyl(.05,.05,1.5,V.chrome,x,2.9,z,g,8);
    rbox(2.6,.16,4.4,.08,wh,0,3.7,-.8,g);for(let i=0;i<5;i++)rbox(2.6,.17,.42,.06,krPaint('#e53935'),0,3.71,-2.8+i*.9,g);
    for(const z of[-2.2,-1.1,0,1.1])rbox(2.0,.45,.45,.15,bl,0,2.35,z,g);rbox(1.8,.55,.1,.05,V.glass,0,2.55,2.2,g).rotation.x=-.25;
    krLamp(g,.55,1.95,3.62,V.head);krLamp(g,-.55,1.95,3.62,V.head);krLamp(g,.9,1.95,-3.5,V.tail,.12);krLamp(g,-.9,1.95,-3.5,V.tail,.12);
    [[-1.2,-2.4],[1.2,-2.4],[-1.2,-.9],[1.2,-.9],[-1.2,1.9],[1.2,1.9]].forEach(q=>krWheel(g,q[0],.5,q[1],.5,.34));}
  else if(k==='fire'){const red=krPaint('#c62828'),wh=krPaint('#f2f4f7');
    rside([[2.0,.6],[3.6,.6],[3.75,1.3],[3.65,2.95],[3.1,3.25],[2.0,3.25]],2.5,.25,red,g);/* cab */
    rbox(2.5,1.85,5.4,.22,red,0,1.55,-.95,g);rbox(2.52,.28,7.3,.12,wh,0,1.0,0,g);
    rbox(2.2,.85,.25,.12,V.glass,0,2.55,3.62,g).rotation.x=-.08;[1.25,-1.25].forEach(x=>rbox(.06,.75,1.2,.04,V.glass,x,2.5,2.85,g));
    for(let i=0;i<4;i++)[1.27,-1.27].forEach(x=>rbox(.05,1.1,1.0,.04,V.chrome,x,1.65,-3.1+i*1.15,g));
    rbox(2.6,.3,.35,.12,V.chrome,0,.72,3.8,g);for(let i=0;i<7;i++)rbox(1.7,.05,.06,.02,V.dark,0,1.1+i*.07,3.79,g);
    const lad=new THREE.Group();lad.position.set(0,2.65,-.9);g.add(lad);[-.5,.5].forEach(x=>rbox(.1,.12,6.2,.04,V.chrome,x,.12,0,lad));for(let z=-2.9;z<=2.9;z+=.45)cyl(.035,.035,1.0,V.chrome,0,.12,z,lad,6).rotation.z=Math.PI/2;
    const lb=rbox(1.6,.22,.45,.1,V.dark,0,3.38,2.6,g);g.userData.siren=rbox(.7,.2,.42,.09,new THREE.MeshBasicMaterial({color:0xff2020}),.4,3.45,2.6,g);g.userData.siren2=rbox(.7,.2,.42,.09,new THREE.MeshBasicMaterial({color:0x2050ff}),-.4,3.45,2.6,g);
    krLamp(g,.85,1.25,3.8,V.head);krLamp(g,-.85,1.25,3.8,V.head);krLamp(g,1.0,1.2,-3.67,V.tail,.13);krLamp(g,-1.0,1.2,-3.67,V.tail,.13);
    [[-1.15,2.6],[1.15,2.6],[-1.15,-1.9],[1.15,-1.9],[-1.15,-3.0],[1.15,-3.0]].forEach(q=>krWheel(g,q[0],.55,q[1],.55,.4));}
  else{/* helicopter on wheels: a smooth lathed body, bubble canopy, tapered tail */const or=krPaint('#e8742a'),wh=krPaint('#f4f4f2');
    const pr=[];for(let i=0;i<=20;i++){const t=i/20,y=-2.4+t*4.4,r=Math.sin(Math.PI*Math.pow(t,.8))*1.2+.05;pr.push(new THREE.Vector2(r,y));}const lg=new THREE.LatheGeometry(pr,28);lg.rotateX(Math.PI/2);
    const body=new THREE.Mesh(lg,or);body.scale.set(1,.95,1);body.position.set(0,1.85,.3);g.add(body);
    const cp=new THREE.Mesh(new THREE.SphereGeometry(1.05,24,16,0,Math.PI*2,0,Math.PI*.55),V.glass);cp.rotation.x=Math.PI/2.3;cp.position.set(0,2.05,1.45);cp.scale.set(1,1,1.1);g.add(cp);
    const tl=new THREE.LatheGeometry([new THREE.Vector2(.42,0),new THREE.Vector2(.16,3.2),new THREE.Vector2(.0,3.25)],16);tl.rotateX(-Math.PI/2);const tail=new THREE.Mesh(tl,or);tail.position.set(0,2.15,-1.8);g.add(tail);
    rbox(.12,1.2,.9,.05,wh,0,2.55,-4.8,g);rbox(1.4,.08,.5,.04,or,0,2.2,-4.6,g);
    const tr=new THREE.Group();tr.position.set(.16,2.6,-4.85);g.add(tr);rbox(.04,1.3,.14,.02,V.dark,0,0,0,tr);g.userData.tail=tr;
    cyl(.12,.16,.45,V.dark,0,3.0,.3,g,10);const rot=new THREE.Group();rot.position.set(0,3.28,.3);g.add(rot);
    for(let i=0;i<4;i++){const bl=rbox(3.6,.05,.3,.02,V.dark,1.8,0,0);const hold=new THREE.Group();hold.rotation.y=i*Math.PI/2;hold.add(bl);rot.add(hold);}cyl(.18,.18,.12,V.chrome,0,0,0,rot,12);g.userData.rotor=rot;
    [-1,1].forEach(x=>{const sk=cyl(.07,.07,3.6,V.chrome,x*1.0,.85,.3,g,8);sk.rotation.x=Math.PI/2;[-.6,1.2].forEach(z=>cyl(.05,.05,.8,V.chrome,x*.85,1.2,z,g,6).rotation.z=x*.35);});
    krLamp(g,0,1.4,2.55,V.head);[[-1.0,-.9],[1.0,-.9],[-1.0,1.5],[1.0,1.5]].forEach(q=>krWheel(g,q[0],.4,q[1],.4,.3));}
  shadowize(g);return g;}
/* ---------- tracks ---------- */
function krTrackPts(k){const P=[];
  if(k==='garden'){for(let i=0;i<14;i++){const a=i/14*Math.PI*2,r=1+.13*Math.sin(3*a);P.push([Math.cos(a)*105*r,0,Math.sin(a)*72*r]);}}
  else if(k==='storrow')[[-380,0,0],[-200,0,-35],[0,0,-25],[200,0,-45],[400,0,-15],[470,0,70],[380,0,140],[180,0,110],[0,0,150],[-190,0,120],[-350,0,160],[-460,0,90]].forEach(p=>P.push(p));
  else if(k==='logan')[[-320,0,-150],[0,0,-170],[320,0,-150],[380,0,-70],[300,0,10],[40,0,10],[-30,0,70],[40,0,130],[300,0,130],[380,0,200],[300,0,270],[-300,0,270],[-390,0,150],[-390,0,-60]].forEach(p=>P.push(p));
  else [[-210,10,-210],[0,22,-280],[210,14,-210],[280,4,-60],[160,0,30],[260,6,150],[160,16,270],[-50,24,230],[-130,14,100],[-280,6,60],[-320,4,-90]].forEach(p=>P.push(p));
  const sc={garden:1,storrow:.58,logan:.42,snow:.6}[k];return P.map(p=>new THREE.Vector3(p[0]*sc,p[1]*(k==='snow'?.7:1),p[2]*sc));}
function krBuildTrack(ti){const TK=KR_TRK[ti],S=new THREE.Scene();S.background=cvs(4,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,TK.sky[0]);g.addColorStop(.62,TK.sky[1]);g.addColorStop(1,TK.sky[1]);c.fillStyle=g;c.fillRect(0,0,w,h);});
  S.fog=new THREE.Fog(TK.fog,180,900);if(typeof ENV!=='undefined')S.environment=ENV;   /* the sky to reflect in: glossy paint, chrome and glass need it */
  const hemi=new THREE.HemisphereLight(0xdde8ff,0x4a5a3a,.8);S.add(hemi);const sun=new THREE.DirectionalLight(0xfff0d8,1.35);sun.position.set(80,140,60);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=sc.bottom=-40;sc.right=sc.top=40;sc.near=10;sc.far=400;S.add(sun);S.add(sun.target);
  const curve=new THREE.CatmullRomCurve3(krTrackPts(TK.k),true,'catmullrom',.5);const N=Math.round(curve.getLength()/2.5);
  const P=curve.getSpacedPoints(N);P.pop();const n=P.length,T=[],Nl=[];
  for(let i=0;i<n;i++){const a=P[(i+1)%n],b=P[(i-1+n)%n];const t=new V3(a.x-b.x,0,a.z-b.z).normalize();T.push(t);Nl.push(new V3(t.z,0,-t.x));}   /* Nl = left of travel */
  /* Logan: a baggage ramp, a little jump */
  const jump=TK.k==='logan'?{a:Math.round(n*.30),b:Math.round(n*.30)+10}:null;
  const hAt=i=>{let y=P[i].y;if(jump&&i>=jump.a&&i<=jump.b)y+=2.2*(i-jump.a)/(jump.b-jump.a);return y;};
  /* road ribbon */
  const W=TK.w,pos=[],uv=[],idx=[];let dist=0;
  for(let i=0;i<=n;i++){const j=i%n,p=P[j],l=Nl[j],y=hAt(j)+.02;if(i>0)dist+=P[j].distanceTo(P[(j-1+n)%n]);
    pos.push(p.x+l.x*W/2,y,p.z+l.z*W/2,p.x-l.x*W/2,y,p.z-l.z*W/2);uv.push(0,dist/8,1,dist/8);if(i<n){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}}
  const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));rg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));rg.setIndex(idx);rg.computeVertexNormals();
  const snowy=TK.k==='snow';
  const asph=cvs(256,256,(c,w,h)=>{c.fillStyle=snowy?'#7d8590':'#4a4d52';c.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=Math.random()*40-20;c.fillStyle='rgba('+(128+v)+','+(128+v)+','+(128+v)+',.18)';c.fillRect(Math.random()*w,Math.random()*h,2,2);}
    c.fillStyle='#f2f2f2';c.fillRect(6,0,6,h);c.fillRect(w-12,0,6,h);c.fillStyle='#ffd23f';c.fillRect(w/2-3,0,6,h*.5);
    if(snowy){c.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<60;i++)c.fillRect(Math.random()*w,Math.random()*h,8+Math.random()*30,3);}});
  asph.wrapS=asph.wrapT=THREE.RepeatWrapping;const road=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({map:asph,roughness:.9}));road.receiveShadow=true;S.add(road);
  /* curbs: red and white */
  const cb=[];const cuv=[];const cidx=[];const curbT=cvs(4,64,(c,w,h)=>{c.fillStyle='#d32f2f';c.fillRect(0,0,w,h/2);c.fillStyle='#f4f4f4';c.fillRect(0,h/2,w,h/2);});curbT.wrapT=THREE.RepeatWrapping;
  [1,-1].forEach((sd,si)=>{const base=cb.length/3;dist=0;for(let i=0;i<=n;i++){const j=i%n,p=P[j],l=Nl[j],y=hAt(j);if(i>0)dist+=P[j].distanceTo(P[(j-1+n)%n]);
      const r0=W/2*sd,r1=(W/2+1.2)*sd;cb.push(p.x+l.x*r0,y+.12,p.z+l.z*r0,p.x+l.x*r1,y+.05,p.z+l.z*r1);cuv.push(0,dist/4,1,dist/4);if(i<n){const a=base+i*2;sd>0?cidx.push(a,a+1,a+2,a+1,a+3,a+2):cidx.push(a,a+2,a+1,a+1,a+2,a+3);}}});
  const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(cb,3));cg.setAttribute('uv',new THREE.Float32BufferAttribute(cuv,2));cg.setIndex(cidx);cg.computeVertexNormals();
  S.add(new THREE.Mesh(cg,new THREE.MeshStandardMaterial({map:curbT,roughness:.7,side:THREE.DoubleSide})));
  /* banks: where the road is up off the ground (snow hills, the ramp), a sloped bank runs down to the ground */
  {const bp=[],bi=[],base=-1.2;[1,-1].forEach(sd=>{const b0=bp.length/3;for(let i=0;i<=n;i++){const j=i%n,p=P[j],l=Nl[j],y=hAt(j),r0=(W/2+1.2)*sd,r1=(W/2+1.2+Math.max(0,y-base)*1.6+.5)*sd;
      bp.push(p.x+l.x*r0,y+.04,p.z+l.z*r0,p.x+l.x*r1,base,p.z+l.z*r1);if(i<n){const a=b0+i*2;bi.push(a,a+1,a+2,a+1,a+3,a+2);}}});
    const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(bp,3));bg.setIndex(bi);bg.computeVertexNormals();
    const bm=new THREE.Mesh(bg,M(snowy?'#eef3f8':TK.k==='logan'?'#6a6e73':TK.ground,{roughness:1,side:THREE.DoubleSide}));bm.receiveShadow=true;S.add(bm);}
  /* ground */
  const gm=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000),snowy?M(TK.ground,{roughness:1}):(()=>{const t=flGround('grass').clone();t.needsUpdate=true;t.repeat.set(330,330);return new THREE.MeshStandardMaterial({map:t,roughness:1,color:C(TK.ground).multiplyScalar(1.6).lerp(new THREE.Color(1,1,1),.5)});})());gm.rotation.x=-Math.PI/2;gm.position.y=snowy?-1:-.05;gm.receiveShadow=true;S.add(gm);
  /* barriers along both sides, right where the soft wall stops the cars: tyre walls (red/white), concrete on Storrow,
     clipped hedges in the Public Garden, snow banks with red poles in the Blue Hills */
  {const off=W/2+3.6,step=3.2,list=[];let acc=0;for(let i=0;i<n;i++){const d=P[i].distanceTo(P[(i+1)%n]);acc+=d;if(acc<step)continue;acc=0;for(const sd of[1,-1])list.push([i,sd]);}
    const kind=TK.k==='garden'?'hedge':TK.k==='storrow'?'jersey':TK.k==='snow'?'snow':'tyre';
    const geo=kind==='hedge'?new THREE.BoxGeometry(.9,1.1,3.3):kind==='jersey'?new THREE.BoxGeometry(.7,1.0,3.1):kind==='snow'?new THREE.SphereGeometry(1.3,8,6):new THREE.CylinderGeometry(.55,.55,1.1,10);
    const mat=M(kind==='hedge'?'#2f6b33':kind==='jersey'?'#c9c7c1':kind==='snow'?'#ffffff':'#ffffff',{roughness:.9});
    const im=new THREE.InstancedMesh(geo,mat,list.length*(kind==='tyre'?2:1));const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new V3(1,1,1),col=new THREE.Color();let k=0;
    list.forEach(([i,sd],j)=>{const p=P[i],l=Nl[i],t=T[i],y=hAt(i),yaw=Math.atan2(t.x,t.z);q.setFromEuler(new THREE.Euler(0,yaw,0));
      if(kind==='tyre'){for(const dy of[0,1]){m4.compose(new V3(p.x+l.x*off*sd,y+.55+dy*1.05,p.z+l.z*off*sd),q,sc);im.setMatrixAt(k,m4);im.setColorAt(k,col.set(((j>>1)+dy)%2?'#d32f2f':'#f4f4f4'));k++;}}
      else{m4.compose(new V3(p.x+l.x*off*sd,y+(kind==='snow'?.1:kind==='hedge'?.55:.5),p.z+l.z*off*sd),q,kind==='snow'?sc.set(1.2,.6,1.6):sc.set(1,1,1));im.setMatrixAt(k,m4);
        if(kind==='jersey')im.setColorAt(k,col.set((j>>1)%6===0?'#ff8f00':'#c9c7c1'));k++;sc.set(1,1,1);}});
    im.castShadow=im.receiveShadow=true;S.add(im);
    if(kind==='snow'){for(let j=0;j<list.length;j+=8){const [i,sd]=list[j],p=P[i],l=Nl[i];const pole=cyl(.07,.07,2.4,M(j%16?'#d32f2f':'#ffd23f'),p.x+l.x*(off-.6)*sd,hAt(i)+1.2,p.z+l.z*(off-.6)*sd,S,6);}}
    if(kind==='jersey'){/* a lamp post now and then */for(let j=0;j<list.length;j+=18){const [i,sd]=list[j],p=P[i],l=Nl[i];cyl(.12,.15,8,M('#3a3f47',{metalness:.5}),p.x+l.x*(off+1.2)*sd,hAt(i)+4,p.z+l.z*(off+1.2)*sd,S,6);}}}
  /* bunting: little coloured flags on poles around the course */
  {const cols=['#e53935','#fdd835','#1e88e5','#43a047','#fb8c00','#8e24aa'];for(let i=0,k=0;i<n;i+=Math.round(60/2.5),k++){const p=P[i],l=Nl[i],sd=k%2?1:-1,y=hAt(i),x=p.x+l.x*(W/2+8)*sd,z=p.z+l.z*(W/2+8)*sd;
      cyl(.08,.08,6,M('#d9dde2',{metalness:.5}),x,y+3,z,S,6);const f=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1),M(cols[k%6],{side:THREE.DoubleSide,roughness:.7}));f.position.set(x+.85,y+5.4,z);f.rotation.y=Math.random()*3;S.add(f);(KR.flags=KR.flags||[]).push(f);}}
  /* grandstand with a cheering crowd beside the start */
  {const i0=Math.round(n*.03),p=P[i0],l=Nl[i0],t=T[i0],sd=TK.k==='storrow'?-1:1;const G=new THREE.Group();G.position.set(p.x+l.x*(W/2+14)*sd,hAt(i0),p.z+l.z*(W/2+14)*sd);G.rotation.y=Math.atan2(t.x,t.z)+(sd>0?-Math.PI/2:Math.PI/2);S.add(G);
    const st=M('#9aa1ac',{metalness:.4,roughness:.6});for(let r=0;r<5;r++)box(30,.6,2,st,0,.6+r*1.1,r*1.6,G);box(31,.3,10,M('#1e3a8a'),0,7.2,4,G);[-15,15].forEach(x=>cyl(.15,.15,7,st,x,3.6,8,G,6));
    const fan=new THREE.InstancedMesh(new THREE.BoxGeometry(.55,.9,.4),M('#ffffff',{roughness:.8}),90),hd=new THREE.InstancedMesh(new THREE.SphereGeometry(.24,8,6),M('#e0ac85'),90);const m4=new THREE.Matrix4(),c=new THREE.Color(),q=new THREE.Quaternion(),one=new V3(1,1,1);KR.crowd=[];
    for(let k=0;k<90;k++){const r=k%5,x=-14+((k/5)|0)*1.6+(r%2)*.4,y=1.35+r*1.1,z=r*1.6;KR.crowd.push([x,y,z,Math.random()*6]);m4.compose(new V3(x,y,z),q,one);fan.setMatrixAt(k,m4);fan.setColorAt(k,c.set(['#e53935','#1e88e5','#fdd835','#43a047','#ffffff','#8e24aa'][k%6]));m4.compose(new V3(x,y+.7,z),q,one);hd.setMatrixAt(k,m4);
      hd.setColorAt(k,c.set(['#e0ac85','#8d5524','#f1c27d','#c68642'][k%4]));}
    G.add(fan);G.add(hd);KR.fan=fan;KR.hd=hd;}
  /* start/finish line + gantry */
  {const p=P[0],l=Nl[0],t=T[0],chk=cvs(128,32,(c,w,h)=>{for(let x=0;x<16;x++)for(let y=0;y<4;y++){c.fillStyle=(x+y)%2?'#111':'#fff';c.fillRect(x*8,y*8,8,8);}});
    const sl=new THREE.Mesh(new THREE.PlaneGeometry(W,2.4),new THREE.MeshStandardMaterial({map:chk,roughness:.8}));sl.rotation.x=-Math.PI/2;sl.rotation.z=Math.atan2(t.x,t.z)+Math.PI/2;sl.position.set(p.x,hAt(0)+.05,p.z);S.add(sl);
    const G=new THREE.Group();G.position.set(p.x,hAt(0),p.z);G.rotation.y=Math.atan2(t.x,t.z);S.add(G);const pm=M('#8a8f98',{metalness:.6,roughness:.4});
    [-1,1].forEach(s=>cyl(.25,.25,8,pm,s*(W/2+1.5),4,0,G,8));const ban=cvs(512,96,(c,w,h)=>{c.fillStyle='#0d2a6b';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='800 58px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('🏁 BOSTON GRAND PRIX 🏁',w/2,h/2+4);});
    box(W+3.5,1.8,.3,[pm,pm,pm,pm,new THREE.MeshBasicMaterial({map:ban}),new THREE.MeshBasicMaterial({map:ban})],0,8,0,G);
    KR.lights=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.42,10,8),new THREE.MeshBasicMaterial({color:0x331111}));m.position.set(-1.4+i*1.4,6.6,-.3);G.add(m);return m;});}
  /* scenery */
  const rnd=(()=>{let s=7+ti*13;return()=>{s=(s*16807)%2147483647;return s/2147483647;};})();
  const farFromRoad=(x,z,m)=>{for(let i=0;i<n;i+=3){if(Math.hypot(P[i].x-x,P[i].z-z)<W/2+m)return false;}return true;};
  const trees=(count,area,kind)=>{const pts=[];for(let tries=0;tries<count*6&&pts.length<count;tries++){const x=(rnd()*2-1)*area[0]+area[2],z=(rnd()*2-1)*area[1]+area[3];if(farFromRoad(x,z,6))pts.push([x,z,.7+rnd()*.7]);}
    const trunkG=new THREE.CylinderGeometry(.25,.35,3,6),topG=kind==='pine'?flPine(2.8,8):flCrown(3.3);
    const tm=new THREE.InstancedMesh(trunkG,M('#5a3d26'),pts.length),cm=new THREE.InstancedMesh(topG,kind==='pine'?krPineM(snowy):flLeaf({color:kind==='willow'?'#9cc466':'#5b9444'}),pts.length);
    const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s3=new V3();pts.forEach((p,i)=>{const s=p[2];m4.compose(new V3(p[0],1.5*s,p[1]),q,s3.set(s,s,s));tm.setMatrixAt(i,m4);m4.compose(new V3(p[0],(kind==='pine'?6:5)*s,p[1]),q.setFromEuler(new THREE.Euler(0,rnd()*6,0)),s3.set(s,s*(kind==='willow'?.8:1),s));cm.setMatrixAt(i,m4);});
    cm.castShadow=true;S.add(tm);S.add(cm);if(false){const cap=new THREE.InstancedMesh(new THREE.ConeGeometry(1.4,2.6,8),M('#ffffff',{roughness:.8}),pts.length);pts.forEach((p,i)=>{const s=p[2];m4.compose(new V3(p[0],8.6*s,p[1]),q.identity(),s3.set(s,s,s));cap.setMatrixAt(i,m4);});S.add(cap);}};
  const bldg=(x,z,w,d,h,col,win)=>{const t=flFacade(col,{w:4,h:6});
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(Math.max(1,w/12),Math.max(1,h/24));const b=box(w,h,d,new THREE.MeshStandardMaterial({map:t,roughness:.8}),x,h/2,z,S);return b;};
  const water=(x,z,w,d)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({color:0x3b6d94,roughness:.15,metalness:.3}));m.rotation.x=-Math.PI/2;m.position.set(x,.02,z);S.add(m);return m;};
  const sail=(x,z,s)=>{const G=new THREE.Group();G.position.set(x,0,z);G.scale.setScalar(s);S.add(G);box(1.2,.6,4,M('#ffffff'),0,.3,0,G);cyl(.06,.06,6,M('#888'),0,3.3,.3,G,6);const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(0,5.4);sh.lineTo(0,0);sh.lineTo(-2.6,0);sh.lineTo(0,5.4);
    const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),M('#ffffff',{side:THREE.DoubleSide}));m.rotation.y=Math.PI/2;m.position.set(0,.7,.4);G.add(m);G.rotation.y=rnd()*6;KR.boats.push(G);return G;};
  KR.boats=[];
  if(TK.k==='garden'){water(0,0,120,70).scale.set(1,1,1);/* pond in the middle (inside the loop) */
    for(let i=0;i<3;i++){const G=new THREE.Group();G.position.set(-30+i*30,0,(i-1)*12);S.add(G);box(3,.6,6,M('#ffffff'),0,.4,0,G);const nk=cyl(.25,.35,2.2,M('#ffffff'),0,1.6,2.4,G,8);nk.rotation.x=-.3;
      const hd=new THREE.Mesh(new THREE.SphereGeometry(.45,10,8),M('#ffffff'));hd.position.set(0,2.7,2.9);G.add(hd);box(.2,.2,.5,M('#f39c12'),0,2.65,3.35,G);for(let r=0;r<3;r++)box(2.6,.5,.3,M('#2f6b3a'),0,.9,-1.8+r*1.4,G);KR.boats.push(G);}
    trees(70,[190,150,0,0],'willow');for(let i=0;i<9;i++)bldg(-160+i*40,-150,36,18,18+rnd()*8,i%2?'#8a4430':'#9a5a3c','#22313d');
    for(let i=0;i<24;i++){const a=i/24*Math.PI*2,x=Math.cos(a)*140,z=Math.sin(a)*100;if(!farFromRoad(x,z,4))continue;cyl(.08,.1,3.6,M('#1d2024'),x,1.8,z,S,6);const lp=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),new THREE.MeshBasicMaterial({color:0xfff2c0}));lp.position.set(x,3.7,z);S.add(lp);}}
  else if(TK.k==='storrow'){water(0,-150,1400,200);for(let i=0;i<10;i++)sail(-400+rnd()*800,-80-rnd()*130,1+rnd()*.6);
    trees(70,[330,25,0,-38],'leaf');trees(40,[330,60,0,150],'leaf');
    const sky=[['#9aa6b4',30,160],['#7d8b9c',26,230],['#b8c2cc',36,120],['#8d97a3',24,190],['#a7b1bd',30,140]];
    for(let i=0;i<22;i++){const s=sky[i%5],x=-560+i*52,h=s[2]*(.5+rnd()*.7);bldg(x,200+rnd()*80,s[1],s[1],h,s[0],'#c9d9e8');}
    {const t=bldg(60,250,34,34,250,'#8d9aa8','#bcd0e2');cyl(.6,.6,40,M('#888'),60,270,250,S,6);}bldg(-120,240,40,16,230,'#5f7fa6','#a8c4e0');
    /* the big bridge over the river (cable-stayed, two upside-down Y towers) */
    {const G=new THREE.Group();G.position.set(380,0,-150);S.add(G);const cm=M('#e8ecef',{roughness:.5});box(14,1.2,300,cm,0,14,0,G);
      [-60,60].forEach(z=>{const a=box(1.6,60,1.6,cm,-5,40,z,G);a.rotation.z=.12;const b=box(1.6,60,1.6,cm,5,40,z,G);b.rotation.z=-.12;box(1.6,24,1.6,cm,0,78,z,G);
        for(let k=1;k<=8;k++)[-1,1].forEach(s=>{const len=Math.hypot(k*12,70-14);const c=box(.15,len,.15,M('#cfd6dc'),0,(70+14)/2,z+s*k*6,G);c.rotation.x=s*Math.atan2(k*12,70-14);});});}}
  else if(TK.k==='logan'){const ap=new THREE.Mesh(new THREE.PlaneGeometry(1600,1200),M('#5c6066',{roughness:.95}));ap.rotation.x=-Math.PI/2;ap.position.y=-.02;ap.receiveShadow=true;S.add(ap);
    const rw=new THREE.Mesh(new THREE.PlaneGeometry(1200,60),M('#3f4247',{roughness:.9}));rw.rotation.x=-Math.PI/2;rw.position.set(0,0,-150);S.add(rw);for(let x=-560;x<560;x+=40)box(20,.05,1.2,M('#f2f2f2'),x,.03,-150,S);
    const tails=['#b3261f','#1f5fbf','#2e8b57','#d9821a','#6f2c91','#f2c230'];
    for(let i=0;i<8;i++){if(typeof makePlane!=='function')break;const pl=makePlane(tails[i%6]);pl.scale.setScalar(.45);const x=-150+i*42,z=i%2?-110:150;if(!farFromRoad(x,z,22))continue;pl.position.set(x,3.6*.45,z);pl.rotation.y=i%2?0:Math.PI;S.add(pl);}
    {const tw=new THREE.Group();tw.position.set(60,0,30);S.add(tw);cyl(4,5,48,M('#d9dde2'),0,24,0,tw,16);cyl(8,6,6,M('#2a3a48',{roughness:.1,metalness:.6}),0,51,0,tw,16);cyl(8.5,8.5,1.2,M('#e9ecef'),0,54.6,0,tw,16);}
    /* the baggage ramp jump */
    {const a=jump.a,b=jump.b,p=P[a],t=T[a];const G=new THREE.Group();G.position.set(p.x,0,p.z);G.rotation.y=Math.atan2(t.x,t.z);S.add(G);const L=P[a].distanceTo(P[b]);
      const rm=box(W-1,.4,L,M('#f2c230',{roughness:.6}),0,1.1,L/2,G);rm.rotation.x=-Math.atan2(2.2,L);for(let z=1;z<L;z+=1.5)box(W-1.2,.05,.5,M('#1c1c1c'),0,.2+2.2*z/L+.25,z,G).rotation.x=-Math.atan2(2.2,L);}
    for(let i=0;i<14;i++){const x=-170+rnd()*340,z=-60+rnd()*180;if(!farFromRoad(x,z,4))continue;const c=box(2.6,1.2,3.6,M(['#2e7d32','#f2c230','#d63a2f'][i%3]),x,.8,z,S);c.rotation.y=rnd()*3;}}
  else{/* Blue Hills snow */const hills=[[-330,-240,160,80],[260,-330,200,110],[380,220,170,75],[-300,300,200,95],[0,430,260,120]];
    hills.forEach(h=>{const m=new THREE.Mesh(new THREE.ConeGeometry(h[2],h[3],24),M('#f4f7fa',{roughness:.95}));m.position.set(h[0],h[3]/2-2,h[1]);S.add(m);});
    {const tw=new THREE.Group();tw.position.set(-300,93,300);S.add(tw);cyl(6,7,16,M('#8a857c',{roughness:.9}),0,8,0,tw,10);cyl(7.4,7.4,1.4,M('#7a756c'),0,16.4,0,tw,10);}
    trees(150,[260,260,0,0],'pine');
    {const L=new THREE.Group();L.position.set(60,0,-120);S.add(L);box(24,8,12,M('#7a4a2a',{roughness:.9}),0,4,0,L);const rf=box(26,.6,15,M('#f4f7fa'),0,9.6,0,L);rf.rotation.z=.0;box(3,2,.2,M('#ffd88a'),-6,4,6.1,L);box(3,2,.2,M('#ffd88a'),6,4,6.1,L);}
    /* falling snow */
    const sn=new Float32Array(1500*3);for(let i=0;i<1500;i++){sn[i*3]=(Math.random()-.5)*160;sn[i*3+1]=Math.random()*60;sn[i*3+2]=(Math.random()-.5)*160;}
    const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sn,3));const snow=new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.35,transparent:true,opacity:.9,depthWrite:false}));snow.frustumCulled=false;S.add(snow);KR.snow=snow;}
  if(TK.k!=='snow')KR.snow=null;
  /* rainbow item boxes: rows of four across the road */
  const ib=[],ibg=new THREE.BoxGeometry(1.5,1.5,1.5),rainbow=cvs(64,64,(c,w,h)=>{['#e53935','#fb8c00','#fdd835','#43a047','#1e88e5','#8e24aa'].forEach((cl,i)=>{c.fillStyle=cl;c.fillRect(0,i*h/6,w,h/6+1);});c.fillStyle='#fff';c.font='800 40px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('?',w/2,h/2+2);});
  const ibm=new THREE.MeshStandardMaterial({map:rainbow,roughness:.3,emissive:0x333333,transparent:true,opacity:.92});
  [.18,.52,.78].forEach(f=>{const i=Math.round(n*f);for(let k=-1.5;k<=1.5;k++){const p=P[i],l=Nl[i],m=new THREE.Mesh(ibg,ibm);m.position.set(p.x+l.x*k*W*.22,hAt(i)+1.4,p.z+l.z*k*W*.22);S.add(m);ib.push({m,i,off:k*W*.22,t:0});}});
  return {S,sun,hemi,P,T,N:Nl,n,W,hAt,jump,ib,TK,leaves:[]};}

/* ---------- race state ---------- */
function krNearest(c){const R=KR.race,P=R.P,n=R.n;let bi=c.ti,bd=1e9;for(let k=-14;k<=14;k++){const i=(c.ti+k+n)%n,d=(P[i].x-c.x)**2+(P[i].z-c.z)**2;if(d<bd){bd=d;bi=i;}}
  let dt=bi-c.ti;if(dt>n/2)dt-=n;if(dt<-n/2)dt+=n;c.prog+=dt;c.ti=bi;const l=R.N[bi];c.lat=(c.x-P[bi].x)*l.x+(c.z-P[bi].z)*l.z;}
function krStart(){krMusStop();KR.flags=[];KR.crowd=null;KR.fan=null;const R=KR.race=krBuildTrack(KR.trk),L=KR_LV[KR.lv];KR.scene=R.S;R.cars=[];R.t=-3.6;R.go=false;R.fin=false;R.said={};R.place=0;R.finT=0;R.lapT=0;R.best=0;
  const order=[KR.veh].concat([0,1,2,3,4,5].filter(v=>v!==KR.veh));
  order.forEach((v,k)=>{const m=krVehicle(KR_VEH[v][0]);R.S.add(m);const row=1+Math.floor(k/2),side=k%2?-1:1,i=(R.n-row*6)%R.n,p=R.P[i],l=R.N[i];
    const c={k,v,m,x:p.x+l.x*side*R.W*.22,z:p.z+l.z*side*R.W*.22,y:R.hAt(i),vy:0,air:false,yaw:Math.atan2(R.T[i].x,R.T[i].z),vx:0,vz:0,sp:0,ti:i,prog:i-R.n,lat:0,lap:0,done:false,ft:0,
      boost:0,shield:0,spin:0,slow:0,item:null,aiT:2+Math.random()*4,lane:(Math.random()*2-1)*R.W*.28,skill:L.ai*(.9+Math.random()*.1),me:k===0};
    c.prog=-row*6;c.m.position.set(c.x,c.y,c.z);c.m.rotation.y=c.yaw;
    const bub=new THREE.Mesh(new THREE.SphereGeometry(3.6,16,12),new THREE.MeshStandardMaterial({color:0x9fe8ff,transparent:true,opacity:.28,roughness:.05,depthWrite:false}));bub.visible=false;bub.position.y=1.8;c.m.add(bub);c.bub=bub;R.cars.push(c);});
  R.me=R.cars[0];krHudRace();krMap();
  cam.near=.5;cam.far=1600;cam.fov=62;cam.updateProjectionMatrix();krCam(1,true);
  setTimeout(()=>{if(KR.on&&KR.race===R)say(KR_SAY.ready);},400);}
function krUse(c){if(!c.item||KR.race.fin&&c.me)return;const it=c.item;c.item=null;const R=KR.race;
  if(it==='boost'){c.boost=1.6;if(c.me){say(KR_SAY.boost);krSfx('boost');}}
  else if(it==='bubble'){c.shield=7;c.bub.visible=true;if(c.me){say(KR_SAY.bubble);krSfx('bubble');}}
  else if(it==='honk'){if(c.me){say(KR_SAY.honk);tone(392,.25,'sawtooth',.12);tone(330,.3,'sawtooth',.12,.25);}R.cars.forEach(o=>{if(o!==c&&!(o.me&&KR.lv==='little')&&o.prog>c.prog&&o.prog-c.prog<40&&!o.shield){o.slow=1.4;o.lane=-Math.sign(o.lat||1)*R.W*.35;}});}
  else if(it==='leaf'){if(c.me)say(KR_SAY.leaf);const i=(c.ti-4+R.n)%R.n,p=R.P[i];const g=new THREE.Group();g.position.set(c.x-Math.sin(c.yaw)*5,R.hAt(i)+.1,c.z-Math.cos(c.yaw)*5);
    ['#c0392b','#e67e22','#f1c40f','#8e5a2a'].forEach((cl,j)=>{for(let q=0;q<6;q++){const lf=new THREE.Mesh(new THREE.CircleGeometry(.5,5),M(cl,{side:THREE.DoubleSide}));lf.rotation.x=-Math.PI/2+.3*Math.random();lf.position.set((Math.random()-.5)*3,.1+q*.06,(Math.random()-.5)*3);g.add(lf);}});
    R.S.add(g);R.leaves.push({g,x:g.position.x,z:g.position.z,t:12,by:c});}
  krHudItem();}
function krUpdCar(c,dt){const R=KR.race,L=KR_LV[KR.lv],TK=R.TK,me=c.me;
  c.boost=Math.max(0,c.boost-dt);c.slow=Math.max(0,c.slow-dt);c.spin=Math.max(0,c.spin-dt);if(c.shield>0){c.shield-=dt;if(c.shield<=0)c.bub.visible=false;}
  krNearest(c);const i=c.ti,t=R.T[i];
  let steer=0,gas=0;
  if(!R.go||c.done&&!me){gas=c.done?0:0;}
  else if(me&&!c.done){steer=(KR.in.r?1:0)-(KR.in.l?1:0);gas=L.auto?1:(KR.in.g?1:0)-(KR.in.b?1:0);}
  else{/* computer racers: aim at a point ahead in their lane */const la=(i+8)%R.n,p=R.P[la],l=R.N[la];const tx=p.x+l.x*c.lane,tz=p.z+l.z*c.lane;let a=Math.atan2(tx-c.x,tz-c.z)-c.yaw;a=Math.atan2(Math.sin(a),Math.cos(a));steer=Math.max(-1,Math.min(1,-a*2.2));gas=1;
    c.aiT-=dt;if(c.aiT<0){c.aiT=3+Math.random()*5;c.lane=(Math.random()*2-1)*R.W*.28;if(c.item&&Math.random()<.6&&!(KR.lv==='little'&&c.item==='leaf'))krUse(c);}}
  /* help with steering: lean toward the road's direction (and back to the middle when little) */
  const ty=Math.atan2(t.x,t.z);let da=ty-c.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));
  const asst=me?L.assist:0;
  let max=me?L.max:L.max*c.skill;
  if(!me&&R.go){const gap=R.me.prog-c.prog;max*=gap>25?1.12:gap<-35?(KR.lv==='little'?.8:.92):1;}
  if(c.boost>0)max*=1.4;if(c.slow>0)max*=.7;const off=Math.abs(c.lat)>R.W/2+.6;if(off)max*=.55;
  const acc=gas>0?(c.sp<max?11:-4):gas<0?-22:-5;c.sp=Math.max(gas<0?-6:0,Math.min(Math.max(max,c.sp-30*dt),c.sp+acc*dt));if(c.sp>max)c.sp=Math.max(max,c.sp-14*dt);
  const turn=1.9*Math.min(1,Math.abs(c.sp)/8)*(c.sp<0?-1:1);
  if(c.spin>0){c.yaw+=dt*9;c.sp*=Math.exp(-1.2*dt);}
  else{c.yaw+=(-steer)*turn*dt;if(asst>0){c.yaw+=da*asst*3*dt;if(KR.lv==='little'&&me&&!KR.in.l&&!KR.in.r){const lt=-c.lat;c.yaw+=Math.max(-.4,Math.min(.4,lt*.04))*dt*3*Math.sign(Math.cos(da));}}}
  /* grip: velocity follows the heading (slower on snow: sliding!) */
  const grip=TK.k==='snow'?2.2:7,hx=Math.sin(c.yaw)*c.sp,hz=Math.cos(c.yaw)*c.sp,k=Math.min(1,grip*dt);c.vx+=(hx-c.vx)*k;c.vz+=(hz-c.vz)*k;
  c.x+=c.vx*dt;c.z+=c.vz*dt;
  /* walls: soft barrier a little outside the curbs */
  krNearest(c);const lim=R.W/2+3;if(Math.abs(c.lat)>lim){const l=R.N[c.ti],e=c.lat-Math.sign(c.lat)*lim;c.x-=l.x*e;c.z-=l.z*e;c.sp*=.97;const vn=c.vx*l.x+c.vz*l.z;if(Math.sign(vn)===Math.sign(c.lat)){c.vx-=l.x*vn*1.6;c.vz-=l.z*vn*1.6;c.yaw+=Math.sign(c.lat)*Math.min(.25,Math.abs(vn)*.02)*(c.sp>0?1:-1);if(me&&Math.abs(vn)>2)krSfx('wall',Math.abs(vn));}}
  /* height: follow the road, fly off the ramp */
  const gy=R.hAt(c.ti);if(R.jump&&c.ti===R.jump.b&&!c.air&&c.sp>12){c.air=true;c.vy=c.sp*.22;}
  if(c.air){c.vy-=22*dt;c.y+=c.vy*dt;if(c.y<=gy){c.y=gy;c.air=false;if(me)tone(140,.15,'triangle',.15);}}else c.y+=(gy-c.y)*Math.min(1,dt*12);
  /* laps */
  const lap=Math.floor(c.prog/R.n);if(lap>c.lap&&lap>=1){c.lap=lap;if(me&&!c.done){const lt=R.t-R.lapT;R.lapT=R.t;if(!R.best||lt<R.best)R.best=lt;
      if(lap>=L.laps){c.done=true;R.fin=true;krFinish();}else if(lap===L.laps-1){say(KR_SAY.final);krBig('🏁','Last lap!',2200);snd.chime&&snd.chime();}else{say(KR_SAY.lap2);krBig('2️⃣','Lap '+(lap+1)+'!',2000);}}
    else if(!me&&lap>=L.laps&&!c.done){c.done=true;c.ft=R.t;}}
  /* item boxes */
  for(const b of R.ib){if(b.t>0)continue;if((b.m.position.x-c.x)**2+(b.m.position.z-c.z)**2<5.5&&Math.abs(b.m.position.y-1.4-c.y)<3){b.t=3;b.m.visible=false;if(!c.item){const pool=KR.lv==='little'&&!me?['boost','bubble']:KR_ITEMS.map(q=>q[0]);
        c.item=me&&KR.lv==='little'?(Math.random()<.6?'boost':'bubble'):pool[(Math.random()*pool.length)|0];if(me){krSfx('box');krHudItem();if(!R.said.item){R.said.item=1;say(KR_SAY.item);}}}}}
  /* leaf piles */
  for(const f of R.leaves){if(f.t<=0||f.by===c)continue;if((f.x-c.x)**2+(f.z-c.z)**2<9){f.t=0;f.g.visible=false;if(c.shield>0){c.shield=0;c.bub.visible=false;continue;}if(me&&KR.lv==='little')continue;c.spin=1.1;if(me){say(KR_SAY.twirl);krSfx('leaf');krSfx('twirl');}}}
  /* draw */
  c.wob=Math.max(0,(c.wob||0)-dt);c.m.position.set(c.x,c.y+(c.wob>0?Math.sin(c.wob*30)*.08:0),c.z);c.m.rotation.y=c.yaw;c.m.rotation.z=(c.air?0:-steer*.04*Math.min(1,c.sp/20))+(c.wob>0?Math.sin(c.wob*24)*.06*c.wob:0);
  const W=c.m.userData.W;if(W)for(const w of W)w.rotation.x+=c.sp*dt/.45;if(c.m.userData.rotor)c.m.userData.rotor.rotation.y+=dt*(10+c.sp);if(c.m.userData.siren){const on=((R.t*6)|0)%2;c.m.userData.siren.material.color.setHex(on?0xff2020:0x400808);c.m.userData.siren2.material.color.setHex(on?0x101840:0x2050ff);}}
/* how sideways the car is sliding (snow) */
function c_ang(c){const s=Math.hypot(c.vx,c.vz);if(s<1)return 0;return Math.atan2(c.vx,c.vz)-c.yaw;}
/* cars bump each other apart (no damage) */
function krBump(){const C=KR.race.cars;for(let a=0;a<C.length;a++)for(let b=a+1;b<C.length;b++){const p=C[a],q=C[b],dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d>0&&d<3.6){
    const e=(3.6-d)/2,nx=dx/d,nz=dz/d;p.x-=nx*e;p.z-=nz*e;q.x+=nx*e;q.z+=nz*e;
    /* bounce: swap some of the push along the line between them, like bumper cars */
    const rv=(q.vx-p.vx)*nx+(q.vz-p.vz)*nz;if(rv<0){const j=-(1.7)*rv/2+1.5;p.vx-=nx*j;p.vz-=nz*j;q.vx+=nx*j;q.vz+=nz*j;
      const side=(sx,sz,c)=>Math.sign(Math.sin(c.yaw)*sz-Math.cos(c.yaw)*sx);p.yaw+=.12*side(nx,nz,p);q.yaw-=.12*side(nx,nz,q);p.wob=q.wob=.5;
      if(p.me||q.me)krSfx('bump',-rv);}}}}
function krCam(dt,snap){const c=KR.race.me,f=new V3(Math.sin(c.yaw),0,Math.cos(c.yaw));const por=innerWidth<innerHeight,back=(KR_VEH[c.v][0]==='bus'?10:8.5)*(por?1.15:1);
  const want=new V3(c.x-f.x*back,c.y+(por?4.6:3.6),c.z-f.z*back);if(snap)cam.position.copy(want);else cam.position.lerp(want,1-Math.exp(-dt*6));
  cam.lookAt(c.x+f.x*(por?12:7),c.y+1.4,c.z+f.z*(por?12:7));const fv=(por?Math.min(100,62+30*(innerHeight/innerWidth-1)):62)+(c.boost>0?8:0);if(Math.abs(cam.fov-fv)>.1){cam.fov+=(fv-cam.fov)*Math.min(1,dt*3);cam.updateProjectionMatrix();}
  const R=KR.race;R.sun.position.set(c.x+60,140,c.z+40);R.sun.target.position.set(c.x,0,c.z);if(KR.snow){KR.snow.position.set(c.x,0,c.z);}}

function krUpd(dt){if(!KR.on||!KR.race)return;const R=KR.race;dt=Math.min(dt,.05);KR.t+=dt;
  if(KR.pick)return;
  R.t+=dt;
  if(!R.go){const s=Math.ceil(-R.t);if(R.cd!==s&&s>=1&&s<=3){R.cd=s;krBig(''+s,'',800);tone(440,.18,'square',.08);if(KR.lights)KR.lights.forEach((m,i)=>m.material.color.setHex(i<4-s?0xff2a2a:0x331111));}
    if(R.t>=0){R.go=true;R.lapT=0;krBig('GO!','',900);krMusStart();tone(880,.4,'square',.1);krSfx('cheer');if(KR.lights)KR.lights.forEach(m=>m.material.color.setHex(0x2aff5a));}}
  for(const c of R.cars)krUpdCar(c,dt);krBump();
  for(const b of R.ib){if(b.t>0){b.t-=dt;if(b.t<=0)b.m.visible=true;}b.m.rotation.y+=dt*1.5;b.m.rotation.x=Math.sin(KR.t+b.i)*.3;}
  for(const f of R.leaves)if(f.t>0){f.t-=dt;if(f.t<=0)f.g.visible=false;}
  for(const g of KR.boats)g.position.x+=Math.sin(KR.t*.1+g.id)*.02;
  if(KR.snow){const a=KR.snow.geometry.attributes.position;for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*4;if(y<0)y+=60;a.setY(i,y);}a.needsUpdate=true;}
  krCam(dt);
  {const me=R.me,v=Math.abs(me.sp);if(R.fin)engine(.01,300,.01,50);else engine(.025+v*.0016,300+v*42,.025+v*.0011,48+v*5.5);
    if(R.TK.k==='snow'&&v>10){const sl=Math.abs(Math.sin(c_ang(me)));if(sl>.25)krSfx('skid');}}
  /* flags flap, the crowd bounces */
  if(KR.flags)for(const f of KR.flags)f.rotation.y+=Math.sin(KR.t*3+f.id)*.02;
  if(KR.fan&&(KR.fr&1)){const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),one=new V3(1,1,1),ex=R.fin?3:1;KR.crowd.forEach((c,k)=>{const j=Math.max(0,Math.sin(KR.t*(4+ex*2)+c[3]))*.25*ex;m4.compose(new V3(c[0],c[1]+j,c[2]),q,one);KR.fan.setMatrixAt(k,m4);m4.compose(new V3(c[0],c[1]+.7+j,c[2]),q,one);KR.hd.setMatrixAt(k,m4);});KR.fan.instanceMatrix.needsUpdate=KR.hd.instanceMatrix.needsUpdate=true;}
  /* place */
  const me=R.me;if(!me.done){let p=1;for(const c of R.cars)if(c!==me&&(c.done||c.prog>me.prog))p++;R.place=p;}
  if((KR.fr=(KR.fr||0)+1)%3===0)krHudTick();}
function krScene(){return KR.scene||(KR.scene=new THREE.Scene());}

/* ---------- sound effects (made on the fly, no files) ---------- */
function krNoise(dur,vol,f0,f1,type){if(typeof AC==='undefined'||!AC||muted)return;try{const t=AC.currentTime,len=Math.max(1,(dur*AC.sampleRate)|0),b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type=type||'bandpass';f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+dur);f.Q.value=1.2;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(master||AC.destination);s.start(t);s.stop(t+dur);}catch(e){}}
function krSfx(k,v){const now=performance.now();KR.sfxT=KR.sfxT||{};if(now-(KR.sfxT[k]||0)<(k==='wall'?280:k==='bump'?200:0))return;KR.sfxT[k]=now;
  if(k==='bump'){krNoise(.18,Math.min(.5,.15+v*.03),600,120,'lowpass');tone(110,.15,'triangle',.18);tone(160,.1,'square',.05,.03);}
  else if(k==='wall'){krNoise(.25,Math.min(.35,.08+v*.02),2400,900);tone(90,.12,'triangle',.12);}
  else if(k==='boost'){krNoise(.8,.25,300,4000);tone(330,.5,'sawtooth',.05);tone(660,.5,'sawtooth',.04,.1);tone(990,.4,'sine',.05,.25);}
  else if(k==='box'){[880,1108,1318,1760].forEach((f,i)=>tone(f,.12,'sine',.1,i*.05));}
  else if(k==='leaf'){krNoise(.35,.3,3500,1500,'highpass');}
  else if(k==='twirl'){for(let i=0;i<6;i++)tone(500+i*120,.12,'sine',.08,i*.08);}
  else if(k==='bubble'){for(let i=0;i<5;i++)tone(400+i*200,.1,'sine',.08,i*.06);}
  else if(k==='skid'){krNoise(.3,.12,3000,2000);}
  else if(k==='cheer'){krNoise(1.6,.18,1400,900);krNoise(1.2,.12,2200,1600);}}
/* ---------- race music: an original bouncy chiptune (square-wave lead, triangle bass, offbeat chords, little drums).
   8 bars, C - Am - F - G - C - Am - F/G - C. Each track plays it in its own key; the last lap speeds up. ---------- */
const KR_LEAD=[[[76,2],[79,2],[84,2],[79,1],[76,1],[-1,1],[74,1],[76,2],[79,4]],[[81,2],[79,1],[76,1],[72,2],[76,2],[74,2],[72,2],[69,4]],
  [[77,2],[81,2],[84,2],[81,1],[77,1],[-1,1],[76,1],[77,2],[81,4]],[[79,2],[83,2],[86,2],[83,2],[79,2],[77,2],[74,4]],
  [[84,1],[83,1],[84,2],[79,2],[76,2],[79,1],[81,1],[79,2],[76,4]],[[76,2],[72,2],[76,2],[81,2],[79,2],[76,2],[74,4]],
  [[77,2],[76,2],[74,2],[72,2],[74,2],[76,2],[79,2],[83,2]],[[84,6],[79,2],[84,4],[-1,4]]];
const KR_CH=[[48,[60,64,67]],[45,[57,60,64]],[41,[57,60,65]],[43,[55,59,62]],[48,[60,64,67]],[45,[57,60,64]],[41,[57,60,65],43,[55,59,62]],[48,[60,64,67]]];
const KR_KEY={garden:0,storrow:2,logan:5,snow:-3};
const KRM={on:false,g:null,step:0,t:0,iv:0};
const mf=n=>440*Math.pow(2,(n-69)/12);
function krNote(f,t,d,type,vol,dest){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.setValueAtTime(vol,t+Math.max(.01,d*.7));g.gain.linearRampToValueAtTime(0,t+d);o.connect(g);g.connect(dest);o.start(t);o.stop(t+d+.02);}
function krDrum(k,t,dest){if(k==='kick'){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+.12);g.gain.setValueAtTime(.5,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g);g.connect(dest);o.start(t);o.stop(t+.16);return;}
  const len=k==='snare'?.12:.04,b=AC.createBuffer(1,(len*AC.sampleRate)|0,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=b;f.type='highpass';f.frequency.value=k==='snare'?1200:6000;g.gain.setValueAtTime(k==='snare'?.22:.08,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f);f.connect(g);g.connect(dest);s.start(t);}
function krMusStep(i,t,sp){const bar=(i>>4)%8,st=i&15,key=KR_KEY[(KR.race&&KR.race.TK.k)||'garden']||0,g=KRM.g,snow=KR.race&&KR.race.TK.k==='snow';
  /* lead */let pos=0;for(const [n,l] of KR_LEAD[bar]){if(pos===st&&n>0)krNote(mf(n+key),t,l*sp*.92,snow?'triangle':'square',snow?.11:.055,g);pos+=l;}
  /* bass: root, octave, fifth, octave on eighth notes */const c=KR_CH[bar],half=c.length>2&&st>=8,root=(half?c[2]:c[0])+key,tri=half?c[3]:c[1];
  if(st%2===0){const off=[0,12,7,12][(st>>1)%4];krNote(mf(root+off),t,sp*1.8,'triangle',.16,g);}
  /* offbeat chord stabs */if(st%4===2)tri.forEach(n=>krNote(mf(n+key),t,sp*.7,'square',.018,g));
  /* drums */if(st%8===0)krDrum('kick',t,g);if(st%8===4)krDrum('snare',t,g);if(st%2===0)krDrum('hat',t,g);}
function krMusTick(){if(!KRM.on||!AC)return;const R=KR.race,fast=R&&R.me&&R.me.lap>=KR_LV[KR.lv].laps-1&&KR_LV[KR.lv].laps>1;const bpm=fast?168:144,sp=60/bpm/4;
  let talk=false;try{talk=!!((typeof RV!=='undefined'&&RV.src)||(window.speechSynthesis&&speechSynthesis.speaking));}catch(e){}KRM.g.gain.setTargetAtTime(KR.musOff?0:talk?.35:.8,AC.currentTime,.12);
  if(KRM.t<AC.currentTime)KRM.t=AC.currentTime+.05;while(KRM.t<AC.currentTime+.25){krMusStep(KRM.step,KRM.t,sp);KRM.step=(KRM.step+1)%128;KRM.t+=sp;}}
function krMusStart(){if(typeof AC==='undefined'||!AC)return;krMusStop();KRM.g=AC.createGain();KRM.g.gain.value=.8;KRM.g.connect(master||AC.destination);KRM.on=true;KRM.step=0;KRM.t=AC.currentTime+.1;KRM.iv=setInterval(krMusTick,40);krMusTick();}
function krMusStop(){KRM.on=false;clearInterval(KRM.iv);if(KRM.g){const g=KRM.g;try{g.gain.setTargetAtTime(0,AC.currentTime,.15);setTimeout(()=>{try{g.disconnect();}catch(e){}},800);}catch(e){}KRM.g=null;}}
/* ---------- finish ---------- */
function krFinish(){krMusStop();const R=KR.race,me=R.me;me.ft=R.t;let p=1;for(const c of R.cars)if(c!==me&&c.done&&c.ft<=me.ft)p++;R.place=p;
  snd.fanfare();krSfx('cheer');confetti();addStar(p===1?3:2);say(p===1?KR_SAY.p1:p===2?KR_SAY.p2:p===3?KR_SAY.p3:KR_SAY.pN);
  if(KR.lv==='pro'||KR.lv==='big'){const k='kr-best-'+KR.trk;let b=0;try{b=+localStorage.getItem(k)||0;}catch(e){}if(!b||R.best<b)try{localStorage.setItem(k,R.best.toFixed(2));}catch(e){}R.bestOld=b;}
  setTimeout(()=>{if(!KR.on||KR.race!==R)return;krResults();},3200);}
function krResults(){const R=KR.race,me=R.me,h=$('krEnd');const medal=['🥇','🥈','🥉'][R.place-1]||'🏅';
  h.querySelector('h2').textContent=medal+' '+KR_ORD[R.place-1]+' place!';
  let s='You raced as '+KR_VEH[me.v][1]+' '+KR_VEH[me.v][2]+' on '+KR_TRK[KR.trk].n+'.';if(R.best)s+='<br>Best lap '+R.best.toFixed(2)+'s'+(R.bestOld&&R.bestOld<R.best?' (record '+R.bestOld.toFixed(2)+'s)':R.bestOld?' 🏆 new record!':'');
  if(R.place>3)s+='<br>Everybody gets a medal for great racing!';h.querySelector('p').innerHTML=s;h.classList.remove('hide');}

/* ---------- HUD + picker ---------- */
function krBig(a,b,ms){const e=$('krBig');e.innerHTML='<b>'+a+'</b>'+(b?'<span>'+b+'</span>':'');e.style.opacity=1;clearTimeout(KR.bigT);KR.bigT=setTimeout(()=>e.style.opacity=0,ms||1500);}
function krHudItem(){const c=KR.race&&KR.race.me,b=$('krItem');if(!c||!c.item){b.innerHTML='<i>❔</i>';b.classList.add('empty');return;}const it=KR_ITEMS.find(q=>q[0]===c.item);b.innerHTML='<i>'+it[1]+'</i><span>'+it[2]+'</span>';b.classList.remove('empty');}
function krHudTick(){const R=KR.race,L=KR_LV[KR.lv],me=R.me;$('krPos').innerHTML=KR_ORD[R.place-1]+'<small>of 6</small>';$('krLap').innerHTML='Lap '+Math.min(L.laps,Math.max(1,me.lap+1))+'<small>of '+L.laps+'</small>';
  const mc=$('krMap'),g=mc.getContext('2d');g.clearRect(0,0,mc.width,mc.height);if(KR.mapImg)g.drawImage(KR.mapImg,0,0);for(let i=R.cars.length-1;i>=0;i--){const c=R.cars[i],p=KR.mapF(c.x,c.z);g.fillStyle=c.me?'#ffd23f':'#fff';g.beginPath();g.arc(p[0],p[1],c.me?6:4,0,7);g.fill();if(c.me){g.strokeStyle='#000';g.lineWidth=1.5;g.stroke();}}}
function krMap(){const R=KR.race,mc=$('krMap'),S=mc.width;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;R.P.forEach(p=>{x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);});
  const sc=(S-16)/Math.max(x1-x0,z1-z0);KR.mapF=(x,z)=>[8+(x-x0)*sc+((S-16)-(x1-x0)*sc)/2,8+(z-z0)*sc+((S-16)-(z1-z0)*sc)/2];
  const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.strokeStyle='#ffffffcc';g.lineWidth=5;g.lineJoin='round';g.beginPath();R.P.forEach((p,i)=>{const q=KR.mapF(p.x,p.z);i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);});g.closePath();g.stroke();KR.mapImg=c;}
function krHudRace(){$('krPick').classList.add('hide');$('krEnd').classList.add('hide');$('krRace').classList.remove('hide');const L=KR_LV[KR.lv];$('krGas').classList.toggle('hide',!!L.auto);$('krBrk').classList.toggle('hide',!!L.auto);krHudItem();}
function krHud(){if($('krHud'))return;const st=document.createElement('style');
  st.textContent='#krHud{position:fixed;inset:0;z-index:7;pointer-events:none;font-family:inherit;color:#fff;-webkit-user-select:none;user-select:none}#krHud .hide{display:none!important}#krHud button{pointer-events:auto;touch-action:none;-webkit-tap-highlight-color:transparent}'+
  '#krRace .tl{position:absolute;top:max(64px,calc(env(safe-area-inset-top) + 56px));left:10px;display:flex;gap:8px}#krRace .pl{background:#0009;border-radius:14px;padding:6px 12px;font-weight:800;font-size:24px;line-height:1}#krRace .pl small{display:block;font-size:11px;font-weight:700;opacity:.8}'+
  '#krMap{position:absolute;right:10px;top:max(64px,calc(env(safe-area-inset-top) + 56px));width:110px;height:110px;background:#0006;border-radius:14px}'+
  '#krRace .st{position:absolute;bottom:max(14px,env(safe-area-inset-bottom));left:12px;display:flex;gap:12px}#krRace .st button{width:84px;height:84px;border-radius:50%;background:#ffffff35;border:3px solid #fffa;color:#fff;font-size:34px;font-weight:800}#krRace .st button.on{background:#ffffff80}'+
  '#krRace .rt{position:absolute;bottom:max(14px,env(safe-area-inset-bottom));right:12px;display:flex;gap:10px;align-items:flex-end}#krRace .rt button{width:84px;height:84px;border-radius:50%;border:3px solid #fffa;color:#fff;font-weight:800;font-size:18px}'+
  '#krGas{background:#2e9e57cc}#krBrk{background:#c0392bcc;width:64px!important;height:64px!important}#krGas.on,#krBrk.on{filter:brightness(1.4)}'+
  '#krItem{width:96px!important;height:96px!important;background:radial-gradient(#fff,#ffe6a8)!important;color:#1b2550!important;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 0 0 5px #ffd23f88}#krItem i{font-style:normal;font-size:40px;line-height:1}#krItem span{font-size:10px}#krItem.empty{opacity:.45;box-shadow:none}'+
  '@media (orientation:portrait){#krRace .st button{width:72px;height:72px;font-size:30px}#krRace .rt{flex-direction:column;align-items:center;gap:10px}#krItem{order:-1;width:84px!important;height:84px!important}#krBrk{order:1}#krGas{order:2;width:80px!important;height:80px!important}#krRace .st{gap:10px}}'+
  '#krBig{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);text-align:center;transition:opacity .3s;opacity:0;text-shadow:0 4px 18px #000a}#krBig b{display:block;font-size:clamp(60px,16vmin,120px);line-height:1}#krBig span{font-size:clamp(20px,5vmin,34px);font-weight:800}'+
  '#krPick,#krEnd{position:absolute;inset:0;pointer-events:auto;background:#0b1430ee;display:flex;align-items:center;justify-content:center;padding:66px 12px 84px;overflow:auto}#krPick{align-items:flex-start}#krPick .w,#krEnd .w{max-width:720px;width:100%;text-align:center}'+
  '#krPick h2{margin:0;font-size:clamp(20px,5vmin,34px)}@media (max-height:500px){#krPick h3{margin:6px 0 4px!important}#krPick .row button{padding:5px 10px!important}#krPick .row button i{font-size:26px!important}#krPick{padding-top:58px!important}}#krPick h3{margin:12px 0 6px;font-size:15px;opacity:.85;font-weight:700}#krPick .row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}#krPick button,#krEnd button{touch-action:manipulation!important}#krPick,#krEnd{touch-action:pan-y;-webkit-overflow-scrolling:touch}@media (orientation:portrait){#krPick{padding-bottom:110px!important}#krPick .row{gap:6px}#krPick .row button{min-width:0!important;width:calc(33% - 6px);padding:6px 4px!important;font-size:13px!important}#krPick .row button i{font-size:26px!important}#krPick h3{margin:8px 0 4px!important}#krPick .go{left:max(16px,env(safe-area-inset-left));right:max(16px,env(safe-area-inset-right))!important;padding:0!important}}'+
  '#krPick .row button{background:#ffffff1f;color:#fff;border-radius:16px;padding:8px 12px;min-width:96px;font-weight:800;font-size:15px;display:flex;flex-direction:column;align-items:center;gap:2px;border:3px solid transparent}#krPick .row button i{font-style:normal;font-size:32px;line-height:1.1}#krPick .row button small{font-size:11px;opacity:.8;font-weight:600}'+
  '@media (max-height:500px){#krPick .w{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:5px 12px}#krPick h2{grid-column:1/-1;font-size:20px}#krPick h3{margin:0!important;text-align:right;font-size:14px!important}#krPick .row{justify-content:flex-start!important;gap:6px!important}#krPick .row button{min-width:78px!important;padding:3px 6px!important;font-size:13px!important}#krPick .row button i{font-size:22px!important}}'+
  '#krPick .row button.on{background:#fff;color:#1b2550;border-color:#ffd23f}#krPick .go{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:2;min-height:64px;padding:0 44px;border-radius:20px;background:#2e9e57;color:#fff;font-weight:800;font-size:26px;box-shadow:0 6px 0 #0005}'+
  '#krEnd .w{background:#fff;color:#1b2550;border-radius:24px;padding:18px 20px;max-width:440px}#krEnd h2{margin:0;font-size:32px}#krEnd p{font-size:17px;line-height:1.4;margin:8px 0 14px}#krEnd button{min-height:54px;padding:0 18px;margin:4px;border-radius:16px;font-weight:800;font-size:18px;color:#fff;background:#3b6fe0}#krEnd button.g{background:#2e9e57}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='krHud';h.className='hide';
  const row=(arr,key)=>'<div class="row" data-k="'+key+'">'+arr.map((x,i)=>'<button data-i="'+i+'"><i>'+x[0]+'</i>'+x[1]+(x[2]?'<small>'+x[2]+'</small>':'')+'</button>').join('')+'</div>';
  h.innerHTML='<div id="krRace" class="hide"><div class="tl"><div class="pl" id="krPos">1st</div><div class="pl" id="krLap">Lap 1</div><button class="pl" id="krMus" aria-label="Music" style="pointer-events:auto;color:#fff">🎵</button></div><canvas id="krMap" width="220" height="220"></canvas><div id="krBig"></div>'+
   '<div class="st"><button id="krL" aria-label="Left">◀</button><button id="krR" aria-label="Right">▶</button></div><div class="rt"><button id="krBrk" aria-label="Brake">⏪</button><button id="krItem" aria-label="Use item"><i>❔</i></button><button id="krGas" aria-label="Go">GO</button></div></div>'+
   '<div id="krPick" class="hide"><div class="w"><h2>🏁 Boston Grand Prix</h2><h3>Who are you?</h3>'+row(Object.keys(KR_LV).map(k=>[KR_LV[k].e,KR_LV[k].n,KR_LV[k].a]),'lv')+
   '<h3>Pick your racer</h3>'+row(KR_VEH.map(v=>[v[1],v[2]]),'veh')+'<h3>Pick a track</h3>'+row(KR_TRK.map(t=>[t.e,t.n]),'trk')+'<br><button class="go">GO! 🏁</button><p id="krBest" style="font-size:13px;opacity:.8"></p></div></div>'+
   '<div id="krEnd" class="hide"><div class="w"><h2></h2><p></p><button class="g" id="krAgain">Race again</button><button id="krNew">New race</button><button id="krHome">Home</button></div></div>';
  document.body.appendChild(h);
  const lvKeys=Object.keys(KR_LV);
  const mark=()=>{h.querySelectorAll('#krPick .row').forEach(r=>{const k=r.dataset.k,cur=k==='lv'?lvKeys.indexOf(KR.lv):KR[k];r.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.i===cur));});
    const bs=KR_TRK.map((t,i)=>{let b=0;try{b=+localStorage.getItem('kr-best-'+i)||0;}catch(e){}return b?t.e+' '+b.toFixed(2)+'s':'';}).filter(Boolean);$('krBest').textContent=bs.length?'Best laps: '+bs.join(' · '):'';};
  KR.mark=mark;
  h.querySelectorAll('#krPick .row').forEach(r=>r.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.dataset.i;if(r.dataset.k==='lv')KR.lv=lvKeys[i];else KR[r.dataset.k]=i;tone(660,.08,'sine',.1);mark();
    try{localStorage.setItem('kr-pick',JSON.stringify({lv:KR.lv,veh:KR.veh,trk:KR.trk}));}catch(_){}}));
  h.querySelector('#krPick .go').onclick=()=>{audioInit();KR.pick=false;krStart();};
  $('krAgain').onclick=()=>{KR.pick=false;krStart();};$('krNew').onclick=()=>krPickOpen();$('krHome').onclick=()=>setMode('menu');
  const hold=(id,k)=>{const b=$(id),on=e=>{e.preventDefault();KR.in[k]=1;b.classList.add('on');},off=()=>{KR.in[k]=0;b.classList.remove('on');};b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,off));};
  $('krMus').onclick=()=>{KR.musOff=!KR.musOff;$('krMus').textContent=KR.musOff?'🔇':'🎵';try{localStorage.setItem('kr-mus',KR.musOff?'0':'1');}catch(e){}};
  try{KR.musOff=localStorage.getItem('kr-mus')==='0';}catch(e){}$('krMus').textContent=KR.musOff?'🔇':'🎵';
  hold('krL','l');hold('krR','r');hold('krGas','g');hold('krBrk','b');$('krItem').addEventListener('pointerdown',e=>{e.preventDefault();if(KR.race&&KR.race.go)krUse(KR.race.me);});
  addEventListener('keydown',e=>{if(mode!=='kart')return;const k=e.key;if(k==='ArrowLeft'||k==='a')KR.in.l=1;else if(k==='ArrowRight'||k==='d')KR.in.r=1;else if(k==='ArrowUp'||k==='w')KR.in.g=1;else if(k==='ArrowDown'||k==='s')KR.in.b=1;else if(k===' '){if(KR.race&&KR.race.go)krUse(KR.race.me);}else return;e.preventDefault();e.stopPropagation();},true);
  addEventListener('keyup',e=>{if(mode!=='kart')return;const k=e.key;if(k==='ArrowLeft'||k==='a')KR.in.l=0;else if(k==='ArrowRight'||k==='d')KR.in.r=0;else if(k==='ArrowUp'||k==='w')KR.in.g=0;else if(k==='ArrowDown'||k==='s')KR.in.b=0;},true);}
function krPickOpen(){krMusStop();try{engine(0,200,0,40);}catch(e){}KR.pick=true;$('krRace').classList.add('hide');$('krEnd').classList.add('hide');$('krPick').classList.remove('hide');KR.mark();
  if(!KR.race){KR.scene=new THREE.Scene();KR.scene.background=new THREE.Color(0x0b1430);}}
function krEnter(){krHud();KR.on=true;KR.in={};KR.t=0;try{const p=JSON.parse(localStorage.getItem('kr-pick')||'null');if(p){KR.lv=p.lv in KR_LV?p.lv:'kid';KR.veh=p.veh|0;KR.trk=p.trk|0;}}catch(e){}
  $('krHud').classList.remove('hide');const cb=$('camb');if(cb)cb.classList.add('hide');KR.race=null;krPickOpen();say(KR_SAY.hello);}
function krLeave(){krMusStop();try{engine(0,200,0,40);}catch(e){}KR.on=false;KR.in={};const h=$('krHud');if(h)h.classList.add('hide');if(KR.race){KR.race.S.traverse(o=>{if(o.geometry)o.geometry.dispose();});}KR.race=null;KR.scene=null;cam.near=1;cam.far=14000;cam.fov=60;cam.updateProjectionMatrix();}
