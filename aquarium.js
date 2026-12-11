'use strict';
/* =====================================================================
   THE AQUARIUM ON THE HARBOR (mode 'aquarium'): a HIDDEN outing.
   Found in the Subway: ride the Blue Line to AQUARIUM. While the doors are open a secret ticket pops up
   (subway.js ticket map, AQTKSAY / AQTKCAP below); tapping it starts this outing.
   The child and the grown-up come up the stairs onto the harbor waterfront (boats, the wharf, seagulls), walk past
   the seal pool to the aquarium doors, and go in. Inside: a dim blue hall around a giant round ocean tank with a
   ramp that spirals up it, and a penguin colony at its bottom. A staff member teaches the aquarium manners (quiet
   voices, gentle hands, walking feet). Then a picture MAP: the child picks where to go next: the giant ocean tank
   (sea turtles, sharks, rays, a school of fish, the coral reef, up the ramp to look down from the top), the
   penguins (count them, waddle like a penguin, they swim fast), the touch tank (two fingers, gentle: a ray, a crab,
   a sea star), the harbor seals outside (count them, feeding time, dive and pop up), the jellyfish glowing in the
   dark (squish to swim, pick the light colour) and the octopus (count eight arms, it changes colour and hides).
   After three the map also offers "go home". Never a fail state: with no taps the guide helps after a while, and the
   map picks for the child.
   People are the jointed figures from dance.js (dcFig, dcApply, DCPOSE), placed and walked like climb.js/museum.js.
   Everything is invented: no real aquarium names, brands, logos, people or famous animals.
   GRAPHICS: phones may have 16-bit depth, so no two parallel surfaces closer than ~10 cm (details are painted into
   textures or vertex colours), a tight near/far per area, transparent water and glass never write depth and have a
   fixed draw order, animated/instanced things are never frustum-culled, nothing allocates per frame.
   ===================================================================== */
const AQ={on:false,built:false,id:0,t:0,dt:0,gen:null,w:null,wv:undefined,tapK:null,sayEnd:0,btnK:'?',mapK:'?',seg:'',ex:null,choice:null,from:null,visited:{},nVis:0,
  snapNext:false,camSnap:true,shot:'o_station',fin:false,homeT:0,camb:false,compiled:false,far0:14000,near0:1,area:'',spkT:-9,spkP:new THREE.Vector3(),hot:[],idleN:0,lastTap:0,
  handsOn:false,handsStill:false,hold:false};
/* every spoken line, word for word: [picture, caption, spoken] (the voice builder reads this table) */
const AQN=n=>'<i class="num">'+n+'</i>';
const AQJELLY='<svg viewBox="0 0 40 40" width="1em" height="1em"><path d="M6 19a14 13 0 0 1 28 0c-3 2-5-1-7 1s-4-1-6 1-4-1-6 1-5-2-9-3z" fill="#c77dff"/><path d="M11 21c1 6-2 9 0 15M17 22c0 5 2 8 0 14M23 22c0 5-2 8 0 14M29 21c-1 6 2 9 0 15" stroke="#e0b0ff" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="15" cy="12" rx="4" ry="2.4" fill="#f3dcff"/></svg>';
const AQSAY={
  /* outside: the station, the harbor, the doors */
  aq:['🚇','Aquarium!','Aquarium! This is our stop. Up the stairs we go, and hold hands with Mom and Dad.'],
  harbor:['⚓','Boston Harbor','Look! This is Boston Harbor. The water goes all the way out to the big ocean.'],
  boats:['⛴️','Boats!','So many boats! A big ferry boat, a little tugboat, and a sailboat.'],
  gulls:['🐦','Tap a seagull!','Seagulls, flying over the water! Tap a seagull!'],
  gull2:['🐦','Squawk, squawk!','Squawk, squawk! The seagull says hello.'],
  door:['🐠','The aquarium!','Here it is! The aquarium. Tap the door to go in!'],
  /* inside: the giant ocean tank and the manners */
  wow:['🌊','The giant ocean tank!','Wow! Look at the giant ocean tank. It is as tall as a house, and full of sea animals!'],
  dim:['💙','Blue and dim','It is blue and dim in here, just like being under the sea.'],
  hello:['👋','Hello!','Hello! Welcome to the aquarium. I help take care of all the animals.'],
  rules:['☝️','Aquarium manners','Before we look, let us learn the aquarium manners.'],
  quiet:['🤫','Quiet voices','Use a quiet voice near the glass, so the fish do not get scared. Tap quiet voice!'],
  gentle:['🖐️','No tapping on the glass','Look with your eyes, and no tapping on the glass. Tap gentle hands!'],
  walk:['🚶','Walking feet','Walking feet, and hold hands. Tap walking feet!'],
  good:['⭐','Great listening!','Great listening! Now you are ready to see the animals.'],
  /* the map */
  map:['🗺️','Where shall we go?','Where shall we go first? Tap a picture!'],
  map2:['🗺️','Where next?','Where shall we go next? Tap a picture!'],
  map3:['🗺️','More, or go home?','Shall we see more animals, or go home? Tap a picture!'],
  auto:['🙂','Let us go this way!','I know! Let us go this way.'],
  go_tank:['🐢','The big tank!','The giant ocean tank! Up the ramp we go.'],
  go_peng:['🐧','The penguins!','The penguins! They are right down here.'],
  go_touch:['🖐️','The touch tank!','The touch tank! This way.'],
  go_seals:['🦭','The seals!','The seals! They live outside, by the front door.'],
  go_jelly:['🌙','The jellyfish!','The jellyfish! They live in a dark room.'],
  go_octo:['🐙','The octopus!','The octopus! It lives in the dark room too.'],
  go_home:['🏠','Time to go home','OK. Time to go home.'],
  help:['🤝','I will help','Let me help you.'],
  more:['🎨','Another colour!','Tap another colour!'],
  /* the giant ocean tank */
  t_in:['🌀','Round and round','The ramp goes round and round the tank. Up, up, up!'],
  t_turtle:['🐢','Tap the sea turtle!','Look, a big sea turtle! Tap the turtle!'],
  t_turtle2:['🐢','A sea turtle','The sea turtle has a hard shell, and flippers to swim.'],
  t_slow:['🐢','Fast or slow?','Does the turtle swim fast, or slow?'],
  t_slowY:['🐢','Slow!','Yes! Slow and steady. The turtle swims slowly.'],
  t_slowN:['🐢','Slow and steady','Look again. The turtle swims slowly. Slow and steady!'],
  t_shark:['🦈','Tap the shark!','Here comes a shark! Tap the shark!'],
  t_shark2:['🦈','A shark','Sharks swim and swim, all day long. Look at the big fin on its back!'],
  t_school:['🐠','A school of fish','So many fish swimming together. That is called a school of fish!'],
  t_col:['🎨','What colour?','What colour are those little fish?'],
  t_colY:['💛','Yellow!','Yes! Yellow fish!'],
  t_colN:['💛','They are yellow','Those little fish are yellow. Bright yellow!'],
  t_ray:['⬇️','A stingray','Look down low. A stingray, flat like a pancake. It flaps its fins like wings.'],
  t_reef:['🐠','The coral reef','And look at the coral reef. Pink, orange, and purple. The fish hide in the coral.'],
  t_up:['⬆️','Up to the top!','Let us walk up, up, up, to the top of the tank.'],
  t_top:['👀','Look down!','We are at the top! Look down into the water.'],
  t_breath:['🐢','Puff! A breath','Here comes the turtle, up to the top. Puff! Turtles breathe air, just like us.'],
  t_wave:['👋','Wave to the turtle','Wave to the turtle! Tap wave!'],
  t_bye:['👋','Bye bye, turtle!','Bye bye, turtle! Bye bye, sharks!'],
  /* the penguins */
  p_in:['🐧','Penguins!','Penguins! Lots and lots of penguins, at the bottom of the big tank.'],
  p_bw:['🎨','Black and white','Penguins are black and white. Black on the back, and white on the tummy.'],
  p_count:['👆','Count the penguins','How many penguins are on that rock? Let us count! Tap to count.'],
  p_five:['🐧','Five penguins!','Five penguins on the rock!'],
  p_waddle:['🐧','Waddle like a penguin!','On land, penguins waddle, waddle. Can you waddle like a penguin? Tap waddle!'],
  p_waddled:['🐧','Waddle, waddle!','Waddle, waddle, waddle! Great penguin walking!'],
  p_swim:['💦','Splash!','In the water, penguins swim so fast. Tap splash!'],
  p_zoom:['💨','Zoom!','Splash! Zoom, zoom! Look how fast it swims!'],
  p_bye:['👋','Bye bye, penguins!','Bye bye, penguins!'],
  /* the touch tank */
  h_in:['🖐️','The touch tank','This is the touch tank. Here we can touch some animals, very gently.'],
  h_two:['✌️','Two fingers, gentle','We touch with two fingers, gently, like this. Tap two fingers!'],
  h_ray:['🐟','A ray is coming!','A little ray is swimming over. Hold still, and touch its back, gently.'],
  h_soft:['😮','Smooth and soft','Ooh! The ray feels smooth and soft, and a little slippery.'],
  h_crab:['🦀','Tap the crab!','Look, a crab! Tap the crab!'],
  h_side:['🦀','Sideways!','Crabs walk sideways. Scuttle, scuttle! Crabs have pinchy claws, so we just look.'],
  h_star:['⭐','Count its arms','This is a sea star. Let us count its arms! Tap to count.'],
  h_star5:['⭐','Five arms!','Five arms! A sea star has five arms.'],
  h_wash:['🧼','Wash our hands','All done touching. Now we wash our hands. Tap wash!'],
  h_washed:['💧','Scrub, scrub!','Scrub, scrub, rinse! Clean hands!'],
  h_bye:['👋','Bye bye, ray!','Bye bye, little ray! Bye bye, crab!'],
  /* the harbor seals */
  s_in:['🦭','Harbor seals!','Out the front door, the harbor seals! They live in this pool.'],
  s_count:['👆','How many seals?','How many seals can you see? Tap to count!'],
  s_three:['🦭','Three seals!','Three seals!'],
  s_whisk:['🦭','Long whiskers','Seals have long whiskers. They use them to feel for fish in the water.'],
  s_feed:['🐟','Feeding time!','It is feeding time! Tap the fish to give a seal its lunch!'],
  s_more:['🐟','Another fish!','Another fish! Tap the fish!'],
  s_gulp:['😋','Gulp!','Gulp! Yum yum!'],
  s_dive:['⬇️','Dive down!','Seals hold their breath, and dive way down deep. Tap dive!'],
  s_down:['💦','Down, down, down','Down, down, down. Look at the bubbles!'],
  s_up:['⬆️','Pop up!','Now tap up, and the seal pops up!'],
  s_peek:['🦭','Peekaboo!','Peekaboo! The seal pops up to say hello.'],
  s_bye:['👋','Bye bye, seals!','Bye bye, seals!'],
  /* the jellyfish */
  j_in:[AQJELLY,'Jellyfish, glowing','Shh. It is dark in here. Look, jellyfish, glowing!'],
  j_soft:['💧','No bones','Jellyfish have no bones. They are soft and squishy, like jelly!'],
  j_squish:['💨','Tap squish!','They swim by squeezing. Squish, squish! Tap squish!'],
  j_squished:[AQJELLY,'Squish, squish!','Squish, squish! Up they go!'],
  j_col:['🎨','Pick a colour!','Tap a colour to change the light!'],
  j_pink:['💗','Pink!','Pink jellyfish!'],
  j_blue:['💙','Blue!','Blue jellyfish!'],
  j_purple:['💜','Purple!','Purple jellyfish!'],
  j_sting:['🚫','Look, do not touch','Jellyfish can sting, so we look with our eyes, and never touch.'],
  j_bye:['👋','Bye bye, jellyfish!','Bye bye, jellyfish!'],
  /* the octopus */
  o_in:['🐙','An octopus!','Look! An octopus, coming out of the rocks.'],
  o_count:['👆','Count the arms','An octopus has lots of arms. Let us count them! Tap to count.'],
  o_eight:['🐙','Eight arms!','Eight arms! An octopus has eight arms.'],
  o_col:['🎨','It changes colour!','An octopus can change colour! Tap a colour.'],
  o_red:['❤️','Red!','A red octopus!'],
  o_white:['🤍','White!','A white octopus!'],
  o_spot:['🟤','Spots!','A spotty octopus!'],
  o_hide:['🙈','Tap hide!','Octopuses are very good at hiding. Tap hide!'],
  o_where:['❓','Where did it go?','It went into the rocks, and turned the colour of the rocks! Where is it? Tap peekaboo!'],
  o_peek:['🐙','Peekaboo!','Peekaboo! There it is!'],
  o_bye:['👋','Bye bye, octopus!','Bye bye, octopus!'],
  /* counting */
  n1:[AQN(1),'One!','One!'],n2:[AQN(2),'Two!','Two!'],n3:[AQN(3),'Three!','Three!'],n4:[AQN(4),'Four!','Four!'],
  n5:[AQN(5),'Five!','Five!'],n6:[AQN(6),'Six!','Six!'],n7:[AQN(7),'Seven!','Seven!'],n8:[AQN(8),'Eight!','Eight!'],
  /* goodbye */
  end:['🎉','What a fun day!','Yay! What a fun day at the aquarium! Bye bye, sea animals!']};
/* the secret ticket at Aquarium station (subway.js): the conductor's line and its caption */
const AQTKSAY='Aquarium! The aquarium is right up the stairs, by the harbor. A secret ticket to the aquarium. Tap it!';
const AQTKCAP='An aquarium ticket!';
/* the big buttons: key -> [picture, word] */
const AQDOT=(c,x)=>'<i class="dot" style="background:'+c+(x||'')+'"></i>';
const AQBTN={door:['🚪','Go in!'],gull:['🐦','Seagull'],quiet:['🤫','Quiet voice'],gentle:['🖐️','Gentle hands'],walk:['🚶','Walking feet'],count:['👆','Count'],
  turtle:['🐢','Turtle'],shark:['🦈','Shark'],slow:['🐢','Slow'],fast:['🐇','Fast'],yellow:[AQDOT('#ffd23f'),'Yellow'],blue:[AQDOT('#2f7fe0'),'Blue'],wave:['👋','Wave'],
  waddle:['🐧','Waddle'],splash:['💦','Splash'],two:['✌️','Two fingers'],crab:['🦀','Crab'],wash:['🧼','Wash'],fish:['🐟','Fish'],dive:['⬇️','Dive'],up:['⬆️','Up'],
  squish:['💨','Squish'],pink:[AQDOT('#ff6fb5'),'Pink'],purple:[AQDOT('#9a5cf0'),'Purple'],red:[AQDOT('#d8452e'),'Red'],white:[AQDOT('#f4efe6'),'White'],
  spot:[AQDOT('#c8743c',';background-image:radial-gradient(circle at 30% 35%,#5a2a12 0 4px,transparent 5px),radial-gradient(circle at 68% 60%,#5a2a12 0 5px,transparent 6px),radial-gradient(circle at 40% 75%,#5a2a12 0 3px,transparent 4px)'),'Spots'],
  hide:['🙈','Hide'],peek:['👀','Peekaboo']};
/* the map: the exhibits the child can pick */
const AQEX=[['tank','🐢','Big tank'],['peng','🐧','Penguins'],['touch','🖐️','Touch tank'],['seals','🦭','Seals'],['jelly',AQJELLY,'Jellyfish'],['octo','🐙','Octopus']];
const AQEXK=AQEX.map(e=>e[0]);

/* ---------- places ----------
   out: the harbor plaza around x=0 (station kiosk west, aquarium building north, seal pool, water east and south)
   main: the big round hall at x=200 (giant tank in the middle, penguin pool around its foot, the spiral ramp, the top deck)
   touch: the touch tank room at x=300;  dark: the dark room at x=400 (jellyfish columns at the back, octopus tank on the right) */
const AQHX=200,AQTR=5.0,AQWY=6.6,AQDY=7.0,AQTB=-1.4,AQPW=-.35,AQPR=9.5;
const AQR0=200*Math.PI/180,AQRT=2.5*Math.PI,AQDEC0=AQR0+AQRT,AQDECL=200*Math.PI/180;   /* the ramp: start angle and turn; the top deck: start and length */
const AQSP={x:12.5,z:2.5,a:4.5,b:2.6};   /* the seal pool (an ellipse in the plaza) */
const AQTK={x:300,z:-.95,a:2.1,b:1.2,rim:.15,h:.42,wy:.36,fy:.12};   /* the touch tank */

/* ---------- small helpers (nothing per frame allocates) ---------- */
const aqV=new THREE.Vector3(),aqV2=new THREE.Vector3(),aqV3=new THREE.Vector3(),aqV4=new THREE.Vector3(),aqV5=new THREE.Vector3(),aqV6=new THREE.Vector3(),
  aqQ=new THREE.Quaternion(),aqQ2=new THREE.Quaternion(),aqM=new THREE.Matrix4(),aqM2=new THREE.Matrix4(),aqE=new THREE.Euler(0,0,0,'YXZ'),aqS=new THREE.Vector3(),aqP2=new THREE.Vector3(),
  aqA0=new THREE.Vector3(),aqB0=new THREE.Vector3(),aqC0=new THREE.Vector3(),aqA1=new THREE.Vector3(),aqB1=new THREE.Vector3(),aqC1=new THREE.Vector3(),
  aqCP=new THREE.Vector3(),aqCL=new THREE.Vector3(),aqCPv=new THREE.Vector3(),aqCLv=new THREE.Vector3(),aqTP=new THREE.Vector3(),aqTL=new THREE.Vector3(),aqSc=new THREE.Vector3(),aqCol=new THREE.Color();
const aqL=(a,b,k)=>a+(b-a)*k;
function aqRng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function aqQuiet(){return (window.__warp||1)>2||!AC||(typeof muted!=='undefined'&&muted);}
function aqWrap(a){a=(a+Math.PI)%6.2832;if(a<0)a+=6.2832;return a-Math.PI;}
function aqDip(){if(typeof camDip==='function')camDip();}
const AQU={t:{value:0},hi:{value:-9},spot:{value:0}};     /* shader clock; the octopus arm being counted; octopus spots */
const aqF=n=>{const s=(+n).toFixed(4);return s.indexOf('.')<0?s+'.0':s;};
/* a point on a circle around the hall centre: angle th (0 = +x, grows toward +z), radius r */
function aqPol(th,r){return [AQHX+r*Math.cos(th),r*Math.sin(th)];}
function aqAng(x,z){return Math.atan2(z,x-AQHX);}
/* the spiral ramp: centre line radius and floor height at u (0 bottom .. 1 top) */
function aqRampR(u){return u<.22?10.6:u<.42?aqL(10.6,6.3,ss(.22,.42,u)):6.3;}
function aqRampY(u){return .12+clamp(u,0,1)*(AQDY-.12);}
function aqRampTh(u){return AQR0+u*AQRT;}
/* height of the walkway at a floor point near the ramp: lap 0 is the first turn, lap 1 the last quarter turn and the deck */
function aqRampU(x,z,lap){const d=((aqAng(x,z)-AQR0)%6.2832+6.2832)%6.2832;return (d+lap*6.2832)/AQRT;}
function aqMidY(x,z){return aqRampY(aqRampU(x,z,0));}
function aqTopY(x,z){const u=aqRampU(x,z,1);return u>=1||u<.75?AQDY:aqRampY(u);}
/* walking points along the ramp, from u0 to u1, at radius offset dr from the centre line */
function aqRampPts(u0,u1,dr,n){const P=[];n=n||10;for(let i=0;i<=n;i++){const u=aqL(u0,u1,i/n),p=aqPol(aqRampTh(u),aqRampR(u)+dr);P.push(p);}return P;}
function aqArcPts(th0,th1,r,n){const P=[];n=n||8;for(let i=0;i<=n;i++)P.push(aqPol(aqL(th0,th1,i/n),r));return P;}
/* the yaw that faces from (x,z) toward (tx,tz) (front of a figure is +z) */
function aqYaw(x,z,tx,tz){return Math.atan2(tx-x,tz-z);}

/* ---------- sounds ---------- */
function aqPop(){if(aqQuiet())return;tone(660,.08,'sine',.1);tone(990,.12,'sine',.08,.06);}
function aqChime(){if(aqQuiet())return;[1047,1319,1568].forEach((f,i)=>tone(f,.35,'sine',.06,i*.09));}
function aqSquawk(){if(aqQuiet())return;for(let i=0;i<2;i++){tone(1250,.16,'sawtooth',.06,i*.24);tone(900,.2,'square',.035,i*.24+.03);}}
function aqSplash(big){if(aqQuiet())return;puff(big?.35:.22,big?.9:.55,900);puff(.12,.4,2600);}
function aqBlub(){if(aqQuiet())return;for(let i=0;i<4;i++)tone(300+i*90+Math.random()*60,.08,'sine',.07,i*.11);}
function aqPuff(){if(aqQuiet())return;puff(.25,.6,700);}
function aqGulp(){if(aqQuiet())return;tone(220,.12,'sine',.12);tone(160,.16,'sine',.1,.1);}
function aqScrub(){if(aqQuiet())return;for(let i=0;i<5;i++)puff(.08,.12,2400+Math.random()*800);}
function aqHorn(){if(aqQuiet())return;tone(110,1.4,'sawtooth',.07);tone(165,1.4,'sawtooth',.04);}

/* =====================================================================
   TEXTURES (painted once on canvases), BAKING, SHADER TOUCHES
   ===================================================================== */
const aqEX=new THREE.Euler();
const aqCC={};function aqC(h){return aqCC[h]||(aqCC[h]=C(h));}
/* like dcBake, but a part's colour may be a function of the point on the unit shape (painted patterns: penguin bellies, seal spots) */
function aqBake(bag){let n=0;const gs=bag.map(p=>{const g=p[0].index?p[0].toNonIndexed():p[0].clone();if(typeof p[1]==='function')g.userData.src=g.attributes.position.array.slice();
    aqM.compose(aqV.set(p[2],p[3],p[4]),aqQ.setFromEuler(aqEX.set(p[8],p[9],p[10])),aqSc.set(p[5],p[6],p[7]));g.applyMatrix4(aqM);n+=g.attributes.position.count;return g;});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
  gs.forEach((g,i)=>{const k=g.attributes.position.count,f=bag[i][1],s=g.userData.src;pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);
    for(let j=0;j<k;j++){const c=typeof f==='function'?aqC(f(s[j*3],s[j*3+1],s[j*3+2])):aqC(f);col[(o+j)*3]=c.r;col[(o+j)*3+1]=c.g;col[(o+j)*3+2]=c.b;}o+=k;g.dispose();});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('color',new THREE.BufferAttribute(col,3));G.computeBoundingSphere();return G;}
