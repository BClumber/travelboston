'use strict';
/* =====================================================================
   SOCCER AT GILLETTE STADIUM (mode 'soccer'): a HIDDEN game.
   It is found in Drive the Train: set the switch for the Providence main line and stop at
   MANSFIELD (the real nearest station to the stadium in Foxborough). During that stop a golden
   soccer ticket pops up (train.js calls scAtStation); tapping it starts this game.
   A watch-along match for a 3-4 year old: arrive by train, get a scarf and wave it, count the rows
   to our seats, the players run out, then passes, dribbling, a header and a diving goalie. The child
   KICKs (pass and shoot), is the GOALIE once (LEFT / RIGHT) and takes a PENALTY (LEFT / MIDDLE / RIGHT).
   Nobody can fail: a miss goes wide and comes back, and the Lighthouses always win.
   Invented teams: the Foxboro Lighthouses (navy and red) and the Seagulls (white and green),
   mascot Flash the Lighthouse. The stadium's name and look are real; no real teams, players or signs.
   Every person is drawn by six instanced meshes (one per body part); colours are per instance.
   ===================================================================== */
const SCS={on:false,built:false,id:0,t:0,bi:-1,steps:null,si:0,su:0,bg:[],fin:false,act:null,actK:'?',hudK:'?',camb:false,
  snap:true,shot:'',shotK:2.4,sL:0,sS:0,stat:'',sbK:'',ch:.15,chT:.15,chUntil:0,wvT:-99,wvN:0,tkid:0,tkPoll:0,bed:null,bus:null,compiled:false,
  fwT:-99,kidA:'',kidT:0,kidTap:-9,adA:'',hl:'',hlT:0,fm:'home',press:false,capT:0,dirHint:'',lastSay:'',wvAng:-1.53};
/* every spoken line, word for word: [picture, caption, spoken] (the voice builder reads this table) */
const SCN=n=>'<i class="num">'+n+'</i>';
const SCL={
  ride:['🚆','The special Foxboro train!','All aboard the special Foxboro train! It goes to the big soccer game.'],
  woods:['🌲','Woods and fields','Choo choo! Through the woods, and past the green fields.'],
  foxsign:['🪧','FOXBORO','Look! The sign says Foxboro. We are almost there!'],
  arrive:['🚆','Foxboro! Everybody off!','Foxboro! Everybody off for the big game! Gillette Stadium is right here.'],
  light:['🗼','A lighthouse tower!','Look up high! A tall lighthouse tower, and a bridge.'],
  hold:['🤝','Hold hands, stay close','So many people! We hold hands and stay close to Mom and Dad.'],
  scarf:['🧣','Tap to wave your scarf!','Here is a scarf for our team, the Lighthouses. It is navy blue and red! Tap to wave it.'],
  scarf2:['🙌','Wave, wave, wave!','Wave, wave, wave! Go Lighthouses!'],
  gate:['🎟️','Beep! In we go','Beep! Our tickets work. In we go!'],
  inside:['💚','So green!','Wow! Look at the big green field!'],
  rows:['🔎','Find row 3','Let us find our seats. Row three. Count the rows with me.'],
  r1:[SCN(1),'Row 1','One.'],r2:[SCN(2),'Row 2','Two.'],r3:[SCN(3),'Row 3. Our row!','Three! This is our row.'],
  sit:['💺','Sit in your seat','Here are our seats. We sit down, right between Mom and Dad.'],
  out:['🏃','Here come the players!','Here come the players! Tap to clap, clap, clap!'],
  navy:['🔵','Lighthouses: navy and red','Our team, the Lighthouses, wears navy blue and red.'],
  green:['🟢','Seagulls: white and green','The other team, the Seagulls, wears white and green.'],
  mascot:['👋','Flash the Lighthouse!','And here is Flash, the lighthouse mascot! Tap to wave hello!'],
  rect:['▭','The field is a rectangle','Look from up high. The field is a big rectangle.'],
  circle:['⭕','A circle in the middle','There is a circle in the middle.'],
  goalrect:['🥅','The goal is a rectangle','Each goal is a rectangle too, with a net.'],
  round:['⚽','The ball is round','And the ball is round, like a circle. Round things roll!'],
  kick:['📣','Kick off!','The referee blows the whistle. Kick off!'],
  count:['🔢','Count the passes!','Count the passes with me!'],
  p1:[SCN(1),'One!','One!'],p2:[SCN(2),'Two!','Two!'],p3:[SCN(3),'Three!','Three!'],
  team:['🤝','Teamwork!','Three passes! They share the ball. That is teamwork.'],
  fast:['💨','Fast!','Look! He runs with the ball. Fast, fast, fast!'],
  slow:['🐢','Slow...','Now slow. Slow, slow, slow.'],
  yourpass:['⚽','Tap KICK to pass!','Your turn! The ball is coming. Tap KICK to pass it to your friend!'],
  goodpass:['👍','Good pass!','Good pass! Teamwork!'],
  miss:['😮','Oops! Try again!','Oops! It went wide. Try again!'],
  waitk:['👆','Tap KICK!','The ball is waiting for you. Tap KICK!'],
  up:['⬆️','Up, up, up!','The ball goes up, up, up!'],
  head:['🙆','A header!','He bumps the ball with his head. A header!'],
  down:['⬇️','Down!','And down it comes!'],
  dive:['🧤','The goalie dives!','The goalie dives, and catches it! What a save!'],
  shoot:['⚽','Tap KICK to shoot!','Now shoot at the goal! Tap KICK!'],
  goal1:['🎉','GOAL!','Goal! The Lighthouses score!'],
  s10:['🔢','Lighthouses 1, Seagulls 0','Look at the scoreboard. Lighthouses one. Seagulls zero.'],
  goalie:['🧤','You are the goalie!','Now you are the goalie! Watch the ball. Which side will it go?'],
  goaliego:['👀','Left or right?','Here it comes! Tap the side, left or right!'],
  other:['👉','The other side!','Look! The ball is going to the other side.'],
  save:['🧤','You saved it!','You saved it! Great job, goalie!'],
  half:['⏸️','Half time!','Tweet! Half time. The players take a rest.'],
  stretch:['🙆','Stretch up high!','Let us stretch. Arms up high! Reach for the sky!'],
  toes:['👇','Touch your toes','Now touch your toes. Down low!'],
  snack:['🥨','Snack time!','Snack time! A pretzel. Yum, yum. We share with Mom and Dad.'],
  second:['▶️','Second half!','The players are back. The second half begins!'],
  wave:['🌊','Start the wave!','Let us do the wave! Tap to start it!'],
  wave2:['🙌','Here it comes!','Here comes the wave, all the way around the stadium! Stand up, arms up!'],
  sgoal:['⚽','The Seagulls score','Oh! The Seagulls score a goal. Now it is one to one.'],
  clap:['👏','Good goal, Seagulls!','Good goal, Seagulls! We clap for both teams.'],
  pen:['🎯','A penalty kick!','A penalty kick for the Lighthouses! You choose where to kick.'],
  pick:['⬅️','Left, middle or right?','Left, middle, or right? Tap one to kick!'],
  saved:['🧤','The goalie saved it!','The goalie saved it! Good try! Pick again.'],
  goal2:['🎉','GOAL!','Goal! You did it!'],
  s21:['🔢','Lighthouses 2, Seagulls 1','Look at the scoreboard. Lighthouses two. Seagulls one.'],
  final:['📣','Final whistle!','Tweet, tweet, tweet! The game is over. The Lighthouses win!'],
  shake:['🤝','Good game!','Both teams shake hands. Good game! Good game!'],
  sport:['💙','Be a good sport','Win or lose, we are kind to everybody. That is being a good sport.'],
  fw:['🎆','Fireworks!','Fireworks over the lighthouse! Boom! Boom!'],
  bye:['🎉','What a great game!','Yay! What a great day at the soccer game! Bye bye, stadium!'],
  L:['⬅️','Left!','Left!'],M:['⬆️','Middle!','Middle!'],R:['➡️','Right!','Right!']};
const SCTKSAY='Mansfield! A secret soccer ticket! Tap it to ride the special train to Foxboro, to the big stadium!';

/* ---------- small helpers (no allocation in anything called every frame) ---------- */
const SCHX=42,SCHZ=62.5,SCRC=14;                 /* the stands' inner edge: a rounded rectangle around the pitch */
const SCAZ=2.0,SCKZ=3.55,SCAZ2=2.95;              /* our aisle, the child's seat, the grown-up's seat (z) */
const scV=new V3(),scV2=new V3(),scV3=new V3(),scV4=new V3(),scV5=new V3(),scV6=new V3(),scV7=new V3(),scM=new THREE.Matrix4(),scQ=new THREE.Quaternion(),scQ2=new THREE.Quaternion(),scE=new THREE.Euler(),scYn=new V3(0,-1,0),scZero=new THREE.Matrix4().makeScale(0,0,0),scW1=new THREE.Color(1,1,1);
const scL=(a,b,k)=>a+(b-a)*k;
function scRng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function scWrap(a){a=(a+Math.PI)%6.2832;if(a<0)a+=6.2832;return a-Math.PI;}
function scKC(K,u,i){const n=K.length;if(u<=K[0][0])return K[0][i];if(u>=K[n-1][0])return K[n-1][i];let j=1;while(u>=K[j][0])j++;const a=K[j-1],b=K[j],h=b[0]-a[0],f=(u-a[0])/h,f2=f*f,f3=f2*f,
    m0=j>1?(b[i]-K[j-2][i])/(b[0]-K[j-2][0]):0,m1=j<n-1?(K[j+1][i]-a[i])/(K[j+1][0]-a[0]):0;
  return (2*f3-3*f2+1)*a[i]+(f3-2*f2+f)*h*m0+(-2*f3+3*f2)*b[i]+(f3-f2)*h*m1;}
function scQuiet(){return (window.__warp||1)>2;}

/* ---------- baking many small shapes into one mesh (vertex colours; a number instead of a colour = a per-instance colour slot) ---------- */
const SCG={};
function scGeo(){if(SCG.box)return;SCG.box=new THREE.BoxGeometry(1,1,1);SCG.cyl=new THREE.CylinderGeometry(1,1,1,10);SCG.cyl16=new THREE.CylinderGeometry(1,1,1,16);SCG.sph=new THREE.SphereGeometry(1,10,7);SCG.sphL=new THREE.SphereGeometry(1,7,5);
  SCG.cap=new THREE.SphereGeometry(1,10,6,0,6.2832,0,1.75);SCG.smile=new THREE.TorusGeometry(1,.17,4,8,Math.PI);SCG.tor=new THREE.TorusGeometry(1,.08,5,16);SCG.cone=new THREE.ConeGeometry(1,1,8);SCG.tap={};
  SCG.lit=new THREE.MeshLambertMaterial({vertexColors:true});SCG.glow=new THREE.MeshBasicMaterial({vertexColors:true});}
function scTap(rt,rb,seg){const k=rt+'|'+rb+'|'+(seg||10);return SCG.tap[k]||(SCG.tap[k]=new THREE.CylinderGeometry(rt,rb,1,seg||10));}
function scPut(bag,geo,col,x,y,z,sx,sy,sz,rx,ry,rz){bag.push([geo,col,x||0,y||0,z||0,sx==null?1:sx,sy==null?1:sy,sz==null?1:sz,rx||0,ry||0,rz||0]);}
function scBake(bag){let n=0;const gs=bag.map(p=>{const g=p[0].index?p[0].toNonIndexed():p[0].clone();scM.compose(scV.set(p[2],p[3],p[4]),scQ.setFromEuler(scE.set(p[8],p[9],p[10])),scV2.set(p[5],p[6],p[7]));g.applyMatrix4(scM);n+=g.attributes.position.count;return g;});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),sl=new Float32Array(n),uv=new Float32Array(n*2);let o=0;const cc={};
  gs.forEach((g,i)=>{const k=g.attributes.position.count,cs=bag[i][1];let c=scW1,s=0;if(typeof cs==='number')s=cs;else c=cc[cs]||(cc[cs]=C(cs));
    pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);if(g.attributes.uv)uv.set(g.attributes.uv.array,o*2);
    for(let j=0;j<k;j++){col[(o+j)*3]=c.r;col[(o+j)*3+1]=c.g;col[(o+j)*3+2]=c.b;sl[o+j]=s;}o+=k;g.dispose();});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('color',new THREE.BufferAttribute(col,3));
  G.setAttribute('aS',new THREE.BufferAttribute(sl,1));G.setAttribute('uv',new THREE.BufferAttribute(uv,2));G.computeBoundingSphere();return G;}
function scMesh(bag,mat,parent){const m=new THREE.Mesh(scBake(bag),mat||SCG.lit);if(parent)parent.add(m);return m;}
/* raw quads, wound so their face points the way asked */
function scQB(){return {p:[],n:[],c:[]};}
function scQuad(Q,a,b,c,d,col,ex,ey,ez){const cc=C(col);scV.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(scV2.set(d[0]-a[0],d[1]-a[1],d[2]-a[2])).normalize();
  if(scV.x*ex+scV.y*ey+scV.z*ez<0){const t=b;b=d;d=t;scV.negate();}
  [a,b,c,a,c,d].forEach(p=>{Q.p.push(p[0],p[1],p[2]);Q.n.push(scV.x,scV.y,scV.z);Q.c.push(cc.r,cc.g,cc.b);});}
function scQMesh(Q,mat,parent){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(Q.p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(Q.n,3));G.setAttribute('color',new THREE.Float32BufferAttribute(Q.c,3));G.computeBoundingSphere();const m=new THREE.Mesh(G,mat);if(parent)parent.add(m);return m;}

/* ---------- the bowl's plan: 36 points round a rounded rectangle, each with its outward normal ----------
   0-8 north-east corner, 9-17 south-east, 18-26 south-west, 27-35 north-west. Segment i joins point i and i+1.
   Segment 8 is the east side, 17 the south end, 26 the west side (our side), 35 the north end (the open end with the bridge). */
const SCP=(()=>{const P=[],cx=SCHX-SCRC,cz=SCHZ-SCRC;[[cx,-cz,-Math.PI/2],[cx,cz,0],[-cx,cz,Math.PI/2],[-cx,-cz,Math.PI]].forEach(c=>{for(let i=0;i<=8;i++){const a=c[2]+i/8*Math.PI/2,nx=Math.cos(a),nz=Math.sin(a);P.push({x:c[0]+nx*SCRC,z:c[1]+nz*SCRC,nx,nz});}});return P;})();
function scInU(i){return i>=8&&i<=26;}              /* the upper deck runs round the east side, the south end and the west side */
function scRR(n){return SCP.map(p=>[p.x+p.nx*n,p.z+p.nz*n]);}
/* the lower bowl: a front section (10 rows), a cross-aisle walkway, then the back section (14 rows; our seats are in its row 3) */
const SCPROF=(()=>{const L=[];for(let k=1;k<=10;k++)L.push({n0:(k-1)*.85,n1:k*.85,y:1.4+(k-1)*.42,c:k%2?'#27396a':'#22335f',r:'f',k,rc:k===1?'#1c2848':null});
  L.push({n0:8.5,n1:10.5,y:5.6,c:'#b8b4aa',r:'w'});for(let j=1;j<=14;j++)L.push({n0:10.5+(j-1)*.85,n1:10.5+j*.85,y:5.6+j*.45,c:j%2?'#27396a':'#22335f',r:'b',k:j});return L;})();
const SCPROFU=(()=>{const L=[];for(let k=1;k<=18;k++)L.push({n0:22.4+(k-1)*.82,n1:22.4+k*.82,y:17.3+(k-1)*.5,c:k%2?'#a22b35':'#952733',r:'u',k});return L;})();
const SCBACK=22.4,SCOUT=37.16;
/* height of the floor in our aisle / walkway / rows on the west side, at distance n out from the front wall */
function scProfY(n,aisle){if(n<0)return 0;if(n<8.5){const k=Math.min(9,Math.floor(n/.85));return 1.4+k*.42;}if(n<10.5)return 5.6;const j=Math.min(14,Math.floor((n-10.5)/.85)+1);const n1=10.5+j*.85,y=5.6+j*.45;
  if(aisle&&j<14&&n>n1-.425)return y+.225;return y;}

/* =====================================================================
   PEOPLE: one rig per person (plain Object3Ds, never drawn), six instanced meshes draw everyone.
   Front is +z. aP/eP/lP/kP are the limbs on the +x side (the figure's LEFT), aM/eM/lM/kM the -x side (its right).
   ===================================================================== */
const SCD={L:.92,T:.55,R:.13,A:.62,W:.2,lr:.066,ar:.043};
const SCPARTS=['torso','head','ua','fa','th','sh'];
const SCFIG={P:{},F:[],n:32,mat:null};
function scPartGeos(){const G=SCG,L=SCD.L,T=SCD.T,R=SCD.R,A=SCD.A,W=SCD.W,lr=SCD.lr,ar=SCD.ar,a1=A/2,a2=A/2,sl=L/2-.04,o={};
  /* slots: torso 1 shirt, 2 shorts, 3 trim | head 1 skin, 2 hair | upper arm 1 sleeve, 2 skin or sleeve | forearm 1 skin or sleeve, 2 hand or glove | thigh 1 shorts, 2 skin or trousers | shin 1 sock, 2 knee, 3 boot */
  let b=[];scPut(b,scTap(.86,.72),1,0,T/2,0,W,T,W*.72);scPut(b,G.sph,1,0,T-.02,0,W*.9,W*.42,W*.66);scPut(b,scTap(.8,.86),2,0,.03,0,W*.86,.2,W*.68);scPut(b,G.sph,2,0,-.05,0,W*.8,W*.42,W*.62);
  scPut(b,G.tor,3,0,T,0,R*.4,R*.4,1.6,Math.PI/2,0,0);scPut(b,G.box,3,0,T*.6,-W*.725,W*.62,T*.4,.014);scPut(b,G.box,3,W*.42,T*.74,W*.7,.07,.08,.014);scPut(b,G.box,3,0,.14,0,W*1.74,.03,W*1.38);o.torso=b;
  b=[];scPut(b,G.cyl,1,0,-R*1.0,0,R*.36,R*.55,R*.36);scPut(b,G.sph,1,0,0,0,R*.96,R*1.04,R);scPut(b,G.sphL,1,0,-R*.08,R*.99,R*.12,R*.12,R*.1);[-1,1].forEach(k=>{scPut(b,G.sphL,1,k*R*.97,0,0,R*.18,R*.26,R*.12);scPut(b,G.sphL,'#2a1c14',k*R*.36,R*.1,R*.9,R*.13,R*.16,R*.08);});
  scPut(b,G.smile,'#8a3a35',0,-R*.32,R*.9,R*.3,R*.3,R*.3,0,0,Math.PI);scPut(b,G.cap,2,0,R*.03,-R*.02,R*1.05,R*1.1,R*1.07,-.42,0,0);o.head=b;
  b=[];scPut(b,G.sph,1,0,0,0,ar*1.36,ar*1.36,ar*1.36);scPut(b,flLimbU(9),1,0,-a1*.25,0,ar*1.22,a1*.5,ar*1.22);scPut(b,flLimbU(9),2,0,-a1*.72,0,ar,a1*.5,ar);scPut(b,G.sphL,2,0,-a1,0,ar*.98,ar*.98,ar*.98);o.ua=b;
  b=[];scPut(b,flLimbU(9),1,0,-a2/2,0,ar*.92,a2,ar*.92);scPut(b,G.sphL,2,0,-a2-.015,0,ar*1.2,ar*1.4,ar*1.15);o.fa=b;
  b=[];scPut(b,flLimbU(9),1,0,-L*.1,0,lr*1.3,L*.24,lr*1.3);scPut(b,flLimbU(9),2,0,-L*.33,0,lr*1.05,L*.27,lr*1.05);scPut(b,G.sphL,2,0,-L/2,0,lr*1.02,lr*1.02,lr*1.02);o.th=b;
  b=[];scPut(b,flLimbU(9),2,0,-sl*.07,0,lr*.98,sl*.14,lr*.98);scPut(b,flLimbU(9),1,0,-sl*.56,0,lr*1.02,sl*.86,lr*1.02);scPut(b,G.sph,3,0,-L/2+.045,.045,lr*1.16,.05,lr*2.25);o.sh=b;return o;}
function scFigBuild(S){const bags=scPartGeos(),n=SCFIG.n,mat=new THREE.MeshLambertMaterial({vertexColors:true});
  mat.onBeforeCompile=s=>{s.vertexShader='attribute float aS;\nattribute vec3 iA;\nattribute vec3 iB;\nattribute vec3 iC;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n\tvColor=aS<.5?vColor:(aS<1.5?iA:(aS<2.5?iB:iC));');};
  SCFIG.mat=mat;SCPARTS.forEach(k=>{const geo=scBake(bags[k]),cnt=(k==='torso'||k==='head')?n:n*2;['iA','iB','iC'].forEach(a=>geo.setAttribute(a,new THREE.InstancedBufferAttribute(new Float32Array(cnt*3),3)));
    const m=new THREE.InstancedMesh(geo,mat,cnt);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;for(let i=0;i<cnt;i++)m.setMatrixAt(i,scZero);S.add(m);SCFIG.P[k]=m;});}
