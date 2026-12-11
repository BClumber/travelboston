'use strict';
/* =====================================================================
   SPACEPORT (mode 'spaceport'): the scenery and the spacecraft.
   Four kinds of place, each its own scene so near and far things never share one depth buffer:
     SPW.ground  the spaceport island in Boston Harbor (pad, tower, runway, landing pad, smoke), drawn as part of the Boston scene
     SPW.space   Earth, Moon and Mars in kilometres (orbit and the trips between them)
     SPW.moon / SPW.mars   the landing grounds in metres
   The spacecraft is always drawn last in SPW.craft, centred on the origin, after a depth clear.
   Spacecraft are generic shapes of famous kinds: no names, flags or company markings.
   ===================================================================== */
const SPW={built:false};
const SP_RE=6371;                     /* Earth radius, km (space scene) */
const SP_SUN=new V3(.55,.72,.42).normalize();
const SP_BOS={x:2900,z:200};          /* the launch pad on the Boston map: Boston Harbor, east of Logan */
const SP_PAD_Y=.5, SP_LZ={x:420,y:.3,z:160}, SP_RWY={x0:-300,len:3300,z:-700,y:.15}, SP_SEA={x:2600,z:900,y:-1.5};
const spM=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:.55,metalness:.1},o||{}));
const spB=c=>new THREE.MeshBasicMaterial({color:C(c)});
/* a tube standing on y0, h tall (top radius, bottom radius) */
function spTube(rt,rb,h,mat,y0,p,seg,x,z){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||32),mat);m.position.set(x||0,y0+h/2,z||0);if(p)p.add(m);return m;}
function spBell(r,h,y0,p,x,z){const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.38,r,h,18,1,true),spM('#3a3d44',{metalness:.7,roughness:.35,side:THREE.DoubleSide}));m.position.set(x||0,y0+h/2,z||0);p.add(m);return m;}
function spLathe(pts,mat,y0,p,seg){const g=new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(q[0],q[1])),seg||32);const m=new THREE.Mesh(g,mat);m.position.y=y0;if(p)p.add(m);return m;}
/* a flat, two-sided triangle fan (wings, fins) from points in the x/y/z of the parent */
function spTri(pts,mat,p){const g=new THREE.BufferGeometry(),a=[];for(let i=1;i<pts.length-1;i++)a.push(...pts[0],...pts[i],...pts[i+1]);g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();const m=new THREE.Mesh(g,mat);if(p)p.add(m);return m;}
/* engine flame: two cones pointing down from y, scaled each frame by the throttle */
const SP_PLUMES=[];
function spPlume(r,y,p,x,z,col){const g=new THREE.Group();g.position.set(x||0,y,z||0);
  const mk=(rr,c,o)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(rr,1,20,1,true),new THREE.MeshBasicMaterial({color:C(c),transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.rotation.x=Math.PI;m.position.y=-.5;g.add(m);return m;};
  mk(r,col||'#ff9a3c',.55);const inner=mk(r*.55,'#fff3b8',.9);inner.scale.y=.7;inner.position.y=-.35;
  g.userData={r,len:r*9};g.scale.set(1,.001,1);g.visible=false;p.add(g);SP_PLUMES.push(g);return g;}
/* thr 0..1, spread grows in thin air */
function spPlumeSet(g,thr,thin){if(!g)return;const on=thr>.02;g.visible=on;if(!on)return;const f=.85+Math.random()*.3,w=1+thin*1.6;g.scale.set(w*(.8+thr*.2),g.userData.len*(.35+thr*.65)*f*(1+thin*.8),w*(.8+thr*.2));}

/* ---------- textures ---------- */
function spTexSaturn(kind){return cvs(256,256,(g,w,h)=>{g.fillStyle='#f4f4f0';g.fillRect(0,0,w,h);g.fillStyle='#16181c';
  if(kind===1){g.fillRect(0,0,w/4,h*.32);g.fillRect(w/2,0,w/4,h*.32);g.fillRect(w/4,h*.72,w/4,h*.28);g.fillRect(w*.75,h*.72,w/4,h*.28);}
  else if(kind===2){g.fillRect(0,0,w,h*.08);}
  else if(kind===3){g.fillRect(0,h*.55,w/4,h*.45);g.fillRect(w/2,h*.55,w/4,h*.45);}
  g.strokeStyle='rgba(0,0,0,.08)';for(let x=0;x<w;x+=16){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}});}
function spTexSteel(tiles){return cvs(512,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);['#9aa0a6','#d9dde1','#aeb3b8','#eceff1','#a4a9ae'].forEach((c,i,a)=>gr.addColorStop(i/(a.length-1),c));g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.strokeStyle='rgba(60,60,60,.35)';g.lineWidth=2;for(let y=0;y<h;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
  for(let i=0;i<220;i++){g.fillStyle='rgba(255,255,255,'+Math.random()*.08+')';g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,10+Math.random()*60);}
  if(tiles){g.fillStyle='#17191c';g.fillRect(w*.0,0,w*.5,h);g.strokeStyle='#2a2d31';g.lineWidth=1;for(let y=0;y<h;y+=10)for(let x=(y/10%2)*6;x<w*.5;x+=12){g.strokeRect(x,y,12,10);}}});}