function aqMesh(bag,mat,parent){const m=new THREE.Mesh(aqBake(bag),mat||DCG.lit);if(parent)parent.add(m);return m;}
function aqStd(o){return new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0},o));}
function aqPlane(g,mat,w,h,x,y,z,rx,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0);g.add(m);return m;}
function aqNoise(c,w,h,n,a,seed){const r=aqRng(seed||3);for(let i=0;i<n;i++){c.fillStyle=(r()<.5?'rgba(0,0,0,':'rgba(255,255,255,')+(r()*a)+')';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*3);}}
/* caustics: the bright net of light that dances on the bottom of sunny water (tileable Voronoi edges) */
function aqCaustCanvas(){const S=128,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),im=g.createImageData(S,S),d=im.data,r=aqRng(17),P=[];
  for(let i=0;i<18;i++)P.push([r()*S,r()*S]);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){let d1=1e9,d2=1e9;for(let i=0;i<P.length;i++)for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const dx=P[i][0]+ox*S-x,dy=P[i][1]+oy*S-y,q=dx*dx+dy*dy;if(q<d1){d2=d1;d1=q;}else if(q<d2)d2=q;}
    const e=Math.sqrt(d2)-Math.sqrt(d1),v=Math.max(0,Math.min(255,255*Math.exp(-e*.55)*1.15)),j=(y*S+x)*4;d[j]=v*.75;d[j+1]=v*.95;d[j+2]=v;d[j+3]=255;}
  g.putImageData(im,0,0);return c;}
let AQCAUST=null;
function aqCaust(rx,ry){if(!AQCAUST)AQCAUST=aqCaustCanvas();const t=new THREE.CanvasTexture(AQCAUST);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);AQ.W.caust.push(t);return t;}
function aqSkyTex(){return cvs(64,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3f7fd0');g.addColorStop(.38,'#86b8ea');g.addColorStop(.5,'#d8eaf6');g.addColorStop(.56,'#eef4f6');g.addColorStop(1,'#8aa6b8');c.fillStyle=g;c.fillRect(0,0,w,h);});}
function aqHarborTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#3f6f86';c.fillRect(0,0,w,h);const r=aqRng(21);for(let i=0;i<700;i++){const x=r()*w,y=r()*h,l=6+r()*22;c.strokeStyle=r()<.55?'rgba(220,240,255,'+(.08+r()*.16)+')':'rgba(10,40,60,'+(.1+r()*.15)+')';c.lineWidth=1+r()*1.6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-2,x+l,y);c.stroke();}});}
function aqPaveTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#a8a296';c.fillRect(0,0,w,h);const r=aqRng(5);for(let j=0;j<8;j++)for(let i=0;i<4;i++){const x=i*64+(j%2)*32,y=j*32,k=r();c.fillStyle=['#b4ad9f','#9f998d','#aca598','#bab3a5','#a39c90'][(k*5)|0];c.fillRect(x+1,y+1,62,30);c.fillRect(x+1-256,y+1,62,30);}aqNoise(c,w,h,1800,.06,8);});}
function aqBrickTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#7a6a5e';c.fillRect(0,0,w,h);const r=aqRng(9);for(let j=0;j<16;j++)for(let i=-1;i<9;i++){const x=i*32+(j%2)*16,y=j*16;c.fillStyle=['#8a4a3a','#7a4234','#955440','#6f3e32','#8a5a48'][(r()*5)|0];c.fillRect(x+1,y+1,30,14);}});}
function aqGraniteTex(){return cvs(256,128,(c,w,h)=>{c.fillStyle='#8f8c86';c.fillRect(0,0,w,h);aqNoise(c,w,h,3000,.12,4);c.fillStyle='rgba(0,0,0,.18)';for(let x=0;x<w;x+=64)c.fillRect(x,0,2,h);c.fillRect(0,h/2,w,2);});}
/* the aquarium front: concrete, a band of blue glass, the sign, glass doors (x in metres from the left edge, 28 m wide, 12 m tall) */
function aqFacadeTex(){return cvs(2048,1024,(c,w,h)=>{const px=w/28,py=h/12,X=x=>x*px,Y=y=>h-y*py;
  c.fillStyle='#8d9196';c.fillRect(0,0,w,h);aqNoise(c,w,h,9000,.07,12);c.fillStyle='rgba(0,0,0,.12)';for(let x=0;x<28;x+=2.8)c.fillRect(X(x),0,3,h);for(let y=0;y<12;y+=1.5)c.fillRect(0,Y(y),w,2);
  /* the glass band and the big wave mural above it */
  const g=c.createLinearGradient(0,Y(7.2),0,Y(4.2));g.addColorStop(0,'#2b5f8a');g.addColorStop(1,'#12324e');c.fillStyle=g;c.fillRect(X(.6),Y(7.2),X(26.8),Y(4.2)-Y(7.2));
  c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=3;for(let x=.6;x<27.4;x+=1.4){c.beginPath();c.moveTo(X(x),Y(7.2));c.lineTo(X(x),Y(4.2));c.stroke();}
  c.fillStyle='rgba(190,230,255,.18)';for(let i=0;i<9;i++){c.beginPath();c.moveTo(X(1+i*3),Y(7.1));c.lineTo(X(2.2+i*3),Y(7.1));c.lineTo(X(.6+i*3),Y(4.3));c.lineTo(X(-.6+i*3),Y(4.3));c.fill();}
  /* the sign */
  c.fillStyle='#0f3a66';c.fillRect(X(5),Y(10.9),X(18),Y(8.2)-Y(10.9));c.fillStyle='#ffffff';c.font='bold '+(py*1.45|0)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('HARBOR AQUARIUM',X(15.2),Y(9.55));
  /* a little wave and fish mark */
  c.save();c.translate(X(6.6),Y(9.55));c.fillStyle='#4fc3f7';c.beginPath();c.arc(0,0,py*.95,0,6.283);c.fill();c.fillStyle='#ffffff';c.beginPath();c.moveTo(-py*.6,py*.1);c.quadraticCurveTo(-py*.1,-py*.6,py*.45,py*.05);c.quadraticCurveTo(-py*.1,py*.55,-py*.6,py*.1);c.fill();c.beginPath();c.moveTo(py*.4,0);c.lineTo(py*.75,-py*.32);c.lineTo(py*.75,py*.32);c.fill();c.restore();
  /* the doors (centre at 13.65 m) */
  const dx=13.65;c.fillStyle='#5f6368';c.fillRect(X(dx-2.1),Y(3.3),X(4.2),Y(0)-Y(3.3));
  for(let i=0;i<3;i++){const x0=dx-1.95+i*1.32;const gg=c.createLinearGradient(0,Y(3.1),0,Y(0));gg.addColorStop(0,'#5d8fb5');gg.addColorStop(.5,'#203a52');gg.addColorStop(1,'#0e1c28');c.fillStyle=gg;c.fillRect(X(x0),Y(3.1),X(1.2),Y(0)-Y(3.1));c.fillStyle='#c9cdd2';c.fillRect(X(x0+.55),Y(1.5),X(.1),py*.08);}
  c.fillStyle='#ffd23f';c.font='bold '+(py*.42|0)+'px sans-serif';c.fillText('WELCOME',X(dx),Y(3.0)-py*.0);});}
function aqKioskTex(){return cvs(512,128,(c,w,h)=>{c.fillStyle='#003da5';c.fillRect(0,0,w,h);c.fillStyle='#ffffff';c.fillRect(0,h-14,w,6);c.font='bold 64px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('AQUARIUM',w/2,h/2-6);});}
function aqSkylineTex(){return cvs(2048,256,(c,w,h)=>{c.clearRect(0,0,w,h);const r=aqRng(77),base=h-10;
  for(let i=0;i<70;i++){const x=r()*w,bw=20+r()*60,bh=30+r()*(r()<.2?200:110);c.fillStyle=['#7d8ea0','#8796a6','#6f8094','#95a2b0','#a3aebb'][(r()*5)|0];c.fillRect(x,base-bh,bw,bh);c.fillStyle='rgba(255,255,255,.22)';for(let yy=base-bh+6;yy<base-4;yy+=8)for(let xx=x+3;xx<x+bw-4;xx+=7)if(r()<.5)c.fillRect(xx,yy,3,4);}
  c.fillStyle='#6a7a68';c.fillRect(0,base,w,h-base);});}
function aqHallTex(){return cvs(2048,256,(c,w,h)=>{c.fillStyle='#14202c';c.fillRect(0,0,w,h);aqNoise(c,w,h,6000,.05,3);c.fillStyle='rgba(0,0,0,.25)';for(let x=0;x<w;x+=128)c.fillRect(x,0,3,h);
  /* small wall tanks (their glow is in the emissive copy) */
  for(let i=0;i<16;i++){const x=i*128+22,y=180;c.fillStyle='#0c1218';c.fillRect(x-4,y-4,92,60);const g=c.createLinearGradient(0,y,0,y+52);g.addColorStop(0,'#5fc8f0');g.addColorStop(1,'#1a5a8a');c.fillStyle=g;c.fillRect(x,y,84,52);}});}
function aqHallEmi(){return cvs(2048,256,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);const r=aqRng(31);for(let i=0;i<16;i++){const x=i*128+22,y=180;const g=c.createLinearGradient(0,y,0,y+52);g.addColorStop(0,'#3aa8d8');g.addColorStop(1,'#0a3050');c.fillStyle=g;c.fillRect(x,y,84,52);
  for(let k=0;k<6;k++){c.fillStyle=['#ffd23f','#ff8a3a','#ff5fa8','#7fe0ff','#ffffff'][(r()*5)|0];const fx=x+8+r()*68,fy=y+8+r()*36;c.beginPath();c.ellipse(fx,fy,5,3,0,0,6.283);c.fill();c.beginPath();c.moveTo(fx-4,fy);c.lineTo(fx-9,fy-3);c.lineTo(fx-9,fy+3);c.fill();}
  c.fillStyle='#1a4a2a';for(let k=0;k<5;k++)c.fillRect(x+6+k*16,y+40-r()*10,4,52-40+r()*10);}});}
function aqTerrTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#232a33';c.fillRect(0,0,w,h);const r=aqRng(13);for(let i=0;i<2600;i++){c.fillStyle=['#3a4450','#2c343e','#4a5560','#1c2229'][(r()*4)|0];c.fillRect(r()*w,r()*h,1+r()*3,1+r()*3);}});}
function aqCeilTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#0b1118';c.fillRect(0,0,w,h);const g=c.createRadialGradient(w/2,h/2,8,w/2,h/2,w*.32);g.addColorStop(0,'rgba(200,236,255,1)');g.addColorStop(.45,'rgba(120,190,230,.55)');g.addColorStop(1,'rgba(20,40,60,0)');c.fillStyle=g;c.fillRect(0,0,w,h);});}
function aqShellTex(){return cvs(256,128,(c,w,h)=>{c.fillStyle='#5a4a26';c.fillRect(0,0,w,h);const r=aqRng(6);
  for(let j=0;j<5;j++)for(let i=0;i<9;i++){const x=i*30+(j%2)*15,y=j*26+2;c.fillStyle=['#7a6230','#6e5a2a','#86703a','#735f2e'][(r()*4)|0];c.beginPath();for(let k=0;k<6;k++){const a=k/6*6.283;c.lineTo(x+Math.cos(a)*13,y+Math.sin(a)*12);}c.closePath();c.fill();c.strokeStyle='#3a2e16';c.lineWidth=2;c.stroke();}
  c.fillStyle='#d8c89a';c.fillRect(0,h*.86,w,h*.14);});}
function aqShaftTex(){return cvs(64,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
  const g2=c.createLinearGradient(0,0,w,0);g2.addColorStop(0,'rgba(0,0,0,1)');g2.addColorStop(.3,'rgba(0,0,0,0)');g2.addColorStop(.7,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,1)');c.globalCompositeOperation='destination-out';c.fillStyle=g2;c.fillRect(0,0,w,h);});}
function aqBubTex(){return cvs(64,64,c=>{c.strokeStyle='rgba(235,250,255,.95)';c.lineWidth=5;c.beginPath();c.arc(32,32,22,0,6.283);c.stroke();c.fillStyle='rgba(220,245,255,.25)';c.beginPath();c.arc(32,32,20,0,6.283);c.fill();c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.arc(24,24,6,0,6.283);c.fill();});}
function aqDotTex(){return cvs(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,240,180,.9)');g.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});}
function aqBlobTex(){return cvs(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});}
function aqMuralTex(){return cvs(2048,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5fb6e0');g.addColorStop(.6,'#2a7ab0');g.addColorStop(1,'#1a4f7a');c.fillStyle=g;c.fillRect(0,0,w,h);const r=aqRng(44);
  c.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<12;i++){c.beginPath();c.moveTo(r()*w,0);c.lineTo(r()*w+80,0);c.lineTo(r()*w,h*.8);c.fill();}
  for(let i=0;i<34;i++){const x=r()*w,y=h*.15+r()*h*.55,s=10+r()*22,col=['#ffd23f','#ff8a3a','#ff5fa8','#7fe0ff','#ffffff','#9aff7a'][(r()*6)|0];c.fillStyle=col;c.beginPath();c.ellipse(x,y,s,s*.55,0,0,6.283);c.fill();c.beginPath();c.moveTo(x-s*.8,y);c.lineTo(x-s*1.5,y-s*.5);c.lineTo(x-s*1.5,y+s*.5);c.fill();c.fillStyle='#1a1a1a';c.beginPath();c.arc(x+s*.5,y-s*.12,s*.12,0,6.283);c.fill();}
  for(let i=0;i<40;i++){const x=r()*w,hh=40+r()*120;c.strokeStyle=['#2f8a4a','#3fa05a','#5a8a2a'][(r()*3)|0];c.lineWidth=6+r()*6;c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+(r()-.5)*60,h-hh/2,x+(r()-.5)*30,h-hh);c.stroke();}
  c.fillStyle='#d8c08a';c.fillRect(0,h-26,w,26);});}
function aqRockTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#4a4840';c.fillRect(0,0,w,h);const r=aqRng(8);for(let i=0;i<220;i++){c.fillStyle=['#5a5648','#3e3c35','#6a6454','#52503f','#2e2c28'][(r()*5)|0];c.beginPath();c.ellipse(r()*w,r()*h,6+r()*26,5+r()*18,r()*3,0,6.283);c.fill();}aqNoise(c,w,h,2500,.1,2);});}
function aqSpotTex(){return cvs(128,128,(c,w,h)=>{c.fillStyle='#ffffff';c.fillRect(0,0,w,h);const r=aqRng(15);for(let i=0;i<46;i++){c.fillStyle='rgba(90,40,18,'+(.55+r()*.4)+')';c.beginPath();c.ellipse(r()*w,r()*h,3+r()*7,3+r()*6,r()*3,0,6.283);c.fill();}});}
function aqGlowTex(){return cvs(32,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#05070c');g.addColorStop(.55,'#2a3040');g.addColorStop(1,'#ffffff');c.fillStyle=g;c.fillRect(0,0,w,h);});}
function aqBackTex(){return cvs(16,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#7cc8ee');g.addColorStop(.35,'#2f8ac0');g.addColorStop(1,'#0c3c66');c.fillStyle=g;c.fillRect(0,0,w,h);});}

/* ---------- small vertex-shader touches: wiggling fish tails, flapping ray fins and gull wings, octopus arms ----------
   The phase of each animal comes from where it is (instanceMatrix), so a whole school wiggles out of step. */
const AQPH='\n#ifdef USE_INSTANCING\nfloat aqPh=instanceMatrix[3].x*1.3+instanceMatrix[3].z*.7+instanceMatrix[3].y*2.1;\n#else\nfloat aqPh=0.0;\n#endif\n';
function aqWig(mat,kind,A,K,F,S){const f=aqF;let code='';
  if(kind==='fish')code='transformed.x+=sin(uAqT*'+f(F)+'+aqPh-transformed.z*'+f(K)+')*'+f(A)+'*clamp(-transformed.z*'+f(S)+'+0.25,0.0,1.0);';
  if(kind==='ray')code='{float ax=abs(transformed.x);transformed.y+=sin(uAqT*'+f(F)+'+aqPh-ax*'+f(K)+')*'+f(A)+'*ax*ax;}';
  if(kind==='gull')code='{float ax=max(0.0,abs(transformed.x)-0.06);transformed.y+=sin(uAqT*'+f(F)+'+aqPh)*'+f(A)+'*ax;}';
  if(kind==='jelly')code='{float k=0.5+0.5*sin(uAqT*'+f(F)+'+aqPh);float sq=clamp(transformed.y*8.0+0.2,0.0,1.0);transformed.xz*=1.0+'+f(A)+'*(k-0.5)*sq;transformed.y*=1.0-'+f(A)+'*0.6*(k-0.5);transformed.x+=sin(uAqT*1.3+aqPh+transformed.y*9.0)*0.02*(1.0-sq);}';
  mat.onBeforeCompile=sh=>{sh.uniforms.uAqT=AQU.t;sh.vertexShader='uniform float uAqT;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>'+AQPH+code);};
  mat.customProgramCacheKey=()=>'aq|'+kind+'|'+A+'|'+K+'|'+F+'|'+S;return mat;}

/* =====================================================================
   OUTSIDE: Aquarium station, the plaza on the wharf, the harbor, the seal pool, the aquarium front
   ===================================================================== */
function aqEll(cx,cy,a,b,hole){const p=hole?new THREE.Path():new THREE.Shape();p.absellipse(cx,cy,a,b,0,Math.PI*2,false,0);return p;}
/* an elliptical ring standing on the ground (shape plane is x, -z), from y0 up to y1 */
function aqRingSolid(g,mat,cx,cz,a0,b0,a1,b1,y0,y1){const s=aqEll(cx,-cz,a1,b1);s.holes.push(aqEll(cx,-cz,a0,b0,true));const geo=new THREE.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false,curveSegments:56});
  const m=new THREE.Mesh(geo,mat);m.rotation.x=-Math.PI/2;m.position.y=y0;g.add(m);return m;}
function aqEllFlat(g,mat,cx,cz,a,b,y){const m=new THREE.Mesh(new THREE.ShapeGeometry(aqEll(cx,-cz,a,b),48),mat);m.rotation.x=-Math.PI/2;m.position.y=y;g.add(m);return m;}
function aqBoatGeo(k){const G=DCG,b=[];
  if(k==='ferry'){dcPut(b,G.box,'#f4f4f0',0,.5,0,4.2,1.4,13);dcPut(b,G.box,'#1f4f8f',0,.05,0,4.25,.5,13.05);dcPut(b,G.cone,'#f4f4f0',0,.5,7.4,2.1,1.8,1.4,Math.PI/2,0,0);
    dcPut(b,G.box,'#e9ecef',0,1.75,-.8,3.6,1.1,8.5);dcPut(b,G.box,'#26323c',0,1.8,-.8,3.66,.55,8.2);dcPut(b,G.box,'#e9ecef',0,2.75,1.2,2.4,.9,3);dcPut(b,G.box,'#26323c',0,2.85,1.2,2.46,.4,2.8);
    dcPut(b,G.cyl,'#e8463a',0,3.6,0,.28,.9,.28);}
  if(k==='sail'){dcPut(b,G.sph,'#f4f1e8',0,0,0,.9,.38,2.6);dcPut(b,G.box,'#c8b48a',0,.3,0,1.3,.1,3.8);dcPut(b,G.cyl,'#d8d8d8',0,3.2,.3,.06,6.2,.06);
    dcPut(b,G.cone,'#fbfbf6',0,3.4,-.4,.04,5.6,1.6);dcPut(b,G.cone,'#f4f0e4',0,2.6,1.5,.03,3.6,.8);}
  if(k==='tug'){dcPut(b,G.sph,'#c8352a',0,.1,0,1.4,.7,3.4);dcPut(b,G.box,'#1a1a1e',0,.55,0,2.5,.3,5.6);dcPut(b,G.box,'#f4f4f0',0,1.35,.4,1.7,1.3,2.0);dcPut(b,G.box,'#26323c',0,1.6,1.42,1.5,.45,.05);
    dcPut(b,G.cyl,'#1a1a1e',0,2.5,-.3,.22,1.1,.22);dcPut(b,G.tor,'#2a2a2a',0,.5,2.6,.5,.5,.9,0,0,0);}
  if(k==='motor'){dcPut(b,G.sph,'#f4f4f0',0,0,0,1.0,.45,2.8);dcPut(b,G.box,'#2f6fe0',0,.25,0,1.8,.25,4.4);dcPut(b,G.box,'#ffffff',0,.7,-.4,1.3,.6,1.4);dcPut(b,G.box,'#3a5066',0,.8,.32,1.2,.4,.05);}
  return aqBake(b);}
function aqGullGeo(){const G=DCG,b=[];dcPut(b,G.sph,'#f6f6f2',0,0,0,.06,.06,.17);dcPut(b,G.sph,'#f6f6f2',0,.04,.15,.045,.045,.05);dcPut(b,G.cone,'#f2c81f',0,.03,.22,.012,.06,.012,Math.PI/2,0,0);
  dcPut(b,G.box,'#d8dde2',.2,0,.0,.32,.012,.11);dcPut(b,G.box,'#d8dde2',-.2,0,.0,.32,.012,.11);dcPut(b,G.box,'#2a2a2e',.38,0,-.02,.06,.014,.09);dcPut(b,G.box,'#2a2a2e',-.38,0,-.02,.06,.014,.09);
  dcPut(b,G.cone,'#e9ecef',0,0,-.2,.05,.1,.02,-Math.PI/2,0,0);return aqBake(b);}
/* a harbor seal, about 1.5 m, nose toward +z: grey with dark spots, a pale belly, big dark eyes, whiskers */
function aqSealGeo(){const G=DCG,b=[],h=(x,y,z)=>{const s=Math.sin(Math.round(x*7)*12.9898+Math.round(y*7)*78.233+Math.round(z*7)*37.719)*43758.5453;return s-Math.floor(s);};
  const coat=(x,y,z)=>y<-.45?'#d9d3c6':h(x,y,z)<.16?'#3a3632':'#8c8880';
  const sph=new THREE.SphereGeometry(1,24,16);
  dcPut(b,sph,coat,0,0,0,.27,.25,.72);dcPut(b,sph,coat,0,.08,.66,.2,.19,.22);dcPut(b,G.sph,'#9a958c',0,.04,.86,.11,.09,.1);
  [-1,1].forEach(s=>{dcPut(b,G.sph,'#0c0c0e',s*.085,.15,.8,.045,.05,.04);dcPut(b,G.sph,'#ffffff',s*.075,.17,.83,.012,.012,.008);
    for(let k=0;k<3;k++)dcPut(b,G.cyl,'#f4f2ea',s*.12,.03+k*.018,.9,.004,.16,.004,0,0,s*(1.25+k*.12));
    dcPut(b,G.sph,'#6a665e',s*.24,-.13,.38,.05,.03,.14,0,s*.4,s*.5);
    dcPut(b,G.cone,'#6a665e',s*.09,0,-.82,.12,.3,.03,-Math.PI/2,0,s*.25);});
  dcPut(b,G.sph,'#1a1818',0,.07,.955,.03,.02,.012);
  return aqBake(b);}
function aqBuildOut(W){const g=W.areas.out=new THREE.Group();W.scene.add(g);const G=DCG;
  /* the plaza (with a hole for the seal pool) */
  {const s=new THREE.Shape();s.moveTo(-70,-14);s.lineTo(22,-14);s.lineTo(22,30);s.lineTo(-70,30);s.closePath();s.holes.push(aqEll(AQSP.x,-AQSP.z,AQSP.a+.3,AQSP.b+.3,true));
    const m=new THREE.Mesh(new THREE.ShapeGeometry(s,48),aqStd({map:rep(aqPaveTex(),.25,.25),color:C('#c4bdb1'),roughness:.9}));m.rotation.x=-Math.PI/2;g.add(m);}
  /* the granite edge of the wharf (15 cm above the paving), a railing, and the harbor */
  {const gt=rep(aqGraniteTex(),10,1),mt=aqStd({map:gt,roughness:.85});const e=new THREE.Mesh(new THREE.BoxGeometry(.6,1.85,44.6),mt);e.position.set(22.3,-.775,-7.7);g.add(e);
    const gt2=rep(aqGraniteTex(),22,1);const s2=new THREE.Mesh(new THREE.BoxGeometry(92,1.85,.6),aqStd({map:gt2,roughness:.85}));s2.position.set(-24,-.775,14.3);g.add(s2);
    const b=[];for(let z=-29;z<=14;z+=2.4)dcPut(b,G.box,'#2a3038',22.3,.65,z,.07,1.0,.07);for(let x=-40;x<=21;x+=2.4)dcPut(b,G.box,'#2a3038',x,.65,14.3,.07,1.0,.07);
    dcPut(b,G.box,'#3a424c',22.3,1.17,-7.7,.07,.06,44.6);dcPut(b,G.box,'#3a424c',-9.4,1.17,14.3,61.2,.06,.07);
    for(let z=-26;z<=10;z+=6)dcPut(b,G.cyl,'#4a3a2a',23.6,-.9,z,.18,1.8,.18);for(let x=-30;x<=18;x+=7)dcPut(b,G.cyl,'#4a3a2a',x,-.9,15.6,.18,1.8,.18);
    aqMesh(b,null,g);
    const wm=(w,d,x,z)=>{const t=rep(aqHarborTex(),w/14,d/14),n=waterN.clone();n.needsUpdate=true;n.wrapS=n.wrapT=THREE.RepeatWrapping;n.repeat.set(w/9,d/9);W.wtex.push(t,n);
      const m=aqPlane(g,aqStd({map:t,normalMap:n,normalScale:new THREE.Vector2(.5,.5),color:C('#a9c8d8'),roughness:.28,metalness:.1}),w,d,x,-1.2,z,-Math.PI/2);return m;};
    wm(400,820,222.6,10);wm(422.6,400,-188.7,214.6);}
  /* far shores: the city behind, low islands and the airport across the water */
  {const t=aqSkylineTex();const sk=new THREE.Mesh(new THREE.CylinderGeometry(175,175,70,48,1,true,.8*Math.PI,1.0*Math.PI),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,transparent:true,alphaTest:.5,fog:false}));
    sk.position.set(0,34,0);g.add(sk);const t2=aqSkylineTex();t2.repeat.set(2,1);t2.wrapS=THREE.RepeatWrapping;const is=new THREE.Mesh(new THREE.CylinderGeometry(220,220,22,48,1,true,-.15*Math.PI,.9*Math.PI),new THREE.MeshBasicMaterial({map:t2,side:THREE.BackSide,transparent:true,alphaTest:.5,fog:false,color:C('#b8c8b8')}));
    is.position.set(0,10,0);g.add(is);}
  /* the aquarium building and its front */
  {const b=new THREE.Mesh(new THREE.BoxGeometry(28,12,18),aqStd({color:C('#7f8489'),roughness:.9}));b.position.set(6,6,-15);g.add(b);
    aqPlane(g,aqStd({map:aqFacadeTex(),roughness:.8}),28,12,6,6,-5.85);
    const c=[];dcPut(c,G.box,'#3a424c',5.65,3.65,-4.7,5.2,.16,1.8);dcPut(c,G.cyl,'#3a424c',3.25,1.8,-4.0,.06,3.6,.06);dcPut(c,G.cyl,'#3a424c',8.05,1.8,-4.0,.06,3.6,.06);aqMesh(c,null,g);
    W.doorP=new THREE.Vector3(5.65,1.5,-5.8);}
  /* the station kiosk: blue roof and sign, stairs going down */
  {const b=[];[[-25.7,3.4],[-22.3,3.4],[-25.7,5.8],[-22.3,5.8]].forEach(p=>dcPut(b,G.box,'#1f2f4f',p[0],1.3,p[1],.12,2.6,.12));dcPut(b,G.box,'#9aa3ad',-24,.07,4.6,2.6,.14,1.6);
    for(let i=0;i<6;i++)dcPut(b,G.box,i%2?'#3a3f45':'#555b62',-25.2+i*.3,.15,4.6,.28,.02,1.5);
    dcPut(b,G.box,'#5a626a',-24,.6,3.82,2.6,.9,.06);dcPut(b,G.box,'#5a626a',-24,.6,5.38,2.6,.9,.06);dcPut(b,G.box,'#5a626a',-25.27,.6,4.6,.06,.9,1.6);aqMesh(b,null,g);
    const sm=new THREE.MeshBasicMaterial({map:aqKioskTex()}),bm=aqStd({color:C('#003da5'),roughness:.6});
    const r=new THREE.Mesh(new THREE.BoxGeometry(3.8,.22,2.8),bm);r.position.set(-24,2.7,4.6);g.add(r);
    const sg=new THREE.Mesh(new THREE.BoxGeometry(3.4,.62,.24),[bm,bm,bm,bm,sm,sm]);sg.position.set(-24,3.15,4.6);g.add(sg);}
  /* trees, lamp posts, benches */
  {const b=[];[[-12,-2.5],[-4,-2.5],[-14,11.2],[-2,11.6],[-30,10.5],[-26,-3]].forEach((p,i)=>{dcPut(b,G.cyl,'#5a4030',p[0],1.3,p[1],.14,2.6,.14);dcPut(b,G.sph,i%2?'#4f7f3a':'#5a8a40',p[0],3.4,p[1],1.6,1.5,1.6);dcPut(b,G.sph,'#3f6f30',p[0]+.5,3.0,p[1]+.3,1.1,1.0,1.1);});
    [[-18,9],[-8,9],[2,9.4]].forEach(p=>{dcPut(b,G.cyl,'#2a3038',p[0],2,p[1],.07,4,.07);dcPut(b,G.sph,'#fff6d8',p[0],4.1,p[1],.22,.22,.22);});
    [[-10,9.6],[-20,9.6]].forEach(p=>{dcPut(b,G.box,'#7a5a3a',p[0],.45,p[1],1.8,.08,.45);dcPut(b,G.box,'#2a3038',p[0]-.75,.22,p[1],.08,.44,.4);dcPut(b,G.box,'#2a3038',p[0]+.75,.22,p[1],.08,.44,.4);});
    aqMesh(b,null,g);}
  /* the seal pool: a stone curb with glass on top, water, rocks */
  {const S=AQSP;aqRingSolid(g,aqStd({color:C('#b9b4aa'),roughness:.9}),S.x,S.z,S.a,S.b,S.a+.3,S.b+.3,-1.6,.35);
    aqRingSolid(g,aqStd({color:C('#3a424c'),roughness:.5,metalness:.4}),S.x,S.z,S.a+.12,S.b+.12,S.a+.19,S.b+.19,1.05,1.1);
    aqEllFlat(g,aqStd({color:C('#6f8a8a'),roughness:1,emissive:C('#5fb0d0'),emissiveIntensity:.55,emissiveMap:aqCaust(.25,.25)}),S.x,S.z,S.a,S.b,-1.6);
    const gl=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.7,64,1,true),new THREE.MeshBasicMaterial({color:C('#bfe4f0'),transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide}));
    gl.scale.set(S.a+.155,1,S.b+.155);gl.position.set(S.x,.7,S.z);gl.renderOrder=8;g.add(gl);
    const wt=n=>{const t=waterN.clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(n,n);W.wtex.push(t);return t;};
    const wa=aqEllFlat(g,new THREE.MeshStandardMaterial({color:C('#3f8a9a'),transparent:true,opacity:.55,depthWrite:false,roughness:.12,metalness:.1,normalMap:wt(.6)}),S.x,S.z,S.a,S.b,-.3);wa.renderOrder=6;
    const r=[];dcPut(r,G.sph,'#6a665c',8.75,-.9,2.5,.95,.85,1.0);dcPut(r,G.sph,'#7a756a',16.0,-1.3,3.4,.7,.5,.6);aqMesh(r,null,g);
    const bk=[];dcPut(bk,G.cyl,'#2f6fe0',17.4,.2,3.35,.16,.4,.16);dcPut(bk,G.cyl,'#1f4fa0',17.4,.41,3.35,.165,.03,.165);dcPut(bk,G.tor,'#c9ced6',17.4,.42,3.35,.16,.16,.5,Math.PI/2,0,0);aqMesh(bk,null,g);
    W.bucketP=new THREE.Vector3(17.4,.6,3.35);W.flyA=new THREE.Vector3();
    /* three seals; their bubbles; the fish the staff throws */
    const sg=aqSealGeo();W.seals=[];for(let i=0;i<3;i++){const m=new THREE.Mesh(sg,DCG.lit);m.frustumCulled=false;g.add(m);W.seals.push({m,p:new THREE.Vector3(),v:new THREE.Vector3(),yaw:0,pit:0,roll:0,st:'swim',t0:0,ph:i*2.1,head:new THREE.Vector3(),k:0});}
    const fb=[];dcPut(fb,G.sph,'#c9d2da',0,0,0,.035,.04,.12);dcPut(fb,G.cone,'#a9b2ba',0,0,-.14,.005,.06,.04,Math.PI/2,0,0);W.fish=aqMesh(fb,null,g);W.fish.visible=false;W.fish.frustumCulled=false;
    W.sbub=aqBubbles(g,24,.12);}
  /* boats: three under way, two tied up at the wharf */
  {const mk=(k,cx,cz,r,w,ph,s)=>{const m=new THREE.Mesh(aqBoatGeo(k),DCG.lit);m.frustumCulled=false;m.scale.setScalar(s||1);g.add(m);W.boats.push({m,cx,cz,r,w,ph});return m;};
    mk('ferry',95,45,52,.012,2.2);mk('sail',55,55,16,-.03,.5);mk('tug',38,40,11,.05,1.2);mk('motor',26,-4,0,0,0);mk('sail',26.4,-11,0,0,0,.9);}
  /* gulls */
  {const m=new THREE.InstancedMesh(aqGullGeo(),aqWig(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),'gull',1.4,0,9,0),6);m.frustumCulled=false;g.add(m);W.gulls=m;W.gullP=new THREE.Vector3(14,6,8);}}
