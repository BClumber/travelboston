'use strict';
/* =====================================================================
   CLIMBING GYM IN THE NORTH END (mode 'climb'): a HIDDEN outing.
   Found in the Subway: ride the Orange Line to HAYMARKET (the North End stop). While the doors are open a
   secret ticket pops up (subway.js ticket map); tapping it starts this outing.
   A short walk up from Haymarket through the old brick streets of the North End (little shops, a church
   steeple, string lights) to the invented "Little Peaks Climbing Gym". Inside, Coach Maya helps the child
   gear up (shoes, harness with a click, helmet), teaches the safety rules (listen to the coach, check the knot
   and buckles, the grown-up holds the rope = belaying, three points on the wall), then the child climbs by
   TAPPING the next hold of the right colour (counting, big and small holds, left/right/up), rings the bell at
   the top, sits back and is lowered, picks a colour for a taller route, traverses the low bouldering wall
   left to right, and cools down (shake arms, water, high five, thank you). Never a fail state: a wrong colour
   gets a gentle hint, and with no taps at all the coach helps after a while.
   People are the jointed dancers from dance.js (dcFig, dcApply, DCPOSE); on the wall their hands and feet are
   placed by two-bone IK so they land on the holds. No real brands, businesses or people.
   ===================================================================== */
const CL={on:false,built:false,id:0,t:0,pi:0,gen:null,w:null,wv:undefined,tapK:null,sayEnd:0,btnK:'?',snapNext:false,camSnap:true,shot:'street',fin:false,homeT:0,camb:false,
  compiled:false,far0:14000,want:null,tapRes:null,col:'green',route:0,ringH:-1,ringT:0,spkT:-9,spkP:new THREE.Vector3(),pts3:0,gear:{shoes:0,harn:0,helm:0},tied:0,said:{},area:'',bellT:-9,wv2:0};
/* every spoken line, word for word: [picture, caption, spoken] (the voice builder reads this table) */
const CLN=n=>'<i class="num">'+n+'</i>';
const CLHARN='<svg viewBox="0 0 40 40" width="1em" height="1em"><path d="M6 12h28v6H6z" fill="#8a4fd6"/><path d="M10 18c0 10 4 14 9 15M30 18c0 10-4 14-9 15" stroke="#8a4fd6" stroke-width="5" fill="none"/><rect x="16" y="10" width="8" height="10" rx="2" fill="#c9ced6" stroke="#555" stroke-width="1.5"/></svg>';
const CLHELM='<svg viewBox="0 0 40 40" width="1em" height="1em"><path d="M5 26a15 15 0 0 1 30 0z" fill="#e8463a"/><path d="M4 26h32v4H4z" fill="#333"/><path d="M14 13l3 6M20 11v7M26 13l-3 6" stroke="#fff" stroke-width="2"/></svg>';
const CLSAY={
  hay:['🚇','Haymarket! Up the stairs','Haymarket! Up, up, up the stairs. Hold hands with Mom and Dad.'],
  north:['🧱','The North End','This is the North End. It is one of the oldest parts of Boston. Look, the street is made of bricks!'],
  shops:['🥐','Little shops','So many little shops. A bakery, a pizza shop, and flowers!'],
  steeple:['⛪','A church steeple','Look way up high. A tall church steeple! Ding, dong!'],
  lights:['💡','String lights','String lights, all across the street. Twinkle, twinkle!'],
  gym:['⛰️','Little Peaks Climbing Gym!','Here it is! Little Peaks Climbing Gym. Tap the door to go in!'],
  wow:['🧗','So tall!','Wow! Look at the tall climbing walls, and all the colourful holds!'],
  windows:['🏘️','Old rooftops','Look out the big windows. Old brick rooftops of the North End!'],
  hello:['👋','Hi! I am Coach Maya','Hi there! I am Coach Maya. Welcome to Little Peaks! Let us get you ready to climb.'],
  shoes:['👟','Tap the climbing shoes!','First, climbing shoes. They are snug and sticky, so your feet do not slip. Tap the shoes!'],
  shoes2:['👟','Sticky shoes on!','Sticky shoes on! Wiggle your toes.'],
  harn:[CLHARN,'Tap to buckle the harness!','Next, the harness. Step in, one leg, two legs. Now tap to buckle it!'],
  click:['✅','Click! Buckled!','Click! It is buckled.'],
  snug:['👍','Snug, not squeezy','Pull the strap. Snug, not squeezy. Always check your buckles!'],
  helm:[CLHELM,'Tap the helmet!','Now the helmet. It keeps your head safe. Tap the helmet!'],
  helm2:['✅','Helmet on! Click!','Helmet on. Click! Now you look like a real climber!'],
  rules:['👂','Rule one: listen to the coach','Here are the safety rules. Number one: always listen to the coach.'],
  rope:['🪢','The rope goes up to the top','The rope goes all the way up to the top, and back down to Dad.'],
  belay:['🤝','Dad holds the rope','Dad holds the rope. That is called belaying. If you let go, the rope holds you!'],
  knot:[CLN(8),'A figure eight knot','The rope ties to your harness with a figure eight knot. It looks like the number eight!'],
  check:['✅','Tap to check!','Let us check everything. Tap check!'],
  checked:['✅','Knot, buckle, helmet!','Knot, tied! Buckle, buckled! Helmet, on! We are ready.'],
  auto:['🧒','An auto belay','Look at that climber. She uses an auto belay. It holds the rope all by itself.'],
  three:['3️⃣','Three points on the wall','When you climb, keep three points on the wall. Two feet and one hand. Then reach with the other hand!'],
  ready:['🗣️','Ready to climb? Climb on!','Say: ready to climb! And Dad says: climb on!'],
  green:['🟢','Climb the GREEN holds','This is the green route. Climb only the green holds. Tap the next green hold!'],
  orange:['🟠','Climb the ORANGE holds','The orange route! Climb only the orange holds. Tap the next orange hold!'],
  purple:['🟣','Climb the PURPLE holds','The purple route! Climb only the purple holds. Tap the next purple hold!'],
  side:['➡️','Sideways: left to right','Let us climb sideways, from left to right. Follow the blue holds. Tap the next blue one!'],
  tap_green:['👆','Tap the next green hold','Tap the next green hold.'],
  tap_orange:['👆','Tap the next orange hold','Tap the next orange hold.'],
  tap_purple:['👆','Tap the next purple hold','Tap the next purple hold.'],
  tap_blue:['👆','Tap the next blue hold','Tap the next blue hold.'],
  glow_green:['✨','The green one is glowing','Look! The next green one is glowing. Tap it!'],
  glow_orange:['✨','The orange one is glowing','Look! The next orange one is glowing. Tap it!'],
  glow_purple:['✨','The purple one is glowing','Look! The next purple one is glowing. Tap it!'],
  glow_blue:['✨','The blue one is glowing','Look! The next blue one is glowing. Tap it!'],
  help:['🤝','I will help you','Let me help you. Here is the next one!'],
  w_green_blue:['🔵','That is a blue one','That is a blue one. Find a green one!'],
  w_green_yellow:['🟡','That is a yellow one','That is a yellow one. Find a green one!'],
  w_green_pink:['🩷','That is a pink one','That is a pink one. Find a green one!'],
  w_green_orange:['🟠','That is an orange one','That is an orange one. Find a green one!'],
  w_green_purple:['🟣','That is a purple one','That is a purple one. Find a green one!'],
  w_orange_green:['🟢','That is a green one','That is a green one. Find an orange one!'],
  w_orange_blue:['🔵','That is a blue one','That is a blue one. Find an orange one!'],
  w_orange_yellow:['🟡','That is a yellow one','That is a yellow one. Find an orange one!'],
  w_orange_pink:['🩷','That is a pink one','That is a pink one. Find an orange one!'],
  w_orange_purple:['🟣','That is a purple one','That is a purple one. Find an orange one!'],
  w_purple_green:['🟢','That is a green one','That is a green one. Find a purple one!'],
  w_purple_blue:['🔵','That is a blue one','That is a blue one. Find a purple one!'],
  w_purple_yellow:['🟡','That is a yellow one','That is a yellow one. Find a purple one!'],
  w_purple_pink:['🩷','That is a pink one','That is a pink one. Find a purple one!'],
  w_purple_orange:['🟠','That is an orange one','That is an orange one. Find a purple one!'],
  w_blue_green:['🟢','That is a green one','That is a green one. Find a blue one!'],
  w_blue_yellow:['🟡','That is a yellow one','That is a yellow one. Find a blue one!'],
  w_blue_pink:['🩷','That is a pink one','That is a pink one. Find a blue one!'],
  w_blue_orange:['🟠','That is an orange one','That is an orange one. Find a blue one!'],
  w_blue_purple:['🟣','That is a purple one','That is a purple one. Find a blue one!'],
  c1:[CLN(1),'One!','One!'],c2:[CLN(2),'Two!','Two!'],c3:[CLN(3),'Three!','Three!'],c4:[CLN(4),'Four!','Four!'],c5:[CLN(5),'Five!','Five!'],
  c6:[CLN(6),'Six!','Six!'],c7:[CLN(7),'Seven!','Seven!'],c8:[CLN(8),'Eight!','Eight!'],c9:[CLN(9),'Nine!','Nine!'],c10:[CLN(10),'Ten!','Ten!'],
  big:['✋','A BIG hold: a jug','This one is a big hold. It is called a jug, like a big handle. Easy to hold!'],
  small:['🤏','A small hold: a crimp','This one is small. A tiny crimp. Hold on with your fingertips!'],
  up:['⬆️','Reach up!','Reach up high!'],
  left:['⬅️','Reach to the left','Reach to the left!'],
  right:['➡️','Reach to the right','Reach to the right!'],
  pts:['3️⃣','One, two, three points','Look! Two feet and one hand on the wall. Three points!'],
  high:['😮','So high!','Look how high you are! Dad is holding the rope, and Mom is cheering. You are safe.'],
  bell:['🔔','Ring the bell!','You made it to the top! Ring the bell!'],
  rang:['🔔','Ding, ding!','Ding, ding, ding! You did it!'],
  sit:['🪑','Sit back in your harness','Now let go, and sit back in your harness, like sitting in a chair. Tap sit back!'],
  down:['🦶','Feet out, walk down','Feet out on the wall, and walk down. Slowly, slowly.'],
  floor:['👏','Feet on the floor!','Feet on the floor. Great climbing!'],
  pick:['🎨','Pick a colour!','This wall is even taller! Pick a colour. Orange, or purple?'],
  tall:['🏔️','Higher and higher!','Higher and higher, like a mountain!'],
  boulder:['🛏️','The bouldering wall','This is the bouldering wall. It is low, with big soft mats. No rope here!'],
  stepdown:['⬇️','Climb down, soft knees','Climb down carefully, and step onto the soft mat. Soft knees!'],
  cool:['😌','Cool down','Great climbing! Now we cool down.'],
  shake:['👐','Shake out your arms!','Shake out your arms. Shake, shake, shake! Tap shake!'],
  water:['💧','Drink some water','Climbing is hard work. Let us drink some water. Tap the water!'],
  glug:['💧','Glug, glug!','Glug, glug, glug. Ahh!'],
  hi5:['✋','High five!','High five! Tap to give Coach Maya a high five!'],
  thanks:['🙏','Say thank you','Now say thank you to Coach Maya. Tap thank you!'],
  welcome:['💚','You are welcome!','You are welcome! Thank you for listening so well. Come back and climb again soon!'],
  bye:['🎉','What a great climb!','Yay! What a great day at the climbing gym! Bye bye, Little Peaks!']};
const CLTKSAY='Haymarket! The North End is right up the stairs. A secret ticket to the climbing gym. Tap it!';
/* the big buttons: key -> [picture, word] */
const CLBTN={door:['🚪','Go in!'],shoes:['👟','Shoes'],harn:[CLHARN,'Buckle'],helm:[CLHELM,'Helmet'],check:['✅','Check!'],ready:['🗣️','Ready!'],bell:['🔔','Ring!'],sit:['🪑','Sit back'],
  orange:['<i class="dot" style="background:#ff8a1f"></i>','Orange'],purple:['<i class="dot" style="background:#8a4fd6"></i>','Purple'],shake:['👐','Shake'],water:['💧','Water'],hi5:['✋','High five'],thanks:['🙏','Thank you']};
const CLCOL={green:'#27b34a',blue:'#2f6fe0',yellow:'#f2c81f',pink:'#ff5fa8',orange:'#ff8a1f',purple:'#8a4fd6'};
const CLCOLS=['green','blue','yellow','pink','orange','purple'];

/* ---------- small helpers (nothing per frame allocates) ---------- */
const clV=new THREE.Vector3(),clV2=new THREE.Vector3(),clV3=new THREE.Vector3(),clV4=new THREE.Vector3(),clV5=new THREE.Vector3(),clV6=new THREE.Vector3(),clQ=new THREE.Quaternion(),clQ2=new THREE.Quaternion(),clQ3=new THREE.Quaternion(),
  clM=new THREE.Matrix4(),clM2=new THREE.Matrix4(),clA0=new THREE.Vector3(),clB0=new THREE.Vector3(),clC0=new THREE.Vector3(),clA1=new THREE.Vector3(),clB1=new THREE.Vector3(),clC1=new THREE.Vector3(),clYU=new THREE.Vector3(0,1,0),
  clE=new THREE.Euler(),clCP=new THREE.Vector3(),clCL=new THREE.Vector3(),clCPv=new THREE.Vector3(),clCLv=new THREE.Vector3(),clTP=new THREE.Vector3(),clTL=new THREE.Vector3(),clP2=new THREE.Vector3(),clS=new THREE.Vector3();
const clL=(a,b,k)=>a+(b-a)*k;
function clRng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function clQuiet(){return (window.__warp||1)>2||!AC;}
function clWrap(a){a=(a+Math.PI)%6.2832;if(a<0)a+=6.2832;return a-Math.PI;}

/* ---------- walls: a wall frame maps (u across, v up, o out of the wall) to the world ---------- */
const CLWALL={back:{O:new THREE.Vector3(0,0,0),R:new THREE.Vector3(1,0,0),U:new THREE.Vector3(0,1,0),N:new THREE.Vector3(0,0,1),fv:0},
  bould:{O:new THREE.Vector3(-11.5,0,0),R:new THREE.Vector3(0,0,-1),U:new THREE.Vector3(0,1,0),N:new THREE.Vector3(1,0,0),fv:.3}};
function clWP(w,u,v,o,out){return out.copy(w.O).addScaledVector(w.R,u).addScaledVector(w.U,v).addScaledVector(w.N,o);}
function clToW(w,p,o){clV6.copy(p).sub(w.O);o.u=clV6.dot(w.R);o.v=clV6.dot(w.U);o.o=clV6.dot(w.N);return o;}
const CLR1=-1.25,CLR2O=3.5,CLR2P=5.7,CLS2H=4.4,CLS3H=6.2;   /* route 1 (kids wall), route 2 orange / purple, wall heights */
const CLSTZ=100;                                           /* the street runs along x at z=100 */

/* ---------- the holds: every hold on every wall, drawn by four instanced meshes ---------- */
const CLH=[];      /* {w (frame), u,v, n (normal), col, kind, s, ex,ey,ez (half extents), route} */
const CLKIND={jug:[1,.62,.7],crimp:[1,.36,.45],sloper:[1,.8,.55],pinch:[.6,1,.6]};
function clHoldGeo(kind){const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position,k=CLKIND[kind];
  const h=(x,y,z)=>{const s=Math.sin(Math.round(x*1e3)*12.9898+Math.round(y*1e3)*78.233+Math.round(z*1e3)*37.719)*43758.5453;return s-Math.floor(s);};
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const r=1+(h(x,y,z)-.5)*.16;x*=r*k[0];y*=r*k[1];z*=r*k[2];
    if(kind==='jug'&&y>0&&z>0)z*=1-.35*y;                     /* a hollow under the lip: a handle */
    if(kind==='crimp')y*=z>0?1:1.15;
    if(z<-.06)z=-.06;p.setXYZ(i,x,y,z);}
  g.computeVertexNormals();return g;}
function clFrameQ(f,q){clM.makeBasis(clV.copy(f.R),clV2.copy(f.U),clV3.copy(f.N));return q.setFromRotationMatrix(clM);}
function clAddHold(f,u,v,col,kind,s,route){const k=CLKIND[kind];CLH.push({f,u,v,col,kind,s,ex:k[0]*s,ey:k[1]*s,ez:k[2]*s,route:route||0,i:CLH.length});return CLH.length-1;}
function clHoldW(h,du,dv,o,out){return clWP(h.f,h.u+du,h.v+dv,o,out);}
/* the route holds: [u, v, kind] for the start holds and each tap */
function clRouteDef(cx,v0,n,dv,amp,kinds){const R=[];R.push([cx-.2,v0,'jug']);R.push([cx+.2,v0+.06,'jug']);
  for(let i=0;i<n;i++){const s=i%2?1:-1;R.push([cx+s*amp+(i%3-1)*.03,v0+.3+i*dv,kinds?kinds[i]:'jug']);}return R;}
