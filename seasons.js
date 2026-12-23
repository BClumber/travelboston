'use strict';
/* =====================================================================
   seasons.js : spring, summer, fall and winter for every outdoor mode.
   One choice on the home screen (or "Today", from the real date).
   The world is not rebuilt: shared foliage, grass and ground colours are
   re-tinted (materials, instance colours, vertex colours), the card trees
   get seasonal pictures, roofs get snow, water freezes, the sky softens,
   a few props appear (pumpkins and hay in fall, snowmen in winter) and
   one small pool of particles falls round the camera (snow, leaves,
   petals, a spring shower, birds). Every change is remembered and put
   back before the next one, so the shows and other scenes stay as built.
   main.js calls snMode(m) from setMode and snUpd(dt) from the loop.
   ===================================================================== */
const SNS=['spring','summer','fall','winter'];
const SNE={spring:'🌷',summer:'☀️',fall:'🍂',winter:'❄️'},SNN={spring:'Spring',summer:'Summer',fall:'Fall',winter:'Winter'};
/* every spoken line, as literal text, so the voice builder can find it */
const SNSAY={
  spring:{pick:'Spring!',start:'It is spring. Look at the flowers and the pink trees!'},
  summer:{pick:'Summer!',start:'It is summer. The sun is hot and the trees are green.'},
  fall:{pick:'Fall!',start:'It is fall. The leaves are orange, red and yellow. Watch them fall down!'},
  winter:{pick:'Winter!',start:'It is winter. Brr, it is cold! Look at the snow.'},
  today:{spring:'Today it is spring.',summer:'Today it is summer.',fall:'Today it is fall.',winter:'Today it is winter.'}};
const SNST={pick:'auto',cur:'summer',scene:null,applied:null,ms:0,chk:0,said:true,sayAt:0,sayEnd:0,pa:0,mode:'menu',vc:[],scenN:-1};
function snToday(d){const m=(d||new Date()).getMonth();return m===11||m<2?'winter':m<5?'spring':m<8?'summer':'fall';}
function snSeason(){return SNST.pick==='auto'?snToday():SNST.pick;}
try{const v=localStorage.getItem('tb_season');if(v&&(v==='auto'||SNS.includes(v)))SNST.pick=v;}catch(e){}
SNST.cur=snSeason();

/* ---------- remember originals, put them all back ---------- */
const SNR=new Map();
function snKeep(o,k){let r=SNR.get(o);if(!r)SNR.set(o,r={});if(k in r)return;const v=o[k];r[k]=v&&(v.isColor||v.isVector3)?v.clone():v instanceof Float32Array?v.slice():v;}
function snRestore(){SNR.forEach((r,o)=>{for(const k in r){const v=r[k];if(v&&(v.isColor||v.isVector3))o[k].copy(v);else if(v instanceof Float32Array){o[k].set(v);o.needsUpdate=true;}else o[k]=v;}});SNR.clear();}
/* write a whole attribute array (instance colours, vertex colours, uvs), keeping the original */
function snArr(attr,a){snKeep(attr,'array');attr.array.set(a);attr.needsUpdate=true;}

/* ---------- colour rules ---------- */
const _sc=new THREE.Color(),_so=new THREE.Color(),_sh={h:0,s:0,l:0};
const snCl=(v,a,b)=>v<a?a:v>b?b:v;
function snHSL(r,g,b){_sc.setRGB(r,g,b).convertLinearToSRGB().getHSL(_sh);return _sh;}
function snIsGreen(h){return h.h>=55/360&&h.h<=160/360&&h.s>.12&&h.l>.04&&h.l<.8&&!(h.h>138/360&&h.s>.4);}
function snIsNat(h){return h.h>=18/360&&h.h<55/360&&h.s>.15&&h.l>.15&&h.l<.85;}
const SNFALL=[[.34,24,.82],[.56,8,.74],[.82,44,.86],[.93,33,.72],[1,78,.5]];
/* class + season + colour (sRGB hsl) + a steady random 0..1 -> _so (linear) */
function snTx(cls,S,h,s,l,q){let H=h,Sa=s,L=l;
  if(cls==='grass'||cls==='field'){
    if(S==='winter'){H=.58;Sa=.12;L=snCl(.8+(l-.3)*.3+(q-.5)*.05,.7,.87);}
    else if(cls==='field'){}
    else if(S==='spring'){H=h+(94/360-h)*.6;Sa=Math.min(1,s*1.15+.06);L=Math.min(.74,l*1.2+.03);}
    else if(S==='summer'){Sa=Math.min(1,s*1.06);}
    else {H=(36+q*10)/360;Sa=.4+.14*q;L=snCl(l*1.12+.06,.14,.66);}}
  else if(cls==='leaf'){
    if(S==='spring'){if(q<.3){if(q<.17){H=.955;Sa=.62;L=.8;}else{H=.97;Sa=.35;L=.89;}}else{H=h+(96/360-h)*.6;Sa=Math.min(1,s*1.1+.04);L=Math.min(.7,l*1.28);}}
    else if(S==='summer'){Sa=Math.min(1,s*1.08);L=l*.97;}
    else if(S==='fall'){const f=SNFALL.find(p=>q<p[0]);H=f[1]/360;Sa=f[2];L=snCl(.45+(l-.33)*.7,.3,.6);}
    else {H=.58;Sa=.08;L=snCl(.84+(q-.5)*.12,.72,.94);}}
  else if(cls==='pine'){if(S==='winter'){Sa=s*.5;L=l+(.86-l)*.5;}else if(S==='spring')L=l*1.08;}
  else if(cls==='roof'){if(S==='winter'){H=.58;Sa=.08;L=.88+q*.06;}}
  _so.setHSL(H,Sa,L).convertSRGBToLinear();return _so;}
const snQ=i=>(i*.6180339887+.137)%1;
function snHash(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return ((h>>>0)%1000)/1000;}

/* ---------- what a texture looks like on average (linear rgb) ---------- */
const SNAV=new WeakMap();
function snAvg(t){if(!t)return null;let a=SNAV.get(t);if(a)return a;a=[1,1,1];const im=t.image;
  try{if(im&&(im.getContext||im.naturalWidth||im.width&&!im.data)){const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,16,16);const d=g.getImageData(0,0,16,16).data;let r=0,gg=0,b=0,w=0;
    for(let i=0;i<d.length;i+=4){const k=d[i+3]/255;if(k<.3)continue;r+=d[i]*k;gg+=d[i+1]*k;b+=d[i+2]*k;w+=k;}
    if(w>0){_sc.setRGB(r/w/255,gg/w/255,b/w/255);if(t.encoding===THREE.sRGBEncoding)_sc.convertSRGBToLinear();a=[Math.max(_sc.r,.004),Math.max(_sc.g,.004),Math.max(_sc.b,.004)];}}}catch(e){}
  SNAV.set(t,a);return a;}

