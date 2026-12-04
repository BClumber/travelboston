'use strict';
/* =====================================================================
   THE SECRET SHOW (mode 'theatre'): a golden ticket to The Grand Theatre
   to watch a little ballet of The Nutcracker. The point of it: practise
   sitting calmly at a show. Story and music are public domain; staging,
   sets, dances and lettering here are our own invention.
   Everything is a pure function of the story clock NUT.t, so the skip
   button and re-entering the mode are always clean.
   ===================================================================== */
const NUT={on:false,built:false,t:0,ci:0,id:0,sec:-1,scn:-1,give:1e9,shh:1e9,hands:1e9,clapT:-99,claps:0,bonus:0,met:-1,btn:'',fin:false,capT:0,bus:null,trk:[{},{}],clapAcc:0,br:false,asp:1.78,spx:0,spy:1.3,spz:-4,spk:0,camb:false,warm:0};
/* story clock (seconds): A arrive, B lobby, C hall, D lights down, E curtain, then the five dances, F the end, Z stars */
const NUTT={A:0,B:20,C:29,D:60,E:82,P:84,M:116,S:150,W:186,O:219,F:231,Y:251,Z:256};
const NUTSKIP=[20,29,60,82,110,144,176,216,231,251,256];
const NUTSY=1.0,NUTOX=300,NUTLX=-300;           /* stage floor height; where the street and the lobby sets live */
const NUTKX=-.3,NUTKZ=7.0,NUTKY=.28,NUTGX=.3;   /* the child's seat: row 3, seat 4 (and the grown-up beside) */
let nutW=null;
const nutM4=new THREE.Matrix4(),nutQ=new THREE.Quaternion(),nutE=new THREE.Euler(),nutV=new V3(),nutV2=new V3(),nutV3=new V3(),nutV4=new V3();
const nutL=(a,b,k)=>a+(b-a)*k;
/* smooth paths on the floor: a polyline with rounded corners, walked by distance (so feet never slide and nobody cuts a corner through a seat) */
function nutRoute(pts,r){const X=[],Z=[],S=[];let px=pts[0][0],pz=pts[0][1];X.push(px);Z.push(pz);S.push(0);
  const pt=(x,z)=>{const d=Math.hypot(x-px,z-pz);if(d<1e-6)return;X.push(x);Z.push(z);S.push(S[S.length-1]+d);px=x;pz=z;};
  const line=(x,z)=>{const n=Math.max(1,Math.ceil(Math.hypot(x-px,z-pz)/.05)),x0=px,z0=pz;for(let i=1;i<=n;i++)pt(x0+(x-x0)*i/n,z0+(z-z0)*i/n);};
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(i<pts.length-1&&r>0){const c=pts[i+1],d1=Math.hypot(b[0]-a[0],b[1]-a[1]),d2=Math.hypot(c[0]-b[0],c[1]-b[1]),rr=Math.min(r,d1*.45,d2*.45),
      p0=[b[0]+(a[0]-b[0])*rr/d1,b[1]+(a[1]-b[1])*rr/d1],p2=[b[0]+(c[0]-b[0])*rr/d2,b[1]+(c[1]-b[1])*rr/d2];line(p0[0],p0[1]);
      for(let k=1;k<=16;k++){const u=k/16,v=1-u;pt(v*v*p0[0]+2*u*v*b[0]+u*u*p2[0],v*v*p0[1]+2*u*v*b[1]+u*u*p2[1]);}}else line(b[0],b[1]);}
  return {X,Z,S,L:S[S.length-1]};}
function nutRAt(R,s,o){s=clamp(s,0,R.L);let lo=0,hi=R.S.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(R.S[m]<=s)lo=m;else hi=m;}const f=(s-R.S[lo])/Math.max(1e-6,R.S[hi]-R.S[lo]);
  o.x=nutL(R.X[lo],R.X[hi],f);o.z=nutL(R.Z[lo],R.Z[hi],f);const dx=R.X[hi]-R.X[lo],dz=R.Z[hi]-R.Z[lo],d=Math.hypot(dx,dz)||1;o.hx=dx/d;o.hz=dz/d;return o;}
const nutRo={x:0,z:0,hx:0,hz:1},nutRo2={x:0,z:0,hx:0,hz:1};
/* smoothstep and its rate, for walking speed (legs move only as fast as the body does) */
function nutDss(a,b,x){if(x<=a||x>=b)return 0;const u=(x-a)/(b-a);return 6*u*(1-u)/(b-a);}
/* the raked hall floor, with each step softened over a few centimetres so feet follow it */
function nutStepY(z){const f=(z-4.375)/1.05,n=Math.floor(f);return .14*clamp(n+ss(.8,1,f-n),0,11);}
/* walking legs from distance travelled; sideways shuffles along a row use the hips instead */
function nutWalk(D,dist,cyc,amp,fwd,side){const ph=dist/cyc*6.2832;if(fwd>.01)nutStep(D,ph,amp*fwd);if(side>.01){D.lP.rotation.z=Math.max(0,Math.sin(ph))*.32*amp*side;D.lM.rotation.z=-Math.max(0,-Math.sin(ph))*.32*amp*side;D.kP.rotation.x=Math.max(0,Math.sin(ph))*.25*amp*side;D.kM.rotation.x=Math.max(0,-Math.sin(ph))*.25*amp*side;}return ph;}
function nutRng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function nutRowZ(r){return 4.9+(r-1)*1.05;}
function nutRowY(r){return .14*(r-1);}
function nutFloorY(z){return .14*clamp(Math.floor((z-4.375)/1.05),0,11);}
function nutSeatX(i){return i<8?-2.1+i*.6:i<13?-(3.9+(i-8)*.6):3.9+(i-13)*.6;}

/* ---------- geometry baking: many coloured parts -> one mesh (one draw call) ---------- */
const NUTG={};
function nutGeo(){if(NUTG.box)return;NUTG.box=new THREE.BoxGeometry(1,1,1);NUTG.cyl=new THREE.CylinderGeometry(1,1,1,12);NUTG.sph=new THREE.SphereGeometry(1,12,9);NUTG.sphL=new THREE.SphereGeometry(1,8,6);NUTG.cone=new THREE.ConeGeometry(1,1,12);NUTG.tor=new THREE.TorusGeometry(1,.07,6,22);NUTG.cap=new THREE.SphereGeometry(1,12,7,0,6.2832,0,1.8);NUTG.smile=new THREE.TorusGeometry(1,.17,5,10,Math.PI);NUTG.hook=new THREE.TorusGeometry(1,.26,6,10,Math.PI);NUTG.tap={};
  NUTG.lit=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:0});NUTG.glow=new THREE.MeshBasicMaterial({vertexColors:true});}
function nutTap(rt,rb,seg){const k=rt+'|'+rb+'|'+(seg||12);return NUTG.tap[k]||(NUTG.tap[k]=new THREE.CylinderGeometry(rt,rb,1,seg||12));}
function nutPut(bag,geo,col,x,y,z,sx,sy,sz,rx,ry,rz){bag.push([geo,col,x||0,y||0,z||0,sx==null?1:sx,sy==null?1:sy,sz==null?1:sz,rx||0,ry||0,rz||0]);}
function nutBake(bag){let n=0;const gs=bag.map(p=>{const g=p[0].index?p[0].toNonIndexed():p[0].clone();nutM4.compose(nutV.set(p[2],p[3],p[4]),nutQ.setFromEuler(nutE.set(p[8],p[9],p[10])),nutV2.set(p[5],p[6],p[7]));g.applyMatrix4(nutM4);n+=g.attributes.position.count;return g;});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
  gs.forEach((g,i)=>{const k=g.attributes.position.count,c=C(bag[i][1]);pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);for(let j=0;j<k;j++){col[(o+j)*3]=c.r;col[(o+j)*3+1]=c.g;col[(o+j)*3+2]=c.b;}o+=k;g.dispose();});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('color',new THREE.BufferAttribute(col,3));return G;}
function nutMesh(bag,mat,parent){const m=new THREE.Mesh(nutBake(bag),mat||NUTG.lit);if(parent)parent.add(m);return m;}

/* ---------- a rounded, friendly figure: body, (head), two arms, two legs with knees ----------
   Front is +z. aP/lP are the limbs on the +x side, aM/lM on the -x side. */
function nutFig(o){nutGeo();const G=NUTG,L=o.L||.9,T=o.T||.5,R=o.R||.135,A=o.A||.58,W=o.W||.2,lr=o.lr||.062,ar=o.ar||.04,skin=o.skin||'#f1c9a5';
  const g=new THREE.Group(),torso=new THREE.Group();torso.position.y=L;g.add(torso);
  const b=[],hy=T+.05+R*.92,hb=o.headSep?[]:b,ho=o.headSep?0:hy;
  if(o.stripe){for(let i=0;i<4;i++)nutPut(b,G.cyl,i%2?o.stripe:o.top,0,T*(.125+i*.25),0,W*(.74+i*.035),T*.26,W*(.6+i*.02));}
  else nutPut(b,nutTap(.86,.7),o.top,0,T/2,0,W,T,W*(o.mouse?.95:.74));
  nutPut(b,G.sph,o.top,0,T-.015,0,W*.88,W*.42,W*.66);nutPut(b,G.sph,o.hip||o.leg||o.top,0,.02,0,W*.76,W*.5,W*.62);nutPut(b,G.cyl,skin,0,T+.03,0,.042,.12,.042);
  if(o.b==='tutu'){nutPut(b,nutTap(.3,1,16),o.bot,0,.0,0,.5,.1,.5);nutPut(b,nutTap(.25,1,16),o.bot2||'#ffffff',0,.05,0,.44,.03,.44);}
  if(o.b==='skirt')nutPut(b,nutTap(.45,1,14),o.bot,0,-L*.24+.03,0,W*1.9,L*.5,W*1.7);
  if(o.b==='long'){nutPut(b,nutTap(.4,1,14),o.bot,0,-L*.39+.03,0,W*2.1,L*.8,W*1.9);if(o.bot2)nutPut(b,nutTap(.97,1,14),o.bot2,0,-L*.76,0,W*2.12,L*.07,W*1.92);}
  if(o.b==='coat')nutPut(b,nutTap(.8,1,12),o.bot||o.top,0,-L*.27,0,W*1.06,L*.56,W*.86);
  if(o.btn)for(let i=0;i<3;i++)nutPut(b,G.sphL,o.btn,0,T*(.25+i*.25),W*.7,.022,.022,.014);
  if(o.belt)nutPut(b,G.cyl,o.belt,0,.07,0,W*.78,.05,W*.64);
  if(o.sash)nutPut(b,G.box,o.sash,0,T*.5,W*.66,.05,T*1.05,.02,0,0,.62);
  if(o.mouse){nutPut(b,G.cyl,'#f2a7b5',0,.12,-W*.95,.018,.55,.018,-1.0,0,0);nutPut(b,G.sph,'#e9e2dc',0,T*.42,W*.62,W*.62,T*.4,W*.3);}
  /* head */
  nutPut(hb,G.sph,skin,0,ho,0,R*.96,R*1.04,R);
  if(o.mouse){[-1,1].forEach(k=>{nutPut(hb,G.cyl,skin,k*R*.82,ho+R*.82,-R*.05,R*.6,.03,R*.6,Math.PI/2,0,0);nutPut(hb,G.cyl,'#f2a7b5',k*R*.82,ho+R*.82,-R*.05+.018,R*.4,.012,R*.4,Math.PI/2,0,0);});
    nutPut(hb,G.cone,skin,0,ho-R*.12,R*1.1,R*.42,R*.75,R*.42,Math.PI/2,0,0);nutPut(hb,G.sphL,'#f2779a',0,ho-R*.12,R*1.48,R*.15,R*.15,R*.15);}
  else{nutPut(hb,G.sphL,skin,0,ho-R*.08,R*.99,R*.12,R*.12,R*.1);[-1,1].forEach(k=>nutPut(hb,G.sphL,'#f0a090',k*R*.6,ho-R*.24,R*.76,R*.2,R*.15,R*.08));}
  [-1,1].forEach(k=>nutPut(hb,G.sphL,'#2a1c14',k*R*.36,ho+R*.1,R*.9,R*.13,R*.16,R*.08));
  if(o.smile)nutPut(hb,G.smile,'#a8443f',0,ho-R*.3,R*.9,R*.3,R*.3,R*.3,0,0,Math.PI);
  if(o.hair){nutPut(hb,G.cap,o.hair,0,ho+R*.03,-R*.02,R*1.05,R*1.1,R*1.07,-.42,0,0);
    if(o.hs==='bun')nutPut(hb,G.sph,o.hair,0,ho+R*.8,-R*.72,R*.42,R*.42,R*.42);
    if(o.hs==='long')nutPut(hb,G.sph,o.hair,0,ho-R*.45,-R*.72,R*.9,R*1.25,R*.5);
    if(o.hs==='tuft')for(let i=0;i<5;i++)nutPut(hb,G.sphL,o.hair,(i-2)*R*.24,ho+R*.74-Math.abs(i-2)*R*.07,R*.6-Math.abs(i-2)*R*.1,R*.24,R*.13,R*.2);
    dcHairX(hb,o,ho,R,nutPut,G);}
  const hat=o.hat;
  if(hat==='shako'){nutPut(hb,G.cyl,'#17171c',0,ho+R*1.45,0,R*.82,R*1.3,R*.82);nutPut(hb,G.cyl,'#e2b53a',0,ho+R*.95,0,R*.86,R*.2,R*.86);nutPut(hb,G.sph,o.plume||'#e23d3d',0,ho+R*2.25,0,R*.3,R*.42,R*.3);nutPut(hb,G.cyl,'#17171c',0,ho+R*.84,R*.5,R*.7,.02,R*.6);}
  if(hat==='crown'){nutPut(hb,nutTap(1,.82),'#f2c230',0,ho+R*1.08,0,R*.66,R*.42,R*.66);for(let i=0;i<6;i++){const a=i/6*6.2832;nutPut(hb,G.cone,'#f2c230',Math.sin(a)*R*.58,ho+R*1.48,Math.cos(a)*R*.58,R*.16,R*.4,R*.16);nutPut(hb,G.sphL,i%2?'#e23d3d':'#39b6ff',Math.sin(a)*R*.58,ho+R*1.72,Math.cos(a)*R*.58,R*.09,R*.09,R*.09);}}
  if(hat==='tiara'){for(let i=-2;i<=2;i++)nutPut(hb,G.cone,o.hatC||'#e9eef7',i*R*.24,ho+R*(1.12-Math.abs(i)*.09),R*(.52-Math.abs(i)*.07),R*.1,R*(.42-Math.abs(i)*.09),R*.1);}
  if(hat==='top'){nutPut(hb,G.cyl,'#1b1b22',0,ho+R*.92,0,R*1.15,.03,R*1.15);nutPut(hb,G.cyl,'#1b1b22',0,ho+R*1.45,0,R*.76,R*1.05,R*.76);nutPut(hb,G.cyl,'#8a3aa8',0,ho+R*1.02,0,R*.78,R*.18,R*.78);}
  if(hat==='pill'){nutPut(hb,G.cyl,'#b3261f',0,ho+R*1.0,0,R*.74,R*.42,R*.74);nutPut(hb,G.cyl,'#e2b53a',0,ho+R*.84,0,R*.77,R*.1,R*.77);}
  if(hat==='bow'){[-1,1].forEach(k=>nutPut(hb,G.sph,o.hatC||'#ff7fae',k*R*.36,ho+R*1.0,-R*.1,R*.34,R*.22,R*.14,0,0,k*.5));nutPut(hb,G.sphL,o.hatC||'#ff7fae',0,ho+R*.98,-R*.1,R*.14,R*.14,R*.14);}
  if(hat==='petal'){for(let i=0;i<6;i++){const a=i/6*6.2832;nutPut(hb,G.sph,o.hatC||'#ff7fae',Math.sin(a)*R*.7,ho+R*.92,Math.cos(a)*R*.7-R*.05,R*.34,R*.1,R*.34);}}
  nutMesh(b,null,torso);let head=null;if(o.headSep){head=new THREE.Group();head.position.y=hy;torso.add(head);nutMesh(hb,null,head);}
  const D={g,torso,head,L,T,A,W,R,o};
  [1,-1].forEach(sg=>{const a=new THREE.Group();a.position.set(sg*W*.94,T-.05,0);torso.add(a);const q=[],sc=o.bare?skin:(o.sleeve||o.top);
    nutPut(q,G.cyl,sc,0,-A/2,0,ar,A,ar);nutPut(q,G.sph,sc,0,0,0,ar*1.25,ar*1.25,ar*1.25);nutPut(q,G.sph,o.glove||skin,0,-A,0,ar*1.2,ar*1.35,ar*1.2);
    if(o.puff)nutPut(q,G.sph,o.top,0,-.03,0,ar*1.9,ar*1.7,ar*1.9);if(o.cuff)nutPut(q,G.cyl,o.cuff,0,-A+.07,0,ar*1.15,.05,ar*1.15);
    if(o.baton&&sg>0)nutPut(q,G.cyl,'#ffffff',0,-A-.02,.2,.008,.42,.008,Math.PI/2,0,0);
    nutMesh(q,null,a);if(sg>0)D.aP=a;else D.aM=a;
    const l=new THREE.Group();l.position.set(sg*W*.42,L,0);g.add(l);const q2=[];nutPut(q2,G.cyl,o.leg,0,-L/4,0,lr,L/2,lr);nutPut(q2,G.sph,o.leg,0,-L/2,0,lr,lr,lr);nutMesh(q2,null,l);
    const k=new THREE.Group();k.position.y=-L/2;l.add(k);const q3=[],sl=L/2-.04;nutPut(q3,G.cyl,o.boot?o.shoe:o.leg,0,-sl/2,0,lr*.86,sl,lr*.86);nutPut(q3,G.sph,o.shoe,0,-L/2+.04,.045,lr*1.05,.042,lr*2.0);nutMesh(q3,null,k);
    if(sg>0){D.lP=l;D.kP=k;}else{D.lM=l;D.kM=k;}});
  return D;}
function nutRest(D){D.dr=0;D.torso.rotation.set(0,0,0);D.aP.rotation.set(0,0,.1);D.aM.rotation.set(0,0,-.1);D.lP.rotation.set(0,0,0);D.lM.rotation.set(0,0,0);D.kP.rotation.set(0,0,0);D.kM.rotation.set(0,0,0);if(D.head)D.head.rotation.set(0,0,0);}
function nutSet(D,x,y,z,yaw){const g=D.g;g.visible=true;g.position.set(x,NUTSY+y,z);g.rotation.set(0,yaw,0);nutRest(D);}
function nutArms(D,rp,rm,fp,fm){D.aP.rotation.z=rp;D.aM.rotation.z=-rm;D.aP.rotation.x=fp||0;D.aM.rotation.x=fm===undefined?(fp||0):fm;}
function nutStep(D,ph,a,stiff){const s=Math.sin(ph)*a;D.lP.rotation.x=-s;D.lM.rotation.x=s;if(!stiff){D.kP.rotation.x=Math.max(0,-Math.cos(ph))*a*1.1;D.kM.rotation.x=Math.max(0,Math.cos(ph))*a*1.1;}
  nutFeet(D);}
/* the body sinks by exactly what the longer (standing) leg loses, so the feet stay on the floor (re-done after every leg change, never stacked) */
function nutFeet(D){const v=(h,k)=>(Math.cos(h)+Math.cos(h+k))/2,d=D.L*(1-Math.max(v(D.lP.rotation.x,D.kP.rotation.x),v(D.lM.rotation.x,D.kM.rotation.x)))*D.g.scale.y;D.g.position.y-=d-(D.dr||0);D.dr=d;}
function nutSwing(D,ph,a){D.aP.rotation.x=Math.sin(ph)*a;D.aM.rotation.x=-Math.sin(ph)*a;}
function nutRetire(D,k){D.lP.rotation.z=.75*k;D.kP.rotation.z=-1.8*k;}
function nutArab(D,k){D.lM.rotation.x=nutL(D.lM.rotation.x,1.25,k);D.kM.rotation.x=nutL(D.kM.rotation.x,0,k);D.torso.rotation.x=nutL(D.torso.rotation.x,.22,k);}
function nutCurtsy(D,k){const L=nutL;D.lP.rotation.x=L(D.lP.rotation.x,-.35,k);D.kP.rotation.x=L(D.kP.rotation.x,.7,k);D.lM.rotation.x=L(D.lM.rotation.x,.25,k);D.kM.rotation.x=L(D.kM.rotation.x,.5,k);D.torso.rotation.x=L(D.torso.rotation.x,.38,k);nutFeet(D);}
/* a simple bundled-up person for crowds: one mesh */
function nutCoat(col,hatC,scarf,s,skin){nutGeo();const G=NUTG,b=[];nutPut(b,nutTap(.55,1),col,0,.85,0,.3,1.2,.24);nutPut(b,G.sph,col,0,1.42,0,.17,.1,.14);nutPut(b,G.sph,skin||'#f1c9a5',0,1.62,0,.125,.135,.13);nutPut(b,G.cap,hatC,0,1.64,0,.135,.15,.14,-.2,0,0);nutPut(b,G.sphL,hatC,0,1.8,0,.05,.05,.05);
  nutPut(b,G.tor,scarf,0,1.5,0,.11,.11,.5,Math.PI/2,0,0);[-1,1].forEach(k=>{nutPut(b,G.cyl,col,k*.3,1.1,0,.05,.6,.05,0,0,k*.12);nutPut(b,G.sphL,scarf,k*.34,.8,0,.055,.06,.055);nutPut(b,G.cyl,'#23232b',k*.09,.14,0,.06,.3,.06);nutPut(b,G.sph,'#3a2a22',k*.09,.03,.04,.07,.04,.12);});
  [-1,1].forEach(k=>nutPut(b,G.sphL,'#2a1c14',k*.045,1.64,.118,.016,.02,.01));
  const m=nutMesh(b);m.scale.setScalar(s||1);return m;}