function clMakeHolds(){if(CLH.length)return;const r=clRng(7),B=CLWALL.back,BO=CLWALL.bould;
  const F=CL.frames;
  /* routes */
  const mk=(f,def,col,id,fs)=>{const ids=[];def.forEach((q,i)=>{ids.push(clAddHold(f,q[0],q[1],col,q[2],q[2]==='crimp'?.115:(q[2]==='jug'&&i===4?.15:.12),id));});
    /* little foot chips beside the route */
    const feet=[];for(let i=0;i<def.length;i++){const q=def[i];feet.push(clAddHold(f,q[0]+(i%2?-.3:.3),q[1]-.2,col,'crimp',.07,id));}
    return {ids,feet,col,f};};
  CL.R1=mk(F.S2,clRouteDef(CLR1,.95,8,.28,.21,['jug','jug','jug','sloper','crimp','jug','pinch','jug']),'green',1);
  CL.R2o=mk(F.S3,clRouteDef(CLR2O,.95,9,.4,.22,['jug','pinch','jug','sloper','jug','crimp','jug','pinch','jug']),'orange',2);
  CL.R2p=mk(F.S3,clRouteDef(CLR2P,.95,9,.4,.22,['jug','jug','sloper','jug','crimp','jug','pinch','jug','jug']),'purple',3);
  /* the traverse on the bouldering wall: hands high, left to right (u grows), feet low */
  {const ids=[],feet=[];for(let i=0;i<7;i++){ids.push(clAddHold(F.BW,-8.4+i*.42,1.42+(i%2)*.06,'blue',i===3?'crimp':'jug',.12,4));}
    for(let i=0;i<8;i++)feet.push(clAddHold(F.BW,-8.55+i*.42,.52+(i%2)*.04,'blue','sloper',.075,4));CL.R4={ids,feet,col:'blue',f:F.BW};}
  /* the other climbers' routes on the left wall (auto belays) */
  CL.Ry=mk(F.S1,clRouteDef(-8.4,.95,8,.3,.2),'yellow',5);CL.Rk=mk(F.S1,clRouteDef(-5.8,.95,8,.3,.2),'pink',6);
  /* lots of other holds of every colour, kept apart from each other and from the routes */
  const near=(f,u,v,d)=>CLH.some(h=>h.f===f&&Math.abs(h.u-u)<d&&Math.abs(h.v-v)<d);
  const fill=(f,n,cols,smax)=>{let tries=0,k=0;while(k<n&&tries++<n*30){const u=clL(f.u0+.25,f.u1-.25,r()),v=clL(f.v0+.35,f.v1-.25,r());if(near(f,u,v,.36))continue;
      const kinds=['jug','crimp','sloper','pinch'],kd=kinds[(r()*4)|0];clAddHold(f,u,v,cols[(r()*cols.length)|0],kd,(.08+r()*.06)*(smax||1),0);k++;}};
  const notOn=c=>CLCOLS.filter(x=>x!==c);
  fill(F.S1,36,['blue','green','orange','purple']);fill(F.S2,22,notOn('green'));fill(F.S3,40,['green','blue','yellow','pink']);fill(F.P1a,7,CLCOLS);fill(F.P1b,7,CLCOLS);
  fill(F.P2a,6,CLCOLS);fill(F.P2b,6,CLCOLS);fill(F.P3,22,CLCOLS,1.2);fill(F.BW,26,['green','yellow','pink','orange','purple']);}

/* =====================================================================
   PEOPLE: dcFig rigs from dance.js. On the floor they use its poses; on the wall, IK.
   ===================================================================== */
function clIK(root,mid,l1,l2,T,P,sgn,outQ){root.getWorldPosition(clV);clV2.copy(T).sub(clV);const D=clV2.length(),Dc=clamp(D,Math.abs(l1-l2)+1e-3,(l1+l2)*.9995);
  const ci=clamp((l1*l1+l2*l2-Dc*Dc)/(2*l1*l2),-1,1),th=sgn*(Math.PI-Math.acos(ci));mid.rotation.set(th,0,0);
  clA0.set(0,-l1-l2*Math.cos(th),-l2*Math.sin(th)).normalize();clB0.set(0,-1,0);clB0.addScaledVector(clA0,-clB0.dot(clA0)).normalize();clC0.crossVectors(clA0,clB0);
  if(D<1e-5)clA1.set(0,-1,0);else clA1.copy(clV2).multiplyScalar(1/D);clB1.copy(P).addScaledVector(clA1,-P.dot(clA1));if(clB1.lengthSq()<1e-8)clB1.set(0,0,1).addScaledVector(clA1,-clA1.z);clB1.normalize();clC1.crossVectors(clA1,clB1);
  clM.makeBasis(clA1,clB1,clC1);clM2.makeBasis(clA0,clB0,clC0).transpose();clM.multiply(clM2);clQ.setFromRotationMatrix(clM);
  root.parent.getWorldQuaternion(clQ2);root.quaternion.copy(clQ2.invert()).multiply(clQ);root.updateMatrixWorld(true);if(outQ)outQ.copy(clQ);}
/* foot orientation for a kind of footing: 'wall' toes into the wall, 'floor' flat, 'flat' sole on the wall (walking down) */
function clFootQ(w,kind,q){const a=.3;if(kind==='wall'){clC1.copy(w.N).multiplyScalar(-Math.cos(a)).addScaledVector(w.U,-Math.sin(a));clB1.copy(w.U).multiplyScalar(Math.cos(a)).addScaledVector(w.N,-Math.sin(a));}
  else if(kind==='flat'){clC1.copy(w.U);clB1.copy(w.N);}else{clC1.copy(w.N).negate();clB1.copy(w.U);}
  clA1.crossVectors(clB1,clC1);clM.makeBasis(clA1,clB1,clC1);return q.setFromRotationMatrix(clM);}
function clArmLen(F){return F.A1+F.A2+F.o.ar*.5;}
/* a climber: hip + two hands + two feet, each a little tween in wall coordinates */
function clLimb(){return {u:0,v:0,o:0,fu:0,fv:0,fo:0,tu:0,tv:0,to:0,t0:-9,d:1,lift:0,k:'floor',fk:'floor',hold:-1};}
function clLimbSet(l,u,v,o,k){l.u=l.fu=l.tu=u;l.v=l.fv=l.tv=v;l.o=l.fo=l.to=o;l.k=l.fk=k||l.k;l.t0=-9;}
function clLimbTo(l,u,v,o,t0,d,lift,k){l.fu=l.tu;l.fv=l.tv;l.fo=l.to;l.fk=l.k;l.tu=u;l.tv=v;l.to=o;l.t0=t0;l.d=d;l.lift=lift||0;if(k)l.k=k;}
function clLimbEv(l,t){const s=l.t0<-1?1:ss(0,1,(t-l.t0)/l.d);l.s=s;l.u=clL(l.fu,l.tu,s);l.v=clL(l.fv,l.tv,s);l.o=clL(l.fo,l.to,s)+l.lift*Math.sin(Math.PI*s);return s;}
function clClimber(F,w){return {F,w,hip:clLimb(),H:[clLimb(),clLimb()],P:[clLimb(),clLimb()],lean:.05,look:-.3,roll:0,busy:0,mode:'climb',hipO:.3,rope:null,ropeH:[0,0],lowV:0,step:0,lastStep:-9};}
function clAnkleFromToe(C,u,v,o){const F=C.F,fh=F.fh,fl=F.fl,a=.3;return [u,v+fh*.95*Math.cos(a)+fl*.82*Math.sin(a),o-fh*.95*Math.sin(a)+fl*.82*Math.cos(a)];}
function clGripOf(C,hid){const h=CLH[hid];return [h.u,h.v+h.ey*.55,h.ez*.85+C.F.o.ar*1.05];}
function clToeOf(hid){const h=CLH[hid];return [h.u,h.v+h.ey*.75,h.ez*.55];}
/* start climbing from wherever the body is now: limbs begin at their current places */
function clMount(F,w){const C=clClimber(F,w),o={};F.g.updateMatrixWorld(true);
  F.hip.getWorldPosition(clV4);clToW(w,clV4,o);clLimbSet(C.hip,o.u,o.v,o.o);
  for(let s=0;s<2;s++){clV4.copy(F.hand);F.el[s].localToWorld(clV4);clToW(w,clV4,o);clLimbSet(C.H[s],o.u,o.v,o.o,'free');
    F.an[s].getWorldPosition(clV4);clToW(w,clV4,o);clLimbSet(C.P[s],o.u,Math.max(w.fv+F.fh,o.v),o.o,'floor');}
  clBlendStart(F);F.cm=C;return C;}
/* where should the hips be so both hands reach their holds? */
function clPlanHip(C,o){const F=C.F,sh=F.o.T-.055,reach=clArmLen(F)*.93,H=C.H;let u=(H[0].tu+H[1].tu)/2,v=Math.max(H[0].tv,H[1].tv)-sh-clArmLen(F)*.62;
  for(let it=0;it<10;it++)for(let s=0;s<2;s++){const su=u+(s?1:-1)*F.W*.98,sv=v+sh,du=H[s].tu-su,dv=H[s].tv-sv,dO=H[s].to-(o-.02),d=Math.hypot(du,dv,dO);
    if(d>reach){const k=(d-reach)/Math.hypot(du,dv);u+=du*k*.6;v+=dv*k*.6;}}
  return [u,v];}
/* choose a foothold for each foot near the new hips (route holds and foot chips of the same colour), or the floor, or smear */
function clPlanFeet(C,hu,hv,ho,rt,t0){const F=C.F,w=C.w,L1=F.L1,reach=2*L1*.95,used=[C.H[0].hold,C.H[1].hold];
  for(let s=0;s<2;s++){const sd=s?1:-1,jx=hu+sd*F.W*.45;let best=null,bs=-1e9;
    if(hv-w.fv<(2*L1+F.fh)*.97){/* the floor is in reach */best={floor:1,u:hu+sd*.1,v:w.fv+F.fh,o:Math.max(.12,ho-.02)};bs=-1;}
    else if(rt){const cand=rt.ids.concat(rt.feet);for(let i=0;i<cand.length;i++){const id=cand[i];if(used.indexOf(id)>=0||id===C.P[1-s].hold&&s===1)continue;const t=clToeOf(id),a=clAnkleFromToe(C,t[0],t[1],t[2]);
        if(sd*(a[0]-hu)<-.06)continue;const d=Math.hypot(a[0]-jx,a[1]-hv,a[2]-ho);if(d>reach||a[1]>hv-.12)continue;const sc=a[1]-Math.abs(a[0]-(hu+sd*.14))*.8;if(sc>bs){bs=sc;best={id,u:a[0],v:a[1],o:a[2]};}}}
    if(!best){const a=clAnkleFromToe(C,hu+sd*.14,hv-.36,.0);best={u:a[0],v:a[1],o:a[2]};}
    if(s===1&&best.id!=null&&best.id===C.P[0].hold){const a=clAnkleFromToe(C,hu+.14,hv-.34,0);best={u:a[0],v:a[1],o:a[2]};}
    const P=C.P[s],far=Math.hypot(P.tu-best.u,P.tv-best.v)>.03||P.k!==(best.floor?'floor':'wall');
    if(far)clLimbTo(P,best.u,best.v,best.o,t0+s*.42,.5,best.floor?.05:.1,best.floor?'floor':'wall');P.hold=best.id==null?-1:best.id;}}
/* one move: hand s to hold hid, then the hips follow, then the feet step up */
function clMove(C,s,hid,t0,rt,quick){const g=clGripOf(C,hid),k=quick?.7:1;clLimbTo(C.H[s],g[0],g[1],g[2],t0,.55*k,.1,'wall');C.H[s].hold=hid;
  const hp=clPlanHip(C,C.hipO);clLimbTo(C.hip,hp[0],hp[1],C.hipO,t0+.4*k,.75*k,0);clPlanFeet(C,hp[0],hp[1],C.hipO,rt,t0+.95*k);C.busy=t0+(.95+.42+.5)*k;}
/* hands onto two holds at once (getting on the wall) */
function clGrab(C,h0,h1,t0,rt){const a=clGripOf(C,h0),b=clGripOf(C,h1);clLimbTo(C.H[0],a[0],a[1],a[2],t0,.6,.06,'wall');clLimbTo(C.H[1],b[0],b[1],b[2],t0+.15,.6,.06,'wall');C.H[0].hold=h0;C.H[1].hold=h1;
  const F=C.F;clLimbTo(C.hip,(a[0]+b[0])/2,C.w.fv+F.L-.02,C.hipO,t0,.6,0);C.busy=t0+.8;}
/* the pose of a climber, every frame */
function clClimbApply(C){const F=C.F,w=C.w,t=CL.t,o=F.o;clLimbEv(C.hip,t);for(let s=0;s<2;s++){clLimbEv(C.H[s],t);clLimbEv(C.P[s],t);}
  if(C.mode==='lower')clLowerUpd(C);
  clWP(w,C.hip.u,C.hip.v,C.hip.o,clV4);F.g.position.set(clV4.x,clV4.y-F.L,clV4.z);F.g.rotation.set(0,Math.atan2(-w.N.x,-w.N.z),0);
  F.torso.rotation.set(C.lean,0,C.roll);F.head.rotation.set(C.look,0,0);F.hip.rotation.set(0,0,0);F.g.updateMatrixWorld(true);
  const sh=F.A1,l2=F.A2+o.ar*.5;
  for(let s=0;s<2;s++){const h=C.H[s],sd=s?1:-1;F.tw[s].rotation.set(0,0,0);
    if(h.k==='rope'&&C.rope){clRopeAt(C,C.ropeH[s],clV5);}else clWP(w,h.u,h.v,h.o,clV5);
    clP2.copy(w.U).multiplyScalar(-1).addScaledVector(w.R,sd*.8).addScaledVector(w.N,.5);clIK(F.sh[s],F.el[s],sh,l2,clV5,clP2,-1);}
  for(let s=0;s<2;s++){const P=C.P[s],sd=s?1:-1;clWP(w,P.u,P.v,P.o,clV5);
    if(C.mode==='lower'||P.k==='flat')clP2.copy(w.U).addScaledVector(w.R,sd*.5);else clP2.copy(w.R).multiplyScalar(sd).addScaledVector(w.N,.6).addScaledVector(w.U,.15);
    clIK(F.lg[s],F.kn[s],F.L1,F.L1,clV5,clP2,1,clQ3);
    /* the foot: blend between the old and new footing */
    clFootQ(w,P.fk,clQ);clFootQ(w,P.k,clQ2);clQ.slerp(clQ2,P.s==null?1:P.s);clQ3.multiply(clQ2.setFromAxisAngle(clV.set(1,0,0),F.kn[s].rotation.x));
    F.an[s].quaternion.copy(clQ3.invert()).multiply(clQ);}
  F.g.updateMatrixWorld(true);}
/* the rope point at height h above the harness (for hands on the rope while lowering) */
function clRopeAt(C,h,out){clHarness(C.F,clV);const A=C.rope;out.copy(A).sub(clV);const L=out.length();return out.multiplyScalar(Math.min(h,L*.9)/Math.max(L,1e-4)).add(clV);}
function clHarness(F,out){out.set(0,-.01,F.W*.8);return F.hip.localToWorld(out);}
/* lowering: sit back, hips go down the wall, feet walk */
function clLowerUpd(C){const F=C.F,w=C.w,t=CL.t,dt=CL.dt;const goal=w.fv+F.L*1.05;
  if(C.hip.t0<-1||t>C.hip.t0+C.hip.d){const nv=Math.max(goal,C.hip.v-.38*dt);C.hip.u=C.hip.tu=C.hip.fu=C.hip.u;C.hip.v=C.hip.tv=C.hip.fv=nv;C.hip.o=C.hip.to=C.hip.fo=C.hipO;C.hip.t0=-9;C.lowV=nv;}
  else C.lowV=C.hip.v;
  if(C.lowV<=goal+.001){C.lowDone=true;return;}
  for(let s=0;s<2;s++){const P=C.P[s],busy=t<P.t0+P.d;if(busy)continue;const other=C.P[1-s],ob=t<other.t0+other.d;const want=C.hip.v-.1;
    if(!ob&&(P.k!=='flat'||P.tv-want>.13+s*.03)){clLimbTo(P,C.hip.u+(s?1:-1)*.13,want-.06,F.fh+.004,t,.42,.08,'flat');if(!clQuiet()&&t-C.lastStep>.3){C.lastStep=t;puff(.05,.08,700);}break;}}}

/* ---------- floor people: the dance poses, walking routes, and a few of our own poses ---------- */
const CLPOSE={
  belay(o,b,F){dcRest(o);dcLeg(o,0,.05,.13,.2,0);dcLeg(o,1,-.08,.13,.25,0);o[DCTX]=.06;o[DCHX]=-.55;},
  look(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=-.5;o[DCTY]=.05;},
  point(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,2.45,.55,.15,0);o[DCHX]=-.4;o[DCHY]=-.2;},
  hips(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,.55,-.2,1.9,0);dcArm(o,1,.55,-.2,1.9,0);},
  shake(o,b,F){dcRest(o);const w=Math.sin(b*14);dcArm(o,0,.35+.12*w,.3,.25+.2*w,0,.25*w);dcArm(o,1,.35-.12*w,.3,.25-.2*w,0,-.25*w);dcDip(o,.08+.05*Math.abs(w));o[DCHZ]=.05*w;},
  hi5(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,2.3,1.0,.25,0);o[DCHX]=-.25;},
  hi5L(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,2.3,1.0,.25,0);o[DCHX]=-.1;},
  reach(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,1.1,1.2,.6,0);dcArm(o,1,1.1,1.2,.6,0);dcDip(o,.15);o[DCTX]=.25;o[DCHX]=.2;},
  bend(o,b,F){dcRest(o);dcDip(o,.45);o[DCTX]=.42;o[DCHX]=.15;dcArm(o,0,1.0,1.25,.7,0);dcArm(o,1,1.0,1.25,.7,0);},
  wave(o,b,F){DCPOSE.hello(o,b,F);},
  clap(o,b,F){DCPOSE.clap(o,b,F);},
  yay(o,b,F){DCPOSE.yay(o,b,F);},
  idle(o,b,F){DCPOSE.idle(o,b,F);}};
