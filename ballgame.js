'use strict';
/* =====================================================================
   A DAY AT THE BALLPARK (mode 'ballgame'): a baseball game at Fenway Park.
   The ballpark's shape is Fenway's (the tall green left-field wall with the
   hand-turned scoreboard, the low right-field wall and its short foul pole,
   the bleachers with one red seat, the grandstand roof and light towers).
   The teams (the Boston Beacons in red and white, the Harbor Gulls in blue),
   the mascot (Lucky the Lobster), uniforms, tunes and lettering are our own.
   The organ's 7th-inning tune is the public-domain 1908 song, notes written here.
   Like the theatre, everything is a pure function of the story clock BBS.t,
   so the skip button, the tap-to-go buttons and re-entering are always clean.
   ===================================================================== */
const BBS={on:false,built:false,t:0,ci:0,id:0,sec:-1,fin:false,btn:'',capT:0,bus:null,bed:null,bedF:null,trk:[{},{}],camb:false,lt:0,snap:true,cutAt:-1,
  clapT:-99,waveT:-99,gloveT:1e9,claps:0,bonus:0,hudK:'',outsK:'',sbK:'',clapAcc:0,crowdK:-1,sh:-1,boom:0,lastCrack:-1,hits:{},ballRaw:new V3(),play:null,u:-99,bseg:-1,ballOn:false};
const BBOX=2000;                      /* the street outside lives off to one side, out of sight of the ballpark */
const BBBASE=[[0,0],[19.4,-19.4],[0,-38.8],[-19.4,-19.4]];
const BBMND=[0,-18.4];                /* pitcher's mound */
/* the stands' profile (n = distance back from the front edge, y = height) */
const BBBN=.85,BBBR=.36,BBB0=1.0,BBBROWS=12;                 /* box seats: 12 rows */
const BBWN0=10.2,BBWN1=12.6,BBWY=5.32;                       /* the cross-aisle walkway */
const BBGN0=12.6,BBGD=.9,BBGY0=6.07,BBGR=.44,BBGROWS=18;     /* grandstand: 18 rows under the roof */
const BBZ0=18;                                               /* the straight stretch behind home plate is at z = 18 + n */
const BBKX=1.65,BBGX=1.1,BBDX=2.2,BBSZ=32.9;                 /* our seats: grandstand row 3, seat 4 (Mom in seat 3, Dad in seat 5) */
const BBAX=-.85,BBPX=-3.1;                                   /* the aisle stairs, and the middle of the ramp tunnel (portal) */
function bbGRowY(g){return BBGY0+(g-1)*BBGR;}
function bbGRowZ(g){return BBZ0+BBGN0+(g-1)*BBGD;}           /* front edge z of grandstand row g on the straight stretch */
const bbL=(a,b,k)=>a+(b-a)*k;
function bbRng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function bbDss(a,b,x){if(x<=a||x>=b)return 0;const u=(x-a)/(b-a);return 6*u*(1-u)/(b-a);}
function bbWrap(a){a=(a+Math.PI)%6.2832;if(a<0)a+=6.2832;return a-Math.PI;}
/* trapezoid run: distance after x seconds of a T-second run covering D, speeding up and slowing down over a seconds */
function bbTrap(x,T,D,a){if(x<=0)return 0;if(x>=T)return D;a=Math.min(a,T/2);const v=D/(T-a);if(x<a)return v*x*x/(2*a);if(x<T-a)return v*a/2+v*(x-a);const y=T-x;return D-v*y*y/(2*a);}
function bbTrapV(x,T,D,a){if(x<=0||x>=T)return 0;a=Math.min(a,T/2);const v=D/(T-a);return x<a?v*x/a:x<T-a?v:v*(T-x)/a;}
function bbTrapAt(s,T,D,a){a=Math.min(a,T/2);const v=D/(T-a),s1=v*a/2;if(s<=s1)return Math.sqrt(2*a*s/v);if(s<=D-s1)return a+(s-s1)/v;return T-Math.sqrt(2*a*(D-s)/v);}
/* the ground: flat, but the pitcher's mound is a gentle hump */
function bbGY(x,z){const r=Math.hypot(x-BBMND[0],z-BBMND[1]);return r<2.9?.25*(1-ss(.7,2.9,r)):0;}
/* smooth paths on the ground, walked by distance (as in the theatre) */
function bbRoute(pts,r){const X=[],Z=[],S=[];let px=pts[0][0],pz=pts[0][1];X.push(px);Z.push(pz);S.push(0);
  const pt=(x,z)=>{const d=Math.hypot(x-px,z-pz);if(d<1e-6)return;X.push(x);Z.push(z);S.push(S[S.length-1]+d);px=x;pz=z;};
  const line=(x,z)=>{const n=Math.max(1,Math.ceil(Math.hypot(x-px,z-pz)/.1)),x0=px,z0=pz;for(let i=1;i<=n;i++)pt(x0+(x-x0)*i/n,z0+(z-z0)*i/n);};
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(i<pts.length-1&&r>0){const c=pts[i+1],d1=Math.hypot(b[0]-a[0],b[1]-a[1]),d2=Math.hypot(c[0]-b[0],c[1]-b[1]),rr=Math.min(r,d1*.45,d2*.45),
      p0=[b[0]+(a[0]-b[0])*rr/d1,b[1]+(a[1]-b[1])*rr/d1],p2=[b[0]+(c[0]-b[0])*rr/d2,b[1]+(c[1]-b[1])*rr/d2];line(p0[0],p0[1]);
      for(let k=1;k<=16;k++){const u=k/16,v=1-u;pt(v*v*p0[0]+2*u*v*b[0]+u*u*p2[0],v*v*p0[1]+2*u*v*b[1]+u*u*p2[1]);}}else line(b[0],b[1]);}
  return {X,Z,S,L:S[S.length-1]};}
function bbRAt(R,s,o){s=clamp(s,0,R.L);let lo=0,hi=R.S.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(R.S[m]<=s)lo=m;else hi=m;}const f=(s-R.S[lo])/Math.max(1e-6,R.S[hi]-R.S[lo]);
  o.x=bbL(R.X[lo],R.X[hi],f);o.z=bbL(R.Z[lo],R.Z[hi],f);const dx=R.X[hi]-R.X[lo],dz=R.Z[hi]-R.Z[lo],d=Math.hypot(dx,dz)||1;o.hx=dx/d;o.hz=dz/d;return o;}
function bbRNear(R,x,z){let b=0,bd=1e9;for(let i=0;i<R.X.length;i++){const d=Math.hypot(R.X[i]-x,R.Z[i]-z);if(d<bd){bd=d;b=i;}}return R.S[b];}
const bbRo={x:0,z:0,hx:0,hz:1},bbRo2={x:0,z:0,hx:0,hz:1},bbRo3={x:0,z:0,hx:0,hz:1};
const bbM4=new THREE.Matrix4(),bbQ=new THREE.Quaternion(),bbQ2=new THREE.Quaternion(),bbE=new THREE.Euler(),bbYn=new V3(0,-1,0),bbYp=new V3(0,1,0);
const bbV=new V3(),bbV2=new V3(),bbV3=new V3(),bbV4=new V3(),bbV5=new V3(),bbV6=new V3(),bbV7=new V3(),bbV8=new V3(),bbV9=new V3();

/* ---------- geometry baking: many coloured parts -> one mesh (one draw call) ---------- */
const BBG={};
function bbGeo(){if(BBG.box)return;BBG.box=new THREE.BoxGeometry(1,1,1);BBG.cyl=new THREE.CylinderGeometry(1,1,1,10);BBG.cyl6=new THREE.CylinderGeometry(1,1,1,6);BBG.sph=new THREE.SphereGeometry(1,10,7);BBG.sphL=new THREE.SphereGeometry(1,7,5);
  BBG.cone=new THREE.ConeGeometry(1,1,10);BBG.cap=new THREE.SphereGeometry(1,10,6,0,6.2832,0,1.75);BBG.smile=new THREE.TorusGeometry(1,.17,4,8,Math.PI);BBG.tor=new THREE.TorusGeometry(1,.08,5,16);BBG.tap={};
  BBG.lit=new THREE.MeshLambertMaterial({vertexColors:true});BBG.glow=new THREE.MeshBasicMaterial({vertexColors:true});}
function bbTap(rt,rb,seg){const k=rt+'|'+rb+'|'+(seg||10);return BBG.tap[k]||(BBG.tap[k]=new THREE.CylinderGeometry(rt,rb,1,seg||10));}
function bbPut(bag,geo,col,x,y,z,sx,sy,sz,rx,ry,rz){bag.push([geo,col,x||0,y||0,z||0,sx==null?1:sx,sy==null?1:sy,sz==null?1:sz,rx||0,ry||0,rz||0]);}
function bbBake(bag,uv){let n=0;const gs=bag.map(p=>{const g=p[0].index?p[0].toNonIndexed():p[0].clone();bbM4.compose(bbV.set(p[2],p[3],p[4]),bbQ.setFromEuler(bbE.set(p[8],p[9],p[10])),bbV2.set(p[5],p[6],p[7]));g.applyMatrix4(bbM4);n+=g.attributes.position.count;return g;});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),uvs=uv?new Float32Array(n*2):null;let o=0;const cc={};
  gs.forEach((g,i)=>{const k=g.attributes.position.count,cs=bag[i][1],c=cc[cs]||(cc[cs]=C(cs));pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);if(uvs&&g.attributes.uv)uvs.set(g.attributes.uv.array,o*2);for(let j=0;j<k;j++){col[(o+j)*3]=c.r;col[(o+j)*3+1]=c.g;col[(o+j)*3+2]=c.b;}o+=k;g.dispose();});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('color',new THREE.BufferAttribute(col,3));if(uvs)G.setAttribute('uv',new THREE.BufferAttribute(uvs,2));return G;}
function bbMesh(bag,mat,parent){const m=new THREE.Mesh(bbBake(bag),mat||BBG.lit);if(parent)parent.add(m);return m;}
/* raw quads (for the stands, which are long stepped strips) */
function bbQB(){return {p:[],n:[],c:[],u:[]};}
function bbQuad(Q,a,b,c,d,col,uv){const cc=col?C(col):null;const N=bbV9.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(bbV8.set(d[0]-a[0],d[1]-a[1],d[2]-a[2])).normalize();
  [a,b,c,a,c,d].forEach((p,i)=>{Q.p.push(p[0],p[1],p[2]);Q.n.push(N.x,N.y,N.z);if(cc)Q.c.push(cc.r,cc.g,cc.b);else Q.c.push(1,1,1);if(uv){const k=[0,1,2,0,2,3][i];Q.u.push(uv[k*2],uv[k*2+1]);}else Q.u.push(0,0);});}
function bbQMesh(Q,mat,parent){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(Q.p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(Q.n,3));G.setAttribute('color',new THREE.Float32BufferAttribute(Q.c,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(Q.u,2));G.computeBoundingSphere();const m=new THREE.Mesh(G,mat);if(parent)parent.add(m);return m;}

/* ---------- a friendly figure with elbows and knees ----------
   Front is +z. aP/eP/lP/kP are the limbs on the +x side (the figure's LEFT), aM/eM/lM/kM the -x side (its right). */
function bbFig(o){bbGeo();const G=BBG,L=o.L||.92,T=o.T||.55,R=o.R||.13,A=o.A||.62,W=o.W||.2,lr=o.lr||.066,ar=o.ar||.043,skin=o.skin||'#f1c9a5',a1=A*.5,a2=A*.5;
  const g=new THREE.Group(),torso=new THREE.Group();torso.position.y=L;g.add(torso);
  const b=[],hy=T+.05+R*.92,hb=o.headSep?[]:b,ho=o.headSep?0:hy,top=o.top,pant=o.leg;
  bbPut(b,bbTap(.86,.72),top,0,T/2,0,W,T,W*.72);bbPut(b,G.sph,top,0,T-.02,0,W*.9,W*.42,W*.66);bbPut(b,G.sph,pant,0,.03,0,W*.78,W*.5,W*.62);bbPut(b,G.cyl,skin,0,T+.04,0,R*.34,.12,R*.34);
  if(o.belt)bbPut(b,G.cyl,o.belt,0,.08,0,W*.79,.05,W*.62);
  if(o.skirt)bbPut(b,bbTap(.45,1,14),o.skirt,0,-L*.24+.03,0,W*1.9,L*.5,W*1.7);
  if(o.trim){bbPut(b,G.box,o.trim,0,T*.5,W*.715,.022,T*.94,.012);bbPut(b,G.tor,o.trim,0,T+.0,0,R*.36,R*.36,1.6,Math.PI/2,0,0);}
  if(o.num)bbPut(b,G.box,o.num,0,T*.55,-W*.72,W*.5,T*.42,.012);
  if(o.gear){bbPut(b,G.box,o.gear,0,T*.55,W*.66,W*1.25,T*.82,.07);}
  if(o.apron){bbPut(b,G.box,o.apron,0,-.05,W*.72,W*1.3,T*.75,.03);}
  if(o.lob){/* Lucky the Lobster: a little red tail at the back */for(let i=0;i<3;i++)bbPut(b,G.sph,'#e0402f',(i-1)*W*.45,.05,-W*.85,W*.42,W*.18,W*.5,0,(i-1)*.4,0);}
  /* head */
  if(o.lob){const r=R;bbPut(hb,G.sph,'#e3402e',0,ho,0,r,r*.92,r*.95);bbPut(hb,G.smile,'#7a1a12',0,ho-r*.3,r*.88,r*.36,r*.3,r*.3,0,0,Math.PI);
    [-1,1].forEach(k=>{bbPut(hb,G.cyl,'#e3402e',k*r*.42,ho+r*.95,r*.25,r*.11,r*.6,r*.11,.2,0,-k*.25);bbPut(hb,G.sph,'#ffffff',k*r*.52,ho+r*1.3,r*.34,r*.26,r*.26,r*.26);bbPut(hb,G.sphL,'#1b1b22',k*r*.52,ho+r*1.32,r*.56,r*.11,r*.12,r*.08);
      bbPut(hb,G.cyl,'#c9302a',k*r*.25,ho+r*1.6,-r*.1,.014,r*2.6,.014,-.5,0,-k*.5);bbPut(hb,G.sph,'#ff7a5a',k*r*.24,ho+r*.02,r*.86,r*.16,r*.1,r*.06);});}
  else{bbPut(hb,G.sph,skin,0,ho,0,R*.96,R*1.04,R);bbPut(hb,G.sphL,skin,0,ho-R*.08,R*.99,R*.12,R*.12,R*.1);[-1,1].forEach(k=>{bbPut(hb,G.sphL,'#f0a090',k*R*.6,ho-R*.24,R*.76,R*.2,R*.15,R*.08);bbPut(hb,G.sphL,skin,k*R*.97,ho,0,R*.18,R*.26,R*.12);});
    [-1,1].forEach(k=>bbPut(hb,G.sphL,'#2a1c14',k*R*.36,ho+R*.1,R*.9,R*.13,R*.16,R*.08));
    if(o.smile)bbPut(hb,G.smile,'#a8443f',0,ho-R*.3,R*.9,R*.3,R*.3,R*.3,0,0,Math.PI);
    if(o.hair){bbPut(hb,G.cap,o.hair,0,ho+R*.03,-R*.02,R*1.05,R*1.1,R*1.07,-.42,0,0);
      if(o.hs==='pony'){bbPut(hb,G.sph,o.hair,0,ho+R*.3,-R*1.05,R*.32,R*.32,R*.32);bbPut(hb,G.sph,o.hair,0,ho-R*.35,-R*1.15,R*.26,R*.6,R*.26,.25,0,0);}
      if(o.hs==='tuft')for(let i=0;i<5;i++)bbPut(hb,G.sphL,o.hair,(i-2)*R*.24,ho+R*.74-Math.abs(i-2)*R*.07,R*.6-Math.abs(i-2)*R*.1,R*.24,R*.13,R*.2);
      if(o.hs!=='pony'||o.bow)dcHairX(hb,o,ho,R,bbPut,G);}
    if(o.cap){bbPut(hb,G.cap,o.cap,0,ho+R*.12,-R*.02,R*1.08,R*1.04,R*1.1,-.22,0,0);bbPut(hb,G.cyl,o.capB||o.cap,0,ho+R*.2,R*.88,R*.78,.018,R*.62,-.12,0,0);bbPut(hb,G.sphL,o.capB||o.cap,0,ho+R*1.12,-R*.15,R*.13,R*.08,R*.13);}
    if(o.helm){bbPut(hb,G.cap,o.helm,0,ho+R*.1,-R*.04,R*1.2,R*1.16,R*1.22,-.22,0,0);bbPut(hb,G.cyl,o.helm,0,ho+R*.18,R*.98,R*.6,.02,R*.36,-.14,0,0);bbPut(hb,G.sph,o.helm,R*.95,ho-R*.15,0,R*.3,R*.5,R*.5);}
    if(o.mask){bbPut(hb,G.cap,o.mask,0,ho+R*.08,-R*.03,R*1.16,R*1.12,R*1.18,-.22,0,0);for(let i=0;i<3;i++)bbPut(hb,G.box,'#2a2a30',0,ho-R*(.45-i*.3),R*1.06,R*1.2,.02,.02);bbPut(hb,G.box,'#2a2a30',0,ho-R*.1,R*1.07,.02,R*1.1,.02);}}
  bbMesh(b,null,torso);let head=null;if(o.headSep){head=new THREE.Group();head.position.y=hy;torso.add(head);bbMesh(hb,null,head);}
  const D={g,torso,head,L,T,A,a1,a2,W,R,o,hy};
  [1,-1].forEach(sg=>{const a=new THREE.Group();a.position.set(sg*W*.94,T-.06,0);torso.add(a);const q=[],sc=o.sleeve||top,fc=o.arm||skin;
    bbPut(q,G.sph,sc,0,0,0,ar*1.32,ar*1.32,ar*1.32);bbPut(q,G.cyl,sc,0,-a1*.3,0,ar*1.14,a1*.6,ar*1.14);bbPut(q,G.cyl,fc,0,-a1*.78,0,ar,a1*.46,ar);bbPut(q,G.sphL,fc,0,-a1,0,ar*.98,ar*.98,ar*.98);bbMesh(q,null,a);
    const e=new THREE.Group();e.position.y=-a1;a.add(e);const q2=[];bbPut(q2,G.cyl,fc,0,-a2/2,0,ar*.92,a2,ar*.92);
    if(o.lob)[-1,1].forEach(k=>bbPut(q2,G.sph,'#e3402e',k*ar*1.1,-a2-.09,0,ar*1.3,ar*3.2,ar*1.3,0,0,k*.35));else bbPut(q2,G.sphL,o.hand||skin,0,-a2-.015,0,ar*1.15,ar*1.35,ar*1.1);
    if(sg>0&&o.mitt){const mc=o.mitt;bbPut(q2,G.sph,mc,0,-a2-.07,.035,ar*2.5,ar*3.1,ar*1.25);bbPut(q2,G.sph,mc,ar*1.6,-a2-.02,.04,ar*.9,ar*1.6,ar*.7,0,0,.5);bbPut(q2,G.box,'#5a3a1c',0,-a2-.07,.088,ar*2.6,.01,.012);}
    bbMesh(q2,null,e);if(sg>0){D.aP=a;D.eP=e;}else{D.aM=a;D.eM=e;}
    const l=new THREE.Group();l.position.set(sg*W*.42,L,0);g.add(l);const q3=[];bbPut(q3,G.cyl,pant,0,-L/4,0,lr*1.1,L/2,lr*1.1);bbPut(q3,G.sphL,pant,0,-L/2,0,lr*1.02,lr*1.02,lr*1.02);bbMesh(q3,null,l);
    const k=new THREE.Group();k.position.y=-L/2;l.add(k);const q4=[],sl=L/2-.04,sk=o.sock||pant;bbPut(q4,G.cyl,pant,0,-sl*.2,0,lr*.98,sl*.4,lr*.98);bbPut(q4,G.cyl,o.boot?pant:sk,0,-sl*.66,0,lr*.86,sl*.68,lr*.86);
    if(o.shin)bbPut(q4,G.box,o.shin,0,-sl*.5,lr*.6,lr*1.8,sl*.95,.04);bbPut(q4,G.sph,o.shoe,0,-L/2+.04,.05,lr*1.12,.045,lr*2.15);bbMesh(q4,null,k);
    if(sg>0){D.lP=l;D.kP=k;}else{D.lM=l;D.kM=k;}});
  D.J=[D.aP,D.aM,D.eP,D.eM,D.lP,D.lM,D.kP,D.kM,g,torso];if(head)D.J.push(head);
  D.sq=new Float32Array(D.J.length*4);D.sp=new Float32Array(3);D.svOk=false;return D;}
const BBVL=[26,26,30,30,20,20,24,24,10,16,10];   /* joint speed limits for the smoothing net (rad/s): arms, elbows, legs, knees, the body's turn, torso, head */
function bbRest(D){D.dr=0;D.g.scale.y=D.g.scale.x;D.torso.rotation.set(0,0,0);D.aP.rotation.set(0,0,.1);D.aM.rotation.set(0,0,-.1);D.eP.rotation.set(-.15,0,0);D.eM.rotation.set(-.15,0,0);D.lP.rotation.set(0,0,0);D.lM.rotation.set(0,0,0);D.kP.rotation.set(0,0,0);D.kM.rotation.set(0,0,0);if(D.head)D.head.rotation.set(0,0,0);}
function bbPlace(D,x,z,yaw,dy){const g=D.g;g.visible=true;g.position.set(x,bbGY(x,z)+(dy||0),z);g.rotation.set(0,yaw,0);bbRest(D);}
function bbFace(x,z,tx,tz){return Math.atan2(tx-x,tz-z);}
/* the body sinks by exactly what the longer (standing) leg loses, so the feet stay on the floor */
function bbFeet(D){const v=(h,k)=>(Math.cos(h)+Math.cos(h+k))/2,d=D.L*(1-Math.max(v(D.lP.rotation.x,D.kP.rotation.x),v(D.lM.rotation.x,D.kM.rotation.x)))*D.g.scale.y;D.g.position.y-=d-(D.dr||0);D.dr=d;}
function bbStep(D,ph,a){const s=Math.sin(ph)*a;D.lP.rotation.x=-s;D.lM.rotation.x=s;D.kP.rotation.x=Math.max(0,-Math.cos(ph))*a*1.1;D.kM.rotation.x=Math.max(0,Math.cos(ph))*a*1.1;bbFeet(D);}
function bbWalk(D,dist,cyc,amp){const ph=dist/cyc*6.2832;if(amp>.005)bbStep(D,ph,amp);return ph;}
function bbSwing(D,ph,a){D.aP.rotation.x=Math.sin(ph)*a;D.aM.rotation.x=-Math.sin(ph)*a;}
/* running: long strides, bent knees, a forward lean and pumping arms, all scaled by k (0..1) so it grows out of a walk */
function bbRun(D,dist,cyc,k){if(k<.005)return;const ph=dist/cyc*6.2832,s=Math.sin(ph),c=Math.cos(ph);D.lP.rotation.x=-s*.8*k;D.lM.rotation.x=s*.8*k;D.kP.rotation.x=(.25+Math.max(0,-c)*1.2)*k;D.kM.rotation.x=(.25+Math.max(0,c)*1.2)*k;
  D.torso.rotation.x=.2*k;D.aP.rotation.x=s*.85*k;D.aM.rotation.x=-s*.85*k;D.eP.rotation.x=-1.45*k;D.eM.rotation.x=-1.45*k;D.aP.rotation.z=.12;D.aM.rotation.z=-.12;bbFeet(D);D.g.position.y+=Math.abs(s)*.05*k;}
/* a ready crouch: knees bent, hands on (or near) the knees */
function bbReady(D,k){if(k<.005)return;D.lP.rotation.x=-.55*k;D.lM.rotation.x=-.55*k;D.kP.rotation.x=1.0*k;D.kM.rotation.x=1.0*k;D.lP.rotation.z=.12*k;D.lM.rotation.z=-.12*k;D.torso.rotation.x=.42*k;bbFeet(D);
  D.aP.rotation.x=-.55*k;D.aM.rotation.x=-.55*k;D.eP.rotation.x=-.45*k;D.eM.rotation.x=-.45*k;}
/* a deep squat (the catcher) */
function bbSquat(D,k){D.lP.rotation.x=-1.55*k;D.lM.rotation.x=-1.55*k;D.kP.rotation.x=2.25*k;D.kM.rotation.x=2.25*k;D.lP.rotation.z=.32*k;D.lM.rotation.z=-.32*k;D.torso.rotation.x=.25*k;bbFeet(D);}
/* sitting: thighs forward, shins down; the caller sets the height */
function bbSit(D,k){D.lP.rotation.x=-1.5*k;D.lM.rotation.x=-1.5*k;D.kP.rotation.x=1.5*k;D.kM.rotation.x=1.5*k;}
/* two-bone arm reach: put the hand at (tx,ty,tz) in the torso's own space, elbow pointing toward (hx,hy,hz) */
function bbIK(D,sd,tx,ty,tz,hx,hy,hz){const a=sd>0?D.aP:D.aM,e=sd>0?D.eP:D.eM,a1=D.a1,a2=D.a2,V=bbV5,W=bbV6;
  V.set(tx-a.position.x,ty-a.position.y,tz-a.position.z);let d=V.length();if(d<1e-4){V.set(0,-1,0);d=1;}V.multiplyScalar(1/d);
  const dd=clamp(d,Math.abs(a1-a2)+.03,(a1+a2)*.997);W.set(hx,hy,hz);W.addScaledVector(V,-W.dot(V));if(W.lengthSq()<1e-6)W.set(0,0,-1).addScaledVector(V,-V.z);W.normalize();
  const ca=clamp((a1*a1+dd*dd-a2*a2)/(2*a1*dd),-1,1),sa=Math.sqrt(1-ca*ca);bbV4.copy(V).multiplyScalar(ca).addScaledVector(W,sa);a.quaternion.setFromUnitVectors(bbYn,bbV4);
  bbV3.copy(V).multiplyScalar(dd).addScaledVector(bbV4,-a1).multiplyScalar(1/a2);bbQ2.copy(a.quaternion).invert();bbV3.applyQuaternion(bbQ2).normalize();e.quaternion.setFromUnitVectors(bbYn,bbV3);}
/* reach for a point given in WORLD space (needs the body's matrices up to date) */
function bbIKW(D,sd,wx,wy,wz,hx,hy,hz){D.g.updateMatrixWorld(true);bbV7.set(wx,wy,wz);D.torso.worldToLocal(bbV7);bbIK(D,sd,bbV7.x,bbV7.y,bbV7.z,hx,hy,hz);}
function bbHandW(D,sd,out){const e=sd>0?D.eP:D.eM;return e.localToWorld(out.set(0,-D.a2-.03,.02));}

/* ---------- sound: our own bus, so leaving silences everything at once ---------- */
function bbBus(){if(!AC)return null;if(!BBS.bus){BBS.bus=AC.createGain();BBS.bus.gain.value=1;BBS.bus.connect(master);}return BBS.bus;}
function bbQuiet(){return (window.__warp||1)>2;}
function bbTone(f,dur,type,vol,when,bell){const B=bbBus();if(!B||bbQuiet())return;const t=AC.currentTime+(when||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;
  g.gain.setValueAtTime(0,t);if(bell){g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+dur);}else{g.gain.linearRampToValueAtTime(vol,t+.025);g.gain.setValueAtTime(vol,t+dur*.7);g.gain.exponentialRampToValueAtTime(.0008,t+dur);}
  o.connect(g);g.connect(B);o.start(t);o.stop(t+dur+.05);}
function bbNoise(vol,dur,type,f,q,when){const B=bbBus();if(!B||!noiseBuf||bbQuiet())return;const t=AC.currentTime+(when||0),n=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;fl.type=type;fl.frequency.value=f;fl.Q.value=q||.8;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(fl);fl.connect(g);g.connect(B);n.start(t,Math.random()*1.5);n.stop(t+dur+.05);}
function bbClapSnd(vol,when){bbNoise(vol,.07,'bandpass',1500+Math.random()*1400,.9,when);}
function bbCrack(){bbNoise(.5,.09,'highpass',1800,.7);bbTone(1250,.06,'square',.05);bbTone(620,.12,'triangle',.08);}
function bbPop(){bbNoise(.35,.06,'lowpass',700,.7);bbTone(150,.09,'sine',.18);}
function bbBoom(when){bbNoise(.55,1.2,'lowpass',260,.6,when);bbTone(70,.6,'sine',.2,when);for(let i=0;i<7;i++)bbNoise(.06,.05,'highpass',3000,.7,(when||0)+.35+Math.random()*.5);}
function bbBeep(){bbTone(1480,.12,'square',.05);bbTone(1975,.16,'square',.05,.13);}
/* the crowd: a soft murmur that swells into cheers */
function bbBedOn(){const B=bbBus();if(!B||!noiseBuf||BBS.bed)return;const n=AC.createBufferSource(),f=AC.createBiquadFilter(),f2=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;n.loop=true;f.type='bandpass';f.frequency.value=650;f.Q.value=.6;f2.type='lowpass';f2.frequency.value=2200;g.gain.value=0;n.connect(f);f.connect(f2);f2.connect(g);g.connect(B);n.start();BBS.bed={n,f,g};}
function bbBedSet(v,fr){const b=BBS.bed;if(!b)return;const t=AC.currentTime,q=bbQuiet()?0:v;b.g.gain.setTargetAtTime(q,t,.35);b.f.frequency.setTargetAtTime(fr,t,.35);}
/* the ballpark organ: three drawbars per note */
function bbOrgan(f,dur,vol,when){bbTone(f,dur,'sine',vol,when);bbTone(f*2,dur,'sine',vol*.45,when);bbTone(f*3,dur*.8,'triangle',vol*.16,when);}
function bbSeq(s){const sem={C:0,D:2,E:4,F:5,G:7,A:9,B:11},a=s.trim().split(/\s+/),o=new Float32Array(a.length*2);a.forEach((q,i)=>{const p=q.split(':'),n=p[0];let f=0;if(n!=='R'){const sh=n[1]==='#'?1:n[1]==='b'?-1:0,oc=+n[n.length-1];f=440*Math.pow(2,(12*(oc+1)+sem[n[0]]+sh-69)/12);}o[i*2]=f;o[i*2+1]=+p[1];});return o;}
/* tunes: "lucky" (the mascot's dance) and "go" (a rally riff) are our own; "stretch" is the first two lines of
   Take Me Out to the Ball Game (Von Tilzer, 1908, public domain), written out note by note */
const BBMUS={
  lucky:{b:.22,vol:.05,seq:bbSeq('C5:1 E5:1 G5:1 E5:1 F5:1 A5:1 G5:2 E5:1 G5:1 C6:2 B5:1 G5:1 A5:2 F5:1 A5:1 G5:1 E5:1 D5:1 F5:1 E5:2 C5:2 R:2')},
  luckyB:{b:.22,vol:.045,seq:bbSeq('C3:2 G3:2 C3:2 G3:2 F3:2 C4:2 F3:2 C4:2 C3:2 G3:2 F3:2 G3:2 C3:4 R:2')},
  stretch:{b:.34,vol:.055,seq:bbSeq('C4:2 C5:1 A4:1 G4:1 E4:1 G4:3 D4:3 C4:2 C5:1 A4:1 G4:1 E4:1 G4:6 R:3')},
  stretchB:{b:.34,vol:.04,seq:bbSeq('C3:3 G3:3 C3:3 G3:3 G2:3 D3:3 G2:3 D3:3 C3:3 G3:3 C3:3 G3:3 C3:3 G3:3 C3:3')},
  go:{b:.18,vol:.05,once:1,seq:bbSeq('G4:1 A4:1 B4:1 D5:2 B4:1 D5:3 R:1 D5:1 E5:1 G5:4')},
  walk:{b:.3,vol:.045,seq:bbSeq('E5:1 D5:1 C5:1 D5:1 E5:2 G5:2 E5:1 D5:1 C5:2 D5:2 E5:1 G5:1 A5:1 G5:1 E5:2 C5:2 D5:4 R:2')}};
function bbPlay(a,b){const T=BBS.trk;[a,b].forEach((k,i)=>{const m=k&&BBMUS[k],r=T[i];r.m=m||null;r.i=0;r.next=BBS.t+.05;});}
function bbMusic(t){for(let k=0;k<2;k++){const r=BBS.trk[k],m=r.m;if(!m)continue;let guard=0;while(t>=r.next&&guard++<8){const f=m.seq[r.i*2],d=m.seq[r.i*2+1]*m.b;if(f>0&&t-r.next<.4)bbOrgan(f,Math.max(.12,d*.92),m.vol,0);
      r.next+=d;if(++r.i>=m.seq.length/2){if(m.once){r.m=null;break;}r.i=0;}}}}

/* =====================================================================
   THE BALLPARK
   home plate at the origin, the field opens toward -z; left field is -x (the big green wall), right field +x
   ===================================================================== */
const BBWALL=[[-71,-62],[-25,-113],[-8,-120],[12,-123.5],[35,-124],[60,-102],[72,-82],[65.1,-65.1]];   /* outfield wall, left-field corner round to the right-field pole */
const BBWH=[11.3,5.2,5.2,5.2,2.2,1.7,1.7];                                                             /* wall heights: the Monster, centre field, the low right-field wall */
const BBLFP=[-66.73,-66.73],BBRFP=[65.1,-65.1];                                                        /* the foul poles */
/* the front edge of the main stands, from the Monster round behind home to right field. Kinds: m = far seats (painted crowd),
   p = near seats (real people), v = the ramp tunnel's mouth, a = our aisle stairs */
const BBQP=[[-71,-62],[-30,-15],[-20.5,4.5],[-14,18],[-4.8,18],[-1.4,18],[-.3,18],[14,18],[20.5,4.5],[30,-15],[66.5,-63],[74.5,-82],[62,-104]];
const BBQK='mmppvappmmmm';
const BBBLP=[[-24,-117],[-8,-123],[8,-127],[36,-129.5],[52,-121],[68,-108]],BBBLK='memmr';    /* the bleachers (e = the dark batter's eye, r = the patch with the red seat) */
function bbProfMain(){const P=[];for(let r=1;r<=BBBROWS;r++)P.push({k:'b',r,n0:(r-1)*BBBN,n1:r*BBBN,y:BBB0+(r-1)*BBBR});P.push({k:'w',n0:BBWN0,n1:BBWN1,y:BBWY});for(let g=1;g<=BBGROWS;g++)P.push({k:'g',g,n0:BBGN0+(g-1)*BBGD,n1:BBGN0+g*BBGD,y:bbGRowY(g)});return P;}
function bbProfBl(){const P=[];for(let r=1;r<=26;r++)P.push({k:'g',g:r+20,r,n0:(r-1)*.8,n1:r*.8,y:2.6+(r-1)*.42});return P;}
/* offset geometry of a polyline: outward normals and mitred corners */
function bbPoly(pts,cx,cz){const n=pts.length,N=[],M=[],S=[0];for(let i=0;i<n-1;i++){const a=pts[i],b=pts[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);let nx=dz/l,nz=-dx/l;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(nx*(cx-mx)+nz*(cz-mz)>0){nx=-nx;nz=-nz;}N.push([nx,nz,dx/l,dz/l]);S.push(S[i]+l);}
  for(let i=0;i<n;i++){const A=N[Math.max(0,i-1)],B=N[Math.min(n-2,i)];const sx=A[0]+B[0],sz=A[1]+B[1],d=1+A[0]*B[0]+A[1]*B[1];M.push([sx/d,sz/d]);}return {pts,N,M,S};}
function bbPAt(P,i,n){return [P.pts[i][0]+P.M[i][0]*n,P.pts[i][1]+P.M[i][1]*n];}
/* stands: treads, risers and seat rows along a polyline */
function bbStands(P,kinds,prof,Qp,Qm,seats,opt){const nseg=P.pts.length-1;
  for(let j=0;j<nseg;j++){const k=kinds[j],nn=P.N[j];
    prof.forEach((r,ri)=>{const prev=ri?prof[ri-1].y:0;if(k==='v'&&r.k==='g'&&r.g<=6)return;
      const mos=(k==='m'||((k==='p'||k==='v')&&r.k==='g'&&r.g>=9))&&r.k!=='w',Q=mos?Qm:Qp;
      const a0=bbPAt(P,j,r.n0),b0=bbPAt(P,j+1,r.n0),a1=bbPAt(P,j,r.n1),b1=bbPAt(P,j+1,r.n1);
      const u0=P.S[j]/6,u1=P.S[j+1]/6,v0=ri*.25,vm=ri*.25+.07,v1=ri*.25+.25;
      const tc=k==='e'?'#20352a':r.k==='w'?'#9a978f':k==='a'?'#a8a59c':k==='r'?'#7f8a80':'#8d8b86',rc=ri===0?(opt&&opt.front||'#2f5b40'):k==='e'?'#1a2c22':r.k==='w'?'#7c7a74':'#6f6d69';
      if(k==='a'&&r.k==='g'){const ah=r.y-.22,am0=bbPAt(P,j,r.n0+.45),bm0=bbPAt(P,j+1,r.n0+.45);
        bbQuadN(Qp,[a0[0],prev,a0[1]],[b0[0],prev,b0[1]],[b0[0],ah,b0[1]],[a0[0],ah,a0[1]],rc,null,-nn[0],0,-nn[1]);
        bbQuadN(Qp,[a0[0],ah,a0[1]],[b0[0],ah,b0[1]],[bm0[0],ah,bm0[1]],[am0[0],ah,am0[1]],tc,null,0,1,0);
        bbQuadN(Qp,[am0[0],ah,am0[1]],[bm0[0],ah,bm0[1]],[bm0[0],r.y,bm0[1]],[am0[0],r.y,am0[1]],rc,null,-nn[0],0,-nn[1]);
        bbQuadN(Qp,[am0[0],r.y,am0[1]],[bm0[0],r.y,bm0[1]],[b1[0],r.y,b1[1]],[a1[0],r.y,a1[1]],tc,null,0,1,0);
        return;}
      bbQuadN(Q,[a0[0],prev,a0[1]],[b0[0],prev,b0[1]],[b0[0],r.y,b0[1]],[a0[0],r.y,a0[1]],mos?null:rc,mos?[u0,v0,u1,v0,u1,vm,u0,vm]:null,-nn[0],0,-nn[1]);
      bbQuadN(Q,[a0[0],r.y,a0[1]],[b0[0],r.y,b0[1]],[b1[0],r.y,b1[1]],[a1[0],r.y,a1[1]],mos?null:tc,mos?[u0,vm,u1,vm,u1,v1,u0,v1]:null,0,1,0);
      /* seat slots (for real people and empty seats) */
      if(seats&&!mos&&(k==='p'||k==='v'||k==='r')&&r.k!=='w'){const L=P.S[j+1]-P.S[j],first=(j===6)?.3:.35;for(let i=0;;i++){const s=first+i*.55;if(s>L-.3)break;if(i%15===14)continue;
          const f=s/L,ax=bbL(P.pts[j][0],P.pts[j+1][0],f),az=bbL(P.pts[j][1],P.pts[j+1][1],f),n=r.n0+.42;seats.push({x:ax+nn[0]*n,y:r.y,z:az+nn[1]*n,yaw:Math.atan2(-nn[0],-nn[1]),row:r.k==='g'?r.g:-r.r,seat:i+1,seg:j,k});}}});
    /* back wall up to the roof (or the top of the bleachers) */
    const top=prof[prof.length-1],a=bbPAt(P,j,top.n1),b=bbPAt(P,j+1,top.n1),hy=opt&&opt.back||17.4;bbQuadN(Qp,[a[0],top.y,a[1]],[b[0],top.y,b[1]],[b[0],hy,b[1]],[a[0],hy,a[1]],'#5d5b57',null,-nn[0],0,-nn[1]);
    bbQuadN(Qp,[a[0],0,a[1]],[b[0],0,b[1]],[b[0],hy,b[1]],[a[0],hy,a[1]],'#6d4436',null,nn[0],0,nn[1]);}}
function bbQuadN(Q,a,b,c,d,col,uv,ex,ey,ez){const N=bbV9.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(bbV8.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]));if(N.x*ex+N.y*ey+N.z*ez<0){bbQuad(Q,a,d,c,b,col,uv?[uv[0],uv[1],uv[6],uv[7],uv[4],uv[5],uv[2],uv[3]]:null);}else bbQuad(Q,a,b,c,d,col,uv);}
/* a painted crowd for the far seats: rows of heads and shirts */
function bbCrowdTex(){return cvs(512,256,(c,w,h)=>{const r=bbRng(77),cols=['#d6262f','#d6262f','#f2f2f2','#d6262f','#2457b5','#3a3a44','#f2f2f2','#ffd23f','#8a8f9a','#b51f2a','#5a6b8a','#2e7d4f'],sk=['#f1c9a5','#e0ac85','#c68a5f','#8d5a3b','#f6d7bd'];
  c.fillStyle='#2f4a3a';c.fillRect(0,0,w,h);for(let band=0;band<4;band++){const y0=band*64;c.fillStyle='#55534f';c.fillRect(0,y0+50,w,14);for(let x=4;x<w;x+=9){if(r()<.1)continue;const cx=x+r()*3,cy=y0+18+r()*8;c.fillStyle=cols[(r()*cols.length)|0];c.beginPath();c.ellipse(cx,cy+18,5.2,12,0,0,7);c.fill();c.fillStyle=sk[(r()*sk.length)|0];c.beginPath();c.arc(cx,cy+2,3.4,0,7);c.fill();if(r()<.35){c.fillStyle=r()<.7?'#c81f2a':'#24427a';c.fillRect(cx-3.6,cy-2.6,7.2,2.6);}}}});}