function spTexLattice(){const t=cvs(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#c8432f';g.lineWidth=7;g.strokeRect(3,0,w-6,h);g.lineWidth=4;g.beginPath();g.moveTo(0,0);g.lineTo(w,h);g.moveTo(w,0);g.lineTo(0,h);g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function spTexPuff(){return cvs(128,128,(g,w,h)=>{for(let i=0;i<9;i++){const x=w/2+(Math.random()-.5)*44,y=h/2+(Math.random()-.5)*44,r=26+Math.random()*24,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);}});}
function spTexPlanet(kind,w,h){return noiseTex(w,(u,v)=>{
    const n=fbm(u*1.0,v*.5,6),m=fbm(u*3+7,v*1.5+3,9),lat=Math.abs(v-.5)*2;
    if(kind==='earth'){if(lat>.86)return [236,242,248];const land=n+(m-.5)*.25>.55;
      if(!land){const d=.6+n*.4;return [18*d,70*d+10,140*d+20];}const dry=Math.abs(lat-.35)<.12&&m>.5;return dry?[176+m*30,150+m*20,98]:[56+m*40,110+m*40,48+m*20];}
    if(kind==='clouds'){const c=fbm(u*2+3,v+9,8);const a=Math.max(0,(c-.5)*3.2);return [255,255,255,Math.min(220,a*255)];}
    if(kind==='moon'){const k=150+n*70-(m>.62?40:0);return [k,k,k*1.02];}
    const k=.75+n*.5;return [190*k+(lat>.88?60:0),96*k+(lat>.88?140:0),56*k+(lat>.88?170:0)];},true);}
function spTexGround(kind){return rep(noiseTex(256,(u,v)=>{const n=fbm(u,v,8),m=N1(u*64,v*64);
  if(kind==='moon'){let k=120+n*80+(m-.5)*30;const cx=[[.3,.3,.09],[.7,.62,.06],[.55,.15,.04],[.15,.75,.05]];cx.forEach(c=>{const d=Math.hypot(u-c[0],v-c[1])/c[2];if(d<1)k-=30*(1-d);else if(d<1.25)k+=22;});return [k,k,k];}
  if(kind==='mars'){const k=.7+n*.5+(m-.5)*.2;return [176*k,88*k,48*k];}
  if(kind==='sand')return [205+n*30,188+n*25,150+n*20];
  const k=.55+n*.6+(m-.5)*.25;return [70*k+30,96*k+30,50*k+18];}),1,1);}
function spTexRunway(){return cvs(64,1024,(g,w,h)=>{g.fillStyle='#3b3e43';g.fillRect(0,0,w,h);g.fillStyle='#f2f2f2';for(let y=40;y<h-40;y+=48)g.fillRect(w/2-1.5,y,3,24);for(let i=0;i<6;i++){g.fillRect(6+i*9,8,5,26);g.fillRect(6+i*9,h-34,5,26);}g.fillRect(2,0,2,h);g.fillRect(w-4,0,2,h);});}
function spTexTarget(c1,c2){return cvs(256,256,(g,w,h)=>{g.fillStyle=c2;g.beginPath();g.arc(w/2,h/2,w/2-2,0,7);g.fill();g.strokeStyle=c1;g.lineWidth=18;g.beginPath();g.arc(w/2,h/2,w/2-18,0,7);g.stroke();g.lineWidth=22;g.beginPath();g.moveTo(w*.3,h*.3);g.lineTo(w*.7,h*.7);g.moveTo(w*.7,h*.3);g.lineTo(w*.3,h*.7);g.stroke();});}

/* ---------- spacecraft ---------- */
/* Each maker returns {root, L (height), stages:[{g, plume, push}], keep (what is left after the last stage), extra parts} */
function spMakeSaturn(){const root=new THREE.Group(),W=spM('#f2f2ee'),t1=spTexSaturn(1),t2=spTexSaturn(2),t3=spTexSaturn(3);
  const s1=new THREE.Group(),s2=new THREE.Group(),s3=new THREE.Group(),top=new THREE.Group();root.add(s1,s2,s3,top);
  spTube(5,5,42,spM('#fff',{map:t1}),6,s1);for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,f=new THREE.Mesh(new THREE.BoxGeometry(.35,8,3.2),spM('#1a1c20'));f.position.set(Math.cos(a)*6.3,9,Math.sin(a)*6.3);f.rotation.y=-a;s1.add(f);}
  spTube(5.6,6,3,spM('#d8d8d2'),3,s1);spBell(1.9,5.5,.5,s1);for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;spBell(1.7,5,.8,s1,Math.cos(a)*3,Math.sin(a)*3);}
  const p1=spPlume(6.5,.5,s1);
  spTube(5,5,5,spM('#fff',{map:t2}),48,s2);spTube(5,5,20,W,53,s2);spTube(5,5,2,spM('#1a1c20'),73,s2);const p2=spPlume(4.5,48,s2);
  spTube(3.3,5,5,W,75,s3);spTube(3.3,3.3,14,spM('#fff',{map:t3}),80,s3);const p3=spPlume(2.6,75,s3);
  spTube(2,3.3,9,W,94,top);spTube(2,2,7,spM('#c9cdd2',{metalness:.6,roughness:.3}),103,top);spTube(.25,2,3.6,spM('#e8e8e8',{metalness:.5,roughness:.3}),110,top);
  const tower=new THREE.Group();spTube(.35,.35,7,spM('#e0632a'),113.6,tower,8);spTube(.05,.5,2,spM('#e0632a'),120.6,tower,8);top.add(tower);
  return {root,L:122,R:5,stages:[{g:s1,plume:p1,push:-1},{g:s2,plume:p2,push:-1,drop:[tower]},{g:s3,plume:p3,push:-1}],keep:top,tower};}