function scSet(m,i,a,b,c){const A=m.geometry.attributes;A.iA.setXYZ(i,a.r,a.g,a.b);A.iB.setXYZ(i,b.r,b.g,b.b);A.iC.setXYZ(i,c.r,c.g,c.b);A.iA.needsUpdate=A.iB.needsUpdate=A.iC.needsUpdate=true;}
function scDress(i,o){const P=SCFIG.P,s=C(o.skin||'#f1c9a5'),h=C(o.hair||'#3a2a1e'),sh=C(o.shirt),so=C(o.shorts),tr=C(o.trim||o.shirt),sk=C(o.sock||o.shorts),bo=C(o.boot||'#1d1d22'),gl=C(o.glove||o.skin||'#f1c9a5'),lg=o.long?sh:s,ar=o.arm?C(o.arm):null,pn=o.pants?so:s;
  scSet(P.torso,i,sh,so,tr);scSet(P.head,i,s,o.bald?s:h,s);for(let k=0;k<2;k++){const j=i*2+k;scSet(P.ua,j,ar||sh,ar||lg,lg);scSet(P.fa,j,ar||lg,gl,gl);scSet(P.th,j,so,o.legC?C(o.legC):pn,pn);scSet(P.sh,j,o.pants?so:sk,o.pants?so:(o.legC?C(o.legC):s),bo);}}
function scRig(){const L=SCD.L,T=SCD.T,R=SCD.R,A=SCD.A,W=SCD.W,g=new THREE.Object3D(),torso=new THREE.Object3D();g.rotation.order='YXZ';torso.position.y=L;g.add(torso);const head=new THREE.Object3D();head.position.y=T+.05+R*.92;torso.add(head);
  const D={g,torso,head,L,T,A,a1:A/2,a2:A/2,W,R,dr:0};
  [1,-1].forEach(sg=>{const a=new THREE.Object3D();a.position.set(sg*W*.94,T-.06,0);torso.add(a);const e=new THREE.Object3D();e.position.y=-A/2;a.add(e);const l=new THREE.Object3D();l.position.set(sg*W*.42,L,0);g.add(l);const k=new THREE.Object3D();k.position.y=-L/2;l.add(k);
    if(sg>0){D.aP=a;D.eP=e;D.lP=l;D.kP=k;}else{D.aM=a;D.eM=e;D.lM=l;D.kM=k;}});return D;}
function scNewFig(o){const D=scRig(),F={i:SCFIG.F.length,D,o,on:false,ag:true,fix:false,x:0,z:0,y:0,yT:0,vx:0,vz:0,yaw:0,tx:0,tz:0,vmax:4,dist:0,spd:0,scr:false,act:'',at:0,ad:0,ak:null,team:o.team||'',role:o.role||'',hx:0,hz:0,ph:Math.random()*6.28,
    lx:0,lz:0,look:false,hide:!!o.hide,kid:!!o.kid,pose:'',side:1,dv:null,cele:0,shake:false,stand:0,sit:0,r:o.kid?.24:.42,px:0,pz:0};
  if(o.kid){D.g.scale.setScalar(.56);D.head.scale.setScalar(1.32);}SCFIG.F.push(F);scDress(F.i,o);return F;}
function scFigWrite(){const P=SCFIG.P,F=SCFIG.F;for(let i=0;i<F.length;i++){const f=F[i],D=f.D;if(!f.on){P.torso.setMatrixAt(i,scZero);P.head.setMatrixAt(i,scZero);for(let k=0;k<2;k++){P.ua.setMatrixAt(i*2+k,scZero);P.fa.setMatrixAt(i*2+k,scZero);P.th.setMatrixAt(i*2+k,scZero);P.sh.setMatrixAt(i*2+k,scZero);}continue;}
    D.g.updateMatrixWorld(true);P.torso.setMatrixAt(i,f.hide?scZero:D.torso.matrixWorld);P.head.setMatrixAt(i,f.hide?scZero:D.head.matrixWorld);
    P.ua.setMatrixAt(i*2,D.aP.matrixWorld);P.ua.setMatrixAt(i*2+1,D.aM.matrixWorld);P.fa.setMatrixAt(i*2,D.eP.matrixWorld);P.fa.setMatrixAt(i*2+1,D.eM.matrixWorld);
    P.th.setMatrixAt(i*2,D.lP.matrixWorld);P.th.setMatrixAt(i*2+1,D.lM.matrixWorld);P.sh.setMatrixAt(i*2,D.kP.matrixWorld);P.sh.setMatrixAt(i*2+1,D.kM.matrixWorld);}
  for(let k=0;k<6;k++)P[SCPARTS[k]].instanceMatrix.needsUpdate=true;}

/* ---------- poses (adapted from the ballpark's figures) ---------- */
function scRest(D){D.dr=0;D.torso.rotation.set(0,0,0);D.head.rotation.set(0,0,0);D.aP.rotation.set(0,0,.1);D.aM.rotation.set(0,0,-.1);D.eP.rotation.set(-.15,0,0);D.eM.rotation.set(-.15,0,0);D.lP.rotation.set(0,0,0);D.lM.rotation.set(0,0,0);D.kP.rotation.set(0,0,0);D.kM.rotation.set(0,0,0);}
/* the body sinks by exactly what the longer (standing) leg loses, so the feet stay on the floor */
function scFeet(D){const v=(h,k)=>(Math.cos(h)+Math.cos(h+k))/2,d=D.L*(1-Math.max(v(D.lP.rotation.x,D.kP.rotation.x),v(D.lM.rotation.x,D.kM.rotation.x)))*D.g.scale.y;D.g.position.y-=d-D.dr;D.dr=d;}
/* walking and running in one gait: speed sets the stride, the knee lift and the arm pump */
function scGait(D,dist,spd){if(spd<.03)return;const k=clamp((spd-1.7)/3.2,0,1),cyc=scL(1.25,2.8,k),a=Math.min(1,spd/1.1)*scL(.42,.8,k),ph=dist/cyc*6.2832,s=Math.sin(ph),c=Math.cos(ph);
  D.lP.rotation.x=-s*a;D.lM.rotation.x=s*a;D.kP.rotation.x=Math.max(0,-c)*a*1.1+k*(.25+Math.max(0,-c)*.55);D.kM.rotation.x=Math.max(0,c)*a*1.1+k*(.25+Math.max(0,c)*.55);
  D.torso.rotation.x+=.2*k;const sw=Math.min(1,spd)*scL(.25,.85,k);D.aP.rotation.x=s*sw;D.aM.rotation.x=-s*sw;D.eP.rotation.x=-.15-1.3*k;D.eM.rotation.x=-.15-1.3*k;scFeet(D);D.g.position.y+=Math.abs(s)*.05*k*D.g.scale.y;}
function scReady(D,k){D.lP.rotation.x=-.45*k;D.lM.rotation.x=-.45*k;D.kP.rotation.x=.85*k;D.kM.rotation.x=.85*k;D.lP.rotation.z=.14*k;D.lM.rotation.z=-.14*k;D.torso.rotation.x=.36*k;D.aP.rotation.x=-.6*k;D.aM.rotation.x=-.6*k;D.aP.rotation.z=.35*k;D.aM.rotation.z=-.35*k;D.eP.rotation.x=-.7*k;D.eM.rotation.x=-.7*k;scFeet(D);}
function scSit(D,k){D.lP.rotation.x=-1.5*k;D.lM.rotation.x=-1.5*k;D.kP.rotation.x=1.5*k;D.kM.rotation.x=1.5*k;}
/* two-bone arm reach: hand at (tx,ty,tz) in the torso's own space, elbow pointing toward (hx,hy,hz) */
function scIK(D,sd,tx,ty,tz,hx,hy,hz){const a=sd>0?D.aP:D.aM,e=sd>0?D.eP:D.eM,a1=D.a1,a2=D.a2,V=scV5,W=scV6;
  V.set(tx-a.position.x,ty-a.position.y,tz-a.position.z);let d=V.length();if(d<1e-4){V.set(0,-1,0);d=1;}V.multiplyScalar(1/d);
  const dd=clamp(d,Math.abs(a1-a2)+.03,(a1+a2)*.997);W.set(hx,hy,hz);W.addScaledVector(V,-W.dot(V));if(W.lengthSq()<1e-6)W.set(0,0,-1).addScaledVector(V,-V.z);W.normalize();
  const ca=clamp((a1*a1+dd*dd-a2*a2)/(2*a1*dd),-1,1),sa=Math.sqrt(1-ca*ca);scV4.copy(V).multiplyScalar(ca).addScaledVector(W,sa);a.quaternion.setFromUnitVectors(scYn,scV4);
  scV3.copy(V).multiplyScalar(dd).addScaledVector(scV4,-a1).multiplyScalar(1/a2);scQ2.copy(a.quaternion).invert();scV3.applyQuaternion(scQ2).normalize();e.quaternion.setFromUnitVectors(scYn,scV3);}
function scIKW(D,sd,wx,wy,wz,hx,hy,hz){D.g.updateMatrixWorld(true);scV7.set(wx,wy,wz);D.torso.worldToLocal(scV7);scIK(D,sd,scV7.x,scV7.y,scV7.z,hx,hy,hz);}
function scHandW(D,sd,out){const e=sd>0?D.eP:D.eM;return e.localToWorld(out.set(0,-D.a2-.03,.02));}
/* a kick with the right foot: [phase, thigh, knee, torso lean, left arm]; the foot meets the ball at phase .56 */
const SCKK=[[0,0,0,0,0],[.3,.55,1.25,.12,-.3],[.48,.8,1.7,.18,-.45],[.56,-.25,.25,.05,.2],[.66,-.75,.15,-.12,.5],[.82,-.6,.4,-.05,.3],[1,0,0,0,0]];
const SCKD=.55,SCKC=.56*SCKD;    /* kick length, and the moment of contact */
function scKickPose(D,f){const k=i=>scKC(SCKK,f,i);D.lM.rotation.x=k(1);D.kM.rotation.x=Math.max(0,k(2));D.lP.rotation.x=-.1;D.kP.rotation.x=.22;D.torso.rotation.x=k(3);D.aP.rotation.x=k(4);D.aP.rotation.z=.55;D.aM.rotation.z=-.4;D.aM.rotation.x=-k(4)*.6;scFeet(D);}
/* a header: a little jump, lean back, then nod the ball forward at phase .5 */
const SCHK=[[0,0],[.3,-.32],[.5,.42],[.7,.12],[1,0]];
function scHeadPose(D,f){const s=Math.sin(Math.PI*clamp(f,0,1));D.lP.rotation.x=D.lM.rotation.x=-.35*s;D.kP.rotation.x=D.kM.rotation.x=.8*s;D.torso.rotation.x=scKC(SCHK,f,1);D.aP.rotation.z=1.1*s+.1;D.aM.rotation.z=-1.1*s-.1;D.head.rotation.x=scKC(SCHK,f,1)*.6;scFeet(D);D.g.position.y+=.45*s;}
/* the goalie's dive: roll about the forward axis toward the ball, slide sideways, arms stretched past the head */
function scDivePose(F,th,sh,lift){const D=F.D,sl=F.side*(Math.cos(F.yaw)>=0?1:-1);D.g.rotation.z=-sl*th;D.g.position.x+=F.side*sh;D.g.position.y+=lift;
  D.aP.rotation.z=2.95+(sl>0?.12:-.1);D.aM.rotation.z=-2.95+(sl>0?.1:-.12);D.eP.rotation.x=-.1;D.eM.rotation.x=-.1;D.lP.rotation.z=.12;D.lM.rotation.z=-.12;D.kP.rotation.x=.25*(1-th/1.5);D.kM.rotation.x=.35;}
function scClapPose(D,t,k){const o=Math.abs(Math.sin(t*9.5));scIK(D,1,.03+.12*o,.36,.3,.7,-.4,0);scIK(D,-1,-.03-.12*o,.36,.3,-.7,-.4,0);}
function scArmsUp(D,k,t){D.aP.rotation.z=(2.55+.25*Math.sin(t*7))*k+.1*(1-k);D.aM.rotation.z=-(2.55+.25*Math.sin(t*7+1))*k-.1*(1-k);D.eP.rotation.x=-.2;D.eM.rotation.x=-.2;}

/* =====================================================================
   THE STADIUM
   ===================================================================== */
const SCW={};
/* the bowl: stepped rows of seats, the walkway, the glass suite band, the upper deck (east, south, west) and the outside walls */
function scStands(S){const Q=scQB(),con='#8d8a84';
  const at=(p,n,y)=>[p.x+p.nx*n,y,p.z+p.nz*n];
  for(let i=0;i<36;i++){const a=SCP[i],b=SCP[(i+1)%36],ex=-(a.nx+b.nx),ez=-(a.nz+b.nz);let yp=0;
    SCPROF.forEach(r=>{scQuad(Q,at(a,r.n0,yp),at(b,r.n0,yp),at(b,r.n0,r.y),at(a,r.n0,r.y),r.rc||con,ex,0,ez);scQuad(Q,at(a,r.n0,r.y),at(b,r.n0,r.y),at(b,r.n1,r.y),at(a,r.n1,r.y),r.c,0,1,0);yp=r.y;});
    if(scInU(i)){scQuad(Q,at(a,SCBACK,yp),at(b,SCBACK,yp),at(b,SCBACK,15.8),at(a,SCBACK,15.8),'#2a3f5c',ex,0,ez);scQuad(Q,at(a,SCBACK,15.8),at(b,SCBACK,15.8),at(b,SCBACK,17),at(a,SCBACK,17),'#e9e7e1',ex,0,ez);yp=17;
      SCPROFU.forEach(r=>{scQuad(Q,at(a,r.n0,yp),at(b,r.n0,yp),at(b,r.n0,r.y),at(a,r.n0,r.y),con,ex,0,ez);scQuad(Q,at(a,r.n0,r.y),at(b,r.n0,r.y),at(b,r.n1,r.y),at(a,r.n1,r.y),r.c,0,1,0);yp=r.y;});
      scQuad(Q,at(a,SCOUT,yp),at(b,SCOUT,yp),at(b,SCOUT,27),at(a,SCOUT,27),'#d8d6d0',ex,0,ez);
      [[0,9,'#bdb9b1'],[9,13.5,'#34465e'],[13.5,27,'#cfccc4']].forEach(q=>scQuad(Q,at(a,SCOUT,q[0]),at(b,SCOUT,q[0]),at(b,SCOUT,q[1]),at(a,SCOUT,q[1]),q[2],-ex,0,-ez));
}
    else{scQuad(Q,at(a,SCBACK,yp),at(b,SCBACK,yp),at(b,SCBACK,13),at(a,SCBACK,13),'#d8d6d0',ex,0,ez);
      [[0,4.2,'#bdb9b1'],[4.2,8.2,'#34465e'],[8.2,13,'#cfccc4']].forEach(q=>scQuad(Q,at(a,SCBACK,q[0]),at(b,SCBACK,q[0]),at(b,SCBACK,q[1]),at(a,SCBACK,q[1]),q[2],-ex,0,-ez));}}
  /* the two ends of the upper deck are closed by stepped walls */
  [8,27].forEach(i=>{const p=SCP[i];SCPROFU.forEach(r=>scQuad(Q,at(p,r.n0,0),at(p,r.n1,0),at(p,r.n1,r.y),at(p,r.n0,r.y),'#cbc8c1',0,0,-1));});
  const m=scQMesh(Q,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),S);return m;}
/* the crowd: one quad per fan (a picture from a small atlas), all in one draw. The shader lifts them for the wave and when they cheer;
   seen from behind (near our seats) they show the backs of their heads */
function scCrowdTex(){const cv=document.createElement('canvas');cv.width=512;cv.height=512;const c=cv.getContext('2d');
  const sh=['#1d2d5c','#c8323a','#1d2d5c','#f2f2f2','#7d8590','#2e8b57','#f2f2f2','#c8323a'],sk=['#f1c9a5','#c68a5f','#8d5a3b','#e0ac85','#f6d7bd','#a8714a','#6f4a32','#e0ac85'],hr=['#3a2a1e','#1b1b1b','#7a4a26','#d9b45a','#2a1c14','#5a3a22','#111111','#9a6a3a'],scf=[0,0,1,0,1,0,1,0],cap=[0,0,0,1,0,0,0,1];
  for(let row=0;row<4;row++)for(let col=0;col<8;col++){const up=row%2===1,back=row>=2;c.save();c.translate(col*64,row*128);
    c.fillStyle=sh[col];rr(c,12,64,40,66,12);c.fill();c.strokeStyle=sh[col];c.lineWidth=10;c.lineCap='round';c.beginPath();
    if(up){c.moveTo(16,74);c.lineTo(9,30);c.moveTo(48,74);c.lineTo(55,30);c.stroke();c.fillStyle=sk[col];c.beginPath();c.arc(9,26,6,0,7);c.arc(55,26,6,0,7);c.fill();
      if(scf[col]){c.fillStyle='#c8323a';c.fillRect(8,16,48,9);c.fillStyle='#1d2d5c';for(let i=0;i<4;i++)c.fillRect(11+i*12,16,6,9);}}
    else{c.moveTo(15,76);c.lineTo(13,112);c.moveTo(49,76);c.lineTo(51,112);c.stroke();if(scf[col]&&!back){c.fillStyle='#c8323a';c.fillRect(21,63,22,8);c.fillRect(34,63,8,30);c.fillStyle='#1d2d5c';c.fillRect(34,74,8,5);}}
    c.fillStyle=sk[col];c.beginPath();c.arc(32,46,15,0,7);c.fill();c.fillStyle=hr[col];c.beginPath();
    if(back){c.arc(32,44,15.5,0,7);c.fill();}else{c.arc(32,42,15.6,Math.PI*1.02,Math.PI*1.98);c.fill();c.fillStyle='#2a1c14';c.fillRect(25,46,4,4);c.fillRect(35,46,4,4);c.strokeStyle='#8a3a35';c.lineWidth=2;c.beginPath();c.arc(32,51,5,.3,Math.PI-.3);c.stroke();}
    if(cap[col]){c.fillStyle=col===3?'#1d2d5c':'#c8323a';c.beginPath();c.arc(32,40,16,Math.PI,0);c.fill();if(!back)c.fillRect(30,36,20,5);}
    c.restore();}
  const t=new THREE.CanvasTexture(cv);t.anisotropy=ANISO;return t;}
const SCCV='attribute vec4 aW;\nuniform float uT;uniform float uWv;uniform float uWa;uniform float uCh;\nvarying vec2 vUv;varying float vSh;varying float vUp;varying float vTl;\n'+
  'void main(){float d=mod(aW.x-uWv+3.14159265,6.2831853)-3.14159265;float k=uWa*exp(-d*d*16.0);float hop=uCh*abs(sin(uT*7.0+aW.z*40.0))*.13;\n'+
  'vUp=max(step(.3,k),step(.62,uCh)*step(0.0,sin(uT*3.1+aW.z*50.0)));vec3 p=position;p.y+=k*.6+hop;vUv=uv;vSh=.78+aW.z*.3;vTl=aW.y;\n'+
  'gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}';
const SCCF='uniform sampler2D uMap;\nvarying vec2 vUv;varying float vSh;varying float vUp;varying float vTl;\n'+
  'void main(){float r=(gl_FrontFacing?0.0:2.0)+vUp;vec4 c=texture2D(uMap,vec2((vTl+vUv.x)/8.0,1.0-(r+1.0)/4.0+vUv.y/4.0));if(c.a<.5)discard;\n'+
  'gl_FragColor=vec4(pow(c.rgb,vec3(2.2))*vSh,1.0);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}';
