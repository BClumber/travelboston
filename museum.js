'use strict';
/* =====================================================================
   THE MUSEUM OF SCIENCE (mode 'museum'): a HIDDEN outing.
   Found in the Subway: ride the Green Line to SCIENCE PARK. While the doors are open a secret ticket pops up
   (subway.js ticket map, MUTKSAY / MUTKCAP below); tapping it starts this outing.
   The child and the grown-up get off the Green Line on its viaduct, walk along the river walk on the dam
   (the Charles River on one side, sailboats, Boston across the water) to the museum doors. Inside: a big
   bright lobby with tall windows, a hand stamp at the welcome desk and the museum manners (walking feet,
   inside voice, look with your eyes, hold hands). Then a picture MAP: the child picks where to go next:
   the giant dinosaur, the lightning show, the star dome, baby chicks hatching, the ball machine, the butterfly
   garden, or the big window over the river (boats and the Green Line train on its bridge). After three the
   map also offers "go home". Each exhibit is short and full of taps. Never a fail state: with no taps the
   guide helps after a while, and the map picks for the child.
   People are the jointed figures from dance.js (dcFig, dcApply, DCPOSE), placed and walked like climb.js does.
   Everything inside is invented: no real exhibit names, brands, logos or people.
   ===================================================================== */
const MU={on:false,built:false,id:0,t:0,dt:0,gen:null,w:null,wv:undefined,tapK:null,sayEnd:0,btnK:'?',mapK:'?',seg:'',ex:null,choice:null,from:null,visited:{},nVis:0,
  snapNext:false,camSnap:true,shot:'o_station',fin:false,homeT:0,camb:false,compiled:false,far0:14000,near0:1,area:'',spkT:-9,spkP:new THREE.Vector3(),hot:[],flash:0,flashK:-1,lastTap:0};
/* every spoken line, word for word: [picture, caption, spoken] (the voice builder reads this table) */
const MUN=n=>'<i class="num">'+n+'</i>';
const MUBALL='<svg viewBox="0 0 40 40" width="1em" height="1em"><path d="M3 9L31 17M37 23L9 31" stroke="#8a5a2b" stroke-width="3.5" fill="none" stroke-linecap="round"/><circle cx="11" cy="6.5" r="5" fill="#e8463a"/><circle cx="22" cy="10" r="5" fill="#ffd23f"/><circle cx="27" cy="25" r="5" fill="#2f6fe0"/></svg>';
const MUSAY={
  park:['🚋','Science Park!','Science Park! This is the stop for the Museum of Science. Hold hands with Mom and Dad.'],
  byetrain:['👋','Bye bye, train!','Bye bye, Green Line train! Ding ding!'],
  bridge:['🌉','The museum is on the river','The museum is built right on the river. It is like a bridge across the water!'],
  river:['⛵','The Charles River','Look! The Charles River. Can you see the sailboats?'],
  boston:['🏙️','Boston','And over there, across the water, all the tall buildings of Boston.'],
  door:['🏛️','The Museum of Science!','Here it is! The Museum of Science. Tap the door to go in!'],
  wow:['🏛️','So big inside!','Wow! It is so big inside. Look at the giant windows, and the planets hanging up high!'],
  hello:['👋','Welcome!','Hello! Welcome to the Museum of Science. Hold out your hand for a hand stamp!'],
  stamp:['⭐','Tap the stamp!','Tap the stamp!'],
  stamped:['⭐','A star stamp!','Stamp! A blue star on your hand. That is your museum ticket!'],
  rules:['📋','Museum manners','Before we go, here are the museum manners.'],
  walk:['🚶','Walking feet','Walking feet. No running in the museum. Tap walking feet!'],
  quiet:['🤫','Inside voice','Use your inside voice. Shh. Nice and quiet. Tap inside voice!'],
  eyes:['👀','Look with your eyes','Look with your eyes. Some things are just for looking. Tap the eyes!'],
  hand:['🤝','Hold hands','Stay close, and hold Mom\'s and Dad\'s hands. Tap hold hands!'],
  good:['👍','Great listening!','Great listening! You know your museum manners.'],
  map:['🗺️','Where shall we go?','Here is the museum map. Where shall we go first? Tap a picture!'],
  map2:['🗺️','Where next?','Where shall we go next? Tap a picture!'],
  map3:['🗺️','Where next? Or home?','Where next? Or is it time to go home? You choose!'],
  auto:['🗺️','Let us pick one','Let us pick one together.'],
  go_dino:['🦖','To the dinosaur!','Let us go see the giant dinosaur! Walking feet.'],
  go_bolt:['⚡','To the lightning show!','Let us go to the lightning show! Walking feet.'],
  go_stars:['🌟','To the star dome!','Let us go to the star dome! Walking feet.'],
  go_chicks:['🐣','To the baby chicks!','Let us go see the baby chicks! Walking feet.'],
  go_balls:[MUBALL,'To the ball machine!','Let us go see the ball machine! Walking feet.'],
  go_bfly:['🦋','To the butterflies!','Let us go to the butterfly garden! Walking feet.'],
  go_river:['⛵','To the big window!','Let us go look out the big window at the river! Walking feet.'],
  go_robots:['🤖','To the robot show!','Let us go to the robot show! Walking feet.'],
  go_home:['🏠','Time to go home','OK! Time to go home. What a fun visit!'],
  help:['🤝','I will help','Let me help you!'],
  n1:[MUN(1),'One!','One!'],n2:[MUN(2),'Two!','Two!'],n3:[MUN(3),'Three!','Three!'],n4:[MUN(4),'Four!','Four!'],n5:[MUN(5),'Five!','Five!'],
  /* the dinosaur */
  d_wow:['🦖','A giant dinosaur!','Wow! A giant dinosaur! It is a tyrannosaurus.'],
  d_big:['🦖','Big or small?','Is the dinosaur big, or small? Tap one!'],
  d_bigY:['🦖','BIG!','Yes! So big! Taller than Dad. Taller than a bus!'],
  d_smallN:['🦖','Look again. BIG!','Hmm, look again. It is really, really BIG!'],
  d_long:['🦴','Long, long ago','Dinosaurs lived a long, long time ago. Before there were any people!'],
  d_toes:['🦶','Count its toes!','Let us count the toes on its big foot. Tap count!'],
  d_toes3:['🦶','Three big toes!','Three big toes, with sharp claws!'],
  d_teeth:['🦷','Big pointy teeth','Look at its teeth. Big and pointy! It ate meat. Chomp, chomp!'],
  d_roar:['🦖','Roar together!','Let us roar like a dinosaur! Tap roar!'],
  d_roar2:['🦖','Louder!','Again! A big, loud roar! Tap roar!'],
  d_roared:['🦖','ROAR!','Roar! What a big roar!'],
  d_fossil:['🦴','Fossils','Scientists find dinosaur bones in the rocks. They are called fossils.'],
  d_bye:['👋','Bye, dinosaur!','Bye bye, dinosaur!'],
  /* the lightning show */
  b_wow:['⚡','The lightning show!','This is the lightning show! These giant towers make real lightning, right inside!'],
  b_ears:['🙉','Cover your ears!','It will be very loud. Tap to cover your ears!'],
  b_ready:['🙉','Ears covered!','Ears covered. Good! Here it comes.'],
  b_count:['⏳','Three, two, one!','Three, two, one!'],
  b_boom:['💥','Flash, then BOOM!','Flash, then boom! The lightning comes first, then the thunder.'],
  b_again:['⚡','Make more lightning!','Now you help the scientist. Tap the lightning button!'],
  b_zap:['⚡','Zap! Crackle!','Zap! Crackle, crackle! Boom!'],
  b_elec:['⚠️','Never touch electricity','Lightning is electricity. It is very strong. Never touch electricity! Only grown up scientists do this.'],
  b_storm:['⛈️','In a storm, go inside','When there is a real storm with lightning, we go inside where it is safe.'],
  b_clap:['👏','Clap for the scientist!','What a show! Tap to clap for the scientist!'],
  b_bye:['👏','Thank you!','Yay! Thank you, scientist!'],
  /* the star dome */
  s_wow:['🌟','The star dome!','This is the star dome. It is a giant round ceiling. Let us sit down.'],
  s_dark:['🌙','Getting dark','Sit back and look up. The lights are going down. It is getting dark, like night time.'],
  s_moon:['🌙','Find the Moon!','Can you find the Moon? Tap the Moon!'],
  s_moonY:['🌙','The Moon!','The Moon! It goes round and round the Earth.'],
  s_count:['⭐','Count the stars!','Let us count the stars. Tap a star!'],
  s_many:['✨','So many stars!','Five stars! And look, so many more. Too many to count!'],
  s_dip:['🥄','A big spoon!','Some stars make a picture. These look like a big spoon! It is called the Big Dipper.'],
  s_rocket:['🚀','A rocket!','A rocket is going up to space! Tap to blast off!'],
  s_blast:['🚀','Blast off!','Three, two, one, blast off! Whoosh!'],
  s_lights:['💡','Lights on','The lights are coming back on. Good morning!'],
  /* the baby chicks */
  c_wow:['🐣','Baby chicks!','Baby chicks! These eggs stay warm and cozy under a warm lamp.'],
  c_gentle:['👀','Gentle, look with your eyes','Chicks are tiny. We are gentle, and look with our eyes.'],
  c_wig:['🥚','An egg is wiggling!','Look! This egg is wiggling. Tap the egg!'],
  c_wig2:['🥚','Another one!','Another egg is wiggling! Tap it!'],
  c_one:['🐣','One baby chick!','Crack! Hello, baby chick! One chick!'],
  c_two:['🐣','Two baby chicks!','Crack! Another one! Two chicks!'],
  c_three:['🐣','Three baby chicks!','Crack! Three baby chicks!'],
  c_wet:['🐥','Fluffy soon','New chicks are wet. Soon they dry, and get soft and fluffy.'],
  c_grow:['🐔','Chicks grow up','Chicks hatch out of eggs. When they grow up, they will be chickens!'],
  c_peep:['🐥','Say peep!','Can you say peep? Tap peep!'],
  c_peeped:['🐥','Peep, peep!','Peep, peep, peep! The chicks say hello!'],
  c_bye:['👋','Bye, chicks!','Bye bye, baby chicks!'],
  /* the ball machine */
  m_wow:[MUBALL,'A ball machine!','A giant ball machine! Push the big red button to start it!'],
  m_up:['⬆️','Up, up, up!','The balls go up, up, up!'],
  m_down:['⬇️','Down they roll!','And down they roll!'],
  m_fast:['🐇','Steep is fast','On the steep ramp, the balls go fast!'],
  m_slow:['🐢','Flat is slow','On the flat ramp, they go slow.'],
  m_round:['🌀','Round and round!','Round and round and round!'],
  m_bell:['🔔','Ring the bell!','The balls ring the bell. Ding! You ring it too. Tap the bell!'],
  m_ding:['🔔','Ding, ding!','Ding, ding! Nice ringing!'],
  m_why:['⬇️','Things roll down','Balls always roll down, down, down. That is gravity!'],
  m_bye:['👏','What a machine!','What a cool machine! Bye bye, balls!'],
  /* the butterfly garden */
  f_wow:['🦋','The butterfly garden!','The butterfly garden! It is warm and green, like a jungle. Look at all the butterflies!'],
  f_slow:['🐢','Slow and gentle','We move slowly and gently, so we do not scare them.'],
  f_egg:['🥚','First, a tiny egg','How does a butterfly grow? First, a tiny egg on a leaf.'],
  f_cat:['🐛','A hungry caterpillar','Out comes a caterpillar. It is so hungry! Tap to give it a leaf!'],
  f_munch:['🐛','Munch, munch!','Munch, munch, munch! It eats and eats, and grows big.'],
  f_chrys:['🟢','A chrysalis','Then it makes a chrysalis, and rests inside. Shh!'],
  f_open:['✨','Tap the chrysalis!','Something is happening! Tap the chrysalis!'],
  f_out:['🦋','A butterfly!','Look! A butterfly comes out! It dries its wings, and flies away!'],
  f_cycle:['🔄','Egg, caterpillar, chrysalis, butterfly','Egg, caterpillar, chrysalis, butterfly!'],
  f_pick:['🎨','Pick a colour!','What colour butterfly do you like? Tap a colour!'],
  f_orange:['🟠','An orange butterfly!','An orange butterfly! It landed on a flower, right by you!'],
  f_blue:['🔵','A blue butterfly!','A blue butterfly! It landed on a flower, right by you!'],
  f_yellow:['🟡','A yellow butterfly!','A yellow butterfly! It landed on a flower, right by you!'],
  f_look:['👀','Just look','Shh. We just look. Butterflies are delicate.'],
  f_bye:['👋','Bye, butterflies!','Bye bye, butterflies! Fly, fly, fly!'],
  /* the big window over the river */
  r_wow:['🌊','The big window!','Look out the big window! The Charles River, and Boston!'],
  r_boats:['⛵','Count the sailboats!','Let us count the sailboats. Tap a boat!'],
  r_boats3:['⛵','Three sailboats!','Three sailboats! The wind pushes on their sails.'],
  r_under:['🌉','The river goes under us','The museum is built across the river. The water goes right under us!'],
  r_train:['🚋','Here comes the train!','Here comes the Green Line train, on its bridge! That is the train we rode here!'],
  r_wave:['👋','Wave to the train!','Wave to the train! Tap wave!'],
  r_ding:['🚋','Ding ding!','Ding ding! Bye bye, train!'],
  r_boat:['🚤','A motor boat!','A motor boat! Vroom! Look at the waves behind it.'],
  r_bye:['👋','Bye, river!','Bye bye, river!'],
  /* the Robot Roundup show */
  rb_wow:['🤖','The Robot Roundup!','This is the Robot Roundup show! Let us sit on the bench and watch.'],
  rb_hi:['👋','Hello, everybody!','Hello, everybody! Welcome to the Robot Roundup!'],
  rb_what:['🔧','People build robots','A robot is a machine. People build robots, and tell them what to do. That is called programming.'],
  rb_cart:['📦','A helper robot!','Here comes a helper robot! Beep, beep! It carries things for people.'],
  rb_watch:['👀','Sensors are like eyes','It has sensors, like eyes. Watch! I will stand in its way.'],
  rb_stopped:['🛑','It stopped!','It saw me, and it stopped! Robots are careful.'],
  rb_arm:['🦾','A robot arm','This is a robot arm. It picks things up, just like your arm! Tap stack!'],
  rb_tower:['🧱','A tower of three!','A tower of three blocks! The robot arm followed its instructions.'],
  rb_dog:['🐕','The robot dog!','And now, here comes the robot dog!'],
  rb_legs:['🦿','Count its legs!','Let us count its legs. Tap a leg!'],
  rb_four:['🐕','Four legs!','Four legs, like a real dog. But this dog is a machine!'],
  rb_seq:['👆','You tell it!','Now you give the robot dog instructions! First, tap walk.'],
  rb_then:['🐕','Then sit','Then, tap sit.'],
  rb_go:['▶️','Go, robot dog!','First walk, then sit. Go, robot dog!'],
  rb_order:['✅','In order!','It did them in order! That is called programming.'],
  rb_turn:['🔄','Turn around?','Can it turn around? Tap turn!'],
  rb_round:['🔄','Round and round!','Round and round it goes!'],
  rb_steps:['🪜','Climb the steps?','Can the robot dog climb the steps? Tap steps!'],
  rb_up:['⬆️','Up and down!','Up, up, up, and down! It looks at each step with its sensors.'],
  rb_dance:['🎵','Robot dance!','Now tap dance, for the robot dance!'],
  rb_clap:['👏','Clap along!','Everybody clap along!'],
  rb_yay:['🎉','What a dance!','What a dance! Yay, robot dog!'],
  rb_help:['🦺','Robots help people','Robots help people. They carry heavy things, and go to places that are too dangerous for people.'],
  rb_paw:['👋','Wave bye bye','Tap wave paw, so the robot dog can wave bye bye!'],
  rb_bye:['👋','Bye bye, robots!','Thank you for coming to the Robot Roundup! Bye bye, robots!'],
  end:['🎉','What a great visit!','What a great visit to the Museum of Science! Bye bye, museum!']};
/* the secret ticket at Science Park (spoken by the conductor; subway.js shows it) */
const MUTKSAY='Science Park! The Museum of Science is right next to the station. A secret ticket to the museum. Tap it!';
const MUTKCAP='A museum ticket!';
/* the big buttons: key -> [picture, word] */
const MUBTN={door:['🚪','Go in!'],stamp:['⭐','Stamp'],walk:['🚶','Walking feet'],quiet:['🤫','Inside voice'],eyes:['👀','Eyes'],hand:['🤝','Hold hands'],
  big:['🦖','Big'],small:['🐭','Small'],count:['👆','Count'],roar:['🦖','Roar!'],ears:['🙉','Cover ears'],zap:['⚡','Lightning!'],clap:['👏','Clap'],
  moon:['🌙','Moon'],star:['⭐','Star'],blast:['🚀','Blast off!'],egg:['🥚','Egg'],peep:['🐥','Peep!'],push:['🔴','Push!'],bell:['🔔','Ring!'],
  leaf:['🍃','Leaf'],chrys:['✨','Tap!'],orange:['<i class="dot" style="background:#ff8a1f"></i>','Orange'],blue:['<i class="dot" style="background:#2f7fe0"></i>','Blue'],
  yellow:['<i class="dot" style="background:#ffd23f"></i>','Yellow'],boat:['⛵','Boat'],wave:['👋','Wave'],
  stack:['🧱','Stack'],dwalk:['🐾','Walk'],dturn:['🔄','Turn'],dsit:['🐕','Sit'],dpaw:['👋','Wave paw'],steps:['🪜','Steps'],ddance:['💃','Dance']};
/* the exhibits on the map: key, picture, word */
const MUEX=[['dino','🦖','Dinosaur'],['bolt','⚡','Lightning'],['stars','🌟','Star dome'],['chicks','🐣','Baby chicks'],['balls',MUBALL,'Ball machine'],['bfly','🦋','Butterflies'],['river','⛵','River view'],['robots','🤖','Robots']];
const MUEXK=MUEX.map(e=>e[0]);
/* where things are: the lobby, and each exhibit room far apart in the same scene (only one is shown at a time) */
const MULX=200,MURC={dino:300,bolt:380,stars:460,chicks:540,balls:620,bfly:700,river:780,robots:860};
const MUDX=i=>191+i*2.6667;            /* the lobby doorway of exhibit i (x); the doorways are painted on the back wall at z=-10 */
const MUMAPZ=-2.6;                      /* where the child stands at the map */

/* ---------- small helpers (nothing per frame allocates) ---------- */
const muV=new THREE.Vector3(),muV2=new THREE.Vector3(),muV3=new THREE.Vector3(),muV4=new THREE.Vector3(),muV5=new THREE.Vector3(),muV6=new THREE.Vector3(),
  muQ=new THREE.Quaternion(),muQ2=new THREE.Quaternion(),muM=new THREE.Matrix4(),muM2=new THREE.Matrix4(),muE=new THREE.Euler(0,0,0,'YXZ'),muSc=new THREE.Vector3(1,1,1),
  muA0=new THREE.Vector3(),muB0=new THREE.Vector3(),muC0=new THREE.Vector3(),muA1=new THREE.Vector3(),muB1=new THREE.Vector3(),muC1=new THREE.Vector3(),muP2=new THREE.Vector3(),muS=new THREE.Vector3(),
  muCP=new THREE.Vector3(),muCL=new THREE.Vector3(),muCPv=new THREE.Vector3(),muCLv=new THREE.Vector3(),muTP=new THREE.Vector3(),muTL=new THREE.Vector3(),muCol=new THREE.Color();
const muL=(a,b,k)=>a+(b-a)*k;
function muRng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function muQuiet(){return (window.__warp||1)>2||!AC||(typeof muted!=='undefined'&&muted);}
function muWrap(a){a=(a+Math.PI)%6.2832;if(a<0)a+=6.2832;return a-Math.PI;}
function muDip(){if(typeof camDip==='function')camDip();}

/* =====================================================================
   TEXTURES (painted once on canvases; signs and markings live in the pictures, never on a second flat surface)
   ===================================================================== */
function muNoise(c,w,h,n,a,seed,s0,s1){const r=muRng(seed||3);for(let i=0;i<n;i++){c.fillStyle=(r()<.5?'rgba(0,0,0,':'rgba(255,255,255,')+(r()*a)+')';const s=(s0||2)+r()*((s1||5)-(s0||2));c.fillRect(r()*w,r()*h,s,s);}}
function muSkyTex(){return cvs(64,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4f86cc');g.addColorStop(.35,'#86b4e6');g.addColorStop(.5,'#cfe2f4');g.addColorStop(.56,'#e8eef2');g.addColorStop(1,'#9fb4c4');c.fillStyle=g;c.fillRect(0,0,w,h);});}
function muWaterTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#4d7ea6';c.fillRect(0,0,w,h);const r=muRng(21);for(let i=0;i<500;i++){const x=r()*w,y=r()*h,l=6+r()*26;c.strokeStyle=r()<.6?'rgba(210,232,250,'+(.12+r()*.25)+')':'rgba(20,50,80,'+(.1+r()*.2)+')';c.lineWidth=1+r()*1.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-2,x+l,y);c.stroke();}});}
function muPaveTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#b9b1a4';c.fillRect(0,0,w,h);const r=muRng(5);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const k=r();c.fillStyle=['#c4bcae','#b3ab9e','#bdb5a7','#aca395'][(k*4)|0];c.fillRect(i*64+2,j*64+2,60,60);}muNoise(c,w,h,1200,.06,7);});}
function muConcTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#c9c4ba';c.fillRect(0,0,w,h);muNoise(c,w,h,1500,.07,9);c.fillStyle='rgba(0,0,0,.08)';for(let y=0;y<h;y+=64)c.fillRect(0,y,w,2);});}
function muTerrazzo(){return cvs(512,512,(c,w,h)=>{c.fillStyle='#e9e4da';c.fillRect(0,0,w,h);const r=muRng(13);for(let i=0;i<4200;i++){c.fillStyle=['#b8ab98','#8f8a84','#d9cdb8','#a7b4b8','#c9b08a','#ffffff'][(r()*6)|0];const s=1+r()*4;c.beginPath();c.arc(r()*w,r()*h,s,0,7);c.fill();}
  c.strokeStyle='rgba(120,110,95,.55)';c.lineWidth=3;for(let i=0;i<=w;i+=256){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.stroke();c.beginPath();c.moveTo(0,i);c.lineTo(w,i);c.stroke();}});}
function muWoodTex(a,b){return cvs(256,256,(c,w,h)=>{const r=muRng(31);for(let y=0;y<h;y+=32){c.fillStyle=[a,b][(y/32)%2];c.fillRect(0,y,w,31);c.fillStyle='rgba(40,20,5,.3)';c.fillRect(0,y+31,w,1);for(let i=0;i<14;i++){c.fillStyle='rgba(60,30,10,'+(r()*.12)+')';c.fillRect(r()*w,y+r()*30,30+r()*90,1+r()*2);}const j=(r()*w)|0;c.fillStyle='rgba(40,20,5,.25)';c.fillRect(j,y,1,31);}});}
function muCarpetTex(a,b){return cvs(128,128,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);const r=muRng(17);for(let i=0;i<900;i++){c.fillStyle=r()<.5?b:'rgba(255,255,255,.05)';c.fillRect(r()*w,r()*h,2,2);}});}
/* a painted wall: base colour, soft noise, a skirting board; extra(c,w,h,ppm) paints the rest */
function muWallTex(wm,hm,base,extra,skirt){const W=1024,H=Math.min(1024,Math.pow(2,Math.round(Math.log2(1024*hm/wm)))),pp=W/wm;return cvs(W,H,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);muNoise(c,w,h,2500,.035,(wm*7)|0);
  if(extra)extra(c,w,h,pp,h/hm);c.fillStyle=skirt||'#5a5248';c.fillRect(0,h-.16*h/hm,w,.16*h/hm);});}
function muDoorPaint(c,x,w,h,ph,col,frame){const y=h-ph*2.4,dw=ph*1.5;c.fillStyle=frame||'#8a8378';c.fillRect(x-dw/2-6,y-6,dw+12,ph*2.4+6);const g=c.createLinearGradient(0,y,0,h);g.addColorStop(0,col||'#3a4658');g.addColorStop(1,'#1d232c');c.fillStyle=g;c.fillRect(x-dw/2,y,dw,ph*2.4);
  c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x-dw/2+6,y+6,dw*.45,ph*2.4-12);}
/* the skyline across the river: a ring that stands on the water; mostly sky (cut out), the city and the far shore at the bottom */
function muSkylineTex(){return cvs(2048,256,(c,w,h)=>{c.clearRect(0,0,w,h);const r=muRng(77),base=h-34;
  /* far shore: trees and low buildings all the way round */
  for(let x=0;x<w;x+=6){const t=8+r()*14;c.fillStyle=['#5d7d52','#4f6e47','#6a8a5a'][(r()*3)|0];c.beginPath();c.arc(x,base-t*.4,t*.7,0,7);c.fill();}
  const bld=(x,bw,bh,col,win)=>{c.fillStyle=col;c.fillRect(x,base-bh,bw,bh+4);if(win){c.fillStyle=win;for(let y=base-bh+6;y<base-4;y+=7)for(let xx=x+3;xx<x+bw-3;xx+=6)if(r()<.8)c.fillRect(xx,y,3,3);}};
  for(let x=0;x<w;x+=14+r()*20){bld(x,10+r()*22,10+r()*20,['#b9a38c','#c9c1b5','#9d8c7c','#d8d2c8'][(r()*4)|0],'rgba(60,70,90,.35)');}
  /* the downtown and Back Bay towers face the museum (the middle of the picture) */
  const cl=[[850,40,120,'#8fa6bf'],[900,34,150,'#6f8bab'],[945,46,95,'#b4bcc6'],[1000,30,178,'#5f7fa4'],[1040,42,132,'#a7b6c8'],[1090,36,104,'#8c99a8'],[1130,28,160,'#7690b0'],[1170,44,88,'#c2c5c8'],[1220,32,118,'#9aaabb'],[1255,38,74,'#b6ad9f'],
    [700,30,70,'#a8a39b'],[740,26,92,'#9fb0c2'],[780,34,60,'#c4b6a4'],[1300,30,96,'#8ea2b8'],[1340,40,64,'#b8b0a2'],[1390,26,80,'#a3b1bf']];
  cl.forEach(q=>{bld(q[0],q[1],q[2],q[3],'rgba(230,240,255,.35)');c.fillStyle='rgba(255,255,255,.18)';c.fillRect(q[0],base-q[2],4,q[2]);});
  /* a gold dome on a hill and a few church spires */
  c.fillStyle='#d9b648';c.beginPath();c.arc(1460,base-46,12,Math.PI,0);c.fill();c.fillStyle='#e8e0d0';c.fillRect(1440,base-46,40,46);
  [[620,60],[1520,52]].forEach(q=>{c.fillStyle='#e8e2d6';c.fillRect(q[0],base-q[1]+18,8,q[1]-18);c.beginPath();c.moveTo(q[0]-1,base-q[1]+18);c.lineTo(q[0]+4,base-q[1]);c.lineTo(q[0]+9,base-q[1]+18);c.fill();});
  c.fillStyle='#6b7c63';c.fillRect(0,base,w,h-base);c.fillStyle='#8a8a80';c.fillRect(0,base,w,4);});}
/* the museum front (60 m x 16 m): glass at the bottom, the doors, light stone bands with long windows above, the name, and banners */
function muFacadeTex(){return cvs(2048,512,(c,w,h)=>{const px=w/60,py=h/16,X=x=>(x+14)*px,Y=y=>h-y*py;
  c.fillStyle='#d9d3c6';c.fillRect(0,0,w,h);muNoise(c,w,h,5000,.05,4);
  /* stone bands and strip windows */
  for(let f=0;f<3;f++){const y0=5+f*3.6;const g=c.createLinearGradient(0,Y(y0+2.2),0,Y(y0));g.addColorStop(0,'#5d7690');g.addColorStop(1,'#8fb0c8');c.fillStyle=g;c.fillRect(X(-13),Y(y0+2.2),X(45)-X(-13),2.2*py);
    c.fillStyle='rgba(255,255,255,.5)';for(let x=-13;x<45;x+=1.6)c.fillRect(X(x),Y(y0+2.2),3,2.2*py);c.fillStyle='rgba(255,255,255,.18)';for(let x=-13;x<45;x+=6.4)c.fillRect(X(x)+6,Y(y0+2.2)+4,40,2.2*py-8);}
  /* the glass entrance hall */
  {const g=c.createLinearGradient(0,Y(4.6),0,Y(0));g.addColorStop(0,'#7d9db8');g.addColorStop(1,'#a9c4d6');c.fillStyle=g;c.fillRect(X(-13.6),Y(4.6),X(45.6)-X(-13.6),4.6*py);
    c.fillStyle='#e8ecef';for(let x=-13.6;x<=45.6;x+=2)c.fillRect(X(x)-2,Y(4.6),4,4.6*py);c.fillRect(X(-13.6),Y(2.6)-2,X(45.6)-X(-13.6),4);
    c.fillStyle='rgba(255,255,255,.22)';for(let x=-13.6;x<45;x+=2){c.beginPath();c.moveTo(X(x)+6,Y(4.5));c.lineTo(X(x)+22,Y(4.5));c.lineTo(X(x)+6,Y(2.8));c.fill();}
    /* warm lobby glow behind the glass */
    c.fillStyle='rgba(255,226,170,.35)';c.fillRect(X(-8),Y(2.5),X(14)-X(-8),2.4*py);}
  /* the doors (at x = -2) */
  c.fillStyle='#3d4a56';c.fillRect(X(-4.4),Y(3.0),X(0.4)-X(-4.4),3*py);for(let i=0;i<4;i++){const x0=X(-4.3+i*1.2);c.fillStyle='#bcd3e2';c.fillRect(x0,Y(2.9),1.05*px,2.9*py);c.fillStyle='#d8d8d8';c.fillRect(x0+(i%2?4:1.05*px-10),Y(1.4),6,.5*py);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x0+4,Y(2.8),10,2.5*py);}
  /* the name over the doors */
  c.fillStyle='#22344a';c.font='900 '+(1.0*py|0)+'px "Baloo 2",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('MUSEUM OF SCIENCE',X(-2),Y(14.55));
  /* banners: a dinosaur, a lightning bolt, a planet (plain pictures) */
  [[9,'#e8463a','dino'],[14,'#2f6fe0','bolt'],[19,'#27a35a','planet'],[24,'#ff9f1c','dino'],[29,'#8a4fd6','planet']].forEach(q=>{const x0=X(q[0]),y0=Y(13.8),bw=2.2*px,bh=5.6*py;c.fillStyle=q[1];c.fillRect(x0,y0,bw,bh);c.fillStyle='#fff';
    const cx=x0+bw/2,cy=y0+bh*.45;if(q[2]==='bolt'){c.beginPath();c.moveTo(cx+10,cy-60);c.lineTo(cx-22,cy+6);c.lineTo(cx,cy+6);c.lineTo(cx-12,cy+60);c.lineTo(cx+24,cy-10);c.lineTo(cx+2,cy-10);c.closePath();c.fill();}
    else if(q[2]==='planet'){c.beginPath();c.arc(cx,cy,26,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.ellipse(cx,cy,46,12,-.3,0,7);c.stroke();}
    else{c.beginPath();c.ellipse(cx,cy+8,26,16,0,0,7);c.fill();c.beginPath();c.moveTo(cx+18,cy);c.quadraticCurveTo(cx+30,cy-40,cx+20,cy-52);c.lineTo(cx+34,cy-52);c.quadraticCurveTo(cx+44,cy-36,cx+28,cy+4);c.fill();c.beginPath();c.moveTo(cx-20,cy+4);c.lineTo(cx-52,cy+22);c.lineTo(cx-18,cy+16);c.fill();c.fillRect(cx-12,cy+18,7,22);c.fillRect(cx+6,cy+18,7,22);}});
  /* roof edge */c.fillStyle='#a49e92';c.fillRect(0,0,w,.5*py);});}