/* a cloud of bubbles (one Points draw); each bubble rises from where it was let go */
function aqBubbles(g,n,size){const pos=new Float32Array(n*3).fill(-999),pts=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({map:AQ.W.bubT,size:size||.1,transparent:true,depthWrite:false,opacity:.85,fog:false}));
  pts.geometry.setAttribute('position',new THREE.BufferAttribute(pos,3));pts.frustumCulled=false;pts.renderOrder=7;g.add(pts);return {pts,pos,n,a:new Float32Array(n).fill(-1),top:new Float32Array(n),sp:new Float32Array(n),wx:new Float32Array(n)};}
function aqBubEmit(B,x,y,z,top,k,spread){for(let i=0;i<B.n&&k>0;i++){if(B.a[i]>=0)continue;B.a[i]=0;B.pos[i*3]=x+(Math.random()-.5)*(spread||.1);B.pos[i*3+1]=y-Math.random()*.15;B.pos[i*3+2]=z+(Math.random()-.5)*(spread||.1);B.top[i]=top;B.sp[i]=.35+Math.random()*.35;B.wx[i]=Math.random()*6;k--;}}
function aqBubUpd(B,dt){const p=B.pos;for(let i=0;i<B.n;i++){if(B.a[i]<0)continue;B.a[i]+=dt;p[i*3+1]+=B.sp[i]*dt;p[i*3]+=Math.sin(B.a[i]*5+B.wx[i])*.12*dt;if(p[i*3+1]>B.top[i]){B.a[i]=-1;p[i*3+1]=-999;}}B.pts.geometry.attributes.position.needsUpdate=true;}

/* =====================================================================
   THE BIG HALL: the giant round ocean tank, the penguin pool at its foot, the spiral ramp and the top deck
   ===================================================================== */
/* sweep a cross-section (pairs [dr, dy] around a centre line) along a path fn(u, o) -> o.th, o.r, o.y; colours per edge */
function aqSweep(n,fn,prof,closed,cols){const P=[],Cc=[],o={th:0,r:0,y:0},ring=[];
  for(let i=0;i<=n;i++){fn(i/n,o);const c=Math.cos(o.th),s=Math.sin(o.th),R=[];for(let j=0;j<prof.length;j++){const r=o.r+prof[j][0];R.push([AQHX+r*c,o.y+prof[j][1],r*s]);}ring.push(R);}
  const ne=closed?prof.length:prof.length-1;
  for(let i=0;i<n;i++)for(let j=0;j<ne;j++){const j2=(j+1)%prof.length,a=ring[i][j],b=ring[i][j2],c=ring[i+1][j2],d=ring[i+1][j],col=aqC(cols[j%cols.length]);
    [a,b,c,a,c,d].forEach(p=>{P.push(p[0],p[1],p[2]);Cc.push(col.r,col.g,col.b);});}
  return {P,Cc,ring};}
/* flat end caps: rectangles in the cross-section plane at u (each [dr0, dy0, dr1, dy1]) */
function aqCap(S,fn,u,rects,col){const o={th:0,r:0,y:0};fn(u,o);const c=Math.cos(o.th),s=Math.sin(o.th),k=aqC(col),pt=(dr,dy)=>{const r=o.r+dr;return [AQHX+r*c,o.y+dy,r*s];};
  rects.forEach(q=>{const a=pt(q[0],q[1]),b=pt(q[2],q[1]),d=pt(q[2],q[3]),e=pt(q[0],q[3]);[a,b,d,a,d,e].forEach(p=>{S.P.push(p[0],p[1],p[2]);S.Cc.push(k.r,k.g,k.b);});});}
function aqGeoOf(S){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(S.P,3));G.setAttribute('color',new THREE.Float32BufferAttribute(S.Cc,3));G.computeVertexNormals();G.computeBoundingSphere();return G;}
/* a rough rock column: flat top at +.5, bottom at -.5, radius about 1 */
function aqRockGeo(seed){const g=new THREE.CylinderGeometry(.9,1.08,1,12,4),p=g.attributes.position,r=aqRng(seed||3),J=[];for(let i=0;i<13*5;i++)J.push(.85+r()*.3);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=Math.round((a+Math.PI)/6.2832*12)%12,row=Math.round((.5-y)*4),q=Math.hypot(x,z);
    if(q>.01){const j=J[row*13+k];p.setX(i,x*j);p.setZ(i,z*j);}}g.computeVertexNormals();return g;}
function aqFishGeo(){const G=DCG,b=[];dcPut(b,G.sph,'#ffffff',0,0,0,.032,.055,.1);dcPut(b,G.cone,'#dddddd',0,0,-.125,.005,.06,.05,Math.PI/2,0,0);dcPut(b,G.cone,'#dddddd',0,.05,-.01,.004,.05,.04,0,0,0);
  [-1,1].forEach(s=>{dcPut(b,G.sph,'#111111',s*.024,.015,.06,.012,.012,.008);});return aqBake(b);}
function aqSharkGeo(){const G=DCG,b=[],sph=new THREE.SphereGeometry(1,20,12);
  dcPut(b,sph,(x,y,z)=>y<-.25?'#e8e6e0':'#7d8790',0,0,0,.2,.24,1.0);dcPut(b,G.cone,'#6a747c',0,.33,.05,.025,.36,.2,-.35,0,0);
  [-1,1].forEach(s=>{dcPut(b,G.sph,'#6a747c',s*.3,-.1,.22,.3,.025,.12,0,s*.35,s*.35);dcPut(b,G.sph,'#0c0c0e',s*.13,.06,.78,.025,.03,.025);});
  dcPut(b,G.cone,'#6a747c',0,.22,-1.12,.02,.48,.11,-.95,0,0);dcPut(b,G.cone,'#6a747c',0,-.14,-1.02,.02,.26,.08,-2.3,0,0);dcPut(b,G.cone,'#6a747c',0,.12,-.55,.015,.1,.06,-.4,0,0);
  return aqBake(b);}
function aqRayGeo(){const G=DCG,b=[],sph=new THREE.SphereGeometry(1,24,8);dcPut(b,sph,(x,y,z)=>y<-.2?'#d8d6cc':'#5f5a52',0,0,0,.45,.05,.32);dcPut(b,G.cyl,'#4a463e',0,0,-.55,.012,.6,.012,Math.PI/2,0,0);
  [-1,1].forEach(s=>dcPut(b,G.sph,'#2a2620',s*.06,.04,.14,.02,.02,.02));return aqBake(b);}
function aqPengGeo(crest){const G=DCG,b=[],sph=new THREE.SphereGeometry(1,18,14);
  dcPut(b,sph,(x,y,z)=>z>.28&&y<.8?'#f4f2ec':'#1d1f24',0,.26,0,.14,.2,.13);
  dcPut(b,sph,(x,y,z)=>crest?'#1d1f24':(Math.abs(y-.15)<.2&&Math.abs(x)>.4&&z>-.2?'#f4f2ec':'#1d1f24'),0,.5,.02,.09,.09,.09);
  dcPut(b,G.cone,crest?'#e8743a':'#2a2a2e',0,.49,.12,.022,.08,.022,Math.PI/2,0,0);
  [-1,1].forEach(s=>{dcPut(b,G.sph,crest?'#d02a20':'#111111',s*.045,.53,.08,.014,.014,.01);dcPut(b,G.sph,'#1d1f24',s*.14,.26,0,.025,.15,.06,0,0,s*.18);
    dcPut(b,G.sph,crest?'#f0a0a0':'#e89a8a',s*.05,.02,.06,.04,.02,.07);
    if(crest)dcPut(b,G.cone,'#ffd23f',s*.07,.57,.0,.012,.12,.012,.2,0,-s*1.1);});
  return aqBake(b);}
function aqTurtle(g){const T=new THREE.Group(),G=DCG;T.frustumCulled=false;g.add(T);
  const sh=new THREE.Mesh(new THREE.SphereGeometry(1,24,12,0,6.2832,0,Math.PI*.55),aqStd({map:AQ.W.shellT,roughness:.7}));sh.scale.set(.45,.2,.56);sh.position.y=-.02;T.add(sh);
  const b=[];dcPut(b,G.sph,'#d8c89a',0,-.02,0,.42,.07,.52);dcPut(b,G.sph,'#8a8a5a',0,.02,.62,.12,.1,.16);dcPut(b,G.cyl,'#8a8a5a',0,.0,.48,.08,.14,.08,Math.PI/2,0,0);
  [-1,1].forEach(s=>{dcPut(b,G.sph,'#121212',s*.07,.05,.7,.02,.025,.02);dcPut(b,G.sph,'#7a7a4a',s*.3,-.03,-.46,.17,.03,.09,0,s*.6,0);});
  aqMesh(b,null,T);const F=[];[-1,1].forEach(s=>{const p=new THREE.Group();p.position.set(s*.33,0,.3);T.add(p);const fb=[];dcPut(fb,G.sph,'#7a7a4a',s*.3,0,-.06,.34,.035,.12,0,s*.35,0);aqMesh(fb,null,p);F.push(p);});
  T.traverse(o=>o.frustumCulled=false);return {g:T,F,p:T.position,th:0,r:3,y:2,w:.08,ph:0,up:0};}