function scCrowd(S){const r=scRng(11),P=[],U=[],A=[];
  const add=(x,y,z,nx,nz,ang)=>{const w=.56,h=1.0,rx=-nz*w/2,rz=nx*w/2,y0=y+.2,y1=y0+h,q=r(),t=q<.25?0:q<.42?1:q<.58?2:q<.66?3:q<.74?4:q<.86?5:q<.93?6:7,sh=r();
    P.push(x-rx,y0,z-rz, x+rx,y0,z+rz, x+rx,y1,z+rz, x-rx,y0,z-rz, x+rx,y1,z+rz, x-rx,y1,z-rz);U.push(0,0,1,0,1,1,0,0,1,1,0,1);for(let i=0;i<6;i++)A.push(ang,t,sh,0);};
  const row=(n,y,segs,lower,kind,k)=>{let s0=0;for(let si=0;si<segs.length;si++){const i=segs[si],a=SCP[i],b=SCP[(i+1)%36],ax=a.x+a.nx*n,az=a.z+a.nz*n,bx=b.x+b.nx*n,bz=b.z+b.nz*n,L=Math.hypot(bx-ax,bz-az),m=Math.max(1,Math.floor(L/.58)),nx0=(a.nx+b.nx)/2,nz0=(a.nz+b.nz)/2,nl=Math.hypot(nx0,nz0),nx=nx0/nl,nz=nz0/nl;
    for(let j=0;j<m;j++){const f=(j+.5)/m,x=scL(ax,bx,f),z=scL(az,bz,f),s=s0+f*L;if((s%17)<1.05)continue;
      if(x<-41&&Math.abs(z-SCAZ)<.62)continue;                                     /* our aisle */
      if(x<-41&&kind==='b'&&k<=7&&z>2.45&&z<7.6)continue;                         /* the seats round ours are free */
      if(x<-41&&kind==='f'&&k>=9&&z>-1&&z<8)continue;
      if(r()<.035)continue;add(x,y,z,nx,nz,Math.atan2(x/SCHX,z/SCHZ));}s0+=L;}};
  const all=[];for(let i=0;i<36;i++)all.push(i);const U8=[];for(let i=8;i<=26;i++)U8.push(i);
  SCPROF.forEach(p=>{if(p.r!=='w')row(p.n0+.42,p.y,all,true,p.r,p.k);});SCPROFU.forEach(p=>row(p.n0+.4,p.y,U8,false,'u',p.k));
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setAttribute('aW',new THREE.Float32BufferAttribute(A,4));G.computeBoundingSphere();
  const mat=new THREE.ShaderMaterial({uniforms:{uMap:{value:scCrowdTex()},uT:{value:0},uWv:{value:-9},uWa:{value:0},uCh:{value:.15}},vertexShader:SCCV,fragmentShader:SCCF,side:THREE.DoubleSide});
  const m=new THREE.Mesh(G,mat);m.frustumCulled=false;S.add(m);SCW.crowd=m;SCW.cu=mat.uniforms;SCW.nFans=P.length/18;}
/* the pitch: stripes and lines painted into one texture (no line geometry lying on the grass) */
function scPitchTex(){return cvs(1024,2048,(c,w,h)=>{const sx=w/84,sz=h/120;for(let i=0;i<24;i++){c.fillStyle=i%2?'#3f8f3a':'#4b9d43';c.fillRect(0,(i*5)*sz,w,5*sz+1);}
  const r=scRng(3);for(let i=0;i<9000;i++){c.fillStyle=r()<.5?'rgba(20,60,15,.12)':'rgba(150,210,120,.1)';c.fillRect(r()*w,r()*h,2,3);}
  c.setTransform(sx,0,0,sz,42*sx,60*sz);c.strokeStyle='#f4f6f0';c.fillStyle='#f4f6f0';c.lineWidth=.17;
  c.strokeRect(-34,-52.5,68,105);c.beginPath();c.moveTo(-34,0);c.lineTo(34,0);c.stroke();c.beginPath();c.arc(0,0,9.15,0,6.2832);c.stroke();
  [-1,1].forEach(s=>{c.strokeRect(-20.16,s<0?-52.5:36,40.32,16.5);c.strokeRect(-9.16,s<0?-52.5:47,18.32,5.5);c.beginPath();c.arc(0,s*41.5,.22,0,6.2832);c.fill();
    c.beginPath();if(s<0)c.arc(0,-41.5,9.15,Math.PI/2-.927,Math.PI/2+.927);else c.arc(0,41.5,9.15,-Math.PI/2-.927,-Math.PI/2+.927);c.stroke();
    [-1,1].forEach(q=>{c.beginPath();c.arc(q*34,s*52.5,1,0,6.2832);c.stroke();});});
  c.beginPath();c.arc(0,0,.25,0,6.2832);c.fill();});}
function scShapeY(outer,hole){const sh=new THREE.Shape(outer.map(p=>new THREE.Vector2(p[0],-p[1])));if(hole)sh.holes.push(new THREE.Path(hole.map(p=>new THREE.Vector2(p[0],-p[1]))));const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);return g;}
function scGround(S,out){const pm=new THREE.Mesh(new THREE.PlaneGeometry(84,120),new THREE.MeshLambertMaterial({map:scPitchTex()}));pm.geometry.rotateX(-Math.PI/2);S.add(pm);
  const rect=[[-42,-60],[42,-60],[42,60],[-42,60]],ring=scRR(SCOUT);
  S.add(new THREE.Mesh(scShapeY(ring,rect),new THREE.MeshLambertMaterial({color:C('#3a7a35')})));
  S.add(new THREE.Mesh(scShapeY([[-900,-900],[900,-900],[900,900],[-900,900]],ring),new THREE.MeshLambertMaterial({color:C('#6f8d57')})));}
/* goals: frame, net (its back can bulge), corner flags, advertising boards with friendly words, the players' tunnel, benches */
function scNetTex(){const t=cvs(32,32,c=>{c.clearRect(0,0,32,32);c.fillStyle='#ffffff';c.fillRect(0,0,32,6);c.fillRect(0,0,6,32);});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function scNets(S){const tex=scNetTex(),mat=new THREE.MeshLambertMaterial({map:tex,alphaTest:.28,side:THREE.DoubleSide,color:C('#f4f4f4')});SCW.nets=[];
  [-1,1].forEach(zs=>{const pos=[],uv=[],D=1.9,Wd=3.66,H=2.44,z0=zs*52.55,z1=zs*(52.5+D),grid=(f,nu,nv)=>{for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=f(i/nu,j/nv),b=f((i+1)/nu,j/nv),c=f((i+1)/nu,(j+1)/nv),d=f(i/nu,(j+1)/nv);[a,b,c,a,c,d].forEach(p=>{pos.push(p[0],p[1],p[2]);uv.push(p[3],p[4]);});}};
    grid((u,v)=>{const x=-Wd+u*2*Wd,y=v*H;return [x,y,z1,x/.22,y/.22];},14,6);const nb=pos.length/3;
    grid((u,v)=>{const x=-Wd+u*2*Wd,z=scL(z0,z1,v);return [x,H,z,x/.22,z/.22];},14,4);
    [-1,1].forEach(sx=>grid((u,v)=>{const z=scL(z0,z1,u),y=v*H;return [sx*Wd,y,z,z/.22,y/.22];},4,6));
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();g.boundingSphere=new THREE.Sphere(new V3(0,1.2,zs*53.5),6);
    const m=new THREE.Mesh(g,mat);S.add(m);SCW.nets.push({m,zs,base:Float32Array.from(pos),nb,b:0,bx:0,by:1,t:-9});});}
function scBoardTex(){const t=cvs(1024,64,(c,w,h)=>{const P=[['#1d2d5c','#ffffff','GO LIGHTHOUSES!'],['#2e8b57','#ffffff','HELLO SEAGULLS!'],['#c8323a','#ffffff','HAVE FUN!'],['#ffd23f','#1d2d5c','BE KIND ★ PLAY FAIR']];
  P.forEach((p,i)=>{c.fillStyle=p[0];c.fillRect(i*256,0,256,h);c.fillStyle=p[1];c.font='800 30px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(p[2],i*256+128,h/2+2,240);});});t.wrapS=THREE.RepeatWrapping;return t;}
function scBoards(S){const pos=[],uv=[],col=[],add=(ax,az,bx,bz,flip)=>{const L=Math.hypot(bx-ax,bz-az),u=L/40,y0=.02,y1=.92;[[ax,y0,az,0,0],[bx,y0,bz,u,0],[bx,y1,bz,u,1],[ax,y0,az,0,0],[bx,y1,bz,u,1],[ax,y1,az,0,1]].forEach(p=>{pos.push(p[0],p[1],p[2]);uv.push(p[3],p[4]);col.push(1,1,1);});
    const o=.08*(flip?-1:1),nx=(bz-az)/L*o,nz=-(bx-ax)/L*o;[[ax,y0,az],[ax,y1,az],[bx,y1,bz],[ax,y0,az],[bx,y1,bz],[bx,y0,bz]].forEach(p=>{pos.push(p[0]+nx,p[1],p[2]+nz);uv.push(0,0);col.push(.06,.07,.09);});};
  add(-38.6,50,-38.6,-50,false);add(38.6,-50,38.6,50,false);add(-28,-57.2,28,-57.2,false);add(28,57.2,-28,57.2,false);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeBoundingSphere();
  S.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:scBoardTex(),vertexColors:true,side:THREE.DoubleSide})));}
function scProps(S){const G=SCG,b=[],wt='#f6f6f2';
  [-1,1].forEach(zs=>{const z0=zs*52.5,z1=zs*54.4;[-3.66,3.66].forEach(x=>{scPut(b,G.cyl,wt,x,1.22,z0,.06,2.44,.06);scPut(b,G.cyl,'#dcdcd6',x,1.22,z1,.035,2.44,.035);scPut(b,G.cyl,'#dcdcd6',x,2.44,(z0+z1)/2,.035,1.9,.035,Math.PI/2,0,0);scPut(b,G.cyl,'#dcdcd6',x,.03,(z0+z1)/2,.03,1.9,.03,Math.PI/2,0,0);});
    scPut(b,G.cyl,wt,0,2.44,z0,.06,7.44,.06,0,0,Math.PI/2);scPut(b,G.cyl,'#dcdcd6',0,2.44,z1,.035,7.32,.035,0,0,Math.PI/2);
    [-1,1].forEach(xs=>{scPut(b,G.cyl,'#f2d23a',xs*34,.75,z0,.018,1.5,.018);scPut(b,G.box,zs<0?'#c8323a':'#1d2d5c',xs*34+xs*.2,1.32,z0,.38,.28,.01);});});
  /* the players' tunnel: a covered walkway out of the west stand */
  const tz=-8;scPut(b,G.box,'#1d2d5c',-40,2.62,tz,4.2,.14,3.8);[-1,1].forEach(s=>{scPut(b,G.box,'#1d2d5c',-40,1.3,tz+s*1.85,4.2,2.6,.1);scPut(b,G.box,'#c8323a',-40,2.1,tz+s*1.91,4.2,.22,.02);});scPut(b,G.box,'#0e1014',-41.93,1.3,tz,.06,2.6,3.6);
  /* benches */
  [-1,1].forEach(s=>{const z=s*21;scPut(b,G.box,'#cfd6dc',-40.2,2.3,z,2.2,.08,6.4);scPut(b,G.box,'#2a3446',-41.1,1.15,z,.3,2.3,6.4);scPut(b,G.box,s<0?'#1d2d5c':'#2e8b57',-40.7,.45,z,.7,.12,6);[-1,1].forEach(q=>scPut(b,G.box,'#cfd6dc',-40.2,1.15,z+q*3.15,2.2,2.3,.06));});
  /* the half-steps in our aisle, and real seats round ours (near the camera) */
  for(let j=1;j<=14;j++){const n0=10.5+(j-1)*.85,yp=j===1?5.6:5.6+(j-1)*.45;scPut(b,G.box,'#a9a59c',-42-(n0-.22),yp+.1,SCAZ,.4,.25,1.1);}
  for(let j=1;j<=7;j++){const n0=10.5+(j-1)*.85,y=5.6+j*.45,x=-42-(n0+.55);for(let s=0;s<9;s++){const z=SCAZ2+s*.6;if(z>7.6)break;scPut(b,G.box,'#1f3a70',x,y+.4,z,.44,.06,.46);scPut(b,G.box,'#1f3a70',x-.24,y+.62,z,.05,.44,.46);scPut(b,G.box,'#30343c',x,y+.2,z,.08,.38,.08);}}
  for(let j=1;j<=9;j++){const n=10.5+(j-1)*.85;scPut(b,G.cyl,'#c9ccd1',-42-n-.05,5.6+j*.45+.5,SCAZ-.62,.025,.9,.025);}
  const m=scMesh(b,null,S);return m;}
/* the lighthouse tower and the bridge at the north end, and the two video boards */
const SCLH=[-50,-95];
function scNorth(S){const G=SCG,b=[],gl=[],[lx,lz]=SCLH;
  scPut(b,G.box,'#c9c6bf',lx,4,lz,11,8,11);scPut(b,scTap(.72,1,16),'#f4f2ec',lx,32,lz,3.3,48,3.3);for(let y=14;y<56;y+=8)scPut(b,G.cyl16,'#d9d6ce',lx,y,lz,3.3-(y-8)/48*.92+.06,.35,3.3-(y-8)/48*.92+.06);
  scPut(b,G.cyl16,'#3b4048',lx,56.3,lz,3.3,.6,3.3);scPut(b,G.tor,'#3b4048',lx,57.4,lz,3.25,3.25,2,Math.PI/2,0,0);scPut(b,G.cyl16,'#2b2f36',lx,57.2,lz,2.1,1.2,2.1);scPut(gl,G.cyl16,'#ffe9a0',lx,59.4,lz,1.95,3.2,1.95);
  for(let k=0;k<8;k++){const a=k/8*6.2832;scPut(b,G.box,'#2b2f36',lx+Math.cos(a)*2.0,59.4,lz+Math.sin(a)*2.0,.18,3.3,.18);}
  scPut(b,G.cyl16,'#2b2f36',lx,61.1,lz,2.3,.25,2.3);scPut(b,scTap(0,1,16),'#2b2f36',lx,62.5,lz,2.3,2.6,2.3);scPut(b,G.sph,'#2b2f36',lx,64,lz,.4,.4,.4);
  /* the bridge: a long truss resting on two towers */
  const bz=-88.5,X0=-47,X1=47;[X0,X1].forEach(x=>scPut(b,G.box,'#c4c1ba',x,14,bz,6,28,7));
  scPut(b,G.box,'#d9dcdf',0,21,bz,X1-X0,.8,6);scPut(b,G.box,'#d9dcdf',0,27.2,bz+2.9,X1-X0,.5,.5);scPut(b,G.box,'#d9dcdf',0,27.2,bz-2.9,X1-X0,.5,.5);scPut(b,G.box,'#d9dcdf',0,21.6,bz+2.9,X1-X0,.5,.5);scPut(b,G.box,'#d9dcdf',0,21.6,bz-2.9,X1-X0,.5,.5);
  for(let x=X0+6;x<=X1-6;x+=6)[-2.9,2.9].forEach(dz=>{scPut(b,G.box,'#d9dcdf',x,24.4,bz+dz,.35,5.6,.35);scPut(b,G.box,'#d9dcdf',x+3,24.4,bz+dz,.3,7.6,.3,0,0,.82*((x/6)%2?1:-1));});
  scPut(b,G.box,'#1a1d22',0,32.6,bz+.6,31,10.6,1.2);scPut(b,G.box,'#1a1d22',0,33.1,99.2,31,10.6,1.2);[-12,12].forEach(x=>scPut(b,G.box,'#9a9a9a',x,27,99.6,.6,10,.6));
  scMesh(b,null,S);SCW.lamp=scMesh(gl,SCG.glow,S);
  /* the screens share one canvas */
  const cv=document.createElement('canvas');cv.width=1024;cv.height=352;SCW.sbC=cv;const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=ANISO;SCW.sbT=tx;
  const pos=[],uv=[],quad=(cx,cy,cz,w,h,f)=>{const x0=cx-w/2*f,x1=cx+w/2*f;[[x0,cy-h/2,0,0],[x1,cy-h/2,1,0],[x1,cy+h/2,1,1],[x0,cy-h/2,0,0],[x1,cy+h/2,1,1],[x0,cy+h/2,0,1]].forEach(p=>{pos.push(p[0],p[1],cz);uv.push(p[2],p[3]);});};
  quad(0,32.6,bz+1.25,29.5,9.4,1);quad(0,33.1,98.55,29.5,9.4,-1);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeBoundingSphere();
  S.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tx,toneMapped:false})));
  /* the stadium's name on the outside of the bridge (seen when we arrive) */
  const nt=cvs(1024,128,(c,w,h)=>{c.fillStyle='#1d2d5c';c.fillRect(0,0,w,h);c.fillStyle='#ffffff';c.font='800 76px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('GILLETTE STADIUM',w/2,h/2+4,980);});
  const nm=new THREE.Mesh(new THREE.PlaneGeometry(40,5),new THREE.MeshBasicMaterial({map:nt}));nm.position.set(0,24.4,bz-3.25);nm.rotation.y=Math.PI;S.add(nm);}
function scBoardDraw(){const c=SCW.sbC.getContext('2d'),w=1024,h=352;c.fillStyle='#0d1530';c.fillRect(0,0,w,h);c.strokeStyle='#ffd23f';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16);
  const team=(x,nm,a,b2,n)=>{c.fillStyle=a;c.beginPath();c.arc(x,104,46,0,6.2832);c.fill();c.fillStyle=b2;c.beginPath();c.arc(x,104,26,0,6.2832);c.fill();c.fillStyle='#ffffff';c.font='800 44px Arial';c.textAlign='center';c.fillText(nm,x,200);
    c.fillStyle='#ffd23f';c.font='800 120px Arial';c.fillText(n,x,320);};
  team(250,'LIGHTHOUSES','#1d2d5c','#c8323a',SCS.sL);team(774,'SEAGULLS','#2e8b57','#ffffff',SCS.sS);c.fillStyle='#ffffff';c.font='800 40px Arial';c.textAlign='center';c.fillText(SCS.stat,512,118);c.font='800 90px Arial';c.fillText('-',512,290);SCW.sbT.needsUpdate=true;}
/* outside: the station platform, the special event train, a scarf stand and trees */
function scOutside(S){const g=new THREE.Group();S.add(g);SCW.out=g;scGround(S,g);const G=SCG,b=[],r=scRng(21),scPN=[];
  scPut(b,G.box,'#a9a59e',0,-.45,-121,110,1,40);scPut(b,G.box,'#b7b2a8',0,.15,-146,140,.3,6);scPut(b,G.box,'#ffd23f',0,.31,-148.75,140,.02,.3);scPut(b,G.box,'#6b6258',0,.15,-152.5,160,.3,4.4);[-.72,.72].forEach(o=>scPut(b,G.box,'#9aa0a8',0,.38,-152.5+o,160,.14,.1));
  for(let x=-60;x<=60;x+=20){if(x===0||x===-20)continue;scPut(b,G.cyl,'#5a6472',x,2.6,-144,.08,3.2,.08);scPut(b,G.box,'#1d2d5c',x,4.1,-144,2.6,.7,.12);}
  /* the scarf stand */
  scPut(b,G.box,'#e9e2d2',-6.5,1.0,-136.5,3.2,2,1.6);scPut(b,G.box,'#c8323a',-6.5,2.95,-136.1,3.6,.12,2.4,-.15,0,0);for(let i=0;i<6;i++)scPut(b,G.box,i%2?'#1d2d5c':'#c8323a',-7.9+i*.55,1.95,-135.62,.16,.8,.03);
  for(let i=0;i<60;i++){let x,z,k=0;do{const a=r()*6.2832,d=150+r()*170;x=Math.cos(a)*d;z=Math.sin(a)*d*1.2;k++;}while(k<20&&((Math.abs(z+150)<14)||(Math.abs(x)<26&&z<-80&&z>-170)));
    const h=6+r()*5;scPut(b,G.cyl,'#5a4030',x,h*.2,z,.3,h*.4,.3);r();scPN.push([x,h*.6,z,h*.32,h*.82]);}
  /* woods along the line the special train comes in on */
  for(let i=0;i<150;i++){const x=75+r()*560,z=r()<.5?-163-r()*45:-142+r()*(-1)*0+ (r()*30);const h=7+r()*7;if(z>-150&&z<-126)continue;scPut(b,G.cyl,'#5a4030',x,h*.2,z,.32,h*.4,.32);r();scPN.push([x,h*.6,z,h*.34,h*.82]);}
  scPut(b,G.box,'#6b6258',300,.15,-152.5,560,.3,4.4);[-.72,.72].forEach(o=>scPut(b,G.box,'#9aa0a8',300,.38,-152.5+o,560,.14,.1));
  scMesh(b,null,g);{const m=new THREE.InstancedMesh(flPine(1,1,0),flNeedle({color:'#6a9a5a'}),scPN.length),d=new THREE.Object3D();scPN.forEach((q,i)=>{d.position.set(q[0],q[1],q[2]);d.scale.set(q[3],q[4],q[3]);d.updateMatrix();m.setMatrixAt(i,d.matrix);});g.add(m);}
  /* the train: three silver coaches with a purple stripe, one mesh */
  const t=[];for(let c=0;c<3;c++){const cx=(c-1)*26.2;scPut(t,G.box,'#c9ccd1',cx,2.45,0,25.6,3.5,3.2);scPut(t,G.box,'#80276c',cx,1.45,0,25.62,.5,3.22);scPut(t,G.box,'#2b3440',cx,3.05,0,23.8,.95,3.24);scPut(t,G.box,'#9aa0a8',cx,4.3,0,25,.3,2.8);scPut(t,G.box,'#30343c',cx,.55,0,22,.6,2.4);
    [-6,6].forEach(d=>{scPut(t,G.box,'#141820',cx+d,2.15,1.615,1.5,2.5,.02);});}
  const ft=cvs(512,128,(c,w,h)=>{c.fillStyle='#1d2d5c';c.fillRect(0,0,w,h);c.fillStyle='#ffffff';c.fillRect(6,6,w-12,4);c.fillRect(6,h-10,w-12,4);c.font='800 78px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('FOXBORO',w/2,h/2+4,480);}),fm=new THREE.MeshBasicMaterial({map:ft});
  const sb=[];[-20,30].forEach(x=>{scPut(sb,G.cyl,'#5a6472',x-1.6,2.4,-144.6,.07,4.8,.07);scPut(sb,G.cyl,'#5a6472',x+1.6,2.4,-144.6,.07,4.8,.07);[0,Math.PI].forEach(ry=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.9),fm);m.position.set(x,4.3,-144.6+(ry?-.04:.04));m.rotation.y=ry;g.add(m);});});scMesh(sb,null,g);
  SCW.train=scMesh(t,null,g);SCW.train.position.set(0,0,-152.5);
  /* the hidden movie theatre beside the walk to the stadium (movie.js) */
  if(typeof mvCinemaBuild==='function')mvCinemaBuild(g);}

