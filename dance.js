'use strict';
/* =====================================================================
   DANCE CLASS (mode 'dance'): a hidden game on the Grand Theatre stage.
   A friendly teacher (Miss Rosie) and a helper (the Sugar Plum Fairy, or
   Rocky after the rock concert) teach simple moves one at a time; the
   child copies by tapping big picture buttons and their own little
   dancer does each move beside the teacher, all facing the child like a
   mirror class. Warm-up, learn, follow the teacher, freeze dance, then
   the child builds a 4-move dance and performs it in the spotlight.
   Found after the Nutcracker or the rock concert ends (a glowing invite),
   or by tapping the theatre's marquee on the snowy street.
   Self-contained: own figures, set, music and HUD. Never fails the child.
   ===================================================================== */
const DC={on:false,built:false,id:0,set:'ballet',t:0,bt:0,bpm:96,gen:null,w:null,wv:undefined,tapK:null,pi:0,sayEnd:0,
  learned:[],pick:[],bus:null,mus:null,trk:[],look:0,cnt:null,cntK:'',btnK:'?',lay:'class',camSnap:true,lt:{},spk:0,fl:[],flT:-1,clapT:-99,clapN:0,homeT:0,snapNext:false,ring:0,lastTick:-1};
const DCI={on:false,mode:'',set:'ballet',t0:0,held:false,letGo:false,fid:-1,rid:-1,tm:0,door:0};
/* pose channels: root x/z offset, yaw, jump height, torso xyz, head xyz, arms (elev, azim, elbow, twist, pitch) x2, legs (fwd, side, knee, ankle) x2 */
const DCX=0,DCZ=1,DCYW=2,DCJY=3,DCTX=4,DCTY=5,DCTZ=6,DCHX=7,DCHY=8,DCHZ=9,DCAP=10,DCAM=15,DCLP=20,DCLM=24,DCN=28;
const dcV=new V3(),dcV2=new V3(),dcV3=new V3(),dcM4=new THREE.Matrix4(),dcQ=new THREE.Quaternion(),dcE=new THREE.Euler(),dcCP=new V3(),dcCL=new V3(),dcTP=new V3(),dcTL=new V3();
const dcL=(a,b,k)=>a+(b-a)*k;
function dcWrap(a){a=(a+Math.PI)%6.2832;if(a<0)a+=6.2832;return a-Math.PI;}

/* ---------- moves: picture, word, and what the teacher says ---------- */
const DCMOVE={
  plie:{e:'🦵',w:'Plié',say:'This is a plié. Bend your knees, then stand up tall.',yes:'Yes! A plié!',good:'Beautiful plié!',ord:'plié'},
  toes:{e:'🩰',w:'Tiptoes',say:'Tiptoes! Up on your toes, and down again.',yes:'Yes! Tiptoes!',good:'Lovely tiptoes!',ord:'tiptoes'},
  point:{e:'🦶',w:'Point toe',say:'Point your toe. Point one foot, then the other foot.',yes:'Yes! Point your toe!',good:'Great pointing!',ord:'point your toe'},
  sway:{e:'🌊',w:'Sway',say:'Sway side to side. To the left, and to the right.',yes:'Yes! Sway!',good:'Super swaying!',ord:'sway'},
  twirl:{e:'🌀',w:'Twirl',say:'Twirl! Arms up like a crown, and spin around.',yes:'Yes! Twirl!',good:'What a twirl!',ord:'twirl'},
  jump:{e:'🦘',w:'Jump',say:'Jump! Bend your knees, and jump up high.',yes:'Yes! Jump!',good:'Big jumps!',ord:'jump'},
  clap:{e:'👏',w:'Clap',say:'Clap the beat! Clap, clap, clap, clap.',yes:'Yes! Clap the beat!',good:'Great clapping!',ord:'clap'},
  stomp:{e:'🐘',w:'Stomp',say:'Stomp your feet, like a big elephant. One, two, three, four.',yes:'Yes! Stomp!',good:'Stomp, stomp! Great!',ord:'stomp'},
  wave:{e:'🙌',w:'Wave',say:'Wave your hands! Hands up high, and wave them side to side.',yes:'Yes! Wave your hands!',good:'Wavy hands! Great!',ord:'wave'},
  guitar:{e:'🎸',w:'Air guitar',say:'Air guitar! One hand holds the guitar, the other hand strums.',yes:'Yes! Air guitar!',good:'Rock on! Great air guitar!',ord:'air guitar'}};
const DCSETS={ballet:['plie','toes','point','sway','twirl','jump'],rock:['stomp','clap','wave','guitar','sway','jump']};
const DCKEY={up:['⬆️','Up high'],down:['⬇️','Down low'],slow:['🐢','Slow'],fast:['🐇','Fast'],freeze:['🧊','Freeze!']};
const DCORD=['First','Next','Then','Last'];
/* everything the teacher says (also listed for the recorded voice in tts/enum.js) */
const DCSAY={
  hello_b:'Hello, dancer! Welcome to dance class, up on the big stage. I am Miss Rosie, and this is the Sugar Plum Fairy.',
  hello_r:'Hello, rock star! Welcome to dance class, up on the big stage. I am Miss Rosie, and this is Rocky.',
  warm:'First, we warm up. Watch me, and tap the same button.',
  up1:'Reach up high, up to the sky!',down1:'Now touch the floor, down low!',up2:'Up high again!',down2:'And down low!',
  almost_up:'Almost! Up high, like me.',almost_down:'Almost! Down low, like me.',tog:'Let us do it together!',updown:'Up and down. Great stretching!',
  slow1:'Now march with me. Slow, like a turtle.',fast1:'Now fast, like a bunny!',slow2:'And slow again.',
  almost_slow:'Almost! That is fast. We are going slow.',almost_fast:'Almost! That is slow. We are going fast.',march_ok:'Fast and slow. You listened so well!',
  learn:'Now let us learn some dance moves!',turn:'Your turn! Tap the button.',remind:'Tap the button, and dance with me.',count:'Five, six, seven, eight!',
  fol:'Now follow the teacher! Watch me, and tap the move I do.',ask1:'What am I doing? Tap the same move.',ask2:'Watch me. Which move is this?',almost:'Almost! Watch me.',fol_ok:'You watched and copied. Great job!',
  fz:'Time for freeze dance! Dance when the music plays. When the music stops, freeze like a statue, and tap freeze!',
  fz_go:'Dance, dance, dance!',fz_stop:'Freeze!',fz_good:'Great freezing! You are a statue!',fz_auto:'Freeze like a statue!',fz_early:'Keep dancing! Listen for the music to stop.',fz_again:'Dance again!',fz_ok:'Great listening!',
  bd:'Now make your very own dance! Pick four moves. What comes first?',bd_hint:'Tap a move for your dance.',bd_help:'I will help you pick.',bd_ok:'What a great dance! Let us show everybody.',
  sh:'Everybody is watching. You are the star! Ready?',bow:'Now take a bow!',end_b:'Bravo! Bravo! You are a real ballet dancer!',end_r:'Wow! You rock! What a dancer!',
  inv_b:'Would you like to come up on the stage and learn to dance? Tap the dancer!',
  inv_r:'Would you like to come up on the stage and learn to dance like a rock star? Tap the dancer!',
  door:'You found a secret door! A dance class! Tap the dancer to go.'};

/* ---------- geometry baking (our own copy: many coloured parts -> one mesh) ---------- */
const DCG={};
function dcGeo(){if(DCG.box)return;DCG.box=new THREE.BoxGeometry(1,1,1);DCG.cyl=new THREE.CylinderGeometry(1,1,1,14);DCG.sph=new THREE.SphereGeometry(1,16,11);DCG.sphL=new THREE.SphereGeometry(1,8,6);DCG.cone=new THREE.ConeGeometry(1,1,12);
  DCG.tor=new THREE.TorusGeometry(1,.08,6,24);DCG.cap=new THREE.SphereGeometry(1,16,9,0,6.2832,0,1.8);DCG.smile=new THREE.TorusGeometry(1,.17,5,12,Math.PI);DCG.tap={};
  DCG.lit=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0});DCG.glow=new THREE.MeshBasicMaterial({vertexColors:true});}
function dcTp(rt,rb,seg){const k=rt+'|'+rb+'|'+(seg||14);return DCG.tap[k]||(DCG.tap[k]=new THREE.CylinderGeometry(rt,rb,1,seg||14));}
function dcPut(bag,geo,col,x,y,z,sx,sy,sz,rx,ry,rz){bag.push([geo,col,x||0,y||0,z||0,sx==null?1:sx,sy==null?1:sy,sz==null?1:sz,rx||0,ry||0,rz||0]);}
function dcBake(bag){let n=0;const gs=bag.map(p=>{const g=p[0].index?p[0].toNonIndexed():p[0].clone();dcM4.compose(dcV.set(p[2],p[3],p[4]),dcQ.setFromEuler(dcE.set(p[8],p[9],p[10])),dcV2.set(p[5],p[6],p[7]));g.applyMatrix4(dcM4);n+=g.attributes.position.count;return g;});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
  gs.forEach((g,i)=>{const k=g.attributes.position.count,c=C(bag[i][1]);pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);for(let j=0;j<k;j++){col[(o+j)*3]=c.r;col[(o+j)*3+1]=c.g;col[(o+j)*3+2]=c.b;}o+=k;g.dispose();});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('color',new THREE.BufferAttribute(col,3));G.computeBoundingSphere();return G;}
function dcMesh(bag,mat,parent){const m=new THREE.Mesh(dcBake(bag),mat||DCG.lit);if(parent)parent.add(m);return m;}

/* ---------- a dancer: hips, waist, neck, shoulders, ELBOWS, knees and ANKLES (so tiptoes and pointed toes are real) ----------
   Front is +z. Side 0 = the +x limbs (the dancer's left, on the right of the screen), side 1 = the -x limbs. */
function dcFig(o){dcGeo();const G=DCG,L=o.L,T=o.T,R=o.R,A=o.A,W=o.W,lr=o.lr,ar=o.ar,fh=o.fh||.05,fl=o.fl||L*.2,skin=o.skin,A1=A*.5,A2=A*.46,L1=(L-fh)/2;
  const g=new THREE.Group(),hip=new THREE.Group();hip.position.y=L;g.add(hip);const torso=new THREE.Group();hip.add(torso);
  const F={g,hip,torso,o,L,T,R,A,W,fh,fl,L1,A1,A2,sh:[],tw:[],el:[],lg:[],kn:[],an:[],kid:!!o.kid,
    cur:new Float32Array(DCN),tgt:new Float32Array(DCN),pa:new Float32Array(DCN),pb:new Float32Array(DCN),pw:new Float32Array(DCN),
    mv:'idle',mb:0,mt:-9,px:0,pz:0,yaw:0,yawT:0,face:0,rt:null,rt0:0,rtD:1,dist:0,wk:0,frozen:false,jh:o.kid?.2:.26,stride:o.kid?.5:.95,clapAz:2.2,tendu:.5};
  /* hips: pelvis, and the skirt or tutu (it rides on the hips, so it never tips with the waist) */
  const pb=[],pc=o.hip||o.leg;dcPut(pb,G.sph,pc,0,.02,0,W*.82,W*.62,W*.66);
  if(o.b==='tutu'){dcPut(pb,dcTp(.3,1,24),o.bot,0,.03,0,W*2.9,.06,W*2.9);dcPut(pb,dcTp(.28,1,24),o.bot2,0,.095,0,W*2.4,.03,W*2.4);}
  if(o.b==='flare')dcPut(pb,dcTp(.62,1,18),o.bot,0,-.035,0,W*1.6,.14,W*1.45);
  dcMesh(pb,null,hip);
  /* body */
  const b=[],tc=o.top;
  if(o.stripe){for(let i=0;i<4;i++)dcPut(b,G.cyl,i%2?o.stripe:tc,0,T*(.125+i*.25),0,W*(.74+i*.035),T*.255,W*(.6+i*.02));}
  else dcPut(b,dcTp(.86,.72),tc,0,T/2,0,W,T,W*.74);
  dcPut(b,G.sph,tc,0,T-.02,0,W*.9,W*.44,W*.66);dcPut(b,G.cyl,skin,0,T+.035,0,.042,.1,.042);
  if(o.neckline)dcPut(b,G.sph,skin,0,T-.005,W*.18,W*.5,W*.22,W*.5);
  if(o.bolt){dcPut(b,G.box,o.bolt,-.03,T*.62,W*.74,.05,.12,.02,0,0,.5);dcPut(b,G.box,o.bolt,.03,T*.42,W*.73,.05,.12,.02,0,0,.5);dcPut(b,G.box,o.bolt,0,T*.52,W*.745,.09,.035,.02);}
  if(o.wings)[-1,1].forEach(k=>{dcPut(b,G.sph,o.wings,k*W*.78,T*.66,-W*.86,.21,.3,.016,0,k*.35,k*.55);dcPut(b,G.sph,o.wings,k*W*.62,T*.26,-W*.82,.12,.17,.014,0,k*.3,-k*.5);});
  dcMesh(b,null,torso);
  /* head */
  const head=new THREE.Group();head.position.y=T+.05;torso.add(head);F.head=head;const h=[],hy=R*.95;
  dcPut(h,G.sph,skin,0,hy,0,R*.96,R*1.04,R);dcPut(h,G.sphL,skin,0,hy-R*.08,R*.99,R*.12,R*.12,R*.1);
  [-1,1].forEach(k=>{dcPut(h,G.sphL,'#f0a090',k*R*.6,hy-R*.24,R*.77,R*.2,R*.15,R*.08);dcPut(h,G.sphL,'#2a1c14',k*R*.36,hy+R*.1,R*.9,R*.13,R*.16,R*.08);dcPut(h,G.sphL,'#ffffff',k*R*.33+R*.04,hy+R*.16,R*.97,R*.04,R*.05,R*.02);});
  dcPut(h,G.smile,'#a8443f',0,hy-R*.32,R*.88,R*.3,R*.3,R*.3,0,0,Math.PI);
  if(o.hair){dcPut(h,G.cap,o.hair,0,hy+R*.03,-R*.02,R*1.05,R*1.1,R*1.07,-.42,0,0);
    if(o.hs==='bun')dcPut(h,G.sph,o.hair,0,hy+R*.82,-R*.7,R*.42,R*.42,R*.42);
    if(o.hs==='puff'){dcPut(h,G.sph,o.hair,0,hy+R*.62,-R*.55,R*.62,R*.6,R*.6);}
    if(o.hs==='tuft')for(let i=0;i<5;i++)dcPut(h,G.sphL,o.hair,(i-2)*R*.24,hy+R*.74-Math.abs(i-2)*R*.07,R*.6-Math.abs(i-2)*R*.1,R*.24,R*.13,R*.2);
    if(o.hs==='spike')for(let i=0;i<7;i++){const a=(i-3)*.32;dcPut(h,G.cone,o.hair,Math.sin(a)*R*.7,hy+R*.95*Math.cos(a)+R*.15,-R*.15,R*.2,R*.5,R*.2,-.3,0,-a);}
    dcHairX(h,o,hy,R,dcPut,G);}
  if(o.hat==='tiara'){for(let i=-2;i<=2;i++)dcPut(h,G.cone,o.hatC,i*R*.24,hy+R*(1.12-Math.abs(i)*.09),R*(.5-Math.abs(i)*.07),R*.1,R*(.42-Math.abs(i)*.09),R*.1);dcPut(h,G.sphL,'#ff5aa0',0,hy+R*1.12,R*.56,R*.08,R*.08,R*.08);}
  if(o.hat==='band')dcPut(h,G.tor,o.hatC,0,hy+R*.42,-R*.02,R*1.0,R*1.0,R*1.25,Math.PI/2-.42,0,0);
  if(o.shades){[-1,1].forEach(k=>dcPut(h,G.box,'#16161c',k*R*.38,hy+R*.12,R*1.0,R*.52,R*.3,.02,0,-k*.25,0));dcPut(h,G.box,'#16161c',0,hy+R*.2,R*1.03,R*.4,R*.06,.02);}
  dcMesh(h,null,head);
  /* arms: shoulder (raise/swing) -> twist -> elbow -> hand */
  const sc=o.sleeve==='bare'?skin:tc,fc=o.sleeve==='long'?tc:skin;
  [0,1].forEach(s=>{const sg=s?-1:1,sh=new THREE.Group();sh.position.set(sg*W*.98,T-.055,0);torso.add(sh);const tw=new THREE.Group();sh.add(tw);
    const q=[];dcPut(q,G.sph,sc,0,0,0,ar*1.3,ar*1.3,ar*1.3);dcPut(q,G.cyl,o.sleeve==='tee'?tc:sc,0,-A1/2,0,ar,A1,ar);if(o.sleeve==='tee')dcPut(q,G.cyl,skin,0,-A1*.78,0,ar*.94,A1*.46,ar*.94);dcPut(q,G.sph,o.sleeve==='long'?tc:skin,0,-A1,0,ar*.98,ar*.98,ar*.98);dcMesh(q,null,tw);
    const el=new THREE.Group();el.position.y=-A1;tw.add(el);const q2=[];dcPut(q2,G.cyl,fc,0,-A2/2,0,ar*.9,A2,ar*.9);dcPut(q2,G.sph,o.glove||skin,0,-A2-ar*.5,0,ar*1.28,ar*1.4,ar*1.1);if(o.cuff)dcPut(q2,G.cyl,o.cuff,0,-A2+.03,0,ar*1.02,.05,ar*1.02);dcMesh(q2,null,el);
    F.sh.push(sh);F.tw.push(tw);F.el.push(el);
    /* legs: hip -> knee -> ankle -> foot */
    const lg=new THREE.Group();lg.position.set(sg*W*.45,0,0);hip.add(lg);const q3=[];dcPut(q3,G.sph,o.leg,0,0,0,lr*1.05,lr*1.05,lr*1.05);dcPut(q3,G.cyl,o.leg,0,-L1/2,0,lr,L1,lr);dcPut(q3,G.sph,o.leg,0,-L1,0,lr*.96,lr*.96,lr*.96);dcMesh(q3,null,lg);
    const kn=new THREE.Group();kn.position.y=-L1;lg.add(kn);const q4=[];dcPut(q4,G.cyl,o.boot?o.shoe:o.leg,0,-L1/2,0,lr*.9,L1,lr*.9);dcPut(q4,G.sph,o.boot?o.shoe:o.leg,0,-L1,0,lr*.82,lr*.82,lr*.82);dcMesh(q4,null,kn);
    const an=new THREE.Group();an.position.y=-L1;kn.add(an);const q5=[];dcPut(q5,G.sph,o.shoe,0,-fh*.5,fl*.35,lr*1.12,fh*.5,fl*.5);if(o.lace)dcPut(q5,G.box,o.lace,0,-fh*.12,fl*.42,lr*1.0,.012,fl*.42);if(o.sole)dcPut(q5,G.sph,o.sole,0,-fh*.72,fl*.35,lr*1.08,fh*.3,fl*.49);dcMesh(q5,null,an);
    F.lg.push(lg);F.kn.push(kn);F.an.push(an);});
  /* foot sole points (ankle space): heel and toe */
  F.sole=[new V3(0,-fh,-fl*.13),new V3(0,-fh*.95,fl*.82),new V3(0,-fh*.6,fl*.85)];F.hand=new V3(0,-A2-ar*.5,0);
  return F;}