/* ---------- sound: our own little bus, so leaving the theatre silences everything at once ---------- */
function nutBus(){if(!AC)return null;if(!NUT.bus){NUT.bus=AC.createGain();NUT.bus.gain.value=1;NUT.bus.connect(master);}return NUT.bus;}
function nutTone(f,dur,type,vol,when,bell){const B=nutBus();if(!B||(window.__warp||1)>2)return;const t=AC.currentTime+(when||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;
  g.gain.setValueAtTime(0,t);if(bell){g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+dur);}else{g.gain.linearRampToValueAtTime(vol,t+.04);g.gain.setValueAtTime(vol,t+dur*.6);g.gain.exponentialRampToValueAtTime(.0008,t+dur);}
  o.connect(g);g.connect(B);o.start(t);o.stop(t+dur+.05);}
function nutClapSnd(vol,when){const B=nutBus();if(!B||!noiseBuf||(window.__warp||1)>2)return;const t=AC.currentTime+(when||0),n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;f.type='bandpass';f.frequency.value=1500+Math.random()*1400;f.Q.value=.9;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.07);n.connect(f);f.connect(g);g.connect(B);n.start(t,Math.random()*.8);n.stop(t+.1);}
function nutShhSnd(){const B=nutBus();if(!B||!noiseBuf)return;const t=AC.currentTime,n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;f.type='highpass';f.frequency.value=3200;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.12);g.gain.linearRampToValueAtTime(.1,t+.6);g.gain.exponentialRampToValueAtTime(.001,t+1.0);n.connect(f);f.connect(g);g.connect(B);n.start(t,Math.random()*.5);n.stop(t+1.05);}
/* melodies: single lines written out by hand after Tchaikovsky's (public-domain) Nutcracker tunes. "NOTE:beats", R = rest */
function nutSeq(s){const sem={C:0,D:2,E:4,F:5,G:7,A:9,B:11},a=s.trim().split(/\s+/),o=new Float32Array(a.length*2);a.forEach((q,i)=>{const p=q.split(':'),n=p[0];let f=0;if(n!=='R'){const sh=n[1]==='#'?1:n[1]==='b'?-1:0,oc=+n[n.length-1];f=440*Math.pow(2,(12*(oc+1)+sem[n[0]]+sh-69)/12);}o[i*2]=f;o[i*2+1]=+p[1];});return o;}
const NUTMUS={
  march:{b:.42,type:'triangle',vol:.085,seq:nutSeq('G4:1 G4:.333 G4:.333 G4:.334 A4:1 A4:1 B4:1 G4:1 A4:1 R:1 G4:1 G4:.333 G4:.333 G4:.334 A4:1 A4:1 B4:1 G4:1 D5:1 R:1 E5:.5 D5:.5 C5:.5 B4:.5 A4:.5 B4:.5 C5:.5 A4:.5 B4:1 D5:1 G4:1 R:1')},
  marchB:{b:.42,type:'sine',vol:.07,seq:nutSeq('G2:1 D3:1 G2:1 D3:1 G2:1 D3:1 D3:1 R:1 G2:1 D3:1 G2:1 D3:1 G2:1 D3:1 G3:1 R:1 C3:1 G3:1 D3:1 A3:1 G2:1 D3:1 G2:1 R:1')},
  grow:{b:.5,type:'sine',vol:.08,bell:1,once:1,seq:nutSeq('C4:1 E4:1 G4:1 C5:1 E5:1 G5:1 C6:1 E6:1 G6:1 C7:2')},
  mice:{b:.3,type:'square',vol:.03,seq:nutSeq('G3:1 R:1 Bb3:1 R:1 G3:1 Bb3:.5 B3:.5 D4:1 R:1 F3:1 R:1 A3:1 R:1 F3:1 A3:.5 Bb3:.5 C4:1 R:1')},
  snow:{b:.36,type:'sine',vol:.09,bell:1,seq:nutSeq('E5:1 B5:1 G5:1 E5:1 B5:1 G5:1 F#5:1 B5:1 A5:1 F#5:1 B5:1 A5:1 G5:1 E6:1 B5:1 G5:1 E6:1 B5:1 A5:1 F#5:1 D#5:1 B4:3')},
  snowB:{b:.36,type:'sine',vol:.06,seq:nutSeq('E3:3 E3:3 B2:3 B2:3 E3:3 E3:3 B2:3 B2:3')},
  plum:{b:.27,type:'sine',vol:.11,bell:1,seq:nutSeq('R:4 G5:1 E5:1 G5:1 F#5:1 D#5:2 E5:2 D5:.5 D5:.5 D5:1 C#5:.5 C#5:.5 C#5:1 C5:.5 C5:.5 C5:1 B4:1 E5:1 C5:1 E5:1 B4:2 R:2')},
  plumB:{b:.27,type:'triangle',vol:.05,bell:1,seq:nutSeq('E3:2 B3:2 E3:2 B3:2 E3:2 B3:2 E3:2 B3:2 E3:2 A#3:2 E3:2 A3:2 E3:2 B3:2')},
  waltz:{b:.33,type:'triangle',vol:.085,seq:nutSeq('A4:2 D5:1 F#5:2 A5:1 A5:3 G#5:1 A5:1 B5:1 A5:3 R:3 A4:2 C#5:1 E5:2 G5:1 G5:3 F#5:1 G5:1 A5:1 G5:3 F#5:3')},
  waltzB:{b:.33,type:'sine',vol:.06,seq:nutSeq('D3:1 A3:1 A3:1 D3:1 A3:1 A3:1 D3:1 A3:1 A3:1 D3:1 A3:1 A3:1 D3:1 A3:1 A3:1 D3:1 A3:1 A3:1 A2:1 G3:1 G3:1 A2:1 G3:1 G3:1 A2:1 G3:1 G3:1 A2:1 G3:1 G3:1 A2:1 G3:1 G3:1 D3:1 A3:1 A3:1')},
  trepak:{b:.4,type:'triangle',vol:.085,seq:nutSeq('G5:.5 F#5:.25 E5:.25 D5:.5 D5:.5 G5:.5 F#5:.25 E5:.25 D5:.5 D5:.5 E5:.25 F#5:.25 G5:.25 A5:.25 B5:.5 G5:.5 A5:.5 F#5:.5 G5:1')},
  trepakB:{b:.4,type:'sine',vol:.07,seq:nutSeq('G2:.5 D3:.5 G2:.5 D3:.5 G2:.5 D3:.5 G2:.5 D3:.5 C3:.5 G3:.5 G2:.5 D3:.5 D3:.5 D3:.5 G2:1')}};
function nutPlay(a,b){const T=NUT.trk;[a,b].forEach((k,i)=>{const m=k&&NUTMUS[k],r=T[i];r.m=m||null;r.i=0;r.next=NUT.t+.05;});}
function nutMusic(t){for(let k=0;k<2;k++){const r=NUT.trk[k],m=r.m;if(!m)continue;let guard=0;while(t>=r.next&&guard++<8){const f=m.seq[r.i*2],d=m.seq[r.i*2+1]*m.b;if(f>0&&t-r.next<.4){nutTone(f,m.bell?Math.max(.5,d*1.8):d*.95,m.type,m.vol,0,m.bell);if(m.bell)nutTone(f*3,.22,'sine',m.vol*.18,0,1);}
      r.next+=d;if(++r.i>=m.seq.length/2){if(m.once){r.m=null;break;}r.i=0;}}}}

/* ---------- soft round dots for snow and dust (one draw call each, positions rewritten in place) ---------- */
function nutDots(n,cx,cy,cz,sx,sy,sz,size,op,add,seed){const r=nutRng(seed||7),base=new Float32Array(n*4),pos=new Float32Array(n*3);for(let i=0;i<n;i++){base[i*4]=r();base[i*4+1]=r();base[i*4+2]=r();base[i*4+3]=r();}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.boundingSphere=new THREE.Sphere(new V3(cx,cy,cz),Math.hypot(sx,sy,sz));
  if(!NUTG.dot)NUTG.dot=cvs(32,32,(c)=>{const gr=c.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(0,0,32,32);});
  const p=new THREE.Points(g,new THREE.PointsMaterial({map:NUTG.dot,size:size,transparent:true,opacity:op,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,sizeAttenuation:true}));p.userData={n,base,c:[cx,cy,cz],s:[sx,sy,sz]};return p;}
function nutDotsUp(p,t,fall,sway){const U=p.userData,b=U.base,a=p.geometry.attributes.position.array,c=U.c,s=U.s;for(let i=0;i<U.n;i++){const q=b[i*4+3],y=fall?1-((b[i*4+1]+t*fall*(.6+q*.8))%1):b[i*4+1]+Math.sin(t*.25+q*20)*.04;
    a[i*3]=c[0]+(b[i*4]-.5)*s[0]+Math.sin(t*(.4+q)+q*40)*sway;a[i*3+1]=c[1]+(y-.5)*s[1];a[i*3+2]=c[2]+(b[i*4+2]-.5)*s[2]+Math.cos(t*(.3+q)+q*31)*sway;}p.geometry.attributes.position.needsUpdate=true;}
function nutChand(L,H,x,y,z,s,top){const G=NUTG;nutPut(L,G.cyl,'#c9a24a',x,(y+top)/2,z,.03*s,top-y,.03*s);nutPut(L,G.sph,'#d9b354',x,y+.1*s,z,.22*s,.3*s,.22*s);
  [[1.0,12,0],[.7,9,-.42],[.38,6,-.8]].forEach((q,j)=>{const r=q[0]*s,yy=y+q[2]*s;nutPut(L,G.tor,'#d9b354',x,yy,z,r,r,r*2,Math.PI/2,0,0);for(let i=0;i<q[1];i++){const a=i/q[1]*6.2832+j*.3,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;nutPut(H,G.sphL,'#fff3c4',px,yy+.1*s,pz,.075*s,.1*s,.075*s);nutPut(L,G.cone,'#d5ecff',px,yy-.16*s,pz,.045*s,.22*s,.045*s,Math.PI,0,0);}
    for(let i=0;i<4;i++){const a=i/4*6.2832+j;nutPut(L,G.cyl,'#c9a24a',x+Math.cos(a)*r*.5,yy+.2*s,z+Math.sin(a)*r*.5,.012*s,r*1.1,.012*s,0,-a,1.15);}});
  nutPut(L,G.sph,'#d5ecff',x,y-1.12*s,z,.12*s,.18*s,.12*s);nutPut(H,G.sphL,'#fff3c4',x,y-.9*s,z,.1*s,.1*s,.1*s);}