/* =====================================================================
   THE CAST, THE BALL, AND THE LITTLE THINGS
   ===================================================================== */
const SCX={L:[],S:[],ref:null,kid:null,ad:null,mas:null,fans:[]};
const SCSKIN=['#f1c9a5','#c68a5f','#8d5a3b','#e0ac85','#f6d7bd','#a8714a','#6f4a32','#e0ac85','#f1c9a5','#c68a5f','#f6d7bd'];
const SCHAIR=['#3a2a1e','#1b1b1b','#7a4a26','#d9b45a','#2a1c14','#1b1b1b','#111111','#5a3a22','#9a6a3a','#2a1c14','#3a2a1e'];
/* the Lighthouses' places (they attack the north goal, z<0); the Seagulls stand mirrored. 0 goalie, 1-4 defenders, 5 left, 6-7 middle, 8 right, 9 and 10 strikers */
const SCFORM=[[0,51.2],[-22,31],[-8,34],[8,34],[22,31],[-21,14],[-7,17],[7,17],[21,14],[0,.85],[6,3.5]];
function scCast(){for(let i=0;i<11;i++){const gk=i===0;
    SCX.L.push(scNewFig({team:'L',role:gk?'gk':'pl',shirt:gk?'#ffd23f':'#1d2d5c',shorts:gk?'#22252c':'#c8323a',trim:gk?'#22252c':'#c8323a',sock:gk?'#ffd23f':'#c8323a',long:gk,glove:gk?'#f2f2f2':null,skin:SCSKIN[i],hair:SCHAIR[i],bald:i===6}));
    SCX.S.push(scNewFig({team:'S',role:gk?'gk':'pl',shirt:gk?'#ff8a2a':'#f4f4f0',shorts:gk?'#22252c':'#2e8b57',trim:gk?'#22252c':'#2e8b57',sock:gk?'#ff8a2a':'#f4f4f0',long:gk,glove:gk?'#f2f2f2':null,skin:SCSKIN[(i+4)%11],hair:SCHAIR[(i+3)%11]}));}
  SCX.ref=scNewFig({role:'ref',shirt:'#22252c',shorts:'#22252c',trim:'#ffd23f',sock:'#22252c',skin:'#e0ac85',hair:'#1b1b1b'});
  SCX.kid=scNewFig({kid:true,role:'kid',shirt:'#1d2d5c',shorts:'#4a6a9a',trim:'#c8323a',sock:'#f4f4f0',boot:'#c8323a',skin:'#f1c9a5',hair:'#6a3f1f'});SCX.kid.r=.24;   /* our girl (pigtails: scHairUpd) */
  SCX.ad=scNewFig({role:'ad',shirt:'#c8323a',shorts:'#3a4f75',trim:'#1d2d5c',long:true,pants:true,boot:'#e9e9e9',skin:'#e0ac85',hair:'#3a2a1e'});   /* Dad */
  SCX.mom=scNewFig({role:'ad',shirt:'#1d2d5c',shorts:'#3b4e74',trim:'#c8323a',long:true,pants:true,boot:'#f4f4f0',skin:'#f1c9a5',hair:'#7a4a26'});   /* Mom (scMomUpd; ponytail: scHairUpd) */
  SCX.mas=scNewFig({role:'mas',hide:true,shirt:'#f4f4f0',shorts:'#c8323a',arm:'#f4f4f0',glove:'#c8323a',sock:'#f4f4f0',legC:'#c8323a',boot:'#c8323a',skin:'#f4f4f0'});SCX.mas.D.aP.position.x=.36;SCX.mas.D.aM.position.x=-.36;SCX.mas.r=.5;
  for(let i=0;i<4;i++)SCX.fans.push(scNewFig({role:'fan',shirt:i%2?'#c8323a':'#1d2d5c',shorts:'#3a4f75',trim:'#f4f4f0',pants:true,boot:'#30343c',skin:SCSKIN[i*2+1],hair:SCHAIR[i*2+1]}));
  SCX.L.forEach((F,i)=>{F.hx=SCFORM[i][0];F.hz=SCFORM[i][1];});SCX.S.forEach((F,i)=>{F.hx=-SCFORM[i][0];F.hz=-SCFORM[i][1];});}
/* the ball: kicked balls follow a planned flight (so a pass meets its player), loose balls roll and bounce */
const SCB={p:new V3(0,.15,0),lp:new V3(),v:new V3(),r:.15,own:null,held:null,mesh:null,q:new THREE.Quaternion(),sAx:new V3(1,0,0),sRt:0,fl:{on:false,a:new V3(),b:new V3(),T:1,t:0,h:0,end:'',to:null,lin:false,sp:1,cb:null}};
function scBallTex(){return cvs(256,128,(c,w,h)=>{c.fillStyle='#fbfbf7';c.fillRect(0,0,w,h);const ph=(1+Math.sqrt(5))/2,V=[[0,1,ph],[0,-1,ph],[0,1,-ph],[0,-1,-ph],[1,ph,0],[-1,ph,0],[1,-ph,0],[-1,-ph,0],[ph,0,1],[-ph,0,1],[ph,0,-1],[-ph,0,-1]];c.fillStyle='#16181d';
  V.forEach(v=>{const l=Math.hypot(v[0],v[1],v[2]),y=v[1]/l,lat=Math.asin(y),lon=Math.atan2(v[0],v[2]);for(let k=-1;k<=1;k++){const cx=(lon/(2*Math.PI)+.5+k)*w,cy=(.5-lat/Math.PI)*h;c.beginPath();
    for(let i=0;i<5;i++){const a=i/5*6.2832,r=.29,dx=r*Math.cos(a)/Math.max(.3,Math.cos(lat)),dy=r*Math.sin(a);c.lineTo(cx+dx/(2*Math.PI)*w,cy-dy/Math.PI*h);}c.closePath();c.fill();}});});}
function scBallBuild(S){SCB.mesh=new THREE.Mesh(new THREE.SphereGeometry(SCB.r,18,12),new THREE.MeshLambertMaterial({map:scBallTex()}));S.add(SCB.mesh);}
function scBallAt(x,z,y){const B=SCB;B.p.set(x,y==null?B.r:y,z);B.lp.copy(B.p);B.v.set(0,0,0);B.own=null;B.held=null;B.fl.on=false;B.fl.cb=null;}
function scFly(x,y,z,T,h,end,to,lin,cb){const L=SCB.fl;L.a.copy(SCB.p);L.b.set(x,y,z);L.T=T;L.t=0;L.h=h||0;L.end=end||'';L.to=to||null;L.lin=!!lin;L.sp=1;L.cb=cb||null;L.on=true;SCB.own=null;SCB.held=null;}
function scArrive(){const L=SCB.fl,B=SCB;if(L.end==='own'&&L.to){if(Math.hypot(L.to.x-B.p.x,L.to.z-B.p.z)<2.6){B.own=L.to;B.v.set(0,0,0);}else B.v.multiplyScalar(.6);}
  else if(L.end==='catch'&&L.to){B.held=L.to;B.v.set(0,0,0);scThump(.5);}else if(L.end==='net'){scNetHit(B.p.x,B.p.y,B.p.z);B.v.multiplyScalar(.22);}
  if(L.cb){const c=L.cb;L.cb=null;c();}}
function scBallUpd(dt){const B=SCB,p=B.p;B.lp.copy(p);
  if(B.held){const D=B.held.D;D.g.updateMatrixWorld(true);scHandW(D,1,scV);scHandW(D,-1,scV2);scV.add(scV2).multiplyScalar(.5);scV.y+=.03;p.lerp(scV,Math.min(1,dt*16));B.v.set(0,0,0);}
  else if(B.fl.on){const L=B.fl;L.t+=dt*L.sp;const f=Math.min(1,L.t/L.T),e=L.lin?f:f*(1.6-.6*f);p.x=scL(L.a.x,L.b.x,e);p.z=scL(L.a.z,L.b.z,e);p.y=scL(L.a.y,L.b.y,f)+L.h*4*f*(1-f);
    if(f>=1){L.on=false;B.v.copy(p).sub(B.lp).multiplyScalar(1/Math.max(dt*L.sp,1e-3));scArrive();}}
  else if(B.own){const F=B.own,mv=Math.min(1,F.spd/1.5),off=.46+.17*Math.sin(F.dist*2.4)*mv;scV.set(F.x+Math.sin(F.yaw)*off,B.r+F.y,F.z+Math.cos(F.yaw)*off);p.lerp(scV,Math.min(1,dt*12));B.v.set(0,0,0);}
  else{B.v.y-=9.8*dt;p.addScaledVector(B.v,dt);if(p.y<B.r){p.y=B.r;if(B.v.y<-1.5)B.v.y=-B.v.y*.45;else B.v.y=0;}if(p.y<=B.r+.002){const k=Math.exp(-1.3*dt);B.v.x*=k;B.v.z*=k;}
    if(Math.abs(p.x)>38.3){p.x=Math.sign(p.x)*38.3;B.v.x*=-.3;}if(Math.abs(p.z)>56.9){p.z=Math.sign(p.z)*56.9;B.v.z*=-.3;}
    const az=Math.abs(p.z);if(az>52.6&&Math.abs(p.x)<3.5&&p.y<2.3){const bk=54.2-B.r;if(az>bk){p.z=Math.sign(p.z)*bk;B.v.z*=-.15;B.v.x*=.5;}}}
  const dx=p.x-B.lp.x,dz=p.z-B.lp.z,dl=Math.hypot(dx,dz);if(dl>1e-5){if(p.y<B.r+.08){scV.set(dz/dl,0,-dx/dl);scQ.setFromAxisAngle(scV,dl/B.r);B.q.premultiply(scQ);B.sAx.copy(scV);B.sRt=Math.min(40,dl/B.r/Math.max(dt,1e-3));}
    else{scQ.setFromAxisAngle(B.sAx,B.sRt*dt*.5);B.q.premultiply(scQ);}}
  B.mesh.position.copy(p);B.mesh.quaternion.copy(B.q);}
/* the net bulges where the ball hits it */
function scNetHit(x,y,z){const N=SCW.nets[z<0?0:1];N.t=SCS.t;N.bx=x;N.by=clamp(y,.4,2.0);scSwish();}
function scNetUpd(){for(let k=0;k<2;k++){const N=SCW.nets[k],age=SCS.t-N.t,b=age>=0&&age<2.2?Math.sin(Math.min(1,age/.18)*Math.PI/2)*Math.exp(-age*2.2)*.55:0;if(b===0&&N.b===0)continue;N.b=b;
    const pa=N.m.geometry.attributes.position.array,B0=N.base;for(let i=0;i<N.nb;i++){const x=B0[i*3],y=B0[i*3+1],e=Math.exp(-((x-N.bx)*(x-N.bx)+(y-N.by)*(y-N.by))*.6)*Math.sin(Math.PI*y/2.44);pa[i*3+2]=B0[i*3+2]+N.zs*b*e;}N.m.geometry.attributes.position.needsUpdate=true;}}
/* soft round shadows under everyone and the ball */
function scShadows(S){const st=cvs(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(.6,'rgba(0,0,0,.2)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});
  const pg=new THREE.PlaneGeometry(1,1);pg.rotateX(-Math.PI/2);SCW.shad=new THREE.InstancedMesh(pg,new THREE.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),SCFIG.n+1);
  SCW.shad.frustumCulled=false;SCW.shad.renderOrder=2;SCW.shad.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(SCW.shad);}
function scShadUpd(){const F=SCFIG.F,m=SCW.shad;for(let i=0;i<SCFIG.n;i++){const f=F[i];if(!f||!f.on){m.setMatrixAt(i,scZero);continue;}let x=f.x,z=f.z;if(f.act==='dive'){x+=f.side*(f.dv?f.dv.cs:0)*.6;}const s=f.kid?.55:(f.role==='mas'?1.15:.95);scM.makeScale(s*(f.act==='dive'?1.8:1),1,s);scM.setPosition(x,f.yT+.03,z);m.setMatrixAt(i,scM);}
  const p=SCB.p,k=clamp(1-(p.y-SCB.r)/6,.25,1);scM.makeScale(.5*k,1,.5*k);scM.setPosition(p.x,(Math.abs(p.z)<62&&Math.abs(p.x)<44?0:0)+.035,p.z);m.setMatrixAt(SCFIG.n,SCB.mesh.visible?scM:scZero);m.instanceMatrix.needsUpdate=true;}
/* fireworks over the lighthouse and the bridge */
const SCFWC=[[-50,74,-95],[-22,62,-92],[-62,66,-88],[0,70,-96],[-40,82,-100],[22,64,-92]],SCFWK=['#ff4a4a','#ffffff','#4aa0ff','#ffd23f','#ff6ad5','#5dff8a'];
function scFx(S){const n=6*90,pos=new Float32Array(n*3),col=new Float32Array(n*3),dir=new Float32Array(n*3),r=scRng(9);for(let i=0;i<n;i++){const u=r()*2-1,a=r()*6.2832,s=Math.sqrt(1-u*u),sp=.75+r()*.25;dir[i*3]=Math.cos(a)*s*sp;dir[i*3+1]=u*sp;dir[i*3+2]=Math.sin(a)*s*sp;}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pos,3));gg.setAttribute('color',new THREE.BufferAttribute(col,3));
  const dot=cvs(32,32,c=>{const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,32,32);});
  SCW.fw=new THREE.Points(gg,new THREE.PointsMaterial({map:dot,size:4.2,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));SCW.fw.userData.dir=dir;SCW.fw.visible=false;SCW.fw.frustumCulled=false;SCW.fw.renderOrder=10;S.add(SCW.fw);
  SCW.fwc=SCFWK.map(C);SCW.fwL=-9;
  /* the shapes lesson: a glowing outline of the pitch, the centre circle, and the goal mouths */
  const hm=new THREE.MeshBasicMaterial({color:C('#ffe14a'),transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});SCW.hlM=hm;
  const rb=[];[[0,-52.5,68.5,.5],[0,52.5,68.5,.5],[-34,0,.5,105.5],[34,0,.5,105.5]].forEach(q=>scPut(rb,SCG.box,'#ffffff',q[0],.06,q[1],q[2],.02,q[3]));SCW.hlRect=scMesh(rb,hm,S);
  const rg=new THREE.RingGeometry(8.85,9.45,64);rg.rotateX(-Math.PI/2);SCW.hlCirc=new THREE.Mesh(rg,hm);SCW.hlCirc.position.y=.065;S.add(SCW.hlCirc);
  const gb=[];[-1,1].forEach(zs=>{[-3.66,3.66].forEach(x=>scPut(gb,SCG.box,'#ffffff',x,1.24,zs*52.42,.22,2.5,.22));scPut(gb,SCG.box,'#ffffff',0,2.48,zs*52.42,7.54,.22,.22);});SCW.hlGoal=scMesh(gb,hm,S);
  [SCW.hlRect,SCW.hlCirc,SCW.hlGoal].forEach(m=>{m.visible=false;m.renderOrder=3;});
  /* the child's scarf (a little cloth chain that flaps), the pretzel, and Flash the Lighthouse's costume */
  const N=10,sp=new Float32Array(N*2*3),su=new Float32Array(N*2*2),idx=[];for(let i=0;i<N;i++){su[i*4]=0;su[i*4+1]=i/(N-1);su[i*4+2]=1;su[i*4+3]=i/(N-1);if(i<N-1)idx.push(i*2,i*2+1,i*2+3,i*2,i*2+3,i*2+2);}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(sp,3));sg.setAttribute('uv',new THREE.BufferAttribute(su,2));sg.setIndex(idx);
  const stx=cvs(32,256,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#1d2d5c':'#c8323a';c.fillRect(0,i*h/8,w,h/8);}c.fillStyle='#ffffff';c.fillRect(0,h*.47,w,h*.06);});
  SCW.scarf=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({map:stx,side:THREE.DoubleSide}));SCW.scarf.frustumCulled=false;SCW.scarf.visible=false;S.add(SCW.scarf);SCW.chain={n:N,p:new Float32Array(N*3),o:new Float32Array(N*3),ok:false,seg:.09};
  SCW.pretzel=new THREE.Mesh(new THREE.TorusGeometry(.065,.022,6,14),new THREE.MeshLambertMaterial({color:C('#b8742f')}));SCW.pretzel.matrixAutoUpdate=false;SCW.pretzel.visible=false;S.add(SCW.pretzel);
  const mb=[],G=SCG;[[-.32,.35,'#f4f4f0'],[.03,.3,'#c8323a'],[.33,.3,'#f4f4f0'],[.63,.3,'#c8323a'],[.93,.32,'#f4f4f0']].forEach((q,i)=>{const r0=.4-(q[0]+.32)*.06;scPut(mb,scTap(r0-.018*q[1]/.3,r0,16),q[2],0,q[0]+q[1]/2,0,1,q[1],1);});
  scPut(mb,G.cyl16,'#2b2f36',0,1.27,0,.46,.08,.46);scPut(mb,G.tor,'#2b2f36',0,1.4,0,.42,.42,1.2,Math.PI/2,0,0);scPut(mb,scTap(0,1,16),'#2b2f36',0,1.7,0,.3,.24,.3);scPut(mb,G.sph,'#2b2f36',0,1.84,0,.05,.05,.05);
  [-1,1].forEach(k=>{scPut(mb,G.sph,'#ffffff',k*.12,1.02,.31,.085,.1,.06);scPut(mb,G.sph,'#1b1b22',k*.12,1.02,.36,.04,.05,.03);});scPut(mb,G.smile,'#1b1b22',0,.9,.335,.09,.08,.08,0,0,Math.PI);
  SCW.mcost=scMesh(mb,null,S);SCW.mcost.matrixAutoUpdate=false;SCW.mcost.visible=false;
  const ml=[];scPut(ml,G.cyl16,'#ffe9a0',0,1.47,0,.24,.34,.24);SCW.mlamp=scMesh(ml,SCG.glow,S);SCW.mlamp.matrixAutoUpdate=false;SCW.mlamp.visible=false;}
function scSkyTex(){return cvs(512,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3d7fd6');g.addColorStop(.38,'#86bdf0');g.addColorStop(.5,'#d6ebfb');g.addColorStop(.52,'#b9c9b0');g.addColorStop(1,'#7f8a78');c.fillStyle=g;c.fillRect(0,0,w,h);
  const r=scRng(5);for(let i=0;i<26;i++){const x=r()*w,y=h*(.18+r()*.26),s=14+r()*30;c.fillStyle='rgba(255,255,255,.75)';for(let k=0;k<5;k++){c.beginPath();c.arc(x+(k-2)*s*.6,y+Math.sin(k*1.7)*s*.18,s*(.5+.25*Math.sin(k)),0,6.2832);c.fill();}}});}
function scBuild(){if(SCS.built)return;SCS.built=true;scGeo();const S=new THREE.Scene();S.background=C('#8fc3ef');SCW.scene=S;
  SCW.sky=new THREE.Mesh(new THREE.SphereGeometry(700,24,12),new THREE.MeshBasicMaterial({map:scSkyTex(),side:THREE.BackSide,depthWrite:false}));SCW.sky.renderOrder=-1;S.add(SCW.sky);
  S.add(new THREE.HemisphereLight(C('#dcecff'),C('#6f8a5a'),.78));const sun=new THREE.DirectionalLight(C('#fff1d6'),1.05);sun.position.set(60,120,90);S.add(sun);
  scStands(S);scCrowd(S);scNets(S);scBoards(S);scProps(S);scNorth(S);scOutside(S);scFigBuild(S);scCast();scBallBuild(S);scShadows(S);scFx(S);scHud();scBoardDraw();}