function aqBuildMain(W){const g=W.areas.main=new THREE.Group();W.scene.add(g);const G=DCG,cx=AQHX;
  /* the round hall: wall with little glowing tanks, dark floor, ceiling with the skylight over the tank */
  {const w=new THREE.Mesh(new THREE.CylinderGeometry(14,14,10.5,72,1,true),aqStd({map:aqHallTex(),emissive:C('#ffffff'),emissiveMap:aqHallEmi(),emissiveIntensity:.95,side:THREE.BackSide,roughness:.9}));w.position.set(cx,5.25,0);g.add(w);
    const fl=new THREE.Mesh(new THREE.RingGeometry(AQPR,14,72,1),aqStd({map:rep(aqTerrTex(),7,7),roughness:.45}));fl.rotation.x=-Math.PI/2;fl.position.x=cx;g.add(fl);
    const ce=new THREE.Mesh(new THREE.CircleGeometry(14,64),new THREE.MeshBasicMaterial({map:aqCeilTex()}));ce.rotation.x=Math.PI/2;ce.position.set(cx,10.5,0);g.add(ce);
    /* the way out to the plaza: lit doors in the wall behind the map spot */
    const d=[];dcPut(d,G.box,'#cfe6f4',cx,1.4,13.78,2.6,2.8,.04);dcPut(d,G.box,'#3a424c',cx,1.4,13.68,.08,2.8,.12);dcPut(d,G.box,'#3a424c',cx,2.86,13.68,2.8,.12,.12);aqMesh(d,DCG.glow,g);}
  /* the penguin pool around the foot of the tank */
  {const pw=new THREE.Mesh(new THREE.CylinderGeometry(AQPR,AQPR,-AQTB,72,1,true),aqStd({map:rep(aqRockTex(),10,1),side:THREE.BackSide,roughness:.95}));pw.position.set(cx,AQTB/2,0);g.add(pw);
    const pf=new THREE.Mesh(new THREE.RingGeometry(AQTR+.02,AQPR-.02,72,1),aqStd({color:C('#8a9a96'),roughness:1,emissive:C('#5fb0d0'),emissiveIntensity:.5,emissiveMap:aqCaust(2.2,2.2)}));pf.rotation.x=-Math.PI/2;pf.position.set(cx,AQTB,0);g.add(pf);
    const n=waterN.clone();n.needsUpdate=true;n.wrapS=n.wrapT=THREE.RepeatWrapping;n.repeat.set(2.5,2.5);W.wtex.push(n);
    const wa=new THREE.Mesh(new THREE.RingGeometry(AQTR+.02,AQPR-.02,72,1),new THREE.MeshStandardMaterial({color:C('#3a8ab0'),transparent:true,opacity:.5,depthWrite:false,roughness:.1,metalness:.1,normalMap:n}));
    wa.rotation.x=-Math.PI/2;wa.position.set(cx,AQPW,0);wa.renderOrder=6;g.add(wa);
    const gl=new THREE.Mesh(new THREE.CylinderGeometry(AQPR+.05,AQPR+.05,.8,72,1,true),new THREE.MeshBasicMaterial({color:C('#bfe4f0'),transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide}));gl.position.set(cx,.45,0);gl.renderOrder=8;g.add(gl);
    const cap=new THREE.Mesh(new THREE.TorusGeometry(AQPR+.05,.035,6,120),aqStd({color:C('#8a96a4'),roughness:.4,metalness:.6}));cap.rotation.x=Math.PI/2;cap.position.set(cx,.88,0);g.add(cap);
    /* rock islands for the penguins (tops 30 cm above the water) */
    W.rocks=[[72,7.35,.85],[40,6.6,.7],[105,7.2,.8],[150,7.3,.8],[18,7.45,.75]].map(q=>{const p=aqPol(q[0]*Math.PI/180,q[1]);return {x:p[0],z:p[1],r:q[2]};});
    const rg=aqRockGeo(5),b=[];W.rocks.forEach((q,i)=>dcPut(b,rg,i%2?'#77746c':'#6a675f',q.x,-.75,q.z,q.r,1.4,q.r,0,i*.7,0));aqMesh(b,null,g);}
  /* the tank: glass, the water behind it, sand, the reef on a rock pillar, light shafts, the water surface at the top */
  {const H=7.7-AQTB,gl=new THREE.Mesh(new THREE.CylinderGeometry(AQTR,AQTR,H,72,1,true),new THREE.MeshBasicMaterial({color:C('#a8dcf0'),transparent:true,opacity:.12,depthWrite:false}));gl.position.set(cx,AQTB+H/2,0);gl.renderOrder=9;g.add(gl);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(AQTR,.05,6,120),aqStd({color:C('#8a96a4'),roughness:.4,metalness:.6}));rim.rotation.x=Math.PI/2;rim.position.set(cx,7.72,0);g.add(rim);
    const BH=AQWY+1.3,bg=new THREE.CylinderGeometry(4.88,4.88,BH,72,8,true),bp=bg.attributes.position,bc=new Float32Array(bp.count*3),c0=C('#0a345a'),c1=C('#4aa6d8');
    for(let i=0;i<bp.count;i++){const k=clamp((bp.getY(i)+BH/2)/BH,0,1);aqCol.copy(c0).lerp(c1,k*k);bc[i*3]=aqCol.r;bc[i*3+1]=aqCol.g;bc[i*3+2]=aqCol.b;}bg.setAttribute('color',new THREE.BufferAttribute(bc,3));
    const bk=new THREE.Mesh(bg,aqStd({vertexColors:true,side:THREE.BackSide,roughness:1,emissive:C('#3a9ad0'),emissiveIntensity:.13,emissiveMap:aqCaust(16,4)}));bk.position.set(cx,-1.3+BH/2,0);g.add(bk);
    const sd=new THREE.Mesh(new THREE.CircleGeometry(4.88,48),aqStd({color:C('#cdbf98'),roughness:1,emissive:C('#9adcff'),emissiveIntensity:.6,emissiveMap:aqCaust(2.5,2.5)}));sd.rotation.x=-Math.PI/2;sd.position.set(cx,-1.3,0);g.add(sd);
    /* the reef */
    const r=aqRng(23),b=[],rg=aqRockGeo(9);dcPut(b,rg,'#6a6358',cx,1.0,0,1.25,4.6,1.25);dcPut(b,rg,'#77705f',cx+.4,3.6,-.2,.8,.8,.8,0,1,0);
    const cols=['#ff7a8a','#ff9a3a','#b06ad8','#ffd23f','#ff5fa8','#3fc8b8','#e8463a','#f4f0e0'];
    const coral=(x,y,z,s,k)=>{const col=cols[(r()*cols.length)|0];
      if(k===0){dcPut(b,G.sph,col,x,y,z,.28*s,.2*s,.28*s);}                                     /* brain coral */
      else if(k===1){for(let i=0;i<5;i++){const a=r()*6.28,l=.35*s*(.6+r()*.6);dcPut(b,G.cyl,col,x+Math.cos(a)*.08*s,y+l/2,z+Math.sin(a)*.08*s,.035*s,l,.035*s,Math.cos(a)*.35,0,Math.sin(a)*.35);}}   /* branches */
      else if(k===2){dcPut(b,G.sph,col,x,y+.25*s,z,.03*s,.28*s,.3*s,0,r()*3,0);}                  /* a sea fan */
      else {for(let i=0;i<7;i++){const a=i/7*6.28;dcPut(b,G.cone,col,x+Math.cos(a)*.07*s,y+.1*s,z+Math.sin(a)*.07*s,.025*s,.22*s,.025*s,Math.sin(a)*.4,0,-Math.cos(a)*.4);}}};   /* an anemone */
    for(let i=0;i<70;i++){const a=r()*6.28,y=-1.1+r()*4.3,rr=1.1+r()*.25;coral(cx+Math.cos(a)*rr,y,Math.sin(a)*rr,.8+r()*.7,(r()*4)|0);}
    for(let i=0;i<90;i++){const a=r()*6.28,rr=1.6+r()*3.0;coral(cx+Math.cos(a)*rr,-1.3,Math.sin(a)*rr,.6+r()*.8,(r()*4)|0);}
    for(let i=0;i<14;i++){const a=r()*6.28,rr=2+r()*2.6;dcPut(b,G.sph,'#7a7466',cx+Math.cos(a)*rr,-1.3,Math.sin(a)*rr,.3+r()*.3,.18+r()*.15,.3+r()*.3,0,r()*3,0);}
    aqMesh(b,null,g);
    const st=aqShaftTex();for(let i=0;i<3;i++){const a=i*2.1+.4,m=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.15,7.6,16,1,true),new THREE.MeshBasicMaterial({map:st,color:C('#cfefff'),transparent:true,opacity:.16,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
      m.position.set(cx+Math.cos(a)*2.6,AQWY-3.8,Math.sin(a)*2.6);m.rotation.z=.08*Math.cos(a);m.rotation.x=.08*Math.sin(a);m.renderOrder=5;g.add(m);W.shafts.push(m);}
    const n=waterN.clone();n.needsUpdate=true;n.wrapS=n.wrapT=THREE.RepeatWrapping;n.repeat.set(2,2);W.wtex.push(n);
    const ws=new THREE.Mesh(new THREE.CircleGeometry(4.88,48),new THREE.MeshStandardMaterial({color:C('#5ab8e0'),transparent:true,opacity:.42,depthWrite:false,roughness:.08,metalness:.1,normalMap:n,side:THREE.DoubleSide}));
    ws.rotation.x=-Math.PI/2;ws.position.set(cx,AQWY,0);ws.renderOrder=6;g.add(ws);
    W.tbub=aqBubbles(g,90,.09);}
  /* the ramp: a solid sloping floor with a wall on the outside and a glass rail with a handrail on the tank side */
  {const fn=(u,o)=>{o.th=aqRampTh(u);o.r=aqRampR(u);o.y=aqRampY(u);};
    const S=aqSweep(240,fn,[[-1,0],[.88,0],[.88,.95],[1,.95],[1,-.25],[-1,-.25]],true,['#566372','#3d4a58','#8a96a4','#46525f','#4a5663','#46525f']);
    aqCap(S,fn,0,[[-1,-.25,1,0],[.88,0,1,.95]],'#46525f');
    const H=aqSweep(240,fn,[[-.99,.9],[-.93,.9],[-.93,.98],[-.99,.98]],true,['#9aa6b4']);S.P.push(...H.P);S.Cc.push(...H.Cc);
    /* the top deck: a ring part way round the top of the tank */
    const fd=(u,o)=>{o.th=AQDEC0+u*AQDECL;o.r=6.225;o.y=AQDY;};
    const D=aqSweep(70,fd,[[-1.075,0],[.955,0],[.955,.95],[1.075,.95],[1.075,-.3],[-1.075,-.3]],true,['#566372','#3d4a58','#8a96a4','#46525f','#4a5663','#46525f']);S.P.push(...D.P);S.Cc.push(...D.Cc);
    aqCap(S,fd,1,[[-1.075,-.3,1.075,0],[.955,0,1.075,.95]],'#46525f');
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide});const rm=new THREE.Mesh(aqGeoOf(S),mat);g.add(rm);
    const pb=[];for(let i=0;i<=34;i++){const u=i/34,th=aqRampTh(u),p=aqPol(th,aqRampR(u)-.96);dcPut(pb,G.box,'#8a96a4',p[0],aqRampY(u)+.47,p[1],.05,.94,.05,0,-th,0);}aqMesh(pb,null,g);
    const GS=aqSweep(240,fn,[[-.96,.06],[-.96,.88]],false,['#ffffff']);const gm=new THREE.Mesh(aqGeoOf(GS),new THREE.MeshBasicMaterial({color:C('#bfe4f0'),transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide}));gm.renderOrder=8;g.add(gm);}
  /* the animals of the big tank */
  {const fg=aqFishGeo(),fm=aqWig(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5}),'fish',.035,9,11,6),r=aqRng(3);const F=W.fishD=[];
    const add=(n,o)=>{for(let i=0;i<n;i++)F.push({r:o.r[0]+r()*(o.r[1]-o.r[0]),y:o.y[0]+r()*(o.y[1]-o.y[0]),w:o.w,ph:(o.lead||0)+(r()-.5)*o.sp,sc:o.s[0]+r()*(o.s[1]-o.s[0]),bob:r()*6.28,col:o.c[(r()*o.c.length)|0],wr:o.wr||0});};
    add(40,{r:[2.5,3.3],y:[1.6,2.6],w:.28,lead:0,sp:.8,s:[.9,1.1],c:['#ffd23f','#ffd84a','#f5c72a']});
    add(56,{r:[3.6,4.5],y:[3.2,5.0],w:-.2,lead:2,sp:1.3,s:[.9,1.15],c:['#b8c8d8','#c8d4e0','#a8b8c8']});
    add(5,{r:[2.4,4.2],y:[.2,1.2],w:.07,lead:0,sp:6.28,s:[3.6,4.6],c:['#8a7a5a','#7a6a4a']});
    add(16,{r:[2.0,2.4],y:[-.6,2.8],w:.15,lead:0,sp:6.28,s:[.8,1.2],c:['#ff8a3a','#2f7fe0','#9a5cf0','#ff5fa8','#3fc8b8'],wr:.25});
    const m=new THREE.InstancedMesh(fg,fm,F.length);m.frustumCulled=false;F.forEach((f,i)=>m.setColorAt(i,aqC(f.col)));m.instanceColor.needsUpdate=true;g.add(m);W.fishM=m;
    const sm=new THREE.InstancedMesh(aqSharkGeo(),aqWig(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55}),'fish',.11,1.3,3.2,.8),3);sm.frustumCulled=false;g.add(sm);W.sharkM=sm;
    W.sharkD=[{r:4.0,y:1.2,w:.15,ph:0},{r:3.75,y:3.4,w:-.13,ph:2},{r:4.15,y:5.0,w:.16,ph:4}];W.sharkP=new THREE.Vector3();
    const rm=new THREE.InstancedMesh(aqRayGeo(),aqWig(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}),'ray',.9,2.2,2.4,0),2);rm.frustumCulled=false;g.add(rm);W.rayM=rm;
    W.rayD=[{r:3.1,y:-.45,w:.1,ph:1},{r:3.7,y:-.25,w:-.09,ph:4}];W.rayP=new THREE.Vector3();
    W.turt=[aqTurtle(g),aqTurtle(g)];W.turt[0].r=3.4;W.turt[0].y=2.2;W.turt[0].w=.08;W.turt[1].r=2.9;W.turt[1].y=4.1;W.turt[1].w=-.07;W.turt[1].ph=3;}
  /* the penguins: standing on the rocks, and swimming fast */
  {const P=W.peng=[],R=W.rocks,kid=[203.14,9.65];
    const on=(ri,offs,crest)=>{const q=R[ri],fy=aqYaw(q.x,q.z,kid[0],kid[1]),cy=Math.cos(fy),sy=Math.sin(fy);offs.forEach((o,i)=>{const x=q.x+o[0]*cy+o[1]*sy,z=q.z-o[0]*sy+o[1]*cy;
      P.push({k:crest&&i===1?1:0,st:'stand',x,z,y:-.05,bx:x,bz:z,yaw:fy+o[2],yaw0:fy+o[2],pit:0,roll:0,hop:-9,ph:P.length*1.7,rock:ri});});};
    on(0,[[-.5,-.12,.3],[-.25,.12,.1],[0,-.2,0],[.25,.12,-.1],[.5,-.12,-.3]],false);
    on(1,[[-.3,0,.5],[.05,.2,0],[.3,-.15,-.6]],true);on(2,[[-.3,.1,.4],[.15,-.15,0],[.35,.25,-.7]],false);on(3,[[-.25,0,1.2],[.25,.1,-1]],true);
    W.pCount=[0,1,2,3,4];
    const d=R[4];W.diver={k:0,st:'stand',x:d.x,z:d.z,y:-.05,bx:d.x,bz:d.z,yaw:aqYaw(d.x,d.z,kid[0],kid[1]),yaw0:aqYaw(d.x,d.z,kid[0],kid[1]),pit:0,roll:0,hop:-9,ph:9,t0:0,th:0,lane:8.85};P.push(W.diver);
    [[8.85,.45,0],[5.45,-.6,2],[8.85,.45,3.3]].forEach((q,i)=>P.push({k:i===1?1:0,st:'swim',lane:q[0],w:q[1],th:q[2],x:0,z:0,y:-.55,yaw:0,pit:Math.PI/2,roll:0,hop:-9,ph:i}));
    W.pengM=[0,1].map(k=>{const m=new THREE.InstancedMesh(aqPengGeo(!!k),DCG.lit,P.filter(p=>p.k===k).length);m.frustumCulled=false;g.add(m);return m;});
    W.pengP=P.map(()=>new THREE.Vector3());W.pbub=aqBubbles(g,24,.08);}}

/* =====================================================================
   THE TOUCH TANK ROOM and THE DARK ROOM (jellyfish and the octopus)
   ===================================================================== */
/* a room: floor, ceiling and four walls facing in (each a texture or a colour) */
function aqRoom(g,cx,cz,w,d,h,o){aqPlane(g,o.floor,w,d,cx,0,cz,-Math.PI/2);aqPlane(g,o.ceil,w,d,cx,h,cz,Math.PI/2);
  aqPlane(g,o.back,w,h,cx,h/2,cz-d/2,0);aqPlane(g,o.wall,w,h,cx,h/2,cz+d/2,0,Math.PI);aqPlane(g,o.wall,d,h,cx-w/2,h/2,cz,0,Math.PI/2);aqPlane(g,o.side||o.wall,d,h,cx+w/2,h/2,cz,0,-Math.PI/2);}
function aqRR(cx,cy,hw,hh,r,hole){const p=hole?new THREE.Path():new THREE.Shape();p.moveTo(cx-hw+r,cy-hh);p.lineTo(cx+hw-r,cy-hh);p.quadraticCurveTo(cx+hw,cy-hh,cx+hw,cy-hh+r);p.lineTo(cx+hw,cy+hh-r);
  p.quadraticCurveTo(cx+hw,cy+hh,cx+hw-r,cy+hh);p.lineTo(cx-hw+r,cy+hh);p.quadraticCurveTo(cx-hw,cy+hh,cx-hw,cy+hh-r);p.lineTo(cx-hw,cy-hh+r);p.quadraticCurveTo(cx-hw,cy-hh,cx-hw+r,cy-hh);return p;}
function aqStarGeo(){const G=DCG,b=[];dcPut(b,G.sph,'#ff7a2a',0,0,0,.035,.02,.035);for(let i=0;i<5;i++){const a=i/5*6.2832;dcPut(b,G.sph,'#ff7a2a',Math.sin(a)*.06,0,Math.cos(a)*.06,.022,.016,.07,0,a,0);
  dcPut(b,G.sph,'#ffb070',Math.sin(a)*.05,.012,Math.cos(a)*.05,.008,.008,.04,0,a,0);}return aqBake(b);}
function aqCrabGeo(){const G=DCG,b=[];dcPut(b,G.sph,'#d8452e',0,.03,0,.07,.035,.055);[-1,1].forEach(s=>{dcPut(b,G.sph,'#111',s*.025,.07,.045,.009,.009,.009);dcPut(b,G.cyl,'#d8452e',s*.025,.055,.04,.004,.03,.004);
  dcPut(b,G.sph,'#e8553a',s*.08,.04,.06,.035,.02,.025,0,s*.5,0);for(let k=0;k<3;k++)dcPut(b,G.cyl,'#b8351e',s*.075,.02,-.02+k*.025,.006,.07,.006,0,0,s*1.0);});return aqBake(b);}
function aqBuildTouch(W){const g=W.areas.touch=new THREE.Group();W.scene.add(g);const G=DCG,T=AQTK,cx=300;
  const mu=aqMuralTex(),wm=aqStd({map:mu,roughness:.95});
  aqRoom(g,cx,0,12,10,3.6,{floor:aqStd({color:C('#3a4652'),roughness:.9}),ceil:aqStd({color:C('#dfe6ea'),roughness:1}),back:wm,wall:aqStd({map:mu,roughness:.95}),side:wm});
  {const d=[];dcPut(d,G.box,'#cfe6f4',cx-.4,1.25,4.84,1.8,2.5,.04);dcPut(d,G.box,'#3a424c',cx-.4,2.56,4.72,2.0,.12,.12);aqMesh(d,DCG.glow,g);
    const l=[];for(let i=0;i<3;i++)dcPut(l,G.box,'#fffaf0',cx-3+i*3,3.45,-1,1.4,.04,1.4);aqMesh(l,DCG.glow,g);}
  /* the basin: a low stone rim, a sandy floor with dancing light, water, two rocks */
  {const s=aqRR(T.x,-T.z,T.a,T.b,.5);s.holes.push(aqRR(T.x,-T.z,T.a-T.rim,T.b-T.rim,.4,true));const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:T.h,bevelEnabled:false,curveSegments:10}),aqStd({color:C('#4a5a62'),roughness:.8}));
    m.rotation.x=-Math.PI/2;g.add(m);
    const f=new THREE.Mesh(new THREE.ShapeGeometry(aqRR(T.x,-T.z,T.a-T.rim,T.b-T.rim,.4),10),aqStd({color:C('#c8b890'),roughness:1,emissive:C('#9adcff'),emissiveIntensity:.5,emissiveMap:aqCaust(.8,.8)}));f.rotation.x=-Math.PI/2;f.position.y=T.fy;g.add(f);
    const n=waterN.clone();n.needsUpdate=true;n.wrapS=n.wrapT=THREE.RepeatWrapping;n.repeat.set(.5,.5);W.wtex.push(n);
    const wa=new THREE.Mesh(new THREE.ShapeGeometry(aqRR(T.x,-T.z,T.a-T.rim,T.b-T.rim,.4),10),new THREE.MeshStandardMaterial({color:C('#5ab0c8'),transparent:true,opacity:.38,depthWrite:false,roughness:.06,metalness:.1,normalMap:n}));
    wa.rotation.x=-Math.PI/2;wa.position.y=T.wy;wa.renderOrder=6;g.add(wa);
    const r=[];dcPut(r,G.sph,'#6f6a5e',298.45,.13,-.95,.3,.17,.26);dcPut(r,G.sph,'#7a7466',301.75,.1,-1.45,.26,.12,.22);for(let i=0;i<9;i++)dcPut(r,G.sph,['#5a8a3a','#7a5a9a','#3f8a6a'][i%3],298.2+i*.45,.12,-1.75+(i%2)*.1,.06,.05+(i%3)*.03,.06);aqMesh(r,null,g);
    W.star=new THREE.Mesh(aqStarGeo(),DCG.lit);W.star.position.set(298.45,.315,-.95);W.star.frustumCulled=false;g.add(W.star);
    W.starTip=[];for(let i=0;i<5;i++){const a=i/5*6.2832;W.starTip.push(new THREE.Vector3(298.45+Math.sin(a)*.12,.33,-.95+Math.cos(a)*.12));}
    W.crab=new THREE.Mesh(aqCrabGeo(),DCG.lit);W.crab.position.set(301.45,T.fy+.01,-.75);W.crab.frustumCulled=false;g.add(W.crab);W.crabP=new THREE.Vector3(301.45,.2,-.75);
    const rm=new THREE.InstancedMesh(W.rayM.geometry,W.rayM.material,3);rm.frustumCulled=false;g.add(rm);W.rayT=rm;W.rayTP=new THREE.Vector3();
    W.touchP=new THREE.Vector3(299.4,.37,-.02);}}
/* a jellyfish: a soft bell, frilly mouth arms and long thin tentacles (top of the bell at about +.12) */
function aqJellyGeo(){const G=DCG,b=[],bell=new THREE.SphereGeometry(1,16,8,0,6.2832,0,Math.PI*.5);dcPut(b,bell,'#ffffff',0,0,0,.16,.12,.16);
  for(let i=0;i<4;i++){const a=i/4*6.2832+.4;dcPut(b,G.cone,'#d8d8ff',Math.cos(a)*.03,-.15,Math.sin(a)*.03,.03,.3,.012,Math.PI,a,0);}
  for(let i=0;i<10;i++){const a=i/10*6.2832;dcPut(b,G.cyl,'#ffffff',Math.cos(a)*.14,-.24,Math.sin(a)*.14,.006,.48,.006);}return aqBake(b);}