/* the field, painted in world metres (two textures: a sharp one for the infield, a wide one for everything) */
function bbPaintField(c){c.lineJoin='round';c.lineCap='round';
  c.fillStyle='#3f8b34';c.fillRect(-200,-200,400,400);
  for(let z=-160;z<60;z+=5){if(((z/5)|0)%2===0){c.fillStyle='#4b9a3d';c.fillRect(-200,z,400,5);}}
  c.save();c.globalAlpha=.07;c.fillStyle='#ffffff';for(let k=-300;k<300;k+=10){c.beginPath();c.moveTo(k,-200);c.lineTo(k+5,-200);c.lineTo(k+405,200);c.lineTo(k+400,200);c.closePath();c.fill();}c.restore();
  /* outside the field: concrete */
  c.beginPath();c.rect(-300,-300,600,600);c.moveTo(BBWALL[0][0],BBWALL[0][1]);BBWALL.forEach(p=>c.lineTo(p[0],p[1]));for(let i=BBQP.length-4;i>=0;i--)c.lineTo(BBQP[i][0],BBQP[i][1]);c.closePath();c.fillStyle='#8f8d86';c.fill('evenodd');
  /* warning track */
  c.strokeStyle='#a9744d';c.lineWidth=9;c.beginPath();BBWALL.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
  c.lineWidth=5;c.beginPath();for(let i=0;i<=BBQP.length-4;i++){const p=BBQP[i];i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);}c.lineTo(BBRFP[0],BBRFP[1]);c.stroke();
  /* infield dirt: an arc 29 m round the mound, the base paths, home plate and the mound circles */
  const dirt='#b47a52';c.fillStyle=dirt;c.beginPath();c.moveTo(0,1.5);c.lineTo(28.6,-27.0);c.arc(0,-18.4,29,Math.atan2(-27.0+18.4,28.6),Math.atan2(-27.0+18.4,-28.6),true);c.closePath();c.fill();
  c.save();c.beginPath();c.moveTo(0,-1.27);c.lineTo(18.13,-19.4);c.lineTo(0,-37.53);c.lineTo(-18.13,-19.4);c.closePath();c.clip();c.fillStyle='#3f8b34';c.fillRect(-30,-45,60,50);for(let z=-160;z<60;z+=5){if(((z/5)|0)%2===0){c.fillStyle='#4b9a3d';c.fillRect(-30,z,60,5);}}c.restore();
  c.fillStyle=dirt;[[0,-.3,3.96],[0,-18.4,2.75],[19.4,-19.4,1.6],[-19.4,-19.4,1.6],[0,-38.8,2.0]].forEach(q=>{c.beginPath();c.arc(q[0],q[1],q[2],0,7);c.fill();});
  /* on-deck circles */
  [[-10.5,3.2],[10.5,3.2]].forEach(q=>{c.fillStyle='#b98a5e';c.beginPath();c.arc(q[0],q[1],.9,0,7);c.fill();c.strokeStyle='#f4f1e6';c.lineWidth=.07;c.stroke();});
  /* chalk */
  c.strokeStyle='#f6f4ec';c.lineWidth=.1;c.beginPath();c.moveTo(0,0);c.lineTo(BBLFP[0],BBLFP[1]);c.moveTo(0,0);c.lineTo(BBRFP[0],BBRFP[1]);c.stroke();
  c.lineWidth=.076;[-1,1].forEach(s=>c.strokeRect(s>0?.365:-1.585,-1.165,1.22,1.83));c.beginPath();c.moveTo(-.55,.67);c.lineTo(-.55,2.9);c.lineTo(.55,2.9);c.lineTo(.55,.67);c.stroke();
  c.beginPath();c.moveTo(9.7+.64,-9.7+.64);c.lineTo(19.4+.64,-19.4+.64);c.stroke();
  /* home plate */
  c.fillStyle='#f6f4ec';c.beginPath();c.moveTo(0,0);c.lineTo(.215,-.215);c.lineTo(.215,-.43);c.lineTo(-.215,-.43);c.lineTo(-.215,-.215);c.closePath();c.fill();}
function bbFieldTex(x0,z0,x1,z1,px){return cvs(px,px,(c,w,h)=>{const sx=w/(x1-x0),sz=h/(z1-z0);c.setTransform(sx,0,0,sz,-x0*sx,-z0*sz);bbPaintField(c);});}
function bbGround(x0,z0,x1,z1,tex,y,off){const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),new THREE.MeshLambertMaterial({map:tex,polygonOffset:!!off,polygonOffsetFactor:-off,polygonOffsetUnits:-off}));m.rotation.x=-Math.PI/2;m.position.set((x0+x1)/2,y,(z0+z1)/2);
  /* the canvas is drawn with z growing downward, and a plane laid flat has its top edge at -z: so they line up as is */return m;}

/* the Monster's face: green panels, a ladder, the home-run line; the scoreboard is a separate plane so it can change */
function bbMonsterTex(len,hgt){return cvs(2048,512,(c,w,h)=>{const X=m=>m/len*w,Y=m=>h-m/hgt*h;c.fillStyle='#2c5a3f';c.fillRect(0,0,w,h);
  for(let m=0;m<len;m+=1.6){c.fillStyle='rgba(0,0,0,.13)';c.fillRect(X(m),0,1.5,h);}for(let m=0;m<hgt;m+=1.2){c.fillStyle='rgba(255,255,255,.04)';c.fillRect(0,Y(m),w,1.5);}
  c.fillStyle='#e2c13a';c.fillRect(0,Y(hgt)+0,w,7);
  /* the ladder, high on the wall */
  const lx=X(14.5);c.fillStyle='#3d6e52';c.fillRect(lx-14,Y(hgt),4,Y(4.2)-Y(hgt));c.fillRect(lx+10,Y(hgt),4,Y(4.2)-Y(hgt));for(let m=4.4;m<hgt;m+=.45)c.fillRect(lx-14,Y(m),28,3);
  c.fillStyle='#f4f1e6';c.font='800 44px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('310',X(6.2),Y(9.6));c.fillText('379',X(len-4.5),Y(9.6));
  c.strokeStyle='#e2c13a';c.lineWidth=4;c.beginPath();c.moveTo(X(5.2),Y(hgt));c.lineTo(X(5.2),Y(0));c.stroke();});}
/* the scoreboard, redrawn only when a number changes */
function bbBoardDraw(S){const cv=BBS.sbC,c=cv.getContext('2d'),w=cv.width,h=cv.height;c.fillStyle='#244b36';c.fillRect(0,0,w,h);c.strokeStyle='#e9e4d0';c.lineWidth=3;c.strokeRect(4,4,w-8,h-8);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f4f1e6';c.font='800 34px Arial,sans-serif';for(let i=0;i<9;i++)c.fillText(String(i+1),282+i*56,40);['R','H','E'].forEach((s,i)=>c.fillText(s,808+i*62,40));
  const plate=(x,y,v,big)=>{c.fillStyle='#16241c';c.fillRect(x-24,y-34,48,68);if(v!=null&&v!==''){c.fillStyle=big?'#ffd23f':'#f4f1e6';c.font='800 52px Arial,sans-serif';c.fillText(String(v),x,y+3);}};
  [['GULLS',S.g,S.gr,S.gh,'#7fb0ff'],['BEACONS',S.b,S.br,S.bh,'#ff8a8a']].forEach((q,ri)=>{const y=118+ri*96;c.fillStyle='#16241c';c.fillRect(18,y-34,226,68);c.fillStyle=q[4];c.font='800 40px Arial,sans-serif';c.fillText(q[0],131,y+2);
    for(let i=0;i<9;i++)plate(282+i*56,y,q[1][i]);plate(808,y,q[2],1);plate(870,y,q[3]);plate(932,y,0);});
  c.font='800 26px Arial,sans-serif';c.fillStyle='#f4f1e6';const by=h-36;[['BALL',3,0],['STRIKE',2,S.k],['OUT',2,S.outs]].forEach((q,i)=>{const x0=120+i*300;c.fillText(q[0],x0,by);for(let j=0;j<q[1];j++){c.fillStyle=j<q[2]?(i===2?'#ff5a4a':'#ffd23f'):'#16241c';c.beginPath();c.arc(x0+76+j*40,by,14,0,7);c.fill();c.fillStyle='#f4f1e6';}});
  BBS.sbT.needsUpdate=true;}
/* the sky: a soft gradient with a few fair-weather clouds */
function bbSkyTex(){return cvs(1024,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3d7fd6');g.addColorStop(.42,'#8fc0f0');g.addColorStop(.5,'#d9ecfb');g.addColorStop(.52,'#cfe0ea');g.addColorStop(1,'#b8c8cf');c.fillStyle=g;c.fillRect(0,0,w,h);
  const r=bbRng(19);for(let i=0;i<26;i++){const x=r()*w,y=h*(.2+r()*.24),s=18+r()*40;c.fillStyle='rgba(255,255,255,'+(.55+r()*.35)+')';for(let k=0;k<6;k++){c.beginPath();c.ellipse(x+(k-2.5)*s*.55,y-Math.sin(k/5*3.14)*s*.35,s*.6,s*.32,0,0,7);c.fill();}}});}
function bbWinTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#ffffff';c.fillRect(0,0,w,h);const r=bbRng(5);for(let y=8;y<h;y+=16)for(let x=6;x<w;x+=16){c.fillStyle=r()<.25?'#c9d6e2':'#5b6b7c';c.fillRect(x,y,9,10);}});}