function spMakeOrbiter(){const g=new THREE.Group(),Wt=spM('#f4f4f2'),Bk=spM('#1b1c1f');
  box(4.6,25,5.2,Wt,0,19,0,g);box(.12,25,5,Bk,-2.32,19,0,g);spTube(.4,2.6,6,Wt,31.5,g,20);const nose=spTube(.05,.4,.8,Bk,37.5,g,10);nose.position.x=0;
  box(1.2,2,3.4,Bk,1.9,30,0,g);   /* cockpit windows */
  [1,-1].forEach(s=>{spTri([[0,6.5,2.4*s],[0,6.5,12*s],[0,13,10.8*s],[0,24,2.6*s]],spM('#f4f4f2',{side:THREE.DoubleSide}),g);spTri([[-.05,6.5,2.5*s],[-.05,6.5,11.9*s],[-.05,24,2.7*s]],spM('#1b1c1f',{side:THREE.DoubleSide}),g).position.x=-.2;
    box(1.6,6,1.6,Wt,1.6,9,1.9*s,g);});
  spTri([[2.2,7,0],[2.2,15,0],[9.6,5.2,0],[9.6,2.4,0]],spM('#f4f4f2',{side:THREE.DoubleSide}),g);
  spBell(1.2,2.6,4.2,g,1,0);spBell(1.2,2.6,4.2,g,-.9,1.5);spBell(1.2,2.6,4.2,g,-.9,-1.5);box(4.4,2,5,Wt,0,6.5,0,g);
  const pl=spPlume(2.4,4.2,g);return {g,pl};}
function spMakeShuttle(){const root=new THREE.Group(),et=new THREE.Group(),srb=new THREE.Group(),orb=new THREE.Group();root.add(et,srb,orb);
  const Or=spM('#d9752f',{roughness:.8});spTube(4.2,4.2,40,Or,3,et);spLathe([[4.2,0],[4,4],[3.2,8],[1.8,11],[.3,13]],Or,43,et);spLathe([[0,0],[3,.6],[4.2,3]],Or,0,et);
  const sp=[];[6.4,-6.4].forEach(z=>{spTube(1.85,1.85,40,spM('#f2f2f0'),4,srb,20,0,z);const c=spLathe([[1.85,0],[1.5,3],[.6,5],[.05,5.6]],spM('#f2f2f0'),44,srb,20);c.position.z=z;spBell(1.9,3.5,.4,srb,0,z);sp.push(spPlume(3,.4,srb,0,z,'#ffc27a'));});
  const o=spMakeOrbiter();o.g.position.x=7.4;orb.add(o.g);
  return {root,L:56,R:6,stages:[{g:srb,plume:sp[0],plume2:sp[1],side:true,push:0},{g:et,plume:o.pl,push:-1}],keep:orb,orb:o.g,orbPl:o.pl};}
function spMakeFalconS1(){const g=new THREE.Group(),Wt=spM('#f3f3f1');spTube(1.85,1.85,42,Wt,2,g,24);spTube(1.85,1.85,4.5,spM('#18191c'),44,g,24);
  for(let i=0;i<9;i++){const a=i/8*Math.PI*2;spBell(.42,1.6,.4,g,i<8?Math.cos(a)*1.15:0,i<8?Math.sin(a)*1.15:0);}spTube(1.85,1.85,.5,spM('#2a2c30'),1.9,g,24);
  const legs=[],fins=[];for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,pv=new THREE.Group();pv.position.set(Math.cos(a)*1.95,2.2,Math.sin(a)*1.95);pv.rotation.y=-a;box(.35,10,.5,spM('#1d1e22'),0,5,0,pv);box(.9,.25,.9,spM('#1d1e22'),0,.1,0,pv);g.add(pv);legs.push(pv);
    const f=new THREE.Group();f.position.set(Math.cos(a)*1.85,46.5,Math.sin(a)*1.85);f.rotation.y=-a;box(.15,1.6,1.4,spM('#3a3d42',{metalness:.6}),.1,0,0,f);g.add(f);fins.push(f);}
  const pl=spPlume(2.2,.4,g);g.userData={legs,fins,pl};return g;}