/* girls' and grown-ups' hair, shared by every figure builder (put = that builder's own dcPut-style function, G its geometry set):
   'pig' two pigtails with bows (o.bow), 'pony' a ponytail with a bow, 'long' long hair down the back, plus a soft fringe for 'pig'/'pony' */
function dcHairX(h,o,hy,R,put,G){const bw=o.bow||'#ff4f9a';
  if(o.hs==='pig'){for(let i=0;i<3;i++)put(h,G.sph,o.hair,(i-1)*R*.34,hy+R*.66,R*.62,R*.3,R*.16,R*.2);
    [-1,1].forEach(k=>{put(h,G.sph,o.hair,k*R*.98,hy+R*.22,-R*.28,R*.26,R*.26,R*.26);put(h,G.sph,o.hair,k*R*1.2,hy-R*.24,-R*.34,R*.22,R*.46,R*.22,0,0,k*.35);
      put(h,G.sph,bw,k*R*1.04,hy+R*.34,-R*.1,R*.1,R*.14,R*.17,.3,0,0);put(h,G.sph,bw,k*R*1.04,hy+R*.34,-R*.46,R*.1,R*.14,R*.17,-.3,0,0);put(h,G.sph,bw,k*R*1.08,hy+R*.34,-R*.28,R*.08,R*.08,R*.08);});}
  if(o.hs==='pony'){if(o.fringe!==0)for(let i=0;i<3;i++)put(h,G.sph,o.hair,(i-1)*R*.34,hy+R*.66,R*.62,R*.3,R*.16,R*.2);
    put(h,G.sph,o.hair,0,hy+R*.42,-R*1.0,R*.24,R*.24,R*.24);put(h,G.sph,o.hair,0,hy-R*.12,-R*1.16,R*.24,R*.56,R*.22,.32,0,0);
    if(o.bow!==0){put(h,G.sph,bw,R*.17,hy+R*.6,-R*.98,R*.16,R*.11,R*.08,0,0,-.3);put(h,G.sph,bw,-R*.17,hy+R*.6,-R*.98,R*.16,R*.11,R*.08,0,0,.3);put(h,G.sph,bw,0,hy+R*.6,-R*1.0,R*.07,R*.07,R*.07);}}
  if(o.hs==='long'){put(h,G.sph,o.hair,0,hy-R*.3,-R*.5,R*1.02,R*1.08,R*.58);[-1,1].forEach(k=>put(h,G.sph,o.hair,k*R*.78,hy-R*.35,-R*.05,R*.3,R*.85,R*.42));}
  if(o.beard&&o.beardOn){   /* Dec 4 2026: beards turned off — the parent found them strange-looking; Dad is clean-shaven */
    put(h,G.sph,o.beard,0,hy-R*.8,R*.4,R*.52,R*.24,R*.5);[-1,1].forEach(k=>put(h,G.sph,o.beard,k*R*.66,hy-R*.5,R*.28,R*.22,R*.36,R*.36));}}

/* ---------- the family, shared by the outings built on dcFig (museum, aquarium, climbing gym, Norwood) ----------
   DCGIRL: our girl (pink-striped top, purple skirt, leggings, pigtails with bows); DCMOM: Mom (ponytail, raspberry top, jeans).
   Dad is each outing's own grown-up figure. */