function bbBuildPark(S){const G=BBG,W=BBS.W,g=new THREE.Group();S.add(g);W.park=g;const L=[],H=[];
  /* ground: the wide field texture, the sharp infield on top, a concrete apron round everything */
  W.fieldTex=bbFieldTex(-96,-146,96,46,1024);const fo=bbGround(-96,-146,96,46,W.fieldTex,0,0);g.add(fo);
  W.infTex=bbFieldTex(-32,-50,32,14,2048);g.add(bbGround(-32,-50,32,14,W.infTex,.01,1));
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),new THREE.MeshLambertMaterial({color:C('#7f8079')}));m.rotation.x=-Math.PI/2;m.position.y=-.06;g.add(m);}
  /* the mound, bases, the rubber */
  {const pts=[];for(let i=0;i<=14;i++){const r=i/14*2.95;pts.push(new THREE.Vector2(r,bbGY(BBMND[0]+r,BBMND[1])+.012));}const lg=new THREE.LatheGeometry(pts.reverse(),20);bbPut(L,lg,'#b47a52',BBMND[0],0,BBMND[1]);}
  bbPut(L,G.box,'#f6f4ec',0,.27,-18.44,.61,.04,.15);
  [1,2,3].forEach(i=>bbPut(L,G.box,'#f6f4ec',BBBASE[i][0],.05,BBBASE[i][1],.38,.09,.38,0,Math.PI/4,0));
  /* chalk lines out past the infield, and up the poles */
  [[BBLFP,-1],[BBRFP,1]].forEach(q=>{const p=q[0],l=Math.hypot(p[0],p[1]),f=30/l,mx=(p[0]*(1+f))/2,mz=(p[1]*(1+f))/2;bbPut(L,G.box,'#f6f4ec',mx,.03,mz,.1,.02,l*(1-f),0,Math.atan2(p[0],p[1]),0);});
  bbPut(L,G.cyl,'#f2d02b',BBLFP[0]+.6,15,BBLFP[1]+.55,.16,30,.16);bbPut(L,G.box,'#f2d02b',BBLFP[0]+.9,24,BBLFP[1]+.85,.06,10,.9,0,Math.atan2(.742,.67),0);
  bbPut(L,G.cyl,'#f2d02b',BBRFP[0],7,BBRFP[1],.16,14,.16);bbPut(L,G.box,'#f2d02b',BBRFP[0]+.35,10,BBRFP[1]-.2,.05,6,.7,0,-.6,0);
  /* outfield walls: the Monster, centre, and the low right-field wall, each with a yellow home-run line on top */
  for(let i=0;i<BBWALL.length-1;i++){const a=BBWALL[i],b=BBWALL[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),h=BBWH[i],ang=Math.atan2(dx,dz),th=i===0?1.2:.5,nx=-dz/l,nz=dx/l,s=(nx*(0-a[0])+nz*(-50-a[1]))>0?1:-1,ox=-nx*s*th/2,oz=-nz*s*th/2;
    bbPut(L,G.box,i===0?'#2a553c':'#2b5a3f',(a[0]+b[0])/2+ox,h/2,(a[1]+b[1])/2+oz,th,h,l+(i===0?0:.4),0,ang,0);bbPut(L,G.box,'#e2c13a',(a[0]+b[0])/2+ox,h+.03,(a[1]+b[1])/2+oz,th+.02,.06,l+.4,0,ang,0);
    if(i>0)bbPut(L,G.box,'#21483a',(a[0]+b[0])/2+ox+nx*s*.02,Math.min(h,1.9)/2,(a[1]+b[1])/2+oz+nz*s*.02,th+.06,Math.min(h,1.9),l,0,ang,0);
    if(i===0){W.mon={a,b,l,ang,nx:nx*s,nz:nz*s};}}
  {const M=W.mon,mt=bbMonsterTex(M.l,11.3),pm=new THREE.Mesh(new THREE.PlaneGeometry(M.l,11.3),new THREE.MeshLambertMaterial({map:mt}));pm.position.set((M.a[0]+M.b[0])/2+M.nx*.01,5.65,(M.a[1]+M.b[1])/2+M.nz*.01);pm.rotation.y=Math.atan2(M.nx,M.nz);g.add(pm);
    /* the scoreboard: 20 m across, low in the middle of the wall */
    BBS.sbC=document.createElement('canvas');BBS.sbC.width=1024;BBS.sbC.height=340;BBS.sbT=new THREE.CanvasTexture(BBS.sbC);BBS.sbT.encoding=THREE.sRGBEncoding;BBS.sbT.anisotropy=ANISO;
    const f=.45,sx=bbL(M.a[0],M.b[0],f),sz=bbL(M.a[1],M.b[1],f),sb=new THREE.Mesh(new THREE.PlaneGeometry(20,6.6),new THREE.MeshLambertMaterial({map:BBS.sbT,emissive:C('#ffffff'),emissiveIntensity:.08,emissiveMap:BBS.sbT}));sb.position.set(sx+M.nx*.05,5.1,sz+M.nz*.05);sb.rotation.y=pm.rotation.y;g.add(sb);W.sbPos=[sx+M.nx*.05,5.1,sz+M.nz*.05];
    /* seats on top of the Monster, with a few fans */
    const r=bbRng(31);for(let k=0;k<3;k++){const d=1.2+k*1.1,y=11.3+k*.5;for(let s=.05;s<.95;s+=.024){const x=bbL(M.a[0],M.b[0],s)-M.nx*d,z=bbL(M.a[1],M.b[1],s)-M.nz*d;bbPut(L,G.box,'#6d6b66',x,y-.25,z,.6,.5,.9,0,M.ang,0);if(r()<.7){bbPut(L,G.box,['#d6262f','#f2f2f2','#2457b5','#d6262f','#3a3a44'][(r()*5)|0],x,y+.4,z,.4,.6,.28,0,M.ang,0);bbPut(L,G.sphL,['#f1c9a5','#c68a5f','#8d5a3b'][(r()*3)|0],x,y+.85,z,.13,.14,.13);}}}
    for(let s=0;s<1;s+=.02)bbPut(L,G.cyl,'#2a3a30',bbL(M.a[0],M.b[0],s)-M.nx*.3,12.0,bbL(M.a[1],M.b[1],s)-M.nz*.3,.03,1.4,.03);
    bbPut(L,G.box,'#2a3a30',(M.a[0]+M.b[0])/2-M.nx*.3,12.7,(M.a[1]+M.b[1])/2-M.nz*.3,.06,.06,M.l,0,M.ang,0);}
  /* the bullpens in right-centre: grass, two little mounds, benches */
  {const sh=new THREE.Shape([[35,-124],[60,-102],[68,-108],[36,-129.5]].map(p=>new THREE.Vector2(p[0],-p[1])));const sg=new THREE.ShapeGeometry(sh);sg.rotateX(-Math.PI/2);bbPut(L,sg,'#468f3a',0,.02,0);
    [[44,-118],[54,-109]].forEach(q=>{bbPut(L,G.sph,'#b47a52',q[0],0,q[1],1.6,.2,1.6);bbPut(L,G.box,'#3a4a40',q[0]+3.2,.3,q[1]-2.6,3,.6,.5,0,.85,0);});}
  /* the main stands, the bleachers and the roof */
  const Qp=bbQB(),Qm=bbQB(),seats=[];W.seats=seats;
  const P=bbPoly(BBQP,0,-45);W.P=P;bbStands(P,BBQK,bbProfMain(),Qp,Qm,seats);
  const PB=bbPoly(BBBLP,0,-60);W.PB=PB;const bseats=[];bbStands(PB,BBBLK,bbProfBl(),Qp,Qm,bseats,{front:'#2b5a3f',back:15});
  /* the red seat patch: real green seats, a few fans, and one red seat */
  {const r=bbRng(3);let red=null;bseats.forEach(s=>{if(s.k!=='r')return;const isRed=s.row===41&&s.seat===18;if(isRed){red=s;return;}const occ=r()<.22;
      bbPut(L,G.box,'#2f6b45',s.x,s.y+.45,s.z,.5,.5,.12,0,s.yaw,0);if(occ){bbPut(L,G.box,['#f2f2f2','#2457b5','#8a8f9a'][(r()*3)|0],s.x,s.y+.75,s.z,.4,.55,.28,0,s.yaw,0);bbPut(L,G.sphL,['#f1c9a5','#c68a5f'][(r()*2)|0],s.x,s.y+1.15,s.z,.13,.14,.13);}});
    if(red){const b=[];bbPut(b,G.box,'#ff2a2a',0,.45,0,.52,.52,.14);bbPut(b,G.box,'#ff2a2a',0,.24,.15,.48,.06,.4);W.redSeat=bbMesh(b,BBG.glow,g);W.redSeat.position.set(red.x,red.y,red.z);W.redSeat.rotation.y=red.yaw;W.redPos=[red.x,red.y+.5,red.z];}}
  {const rs=W.roofSeg=10;for(let j=0;j<rs;j++){const nn=P.N[j],a0=bbPAt(P,j,13.0),b0=bbPAt(P,j+1,13.0),a1=bbPAt(P,j,30.2),b1=bbPAt(P,j+1,30.2);
      bbQuadN(Qp,[a0[0],17.4,a0[1]],[b0[0],17.4,b0[1]],[b1[0],17.4,b1[1]],[a1[0],17.4,a1[1]],'#3f4440',null,0,-1,0);bbQuadN(Qp,[a0[0],18.0,a0[1]],[b0[0],18.0,b0[1]],[b1[0],18.0,b1[1]],[a1[0],18.0,a1[1]],'#82847f',null,0,1,0);
      bbQuadN(Qp,[a0[0],17.2,a0[1]],[b0[0],17.2,b0[1]],[b0[0],18.3,b0[1]],[a0[0],18.3,a0[1]],'#2c5a3f',null,-nn[0],0,-nn[1]);}
    [0,1,2,3,7,8,9,10].forEach(i=>{const p=bbPAt(P,i,13.7),y0=bbGRowY(2);bbPut(L,G.cyl,'#2c5a3f',p[0],(y0+17.4)/2,p[1],.16,17.4-y0,.16);});
    /* the press box behind home, and light towers on the roof */
    bbPut(L,G.box,'#d9d6cc',0,20.6,BBZ0+20.5,30,5.2,11);bbPut(L,G.box,'#3e5868',0,20.9,BBZ0+14.95,29.4,3.6,.1);for(let x=-14;x<=14;x+=1.4)bbPut(L,G.box,'#d9d6cc',x,20.9,BBZ0+14.9,.12,3.6,.14);
    const tw=[[bbPAt(P,1,29),0],[bbPAt(P,3,29),0],[bbPAt(P,7,29),0],[bbPAt(P,9,29),0],[bbPAt(P,10,29),0],[bbPAt(PB,1,21),15],[bbPAt(PB,4,21),15]];
    tw.forEach(q=>{const x=q[0][0],z=q[0][1],y0=q[1]?15:18,yaw=Math.atan2(0-x,-50-z);bbPut(L,G.box,'#9a9c98',x,(y0+36)/2,z,.7,36-y0,.7);bbPut(L,G.box,'#8a8c88',x,37.6,z,7.5,3.6,.6,-.25,yaw,0);
      for(let i=0;i<6;i++)for(let k=0;k<3;k++){const lx=(i-2.5)*1.15,ly=37.6+(k-1)*1.05;bbPut(H,G.box,'#f4f6ee',x+Math.cos(yaw)*lx+Math.sin(yaw)*.34,ly+.08,z-Math.sin(yaw)*lx+Math.cos(yaw)*.34,.8,.75,.08,-.25,yaw,0);}});}
  /* the ramp tunnel under the grandstand, opening onto the walkway behind home */
  {const z0=BBZ0+BBWN1,z1=z0+19.4,fl=z=>BBWY-(z-z0)*.15,cy=BBWY+3.0;
    bbQuadN(Qp,[-4.6,fl(z0),z0],[-1.6,fl(z0),z0],[-1.6,fl(z1),z1],[-4.6,fl(z1),z1],'#77746d',null,0,1,0);
    for(let g2=1;g2<=6;g2++){const za=bbGRowZ(g2),zb=za+BBGD,yt=bbGRowY(g2);[-4.7,-1.5].forEach(x=>bbPut(L,G.box,'#8a8780',x,(fl(zb)+yt)/2-.2,(za+zb)/2,.2,yt-fl(zb)+.4,BBGD));}
    const zc=bbGRowZ(7);[-4.7,-1.5].forEach(x=>bbPut(L,G.box,'#77746d',x,(fl(z1)+cy)/2,(zc+z1)/2,.2,cy-fl(z1)+.3,z1-zc));
    bbPut(L,G.box,'#5c5a55',-3.1,cy+.12,(zc+z1)/2,3.6,.25,z1-zc);bbPut(L,G.box,'#66645e',-3.1,(fl(z1)+cy)/2,z1,3.4,cy-fl(z1)+.3,.2);
    for(let z=zc+1.5;z<z1-.5;z+=3){bbPut(H,G.box,'#fff1c9',-3.1,cy-.02,z,1.4,.04,.3);}
    for(let i=0;i<2;i++){const x=i?-1.61:-4.59;bbQuadN(Qp,[x,fl(z0)+.9,z0],[x,fl(z1)+.9,z1],[x,fl(z1)+1.05,z1],[x,fl(z0)+1.05,z0],'#2c5a3f',null,i?-1:1,0,0);}
    /* an extra step from the walkway into our aisle, and the two seats that fold down for us */
    bbPut(L,G.box,'#a8a59c',BBAX,(BBWY+BBWY+.26)/2,BBZ0+BBGN0-.2,1.1,.26,.4);}
  g.add(bbQMesh(Qp,new THREE.MeshLambertMaterial({vertexColors:true})));
  W.crowdTex=bbCrowdTex();W.crowdTex.wrapS=W.crowdTex.wrapT=THREE.RepeatWrapping;g.add(bbQMesh(Qm,new THREE.MeshLambertMaterial({map:W.crowdTex})));
  bbBuildDugouts(L,g);
  /* the flag, over the bleachers */
  {const fp=bbPAt(PB,2,22);bbPut(L,G.cyl,'#e9e9e4',fp[0],14+10,fp[1],.12,20,.12);bbPut(L,G.sph,'#e2c13a',fp[0],34.1,fp[1],.25,.25,.25);
    const ft=cvs(256,136,(c,w,h)=>{for(let i=0;i<13;i++){c.fillStyle=i%2?'#ffffff':'#c8202f';c.fillRect(0,i*h/13,w,h/13+1);}c.fillStyle='#22306e';c.fillRect(0,0,w*.4,h*7/13);c.fillStyle='#fff';for(let r=0;r<5;r++)for(let k=0;k<6;k++){c.beginPath();c.arc(8+k*16+(r%2)*8,7+r*14,2.4,0,7);c.fill();}});
    const fg=new THREE.PlaneGeometry(7,3.7,14,6);fg.translate(3.5,0,0);W.flag=new THREE.Mesh(fg,new THREE.MeshLambertMaterial({map:ft,side:THREE.DoubleSide}));W.flag.position.set(fp[0]+.1,32.0,fp[1]);W.flag.rotation.y=-.35;g.add(W.flag);W.flagB=Float32Array.from(fg.attributes.position.array);W.flagPos=[fp[0]+3.5,32,fp[1]];}
  /* the city round about: Lansdowne Street behind the Monster, the towers of the Back Bay further off */
  {const B=[],r=bbRng(13),add=(x,z,w,d,h,c)=>bbPut(B,G.box,c,x,h/2,z,w,h,d,0,Math.atan2(x,z)*.1,0);
    for(let i=0;i<7;i++)add(-112+i*10+r()*3,-104-i*6.5-r()*4,9,14,9+r()*10,['#8a4a3a','#9b6a4a','#7a5a4a','#a87a5a'][i%4]);
    for(let i=0;i<14;i++){const a=-2.4+i*.17+r()*.05,d=280+r()*160;add(Math.sin(a)*d*.9+60,Math.cos(a)*d*.9-160,18+r()*16,18+r()*16,40+r()*130,['#9fb0bf','#c8c2b4','#7d8c9c','#b5a48f'][i%4]);}
    for(let i=0;i<16;i++){const a=i/16*6.28,d=205+r()*60;const x=Math.sin(a)*d,z=Math.cos(a)*d-40;if(z<-60&&x<0)continue;add(x,z,14+r()*10,14+r()*10,10+r()*22,['#8a4a3a','#a1958a','#7a6a5a','#9aa4ae'][i%4]);}
    const m=new THREE.Mesh(bbBake(B,true),new THREE.MeshLambertMaterial({vertexColors:true,map:bbWinTex()}));g.add(m);}
  W.lit=bbMesh(L,null,g);bbMesh(H,BBG.glow,g);
  bbBuildSeats(g);}

/* dugouts: sunken, with a roof at about knee height on the field side (Lucky the Lobster dances on the home one, on the first-base side) */
function bbBuildDugouts(L,g){const G=BBG,W=BBS.W;W.dug=[];[1,-1].forEach(sd=>{const dx=.438*sd,dz=-.899,nx=-.899*sd,nz=-.438,cx=23.1*sd,cz=-4.1,yaw=Math.atan2(dx,dz),put=(u,v,y,su,sv,sy,c)=>bbPut(L,G.box,c,cx+dx*u+nx*v,y,cz+dz*u+nz*v,sv,sy,su,0,yaw,0);
  put(0,0,.02,12,2.8,.04,'#5c5a55');put(0,-1.35,1.2,12.4,.2,2.4,'#2c5a3f');put(-6.1,0,1.2,.2,2.8,2.4,'#2c5a3f');put(6.1,0,1.2,.2,2.8,2.4,'#2c5a3f');
  put(0,.05,2.36,12.6,3.0,.18,'#2c5a3f');put(0,1.52,2.36,12.6,.12,.26,'#e9e4d0');put(.9,1.36,.35,10.2,.14,.7,'#2c5a3f');put(.9,1.36,1.05,10.2,.06,.06,'#d9d6cc');
  for(let u=-4.1;u<6.1;u+=2.5)put(u,1.36,.7,.06,.06,.7,'#d9d6cc');put(-.5,-.95,.45,11,.42,.08,'#7a5a3a');put(-.5,-1.15,.75,11,.06,.5,'#5a3a24');
  const gi=[cx-dx*5.1,cz-dz*5.1];W.dug.push({cx,cz,dx,dz,nx,nz,yaw,top:2.45,gin:gi,gout:[gi[0]+nx*2.2,gi[1]+nz*2.2]});});}

/* near seats: empty ones are drawn (folded up); every filled one is a person (three instanced meshes: body, head, hair or cap) */
function bbBuildSeats(g){const W=BBS.W,G=BBG,r=bbRng(42),empty=[],crowd=[];
  W.seats.forEach(s=>{if(s.k==='r')return;let occ=r()<(s.seg>=2&&s.seg<=7?.88:.8);
    const ours=s.seg===6&&s.row>0&&((s.row===3&&s.seat<=5)||(s.row===4&&s.seat<=6)||(s.row===5&&s.seat<=4)||((s.row===1||s.row===2)&&s.seat<=7)||(s.row===3&&s.seat===6));if(ours)occ=false;
    if(s.seg===6&&s.row===3&&(s.seat===3||s.seat===4||s.seat===5))return;
    (occ?crowd:empty).push(s);});
  /* empty seats, folded up */
  {const b=[];bbPut(b,G.box,'#2f6b45',0,.62,-.33,.48,.56,.07);bbPut(b,G.box,'#2f6b45',0,.6,-.25,.44,.4,.05);bbPut(b,G.box,'#2a2e2c',0,.2,-.3,.06,.4,.06);const sg=bbBake(b),m=new THREE.InstancedMesh(sg,BBG.lit,empty.length),dm=new THREE.Object3D();
    empty.forEach((s,i)=>{dm.position.set(s.x,s.y,s.z);dm.rotation.set(0,s.yaw,0);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);});m.frustumCulled=false;g.add(m);}
  /* our two seats fold down when we sit */
  W.pan=[BBKX,BBGX,BBDX].map(x=>{const pv=new THREE.Group();pv.position.set(x,bbGRowY(3)+.42,BBSZ+.22);const b=[];bbPut(b,G.box,'#2f6b45',0,.0,-.2,.44,.05,.4);bbPut(b,G.box,'#2f6b45',0,.2,.12,.48,.56,.07);bbPut(b,G.box,'#2a2e2c',0,-.22,.1,.06,.44,.06);bbMesh(b,null,pv);g.add(pv);return pv;});
  /* people */
  const n=crowd.length,dm=new THREE.Object3D(),col=new THREE.Color(),shirts=['#d6262f','#d6262f','#d6262f','#f2f2f2','#f2f2f2','#2457b5','#3a3a44','#ffd23f','#8a8f9a','#b51f2a','#5a6b8a','#2e7d4f','#e77d2a'],skins=['#f1c9a5','#e0ac85','#c68a5f','#8d5a3b','#f6d7bd'],hairs=['#2a1c14','#4a2f1b','#8a5a2b','#c9a24a','#9a9aa2','#1a1a1e'];
  const bb=[];bbPut(bb,flLathe('tb',[[.54,.3,.45],[.46,1,.85],[.1,1,1.05],[-.5,.9,1],[-.52,.2,.2]],6),'#ffffff',0,.8,-.02,.21,.6,.13);bbPut(bb,G.box,'#5a5f78',0,.5,.12,.38,.13,.3);bbPut(bb,G.box,'#5a5f78',0,0,.12,.34,.9,.14);
  const hb=new THREE.IcosahedronGeometry(.12,1);hb.translate(0,1.24,0);const capG=new THREE.IcosahedronGeometry(1,1);capG.scale(.128,.07,.135);capG.translate(0,1.31,-.01);
  const ab=[];bbPut(ab,flLimbC(4),'#ffffff',-.27,1.32,.02,.05,.55,.05,0,0,-.35);bbPut(ab,flLimbC(4),'#ffffff',.27,1.32,.02,.05,.55,.05,0,0,.35);
  const mk=()=>new THREE.MeshLambertMaterial({vertexColors:true}),ib=new THREE.InstancedMesh(bbBake(bb),mk(),n),ih=new THREE.InstancedMesh(hb,new THREE.MeshLambertMaterial(),n),ic=new THREE.InstancedMesh(capG,new THREE.MeshLambertMaterial(),n),na=Math.ceil(n/3),ia=new THREE.InstancedMesh(bbBake(ab),mk(),na);
  W.crowd={n,ib,ih,ic,ia,base:new Float32Array(n),ph:new Float32Array(n),fan:new Uint8Array(n),k:-1};
  crowd.forEach((s,i)=>{dm.position.set(s.x,s.y,s.z);dm.rotation.set(0,s.yaw+(r()-.5)*.3,0);dm.scale.setScalar(.92+r()*.16);dm.updateMatrix();[ib,ih,ic].forEach(m=>m.setMatrixAt(i,dm.matrix));if(i%3===0)ia.setMatrixAt(i/3,dm.matrix);
    W.crowd.base[i]=s.y;W.crowd.ph[i]=r()*6.28;const sc=shirts[(r()*shirts.length)|0];W.crowd.fan[i]=sc==='#2457b5'?1:0;
    ib.setColorAt(i,col.copy(C(sc)));const skn=C(skins[(r()*skins.length)|0]);ih.setColorAt(i,col.copy(skn));if(i%3===0)ia.setColorAt(i/3,col.copy(skn));
    const cap=r();ic.setColorAt(i,col.copy(C(cap<.38?'#c81f2a':cap<.46?'#24427a':hairs[(r()*hairs.length)|0])));});
  [ib,ih,ic,ia].forEach(m=>{m.frustumCulled=false;g.add(m);});ia.visible=false;}

/* =====================================================================
   THE STREET OUTSIDE: the old brick front of the ballpark, a hot-dog cart, a cap stand, the gate
   ===================================================================== */