/* the octopus: one mesh, eight arms that curl (the arm number and how far along it is go to the shader) */
function aqOctoGeo(){const P=[],N=[],U=[],AR=[],AL=[],push=(p,n,u,a,l)=>{P.push(p[0],p[1],p[2]);N.push(n[0],n[1],n[2]);U.push(u[0],u[1]);AR.push(a);AL.push(l);};
  /* the body: a soft bag tilted back */
  const sg=new THREE.SphereGeometry(1,18,14).toNonIndexed(),sp=sg.attributes.position,sn=sg.attributes.normal,su=sg.attributes.uv;
  for(let i=0;i<sp.count;i++){const x=sp.getX(i),y=sp.getY(i),z=sp.getZ(i);const yy=y*.24+.22,zz=z*.2-.08-Math.max(0,y)*.08;push([x*.19,yy,zz],[sn.getX(i),sn.getY(i),sn.getZ(i)],[su.getX(i),su.getY(i)],-1,0);}
  /* the arms */
  const S=14,R=8;for(let a=0;a<8;a++){const ang=a/8*6.2832+.2,dx=Math.cos(ang),dz=Math.sin(ang);const ring=[];
    for(let i=0;i<=S;i++){const s=i/S,d=.06+.5*s,y=.1-.08*ss(0,.4,s)+.07*s*s*s,cx=dx*d,cz=dz*d,rad=.058*(1-s)+.01;const rg=[];
      for(let j=0;j<=R;j++){const t=j/R*6.2832,nx=Math.cos(t)*-dz,ny=Math.sin(t),nz=Math.cos(t)*dx;rg.push([[cx+nx*rad,y+ny*rad,cz+nz*rad],[nx,ny,nz],[j/R,s]]);}ring.push(rg);}
    for(let i=0;i<S;i++)for(let j=0;j<R;j++){const q=[ring[i][j],ring[i][j+1],ring[i+1][j+1],ring[i][j],ring[i+1][j+1],ring[i+1][j]];q.forEach((v,k)=>push(v[0],v[1],v[2],a,(k===2||k===4||k===5)?(i+1)/S:i/S));}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
  G.setAttribute('aArm',new THREE.Float32BufferAttribute(AR,1));G.setAttribute('aAlong',new THREE.Float32BufferAttribute(AL,1));G.computeBoundingSphere();return G;}
function aqOctoMat(){const m=new THREE.MeshStandardMaterial({color:C('#c8452e'),map:aqSpotTex(),roughness:.5,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.uniforms.uAqT=AQU.t;sh.uniforms.uHi=AQU.hi;sh.uniforms.uSpot=AQU.spot;
    sh.vertexShader='uniform float uAqT;uniform float uHi;attribute float aArm;attribute float aAlong;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nif(aAlong>0.0){float an=sin(uAqT*1.6+aArm*0.9)*0.35*aAlong;float c=cos(an),s=sin(an);transformed.xz=mat2(c,-s,s,c)*transformed.xz;'+
      'transformed.y+=(sin(uAqT*2.3+aArm*1.7+aAlong*4.0)*0.03+step(abs(aArm-uHi),0.1)*0.28*aAlong)*aAlong;}');
    sh.fragmentShader='uniform float uSpot;\n'+sh.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\nvec4 texelColor=texture2D(map,vUv);texelColor=mapTexelToLinear(texelColor);diffuseColor.rgb*=mix(vec3(1.0),texelColor.rgb,uSpot);\n#endif');};
  m.customProgramCacheKey=()=>'aqocto';return m;}
function aqBuildDark(W){const g=W.areas.dark=new THREE.Group();W.scene.add(g);const G=DCG,cx=400;
  const wm=aqStd({color:C('#0b0e14'),roughness:1});aqRoom(g,cx,0,14,10,3.4,{floor:aqStd({color:C('#141820'),roughness:1}),ceil:wm,back:wm,wall:wm});
  {const d=[];dcPut(d,G.box,'#2a3a4c',cx-.4,1.25,4.84,1.8,2.5,.04);aqMesh(d,DCG.glow,g);}
  /* three tall round jellyfish tanks, lit from below */
  {const gt=aqGlowTex(),b=[];W.jbk=[];W.jx=[397.4,400,402.6];W.jx.forEach(x=>{dcPut(b,G.cyl,'#1a1f28',x,.225,-3.6,.85,.45,.85);dcPut(b,G.cyl,'#1a1f28',x,2.95,-3.6,.85,.2,.85);
      const bm=new THREE.MeshBasicMaterial({map:gt,color:C('#ff6fb5'),side:THREE.BackSide,fog:false});const bk=new THREE.Mesh(new THREE.CylinderGeometry(.68,.68,2.4,32,1,true),bm);bk.position.set(x,1.65,-3.6);g.add(bk);W.jbk.push(bm);
      const gl=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,2.4,32,1,true),new THREE.MeshBasicMaterial({color:C('#bfe4f0'),transparent:true,opacity:.1,depthWrite:false,fog:false}));gl.position.set(x,1.65,-3.6);gl.renderOrder=9;g.add(gl);});
    aqMesh(b,null,g);
    const r=aqRng(12),J=W.jd=[];W.jx.forEach((x,k)=>{for(let i=0;i<7;i++){const a=r()*6.28,rr=r()*.38;J.push({x:x+Math.cos(a)*rr,z:-3.6+Math.sin(a)*rr,y:.9+r()*1.5,ph:r()*6.28,s:.7+r()*.5,vy:0,c:['#ffffff','#ffe0f0','#e0f0ff'][(r()*3)|0]});}});
    const jm=aqWig(new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}),'jelly',.35,0,2.2,0);
    const m=new THREE.InstancedMesh(aqJellyGeo(),jm,J.length);m.frustumCulled=false;m.renderOrder=7;J.forEach((j,i)=>m.setColorAt(i,aqC(j.c)));m.instanceColor.needsUpdate=true;g.add(m);W.jellyM=m;W.jellyMat=jm;
    W.jTint=C('#ff6fb5').clone();W.jWant=W.jTint.clone();}
  /* the octopus tank in the right wall: a cabinet with a glass window, rocks and a den */
  {const dk=aqStd({color:C('#1c222a'),roughness:.8}),sand=aqStd({color:C('#b8a880'),roughness:1,emissive:C('#9adcff'),emissiveIntensity:.35,emissiveMap:aqCaust(.6,.6)});
    const bot=new THREE.Mesh(new THREE.BoxGeometry(1.5,.7,3.5),[dk,dk,sand,dk,dk,dk]);bot.position.set(406.2,.35,0);g.add(bot);
    const top=new THREE.Mesh(new THREE.BoxGeometry(1.5,.25,3.5),dk);top.position.set(406.2,2.325,0);g.add(top);
    [-1,1].forEach(s=>{const sd=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.5,.25),dk);sd.position.set(406.2,1.45,s*1.625);g.add(sd);});
    aqPlane(g,aqStd({map:rep(aqRockTex(),2,1.2),roughness:1,color:C('#8a9aa0')}),3.0,1.5,406.85,1.45,0,0,-Math.PI/2);
    const r=[];dcPut(r,G.sph,'#6a665c',406.55,.78,-.95,.32,.36,.45);dcPut(r,G.sph,'#5a564c',406.6,.75,-.35,.25,.22,.25);dcPut(r,G.sph,'#77726a',406.35,1.05,-1.05,.28,.18,.3);dcPut(r,G.sph,'#6f6a60',406.7,.8,.95,.3,.3,.35);
    for(let i=0;i<6;i++)dcPut(r,G.sph,['#7a5a9a','#3f8a6a','#c86a3a'][i%3],406.3+(i%2)*.3,.74,-1.2+i*.45,.07,.06+(i%3)*.04,.07);aqMesh(r,null,g);
    const gl=aqPlane(g,new THREE.MeshBasicMaterial({color:C('#bfe4f0'),transparent:true,opacity:.08,depthWrite:false}),3.0,1.5,405.58,1.45,0,0,-Math.PI/2);gl.renderOrder=9;
    const O=new THREE.Group();O.position.set(406.15,.7,.25);g.add(O);const om=new THREE.Mesh(aqOctoGeo(),aqOctoMat());om.frustumCulled=false;O.add(om);
    const e=[];[-1,1].forEach(s=>{dcPut(e,G.sph,'#f4efe0',s*.1,.3,.06,.04,.045,.04);dcPut(e,G.box,'#111',s*.11,.3,.095,.02,.008,.01);});const em=aqMesh(e,null,O);em.frustumCulled=false;
    W.octo={g:O,mat:om.material,col:C('#c8452e').clone(),want:C('#c8452e').clone(),spot:0,spotW:0,home:new THREE.Vector3(406.15,.7,.25),den:new THREE.Vector3(406.28,.72,-.62),out:0,outW:1,eye:em};
    W.octoP=new THREE.Vector3(406.15,.95,.25);W.octoTip=[];for(let a=0;a<8;a++)W.octoTip.push(new THREE.Vector3());}}

/* =====================================================================
   PEOPLE: the child, the grown-up, the aquarium helper and visitors (dcFig rigs from dance.js)
   ===================================================================== */
function aqBuildCast(W){const S=W.scene,cast=new THREE.Group();S.add(cast);W.cast=cast;
  const add=o=>{const F=dcFig(o);cast.add(F.g);dcRest(F.cur);dcCalib(F);dcRest(F.cur);F.mv='idle';F.mb=0;F.mt=-9;F.gy=0;F.fy=0;F.ph=0;F.post=null;F.gyFn=null;F.g.traverse(m=>m.frustumCulled=false);return F;};
  const K=add(DCGIRL);   /* our girl */
  const A=add({L:.92,T:.54,R:.15,A:.6,W:.2,lr:.064,ar:.045,fh:.06,fl:.21,skin:'#e0ac85',top:'#5a6f8f',sleeve:'long',leg:'#2f3a4f',shoe:'#6a4a35',sole:'#2a2018',hair:'#3a2618',beard:'#3a2618'});   /* Dad */
  const B=add(DCMOM);   /* Mom: on the child's other side (dcTwin) */
  const Sf=add({L:.9,T:.52,R:.15,A:.6,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#8a5a3c',top:'#1f6f8a',sleeve:'tee',leg:'#2a2a33',shoe:'#333',sole:'#222',hair:'#1a1a1e',hs:'puff'});
  const V=[add({L:.88,T:.5,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#f2cfb3',top:'#c94f3a',sleeve:'long',leg:'#3a3a4a',shoe:'#e9ecef',sole:'#c9ced6',hair:'#c9a24a',hs:'bun'}),
    add({kid:1,L:.5,T:.36,R:.165,A:.36,W:.16,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#f2cfb3',top:'#ffd23f',sleeve:'tee',leg:'#3a5a8a',shoe:'#ff5fa8',sole:'#c9ced6',hair:'#c9a24a',hs:'bun'}),
    add({L:.95,T:.55,R:.15,A:.62,W:.21,lr:.066,ar:.046,fh:.06,fl:.22,skin:'#8a5a3c',top:'#3f8a5a',sleeve:'long',leg:'#2a2a33',shoe:'#5a3a25',sole:'#222',hair:'#1a1a1e'}),
    add({kid:1,L:.48,T:.35,R:.165,A:.35,W:.155,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#8a5a3c',top:'#ff9fd0',sleeve:'long',leg:'#5a3a6a',shoe:'#e9ecef',sole:'#c9ced6',hair:'#1a1a1e',hs:'puff'}),
    add({L:.88,T:.52,R:.15,A:.58,W:.2,lr:.062,ar:.044,fh:.06,fl:.2,skin:'#e0ac85',top:'#8a6ad0',sleeve:'long',leg:'#4a4a52',shoe:'#3a3a3a',sole:'#222',hair:'#d8d8d8'})];
  V.forEach((F,i)=>F.ph=i*1.37);
  /* the helper's fish badge (painted on, a little in front of the shirt) */
  {const b=[];dcPut(b,DCG.sph,'#ffd23f',.07,Sf.T*.72,Sf.W*.8,.035,.02,.012);aqMesh(b,null,Sf.torso);}
  const bt=aqBlobTex();[K,A,B,Sf].concat(V).forEach(F=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,fog:false}));
    m.rotation.x=-Math.PI/2;m.renderOrder=2;m.frustumCulled=false;S.add(m);F.blob=m;});
  AQ.F={K,A,B,S:Sf,V,all:[K,A,B,Sf].concat(V)};}
function aqBuild(){if(AQ.built)return;AQ.built=true;dcGeo();const S=new THREE.Scene();S.background=new THREE.Color(0x9cc8ee);S.fog=new THREE.Fog(0xbcd6ee,120,400);
  const W=AQ.W={scene:S,areas:{},caust:[],wtex:[],boats:[],shafts:[]};
  W.hemi=new THREE.HemisphereLight(0xdfeaff,0x8a8070,.9);S.add(W.hemi);W.sun=new THREE.DirectionalLight(0xfff1dc,1.3);S.add(W.sun);S.add(W.sun.target);
  W.p1=new THREE.PointLight(0xffffff,0,20,2);S.add(W.p1);W.p2=new THREE.PointLight(0xffffff,0,20,2);S.add(W.p2);
  W.sky=new THREE.Mesh(new THREE.SphereGeometry(300,24,14),new THREE.MeshBasicMaterial({map:aqSkyTex(),side:THREE.BackSide,depthWrite:false,fog:false}));W.sky.renderOrder=-1;W.sky.frustumCulled=false;S.add(W.sky);
  W.bubT=aqBubTex();W.dotT=aqDotTex();W.shellT=aqShellTex();
  aqBuildOut(W);aqBuildMain(W);aqBuildTouch(W);aqBuildDark(W);aqBuildCast(W);aqBuildFx(W);
  for(const k in W.areas)W.areas[k].visible=false;}
function aqBuildFx(W){const n=18,pos=new Float32Array(n*3),B=new Float32Array(n*3),r=aqRng(3);for(let i=0;i<n;i++){const a=r()*6.28,e=r()*1.2-.2,d=.15+r()*.3;B[i*3]=Math.cos(a)*Math.cos(e)*d;B[i*3+1]=Math.sin(e)*d+.05;B[i*3+2]=Math.sin(a)*Math.cos(e)*d;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));W.spkM=new THREE.PointsMaterial({map:W.dotT,size:.16,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  W.spk=new THREE.Points(g,W.spkM);W.spk.renderOrder=30;W.spk.frustumCulled=false;W.spk.visible=false;W.spkB=B;W.scene.add(W.spk);}

/* ---------- poses (on top of dance.js DCPOSE) ---------- */
const AQPOSE={
  look(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=-.25;o[DCTY]=.04;},
  lookup(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=-.7;o[DCTX]=-.08;},
  lookdn(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=.38;o[DCTX]=.14;},
  point(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,1.75,1.2,.12,0);o[DCHX]=-.22;},
  pointw(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,1.5,1.35,.1,0);o[DCHX]=-.1;},
  pointup(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,2.45,.75,.15,0);o[DCHX]=-.5;},
  pointdn(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,1.15,1.3,.1,0);o[DCHX]=.3;o[DCTX]=.12;},
  waddle(o,b,F){dcRest(o);const s=Math.sin(b*3.4),a=Math.max(0,s),c=Math.max(0,-s);dcArm(o,0,.5,-.1,.05,0);dcArm(o,1,.5,-.1,.05,0);o[DCTZ]=.17*s;o[DCHZ]=-.06*s;
    dcLeg(o,0,.2*a,.04,.35*a,0);dcLeg(o,1,.2*c,.04,.35*c,0);o[DCYW]=.12*s;o[DCHX]=-.1;},
  touch(o,b,F){dcRest(o);o[DCTX]=.8;o[DCHX]=-.05;dcDip(o,.1);dcArm(o,0,.3,.5,.4,0);},
  wash(o,b,F){dcRest(o);const w=Math.sin(b*9);dcArm(o,0,1.05,F.clapAz-.3+.1*w,1.3,0);dcArm(o,1,1.05,F.clapAz-.3-.1*w,1.3,0);o[DCHX]=.3;o[DCTX]=.08;},
  squish(o,b,F){dcRest(o);const k=.5+.5*Math.sin(b*2.6);dcArms2(o,.7+1.7*k,.4,.35,0);dcDip(o,.2*(1-k));o[DCHX]=-.3;},
  toss(o,b,F){DCPOSE.idle(o,b,F);const k=ss(0,.45,b)-ss(.6,1.3,b);dcArm(o,1,.35+2.0*k,1.1,.3+.5*(1-k),0);dcArm(o,0,.25,.3,.6,0);o[DCTX]=-.05*k;},
  bucket(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,.3,.6,1.2,0);o[DCHX]=.15;},
  march(o,b,F){const B=b*.8;DCPOSE.march(o,B,F);o[DCLP]*=.45;o[DCLM]*=.45;o[DCLP+2]*=.45;o[DCLM+2]*=.45;},
  clap(o,b,F){DCPOSE.clap(o,b,F);},yay(o,b,F){DCPOSE.yay(o,b,F);},wave(o,b,F){DCPOSE.hello(o,b,F);},idle(o,b,F){DCPOSE.idle(o,b,F);},shh(o,b,F){DCPOSE.idle(o,b,F);}};
function aqDo(F,mv){if(!F||F.mv===mv)return;F.pa.set(F.cur);F.mv=mv;F.mb=AQ.t;F.mt=AQ.t;}
function aqPlace(F,x,z,yaw,gy){F.rt=null;F.px=x;F.pz=z;F.yaw=F.yawT=F.face=yaw||0;F.wk=0;F.snap=true;F.gy=gy||0;F.fy=F.gy;F.post=null;F.patrol=null;if(F.gyFn){F.gy=F.fy=F.gyFn(x,z);}}
function aqFaceTo(F,x,z){return Math.atan2(x-F.px,z-F.pz);}
function aqWalk(F,pts,speed,face,dur){const R=dcRoute(pts,.5);F.rt=R;F.rt0=AQ.t;F.rtD=dur||Math.max(.8,R.L/(speed||.95)*1.2);F.face=face==null?F.yaw:face;F.dist=0;return F.rtD;}
/* the child and the grown-up walk together: same start and same arrival */
function aqWalk2(kp,ap,kf,af,speed){const K=AQ.F.K,A=AQ.F.A,rk=dcRoute(kp,.5),ra=dcRoute(ap,.5),d=Math.max(.8,Math.max(rk.L,ra.L)/(speed||.95)*1.2);aqWalk(K,kp,0,kf,d);aqWalk(A,ap,0,af,d);return d;}
const aqRo={x:0,z:0,hx:0,hz:1};
function aqFloorApply(F,dt){let v=0;if(F.rt){const R=F.rt,u=clamp((AQ.t-F.rt0)/F.rtD,0,1),e=ss(0,1,u),s=e*R.L;v=(u>0&&u<1)?6*u*(1-u)/F.rtD*R.L:0;dcRAt(R,s,aqRo);F.px=aqRo.x;F.pz=aqRo.z;F.dist=s;if(v>.05)F.yawT=Math.atan2(aqRo.hx,aqRo.hz);if(u>=1){F.rt=null;F.yawT=F.face;}}
  if(F.gyFn){F.gy=F.fy=F.gyFn(F.px,F.pz);}
  F.wk+=((v>.04?1:0)-F.wk)*(1-Math.exp(-dt/.16));F.wa=clamp(v/.9,0,1)*.42;F.yaw+=aqWrap(F.yawT-F.yaw)*(1-Math.exp(-dt/.22));
  const t=F.tgt,w=ss(0,.42,AQ.t-F.mt),b=(AQ.t-F.mb)*1.6+F.ph;(AQPOSE[F.mv]||DCPOSE[F.mv]||DCPOSE.idle)(F.pb,b,F);
  if(w<1){for(let i=0;i<DCN;i++)t[i]=aqL(F.pa[i],F.pb[i],w);}else t.set(F.pb);
  if(F.wk>.002){DCPOSE.walk(F.pw,0,F);for(let i=0;i<DCN;i++)t[i]=aqL(t[i],F.pw[i],F.wk);}
  const c=F.cur,k=F.snap?1:1-Math.exp(-dt/.06);F.snap=false;for(let i=0;i<DCN;i++)c[i]+=(t[i]-c[i])*k;
  dcApply(F,c);if(F.gy){F.g.position.y+=F.gy;F.g.updateMatrixWorld(true);}}
/* two-bone arm reach (the same method as climb.js, own scratch vectors) */
function aqIK(root,mid,l1,l2,T,P,sgn){root.getWorldPosition(aqV);aqV2.copy(T).sub(aqV);const D=aqV2.length(),Dc=clamp(D,Math.abs(l1-l2)+1e-3,(l1+l2)*.9995);
  const ci=clamp((l1*l1+l2*l2-Dc*Dc)/(2*l1*l2),-1,1),th=sgn*(Math.PI-Math.acos(ci));mid.rotation.set(th,0,0);
  aqA0.set(0,-l1-l2*Math.cos(th),-l2*Math.sin(th)).normalize();aqB0.set(0,-1,0);aqB0.addScaledVector(aqA0,-aqB0.dot(aqA0)).normalize();aqC0.crossVectors(aqA0,aqB0);
  if(D<1e-5)aqA1.set(0,-1,0);else aqA1.copy(aqV2).multiplyScalar(1/D);aqB1.copy(P).addScaledVector(aqA1,-P.dot(aqA1));if(aqB1.lengthSq()<1e-8)aqB1.set(0,0,1).addScaledVector(aqA1,-aqA1.z);aqB1.normalize();aqC1.crossVectors(aqA1,aqB1);
  aqM.makeBasis(aqA1,aqB1,aqC1);aqM2.makeBasis(aqA0,aqB0,aqC0).transpose();aqM.multiply(aqM2);aqQ.setFromRotationMatrix(aqM);
  root.parent.getWorldQuaternion(aqQ2);root.quaternion.copy(aqQ2.invert()).multiply(aqQ);root.updateMatrixWorld(true);}
function aqHandTo(F,s,T,pole){F.tw[s].rotation.set(0,0,0);if(pole)aqP2.copy(pole);else{aqP2.set(0,-1,0);aqS.set(s?-1:1,0,0).applyQuaternion(F.g.quaternion);aqP2.addScaledVector(aqS,.7);}
  aqIK(F.sh[s],F.el[s],F.A1,F.A2+F.o.ar*.5,T,aqP2,-1);}
function aqSide(F,s,out){const k=s?-1:1;return out.set(Math.cos(F.yaw)*k,0,-Math.sin(F.yaw)*k);}
/* holding hands: the child's hand on the grown-up's side meets the grown-up's hand */
function aqHands(){const K=AQ.F.K,A=AQ.F.A,dx=A.px-K.px,dz=A.pz-K.pz;if(dx*dx+dz*dz>1.25||Math.abs(K.gy-A.gy)>.25)return;const xs=Math.cos(K.yaw)*dx-Math.sin(K.yaw)*dz,ks=xs>0?0:1,as=1-ks;
  K.sh[ks].getWorldPosition(aqV4);A.sh[as].getWorldPosition(aqV5);aqV4.lerp(aqV5,.42);aqV4.y=Math.min(aqV4.y,A.g.position.y+.74);aqHandTo(K,ks,aqV4);aqHandTo(A,as,aqV4);}
function aqShhPost(F){aqV4.set(0,F.R*.62,F.R*1.25);F.head.localToWorld(aqV4);aqV6.set(0,-1,0);aqSide(F,1,aqV5);aqV6.addScaledVector(aqV5,.5);aqHandTo(F,1,aqV4,aqV6);}
function aqTouchPost(F){aqHandTo(F,1,AQ.W.touchP);}
function aqTossHand(out){const S=AQ.F.S;S.g.updateMatrixWorld(true);out.copy(S.hand);S.el[1].localToWorld(out);return out;}
/* where everybody else stands in each place: [x, z, facing (angle, or a point [x,z]), pose, raise, patrol] */
function aqFace(x,z,f){return Array.isArray(f)?Math.atan2(f[0]-x,f[1]-z):f;}
function aqCrowdOf(a){const rp=aqPol(aqRampTh(.3),aqRampR(.3)),dp=aqPol(20*Math.PI/180,6.4),p1=aqPol(120*Math.PI/180,11.6),p2=aqPol(160*Math.PI/180,11.6);
  return {out:{V:[[21.2,8.6,[40,8.6],'look'],[21.2,9.4,[40,9.4],'pointw'],[15.6,-.6,[15.6,2.5],'look'],null,[-10,10,Math.PI/2,'idle',0,[[-10,10],[12,10]]]]},
    main:{S:[202.2,10.9,[199.4,11.6],'idle'],V:[[205.6,8.3,[AQHX,0],'pointw'],[206.3,7.55,[AQHX,0],'look'],[rp[0],rp[1],[AQHX,0],'look',aqRampY(.3)],[dp[0],dp[1],[AQHX,0],'lookdn',AQDY],[p1[0],p1[1],0,'idle',0,[p1,p2]]]},
    touch:{S:[300.4,-2.6,[300,-1],'lookdn'],V:[null,[302.95,.15,[301.6,-.8],'look'],null,[302.45,-.8,[301.5,-.8],'lookdn'],null]},
    dark:{V:[[402.6,-1.55,[402.6,-3.6],'lookup'],[403.3,-1.25,[402.6,-3.6],'pointup'],null,null,[397.0,1.2,[397.4,-3.6],'look']]}}[a]||{};}