function scScene(){if(!SCS.built)scBuild();return SCW.scene;}

/* =====================================================================
   HUD (made here, so index.html is untouched)
   ===================================================================== */
function scHud(){if($('scHud'))return;const st=document.createElement('style');st.textContent=
  '#scHud{position:fixed;inset:0;pointer-events:none;z-index:4}#scHud.hide{display:none}'+
  '#sccap{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:6px 20px 6px 12px;border-radius:24px;background:rgba(255,255,255,.9);border:1px solid rgba(255,255,255,.7);box-shadow:0 8px 22px rgba(0,0,0,.35);transition:opacity .45s;opacity:0;max-width:calc(100% - 290px);width:max-content;box-sizing:border-box;pointer-events:none}'+
  '#sccap span{font-size:34px;line-height:1}#sccap b{font-size:clamp(19px,3.3vw,30px);font-weight:800;color:#1d2440;line-height:1.08}'+
  '#sccap .num{display:inline-flex;align-items:center;justify-content:center;min-width:1.25em;height:1.25em;border-radius:50%;background:#ffd23f;color:#1d2440;font-style:normal;font-weight:800}'+
  '#scact{position:fixed;right:16px;bottom:16px;width:112px;height:112px;border-radius:50%;background:#ffd23f;border:4px solid #fff;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:auto;box-shadow:0 6px 0 #0004,0 10px 18px #0004;touch-action:manipulation;-webkit-tap-highlight-color:transparent;font:inherit;z-index:5}'+
  '#scact.hide,#scdir.hide{display:none}#scact i{font-style:normal;font-size:50px;line-height:1}#scact u{text-decoration:none;font-size:17px;font-weight:800;color:#1d2440;line-height:1;margin-top:3px}#scact:active{transform:translateY(4px)}'+
  '#scdir{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:16px;pointer-events:none;z-index:5}'+
  '#scdir button{pointer-events:auto;width:108px;height:96px;border-radius:26px;border:4px solid #fff;background:#2f7fe0;color:#fff;font:inherit;font-weight:800;font-size:18px;line-height:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0;box-shadow:0 6px 0 #0004,0 10px 18px #0004;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+
  '#scdir button i{font-style:normal;font-size:40px;line-height:1}#scdir button:active{transform:translateY(4px)}#scdir button.go{animation:pulse .8s ease-in-out infinite;background:#ff9a1f}#scdir button.hide{display:none}'+
  '#scskip{left:12px;bottom:12px;width:46px;height:46px;font-size:20px;opacity:.72;pointer-events:auto;border:0;padding:0}'+
  '#scscore{position:fixed;top:17px;left:50%;transform:translateX(-50%);height:40px;padding:0 12px;border-radius:20px;background:rgba(13,21,48,.78);display:flex;align-items:center;gap:7px;color:#fff;font-weight:800;font-size:16px;box-shadow:0 3px 0 #0004;white-space:nowrap;transition:opacity .6s;opacity:0}'+
  '#scscore .l{color:#ff9aa2}#scscore .s{color:#8fe0b0}#scscore .n{display:inline-block;min-width:1.3em;text-align:center;background:#1d2d5c;border-radius:6px;padding:0 3px;color:#ffd23f}#scscore .t{font-size:12px;letter-spacing:1px;opacity:.9}'+
  '#scHud.dir #sccap{bottom:124px}'+
  '@media (orientation:portrait){#sccap{bottom:142px;max-width:calc(100% - 24px)}#scHud.dir #sccap{bottom:132px}#scscore{top:78px}#scdir{bottom:26px}#scact{bottom:20px;right:auto;left:50%;margin-left:-56px}}'+
  '@media (orientation:landscape) and (max-height:430px){#scact{width:92px;height:92px}#scact i{font-size:40px}#scact u{font-size:14px}#sccap{bottom:12px;max-width:calc(100% - 250px)}#sccap b{font-size:21px}#sccap span{font-size:28px}#sccap .num{font-size:22px}'+
    '#scdir button{width:96px;height:80px}#scdir button i{font-size:34px}#scHud.dir #sccap{bottom:104px}}'+
  '@media (orientation:landscape) and (max-width:700px){#scscore{font-size:12px;padding:0 8px;height:32px;top:22px;gap:5px}#scscore .t{font-size:10px}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='scHud';h.className='hide';
  h.innerHTML='<div id="scscore"></div><div id="sccap"></div><button class="hide" id="scact" aria-label="Tap"><i></i><u></u></button>'+
    '<div id="scdir" class="hide"><button id="scdL" aria-label="Left"><i>⬅️</i>LEFT</button><button id="scdM" aria-label="Middle"><i>⬆️</i>MIDDLE</button><button id="scdR" aria-label="Right"><i>➡️</i>RIGHT</button></div>'+
    '<button class="rb" id="scskip" aria-label="Skip to the next part">⏭</button>';document.body.appendChild(h);
  $('scact').onclick=()=>{audioInit();const a=SCS.act;if(a&&a.fn&&(a.k==='free'||a.k==='go'||a.k==='kick'))a.fn();};
  [['scdL',-1],['scdM',0],['scdR',1]].forEach(q=>{$(q[0]).onclick=()=>{audioInit();const a=SCS.act;if(a&&a.fn&&(a.k==='dir2'||a.k==='dir3'))a.fn(q[1]);};});
  $('scskip').onclick=()=>{audioInit();scSkip();};}
function scActSet(a){SCS.act=a;const k=a?a.k+a.e+a.w:'';if(k===SCS.actK)return;SCS.actK=k;const e=$('scact'),d=$('scdir'),dir=!!a&&(a.k==='dir2'||a.k==='dir3');
  e.classList.toggle('hide',!a||dir);if(a&&!dir){e.firstChild.textContent=a.e;e.lastChild.textContent=a.w;e.setAttribute('aria-label',a.w);e.classList.toggle('pulse',a.k!=='free');}
  d.classList.toggle('hide',!dir);$('scHud').classList.toggle('dir',dir);$('scdM').classList.toggle('hide',!a||a.k!=='dir3');['scdL','scdM','scdR'].forEach(id=>$(id).classList.remove('go'));}
function scDirHint(side){['scdL','scdM','scdR'].forEach((id,i)=>$(id).classList.toggle('go',i-1===side));}
function scCapNow(e,w,ms){const b=$('sccap');if(!b||!SCS.on)return;b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;clearTimeout(SCS.capT);SCS.capT=setTimeout(()=>{b.style.opacity=0;},ms||3800);}
const scCap=capQueue(scCapNow,2100);
function scCapOff(){scCap.flush();clearTimeout(SCS.capT);const b=$('sccap');if(b)b.style.opacity=0;}
function scCue(k,now){const q=SCL[k];if(!q||!SCS.on)return;if(now){scCap.flush();scCapNow(q[0],q[1],2600);}else scCap(q[0],q[1],3800);if(q[2])say(q[2]);}
function scScoreHud(){const show=SCS.bi>=4,k=(show?1:0)+'|'+SCS.sL+'|'+SCS.sS+'|'+SCS.stat;if(k===SCS.hudK)return;SCS.hudK=k;const e=$('scscore');e.style.opacity=show?1:0;
  e.innerHTML='<span class="l">LIGHTHOUSES</span><span class="n">'+SCS.sL+'</span><span class="n">'+SCS.sS+'</span><span class="s">SEAGULLS</span>'+(SCS.stat?'<span class="t">'+SCS.stat+'</span>':'');
  const sk=SCS.sL+'|'+SCS.sS+'|'+SCS.stat;if(sk!==SCS.sbK){SCS.sbK=sk;scBoardDraw();}}

/* ---------- sounds ---------- */
function scWhistle(n){if(!AC||scQuiet())return;n=n||1;for(let i=0;i<n;i++){const w=i*.45,L=(i===n-1&&n>1)?.8:.3;tone(2350,L,'sine',.11,w);tone(2470,L,'sine',.06,w);}}
function scThump(v){if(!AC||scQuiet())return;v=v||1;tone(95,.14,'sine',.3*v);puff(.12*v,.07,500);}
function scSwish(){if(!AC||scQuiet())return;puff(.16,.5,2600);}
function scClapS(n){if(!AC||scQuiet())return;for(let i=0;i<(n||3);i++)puff(.13,.06,1600+i*300);}
function scBoom(){if(!AC||scQuiet())return;puff(.45,1.1,240);tone(62,.6,'sine',.2);}
function scBeep(){if(!AC||scQuiet())return;tone(1480,.12,'square',.05);tone(1975,.16,'square',.05,.13);}
function scBedOn(){if(!AC||!noiseBuf||SCS.bed)return;SCS.bus=AC.createGain();SCS.bus.gain.value=1;SCS.bus.connect(master);const n=AC.createBufferSource(),f=AC.createBiquadFilter(),f2=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;n.loop=true;
  f.type='bandpass';f.frequency.value=700;f.Q.value=.6;f2.type='lowpass';f2.frequency.value=2400;g.gain.value=0;n.connect(f);f.connect(f2);f2.connect(g);g.connect(SCS.bus);n.start();SCS.bed={n,f,g,v:-1};}
function scBedSet(v){const b=SCS.bed;if(!b)return;v=scQuiet()?0:v;if(Math.abs(v-b.v)<.008)return;b.v=v;const t=AC.currentTime;b.g.gain.setTargetAtTime(v,t,.35);b.f.frequency.setTargetAtTime(600+900*clamp(v*4,0,1),t,.35);}
function scBedOff(){if(SCS.bed){try{SCS.bed.n.stop();}catch(e){}SCS.bed=null;}if(SCS.bus){try{SCS.bus.gain.value=0;SCS.bus.disconnect();}catch(e){}SCS.bus=null;}}
function scCheer(lv,dur){SCS.chT=lv;SCS.chUntil=SCS.t+(dur||3);}

/* =====================================================================
   PEOPLE MOVING: steering with no overlaps, the free players drift with the play
   ===================================================================== */
function scClr(F){F.act='';F.scr=false;F.fix=false;F.pose='';F.cele=0;F.face='auto';F.vx=F.vz=0;F.acc=10;F.dv=null;F.ak=null;F.sitT=0;}
function scTele(F,x,z,yaw){scClr(F);F.x=F.tx=x;F.z=F.tz=z;if(yaw!=null)F.yaw=yaw;F.on=true;F.ag=true;F.y=F.yT=0;F.spd=0;}
function scPin(F,x,z,yaw){scTele(F,x,z,yaw);scTo(F,x,z,3);}
function scTo(F,x,z,v){F.scr=true;F.tx=x;F.tz=z;if(v)F.vmax=v;}
function scAt(F,x,z,r){return Math.hypot(F.x-x,F.z-z)<(r||.4);}
function scOutY(x,z){if(z<-150.85)return 1.0;if(z<-143&&z>-149.2&&Math.abs(x)<70)return .3;if(z>-141&&z<-101&&Math.abs(x)<55)return .05;return 0;}
function scDrift(f,press){const B=SCB.p,t=SCS.t;f.vmax=3.4;f.face='auto';
  if(f.role==='gk'){const s=f.team==='L'?1:-1;f.tx=clamp(B.x*.1,-2.2,2.2);f.tz=s*51.2;f.vmax=2.5;return;}
  if(f.role==='ref'){f.tx=clamp(B.x-10,-30,30);f.tz=clamp(B.z+8,-44,44);f.vmax=4.8;return;}
  if(press){const s=f.team==='L'?1:-1;f.tx=B.x-Math.sign(B.x||1)*1.5;f.tz=B.z+s*1.8;f.vmax=7.2;return;}
  if(SCS.fm==='home'){f.tx=f.hx;f.tz=f.hz;f.vmax=4.2;return;}
  f.tx=clamp(f.hx*.8+B.x*.35+Math.sin(t*.37+f.ph)*1.6,-31,31);f.tz=clamp(f.hz*.55+B.z*.6+Math.cos(t*.29+f.ph*1.3)*1.4,-49,49);}
function scAgents(dt){const F=SCFIG.F,n=F.length,B=SCB.p;let presser=null;
  if(SCS.press&&SCB.own&&SCB.own.team){let bd=1e9;const ot=SCB.own.team==='L'?SCX.S:SCX.L;for(let i=1;i<11;i++){const f=ot[i];if(f.scr||!f.on)continue;const d=(f.x-B.x)*(f.x-B.x)+(f.z-B.z)*(f.z-B.z);if(d<bd){bd=d;presser=f;}}}
  for(let i=0;i<n;i++){const f=F[i];f.px=f.x;f.pz=f.z;if(!f.on||!f.ag||f.fix)continue;
    if(!f.scr&&(f.team||f.role==='ref'))scDrift(f,presser===f);
    const still=f.act==='kick'||f.act==='dive'||f.act==='head';const dx=f.tx-f.x,dz=f.tz-f.z,d=Math.hypot(dx,dz),sp=still||d<.04?0:Math.min(f.vmax,d*1.8);
    let wx=d>1e-4?dx/d*sp:0,wz=d>1e-4?dz/d*sp:0;
    for(let j=0;j<n;j++){if(j===i)continue;const g=F[j];if(!g.on||!g.ag)continue;const ex=f.x-g.x,ez=f.z-g.z,e2=ex*ex+ez*ez,R=f.r+g.r+.3;if(e2<R*R&&e2>1e-6){const e=Math.sqrt(e2),k=(R-e)/R*3.2;wx+=ex/e*k;wz+=ez/e*k;}}
    const ax=wx-f.vx,az=wz-f.vz,al=Math.hypot(ax,az),mx=(f.acc||10)*dt,s=al>mx?mx/al:1;f.vx+=ax*s;f.vz+=az*s;if(still){f.vx*=.8;f.vz*=.8;}f.x+=f.vx*dt;f.z+=f.vz*dt;}
  /* nobody passes through anybody: push apart any pair that is too close (a fixed body does not move) */
  for(let i=0;i<n;i++){const a=F[i];if(!a.on||!a.ag)continue;for(let j=i+1;j<n;j++){const b=F[j];if(!b.on||!b.ag||(a.fix&&b.fix))continue;const ex=b.x-a.x,ez=b.z-a.z,R=a.r+b.r,e2=ex*ex+ez*ez;if(e2<R*R){const e=Math.sqrt(e2)||1e-3,p=R-e,ka=a.fix?0:b.fix?1:.5,kb=1-ka;a.x-=ex/e*p*ka;a.z-=ez/e*p*ka;b.x+=ex/e*p*kb;b.z+=ez/e*p*kb;}}}
  for(let i=0;i<n;i++){const f=F[i];if(!f.on)continue;const mvx=f.x-f.px,mvz=f.z-f.pz,sp=Math.hypot(mvx,mvz)/Math.max(dt,1e-4);f.spd+=(Math.min(sp,9)-f.spd)*Math.min(1,dt*10);f.dist+=f.spd*dt;
    if(f.role==='kid'||f.role==='ad'||f.role==='fan')f.yT=SCS.inside?scProfY(-42-f.x,Math.abs(f.z-SCAZ)<.6):scOutY(f.x,f.z);
    if(f.act==='dive'||f.fix)continue;let want=f.yaw;
    if(f.face==='pt')want=Math.atan2(f.lx-f.x,f.lz-f.z);else if(f.spd>.7&&Math.hypot(f.vx,f.vz)>.5)want=Math.atan2(f.vx,f.vz);else if(f.team||f.role==='ref')want=Math.atan2(B.x-f.x,B.z-f.z);
    const dw=scWrap(want-f.yaw),mr=(f.act==='kick'?11:7)*dt;f.yaw+=clamp(dw,-mr,mr);}}

/* ---------- actions: kick, header, dive ---------- */
function scKick(F,x,y,z,T,h,end,to,lin,cb,onFire){F.act='kick';F.at=0;F.ak={done:false,x,y,z,T,h,end,to,lin,cb,onFire};F.face='pt';F.lx=x;F.lz=z;}
function scKickFire(F){const k=F.ak;scThump(1);scFly(k.x,k.y,k.z,k.T,k.h,k.end,k.to,k.lin,k.cb);if(k.onFire)k.onFire();}
function scHead(F,x,y,z,T,end,to,cb){F.act='head';F.at=0;F.ak={done:false,x,y,z,T,end,to,cb};}
function scDive(F,side,th,sh){F.act='dive';F.at=0;F.side=side;F.dv={th,sh,cs:0};}
function scDiveUpd(F){const v=F.dv,a=F.at,D=F.D;let th,shf,lift;
  if(a<.42){const e=ss(0,.42,a);th=v.th*e;shf=v.sh*e;lift=.12*Math.sin(Math.PI*e);}
  else if(a<1.0){const e=ss(.42,1,a);th=scL(v.th,1.48,e);shf=v.sh+.25*e;lift=.17*e;}
  else if(a<1.9){th=1.48;shf=v.sh+.25;lift=.17;}
  else if(a<2.7){const e=ss(1.9,2.7,a);th=1.48*(1-e);shf=v.sh+.25;lift=.17*(1-e);}
  else{F.x+=F.side*(v.sh+.25);F.px+=F.side*(v.sh+.25);F.act='';v.cs=0;D.g.position.x=F.x;return;}
  v.cs=shf;scDivePose(F,th,shf,lift);if(a>1.9){const k=Math.sin(Math.PI*ss(1.9,2.7,a));D.kP.rotation.x+=1.1*k;D.kM.rotation.x+=1.1*k;D.lP.rotation.x-=.6*k;D.lM.rotation.x-=.6*k;}
  if(SCB.held===F&&a>.55){scIK(D,1,.1,.34,.3,.7,-.4,0);scIK(D,-1,-.1,.34,.3,-.7,-.4,0);}}

/* ---------- every pose, every frame ---------- */
function scPoseAll(dt){const F=SCFIG.F,t=SCS.t,B=SCB.p;for(let i=0;i<F.length;i++){const f=F[i];if(!f.on)continue;const D=f.D;f.y+=(f.yT-f.y)*Math.min(1,dt*12);
    D.g.position.set(f.x,f.y,f.z);D.g.rotation.set(0,f.yaw,0);scRest(D);if(f.act)f.at+=dt;
    if(f.act==='kick'){const k=f.at/SCKD;if(!f.ak.done&&f.at>=SCKC){f.ak.done=true;scKickFire(f);}if(k>=1){f.act='';f.face='auto';}else{scKickPose(D,k);continue;}}
    else if(f.act==='head'){const k=f.at/.8;if(!f.ak.done&&k>=.5){f.ak.done=true;const a=f.ak;scThump(.6);scFly(a.x,a.y,a.z,a.T,0,a.end,a.to,true,a.cb);}if(k>=1)f.act='';else{scHeadPose(D,k);continue;}}
    else if(f.act==='dive'){scDiveUpd(f);if(f.act)continue;}
    if(f.role==='kid'||f.role==='ad'){scFanPose(f,t,dt);continue;}
    if(f.role==='mas'&&f.spd<.6){const s=Math.abs(Math.sin(t*5));D.g.position.y+=.12*s;D.g.rotation.y+=Math.sin(t*2.5)*.5;D.aP.rotation.z=2.2+.6*Math.sin(t*5);D.aM.rotation.z=-2.2-.6*Math.sin(t*5+1.6);D.lP.rotation.x=-.3*s;D.kP.rotation.x=.6*s;continue;}
    if(f.cele){if(f.spd>1){scGait(D,f.dist,f.spd);D.aP.rotation.set(.1,0,1.45);D.aM.rotation.set(.1,0,-1.45);D.eP.rotation.x=D.eM.rotation.x=-.1;}else{D.g.position.y+=.28*Math.abs(Math.sin(t*6+f.ph));scArmsUp(D,1,t+f.ph);}continue;}
    scGait(D,f.dist,f.spd);
    if(f.spd<.35){if(f.role==='gk'&&Math.hypot(B.x-f.x,B.z-f.z)<32&&SCB.held!==f)scReady(D,.6);else{D.torso.rotation.x+=.02*Math.sin(t*1.7+f.ph);D.aP.rotation.z=.12+.03*Math.sin(t*1.3+f.ph);D.aM.rotation.z=-.12-.03*Math.sin(t*1.3+f.ph);}}
    if(SCB.held===f){scIK(D,1,.1,.34,.3,.7,-.4,0);scIK(D,-1,-.1,.34,.3,-.7,-.4,0);}
    if(f.pose==='shake'){const near=scShakeNear(f);scIK(D,-1,-.24,.24+(near?.04*Math.sin(t*16):0),.36,-.6,-.5,0);}
    else if(f.pose==='whistle'&&t-SCS.whT<1.4){scIK(D,-1,-.04,SCD.T+.17,.16,-.7,-.3,0);}
    else if(f.pose==='hello'){D.aM.rotation.z=-2.5;D.aM.rotation.x=.35*Math.sin(t*8+f.ph);D.eM.rotation.x=-.4;}
    if(f.team||f.role==='ref'){const a=clamp(scWrap(Math.atan2(B.x-f.x,B.z-f.z)-f.yaw),-1.1,1.1);D.head.rotation.y=a*.7;}}}