/* ---------- 1. the street: evening, snow, the glowing marquee ---------- */
function nutBuildOut(S){const G=NUTG,g=new THREE.Group();g.position.x=NUTOX;S.add(g);const L=[],H=[];
  /* the front of the theatre, painted: stone, three tall glowing windows, the name, three glass doors */
  const ft=cvs(1024,768,(c,w,h)=>{const X=m=>(m+11)/22*w,Y=m=>h-m/16*h,gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2b2536');gr.addColorStop(1,'#5b4a4c');c.fillStyle=gr;c.fillRect(0,0,w,h);
    c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=1.5;for(let y=0;y<h;y+=24){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();for(let x=(y/24%2)*40;x<w;x+=80){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+24);c.stroke();}}
    [-5.2,0,5.2].forEach(x=>{const x0=X(x-1.5),x1=X(x+1.5),y0=Y(12.6),y1=Y(8.9),gw=c.createLinearGradient(0,y0,0,y1);gw.addColorStop(0,'#ffe9a8');gw.addColorStop(1,'#ff9c3a');c.fillStyle='#caa24a';c.beginPath();c.moveTo(x0-8,y1+8);c.lineTo(x0-8,y0);c.arc((x0+x1)/2,y0,(x1-x0)/2+8,Math.PI,0);c.lineTo(x1+8,y1+8);c.closePath();c.fill();
      c.fillStyle=gw;c.beginPath();c.moveTo(x0,y1);c.lineTo(x0,y0);c.arc((x0+x1)/2,y0,(x1-x0)/2,Math.PI,0);c.lineTo(x1,y1);c.closePath();c.fill();c.strokeStyle='#7a5a2a';c.lineWidth=4;for(let i=1;i<3;i++){c.beginPath();c.moveTo(x0+(x1-x0)*i/3,y0-40);c.lineTo(x0+(x1-x0)*i/3,y1);c.stroke();}c.beginPath();c.moveTo(x0,(y0+y1)/2);c.lineTo(x1,(y0+y1)/2);c.stroke();});
    c.fillStyle='#231c2b';c.fillRect(X(-8.6),Y(8.25),X(8.6)-X(-8.6),Y(7.0)-Y(8.25));c.strokeStyle='#d9b354';c.lineWidth=3;c.strokeRect(X(-8.6),Y(8.25),X(8.6)-X(-8.6),Y(7.0)-Y(8.25));c.fillStyle='#f2cf6a';c.font='800 46px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('T H E   G R A N D   T H E A T R E',w/2,Y(7.62));
    c.fillStyle='#3a2f33';c.fillRect(0,Y(4.2),w,Y(0)-Y(4.2));
    [-3.3,0,3.3].forEach(x=>{const x0=X(x-1.15),x1=X(x+1.15),y0=Y(3.3),y1=Y(0);c.fillStyle='#c9a24a';c.fillRect(x0-7,y0-7,x1-x0+14,y1-y0+7);const gd=c.createLinearGradient(0,y0,0,y1);gd.addColorStop(0,'#fff0b8');gd.addColorStop(1,'#ffb352');c.fillStyle=gd;c.fillRect(x0,y0,x1-x0,y1-y0);c.fillStyle='#8a5a22';c.fillRect((x0+x1)/2-3,y0,6,y1-y0);c.fillRect(x0,y0+34,x1-x0,5);c.fillStyle='#b3261f';c.fillRect(x0,y1-22,x1-x0,22);c.fillStyle='#5a3a16';c.fillRect((x0+x1)/2-12,(y0+y1)/2,5,30);c.fillRect((x0+x1)/2+7,(y0+y1)/2,5,30);});
    [-6.3,-1.65,1.65,6.3].forEach((x,i)=>{const x0=X(x-.62),x1=X(x+.62),y0=Y(3.0),y1=Y(.9);c.fillStyle='#d9b354';c.fillRect(x0-5,y0-5,x1-x0+10,y1-y0+10);c.fillStyle=i%2?'#20305e':'#5e1830';c.fillRect(x0,y0,x1-x0,y1-y0);const mx=(x0+x1)/2;c.fillStyle='#ffd23f';for(let k=0;k<5;k++){const a=k/5*6.283-1.57,a2=a+.628;c.beginPath();c.moveTo(mx,y0+26);c.lineTo(mx+Math.cos(a)*15,y0+26+Math.sin(a)*15);c.lineTo(mx+Math.cos(a2)*6,y0+26+Math.sin(a2)*6);c.closePath();c.fill();}
      c.fillStyle='#fff';c.beginPath();c.arc(mx,y0+58,8,0,7);c.fill();c.fillStyle=i%2?'#e23d3d':'#ffffff';c.beginPath();c.moveTo(mx-16,y1-12);c.lineTo(mx,y0+62);c.lineTo(mx+16,y1-12);c.closePath();c.fill();});
    /* the three doorways are real openings: people walk through them, not through a painted wall */
    [-3.3,0,3.3].forEach(x=>c.clearRect(X(x-1.15),Y(3.3),X(x+1.15)-X(x-1.15),h-Y(3.3)+2));});
  const fm=new THREE.Mesh(new THREE.PlaneGeometry(22,16),new THREE.MeshBasicMaterial({map:ft,alphaTest:.5}));fm.position.set(0,8,0);g.add(fm);
  /* behind the doors: a warm, lit entrance hall (seen through the openings) */
  const vst=cvs(512,128,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ffe2a6');gr.addColorStop(1,'#e0a85a');c.fillStyle=gr;c.fillRect(0,0,w,h);c.fillStyle='#8f1d2c';c.fillRect(0,h*.72,w,h*.28);c.fillStyle='#d9b354';c.fillRect(0,h*.72-3,w,4);for(let x=12;x<w;x+=46){c.fillStyle='rgba(160,90,30,.35)';c.fillRect(x,0,8,h*.72);}}),
    vb=new THREE.Mesh(new THREE.PlaneGeometry(22,4.4),new THREE.MeshBasicMaterial({map:vst}));vb.position.set(0,2.2,-3.2);g.add(vb);
  nutPut(L,G.box,'#a51822',0,.004,-1.6,22,.008,3.2);nutPut(L,G.box,'#6a4a2a',0,4.45,-1.6,22,.1,3.3);[-1,1].forEach(k=>nutPut(L,G.box,'#e8c48a',k*10.9,2.2,-1.6,.1,4.4,3.2));
  /* door leaves on hinges: the side doors stand open, the middle one opens for us */
  const doors=[];[-3.3,0,3.3].forEach(x=>[-1,1].forEach(sd=>{const pv=new THREE.Group();pv.position.set(x+sd*1.15,0,-.03);g.add(pv);const q=[],q2=[],cx=-sd*.575;
    nutPut(q,G.box,'#8a5a22',cx,1.65,0,1.13,3.28,.06);nutPut(q,G.box,'#b3261f',cx,.24,0,.95,.36,.08);nutPut(q,G.box,'#5a3a16',cx-sd*.4,1.6,.0,.05,.3,.1);nutPut(q2,G.box,'#ffe7b0',cx,2.05,0,.8,1.9,.075);nutMesh(q,null,pv);nutMesh(q2,NUTG.glow,pv);doors.push({pv,sd,mid:x===0});}));
  nutPut(L,G.box,'#3a3038',0,16.4,-.2,23,.9,1.4);[-9.6,9.6].forEach(x=>nutPut(L,G.box,'#4a3d44',x,8,.25,1.3,16,.6));
  /* neighbours */
  const nt=cvs(256,512,(c,w,h)=>{c.fillStyle='#1c1b28';c.fillRect(0,0,w,h);const r=nutRng(5);for(let y=20;y<h-40;y+=42)for(let x=14;x<w-20;x+=40){c.fillStyle=r()<.4?'#ffcf7a':'#2a2c40';c.fillRect(x,y,24,28);}}),nm=new THREE.MeshBasicMaterial({map:nt});
  [[-18,20],[18.5,24],[-31,15],[31,17]].forEach(q=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(13,q[1]),nm);m.position.set(q[0],q[1]/2,-.3-(Math.abs(q[0])>20?2:0));g.add(m);});
  /* marquee: a lit box over the doors. Lettering is on faces that are seen from outside, so it reads the right way round */
  const mt=cvs(1024,150,(c,w,h)=>{c.fillStyle='#fff6da';c.fillRect(0,0,w,h);c.strokeStyle='#b3261f';c.lineWidth=8;c.strokeRect(10,10,w-20,h-20);c.strokeStyle='#e2b53a';c.lineWidth=3;c.strokeRect(22,22,w-44,h-44);c.fillStyle='#b3261f';c.font='800 92px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('THE NUTCRACKER',w/2,h/2+6);}),
    ms=cvs(320,150,(c,w,h)=>{c.fillStyle='#fff6da';c.fillRect(0,0,w,h);c.strokeStyle='#b3261f';c.lineWidth=8;c.strokeRect(10,10,w-20,h-20);c.fillStyle='#b3261f';c.font='800 70px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('BALLET',w/2,h/2+5);}),
    mF=new THREE.MeshBasicMaterial({map:mt}),mS=new THREE.MeshBasicMaterial({map:ms}),mD=M('#2a2026'),mU=new THREE.MeshBasicMaterial({color:C('#ffe6a8')});
  const mq=new THREE.Mesh(new THREE.BoxGeometry(10.4,1.5,3.2),[mS,mS,mD,mU,mF,mD]);mq.position.set(0,5.05,1.6);g.add(mq);
  /* chasing bulbs round the marquee: two sets that take turns */
  const b0=[],b1=[];let bi=0;const bulb=(x,y,z)=>nutPut((bi++%2)?b1:b0,G.sphL,'#ffffff',x,y,z,.085,.085,.085);
  for(let x=-5.1;x<=5.11;x+=.408){bulb(x,5.86,3.24);bulb(x,4.24,3.24);}for(let z=.25;z<3.2;z+=.42){bulb(-5.24,5.86,z);bulb(-5.24,4.24,z);bulb(5.24,5.86,z);bulb(5.24,4.24,z);}
  NUT.bm0=new THREE.MeshBasicMaterial({vertexColors:true});NUT.bm1=new THREE.MeshBasicMaterial({vertexColors:true});g.add(new THREE.Mesh(nutBake(b0),NUT.bm0));g.add(new THREE.Mesh(nutBake(b1),NUT.bm1));
  /* tall signs either side */
  const vt=cvs(128,640,(c,w,h)=>{c.fillStyle='#8f1d1a';c.fillRect(0,0,w,h);c.strokeStyle='#ffd23f';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#ffe9a0';c.font='800 96px Georgia,serif';c.textAlign='center';c.textBaseline='middle';'GRAND'.split('').forEach((ch,i)=>c.fillText(ch,w/2,80+i*120));}),vm=new THREE.MeshBasicMaterial({map:vt});
  [-9.6,9.6].forEach(x=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.25,6.25),vm);m.position.set(x,9.6,.62);g.add(m);nutPut(L,G.box,'#2a2026',x,9.6,.45,1.5,6.5,.3);for(let y=6.6;y<12.7;y+=.5){nutPut(H,G.sphL,'#ffe9a0',x-.7,y,.64,.06,.06,.06);nutPut(H,G.sphL,'#ffe9a0',x+.7,y,.64,.06,.06,.06);}});
  /* snowy pavement, road, red carpet, lamps, little trees */
  nutPut(L,G.box,'#dfe8f5',0,-.1,3.2,60,.2,6.8);nutPut(L,G.box,'#aeb9cc',0,-.12,6.75,60,.2,.3);nutPut(L,G.box,'#262a36',0,-.2,20,60,.2,26.4);nutPut(L,G.box,'#a51822',0,.012,2.6,3.2,.02,5.2);nutPut(L,G.box,'#e2b53a',-1.62,.016,2.6,.08,.02,5.2);nutPut(L,G.box,'#e2b53a',1.62,.016,2.6,.08,.02,5.2);
  const r=nutRng(11);for(let i=0;i<16;i++){const x=-24+i*3.2+r()*1.5;nutPut(L,G.sph,'#f4f8ff',x,0,6.6+r()*.5,.7+r()*.6,.22+r()*.16,.5);}for(let i=0;i<10;i++){const x=-22+r()*44;if(Math.abs(x)>2.6)nutPut(L,G.sph,'#f4f8ff',x,-.02,.7+r()*.3,1+r(),.14,.5);}
  [-2.2,2.2].forEach(x=>[1.4,3.6].forEach(z=>{nutPut(L,G.cyl,'#d9b354',x,.5,z,.035,1,.035);nutPut(L,G.sph,'#d9b354',x,1.03,z,.07,.07,.07);nutPut(L,G.cyl,'#d9b354',x,.02,z,.16,.04,.16);}));[-2.2,2.2].forEach(x=>nutPut(L,G.cyl,'#8f1d1a',x,.86,2.5,.025,2.2,.025,Math.PI/2,0,0));
  [-11.5,11.5].forEach(x=>{nutPut(L,G.cyl,'#1d1f26',x,2.4,5.6,.07,4.8,.07);nutPut(L,G.cyl,'#1d1f26',x,.15,5.6,.18,.3,.18);nutPut(L,G.box,'#1d1f26',x,4.85,5.6,.5,.06,.5);nutPut(H,G.sph,'#fff0c0',x,5.15,5.6,.26,.3,.26);nutPut(L,G.sph,'#f4f8ff',x,5.48,5.6,.24,.08,.24);nutPut(L,G.tor,'#1f6a3a',x,3.5,5.7,.3,.3,1.6);nutPut(L,G.sph,'#d9362b',x,3.2,5.74,.09,.07,.05);});
  [-6.9,6.9].forEach(x=>{nutPut(L,G.cyl,'#5a3a22',x,.25,1.0,.22,.5,.22);for(let i=0;i<3;i++){nutPut(L,G.cone,'#1f6a3a',x,.9+i*.45,1.0,.5-i*.12,.7,.5-i*.12);for(let k=0;k<5;k++){const a=k*1.26+i;nutPut(H,G.sphL,['#ffd23f','#ff5a4a','#7fd4ff'][(k+i)%3],x+Math.cos(a)*(.4-i*.1),.72+i*.45,1.0+Math.sin(a)*(.4-i*.1),.04,.04,.04);}}nutPut(L,G.cone,'#f4f8ff',x,2.2,1.0,.14,.22,.14);});
  nutPut(H,G.sph,'#f3f1dc',13,25,-40,2.2,2.2,.3);
  nutMesh(L,null,g);nutMesh(H,NUTG.glow,g);
  const sn=nutDots(520,NUTOX,8,10.3,44,17,20,.3,.95,false,3);S.add(sn);
  /* people going in, bundled up */
  const P=[],cols=[['#3b6fb5','#ffd23f','#e9ecef'],['#7a2f8a','#e9ecef','#ffd23f'],['#2f8f6a','#b3261f','#e9ecef'],['#c94f2c','#35506e','#ffd23f'],['#44506a','#d9362b','#9fd8ff'],['#b0457a','#ffffff','#7fd4ff']];
  cols.forEach((q,i)=>{const m=nutCoat(q[0],q[1],q[2],i%3===2?.62:1,i%2?'#c68a5f':'#f1c9a5');g.add(m);P.push(m);});
  /* their walks: along the pavement in their own lane, up to a side door, in, and off to the side behind the wall */
  const R=cols.map((q,i)=>{const sd=i%2?1:-1,lz=[2.6,3.6,3.1][(i>>1)%3];return nutRoute([[sd*16,lz],[sd*3.3,lz],[sd*3.3,-1.9],[sd*5.8,-1.9]],.6);});
  return {g,sn,P,R,doors};}

/* ---------- 2. the lobby: red carpet, chandelier, the doors to the hall ---------- */
function nutBuildLob(S){const G=NUTG,g=new THREE.Group();g.position.x=NUTLX;S.add(g);const L=[],H=[];
  const fl=cvs(512,1024,(c,w,h)=>{const n=8,s=w/n;for(let y=0;y<h/s;y++)for(let x=0;x<n;x++){c.fillStyle=(x+y)%2?'#efe6d2':'#8a7a66';c.fillRect(x*s,y*s,s,s);}c.fillStyle='#a51822';c.fillRect(w*.36,0,w*.28,h);c.fillStyle='#e2b53a';c.fillRect(w*.36,0,8,h);c.fillRect(w*.64-8,0,8,h);c.fillStyle='rgba(120,10,20,.5)';for(let y=20;y<h;y+=60){c.beginPath();c.arc(w/2,y,14,0,7);c.fill();}}),
    fm=new THREE.Mesh(new THREE.PlaneGeometry(12,26),new THREE.MeshStandardMaterial({map:fl,roughness:.45}));fm.rotation.x=-Math.PI/2;fm.position.set(0,0,4);g.add(fm);
  /* far wall: the open doors, painted */
  const wt=cvs(768,512,(c,w,h)=>{c.fillStyle='#ead9b6';c.fillRect(0,0,w,h);c.fillStyle='#7a1626';c.fillRect(0,h*.72,w,h*.28);c.fillStyle='#d9b354';c.fillRect(0,h*.72-6,w,8);
    const cx=w/2,dw=150,top=h*.26;c.fillStyle='#d9b354';c.beginPath();c.moveTo(cx-dw-16,h);c.lineTo(cx-dw-16,top);c.arc(cx,top,dw+16,Math.PI,0);c.lineTo(cx+dw+16,h);c.closePath();c.fill();
    const gr=c.createRadialGradient(cx,h*.62,10,cx,h*.6,260);gr.addColorStop(0,'#ffd27a');gr.addColorStop(.45,'#b3261f');gr.addColorStop(1,'#3a0a12');c.fillStyle=gr;c.beginPath();c.moveTo(cx-dw,h);c.lineTo(cx-dw,top);c.arc(cx,top,dw,Math.PI,0);c.lineTo(cx+dw,h);c.closePath();c.fill();
    c.fillStyle='rgba(60,5,12,.55)';for(let i=0;i<9;i++)c.fillRect(cx-dw+i*34+8,top-40,10,h);
    c.fillStyle='#4a2a14';c.fillRect(cx-dw-70,top+30,64,h);c.fillRect(cx+dw+6,top+30,64,h);c.fillStyle='#d9b354';c.fillRect(cx-dw-20,h*.62,8,30);c.fillRect(cx+dw+12,h*.62,8,30);
    [110,w-110].forEach(x=>{c.fillStyle='#d9b354';c.fillRect(x-52,h*.2,104,150);c.fillStyle='#22345e';c.fillRect(x-46,h*.2+6,92,138);c.fillStyle='#ffd23f';c.beginPath();c.arc(x,h*.2+50,16,0,7);c.fill();c.fillStyle='#fff';c.fillRect(x-22,h*.2+90,44,8);c.fillRect(x-14,h*.2+106,28,8);});}),
    wm=new THREE.Mesh(new THREE.PlaneGeometry(12,8),new THREE.MeshBasicMaterial({map:wt}));wm.position.set(0,4,-9);g.add(wm);
  [-6.1,6.1].forEach(x=>{nutPut(L,G.box,'#ead9b6',x,4.6,4,.2,6.8,26);nutPut(L,G.box,'#7a1626',x*.985,.6,4,.2,1.2,26);nutPut(L,G.box,'#d9b354',x*.98,1.24,4,.2,.08,26);for(let z=-6;z<=14;z+=4){nutPut(L,G.box,'#f6ecd4',x*.975,4.3,z,.24,6.2,.6);nutPut(L,G.box,'#d9b354',x*.97,7.3,z,.3,.3,.8);nutPut(H,G.sph,'#ffe9b0',x*.94,3.4,z+2,.14,.2,.14);nutPut(L,G.cone,'#d9b354',x*.95,3.12,z+2,.12,.3,.12,Math.PI,0,0);}});
  nutPut(L,G.box,'#f3e8cf',0,8.1,4,12.4,.2,26);for(let z=-6;z<=14;z+=4)nutPut(L,G.box,'#d9b354',0,7.95,z,12.2,.14,.3);
  [[-3.6,5.5],[3.6,5.5],[-3.6,-3],[3.6,-3]].forEach(q=>{nutPut(L,G.cyl,'#f6ecd4',q[0],4,q[1],.32,7.4,.32);nutPut(L,G.cyl,'#d9b354',q[0],.25,q[1],.45,.5,.45);nutPut(L,G.cyl,'#d9b354',q[0],7.7,q[1],.45,.5,.45);});
  [-4.6,4.6].forEach(x=>{nutPut(L,G.cyl,'#b3261f',x,.3,-7.6,.4,.6,.4);for(let i=0;i<4;i++){nutPut(L,G.cone,'#1f6a3a',x,1.1+i*.55,-7.6,.75-i*.15,.85,.75-i*.15);for(let k=0;k<6;k++){const a=k*1.05+i;nutPut(H,G.sphL,['#ffd23f','#ff5a4a','#7fd4ff','#ffffff'][(k+i)%4],x+Math.cos(a)*(.62-i*.13),.86+i*.55,-7.6+Math.sin(a)*(.62-i*.13),.045,.045,.045);}}nutPut(H,G.sph,'#ffd23f',x,3.45,-7.6,.12,.12,.12);});
  nutChand(L,H,0,5.9,-3.2,1.25,8);
  nutMesh(L,null,g);nutMesh(H,NUTG.glow,g);
  const P=[];[['#3b6fb5','#ffd23f','#e9ecef',-3.9,3.2,1,1.2],['#2f8f6a','#b3261f','#e9ecef',-4.5,2.4,1,2.4],['#7a2f8a','#e9ecef','#ffd23f',4.2,-.6,1,-1.9],['#c94f2c','#35506e','#ffd23f',4.6,.5,.62,-2.3],['#44506a','#d9362b','#9fd8ff',3.9,7.4,1,-1.2]].forEach((q,i)=>{const m=nutCoat(q[0],q[1],q[2],q[5],i%2?'#c68a5f':'#f1c9a5');m.position.set(q[3],0,q[4]);m.rotation.y=q[6];g.add(m);P.push(m);});
  return {g,P};}

/* ---------- 3. the hall: seats, boxes, pit, proscenium, curtain ---------- */
function nutBuildHall(S){const G=NUTG,g=new THREE.Group();S.add(g);const L=[],H=[],A=[],W={g};
  /* raked floor */
  nutPut(L,G.box,'#5c1020',0,-.05,13,17,.1,20);for(let r=2;r<=12;r++){const h=nutRowY(r);nutPut(L,G.box,'#5c1020',0,h/2,nutRowZ(r),17,h,1.05);}nutPut(L,G.box,'#5c1020',0,.77,19.75,17,1.54,4.6);
  [-3,3].forEach(x=>{for(let r=1;r<=12;r++)nutPut(L,G.box,'#7d1a2a',x,nutRowY(r)+.006,nutRowZ(r),1.0,.012,1.05);});
  /* walls, ceiling */
  [-8.6,8.6].forEach(x=>{nutPut(L,G.box,'#4a1522',x,6.25,10.5,.4,12.5,24);for(let z=1.1;z<22;z+=4.2){nutPut(L,G.box,'#c9a24a',x*.975,6.2,z,.2,12.4,.42);nutPut(L,G.box,'#e2c46a',x*.97,12,z,.3,.5,.62);}});
  nutPut(L,G.box,'#4a1522',0,6.25,22.2,17.6,12.5,.4);nutPut(L,G.box,'#2a1a30',0,12.7,10.5,17.6,.4,24);nutPut(L,G.tor,'#d9b354',0,12.46,9,2.4,2.4,1.5,Math.PI/2,0,0);nutPut(L,G.cyl,'#f1e2bd',0,12.49,9,2.3,.03,2.3);nutPut(L,G.tor,'#d9b354',0,12.46,9,4.2,4.2,1,Math.PI/2,0,0);
  /* side boxes on two levels, with sconces between */
  [-1,1].forEach(sd=>[4.3,7.6].forEach(y=>[3.4,7.6,11.8,16.0].forEach((z,bi)=>{const x=sd*8.5;nutPut(L,G.cyl,'#e8d8b0',x,y+.47,z,1.7,.95,1.9);nutPut(L,G.cyl,'#d9b354',x,y+.96,z,1.76,.07,1.96);nutPut(L,G.cyl,'#d9b354',x,y+.02,z,1.76,.07,1.96);nutPut(L,G.cone,'#d8c79c',x,y-.42,z,1.5,.85,1.7,Math.PI,0,0);
      nutPut(L,G.sph,'#d9b354',sd*6.8,y+.5,z,.08,.3,.34);nutPut(L,G.box,'#1c0a12',sd*8.36,y+2.1,z,.12,2.2,3.3);nutPut(L,G.box,'#8f1d2c',sd*8.28,y+2.1,z-1.5,.16,2.2,.5);nutPut(L,G.box,'#8f1d2c',sd*8.28,y+2.1,z+1.5,.16,2.2,.5);nutPut(L,G.box,'#a8263a',sd*8.26,y+3.05,z,.18,.5,3.4);nutPut(L,G.box,'#d9b354',sd*8.24,y+2.78,z,.18,.06,3.4);
      nutPut(H,G.sph,'#ffe2a0',sd*8.2,y+.5,z+2.1,.13,.19,.13);nutPut(L,G.cone,'#d9b354',sd*8.24,y+.24,z+2.1,.1,.26,.1,Math.PI,0,0);
      const r=nutRng(bi*7+y*3+sd+9);for(let k=0;k<2;k++)if(r()<.8)A.push({x:sd*(7.55+r()*.3),y:y+.22,z:z-.5+k*1.0,kid:r()<.2,cl:1});})));
  /* proscenium: piers, lintel, gold frame, a gold shell on top */
  [-7.4,7.4].forEach(x=>{nutPut(L,G.box,'#5a1a28',x,6.25,0,2.4,12.5,1);[-.62,0,.62].forEach(d=>nutPut(L,G.box,'#c9a24a',x+d,5.2,.52,.14,8.2,.06));nutPut(L,G.box,'#e2c46a',x,9.5,.54,2.1,.34,.12);nutPut(L,G.box,'#e2c46a',x,1.2,.54,2.1,.34,.12);});
  nutPut(L,G.box,'#5a1a28',0,10.6,0,12.6,3.8,1);[-6.05,6.05].forEach(x=>nutPut(L,G.box,'#e2b53a',x,4.9,.5,.3,7.8,.34));nutPut(L,G.box,'#e2b53a',0,8.85,.5,12.4,.32,.34);[-6.42,6.42].forEach(x=>nutPut(L,G.box,'#f1e2bd',x,4.9,.52,.12,7.8,.1));nutPut(L,G.box,'#f1e2bd',0,9.2,.52,13,.12,.1);
  nutPut(L,G.sph,'#e2b53a',0,9.75,.6,1.2,.62,.2);nutPut(L,G.sph,'#f6dc86',0,9.75,.72,.5,.34,.14);[-1,1].forEach(k=>{nutPut(L,G.sph,'#e2b53a',k*1.7,9.6,.58,.6,.2,.12,0,0,k*.3);nutPut(L,G.sph,'#e2b53a',k*2.7,9.45,.56,.5,.16,.1,0,0,k*.2);});
  for(let x=-5.4;x<=5.41;x+=1.8)nutPut(L,G.sph,'#f6dc86',x,11.2,.52,.34,.34,.1);nutPut(L,G.box,'#c9a24a',0,12.2,.5,12.6,.2,.1);
  /* apron, footlights */
  nutPut(L,G.box,'#2c1810',0,0,.3,13.2,2,1.6);nutPut(L,G.box,'#e2b53a',0,.8,1.11,13.2,.06,.04);nutPut(L,G.box,'#e2b53a',0,.3,1.11,13.2,.04,.04);
  for(let x=-5;x<=5.01;x+=1){nutPut(L,G.box,'#16130f',x,1.07,.98,.34,.14,.12);nutPut(H,G.sphL,'#ffe2a0',x,1.08,.88,.07,.05,.05);}
  /* orchestra pit: floor, rail, stands with little lamps, a harp and two double basses peeping over */
  nutPut(L,G.box,'#17120f',0,-1.05,2.2,13.4,.1,2.4);nutPut(L,G.box,'#3a2015',0,-.05,3.3,13.6,2.0,.14);nutPut(L,G.cyl,'#d9b354',0,.99,3.3,.035,13.6,.035,0,0,Math.PI/2);[-6.75,6.75].forEach(x=>nutPut(L,G.box,'#3a2015',x,-.05,2.2,.14,2,2.3));nutPut(L,G.box,'#4a2a1a',0,-.85,2.75,1,.3,1);
  for(let i=0;i<10;i++){const x=-5.4+i*1.2,z=i%2?1.75:2.45;if(Math.abs(x)<.9)continue;nutPut(L,G.cyl,'#111',x,-.5,z,.015,1,.015);nutPut(L,G.box,'#1a1a1a',x,.06,z,.44,.3,.03,.35,0,0);nutPut(L,G.box,'#f4f1e6',x,.06,z+.02,.36,.24,.02,.35,0,0);nutPut(H,G.box,'#ffe9b0',x,.25,z+.05,.3,.03,.05);
    A.push({x:x+.1,y:-.9,z:z+.55,kid:false,cl:0});}
  [5.3,5.95].forEach(x=>{nutPut(L,G.box,'#6b3a1c',x,.6,2.9,.07,1.5,.07);nutPut(L,G.sph,'#6b3a1c',x,1.36,2.9,.08,.1,.08);nutPut(L,G.sph,'#8a4a22',x,-.3,2.9,.3,.5,.16);});nutPut(L,G.cyl,'#d9b354',-5.6,.2,2.85,.05,2.2,.05);nutPut(L,G.sph,'#d9b354',-5.6,1.32,2.85,.1,.1,.1);nutPut(L,G.box,'#d9b354',-5.25,1.12,2.85,.75,.06,.06,0,0,-.45);
  /* stage house: black wings and borders */
  [-7.1,7.1].forEach(x=>[-2.5,-5.3].forEach(z=>nutPut(L,G.box,'#0b0a0e',x,5.5,z,1.9,9,.2)));[-8.7,8.7].forEach(x=>nutPut(L,G.box,'#0b0a0e',x,5.5,-4.6,.3,10,9));nutPut(L,G.box,'#0b0a0e',0,10.3,-4.6,18,.3,9);nutPut(L,G.box,'#0b0a0e',0,9.2,-3,14,1.3,.12);nutPut(L,G.box,'#0b0a0e',0,5.5,-9.1,18,10,.2);
  nutChand(L,H,0,10.2,9,1.7,12.5);
  W.lit=nutMesh(L,null,g);
  /* dimmable house lights (chandelier, sconces) and always-on little lights (footlights, music stands) are separate */
  const hb=[],ab=[];H.forEach(p=>((p[3]<1.2&&p[4]<4)?ab:hb).push(p));W.hm=new THREE.MeshBasicMaterial({vertexColors:true});g.add(new THREE.Mesh(nutBake(hb),W.hm));nutMesh(ab,NUTG.glow,g);
  /* EXIT signs (plane fronts face into the hall) */
  const et=cvs(128,64,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#d6201a';c.font='800 46px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('EXIT',w/2,h/2+3);}),em=new THREE.MeshBasicMaterial({map:et,color:C('#ffdcd6')});
  [-1,1].forEach(sd=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.6),em);m.position.set(sd*8.38,3.3,1.9);m.rotation.y=-sd*Math.PI/2;g.add(m);});
  /* seats: one instanced velvet chair */
  const sb=[];nutPut(sb,G.box,'#a01525',0,.68,.27,.52,.56,.1);nutPut(sb,G.cyl,'#a01525',0,.96,.27,.26,.1,.1,Math.PI/2,0,0);nutPut(sb,G.box,'#b01a2c',0,.43,-.02,.5,.12,.46);nutPut(sb,G.box,'#3a1d12',0,.19,.05,.44,.38,.4);[-.28,.28].forEach(x=>{nutPut(sb,G.box,'#3a1d12',x,.6,.02,.06,.06,.44);nutPut(sb,G.box,'#3a1d12',x,.3,.2,.05,.6,.08);});nutPut(sb,G.box,'#d9b354',0,.99,.325,.2,.05,.012);
  const seats=[],r=nutRng(42);for(let row=1;row<=12;row++)for(let i=0;i<18;i++){const x=nutSeatX(i),y=nutRowY(row),z=nutRowZ(row);seats.push([x,y,z]);if((row===3&&i<5)||(row===2&&i>=1&&i<=5))continue;if(r()<.88)A.push({x,y,z,kid:r()<.13,cl:1});}
  const sm=new THREE.InstancedMesh(nutBake(sb),NUTG.lit,seats.length),dm=new THREE.Object3D();seats.forEach((q,i)=>{dm.position.set(q[0],q[1],q[2]);dm.updateMatrix();sm.setMatrixAt(i,dm.matrix);});sm.frustumCulled=false;g.add(sm);
  {const b=[];nutPut(b,G.box,'#d9362b',0,0,0,.42,.1,.34);nutPut(b,G.box,'#d9362b',0,.2,.24,.4,.42,.07,-.12,0,0);nutPut(b,G.cyl,'#ffd23f',0,.05,0,.12,.012,.12);nutPut(b,G.cap,'#3b6fb5',.08,.08,-.06,.1,.09,.1);W.kcoat=nutMesh(b,null,g);W.kcoat.position.set(nutSeatX(1),nutRowY(3)+.54,NUTKZ+.02);W.kcoat.visible=false;}
  /* audience: heads, hair, shoulders (three instanced meshes) and clapping hands */
  const hbg=[];nutPut(hbg,new THREE.SphereGeometry(1,10,8),'#ffffff',0,0,0,.112,.112,.112);[-1,1].forEach(k=>nutPut(hbg,G.box,'#30241e',k*.04,.012,-.104,.024,.032,.02));const hg=nutBake(hbg),cg=new THREE.SphereGeometry(.118,10,6,0,6.2832,0,1.75);cg.rotateX(-.5);cg.scale(1,1.06,1.05);const shg=new THREE.SphereGeometry(1,10,6);shg.scale(.25,.2,.14);shg.translate(0,-.31,0);
  const n=A.length,mk=()=>new THREE.MeshStandardMaterial({roughness:.85}),ih=new THREE.InstancedMesh(hg,new THREE.MeshStandardMaterial({roughness:.85,vertexColors:true}),n),ic=new THREE.InstancedMesh(cg,mk(),n),is=new THREE.InstancedMesh(shg,mk(),n),col=new THREE.Color(),skins=['#f1c9a5','#e0ac85','#c68a5f','#8d5a3b','#f6d7bd'],hairs=['#2a1c14','#4a2f1b','#8a5a2b','#c9a24a','#9a9aa2','#1a1a1e','#a8452c'],coats=['#3b4f7a','#5a2f6a','#2f5f52','#7a2f2f','#44444e','#8a6a3a','#2f4f7f','#6a3a55','#d8d0c0'];
  A.forEach((p,i)=>{const s=p.kid?.8:1;p.hy=p.y+(p.kid?.95:1.13)+(r()-.5)*.06;dm.position.set(p.x+(r()-.5)*.06,p.hy,p.z+.02);dm.rotation.set(0,(r()-.5)*.5,0);dm.scale.setScalar(s);dm.updateMatrix();ih.setMatrixAt(i,dm.matrix);ic.setMatrixAt(i,dm.matrix);is.setMatrixAt(i,dm.matrix);
    ih.setColorAt(i,col.copy(C(skins[(r()*skins.length)|0])));ic.setColorAt(i,col.copy(C(hairs[(r()*hairs.length)|0])));is.setColorAt(i,col.copy(C(coats[(r()*coats.length)|0])));p.ph=r()*6.28;});
  [ih,ic,is].forEach(m=>{m.frustumCulled=false;g.add(m);});
  const cl=A.filter(p=>p.cl),hm=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,6,5),new THREE.MeshStandardMaterial({color:C('#e9bd98'),roughness:.8}),cl.length*2);hm.frustumCulled=false;hm.visible=false;dm.rotation.set(0,0,0);dm.scale.setScalar(1);dm.position.set(0,0,0);dm.updateMatrix();for(let i=0;i<cl.length*2;i++)hm.setMatrixAt(i,dm.matrix);g.add(hm);W.hands=hm;W.clap=cl;W.aud=A;
  /* the counting marker: a soft bar over a row, a ball over a seat */
  W.bar=new THREE.Mesh(new THREE.BoxGeometry(4.9,.16,.6),new THREE.MeshBasicMaterial({color:C('#ffe23f')}));g.add(W.bar);W.ball=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),new THREE.MeshBasicMaterial({color:C('#ffd23f')}));g.add(W.ball);
  /* ----- the stage ----- */
  const wood=cvs(512,256,(c,w,h)=>{c.fillStyle='#b98a55';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){c.fillStyle=['#b08250','#c2935c','#a97b4a','#bb8c57'][(x/32)%4];c.fillRect(x,0,31,h);c.fillStyle='rgba(60,35,15,.35)';c.fillRect(x+31,0,1,h);}for(let i=0;i<260;i++){c.fillStyle='rgba(70,40,15,'+(.04+Math.random()*.08)+')';c.fillRect(Math.random()*w,Math.random()*h,2,20+Math.random()*60);}});
  W.floorM=new THREE.MeshStandardMaterial({map:wood,roughness:.5});const fl=new THREE.Mesh(new THREE.PlaneGeometry(14.6,9.8),W.floorM);fl.rotation.x=-Math.PI/2;fl.position.set(0,NUTSY+.002,-3.9);g.add(fl);
  /* the floor carries on into the wings (behind the proscenium), so nobody walking on or off is standing on air */
  [-1,1].forEach(sd=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(1.2,8.2),W.floorM);w.rotation.x=-Math.PI/2;w.position.set(sd*7.9,NUTSY+.002,-4.7);g.add(w);});
  W.back=[nutBackA(),nutBackC(),nutBackD()];W.backM=new THREE.MeshBasicMaterial({map:W.back[0]});const bk=new THREE.Mesh(new THREE.PlaneGeometry(18.4,9.6),W.backM);bk.position.set(0,NUTSY+4.75,-8.7);g.add(bk);
  /* the big red curtain: two halves with folds, drawn back to the sides; a swagged valance above */
  const ct=cvs(512,512,(c,w,h)=>{for(let x=0;x<w;x++){const k=.5+.5*Math.sin(x/w*6.2832*13)+.18*Math.sin(x/w*6.2832*29);c.fillStyle='rgb('+(95+k*110|0)+','+(8+k*20|0)+','+(18+k*26|0)+')';c.fillRect(x,0,1,h);}c.fillStyle='#e2b53a';c.fillRect(0,h-34,w,12);for(let x=4;x<w;x+=10){c.fillStyle='#d9a82e';c.fillRect(x,h-22,5,20);}});ct.wrapS=THREE.RepeatWrapping;
  W.curM=new THREE.MeshStandardMaterial({map:ct,roughness:.9,side:THREE.DoubleSide,emissive:C('#3a0508'),emissiveIntensity:.35});W.cur=[];
  [-1,1].forEach(sd=>{const cg2=new THREE.PlaneGeometry(6.7,8.3,64,1),pa=cg2.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i);pa.setZ(i,Math.sin(x*8.5)*.1+Math.sin(x*21)*.035);pa.setX(i,x-sd*3.35);}cg2.computeVertexNormals();const m=new THREE.Mesh(cg2,W.curM);m.position.set(sd*6.6,NUTSY+4.1,-.8);g.add(m);W.cur.push(m);});
  const vt=cvs(1024,160,(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<7;i++){const x0=i*w/7,x1=(i+1)*w/7,mx=(x0+x1)/2;const gr=c.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,'#5e0a14');gr.addColorStop(.5,'#c2202e');gr.addColorStop(1,'#5e0a14');c.fillStyle=gr;c.beginPath();c.moveTo(x0,0);c.lineTo(x1,0);c.lineTo(x1,h*.42);c.quadraticCurveTo(mx,h*1.25,x0,h*.42);c.closePath();c.fill();c.strokeStyle='#e2b53a';c.lineWidth=7;c.beginPath();c.moveTo(x1,h*.42);c.quadraticCurveTo(mx,h*1.25,x0,h*.42);c.stroke();c.strokeStyle='rgba(60,0,8,.45)';c.lineWidth=3;for(let k=1;k<4;k++){c.beginPath();c.moveTo(x1-6,h*.1*k);c.quadraticCurveTo(mx,h*(.3+.26*k),x0+6,h*.1*k);c.stroke();}}
      for(let i=0;i<=7;i++){const x=clamp(i*w/7,8,w-8);c.fillStyle='#e2b53a';c.fillRect(x-5,0,10,h*.62);c.beginPath();c.arc(x,h*.68,10,0,7);c.fill();}}),
    vm=new THREE.Mesh(new THREE.PlaneGeometry(12.5,1.9),new THREE.MeshStandardMaterial({map:vt,transparent:true,alphaTest:.4,roughness:.9,emissive:C('#3a0508'),emissiveIntensity:.35}));vm.position.set(0,7.8,-.56);g.add(vm);W.valM=vm.material;
  /* set pieces */
  const tg=new THREE.Group();tg.position.set(-3.3,NUTSY,-6.7);g.add(tg);{const b=[],gl=[],rr=nutRng(8);nutPut(b,G.cyl,'#5a3a22',0,.3,0,.14,.6,.14);for(let i=0;i<5;i++){const rad=1.3-i*.22,y=.95+i*.56;nutPut(b,G.cone,i%2?'#1f7a42':'#18653a',0,y,0,rad,1.0,rad);for(let k=0;k<9-i;k++){const a=k/(9-i)*6.2832+i*.5,px=Math.cos(a)*rad*.86,pz=Math.sin(a)*rad*.86;if(pz<-.3*rad)continue;if(k%2)nutPut(b,G.sphL,['#d9362b','#e2b53a','#3b6fb5','#e9ecef'][(k+i)%4],px,y-.42,pz,.085,.085,.085);else nutPut(gl,G.sphL,['#fff3a0','#ff6a5a','#7fd4ff','#ffffff','#9cff9a'][(k+i)%5],px,y-.36,pz,.055,.055,.055);}}
      for(let k=0;k<5;k++){const a=k/5*6.2832;nutPut(gl,G.cone,'#ffe45a',Math.sin(a)*.17,3.95+Math.cos(a)*.17,0,.08,.3,.05,0,0,-a);}nutPut(gl,G.sphL,'#fff3a0',0,3.95,0,.13,.13,.07);nutMesh(b,null,tg);W.treeG=new THREE.MeshBasicMaterial({vertexColors:true});tg.add(new THREE.Mesh(nutBake(gl),W.treeG));}W.tree=tg;
  {const b=[];[[-1.5,-5.9,.5,.4,'#d9362b','#ffd23f'],[-2.2,-5.5,.36,.5,'#3b6fb5','#ffffff'],[-4.6,-5.8,.6,.34,'#2f8f6a','#d9362b'],[-5.1,-6.3,.4,.6,'#8a3aa8','#ffd23f'],[-1.0,-6.6,.44,.3,'#e2b53a','#d9362b']].forEach(q=>{nutPut(b,G.box,q[4],q[0],q[3]/2,q[1],q[2],q[3],q[2]);nutPut(b,G.box,q[5],q[0],q[3]/2,q[1],q[2]*1.02,q[3]*1.02,q[2]*.16);nutPut(b,G.box,q[5],q[0],q[3]/2,q[1],q[2]*.16,q[3]*1.02,q[2]*1.02);nutPut(b,G.sph,q[5],q[0],q[3]+.05,q[1],.1,.06,.06);});W.gifts=nutMesh(b,null,g);W.gifts.position.y=NUTSY;}
  {const b=[];[[-5.4,-7.4,1.25],[-3.9,-6.6,.95],[4.0,-6.9,1.1],[5.5,-7.5,1.3],[-1.2,-7.9,.8],[1.6,-7.8,.9]].forEach(q=>{nutPut(b,G.cyl,'#6a5a52',q[0],.3*q[2],q[1],.1*q[2],.6*q[2],.1*q[2]);for(let i=0;i<4;i++)nutPut(b,G.cone,i%2?'#eef4ff':'#cfe0f5',q[0],(.9+i*.62)*q[2],q[1],(1.0-i*.2)*q[2],1.0*q[2],(1.0-i*.2)*q[2]);});for(let i=0;i<7;i++)nutPut(b,G.sph,'#f4f8ff',-6+i*2,0,-7.6+(i%2)*.5,1.3,.22,.6);W.pines=nutMesh(b,null,g);W.pines.position.y=NUTSY;}
  {const b=[];[-4.7,4.7].forEach((x,j)=>{nutPut(b,G.cyl,'#ffffff',x,1.6,-6.8,.05,3.2,.05);[[.95,j?'#ff6fa5':'#ff8a3a'],[.72,'#ffffff'],[.5,j?'#ff6fa5':'#ff8a3a'],[.27,'#ffffff']].forEach((q,i)=>nutPut(b,G.cyl,q[1],x,3.4,-6.8,q[0],.12+i*.02,q[0],Math.PI/2,0,0));});
    [-3.0,3.0].forEach((x,j)=>{for(let i=0;i<10;i++)nutPut(b,G.cyl,i%2?'#e23d3d':'#ffffff',x,.14+i*.28,-7.5,.1,.28,.1);const sd=j?-1:1;nutPut(b,G.hook,'#ffffff',x+sd*.38,2.86,-7.5,.38,.38,.38);nutPut(b,G.sph,'#e23d3d',x+sd*.76,2.84,-7.5,.1,.1,.1);});
    [[-1.9,'#7fd46a'],[-.7,'#ffd23f'],[.6,'#b98cff'],[1.8,'#ff8a8a'],[-5.9,'#7fd4ff'],[5.9,'#7fd46a']].forEach(q=>{nutPut(b,G.sph,q[1],q[0],.0,-7.6,.48,.62,.4);});W.sweets=nutMesh(b,null,g);W.sweets.position.y=NUTSY;}
  W.ssnow=nutDots(240,0,NUTSY+4.2,-4.2,13,8.6,7.6,.16,.95,false,21);g.add(W.ssnow);
  W.motes=nutDots(110,0,5,1.2,12,7,4.5,.05,.5,true,5);g.add(W.motes);
  /* follow spot: a faint cone of light and a pool on the floor */
  const cg3=new THREE.CylinderGeometry(.06,1,1,20,1,true);cg3.translate(0,-.5,0);cg3.rotateX(-Math.PI/2);W.coneM=new THREE.MeshBasicMaterial({color:C('#fff2d0'),transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});W.cone=new THREE.Mesh(cg3,W.coneM);W.cone.position.set(-7.4,9.6,2.6);W.cone.frustumCulled=false;g.add(W.cone);
  const pt=cvs(64,64,c=>{const gr=c.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,246,220,1)');gr.addColorStop(.7,'rgba(255,240,200,.75)');gr.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=gr;c.fillRect(0,0,64,64);});W.poolM=new THREE.MeshBasicMaterial({map:pt,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false});W.pool=new THREE.Mesh(new THREE.PlaneGeometry(2,2),W.poolM);W.pool.rotation.x=-Math.PI/2;W.pool.position.y=NUTSY+.02;g.add(W.pool);
  return W;}