function bbBuildStreet(S){const G=BBG,W=BBS.W,g=new THREE.Group();g.position.x=BBOX;S.add(g);W.street=g;const L=[],H=[];
  const ft=cvs(2048,512,(c,w,h)=>{const X=m=>(m+32)/64*w,Y=m=>h-m/16*h;c.fillStyle='#9b4430';c.fillRect(0,0,w,h);
    c.strokeStyle='rgba(60,20,12,.35)';c.lineWidth=1.2;for(let y=0;y<h;y+=7){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();for(let x=((y/7)%2)*7;x<w;x+=14){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+7);c.stroke();}}
    c.fillStyle='#8a8580';c.fillRect(0,Y(.8),w,Y(0)-Y(.8));c.fillStyle='#6e2c1f';c.fillRect(0,Y(15.2),w,Y(14.3)-Y(15.2));c.fillStyle='#b9b2a6';c.fillRect(0,Y(16),w,Y(15.2)-Y(16));
    /* tall arched windows upstairs */
    for(let m=-30;m<=30;m+=4){const x0=X(m-1.1),x1=X(m+1.1),y0=Y(12.6),y1=Y(8.4);c.fillStyle='#2c5a3f';c.beginPath();c.moveTo(x0-6,y1);c.lineTo(x0-6,y0);c.arc((x0+x1)/2,y0,(x1-x0)/2+6,Math.PI,0);c.lineTo(x1+6,y1);c.closePath();c.fill();
      const gr=c.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'#9fc4dc');gr.addColorStop(1,'#3d5866');c.fillStyle=gr;c.beginPath();c.moveTo(x0,y1);c.lineTo(x0,y0);c.arc((x0+x1)/2,y0,(x1-x0)/2,Math.PI,0);c.lineTo(x1,y1);c.closePath();c.fill();c.strokeStyle='#2c5a3f';c.lineWidth=4;c.beginPath();c.moveTo((x0+x1)/2,y0-30);c.lineTo((x0+x1)/2,y1);c.moveTo(x0,(y0+y1)/2);c.lineTo(x1,(y0+y1)/2);c.stroke();}
    /* green steel gates on the ground floor (closed), and the open gate we go in by */
    for(let m=-28;m<=28;m+=8){if(Math.abs(m+10)<3)continue;const x0=X(m-1.8),x1=X(m+1.8),y0=Y(4.6);c.fillStyle='#2c5a3f';c.fillRect(x0,y0,x1-x0,Y(0)-y0);c.fillStyle='#244b36';for(let x=x0+6;x<x1;x+=12)c.fillRect(x,y0,5,Y(0)-y0);c.fillStyle='#e2c13a';c.fillRect(x0,y0,x1-x0,5);}
    /* the name, over the gate */
    const gx0=X(-15.5),gx1=X(-4.5);c.fillStyle='#2c5a3f';c.fillRect(gx0,Y(7.2),gx1-gx0,Y(5.4)-Y(7.2));c.strokeStyle='#e2c13a';c.lineWidth=4;c.strokeRect(gx0+6,Y(7.2)+6,gx1-gx0-12,Y(5.4)-Y(7.2)-12);c.fillStyle='#f2d36a';c.font='800 50px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('FENWAY  PARK',(gx0+gx1)/2,(Y(7.2)+Y(5.4))/2+3);
    c.fillStyle='#f4f1e6';c.font='800 34px Arial,sans-serif';c.fillText('GATE C',X(-10),Y(5.0));
    [-24,4,22].forEach(m=>{c.fillStyle='#c8202f';c.fillRect(X(m-.9),Y(8.0),X(m+.9)-X(m-.9),Y(5.2)-Y(8.0));c.fillStyle='#fff';c.font='800 30px Arial,sans-serif';c.fillText('GO',X(m),Y(7.2));c.fillText('BEACONS',X(m),Y(6.4));c.beginPath();c.arc(X(m),Y(5.75),10,0,7);c.fill();});
    c.clearRect(X(-12.2),Y(4.4),X(-7.8)-X(-12.2),h-Y(4.4)+2);});
  const fm=new THREE.Mesh(new THREE.PlaneGeometry(64,16),new THREE.MeshLambertMaterial({map:ft,alphaTest:.5}));fm.position.set(0,8,0);g.add(fm);
  bbPut(L,G.box,'#24242a',-10,2.2,-2.5,4.6,4.4,.2);bbPut(L,G.box,'#1d1d22',-10,.01,-1.3,4.6,.02,2.6);bbPut(L,G.box,'#2a2a30',-12.3,2.2,-1.3,.1,4.4,2.6);bbPut(L,G.box,'#2a2a30',-7.7,2.2,-1.3,.1,4.4,2.6);bbPut(L,G.box,'#2a2a30',-10,4.45,-1.3,4.6,.1,2.6);
  bbPut(H,G.box,'#ffe6a8',-10,4.3,-2.3,3.2,.06,.3);
  /* the street: brick pavers, a curb, shops across the way */
  const pv=cvs(256,256,(c,w,h)=>{c.fillStyle='#7d4a3c';c.fillRect(0,0,w,h);const r=bbRng(4);for(let y=0;y<h;y+=16)for(let x=((y/16)%2)*16;x<w;x+=32){c.fillStyle=['#8a5444','#77443a','#91604c','#6f3f34'][(r()*4)|0];c.fillRect(x+1,y+1,30,14);}});pv.wrapS=pv.wrapT=THREE.RepeatWrapping;pv.repeat.set(20,7);
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(90,28),new THREE.MeshLambertMaterial({map:pv}));m.rotation.x=-Math.PI/2;m.position.set(0,0,14);g.add(m);}
  bbPut(L,G.box,'#9a978f',0,.08,23.6,90,.16,1.4);
  const st=cvs(2048,512,(c,w,h)=>{c.fillStyle='#b9a184';c.fillRect(0,0,w,h);const r=bbRng(8);for(let i=0;i<5;i++){const x0=i*w/5;c.fillStyle=['#8a4a3a','#a1958a','#7a5a4a','#a8784a','#6f6a72'][i];c.fillRect(x0,0,w/5-6,h);for(let y=30;y<h*.55;y+=70)for(let x=x0+24;x<x0+w/5-40;x+=72){c.fillStyle=r()<.3?'#e8d9a8':'#3d4a58';c.fillRect(x,y,44,48);}
      c.fillStyle=['#c8202f','#2c5a3f','#2457b5','#e2b53a','#c8202f'][i];c.fillRect(x0+20,h*.6,w/5-46,60);c.fillStyle='#fff';c.font='800 40px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(['CAPS & SHIRTS','PIZZA','ICE CREAM','PRETZELS','BASEBALL CARDS'][i],x0+w/10,h*.6+32);
      c.fillStyle='#3d4a58';c.fillRect(x0+30,h*.76,w/5-66,h*.24);c.fillStyle='rgba(255,230,170,.35)';c.fillRect(x0+40,h*.78,w/5-86,h*.2);}});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(90,16),new THREE.MeshLambertMaterial({map:st}));m.position.set(0,8,24.3);m.rotation.y=Math.PI;g.add(m);}
  [-22,-6,10,26].forEach(x=>{bbPut(L,G.cyl,'#244b36',x,2.4,16.2,.08,4.8,.08);bbPut(L,G.cyl,'#244b36',x,.2,16.2,.2,.4,.2);bbPut(H,G.sph,'#fff6d8',x,4.95,16.2,.22,.28,.22);bbPut(L,G.cone,'#244b36',x,5.3,16.2,.3,.3,.3);bbPut(L,G.box,'#c8202f',x+.45,3.6,16.2,.8,1.3,.03);bbPut(L,G.sphL,'#ffffff',x+.45,3.75,16.22,.16,.16,.02);});
  /* the hot-dog and peanut cart */
  {const x=8,z=1.6;bbPut(L,G.box,'#c9ccd0',x,.85,z,1.9,.75,.9);bbPut(L,G.box,'#c8202f',x,1.24,z,1.94,.06,.94);bbPut(L,G.box,'#c8202f',x,.5,z+.46,1.9,.12,.02);[-.6,.6].forEach(k=>bbPut(L,G.cyl,'#2a2a30',x+k,.28,z+.46,.26,.08,.26,Math.PI/2,0,0));
    bbPut(L,G.cyl,'#d9d6cc',x,1.9,z,.03,1.6,.03);bbPut(L,G.cone,'#c8202f',x,2.85,z,1.4,.5,1.4);bbPut(L,G.cone,'#ffffff',x,2.88,z,1.0,.42,1.0);bbPut(L,G.cone,'#c8202f',x,2.92,z,.55,.36,.55);
    bbPut(L,G.cyl,'#e0b060',x-.5,1.32,z+.1,.07,.1,.07);bbPut(L,G.box,'#d9a85a',x+.3,1.33,z+.1,.3,.12,.18);
    const sg=cvs(256,64,(c,w,h)=>{c.fillStyle='#fff7e0';c.fillRect(0,0,w,h);c.fillStyle='#c8202f';c.font='800 30px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('HOT DOGS · PEANUTS',w/2,h/2+2);}),sm=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.42),new THREE.MeshBasicMaterial({map:sg}));sm.position.set(x,.9,z+.46);g.add(sm);}
  /* the cap stand: a counter, an awning, red caps and foam fingers on the back board */
  {const x=-4,z=1.4;bbPut(L,G.box,'#2c5a3f',x,.55,z+.5,3.2,1.1,.6);bbPut(L,G.box,'#e9e4d0',x,1.12,z+.5,3.3,.06,.7);bbPut(L,G.box,'#7a5a3a',x,1.6,z-.9,3.2,3.2,.1);
    for(let i=0;i<7;i++)bbPut(L,G.box,i%2?'#ffffff':'#c8202f',x-1.5+i*.5,2.95,z+.3,.5,.06,1.6,.35,0,0);
    for(let i=0;i<5;i++){const cx=x-1.2+i*.6;bbPut(L,G.cap,i===2?'#2457b5':'#c8202f',cx,1.9,z-.8,.14,.13,.14,-1.2,0,0);bbPut(L,G.box,i===2?'#2457b5':'#c8202f',cx,1.82,z-.68,.2,.02,.14,-.4,0,0);}
    for(let i=0;i<4;i++){const cx=x-.9+i*.6;bbPut(L,G.box,'#ffd23f',cx,2.5,z-.82,.2,.24,.06);bbPut(L,G.box,'#ffd23f',cx+.02,2.74,z-.82,.06,.26,.06);}}
  /* the gate: a ticket scanner by the door */
  bbPut(L,G.box,'#3a3a44',-13.0,.55,.9,.4,1.1,.4);bbPut(H,G.box,'#7fff9a',-13.0,1.12,.9,.3,.03,.3);
  W.stL=bbMesh(L,null,g);bbMesh(H,BBG.glow,g);
  /* fans walking by in their own lanes (one direction per lane, so nobody walks through anybody) */
  W.fans=[];[['#c8202f','#c8202f',9.2,1],['#f2f2f2','#c8202f',10.3,-1],['#2457b5','#2457b5',11.4,1],['#c8202f','#1d2440',12.5,-1],['#3a3a44','#c8202f',13.6,1],['#c8202f','#c8202f',9.2,1],['#ffd23f','#c8202f',10.3,-1],['#c8202f','#f2f2f2',12.5,-1],['#2e7d4f','#c8202f',13.6,1],['#f2f2f2','#2457b5',11.4,1]].forEach((q,i)=>{
    const b=[],sk=['#f1c9a5','#c68a5f','#8d5a3b','#e0ac85'][i%4],kid=i===5||i===8;bbPut(b,bbTap(.86,.72),q[0],0,1.2,0,.22,.56,.17);bbPut(b,G.sph,q[0],0,1.47,0,.2,.1,.15);bbPut(b,G.cyl,'#3b4e74',-.08,.48,0,.07,.96,.07);bbPut(b,G.cyl,'#3b4e74',.08,.48,0,.07,.96,.07);bbPut(b,G.sph,'#2a2a30',-.08,.03,.05,.07,.04,.12);bbPut(b,G.sph,'#2a2a30',.08,.03,.05,.07,.04,.12);
    [-1,1].forEach(k=>bbPut(b,G.cyl,q[0],k*.24,1.2,0,.045,.5,.045,0,0,k*.12));bbPut(b,G.sph,sk,0,1.68,0,.13,.14,.13);bbPut(b,G.cap,q[1],0,1.71,0,.14,.13,.145,-.25,0,0);bbPut(b,G.cyl,q[1],0,1.72,.12,.1,.015,.08,-.1,0,0);
    [-1,1].forEach(k=>bbPut(b,G.sphL,'#2a1c14',k*.045,1.7,.12,.017,.02,.01));const m=bbMesh(b,null,g);m.scale.setScalar(kid?.62:1);W.fans.push({m,z:q[2],dir:q[3],ph:i*3.1+(i>4?15:0)});});
  /* the people who work here */
  W.vendor=bbFig({top:'#f4f1ea',leg:'#2a2a30',shoe:'#1d1d22',cap:'#ffffff',capB:'#ffffff',apron:'#c8202f',skin:'#c68a5f',smile:1});g.add(W.vendor.g);W.all.push(W.vendor);
  W.seller=bbFig({top:'#2457b5',leg:'#3a3a44',shoe:'#1d1d22',cap:'#c8202f',capB:'#c8202f',skin:'#f1c9a5',hair:'#8a5a2b',smile:1});g.add(W.seller.g);W.all.push(W.seller);
  W.usher=bbFig({top:'#2c5a3f',leg:'#2a2a30',shoe:'#1d1d22',cap:'#2c5a3f',capB:'#2c5a3f',skin:'#8d5a3b',smile:1,trim:'#e2c13a'});g.add(W.usher.g);W.all.push(W.usher);}

/* =====================================================================
   THE CAST: two teams, the umpire, Lucky the Lobster, a peanut seller, us
   ===================================================================== */
const BBSKIN=['#f1c9a5','#c68a5f','#8d5a3b','#e0ac85','#f6d7bd','#a8714a','#f1c9a5','#6f4a32','#e0ac85','#c68a5f','#f6d7bd'];
const BBTEAM={B:{top:'#f4f1ea',arm:'#c8202f',leg:'#f4f1ea',sock:'#c8202f',shoe:'#1d1d22',belt:'#c8202f',trim:'#c8202f',num:'#c8202f',cap:'#c8202f',mitt:'#8a5a2b'},
  G:{top:'#c4cfdf',arm:'#2457b5',leg:'#b9c3d1',sock:'#2457b5',shoe:'#1d1d22',belt:'#2457b5',trim:'#2457b5',num:'#2457b5',cap:'#2457b5',mitt:'#7a4a24'}};
/* fielding spots: pitcher, catcher, 1st, 2nd, short, 3rd, left, centre, right */
const BBPOS=[[0,-18.0],[0,1.05],[17.6,-24.2],[9.2,-35.8],[-9.2,-35.8],[-17.6,-24.2],[-31,-63],[0,-80],[32,-64]];
function bbBuildCast(S){const W=BBS.W,ps=new THREE.Group();S.add(ps);W.cast=ps;
  const add=o=>{const D=bbFig(o);ps.add(D.g);D.g.visible=false;W.all.push(D);return D;};
  W.team={};['B','G'].forEach((tk,ti)=>{const T=BBTEAM[tk],f=[];for(let i=0;i<9;i++){const o=Object.assign({sleeve:T.top,capB:T.cap,skin:BBSKIN[(i+ti*4)%BBSKIN.length],smile:1},T);if(i===1){o.gear=tk==='B'?'#2a2a30':'#1d2440';o.shin=o.gear;o.mask=o.gear;delete o.cap;o.mitt='#5a3a1c';}f.push(add(o));}
    const h=[0,1].map(i=>{const o=Object.assign({sleeve:T.top,skin:BBSKIN[(i*5+ti*3+2)%BBSKIN.length],smile:1,hand:T.arm},T);delete o.cap;delete o.mitt;o.helm=T.cap;return add(o);});W.team[tk]={f,h};});
  W.ump=add({top:'#1d2440',sleeve:'#1d2440',arm:'#1d2440',leg:'#6a6f7a',shoe:'#111111',cap:'#1d2440',capB:'#1d2440',skin:'#e0ac85',gear:'#1d2440',smile:1});
  W.lucky=add({lob:1,L:.78,T:.62,W:.3,R:.3,A:.6,lr:.09,ar:.06,top:'#f4f1ea',sleeve:'#f4f1ea',arm:'#e3402e',leg:'#e3402e',shoe:'#e3402e',trim:'#c8202f',num:'#c8202f',headSep:1});
  W.pvend=add({top:'#ffd23f',leg:'#2a2a30',shoe:'#1d1d22',cap:'#c8202f',capB:'#c8202f',apron:'#c8202f',skin:'#c68a5f',smile:1});
  W.kid=add({L:.4,T:.32,R:.15,A:.32,W:.15,lr:.055,ar:.04,top:'#ffd23f',skirt:'#4a6a9a',leg:'#ff8ac0',shoe:'#e9ecef',hair:'#6a3f1f',hs:'pig',bow:'#ff4f9a',smile:1,headSep:1});   /* our girl */
  W.grown=add({top:'#c8202f',leg:'#3b4e74',shoe:'#3a2a22',hair:'#6a3e1f',hs:'pony',smile:1,headSep:1});
  W.dad=add({top:'#1d2440',leg:'#8a7a5a',shoe:'#3a2a22',hair:'#3a2618',beard:'#3a2618',cap:'#c8202f',capB:'#c8202f',smile:1,headSep:1});   /* Dad (Mom is W.grown) */
  W.folk=[W.kid,W.grown,W.dad];W.kid.g.visible=W.grown.g.visible=W.dad.g.visible=true;
  const G=BBG,K=W.kid;
  /* the kid's red cap (on the head once given), the foam finger (right hand), and a glove (left hand) for catching */
  const capBag=(R)=>{const b=[];bbPut(b,G.cap,'#c8202f',0,R*.12,-R*.02,R*1.1,R*1.06,R*1.12,-.22,0,0);bbPut(b,G.cyl,'#c8202f',0,R*.2,R*.9,R*.8,.02,R*.64,-.12,0,0);bbPut(b,G.sphL,'#ffffff',0,R*1.15,-R*.15,R*.12,R*.08,R*.12);bbPut(b,G.box,'#ffffff',0,R*.55,R*.97,R*.3,R*.34,.01,-.5,0,0);return b;};
  W.kcap=bbMesh(capBag(K.R),null,K.head);W.kcap.visible=false;W.fcap=bbMesh(capBag(K.R),null,S);W.fcap.visible=false;
  const finBag=()=>{const b=[];bbPut(b,G.box,'#ffd23f',0,-.02,0,.13,.15,.07);bbPut(b,G.box,'#ffd23f',.02,-.2,0,.045,.22,.05);bbPut(b,G.box,'#ffd23f',-.07,-.06,0,.05,.09,.05,0,0,.6);bbPut(b,G.box,'#c8202f',0,-.02,.037,.08,.09,.005);return b;};
  W.kfin=bbMesh(finBag(),null,K.eM);W.kfin.position.set(0,-K.a2-.06,0);W.kfin.visible=false;W.ffin=bbMesh(finBag(),null,S);W.ffin.visible=false;
  {const b=[];bbPut(b,G.sph,'#8a5a2b',0,-.06,.03,.085,.1,.045);bbPut(b,G.sph,'#8a5a2b',.06,-.0,.035,.03,.06,.025,0,0,.5);bbPut(b,G.box,'#5a3a1c',0,-.06,.072,.09,.01,.01);W.kglove=bbMesh(b,null,K.eP);W.kglove.position.set(0,-K.a2,0);W.kglove.visible=false;}
  /* bat, ball (a little bigger than life so small eyes can follow it), its trail, the peanut bag */
  {const b=[];bbPut(b,bbTap(.032,.019,8),'#c99a5c',0,.33,0,1,.66,1);bbPut(b,bbTap(.03,.032,8),'#c99a5c',0,.75,0,1,.18,1);bbPut(b,G.sph,'#c99a5c',0,.84,0,.03,.012,.03);bbPut(b,G.cyl,'#1d1d22',0,-.06,0,.028,.03,.028);bbPut(b,G.cyl,'#2a2a30',0,.06,0,.021,.2,.021);W.bat=bbMesh(b,null,ps);W.bat.visible=false;}
  {const bt=cvs(128,64,(c,w,h)=>{c.fillStyle='#fbfaf5';c.fillRect(0,0,w,h);c.strokeStyle='#d8262e';c.lineWidth=2.5;c.setLineDash([3,3]);[0,1].forEach(k=>{c.beginPath();for(let x=0;x<=w;x+=2){const y=h/2+Math.sin(x/w*6.2832*2+k*3.14)*h*.3;x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();});});
    W.ball=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),new THREE.MeshLambertMaterial({map:bt,emissive:C('#ffffff'),emissiveIntensity:.25}));ps.add(W.ball);W.ball.visible=false;
    W.trail=new THREE.InstancedMesh(new THREE.SphereGeometry(.1,8,6),new THREE.MeshBasicMaterial({color:C('#ffffff'),transparent:true,opacity:.45,depthWrite:false}),6);W.trail.frustumCulled=false;ps.add(W.trail);W.trail.visible=false;}
  {const b=[];bbPut(b,G.box,'#c9955a',0,0,0,.16,.22,.09);bbPut(b,G.box,'#c8202f',0,.04,.047,.1,.07,.004);bbPut(b,G.box,'#b07e48',0,.12,0,.16,.03,.09,.25,0,0);W.bag=bbMesh(b,null,ps);W.bag.visible=false;}
  /* soft round shadows under everyone and under the ball */
  {const st=cvs(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(.6,'rgba(0,0,0,.2)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});
    const pg=new THREE.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);W.shad=new THREE.InstancedMesh(pg,new THREE.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),48);W.shad.frustumCulled=false;W.shad.renderOrder=2;ps.add(W.shad);}
  /* fireworks: one point cloud, five bursts */
  {const n=5*90,pos=new Float32Array(n*3),col=new Float32Array(n*3),dir=new Float32Array(n*3),r=bbRng(9);for(let i=0;i<n;i++){const u=r()*2-1,a=r()*6.2832,s=Math.sqrt(1-u*u),sp=.75+r()*.25;dir[i*3]=Math.cos(a)*s*sp;dir[i*3+1]=u*sp;dir[i*3+2]=Math.sin(a)*s*sp;}
    const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pos,3));gg.setAttribute('color',new THREE.BufferAttribute(col,3));gg.boundingSphere=new THREE.Sphere(new V3(-40,30,-90),80);
    const dot=cvs(32,32,c=>{const gr=c.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.8)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(0,0,32,32);});
    W.fw=new THREE.Points(gg,new THREE.PointsMaterial({map:dot,size:3.6,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));W.fw.userData.dir=dir;W.fw.visible=false;W.fw.frustumCulled=false;ps.add(W.fw);}}

/* ---------- build everything once ---------- */
function bbBuild(){if(BBS.built)return;BBS.built=true;bbGeo();const S=new THREE.Scene();S.background=C('#9cc8ef');const W=BBS.W={scene:S,all:[]};
  S.fog=new THREE.Fog(C('#cfe0ea'),260,1100);
  W.sky=new THREE.Mesh(new THREE.SphereGeometry(900,24,12),new THREE.MeshBasicMaterial({map:bbSkyTex(),side:THREE.BackSide,fog:false,depthWrite:false}));W.sky.renderOrder=-1;S.add(W.sky);
  W.hemi=new THREE.HemisphereLight(C('#dcecff'),C('#6f8a5a'),.75);S.add(W.hemi);W.sun=new THREE.DirectionalLight(C('#fff1d6'),1.05);W.sun.position.set(60,120,90);S.add(W.sun);
  bbBuildPark(S);bbBuildStreet(S);bbBuildCast(S);bbRoutes();bbHud();BBS.sbK='';}
function bbScene(){if(!BBS.built)bbBuild();return BBS.W.scene;}

/* ---------- HUD (made here, so index.html is untouched) ---------- */
function bbHud(){if($('bbHud'))return;const st=document.createElement('style');st.textContent=
  '#bbHud{position:fixed;inset:0;pointer-events:none;z-index:4}'+
  '#bbcap{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:6px 20px 6px 12px;border-radius:24px;background:rgba(255,255,255,.88);-webkit-backdrop-filter:blur(12px) saturate(1.4);backdrop-filter:blur(12px) saturate(1.4);border:1px solid rgba(255,255,255,.7);box-shadow:0 8px 22px rgba(0,0,0,.35);transition:opacity .5s;opacity:0;max-width:calc(100% - 250px);width:max-content;box-sizing:border-box;pointer-events:none}'+
  '#bbcap span{font-size:34px;line-height:1}#bbcap b{font-size:clamp(19px,3.4vw,30px);font-weight:800;color:#1d2440;line-height:1.08}'+
  '#bbcap .num{display:inline-flex;align-items:center;justify-content:center;width:1.2em;height:1.2em;border-radius:50%;background:#ffd23f;color:#1d2440;font-style:normal;font-weight:800;font-size:30px}'+
  '#bbact{right:16px;bottom:16px;width:96px;height:96px;background:#ffd23f;pointer-events:auto;border:0;padding:0;flex-direction:column;gap:0}#bbact i{font-style:normal;font-size:46px;line-height:1}#bbact u{text-decoration:none;font-size:15px;font-weight:800;color:#1d2440;line-height:1;margin-top:2px}'+
  '#bbskip{left:12px;bottom:12px;width:46px;height:46px;font-size:20px;opacity:.72;pointer-events:auto;border:0;padding:0}'+
  '#bbscore{position:fixed;top:17px;left:50%;transform:translateX(-50%);height:40px;padding:0 12px;border-radius:20px;background:rgba(20,30,26,.72);display:flex;align-items:center;gap:8px;color:#fff;font-weight:800;font-size:17px;box-shadow:0 3px 0 #0004;white-space:nowrap;transition:opacity .6s}'+
  '#bbscore .g{color:#9cc2ff}#bbscore .b{color:#ff9a9a}#bbscore .n{display:inline-block;min-width:1.3em;text-align:center;background:#16241c;border-radius:6px;padding:0 3px;color:#ffd23f}#bbscore .o{font-size:13px;letter-spacing:1px;opacity:.95}'+
  '@media (orientation:portrait){#bbcap{bottom:128px;max-width:calc(100% - 24px)}#bbscore{top:78px}}'+
  '@media (orientation:landscape) and (max-height:430px){#bbact{width:86px;height:86px}#bbact i{font-size:40px}#bbact u{font-size:13px}#bbcap{bottom:12px;max-width:calc(100% - 236px)}#bbcap b{font-size:21px}#bbcap span{font-size:28px}#bbcap .num{font-size:24px}}'+
  '@media (orientation:landscape) and (max-width:700px){#bbscore{font-size:13px;padding:0 8px;height:34px;top:20px;gap:5px}#bbscore .o{font-size:11px}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='bbHud';h.className='hide';
  h.innerHTML='<div id="bbscore" style="opacity:0"></div><div id="bbcap"></div><button class="big hide" id="bbact" aria-label="Tap"><i></i><u></u></button><button class="rb" id="bbskip" aria-label="Skip to the next part">⏭</button>';document.body.appendChild(h);
  $('bbact').onclick=()=>{audioInit();bbTap1();};$('bbskip').onclick=()=>{audioInit();bbSkip();};}
function bbCapNow(e,w,ms){const b=$('bbcap');if(!b||!BBS.on)return;b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;clearTimeout(BBS.capT);BBS.capT=setTimeout(()=>{b.style.opacity=0;},ms||3600);}
const bbCap=capQueue(bbCapNow,2300);
function bbCapOff(){bbCap.flush();clearTimeout(BBS.capT);const b=$('bbcap');if(b)b.style.opacity=0;}

/* =====================================================================
   THE STORY: [time, picture, caption, spoken line, action]
   ===================================================================== */
const BBT={TU:26.6,PB:95.6,SW1:132.9,SW2:167.8,SW3:215.0,WO:254.6,Z:266.0};
const BBSKIP=[26.6,38.4,54.6,86.8,95.6,112.4,131.2,147.6,169.6,189.0,209.6,224.6,254.6,266.0];
/* the plays. u0 = when the pitcher starts his wind-up; a play's own clock u = t - u0 */
const BBPL=[
  {id:'p1',u0:102.8,st:99.6,bt:'G',h:0,k:'fly',f:7,S:[-6,-78.4],H:4.6,walk:[88.0,99.0],hide:110.9},
  {id:'p2',u0:115.2,st:112.0,bt:'G',h:1,k:'ground',f:4,walk:[105.0,111.8],hide:122.2},
  {id:'p3',u0:124.0,st:122.2,bt:'G',h:0,k:'k',pop:122.2},
  {id:'p4',u0:140.6,st:139.8,bt:'B',h:0,k:'single',f:8,walk:[133.0,139.6]},
  {id:'p5',u0:151.4,st:150.6,bt:'B',h:1,k:'wall',f:6,walk:[143.6,150.4]},
  {id:'pf',u0:190.8,st:187.6,bt:'G',h:1,k:'foul',pop:167.8},
  {id:'hr',u0:228.6,st:225.4,bt:'B',h:0,k:'hr',pop:215.0}];