/* the station: a glass stair tower with the station name (a plain green sign, no logos) */
function muTowerTex(){return cvs(256,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#7f9fb5');g.addColorStop(1,'#a9c2d2');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#4b5966';for(let x=0;x<=w;x+=64)c.fillRect(x-3,0,6,h);for(let y=0;y<=h;y+=64)c.fillRect(0,y-3,w,6);
  c.fillStyle='rgba(255,255,255,.25)';for(let x=8;x<w;x+=64){c.beginPath();c.moveTo(x,0);c.lineTo(x+24,0);c.lineTo(x,h*.3);c.fill();}
  c.fillStyle='#2a3640';c.fillRect(w*.2,h-150,w*.6,150);c.fillStyle='#bcd3e2';c.fillRect(w*.23,h-144,w*.26,144);c.fillRect(w*.51,h-144,w*.26,144);});}
function muSignTex(word,bg,fg,icon){return cvs(512,128,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.25)';c.fillRect(0,0,w,6);c.fillStyle=fg||'#fff';c.textBaseline='middle';
  let x=24;if(icon){c.font='72px sans-serif';c.textAlign='left';c.fillText(icon,x,h/2+4);x+=96;}c.font='900 64px "Baloo 2",Arial,sans-serif';c.textAlign='left';c.fillText(word,x,h/2+4);});}
/* the view through the lobby's tall windows (a picture far outside the glass) */
function muViewTex(){return cvs(1024,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5f93d2');g.addColorStop(.48,'#cfe1f2');g.addColorStop(.5,'#8aa4b8');g.addColorStop(1,'#46769e');c.fillStyle=g;c.fillRect(0,0,w,h);
  const r=muRng(3),base=h*.5;c.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<5;i++){const x=r()*w,y=40+r()*120;c.beginPath();c.ellipse(x,y,60+r()*60,14+r()*8,0,0,7);c.fill();}
  for(let x=0;x<w;x+=10+r()*16){const bh=10+r()*30+(x>300&&x<700?r()*120:0);c.fillStyle=['#8fa6bf','#a7b6c8','#b9a38c','#7690b0','#c4bdb2'][(r()*5)|0];c.fillRect(x,base-bh,8+r()*18,bh);}
  c.fillStyle='#5d7d52';c.fillRect(0,base-6,w,8);c.strokeStyle='rgba(220,235,250,.35)';for(let i=0;i<120;i++){const x=r()*w,y=base+10+r()*(h-base);c.beginPath();c.moveTo(x,y);c.lineTo(x+10+r()*30,y);c.stroke();}
  [[200,330],[520,300],[760,360]].forEach(q=>{c.fillStyle='#fff';c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[0],q[1]-46);c.lineTo(q[0]+26,q[1]);c.fill();c.fillStyle='#e8463a';c.fillRect(q[0]-14,q[1],40,7);});});}
/* big friendly pictures above the lobby doorways: planets, an atom, a rocket, gears, a dinosaur, a light bulb */
function muMural(c,cw,ch,pp,ph){const y=ch-8.2*ph,S=ph;c.save();c.lineWidth=.12*S;c.lineCap='round';
  const cir=(x,yy,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,yy,r,0,7);c.fill();};
  /* planets */let x=pp*2.2;cir(x,y,1.1*S,'#ffc21a');cir(x+1.9*S,y+.3*S,.35*S,'#3f7fd8');cir(x+3.0*S,y-.4*S,.5*S,'#d0563a');c.strokeStyle='#e8d4a8';c.beginPath();c.ellipse(x+4.6*S,y+.1*S,.9*S,.25*S,-.3,0,7);c.stroke();cir(x+4.6*S,y+.1*S,.48*S,'#d8b48a');
  /* atom */x=pp*9.2;c.strokeStyle='#2f6fe0';for(let k=0;k<3;k++){c.beginPath();c.ellipse(x,y,1.3*S,.45*S,k*1.05,0,7);c.stroke();}cir(x,y,.25*S,'#e8463a');
  /* rocket */x=pp*13.2;c.fillStyle='#f4f4f4';c.beginPath();c.moveTo(x,y-1.5*S);c.quadraticCurveTo(x+.6*S,y-.6*S,x+.45*S,y+.9*S);c.lineTo(x-.45*S,y+.9*S);c.quadraticCurveTo(x-.6*S,y-.6*S,x,y-1.5*S);c.fill();c.strokeStyle='#9aa0a8';c.lineWidth=.04*S;c.stroke();c.lineWidth=.12*S;cir(x,y-.3*S,.22*S,'#2f6fe0');
    c.fillStyle='#e8463a';c.beginPath();c.moveTo(x-.45*S,y+.4*S);c.lineTo(x-.9*S,y+1.1*S);c.lineTo(x-.4*S,y+.9*S);c.fill();c.beginPath();c.moveTo(x+.45*S,y+.4*S);c.lineTo(x+.9*S,y+1.1*S);c.lineTo(x+.4*S,y+.9*S);c.fill();cir(x,y+1.25*S,.3*S,'#ffb030');
  /* gears */x=pp*17.4;[[0,0,.9,'#27a35a'],[1.35*S,.6*S,.6,'#ff9f1c']].forEach(q=>{const r=q[2]*S;c.fillStyle=q[3];c.beginPath();for(let k=0;k<24;k++){const a=k/24*6.2832,rr=k%2?r:r*1.22;c.lineTo(x+q[0]+Math.cos(a)*rr,y+q[1]+Math.sin(a)*rr);}c.fill();cir(x+q[0],y+q[1],r*.35,'#efe9dd');});
  /* a dinosaur */x=pp*21.6;c.fillStyle='#6e7b46';c.beginPath();c.ellipse(x,y+.2*S,1.0*S,.55*S,0,0,7);c.fill();c.beginPath();c.moveTo(x+.7*S,y);c.quadraticCurveTo(x+1.2*S,y-1.3*S,x+1.0*S,y-1.5*S);c.lineTo(x+1.6*S,y-1.5*S);c.quadraticCurveTo(x+1.6*S,y-1.0*S,x+1.0*S,y+.2*S);c.fill();
    c.beginPath();c.moveTo(x-.8*S,y);c.lineTo(x-2.2*S,y+.6*S);c.lineTo(x-.7*S,y+.5*S);c.fill();c.fillRect(x-.45*S,y+.5*S,.25*S,.9*S);c.fillRect(x+.2*S,y+.5*S,.25*S,.9*S);
  /* light bulb */x=pp*24.6;cir(x,y-.2*S,.75*S,'#ffe56a');c.fillStyle='#9aa0a8';c.fillRect(x-.35*S,y+.45*S,.7*S,.5*S);c.strokeStyle='#ffc21a';for(let k=0;k<7;k++){const a=-2.6+k*.37;c.beginPath();c.moveTo(x+Math.cos(a)*1.0*S,y-.2*S+Math.sin(a)*1.0*S);c.lineTo(x+Math.cos(a)*1.4*S,y-.2*S+Math.sin(a)*1.4*S);c.stroke();}
  c.restore();}
function muDotTex(){return cvs(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,245,200,.9)');g.addColorStop(1,'rgba(255,230,150,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});}
function muStarTex(){return cvs(128,128,c=>{const g=c.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'rgba(255,255,240,1)');g.addColorStop(.18,'rgba(255,250,210,.9)');g.addColorStop(.45,'rgba(255,230,150,.25)');g.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g;c.fillRect(0,0,128,128);
  c.fillStyle='rgba(255,255,235,.9)';c.beginPath();for(let k=0;k<8;k++){const a=k/8*6.2832-1.5708,r=k%2?7:56;c.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r);}c.closePath();c.fill();});}
function muMoonTex(){return cvs(256,256,c=>{const g=c.createRadialGradient(128,128,90,128,128,128);g.addColorStop(0,'rgba(255,250,220,.5)');g.addColorStop(1,'rgba(255,250,220,0)');c.fillStyle=g;c.fillRect(0,0,256,256);
  c.fillStyle='#f2ecd8';c.beginPath();c.arc(128,128,92,0,7);c.fill();c.fillStyle='rgba(150,140,120,.35)';[[100,100,22],[150,90,14],[160,150,26],[95,160,12],[125,130,9]].forEach(q=>{c.beginPath();c.arc(q[0],q[1],q[2],0,7);c.fill();});});}
function muBlobTex(){return cvs(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});}
function muFlameTex(){return cvs(64,128,c=>{const g=c.createRadialGradient(32,30,2,32,40,60);g.addColorStop(0,'rgba(255,255,220,1)');g.addColorStop(.3,'rgba(255,190,60,.9)');g.addColorStop(.7,'rgba(255,90,20,.4)');g.addColorStop(1,'rgba(255,60,0,0)');c.fillStyle=g;c.fillRect(0,0,64,128);});}
/* a butterfly wing (the left one; the colour comes from each butterfly): canvas top = hind wing, bottom = fore wing */
function muWingTex(){return cvs(128,128,c=>{c.clearRect(0,0,128,128);c.fillStyle='#1d1a18';c.beginPath();c.moveTo(2,70);c.bezierCurveTo(30,128,110,128,124,96);c.bezierCurveTo(128,80,90,66,2,62);c.fill();
  c.beginPath();c.moveTo(2,60);c.bezierCurveTo(20,20,80,0,100,14);c.bezierCurveTo(112,30,70,52,2,62);c.fill();
  c.fillStyle='#ffffff';c.beginPath();c.moveTo(6,68);c.bezierCurveTo(30,118,100,118,114,95);c.bezierCurveTo(116,82,84,70,6,66);c.fill();
  c.beginPath();c.moveTo(6,58);c.bezierCurveTo(24,26,76,10,92,20);c.bezierCurveTo(100,32,66,50,6,59);c.fill();
  c.fillStyle='#1d1a18';[[96,100,5],[104,90,4],[80,24,4],[70,30,3]].forEach(q=>{c.beginPath();c.arc(q[0],q[1],q[2],0,7);c.fill();});c.fillStyle='rgba(255,255,255,.9)';[[110,96,3],[88,18,2.5]].forEach(q=>{c.beginPath();c.arc(q[0],q[1],q[2],0,7);c.fill();});});}

/* =====================================================================
   BUILDING THE PLACES
   ===================================================================== */
function muStd(o){return new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0},o));}
function muPlane(g,mat,w,h,x,y,z,rx,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0);g.add(m);return m;}
function muBoxM(g,mat,x,y,z,sx,sy,sz){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat);m.position.set(x,y,z);g.add(m);return m;}
/* a room: floor, ceiling and four walls facing in. o.back/front/left/right: textures (or colours with o.wc) */
function muRoom(g,cx,cz,w,d,h,o){const fl=muPlane(g,muStd({map:o.floor,roughness:o.fr||.55}),w,d,cx,0,cz,-Math.PI/2);
  muPlane(g,o.ceil?muStd({map:o.ceil,roughness:1}):muStd({color:C(o.ceilC||'#f1efe9'),roughness:1}),w,d,cx,h,cz,Math.PI/2);
  const wall=(t,W2,x,z,ry)=>t===false?null:muPlane(g,t?muStd({map:t,roughness:.92}):muStd({color:C(o.wc||'#e8e4dc'),roughness:.92}),W2,h,x,h/2,z,0,ry);
  return {floor:fl,back:wall(o.back,w,cx,cz-d/2,0),front:wall(o.front,w,cx,cz+d/2,Math.PI),left:wall(o.left,d,cx-w/2,cz,Math.PI/2),right:wall(o.right,d,cx+w/2,cz,-Math.PI/2)};}
/* ceiling light panels (glowing, a little below the ceiling so they never fight it) */
function muLights(g,cx,cz,h,nx,nz,sx,sz,w,d){const b=[];for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)dcPut(b,DCG.box,'#fffaf0',cx+(i-(nx-1)/2)*sx,h-.06,cz+(j-(nz-1)/2)*sz,w||1.4,.04,d||1.4);const m=dcMesh(b,DCG.glow,g);return m;}
function muBuild(){if(MU.built)return;MU.built=true;dcGeo();const S=new THREE.Scene();S.background=new THREE.Color(0x9cc2ea);S.fog=new THREE.Fog(0xcfe0ef,900,1000);const W=MU.W={scene:S,areas:{}};
  W.hemi=new THREE.HemisphereLight(0xdfeaff,0x8a8070,.9);S.add(W.hemi);W.sun=new THREE.DirectionalLight(0xfff1dc,1.3);S.add(W.sun);S.add(W.sun.target);
  W.p1=new THREE.PointLight(0xffe6c0,0,30,1.6);S.add(W.p1);W.p2=new THREE.PointLight(0xffe6c0,0,30,1.6);S.add(W.p2);
  W.sky=new THREE.Mesh(new THREE.SphereGeometry(470,24,14),new THREE.MeshBasicMaterial({map:muSkyTex(),side:THREE.BackSide,depthWrite:false,fog:false}));W.sky.renderOrder=-1;W.sky.frustumCulled=false;S.add(W.sky);
  W.skyline=muSkylineTex();W.wingT=muWingTex();W.dotT=muDotTex();
  muBuildOut(W);muBuildLobby(W);muBuildDino(W);muBuildBolt(W);muBuildStars(W);muBuildChicks(W);muBuildBalls(W);muBuildBfly(W);muBuildRiver(W);muBuildRobots(W);
  muBuildCast(W);muBuildFx(W);
  for(const k in W.areas)W.areas[k].visible=false;}
/* a ring of far shore and city standing on the water */
function muSkyRing(g,x,y,z,ry){const m=new THREE.Mesh(new THREE.CylinderGeometry(420,420,62,64,1,true,Math.PI,6.2832),new THREE.MeshBasicMaterial({map:MU.W.skyline,side:THREE.BackSide,transparent:true,alphaTest:.5,fog:false}));m.position.set(x,y+31-1,z);m.rotation.y=ry||0;g.add(m);return m;}
function muWater(g,x,y,z,s){const t=rep(muWaterTex(),s/14,s/14);MU.W.wtex=MU.W.wtex||[];MU.W.wtex.push(t);const m=muPlane(g,muStd({map:t,color:C('#9cbfd8'),roughness:.32,metalness:.15}),s,s,x,y,z,-Math.PI/2);return m;}
/* a sailboat (one mesh) */
function muBoatGeo(hull,sail){const G=DCG,b=[];dcPut(b,G.sph,hull,0,0,0,.9,.38,2.6);dcPut(b,G.box,'#e9e2d0',0,.3,0,1.4,.12,4.2);dcPut(b,G.cyl,'#d8d8d8',0,3.2,.3,.07,6.2,.07);
  dcPut(b,G.cone,sail||'#fbfbf6',0,3.4,-.4,.04,5.6,1.6);dcPut(b,G.cone,'#f4f0e4',0,2.6,1.5,.03,3.6,.8);return dcBake(b);}
function muMotorGeo(){const G=DCG,b=[];dcPut(b,G.sph,'#f4f4f0',0,0,0,1.1,.5,3.2);dcPut(b,G.box,'#e8463a',0,.25,0,2.0,.25,5.0);dcPut(b,G.box,'#ffffff',0,.75,-.4,1.4,.7,1.6);dcPut(b,G.box,'#3a5066',0,.85,.45,1.3,.45,.05);return dcBake(b);}
function muWakeTex(){return cvs(64,128,c=>{const g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(26,0);c.lineTo(38,0);c.lineTo(64,128);c.lineTo(0,128);c.fill();});}
/* the Green Line train: two cars (one mesh each), front is +z */
function muTrainGeo(){const G=DCG,b=[],L=13.6;dcPut(b,G.box,'#00843d',0,1.45,0,2.64,1.7,L);dcPut(b,G.box,'#f3f1e8',0,2.75,0,2.62,.95,L-.1);dcPut(b,G.box,'#9aa0a6',0,3.35,0,2.3,.3,L-.6);
  for(let i=-5;i<=5;i++){[-1,1].forEach(s=>dcPut(b,G.box,'#26323c',s*1.33,2.72,i*1.18,.04,.72,.95));}
  [-1,1].forEach(e=>{dcPut(b,G.box,'#26323c',0,2.6,e*(L/2+.01),2.0,1.1,.04);dcPut(b,G.box,'#ffe9a8',.8,1.2,e*(L/2+.02),.3,.18,.04);dcPut(b,G.box,'#ffe9a8',-.8,1.2,e*(L/2+.02),.3,.18,.04);
    dcPut(b,G.box,'#2a2a2a',0,.35,e*L*.32,2.2,.6,2.4);});
  dcPut(b,G.box,'#3a3a3a',0,3.8,1.5,.08,.9,1.6,.6,0,0);dcPut(b,G.box,'#3a3a3a',0,4.2,2.4,1.6,.06,.2);return dcBake(b);}
function muTrain(g){const geo=muTrainGeo(),T=new THREE.Group();[0,1].forEach(i=>{const m=new THREE.Mesh(geo,DCG.lit);m.position.z=-i*14.2;T.add(m);});g.add(T);return T;}

/* ---------------- outside: the station on the viaduct, the river walk on the dam, the museum doors ---------------- */
function muBuildOut(W){const g=W.areas.out=new THREE.Group();W.scene.add(g);const G=DCG;
  muWater(g,0,-3,250,1400);W.outRing=muSkyRing(g,0,-3,60);
  /* the dam deck: paving on top */
  {const pave=rep(muPaveTex(),45,15),conc=rep(muConcTex(),40,2),cm=muStd({map:conc});const m=new THREE.Mesh(new THREE.BoxGeometry(180,3.4,62),[cm,cm,muStd({map:pave,roughness:.8}),cm,cm,cm]);m.position.set(0,-1.7,-29.4);g.add(m);}
  /* railing on the river side, lamp posts, benches, trees */
  {const b=[];for(let x=-88;x<=88;x+=2)dcPut(b,G.box,'#3c4a52',x,.55,1.45,.07,1.1,.07);dcPut(b,G.box,'#3c4a52',0,1.08,1.45,176,.07,.1);dcPut(b,G.box,'#3c4a52',0,.6,1.45,176,.04,.05);
    for(let x=-60;x<=60;x+=12){if(Math.abs(x+40)<3||x===0)continue;dcPut(b,G.cyl,'#2f3a40',x,2.1,1.1,.07,4.2,.07);dcPut(b,G.box,'#2f3a40',x,4.2,.85,.12,.1,.6);dcPut(b,G.sph,'#fff6dc',x,4.1,.6,.18,.12,.18);}
    [[-20,-4.8],[-11,-4.8]].forEach(q=>{dcPut(b,G.box,'#7a5a3a',q[0],.45,q[1],1.8,.08,.5);dcPut(b,G.box,'#7a5a3a',q[0],.75,q[1]-.24,1.8,.45,.07);[-1,1].forEach(s=>dcPut(b,G.box,'#333',q[0]+s*.8,.22,q[1],.08,.44,.45));});
    [[-27,-5.2],[-24.5,-30],[-15.5,-5.2]].forEach((q,i)=>{dcPut(b,G.cyl,'#6b4a32',q[0],1.5,q[1],.16,3,.16);[[0,3.6,0,1.6],[.7,3.2,.3,1.1],[-.6,3.3,-.2,1.2],[0,4.4,.1,1.1]].forEach(s=>dcPut(b,G.sph,['#5b8a3c','#4f7d35','#6a9945'][(i+s[3]*3|0)%3],q[0]+s[0],s[1],q[1]+s[2],s[3],s[3]*.9,s[3]));});
    dcMesh(b,null,g);}
  /* the Green Line viaduct: a long concrete bridge on piers, across the river to Boston */
  {const b=[],X=-40;dcPut(b,G.box,'#b9b4aa',X,6.9,170,8,1.0,520);dcPut(b,G.box,'#a9a49a',X-3.85,7.75,170,.3,.7,520);dcPut(b,G.box,'#a9a49a',X+3.85,7.75,170,.3,.7,520);
    [-.75,.75].forEach(s=>dcPut(b,G.box,'#6d6a66',X+s,7.48,170,.1,.12,520));dcPut(b,G.box,'#7a746c',X,7.43,170,2.2,.06,520);
    for(let z=-70;z<=420;z+=22){const wet=z>1.6;dcPut(b,G.box,'#c2bdb3',X,wet?1.7:3.2,z,1.8,wet?9.4:6.4,2.4);dcPut(b,G.box,'#c2bdb3',X,6.2,z,6,.6,2.4);
      dcPut(b,G.box,'#5a5f66',X+3.4,10.4,z,.18,5.2,.18);dcPut(b,G.box,'#5a5f66',X+1.7,12.9,z,3.6,.12,.12);}
    dcPut(b,G.box,'#2a2a2a',X,12.1,170,.04,.04,520);
    /* the station on the bridge: platform, canopy, stair and lift tower */
    dcPut(b,G.box,'#cfcac0',X+5.6,6.9,-17,3.2,1.0,28);dcPut(b,G.box,'#e8e4da',X+5.6,7.42,-17,3.2,.05,28);dcPut(b,G.box,'#ffd23f',X+4.1,7.43,-17,.25,.04,28);
    for(let z=-29;z<=-5;z+=6)dcPut(b,G.box,'#3a6b4f',X+6.6,8.9,z,.15,3,.15);dcPut(b,G.box,'#2f5a43',X+5.4,10.45,-17,4.4,.2,28);dcPut(b,G.box,'#00843d',X+3.25,10.3,-17,.1,.5,28);
    dcPut(b,G.box,'#cfcac0',X+5.6,6.9,-4.5,3.2,1.0,4);
    dcMesh(b,null,g);
    const tw=new THREE.Mesh(new THREE.BoxGeometry(3.2,11,5),[muStd({map:muTowerTex(),roughness:.3,metalness:.2}),muStd({color:C('#8fa9bb'),roughness:.3}),muStd({color:C('#3d4a56')}),muStd({color:C('#3d4a56')}),muStd({color:C('#8fa9bb'),roughness:.3}),muStd({color:C('#8fa9bb'),roughness:.3})]);tw.position.set(-33.4,5.5,-6.6);g.add(tw);
    const sg=new THREE.Mesh(new THREE.BoxGeometry(.1,.7,3.2),[muStd({map:muSignTex('Science Park','#00843d','#fff')}),muStd({color:C('#00843d')}),muStd({color:C('#00843d')}),muStd({color:C('#00843d')}),muStd({color:C('#00843d')}),muStd({color:C('#00843d')})]);sg.position.set(-31.7,3.9,-6.6);g.add(sg);
    {const p=[];dcPut(p,G.box,'#2f3a40',-31.45,1.6,-3.6,.1,3.2,.1);dcMesh(p,null,g);const s2=new THREE.Mesh(new THREE.BoxGeometry(.06,.5,2.2),[muStd({map:muSignTex('Science Park','#00843d','#fff')}),muStd({map:muSignTex('Science Park','#00843d','#fff')}),muStd({color:C('#00843d')}),muStd({color:C('#00843d')}),muStd({color:C('#00843d')}),muStd({color:C('#00843d')})]);s2.position.set(-31.45,3.0,-3.6);g.add(s2);}}
  /* the museum building: its front faces the river walk */
  {const conc=muStd({map:rep(muConcTex(),8,3)}),m=new THREE.Mesh(new THREE.BoxGeometry(60,16,40),[conc,conc,muStd({color:C('#8f8a82')}),conc,muStd({map:muFacadeTex(),roughness:.45}),conc]);m.position.set(16,8,-26);g.add(m);
    const b=[];dcPut(b,G.box,'#e8e4da',-2,3.45,-4.6,9,.3,2.8);dcPut(b,G.box,'#5a6672',-2,3.25,-3.25,9,.1,.08);[-6,2].forEach(x=>dcPut(b,G.cyl,'#5a6672',x,1.7,-3.4,.08,3.4,.08));
    /* a glass entry porch in front of the doors */
    dcPut(b,G.box,'#3d4a56',-2,2.55,-5.3,5,.1,1.4);[-4.45,.45].forEach(x=>dcPut(b,G.box,'#3d4a56',x,1.25,-5.3,.1,2.5,1.4));dcMesh(b,null,g);
    const gl=new THREE.Mesh(new THREE.BoxGeometry(4.8,2.5,.04),muStd({color:C('#a8c6da'),roughness:.08,metalness:.3,transparent:true,opacity:.35,depthWrite:false}));gl.position.set(-2,1.25,-4.62);gl.renderOrder=3;g.add(gl);W.porch=gl;}
  /* boats on the river */
  W.boats=[];{const r=muRng(41),hulls=['#ffffff','#1f3b63','#e8463a','#f2f2ea','#2f6fe0','#ffffff'],sails=['#fbfbf6','#fbfbf6','#ffe9b0','#fbfbf6','#fbfbf6','#ffd6d6'];
    for(let i=0;i<7;i++){const m=new THREE.Mesh(muBoatGeo(hulls[i%6],sails[i%6]),DCG.lit);m.position.set(-70+i*24+r()*10,-2.85,22+r()*110);m.rotation.y=r()*6.28;m.userData={x0:m.position.x,z0:m.position.z,ph:r()*6.28,sp:.4+r()*.5,dir:r()<.5?1:-1};g.add(m);W.boats.push(m);}}
  W.otrain=muTrain(g);W.otrain.position.set(-40,7.5,-15);W.otT=0;W.doorP=new THREE.Vector3(-2,1.4,-4.75);}

/* ---------------- the lobby: tall windows over the river, the welcome desk, the planets, doorways to the exhibits ---------------- */
function muBuildLobby(W){const g=W.areas.lobby=new THREE.Group();W.scene.add(g);const G=DCG,cx=MULX,w=26,d=20,h=11;
  const back=muWallTex(w,h,'#efe9dd',(c,cw,ch,pp,ph)=>{for(let i=0;i<MUEX.length;i++){const x=(MUDX(i)-(cx-w/2))*pp;muDoorPaint(c,x,cw,ch,ph,['#5a4a3a','#2a2f45','#1c2440','#6a5032','#3a5560','#3a5a32','#3a5a78','#3a3550'][i],'#b8ae9c');}
    c.fillStyle='#d9cfbd';c.fillRect(0,ch-6.2*ph,cw,.25*ph);muMural(c,cw,ch,pp,ph);c.fillStyle='rgba(0,0,0,.06)';for(let x=0;x<cw;x+=pp*2.6667)c.fillRect(x,0,3,ch-6.2*ph);});
  const left=muWallTex(d,h,'#e9e2d4',(c,cw,ch,pp,ph)=>{c.fillStyle='#2a4d8f';c.fillRect(pp*6,ch-5.4*ph,pp*8,1.3*ph);c.fillStyle='#fff';c.font='900 '+(.8*ph|0)+'px "Baloo 2",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('WELCOME',pp*10,ch-4.75*ph);
    c.fillStyle='rgba(255,210,63,.9)';for(let i=0;i<5;i++){c.beginPath();c.arc(pp*(6.5+i*1.75),ch-3.6*ph,.18*ph,0,7);c.fill();}});
  const front=muWallTex(w,h,'#e9e2d4',(c,cw,ch,pp,ph)=>{const x=(w/2)*pp;c.fillStyle='#9fbfd4';c.fillRect(x-4*pp,ch-3.4*ph,8*pp,3.4*ph);c.fillStyle='#e8ecef';for(let i=0;i<=8;i++)c.fillRect(x-4*pp+i*pp-3,ch-3.4*ph,6,3.4*ph);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x-4*pp,ch-1.9*ph,8*pp,4);});
  const R=muRoom(g,cx,0,w,d,h,{floor:rep(muTerrazzo(),5,4),back,left,front,right:false,ceilC:'#f4f1ea'});
  muLights(g,cx-1.5,0,h,5,4,4,4.4,2.2,1.2);
  /* the window wall (x = 213): piers, sill and transom; the river view far outside */
  {const b=[],X=cx+w/2;dcPut(b,G.box,'#d9d2c4',X,.3,0,.6,.6,d);dcPut(b,G.box,'#d9d2c4',X,9.9,0,.6,2.2,d);dcPut(b,G.box,'#d9d2c4',X,5.0,0,.35,.2,d);
    for(let z=-10;z<=10;z+=2.5)dcPut(b,G.box,'#c9c2b4',X,4.6,z,.5,9,.32);dcMesh(b,null,g);
    muPlane(g,new THREE.MeshBasicMaterial({map:muViewTex(),fog:false}),80,40,X+22,6,0,0,-Math.PI/2);}
  /* desk, screens, benches, a sign stand */
  {const b=[];dcPut(b,G.box,'#2a4d8f',cx-10.6,.55,1.2,.9,1.1,6.2);dcPut(b,G.box,'#f2ede2',cx-10.65,1.13,1.2,1.25,.06,6.4);[-.6,2.8].forEach(z=>{dcPut(b,G.box,'#222',cx-10.95,1.4,z,.06,.42,.62);dcPut(b,G.box,'#5f84b4',cx-10.91,1.4,z,.02,.36,.56);dcPut(b,G.box,'#444',cx-11.0,1.2,z,.08,.12,.2);});
    [[cx+4.5,4.2],[cx-4.5,4.6]].forEach(q=>{dcPut(b,G.cyl,'#b08a5a',q[0],.23,q[1],1.3,.46,1.3);dcPut(b,G.cyl,'#7a5a3a',q[0],.47,q[1],1.32,.03,1.32);});
    dcMesh(b,null,g);}
  /* the planets hanging from the ceiling */
  {const b=[],P=[[0,0,0,1.1,'#ffc21a'],[2.4,-.3,0,.28,'#c9a27a'],[3.6,.2,1,.38,'#e8a868'],[5.0,-.2,-.6,.42,'#3f7fd8'],[6.4,.3,.5,.33,'#d0563a'],[8.2,-.5,-.4,.8,'#d8b48a']];
    P.forEach(q=>{const a=q[0]*.9;dcPut(b,G.sph,q[4],Math.cos(a)*q[0],q[1],Math.sin(a)*q[0],q[3],q[3],q[3]);dcPut(b,G.cyl,'#555',Math.cos(a)*q[0],(11-7.4-q[1])/2+q[1]+q[3]*.5,Math.sin(a)*q[0],.01,11-7.4-q[1]-q[3],.01);});
    dcPut(b,G.tor,'#e8d4a8',Math.cos(7.4)*8.2,-.5,Math.sin(7.4)*8.2,1.25,1.25,1.4,1.3,0,.2);
    W.planets=dcMesh(b,null,g);W.planets.position.set(cx+1,7.4,-.5);
    /* the sun glows a little */}
  /* the doorway signs (little boxes just off the wall) */
  MUEX.forEach((e,i)=>{const t=muSignTex(e[2],['#7a5a3a','#2a2f6f','#1c2440','#b07a2a','#3a8a9a','#3a7a32','#2f6fe0','#5a3a9a'][i],'#fff');const s=new THREE.Mesh(new THREE.BoxGeometry(2.3,.58,.06),[muStd({color:C('#333')}),muStd({color:C('#333')}),muStd({color:C('#333')}),muStd({color:C('#333')}),muStd({map:t,roughness:.6}),muStd({color:C('#333')})]);s.position.set(MUDX(i),3.15,-9.9);g.add(s);});
  W.lobbyR=R;}