const DCGIRL={kid:1,L:.46,T:.34,R:.165,A:.34,W:.155,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#f1c9a5',top:'#fff6fa',stripe:'#ff6fa8',sleeve:'long',leg:'#5a4a9a',hip:'#7a5ad6',b:'flare',bot:'#7a5ad6',shoe:'#e9ecef',sole:'#ff8ac0',hair:'#6a3f1f',hs:'pig',bow:'#ff4f9a'};
const DCMOM={L:.88,T:.52,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#f1c9a5',top:'#c8467a',sleeve:'long',leg:'#3b4e74',shoe:'#7a3a4a',sole:'#2a2018',hair:'#7a4a26',hs:'pony',bow:0};
/* Mom (B) goes along on the child's (K) other side from Dad (A): she mirrors Dad's walks across the child and copies what Dad does.
   fn: {place(F,x,z,yaw), walk(F,pts,face,dur), act(F,mv), map(mv,A) optional, posts: Dad's hand jobs Mom may copy} */
const dcTwO={x:0,z:0,hx:0,hz:1},dcTwP={x:0,z:0},dcTwV=new V3(),dcTwV2=new V3();
function dcTwinPt(K,A,f,o){let kx,kz,ax,az;if(K.rt){dcRAt(K.rt,ss(0,1,f)*K.rt.L,dcTwO);kx=dcTwO.x;kz=dcTwO.z;}else{kx=K.px;kz=K.pz;}
  if(A.rt&&K.rt&&Math.abs(A.rt0-K.rt0)<.05){dcRAt(A.rt,ss(0,1,f)*A.rt.L,dcTwO);ax=dcTwO.x;az=dcTwO.z;}else{ax=A.px;az=A.pz;}
  let dx=kx-ax,dz=kz-az,d=Math.hypot(dx,dz);if(d<.25){dx=-Math.cos(K.yaw);dz=Math.sin(K.yaw);d=1;}
  const r=clamp(d,.62,.8);o.x=kx+dx/d*r;o.z=kz+dz/d*r;return o;}
function dcTwin(B,K,A,fn){if(!K.g.visible){B.g.visible=false;return;}B.g.visible=true;const o=dcTwP;
  if(K.rt){if(B.twR!==K.rt){B.twR=K.rt;if(K.snap){dcTwinPt(K,A,0,o);fn.place(B,o.x,o.z,K.yaw);}const P=[[B.px,B.pz]];for(let i=1;i<=16;i++){dcTwinPt(K,A,i/16,o);P.push([o.x,o.z]);}
      fn.walk(B,P,K.face,K.rtD);B.rt0=K.rt0;}}
  else{B.twR=null;dcTwinPt(K,A,1,o);const d=Math.hypot(o.x-B.px,o.z-B.pz);
    if(K.snap||d>4){fn.place(B,o.x,o.z,K.yaw);}else if(!B.rt&&d>.3)fn.walk(B,[[B.px,B.pz],[o.x,o.z]],K.yaw,Math.max(.8,d/.8*1.2));else if(!B.rt)B.face=B.yawT=K.yawT;}
  const mv=fn.map?fn.map(A.mv,A):A.mv;if(mv&&B.mv!==mv)fn.act(B,mv);
  B.post=A.post&&fn.posts&&fn.posts.indexOf(A.post)>=0?A.post:null;if(A.gyT!=null)B.gyT=A.gyT;B.gyFn=A.gyFn||null;}
/* the child's free hand in Mom's: same reach as each outing's own hand-holding (handTo = that outing's two-bone reach) */
function dcTwinHands(K,B,handTo){if(!B.g.visible)return;const dx=B.px-K.px,dz=B.pz-K.pz;if(dx*dx+dz*dz>1.25||Math.abs((K.gy||0)-(B.gy||0))>.25||(K.mv||'').slice(0,3)==='sit'||(B.mv||'').slice(0,3)==='sit')return;
  const xs=Math.cos(K.yaw)*dx-Math.sin(K.yaw)*dz,ks=xs>0?0:1,bs=1-ks;K.sh[ks].getWorldPosition(dcTwV);B.sh[bs].getWorldPosition(dcTwV2);dcTwV.lerp(dcTwV2,.42);dcTwV.y=Math.min(dcTwV.y,B.g.position.y+.72);handTo(K,ks,dcTwV);handTo(B,bs,dcTwV);}

/* ---------- poses ---------- */
function dcRest(o){o.fill(0);o[DCAP]=o[DCAM]=.13;o[DCAP+2]=o[DCAM+2]=.22;}
function dcArm(o,s,el,az,eb,tw,pi){const i=s?DCAM:DCAP;o[i]=el;o[i+1]=az;o[i+2]=eb;o[i+3]=tw||0;o[i+4]=pi||0;}
function dcLeg(o,s,fw,sd,kn,an){const i=s?DCLM:DCLP;o[i]=fw;o[i+1]=sd;o[i+2]=kn;o[i+3]=an;}
/* knees dip by k with the feet staying under the hips (thigh forward half of the knee bend) */
function dcDip(o,k){o[DCLP]+=k*.5;o[DCLP+2]+=k;o[DCLM]+=k*.5;o[DCLM+2]+=k;}
const dcBnc=b=>(1+Math.cos(b*6.2832))/2;           /* 1 on every beat, 0 between */
function dcArms2(o,el,az,eb,tw){dcArm(o,0,el,az,eb,tw);dcArm(o,1,el,az,eb,tw);}
const DCPOSE={
  idle(o,b,F){dcRest(o);const s=Math.sin(b*Math.PI/2);o[DCTZ]=s*.03;o[DCHZ]=-s*.05;o[DCAP]+=s*.03;o[DCAM]-=s*.03;dcDip(o,.05*dcBnc(b));},
  watch(o,b,F){DCPOSE.idle(o,b,F);o[DCHY]=-.5;o[DCTY]=-.12;o[DCHX]=.05;},
  look(o,b,F){DCPOSE.idle(o,b,F);o[DCHY]=.45;o[DCTY]=.1;o[DCHX]=.06;},
  you(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,1.4,.55,.2,0);o[DCHY]=.45;o[DCTY]=.15;o[DCHZ]=-.08;},
  hello(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,2.6,.3,.55,.6*Math.sin(b*6.2832*.75));o[DCHZ]=-.1;o[DCTZ]=-.04;},
  yay(o,b,F){dcRest(o);const k=dcBnc(b*2);dcArms2(o,2.55,.3,.25,0);o[DCLP+3]=o[DCLM+3]=.22+.25*k;o[DCHX]=-.18;o[DCTZ]=Math.sin(b*Math.PI)*.05;},
  ready(o,b,F){dcRest(o);if(DC.set==='rock'){dcArms2(o,.45,1.35,1.65,0);dcLeg(o,0,0,.12,0,0);dcLeg(o,1,0,.12,0,0);dcDip(o,.22+.16*dcBnc(b));o[DCHX]=.12*dcBnc(b);}else{dcArms2(o,.75,1.35,1.0,0);dcDip(o,.1*dcBnc(b));o[DCHX]=-.04;}},
  up(o,b,F){dcRest(o);const p=(1-Math.cos(b*Math.PI))/2;dcArms2(o,2.9+.1*p,.2,.06,0);o[DCLP+3]=o[DCLM+3]=.3+.25*p;o[DCTX]=-.07;o[DCHX]=-.32;},
  down(o,b,F){dcRest(o);const p=(1-Math.cos(b*Math.PI))/2;o[DCTX]=1.25+.12*p;dcDip(o,.32);dcArms2(o,1.25+.12*p,1.57,.1,0);o[DCHX]=-.35;},
  plie(o,b,F){dcRest(o);const k=(1-Math.cos(b*Math.PI/2))/2;dcLeg(o,0,.55*k,.2*k,1.1*k,0);dcLeg(o,1,.55*k,.2*k,1.1*k,0);dcArms2(o,1.32-.3*k,.32,.35+.15*k,0);o[DCTX]=.05*k;o[DCHX]=.12*k;o[DCHZ]=.06*Math.sin(b*Math.PI/4);},
  toes(o,b,F){dcRest(o);const f=((b%2)+2)%2,k=ss(0,.55,f)-ss(1.3,1.85,f);o[DCLP+3]=o[DCLM+3]=.78*k;dcArms2(o,.8+.1*k,1.2,.75,0);o[DCHX]=-.12*k;o[DCTX]=-.03*k;},
  point(o,b,F){dcRest(o);const f=((b%8)+8)%8,s=f<4?0:1,g=f%4,e=ss(0,.8,g)-ss(2.3,3.1,g);dcArms2(o,1.3,.32,.35,0);
    dcLeg(o,s,F.tendu*e,.12*e,0,1.25*e);o[DCHX]=.25*e;o[DCHY]=(s?-.25:.25)*e;o[DCTZ]=(s?.05:-.05)*e;},
  sway(o,b,F){dcRest(o);const s=-Math.sin(b*Math.PI/2),dx=.15*s*(F.kid?.75:1),th=-Math.asin(clamp(dx/F.L,-.4,.4)),al=-s*.42;o[DCX]=dx;o[DCLP+1]=th;o[DCLM+1]=-th;o[DCTZ]=-dx*1.25;o[DCHZ]=-dx*.9;
    dcArm(o,0,Math.PI-.58+al,.22,.28,0);dcArm(o,1,Math.PI-.58-al,.22,.28,0);dcDip(o,.06*dcBnc(b));},
  twirl(o,b,F){dcRest(o);const g=((b%4)+4)%4,pk=ss(0,.7,g)*(1-ss(.8,1.15,g))+ss(3,3.25,g)-ss(3.55,4,g),c=ss(.75,1.3,g)-ss(2.85,3.4,g);
    dcDip(o,.32*pk);o[DCYW]=6.2832*ss(1.05,3,g);o[DCLP+3]=o[DCLM+3]=.62*(ss(.95,1.25,g)-ss(2.8,3.1,g));
    dcArms2(o,dcL(1.3,2.78,c),dcL(.32,.22,c),dcL(.35,1.15,c),1.57*c);o[DCHX]=-.06*c;},
  jump(o,b,F){dcRest(o);const g=((b%4)+4)%4,cr=ss(0,.7,g)*(1-ss(.78,1.0,g)),air=g>=1&&g<1.9?(g-1)/.9:-1,ld=ss(1.88,2.05,g)-ss(2.4,3.1,g),up=ss(.8,1.05,g)-ss(1.75,2.0,g);
    dcDip(o,.6*cr+.5*ld);o[DCTX]=.18*cr+.1*ld;o[DCJY]=air>=0?F.jh*4*air*(1-air):0;o[DCLP+3]=o[DCLM+3]=.55*up;
    const a=cr*(1-up),fw=ld*(1-up);dcArms2(o,.15+.35*a+2.5*up+1.0*fw,dcL(dcL(.2,-.55,a),1.3,fw),.2+.1*fw,0);o[DCHX]=.1*cr-.15*up;},
  clap(o,b,F){dcRest(o);const f=((b%1)+1)%1,gp=ss(0,.42,f)*(1-ss(.55,1,f));dcArm(o,0,1.28,F.clapAz-.62*gp,.95,0);dcArm(o,1,1.28,F.clapAz-.62*gp,.95,0);dcDip(o,.1*dcBnc(b));o[DCHX]=.06;o[DCHZ]=.07*Math.sin(b*Math.PI/2);},
  clapw(o,b,F){DCPOSE.clap(o,b,F);o[DCHX]=0;o[DCHZ]=0;},
  march(o,b,F){dcRest(o);const l=Math.sin(b*Math.PI),a=Math.max(0,l),c=Math.max(0,-l);dcLeg(o,0,.95*a,0,1.55*a,.3*a);dcLeg(o,1,.95*c,0,1.55*c,.3*c);
    dcArm(o,0,.12,0,.5,0,.6*(c-a));dcArm(o,1,.12,0,.5,0,.6*(a-c));o[DCTX]=.03;o[DCHX]=.05*Math.abs(l);},
  stomp(o,b,F){dcRest(o);const l=Math.sin(b*Math.PI),a=Math.pow(Math.max(0,l),.7),c=Math.pow(Math.max(0,-l),.7);dcLeg(o,0,.7*a,.1,1.2*a,.1*a);dcLeg(o,1,.7*c,.1,1.2*c,.1*c);dcDip(o,.18);
    dcArm(o,0,.42,1.25,1.75,0,.3*(c-a));dcArm(o,1,.42,1.25,1.75,0,.3*(a-c));o[DCTX]=.12;o[DCHX]=.1+.1*(a+c);o[DCTZ]=.06*(a-c);},
  wave(o,b,F){dcRest(o);const s=Math.sin(b*Math.PI);dcArm(o,0,2.6+.28*s,.18,.35,.3*s);dcArm(o,1,2.6-.28*s,.18,.35,-.3*s);o[DCTZ]=-.08*s;o[DCHZ]=-.12*s;dcDip(o,.14*dcBnc(b));},
  guitar(o,b,F){dcRest(o);const k=dcBnc(b),st=Math.sin(b*6.2832*2);dcArm(o,0,1.1,.95,.5,0);dcArm(o,1,.5,1.55,1.7+.22*st,0);
    dcLeg(o,0,0,.18,0,0);dcLeg(o,1,0,.18,0,0);dcDip(o,.28+.2*k);o[DCTX]=.16;o[DCTY]=.22;o[DCHX]=.12+.2*k;o[DCHY]=-.15;},
  free(o,b,F){dcRest(o);if(DC.set==='rock'){const u=Math.abs(Math.sin(b*Math.PI));dcArms2(o,2.35+.35*u,.3,1.5,1.57);dcDip(o,.22+.22*dcBnc(b));o[DCTZ]=.12*Math.sin(b*Math.PI);o[DCHZ]=-.1*Math.sin(b*Math.PI);o[DCHX]=.1*dcBnc(b);}
    else{DCPOSE.sway(o,b,F);const s=Math.sin(b*Math.PI*.5);dcArm(o,0,1.9+.8*s,.3,.4,.4*s);dcArm(o,1,1.9-.8*s,.3,.4,-.4*s);}},
  bow(o,b,F){dcRest(o);const k=ss(0,1.1,b)-ss(3,4.1,b);o[DCTX]=.85*k;o[DCHX]=.35*k;dcArm(o,0,.12+.5*k,dcL(0,2.05,k),.22+1.25*k,0);dcArm(o,1,.13+.45*k,-.55*k,.22,0);dcDip(o,.08*k);},
  curtsy(o,b,F){dcRest(o);const k=ss(0,1.1,b)-ss(3,4.1,b);dcLeg(o,0,-.32*k,-.1*k,.55*k,.15*k);dcLeg(o,1,.25*k,.05*k,.62*k,0);dcArms2(o,.13+.6*k,.28*k,.22,0);o[DCTX]=.22*k;o[DCHX]=.32*k;},
  walk(o,b,F){dcRest(o);const ph=F.dist/F.stride*6.2832,s=Math.sin(ph),a=F.wa;dcLeg(o,0,s*a,0,Math.max(0,-Math.cos(ph))*a*1.25,0);dcLeg(o,1,-s*a,0,Math.max(0,Math.cos(ph))*a*1.25,0);
    dcArm(o,0,.12,0,.3,0,-s*a*.75);dcArm(o,1,.12,0,.3,0,s*a*.75);o[DCTX]=.04*a;}};
DCPOSE.frz=DCPOSE.idle;

/* ---------- applying a pose to the rig, and keeping the feet on the floor ---------- */
function dcApply(F,c){const g=F.g,cy=Math.cos(F.yaw),sy=Math.sin(F.yaw);g.position.set(F.px+c[DCX]*cy+c[DCZ]*sy,0,F.pz-c[DCX]*sy+c[DCZ]*cy);g.rotation.set(0,F.yaw+c[DCYW],0);
  F.torso.rotation.set(c[DCTX],c[DCTY],c[DCTZ]);F.head.rotation.set(c[DCHX],c[DCHY],c[DCHZ]);
  for(let s=0;s<2;s++){const sg=s?-1:1,i=s?DCAM:DCAP,j=s?DCLM:DCLP;F.sh[s].rotation.set(-c[i+4],-sg*c[i+1],sg*c[i]);F.tw[s].rotation.y=sg*c[i+3];F.el[s].rotation.x=-c[i+2];
    F.lg[s].rotation.set(-c[j],0,sg*c[j+1]);F.kn[s].rotation.x=c[j+2];F.an[s].rotation.x=c[j+3];}
  g.updateMatrixWorld(true);let mn=1e9;for(let s=0;s<2;s++){const m=F.an[s].matrixWorld;for(let k=0;k<3;k++){dcV.copy(F.sole[k]).applyMatrix4(m);if(dcV.y<mn)mn=dcV.y;}}
  g.position.y=-mn+Math.max(0,c[DCJY]);g.updateMatrixWorld(true);}
/* one-off fits for each body: how far the hands swing in to meet in a clap, how far the leg reaches so a pointed toe just touches */
function dcCalib(F){const o=F.pa,px=F.px,pz=F.pz,yw=F.yaw;F.px=F.pz=F.yaw=0;
  let lo=.4,hi=3.1;for(let i=0;i<22;i++){const m=(lo+hi)/2;dcRest(o);dcArm(o,0,1.28,m,.95,0);dcArm(o,1,1.28,m,.95,0);dcApply(F,o);dcV.copy(F.hand).applyMatrix4(F.el[0].matrixWorld);if(dcV.x>F.o.ar*1.15)lo=m;else hi=m;}F.clapAz=(lo+hi)/2;
  lo=.05;hi=1.2;for(let i=0;i<22;i++){const m=(lo+hi)/2;dcRest(o);dcLeg(o,0,m,.12,0,1.25);dcApply(F,o);dcV.copy(F.sole[1]).applyMatrix4(F.an[0].matrixWorld);const toe=dcV.y;dcV.copy(F.sole[0]).applyMatrix4(F.an[1].matrixWorld);if(toe<dcV.y+.004)lo=m;else hi=m;}F.tendu=lo;
  F.px=px;F.pz=pz;F.yaw=yw;}

/* choose a move for a figure; it blends in from whatever the body was doing */
function dcDo(F,mv,b0){if(!F)return;if(F.mv===mv&&b0===undefined&&!F.frozen)return;F.pa.set(F.cur);F.mv=mv;F.mb=b0===undefined?DC.bt:b0;F.mt=DC.t;F.frozen=false;}
/* a statue comes back to life smoothly: blend from the frozen pose into the move */
function dcThaw(F){if(!F.frozen)return;F.pa.set(F.cur);F.mt=DC.t;F.frozen=false;}
function dcNextBeat(){return Math.ceil(DC.bt+.15);}
function dcEval(F,mv,b,o){const f=DCPOSE[mv]||DCPOSE.idle;f(o,b,F);}
function dcFigUpd(F,dt){if(!F.g.visible)return;
  /* walking along a route: distance from an eased clock, so the legs move only as fast as the body */
  let v=0;if(F.rt){const R=F.rt,u=clamp((DC.t-F.rt0)/F.rtD,0,1),e=ss(0,1,u),s=e*R.L;v=(u>0&&u<1)?6*u*(1-u)/F.rtD*R.L:0;dcRAt(R,s,dcRo);F.px=dcRo.x;F.pz=dcRo.z;F.dist=s;if(v>.05)F.yawT=Math.atan2(dcRo.hx,dcRo.hz);if(u>=1){F.rt=null;F.yawT=F.face;}}
  F.wk+=((v>.04?1:0)-F.wk)*(1-Math.exp(-dt/.16));F.wa=clamp(v/.9,0,1)*.42;
  F.yaw+=dcWrap(F.yawT-F.yaw)*(1-Math.exp(-dt/.22));
  if(!F.frozen){const t=F.tgt,w=ss(0,.42,DC.t-F.mt);dcEval(F,F.mv,DC.bt-F.mb,F.pb);
    if(w<1){for(let i=0;i<DCN;i++)t[i]=i===DCYW?F.pa[i]+dcWrap(F.pb[i]-F.pa[i])*w:dcL(F.pa[i],F.pb[i],w);}else t.set(F.pb);
    if(F.wk>.002){DCPOSE.walk(F.pw,0,F);for(let i=0;i<DCN;i++)t[i]=dcL(t[i],F.pw[i],F.wk);}
    const c=F.cur,k=F.snap?1:1-Math.exp(-dt/.05);F.snap=false;for(let i=0;i<DCN;i++)c[i]+=(i===DCYW?dcWrap(t[i]-c[i]):t[i]-c[i])*k;}
  dcApply(F,F.cur);}

/* ---------- floor routes (a polyline with rounded corners, walked by distance) ---------- */
function dcRoute(pts,r){const X=[],Z=[],S=[];let px=pts[0][0],pz=pts[0][1];X.push(px);Z.push(pz);S.push(0);
  const pt=(x,z)=>{const d=Math.hypot(x-px,z-pz);if(d<1e-6)return;X.push(x);Z.push(z);S.push(S[S.length-1]+d);px=x;pz=z;};
  const line=(x,z)=>{const n=Math.max(1,Math.ceil(Math.hypot(x-px,z-pz)/.05)),x0=px,z0=pz;for(let i=1;i<=n;i++)pt(x0+(x-x0)*i/n,z0+(z-z0)*i/n);};
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(i<pts.length-1&&r>0){const c=pts[i+1],d1=Math.hypot(b[0]-a[0],b[1]-a[1]),d2=Math.hypot(c[0]-b[0],c[1]-b[1]),rr=Math.min(r,d1*.45,d2*.45),
      p0=[b[0]+(a[0]-b[0])*rr/d1,b[1]+(a[1]-b[1])*rr/d1],p2=[b[0]+(c[0]-b[0])*rr/d2,b[1]+(c[1]-b[1])*rr/d2];line(p0[0],p0[1]);
      for(let k=1;k<=16;k++){const u=k/16,v=1-u;pt(v*v*p0[0]+2*u*v*b[0]+u*u*p2[0],v*v*p0[1]+2*u*v*b[1]+u*u*p2[1]);}}else line(b[0],b[1]);}
  return {X,Z,S,L:S[S.length-1]};}