/* ---------- which way the faces point (area weighted, world space) ---------- */
const SNGS=new WeakMap(),_sa=new V3(),_sb=new V3(),_sd=new V3(),_se=new V3(),_sm=new THREE.Matrix4();
function snStats(o,start,count){const key=start?o.geometry.uuid+start:o.geometry.uuid;let c=SNGS.get(o);if(c&&c[key])return c[key];if(!c)SNGS.set(o,c={});
  const g=o.geometry,P=g.attributes.position,I=g.index,st={U:0,D:0,S:0,W:0,H:0,up:0,dn:0,O:0,n:0};if(!P){c[key]=st;return st;}
  o.updateWorldMatrix(true,false);_sm.copy(o.matrixWorld);if(o.isInstancedMesh&&o.count>0){const t=new THREE.Matrix4();o.getMatrixAt(0,t);_sm.multiply(t);}
  const n0=start||0,nt=Math.floor((count!==undefined?count:(I?I.count:P.count))/3),step=Math.max(1,Math.floor(nt/160));let A=0;
  for(let f=0;f<nt;f+=step){const b=n0+f*3,i0=I?I.getX(b):b,i1=I?I.getX(b+1):b+1,i2=I?I.getX(b+2):b+2;
    _sa.fromBufferAttribute(P,i0).applyMatrix4(_sm);_sb.fromBufferAttribute(P,i1).applyMatrix4(_sm);_sd.fromBufferAttribute(P,i2).applyMatrix4(_sm);
    _sb.sub(_sa);_sd.sub(_sa);_se.crossVectors(_sb,_sd);const ar=_se.length();if(ar<1e-9)continue;const ny=_se.y/ar;A+=ar;
    if(ny>.85)st.U+=ar;else if(ny<-.85)st.D+=ar;else if(ny>.35)st.S+=ar;else st.W+=ar;if(ny>.35)st.up+=ar;if(ny<-.35)st.dn+=ar;const ay=Math.abs(ny);if(ay>.15&&ay<.85)st.O+=ar;}
  if(A>0)for(const k of ['U','D','S','W','up','dn','O'])st[k]/=A;st.H=st.U+st.D;st.n=A;c[key]=st;return st;}
/* combine the stats of the meshes that use one material */
function snMix(L){const s={U:0,D:0,S:0,W:0,H:0,up:0,dn:0,O:0,n:0},K=['U','D','S','W','H','up','dn','O'];L.forEach(q=>{const t=snStats(q[0],q[1],q[2]),w=Math.sqrt(t.n)||0;for(const k of K)s[k]+=t[k]*w;s.n+=w;});if(s.n>0)for(const k of K)s[k]/=s.n;return s;}
function snKind(h,st){
  if(snIsGreen(h)){if(st.dn>=.15&&st.H<.7&&st.O>=.3)return h.h>=118/360&&h.l<.33?'pine':'leaf';if(st.H>=.5||st.up>=.7||st.dn>=.7)return 'grass';return null;}
  if(h.l>.06&&h.l<.72&&st.S>=.45&&st.W<=.2)return 'roof';
  if(h.s<.3&&h.l<.5&&st.H>=.9&&st.U>=.35&&st.D>=.35)return 'roof';
  return null;}

/* ---------- card trees (Boston world): a picture per season ---------- */
const SNTC={};
function snTreeTex(k,S){const key=k+S;if(SNTC[key])return SNTC[key];
  const pal={spring:[['#4f7d2c','#6a9a38','#86b448','#a8cc62'],['#c9708e','#e295ad','#f2b6c8','#fbd8e3'],['#cdbfc6','#e4d8de','#f3ecef','#ffffff']],
    fall:[['#8a3c12','#b85a1a','#de8628','#f0aa40'],['#6e1c14','#9a2a1a','#c4421f','#e0663a'],['#8a6a14','#b8901e','#dcb52e','#f2d45a']]};
  const t=cvs(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);
    if(k===3){g.fillStyle='#3d2d20';g.fillRect(122,196,12,60);for(let i=0;i<9;i++){const y=205-i*22,hw=80-i*8.4;for(let j=0;j<30;j++){const x=128+rnd(-hw,hw),yy=y+rnd(-4,14)+Math.abs(x-128)*.22;g.fillStyle=shade(['#1f3a24','#274a2c','#31573a','#1a3020'][j%4],rnd(.8,1.3)*(x<128?1.12:.88));g.beginPath();g.moveTo(x-rnd(8,14),yy+rnd(6,12));g.lineTo(x,yy-rnd(8,16));g.lineTo(x+rnd(8,14),yy+rnd(6,12));g.fill();}}
      /* snow lying on each tier */
      for(let i=0;i<9;i++){const y=205-i*22,hw=72-i*8.4;for(let x=128-hw;x<=128+hw;x+=3){if(Math.random()<.18)continue;g.fillStyle=shade('#f4f8fb',rnd(.9,1.04));g.beginPath();g.ellipse(x,y-8+Math.abs(x-128)*.22+rnd(-2,3),rnd(3,6),rnd(2,4),0,0,7);g.fill();}}}
    else if(S==='winter'){g.lineCap='round';const br=(x,y,a,l,wd,d)=>{const x2=x+Math.cos(a)*l,y2=y-Math.sin(a)*l;g.strokeStyle='#4a3a2e';g.lineWidth=wd;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();
        if(wd>1.6&&Math.abs(Math.cos(a))>.25){g.strokeStyle='#f6f9fb';g.lineWidth=wd*.6;g.beginPath();g.moveTo(x,y-wd*.45);g.lineTo(x2,y2-wd*.45);g.stroke();}
        if(d>0){const n=d>3?3:2;for(let i=0;i<n;i++)br(x2,y2,a+rnd(-.75,.75)+(i-(n-1)/2)*.5,l*rnd(.62,.78),wd*.66,d-1);}};
      br(128,256,Math.PI/2,96,13,0);br(128,196,Math.PI/2+rnd(-.1,.1),44,10,5);br(128,176,Math.PI/2+.7,40,7,4);br(128,170,Math.PI/2-.7,40,7,4);
      for(let i=0;i<120;i++){const a=rnd(0,6.283),r=Math.sqrt(Math.random()),x=128+Math.cos(a)*r*100,y=96+Math.sin(a)*r*78;g.fillStyle='rgba(246,249,252,'+rnd(.55,.95)+')';g.beginPath();g.ellipse(x,y,rnd(3,8),rnd(2,5),0,0,7);g.fill();}}
    else{const P=pal[S][k];g.strokeStyle='#3b2c20';g.lineCap='round';g.lineWidth=13;g.beginPath();g.moveTo(128,256);g.lineTo(128,150);g.stroke();g.lineWidth=6;[[128,185,82,122],[128,175,174,116],[128,165,108,90],[128,158,152,82]].forEach(b=>{g.beginPath();g.moveTo(b[0],b[1]);g.lineTo(b[2],b[3]);g.stroke();});
      for(let i=0;i<460;i++){const a=rnd(0,6.283),r=Math.sqrt(Math.random()),x=128+Math.cos(a)*r*106,y=98+Math.sin(a)*r*84,lit=clamp(.5-(x-128)/250-(y-98)/190+rnd(-.25,.25),0,.999);g.fillStyle=shade(P[(lit*4)|0],rnd(.85,1.15));g.beginPath();g.ellipse(x,y,rnd(6,16),rnd(5,12),rnd(0,3),0,7);g.fill();}
      g.globalCompositeOperation='destination-out';for(let i=0;i<80;i++){const a=rnd(0,6.283),x=128+Math.cos(a)*rnd(72,114),y=98+Math.sin(a)*rnd(58,92);g.beginPath();g.arc(x,y,rnd(3,8),0,7);g.fill();}g.globalCompositeOperation='source-over';}});
  return SNTC[key]=t;}