function scShakeNear(f){const T=f.team==='L'?SCX.S:SCX.L;for(let i=0;i<11;i++){const g=T[i];if(Math.abs(g.x-f.x)<1.1&&Math.abs(g.z-f.z)<1.6)return true;}return false;}
/* the child and the grown-up: walking hand in hand, sitting, clapping, waving the scarf, stretching, snacking, standing for the wave */
function scFanPose(f,t,dt){const D=f.D,kid=f===SCX.kid,A=kid?SCS.kidA:SCS.adA,tap=t-SCS.kidTap<1.5;
  let st=0;if(SCS.wvA>.05){const d=scWrap(SCS.wvNow-SCS.wvAng);st=Math.exp(-d*d*10)*SCS.wvA;}if(A==='stand'&&tap)st=1;
  f.sit+=((f.sitT||0)*(1-(st>.35?1:0))-f.sit)*Math.min(1,dt*4);const k=f.sit;
  if(k>.001){D.g.position.y=scL(f.y,f.seatY,k);scSit(D,k);}
  if(f.spd>.05&&k<.5)scGait(D,f.dist,f.spd);
  if(st>.35){scArmsUp(D,1,t*1.3+(kid?0:1));return;}
  /* hand in hand while walking */
  if(f!==SCX.mom&&SCX.kid.on&&SCX.ad.on&&!SCX.kid.fix&&!SCX.ad.fix&&Math.hypot(SCX.kid.x-SCX.ad.x,SCX.kid.z-SCX.ad.z)<1.35){const K=SCX.kid,G=SCX.ad,gx=(K.x+G.x)/2,gz=(K.z+G.z)/2,gy=Math.max(K.y,G.y)+.78;scIKW(D,kid?1:-1,gx,gy,gz,kid?.4:-.4,-.5,-.2);}
  if(A==='wave'&&kid){const w=tap?1:.45,s=Math.sin(t*(tap?11:6));scIK(D,-1,-.1+.26*s*w,SCD.T+.3+.25*w,.12,-.5,.3,0);return;}
  if(A==='clap'&&(tap||!kid||Math.sin(t*.9)>.2)){scClapPose(D,t+(kid?0:.3),1);return;}
  if(A==='hello'&&kid&&tap){D.aM.rotation.z=-2.6;D.aM.rotation.x=.35*Math.sin(t*9);D.eM.rotation.x=-.5;return;}
  if(A==='cheer'){scArmsUp(D,1,t+(kid?0:1.3));D.g.position.y+=.06*Math.abs(Math.sin(t*6+(kid?0:1)));return;}
  if(A==='stretch'){const e=tap?1:.85;D.aP.rotation.z=3.0*e;D.aM.rotation.z=-3.0*e;D.eP.rotation.x=D.eM.rotation.x=0;D.torso.rotation.z=.08*Math.sin(t*1.5);return;}
  if(A==='toes'){const e=.5+.5*Math.sin(t*1.6);D.torso.rotation.x=.55+.5*e;D.aP.rotation.x=-.5-.5*e;D.aM.rotation.x=-.5-.5*e;D.eP.rotation.x=D.eM.rotation.x=-.1;return;}
  if(A==='eat'&&kid){const e=.5+.5*Math.sin(t*2.2);scIK(D,1,.02,SCD.T-.08+.28*e,.24-.06*e,.6,-.5,0);return;}
  if(k>.5){D.aP.rotation.x=-.75;D.aM.rotation.x=-.75;D.eP.rotation.x=-.55;D.eM.rotation.x=-.55;}}
/* things held: the scarf (a cloth chain pinned to the child's right hand), the pretzel, the mascot's costume */
const scPM=new THREE.Matrix4().compose(new V3(0,-.36,.05),new THREE.Quaternion().setFromEuler(new THREE.Euler(1.2,0,0)),new V3(1.7,1.7,1.7));
function scAttach(dt){const K=SCX.kid;
  if(SCW.scarf.visible&&K.on){const ch=SCW.chain,n=ch.n,p=ch.p,o=ch.o;scHandW(K.D,-1,scV);
    if(!ch.ok){for(let i=0;i<n;i++){p[i*3]=o[i*3]=scV.x;p[i*3+1]=o[i*3+1]=scV.y-i*ch.seg*.7;p[i*3+2]=o[i*3+2]=scV.z+i*ch.seg*.7;}ch.ok=true;}
    const h=Math.min(dt,1/30),g=-9.8*h*h,fl=K.yT+.03;
    for(let i=1;i<n;i++){const j=i*3;for(let c=0;c<3;c++){const cur=p[j+c],v=(cur-o[j+c])*.965;o[j+c]=cur;p[j+c]=cur+v+(c===1?g:0);}}
    p[0]=scV.x;p[1]=scV.y;p[2]=scV.z;
    for(let it=0;it<4;it++)for(let i=0;i<n-1;i++){const a=i*3,b=a+3,dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-4,e=(d-ch.seg)/d;
      if(i===0){p[b]-=dx*e;p[b+1]-=dy*e;p[b+2]-=dz*e;}else{p[a]+=dx*e*.5;p[a+1]+=dy*e*.5;p[a+2]+=dz*e*.5;p[b]-=dx*e*.5;p[b+1]-=dy*e*.5;p[b+2]-=dz*e*.5;}}
    for(let i=1;i<n;i++)if(p[i*3+1]<fl)p[i*3+1]=fl;
    const pa=SCW.scarf.geometry.attributes.position.array,fx=Math.sin(K.yaw),fz=Math.cos(K.yaw),w=.065;
    for(let i=0;i<n;i++){const j=i*3,a=Math.max(0,i-1)*3,b=Math.min(n-1,i+1)*3,tx=p[b]-p[a],ty=p[b+1]-p[a+1],tz=p[b+2]-p[a+2];let sx=ty*fz,sy=tz*fx-tx*fz,sz=-ty*fx;const sl=Math.hypot(sx,sy,sz)||1;sx/=sl;sy/=sl;sz/=sl;
      pa[i*6]=p[j]-sx*w;pa[i*6+1]=p[j+1]-sy*w;pa[i*6+2]=p[j+2]-sz*w;pa[i*6+3]=p[j]+sx*w;pa[i*6+4]=p[j+1]+sy*w;pa[i*6+5]=p[j+2]+sz*w;}
    SCW.scarf.geometry.attributes.position.needsUpdate=true;}
  if(SCW.pretzel.visible){SCW.pretzel.matrix.multiplyMatrices(K.D.eP.matrixWorld,scPM);SCW.pretzel.matrixWorldNeedsUpdate=true;}
  const M=SCX.mas,mv=M.on;SCW.mcost.visible=SCW.mlamp.visible=mv;if(mv){SCW.mcost.matrix.copy(M.D.torso.matrixWorld);SCW.mlamp.matrix.copy(M.D.torso.matrixWorld);SCW.mcost.matrixWorldNeedsUpdate=SCW.mlamp.matrixWorldNeedsUpdate=true;}}

/* =====================================================================
   THE STORY: beats made of steps. A step is a function (u = seconds in this step, dt) that returns true when done.
   Steps are made when a beat starts (never per frame). Each beat's set(snap) can also build its starting picture
   from nothing, so the grown-up's skip button can jump to any beat.
   ===================================================================== */
const scW=s=>u=>u>=s;
const scDo=fn=>()=>{fn();return true;};
const scC=k=>()=>{scCue(k);return true;};
const scU=(fn,mx)=>u=>fn()||u>=(mx||20);
const scSh=(n,k,cut)=>()=>{SCS.shot=n;SCS.shotK=k||2.4;if(cut){SCS.snap=true;if(typeof camDip==='function')camDip();}return true;};
function scFreeStep(e,w,dur,fn){let on=false;return u=>{if(!on){on=true;scActSet({k:'free',e,w,fn});}if(u>=dur){scActSet(null);return true;}return false;};}
function scGoStep(e,w,mx,fn,rem){let on=false,said=false,tap=false;return u=>{if(!on){on=true;scActSet({k:'go',e,w,fn:()=>{tap=true;}});}if(rem&&!said&&u>mx*.55){said=true;scCue(rem);}if(tap||u>=mx){scActSet(null);fn();return true;}return false;};}
function scPath(F,pts,v){let i=0;F.scr=true;F.vmax=v;F.tx=pts[0][0];F.tz=pts[0][1];SCS.bg.push(()=>{if(!F.on)return true;if(Math.hypot(F.x-F.tx,F.z-F.tz)<.35){i++;if(i>=pts.length)return true;F.tx=pts[i][0];F.tz=pts[i][1];}return false;});}
/* a pass: the receiver runs to the spot, the passer kicks when he has the ball; done when the receiver has it */
function scPass(from,to,x,z,T,h){let ph=0,t=0;return (u,dt)=>{t+=dt;
  if(ph===0){scTo(to,x,z,Math.max(to.vmax,5));to.face='auto';from.scr=true;from.tx=from.x;from.tz=from.z;ph=1;}
  if(ph===1){if(SCB.own===from||SCB.held===from||t>3){if(SCB.own!==from&&SCB.held!==from)scBallAt(from.x+Math.sin(from.yaw)*.5,from.z+Math.cos(from.yaw)*.5);scKick(from,x,SCB.r,z,T,h||0,'own',to,!!h);ph=2;t=0;}return false;}
  if(SCB.own===to){from.scr=false;return true;}if(t>T+3){scBallAt(to.x,to.z);SCB.own=to;from.scr=false;return true;}return false;};}
function scDrib(F,x,z,v){let st=false;return ()=>{if(!st){st=true;F.scr=true;F.tx=x;F.tz=z;F.vmax=v;F.acc=8;F.face='auto';}return Math.hypot(F.x-x,F.z-z)<.45;};}
function scWhistleNow(n){scWhistle(n);SCS.whT=SCS.t;SCX.ref.pose='whistle';}
function scGoal(team){if(team==='L')SCS.sL++;else SCS.sS++;if(team==='L'){scCheer(1,5);addStar(1);confetti();snd.fanfare();SCS.kidA='cheer';SCS.adA='cheer';SCS.kidTap=SCS.t;}else{scCheer(.5,3);scClapS(5);}}
function scCele(F,team){const T=team==='L'?SCX.L:SCX.S,sx=F.x<0?-1:1,ex=clamp(F.x+sx*8,-30,30),ez=clamp(F.z+(team==='L'?4:-4),-46,46);scTo(F,ex,ez,6);F.cele=1;SCS.kf=F;let n=0;
  for(let i=1;i<11&&n<4;i++){const g=T[i];if(g===F||Math.hypot(g.x-F.x,g.z-F.z)>30)continue;scTo(g,ex+(n%2?1.4:-1.4),ez+(n<2?1.3:-1.3),6);g.cele=1;n++;}SCS.shot='cele';SCS.shotK=1.8;}
function scCeleOff(){SCFIG.F.forEach(f=>{if(f.cele){f.cele=0;f.scr=false;}});}
/* the child's KICK: a team-mate passes the ball in; tap KICK any time it is coming (or waiting under the foot).
   A very early tap on the first try sends it wide ("Try again!") and the play is set up again; the second try always works. */
function scKickStep(o){const S={ph:0,t:0,tap:false,good:true,tries:0,kAt:0,said:false,rem:false,k:0,mc:false};
  const tapFn=()=>{if((S.ph!==2)||S.tap)return;S.tap=true;const L=SCB.fl,r=(L.on&&L.to===o.F)?(L.T-L.t)/Math.max(.01,L.sp):0;S.good=S.tries>0||r<1.45;S.kAt=S.t+Math.max(0,r-SCKC+.03);scActSet(null);if(AC)tone(660,.1,'triangle',.08);};
  return (u,dt)=>{S.t+=dt;
    if(S.ph===0){if(S.tries>0){o.reset();SCS.snap=true;if(typeof camDip==='function')camDip();}S.tap=false;S.ph=1;S.t=0;SCS.kf=o.F;SCS.ktx=o.good[0];SCS.ktz=o.good[2];SCS.shot='behind';SCS.shotK=2.2;return false;}
    if(S.ph===1){if(S.t<.5||(SCB.own!==o.from&&S.t<3))return false;scKick(o.from,o.inP[0],SCB.r,o.inP[1],o.inT,0,'own',o.F);S.ph=2;S.t=0;S.k=0;scActSet({k:'kick',e:'⚽',w:'KICK!',fn:tapFn});if(!S.said){S.said=true;scCue(o.cue);}return false;}
    if(S.ph===2){if(S.tap){S.ph=3;return false;}if(SCB.own===o.F){S.k+=dt;if(S.k>6&&!S.rem){S.rem=true;scCue('waitk');}if(S.k>14)tapFn();}return false;}
    if(S.ph===3){if(S.t<S.kAt)return false;const g=S.good?o.good:o.wide;scKick(o.F,g[0],g[1],g[2],g[3],g[4],g[5],g[6],g[7],null,S.good?o.onFire:null);S.ph=4;S.t=0;return false;}
    if(S.ph===4){if(S.good)return S.t>.5&&!SCB.fl.on&&o.F.act!=='kick';if(S.t>.9&&!S.mc){S.mc=true;scCue('miss');}if(S.t>3.6){S.mc=false;S.tries++;S.ph=0;S.rem=false;}return false;}
    return false;};}
/* the child is the goalie: the shot comes slowly, stops in the air, and waits for the right side to be tapped */
function scGoalieStep(){const sh=SCX.S[9],gk=SCX.L[0],S={ph:0,t:0,side:SCS.gside||1,ok:false,wrongT:-9,rem:false,k:0,said:false};
  const tapFn=s=>{if(S.ph!==2||S.ok)return;if(s===S.side){S.ok=true;scCue(S.side<0?'L':'R',true);scActSet(null);const L=SCB.fl;L.sp=Math.max(L.sp,(L.T-L.t)/.48);const th=Math.acos(.95/2.0);scDive(gk,S.side,th,Math.max(0,Math.abs(S.side*2.5-gk.x)-2.0*Math.sin(th)));}
    else if(SCS.t-S.wrongT>1.6){S.wrongT=SCS.t;scCue('other',true);scDirHint(S.side);}};
  return (u,dt)=>{S.t+=dt;
    if(S.ph===0){SCS.shot='goalcam';SCS.shotK=2;scTo(gk,0,51.2,2);gk.face='pt';gk.lx=sh.x;gk.lz=sh.z;scKick(sh,S.side*2.5,.95,51.2,3.0,.35,'catch',gk,true,null);S.ph=1;S.t=0;return false;}
    if(S.ph===1){if(SCB.fl.on&&SCB.fl.to===gk){S.ph=2;S.t=0;scActSet({k:'dir2',e:'',w:'',fn:tapFn});scCue('goaliego');}return false;}
    if(S.ph===2){const L=SCB.fl;if(!S.ok&&L.on&&L.t/L.T>=.55)L.sp=0;
      if(!S.ok){S.k+=dt;if(S.k>7&&!S.rem){S.rem=true;scCue('goaliego');scDirHint(S.side);}if(S.k>16)tapFn(S.side);}
      if(SCB.held===gk&&!S.said){S.said=true;scCue('save');addStar(1);scCheer(1,4);SCS.kidA='cheer';SCS.adA='cheer';SCS.kidTap=SCS.t;}
      return S.said&&gk.act===''&&S.t>1;}
    return false;};}
/* the penalty: pick LEFT, MIDDLE or RIGHT; the first try may be saved, the next always goes in */
function scPenReset(){const K=SCX.L[9],G=SCX.S[0];scTele(K,.9,-37.6,Math.PI);scTo(K,.9,-37.6,3);K.face='pt';K.lx=0;K.lz=-52;scTele(G,0,-51.6,0);scTo(G,0,-51.6,2);scBallAt(0,-41.5);SCB.mesh.visible=true;}
function scPenStep(){const K=SCX.L[9],G=SCX.S[0],S={ph:0,t:0,tries:0,side:0,save:false,dv:false,rem:false,said:false};
  const tapFn=s=>{if(S.ph!==1)return;S.side=s;S.save=S.tries===0&&Math.random()<.6;scActSet(null);scCue(s<0?'L':s>0?'R':'M',true);scTo(K,.28,-40.8,3.6);K.face='pt';K.lx=0;K.lz=-52;S.ph=2;S.t=0;};
  return (u,dt)=>{S.t+=dt;
    if(S.ph===0){if(S.tries>0){scPenReset();SCS.snap=true;if(typeof camDip==='function')camDip();}SCS.shot='pen';SCS.shotK=2;scActSet({k:'dir3',e:'',w:'',fn:tapFn});if(S.tries===0)scCue('pick');S.ph=1;S.t=0;S.rem=false;return false;}
    if(S.ph===1){if(S.t>8&&!S.rem){S.rem=true;scCue('pick');scDirHint(0);}if(S.t>18)tapFn(1);return false;}
    if(S.ph===2){if(scAt(K,.28,-40.8,.2)||S.t>2.4){const s=S.side;let x,y,z,end,to;if(S.save){x=s*2.3;y=s?.95:1.15;z=-51.55;end='catch';to=G;}else{x=s*2.65;y=s?.75:1.3;z=-53.9;end='net';to=null;}
        scKick(K,x,y,z,.78,.12,end,to,true,null);S.ph=3;S.t=0;S.dv=false;S.tx=x;S.ty=y;}return false;}
    if(S.ph===3){if(!S.dv&&S.t>=SCKC+.3){S.dv=true;const s=S.side;if(S.save){if(s!==0){const th=Math.acos(clamp(S.ty/2,0,1));scDive(G,s,th,Math.max(0,Math.abs(S.tx)-2.0*Math.sin(th)));}}
        else{const gs=s===0?(Math.random()<.5?-1:1):-s;scDive(G,gs,1.0,.6);}}
      if(S.t>1.5&&!SCB.fl.on){if(!S.save)return true;if(!S.said){S.said=true;scCue('saved');S.t2=S.t;}if(S.t-S.t2>2.6){S.said=false;S.tries++;S.ph=0;}}return false;}
    return false;};}
/* a Lighthouses cross headed at goal (the goalie dives and catches it), and plain shots for the watch-along */
function scCrossStep(){const C5=SCX.L[5],N9=SCX.L[9],G=SCX.S[0],S={ph:0,t:0};const hx=-.6,hz=-46.3;
  return (u,dt)=>{S.t+=dt;
    if(S.ph===0){if(SCB.own!==C5&&S.t<2)return false;const dx=hx-SCB.p.x,dz=hz-SCB.p.z,l=Math.hypot(dx,dz);scTo(N9,hx+dx/l*.3,hz+dz/l*.3,7);N9.face='pt';N9.lx=SCB.p.x;N9.lz=SCB.p.z;
      scKick(C5,hx,2.06,hz,1.5,3.2,'',null,true,null,()=>{scCue('up');});S.ph=1;S.t=0;return false;}
    if(S.ph===1){const L=SCB.fl;if(L.on&&L.end===''&&(L.T-L.t)<=.42){N9.face='pt';N9.lx=0;N9.lz=-52;scHead(N9,1.9,1.35,-51.6,.75,'catch',G,()=>{scCue('dive');scCheer(.6,3);});S.ph=2;S.t=0;}return false;}
    if(S.ph===2){if(!S.c1&&S.t>.4){S.c1=true;scCue('head');}if(!S.dv&&S.t>.4+.3){S.dv=true;const th=Math.acos(1.35/2);scDive(G,1,th,Math.max(0,1.9-2.0*Math.sin(th)));setTimeout(()=>{if(SCS.on)scCue('down');},350);}
      return S.dv&&SCB.held===G&&G.act==='';}
    return false;};}
function scShootStep(F,x,y,z,T,gk,gs){let ph=0,t=0,dv=false;return (u,dt)=>{t+=dt;if(ph===0){scKick(F,x,y,z,T,.1,'net',null,true,null);ph=1;t=0;return false;}if(!dv&&t>=SCKC+.12){dv=true;scDive(gk,gs,1.0,.6);}return t>1.2&&!SCB.fl.on;};}