function clDo(F,mv){if(F.mv===mv)return;F.pa.set(F.cur);F.mv=mv;F.mb=CL.t;F.mt=CL.t;}
function clPlace(F,x,z,yaw,gy){F.cm=null;F.rt=null;F.px=x;F.pz=z;F.yaw=F.yawT=F.face=yaw||0;F.wk=0;F.snap=true;F.gy=gy||0;F.post=null;F.bl=null;}
function clWalk(F,pts,speed,face){F.cm=null;const R=dcRoute(pts,.5);F.rt=R;F.rt0=CL.t;F.rtD=Math.max(.8,R.L/(speed||.9)*1.2);F.face=face==null?F.yaw:face;F.dist=0;}
function clFaceTo(F,x,z){return Math.atan2(x-F.px,z-F.pz);}
const clRo={x:0,z:0,hx:0,hz:1};
function clFloorApply(F,dt){let v=0;if(F.rt){const R=F.rt,u=clamp((CL.t-F.rt0)/F.rtD,0,1),e=ss(0,1,u),s=e*R.L;v=(u>0&&u<1)?6*u*(1-u)/F.rtD*R.L:0;dcRAt(R,s,clRo);F.px=clRo.x;F.pz=clRo.z;F.dist=s;if(v>.05)F.yawT=Math.atan2(clRo.hx,clRo.hz);if(u>=1){F.rt=null;F.yawT=F.face;}}
  F.wk+=((v>.04?1:0)-F.wk)*(1-Math.exp(-dt/.16));F.wa=clamp(v/.9,0,1)*.42;F.yaw+=clWrap(F.yawT-F.yaw)*(1-Math.exp(-dt/.22));
  const t=F.tgt,w=ss(0,.42,CL.t-F.mt),b=(CL.t-F.mb)*1.6;(CLPOSE[F.mv]||CLPOSE.idle)(F.pb,b,F);
  if(w<1){for(let i=0;i<DCN;i++)t[i]=clL(F.pa[i],F.pb[i],w);}else t.set(F.pb);
  if(F.wk>.002){DCPOSE.walk(F.pw,0,F);for(let i=0;i<DCN;i++)t[i]=clL(t[i],F.pw[i],F.wk);}
  const c=F.cur,k=F.snap?1:1-Math.exp(-dt/.06);F.snap=false;for(let i=0;i<DCN;i++)c[i]+=(t[i]-c[i])*k;
  dcApply(F,c);if(F.gy){F.g.position.y+=F.gy;F.g.updateMatrixWorld(true);}}
/* blending between floor poses and wall poses, so nobody pops */
function clJoints(F){if(!F.js)F.js=[F.torso,F.head,F.sh[0],F.sh[1],F.tw[0],F.tw[1],F.el[0],F.el[1],F.lg[0],F.lg[1],F.kn[0],F.kn[1],F.an[0],F.an[1],F.g];return F.js;}
function clBlendStart(F,d){const J=clJoints(F);if(!F.blq)F.blq=J.map(()=>new THREE.Quaternion());F.blp=F.blp||new THREE.Vector3();J.forEach((j,i)=>F.blq[i].copy(j.quaternion));F.blp.copy(F.g.position);F.bl={t0:CL.t,d:d||.45};}
function clBlendApply(F){const b=F.bl;if(!b)return;const k=ss(0,1,(CL.t-b.t0)/b.d);if(k>=1){F.bl=null;return;}const J=clJoints(F);
  for(let i=0;i<J.length;i++){clQ.copy(J[i].quaternion);J[i].quaternion.copy(F.blq[i]).slerp(clQ,k);}F.g.position.lerpVectors(F.blp,clV.copy(F.g.position),k);F.g.updateMatrixWorld(true);}
/* hand IK for people standing on the floor (holding hands, belaying, high five, tying in) */
function clHandTo(F,s,T,pole){F.tw[s].rotation.set(0,0,0);if(pole)clP2.copy(pole);else{clP2.set(0,-1,0);clS.set(s?-1:1,0,0).applyQuaternion(F.g.quaternion);clP2.addScaledVector(clS,.7);}
  clIK(F.sh[s],F.el[s],F.A1,F.A2+F.o.ar*.5,T,clP2,-1);}

/* =====================================================================
   THE PLACE: the North End street and the gym (one scene; only one part is shown at a time)
   ===================================================================== */
function clBrick(c,x,y,w,h,base,sc){c.fillStyle='#8a7a6a';c.fillRect(x,y,w,h);const r=clRng(base.length*31+(w|0)),bw=14*sc,bh=6*sc;
  for(let j=0;j*bh<h;j++)for(let i=-1;i*bw<w;i++){const k=r(),bx=x+i*bw+(j%2)*bw/2,by=y+j*bh;c.fillStyle=base[(k*base.length)|0];c.fillRect(bx+1,by+1,bw-1.5,bh-1.5);if(r()<.2){c.fillStyle='rgba(0,0,0,'+(r()*.12)+')';c.fillRect(bx+1,by+1,bw-1.5,bh-1.5);}}}
function clBrickTex(base){return cvs(512,512,(c,w,h)=>clBrick(c,0,0,w,h,base,2.2));}
const CLBR=[['#9a4a36','#a8543c','#8f4430','#b05e44','#94503c'],['#7a4a3a','#87513f','#6e4234','#92604a'],['#b27a52','#c08a5e','#a56f4a','#ba8458'],['#8c3d33','#9c4639','#7f372e','#a84f40']];
/* one facade, drawn into a cell of the atlas: brick, windows with sills, a shopfront and its sign, maybe a fire escape */
function clFacade(c,X,Y,W,H,o){c.save();c.beginPath();c.rect(X,Y,W,H);c.clip();clBrick(c,X,Y,W,H,CLBR[o.b%4],1.6);
  const fl=o.floors,fh=(H-210)/fl,nw=o.nw;
  for(let f=0;f<fl;f++)for(let i=0;i<nw;i++){const wx=X+W*(i+.5)/nw-26,wy=Y+20+f*fh+fh*.18,ww=52,wh=fh*.6;
    c.fillStyle='#e9e2d2';c.fillRect(wx-5,wy-8,ww+10,8);c.fillRect(wx-6,wy+wh,ww+12,9);
    const g=c.createLinearGradient(0,wy,0,wy+wh);g.addColorStop(0,'#40556a');g.addColorStop(1,'#1d2733');c.fillStyle=g;c.fillRect(wx,wy,ww,wh);
    c.fillStyle='rgba(255,230,170,'+(((i*7+f*3+o.b)%5===0)?.55:0)+')';c.fillRect(wx+3,wy+3,ww-6,wh-6);
    c.fillStyle='#ece6da';c.fillRect(wx+ww/2-2,wy,4,wh);c.fillRect(wx,wy+wh*.48,ww,4);
    if((i+f+o.b)%3===0){c.fillStyle='#5a3a24';c.fillRect(wx-4,wy+wh+9,ww+8,10);c.fillStyle=['#ff5f7a','#ffd23f','#ff9fd0','#f2f2f2'][(i+f)%4];for(let k=0;k<6;k++){c.beginPath();c.arc(wx+k*10+2,wy+wh+8,5,0,7);c.fill();}
      c.fillStyle='#3f8a3a';for(let k=0;k<5;k++){c.beginPath();c.arc(wx+k*11+6,wy+wh+11,4,0,7);c.fill();}}}
  /* cornice */
  c.fillStyle='#d8cfbf';c.fillRect(X,Y,W,14);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(X,Y+14,W,4);
  /* shopfront */
  const sy=Y+H-190;c.fillStyle=o.shopC||'#2f4f3a';c.fillRect(X+10,sy,W-20,190);
  c.fillStyle='#16202a';c.fillRect(X+26,sy+64,W*.5-40,112);c.fillRect(X+W*.5+40,sy+64,W*.5-66,112);
  c.fillStyle='rgba(255,225,160,.55)';c.fillRect(X+30,sy+68,W*.5-48,104);c.fillRect(X+W*.5+44,sy+68,W*.5-74,104);
  c.fillStyle='#2a1c14';c.fillRect(X+W*.5-30,sy+60,60,130);c.fillStyle='#c9a24a';c.fillRect(X+W*.5+18,sy+120,6,6);
  /* sign band */
  c.fillStyle=o.signC||'#f3e9d2';c.fillRect(X+18,sy+8,W-36,46);c.fillStyle=o.signT||'#2a2a2a';c.textAlign='center';c.textBaseline='middle';
  let fs=34;c.font='800 '+fs+'px Georgia,serif';while(c.measureText(o.word).width>W-70&&fs>14){fs-=2;c.font='800 '+fs+'px Georgia,serif';}c.fillText(o.word,X+W/2,sy+32);
  if(o.gym){/* the gym: a mountain sign over the door */
    c.fillStyle='#1f2f4f';c.fillRect(X+30,sy-150,W-60,120);c.fillStyle='#ffffff';c.beginPath();c.moveTo(X+70,sy-50);c.lineTo(X+120,sy-120);c.lineTo(X+150,sy-85);c.lineTo(X+175,sy-110);c.lineTo(X+220,sy-50);c.closePath();c.fill();
    c.fillStyle='#ff8a1f';c.beginPath();c.moveTo(X+120,sy-120);c.lineTo(X+108,sy-103);c.lineTo(X+132,sy-103);c.closePath();c.fill();
    c.fillStyle='#ffd23f';c.font='900 40px "Baloo 2",Arial,sans-serif';c.textAlign='left';c.fillText('LITTLE PEAKS',X+235,sy-105);c.fillStyle='#ffffff';c.font='800 26px "Baloo 2",Arial,sans-serif';c.fillText('CLIMBING GYM',X+238,sy-68);}
  c.restore();}
function clRoadTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#6a5a50';c.fillRect(0,0,w,h);const r=clRng(11);for(let j=0;j<16;j++)for(let i=-1;i<9;i++){const x=i*32+(j%2)*16,y=j*16,k=r();c.fillStyle=['#8a4a3a','#7a4234','#955440','#6f3e32','#8a5a48'][(k*5)|0];c.fillRect(x+1,y+1,30,14);}});}
function clSkyTex(){return cvs(64,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5d8fd0');g.addColorStop(.45,'#9cc2ea');g.addColorStop(.62,'#ffd9b0');g.addColorStop(.75,'#ffe9cf');g.addColorStop(1,'#d8d0c8');c.fillStyle=g;c.fillRect(0,0,w,h);});}
function clPanelTex(){return cvs(512,512,(c,w,h)=>{c.fillStyle='#f4f2ee';c.fillRect(0,0,w,h);const r=clRng(5);for(let i=0;i<1600;i++){c.fillStyle='rgba(0,0,0,'+(r()*.05)+')';c.fillRect(r()*w,r()*h,2+r()*5,2+r()*5);}
  for(let i=0;i<220;i++){c.fillStyle='rgba(255,255,255,'+(r()*.25)+')';c.beginPath();c.arc(r()*w,r()*h,1+r()*3,0,7);c.fill();}
  for(let y=26;y<h;y+=51.2)for(let x=26;x<w;x+=51.2){c.fillStyle='#8c8a86';c.beginPath();c.arc(x,y,4.2,0,7);c.fill();c.fillStyle='#2a2a2a';c.beginPath();c.arc(x,y,2.2,0,7);c.fill();}
  c.fillStyle='rgba(40,40,40,.55)';c.fillRect(0,0,w,2);c.fillRect(0,0,2,h);});}
function clMatTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#3d5f8c';c.fillRect(0,0,w,h);const r=clRng(9);for(let i=0;i<900;i++){c.fillStyle='rgba(255,255,255,'+(r()*.04)+')';c.fillRect(r()*w,r()*h,3,3);}
  c.fillStyle='#2c4a70';c.fillRect(0,0,w,5);c.fillRect(0,0,5,h);c.fillStyle='rgba(255,255,255,.08)';c.fillRect(0,5,w,2);});}
function clViewTex(){return cvs(1024,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7fb0e8');g.addColorStop(.6,'#ffe0bc');g.addColorStop(1,'#ffd0a0');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='rgba(255,255,255,.8)';[[180,90,60],[620,60,80],[880,120,50]].forEach(q=>{c.beginPath();c.ellipse(q[0],q[1],q[2],q[2]*.35,0,0,7);c.fill();c.beginPath();c.ellipse(q[0]+q[2]*.5,q[1]-8,q[2]*.6,q[2]*.3,0,0,7);c.fill();});
  /* the steeple in the distance */
  c.fillStyle='#e9e3d6';c.fillRect(700,170,36,140);c.beginPath();c.moveTo(696,170);c.lineTo(718,60);c.lineTo(740,170);c.fill();c.fillStyle='#8c3d33';c.fillRect(694,300,48,120);c.fillStyle='#c9a24a';c.beginPath();c.arc(718,56,5,0,7);c.fill();
  const r=clRng(3);let x=0;while(x<w){const bw=70+r()*110,bh=150+r()*150,y=h-bh;c.fillStyle=['#8a4232','#7a3a2c','#9a5440','#6e3a2e','#a8604a'][(r()*5)|0];c.fillRect(x,y,bw+1,bh);
    c.fillStyle='#4a3a32';c.fillRect(x,y-8,bw+1,8);if(r()<.6){c.fillStyle='#5a3a30';c.fillRect(x+bw*.7,y-30,14,24);}
    if(r()<.4){c.strokeStyle='#2a2a2a';c.lineWidth=2;c.strokeRect(x+10,y-20,bw*.4,12);}
    for(let fy=y+16;fy<h-20;fy+=34)for(let fx=x+10;fx<x+bw-18;fx+=26){c.fillStyle=r()<.2?'#ffd890':'#2a3442';c.fillRect(fx,fy,13,20);}x+=bw;}});}
function clFrontTex(){return cvs(1024,512,(c,w,h)=>{clBrick(c,0,0,w,h,CLBR[0],1.4);const X=640;c.fillStyle='#1f2f4f';c.fillRect(X,90,360,150);c.fillStyle='#fff';c.beginPath();c.moveTo(X+20,215);c.lineTo(X+70,130);c.lineTo(X+105,170);c.lineTo(X+130,140);c.lineTo(X+180,215);c.closePath();c.fill();
  c.fillStyle='#ffd23f';c.font='900 52px "Baloo 2",Arial,sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillText('LITTLE',X+190,150);c.fillText('PEAKS',X+190,200);
  /* the door we came in by */c.fillStyle='#e8e2d6';c.fillRect(518,382,76,130);c.fillStyle='#3a2a20';c.fillRect(524,388,64,124);c.fillStyle='rgba(255,230,180,.5)';c.fillRect(532,396,48,50);c.fillStyle='#c9a24a';c.fillRect(578,452,5,8);});}
function clDotTex(){return cvs(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,240,180,.9)');g.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});}
function clRingTex(){return cvs(128,128,c=>{c.lineWidth=13;c.strokeStyle='rgba(255,255,255,.95)';c.beginPath();c.arc(64,64,50,0,7);c.stroke();c.lineWidth=8;c.strokeStyle='#ffb300';c.beginPath();c.arc(64,64,50,0,7);c.stroke();
  c.lineWidth=3;c.strokeStyle='rgba(255,240,150,.8)';c.beginPath();c.arc(64,64,59,0,7);c.stroke();});}
function clStarTex(){return cvs(64,64,c=>{c.translate(32,32);c.fillStyle='#ffc21a';c.strokeStyle='#ffffff';c.lineWidth=3;c.beginPath();for(let k=0;k<10;k++){const a=k/10*6.2832-1.5708,r=k%2?11:27;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.stroke();c.fill();});}
function clPtTex(){return cvs(64,64,c=>{c.fillStyle='#ffffff';c.beginPath();c.arc(32,32,28,0,7);c.fill();c.fillStyle='#22c35a';c.beginPath();c.arc(32,32,22,0,7);c.fill();c.fillStyle='#ffffff';c.beginPath();c.arc(32,32,8,0,7);c.fill();});}
function clBlobTex(){return cvs(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});}
/* a quad list with uvs (world metres / 2) and per-vertex colours -> one mesh */
function clQB(){return {p:[],n:[],c:[],u:[]};}
function clQuad(B,a,b,c,d,col){const k=C(col);clV.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);clV2.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]);clV3.crossVectors(clV,clV2).normalize();const lu=clV.length()||1,lv=clV2.length()||1;
  const ux=clV.x/lu,uy=clV.y/lu,uz=clV.z/lu,vx=clV2.x/lv,vy=clV2.y/lv,vz=clV2.z/lv;const uv=p=>[((p[0]-a[0])*ux+(p[1]-a[1])*uy+(p[2]-a[2])*uz)/2,((p[0]-a[0])*vx+(p[1]-a[1])*vy+(p[2]-a[2])*vz)/2];
  [a,b,c,a,c,d].forEach(p=>{B.p.push(p[0],p[1],p[2]);B.n.push(clV3.x,clV3.y,clV3.z);B.c.push(k.r,k.g,k.b);const q=uv(p);B.u.push(q[0],q[1]);});}