function snTreeCards(S){if(typeof TREEM==='undefined'||S==='summer')return;TREEM.forEach((T,k)=>{if(k===3&&S!=='winter')return;if(S==='fall'&&k===2)return;const t=snTreeTex(k,S);snKeep(T.m,'map');snKeep(T.d,'map');T.m.map=t;T.d.map=t;});}

/* ---------- a plain snow picture for textured grass ---------- */
let SNSNOW=null;
function snSnowTex(src){if(!SNSNOW)SNSNOW=noiseTex(128,(u,v)=>{const k=.9+fbm(u,v,8)*.1+(N1(u*64,v*64)-.5)*.06;return [214*k,223*k,234*k];});const t=SNSNOW.clone();t.needsUpdate=true;t.repeat.copy(src.repeat);t.offset.copy(src.offset);t.wrapS=src.wrapS;t.wrapT=src.wrapT;return t;}
const SNSN=new WeakMap();

/* ---------- sky, haze, water ripples ---------- */
const SNSKY={spring:{top:'#3a72c0',mid:'#90bfe6',hor:'#f0e2c4',glow:'#ffc890',haze:['#e3e6d6',.35]},summer:null,
  fall:{top:'#2c5aa4',mid:'#86aed6',hor:'#f4cfa0',glow:'#ffaa5c',haze:['#ebc79c',.3]},winter:{top:'#7fa6d6',mid:'#c3d8ec',hor:'#f2f2ef',glow:'#ffe3c4',haze:['#eef0f2',.55]}};
function snSky(S){const k=SNSKY[S];if(!k)return;['top','mid','hor','glow'].forEach(n=>{snKeep(skyU[n],'value');skyU[n].value.copy(C(k[n]));});}
function snHaze(c,S){const k=SNSKY[S];if(!k||!c||!c.isColor)return;c.lerp(C(k.haze[0]),k.haze[1]);}

/* ---------- apply a season to one scene ---------- */
function snApply(scene,S){const t0=performance.now();S=S||SNST.cur;snRestore();flSeason(scene?S:'summer');SNST.scene=scene;SNST.applied=S;SNST.vc=[];
  /* Christmas in winter (xmas.js): show this scene's lights and wreaths, hide the others */
  if(typeof xmApply==='function')try{xmApply(scene,S);}catch(e){console.warn('xmas',e);}
  if(!scene){snPtsTo(null);SNST.ms=performance.now()-t0;return;}
  snSky(S);if(scene===world)snTreeCards(S);
  const mats=new Map(),insts=[],vcols=[],pals=new Map(),hemis=[],skipM=new Set(),treeM=new Set(typeof TREEM!=='undefined'?TREEM.map(t=>t.m):[]);
  const lit=m=>m&&(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial)&&!m.userData.snSkip;
  const isPal=m=>m.map&&m.map.magFilter===THREE.NearestFilter&&m.map.image&&m.map.image.width<=64&&m.map.image.getContext;
  const walk=o=>{if(o.userData.snSkip)return;
    if(o.isHemisphereLight)hemis.push(o);
    else if(o.isMesh&&o.geometry){const ms=Array.isArray(o.material)?o.material:[o.material],gr=Array.isArray(o.material)&&o.geometry.groups.length?o.geometry.groups:null;
      ms.forEach((m,mi)=>{if(!lit(m)||treeM.has(m))return;
        if(o.isInstancedMesh&&o.instanceColor){if(mi===0){insts.push(o);skipM.add(m);}return;}
        if(m.vertexColors&&o.geometry.attributes.color){if(mi===0)vcols.push([o,m]);return;}
        if(isPal(m)){(pals.get(m)||pals.set(m,[]).get(m)).push(o);return;}
        let L=mats.get(m);if(!L)mats.set(m,L=[]);if(L.length<10){if(gr)gr.forEach(q=>{if(q.materialIndex===mi)L.push([o,q.start,q.count]);});else L.push([o]);}});}
    for(let i=0;i<o.children.length;i++)walk(o.children[i]);};
  walk(scene);
  /* 1. plain materials */
  mats.forEach((L,m)=>{if(skipM.has(m))return;const r=snMatInfo(m,L);if(!r.k)return;
    if(r.k==='water'){if(S!=='winter')return;
      /* winter: rivers, harbors, canals and the sea do not freeze (boats still float on them): just colder, darker water.
         Only small still ponds and lakes (one mesh each, nothing floats on them) turn to ice. */
      if(r.pond){L.forEach(q=>{const o=q[0];snKeep(o,'material');o.material=snIce();});return;}
      ['color','envMapIntensity'].forEach(k=>snKeep(m,k));m.color.copy(C(r.sea?'#1b3442':'#1d3846'));m.envMapIntensity=Math.min(m.envMapIntensity,1.2);return;}
    if((r.k==='roof')&&S!=='winter')return;
    const e=r.eff,h=snHSL(e[0],e[1],e[2]),o=snTx(r.k,S,h.h,h.s,h.l,r.q),a=r.avg;
    snKeep(m,'color');
    if(S==='winter'&&r.k==='grass'&&m.map&&!m.transparent&&!m.alphaTest){snKeep(m,'map');let t=SNSN.get(m.map);if(!t){t=snSnowTex(m.map);SNSN.set(m.map,t);}m.map=t;const b=snAvg(SNSNOW);m.color.setRGB(o.r/b[0],o.g/b[1],o.b/b[2]);}
    else m.color.setRGB(Math.min(30,o.r/a[0]),Math.min(30,o.g/a[1]),Math.min(30,o.b/a[2]));});
  /* 2. instance colours (trees, pines, bushes, houses' roofs...) */
  insts.forEach(o=>snInst(o,S));
  /* card trees: a little brighter in snow and blossom, so white reads as white */
  if(scene===world&&(S==='winter'||S==='spring'))scene.traverse(o=>{if(o.isInstancedMesh&&o.instanceColor&&treeM.has(o.material)){const A=o.instanceColor,c=SNCA(A),k=S==='winter'?1.3:1.15;let a=c.S[S+'t'];if(!a){a=c.o.slice();for(let i=0;i<a.length;i++)a[i]=Math.min(1,a[i]*k);c.S[S+'t']=a;}snArr(A,a);}});
  /* 3. vertex colours (ground strips, hills, the model table) */
  vcols.forEach(q=>snVcol(q[0],q[1],S));
  /* 4. one-palette materials (Old-Time Train): snow on roofs and tops */
  if(S==='winter')pals.forEach((L,m)=>snPal(m,L));
  /* 5. light, haze, background */
  hemis.forEach(h=>{snKeep(h,'groundColor');snKeep(h,'color');if(S==='winter'){h.groundColor.lerp(C('#dfe6ec'),.7);h.color.lerp(C('#eef3fa'),.25);}else if(S==='spring')h.groundColor.lerp(C('#8fa060'),.35);else if(S==='fall')h.groundColor.lerp(C('#b0743a'),.3);});
  const st=snState(scene);
  if(st&&st!==model){if(st.sky&&st.sky.isColor){snKeep(st,'sky');snHaze(st.sky,S);}}
  if(st!==model){if(scene.fog&&scene.fog.color){snKeep(scene.fog,'color');snHaze(scene.fog.color,S);}if(scene.background&&scene.background.isColor&&!(scene.fog&&scene.background===scene.fog.color)){snKeep(scene,'background');scene.background=scene.background.clone();snHaze(scene.background,S);}}
  /* 6. props and particles */
  snShow(scene,S);snProps(scene,S);snPtsTo(scene);
  SNST.ms=performance.now()-t0;}