const dcRo={x:0,z:0,hx:0,hz:1};
function dcRAt(R,s,o){s=clamp(s,0,R.L);let lo=0,hi=R.S.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(R.S[m]<=s)lo=m;else hi=m;}const f=(s-R.S[lo])/Math.max(1e-6,R.S[hi]-R.S[lo]);
  o.x=dcL(R.X[lo],R.X[hi],f);o.z=dcL(R.Z[lo],R.Z[hi],f);const dx=R.X[hi]-R.X[lo],dz=R.Z[hi]-R.Z[lo],d=Math.hypot(dx,dz)||1;o.hx=dx/d;o.hz=dz/d;return o;}
function dcWalk(F,pts,speed,face){const R=dcRoute(pts,.5);F.rt=R;F.rt0=DC.t;F.rtD=Math.max(.8,R.L/(speed||.85)*1.25);F.face=face||0;F.dist=0;}
function dcPlace(F,x,z,face){F.rt=null;F.px=x;F.pz=z;F.yaw=F.yawT=F.face=face||0;F.wk=0;F.snap=true;}

/* ---------- places on the stage ----------
   class: teacher front-left, the child's dancer front-right, the helper behind between them.
   show:  the child alone in the spotlight at the front, teacher and helper standing back at the sides. */
const DCLAY={class:{T:[-.95,0],K:[.95,0],H:[0,-1.75]},show:{T:[-2.3,-1.45],K:[0,.35],H:[2.3,-1.45]}};
function dcFaceAt(x,z){return Math.atan2(DCLAY.show.K[0]-x,DCLAY.show.K[1]-z)*.75;}
function dcLayout(name,snap){const L=DCLAY[name],F=DC.F;DC.lay=name;
  if(snap){dcPlace(F.T,L.T[0],L.T[1]);dcPlace(F.K,L.K[0],L.K[1]);dcPlace(F.H,L.H[0],L.H[1]);if(name==='show'){F.T.yaw=F.T.yawT=F.T.face=dcFaceAt(L.T[0],L.T[1]);F.H.yaw=F.H.yawT=F.H.face=dcFaceAt(L.H[0],L.H[1]);}return;}
  if(name==='show'){/* nobody crosses: the child steps forward to the middle, the teacher steps back-left, the helper walks across BEHIND everyone */
    dcWalk(F.K,[[F.K.px,F.K.pz],[L.K[0],L.K[1]]],.7,0);
    dcWalk(F.T,[[F.T.px,F.T.pz],[L.T[0],L.T[1]]],.85,dcFaceAt(L.T[0],L.T[1]));
    dcWalk(F.H,[[F.H.px,F.H.pz],[F.H.px,-1.85],[L.H[0],-1.85],[L.H[0],L.H[1]]],.95,dcFaceAt(L.H[0],L.H[1]));}
  else{[['T',F.T],['K',F.K],['H',F.H]].forEach(q=>{const p=L[q[0]],f=q[1];if(Math.hypot(f.px-p[0],f.pz-p[1])>.05)dcWalk(f,[[f.px,f.pz],[p[0],p[1]]],.8,0);else f.face=f.yawT=0;});}}

/* ---------- the stage: our own Grand Theatre stage, a ballet set and a rock set ---------- */
function dcWood(){return cvs(512,256,(c,w,h)=>{c.fillStyle='#b98a55';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){c.fillStyle=['#b08250','#c2935c','#a97b4a','#bb8c57'][(x/32)%4];c.fillRect(x,0,31,h);c.fillStyle='rgba(60,35,15,.35)';c.fillRect(x+31,0,1,h);}
  const r=dcRng(3);for(let i=0;i<260;i++){c.fillStyle='rgba(70,40,15,'+(.04+r()*.08)+')';c.fillRect(r()*w,r()*h,2,20+r()*60);}});}
function dcRng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function dcBackB(){return cvs(1024,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5a3c8c');g.addColorStop(.55,'#c98ad0');g.addColorStop(1,'#ffd9e8');c.fillStyle=g;c.fillRect(0,0,w,h);const r=dcRng(9);
  for(let i=0;i<70;i++){const x=r()*w,y=r()*h*.55,s=1+r()*2.5;c.fillStyle='rgba(255,250,220,'+(.5+r()*.5)+')';c.beginPath();c.arc(x,y,s,0,7);c.fill();}
  c.fillStyle='#fff6d6';c.beginPath();c.arc(w*.8,h*.2,38,0,7);c.fill();c.fillStyle='#e9a8d8';c.beginPath();c.arc(w*.8+16,h*.2-10,34,0,7);c.fill();
  /* candy hills and lollipop trees (our own drawing) */
  [['#f7b6d2',.62],['#e58fc0',.72]].forEach((q,j)=>{c.fillStyle=q[0];c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=8)c.lineTo(x,h*q[1]+Math.sin(x/w*6.28*(2+j)+j)*22);c.lineTo(w,h);c.fill();});
  [.08,.22,.78,.92].forEach((x,i)=>{const X=x*w,Y=h*.6;c.fillStyle='#ffffff';c.fillRect(X-4,Y,8,h*.3);const cols=['#ff6fa5','#ffd23f','#7fd4ff','#b98cff'];for(let k=4;k>0;k--){c.fillStyle=cols[(k+i)%4];c.beginPath();c.arc(X,Y,k*11,0,7);c.fill();}});
  c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=3;for(let i=0;i<5;i++){c.beginPath();c.arc(w*.5,h*1.05,180+i*36,Math.PI*1.1,Math.PI*1.9);c.stroke();}});}
function dcBackR(){return cvs(1024,512,(c,w,h)=>{c.fillStyle='#120a24';c.fillRect(0,0,w,h);const r=dcRng(4);for(let y=8;y<h;y+=16)for(let x=8;x<w;x+=16){const k=r();c.fillStyle=k<.06?'#ff4fa0':k<.12?'#39d0ff':k<.16?'#ffd23f':'#1d1236';c.beginPath();c.arc(x,y,5,0,7);c.fill();}
  c.save();c.translate(w/2,h*.64);c.rotate(-.05);c.font='900 104px "Baloo 2","Arial Black",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=14;c.strokeStyle='#ff4fa0';c.strokeText('DANCE PARTY',0,0);c.fillStyle='#ffe95a';c.fillText('DANCE PARTY',0,0);c.restore();
  c.fillStyle='#39d0ff';const bolt=(x,y,s)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x+18*s,y);c.lineTo(x+6*s,y+34*s);c.lineTo(x+20*s,y+34*s);c.lineTo(x-8*s,y+80*s);c.lineTo(x+2*s,y+44*s);c.lineTo(x-10*s,y+44*s);c.closePath();c.fill();};bolt(70,250,1.5);bolt(w-90,240,1.5);
  for(let i=0;i<6;i++){const x=110+i*160,y=h*.86;c.fillStyle=['#ff4fa0','#ffd23f','#39d0ff'][i%3];c.beginPath();for(let k=0;k<10;k++){const a=k/10*6.283-1.57,rr=k%2?12:28;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}c.closePath();c.fill();}});}
function dcBuild(){if(DC.built)return;DC.built=true;dcGeo();const G=DCG,S=new THREE.Scene();S.background=new THREE.Color(0x06040c);const W=DC.W={scene:S};
  /* stage floor (y=0), the apron front (to the house floor at y=-1), footlights */
  const fm=new THREE.MeshStandardMaterial({map:rep(dcWood(),4,2),roughness:.55});const fl=new THREE.Mesh(new THREE.PlaneGeometry(17,8.3),fm);fl.rotation.x=-Math.PI/2;fl.position.set(0,0,-2.55);S.add(fl);
  const L=[],H=[];dcPut(L,G.box,'#2c1810',0,-.515,1.5,17,.97,.2);dcPut(L,G.box,'#e2b53a',0,-.05,1.615,17,.05,.035);dcPut(L,G.box,'#e2b53a',0,-.6,1.615,17,.035,.035);
  for(let x=-6;x<=6.01;x+=1.5){dcPut(L,G.box,'#16130f',x,.04,1.45,.3,.06,.09);dcPut(H,G.sphL,'#ffe2a0',x,.05,1.39,.06,.035,.03);}
  /* proscenium: piers, header, gold trims (all at least a few cm apart) */
  [-1,1].forEach(sd=>{dcPut(L,G.box,'#5a1a28',sd*8.1,4.5,1.75,1.6,9,.6);dcPut(L,G.box,'#e2b53a',sd*7.32,3.9,2.08,.16,7.8,.08);});dcPut(L,G.box,'#5a1a28',0,8.0,1.74,17.8,2.2,.56);dcPut(L,G.box,'#e2b53a',0,6.92,2.08,14.8,.16,.08);
  dcPut(L,G.sph,'#e2b53a',0,7.6,2.08,1.1,.55,.18);dcPut(L,G.sph,'#f6dc86',0,7.6,2.2,.45,.3,.1);
  /* the house: floor, raked rows of seats (behind the camera during class; in front of it for the show) */
  dcPut(L,G.box,'#3a0f1a',0,-1.05,10,26,.1,17.6);for(let r=1;r<7;r++)dcPut(L,G.box,'#5c1020',0,-1+r*.06,DCROWZ(r)+.5,17,r*.12,1.0);
  dcPut(L,G.box,'#17121a',-9.5,3,8,.4,9,16);dcPut(L,G.box,'#17121a',9.5,3,8,.4,9,16);
  W.lit=dcMesh(L,null,S);W.glow=dcMesh(H,G.glow,S);
  /* ballet set: red velvet curtains drawn to the sides, a valance, painted backdrop, a barre */
  const bs=W.bset=new THREE.Group();S.add(bs);
  const ct=cvs(512,512,(c,w,h)=>{for(let x=0;x<w;x++){const k=.5+.5*Math.sin(x/w*6.2832*11)+.18*Math.sin(x/w*6.2832*27);c.fillStyle='rgb('+(95+k*110|0)+','+(8+k*20|0)+','+(18+k*26|0)+')';c.fillRect(x,0,1,h);}c.fillStyle='#e2b53a';c.fillRect(0,h-30,w,10);});
  const cm=new THREE.MeshStandardMaterial({map:ct,roughness:.9,side:THREE.DoubleSide,emissive:C('#3a0508'),emissiveIntensity:.3});
  [-1,1].forEach(sd=>{const g=new THREE.PlaneGeometry(3.4,7.2,48,1),pa=g.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i);pa.setZ(i,Math.sin(x*8.5)*.09+Math.sin(x*21)*.03);}g.computeVertexNormals();const m=new THREE.Mesh(g,cm);m.position.set(sd*5.95,3.6,1.15);bs.add(m);});
  {const b=[];for(let i=0;i<9;i++){const x=-6.4+i*1.6;dcPut(b,G.sph,i%2?'#a8263a':'#8f1d2c',x,6.45,1.32,.95,.5,.18);}dcPut(b,G.box,'#8f1d2c',0,6.75,1.3,14.4,.5,.12);for(let i=0;i<10;i++)dcPut(b,G.sphL,'#e2b53a',-7.2+i*1.6,6.05,1.42,.08,.12,.06);dcMesh(b,null,bs);}
  W.backB=new THREE.MeshBasicMaterial({map:dcBackB()});const bk=new THREE.Mesh(new THREE.PlaneGeometry(22,9),W.backB);bk.position.set(0,4.4,-6.5);bs.add(bk);
  {const b=[];[-5.2,-3.6,-2.0].forEach(x=>{dcPut(b,G.cyl,'#c9a24a',x,.5,-4.7,.035,1.0,.035);dcPut(b,G.cyl,'#c9a24a',x,.02,-4.7,.12,.04,.12);});dcPut(b,G.cyl,'#d9b354',-3.6,1.0,-4.7,.04,3.4,.04,0,0,Math.PI/2);
    [-6.6,6.6].forEach(x=>{dcPut(b,G.cyl,'#ffffff',x,1.3,-5.6,.06,2.6,.06);[[.8,'#ff6fa5'],[.6,'#ffffff'],[.4,'#ff6fa5'],[.2,'#ffffff']].forEach((q,i)=>dcPut(b,G.cyl,q[1],x,2.75,-5.6+i*.02,q[0],.1,q[0],Math.PI/2,0,0));});dcMesh(b,null,bs);}
  /* rock set: black drapes, an LED wall, a lighting truss with coloured lamps, speaker stacks, a drum riser */
  const rs=W.rset=new THREE.Group();S.add(rs);
  {const b=[],gA=[],gB=[];[-1,1].forEach(sd=>{dcPut(b,G.box,'#0d0c12',sd*6.1,3.6,1.1,3.2,7.2,.12);dcPut(b,G.box,'#1d1d24',sd*5.0,.9,-.9,1.1,1.8,.8);dcPut(b,G.box,'#1d1d24',sd*5.0,2.25,-.9,.95,.9,.7);
      [[.55,.5],[.55,1.25],[.8,2.25]].forEach(q=>{dcPut(b,G.cyl,'#2a2a32',sd*5.0,q[1],-.48,q[0]*.32,.04,q[0]*.32,Math.PI/2,0,0);dcPut(b,G.cyl,'#0c0c0f',sd*5.0,q[1],-.44,q[0]*.2,.03,q[0]*.2,Math.PI/2,0,0);});});
    
    dcPut(b,G.box,'#3a3a44',0,6.3,-.4,13,.18,.18);dcPut(b,G.box,'#3a3a44',0,6.6,-.4,13,.18,.18);for(let x=-6.3;x<=6.31;x+=.6)dcPut(b,G.cyl,'#3a3a44',x,6.45,-.4,.02,.3,.02);
    for(let i=0;i<12;i++){const x=-5.5+i*1.0;dcPut(b,G.cyl,'#18181e',x,6.05,-.35,.13,.3,.13,.5,0,0);dcPut(i%2?gB:gA,G.sphL,'#ffffff',x,5.92,-.27,.1,.1,.06);}
    dcMesh(b,null,rs);W.rA=new THREE.MeshBasicMaterial({vertexColors:true});W.rB=new THREE.MeshBasicMaterial({vertexColors:true});rs.add(new THREE.Mesh(dcBake(gA),W.rA));rs.add(new THREE.Mesh(dcBake(gB),W.rB));}
  W.backR=new THREE.MeshBasicMaterial({map:dcBackR()});const br=new THREE.Mesh(new THREE.PlaneGeometry(22,9),W.backR);br.position.set(0,4.4,-6.5);rs.add(br);
  dcAudience(W);dcBuildCast(W);dcFX(W);
  /* lights: four in all */
  W.amb=new THREE.AmbientLight(0xffffff,.5);S.add(W.amb);W.key=new THREE.DirectionalLight(0xffffff,.95);W.key.position.set(2.5,9,10);W.key.target.position.set(0,1,-1);S.add(W.key);S.add(W.key.target);
  W.spot=new THREE.SpotLight(C('#fff2d8'),0,30,.2,.45,0);W.spot.position.set(0,9.5,4.5);S.add(W.spot);S.add(W.spot.target);W.foot=new THREE.PointLight(C('#ffd9a0'),.5,9,1);W.foot.position.set(0,.5,1.9);S.add(W.foot);
  W.lc={amb:.5,key:.95,spot:0,foot:.5,back:1};}