/* ---------- the beats ---------- */
function scAllOff(){SCX.L.forEach(f=>f.on=false);SCX.S.forEach(f=>f.on=false);SCX.ref.on=false;SCX.mas.on=false;}
function scFansOff(){SCX.fans.forEach(f=>f.on=false);}
function scForm(kick){SCS.fm='home';SCX.L.forEach(F=>scTele(F,F.hx,F.hz,Math.PI));SCX.S.forEach(F=>scTele(F,F.hx,F.hz,0));
  if(kick==='S'){scTele(SCX.L[9],-2,9.8,Math.PI);scTele(SCX.L[10],6,10.5,Math.PI);[9,10].forEach(i=>scTo(SCX.L[i],SCX.L[i].x,SCX.L[i].z,3));}
  else{scTele(SCX.S[9],1.6,-9.8,0);scTele(SCX.S[10],-6,-10.5,0);[9,10].forEach(i=>scTo(SCX.S[i],SCX.S[i].x,SCX.S[i].z,3));}
  scTele(SCX.ref,-9,7,Math.PI*.8);SCX.mas.on=false;scBallAt(0,0);SCB.mesh.visible=true;}
function scTeleDrift(){SCX.L.forEach(F=>{if(F.scr||!F.on)return;scDrift(F,false);F.x=F.tx;F.z=F.tz;F.vx=F.vz=0;});SCX.S.forEach(F=>{if(F.scr||!F.on)return;scDrift(F,false);F.x=F.tx;F.z=F.tz;F.vx=F.vz=0;});scDrift(SCX.ref,false);SCX.ref.x=SCX.ref.tx;SCX.ref.z=SCX.ref.tz;}
function scSeat(F,z){scClr(F);F.on=true;F.fix=true;F.ag=false;F.x=F.tx=-54.75;F.z=F.tz=z;F.yaw=Math.PI/2;F.yT=F.y=6.95;F.sit=1;F.sitT=1;F.seatY=7.4-(F.kid?.515:.92);}
function scSeatBoth(){scSeat(SCX.kid,SCKZ);scSeat(SCX.ad,SCAZ2);SCS.inside=true;SCW.scarf.visible=true;SCW.chain.ok=false;}
function scInside(){SCS.inside=true;scFansOff();SCW.train.position.x=-5;}
function scBase(snap,o){SCS.sL=o.sc[0];SCS.sS=o.sc[1];SCS.stat=o.st||'';scCeleOff();SCS.press=false;SCS.kidA='';SCS.adA='';SCW.pretzel.visible=false;scHl('');if(snap){SCX.ref.pose='';}}
const SCBEATS=[
  {k:'ride',set(snap){scBase(snap,{sc:[0,0]});SCS.inside=false;scAllOff();SCB.mesh.visible=false;SCW.scarf.visible=false;
      [SCX.kid,SCX.ad].forEach(f=>{f.on=false;});scFansOff();SCS.rideT=0;SCW.train.position.x=520;
      SCS.bg.push(dt=>{SCS.rideT+=dt;const e=clamp(SCS.rideT/15,0,1);SCW.train.position.x=-5+420*Math.pow(1-e,1.7);return e>=1;});},
    steps:()=>[scSh('ride',3,true),scDo(()=>{if(AC&&!scQuiet())snd.horn();}),scW(.4),scC('ride'),scW(4.6),scC('woods'),scW(4.6),scC('foxsign'),scU(()=>SCS.rideT>=15,10),scW(.6)]},
  {k:'arrive',set(snap){scBase(snap,{sc:[0,0]});SCS.inside=false;scAllOff();SCB.mesh.visible=false;SCW.scarf.visible=false;
      [SCX.kid,SCX.ad].forEach((f,i)=>{scTele(f,1.0+i*.9,-151.3,0);f.on=false;f.y=f.yT=1.0;f.sit=0;f.vmax=1.25;});
      SCX.fans.forEach((f,i)=>{scTele(f,[-16,-11,12,17][i],[-146,-145.2,-146.2,-145][i],0);f.yT=f.y=.3;scPath(f,[[[-4,-2,2,4][i],-112],[[-3,-1,1,3][i],-88]],1.2+i*.05);});
      SCW.train.position.x=-5;
      SCS.bg.push(()=>{SCX.fans.forEach(f=>{if(f.on&&f.z>-90)f.on=false;});return false;});},
    steps:()=>[scSh('train',1.5),scW(.3),scDo(()=>{if(AC&&!scQuiet())puff(.18,.6,1400);}),scC('arrive'),scW(3.2),scDo(()=>{const K=SCX.kid,A=SCX.ad;K.on=A.on=true;scPath(K,[[1.0,-148.4],[-1.8,-138.6]],1.4);scPath(A,[[1.9,-148.4],[-1.05,-138.6]],1.4);}),
      scW(1.0),scSh('walk',1.3),scW(.6),scC('light'),scW(3.6),scC('hold'),scU(()=>scAt(SCX.kid,-1.8,-138.6,.45)&&scAt(SCX.ad,-1.05,-138.6,.5),20)]},
  {k:'scarf',set(snap){scBase(snap,{sc:[0,0]});if(snap){SCS.inside=false;scAllOff();SCB.mesh.visible=false;SCW.train.position.x=-5;scTele(SCX.kid,-1.8,-138.6,Math.PI);scTele(SCX.ad,-1.05,-138.6,Math.PI);SCX.kid.sit=SCX.ad.sit=0;}
      [SCX.kid,SCX.ad].forEach(f=>{f.scr=true;f.tx=f.x;f.tz=f.z;f.face='pt';f.lx=f.x+.3;f.lz=f.z-6;});},
    steps:()=>[scSh('kidOut',2.2),scW(.6),scDo(()=>{SCW.scarf.visible=true;SCW.chain.ok=false;snd.chime();SCS.kidA='wave';}),scC('scarf'),
      scFreeStep('🧣','Wave!',8.5,()=>{SCS.kidTap=SCS.t;if(AC&&!scQuiet())tone(880+Math.random()*200,.12,'sine',.08);if(!SCS.sc2){SCS.sc2=true;scCue('scarf2');}}),
      scDo(()=>{scCue('gate');scBeep();}),scW(2.4)]},
  {k:'seats',cut:1,set(snap){scBase(snap,{sc:[0,0]});scInside();scAllOff();SCB.mesh.visible=false;SCW.scarf.visible=true;SCW.chain.ok=false;
      scTele(SCX.kid,-52.1,-6,0);scTele(SCX.ad,-51.35,-6,0);[SCX.kid,SCX.ad].forEach(f=>{f.yT=f.y=5.6;f.sit=0;f.sitT=0;});},
    steps:()=>{const K=SCX.kid,A=SCX.ad;return [scSh('reveal',2,true),scC('inside'),scW(2.8),scDo(()=>{scTo(K,-52.1,1.55,.95);scTo(A,-51.35,1.55,.95);}),scSh('kidWalkIn',2),
      scU(()=>scAt(K,-52.1,1.55,.35),18),scC('rows'),scW(1.6),scSh('rows',2),
      scDo(()=>{scTo(K,-52.93,SCAZ,.9);scTo(A,-52.05,SCAZ,.75);}),scU(()=>scAt(K,-52.93,SCAZ,.25),5),scC('r1'),scW(.4),
      scDo(()=>{scTo(K,-53.78,SCAZ,.9);scTo(A,-52.93,SCAZ,.75);}),scU(()=>scAt(K,-53.78,SCAZ,.25),5),scC('r2'),scW(.4),
      scDo(()=>{scTo(K,-54.63,SCAZ,.9);scTo(A,-53.78,SCAZ,.75);}),scU(()=>scAt(K,-54.63,SCAZ,.25),5),scC('r3'),scW(.6),
      scDo(()=>scTo(K,-54.75,SCKZ,.7)),scU(()=>scAt(K,-54.75,SCKZ,.2),5),scDo(()=>{scSitAt(K,SCKZ);scTo(A,-54.63,SCAZ,.75);}),scU(()=>scAt(A,-54.63,SCAZ,.3),5),
      scDo(()=>scTo(A,-54.75,SCAZ2,.7)),scU(()=>scAt(A,-54.75,SCAZ2,.2),5),scDo(()=>scSitAt(A,SCAZ2)),scSh('kidFront',2),scC('sit'),scW(2.8)];}},
  {k:'walkout',set(snap){scBase(snap,{sc:[0,0]});scInside();if(snap)scSeatBoth();scAllOff();SCB.mesh.visible=false;SCS.fm='home';
      const q=[SCX.ref];for(let i=0;i<11;i++){q.push(SCX.L[i]);q.push(SCX.S[i]);}q.push(SCX.mas);let k=0,tt=0,nl=0,ns=0;
      SCS.bg.push(dt=>{tt+=dt;while(k<q.length&&tt>=k*.3){const f=q[k++];let z0=-8,tx=0,tz=0;
          if(f===SCX.ref){tx=0;tz=0;}else if(f===SCX.mas){tx=-6;tz=0;}else if(f.team==='L'){z0=-7.1;tx=0;tz=1.6+(10-nl++)*1.45;}else{z0=-8.9;tx=0;tz=-(1.6+(10-ns++)*1.45);}
          scTele(f,-43.3,z0,Math.PI/2);f.y=f.yT=0;const ff=f;scPath(ff,[[-36,z0],[tx,tz]],f===SCX.mas?4:4.8);
          SCS.bg.push(()=>{if(!ff.scr||ff.tx!==tx||ff.tz!==tz)return false;if(scAt(ff,tx,tz,.3)){ff.face='pt';ff.lx=-60;ff.lz=ff.z;return true;}return false;});}
        return k>=q.length;});},
    steps:()=>[scDo(()=>{SCS.kidA='clap';SCS.adA='clap';}),scSh('tunnel',1.6),scC('out'),scFreeStep('👏','Clap!',8,()=>{SCS.kidTap=SCS.t;scClapS(4);}),scSh('lineup',1.5),scDo(()=>{SCS.kidA='';SCS.adA='';}),scC('navy'),scW(3.4),scC('green'),scW(3.2),
      scDo(()=>{SCS.kidA='hello';SCX.mas.pose='';}),scC('mascot'),scFreeStep('👋','Hello!',5,()=>{SCS.kidTap=SCS.t;}),scDo(()=>{SCS.kidA='';}),scW(.3)]},
  {k:'shapes',set(snap){scBase(snap,{sc:[0,0]});scInside();if(snap){scSeatBoth();scForm('L');SCB.mesh.visible=false;}else{SCS.fm='home';SCX.L.forEach(f=>{f.scr=false;f.face='auto';});SCX.S.forEach(f=>{f.scr=false;f.face='auto';});SCX.ref.scr=false;}
      if(SCX.mas.on)scPath(SCX.mas,[[-36,-8],[-43.5,-8]],4.5);SCS.bg.push(()=>{if(SCX.mas.on&&SCX.mas.x<-43){SCX.mas.on=false;}return !SCX.mas.on;});},
    steps:()=>[scSh('top',1.3),scW(1.6),scDo(()=>{scBallAt(0,0);SCB.mesh.visible=true;}),scC('rect'),scDo(()=>scHl('rect')),scW(3.3),scC('circle'),scDo(()=>scHl('circ')),scW(2.6),scC('goalrect'),scDo(()=>scHl('goal')),scW(3.0),scDo(()=>scHl('')),
      scSh('ballcu',1.6),scC('round'),scW(3.3)]},
  {k:'kickoff',set(snap){scBase(snap,{sc:[0,0],st:'1st HALF'});scInside();if(snap){scSeatBoth();scForm('L');}scBallAt(0,0);SCB.mesh.visible=true;SCS.fm='home';
      [SCX.L[9],SCX.L[10]].forEach(f=>{f.scr=false;});},
    steps:()=>{const L=SCX.L;return [scSh('broad',1.6),scDo(()=>scWhistleNow(1)),scC('kick'),scW(1.2),scDo(()=>{SCS.fm='play';scTo(L[8],22,-4,5.2);}),scC('count'),
      scPass(L[9],L[10],5,3.2,1.0),scC('p1'),scPass(L[10],L[7],9,9.5,1.25),scC('p2'),scPass(L[7],L[8],22,-4,1.7),scC('p3'),scW(.7),scC('team'),scW(1.2)];}},
  {k:'dribble',set(snap){scBase(snap,{sc:[0,0],st:'1st HALF'});scInside();const L=SCX.L;if(snap){scSeatBoth();scForm('L');SCS.fm='play';scPin(L[8],22,-4,Math.PI);scBallAt(22,-4.5);SCB.own=L[8];scTeleDrift();}SCS.fm='play';},
    steps:()=>{const L=SCX.L;return [scSh('broad',1.8),scDo(()=>{scTo(L[5],-19,-40,6.5);scTo(L[10],10.5,-28.5,4.5);scTo(L[9],-1.5,-36.5,4.5);SCS.press=true;}),scC('fast'),scDrib(L[8],24,-22,7),scC('slow'),scDrib(L[8],22.5,-29,1.3),scW(.2)];}},
  {k:'yourpass',set(snap){scBase(snap,{sc:[0,0],st:'1st HALF'});scInside();if(snap){scSeatBoth();scForm('L');SCS.fm='play';scYpReset();scTeleDrift();}SCS.fm='play';},
    steps:()=>{const L=SCX.L;return [scKickStep({F:L[10],from:L[8],inP:[10.95,-28.6],inT:1.9,cue:'yourpass',good:[-1.5,SCB.r,-36.5,1.3,0,'own',L[9],false],wide:[37.6,.15,-16,1.7,0,'',null,false],reset:scYpReset,onFire:null}),
      scU(()=>SCB.own===L[9],4),scC('goodpass'),scW(.8)];}},
  {k:'header',set(snap){scBase(snap,{sc:[0,0],st:'1st HALF'});scInside();const L=SCX.L;if(snap){scSeatBoth();scForm('L');SCS.fm='play';scPin(L[9],-1.5,-36.5,Math.PI);scBallAt(-1.5,-37);SCB.own=L[9];scPin(L[5],-19,-40,Math.PI);scTeleDrift();}SCS.fm='play';},
    steps:()=>{const L=SCX.L;return [scSh('broad',1.8),scPass(L[9],L[5],-19.5,-40.5,1.5),scDrib(L[5],-22,-44.6,4),scSh('hd',1.6),scCrossStep(),scW(1.0)];}},
  {k:'shoot',set(snap){scBase(snap,{sc:[0,0],st:'1st HALF'});scInside();const L=SCX.L,S=SCX.S;if(snap){scSeatBoth();scForm('L');SCS.fm='play';scPin(S[0],0,-51.2,0);scBallAt(0,-50.6,1.0);SCB.held=S[0];scPin(L[9],-.4,-45,Math.PI);scTeleDrift();}SCS.fm='play';
      scTo(L[9],3,-37.5,4);scTo(L[10],-4,-30.5,4.5);},
    steps:()=>{const L=SCX.L,S=SCX.S;return [scSh('broad',1.8),scW(.6),scPass(S[0],S[2],-10,-42,1.4),scPass(S[2],L[10],-4,-30.5,1.6),
      scKickStep({F:L[9],from:L[10],inP:[2.75,-37.1],inT:1.4,cue:'shoot',good:[-2.5,.9,-54.0,.85,.1,'net',null,true],wide:[6.8,1.5,-56.2,1.0,.2,'',null,true],reset:scShReset,onFire:()=>{SCS.bg.push(scDelay(SCKC*0+.12,()=>scDive(S[0],1,1.0,.6)));}}),
      scDo(()=>scGoal('L')),scC('goal1'),scDo(()=>scCele(L[9],'L')),scW(4.0),scSh('board',2),scC('s10'),scW(3.2),scSh('kidFront',2.2),scW(2.0)];}},
  {k:'goalie',set(snap){scBase(snap,{sc:[1,0],st:'1st HALF'});scInside();if(snap)scSeatBoth();scForm('L');SCS.fm='play';const S=SCX.S,L=SCX.L;SCS.gside=Math.random()<.5?-1:1;scPin(S[9],SCS.gside*5,29.4,0);scBallAt(SCS.gside*5,30);SCB.own=S[9];scTeleDrift();scPin(L[0],0,51.2,Math.PI);},
    steps:()=>[scSh('goalcam',1.8),scC('goalie'),scDrib(SCX.S[9],SCS.gside*4.4,36.5,3.0),scGoalieStep(),scW(2.4)]},
  {k:'half',set(snap){scBase(snap,{sc:[1,0],st:'HALF TIME'});scInside();if(snap){scSeatBoth();scAllOff();SCB.mesh.visible=false;}},
    steps:()=>[scDo(()=>scWhistleNow(2)),scC('half'),scSh('kidFront',1.6),scW(2.6),scDo(()=>{scAllOff();SCB.mesh.visible=false;SCB.held=null;SCB.own=null;}),scC('stretch'),scDo(()=>{SCS.kidA='stretch';SCS.adA='stretch';}),
      scFreeStep('🙆','Stretch!',5,()=>{SCS.kidTap=SCS.t;if(AC&&!scQuiet())tone(660,.25,'sine',.08);}),scC('toes'),scDo(()=>{SCS.kidA='toes';SCS.adA='toes';}),scW(3.0),
      scDo(()=>{SCS.kidA='eat';SCS.adA='';SCW.pretzel.visible=true;}),scC('snack'),scW(4.2),scDo(()=>{SCS.kidA='';SCW.pretzel.visible=false;})]},
  {k:'second',set(snap){scBase(snap,{sc:[1,0],st:'2nd HALF'});scInside();if(snap)scSeatBoth();scForm('S');},
    steps:()=>{const S=SCX.S;return [scSh('broad',1.4),scC('second'),scW(1.6),scDo(()=>scWhistleNow(1)),scW(.6),scDo(()=>{SCS.fm='play';}),scPass(S[9],S[10],-4,-3.5,1.0),scDo(()=>{scTo(S[10],-7,13,1.3);})];}},
  {k:'wave',set(snap){scBase(snap,{sc:[1,0],st:'2nd HALF'});scInside();if(snap){scSeatBoth();scForm('S');SCS.fm='play';scPin(SCX.S[10],-4,-3,0);scBallAt(-4,-2.5);SCB.own=SCX.S[10];scTeleDrift();scTo(SCX.S[10],-7,13,1.3);}SCS.fm='play';},
    steps:()=>[scDo(()=>{SCS.kidA='stand';SCS.adA='stand';}),scSh('waveCam',1.4),scC('wave'),scGoStep('🌊','Wave!',7,()=>{SCS.wvT=SCS.t;SCS.wvN=2;},null),scC('wave2'),
      scFreeStep('🙌','Stand up!',10.2,()=>{SCS.kidTap=SCS.t;}),scDo(()=>{SCS.kidA='';SCS.adA='';}),scW(.3)]},
  {k:'sgoal',set(snap){scBase(snap,{sc:[1,0],st:'2nd HALF'});scInside();const S=SCX.S;if(snap){scSeatBoth();scForm('S');SCS.fm='play';scPin(S[10],-7,13,0);scBallAt(-7,13.5);SCB.own=S[10];scTeleDrift();}SCS.fm='play';scTo(S[9],3,34.5,4.5);},
    steps:()=>{const S=SCX.S,L=SCX.L;return [scSh('broad',1.8),scDrib(S[10],-8,22,4.2),scPass(S[10],S[9],3,34.5,1.3),scDo(()=>{L[0].scr=true;L[0].tx=L[0].x;L[0].tz=51.2;}),scShootStep(S[9],2.5,.85,54.0,.85,L[0],-1),
      scDo(()=>{scGoal('S');scCele(S[9],'S');}),scC('sgoal'),scW(3.2),scSh('kidFront',2),scC('clap'),scDo(()=>{SCS.kidA='clap';SCS.adA='clap';}),scFreeStep('👏','Clap!',5,()=>{SCS.kidTap=SCS.t;scClapS(4);}),scDo(()=>{SCS.kidA='';SCS.adA='';})];}},
  {k:'penalty',set(snap){scBase(snap,{sc:[1,1],st:'2nd HALF'});scInside();if(snap)scSeatBoth();scForm('L');SCS.fm='home';const L=SCX.L,S=SCX.S;
      const arc=(F,x,z,yaw)=>{scTele(F,x,z,yaw);scTo(F,x,z,3);};const XL=[-25,-20.5,-16,-11.5,-7,11,15.5,20,24.5];let k=0;for(let i=1;i<11;i++){if(i===9)continue;arc(L[i],XL[k],-33.8-(k%2)*.8,Math.PI);arc(S[i],XL[k]+2.2,-33.2+(k%2)*.8,0);k++;}
      arc(SCX.ref,9,-39,-Math.PI/2);arc(L[0],-6,-4,Math.PI);scPenReset();},
    steps:()=>[scSh('pen',1.6),scDo(()=>scWhistleNow(1)),scC('pen'),scW(2.8),scPenStep(),scDo(()=>scGoal('L')),scC('goal2'),scDo(()=>scCele(SCX.L[9],'L')),scW(4.0),scSh('board',2),scC('s21'),scW(3.0)]},
  {k:'final',set(snap){scBase(snap,{sc:[2,1],st:'2nd HALF'});scInside();if(snap){scSeatBoth();scForm('S');SCS.fm='play';scTeleDrift();}},
    steps:()=>[scSh('broad',1.5),scDo(()=>{scWhistleNow(3);SCS.stat='FULL TIME';scCheer(1,6);SCX.L.forEach(f=>{scTo(f,f.x,f.z,3);f.cele=1;});SCB.own=null;}),scC('final'),scW(3.6),
      scSh('kidFront',2.2),scDo(()=>{SCS.kidA='cheer';SCS.adA='cheer';}),scW(2.4)]},
  {k:'shake',set(snap){scBase(snap,{sc:[2,1],st:'FULL TIME'});scInside();if(snap)scSeatBoth();SCB.mesh.visible=false;SCB.own=null;SCB.held=null;SCB.fl.on=false;
      SCX.L.forEach((f,i)=>{scTele(f,-13-i*1.7,-.5,Math.PI/2);scTo(f,42,-.5,1.25);f.pose='shake';});SCX.S.forEach((f,i)=>{scTele(f,13+i*1.7,.5,-Math.PI/2);scTo(f,-42,.5,1.25);f.pose='shake';});
      scTele(SCX.ref,-6,-4.5,0);scTo(SCX.ref,-6,-4.5,2);SCX.ref.face='pt';SCX.ref.lx=0;SCX.ref.lz=0;SCX.mas.on=false;},
    steps:()=>[scSh('shake',1.6),scC('shake'),scW(4.8),scC('sport'),scW(4.0)]},
  {k:'fireworks',set(snap){scBase(snap,{sc:[2,1],st:'FULL TIME'});scInside();if(snap){scSeatBoth();SCX.L.forEach((f,i)=>{scTele(f,-4+i*1.7,-.5,Math.PI/2);scTo(f,42,-.5,1.25);f.pose='shake';});SCX.S.forEach((f,i)=>{scTele(f,4-i*1.7,.5,-Math.PI/2);scTo(f,-42,.5,1.25);f.pose='shake';});}},
    steps:()=>[scSh('fw',1.2),scDo(()=>{SCS.fwT=SCS.t;scCheer(.9,9);SCX.L.forEach(f=>f.pose='hello');SCX.S.forEach(f=>f.pose='hello');}),scC('fw'),scW(7.2)]}];