const BBPI={};BBPL.forEach(P=>BBPI[P.id]=P);
const BBCUE=[
  [.6,'🏟️','Fenway Park!','Here we are at Fenway Park. It is an old ballpark, made of red bricks.'],
  [4.4,'🌭','Hot dogs! Peanuts!','Hot dogs! Peanuts! Get your peanuts here!'],
  [8.0,'🤝','Hold hands, stay close','So many people! We hold hands, and stay close to Mom and Dad.'],
  [11.4,'🧢','Tap the cap to put it on','Look, a red baseball cap! Tap the cap to put it on.'],
  [16.9,'😀','A red cap for our team!','There! A red cap, for our team, the Beacons.','cap'],
  [19.8,'👆','A big foam finger','And a big foam finger, to cheer for our team!'],
  [24.6,'🎟️','Beep! In we go','Beep! Our tickets work. In we go!','beep'],
  [27.0,'⬆️','Up the ramp','Now we walk up the ramp. Up, up. Slow walking feet.'],
  [30.6,'💚','Wow! So green!','Wow! Look! The grass is so green!'],
  [34.8,'🟫','Green grass, brown dirt','Green grass, and brown dirt. What a big field!'],
  [38.4,'🔎','Find row 3, seat 4','Let us find our seats. Row three, seat four.'],
  [41.6,'','','Count the rows with me. One. Two. Three.'],
  [42.0,'<i class="num">1</i>','Row 1','','now'],[43.2,'<i class="num">2</i>','Row 2','','now'],[44.4,'<i class="num">3</i>','Row 3. Our row!','','now'],
  [45.8,'','','Now count the seats. One. Two. Three. Four.'],
  [46.2,'<i class="num">1</i>','Seat 1','','now'],[47.1,'<i class="num">2</i>','Seat 2','','now'],[48.0,'<i class="num">3</i>','Seat 3','','now'],[48.9,'<i class="num">4</i>','Seat 4. We found it!','','now'],
  [50.4,'💺','Sit in your seat','Here are our seats. We sit in our seat, right between Mom and Dad.'],
  [54.6,'🟩','The Green Monster','Look at that giant green wall. It is called the Green Monster. Do not worry, it is not a real monster. It is a wall!'],
  [60.8,'🔢','The scoreboard','That is the scoreboard. It shows numbers. Zero, and zero. Nobody has a run yet.'],
  [66.2,'💎','The bases make a diamond','Look from up high. The four bases make a diamond shape.'],
  [71.2,'⬜','Each base is a square','Each base is a square.'],
  [73.8,'⚾','The ball is round','And the baseball is round, like a circle. Up it goes, and down it comes.'],
  [76.4,'⬅️','Left field','This side is left field.'],
  [79.6,'➡️','Right field','And that side is right field.'],
  [82.4,'🔴','One red seat!','Way out there is one red seat. All the other seats are green.'],
  [86.8,'🧍','Everybody stands up','Now everybody stands up. We stand still and quiet, and look at the flag.','stand'],
  [93.4,'🪑','Now we sit','Thank you. Now we sit back down.'],
  [95.6,'🧢','Play ball!','Play ball! The Gulls bat first. They wear blue.','go'],
  [98.6,'⚾','Tap the ball to throw!','Our pitcher is ready. Tap the ball to throw!'],
  [103.4,'💨','A fast pitch!','Whoosh! A fast pitch!'],
  [104.8,'⬆️','Up, up, up!','Up, up, up!'],
  [107.0,'⬇️','Down, down, down','Down, down, down.'],
  [109.2,'🧤','Caught it! 1 out','Caught it! That is one out.','cheer'],
  [112.4,'⚾','Tap the ball to throw!','Tap the ball to throw again!'],
  [117.0,'🟤','A ground ball!','A ground ball! Roll, roll, roll.'],
  [119.6,'☝️','Out! 2 outs','Throw to first. Out! That is two outs.','cheer'],
  [123.0,'💨','Here comes the pitch','Here comes the pitch. It is so fast!'],
  [125.4,'💫','Strike three!','Swing, and a miss! Strike three!','cheer'],
  [128.2,'⚾','Three outs!','Three outs. One, two, three.'],
  [128.6,'<i class="num">1</i>','Out 1','','now'],[129.4,'<i class="num">2</i>','Out 2','','now'],[130.2,'<i class="num">3</i>','Out 3!','','now'],
  [131.4,'🔴','Go Beacons!','Now our team bats. Go Beacons! Tap the hands to clap.','go'],
  [136.6,'🏏','Tap the bat to swing!','Our batter is ready. Tap the bat to swing!'],
  [142.4,'💥','Crack! A hit!','Crack! A hit!','cheer'],
  [143.6,'🏃','Run to first base!','Run to first base! Run, run!'],
  ['@p4a','<i class="num">1</i>','Safe on first base!','One! Safe on first base.'],
  [147.6,'🏏','Tap the bat to swing!','Tap the bat to swing again!'],
  [153.2,'💥','To the Green Monster!','Crack! It is going to the Green Monster!','cheer'],
  ['@p5b','<i class="num">2</i>','Second base','Two!'],
  ['@p5r','🏃','Run, run, run!','Run, run, run!'],
  ['@p5c','<i class="num">3</i>','Third base','Three!'],
  ['@p5h','🏠','Home! A run!','Home! A run for the Beacons!','cheer'],
  ['@p5s','🔢','Beacons 1, Gulls 0','Look at the scoreboard. The Beacons have one. The Gulls have zero.'],
  [169.6,'🦞','Lucky the Lobster!','Here comes Lucky the Lobster! Lucky is dancing. Tap the hands to wave.','m:lucky:luckyB'],
  [174.0,'🙌','Hands up high!','Wave your hands up high!'],
  [177.6,'👇','And down low','And down low!'],
  [181.6,'','','','m:'],
  [181.8,'🥜','Peanuts! Catch!','Peanuts! Here they come. Catch!'],
  [185.0,'😋','Crunch, crunch','Crunch, crunch. We share our snack.'],
  [189.0,'🧤','Glove ready!','Get your glove ready. Sometimes a ball comes to us!'],
  [192.6,'😮','A foul ball!','A foul ball! It is coming to us! Hold up your glove!'],
  [195.2,'🌟','You caught it!','You caught it! What a great catch!','cheer'],
  [199.8,'🔢','The numbers change','The numbers on the scoreboard change. Look! The Gulls got one run.'],
  [204.6,'👏','Clap for both teams','Now it is one to one. Good job, Gulls! We clap for both teams.'],
  [209.6,'🙆','Seventh-inning stretch!','Seventh inning stretch! Everybody stand up.','m:stretch:stretchB'],
  [213.4,'🙌','Arms up high!','Arms up high! Reach for the sky!'],
  [217.2,'👇','Touch your toes','Now touch your toes. Down low!'],
  [220.8,'🪑','Wiggle, and sit down','Wiggle, wiggle! Now sit back down.'],
  [222.6,'','','','m:'],
  [224.6,'🏏','Tap the bat to swing!','Last inning! Our batter is ready. Tap the bat to swing!'],
  [230.4,'💥','Crack! Up, up, up!','Crack! Up, up, up!','cheer'],
  [233.4,'🎆','A HOME RUN!','Over the Green Monster! A home run!','hr'],
  ['@hr1','<i class="num">1</i>','First base','One!'],
  ['@hr2','<i class="num">2</i>','Second base','Two!'],
  ['@hr3','<i class="num">3</i>','Third base','Three!'],
  ['@hrh','🏆','Home! The Beacons win!','Home! The Beacons win!','win'],
  ['@hrw','🙌','High fives! Good game!','Two to one! High fives! Good game, everybody!'],
  [254.6,'🤝','Hold hands, time to go','Time to go home. Hold hands with Mom and Dad.','m:walk'],
  [261.0,'👋','Bye bye, Fenway Park!','Bye bye, Fenway Park!']];
/* the big button: [from, until, emoji, word, kind]. 'go' jumps the story to the moment it asks for; 'free' can be tapped again and again */
const BBBTN=[[11.4,16.0,'🧢','Cap!','go'],[98.6,102.8,'⚾','Throw!','go'],[112.4,115.2,'⚾','Throw!','go'],[131.4,136.4,'👏','Clap!','free'],[136.6,140.6,'🏏','Swing!','go'],
  [147.6,151.4,'🏏','Swing!','go'],['@p5h',0,'👏','Clap!','free'],[169.6,181.4,'🙌','Wave!','free'],[192.2,195.0,'🧤','Catch!','free'],[204.6,209.4,'👏','Clap!','free'],[209.6,221.0,'🙌','Stretch!','free'],
  [224.6,228.6,'🏏','Swing!','go'],['@hrh',254.4,'👏','Clap!','free']];

/* ---------- the base path (one route all the way round, then off toward the home dugout) ---------- */
function bbRoutes(){const W=BBS.W;W.bp=bbRoute([[-.75,-.45],[19.6,-19.25],[0,-38.8],[-19.4,-19.4],[0,0],[1.25,.75]],1.1);
  W.bs=[0,bbRNear(W.bp,19.4,-19.4),bbRNear(W.bp,0,-38.8),bbRNear(W.bp,-19.4,-19.4),bbRNear(W.bp,0,0),W.bp.L];
  /* the base-running plans, worked out from the bases: start u, start s, end s, run time */
  const per=3.4,v=27.4/per,run=(a,s0,s1,acc)=>{const D=s1-s0,T=D/v+acc;return {a,s0,s1,T,acc,D};};
  W.run={p4:run(1.9,0,W.bs[1],1.0),p5r:run(1.7,W.bs[1],W.bp.L,1.0),p5b:run(1.9,0,W.bs[2],1.0),hr:run(3.6,0,W.bp.L,1.0),p1:run(1.9,0,13,1.2),p2:run(1.9,0,W.bs[1]+4.5,1.0)};
  W.p2run=bbRoute([[-.75,-.45],[19.6,-19.25],[24.5,-24.2]],0);W.run.p2=run(1.9,0,W.p2run.L,1.0);
  const at=(P,R,s)=>P.u0+R.a+bbTrapAt(s-R.s0,R.T,R.D,R.acc);
  const P4=BBPI.p4,P5=BBPI.p5,HR=BBPI.hr,R=W.run;
  const T={'@p4a':at(P4,R.p4,W.bs[1]-.05),'@p5b':at(P5,R.p5r,W.bs[2]),'@p5c':at(P5,R.p5r,W.bs[3]),'@p5h':at(P5,R.p5r,W.bs[4]),'@hr1':at(HR,R.hr,W.bs[1]),'@hr2':at(HR,R.hr,W.bs[2]),'@hr3':at(HR,R.hr,W.bs[3]),'@hrh':at(HR,R.hr,W.bs[4])};
  T['@p5r']=(T['@p5b']+T['@p5c'])/2;T['@p5s']=T['@p5h']+2.4;T['@hrw']=T['@hrh']+2.6;W.T=T;
  BBCUE.forEach(q=>{if(typeof q[0]==='string')q[0]=T[q[0]];});BBCUE.sort((a,b)=>a[0]-b[0]);
  BBBTN.forEach(q=>{if(typeof q[0]==='string'){q[0]=T[q[0]];if(!q[1])q[1]=q[0]+5;}});
  BBSH.forEach(q=>{if(typeof q[0]==='string'){const m=q[0].match(/^(@\w+)([-+][\d.]+)?$/);q[0]=T[m[1]]+(m[2]?+m[2]:0);}});BBSH.sort((a,b)=>a[0]-b[0]);
  /* the street walk, and the way in */
  W.sR1=bbRoute([[16,4.6],[-4,4.6]],0);W.sR2=bbRoute([[-4,4.6],[-10,4.6],[-10,-3]],1.7);
  /* in the ballpark: up the ramp, along the walkway, up our aisle, along row 3 (and the reverse to go home) */
  const zr=BBZ0+BBGN0+2*BBGD+.22;W.rowZ=zr;
  W.kR=bbRoute([[-2.715,42.5],[-2.715,29.6],[BBAX,29.6],[BBAX,zr],[BBKX,zr]],.55);W.dR=bbRoute([[-2.715,42.5],[-2.715,29.6],[BBAX,29.6],[BBAX,zr],[BBKX,zr],[BBDX,zr]],.55);
  W.doR=bbRoute([[BBDX,zr],[BBKX,zr],[BBAX,zr],[BBAX,29.6],[-2.715,29.6],[-2.715,40]],.45);
  W.kRs=[bbRNear(W.kR,-2.715,29.6)-0.1];
  W.oR=bbRoute([[BBKX,zr],[BBAX,zr],[BBAX,29.6],[-2.715,29.6],[-2.715,38]],.55);
  W.vR=bbRoute([[-3.1,35],[-3.1,29.4],[BBGX,29.4]],.8);W.vR2=bbRoute([[BBGX,29.4],[-3.1,29.4],[-3.1,36]],.8);
  bbFolkKeys();bbPre();}
/* a smooth time->distance map through keyframes [t, s, stop]: Hermite curves, with zero speed where stop is set */
function bbKeyS(K,t){if(!K.m){const n=K.length,m=new Float32Array(n);for(let i=0;i<n;i++){if(K[i][2]||i===0||i===n-1){m[i]=0;continue;}const a=K[i-1],b=K[i+1],d0=(K[i][1]-a[1])/(K[i][0]-a[0]),d1=(b[1]-K[i][1])/(b[0]-K[i][0]);m[i]=d0*d1<=0?0:2/(1/d0+1/d1);}K.m=m;}
  if(t<=K[0][0])return K[0][1];const n=K.length;if(t>=K[n-1][0])return K[n-1][1];let i=1;while(t>=K[i][0])i++;const a=K[i-1],b=K[i],h=b[0]-a[0],f=(t-a[0])/h,f2=f*f,f3=f2*f;
  return (2*f3-3*f2+1)*a[1]+(f3-2*f2+f)*h*K.m[i-1]+(-2*f3+3*f2)*b[1]+(f3-f2)*h*K.m[i];}
function bbKeyV(K,t){const d=.02;return (bbKeyS(K,t+d)-bbKeyS(K,t-d))/(2*d);}
/* pose keyframes [u, a, b, c]: Catmull-Rom through the keys, so a motion flows through them instead of stopping at each */
function bbKC(K,u,i){const n=K.length;if(u<=K[0][0])return K[0][i];if(u>=K[n-1][0])return K[n-1][i];let j=1;while(u>=K[j][0])j++;const a=K[j-1],b=K[j],h=b[0]-a[0],f=(u-a[0])/h,f2=f*f,f3=f2*f,
    m0=j>1?(b[i]-K[j-2][i])/(b[0]-K[j-2][0]):0,m1=j<n-1?(K[j+1][i]-a[i])/(K[j+1][0]-a[0]):0;
  return (2*f3-3*f2+1)*a[i]+(f3-2*f2+f)*h*m0+(-2*f3+3*f2)*b[i]+(f3-f2)*h*m1;}

/* the scoreboard at time t (as numbers on plates), and a short key that changes when it does */
const BBBD={g:[],b:[],gr:0,br:0,gh:0,bh:0,outs:0,k:0};
function bbBoardAt(t){const S=BBBD,T=BBS.W.T,P=BBPI;S.g.length=9;S.b.length=9;for(let i=0;i<9;i++){S.g[i]=null;S.b[i]=null;}
  const o1=P.p1.u0+1.6+P.p1.H,o2=P.p2.u0+4.3,o3=P.p3.u0+1.65;S.outs=t<BBT.SW1?(t>=o3?3:t>=o2?2:t>=o1?1:0):0;S.k=(t>=P.p3.pop&&t<o3)?2:0;
  if(t>=o3)S.g[0]=0;if(t>=T['@p5h'])S.b[0]=1;else if(t>=BBT.SW1)S.b[0]=0;
  const fill=[[200.0,'g',1,0],[200.4,'b',1,0],[200.8,'g',2,0],[201.2,'b',2,0],[201.6,'g',3,0],[202.0,'b',3,0],[202.4,'g',4,0],[202.8,'b',4,0],[203.4,'g',5,1],[BBT.SW3,'b',5,0],[BBT.SW3,'g',6,0],[BBT.SW3,'b',6,0],[BBT.SW3,'g',7,0],[BBT.SW3,'b',7,0],[BBT.SW3,'g',8,0]];
  fill.forEach(q=>{if(t>=q[0])S[q[1]][q[2]]=q[3];});if(t>=T['@hrh'])S.b[8]=1;
  S.gr=0;S.br=0;for(let i=0;i<9;i++){S.gr+=S.g[i]||0;S.br+=S.b[i]||0;}
  S.gh=(t>=203.4?4:t>=o3?0:0);S.bh=(t>=P.p4.u0+1.6?1:0)+(t>=P.p5.u0+1.6?1:0)+(t>=203.4?2:0)+(t>=P.hr.u0+1.6?1:0);
  return S;}

/* ---------- cues ---------- */
function bbFire(q){const a=q[4]||'';if(q[2]){if(a==='now'){bbCap.flush();bbCapNow(q[1],q[2],2400);}else bbCap(q[1],q[2],3700);}if(q[3])say(q[3]);
  if(a==='beep')bbBeep();if(a==='cap')snd.chime();if(a==='go')bbPlay('go');if(a==='win'){snd.fanfare();}
  if(a.slice(0,2)==='m:'){const p=a.split(':');bbPlay(p[1],p[2]);}}
/* ---------- taps ---------- */
function bbBtnFor(t){for(let i=0;i<BBBTN.length;i++){const b=BBBTN[i];if(t>=b[0]&&t<b[1])return b;}return null;}
function bbTap1(){if(!BBS.on||BBS.fin)return;const t=BBS.t,b=bbBtnFor(t);if(!b)return;BBS.bonus++;
  if(b[4]==='go'){/* jump the story to the moment the button asks for; cues in between are skipped quietly */BBS.t=b[1];while(BBS.ci<BBCUE.length&&BBCUE[BBS.ci][0]<b[1])BBS.ci++;bbCapOff();try{speechSynthesis.cancel();}catch(e){}
    if(b[2]==='🧢')snd.ding();else bbTone(660,.12,'triangle',.08);}
  else if(b[2]==='👏'){BBS.clapT=t;BBS.claps++;for(let i=0;i<5;i++)bbClapSnd(.3-i*.03,i*.085+Math.random()*.02);}
  else if(b[2]==='🙌'){BBS.waveT=t;bbTone(784,.16,'sine',.1);bbTone(1046,.22,'sine',.08,.12);}
  else if(b[2]==='🧤'){BBS.gloveT=Math.min(BBS.gloveT,t);bbTone(523,.12,'triangle',.08);}}
function bbSkip(){if(!BBS.on||BBS.fin)return;let n=BBT.Z;for(let i=0;i<BBSKIP.length;i++)if(BBSKIP[i]>BBS.t+.3){n=BBSKIP[i];break;}BBS.t=n;BBS.cutAt=n;BBS.snap=true;BBS.ci=0;while(BBS.ci<BBCUE.length&&BBCUE[BBS.ci][0]<n)BBS.ci++;bbCapOff();bbPlay();try{speechSynthesis.cancel();}catch(e){}
  let m=null;for(let i=0;i<BBS.ci;i++){const a=BBCUE[i][4]||'';if(a.slice(0,2)==='m:')m=a;}if(m){const p=m.split(':');if(p[1]&&p[1]!=='go')bbPlay(p[1],p[2]);}if(typeof camDip==='function')camDip();}
/* ---------- enter / leave ---------- */
function bbEnter(){bbBuild();BBS.on=true;BBS.id++;BBS.t=0;BBS.ci=0;BBS.sec=-1;BBS.fin=false;BBS.btn='?';BBS.clapT=-99;BBS.waveT=-99;BBS.gloveT=1e9;BBS.claps=0;BBS.bonus=0;BBS.hudK='?';BBS.sbK='';BBS.cutAt=-1;BBS.snap=true;BBS.clapAcc=0;BBS.lastCrack=-1;BBS.hits={};BBS.sh=-1;BBS.lt0=0;bbPlay();bbCapOff();
  $('bbHud').classList.remove('hide');const cb=$('camb');BBS.camb=cb.classList.contains('hide');cb.classList.add('hide');
  cam.near=.2;cam.far=1500;cam.up.set(0,1,0);cam.updateProjectionMatrix();if(AC){if(BBS.bus)BBS.bus.gain.value=1;bbBedOn();}bbUpd(0);}
function bbLeave(){BBS.on=false;BBS.id++;bbCapOff();bbPlay();const h=$('bbHud');if(h)h.classList.add('hide');const cb=$('camb');if(cb&&!BBS.camb)cb.classList.remove('hide');
  if(BBS.bed){try{BBS.bed.n.stop();}catch(e){}BBS.bed=null;}if(BBS.bus){try{BBS.bus.gain.value=0;BBS.bus.disconnect();}catch(e){}BBS.bus=null;}cam.far=14000;cam.updateProjectionMatrix();}

/* =====================================================================
   THE GAME: poses for the players, and where the ball is (all pure functions of the story clock)
   ===================================================================== */
/* walking and running in one gait: speed sets how long the stride is, how high the knees come and how the arms pump */
function bbGait(D,dist,spd){if(spd<.03)return;const k=clamp((spd-1.7)/3.2,0,1),cyc=bbL(1.25,2.8,k),a=Math.min(1,spd/1.1)*bbL(.42,.8,k),ph=dist/cyc*6.2832,s=Math.sin(ph),c=Math.cos(ph);
  D.lP.rotation.x=-s*a;D.lM.rotation.x=s*a;D.kP.rotation.x=Math.max(0,-c)*a*1.1+k*(.25+Math.max(0,-c)*.55);D.kM.rotation.x=Math.max(0,c)*a*1.1+k*(.25+Math.max(0,c)*.55);
  D.torso.rotation.x+=.2*k;const sw=Math.min(1,spd)*bbL(.25,.85,k);D.aP.rotation.x=s*sw;D.aM.rotation.x=-s*sw;D.eP.rotation.x=-.15-1.3*k;D.eM.rotation.x=-.15-1.3*k;bbFeet(D);D.g.position.y+=Math.abs(s)*.05*k;}
/* move a body along a route by distance; it faces the way it goes */
function bbAlong(D,R,s,spd,dy){bbRAt(R,s,bbRo);const g=D.g;g.visible=true;g.position.set(bbRo.x,bbGY(bbRo.x,bbRo.z)+(dy||0),bbRo.z);g.rotation.set(0,Math.atan2(bbRo.hx,bbRo.hz),0);bbRest(D);bbGait(D,s,spd);return bbRo;}
function bbRunAt(R,run,u){const x=u-run.a;return {s:run.s0+bbTrap(x,run.T,run.D,run.acc),v:bbTrapV(x,run.T,run.D,run.acc)};}
/* the pitcher's wind-up, stride, release and follow-through (torso-space hand and glove, and the legs) */
const BBPH=[[-1.5,-.2,.06,.12],[-.4,-.03,.33,.25],[.25,-.03,.33,.25],[.55,-.02,.42,.2],[.78,-.38,.55,-.3],[.93,-.28,.82,-.04],[1.0,-.12,.72,.42],[1.12,.04,.3,.5],[1.35,.22,-.04,.3],[1.6,.16,.05,.25],[2.6,-.2,.06,.12]];
const BBPG=[[-1.5,.2,.16,.2],[-.4,.04,.33,.27],[.25,.04,.33,.27],[.55,.03,.42,.22],[.78,.3,.42,.38],[1.0,.25,.3,.2],[1.2,.18,.25,.05],[1.6,.2,.25,.15],[2.6,.2,.16,.2]];
const BBPT=[[-1.5,0,.04,0,0,0,0,0],[.25,0,.02,0,0,0,.05,0],[.55,-.6,-.05,-1.35,1.5,0,.1,0],[.78,-.45,.05,-.95,.95,.2,.2,.35],[.9,-.2,.12,-.55,.28,.3,.28,.72],[1.0,.35,.35,-.5,.3,.35,.6,.82],[1.25,.5,.62,-.45,.3,-.1,.9,.92],[1.6,.3,.4,-.4,.3,0,.25,1.0],[2.6,0,.04,0,0,0,0,1.0]];   /* u, twist, lean, lPx, kPx, lMx, kMx, stride */
function bbPitcher(D,u){const x=BBPOS[0][0],z=BBPOS[0][1],k=(i)=>bbKC(BBPT,u,i),st=k(7)*.9*(1-ss(2.6,3.6,u));bbPlace(D,x,z+st,0);
  D.torso.rotation.y=k(1);D.torso.rotation.x=k(2);D.lP.rotation.x=k(3);D.kP.rotation.x=k(4);D.lM.rotation.x=k(5);D.kM.rotation.x=k(6);bbFeet(D);
  bbIK(D,-1,bbKC(BBPH,u,1),bbKC(BBPH,u,2),bbKC(BBPH,u,3),-.6,-.3,-.5);bbIK(D,1,bbKC(BBPG,u,1),bbKC(BBPG,u,2),bbKC(BBPG,u,3),.7,-.5,-.1);}
/* the batter: stance, load, swing through, follow-through. Grip and bat direction are in torso space */
const BBBG=[[-2,-.14,.47,.16,-.35,.8,-.45,-.15],[1.3,-.2,.5,.08,-.45,.75,-.5,-.35],[1.6,-.02,.22,.36,-.565,-.12,.82,.6],[1.67,.12,.28,.34,.35,.05,.94,1.0],[1.76,.22,.46,.18,.45,.55,-.7,1.5],[2.2,.2,.44,.16,.42,.58,-.7,1.45]];
function bbBatPose(D,u,swing){const Kt=swing?BBBG:BBBG2,gx=bbKC(Kt,u,1),gy=bbKC(Kt,u,2),gz=bbKC(Kt,u,3);D.torso.rotation.y=bbKC(Kt,u,7);D.torso.rotation.x=.18;
  bbV.set(bbKC(Kt,u,4),bbKC(Kt,u,5),bbKC(Kt,u,6)).normalize();const dx=bbV.x,dy=bbV.y,dz=bbV.z;bbIK(D,1,gx-dx*.05,gy-dy*.05,gz-dz*.05,.5,-.6,0);bbIK(D,-1,gx+dx*.06,gy+dy*.06,gz+dz*.06,-.5,-.6,-.2);
  D.lP.rotation.x=-.25-.15*(ss(1.05,1.25,u)-ss(1.28,1.38,u));D.lM.rotation.x=-.25;D.kP.rotation.x=.45+.25*(ss(1.05,1.25,u)-ss(1.28,1.38,u));D.kM.rotation.x=.45;D.lP.rotation.z=.18;D.lM.rotation.z=-.18;bbFeet(D);
  const o=BBBO;o.gx=gx;o.gy=gy;o.gz=gz;o.dx=dx;o.dy=dy;o.dz=dz;return o;}
/* the bat follows the batter's hands: recorded here, placed after the smoothing net has settled the arms */
const BBBATB={gx:0,gy:0,gz:0,dx:0,dy:1,dz:0};
function bbBatSet(D,b){BBS.batD=D;const q=BBBATB;q.gx=b.gx;q.gy=b.gy;q.gz=b.gz;q.dx=b.dx;q.dy=b.dy;q.dz=b.dz;if(BBS.prem)bbBatApply();}
function bbBatApply(){const D=BBS.batD;if(!D||!D.g.visible)return;const b=BBBATB,bat=BBS.W.bat;D.g.updateMatrixWorld(true);bat.visible=true;bat.position.set(b.gx-b.dx*.04,b.gy-b.dy*.04,b.gz-b.dz*.04);D.torso.localToWorld(bat.position);
  D.torso.getWorldQuaternion(bbQ);bbQ2.setFromUnitVectors(bbYp,bbV.set(b.dx,b.dy,b.dz));bat.quaternion.copy(bbQ).multiply(bbQ2);}
/* a fielder's throw (e runs 0..1 over .6 s; the ball leaves the hand at e = .7) */
const BBTH=[[0,-.05,.3,.22,0,0],[.35,-.38,.5,-.3,-.6,.05],[.6,-.25,.8,0,-.2,.12],[.7,-.1,.65,.42,.35,.35],[1,.2,.05,.3,.4,.25],[1.6,-.15,.25,.2,0,.05]];
function bbThrowPose(D,e){const c=i=>bbKC(BBTH,e,i);D.torso.rotation.y=c(4);D.torso.rotation.x=c(5);bbIK(D,-1,c(1),c(2),c(3),-.6,-.3,-.5);bbIK(D,1,.28,.32,.32,.7,-.5,0);D.lP.rotation.x=-.3*ss(.2,.6,e);D.kP.rotation.x=.25*ss(.2,.6,e);bbFeet(D);}
/* reach a glove (left hand) to a world point, then bring it in to the chest */
function bbGlove(D,wx,wy,wz){bbIKW(D,1,wx,wy,wz,.7,-.4,0);}
function bbChest(D,k){bbIK(D,1,bbL(.25,.08,k),bbL(.3,.33,k),bbL(.3,.26,k),.7,-.5,0);if(k>.5)bbIK(D,-1,-.05,.32,.25,-.6,-.4,0);}
function bbCatchSquat(D,k){bbSquat(D,k);}
/* a ball path: p0 -> p1 in a straight line plus an arc of height h; a ground ball bounces nb times, losing pace */
function bbSegPos(sg,u,o){const f=clamp((u-sg.a)/(sg.b-sg.a),0,1);if(sg.ty==='f'){o.set(bbL(sg.p0.x,sg.p1.x,f),bbL(sg.p0.y,sg.p1.y,f)+sg.h*4*f*(1-f),bbL(sg.p0.z,sg.p1.z,f));return o;}
  if(sg.ty==='g'){const fe=1-Math.pow(1-f,1.5);o.set(bbL(sg.p0.x,sg.p1.x,fe),.1+Math.abs(Math.sin(Math.PI*sg.nb*f))*sg.h*(1-f*.75)+(sg.p0.y-.1)*(1-ss(0,.12,f)),bbL(sg.p0.z,sg.p1.z,fe));o.y=Math.max(.1,o.y);if(f>=1)o.y=sg.p1.y;return o;}return o;}
