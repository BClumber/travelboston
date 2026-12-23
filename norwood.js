'use strict';
/* =====================================================================
   NORWOOD AIRPORT OUTING (mode 'norwood'): the playground and the diner by the airfield.
   Offered after landing a plane or helicopter at Norwood (flygames.js fgNwOffer: tap Playground or Diner),
   and in the grown-up's secret games panel. The child and the grown-up walk from the parked plane through the
   gate in the black iron fence to:
   - THE PLAYGROUND, modelled on the real one at Norwood airport: one big airplane-themed play structure on royal
     blue turf with a white curb. A fuselage of grey panels with round porthole windows and black stripes, a
     nose cone and tail fin, a white climbing ramp with tan rock holds and a navy star, a bridge with a steering
     wheel, a tall tower with a navy roof printed with airplanes and a little control-tower cupola, grey stairs,
     a spiral disc climber and a wavy blue slide. Next to it: swings (wait your turn), a seesaw with the grown-up
     and a sandbox (share with a friend). A light-blue hangar, a US flag, a navy sign, big trees, the control
     tower across the grass, small planes parked and taking off.
   - THE WINDSOCK DINER (invented): booths by a big window onto the airfield, a counter with red stools, a server.
     Sit nicely, picture menu (main, please, fruit, drink), the food comes on real plates, thank you, eat and
     count, sip, wipe hands, pay at the register, wave bye bye.
   Never a fail state: no taps for a while and the grown-up helps. The parent ⏭ skips to the next part.
   At the end the child walks back to the plane: from a landing it returns to the plane at Norwood with the
   "where next" choice (fly mode); from the secret panel it goes home to the menu.
   People are the jointed figures from dance.js (dcFig, dcApply, DCPOSE) with two-bone IK for hands and feet.
   ===================================================================== */
const NWO={on:false,built:false,id:0,t:0,gen:null,w:null,wv:undefined,tapK:null,btnK:'?',shot:'field',camSnap:true,from:'',next:'',done:{},did:{park:0,food:0},
  homeT:0,area:'',compiled:false,far0:16000,near0:1,camb:false,sayEnd:0,skipK:'',W:null,F:null,sw:{a:0,v:0,amp:0,k:0},ss:{a:0,t:0},castle:0,toff:0,plane:null};
const NWF=typeof FG_NW!=='undefined'?FG_NW:{};
/* every spoken line: [picture, caption, spoken]. Lines from flygames.js (FG_NW) are reused word for word so the
   recorded voices keep working; the new ones are written out here (the voice builder reads this table). */
const NWOSAY={
  hello:['🛬','Norwood! Where shall we go?',NWF.hello],next:['🤔','Where next?',NWF.next],
  walkPark:['🛝','To the playground!',NWF.walkPark],park:['👆','Tap one to play!',NWF.park],parkBye:['👋','Thank you, playground!',NWF.parkBye],walkBack:['✈️','Back to the plane',NWF.walkBack],
  high:['⬆️','Up high!',NWF.high],whee:['⬇️','Wheee! Low again!',NWF.whee],
  swingWait:['⏳','Wait for our turn…',NWF.swingWait],swingTurn:['🙂','Your turn! Tap to push.',NWF.swingTurn],swingDone:['🤝','Now someone else gets a turn',NWF.swingDone],
  seesaw:['⚖️','Tap to go up and down!',NWF.seesaw],
  sand:['🏖️','Tap to dig and build!',NWF.sand],sand1:['🏰','Dig!',NWF.sand1],sand2:['🏰','Pat!',NWF.sand2],sand3:['🏰','A sandcastle!',NWF.sand3],
  domeUp:['⬆️','Higher!',NWF.domeUp],domeTop:['🙌','At the top! So high!',NWF.domeTop],domeDown:['⬇️','Down, down, down',NWF.domeDown],domeLow:['🙂','Back on the ground!',NWF.domeLow],
  food:['🍔','To the diner!',NWF.food],sit:['🍽️','Our table',NWF.sit],pickMain:['📋','What would you like?',NWF.pickMain],please:['🙏','Say please',NWF.please],pleaseYes:['🙏','Please! Good manners!',NWF.pleaseYes],
  pickFruit:['🍎','A fruit or a veggie',NWF.pickFruit],pickDrink:['🥤','Something to drink',NWF.pickDrink],waiter:['🍽️','Here comes the food!',NWF.waiter],thank:['🙏','Say thank you',NWF.thank],thankYes:['🙏','Thank you! Good manners!',NWF.thankYes],
  eat:['😋','Tap the food to eat it!',NWF.eat],allGone:['😋','All gone! Yum!',NWF.allGone],sip:['🥤','Tap the cup to sip',NWF.sip],napkin:['🧻','Tap the napkin to wipe',NWF.napkin],clean:['🙌','Clean hands!',NWF.clean],
  pay:['🪙','Tap the coins to pay',NWF.pay],paid:['🛎️','Ding! All paid. Thank you!',NWF.paid],foodBye:['👋','Bye bye, diner!',NWF.foodBye],
  /* new lines for the 3D outing */
  plane:['✈️','An airplane playground!','Look! A playground shaped like an airplane!'],
  ramp:['🧗','Climb the ramp!','Let us climb the ramp into the airplane. Hold on to the rocks. Tap to climb.'],
  window:['👀','Tap to look out!','Look, a round window, like on a real plane. Tap to look out!'],
  window2:['🛫','I see the runway!','I see the runway! A plane is taking off. Zoom!'],
  wheel:['🕹️','Tap to steer!','A steering wheel! Tap to steer the plane.'],
  wheel2:['🧑‍✈️','You are the pilot!','Turn, turn! You are the pilot!'],
  tower:['🗼','Up to the tower','Now up to the tower. It looks like the control tower! Be careful, hold on.'],
  spiral:['🌀','Tap to climb up!','The spiral climber! Round and round. Tap to climb up.'],
  share:['🤝','Let us share','Another friend is playing in the sand. We can share!'],
  seeUp:['⬆️','You are UP!','You are up! Dad is down.'],
  seeDown:['⬇️','You are DOWN!','You are down! Dad is up.'],
  diner:['🍳','The Windsock Diner!','Here is the diner! Let us go inside. Walking feet, please.'],
  atPlane:['✈️','Our plane!','Here is our plane, ready to fly again!'],
  wave:['👋','Wave bye bye!','Wave bye bye to our server!']};
/* the big buttons: key -> [picture, word] */
const NWOBTN={park:['🛝','Playground'],food:['🍔','Diner'],plane:['✈️','Plane'],air:['✈️','Airplane'],spiral:['🌀','Spiral'],swing:['🪢','Swings'],seesaw:['⚖️','Seesaw'],sand:['🏖️','Sandbox'],bye:['👋','All done'],
  climb:['⬆️','Climb'],down:['⬇️','Down'],look:['👀','Look'],steer:['🕹️','Steer'],slide:['🛝','Slide!'],push:['👐','Push'],updown:['⬆️⬇️','Up down'],dig:['🪣','Build'],
  pls:['🙏','Please'],thx:['🙏','Thank you'],bite:['😋','Eat'],sip:['🥤','Sip'],wipe:['🧻','Wipe'],coin:['🪙','Pay'],wave:['👋','Bye bye'],
  m0:[FGMI(0),'Pancakes'],m1:[FGMI(1),'Nuggets'],m2:[FGMI(2),'Noodles'],m3:[FGMI(3),'Sandwich'],
  f0:['🍎','Apple'],f1:['🍌','Banana'],f2:['🥕','Carrot'],f3:['🥦','Broccoli'],f4:['🍓','Strawberry'],d0:['🥛','Milk'],d1:['🧃','Juice'],d2:['💧','Water']};
function FGMI(i){return typeof FG_MAIN!=='undefined'?FG_MAIN[i][0]:'🍽️';}
const NWOPG=['air','spiral','swing','seesaw','sand'];

/* ---------- small helpers (nothing per frame allocates) ---------- */
const nV=new THREE.Vector3(),nV2=new THREE.Vector3(),nV3=new THREE.Vector3(),nV4=new THREE.Vector3(),nV5=new THREE.Vector3(),nQ=new THREE.Quaternion(),nQ2=new THREE.Quaternion(),nM=new THREE.Matrix4(),nM2=new THREE.Matrix4(),
  nA0=new THREE.Vector3(),nB0=new THREE.Vector3(),nC0=new THREE.Vector3(),nA1=new THREE.Vector3(),nB1=new THREE.Vector3(),nC1=new THREE.Vector3(),nP=new THREE.Vector3(),nE=new THREE.Euler(),nYU=new THREE.Vector3(0,1,0),
  nCP=new THREE.Vector3(),nCL=new THREE.Vector3(),nCPv=new THREE.Vector3(),nCLv=new THREE.Vector3(),nTP=new THREE.Vector3(),nTL=new THREE.Vector3();
const nL=(a,b,k)=>a+(b-a)*k;
function nRng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function nWrap(a){a=(a+Math.PI)%6.2832;if(a<0)a+=6.2832;return a-Math.PI;}
function nQuiet(){return (window.__warp||1)>2||!AC;}
/* two-bone IK (same maths as the climbing gym): root joint, middle joint, bone lengths, target, pole (where the elbow/knee points), bend sign */
function nIK(root,mid,l1,l2,T,P,sgn){root.getWorldPosition(nV);nV2.copy(T).sub(nV);const D=nV2.length(),Dc=clamp(D,Math.abs(l1-l2)+1e-3,(l1+l2)*.9995);
  const ci=clamp((l1*l1+l2*l2-Dc*Dc)/(2*l1*l2),-1,1),th=sgn*(Math.PI-Math.acos(ci));mid.rotation.set(th,0,0);
  nA0.set(0,-l1-l2*Math.cos(th),-l2*Math.sin(th)).normalize();nB0.set(0,-1,0);nB0.addScaledVector(nA0,-nB0.dot(nA0)).normalize();nC0.crossVectors(nA0,nB0);
  if(D<1e-5)nA1.set(0,-1,0);else nA1.copy(nV2).multiplyScalar(1/D);nB1.copy(P).addScaledVector(nA1,-P.dot(nA1));if(nB1.lengthSq()<1e-8)nB1.set(0,0,1).addScaledVector(nA1,-nA1.z);nB1.normalize();nC1.crossVectors(nA1,nB1);
  nM.makeBasis(nA1,nB1,nC1);nM2.makeBasis(nA0,nB0,nC0).transpose();nM.multiply(nM2);nQ.setFromRotationMatrix(nM);
  root.parent.getWorldQuaternion(nQ2);root.quaternion.copy(nQ2.invert()).multiply(nQ);root.updateMatrixWorld(true);}

/* =====================================================================
   THE PLACE (one scene). x east, z south. The play structure stands at the origin, its front (+z) facing the
   arrival path; the iron fence runs along z=-10 with the airfield beyond it, the runway at z=-95.
   ===================================================================== */
const NWG={gate:[-12,-10],junc:[-12,-5.2],hub:[3.0,6.5],door:[-19,-2.3],
  pad:{x0:-9,x1:19,z0:-7,z1:9.5,r:3},diner:{x0:-31,x1:-19,z0:-8,z1:1,fy:.15},
  ramp:{x0:-2.6,x1:-1.4,zb:3.9,zt:.75},deck:1.2,tow:1.5,stair:{x0:2.9,x1:4.1,z0:1.1,z1:4.1,n:5},
  spiral:[1.4,1.3],swing:[14.5,-3.6],seesaw:[14,5.2],sand:[-5.6,6.7],booth:{tx:-24,tz:-6.95}};
/* height of the floor under a point: the turf pad, the diner floor, or (for someone ON the structure) its decks, ramp and stairs */
function nwoGround(x,z){const sb=NWG.sand;if(Math.abs(x-sb[0])<1.38&&Math.abs(z-sb[1])<1.38)return Math.abs(x-sb[0])>1.22||Math.abs(z-sb[1])>1.22?.34:.2;const p=NWG.pad;if(x>p.x0-.1&&x<p.x1+.1&&z>p.z0-.1&&z<p.z1+.1)return .08;const d=NWG.diner;if(x>d.x0&&x<d.x1+.25&&z>d.z0&&z<d.z1)return x>d.x1?.15*ss(d.x1+.25,d.x1,x):d.fy;return 0;}
function nwoStruct(x,z){const R=NWG.ramp,S=NWG.stair;
  if(x>R.x0-.05&&x<R.x1+.05&&z>R.zt&&z<R.zb+.3)return z>R.zb?.08:.08+(R.zb-z)/(R.zb-R.zt)*(NWG.deck-.08);
  if(x>S.x0-.05&&x<S.x1+.05&&z>S.z0&&z<S.z1+.3){if(z>S.z1)return .08;const k=Math.floor((z-S.z0)/((S.z1-S.z0)/S.n));return NWG.tow-(k+1)*(NWG.tow-.08)/(S.n+1);}
  if(x>=2.15&&x<=4.45&&z>-1.15&&z<1.15)return NWG.tow;
  if(x>1.85&&x<2.15&&z>-.65&&z<.65)return (NWG.deck+NWG.tow)/2;
  if(x>-4.45&&x<=1.85&&z>-.8&&z<.8)return NWG.deck;
  return nwoGround(x,z);}
function nwoH(F,x,z){return F.on==='s'?nwoStruct(x,z):nwoGround(x,z);}