/* painted backdrops (our own designs) */
function nutBackA(){return cvs(1024,512,(c,w,h)=>{c.fillStyle='#7a2233';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=44){c.fillStyle='rgba(255,210,120,.12)';c.fillRect(x,0,10,h);}c.fillStyle='#4a2a1a';c.fillRect(0,h*.7,w,h*.3);c.fillStyle='#d9b354';c.fillRect(0,h*.7-5,w,7);for(let x=20;x<w;x+=120){c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=3;c.strokeRect(x,h*.74,100,h*.2);}
  /* big window: night and snow */
  const wx=w*.5-150,wy=h*.1;c.fillStyle='#e9d9b0';c.fillRect(wx-12,wy-12,324,h*.5+24);const gr=c.createLinearGradient(0,wy,0,wy+h*.5);gr.addColorStop(0,'#0e1a48');gr.addColorStop(1,'#35508f');c.fillStyle=gr;c.fillRect(wx,wy,300,h*.5);c.fillStyle='#f3f1dc';c.beginPath();c.arc(wx+230,wy+60,26,0,7);c.fill();c.fillStyle='#fff';const r=nutRng(3);for(let i=0;i<70;i++){c.beginPath();c.arc(wx+r()*300,wy+r()*h*.5,1.5+r()*2.5,0,7);c.fill();}c.fillStyle='#e8eef8';c.beginPath();c.ellipse(wx+150,wy+h*.5+10,190,34,0,Math.PI,0);c.fill();c.fillStyle='#e9d9b0';c.fillRect(wx+146,wy,8,h*.5);c.fillRect(wx,wy+h*.25,300,8);
  c.fillStyle='#b3261f';[[wx-60,1],[wx+300,-1]].forEach(q=>{c.beginPath();c.moveTo(q[0],wy-24);c.lineTo(q[0]+60,wy-24);c.quadraticCurveTo(q[0]+30+q[1]*30,wy+h*.3,q[0]+30-q[1]*26,wy+h*.56);c.lineTo(q[0]+(q[1]>0?0:60),wy+h*.56);c.closePath();c.fill();});c.fillStyle='#d9b354';c.fillRect(wx-70,wy-30,440,10);
  /* fireplace with stockings */
  const fx=w*.82;c.fillStyle='#d8cdbc';c.fillRect(fx-110,h*.36,220,h*.34);c.fillStyle='#efe6d6';c.fillRect(fx-126,h*.33,252,20);c.fillStyle='#1c1210';c.fillRect(fx-70,h*.46,140,h*.24);[['#ff8a2a',46],['#ffd23f',28]].forEach(q=>{c.fillStyle=q[0];c.beginPath();c.moveTo(fx-q[1],h*.7);c.quadraticCurveTo(fx-q[1]*.6,h*.7-q[1]*1.6,fx,h*.7-q[1]*2.2);c.quadraticCurveTo(fx+q[1]*.7,h*.7-q[1]*1.4,fx+q[1],h*.7);c.closePath();c.fill();});
  ['#d9362b','#2f8f6a','#d9362b'].forEach((col,i)=>{const x=fx-80+i*70;c.fillStyle=col;c.fillRect(x,h*.37,22,44);c.fillRect(x,h*.37+30,36,16);c.fillStyle='#fff';c.fillRect(x-2,h*.37,26,10);});
  c.strokeStyle='#1f6a3a';c.lineWidth=14;c.beginPath();c.moveTo(fx-126,h*.3);c.quadraticCurveTo(fx,h*.38,fx+126,h*.3);c.stroke();
  /* tall clock: both hands on twelve */
  const kx=w*.17;c.fillStyle='#5a3418';c.fillRect(kx-40,h*.16,80,h*.54);c.fillStyle='#6f4320';c.fillRect(kx-48,h*.12,96,24);c.fillStyle='#f6eeda';c.beginPath();c.arc(kx,h*.27,30,0,7);c.fill();c.strokeStyle='#d9b354';c.lineWidth=4;c.stroke();c.strokeStyle='#1d1d22';c.lineWidth=4;c.beginPath();c.moveTo(kx,h*.27);c.lineTo(kx,h*.27-24);c.stroke();c.fillStyle='#1d1d22';for(let i=0;i<12;i++){const a=i/12*6.283;c.fillRect(kx+Math.sin(a)*24-1.5,h*.27-Math.cos(a)*24-1.5,3,3);}c.fillStyle='#2a180c';c.fillRect(kx-22,h*.38,44,h*.26);c.fillStyle='#d9b354';c.beginPath();c.arc(kx,h*.56,12,0,7);c.fill();c.fillRect(kx-1.5,h*.38,3,h*.18);
  c.strokeStyle='#1f6a3a';c.lineWidth=12;c.beginPath();for(let x=0;x<=w;x+=128){c.moveTo(x,6);c.quadraticCurveTo(x+64,60,x+128,6);}c.stroke();c.fillStyle='#d9362b';for(let x=0;x<=w;x+=128){c.beginPath();c.arc(x,12,9,0,7);c.fill();}});}