function aqCrowd(a){const L=aqCrowdOf(a),F=AQ.F,set=(f,q)=>{const on=!!q;f.g.visible=on;f.blob.visible=on;f.gyFn=null;if(!q)return;aqPlace(f,q[0],q[1],aqFace(q[0],q[1],q[2]),q[4]||0);f.mv='';aqDo(f,q[3]);f.snap=true;
    if(q[5]){f.patrol=q[5];f.pi=1;f.pw0=AQ.t+2;}};
  set(F.S,L.S);F.V.forEach((f,i)=>set(f,L.V&&L.V[i]));}
function aqPatrol(f){if(!f.patrol||f.rt||AQ.t<f.pw0)return;const P=f.patrol,a=P[1-f.pi],b=P[f.pi];aqWalk(f,[[f.px,f.pz],b],.7,Math.atan2(b[0]-a[0],b[1]-a[1]));f.pi=1-f.pi;f.pw0=AQ.t+f.rtD+2.5;}
/* Mom walks on the child's other side from Dad: keep her feet on a real floor. On the ramp and the top deck she stays between the
   glass rail and the wall (she was being put past the rail, over the tank); at the touch tank she stays out of the stone rim */
function aqKeep(x,z){const g=AQ.F.A.gyFn;
  if(g===aqMidY||g===aqTopY){const r=Math.hypot(x-AQHX,z),th=aqAng(x,z);let lo,hi;
    if(g===aqTopY){const u=aqRampU(x,z,1);if(u>=1||u<.75){lo=5.5;hi=7.0;}else{const c=aqRampR(u);lo=c-.76;hi=c+.68;}}
    else{const c=aqRampR(aqRampU(x,z,0));lo=c-.76;hi=c+.68;}
    const rr=clamp(r,lo,hi);if(rr!==r){x=AQHX+rr*Math.cos(th);z=rr*Math.sin(th);}}
  if(AQ.area==='touch'){const T=AQTK;if(Math.abs(x-T.x)<T.a+.25&&Math.abs(z-T.z)<T.b+.25)z=T.z+T.b+.25;}
  return [x,z];}
const aqTW={place:(F,x,z,y)=>{const p=aqKeep(x,z);aqPlace(F,p[0],p[1],y);},walk:(F,P,face,dur)=>aqWalk(F,P.map(q=>aqKeep(q[0],q[1])),0,face,dur),act:(F,mv)=>aqDo(F,mv),map:m=>m&&m.slice(0,5)==='point'?'look':m,posts:[aqShhPost]};
function aqPoseAll(dt){const F=AQ.F;dcTwin(F.B,F.K,F.A,aqTW);if(!F.A.gyFn&&!F.B.gyFn&&F.B.gy!==F.A.gy){F.B.gy=F.B.fy=F.A.gy;}for(let i=0;i<F.all.length;i++){const f=F.all[i];if(!f.g.visible)continue;if(f.patrol)aqPatrol(f);aqFloorApply(f,dt);}
  for(let i=0;i<F.all.length;i++){const f=F.all[i];if(f.g.visible&&f.post)f.post(f);}
  if(AQ.handsOn&&(F.K.rt||F.A.rt||AQ.handsStill)){aqHands();dcTwinHands(F.K,F.B,aqHandTo);}
  for(let i=0;i<F.all.length;i++){const f=F.all[i],b=f.blob;if(!f.g.visible){b.visible=false;continue;}b.visible=true;f.hip.getWorldPosition(aqV);b.position.set(aqV.x,f.fy+.012,aqV.z);b.scale.set(f.L*.95,f.L*.95,1);}}

/* ---------- effects ---------- */
function aqSparkle(p){AQ.spkT=AQ.t;AQ.spkP.copy(p);}
function aqSpkUpd(){const W=AQ.W,u=(AQ.t-AQ.spkT)/1.1;W.spk.visible=u>=0&&u<1;if(!W.spk.visible)return;const a=W.spk.geometry.attributes.position.array,b=W.spkB,p=AQ.spkP,s=.5+u*1.2;
  for(let i=0;i<a.length/3;i++){a[i*3]=p.x+b[i*3]*s;a[i*3+1]=p.y+b[i*3+1]*s+u*.2;a[i*3+2]=p.z+b[i*3+2]*s;}W.spk.geometry.attributes.position.needsUpdate=true;W.spkM.opacity=Math.sin(Math.PI*u);}