/* ---------- textures ---------- */
function nwoSkyTex(){return cvs(256,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3f86d8');g.addColorStop(.42,'#8cc2f0');g.addColorStop(.5,'#cfe6f8');g.addColorStop(.52,'#e8f1f6');g.addColorStop(1,'#e8eef0');c.fillStyle=g;c.fillRect(0,0,w,h);
  const r=nRng(7);for(let i=0;i<14;i++){const x=r()*w,y=h*(.12+r()*.3),s=12+r()*26;for(let k=0;k<7;k++){const gx=x+(k-3)*s*.5,gy=y+Math.sin(k)*s*.12,rr=s*(.5+.5*Math.sin(k*.9+1)+.2);const q=c.createRadialGradient(gx,gy,1,gx,gy,rr);q.addColorStop(0,'rgba(255,255,255,.85)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(gx-rr,gy-rr,rr*2,rr*2);}}});}
/* the ground: 200 x 200 m painted in one go (grass, apron, runway, taxiway, paths, parking) so nothing lies on top of anything */
const NWGR={x0:-100,z0:-110,s:200};
function nwoGroundTex(){const N=2048,k=N/NWGR.s,X=x=>(x-NWGR.x0)*k,Z=z=>(z-NWGR.z0)*k;return cvs(N,N,(c)=>{const r=nRng(3);c.fillStyle='#5f9a3e';c.fillRect(0,0,N,N);
  for(let i=0;i<2600;i++){const x=r()*N,y=r()*N,s=6+r()*60;c.fillStyle=['rgba(120,170,70,.16)','rgba(60,110,40,.16)','rgba(150,180,80,.12)','rgba(80,130,50,.14)'][i%4];c.beginPath();c.ellipse(x,y,s,s*(.5+r()*.5),r()*3,0,7);c.fill();}
  /* mown stripes */for(let i=0;i<40;i++){c.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.03)';c.fillRect(0,i*N/40,N,N/40);}
  const asph=(x0,z0,x1,z1,col)=>{c.fillStyle=col||'#55585c';c.fillRect(X(x0),Z(z0),(x1-x0)*k,(z1-z0)*k);for(let i=0;i<(x1-x0)*(z1-z0)*.6;i++){c.fillStyle=r()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.07)';c.fillRect(X(x0)+r()*(x1-x0)*k,Z(z0)+r()*(z1-z0)*k,2+r()*3,2+r()*3);}};
  asph(-60,-60,24,-10.4,'#5d6064');asph(-100,-102,100,-88,'#4a4d52');asph(-20,-88,-8,-60,'#56595d');asph(22,7,58,24,'#4f5256');
  /* runway marks */c.fillStyle='#f4f4f0';for(let x=-96;x<96;x+=9)c.fillRect(X(x),Z(-95.3),4*k,.6*k);for(let i=0;i<8;i++)c.fillRect(X(-90),Z(-101+i*1.6),6*k,.8*k);c.fillRect(X(-100),Z(-101.5),200*k,.35*k);c.fillRect(X(-100),Z(-88.8),200*k,.35*k);
  /* taxi line + apron lines */c.fillStyle='#e8c22a';c.fillRect(X(-14.3),Z(-88),.3*k,28*k);c.fillRect(X(-58),Z(-30.3),70*k,.3*k);for(let i=0;i<4;i++){c.fillRect(X(-48+i*11),Z(-30),.25*k,14*k);}
  c.fillStyle='rgba(255,255,255,.8)';for(let i=0;i<7;i++)c.fillRect(X(24+i*4.6),Z(7.5),.15*k,7*k);
  /* paths (pale concrete, joints) */const path=(x0,z0,x1,z1)=>{c.fillStyle='#c9c4ba';c.fillRect(X(x0),Z(z0),(x1-x0)*k,(z1-z0)*k);c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=2;
    if(x1-x0>z1-z0){for(let x=x0;x<x1;x+=1.5){c.beginPath();c.moveTo(X(x),Z(z0));c.lineTo(X(x),Z(z1));c.stroke();}}else for(let z=z0;z<z1;z+=1.5){c.beginPath();c.moveTo(X(x0),Z(z));c.lineTo(X(x1),Z(z));c.stroke();}};
  path(-13.6,-10.4,-10.4,-3.6);path(-19,-3.6,-9,-1.0);path(-10.4,-4.2,-9,1);path(-30,1.3,-18,3);path(-9.2,9.6,22,11.2);path(19,8,22,11);});}
function nwoDetailTex(){const t=cvs(256,256,(c,w,h)=>{c.fillStyle='#ffffff';c.fillRect(0,0,w,h);const r=nRng(9);for(let i=0;i<5200;i++){const v=150+r()*105|0;c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(r()*w,r()*h,1+r()*2.5,1+r()*4);}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.LinearEncoding;return t;}
function nwoTurfTex(){return rep(cvs(256,256,(c,w,h)=>{c.fillStyle='#1f3fb8';c.fillRect(0,0,w,h);const r=nRng(4);for(let i=0;i<9000;i++){const x=r()*w,y=r()*h,l=2+r()*5,a=r()*6.28;c.strokeStyle=['#2a4fd0','#1a35a0','#3660e0','#14308f','#2747c4'][i%5];c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke();}}),12,7);}
/* a fuselage panel: light grey, rounded corners, a porthole (a real hole), three black stripes */
function nwoPanelTex(){const t=cvs(256,512,(c,w,h)=>{c.clearRect(0,0,w,h);const rr=(x,y,ww,hh,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+ww,y,x+ww,y+hh,r);c.arcTo(x+ww,y+hh,x,y+hh,r);c.arcTo(x,y+hh,x,y,r);c.arcTo(x,y,x+ww,y,r);c.closePath();};
  const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#c9cdd3');g.addColorStop(.5,'#e4e7eb');g.addColorStop(1,'#c4c8ce');c.fillStyle=g;rr(4,4,w-8,h-8,26);c.fill();
  c.fillStyle='#1b1d22';for(let i=0;i<3;i++)c.fillRect(10,300+i*30,w-20,12);
  c.fillStyle='#8f959e';rr(66,62,124,170,52);c.fill();c.fillStyle='#2b2f36';rr(74,70,108,154,46);c.fill();c.globalCompositeOperation='destination-out';rr(84,80,88,134,38);c.fill();c.globalCompositeOperation='source-over';});return t;}
function nwoRampTex(){return cvs(256,512,(c,w,h)=>{c.fillStyle='#e9e8e2';c.fillRect(0,0,w,h);const r=nRng(5);for(let i=0;i<500;i++){c.fillStyle='rgba(0,0,0,'+r()*.04+')';c.fillRect(r()*w,r()*h,3,3);}
  c.strokeStyle='#1b1d22';c.lineWidth=9;c.strokeRect(20,20,w-40,h-40);c.lineWidth=5;c.beginPath();c.moveTo(w-60,20);c.lineTo(w-60,h-120);c.lineTo(w-20,h-80);c.stroke();
  c.fillStyle='#1d2a55';c.translate(w*.44,h*.74);c.beginPath();for(let k=0;k<10;k++){const a=k/10*6.2832-1.5708,q=k%2?18:44;c.lineTo(Math.cos(a)*q,Math.sin(a)*q);}c.closePath();c.fill();});}
function nwoRoofTex(){return cvs(512,512,(c,w,h)=>{c.fillStyle='#16224a';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;const r=nRng(12);
  const pl=(x,y,s,a)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.beginPath();c.moveTo(-30,0);c.lineTo(28,0);c.quadraticCurveTo(34,0,30,4);c.lineTo(-26,5);c.closePath();c.moveTo(-4,0);c.lineTo(-14,-22);c.lineTo(-8,-22);c.lineTo(8,0);c.moveTo(-4,4);c.lineTo(-12,24);c.lineTo(-6,24);c.lineTo(6,4);c.moveTo(-24,0);c.lineTo(-30,-11);c.lineTo(-26,-11);c.lineTo(-18,0);c.stroke();c.restore();};
  for(let i=0;i<16;i++)pl(40+r()*(w-80),40+r()*(h-80),.8+r()*.9,r()*6.28);for(let i=0;i<40;i++){c.fillStyle='rgba(255,255,255,.7)';c.fillRect(r()*w,r()*h,3,3);}});}
function nwoSidingTex(){return cvs(1024,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfe0ee');g.addColorStop(1,'#b9cfe2');c.fillStyle=g;c.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x,0,2,h);c.fillStyle='rgba(40,70,110,.16)';c.fillRect(x+5,0,2,h);}
  c.fillStyle='#2c4f86';c.fillRect(0,0,w,10);for(let i=0;i<5;i++){const x=90+i*190;c.fillStyle='#e8eef4';c.fillRect(x-3,70,62,46);c.fillStyle='#3b4b5c';c.fillRect(x,73,56,40);c.fillStyle='#e8eef4';c.fillRect(x+27,73,2,40);}
  c.fillStyle='#e8eef4';c.fillRect(470,150,70,106);c.fillStyle='#7d8f9f';c.fillRect(474,154,62,102);});}
function nwoChkTex(){return rep(cvs(128,128,(c,w,h)=>{for(let j=0;j<4;j++)for(let i=0;i<4;i++){c.fillStyle=(i+j)%2?'#1c1c22':'#f2efe6';c.fillRect(i*32,j*32,32,32);}c.fillStyle='rgba(255,255,255,.06)';c.fillRect(0,0,w,h/2);}),24,18);}
function nwoSignTex(lines,bg,fg,w,h){return cvs(w||512,h||256,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=6;c.strokeRect(10,10,W-20,H-20);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
  lines.forEach((l,i)=>{c.font='800 '+l[1]+'px Arial';c.fillText(l[0],W/2,H*(i+1)/(lines.length+1));});});}
function nwoMenuTex(){return cvs(1024,256,(c,w,h)=>{c.fillStyle='#22201f';c.fillRect(0,0,w,h);c.strokeStyle='#b48a4a';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10);c.fillStyle='#ffd24a';c.font='800 44px Arial';c.textAlign='center';c.fillText('★ TODAY ★',w/2,56);
  c.font='800 34px Arial';c.fillStyle='#f4f0e6';[['PLANE PANCAKES','4.50'],['CHICKEN NUGGETS','5.00'],['NOODLES','4.75'],['SANDWICH','5.25']].forEach((q,i)=>{const x=i%2?560:60,y=120+(i>>1)*60;c.textAlign='left';c.fillText(q[0],x,y);c.textAlign='right';c.fillText(q[1],x+400,y);});});}
function nwoFlagTex(){return cvs(256,136,(c,w,h)=>{for(let i=0;i<13;i++){c.fillStyle=i%2?'#ffffff':'#b22234';c.fillRect(0,i*h/13,w,h/13+1);}c.fillStyle='#3c3b6e';c.fillRect(0,0,w*.4,h*7/13);c.fillStyle='#fff';for(let j=0;j<5;j++)for(let i=0;i<6;i++)c.fillRect(8+i*16+(j%2)*8,7+j*14,3,3);});}
function nwoTreeTex(){const t=cvs(1024,128,(c,w,h)=>{c.clearRect(0,0,w,h);const r=nRng(21);for(let i=0;i<190;i++){const x=r()*w,s=10+r()*26,y=h-10-r()*30;c.fillStyle=['#3d6b33','#4a7a3a','#355f2e','#5a8a45','#2f5528'][i%5];c.beginPath();c.arc(x,y,s,0,7);c.fill();}
  c.fillStyle='#3a5f30';c.fillRect(0,h-22,w,22);});t.wrapS=THREE.RepeatWrapping;t.repeat.set(5,1);return t;}
function nwoBlobTex(){return cvs(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});}
function nwoStarTex(){return cvs(64,64,c=>{c.translate(32,32);c.fillStyle='#ffc21a';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();for(let k=0;k<10;k++){const a=k/10*6.2832-1.5708,r=k%2?11:27;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();c.stroke();c.fill();});}

/* ---------- geometry helpers ---------- */
/* a bar between two points (for railings, chains, posts at an angle) */
function nBar(bag,col,a,b,r,geo){nV.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const L=nV.length();nQ.setFromUnitVectors(nYU,nV.multiplyScalar(1/L));nE.setFromQuaternion(nQ,'XYZ');
  dcPut(bag,geo||DCG.cyl,col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,L,r,nE.x,nE.y,nE.z);}
/* textured parts merged into one mesh: [geometry, position, rotation(euler), scale] */
function nMergeUV(parts){let n=0;const gs=parts.map(p=>{const g=p[0].index?p[0].toNonIndexed():p[0].clone();nM.compose(nV.set(p[1][0],p[1][1],p[1][2]),nQ.setFromEuler(nE.set(p[2][0],p[2][1],p[2][2])),nV2.set(p[3][0],p[3][1],p[3][2]));g.applyMatrix4(nM);n+=g.attributes.position.count;return g;});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),uv=new Float32Array(n*2);let o=0;gs.forEach(g=>{const k=g.attributes.position.count;pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);uv.set(g.attributes.uv.array,o*2);o+=k;g.dispose();});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('uv',new THREE.BufferAttribute(uv,2));G.computeBoundingSphere();return G;}
function nStd(o){return new THREE.MeshStandardMaterial(Object.assign({roughness:.8,metalness:0},o));}
/* a tree: trunk, branches and a big leafy crown of overlapping lumps */
function nTree(bag,x,z,s,seed){const r=nRng(seed);dcPut(bag,dcTp(.6,1,9),'#5a4532',x,1.9*s,z,.32*s,3.8*s,.32*s);
  for(let i=0;i<3;i++){const a=i*2.1+r(),l=1.6*s;nBar(bag,'#5a4532',[x,3.2*s,z],[x+Math.cos(a)*l,4.6*s,z+Math.sin(a)*l],.12*s);}
  bag.fl=bag.fl||[];for(let i=0;i<3;i++){const a=i*2.09+r(),d=i?1.5*s:.2;bag.fl.push([x+Math.cos(a)*d,(5.9+(i?-.5:.6)+r()*.4)*s,z+Math.sin(a)*d,(i?2.2:2.7)*s,['#5f9a46','#6aa650','#548c40'][i],.88]);}}
/* a little high-wing plane (parked ones, and the one taking off) */
function nCessna(col,tail){const b=[];dcPut(b,dcTp(.55,.72,12),'#f4f5f7',0,1.25,.4,1,2.6,1,Math.PI/2,0,0);dcPut(b,dcTp(.18,.55,12),'#f4f5f7',0,1.35,-2.3,1,2.8,1,-Math.PI/2+.05,0,0);dcPut(b,DCG.sph,'#f4f5f7',0,1.25,1.75,.56,.56,.5);
  dcPut(b,DCG.box,'#f4f5f7',0,1.95,.2,10.4,.1,1.4);dcPut(b,DCG.box,col,0,1.96,.2,10.42,.11,.3);dcPut(b,DCG.box,'#2a3a4c',0,1.65,.85,.95,.35,.05,-.5,0,0);
  [-1,1].forEach(s=>{nBar(b,'#d7dade',[s*.5,1.0,.3],[s*2.2,1.9,.3],.04);nBar(b,'#9aa1ac',[s*.45,.9,.5],[s*1.1,.3,.6],.05);dcPut(b,DCG.cyl,'#202226',s*1.12,.27,.6,.27,.14,.27,0,0,Math.PI/2);dcPut(b,DCG.box,'#2a3a4c',s*.56,1.55,.35,.03,.38,.9);});
  dcPut(b,DCG.cyl,'#202226',0,.23,1.65,.22,.12,.22,0,0,Math.PI/2);dcPut(b,DCG.box,'#f4f5f7',0,1.45,-3.5,3.4,.08,.9);dcPut(b,DCG.box,tail||col,0,2.05,-3.6,.08,1.3,1.0,-.3,0,0);dcPut(b,DCG.box,col,0,1.15,-.2,.02,.12,3.6);
  dcPut(b,DCG.box,col,-.56,1.15,-.6,.02,.14,3.2);dcPut(b,DCG.box,col,.56,1.15,-.6,.02,.14,3.2);
  const g=new THREE.Group();const m=dcMesh(b,null,g);const pr=[];dcPut(pr,DCG.box,'#2a2a2e',0,0,0,1.8,.12,.04);const p=dcMesh(pr,null,g);p.position.set(0,1.25,1.95);g.userData.prop=p;return g;}

function nwoBuild(){if(NWO.built)return;NWO.built=true;dcGeo();const G=DCG,S=new THREE.Scene();const W=NWO.W={scene:S};S.background=new THREE.Color(0xcfe6f8);S.fog=new THREE.Fog(0xd8ebf8,140,360);
  /* sky follows the camera (so it is always inside the far plane) */
  W.sky=new THREE.Mesh(new THREE.SphereGeometry(330,24,12),new THREE.MeshBasicMaterial({map:nwoSkyTex(),side:THREE.BackSide,depthWrite:false,fog:false}));W.sky.renderOrder=-2;W.sky.frustumCulled=false;S.add(W.sky);
  const tl=new THREE.Mesh(new THREE.CylinderGeometry(255,255,26,48,1,true),new THREE.MeshBasicMaterial({map:nwoTreeTex(),side:THREE.BackSide,transparent:true,alphaTest:.5,fog:false,color:C('#cfd9cc')}));tl.position.y=9;S.add(tl);
  /* the ground: one plane; the 200 m middle painted, the edges continue the last pixels */
  {const g=new THREE.PlaneGeometry(700,700,1,1);g.rotateX(-Math.PI/2);const p=g.attributes.position,uv=g.attributes.uv,uv2=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);uv.setXY(i,(x-NWGR.x0)/NWGR.s,1-(z-NWGR.z0)/NWGR.s);uv2[i*2]=x/1.7;uv2[i*2+1]=z/1.7;}
    g.setAttribute('uv2',new THREE.BufferAttribute(uv2,2));const t=nwoGroundTex();t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.flipY=true;
    const gm=new THREE.Mesh(g,nStd({map:t,aoMap:nwoDetailTex(),aoMapIntensity:1,roughness:.95}));S.add(gm);}
  /* ---------------- the airfield side ---------------- */
  const fb=[];
  /* black iron fence along z=-10 (gate 3 m wide at x -13.5..-10.5) */
  [[-62,-13.5],[-10.5,21]].forEach(q=>{for(let x=q[0];x<=q[1];x+=.16)dcPut(fb,G.box,'#16171a',x,.8,-10,.022,1.6,.022);dcPut(fb,G.box,'#16171a',(q[0]+q[1])/2,1.52,-10,q[1]-q[0],.05,.05);dcPut(fb,G.box,'#16171a',(q[0]+q[1])/2,.14,-10,q[1]-q[0],.05,.05);
    for(let x=q[0];x<=q[1];x+=2.4)dcPut(fb,G.box,'#16171a',x,.85,-10,.08,1.7,.08);});
  /* the open gate leaf */for(let i=0;i<10;i++)dcPut(fb,G.box,'#16171a',-10.5,.8,-10-.15-i*.14,.022,1.5,.022);dcPut(fb,G.box,'#16171a',-10.5,1.48,-10.8,.05,.05,1.5);dcPut(fb,G.box,'#16171a',-10.5,.16,-10.8,.05,.05,1.5);
  /* windsock */dcPut(fb,G.cyl,'#d9dde2',-24,3,-13,.06,6,.06);W.sock=new THREE.Group();W.sock.position.set(-24,5.85,-13);{const b=[];for(let i=0;i<5;i++)dcPut(b,dcTp(.3-i*.035,.33-i*.035,12),i%2?'#f6f6f2':'#ff6a1a',0,0,.3+i*.4,1,.4,1,Math.PI/2,0,0);dcPut(b,G.tor,'#cfd3d8',0,0,.1,.33,.33,.6);dcMesh(b,null,W.sock);}S.add(W.sock);
  /* control tower across the grass */{const x=-62,z=-46;dcPut(fb,dcTp(.85,1,16),'#e9e7e0',x,8,z,2.3,16,2.3);dcPut(fb,dcTp(1.2,.9,16),'#2a3442',x,17.2,z,3.6,2.4,3.6);dcPut(fb,dcTp(1.05,1.2,16),'#e9e7e0',x,18.7,z,3.3,.6,3.3);dcPut(fb,G.cyl,'#d0d0d0',x,20.4,z,.05,3,.05);dcPut(fb,G.box,'#e9e7e0',x+4,2,z,6,4,5);}
  /* the old terminal and the hangar (light blue metal) */
  {const sg=nwoSidingTex();sg.anisotropy=ANISO;const hm=nStd({map:sg,roughness:.55,metalness:.15});const hg=new THREE.Mesh(nMergeUV([[new THREE.BoxGeometry(1,1,1),[30.5,3.3,-1.5],[0,0,0],[19,6.6,14]]]),hm);S.add(hg);
    dcPut(fb,G.box,'#2c4f86',30.5,6.75,-1.5,19.6,.3,14.6);dcPut(fb,G.box,'#9aa9b8',30.5,6.95,-1.5,19,.12,14);dcPut(fb,G.box,'#d8dfe6',36,7.6,-5,1.2,1.2,1.2);dcPut(fb,G.cyl,'#ccc',36,8.8,-5,.04,1.4,.04);
    /* terminal */const tm=nStd({map:nwoSignTex([['NORWOOD MEMORIAL AIRPORT',30]],'#f1ede4','#1d2a55',1024,128),roughness:.7});const ts=new THREE.Mesh(new THREE.PlaneGeometry(9,1.1),tm);ts.position.set(-38,3.0,-10.85);S.add(ts);
    dcPut(fb,G.box,'#ece6da',-38,1.8,-15,14,3.6,8);dcPut(fb,G.box,'#7d8a96',-38,3.75,-15,14.6,.3,8.6);for(let i=0;i<5;i++)dcPut(fb,G.box,'#2b3a4a',-43.5+i*2.75,1.6,-10.95,1.6,1.4,.14);}
  /* parked planes and cars */
  W.parked=[];[[-30,-21,.25,'#1f5fbf'],[-40,-19,-.15,'#c0392b'],[-50,-23,.1,'#2e8b57'],[-6,-24,-.4,'#e0a000']].forEach(q=>{const p=nCessna(q[3]);p.position.set(q[0],0,q[1]);p.rotation.y=Math.PI+q[2];S.add(p);W.parked.push(p);});
  W.toff=nCessna('#d84315');S.add(W.toff);W.toff.traverse(o=>o.frustumCulled=false);
  [[26,10,'#c0392b'],[30.6,10,'#ecf0f1'],[35.2,10,'#2c3e50'],[44.4,10,'#7f8c8d'],[26,20,'#2980b9'],[39.8,20,'#f1c40f']].forEach(q=>{dcPut(fb,G.box,q[2],q[0]+2,.7,q[1],1.8,.7,4.2);dcPut(fb,G.box,q[2],q[0]+2,1.25,q[1]+.2,1.6,.55,2.2);dcPut(fb,G.box,'#26323e',q[0]+2,1.25,q[1]+.2,1.64,.4,2.0);
    [-1,1].forEach(a=>[-1,1].forEach(b2=>dcPut(fb,G.cyl,'#1b1b1f',q[0]+2+a*.86,.33,q[1]+b2*1.3,.33,.22,.33,0,0,Math.PI/2)));});
  /* trees */[[-11.5,2.5,1.15,1],[-15,13,1,2],[17.5,14,1.05,3],[6,15.5,.9,4],[-30,9,1.1,5],[-3,-12.6,.8,6],[44,-14,1.2,7],[-24,16,1.0,8],[60,12,1.3,9],[-70,10,1.4,10]].forEach(q=>nTree(fb,q[0],q[1],q[2],q[3]));
  /* flag pole + flag, the navy sign on two white posts, benches, lamp posts */
  dcPut(fb,G.cyl,'#f2f2f2',-10.6,4.6,9.6,.07,9.2,.07);dcPut(fb,G.sph,'#d8b84a',-10.6,9.25,9.6,.12,.12,.12);
  {const g=new THREE.PlaneGeometry(1.9,1.0,10,4);W.flagG=g;W.flagB=Float32Array.from(g.attributes.position.array);W.flag=new THREE.Mesh(g,nStd({map:nwoFlagTex(),side:THREE.DoubleSide,roughness:.9}));W.flag.position.set(-10.6+.98,8.55,9.6);W.flag.frustumCulled=false;S.add(W.flag);}
  [-1,1].forEach(s=>dcPut(fb,G.box,'#f4f4f4',-6+s*1.15,.8,11.4,.16,1.6,.16));dcPut(fb,G.box,'#1d2a55',-6,1.25,11.4,2.3,1.0,.12);
  {const sm=nStd({map:nwoSignTex([['NORWOOD AIRPORT',52],['PLAYGROUND',58]],'#1d2a55','#ffffff'),roughness:.6});[1,-1].forEach(s=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.9),sm);m.position.set(-6,1.25,11.4+s*.065);if(s<0)m.rotation.y=Math.PI;S.add(m);});}
  const bench=(x,z,yaw)=>{const c=Math.cos(yaw),s=Math.sin(yaw),P=(lx,ly,lz,w,h,d)=>dcPut(fb,G.box,'#7a4f2c',x+lx*c+lz*s,ly,z-lx*s+lz*c,w,h,d,0,yaw,0);for(let i=0;i<3;i++)P(0,.45,-.18+i*.14,1.6,.04,.11);for(let i=0;i<2;i++)P(0,.62+i*.14,-.28,1.6,.1,.03);
    [-.7,.7].forEach(lx=>{dcPut(fb,G.box,'#1d1f24',x+lx*c,.23,z-lx*s,.06,.46,.06);dcPut(fb,G.box,'#1d1f24',x+lx*c-.25*s,.4,z-lx*s-.25*c,.06,.8,.06);});};
  bench(9,9.1,Math.PI);bench(-2,9.1,Math.PI);bench(10.5,-6.4,0);bench(18.3,1.8,-Math.PI/2);W.bench=[10.5,-6.4+.1];
  [[-10.4,-.6],[19.5,-6.5],[19.5,9.6],[-31.8,2.2]].forEach(q=>{dcPut(fb,G.cyl,'#262a30',q[0],2,q[1],.06,4,.06);dcPut(fb,dcTp(.6,1,10),'#262a30',q[0],4.1,q[1],.25,.25,.25);dcPut(fb,G.sph,'#fff6d8',q[0],3.95,q[1],.13,.1,.13);});
  dcMesh(fb,null,S);flGrove(S,fb.fl||[],{q:1});
  /* ---------------- the playground ---------------- */
  nwoBuildPlay(W);
  /* ---------------- the diner ---------------- */
  nwoBuildDiner(W);
  /* lights: a sunny afternoon */
  W.hemi=new THREE.HemisphereLight(C('#eaf4ff'),C('#6f7a55'),.8);S.add(W.hemi);W.amb=new THREE.AmbientLight(0xffffff,.22);S.add(W.amb);
  W.sun=new THREE.DirectionalLight(C('#fff0d6'),1.55);W.sun.position.set(40,60,45);S.add(W.sun);W.fill=new THREE.DirectionalLight(C('#dfe8ff'),.3);W.fill.position.set(-30,20,-40);S.add(W.fill);
  nwoBuildCast(W);
  /* sparkles and soft shadows */
  {const n=18,g=new THREE.BufferGeometry(),a=new Float32Array(n*3),b=new Float32Array(n*3);for(let i=0;i<n;i++){const u=Math.random()*6.28,v=Math.random()*3.14;b[i*3]=Math.cos(u)*Math.sin(v)*.35;b[i*3+1]=Math.cos(v)*.35;b[i*3+2]=Math.sin(u)*Math.sin(v)*.35;}
    g.setAttribute('position',new THREE.BufferAttribute(a,3));W.spkB=b;W.spkM=new THREE.PointsMaterial({map:nwoStarTex(),size:.16,transparent:true,depthWrite:false,opacity:0});W.spk=new THREE.Points(g,W.spkM);W.spk.renderOrder=6;W.spk.frustumCulled=false;W.spk.visible=false;S.add(W.spk);}
}