function clQMesh(B,mat,par){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));G.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));G.computeBoundingSphere();const m=new THREE.Mesh(G,mat);if(par)par.add(m);return m;}
function clFrame(O,R,U,u0,u1,v0,v1){const N=new THREE.Vector3().crossVectors(R,U).normalize();return {O,R:R.clone().normalize(),U:U.clone().normalize(),N,u0,u1,v0,v1,fv:0};}

function clBuild(){if(CL.built)return;CL.built=true;dcGeo();const G=DCG,S=new THREE.Scene();S.background=new THREE.Color(0x9cc2ea);const W=CL.W={scene:S};
  const lit=G.lit;
  /* ---------------- the street ---------------- */
  const st=W.street=new THREE.Group();S.add(st);const z0=CLSTZ;
  const sky=new THREE.Mesh(new THREE.SphereGeometry(420,24,12),new THREE.MeshBasicMaterial({map:clSkyTex(),side:THREE.BackSide,depthWrite:false,fog:false}));sky.position.set(0,-60,z0);sky.renderOrder=-1;st.add(sky);
  const gnd=new THREE.Mesh(new THREE.PlaneGeometry(220,160),new THREE.MeshStandardMaterial({color:C('#6e625a'),roughness:1}));gnd.rotation.x=-Math.PI/2;gnd.position.set(20,-.03,z0);st.add(gnd);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(80,7.4),new THREE.MeshStandardMaterial({map:rep(clRoadTex(),24,2.4),roughness:.9}));road.rotation.x=-Math.PI/2;road.position.set(-6,0,z0);st.add(road);
  {const b=[];[-1,1].forEach(sd=>{dcPut(b,G.box,'#a9a49a',-6,.06,z0+sd*3.15,80,.12,1.1);dcPut(b,G.box,'#8e8a82',-6,.06,z0+sd*2.58,80,.13,.12);});
    /* the Haymarket entrance: a little kiosk with a stair going down */
    dcPut(b,G.box,'#2f4a3a',-22.6,1.6,z0-2.2,3.4,.12,2.0);[-24.2,-21.0].forEach(x=>[z0-3.1,z0-1.3].forEach(z=>dcPut(b,G.box,'#2f4a3a',x,.8,z,.1,1.6,.1)));
    dcPut(b,G.box,'#1a1d22',-22.6,.02,z0-2.2,3.0,.06,1.6);for(let i=0;i<5;i++)dcPut(b,G.box,'#7a7a7a',-22.6+.3*i-.6,.045,z0-2.2,.06,.03,1.6);
    dcPut(b,G.box,'#ed8b00',-22.6,1.74,z0-2.2,3.42,.08,2.02);
    /* lamp posts */
    for(let x=-18;x<=8;x+=8.5){[-1,1].forEach(sd=>{if(x>5&&sd>0)return;const z=z0+sd*3.35;dcPut(b,G.cyl,'#1d2228',x,1.7,z,.05,3.4,.05);dcPut(b,G.box,'#1d2228',x,3.42,z,.24,.04,.24);dcPut(b,G.cyl,'#1d2228',x,3.75,z,.03,.12,.03);});}
    /* cafe tables, chairs and flower pots */
    [[-12.6,1],[-11.3,1],[-4.5,-1],[1.2,-1]].forEach(q=>{const z=z0+q[1]*3.2;dcPut(b,G.cyl,'#2a2a2a',q[0],.38,z,.03,.76,.03);dcPut(b,G.cyl,'#e8e2d6',q[0],.77,z,.32,.03,.32);[-1,1].forEach(k=>{dcPut(b,G.box,'#2f6a3a',q[0]+k*.5,.45,z,.36,.04,.36);dcPut(b,G.box,'#2f6a3a',q[0]+k*.68,.7,z,.04,.5,.36);});});
    [-15.8,-8.6,-1.6,10.2].forEach((x,i)=>{const z=z0+(i%2?3.3:-3.3);dcPut(b,G.cyl,'#b0603a',x,.25,z,.22,.5,.22);dcPut(b,G.sph,['#ff5f7a','#ffd23f','#ff9fd0','#ffffff'][i],x,.62,z,.26,.2,.26);dcPut(b,G.sph,'#3f8a3a',x,.55,z,.28,.15,.28);});
    W.stLit=dcMesh(b,null,st);}
  /* the lamp glass glows */
  {const b=[];for(let x=-18;x<=8;x+=8.5)[-1,1].forEach(sd=>{if(!(x>5&&sd>0))dcPut(b,G.box,'#ffe9b8',x,3.58,z0+sd*3.35,.16,.28,.16);});dcMesh(b,G.glow,st);}
  /* buildings: a textured front (one atlas, one draw) and a plain body behind it */
  const AT=cvs(2048,2048,(c)=>{c.fillStyle='#777';c.fillRect(0,0,2048,2048);
    const D=CL.facades=[{b:0,word:'BAKERY',shopC:'#7a2f2f',signC:'#f6e7c8',floors:3,nw:3},{b:1,word:'PIZZA',shopC:'#2f4f3a',floors:3,nw:3},{b:2,word:'FLOWERS',shopC:'#2f3f6a',signC:'#ffe9f0',floors:4,nw:3},{b:3,word:'CAFFÈ',shopC:'#3a2a20',signC:'#e9dcc6',floors:3,nw:3},
      {b:2,word:'BOOKS',shopC:'#4a3a6a',floors:4,nw:3},{b:0,word:'GELATO',shopC:'#2f6a6a',signC:'#ffffff',floors:3,nw:3},{b:1,word:'PASTRY',shopC:'#6a3a2a',signC:'#fff0d6',floors:3,nw:3},{b:3,word:'',shopC:'#1f2f4f',signC:'#1f2f4f',floors:3,nw:4,gym:1}];
    D.forEach((o,i)=>clFacade(c,(i%4)*512,((i/4)|0)*1024,512,1024,o));});
  {const P=[],N=[],U=[],B=[];const fac=(x0,x1,zf,sd,h,cell)=>{/* sd=+1 faces +z (south side), -1 faces -z (north side) */const cu=(cell%4)/4,cv=1-((cell/4)|0)/2,uL=cu,uR=cu+.25,vT=cv,vB=cv-.5;
      const xa=sd>0?x0:x1,xb=sd>0?x1:x0;const q=[[xa,0,zf,uL,vB],[xb,0,zf,uR,vB],[xb,h,zf,uR,vT],[xa,h,zf,uL,vT]];[0,1,2,0,2,3].forEach(i=>{P.push(q[i][0],q[i][1],q[i][2]);N.push(0,0,sd);U.push(q[i][3],q[i][4]);});
      /* the brick body sits 25 cm behind the painted front, so phones with a coarse depth buffer never see the two fight */dcPut(B,G.box,CLBR[cell%4][0],(x0+x1)/2,h/2,zf-sd*4.25,x1-x0-.02,h,8);dcPut(B,G.box,'#d8cfbf',(x0+x1)/2,h+.12,zf-sd*.2,x1-x0+.1,.24,.5);};
    /* south side (z0-3.7) and north side (z0+3.7); the gym is on the north side at x 2.4..9 */
    const SX=[[-26,-19.5,0,10],[-19.5,-13,6,11],[-13,-7,2,12.5],[-7,-1.5,4,10.5],[-1.5,4.5,6,12],[4.5,11,1,10]],NX=[[-26,-20,3,11],[-20,-14,1,10],[-14,-8,5,12],[-8,-2.4,6,10.5],[-2.4,2.4,0,11.5],[2.4,9,7,12.5],[9,15,2,10]];
    SX.forEach(q=>fac(q[0],q[1],z0-3.7,1,q[3],q[2]));NX.forEach(q=>fac(q[0],q[1],z0+3.7,-1,q[3],q[2]));
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
    const fm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:AT,roughness:.92}));st.add(fm);
    /* awnings, fire escapes, the gym door canopy */
    [[-16.2,-1,'#c8463a'],[-10,-1,'#2f6a4a'],[-4.2,-1,'#d9a62a'],[1.5,-1,'#3a5a9a'],[-23,1,'#9a3a5a'],[-11,1,'#c8463a'],[-5.2,1,'#2f6a6a'],[0,1,'#d9a62a']].forEach(q=>{const zf=z0+q[1]*3.7,dir=-q[1];dcPut(B,G.box,q[2],q[0],2.95,zf+dir*.55,2.8,.06,1.1,dir*.35,0,0);});
    [[-16.2,-1],[-10,1],[-4.2,-1],[-5.2,1]].forEach(q=>{const zf=z0+q[1]*3.7,dir=-q[1];for(let f=0;f<3;f++){const y=4.6+f*2.6;dcPut(B,G.box,'#1d1f22',q[0],y,zf+dir*.45,2.4,.05,.9);dcPut(B,G.box,'#1d1f22',q[0],y+.5,zf+dir*.88,2.4,.04,.04);
        for(let k=-3;k<=3;k++)dcPut(B,G.box,'#1d1f22',q[0]+k*.38,y+.25,zf+dir*.88,.025,.5,.025);dcPut(B,G.box,'#1d1f22',q[0]+.8,y-1.3,zf+dir*.6,.04,2.6,.04,.25,0,0);}});
    dcPut(B,G.box,'#1f2f4f',5.7,2.5,z0+3.7-.58,2.2,.07,1.0,-.2,0,0);
    /* the church at the end of the street: brick tower, belfry, white spire, a golden ball */
    const cx=32,cz=z0;dcPut(B,G.box,'#8c3d33',cx,8,cz,5,16,5);dcPut(B,G.box,'#e9e3d6',cx,16.3,cz,5.3,.6,5.3);dcPut(B,G.box,'#e9e3d6',cx,18,cz,4,3,4);dcPut(B,G.box,'#30343a',cx,18,cz,4.05,1.8,1.4);dcPut(B,G.box,'#30343a',cx,18,cz,1.4,1.8,4.05);
    dcPut(B,G.box,'#e9e3d6',cx,20.2,cz,3.2,1.4,3.2);dcPut(B,G.cyl,'#e9e3d6',cx,22.4,cz,1.3,3,1.3);dcPut(B,dcTp(0,1,8),'#e9e3d6',cx,27,cz,1.25,7,1.25);dcPut(B,G.sph,'#d8b04a',cx,30.6,cz,.3,.3,.3);
    for(let k=-1;k<=1;k+=2)dcPut(B,G.box,'#e9e3d6',cx-2.51,10+k*3,cz,.05,2.2,1.0);
    dcMesh(B,null,st);}
  /* the Haymarket sign */
  {const t=cvs(512,96,(c,w,h)=>{c.fillStyle='#1f2a33';c.fillRect(0,0,w,h);c.fillStyle='#ed8b00';c.fillRect(0,h-16,w,16);c.fillStyle='#fff';c.font='800 54px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('HAYMARKET',w/2,h/2-8);});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.37),new THREE.MeshBasicMaterial({map:t}));m.rotation.y=Math.PI/2;m.position.set(-20.86,2.08,z0-2.2);st.add(m);
    const st2=new THREE.Mesh(new THREE.BoxGeometry(.06,.42,1.98),lit);st2.position.set(-20.9,2.08,z0-2.2);st.add(st2);}
  /* string lights: bulbs (one instanced mesh), their glow (one points cloud) and the wires (one line set) */
  {const bulbs=[],wire=[];for(let i=0;i<7;i++){const x0=-19+i*3.6,x1=x0+2.6,za=z0-3.6,zb=z0+3.6,n=17;let px=0,py=0,pz=0;
      for(let k=0;k<=n;k++){const u=k/n,x=clL(x0,x1,u),z=clL(za,zb,u),y=5.3-Math.sin(Math.PI*u)*.75;if(k>0)wire.push(px,py,pz,x,y,z);px=x;py=y;pz=z;if(k>0&&k<n)bulbs.push(x,y-.07,z);}}
    const nb=bulbs.length/3,bm=new THREE.InstancedMesh(new THREE.SphereGeometry(.055,8,6),new THREE.MeshBasicMaterial({color:C('#ffe2a0')}),nb),dm=new THREE.Object3D();
    for(let i=0;i<nb;i++){dm.position.set(bulbs[i*3],bulbs[i*3+1],bulbs[i*3+2]);dm.updateMatrix();bm.setMatrixAt(i,dm.matrix);}bm.frustumCulled=false;st.add(bm);
    const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(wire,3));const ln=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:C('#22252a')}));ln.frustumCulled=false;st.add(ln);
    const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(bulbs,3));W.glowM=new THREE.PointsMaterial({map:clDotTex(),size:.5,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true,color:C('#ffd890')});
    const pts=new THREE.Points(pg,W.glowM);pts.frustumCulled=false;pts.renderOrder=6;st.add(pts);}
  /* ---------------- the gym ---------------- */
  const gy=W.gym=new THREE.Group();S.add(gy);
  const F=CL.frames={};const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  F.S1=clFrame(V(0,0,0),V(1,0,0),V(0,1,0),-10,-4.5,0,6.5);F.S2=clFrame(V(0,0,0),V(1,0,0),V(0,1,0),-3.5,1,0,CLS2H);F.S3=clFrame(V(0,0,0),V(1,0,0),V(0,1,0),2,7.2,0,CLS3H);
  /* prows (two slanted faces each) and the overhang */
  const prow=(xa,xb,d,h)=>{const xm=(xa+xb)/2,ra=V(xm-xa,0,d),rb=V(xb-xm,0,-d);return [clFrame(V(xa,0,0),ra,V(0,1,0),0,ra.length(),0,h),clFrame(V(xm,0,d),rb,V(0,1,0),0,rb.length(),0,h)];};
  [F.P1a,F.P1b]=prow(-4.5,-3.5,.7,6.5);[F.P2a,F.P2b]=prow(1,2,.5,CLS2H+.6);
  {const H=6.2,D=1.6,up=V(0,H,D);F.P3=clFrame(V(7.2,0,0),V(1,0,0),up,0,2.8,0,up.length());}
  F.BW=CLWALL.bould;Object.assign(F.BW,{u0:-10.5,u1:-1.5,v0:.3,v1:3.8});F.BW.fv=.3;
  [F.S1,F.S2,F.S3].forEach(f=>f.fv=0);
  CL.wb={S1:F.S1,S2:F.S2,S3:F.S3};
  {const B=clQB(),E=clQB(),q=(a,b,c,d,col,E2)=>clQuad(E2||B,a,b,c,d,col),ed='#c9b48a';
    const flat=(x0,x1,h,col)=>{q([x0,0,0],[x1,0,0],[x1,h,0],[x0,h,0],col);q([x0,h,0],[x1,h,0],[x1,h,-.25],[x0,h,-.25],ed,E);};
    flat(-10,-4.5,6.5,'#cfe0e6');flat(-3.5,1,CLS2H,'#e8eef4');flat(2,7.2,CLS3H,'#f1e6d2');
    const pr=(xa,xb,d,h,col)=>{const xm=(xa+xb)/2;q([xa,0,0],[xm,0,d],[xm,h,d],[xa,h,0],col);q([xm,0,d],[xb,0,0],[xb,h,0],[xm,h,d],col);clQuad(E,[xa,h,0],[xm,h,d],[xb,h,0],[xb,h,0],ed);};
    pr(-4.5,-3.5,.7,6.5,'#7cc2b8');pr(1,2,.5,CLS2H+.6,'#7cc2b8');
    /* the side of the taller wall that shows above the kids' wall */
    q([1,CLS2H+.6,0],[1,CLS3H,0],[1,CLS3H,-.25],[1,CLS2H+.6,-.25],'#d9cbb0',E);
    {const H=6.2,D=1.6;q([7.2,0,0],[10,0,0],[10,H,D],[7.2,H,D],'#5d646e');clQuad(E,[7.2,0,0],[7.2,H,D],[7.2,H,0],[7.2,H,0],'#4a5058');clQuad(E,[10,0,0],[10,H,0],[10,H,D],[10,H,D],'#4a5058');q([7.2,H,D],[10,H,D],[10,H,-.25],[7.2,H,-.25],ed,E);}
    /* the bouldering wall on the left side, facing +x, with a big volume */
    q([-11.5,0,10.5],[-11.5,0,1.5],[-11.5,3.8,1.5],[-11.5,3.8,10.5],'#f2d9a8');q([-11.5,3.8,10.5],[-11.5,3.8,1.5],[-11.75,3.8,1.5],[-11.75,3.8,10.5],ed,E);
    q([-11.5,3.8,1.5],[-11.5,0,1.5],[-11.75,0,1.5],[-11.75,3.8,1.5],ed,E);q([-11.5,0,10.5],[-11.5,3.8,10.5],[-11.75,3.8,10.5],[-11.75,0,10.5],ed,E);
    const vm=[-11.5,2.9,3.3],va=[-11.5,2.3,2.4],vb=[-11.5,2.3,4.2],vc=[-11.5,3.6,3.3],tip=[-10.95,2.95,3.3];[[va,vb],[vb,vc],[vc,va]].forEach(p=>clQuad(B,p[0],p[1],tip,tip,'#3fa7d6'));
    const pm=new THREE.MeshStandardMaterial({map:rep(clPanelTex(),1,1),vertexColors:true,roughness:.88});pm.map.wrapS=pm.map.wrapT=THREE.RepeatWrapping;
    W.walls=clQMesh(B,pm,gy);W.wallE=clQMesh(E,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),gy);}
  /* room: brick walls, floor padding, ceiling, windows, desk */
  {const bt=rep(clBrickTex(CLBR[0]),6,4),bm=new THREE.MeshStandardMaterial({map:bt,roughness:.95});
    const back=new THREE.Mesh(new THREE.PlaneGeometry(24,9.4),bm);back.position.set(0,4.7,-.3);gy.add(back);
    const left=new THREE.Mesh(new THREE.PlaneGeometry(14.6,9.4),bm);left.rotation.y=Math.PI/2;left.position.set(-12,4.7,7);gy.add(left);
    const front=new THREE.Mesh(new THREE.PlaneGeometry(24,9.4),new THREE.MeshStandardMaterial({map:clFrontTex(),roughness:.95}));front.rotation.y=Math.PI;front.position.set(0,4.7,14);gy.add(front);
    /* right wall with three big windows: piers, sills and heads are boxes; outside, a painted North End */
    const R=[];const wz=[[2,4.4],[5.8,8.2],[9.6,12]];let zc=-.3;wz.forEach(q=>{dcPut(R,G.box,'#9a4a36',12.15,4.7,(zc+q[0])/2,.3,9.4,q[0]-zc);dcPut(R,G.box,'#9a4a36',12.15,1.0,(q[0]+q[1])/2,.3,2.0,q[1]-q[0]);dcPut(R,G.box,'#9a4a36',12.15,8.2,(q[0]+q[1])/2,.3,2.4,q[1]-q[0]);
      dcPut(R,G.box,'#e8e2d6',12.0,2.02,(q[0]+q[1])/2,.3,.08,q[1]-q[0]+.1);dcPut(R,G.box,'#2a2a2a',12.05,4.5,(q[0]+q[1])/2,.06,5.0,.07);dcPut(R,G.box,'#2a2a2a',12.05,4.5,(q[0]+q[1])/2,.06,.07,q[1]-q[0]);
      [q[0]+.04,q[1]-.04].forEach(z=>dcPut(R,G.box,'#2a2a2a',12.05,4.5,z,.08,5.0,.08));dcPut(R,G.box,'#2a2a2a',12.05,6.98,(q[0]+q[1])/2,.08,.08,q[1]-q[0]);zc=q[1];});
    dcPut(R,G.box,'#9a4a36',12.15,4.7,(zc+14)/2,.3,9.4,14-zc);
    /* ceiling, beams, ducts, lamps */
    dcPut(R,G.box,'#3a3d44',0,9.45,7,24.4,.1,14.8);for(let x=-10;x<=10;x+=4)dcPut(R,G.box,'#5a4a3a',x,9.2,7,.3,.4,14.6);dcPut(R,G.cyl,'#9aa0a8',0,8.6,9,.35,23,.35,0,0,Math.PI/2);
    for(let x=-9;x<=9;x+=4.5)for(let z=3;z<=11;z+=4){dcPut(R,G.cyl,'#2a2a2a',x,8.85,z,.01,.7,.01);dcPut(R,dcTp(.12,.4,14),'#2a2d33',x,8.4,z,1,.3,1);}
    /* the front desk with cubbies of shoes, harnesses on hooks and helmets on a shelf */
    dcPut(R,G.box,'#b98a55',7.2,.5,12.75,4.2,1.0,.8);dcPut(R,G.box,'#e8e2d6',7.2,1.03,12.75,4.3,.06,.9);dcPut(R,G.box,'#1f2f4f',7.2,.55,12.33,4.21,.5,.02);
    dcPut(R,G.box,'#7a5a3a',7.2,1.3,13.8,4.6,2.6,.3);for(let i=0;i<6;i++)for(let j=0;j<4;j++){const x=5.3+i*.76,y=.35+j*.55;dcPut(R,G.box,'#3a2a1e',x,y,13.64,.66,.45,.04);
      if((i+j)%3!==2){dcPut(R,G.sph,['#ff8a1f','#2f6fe0','#27b34a','#8a4fd6','#e8463a'][(i*3+j)%5],x-.12,y-.12,13.55,.1,.07,.13);dcPut(R,G.sph,['#ff8a1f','#2f6fe0','#27b34a','#8a4fd6','#e8463a'][(i*3+j)%5],x+.12,y-.12,13.55,.1,.07,.13);}}
    for(let i=0;i<5;i++){dcPut(R,G.cyl,'#9aa0a8',5.6+i*.75,2.9,13.6,.015,.12,.015,Math.PI/2,0,0);dcPut(R,G.tor,['#8a4fd6','#27b34a','#e8463a','#2f6fe0','#ff8a1f'][i],5.6+i*.75,2.68,13.58,.16,.2,.4);}
    dcPut(R,G.box,'#7a5a3a',7.2,3.3,13.65,4.4,.05,.4);for(let i=0;i<6;i++)dcPut(R,G.cap,['#e8463a','#ffffff','#2f6fe0','#ffd23f','#27b34a','#e8463a'][i],5.4+i*.7,3.33,13.6,.16,.15,.16);
    /* benches and a water cooler */
    dcPut(R,G.box,'#b98a55',-6.5,.42,12.6,3,.08,.5);[-7.8,-5.2].forEach(x=>dcPut(R,G.box,'#2a2a2a',x,.2,12.6,.08,.4,.4));
    dcPut(R,G.box,'#e8e8ec',10.6,.55,13.2,.45,1.1,.45);dcPut(R,G.cyl,'#7fc4ff',10.6,1.35,13.2,.17,.5,.17);
    /* static ropes hanging from the other anchors */
    [[-8.4,6.5],[-5.8,6.5],[CLR2P,CLS3H],[CLR2O,CLS3H],[CLR1,CLS2H]].forEach(q=>dcPut(R,G.box,'#9aa0a8',q[0],q[1]-.1,.06,.12,.06,.06));
    [[-8.4,6.5],[-5.8,6.5]].forEach(q=>{dcPut(R,G.box,'#3a3d44',q[0],q[1]+.12,.18,.36,.36,.36);dcPut(R,G.box,'#ffd23f',q[0],q[1]+.12,.37,.2,.06,.02);});
    W.room=dcMesh(R,null,gy);
    const lamps=[];for(let x=-9;x<=9;x+=4.5)for(let z=3;z<=11;z+=4)dcPut(lamps,G.sph,'#fff2d0',x,8.27,z,.26,.08,.26);dcMesh(lamps,G.glow,gy);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(24,14.3),new THREE.MeshStandardMaterial({map:rep(clMatTex(),12,7),roughness:.95}));fl.rotation.x=-Math.PI/2;fl.position.set(0,0,6.85);gy.add(fl);
    /* the crash mats under the bouldering wall */
    const mm=new THREE.MeshStandardMaterial({color:C('#2f5fa8'),roughness:.9});const mat=new THREE.Mesh(new THREE.BoxGeometry(3.3,.3,9.2),mm);mat.position.set(-9.85,.15,6);gy.add(mat);
    const mt=new THREE.Mesh(new THREE.PlaneGeometry(3.3,9.2),new THREE.MeshStandardMaterial({map:rep(clMatTex(),1.6,4.5),color:C('#9fc4ff'),roughness:.95}));mt.rotation.x=-Math.PI/2;mt.position.set(-9.85,.302,6);gy.add(mt);
    const view=new THREE.Mesh(new THREE.PlaneGeometry(28,14),new THREE.MeshBasicMaterial({map:clViewTex()}));view.rotation.y=-Math.PI/2;view.position.set(16,4,7);gy.add(view);}
  /* the holds: four instanced meshes (one per shape), colours per instance */
  clMakeHolds();
  {const kinds=Object.keys(CLKIND),dm=new THREE.Object3D(),col=new THREE.Color();W.holdM=new THREE.MeshStandardMaterial({roughness:.62,metalness:0});W.hm={};
    kinds.forEach(kd=>{const L=CLH.filter(h=>h.kind===kd);const m=new THREE.InstancedMesh(clHoldGeo(kd),W.holdM,L.length);
      L.forEach((h,i)=>{clFrameQ(h.f,clQ);clQ2.setFromAxisAngle(clV.set(0,0,1),((h.i*2.399)%1-.5)*(kd==='pinch'?.3:.5));dm.quaternion.copy(clQ).multiply(clQ2);clWP(h.f,h.u,h.v,0,dm.position);dm.scale.setScalar(h.s);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);m.setColorAt(i,col.copy(C(CLCOL[h.col])));});
      m.frustumCulled=false;gy.add(m);W.hm[kd]=m;});}
  /* the bells at the tops of our routes */
  {const b=[];[[CL.R1,.3],[CL.R2o,.3],[CL.R2p,.3]].forEach(q=>{const top=CLH[q[0].ids[q[0].ids.length-1]];const u=(CLH[q[0].ids[0]].u+CLH[q[0].ids[1]].u)/2,v=top.v+q[1];q[0].bell=[u,v];
      dcPut(b,G.box,'#5a4a3a',u,v+.13,.03,.18,.05,.06);dcPut(b,dcTp(.35,1,14),'#d8b04a',u,v,.1,.11,.16,.11);dcPut(b,G.sph,'#b08a2a',u,v-.1,.1,.03,.03,.03);});
    W.bells=dcMesh(b,null,gy);}
  /* ropes: thin cylinders stretched between points (kid strand x2, belay strand, brake strand x2, the auto belay straps) */
  {const rg=new THREE.CylinderGeometry(1,1,1,6,1,true);rg.translate(0,.5,0);W.ropeM=new THREE.MeshStandardMaterial({color:C('#2f7fe0'),roughness:.7});W.strapM=new THREE.MeshStandardMaterial({color:C('#ffd23f'),roughness:.7});
    W.rope=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(rg,W.ropeM);m.frustumCulled=false;m.visible=false;gy.add(m);W.rope.push(m);}
    W.strap=[];for(let i=0;i<2;i++){const m=new THREE.Mesh(rg,W.strapM);m.frustumCulled=false;gy.add(m);W.strap.push(m);}
    const pile=[];dcPut(pile,G.tor,'#2f7fe0',0,.03,0,.22,.22,.6,Math.PI/2,0,0);dcPut(pile,G.tor,'#2f7fe0',.05,.07,.03,.18,.18,.6,Math.PI/2,0,0);W.pile=dcMesh(pile,null,gy);}
  /* highlight ring on the next hold, sparkles, three-point markers (transparent, no depth writes, fixed order) */
  {W.ringM=new THREE.MeshBasicMaterial({map:clRingTex(),transparent:true,opacity:0,depthWrite:false,toneMapped:false});W.ring=new THREE.Mesh(new THREE.PlaneGeometry(1,1),W.ringM);W.ring.renderOrder=20;W.ring.frustumCulled=false;W.ring.visible=false;S.add(W.ring);
    const n=30,pos=new Float32Array(n*3),gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pos,3));
    W.spkM=new THREE.PointsMaterial({map:clStarTex(),size:.12,transparent:true,opacity:0,depthWrite:false,toneMapped:false});W.spk=new THREE.Points(gg,W.spkM);W.spk.frustumCulled=false;W.spk.renderOrder=21;W.spk.visible=false;S.add(W.spk);
    const r=clRng(4);W.spkB=new Float32Array(n*3);for(let i=0;i<n;i++){const a=r()*6.2832,u=r();W.spkB[i*3]=Math.cos(a)*(.15+u*.35);W.spkB[i*3+1]=(r()-.3)*.7;W.spkB[i*3+2]=Math.sin(a)*(.15+u*.3);}
    const p3=new Float32Array(9),g3=new THREE.BufferGeometry();g3.setAttribute('position',new THREE.BufferAttribute(p3,3));W.p3M=new THREE.PointsMaterial({map:clPtTex(),size:.16,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
    W.p3=new THREE.Points(g3,W.p3M);W.p3.frustumCulled=false;W.p3.renderOrder=22;W.p3.visible=false;S.add(W.p3);}
  clBuildCast(W);
  /* lights */
  W.hemi=new THREE.HemisphereLight(C('#fff4e0'),C('#5a6070'),.75);S.add(W.hemi);W.amb=new THREE.AmbientLight(0xffffff,.25);S.add(W.amb);
  W.sun=new THREE.DirectionalLight(C('#ffe2bc'),1.1);W.sun.position.set(30,24,14);W.sun.target.position.set(0,0,6);S.add(W.sun);S.add(W.sun.target);
  W.fill=new THREE.DirectionalLight(C('#dfe8ff'),.35);W.fill.position.set(-10,12,30);S.add(W.fill);}