/* one ice material for frozen ponds: pale, a little shiny, no ripples */
function snIce(){if(!snIce.m){snIce.m=new THREE.MeshStandardMaterial({color:C('#dbe8f0'),roughness:.35,metalness:.05,envMapIntensity:.8,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});snIce.m.userData.snSkip=true;}return snIce.m;}
/* season-only things built by the worlds: userData.snOnly = ['winter'] shows an object only in those seasons (build it hidden),
   userData.snHide = ['winter'] hides it in those seasons (a cow field's winter hay patch, summer-only props...) */
function snShow(scene,S){scene.traverse(o=>{const u=o.userData;if(!u.snOnly&&!u.snHide)return;snKeep(o,'visible');if(u.snOnly)o.visible=u.snOnly.includes(S);else if(u.snHide.includes(S))o.visible=false;});}
/* the mode object that owns a scene (its .sky drives the fog every frame) */
function snState(s){const L=[typeof ace!=='undefined'&&ace,typeof oldt!=='undefined'&&oldt,typeof sub!=='undefined'&&sub,typeof tun!=='undefined'&&tun,typeof model!=='undefined'&&model];return L.find(o=>o&&o.scene===s)||null;}
/* classify a material once: effective colour, kind, steady random */
const SNMI=new WeakMap();
function snMatInfo(m,L){let r=SNMI.get(m);if(r)return r;r={k:null};SNMI.set(m,r);
  if(m.normalMap&&typeof waterN!=='undefined'&&m.normalMap===waterN){r.k='water';const rad=q=>{const g=q[0].geometry;if(!g.boundingSphere)g.computeBoundingSphere();return g.boundingSphere.radius*Math.max(q[0].scale.x,q[0].scale.y,q[0].scale.z);};
    r.sea=L.some(q=>rad(q)>2500);r.pond=L.length===1&&!m.userData.snOpen&&rad(L[0])<420&&!L[0][0].userData.snOpen;return r;}
  if(m.emissiveMap||(m.emissive&&m.emissive.getHex()!==0&&m.emissiveIntensity>.05))return r;
  const a=m.map?snAvg(m.map):[1,1,1],c=m.color;r.avg=a;r.eff=[c.r*a[0],c.g*a[1],c.b*a[2]];const h=snHSL(r.eff[0],r.eff[1],r.eff[2]);
  const green=snIsGreen(h),roofish=h.l>.06&&h.l<.72;if(!green&&!roofish)return r;
  r.k=snKind({h:h.h,s:h.s,l:h.l},snMix(L));r.q=snHash(m.uuid);return r;}
/* instance colours: each instance its own colour, worked out once per season */
const SNCAW=new WeakMap();
function SNCA(A){let c=SNCAW.get(A);if(!c){c={o:A.array.slice(),S:{}};SNCAW.set(A,c);}return c;}
function snInst(o,S){const A=o.instanceColor,c=SNCA(A);let a=c.S[S];
  if(a===undefined){const st=snStats(o),m=o.material,av=m.map?snAvg(m.map):[1,1,1],mc=m.color,f0=mc.r*av[0],f1=mc.g*av[1],f2=mc.b*av[2],src=c.o;a=null;
    for(let i=0;i<o.count;i++){const j=i*3,h=snHSL(src[j]*f0,src[j+1]*f1,src[j+2]*f2),k=snKind(h,st);if(!k||(k==='roof'&&S!=='winter'))continue;if(!a)a=src.slice();const t=snTx(k,S,h.h,h.s,h.l,snQ(i));a[j]=Math.min(4,t.r/Math.max(f0,.004));a[j+1]=Math.min(4,t.g/Math.max(f1,.004));a[j+2]=Math.min(4,t.b/Math.max(f2,.004));}
    c.S[S]=a;}
  if(a)snArr(A,a);}