/* the airplane play structure, the swings, the seesaw and the sandbox */
function nwoBuildPlay(W){const G=DCG,S=W.scene,b=[],P=NWG.pad,D=NWG.deck,T=NWG.tow,NAVY='#1b2240',BLUE='#2747c4',GREY='#8d949d',WH='#eceae4';
  /* the turf pad and its white curb */
  {const tm=nStd({map:nwoTurfTex(),roughness:1});const pad=new THREE.Mesh(nMergeUV([[new THREE.BoxGeometry(1,1,1),[(P.x0+P.x1)/2,-.01,(P.z0+P.z1)/2],[0,0,0],[P.x1-P.x0,.18,P.z1-P.z0]]]),tm);S.add(pad);
    const cw=.22;[[P.x0-cw/2,(P.z0+P.z1)/2,cw,P.z1-P.z0+cw*2],[P.x1+cw/2,(P.z0+P.z1)/2,cw,P.z1-P.z0+cw*2],[(P.x0+P.x1)/2,P.z0-cw/2,P.x1-P.x0,cw],[(P.x0+P.x1)/2,P.z1+cw/2,P.x1-P.x0,cw]].forEach(q=>dcPut(b,G.box,'#e4e2dc',q[0],.02,q[1],q[2],.18,q[3]));}
  const post=(x,z,h,col)=>dcPut(b,G.box,col||NAVY,x,h/2,z,.11,h,.11);
  /* fuselage deck x -4.45..0 , bridge 0..2, tower 2.2..4.4 */
  dcPut(b,G.box,'#5d6570',-2.2,D-.05,0,4.5,.1,1.6);dcPut(b,G.box,'#5d6570',1.0,D-.05,0,2.0,.1,1.2);dcPut(b,G.box,'#5d6570',2.05,(D+T)/2-.05,0,.3,.1,1.3);dcPut(b,G.box,'#5d6570',3.3,T-.05,0,2.3,.1,2.3);
  for(let i=0;i<6;i++){dcPut(b,G.box,'#4b525c',-4.3+i*.8,D-.02,0,.04,.02,1.5);}
  [-4.4,-3.45,-2.6,-1.4,-.55,0].forEach(x=>{post(x,.8,D+1.45);post(x,-.8,D+1.45);});
  [[2.2,1.15],[4.4,1.15],[2.2,-1.15],[4.4,-1.15]].forEach(q=>post(q[0],q[1],3.6));[[0,.62],[2.0,.62],[0,-.62],[2.0,-.62]].forEach(q=>post(q[0],q[1],D+1.0,'#1b2240'));
  /* fuselage panels (textured, with a real porthole hole) */
  {const pm=nStd({map:nwoPanelTex(),alphaTest:.5,side:THREE.DoubleSide,roughness:.45,metalness:.05}),pp=[],geo=new THREE.PlaneGeometry(1,1);const pan=(x0,x1,z,h)=>{const w=x1-x0-.08;pp.push([geo,[(x0+x1)/2,D+.12+h/2,z],[0,0,0],[w,h,1]]);};
    [[-4.4,-3.45],[-3.45,-2.6],[-1.4,-.55]].forEach(q=>pan(q[0],q[1],.8,1.4));[[-4.4,-3.45],[-3.45,-2.6],[-2.6,-1.4]].forEach(q=>pan(q[0],q[1],-.8,1.4));
    W.panelM=new THREE.Mesh(nMergeUV(pp),pm);S.add(W.panelM);
    /* the tall tail fin panel (-.55..0 back side) and the nose cone (a rounded panel across the front end) */
    dcPut(b,G.box,'#e3e5e8',-.85,D+1.2,-.8,.6,2.3,.05);dcPut(b,G.cyl,'#e3e5e8',-.85,D+2.35,-.8,.3,.05,.3,Math.PI/2,0,0);
    dcPut(b,G.box,'#e3e5e8',-4.45,D+1.25,0,.05,.6,1.5);dcPut(b,G.cyl,'#e3e5e8',-4.45,D+1.55,0,.75,.05,.75,0,0,Math.PI/2);for(let i=0;i<3;i++)dcPut(b,G.box,'#1b1d22',-4.48,D+.92+i*.14,0,.02,.06,1.4);}
  /* the climbing ramp: blue side rails, a white top (textured) with tan rock holds */
  {const R=NWG.ramp,len=Math.hypot(R.zb-R.zt,D-.08),ang=Math.atan2(D-.08,R.zb-R.zt),cz=(R.zb+R.zt)/2,cy=(D+.08)/2-.05,cx=(R.x0+R.x1)/2;
    const rm=new THREE.Mesh(nMergeUV([[new THREE.PlaneGeometry(1,1),[cx,cy+.045*Math.cos(ang),cz+.045*Math.sin(ang)],[-Math.PI/2+ang,0,0],[R.x1-R.x0-.04,len,1]]]),nStd({map:nwoRampTex(),roughness:.6}));S.add(rm);
    dcPut(b,G.box,'#cfd0cc',cx,cy-.1*Math.cos(ang),cz-.1*Math.sin(ang),R.x1-R.x0-.06,.08,len,ang,0,0);[R.x0,R.x1].forEach(x=>dcPut(b,G.box,BLUE,x,cy+.02,cz,.09,.16,len+.1,ang,0,0));
    [[R.x0+.15,R.zb-.05],[R.x1-.15,R.zb-.05],[R.x0+.15,(R.zb+R.zt)/2],[R.x1-.15,(R.zb+R.zt)/2]].forEach(q=>{const y=nwoStruct(cx,q[1]-.01)-.12;if(y>.05)dcPut(b,G.cyl,BLUE,q[0],y/2,q[1],.04,y,.04);});
    W.holds=[];const hr=nRng(31);for(let i=0;i<7;i++)for(let j=0;j<2;j++){const z=R.zb-.35-i*.42,x=cx+(j?.24:-.24)+(hr()-.5)*.12,y=nwoStruct(cx,z)+.07;W.holds.push([x,y,z]);dcPut(b,G.sph,['#c9a77a','#d4b48a','#bf9b6e'][(i+j)%3],x,y,z,.09,.05,.075,ang,hr()*3,0);}}
  /* bridge railings (blue bars) with a gap for the spiral; the steering wheel and its gauge on the front rail */
  [.6,-.6].forEach(z=>{dcPut(b,G.box,BLUE,1.0,D+.9,z,2.0,.05,.05);dcPut(b,G.box,BLUE,1.0,D+.08,z,2.0,.05,.05);for(let x=.15;x<2;x+=.12){if(z>0&&x>1.15&&x<1.65)continue;dcPut(b,G.box,BLUE,x,D+.5,z,.025,.8,.025);}});
  W.wheel=new THREE.Group();W.wheel.position.set(.5,D+.62,.66);{const q=[];dcPut(q,G.tor,'#1b2240',0,0,0,.2,.2,.9);dcPut(q,G.box,'#1b2240',0,0,0,.36,.03,.03);dcPut(q,G.box,'#1b2240',0,0,0,.03,.36,.03);dcPut(q,G.cyl,'#c7ccd3',0,0,-.02,.06,.06,.06,Math.PI/2,0,0);dcMesh(q,null,W.wheel);}S.add(W.wheel);
  dcPut(b,G.cyl,'#e9ebee',1.1,D+.55,.66,.2,.04,.2,Math.PI/2,0,0);dcPut(b,G.cyl,'#2a2f3a',1.1,D+.55,.69,.16,.02,.16,Math.PI/2,0,0);dcPut(b,G.box,'#e33',1.1,D+.6,.71,.012,.12,.012,0,0,.5);
  /* the tower: railings, the hip roof (printed with airplanes), the cupola and antenna */
  dcPut(b,G.box,BLUE,3.3,T+.9,-1.15,2.2,.05,.05);for(let x=2.3;x<4.35;x+=.12)dcPut(b,G.box,BLUE,x,T+.47,-1.15,.025,.86,.025);
  [[4.4,.75],[4.4,-.75]].forEach(q=>{dcPut(b,G.box,BLUE,q[0],T+.9,q[1],.05,.05,.8);for(let z=q[1]-.35;z<=q[1]+.36;z+=.12)dcPut(b,G.box,BLUE,q[0],T+.47,z,.025,.86,.025);});
  [[2.55,.7],[4.25,.3]].forEach(q=>{dcPut(b,G.box,BLUE,q[0],T+.9,1.15,q[1],.05,.05);for(let x=q[0]-q[1]/2+.05;x<q[0]+q[1]/2;x+=.12)dcPut(b,G.box,BLUE,x,T+.47,1.15,.025,.86,.025);});
  dcPut(b,G.box,'#e3e5e8',2.2,T+.75,-.9,.05,1.5,.45);
  {const rm=nStd({map:nwoRoofTex(),roughness:.5,metalness:.1,side:THREE.DoubleSide});const g=new THREE.ConeGeometry(2.05,1.1,4,1,true);g.rotateY(Math.PI/4);const m=new THREE.Mesh(g,rm);m.position.set(3.3,3.6+.55,0);S.add(m);
    dcPut(b,G.box,NAVY,3.3,3.55,0,2.95,.1,2.95);dcPut(b,G.box,'#e9ebee',3.3,4.55,0,.8,.5,.8);dcPut(b,G.box,'#26323e',3.3,4.6,0,.82,.24,.82);dcPut(b,dcTp(.01,1,4),NAVY,3.3,5.0,0,.75,.4,.75,0,Math.PI/4,0);dcPut(b,G.cyl,'#dfe3e8',3.3,5.6,0,.025,.9,.025);dcPut(b,G.sph,'#e33',3.3,6.05,0,.04,.04,.04);}
  /* the blue arch climber on the back of the tower */
  [2.6,4.0].forEach(x=>{for(let i=0;i<=8;i++){const u=i/8,y=T*(1-u)+0,z=-1.15-.8*Math.sin(u*Math.PI*.5)-.0;if(i<8){const u2=(i+1)/8;nBar(b,BLUE,[x,T*(1-u),-1.15-1.0*Math.sin(u*Math.PI/2)],[x,T*(1-u2),-1.15-1.0*Math.sin(u2*Math.PI/2)],.035);}}});
  for(let i=1;i<8;i++){const u=i/8;nBar(b,BLUE,[2.6,T*(1-u),-1.15-Math.sin(u*Math.PI/2)],[4.0,T*(1-u),-1.15-Math.sin(u*Math.PI/2)],.025);}
  /* grey steel stairs down the front of the tower with blue handrails */
  {const St=NWG.stair,n=St.n,run=(St.z1-St.z0)/n;for(let k=0;k<=n;k++){const y=k<n?T-(k+1)*(T-.08)/(n+1):.08,z=St.z0+k*run+run/2;if(k===n)continue;dcPut(b,G.box,'#9aa1aa',(St.x0+St.x1)/2,y-.03,z,St.x1-St.x0,.06,run+.02);dcPut(b,G.box,'#7d848d',(St.x0+St.x1)/2,y-.15,z-run/2+.02,St.x1-St.x0,.24,.04);}
    [St.x0,St.x1].forEach(x=>{dcPut(b,G.box,'#7d848d',x,T/2-.05,(St.z0+St.z1)/2,.05,.22,Math.hypot(St.z1-St.z0,T)+.1,Math.atan2(T,St.z1-St.z0),0,0);nBar(b,BLUE,[x,T+.85,St.z0],[x,.95,St.z1],.03);[St.z0+.3,St.z1-.1].forEach(z=>{const y=nwoStruct((St.x0+St.x1)/2,z);dcPut(b,G.cyl,BLUE,x,y+.45,z,.03,.9,.03);});});}
  /* the spiral disc climber: a pole with round discs going round and up */
  {const sp=NWG.spiral;dcPut(b,G.cyl,NAVY,sp[0],1.0,sp[1],.06,2.0,.06);W.discs=[];for(let i=0;i<5;i++){const a=1.57+i*1.15,y=.28+i*.22,x=sp[0]+Math.cos(a)*.34,z=sp[1]+Math.sin(a)*.34;W.discs.push([x,y+.025,z]);dcPut(b,G.cyl,i%2?'#9aa1aa':BLUE,x,y,z,.2,.05,.2);nBar(b,'#9aa1aa',[sp[0],y-.02,sp[1]],[x,y-.02,z],.025);}}
  /* the wavy blue slide off the tower (+x) and the short slide off the nose */
  {const N=40,M=9,pos=[],nor=[],idx=[],cs=[];for(let i=0;i<=N;i++){const u=i/N,x=4.4+u*4.4,y=nwoSlideY(u);for(let j=0;j<=M;j++){const a=Math.PI*(j/M),cz=-Math.cos(a)*.36,cy=-Math.sin(a)*.16+(j===0||j===M?.16:0);pos.push(x,y+cy+.16,cz);cs.push(0,Math.sin(a),-Math.cos(a));}}
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,c=a+M+1;idx.push(a,c,a+1,a+1,c,c+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const sm=new THREE.Mesh(g,nStd({color:C('#2a4fd6'),roughness:.35,metalness:.05,side:THREE.DoubleSide}));S.add(sm);
    for(let i=0;i<=N;i+=4){const u=i/N;if(nwoSlideY(u)>.5)dcPut(b,G.cyl,'#9aa1aa',4.4+u*4.4,nwoSlideY(u)/2-.05,0,.035,nwoSlideY(u)-.1,.035);}
    dcPut(b,G.box,'#2a4fd6',4.5,T+.45,-.36,.3,.9,.04);dcPut(b,G.box,'#2a4fd6',4.5,T+.45,.36,.3,.9,.04);dcPut(b,G.box,BLUE,4.42,T+.85,0,.05,.05,.8);
    const len=Math.hypot(2.2,D-.3),ang=Math.atan2(D-.3,2.2);dcPut(b,G.box,'#2a4fd6',-5.55,(D+.3)/2,0,len,.05,.6,0,0,-ang);[-.3,.3].forEach(z=>dcPut(b,G.box,'#2a4fd6',-5.55,(D+.3)/2+.12,z,len,.2,.04,0,0,-ang));dcPut(b,G.box,'#2a4fd6',-6.9,.32,0,.6,.05,.6);dcPut(b,G.cyl,'#9aa1aa',-6.4,.3,0,.03,.6,.03);}
  /* swings: an A-frame, two seats on chains (seats move: drawn separately) */
  {const s=NWG.swing,h=2.35;[-1.75,1.75].forEach(dx=>{nBar(b,'#2747c4',[s[0]+dx,0,s[1]-1.1],[s[0]+dx,h,s[1]],.06);nBar(b,'#2747c4',[s[0]+dx,0,s[1]+1.1],[s[0]+dx,h,s[1]],.06);});dcPut(b,G.cyl,'#1b2240',s[0],h,s[1],.07,3.6,.07,0,0,Math.PI/2);
    W.swings=[];[-.7,.7].forEach(dx=>{const g=new THREE.Group();g.position.set(s[0]+dx,h,s[1]);const q=[];[-.22,.22].forEach(cx=>dcPut(q,G.cyl,'#a7adb5',cx,-.95,0,.012,1.9,.012));dcPut(q,G.box,'#1b1d22',0,-1.9,0,.5,.04,.2);dcPut(q,G.box,'#1b1d22',0,-1.88,0,.52,.03,.22);dcMesh(q,null,g);g.traverse(o=>o.frustumCulled=false);S.add(g);W.swings.push(g);});}
  /* seesaw: base and pivot, the plank tips (drawn separately) */
  {const s=NWG.seesaw;dcPut(b,G.box,'#ffcc33',s[0],.27,s[1],.3,.5,.6);dcPut(b,G.cyl,'#1b2240',s[0],.55,s[1],.06,.7,.06,Math.PI/2,0,0);
    const g=new THREE.Group();g.position.set(s[0],.55,s[1]);const q=[];dcPut(q,G.box,'#2747c4',0,.06,0,3.4,.08,.3);[-1,1].forEach(e=>{dcPut(q,G.box,'#ffcc33',e*1.45,.13,0,.42,.06,.32);dcPut(q,G.cyl,'#1b2240',e*1.12,.32,0,.025,.4,.025);dcPut(q,G.cyl,'#ff5a3a',e*1.12,.52,0,.035,.4,.035,Math.PI/2,0,0);dcPut(q,G.cyl,'#222',e*1.62,0,0,.1,.12,.1);});
    dcMesh(q,null,g);g.traverse(o=>o.frustumCulled=false);S.add(g);W.seesaw=g;}
  /* sandbox: wooden frame, sand (above the turf by 12 cm), the castle grows in three stages, a bucket and a spade */
  {const s=NWG.sand,w=2.6;[[0,-w/2,w+.2,.16],[0,w/2,w+.2,.16],[-w/2,0,.16,w],[w/2,0,.16,w]].forEach(q=>dcPut(b,G.box,'#a4754a',s[0]+q[0],.17,s[1]+q[1],q[2],.34,q[3]));
    dcPut(b,G.box,'#e8cf8e',s[0],.1,s[1],w-.1,.2,w-.1);const r=nRng(44);for(let i=0;i<16;i++)dcPut(b,G.sphL,'#dcc180',s[0]+(r()-.5)*2.1,.2,s[1]+(r()-.5)*2.1,.25,.04,.2);
    W.castle=[];const cx=s[0]+.15,cz=s[1]-.45;const st=[[[G.sphL,'#d9bd7c',0,.2,0,.42,.14,.36]],[[dcTp(.8,1,12),'#d7bb78',-.18,.35,0,.14,.22,.14],[dcTp(.8,1,12),'#d7bb78',.18,.35,0,.14,.22,.14],[G.box,'#d3b674',0,.33,.08,.36,.12,.12]],
      [[dcTp(.85,1,12),'#d2b572',0,.52,-.04,.12,.3,.12],[G.cone,'#d2b572',0,.73,-.04,.13,.14,.13],[G.cyl,'#7a5a3a',0,.86,-.04,.008,.16,.008],[G.box,'#e33',.05,.9,-.04,.08,.05,.005]]];
    st.forEach(L=>{const q=[];L.forEach(p=>dcPut(q,p[0],p[1],p[2],p[3],p[4],p[5],p[6],p[7]));const m=dcMesh(q,null,S);m.position.set(cx,0,cz);m.visible=false;W.castle.push(m);});
    const bk=[];dcPut(bk,dcTp(1.25,1,14),'#ff5a3a',0,.1,0,.11,.2,.11);dcPut(bk,G.tor,'#ffd23f',0,.2,0,.11,.11,.4,Math.PI/2,0,0);W.bucket=dcMesh(bk,null,S);W.bucket.position.set(s[0]-.55,.2,s[1]-.5);
    const sp=[];dcPut(sp,G.cyl,'#ffd23f',0,-.09,0,.012,.16,.012);dcPut(sp,G.box,'#2f9ae0',0,-.2,.01,.07,.08,.012);W.spade=dcMesh(sp,null,S);W.spade.position.set(s[0]+.6,.24,s[1]+.2);W.spade.rotation.z=1.5;}
  dcMesh(b,null,S);}
/* the wavy slide's height along its length (u 0..1) */
function nwoSlideY(u){return NWG.tow-1.18*(u+.07*Math.sin(u*Math.PI*4)*(1-u))+(u>.86?.04*(u-.86)/.14:0);}

/* the Windsock Diner: walls with a big window onto the airfield, booths, counter, stools, register, kitchen pass */
function nwoBuildDiner(W){const G=DCG,S=W.scene,b=[],D=NWG.diner,fy=D.fy,H=3.4,x0=D.x0,x1=D.x1,z0=D.z0,z1=D.z1,MET='#c9ced4',RED='#c62f2f',CRM='#f3ead6',dz0=-3.2,dz1=-1.4;
  /* floor (checkers) */{const fm=nStd({map:nwoChkTex(),roughness:.35});const f=new THREE.Mesh(nMergeUV([[new THREE.BoxGeometry(1,1,1),[(x0+x1)/2,fy/2-.06,(z0+z1)/2],[0,0,0],[x1-x0,fy+.12,z1-z0]]]),fm);S.add(f);W.dFloor=f;}
  const wall=(cx,cy,cz,sx,sy,sz,col)=>dcPut(b,G.box,col||MET,cx,cy,cz,sx,sy,sz);
  /* window wall (z0): low red wall, big panes between posts, top band */
  wall((x0+x1)/2,fy+.45,z0,x1-x0,.9,.2,RED);wall((x0+x1)/2,fy+2.8,z0,x1-x0,1.2,.2);for(let x=x0;x<=x1+.01;x+=2)wall(x,fy+1.65,z0,.14,1.5,.22,'#8e959c');
  /* back wall with the kitchen pass (opening x -27..-23.5, y 1.2..2.2) */wall((x0+x1)/2,fy+.6,z1,x1-x0,1.2,.2,CRM);wall((x0+x1)/2,fy+2.8,z1,x1-x0,1.2,.2,CRM);wall((x0-27)/2,fy+1.7,z1,-27-x0,1.0,.2,CRM);wall((-23.5+x1)/2,fy+1.7,z1,x1+23.5,1.0,.2,CRM);
  /* west wall */wall(x0,fy+H/2,(z0+z1)/2,.2,H,z1-z0,CRM);
  /* east wall with the door opening */wall(x1,fy+H/2,(z0+dz0)/2,.2,H,dz0-z0,MET);wall(x1,fy+H/2,(z1+dz1)/2,.2,H,z1-dz1,MET);wall(x1,fy+2.75,(dz0+dz1)/2,.2,1.3,dz1-dz0,MET);
  /* a red stripe all round the outside (thick enough to stand well clear of the wall) */
  wall(x1,fy+.5,(z0+dz0)/2,.4,.18,dz0-z0,RED);wall(x1,fy+.5,(z1+dz1)/2,.4,.18,z1-dz1,RED);wall(x0,fy+.5,(z0+z1)/2,.4,.18,z1-z0,RED);
  /* the open door (glass in a red frame) swung back against the outside wall */wall(x1+.7,fy+1.05,dz1+.06,1.3,2.1,.06,RED);
  /* roof and ceiling */wall((x0+x1)/2,fy+H+.1,(z0+z1)/2,x1-x0+.5,.2,z1-z0+.5,'#e9e4d8');wall((x0+x1)/2,fy+H+.32,(z0+z1)/2,x1-x0+.7,.2,z1-z0+.7,RED);
  /* the neon signs: one on the roof (on two posts), one beside the door */
  {const sm=new THREE.MeshBasicMaterial({map:nwoSignTex([['WINDSOCK DINER',60]],'#1b1b1f','#ff4a6a',1024,160),toneMapped:false});const sg=new THREE.Mesh(new THREE.PlaneGeometry(6,.95),sm);sg.position.set((x0+x1)/2+2,fy+H+1.1,z1);S.add(sg);const sb=sg.clone();sb.rotation.y=Math.PI;sb.position.z=z1-.04;S.add(sb);
    [-2.6,2.6].forEach(dx=>wall((x0+x1)/2+2+dx,fy+H+.5,z1-.12,.08,.7,.08,'#333'));
    const s2=new THREE.Mesh(new THREE.PlaneGeometry(4.2,.66),sm);s2.rotation.y=Math.PI/2;s2.position.set(x1+.22,fy+H-.45,-5.6);S.add(s2);}
  /* glass: transparent panes (never write depth) */
  {const gm=new THREE.MeshStandardMaterial({color:C('#bfe3ff'),transparent:true,opacity:.14,roughness:.05,metalness:.2,depthWrite:false,side:THREE.DoubleSide});const g=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,1.5),gm);g.position.set((x0+x1)/2,fy+1.65,z0);g.renderOrder=5;S.add(g);
    const d=new THREE.Mesh(new THREE.PlaneGeometry(1.1,1.7),gm);d.position.set(x1+.7,fy+1.15,dz1+.06);d.renderOrder=5;S.add(d);}
  /* booths along the window: red benches with backs, tables with a chrome edge */
  const bt=NWG.booth;[-28,bt.tx,-20.5].forEach(tx=>{const tz=bt.tz;dcPut(b,G.box,'#eae3d2',tx,fy+.74,tz,1.0,.05,1.35);dcPut(b,G.box,MET,tx,fy+.71,tz,1.04,.03,1.39);dcPut(b,G.cyl,MET,tx,fy+.37,tz,.06,.72,.06);dcPut(b,G.cyl,MET,tx,fy+.02,tz,.3,.04,.3);
    [-1,1].forEach(s=>{const x=tx+s*1.0;dcPut(b,G.box,RED,x,fy+.41,tz,.58,.16,1.5);dcPut(b,G.box,'#8a1f1f',x,fy+.17,tz,.5,.34,1.45);dcPut(b,G.box,RED,x+s*.36,fy+.85,tz,.14,.9,1.5);dcPut(b,G.box,MET,x+s*.36,fy+1.31,tz,.16,.04,1.52);});
    dcPut(b,G.cyl,'#f2f2f2',tx+.38,fy+.84,tz-.58,.04,.14,.04);dcPut(b,G.cyl,'#c7a24a',tx+.38,fy+.83,tz-.45,.035,.12,.035);});
  /* a booster seat for the child, and the grown-up's coffee */dcPut(b,G.box,'#3a6fd0',bt.tx-1.0,fy+.55,bt.tz,.38,.12,.42);dcPut(b,G.cyl,'#f4f4f4',bt.tx+.3,fy+.805,bt.tz-.1,.045,.08,.045);dcPut(b,G.cyl,'#3a2210',bt.tx+.3,fy+.83,bt.tz-.1,.038,.04,.038);
  /* the counter, stools, pie case, coffee, register, menu board, kitchen pass with a stainless shelf */
  dcPut(b,G.box,'#d9d2c2',-26,fy+1.02,-.6,7,.06,.75);dcPut(b,G.box,MET,-26,fy+.99,-.6,7.04,.04,.79);dcPut(b,G.box,RED,-26,fy+.5,-.85,7,.96,.25);for(let x=-29.3;x<-22.6;x+=.5)dcPut(b,G.box,MET,x,fy+.5,-.98,.03,.96,.03);
  W.stools=[];for(let x=-28.9;x<-22.5;x+=1.2){dcPut(b,G.cyl,MET,x,fy+.36,-1.55,.04,.72,.04);dcPut(b,G.cyl,MET,x,fy+.02,-1.55,.2,.04,.2);dcPut(b,G.cyl,RED,x,fy+.76,-1.55,.2,.09,.2);W.stools.push(x);}
  dcPut(b,G.box,'#d9d2c2',-21.2,fy+1.02,-.6,1.6,.06,.75);dcPut(b,G.box,'#6b4a35',-21.2,fy+.5,-.6,1.6,.96,.7);
  dcPut(b,G.box,'#30343a',-21.6,fy+1.17,-.62,.38,.22,.3);dcPut(b,G.box,'#30343a',-21.6,fy+1.32,-.72,.36,.12,.06,-.4,0,0);dcPut(b,G.box,'#9fd48a',-21.6,fy+1.34,-.69,.26,.06,.01,-.4,0,0);dcPut(b,G.sph,'#d8b84a',-21.05,fy+1.09,-.62,.06,.03,.06);
  dcPut(b,dcTp(.6,1,14),'#e8f2f6',-24.5,fy+1.2,-.5,.32,.32,.32);for(let i=0;i<3;i++)dcPut(b,G.cyl,['#c84a2a','#e8b84a','#7a3a8a'][i],-24.6+i*.1,fy+1.1,-.5,.12,.03,.12);
  dcPut(b,G.box,'#2b2d31',-28.2,fy+1.25,-.4,.4,.4,.3);dcPut(b,G.cyl,'#3a2210',-28.2,fy+1.12,-.25,.08,.16,.08);
  /* the kitchen behind the pass: an alcove, a shelf, a stove */
  dcPut(b,G.box,MET,-25.25,fy+1.24,z1,3.5,.04,.5);dcPut(b,G.box,'#ece9e2',-25.25,fy+1.4,z1+1.4,3.8,2.8,.1);dcPut(b,G.box,'#ece9e2',-27.1,fy+1.4,z1+.75,.1,2.8,1.4);dcPut(b,G.box,'#ece9e2',-23.4,fy+1.4,z1+.75,.1,2.8,1.4);dcPut(b,G.box,'#ece9e2',-25.25,fy+2.6,z1+.75,3.8,.1,1.4);
  dcPut(b,G.box,'#9aa1aa',-25.25,fy+.45,z1+1.12,3.4,.9,.4);dcPut(b,G.box,'#2b2d31',-25.25,fy+.92,z1+1.12,3.4,.04,.4);for(let i=0;i<3;i++)dcPut(b,G.cyl,'#cfd3d8',-26.4+i*1.1,fy+1.0,z1+1.1,.14,.1,.14);
  dcPut(b,G.box,'#8a6a4a',-25.25,fy+.08,z1+.75,3.6,.16,1.3);
  {const mm=nStd({map:nwoMenuTex(),roughness:.7});const m=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.05),mm);m.position.set(-25.25,fy+2.75,z1-.21);m.rotation.y=Math.PI;S.add(m);W.menuB=m;
    [-2.0,2.0].forEach(dx=>dcPut(b,G.box,'#5a3a22',-25.25+dx,fy+2.75,z1-.15,.05,.9,.1));}
  /* ceiling lights (glowing discs), a jukebox, pictures of planes */
  for(let x=x0+2;x<x1;x+=3)dcPut(b,G.cyl,'#fff6d8',x,fy+H-.16,-4,.32,.06,.32);
  dcPut(b,G.box,'#c62f2f',-30.45,fy+.75,-3.2,.6,1.5,.9);dcPut(b,G.cyl,'#ffd23f',-30.45,fy+1.5,-3.2,.45,.4,.45,0,0,Math.PI/2);dcPut(b,G.box,'#ffb84a',-30.18,fy+1.0,-3.2,.26,.5,.6);
  [[-30.84,-6],[-30.84,-4.6]].forEach(q=>dcPut(b,G.box,'#7fb4e4',q[0],fy+2.1,q[1],.12,.62,.8));
  W.diner=dcMesh(b,null,S);
  /* plates, food, cups: built per order (nwoFood) */
  W.food=new THREE.Group();S.add(W.food);
  /* the light inside: warm, from the ceiling (on only when we are inside) */W.dlight=new THREE.PointLight(C('#ffe8c8'),0,14,1.6);W.dlight.position.set(-25,fy+3,-4);S.add(W.dlight);}