/* people and their gear */
function clGearFig(F,o){const G=DCG,R=F.o.R;F.gear={};
  {const b=[];dcPut(b,G.sph,o.shoe||'#ff8a1f',0,-F.fh*.5,F.fl*.36,F.o.lr*1.24,F.fh*.62,F.fl*.57);dcPut(b,G.sph,'#1d1f22',0,-F.fh*.82,F.fl*.38,F.o.lr*1.2,F.fh*.32,F.fl*.55);const g=dcBake(b);
    F.gear.shoes=[0,1].map(s=>{const m=new THREE.Mesh(g,G.lit);F.an[s].add(m);return m;});}
  if(o.harn){const b=[],W=F.W,c=o.harn;dcPut(b,G.tor,c,0,.075,0,W*.9,W*.74,.42,Math.PI/2,0,0);dcPut(b,G.box,'#c9ced6',0,.075,W*.73,.05,.04,.025);dcPut(b,G.tor,'#c9ced6',0,.0,W*.72,.026,.026,.55,0,0,0);
    if(o.device){dcPut(b,G.box,'#5a5f66',0,-.03,W*.84,.045,.065,.03);}const m=dcMesh(b,null,F.hip);F.gear.harn=[m];
    const lb=[];dcPut(lb,G.tor,c,0,-F.L1*.14,0,F.o.lr*1.12,F.o.lr*1.12,.36,Math.PI/2,0,0);const lg=dcBake(lb);F.gear.harn.push(...[0,1].map(s=>{const q=new THREE.Mesh(lg,G.lit);F.lg[s].add(q);return q;}));}
  if(o.helm){const b=[],hy=R*.95;dcPut(b,G.cap,o.helm,0,hy+R*.1,-R*.02,R*1.2,R*1.16,R*1.22,-.22,0,0);dcPut(b,G.box,'#ffffff',0,hy+R*1.08,-R*.1,R*.16,R*.08,R*.9,-.22,0,0);dcPut(b,G.tor,'#2a2a2a',0,hy-R*.05,-R*.12,R*.99,R*1.12,.35,-.45,0,0);
    F.gear.helm=[dcMesh(b,null,F.head)];}}