/* vertex colours: green ground (any slope) and natural flat ground (fields, dirt, sand) */
const SNVW=new WeakMap();
function snVcol(o,m,S){const A=o.geometry.attributes.color,N=o.geometry.attributes.normal;SNST.vc.push([o.geometry,A]);let c=SNVW.get(A);if(!c){c={o:A.array.slice(),S:{}};SNVW.set(A,c);}let a=c.S[S];
  if(a===undefined){const av=m.map?snAvg(m.map):[1,1,1],mc=m.color,f0=mc.r*av[0],f1=mc.g*av[1],f2=mc.b*av[2],src=c.o,n=A.count,isz=A.itemSize;a=null;
    for(let i=0;i<n;i++){const j=i*isz,h=snHSL(src[j]*f0,src[j+1]*f1,src[j+2]*f2);let k=null;if(snIsGreen(h))k='grass';else if(S==='winter'&&(!N||Math.abs(N.getY(i))>.5)&&(snIsNat(h)||h.s<.25&&h.l>.25&&h.l<.7))k='field';if(!k)continue;
      if(!a)a=src.slice();const t=snTx(k,S,h.h,h.s,h.l,snQ(i));a[j]=Math.min(4,t.r/Math.max(f0,.004));a[j+1]=Math.min(4,t.g/Math.max(f1,.004));a[j+2]=Math.min(4,t.b/Math.max(f2,.004));}
    c.S[S]=a;}
  if(a)snArr(A,a);}
/* palette materials: faces looking up move to the palette's snow-white cell */
const SNPW=new WeakMap();
function snPal(m,L){const cv=m.map.image,W=cv.width,H=cv.height;let px;try{px=cv.getContext('2d').getImageData(0,0,W,H).data;}catch(e){return;}
  let best=-1,bu=0,bv=0;for(let y=1;y<H;y+=4)for(let x=1;x<W;x+=4){const i=(y*W+x)*4;if(px[i+3]<200)continue;_sc.setRGB(px[i]/255,px[i+1]/255,px[i+2]/255).getHSL(_sh);if(_sh.s<.2&&_sh.l>.9&&_sh.l>best){best=_sh.l;bu=(x+.5)/W;bv=1-(y+.5)/H;}}
  if(best<0)return;
  L.forEach(o=>{const g=o.geometry,U=g.attributes.uv,N=g.attributes.normal;if(!U||!N)return;let c=SNPW.get(U);
    if(!c){o.updateWorldMatrix(true,false);const e=o.matrixWorld.elements,a=U.array.slice();let any=false;
      for(let i=0;i<U.count;i++){const nx=N.getX(i),ny=N.getY(i),nz=N.getZ(i),wy=(e[1]*nx+e[5]*ny+e[9]*nz)/Math.max(1e-6,Math.hypot(e[1],e[5],e[9]));if(wy<.55)continue;
        const x=Math.min(W-1,Math.max(0,U.getX(i)*W|0)),y=Math.min(H-1,Math.max(0,(1-U.getY(i))*H|0)),p=(y*W+x)*4;_sc.setRGB(px[p]/255,px[p+1]/255,px[p+2]/255).getHSL(_sh);
        if(_sh.l<.12||(_sh.s>.55&&_sh.l>.45)||(_sh.h>.5&&_sh.h<.7&&_sh.s>.3))continue;a[i*2]=bu;a[i*2+1]=bv;any=true;}
      c={a:any?a:null};SNPW.set(U,c);}
    if(c.a)snArr(U,c.a);});}

/* ---------- props: pumpkins and hay bales in fall, snowmen in winter ---------- */
const SNPR=new WeakMap();
function snPropMats(){if(snPropMats.m)return snPropMats.m;const mk=(c,o)=>{const m=new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:.8},o||{}));m.userData.snSkip=true;return m;};
  return snPropMats.m={pk:mk('#e8761c',{roughness:.6}),st:mk('#5a6b2a'),hay:mk('#d9b45a',{roughness:1}),hayE:mk('#c49a40',{roughness:1}),sn:mk('#f4f7fa',{roughness:.9}),car:mk('#f08a24'),hat:mk('#22252b'),scarf:mk('#d9362b')};}
function snPropSpots(scene){const P={pk:[],hay:[],man:[]},R=(a,b)=>a+Math.random()*(b-a);
  if(typeof oldt!=='undefined'&&oldt&&scene===oldt.scene&&typeof OTZ!=='undefined'){const stops=(typeof OTST!=='undefined'?OTST.map(q=>q.d):[]).concat(typeof OTPASS!=='undefined'?OTPASS.map(q=>q[1]):[]),far=d=>stops.every(x=>Math.abs(x-d)>140);
    OTZ.forEach(z=>{const a=z[0],b=z[1];if(z[2]==='farm'){for(let k=0;k<4;k++){const d=R(a+60,b-60);if(!far(d))continue;const o=k%2?R(-58,-22):R(42,70);for(let i=0;i<9;i++){const p=otP(d+R(-9,9),o+R(-6,6),0);P.pk.push([p.x,0,p.z,R(0,6),R(.8,1.25)]);}
        for(let i=0;i<3;i++){const p=otP(d+R(14,30),o+R(-8,8),0);P.hay.push([p.x,0,p.z,R(0,6),1]);}}
      for(let k=0;k<3;k++){const d=R(a+50,b-50);if(!far(d))continue;const p=otP(d,R(18,24),0);P.man.push([p.x,0,p.z,otYaw(d)+Math.PI/2+R(-.4,.4),R(.9,1.1)]);}}
      if(z[2]==='town'){const d=R(a+40,b-40);if(far(d)){const p=otP(d,16,0);P.man.push([p.x,0,p.z,otYaw(d)+Math.PI/2,1]);}}});}
  else if(typeof ace!=='undefined'&&ace&&scene===ace.scene&&typeof aP==='function'){[[2152,2176,-60,-30],[10084,10112,-50,-28]].forEach(q=>{for(let i=0;i<12;i++){const p=aP(R(q[0],q[1]),R(q[2],q[3]),0);P.pk.push([p.x,0,p.z,R(0,6),R(.8,1.2)]);}for(let i=0;i<4;i++){const p=aP(R(q[1],q[1]+20),R(q[2],q[3]),0);P.hay.push([p.x,0,p.z,R(0,6),1]);}
      const p=aP(q[0]+6,q[3]+6,0);P.man.push([p.x,0,p.z,aYaw(q[0])+Math.PI/2,1]);});
    if(typeof AZ!=='undefined')AZ.forEach(z=>{if(z[2]!=='town')return;for(let k=0;k<2;k++){const d=R(z[0]+30,z[1]-30),o=(k?1:-1)*R(19,24),p=aP(d,o,0);P.man.push([p.x,0,p.z,aYaw(d)+(o>0?Math.PI/2:-Math.PI/2),R(.9,1.1)]);}});}
  else if(scene===world&&typeof STN!=='undefined'){[4,5,6,7].forEach(i=>{const d=STN[i].d+(i===7?-110:60),p=flatP(d,-13);P.man.push([p.x,0,p.z,ryaw(d)-Math.PI/2,1.1]);});
    if(typeof PST!=='undefined')PST.slice(0,3).forEach(s=>{const p=spos(s.s+80,-13);P.man.push([p.x,0,p.z,syaw(s.s)-Math.PI/2,1.1]);});}
  else if(typeof model!=='undefined'&&model&&scene===model.scene&&typeof gridH==='function'){[[19,1],[21,4],[19.5,7],[22,9],[20,11.5],[23,2]].forEach(q=>P.pk.push([q[0],gridH(q[0],q[1])+.15,q[1],R(0,6),.75]));[[16,13],[19,14.5]].forEach(q=>P.hay.push([q[0],gridH(q[0],q[1])+.15,q[1],R(0,6),.7]));
    [[-26,-2],[6,16],[-44,30],[40,20]].forEach(q=>P.man.push([q[0],gridH(q[0],q[1])+.15,q[1],R(-.5,.5),.8]));}
  return P;}