function nutBackC(){return cvs(1024,512,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#0d1a4a');gr.addColorStop(.6,'#3e63a8');gr.addColorStop(1,'#cfe0f5');c.fillStyle=gr;c.fillRect(0,0,w,h);const r=nutRng(9);c.fillStyle='#fff';for(let i=0;i<120;i++){c.globalAlpha=.4+r()*.6;c.beginPath();c.arc(r()*w,r()*h*.55,.8+r()*1.8,0,7);c.fill();}c.globalAlpha=1;c.fillStyle='#f6f4e2';c.beginPath();c.arc(w*.76,h*.2,40,0,7);c.fill();c.fillStyle='rgba(246,244,226,.18)';c.beginPath();c.arc(w*.76,h*.2,70,0,7);c.fill();
  [[.62,'#5f7fb8',.55],[.74,'#93aed8',.8],[.86,'#dfe9f8',1.1]].forEach((L,j)=>{c.fillStyle=L[1];c.beginPath();c.moveTo(0,h);c.lineTo(0,h*L[0]);for(let x=0;x<=w;x+=40)c.lineTo(x,h*L[0]+Math.sin(x*.012+j*2)*14);c.lineTo(w,h);c.closePath();c.fill();for(let i=0;i<9;i++){const x=(i+.5+(r()-.5)*.6)*w/9,s=L[2]*(60+r()*50),y=h*L[0]+8;c.beginPath();for(let k=0;k<3;k++){c.moveTo(x,y-s*(1.5-k*.1));c.lineTo(x-s*(.22+k*.12),y-s*(.9-k*.38));c.lineTo(x+s*(.22+k*.12),y-s*(.9-k*.38));}c.closePath();c.fill();}});});}
function nutBackD(){return cvs(1024,512,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ffb6d5');gr.addColorStop(.6,'#ffd9a8');gr.addColorStop(1,'#fff1c9');c.fillStyle=gr;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.85)';[[150,90,60],[420,60,44],[820,100,70],[640,150,40]].forEach(q=>{for(let k=-1;k<=1;k++){c.beginPath();c.arc(q[0]+k*q[2]*.7,q[1]+Math.abs(k)*10,q[2]*(k?.6:.8),0,7);c.fill();}});
  [[0,'#ff9fc4',.7,.9],[1,'#b9e6a0',.78,1.3],[2,'#ffe08a',.86,.7]].forEach(L=>{c.fillStyle=L[1];c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=20)c.lineTo(x,h*L[2]-Math.abs(Math.sin(x*.006*L[3]+L[0]))*60);c.lineTo(w,h);c.closePath();c.fill();});
  /* a candy castle of our own: striped towers with ice-cream domes */
  const cx=w/2,by=h*.74;[[-170,150,70,'#ffffff','#ff8fb8'],[170,150,70,'#ffffff','#8fd0ff'],[-80,210,80,'#fff3c9','#ff8fb8'],[80,210,80,'#fff3c9','#b9a0ff'],[0,280,110,'#ffffff','#ff6fa5']].forEach(q=>{const x0=cx+q[0]-q[2]/2;for(let y=0;y<q[1];y+=22){c.fillStyle=(y/22)%2?q[3]:q[4];c.fillRect(x0,by-y-22,q[2],22);}c.fillStyle=q[4];c.beginPath();c.arc(cx+q[0],by-q[1],q[2]*.62,Math.PI,0);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(cx+q[0],by-q[1]-q[2]*.5,q[2]*.26,0,7);c.fill();c.fillStyle='#e23d3d';c.beginPath();c.arc(cx+q[0],by-q[1]-q[2]*.78,q[2]*.12,0,7);c.fill();c.fillStyle='#7a4a2a';c.beginPath();c.arc(cx+q[0],by-q[1]*.45,q[2]*.16,Math.PI,0);c.fillRect(cx+q[0]-q[2]*.16,by-q[1]*.45,q[2]*.32,q[2]*.3);c.fill();});
  c.fillStyle='#7a4a2a';c.beginPath();c.arc(cx,by,36,Math.PI,0);c.fill();
  const r=nutRng(4);for(let i=0;i<26;i++){c.fillStyle=['#ff6fa5','#7fd4ff','#ffd23f','#9cff9a','#ffffff'][i%5];c.beginPath();c.arc(r()*w,h*(.8+r()*.2),5+r()*7,0,7);c.fill();}});}

/* ---------- the cast ---------- */
function nutBuildCast(S,W){const G=NUTG,sg=new THREE.Group();S.add(sg);W.stageG=sg;const add=(o,par)=>{const D=nutFig(o);(par||sg).add(D.g);D.g.visible=false;if(!par)D.g.scale.setScalar(1.2);W.all.push(D);return D;};W.all=[];
  const girl={L:.86,T:.46,R:.125,A:.56,W:.17,lr:.05,ar:.034,bare:1},hairs=['#2a1c14','#8a5a2b','#c9a24a','#4a2f1b','#1a1a1e','#a8452c'],skins=['#f1c9a5','#c68a5f','#f6d7bd','#8d5a3b','#e0ac85','#f1c9a5'];
  W.clara=add({L:.62,T:.38,R:.125,A:.42,W:.15,lr:.05,ar:.034,top:'#bfe0ff',b:'long',bot:'#d5ecff',bot2:'#ffffff',leg:'#f6d7c0',shoe:'#ff9fc0',hair:'#8a5a2b',hs:'long',hat:'bow',puff:1,smile:1});
  W.uncle=add({L:.95,top:'#4a2a6a',b:'coat',bot:'#4a2a6a',leg:'#22222c',shoe:'#111111',hair:'#d0d0d8',hat:'top',btn:'#e2b53a',sash:'#e2b53a',cuff:'#ffffff'});
  W.pk=[add({L:.58,T:.36,R:.125,A:.4,W:.15,lr:.05,ar:.034,top:'#2f8f6a',leg:'#e9ecef',shoe:'#111111',hair:'#2a1c14',belt:'#111111',smile:1}),add({L:.58,T:.36,R:.125,A:.4,W:.15,lr:.05,ar:.034,top:'#ffd23f',b:'skirt',bot:'#ffb52e',leg:'#ffffff',shoe:'#d9362b',hair:'#1a1a1e',hs:'bun',hat:'bow',hatC:'#d9362b',skin:'#c68a5f',smile:1})];
  W.nutc=add({top:'#d9261f',leg:'#f4f1e6',shoe:'#111111',boot:1,hair:'#e9ecef',hat:'shako',btn:'#e2b53a',belt:'#111111',sash:'#f4f1e6',cuff:'#e2b53a',glove:'#ffffff',smile:1});
  W.sold=[0,1,2].map(i=>add({top:'#2f5fb5',leg:'#f4f1e6',shoe:'#111111',boot:1,hair:hairs[i],skin:skins[i],hat:'shako',plume:'#ffffff',btn:'#e2b53a',belt:'#ffffff',glove:'#ffffff'}));
  W.king=add({mouse:1,skin:'#9c9ca8',top:'#8c8c98',leg:'#8c8c98',shoe:'#f2a7b5',L:.6,T:.62,W:.3,R:.2,A:.44,lr:.075,ar:.05,hat:'crown',glove:'#f2a7b5'});
  W.mice=[0,1].map(i=>add({mouse:1,skin:i?'#b0a79c':'#a8a8b4',top:i?'#a0978c':'#9898a4',leg:i?'#a0978c':'#9898a4',shoe:'#f2a7b5',L:.46,T:.5,W:.25,R:.165,A:.36,lr:.065,ar:.045,glove:'#f2a7b5'}));
  W.snow=[0,1,2,3,4,5].map(i=>add(Object.assign({top:'#f4f8ff',b:'tutu',bot:'#ffffff',bot2:'#cfe6ff',leg:'#f6eef0',shoe:'#e9eef7',hair:hairs[i],skin:skins[i],hs:'bun',hat:'tiara'},girl)));
  W.fairy=add(Object.assign({top:'#ff8fc0',b:'tutu',bot:'#ff9fd0',bot2:'#ffe0f0',leg:'#ffe6ee',shoe:'#ff7fb5',hair:'#3a2618',hs:'bun',hat:'tiara',hatC:'#f2c230',smile:1},girl));
  W.flow=[0,1,2,3,4,5].map(i=>{const c=['#ff8fb0','#ffb46a','#c79bff'][i%3];return add(Object.assign({top:'#3f9a5a',b:'long',bot:c,bot2:'#ffffff',leg:'#f6eef0',shoe:'#ffb6d0',hair:hairs[5-i],skin:skins[5-i],hs:'bun',hat:'petal',hatC:c},girl));});
  /* the wooden nutcracker toy */
  {const b=[];nutPut(b,G.cyl,'#f4f1e6',-.035,.09,0,.028,.18,.028);nutPut(b,G.cyl,'#f4f1e6',.035,.09,0,.028,.18,.028);nutPut(b,G.cyl,'#d9261f',0,.26,0,.07,.18,.06);nutPut(b,G.sph,'#f1c9a5',0,.4,0,.06,.065,.06);nutPut(b,G.cyl,'#17171c',0,.5,0,.05,.12,.05);nutPut(b,G.cyl,'#e2b53a',0,.45,0,.054,.025,.054);nutPut(b,G.box,'#ffffff',0,.36,.052,.05,.035,.02);[-1,1].forEach(k=>nutPut(b,G.cyl,'#d9261f',k*.085,.25,0,.02,.16,.02));nutPut(b,G.box,'#111111',0,.012,.01,.13,.024,.09);W.toy=nutMesh(b,null,sg);W.toy.scale.setScalar(1.25);}
  /* the people we follow */
  const ps=new THREE.Group();S.add(ps);
  W.kid=add({L:.4,T:.32,R:.15,A:.3,W:.15,lr:.055,ar:.04,top:'#c2185b',b:'skirt',bot:'#c2185b',leg:'#f6e0ea',shoe:'#3a2230',hair:'#6a3f1f',hs:'pig',bow:'#ff8fc0',smile:1,headSep:1},ps);   /* our girl: a party dress, white tights, pigtails */
  {const K=W.kid,b=[],T=K.T,Wd=K.W,R=K.R;nutPut(b,nutTap(.9,1.06),'#d9362b',0,T*.42,0,Wd*1.16,T*1.2,Wd*.94);nutPut(b,G.tor,'#ffd23f',0,T+.01,0,Wd*.62,Wd*.62,1.5,Math.PI/2,0,0);for(let i=0;i<3;i++)nutPut(b,G.sphL,'#ffd23f',0,T*(.2+i*.28),Wd*.93,.022,.022,.014);
    const c1=nutMesh(b,null,K.torso),hb=[];nutPut(hb,G.cap,'#3b6fb5',0,R*.12,0,R*1.1,R*1.08,R*1.1,-.25,0,0);nutPut(hb,G.cyl,'#ffffff',0,R*.34,.01,R*1.08,R*.26,R*1.06,-.25,0,0);nutPut(hb,G.sph,'#ffffff',0,R*1.2,-R*.25,R*.3,R*.3,R*.3);const c2=nutMesh(hb,null,K.head);
    K.coat=[c1,c2];[K.aP,K.aM].forEach(a=>{const q=[];nutPut(q,G.cyl,'#d9362b',0,-K.A*.42,0,.056,K.A*.84,.056);nutPut(q,G.sph,'#d9362b',0,0,0,.066,.066,.066);nutPut(q,G.sph,'#3b6fb5',0,-K.A,0,.055,.06,.055);K.coat.push(nutMesh(q,null,a));});}
  W.grown=add({top:'#6a4a8a',b:'coat',bot:'#6a4a8a',leg:'#2a2a3a',shoe:'#3a2a22',hair:'#3a2618',hs:'bun',smile:1,headSep:1,belt:'#4a2f6a',cuff:'#9fd8ff'},ps);
  W.dad=add({top:'#2f5a7a',b:'coat',bot:'#2f5a7a',leg:'#2a2a33',shoe:'#2a1e18',hair:'#4a2f1b',beard:'#4a2f1b',smile:1,headSep:1,cuff:'#ffd23f'},ps);   /* Dad (Mom is W.grown) */
  W.usher=add({top:'#b3261f',leg:'#1d1d26',shoe:'#111111',hair:'#2a1c14',hat:'pill',btn:'#e2b53a',cuff:'#e2b53a',smile:1,headSep:1,skin:'#c68a5f',glove:'#ffffff'},ps);
  W.cond=add({top:'#16161c',b:'coat',bot:'#16161c',leg:'#16161c',shoe:'#111111',hair:'#c9c9d2',hs:'long',baton:1,cuff:'#ffffff',headSep:1},ps);
  W.ticket=new THREE.Mesh(new THREE.BoxGeometry(.4,.22,.02),new THREE.MeshBasicMaterial({color:C('#ffd23f')}));ps.add(W.ticket);W.cast=W.all.filter(D=>D.g.parent===sg);}

/* ---------- build everything once ---------- */
function nutBuild(){if(NUT.built)return;NUT.built=true;nutGeo();const S=new THREE.Scene();S.background=new THREE.Color(0x05030a);const W=nutW={scene:S};
  W.out=nutBuildOut(S);W.lob=nutBuildLob(S);Object.assign(W,nutBuildHall(S));W.hall=W.g;nutBuildCast(S,W);
  W.amb=new THREE.AmbientLight(0xffffff,.5);S.add(W.amb);W.key=new THREE.PointLight(C('#ffe2b8'),1.2,45,1);S.add(W.key);
  W.sp=[-1,1].map(sd=>{const l=new THREE.SpotLight(0xffffff,1,34,.62,.7,0);l.position.set(sd*4.5,11.2,5.5);l.target.position.set(-sd*1.2,NUTSY,-4.4);S.add(l);S.add(l.target);return l;});
  W.fol=new THREE.SpotLight(C('#fff2d8'),0,30,.11,.5,0);W.fol.position.set(-7.4,9.6,2.6);S.add(W.fol);S.add(W.fol.target);
  W.foot=new THREE.PointLight(C('#ffd9a0'),0,9,1);W.foot.position.set(0,NUTSY+.5,-.2);S.add(W.foot);W.kidL=new THREE.PointLight(C('#ffd9b0'),0,4.5,1);W.kidL.position.set(NUTKX-.4,NUTKY+1.7,NUTKZ-1.3);S.add(W.kidL);
  W.tint=[['#ffdcae','#ffffff',1],['#8fa8ff','#5a6cc8',.9],['#d8eaff','#93a8dc',1],['#ffd6e6','#d6cad8',1],['#fff0d8','#d6cad8',1]].map(q=>({w:C(q[0]),b:C(q[1]),k:q[2]}));
  W.ambC=[C('#56669c'),C('#fff0d8'),C('#ffe8cc'),C('#2c2c5c')];W.bgC=[new THREE.Color(0x0a1030),new THREE.Color(0x120a08),new THREE.Color(0x05030a)];
  nutHud();}
function nutScene(){if(!NUT.built)nutBuild();return nutW.scene;}

/* ---------- HUD (made here, so index.html is untouched) ---------- */
function nutHud(){if($('nutHud'))return;const st=document.createElement('style');st.textContent=
  '#nutHud{position:fixed;inset:0;pointer-events:none;z-index:4}'+
  '#nutcap{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:6px 20px 6px 12px;border-radius:24px;background:rgba(255,255,255,.86);-webkit-backdrop-filter:blur(12px) saturate(1.4);backdrop-filter:blur(12px) saturate(1.4);border:1px solid rgba(255,255,255,.7);box-shadow:0 8px 22px rgba(0,0,0,.45);transition:opacity .5s;opacity:0;max-width:calc(100% - 250px);width:max-content;box-sizing:border-box;pointer-events:none}'+
  '#nutcap span{font-size:34px;line-height:1}#nutcap b{font-size:clamp(19px,3.4vw,30px);font-weight:800;color:#1d2440;line-height:1.08}'+
  '#nutcap .num{display:inline-flex;align-items:center;justify-content:center;width:1.2em;height:1.2em;border-radius:50%;background:#ffd23f;color:#1d2440;font-style:normal;font-weight:800;font-size:30px}'+
  '#nutact{right:16px;bottom:16px;width:96px;height:96px;font-size:50px;background:#ffd23f;pointer-events:auto;border:0;padding:0}'+
  '#nutskip{left:12px;bottom:12px;width:46px;height:46px;font-size:20px;opacity:.72;pointer-events:auto;border:0;padding:0}'+
  '#nutmeter{position:fixed;top:17px;left:50%;transform:translateX(-50%);height:40px;padding:0 10px;border-radius:20px;background:rgba(20,16,44,.6);display:flex;align-items:center;gap:1px;font-size:17px;box-shadow:0 3px 0 #0004;white-space:nowrap}'+
  '#nutmeter i{font-style:normal;opacity:.28;filter:grayscale(1);transition:opacity .6s,transform .6s}#nutmeter i.on{opacity:1;filter:none;transform:scale(1.18)}'+
  '#nutbr{position:fixed;left:76%;top:46%;width:170px;height:170px;margin:-85px 0 0 -85px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffffff,#b9e2ff 55%,#62aee8);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:23px;color:#1d2440;box-shadow:0 0 0 8px rgba(255,255,255,.3),0 10px 30px rgba(0,0,0,.5);text-align:center;line-height:1.1}'+
  '@media (orientation:portrait){#nutcap{bottom:128px;max-width:calc(100% - 24px)}#nutmeter{top:78px}#nutbr{left:50%;top:27%}}'+
  '@media (orientation:landscape) and (max-height:430px){#nutact{width:86px;height:86px;font-size:44px}#nutcap{bottom:12px;max-width:calc(100% - 236px)}#nutcap b{font-size:21px}#nutcap span{font-size:28px}#nutcap .num{font-size:24px}#nutbr{width:140px;height:140px;margin:-70px 0 0 -70px;font-size:20px}}'+
  '@media (orientation:landscape) and (max-width:620px){#nutmeter{font-size:13px;padding:0 8px;height:34px;top:20px;left:calc(50% + 52px)}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='nutHud';h.className='hide';
  h.innerHTML='<div id="nutmeter" aria-label="Calm meter"></div><div id="nutcap"></div><div id="nutbr" class="hide"></div><button class="big hide" id="nutact" aria-label="Tap"></button><button class="rb" id="nutskip" aria-label="Skip to the next part">⏭</button>';document.body.appendChild(h);
  $('nutmeter').innerHTML=new Array(9).join('<i>❄️</i>');
  $('nutact').onclick=()=>{audioInit();nutTap1();};$('nutskip').onclick=()=>{audioInit();nutSkip();};}
function nutCapNow(e,w,ms){const b=$('nutcap');if(!b||!NUT.on)return;b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;clearTimeout(NUT.capT);NUT.capT=setTimeout(()=>{b.style.opacity=0;},ms||3600);}
const nutCap=capQueue(nutCapNow,2300);
function nutCapOff(){nutCap.flush();clearTimeout(NUT.capT);const b=$('nutcap');if(b)b.style.opacity=0;}