function clBuildCast(W){const G=DCG,S=W.scene,cast=new THREE.Group();S.add(cast);W.cast=cast;const add=(o,g)=>{const F=dcFig(o);cast.add(F.g);dcRest(F.cur);dcCalib(F);dcRest(F.cur);F.mv='idle';F.mb=0;F.mt=-9;F.gy=0;clGearFig(F,g||{});return F;};
  W.K=add(Object.assign({},DCGIRL,{b:'',hip:'#5a4a9a'}),{shoe:'#ff8a1f',harn:'#8a4fd6',helm:'#e8463a'});
  W.A=add({L:.92,T:.54,R:.15,A:.6,W:.2,lr:.064,ar:.045,fh:.06,fl:.21,skin:'#e0ac85',top:'#5a6f8f',sleeve:'long',leg:'#2f3a4f',shoe:'#6a4a35',sole:'#2a2018',hair:'#3a2618',beard:'#3a2618'},{harn:'#2f7fe0',device:1});   /* Dad belays */
  W.M=add(DCMOM,{});   /* Mom: walks on the child's other side, cheers while Dad belays */
  W.C=add({L:.9,T:.52,R:.15,A:.6,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#f2cfb3',top:'#1f9a8a',sleeve:'tee',leg:'#2a2a33',shoe:'#ff8a1f',sole:'#2a2a2a',hair:'#7a4a26',hs:'bun'},{});
  W.O1=add({kid:1,L:.5,T:.36,R:.165,A:.36,W:.16,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#c68a5f',top:'#ff9fd0',sleeve:'long',leg:'#3a3a5a',shoe:'#e9ecef',sole:'#c9ced6',hair:'#1a1a1e',hs:'bun'},{shoe:'#2f6fe0',harn:'#27b34a',helm:'#ffffff'});
  W.O2=add({kid:1,L:.52,T:.37,R:.165,A:.37,W:.16,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#f6d7bd',top:'#ffd23f',sleeve:'tee',leg:'#2f4f3a',shoe:'#e9ecef',sole:'#c9ced6',hair:'#c9a24a',hs:'tuft'},{shoe:'#8a4fd6',harn:'#2f6fe0',helm:'#2f6fe0'});
  /* a water bottle for the child's right hand, and soft shadows under feet */
  {const b=[];dcPut(b,G.cyl,'#7fc4ff',0,0,0,.032,.13,.032);dcPut(b,G.cyl,'#2f6fe0',0,.075,0,.02,.03,.02);W.bottle=dcMesh(b,null,W.K.el[1]);W.bottle.position.set(0,-W.K.A2-.02,.03);W.bottle.rotation.x=-.4;W.bottle.visible=false;}
  const bt=clBlobTex();W.blobs=[];[W.K,W.A,W.M,W.C,W.O1,W.O2].forEach(F=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    m.rotation.x=-Math.PI/2;m.renderOrder=2;m.frustumCulled=false;S.add(m);F.blob=m;W.blobs.push(m);});
  CL.F={K:W.K,A:W.A,M:W.M,C:W.C,O1:W.O1,O2:W.O2};
  for(const k in CL.F){const F=CL.F[k];F.L1=(F.L-F.fh)/2;F.A1=F.o.A*.5;F.A2=F.o.A*.46;}}
function clGearShow(){const g=CL.gear,K=CL.F.K;CL.F.A.gear.harn.forEach(m=>m.visible=!!g.harn);K.gear.shoes.forEach(m=>m.visible=!!g.shoes);K.gear.harn.forEach(m=>m.visible=!!g.harn);K.gear.helm.forEach(m=>m.visible=!!g.helm);}

/* ---------- sounds ---------- */
function clClick(){if(clQuiet())return;tone(2400,.03,'square',.07);tone(1600,.05,'square',.06,.05);}
function clDing(n){if(clQuiet())return;for(let i=0;i<(n||3);i++){tone(1568,.9,'sine',.13,i*.32);tone(3136,.5,'sine',.04,i*.32);}}
function clChurch(){if(clQuiet())return;tone(392,1.6,'sine',.12);tone(784,1.2,'sine',.04);tone(330,1.8,'sine',.12,.9);tone(660,1.2,'sine',.04,.9);}
function clWhoosh(){if(clQuiet())return;puff(.12,.5,1800);}
function clClap(){if(clQuiet())return;puff(.18,.07,1500);}
function clPop(){if(clQuiet())return;tone(660,.08,'sine',.1);tone(990,.12,'sine',.08,.06);}

/* ---------- speech, captions, HUD ---------- */
function clEst(s){return .7+s.split(/\s+/).length*.36;}
function clCap(e,w){const b=$('clcap');if(!b)return;b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;}
function clCapOff(){const b=$('clcap');if(b)b.style.opacity=0;}
function clSay(k){const q=CLSAY[k];if(!q)return 0;clCap(q[0],q[1]);try{say(q[2]);}catch(e){}const d=clEst(q[2]);CL.sayEnd=CL.t+d;return d;}
function clHud(){if($('clHud'))return;const st=document.createElement('style');st.textContent=
  '#clHud{position:fixed;inset:0;pointer-events:none;z-index:4}#clHud.hide{display:none}'+
  '#clcap{position:fixed;left:50%;top:12px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:5px 20px 5px 12px;border-radius:24px;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 18px rgba(0,0,0,.35);transition:opacity .4s;opacity:0;max-width:calc(100% - 330px);width:max-content;box-sizing:border-box}'+
  '#clcap span{font-size:32px;line-height:1;display:flex}#clcap b{font-size:clamp(18px,3.2vw,27px);font-weight:800;color:#1d2440;line-height:1.08}'+
  '#clcap .num{display:inline-flex;align-items:center;justify-content:center;min-width:1.25em;height:1.25em;border-radius:50%;background:#ffd23f;color:#1d2440;font-style:normal;font-weight:800;font-size:28px}'+
  '#clbtns{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);display:flex;gap:10px;justify-content:center;width:max-content;max-width:calc(100% - 16px)}'+
  '.clb{pointer-events:auto;width:96px;height:90px;border:0;border-radius:22px;background:#fff;box-shadow:0 5px 0 #c9d3f2,0 8px 16px #0005;font:inherit;font-weight:800;font-size:15px;color:#1b2a5c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+
  '.clb span{font-size:40px;line-height:1.05;display:flex}.clb .dot{display:inline-block;width:40px;height:40px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #0002}.clb.glow{background:linear-gradient(#fff6c8,#ffd23f);animation:clGlow 1s ease-in-out infinite}.clb.tap{animation:clTapA .3s ease-out}'+
  '@keyframes clGlow{50%{transform:scale(1.1);box-shadow:0 5px 0 #d9a514,0 0 26px 10px #ffe95a}}@keyframes clTapA{40%{transform:scale(.86)}}'+
  '#clbtns.side{left:auto;right:14px;transform:none;bottom:14px}#clskip{top:76px;right:10px;width:46px;height:46px;font-size:20px;opacity:.75;pointer-events:auto;border:0;padding:0}#clbtns.hide{display:none}'+
  '@media (orientation:portrait){#clcap{top:78px;max-width:calc(100% - 24px)}#clbtns{bottom:24px}#clskip{top:140px}}'+
  '@media (orientation:landscape) and (max-height:430px){#clcap{max-width:calc(100% - 300px)}#clcap span{font-size:26px}#clcap b{font-size:20px}.clb{width:86px;height:80px;font-size:13px}.clb span{font-size:34px}.clb .dot{width:34px;height:34px}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='clHud';h.className='hide';
  h.innerHTML='<div id="clcap"></div><div id="clbtns" class="hide"></div><button class="rb" id="clskip" aria-label="Skip to the next part">⏭</button>';document.body.appendChild(h);
  $('clbtns').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audioInit();b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');clTapKey(b.dataset.k);});
  $('clskip').onclick=()=>{audioInit();clSkip();};
  renderer.domElement.addEventListener('pointerdown',clCanvasTap);}
function clBtns(keys,glow,side){const k=keys.join(',')+'|'+(glow||'')+(side?'s':'');if(k===CL.btnK)return;CL.btnK=k;const e=$('clbtns');e.classList.toggle('hide',!keys.length);e.classList.toggle('side',!!side);
  e.innerHTML=keys.map(q=>{const d=CLBTN[q];return '<button class="clb'+(q===glow?' glow':'')+'" data-k="'+q+'" aria-label="'+d[1]+'"><span>'+d[0]+'</span>'+d[1]+'</button>';}).join('');}

/* ---------- the director: each part is a little script (a generator) that waits for time, taps or the climber ---------- */
const clW=s=>({k:'t',s}),clWT=(keys,s)=>({k:'tap',keys,s}),clWF=(f,s)=>({k:'fn',f,s}),clWH=st=>({k:'hold',st});
function* clTalk(k,extra){const d=clSay(k);yield clW(d+(extra||0));}
function clWaitInit(w){if(!w)return {k:'t',until:CL.t};if(w.k==='t')w.until=CL.t+w.s;if(w.k==='tap'){w.until=CL.t+(w.s||1e9);CL.tapK=null;}if(w.k==='fn')w.until=CL.t+(w.s||30);if(w.k==='hold'){if(!w.st)w.st={t0:CL.t,i1:0};CL.tapRes=null;}return w;}
function clWaitDone(w){if(w.k==='t')return CL.t>=w.until;
  if(w.k==='tap'){if(CL.tapK&&w.keys.indexOf(CL.tapK)>=0){CL.wv=CL.tapK;CL.tapK=null;return true;}CL.tapK=null;if(CL.t>=w.until){CL.wv=null;return true;}return false;}
  if(w.k==='fn'){if(w.f()||CL.t>=w.until){CL.wv=true;return true;}return false;}
  if(w.k==='hold'){if(CL.tapRes){CL.wv=CL.tapRes;CL.tapRes=null;return true;}const e=CL.t-w.st.t0;if(e>7&&!w.st.i1){w.st.i1=1;CL.wv='idle1';return true;}if(e>15){CL.wv='idle2';return true;}return false;}return true;}
function clRun(){let g=0;while(CL.gen&&g++<12){if(CL.w&&!clWaitDone(CL.w))return;const v=CL.wv;CL.wv=undefined;let r;try{r=CL.gen.next(v);}catch(e){console.error(e);r={done:true};}if(r.done){clPhase(CL.pi+1);continue;}CL.w=clWaitInit(r.value);}}
function clTapKey(k){if(!CL.on)return;CL.tapK=k;}
const CLPH=[clPhStreet,clPhGear,clPhSafety,clPhRoute1,clPhLower1,clPhRoute2,clPhBoulder,clPhCool,clPhBye];
function clPhase(i){if(i>=CLPH.length){CL.gen=null;return;}CL.pi=i;CL.w=null;CL.wv=undefined;CL.tapK=null;CL.want=null;CL.ringH=-1;clBtns([]);CL.pts3=0;CL.gen=CLPH[i]();}
function clSkip(){if(!CL.on)return;if(CL.pi>=CLPH.length-1){setMode('menu');return;}try{speechSynthesis.cancel();}catch(e){}if(typeof camDip==='function')camDip();CL.snapNext=true;CL.camSnap=true;clCapOff();clPhase(CL.pi+1);}
function clArea(a){if(CL.area===a)return;CL.area=a;const W=CL.W,st=a==='street';W.street.visible=st;W.gym.visible=!st;W.scene.background.set(st?0x9cc2ea:0x2a2d33);
  W.hemi.intensity=st?.9:.72;W.hemi.color.copy(C(st?'#dfeaff':'#fff4e0'));W.sun.intensity=st?1.5:1.05;W.sun.position.set(st?-40:30,st?30:24,st?CLSTZ-10:14);W.sun.target.position.set(st?0:0,0,st?CLSTZ:6);W.fill.intensity=st?.25:.4;
  const show=(F,on)=>{F.g.visible=on;F.blob.visible=on;};show(CL.F.C,!st);show(CL.F.O1,!st);show(CL.F.O2,!st);W.strap.forEach(m=>m.visible=!st);}

/* ---------- tapping the holds ---------- */
function clCanvasTap(ev){if(!CL.on||mode!=='climb'||!CL.want)return;audioInit();const W=CL.want,x=ev.clientX,y=ev.clientY;let best=-1,bd=1e9;
  for(let i=0;i<W.cand.length;i++){const h=CLH[W.cand[i]];clHoldW(h,0,0,h.ez*.5,clV).project(cam);if(clV.z>1)continue;const sx=(clV.x+1)/2*innerWidth,sy=(1-clV.y)/2*innerHeight;
    clHoldW(h,h.ex,0,h.ez*.5,clV2).project(cam);const pr=Math.abs((clV2.x-clV.x)/2*innerWidth);const d=Math.hypot(sx-x,sy-y)/Math.max(1,Math.max(46,pr*2.4));if(d<bd){bd=d;best=W.cand[i];}}
  if(best<0||bd>1.6){CL.tapRes='miss';return;}
  if(best===W.hid){CL.tapRes='ok';return;}const c=CLH[best].col;CL.tapRes=c===W.col?'ok':{wrong:c,h:best};}
/* the holds the child might mean: the next one, and everything else near the climber */
function clWant(hid,col,C){const h=CLH[hid],cand=[hid];for(let i=0;i<CLH.length;i++){const q=CLH[i];if(i===hid||q.f.N.dot(h.f.N)<.5)continue;const du=q.u-C.hip.u,dv=q.v-C.hip.v;
    if(q.f===h.f||q.f.N.equals(h.f.N)){if(Math.abs(du)<1.5&&dv>-.9&&dv<1.8)cand.push(i);}}CL.want={hid,col,cand};}
function clRing(hid){CL.ringH=hid;CL.ringT=CL.t;}
function clSparkle(p){CL.spkT=CL.t;CL.spkP.copy(p);}

/* one route: the child taps each next hold (with counting and words), never a fail */
function* clClimbRoute(rt,C,words){const n=rt.ids.length,col=rt.col;let cnt=0,lastGlow=-99;
  for(let i=2;i<n;i++){const hid=rt.ids[i],s=i%2?1:0;
    if(words&&words[i]){if(words[i]==='pts')CL.pts3=CL.t+7;yield* clTalk(words[i]);}
    clWant(hid,col,C);let auto=false;const st={t0:CL.t,i1:0};
    while(true){const r=yield clWH(st);
      if(r==='ok')break;
      if(r&&r.wrong){clRing(hid);clSay('w_'+col+'_'+r.wrong);continue;}
      if(r==='miss'){clRing(hid);if(CL.t-lastGlow>5){lastGlow=CL.t;clSay('glow_'+col);}continue;}
      if(r==='idle1'){clRing(hid);clSay('glow_'+col);continue;}
      if(r==='idle2'){auto=true;clSay('help');break;}}
    CL.want=null;CL.ringH=-1;clPop();cnt++;clMove(C,s,hid,CL.t+.05,rt,false);clHoldW(CLH[hid],0,0,.08,clV);clSparkle(clV);
    if(!auto){yield clW(.35);clSay('c'+cnt);}
    yield clWF(()=>CL.t>C.busy,6);
    if(auto)yield clW(.6);}
  return cnt;}

/* ---------- the parts ---------- */
function clSnap(){const s=CL.snapNext;CL.snapNext=false;return s;}
function clStreetHands(){/* the child and the grown-up hold hands while walking */const K=CL.F.K,A=CL.F.A;K.g.updateMatrixWorld(true);A.g.updateMatrixWorld(true);
  K.sh[1].getWorldPosition(clV4);A.sh[0].getWorldPosition(clV5);clV4.lerp(clV5,.42);clV4.y=Math.min(clV4.y,A.g.position.y+.74);clHandTo(K,1,clV4);clHandTo(A,0,clV4);}
function* clPhStreet(){const K=CL.F.K,A=CL.F.A,z=CLSTZ;clArea('street');CL.gear={shoes:0,harn:0,helm:0};clGearShow();CL.tied=0;
  clPlace(K,-21.2,z-.55,Math.PI/2);clPlace(A,-21.2,z+.1,Math.PI/2);[K,A].forEach(f=>clDo(f,'idle'));K.post=clStreetHands;A.post=null;CL.shot='hay';CL.camSnap=true;
  yield clW(.6);yield* clTalk('hay',.2);
  clWalk(K,[[-21.2,z-.55],[5.2,z-.55],[5.7,z+2.2]],.95,0);clWalk(A,[[-21.2,z+.1],[4.6,z+.1],[5.0,z+2.15]],.95,0);
  /* the kiosk shot holds while they walk up toward it; then a clean cut to behind them (a glide would fly through them) */
  const said={};while(K.rt){const x=K.px;if(CL.shot==='hay'&&x>-18.8){CL.shot='street';CL.camSnap=true;}
    if(x>-17&&!said.n){said.n=1;clSay('north');}if(x>-10&&!said.s){said.s=1;clSay('shops');}if(x>-4&&!said.c){said.c=1;clSay('steeple');clChurch();CL.shot='steeple';}
    if(x>0&&!said.l){said.l=1;clSay('lights');CL.shot='street';}yield clW(.1);}
  CL.shot='door';K.post=null;clDo(K,'look');clDo(A,'idle');yield clW(.5);
  clSay('gym');clBtns(['door'],'door');yield clWT(['door'],20);clBtns([]);clPop();}
function* clPhGear(){const F=CL.F,K=F.K,A=F.A,Co=F.C;clArea('gym');if(typeof camDip==='function'&&!CL.snapNext)camDip();clSnap();CL.camSnap=true;CL.gear={shoes:0,harn:0,helm:0};clGearShow();CL.tied=0;
  clPlace(K,-1.0,13.3,Math.PI);clPlace(A,-.3,13.4,Math.PI);clPlace(Co,7.7,11.9,-Math.PI/2);[K,A,Co].forEach(f=>clDo(f,'idle'));K.post=A.post=Co.post=null;CL.shot='reveal';
  clWalk(K,[[-1.0,13.3],[1,11.2],[6.55,11.25]],1.0,Math.PI/2);clWalk(A,[[-.3,13.4],[1.6,11.9],[6.1,12.0]],1.0,Math.PI/2+.25);
  yield clW(.8);yield* clTalk('wow',.3);CL.shot='windows';yield* clTalk('windows',.3);
  yield clWF(()=>!K.rt,8);CL.shot='desk';Co.yawT=Co.face=clFaceTo(Co,K.px,K.pz);clDo(Co,'wave');yield* clTalk('hello');clDo(Co,'idle');
  clSay('shoes');clBtns(['shoes'],'shoes');yield clWT(['shoes'],16);clBtns([]);CL.gear.shoes=1;clGearShow();clPop();K.g.updateMatrixWorld(true);F.K.an[0].getWorldPosition(clV);clSparkle(clV);yield* clTalk('shoes2');
  clSay('harn');clDo(K,'hips');clBtns(['harn'],'harn');yield clWT(['harn'],16);clBtns([]);CL.gear.harn=1;clGearShow();clClick();clHarness(K,clV);clSparkle(clV);yield* clTalk('click');clDo(K,'idle');yield* clTalk('snug');
  clSay('helm');clBtns(['helm'],'helm');yield clWT(['helm'],16);clBtns([]);CL.gear.helm=1;clGearShow();clClick();K.head.getWorldPosition(clV);clSparkle(clV);clDo(K,'yay');yield* clTalk('helm2');clDo(K,'idle');addStar(1);}
/* everyone's places at the kids' wall */
function clAtWall1(){const F=CL.F,K=F.K,A=F.A,Co=F.C;clPlace(K,CLR1,.42,Math.PI);clPlace(A,CLR1-1.35,2.1,Math.PI+.4);clPlace(Co,CLR1+1.45,.95,-Math.PI/2-.35);
  [K,A,Co].forEach(f=>clDo(f,'idle'));clDo(A,'belay');A.post=clBelayPost;CL.belay={anchor:new THREE.Vector3(CLR1,CLS2H-.12,.1),rt:CL.R1};}
function* clPhSafety(){const F=CL.F,K=F.K,A=F.A,Co=F.C;clArea('gym');if(!clSnap())camDip();CL.camSnap=true;CL.gear={shoes:1,harn:1,helm:1};clGearShow();CL.tied=0;clAtWall1();K.post=null;Co.post=null;
  CL.shot='wall1';yield clW(.4);clDo(Co,'idle');yield* clTalk('rules');
  CL.shot='rope';clDo(Co,'point');yield* clTalk('rope',.3);CL.shot='wall1';clDo(Co,'idle');yield* clTalk('belay');
  /* the coach ties the knot */
  clWalk(Co,[[Co.px,Co.pz],[CLR1+.62,.62],[CLR1+.52,.32]],.7,-Math.PI/2-.25);yield clWF(()=>!Co.rt,5);Co.post=clTiePost;CL.shot='knot';clSay('knot');yield clW(1.6);CL.tied=1;clHarness(K,clV);clSparkle(clV);clClick();yield clW(clEst(CLSAY.knot[2])-1.2);
  Co.post=null;clWalk(Co,[[Co.px,Co.pz],[CLR1+.7,.75],[CLR1+1.45,.95]],.8,-Math.PI/2-.35);CL.shot='wall1';
  clSay('check');clBtns(['check'],'check');yield clWT(['check'],14);clBtns([]);clPop();yield* clTalk('checked');addStar(1);
  CL.shot='auto';yield* clTalk('auto',.3);CL.shot='wall1';
  yield* clTalk('three');clSay('ready');clBtns(['ready'],'ready');yield clWT(['ready'],12);clBtns([]);yield clW(1.2);}
function clBelayPost(A){/* belayer: device at the harness, guide hand up the rope, brake hand down by the hip */const B=CL.belay;if(!B)return;const W=CL.W;
  clHarness(A,clV4);const dev=CL.dev||(CL.dev=new THREE.Vector3());dev.copy(clV4);
  const ph=(CL.F.K.cm&&CL.F.K.cm.mode==='climb')?Math.sin(CL.t*2.2)*.06:0;clV5.copy(B.anchor).sub(dev).normalize();clV3.copy(dev).addScaledVector(clV5,.32+ph);clHandTo(A,0,clV3);
  clV3.copy(dev);clV3.y-=.28;clV.set(-.08,0,0).applyQuaternion(A.g.quaternion);clV3.add(clV);clHandTo(A,1,clV3);}
function clTiePost(Co){const K=CL.F.K;clHarness(K,clV4);clV.set(.05,.02,.05).applyQuaternion(K.g.quaternion);clV3.copy(clV4).add(clV);clHandTo(Co,0,clV3);clV.set(-.05,.05,.06).applyQuaternion(K.g.quaternion);clV3.copy(clV4).add(clV);clHandTo(Co,1,clV3);}
function* clPhRoute1(){const F=CL.F,K=F.K,A=F.A,Co=F.C;clArea('gym');const sn=clSnap();CL.gear={shoes:1,harn:1,helm:1};clGearShow();CL.tied=1;
  if(sn||!CL.belay){clAtWall1();K.post=null;Co.post=null;CL.camSnap=true;}
  CL.shot='climb';clCoachWatch(CLR1);const C=clMount(K,CLWALL.back);C.hipO=.3;CL.belay.anchor.set(CLR1,CLS2H-.12,.1);C.rope=CL.belay.anchor;
  clGrab(C,CL.R1.ids[0],CL.R1.ids[1],CL.t+.1,CL.R1);yield clWF(()=>CL.t>C.busy,3);
  CL.col='green';const words={2:'green',3:'up',4:'big',5:'pts',6:'small',8:'left',9:'high'};
  yield* clClimbRoute(CL.R1,C,words);clDo(Co,'clap');}
function* clBellPart(rt){const F=CL.F,K=F.K,C=K.cm;CL.shot='top';clSay('bell');clBtns(['bell'],'bell',1);yield clWT(['bell'],14);clBtns([]);
  const b=rt.bell;clLimbTo(C.H[1],b[0]+.02,b[1]-.12,.17,CL.t,.45,.08,'wall');C.H[1].hold=-1;clLimbTo(C.hip,C.hip.tu,C.hip.tv+.1,C.hipO,CL.t,.45,0);yield clW(.5);clDing(4);CL.bellT=CL.t;clWP(C.w,b[0],b[1],.15,clV);clSparkle(clV);addStar(1);yield* clTalk('rang');}
function* clLowerPart(rt){const F=CL.F,K=F.K,A=F.A,Co=F.C,C=K.cm;clSay('sit');clBtns(['sit'],'sit',1);yield clWT(['sit'],14);clBtns([]);clWhoosh();
  /* sit back: hands to the rope, hips out from the wall */
  C.mode='lower';C.hipO=.42;C.lean=-.32;C.look=-.05;C.ropeH=[.34,.5];C.H[0].k='rope';C.H[1].k='rope';clLimbTo(C.hip,C.hip.u,C.hip.v-.05,.42,CL.t,.7,0);
  CL.shot='lower';yield clW(.8);clSay('down');yield clWF(()=>C.lowDone,30);
  /* feet on the floor: stand up and let go of the wall */
  clBlendStart(K,.6);const hp=clV4;clWP(C.w,C.hip.u,0,.45,hp);clPlace(K,hp.x,hp.z,Math.atan2(-C.w.N.x,-C.w.N.z),C.w.fv);clDo(K,'yay');clDo(Co,'clap');yield* clTalk('floor');clDo(K,'idle');clDo(Co,'idle');addStar(1);}
function* clPhLower1(){const F=CL.F,K=F.K;const sn=clSnap();if(sn||!K.cm||K.cm.mode!=='climb'){CL.camSnap=true;yield* clQuickTop(CL.R1,CLR1,CLS2H);}yield* clBellPart(CL.R1);yield* clLowerPart(CL.R1);}
/* skipping into a part that starts at the top of a route: put the climber there */
function* clQuickTop(rt,rx,top){const F=CL.F,K=F.K,Co=F.C;clArea('gym');CL.gear={shoes:1,harn:1,helm:1};clGearShow();CL.tied=1;
  if(rt===CL.R1)clAtWall1();else clAtWall2(rt);K.post=null;Co.post=null;clPlace(Co,rx+2.1,2.2,Math.atan2(-2.1,-1.8));clDo(Co,'look');const C=clMount(K,CLWALL.back);C.hipO=.3;C.rope=CL.belay.anchor;const n=rt.ids.length;
  const a=clGripOf(C,rt.ids[n-2]),b=clGripOf(C,rt.ids[n-1]),s=(n-1)%2;clLimbSet(C.H[1-s],a[0],a[1],a[2],'wall');clLimbSet(C.H[s],b[0],b[1],b[2],'wall');C.H[1-s].hold=rt.ids[n-2];C.H[s].hold=rt.ids[n-1];
  C.H[0].tu=C.H[0].u;C.H[1].tu=C.H[1].u;C.H[0].tv=C.H[0].v;C.H[1].tv=C.H[1].v;C.H[0].to=C.H[0].o;C.H[1].to=C.H[1].o;
  const hp=clPlanHip(C,.3);clLimbSet(C.hip,hp[0],hp[1],.3);for(let s2=0;s2<2;s2++){C.P[s2].tu=C.P[s2].u;C.P[s2].tv=C.P[s2].v;}clPlanFeet(C,hp[0],hp[1],.3,rt,-20);for(let s2=0;s2<2;s2++){const P=C.P[s2];clLimbSet(P,P.tu,P.tv,P.to,P.k);}
  K.bl=null;CL.shot='climb';yield clW(.3);}
/* the coach steps back to watch (out of the climbing camera's way) */
function clCoachWatch(rx){const Co=CL.F.C;Co.post=null;clDo(Co,'look');const tx=rx+2.1,tz=2.2;if(Math.hypot(Co.px-tx,Co.pz-tz)>.1)clWalk(Co,[[Co.px,Co.pz],[tx,tz]],.9,Math.atan2(rx-tx,.4-tz));}
function clAtWall2(rt){const F=CL.F,K=F.K,A=F.A,Co=F.C,rx=rt===CL.R2o?CLR2O:CLR2P;clPlace(K,rx,.42,Math.PI);clPlace(A,rx-1.35,2.1,Math.PI+.4);clPlace(Co,rx+1.5,.95,-Math.PI/2-.35);
  [K,A,Co].forEach(f=>clDo(f,'idle'));clDo(A,'belay');A.post=clBelayPost;CL.belay={anchor:new THREE.Vector3(rx,CLS3H-.12,.1),rt};}
function* clPhRoute2(){const F=CL.F,K=F.K,A=F.A,Co=F.C;clArea('gym');clSnap();camDip();CL.camSnap=true;CL.gear={shoes:1,harn:1,helm:1};clGearShow();CL.tied=1;
  /* stand between the two routes and pick */
  clPlace(K,(CLR2O+CLR2P)/2,1.5,Math.PI);clPlace(A,(CLR2O+CLR2P)/2-.8,2.3,Math.PI);clPlace(Co,(CLR2O+CLR2P)/2+1.2,1.4,Math.PI-.6);[K,A,Co].forEach(f=>{clDo(f,'look');f.post=null;});CL.belay=null;
  CL.shot='pick';yield clW(.4);clSay('pick');clBtns(['orange','purple']);let r=yield clWT(['orange','purple'],16);if(!r)r=Math.random()<.5?'orange':'purple';clBtns([]);clPop();
  const rt=r==='orange'?CL.R2o:CL.R2p,rx=r==='orange'?CLR2O:CLR2P;CL.col=r;CL.route2=rt;
  clWalk(K,[[K.px,K.pz],[rx,.42]],.8,Math.PI);clWalk(A,[[A.px,A.pz],[rx-1.35,2.1]],.9,Math.PI+.4);clWalk(Co,[[Co.px,Co.pz],[rx+1.5,.95]],.9,-Math.PI/2-.35);CL.shot='walk2';
  yield clWF(()=>!K.rt&&!A.rt,6);clDo(A,'belay');A.post=clBelayPost;CL.belay={anchor:new THREE.Vector3(rx,CLS3H-.12,.1),rt};clDo(K,'idle');clDo(Co,'idle');
  CL.shot='climb';clCoachWatch(rx);const C=clMount(K,CLWALL.back);C.hipO=.3;C.rope=CL.belay.anchor;clGrab(C,rt.ids[0],rt.ids[1],CL.t+.1,rt);yield clWF(()=>CL.t>C.busy,3);
  yield* clClimbRoute(rt,C,{2:r,6:'tall'});yield* clBellPart(rt);yield* clLowerPart(rt);}
function* clPhBoulder(){const F=CL.F,K=F.K,A=F.A,Co=F.C;clArea('gym');clSnap();camDip();CL.camSnap=true;CL.gear={shoes:1,harn:1,helm:1};clGearShow();CL.tied=0;CL.belay=null;
  const w=CLWALL.bould,rt=CL.R4;/* on the mats, facing the wall (-x); the left end of the traverse is at z=8.4 */
  clPlace(K,-11.5+.44,8.35,-Math.PI/2,.3);clPlace(A,-7.4,8.9,-Math.PI/2-.4);clPlace(Co,-7.6,6.0,-Math.PI/2+.3);[K,A,Co].forEach(f=>{clDo(f,'idle');f.post=null;});
  CL.shot='boulder';yield clW(.4);yield* clTalk('boulder');
  const C=clMount(K,w);C.hipO=.3;C.rope=null;const ids=rt.ids;clGrab(C,ids[0],ids[1],CL.t+.1,rt);yield clWF(()=>CL.t>C.busy,3);
  /* feet up onto the low footholds */
  clPlanFeetFrom(C,rt,CL.t);yield clWF(()=>CL.t>C.busy,3);
  clSay('side');CL.col='blue';let cnt=0;
  for(let i=2;i<ids.length;i++){const hid=ids[i];if(i===4)yield* clTalk('right');clWant(hid,'blue',C);let auto=false,lastGlow=-99;const st={t0:CL.t,i1:0};
    while(true){const r=yield clWH(st);if(r==='ok')break;if(r&&r.wrong){clRing(hid);clSay('w_blue_'+r.wrong);continue;}if(r==='miss'){clRing(hid);if(CL.t-lastGlow>5){lastGlow=CL.t;clSay('glow_blue');}continue;}
      if(r==='idle1'){clRing(hid);clSay('glow_blue');continue;}if(r==='idle2'){auto=true;clSay('help');break;}}
    CL.want=null;CL.ringH=-1;clPop();cnt++;clTraverse(C,ids[i-1],hid,CL.t+.05,rt);clHoldW(CLH[hid],0,0,.08,clV);clSparkle(clV);if(!auto){yield clW(.3);clSay('c'+cnt);}yield clWF(()=>CL.t>C.busy,6);}
  yield* clTalk('stepdown');clBlendStart(K,.7);clWP(w,C.hip.u,0,.48,clV4);clPlace(K,clV4.x,clV4.z,-Math.PI/2,.3);clDo(K,'bend');yield clW(1.0);clDo(K,'yay');clClap();addStar(1);yield clW(1.2);clDo(K,'idle');}
/* boulder: feet from the mat onto the low footholds */
function clPlanFeetFrom(C,rt,t0){const F=C.F,hu=C.hip.tu;let hv=C.w.fv+F.L+.2;clLimbTo(C.hip,hu,hv,C.hipO,t0,.6,0);
  for(let s=0;s<2;s++){let best=-1,bd=1e9;rt.feet.forEach(id=>{const h=CLH[id],d=Math.abs(h.u-(hu+(s?1:-1)*.13));if(d<bd&&(s===0||id!==C.P[0].hold)){bd=d;best=id;}});
    const t=clToeOf(best),a=clAnkleFromToe(C,t[0],t[1],t[2]);clLimbTo(C.P[s],a[0],a[1],a[2],t0+.3+s*.4,.5,.1,'wall');C.P[s].hold=best;}C.busy=t0+1.3;}
/* sideways: right hand to the new hold, then the left hand follows onto the old one, then the feet shuffle */
function clTraverse(C,prev,hid,t0,rt){const a=clGripOf(C,hid),b=clGripOf(C,prev);clLimbTo(C.H[1],a[0],a[1],a[2],t0,.55,.08,'wall');C.H[1].hold=hid;
  clLimbTo(C.hip,(a[0]+b[0])/2,C.hip.tv,C.hipO,t0+.35,.8,0);clLimbTo(C.H[0],b[0],b[1],b[2],t0+.8,.5,.08,'wall');C.H[0].hold=prev;
  const hu=(a[0]+b[0])/2;for(let s=1;s>=0;s--){let best=-1,bd=1e9;rt.feet.forEach(id=>{const h=CLH[id],d=Math.abs(h.u-(hu+(s?1:-1)*.14));if(d<bd&&id!==C.P[1-s].hold){bd=d;best=id;}});
    if(best!==C.P[s].hold){const t=clToeOf(best),q=clAnkleFromToe(C,t[0],t[1],t[2]);clLimbTo(C.P[s],q[0],q[1],q[2],t0+1.0+(1-s)*.35,.45,.08,'wall');C.P[s].hold=best;}}C.busy=t0+1.9;}
function* clPhCool(){const F=CL.F,K=F.K,A=F.A,Co=F.C;clArea('gym');clSnap();camDip();CL.camSnap=true;CL.gear={shoes:1,harn:1,helm:1};clGearShow();CL.tied=0;CL.belay=null;
  clPlace(K,-5.6,7.5,-Math.PI/2+.55);clPlace(Co,-6.55,7.2,Math.PI/2-.3);clPlace(A,-4.8,6.7,-Math.PI/2-.2);[K,A,Co].forEach(f=>{clDo(f,'idle');f.post=null;});CL.shot='cool';
  yield clW(.4);yield* clTalk('cool');
  clSay('shake');clDo(Co,'shake');clBtns(['shake'],'shake');yield clWT(['shake'],12);clBtns([]);clDo(K,'shake');yield clW(2.2);clDo(K,'idle');clDo(Co,'idle');
  clSay('water');clBtns(['water'],'water');yield clWT(['water'],12);clBtns([]);CL.W.bottle.visible=true;K.post=clDrinkPost;yield* clTalk('glug',.6);K.post=null;CL.W.bottle.visible=false;clDo(K,'idle');
  clSay('hi5');clDo(Co,'hi5L');clBtns(['hi5'],'hi5');yield clWT(['hi5'],12);clBtns([]);clDo(K,'hi5');Co.post=clHi5Post;yield clW(.55);clClap();K.g.updateMatrixWorld(true);clV.copy(K.hand);K.el[1].localToWorld(clV);clSparkle(clV);yield clW(.9);Co.post=null;clDo(K,'yay');clDo(Co,'yay');yield clW(1.2);
  clDo(K,'idle');clDo(Co,'idle');clSay('thanks');clBtns(['thanks'],'thanks');yield clWT(['thanks'],12);clBtns([]);clDo(K,'wave');clDo(Co,'wave');yield* clTalk('welcome');clDo(K,'idle');clDo(Co,'idle');}
function clDrinkPost(K){K.head.getWorldPosition(clV3);clV.set(0,-.04,K.o.R*1.5).applyQuaternion(K.g.quaternion);clV3.add(clV);clHandTo(K,1,clV3);}
function clHi5Post(Co){const K=CL.F.K;K.g.updateMatrixWorld(true);clV3.copy(K.hand);K.el[1].localToWorld(clV3);clV.set(0,.04,.06).applyQuaternion(K.g.quaternion);clV3.add(clV);clHandTo(Co,0,clV3);}
function* clPhBye(){if(clSnap()||CL.area!=='gym'){clArea('gym');CL.gear={shoes:1,harn:1,helm:1};clGearShow();CL.tied=0;CL.belay=null;const F=CL.F;clPlace(F.K,-5.6,7.5,-Math.PI/2+.55);clPlace(F.C,-6.55,7.2,Math.PI/2-.3);clPlace(F.A,-4.8,6.7,-Math.PI/2-.2);CL.camSnap=true;}clFinish();yield clW(30);}
function clFinish(){if(CL.fin)return;CL.fin=true;const id=CL.id;clBtns([]);addStar(3);confetti();try{snd.fanfare();}catch(e){}clSay('bye');const F=CL.F;clDo(F.K,'yay');clDo(F.C,'wave');clDo(F.A,'clap');CL.shot='bye';
  setTimeout(()=>{if(CL.on&&CL.id===id&&mode==='climb')confetti();},1800);clearTimeout(CL.homeT);CL.homeT=setTimeout(()=>{if(CL.on&&CL.id===id&&mode==='climb')setMode('menu');},8000);}

/* ---------- the other climbers: up their routes on auto belays, down again, rest, again ---------- */
function clOthers(){const W=CL.W;[[W.O1,CL.Ry,-8.4,0],[W.O2,CL.Rk,-5.8,9]].forEach((q,j)=>{const F=q[0],rt=q[1];if(!F.g.visible)return;let C=F.oc;
  if(!C){clPlace(F,q[2],.42,Math.PI);F.cur.fill(0);clDo(F,'idle');F.snap=true;clFloorApply(F,0);C=F.oc=clMount(F,CLWALL.back);F.bl=null;C.hipO=.3;C.rope=new THREE.Vector3(q[2],6.5,.2);C.st='grab';C.next=CL.t+q[3]*.3;C.i=2;C.look=-.35;}
  if(CL.t<C.next)return;
  if(C.st==='grab'){clGrab(C,rt.ids[0],rt.ids[1],CL.t,rt);C.st='up';C.i=2;C.next=C.busy+.3;return;}
  if(C.st==='up'){if(C.i<rt.ids.length-1){clMove(C,C.i%2,rt.ids[C.i],CL.t,rt,true);C.i++;C.next=C.busy+.5;}else{C.st='low';C.mode='lower';C.hipO=.42;C.lean=-.3;C.look=0;C.ropeH=[.3,.46];C.H[0].k=C.H[1].k='rope';C.lowDone=false;C.next=CL.t+.5;}return;}
  if(C.st==='low'&&C.lowDone){C.st='rest';C.next=CL.t+4;clBlendStart(F,.6);clPlace(F,q[2],.45,Math.PI);clDo(F,'yay');return;}
  if(C.st==='rest'){clDo(F,'idle');clFloorApply(F,0);F.g.updateMatrixWorld(true);const N=clMount(F,CLWALL.back);N.hipO=.3;N.rope=C.rope;N.st='grab';N.next=CL.t+.1;N.i=2;N.look=-.35;F.oc=N;}});}

/* ---------- ropes ---------- */
function clSeg(m,a,b,r){clV.copy(b).sub(a);const L=clV.length();if(L<1e-4){m.visible=false;return;}m.visible=true;m.position.copy(a);m.quaternion.setFromUnitVectors(clYU,clV.multiplyScalar(1/L));m.scale.set(r,L,r);}
function clRopes(){const W=CL.W,F=CL.F,K=F.K,R=W.rope,B=CL.belay;for(let i=0;i<5;i++)R[i].visible=false;W.pile.visible=false;if(CL.area!=='gym')return;
  if(B){const A=F.A,dev=CL.dev||(CL.dev=new THREE.Vector3());clHarness(A,dev);
    if(CL.tied){clHarness(K,clV4);const C=K.cm,low=C&&C.mode==='lower';
      if(low){clSeg(R[0],clV4,B.anchor,.011);}else{/* the rope goes up beside the head, not through it */K.g.updateMatrixWorld(true);clV5.set(-.26,.75,-.02);K.hip.localToWorld(clV5);if(clV5.y>B.anchor.y-.2)clV5.lerp(B.anchor,.6);clSeg(R[0],clV4,clV5,.011);clSeg(R[1],clV5,B.anchor,.011);}}
    else{clV4.set(B.anchor.x+.06,.02,B.anchor.z+.05);clSeg(R[0],clV4,B.anchor,.011);}
    clSeg(R[2],B.anchor,dev,.011);clV5.copy(dev);clV5.y=.05;clV.set(-.25,0,.2).applyQuaternion(A.g.quaternion);clV5.add(clV);clSeg(R[3],dev,clV5,.011);W.pile.visible=true;W.pile.position.copy(clV5);W.pile.position.y=0;}
  /* the auto belay straps */
  [[F.O1,-8.4],[F.O2,-5.8]].forEach((q,i)=>{const s=W.strap[i];if(!q[0].g.visible){s.visible=false;return;}clHarness(q[0],clV4);clV5.set(q[1],6.45,.36);clSeg(s,clV4,clV5,.014);});}

/* ---------- the camera: each shot is a target; the camera glides there (cuts go through black) ---------- */
function clShot(P,L){const tl=innerWidth<innerHeight,tp=(a,b)=>tl?b:a,F=CL.F,K=F.K,kp=K.g.position;const z=CLSTZ;
  switch(CL.shot){
  case 'hay':P.set(-17.5,tp(1.9,2.4),z-2.0);L.set(-21.8,1.2,z-.6);break;
  /* following behind on the street: never further back than x -20.4, or the camera sits on the Haymarket kiosk roof (x -24.3..-20.9) */
  case 'street':P.set(Math.max(-20.4,kp.x-tp(3.6,5.2)),tp(1.9,2.3),z-2.2);L.set(kp.x+4,1.5,z+.3);break;
  case 'steeple':P.set(Math.max(-20.4,kp.x-tp(3.4,5)),tp(1.6,2.0),z-2.0);L.set(kp.x+10,tp(5.5,6.5),z);break;
  case 'door':P.set(4.3,tp(1.55,1.9),z-1.3+tp(0,-.9));L.set(5.7,tp(2.05,2.5),z+3.7);break;
  case 'reveal':P.set(tp(4.5,2.4),tp(2.4,2.5),tp(12.6,9.8));L.set(tp(-2,-1.2),tp(3.4,3.0),0);break;
  case 'windows':P.set(3.5,tp(2.3,2.6),10.5);L.set(12,4.2,6.5);break;
  case 'desk':P.set(6.9,tp(1.35,1.6),tp(8.7,7.4));L.set(7.0,.85,11.6);break;
  case 'wall1':P.set(CLR1+1.1,tp(1.9,2.4),tp(5.4,7.2));L.set(CLR1-.2,1.3,.6);break;
  case 'rope':P.set(CLR1+1.6,tp(1.6,1.9),tp(4.6,6.2));L.set(CLR1-.2,3.2,0);break;
  case 'knot':P.set(CLR1-1.15,tp(1.0,1.1),tp(1.3,1.8));L.set(CLR1+.2,.62,.3);break;
  case 'auto':P.set(-4.2,tp(2.6,3),tp(6.5,8.5));L.set(-7.2,2.4,0);break;
  case 'climb':case 'top':{const C=K.cm,hu=C?C.hip.u:kp.x,hv=C?C.hip.v:1;const d=tp(2.25,3.1);P.set(hu+tp(1.15,.8),Math.max(.9,hv+tp(.25,.35)),d+.3);L.set(hu-.05,hv+tp(.5,.45),.1);
    if(CL.shot==='top'){L.y+=.15;P.y+=.1;}break;}
  case 'lower':{const C=K.cm,hu=C?C.hip.u:kp.x,hv=C?C.hip.v:kp.y+K.L;P.set(hu+tp(.9,.6),Math.max(1.5,hv*.55+1.0),tp(5.6,7.4));L.set(hu-.25,Math.max(.9,hv*.65+.25),.5);break;}
  case 'pick':P.set((CLR2O+CLR2P)/2,tp(2.0,2.4),tp(6.4,8.6));L.set((CLR2O+CLR2P)/2,2.6,0);break;
  case 'walk2':P.set(kp.x+.6,tp(1.8,2.2),tp(4.6,6.4));L.set(kp.x,1.6,0);break;
  case 'boulder':{const C=K.cm,hu=C?C.hip.u:-kp.z,hv=C?C.hip.v:1;P.set(tp(-8.7,-7.9),tp(1.5,1.9),-hu-tp(.9,.5));L.set(-11.3,hv+.35,-hu-.05);break;}
  case 'cool':P.set(-5.75,tp(1.3,1.55),tp(9.9,11.2));L.set(-5.75,.82,7.2);break;
  case 'bye':P.set(-5.7,tp(1.6,1.9),tp(10.6,12.0));L.set(-5.7,1.35,5.5);break;
  default:P.set(0,3,12);L.set(0,2,0);}}
function clSpring(p,v,t,dt,w){const e=Math.exp(-w*dt);clV3.copy(p).sub(t);clV2.copy(v).addScaledVector(clV3,w).multiplyScalar(dt);v.addScaledVector(clV2,-w).multiplyScalar(e);p.copy(t).addScaledVector(clV3.add(clV2),e);}
function clCam(dt){clShot(clTP,clTL);if(CL.camSnap){CL.camSnap=false;clCP.copy(clTP);clCL.copy(clTL);clCPv.set(0,0,0);clCLv.set(0,0,0);}else if(dt>0){clSpring(clCP,clCPv,clTP,dt,1.7);clSpring(clCL,clCLv,clTL,dt,2.0);}
  cam.position.copy(clCP);cam.up.set(0,1,0);cam.lookAt(clCL);}

/* ---------- every frame ---------- */
function clFx(){const W=CL.W;
  /* ring around the next hold */
  const on=CL.ringH>=0;W.ring.visible=on;if(on){const h=CLH[CL.ringH],k=CL.t-CL.ringT;clHoldW(h,0,0,h.ez*1.2+.02,W.ring.position);clFrameQ(h.f,W.ring.quaternion);const s=(h.ex*2+.16)*(1+.12*Math.sin(k*6));W.ring.scale.set(s,s,1);W.ringM.opacity=Math.min(1,k*3);}
  /* sparkles */
  const u=(CL.t-CL.spkT)/1.2;W.spk.visible=u>=0&&u<1;if(W.spk.visible){const a=W.spk.geometry.attributes.position.array,b=W.spkB,p=CL.spkP;for(let i=0;i<a.length/3;i++){const s=.5+u*1.1;a[i*3]=p.x+b[i*3]*s;a[i*3+1]=p.y+b[i*3+1]*s+u*.25;a[i*3+2]=p.z+b[i*3+2]*s;}
    W.spk.geometry.attributes.position.needsUpdate=true;W.spkM.opacity=Math.sin(Math.PI*u);}
  /* three points touching the wall (two feet and the hand that stays) */
  const C=CL.F.K.cm;W.p3.visible=CL.pts3>CL.t&&!!C;if(W.p3.visible){const a=W.p3.geometry.attributes.position.array,sv=C.H[0].v<C.H[1].v?0:1;let j=0;[C.P[0],C.P[1],C.H[sv]].forEach(l=>{clWP(C.w,l.u,l.v,l.o+.06,clV);a[j++]=clV.x;a[j++]=clV.y;a[j++]=clV.z;});W.p3.geometry.attributes.position.needsUpdate=true;W.p3M.opacity=.8+.2*Math.sin(CL.t*7);W.p3M.size=.15+.03*Math.sin(CL.t*7);}
  /* soft shadows under people standing on the floor */
  [CL.F.K,CL.F.A,CL.F.M,CL.F.C,CL.F.O1,CL.F.O2].forEach(F=>{const b=F.blob;if(!F.g.visible){b.visible=false;return;}F.hip.getWorldPosition(clV);const gy=F.cm?F.cm.w.fv:F.gy||0,h=clV.y-gy;b.visible=h<F.L*1.6;if(!b.visible)return;
    b.position.set(clV.x,gy+.012,clV.z);const s=(F.L*.9)*(1+Math.max(0,h-F.L)*.6);b.scale.set(s,s,1);b.material.opacity=clamp(1.4-h/F.L*.6,0,1);});}
/* Mom: beside the child on the way in (mirroring Dad), and standing next to Dad cheering while he belays */
const CLTW={place:(F,x,z,y)=>clPlace(F,x,z,y),walk:(F,P,face,dur)=>{clWalk(F,P,.9,face);F.rtD=dur;},act:(F,mv)=>clDo(F,mv),map:m=>m==='belay'||(m&&m.slice(0,5)==='point')?'look':m};
function clMom(){const F=CL.F,K=F.K,A=F.A,M=F.M;if(!K.g.visible){M.g.visible=false;return;}
  if(!K.cm&&A.mv!=='belay'){M.cheer=false;dcTwin(M,K,A,CLTW);M.post=null;return;}
  M.g.visible=true;M.twR=null;const x=A.px-1.0,z=A.pz+.55,d=Math.hypot(x-M.px,z-M.pz),fy=Math.atan2(K.g.position.x-x,-z);
  if(!M.cheer||d>4){M.cheer=true;if(d>.3){if(d>4)clPlace(M,x,z,fy);else clWalk(M,[[M.px,M.pz],[x,z]],.8,fy);}}M.post=null;
  clDo(M,!K.cm?'look':Math.floor(CL.t/3.5)%3===2?'yay':'clap');}
function clPoseAll(dt){const F=CL.F;clMom();[F.K,F.A,F.M,F.C,F.O1,F.O2].forEach(f=>{if(!f.g.visible)return;if(f.cm)clClimbApply(f.cm);else clFloorApply(f,dt);if(f.post)f.post(f);clBlendApply(f);});
  if(F.K.post===clStreetHands&&!F.K.cm)dcTwinHands(F.K,F.M,clHandTo);}
function clUpd(dt){if(!CL.on||!CL.built)return;CL.t+=dt;CL.dt=dt;clRun();
  clOthers();clPoseAll(dt);clRopes();clFx();clCam(dt);CL.W.glowM.opacity=.55+.15*Math.sin(CL.t*2.1);}
function clScene(){if(!CL.built)clBuild();return CL.W.scene;}

/* ---------- enter / leave ---------- */
function clEnter(){if(typeof dcFig!=='function')return;clBuild();clHud();CL.on=true;CL.id++;CL.t=0;CL.fin=false;CL.sayEnd=0;CL.btnK='?';CL.area='';CL.snapNext=false;CL.camSnap=true;CL.want=null;CL.tapRes=null;CL.ringH=-1;CL.spkT=-9;CL.belay=null;CL.tied=0;CL.bellT=-9;clearTimeout(CL.homeT);
  const F=CL.F;for(const k in F){const f=F[k];f.cm=null;f.oc=null;f.post=null;f.bl=null;f.rt=null;f.mv='';clDo(f,'idle');f.snap=true;}CL.W.bottle.visible=false;
  $('clHud').classList.remove('hide');clCapOff();clBtns([]);const cb=$('camb');CL.camb=cb.classList.contains('hide');cb.classList.add('hide');
  try{if(AC&&eng)engine(0,200,0,40);}catch(e){}/* the subway's motor hum stops when we walk up into the street */
  CL.far0=cam.far;cam.near=.1;cam.far=600;cam.up.set(0,1,0);cam.updateProjectionMatrix();
  clPhase(0);clUpd(0);
  if(!CL.compiled){CL.compiled=true;const W=CL.W,hid=[];W.scene.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true;}});try{renderer.compile(W.scene,cam);}catch(e){}
    /* send every texture to the GPU now too (behind the fade), so the gym reveal later does not hitch on its first frame */
    if(renderer.initTexture){const seen=new Set();W.scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(m=>['map','emissiveMap','normalMap','roughnessMap','alphaMap'].forEach(k=>{const t=m[k];if(t&&t.isTexture&&!seen.has(t)){seen.add(t);try{renderer.initTexture(t);}catch(e){}}}));});}
    hid.forEach(o=>o.visible=false);}}
function clLeave(){CL.on=false;CL.id++;CL.gen=null;CL.w=null;CL.want=null;clearTimeout(CL.homeT);clCapOff();clBtns([]);const h=$('clHud');if(h)h.classList.add('hide');const cb=$('camb');if(cb&&!CL.camb)cb.classList.remove('hide');
  cam.far=CL.far0||14000;cam.updateProjectionMatrix();}
window.clDbg={CL,CLH,CLSAY,clSkip,clTapKey,clPhase,
  /* test helpers: where a hold is on screen, and a wrong-coloured hold near the climber */
  xy(h){const q=CLH[h];clHoldW(q,0,0,q.ez*.5,clV).project(cam);return [(clV.x+1)/2*innerWidth,(1-clV.y)/2*innerHeight,clV.z];},
  wrong(){const W=CL.want;if(!W)return -1;let b=-1,bd=1e9;const p=this.xy(W.hid);W.cand.forEach(i=>{if(CLH[i].col===W.col)return;const q=this.xy(i);if(q[2]>1||q[0]<60||q[0]>innerWidth-60||q[1]<70||q[1]>innerHeight-110)return;const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d>70&&d<bd){bd=d;b=i;}});return b;}};