function snProps(scene,S){let g=SNPR.get(scene);
  if(!g&&(S==='fall'||S==='winter')){g=new THREE.Group();g.userData.snSkip=true;g.userData.dyn=true;g.name='snProps';const P=snPropSpots(scene),M2=snPropMats(),fall=new THREE.Group(),win=new THREE.Group(),dm=new THREE.Object3D();g.add(fall,win);
    const im=(geo,mat,L,par,fn)=>{if(!L.length)return;const m=new THREE.InstancedMesh(geo,mat,L.length);L.forEach((s,i)=>{dm.position.set(s[0],s[1],s[2]);dm.rotation.set(0,s[3],0);dm.scale.setScalar(s[4]);fn(dm);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);});
      let cx=0,cz=0;L.forEach(s=>{cx+=s[0];cz+=s[2];});cx/=L.length;cz/=L.length;let r=0;L.forEach(s=>{r=Math.max(r,Math.hypot(s[0]-cx,s[2]-cz));});geo.boundingSphere=new THREE.Sphere(new V3(cx,L[0][1],cz),r+8);m.castShadow=m.receiveShadow=false;par.add(m);};
    const pg=new THREE.SphereGeometry(.55,12,8);pg.scale(1,.72,1);im(pg,M2.pk,P.pk,fall,d=>{d.position.y+=.38*d.scale.x;});
    im(new THREE.CylinderGeometry(.06,.08,.3,5),M2.st,P.pk,fall,d=>{d.position.y+=.82*d.scale.x;});
    const hg=new THREE.CylinderGeometry(.75,.75,1.3,14);hg.rotateZ(Math.PI/2);im(hg,M2.hay,P.hay,fall,d=>{d.position.y+=.75;});
    const man=[[.9,.85],[.65,2.15],[.45,3.05]];man.forEach(q=>im(new THREE.SphereGeometry(q[0],14,10),M2.sn,P.man,win,d=>{d.position.y+=q[1]*d.scale.x;}));
    const nose=new THREE.ConeGeometry(.09,.5,6);nose.rotateX(Math.PI/2);nose.translate(0,0,.6);im(nose,M2.car,P.man,win,d=>{d.position.y+=3.08*d.scale.x;});
    im(new THREE.CylinderGeometry(.3,.33,.45,12),M2.hat,P.man,win,d=>{d.position.y+=3.55*d.scale.x;});im(new THREE.CylinderGeometry(.5,.5,.14,12),M2.hat,P.man,win,d=>{d.position.y+=3.36*d.scale.x;});
    im(new THREE.TorusGeometry(.5,.12,6,14).rotateX(Math.PI/2),M2.scarf,P.man,win,d=>{d.position.y+=2.65*d.scale.x;});
    scene.add(g);SNPR.set(scene,g);}
  if(g){g.visible=S==='fall'||S==='winter';g.children[0].visible=S==='fall';g.children[1].visible=S==='winter';}}

/* ---------- particles: one pool of points round the camera ---------- */
const SNPN=360,SNP={pts:null,pos:new Float32Array(SNPN*3),col:new Float32Array(SNPN*3),prm:new Float32Array(SNPN*3),sim:new Float32Array(SNPN*4),kind:new Uint8Array(SNPN),n:0,S:'',t:0,R:32,lo:14,hi:18,v2:new THREE.Vector2(),fd:new V3(1,0,0)};
/* kinds: 0 snow, 1 leaf, 2 petal, 3 rain, 4 bird, 5 butterfly. Atlas cells: 0 flake 1 leaf 2 maple 3 petal 4 rain 5/6 bird 7 butterfly */
function snAtlas(){const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d'),cell=(i,fn)=>{g.save();g.translate((i%4)*64+32,((i/4)|0)*64+32);fn(g);g.restore();};
  cell(0,g=>{const r=g.createRadialGradient(0,0,0,0,0,22);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.85)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.beginPath();g.arc(0,0,22,0,7);g.fill();});
  cell(1,g=>{g.fillStyle='#fff';g.beginPath();g.moveTo(0,-22);g.quadraticCurveTo(17,-6,0,22);g.quadraticCurveTo(-17,-6,0,-22);g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.beginPath();g.moveTo(0,-18);g.lineTo(0,20);g.stroke();});
  cell(2,g=>{g.fillStyle='#fff';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?9:21;g.lineTo(Math.cos(a)*r,Math.sin(a)*r*.95);}g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.3)';g.fillRect(-1,4,2,16);});
  cell(3,g=>{const r=g.createRadialGradient(0,-4,0,0,0,16);r.addColorStop(0,'#fff');r.addColorStop(1,'#f3dbe4');g.fillStyle=r;g.beginPath();g.ellipse(0,0,10,15,0,0,7);g.fill();});
  cell(4,g=>{const r=g.createLinearGradient(0,-24,0,24);r.addColorStop(0,'rgba(220,235,255,0)');r.addColorStop(.6,'rgba(220,235,255,.75)');r.addColorStop(1,'rgba(220,235,255,0)');g.fillStyle=r;g.fillRect(-1.5,-24,3,48);});
  const bird=(g,up)=>{g.strokeStyle='#fff';g.lineWidth=4.5;g.lineCap='round';g.beginPath();g.moveTo(-20,up?-10:8);g.quadraticCurveTo(-9,up?-12:-2,0,2);g.quadraticCurveTo(9,up?-12:-2,20,up?-10:8);g.stroke();};
  cell(5,g=>bird(g,1));cell(6,g=>bird(g,0));
  cell(7,g=>{g.fillStyle='#fff';[[-1,1],[1,1]].forEach(s=>{g.beginPath();g.ellipse(s[0]*10,-6,10,12,s[0]*.5,0,7);g.fill();g.beginPath();g.ellipse(s[0]*8,10,7,8,-s[0]*.4,0,7);g.fill();});g.fillStyle='#333';g.fillRect(-1.5,-14,3,28);});
  const t=new THREE.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t;}