/* landing legs: 0 = folded up against the booster, 1 = swung down and out; grid fins likewise */
function spLegs(g,k){const u=g.userData;u.legs.forEach(l=>{l.rotation.z=-k*(Math.PI-.62);});u.fins.forEach(f=>{f.rotation.z=-k*1.2;});}
function spMakeFalcon(){const root=new THREE.Group(),s1=spMakeFalconS1(),s2=new THREE.Group(),top=new THREE.Group();root.add(s1,s2,top);
  spTube(1.85,1.85,12,spM('#f3f3f1'),48.5,s2,24);spBell(1.1,2.6,46,s2);const p2=spPlume(1.7,46,s2);
  spTube(1.85,1.85,3,spM('#e9e9e6'),60.5,top,24);spLathe([[1.85,0],[1.6,1.6],[1.1,3.2],[.6,3.9],[0,4.1]],spM('#f6f6f4',{roughness:.4}),63.5,top,24);box(.5,.5,.6,spM('#16181c'),1.45,65,0,top);
  return {root,L:68,R:1.85,stages:[{g:s1,plume:s1.userData.pl,push:-1},{g:s2,plume:p2,push:-1}],keep:top,s1};}
function spMakeStarShip(){const g=new THREE.Group(),st=spM('#ffffff',{map:spTexSteel(true),metalness:.55,roughness:.35}),dk=spM('#202226',{roughness:.7});
  spTube(4.5,4.5,37,st,0,g,40);spLathe([[4.5,0],[4.3,4],[3.6,8],[2.4,11.5],[.8,13.6],[0,14]],st,37,g,40);
  [1,-1].forEach(s=>{const a=box(4,10,.35,dk,2.2,5.5,5.1*s,g);a.userData.flap=1;const f=box(3,6,.3,dk,1.6,41,3.9*s,g);f.rotation.x=-.22*s;});
  for(let i=0;i<3;i++){const a=i/3*Math.PI*2;spBell(.7,1.6,-1.6,g,Math.cos(a)*1.1,Math.sin(a)*1.1);spBell(1.2,2.2,-2.2,g,Math.cos(a+1)*2.8,Math.sin(a+1)*2.8);}
  g.userData.pl=spPlume(3.6,-1.6,g);return g;}
function spMakeStarship(){const root=new THREE.Group(),bo=new THREE.Group(),top=new THREE.Group();root.add(bo,top);const st=spM('#ffffff',{map:spTexSteel(false),metalness:.55,roughness:.35});
  spTube(4.5,4.5,69,st,2,bo,40);spTube(4.5,4.5,2.5,spM('#2b2d31'),71,bo,40);for(let i=0;i<13;i++){const a=i/10*Math.PI*2;spBell(.7,1.9,.2,bo,i<10?Math.cos(a)*3.2:Math.cos(a*3.3)*1.1,i<10?Math.sin(a)*3.2:Math.sin(a*3.3)*1.1);}
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,f=box(.4,4,4,spM('#3a3d42',{metalness:.6}),Math.cos(a)*4.8,67,Math.sin(a)*4.8,bo);f.rotation.y=-a;}
  const pb=spPlume(5,.2,bo);const ship=spMakeStarShip();ship.position.y=75.5;top.add(ship);
  return {root,L:125,R:4.5,stages:[{g:bo,plume:pb,push:-1},{g:null,plume:ship.userData.pl}],keep:top,ship,shipPl:ship.userData.pl};}
function spMakeLM(){const g=new THREE.Group(),gold=spM('#d6a630',{metalness:.85,roughness:.32}),sil=spM('#c4c8cc',{metalness:.6,roughness:.4}),dk=spM('#25272b');
  const ds=new THREE.Group(),as=new THREE.Group();g.add(ds,as);spTube(2.2,2.2,1.8,gold,1.3,ds,8);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,c=Math.cos(a),s=Math.sin(a),l=cyl(.09,.09,3.6,sil,c*3.1,1.6,s*3.1,ds,6);l.lookAt(c*4.4,0,s*4.4);l.rotateX(Math.PI/2);cyl(.55,.55,.15,sil,c*4.3,.08,s*4.3,ds,12);}
  spBell(.8,1.2,.4,ds);const pd=spPlume(1.3,.4,ds);
  box(3,2.2,2.6,sil,0,4.2,0,as);const cab=cyl(1.3,1.3,2.4,sil,1.1,4.6,0,as,12);cab.rotation.z=Math.PI/2;box(.1,.6,.5,dk,2.35,5,.5,as);box(.1,.6,.5,dk,2.35,5,-.5,as);
  box(1.6,1.6,1.6,gold,-1.6,4.2,0,as);const dish=cyl(.6,.05,.3,sil,-.5,6.2,.8,as,12);dish.rotation.x=.6;const pa=spPlume(.8,3.1,as);
  return {root:g,L:7,R:2.2,ds,as,pd,pa};}
function spMakeCSM(){const g=new THREE.Group();spTube(2,2,7,spM('#c9cdd2',{metalness:.6,roughness:.3}),2.5,g);spTube(.25,2,3.6,spM('#e8e8e8',{metalness:.5,roughness:.3}),9.5,g);spBell(1.2,2.5,0,g);const pl=spPlume(1.6,0,g);
  const lm=spMakeLM();lm.root.rotation.z=Math.PI;lm.root.position.y=20.5;lm.root.scale.setScalar(.95);g.add(lm.root);return {root:g,L:21,R:2,pl,lm};}