/* ---------------- the dinosaur hall ---------------- */
function muDinoBack(w,h){return muWallTex(w,h,'#2f5a5a',(c,cw,ch,pp,ph)=>{const g=c.createLinearGradient(0,0,0,ch);g.addColorStop(0,'#24494d');g.addColorStop(.6,'#3d6b5c');g.addColorStop(1,'#56704c');c.fillStyle=g;c.fillRect(0,0,cw,ch);
    /* a volcano and ferns */c.fillStyle='#4a3e3a';c.beginPath();c.moveTo(cw*.62,ch*.78);c.lineTo(cw*.74,ch*.38);c.lineTo(cw*.78,ch*.38);c.lineTo(cw*.92,ch*.78);c.fill();c.fillStyle='rgba(255,140,60,.6)';c.beginPath();c.arc(cw*.76,ch*.36,18,0,7);c.fill();
    const r=muRng(8);for(let i=0;i<26;i++){const x=r()*cw,y=ch*(.72+r()*.2),s=30+r()*60;c.strokeStyle=['#2c5a3a','#3a6e40','#24502f'][(r()*3)|0];c.lineWidth=5;for(let k=-3;k<=3;k++){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+k*s*.25,y-s*.8,x+k*s*.5,y-s*.5);c.stroke();}}
    /* a fossil skeleton, painted big on the left */
    c.strokeStyle='#efe4c8';c.fillStyle='#efe4c8';c.lineWidth=7;c.lineCap='round';const X=cw*.08,Y=ch*.52,S=pp*.9;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+3*S,Y-1.4*S,X+6*S,Y-.6*S);c.quadraticCurveTo(X+7.5*S,Y-.2*S,X+8.6*S,Y-1.2*S);c.stroke();
    for(let i=0;i<12;i++){const t=i/11,x=X+t*6*S,y=Y-Math.sin(t*3)*1.2*S;c.beginPath();c.moveTo(x,y);c.lineTo(x+.15*S,y+(t>.3&&t<.8?1.0:.35)*S);c.stroke();}
    c.beginPath();c.ellipse(X+9.2*S,Y-1.25*S,.75*S,.35*S,-.2,0,7);c.stroke();c.beginPath();c.moveTo(X+5*S,Y-.4*S);c.lineTo(X+5.2*S,Y+1.4*S);c.lineTo(X+5.8*S,Y+2.6*S);c.moveTo(X+4.2*S,Y-.2*S);c.lineTo(X+4.0*S,Y+1.4*S);c.lineTo(X+4.5*S,Y+2.6*S);c.stroke();
    c.fillStyle='#f2e9d4';c.font='800 '+(.42*ph|0)+'px "Baloo 2",Arial,sans-serif';c.textAlign='left';c.fillText('Long, long ago...',X,ch*.22);},'#2a2622');}
function muDinoGeo(){/* a big tyrannosaurus model: body level, head forward, tail straight back; front is +z */const G=DCG,sk='#6e7b46',dk='#4c5830',bl='#b8ae78',P={};
  const b=[];dcPut(b,G.sph,sk,0,2.85,.15,.85,.95,1.95,-.14,0,0);dcPut(b,G.sph,bl,0,2.45,.5,.66,.6,1.45,-.2,0,0);
  for(let i=0;i<5;i++)dcPut(b,G.sph,dk,0,3.62-i*.05,-.9+i*.55,.42,.2,.32,-.1,0,0);
  dcPut(b,G.sph,sk,0,3.35,1.85,.55,.62,.85,-.75,0,0);dcPut(b,G.sph,bl,0,3.1,2.0,.4,.45,.6,-.75,0,0);
  [-1,1].forEach(s=>{dcPut(b,G.sph,sk,s*.6,2.35,-.25,.42,.9,.7,.2,0,0);dcPut(b,dcTp(.26,.18),sk,s*.64,1.15,-.05,1,1.2,1,.45,0,0);dcPut(b,dcTp(.17,.14),sk,s*.65,.38,.0,1,.62,1,-.5,0,0);
    dcPut(b,G.sph,sk,s*.65,.13,.15,.24,.14,.36);
    /* little arms with two claws */dcPut(b,G.cyl,sk,s*.5,2.9,2.05,.08,.42,.08,.9,0,0);dcPut(b,G.cyl,sk,s*.5,2.68,2.3,.065,.3,.065,-.4,0,0);dcPut(b,G.cone,'#e9e0c8',s*.46,2.52,2.42,.03,.1,.03,2.6,0,0);dcPut(b,G.cone,'#e9e0c8',s*.54,2.52,2.42,.03,.1,.03,2.6,0,0);});
  /* the right foot's toes are baked; the left foot's (nearest the child) are separate so they can glow */
  [-1,0,1].forEach(k=>{dcPut(b,G.sph,sk,-.65+k*.2,.12,.45+(k?0:.12),.11,.1,.32,0,k*.35,0);dcPut(b,G.cone,'#2a2620',-.65+k*.29,.1,.8+(k?0:.12),.05,.16,.05,1.57,0,0);});
  P.body=dcBake(b);
  const t=[];for(let i=0;i<8;i++){const k=i/7;dcPut(t,G.sph,i%2?sk:dk,0,2.95-k*1.1,-1.3-k*5.2,.72*(1-k*.82),.78*(1-k*.8),.95,-.12,0,0);}P.tail=dcBake(t);
  const h=[];dcPut(h,G.sph,sk,0,.12,.35,.44,.5,.62);dcPut(h,G.sph,sk,0,.0,.95,.34,.3,.62);dcPut(h,G.sph,dk,0,.28,.55,.3,.18,.62);dcPut(h,G.sph,'#b8aa6a',0,-.2,.85,.3,.08,.62);
  [-1,1].forEach(s=>{dcPut(h,G.sph,'#f2c94a',s*.33,.28,.6,.08,.09,.08);dcPut(h,G.sph,'#151515',s*.37,.29,.62,.035,.065,.05);dcPut(h,G.sph,dk,s*.27,.42,.58,.14,.06,.2,0,0,s*.3);dcPut(h,G.sph,'#2a2a22',s*.12,.12,1.5,.04,.03,.03);
    for(let i=0;i<8;i++)dcPut(h,G.cone,'#f6f1e2',s*(.29-i*.018),-.25,.5+i*.12,.035,.13,.035,Math.PI,0,0);});
  P.head=dcBake(h);
  const j=[];dcPut(j,G.sph,sk,0,-.1,.58,.3,.13,.72);dcPut(j,G.sph,'#c97a72',0,.0,.55,.22,.04,.55);[-1,1].forEach(s=>{for(let i=0;i<7;i++)dcPut(j,G.cone,'#f6f1e2',s*(.24-i*.017),.06,.2+i*.12,.03,.11,.03);});P.jaw=dcBake(j);
  return P;}
function muBuildDino(W){const g=W.areas.dino=new THREE.Group();W.scene.add(g);const G=DCG,cx=MURC.dino,w=22,d=18,h=10;
  muRoom(g,cx,0,w,d,h,{floor:rep(muCarpetTex('#3b3a40','#2f2e34'),12,10),back:muDinoBack(w,h),left:muWallTex(d,h,'#3a5d58'),right:muWallTex(d,h,'#3a5d58'),front:muWallTex(w,h,'#3a5d58',(c,cw,ch,pp,ph)=>muDoorPaint(c,cw/2,cw,ch,ph)),ceilC:'#2c3438'});
  muLights(g,cx,0,h,3,2,6,6,1.0,1.0);
  /* platform, rocks, ferns, rail with a rope, a sign */
  {const b=[];dcPut(b,G.box,'#5b5446',cx,.17,-3.5,12,.34,7);const r=muRng(12);for(let i=0;i<16;i++){const x=cx-5.5+r()*11,z=-6.6+r()*6,s=.2+r()*.5;if(Math.abs(x-cx)<1.6&&z>-5)continue;dcPut(b,G.sph,['#7a7064','#6a6258','#8a8070'][(r()*3)|0],x,.34+s*.3,z,s*1.3,s*.8,s);}
    for(let i=0;i<9;i++){const x=cx-5.5+r()*11,z=-6.8+r()*2.2;for(let k=0;k<7;k++)dcPut(b,G.cone,['#2f6a3a','#3f7f45'][k%2],x,.7,z,.12,1.2,.12,.6*Math.cos(k*.9),k*.9,.6*Math.sin(k*.9));}
    for(let x=cx-6;x<=cx+6;x+=2)dcPut(b,G.cyl,'#c9a45a',x,.45,0,.05,.9,.05);dcPut(b,G.cyl,'#8a2a3a',cx,.82,0,.03,12,.03,0,0,Math.PI/2);
    dcPut(b,G.box,'#2a2a2a',cx+5,.5,.9,.08,1,.08);dcMesh(b,null,g);
    const sign=new THREE.Mesh(new THREE.BoxGeometry(1.1,.7,.05),[muStd({color:C('#222')}),muStd({color:C('#222')}),muStd({color:C('#222')}),muStd({color:C('#222')}),muStd({map:cvs(256,160,(c,w2,h2)=>{c.fillStyle='#f4ecd8';c.fillRect(0,0,w2,h2);c.fillStyle='#4e5a32';c.beginPath();c.ellipse(150,90,60,22,0,0,7);c.fill();c.fillRect(190,40,40,40);c.fillRect(120,100,12,40);c.fillRect(160,100,12,40);c.fillStyle='#2f6fe0';c.beginPath();c.arc(50,104,8,0,7);c.fill();c.fillRect(44,112,12,26);c.fillStyle='#333';c.font='800 22px Arial';c.fillText('BIG!',20,40);})}),muStd({color:C('#222')})]);
    sign.position.set(cx+5,1.12,.9);sign.rotation.x=-.5;g.add(sign);}
  /* the dinosaur (a life size model) */
  const P=muDinoGeo(),D=W.dino={g:new THREE.Group()};D.g.position.set(cx-.4,.34,-3.3);D.g.rotation.y=-.85;g.add(D.g);
  D.g.add(new THREE.Mesh(P.body,DCG.lit));
  D.tail=new THREE.Mesh(P.tail,DCG.lit);D.g.add(D.tail);D.neck=new THREE.Group();D.neck.position.set(0,3.72,2.3);D.g.add(D.neck);D.head=new THREE.Mesh(P.head,DCG.lit);D.neck.add(D.head);
  D.jaw=new THREE.Mesh(P.jaw,DCG.lit);D.jaw.position.set(0,-.2,.25);D.neck.add(D.jaw);
  D.toes=[];D.toeM=[];D.toeP=[];[1,0,-1].forEach((k,i)=>{const m=muStd({vertexColors:true,emissive:new THREE.Color(0xffd23f),emissiveIntensity:0});const b=[];dcPut(b,G.sph,'#6e7b46',.65+k*.24,.12,.47+(k?0:.12),.1,.1,.34,0,-k*.45,0);dcPut(b,G.cone,'#1e1a16',.65+k*.38,.1,.84+(k?0:.14),.065,.22,.065,1.57,-k*.45,0);
    const t=dcMesh(b,m,D.g);D.toes.push(t);D.toeM.push(m);const p=new THREE.Vector3(.65+k*.36,.16,.78+(k?0:.13));D.g.updateMatrixWorld(true);D.toeP.push(D.g.localToWorld(p));});
  D.g.updateMatrixWorld(true);D.headP=D.neck.localToWorld(new THREE.Vector3(0,.1,.9));D.footP=D.g.localToWorld(new THREE.Vector3(.65,.25,.45));
  D.roarT=-9;D.toeT=[-9,-9,-9];}

/* ---------------- the lightning theater ---------------- */
function muBuildBolt(W){const g=W.areas.bolt=new THREE.Group();W.scene.add(g);const G=DCG,cx=MURC.bolt,w=22,d=24,h=13;
  const panel=(base)=>muWallTex(w,h,base,(c,cw,ch,pp,ph)=>{c.fillStyle='rgba(255,255,255,.04)';for(let x=0;x<cw;x+=pp*1.2)c.fillRect(x,0,pp*1.1,ch);});
  muRoom(g,cx,0,w,d,h,{floor:rep(muCarpetTex('#2b2f3d','#232633'),10,10),back:panel('#1c2130'),left:panel('#232838'),front:panel('#232838'),right:muWallTex(d,h,'#232838',(c,cw,ch,pp,ph)=>{c.fillStyle='rgba(255,255,255,.04)';for(let x=0;x<cw;x+=pp*1.2)c.fillRect(x,0,pp*1.1,ch);muDoorPaint(c,cw*.4375,cw,ch,ph,'#40485a');}),ceilC:'#14171f'});
  const b=[];/* stage */dcPut(b,G.box,'#3a3f4c',cx,.3,-8,w,.6,8);dcPut(b,G.box,'#c9a45a',cx,.61,-4.02,w,.02,.06);
  /* the two towers: striped columns with big metal balls on top */
  W.boltA=new THREE.Vector3(cx-3.5,7.8,-7.5);W.boltB=new THREE.Vector3(cx+3.5,7.8,-7.5);
  [W.boltA,W.boltB].forEach(p=>{dcPut(b,G.box,'#2a2e36',p.x,.9,p.z,2.2,.6,2.2);for(let i=0;i<10;i++)dcPut(b,G.cyl,i%2?'#e9e9ea':'#30343c',p.x,1.2+i*.55+.275,p.z,.6,.55,.6);});
  /* the scientist's desk with a big switch, and the audience rows */
  dcPut(b,G.box,'#5a6170',cx-7.6,1.1,-5.4,1.6,1.0,.8);dcPut(b,G.box,'#e8463a',cx-7.6,1.65,-5.2,.25,.1,.2);dcPut(b,G.box,'#2f6fe0',cx-7.2,1.65,-5.2,.2,.1,.2);
  for(let r=1;r<5;r++)dcPut(b,G.box,'#2c3140',cx,r*.175,.5+r*1.4+.7,w,r*.35,1.4);
  /* a safety rail in front of the stage */for(let x=cx-9;x<=cx+9;x+=1.5)dcPut(b,G.cyl,'#8a8f98',x,.5,-3.2,.04,1,.04);dcPut(b,G.cyl,'#8a8f98',cx,1.0,-3.2,.04,18,.04,0,0,Math.PI/2);
  /* spotlights on the ceiling */for(let x=cx-8;x<=cx+8;x+=4)dcPut(b,G.cyl,'#111',x,h-.4,-1,.25,.5,.25);
  dcMesh(b,null,g);
  const sm=muStd({color:C('#d6dbe2'),metalness:.55,roughness:.22});W.boltS=[W.boltA,W.boltB].map(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1.45,32,20),sm);m.position.copy(p);g.add(m);return m;});
  W.boltSM=sm;
  /* seats */W.seatGeo=W.seatGeo||muSeatGeo();const n=[];for(let r=0;r<4;r++)for(let i=0;i<18;i++)n.push([cx-6.5+i*.75,r*.35,1.2+r*1.4]);muSeats(g,n,Math.PI);
  /* the lightning: a few jagged ribbons made once, shown in turn */
  W.bolts=[];const r=muRng(99);for(let v=0;v<4;v++){const pts=[];const A=W.boltA,B=W.boltB,n2=16;for(let i=0;i<=n2;i++){const t=i/n2,x=muL(A.x+1.35,B.x-1.35,t);pts.push([x,A.y+(i&&i<n2?(r()-.5)*1.3*Math.sin(t*Math.PI)+(r()-.5)*.25:0)]);}
    const br=[];const k0=3+((r()*8)|0);let bx=pts[k0][0],by=pts[k0][1];br.push([bx,by]);for(let i=0;i<5;i++){bx+=.25+r()*.3;by+=(r()<.5?-1:1)*(.2+r()*.35);br.push([bx,by]);}
    const mk=(wid,col,op)=>{const pos=[];const add=(P2,wd)=>{for(let i=0;i<P2.length-1;i++){const a=P2[i],c2=P2[i+1];pos.push(a[0],a[1]-wd,A.z+.02,c2[0],c2[1]-wd,A.z+.02,c2[0],c2[1]+wd,A.z+.02,a[0],a[1]-wd,A.z+.02,c2[0],c2[1]+wd,A.z+.02,a[0],a[1]+wd,A.z+.02);}};add(pts,wid);add(br,wid*.6);
      const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));const m=new THREE.Mesh(gg,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.renderOrder=20;m.frustumCulled=false;m.visible=false;g.add(m);return m;};
    W.bolts.push([mk(.05,0xffffff,1),mk(.28,0x7fb0ff,.45)]);}
  W.boltGlow=[W.boltA,W.boltB].map(p=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:W.dotT,color:0x9cc4ff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.position.copy(p);s.scale.set(5,5,1);s.renderOrder=21;s.frustumCulled=false;g.add(s);return s;});
  W.boltT=-9;W.boltN=0;}
/* a theater / dome seat (cushion, tipped back, arms); the person sitting is at the origin facing +z */
function muSeatGeo(){const G=DCG,b=[];dcPut(b,G.box,'#8a2a3a',0,.4,.12,.5,.1,.44);dcPut(b,G.box,'#8a2a3a',0,.78,-.16,.5,.66,.09,-.2,0,0);[-1,1].forEach(s=>{dcPut(b,G.box,'#2a2a2e',s*.27,.33,0,.04,.66,.5);dcPut(b,G.box,'#2a2a2e',s*.27,.62,.05,.07,.04,.42);});return dcBake(b);}
function muSeats(g,list,yaw){const m=new THREE.InstancedMesh(MU.W.seatGeo,DCG.lit,list.length);muQ.setFromAxisAngle(muV.set(0,1,0),yaw);list.forEach((p,i)=>{muM.compose(muV2.set(p[0],p[1],p[2]),muQ,muSc.set(1,1,1));m.setMatrixAt(i,muM);});m.instanceMatrix.needsUpdate=true;m.frustumCulled=false;g.add(m);return m;}

/* ---------------- the star dome ---------------- */
function muBuildStars(W){const g=W.areas.stars=new THREE.Group();W.scene.add(g);const G=DCG,cx=MURC.stars,R=10;
  W.domeM=new THREE.MeshBasicMaterial({color:C('#c9d0de'),side:THREE.BackSide,fog:false});const dm=new THREE.Mesh(new THREE.SphereGeometry(R,48,20,0,6.2832,0,Math.PI/2),W.domeM);dm.position.set(cx,0,0);g.add(dm);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(R,48),muStd({map:rep(muCarpetTex('#2a2f5a','#23284e'),8,8)}));fl.rotation.x=-Math.PI/2;fl.position.set(cx,0,0);g.add(fl);W.domeFloor=fl.material;
  const b=[];/* the star projector in the middle */dcPut(b,G.cyl,'#2a2d36',cx,.6,-2.4,.35,1.2,.35);dcPut(b,G.sph,'#3a3e4a',cx,1.45,-2.4,.55,.55,.55);dcPut(b,G.sph,'#1d2028',cx,1.45,-1.95,.2,.2,.08);dcPut(b,G.sph,'#1d2028',cx,1.45,-2.85,.2,.2,.08);
  /* a ring wall at the bottom of the dome and a door on the right */for(let i=0;i<48;i++){const a=i/48*6.2832;dcPut(b,G.box,'#3a3f5a',cx+Math.cos(a)*(R-.12),.5,Math.sin(a)*(R-.12),.2,1,1.35,0,-a,0);}
  dcPut(b,G.box,'#2a2f3a',cx+R-.25,1.2,1.0,.1,2.4,1.6);dcPut(b,G.box,'#55e07a',cx+R-.32,2.55,1.0,.04,.18,.5);dcMesh(b,null,g);
  W.seatGeo=W.seatGeo||muSeatGeo();const n=[];for(let r=0;r<3;r++)for(let i=0;i<15;i++){const x=cx-5.6+i*.8,z=1.4+r*1.5;if(Math.hypot(x-cx,z)>R-1.3)continue;n.push([x,0,z]);}muSeats(g,n,Math.PI);
  /* the stars on the inside of the dome */
  {const r=muRng(55),pos=[];for(let i=0;i<700;i++){const u=r()*6.2832,v=Math.acos(1-r()*.95),rr=R-.15;pos.push(cx+Math.sin(v)*Math.cos(u)*rr,Math.cos(v)*rr,Math.sin(v)*Math.sin(u)*rr);}
    const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));W.starM=new THREE.PointsMaterial({map:W.dotT,size:.26,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
    const p=new THREE.Points(gg,W.starM);p.renderOrder=10;p.frustumCulled=false;g.add(p);}
  const dir=(az,el)=>new THREE.Vector3(cx+Math.cos(el)*Math.sin(az)*(R-.3),Math.sin(el)*(R-.3),-Math.cos(el)*Math.cos(az)*(R-.3));
  const flat=(tex,s,p,col)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(s,s),new THREE.MeshBasicMaterial({map:tex,color:col||0xffffff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.position.copy(p);m.lookAt(cx,1.2,1.5);m.renderOrder=12;m.frustumCulled=false;g.add(m);return m;};
  const st=muStarTex();W.moon=flat(muMoonTex(),2.4,dir(-.55,.62));W.moon.material.blending=THREE.NormalBlending;W.moonP=W.moon.position;
  W.bigStars=[[.05,.85],[.45,.55],[.75,.8],[-.25,.4],[.2,.35]].map(q=>flat(st,1.3,dir(q[0],q[1]),0xfff4c8));W.bigStarP=W.bigStars.map(m=>m.position);
  /* the big dipper: seven stars and the lines between them */
  const dp=[[.9,.38],[1.05,.42],[1.18,.4],[1.3,.43],[1.38,.33],[1.58,.36],[1.56,.47]].map(q=>dir(q[0]-.25,q[1]+.12));W.dip=dp.map(p=>flat(st,.9,p,0xdfe8ff));W.dipP=dp[3];
  {const pos=[];const L=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]];L.forEach(q=>{pos.push(dp[q[0]].x,dp[q[0]].y,dp[q[0]].z,dp[q[1]].x,dp[q[1]].y,dp[q[1]].z);});const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    W.dipL=new THREE.LineSegments(gg,new THREE.LineBasicMaterial({color:0x9cc4ff,transparent:true,opacity:0,depthWrite:false,fog:false}));W.dipL.renderOrder=11;W.dipL.frustumCulled=false;g.add(W.dipL);}
  /* the rocket (drawn bright, it is a picture on the dome) */
  {const r=[];dcPut(r,G.cyl,'#f4f4f4',0,0,0,.18,.9,.18);dcPut(r,G.cone,'#e8463a',0,.6,0,.18,.32,.18);dcPut(r,G.sph,'#2f6fe0',0,.15,.17,.07,.07,.03);[0,1,2].forEach(i=>dcPut(r,G.box,'#e8463a',Math.cos(i*2.09)*.2,-.4,Math.sin(i*2.09)*.2,.04,.25,.16,0,-i*2.09,0));
    W.rocket=new THREE.Group();const rm=dcMesh(r,DCG.glow,W.rocket);rm.renderOrder=13;W.rocket.visible=false;g.add(W.rocket);
    const fl2=new THREE.Sprite(new THREE.SpriteMaterial({map:muFlameTex(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));fl2.position.y=-.75;fl2.scale.set(.45,.9,1);fl2.renderOrder=14;W.rocket.add(fl2);W.rocket.traverse(o=>o.frustumCulled=false);}
  W.domeDark=0;W.domeWant=0;W.rocketT=-9;W.moonT=-9;W.dipT=-9;W.starOn=[-9,-9,-9,-9,-9];W.domeDir=dir;}

/* ---------------- the baby chicks ---------------- */
function muChickGeo(wet){const G=DCG,b=[],y=wet?'#e8d27a':'#ffd84a';dcPut(b,G.sph,y,0,.055,0,.06,.055,.075);dcPut(b,G.sph,y,0,.115,.05,.042,.042,.042);dcPut(b,G.cone,'#ff9a1f',0,.112,.095,.012,.025,.012,1.57,0,0);
  [-1,1].forEach(s=>{dcPut(b,G.sph,'#151515',s*.024,.125,.083,.008,.008,.006);dcPut(b,G.sph,y,s*.055,.06,-.005,.015,.035,.05,0,0,s*.4);dcPut(b,G.cyl,'#ff9a1f',s*.022,.008,.01,.005,.02,.005);});return dcBake(b);}
function muBuildChicks(W){const g=W.areas.chicks=new THREE.Group();W.scene.add(g);const G=DCG,cx=MURC.chicks,w=16,d=14,h=7;
  const back=muWallTex(w,h,'#f3e2c0',(c,cw,ch,pp,ph)=>{const g2=c.createLinearGradient(0,0,0,ch*.7);g2.addColorStop(0,'#9cc8ec');g2.addColorStop(1,'#e6f2fa');c.fillStyle=g2;c.fillRect(0,0,cw,ch*.7);
    c.fillStyle='#7fb26a';c.beginPath();c.moveTo(0,ch*.6);c.quadraticCurveTo(cw*.3,ch*.42,cw*.6,ch*.58);c.quadraticCurveTo(cw*.8,ch*.5,cw,ch*.56);c.lineTo(cw,ch*.7);c.lineTo(0,ch*.7);c.fill();
    c.fillStyle='#b8402e';c.fillRect(cw*.12,ch*.38,cw*.16,ch*.22);c.beginPath();c.moveTo(cw*.1,ch*.39);c.lineTo(cw*.2,ch*.28);c.lineTo(cw*.3,ch*.39);c.fill();c.fillStyle='#fff';c.fillRect(cw*.18,ch*.47,cw*.04,ch*.13);
    c.fillStyle='#f6e9cf';c.fillRect(0,ch*.7,cw,ch*.3);c.fillStyle='rgba(120,80,40,.25)';for(let x=0;x<cw;x+=pp*.3)c.fillRect(x,ch*.7,2,ch*.3);c.fillStyle='#8a5a3a';c.fillRect(0,ch*.7-6,cw,12);},'#7a5232');
  muRoom(g,cx,0,w,d,h,{floor:rep(muWoodTex('#b98a55','#a97b4a'),6,5),back,left:muWallTex(d,h,'#f3e2c0'),right:muWallTex(d,h,'#f3e2c0'),front:muWallTex(w,h,'#f3e2c0',(c,cw,ch,pp,ph)=>muDoorPaint(c,cw/2,cw,ch,ph,'#6a5032')),ceilC:'#f6eedd'});
  muLights(g,cx,0,h,2,2,6,5,1.2,1.2);
  const b=[],ix=cx-1.5,iz=-3.5;/* incubator table */dcPut(b,G.box,'#8a5a3a',ix,.45,iz,2.4,.9,1.0);dcPut(b,G.box,'#c9a070',ix,.92,iz,2.5,.05,1.1);
  dcPut(b,G.box,'#e8d08a',ix,.97,iz,2.2,.06,.8);/* frame of the glass box */[[-1.1,-.4],[1.1,-.4],[-1.1,.4],[1.1,.4]].forEach(q=>dcPut(b,G.box,'#e8e8e8',ix+q[0],1.3,iz+q[1],.04,.66,.04));dcPut(b,G.box,'#e8e8e8',ix,1.62,iz,2.24,.04,.84);
  /* the warm lamp */dcPut(b,G.cyl,'#555',ix,2.6,iz,.015,1.6,.015);dcPut(b,G.cone,'#c43a2a',ix,1.95,iz,.3,.3,.3,Math.PI,0,0);
  /* the pen for the hatched chicks: a little round fence with wood shavings */const px=cx+2.6,pz=-3.4;W.penC=[px,pz];
  for(let i=0;i<28;i++){const a=i/28*6.2832;dcPut(b,G.box,'#c9a070',px+Math.cos(a)*1.3,.25,pz+Math.sin(a)*1.3,.06,.5,.3,0,-a,0);}dcPut(b,G.cyl,'#e8d29a',px,.03,pz,1.25,.06,1.25);
  dcPut(b,G.cyl,'#5a8acb',px+.6,.07,pz-.5,.16,.08,.16);dcPut(b,G.cyl,'#c9a070',px-.5,.06,pz+.4,.2,.06,.2);
  /* a sign with an egg and a chick, on a stand */dcPut(b,G.box,'#2a2a2a',cx-4.6,.55,-1.6,.06,1.1,.06);dcMesh(b,null,g);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.1,12,8),new THREE.MeshBasicMaterial({color:0xffb070,fog:false}));lamp.position.set(ix,1.86,iz);g.add(lamp);
  const gl=new THREE.Mesh(new THREE.BoxGeometry(2.18,.62,.8),muStd({color:C('#dff2ff'),roughness:.05,metalness:.1,transparent:true,opacity:.16,depthWrite:false}));gl.position.set(ix,1.3,iz);gl.renderOrder=6;g.add(gl);
  /* three eggs: each a bottom shell, a top shell that pops off, and a wet chick inside */
  const eg=(t0,t1)=>{const gg=new THREE.SphereGeometry(.06,16,10,0,6.2832,t0,t1);gg.scale(1,1.3,1);return gg;},em=muStd({color:C('#f1e3c6'),roughness:.6,side:THREE.DoubleSide});
  const cg=muChickGeo(1);W.eggs=[];[-.5,0,.5].forEach((dx,i)=>{const E={g:new THREE.Group(),t:-9,w:-9};E.g.position.set(ix+dx,1.0,iz+.05);g.add(E.g);E.bot=new THREE.Mesh(eg(1.15,Math.PI-1.15),em);E.bot.position.y=.078;E.g.add(E.bot);
    E.top=new THREE.Mesh(eg(0,1.15),em);E.top.position.y=.078;E.g.add(E.top);E.chick=new THREE.Mesh(cg,DCG.lit);E.chick.visible=false;E.chick.scale.setScalar(.8);E.g.add(E.chick);W.eggs.push(E);E.p=new THREE.Vector3(ix+dx,1.08,iz+.05);});
  /* six fluffy chicks in the pen */const fg=muChickGeo(0),r=muRng(6);W.chicks=[];for(let i=0;i<6;i++){const m=new THREE.Mesh(fg,DCG.lit);const a=i/6*6.28;m.position.set(px+Math.cos(a)*.6,.06,pz+Math.sin(a)*.6);m.scale.setScalar(1.6);g.add(m);W.chicks.push({m,tx:m.position.x,tz:m.position.z,nt:r()*2,hop:0,peck:0});}
  W.chickPeep=-9;}