function snPtsMake(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(SNP.pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aC',new THREE.BufferAttribute(SNP.col,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('aP',new THREE.BufferAttribute(SNP.prm,3).setUsage(THREE.DynamicDrawUsage));g.setDrawRange(0,0);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{map:{value:snAtlas()},uS:{value:400},uA:{value:0}},
    vertexShader:'attribute vec3 aC;attribute vec3 aP;uniform float uS,uA;varying vec3 vC;varying vec2 vP;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float d=-mv.z;gl_PointSize=clamp(aP.z*uS/max(d,.5),0.,90.);vA=uA*smoothstep(2.5,6.5,d);vC=aC;vP=aP.xy;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform sampler2D map;varying vec3 vC;varying vec2 vP;varying float vA;void main(){vec2 p=gl_PointCoord-.5;float c=cos(vP.y),s=sin(vP.y);p=vec2(c*p.x-s*p.y,s*p.x+c*p.y)+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)discard;float col=mod(vP.x,4.),row=floor(vP.x/4.+.01);vec4 t=texture2D(map,vec2((col+p.x)/4.,1.-(row+p.y)/2.));float a=t.a*vA;if(a<.03)discard;gl_FragColor=vec4(t.rgb*vC,a);}'});
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=3;p.userData.snSkip=true;p.userData.dyn=true;p.userData.keep=true;p.name='snPts';return p;}
function snPtsTo(scene){if(!SNP.pts)SNP.pts=snPtsMake();const p=SNP.pts;if(p.parent&&p.parent!==scene)p.parent.remove(p);
  const on=scene&&(scene===world||snState(scene))&&!(typeof model!=='undefined'&&model&&scene===model.scene);if(on&&p.parent!==scene)scene.add(p);snPtsInit(on?SNST.applied:'');}
function snPtsInit(S){SNP.S=S;let n=0;const K=SNP.kind;
  const put=(k,c)=>{for(let i=0;i<c&&n<SNPN;i++)K[n++]=k;};
  if(S==='winter')put(0,340);else if(S==='fall'){put(1,150);}else if(S==='spring'){put(2,110);put(4,6);put(3,180);}else if(S==='summer'){put(4,7);put(5,10);}
  SNP.n=n;SNP.init=false;SNP.pts.geometry.setDrawRange(0,n);}
function snPtsSeed(i,top){const k=SNP.kind[i],c=cam.position,R=SNP.R,P=SNP.pos,j=i*3,q=Math.random;
  P[j]=c.x+(q()*2-1)*R;P[j+2]=c.z+(q()*2-1)*R;P[j+1]=top?c.y+SNP.hi-q()*4:c.y-SNP.lo+q()*(SNP.lo+SNP.hi);
  const C3=SNP.col,M3=SNP.prm,s=SNP.sim,o=i*4;s[o]=q()*6.283;s[o+1]=q();s[o+2]=(q()*2-1)*2.2;s[o+3]=0;
  if(k===0){C3[j]=C3[j+1]=C3[j+2]=1;M3[j]=0;M3[j+1]=0;M3[j+2]=.14+q()*.09;}
  else if(k===1){const f=[[.93,.5,.14],[.82,.22,.12],[.96,.78,.22],[.66,.38,.14],[.9,.62,.18]][(q()*5)|0];C3[j]=f[0];C3[j+1]=f[1];C3[j+2]=f[2];M3[j]=q()<.5?1:2;M3[j+1]=q()*6.283;M3[j+2]=.26+q()*.1;}
  else if(k===2){const w=q()<.6;C3[j]=1;C3[j+1]=w?.8:.96;C3[j+2]=w?.88:.98;M3[j]=3;M3[j+1]=q()*6.283;M3[j+2]=.13+q()*.06;}
  else if(k===3){C3[j]=.9;C3[j+1]=.94;C3[j+2]=1;M3[j]=4;M3[j+1]=0;M3[j+2]=0;}
  else if(k===4){C3[j]=.16;C3[j+1]=.17;C3[j+2]=.22;M3[j]=5;M3[j+1]=0;M3[j+2]=.9+q()*.4;P[j+1]=c.y+10+q()*14;s[o+3]=1;}
  else {const f=[[1,.86,.2],[1,1,1],[1,.6,.2],[.55,.75,1]][(q()*4)|0];C3[j]=f[0];C3[j+1]=f[1];C3[j+2]=f[2];M3[j]=7;M3[j+1]=0;M3[j+2]=.3;P[j+1]=c.y-3+q()*6;}}
/* how much outside the camera is: 0 in tunnels, stations under cover and inside the train walk */
function snOut(){switch(mode){case 'train':return typeof cover==='function'&&cover(TR.d)>=2?0:1;case 'fly':return 1;
  case 'acela':return AC_.walk?0:1-aDark(AC_.d);case 'steam':return OT.walk?0:1-(typeof otDark==='function'?otDark(OT.d):0);
  case 'subway':return SB.phase==='run'?1-Math.min(1,(typeof sbDark==='function'?sbDark(SB.d):0)*8):0;case 'tunnel':return TU.d>CA-25&&TU.d<CB+25?0:1;}return 0;}