function spMakeCapsule(){const g=new THREE.Group();spTube(.3,2,3.6,spM('#e8e8e8',{metalness:.5,roughness:.3}),0,g,24);const hs=cyl(2,2,.3,spM('#5a3b22'),0,0,0,g,24);
  const glow=new THREE.Mesh(new THREE.SphereGeometry(3.2,20,12,0,Math.PI*2,Math.PI*.5,Math.PI*.5),new THREE.MeshBasicMaterial({color:C('#ff7a3a'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));glow.position.y=.6;g.add(glow);
  const ch=new THREE.Group(),ct=cvs(256,64,(q,w,h)=>{for(let i=0;i<8;i++){q.fillStyle=i%2?'#ffffff':'#e0452b';q.fillRect(i*w/8,0,w/8,h);}});
  for(let i=0;i<3;i++){const a=i/3*Math.PI*2,c=new THREE.Mesh(new THREE.SphereGeometry(9,20,8,0,Math.PI*2,0,Math.PI*.45),spM('#fff',{map:ct,side:THREE.DoubleSide,roughness:.9}));c.position.set(Math.cos(a)*7,30,Math.sin(a)*7);c.rotation.z=-Math.cos(a)*.25;c.rotation.x=Math.sin(a)*.25;ch.add(c);
    const ln=cyl(.04,.04,27,spM('#ddd'),Math.cos(a)*3.6,17,Math.sin(a)*3.6,ch,4);ln.lookAt(Math.cos(a)*7,30,Math.sin(a)*7);ln.rotateX(Math.PI/2);}
  ch.visible=false;g.add(ch);return {root:g,L:3.6,R:2,ch,glow};}
function spMakeAstro(){const g=new THREE.Group(),w=spM('#f4f4f4',{roughness:.8});
  cyl(.32,.3,.8,w,0,1.15,0,g,10);sph(.3,w,0,1.75,0,g);const v=sph(.22,spM('#d9a83a',{metalness:.9,roughness:.2}),0,1.76,.12,g);v.scale.z=.6;box(.5,.6,.3,w,0,1.25,-.3,g);
  [-.13,.13].forEach(x=>cyl(.12,.12,.75,w,x,.38,0,g,8));const arms=[-.42,.42].map(x=>{const p=new THREE.Group();p.position.set(x,1.5,0);cyl(.1,.1,.65,w,0,-.3,0,p,8);g.add(p);return p;});g.userData.arms=arms;return g;}
/* re-entry glow around any craft: a soft orange shell, made visible during the hot part */
function spGlowShell(r,len){const m=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),new THREE.MeshBasicMaterial({color:C('#ff6a2a'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.scale.set(r*1.7,len*.62,r*1.7);return m;}

/* ---------- sky dome (gradient that darkens with height) ---------- */
/* shader colours are written straight to the screen (no tone mapping), so they stay in plain sRGB */
const spCol=c=>new THREE.Color(c);
function spSky(R){const u={top:{value:spCol('#3d7fd6')},bot:{value:spCol('#bcd8f0')}};
  const m=new THREE.Mesh(new THREE.SphereGeometry(R,32,16),new THREE.ShaderMaterial({uniforms:u,side:THREE.BackSide,depthWrite:false,fog:false,
    vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 top;uniform vec3 bot;varying vec3 vP;void main(){float k=pow(clamp(vP.y,0.,1.),.45);gl_FragColor=vec4(mix(bot,top,k),1.);}'}));
  m.renderOrder=-10;m.userData.u=u;return m;}
function spStars(R,n,up){const p=new Float32Array(n*3);for(let i=0;i<n;i++){const v=new V3(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize();if(up)v.y=Math.abs(v.y)*.97+.03;v.normalize().multiplyScalar(R);p.set([v.x,v.y,v.z],i*3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  return new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:1,depthWrite:false,fog:false}));}

/* ---------- the spaceport on Earth: an island in Boston Harbor, east of Logan ----------
   Spaceport code works in metres from the launch pad (pad at 0,0; the open sea to the east, +x).
   SP_BOS is where the pad sits on the Boston map, so the city skyline stands behind the rocket.
   Everything here hangs in one group added to the Boston scene (world), shown only in this mode. */
const SP_ISLE=[[-950,-950],[3000,-950],[3200,-700],[3000,-420],[900,-380],[750,300],[300,620],[-400,640],[-950,300]];
function spBuildGround(){const root=new THREE.Group(),S=new THREE.Group();root.add(S);S.position.set(SP_BOS.x,0,SP_BOS.z);root.visible=false;world.add(root);
  const stars=spStars(240000,1400,true);root.add(stars);
  /* the island: grass on a sandy rim */
  const shp=(poly,k)=>{const s=new THREE.Shape(),cx=1000,cz=-150;poly.forEach((p,i)=>{const x=cx+(p[0]-cx)*k,z=cz+(p[1]-cz)*k;i?s.lineTo(x,-z):s.moveTo(x,-z);});const m=new THREE.Mesh(new THREE.ShapeGeometry(s));m.rotation.x=-Math.PI/2;return m;};
  const sand=shp(SP_ISLE,1.025);sand.material=spM('#d9c79e',{roughness:1});sand.position.y=-.4;S.add(sand);
  const isle=shp(SP_ISLE,1);isle.material=(typeof grassMat!=='undefined'?grassMat:spM('#5c7a3c',{roughness:1}));S.add(isle);
  /* far away, past the edge of the Boston map: more ocean, and more land to the west, north and south (seen from high up) */
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(1000000,1000000),spM('#16496a',{roughness:.3,metalness:.2}));sea.rotation.x=-Math.PI/2;sea.position.y=-8;root.add(sea);
  const lt=spTexGround('land');const farLand=(x0,x1,z0,z1)=>{const t=lt.clone();t.needsUpdate=true;t.repeat.set((x1-x0)/450,(z1-z0)/450);const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),spM('#ffffff',{map:t,roughness:1}));m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,-1,(z0+z1)/2);root.add(m);};
  farLand(-500000,-9000,-500000,500000);farLand(-9000,400,-500000,-9000);farLand(-9000,5200,17500,500000);
  /* launch pad: a concrete slab, the flame trench, the tower with its arms, lightning masts and a water tower */
  const con=spM('#b9b6ae',{roughness:.95});box(160,SP_PAD_Y,160,con,0,SP_PAD_Y/2,0,S);box(14,.2,70,spM('#2e2b28'),0,SP_PAD_Y+.02,0,S);
  const lat=new THREE.MeshStandardMaterial({map:spTexLattice(),transparent:true,alphaTest:.5,side:THREE.DoubleSide,roughness:.8});lat.map.repeat.set(1,14);
  const tw=new THREE.Group();tw.position.set(-14,SP_PAD_Y,-16);S.add(tw);const th=135;
  [[0,5],[0,-5],[5,0],[-5,0]].forEach(q=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(10,th),lat);m.position.set(q[0],th/2,q[1]);if(q[0])m.rotation.y=Math.PI/2;tw.add(m);});
  box(12,4,12,spM('#7d8187'),0,th+2,0,tw);cyl(.3,.3,30,spM('#7d8187'),0,th+19,0,tw,6);[40,72,104].forEach(y=>{const a=box(14,2.2,2.2,spM('#8a8e94'),8,y,6,tw);a.rotation.y=-.6;});
  [[-70,70],[70,-70],[70,70]].forEach(q=>cyl(.8,1.2,170,spM('#9aa0a6'),q[0],85,q[1],S,6));
  const wt=new THREE.Group();wt.position.set(-170,0,140);S.add(wt);sph(9,spM('#e9ecef'),0,60,0,wt);[[4,4],[4,-4],[-4,4],[-4,-4]].forEach(q=>cyl(.5,.5,56,spM('#b0b4b8'),q[0],28,q[1],wt,6));
  /* landing pad by the shore, with a big target */
  box(70,SP_LZ.y,70,con,SP_LZ.x,SP_LZ.y/2,SP_LZ.z,S);const tg=new THREE.Mesh(new THREE.CircleGeometry(30,40),new THREE.MeshBasicMaterial({map:spTexTarget('#ffd23f','#2c2f35'),fog:true}));tg.rotation.x=-Math.PI/2;tg.position.set(SP_LZ.x,SP_LZ.y+.05,SP_LZ.z);S.add(tg);
  /* the giant rocket building, a control centre, the crawler road, the runway */
  const vab=new THREE.Group();vab.position.set(-520,0,380);S.add(vab);const vt=cvs(256,256,(g,w,h)=>{g.fillStyle='#d6d8d6';g.fillRect(0,0,w,h);g.strokeStyle='#bfc2c0';for(let x=0;x<w;x+=8){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}g.fillStyle='#8b9096';g.fillRect(w*.3,h*.25,w*.4,h*.75);g.fillStyle='#2d5fa8';g.fillRect(0,0,w,h*.05);});
  box(218,160,158,spM('#fff',{map:vt,roughness:.9}),0,80,0,vab);box(100,60,60,spM('#c9ccca'),150,30,30,vab);
  box(80,14,40,spM('#e4e1d8'),-700,7,-480,S);box(60,10,30,spM('#d4d1c8'),-300,5,-450,S);
  const road=(x0,z0,x1,z1,w,c)=>{const l=Math.hypot(x1-x0,z1-z0),m=new THREE.Mesh(new THREE.PlaneGeometry(l,w),spM(c,{roughness:1}));m.rotation.x=-Math.PI/2;m.rotation.z=-Math.atan2(z1-z0,x1-x0);m.position.set((x0+x1)/2,.08,(z0+z1)/2);S.add(m);};
  road(-430,300,-80,0,40,'#c8bfae');road(-80,0,0,0,40,'#c8bfae');road(-300,-430,SP_LZ.x,SP_LZ.z,12,'#55585e');road(-700,-460,-700,SP_RWY.z+50,12,'#55585e');road(-700,-460,-300,-430,12,'#55585e');
  const rw=new THREE.Mesh(new THREE.PlaneGeometry(SP_RWY.len,90),spM('#fff',{map:spTexRunway(),roughness:.9}));rw.material.map.rotation=Math.PI/2;rw.material.map.center.set(.5,.5);rw.rotation.x=-Math.PI/2;rw.position.set(SP_RWY.x0+SP_RWY.len/2,SP_RWY.y,SP_RWY.z);S.add(rw);
  /* trees (low scrub and palms), kept off the pad, the roads and the runway */
  const tg2=new THREE.ConeGeometry(4,12,6),tr=new THREE.InstancedMesh(tg2,spM('#2f6b33',{roughness:1}),260),dm=new THREE.Object3D();let n=0;
  for(let i=0;i<4000&&n<260;i++){const x=rnd(-950,3200),z=rnd(-950,640);if(!pip(x,z,SP_ISLE)||Math.hypot(x,z)<260||Math.abs(z-SP_RWY.z)<120&&x>SP_RWY.x0-200&&x<SP_RWY.x0+SP_RWY.len+200||Math.hypot(x+520,z-380)<200||Math.hypot(x-SP_LZ.x,z-SP_LZ.z)<90||Math.hypot(x+500,z+460)<240)continue;
    dm.position.set(x,5,z);dm.scale.setScalar(rnd(.6,1.5));dm.updateMatrix();tr.setMatrixAt(n++,dm.matrix);}tr.count=n;S.add(tr);
  /* a recovery boat out at sea */
  const boat=new THREE.Group();boat.position.set(SP_SEA.x-110,SP_SEA.y,SP_SEA.z+70);box(60,6,14,spM('#e8e8e4'),0,2,0,boat);box(18,8,10,spM('#f5f5f2'),-12,8,0,boat);box(4,10,4,spM('#d9452b'),-14,15,0,boat);S.add(boat);
  /* (the clouds are Boston's own) */
  const pt=spTexPuff();
  /* smoke: a pool of soft puffs the engines leave behind */
  const sm=[];for(let i=0;i<170;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pt,color:0xf2efea,transparent:true,opacity:0,depthWrite:false}));s.visible=false;s.userData={v:new V3(),life:0,max:1,g:1};S.add(s);sm.push(s);}
  /* splash rings for the capsule */
  const ring=new THREE.Mesh(new THREE.RingGeometry(.8,1,40),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(SP_SEA.x,SP_SEA.y+.1,SP_SEA.z);S.add(ring);
  /* glide rings for the Space Plane, on the 12-degree path down to the runway, and a green beam on the landing pad */
  const rings=[9000,6000,3600,1700].map(d=>{const g=new THREE.Mesh(new THREE.TorusGeometry(70,5,8,40),new THREE.MeshBasicMaterial({color:C('#ffd23f'),transparent:true,opacity:.85,fog:false}));
    g.position.set(SP_RWY.x0-d,SP_RWY.y+d*Math.tan(.21)+20,SP_RWY.z);g.rotation.y=Math.PI/2;g.visible=false;S.add(g);return g;});
  const lzb=new THREE.Mesh(new THREE.CylinderGeometry(6,6,1600,12,1,true),new THREE.MeshBasicMaterial({color:C('#5dff8a'),transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false,fog:false}));lzb.position.set(SP_LZ.x,800,SP_LZ.z);lzb.visible=false;S.add(lzb);
  return {root,S,stars,smoke:sm,smI:0,ring,rings,lzb};}