function DCROWZ(r){return 6.7+r*1.0;}
function dcAudience(W){const G=DCG,S=W.scene,A=[],r=dcRng(42);for(let row=0;row<7;row++)for(let i=0;i<15;i++){const x=-6.3+i*.9+(row%2)*.3,y=-1+row*.12,z=DCROWZ(row)+.5;if(r()<.86)A.push({x,y,z,kid:r()<.18});}
  const sb=[];dcPut(sb,G.box,'#a01525',0,.62,.22,.52,.56,.1);dcPut(sb,G.box,'#b01a2c',0,.43,-.02,.5,.12,.46);dcPut(sb,G.box,'#3a1d12',0,.19,.05,.44,.38,.4);
  const seats=new THREE.InstancedMesh(dcBake(sb),G.lit,A.length),dm=new THREE.Object3D();A.forEach((p,i)=>{dm.position.set(p.x,p.y,p.z);dm.updateMatrix();seats.setMatrixAt(i,dm.matrix);});seats.frustumCulled=false;S.add(seats);
  const hb=[];dcPut(hb,new THREE.SphereGeometry(1,10,8),'#ffffff',0,0,0,.112,.112,.112);const hg=dcBake(hb),cg=new THREE.SphereGeometry(.118,10,6,0,6.2832,0,1.75);cg.rotateX(.5);cg.scale(1,1.06,1.05);const shg=new THREE.SphereGeometry(1,10,6);shg.scale(.25,.2,.14);shg.translate(0,-.31,0);
  const n=A.length,ih=new THREE.InstancedMesh(hg,new THREE.MeshStandardMaterial({roughness:.85,vertexColors:true}),n),ic=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({roughness:.85}),n),is=new THREE.InstancedMesh(shg,new THREE.MeshStandardMaterial({roughness:.85}),n),col=new THREE.Color(),
    skins=['#f1c9a5','#e0ac85','#c68a5f','#8d5a3b','#f6d7bd'],hairs=['#2a1c14','#4a2f1b','#8a5a2b','#c9a24a','#9a9aa2','#1a1a1e','#a8452c'],coats=['#3b4f7a','#5a2f6a','#2f5f52','#7a2f2f','#44444e','#8a6a3a','#2f4f7f','#6a3a55','#d8d0c0'];
  A.forEach((p,i)=>{const s=p.kid?.8:1;p.hy=p.y+(p.kid?.95:1.13)+(r()-.5)*.06;dm.position.set(p.x+(r()-.5)*.06,p.hy,p.z);dm.rotation.set(0,Math.PI+(r()-.5)*.4,0);dm.scale.setScalar(s);dm.updateMatrix();ih.setMatrixAt(i,dm.matrix);ic.setMatrixAt(i,dm.matrix);is.setMatrixAt(i,dm.matrix);
    ih.setColorAt(i,col.copy(C(skins[(r()*skins.length)|0])));ic.setColorAt(i,col.copy(C(hairs[(r()*hairs.length)|0])));is.setColorAt(i,col.copy(C(coats[(r()*coats.length)|0])));p.ph=r()*6.28;});
  [ih,ic,is].forEach(m=>{m.frustumCulled=false;S.add(m);});
  const hm=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,6,5),new THREE.MeshStandardMaterial({color:C('#e9bd98'),roughness:.8}),n*2);hm.frustumCulled=false;hm.visible=false;dm.rotation.set(0,0,0);dm.scale.setScalar(1);dm.position.set(0,0,0);dm.updateMatrix();for(let i=0;i<n*2;i++)hm.setMatrixAt(i,dm.matrix);S.add(hm);W.hands=hm;W.aud=A;}
function dcBuildCast(W){const S=W.scene,cast=new THREE.Group();S.add(cast);W.cast=cast;
  const add=o=>{const F=dcFig(o);cast.add(F.g);F.g.visible=false;return F;};
  W.kid=add({kid:1,L:.46,T:.34,R:.165,A:.34,W:.155,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#f1c9a5',top:'#ff8fc0',sleeve:'tee',neckline:1,leg:'#ffd9e8',hip:'#ff8fc0',shoe:'#ff9fc0',b:'tutu',bot:'#ffb0d4',bot2:'#fff0f6',hair:'#6a3f1f',hs:'pig',bow:'#ff4f9a'});   /* our girl: pink leotard, tutu, tights, ballet shoes, pigtails */
  W.tB=add({L:.92,T:.5,R:.15,A:.6,W:.19,lr:.06,ar:.042,fh:.055,fl:.19,skin:'#e0ac85',top:'#8a5ad6',sleeve:'bare',neckline:1,leg:'#f6d0d8',hip:'#8a5ad6',shoe:'#ff9fc0',b:'flare',bot:'#c9b6ff',hair:'#4a2f1b',hs:'bun'});
  W.tR=add({L:.92,T:.5,R:.15,A:.6,W:.19,lr:.06,ar:.042,fh:.06,fl:.2,skin:'#e0ac85',top:'#26222e',sleeve:'tee',bolt:'#ffd23f',leg:'#2f3a66',hip:'#2f3a66',shoe:'#ffffff',sole:'#d9362b',lace:'#d9362b',b:'flare',bot:'#d9362b',hair:'#4a2f1b',hs:'puff',hat:'band',hatC:'#ff4fa0'});
  W.fairy=add({L:.84,T:.46,R:.14,A:.55,W:.17,lr:.055,ar:.038,fh:.05,fl:.17,skin:'#f6d7bd',top:'#ff8fc0',sleeve:'bare',leg:'#ffe6ee',hip:'#ff8fc0',shoe:'#ff7fb5',b:'tutu',bot:'#ff9fd0',bot2:'#ffe0f0',hair:'#3a2618',hs:'bun',hat:'tiara',hatC:'#f2c230',wings:'#f4dcff'});
  W.rocky=add({L:.92,T:.54,R:.155,A:.6,W:.21,lr:.066,ar:.046,fh:.065,fl:.21,skin:'#8d5a3b',top:'#3b6fb5',sleeve:'tee',bolt:'#ffffff',leg:'#2a3a5a',hip:'#2a3a5a',shoe:'#d9362b',sole:'#ffffff',lace:'#ffffff',hair:'#1a1a1e',hs:'spike',shades:1});
  [W.kid,W.tB,W.tR,W.fairy,W.rocky].forEach(F=>{F.g.visible=true;dcRest(F.cur);dcCalib(F);dcRest(F.cur);F.g.visible=false;});}
function dcFX(W){const S=W.scene,G=DCG;
  /* follow spot: a faint cone and a pool on the floor (transparent, no depth writes, fixed draw order) */
  const cg=new THREE.CylinderGeometry(.08,1,1,24,1,true);cg.translate(0,-.5,0);cg.rotateX(-Math.PI/2);W.coneM=new THREE.MeshBasicMaterial({color:C('#fff2d0'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  W.cone=new THREE.Mesh(cg,W.coneM);W.cone.frustumCulled=false;W.cone.renderOrder=10;S.add(W.cone);
  const pt=cvs(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,246,220,1)');g.addColorStop(.7,'rgba(255,240,200,.7)');g.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});
  W.poolM=new THREE.MeshBasicMaterial({map:pt,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});W.pool=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),W.poolM);W.pool.rotation.x=-Math.PI/2;W.pool.position.set(0,.025,.35);W.pool.renderOrder=9;S.add(W.pool);
  /* sparkles for praise: one draw call, positions rewritten in place */
  const n=36,pos=new Float32Array(n*3),gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const dot=cvs(32,32,c=>{const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,240,170,.85)');g.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g;c.fillRect(0,0,32,32);});
  W.spkM=new THREE.PointsMaterial({map:dot,size:.16,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});W.spk=new THREE.Points(gg,W.spkM);W.spk.frustumCulled=false;W.spk.renderOrder=11;W.spk.visible=false;S.add(W.spk);
  const r=dcRng(5);W.spkB=new Float32Array(n*3);for(let i=0;i<n;i++){const a=r()*6.2832,u=r();W.spkB[i*3]=Math.cos(a)*(.25+u*.5);W.spkB[i*3+1]=.3+r()*1.3;W.spkB[i*3+2]=Math.sin(a)*(.2+u*.3);}
  /* flowers thrown on stage at the end: they land in front of the dancer, lying on the floor */
  const fb=[];dcPut(fb,G.cyl,'#2f8f4a',0,0,0,.014,.36,.014,0,0,Math.PI/2);dcPut(fb,G.sph,'#3f9a5a',-.04,.025,0,.06,.018,.03,0,0,.4);dcPut(fb,G.sph,'#3f9a5a',.06,-.02,0,.05,.016,.028,0,0,-.4);
  const fbR=fb.slice(),fbY=fb.slice();dcPut(fbR,G.sph,'#e23d5a',.2,0,0,.06,.055,.055);dcPut(fbR,G.sph,'#ff7f9a',.235,0,0,.03,.04,.04);dcPut(fbY,G.sph,'#ffd23f',.2,0,0,.06,.055,.055);dcPut(fbY,G.sph,'#ff9f2a',.235,0,0,.03,.04,.04);
  const gR=dcBake(fbR),gY=dcBake(fbY);W.flw=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(i%3===1?gY:gR,G.lit);m.visible=false;m.frustumCulled=false;S.add(m);
    const x1=(i%2?1:-1)*(.65+(i>>1)*.42),z1=.85+((i*7)%3)*.2;W.flw.push({m,x0:x1*1.8+(r()-.5),z0:DCROWZ(1+(i%4))+.4,y0:.2,x1,z1,ry:r()*6.28,sp:(r()-.5)*14,d:.15*i});}}

/* ---------- music: original tunes plus public-domain Tchaikovsky, gently, on our own bus ---------- */
function dcBus(){if(!AC)return null;if(!DC.bus){DC.bus=AC.createGain();DC.bus.gain.value=.85;DC.bus.connect(master);DC.duck=-1;}return DC.bus;}
function dcHz(n){const sem={C:0,D:2,E:4,F:5,G:7,A:9,B:11},sh=n[1]==='#'?1:n[1]==='b'?-1:0,oc=+n[n.length-1];return 440*Math.pow(2,(12*(oc+1)+sem[n[0]]+sh-69)/12);}
/* "NOTE:beats" (R = rest) -> [[beat, Hz, beats], ...] */
function dcSeq(s){const o=[];let b=0;s.trim().split(/\s+/).forEach(q=>{const p=q.split(':'),d=+p[1];if(p[0]!=='R')o.push([b,dcHz(p[0]),d]);b+=d;});o.len=Math.round(b*1000)/1000;return o;}
function dcDrum(pat,inst,len){const o=[];for(let i=0;i<pat.length;i++)if(pat[i]!=='.')o.push([i*len/pat.length,inst,pat[i]==='X'?1:.6]);o.len=len;return o;}
const DCMUS={};
function dcMusBuild(){if(DCMUS.cb)return;
  /* class piano (our own): C F G C Am F G C */
  DCMUS.cb=[{i:'pno',v:.07,s:dcSeq('E5:1 G5:1 E5:1 C5:1 F5:1 A5:1 F5:2 D5:1 G5:1 F5:1 D5:1 E5:2 C5:2 C5:1 E5:1 A5:1 G5:1 F5:1 E5:1 D5:1 C5:1 B4:1 D5:1 G5:1 F5:1 E5:2 C5:2')},
    {i:'pno',v:.045,s:dcSeq('C3:1 G3:1 E4:1 G3:1 F3:1 C4:1 A4:1 C4:1 G2:1 D3:1 B3:1 D3:1 C3:1 G3:1 E4:1 G3:1 A2:1 E3:1 C4:1 E3:1 F3:1 C4:1 A4:1 C4:1 G2:1 D3:1 F4:1 D3:1 C3:1 G3:1 C4:2')}];
  /* the Nutcracker March and the Trepak (Tchaikovsky, public domain), and the Sugar Plum Fairy for picking a dance */
  DCMUS.sb=[{i:'pno',v:.08,s:dcSeq('G4:1 G4:.333 G4:.333 G4:.334 A4:1 A4:1 B4:1 G4:1 A4:1 R:1 G4:1 G4:.333 G4:.333 G4:.334 A4:1 A4:1 B4:1 G4:1 D5:1 R:1 E5:.5 D5:.5 C5:.5 B4:.5 A4:.5 B4:.5 C5:.5 A4:.5 B4:1 D5:1 G4:1 R:1')},
    {i:'bass',v:.07,s:dcSeq('G2:1 D3:1 G2:1 D3:1 G2:1 D3:1 D3:1 R:1 G2:1 D3:1 G2:1 D3:1 G2:1 D3:1 G3:1 R:1 C3:1 G3:1 D3:1 A3:1 G2:1 D3:1 G2:1 R:1')},{i:'snare',v:.03,s:dcDrum('x.x.x.x.',0,8)}];
  DCMUS.fb=[{i:'pno',v:.075,s:dcSeq('G5:.5 F#5:.25 E5:.25 D5:.5 D5:.5 G5:.5 F#5:.25 E5:.25 D5:.5 D5:.5 E5:.25 F#5:.25 G5:.25 A5:.25 B5:.5 G5:.5 A5:.5 F#5:.5 G5:1')},
    {i:'bass',v:.07,s:dcSeq('G2:.5 D3:.5 G2:.5 D3:.5 G2:.5 D3:.5 G2:.5 D3:.5 C3:.5 G3:.5 G2:.5 D3:.5 D3:.5 D3:.5 G2:1')}];
  DCMUS.bb=[{i:'bell',v:.07,s:dcSeq('R:4 G5:1 E5:1 G5:1 F#5:1 D#5:2 E5:2 D5:.5 D5:.5 D5:1 C#5:.5 C#5:.5 C#5:1 C5:.5 C5:.5 C5:1 B4:1 E5:1 C5:1 E5:1 B4:2 R:2')},{i:'bass',v:.04,s:dcSeq('E3:2 B3:2 E3:2 B3:2 E3:2 B3:2 E3:2 B3:2 E3:2 A#3:2 E3:2 A3:2 E3:2 B3:2')}];
  /* rock (our own): drums, bass riff, power chords, a little lead */
  const bass=dcSeq('E2:.5 E2:.5 E3:.5 E2:.5 E2:.5 E2:.5 G2:.5 A2:.5 E2:.5 E2:.5 E3:.5 E2:.5 E2:.5 E2:.5 B2:.5 A2:.5 A2:.5 A2:.5 A3:.5 A2:.5 A2:.5 A2:.5 G2:.5 A2:.5 C3:.5 C3:.5 B2:.5 B2:.5 A2:.5 G2:.5 E2:1'),
    kick=dcDrum('X.....x.X.......',0,4),snr=dcDrum('....X.......X...',0,4),hat=dcDrum('x.x.x.x.x.x.x.x.',0,4),
    chord=dcSeq('E3:1.5 E3:.5 R:2 E3:1.5 E3:.5 R:2 A3:1.5 A3:.5 R:2 C4:1 B3:1 R:2'),lead=dcSeq('E4:.5 G4:.5 A4:1 G4:.5 E4:.5 D4:1 E4:.5 G4:.5 A4:.5 B4:.5 A4:2 R:4 A4:.5 B4:.5 C5:1 B4:.5 A4:.5 G4:1 E4:2 R:2');
  DCMUS.cr=[{i:'kick',v:.14,s:kick},{i:'hat',v:.025,s:hat},{i:'bass',v:.075,s:bass}];
  DCMUS.sr=[{i:'kick',v:.16,s:kick},{i:'snare',v:.07,s:snr},{i:'hat',v:.03,s:hat},{i:'bass',v:.08,s:bass},{i:'pow',v:.028,s:chord},{i:'lead',v:.035,s:lead}];
  DCMUS.fr=[{i:'kick',v:.16,s:kick},{i:'snare',v:.07,s:snr},{i:'hat',v:.03,s:hat},{i:'bass',v:.08,s:bass},{i:'pow',v:.028,s:chord}];
  DCMUS.br=[{i:'hat',v:.02,s:hat},{i:'bass',v:.06,s:bass}];}
function dcInst(i,f,t,d,v){const A_=AC,B=dcBus();if(!B)return;
  if(i==='kick'){const o=A_.createOscillator(),g=A_.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+.22);o.connect(g);g.connect(B);o.start(t);o.stop(t+.25);return;}
  if(i==='snare'||i==='hat'||i==='clap'){if(!noiseBuf)return;const n=A_.createBufferSource(),fl=A_.createBiquadFilter(),g=A_.createGain(),L=i==='hat'?.045:i==='clap'?.08:.13;n.buffer=noiseBuf;fl.type=i==='hat'?'highpass':'bandpass';fl.frequency.value=i==='hat'?7000:i==='clap'?1500+Math.random()*1200:1900;fl.Q.value=.8;
    g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+L);n.connect(fl);fl.connect(g);g.connect(B);n.start(t,Math.random()*1.5);n.stop(t+L+.02);return;}
  const o=A_.createOscillator(),g=A_.createGain();o.type=i==='bass'?'sine':i==='pow'?'sawtooth':i==='lead'?'square':'triangle';o.frequency.value=f;let out=g;
  if(i==='pow'||i==='lead'){const fl=A_.createBiquadFilter();fl.type='lowpass';fl.frequency.value=i==='pow'?1100:1800;g.connect(fl);out=fl;}
  const bell=i==='pno'||i==='bell',L=bell?Math.max(.45,d*1.6):d*.92;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(bell?.008:.025));if(bell)g.gain.exponentialRampToValueAtTime(.0008,t+L);else{g.gain.setValueAtTime(v,t+L*.7);g.gain.exponentialRampToValueAtTime(.0008,t+L);}
  o.connect(g);out.connect(B);o.start(t);o.stop(t+L+.05);
  if(i==='pow'){const o2=A_.createOscillator();o2.type='sawtooth';o2.frequency.value=f*1.4983;o2.connect(g);o2.start(t);o2.stop(t+L+.05);}
  if(bell){const o3=A_.createOscillator(),g3=A_.createGain();o3.frequency.value=f*(i==='bell'?3:2);g3.gain.setValueAtTime(v*.25,t);g3.gain.exponentialRampToValueAtTime(.0005,t+.3);o3.connect(g3);g3.connect(B);o3.start(t);o3.stop(t+.35);}}