/* ---------- the people ---------- */
function nwoBuildCast(W){const S=W.scene,cast=new THREE.Group();S.add(cast);W.cast=cast;const add=(o)=>{const F=dcFig(o);cast.add(F.g);dcRest(F.cur);dcCalib(F);dcRest(F.cur);F.mv='idle';F.mb=0;F.mt=-9;F.gy=0;F.gs=0;F.on='g';F.seat=null;F.hr=[{T:new THREE.Vector3(),w:0,wt:0,k:0},{T:new THREE.Vector3(),w:0,wt:0,k:0}];F.ft=[null,null];F.tilt=0;F.roll=0;F.post=null;F.pre=null;F.ovr=null;F.wkF=0;F.A1=o.A*.5;F.A2=o.A*.46;F.L1=(F.L-F.fh)/2;F.g.traverse(m=>m.frustumCulled=false);return F;};
  W.K=add(Object.assign({},DCGIRL,{shoe:'#ff8a1f',sole:'#ffffff'}));   /* our girl */
  W.A=add({L:.92,T:.54,R:.15,A:.6,W:.2,lr:.064,ar:.045,fh:.06,fl:.21,skin:'#e0ac85',top:'#5a6f8f',sleeve:'long',leg:'#2f3a4f',shoe:'#6a4a35',sole:'#2a2018',hair:'#3a2618',beard:'#3a2618'});   /* Dad */
  W.M=add(DCMOM);   /* Mom (nwoMom) */
  W.O1=add({kid:1,L:.5,T:.36,R:.165,A:.36,W:.16,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#c68a5f',top:'#ff9fd0',sleeve:'tee',leg:'#3a3a5a',shoe:'#e9ecef',sole:'#c9ced6',hair:'#1a1a1e',hs:'puff',b:'flare',bot:'#ff7ab8'});
  W.O2=add({kid:1,L:.48,T:.35,R:.165,A:.35,W:.16,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#f6d7bd',top:'#ffd23f',sleeve:'tee',leg:'#2f4f3a',shoe:'#2f6fe0',sole:'#ffffff',hair:'#c9a24a',hs:'tuft'});
  W.Sv=add({L:.88,T:.52,R:.15,A:.58,W:.19,lr:.058,ar:.042,fh:.06,fl:.2,skin:'#f2cfb3',top:'#e94b5a',neckline:1,sleeve:'tee',leg:'#2a2a33',shoe:'#1b1b1f',sole:'#111',hair:'#7a4a26',hs:'bun',b:'flare',bot:'#f6f2ea'});
  W.Ck=add({L:.9,T:.54,R:.15,A:.6,W:.2,lr:.064,ar:.045,fh:.06,fl:.21,skin:'#b9825a',top:'#f6f6f2',sleeve:'long',leg:'#3a3a40',shoe:'#222',sole:'#111',hair:'#f6f6f2',hs:'puff'});
  W.P1=add({L:.9,T:.53,R:.15,A:.6,W:.2,lr:.064,ar:.045,fh:.06,fl:.21,skin:'#d9a27c',top:'#3f7f4f',sleeve:'long',leg:'#3a4a6a',shoe:'#5a3a25',sole:'#222',hair:'#9a9a9a'});
  /* things people hold: the spade, a little menu card for the server, the plates on a tray, a napkin */
  {const q=[];dcPut(q,G_().box,'#ffffff',0,-.02,.06,.32,.012,.4);W.tray=dcMesh(q,null,W.Sv.el[0]);W.tray.position.set(0,-W.Sv.A2-.04,.05);W.tray.visible=false;}
  {const q=[];dcPut(q,G_().box,'#f8f8f8',0,0,0,.14,.02,.14);W.napk=dcMesh(q,null,W.K.el[1]);W.napk.position.set(0,-W.K.A2-.03,.03);W.napk.visible=false;}
  W.all=[W.K,W.A,W.M,W.O1,W.O2,W.Sv,W.Ck,W.P1];NWO.F=W;
  const bt=nwoBlobTex();W.all.forEach(F=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    m.rotation.x=-Math.PI/2;m.renderOrder=2;m.frustumCulled=false;W.scene.add(m);F.blob=m;});}
function G_(){return DCG;}

/* ---------- poses ---------- */
const NWPOSE={
  idle(o,b,F){DCPOSE.idle(o,b,F);},look(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=-.35;},wave(o,b,F){DCPOSE.hello(o,b,F);},yay(o,b,F){DCPOSE.yay(o,b,F);},clap(o,b,F){DCPOSE.clap(o,b,F);},
  point(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,1.5,.2,.1,0);o[DCHY]=.2;},
  watch(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,.55,-.2,1.9,0);dcArm(o,1,.55,-.2,1.9,0);o[DCHX]=-.1;},
  sit(o,b,F){dcRest(o);dcLeg(o,0,1.5,.08,1.5,0);dcLeg(o,1,1.5,.08,1.5,0);dcArms2(o,.45,.15,.9,0);o[DCTX]=-.05;},
  sitHi(o,b,F){NWPOSE.sit(o,b,F);dcLeg(o,0,1.4,.08,1.0+.15*Math.sin(b*2),0);dcLeg(o,1,1.4,.08,1.0-.15*Math.sin(b*2),0);},
  sitFlat(o,b,F){dcRest(o);dcLeg(o,0,1.45,.12,.15,.2);dcLeg(o,1,1.45,.12,.15,.2);dcArms2(o,.4,.2,.5,0);o[DCTX]=.08;},
  dig(o,b,F){NWPOSE.sitFlat(o,b,F);const s=Math.sin(b*5);dcArm(o,0,.75+.3*s,.6,.5,0,.2*s);dcArm(o,1,.7-.2*s,.4,.6,0);o[DCTX]=.42;o[DCHX]=.35;},
  pat(o,b,F){NWPOSE.sitFlat(o,b,F);const s=Math.abs(Math.sin(b*4));dcArms2(o,.9+.25*s,.45,.4,0);o[DCTX]=.45;o[DCHX]=.35;},
  slide(o,b,F){NWPOSE.sitFlat(o,b,F);dcArms2(o,2.5,.4,.25,0);o[DCTX]=-.15;o[DCHX]=-.1;},
  lean(o,b,F){DCPOSE.idle(o,b,F);o[DCTX]=.5;o[DCHX]=-.45;},
  squat(o,b,F){dcRest(o);dcLeg(o,0,1.35,.25,2.3,-.9);dcLeg(o,1,1.35,.25,2.3,-.9);o[DCTX]=.45;o[DCHX]=-.2;dcArms2(o,.6,.4,.9,0);},
  push(o,b,F){DCPOSE.idle(o,b,F);const k=F.pk||0;dcArms2(o,1.35,.15,.9-.8*k,0);o[DCTX]=.12+.12*k;dcLeg(o,1,-.15-.15*k,0,.1,0);dcLeg(o,0,.25,0,.15,0);},
  steer(o,b,F){DCPOSE.idle(o,b,F);dcArms2(o,1.2,.3,.7,0);o[DCHX]=-.05;},
  swing(o,b,F){NWPOSE.sit(o,b,F);const k=F.swk||0;dcLeg(o,0,1.4-.5*k,.08,1.4-1.1*k,0);dcLeg(o,1,1.4-.5*k,.08,1.4-1.1*k,0);o[DCTX]=-.1-.15*k;o[DCHX]=-.1*k;},
  eat(o,b,F){NWPOSE.sitHi(o,b,F);o[DCTX]=.12;},reach(o,b,F){NWPOSE.sitHi(o,b,F);o[DCTX]=.55;o[DCHX]=.2;},
  hold(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,1.0,.35,1.55,0);o[DCHX]=.05;}};