/* ---------- space (kilometres): Earth at the origin, the Moon and Mars brought close so they can be seen ---------- */
const SP_MOON_P=new V3(70000,9000,-42000),SP_MARS_P=new V3(-118000,6000,-92000);
function spBuildSpace(){const S=new THREE.Scene();S.add(new THREE.AmbientLight(0x404858,.55));const sun=new THREE.DirectionalLight(0xffffff,1.8);sun.position.copy(SP_SUN).multiplyScalar(1000);S.add(sun);
  /* the globe turns under the rocket (earthG spins); the texture is tipped so the rocket flies over the warm middle of the Earth, not the ice at the top */
  const earthG=new THREE.Group();S.add(earthG);const earth=new THREE.Mesh(new THREE.SphereGeometry(SP_RE,96,64),new THREE.MeshStandardMaterial({map:spTexPlanet('earth',1024),roughness:.85,metalness:0}));earth.rotation.set(Math.PI/2-.5,0,.3);earthG.add(earth);
  const cl=new THREE.Mesh(new THREE.SphereGeometry(SP_RE+12,96,64),new THREE.MeshStandardMaterial({map:spTexPlanet('clouds',512),transparent:true,depthWrite:false,roughness:1}));earth.add(cl);
  const glow=new THREE.Mesh(new THREE.SphereGeometry(SP_RE+90,96,64),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),2.6);gl_FragColor=vec4(.35,.62,1.,1.)*f*1.25;}'}));S.add(glow);
  const moon=new THREE.Mesh(new THREE.SphereGeometry(1737,64,40),new THREE.MeshStandardMaterial({map:spTexPlanet('moon',512),roughness:1}));moon.position.copy(SP_MOON_P);S.add(moon);
  const mars=new THREE.Mesh(new THREE.SphereGeometry(3390,64,40),new THREE.MeshStandardMaterial({map:spTexPlanet('mars',512),roughness:1}));mars.position.copy(SP_MARS_P);S.add(mars);
  const stars=spStars(1500000,2600);S.add(stars);
  const sunS=new THREE.Sprite(new THREE.SpriteMaterial({map:cvs(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#fffef0');gr.addColorStop(.25,'rgba(255,245,200,.9)');gr.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);}),depthWrite:false,fog:false}));
  sunS.position.copy(SP_SUN).multiplyScalar(1400000);sunS.scale.setScalar(90000);S.add(sunS);
  return {S,earth,earthG,clouds:cl,moon,mars};}

/* ---------- the Moon and Mars landing grounds (metres; the landing spot is the origin) ---------- */
function spBuildBody(kind){const S=new THREE.Scene(),mars=kind==='mars';
  S.add(new THREE.HemisphereLight(C(mars?'#f2c7a0':'#9aa4b8'),C(mars?'#5a2e1a':'#1a1a1e'),mars?.7:.25));const sun=new THREE.DirectionalLight(0xffffff,mars?1.4:2.2);sun.position.copy(SP_SUN).multiplyScalar(1000);S.add(sun);
  let sky=null;if(mars){S.fog=new THREE.Fog(C('#d9a77c'),2000,60000);sky=spSky(150000);sky.userData.u.top.value=spCol('#c98d5f');sky.userData.u.bot.value=spCol('#f1cfa6');S.add(sky);}
  else{S.add(spStars(140000,1800));const e=new THREE.Mesh(new THREE.SphereGeometry(5200,48,32),new THREE.MeshStandardMaterial({map:SPW.space.earth.material.map,roughness:.8}));e.position.set(-38000,30000,-90000);S.add(e);}
  const gt=spTexGround(kind);gt.repeat.set(400,400);const gr=new THREE.Mesh(new THREE.PlaneGeometry(160000,160000),spM('#fff',{map:gt,roughness:1}));gr.rotation.x=-Math.PI/2;S.add(gr);
  const rk=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),spM(mars?'#8a4a2c':'#8d8d90',{roughness:1}),500),dm=new THREE.Object3D();
  for(let i=0;i<500;i++){let x=rnd(-3000,3000),z=rnd(-3000,3000);if(Math.hypot(x,z)<60){x+=200;}dm.position.set(x,0,z);dm.scale.set(rnd(.5,4),rnd(.4,2.5),rnd(.5,4));dm.rotation.set(rnd(0,3),rnd(0,3),0);dm.updateMatrix();rk.setMatrixAt(i,dm.matrix);}S.add(rk);
  if(mars)for(let i=0;i<14;i++){const a=i/14*Math.PI*2,d=rnd(14000,30000),m=new THREE.Mesh(new THREE.ConeGeometry(rnd(3000,7000),rnd(800,2200),10),spM('#b06a40',{roughness:1}));m.position.set(Math.cos(a)*d,0,Math.sin(a)*d);S.add(m);}
  const tg=new THREE.Mesh(new THREE.RingGeometry(24,30,48),new THREE.MeshBasicMaterial({color:C('#5dff8a'),transparent:true,opacity:.85,depthWrite:false}));tg.rotation.x=-Math.PI/2;tg.position.y=.2;S.add(tg);
  const bc=new THREE.Mesh(new THREE.CylinderGeometry(3,3,900,12,1,true),new THREE.MeshBasicMaterial({color:C('#5dff8a'),transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false,fog:false}));bc.position.y=450;S.add(bc);
  const dust=[],pt=spTexPuff();for(let i=0;i<60;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:pt,color:mars?0xc8885a:0xb8b8b8,transparent:true,opacity:0,depthWrite:false}));s.visible=false;s.userData={v:new V3(),life:0,max:1,g:1};S.add(s);dust.push(s);}
  return {S,sky,tg,bc,smoke:dust,smI:0};}