function bbSegAt(P,u){const S=P.segs;if(!S)return -1;for(let i=S.length-1;i>=0;i--)if(u>=S[i].a)return i;return 0;}
/* who holds the ball (by name) for a play */
function bbWho(P,w){const W=BBS.W,ft=P.bt==='G'?'B':'G',F=W.team[ft].f;return w==='P'?F[0]:w==='C'?F[1]:w==='1B'?F[2]:w==='SS'?F[4]:w==='F'?F[P.f]:w==='KID'?W.kid:null;}
function bbV3o(a){return new V3(a[0],a[1],a[2]);}

const BBTEAMS=['B','G'],BBBG2=BBBG.slice(0,2),BBBO={gx:0,gy:0,gz:0,dx:0,dy:1,dz:0},BBQA=new THREE.Quaternion(),BBQE=new THREE.Quaternion();
function bbGame(t,pre){const W=BBS.W;
  for(let k=0;k<2;k++){const Tm=W.team[BBTEAMS[k]];for(let i=0;i<9;i++)Tm.f[i].g.visible=false;Tm.h[0].g.visible=Tm.h[1].g.visible=false;}
  W.bat.visible=false;W.ump.g.visible=false;BBS.ballOn=false;BBS.play=null;BBS.u=-99;BBS.bseg=-1;BBS.batD=null;
  if(t<BBT.TU)return;
  const bt=t<BBT.SW1?'G':t<BBT.SW2?'B':t<BBT.SW3?'G':'B',ft=bt==='G'?'B':'G',TB=W.team[bt],F=W.team[ft].f;
  let P=null,Q=null;for(let i=0;i<BBPL.length;i++){const q=BBPL[i];if(q.bt!==bt)continue;if(t>=q.st)P=q;else if(!Q)Q=q;}
  if(P&&P.bt!==bt)P=null;if(P&&((P.id==='p5'&&t>=BBT.SW2)||(P.id==='p3'&&t>=BBT.SW1)))P=null;
  const u=P?t-P.u0:-99,rd=P?(ss(.4,.85,u)-ss(1.9,2.6,u)):0;BBS.play=P;BBS.u=u;
  /* fielders in their spots, facing home, crouching into a ready stance as the pitch comes */
  for(let i=2;i<9;i++){const D=F[i],p=BBPOS[i];bbPlace(D,p[0],p[1],bbFace(p[0],p[1],0,-6));D.torso.rotation.y=Math.sin(t*.6+i*1.7)*.06;bbReady(D,rd*.85);if(rd<.5){D.aP.rotation.z=.18;D.aM.rotation.z=-.18;}}
  /* the pitcher: tossing the ball up and down before the game, then pitching */
  const Pp=F[0];if(!P||u<-1.6){bbPlace(Pp,BBPOS[0][0],BBPOS[0][1],0);if(t>=71&&t<79){const ph=((t-71)%1.4)/1.4;bbIK(Pp,1,.22,.28,.32,.7,-.5,0);bbIK(Pp,-1,-.18,.25+Math.sin(ph*Math.PI)*.05,.3,-.6,-.4,0);}else{bbIK(Pp,1,.2,.16,.2,.7,-.5,0);}}else bbPitcher(Pp,u);
  /* the catcher (squats for the pitch) and the umpire behind him */
  const Cc=F[1],U=W.ump;let cx=BBPOS[1][0],cz=BBPOS[1][1],ux=0,uz=2.0;
  if(P&&(P.k==='wall'||P.k==='hr')){const a=P.k==='wall'?6:3.2,e=ss(a,a+2.4,u);cx=bbL(cx,-1.9,e);cz=bbL(cz,1.7,e);ux=bbL(ux,-1.5,e);uz=bbL(uz,3.6,e);}
  bbPlace(Cc,cx,cz,Math.PI);const sq=t<BBT.PB?0:P?(P.k==='k'||P.k==='foul'?1:1-ss(1.9,2.6,u)):1;bbSquat(Cc,sq);if(sq>.3&&!(P&&P.k==='k'&&u>1.2))bbIK(Cc,1,.12,.2,.42,.7,-.4,0);
  U.g.visible=true;bbPlace(U,ux,uz,Math.PI);if(P&&u>-.5&&u<2.4&&P.k!=='hr')bbReady(U,.7);
  if(t>=BBT.PB-.4&&t<BBT.PB+3)bbIK(U,-1,-.1,.38,.62,-.5,0,-.3);
  bbCalls(P,u,U);
  /* the next batter, walking in or waiting in the box */
  if(Q&&((Q.walk&&t>=Q.walk[0])||(Q.pop!=null&&t>=Q.pop)))bbNextBatter(Q,t,TB);
  /* the play itself: the swing, the runners, whoever fields the ball */
  if(P)bbPlayPose(P,u,t,TB,F,pre);
  /* the ball */
  if(!pre&&P&&P.segs){const i=bbSegAt(P,u),sg=P.segs[i];BBS.bseg=i;if(sg.ty==='f'||sg.ty==='g'){bbSegPos(sg,u,BBS.ballRaw);BBS.ballOn=true;}else if(sg.ty==='h')BBS.ballOn=true;}
  else if(!pre)BBS.ballOn=true;}
/* the umpire's signals: out (a fist up), safe (arms wide), strike three (a punch) */
function bbCalls(P,u,U){if(!P)return;const at=(c,d)=>ss(c,c+.25,u)-ss(c+d-.3,c+d,u);let k;
  if(P.k==='fly'&&(k=at(6.4,1.6))>0)bbIK(U,-1,-.18,bbL(.2,.78,k),.15,-.7,0,0);
  if(P.k==='ground'&&(k=at(5.1,1.6))>0)bbIK(U,-1,-.18,bbL(.2,.78,k),.15,-.7,0,0);
  if(P.k==='k'&&(k=at(1.9,1.6))>0){bbIK(U,-1,bbL(-.2,-.62,k),.42,.2,-.3,-.5,0);U.torso.rotation.y=-.3*k;}
  if(P.k==='single'&&(k=at(5.1,1.4))>0){U.aP.rotation.z=bbL(.1,1.45,k);U.aM.rotation.z=bbL(-.1,-1.45,k);U.eP.rotation.x=U.eM.rotation.x=-.1;}
  if(P.k==='wall'&&(k=at(12.2,1.4))>0){U.aP.rotation.z=bbL(.1,1.45,k);U.aM.rotation.z=bbL(-.1,-1.45,k);U.eP.rotation.x=U.eM.rotation.x=-.1;}}
/* the batter waiting for his turn: walking in from the dugout, or standing ready in the box */
function bbNextBatter(Q,t,TB){const W=BBS.W,B=TB.h[Q.h],box=[-.95,-.3],dug=W.dug[Q.bt==='B'?0:1],b=BBBO;
  if(Q.walk&&t<Q.walk[1]){const R=Q.wR||(Q.wR=bbRoute(Q.bt==='B'?[dug.gin,dug.gout,[4.5,3.8],[-1.7,3.4],[-1.0,.4],box]:[dug.gin,dug.gout,box],.9)),T=Q.walk[1]-Q.walk[0],x=t-Q.walk[0];
    bbAlong(B,R,bbTrap(x,T,R.L,1.0),bbTrapV(x,T,R.L,1.0));if(x>T-.6)B.g.rotation.y=bbL(B.g.rotation.y,Math.PI/2,ss(T-.6,T,x));
    b.gx=-.1;b.gy=.38;b.gz=.13;b.dx=-.32;b.dy=.87;b.dz=-.38;bbIK(B,-1,-.12,.4,.12,-.5,-.6,0);bbIK(B,1,-.08,.36,.14,.5,-.6,0);bbBatSet(B,b);return;}
  bbPlace(B,box[0],box[1],Math.PI/2);B.torso.rotation.x=.18;bbBatSet(B,bbBatPose(B,-2,false));B.torso.rotation.y=-.15+Math.sin(t*2.2)*.05;}
/* a glove meeting the ball: it tracks the ball for the last moment of its flight, then comes in to the chest */
function bbTrk(P,u,D,sd,i,lead,pre){const s=P.segs[i];if(pre||!s)return;const A=sd>0?D.aP:D.aM,E=sd>0?D.eP:D.eM;
  if(u>=s.b-(lead||.4)&&u<s.b){bbSegPos(s,u,bbV8);bbIKW(D,sd,bbV8.x,bbV8.y,bbV8.z,sd*.7,-.4,0);}
  else if(u>=s.b){bbSegPos(s,s.b,bbV8);bbIKW(D,sd,bbV8.x,bbV8.y,bbV8.z,sd*.7,-.4,0);const e=ss(s.b,s.b+.5,u);if(e>0){BBQA.copy(A.quaternion);BBQE.copy(E.quaternion);bbChest(D,1);A.quaternion.slerp(BBQA,1-e);E.quaternion.slerp(BBQE,1-e);}}}
/* one play: the swing, the running, the fielding */
function bbPlayPose(P,u,t,TB,F,pre){const W=BBS.W,B=TB.h[P.h],box=[-.95,-.3],dug=W.dug[P.bt==='B'?0:1],R=W.run,bp=W.bp;
  /* a runner already on base (from the play before) */
  if(P.k==='wall'){const A=TB.h[0];if(u<R.p5r.a){const q=bbRunAt(bp,R.p4,t-BBPI.p4.u0);bbAlong(A,bp,q.s,q.v);if(q.v<.05){A.g.rotation.y=bbFace(BBBASE[1][0],BBBASE[1][1],0,-19);bbReady(A,.5*ss(-.5,.6,u));}}
    else{const q=bbRunAt(bp,R.p5r,u),ue=R.p5r.a+R.p5r.T;if(u<ue+.6)bbAlong(A,bp,q.s,q.v);
      else{const OR=P.dR||(P.dR=bbRoute([[1.25,.75],[9,2.2],W.dug[0].gout,W.dug[0].gin],1.2)),x=u-(ue+.6),Tt=10;if(x<Tt)bbAlong(A,OR,bbTrap(x,Tt,OR.L,1.2),bbTrapV(x,Tt,OR.L,1.2));}}}
  if(P.k==='single'&&u<1.9){/* nobody on yet */}
  const hitK=P.k!=='k'&&P.k!=='foul';
  /* at the plate */
  if(!hitK||u<1.9){bbPlace(B,box[0],box[1],Math.PI/2);B.torso.rotation.x=.18;if(u<.8)B.torso.rotation.y=-.15+Math.sin(t*2.2)*.05;
    let b=bbBatPose(B,hitK?u:Math.min(u,2.2),true);
    if(!hitK&&u>2.2){const e=ss(2.4,3.4,u);b=bbBatPose(B,-2,false);B.torso.rotation.y=bbL(1.45,-.15,e);}
    if(P.k==='k'&&u>3.0){const OR=P.oR||(P.oR=bbRoute([box,[-6,2.6],dug.gout,dug.gin],.9)),x=u-3.0,T=7.5;bbAlong(B,OR,bbTrap(x,T,OR.L,1),bbTrapV(x,T,OR.L,1));b.gx=-.12;b.gy=.2;b.gz=.18;b.dx=.1;b.dy=-.97;b.dz=.22;bbIK(B,-1,-.12,.2,.18,-.5,-.6,0);if(x>T)B.g.visible=false;}
    if(B.g.visible)bbBatSet(B,b);}
  else if(!pre&&P.drop&&u<P.hideAt){/* the bat, dropped as the batter takes off */const bt=W.bat,e=ss(1.9,2.35,u);bt.visible=true;bt.position.lerpVectors(P.drop.p,P.drop.g,e);bt.position.y=bbL(P.drop.p.y,.045,e)+Math.sin(e*Math.PI)*.25;bt.quaternion.copy(P.drop.q).slerp(P.drop.gq,e);}
  /* the batter running */
  if(P.k==='fly'&&u>=1.9&&t<P.hide){const q=bbRunAt(bp,R.p1,u);bbAlong(B,bp,q.s,q.v);}
  if(P.k==='ground'&&u>=1.9&&t<P.hide){const q=bbRunAt(W.p2run,R.p2,u);bbAlong(B,W.p2run,q.s,q.v);}
  if(P.k==='single'&&u>=1.9){const q=bbRunAt(bp,R.p4,u);bbAlong(B,bp,q.s,q.v);if(q.v<.05)B.g.rotation.y=bbFace(BBBASE[1][0],BBBASE[1][1],0,0);}
  if(P.k==='wall'&&u>=1.9){const q=bbRunAt(bp,R.p5b,u);bbAlong(B,bp,q.s,q.v);if(q.v<.05)B.g.rotation.y=bbFace(0,-38.8,0,0);}
  if(P.k==='hr'&&u>=1.9){if(u<R.hr.a){bbPlace(B,box[0]+ss(1.9,3.6,u)*.4,box[1],Math.PI/2+ss(1.9,2.6,u)*.55);B.torso.rotation.x=-.12;}else{const q=bbRunAt(bp,R.hr,u);bbAlong(B,bp,q.s,q.v);}
    const tw=W.T['@hrh']-P.u0;if(u>tw+.3){const j=Math.abs(Math.sin((u-tw)*5.5))*.14*ss(tw+.3,tw+.8,u);B.g.position.y+=j;bbIK(B,1,.25,.95,.25,.7,-.2,0);bbIK(B,-1,-.25,.95,.25,-.7,-.2,0);}}
  if(!P.segs)return;
  /* fielders who make the play */
  if(P.k==='k'){bbTrk(P,u,F[1],1,2,.35,pre);bbTrk(P,u,F[0],1,5,.5,pre);if(u>2.55&&u<3.4)bbThrowPose(F[1],clamp((u-2.38)/.6,0,1.6));}
  if(P.k==='fly'){const D=F[P.f],p0=BBPOS[P.f],S=P.S,e=ss(2.0,4.4,u),x=bbL(p0[0],S[0],e),z=bbL(p0[1],S[1],e),sp=Math.hypot(S[0]-p0[0],S[1]-p0[1])*bbDss(2.0,4.4,u);bbPlace(D,x,z,bbFace(x,z,0,0));bbGait(D,e*6,sp);if(u>4.4)bbReady(D,.4*(1-ss(5.2,5.6,u)));bbTrk(P,u,D,1,3,1.0,pre);}
  if(P.k==='ground'){const D=F[4],p0=BBPOS[4],G=P.G,e=ss(1.7,2.6,u),x=bbL(p0[0],G[0],e),z=bbL(p0[1],G[1],e);
    if(u<3.35){bbPlace(D,x,z,bbFace(x,z,0,0));bbGait(D,e*3,3.5*bbDss(1.7,2.6,u));bbReady(D,e*1.15);D.torso.rotation.x=.42+.45*ss(2.3,2.8,u)*(1-ss(3.05,3.3,u));bbTrk(P,u,D,1,3,.4,pre);}
    else{const k=ss(3.35,3.5,u);bbPlace(D,G[0],G[1],bbL(bbFace(G[0],G[1],0,0),bbFace(G[0],G[1],18.7,-20.1),k));bbThrowPose(D,clamp((u-3.18)/.6,0,1.6));}
    const B1=F[2],b0=BBPOS[2],bx=[18.7,-20.1],e1=ss(1.8,3.0,u),x1=bbL(b0[0],bx[0],e1),z1=bbL(b0[1],bx[1],e1);bbPlace(B1,x1,z1,bbFace(x1,z1,G[0],G[1]));bbGait(B1,e1*5,4.3*bbDss(1.8,3.0,u));if(u>3.0)bbReady(B1,.25);bbTrk(P,u,B1,1,6,.45,pre);}
  if(P.k==='single'){const D=F[8],p0=BBPOS[8],S=P.S,e=ss(1.8,3.8,u),x=bbL(p0[0],S[0],e),z=bbL(p0[1],S[1],e);
    if(u<4.35){bbPlace(D,x,z,bbFace(x,z,0,0));bbGait(D,e*9,9*bbDss(1.8,3.8,u));if(u>3.6){const c=ss(3.6,3.9,u)-ss(4.1,4.35,u);bbReady(D,1.1*c);D.torso.rotation.x+=.4*c;}bbTrk(P,u,D,1,4,.35,pre);}
    else{bbPlace(D,S[0],S[1],bbFace(S[0],S[1],0,-38.8));bbThrowPose(D,clamp((u-4.18)/.6,0,1.6));}
    const SS=F[4],s0=BBPOS[4],C2=P.C2,e2=ss(2.0,3.8,u),x2=bbL(s0[0],C2[0],e2),z2=bbL(s0[1],C2[1],e2);
    if(u<7.0){bbPlace(SS,x2,z2,bbFace(x2,z2,S[0],S[1]));bbGait(SS,e2*8,8*bbDss(2.0,3.8,u));bbTrk(P,u,SS,1,7,.4,pre);}else{bbPlace(SS,C2[0],C2[1],bbFace(C2[0],C2[1],0,-18));bbThrowPose(SS,clamp((u-6.98)/.6,0,1.6));}
    bbTrk(P,u,F[0],1,10,.5,pre);}
  if(P.k==='wall'){const D=F[6],p0=BBPOS[6],S=P.S,e=ss(1.8,4.3,u),x=bbL(p0[0],S[0],e),z=bbL(p0[1],S[1],e);
    if(u<5.0){bbPlace(D,x,z,bbFace(x,z,P.Bw.x,P.Bw.z));bbGait(D,e*14,14*bbDss(1.8,4.3,u));if(u>4.3){const c=ss(4.3,4.6,u)-ss(4.8,5.0,u);bbReady(D,1.1*c);D.torso.rotation.x+=.4*c;}bbTrk(P,u,D,1,5,.35,pre);}
    else{const k=ss(5.0,5.25,u);bbPlace(D,S[0],S[1],bbL(bbFace(S[0],S[1],P.Bw.x,P.Bw.z),bbFace(S[0],S[1],P.C2[0],P.C2[1]),k));bbThrowPose(D,clamp((u-4.88)/.6,0,1.6));}
    const SS=F[4],s0=BBPOS[4],C2=P.C2,e2=ss(2.0,4.4,u),x2=bbL(s0[0],C2[0],e2),z2=bbL(s0[1],C2[1],e2);
    if(u<13.0){bbPlace(SS,x2,z2,bbFace(x2,z2,S[0],S[1]));bbGait(SS,e2*10,10*bbDss(2.0,4.4,u));bbTrk(P,u,SS,1,8,.45,pre);}else{bbPlace(SS,C2[0],C2[1],bbFace(C2[0],C2[1],0,-18));bbThrowPose(SS,clamp((u-12.98)/.6,0,1.6));}
    bbTrk(P,u,F[0],1,11,.5,pre);}
  if(P.k==='hr'){/* the left fielder runs back to the wall and watches it go over */const D=F[6],p0=BBPOS[6],S=[-44,-80],e=ss(1.9,4.6,u),x=bbL(p0[0],S[0],e),z=bbL(p0[1],S[1],e);bbPlace(D,x,z,bbFace(x,z,-50,-100));bbGait(D,e*19,19*bbDss(1.9,4.6,u));
    /* the Beacons pour out of their dugout to meet him at home plate */
    const dg=W.dug[0],tw=W.T['@hrh']-P.u0,M9=W.team.B.f;for(let i=0;i<9;i++){const M=M9[i],st=6.4+i*.4,sp=BBMOB[i];if(u<st-1.5)continue;
      const MR=P.mR[i]||(P.mR[i]=bbRoute([[dg.cx+dg.dx*(-2.6+i*.75)-dg.nx*.2,dg.cz+dg.dz*(-2.6+i*.75)-dg.nz*.2],dg.gin,dg.gout,sp],.8)),T2=MR.L/4.2+1.0,x2=u-st;
      if(x2<T2)bbAlong(M,MR,bbTrap(x2,T2,MR.L,.8),bbTrapV(x2,T2,MR.L,.8));
      else{const k=ss(tw-.4,tw+.8,u),fx=bbL(sp[0],1.25+(sp[0]-1.25)*.62,k),fz=bbL(sp[1],.75+(sp[1]-.75)*.62,k);bbPlace(M,fx,fz,bbFace(fx,fz,u<tw?-8:1.25,u<tw?-8:.75));M.g.position.y+=Math.abs(Math.sin((u-st)*5.2+i))*(u<tw-.4?.08:.15);const up=.85+.15*Math.sin(u*6+i);bbIK(M,1,.24,up,.22,.7,-.2,0);bbIK(M,-1,-.24,up,.22,-.7,-.2,0);}}}
  if(P.k==='foul'){/* everybody turns to watch it fly back into the stands */const k=ss(2,3,u)-ss(6.5,7.5,u);for(let i=2;i<6;i++){const D=F[i];D.g.rotation.y=bbL(D.g.rotation.y,bbFace(D.g.position.x,D.g.position.z,0,30),k);}}}
const BBMOB=[[1.0,4.0],[2.0,-3.4],[2.6,3.3],[3.2,-1.8],[3.8,1.9],[4.0,0],[5.2,3.4],[5.4,-2.6],[5.8,1.0]];   /* first out of the dugout goes furthest, so nobody runs through anybody */

/* work out, once, where hands are at the moments a ball leaves them, and build each play's ball path */
function bbPre(){BBS.prem=true;try{bbPre0();}finally{BBS.prem=false;}}
function bbPre0(){const W=BBS.W,hp=(D,sd)=>{W.cast.updateMatrixWorld(true);return bbHandW(D,sd,new V3()).clone();},v=(x,y,z)=>new V3(x,y,z);
  BBPL.forEach(P=>{P.mR=[];P.segs=null;const ft=P.bt==='G'?'B':'G',F=W.team[ft].f,B=W.team[P.bt].h[P.h];
    bbGame(P.u0+1.0,true);P.rel=hp(F[0],-1);
    bbGame(P.u0+1.6,true);W.cast.updateMatrixWorld(true);P.cp=W.bat.localToWorld(v(0,.66,0));
    if(P.k!=='k'&&P.k!=='foul'){bbGame(P.u0+1.9,true);W.cast.updateMatrixWorld(true);P.drop={p:W.bat.position.clone(),q:W.bat.quaternion.clone(),g:v(-1.7,.045,.55),gq:new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,.4))};P.hideAt=P.k==='hr'?40:P.k==='wall'?16:12;}
    const S=[{a:-1e9,b:.25,ty:'h',who:'P',sd:1},{a:.25,b:1.0,ty:'h',who:'P',sd:-1}],mitt=v(0,.72,.5);
    const home=(x,z,d)=>{const l=Math.hypot(x,z)||1;return [x-x/l*d,z-z/l*d];};
    if(P.k==='k'){S.push({a:1.0,b:1.65,ty:'f',p0:P.rel,p1:mitt,h:.04},{a:1.65,b:2.6,ty:'h',who:'C',sd:1});P.k2=1;}
    else{S.push({a:1.0,b:1.6,ty:'f',p0:P.rel,p1:P.cp,h:.05});}
    if(P.k==='fly'){const c=home(P.S[0],P.S[1],.34);S.push({a:1.6,b:1.6+P.H,ty:'f',p0:P.cp,p1:v(c[0],2.05,c[1]),h:9.8*P.H*P.H/8},{a:1.6+P.H,b:1e9,ty:'h',who:'F',sd:1});}
    if(P.k==='ground'){P.G=[-7.6,-30.6];const c=home(P.G[0],P.G[1],-.5),dx=18.7-P.G[0],dz=-20.1-P.G[1],l=Math.hypot(dx,dz);
      S.push({a:1.6,b:3.0,ty:'g',p0:P.cp,p1:v(P.G[0]-(P.G[0])/Math.hypot(P.G[0],P.G[1])*.5,.32,P.G[1]-(P.G[1])/Math.hypot(P.G[0],P.G[1])*.5),nb:3,h:.8},{a:3.0,b:3.4,ty:'h',who:'SS',sd:1},{a:3.4,b:3.6,ty:'h',who:'SS',sd:-1});
      bbGame(P.u0+3.6,true);const th=hp(F[4],-1);S.push({a:3.6,b:4.3,ty:'f',p0:th,p1:v(18.7-dx/l*.45,1.3,-20.1-dz/l*.45),h:.5},{a:4.3,b:1e9,ty:'h',who:'1B',sd:1});}
    if(P.k==='single'){P.S=[30.0,-56.0];P.C2=[-1.2,-39.9];const b1=v(25,.1,-47),rp=home(P.S[0],P.S[1],.5);
      S.push({a:1.6,b:2.65,ty:'f',p0:P.cp,p1:b1,h:2.0},{a:2.65,b:4.0,ty:'g',p0:b1,p1:v(rp[0],.25,rp[1]),nb:2,h:.5},{a:4.0,b:4.4,ty:'h',who:'F',sd:1},{a:4.4,b:4.6,ty:'h',who:'F',sd:-1});
      bbGame(P.u0+4.6,true);const th=hp(F[8],-1);S.push({a:4.6,b:5.6,ty:'f',p0:th,p1:v(P.C2[0]-.36,1.35,P.C2[1]+.2),h:2.0},{a:5.6,b:7.0,ty:'h',who:'SS',sd:1},{a:7.0,b:7.4,ty:'h',who:'SS',sd:-1});
      bbGame(P.u0+7.4,true);const th2=hp(F[4],-1);S.push({a:7.4,b:8.4,ty:'f',p0:th2,p1:v(0,1.3,-17.45),h:1.0},{a:8.4,b:1e9,ty:'h',who:'P',sd:1});}
    if(P.k==='wall'){const M=W.mon,f=.38,wp=v(bbL(M.a[0],M.b[0],f)+M.nx*.12,6.0,bbL(M.a[1],M.b[1],f)+M.nz*.12),bw=v(wp.x+M.nx*7,.1,wp.z+M.nz*7),rl=v(bw.x+M.nx*3.2,.25,bw.z+M.nz*3.2);P.Bw=bw;P.S=[rl.x+M.nx*.55,rl.z+M.nz*.55];P.C2=[-1.25,-39.9];
      S.push({a:1.6,b:3.2,ty:'f',p0:P.cp,p1:wp,h:5.5},{a:3.2,b:3.85,ty:'f',p0:wp,p1:bw,h:.8},{a:3.85,b:4.7,ty:'g',p0:bw,p1:rl,nb:2,h:.35},{a:4.7,b:5.1,ty:'h',who:'F',sd:1},{a:5.1,b:5.3,ty:'h',who:'F',sd:-1});
      bbGame(P.u0+5.3,true);const th=hp(F[6],-1);S.push({a:5.3,b:6.8,ty:'f',p0:th,p1:v(P.C2[0]-.4,1.35,P.C2[1]+.15),h:3.5},{a:6.8,b:13.0,ty:'h',who:'SS',sd:1},{a:13.0,b:13.4,ty:'h',who:'SS',sd:-1});
      bbGame(P.u0+13.4,true);const th2=hp(F[4],-1);S.push({a:13.4,b:14.4,ty:'f',p0:th2,p1:v(0,1.3,-17.45),h:1.0},{a:14.4,b:1e9,ty:'h',who:'P',sd:1});}
    if(P.k==='foul'){P.kg=v(BBKX-.14,7.95,BBSZ-.2);S.push({a:1.6,b:4.2,ty:'f',p0:P.cp,p1:P.kg,h:9.8*2.6*2.6/8},{a:4.2,b:8.8,ty:'h',who:'KID',sd:1},{a:8.8,b:1e9,ty:'x'});}
    if(P.k==='hr'){P.far=v(-57.5,4,-139);S.push({a:1.6,b:6.6,ty:'f',p0:P.cp,p1:P.far,h:9.8*25/8},{a:6.55,b:1e9,ty:'x'});}
    if(P.k==='k'){S.push({a:2.6,b:2.8,ty:'h',who:'C',sd:-1});bbGame(P.u0+2.8,true);const th=hp(F[1],-1);S.push({a:2.8,b:3.9,ty:'f',p0:th,p1:v(.25,1.25,-17.5),h:.9},{a:3.9,b:1e9,ty:'h',who:'P',sd:1});}
    P.segs=S;});
  /* indices of the segments each catcher tracks (used by the poses above) */
  BBPL.forEach(P=>{const S=P.segs;P.cS={};S.forEach((s,i)=>{if(s.ty==='h'&&i>0&&S[i-1].ty!=='h')P.cS[i-1]=s.who;});});}