function nDo(F,mv){if(F.mv===mv)return;F.pa.set(F.cur);F.mv=mv;F.mb=NWO.t;F.mt=NWO.t;}
function nPlace(F,x,z,yaw,on){F.rt=null;F.px=x;F.pz=z;F.yaw=F.yawT=F.face=yaw||0;F.wk=0;F.snap=true;F.on=on||'g';F.seat=null;F.tilt=0;F.roll=0;F.post=null;F.hr[0].wt=F.hr[1].wt=0;F.hr[0].w=F.hr[1].w=0;F.ft[0]=F.ft[1]=null;F.gsN=null;F.pre=null;F.ovr=null;F.wkF=0;}
function nWalk(F,pts,speed,face){F.seat=null;const R=dcRoute(pts,.5);F.rt=R;F.rt0=NWO.t;F.rtD=Math.max(.8,R.L/(speed||.9)*1.2);F.face=face==null?F.yaw:face;F.dist=0;return F.rtD;}
function nFace(F,x,z){return Math.atan2(x-F.px,z-F.pz);}
function nHand(F,s,x,y,z,w){const h=F.hr[s];h.T.set(x,y,z);h.wt=w==null?1:w;}
function nHandOff(F){F.hr[0].wt=F.hr[1].wt=0;}
const nRo={x:0,z:0,hx:0,hz:1};
/* pose -> body: walking along a route, blending moves, then ground / seat height, tilt, hands and feet by IK */
function nwoApply(F,dt){if(F.pre)F.pre(F);let v=0;if(F.rt){const R=F.rt,u=clamp((NWO.t-F.rt0)/F.rtD,0,1),e=ss(0,1,u),s=e*R.L;v=(u>0&&u<1)?6*u*(1-u)/F.rtD*R.L:0;dcRAt(R,s,nRo);F.px=nRo.x;F.pz=nRo.z;F.dist=s;if(v>.05)F.yawT=Math.atan2(nRo.hx,nRo.hz);if(u>=1){F.rt=null;F.yawT=F.face;}}
  F.wk+=((v>.04?1:0)-F.wk)*(1-Math.exp(-dt/.16));F.wa=clamp(v/.9,0,1)*.42;if(F.wkF){F.wk=1;F.wa=.3;}F.yaw+=nWrap(F.yawT-F.yaw)*(1-Math.exp(-dt/.22));
  const t=F.tgt,w=ss(0,.42,NWO.t-F.mt),b=(NWO.t-F.mb)*1.6;(NWPOSE[F.mv]||NWPOSE.idle)(F.pb,b,F);
  if(w<1){for(let i=0;i<DCN;i++)t[i]=nL(F.pa[i],F.pb[i],w);}else t.set(F.pb);
  if(F.wk>.002){DCPOSE.walk(F.pw,0,F);for(let i=0;i<DCN;i++)t[i]=nL(t[i],F.pw[i],F.wk);}
  const c=F.cur,k=F.snap?1:1-Math.exp(-dt/.06);for(let i=0;i<DCN;i++)c[i]+=(t[i]-c[i])*k;
  dcApply(F,c);const g=F.g;
  if(F.tilt||F.roll){g.rotateX(F.tilt);g.rotateZ(F.roll);g.updateMatrixWorld(true);}
  if(F.seat!=null){F.hip.getWorldPosition(nV);g.position.y+=F.seat+F.W*.62-nV.y;F.gs=g.position.y;g.updateMatrixWorld(true);}
  else{/* stand on whatever is under the planted foot; smooth the change */let lo=0,ms=1e9;for(let s=0;s<2;s++){F.an[s].getWorldPosition(nV);if(nV.y<ms){ms=nV.y;lo=s;}}
    F.an[lo].getWorldPosition(nV);const gy=F.ovr!=null?F.ovr:nwoH(F,nV.x,nV.z);F.gsN=F.snap||F.gsN==null?gy:F.gsN+(gy-F.gsN)*(1-Math.exp(-dt/.08));g.position.y+=F.gsN;g.updateMatrixWorld(true);
    for(let s=0;s<2;s++){if(F.ft[s])continue;const m=F.an[s].matrixWorld;let mn=1e9;for(let q=0;q<3;q++){nV.copy(F.sole[q]).applyMatrix4(m);if(nV.y<mn)mn=nV.y;}F.an[s].getWorldPosition(nV3);const want=F.ovr!=null?F.ovr:nwoH(F,nV3.x,nV3.z);
      if(want-mn>.012){nV3.y+=want-mn;nP.set(Math.sin(F.yaw),.3,Math.cos(F.yaw));nIK(F.lg[s],F.kn[s],F.L1,F.L1,nV3,nP,1);nwoFootFlat(F,s);}}}
  F.snap=false;
  /* explicit foot targets (feet on the ground while seated, on the discs) */
  for(let s=0;s<2;s++){const f=F.ft[s];if(!f)continue;nP.set(Math.sin(F.yaw),.25,Math.cos(F.yaw));nIK(F.lg[s],F.kn[s],F.L1,F.L1,f,nP,1);nwoFootFlat(F,s);}
  if(F.post)F.post(F);
  /* hands */for(let s=0;s<2;s++){const h=F.hr[s];h.w+=(h.wt-h.w)*(1-Math.exp(-dt/.22));if(h.w<.01)continue;nV4.copy(F.hand);F.el[s].localToWorld(nV4);nV4.lerp(h.T,h.w);
    F.tw[s].rotation.set(0,0,0);nP.set(0,-1,0);nV5.set(s?-1:1,0,0).applyQuaternion(g.quaternion);nP.addScaledVector(nV5,.7);nIK(F.sh[s],F.el[s],F.A1,F.A2+F.o.ar*.5,nV4,nP,-1);}}
function nwoFootFlat(F,s){nQ.setFromEuler(nE.set(0,F.yaw,0));F.kn[s].getWorldQuaternion(nQ2);F.an[s].quaternion.copy(nQ2.invert()).multiply(nQ);F.an[s].updateMatrixWorld(true);}
/* hand in hand while walking */
function nwoHands(){const W=NWO.W,K=W.K,A=W.A;if(!K.g.visible)return;K.sh[1].getWorldPosition(nV4);A.sh[0].getWorldPosition(nV5);if(nV4.distanceTo(nV5)>1.3){K.hr[1].wt=A.hr[0].wt=0;return;}
  nV4.lerp(nV5,.42);nV4.y=Math.min(nV4.y,A.g.position.y+.74);K.hr[1].T.copy(nV4);A.hr[0].T.copy(nV4);K.hr[1].wt=A.hr[0].wt=1;}

/* Mom: hand in hand on the child's other side when we walk together (mirroring Dad), at a safe spot watching and clapping
   while the child plays (and Dad pushes the swing or rides the seesaw), and beside Dad in the booth at the diner */
const NWTW={place:(F,x,z,y)=>nPlace(F,x,z,y),walk:(F,P,face,dur)=>{nWalk(F,P,.9,face);F.rtD=dur;},act:(F,mv)=>nDo(F,mv),map:m=>m==='wave'||m==='yay'||m==='clap'||m==='look'?m:'idle'};
const NWMOMZ=.62;
function nwoMom(){const W=NWO.W,K=W.K,A=W.A,M=W.M;if(!K.g.visible){M.g.visible=false;return;}M.g.visible=true;
  if(NWO.area==='diner'&&K.seat!=null){if(M.seat==null){nPlace(M,NWOD.ax,NWOD.sz+NWMOMZ,-Math.PI/2);M.seat=A.seat;M.mv='';nDo(M,'sit');}M.twR=null;M.busy=false;return;}
  if(M.seat!=null){M.seat=null;nDo(M,'idle');}
  const part=NWO.part,busy=(part==='air'||part==='spiral'||part==='swing'||part==='seesaw'||part==='sand')&&K.post!==nwoHands;
  if(!busy){M.busy=false;dcTwin(M,K,A,NWTW);if(K.post===nwoHands)nwoMomHands();else M.hr[1].wt=0;return;}M.hr[1].wt=0;
  let x,z;if(part==='swing'){x=W.bench[0]+.95;z=W.bench[1]+.25;}else if(part==='seesaw'){x=NWG.seesaw[0]-.4;z=NWG.seesaw[1]+1.75;}else if(part==='sand'){x=NWG.sand[0]+2.0;z=NWG.sand[1]-1.75;}
  else{const R=A.rt,dx0=R?R.X[R.X.length-1]:A.px,dz0=R?R.Z[R.Z.length-1]:A.pz;let ux=dx0-K.px,uz=dz0-K.pz;const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;x=dx0-uz*.85;z=dz0+ux*.85;}
  if(!M.busy||Math.hypot(x-M.tx,z-M.tz)>.25){M.busy=true;M.tx=x;M.tz=z;M.twR=null;const d=Math.hypot(x-M.px,z-M.pz);if(d>.3)nWalk(M,[[M.px,M.pz],[x,z]],.9,Math.atan2(K.px-x,K.pz-z));}
  if(!M.rt)M.face=M.yawT=Math.atan2(K.px-M.px,K.pz-M.pz);nDo(M,K.mv==='yay'||K.mv==='swing'||K.mv==='slide'?'clap':'look');}
function nwoMomHands(){const K=NWO.W.K,M=NWO.W.M;K.sh[0].getWorldPosition(nV4);M.sh[1].getWorldPosition(nV5);if(nV4.distanceTo(nV5)>1.3){K.hr[0].wt=M.hr[1].wt=0;return;}
  nV4.lerp(nV5,.42);nV4.y=Math.min(nV4.y,M.g.position.y+.74);K.hr[0].T.copy(nV4);M.hr[1].T.copy(nV4);K.hr[0].wt=M.hr[1].wt=1;}

/* ---------- sounds ---------- */
function nDing(){if(nQuiet())return;tone(1568,.5,'sine',.12);tone(2093,.6,'sine',.1,.12);}
function nPop(){if(nQuiet())return;tone(660,.08,'sine',.1);tone(990,.12,'sine',.08,.06);}
function nStep(i){if(nQuiet())return;tone(400+i*110,.15,'triangle',.12);}
function nWhee(){if(nQuiet())return;tone(900,1.4,'sine',.07);[880,784,659,523].forEach((f,i)=>tone(f,.3,'triangle',.09,.2+i*.25));}
function nCrunch(){if(nQuiet())return;puff(.08,.1,1600);tone(500+Math.random()*200,.08,'triangle',.08);}

/* ---------- speech, captions, HUD ---------- */
function nEst(s){return .7+(s||'').split(/\s+/).length*.36;}
function nCap(e,w){const b=$('nwocap');if(!b)return;b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;}
function nCapOff(){const b=$('nwocap');if(b)b.style.opacity=0;}
function nSay(k){const q=NWOSAY[k];if(!q)return 0;nCap(q[0],q[1]);if(q[2])try{say(q[2]);}catch(e){}const d=nEst(q[2]);NWO.sayEnd=NWO.t+d;return d;}
/* a line spoken from one of the flygames tables (counting, pushes, foods) */
function nSayT(pic,cap,txt){nCap(pic,cap);if(txt)try{say(txt);}catch(e){}const d=nEst(txt);NWO.sayEnd=NWO.t+d;return d;}
function nwoHud(){if($('nwoHud'))return;const st=document.createElement('style');st.textContent=
  '#nwoHud{position:fixed;inset:0;pointer-events:none;z-index:4}#nwoHud.hide{display:none}'+
  '#nwocap{position:fixed;left:50%;top:12px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:5px 20px 5px 12px;border-radius:24px;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 18px rgba(0,0,0,.35);transition:opacity .4s;opacity:0;max-width:calc(100% - 330px);width:max-content;box-sizing:border-box}'+
  '#nwocap span{font-size:32px;line-height:1;display:flex}#nwocap b{font-size:clamp(18px,3.2vw,27px);font-weight:800;color:#1d2440;line-height:1.08}'+
  '#nwobtns{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);display:flex;flex-wrap:wrap;gap:10px;justify-content:center;width:max-content;max-width:calc(100% - 16px)}'+
  '.nwb{pointer-events:auto;width:96px;height:90px;border:0;border-radius:22px;background:#fff;box-shadow:0 5px 0 #c9d3f2,0 8px 16px #0005;font:inherit;font-weight:800;font-size:15px;color:#1b2a5c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0;position:relative;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+
  '.nwb span{font-size:40px;line-height:1.05;display:flex}.nwb.glow{background:linear-gradient(#fff6c8,#ffd23f);animation:nwGlow 1s ease-in-out infinite}.nwb.tap{animation:nwTapA .3s ease-out}.nwb.done::after{content:"✅";position:absolute;right:-6px;top:-8px;font-size:22px}'+
  '#nwobtns.menu{background:#fffdf5;border:4px solid #8d5524;border-radius:24px;padding:10px 12px}#nwobtns.menu .nwb{background:#fff3d6;box-shadow:0 4px 0 #d8c08a}'+
  '@keyframes nwGlow{50%{transform:scale(1.1);box-shadow:0 5px 0 #d9a514,0 0 26px 10px #ffe95a}}@keyframes nwTapA{40%{transform:scale(.86)}}'+
  '#nwobtns.side{left:auto;right:14px;transform:none;bottom:14px}#nwoskip{top:76px;right:10px;width:46px;height:46px;font-size:20px;opacity:.75;pointer-events:auto;border:0;padding:0}#nwobtns.hide{display:none}'+
  '@media (orientation:portrait){#nwocap{top:78px;max-width:calc(100% - 24px)}#nwobtns{bottom:24px}#nwobtns.side{right:50%;transform:translateX(50%)}#nwoskip{top:140px}.nwb{width:84px;height:80px}.nwb span{font-size:36px}}'+
  '@media (orientation:landscape) and (max-height:430px){#nwocap{max-width:calc(100% - 300px)}#nwocap span{font-size:26px}#nwocap b{font-size:20px}.nwb{width:80px;height:76px;font-size:13px}.nwb span{font-size:34px}#nwobtns{gap:8px}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='nwoHud';h.className='hide';
  h.innerHTML='<div id="nwocap"></div><div id="nwobtns" class="hide"></div><button class="rb" id="nwoskip" aria-label="Skip to the next part">⏭</button>';document.body.appendChild(h);
  $('nwobtns').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audioInit();b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');if(NWO.on)NWO.tapK=b.dataset.k;});
  $('nwoskip').onclick=()=>{audioInit();nwoSkip();};}
function nBtns(keys,glow,side,cls){const k=keys.join(',')+'|'+(glow||'')+(side?'s':'')+(cls||'')+JSON.stringify(NWO.done);if(k===NWO.btnK)return;NWO.btnK=k;const e=$('nwobtns');e.className=(keys.length?'':'hide')+(side?' side':'')+(cls?' '+cls:'');
  e.innerHTML=keys.map(q=>{const d=NWOBTN[q];return '<button class="nwb'+(q===glow||glow==='*'?' glow':'')+(NWO.done[q]?' done':'')+'" data-k="'+q+'" aria-label="'+d[1]+'"><span>'+d[0]+'</span>'+d[1]+'</button>';}).join('');}

/* ---------- the director: each part is a little script (a generator) that waits for time or taps ---------- */
const nW=s=>({k:'t',s}),nWT=(keys,s)=>({k:'tap',keys,s}),nWF=(f,s)=>({k:'fn',f,s});
function* nTalk(k,extra){const d=nSay(k);yield nW(d+(extra||0));}
function nWaitInit(w){if(!w)return {k:'t',until:NWO.t};if(w.k==='t')w.until=NWO.t+w.s;if(w.k==='tap'){w.until=NWO.t+(w.s||1e9);NWO.tapK=null;}if(w.k==='fn')w.until=NWO.t+(w.s||30);return w;}
function nWaitDone(w){if(w.k==='t')return NWO.t>=w.until;
  if(w.k==='tap'){if(NWO.tapK&&w.keys.indexOf(NWO.tapK)>=0){NWO.wv=NWO.tapK;NWO.tapK=null;return true;}NWO.tapK=null;if(NWO.t>=w.until){NWO.wv=null;return true;}return false;}
  if(w.k==='fn'){if(w.f()||NWO.t>=w.until){NWO.wv=true;return true;}return false;}return true;}
function nRun(){let g=0;while(NWO.gen&&g++<12){if(NWO.w&&!nWaitDone(NWO.w))return;const v=NWO.wv;NWO.wv=undefined;const g0=NWO.gen;let r;try{r=g0.next(v);}catch(e){console.error(e);NWO.gen=null;nwoGo('end');return;}
  /* the part started the next part (nwoGo): carry on with that one */if(NWO.gen!==g0){NWO.w=null;continue;}if(r.done){NWO.gen=null;return;}NWO.w=nWaitInit(r.value);}}