/* start a piece on the next beat (or stop: null). Tracks loop on their own lengths. */
function dcMus(k){dcMusBuild();if(!k){DC.mus=null;DC.trk.length=0;return;}const nm=k+(DC.set==='rock'?'r':'b');if(DC.mus===nm)return;DC.mus=nm;const b0=Math.ceil(DC.bt+.05);DC.trk.length=0;DCMUS[nm].forEach(q=>DC.trk.push({q,base:b0,i:0}));}
function dcMusic(){const quiet=(window.__warp||1)>2||!AC||!DC.trk.length;const B=dcBus();if(B){const dk=DC.t<DC.sayEnd?.55:1;if(dk!==DC.duck){DC.duck=dk;try{B.gain.setTargetAtTime(.85*dk,AC.currentTime,.15);}catch(e){}}}
  const spb=60/DC.bpm,ahead=DC.bt+.14/spb;
  for(let k=0;k<DC.trk.length;k++){const T=DC.trk[k],s=T.q.s;let g=0;while(g++<16){const e=s[T.i],bb=T.base+e[0];if(bb>ahead)break;if(!quiet&&bb>=DC.bt-.06){const tt=AC.currentTime+Math.max(0,(bb-DC.bt)*spb);T.q.i==='kick'||T.q.i==='snare'||T.q.i==='hat'?dcInst(T.q.i,0,tt,0,T.q.v*e[2]):dcInst(T.q.i,e[1],tt,e[2]*spb,T.q.v);}
      if(++T.i>=s.length){T.i=0;T.base+=s.len;}}}}
function dcTick(hi){if((window.__warp||1)>2||!AC)return;const B=dcBus();if(!B)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.frequency.value=hi?1760:1320;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0008,t+.07);o.connect(g);g.connect(B);o.start(t);o.stop(t+.09);}
function dcApplause(n,v){if((window.__warp||1)>2||!AC)return;const t=AC.currentTime;for(let i=0;i<n;i++)dcInst('clap',0,t+i*.045+Math.random()*.04,0,v*(.5+Math.random()*.5));}
function dcChime(){if((window.__warp||1)>2||!AC)return;const t=AC.currentTime;[1047,1319,1568].forEach((f,i)=>dcInst('bell',f,t+i*.08,.3,.05));}

/* ---------- speech and captions ---------- */
function dcEst(s){return .7+s.split(/\s+/).length*.37;}
function dcSay(k){const s=DCSAY[k]||k;try{say(s);}catch(e){}DC.sayEnd=DC.t+dcEst(s);return dcEst(s);}
function dcCap(e,w){const b=$('dccap');if(!b)return;b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;}
function dcCapOff(){const b=$('dccap');if(b)b.style.opacity=0;}

/* ---------- HUD (made here) ---------- */
function dcHud(){if($('dcHud'))return;const st=document.createElement('style');st.textContent=
  '#dcHud{position:fixed;inset:0;pointer-events:none;z-index:4}'+
  '#dccap{position:fixed;left:50%;top:12px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:5px 20px 5px 12px;border-radius:24px;background:rgba(255,255,255,.88);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 18px rgba(0,0,0,.4);transition:opacity .4s;opacity:0;max-width:calc(100% - 330px);width:max-content;box-sizing:border-box}'+
  '#dccap span{font-size:32px;line-height:1}#dccap b{font-size:clamp(18px,3.2vw,27px);font-weight:800;color:#1d2440;line-height:1.08}'+
  '#dcbeat{position:fixed;left:50%;bottom:102px;transform:translateX(-50%);display:flex;gap:6px;transition:opacity .3s}#dcbeat i{width:26px;height:26px;border-radius:50%;background:rgba(20,16,44,.55);color:#fff8;font:800 15px/26px inherit;font-style:normal;text-align:center;transition:transform .12s,background .12s}'+
  '#dcbeat i.on{background:#ffd23f;color:#1d2440;transform:scale(1.3)}#dcbeat i.in{background:#ff8fc0;color:#fff}'+
  '#dcbtns{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);display:flex;gap:8px;justify-content:center;flex-wrap:wrap;width:max-content;max-width:calc(100% - 16px)}'+
  '.dcb{pointer-events:auto;width:88px;height:86px;border:0;border-radius:22px;background:#fff;box-shadow:0 5px 0 #c9d3f2,0 8px 16px #0005;font:inherit;font-weight:800;font-size:14px;color:#1b2a5c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+
  '.dcb span{font-size:38px;line-height:1.05}.dcb.glow{background:linear-gradient(#fff6c8,#ffd23f);animation:dcGlow 1s ease-in-out infinite}.dcb.tap{animation:dcTapA .3s ease-out}'+
  '@keyframes dcGlow{50%{transform:scale(1.1);box-shadow:0 5px 0 #d9a514,0 0 26px 10px #ffe95a}}@keyframes dcTapA{40%{transform:scale(.86)}}'+
  '#dcslots{position:fixed;left:50%;bottom:102px;transform:translateX(-50%);display:flex;gap:8px;align-items:center}#dcslots button{pointer-events:auto;position:relative;width:58px;height:58px;border-radius:16px;border:3px dashed #fff9;background:rgba(20,16,44,.55);font-size:32px;padding:0;color:#fff;touch-action:manipulation}'+
  '#dcslots button.f{border:3px solid #ffd23f;background:#fff}#dcslots button.cur{transform:scale(1.25);box-shadow:0 0 22px 8px #ffe95a}#dcslots button i{position:absolute;left:-7px;top:-9px;width:22px;height:22px;border-radius:50%;background:#ff4fa0;color:#fff;font:800 13px/22px inherit;font-style:normal}'+
  '#dcskip{top:76px;right:10px;width:46px;height:46px;font-size:20px;opacity:.75;pointer-events:auto;border:0;padding:0}'+
  '#dcinv{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:35;width:min(86vw,560px);padding:18px 22px;border:5px solid #fff;border-radius:30px;background:radial-gradient(circle at 30% 20%,#fff6c8,#ffd23f 60%,#ffb02e);font:inherit;font-weight:800;font-size:clamp(21px,4vw,30px);color:#1d2440;line-height:1.15;display:flex;align-items:center;gap:14px;text-align:left;box-shadow:0 0 0 10px #ffd23f66,0 12px 40px #000a;animation:dcInvA 1.2s ease-in-out infinite;touch-action:manipulation}'+
  '#dcinv span{font-size:64px;line-height:1}#dcinv i{position:absolute;left:0;bottom:0;height:7px;border-radius:0 0 0 24px;background:#ff4fa0;width:100%}@keyframes dcInvA{50%{transform:translate(-50%,-50%) scale(1.05);box-shadow:0 0 0 18px #ffd23f55,0 0 50px 18px #ffe95a}}'+
  '#dcdoor{position:fixed;z-index:12;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;border:4px solid #fff;background:radial-gradient(#fff3b0,#ff8fc0);font-size:50px;padding:0;box-shadow:0 0 0 10px #ff8fc066,0 10px 30px #0008;animation:tick 1s ease-in-out infinite;touch-action:manipulation}'+
  '#dcslots.low{bottom:12px}#dcbtns.hide,#dcslots.hide,#dcbeat.hide,#dcinv.hide,#dcdoor.hide{display:none}'+
  '@media (orientation:portrait){#dccap{top:78px;max-width:calc(100% - 24px)}#dcbtns{max-width:300px}#dcbeat{bottom:196px}#dcslots{bottom:196px}#dcslots.low{bottom:14px}#dcskip{top:140px}}'+
  '@media (orientation:landscape) and (max-height:430px){#dccap{max-width:calc(100% - 300px)}#dccap span{font-size:26px}#dccap b{font-size:20px}.dcb{width:82px;height:78px;font-size:13px}.dcb span{font-size:33px}#dcbeat{bottom:94px}#dcslots{bottom:auto;top:8px}#dcslots.low{top:auto;bottom:10px}#dcbeat i{width:22px;height:22px;font-size:13px;line-height:22px}#dcslots button{width:50px;height:50px;font-size:27px}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='dcHud';h.className='hide';
  h.innerHTML='<div id="dccap"></div><div id="dcbeat" class="hide">'+[1,2,3,4,5,6,7,8].map(i=>'<i>'+i+'</i>').join('')+'</div><div id="dcslots" class="hide"></div><div id="dcbtns" class="hide"></div><button class="rb" id="dcskip" aria-label="Skip to the next part">⏭</button>';document.body.appendChild(h);
  $('dcbtns').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audioInit();b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');dcTapKey(b.dataset.k);});
  $('dcslots').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audioInit();dcTapKey('u'+b.dataset.i);});
  $('dcskip').onclick=()=>{audioInit();dcSkip();};}
function dcBtns(keys,glow){const k=keys.join(',')+'|'+(glow||'');if(k===DC.btnK)return;DC.btnK=k;const e=$('dcbtns');e.classList.toggle('hide',!keys.length);
  e.innerHTML=keys.map(q=>{const m=DCMOVE[q],d=m?[m.e,m.w]:DCKEY[q];return '<button class="dcb'+(q===glow?' glow':'')+'" data-k="'+q+'" aria-label="'+d[1]+'"><span>'+d[0]+'</span>'+d[1]+'</button>';}).join('');}
function dcSlots(on,cur){const e=$('dcslots');e.classList.toggle('hide',!on);if(!on)return;e.classList.toggle('low',DC.pi>=6);const k=DC.pick.join(',')+'|'+cur;if(k===DC.slK)return;DC.slK=k;
  e.innerHTML=[0,1,2,3].map(i=>{const m=DCMOVE[DC.pick[i]];return '<button data-i="'+i+'" class="'+(m?'f':'')+(i===cur?' cur':'')+'" aria-label="Step '+(i+1)+'"><i>'+(i+1)+'</i>'+(m?m.e:'')+'</button>';}).join('');}
/* the counting dots: 1-8 while dancing, 5 6 7 8 for the count-in */
function dcCount(mode,b0,sway){DC.cnt=mode?{m:mode,b0}:null;DC.sway=!!(mode==='go'&&sway);}
function dcHudUp(){const c=DC.cnt;let k=0;if(c){const n=Math.floor(DC.bt-c.b0);if(c.m==='in'){if(n>=0&&n<4)k=104+n;}else if(n>=0)k=200+n%8;}
  if(k!==DC.cntK){DC.cntK=k;const e=$('dcbeat'),ch=e.children,ty=k>=200?2:k>=100?1:0,idx=k%100;e.classList.toggle('hide',!c);for(let i=0;i<8;i++){ch[i].classList.toggle('on',ty===2&&i===idx);ch[i].classList.toggle('in',ty===1&&i===idx);}if(ty===1)dcTick(true);
    /* sway: show which way, left or right (the child's own left and right, as in a mirror) */
    if(ty===2&&DC.sway){const l=(idx%4)<2;dcCap(l?'⬅️':'➡️',l?'To the left':'To the right');}}}

/* ---------- the director: each part of the class is a little script (a generator) that waits for time, beats or taps ---------- */
const dcW=s=>({k:'t',s}),dcWB=b=>({k:'b',b}),dcWT=(keys,s)=>({k:'tap',keys,s});
function* dcTalk(k,e,w){if(e)dcCap(e,w);const d=dcSay(k);yield dcW(d);}
function dcWaitInit(w){if(!w)return {k:'t',until:DC.t};if(w.k==='t')w.until=DC.t+w.s;if(w.k==='b')w.until=DC.t+(w.b-DC.bt)*60/Math.max(40,DC.bpm)+2;if(w.k==='tap'){w.until=DC.t+(w.s||1e9);DC.tapK=null;}return w;}
function dcWaitDone(w){if(w.k==='t')return DC.t>=w.until;if(w.k==='b')return DC.bt>=w.b||DC.t>=w.until;
  if(w.k==='tap'){if(DC.tapK&&w.keys.indexOf(DC.tapK)>=0){DC.wv=DC.tapK;DC.tapK=null;return true;}DC.tapK=null;if(DC.t>=w.until){DC.wv=null;return true;}return false;}return true;}