function scDelay(s,fn){let t=0;return dt=>{t+=dt;if(t>=s){fn();return true;}return false;};}
function scSitAt(F,z){F.fix=true;F.ag=false;F.x=F.tx=-54.75;F.z=F.tz=z;F.seatY=7.4-(F.kid?.515:.92);F.sitT=1;F.scr=true;F.yawT=Math.PI/2;SCS.bg.push(dt=>{const d=scWrap(Math.PI/2-F.yaw);F.yaw+=clamp(d,-4*dt,4*dt);return Math.abs(d)<.01;});}
function scYpReset(){const L=SCX.L;scPin(L[8],22.5,-29,-Math.PI/2);scBallAt(22.04,-29.1);SCB.own=L[8];SCB.mesh.visible=true;scTele(L[10],10.5,-28.5,Math.PI/2);scTo(L[10],10.5,-28.5,3);scTele(L[9],-1.5,-36.5,Math.PI);scTo(L[9],-1.5,-36.5,3);scTo(L[5],-19,-40,3);}
function scShReset(){const L=SCX.L,S=SCX.S;scPin(L[10],-4,-30.5,Math.PI);scBallAt(-4,-31);SCB.own=L[10];SCB.mesh.visible=true;scTele(L[9],3,-37.5,Math.PI);scTo(L[9],3,-37.5,3);scTele(S[0],0,-51.2,0);}
function scHl(k){SCS.hl=k;SCS.hlT=SCS.t;SCW.hlRect.visible=k==='rect';SCW.hlCirc.visible=k==='circ';SCW.hlGoal.visible=k==='goal';}
function scGo(i,snap){SCS.bi=i;SCS.bg.length=0;scActSet(null);const B=SCBEATS[i];if(snap){scCapOff();if(i>0)try{speechSynthesis.cancel();}catch(e){}SCS.snap=true;if(typeof camDip==='function')camDip();SCW.chain.ok=false;}
  B.set(!!snap);SCS.steps=B.steps();SCS.si=0;SCS.su=0;}
function scRun(dt){if(!SCS.steps||SCS.fin)return;let g=0;while(SCS.si<SCS.steps.length&&g++<40){if(SCS.steps[SCS.si](SCS.su,dt)){SCS.si++;SCS.su=0;}else{SCS.su+=dt;return;}}
  if(SCS.si>=SCS.steps.length){if(SCS.bi<SCBEATS.length-1)scGo(SCS.bi+1,!!SCBEATS[SCS.bi+1].cut);else scFinish();}}
function scSkip(){if(!SCS.on||SCS.fin)return;if(SCS.bi>=SCBEATS.length-1){scFinish();return;}try{speechSynthesis.cancel();}catch(e){}scGo(SCS.bi+1,true);}
function scFinish(){if(SCS.fin)return;SCS.fin=true;SCS.steps=null;scActSet(null);const id=SCS.id;addStar(3);confetti();snd.fanfare();scCap.flush();const q=SCL.bye;scCapNow(q[0],q[1],7500);say(q[2]);if(SCS.fwT<SCS.t-6)SCS.fwT=SCS.t;
  setTimeout(()=>{if(SCS.on&&SCS.id===id&&mode==='soccer')setMode('menu');},8000);}

/* =====================================================================
   THE CAMERA: each shot is a target that follows the action; the camera glides to it (cuts only go through black)
   ===================================================================== */
const SCC={p:new V3(),l:new V3(),P:new V3(),L:new V3(),pv:new V3(),lv:new V3(),tall:false};
/* a critically damped spring: starts and stops gently, and never faster than vmax (m/s) */
function scSpring(x,v,X,k,dt,vmax){const h=Math.min(dt,.05);scV.copy(X).sub(x).multiplyScalar(k*k).addScaledVector(v,-2*k);v.addScaledVector(scV,h);const s=v.length();if(s>vmax)v.multiplyScalar(vmax/s);x.addScaledVector(v,h);}
function scShot(n,P,L){const tl=SCC.tall,tp=(a,b)=>tl?b:a,K=SCX.kid,B=SCB.p;
  switch(n){
  case 'train':P.set(16,tp(3.4,4.4),-135.5);L.set(-6,2.4,-151);break;
  case 'ride':{const x=SCW.train.position.x,e=ss(10.5,14.6,SCS.rideT||0);P.set(scL(x-50,16,e),scL(tp(4.2,5.4),tp(3.4,4.4),e),scL(-137,-135.5,e));L.set(scL(x-8,-6,e),scL(2.4,2.4,e),-151.5);break;}
  case 'walk':P.set(K.x+2.2,tp(6.2,7.6),Math.max(K.z-tp(7,9),-148.4));L.set(K.x-5,tp(4.2,5.2),K.z+30);break;
  case 'kidOut':P.set(K.x+.9,tp(1.55,1.95),K.z-tp(3.7,4.9));L.set(K.x-.3,.85,K.z);break;
  case 'reveal':P.set(-50.8,7.6,-11);L.set(-8,0,10);break;
  case 'kidWalkIn':P.set(K.x+3.2,K.y+tp(2.3,3),K.z-tp(4.6,6.2));L.set(K.x-.4,K.y+.6,K.z+.6);break;
  case 'rows':P.set(-49.9,7.9,tp(-1.4,-2.6));L.set(K.x,K.y+.6,K.z+.3);break;
  case 'kidFront':P.set(tp(-51.7,-50.9),tp(8.1,8.5),3.25);L.set(-54.7,7.75,3.25);break;
  case 'tunnel':P.set(-29,2.3,tp(-1.5,.5));L.set(-40,1.3,-8);break;
  case 'lineup':P.set(tp(-25,-35),tp(3.6,5),0);L.set(0,1.3,0);break;
  case 'top':if(tl){P.set(0,118,26);L.set(0,0,0);}else{P.set(66,80,0);L.set(0,0,0);}break;
  case 'ballcu':P.set(B.x+1.7,tp(.95,1.25),B.z+1.7);L.set(B.x,.25,B.z);break;
  case 'broad':{const z=clamp(B.z*.85,-38,38);P.set(tp(-62,-70),tp(20,27),z+3);L.set(B.x*.55,0,B.z);break;}
  case 'behind':{const F=SCS.kf,dx=SCS.ktx-F.x,dz=SCS.ktz-F.z,l=Math.hypot(dx,dz)||1,d=tp(7.5,10.5);P.set(F.x-dx/l*d+dz/l*1.6,tp(3.6,4.4),F.z-dz/l*d-dx/l*1.6);L.set(scL(F.x,SCS.ktx,.45),.8,scL(F.z,SCS.ktz,.45));break;}
  case 'hd':P.set(tp(13,17),tp(4.6,6),-38.5);L.set(-1,1.6,-47);break;
  case 'board':P.set(0,tp(9,10),tp(-30,-20));L.set(0,32,-88);break;
  case 'goalcam':P.set(0,2.3,54.05);L.set(B.x*.3,tp(-1.2,-2.0),38);break;
  case 'pen':P.set(tp(4.6,3.2),tp(3.3,4.2),tp(-32.2,-29.5));L.set(-.6,tp(-.9,-2.2),-47);break;
  case 'cele':{const F=SCS.kf;P.set(F.x+(F.x<0?1:-1)*tp(5,7),2.6,F.z+(F.z<0?1:-1)*tp(5,7.5));L.set(F.x,1.1,F.z);break;}
  case 'waveCam':{const a=SCS.wvCam;P.set(-Math.sin(a)*12,6,-Math.cos(a)*16);L.set(Math.sin(a)*70,14,Math.cos(a)*92);break;}
  case 'shake':P.set(0,tp(2.7,3.4),tp(-9.5,-13.5));L.set(0,1.1,0);break;
  case 'fw':P.set(-10,tp(3,4),-6);L.set(-40,48,-92);break;
  default:P.set(0,30,60);L.set(0,0,0);}}
function scCam(dt){SCC.tall=innerWidth<innerHeight;scShot(SCS.shot,SCC.P,SCC.L);if(SCS.snap){SCC.p.copy(SCC.P);SCC.l.copy(SCC.L);SCC.pv.set(0,0,0);SCC.lv.set(0,0,0);SCS.snap=false;}
  else{scSpring(SCC.p,SCC.pv,SCC.P,SCS.shotK*1.25,dt,SCS.shot==='ride'?70:38);scSpring(SCC.l,SCC.lv,SCC.L,SCS.shotK*1.7,dt,70);}
  cam.position.copy(SCC.p);cam.up.set(0,1,0);cam.lookAt(SCC.l);SCW.sky.position.copy(SCC.p);}

/* ---------- crowd, fireworks, highlights ---------- */
function scCrowdUpd(dt){const u=SCW.cu;SCS.ch+=((SCS.t<SCS.chUntil?SCS.chT:.15)-SCS.ch)*Math.min(1,dt*2.2);u.uT.value=SCS.t;u.uCh.value=SCS.ch;
  const wt=SCS.t-SCS.wvT,dur=5.2*SCS.wvN;if(wt>=0&&wt<dur+1){SCS.wvNow=SCS.wvAng+.35+wt/5.2*6.2832;SCS.wvA=clamp(Math.min(wt/.6,(dur+.6-wt)/.6),0,1);}else{SCS.wvA=0;SCS.wvNow=-99;}
  u.uWv.value=SCS.wvNow;u.uWa.value=SCS.wvA;if(SCS.wvA>0)SCS.wvCam=SCS.wvNow;else if(SCS.shot!=='waveCam'||SCS.wvCam==null)SCS.wvCam=SCS.wvAng+.5;
  scBedSet(SCS.inside?.03+.2*SCS.ch+.08*SCS.wvA:.02);}
function scFwUpd(){const fw=SCW.fw,pa=fw.geometry.attributes.position.array,ca=fw.geometry.attributes.color.array,dir=fw.userData.dir,t=SCS.t-SCS.fwT;let any=false;
  for(let b=0;b<6;b++){let tau=-1;for(let s=0;s<2;s++){const x=t-(b*.65+s*4.3);if(x>=0&&x<2.4)tau=x;}const c=SCFWC[b],k=SCW.fwc[b];if(tau>=0)any=true;const fade=tau<0?0:Math.pow(1-tau/2.4,1.4),R=20*(1-Math.exp(-3*Math.max(0,tau)));
    for(let j=0;j<90;j++){const i=b*90+j;pa[i*3]=c[0]+dir[i*3]*R;pa[i*3+1]=c[1]+dir[i*3+1]*R-1.3*tau*tau;pa[i*3+2]=c[2]+dir[i*3+2]*R;ca[i*3]=k.r*fade;ca[i*3+1]=k.g*fade;ca[i*3+2]=k.b*fade;}
    for(let s=0;s<2;s++){const at=b*.65+s*4.3;if(SCW.fwL<at&&t>=at)scBoom();}}
  SCW.fwL=t;fw.visible=any;if(any){fw.geometry.attributes.position.needsUpdate=true;fw.geometry.attributes.color.needsUpdate=true;}
  SCW.lamp.visible=true;const lk=any?.6+.4*Math.abs(Math.sin(SCS.t*7)):1;SCW.lamp.scale.setScalar(1);SCW.lamp.material.color.setScalar(lk);}
function scHlUpd(){if(!SCS.hl)return;SCW.hlM.opacity=.55+.35*Math.sin((SCS.t-SCS.hlT)*5);}

/* ---------- every frame ---------- */
function scUpd(dt){if(!SCS.on||!SCS.built)return;SCS.t+=dt;
  scRun(dt);for(let i=SCS.bg.length-1;i>=0;i--){const f=SCS.bg[i];if(f&&f(dt)){const j=SCS.bg.indexOf(f);if(j>=0)SCS.bg.splice(j,1);}}
  scMomUpd();scAgents(dt);scPoseAll(dt);scBallUpd(dt);scFigWrite();scHairUpd();scAttach(dt);scShadUpd();scNetUpd();scCrowdUpd(dt);scFwUpd();scHlUpd();scCam(dt);scScoreHud();if(typeof mvScTick==='function')mvScTick(dt);}

/* Mom: walks a step ahead of the child (Dad is beside her), goes into our row first and sits on the child's other side (seat past hers) */
const SCMZ=SCKZ+.6;
function scMomUpd(){const K=SCX.kid,A=SCX.ad,M=SCX.mom;if(!M)return;if(!K.on){M.on=false;M.ok0=false;return;}
  if(!M.on||!M.ok0||Math.hypot(K.x-M.kx0,K.z-M.kz0)>3){/* the child was put somewhere new: Mom appears beside her, on the side away from Dad */let dx=K.x-A.x,dz=K.z-A.z;const d=Math.hypot(dx,dz);if(d<.2){dx=0;dz=1;}else{dx/=d;dz/=d;}
    if(K.fix&&K.sit>.5)scSeat(M,SCMZ);else{scTele(M,K.x+dx*.75,K.z+dz*.75,K.yaw);M.yT=M.y=K.y;M.sit=0;M.sitT=0;M.fix=false;M.ag=true;}M.ok0=true;}
  M.kx0=K.x;M.kz0=K.z;M.on=true;M.vmax=Math.max(K.vmax||1.2,1.2);
  const toRow=Math.abs(K.tx+54.75)<.05&&Math.abs(K.tz-SCKZ)<.05;
  if(toRow||(K.fix&&K.sit>.5)){if(!M.fix){if(Math.hypot(M.x+54.75,M.z-SCMZ)<.3)scSitAt(M,SCMZ);else scTo(M,-54.75,SCMZ);}return;}
  if(M.fix){M.fix=false;M.ag=true;M.sitT=0;}
  const hx=K.tx-K.x,hz=K.tz-K.z,h=Math.hypot(hx,hz);
  if(h>.5)scTo(M,K.tx+hx/h*.2,K.tz+hz/h*.2);           /* lead the way to where we are going */
  else{let dx=K.x-A.x,dz=K.z-A.z;const d=Math.hypot(dx,dz)||1;scTo(M,K.x+dx/d*.75,K.z+dz/d*.75);}   /* stopped: stand on the child's other side */
  M.face=K.face;M.lx=K.lx;M.lz=K.lz;}
/* hair the shared head shape cannot have: the child's pigtails with bows, Mom's ponytail */
function scHairUpd(){if(!SCW.hair){dcGeo();const mk=o=>{const b=[];dcHairX(b,o,0,SCD.R,dcPut,DCG);const m=new THREE.Mesh(dcBake(b),new THREE.MeshLambertMaterial({vertexColors:true}));m.matrixAutoUpdate=false;m.frustumCulled=false;SCW.scene.add(m);return m;};
    SCW.hair=[[SCX.kid,mk({hair:'#6a3f1f',hs:'pig',bow:'#ff4f9a'})],[SCX.mom,mk({hair:'#7a4a26',hs:'pony',bow:0,fringe:0})]];}
  SCW.hair.forEach(q=>{const f=q[0],m=q[1];m.visible=!!(f&&f.on&&!f.hide);if(m.visible)m.matrix.copy(f.D.head.matrixWorld);});}

/* ---------- enter / leave ---------- */
function scEnter(){scBuild();SCS.on=true;SCS.id++;SCS.t=0;SCS.fin=false;SCS.sL=0;SCS.sS=0;SCS.stat='';SCS.hudK='?';SCS.sbK='';SCS.actK='?';scActSet(null);scCapOff();SCS.ch=SCS.chT=.15;SCS.chUntil=0;SCS.wvT=-99;SCS.wvN=0;SCS.fwT=-99;SCW.fwL=-9;
  SCS.kidA='';SCS.adA='';SCS.kidTap=-9;SCS.sc2=false;SCS.whT=-9;SCS.inside=false;SCS.wvCam=null;
  $('scHud').classList.remove('hide');const cb=$('camb');SCS.camb=cb.classList.contains('hide');cb.classList.add('hide');
  SCS.far0=cam.far;cam.near=.15;cam.far=1200;cam.up.set(0,1,0);cam.updateProjectionMatrix();if(AC)scBedOn();
  scGo(0,true);scUpd(0);
  if(!SCS.compiled){SCS.compiled=true;const hid=[];SCW.scene.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true;}});try{renderer.compile(SCW.scene,cam);}catch(e){}hid.forEach(o=>o.visible=false);}}
function scLeave(){if(typeof mvScOff==='function')mvScOff();SCS.on=false;SCS.id++;SCS.steps=null;SCS.bg.length=0;scCapOff();scActSet(null);const h=$('scHud');if(h)h.classList.add('hide');const cb=$('camb');if(cb&&!SCS.camb)cb.classList.remove('hide');scBedOff();cam.far=SCS.far0||14000;cam.updateProjectionMatrix();}

/* =====================================================================
   THE HIDDEN WAY IN: a golden soccer ticket at Mansfield on the Providence line (train.js calls this when the train stops)
   ===================================================================== */
(function scTkInit(){const st=document.createElement('style');st.textContent='#sctk{position:fixed;left:50%;top:57%;width:136px;height:136px;margin:-68px 0 0 -68px;border-radius:50%;border:6px solid #fff;background:radial-gradient(#fff3b0,#ffc928);font-size:44px;line-height:1;z-index:8;box-shadow:0 0 0 10px #ffd23f66,0 10px 30px #0008;animation:tick 1s ease-in-out infinite;display:flex;align-items:center;justify-content:center;padding:0;letter-spacing:-4px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#sctk.hide{display:none}';
  document.head.appendChild(st);const b=document.createElement('button');b.id='sctk';b.className='hide';b.setAttribute('aria-label','Secret soccer ticket');b.textContent='⚽🎟️';document.body.appendChild(b);
  b.onclick=()=>{b.classList.add('hide');SCS.tkid++;clearInterval(SCS.tkPoll);audioInit();if(mode==='train')setMode('soccer');};})();
function scAtStation(ns){if(!ns||ns.name!=='Mansfield'||!TR.prov||mode!=='train')return;TR.dwell=Math.max(TR.dwell,12);const id=++SCS.tkid;let shown=false;clearInterval(SCS.tkPoll);
  SCS.tkPoll=setInterval(()=>{const tk=$('sctk');if(mode!=='train'||SCS.tkid!==id||!(TR.dwell>0)){tk.classList.add('hide');clearInterval(SCS.tkPoll);return;}
    if(!shown&&TR.dwell<=10.2){shown=true;tk.classList.remove('hide');msg('⚽ A secret soccer ticket! Tap it!',8000);say(SCTKSAY);snd.chime();}},150);}