/* =====================================================================
   US: the kid and the grown-up, and the people we meet
   ===================================================================== */
const BBHS=.77;   /* how far apart the kid and the grown-up walk when holding hands */
/* the floor where we walk in the ballpark: the ramp, the walkway, our aisle's steps, row 3 */
function bbFloorH(x,z){if(z>BBZ0+BBGN0&&x>-4.6&&x<-1.6)return BBWY-(z-BBZ0-BBGN0)*.15;if(z<=BBZ0+BBGN0)return (z>BBZ0+BBGN0-.4&&x>-1.4&&x<-.3)?BBWY+.26:BBWY;
  const g=Math.min(BBGROWS,Math.floor((z-BBZ0-BBGN0)/BBGD)+1),f=(z-BBZ0-BBGN0)-(g-1)*BBGD;return bbGRowY(g)-((x>-1.4&&x<-.3&&f<.45)?.22:0);}
function bbFloor(x,z){let y=0;for(let i=-2;i<=2;i++)y+=bbFloorH(x,z+i*.05);return y/5;}
/* sideways shuffle along a row of seats */
function bbSide(D,dist,amp){const ph=dist/.5*6.2832;D.lP.rotation.z=Math.max(0,Math.sin(ph))*.3*amp;D.lM.rotation.z=-Math.max(0,-Math.sin(ph))*.3*amp;D.kP.rotation.x=Math.max(0,Math.sin(ph))*.25*amp;D.kM.rotation.x=Math.max(0,-Math.sin(ph))*.25*amp;}
function bbFolkKeys(){const W=BBS.W,zr=W.rowZ,kR=W.kR,sx=(x,z)=>bbRNear(kR,x,z);
  W.kK=[[26.8,0,1],[34.9,sx(-2.715,30.0),1],[39.2,sx(-2.715,30.0),1],[42.0,sx(BBAX,31.05)],[43.2,sx(BBAX,31.95)],[44.4,sx(BBAX,zr-.12)],[46.2,sx(0,zr)],[47.1,sx(.55,zr)],[48.0,sx(1.1,zr)],[48.9,kR.L,1]];
  W.sRow=sx(BBAX,zr-.12);
  /* where the grown-up lets go of the hand, and her own way up behind the kid */
  bbRAt(kR,bbKeyS(W.kK,40.6),bbRo);const rx=bbRo.x+bbRo.hz*BBHS,rz=bbRo.z-bbRo.hx*BBHS;
  W.gR=bbRoute([[rx,rz],[BBAX+.05,28.95],[BBAX,30.2],[BBAX,zr],[BBGX,zr]],.45);const sg=(x,z)=>bbRNear(W.gR,x,z);
  W.gK=[[40.6,0,1],[43.2,sg(BBAX,31.05)],[44.4,sg(BBAX,31.95)],[45.8,sg(BBAX,zr-.12)],[47.6,sg(0,zr)],[49.2,W.gR.L,1]];W.gRow=sg(BBAX,zr-.12);
  /* going home */
  W.goR=bbRoute([[BBGX,zr],[BBAX,zr],[BBAX,29.75],[-1.945,29.75],[-1.945,40]],.45);W.koR=bbRoute([[BBKX,zr],[BBAX,zr],[BBAX,29.6],[-2.715,29.6],[-2.715,40]],.45);
  const so=(x,z)=>bbRNear(W.goR,x,z),ko=(x,z)=>bbRNear(W.koR,x,z),go30=so(-1.945,30.6),ko30=ko(-2.715,30.6);
  W.goK=[[255.4,0,1],[257.6,so(BBAX,zr-.12)],[259.4,so(BBAX,29.9)],[260.8,so(-1.945,30.05)],[261.6,go30,1],[262.3,go30,1],[268.3,go30+7.8]];
  W.koK=[[255.9,0,1],[258.0,ko(BBAX+.05,zr)],[260.0,ko(BBAX,29.75)],[261.5,ko(-2.4,29.6)],[262.3,ko30,1],[268.3,ko30+7.8]];
  W.goRow=so(BBAX,zr-.12);W.koRow=ko(BBAX+.05,zr);}
/* a few windows of time, eased in and out */
function bbWin(t,L,r){let k=0;for(let i=0;i<L.length;i++){const a=L[i][0],b=L[i][1];k=Math.max(k,ss(a,a+(r||.35),t)-ss(b-(r||.35),b,t));}return k;}
const BBCHEER=[[109.2,111.6],[119.6,121.2],[125.5,127.4],[131.4,133.6],[142.3,146.6],[153.1,156.2],[195.1,197.6],[230.3,254.4]];
const BBPOINT=[[54.9,58.6,-.03,.3,.3],[76.5,79.0,-.03,.32,.3],[79.7,85.9,-.26,.32,.28]];
function bbStandK(t){return ss(87.2,88.2,t)-ss(93.6,94.6,t)+ss(210.0,211.0,t)-ss(221.4,222.4,t)+ss(233.6,234.6,t);}
function bbFolks(t){const W=BBS.W,K=W.kid,G=W.grown,Dd=W.dad,o=bbRo,o2=bbRo2;let hold=0;
  K.g.visible=G.g.visible=Dd.g.visible=true;
  if(t<BBT.TU){/* ---- the street ---- */const x0=BBOX;let kx,kz,yw,sp,d;
    if(t<21.0){const R=W.sR1,e=bbTrap(t-.4,10.4,R.L,1.4);bbRAt(R,e,o);kx=o.x;kz=o.z;yw=Math.atan2(o.hx,o.hz);sp=bbTrapV(t-.4,10.4,R.L,1.4);d=e;}
    else{const R=W.sR2,e=bbTrap(t-21.0,6.2,R.L,1.4);bbRAt(R,e,o);kx=o.x;kz=o.z;yw=Math.atan2(o.hx,o.hz);sp=bbTrapV(t-21.0,6.2,R.L,1.4);d=W.sR1.L+e;}
    const gx=kx+o.hz*BBHS,gz=kz-o.hx*BBHS,tu=ss(10.4,11.4,t)-ss(20.6,21.4,t);hold=1;
    bbPlace(K,x0+kx,kz,yw-1.2*tu);K.g.position.y=0;bbGait(K,d,sp);bbPlace(G,x0+gx,gz,yw-.5*tu);G.g.position.y=0;bbGait(G,d,sp);
    bbPlace(Dd,x0+kx-o.hz*BBHS,kz+o.hx*BBHS,yw-.6*tu);Dd.g.position.y=0;bbGait(Dd,d,sp);if(tu>0&&Dd.head)Dd.head.rotation.y=-.3*tu;
    /* reaching up for the foam finger */
    const rf=ss(18.8,19.6,t)-ss(20.6,21.2,t);if(rf>0)bbIK(K,-1,bbL(-.16,-.12,rf),bbL(.0,.45,rf),bbL(.05,.3,rf),-.6,-.2,0);
    K.head.rotation.x=-.25*tu;}
  else if(t<BBT.WO+.8){/* ---- in the ballpark ---- */
    const sk=bbKeyS(W.kK,t),vk=bbKeyV(W.kK,t);bbRAt(W.kR,sk,o);let kx=o.x,kz=o.z,kyw=Math.atan2(o.hx,o.hz);const inRow=ss(W.sRow-.25,W.sRow+.25,sk);kyw=bbL(kyw,Math.PI,inRow);
    let gx,gz,gyw,vg,sgd;
    if(t<40.6){hold=1;gx=kx+o.hz*BBHS;gz=kz-o.hx*BBHS;gyw=Math.atan2(o.hx,o.hz);vg=vk;sgd=sk;}
    else{sgd=bbKeyS(W.gK,t);vg=bbKeyV(W.gK,t);bbRAt(W.gR,sgd,o2);gx=o2.x;gz=o2.z;gyw=bbL(Math.atan2(o2.hx,o2.hz),Math.PI,ss(W.gRow-.25,W.gRow+.25,sgd));}
    /* sitting down: step back to the seat, and the seat folds down */
    const ks=ss(50.6,51.6,t),gs=ss(50.9,51.9,t),st=bbStandK(t),kSit=ks*(1-st),gSit=gs*(1-st);
    W.pan[1].rotation.x=-1.45*(1-ss(50.3,50.7,t));W.pan[0].rotation.x=-1.45*(1-ss(50.6,51.0,t));
    kz=bbL(kz,ks>0?BBSZ-.12:kz,ks);gz=bbL(gz,gs>0?BBSZ-.12:gz,gs);if(ks>0)kz=bbL(W.rowZ,BBSZ+.02,kSit)+(1-ks)*0;if(gs>0)gz=bbL(W.rowZ,BBSZ+.02,gSit);
    const kfl=bbFloor(kx,kz),gfl=bbFloor(gx,gz);
    bbPlace(K,kx,kz,kyw);K.g.position.y=kfl;if(inRow>.5&&ks<.01)bbSide(K,sk,clamp(vk/.5,0,1));else bbGait(K,sk,vk);
    bbPlace(G,gx,gz,gyw);G.g.position.y=gfl;if(t>=40.6&&ss(W.gRow-.25,W.gRow+.25,sgd)>.5&&gs<.01)bbSide(G,sgd,clamp(vg/.5,0,1));else bbGait(G,sgd,vg);
    if(kSit>0){bbSit(K,kSit);K.g.position.y=bbL(kfl,bbGRowY(3)+.44-K.L+.02,kSit);}if(gSit>0){bbSit(G,gSit);G.g.position.y=bbL(gfl,bbGRowY(3)+.44-G.L+.02,gSit);}
    {const sd=Math.min(sk+.9,W.dR.L),vd=sk+.9<W.dR.L?vk:0,dIn=ss(W.sRow-.25,W.sRow+.25,sd);bbRAt(W.dR,sd,bbRo3);const dsI=ss(50.2,51.2,t),dSit=dsI*(1-st);W.pan[2].rotation.x=-1.45*(1-ss(49.9,50.3,t));
      let dz=bbRo3.z;if(dsI>0)dz=bbL(W.rowZ,BBSZ+.02,dSit);const dfl=bbFloor(bbRo3.x,dz);bbPlace(Dd,bbRo3.x,dz,bbL(Math.atan2(bbRo3.hx,bbRo3.hz),Math.PI,dIn));Dd.g.position.y=dfl;
      if(dIn>.5&&dsI<.01)bbSide(Dd,sd,clamp(vd/.5,0,1));else bbGait(Dd,sd,vd);if(dSit>0){bbSit(Dd,dSit);Dd.g.position.y=bbL(dfl,bbGRowY(3)+.44-Dd.L+.02,dSit);}
      if(t>=50)bbSeatedArms(t,K,G,kSit,gSit,st,Dd);}
    /* look around: up at the chandelier of sky, at the ball when it flies */
    if(t>=27&&t<35.5)K.head.rotation.x=-.18;}
  else{/* ---- going home ---- */const sk=bbKeyS(W.koK,t),vk=bbKeyV(W.koK,t),sg2=bbKeyS(W.goK,t),vg=bbKeyV(W.goK,t);bbRAt(W.koR,sk,o);bbRAt(W.goR,sg2,o2);
    const rk=1-ss(W.koRow-.3,W.koRow+.2,sk),rg=1-ss(W.goRow-.3,W.goRow+.2,sg2);
    bbPlace(K,o.x,o.z,bbL(Math.atan2(o.hx,o.hz),Math.PI,rk));K.g.position.y=bbFloor(o.x,o.z);if(rk>.5)bbSide(K,sk,clamp(vk/.5,0,1));else bbGait(K,sk,vk);
    bbPlace(G,o2.x,o2.z,bbL(Math.atan2(o2.hx,o2.hz),Math.PI,rg));G.g.position.y=bbFloor(o2.x,o2.z);if(rg>.5)bbSide(G,sg2,clamp(vg/.5,0,1));else bbGait(G,sg2,vg);
    {const sd=Math.max(0,sk+.55-.9),vd=sk>.35?vk:0,rd=1-ss(W.koRow+.55-.3,W.koRow+.55+.2,sd);bbRAt(W.doR,sd,bbRo3);bbPlace(Dd,bbRo3.x,bbRo3.z,bbL(Math.atan2(bbRo3.hx,bbRo3.hz),Math.PI,rd));Dd.g.position.y=bbFloor(bbRo3.x,bbRo3.z);if(rd>.5)bbSide(Dd,sd,clamp(vd/.5,0,1));else bbGait(Dd,sd,vd);}
    if(t>=262.2)hold=1;}
  /* holding hands: the grown-up is always on the kid's left, so it is the kid's left hand (aP) in her right (aM) */
  if(hold){G.aM.rotation.set(0,0,-.32);G.eM.rotation.set(-.1,0,0);G.g.updateMatrixWorld(true);bbHandW(G,-1,bbV9);bbIKW(K,1,bbV9.x,bbV9.y,bbV9.z,.6,-.3,-.3);}
  /* the cap and the foam finger */
  W.kcap.visible=t>=16.9;W.kfin.visible=t>=20.6;}
/* in our seats: cheering, clapping, waving, pointing, standing, the stretch, peanuts, the glove */
function bbSeatedArms(t,K,G,kSit,gSit,st,Dd){const W=BBS.W,P=BBPI;
  const cheer=bbWin(t,BBCHEER)+(t>=W.T['@p5h']&&t<W.T['@p5h']+3.2?1:0),clap=Math.max(bbWin(t,[[204.6,208.6],[W.T['@p5h']+3,W.T['@p5h']+6.6]]),ss(0,.15,t-BBS.clapT)-ss(1.1,1.4,t-BBS.clapT)),
    wave=Math.max(bbWin(t,[[169.8,181.2],[213.4,216.9]]),ss(0,.2,t-BBS.waveT)-ss(1.4,1.8,t-BBS.waveT)),toes=bbWin(t,[[217.2,220.5]],.5),wig=bbWin(t,[[220.8,222.3]]);
  /* the kid (shoulders at y .26, x +-.14) */
  let lx=.1,ly=0,lz=.2,rx=-.1,ry=0,rz=.2;
  if(st>.5&&!toes&&!wave&&!cheer){lx=.16;ly=-.06;lz=.04;rx=-.16;ry=-.06;rz=.04;}
  for(let i=0;i<BBPOINT.length;i++){const q=BBPOINT[i],k=ss(q[0],q[0]+.4,t)-ss(q[1]-.4,q[1],t);if(k>0){rx=bbL(rx,q[2],k);ry=bbL(ry,q[3],k);rz=bbL(rz,q[4],k);}}
  if(cheer>0){const w=Math.sin(t*9)*.07;lx=bbL(lx,.2+w,cheer);ly=bbL(ly,.6,cheer);lz=bbL(lz,.08,cheer);rx=bbL(rx,-.2+w,cheer);ry=bbL(ry,.62,cheer);rz=bbL(rz,.08,cheer);}
  if(wave>0){const w=Math.sin(t*5)*.14;lx=bbL(lx,.18+w,wave);ly=bbL(ly,.6,wave);lz=bbL(lz,.04,wave);rx=bbL(rx,-.18+w,wave);ry=bbL(ry,.6,wave);rz=bbL(rz,.04,wave);}
  if(clap>0){const c=.025+.05*(.5+.5*Math.sin(t*15));lx=bbL(lx,c,clap);ly=bbL(ly,.2,clap);lz=bbL(lz,.24,clap);rx=bbL(rx,-c,clap);ry=bbL(ry,.2,clap);rz=bbL(rz,.24,clap);}
  if(toes>0){K.torso.rotation.x=.85*toes;K.lP.rotation.x+=-.15*toes;K.kP.rotation.x+=.35*toes;K.kM.rotation.x+=.35*toes;K.lM.rotation.x+=-.15*toes;bbFeet(K);lx=bbL(lx,.12,toes);ly=bbL(ly,-.12,toes);lz=bbL(lz,.22,toes);rx=bbL(rx,-.12,toes);ry=bbL(ry,-.12,toes);rz=bbL(rz,.22,toes);}
  if(wig>0){K.torso.rotation.z=Math.sin(t*11)*.16*wig;G.torso.rotation.z=Math.sin(t*9+1)*.1*wig;}
  if(st>0&&cheer>0)K.g.position.y+=Math.abs(Math.sin(t*7))*.05*cheer*st;
  bbIK(K,1,lx,ly,lz,.6,-.4,-.2);bbIK(K,-1,rx,ry,rz,-.6,-.4,-.2);
  /* peanuts: the bag comes to the grown-up; the kid reaches in and munches */
  const eat=bbWin(t,[[184.2,187.6]],.3);if(eat>0){const c=(t-184.2)%1.1/1.1,k=ss(0,.35,c)-ss(.5,.85,c);bbV9.copy(W.bag.position);K.g.updateMatrixWorld(true);K.torso.worldToLocal(bbV9);bbIK(K,1,bbL(bbL(lx,bbV9.x,eat),.02,k),bbL(bbL(ly,bbV9.y+.05,eat),.48,k),bbL(bbL(lz,bbV9.z,eat),.16,k),.6,-.5,0);}
  /* the glove: up when the ball comes (or as soon as the button is tapped), and the catch */
  const pf=P.pf,u=t-pf.u0,gT=Math.min(BBS.gloveT,pf.u0+3.8),up=ss(gT,gT+.35,t)*(1-ss(pf.u0+5.6,pf.u0+6.4,t));
  if(up>0&&u<6.5){if(u>3.5&&u<4.2){bbSegPos(pf.segs[3],u,bbV8);bbIKW(K,1,bbV8.x,bbV8.y,bbV8.z,.6,-.4,0);}else if(u>=4.2){bbIKW(K,1,pf.kg.x,pf.kg.y,pf.kg.z,.6,-.4,0);}else bbIK(K,1,bbL(lx,.12,up),bbL(ly,.62,up),bbL(lz,.22,up),.6,-.4,0);}
  if(u>=4.2&&u<8.6){const k=ss(4.6,5.2,u)-ss(7.8,8.6,u);if(k>0)bbIK(K,1,bbL(.12,.08,k),bbL(.62,.42,k),bbL(.22,.3,k),.6,-.4,0);}
  W.kglove.visible=t>=pf.u0-1.8&&t<pf.u0+8.8;W.kglove.scale.setScalar(Math.max(.01,ss(pf.u0-1.8,pf.u0-1.3,t)*(1-ss(pf.u0+8.3,pf.u0+8.8,t))));
  /* the kid's head follows the ball when it flies (up, up, up... down, down, down) */
  if(BBS.ballOn&&BBS.play&&BBS.play.segs){const sg=BBS.play.segs[BBS.bseg];if(sg&&sg.ty==='f'&&BBS.u>1.55){K.g.updateMatrixWorld(true);bbV7.copy(BBS.ballRaw);K.torso.worldToLocal(bbV7);const yw=Math.atan2(bbV7.x,bbV7.z),pt=Math.atan2(bbV7.y-.5,Math.hypot(bbV7.x,bbV7.z));K.head.rotation.y=clamp(yw,-1,1);K.head.rotation.x=-clamp(pt,-.35,.75);}}
  /* the grown-up: claps along, stands up with everyone, catches the peanuts */
  const gcl=Math.max(cheer,clap);let glx=.13,gly=0,glz=.28,grx=-.13,gry=0,grz=.28;
  if(st>.5&&!wave){glx=.2;gly=-.1;glz=.05;grx=-.2;gry=-.1;grz=.05;}
  if(gcl>0){const c=.03+.06*(.5+.5*Math.sin(t*13+1));glx=bbL(glx,c,gcl);gly=bbL(gly,.3,gcl);glz=bbL(glz,.34,gcl);grx=bbL(grx,-c,gcl);gry=bbL(gry,.3,gcl);grz=bbL(grz,.34,gcl);}
  if(wave>0&&t>213&&t<217){glx=bbL(glx,.15,wave);gly=bbL(gly,1.0,wave);glz=bbL(glz,0,wave);grx=bbL(grx,-.15,wave);gry=bbL(gry,1.0,wave);grz=bbL(grz,0,wave);}
  if(toes>0){G.torso.rotation.x=1.0*toes;glx=bbL(glx,.12,toes);gly=bbL(gly,-.3,toes);glz=bbL(glz,.3,toes);grx=bbL(grx,-.12,toes);gry=bbL(gry,-.3,toes);grz=bbL(grz,.3,toes);}
  bbIK(G,1,glx,gly,glz,.6,-.4,-.2);
  /* Dad does the same as Mom (no peanut bag) */
  if(Dd){if(toes>0)Dd.torso.rotation.x=1.0*toes;if(wig>0)Dd.torso.rotation.z=Math.sin(t*10+2)*.1*wig;bbIK(Dd,1,glx,gly,glz,.6,-.4,-.2);bbIK(Dd,-1,grx,gry,grz,-.6,-.4,-.2);}
  const bag=bbWin(t,[[183.2,188.2]],.25);if(bag>0&&t<183.95){G.g.updateMatrixWorld(true);bbV9.copy(W.bag.position);G.torso.worldToLocal(bbV9);bbIK(G,-1,bbL(grx,bbV9.x,bag),bbL(gry,bbV9.y,bag),bbL(grz,bbV9.z,bag),-.6,-.4,0);}
  else if(bag>0)bbIK(G,-1,bbL(grx,-.24,bag),bbL(gry,.04,bag),bbL(grz,.36,bag),-.6,-.4,0);else bbIK(G,-1,grx,gry,grz,-.6,-.4,-.2);}

/* the street: fans in their lanes, the hot-dog man calling out, the cap seller, the ticket scanner */
function bbStreet(t){const W=BBS.W;if(t>=BBT.TU)return;
  W.fans.forEach((f,i)=>{const L=76,x=((f.ph*4.3+t*1.25*(f.m.scale.x<.9?.9:1))%L)*f.dir;const xx=f.dir>0?-38+((x%L)+L)%L:38-((-x%L)+L)%L;f.m.position.set(xx,Math.abs(Math.sin(t*6.5+i))*.035,f.z);f.m.rotation.set(0,f.dir>0?Math.PI/2:-Math.PI/2,Math.sin(t*6.5+i)*.04);});
  const V=W.vendor;bbPlace(V,8,.72,0);V.g.position.y=0;const cl=ss(4.2,4.6,t)-ss(7.4,7.9,t);if(cl>0)bbIK(V,-1,bbL(-.2,-.26,cl),bbL(.05,.75+Math.sin(t*7)*.06,cl),bbL(.1,.15,cl),-.6,-.2,0);
  const S=W.seller;bbPlace(S,-4,.82,0);S.g.position.y=0;const hc=ss(11.2,11.8,t)-ss(15.8,16.1,t),hf=ss(17.4,18.0,t)-ss(19.6,19.9,t),th=ss(15.8,16.1,t)-ss(16.3,16.8,t)+ss(19.6,19.9,t)-ss(20.1,20.6,t);
  bbIK(S,-1,-.18,bbL(.1,.55,Math.max(hc,hf))+th*.2,bbL(.15,.38,Math.max(hc,hf))+th*.2,-.6,-.3,0);
  const U=W.usher;bbPlace(U,-13.55,1.35,Math.PI/2);U.g.position.y=0;const sc=ss(24.0,24.4,t)-ss(25.2,25.8,t);if(sc>0)bbIK(U,-1,-.05,bbL(.0,.3,sc),bbL(.1,.42,sc),-.6,-.3,0);}
/* the flying cap and foam finger (from the seller's hand to the kid), and the peanut bag */
function bbHandoffs(t){const W=BBS.W;W.fcap.visible=W.ffin.visible=false;if(t>=BBT.TU)return;
  const fly=(obj,from,to,a,b,hld)=>{if(t<hld||t>=b)return;obj.visible=true;bbHandW(W.seller,-1,bbV);if(t<a){obj.position.copy(bbV);obj.position.y+=.08;obj.quaternion.set(0,0,0,1);return;}
    to.getWorldPosition(bbV2);to.getWorldQuaternion(bbQ);const e=ss(a,b,t);obj.position.lerpVectors(bbV,bbV2,e);obj.position.y+=Math.sin(e*Math.PI)*.7;obj.quaternion.set(0,0,0,1).slerp(bbQ,e);};
  fly(W.fcap,null,W.kcap,16.0,16.9,11.6);fly(W.ffin,null,W.kfin,19.8,20.6,17.6);}
function bbBag(t){const W=BBS.W,b=W.bag,V=W.pvend,G=W.grown;b.visible=false;if(t<181.2||t>=188.4)return;
  if(t<182.6){bbHandW(V,-1,b.position);b.visible=V.g.visible;return;}
  G.g.updateMatrixWorld(true);bbHandW(G,-1,bbV2);if(t<183.8){bbHandW(V,-1,bbV);const e=(t-182.6)/1.2,k=ss(0,.08,e);const px=bbL(BBGX,BBGX+.12,e),py=bbL(6.75,8.25,e)+1.4*4*e*(1-e),pz=bbL(29.75,32.55,e);b.position.set(bbL(bbV.x,px,k),bbL(bbV.y,py,k),bbL(bbV.z,pz,k));
    if(e>.85){const k2=ss(.85,1,e);b.position.lerp(bbV2,k2);}b.rotation.set(e*6,e*3,0);b.visible=true;return;}
  b.position.copy(bbV2);b.rotation.set(0,0,0);b.visible=true;}