function dcRun(){let g=0;while(DC.gen&&g++<12){if(DC.w&&!dcWaitDone(DC.w))return;const v=DC.wv;DC.wv=undefined;let r;try{r=DC.gen.next(v);}catch(e){console.error(e);r={done:true};}if(r.done){dcPhase(DC.pi+1);continue;}DC.w=dcWaitInit(r.value);}}
function dcTapKey(k){if(!DC.on)return;DC.tapK=k;}
const DCPH=[dcPhIntro,dcPhWarm,dcPhLearn,dcPhFollow,dcPhFreeze,dcPhBuild,dcPhShow,dcPhBravo];
function dcPhase(i){if(i>=DCPH.length){DC.gen=null;return;}DC.pi=i;DC.w=null;DC.wv=undefined;DC.tapK=null;dcBtns([]);dcCount(null);if(i<5||i>6)dcSlots(false);const F=DC.F;[F.T,F.K,F.H].forEach(dcThaw);DC.gen=DCPH[i]();}
function dcSkip(){if(!DC.on)return;if(DC.pi>=7){setMode('menu');return;}try{speechSynthesis.cancel();}catch(e){}if(typeof camDip==='function')camDip();DC.snapNext=true;DC.camSnap=true;dcCapOff();
  const F=DC.F;[F.T,F.K,F.H].forEach(f=>{f.frozen=false;dcDo(f,'idle');});dcPhase(DC.pi+1);}
function dcAll(mv,b0,who){const F=DC.F;(who||'TKH').split('').forEach(c=>dcDo(F[c],mv,b0));}
function dcGlowSpk(){DC.spk=DC.t;}

function* dcPhIntro(){const F=DC.F,S=DC.set;dcLayout('class',true);dcPlace(F.K,6.2,0,-Math.PI/2);dcWalk(F.K,[[6.2,0],[DCLAY.class.K[0],0]],1.1,0);dcAll('idle');dcMus('c');
  yield dcW(.8);dcDo(F.T,'hello');dcDo(F.H,'hello');
  yield* dcTalk(S==='rock'?'hello_r':'hello_b','👋',S==='rock'?'Hello, rock star!':'Hello, dancer!');
  dcDo(F.K,'hello');yield dcW(1.6);dcAll('idle');yield dcW(.4);}
function* dcPhWarm(){const F=DC.F;dcLayout('class',DC.snapNext);DC.snapNext=false;DC.bpm=96;dcMus('c');dcAll('idle');
  yield* dcTalk('warm','🤸','Warm up!');
  const seq=['up','down','up','down'],ask=['up1','down1','up2','down2'];
  for(let i=0;i<4;i++){const k=seq[i];dcDo(F.T,k);dcDo(F.H,k);dcDo(F.K,'watch');dcCap(DCKEY[k][0],k==='up'?'Reach up high!':'Touch the floor!');dcBtns(['up','down'],k);dcSay(ask[i]);
    const r=yield dcWT(['up','down'],10);
    if(r===k){dcDo(F.K,k);dcChime();dcGlowSpk();yield dcW(2.4);}
    else{dcSay(r?'almost_'+k:'tog');dcBtns(['up','down'],k);yield dcW(.9);dcDo(F.K,k);yield dcW(2.4);}
    dcAll('idle');yield dcW(.5);}
  dcBtns([]);yield* dcTalk('updown','🙌','Up and down!');
  /* fast and slow: march to the music */
  const sp=[['slow',66,'slow1'],['fast',138,'fast1'],['slow',66,'slow2']];dcBtns(['slow','fast']);
  for(let i=0;i<3;i++){const q=sp[i];DC.bpm=q[1];const b0=dcNextBeat();dcDo(F.T,'march',b0);dcDo(F.H,'march',b0);dcDo(F.K,'watch');dcCap(DCKEY[q[0]][0],q[0]==='slow'?'March slow, like a turtle':'March fast, like a bunny!');dcBtns(['slow','fast'],q[0]);dcSay(q[2]);
    const r=yield dcWT(['slow','fast'],11);
    if(r===q[0]){dcDo(F.K,'march',dcNextBeat());dcChime();dcGlowSpk();}else{dcSay(r?'almost_'+q[0]:'tog');yield dcW(.8);dcDo(F.K,'march',dcNextBeat());}
    yield dcWB(DC.bt+(q[0]==='slow'?6:10));dcAll('idle');yield dcW(.4);}
  DC.bpm=96;dcBtns([]);yield* dcTalk('march_ok','⭐','Fast and slow!');}
function* dcLearnOne(m){const F=DC.F,M=DCMOVE[m];
  let b0=dcNextBeat();dcDo(F.T,m,b0);dcDo(F.H,m,b0);dcDo(F.K,'watch');dcCap(M.e,M.w);const d=dcSay(m+'_s');dcCount('go',b0,m==='sway');
  yield dcWB(b0+Math.max(8,Math.ceil(d*DC.bpm/60/4)*4));
  dcDo(F.T,'you');dcDo(F.H,'idle');dcCount(null);dcBtns([m],m);dcCap('👉','Your turn! Tap '+M.w);dcSay('turn');
  let r=yield dcWT([m],9);if(!r){dcSay('remind');r=yield dcWT([m],7);}if(!r)dcSay('tog');
  /* count in: 5, 6, 7, 8 ... and dance together */
  b0=dcNextBeat();if(r)dcSay('count');dcCap('🎵',r?'5, 6, 7, 8!':'Together!');dcDo(F.T,'ready',b0);dcDo(F.H,'ready',b0);dcDo(F.K,'ready',b0);dcCount('in',b0);
  yield dcWB(b0+4);dcAll(m,b0+4);dcCap(M.e,M.w+'!');dcCount('go',b0+4,m==='sway');
  yield dcWB(b0+12);dcCount(null);dcDo(F.K,'yay');dcDo(F.T,'clapw');dcDo(F.H,'idle');dcChime();dcGlowSpk();dcBtns([]);
  yield* dcTalk(m+'_g','🌟',M.good);dcAll('idle');DC.learned.push(m);}
function* dcPhLearn(){dcLayout('class',DC.snapNext);DC.snapNext=false;DC.bpm=100;dcMus('c');dcAll('idle');DC.learned=[];
  yield* dcTalk('learn','💃','Let us learn some moves!');
  const L=DCSETS[DC.set];for(let i=0;i<L.length;i++)yield* dcLearnOne(L[i]);}
function* dcPhFollow(){const F=DC.F;dcLayout('class',DC.snapNext);DC.snapNext=false;DC.bpm=100;dcMus('c');dcAll('idle');
  const L=DC.learned.length>=3?DC.learned.slice():DCSETS[DC.set].slice();DC.learned=L;
  yield* dcTalk('fol','👀','Follow the teacher!');
  let last='';const r0=dcRng(7+DC.id*13);
  for(let n=0;n<4;n++){let m;do{m=L[(r0()*L.length)|0];}while(m===last);last=m;const M=DCMOVE[m];
    let b0=dcNextBeat();dcDo(F.T,m,b0);dcDo(F.H,m,b0);dcDo(F.K,'watch');dcBtns(L);dcCap('👀','What move is this?');dcSay(n?'ask2':'ask1');dcCount('go',b0);
    const r=yield dcWT(L,13);
    if(r===m){dcSay(m+'_y');dcCap(M.e,'Yes! '+M.w+'!');dcDo(F.K,m,F.T.mb);dcChime();dcGlowSpk();dcBtns(L,m);yield dcWB(dcNextBeat()+7);}
    else{dcSay(r?'almost':'tog');dcCap('👀',r?'Almost! Watch me.':'Together!');dcBtns(L,m);if(r)yield dcWB(dcNextBeat()+4);dcSay('tog');dcDo(F.K,m,F.T.mb);dcCap(M.e,M.w+'!');yield dcWB(dcNextBeat()+7);}
    dcCount(null);dcAll('idle');dcBtns(L);yield dcW(.6);}
  dcBtns([]);yield* dcTalk('fol_ok','🌟','Great copying!');}
function* dcPhFreeze(){const F=DC.F,all=[F.T,F.K,F.H];dcLayout('class',DC.snapNext);DC.snapNext=false;dcAll('idle');DC.bpm=100;dcMus('c');
  yield* dcTalk('fz','🧊','Freeze dance!');DC.bpm=DC.set==='rock'?126:120;dcBtns(['freeze']);
  const lens=[6.5,5,7.5];
  for(let n=0;n<3;n++){dcMus('f');const b0=dcNextBeat();dcAll('free',b0);dcCap('💃','Dance, dance!');dcSay(n?'fz_again':'fz_go');const stop=DC.t+lens[n];
    while(DC.t<stop){const r=yield dcWT(['freeze'],stop-DC.t);if(r){dcSay('fz_early');dcCap('🎵','Keep dancing!');}}
    dcMus(null);F.T.frozen=F.H.frozen=true;dcSay('fz_stop');dcCap('🧊','Freeze!');dcBtns(['freeze'],'freeze');
    const r=yield dcWT(['freeze'],4.5);F.K.frozen=true;dcBtns(['freeze']);if(r){dcSay('fz_good');dcChime();dcGlowSpk();dcCap('🗿','A statue!');}else{dcSay('fz_auto');dcCap('🗿','Freeze like a statue!');}
    yield dcW(2.6);all.forEach(dcThaw);}
  dcBtns([]);DC.bpm=100;dcMus('c');dcAll('idle');yield* dcTalk('fz_ok','👂','Great listening!');}
function* dcPhBuild(){const F=DC.F;dcLayout('class',DC.snapNext);DC.snapNext=false;dcAll('idle');DC.bpm=96;dcMus('b');
  const L=DC.learned.length>=3?DC.learned:DCSETS[DC.set];DC.pick=[];DC.slK='';dcSlots(true,-1);dcBtns(L);
  dcCapOff();yield* dcTalk('bd');let hint=0;
  while(DC.pick.length<4){const r=yield dcWT(L.concat(['u0','u1','u2','u3']),hint?14:12);
    if(r&&r[0]==='u'){const i=+r[1];if(i<DC.pick.length){DC.pick.length=i;dcSlots(true,-1);}continue;}
    if(r){const i=DC.pick.length;DC.pick.push(r);dcSlots(true,-1);const M=DCMOVE[r];dcSay('o'+i+'_'+r);dcDo(F.K,r,dcNextBeat());dcDo(F.T,'look');if(i===3)yield dcW(1.6);continue;}
    if(!hint){hint=1;dcSay('bd_hint');continue;}
    dcSay('bd_help');yield dcW(1.8);const r0=dcRng(3+DC.id);while(DC.pick.length<4){const i=DC.pick.length,m=L[(r0()*L.length)|0];DC.pick.push(m);dcSlots(true,-1);dcSay('o'+i+'_'+m);yield dcW(1.9);}}
  dcBtns([]);dcAll('idle');yield* dcTalk('bd_ok');}
function* dcPhShow(){const F=DC.F;dcBtns([]);if(DC.pick.length<4){const L=DCSETS[DC.set];for(let i=DC.pick.length;i<4;i++)DC.pick.push(L[(i*2+1)%L.length]);}
  dcSlots(true,-1);dcMus(null);DC.lay='show';DC.light='show';DC.shot='wide';
  if(DC.snapNext){dcLayout('show',true);DC.snapNext=false;}else dcLayout('show',false);dcAll('idle');
  dcCap('🌟','You are the star!');dcSay('sh');dcApplause(26,.07);yield dcW(Math.max(4.2,dcEst(DCSAY.sh)));
  DC.bpm=DC.set==='rock'?112:104;dcMus('s');const b0=dcNextBeat()+1;
  DC.shot='close';dcDo(F.K,'ready',b0);dcCount('in',b0);dcSay('count');dcCap('🎵','5, 6, 7, 8!');dcDo(F.T,'clapw',b0);dcDo(F.H,'clapw',b0);yield dcWB(b0+4);
  for(let i=0;i<4;i++){const m=DC.pick[i],M=DCMOVE[m],bs=b0+4+i*8;dcDo(F.K,m,bs);dcSlots(true,i);dcCap(M.e,DCORD[i]+': '+M.w);dcCount('go',bs,false);dcSay('o'+i+'_'+m);yield dcWB(bs+8);}
  dcCount(null);}
function* dcPhBravo(){const F=DC.F,id=DC.id;dcBtns([]);dcCount(null);DC.lay='show';DC.light='bravo';if(DC.snapNext){dcLayout('show',true);DC.snapNext=false;if(DC.pick.length===4)dcSlots(true,-1);}
  dcMus(null);dcDo(F.K,'bow');dcDo(F.T,DC.set==='rock'?'bow':'curtsy');dcDo(F.H,DC.set==='rock'?'bow':'curtsy');dcCap('🙇','Take a bow!');dcSay('bow');
  if(AC&&(window.__warp||1)<=2){const t=AC.currentTime;[523,659,784,1047].forEach((f,i)=>dcInst(i<3?'pno':'bell',f,t+i*.12,1.2,.07));}
  DC.clapT=DC.t;DC.flT=DC.t+1.2;yield dcW(2.6);
  addStar(3);confetti();try{snd.fanfare();}catch(e){}dcGlowSpk();dcDo(F.K,'yay');dcDo(F.T,'clapw');dcDo(F.H,'clapw');dcCap('💐',DC.set==='rock'?'You rock!':'Bravo!');dcSay(DC.set==='rock'?'end_r':'end_b');
  setTimeout(()=>{if(DC.on&&DC.id===id&&mode==='dance')confetti();},2000);DC.homeT=setTimeout(()=>{if(DC.on&&DC.id===id&&mode==='dance')setMode('menu');},8000);
  yield dcW(30);}

/* ---------- the camera: class framing fits the dancers between the caption and the buttons; it always glides ---------- */
function dcCamTarget(P,Lk){const asp=innerWidth/innerHeight,tall=asp<1,th=Math.tan((tall?67.6:52)*Math.PI/360),H=innerHeight,ls=!tall&&H<=430;
  if(DC.lay==='class'&&DC.pi<6){const top=(tall?150:ls?60:72)/H,bot=1-(tall?270:ls?128:150)/H,nt=1-2*top,nb=1-2*bot,cx=-.05,needW=tall?3.5:4.3,Y=1.9,ph=.11,c=Math.cos(ph),s=Math.sin(ph);
    /* floor (y=0) on the lower line and head height (Y) on the upper line, camera tipped down by ph: two linear equations in height h and distance d */
    const a1=nb*th*s+c,b1=nb*th*c-s,a2=nt*th*s+c,b2=nt*th*c-s,r2=Y*c+nt*th*Y*s,det=a1*b2-a2*b1;let d=a1*r2/det,h=-b1*d/a1;
    const dw=needW/(2*th*asp)+.4;if(d<dw){d=dw;h=-b1*d/a1;}P.set(cx,h,d);Lk.set(cx,h-s*10,d-c*10);return;}
  if(DC.pi===7){const d=tall?8:Math.max(4.2,6.4/(2*th*asp));P.set(0,1.2+d*.05,.35+d);Lk.set(0,tall?.75:.5,.0);return;}
  if(DC.shot==='close'){const d=tall?6.4:Math.max(3.4,5.6/(2*th*asp));P.set(0,1.0+d*.04,.35+d);Lk.set(0,tall?.95:.42,-.2);return;}
  const d=tall?15:10.4;P.set(0,tall?3.0:2.15,d);Lk.set(0,tall?.85:.8,-.4);}