/* ---------- the craft scene: lights only; spaceport.js puts the spacecraft in it ---------- */
function spBuildCraft(){const S=new THREE.Scene();if(typeof ENV!=='undefined')S.environment=ENV;   /* Boston's sky to reflect in, or shiny steel looks black */const hemi=new THREE.HemisphereLight(C('#d6e8ff'),C('#6a5f50'),.7);S.add(hemi);const sun=new THREE.DirectionalLight(0xffffff,1.7);sun.position.copy(SP_SUN).multiplyScalar(100);S.add(sun);
  const fl=new THREE.PointLight(C('#ffb060'),0,400,2);S.add(fl);return {S,hemi,sun,fl};}

function spBuildAll(){if(SPW.built)return;SPW.built=true;
  SPW.ground=spBuildGround();SPW.space=spBuildSpace();SPW.moon=spBuildBody('moon');SPW.mars=spBuildBody('mars');SPW.craft=spBuildCraft();
  SPW.models={saturn:spMakeSaturn(),shuttle:spMakeShuttle(),falcon:spMakeFalcon(),starship:spMakeStarship()};
  SPW.lm=spMakeLM();SPW.csm=spMakeCSM();SPW.cap=spMakeCapsule();SPW.astro=spMakeAstro();SPW.booster=spMakeFalconS1();SPW.ship=spMakeStarShip();
  const sh=spMakeOrbiter();SPW.orbiter={pivot:new THREE.Group(),g:sh.g,pl:sh.pl};sh.g.rotation.y=Math.PI;SPW.orbiter.pivot.add(sh.g);SPW.orbiter.pivot.rotation.z=-Math.PI/2;
  /* the orbiter's model has its tail at y=0: centre it on its middle for gliding */
  sh.g.position.set(0,-19,0);
  SPW.glow=spGlowShell(1,1);SPW.craft.S.add(SPW.glow);
  [SPW.astro].forEach(o=>{o.visible=false;SPW.craft.S.add(o);});}