/* waits for one of the keys; with no taps it says the prompt again, then helps (returns the first key) */
function* nAsk(keys,prompt,glow,side,cls){nBtns(keys,glow||keys[0],side,cls);let n=0;while(true){const r=yield nWT(keys,11);if(r){nBtns([]);return r;}n++;if(n>=2){nBtns([]);return keys[0];}if(prompt)nSay(prompt);}}
function* nAct(key,prompt){return yield* nAsk([key],prompt,key,true);}
/* parts: start, the walks, the playground hub and each piece, the diner, the way back */
function nwoGo(k){NWO.part=k;NWO.w=null;NWO.wv=undefined;NWO.tapK=null;nBtns([]);NWO.gen=({start:nPhStart,park:nPhToPark,hub:nPhHub,air:nPhAir,spiral:nPhSpiral,swing:nPhSwing,seesaw:nPhSeesaw,sand:nPhSand,parkEnd:nPhParkEnd,food:nPhFood,choose:nPhChoose,plane:nPhPlane,end:nPhEnd}[k]||nPhEnd)();}
function nwoSkip(){if(!NWO.on)return;const p=NWO.part;try{speechSynthesis.cancel();}catch(e){}if(typeof camDip==='function')camDip();NWO.camSnap=true;nCapOff();
  if(p==='start'||p==='park')nwoGo(NWO.next==='food'&&p==='start'?'food':'hub');else if(NWOPG.indexOf(p)>=0){NWO.done[p]=1;nwoGo('hub');}else if(p==='hub')nwoGo('parkEnd');else if(p==='parkEnd'){NWO.did.park=1;nwoGo('choose');}
  else if(p==='food'){NWO.did.food=1;if(NWO.area==='diner')nwoDinerExit();nwoGo('choose');}else if(p==='choose')nwoGo('plane');else if(p==='end')nwoFinish();else nwoGo('end');}
/* everyone back to a neutral state for a new part */
function nReset(){const W=NWO.W;W.all.forEach(F=>{F.post=null;nHandOff(F);F.ft[0]=F.ft[1]=null;F.tilt=F.roll=0;F.wkF=0;});W.K.ovr=null;W.K.post=null;W.A.post=null;W.napk.visible=false;W.tray.visible=false;}
function nArea(a){if(NWO.area===a)return;NWO.area=a;const W=NWO.W,inD=a==='diner';W.Sv.g.visible=W.Ck.g.visible=W.P1.g.visible=inD;W.O1.g.visible=W.O2.g.visible=!inD;
  W.sun.intensity=inD?.55:1.55;W.hemi.intensity=inD?.75:.8;W.dlight.intensity=inD?1.1:0;W.amb.intensity=inD?.32:.22;W.food.visible=inD;}

function* nPhStart(){const W=NWO.W,K=W.K,A=W.A;nArea('out');nReset();nPlace(K,-11.6,-12.4,Math.PI*.8);nPlace(A,-10.9,-12.0,Math.PI*.85);nDo(K,'look');nDo(A,'idle');NWO.shot='plane';NWO.camSnap=true;
  nwoOthersInit();yield nW(.8);
  if(!NWO.next){yield* nTalk('hello',.1);const r=yield* nAsk(['park','food'],'hello','*');NWO.next=r;}
  nwoGoTo(NWO.next);}
function nwoGoTo(k){if(k==='park')nwoGo('park');else if(k==='food')nwoGo('food');else nwoGo('plane');}
/* walking together: the grown-up a little to the child's right */
function nPair(pts,speed,face){const W=NWO.W,K=W.K,A=W.A;K.on=A.on='g';K.seat=A.seat=null;const off=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;off.push([pts[i][0]-dz*.62,pts[i][1]+dx*.62]);}
  const d=nWalk(K,pts,speed||.95,face);nWalk(A,off,speed||.95,face);A.rtD=K.rtD;nDo(K,'idle');nDo(A,'idle');K.post=nwoHands;return d;}
const NWR={gateIn:[[-11.6,-12.4],[-12,-10],[-12,-5.2]],toPark:[[-12,-5.2],[-9.6,-4.6],[-8.6,-2.5],[-8.4,4.6],[-3.2,4.9],[1.2,6.6],[NWG.hub[0],NWG.hub[1]]],
  toDiner:[[-12,-5.2],[-14,-2.3],[-18.3,-2.3]],parkToJ:[[NWG.hub[0],NWG.hub[1]],[1.2,6.6],[-3.2,4.9],[-8.4,4.6],[-8.6,-2.5],[-9.6,-4.6],[-12,-5.2]]};
function* nPhToPark(){const W=NWO.W,K=W.K;nArea('out');nReset();if(NWO.camSnap)nPlace(K,-12,-5.2,0);const from=Math.hypot(K.px+11.6,K.pz+12.4)<1?'plane':'j';
  nSay('walkPark');NWO.shot='walk';let pts=NWR.toPark.slice();if(from==='plane')pts=NWR.gateIn.concat(pts.slice(1));if(Math.hypot(K.px+18,K.pz+2.3)<2)pts=[[-17.6,-2.3],[-13.6,-2.6]].concat(pts.slice(2));
  if(NWO.camSnap&&from!=='plane'){nPlace(K,pts[0][0],pts[0][1],0);nPlace(W.A,pts[0][0]+.6,pts[0][1],0);}
  nPair(pts,1.05,Math.PI);let said=0;while(K.rt){if(!said&&K.px>-8.8&&K.pz>0){said=1;nSay('plane');NWO.shot='reveal';}yield nW(.1);}
  K.post=null;nHandOff(K);nHandOff(W.A);nwoGo('hub');}
/* ---------- the playground ---------- */
function* nPhHub(){const W=NWO.W,K=W.K,A=W.A;nArea('out');nReset();const h=NWG.hub;if(Math.hypot(K.px-h[0],K.pz-h[1])>.3){nPlace(K,h[0],h[1],Math.PI);nPlace(A,h[0]+.7,h[1]+.25,Math.PI);}
  K.yawT=K.face=Math.PI;A.yawT=A.face=Math.PI*1.05;nDo(K,'idle');nDo(A,'idle');NWO.shot='hub';
  const left=NWOPG.filter(k=>!NWO.done[k]);if(!left.length){nwoGo('parkEnd');return;}
  if(!NWO.hubSaid){NWO.hubSaid=1;yield* nTalk('park',.1);}else nSay('park');
  nBtns(NWOPG.concat(['bye']),'*');let n=0,r=null;while(!r){r=yield nWT(NWOPG.concat(['bye']),13);if(!r){n++;if(n>=2)r=left[0];else nSay('park');}}
  nBtns([]);tone(700,.1,'sine',.12);if(r==='bye'){nwoGo('parkEnd');return;}nwoGo(r);}
function nDone(k){NWO.done[k]=1;addStar(1);nDing();confetti();}
/* the airplane: ramp -> porthole -> steering wheel -> tower -> wavy slide */
function* nPhAir(){const W=NWO.W,K=W.K,A=W.A,R=NWG.ramp,cx=(R.x0+R.x1)/2;nArea('out');nReset();
  /* walk to the bottom of the ramp */nPair([[K.px,K.pz],[-.2,5.2],[cx,R.zb+.55]],1.0,Math.PI);NWO.shot='rampW';yield nWF(()=>!K.rt,8);K.post=null;nHandOff(K);nHandOff(A);
  nWalk(A,[[A.px,A.pz],[-2.0,5.2],[-3.3,4.5],[-3.4,3.5]],.8,Math.PI/2);K.yawT=K.face=Math.PI;
  NWO.shot='ramp';yield* nTalk('ramp');
  /* three taps: up the ramp, hands on the rocks */
  K.on='s';nDo(K,'lean');const z0=R.zb+.35,zs=[z0,2.85,1.8,.55];
  for(let i=0;i<3;i++){yield* nAct('climb','ramp');nStep(i);nSayT('⬆️',''+(i+1),typeof FG_STEP!=='undefined'?FG_STEP[i]:'');
    const za=zs[i],zb=zs[i+1],t0=NWO.t,dur=1.5;while(NWO.t<t0+dur){const u=ss(0,1,(NWO.t-t0)/dur);K.pz=nL(za,zb,u);K.px=cx;K.dist+=0;K.wk=0;
      const hz=K.pz-.45-.15*Math.sin(u*Math.PI);const yy=nwoStruct(cx,hz)+.1;nHand(K,0,cx+.2,yy+.06*(1-Math.abs(Math.sin(u*Math.PI*2))),hz-.08*Math.sin(u*Math.PI*2));nHand(K,1,cx-.2,yy+.06*Math.abs(Math.sin(u*Math.PI*2)),hz+.08*Math.sin(u*Math.PI*2));
      F_walkLegs(K,u);yield nW(0);}
    K.wkF=0;nHand(K,0,cx+.22,nwoStruct(cx,K.pz-.4)+.1,K.pz-.4);nHand(K,1,cx-.22,nwoStruct(cx,K.pz-.5)+.1,K.pz-.5);}
  nHandOff(K);K.dist=0;nDo(K,'yay');addStar(1);nDing();yield nW(1.2);
  /* inside the fuselage: to the porthole on the runway side */
  nDo(K,'idle');nWalk(K,[[cx,.55],[cx,0],[-3.25,-.42]],.7,Math.PI);NWO.shot='inside';yield nWF(()=>!K.rt,6);
  yield* nTalk('window');yield* nAct('look','window');
  nHand(K,0,-3.03,NWG.deck+1.0,-.74,.9);nHand(K,1,-3.47,NWG.deck+1.0,-.74,.9);NWO.shot='porthole';NWO.camSnap=true;if(typeof camDip==='function')camDip();NWO.toff=14.2;
  yield nW(1.6);yield* nTalk('window2',1.2);nHandOff(K);NWO.shot='inside';NWO.camSnap=true;if(typeof camDip==='function')camDip();
  /* the steering wheel on the bridge */
  nWalk(K,[[K.px,K.pz],[-1.6,0],[.5,.15],[.5,.3]],.75,0);nWalk(A,[[A.px,A.pz],[-.5,3.4],[-.75,2.5]],.7,Math.PI*.85);NWO.shot='bridge';yield nWF(()=>!K.rt,9);K.yawT=K.face=0;
  nDo(K,'steer');yield* nTalk('wheel');let turn=0;
  for(let i=0;i<3;i++){yield* nAct('steer','wheel');const t0=NWO.t,a0=W.wheel.rotation.z,a1=(i%2?-1:1)*1.2;if(!nQuiet()){tone(300,.5,'sawtooth',.03);tone(420,.4,'triangle',.06,.1);}
    while(NWO.t<t0+1.1){W.wheel.rotation.z=nL(a0,a1,ss(0,1,(NWO.t-t0)/1.1));nwoWheelHands();yield nW(0);}if(i===0)nSay('wheel2');turn++;}
  W.wheel.rotation.z=0;K.post=null;nHandOff(K);addStar(1);
  /* to the tower, then the slide */
  nDo(K,'idle');nSay('tower');nWalk(K,[[.5,.3],[1.5,0],[2.4,0],[3.4,0],[4.05,0]],.6,Math.PI/2);NWO.shot='tower';
  nWalk(A,[[A.px,A.pz],[-.4,4.7],[2.2,4.8],[4.8,4.8],[7.4,2.2],[9.3,1.5]],.9,Math.PI);yield nWF(()=>!K.rt,12);yield nW(.4);
  nDo(K,'look');yield* nTalk('high');yield* nAct('slide','high');
  /* sit down at the top, then wheee down the wavy slide */
  nDo(K,'slide');const t0=NWO.t;K.seat=NWG.tow+.02;K.px=4.35;NWO.shot='slide';yield nW(.6);nWhee();
  K.yaw=K.yawT=K.face=Math.PI/2;const dur=2.6;while(true){const u=clamp((NWO.t-t0-.6)/dur,0,1),e=u*u*(1.6-.6*u);const x=4.4+e*4.4;K.px=x-.15;K.pz=0;K.seat=nwoSlideY(e)+.02;if(u>=1)break;yield nW(0);}
  nSay('whee');{const t1=NWO.t,s0=K.seat;while(NWO.t<t1+.45){const u=ss(0,1,(NWO.t-t1)/.45);K.px=nL(8.65,9.15,u);K.seat=nL(s0,.3,u);yield nW(0);}}K.seat=null;K.on='g';K.px=9.2;nDo(K,'yay');yield nW(1.6);
  nDone('air');nPair([[K.px,K.pz],[9.4,3.4],[8.4,5.2],[5,6.6],[NWG.hub[0],NWG.hub[1]]],1.0,Math.PI);NWO.shot='walk';yield nWF(()=>!K.rt,10);K.post=null;nHandOff(K);nHandOff(A);nwoGo('hub');}
/* legs stepping while climbing the ramp */
function F_walkLegs(F,u){F.dist=u*F.stride*1.6;F.wkF=1;}
function nwoWheelHands(){const W=NWO.W,K=W.K,w=W.wheel;for(let s=0;s<2;s++){const a=w.rotation.z+(s?Math.PI:0)+.35;nHand(K,s,w.position.x+Math.cos(a)*.2,w.position.y+Math.sin(a)*.2,w.position.z-.06,1);K.hr[s].w=Math.max(K.hr[s].w,.6);}}
/* the spiral disc climber: three taps up (to the bridge), three down */
function* nPhSpiral(){const W=NWO.W,K=W.K,A=W.A,sp=NWG.spiral,D=W.discs;nArea('out');nReset();
  nPair([[K.px,K.pz],[2.0,5.0],[sp[0]+.25,sp[1]+1.0]],1.0,Math.PI);NWO.shot='spiralW';yield nWF(()=>!K.rt,8);K.post=null;nHandOff(K);nHandOff(A);nWalk(A,[[A.px,A.pz],[sp[0]-.9,sp[1]+1.6]],.8,Math.PI*.8);
  NWO.shot='spiral';yield* nTalk('spiral');const lvl=[[0,1],[2,3],[4,4]];let at=-1;
  const goDisc=function*(i){const d=D[i],k=K;const fx=k.px,fz=k.pz,y0=k.ovr==null?.08:k.ovr;const t0=NWO.t;const ang=Math.atan2(d[0]-sp[0],d[2]-sp[1]);k.yawT=k.face=ang+Math.PI;
    while(NWO.t<t0+.9){const u=ss(0,1,(NWO.t-t0)/.9);k.px=nL(fx,d[0]+Math.sin(ang)*.1,u);k.pz=nL(fz,d[2]+Math.cos(ang)*.1,u);k.ovr=nL(y0,d[1],u)+Math.sin(u*Math.PI)*.08;nwoSpiralHands(nL(y0,d[1],u));yield nW(0);}k.ovr=d[1];};
  K.hGrab=1;
  for(let i=0;i<3;i++){yield* nAct('climb','spiral');nStep(i);yield* goDisc(lvl[i][1]);if(i===0)nSay('domeUp');}
  nSay('domeTop');nDo(K,'look');yield nW(2.4);nSay('domeDown');
  for(let i=0;i<3;i++){yield* nAct('down',null);nStep(2-i);if(i<2){yield* goDisc(lvl[1-i][0]);}else{const t0=NWO.t,fx=K.px,fz=K.pz,y0=K.ovr;while(NWO.t<t0+.8){const u=ss(0,1,(NWO.t-t0)/.8);K.px=nL(fx,sp[0]+.1,u);K.pz=nL(fz,sp[1]+.9,u);K.ovr=nL(y0,.08,u);yield nW(0);}K.ovr=null;}}
  K.ovr=null;nHandOff(K);nSay('domeLow');nDo(K,'yay');yield nW(2.2);nDone('spiral');
  nPair([[K.px,K.pz],[2.2,5.2],[NWG.hub[0],NWG.hub[1]]],1.0,Math.PI);NWO.shot='walk';yield nWF(()=>!K.rt,8);K.post=null;nHandOff(K);nHandOff(A);nwoGo('hub');}
function nwoSpiralHands(y){const sp=NWG.spiral,K=NWO.W.K,s=Math.sin(K.yaw),c=Math.cos(K.yaw);nHand(K,0,sp[0]-s*.07+c*.03,y+.66,sp[1]-c*.07-s*.03);nHand(K,1,sp[0]-s*.07-c*.03,y+.46,sp[1]-c*.07+s*.03);}
/* swings: wait while a friend finishes, then five pushes, then give someone else a turn */
function* nPhSwing(){const W=NWO.W,K=W.K,A=W.A,O=W.O1,s=NWG.swing,sx=s[0]-.7,sz=s[1],SW=NWO.sw,bx=W.bench[0],bz=W.bench[1];nArea('out');nReset();
  /* the friend is swinging on our swing */if(SW.rider!==O){O.g.visible=true;nPlace(O,sx,sz,0);O.mv='';nDo(O,'swing');O.pre=nwoSwingRider;SW.rider=O;SW.amp=.45;}
  nPair([[K.px,K.pz],[10.6,2.8],[12.3,.4]],1.0,Math.PI*.85);NWO.shot='swingW';yield nWF(()=>!K.rt,10);K.post=null;nHandOff(K);nHandOff(A);
  nDo(K,'watch');nDo(A,'idle');yield* nTalk('swingWait',2.2);
  /* she slows down, hops off, waves and goes to sit on the bench */
  SW.amp=0;yield nWF(()=>SW.ca<.06,7);O.pre=null;SW.rider=null;nPlace(O,sx,sz+.42,0);nDo(O,'wave');yield nW(.9);nDo(O,'idle');
  nWalk(O,[[sx,sz+.42],[13.6,-1.9],[11.3,-2.4],[10.9,-5.0],[bx,bz+.15]],1.0,0);
  yield nW(1.4);yield* nTalk('swingTurn');
  /* the child sits on the swing; the grown-up stands behind it (outside the swing's arc) */
  nWalk(K,[[K.px,K.pz],[sx,sz+1.2],[sx,sz+.36]],.7,0);nWalk(A,[[A.px,A.pz],[11.7,-.6],[11.5,-4.2],[12.1,-5.9],[sx,sz-1.72]],.9,0);yield nWF(()=>!K.rt,6);
  nDo(K,'swing');SW.rider=K;K.pre=nwoSwingRider;NWO.shot='swing';yield nWF(()=>!A.rt,8);A.yawT=A.face=0;nDo(A,'push');
  const PUSH=typeof FG_PUSH!=='undefined'?FG_PUSH:['','','','',''];
  for(let i=0;i<5;i++){yield* nAct('push',null);/* the push lands when the seat swings back to the grown-up */yield nWF(()=>SW.ca<.05||SW.a<-SW.ca*.7,2.8);A.pk=1;SW.amp=Math.min(.5,SW.amp+.1);nSayT('👐',(i+1)+(i?' pushes':' push'),PUSH[i]);if(!nQuiet())puff(.08,.5,500);yield nW(.45);A.pk=0;}
  yield nW(2.5);nSay('swingDone');SW.amp=0;nDo(A,'idle');yield nWF(()=>SW.ca<.05,8);K.pre=null;SW.rider=null;nPlace(K,sx,sz+.45,0);nDo(K,'idle');
  /* off the swing, out of the way; the friend comes back for her turn */
  nWalk(K,[[K.px,K.pz],[sx+.4,sz+1.7],[12.9,.6]],.8,Math.PI);nWalk(A,[[A.px,A.pz],[12.1,-5.9],[11.5,-4.2],[11.7,-.3],[12.2,1.1]],.9,Math.PI);yield nW(1.6);
  O.seat=null;nDo(O,'idle');nWalk(O,[[O.px,O.pz],[10.9,-5.0],[11.3,-2.4],[13.4,-2.2],[sx,sz+1.0],[sx,sz+.36]],1.0,0);
  yield nWF(()=>!O.rt,10);nDo(O,'swing');O.pre=nwoSwingRider;SW.rider=O;SW.amp=.4;nDone('swing');yield nW(1.6);
  nPair([[K.px,K.pz],[10.6,3.0],[6.5,6.6],[NWG.hub[0],NWG.hub[1]]],1.0,Math.PI);NWO.shot='walk';yield nWF(()=>!K.rt,10);K.post=null;nHandOff(K);nHandOff(A);nwoGo('hub');}