/* ---------- the story: [time, picture, caption, spoken line, action] ---------- */
const NUTCUE=[
  [.6,'🎭','The Grand Theatre','Here is the Grand Theatre. Tonight we will see a ballet. The Nutcracker.'],
  [4.6,'❄️','Snow is falling','It is evening, and snow is falling. People are going inside.'],
  [8.2,'🎫','Here is your ticket','Here is your golden ticket. Tap the ticket to give it to the usher.'],
  [15.2,'😊','Thank you! Come in.','Thank you. Come in, and enjoy the show.','ding'],
  [20.4,'🚶','Walking feet inside','Look, a red carpet. Inside, we use our walking feet.'],
  [24.6,'✨','A sparkly chandelier','Look up! A big sparkly chandelier.'],
  [29.4,'🏛️','What a big theatre!','Wow. What a big theatre. Look at the big red curtain.'],
  [33.6,'🔎','Find row 3, seat 4','Let us find your seat. Row three, seat four.'],
  [37.3,'','','Count the rows with me. One. Two. Three.'],
  [37.6,'<i class="num">1</i>','Row 1','','now'],[38.8,'<i class="num">2</i>','Row 2','','now'],[40.0,'<i class="num">3</i>','Row 3. That is our row!','','now'],
  [41.5,'','','Now count the seats. One. Two. Three. Four.'],
  [41.9,'<i class="num">1</i>','Seat 1','','now'],[42.8,'<i class="num">2</i>','Seat 2','','now'],[43.7,'<i class="num">3</i>','Seat 3','','now'],[44.6,'<i class="num">4</i>','Seat 4. We found it!','','now'],
  [46.2,'💺','This is your seat','Here it is. This is your seat.'],
  [50.2,'🧥','Coat off','First, coat off.'],
  [53.3,'🪑','We sit on our bottom','We sit on our bottom.'],
  [56.6,'👟','Feet stay down','Feet stay down. Quiet feet.'],
  [60.3,'💡','The lights go down','When the lights go down, the show is starting.'],
  [64.6,'🌙','Dark is okay','It is dark, and that is okay. I am right here.'],
  [68.6,'🤫','Quiet voices. Tap the shh.','Quiet voices now. Tap the shh.'],
  [73.6,'🎻','The orchestra tunes','Listen. The orchestra is tuning up.','tune'],
  [78.6,'🪄','Tap, tap, tap','The conductor taps. Here we go.','taps'],
  [82.3,'🎭','The curtain opens!','The curtain opens!'],
  [84,'','','','m:march:marchB'],
  [87.4,'🎄','A Christmas party','It is a Christmas party. Look at the tree.'],
  [94.2,'🎁','A present for Clara','Clara gets a present. A wooden nutcracker soldier.'],
  [101.5,'💃','Clara dances','Clara loves her nutcracker. She dances.'],
  [110.6,'🙌','Hands in your lap','Lovely watching. Hands in your lap. Tap the hands.','m:'],
  [116.4,'🕛','Midnight. Dong, dong.','It is midnight. Everyone is asleep.','bong'],
  [120,'🌲','The tree grows BIG','Look! The tree grows big, big, big. Clara looks small.','m:grow'],
  [127,'🥁','Toy soldiers march','The toy soldiers march. Left, right, left, right.','m:march:marchB'],
  [132.6,'🐭','The Mouse King','Here comes the Mouse King with his crown. The mice are silly, not scary.','m:mice'],
  [139.4,'👋','Bye bye, silly mice','Shoo! The silly mice run away. Bye bye, mice.','m:march:marchB'],
  [144.6,'🤫','Whisper if you need something','If you need something, whisper to Mom or Dad.','m:'],
  [150.4,'❄️','The snowflakes dance','Now the snowflakes dance.','m:snow:snowB'],
  [157.6,'👀','Eyes on the stage','Eyes on the stage. Watch them twirl.'],
  [165.5,'🌀','Round and round','Round and round they go.'],
  [176.6,'🫧','Feel wiggly? Big slow breath','If you feel wiggly, take a big slow breath. Breathe in.','m:'],
  [181.6,'','','And breathe out. Slowly.'],
  [186.4,'🍭','The Land of Sweets','Welcome to the Land of Sweets.','m:plum:plumB'],
  [192.4,'🧚','The Sugar Plum Fairy','The Sugar Plum Fairy dances on her toes.'],
  [201.6,'🌸','The flowers waltz','The flowers waltz in a circle. One, two, three.','m:waltz:waltzB'],
  [210.6,'💺','Stay in your seat','Stay in your seat until the very end. Almost there.'],
  [219.3,'🙇','Everybody bows','The dance is over. All the dancers bow.','m:trepak:trepakB'],
  [231.3,'🎭','The curtain closes','The curtain closes. The lights come up.','m:'],
  [237,'👏','Now we clap!','Now we clap! Tap the hands to clap.'],
  [243.5,'🌟','Bravo!','Bravo! Bravo!'],
  [251.2,'💛','You sat so calmly','You sat so calmly. You were a wonderful audience.']];
function nutFire(q){const a=q[4]||'';if(q[2]){if(a==='now'){nutCap.flush();nutCapNow(q[1],q[2],2600);}else nutCap(q[1],q[2],q[0]>250?4600:3700);}if(q[3])say(q[3]);
  if(a==='ding')snd.ding();
  if(a==='tune'){nutTone(440,4.2,'sawtooth',.022,.3);nutTone(441.5,3.8,'triangle',.05,.7);nutTone(220,3.4,'sawtooth',.018,1.1);nutTone(659.3,2.6,'triangle',.03,1.6);nutTone(330,2.4,'triangle',.03,2.0);}
  if(a==='taps')[.9,1.25,1.6].forEach(w=>nutTone(1900,.05,'square',.05,w));
  if(a==='bong')[0,1.1,2.2].forEach(w=>{nutTone(196,1.6,'sine',.14,w,1);nutTone(392,1.0,'sine',.05,w,1);});
  if(a.slice(0,2)==='m:'){const p=a.split(':');nutPlay(p[1],p[2]);}}

/* ---------- taps ---------- */
function nutBtnFor(t){const T=NUTT;if(t>=8.2&&t<15&&NUT.give>1e8)return '🎫';if(t>=68.6&&t<76&&NUT.shh>1e8)return '🤫';if(t>=110.6&&t<116.5&&NUT.hands>1e8)return '🙌';if(t>=237&&t<T.Y)return '👏';return '';}
function nutTap1(){if(!NUT.on)return;const t=NUT.t,b=nutBtnFor(t);if(!b)return;
  if(b==='🎫'){NUT.give=15;NUT.t=15;nutCapOff();NUT.bonus++;}
  else if(b==='🤫'){NUT.shh=t;nutShhSnd();NUT.bonus++;nutCap.flush();nutCapNow('🤫','Shh. Nice and quiet.',2600);say('Shh. Nice and quiet.');}
  else if(b==='🙌'){NUT.hands=t;NUT.bonus++;snd.chime();nutCap.flush();nutCapNow('🙌','Calm hands. Well done!',2600);}
  else if(b==='👏'){NUT.clapT=t;NUT.claps++;for(let i=0;i<5;i++)nutClapSnd(.3-i*.03,i*.085+Math.random()*.02);}}
function nutSkip(){if(!NUT.on||NUT.fin)return;let n=NUTT.Z;for(let i=0;i<NUTSKIP.length;i++)if(NUTSKIP[i]>NUT.t+.3){n=NUTSKIP[i];break;}NUT.t=n;NUT.cutAt=n;NUT.snap=true;NUT.ci=0;while(NUT.ci<NUTCUE.length&&NUTCUE[NUT.ci][0]<n)NUT.ci++;nutCapOff();nutPlay();try{speechSynthesis.cancel();}catch(e){}
  /* pick the music up where the story is */
  let m=null;for(let i=0;i<NUT.ci;i++){const a=NUTCUE[i][4]||'';if(a.slice(0,2)==='m:')m=a;}if(m){const p=m.split(':');if(p[1]!=='grow')nutPlay(p[1],p[2]);}if(typeof camDip==='function')camDip();}

/* ---------- enter / leave ---------- */
function nutEnter(){nutBuild();NUT.on=true;NUT.id++;NUT.t=0;NUT.ci=0;NUT.sec=-1;NUT.scn=-1;NUT.give=1e9;NUT.shh=1e9;NUT.hands=1e9;NUT.clapT=-99;NUT.claps=0;NUT.bonus=0;NUT.met=-1;NUT.btn='?';NUT.fin=false;NUT.br=false;NUT.clapAcc=0;NUT.cutAt=-1;NUT.snap=true;nutPlay();nutCapOff();
  $('nutHud').classList.remove('hide');$('nutbr').classList.add('hide');const cb=$('camb');NUT.camb=cb.classList.contains('hide');cb.classList.add('hide');
  cam.near=.3;cam.far=400;cam.up.set(0,1,0);cam.updateProjectionMatrix();if(AC&&NUT.bus)NUT.bus.gain.value=1;nutUpd(0);}
function nutLeave(){NUT.on=false;NUT.id++;nutCapOff();nutPlay();const h=$('nutHud');if(h)h.classList.add('hide');const cb=$('camb');if(cb&&!NUT.camb)cb.classList.remove('hide');
  if(NUT.bus){try{NUT.bus.gain.value=0;NUT.bus.disconnect();}catch(e){}NUT.bus=null;}cam.far=14000;cam.updateProjectionMatrix();}

/* ---------- the five little dances (each a pure function of its own clock u) ----------
   Stage rules every dance keeps: dancers come on and go off only in the lanes between the black wing flats
   (z -1.6 in front of the first flat, z -3.9 between the flats), are hidden once they are past x=+-8 in the wings,
   keep their feet on the floor, and never share a spot or cross through each other or the scenery. */
const NUTLANE=[-1.6,-3.9];
/* the angle a minus b, wrapped to -pi..pi */
function nutWrap(a){a=(a+Math.PI)%6.2832;if(a<0)a+=6.2832;return a-Math.PI;}
function nutYawL(a,b,k){return a+nutWrap(b-a)*k;}
function nutArmsL(D,rp,rm,fp,fm,k){D.aP.rotation.z=nutL(D.aP.rotation.z,rp,k);D.aM.rotation.z=nutL(D.aM.rotation.z,-rm,k);D.aP.rotation.x=nutL(D.aP.rotation.x,fp,k);D.aM.rotation.x=nutL(D.aM.rotation.x,fm,k);}
/* walk on from the wings: along a lane, then curve to the spot. Returns position + heading */
const NUTEN={};
function nutPathYaw(R,q,face,k){const n=R.X.length-1,he=Math.atan2(R.X[n]-R.X[n-1],R.Z[n]-R.Z[n-1]),h=he+nutWrap(Math.atan2(q.hx,q.hz)-he),f=he+nutWrap(face-he);return nutL(h,f,k);}
function nutOnPath(key,sd,lane,tx,tz,via){let R=NUTEN[key];if(!R){const p=[[sd*8.3,lane],[sd*6.0,lane]];if(via)p.push(via);p.push([tx,tz]);R=NUTEN[key]=nutRoute(p,.7);}return R;}
function nutScA(u){const W=nutW,cl=W.clara,un=W.uncle;u=Math.max(0,u);
  for(let i=0;i<2;i++){const D=W.pk[i],a=Math.min(u,13)*1.25+i*Math.PI,x0=3.5+Math.cos(a)*1.25,z0=-4.4+Math.sin(a)*1.05,k=ss(13,14.5,u),ka=ss(13,13.7,u),ty=Math.atan2(-Math.sin(a),Math.cos(a));
    nutSet(D,nutL(x0,4.4+i*.8,k),nutL(Math.abs(Math.sin(u*5+i))*.1,Math.abs(Math.sin(u*4+i))*.05,ka),nutL(z0,-3.3-i*1.4,k),nutYawL(ty,-1.1,k));nutStep(D,u*10+i*2,.55*(1-ka));const c=Math.sin(u*9+i)*.22;nutArms(D,nutL(1.2,.3+c,ka),nutL(1.2,.3+c,ka),-1.15*ka);}
  const k1=ss(3,7.5,u),k2=ss(12.5,15,u),ux=nutL(nutL(-8.3,-1.5,k1),-4.3,k2),usp=nutDss(3,7.5,u)*6.8+nutDss(12.5,15,u)*2.8;nutSet(un,ux,0,-3.7,Math.PI/2);nutStep(un,u*7,.45*clamp(usp/.9,0,1));
  const of=ss(8.5,9.6,u)-ss(11.6,12.4,u);nutArms(un,.1,.1,-(.55+.9*of)*(1-ss(11.2,11.9,u)));{const cw=ss(15,15.5,u)*ss(0,.35,Math.sin(u*.7)),c=Math.sin(u*8)*.2;nutArmsL(un,.3+c,.3+c,-1.1,-1.1,cw);}
  let cx,cz,cy=0,yw=0,hold=0,hk=0;
  const x7=.6+Math.sin(7)*1.5,z7=-2.9+Math.cos(14)*.3,y7=Math.cos(7)*1.2,PX=.6,PZ=-3.05;
  if(u<7){cx=.6+Math.sin(u)*1.5;cz=-2.9+Math.cos(u*2)*.3;cy=Math.abs(Math.sin(u*5))*.1;yw=Math.cos(u)*1.2;nutSet(cl,cx,cy,cz,yw);nutStep(cl,u*10,.5);nutArms(cl,1.3+Math.sin(u*5)*.2,1.3-Math.sin(u*5)*.2);}
  else if(u<12){const k=ss(7,9.3,u),b=ss(7,7.6,u);cx=nutL(x7,-.45,k);cz=nutL(z7,-3.7,k);yw=nutYawL(y7,-1.5708,k);cy=Math.abs(Math.sin(u*5))*.1*(1-b);nutSet(cl,cx,cy,cz,yw);nutStep(cl,u*10,Math.max(.45*clamp(nutDss(7,9.3,u)*2.6/.8,0,1),.5*(1-b)));
    const ar=1.3+Math.sin(u*5)*.2*(1-b);nutArms(cl,nutL(ar,.15,b),nutL(ar,.15,b),-1.2*ss(9.6,10.6,u));hold=1;}
  else if(u<16.5){const k=ss(12,13.5,u),up=ss(12,12.6,u);cx=nutL(-.45,PX,k);cz=nutL(-3.7,PZ,k);yw=-1.5708+ss(12,16.5,u)*10.8;nutSet(cl,cx,cy,cz,yw);nutArms(cl,nutL(.15,2.75,up),nutL(.15,2.75,up),-1.2*(1-up));nutStep(cl,u*14,.12*ss(12,12.4,u)*(1-ss(16.1,16.5,u)),1);hold=2;hk=up;}
  else if(u<22.5){const a=1.5708+(u-16.5)*1.0472,dn=ss(16.5,17.1,u),y0=-1.5708+10.8;cx=PX+Math.cos(a)*1.55;cz=-4.6+Math.sin(a)*1.55;const st=1-ss(21.8,22.5,u);cy=Math.abs(Math.sin(u*5))*.14*dn*st;yw=nutYawL(y0,Math.atan2(-Math.sin(a),Math.cos(a)),dn);nutSet(cl,cx,cy,cz,yw);nutStep(cl,u*10,.6*dn*st);nutArms(cl,nutL(2.75,.2,dn),nutL(2.75,.2,dn),-1.3*dn);hold=2;hk=1-dn;}
  else{cx=PX;cz=PZ;const k=ss(22.5,23.2,u)-ss(24.8,25.4,u),c=ss(25.3,26,u);yw=-1.5708*(1-ss(22.5,23.1,u))+.45*k;nutSet(cl,cx,0,cz,yw);nutArab(cl,k);nutArms(cl,.2+1.3*k,.2,-1.3,-1.3+1.0*k);nutCurtsy(cl,c);hold=1;}
  /* the toy: on the uncle's hands, then to Clara's hands, then up over her head while she spins, and back down */
  const ty=W.toy,tk=ss(10.4,11.3,u),hx=cx+Math.sin(yw)*.24,hz=cz+Math.cos(yw)*.24;ty.visible=true;ty.scale.setScalar(1.25);
  if(hold===2){nutV.set(hx,NUTSY+cy+.82,hz);ty.position.set(nutL(nutV.x,cx,hk),nutL(nutV.y,NUTSY+cy+1.62,hk),nutL(nutV.z,cz,hk));}else ty.position.set(nutL(ux+.45,hx,tk),NUTSY+nutL(1.12,cy+.82,tk),nutL(-3.7,hz,tk));ty.rotation.y=tk<.5?1.5708:yw;
  const sk=ss(6.5,8.5,u);NUT.spx=nutL(0,cx,sk);NUT.spz=nutL(-4,cz,sk);NUT.spy=1.0;NUT.spk=.55+.35*sk;}
function nutScB(u){const W=nutW,cl=W.clara;u=Math.max(0,u);
  const k=ss(0,3,u),k2=ss(10,12.5,u),cx=nutL(nutL(7.5,2.2,k),4.5,k2),cz=nutL(-3.2,-2.2,k2),yw=nutL(nutL(-1.57,-1.05,k),-1.25,k2),wo=ss(3.5,6,u)-ss(9.5,10.5,u),csp=nutDss(0,3,u)*5.3+nutDss(10,12.5,u)*2.5;
  nutSet(cl,cx,Math.abs(Math.sin(u*6))*.12*ss(23.8,24.2,u),cz,yw);nutStep(cl,u*9,.35*clamp(csp/.8,0,1));nutArms(cl,.15+1.9*wo,.15+1.9*wo,-1.2*(1-wo)*(1-ss(9.5,10,u)));cl.torso.rotation.x=-.18*wo;
  {const c=Math.sin(u*10)*.22;nutArmsL(cl,.3+c,.3+c,-1.15,-1.15,ss(23.8,24.3,u));}
  /* the toy glows small and is gone: it has become the Nutcracker */
  const tg=1-ss(9.0,9.6,u);W.toy.visible=tg>.02;if(W.toy.visible){W.toy.position.set(cx+Math.sin(yw)*.24,NUTSY+.82+wo*.55,cz+Math.cos(yw)*.24);W.toy.rotation.y=yw+(1-tg)*6;W.toy.scale.setScalar(1.25*Math.max(.02,tg));}
  let lx=8;const msp=nutDss(10,15.5,u)*9.3;
  for(let i=0;i<4;i++){const D=i?W.sold[i-1]:W.nutc;if(u<9.8){D.g.visible=false;continue;}const m=ss(10,15.5,u),x=nutL(8+i*1.35,-1.3+i*1.35,m),ph=u*7.48+i*Math.PI,am=clamp(msp/1.5,0,1);if(!i)lx=x;
    nutSet(D,x,0,-4.7,nutL(-1.5708,0,ss(26,27.5,u)));nutStep(D,ph,.3+.25*am,1);nutSwing(D,ph+Math.PI,.22+.38*am);
    const sal=(ss(19,19.8,u)-ss(21.5,22.3,u))*(i?0:1)+ss(23.6,24.4,u);if(sal>0){D.aP.rotation.x=nutL(D.aP.rotation.x,-2.5,sal);D.aP.rotation.z=nutL(.1,-.55,sal);}}
  let kx=-9;
  for(let i=0;i<3;i++){const D=i?W.mice[i-1]:W.king;if(u<15.3||u>27.6){D.g.visible=false;continue;}
    const os=[23.6,23.2,23.0][i],m=ss(15.5+i*.5,19+i*.3,u),out=ss(os,os+2.8,u),ex=ss(os,os+.4,u),x=nutL(nutL(-9-i,NUTMX[i],m),-8.6,out),hop=Math.abs(Math.sin(u*6.5+Math.max(0,u-os)*6.5+i*1.3))*nutL(.16,.1,ex);if(!i)kx=x;
    let yw2=nutL(1.5708,.5,ss(18.6,19.4,u));if(!i)yw2+=6.2832*ss(20,22,u);yw2=nutYawL(yw2,-1.5708,ex);
    const ew=ss(-6.0,-5.2,x);nutSet(D,x,hop,NUTMZ[i],yw2);D.g.rotation.z=Math.sin(u*6.5+i)*.16*(1-out)*ew;nutStep(D,u*13+Math.max(0,u-os)*5+i,.4+.05*ex);const wv=Math.sin(u*9+i*2)*.3*(1-ex);nutArms(D,nutL(.3,nutL(1.9,2.85,ex)+wv,ew),nutL(.3,nutL(1.9,2.85,ex)-wv,ew),-2.2*(1-ew));
    if(i&&u>19.5)D.torso.rotation.x=.5*Math.max(0,Math.sin((u-19.5)*2.5+i*1.5))*(1-ex);}
  const a=ss(10,11.5,u),b=ss(16,17.5,u),c=ss(23.5,25,u);NUT.spx=nutL(nutL(nutL(cx,lx,a),kx,b),lx,c);NUT.spz=nutL(nutL(nutL(cz,-4.7,a),-3.4,b),-4.7,c);NUT.spy=1.0;NUT.spk=.9;}
/* snowflakes: six on a ring that turns; they change to a 3x2 grid and back. Each takes the nearest free spot
   (worked out once), so nobody crosses through anybody on the way */
const NUTSC={cz:-4.2};
function nutSnowRing(slot,u,o){const uc=Math.min(u,24.5),rot=.55*Math.max(0,uc-5)+.4*Math.max(0,uc-19.5),sq=Math.sin(Math.max(0,uc-20.5)*.785),R=2.5-.75*sq*sq,a=slot/6*6.2832+rot;o.x=Math.cos(a)*R;o.z=NUTSC.cz+Math.sin(a)*R*.85;o.a=a;return o;}
function nutPerm(n,cost){let best=null,bc=1e9;const p=[...Array(n).keys()],go=k=>{if(k===n){let c=0;for(let i=0;i<n;i++)c+=cost(i,p[i]);if(c<bc){bc=c;best=p.slice();}return;}for(let j=k;j<n;j++){[p[k],p[j]]=[p[j],p[k]];go(k+1);[p[k],p[j]]=[p[j],p[k]];}};go(0);return best;}
function nutSnowPlan(){if(NUTSC.g)return;const G=[...Array(6).keys()].map(j=>[((j>>1)-1)*2.7,j%2?-5.5:-2.9]),o={};NUTSC.G=G;
  const c1=[...Array(6).keys()].map(i=>{nutSnowRing(i,13.8,o);return[o.x,o.z];});NUTSC.g=nutPerm(6,(i,j)=>(c1[i][0]-G[j][0])**2+(c1[i][1]-G[j][1])**2);
  const c2=[...Array(6).keys()].map(k=>{nutSnowRing(k,20.4,o);return[o.x,o.z];});const back=nutPerm(6,(i,k)=>{const g=G[NUTSC.g[i]];return(g[0]-c2[k][0])**2+(g[1]-c2[k][1])**2;});NUTSC.s2=back;}