/* ---------------- the ball machine ---------------- */
function muBallPath(cx,z0){/* a closed loop: a lift, a steep ramp, a long flat ramp, a spiral, a steep run to the bell, a slow run home */
  const P=[];const add=(x,y,z)=>P.push([cx+x,y,z0+(z||0)]);
  for(let i=0;i<=24;i++)add(-4.2,.9+i/24*4.9);add(-4.1,5.95);add(-3.85,6.0);
  for(let i=1;i<=20;i++)add(-3.85+i/20*2.9,6.0-i/20*1.55);add(-.78,4.42);
  for(let i=1;i<=30;i++)add(-.7+i/30*4.6,4.4-i/30*.4);add(3.98,3.95);
  for(let i=1;i<=60;i++){const a=i/60*2*6.2832;add(3.2+Math.cos(a)*.75,3.9-i/60*1.9,Math.sin(a)*.75);}
  for(let i=1;i<=24;i++)add(3.95-i/24*4.5,1.95-i/24*.95);
  for(let i=1;i<=24;i++)add(-.55-i/24*3.65,.98-i/24*.08);
  return P;}
function muBuildBalls(W){const g=W.areas.balls=new THREE.Group();W.scene.add(g);const G=DCG,cx=MURC.balls,w=18,d=16,h=10,z0=-4;
  const wl=muWallTex(w,h,'#e6dfcf',(c,cw,ch,pp,ph)=>{const r=muRng(4);for(let i=0;i<14;i++){c.fillStyle=['rgba(232,70,58,.18)','rgba(47,111,224,.16)','rgba(255,210,63,.25)','rgba(39,163,90,.16)'][i%4];const x=r()*cw,y=r()*ch*.7,s=30+r()*80;if(i%2){c.beginPath();c.arc(x,y,s,0,7);c.fill();}else c.fillRect(x,y,s*1.4,s);}});
  muRoom(g,cx,0,w,d,h,{floor:rep(muTerrazzo(),4,3),back:wl,left:muWallTex(d,h,'#e6dfcf'),right:muWallTex(d,h,'#e6dfcf'),front:muWallTex(w,h,'#e6dfcf',(c,cw,ch,pp,ph)=>muDoorPaint(c,cw/2,cw,ch,ph,'#3a5560')),ceilC:'#fbf8f0'});
  muLights(g,cx,0,h,3,2,5,6,1.2,1.2);
  const P=muBallPath(cx,z0);W.bpath=P;
  /* timing: the lift is steady, ramps go faster the steeper they are */
  const N=P.length,X=new Float32Array(N),Y=new Float32Array(N),Z=new Float32Array(N),T=new Float32Array(N+1);let t=0;
  for(let i=0;i<N;i++){X[i]=P[i][0];Y[i]=P[i][1];Z[i]=P[i][2];T[i]=t;const j=(i+1)%N,dx=P[j][0]-P[i][0],dy=P[j][1]-P[i][1],dz=P[j][2]-P[i][2],ds=Math.hypot(dx,dy,dz);const lift=i<25;if(ds<1e-6)continue;const v=lift?.85:.42+3.6*Math.max(0,-dy/ds);t+=ds/v;}
  T[N]=t;W.bp={X,Y,Z,T,N,L:t};
  /* rails: two tubes under each ball, and posts down to the base */
  const rails=[[],[]],b=[];for(let i=0;i<N;i++){const j=Math.min(N-1,i+1),k=Math.max(0,i-1);let tx=P[j][0]-P[k][0],tz=P[j][2]-P[k][2];const tl=Math.hypot(tx,tz);if(tl<1e-4){tx=1;tz=0;}else{tx/=tl;tz/=tl;}
    const sx=-tz,sz=tx,lift=i<25;for(let s=0;s<2;s++){const o=s?1:-1;rails[s].push(new THREE.Vector3(P[i][0]+(lift?o*.1:sx*o*.085),P[i][1]-(lift?0:.1),P[i][2]+(lift?-.1:sz*o*.085)));}
    if(!lift&&i%7===0&&P[i][1]>.6)dcPut(b,G.cyl,'#5a6672',P[i][0],P[i][1]/2-.08,P[i][2],.035,P[i][1]-.16,.035);}
  const rm=muStd({color:C('#d9a92a'),metalness:.55,roughness:.3});rails.forEach(R=>{const cv=new THREE.CatmullRomCurve3(R,true);const tg=new THREE.TubeGeometry(cv,N*2,.03,6,true);g.add(new THREE.Mesh(tg,rm));});
  /* the lift tower, the spiral pole, the base, a rail around it, the bell */
  dcPut(b,G.box,'#2f6fe0',cx-4.2,3.4,z0-.26,.42,6.8,.16);for(let y=.6;y<6.4;y+=.45)dcPut(b,G.box,'#ffd23f',cx-4.2,y,z0-.17,.32,.05,.04);dcPut(b,G.cyl,'#7a8088',cx+3.2,2.0,z0,.06,4,.06);dcPut(b,G.box,'#3a5560',cx,.2,z0,9.6,.4,1.6);
  for(let x=cx-5;x<=cx+5;x+=1.25)dcPut(b,G.cyl,'#9aa0a8',x,.5,z0+1.6,.035,1,.035);dcPut(b,G.cyl,'#9aa0a8',cx,1.0,z0+1.6,.035,10,.035,0,0,Math.PI/2);
  /* the big red button on its stand */dcPut(b,G.cyl,'#ffd23f',cx-.3,.45,z0+2.4,.28,.9,.28);dcMesh(b,null,g);
  W.btn=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.12,20),muStd({color:C('#e8463a'),emissive:new THREE.Color(0x601010),roughness:.4}));W.btn.position.set(cx-.3,.95,z0+2.4);g.add(W.btn);W.btnP=W.btn.position;
  const bell=[];dcPut(bell,G.cone,'#e8c04a',0,-.12,0,.16,.24,.16);dcPut(bell,G.sph,'#e8c04a',0,0,0,.1,.1,.1);dcPut(bell,G.sph,'#8a6a2a',0,-.26,0,.04,.04,.04);W.bell=new THREE.Group();W.bell.position.set(cx-.4,1.42,z0-.12);dcMesh(bell,muStd({vertexColors:true,metalness:.6,roughness:.3}),W.bell);g.add(W.bell);
  {const pb=[];dcPut(pb,G.box,'#7a8088',cx-.4,1.65,z0-.12,.03,.5,.03);dcMesh(pb,null,g);}W.bellP=W.bell.position;W.bellI=N-25;
  /* the balls: one instanced mesh, many colours */
  W.nb=14;W.balls=new THREE.InstancedMesh(new THREE.SphereGeometry(.11,16,12),muStd({roughness:.25,metalness:.1}),W.nb);W.balls.frustumCulled=false;
  ['#e8463a','#ffd23f','#2f6fe0','#27b34a','#ff8a1f','#8a4fd6','#ff5fa8'].forEach((c,i)=>{muCol.set(c).convertSRGBToLinear();W.balls.setColorAt(i,muCol);W.balls.setColorAt(i+7,muCol);});g.add(W.balls);
  W.mt=0;W.mrun=false;W.bellT=-9;W.bellLast=-1;W.btnT=-9;}

/* ---------------- the butterfly garden ---------------- */
function muBuildBfly(W){const g=W.areas.bfly=new THREE.Group();W.scene.add(g);const G=DCG,cx=MURC.bfly,w=20,d=16,h=8;
  const glass=(wm)=>muWallTex(wm,h,'#dfeee6',(c,cw,ch,pp,ph)=>{const g2=c.createLinearGradient(0,0,0,ch);g2.addColorStop(0,'#bfe0f2');g2.addColorStop(.7,'#e4f2ea');g2.addColorStop(1,'#9fc89a');c.fillStyle=g2;c.fillRect(0,0,cw,ch);
    const r=muRng(wm*3|0);for(let i=0;i<60;i++){c.fillStyle=['#5d9a4a','#4a8a3c','#6aaa58'][(r()*3)|0];c.beginPath();c.arc(r()*cw,ch*(.55+r()*.45),20+r()*50,0,7);c.fill();}
    c.fillStyle='#fafaf6';for(let x=0;x<cw;x+=pp*1.6)c.fillRect(x,0,6,ch);for(let y=ch;y>0;y-=ph*1.6)c.fillRect(0,y,cw,5);},'#5a6a4a');
  muRoom(g,cx,0,w,d,h,{floor:rep(muPaveTex(),6,5),back:glass(w),left:glass(d),right:glass(d),front:muWallTex(w,h,'#dfeee6',(c,cw,ch,pp,ph)=>muDoorPaint(c,cw/2,cw,ch,ph,'#3a5a32')),
    ceil:cvs(512,512,(c,w2,h2)=>{c.fillStyle='#e8f4fa';c.fillRect(0,0,w2,h2);c.fillStyle='#ffffff';for(let x=0;x<w2;x+=64)c.fillRect(x,0,5,h2);for(let y=0;y<h2;y+=64)c.fillRect(0,y,w2,5);})});
  /* beds of plants and flowers along the walls, a little pond, palms */
  const b=[],r=muRng(70),bush=(x,z,s)=>{for(let k=0;k<5;k++)dcPut(b,G.sph,['#3f7f45','#4f8f4a','#2f6a3a','#5a9a50'][(r()*4)|0],x+(r()-.5)*s,s*.45+r()*s*.3,z+(r()-.5)*s,s*.6,s*.5,s*.6);
    for(let k=0;k<6;k++)dcPut(b,G.sph,['#ff5fa8','#ffd23f','#ff8a1f','#ffffff','#e8463a','#b06ad6'][(r()*6)|0],x+(r()-.5)*s*1.1,s*.75+r()*s*.3,z+(r()-.5)*s*1.1,.07,.07,.07);};
  for(let x=cx-9;x<=cx+9;x+=1.4){bush(x,-7.2+r()*.4,1.2);}for(let z=-6;z<=6;z+=1.4){bush(cx-9.3,z,1.1);bush(cx+9.3,z,1.1);}
  [[cx-6,2.5],[cx+6.2,1.5],[cx-6.5,-3.5]].forEach(q=>bush(q[0],q[1],1.4));
  [[cx-7.6,-5.6],[cx+7.8,-5.2]].forEach(q=>{for(let i=0;i<8;i++)dcPut(b,G.cyl,'#7a5a3a',q[0],i*.5+.25,q[1],.14-i*.008,.5,.14-i*.008);for(let k=0;k<8;k++){const a=k/8*6.28;dcPut(b,G.sph,'#3f8a45',q[0]+Math.cos(a)*1.0,4.1-.25,q[1]+Math.sin(a)*1.0,1.1,.06,.3,0,-a,-.3);}});
  dcPut(b,G.cyl,'#5a8acb',cx+4.5,.03,-3.2,1.2,.06,.8);dcPut(b,G.tor,'#8a8070',cx+4.5,.05,-3.2,1.2,1.2,1.0,Math.PI/2,0,0);
  /* the life cycle stand: a big model leaf with an egg and a caterpillar, and a twig with a chrysalis */
  const sx=cx-2.3,sz=-2.6;W.lc=[sx,sz];dcPut(b,G.cyl,'#5a4a3a',sx,.5,sz,.05,1.0,.05);dcPut(b,G.sph,'#4f9a45',sx,1.02,sz,.55,.04,.32);dcPut(b,G.box,'#3f7f3a',sx,1.04,sz,1.0,.02,.02);dcPut(b,G.sph,'#f4f0d8',sx-.35,1.07,sz+.08,.035,.03,.035);
  dcPut(b,G.cyl,'#5a4a3a',sx+.9,.7,sz-.1,.04,1.4,.04);dcPut(b,G.cyl,'#5a4a3a',sx+.9+.3,1.38,sz-.1,.025,.6,.025,0,0,Math.PI/2);
  /* a flower close to where the child stands (a butterfly will land on it) */dcPut(b,G.cyl,'#3f7f3a',cx-1.7,.45,-.3,.02,.9,.02);dcPut(b,G.cyl,'#ff5fa8',cx-1.7,.92,-.3,.15,.03,.15);dcPut(b,G.sph,'#ffd23f',cx-1.7,.94,-.3,.06,.03,.06);
  dcMesh(b,null,g);W.flowerP=new THREE.Vector3(cx-1.7,.98,-.3);
  /* the caterpillar (moves its head), and the chrysalis that opens */
  {const c2=[];for(let i=0;i<6;i++)dcPut(c2,G.sph,i%2?'#7ac943':'#f2d33a',-i*.07,.04,0,.045,.045,.045);W.cat=new THREE.Group();W.cat.position.set(sx+.1,1.06,sz+.02);dcMesh(c2,null,W.cat);
    const hb=[];dcPut(hb,G.sph,'#3a3a3a',0,.0,0,.05,.05,.05);dcPut(hb,G.cyl,'#222',.02,.06,.02,.005,.06,.005);dcPut(hb,G.cyl,'#222',.02,.06,-.02,.005,.06,.005);W.catH=dcMesh(hb,null,W.cat);W.catH.position.set(.07,.05,0);g.add(W.cat);
    const lf=[];dcPut(lf,G.sph,'#6fc04a',0,0,0,.12,.012,.07);W.leaf=dcMesh(lf,null,g);W.leaf.position.set(sx+.32,1.08,sz+.02);W.leaf.visible=false;
    {const cb=[];dcPut(cb,G.sph,'#7fb84a',0,0,0,.06,.13,.06);dcPut(cb,G.sph,'#d8c04a',0,.07,0,.035,.02,.035);W.chrys=dcMesh(cb,null,g);}W.chrys.position.set(sx+1.2,1.22,sz-.1);W.chrysP=W.chrys.position;}
  /* butterflies: wings are two instanced meshes (left and right), bodies one more */
  W.nf=16;const wg=new THREE.PlaneGeometry(1,1);wg.rotateX(-Math.PI/2);wg.translate(.5,0,0);const wm=muStd({map:W.wingT,alphaTest:.5,side:THREE.DoubleSide,roughness:.7});
  W.wl=new THREE.InstancedMesh(wg,wm,W.nf+1);W.wr=new THREE.InstancedMesh(wg,wm,W.nf+1);W.fb=new THREE.InstancedMesh(new THREE.CylinderGeometry(.008,.006,.09,6).rotateX(Math.PI/2),muStd({color:C('#2a2420')}),W.nf+1);
  [W.wl,W.wr,W.fb].forEach(m=>{m.frustumCulled=false;g.add(m);});
  const cols=['#ff8a1f','#2f7fe0','#ffd23f','#ff8a1f','#2f7fe0','#ffd23f','#ffffff','#ff5fa8','#ff8a1f','#2f7fe0','#ffd23f','#9be8ff','#ff8a1f','#2f7fe0','#ffd23f','#ffffff','#ff8a1f'];
  W.fl=[];for(let i=0;i<=W.nf;i++){muCol.set(cols[i]).convertSRGBToLinear();W.wl.setColorAt(i,muCol);W.wr.setColorAt(i,muCol);const q=r;W.fl.push({col:cols[i],cx:cx+(q()-.5)*14,cy:1.6+q()*2.0,cz:-4+q()*8,ax:1.5+q()*2.2,ay:.5+q()*.6,az:1.2+q()*1.8,w1:.12+q()*.15,w2:.3+q()*.3,w3:.1+q()*.15,p1:q()*6,p2:q()*6,p3:q()*6,ph:q()*6,s:.17+q()*.06,land:0,lt:-9,tx:0,ty:0,tz:0,x:0,y:0,z:0,yaw:0});}
  /* the last one is the new butterfly from the chrysalis: hidden until it comes out */W.newF=W.fl[W.nf];W.newF.hide=true;W.newF.s=.2;
  W.catT=-9;W.munchT=-9;W.chrysT=-9;W.landC=null;}

/* ---------------- the big window over the river ---------------- */
function muBuildRiver(W){const g=W.areas.river=new THREE.Group();W.scene.add(g);const G=DCG,cx=MURC.river,w=24,d=12,h=8;
  muRoom(g,cx,0,w,d,h,{floor:rep(muCarpetTex('#4a5a6a','#425261'),10,5),back:false,left:muWallTex(d,h,'#e9e2d4'),right:muWallTex(d,h,'#e9e2d4'),front:muWallTex(w,h,'#e9e2d4',(c,cw,ch,pp,ph)=>muDoorPaint(c,cw/2,cw,ch,ph,'#3a5a78')),ceilC:'#f2efe8'});
  muLights(g,cx,0,h,4,1,5,1,1.4,1.4);
  const b=[],Z=-d/2;dcPut(b,G.box,'#d9d2c4',cx,.25,Z,w,.5,.4);dcPut(b,G.box,'#d9d2c4',cx,7.5,Z,w,1,.4);for(let x=cx-w/2;x<=cx+w/2+.01;x+=3)dcPut(b,G.box,'#5a6672',x,4,Z,.16,7,.24);dcPut(b,G.box,'#5a6672',cx,3.6,Z,w,.1,.2);
  /* the outside of the building under the window, and the dam going away */dcPut(b,G.box,'#c9c4ba',cx,-4.5,Z-1,w+40,9,2);
  /* a bench and a pair of viewing binoculars */dcPut(b,G.box,'#7a5a3a',cx-6,.45,-1.6,2.4,.1,.6);[-1,1].forEach(s=>dcPut(b,G.box,'#333',cx-6+s*1.1,.22,-1.6,.08,.44,.5));
  dcPut(b,G.cyl,'#3a4a5a',cx-3.8,.6,-4.9,.06,1.2,.06);dcPut(b,G.box,'#2f6fe0',cx-3.8,1.3,-4.9,.36,.22,.3);[-1,1].forEach(s=>dcPut(b,G.cyl,'#222',cx-3.8+s*.09,1.32,-5.08,.06,.12,.06,Math.PI/2,0,0));
  /* the Green Line bridge out on the left, across the water */for(let z=-24;z>-420;z-=24)dcPut(b,G.box,'#c2bdb3',cx-34,-9,z,1.8,14,2.4);dcPut(b,G.box,'#b9b4aa',cx-34,-1.5,-220,8,1,400);dcPut(b,G.box,'#a9a49a',cx-30.2,-.65,-220,.3,.7,400);dcPut(b,G.box,'#a9a49a',cx-37.8,-.65,-220,.3,.7,400);
  dcMesh(b,null,g);
  muWater(g,cx,-9,-300,1200);W.riverRing=muSkyRing(g,cx,-9,-120,Math.PI);
  /* boats: three sailboats to count, and a motor boat */
  W.rboats=[];[[cx+14,-70,'#e8463a','#fbfbf6'],[cx-10,-110,'#1f3b63','#ffe9b0'],[cx+38,-150,'#ffffff','#fbfbf6']].forEach((q,i)=>{const m=new THREE.Mesh(muBoatGeo(q[2],q[3]),DCG.lit);m.position.set(q[0],-8.85,q[1]);m.scale.setScalar(1.5);m.rotation.y=.6+i;m.userData={x0:q[0],z0:q[1],ph:i*2};g.add(m);W.rboats.push(m);});
  W.rbOn=[-9,-9,-9];W.rboatP=W.rboats.map(m=>m.position);
  W.mboat=new THREE.Mesh(muMotorGeo(),DCG.lit);W.mboat.scale.setScalar(2.0);W.mboat.position.set(cx-70,-8.8,-85);g.add(W.mboat);
  W.wake=new THREE.Mesh(new THREE.PlaneGeometry(6,16),new THREE.MeshBasicMaterial({map:muWakeTex(),transparent:true,depthWrite:false,fog:false}));W.wake.rotation.x=-Math.PI/2;W.wake.renderOrder=4;W.wake.frustumCulled=false;g.add(W.wake);
  W.mbT=-9;W.rtrain=muTrain(g);W.rtrain.position.set(cx-34,-.9,-420);W.rtrain.rotation.y=0;W.rtT=-9;}

/* =====================================================================
   PEOPLE: dcFig figures from dance.js, posed and walked like climb.js does
   ===================================================================== */
function muBuildCast(W){const S=W.scene,cast=new THREE.Group();S.add(cast);W.cast=cast;
  const add=o=>{const F=dcFig(o);cast.add(F.g);dcRest(F.cur);dcCalib(F);dcRest(F.cur);F.mv='idle';F.mb=0;F.mt=-9;F.gy=0;F.fy=0;F.ph=0;F.post=null;F.g.traverse(m=>m.frustumCulled=false);return F;};
  const K=add(DCGIRL);   /* our girl */
  const A=add({L:.92,T:.54,R:.15,A:.6,W:.2,lr:.064,ar:.045,fh:.06,fl:.21,skin:'#e0ac85',top:'#5a6f8f',sleeve:'long',leg:'#2f3a4f',shoe:'#6a4a35',sole:'#2a2018',hair:'#3a2618',beard:'#3a2618'});   /* Dad */
  const B=add(DCMOM);   /* Mom: on the child's other side (dcTwin) */
  const Sf=add({L:.9,T:.52,R:.15,A:.6,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#c68a5f',top:'#2a4d8f',sleeve:'tee',leg:'#2a2a33',shoe:'#333',sole:'#222',hair:'#1a1a1e',hs:'bun',bolt:'#ffd23f'});
  const V=[add({L:.88,T:.5,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#f2cfb3',top:'#c94f3a',sleeve:'long',leg:'#3a3a4a',shoe:'#e9ecef',sole:'#c9ced6',hair:'#c9a24a',hs:'bun'}),
    add({kid:1,L:.5,T:.36,R:.165,A:.36,W:.16,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#f2cfb3',top:'#ffd23f',sleeve:'tee',leg:'#3a5a8a',shoe:'#ff5fa8',sole:'#c9ced6',hair:'#c9a24a',hs:'bun'}),
    add({L:.95,T:.55,R:.15,A:.62,W:.21,lr:.066,ar:.046,fh:.06,fl:.22,skin:'#8a5a3c',top:'#3f8a5a',sleeve:'long',leg:'#2a2a33',shoe:'#5a3a25',sole:'#222',hair:'#1a1a1e'}),
    add({kid:1,L:.48,T:.35,R:.165,A:.35,W:.155,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#8a5a3c',top:'#ff9fd0',sleeve:'long',leg:'#5a3a6a',shoe:'#e9ecef',sole:'#c9ced6',hair:'#1a1a1e',hs:'puff'}),
    add({L:.88,T:.52,R:.15,A:.58,W:.2,lr:.062,ar:.044,fh:.06,fl:.2,skin:'#e0ac85',top:'#8a6ad0',sleeve:'long',leg:'#4a4a52',shoe:'#3a3a3a',sole:'#222',hair:'#d8d8d8'})];
  V.forEach((F,i)=>F.ph=i*1.37);
  /* the blue star stamp on the back of the child's right hand, and the staff's stamper */
  {const sh=new THREE.Shape();for(let k=0;k<10;k++){const a=k/10*6.2832+1.5708,r=k%2?.018:.045;k?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r);}
    const st=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:0x2f6fe0,side:THREE.DoubleSide}));st.position.set(-K.o.ar*1.32,-K.A2-K.o.ar*.5,0);st.rotation.y=-Math.PI/2;K.el[1].add(st);st.visible=false;W.stampStar=st;
    const sb=[];dcPut(sb,DCG.cyl,'#e8463a',0,.05,0,.022,.08,.022);dcPut(sb,DCG.box,'#333',0,0,0,.06,.025,.05);W.stamper=dcMesh(sb,null,Sf.el[0]);W.stamper.position.set(0,-Sf.A2-Sf.o.ar*.5-.035,.02);W.stamper.visible=false;}
  const bt=muBlobTex();[K,A,B,Sf].concat(V).forEach(F=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,fog:false}));
    m.rotation.x=-Math.PI/2;m.renderOrder=2;m.frustumCulled=false;S.add(m);F.blob=m;});
  MU.F={K,A,B,S:Sf,V,all:[K,A,B,Sf].concat(V)};}
const MUPOSE={
  look(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=-.42;o[DCTY]=.04;},
  lookup(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=-.75;o[DCTX]=-.08;},
  lookdn(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=.38;o[DCTX]=.14;},
  point(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,1.75,1.2,.12,0);o[DCHX]=-.22;},
  pointup(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,2.45,.75,.15,0);o[DCHX]=-.5;},
  pointw(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,1.5,1.35,.1,0);o[DCHX]=-.1;},
  roar(o,b,F){dcRest(o);const k=.5+.5*Math.sin(b*4);dcArm(o,0,1.45,1.15,1.35+.15*k,0);dcArm(o,1,1.45,1.15,1.35+.15*k,0);dcDip(o,.2);o[DCTX]=.16;o[DCHX]=-.3-.08*k;},
  sit(o,b,F){dcRest(o);dcLeg(o,0,1.45,.08,1.42,.1);dcLeg(o,1,1.45,.08,1.42,.1);o[DCTX]=-.1;o[DCHX]=.02+.03*Math.sin(b*.5);dcArm(o,0,.3,.9,.9,0);dcArm(o,1,.3,.9,.9,0);},
  situp(o,b,F){MUPOSE.sit(o,b,F);o[DCTX]=-.22;o[DCHX]=-.6;},
  sitclap(o,b,F){MUPOSE.sit(o,b,F);const f=((b%1)+1)%1,gp=ss(0,.42,f)*(1-ss(.55,1,f));dcArm(o,0,1.2,F.clapAz-.62*gp,.95,0);dcArm(o,1,1.2,F.clapAz-.62*gp,.95,0);},
  give(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=.25;},
  ears(o,b,F){DCPOSE.idle(o,b,F);dcDip(o,.08);o[DCHX]=.05;},
  shh(o,b,F){DCPOSE.idle(o,b,F);},
  clap(o,b,F){DCPOSE.clap(o,b,F);},yay(o,b,F){DCPOSE.yay(o,b,F);},wave(o,b,F){DCPOSE.hello(o,b,F);},idle(o,b,F){DCPOSE.idle(o,b,F);},
  flap(o,b,F){dcRest(o);const s=Math.sin(b*6);dcArm(o,0,1.35+.45*s,.15,.15,0);dcArm(o,1,1.35+.45*s,.15,.15,0);o[DCLP+3]=o[DCLM+3]=.15+.12*Math.abs(s);o[DCHX]=-.15;},
  march(o,b,F){const B=b*.8;DCPOSE.march(o,B,F);const l=Math.sin(B*Math.PI);o[DCLP]*=.45;o[DCLM]*=.45;o[DCLP+2]*=.45;o[DCLM+2]*=.45;}};
function muDo(F,mv){if(!F||F.mv===mv)return;F.pa.set(F.cur);F.mv=mv;F.mb=MU.t;F.mt=MU.t;}
function muPlace(F,x,z,yaw,gy,fy){F.rt=null;F.px=x;F.pz=z;F.yaw=F.yawT=F.face=yaw||0;F.wk=0;F.snap=true;F.gy=F.gyT=gy||0;F.fy=fy==null?(gy||0):fy;F.post=null;F.patrol=null;}
function muFaceTo(F,x,z){return Math.atan2(x-F.px,z-F.pz);}
function muWalk(F,pts,speed,face,dur){const R=dcRoute(pts,.5);F.rt=R;F.rt0=MU.t;F.rtD=dur||Math.max(.8,R.L/(speed||.95)*1.2);F.face=face==null?F.yaw:face;F.dist=0;return F.rtD;}
/* the child and the grown-up walk together: same start and same arrival */
function muWalk2(kp,ap,kf,af,speed){const K=MU.F.K,A=MU.F.A,rk=dcRoute(kp,.5),ra=dcRoute(ap,.5),d=Math.max(.8,Math.max(rk.L,ra.L)/(speed||.95)*1.2);muWalk(K,kp,0,kf,d);muWalk(A,ap,0,af,d);return d;}
const muRo={x:0,z:0,hx:0,hz:1};
function muFloorApply(F,dt){let v=0;if(F.rt){const R=F.rt,u=clamp((MU.t-F.rt0)/F.rtD,0,1),e=ss(0,1,u),s=e*R.L;v=(u>0&&u<1)?6*u*(1-u)/F.rtD*R.L:0;dcRAt(R,s,muRo);F.px=muRo.x;F.pz=muRo.z;F.dist=s;if(v>.05)F.yawT=Math.atan2(muRo.hx,muRo.hz);if(u>=1){F.rt=null;F.yawT=F.face;}}
  F.wk+=((v>.04?1:0)-F.wk)*(1-Math.exp(-dt/.16));F.wa=clamp(v/.9,0,1)*.42;F.yaw+=muWrap(F.yawT-F.yaw)*(1-Math.exp(-dt/.22));
  const t=F.tgt,w=ss(0,.42,MU.t-F.mt),b=(MU.t-F.mb)*1.6+F.ph;(MUPOSE[F.mv]||DCPOSE[F.mv]||DCPOSE.idle)(F.pb,b,F);
  if(w<1){for(let i=0;i<DCN;i++)t[i]=muL(F.pa[i],F.pb[i],w);}else t.set(F.pb);
  if(F.wk>.002){DCPOSE.walk(F.pw,0,F);for(let i=0;i<DCN;i++)t[i]=muL(t[i],F.pw[i],F.wk);}
  const c=F.cur,k=F.snap?1:1-Math.exp(-dt/.06);F.snap=false;for(let i=0;i<DCN;i++)c[i]+=(t[i]-c[i])*k;
  if(F.gyT!=null&&F.gy!==F.gyT)F.gy+=(F.gyT-F.gy)*(1-Math.exp(-dt/.25));dcApply(F,c);if(F.gy){F.g.position.y+=F.gy;F.g.updateMatrixWorld(true);}}