function nwoSwingRider(F){const W=NWO.W,SW=NWO.sw,g=W.swings[0];if(SW.rider!==F)return;const a=SW.a,r=1.88;F.rt=null;F.px=g.position.x;F.pz=g.position.z+Math.sin(a)*r;F.seat=g.position.y-Math.cos(a)*r+.03;F.yaw=F.yawT=F.face=0;F.tilt=-a*.6;F.swk=clamp(a/.5,-1,1)*.5+.5;
  /* hands on the chains */for(let q=0;q<2;q++){const cx=g.position.x+(q?-.22:.22),hh=.6;nHand(F,q,cx,g.position.y-Math.cos(a)*(r-hh),g.position.z+Math.sin(a)*(r-hh),1);F.hr[q].w=1;}}
/* seesaw with the grown-up */
function* nPhSeesaw(){const W=NWO.W,K=W.K,A=W.A,s=NWG.seesaw,SS=NWO.ss;nArea('out');nReset();SS.a=0;SS.tg=0;
  nPair([[K.px,K.pz],[8.5,7.4],[12.6,7.0],[s[0]+1.5,s[1]+.75]],1.0,-Math.PI/2);NWO.shot='seesawW';yield nWF(()=>!K.rt,10);K.post=null;nHandOff(K);nHandOff(A);
  nWalk(A,[[A.px,A.pz],[s[0],s[1]+1.3],[s[0]-1.5,s[1]+.8]],.8,Math.PI/2);yield nWF(()=>!A.rt,6);
  /* both sit down: the child on the +x seat facing the grown-up */
  K.pre=nwoSeeRider;A.pre=nwoSeeRider;nDo(K,'sitHi');nDo(A,'sit');NWO.shot='seesaw';yield nW(.6);yield* nTalk('seesaw');
  for(let i=0;i<4;i++){yield* nAct('updown','seesaw');const up=i%2===0;SS.tg=up?.24:-.24;if(!nQuiet())tone(up?660:440,.25,'triangle',.14);yield nW(.9);nSay(up?'seeUp':'seeDown');yield nW(1.4);}
  SS.tg=0;yield nW(1.2);K.pre=A.pre=null;nPlace(K,s[0]+1.5,s[1]+.7,-Math.PI/2);nPlace(A,s[0]-1.5,s[1]+.75,Math.PI/2);nDo(K,'yay');nDone('seesaw');yield nW(1.6);
  nWalk(A,[[A.px,A.pz],[s[0]-1.2,s[1]+2.1],[s[0]+1.6,s[1]+2.1]],.9,0);yield nW(1.5);
  nPair([[K.px,K.pz],[s[0]+1.1,s[1]+2.6],[8.5,7.4],[NWG.hub[0],NWG.hub[1]]],1.0,Math.PI);NWO.shot='walk';yield nWF(()=>!K.rt,12);K.post=null;nHandOff(K);nHandOff(A);nwoGo('hub');}
function nwoSeeRider(F){const W=NWO.W,s=NWG.seesaw,SS=NWO.ss,kid=F===W.K,e=kid?1:-1,a=SS.a,ex=1.42;
  F.rt=null;F.px=s[0]+e*ex*Math.cos(a);F.pz=s[1];F.seat=.55+.16+e*Math.sin(a)*ex;F.yaw=F.yawT=F.face=-e*Math.PI/2;F.tilt=0;F.roll=0;
  const hx=s[0]+e*1.12*Math.cos(a),hy=.55+.52+e*Math.sin(a)*1.12;nHand(F,0,hx,hy,s[1]+.12,1);nHand(F,1,hx,hy,s[1]-.12,1);F.hr[0].w=F.hr[1].w=1;
  /* feet reach for the ground in front of the seat */const fx=s[0]+e*(ex-(kid?.3:.5));F.ft[0]=F.ft[0]||new THREE.Vector3();F.ft[1]=F.ft[1]||new THREE.Vector3();const fy=.08+F.fh;
  F.ft[0].set(fx,Math.max(fy,F.seat-(kid?.3:.62)),s[1]-.13);F.ft[1].set(fx,Math.max(fy,F.seat-(kid?.3:.62)),s[1]+.13);}
/* sandbox: a friend is already playing; share, dig, pat, a sandcastle */
function* nPhSand(){const W=NWO.W,K=W.K,A=W.A,O=W.O2,s=NWG.sand;nArea('out');nReset();W.castle.forEach(m=>m.visible=false);
  O.g.visible=true;nPlace(O,s[0]-.55,s[1]+.45,Math.PI*.6);O.seat=.22;nDo(O,'dig');
  nPair([[K.px,K.pz],[0,7.6],[s[0]+1.9,s[1]+.2]],1.0,-Math.PI/2);NWO.shot='sandW';yield nWF(()=>!K.rt,10);K.post=null;nHandOff(K);nHandOff(A);
  yield* nTalk('share');nWalk(A,[[A.px,A.pz],[s[0]+2.0,s[1]-.9]],.6,-Math.PI/2);
  /* step over the frame and sit down in the sand */K.on='s';nWalk(K,[[K.px,K.pz],[s[0]+.75,s[1]-.15]],.5,-Math.PI*.6);yield nWF(()=>!K.rt,5);K.seat=.22;nDo(K,'sitFlat');nDo(A,'squat');NWO.shot='sand';yield nW(.6);
  yield* nTalk('sand');const L=['sand1','sand2','sand3'];
  for(let i=0;i<3;i++){yield* nAct('dig','sand');nDo(K,i===1?'pat':'dig');if(!nQuiet()){puff(.15,.25,700);tone(300+i*100,.12,'triangle',.12);}W.castle[i].visible=true;W.castle[i].scale.setScalar(.2);const t0=NWO.t;nSay(L[i]);
    while(NWO.t<t0+.7){W.castle[i].scale.setScalar(nL(.2,1,ss(0,1,(NWO.t-t0)/.7)));yield nW(0);}W.castle[i].scale.setScalar(1);yield nW(1.0);}
  nDo(K,'sitFlat');nDo(O,'clap');nDone('sand');yield nW(2.4);K.seat=null;nDo(K,'idle');nDo(A,'idle');nDo(O,'dig');
  nWalk(K,[[K.px,K.pz],[s[0]+1.7,s[1]+.2]],.5,0);K.on='s';yield nWF(()=>!K.rt,4);K.on='g';
  nPair([[K.px,K.pz],[-1,7.6],[NWG.hub[0],NWG.hub[1]]],1.0,Math.PI);NWO.shot='walk';yield nWF(()=>!K.rt,10);K.post=null;nHandOff(K);nHandOff(A);nwoGo('hub');}
function* nPhParkEnd(){const W=NWO.W;nReset();NWO.shot='hub';nDo(W.K,'wave');yield* nTalk('parkBye',.2);NWO.did.park=1;nwoGo('choose');}
/* after one place: the other one, or back to the plane */
function* nPhChoose(){const W=NWO.W,K=W.K;nReset();nDo(K,'idle');const opts=[];if(!NWO.did.park)opts.push('park');if(!NWO.did.food)opts.push('food');if(!opts.length){nwoGo('plane');return;}
  opts.push('plane');NWO.shot=NWO.area==='diner'||K.px<-15?'dinerOut':'hub';yield* nTalk('next');const r=yield* nAsk(opts,'next','*');nwoGoTo(r);}
/* ---------- the diner ---------- */
const NWOD={kx:-24.9,ax:-22.92,sz:-6.85,px:-24.27};   /* child's and grown-up's seats, the plate */
function* nPhFood(){const W=NWO.W,K=W.K,A=W.A,Sv=W.Sv,fy=NWG.diner.fy;nReset();nArea('out');nwoFood(false);
  /* the walk over */
  const atPark=K.px>-9.2;nSay('food');NWO.shot='walk';let pts;if(atPark)pts=NWR.parkToJ.concat(NWR.toDiner.slice(1));else if(Math.hypot(K.px+11.6,K.pz+12.4)<1.2)pts=NWR.gateIn.concat(NWR.toDiner.slice(1));else pts=[[K.px,K.pz]].concat(NWR.toDiner);
  nPair(pts,1.1,-Math.PI/2);let said=0;while(K.rt){if(!said&&K.px<-13.2){said=1;nSay('diner');NWO.shot='dinerOut';}yield nW(.1);}K.post=null;nHandOff(K);nHandOff(A);
  /* inside (a fade, then the room) */if(typeof camDip==='function')camDip();nArea('diner');NWO.camSnap=true;nPlace(K,-20.0,-2.1,-Math.PI/2);nPlace(A,-19.9,-2.75,-Math.PI/2);nwoDinerPeople();NWO.shot='dinerIn';
  nWalk(K,[[-20.0,-2.1],[-23.2,-4.3],[NWOD.kx,-5.55]],.7,Math.PI);nWalk(A,[[-19.9,-2.75],[-22.0,-4.5],[NWOD.ax,-5.6]],.7,Math.PI);yield nWF(()=>!K.rt&&!A.rt,12);
  /* slide into the booth: the child on the booster, the grown-up across */
  if(typeof camDip==='function')camDip();nPlace(K,NWOD.kx,NWOD.sz,Math.PI/2);nPlace(A,NWOD.ax,NWOD.sz,-Math.PI/2);K.seat=fy+.61;A.seat=fy+.49;nDo(K,'sitHi');nDo(A,'sit');NWO.shot='booth';NWO.camSnap=true;
  /* the server brings menus */nWalk(Sv,[[Sv.px,Sv.pz],[-22.25,-1.3],[-22.8,-3.4],[-24.75,-5.45]],.9,Math.PI);yield nWF(()=>!Sv.rt,7);nDo(Sv,'wave');yield* nTalk('sit',.3);nDo(Sv,'hold');
  const FM=typeof FG_MAIN!=='undefined'?FG_MAIN:[['🍽️','Food','']],FR=typeof FG_FRUIT!=='undefined'?FG_FRUIT:[['🍎','']],FD=typeof FG_DRINK!=='undefined'?FG_DRINK:[['🥛','']];
  NWO.order={m:0,f:0,d:0};NWO.shot='menu';
  nSay('pickMain');let r=yield* nAsk(['m0','m1','m2','m3'],'pickMain','*',false,'menu');NWO.order.m=+r[1];yield nW(nSayT(FM[NWO.order.m][0],FM[NWO.order.m][1],FM[NWO.order.m][2])+.2);
  nSay('please');yield* nAsk(['pls'],'please','pls');addStar(1);nDo(K,'yay');yield nW(nSay('pleaseYes')+.2);nDo(K,'sitHi');
  nSay('pickFruit');r=yield* nAsk(['f0','f1','f2','f3','f4'],'pickFruit','*',false,'menu');NWO.order.f=+r[1];yield nW(nSayT(FR[NWO.order.f][0],'Healthy choice!',FR[NWO.order.f][1])+.2);
  nSay('pickDrink');r=yield* nAsk(['d0','d1','d2'],'pickDrink','*',false,'menu');NWO.order.d=+r[1];yield nW(nSayT(FD[NWO.order.d][0],'Yum!',FD[NWO.order.d][1])+.2);
  /* off to the kitchen pass, back with the plates */
  nDo(Sv,'idle');NWO.shot='server';nWalk(Sv,[[Sv.px,Sv.pz],[-22.8,-3.4],[-22.25,-1.3],[-22.25,.25],[-25.25,.35]],1.0,0);yield nWF(()=>!Sv.rt,8);
  nDo(W.Ck,'hold');yield nW(.9);nDo(W.Ck,'idle');W.tray.visible=true;nDo(Sv,'hold');nSay('waiter');nWalk(Sv,[[Sv.px,Sv.pz],[-22.25,.25],[-22.25,-1.3],[-22.8,-3.4],[-24.75,-5.45]],1.0,Math.PI);yield nWF(()=>!Sv.rt,8);
  NWO.shot='table';W.tray.visible=false;nwoFood(true);snd.ding();nDo(Sv,'idle');yield nW(.6);
  nSay('thank');yield* nAsk(['thx'],'thank','thx');addStar(1);yield nW(nSay('thankYes')+.1);nWalk(Sv,[[Sv.px,Sv.pz],[-22.8,-3.4],[-22.25,-1.3],[-22.25,-.1]],.9,Math.PI);
  /* eat: four bites, counting */
  nSay('eat');nDo(K,'eat');const CN=typeof FG_CNTN!=='undefined'?FG_CNTN:['','','',''];
  for(let i=0;i<4;i++){yield* nAct('bite','eat');yield* nwoBite(W.food.userData.items[i]);if(i<3)nSayT('😋',''+(i+1),CN[i]);}
  addStar(1);nDo(K,'yay');yield nW(nSay('allGone')+.3);nDo(K,'eat');
  nSay('sip');for(let i=0;i<3;i++){yield* nAct('sip','sip');yield* nwoBite(W.food.userData.cup,true);}
  nSay('napkin');W.napk.visible=true;W.food.userData.nap.visible=false;for(let i=0;i<3;i++){yield* nAct('wipe','napkin');yield* nwoWipe();}
  W.napk.visible=false;yield nW(nSay('clean')+.2);
  /* pay at the register */
  if(typeof camDip==='function')camDip();NWO.camSnap=true;nPlace(K,NWOD.kx,-5.55,Math.PI*.8);nPlace(A,NWOD.ax,-5.6,Math.PI*.9);nDo(K,'idle');nDo(A,'idle');
  nWalk(K,[[K.px,K.pz],[-23.3,-3.9],[-21.55,-2.2],[-21.55,-1.2]],.75,0);nWalk(A,[[A.px,A.pz],[-21.8,-4.2],[-20.75,-2.6],[-20.7,-1.6]],.75,-Math.PI*.15);
  nWalk(Sv,[[Sv.px,Sv.pz],[-21.6,-.05]],.8,Math.PI);NWO.shot='register';yield nWF(()=>!K.rt,10);nDo(Sv,'idle');
  nSay('pay');yield* nAsk(['coin'],'pay','coin');nHand(K,0,-21.5,NWG.diner.fy+1.08,-.92,1);if(!nQuiet()){tone(1568,.15,'sine',.16);tone(2093,.5,'sine',.14,.12);}yield nW(.8);nHandOff(K);addStar(1);confetti();yield nW(nSay('paid')+.2);
  nDo(Sv,'wave');nSay('wave');yield* nAsk(['wave'],'wave','wave');nDo(K,'wave');nDo(A,'wave');yield nW(2.2);nDo(K,'idle');nDo(A,'idle');nDo(Sv,'idle');NWO.did.food=1;
  /* out of the door */nWalk(K,[[K.px,K.pz],[-20.4,-2.0],[-19.7,-2.0]],.8,Math.PI/2);nWalk(A,[[A.px,A.pz],[-20.5,-2.65],[-19.7,-2.65]],.8,Math.PI/2);yield nWF(()=>!K.rt,6);
  nwoDinerExit();if(NWO.did.park){yield* nTalk('foodBye');nwoGo('plane');}else nwoGo('choose');}
function nwoDinerExit(){const W=NWO.W;if(typeof camDip==='function')camDip();nArea('out');NWO.camSnap=true;nPlace(W.K,-17.6,-2.2,Math.PI/2);nPlace(W.A,-17.5,-2.85,Math.PI/2);NWO.shot='dinerOut';nwoFood(false);}
/* people inside the diner */
function nwoDinerPeople(){const W=NWO.W,fy=NWG.diner.fy;nPlace(W.Sv,-22.25,-.1,Math.PI);nDo(W.Sv,'idle');nPlace(W.Ck,-25.25,1.55,Math.PI);nDo(W.Ck,'idle');
  nPlace(W.P1,W.stools[1],-1.62,0);W.P1.seat=fy+.8;nDo(W.P1,'sit');}
/* the food on real plates: three bites of the main and the fruit, the drink, a napkin */
function nwoFood(on){const W=NWO.W,g=W.food;while(g.children.length){const c=g.children.pop();if(c.geometry)c.geometry.dispose();}if(!on)return;const G=DCG,fy=NWG.diner.fy,o=NWO.order,b=[],x=NWOD.px,z=NWOD.sz,y=fy+.77;
  dcPut(b,G.cyl,'#ffffff',x,y+.012,z,.17,.024,.17);dcPut(b,G.cyl,'#e9ecef',x,y+.026,z,.12,.006,.12);dcPut(b,G.cyl,'#ffffff',x+.02,y+.012,z+.42,.1,.02,.1);dcPut(b,G.box,'#c9ced4',x+.2,y+.01,z,.03,.01,.2);
  dcMesh(b,null,g);const items=[];const piece=(px,pz,fn)=>{const q=[];fn(q);const m=dcMesh(q,null,g);m.position.set(px,y+.034,pz);m.userData.home=new THREE.Vector3(px,y+.034,pz);items.push(m);};
  const M=[q=>{dcPut(q,G.cyl,'#d9a25a',0,.012,0,.05,.022,.05);dcPut(q,G.box,'#d9a25a',0,.012,0,.15,.02,.035);dcPut(q,G.box,'#d9a25a',-.04,.012,0,.03,.02,.09);dcPut(q,G.box,'#f2e28a',.02,.025,0,.02,.006,.02);},
    q=>{dcPut(q,G.sph,'#d59a3e',0,.02,0,.04,.022,.03);dcPut(q,G.sph,'#c98a32',.02,.025,.01,.018,.012,.016);},
    q=>{for(let i=0;i<5;i++)dcPut(q,G.tor,'#f2d77a',(i%3-1)*.012,.012+i*.006,(i%2)*.01,.04,.04,.12,Math.PI/2,0,i);dcPut(q,G.sph,'#c0392b',.0,.04,0,.012,.008,.012);},
    q=>{dcPut(q,G.box,'#e8c98a',0,.012,0,.09,.01,.07);dcPut(q,G.box,'#5aa83a',0,.021,0,.088,.006,.068);dcPut(q,G.box,'#e0a080',0,.027,0,.084,.006,.064);dcPut(q,G.box,'#e8c98a',0,.034,0,.09,.01,.07);}];
  const Fr=[q=>{dcPut(q,G.sph,'#d32f2f',0,.035,0,.038,.036,.038);dcPut(q,G.cyl,'#5a3a22',0,.075,0,.004,.02,.004);dcPut(q,G.sph,'#3a9a3a',.012,.075,0,.012,.004,.007);},
    q=>{for(let i=0;i<7;i++){const a=-.6+i*.2;dcPut(q,G.sph,'#f4d03f',Math.sin(a)*.08,.015,-Math.cos(a)*.08+.07,.02,.018,.022);}},
    q=>{dcPut(q,G.cone,'#f39c12',0,.016,0,.016,.12,.016,0,0,Math.PI/2);dcPut(q,G.sph,'#3a9a3a',.065,.016,0,.012,.01,.02);},
    q=>{dcPut(q,G.cyl,'#7fbf5a',0,.02,0,.008,.04,.008);for(let i=0;i<5;i++)dcPut(q,G.sphL,'#2e8b3e',Math.cos(i*1.26)*.018,.045,Math.sin(i*1.26)*.018,.02,.017,.02);},
    q=>{for(let i=0;i<3;i++){dcPut(q,G.cone,'#e53935',(i-1)*.03,.018,0,.017,.03,.017,Math.PI,0,0);dcPut(q,G.sphL,'#3a9a3a',(i-1)*.03,.034,0,.012,.004,.012);}}];
  const mi=M[o.m]||M[0];piece(x-.08,z-.06,mi);piece(x+.05,z-.08,mi);piece(x-.03,z+.08,mi);piece(x+.02,z+.42,Fr[o.f]||Fr[0]);
  const c=[];const dc=['#f8f8f2','#e8b33a','#cfe8ff'][o.d]||'#cfe8ff';dcPut(c,dcTp(1,.85,14),'#e8f4fa',0,.065,0,.04,.13,.04);dcPut(c,G.cyl,dc,0,.055,0,.033,.1,.033);dcPut(c,G.cyl,'#ff5a7a',.01,.15,0,.004,.12,.004,0,0,.2);
  const cup=dcMesh(c,null,g);cup.position.set(x+.02,y,z-.4);cup.userData.home=cup.position.clone();
  const n=[];dcPut(n,G.box,'#fafafa',0,.006,0,.12,.012,.12);const nap=dcMesh(n,null,g);nap.position.set(x-.05,y,z-.66);
  g.userData={items,cup,nap};}