function nutScC(u){const W=nutW,n=6;u=Math.max(0,u);nutSnowPlan();const kL=ss(13,14.6,u)-ss(19.6,21.2,u),fin=ss(24.5,25.3,u),ar=ss(17,17.6,u)-ss(19.1,19.6,u),o={};
  for(let i=0;i<n;i++){const D=W.snow[i],slot=u<17?i:NUTSC.s2[i],gp=NUTSC.G[NUTSC.g[i]];nutSnowRing(slot,u,o);
    /* who enters where: the side, lane and start time follow the spot on the ring */
    const a0=i/n*6.2832,sd=Math.cos(a0)>=-.01?1:-1,front=Math.sin(a0)>.3,back=Math.sin(a0)<-.3,t0=front?.3:back?1.9:.5,t1=front?4.3:back?4.95:4.0,kin=ss(t0,t1,u);
    let x=nutL(o.x,gp[0],kL),z=nutL(o.z,gp[1],kL);const ringOf=a=>{const b=1.5708-a;return b+nutWrap(Math.atan2(Math.cos(a),Math.sin(a)*.85)-b);},ring=ringOf(o.a),
      ur=u<17?13:u<23?21.2:24.5,rr=ringOf(nutSnowRing(slot,ur,{}).a),front0=6.2832*Math.round(rr/6.2832);let yw=nutL(ring,front0,Math.max(kL,fin)),y=0;
    if(kin<1){nutSnowRing(i,0,o);const R=nutOnPath('sn'+i,sd,front?NUTLANE[0]:NUTLANE[1],o.x,o.z,back?[sd*4.3,-5.0]:null),q=nutRAt(R,kin*R.L,nutRo2);x=q.x;z=q.z;yw=nutPathYaw(R,q,ring,ss(.75,1,kin));}
    /* turns: only whole spins, each in its own window */
    let sp=0;{const k=Math.floor((u-5)*.45-i/n),ts=5+(k+i/n)/.45;if(ts>=5.5&&ts+.756<=12.8&&u>=ts&&u<ts+.756)sp=(u-ts)/.756;}if(sp>0)yw+=ss(0,1,sp)*12.566;
    let jk=0;{const pl=(u-14.6)*3.7-(i%2)*Math.PI;if(kL>=1&&pl>=0&&pl<=9.4248)jk=Math.max(0,Math.sin(pl));}y+=jk*.42;
    nutSet(D,x,y,z,yw+ar*(i%2?-.5:.5));nutStep(D,u*16+i,.1,1);const rw=sp>0?Math.min(1,Math.sin(sp*Math.PI)*3):0;if(rw>0)nutRetire(D,rw);if(ar>0)nutArab(D,ar);if(jk>0){D.lP.rotation.z=.35*jk;D.lM.rotation.z=-.35*jk;}
    const fl=Math.sin(u*2.2+i*1.05)*.25,op=ss(.62,1,kin),base=nutL(.35,2.3+fl*.6,op),up=nutL(nutL(base,1.5+jk*1.2,kL),2.75,rw);nutArms(D,up,up-ar*.9,-.55*(1-op));if(ar>0)D.aP.rotation.x=-1.3*ar;
    if(fin>0){nutArms(D,nutL(up,2.35,fin),nutL(up-ar*.9,2.35,fin));D.lM.rotation.x=.45*fin;}}
  NUT.spx=0;NUT.spz=NUTSC.cz;NUT.spy=1;NUT.spk=0;}
/* the Sugar Plum Fairy and the waltzing flowers */
const NUTFS=[3,0,2,1,4,5];   /* flower i takes ring spot NUTFS[i] (spot k is at k*60 degrees): left-side dancers on the left half */
function nutScD(u){const W=nutW,F=W.fairy;u=Math.max(0,u);let fx=0,fz=-3.6,fyaw=0,sp=0,ar=0,dir=1,tw=0;
  if(u<2.5)fz=nutL(-6.4,-3.6,ss(0,2.5,u));
  else if(u<15.1){const v=u-2.5,c=Math.floor(v/4.2),w=v-c*4.2;dir=c%2?-1:1;const xs=c===0?0:-dir*1.9,xe=dir*1.9;fx=nutL(xs,xe,ss(1.3,2.8,w));sp=w<1.3?w/1.3:0;tw=ss(1.3,1.6,w)*(1-ss(2.5,2.8,w));ar=ss(2.8,3.2,w)-ss(3.8,4.2,w);}
  else{const k=ss(15.1,16.8,u);fx=nutL(1.9,0,k);fz=nutL(-3.6,-4.4,k);fyaw=ss(15.1,16.1,u)*.5+Math.max(0,Math.min(u,27.5)-16.1)*1.0134;dir=1;}
  const fk=ss(27.5,28.3,u);nutSet(F,fx,0,fz,fyaw+ss(0,1,sp)*12.566+ar*dir*.6+tw*dir*.5+fk*.4);nutStep(F,u*18,.09,1);const rw=sp>0?Math.min(1,Math.sin(sp*Math.PI)*3):0;if(rw>0)nutRetire(F,rw);if(ar>0)nutArab(F,ar);
  const fl=Math.sin(u*2.4)*.3,up=2.5+Math.sin(u*1.9)*.25,ring=ss(15.1,15.8,u);nutArms(F,1.45+fl,1.45-fl);nutArmsL(F,2.75,2.75,0,0,rw);nutArmsL(F,1.5,.4,0,-1.4,ar);nutArmsL(F,up,up,0,0,ring);
  if(fk>0){nutArab(F,fk);nutArmsL(F,1.5,.5,0,-1.4,fk);}
  const n=6,uc=Math.min(u,27.5),rotF=.5*Math.max(0,uc-17.5),sq=Math.sin(Math.max(0,uc-19)*.74),R=2.9-.95*sq*sq,fin=ss(27.5,28.4,u),clo=sq*sq,sw=ss(17.4,18.2,u);
  for(let i=0;i<n;i++){const D=W.flow[i];if(u<13.8){D.g.visible=false;continue;}
    const sl=NUTFS[i],a=sl/n*6.2832+rotF,sd=i%2?1:-1,front=Math.sin(sl/n*6.2832)>.3,back=Math.sin(sl/n*6.2832)<-.3,kin=ss(14+(back?1.1:0),17.4,u);
    let x=Math.cos(a)*R,z=-4.4+Math.sin(a)*R*.8;const tang=Math.atan2(-Math.sin(a),Math.cos(a)*.8),inw=Math.atan2(-Math.cos(a),-Math.sin(a)*.8);let yw=nutYawL(tang+Math.sin(u*3.17+i)*.6*sw,inw,fin);
    if(kin<1){const R0=nutOnPath('fl'+i,sd,front?NUTLANE[0]:back?-6.2:NUTLANE[1],Math.cos(sl/n*6.2832)*2.9,-4.4+Math.sin(sl/n*6.2832)*2.32,null),q=nutRAt(R0,kin*R0.L,nutRo2);x=q.x;z=q.z;yw=nutPathYaw(R0,q,tang,ss(.75,1,kin));}
    nutSet(D,x,.07*Math.max(0,Math.sin(u*6.35))*(1-fin),z,yw);nutStep(D,u*6.35,.22);const w=Math.sin(u*1.59+i*1.047),op=ss(.62,1,kin);nutArms(D,nutL(.35,nutL(1.5+w*1.1,2.6,clo),op),nutL(.35,nutL(1.5-w*1.1,2.6,clo),op),-.55*(1-op));
    if(fin>0){nutCurtsy(D,fin);nutArmsL(D,1.2,1.2,-.9,-.9,fin);}}
  NUT.spx=fx;NUT.spz=fz;NUT.spy=1;NUT.spk=u<15?1:.75;}
/* curtain call: everyone in one line, holding hands, bows; then the waves */
function nutScE(u){const W=nutW;u=Math.max(0,u);const Ln=NUT.line||(NUT.line=[W.sold[0],W.snow[0],W.flow[0],W.king,W.clara,W.nutc,W.fairy,W.flow[1],W.snow[1],W.sold[1]]);
  const b=(ss(4,4.9,u)-ss(5.8,6.6,u))+(ss(7.6,8.5,u)-ss(9.4,10.2,u))+(ss(26,26.9,u)-ss(27.8,28.6,u)),ww=ss(10.6,11.3,u)-ss(25.3,25.9,u)+ss(28.7,29.3,u),hl=ss(3.2,3.8,u)*(1-ww),gap=1.2;
  for(let i=0;i<10;i++){const D=Ln[i],t0=.2+Math.abs(i-4.5)*.12,k=ss(t0,3.2,u),s=D.g.scale.x||1.2;nutSet(D,-5.4+i*gap,0,nutL(-5.0,-2.0,k),0);nutStep(D,u*8+i,.4*clamp(nutDss(t0,3.2,u)*3/.8,0,1));
    const dress=D.o.b==='tutu'||D.o.b==='long';if(dress){if(b>0)nutCurtsy(D,b);nutArms(D,.3,.3);}else{D.torso.rotation.x=.85*b;nutArms(D,.15,.15,-.3*b);if(D.o.mouse)D.g.rotation.z=Math.sin(u*9)*.1*b;}
    /* hands just meet halfway to the neighbour */
    const reach=(gap/2-.05)/s-D.W*.94,hold=Math.asin(clamp(reach/D.A,0,1));if(hl>0){if(i<9)D.aP.rotation.z=nutL(D.aP.rotation.z,hold,hl);if(i>0)D.aM.rotation.z=nutL(D.aM.rotation.z,-hold,hl);}
    if(ww>0){D.aP.rotation.x=nutL(D.aP.rotation.x,-2.75,ww);D.aP.rotation.z=nutL(D.aP.rotation.z,.15+Math.sin(u*7+i)*.3,ww);}}
  NUT.spx=0;NUT.spz=-2.0;NUT.spy=1;NUT.spk=0;}

/* how bright the stage is, how far open the curtain is, how bright the house lights are */
function nutSW(t){if(t<85)return .22*ss(63,67.5,t)+.08*ss(79,81,t)+.7*ss(82.6,85,t);
  return 1-.9*(ss(110,112,t)-ss(114.6,116.5,t))-.9*(ss(144,146,t)-ss(148.6,150.5,t))-.9*(ss(176,178,t)-ss(184.6,186.5,t))-.55*(ss(216.2,217.3,t)-ss(217.7,218.8,t))-.5*(ss(233,236,t)-ss(239.5,241.5,t))-.5*ss(250.5,253,t);}
function nutCO(t){return ss(82.6,87.2,t)-ss(215.8,217.3,t)+ss(217.7,219.4,t)-ss(231.2,235.6,t)+ss(239.6,242.6,t)-ss(250,253,t);}
function nutHS(t){return 1-ss(60.5,68,t)+ss(233.5,238.5,t);}
function nutKidCam(t){return (t>=68.6&&t<73.4)||(t>=110.6&&t<115.9)||(t>=144.6&&t<149.7)||(t>=176.6&&t<185.7)||t>=251;}
function nutKidW(t){return ss(68.6,70,t)-ss(73.4,74.8,t)+ss(110.6,112,t)-ss(115.9,117.3,t)+ss(144.6,146,t)-ss(149.7,151.1,t)+ss(176.6,178,t)-ss(185.7,187.1,t)+ss(251,252.4,t);}
function nutBreath(t){return t<181.6?ss(177.6,181.6,t):1-ss(181.6,185.4,t);}

function nutStage(t){const W=nutW,sc=t<113?0:t<147?1:t<181?2:t<217.5?3:4,cast=W.cast;for(let i=0;i<cast.length;i++)cast[i].g.visible=false;W.toy.visible=false;NUT.spk=0;
  if(sc!==NUT.scn){NUT.scn=sc;NUT.snap=true;W.backM.map=W.back[sc<2?0:sc===2?1:2];W.backM.needsUpdate=true;}
  W.tree.visible=W.gifts.visible=sc<2;W.pines.visible=W.ssnow.visible=sc===2;W.sweets.visible=sc>=3;{const gk=sc===1?ss(119,126,t):0;W.tree.scale.set(1+.4*gk,1+1.15*gk,1+.4*gk);}
  if(t>=81){if(sc===0)nutScA(t-NUTT.P);else if(sc===1)nutScB(t-NUTT.M);else if(sc===2)nutScC(t-NUTT.S);else if(sc===3)nutScD(t-NUTT.W);else nutScE(t-NUTT.O);}
  /* anyone still out in the wings (past the flats) is not on stage yet */
  for(let i=0;i<cast.length;i++){const g=cast[i].g;if(g.visible&&Math.abs(g.position.x)>8.0)g.visible=false;}
  const co=nutCO(t);W.cur[0].scale.x=W.cur[1].scale.x=1-.87*co;
  if(sc===2)nutDotsUp(W.ssnow,t,.1,.25);nutDotsUp(W.motes,t,0,.5);W.treeG.color.setScalar(.72+.28*Math.sin(t*5));
  /* conductor keeps time */
  const cd=W.cond,m=NUT.trk[0].m;cd.g.visible=true;cd.g.position.set(0,-.7,2.75);cd.g.rotation.set(0,Math.PI,0);nutRest(cd);
  /* the conductor's arms ease between resting, ready, tapping and beating time (music starts and stops on cues, so this one eases with the story clock) */
  {const dt=clamp(t-(NUT.cdT??t),0,.25);NUT.cdT=t;NUT.cph=(NUT.cph||0)+dt*Math.PI/(m?m.b:.42);NUT.cdw=dt>0?nutL(NUT.cdw||0,m?1:0,1-Math.exp(-dt/.35)):(m?1:0);const ready=ss(75.6,76.6,t),tap=ss(79.2,79.4,t)-ss(80.7,80.9,t);
    nutArms(cd,.1+.3*ready,.1+.3*ready,-1.3*ready,-1.1*ready);nutArmsL(cd,.3,.2,-1.45+Math.abs(Math.sin((t-79.3)*9))*.25,-.2,tap);
    if(m||NUT.cdw>.001){const ph=NUT.cph;   /* beat phase carried over when the tune changes, so the baton never jumps */nutArmsL(cd,.55+Math.cos(ph)*.3,.5-Math.cos(ph)*.25,-1.5+Math.sin(ph)*.45,-1.2-Math.sin(ph)*.3,NUT.cdw);}}
  /* follow spot */
  const sw=nutSW(t),k=NUT.spk*sw*co;W.fol.intensity=1.5*k;W.fol.target.position.set(NUT.spx,NUTSY+NUT.spy,NUT.spz);W.cone.visible=W.pool.visible=k>.02;
  if(k>.02){nutV.set(NUT.spx,NUTSY+.2,NUT.spz);const d=nutV.distanceTo(W.cone.position);W.cone.lookAt(nutV);W.cone.scale.set(d*.115,d*.115,d);W.coneM.opacity=.055*k;W.pool.position.x=NUT.spx;W.pool.position.z=NUT.spz;W.poolM.opacity=.32*k;}
  return sw;}

/* ---------- the child, the grown-up and the usher ---------- */
/* Paths (built once): on the street along the pavement in front of the rope posts, up the carpet, through the open middle door;
   in the hall the grown-up leads down the aisle and both shuffle along row 3 facing the stage, between the seat backs. */