function snPtsUpd(dt){const p=SNP.pts;if(!p||!p.parent||!SNP.n)return;const want=mode==='menu'?0:snOut();SNST.pa+=(want-SNST.pa)*Math.min(1,dt*2.5);p.material.uniforms.uA.value=SNST.pa;
  p.visible=SNST.pa>.01;if(!p.visible){SNP.init=false;return;}
  const fly=mode==='fly';SNP.R=fly?90:32;SNP.lo=fly?60:14;SNP.hi=fly?60:18;
  renderer.getDrawingBufferSize(SNP.v2);p.material.uniforms.uS.value=SNP.v2.y/(2*Math.tan(cam.fov*Math.PI/360))*(fly?2.4:1);
  if(!SNP.init){for(let i=0;i<SNP.n;i++)snPtsSeed(i,false);SNP.init=true;}
  const t=SNP.t+=dt,c=cam.position,R=SNP.R,P=SNP.pos,M3=SNP.prm,s=SNP.sim,K=SNP.kind,S=SNP.S;
  /* spring: a gentle shower now and then (12 s in every 50) */
  const sh=S==='spring'?Math.max(0,Math.min(1,(Math.sin(t*.1257-1.2)-.72)*6)):0,nRain=sh*180;let ri=0;
  for(let i=0;i<SNP.n;i++){const j=i*3,o=i*4,k=K[i];let y=P[j+1];
    if(k===0){y-=(.8+.6*s[o+1])*dt;P[j]+=Math.sin(t*.7+s[o])*.35*dt;P[j+2]+=Math.cos(t*.5+s[o])*.3*dt;}
    else if(k===1){y-=(1+.7*s[o+1])*dt;P[j]+=Math.sin(t*1.1+s[o])*1.2*dt;P[j+2]+=Math.cos(t*.8+s[o])*.6*dt;M3[j+1]+=s[o+2]*dt;}
    else if(k===2){y-=(.45+.3*s[o+1])*dt;P[j]+=Math.sin(t*1.3+s[o])*1.0*dt;P[j+2]+=Math.cos(t*.9+s[o])*.7*dt;M3[j+1]+=s[o+2]*.7*dt;}
    else if(k===3){y-=11*dt;M3[j+2]=ri++<nRain?.55:0;}
    else if(k===4){const a=s[o]*.2+t*.05;P[j]+=Math.cos(a)*7*dt;P[j+2]+=Math.sin(a)*7*dt;y+=Math.sin(t*1.3+s[o])*.4*dt;M3[j]=((t*5.5+s[o])|0)%2?5:6;}
    else {P[j]+=Math.sin(t*2.1+s[o])*2*dt;P[j+2]+=Math.cos(t*1.7+s[o]*2)*2*dt;y+=Math.sin(t*6+s[o])*1.2*dt;M3[j+1]=Math.sin(t*14+s[o])*.25;}
    P[j+1]=y;
    let dx=P[j]-c.x,dz=P[j+2]-c.z;if(dx>R)P[j]-=2*R;else if(dx<-R)P[j]+=2*R;if(dz>R)P[j+2]-=2*R;else if(dz<-R)P[j+2]+=2*R;
    if(k===4||k===5){const dy=y-c.y;if(dy<-SNP.lo||dy>SNP.hi+14)snPtsSeed(i,false);}
    else if(y<c.y-SNP.lo)snPtsSeed(i,true);else if(y>c.y+SNP.hi+6)P[j+1]=c.y-SNP.lo+Math.random()*(SNP.lo+SNP.hi);}
  const g=p.geometry;g.attributes.position.needsUpdate=true;g.attributes.aP.needsUpdate=true;g.attributes.aC.needsUpdate=true;}

/* ---------- hooks ---------- */
const SNOUT={train:1,fly:1,acela:1,steam:1,subway:1,tunnel:1};
function snSceneFor(m){switch(m){case 'menu':case 'train':case 'fly':return world;case 'tunnel':return typeof tun!=='undefined'&&tun?tun.scene:null;case 'acela':return typeof ace!=='undefined'&&ace?ace.scene:null;
  case 'subway':return typeof sub!=='undefined'&&sub&&SB.phase==='run'?sub.scene:null;case 'steam':return typeof oldt!=='undefined'&&oldt?oldt.scene:null;case 'model':return typeof model!=='undefined'&&model?model.scene:null;}return null;}
function snCheck(force){const sc=snSceneFor(mode);if(force||sc!==SNST.scene||SNST.cur!==SNST.applied){try{snApply(sc,SNST.cur);}catch(e){console.warn('seasons',e);}}}
/* called by setMode: re-tint for the new scene, and plan the one spoken line */
function snMode(m){SNST.cur=snSeason();SNP.init=false;SNST.pa=0;if(m!==SNST.mode){SNST.mode=m;SNST.said=!SNOUT[m];SNST.sayAt=performance.now()+4200;SNST.sayEnd=SNST.sayAt+26000;}snCheck(false);}
function snReady(){if(window.__quizOpen)return false;switch(mode){case 'subway':return SB.phase==='run'&&SB.v>.5;case 'fly':return $('pick').classList.contains('hide');case 'tunnel':return TU.phase!=='intro';}return true;}
function snBusy(){return (typeof RV!=='undefined'&&RV.src)||(window.speechSynthesis&&speechSynthesis.speaking);}
/* called every frame by the main loop */
function snUpd(dt){const now=performance.now();
  if(now>SNST.chk){SNST.chk=now+700;SNST.cur=snSeason();
    /* the model table rebuilds its ground colours when hills are added, and gets new pieces: tint those too */
    let f=SNST.vc.some(q=>q[0].attributes.color!==q[1]);if(mode==='model'&&model&&model.scen.children.length!==SNST.scenN){SNST.scenN=model.scen.children.length;f=true;}
    snCheck(f);snBtn();}
  snPtsUpd(dt);
  if(!SNST.said&&SNOUT[mode]&&now>SNST.sayAt&&snReady()&&(!snBusy()||now>SNST.sayEnd)){SNST.said=true;say(SNST.cur==='winter'&&typeof xmOn==='function'&&xmOn()?XMSAY.start:SNSAY[SNST.cur].start);}
  if(typeof xmUpd==='function')xmUpd(dt);}

/* ---------- the home-screen button and picker ---------- */
function snBtn(){const b=$('sset');if(!b)return;const S=SNST.cur,k=SNST.pick+S;if(b.dataset.k===k)return;b.dataset.k=k;b.innerHTML=SNE[S]+'<span class="l"> '+(SNST.pick==='auto'?'Season':SNN[S])+'</span>';}
function snDraw(){const O=$('sopts');if(!O)return;const t=snToday();
  O.innerHTML=SNS.map(s=>'<button data-s="'+s+'"'+(SNST.pick===s?' class="on"':'')+'><i>'+SNE[s]+'</i>'+SNN[s]+'</button>').join('')+
    '<button data-s="auto" class="today'+(SNST.pick==='auto'?' on':'')+'">📅 Today<small>'+SNE[t]+' '+SNN[t]+'</small></button>';if(typeof xmDraw==='function')xmDraw();}
(function(){const b=$('sset'),P=$('spanel');if(!b||!P)return;snBtn();
  b.onclick=()=>{if(typeof audioInit==='function')audioInit();snDraw();P.classList.remove('hide');};
  $('sclose').onclick=()=>P.classList.add('hide');P.addEventListener('click',e=>{if(e.target===P)P.classList.add('hide');});
  $('sopts').onclick=e=>{const q=e.target.closest('button');if(!q)return;const s=q.dataset.s;SNST.pick=s;try{localStorage.setItem('tb_season',s);}catch(x){}SNST.cur=snSeason();snDraw();snBtn();
    say(s==='auto'?SNSAY.today[SNST.cur]:SNSAY[s].pick);try{snd.chime();}catch(x){}snCheck(false);clearTimeout(SNST.ct);SNST.ct=setTimeout(()=>P.classList.add('hide'),1100);};})();