/* a bite (or a sip): lean in, the hand takes it to the mouth, crunch; a bite is gone, the cup goes back */
function* nwoBite(it,cup){const K=NWO.W.K;if(!it)return;const t0=NWO.t,h=it.userData.home;nDo(K,'reach');nHand(K,cup?1:0,h.x,h.y+.05,h.z,1);yield nW(.5);nDo(K,'eat');
  const D=cup?1.6:1.1;while(NWO.t<t0+D){const u=ss(.5,1.0,NWO.t-t0)-(cup?ss(1.25,1.6,NWO.t-t0):0);K.head.getWorldPosition(nV);nV.y+=K.R*(cup?.1:.4);nV.addScaledVector(nV2.set(Math.sin(K.yaw),0,Math.cos(K.yaw)),K.R*1.15);
    nV3.copy(h).lerp(nV,u);if(cup)nV3.y-=.06*u;it.position.copy(nV3);K.hr[cup?1:0].T.set(nV3.x,nV3.y+(cup?.07:.02),nV3.z);if(cup&&!nQuiet()&&Math.abs(NWO.t-t0-1.05)<.02)tone(300,.25,'sawtooth',.04);yield nW(0);}
  if(cup)it.position.copy(h);else{it.visible=false;nCrunch();}nHandOff(K);yield nW(.35);}
function* nwoWipe(){const K=NWO.W.K,t0=NWO.t;while(NWO.t<t0+.9){const u=(NWO.t-t0)/.9,s=Math.sin(u*Math.PI*4);K.hip.getWorldPosition(nV3);nV3.y+=K.T*.55;nV3.addScaledVector(nV2.set(Math.sin(K.yaw),0,Math.cos(K.yaw)),.2);
    nV5.set(Math.cos(K.yaw),0,-Math.sin(K.yaw));nV4.copy(nV3).addScaledVector(nV5,.05*s);nHand(K,1,nV4.x,nV4.y,nV4.z,1);nV4.copy(nV3).addScaledVector(nV5,-.06);nHand(K,0,nV4.x,nV4.y-.02,nV4.z,1);yield nW(0);}
  if(!nQuiet())puff(.12,.25,2000);nHandOff(K);yield nW(.25);}
/* ---------- back to the plane ---------- */
function* nPhPlane(){const W=NWO.W,K=W.K,A=W.A;nReset();nArea('out');nSay('walkBack');NWO.shot='walk';let pts;
  if(K.px>-9.2)pts=NWR.parkToJ.concat([[-12,-10],[-11.6,-12.4]]);else pts=[[K.px,K.pz],[-14,-2.4],[-12,-5.2],[-12,-10],[-11.6,-12.4]];
  nPair(pts,1.1,Math.PI*.8);let sh=0;while(K.rt){if(!sh&&K.pz<-6){sh=1;NWO.shot='plane';}yield nW(.1);}K.post=null;nHandOff(K);nHandOff(A);
  nDo(K,'yay');yield* nTalk('atPlane',.4);nwoGo('end');}
function* nPhEnd(){NWO.fin=true;nBtns([]);confetti();try{snd.fanfare();}catch(e){}addStar(2);const id=NWO.id;yield nW(2.2);
  if(!NWO.on||NWO.id!==id)return;nwoFinish();}
function nwoFinish(){if(!NWO.on)return;if(NWO.from==='fly'&&nwoBackToFly())return;setMode('menu');}
/* back in the plane at Norwood with the "where next" choice (fly mode); false if that is not possible */
function nwoBackToFly(){try{if(typeof F==='undefined'||!F||!PL||F.dest!=='norwood'||typeof fgNwOffer!=='function')return false;NWO.from='';setMode('fly');
  $('pick').classList.add('hide');F.phase='fly';F.done=true;F.brake=true;F.v=0;levF.set(0);setFlyView('chase');Object.values(craft).forEach(c=>c.visible=c===PL);RINGS.forEach(r=>r.g.visible=false);
  const S=ACS[F.type],fx=Math.sin(F.yaw),fz=Math.cos(F.yaw);PL.position.set(F.x,F.alt+S.gh,F.z);cam.position.set(F.x-fx*S.cb,F.alt+S.cu,F.z-fz*S.cb);cam.lookAt(F.x,F.alt+S.gh,F.z);
  fgNwOffer(true);return true;}catch(e){console.error(e);return false;}}

/* ---------- the friends and the airfield, every frame ---------- */
function nwoBenchSit(){const O=NWO.W.O1;if(O.rt||NWO.sw.rider===O||O.seat!=null)return;if(Math.hypot(O.px-NWO.W.bench[0],O.pz-NWO.W.bench[1]-.15)<.2){O.seat=.47;nDo(O,'sitHi');}}
function nwoOthersInit(){const W=NWO.W,O1=W.O1,O2=W.O2,s=NWG.sand;O1.g.visible=O2.g.visible=true;
  /* the girl on the swing, the boy in the sandbox */nPlace(O1,NWG.swing[0]-.7,NWG.swing[1],0);O1.mv='';nDo(O1,'swing');O1.pre=nwoSwingRider;NWO.sw.rider=O1;NWO.sw.amp=.45;NWO.sw.a=0;
  nPlace(O2,s[0]-.55,s[1]+.45,Math.PI*.6);O2.seat=.22;O2.on='s';nDo(O2,'dig');}
function nwoAirfield(dt){const W=NWO.W;
  /* a little plane takes off along the runway, again and again */NWO.toff+=dt;const T=NWO.toff%28,p=W.toff;if(T<22){const v=T<15?T*T*.42:94.5+(T-15)*12.6,x=-120+v,alt=T<12?0:Math.pow(T-12,1.7)*1.3;p.visible=true;p.position.set(x,alt,-95);p.rotation.set(-Math.min(.18,alt*.02),Math.PI/2,0);p.userData.prop.rotation.z+=dt*40;}else p.visible=false;
  /* the windsock and the flag move in the breeze */W.sock.rotation.y=-.9+Math.sin(NWO.t*.5)*.12;W.sock.rotation.x=.15+Math.sin(NWO.t*1.3)*.05;
  const f=W.flagG.attributes.position,B=W.flagB;for(let i=0;i<f.count;i++){const x=B[i*3]+.95;f.setZ(i,Math.sin(x*3.2-NWO.t*5)*.12*x/1.9);}f.needsUpdate=true;
  /* the swing */const SW=NWO.sw;const tgt=SW.amp;SW.k=(SW.k||0)+dt*2.3;const cur=SW.ca==null?0:SW.ca;SW.ca=cur+(tgt-cur)*(1-Math.exp(-dt/1.4));SW.a=SW.ca*Math.sin(SW.k);W.swings[0].rotation.x=-SW.a;W.swings[1].rotation.x=Math.sin(NWO.t*.7)*.03;
  /* the seesaw */const SS=NWO.ss;SS.a+=(SS.tg-SS.a)*(1-Math.exp(-dt/.35));W.seesaw.rotation.z=SS.a;}
function nwoBlobs(){NWO.W.all.forEach(F=>{const b=F.blob;if(!F.g.visible){b.visible=false;return;}F.hip.getWorldPosition(nV);const gy=F.seat!=null?(F.on==='s'?.22:nwoGround(nV.x,nV.z)):(F.gsN==null?nwoGround(nV.x,nV.z):F.gsN);const h=nV.y-gy;b.visible=h<F.L*1.8&&!(F.on==='s'&&gy>.5);if(!b.visible)return;
  b.position.set(nV.x,gy+.012,nV.z);const s=F.L*.9;b.scale.set(s,s,1);b.material.opacity=clamp(1.5-h/F.L*.6,0,1);});}

/* ---------- the camera: each shot is a target; the camera glides there (cuts go through black) ---------- */
function nShot(P,L){const tl=innerWidth<innerHeight,tp=(a,b)=>tl?b:a,W=NWO.W,K=W.K,kp=K.g.position,kx=K.px,kz=K.pz;K.hip.getWorldPosition(nV3);const ky=nV3.y;
  switch(NWO.shot){
  case 'plane':P.set(tp(-5.6,-4.4),tp(2.3,2.9),tp(-15.6,-17.2));L.set(-13.4,1.3,-13.2);break;
  case 'walk':P.set(kx+tp(3.4,4.6),tp(2.5,3.1),kz+tp(4.2,6.0));L.set(kx-.4,.9,kz-.6);break;
  case 'reveal':P.set(tp(-3.8,-2.6),tp(2.4,3.0),tp(11.6,14.6));L.set(.4,1.8,0);break;
  case 'hub':P.set(tp(3.2,2.4),tp(2.6,3.3),tp(13.2,16.5));L.set(tp(2.6,2.0),1.6,0);break;
  case 'rampW':P.set(tp(2.6,3.2),tp(2.2,2.8),tp(9.0,11.0));L.set(-1.2,1.0,2.6);break;
  case 'ramp':P.set(tp(1.6,1.6),tp(2.0,2.6),tp(5.6,7.0));L.set(-2.0,Math.max(.8,ky-.1),kz-.6);break;
  case 'inside':P.set(tp(-.9,-.6),tp(2.9,3.1),tp(3.0,3.8));L.set(kx-.4,ky+.2,kz-.2);break;
  case 'porthole':P.set(-2.93,NWG.deck+1.36,.3);L.set(-3.02,NWG.deck+1.2,-6);break;
  case 'bridge':P.set(tp(.7,.7),tp(2.0,2.2),tp(3.6,4.6));L.set(.5,1.95,0);break;
  case 'tower':P.set(tp(5.6,6.2),tp(3.0,3.4),tp(5.0,6.4));L.set(kx,ky+.3,kz);break;
  case 'slide':P.set(tp(6.6,6.8),tp(2.4,2.9),tp(4.8,6.2));L.set(nL(kx,6.6,.4),Math.max(.6,ky*.7+.2),0);break;
  case 'spiralW':P.set(tp(3.6,3.8),tp(2.0,2.5),tp(6.4,8.2));L.set(1.4,1.0,1.6);break;
  case 'spiral':P.set(tp(3.2,3.2),tp(1.9,2.3),tp(4.6,6.0));L.set(1.4,Math.max(1.0,ky),1.3);break;
  case 'swingW':P.set(tp(9.0,8.6),tp(2.2,2.8),tp(3.6,5.8));L.set(14,1.0,-3.2);break;
  case 'swing':P.set(tp(9.6,9.0),tp(1.9,2.4),tp(-.2,1.6));L.set(13.6,1.05,-3.8);break;
  case 'seesawW':P.set(tp(13,13),tp(2.3,3.0),tp(11.2,13.2));L.set(14,.7,5.6);break;
  case 'seesaw':P.set(tp(14,14),tp(1.6,2.2),tp(9.8,11.8));L.set(14,.8,5.2);break;
  case 'sandW':P.set(tp(-2.2,-2.2),tp(2.2,2.8),tp(10.2,12.4));L.set(-5,.5,6.6);break;
  case 'sand':P.set(tp(-3.4,-3.6),tp(1.6,2.1),tp(8.4,9.6));L.set(-5.3,.35,6.1);break;
  case 'dinerOut':P.set(tp(-12.8,-12.4),tp(2.2,2.8),tp(.6,2.4));L.set(-18.5,1.6,-2.8);break;
  case 'dinerIn':P.set(-19.7,tp(2.2,2.4),-.5);L.set(-24.6,.9,-5.6);break;
  case 'booth':P.set(-24.0,tp(1.75,2.0),tp(-3.3,-2.6));L.set(-24.0,1.0,-7.2);break;
  case 'menu':P.set(-22.25,tp(1.95,2.2),tp(-6.75,-6.85));L.set(-24.9,.95,-6.95);break;
  case 'server':P.set(-22.0,tp(2.0,2.2),-5.4);L.set(-24.8,1.3,-1.5);break;
  case 'table':P.set(-23.3,tp(1.55,1.75),tp(-5.6,-5.2));L.set(-24.25,.85,-6.85);break;
  case 'register':P.set(-23.6,tp(1.75,2.0),tp(-4.2,-4.6));L.set(-21.5,1.05,-1.2);break;
  default:P.set(3,3,14);L.set(2,1.5,0);}}
function nSpring(p,v,t,dt,w){const e=Math.exp(-w*dt);nV3.copy(p).sub(t);nV2.copy(v).addScaledVector(nV3,w).multiplyScalar(dt);v.addScaledVector(nV2,-w).multiplyScalar(e);p.copy(t).addScaledVector(nV3.add(nV2),e);}
function nwoCam(dt){nShot(nTP,nTL);if(NWO.camSnap){NWO.camSnap=false;nCP.copy(nTP);nCL.copy(nTL);nCPv.set(0,0,0);nCLv.set(0,0,0);}else if(dt>0){nSpring(nCP,nCPv,nTP,dt,1.6);nSpring(nCL,nCLv,nTL,dt,2.0);}
  cam.position.copy(nCP);cam.up.set(0,1,0);cam.lookAt(nCL);}

/* ---------- every frame ---------- */
function nwoFx(){const W=NWO.W;W.sky.position.copy(cam.position);}
function nwoUpd(dt){if(!NWO.on||!NWO.built)return;NWO.t+=dt;nRun();nwoAirfield(dt);nwoMom();
  const W=NWO.W;for(let i=0;i<W.all.length;i++){const F=W.all[i];if(F.g.visible)nwoApply(F,dt);}
  if(NWO.W.O1.g.visible)nwoBenchSit();nwoBlobs();nwoCam(dt);nwoFx();}
function nwoScene(){if(!NWO.built)nwoBuild();return NWO.W.scene;}

/* the parked plane: the one the child just flew (a copy), or a little propeller plane */
function nwoPlane(){const W=NWO.W;if(NWO.plane){W.scene.remove(NWO.plane);NWO.plane=null;}let src=null,gh=1.55;
  try{if(NWO.from==='fly'&&typeof craft!=='undefined'&&typeof F!=='undefined'&&craft[F.type]){src=craft[F.type];gh=ACS[F.type].gh;}}catch(e){}
  if(!src){if(!NWO.prop&&typeof makeProp==='function'){NWO.prop=makeProp('#0a8fa0');}src=NWO.prop;gh=1.55;}if(!src)return;
  const ud=src.userData;src.userData={};let p;try{p=src.clone();}finally{src.userData=ud;}const ci=ud&&ud.ck?src.children.indexOf(ud.ck):-1;if(ci>=0&&p.children[ci])p.children[ci].visible=false;
  p.visible=true;p.position.set(0,gh,0);p.rotation.set(0,0,0);p.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(p);p.position.set(-17.5-(bb.max.x+bb.min.x)/2,gh,-13.2-bb.max.z);
  p.traverse(o=>{o.frustumCulled=false;});W.scene.add(p);NWO.plane=p;}

/* ---------- enter / leave ---------- */
function nwoEnter(){if(typeof dcFig!=='function')return;nwoBuild();nwoHud();NWO.on=true;NWO.id++;NWO.t=0;NWO.fin=false;NWO.sayEnd=0;NWO.btnK='?';NWO.area='';NWO.camSnap=true;NWO.done={};NWO.did={park:0,food:0};NWO.hubSaid=0;NWO.toff=0;
  NWO.sw={a:0,v:0,amp:0,k:0,ca:0,rider:null};NWO.ss={a:0,tg:0};clearTimeout(NWO.homeT);
  const W=NWO.W;W.all.forEach(F=>{F.post=null;F.rt=null;F.mv='';nDo(F,'idle');F.snap=true;F.ovr=null;nHandOff(F);F.g.visible=true;});W.castle.forEach(m=>m.visible=false);nwoFood(false);
  $('nwoHud').classList.remove('hide');nCapOff();nBtns([]);const cb=$('camb');NWO.camb=cb.classList.contains('hide');cb.classList.add('hide');
  try{if(AC&&eng)engine(0,200,0,40);}catch(e){}
  NWO.far0=cam.far;NWO.near0=cam.near;cam.near=.15;cam.far=400;cam.up.set(0,1,0);cam.updateProjectionMatrix();
  nwoPlane();nArea('out');nwoGo('start');nwoUpd(0);
  if(!NWO.compiled){NWO.compiled=true;const S=W.scene,hid=[];S.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true;}});try{renderer.compile(S,cam);}catch(e){}
    if(renderer.initTexture){const seen=new Set();S.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(m=>['map','aoMap','alphaMap'].forEach(k=>{const t=m[k];if(t&&t.isTexture&&!seen.has(t)){seen.add(t);try{renderer.initTexture(t);}catch(e){}}}));});}
    hid.forEach(o=>o.visible=false);}}
function nwoLeave(){NWO.on=false;NWO.id++;NWO.gen=null;NWO.w=null;NWO.next='';clearTimeout(NWO.homeT);nCapOff();nBtns([]);const h=$('nwoHud');if(h)h.classList.add('hide');const cb=$('camb');if(cb&&!NWO.camb)cb.classList.remove('hide');
  if(NWO.plane&&NWO.W){NWO.W.scene.remove(NWO.plane);NWO.plane=null;}cam.far=NWO.far0||16000;cam.updateProjectionMatrix();}
window.nwoDbg={NWO,NWG,NWOSAY,nwoSkip,nwoGo,tap(k){NWO.tapK=k;}};