function nutPaths(W){if(W.kR1)return;W.kR1=nutRoute([[-4,5.5],[0,5.5],[0,2.0]],.9);W.kR2=nutRoute([[0,2.0],[0,-1.4]],0);W.hR=nutRoute([[-3.0,9.6],[-3.0,6.52],[NUTGX,6.52]],.3);W.dR=nutRoute([[-3.0,10.5],[-3.0,6.52],[NUTGX,6.52]],.3);}
const NUTHS=.77;   /* how far apart the child and grown-up walk when holding hands (their hands just meet) */
function nutFolks(t){const W=nutW,T=NUTT,K=W.kid,Gp=W.grown,U=W.usher,Dd=W.dad,o=nutRo,o2=nutRo2;nutPaths(W);
  let dx=0,dy=0,dz=0,dyw=Math.PI,dD=0,dSp=0,df=1,ds=0,dhold=0,dsit=0;
  let kx,ky=0,kz,yw=Math.PI,gx,gy=0,gz,gyw=Math.PI,kSp=0,kD=0,gSp=0,gD=0,kf=1,ks=0,gf=1,gs=0,hold=0,sit=0,gsit=0;
  /* the coat comes off in a little whoosh and lands folded on the empty seat beside */
  const cs=1-ss(51.05,51.6,t);for(let i=0;i<K.coat.length;i++){K.coat[i].visible=cs>.02;K.coat[i].scale.setScalar(Math.max(.02,cs));}if(W.kcoat){const k=ss(51.3,51.9,t);W.kcoat.visible=k>.02;W.kcoat.scale.setScalar(Math.max(.02,k));}
  U.g.visible=t<T.B;W.ticket.visible=t<T.B;K.torso.scale.set(1,1,1);const gv=Math.min(NUT.give,15);
  if(t<T.B){const R1=W.kR1,R2=W.kR2;
    if(t<gv+1.2){const e0=ss(-1.6,7.5,0),e=(ss(-1.6,7.5,t)-e0)/(1-e0);nutRAt(R1,e*R1.L,o);kD=e*R1.L;kSp=nutDss(-1.6,7.5,t)/(1-e0)*R1.L;}
    else{const e=ss(gv+1.2,gv+4.7,t);nutRAt(R2,e*R2.L,o);kD=R1.L+e*R2.L;kSp=nutDss(gv+1.2,gv+4.7,t)*R2.L;}
    kx=o.x;kz=o.z;gyw=Math.atan2(o.hx,o.hz);gx=kx+o.hz*NUTHS;gz=kz-o.hx*NUTHS;gD=kD;gSp=kSp;kf=gf=1;ks=gs=0;hold=1;
    {const b=ss(R1.L-2.2,R1.L-.6,kD),sd=Math.max(0,kD-1.0*b),lat=NUTHS*(1-ss(R1.L+.1,R1.L+1.4,kD));if(sd<R1.L)nutRAt(R1,sd,o2);else nutRAt(R2,sd-R1.L,o2);dx=o2.x-o2.hz*lat+NUTOX;dz=o2.z+o2.hx*lat;dyw=Math.atan2(o2.hx,o2.hz);dD=kD;dSp=kSp;}
    const tu=ss(7.4,8.3,t)-ss(gv+1.1,gv+1.8,t);yw=gyw-.55*tu;kx+=NUTOX;gx+=NUTOX;
    /* usher by the door */
    U.g.position.set(NUTOX+.85,0,1.2);U.g.rotation.set(0,-.95,0);nutRest(U);const rc=ss(7.6,8.4,t),gk=ss(gv,gv+.8,t);nutArms(U,.15,.15+1.5*ss(gv+1,gv+1.8,t),-1.15*rc*(1-gk*.6),0);U.head.rotation.x=.25*rc*(1-ss(gv+1,gv+2,t));U.head.rotation.z=Math.sin(t*2)*.05;
    const hx=kx+Math.sin(yw)*.26-Math.cos(yw)*.1,hz=kz+Math.cos(yw)*.26+Math.sin(yw)*.1;W.ticket.position.set(nutL(hx,NUTOX+.55,gk),nutL(.62,1.2,gk)+Math.sin(gk*Math.PI)*.2,nutL(hz,1.55,gk));W.ticket.rotation.set(0,.6,Math.sin(t*3)*.1);W.ticket.scale.setScalar(1+.12*Math.sin(t*6));
    W.out.doors.forEach(d=>{const th=d.mid?1.62*ss(gv+.4,gv+1.7,t):1.62;d.pv.rotation.y=-d.sd*th;});}
  else if(t<T.C){kz=8.5-(t-T.B)/9*14;kx=NUTLX+NUTHS/2;gx=kx-NUTHS;gz=kz;hold=1;kD=gD=8.5-kz;kSp=gSp=14/9;dx=kx+NUTHS;dz=kz;dD=kD;dSp=kSp;dhold=1;}
  else if(t<53.8){const R=W.hR,e=ss(45.5,50.3,t),de=nutDss(45.5,50.3,t),sk0=.5,sk1=R.L-(NUTGX-NUTKX)-.12,sg0=1.55;
    nutRAt(R,nutL(sk0,sk1,e),o);nutRAt(R,nutL(sg0,R.L,e),o2);kx=o.x;kz=o.z;gx=o2.x;gz=o2.z;kD=nutL(sk0,sk1,e);gD=nutL(sg0,R.L,e);kSp=(sk1-sk0)*de;gSp=(R.L-sg0)*de;
    kf=Math.abs(o.hz);ks=Math.abs(o.hx);gf=Math.abs(o2.hz);gs=Math.abs(o2.hx);ky=nutStepY(kz);gy=nutStepY(gz);
    gsit=ss(52.4,53.4,t);gz=nutL(gz,NUTKZ,gsit);gy=nutL(gy,NUTKY-.46,gsit);
    {const Rd=W.dR,sd0=.15,sd1=Rd.L-(NUTGX-NUTKX)-.6-.12;nutRAt(Rd,nutL(sd0,sd1,e),o2);dx=o2.x;dz=o2.z;dD=nutL(sd0,sd1,e);dSp=(sd1-sd0)*de;df=Math.abs(o2.hz);ds=Math.abs(o2.hx);dy=nutStepY(dz);
      dsit=ss(52.8,53.8,t);dx=nutL(dx,NUTKX-.6,dsit);dz=nutL(dz,NUTKZ,dsit);dy=nutL(dy,NUTKY-.46,dsit);}}
  else{sit=ss(53.8,54.8,t);gsit=1;kx=nutL(NUTKX-.12,NUTKX,sit);kz=nutL(6.52,NUTKZ,sit);ky=NUTKY;gx=NUTGX;gz=NUTKZ;gy=NUTKY-.46;dsit=1;dx=NUTKX-.6;dz=NUTKZ;dy=NUTKY-.46;}
  /* place them; legs follow the distance walked, so they settle as they stop */
  const ka=clamp(kSp/.9,0,1),ga=clamp(gSp/.9,0,1);K.g.visible=Gp.g.visible=true;
  K.g.position.set(kx,ky+.14*sit,kz);K.g.rotation.set(0,yw,0);nutRest(K);const kph=nutWalk(K,kD,.5,.55*ka,kf,ks);
  Gp.g.position.set(gx,gy,gz);Gp.g.rotation.set(0,gyw,0);nutRest(Gp);const gph=nutWalk(Gp,gD,1.2,.35*ga,gf,gs);
  if(!hold){nutSwing(K,kph,.25*ka*kf);nutSwing(Gp,gph+Math.PI,.2*ga*gf);}
  {const da=clamp(dSp/.9,0,1);Dd.g.visible=true;Dd.g.position.set(dx,dy,dz);Dd.g.rotation.set(0,dyw,0);nutRest(Dd);const dph=nutWalk(Dd,dD,1.2,.35*da,df,ds);if(!dhold)nutSwing(Dd,dph,.2*da*df);
    if(dsit>0){Dd.lP.rotation.x=Dd.lM.rotation.x=-1.5*dsit;Dd.kP.rotation.x=Dd.kM.rotation.x=1.5*dsit;Dd.lP.rotation.z=Dd.lM.rotation.z=0;nutArms(Dd,.1,.1,-.7*dsit);Dd.aP.rotation.z=-.35*dsit;Dd.aM.rotation.z=.35*dsit;}
    if(dhold){K.aM.rotation.set(0,0,-2.24);Dd.aP.rotation.set(0,0,.35);}}
  if(gsit>0){Gp.lP.rotation.x=Gp.lM.rotation.x=-1.5*gsit;Gp.kP.rotation.x=Gp.kM.rotation.x=1.5*gsit;Gp.lP.rotation.z=Gp.lM.rotation.z=0;nutArms(Gp,.1,.1,-.7*gsit);Gp.aP.rotation.z=-.35*gsit;Gp.aM.rotation.z=.35*gsit;}
  /* holding hands: the grown-up always walks on the child's own +x side, so it is the child's aP and the grown-up's aM */
  if(hold){K.aP.rotation.set(0,0,2.24);Gp.aM.rotation.set(0,0,-.35);if(t<T.B)K.aM.rotation.x=-1.05*(1-ss(gv+.5,gv+1.2,t));}
  if(t>=T.B&&t<T.C)K.head.rotation.x=-.55*(ss(24.2,25.2,t)-ss(27.4,28.4,t));
  if(t>=36&&t<45.6){const pk=ss(36,36.6,t)-ss(45,45.6,t);K.aM.rotation.x=(-1.9+Math.sin(t*3)*.08)*pk;K.aM.rotation.z=-.1;}
  if(t>=50.4&&t<52){const k=ss(50.4,50.8,t)-ss(51.6,52,t),w=Math.sin((t-50.5)*9)*.15*k;nutArms(K,.1+2.75*k+w,.1+2.75*k-w,-.35*k);}
  if(sit>0){const kick=(ss(54.9,55.5,t)-ss(57.3,58.4,t))+(ss(176.6,177,t)-ss(178.6,180,t))*.6,kk=Math.sin(t*7.5)*.55*kick;K.lP.rotation.x=K.lM.rotation.x=-1.5*sit;K.kP.rotation.x=1.25*sit+kk;K.kM.rotation.x=1.25*sit-kk;
    K.head.rotation.y=Math.sin(t*.5)*.08;
    const s=t-NUT.shh,sh=s>0?ss(0,.4,s)-ss(2.2,2.8,s):0,ha=Math.min(NUT.hands,115.2),hk=ss(ha,ha+.6,t)*(1-sh);
    if(hk>0){K.aP.rotation.set(-.8*hk,0,.1-.62*hk);K.aM.rotation.set(-.8*hk,0,-.1+.62*hk);}
    if(sh>0){K.aP.rotation.x=-2.55*sh;K.aP.rotation.z=.1-.5*sh;}
    const gk=ss(64.6,65.4,t)-ss(67.6,68.4,t),wk=ss(145.2,146,t)-ss(148.6,149.4,t),wg=ss(176.6,177,t)-ss(178.6,180,t);
    K.torso.rotation.z=.3*wk+Math.sin(t*11)*.13*wg;K.head.rotation.y+=-.8*wk-.5*gk;Gp.torso.rotation.z=-.2*wk-.12*gk;Gp.head.rotation.y=.7*wk+.6*gk;Gp.head.rotation.x=Math.sin(t*5)*.12*wk+.1*gk;
    Dd.torso.rotation.z=.12*wk+.08*gk;Dd.head.rotation.y=-.6*wk-.5*gk+.35*wg;Dd.head.rotation.x=Math.sin(t*5+1)*.1*wk+.1*gk;
    if(t>=177.4&&t<185.6){const bk=nutBreath(t);K.torso.scale.set(1+.08*bk,1+.05*bk,1+.12*bk);K.head.rotation.x=-.12*bk;}
        /* clapping and the goodbye wave grow out of whatever the arms were doing, so nothing snaps */
    const bl=(r,x,z,k)=>{r.x=nutL(r.x,x,k);r.y=nutL(r.y,0,k);r.z=nutL(r.z,z,k);};
    const ck=ss(237,237.5,t)-ss(250.8,251.3,t);if(ck>0){const c=.32+Math.sin(t*14)*.22,c2=.3+Math.sin(t*12+1)*.2;bl(K.aP.rotation,-1.15,.1-c,ck);bl(K.aM.rotation,-1.15,-.1+c,ck);bl(Gp.aP.rotation,-1.1,.1-c2,ck);bl(Gp.aM.rotation,-1.1,-.1+c2,ck);bl(Dd.aP.rotation,-1.1,.1-c,ck);bl(Dd.aM.rotation,-1.1,-.1+c,ck);}
    const wv=ss(251.2,251.9,t);if(wv>0){const w=Math.sin(t*6)*.2;bl(K.aP.rotation,-2.55,.45+w,wv);bl(K.aM.rotation,-2.55,-(.45-w),wv);K.g.position.y+=Math.abs(Math.sin(t*5))*.03*wv;Gp.head.rotation.y=.6*wv;Gp.torso.rotation.z=-.12*wv;Dd.head.rotation.y=-.6*wv;Dd.torso.rotation.z=.12*wv;}}
  /* people in coats: on the street they walk their own lanes to a side door and in; in the lobby they chat */
  if(t<T.B){const P=W.out.P;for(let i=0;i<P.length;i++){const p=((t+i*2.5+3)%15)/15,m=P[i],R=W.out.R[i];m.visible=p<.95;nutRAt(R,p/.95*R.L,o);m.position.set(o.x,Math.abs(Math.sin(t*7+i))*.035,o.z);m.rotation.set(0,Math.atan2(o.hx,o.hz),Math.sin(t*7+i)*.04);}}
  else if(t<T.C){const P=W.lob.P;for(let i=0;i<P.length;i++){const m=P[i];m.position.y=Math.abs(Math.sin(t*2+i*1.7))*.02;if(i===4){m.position.x=2.45;m.position.z=7.4-(t-T.B)*1.75;m.rotation.y=Math.PI;m.position.y=Math.abs(Math.sin(t*7))*.035;}}}}

function nutLights(t,sec,sw){const W=nutW,hs=nutHS(t),tn=W.tint[Math.max(0,NUT.scn)];
  if(sec===0){W.amb.color.copy(W.ambC[0]);W.amb.intensity=.5;W.key.position.set(NUTOX,4.2,7.5);W.key.intensity=1.35;const f=((t*2.5)|0)%2;NUT.bm0.color.setScalar(f?1:.32);NUT.bm1.color.setScalar(f?.32:1);}
  else if(sec===1){W.amb.color.copy(W.ambC[1]);W.amb.intensity=.55;W.key.position.set(NUTLX,5.0,2.5);W.key.intensity=1.15;}
  else{W.amb.color.copy(W.ambC[3]).lerp(W.ambC[2],hs);W.amb.intensity=nutL(.26,.5,hs);W.key.position.set(0,9.6,9);W.key.intensity=1.3*hs;}
  const on=sec>=2?1:0;W.sp[0].color.copy(tn.w);W.sp[1].color.copy(tn.w);W.sp[0].intensity=W.sp[1].intensity=on*sw*tn.k*.95;W.foot.intensity=on*sw*.5;W.backM.color.copy(tn.b).multiplyScalar(.03+.97*sw);W.hm.color.setScalar(.05+.95*hs);
  W.kidL.intensity=on?(1-hs)*nutKidW(t):0;}

/* the camera: each shot is a pure function of the story clock; between shots it glides (position on a small arc up and over,
   direction turned by yaw and pitch) instead of jumping. Section changes (street, lobby, hall) and skips are clean cuts. */
function nutShot(t,P,Lk){const T=NUTT,asp=innerWidth/innerHeight,tall=asp<1,th=Math.tan((tall?67.6:52)*Math.PI/360);
  if(t<T.B){const gv=Math.min(NUT.give,15),d0=Math.max(11.5,6.4/(th*asp)),d1=Math.max(3.6,2.4/(th*asp)),k=ss(5.5,8.5,t),k2=ss(gv+1.5,gv+4.8,t),up=tall?1.3*(1-k):0;
    P.set(NUTOX+nutL(1.6,.7,k),nutL(2.6,1.6,k)+up,3.2+nutL(d0,d1,k)-k2*1.2);Lk.set(NUTOX+nutL(0,-.2,k),nutL(4.7,1.3,k)+up,nutL(1.5,1.4,k));}
  else if(t<T.C){const kz=8.5-(t-T.B)/9*14,up=ss(24.2,25.6,t)-ss(27.6,28.8,t);P.set(NUTLX+.9,2.2,kz+5.4);Lk.set(NUTLX,2+up*2.2,kz-4.5);}
  else if(t<T.D){if(t<34){const k=(t-29)/5;P.set(0,6.2-k*.6,20.5-k*2.2);Lk.set(0,4.6,0);}
    else if(t<49){const f=tall?1.3:1;Lk.set(-.9,.7,6.3);P.set(-.9-4.6*f,.7+3.7*f,6.3+5.2*f);}
    else{P.set(NUTKX-.9,NUTKY+1.65,NUTKZ-1.45);Lk.set(NUTKX+.2,NUTKY+.8,NUTKZ);}}
  else if(nutKidCam(t)){P.set(NUTKX-.7,NUTKY+1.42,NUTKZ-(tall?1.5:1.05));Lk.set(NUTKX+.2,NUTKY+.88,NUTKZ);}
  else if((t<68.6)||(t>=237&&t<T.Y)){const z=tall?17.6:12.6;P.set(0,nutFloorY(z)+(tall?3.4:3.1),z);Lk.set(0,3.5,0);}
  else{const dz=Math.max(NUTKZ+.45,Math.min(18,(tall?4.9:6.5)/(th*asp)-1)),back=dz-(NUTKZ+.45);P.set(0,nutFloorY(dz)+1.5+back*.12,dz);Lk.set(0,NUTSY+2.15+back*(tall?.2:.05),-3.6);
    for(let i=0;i<NUTCLOSE.length;i++){const q=NUTCLOSE[i];if(t<=q[0]||t>=q[1])continue;const w=ss(q[0],q[0]+1.8,t)-ss(q[1]-1.8,q[1],t);
      if(q[2]){const z=Math.max(5,4.5/(th*asp)-4);nutV.set(0,6.2+(z-5)*.25,z);nutV2.set(0,NUTSY+.5,-4.2);}else{const z=Math.max(4.4,3.5/(th*asp)-3.6);nutV.set(NUT.spx*.45,NUTSY+2.3+(z-4.4)*.2,z);nutV2.set(NUT.spx*.85,NUTSY+1.25,NUT.spz);}
      P.lerp(nutV,w);Lk.lerp(nutV2,w);}}
}

const NUTCUT=[34,49,60,68.6,73.4,110.6,115.9,144.6,149.7,176.6,185.7,237,251],NUTCD=[2.8,2.4,2.4,2.2,1.9,2.2,1.9,1.9,1.9,1.9,1.9,1.9,1.9];
const nutCA=new V3(),nutCL=new V3();
function nutCam(t){const P=nutV3,Lk=nutV4;nutShot(t,P,Lk);let tc=-1,cd=1.9;for(let i=0;i<NUTCUT.length;i++){const c=NUTCUT[i];if(c<=t&&t<c+NUTCD[i]){tc=c;cd=NUTCD[i];}}
  if(tc>=0&&!(NUT.cutAt>=tc-.01&&NUT.cutAt<=t+.01)){const A=nutCA,AL=nutCL;nutShot(tc-.002,A,AL);const e=ss(tc,tc+cd,t);
    const dA=AL.clone().sub(A).normalize(),dB=Lk.clone().sub(P).normalize(),yA=Math.atan2(dA.x,dA.z),yB=Math.atan2(dB.x,dB.z),pA=Math.asin(clamp(dA.y,-1,1)),pB=Math.asin(clamp(dB.y,-1,1));
    const yw=nutYawL(yA,yB,e),pt=nutL(pA,pB,e);P.lerpVectors(A,P,e);P.y+=.5*Math.sin(Math.PI*e);
    Lk.set(P.x+Math.sin(yw)*Math.cos(pt)*5,P.y+Math.sin(pt)*5,P.z+Math.cos(yw)*Math.cos(pt)*5);}
  P.x+=Math.sin(t*.31)*.03;P.y+=Math.sin(t*.23)*.015;cam.position.copy(P);cam.up.set(0,1,0);cam.lookAt(Lk);}
const NUTMX=[-3.3,-4.7,-5.1],NUTMZ=[-3.4,-1.85,-4.4];
const NUTCLOSE=[[93,99.5,0],[133.4,138.8,0],[156,162.5,1],[194,200.5,0],[206,211.5,1]];

function nutHudUp(t){const b=nutBtnFor(t);if(b!==NUT.btn){NUT.btn=b;const e=$('nutact');e.textContent=b;e.classList.toggle('hide',!b);e.classList.toggle('pulse',!!b&&b!=='👏');}
  const m=t<68?0:t>=NUTT.F?8:Math.min(8,Math.floor((t-68)/(NUTT.F-68)*8+Math.min(NUT.bonus,3)*.34+.001));if(m!==NUT.met){NUT.met=m;const c=$('nutmeter').children;for(let i=0;i<c.length;i++)c[i].classList.toggle('on',i<m);$('nutmeter').style.visibility=t>=NUTT.D-.5?'visible':'hidden';}
  if((t>=NUTT.D-.5)!==NUT.mv){NUT.mv=t>=NUTT.D-.5;$('nutmeter').style.visibility=NUT.mv?'visible':'hidden';}
  const br=t>=177.4&&t<185.6;if(br!==NUT.br){NUT.br=br;$('nutbr').classList.toggle('hide',!br);NUT.brT='';}
  if(br){const e=$('nutbr'),tx=t<181.6?'Breathe in':'Breathe out';if(tx!==NUT.brT){NUT.brT=tx;e.textContent=tx;}e.style.transform='scale('+(.55+.6*nutBreath(t)).toFixed(3)+')';}}

/* ---------- smoothing safety net ----------
   Poses are worked out fresh each frame from the story clock. This makes sure that, whatever the frame rate (a phone may
   manage 12 frames a second or 60), no joint, body or turn can jump between two frames: each moves at most a set speed
   toward its target. It never overshoots, and it lets go completely on a skip, a section change or a scene change. */
const NUTVL=[14,14,14,14,14,14,14,8,8];
function nutSmooth(t){const W=nutW,dt=t-NUT.lt,snap=NUT.snap||!(dt>=0&&dt<.26);NUT.lt=t;NUT.snap=false;const all=W.all;
  for(let i=0;i<all.length;i++){const D=all[i],g=D.g;if(!g.visible||!g.parent||!g.parent.visible){D.sv=null;continue;}
    const R=[D.aP.rotation,D.aM.rotation,D.lP.rotation,D.lM.rotation,D.kP.rotation,D.kM.rotation,g.rotation,D.torso.rotation,D.head?D.head.rotation:null];
    if(snap||!D.sv||Math.hypot(g.position.x-D.sv[0],g.position.z-D.sv[2])>1.6){const v=D.sv=new Float32Array(3+27);v[0]=g.position.x;v[1]=g.position.y;v[2]=g.position.z;R.forEach((r,j)=>{if(r){v[3+j*3]=r.x;v[4+j*3]=r.y;v[5+j*3]=r.z;}});continue;}
    const v=D.sv,mp=8*dt;for(let k=0;k<3;k++){const c=['x','y','z'][k],d=clamp(g.position[c]-v[k],-mp,mp);v[k]+=d;g.position[c]=v[k];}
    R.forEach((r,j)=>{if(!r)return;const m=NUTVL[j]*dt;for(let k=0;k<3;k++){const c=['x','y','z'][k],o=3+j*3+k;let d=r[c]-v[o];if(j===6&&k===1)d=nutWrap(d);v[o]+=clamp(d,-(j===6&&k===1?30*dt:m),j===6&&k===1?30*dt:m);r[c]=v[o];}});}}

/* ---------- every frame ---------- */
function nutUpd(dt){if(!NUT.on||!NUT.built)return;const W=nutW,T=NUTT;NUT.t+=dt;let t=NUT.t;
  while(NUT.ci<NUTCUE.length&&NUTCUE[NUT.ci][0]<=t)nutFire(NUTCUE[NUT.ci++]);t=NUT.t;
  const sec=t<T.B?0:t<T.C?1:2;
  if(sec!==NUT.sec){const first=NUT.sec<0;NUT.sec=sec;W.out.g.visible=W.out.sn.visible=sec===0;W.lob.g.visible=sec===1;W.hall.visible=W.stageG.visible=W.cond.g.visible=sec===2;W.scene.background=W.bgC[sec];NUT.snap=true;if(!first&&typeof camDip==='function')camDip();}
  nutFolks(t);let sw=0;
  if(sec===0)nutDotsUp(W.out.sn,t,.07,.35);
  if(sec===2){sw=nutStage(t);
    /* find-your-seat markers */
    const rc=t>=37.6&&t<41.4,sc=t>=41.9&&t<47;W.bar.visible=rc;W.ball.visible=sc;
    if(rc){const r=t<38.8?1:t<40?2:3;W.bar.position.set(0,nutRowY(r)+1.12+Math.abs(Math.sin(t*5))*.05,nutRowZ(r)+.27);}
    if(sc){const s=t<42.8?0:t<43.7?1:t<44.6?2:3;W.ball.position.set(nutSeatX(s),NUTKY+1.3+Math.abs(Math.sin(t*6))*.14,NUTKZ+.25);}
    /* the audience claps at the end */
    const cl=t>=237;W.hands.visible=cl;
    if(cl){const hot=t-NUT.clapT<1.3,amp=(t<T.Y?(hot?1:.6):.35),a=W.hands.instanceMatrix.array,L=W.clap;for(let i=0;i<L.length;i++){const p=L[i],d=.03+.06*(.5+.5*Math.sin(t*(11+(i%5))+p.ph))*amp,y=p.hy-.2+Math.sin(t*3+p.ph)*.01,o=i*32;a[o+12]=p.x-d;a[o+13]=y;a[o+14]=p.z-.2;a[o+28]=p.x+d;a[o+29]=y;a[o+30]=p.z-.2;}W.hands.instanceMatrix.needsUpdate=true;
      if(t<T.Y){NUT.clapAcc+=dt;const iv=hot?.05:.13;let g=0;while(NUT.clapAcc>iv&&g++<4){NUT.clapAcc-=iv;nutClapSnd(hot?.11:.05);}}}}
  nutSmooth(t);nutLights(t,sec,sw);nutCam(t);nutHudUp(t);nutMusic(t);
  if(t>=T.Z&&!NUT.fin){NUT.fin=true;const id=NUT.id;addStar(3);confetti();snd.fanfare();nutCap.flush();nutCapNow('🎉','Yay! Great watching!',7500);say('Yay! You did it. Great job at the theatre.');setTimeout(()=>{if(NUT.on&&NUT.id===id&&mode==='theatre')setMode('menu');},8000);}}