const dcCV=new V3(),dcLV=new V3();
function dcSpring(p,v,t,dt,w){/* exact step of a critically damped spring toward t */const e=Math.exp(-w*dt);dcV3.copy(p).sub(t);dcV2.copy(v).addScaledVector(dcV3,w).multiplyScalar(dt);v.addScaledVector(dcV2,-w).multiplyScalar(e);p.copy(t).addScaledVector(dcV3.add(dcV2),e);}
function dcCam(dt){dcCamTarget(dcTP,dcTL);if(DC.camSnap){DC.camSnap=false;dcCP.copy(dcTP);dcCL.copy(dcTL);dcCV.set(0,0,0);dcLV.set(0,0,0);}else if(dt>0){dcSpring(dcCP,dcCV,dcTP,dt,1.8);dcSpring(dcCL,dcLV,dcTL,dt,1.8);}
  cam.position.copy(dcCP);cam.position.x+=Math.sin(DC.t*.31)*.02;cam.position.y+=Math.sin(DC.t*.23)*.012;cam.up.set(0,1,0);cam.lookAt(dcCL);}

/* ---------- lights, spotlight, the audience, flowers, sparkles ---------- */
const DCLT={show:{amb:.14,key:.22,spot:2.6,foot:.25,back:.32},bravo:{amb:.36,key:.65,spot:1.6,foot:.5,back:.7},class:{amb:.5,key:.95,spot:0,foot:.5,back:1},rock:{amb:.42,key:.8,spot:0,foot:.5,back:1}};
function dcLights(dt){const W=DC.W,L=DC.light||'class',rock=DC.set==='rock',k=1-Math.exp(-dt/.6),c=W.lc;
  const T=DCLT[L==='show'||L==='bravo'?L:rock?'rock':'class'];c.amb+=(T.amb-c.amb)*k;c.key+=(T.key-c.key)*k;c.spot+=(T.spot-c.spot)*k;c.foot+=(T.foot-c.foot)*k;c.back+=(T.back-c.back)*k;W.amb.intensity=c.amb;W.key.intensity=c.key;W.spot.intensity=c.spot;W.foot.intensity=c.foot;
  if(rock){const h=(DC.bt*.0625)%1;W.key.color.setHSL(.75+.15*Math.sin(DC.bt*.4),.35,.62);W.amb.color.setHSL(.72,.4,.6);const sw=.5+.5*Math.cos(DC.bt*Math.PI);W.rA.color.setHSL(h,.9,.3+.3*sw);W.rB.color.setHSL((h+.5)%1,.9,.6-.3*sw);W.backR.color.setScalar(.35+.65*c.back*(.92+.08*dcBnc(DC.bt)));}
  else{W.key.color.setRGB(1,.96,.9);W.amb.color.setRGB(1,.94,.9);W.backB.color.setScalar(.25+.75*c.back);}
  const K=DC.F.K.g.position,sk=clamp(c.spot/2.2,0,1);W.spot.target.position.set(K.x,.5,K.z);W.cone.visible=W.pool.visible=sk>.02;
  if(sk>.02){dcV.set(K.x,.05,K.z);const d=dcV.distanceTo(W.spot.position);W.cone.position.copy(W.spot.position);W.cone.lookAt(dcV);W.cone.scale.set(d*.12,d*.12,d);W.coneM.opacity=.06*sk;W.pool.position.x=K.x;W.pool.position.z=K.z;W.poolM.opacity=.34*sk;}}
function dcCrowd(){const W=DC.W,A=W.aud,on=DC.pi>=6,ct=DC.t-DC.clapT,hot=ct>=0&&ct<6;W.hands.visible=on;if(!on)return;const a=W.hands.instanceMatrix.array,amp=hot?1:.35,t=DC.t;
  for(let i=0;i<A.length;i++){const p=A[i],d=.03+.06*(.5+.5*Math.sin(t*(11+(i%5))+p.ph))*amp,y=p.hy-.2+Math.sin(t*3+p.ph)*.01,o=i*32;a[o+12]=p.x-d;a[o+13]=y;a[o+14]=p.z-.2;a[o+28]=p.x+d;a[o+29]=y;a[o+30]=p.z-.2;}W.hands.instanceMatrix.needsUpdate=true;
  if(hot&&(window.__warp||1)<=2){DC.clapAcc=(DC.clapAcc||0)+1;if(DC.clapAcc%3===0)dcApplause(2,.05*(1-ct/6));}}
function dcFlowers(){const W=DC.W,on=DC.flT>0;for(let i=0;i<W.flw.length;i++){const f=W.flw[i],m=f.m,u=on?clamp((DC.t-DC.flT-f.d)/1.15,0,1):0;m.visible=on&&DC.t>DC.flT+f.d;if(!m.visible)continue;
    const e=u,x=dcL(f.x0,f.x1,e),z=dcL(f.z0,f.z1,e),y=dcL(f.y0,.062,e)+Math.sin(Math.PI*e)*2.2;m.position.set(x,y,z);const sp=(1-e)*f.sp;m.rotation.set(sp*.6*(1-e),f.ry+sp*(1-e),sp*(1-e));}}
function dcSparkle(){const W=DC.W,u=(DC.t-DC.spk)/1.4;W.spk.visible=u>=0&&u<1;if(!W.spk.visible)return;const K=DC.F.K.g.position,a=W.spk.geometry.attributes.position.array,b=W.spkB;
  for(let i=0;i<a.length/3;i++){const s=.6+u*.9;a[i*3]=K.x+b[i*3]*s;a[i*3+1]=b[i*3+1]+u*.5+Math.sin(u*9+i)*.05;a[i*3+2]=K.z+b[i*3+2]*s;}W.spk.geometry.attributes.position.needsUpdate=true;W.spkM.opacity=Math.sin(Math.PI*u)*.95;W.spkM.size=.13+.06*Math.sin(DC.t*20);}

/* ---------- every frame ---------- */
function dcUpd(dt){if(!DC.on||!DC.built)return;DC.t+=dt;DC.bt+=dt*DC.bpm/60;dcRun();const F=DC.F;
  dcFigUpd(F.T,dt);dcFigUpd(F.K,dt);dcFigUpd(F.H,dt);dcLights(dt);dcCrowd();dcFlowers();dcSparkle();dcCam(dt);dcHudUp();dcMusic();}
function dcScene(){if(!DC.built)dcBuild();return DC.W.scene;}

/* ---------- enter / leave ---------- */
function dcEnter(){dcBuild();dcHud();DC.on=true;DC.id++;DC.set=DCI.next||DC.set||'ballet';DCI.next='';dcInvHide();const W=DC.W;
  DC.t=0;DC.bt=0;DC.bpm=96;DC.sayEnd=0;DC.learned=[];DC.pick=[];DC.spk=-9;DC.flT=-1;DC.clapT=-99;DC.light='class';DC.lay='class';DC.camSnap=true;DC.snapNext=false;DC.btnK='?';DC.slK='';DC.cntK=-1;DC.sway=false;DC.cnt=null;clearTimeout(DC.homeT);DC.trk.length=0;DC.mus=null;
  const rock=DC.set==='rock';W.bset.visible=!rock;W.rset.visible=rock;W.kid.g.visible=true;W.tB.g.visible=!rock;W.tR.g.visible=rock;W.fairy.g.visible=!rock;W.rocky.g.visible=rock;
  DC.F={T:rock?W.tR:W.tB,K:W.kid,H:rock?W.rocky:W.fairy};[DC.F.T,DC.F.K,DC.F.H].forEach(f=>{f.mv='idle';f.mb=0;f.mt=-9;f.frozen=false;f.rt=null;f.snap=true;});
  W.flw.forEach(f=>f.m.visible=false);W.hands.visible=false;W.spk.visible=false;for(const q in W.lc)W.lc[q]={amb:.5,key:.95,spot:0,foot:.5,back:1}[q];
  $('dcHud').classList.remove('hide');dcCapOff();dcBtns([]);dcSlots(false);dcCount(null);const cb=$('camb');DC.camb=cb.classList.contains('hide');cb.classList.add('hide');
  cam.near=.2;cam.far=60;cam.up.set(0,1,0);cam.updateProjectionMatrix();if(AC&&DC.bus)DC.bus.gain.value=.85;
  dcPhase(0);dcUpd(0);if(!DC.comp||DC.comp!==DC.set){DC.comp=DC.set;try{renderer.compile(W.scene,cam);}catch(e){}}}
function dcLeave(){DC.on=false;DC.id++;DC.gen=null;DC.w=null;clearTimeout(DC.homeT);dcCapOff();const h=$('dcHud');if(h)h.classList.add('hide');const cb=$('camb');if(cb&&!DC.camb)cb.classList.remove('hide');
  DC.trk.length=0;DC.mus=null;if(DC.bus){try{DC.bus.gain.value=0;DC.bus.disconnect();}catch(e){}DC.bus=null;}cam.far=14000;cam.updateProjectionMatrix();}

/* ---------- the hidden ways in ----------
   1. When the Nutcracker (or the rock concert) finishes, instead of going straight home a glowing invite appears for ~10 s.
      main.js asks dcHold() before leaving the show for home, so the show waits while the invite is up.
   2. A secret door: on the snowy street outside the Grand Theatre, tap the big NUTCRACKER marquee. */
function dcInvShow(set,why){dcHud();if(!$('dcinv')){const b=document.createElement('button');b.id='dcinv';b.className='hide';b.innerHTML='<span>💃</span><b>Come up on the stage and learn to dance!</b><i></i>';document.body.appendChild(b);
    b.onclick=()=>{audioInit();DCI.next=DCI.set;DCI.letGo=true;dcInvHide();try{snd.ding();}catch(e){}setMode('dance');};}
  DCI.on=true;DCI.set=set;DCI.mode=mode;DCI.held=false;DCI.letGo=false;DCI.t0=performance.now();const b=$('dcinv');b.classList.remove('hide');const bar=b.querySelector('i');bar.style.transition='none';bar.style.width='100%';void bar.offsetWidth;bar.style.transition='width 10s linear';bar.style.width='0%';
  try{say(DCSAY[why==='door'?'door':set==='rock'?'inv_r':'inv_b']);}catch(e){}try{snd.chime();}catch(e){}
  clearTimeout(DCI.tm);const md=mode;DCI.tm=setTimeout(()=>{if(!DCI.on)return;const held=DCI.held;dcInvHide();DCI.letGo=true;if(held&&mode===md)setMode('menu');},10000);}
function dcInvHide(){DCI.on=false;clearTimeout(DCI.tm);const b=$('dcinv');if(b)b.classList.add('hide');}
/* main.js: a show that has finished wants to go home. Hold it while the invite is up (unless a grown-up pressed home, or the play timer ran out). */
function dcHold(m){try{if(DCI.on&&m==='menu'&&mode===DCI.mode&&(mode==='theatre'||mode==='concert')&&!DCI.letGo&&!(typeof TM!=='undefined'&&TM.done)){DCI.held=true;return true;}
  if(DCI.on&&m!==mode)dcInvHide();}catch(e){}return false;}
function dcWatch(){try{
  if(mode==='theatre'&&typeof NUT!=='undefined'&&NUT.on&&NUT.fin&&DCI.fid!==NUT.id){DCI.fid=NUT.id;const id=NUT.id;setTimeout(()=>{if(mode==='theatre'&&NUT.on&&NUT.id===id)dcInvShow('ballet','fin');},3300);}
  if(mode==='concert'&&typeof RK!=='undefined'&&RK.on&&RK.fin&&DCI.rid!==RK.id){DCI.rid=RK.id;const id=RK.id;setTimeout(()=>{if(mode==='concert'&&RK.on&&RK.id===id)dcInvShow('rock','fin');},3600);}
  if(DCI.on&&mode!==DCI.mode&&mode!=='dance')dcInvHide();
  const d=$('dcdoor');if(d&&!d.classList.contains('hide')&&(mode!=='theatre'||performance.now()-DCI.door>6000))d.classList.add('hide');}catch(e){}}
/* the secret door: the marquee on the street outside the Grand Theatre (read from the show, never changed) */
function dcDoorTap(ev){try{if(mode!=='theatre'||typeof NUT==='undefined'||!NUT.on||typeof NUTT==='undefined'||NUT.t>=NUTT.B-.5||NUT.t<1)return;const ox=typeof NUTOX!=='undefined'?NUTOX:300;
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<4;i++){dcV.set(ox+(i&1?5.2:-5.2),5.05+(i&2?.75:-.75),3.25).project(cam);if(dcV.z>1)return;const sx=(dcV.x+1)/2*innerWidth,sy=(1-dcV.y)/2*innerHeight;x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy);}
  if(ev.clientX<x0-10||ev.clientX>x1+10||ev.clientY<y0-10||ev.clientY>y1+10)return;
  dcHud();if(!$('dcdoor')){const b=document.createElement('button');b.id='dcdoor';b.className='hide';b.textContent='💃';b.setAttribute('aria-label','Secret dance class');document.body.appendChild(b);b.onclick=()=>{audioInit();b.classList.add('hide');dcInvShow('ballet','door');};}
  const b=$('dcdoor');b.style.left=clamp(ev.clientX,60,innerWidth-60)+'px';b.style.top=clamp(ev.clientY-70,70,innerHeight-60)+'px';b.classList.remove('hide');DCI.door=performance.now();try{snd.ding();}catch(e){}}catch(e){}}
addEventListener('load',()=>{setInterval(dcWatch,250);const hb=$('home');if(hb)hb.addEventListener('click',()=>{DCI.letGo=true;dcInvHide();},true);renderer.domElement.addEventListener('pointerdown',dcDoorTap);});
window.dcDbg={DC,DCI,DCPOSE,dcSkip,dcInvShow,dcHold,dcTapKey};
/* per-move spoken lines keyed for dcSay: plie_s (show), plie_y (yes), plie_g (good), o0_plie (First, plié!) ... */
(function(){for(const k in DCMOVE){const m=DCMOVE[k];DCSAY[k+'_s']=m.say;DCSAY[k+'_y']=m.yes;DCSAY[k+'_g']=m.good;for(let i=0;i<4;i++)DCSAY['o'+i+'_'+k]=DCORD[i]+', '+m.ord+'!';}})();