/* ---------- speech, captions, the big buttons, the map ---------- */
function aqEst(s){return .7+s.split(/\s+/).length*.36;}
function aqCap(e,w){const b=$('aqcap');if(!b)return;b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;}
function aqCapOff(){const b=$('aqcap');if(b)b.style.opacity=0;}
function aqSay(k){const q=AQSAY[k];if(!q)return 0;aqCap(q[0],q[1]);try{say(q[2]);}catch(e){}const d=aqEst(q[2]);AQ.sayEnd=AQ.t+d;return d;}
function aqHud(){if($('aqHud'))return;const st=document.createElement('style');st.textContent=
  '#aqHud{position:fixed;inset:0;pointer-events:none;z-index:4}#aqHud.hide{display:none}'+
  '#aqcap{position:fixed;left:50%;top:12px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:5px 20px 5px 12px;border-radius:24px;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 18px rgba(0,0,0,.35);transition:opacity .4s;opacity:0;max-width:calc(100% - 330px);width:max-content;box-sizing:border-box}'+
  '#aqcap span{font-size:32px;line-height:1;display:flex}#aqcap b{font-size:clamp(18px,3.2vw,27px);font-weight:800;color:#1d2440;line-height:1.08}'+
  '#aqcap .num,.aqb .num{display:inline-flex;align-items:center;justify-content:center;min-width:1.25em;height:1.25em;border-radius:50%;background:#ffd23f;color:#1d2440;font-style:normal;font-weight:800;font-size:28px}'+
  '#aqbtns{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);display:flex;gap:10px;justify-content:center;width:max-content;max-width:calc(100% - 16px)}'+
  '.aqb{pointer-events:auto;width:96px;height:90px;border:0;border-radius:22px;background:#fff;box-shadow:0 5px 0 #c9d3f2,0 8px 16px #0005;font:inherit;font-weight:800;font-size:15px;color:#1b2a5c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent;line-height:1.05;text-align:center}'+
  '.aqb span{font-size:40px;line-height:1.05;display:flex}.aqb .dot{display:inline-block;width:40px;height:40px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #0002}.aqb.glow{background:linear-gradient(#fff6c8,#ffd23f);animation:aqGlow 1s ease-in-out infinite}.aqb.tap{animation:aqTapA .3s ease-out}'+
  '@keyframes aqGlow{50%{transform:scale(1.1);box-shadow:0 5px 0 #d9a514,0 0 26px 10px #ffe95a}}@keyframes aqTapA{40%{transform:scale(.86)}}'+
  '#aqbtns.side{left:auto;right:14px;transform:none;bottom:14px}#aqskip{top:76px;right:10px;width:46px;height:46px;font-size:20px;opacity:.75;pointer-events:auto;border:0;padding:0}#aqbtns.hide,#aqmap.hide{display:none}'+
  '#aqmap{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);display:grid;grid-template-columns:repeat(4,auto);gap:8px;padding:10px;border-radius:24px;background:rgba(230,246,255,.93);box-shadow:0 8px 24px #0006;pointer-events:auto}'+
  '#aqmap .aqb{width:104px;height:84px;position:relative;font-size:14px}#aqmap .aqb span{font-size:36px}#aqmap .aqb.seen::after{content:"\\2713";position:absolute;right:6px;top:4px;width:24px;height:24px;border-radius:50%;background:#35c46a;color:#fff;font-size:16px;line-height:24px}'+
  '#aqmap .aqb.home{background:#fff4dc}'+
  '@media (orientation:portrait){#aqcap{top:78px;max-width:calc(100% - 24px)}#aqbtns{bottom:24px}#aqskip{top:140px}#aqmap{grid-template-columns:repeat(3,auto);bottom:20px}}'+
  '@media (orientation:landscape) and (max-height:430px){#aqcap{max-width:calc(100% - 300px)}#aqcap span{font-size:26px}#aqcap b{font-size:20px}.aqb{width:86px;height:80px;font-size:13px}.aqb span{font-size:34px}.aqb .dot{width:34px;height:34px}#aqmap{gap:6px;padding:7px;bottom:6px}#aqmap .aqb{width:92px;height:70px;font-size:12px}#aqmap .aqb span{font-size:30px}}'+
  '@media (orientation:landscape) and (max-height:340px){#aqmap .aqb{width:84px;height:62px}#aqmap .aqb span{font-size:26px}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='aqHud';h.className='hide';
  h.innerHTML='<div id="aqcap"></div><div id="aqbtns" class="hide"></div><div id="aqmap" class="hide"></div><button class="rb" id="aqskip" aria-label="Skip to the next part">⏭</button>';document.body.appendChild(h);
  const tap=e=>{const b=e.target.closest('button');if(!b)return;audioInit();b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');aqTapKey(b.dataset.k);};
  $('aqbtns').addEventListener('click',tap);$('aqmap').addEventListener('click',tap);
  $('aqskip').onclick=()=>{audioInit();aqSkip();};
  renderer.domElement.addEventListener('pointerdown',aqCanvasTap);}
function aqBtns(keys,glow,side){const k=keys.join(',')+'|'+(glow||'')+(side?'s':'');if(k===AQ.btnK)return;AQ.btnK=k;const e=$('aqbtns');e.classList.toggle('hide',!keys.length);e.classList.toggle('side',!!side);
  e.innerHTML=keys.map(q=>{const d=AQBTN[q];return '<button class="aqb'+(q===glow?' glow':'')+'" data-k="'+q+'" aria-label="'+d[1]+'"><span>'+d[0]+'</span>'+d[1]+'</button>';}).join('');}
function aqMap(on){const e=$('aqmap');if(!e)return;if(!on){e.classList.add('hide');AQ.mapK='?';return;}const home=AQ.nVis>=3,k=AQEXK.map(x=>AQ.visited[x]?1:0).join('')+home;e.classList.remove('hide');if(k===AQ.mapK)return;AQ.mapK=k;
  e.innerHTML=AQEX.map(x=>'<button class="aqb'+(AQ.visited[x[0]]?' seen':'')+'" data-k="'+x[0]+'" aria-label="'+x[2]+'"><span>'+x[1]+'</span>'+x[2]+'</button>').join('')+(home?'<button class="aqb home" data-k="home" aria-label="Go home"><span>🏠</span>Go home</button>':'');}
/* tapping things in the picture: each tappable thing has a (live) point and a size on screen */
function aqHot(list){AQ.hot.length=0;if(list)list.forEach(q=>AQ.hot.push({k:q[0],p:q[1],r:q[2]||70}));}
function aqCanvasTap(ev){if(!AQ.on||mode!=='aquarium'||!AQ.hot.length)return;audioInit();const x=ev.clientX,y=ev.clientY,sc=Math.min(innerWidth,innerHeight)/390;let best=null,bd=1e9;
  for(let i=0;i<AQ.hot.length;i++){const h=AQ.hot[i];aqV.copy(h.p).project(cam);if(aqV.z>1)continue;const sx=(aqV.x+1)/2*innerWidth,sy=(1-aqV.y)/2*innerHeight,d=Math.hypot(sx-x,sy-y);if(d<h.r*sc&&d<bd){bd=d;best=h;}}
  if(best){aqSparkle(best.p);aqTapKey(best.k);}}
function aqTapKey(k){if(!AQ.on)return;AQ.tapK=k;AQ.lastTap=AQ.t;}

/* =====================================================================
   THE DIRECTOR: each part is a little script (a generator) that waits for time, taps or people
   parts: arrive -> lobby -> map -> (an exhibit -> map)... -> bye
   ===================================================================== */
const aqW=s=>({k:'t',s}),aqWT=(keys,s)=>({k:'tap',keys,s}),aqWF=(f,s)=>({k:'fn',f,s});
function* aqTalk(k,x){const d=aqSay(k);yield aqW(d+(x||0));}
function aqWaitInit(w){if(!w)return {k:'t',until:AQ.t};if(w.k==='t')w.until=AQ.t+w.s;if(w.k==='tap'){w.until=AQ.t+(w.s||1e9);AQ.tapK=null;}if(w.k==='fn')w.until=AQ.t+(w.s||30);return w;}
function aqWaitDone(w){if(w.k==='t')return AQ.t>=w.until;
  if(w.k==='tap'){if(AQ.tapK&&w.keys.indexOf(AQ.tapK)>=0){AQ.wv=AQ.tapK;AQ.tapK=null;return true;}AQ.tapK=null;if(AQ.t>=w.until){AQ.wv=null;return true;}return false;}
  if(w.k==='fn'){if(w.f()||AQ.t>=w.until){AQ.wv=true;return true;}return false;}return true;}
function aqRun(){let g=0;while(AQ.gen&&g++<12){if(AQ.w&&!aqWaitDone(AQ.w))return;const v=AQ.wv;AQ.wv=undefined;let r;try{r=AQ.gen.next(v);}catch(e){console.error(e);r={done:true};}if(r.done){aqNext();continue;}AQ.w=aqWaitInit(r.value);}}
/* ask for a tap: say the line, show the buttons (and tappable things in the picture); returns the key, or null if nobody tapped.
   With no taps at all the guide helps, and the next waits get shorter so nothing drags. */
function* aqAsk(line,keys,glow,secs,hot,side){if(line)aqSay(line);aqBtns(keys,glow,side);aqHot(hot);const r=yield aqWT(keys,AQ.idleN>0?Math.min(secs||13,6):(secs||13));aqBtns([]);aqHot();
  if(r)AQ.idleN=0;else{if(!AQ.idleN)yield* aqTalk('help');AQ.idleN++;}return r;}
function aqCut(s){if(AQ.shot===s)return;AQ.shot=s;aqDip();AQ.camSnap=true;}
function aqSnap(){const s=AQ.snapNext;AQ.snapNext=false;return s;}
function aqNextUnvisited(){for(const k of AQEXK)if(!AQ.visited[k])return k;return AQEXK[0];}
function aqNext(){const s=AQ.seg;if(s==='arrive')return aqSeg('lobby');if(s==='lobby')return aqSeg('map');
  if(s==='map'){if(!AQ.choice||AQ.choice==='home')return aqSeg('bye');AQ.ex=AQ.choice;AQ.choice=null;return aqSeg('ex');}
  if(s==='ex'){if(!AQ.visited[AQ.ex]){AQ.visited[AQ.ex]=1;AQ.nVis++;}AQ.from=AQ.ex;return aqSeg(AQ.nVis>=AQEX.length?'bye':'map');}
  AQ.gen=null;}
const AQXG={tank:aqExTank,peng:aqExPeng,touch:aqExTouch,seals:aqExSeals,jelly:aqExJelly,octo:aqExOcto};
function aqSeg(s){AQ.seg=s;AQ.handsStill=false;AQ.w=null;AQ.wv=undefined;AQ.tapK=null;aqBtns([]);aqMap(false);aqHot();const F=AQ.F,W=AQ.W;F.K.post=F.A.post=F.S.post=null;F.K.gyFn=F.A.gyFn=null;AQU.hi.value=-9;W.breath=0;W.touch=0;W.fly=0;W.fish.visible=false;
  AQ.gen=s==='arrive'?aqPhArrive():s==='lobby'?aqPhLobby():s==='map'?aqPhMap():s==='ex'?AQXG[AQ.ex]():aqPhBye();}
function aqSkip(){if(!AQ.on)return;if(AQ.seg==='bye'){setMode('menu');return;}try{speechSynthesis.cancel();}catch(e){}aqDip();AQ.snapNext=true;AQ.camSnap=true;aqCapOff();
  if(AQ.seg==='map')AQ.choice=AQ.nVis>=3?'home':aqNextUnvisited();aqNext();}

/* ---------- outside: up from the station, along the harbor, to the doors ---------- */
const AQMAPK=[199.4,11.6],AQMAPA=[200.3,11.75];
function* aqPhArrive(){const F=AQ.F,K=F.K,A=F.A,W=AQ.W;aqArea('out');AQ.handsOn=true;AQ.from=null;
  aqPlace(K,-21.8,4.3,Math.PI/2);aqPlace(A,-21.8,5.0,Math.PI/2);aqDo(K,'idle');aqDo(A,'idle');AQ.shot='o_station';AQ.camSnap=true;
  yield aqW(.5);yield* aqTalk('aq',.1);
  aqWalk2([[-21.8,4.3],[-4,6.6],[3.6,6.6]],[[-21.8,5.0],[-4,7.3],[3.6,7.3]],Math.PI/2+.3,Math.PI/2+.3,1.15);AQ.shot='o_walk';const said={};
  while(K.rt){const x=K.px;if(x>-15&&!said.h){said.h=1;aqSay('harbor');AQ.shot='o_harbor';}if(x>-6.5&&!said.b){said.b=1;aqSay('boats');aqHorn();}yield aqW(.1);}
  AQ.shot='o_gulls';aqDo(K,'lookup');yield aqW(.4);
  const r=yield* aqAsk('gulls',['gull'],'gull',12,[['gull',W.gullP,110]]);if(r){aqSquawk();aqSparkle(W.gullP);aqDo(K,'pointup');yield* aqTalk('gull2',.2);}aqDo(K,'idle');
  aqWalk2([[3.6,6.6],[4.6,5.4],[5.3,-4.3]],[[3.6,7.3],[5.4,6.0],[6.0,-4.2]],Math.PI,Math.PI,1.1);AQ.shot='o_walk2';
  yield aqWF(()=>!K.rt,14);AQ.shot='o_door';aqDo(K,'lookup');yield aqW(.3);
  yield* aqAsk('door',['door'],'door',20,[['door',W.doorP,130]]);aqPop();}

/* ---------- inside: the giant tank, a hello, the aquarium manners ---------- */
function* aqPhLobby(){const F=AQ.F,K=F.K,A=F.A,S=F.S;aqArea('main');aqDip();AQ.camSnap=true;aqSnap();AQ.handsOn=true;AQ.from=null;
  aqPlace(K,199.65,13.2,Math.PI);aqPlace(A,200.35,13.3,Math.PI);aqPlace(S,199.9,10.35,0);aqDo(S,'idle');AQ.shot='l_wide';
  aqWalk2([[199.65,13.2],AQMAPK],[[200.35,13.3],AQMAPA],Math.PI,Math.PI,.9);
  yield aqW(.5);aqDo(K,'lookup');yield* aqTalk('wow',.2);yield* aqTalk('dim',.2);aqDo(K,'idle');
  aqCut('l_staff');S.yawT=S.face=aqFaceTo(S,K.px,K.pz);aqDo(S,'wave');K.yawT=K.face=aqFaceTo(K,S.px,S.pz);yield* aqTalk('hello',.1);aqDo(S,'idle');yield* aqTalk('rules',.1);
  AQ.handsOn=false;
  const R=[['quiet','shh',aqShhPost],['gentle','lookdn',null],['walk','march',null]];
  for(const q of R){yield* aqAsk(q[0],[q[0]],q[0],11);aqChime();aqDo(K,q[1]);K.post=q[2];if(q[0]==='walk'){AQ.handsOn=true;AQ.handsStill=true;}yield aqW(1.6);K.post=null;aqDo(K,'idle');}
  aqDo(K,'yay');aqDo(S,'clap');yield* aqTalk('good',.2);addStar(1);aqDo(K,'idle');aqDo(S,'idle');K.yawT=K.face=Math.PI;aqWalk(S,[[S.px,S.pz],[201.3,10.2],[202.2,10.9]],.8,aqYaw(202.2,10.9,199.4,11.6));}

/* ---------- the map: the child chooses where to go ---------- */
function* aqPhMap(){const F=AQ.F,K=F.K,A=F.A,S=F.S;aqArea('main');const sn=aqSnap();AQ.handsOn=true;
  if(!S.rt&&Math.hypot(S.px-202.2,S.pz-10.9)>.3){aqPlace(S,202.2,10.9,aqYaw(202.2,10.9,AQMAPK[0],AQMAPK[1]));aqDo(S,'idle');}
  if(sn||AQ.from){aqDip();AQ.camSnap=true;if(AQ.from&&!sn){aqPlace(K,199.65,13.2,Math.PI);aqPlace(A,200.35,13.3,Math.PI);aqWalk2([[199.65,13.2],AQMAPK],[[200.35,13.3],AQMAPA],Math.PI,Math.PI,1.0);}
    else{aqPlace(K,AQMAPK[0],AQMAPK[1],Math.PI);aqPlace(A,AQMAPA[0],AQMAPA[1],Math.PI);}}
  else if(Math.hypot(K.px-AQMAPK[0],K.pz-AQMAPK[1])>.1)aqWalk2([[K.px,K.pz],AQMAPK],[[A.px,A.pz],AQMAPA],Math.PI,Math.PI,1.0);
  aqDo(K,'idle');aqDo(A,'idle');if(AQ.shot==='l_staff')aqCut('l_map');else AQ.shot='l_map';AQ.from=null;
  aqSay(AQ.nVis===0?'map':AQ.nVis>=3?'map3':'map2');aqMap(true);
  let r=yield aqWT(AQEXK.concat(['home']),24);aqMap(false);
  if(!r){yield* aqTalk('auto');r=AQ.nVis>=3?'home':aqNextUnvisited();}
  AQ.choice=r;aqChime();
  yield* aqTalk('go_'+r,.1);}

/* ---------- goodbye ---------- */
function* aqPhBye(){const F=AQ.F,K=F.K,A=F.A,S=F.S;const sn=aqSnap();aqArea('main');if(sn||AQ.from||Math.hypot(K.px-AQMAPK[0],K.pz-AQMAPK[1])>.3){aqDip();AQ.camSnap=true;}
  aqPlace(K,AQMAPK[0],AQMAPK[1],Math.PI);aqPlace(A,AQMAPA[0],AQMAPA[1],Math.PI);AQ.handsOn=true;AQ.handsStill=true;AQ.shot='l_bye';yield aqW(.4);aqFinish();yield aqW(30);}
function aqFinish(){if(AQ.fin)return;AQ.fin=true;const id=AQ.id;aqBtns([]);aqMap(false);addStar(3);confetti();try{snd.fanfare();}catch(e){}aqSay('end');const F=AQ.F;AQ.handsOn=false;
  aqDo(F.K,'wave');aqDo(F.A,'wave');aqDo(F.S,'wave');F.K.yawT=F.K.face=aqYaw(F.K.px,F.K.pz,196.6,10.2);F.A.yawT=F.A.face=aqYaw(F.A.px,F.A.pz,196.6,10.2);F.S.yawT=F.S.face=aqFaceTo(F.S,F.K.px,F.K.pz);AQ.shot='l_bye';
  setTimeout(()=>{if(AQ.on&&AQ.id===id&&mode==='aquarium')confetti();},1800);clearTimeout(AQ.homeT);AQ.homeT=setTimeout(()=>{if(AQ.on&&AQ.id===id&&mode==='aquarium')setMode('menu');},8500);}

/* ---------- coming into an exhibit and going back out to the map ---------- */
function* aqComeIn(a,kp,ap,kf,af,o){const F=AQ.F,K=F.K,A=F.A;o=o||{};const cut=AQ.area!==a||o.cut;aqArea(a);const sn=aqSnap();if(cut||sn){aqDip();AQ.camSnap=true;}AQ.handsOn=true;
  K.gyFn=A.gyFn=o.gy||null;const kL=kp[kp.length-1],aL=ap[ap.length-1];
  if(sn){aqPlace(K,kL[0],kL[1],kf);aqPlace(A,aL[0],aL[1],af);}
  else{if(cut){const y0=Math.atan2(kp[1][0]-kp[0][0],kp[1][1]-kp[0][1]);aqPlace(K,kp[0][0],kp[0][1],y0);aqPlace(A,ap[0][0],ap[0][1],y0);}aqWalk2(kp,ap,kf,af,o.sp||1.05);}
  aqDo(K,'idle');aqDo(A,'idle');yield aqW(.05);}
function* aqGoOut(line){const F=AQ.F,K=F.K,A=F.A;K.post=A.post=null;AQ.handsOn=true;if(line){aqDo(K,'wave');yield* aqTalk(line,.1);}aqDo(K,'idle');aqDo(A,'idle');addStar(1);yield aqW(.3);}

/* ---------- the giant ocean tank: up the ramp ---------- */
function aqTankLook(){const K=AQ.F.K;return aqAng(K.px,K.pz);}
function* aqExTank(){const F=AQ.F,K=F.K,A=F.A,W=AQ.W;
  /* behind the fade: put a turtle and a shark where they will swim past the child soon */
  const tv=aqRampTh(.56);W.turt[0].th=tv-.9;W.turt[0].up=0;W.breath=0;W.rayD[0].ph=aqWrap(tv+.15-4.4-W.rayD[0].w*AQ.t);W.sharkD[0].ph=aqWrap(tv-3.9-W.sharkD[0].w*AQ.t);
  const k1=aqRampPts(.46,.56,-.1,8),a1=aqRampPts(.46,.56,.55,8),cf=p=>aqYaw(p[0],p[1],AQHX,0);
  yield* aqComeIn('main',k1,a1,cf(k1[8]),cf(a1[8]),{cut:true,gy:aqMidY,sp:.8});
  const fc=()=>{const y=aqYaw(K.px,K.pz,AQHX,0);K.yawT=K.face=y;A.yawT=A.face=aqYaw(A.px,A.pz,AQHX,0);};
  AQ.shot='t_ramp';yield aqW(.4);yield* aqTalk('t_in',.2);yield aqWF(()=>!K.rt,8);fc();aqDo(K,'look');aqDo(A,'look');
  AQ.shot='t_turtle';let r=yield* aqAsk('t_turtle',['turtle'],'turtle',14,[['turtle',W.turt[0].p,130]]);if(r){aqSparkle(W.turt[0].p);aqPop();}aqDo(K,'point');yield* aqTalk('t_turtle2',.2);aqDo(K,'look');
  r=yield* aqAsk('t_slow',['slow','fast'],null,13);if(r==='fast')yield* aqTalk('t_slowN',.2);else{aqDo(K,'yay');yield* aqTalk('t_slowY',.2);}aqDo(K,'look');
  AQ.shot='t_shark';r=yield* aqAsk('t_shark',['shark'],'shark',14,[['shark',W.sharkP,140]]);if(r){aqSparkle(W.sharkP);aqPop();}aqDo(K,'point');yield* aqTalk('t_shark2',.2);aqDo(K,'look');
  AQ.shot='t_ramp';yield* aqTalk('t_school',.2);r=yield* aqAsk('t_col',['yellow','blue'],null,13);if(r==='blue')yield* aqTalk('t_colN',.2);else{aqDo(K,'yay');yield* aqTalk('t_colY',.2);}
  AQ.shot='t_down';aqDo(K,'pointdn');yield* aqTalk('t_ray',.3);yield* aqTalk('t_reef',.3);aqDo(K,'look');
  /* up to the top: behind a fade, onto the last part of the ramp; the turtle is sent up to breathe */
  aqSay('t_up');yield aqW(1.2);
  const kp=aqRampPts(.9,1,-.1,6).concat(aqArcPts(AQDEC0+.02,AQDEC0+.62,6.2,5)),ap=aqRampPts(.9,1,.55,6).concat(aqArcPts(AQDEC0+.02,AQDEC0+.62,6.9,5));
  const kE=kp[kp.length-1];W.turt[0].th=aqAng(kE[0],kE[1])-.55*Math.sign(W.turt[0].w);W.breath=1;
  yield* aqComeIn('main',kp,ap,cf(kE),cf(ap[ap.length-1]),{cut:true,gy:aqTopY,sp:.9});AQ.shot='t_upw';yield aqWF(()=>!K.rt,10);fc();aqDo(K,'lookdn');aqDo(A,'lookdn');
  AQ.shot='t_top';yield* aqTalk('t_top',.4);yield aqWF(()=>W.turt[0].up>.9,8);AQ.shot='t_breath';aqPuff();aqBubEmit(W.tbub,W.turt[0].p.x,W.turt[0].p.y,W.turt[0].p.z,AQWY,8,.3);yield* aqTalk('t_breath',.2);
  r=yield* aqAsk('t_wave',['wave'],'wave',12);aqDo(K,'wave');aqDo(A,'wave');yield aqW(1.4);W.breath=0;AQ.shot='t_top';
  yield* aqGoOut('t_bye');}

/* ---------- the penguins ---------- */
const AQPENGK=[203.14,9.65],AQPENGA=[204.08,9.62];
function* aqExPeng(){const F=AQ.F,K=F.K,A=F.A,W=AQ.W;const R0=W.rocks[0];
  yield* aqComeIn('main',[[K.px,K.pz],AQPENGK],[[A.px,A.pz],AQPENGA],aqYaw(AQPENGK[0],AQPENGK[1],R0.x,R0.z),aqYaw(AQPENGA[0],AQPENGA[1],R0.x,R0.z),{sp:.95});
  AQ.shot='p_wide';yield aqW(.3);yield* aqTalk('p_in',.2);yield aqWF(()=>!K.rt,8);aqDo(K,'lookdn');AQ.shot='p_rock';yield* aqTalk('p_bw',.3);
  aqSay('p_count');for(let i=0;i<5;i++){const j=W.pCount[i];const r=yield* aqAsk(null,['count'],'count',i?9:13,[['count',W.pengP[j],70]]);W.peng[j].hop=AQ.t;aqPop();aqSparkle(W.pengP[j]);aqDo(K,'pointdn');yield* aqTalk('n'+(i+1),.15);}
  aqDo(K,'yay');yield* aqTalk('p_five',.2);aqDo(K,'idle');
  AQ.shot='p_wad';yield* aqAsk('p_waddle',['waddle'],'waddle',13);aqDo(K,'waddle');W.wadT=AQ.t;yield* aqTalk('p_waddled',.6);aqDo(K,'idle');
  AQ.shot='p_wide';yield* aqAsk('p_swim',['splash'],'splash',13,[['splash',W.pengP[W.peng.indexOf(W.diver)],90]]);W.diver.st='jump';W.diver.t0=AQ.t;AQ.shot='p_swim';
  yield aqW(.7);aqSplash(true);aqDo(K,'yay');yield* aqTalk('p_zoom',1.2);aqDo(K,'idle');AQ.shot='p_wide';
  yield* aqGoOut('p_bye');}

/* ---------- the touch tank ---------- */
function* aqExTouch(){const F=AQ.F,K=F.K,A=F.A,S=F.S,W=AQ.W;W.touch=0;W.crabT=-9;
  yield* aqComeIn('touch',[[299.6,4.4],[299.4,1.4],[299.4,.43]],[[300.4,4.5],[300.45,1.6],[300.45,.9]],Math.PI,Math.PI-.2);
  AQ.shot='h_in';yield aqW(.3);yield* aqTalk('h_in',.2);yield aqWF(()=>!K.rt,8);AQ.handsOn=false;aqDo(S,'wave');aqDo(K,'lookdn');yield aqW(.6);aqDo(S,'lookdn');
  AQ.shot='h_hand';yield* aqAsk('h_two',['two'],'two',13);aqDo(K,'touch');K.post=aqTouchPost;W.touch=AQ.t;yield* aqTalk('h_ray',.2);
  yield aqWF(()=>W.touchNear,8);aqSparkle(W.touchP);aqPop();yield* aqTalk('h_soft',.4);K.post=null;aqDo(K,'idle');W.touch=0;
  aqCut('h_crab');let r=yield* aqAsk('h_crab',['crab'],'crab',13,[['crab',W.crabP,90]]);W.crabT=AQ.t;aqDo(K,'pointdn');yield* aqTalk('h_side',.3);aqDo(K,'idle');
  aqCut('h_star');aqSay('h_star');for(let i=0;i<5;i++){yield* aqAsk(null,['count'],'count',i?8:13,[['count',W.starTip[i],60]]);aqPop();aqSparkle(W.starTip[i]);aqDo(K,'pointdn');yield* aqTalk('n'+(i+1),.1);}
  aqDo(K,'yay');yield* aqTalk('h_star5',.2);aqDo(K,'idle');
  aqCut('h_wash');yield* aqAsk('h_wash',['wash'],'wash',12);aqDo(K,'wash');aqScrub();yield* aqTalk('h_washed',.8);aqDo(K,'idle');
  yield* aqGoOut('h_bye');}

/* ---------- the harbor seals, outside the front ---------- */
function* aqExSeals(){const F=AQ.F,K=F.K,A=F.A,S=F.S,W=AQ.W;W.seals.forEach((s,i)=>{if(s.st!=='swim'&&s.st!=='rest')aqSealDo(i,i===2?'rest':'swim');});
  yield* aqComeIn('out',[[5.3,-4.3],[6.2,5.5],[12.0,6.0]],[[6.0,-4.2],[6.9,6.35],[12.85,6.4]],Math.PI,Math.PI,{cut:true,sp:1.15});
  S.g.visible=S.blob.visible=true;aqPlace(S,17.75,2.45,-Math.PI/2);aqDo(S,'idle');
  AQ.shot='s_walk';yield aqW(.3);yield* aqTalk('s_in',.2);yield aqWF(()=>!K.rt,12);aqDo(K,'lookdn');AQ.shot='s_wide';
  aqSay('s_count');for(let i=0;i<3;i++){yield* aqAsk(null,['count'],'count',i?9:13,[['count',W.seals[i].head,90]]);aqSealDo(i,'peek');aqPop();aqSparkle(W.seals[i].head);aqDo(K,'pointdn');yield* aqTalk('n'+(i+1),.15);}
  aqDo(K,'yay');yield* aqTalk('s_three',.2);aqDo(K,'lookdn');AQ.shot='s_close';aqSealDo(0,'peek');yield* aqTalk('s_whisk',.3);
  AQ.shot='s_feed';aqDo(S,'bucket');
  for(let i=0;i<3;i++){yield* aqAsk(i?'s_more':'s_feed',['fish'],'fish',12,[['fish',W.bucketP,100]]);aqSealDo(i,'catch');aqDo(S,'toss');yield aqW(.4);aqToss(i);yield aqWF(()=>!W.fly,3);aqGulp();aqSplash(false);aqDo(K,'yay');yield* aqTalk('s_gulp',.1);aqDo(S,'bucket');aqDo(K,'lookdn');}
  aqDo(S,'idle');AQ.shot='s_wide';
  yield* aqAsk('s_dive',['dive'],'dive',12);aqSealDo(0,'dive');aqSplash(false);yield* aqTalk('s_down',.6);
  yield* aqAsk('s_up',['up'],'up',12);aqSealDo(0,'up');AQ.shot='s_close';yield aqW(1.0);aqSplash(true);aqDo(K,'yay');yield* aqTalk('s_peek',.3);
  yield* aqGoOut('s_bye');}

/* ---------- the jellyfish in the dark ---------- */
function* aqExJelly(){const F=AQ.F,K=F.K,A=F.A,W=AQ.W;
  yield* aqComeIn('dark',[[399.6,4.4],[399.6,-1.6]],[[400.4,4.5],[400.5,-1.45]],Math.PI,Math.PI);
  AQ.shot='j_in';yield aqW(.4);yield* aqTalk('j_in',.3);yield aqWF(()=>!K.rt,8);aqDo(K,'lookup');AQ.shot='j_close';yield* aqTalk('j_soft',.3);
  yield* aqAsk('j_squish',['squish'],'squish',13);W.squishT=AQ.t;aqDo(K,'squish');yield* aqTalk('j_squished',.8);aqDo(K,'lookup');
  aqSay('j_col');const cols={pink:'#ff6fb5',blue:'#3a9aff',purple:'#a46cff'};
  for(let i=0;i<3;i++){let r=yield* aqAsk(i?'more':null,['pink','blue','purple'],null,12);if(!r)r=['purple','blue','pink'][i];W.jWant.copy(aqC(cols[r]));aqChime();aqDo(K,'yay');yield* aqTalk('j_'+r,.6);aqDo(K,'lookup');}
  yield* aqTalk('j_sting',.3);yield* aqGoOut('j_bye');}

/* ---------- the octopus ---------- */
function* aqExOcto(){const F=AQ.F,K=F.K,A=F.A,W=AQ.W,O=W.octo;O.outW=0;O.out=0;O.want.copy(aqC('#7a7062'));O.col.copy(O.want);O.spotW=1;O.spot=1;
  yield* aqComeIn('dark',[[399.6,4.4],[403.2,1.6],[404.7,.1]],[[400.4,4.6],[403.6,2.4],[404.6,.95]],Math.PI/2,Math.PI/2);
  AQ.shot='o_in';yield aqW(.4);yield aqWF(()=>!K.rt,8);aqDo(K,'look');O.outW=1;O.want.copy(aqC('#c8452e'));O.spotW=.25;AQ.shot='o_close';yield* aqTalk('o_in',.4);
  aqSay('o_count');for(let i=0;i<8;i++){yield* aqAsk(null,['count'],'count',i?7:13,[['count',W.octoTip[i],60]]);AQU.hi.value=i;aqPop();aqSparkle(W.octoTip[i]);aqDo(K,'point');yield* aqTalk('n'+(i+1),.05);}
  AQU.hi.value=-9;aqDo(K,'yay');yield* aqTalk('o_eight',.3);aqDo(K,'look');
  const cols={red:['#c8452e',.25],white:['#efe6da',.15],spot:['#c8743c',1]};
  for(let i=0;i<2;i++){let r=yield* aqAsk(i?'more':'o_col',['red','white','spot'],null,12);if(!r)r=i?'spot':'white';O.want.copy(aqC(cols[r][0]));O.spotW=cols[r][1];aqChime();aqDo(K,'yay');yield* aqTalk('o_'+r,.6);aqDo(K,'look');}
  yield* aqAsk('o_hide',['hide'],'hide',12);O.outW=0;O.want.copy(aqC('#7a7062'));O.spotW=1;AQ.shot='o_den';yield aqW(1.6);
  yield* aqAsk('o_where',['peek'],'peek',14,[['peek',O.den,110]]);O.outW=1;O.want.copy(aqC('#c8452e'));O.spotW=.25;AQ.shot='o_close';yield aqW(.8);aqDo(K,'yay');yield* aqTalk('o_peek',.3);
  yield* aqGoOut('o_bye');}

/* =====================================================================
   THE ANIMALS AT WORK, every frame (positions only: nothing is created here)
   ===================================================================== */
const aqWhite=new THREE.Color(1,1,1),aqOne=new THREE.Vector3(1,1,1);
function aqOrbitYaw(th,sg){return Math.atan2(-Math.sin(th)*sg,Math.cos(th)*sg);}
function aqSealDo(i,st){const s=AQ.W.seals[i];s.st=st;s.t0=AQ.t;s.got=-9;}
function aqToss(i){const W=AQ.W;aqTossHand(W.flyA);W.fly=i+1;W.flyT0=AQ.t;W.fish.visible=true;}
function aqOutUpd(dt){const W=AQ.W,t=AQ.t;
  for(let i=0;i<W.boats.length;i++){const b=W.boats[i],y0=i===0?-1.05:-1.25;if(b.r>0){const th=b.ph+b.w*t;b.m.position.set(b.cx+b.r*Math.cos(th),y0+.05*Math.sin(t*.9+b.ph),b.cz+b.r*Math.sin(th));b.m.rotation.set(.02*Math.sin(t*.7+b.ph),aqOrbitYaw(th,Math.sign(b.w)),.03*Math.sin(t*.8+b.ph));}
    else{b.m.position.set(b.cx,y0+.04*Math.sin(t*.8+b.cz),b.cz);b.m.rotation.set(.02*Math.sin(t*.6),0,.03*Math.sin(t*.9+b.cz));}}
  const G=W.gulls;for(let i=0;i<6;i++){const w=i%2?.32:-.28,sg=Math.sign(w),r=4.5+i*.7,th=i*1.1+w*t;aqV.set(14+r*Math.cos(th),5.6+i*.4+.4*Math.sin(t*.5+i),8+r*.8*Math.sin(th));
    aqE.set(.05*Math.sin(t+i),Math.atan2(-Math.sin(th)*sg,Math.cos(th)*sg*.8),-.35*sg);aqQ.setFromEuler(aqE);aqM.compose(aqV,aqQ,aqSc.setScalar(1.6));G.setMatrixAt(i,aqM);if(i===0)W.gullP.copy(aqV);}
  G.instanceMatrix.needsUpdate=true;
  aqSealUpd(dt);aqBubUpd(W.sbub,dt);
  /* the fish the helper throws: an arc from the hand to the seal's mouth */
  if(W.fly){const s=W.seals[W.fly-1],u=(t-W.flyT0)/.85;if(u>=1){W.fly=0;W.fish.visible=false;s.got=t;aqBubEmit(W.sbub,s.head.x,-.6,s.head.z,-.3,6,.4);}
    else{W.fish.position.lerpVectors(W.flyA,s.head,u);W.fish.position.y+=1.1*4*u*(1-u);W.fish.rotation.set(u*9,0,0);}}}
function aqSealUpd(dt){const W=AQ.W,t=AQ.t,S=AQSP;
  for(let i=0;i<3;i++){const s=W.seals[i],u=t-s.t0;let tx,ty,tz,yaw=s.yaw,pit=0,roll=0,tau=.3;
    const orb=i===0?{a:3.0,b:1.45,w:.33,y:-.48}:i===1?{a:2.3,b:1.05,w:-.4,y:-.95}:null;
    if((s.st==='peek'&&u>3.8)||(s.st==='catch'&&(s.got>0&&t-s.got>1.3||u>12))||(s.st==='up'&&u>4.5)||(s.st==='dive'&&u>20))s.st=orb?'swim':'rest';
    if(s.st==='swim'&&orb){const th=s.ph+orb.w*t;tx=S.x+orb.a*Math.cos(th);tz=S.z+orb.b*Math.sin(th);ty=orb.y+.06*Math.sin(t*1.3+i);const sg=Math.sign(orb.w);
      yaw=Math.atan2(-orb.a*Math.sin(th)*sg,orb.b*Math.cos(th)*sg);roll=.25*sg;tau=.35;}
    else if(s.st==='rest'||s.st==='swim'){tx=8.8;ty=.2;tz=2.5;yaw=.15;roll=.12*Math.sin(t*.3);pit=-.1-.15*Math.max(0,Math.sin(t*.45+1));tau=.6;}
    else if(s.st==='peek'){if(i===2){tx=8.8;ty=.22;tz=2.5;yaw=.15;pit=-.55;roll=.1;}else{tx=i?13.4:11.5;ty=-.42;tz=4.1;yaw=0;pit=-1.15;}tau=.6;}
    else if(s.st==='catch'){tx=15.3;ty=-.42;tz=2.6;yaw=Math.PI/2;pit=-1.2;tau=.4;}
    else if(s.st==='dive'){tx=12.6;ty=-1.2;tz=2.9;pit=.35;roll=.2*Math.sin(t*2);tau=.9;if(((t*7)|0)%3===0)aqBubEmit(W.sbub,s.p.x,s.p.y+.2,s.p.z,-.32,1,.3);}
    else{tx=12.2;ty=-.4;tz=4.35;yaw=0;pit=-1.2;tau=.5;}
    const k=1-Math.exp(-dt/tau);if(s.k<1){s.p.set(tx,ty,tz);s.k=1;s.yaw=yaw;}else{s.p.x+=(tx-s.p.x)*k;s.p.y+=(ty-s.p.y)*k;s.p.z+=(tz-s.p.z)*k;s.yaw+=aqWrap(yaw-s.yaw)*k;}
    s.pit+=(pit-s.pit)*k;s.roll+=(roll-s.roll)*k;
    aqE.set(s.pit,s.yaw,s.roll);s.m.quaternion.setFromEuler(aqE);s.m.position.copy(s.p);s.head.set(0,.1,.78).applyQuaternion(s.m.quaternion).add(s.p);}}
function aqTankUpd(dt){const W=AQ.W,t=AQ.t,F=W.fishD,M=W.fishM;
  for(let i=0;i<F.length;i++){const f=F[i],sg=Math.sign(f.w),th=f.ph+f.w*t,r=Math.min(4.6,f.r+.15*Math.sin(t*.6+f.bob)+f.wr*Math.sin(t*.3+f.bob*2));
    aqV.set(AQHX+r*Math.cos(th),clamp(f.y+.2*Math.sin(t*.45+f.bob),-1.0,AQWY-.3),r*Math.sin(th));aqE.set(-.1*Math.cos(t*.45+f.bob),aqOrbitYaw(th,sg),0);aqQ.setFromEuler(aqE);aqM.compose(aqV,aqQ,aqSc.setScalar(f.sc));M.setMatrixAt(i,aqM);}
  M.instanceMatrix.needsUpdate=true;
  for(let i=0;i<3;i++){const s=W.sharkD[i],sg=Math.sign(s.w),th=s.ph+s.w*t;aqV.set(AQHX+s.r*Math.cos(th),s.y+.25*Math.sin(t*.3+i),s.r*Math.sin(th));aqE.set(0,aqOrbitYaw(th,sg),.18*sg);aqQ.setFromEuler(aqE);aqM.compose(aqV,aqQ,aqOne);W.sharkM.setMatrixAt(i,aqM);if(!i)W.sharkP.copy(aqV);}
  W.sharkM.instanceMatrix.needsUpdate=true;
  for(let i=0;i<2;i++){const s=W.rayD[i],sg=Math.sign(s.w),th=s.ph+s.w*t;aqV.set(AQHX+s.r*Math.cos(th),s.y+.12*Math.sin(t*.4+i),s.r*Math.sin(th));aqE.set(.05*Math.sin(t*.8),aqOrbitYaw(th,sg),.15*sg+.08*Math.sin(t*.6));aqQ.setFromEuler(aqE);aqM.compose(aqV,aqQ,aqOne);W.rayM.setMatrixAt(i,aqM);if(!i)W.rayP.copy(aqV);}
  W.rayM.instanceMatrix.needsUpdate=true;
  for(let i=0;i<2;i++){const T=W.turt[i],want=i===0&&W.breath?1:0;T.up+=(want-T.up)*(1-Math.exp(-dt/1.3));T.th+=T.w*dt*(1-.85*T.up);const sg=Math.sign(T.w);
    const y=aqL(T.y+.3*Math.sin(t*.3+i*2),AQWY-.3,T.up),r=aqL(T.r,3.1,T.up);T.g.position.set(AQHX+r*Math.cos(T.th),y,r*Math.sin(T.th));
    aqE.set(-.08*Math.cos(t*.3+i*2)-.55*T.up,aqOrbitYaw(T.th,sg),.15*sg*(1-T.up));T.g.quaternion.setFromEuler(aqE);const f=.6*Math.sin(t*1.3+i);T.F[0].rotation.set(0,-.2*f,-f);T.F[1].rotation.set(0,.2*f,f);}
  for(let i=0;i<W.shafts.length;i++)W.shafts[i].material.opacity=.12+.05*Math.sin(t*.7+i*2);
  W.bubAcc=(W.bubAcc||0)+dt;if(W.bubAcc>.3){W.bubAcc=0;const a=(t*1.7)%6.28,rr=1.7+((t*3.3)%1)*2.6;aqBubEmit(W.tbub,AQHX+rr*Math.cos(a),-1.0,rr*Math.sin(a),AQWY-.04,1,.1);aqBubEmit(W.tbub,AQHX+1.4*Math.cos(a*2),2.8,1.4*Math.sin(a*2),AQWY-.04,1,.1);}
  aqBubUpd(W.tbub,dt);aqPengUpd(dt);}
function aqPengUpd(dt){const W=AQ.W,t=AQ.t,P=W.peng,M=W.pengM,D=W.diver;let n0=0,n1=0;
  /* the diver: off the rock with a splash, a fast lap, then back up onto the rock */
  if(D.st==='jump'||D.st==='back'){const u=clamp((t-D.t0)/.7,0,1),ra=aqAng(D.bx,D.bz),wa=ra+.12,wx=AQHX+8.85*Math.cos(wa),wz=8.85*Math.sin(wa),f=D.st==='jump'?u:1-u;
    D.x=aqL(D.bx,wx,f);D.z=aqL(D.bz,wz,f);D.y=aqL(-.05,-.55,f)+.45*4*u*(1-u);D.pit=f*Math.PI/2;D.yaw=Math.atan2(wx-D.bx,wz-D.bz)+(D.st==='back'?Math.PI:0);
    if(u>=1){if(D.st==='jump'){D.st='swim2';D.th=wa;D.t0=t;aqBubEmit(W.pbub,D.x,-.7,D.z,AQPW,8,.4);}else{D.st='stand';D.x=D.bx;D.z=D.bz;D.y=-.05;D.pit=0;}}}
  else if(D.st==='swim2'){D.th+=.75*dt;D.x=AQHX+8.85*Math.cos(D.th);D.z=8.85*Math.sin(D.th);D.y=-.55;D.yaw=aqOrbitYaw(D.th,1);D.pit=Math.PI/2;if(((t*10)|0)%2===0)aqBubEmit(W.pbub,D.x,-.7,D.z,AQPW,1,.1);
    if(t-D.t0>6.5&&Math.abs(aqWrap(D.th-aqAng(D.bx,D.bz)-.12))<.12){D.st='back';D.t0=t;}}
  for(let i=0;i<P.length;i++){const p=P[i];let y=p.y,yaw=p.yaw,pit=p.pit,roll=0;
    if(p.st==='stand'){yaw=p.yaw0+.3*Math.sin(t*.35+p.ph);roll=.05*Math.sin(t*1.1+p.ph);const hu=(t-p.hop)/.45;if(hu>=0&&hu<1)y+=.14*Math.sin(Math.PI*hu);
      if(W.wadT>0&&t-W.wadT<4.5&&p.rock<=1){roll=.2*Math.sin((t-W.wadT)*7+p.ph);yaw+=.2*Math.sin((t-W.wadT)*3.5+p.ph);}pit=0;}
    else if(p.st==='swim'){p.th+=p.w*dt;const r=p.lane;p.x=AQHX+r*Math.cos(p.th);p.z=r*Math.sin(p.th);y=-.55+.05*Math.sin(t*2+p.ph);const sg=Math.sign(p.w);yaw=aqOrbitYaw(p.th,sg);pit=Math.PI/2;roll=.3*sg;}
    else roll=.1*Math.sin(t*6);
    aqV.set(p.x,y,p.z);aqE.set(pit,yaw,roll);aqQ.setFromEuler(aqE);aqM.compose(aqV,aqQ,aqOne);M[p.k].setMatrixAt(p.k?n1++:n0++,aqM);W.pengP[i].set(p.x,y+(pit>.5?.05:.32),p.z);}
  M[0].instanceMatrix.needsUpdate=true;M[1].instanceMatrix.needsUpdate=true;aqBubUpd(W.pbub,dt);}
function aqTouchUpd(dt){const W=AQ.W,t=AQ.t,T=AQTK,M=W.rayT;W.tk=(W.tk||0)+((W.touch?1:0)-(W.tk||0))*(1-Math.exp(-dt/.8));
  for(let i=0;i<3;i++){const th=t*.42+i*2.1;let x=T.x+1.45*Math.cos(th),z=T.z+.6*Math.sin(th),y=T.fy+.11+.025*Math.sin(t+i),yaw=Math.atan2(-1.45*Math.sin(th),.6*Math.cos(th));
    if(i===0&&W.tk>.001){const k=W.tk;x=aqL(x,W.touchP.x,k);z=aqL(z,W.touchP.z-.2,k);y=aqL(y,.31,k);yaw=yaw+aqWrap(Math.PI/2-yaw)*k;}
    aqV.set(x,y,z);aqE.set(0,yaw,.06*Math.sin(t*1.1+i));aqQ.setFromEuler(aqE);aqM.compose(aqV,aqQ,aqSc.setScalar(.5));M.setMatrixAt(i,aqM);}
  M.instanceMatrix.needsUpdate=true;W.touchNear=W.tk>.9;
  const cu=clamp((t-W.crabT)/2.4,0,1),cx=301.45+.3*Math.sin(Math.PI*cu)*(cu>0&&cu<1?1:0);W.crab.position.set(cx,T.fy+.01+(cu>0&&cu<1?.006*Math.abs(Math.sin(t*28)):0),-.75);W.crab.rotation.y=.1*Math.sin(t*.5);W.crabP.set(cx,.2,-.75);}
function aqDarkUpd(dt){const W=AQ.W,t=AQ.t,J=W.jd,M=W.jellyM,sq=W.squishT>0?Math.max(0,1-(t-W.squishT)/3.2):0;
  W.jTint.lerp(W.jWant,1-Math.exp(-dt/.5));for(let i=0;i<W.jbk.length;i++)W.jbk[i].color.copy(W.jTint);W.jellyMat.color.copy(W.jTint).lerp(aqWhite,.3);W.p2.color.copy(W.jTint);
  for(let i=0;i<J.length;i++){const j=J[i];j.y+=((j.y0-j.y)*.15+.05*Math.sin(t*.35+j.ph)+sq*.5)*dt;j.y=clamp(j.y,.8,2.45);
    aqV.set(j.x+.05*Math.sin(t*.2+j.ph),j.y,j.z+.05*Math.cos(t*.23+j.ph));aqE.set(.15*Math.sin(t*.3+j.ph),j.ph,.12*Math.cos(t*.27+j.ph));aqQ.setFromEuler(aqE);aqM.compose(aqV,aqQ,aqSc.setScalar(j.s*(1+.18*sq*Math.sin(t*8+j.ph))));M.setMatrixAt(i,aqM);}
  M.instanceMatrix.needsUpdate=true;
  const O=W.octo;O.out+=(O.outW-O.out)*(1-Math.exp(-dt/.7));O.col.lerp(O.want,1-Math.exp(-dt/.45));O.spot+=(O.spotW-O.spot)*(1-Math.exp(-dt/.45));O.mat.color.copy(O.col);AQU.spot.value=O.spot;
  O.g.position.lerpVectors(O.den,O.home,O.out);O.g.position.y+=.015*Math.sin(t*1.2)*O.out;const s=.55+.45*O.out;O.g.scale.setScalar(s);const ry=-Math.PI/2+.25*Math.sin(t*.3)*O.out;O.g.rotation.y=ry;
  const c=Math.cos(ry),sn=Math.sin(ry);for(let a=0;a<8;a++){const an=a/8*6.2832+.2,lx=Math.cos(an)*.56*s,lz=Math.sin(an)*.56*s;W.octoTip[a].set(O.g.position.x+lx*c+lz*sn,O.g.position.y+.1*s+(AQU.hi.value===a?.15:0),O.g.position.z-lx*sn+lz*c);}
  W.octoP.copy(O.g.position);W.octoP.y+=.25*s;}

/* =====================================================================
   PLACES: light, fog and lens for each place; the camera's shots
   ===================================================================== */
const AQLIT={out:{bg:'#9cc8ee',hemi:[.95,'#e4efff','#8a8070'],sun:[1.4,-60,80,40,0,0,0],p1:null,p2:null,fog:['#bcd6ee',120,400],near:.25,far:420},
  main:{bg:'#04101c',hemi:[.55,'#8fc4ec','#0a1420'],sun:[.3,AQHX-10,20,10,AQHX,0,0],p1:[AQHX,9.6,0,2.6,'#cfefff',22],p2:[AQHX+4,4,8,.9,'#dff2ff',14],fog:['#071a2c',14,60],near:.15,far:120},
  touch:{bg:'#1a2c3c',hemi:[.85,'#eaf4ff','#5a6a70'],sun:[.55,296,8,6,300,0,-1],p1:[300,3.0,-1,1.2,'#fff6e8',9],p2:null,fog:['#1a2c3c',30,70],near:.12,far:60},
  dark:{bg:'#020409',hemi:[.4,'#6a8ac8','#05070c'],sun:[0,400,5,5,400,0,0],p1:[406.0,2.05,0,1.4,'#cfe8ff',3.6],p2:[400,1.0,-2.6,.6,'#ff6fb5',6],fog:['#020409',14,40],near:.12,far:60}};
function aqArea(a){if(AQ.area===a)return;AQ.area=a;const W=AQ.W,L=AQLIT[a];for(const k in W.areas)W.areas[k].visible=k===a;W.sky.visible=a==='out';
  W.scene.background.set(L.bg);W.hemi.intensity=L.hemi[0];W.hemi.color.set(L.hemi[1]);W.hemi.groundColor.set(L.hemi[2]);W.sun.intensity=L.sun[0];W.sun.position.set(L.sun[1],L.sun[2],L.sun[3]);W.sun.target.position.set(L.sun[4],L.sun[5],L.sun[6]);W.sun.target.updateMatrixWorld();
  [[W.p1,L.p1],[W.p2,L.p2]].forEach(q=>{const p=q[0],d=q[1];if(!d){p.intensity=0;return;}p.position.set(d[0],d[1],d[2]);p.intensity=d[3];p.color.set(d[4]);p.distance=d[5];});
  W.scene.fog.color.set(L.fog[0]);W.scene.fog.near=L.fog[1];W.scene.fog.far=L.fog[2];cam.near=L.near;cam.far=L.far;cam.updateProjectionMatrix();
  W.fish.visible=false;W.fly=0;aqCrowd(a);}
function aqShot(P,L){const tl=innerWidth<innerHeight,tp=(a,b)=>tl?b:a,F=AQ.F,K=F.K,kp=K.g.position,W=AQ.W;let pb=true;const th=aqAng(K.px,K.pz),gy=K.gy;
  const pol=(a,r,y,o)=>{const p=aqPol(a,r);return o.set(p[0],y,p[1]);};
  switch(AQ.shot){
  case 'o_station':P.set(-17.4,tp(2.0,2.6),tp(1.4,.4));L.set(-23,1.2,4.6);break;
  case 'o_walk':P.set(kp.x-4.8,2.3,kp.z+3.0);L.set(kp.x+3,1.0,kp.z-.3);break;
  case 'o_harbor':P.set(kp.x-3.2,2.1,kp.z+1.6);L.set(kp.x+30,-.5,kp.z+16);break;
  case 'o_gulls':P.set(-1.0,1.4,tp(5.0,4.6));L.set(12,5.2,7.5);break;
  case 'o_walk2':P.set(kp.x-1.8,2.2,kp.z+5.2);L.set(kp.x+.4,1.2,kp.z-2);break;
  case 'o_door':P.set(5.6,tp(1.9,2.3),tp(3.0,4.4));L.set(5.65,2.4,-6);break;
  case 's_walk':P.set(4.0,2.6,9.8);L.set(9.5,0,1.5);break;
  case 's_wide':P.set(12.3,tp(2.7,3.3),tp(10.0,11.6));L.set(12.3,-.25,2.4);break;
  case 's_close':P.set(11.1,1.45,7.4);L.set(12.2,-.2,3.6);break;
  case 's_feed':P.set(16.6,1.9,8.0);L.set(15.0,-.1,2.6);break;
  case 'l_wide':P.set(197.6,tp(2.2,2.6),13.1);L.set(200,4.2,0);break;
  case 'l_staff':P.set(196.9,1.5,10.6);L.set(199.9,1.05,11.0);break;
  case 'l_map':P.set(199.9,tp(1.8,2.1),13.6);L.set(200,2.8,4);break;
  case 'l_bye':P.set(196.6,1.55,10.2);L.set(200.2,1.0,11.4);break;
  case 't_ramp':pol(th-.33,7.0,gy+1.5,P);pol(th+.3,1.6,gy+.35,L);pb=false;break;
  case 't_turtle':pol(th-.33,7.0,gy+1.5,P);pol(th+.3,1.6,gy+.35,L);L.lerp(W.turt[0].p,.65);pb=false;break;
  case 't_shark':pol(th-.33,7.0,gy+1.5,P);pol(th+.3,1.6,gy+.35,L);L.lerp(W.sharkP,.65);pb=false;break;
  case 't_down':pol(th-.3,7.0,gy+1.7,P);pol(th+.15,2.8,-.6,L);L.lerp(W.rayP,.5);pb=false;break;
  case 't_upw':pol(th-.42,7.0,gy+1.6,P);pol(th+.35,6.0,gy+.8,L);pb=false;break;
  case 't_top':pol(th-.5,7.0,AQDY+2.4,P);pol(th+.15,1.6,AQWY-1.3,L);pb=false;break;
  case 't_breath':pol(th-.5,7.0,AQDY+2.4,P);pol(th+.15,1.6,AQWY-1.3,L);L.lerp(W.turt[0].p,.7);pb=false;break;
  case 'p_wide':{const R=W.rocks[0];pol(1.29,12.4,tp(2.3,2.8),P);L.set(R.x,-.1,R.z);break;}
  case 'p_rock':{const R=W.rocks[0];pol(1.30,11.0,1.45,P);L.set(R.x,.1,R.z);break;}
  case 'p_wad':{const R=W.rocks[0];pol(1.12,12.2,1.5,P);L.set((kp.x+R.x)/2,.45,(kp.z+R.z)/2);break;}
  case 'p_swim':{pol(1.2,12.3,3.4,P);const q=W.pengP[W.peng.indexOf(W.diver)];L.set(q.x,-.4,q.z);break;}
  case 'h_in':P.set(299.0,tp(1.7,2.0),tp(3.6,4.1));L.set(300,.4,-1);break;
  case 'h_hand':P.set(298.55,1.2,1.35);L.set(299.45,.3,-.25);pb=false;break;
  case 'h_crab':P.set(301.6,1.2,1.3);L.set(301.45,.15,-.75);break;
  case 'h_star':P.set(297.7,1.25,.6);L.set(298.45,.3,-.95);break;
  case 'h_wash':P.set(299.2,1.25,2.2);L.set(299.45,.6,.4);break;
  case 'j_in':P.set(400,tp(1.5,1.7),tp(2.6,3.4));L.set(400,1.6,-3.6);break;
  case 'j_close':P.set(399.3,1.3,-.3);L.set(400.3,1.7,-3.6);break;
  case 'o_in':P.set(402.4,tp(1.5,1.7),tp(.6,.9));L.set(406.2,1.05,0);break;
  case 'o_close':P.set(404.0,1.55,-.9);L.set(406.2,.9,.15);pb=false;break;
  case 'o_den':P.set(404.1,1.25,-.6);L.set(406.5,.9,-.85);pb=false;break;
  default:P.set(kp.x,kp.y+2,kp.z+5);L.copy(kp);}
  if(pb&&tl)P.sub(L).multiplyScalar(1.15).add(L);aqClampCam(P);}
/* keep the camera inside the place it is filming (a pulled-back portrait shot must not leave the room) */
function aqClampCam(P){const a=AQ.area;
  if(a==='main'){const dx=P.x-AQHX,r=Math.hypot(dx,P.z);if(r>13.4){P.x=AQHX+dx*13.4/r;P.z*=13.4/r;}P.y=Math.min(P.y,10.1);}
  else if(a==='touch'){P.x=clamp(P.x,294.4,305.6);P.z=clamp(P.z,-4.6,4.6);P.y=clamp(P.y,.3,3.3);}
  else if(a==='dark'){P.x=clamp(P.x,393.4,405.2);P.z=clamp(P.z,-4.6,4.6);P.y=clamp(P.y,.3,3.1);}
  else if(a==='out'){if(P.x>-8.3&&P.x<20.3&&P.z<-5.5)P.z=-5.5;}}
function aqSpring(p,v,t,dt,w){const e=Math.exp(-w*dt);aqV3.copy(p).sub(t);aqV2.copy(v).addScaledVector(aqV3,w).multiplyScalar(dt);v.addScaledVector(aqV2,-w).multiplyScalar(e);p.copy(t).addScaledVector(aqV3.add(aqV2),e);}
function aqCam(dt){aqShot(aqTP,aqTL);if(aqCP.distanceTo(aqTP)>25)AQ.camSnap=true;if(AQ.camSnap){AQ.camSnap=false;aqCP.copy(aqTP);aqCL.copy(aqTL);aqCPv.set(0,0,0);aqCLv.set(0,0,0);}else if(dt>0){aqSpring(aqCP,aqCPv,aqTP,dt,1.6);aqSpring(aqCL,aqCLv,aqTL,dt,1.9);}
  cam.position.copy(aqCP);cam.up.set(0,1,0);cam.lookAt(aqCL);}
function aqUpd(dt){if(!AQ.on||!AQ.built)return;if(AQ.freeze)dt=0;AQ.t+=dt;AQ.dt=dt;AQU.t.value=AQ.t;if(!AQ.hold&&!AQ.freeze)aqRun();const W=AQ.W,t=AQ.t;
  for(let i=0;i<W.wtex.length;i++){W.wtex[i].offset.x+=dt*.004;W.wtex[i].offset.y+=dt*.0025;}
  for(let i=0;i<W.caust.length;i++)W.caust[i].offset.set(t*.018+.03*Math.sin(t*.5+i),t*.011+.02*Math.cos(t*.4));
  switch(AQ.area){case 'out':aqOutUpd(dt);break;case 'main':aqTankUpd(dt);break;case 'touch':aqTouchUpd(dt);break;case 'dark':aqDarkUpd(dt);break;}
  aqPoseAll(dt);aqSpkUpd();aqCam(dt);W.sky.position.copy(cam.position);}
function aqScene(){if(!AQ.built)aqBuild();return AQ.W.scene;}

/* ---------- enter / leave ---------- */
function aqEnter(){if(typeof dcFig!=='function')return;aqBuild();aqHud();AQ.on=true;AQ.id++;AQ.t=0;AQ.fin=false;AQ.sayEnd=0;AQ.btnK='?';AQ.mapK='?';AQ.area='';AQ.snapNext=false;AQ.camSnap=true;AQ.tapK=null;AQ.freeze=false;AQ.hold=false;
  AQ.visited={};AQ.nVis=0;AQ.idleN=0;AQ.from=null;AQ.choice=null;AQ.ex=null;AQ.spkT=-9;AQ.handsOn=false;clearTimeout(AQ.homeT);
  const W=AQ.W;W.breath=0;W.touch=0;W.tk=0;W.crabT=-9;W.squishT=-9;W.wadT=-9;W.fly=0;W.fish.visible=false;W.turt.forEach(T=>{T.up=0;T.th=T.ph;});
  W.seals.forEach((s,i)=>{s.st=i===2?'rest':'swim';s.t0=0;s.got=-9;s.k=0;s.pit=0;s.roll=0;});const D=W.diver;D.st='stand';D.x=D.bx;D.z=D.bz;D.y=-.05;D.pit=0;
  W.jd.forEach(j=>{if(j.y0==null)j.y0=j.y;j.y=j.y0;});W.jWant.copy(aqC('#ff6fb5'));W.jTint.copy(W.jWant);const O=W.octo;O.out=O.outW=1;O.want.copy(aqC('#c8452e'));O.col.copy(O.want);O.spot=O.spotW=.25;AQU.hi.value=-9;
  const F=AQ.F;F.all.forEach(f=>{f.post=null;f.rt=null;f.patrol=null;f.mv='';aqDo(f,'idle');f.snap=true;f.gy=0;f.fy=0;f.gyFn=null;});
  $('aqHud').classList.remove('hide');aqCapOff();aqBtns([]);aqMap(false);const cb=$('camb');AQ.camb=cb.classList.contains('hide');cb.classList.add('hide');
  try{if(AC&&eng)engine(0,200,0,40);}catch(e){}/* the subway's motor hum stops when we come up the stairs */
  AQ.far0=cam.far;AQ.near0=cam.near;cam.up.set(0,1,0);
  aqSeg('arrive');aqUpd(0);
  if(!AQ.compiled){AQ.compiled=true;const hid=[];W.scene.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true;}});try{renderer.compile(W.scene,cam);}catch(e){}
    /* send every texture to the GPU now (behind the fade), so a new room does not hitch on its first frame */
    if(renderer.initTexture){const seen=new Set();W.scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(m=>['map','emissiveMap','normalMap'].forEach(k=>{const t=m[k];if(t&&t.isTexture&&!seen.has(t)){seen.add(t);try{renderer.initTexture(t);}catch(e){}}}));});}
    hid.forEach(o=>o.visible=false);}}
function aqLeave(){AQ.on=false;AQ.id++;AQ.gen=null;AQ.w=null;clearTimeout(AQ.homeT);aqCapOff();aqBtns([]);aqMap(false);aqHot();const h=$('aqHud');if(h)h.classList.add('hide');const cb=$('camb');if(cb&&!AQ.camb)cb.classList.remove('hide');
  cam.far=AQ.far0||14000;cam.near=AQ.near0||1;cam.updateProjectionMatrix();}
window.aqDbg={AQ,AQSAY,AQTKSAY,AQTKCAP,aqSkip,aqTapKey,aqSeg,aqArea,aqPlace,aqDo,aqTL,
  /* test helpers: where a 3D point is on screen */
  xy(p){aqV.copy(p).project(cam);return [(aqV.x+1)/2*innerWidth,(1-aqV.y)/2*innerHeight,aqV.z];}};