/* two-bone arm reach (the same method as climb.js, own scratch vectors) */
function muIK(root,mid,l1,l2,T,P,sgn){root.getWorldPosition(muV);muV2.copy(T).sub(muV);const D=muV2.length(),Dc=clamp(D,Math.abs(l1-l2)+1e-3,(l1+l2)*.9995);
  const ci=clamp((l1*l1+l2*l2-Dc*Dc)/(2*l1*l2),-1,1),th=sgn*(Math.PI-Math.acos(ci));mid.rotation.set(th,0,0);
  muA0.set(0,-l1-l2*Math.cos(th),-l2*Math.sin(th)).normalize();muB0.set(0,-1,0);muB0.addScaledVector(muA0,-muB0.dot(muA0)).normalize();muC0.crossVectors(muA0,muB0);
  if(D<1e-5)muA1.set(0,-1,0);else muA1.copy(muV2).multiplyScalar(1/D);muB1.copy(P).addScaledVector(muA1,-P.dot(muA1));if(muB1.lengthSq()<1e-8)muB1.set(0,0,1).addScaledVector(muA1,-muA1.z);muB1.normalize();muC1.crossVectors(muA1,muB1);
  muM.makeBasis(muA1,muB1,muC1);muM2.makeBasis(muA0,muB0,muC0).transpose();muM.multiply(muM2);muQ.setFromRotationMatrix(muM);
  root.parent.getWorldQuaternion(muQ2);root.quaternion.copy(muQ2.invert()).multiply(muQ);root.updateMatrixWorld(true);}
function muHandTo(F,s,T,pole){F.tw[s].rotation.set(0,0,0);if(pole)muP2.copy(pole);else{muP2.set(0,-1,0);muS.set(s?-1:1,0,0).applyQuaternion(F.g.quaternion);muP2.addScaledVector(muS,.7);}
  muIK(F.sh[s],F.el[s],F.A1,F.A2+F.o.ar*.5,T,muP2,-1);}
function muSide(F,s,out){const k=s?-1:1;return out.set(Math.cos(F.yaw)*k,0,-Math.sin(F.yaw)*k);}
/* holding hands: the child's hand on the grown-up's side meets the grown-up's hand */
function muHands(){const K=MU.F.K,A=MU.F.A,dx=A.px-K.px,dz=A.pz-K.pz;if(dx*dx+dz*dz>1.25||K.mv==='sit'||A.mv==='sit')return;const xs=Math.cos(K.yaw)*dx-Math.sin(K.yaw)*dz,ks=xs>0?0:1,as=1-ks;
  K.sh[ks].getWorldPosition(muV4);A.sh[as].getWorldPosition(muV5);muV4.lerp(muV5,.42);muV4.y=Math.min(muV4.y,A.g.position.y+.74);muHandTo(K,ks,muV4);muHandTo(A,as,muV4);}
function muEarsPost(F){for(let s=0;s<2;s++){muV4.set((s?-1:1)*F.R*1.0,F.R*.92,F.R*.12);F.head.localToWorld(muV4);muSide(F,s,muV6).multiplyScalar(.8);muV6.y=-.5;muHandTo(F,s,muV4,muV6);}}
function muShhPost(F){muV4.set(0,F.R*.62,F.R*1.25);F.head.localToWorld(muV4);muV6.set(0,-1,0);muSide(F,1,muV5);muV6.addScaledVector(muV5,.5);muHandTo(F,1,muV4,muV6);}
function muGivePost(F){muV4.set(-.1,F.L+F.T*.42,.3);F.g.localToWorld(muV4);muHandTo(F,1,muV4);}
function muPressPost(F){const W=MU.W,k=clamp(1-Math.abs(MU.t-W.btnT-.25)/.35,0,1);if(k<=0)return;muV4.set(-.08,F.L+F.T*.3,.25);F.g.localToWorld(muV4);muV5.copy(W.btnP);muV5.y+=.08+(1-k)*.1;muV4.lerp(muV5,k);muHandTo(F,1,muV4);}
function muStampPost(F){const K=MU.F.K;K.g.updateMatrixWorld(true);muV4.copy(K.hand);K.el[1].localToWorld(muV4);muV4.y+=.07+.05*Math.max(0,Math.sin((MU.t-MU.stampT)*5))*(MU.t-MU.stampT<1.2?1:0);muHandTo(F,0,muV4);}
/* where everybody else stands in each place: [x, z, facing (angle, or a point [x,z]), pose, raise (seat or stage), floor] */
function muFace(x,z,f){return Array.isArray(f)?Math.atan2(f[0]-x,f[1]-z):f;}
const MUCROWD={
  out:{V:[[-9.5,.95,0,'look'],[-8.8,1.0,0,'pointw'],null,null,[-20,-4.85,0,'sit']]},
  lobby:{S:[188.2,1.2,Math.PI/2,'idle'],V:[[210.2,-5.6,Math.PI/2,'look'],[210.8,-4.9,Math.PI/2,'pointw'],[211.5,-3,0,'idle',0,0,[[211.5,-3],[211.5,6]]],[206.9,3.0,[201,-.5],'lookup'],[207.6,3.5,[201,-.5],'pointup']]},
  dino:{S:[306.6,.6,[300,-3],'idle'],V:[[295.4,1.7,[299.5,-3],'point'],[296.1,2.2,[299.5,-3],'lookup'],null,null,[297.4,4.6,[299.5,-3],'look']]},
  bolt:{S:[372.4,-6.4,0,'idle',.6],V:[[377.25,1.2,Math.PI,'sit'],[378.0,1.2,Math.PI,'sit',.2,0],[383.25,2.6,Math.PI,'sit',.35],[384.0,2.6,Math.PI,'sit',.55,.35],[381.0,4.0,Math.PI,'sit',.7]]},
  stars:{S:[460.9,-1.9,0,'idle'],V:[[457.6,2.9,Math.PI,'situp'],[458.4,2.9,Math.PI,'situp',.2,0],[462.4,2.9,Math.PI,'situp'],[461.6,4.4,Math.PI,'situp',.2,0],[463.2,4.4,Math.PI,'situp']]},
  chicks:{S:[538.5,-4.6,0,'lookdn'],V:[[543.9,-1.5,[542.6,-3.4],'lookdn'],[543.0,-1.45,[542.6,-3.4],'lookdn'],null,null,[534.9,-1.2,[534.4,-1.6],'idle']]},
  balls:{V:[[624.6,-1.6,[621,-4],'look'],[625.3,-1.3,[621,-4],'pointup'],null,null,[616.2,-1.2,[617,-4],'look']]},
  bfly:{V:[[704.6,-1.3,[704,-3],'lookup'],[705.4,-.9,[704,-3],'pointup'],[693.3,1.2,[692,-2],'look'],null,null]},
  river:{V:[[785.6,-4.6,Math.PI,'look'],[786.4,-4.5,Math.PI,'pointw'],null,null,[774,-1.5,Math.PI,'sit']]},
  robots:{S:[856.2,-3.9,[860,3],'idle',.5],V:[[856.4,2.0,Math.PI,'sit'],[857.2,2.0,Math.PI,'sit',.2,0],[863.0,3.4,Math.PI,'sit'],[862.2,3.4,Math.PI,'sit',.2,0],[865.4,2.0,Math.PI,'sit']]}};
function muCrowd(a){const L=MUCROWD[a]||{},F=MU.F,set=(f,q)=>{const on=!!q;f.g.visible=on;f.blob.visible=on;if(!q)return;muPlace(f,q[0],q[1],muFace(q[0],q[1],q[2]),q[4]||0,q[5]);f.mv='';muDo(f,q[3]);f.snap=true;
    if(q[6]){f.patrol=q[6];f.pi=1;f.pw0=MU.t+2;}};
  set(F.S,L.S);F.V.forEach((f,i)=>set(f,L.V&&L.V[i]));}
function muPatrol(f){if(!f.patrol||f.rt||MU.t<f.pw0)return;const P=f.patrol,a=P[1-f.pi],b=P[f.pi];muWalk(f,[[f.px,f.pz],b],.7,Math.atan2(b[0]-a[0],b[1]-a[1]));f.pi=1-f.pi;f.pw0=MU.t+f.rtD+2.5;}
const muTW={place:(F,x,z,y)=>muPlace(F,x,z,y),walk:(F,P,face,dur)=>muWalk(F,P,0,face,dur),act:(F,mv)=>muDo(F,mv),map:m=>m&&m.slice(0,5)==='point'?'look':m,posts:[muEarsPost]};
function muPoseAll(dt){const F=MU.F;dcTwin(F.B,F.K,F.A,muTW);for(let i=0;i<F.all.length;i++){const f=F.all[i];if(!f.g.visible)continue;if(f.patrol)muPatrol(f);muFloorApply(f,dt);}
  for(let i=0;i<F.all.length;i++){const f=F.all[i];if(f.g.visible&&f.post)f.post(f);}
  if(MU.handsOn&&(F.K.rt||F.A.rt||MU.handsStill)){muHands();dcTwinHands(F.K,F.B,muHandTo);}
  /* soft shadows under feet */
  for(let i=0;i<F.all.length;i++){const f=F.all[i],b=f.blob;if(!f.g.visible){b.visible=false;continue;}b.visible=true;f.hip.getWorldPosition(muV);b.position.set(muV.x,f.fy+.012,muV.z);const s=f.L*(f.mv&&f.mv.slice(0,3)==='sit'?1.2:.95);b.scale.set(s,s,1);}}

/* =====================================================================
   EFFECTS, SOUNDS, HUD
   ===================================================================== */