/* Lucky the Lobster dances on the home dugout roof */
function bbLucky(t){const W=BBS.W,D=W.lucky,on=(t>=BBT.SW2&&t<182.2)||(t>=W.T['@hrh']-1&&t<BBT.Z+9);D.g.visible=on;if(!on)return;const dg=W.dug[0],x=dg.cx+dg.nx*.5,z=dg.cz+dg.nz*.5;
  bbPlace(D,x,z,bbFace(x,z,1.4,33));D.g.position.y=dg.top;const b=t*2.2,s=Math.sin(b*Math.PI),k=t<182.2?ss(BBT.SW2+1.6,BBT.SW2+2.4,t):1,up=bbWin(t,[[173.6,176.9]]),low=bbWin(t,[[177.3,180.6]]),spin=bbWin(t,[[171.0,172.9]],.2);
  D.g.rotation.y+=spin*((t-171.0)*Math.PI*1.05);D.g.position.y+=Math.abs(s)*.1*k*(1-low);D.torso.rotation.z=s*.15*k;D.lP.rotation.z=Math.max(0,s)*.35*k;D.lM.rotation.z=-Math.max(0,-s)*.35*k;
  const ay=bbL(bbL(.1,.45+.1*s,k),.95,up),ax=.32+.1*s*k;bbIK(D,1,ax,ay,.28,.7,-.3,0);bbIK(D,-1,-ax,bbL(bbL(.1,.45-.1*s,k),.95,up),.28,-.7,-.3,0);
  if(low>0){bbSquat(D,.75*low);D.torso.rotation.x=.3*low;bbIK(D,1,.3,-.15,.35,.7,-.3,0);bbIK(D,-1,-.3,-.15,.35,-.7,-.3,0);}
  if(D.head)D.head.rotation.z=Math.sin(b*Math.PI*.5)*.2*k;}
/* the peanut seller comes up out of the ramp tunnel, tosses a bag, and goes back down */
function bbPeanut(t){const W=BBS.W,V=W.pvend;V.g.visible=false;if(t<176.0||t>=189.2)return;let o;
  if(t<182.0){const R=W.vR,e=bbTrap(t-176.0,5.6,R.L,1);o=bbAlong(V,R,e,bbTrapV(t-176.0,5.6,R.L,1));if(t>181.4)V.g.rotation.y=bbL(V.g.rotation.y,0,ss(181.4,182.0,t));}
  else if(t<184.4){bbPlace(V,BBGX,29.4,0);const k=ss(182.1,182.6,t)-ss(183.0,183.6,t);bbIK(V,-1,-.15,bbL(.1,.55,k),bbL(.2,.45,k),-.6,-.3,0);bbIK(V,1,.18,.15,.3,.6,-.4,0);}
  else{const R=W.vR2,e=bbTrap(t-184.4,4.6,R.L,1);o=bbAlong(V,R,e,bbTrapV(t-184.4,4.6,R.L,1));}
  V.g.position.y=bbFloor(V.g.position.x,V.g.position.z)+(V.dr?-V.dr:0);if(V.g.position.z>34.6)V.g.visible=false;}

/* ---------- the ball: in a hand or glove, or flying; a faint trail when it is fast ---------- */
function bbBall(t){const W=BBS.W,b=W.ball,P=BBS.play;b.visible=false;W.trail.visible=false;BBS.ballY=-1;if(t<BBT.TU||!BBS.ballOn)return;const F=W.team[t<BBT.SW1||(t>=BBT.SW2&&t<BBT.SW3)?'B':'G'].f;
  if(!P||BBS.bseg<0){if(t>=71&&t<79){bbHandW(F[0],-1,b.position);const f=((t-71)%1.4)/1.4;b.position.y+=.06+1.15*4*f*(1-f);}else{bbHandW(F[0],1,b.position);}b.visible=true;BBS.ballY=b.position.y;return;}
  const u=BBS.u,S=P.segs,i=BBS.bseg,sg=S[i],hp=(s,o)=>{const D=bbWho(P,s.who);return D?bbHandW(D,s.sd,o):o.set(0,-9,0);};
  if(sg.ty==='x')return;
  if(sg.ty==='h'){hp(sg,b.position);if(i>0&&S[i-1].ty!=='h'&&u-sg.a<.12){bbSegPos(S[i-1],S[i-1].b,bbV2);b.position.lerpVectors(bbV2,b.position,ss(0,.12,u-sg.a));}}
  else{b.position.copy(BBS.ballRaw);if(i>0&&S[i-1].ty==='h'&&u-sg.a<.1){hp(S[i-1],bbV2);b.position.lerpVectors(bbV2,BBS.ballRaw,ss(0,.1,u-sg.a));}
    /* the trail: a few earlier points on the same path */const sp=bbV3.copy(sg.p1).sub(sg.p0).length()/(sg.b-sg.a);if(sp>7){const tm=W.trail,dm=BBDM;for(let k=0;k<6;k++){const uu=Math.max(sg.a,u-(k+1)*.028);bbSegPos(sg,uu,dm.position);dm.scale.setScalar(1-k*.14);dm.updateMatrix();tm.setMatrixAt(k,dm.matrix);}tm.instanceMatrix.needsUpdate=true;tm.visible=true;}}
  b.visible=true;BBS.ballY=b.position.y;b.rotation.x+=.3;b.rotation.y+=.17;}
const BBDM=new THREE.Object3D();
/* ---------- soft shadows under everyone (and under the ball when it is over the field) ---------- */
function bbShadows(){const W=BBS.W,m=W.shad,dm=BBDM;let n=0;dm.rotation.set(0,0,0);
  const put=(x,y,z,s)=>{if(n>=48)return;dm.position.set(x,y+.025,z);dm.scale.set(s,1,s);dm.updateMatrix();m.setMatrixAt(n++,dm.matrix);};
  for(let i=0;i<W.all.length;i++){const D=W.all[i],g=D.g;if(!g.visible||!g.parent.visible)continue;const off=g.parent===W.street?BBOX:0,x=g.position.x+off,z=g.position.z;
    let y=g.parent===W.street||(BBS.t<BBT.TU)?0:(z>BBZ0+.5?bbFloor(x,z):(D===W.lucky?W.dug[0].top-.02:bbGY(x,z)));put(x,y,z,D===W.kid?.55:D===W.lucky?1.25:.95);}
  if(W.ball.visible&&W.ball.position.z<BBZ0-1&&W.ball.position.y<40){const b=W.ball.position;put(b.x,bbGY(b.x,b.z),b.z,.28+Math.min(.5,b.y*.02));}
  for(let i=n;i<48;i++){dm.position.set(0,-50,0);dm.scale.set(.001,1,.001);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);}m.instanceMatrix.needsUpdate=true;}
/* ---------- the crowd: standing up together, bouncing and waving when they cheer ---------- */
function bbCheerK(t){const T=BBS.W.T;return Math.min(1,bbWin(t,BBCHEER)+bbWin(t,[[T['@p5h']-.2,T['@p5h']+4.5]])+.55*bbWin(t,[[169.8,181.2],[209.8,221.2]])+.4*bbWin(t,[[203.4,208.6]]));}
function bbCrowd(t){const W=BBS.W,c=W.crowd;if(!c)return;const st=bbStandK(t),ch=bbCheerK(t),quiet=st<.001&&ch<.001;if(quiet&&c.k===0)return;c.k=quiet?0:1;
  const A=[c.ib.instanceMatrix.array,c.ih.instanceMatrix.array,c.ic.instanceMatrix.array],aa=c.ia.instanceMatrix.array;
  for(let i=0;i<c.n;i++){const ph=c.ph[i],si=quiet?0:bbStandK(t-ph*.11),y=c.base[i]+.45*si+(quiet?0:ch*Math.abs(Math.sin(t*6.5+ph))*.09),o=i*16+13;A[0][o]=y;A[1][o]=y;A[2][o]=y;if(i%3===0)aa[(i/3)*16+13]=y+Math.sin(t*5+ph)*.05;}
  c.ib.instanceMatrix.needsUpdate=c.ih.instanceMatrix.needsUpdate=c.ic.instanceMatrix.needsUpdate=c.ia.instanceMatrix.needsUpdate=true;c.ia.visible=ch>.25;}
/* ---------- fireworks over the Monster, and the flag flying ---------- */
const BBFWC=[[-48,30,-94],[-30,36,-104],[-60,32,-80],[-40,40,-97],[-20,32,-112]],BBFWK=['#ff4a4a','#ffffff','#4aa0ff','#ffd23f','#ff6ad5'];
function bbFx(t){const W=BBS.W,T=W.T,fw=W.fw,pa=fw.geometry.attributes.position.array,ca=fw.geometry.attributes.color.array,dir=fw.userData.dir;let any=false;
  const sets=[[233.9,234.5,235.2,235.9,236.8],[T['@hrh']+.2,T['@hrh']+.8,T['@hrh']+1.5,T['@hrh']+2.3,T['@hrh']+3.1]];
  for(let b=0;b<5;b++){let tau=-1;for(let s=0;s<2;s++){const x=t-sets[s][b];if(x>=0&&x<2.3)tau=x;}const c=BBFWC[b],col=BBFWK[b],cc=BBS.fwc||(BBS.fwc=BBFWK.map(C)),k=cc[b];
    if(tau>=0)any=true;const fade=tau<0?0:Math.pow(1-tau/2.3,1.4),R=23*(1-Math.exp(-3*Math.max(0,tau)));
    for(let j=0;j<90;j++){const i=b*90+j;pa[i*3]=c[0]+dir[i*3]*R;pa[i*3+1]=c[1]+dir[i*3+1]*R-1.3*tau*tau;pa[i*3+2]=c[2]+dir[i*3+2]*R;ca[i*3]=k.r*fade;ca[i*3+1]=k.g*fade;ca[i*3+2]=k.b*fade;}
    const s0=sets[0][b],s1=sets[1][b];if((BBS.lt0<s0&&t>=s0)||(BBS.lt0<s1&&t>=s1))bbBoom(0);}
  BBS.lt0=t;fw.visible=any;if(any){fw.geometry.attributes.position.needsUpdate=true;fw.geometry.attributes.color.needsUpdate=true;}
  if(W.redSeat)W.redSeat.scale.setScalar(1+.45*bbWin(t,[[81.8,86.4]],.4)*(.6+.4*Math.sin(t*6)));
  if(t>=BBT.TU&&W.flag){const a=W.flag.geometry.attributes.position.array,b0=W.flagB;for(let i=0;i<a.length;i+=3){const x=b0[i];a[i+2]=Math.sin(x*1.1-t*4.2)*.32*(x/7)+Math.sin(x*2.3-t*6+b0[i+1])*.06*(x/7);}W.flag.geometry.attributes.position.needsUpdate=true;}}

/* ---------- the smoothing net ----------
   Poses are worked out fresh each frame from the story clock. Whatever the frame rate, no joint, body or turn
   may jump between two frames: each moves at most a set speed toward its target (on quaternions, so no gimbal flips).
   It lets go completely on a skip, a section change, or when a body is moved a long way (a cut). */
const BBQS=new THREE.Quaternion();
function bbSmooth(t){const W=BBS.W,dt=t-BBS.lt,snap=BBS.snap||!(dt>=0&&dt<.26);BBS.lt=t;BBS.snap=false;
  for(let i=0;i<W.all.length;i++){const D=W.all[i],g=D.g;if(!g.visible||!g.parent.visible){D.svOk=false;continue;}const J=D.J,q=D.sq,p=D.sp;
    if(snap||!D.svOk||Math.hypot(g.position.x-p[0],g.position.z-p[2])>1.6){p[0]=g.position.x;p[1]=g.position.y;p[2]=g.position.z;for(let j=0;j<J.length;j++){const Q=J[j].quaternion;q[j*4]=Q.x;q[j*4+1]=Q.y;q[j*4+2]=Q.z;q[j*4+3]=Q.w;}D.svOk=true;continue;}
    const mp=14*dt;for(let k=0;k<3;k++){const c=k===0?'x':k===1?'y':'z',d=clamp(g.position[c]-p[k],-mp,mp);p[k]+=d;g.position[c]=p[k];}
    for(let j=0;j<J.length;j++){const Q=J[j].quaternion,o=j*4;BBQS.set(q[o],q[o+1],q[o+2],q[o+3]);let d=Math.abs(BBQS.dot(Q));d=Math.min(1,d);const ang=2*Math.acos(d),mx=BBVL[j]*dt;
      if(ang>mx&&ang>1e-4){BBQS.slerp(Q,mx/ang);Q.copy(BBQS);}q[o]=Q.x;q[o+1]=Q.y;q[o+2]=Q.z;q[o+3]=Q.w;}}}

/* =====================================================================
   THE CAMERA: each shot is a pure function of the story clock; between shots it glides
   ===================================================================== */
const BBSH=[[0,'stWide',0],[4.0,'stFollow',2.2],[10.4,'stStand',2.0],[20.6,'stGate',2.2],
  [26.6,'tun',0],[30.4,'reveal',2.6],[38.4,'rows',2.4],[50.2,'kidSeat',2.2],
  [54.6,'monster',2.6],[60.6,'score',2.4],[66.0,'diamond',2.8],[71.0,'base',2.2],[73.6,'ball',1.8],[76.2,'left',2.4],[79.4,'right',2.2],[82.2,'redseat',-1],
  [86.8,'kidFront',-1],[89.6,'flag',-1],[93.2,'kidSeat',-1],[95.6,'pitch',2.4],
  [104.5,'ballcam',1.4],[109.4,'kidFront',-1],[111.6,'pitch',2.0],[117.0,'infield',1.4],[120.6,'kidFront',1.4],[122.2,'pitch',1.6],[127.4,'kidSeat',1.6],
  [131.2,'kidFront',1.6],[134.8,'pitch',2.2],[142.3,'run1',1.4],[146.8,'pitch',2.0],[153.1,'wall',1.4],[156.0,'bases',-1],['@p5h-.6','home',1.4],['@p5s-.3','score',-1],
  [169.4,'mascot',-1],[181.2,'snack',2.0],[186.6,'kidSeat',2.0],[192.6,'snack',1.6],[197.6,'kidFront',1.8],[199.6,'score',-1],[204.4,'kidFront',-1],[209.6,'stretch',1.6],
  [222.6,'pitch',2.4],[230.3,'hrball',1.4],[234.2,'fireworks',-1],[235.8,'trot',1.8],['@hrh-.8','home',1.4],['@hrw-.2','celebrate',2.0],['@hrw+2.6','kidFront',2.0],[254.6,'walkout',2.4]];
const BBC={tall:false,asp:1.8,th:.5};
function bbFit(w){return w/(2*BBC.th*BBC.asp);}
function bbShot(n,t,P,L){const W=BBS.W,tl=BBC.tall,K=W.kid.g.position,tp=(a,b)=>tl?b:a;
  switch(n){
  case 'stWide':P.set(BBOX+3,tp(3.6,5.2),tp(21.5,22.8));L.set(BBOX-5,5.6,0);break;
  case 'stFollow':P.set(K.x-tp(5.4,7.4),tp(2.7,3.4),K.z+tp(3.0,3.6));L.set(K.x-.4,1.0,K.z-.8);break;
  case 'stStand':P.set(BBOX-1.2,tp(2.4,3.0),tp(7.9,8.2));L.set(BBOX-4,1.25,2.6);break;
  case 'stGate':P.set(BBOX-5.6,tp(2.9,3.6),tp(7.9,8.2));L.set(BBOX-10.4,1.5,.5);break;
  case 'tun':{const cz=Math.min(49.2,K.z+3.2);P.set(-2.75,bbFloorH(-3.1,cz)+1.65,cz);L.set(-3.1,BBWY+1.3,K.z-9);break;}
  case 'reveal':P.set(-2.6,BBWY+2.3,tp(31.9,32.6));L.set(-1,2.0,-30);break;
  case 'rows':P.set(K.x-tp(3.0,3.6),K.y+tp(2.3,3.0),tp(29.7,29.2));L.set(K.x+.4,K.y+.45,K.z+.3);break;
  case 'kidSeat':P.set(BBKX+.5,tp(9.45,10.2),tp(35.5,36.6));L.set(-1.2,1.0,-28);break;
  case 'kidFront':P.set(BBKX+.45,8.0,tp(31.15,30.55));L.set(BBKX-.15,7.62,BBSZ);break;
  case 'stretch':P.set(BBKX-.1,8.5,tp(30.3,29.5));L.set(BBKX-.3,7.75,BBSZ);break;
  case 'snack':P.set(tp(-.3,-.9),tp(8.9,9.2),tp(31.0,30.4));L.set(1.35,7.55,32.6);break;
  case 'walkout':P.set(-1.0,tp(9.6,11.0),tp(24.2,22.4));L.set(K.x,K.y+.6,K.z);break;
  case 'monster':P.set(2,tp(6,10),tp(-6,8));L.set(-47,6.5,-87);break;
  case 'score':{const S=W.sbPos,M=W.mon,d=Math.max(15,bbFit(24));P.set(S[0]+M.nx*d,5.6,S[2]+M.nz*d);L.set(S[0],S[1],S[2]);break;}
  case 'diamond':P.set(0,tp(44,70),tp(-8,-6));L.set(0,0,-20.5);break;
  case 'base':P.set(tp(18.1,17.6),tp(.95,1.2),tp(-17.4,-16.6));L.set(19.4,.1,-19.4);break;
  case 'ball':P.set(tp(2.0,2.6),2.3,tp(-14.6,-13.2));L.set(0,2.4,-18);break;
  case 'left':P.set(BBKX+.4,9.3,34.8);L.set(-55,8,-80);break;
  case 'right':P.set(BBKX+.4,9.3,34.8);L.set(60,4,-85);break;
  case 'redseat':{const R=W.redPos;P.set(R[0]-tp(4.4,6),R[1]+2.2,R[2]+tp(5.4,7.5));L.set(R[0],R[1],R[2]);break;}
  case 'flag':{const F=W.flagPos;P.set(F[0]-5,26,F[2]+tp(38,52));L.set(F[0],F[1],F[2]);break;}
  case 'pitch':P.set(1.1,tp(3.3,5.0),tp(-25.5,-33));L.set(-.35,1.1,0);break;
  case 'ballcam':{const B=BBS.ballY>=0?W.ball.position:bbV4.set(0,1,0),l=Math.hypot(B.x,B.z)||1,d=tp(7,9);P.set(B.x-B.x/l*d+1.2,Math.max(2.2,B.y+1.0),B.z-B.z/l*d);L.copy(B);L.y-=.4;break;}
  case 'hrball':{const H=BBPI.hr,B=bbSegPos(H.segs[3],clamp(t-H.u0,1.6,6.6),bbV4),l=Math.hypot(B.x,B.z)||1,d=tp(8,11);P.set(B.x-B.x/l*d+1.5,Math.max(2.2,B.y+1.2),B.z-B.z/l*d);L.copy(B);break;}
  case 'infield':P.set(-3,tp(14,22),tp(15,22));L.set(4,0,-24);break;
  case 'run1':P.set(5,tp(7.5,11),tp(9,15));L.set(20,1,-28);break;
  case 'wall':{P.set(tp(-14,-10),tp(6.5,8),tp(-60,-52));const P5=BBPI.p5;bbSegPos(P5.segs[clamp(bbSegAt(P5,t-P5.u0),3,5)],t-P5.u0,L);L.lerp(bbV4.set(-8,1.2,-36),ss(4.5,5.6,t-P5.u0));break;}
  case 'bases':P.set(0,tp(22,36),tp(24,34));L.set(0,0,-21);break;
  case 'home':P.set(5.5,tp(2.1,2.8),tp(4.8,7.6));L.set(-.8,.9,-.8);break;
  case 'mascot':{const M=W.lucky.g.position,d=tp(6.5,9);P.set(M.x-.495*d-1.2,M.y+2.6,M.z+.868*d-1.5);L.set(M.x,M.y+1.2,M.z);break;}
  case 'fireworks':P.set(-6,tp(6,10),tp(-18,-6));L.set(-38,26,-95);break;
  case 'trot':{const R=W.team.B.h[0].g.position;P.set(R.x*.5,tp(11,16),R.z*.5+tp(18,26));L.set(R.x*.8,1,R.z*.8-2);break;}
  case 'celebrate':P.set(8.5,tp(3.8,5),tp(-5.5,-3));L.set(2.5,1.2,1.0);break;
  default:P.set(0,10,30);L.set(0,0,0);}}
const bbCA=new V3(),bbCL=new V3(),bbCP=new V3(),bbCK=new V3();
function bbCam(t){const asp=innerWidth/innerHeight;BBC.tall=asp<1;BBC.asp=asp;BBC.th=Math.tan((BBC.tall?67.6:52)*Math.PI/360);
  let i=0;for(let k=0;k<BBSH.length;k++)if(BBSH[k][0]<=t)i=k;const sh=BBSH[i],P=bbCP,L=bbCK;bbShot(sh[1],t,P,L);
  if(i!==BBS.sh&&BBS.sh>=0&&sh[2]<0&&BBS.sec===1&&typeof camDip==='function'&&!(BBS.cutAt>=sh[0]-.01&&BBS.cutAt<=t+.01))camDip();
  if(sh[2]>0&&i>0&&t<sh[0]+sh[2]&&!(BBS.cutAt>=sh[0]-.01&&BBS.cutAt<=t+.01)){const A=bbCA,AL=bbCL;bbShot(BBSH[i-1][1],t,A,AL);const e=ss(sh[0],sh[0]+sh[2],t);
    bbV.copy(AL).sub(A).normalize();bbV2.copy(L).sub(P).normalize();const yA=Math.atan2(bbV.x,bbV.z),yB=Math.atan2(bbV2.x,bbV2.z),pA=Math.asin(clamp(bbV.y,-1,1)),pB=Math.asin(clamp(bbV2.y,-1,1));
    const yw=yA+bbWrap(yB-yA)*e,pt=bbL(pA,pB,e),arc=Math.min(2.5,A.distanceTo(P)*.08);P.lerpVectors(A,P,e);P.y+=arc*Math.sin(Math.PI*e);L.set(P.x+Math.sin(yw)*Math.cos(pt)*5,P.y+Math.sin(pt)*5,P.z+Math.cos(yw)*Math.cos(pt)*5);}
  P.x+=Math.sin(t*.31)*.02;P.y+=Math.sin(t*.23)*.012;cam.position.copy(P);cam.up.set(0,1,0);cam.lookAt(L);BBS.W.sky.position.copy(cam.position);BBS.sh=i;}

/* ---------- HUD ---------- */
function bbHudUp(t){const b=bbBtnFor(t),k=b?b[2]+b[3]+b[4]:'';if(k!==BBS.btn){BBS.btn=k;const e=$('bbact');e.classList.toggle('hide',!b);if(b){e.firstChild.textContent=b[2];e.lastChild.textContent=b[3];e.setAttribute('aria-label',b[3]);}e.classList.toggle('pulse',!!b&&b[4]==='go');}
  const S=bbBoardAt(t),sk=S.g.join(',')+'|'+S.b.join(',')+'|'+S.gr+S.br+S.gh+S.bh+S.outs+S.k;if(sk!==BBS.sbK&&BBS.sbT){BBS.sbK=sk;bbBoardDraw(S);}
  const show=t>=49&&t<BBT.WO,outs=t>=BBT.PB&&t<BBT.SW1+.5,hk=(show?1:0)+'|'+S.gr+'|'+S.br+'|'+(outs?S.outs:-1);if(hk!==BBS.hudK){BBS.hudK=hk;const e=$('bbscore');e.style.opacity=show?1:0;
    e.innerHTML='<span class="g">GULLS</span><span class="n">'+S.gr+'</span><span class="b">BEACONS</span><span class="n">'+S.br+'</span>'+(outs?'<span class="o">OUTS '+'●●●'.slice(0,S.outs)+'○○○'.slice(0,3-S.outs)+'</span>':'');}}
/* ---------- sounds that follow the action ---------- */
function bbSound(t,dt){const W=BBS.W,P=BBS.play,u=BBS.u,lu=BBS.lu;
  const park=t>=BBT.TU,ch=park?bbCheerK(t):0;bbBedSet(park?(t<34?.02:.045+.17*ch):.03,park?650+800*ch:520);
  if(P&&P.id===BBS.lpid){if(lu<1.0&&u>=1.0)bbNoise(.1,.22,'bandpass',800,1.2);if(lu<1.6&&u>=1.6&&P.k!=='k')bbCrack();if(P.k==='k'&&lu<1.5&&u>=1.5)bbNoise(.14,.25,'bandpass',500,1.0);
    if(BBS.bseg!==BBS.lseg&&BBS.bseg>0&&P.segs[BBS.bseg].ty==='h'&&P.segs[BBS.bseg-1].ty!=='h'&&u-P.segs[BBS.bseg].a<.3)bbPop();}
  BBS.lpid=P?P.id:null;BBS.lu=u;BBS.lseg=BBS.bseg;
  if(park&&ch>.3){BBS.clapAcc+=dt;const iv=.06+.12*(1-ch);let g=0;while(BBS.clapAcc>iv&&g++<4){BBS.clapAcc-=iv;bbClapSnd(.04+.06*ch);}}else BBS.clapAcc=0;}

/* ---------- every frame ---------- */
function bbUpd(dt){if(!BBS.on||!BBS.built)return;const W=BBS.W;BBS.t+=dt;let t=BBS.t;
  while(BBS.ci<BBCUE.length&&BBCUE[BBS.ci][0]<=t)bbFire(BBCUE[BBS.ci++]);t=BBS.t;
  const sec=t<BBT.TU?0:1;if(sec!==BBS.sec){const first=BBS.sec<0;BBS.sec=sec;W.street.visible=sec===0;W.park.visible=sec===1;BBS.snap=true;if(!first&&typeof camDip==='function')camDip();}
  bbGame(t,false);bbFolks(t);bbStreet(t);bbLucky(t);bbPeanut(t);
  bbSmooth(t);W.scene.updateMatrixWorld();bbBatApply();bbHandoffs(t);bbBag(t);bbBall(t);bbCrowd(t);bbFx(t);bbShadows();bbCam(t);bbHudUp(t);bbMusic(t);bbSound(t,dt);
  if(t>=BBT.Z&&!BBS.fin){BBS.fin=true;const id=BBS.id;addStar(3);confetti();snd.fanfare();bbCap.flush();bbCapNow('🎉','Yay! What a great day at the ballpark!',7500);say('Yay! What a great day at the ballpark!');
    setTimeout(()=>{if(BBS.on&&BBS.id===id&&mode==='ballgame')setMode('menu');},8000);}}