function muBuildFx(W){const n=18,pos=new Float32Array(n*3),B=new Float32Array(n*3),r=muRng(3);for(let i=0;i<n;i++){const a=r()*6.28,e=r()*1.2-.2,d=.15+r()*.3;B[i*3]=Math.cos(a)*Math.cos(e)*d;B[i*3+1]=Math.sin(e)*d+.05;B[i*3+2]=Math.sin(a)*Math.cos(e)*d;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));W.spkM=new THREE.PointsMaterial({map:W.dotT,size:.16,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  W.spk=new THREE.Points(g,W.spkM);W.spk.renderOrder=30;W.spk.frustumCulled=false;W.spk.visible=false;W.spkB=B;W.scene.add(W.spk);}
function muSparkle(p){MU.spkT=MU.t;MU.spkP.copy(p);}
function muSpkUpd(){const W=MU.W,u=(MU.t-MU.spkT)/1.1;W.spk.visible=u>=0&&u<1;if(!W.spk.visible)return;const a=W.spk.geometry.attributes.position.array,b=W.spkB,p=MU.spkP,s=.5+u*1.2;
  for(let i=0;i<a.length/3;i++){a[i*3]=p.x+b[i*3]*s;a[i*3+1]=p.y+b[i*3+1]*s+u*.2;a[i*3+2]=p.z+b[i*3+2]*s;}W.spk.geometry.attributes.position.needsUpdate=true;W.spkM.opacity=Math.sin(Math.PI*u);}
function muPop(){if(muQuiet())return;tone(660,.08,'sine',.1);tone(990,.12,'sine',.08,.06);}
function muRoarSnd(big){if(muQuiet())return;puff(big?.5:.38,1.3,260);puff(.25,1.0,520);tone(70,1.1,'sawtooth',big?.16:.12);tone(98,.9,'sawtooth',.08,.05);}
function muZapSnd(){if(muQuiet())return;for(let i=0;i<7;i++)setTimeout(()=>{if(MU.on)puff(.22,.05,3200+Math.random()*2000);},i*45);}
function muThunder(){if(muQuiet())return;puff(.6,2.4,140);puff(.4,1.6,260);tone(48,1.6,'sine',.2);}
function muPeep(n){if(muQuiet())return;for(let i=0;i<(n||2);i++){const t=i*.22+Math.random()*.05;tone(3000,.07,'sine',.06,t);tone(3500,.06,'sine',.05,t+.05);}}
function muDing(){if(muQuiet())return;tone(1568,.9,'sine',.12);tone(3136,.5,'sine',.04);}
function muWhoosh(){if(muQuiet())return;puff(.2,1.2,1400);puff(.12,1.6,500);}
function muChime(){if(muQuiet())return;[1047,1319,1568].forEach((f,i)=>tone(f,.35,'sine',.06,i*.09));}
function muTramBell(){if(muQuiet())return;tone(1320,.4,'sine',.12);tone(1320,.4,'sine',.12,.35);}

/* ---------- speech, captions, the big buttons, the map ---------- */
function muEst(s){return .7+s.split(/\s+/).length*.36;}
function muCap(e,w){const b=$('mucap');if(!b)return;b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;}
function muCapOff(){const b=$('mucap');if(b)b.style.opacity=0;}
function muSay(k){const q=MUSAY[k];if(!q)return 0;muCap(q[0],q[1]);try{say(q[2]);}catch(e){}const d=muEst(q[2]);MU.sayEnd=MU.t+d;return d;}
function muHud(){if($('muHud'))return;const st=document.createElement('style');st.textContent=
  '#muHud{position:fixed;inset:0;pointer-events:none;z-index:4}#muHud.hide{display:none}'+
  '#mucap{position:fixed;left:50%;top:12px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:5px 20px 5px 12px;border-radius:24px;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 18px rgba(0,0,0,.35);transition:opacity .4s;opacity:0;max-width:calc(100% - 330px);width:max-content;box-sizing:border-box}'+
  '#mucap span{font-size:32px;line-height:1;display:flex}#mucap b{font-size:clamp(18px,3.2vw,27px);font-weight:800;color:#1d2440;line-height:1.08}'+
  '#mucap .num,.mub .num{display:inline-flex;align-items:center;justify-content:center;min-width:1.25em;height:1.25em;border-radius:50%;background:#ffd23f;color:#1d2440;font-style:normal;font-weight:800;font-size:28px}'+
  '#mubtns{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);display:flex;gap:10px;justify-content:center;width:max-content;max-width:calc(100% - 16px)}'+
  '.mub{pointer-events:auto;width:96px;height:90px;border:0;border-radius:22px;background:#fff;box-shadow:0 5px 0 #c9d3f2,0 8px 16px #0005;font:inherit;font-weight:800;font-size:15px;color:#1b2a5c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent;line-height:1.05;text-align:center}'+
  '.mub span{font-size:40px;line-height:1.05;display:flex}.mub .dot{display:inline-block;width:40px;height:40px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #0002}.mub.glow{background:linear-gradient(#fff6c8,#ffd23f);animation:muGlow 1s ease-in-out infinite}.mub.tap{animation:muTapA .3s ease-out}'+
  '@keyframes muGlow{50%{transform:scale(1.1);box-shadow:0 5px 0 #d9a514,0 0 26px 10px #ffe95a}}@keyframes muTapA{40%{transform:scale(.86)}}'+
  '#mubtns.side{left:auto;right:14px;transform:none;bottom:14px}#muskip{top:76px;right:10px;width:46px;height:46px;font-size:20px;opacity:.75;pointer-events:auto;border:0;padding:0}#mubtns.hide,#mumap.hide{display:none}'+
  '#mumap{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);display:grid;grid-template-columns:repeat(5,auto);gap:8px;padding:10px;border-radius:24px;background:rgba(255,248,230,.93);box-shadow:0 8px 24px #0006;pointer-events:auto}'+
  '#mumap .mub{width:104px;height:84px;position:relative;font-size:14px}#mumap .mub span{font-size:36px}#mumap .mub.seen::after{content:"\\2713";position:absolute;right:6px;top:4px;width:24px;height:24px;border-radius:50%;background:#35c46a;color:#fff;font-size:16px;line-height:24px}'+
  '#mumap .mub.home{background:#e9f0ff}#muflash{position:fixed;inset:0;background:#eef4ff;opacity:0;pointer-events:none;z-index:3}'+
  '@media (orientation:portrait){#mucap{top:78px;max-width:calc(100% - 24px)}#mubtns{bottom:24px}#muskip{top:140px}#mumap{grid-template-columns:repeat(3,auto);bottom:20px}}'+
  '@media (orientation:landscape) and (max-height:430px){#mucap{max-width:calc(100% - 300px)}#mucap span{font-size:26px}#mucap b{font-size:20px}.mub{width:86px;height:80px;font-size:13px}.mub span{font-size:34px}.mub .dot{width:34px;height:34px}#mumap{gap:6px;padding:7px;bottom:6px}#mumap .mub{width:92px;height:70px;font-size:12px}#mumap .mub span{font-size:30px}}'+
  '@media (orientation:landscape) and (max-height:340px){#mumap .mub{width:84px;height:62px}#mumap .mub span{font-size:26px}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='muHud';h.className='hide';
  h.innerHTML='<div id="muflash"></div><div id="mucap"></div><div id="mubtns" class="hide"></div><div id="mumap" class="hide"></div><button class="rb" id="muskip" aria-label="Skip to the next part">⏭</button>';document.body.appendChild(h);
  const tap=e=>{const b=e.target.closest('button');if(!b)return;audioInit();b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');muTapKey(b.dataset.k);};
  $('mubtns').addEventListener('click',tap);$('mumap').addEventListener('click',tap);
  $('muskip').onclick=()=>{audioInit();muSkip();};
  renderer.domElement.addEventListener('pointerdown',muCanvasTap);}
function muBtns(keys,glow,side){const k=keys.join(',')+'|'+(glow||'')+(side?'s':'');if(k===MU.btnK)return;MU.btnK=k;const e=$('mubtns');e.classList.toggle('hide',!keys.length);e.classList.toggle('side',!!side);
  e.innerHTML=keys.map(q=>{const d=MUBTN[q];return '<button class="mub'+(q===glow?' glow':'')+'" data-k="'+q+'" aria-label="'+d[1]+'"><span>'+d[0]+'</span>'+d[1]+'</button>';}).join('');}
function muMap(on){const e=$('mumap');if(!e)return;if(!on){e.classList.add('hide');MU.mapK='?';return;}const home=MU.nVis>=3,k=MUEXK.map(x=>MU.visited[x]?1:0).join('')+home;e.classList.remove('hide');if(k===MU.mapK)return;MU.mapK=k;
  e.innerHTML=MUEX.map(x=>'<button class="mub'+(MU.visited[x[0]]?' seen':'')+'" data-k="'+x[0]+'" aria-label="'+x[2]+'"><span>'+x[1]+'</span>'+x[2]+'</button>').join('')+(home?'<button class="mub home" data-k="home" aria-label="Go home"><span>🏠</span>Go home</button>':'');}
/* tapping things in the picture: each tappable thing has a point and a size on screen */
function muHot(list){MU.hot.length=0;if(list)list.forEach(q=>MU.hot.push({k:q[0],p:q[1],r:q[2]||70}));}
function muCanvasTap(ev){if(!MU.on||mode!=='museum'||!MU.hot.length)return;audioInit();const x=ev.clientX,y=ev.clientY,sc=Math.min(innerWidth,innerHeight)/390;let best=null,bd=1e9;
  for(let i=0;i<MU.hot.length;i++){const h=MU.hot[i];muV.copy(h.p).project(cam);if(muV.z>1)continue;const sx=(muV.x+1)/2*innerWidth,sy=(1-muV.y)/2*innerHeight,d=Math.hypot(sx-x,sy-y);if(d<h.r*sc&&d<bd){bd=d;best=h;}}
  if(best){muSparkle(best.p);muTapKey(best.k);}}
function muTapKey(k){if(!MU.on)return;MU.tapK=k;MU.lastTap=MU.t;}

/* =====================================================================
   THE DIRECTOR: each part is a little script (a generator) that waits for time, taps or people
   parts: arrive -> lobby -> map -> (an exhibit -> map)... -> bye
   ===================================================================== */
const muW=s=>({k:'t',s}),muWT=(keys,s)=>({k:'tap',keys,s}),muWF=(f,s)=>({k:'fn',f,s});
function* muTalk(k,x){const d=muSay(k);yield muW(d+(x||0));}
function muWaitInit(w){if(!w)return {k:'t',until:MU.t};if(w.k==='t')w.until=MU.t+w.s;if(w.k==='tap'){w.until=MU.t+(w.s||1e9);MU.tapK=null;}if(w.k==='fn')w.until=MU.t+(w.s||30);return w;}
function muWaitDone(w){if(w.k==='t')return MU.t>=w.until;
  if(w.k==='tap'){if(MU.tapK&&w.keys.indexOf(MU.tapK)>=0){MU.wv=MU.tapK;MU.tapK=null;return true;}MU.tapK=null;if(MU.t>=w.until){MU.wv=null;return true;}return false;}
  if(w.k==='fn'){if(w.f()||MU.t>=w.until){MU.wv=true;return true;}return false;}return true;}
function muRun(){let g=0;while(MU.gen&&g++<12){if(MU.w&&!muWaitDone(MU.w))return;const v=MU.wv;MU.wv=undefined;let r;try{r=MU.gen.next(v);}catch(e){console.error(e);r={done:true};}if(r.done){muNext();continue;}MU.w=muWaitInit(r.value);}}
/* ask for a tap: say the line, show the buttons (and tappable things in the picture); returns the key, or null if nobody tapped */
/* with no taps at all the guide helps, and the next waits get shorter so nothing drags */
function* muAsk(line,keys,glow,secs,hot,side){if(line)muSay(line);muBtns(keys,glow,side);muHot(hot);const r=yield muWT(keys,MU.idleN>0?Math.min(secs||13,6):(secs||13));muBtns([]);muHot();
  if(r)MU.idleN=0;else{if(!MU.idleN)yield* muTalk('help');MU.idleN++;}return r;}
function muSnap(){const s=MU.snapNext;MU.snapNext=false;return s;}
function muNextUnvisited(){for(const k of MUEXK)if(!MU.visited[k])return k;return MUEXK[0];}
function muNext(){const s=MU.seg;if(s==='arrive')return muSeg('lobby');if(s==='lobby')return muSeg('map');
  if(s==='map'){if(!MU.choice||MU.choice==='home')return muSeg('bye');MU.ex=MU.choice;MU.choice=null;return muSeg('ex');}
  if(s==='ex'){if(!MU.visited[MU.ex]){MU.visited[MU.ex]=1;MU.nVis++;}MU.from=MU.ex;return muSeg(MU.nVis>=MUEX.length?'bye':'map');}
  MU.gen=null;}
const MUXG={dino:muExDino,bolt:muExBolt,stars:muExStars,chicks:muExChicks,balls:muExBalls,bfly:muExBfly,river:muExRiver,robots:muExRobots};
function muSeg(s){MU.seg=s;MU.handsStill=false;MU.w=null;MU.wv=undefined;MU.tapK=null;muBtns([]);muMap(false);muHot();const F=MU.F;F.K.post=F.A.post=F.S.post=null;
  MU.gen=s==='arrive'?muPhArrive():s==='lobby'?muPhLobby():s==='map'?muPhMap():s==='ex'?MUXG[MU.ex]():muPhBye();}
function muSkip(){if(!MU.on)return;if(MU.seg==='bye'){setMode('menu');return;}try{speechSynthesis.cancel();}catch(e){}muDip();MU.snapNext=true;MU.camSnap=true;muCapOff();
  if(MU.seg==='map')MU.choice=MU.nVis>=3?'home':muNextUnvisited();if(MU.seg==='lobby'){MU.W.stampStar.visible=true;MU.from=null;}muNext();}

/* ---------- outside: off the train, along the river, to the doors ---------- */
function* muPhArrive(){const F=MU.F,K=F.K,A=F.A,W=MU.W;muArea('out');MU.handsOn=true;MU.from=null;W.stampStar.visible=false;
  muPlace(K,-31.4,-2.0,Math.PI/2);muPlace(A,-31.4,-1.3,Math.PI/2);muDo(K,'idle');muDo(A,'idle');MU.shot='o_station';MU.camSnap=true;W.otT=MU.t+3.2;
  yield muW(.5);yield* muTalk('park',.1);
  muSay('byetrain');muTramBell();muDo(K,'wave');yield muW(2.8);muDo(K,'idle');
  muWalk2([[-31.4,-2.0],[-3.4,-2.0],[-2.5,-4.0]],[[-31.4,-1.3],[-2.6,-1.3],[-1.7,-3.85]],Math.PI,Math.PI,1.15);
  MU.shot='o_walk';const said={};
  while(K.rt){const x=K.px;if(x>-27&&!said.b){said.b=1;muSay('bridge');}if(x>-19&&!said.r){said.r=1;muSay('river');MU.shot='o_river';}
    if(x>-12.5&&!said.c){said.c=1;muSay('boston');}if(x>-6.5&&!said.f){said.f=1;MU.shot='o_facade';}yield muW(.1);}
  MU.shot='o_door';muDo(K,'look');yield muW(.3);
  yield* muAsk('door',['door'],'door',20,[['door',W.doorP,130]]);muPop();}

/* ---------- the lobby: the welcome desk, a hand stamp, museum manners ---------- */
function* muPhLobby(){const F=MU.F,K=F.K,A=F.A,S=F.S,W=MU.W;muArea('lobby');muDip();MU.camSnap=true;muSnap();MU.handsOn=true;MU.from=null;W.stampStar.visible=false;
  muPlace(K,199.8,7.4,Math.PI);muPlace(A,200.6,7.5,Math.PI);MU.shot='l_wide';
  muWalk2([[199.8,7.4],[198.4,2.4],[190.75,1.45]],[[200.6,7.5],[199.0,3.1],[190.95,2.2]],-Math.PI/2,-Math.PI/2-.3,1.1);
  yield muW(.6);yield* muTalk('wow',.2);yield muWF(()=>!K.rt,12);
  MU.shot='l_desk';S.yawT=S.face=muFaceTo(S,K.px,K.pz);muDo(S,'wave');yield* muTalk('hello',.1);muDo(S,'idle');
  MU.handsOn=false;K.post=muGivePost;muDo(K,'give');MU.shot='l_stamp';
  yield* muAsk('stamp',['stamp'],'stamp',14);
  MU.stampT=MU.t;W.stamper.visible=true;S.post=muStampPost;yield muW(.6);muPop();W.stampStar.visible=true;K.g.updateMatrixWorld(true);muV3.copy(K.hand);K.el[1].localToWorld(muV3);muSparkle(muV3);yield muW(.6);S.post=null;W.stamper.visible=false;
  yield* muTalk('stamped',.2);K.post=null;muDo(K,'yay');addStar(1);yield muW(.5);muDo(K,'idle');MU.shot='l_desk';
  yield* muTalk('rules',.1);
  const R=[['walk','march',null],['quiet','idle',muShhPost],['eyes','look',null],['hand','idle',null]];
  for(const q of R){yield* muAsk(q[0],[q[0]],q[0],11);muChime();muDo(K,q[1]);K.post=q[2];if(q[0]==='hand'){MU.handsOn=true;MU.handsStill=true;}yield muW(1.6);K.post=null;muDo(K,'idle');}
  muDo(K,'yay');muDo(S,'clap');yield* muTalk('good',.2);muDo(K,'idle');muDo(S,'idle');}

/* ---------- the map: the child chooses where to go ---------- */
function* muPhMap(){const F=MU.F,K=F.K,A=F.A,W=MU.W;muArea('lobby');const sn=muSnap(),kx=199.4,ax=200.2;MU.handsOn=true;F.S.post=null;W.stamper.visible=false;
  if(sn){muDip();MU.camSnap=true;muPlace(K,kx,MUMAPZ,Math.PI);muPlace(A,ax,MUMAPZ+.2,Math.PI);}
  else if(MU.from){muDip();MU.camSnap=true;const dx=MUDX(MUEXK.indexOf(MU.from));muPlace(K,dx-.35,-8.4,0);muPlace(A,dx+.4,-8.3,0);muWalk2([[dx-.35,-8.4],[kx,MUMAPZ]],[[dx+.4,-8.3],[ax,MUMAPZ+.2]],Math.PI,Math.PI,1.1);}
  else muWalk2([[K.px,K.pz],[kx,MUMAPZ]],[[A.px,A.pz],[ax,MUMAPZ+.2]],Math.PI,Math.PI,1.1);
  muDo(K,'idle');muDo(A,'idle');MU.shot='l_map';
  muSay(MU.nVis===0?'map':MU.nVis>=3?'map3':'map2');muMap(true);
  let r=yield muWT(MUEXK.concat(['home']),24);muMap(false);
  if(!r){yield* muTalk('auto');r=MU.nVis>=3?'home':muNextUnvisited();}
  MU.choice=r;muChime();
  if(r==='home'){yield* muTalk('go_home');return;}
  muSay('go_'+r);yield muWF(()=>!K.rt,8);
  const dx=MUDX(MUEXK.indexOf(r));MU.shot='l_walk';
  muWalk2([[K.px,K.pz],[dx-.35,-8.3]],[[A.px,A.pz],[dx+.4,-8.2]],Math.PI,Math.PI,1.1);yield muWF(()=>!K.rt,10);}

/* ---------- goodbye ---------- */
function* muPhBye(){const F=MU.F,K=F.K,A=F.A,S=F.S;const sn=muSnap();if(MU.area!=='lobby'||sn){muArea('lobby');muDip();MU.camSnap=true;muPlace(K,199.5,-2.2,0);muPlace(A,200.4,-2.0,0);}
  else muWalk2([[K.px,K.pz],[199.5,-.6]],[[A.px,A.pz],[200.4,-.4]],0,0,1.0);
  MU.handsOn=true;muPlace(S,198.2,-1.5,0);S.yawT=S.face=muFaceTo(S,199.9,-.6);MU.shot='l_bye';yield muWF(()=>!K.rt,4);muFinish();yield muW(30);}
function muFinish(){if(MU.fin)return;MU.fin=true;const id=MU.id;muBtns([]);muMap(false);addStar(3);confetti();try{snd.fanfare();}catch(e){}muSay('end');const F=MU.F;MU.handsOn=false;muDo(F.K,'wave');muDo(F.A,'wave');muDo(F.S,'wave');MU.shot='l_bye';
  setTimeout(()=>{if(MU.on&&MU.id===id&&mode==='museum')confetti();},1800);clearTimeout(MU.homeT);MU.homeT=setTimeout(()=>{if(MU.on&&MU.id===id&&mode==='museum')setMode('menu');},8500);}

/* ---------- exhibits: coming in and going out ---------- */
const MUPRE={dino:'d',bolt:'b',stars:'s',chicks:'c',balls:'m',bfly:'f',river:'r',robots:'rb'};
const MURM={dino:{k:[[300.9,8.2],[302.1,2.4]],a:[[300.1,8.4],[301.1,2.9]],look:[299.5,-2.5]},
  bolt:{k:[[389.8,-1.9],[379.3,-1.55]],a:[[389.8,-1.1],[380.2,-1.0]],look:[380,-7.5]},
  stars:{k:[[469.2,.6],[459.2,.55],[459.2,1.32]],a:[[469.2,0],[460,0],[460,1.32]],look:Math.PI},
  chicks:{k:[[540.2,6.2],[538.6,-2.45]],a:[[541,6.3],[539.6,-2.1]],look:[538.5,-3.5]},
  balls:{k:[[620.2,7.2],[619.7,-1.0]],a:[[621,7.3],[621.1,-.4]],look:Math.PI},
  bfly:{k:[[700.2,7.2],[699.0,.45]],a:[[701,7.3],[700.1,1.25]],look:[697.7,-2.6]},
  river:{k:[[780.2,5.2],[779.6,-4.7]],a:[[781,5.3],[780.5,-4.5]],look:Math.PI},
  robots:{k:[[850.9,.45],[859.55,.45],[859.55,2.0]],a:[[850.9,1.15],[860.45,1.15],[860.45,2.0]],look:Math.PI}};
function muLookYaw(R,p){return Array.isArray(R.look)?Math.atan2(R.look[0]-p[0],R.look[1]-p[1]):R.look;}
function* muComeIn(r){const F=MU.F,K=F.K,A=F.A,R=MURM[r];muArea(r);muDip();MU.camSnap=true;const sn=muSnap();MU.handsOn=true;
  const kL=R.k[R.k.length-1],aL=R.a[R.a.length-1],kf=muLookYaw(R,kL),af=muLookYaw(R,aL);
  if(sn){muPlace(K,kL[0],kL[1],kf);muPlace(A,aL[0],aL[1],af);}
  else{const y0=Math.atan2(R.k[1][0]-R.k[0][0],R.k[1][1]-R.k[0][1]);muPlace(K,R.k[0][0],R.k[0][1],y0);muPlace(A,R.a[0][0],R.a[0][1],y0);muWalk2(R.k,R.a,kf,af,1.05);}
  muDo(K,'idle');muDo(A,'idle');MU.shot=MUPRE[r]+'_in';yield muW(.05);}
function* muGoOut(line){const F=MU.F,K=F.K,A=F.A,R=MURM[MU.ex];K.post=A.post=null;MU.handsOn=true;if(line){muDo(K,'wave');yield* muTalk(line,.1);}muDo(K,'idle');muDo(A,'idle');K.gyT=A.gyT=0;addStar(1);
  muWalk2([[K.px,K.pz]].concat(R.k.slice(0,-1).reverse()),[[A.px,A.pz]].concat(R.a.slice(0,-1).reverse()),0,0,1.05);yield muW(2.4);}

/* ---------- the dinosaur ---------- */
function* muExDino(){const F=MU.F,K=F.K,A=F.A,W=MU.W,D=W.dino;D.toeT=[-9,-9,-9];D.roarT=-9;yield* muComeIn('dino');
  yield muW(.4);yield* muTalk('d_wow',.3);yield muWF(()=>!K.rt,8);muDo(K,'lookup');MU.shot='d_wide';
  let r=yield* muAsk('d_big',['big','small'],null,14,[['big',D.headP,120]]);
  if(r==='small'){yield* muTalk('d_smallN',.2);}else{muDo(K,'yay');yield* muTalk('d_bigY',.2);}muDo(K,'lookup');
  MU.shot='d_up';yield* muTalk('d_long',.3);
  MU.shot='d_foot';muDo(K,'look');muSay('d_toes');
  for(let i=0;i<3;i++){yield* muAsk(null,['count'],'count',i?9:13,[['count',D.toeP[i],80]]);D.toeT[i]=MU.t;muPop();muSparkle(D.toeP[i]);muDo(K,'point');yield* muTalk('n'+(i+1),.15);}
  yield* muTalk('d_toes3',.2);muDo(K,'lookup');
  MU.shot='d_head';D.roarT=MU.t-.2;D.small=true;yield* muTalk('d_teeth',.2);
  for(let i=0;i<2;i++){yield* muAsk(i?'d_roar2':'d_roar',['roar'],'roar',12,[['roar',D.headP,130]]);D.roarT=MU.t;D.small=false;muRoarSnd(i);muDo(K,'roar');muDo(A,'roar');MU.shot='d_roar';yield* muTalk('d_roared',.7);muDo(K,'lookup');muDo(A,'idle');}
  muDo(K,'yay');muDo(A,'clap');yield muW(.8);
  MU.shot='d_fossil';muDo(K,'look');muDo(A,'point');yield* muTalk('d_fossil',.4);muDo(A,'idle');MU.shot='d_wide';
  yield* muGoOut('d_bye');}

/* ---------- the lightning show ---------- */
function muStrike(){const W=MU.W;W.boltT=MU.t;W.boltN++;W.boomDone=false;muZapSnd();}
function* muExBolt(){const F=MU.F,K=F.K,A=F.A,S=F.S,W=MU.W;W.boltDim=0;yield* muComeIn('bolt');
  yield muW(.4);yield* muTalk('b_wow',.2);yield muWF(()=>!K.rt,10);muDo(K,'lookup');
  MU.shot='b_wide';W.boltDim=1;
  yield* muAsk('b_ears',['ears'],'ears',13);
  K.post=muEarsPost;A.post=muEarsPost;muDo(K,'ears');muDo(A,'ears');MU.shot='b_kid';yield* muTalk('b_ready',.1);
  MU.shot='b_wide';muDo(S,'point');yield* muTalk('b_count',.1);muStrike();yield muW(2.4);
  K.post=A.post=null;muDo(K,'lookup');muDo(A,'idle');muDo(S,'idle');yield* muTalk('b_boom',.2);
  for(let i=0;i<2;i++){const r=yield* muAsk(i?null:'b_again',['zap'],'zap',i?9:12);if(!r&&i)break;K.post=A.post=muEarsPost;muDo(K,'ears');muDo(A,'ears');yield muW(.4);muStrike();yield muW(1.6);
    K.post=A.post=null;muDo(K,'yay');muDo(A,'idle');yield* muTalk('b_zap',.3);muDo(K,'lookup');}
  W.boltDim=0;MU.shot='b_sci';muDo(K,'look');yield* muTalk('b_elec',.3);MU.shot='b_wide';yield* muTalk('b_storm',.3);
  yield* muAsk('b_clap',['clap'],'clap',10);muDo(K,'clap');muDo(A,'clap');F.V.forEach(v=>{if(v.g.visible)muDo(v,'sitclap');});muDo(S,'wave');
  if(!muQuiet()&&typeof dcApplause==='function'){try{dcApplause(26,.6);}catch(e){}}yield* muTalk('b_bye',.6);F.V.forEach(v=>{if(v.g.visible)muDo(v,'sit');});muDo(S,'idle');
  yield* muGoOut(null);}

/* ---------- the star dome ---------- */
function* muExStars(){const F=MU.F,K=F.K,A=F.A,W=MU.W;W.domeWant=0;W.moonT=-9;W.dipT=-9;W.rocketT=-9;W.starOn=[-9,-9,-9,-9,-9];W.domeLook=W.domeLook||new THREE.Vector3();W.domeLook.copy(W.moonP);
  yield* muComeIn('stars');yield muW(.3);yield* muTalk('s_wow',.1);yield muWF(()=>!K.rt,12);
  MU.handsOn=false;muDo(K,'sit');muDo(A,'sit');K.gyT=.2;MU.shot='s_seat';yield muW(1.1);muDo(K,'situp');muDo(A,'situp');
  W.domeWant=1;MU.shot='s_dome';yield* muTalk('s_dark',.6);
  yield* muAsk('s_moon',['moon'],'moon',13,[['moon',W.moonP,120]]);W.moonT=MU.t;muSparkle(W.moonP);muChime();yield* muTalk('s_moonY',.3);
  W.domeLook.set(0,0,0);W.bigStarP.forEach(p=>W.domeLook.add(p));W.domeLook.multiplyScalar(1/5);muSay('s_count');
  for(let i=0;i<5;i++){const hot=[];for(let j=i;j<5;j++)hot.push(['star',W.bigStarP[j],110]);yield* muAsk(null,['star'],'star',i?9:13,hot);W.starOn[i]=MU.t;muPop();yield* muTalk('n'+(i+1),.05);}
  yield* muTalk('s_many',.3);
  W.domeLook.copy(W.dipP);W.dipT=MU.t;yield* muTalk('s_dip',.6);
  W.domeLook.set(MURC.stars,6.5,-6);yield* muAsk('s_rocket',['blast'],'blast',12);W.rocketT=MU.t;muWhoosh();yield* muTalk('s_blast',1.2);
  W.domeWant=0;MU.shot='s_seat';yield* muTalk('s_lights',.6);
  muDo(K,'idle');muDo(A,'idle');K.gyT=0;yield muW(.9);
  yield* muGoOut(null);}

/* ---------- the baby chicks ---------- */
function* muExChicks(){const F=MU.F,K=F.K,A=F.A,W=MU.W;W.eggs.forEach(E=>{E.t=-9;E.w=-9;E.chick.visible=false;E.top.visible=true;E.top.position.set(0,.078,0);E.top.rotation.set(0,0,0);});
  yield* muComeIn('chicks');yield muW(.3);yield* muTalk('c_wow',.2);yield muWF(()=>!K.rt,10);
  MU.shot='c_inc';muDo(K,'lookdn');yield* muTalk('c_gentle',.2);
  for(let i=0;i<3;i++){const E=W.eggs[i];E.w=MU.t;yield* muAsk(i?'c_wig2':'c_wig',['egg'],'egg',12,[['egg',E.p,90]]);E.t=MU.t;muPop();muPeep(3);muSparkle(E.p);muDo(K,'yay');
    yield* muTalk(['c_one','c_two','c_three'][i],.2);muDo(K,'lookdn');}
  yield* muTalk('c_wet',.2);
  muWalk2([[K.px,K.pz],[541.6,-1.75]],[[A.px,A.pz],[540.9,-1.2]],muFaceTo({px:541.6,pz:-1.75},542.6,-3.4),muFaceTo({px:540.9,pz:-1.2},542.6,-3.4),.9);
  MU.shot='c_pen';yield* muTalk('c_grow',.2);yield muWF(()=>!K.rt,5);muDo(K,'lookdn');
  yield* muAsk('c_peep',['peep'],'peep',11);W.chickPeep=MU.t;muPeep(5);muDo(K,'flap');yield* muTalk('c_peeped',.3);muDo(K,'idle');
  yield* muGoOut('c_bye');}

/* ---------- the ball machine ---------- */
function* muExBalls(){const F=MU.F,K=F.K,A=F.A,W=MU.W;W.mrun=false;W.btnT=-9;yield* muComeIn('balls');yield muW(.3);MU.shot='m_wide';yield* muTalk('m_wow',.1);yield muWF(()=>!K.rt,10);
  MU.shot='m_btn';yield* muAsk(null,['push'],'push',14,[['push',W.btnP,90]]);
  W.btnT=MU.t;K.post=muPressPost;muPop();yield muW(.3);W.mrun=true;muChime();yield muW(.7);K.post=null;
  MU.shot='m_lift';muDo(K,'pointup');yield* muTalk('m_up',.6);
  MU.shot='m_wide';muDo(K,'look');yield* muTalk('m_down',.3);yield* muTalk('m_fast',.4);yield* muTalk('m_slow',.4);
  MU.shot='m_spiral';yield* muTalk('m_round',.6);
  MU.shot='m_bell';yield* muAsk('m_bell',['bell'],'bell',11,[['bell',W.bellP,90]]);W.bellT=MU.t;muDing();muDo(K,'yay');yield* muTalk('m_ding',.3);
  MU.shot='m_wide';muDo(K,'look');yield* muTalk('m_why',.4);
  yield* muGoOut('m_bye');}

/* ---------- the butterfly garden ---------- */
function* muExBfly(){const F=MU.F,K=F.K,A=F.A,W=MU.W;W.newF.hide=true;W.chrysT=-9;W.munchT=-9;W.landC=null;W.leaf.visible=false;
  yield* muComeIn('bfly');yield muW(.3);MU.shot='f_wide';muDo(K,'lookup');yield* muTalk('f_wow',.3);yield muWF(()=>!K.rt,10);
  muDo(K,'idle');yield* muTalk('f_slow',.2);
  MU.shot='f_station';muDo(K,'point');yield* muTalk('f_egg',.2);muDo(K,'look');
  yield* muAsk('f_cat',['leaf'],'leaf',12,[['leaf',W.cat.position,90]]);W.munchT=MU.t;W.leaf.visible=true;muPop();yield* muTalk('f_munch',.4);
  yield* muTalk('f_chrys',.3);
  yield* muAsk('f_open',['chrys'],'chrys',12,[['chrys',W.chrysP,90]]);W.chrysT=MU.t;W.newF.hide=false;muChime();muSparkle(W.chrysP);muDo(K,'yay');yield* muTalk('f_out',.6);muDo(K,'lookup');
  yield* muTalk('f_cycle',.3);
  MU.shot='f_kid';let r=yield* muAsk('f_pick',['orange','blue','yellow'],null,12);if(!r)r='orange';W.landC=r;W.landT=MU.t;muDo(K,'lookdn');yield muW(2.0);yield* muTalk('f_'+r,.4);yield* muTalk('f_look',.8);
  W.landC=null;muDo(K,'flap');yield muW(1.4);
  yield* muGoOut('f_bye');}

/* ---------- the big window over the river ---------- */
function* muExRiver(){const F=MU.F,K=F.K,A=F.A,W=MU.W;W.rbOn=[-9,-9,-9];W.rtT=-9;W.mbT=-9;yield* muComeIn('river');yield muW(.3);yield* muTalk('r_wow',.3);yield muWF(()=>!K.rt,10);
  MU.shot='r_view';muDo(K,'look');muSay('r_boats');
  for(let i=0;i<3;i++){yield* muAsk(null,['boat'],'boat',i?9:13,[['boat',W.rboatP[i],100]]);W.rbOn[i]=MU.t;muPop();muDo(K,'pointw');yield* muTalk('n'+(i+1),.1);}
  yield* muTalk('r_boats3',.3);muDo(K,'lookdn');
  MU.shot='r_down';yield* muTalk('r_under',.3);muDo(K,'look');
  W.rtT=MU.t;MU.shot='r_train';yield muW(2.2);yield* muTalk('r_train',.2);
  yield* muAsk('r_wave',['wave'],'wave',10);muDo(K,'wave');muDo(A,'wave');muTramBell();yield* muTalk('r_ding',.6);muDo(K,'look');muDo(A,'idle');
  W.mbT=MU.t;MU.shot='r_boat';yield muW(1.0);yield* muTalk('r_boat',1.2);
  MU.shot='r_view';yield* muGoOut('r_bye');}

/* =====================================================================
   THE ROBOT ROUNDUP (robots, x = 860): a little stage with rows of benches. A museum educator brings out a helper
   robot (it carries blocks and stops when someone steps in its way: sensors), a robot arm (it stacks the blocks) and
   the four-legged robot dog. The child gives the robot dog instructions with big buttons. Nothing has a brand or logo.
   The robot dog walks for real: each foot is planted on the floor and stays there while the body moves over it, then
   swings to the next spot (a walk for steps and turns, a trot to come on stage); the legs reach their feet with IK.
   ===================================================================== */
const MURBG={walk:{off:[.25,.75,0,.5],duty:.72,cyc:.9,lift:.075,v:.6},trot:{off:[0,.5,.5,0],duty:.55,cyc:.56,lift:.07,v:.9}};
const MURBE=[863.2,863.5,863.8,865.2,865.5,865.8];   /* the edges of the steps (the step bridge runs along x at z = -5) */
const MURBLEG=[1,0,3,2];                             /* counting order, left to right on screen (the dog faces us) */
/* the floor under a point: the stage (0.5 m), and the step bridge on it: three steps up, a top, three steps down */
function muRbGround(x,z){const D=MU.W.rdog;if(D&&D.lobby)return 0;let y=.5;if(Math.abs(z+5)<.55&&x>863.2&&x<865.8){const u=x-863.2;y+=u<.9?.1*Math.ceil(u/.3):u<1.7?.3:.1*Math.ceil((2.6-u)/.3);}return y;}
/* never put a foot right on the edge of a step */
function muRbFix(p){if(!MU.W.rdog.lobby&&Math.abs(p.z+5)<.62)for(let i=0;i<6;i++){const e=MURBE[i];if(Math.abs(p.x-e)<.07){p.x=p.x<e?e-.07:e+.07;break;}}p.y=muRbGround(p.x,p.z)+.04;return p;}
function muRbBeep(n){if(muQuiet())return;tone(880,.08,'square',.04);tone(1320,.1,'square',.04,.1);if(n){tone(1175,.08,'square',.04,.24);tone(1760,.14,'square',.035,.34);}}
function muRbBark(){if(muQuiet())return;tone(523,.07,'square',.04);tone(784,.09,'square',.04,.09);tone(659,.12,'square',.035,.2);}
function muRbServo(){if(muQuiet())return;tone(180,.32,'sawtooth',.02);tone(270,.28,'sawtooth',.016,.04);}

/* ---------- the robot dog (front is +z; its left is +x) ---------- */
function muRbDogBuild(W){const G=DCG,Y='#f0c419',K='#1d1f23',Gr='#5d626b',D=W.rdog={root:new THREE.Group(),body:new THREE.Group(),legs:[],x:0,z:0,yaw:0,v:0,w:0,ph:0,gait:'walk',gaitW:'walk',path:null,pi:0,faceT:null,spin:0,spinDir:1,
    sitE:-9,wavE:-9,danE:-9,sitK:0,wavK:0,danK:0,danT0:0,march:false,gF:.5,gB:.5,by:1,beat:-1,legT:[-9,-9,-9,-9],lobby:false,lobId:-1,lobT:0,shown:false};
  D.root.add(D.body);
  const b=[];dcPut(b,G.box,K,0,0,0,.21,.16,.78);
  dcPut(b,G.box,Y,0,.085,.2,.3,.09,.37);dcPut(b,G.box,Y,0,.085,-.2,.3,.09,.37);dcPut(b,G.sph,Y,0,.07,.385,.15,.065,.07);dcPut(b,G.sph,Y,0,.07,-.385,.15,.065,.07);
  dcPut(b,G.box,'#2a2d33',0,.145,-.02,.05,.04,.26);                 /* a handle on top */
  dcPut(b,G.box,K,0,-.005,.44,.2,.12,.08);dcPut(b,G.box,K,0,-.01,-.43,.18,.11,.06);
  /* the camera head: two pairs of round lenses, and little cameras on each side */
  [-1,1].forEach(s=>{[.025,-.03].forEach(y=>{dcPut(b,G.sph,'#0b0d12',s*.055,y,.482,.024,.024,.012);dcPut(b,G.sph,'#8fc0ff',s*.055+.007,y+.007,.492,.006,.006,.004);});
    dcPut(b,G.box,'#2a2d33',s*.112,-.02,.05,.012,.07,.16);dcPut(b,G.sph,'#0b0d12',s*.12,-.02,.08,.008,.018,.018);
    [-1,1].forEach(z=>dcPut(b,G.cyl,Gr,s*.15,-.06,z*.33,.055,.07,.055,0,0,Math.PI/2));});
  dcMesh(b,null,D.body);
  [[1,1],[-1,1],[1,-1],[-1,-1]].forEach(q=>{/* LF, RF, LH, RH */
    const L={H:new THREE.Vector3(q[0]*.17,-.06,q[1]*.33),abd:new THREE.Group(),th:new THREE.Group(),sh:new THREE.Group(),foot:new THREE.Vector3(),st:new THREE.Vector3(),tg:new THREE.Vector3(),sw:false,lp:0};
    L.abd.position.copy(L.H);D.body.add(L.abd);L.abd.add(L.th);
    const t=[];dcPut(t,G.sph,K,0,0,0,.055,.055,.055);dcPut(t,dcTp(.032,.042),K,0,-.15,0,1,.3,1);dcPut(t,G.box,Y,0,-.1,0,.1,.17,.11);dcPut(t,G.sph,Gr,0,-.3,0,.045,.045,.045);dcMesh(t,null,L.th);
    L.sh.position.y=-.3;L.th.add(L.sh);const s=[];dcPut(s,dcTp(.032,.022),K,0,-.15,0,1,.3,1);dcPut(s,G.sph,'#2b2d31',0,-.32,0,.042,.04,.042);dcMesh(s,null,L.sh);
    D.legs.push(L);});
  D.root.traverse(o=>o.frustumCulled=false);W.areas.robots.add(D.root);}
/* where a foot would rest under its hip, tau seconds from now */
function muRbNeutral(D,L,tau,out){const yw=D.yaw+D.w*tau,c=Math.cos(yw),s=Math.sin(yw),px=D.x+Math.sin(D.yaw)*D.v*tau,pz=D.z+Math.cos(D.yaw)*D.v*tau,hx=L.H.x*1.08,hz=L.H.z;
  out.x=px+c*hx+s*hz;out.z=pz-s*hx+c*hz;return muRbFix(out);}
function muRbDogPlace(x,z,yaw){const D=MU.W.rdog,G2=MURBG[D.gaitW||'walk'];D.gait=D.gaitW||'walk';D.x=x;D.z=z;D.yaw=yaw;D.v=D.w=0;D.path=null;D.faceT=null;D.spin=0;D.sitE=D.wavE=D.danE=-9;D.sitK=D.wavK=D.danK=0;D.march=false;
  D.ph=0;D.gF=D.gB=muRbGround(x,z);D.legT.fill(-9);D.legs.forEach((L,i)=>{muRbNeutral(D,L,0,L.foot);L.sw=false;L.lp=G2.off[i]%1;});}
function muRbGo(pts,gait,face){const D=MU.W.rdog;D.path=pts;D.pi=0;if(gait)D.gaitW=gait;D.faceT=face==null?null:face;}
function muRbBusy(){const D=MU.W.rdog;return !!D.path||D.faceT!=null||D.spin>0;}
function muRbDogUpd(dt){const D=MU.W.rdog,t=MU.t;if(!D.root.visible||!D.root.parent||!D.root.parent.visible||dt<=0)return;
  /* where to go: follow the path (turning on the spot first if it must face a new way), spin, or turn to face */
  let vt=0,wt=0;const GT=MURBG[D.gait];
  if(D.path){const p=D.path[D.pi],dx=p[0]-D.x,dz=p[1]-D.z,d=Math.hypot(dx,dz),last=D.pi===D.path.length-1;
    if(d<(last?.04:.3)){if(last)D.path=null;else D.pi++;}
    else{const e=muWrap(Math.atan2(dx,dz)-D.yaw);if(Math.abs(e)>.6&&D.v<.15)wt=Math.sign(e)*Math.min(1.1,Math.abs(e)*2.5);else{wt=clamp(e*2.8,-1.1,1.1);vt=GT.v*Math.min(1,d/.5+.15)*Math.max(0,Math.cos(e));}}}
  if(!D.path){if(D.spin>0){wt=D.spinDir*Math.min(1.3,.35+D.spin*1.2);D.spin=Math.max(0,D.spin-Math.abs(D.w)*dt);}
    else if(D.faceT!=null){const e=muWrap(D.faceT-D.yaw);if(Math.abs(e)<.03&&Math.abs(D.w)<.08)D.faceT=null;else wt=clamp(e*2.6,-1.1,1.1);}}
  D.v+=(vt-D.v)*(1-Math.exp(-dt/.35));D.w+=(wt-D.w)*(1-Math.exp(-dt/.25));
  D.yaw+=D.w*dt;D.x+=Math.sin(D.yaw)*D.v*dt;D.z+=Math.cos(D.yaw)*D.v*dt;
  const kk=1-Math.exp(-dt/.35);D.sitK+=((t<D.sitE?1:0)-D.sitK)*kk;D.wavK+=((t<D.wavE?1:0)-D.wavK)*kk;D.danK+=((t<D.danE?1:0)-D.danK)*kk;D.march=t<D.danE;
  /* the legs: a gait clock; each foot stays planted through its stance, then swings to where its hip will be */
  const moving=Math.abs(D.v)>.03||Math.abs(D.w)>.06||D.march;let swing=false,off=false;
  for(let i=0;i<4;i++){const L=D.legs[i];if(L.sw){swing=true;continue;}if(i===1&&D.wavK>.02)continue;muRbNeutral(D,L,0,muV);if(Math.hypot(muV.x-L.foot.x,muV.z-L.foot.z)>.035||Math.abs(muV.y-L.foot.y)>.02)off=true;}
  if(!swing&&D.gaitW!==D.gait){D.gait=D.gaitW;const G3=MURBG[D.gait];for(let i=0;i<4;i++)D.legs[i].lp=(D.ph+G3.off[i])%1;}
  const G2=MURBG[D.gait],Ts=G2.duty*G2.cyc,Tw=(1-G2.duty)*G2.cyc;
  if(moving||swing||off)D.ph+=dt/G2.cyc;
  for(let i=0;i<4;i++){const L=D.legs[i],p=(D.ph+G2.off[i])%1,lp=L.lp;L.lp=p;
    if(L.sw){if(p<G2.duty||p<lp){L.sw=false;L.foot.copy(L.tg);}
      else{const s=(p-G2.duty)/(1-G2.duty);muRbNeutral(D,L,(1-s)*Tw+Ts*.5,L.tg);const sh=ss(.12,.95,s),up=L.tg.y-L.st.y;
        L.foot.x=muL(L.st.x,L.tg.x,sh);L.foot.z=muL(L.st.z,L.tg.z,sh);L.foot.y=(up>=0?muL(L.st.y,L.tg.y,ss(0,.55,s)):muL(L.st.y,L.tg.y,ss(.45,1,s)))+Math.sin(Math.PI*s)*(G2.lift+Math.abs(up)*.6);}}
    else if(!(i===1&&D.wavK>.02)&&((lp<G2.duty&&p>=G2.duty)||(p<lp&&p>=G2.duty))){muRbNeutral(D,L,Tw+Ts*.5,muV);
      if(moving||Math.hypot(muV.x-L.foot.x,muV.z-L.foot.z)>.035||Math.abs(muV.y-L.foot.y)>.02){L.sw=true;L.st.copy(L.foot);L.tg.copy(muV);}}}
  /* the body: level with the floor under its hips; sitting, waving and dancing lean it */
  const c=Math.cos(D.yaw),s=Math.sin(D.yaw),ke=1-Math.exp(-dt/.3);D.gF+=(muRbGround(D.x+s*.33,D.z+c*.33)-D.gF)*ke;D.gB+=(muRbGround(D.x-s*.33,D.z-c*.33)-D.gB)*ke;
  let by=(D.gF+D.gB)/2+.58,pit=-Math.atan2(D.gF-D.gB,.66),rol=0,yo=0,ox=0,oz=0;
  if(moving&&!D.march)by+=.008*Math.sin(D.ph*Math.PI*4);
  const sk=ss(0,1,D.sitK),wk=ss(0,1,D.wavK);by-=.16*sk;pit-=.40*sk;oz-=.06*sk;ox+=.035*wk;oz-=.05*wk;by-=.03*wk;pit-=.14*wk;
  if(D.danK>.001){const bt=(t-D.danT0)*2.2*Math.PI;by+=D.danK*(.035*Math.abs(Math.sin(bt))-.03);rol+=D.danK*.12*Math.sin(bt*.5);yo+=D.danK*.22*Math.sin(bt*.25);pit+=D.danK*.06*Math.sin(bt);}
  D.by=by;D.root.position.set(D.x,0,D.z);D.root.rotation.y=D.yaw;D.body.position.set(ox,by,oz);D.body.rotation.set(pit,yo,rol,'YXZ');D.root.updateMatrixWorld(true);
  /* each leg reaches its foot: hip out to the side, then thigh and shin (the knee bends backward) */
  muM.copy(D.body.matrixWorld).invert();
  for(let i=0;i<4;i++){const L=D.legs[i];muV.copy(L.foot);
    const lu=t-D.legT[i];if(lu>=0&&lu<.7&&!L.sw)muV.y+=.07*Math.sin(Math.PI*lu/.7);
    if(i===1&&D.wavK>.001){muV2.set(-.17,.07+.06*Math.sin(t*7),.55+.03*Math.cos(t*7));D.body.localToWorld(muV2);muV.lerp(muV2,wk);}
    muV.applyMatrix4(muM).sub(L.H);
    const phi=clamp(Math.atan2(muV.x,Math.max(.05,-muV.y)),-.6,.6);L.abd.rotation.z=phi;
    const r=muV.x*Math.sin(phi)-muV.y*Math.cos(phi),dz=muV.z,Dd=clamp(Math.hypot(r,dz),.05,.615),a=Math.atan2(-dz,r);
    const al=Math.acos(clamp((.09+Dd*Dd-.1024)/(.6*Dd),-1,1)),be=Math.acos(clamp((.09+.1024-Dd*Dd)/.192,-1,1));
    L.th.rotation.x=a+al;L.sh.rotation.x=-(Math.PI-be);}
  /* a little robot dance tune on the beat */
  if(t<D.danE&&MU.area==='robots'){const bi=Math.floor((t-D.danT0)*2.2);if(bi!==D.beat){D.beat=bi;if(!muQuiet()){const n=[262,330,392,330,294,349,440,349][bi&7];tone(n,.16,'square',.03);tone(n/2,.22,'triangle',.07);if(bi&1)puff(.06,.05,4200);}}}}

/* ---------- the helper robot: a box on wheels with a tray, a face screen and a spinning sensor (front is +z) ---------- */
function muRbBotBuild(W,g){const G=DCG,B=W.rbot={g:new THREE.Group(),x:0,z:0,yaw:0,v:0,w:0,vmax:.6,path:null,pi:0,watch:false,stopped:false,roll:0,beepT:-9,lc:-1,hp:new THREE.Vector3(),blocks:[],wh:[]};
  const b=[];dcPut(b,G.box,'#3a3f48',0,.14,0,.5,.12,.6);dcPut(b,G.box,'#eef0f2',0,.38,0,.48,.38,.56);dcPut(b,G.box,'#16181d',0,.4,.29,.36,.2,.04);
  dcPut(b,G.box,'#cfd3d8',0,.58,0,.5,.04,.58);[-1,1].forEach(s=>{dcPut(b,G.box,'#b8bec6',s*.26,.62,0,.03,.06,.6);dcPut(b,G.box,'#b8bec6',0,.62,s*.3,.55,.06,.03);});
  dcPut(b,G.cyl,'#3a3f48',0,.76,-.24,.022,.3,.022);dcMesh(b,null,B.g);
  const p=[];dcPut(p,G.cyl,'#22252b',0,0,0,.07,.05,.07);dcPut(p,G.box,'#5fe0ff',.066,0,0,.012,.022,.03);B.puck=dcMesh(p,null,B.g);B.puck.position.set(0,.935,-.24);
  const e=[];[-1,1].forEach(s=>dcPut(e,G.sph,'#62f0ff',s*.085,0,0,.05,.055,.012));B.eyes=dcMesh(e,DCG.glow,B.g);B.eyes.position.set(0,.41,.312);
  B.lightM=new THREE.MeshBasicMaterial({color:0x35d46a});B.light=new THREE.Mesh(new THREE.BoxGeometry(.36,.03,.03),B.lightM);B.light.position.set(0,.235,.29);B.g.add(B.light);
  [.2,-.2].forEach(z=>{const w=[];[-1,1].forEach(s=>{dcPut(w,G.cyl,'#1b1c1f',s*.27,0,0,.08,.05,.08,0,0,Math.PI/2);dcPut(w,G.box,'#a8aeb6',s*.3,0,0,.012,.13,.025);});const m=dcMesh(w,null,B.g);m.position.set(0,.08,z);B.wh.push(m);});
  ['#e8463a','#ffd23f','#2f6fe0'].forEach(c=>{const q=[];dcPut(q,G.box,c,0,0,0,.1,.1,.1);B.blocks.push(dcMesh(q,null,B.g));});
  B.g.traverse(o=>o.frustumCulled=false);g.add(B.g);}
function muRbBotPlace(x,z,yaw){const B=MU.W.rbot;B.x=x;B.z=z;B.yaw=yaw;B.v=B.w=0;B.path=null;B.watch=false;B.stopped=false;B.vmax=.6;B.g.position.set(x,.5,z);B.g.rotation.y=yaw;}
function muRbBotUpd(dt){const B=MU.W.rbot,t=MU.t;if(!B.g.visible)return;let vt=0,wt=0;B.stopped=false;
  if(B.path){const p=B.path[B.pi],dx=p[0]-B.x,dz=p[1]-B.z,d=Math.hypot(dx,dz),last=B.pi===B.path.length-1;
    if(d<(last?.03:.08)){if(last)B.path=null;else B.pi++;}
    else{const e=muWrap(Math.atan2(dx,dz)-B.yaw);if(Math.abs(e)>.25)wt=Math.sign(e)*Math.min(2.0,Math.abs(e)*4+.3);else{wt=e*4;vt=B.vmax*Math.min(1,d/.35+.12);}
      /* its sensors: someone standing just ahead makes it stop and wait */
      if(B.watch){const S=MU.F.S,sx=S.px-B.x,sz=S.pz-B.z,ah=sx*Math.sin(B.yaw)+sz*Math.cos(B.yaw),lat=Math.abs(sx*Math.cos(B.yaw)-sz*Math.sin(B.yaw));if(ah>0&&ah<1.05&&lat<.55){vt=0;wt=0;B.stopped=true;}}}}
  B.v+=(vt-B.v)*(1-Math.exp(-dt/(vt<B.v?.18:.4)));B.w+=(wt-B.w)*(1-Math.exp(-dt/.15));B.yaw+=B.w*dt;B.x+=Math.sin(B.yaw)*B.v*dt;B.z+=Math.cos(B.yaw)*B.v*dt;
  B.g.position.set(B.x,.5+.003*Math.abs(Math.sin(t*11))*Math.min(1,B.v*3),B.z);B.g.rotation.y=B.yaw;B.roll+=B.v*dt/.08;B.wh[0].rotation.x=B.wh[1].rotation.x=B.roll;
  B.puck.rotation.y+=dt*7;const bu=t-B.beepT;B.eyes.scale.y=bu>=0&&bu<1.2?(.4+.6*Math.abs(Math.cos(bu*9))):((t%3.3)<.13?.15:1);
  const lc=B.stopped?1:bu>=0&&bu<1.2&&((bu*6)|0)%2?2:0;if(lc!==B.lc){B.lc=lc;B.lightM.color.setHex(lc===1?0xffb020:lc===2?0x5fe0ff:0x35d46a);}
  B.hp.set(B.x,1.0,B.z);if(!B.path&&B.x>868.8)B.g.visible=false;}

/* ---------- the robot arm on its table: turret, upper arm, forearm, a gripper that always points down ---------- */
function muRbArmBuild(W,g){const G=DCG,R=W.rarm={base:new THREE.Vector3(858.3,1.22,-6.1),tip:new THREE.Vector3(),from:new THREE.Vector3(),pick:new THREE.Vector3(),drop:new THREE.Vector3(),hp:new THREE.Vector3(),task:false,t0:-9,i:0,open:1,blk:null,held:false};
  R.tu=new THREE.Group();R.tu.position.copy(R.base);g.add(R.tu);
  const t=[];dcPut(t,G.cyl,'#e8742a',0,.07,0,.085,.14,.085);dcPut(t,G.cyl,'#2f333a',0,.2,0,.065,.17,.065,0,0,Math.PI/2);dcMesh(t,null,R.tu);
  R.up=new THREE.Group();R.up.position.y=.2;R.tu.add(R.up);const u=[];dcPut(u,G.box,'#e8742a',0,0,.25,.08,.09,.44);dcPut(u,G.cyl,'#2f333a',0,0,.5,.055,.13,.055,0,0,Math.PI/2);dcMesh(u,null,R.up);
  R.fo=new THREE.Group();R.fo.position.z=.5;R.up.add(R.fo);const f=[];dcPut(f,G.box,'#f08a3c',0,0,.22,.065,.07,.4);dcPut(f,G.cyl,'#2f333a',0,0,.45,.042,.1,.042,0,0,Math.PI/2);dcMesh(f,null,R.fo);
  R.wr=new THREE.Group();R.wr.position.z=.45;R.fo.add(R.wr);const w=[];dcPut(w,G.cyl,'#2f333a',0,-.03,0,.03,.06,.03);dcPut(w,G.box,'#3a3f48',0,-.075,0,.17,.04,.05);dcMesh(w,null,R.wr);
  R.f=[1,-1].map(s=>{const q=[];dcPut(q,G.box,'#24272c',0,0,0,.018,.1,.04);const m=dcMesh(q,null,R.wr);m.position.set(s*.095,-.14,0);return m;});
  R.tu.traverse(o=>o.frustumCulled=false);}
function muRbArmIK(T){const R=MU.W.rarm,B=R.base,wx=T.x,wy=T.y+.14,wz=T.z;R.tu.rotation.y=Math.atan2(wx-B.x,wz-B.z);
  const r=Math.hypot(wx-B.x,wz-B.z),h=wy-(B.y+.2),Dd=clamp(Math.hypot(r,h),.12,.93),ph=Math.atan2(h,r);
  const al=Math.acos(clamp((.25+Dd*Dd-.2025)/(Dd),-1,1)),be=Math.acos(clamp((.25+.2025-Dd*Dd)/.45,-1,1)),el=ph+al;
  R.up.rotation.x=-el;R.fo.rotation.x=Math.PI-be;R.wr.rotation.x=el-(Math.PI-be);
  const o=.06+.035*R.open;R.f[0].position.x=o;R.f[1].position.x=-o;}
/* swing round the base (not through it) from a to b */
function muRbCyl(a,ao,b,bo,k,out){const B=MU.W.rarm.base,a1=Math.atan2(a.x-B.x,a.z-B.z),a2=Math.atan2(b.x-B.x,b.z-B.z),r1=Math.hypot(a.x-B.x,a.z-B.z),r2=Math.hypot(b.x-B.x,b.z-B.z),an=a1+muWrap(a2-a1)*k,r=muL(r1,r2,k);
  return out.set(B.x+Math.sin(an)*r,muL(a.y+ao,b.y+bo,k)+Math.sin(k*Math.PI)*.06,B.z+Math.cos(an)*r);}
function muRbPick(i){const W=MU.W,R=W.rarm;R.i=i;R.blk=W.rbot.blocks[i];R.blk.getWorldPosition(R.pick);R.drop.set(857.95,1.272+i*.102,-6.35);R.from.copy(R.tip);R.t0=MU.t;R.task=true;R.held=false;}
function muRbArmUpd(dt){const R=MU.W.rarm,t=MU.t;if(!R.task)return;const u=(t-R.t0)/.8,P=R.pick,Q=R.drop,T=R.tip,up=.2;let open=1;
  if(u<.7)muRbCyl(R.from,0,P,up,ss(0,.7,u),T);
  else if(u<1.0)T.set(P.x,P.y+up*(1-ss(.7,1,u)),P.z);
  else if(u<1.25){T.copy(P);open=1-ss(1,1.25,u);}
  else if(u<1.55){T.set(P.x,P.y+up*ss(1.25,1.55,u),P.z);open=0;}
  else if(u<2.35){muRbCyl(P,up,Q,up,ss(1.55,2.35,u),T);open=0;}
  else if(u<2.7){T.set(Q.x,Q.y+up*(1-ss(2.35,2.7,u)),Q.z);open=0;}
  else if(u<2.9){T.copy(Q);open=ss(2.7,2.9,u);}
  else if(u<3.3)T.set(Q.x,Q.y+up*ss(2.9,3.3,u),Q.z);
  else{R.task=false;T.set(Q.x,Q.y+up,Q.z);}
  if(u>=1.25&&!R.held){R.held=true;MU.W.areas.robots.attach(R.blk);R.blk.rotation.set(0,0,0);}
  if(R.held)R.blk.position.copy(u<2.75?T:Q);
  R.open=open;muRbArmIK(T);}

/* ---------- the room: stage, step bridge, wings, benches, stage lights ---------- */
function muRbBackTex(){return muWallTex(20,9,'#1b2140',(c,cw,ch,pp,ph)=>{for(let x=0;x<cw;x+=pp*.5){c.fillStyle=((x/(pp*.5))|0)%2?'rgba(0,0,0,.2)':'rgba(255,255,255,.05)';c.fillRect(x,0,pp*.5,ch);}
    const g=c.createLinearGradient(0,0,0,ch);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(.6,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,cw,ch);
    const sx=cw/2,sy=ch-5.4*ph,bw=9.6*pp,bh=1.7*ph;c.fillStyle='#10131f';c.fillRect(sx-bw/2,sy-bh/2,bw,bh);c.strokeStyle='#ffd23f';c.lineWidth=4;c.strokeRect(sx-bw/2+6,sy-bh/2+6,bw-12,bh-12);
    c.fillStyle='#fff3c2';for(let i=0;i<=24;i++){const x=sx-bw/2+i*bw/24;[sy-bh/2+2,sy+bh/2-2].forEach(y=>{c.beginPath();c.arc(x,y,3.5,0,7);c.fill();});}
    c.fillStyle='#ffd23f';c.font='900 '+(.95*ph|0)+'px "Baloo 2",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('ROBOT ROUNDUP',sx,sy+3);
    /* gears on both sides of the sign */
    [[sx-bw/2-1.3*pp,sy,.8,'#3f8fd8'],[sx-bw/2-2.4*pp,sy+.7*ph,.5,'#e8742a'],[sx+bw/2+1.3*pp,sy,.8,'#3f8fd8'],[sx+bw/2+2.4*pp,sy-.7*ph,.5,'#27a35a']].forEach(q=>{const r=q[2]*ph;c.fillStyle=q[3];c.beginPath();
      for(let k=0;k<24;k++){const a=k/24*6.2832,rr=k%2?r:r*1.22;c.lineTo(q[0]+Math.cos(a)*rr,q[1]+Math.sin(a)*rr);}c.fill();c.fillStyle='#1b2140';c.beginPath();c.arc(q[0],q[1],r*.35,0,7);c.fill();});},'#11131c');}
function muRbSideTex(left){return muWallTex(20,9,'#262b3c',(c,cw,ch,pp,ph)=>{c.fillStyle='rgba(255,255,255,.035)';for(let x=0;x<cw;x+=pp*1.2)c.fillRect(x,0,pp*1.1,ch);
    const poster=(z,draw)=>{const x=(left?10-z:z+10)*pp,y=ch-3.4*ph,w=1.6*pp,h=2.0*ph;c.fillStyle='#f4efe2';c.fillRect(x-w/2,y-h/2,w,h);c.fillStyle='#2a4d8f';c.fillRect(x-w/2,y-h/2,w,.3*ph);draw(x,y+.15*ph,ph);};
    const bot=(x,y,s)=>{c.fillStyle='#9aa4b4';c.fillRect(x-.35*s,y-.2*s,.7*s,.6*s);c.fillRect(x-.25*s,y-.62*s,.5*s,.36*s);c.fillStyle='#62d0ff';c.beginPath();c.arc(x-.1*s,y-.45*s,.06*s,0,7);c.arc(x+.1*s,y-.45*s,.06*s,0,7);c.fill();
      c.fillStyle='#e8463a';c.beginPath();c.arc(x,y-.72*s,.06*s,0,7);c.fill();c.fillStyle='#333';c.beginPath();c.arc(x-.25*s,y+.45*s,.1*s,0,7);c.arc(x+.25*s,y+.45*s,.1*s,0,7);c.fill();};
    const rover=(x,y,s)=>{c.fillStyle='#c98a4a';c.fillRect(x-.7*s,y+.35*s,1.4*s,.25*s);c.fillStyle='#e8e4da';c.fillRect(x-.4*s,y-.05*s,.8*s,.3*s);c.fillStyle='#333';[-.45,0,.45].forEach(k=>{c.beginPath();c.arc(x+k*s,y+.32*s,.12*s,0,7);c.fill();});
      c.fillStyle='#9aa4b4';c.fillRect(x+.2*s,y-.5*s,.06*s,.45*s);c.fillRect(x+.1*s,y-.55*s,.3*s,.1*s);};
    const arm=(x,y,s)=>{c.strokeStyle='#e8742a';c.lineWidth=.12*s;c.lineCap='round';c.beginPath();c.moveTo(x-.3*s,y+.5*s);c.lineTo(x-.15*s,y-.2*s);c.lineTo(x+.35*s,y-.05*s);c.stroke();c.fillStyle='#333';c.fillRect(x-.5*s,y+.5*s,.4*s,.1*s);c.fillStyle='#2f6fe0';c.fillRect(x+.28*s,y+.3*s,.16*s,.16*s);};
    if(left){muDoorPaint(c,(10-.45)*pp,cw,ch,ph,'#3a4058');poster(5,bot);poster(-1.2,rover);}else{poster(-1.2,arm);poster(4.5,bot);}});}
function muRbStageTex(){return cvs(1024,512,(c,w,h)=>{const X=x=>(x-849.8)/20.4*w,Z=z=>(z+10.2)/7.2*h;c.fillStyle='#3b3530';c.fillRect(0,0,w,h);const r=muRng(61);
  for(let z=-10.2;z<-3;z+=.15){const y=Z(z);c.fillStyle=['#423a33','#3a332d','#463e36'][(r()*3)|0];c.fillRect(0,y,w,Z(z+.15)-y-1);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,Z(z+.15)-1,w,1);for(let k=0;k<5;k++)c.fillRect(r()*w,y,1,Z(z+.15)-y);}
  muNoise(c,w,h,2500,.05,8);
  [[855.5,-5.8],[860,-6.2],[864.5,-5.8]].forEach(q=>{c.save();c.translate(X(q[0]),Z(q[1]));c.scale(1,(h/7.2)/(w/20.4));const g=c.createRadialGradient(0,0,4,0,0,1.7*w/20.4);g.addColorStop(0,'rgba(255,236,196,.42)');g.addColorStop(.6,'rgba(255,226,170,.16)');g.addColorStop(1,'rgba(255,220,160,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,1.7*w/20.4,0,7);c.fill();c.restore();});
  c.fillStyle='#ffd23f';c.fillRect(0,h-5,w,5);});}
function muRbFrontTex(){return cvs(1024,32,(c,w,h)=>{c.fillStyle='#181b26';c.fillRect(0,0,w,h);c.fillStyle='#ffd23f';c.fillRect(0,0,w,3);c.fillStyle='rgba(255,240,200,.85)';for(let x=20;x<w;x+=50){c.beginPath();c.arc(x,h*.55,3,0,7);c.fill();}});}
/* soft light beams from the stage lights (one mesh; brighter near the lamp) */
function muRbBeams(g,list){const pos=[],uv=[];list.forEach(q=>{const a=muV4.set(q[0],q[1],q[2]),b=muV5.set(q[3],q[4],q[5]),L=a.distanceTo(b),cg=new THREE.CylinderGeometry(.14,q[6],L,20,1,true),c=cg.toNonIndexed();cg.dispose();
    muQ.setFromUnitVectors(muV.set(0,1,0),muV2.copy(a).sub(b).normalize());muM.compose(muV3.copy(a).add(b).multiplyScalar(.5),muQ,muSc.set(1,1,1));c.applyMatrix4(muM);
    const P=c.attributes.position.array,U=c.attributes.uv.array;for(let i=0;i<P.length;i++)pos.push(P[i]);for(let i=0;i<U.length;i++)uv.push(U[i]);c.dispose();});
  const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G2.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G2.computeBoundingSphere();
  const t=cvs(8,128,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.45,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,.04)');c.fillStyle=gr;c.fillRect(0,0,w,h);});
  const m=new THREE.Mesh(G2,new THREE.MeshBasicMaterial({map:t,color:0xffe6c0,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.renderOrder=15;g.add(m);return m;}
function muBuildRobots(W){const g=W.areas.robots=new THREE.Group();W.scene.add(g);const G=DCG,cx=MURC.robots,w=20,d=20,h=9;
  muRoom(g,cx,0,w,d,h,{floor:rep(muCarpetTex('#2b2f40','#23273a'),10,10),back:muRbBackTex(),left:muRbSideTex(true),right:muRbSideTex(false),front:muWallTex(w,h,'#262a38'),ceilC:'#14161d'});
  muLights(g,cx,4.5,h,3,2,5,3,1.0,1.0);
  /* the stage: only its top and front are drawn (its ends and back go into the walls) */
  {const sg=new THREE.BoxGeometry(20.4,.5,7.2);sg.clearGroups();sg.addGroup(12,6,0);sg.addGroup(24,6,1);const m=new THREE.Mesh(sg,[muStd({map:muRbStageTex(),roughness:.6}),muStd({map:muRbFrontTex(),roughness:.8})]);m.position.set(cx,.25,-6.6);g.add(m);}
  const b=[];
  /* the step bridge (each step sinks into the one below, so no faces touch) */
  [[2.6,.525,'#8a909a'],[2.0,.625,'#9aa0aa'],[1.4,.725,'#aab0ba']].forEach(q=>dcPut(b,G.box,q[2],864.5,q[1],-5,q[0],.15,1.1));
  /* the wings (a flat each side, so robots can wait out of sight) */
  [[868.95,-4.4],[851.05,-4.4],[868.95,-6.0],[851.05,-6.0]].forEach(q=>{dcPut(b,G.box,'#232838',q[0],2.1,q[1],2.1,3.2,.1);dcPut(b,G.box,'#ffd23f',q[0],3.72,q[1],2.1,.06,.14);});
  /* the robot arm's table */
  dcPut(b,G.box,'#5a6170',858.1,1.2,-6.3,.8,.04,.7);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(q=>dcPut(b,G.box,'#3a3f48',858.1+q[0]*.36,.84,-6.3+q[1]*.31,.04,.68,.04));dcPut(b,G.cyl,'#3a3f48',858.3,1.235,-6.1,.11,.03,.11);
  /* benches: three rows, seat top at 0.45 m */
  [2.0,3.4,4.8].forEach(z=>{dcPut(b,G.box,'#8a6440',cx,.41,z-.1,15.6,.08,.42);dcPut(b,G.box,'#7a5636',cx,.72,z+.2,15.6,.36,.05,-.12,0,0);
    for(let x=cx-7.4;x<=cx+7.41;x+=2.6)dcPut(b,G.box,'#2a2a2e',x,.185,z-.05,.06,.37,.4);});
  /* the light bar over the front of the stage, with its lamps */
  dcPut(b,G.box,'#2a2a2e',cx,8.35,-1.5,17,.1,.1);[853,867].forEach(x=>dcPut(b,G.cyl,'#2a2a2e',x,8.68,-1.5,.02,.66,.02));
  const L=[[855.5,-5.8],[860,-6.2],[864.5,-5.8]],gl=[];
  L.forEach(q=>{const dx=0,dy=-(8.2-.5),dz=q[1]+1.5,n=Math.hypot(dy,dz),ax=Math.atan2(-dz,-dy);dcPut(b,G.cyl,'#1a1a1d',q[0],8.2,-1.5,.15,.32,.15,ax,0,0);dcPut(gl,G.cyl,'#fff2d0',q[0],8.2+dy/n*.165,-1.5+dz/n*.165,.125,.012,.125,ax,0,0);});
  dcMesh(b,null,g);dcMesh(gl,DCG.glow,g);
  W.rbBeam=muRbBeams(g,L.map(q=>{const dy=-(8.2-.5),dz=q[1]+1.5,n=Math.hypot(dy,dz);return [q[0],8.2+dy/n*.2,-1.5+dz/n*.2,q[0],.5,q[1],1.35];}));
  W.rbLit=0;W.rbLitK=0;
  muRbDogBuild(W);muRbBotBuild(W,g);muRbArmBuild(W,g);}
/* lights up when the show starts; each frame: the robots */
function muRbUpd(dt){const W=MU.W;W.rbLitK+=(W.rbLit-W.rbLitK)*(1-Math.exp(-dt/.8));const k=W.rbLitK;W.p1.intensity=muL(.5,2.3,k);W.hemi.intensity=muL(.5,.36,k);W.rbBeam.material.opacity=.14*k;
  muRbBotUpd(dt);muRbArmUpd(dt);if(W.rdog.shown)muRbDogUpd(dt);}
/* the robot dog trots across the lobby once, the first time the family comes in */
function muRbLobby(dt){const W=MU.W,D=W.rdog;if(!D)return;
  if(MU.seg!=='lobby'){if(D.lobby){D.lobby=false;D.root.visible=false;W.areas.robots.add(D.root);}return;}
  if(D.lobId!==MU.id){D.lobId=MU.id;D.lobby=true;W.areas.lobby.add(D.root);D.root.visible=false;D.gaitW='trot';muRbDogPlace(MUDX(7),-9.5,0);D.lobT=MU.t+1.2;}
  if(!D.lobby)return;
  if(!D.root.visible&&MU.t>=D.lobT&&MU.t<D.lobT+1){D.root.visible=true;muRbGo([[MUDX(7)-.6,-7.0],[198,-6.6],[MUDX(1)+.3,-8.0],[MUDX(1),-9.35]],'trot');muRbBark();}
  if(D.root.visible){muRbDogUpd(dt);if(!D.path){D.root.visible=false;D.lobby=false;W.areas.robots.add(D.root);}}}
function muRbReset(){const W=MU.W,D=W.rdog,B=W.rbot,R=W.rarm;W.areas.robots.add(D.root);D.lobby=false;D.shown=false;D.root.visible=false;D.gaitW='trot';muRbDogPlace(850.6,-5.1,Math.PI/2);
  B.g.visible=false;muRbBotPlace(869.5,-5.0,-Math.PI/2);B.beepT=-9;B.blocks.forEach((m,i)=>{B.g.add(m);m.position.set(.15,.65,-.15+i*.15);m.rotation.set(0,0,0);});
  R.task=false;R.held=false;R.open=1;R.tip.set(858.15,1.62,-6.3);R.from.copy(R.tip);muRbArmIK(R.tip);W.rbLit=0;W.rbLitK=0;}
/* the camera for each moment of the show */
function muRbShot(s,P,L,tp){const W=MU.W,D=W.rdog,B=W.rbot,S=MU.F.S;
  switch(s){
  case 'rb_in':P.set(866.6,tp(2.0,2.3),tp(6.4,9.0));L.set(858.6,1.0,-1.2);break;
  case 'rb_kid':P.set(859.8,tp(1.3,1.4),tp(-.5,-1.2));L.set(859.6,.95,2.2);break;
  case 'rb_wide':P.set(860.3,tp(2.1,2.5),tp(5.8,9.6));L.set(860.2,tp(1.4,1.8),-5.2);break;
  case 'rb_pres':P.set(tp(857.4,856.8),tp(1.6,1.75),tp(-.4,.9));L.set(S.px,1.45,S.pz);break;
  case 'rb_bot':P.set(B.x+tp(.4,.3),tp(1.55,1.7),Math.max(B.z,-5)+tp(3.4,4.6));L.set(B.x,.95,B.z);break;
  case 'rb_stop':{const mx=(B.x+S.px)/2;P.set(mx,tp(1.5,1.9),tp(.2,2.7));L.set(mx,tp(1.05,1.0),-3.7);break;}
  case 'rb_arm':P.set(tp(859.8,859.3),tp(1.85,2.05),tp(-3.6,-2.4));L.set(858.5,1.3,-6.15);break;
  case 'rb_dog':P.set(D.x+tp(.6,.35),tp(1.3,1.45),Math.max(D.z,-5.4)+tp(3.0,4.4));L.set(D.x,D.by-.15,D.z);break;
  case 'rb_dogC':P.set(D.x+tp(.8,.5),tp(1.0,1.15),D.z+tp(1.9,2.8));L.set(D.x,D.by-.3,D.z);break;
  case 'rb_steps':P.set(muL(864.5,D.x,.5),tp(1.5,1.65),tp(-1.2,.4));L.set(D.x,D.by-.15,-5.0);break;
  default:P.set(860.3,2.1,5.8);L.set(860.2,1.4,-5.2);}}
/* ---------- the show ---------- */
const MURBF=.5;   /* when the robot dog faces us it turns a little toward the camera (a three-quarter view) */
function* muExRobots(){const F=MU.F,K=F.K,A=F.A,S=F.S,W=MU.W,D=W.rdog,B=W.rbot,R=W.rarm;muRbReset();
  yield* muComeIn('robots');yield muW(.3);yield* muTalk('rb_wow',.1);yield muWF(()=>!K.rt,14);
  MU.handsOn=false;muDo(K,'sit');muDo(A,'sit');K.gyT=.2;MU.shot='rb_kid';yield muW(1.2);
  W.rbLit=1;MU.shot='rb_pres';S.yawT=S.face=muFaceTo(S,860,2);muDo(S,'wave');yield* muTalk('rb_hi',.1);muDo(S,'idle');
  /* while she talks, she walks into the robot's lane and the helper robot rolls out */
  MU.shot='rb_wide';muWalk(S,[[S.px,S.pz],[862.3,-3.62]],.95,Math.PI/2);B.g.visible=true;B.path=[[866.8,-5.0],[866.6,-3.6],[865.6,-3.6]];B.pi=0;
  yield* muTalk('rb_what',.1);
  MU.shot='rb_bot';muRbBeep();yield* muTalk('rb_cart',.1);yield muWF(()=>!B.path&&!S.rt,8);
  MU.shot='rb_stop';muDo(S,'pointup');B.path=[[859.2,-3.6],[859.2,-6.1]];B.pi=0;B.watch=true;yield* muTalk('rb_watch',.1);muDo(S,'idle');
  yield muWF(()=>B.stopped,8);muRbBeep();yield muW(.4);muDo(S,'yay');muDo(K,'sitclap');yield* muTalk('rb_stopped',.1);muDo(S,'idle');muDo(K,'sit');
  muWalk(S,[[S.px,S.pz],[862.5,-4.95]],.9,muFace(862.5,-4.95,[860,2]));yield muW(1.0);B.watch=false;
  /* the robot arm stacks the blocks the helper robot brought */
  yield muWF(()=>!B.path,10);B.beepT=MU.t;muRbBeep(1);
  MU.shot='rb_arm';muWalk(S,[[S.px,S.pz],[860.4,-4.3],[856.6,-4.45]],1.0,muFace(856.6,-4.45,[858.1,-6.2]));B.blocks[0].getWorldPosition(R.hp);
  yield* muAsk('rb_arm',['stack'],'stack',14,[['stack',R.hp,110]]);
  for(let i=0;i<3;i++){muRbPick(i);muRbServo();yield muW(2.3);muPop();muSparkle(R.drop);muSay('n'+(i+1));yield muW(.45);}
  muDo(S,'clap');muDo(K,'sitclap');yield* muTalk('rb_tower',.1);muDo(S,'idle');muDo(K,'sit');
  /* the helper robot goes home behind the wings; the robot dog trots in from the other side */
  B.path=[[859.2,-6.7],[869.1,-6.7]];B.pi=0;B.vmax=1.0;muRbBeep();
  muWalk(S,[[S.px,S.pz],[855.2,-3.8],[853.6,-3.5]],1.0,muFace(853.6,-3.5,[859,1]));
  D.shown=true;D.root.visible=true;D.gaitW='trot';muRbGo([[857.6,-5.0]],'trot',MURBF);MU.shot='rb_dog';muRbBark();muDo(K,'sitclap');yield* muTalk('rb_dog',.2);muDo(K,'sit');
  yield muWF(()=>!muRbBusy(),12);D.gaitW='walk';
  /* count its legs: each one lifts a little when it is counted */
  MU.shot='rb_dogC';muSay('rb_legs');
  for(let i=0;i<4;i++){const hot=[];for(let j=i;j<4;j++)hot.push(['count',D.legs[MURBLEG[j]].foot,80]);yield* muAsk(null,['count'],'count',i?8:12,hot);D.legT[MURBLEG[i]]=MU.t;muPop();muSparkle(D.legs[MURBLEG[i]].foot);yield* muTalk('n'+(i+1),.0);}
  yield* muTalk('rb_four',.1);
  /* a little program: first walk, then sit */
  MU.shot='rb_dog';yield* muAsk('rb_seq',['dwalk'],'dwalk',14);muChime();yield* muAsk('rb_then',['dsit'],'dsit',10);muChime();
  muSay('rb_go');muRbGo([[D.x<859.1?860.6:857.6,-5.0]],'walk',MURBF);yield muWF(()=>!muRbBusy(),12);D.sitE=MU.t+3.0;muRbServo();yield muW(1.0);
  muDo(K,'sitclap');yield* muTalk('rb_order',.1);muDo(K,'sit');yield muWF(()=>MU.t>D.sitE+.5,4);
  /* turn around */
  yield* muAsk('rb_turn',['dturn'],'dturn',11);muChime();D.spin=6.2832;D.spinDir=1;muSay('rb_round');yield muWF(()=>D.spin<=0,9);D.faceT=MURBF;yield muWF(()=>!muRbBusy(),4);
  /* up and over the steps */
  yield* muAsk('rb_steps',['steps'],'steps',11);muChime();MU.shot='rb_steps';muRbGo([[861.9,-5.0],[867.2,-5.0]],'walk',MURBF);
  yield muWF(()=>D.x>864.6,22);muSay('rb_up');yield muWF(()=>!muRbBusy(),12);
  /* the robot dance: everybody claps */
  MU.shot='rb_dog';yield* muAsk('rb_dance',['ddance'],'ddance',11);
  D.danE=MU.t+7;D.danT0=MU.t;D.beat=-1;F.V.forEach(v=>{if(v.g.visible)muDo(v,'sitclap');});muDo(K,'sitclap');muDo(A,'sitclap');muDo(S,'clap');
  if(!muQuiet()&&typeof dcApplause==='function'){try{dcApplause(30,.4);}catch(x){}}yield* muTalk('rb_clap',.1);yield muWF(()=>MU.t>D.danE,8);
  F.V.forEach(v=>{if(v.g.visible)muDo(v,'sit');});muDo(K,'sit');muDo(A,'sit');muDo(S,'idle');yield* muTalk('rb_yay',.1);
  MU.shot='rb_wide';muDo(S,'pointw');yield* muTalk('rb_help',.2);muDo(S,'idle');
  /* bye bye: the robot dog waves its paw */
  MU.shot='rb_dog';yield* muAsk('rb_paw',['dpaw'],'dpaw',10);D.wavE=MU.t+3.6;muRbBark();muDo(S,'wave');muDo(K,'sitclap');yield* muTalk('rb_bye',.3);muDo(S,'idle');
  muDo(K,'idle');muDo(A,'idle');K.gyT=0;yield muW(.8);
  yield* muGoOut(null);}

/* =====================================================================
   EVERY FRAME: each place's moving things, the camera, the lights
   ===================================================================== */
/* lights for each place: background, hemisphere [strength, sky, ground], sun [strength, x,y,z, target x,y,z], two lamps [x,y,z, strength, colour, reach], far haze */
const MULIT={out:{bg:'#9cc2ea',hemi:[.95,'#dfeaff','#8a8070'],sun:[1.45,-80,60,70,0,0,-10],p1:null,p2:null,fog:1},
  lobby:{bg:'#dfe8f0',hemi:[.82,'#fff6e8','#9a8f80'],sun:[.85,240,30,8,200,0,0],p1:[199,8,1,1.1,'#fff0d8',40],p2:[209,4,0,.6,'#e8f2ff',30]},
  dino:{bg:'#20282c',hemi:[.55,'#fff0dc','#3a3a40'],sun:[1.0,306,12,9,300,0,-3],p1:[301,6,2,1.4,'#ffe6c0',25],p2:[295,4,-1,.6,'#bfe0ff',20]},
  bolt:{bg:'#101218',hemi:[.62,'#e8eeff','#30343c'],sun:[.75,384,14,10,380,0,-6],p1:[380,7.8,-6.8,0,'#bcd6ff',45],p2:[380,10,2,.6,'#ffe6c0',25]},
  stars:{bg:'#0a0c18',hemi:[.75,'#f0f2ff','#40445a'],sun:[.4,462,12,6,460,0,0],p1:[460,6,2,.6,'#ffe6c0',20],p2:[460,2,-2,0,'#ffffff',10]},
  chicks:{bg:'#f3e2c0',hemi:[.8,'#fff4e0','#9a8060'],sun:[.8,544,10,8,540,0,-3],p1:[538.5,1.7,-3.5,1.4,'#ff9a50',4],p2:[540,5,1,.6,'#fff0d8',20]},
  balls:{bg:'#f4efe2',hemi:[.62,'#fffaf0','#9a9080'],sun:[.7,626,12,10,620,0,-4],p1:[620,6,0,.5,'#fff4e0',25],p2:null},
  bfly:{bg:'#dff0e6',hemi:[1.0,'#f4fff0','#6a8050'],sun:[1.2,704,16,6,700,0,0],p1:[700,6,0,.5,'#fff8e0',25],p2:null},
  river:{bg:'#9cc2ea',hemi:[.9,'#e8f0ff','#8a8070'],sun:[1.3,760,40,-60,780,0,0],p1:[780,6,2,.6,'#fff0d8',20],p2:null,fog:1},
  robots:{bg:'#0d0f16',hemi:[.5,'#e6ebff','#3a3530'],sun:[.85,860,14,6,860,0,-6],p1:[860,4.6,-2.2,.5,'#ffe3bf',16],p2:[860,5,6,.35,'#bcd0ff',18]}};
function muArea(a){if(MU.area===a)return;MU.area=a;const W=MU.W,L=MULIT[a];for(const k in W.areas)W.areas[k].visible=k===a;W.sky.visible=a==='out'||a==='river';
  W.scene.background.set(L.bg);W.hemi.intensity=L.hemi[0];W.hemi.color.set(L.hemi[1]);W.hemi.groundColor.set(L.hemi[2]);W.sun.intensity=L.sun[0];W.sun.position.set(L.sun[1],L.sun[2],L.sun[3]);W.sun.target.position.set(L.sun[4],L.sun[5],L.sun[6]);W.sun.target.updateMatrixWorld();
  [[W.p1,L.p1],[W.p2,L.p2]].forEach(q=>{const p=q[0],d=q[1];if(!d){p.intensity=0;return;}p.position.set(d[0],d[1],d[2]);p.intensity=d[3];p.color.set(d[4]);p.distance=d[5];});
  W.scene.fog.near=L.fog?260:900;W.scene.fog.far=L.fog?900:1000;
  W.boltDim=W.dimK=0;W.domeWant=W.domeDark=0;muFlash(0);if(W.otrain)W.otrain.visible=a==='out';
  muCrowd(a);}
function muFlash(v){v=Math.round(v*20)/20;if(v===MU.flash)return;MU.flash=v;const e=$('muflash');if(e)e.style.opacity=v;}
/* a point on the inside of the star dome (az: 0 = straight ahead, + = right; el: up from the floor) */
function muDomePt(az,el,r,out){return out.set(MURC.stars+Math.cos(el)*Math.sin(az)*r,Math.sin(el)*r,-Math.cos(el)*Math.cos(az)*r);}
function muOutUpd(dt){const W=MU.W,t=MU.t;
  for(let i=0;i<W.boats.length;i++){const b=W.boats[i],u=b.userData;b.position.y=-2.85+Math.sin(t*1.3+u.ph)*.05;b.rotation.z=Math.sin(t*1.1+u.ph)*.05;b.position.x=u.x0+Math.sin(t*.03*u.sp+u.ph)*10;}
  /* our train waits at the station a moment, then rolls away over the river to Boston */
  const s=Math.max(0,t-W.otT),z=s<10?-15+.6*s*s:45+12*(s-10);W.otrain.position.z=z;W.otrain.visible=z<430;}
function muDinoUpd(dt){const D=MU.W.dino,t=MU.t,r=t-D.roarT;D.tail.rotation.y=Math.sin(t*.55)*.05;
  let jaw=.06+.025*Math.sin(t*1.3),hx=.02*Math.sin(t*.7),hy=.08*Math.sin(t*.37);
  if(r>=0&&r<2.4){const k=Math.sin(Math.min(1,r/.35)*Math.PI/2)*(1-ss(1.5,2.4,r));jaw+=(D.small?.28:.62)*k;hx-=(D.small?.08:.32)*k;hy+=Math.sin(r*24)*.025*k*(D.small?0:1);}
  D.jaw.rotation.x=jaw;D.neck.rotation.x=hx;D.neck.rotation.y=hy;
  for(let i=0;i<3;i++){const u=t-D.toeT[i];D.toeM[i].emissiveIntensity=u<0?0:u<.25?u/.25*1.2:Math.max(.35,1.2-(u-.25)*.8);}}
function muBoltUpd(dt){const W=MU.W,t=MU.t,u=t-W.boltT,on=u>=0&&u<.8;let vi=-1;if(on){vi=(Math.floor(u/.08)+W.boltN)%4;if(u>.32&&u<.44)vi=-1;}
  for(let i=0;i<4;i++){const v=i===vi;W.bolts[i][0].visible=W.bolts[i][1].visible=v;}
  for(let i=0;i<2;i++)W.boltGlow[i].material.opacity=on?(vi>=0?.95:.45):.1+.05*Math.sin(t*9+i);
  W.p1.intensity=on&&vi>=0?7:0;muFlash(on&&vi>=0&&u<.16?.42:0);
  if(!W.boomDone&&u>.45){W.boomDone=true;muThunder();}
  W.dimK+=(W.boltDim-W.dimK)*(1-Math.exp(-dt/.9));const k=W.dimK;W.hemi.intensity=muL(.62,.24,k);W.p2.intensity=muL(.6,.04,k);W.sun.intensity=muL(.75,.45,k);}
function muStarsUpd(dt){const W=MU.W,t=MU.t;W.domeDark+=(W.domeWant-W.domeDark)*(1-Math.exp(-dt/1.1));const k=W.domeDark;
  if(!W.domeC0){W.domeC0=C('#c9d0de');W.domeC1=C('#050918');}W.domeM.color.copy(W.domeC0).lerp(W.domeC1,k);
  W.hemi.intensity=muL(.75,.06,k);W.sun.intensity=muL(.4,0,k);W.p1.intensity=muL(.6,0,k);W.starM.opacity=ss(.35,1,k)*.95;
  const mu=t-W.moonT,mp=mu>=0&&mu<2?Math.sin(mu/2*Math.PI):0;W.moon.material.opacity=ss(.4,1,k);W.moon.scale.setScalar(1+.18*mp);
  for(let i=0;i<5;i++){const m=W.bigStars[i],u=t-W.starOn[i];if(u>=0){m.material.opacity=k;m.scale.setScalar(1+.7*Math.exp(-u*3.5)+.06*Math.sin(t*5+i));}else{m.material.opacity=.3*ss(.5,1,k)*(.75+.25*Math.sin(t*3+i*2));m.scale.setScalar(.6);}}
  const du=t-W.dipT;for(let i=0;i<7;i++)W.dip[i].material.opacity=(du>=0?.95:.35)*ss(.5,1,k);W.dipL.material.opacity=du>=0?ss(0,1.5,du)*.8*k:0;
  const ru=t-W.rocketT;W.rocket.visible=ru>=0&&ru<5.5;if(W.rocket.visible){const e=Math.pow(Math.min(1,ru/5),1.3),e2=Math.min(1,e+.02);muDomePt(muL(-1.1,.9,e),muL(.12,1.05,e),9.0,muV4);muDomePt(muL(-1.1,.9,e2),muL(.12,1.05,e2),9.0,muV5);
    W.rocket.position.copy(muV4);muV5.sub(muV4).normalize();W.rocket.quaternion.setFromUnitVectors(muV.set(0,1,0),muV5);if(W.domeLook&&MU.shot==='s_dome'&&ru<5)W.domeLook.lerp(muV4,.08);}}
function muChicksUpd(dt){const W=MU.W,t=MU.t;
  for(let i=0;i<3;i++){const E=W.eggs[i],w=t-E.w,c=t-E.t;
    if(E.t>-5&&c>=0){const k=ss(0,.45,c);E.g.rotation.z=0;E.top.position.set(-.1*k,.078+.07*Math.sin(Math.PI*Math.min(1,c/.45)),.02*k);E.top.rotation.set(0,0,1.9*k);E.chick.visible=true;
      E.chick.position.set(0,.01+.035*ss(0,.6,c)+.006*Math.abs(Math.sin(t*5+i)),0);E.chick.rotation.y=Math.sin(t*1.5+i)*.5;E.chick.rotation.x=Math.sin(t*4+i)*.08;}
    else if(E.w>-5&&w>=0)E.g.rotation.z=Math.sin(t*17)*.13*(.55+.45*Math.sin(t*2.7));else E.g.rotation.z=0;}
  const pc=W.penC,pk=t-W.chickPeep;for(let i=0;i<W.chicks.length;i++){const c=W.chicks[i],m=c.m;
    if(t>c.nt){const a=Math.random()*6.28,r=Math.random()*1.0;c.tx=pc[0]+Math.cos(a)*r;c.tz=pc[1]+Math.sin(a)*r;c.nt=t+1.5+Math.random()*2.5;}
    let dx=c.tx-m.position.x,dz=c.tz-m.position.z;const d=Math.hypot(dx,dz),mv=d>.04;if(mv){const s=Math.min(d,.28*dt)/d;m.position.x+=dx*s;m.position.z+=dz*s;m.rotation.y+=muWrap(Math.atan2(dx,dz)-m.rotation.y)*Math.min(1,dt*8);}
    for(let j=0;j<W.chicks.length;j++){if(j===i)continue;const o=W.chicks[j].m,ex=m.position.x-o.position.x,ez=m.position.z-o.position.z,e=Math.hypot(ex,ez);if(e<.22&&e>1e-4){m.position.x+=ex/e*(.22-e)*.5;m.position.z+=ez/e*(.22-e)*.5;}}
    const jump=pk>=0&&pk<2.2?Math.abs(Math.sin(t*9+i*1.3))*.06:0;m.position.y=(mv?Math.abs(Math.sin(t*14+i))*.015:0)+jump;m.rotation.x=!mv&&!jump?Math.max(0,Math.sin(t*3+i*2))*.6:0;}
  W.p1.intensity=1.4+.06*Math.sin(t*7);}
function muBallsUpd(dt){const W=MU.W,bp=W.bp,t=MU.t;if(W.mrun)W.mt+=dt;const L=bp.L,N=bp.N,T=bp.T;if(!W.bprev)W.bprev=new Int32Array(W.nb).fill(-1);
  for(let i=0;i<W.nb;i++){const tt=(W.mt+i*L/W.nb)%L;let lo=0,hi=N;while(hi-lo>1){const m=(lo+hi)>>1;if(T[m]<=tt)lo=m;else hi=m;}const j=lo,j2=(j+1)%N,f=(tt-T[j])/Math.max(1e-6,T[j+1]-T[j]);
    muV.set(muL(bp.X[j],bp.X[j2],f),muL(bp.Y[j],bp.Y[j2],f),muL(bp.Z[j],bp.Z[j2],f));muQ.identity();muM.compose(muV,muQ,muSc.set(1,1,1));W.balls.setMatrixAt(i,muM);
    if(W.mrun&&W.bprev[i]>=0&&W.bprev[i]<W.bellI&&j>=W.bellI&&t-W.bellT>.35){W.bellT=t;if(!muQuiet()){tone(1568,.5,'sine',.05);tone(3136,.3,'sine',.015);}}W.bprev[i]=j;}
  W.balls.instanceMatrix.needsUpdate=true;const bu=t-W.bellT;W.bell.rotation.z=bu>=0&&bu<3?Math.sin(bu*14)*.35*Math.exp(-bu*2.2):0;
  const pu=t-W.btnT;W.btn.position.y=.95-(pu>=0&&pu<.6?.04*Math.sin(pu/.6*Math.PI):0);}
const MUFC={orange:'#ff8a1f',blue:'#2f7fe0',yellow:'#ffd23f'};
function muBflyUpd(dt){const W=MU.W,t=MU.t,nf=W.nf;let chosen=null;if(W.landC){const want=MUFC[W.landC];for(let i=0;i<nf;i++)if(W.fl[i].col===want){chosen=W.fl[i];break;}}
  for(let i=0;i<=nf;i++){const f=W.fl[i];
    if(f.hide){muM.makeScale(0,0,0);W.wl.setMatrixAt(i,muM);W.wr.setMatrixAt(i,muM);W.fb.setMatrixAt(i,muM);continue;}
    let x=f.cx+f.ax*Math.sin(f.w1*t+f.p1),y=f.cy+f.ay*Math.sin(f.w2*t+f.p2),z=f.cz+f.az*Math.sin(f.w3*t+f.p3);const vx=f.ax*f.w1*Math.cos(f.w1*t+f.p1),vz=f.az*f.w3*Math.cos(f.w3*t+f.p3);
    let yaw=Math.atan2(vx,vz),a=.45+.75*Math.sin(t*15+f.ph),s=f.s;
    if(f===W.newF){const u=t-W.chrysT,cp=W.chrysP,k=ss(1.6,3.6,u);if(u<1.6){s*=.3+.7*ss(0,1.4,u);a=.2+.2*Math.sin(t*3);yaw=0;}x=muL(cp.x+.02,x,k);y=muL(cp.y-.17,y,k);z=muL(cp.z+.05,z,k);}
    f.land+=((f===chosen?1:0)-f.land)*(1-Math.exp(-dt/.7));if(f.land>.001){const k=ss(0,1,f.land),fp=W.flowerP;x=muL(x,fp.x,k);y=muL(y,fp.y+.02,k);z=muL(z,fp.z,k);yaw=muL(yaw,-.6,k);a=muL(a,.55+.45*Math.sin(t*2.4),k);}
    f.x=x;f.y=y;f.z=z;muV.set(x,y,z);
    muE.set(0,yaw,a);muQ.setFromEuler(muE);muM.compose(muV,muQ,muSc.set(s,s,s));W.wl.setMatrixAt(i,muM);
    muE.set(0,yaw,-a);muQ.setFromEuler(muE);muM.compose(muV,muQ,muSc.set(-s,s,s));W.wr.setMatrixAt(i,muM);
    muE.set(0,yaw,0);muQ.setFromEuler(muE);muM.compose(muV,muQ,muSc.set(s*10,s*10,s*10));W.fb.setMatrixAt(i,muM);}
  W.wl.instanceMatrix.needsUpdate=W.wr.instanceMatrix.needsUpdate=W.fb.instanceMatrix.needsUpdate=true;
  const mu=t-W.munchT;W.catH.rotation.z=mu>=0&&mu<4.5?Math.sin(t*14)*.35:Math.sin(t*2)*.08;W.cat.position.y=1.06+(mu>=0&&mu<4.5?.004*Math.abs(Math.sin(t*14)):0);W.leaf.scale.set(1-ss(0,4.5,mu)*.75,1,1-ss(0,4.5,mu)*.75);
  const cu=t-W.chrysT;W.chrys.rotation.z=cu>=0&&cu<1.2?Math.sin(t*22)*.18:0;W.chrys.scale.set(1,cu>=0?1-.35*ss(.3,1.4,cu):1,1);}
function muRiverUpd(dt){const W=MU.W,t=MU.t;
  for(let i=0;i<3;i++){const b=W.rboats[i],u=b.userData,p=t-W.rbOn[i];b.position.y=-8.85+Math.sin(t*1.2+u.ph)*.06;b.rotation.z=Math.sin(t+u.ph)*.05;b.position.x=u.x0+Math.sin(t*.02+u.ph)*4;b.scale.setScalar(1.5*(1+(p>=0&&p<1?.3*Math.sin(p*Math.PI):0)));}
  const ru=t-W.rtT,z=-330+ru*21;W.rtrain.visible=W.rtT>-5&&ru>=0&&z<60;W.rtrain.position.z=z;
  const mu=t-W.mbT,on=W.mbT>-5&&mu>=0&&mu<16;W.mboat.visible=W.wake.visible=on;if(on){const x=MURC.river-70+mu*9.5;W.mboat.position.set(x,-8.8+Math.sin(t*3)*.05,-85);W.mboat.rotation.set(0,Math.PI/2,Math.sin(t*2.6)*.04);W.wake.position.set(x-9,-8.96,-85);W.wake.rotation.set(-Math.PI/2,0,-Math.PI/2);}}

/* ---------- the camera: each shot is a target; the camera glides there (cuts go through black) ---------- */
function muShot(P,L){const tl=innerWidth<innerHeight,tp=(a,b)=>tl?b:a,F=MU.F,K=F.K,kp=K.g.position,W=MU.W;
  switch(MU.shot){
  case 'o_station':P.set(-22.4,tp(1.7,1.8),tp(3.4,5.2));L.set(-35.5,tp(5.6,5.2),-10.5);break;
  case 'o_walk':P.set(kp.x+tp(4.8,6.4),tp(1.55,1.8),tp(.9,1.2));L.set(kp.x-1.2,1.05,kp.z-.3);break;
  case 'o_river':P.set(kp.x+tp(3.4,4.4),tp(1.45,1.6),kp.z-tp(1.4,1.8));L.set(kp.x-3,1.2,18);break;
  case 'o_facade':P.set(-2,tp(2.0,2.2),tp(15,19));L.set(-2,tp(7.2,7.6),-6);break;
  case 'o_door':P.set(tp(1.6,1.2),tp(1.6,1.8),tp(.4,1.6));L.set(-2.2,1.3,-4.6);break;
  case 'l_wide':P.set(193.4,tp(2.6,2.8),9.3);L.set(205,3.4,-3);break;
  case 'l_desk':P.set(193.9,tp(1.45,1.7),tp(4.4,6.2));L.set(190.3,1.15,.9);break;
  case 'l_stamp':P.set(192.1,tp(1.2,1.3),tp(.1,-.4));L.set(190.45,.85,1.45);break;
  case 'l_map':P.set(199.8,tp(2.0,2.3),tp(4.6,6.6));L.set(199.6,2.1,-9);break;
  case 'l_walk':P.set(kp.x+.8,tp(2.0,2.3),kp.z+tp(4.6,6.2));L.set(kp.x,1.5,kp.z-4);break;
  case 'l_bye':P.set(199.8,tp(1.45,1.65),tp(3.4,4.8));L.set(199.6,1.05,-1.2);break;
  /* dinosaur (300) */
  case 'd_in':P.set(303.3,tp(1.9,2.2),tp(8.2,9.6));L.set(300,2.6,-3);break;
  case 'd_wide':P.set(306.2,tp(1.7,1.9),tp(6.2,8.6));L.set(300.8,2.4,-3);break;
  case 'd_up':P.set(303.4,.9,1.5);L.set(299.5,3.4,-3);break;
  case 'd_foot':{const p=W.dino.footP;P.set(p.x+tp(1.2,1.0),tp(1.15,1.35),p.z+tp(2.0,2.8));L.set(p.x-.1,.3,p.z);break;}
  case 'd_head':{const p=W.dino.headP;P.set(301.4,tp(3.0,2.9),tp(2.3,3.6));L.set(p.x,p.y-.2,p.z);break;}
  case 'd_roar':P.set(304.4,tp(1.15,1.4),tp(1.6,3.2));L.set(299.8,2.2,-1.8);break;
  case 'd_fossil':P.set(294.6,tp(1.6,1.8),tp(.8,1.2));L.set(292.4,2.8,-9);break;
  /* lightning (380) */
  case 'b_in':P.set(386.5,tp(2.6,3.0),tp(5.6,8.5));L.set(380,4.6,-7.5);break;
  case 'b_wide':P.set(380.3,tp(2.7,3.4),tp(6.8,10.5));L.set(380,tp(4.6,5.4),-7.5);break;
  case 'b_kid':P.set(379.0,tp(1.2,1.3),tp(-2.9,-3.0));L.set(379.7,tp(.95,1.0),-1.2);break;
  case 'b_sci':P.set(376.4,tp(2.0,2.3),tp(-1.4,.2));L.set(372.6,1.7,-6.2);break;
  /* star dome (460) */
  case 's_in':P.set(464.8,tp(1.7,1.9),tp(4.6,6.2));L.set(461,1.2,.6);break;
  case 's_seat':P.set(461.6,tp(1.35,1.6),tp(-1.0,-1.8));L.set(459.4,.9,1.6);break;
  case 's_dome':{const l=W.domeLook||W.moonP;P.set(459.6,1.35,2.6);L.copy(l);break;}
  /* chicks (540) */
  case 'c_in':P.set(543.2,tp(1.8,2.0),tp(4.2,6.0));L.set(539.5,1.0,-3);break;
  case 'c_inc':P.set(tp(537.7,538.0),tp(1.55,2.15),tp(-2.15,-2.3));L.set(538.5,tp(.98,.9),-3.45);break;
  case 'c_pen':P.set(541.9,tp(1.55,1.9),tp(-.7,.2));L.set(542.6,.15,-3.3);break;
  /* ball machine (620) */
  case 'm_in':P.set(623,tp(2.0,2.3),tp(6.5,8.6));L.set(620,3.0,-4);break;
  case 'm_wide':P.set(620.2,tp(2.2,2.6),tp(4.8,8.2));L.set(620,3.2,-4);break;
  case 'm_btn':P.set(tp(617.3,617.6),tp(1.45,1.6),tp(-1.0,-.4));L.set(619.9,.85,-1.7);break;
  case 'm_lift':P.set(618.6,tp(2.4,2.6),tp(2.2,4.0));L.set(616.0,3.6,-4);break;
  case 'm_spiral':P.set(623.4,tp(2.1,2.3),tp(.7,2.4));L.set(623.2,2.6,-4);break;
  case 'm_bell':P.set(618.5,tp(1.5,1.6),tp(-1.5,-.6));L.set(619.6,1.15,-4.1);break;
  /* butterflies (700) */
  case 'f_in':case 'f_wide':P.set(703.4,tp(1.8,2.0),tp(5.0,7.0));L.set(699.4,1.8,-3);break;
  case 'f_station':P.set(tp(699.2,699.4),tp(1.4,1.5),tp(-.6,.4));L.set(698.1,1.08,-2.6);break;
  case 'f_kid':P.set(697.7,tp(1.25,1.4),tp(1.6,2.4));L.set(698.6,.85,-.2);break;
  /* the river window (780) */
  case 'r_in':P.set(782,tp(1.8,1.9),tp(4.4,5.6));L.set(779.5,1.2,-9);break;
  case 'r_view':P.set(781.2,tp(1.45,1.6),tp(-1.2,.4));L.set(786,-3.5,-60);break;
  case 'r_down':P.set(780.4,tp(1.7,1.9),tp(-3.0,-2.2));L.set(781,-7,-30);break;
  case 'r_train':{const p=W.rtrain.position;P.set(781.2,tp(1.45,1.6),tp(-1.2,.4));L.set(p.x,p.y+1.5,Math.min(p.z,-30));break;}
  case 'r_boat':{const p=W.mboat.position;P.set(781.2,tp(1.45,1.6),tp(-1.2,.4));L.set(W.mboat.visible?p.x:740,-8,-85);break;}
  /* the robot show (860) */
  case 'rb_in':case 'rb_kid':case 'rb_wide':case 'rb_pres':case 'rb_bot':case 'rb_stop':case 'rb_arm':case 'rb_dog':case 'rb_dogC':case 'rb_steps':muRbShot(MU.shot,P,L,tp);break;
  default:P.set(kp.x,2,kp.z+5);L.set(kp.x,1,kp.z);}}
function muSpring(p,v,t,dt,w){const e=Math.exp(-w*dt);muV3.copy(p).sub(t);muV2.copy(v).addScaledVector(muV3,w).multiplyScalar(dt);v.addScaledVector(muV2,-w).multiplyScalar(e);p.copy(t).addScaledVector(muV3.add(muV2),e);}
function muCam(dt){muShot(muTP,muTL);if(MU.camSnap){MU.camSnap=false;muCP.copy(muTP);muCL.copy(muTL);muCPv.set(0,0,0);muCLv.set(0,0,0);}else if(dt>0){muSpring(muCP,muCPv,muTP,dt,1.6);muSpring(muCL,muCLv,muTL,dt,1.9);}
  cam.position.copy(muCP);cam.up.set(0,1,0);cam.lookAt(muCL);}
function muUpd(dt){if(!MU.on||!MU.built)return;MU.t+=dt;MU.dt=dt;if(!MU.hold)muRun();/* (hold: tests freeze the story) */const W=MU.W;
  for(let i=0;i<W.wtex.length;i++){W.wtex[i].offset.x+=dt*.004;W.wtex[i].offset.y+=dt*.0025;}
  switch(MU.area){case 'out':muOutUpd(dt);break;case 'lobby':W.planets.rotation.y+=dt*.05;muRbLobby(dt);break;case 'dino':muDinoUpd(dt);break;case 'bolt':muBoltUpd(dt);break;case 'stars':muStarsUpd(dt);break;
    case 'chicks':muChicksUpd(dt);break;case 'balls':muBallsUpd(dt);break;case 'bfly':muBflyUpd(dt);break;case 'river':muRiverUpd(dt);break;case 'robots':muRbUpd(dt);break;}
  muPoseAll(dt);muSpkUpd();muCam(dt);W.sky.position.copy(cam.position);}
function muScene(){if(!MU.built)muBuild();return MU.W.scene;}

/* ---------- enter / leave ---------- */
function muEnter(){if(typeof dcFig!=='function')return;muBuild();muHud();MU.on=true;MU.id++;MU.t=0;MU.fin=false;MU.sayEnd=0;MU.btnK='?';MU.mapK='?';MU.area='';MU.snapNext=false;MU.camSnap=true;MU.tapK=null;
  MU.visited={};MU.nVis=0;MU.idleN=0;MU.from=null;MU.choice=null;MU.ex=null;MU.spkT=-9;MU.handsOn=false;MU.flash=-1;MU.stampT=-9;clearTimeout(MU.homeT);
  const F=MU.F;F.all.forEach(f=>{f.post=null;f.rt=null;f.patrol=null;f.mv='';muDo(f,'idle');f.snap=true;f.gy=f.gyT=0;f.fy=0;});
  $('muHud').classList.remove('hide');muCapOff();muBtns([]);muMap(false);muFlash(0);const cb=$('camb');MU.camb=cb.classList.contains('hide');cb.classList.add('hide');
  try{if(AC&&eng)engine(0,200,0,40);}catch(e){}/* the subway's motor hum stops when we step off */
  MU.far0=cam.far;MU.near0=cam.near;cam.near=.1;cam.far=1100;cam.up.set(0,1,0);cam.updateProjectionMatrix();
  muSeg('arrive');muUpd(0);
  if(!MU.compiled){MU.compiled=true;const W=MU.W,hid=[];W.scene.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true;}});try{renderer.compile(W.scene,cam);}catch(e){}hid.forEach(o=>o.visible=false);}}
function muLeave(){MU.on=false;MU.id++;MU.gen=null;MU.w=null;clearTimeout(MU.homeT);muCapOff();muBtns([]);muMap(false);muHot();muFlash(0);const h=$('muHud');if(h)h.classList.add('hide');const cb=$('camb');if(cb&&!MU.camb)cb.classList.remove('hide');
  cam.far=MU.far0||14000;cam.near=MU.near0||1;cam.updateProjectionMatrix();}
window.muDbg={MU,MUSAY,MUTKSAY,MUTKCAP,muSkip,muTapKey,muSeg,
  /* test helpers: where a 3D point is on screen */
  xy(p){muV.copy(p).project(cam);return [(muV.x+1)/2*innerWidth,(1-muV.y)/2*innerHeight,muV.z];}};
