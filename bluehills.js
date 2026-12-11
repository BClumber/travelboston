'use strict';
/* =====================================================================
   THE BLUE HILLS & TRAILSIDE MUSEUM (mode 'bluehills'): a HIDDEN outing.
   Found on the Car Ride (tunnel.js TSEC): a brown attraction sign "Blue Hills · Trailside Museum" just after the
   Blue Hills lesson sparkles; tapping it gives a golden ticket, and the ticket starts this outing.
   The family parks the minivan at the Trailside Museum in Milton (Mass Audubon runs it in the Blue Hills
   Reservation). A picture MAP at the trailhead board lets the child choose:
     🦦 the river otters (a pond with a rock slide, a waterfall and an underwater viewing window; feeding time),
     🦉 the museum animals (a red fox asleep in its den, a big snowy owl and a little screech owl, the deer yard,
        and a painted turtle in a tank inside the museum; day animals and night animals),
     ⛰️ the hike up Great Blue Hill on the red dot trail (woods, a chipmunk, granite steps, a water break, the stone
        tower at the top, far away Boston, the trees below, a hawk in the sky, and the old weather station),
     🦆 Houghton's Pond (count the ducks, skip stones).
   After two places the map also offers "go home". Never a fail state: with no taps the grown-up helps and the map
   picks. People are the jointed figures from dance.js (dcFig), placed and walked like aquarium.js.
   Real place names only; no logos, photos or real people. Animals are built from primitives.
   The season (seasons.js snSeason) decides snow, leaves and clothes.
   GRAPHICS: no two parallel surfaces closer than ~10 cm (details are painted into textures or are solid shapes that
   cross), a tight near/far per area, transparent water/glass/spray never write depth and have a fixed draw order,
   animated/instanced things are never frustum-culled, nothing allocates per frame.
   ===================================================================== */
const BHO={on:false,built:false,id:0,t:0,dt:0,gen:null,w:null,wv:undefined,tapK:null,sayEnd:0,btnK:'?',mapK:'?',seg:'',ex:null,choice:null,from:null,visited:{},nVis:0,
  snapNext:false,camSnap:true,shot:'p_arrive',fin:false,homeT:0,camb:false,compiled:false,far0:14000,near0:1,area:'',sub:'',spkT:-9,hot:[],idleN:0,lastTap:0,
  handsOn:false,handsStill:false,sn:'summer',freeze:false};
/* every spoken line, word for word: [picture, caption, spoken] (the voice builder reads this table) */
const BHN=n=>'<i class="num">'+n+'</i>';
const BHSAY={
  /* arriving at Trailside */
  park:['⛰️','The Blue Hills!','We are at the Blue Hills! Mom and Dad parked the van at the Trailside Museum.'],
  out:['🚐','Out we get','Out of the van. Hold hands with Mom and Dad in the parking lot.'],
  museum:['🏡','Trailside Museum','This is the Trailside Museum. Animals from the woods live here, and people take good care of them.'],
  hills:['⛰️','Great Blue Hill','And that big hill is Great Blue Hill. We can walk all the way to the top!'],
  map:['🗺️','Where shall we go?','Look at the map. Where shall we go? Tap a picture!'],
  map2:['🗺️','Where next?','Where shall we go next? Tap a picture!'],
  map3:['🗺️','One more, or home?','One more place, or is it time to go home? You choose!'],
  auto:['🗺️','Dad will pick','Dad will pick one for us.'],
  help:['🙂','Mom will help','That is OK. Mom will help.'],
  go_otter:['🦦','To the otters!','Let us go and see the river otters!'],
  go_zoo:['🦉','To the animals!','Let us go and meet the animals!'],
  go_hike:['⛰️','Hike to the top!','Let us hike to the top of the big hill!'],
  go_pond:['🦆','To the pond!','Let us go to Houghton\'s Pond!'],
  go_home:['🏠','Time to go home','Time to go home. What a great day!'],
  /* counting (shared) */
  n1:[BHN(1),'One!','One!'],n2:[BHN(2),'Two!','Two!'],n3:[BHN(3),'Three!','Three!'],n4:[BHN(4),'Four!','Four!'],n5:[BHN(5),'Five!','Five!'],
  /* the river otters */
  o_here:['🦦','River otters!','Look! River otters! Otters live in rivers and ponds.'],
  o_count:['👆','Count the otters','How many otters? Tap each otter to count them.'],
  o_two:['🦦','Two otters','Two otters! They are friends.'],
  o_slide:['🛝','The slide!','Otters love to slide. Tap the slide!'],
  o_whee:['💦','Wheee! Splash!','Wheee! Down the slide and splash into the water!'],
  o_again:['🛝','Again!','Again! Otters love to play.'],
  o_dive:['🌊','Dive!','Tap an otter, and it will dive under the water.'],
  o_dove:['🫧','Down it goes!','Down it goes! Otters can hold their breath under the water.'],
  o_down:['👀','The big window','Let us go down to the big window. We can see under the water!'],
  o_window:['🫧','Under the water','We are looking under the water. Look at the bubbles!'],
  o_feet:['🦦','Webbed feet','See its feet? Otters have webbed feet, like flippers. They help otters swim fast.'],
  o_peek:['🦦','Peekaboo!','Tap the window, and the otter will pop up to say hi!'],
  o_whisk:['🦦','Whiskers!','Hello, otter! Look at its whiskers. Whiskers help otters feel for fish in the water.'],
  o_back:['🦦','On its back','Now the otter is floating on its back. Otters float on their backs to rest.'],
  o_feed:['🐟','Feeding time!','It is feeding time! Here comes the keeper with a bucket of fish.'],
  o_keeper:['🙋','Only the keeper','Only the keeper feeds the animals. We watch with our eyes.'],
  o_fish:['🐟','Count the fish','Tap the fish button to count the fish.'],
  o_eat:['😋','Yum!','Otters eat fish. And crayfish too! Yum, yum.'],
  o_snow:['⛄','Snow play','Brr! Otters have thick fur to keep warm. They love to play in the snow!'],
  o_play:['🪨','Play time','Otters love to play. They roll and twirl in the water!'],
  o_bye:['👋','Bye bye, otters!','Bye bye, otters! Wave bye bye!'],
  /* the museum animals */
  z_rules:['👀','Eyes only','At the museum we look with our eyes. We never feed the animals.'],
  z_eyes:['👀','Look with your eyes','Tap the eyes. Look with your eyes!'],
  z_good:['⭐','Good looking!','Good job! Now let us meet the animals.'],
  z_fox:['🦊','A red fox','Look! A red fox. It is curled up, fast asleep.'],
  z_shh:['🤫','Quiet voice','Use a quiet voice. Tap the finger and say shh.'],
  z_shh2:['💤','Sleepy fox','Shh. See its tummy go up and down? The fox is breathing slowly. It is sleeping.'],
  z_foxtap:['🦊','Look closely','Now tap the fox, and look closely.'],
  z_foxear_w:['👂','Twitch!','Its ear went twitch! A fox can hear a tiny mouse under the snow.'],
  z_foxear:['👂','Twitch!','Its ear went twitch! A fox can hear a tiny mouse in the grass.'],
  z_foxeat:['🐭','Foxes eat mice','Foxes eat mice and berries. Its fluffy tail keeps it warm, like a blanket.'],
  z_foxcol:['🟠','Orange!','What colour is the fox? Orange! With a white tip on its tail.'],
  z_owl:['🦉','Owls!','Look up! Two owls are sitting on a branch.'],
  z_big:['🦉','Big and small','One owl is big and white. That is a snowy owl. One owl is small and grey. Tap the big owl!'],
  z_bigok:['⭐','The big owl!','Yes! The big snowy owl.'],
  z_hoot:['🦉','Who, who!','Let us hoot like an owl. Tap the owl button!'],
  z_who:['🦉','Who! Who!','Who, who! Owls have big eyes to see in the dark.'],
  z_turn:['🔄','Way around!','Look! The owl turns its head way, way around.'],
  z_night:['🌙','Night birds','Owls sleep in the day and wake up at night. They are night animals.'],
  z_deer:['🦌','White-tailed deer','Here are the deer. Deer eat leaves, acorns and grass.'],
  z_dcount:['👆','Count the deer','How many deer? Tap each deer to count them.'],
  z_three:['🦌','Three deer!','Three deer! One, two, three.'],
  z_tail:['🦌','A white tail!','See the white tail go up? That is why they are called white-tailed deer.'],
  z_dsize:['🦌','Big and small','The mother deer is big. The young deer is small.'],
  z_in:['🏡','Inside the museum','Now let us go inside the museum.'],
  z_turt:['🐢','A painted turtle','Look in the tank. A painted turtle! See the red and yellow colours?'],
  z_turtap:['🐢','Tap the turtle','Tap the turtle.'],
  z_hide:['🐢','Peekaboo!','The turtle hides its head inside its shell. Peekaboo!'],
  z_turteat:['🌿','Pond turtles','Painted turtles live in ponds. They eat plants, worms and little fish.'],
  z_day:['🌙','Who is up at night?','Who is awake at night? Tap the night animal!'],
  z_dayok:['🌙','The owl!','Yes! The owl is awake at night. The turtle and the deer are awake in the day.'],
  z_dayno:['🦉','The owl','Hmm. The owl is the one awake at night. Tap the owl!'],
  z_bye:['👋','Bye bye, animals!','Bye bye, animals! Thank you for letting us visit.'],
  /* the hike up Great Blue Hill */
  h_start:['🔴','The red dot trail','Here is the trail. We follow the red dots, all the way to the top.'],
  h_hands:['🤝','Hold hands','Let us hold hands with Mom and Dad on the trail. Tap the hands!'],
  h_go:['🥾','Step, step, step','Off we go. Step, step, step.'],
  h_woods_w:['❄️','Snowy woods','The woods are all snowy. Crunch, crunch, crunch!'],
  h_woods_f:['🍂','Crunchy leaves','Red and orange leaves. Crunch, crunch, crunch!'],
  h_woods:['🌲','In the woods','Tall trees all around us. Listen to the birds!'],
  h_dots:['🔴','Red dots','Look for the red dots on the trees. Tap each red dot to count it!'],
  h_three:['🔴','Three red dots!','Three red dots! We are on the right trail.'],
  h_chip:['🐿️','A chipmunk!','Look! A little chipmunk on the rock. Tap it!'],
  h_chip2:['🐿️','Chip, chip!','Chip, chip! It ran off to find some seeds.'],
  h_bird:['🐦','A chickadee','Chick a dee dee dee! That little bird is a chickadee.'],
  h_rocks:['🪨','Big rocks','Big rocks! Dad will help us step up. Tap step!'],
  h_step:['🥾','Step!','Step!'],
  h_up:['💪','We did it!','Up, up, up! Thank you, Dad. Good climbing!'],
  h_water:['💧','Water break','Phew! Mom has the water bottle. Let us take a water break. Tap the water bottle.'],
  h_glug:['💧','Glug, glug','Glug, glug. Ahh! Water helps us feel good.'],
  h_top:['⛰️','The top!','We made it to the top of Great Blue Hill! Hooray!'],
  h_tower:['🏰','A stone tower','Look! A stone tower. Let us climb the stairs to the very top. Tap to climb!'],
  h_tdone:['🏰','Up high!','Five steps, and lots more. We are at the top of the tower!'],
  h_far:['🏙️','Far away','Look far, far away. Those tall buildings are Boston! Tap Boston.'],
  h_boston:['🏙️','Boston!','That is Boston, far away. The tall buildings look tiny from here!'],
  h_near:['🌲','Near','Now look near. The tree tops are down below us. Tap the trees.'],
  h_trees:['🌲','Down below','We are higher than the trees!'],
  h_sky:['☁️','Up','Now look up at the big sky. A hawk is flying round and round. Tap the hawk!'],
  h_hawk:['🦅','A hawk!','A red-tailed hawk! It soars high up on the wind.'],
  h_wx:['🌦️','The weather station','This old stone building is a weather station. People here have watched the weather every day for a very long time.'],
  h_wind:['🌬️','Is it windy?','Is it windy? Tap the wind spinner!'],
  h_windy:['🌬️','Windy!','Whoosh! The cups spin round and round in the wind. It is windy up here!'],
  h_temp:['🌡️','Hot or cold?','Is it hot or cold today? Tap the thermometer!'],
  h_cold:['🥶','Cold!','Brr! It is cold. Winter is cold. Zip up your coat!'],
  h_cool:['🧥','Cool','It is cool today. A jacket keeps us cozy.'],
  h_warm:['☀️','Warm!','It is warm and sunny today!'],
  h_down:['🥾','Back down','Time to walk back down the hill. Great hiking!'],
  /* learning to hike */
  k_pack:['🎒','My backpack','Hikers carry a backpack. Mom and Dad have big backpacks. You have your own little backpack!'],
  k_what:['🎒','What do we bring?','What do we bring on a hike? Tap each thing to put it in your backpack.'],
  k_water:['💧','Water!','Water! Hikers drink lots of water.'],
  k_snack:['🍎','A snack!','A snack, for when we get hungry.'],
  k_hat:['🧢','A sun hat!','A sun hat, so the sun is not too hot.'],
  k_mitt:['🧤','Mittens!','Warm mittens, for cold hands.'],
  k_aid:['🩹','First aid','Bandages, in case of a scrape.'],
  k_map:['🗺️','A map!','A map, so we know where we are.'],
  k_packed:['🎒','All packed!','All packed! Zip it up. Now we are ready to hike!'],
  k_which:['🔴','Our trail marker','Our trail has red dots. Which one is our trail marker? Tap it!'],
  k_red:['🔴','Red dot!','Yes! The red dot. Stay on the trail and follow the red dots.'],
  k_notred:['🔴','The red dot','That one is for a different trail. Our marker is the red dot. Tap the red dot!'],
  k_roots:['🌳','Tree roots','Tree roots on the trail! Step carefully. Big steps over the roots. Tap step!'],
  k_roots2:['🥾','Over the roots!','Good! Careful feet. Over the roots.'],
  k_walk:['🚶','Walk, don\'t run','The rocks are bumpy. On a trail we walk, we don\'t run. Tap walking feet!'],
  k_walk2:['🚶','Walking feet','Walking feet. Slow and careful.'],
  k_listen:['👂','Listen!','Shh. Listen. Knock, knock, knock! Tap the ear to listen.'],
  k_wood:['🐦','A woodpecker!','A woodpecker, tapping on a tree for bugs to eat. Knock, knock, knock!'],
  k_mush:['🍄','Mushrooms','Look! Little mushrooms by the trail. We look, but we don\'t touch or eat them.'],
  k_tracks:['🐾','Animal tracks','Look! Animal tracks in the snow. A fox walked here! We look, but we don\'t touch.'],
  k_wait:['🤚','Wait for Dad!','Uh oh, Dad is way back there. Hikers stick together. Tap the hand to wait for Dad!'],
  k_waited:['🤝','Together!','Here comes Dad! We stay together on the trail.'],
  k_tired:['😮‍💨','Rest when tired','Are your legs tired? When we are tired, we sit down and rest.'],
  k_snack2:['🍎','Snack time','Snack time! Tap the snack.'],
  k_munch:['😋','Crunch, crunch','Crunch, crunch. Yum!'],
  k_trash:['🎒','Leave no trace','Where does the wrapper go? Back in the backpack! We take our trash home. Tap the backpack.'],
  k_trash2:['⭐','Leave no trace','Good job! We leave the woods clean for the animals.'],
  k_mapl:['🗺️','Where are we?','Let us look at the map. Tap the map!'],
  k_mapl2:['🗺️','Almost there!','Here we are, on the red dot trail. The top is very close!'],
  k_down:['🥾','Going down','Going down the hill, we take little steps, slow and careful. Tap step!'],
  k_down2:['🥾','Little steps','Little steps. Slow and careful.'],
  k_hiker:['🏅','A real hiker!','You did it! You are a real hiker!'],
  /* Houghton's Pond */
  p_here:['🦆','Houghton\'s Pond','This is Houghton\'s Pond. In the summer, people swim here.'],
  p_ducks:['👆','Count the ducks','Ducks on the pond! Tap each duck to count them.'],
  p_four:['🦆','Four ducks!','Four ducks! Quack, quack!'],
  p_col:['🦆','Green and brown','The daddy duck has a green head. The mommy duck is brown.'],
  p_skip:['🪨','Skip a stone','Let us skip a stone on the water. Tap the stone!'],
  p_skip2:['💦','Skip, skip, skip!','Skip, skip, skip! Look at the circles in the water.'],
  p_again:['🪨','One more!','One more stone! Tap it!'],
  p_float:['🪶','Float and sink','Ducks float on top of the water. Stones sink to the bottom.'],
  p_bye:['👋','Bye bye, ducks!','Bye bye, ducks!'],
  end:['🎉','Bye bye, Blue Hills!','What a fun day at the Blue Hills! Bye bye! See you next time!']};
/* the big buttons: key -> [picture, word] */
const BHBTN={hands:['🤝','Hold hands'],eyes:['👀','Eyes'],shh:['🤫','Shh'],who:['🦉','Who-who'],step:['🥾','Step'],water:['💧','Water'],climb:['⬆️','Climb'],
  fish:['🐟','Fish'],wind:['🌬️','Wind'],temp:['🌡️','Hot or cold'],wave:['👋','Bye bye'],slide:['🛝','Slide'],dive:['🌊','Dive'],peek:['🦦','Peekaboo'],
  stone:['🪨','Skip!'],owl:['🦉','Owl'],turtle:['🐢','Turtle'],deer:['🦌','Deer'],boston:['🏙️','Boston'],trees:['🌲','Trees'],hawk:['🦅','Hawk'],
  chip:['🐿️','Chipmunk'],k_water:['💧','Water'],k_snack:['🍎','Snack'],k_hat:['🧢','Sun hat'],k_mitt:['🧤','Mittens'],k_aid:['🩹','Bandages'],k_map:['🗺️','Map'],mk_red:['🔴','Red dot'],mk_blue:['🟦','Blue square'],mk_yel:['🔺','Yellow'],walk:['🚶','Walk'],ear:['👂','Listen'],hand:['🤚','Wait'],snack:['🍎','Snack'],pack:['🎒','Backpack'],map:['🗺️','Map'],fox:['🦊','Fox'],otter:['🦦','Otter'],duck:['🦆','Duck'],dot:['🔴','Red dot'],big:['🦉','Big owl']};
const BHEX=[['otter','🦦','Otters'],['zoo','🦉','Animals'],['hike','⛰️','Hike up'],['pond','🦆','The pond']];
const BHEXK=BHEX.map(e=>e[0]);

/* ---------- places (each area is far from the others; only one is shown at a time) ---------- */
const BHOX=200,BHIX=300,BHHX=-400,BHPX=600;   /* otters, indoors, the hill, the pond (the park is at 0) */
const BHPOOL={a:5.6,b:3.9,rim:.6,floor:-2.1};  /* the otter pool: an ellipse around (BHOX,0) */

/* ---------- small helpers (nothing per frame allocates) ---------- */
const bhV=new THREE.Vector3(),bhV2=new THREE.Vector3(),bhV3=new THREE.Vector3(),bhV4=new THREE.Vector3(),bhV5=new THREE.Vector3(),bhV6=new THREE.Vector3(),
  bhQ=new THREE.Quaternion(),bhQ2=new THREE.Quaternion(),bhM=new THREE.Matrix4(),bhM2=new THREE.Matrix4(),bhE=new THREE.Euler(),bhO3=new THREE.Object3D(),
  bhA0=new THREE.Vector3(),bhB0=new THREE.Vector3(),bhC0=new THREE.Vector3(),bhA1=new THREE.Vector3(),bhB1=new THREE.Vector3(),bhC1=new THREE.Vector3(),bhP2=new THREE.Vector3(),bhS=new THREE.Vector3(),
  bhTP=new THREE.Vector3(),bhTL=new THREE.Vector3(),bhCP=new THREE.Vector3(),bhCL=new THREE.Vector3(),bhCPv=new THREE.Vector3(),bhCLv=new THREE.Vector3(),bhCol=new THREE.Color();
const bhL=(a,b,k)=>a+(b-a)*k;
function bhRng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function bhQuiet(){return (window.__warp||1)>2||!AC||(typeof muted!=='undefined'&&muted);}
function bhWrap(a){a=(a+Math.PI)%6.2832;if(a<0)a+=6.2832;return a-Math.PI;}
function bhDip(){if(typeof camDip==='function')camDip();}
function bhSn(){try{return typeof snSeason==='function'?snSeason():'summer';}catch(e){return 'summer';}}
const bhCC={};function bhC(h){return bhCC[h]||(bhCC[h]=C(h));}
function bhStd(o){return new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0},o));}
function bhVC(o){return new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.85,metalness:0},o||{}));}
function bhNoise(c,w,h,n,a,seed){const r=bhRng(seed||3);for(let i=0;i<n;i++){c.fillStyle=(r()<.5?'rgba(0,0,0,':'rgba(255,255,255,')+(r()*a)+')';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*3);}}
/* a mesh with per-face materials on a box: [+x,-x,+y,-y,+z,-z] (signs and painted faces, never a plane in front of a face) */
function bhBox(w,h,d,mats,x,y,z,p){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mats);m.position.set(x||0,y||0,z||0);if(p)p.add(m);return m;}
/* an instanced copy of a baked geometry at [x,y,z,sx,sy,sz,ry,rx,rz] */
function bhInst(geo,mat,L,par,cols){const im=new THREE.InstancedMesh(geo,mat,Math.max(1,L.length));L.forEach((q,i)=>{bhO3.position.set(q[0],q[1],q[2]);bhO3.scale.set(q[3],q[4]==null?q[3]:q[4],q[5]==null?q[3]:q[5]);bhO3.rotation.set(q[7]||0,q[6]||0,q[8]||0);bhO3.updateMatrix();im.setMatrixAt(i,bhO3.matrix);if(cols)im.setColorAt(i,cols[i]||bhC('#ffffff'));});
  if(!L.length){im.count=0;}im.frustumCulled=false;if(par)par.add(im);return im;}
function bhBake(bag){return dcBake(bag);}
/* a smooth path of [x,z] points, sampled into a dcRoute */
function bhRoute(pts){return dcRoute(pts,.5);}

/* ---------- sounds ---------- */
function bhPop(){if(bhQuiet())return;tone(660,.08,'sine',.1);tone(990,.12,'sine',.08,.06);}
function bhChime(){if(bhQuiet())return;[1047,1319,1568].forEach((f,i)=>tone(f,.35,'sine',.06,i*.09));}
function bhSplash(big){if(bhQuiet())return;puff(big?.34:.2,big?.9:.5,900);puff(.12,.4,2600);}
function bhHoot(){if(bhQuiet())return;tone(392,.32,'sine',.16);tone(370,.5,'sine',.16,.42);tone(392,.3,'sine',.12,1.05);}
function bhQuack(){if(bhQuiet())return;for(let i=0;i<2;i++){tone(520,.14,'sawtooth',.05,i*.2);tone(380,.16,'square',.03,i*.2+.02);}}
function bhChip(){if(bhQuiet())return;for(let i=0;i<3;i++)tone(3100+i*120,.05,'sine',.06,i*.11);}
function bhTweet(){if(bhQuiet())return;tone(3200,.12,'sine',.06);tone(2400,.18,'sine',.06,.14);[0,1,2].forEach(i=>tone(2000,.07,'sine',.05,.36+i*.1));}
function bhWhoosh(){if(bhQuiet())return;puff(.12,.6,1700);}
function bhCrunch(){if(bhQuiet())return;for(let i=0;i<3;i++)puff(.07,.08,1200+i*500);}
function bhGulp(){if(bhQuiet())return;tone(220,.12,'sine',.12);tone(160,.16,'sine',.1,.1);}
function bhSkree(){if(bhQuiet())return;tone(1900,.6,'sawtooth',.03);tone(1500,.7,'triangle',.05,.05);}

/* ---------- speech, captions, the big buttons, the map ---------- */
function bhEst(s){return .7+s.split(/\s+/).length*.36;}
function bhCap(e,w){const b=$('bhcap');if(!b)return;b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;}
function bhCapOff(){const b=$('bhcap');if(b)b.style.opacity=0;}
function bhSay(k){const q=BHSAY[k];if(!q)return 0;bhCap(q[0],q[1]);try{say(q[2]);}catch(e){}const d=bhEst(q[2]);BHO.sayEnd=BHO.t+d;return d;}
function bhHud(){if($('bhHud'))return;const st=document.createElement('style');st.textContent=
  '#bhHud{position:fixed;inset:0;pointer-events:none;z-index:4}#bhHud.hide{display:none}'+
  '#bhcap{position:fixed;left:50%;top:12px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:5px 20px 5px 12px;border-radius:24px;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 18px rgba(0,0,0,.35);transition:opacity .4s;opacity:0;max-width:calc(100% - 330px);width:max-content;box-sizing:border-box}'+
  '#bhcap span{font-size:32px;line-height:1;display:flex}#bhcap b{font-size:clamp(18px,3.2vw,27px);font-weight:800;color:#1d2440;line-height:1.08}'+
  '#bhcap .num,.bhb .num{display:inline-flex;align-items:center;justify-content:center;min-width:1.25em;height:1.25em;border-radius:50%;background:#ffd23f;color:#1d2440;font-style:normal;font-weight:800;font-size:28px}'+
  '#bhbtns{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);display:flex;gap:10px;justify-content:center;width:max-content;max-width:calc(100% - 16px)}'+
  '.bhb{pointer-events:auto;width:96px;height:90px;border:0;border-radius:22px;background:#fff;box-shadow:0 5px 0 #c9d3f2,0 8px 16px #0005;font:inherit;font-weight:800;font-size:15px;color:#1b2a5c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent;line-height:1.05;text-align:center}'+
  '.bhb span{font-size:40px;line-height:1.05;display:flex}.bhb.glow{background:linear-gradient(#fff6c8,#ffd23f);animation:bhGlow 1s ease-in-out infinite}.bhb.tap{animation:bhTapA .3s ease-out}'+
  '@keyframes bhGlow{50%{transform:scale(1.1);box-shadow:0 5px 0 #d9a514,0 0 26px 10px #ffe95a}}@keyframes bhTapA{40%{transform:scale(.86)}}'+
  '#bhbtns.side{left:auto;right:14px;transform:none;bottom:14px}#bhskip{top:76px;right:10px;width:46px;height:46px;font-size:20px;opacity:.75;pointer-events:auto;border:0;padding:0}#bhbtns.hide,#bhmap.hide{display:none}'+
  '#bhmap{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);display:grid;grid-template-columns:repeat(5,auto);gap:8px;padding:10px;border-radius:24px;background:rgba(240,246,232,.94);box-shadow:0 8px 24px #0006;pointer-events:auto}'+
  '#bhmap .bhb{width:104px;height:84px;position:relative;font-size:14px}#bhmap .bhb span{font-size:36px}#bhmap .bhb.seen::after{content:"\\2713";position:absolute;right:6px;top:4px;width:24px;height:24px;border-radius:50%;background:#35c46a;color:#fff;font-size:16px;line-height:24px}'+
  '#bhmap .bhb.home{background:#fff4dc}'+
  '@media (orientation:portrait){#bhcap{top:78px;max-width:calc(100% - 24px)}#bhbtns{bottom:24px}#bhskip{top:140px}#bhmap{grid-template-columns:repeat(3,auto);bottom:20px}}'+
  '@media (orientation:landscape) and (max-height:430px){#bhcap{max-width:calc(100% - 300px)}#bhcap span{font-size:26px}#bhcap b{font-size:20px}.bhb{width:86px;height:80px;font-size:13px}.bhb span{font-size:34px}#bhmap{gap:6px;padding:7px;bottom:6px}#bhmap .bhb{width:92px;height:70px;font-size:12px}#bhmap .bhb span{font-size:30px}}'+
  '@media (orientation:landscape) and (max-height:340px){#bhmap .bhb{width:84px;height:62px}#bhmap .bhb span{font-size:26px}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='bhHud';h.className='hide';
  h.innerHTML='<div id="bhcap"></div><div id="bhbtns" class="hide"></div><div id="bhmap" class="hide"></div><button class="rb" id="bhskip" aria-label="Skip to the next part">⏭</button>';document.body.appendChild(h);
  const tap=e=>{const b=e.target.closest('button');if(!b)return;audioInit();b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');bhTapKey(b.dataset.k);};
  $('bhbtns').addEventListener('click',tap);$('bhmap').addEventListener('click',tap);
  $('bhskip').onclick=()=>{audioInit();bhSkip();};
  renderer.domElement.addEventListener('pointerdown',bhCanvasTap);}
function bhBtns(keys,glow,side){const k=keys.join(',')+'|'+(glow||'')+(side?'s':'');if(k===BHO.btnK)return;BHO.btnK=k;const e=$('bhbtns');e.classList.toggle('hide',!keys.length);e.classList.toggle('side',!!side);
  e.innerHTML=keys.map(q=>{const d=BHBTN[q];return '<button class="bhb'+(q===glow?' glow':'')+'" data-k="'+q+'" aria-label="'+d[1]+'"><span>'+d[0]+'</span>'+d[1]+'</button>';}).join('');}
function bhMap(on){const e=$('bhmap');if(!e)return;if(!on){e.classList.add('hide');BHO.mapK='?';return;}const home=BHO.nVis>=2,k=BHEXK.map(x=>BHO.visited[x]?1:0).join('')+home;e.classList.remove('hide');if(k===BHO.mapK)return;BHO.mapK=k;
  e.innerHTML=BHEX.map(x=>'<button class="bhb'+(BHO.visited[x[0]]?' seen':'')+'" data-k="'+x[0]+'" aria-label="'+x[2]+'"><span>'+x[1]+'</span>'+x[2]+'</button>').join('')+(home?'<button class="bhb home" data-k="home" aria-label="Go home"><span>🏠</span>Go home</button>':'');}
/* tapping things in the picture: each tappable thing has a (live) point and a size on screen */
function bhHot(list){BHO.hot.length=0;if(list)list.forEach(q=>BHO.hot.push({k:q[0],p:q[1],r:q[2]||70}));}
function bhCanvasTap(ev){if(!BHO.on||mode!=='bluehills'||!BHO.hot.length)return;audioInit();const x=ev.clientX,y=ev.clientY,sc=Math.min(innerWidth,innerHeight)/390;let best=null,bd=1e9;
  for(let i=0;i<BHO.hot.length;i++){const h=BHO.hot[i];bhV.copy(h.p).project(cam);if(bhV.z>1)continue;const sx=(bhV.x+1)/2*innerWidth,sy=(1-bhV.y)/2*innerHeight,d=Math.hypot(sx-x,sy-y);if(d<h.r*sc&&d<bd){bd=d;best=h;}}
  if(best){bhSparkle(best.p);bhTapKey(best.k);}}
function bhTapKey(k){if(!BHO.on)return;BHO.tapK=k;BHO.lastTap=BHO.t;}

/* =====================================================================
   THE DIRECTOR: each part is a little script (a generator) that waits for time, taps or people
   parts: arrive -> map -> (a place -> map)... -> bye
   ===================================================================== */
const bhW=s=>({k:'t',s}),bhWT=(keys,s)=>({k:'tap',keys,s}),bhWF=(f,s)=>({k:'fn',f,s});
function* bhTalk(k,x){const d=bhSay(k);yield bhW(d+(x||0));}
function bhWaitInit(w){if(!w)return {k:'t',until:BHO.t};if(w.k==='t')w.until=BHO.t+w.s;if(w.k==='tap'){w.until=BHO.t+(w.s||1e9);BHO.tapK=null;}if(w.k==='fn')w.until=BHO.t+(w.s||30);return w;}
function bhWaitDone(w){if(w.k==='t')return BHO.t>=w.until;
  if(w.k==='tap'){if(BHO.tapK&&w.keys.indexOf(BHO.tapK)>=0){BHO.wv=BHO.tapK;BHO.tapK=null;return true;}BHO.tapK=null;if(BHO.t>=w.until){BHO.wv=null;return true;}return false;}
  if(w.k==='fn'){if(w.f()||BHO.t>=w.until){BHO.wv=true;return true;}return false;}return true;}
function bhRun(){let g=0;while(BHO.gen&&g++<12){if(BHO.w&&!bhWaitDone(BHO.w))return;const v=BHO.wv;BHO.wv=undefined;let r;try{r=BHO.gen.next(v);}catch(e){console.error(e);r={done:true};}if(r.done){bhNext();continue;}BHO.w=bhWaitInit(r.value);}}
/* ask for a tap: say the line, show the buttons (and tappable things in the picture); returns the key, or null if nobody tapped.
   With no taps at all the grown-up helps, and the next waits get shorter so nothing drags. */
function* bhAsk(line,keys,glow,secs,hot,side){if(line)bhSay(line);bhBtns(keys,glow,side);bhHot(hot);const r=yield bhWT(hot?keys.concat(hot.map(q=>q[0])):keys,BHO.idleN>0?Math.min(secs||12,6):(secs||12));bhBtns([]);bhHot();
  if(r)BHO.idleN=0;else{if(!BHO.idleN)yield* bhTalk('help');BHO.idleN++;}return r;}
/* count things by tapping each one (or the button); a thing already counted is not counted twice */
function* bhCountTaps(line,items,btn,secs){bhSay(line);const got={};let n=0;const keys=items.map(q=>q[0]);
  while(n<items.length){const left=items.filter(q=>!got[q[0]]);bhBtns([btn],btn);bhHot(left);const r=yield bhWT(keys.concat([btn]),BHO.idleN>0?6:(secs||12));
    let k=r;if(r===btn)k=left[0][0];if(!k){if(!BHO.idleN){bhBtns([]);bhHot();yield* bhTalk('help');}BHO.idleN++;k=left[0][0];}else BHO.idleN=0;
    if(got[k])continue;got[k]=1;n++;const it=items.find(q=>q[0]===k);bhSparkle(it[1]);bhPop();if(it[3])it[3]();bhSay('n'+n);yield bhW(1.05);}
  bhBtns([]);bhHot();return n;}
function bhCut(s){if(BHO.shot===s)return;BHO.shot=s;bhDip();BHO.camSnap=true;}
function bhSnap(){const s=BHO.snapNext;BHO.snapNext=false;return s;}
function bhNextUnvisited(){for(const k of BHEXK)if(!BHO.visited[k])return k;return BHEXK[0];}
function bhNext(){const s=BHO.seg;if(s==='arrive')return bhSeg('map');
  if(s==='map'){if(!BHO.choice||BHO.choice==='home')return bhSeg('bye');BHO.ex=BHO.choice;BHO.choice=null;return bhSeg('ex');}
  if(s==='ex'){if(!BHO.visited[BHO.ex]){BHO.visited[BHO.ex]=1;BHO.nVis++;}BHO.from=BHO.ex;return bhSeg(BHO.nVis>=BHEX.length?'bye':'map');}
  BHO.gen=null;}
function bhSeg(s){if(BHO.F)bhPacks(false);BHO.seg=s;BHO.handsStill=false;BHO.w=null;BHO.wv=undefined;BHO.tapK=null;bhBtns([]);bhMap(false);bhHot();const F=BHO.F;F.all.forEach(f=>{f.post=null;});F.K.gyFn=F.Mo.gyFn=F.Da.gyFn=null;BHO.bottle=false;
  const X={otter:bhExOtter,zoo:bhExZoo,hike:bhExHike,pond:bhExPond};
  BHO.gen=s==='arrive'?bhPhArrive():s==='map'?bhPhMap():s==='ex'?X[BHO.ex]():bhPhBye();}
function bhSkip(){if(!BHO.on)return;if(BHO.seg==='bye'){setMode('menu');return;}try{speechSynthesis.cancel();}catch(e){}bhDip();BHO.snapNext=true;BHO.camSnap=true;bhCapOff();
  if(BHO.seg==='map')BHO.choice=BHO.nVis>=2?'home':bhNextUnvisited();bhNext();}

/* =====================================================================
   TEXTURES (all painted here; nothing copied)
   ===================================================================== */
const BHPAL={winter:{g:'#e8edf2',g2:'#cdd7e2',g3:'#f6f8fa',path:'#d3cec4',edge:'#a89a86',lot:'#55585e',floor:'#c9c3b8'},
  fall:{g:'#6f7b3c',g2:'#8a6630',g3:'#9a7a3a',path:'#b39c78',edge:'#7a6448',lot:'#41444a',floor:'#7a5a34'},
  spring:{g:'#5f9a45',g2:'#4f8a3a',g3:'#7ab05a',path:'#b5a684',edge:'#7a6a50',lot:'#41444a',floor:'#6a5a3a'},
  summer:{g:'#4f8a3a',g2:'#3f7a32',g3:'#6a9a48',path:'#b5a684',edge:'#7a6a50',lot:'#41444a',floor:'#6a5a3a'}};
const BHLEAF={summer:['#3f7a35','#4d8a3a','#356a2e','#5a9040'],spring:['#6fae4a','#86c05a','#5a9e40','#9ccf6a'],fall:['#d9822b','#c0392b','#e6b13a','#b5651d','#a8a030'],winter:['#ffffff']};
function bhGroundBase(c,w,h,S,seed){const P=BHPAL[S],r=bhRng(seed||7);c.fillStyle=P.g;c.fillRect(0,0,w,h);
  for(let i=0;i<900;i++){c.fillStyle=r()<.5?P.g2:P.g3;c.globalAlpha=.08+r()*.18;c.beginPath();c.ellipse(r()*w,r()*h,4+r()*26,3+r()*16,r()*3,0,6.283);c.fill();}c.globalAlpha=1;
  if(S==='fall'){const L=BHLEAF.fall;for(let i=0;i<2600;i++){c.fillStyle=L[(r()*L.length)|0];c.globalAlpha=.5+r()*.5;c.fillRect(r()*w,r()*h,2+r()*3,2+r()*3);}c.globalAlpha=1;}
  if(S==='winter'){for(let i=0;i<1400;i++){c.fillStyle=r()<.7?'rgba(160,180,205,.18)':'rgba(255,255,255,.6)';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*2);}}
  bhNoise(c,w,h,5000,.05,seed||7);}
function bhSkyTex(S){return cvs(64,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h),wi=S==='winter';g.addColorStop(0,wi?'#6f98c8':'#3f7fd0');g.addColorStop(.36,wi?'#a9c4e0':'#8bbbe8');g.addColorStop(.5,wi?'#e4ecf3':'#dbeaf5');g.addColorStop(.54,'#eef3f5');g.addColorStop(1,'#a8b4b8');c.fillStyle=g;c.fillRect(0,0,w,h);});}
function bhCloudTex(){return cvs(256,128,(c,w,h)=>{const r=bhRng(41);for(let i=0;i<26;i++){const x=40+r()*176,y=50+r()*40,rad=14+r()*26,g=c.createRadialGradient(x,y,1,x,y,rad);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h);}});}
function bhRubble(c,w,h,base,seed,sc){const r=bhRng(seed||5);c.fillStyle='#5f5a52';c.fillRect(0,0,w,h);sc=sc||1;
  for(let y=0;y<h;y+=16*sc)for(let x=-20;x<w;){const ww=(18+r()*26)*sc,hh=(12+r()*6)*sc,k=r();c.fillStyle=['#8f8a80','#a09a8e','#7d786e','#b0a99a','#928c7c','#857a6a'][(k*6)|0];
    c.beginPath();c.ellipse(x+ww/2,y+hh/2+r()*3,ww/2-1.5,hh/2-1,0,0,6.283);c.fill();c.fillStyle='rgba(255,255,255,.08)';c.beginPath();c.ellipse(x+ww/2-2,y+hh/2-2,ww/3,hh/4,0,0,6.283);c.fill();x+=ww;}
  bhNoise(c,w,h,w*h/60,.08,seed);}
function bhGraniteTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#9a958c';c.fillRect(0,0,w,h);const r=bhRng(12);for(let i=0;i<5000;i++){c.fillStyle=['#7a766e','#b5b0a6','#8a857c','#c8c2b6','#5f5b55','#a89f92'][(r()*6)|0];c.fillRect(r()*w,r()*h,1+r()*3,1+r()*3);}
  c.fillStyle='rgba(60,70,50,.12)';for(let i=0;i<30;i++){c.beginPath();c.ellipse(r()*w,r()*h,6+r()*20,4+r()*12,r()*3,0,6.283);c.fill();}});}
function bhBoardTex(col,w,h,vert){return cvs(w,h,(c,W,H)=>{c.fillStyle=col;c.fillRect(0,0,W,H);const r=bhRng(23);const n=vert?Math.round(W/24):Math.round(H/24);
  for(let i=0;i<n;i++){const k=.82+r()*.3;c.fillStyle=shade(col,k);if(vert)c.fillRect(i*24+1,0,22,H);else c.fillRect(0,i*24+1,W,22);c.fillStyle='rgba(30,18,8,.55)';if(vert)c.fillRect(i*24,0,2,H);else c.fillRect(0,i*24,W,2);}
  for(let i=0;i<120;i++){c.strokeStyle='rgba(40,25,12,.18)';c.lineWidth=1;c.beginPath();const x=r()*W,y=r()*H;if(vert){c.moveTo(x,y);c.lineTo(x+r()*3,y+20+r()*40);}else{c.moveTo(x,y);c.lineTo(x+20+r()*40,y+r()*3);}c.stroke();}});}
function bhMeshTex(){return cvs(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='rgba(60,64,66,.3)';c.lineWidth=2;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16-64,h);c.stroke();c.beginPath();c.moveTo(i*16-64,0);c.lineTo(i*16,h);c.stroke();c.beginPath();c.moveTo(i*16+64,0);c.lineTo(i*16,h);c.stroke();c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16+64,h);c.stroke();}});}
function bhDotTex(){return cvs(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,240,180,.9)');g.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});}
function bhBlobTex(){return cvs(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.4)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});}
function bhRingTex(){return cvs(128,128,c=>{c.lineWidth=7;c.strokeStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(64,64,54,0,7);c.stroke();c.lineWidth=3;c.strokeStyle='rgba(255,255,255,.5)';c.beginPath();c.arc(64,64,40,0,7);c.stroke();});}
function bhBubTex(){return cvs(64,64,c=>{c.strokeStyle='rgba(235,250,255,.95)';c.lineWidth=5;c.beginPath();c.arc(32,32,22,0,6.283);c.stroke();c.fillStyle='rgba(220,245,255,.25)';c.beginPath();c.arc(32,32,20,0,6.283);c.fill();c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.arc(24,24,6,0,6.283);c.fill();});}
function bhFallTex(){return cvs(64,256,(c,w,h)=>{c.clearRect(0,0,w,h);const r=bhRng(31);for(let i=0;i<70;i++){const x=r()*w,y=r()*h,l=20+r()*60;c.strokeStyle='rgba(255,255,255,'+(.35+r()*.5)+')';c.lineWidth=2+r()*4;c.beginPath();c.moveTo(x,y);c.lineTo(x+r()*2-1,y+l);c.stroke();}
  const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(200,230,240,0)');g.addColorStop(.2,'rgba(200,230,240,.35)');g.addColorStop(.8,'rgba(200,230,240,.35)');g.addColorStop(1,'rgba(200,230,240,0)');c.fillStyle=g;c.fillRect(0,0,w,h);});}
function bhRippleTex(col){return cvs(256,256,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);const r=bhRng(21);for(let i=0;i<500;i++){const x=r()*w,y=r()*h,l=6+r()*22;c.strokeStyle=r()<.55?'rgba(220,240,255,'+(.06+r()*.14)+')':'rgba(10,30,40,'+(.08+r()*.12)+')';c.lineWidth=1+r()*1.6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-2,x+l,y);c.stroke();}});}
/* a sign face: painted letters on wood or metal */
function bhSignTex(w,h,bg,lines,opt){opt=opt||{};return cvs(w,h,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);if(opt.wood){const r=bhRng(3);for(let i=0;i<60;i++){c.strokeStyle='rgba(30,15,5,.18)';c.beginPath();const y=r()*H;c.moveTo(0,y);c.bezierCurveTo(W*.3,y+r()*8-4,W*.6,y+r()*8-4,W,y);c.stroke();}}
  if(opt.border){c.strokeStyle=opt.border;c.lineWidth=Math.max(4,H*.04);rr(c,H*.05,H*.05,W-H*.1,H-H*.1,H*.08);c.stroke();}
  lines.forEach(L=>{let f=L[1];c.font=(L[3]||'800')+' '+f+'px '+(L[4]||'Georgia,serif');while(c.measureText(L[0]).width>W*(L[5]||.9)&&f>10){f-=2;c.font=(L[3]||'800')+' '+f+'px '+(L[4]||'Georgia,serif');}c.fillStyle=L[2];c.textAlign=L[6]||'center';c.textBaseline='middle';c.fillText(L[0],L[7]!=null?L[7]*W:W/2,L[8]!=null?L[8]*H:H/2);});
  if(opt.draw)opt.draw(c,W,H);});}

/* =====================================================================
   VEGETATION AND ROCKS (instanced: one draw per kind)
   ===================================================================== */
let BHGEO=null;
function bhGeos(){if(BHGEO)return BHGEO;dcGeo();const G=DCG,ico=new THREE.IcosahedronGeometry(1,1);const T={};
  /* trunk with bare branches (white: the instance colour makes it brown, or white for birches) */
  {const b=[];dcPut(b,dcTp(.6,1,7),'#ffffff',0,.33,0,.024,.66,.024);const r=bhRng(9);for(let i=0;i<7;i++){const a=i*2.4,y=.42+i*.07,l=.16+r()*.14;dcPut(b,dcTp(.4,1,5),'#f2f2f2',Math.cos(a)*l*.45,y+l*.3,Math.sin(a)*l*.45,.012,l,.012,Math.sin(a)*.9,0,-Math.cos(a)*.9);}
    for(let i=0;i<10;i++){const a=i*1.9+.4,y=.6+(i%4)*.07,l=.1+r()*.08;dcPut(b,dcTp(.4,1,4),'#ececec',Math.cos(a)*(.12+l*.4),y+.06+l*.3,Math.sin(a)*(.12+l*.4),.006,l,.006,Math.sin(a)*1.1,0,-Math.cos(a)*1.1);}T.trunk=bhBake(b);}
  /* leafy crown (white: tinted per tree and per season) */
  {const b=[],r=bhRng(4);[[0,.78,0,.3],[.14,.7,.08,.22],[-.13,.72,-.06,.22],[.04,.9,-.1,.2],[-.06,.68,.15,.2],[.1,.86,.12,.17]].forEach((q,i)=>dcPut(b,ico,['#ffffff','#e6e6e6','#d4d4d4','#f2f2f2'][i%4],q[0],q[1],q[2],q[3]*(1+r()*.1),q[3]*.9,q[3]));T.crown=bhBake(b);}
  /* pine: trunk and four tiers of needles */
  {const b=[];dcPut(b,dcTp(.7,1,6),'#5b4630',0,.17,0,.022,.34,.022);[[.34,.42,.24],[.27,.38,.44],[.2,.34,.62],[.12,.3,.8]].forEach((q,i)=>dcPut(b,G.cone,['#2c5434','#305a36','#2a5032','#33603a'][i],0,q[2]+q[1]/2,0,q[0],q[1],q[0]));T.pine=bhBake(b);}
  /* snow lying on the pine tiers (only shown in winter): steeper and higher than the needles, so they cross cleanly */
  {const b=[];[[.34,.42,.24],[.27,.38,.44],[.2,.34,.62],[.12,.3,.8]].forEach(q=>{const y0=q[2]+q[1]*.42,top=q[2]+q[1]+.025,rb=q[0]*(1-.42)*1.12;dcPut(b,G.cone,'#f4f7fa',0,(y0+top)/2,0,rb,top-y0,rb);});T.snow=bhBake(b);}
  /* boulder: a lumpy icosahedron */
  {const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position,h=(x,y,z)=>{const s=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return s-Math.floor(s);};
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.78+h(Math.round(x*100),Math.round(y*100),Math.round(z*100))*.4;p.setXYZ(i,x*k,y*k*(y<0?.5:.72),z*k);}g.computeVertexNormals();T.rock=g;}
  T.ico=ico;return BHGEO=T;}
/* a stand of trees: L = [x,y,z,kind 0 pine | 1 leafy | 2 birch, height, lean] */
function bhForest(par,L){const G=bhGeos(),r=bhRng(L.length+5),out={trunk:null,crown:null,pine:null,snow:null,leafy:[]};
  const P=L.filter(q=>q[3]===0),D=L.filter(q=>q[3]!==0);
  const tm=bhVC({roughness:.95}),nm=bhVC({roughness:.9});
  out.pine=bhInst(G.pine,nm,P.map(q=>[q[0],q[1]-.2,q[2],q[4]*.42,q[4],q[4]*.42,r()*6.28]),par);
  out.snow=bhInst(G.snow,bhVC({roughness:.7}),P.map(q=>[q[0],q[1]-.2,q[2],q[4]*.42,q[4],q[4]*.42,0]),par);
  const tc=D.map(q=>q[3]===2?bhC('#e9e5dd'):bhC(['#5b4630','#4f3d2a','#665040'][(r()*3)|0]));
  out.trunk=bhInst(G.trunk,tm,D.map(q=>[q[0],q[1]-.15,q[2],q[4]*(q[3]===2?.8:1),q[4],q[4]*(q[3]===2?.8:1),r()*6.28,(q[5]||0)*.05,(q[5]||0)*.04]),par,tc);
  out.crown=bhInst(G.crown,bhVC({roughness:.95}),D.map(q=>[q[0],q[1]-.15,q[2],q[4]*(q[3]===2?.62:.95),q[4]*(q[3]===2?1.05:1),q[4]*(q[3]===2?.62:.95),r()*6.28]),par,D.map(()=>bhC('#4d8a3a')));
  out.kinds=D.map(q=>q[3]);out.seed=L.length;BHO.W.forests.push(out);return out;}
/* season: snow on pines, bare branches in winter, the colour of the leaves */
function bhForestSeason(f,S){f.snow.visible=S==='winter';f.crown.visible=S!=='winter';if(S==='winter')return;const pal=BHLEAF[S],r=bhRng(f.seed+3);
  for(let i=0;i<f.crown.count;i++){const birch=f.kinds[i]===2;let h=pal[(r()*pal.length)|0];if(S==='fall'&&birch)h='#e6c13a';f.crown.setColorAt(i,bhC(h));}if(f.crown.instanceColor)f.crown.instanceColor.needsUpdate=true;}
function bhRocks(par,L,mat){return bhInst(bhGeos().rock,mat||BHO.W.graniteM,L.map(q=>[q[0],q[1],q[2],q[3],q[4],q[5],q[6]||0]),par,L.map((q,i)=>bhC(['#d8d2c8','#c4beb4','#e0dcd2','#b8b2a8'][i%4])));}
/* scatter positions in a ring, avoiding places (fn returns true to skip) */
function bhScatter(n,cx,cz,r0,r1,seed,skip){const r=bhRng(seed),out=[];let g=0;while(out.length<n&&g++<n*30){const a=r()*6.2832,d=Math.sqrt(r0*r0+r()*(r1*r1-r0*r0)),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if(skip&&skip(x,z))continue;out.push([x,z,r()]);}return out;}
/* a flat ellipse lying on the ground, facing up (built as a fan; no Shape curves) */
function bhEllGeo(a,b,n){const P=[0,0,0],U=[.5,.5],I=[];for(let i=0;i<=n;i++){const t=i/n*6.2832;P.push(Math.cos(t)*a,0,-Math.sin(t)*b);U.push(.5+Math.cos(t)*a/2,.5+Math.sin(t)*b/2);}for(let i=1;i<=n;i++)I.push(0,i,i+1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g;}
/* a big flat ground disc whose middle shows a painted texture (uv from the world position, edges clamp) */
function bhGround(par,R,cx,cz,size,tex,y,hole){let g;if(hole){const op=[],hpts=[];for(let i=0;i<72;i++){const t=i/72*6.2832;op.push(new THREE.Vector2(Math.cos(t)*R,Math.sin(t)*R));}for(let i=64;i>0;i--){const t=i/64*6.2832;hpts.push(new THREE.Vector2(hole[0]-cx+Math.cos(t)*hole[2],-(hole[1]-cz)+Math.sin(t)*hole[3]));}const s=new THREE.Shape(op);s.holes.push(new THREE.Path(hpts));g=new THREE.ShapeGeometry(s,1);}
  else g=new THREE.CircleGeometry(R,72);g.rotateX(-Math.PI/2);
  /* make sure every triangle faces up (a shape with a hole can come out wound the other way) */
  if(g.index){const ix=g.index.array,P=g.attributes.position;for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],ux=P.getX(b)-P.getX(a),uz=P.getZ(b)-P.getZ(a),vx=P.getX(c)-P.getX(a),vz=P.getZ(c)-P.getZ(a);if(uz*vx-ux*vz<0){ix[i+1]=c;ix[i+2]=b;}}g.index.needsUpdate=true;}
  g.computeVertexNormals();const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){uv.setXY(i,.5+p.getX(i)/size,.5-p.getZ(i)/size);}
  const m=new THREE.Mesh(g,bhStd({map:tex,roughness:.97}));m.position.set(cx,y||0,cz);par.add(m);return m;}

/* =====================================================================
   VEHICLES: our blue minivan and a couple of parked cars (simple and solid)
   ===================================================================== */
function bhVan(col){dcGeo();const G=DCG,g=new THREE.Group(),b=[],gl='#1c2a36',dk='#1a1b1f';
  dcPut(b,G.box,col,0,.62,0,1.9,.62,4.9);dcPut(b,G.box,col,0,1.25,-.25,1.84,.7,4.0);dcPut(b,G.sph,col,0,1.0,1.95,.95,.5,.75);   /* body, cabin, rounded nose (front is +z) */
  dcPut(b,G.box,gl,0,1.32,1.55,1.7,.5,.5,-.75,0,0);dcPut(b,G.box,gl,0,1.3,-2.27,1.66,.48,.08);                                     /* windshield, back window */
  [-1,1].forEach(k=>{dcPut(b,G.box,gl,k*.93,1.33,.6,.08,.42,.9);dcPut(b,G.box,gl,k*.93,1.33,-.55,.08,.42,1.1);dcPut(b,G.box,gl,k*.93,1.33,-1.7,.08,.42,.9);
    dcPut(b,G.box,'#d8dde2',k*.97,.82,-.6,.04,.03,.9);dcPut(b,G.box,dk,k*.96,.36,0,.04,.16,4.6);dcPut(b,G.box,'#fff4c8',k*.62,.82,2.47,.36,.14,.06);dcPut(b,G.box,'#c0392b',k*.75,.9,-2.47,.22,.3,.06);});
  dcPut(b,G.box,dk,0,.42,2.48,1.86,.24,.1);dcPut(b,G.box,dk,0,.42,-2.48,1.86,.24,.1);dcPut(b,G.box,'#cfd6dc',0,.62,2.5,.9,.16,.05);
  dcMesh(b,bhVC({roughness:.32,metalness:.45,envMapIntensity:.9}),g);
  const w=[];[[-.86,1.55],[.86,1.55],[-.86,-1.6],[.86,-1.6]].forEach(q=>{dcPut(w,G.cyl,'#15161a',q[0],.36,q[1],.36,.26,.36,0,0,Math.PI/2);dcPut(w,G.cyl,'#aeb3bb',q[0]*1.03,.36,q[1],.2,.25,.2,0,0,Math.PI/2);});dcMesh(w,bhVC({roughness:.6,metalness:.3}),g);
  return g;}
function bhCar(col){dcGeo();const G=DCG,g=new THREE.Group(),b=[],gl='#1c2a36';dcPut(b,G.box,col,0,.6,0,1.8,.55,4.4);dcPut(b,G.box,col,0,1.08,-.3,1.66,.5,2.3);dcPut(b,G.box,gl,0,1.1,.9,1.6,.4,.3,-.6,0,0);
  [-1,1].forEach(k=>{dcPut(b,G.box,gl,k*.84,1.1,-.3,.06,.36,2.0);});[[-.84,1.4],[.84,1.4],[-.84,-1.4],[.84,-1.4]].forEach(q=>dcPut(b,G.cyl,'#15161a',q[0],.34,q[1],.34,.24,.34,0,0,Math.PI/2));
  dcMesh(b,bhVC({roughness:.35,metalness:.4}),g);return g;}

/* =====================================================================
   SEASONAL TEXTURES: painted once per season when first needed, swapped on the materials
   ===================================================================== */
function bhSeasonal(mat,paint){const e={mat,paint,cache:{}};BHO.W.seasonal.push(e);return mat;}
function bhApplySeason(S){const W=BHO.W;W.seasonal.forEach(e=>{if(!e.cache[S]){e.cache[S]=e.paint(S);}if(e.mat.map!==e.cache[S]){e.mat.map=e.cache[S];e.mat.needsUpdate=true;}});
  W.forests.forEach(f=>bhForestSeason(f,S));W.skyM.map=W.skyT[S]||(W.skyT[S]=bhSkyTex(S));W.skyM.needsUpdate=true;if(W.snowy)W.snowy.forEach(o=>o.visible=S==='winter');}

/* =====================================================================
   THE PARK: the parking lot, the Trailside Museum building, the trailhead map board, the fox den,
   the owl aviary and the deer yard. Great Blue Hill rises behind, with its tower on top.
   ===================================================================== */
function bhParkTex(S){const P=BHPAL[S];return cvs(1024,1024,(c,w,h)=>{bhGroundBase(c,w,h,S,11);const X=x=>(x+80)/160*w,Z=z=>(z+80)/160*h,k=w/160;
  /* the parking lot, its lines, and plowed snow banks in winter */
  c.fillStyle=P.lot;c.fillRect(X(-25),Z(.6),23*k,15.6*k);const r=bhRng(5);for(let i=0;i<900;i++){c.fillStyle='rgba(255,255,255,'+(r()*.06)+')';c.fillRect(X(-25)+r()*23*k,Z(.6)+r()*15.6*k,2,2);}
  c.fillStyle='#e8e6de';for(let i=0;i<=7;i++){const x=-24+i*2.8;c.fillRect(X(x)-1.5,Z(1.2),3,5.2*k);c.fillRect(X(x)-1.5,Z(9.8),3,5.2*k);}
  if(S==='winter'){c.fillStyle='rgba(245,248,252,.95)';for(let i=0;i<40;i++){c.beginPath();c.ellipse(X(-25+i*.6),Z(.6),10+r()*8,6+r()*5,0,0,6.283);c.fill();c.beginPath();c.ellipse(X(-25+i*.6),Z(16.2),10+r()*8,6+r()*5,0,0,6.283);c.fill();}}
  /* paths: the walk past the animals, to the door, and to the map board */
  const path=(x0,z0,x1,z1,wd)=>{c.strokeStyle=P.edge;c.lineCap='round';c.lineWidth=(wd+.35)*k;c.beginPath();c.moveTo(X(x0),Z(z0));c.lineTo(X(x1),Z(z1));c.stroke();c.strokeStyle=P.path;c.lineWidth=wd*k;c.stroke();};
  path(-3,8,-1,1.2,2.2);path(-3,2.5,46,2.5,2.4);path(9,2.5,9,-5.6,2.4);path(-2,1,0,-.6,2.6);
  const r2=bhRng(9);for(let i=0;i<1600;i++){c.fillStyle='rgba(60,50,40,'+(r2()*.12)+')';c.fillRect(X(-3+r2()*49),Z(1.4+r2()*2.2),2,2);}
  /* wood chips in the fox den and the owl house, packed earth in the deer yard */
  c.fillStyle=S==='winter'?'#e2e4e6':'#8a6a46';c.fillRect(X(17.7),Z(-7),4.6*k,7.1*k);c.fillRect(X(27.1),Z(-6.8),5.8*k,6.9*k);
  c.fillStyle=S==='winter'?'rgba(150,140,125,.35)':'rgba(110,90,60,.5)';for(let i=0;i<60;i++){c.beginPath();c.ellipse(X(29+r2()*16),Z(6.5+r2()*11),8+r2()*20,5+r2()*12,r2()*3,0,6.283);c.fill();}
  /* under the museum */
  c.fillStyle='#6a665e';c.fillRect(X(1.8),Z(-16.2),14.4*k,10.4*k);});}
function bhHillFarTex(S){return cvs(1024,512,(c,w,h)=>{const wi=S==='winter',r=bhRng(8);c.fillStyle=wi?'#a9a49a':S==='fall'?'#8a6a3a':'#3f6a36';c.fillRect(0,0,w,h);
  const cols=wi?['#6a5e52','#7a746a','#4e4a42','#e9edf0','#e9edf0','#8a8278']:S==='fall'?['#b5651d','#d9822b','#8a3a20','#2f5034','#c7a030']:['#2f5034','#3f6a3a','#4f7a40','#25432c'];
  for(let i=0;i<60000;i++){c.fillStyle=cols[(r()*cols.length)|0];c.globalAlpha=.45+r()*.5;const x=r()*w,y=r()*h;if(wi&&r()<.5)c.fillRect(x,y,1,3+r()*4);else c.fillRect(x,y,1.5+r()*2,1+r()*2);}c.globalAlpha=1;});}
function bhRoofTex(S){return cvs(256,256,(c,w,h)=>{c.fillStyle='#3e3631';c.fillRect(0,0,w,h);const r=bhRng(6);for(let y=0;y<h;y+=16)for(let x=(y/16%2)*12-12;x<w;x+=24){c.fillStyle=shade('#4a403a',.75+r()*.45);c.fillRect(x+1,y+1,22,14);}
  if(S==='winter'){c.fillStyle='rgba(244,247,250,.94)';c.fillRect(0,0,w,h);c.fillStyle='rgba(180,195,210,.25)';for(let y=8;y<h;y+=16)c.fillRect(0,y,w,2);}});}
function bhBuildPark(W){const A=new THREE.Group();W.scene.add(A);W.areas.park=A;dcGeo();const G=DCG;
  const gm=bhGround(A,330,0,0,160,null,0);bhSeasonal(gm.material,bhParkTex);
  /* Great Blue Hill in the distance, with the stone tower on its top */
  {const m=new THREE.Mesh(new THREE.SphereGeometry(1,48,16,0,6.2832,0,Math.PI/2),bhStd({roughness:1}));bhSeasonal(m.material,bhHillFarTex);m.scale.set(210,72,130);m.position.set(-40,-2,-270);A.add(m);
    const t=bhStd({color:bhC('#8c867a'),roughness:.95});box(5,9,5,t,-40,73.5,-270,A);box(9,5,6,t,-30,71.5,-266,A);
    const h2=new THREE.Mesh(new THREE.SphereGeometry(1,32,12,0,6.2832,0,Math.PI/2),m.material);h2.scale.set(150,40,90);h2.position.set(150,-2,-300);A.add(h2);}
  /* the museum: a stone base and wood siding, a gable roof, a sign over the door */
  {const fr=cvs(1024,308,(c,w,h)=>{const sb=h*.71;c.fillStyle='#6e4a30';c.fillRect(0,0,w,sb);for(let x=0;x<w;x+=12){c.fillStyle=shade('#6e4a30',.82+((x*7)%5)*.07);c.fillRect(x+1,0,10,sb);c.fillStyle='rgba(25,15,8,.6)';c.fillRect(x,0,1.5,sb);}
      c.fillStyle='#5f5a52';c.fillRect(0,sb,w,5);
      const rb=document.createElement('canvas');rb.width=w;rb.height=h-sb;bhRubble(rb.getContext('2d'),w,h-sb,'#8f8a80',4,1.05);c.drawImage(rb,0,sb);
      const win=(x,y,ww,hh)=>{c.fillStyle='#efe6d2';c.fillRect(x-6,y-6,ww+12,hh+12);const g=c.createLinearGradient(0,y,0,y+hh);g.addColorStop(0,'#9fb8c8');g.addColorStop(1,'#2a3a46');c.fillStyle=g;c.fillRect(x,y,ww,hh);c.fillStyle='#efe6d2';c.fillRect(x+ww/2-2,y,4,hh);c.fillRect(x,y+hh/2-2,ww,4);c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.moveTo(x+4,y+hh-4);c.lineTo(x+ww*.4,y+4);c.lineTo(x+ww*.55,y+4);c.lineTo(x+12,y+hh-4);c.fill();};
      [120,280,700,860].forEach(x=>win(x,70,92,96));
      const dx=w/2-58;c.fillStyle='#3a2414';c.fillRect(dx-8,h*.27,132,h*.73);c.fillStyle='#7a4a28';c.fillRect(dx,h*.3,56,h*.7);c.fillRect(dx+60,h*.3,56,h*.7);c.fillStyle='#2a3a46';c.fillRect(dx+8,h*.36,40,h*.22);c.fillRect(dx+68,h*.36,40,h*.22);
      c.fillStyle='#d9b04a';c.fillRect(dx+48,h*.62,6,14);c.fillRect(dx+62,h*.62,6,14);});
    const sd=cvs(1024,308,(c,w,h)=>{const sb=h*.71;for(let x=0;x<w;x+=12){c.fillStyle=shade('#6e4a30',.82+((x*7)%5)*.07);c.fillRect(x,0,12,sb);c.fillStyle='rgba(25,15,8,.6)';c.fillRect(x,0,1.5,sb);}
      const rb=document.createElement('canvas');rb.width=w;rb.height=h-sb;bhRubble(rb.getContext('2d'),w,h-sb,'#8f8a80',9,1.05);c.drawImage(rb,0,sb);
      [200,480,760].forEach(x=>{c.fillStyle='#efe6d2';c.fillRect(x-6,64,104,108);c.fillStyle='#34485a';c.fillRect(x,70,92,96);c.fillStyle='#efe6d2';c.fillRect(x+44,70,4,96);});});
    const mF=bhStd({map:fr,roughness:.9}),mS=bhStd({map:sd,roughness:.9}),mR=bhStd({color:bhC('#3e3631'),roughness:.9});
    bhBox(14,4.2,10,[mS,mS,mR,mR,mF,mS],9,2.1,-11,A);
    const sh=new THREE.Shape();sh.moveTo(-5,0);sh.lineTo(5,0);sh.lineTo(0,3.2);sh.closePath();const gg=new THREE.ExtrudeGeometry(sh,{depth:14,bevelEnabled:false});gg.rotateY(Math.PI/2);gg.translate(2,4.2,-11);
    const gab=bhStd({map:bhBoardTex('#6e4a30',256,128,true),roughness:.9});A.add(new THREE.Mesh(gg,[gab,mR]));
    const roofM=bhSeasonal(bhStd({roughness:.85}),bhRoofTex),a=Math.atan2(3.2,5),L=Math.hypot(5,3.2);
    [[-1,-13.5],[1,-8.5]].forEach(q=>{const sg=q[0],n=new THREE.Vector3(0,Math.cos(a),sg*Math.sin(a)),d=new THREE.Vector3(0,-Math.sin(a),sg*Math.cos(a)),cpos=new THREE.Vector3(9,5.8,q[1]).addScaledVector(n,.06).addScaledVector(d,.28);
      const sl=new THREE.Mesh(new THREE.BoxGeometry(15,.22,L+.7),roofM);sl.position.copy(cpos);sl.rotation.x=-sg*a;A.add(sl);});
    box(.9,2.6,.9,bhStd({map:rep(bhGraniteTex(),1,2),roughness:.95}),5,7.4,-12.6,A);
    const sg=bhSignTex(1024,170,'#3b2414',[['TRAILSIDE MUSEUM',112,'#f1e2bd']],{wood:1,border:'#c9a86a'});const sm=bhStd({map:sg,roughness:.8}),sw=bhStd({color:bhC('#3b2414')});
    bhBox(4.6,.76,.3,[sw,sw,sw,sw,sm,sw],9,3.55,-6.0,A);
    box(3.2,.3,1.1,bhStd({map:bhGraniteTex(),roughness:.95}),9,.1,-5.4,A);}
  /* the trailhead board: a small roof over a big picture map */
  {const mt=cvs(1024,585,(c,w,h)=>{c.fillStyle='#e9dfc2';c.fillRect(0,0,w,h);c.strokeStyle='#5a3a20';c.lineWidth=18;c.strokeRect(9,9,w-18,h-18);
      const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfe3c2');g.addColorStop(1,'#a9c98e');c.fillStyle=g;c.fillRect(24,24,w-48,h-48);
      c.fillStyle='#6f9a5a';c.beginPath();c.moveTo(60,330);c.quadraticCurveTo(250,40,470,300);c.lineTo(470,340);c.lineTo(60,340);c.fill();c.fillStyle='#8a8478';c.fillRect(252,110,22,40);
      c.strokeStyle='#d0302a';c.lineWidth=7;c.setLineDash([3,14]);c.lineCap='round';c.beginPath();c.moveTo(500,470);c.bezierCurveTo(380,420,180,330,262,150);c.stroke();c.setLineDash([]);
      c.fillStyle='#4f8fc0';c.beginPath();c.ellipse(820,170,120,70,0,0,6.283);c.fill();c.fillStyle='#4f8fc0';c.beginPath();c.ellipse(720,420,90,52,0,0,6.283);c.fill();
      c.fillStyle='#7a4a28';c.fillRect(470,430,80,56);c.fillStyle='#3e3631';c.beginPath();c.moveTo(460,432);c.lineTo(510,396);c.lineTo(560,432);c.fill();
      c.font='70px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🦦',720,420);c.fillText('🦆',820,170);c.fillText('🦉',600,300);c.fillText('⛰️',262,240);
      c.fillStyle='#ffd23f';c.beginPath();for(let i=0;i<10;i++){const an=i/10*6.283-1.57,rr2=i%2?12:28;c.lineTo(510+Math.cos(an)*rr2,520+Math.sin(an)*rr2);}c.fill();
      c.fillStyle='#2a2a2a';c.font='800 34px Georgia,serif';c.fillText('Great Blue Hill',262,370);c.fillText('Houghton\'s Pond',820,262);c.fillText('Otters',720,490);c.fillText('Animals',600,350);
      c.font='800 46px Georgia,serif';c.fillStyle='#3a2414';c.fillText('BLUE HILLS RESERVATION',w/2,56);});
    const wd=bhStd({color:bhC('#5a3a20'),roughness:.9}),mm=bhStd({map:mt,roughness:.8});
    [-2.4,.4].forEach(x=>box(.18,2.9,.18,wd,x,1.45,-1.6,A));bhBox(2.9,1.65,.12,[wd,wd,wd,wd,mm,wd],-1,1.65,-1.6,A);
    const rf=box(3.6,.12,1.0,bhStd({color:bhC('#3e3631'),roughness:.9}),-1,2.98,-1.55,A);rf.rotation.x=.28;}
  /* the fox den: rocks, a flat rock to sleep on, a glass window in front, wire mesh around */
  W.glassM=bhStd({color:bhC('#cfe6ee'),roughness:.05,metalness:.1,transparent:true,opacity:.16,depthWrite:false,envMapIntensity:.8});
  W.meshM=new THREE.MeshBasicMaterial({map:rep(bhMeshTex(),6,2.5),transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true});
  const post=bhStd({color:bhC('#5a4632'),roughness:.9}),meshPanel=(x0,z0,x1,z1,y0,y1,ry)=>{const L=Math.hypot(x1-x0,z1-z0),m=new THREE.Mesh(new THREE.PlaneGeometry(L,y1-y0),W.meshM);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.rotation.y=Math.atan2(-(z1-z0),x1-x0);m.renderOrder=3;A.add(m);return m;};
  {[[17.6,.2],[22.4,.2],[22.4,-7],[17.6,-7]].forEach(q=>box(.14,2.6,.14,post,q[0],1.3,q[1],A));meshPanel(22.4,.2,22.4,-7,0,2.6);meshPanel(17.6,-7,17.6,.2,0,2.6);meshPanel(17.6,-7,22.4,-7,0,2.6);
    box(4.8,.14,.16,post,20,1.98,.2,A);box(4.8,.2,.16,post,20,.1,.2,A);const gp=new THREE.Mesh(new THREE.PlaneGeometry(4.6,1.78),W.glassM);gp.position.set(20,1.0,.2);gp.renderOrder=5;A.add(gp);
    const sgn=bhSignTex(512,256,'#3b2414',[['RED FOX',74,'#f1e2bd',null,null,.9,null,.5,.3],['🦊',90,'#fff',null,'sans-serif',.9,null,.5,.7]],{wood:1,border:'#c9a86a'});
    const smt=bhStd({map:sgn,roughness:.8});bhBox(1.0,.5,.08,[post,post,post,post,smt,post],23.4,1.15,.9,A).rotation.y=-.3;box(.08,1.0,.08,post,23.4,.5,.86,A);}
  /* the owl house: a tall wire-mesh room with a dead tree branch to perch on */
  {[[27,.2],[30,.2],[33,.2],[33,-6.8],[27,-6.8]].forEach(q=>box(.16,4,.16,post,q[0],2,q[1],A));[[27,.2,33,.2],[33,.2,33,-6.8],[33,-6.8,27,-6.8],[27,-6.8,27,.2]].forEach(q=>{meshPanel(q[0],q[1],q[2],q[3],0,4);});
    box(6.2,.16,.16,post,30,4,.2,A);box(6.2,.16,.16,post,30,4,-6.8,A);const roof=new THREE.Mesh(new THREE.PlaneGeometry(6,7),W.meshM);roof.rotation.x=-Math.PI/2;roof.position.set(30,4,-3.3);roof.renderOrder=3;A.add(roof);
    const bark=bhStd({color:bhC('#6a5a4a'),roughness:1});cyl(.1,.16,2.5,bark,30.2,1.25,-4.2,A,8);const br=cyl(.07,.09,3.6,bark,30.1,2.05,-3.6,A,8);br.rotation.z=Math.PI/2+.04;const br2=cyl(.04,.06,1.0,bark,30.6,2.5,-3.9,A,6);br2.rotation.z=-.7;
    const sgn=bhSignTex(512,256,'#3b2414',[['OWLS',80,'#f1e2bd',null,null,.9,null,.5,.3],['🦉',90,'#fff',null,'sans-serif',.9,null,.5,.7]],{wood:1,border:'#c9a86a'});
    const smt=bhStd({map:sgn,roughness:.8});bhBox(1.0,.5,.08,[post,post,post,post,smt,post],26.2,1.15,.9,A).rotation.y=.3;box(.08,1.0,.08,post,26.2,.5,.86,A);}
  /* the deer yard: a split rail fence and a little wooden shelter */
  {const rail=bhStd({color:bhC('#8a7258'),roughness:.95}),X0=28,X1=46,Z0=5.5,Z1=18;const side=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.ceil(L/2.4),ry=Math.atan2(-(z1-z0),x1-x0);
      for(let i=0;i<=n;i++){const k=i/n;box(.16,1.25,.16,rail,bhL(x0,x1,k),.62,bhL(z0,z1,k),A);}[.55,1.05].forEach(y=>{const m=box(L,.1,.09,rail,(x0+x1)/2,y,(z0+z1)/2,A);m.rotation.y=ry;});};
    side(X0,Z0,X1,Z0);side(X1,Z0,X1,Z1);side(X1,Z1,X0,Z1);side(X0,Z1,X0,Z0);
    const wd=bhStd({map:bhBoardTex('#7a5a3a',128,128,true),roughness:.9});box(5,2.4,.16,wd,41,1.2,17.4,A);box(.16,2.0,2.2,wd,38.6,1.0,16.4,A);box(.16,2.0,2.2,wd,43.4,1.0,16.4,A);const lr=box(5.6,.14,2.8,bhSeasonal(bhStd({roughness:.85}),bhRoofTex),41,2.45,16.3,A);lr.rotation.x=-.18;
    const sgn=bhSignTex(512,256,'#3b2414',[['WHITE-TAILED DEER',56,'#f1e2bd',null,null,.92,null,.5,.3],['🦌',90,'#fff',null,'sans-serif',.9,null,.5,.7]],{wood:1,border:'#c9a86a'});
    const smt=bhStd({map:sgn,roughness:.8});bhBox(1.2,.6,.08,[post,post,post,post,smt,post],30.2,1.25,4.6,A).rotation.y=Math.PI;box(.08,1.1,.08,post,30.2,.55,4.6,A);}
  /* the den rocks and the fox's sleeping rock */
  W.graniteM=bhStd({map:bhGraniteTex(),roughness:.95});
  bhRocks(A,[[18.6,.2,-6.0,1.3,1.0,1.1,.5],[21.2,.1,-6.2,1.5,1.2,1.0,1.4],[19.2,.0,-4.6,.8,.6,.7,2.2],[21.8,.0,-3.6,.7,.5,.6,.3],[25,.0,3.6,.6,.4,.5,1],[34.5,.0,.9,.5,.4,.5,2],[-6,0,-2.5,.8,.6,.7,.4],[14,0,-4.2,.7,.5,.6,1.2],[47.5,0,3,.9,.7,.8,2.5],[27.5,0,10,.6,.4,.6,.4],[44,0,8,.7,.5,.7,1.6]]);
  {const sr=cyl(.95,1.05,.55,W.graniteM,20,.25,-3.3,A,12);W.foxRock=sr;}
  /* cars in the lot: our minivan and two more */
  {const v=bhVan('#2d7fe0');v.position.set(-14.2,0,3.8);v.rotation.y=Math.PI;A.add(v);W.van=v;const c1=bhCar('#c0c4ca');c1.position.set(-19.8,0,3.8);c1.rotation.y=Math.PI;A.add(c1);const c2=bhCar('#8a2b2b');c2.position.set(-8.6,0,12.4);A.add(c2);}
  /* trees: around the edges, a clearing in front of the far hill */
  {const L=bhScatter(190,0,0,9,98,77,(x,z)=>(x>-32&&x<0&&z>-1.5&&z<24)||(x>-1&&x<18.5&&z>-18&&z<-4)||(x>-5&&x<3&&z>-4.5&&z<1.5)||(x>-7&&x<49&&z>-1&&z<5.5)||(x>16.5&&x<34.5&&z>-8.5&&z<1.5)||(x>26.5&&x<47.5&&z>4&&z<19.5)||(z<-17&&x>-55&&x<12&&z>-140)).map((q,i)=>[q[0],0,q[1],i%5<2?0:(i%7===0?2:1),9+q[2]*7,q[2]-.5]);
    [[33,13],[44.5,12],[29.5,16.5]].forEach(q=>L.push([q[0],0,q[1],1,8,0]));W.parkTrees=bhForest(A,L);}
  W.parkHillP=new THREE.Vector3(-40,60,-270);}

/* =====================================================================
   ANIMALS, built from solid shapes (vertex colours), each with a few hinged parts to move
   ===================================================================== */
function bhGrp(par,x,y,z){const g=new THREE.Group();g.position.set(x||0,y||0,z||0);par.add(g);return g;}
/* --- the river otter: long, low and sleek; front is +z. About 1.1 m from nose to tail tip --- */
function bhOtterMake(M){const G=DCG,g=new THREE.Group(),ch=bhGrp(g),dk='#3a2414',md='#57381f',lt='#a0805c';let b=[];
  dcPut(b,G.sph,md,0,0,0,.1,.092,.16);dcPut(b,G.sph,lt,0,-.034,.055,.074,.058,.11);dcMesh(b,M,ch);
  const fl=[],hl=[];
  [0,1].forEach(s=>{const sg=s?-1:1,f=bhGrp(ch,sg*.064,-.05,.085);b=[];dcPut(b,G.cyl,md,0,-.032,0,.025,.066,.025);dcPut(b,G.sph,dk,0,-.068,.016,.03,.015,.04);dcMesh(b,M,f);fl.push(f);});
  const hd=bhGrp(ch,0,.035,.15);b=[];
  dcPut(b,G.sph,md,0,-.005,.03,.074,.068,.09);dcPut(b,G.sph,md,0,.02,.105,.073,.06,.084);dcPut(b,G.sph,lt,0,-.012,.128,.064,.04,.06);dcPut(b,G.sph,lt,0,-.004,.174,.047,.035,.047);
  dcPut(b,G.sph,'#141010',0,.014,.213,.019,.013,.012);dcPut(b,G.sph,'#0a0a0a',.036,.04,.145,.012,.012,.01);dcPut(b,G.sph,'#0a0a0a',-.036,.04,.145,.012,.012,.01);
  dcPut(b,G.sph,'#ffffff',.034,.045,.154,.004,.004,.003);dcPut(b,G.sph,'#ffffff',-.038,.045,.154,.004,.004,.003);
  [1,-1].forEach(sg=>{dcPut(b,G.sph,md,sg*.056,.054,.085,.017,.015,.01);for(let i=0;i<3;i++)dcPut(b,G.cyl,'#efe8dc',sg*.085,-.006+(i-1)*.009,.198,.0018,.085,.0018,0,-sg*.4,-sg*(Math.PI/2-.15+(i-1)*.12));});
  dcMesh(b,M,hd);
  const hp=bhGrp(ch,0,0,-.12);b=[];dcPut(b,G.sph,md,0,0,-.1,.104,.094,.17);dcPut(b,G.sph,lt,0,-.03,-.06,.078,.058,.11);dcMesh(b,M,hp);
  [0,1].forEach(s=>{const sg=s?-1:1,f=bhGrp(hp,sg*.07,-.04,-.17);b=[];dcPut(b,G.sph,md,0,0,0,.04,.05,.06);dcPut(b,G.sph,dk,0,-.05,.03,.046,.012,.07);for(let k=0;k<4;k++)dcPut(b,G.sph,dk,(k-1.5)*.021,-.05,.096,.011,.01,.02);dcMesh(b,M,f);hl.push(f);});
  const tl=bhGrp(hp,0,-.005,-.25);b=[];dcPut(b,G.cone,md,0,0,-.2,.052,.42,.04,-Math.PI/2);dcMesh(b,M,tl);
  g.traverse(o=>o.frustumCulled=false);
  return {g,ch,hd,hp,tl,fl,hl,p:new THREE.Vector3(),yaw:0,pit:0,rol:0,ph:Math.random()*6,wa:.12,arch:0,kick:.4,flx:-.9,hdx:0,hdy:0,sp:0,mode:'loop',u:0,dir:1,th:0,tgt:new THREE.Vector3(),land:0,s:0};}
function bhOtterPose(O){O.g.position.copy(O.p);O.g.rotation.set(O.pit,O.yaw,O.rol,'YXZ');const w=O.wa,ph=O.ph;
  O.hp.rotation.x=O.arch+w*Math.sin(ph);O.tl.rotation.x=w*1.5*Math.sin(ph-1.2)+O.arch*.5;O.hd.rotation.x=-O.arch*.6-w*.45*Math.sin(ph+.7)+O.hdx;O.hd.rotation.y=O.hdy;
  if(O.land){const a=Math.sin(ph);O.fl[0].rotation.x=O.fl[1].rotation.x=.55*a;O.hl[0].rotation.x=O.hl[1].rotation.x=-.6*a;}
  else{O.fl[0].rotation.x=O.fl[1].rotation.x=O.flx;O.hl[0].rotation.x=O.kick*Math.sin(ph*1.3);O.hl[1].rotation.x=O.kick*Math.sin(ph*1.3+Math.PI);}}
/* --- the red fox, curled up asleep: orange coat, black legs, a white-tipped bushy tail around its nose --- */
function bhFoxMake(M){const G=DCG,g=new THREE.Group(),bd=bhGrp(g,0,0,0),o='#c8601e',o2='#d9772e',wh='#f2ebe0',dk='#2a1a12';let b=[];
  dcPut(b,G.sph,o,0,.14,0,.21,.14,.25);dcPut(b,G.sph,o2,-.1,.13,-.13,.17,.13,.16);dcPut(b,G.sph,o,.11,.12,.13,.15,.12,.14);dcPut(b,G.sph,dk,.16,.04,.2,.05,.035,.08,0,.5,0);dcPut(b,G.sph,dk,.06,.035,.24,.045,.03,.07,0,.9,0);
  dcMesh(b,M,bd);
  const hd=bhGrp(g,.15,.15,.2);hd.rotation.set(.15,-2.35,0);b=[];
  dcPut(b,G.sph,o,0,0,0,.085,.075,.095);dcPut(b,G.cone,o,0,-.012,.11,.042,.12,.038,Math.PI/2);dcPut(b,G.sph,wh,0,-.035,.05,.06,.035,.075);dcPut(b,G.sph,'#141010',0,-.008,.172,.016,.014,.014);
  const ears=[];[1,-1].forEach(sg=>{const e=bhGrp(hd,sg*.05,.065,-.01);const eb=[];dcPut(eb,G.cone,o,0,.04,0,.035,.085,.022,0,0,-sg*.25);dcPut(eb,G.cone,dk,sg*-.004,.07,0,.018,.03,.016,0,0,-sg*.25);dcMesh(eb,M,e);ears.push(e);});
  dcMesh(b,M,hd);
  const shut=[],open=[];[1,-1].forEach(sg=>{const sm=dcMesh((()=>{const q=[];dcPut(q,G.sph,'#2a1a12',sg*.042,.022,.07,.022,.005,.012,0,0,sg*.2);return q;})(),M,hd);shut.push(sm);const om=dcMesh((()=>{const q=[];dcPut(q,G.sph,'#e0a020',sg*.042,.024,.07,.018,.016,.012);dcPut(q,G.sph,'#0a0a0a',sg*.043,.024,.08,.008,.013,.006);return q;})(),M,hd);om.visible=false;open.push(om);});
  const tl=bhGrp(g,-.16,.1,-.12);b=[];const T=[[0,0,0,.09],[.06,.0,.17,.1],[.17,-.01,.29,.095],[.3,-.02,.36,.085],[.42,-.03,.36,.07]];
  T.forEach((q,i)=>dcPut(b,G.sph,i===4?wh:(i%2?o2:o),q[0],q[1],q[2],q[3]*1.05,q[3]*.85,q[3]*1.15));dcMesh(b,M,tl);
  g.traverse(x=>x.frustumCulled=false);return {g,bd,hd,ears,shut,open,tl,twT:-9,wakeT:-9};}
/* --- owls: the big snowy owl (white with dark flecks, yellow eyes) and the little grey screech owl with ear tufts --- */
function bhOwlMake(M,big){const G=DCG,g=new THREE.Group(),c=big?'#f4f2ec':'#8f8b83',c2=big?'#fbfaf6':'#a9a59c',sc=big?1:.5;let b=[];const r=bhRng(big?3:8);
  dcPut(b,G.sph,c,0,.25,0,.17,.25,.15);dcPut(b,G.sph,c2,0,.2,.06,.13,.17,.1);
  for(let i=0;i<(big?22:16);i++){const a=r()*3.4-1.7+Math.PI,v=r()*1.4-.5,nx=Math.sin(a)*Math.cos(v),ny=Math.sin(v),nz=Math.cos(a)*Math.cos(v);dcPut(b,G.sph,big?'#3a3a3a':'#5a5650',nx*.168,.25+ny*.245,nz*.148,.024,.012,.016,0,a,0);}
  [1,-1].forEach(sg=>{dcPut(b,G.sph,'#d9cfb8',sg*.05,-.01,.05,.04,.03,.05);for(let k=0;k<3;k++)dcPut(b,G.cone,'#2a2a2a',sg*.05+(k-1)*.022,-.03,.09,.008,.03,.008,Math.PI/2+.4,0,0);});
  dcMesh(b,M,g);
  const wings=[];[1,-1].forEach(sg=>{const w=bhGrp(g,sg*.15,.36,-.02);const q=[];dcPut(q,G.sph,c,0,-.1,0,.055,.2,.13);for(let i=0;i<6;i++)dcPut(q,G.sph,big?'#3a3a3a':'#6a665e',sg*.03,-.04-i*.04,-.02+((i*37)%5)*.02,.012,.02,.016);dcMesh(q,M,w);wings.push(w);});
  const hd=bhGrp(g,0,.5,0);b=[];dcPut(b,G.sph,c,0,0,0,.15,.13,.14);dcPut(b,G.sph,c2,0,-.005,.085,.12,.105,.06);dcPut(b,G.cone,'#2a2a2a',0,-.03,.15,.018,.045,.016,Math.PI/2+.5,0,0);
  if(!big)[1,-1].forEach(sg=>dcPut(b,G.cone,c,sg*.08,.12,0,.035,.09,.03,0,0,-sg*.3));
  if(big)for(let i=0;i<8;i++){const a=r()*2-1+Math.PI,v=r()*.8;dcPut(b,G.sph,'#4a4a4a',Math.sin(a)*.14*Math.cos(v),Math.sin(v)*.12,Math.cos(a)*.13*Math.cos(v),.016,.008,.01,0,a,0);}
  dcMesh(b,M,hd);
  const eyes=[];[1,-1].forEach(sg=>{const e=bhGrp(hd,sg*.052,.022,.124);const q=[];dcPut(q,G.sph,big?'#f0c419':'#e9b318',0,0,0,.036,.036,.022);dcPut(q,G.sph,'#0a0a0a',0,0,.016,.019,.019,.01);dcPut(q,G.sph,'#ffffff',-.008,.01,.024,.006,.006,.004);dcMesh(q,M,e);eyes.push(e);});
  g.scale.setScalar(big?1.25:1.1);g.traverse(x=>x.frustumCulled=false);return {g,hd,eyes,wings,big,blinkT:2+Math.random()*3,blink:0,turnT:-9,look:0,flapT:-9,hootT:-9};}
/* --- the white-tailed deer: long legs, big ears, a white tail that flags up --- */
function bhDeerMake(M,coat,s){const G=DCG,g=new THREE.Group(),wh='#f2eee6',dk='#1e1814',bl='#5a4636';let b=[];
  dcPut(b,G.sph,coat,0,1.0,0,.24,.27,.62);dcPut(b,G.sph,wh,0,.86,.02,.17,.12,.46);dcPut(b,G.sph,coat,0,1.02,.42,.22,.26,.26);dcPut(b,G.sph,coat,0,1.03,-.42,.22,.26,.26);
  dcPut(b,G.sph,wh,0,1.0,-.6,.12,.17,.06);dcMesh(b,M,g);
  const legs=[];[[.13,.42],[-.13,.42],[.13,-.42],[-.13,-.42]].forEach((q,i)=>{const up=bhGrp(g,q[0],.92,q[1]),fr=i<2;const a=[];dcPut(a,G.sph,coat,0,0,0,.07,.12,.1);dcPut(a,dcTp(.7,1,8),coat,0,-.24,fr?0:-.02,.045,.44,.05);dcMesh(a,M,up);
    const lo=bhGrp(up,0,-.44,fr?0:-.03);const l2=[];dcPut(l2,dcTp(.8,1,8),bl,0,-.2,0,.025,.4,.027);dcPut(l2,G.cyl,dk,0,-.43,.01,.03,.07,.036);dcMesh(l2,M,lo);legs.push({up,lo,fr,ph:i===0||i===3?0:Math.PI});});
  const tail=bhGrp(g,0,1.16,-.6);b=[];dcPut(b,G.sph,coat,0,-.08,-.02,.06,.13,.035);dcPut(b,G.sph,wh,0,-.08,-.045,.055,.12,.02);dcMesh(b,M,tail);
  const nk=bhGrp(g,0,1.12,.48);b=[];dcPut(b,dcTp(.75,1,10),coat,0,.26,0,.09,.52,.1);dcPut(b,G.sph,wh,0,.1,.06,.055,.08,.04);dcMesh(b,M,nk);
  const hd=bhGrp(nk,0,.52,0);b=[];dcPut(b,G.sph,coat,0,0,.06,.085,.09,.13);dcPut(b,dcTp(.7,1,10),coat,0,-.03,.2,.05,.16,.055,Math.PI/2,0,0);dcPut(b,G.sph,dk,0,-.03,.285,.03,.025,.02);dcPut(b,G.sph,wh,0,-.06,.2,.045,.025,.06);
  [1,-1].forEach(sg=>{dcPut(b,G.sph,dk,sg*.06,.03,.12,.017,.019,.015);dcPut(b,G.sph,wh,sg*.065,.045,.105,.022,.008,.02);});dcMesh(b,M,hd);
  const ears=[];[1,-1].forEach(sg=>{const e=bhGrp(hd,sg*.07,.08,0);const q=[];dcPut(q,G.sph,coat,sg*.06,.03,0,.06,.035,.03,0,0,sg*.5);dcPut(q,G.sph,'#e9ddd0',sg*.062,.03,.022,.045,.024,.014,0,0,sg*.5);dcMesh(q,M,e);ears.push(e);});
  g.scale.setScalar(s||1);g.traverse(x=>x.frustumCulled=false);
  return {g,legs,tail,nk,hd,ears,graze:0,grazeW:0,t0:Math.random()*5,flagT:-9,earT:-9,walk:0,ph:0,px:0,pz:0,yaw:0};}
/* --- the painted turtle: dark shell with a red rim, yellow underneath, a head that hides --- */
function bhTurtleMake(M){const G=DCG,g=new THREE.Group(),sh='#30392a',gr='#2a3324',yl='#e0c040',rd='#c0392b';let b=[];
  dcPut(b,G.sph,sh,0,.02,0,.11,.05,.135);dcPut(b,G.sph,yl,0,-.006,0,.1,.025,.125);for(let i=0;i<12;i++){const a=i/12*6.2832;dcPut(b,G.sph,rd,Math.sin(a)*.104,.012,Math.cos(a)*.128,.022,.01,.022);}
  for(let i=0;i<5;i++)dcPut(b,G.sph,'#4a5a3a',0,.062,-.06+i*.03,.03,.008,.02);dcMesh(b,M,g);
  const hd=bhGrp(g,0,.012,.11);b=[];dcPut(b,G.sph,gr,0,0,.03,.028,.024,.045);[1,-1].forEach(sg=>{dcPut(b,G.sph,yl,sg*.022,.0,.03,.006,.004,.03);dcPut(b,G.sph,'#0a0a0a',sg*.019,.008,.055,.006,.006,.005);});dcMesh(b,M,hd);
  const legs=[];[[.08,.08],[-.08,.08],[.08,-.08],[-.08,-.08]].forEach(q=>{const l=bhGrp(g,q[0],-.005,q[1]);const a=[];dcPut(a,G.sph,gr,Math.sign(q[0])*.025,0,0,.035,.012,.022);dcMesh(a,M,l);legs.push(l);});
  b=[];dcPut(b,G.cone,gr,0,.0,-.145,.012,.04,.01,-Math.PI/2);dcMesh(b,M,g);
  g.scale.setScalar(1.6);g.traverse(x=>x.frustumCulled=false);return {g,hd,legs,hide:0,hideT:-9};}
/* --- mallard ducks: green head (daddy) or brown (mommy) --- */
function bhDuckMake(M,male){const G=DCG,g=new THREE.Group(),bc=male?'#9a9a94':'#8a6a48',hc=male?'#1f5a2e':'#7a5a3a';let b=[];
  dcPut(b,G.sph,bc,0,0,0,.12,.075,.2);if(male){dcPut(b,G.sph,'#6a3a26',0,.01,.11,.1,.07,.09);dcPut(b,G.sph,'#2a2a2a',0,.04,-.17,.06,.04,.06,-.5,0,0);}else{for(let i=0;i<10;i++)dcPut(b,G.sph,'#5a4028',((i*37)%9-4)*.022,.05,((i*53)%9-4)*.035,.018,.006,.025);}
  dcPut(b,G.sph,male?'#2a4fa0':'#3a5aa8',.11,.02,-.04,.015,.025,.05);dcMesh(b,M,g);
  const hd=bhGrp(g,0,.1,.12);b=[];dcPut(b,G.sph,hc,0,.02,0,.055,.055,.06);dcPut(b,G.sph,male?'#e6c33a':'#c8873a',0,0,.08,.03,.012,.05);dcPut(b,G.sph,'#0a0a0a',.04,.035,.03,.008,.008,.006);dcPut(b,G.sph,'#0a0a0a',-.04,.035,.03,.008,.008,.006);
  if(male)dcPut(b,G.tor,'#f4f4f0',0,-.035,-.005,.05,.05,.05,Math.PI/2,0,0);dcPut(b,G.cyl,hc,0,-.045,-.01,.04,.06,.04);dcMesh(b,M,hd);
  g.traverse(x=>x.frustumCulled=false);return {g,hd,th:0,r:0,w:0,cx:0,cz:0,dab:-9,qT:-9,ph:Math.random()*6};}
/* --- a little chipmunk: stripes on its back, tail up --- */
function bhChipMake(M){const G=DCG,g=new THREE.Group(),c='#9a6a3a';let b=[];dcPut(b,G.sph,c,0,.05,0,.045,.045,.075);dcPut(b,G.sph,'#e8dcc0',0,.04,.03,.032,.032,.045);
  [[-.018,'#2a1a10'],[0,'#e8dcc0'],[.018,'#2a1a10']].forEach(q=>dcPut(b,G.box,q[1],q[0],.093,-.005,.008,.008,.1));
  dcPut(b,G.sph,c,0,.085,.07,.032,.03,.037);dcPut(b,G.sph,'#0a0a0a',.02,.095,.095,.007,.007,.006);dcPut(b,G.sph,'#0a0a0a',-.02,.095,.095,.007,.007,.006);dcPut(b,G.sph,'#2a1a10',0,.085,.108,.007,.006,.006);
  dcPut(b,G.cone,'#7a5230',0,.1,-.09,.022,.16,.016,-.4,0,0);dcMesh(b,M,g);g.scale.setScalar(1.6);g.traverse(x=>x.frustumCulled=false);return {g,run:0,runT:-9,x0:0,z0:0};}
/* --- a chickadee on a twig --- */
function bhBirdMake(M){const G=DCG,g=new THREE.Group();let b=[];dcPut(b,G.sph,'#8a8a88',0,.03,-.01,.035,.03,.048);dcPut(b,G.sph,'#e8e0d0',0,.022,.012,.03,.026,.036);dcPut(b,G.box,'#6a6a68',0,.03,-.07,.03,.008,.05,.4,0,0);
  const hd=bhGrp(g,0,.065,.02);const h=[];dcPut(h,G.sph,'#f4f2ec',0,0,0,.026,.025,.026);dcPut(h,G.sph,'#161616',0,.012,-.004,.027,.016,.026);dcPut(h,G.sph,'#161616',0,-.022,.016,.014,.012,.01);dcPut(h,G.cone,'#2a2a2a',0,-.002,.03,.006,.016,.006,Math.PI/2,0,0);dcPut(h,G.sph,'#0a0a0a',.016,.004,.017,.004,.004,.004);dcPut(h,G.sph,'#0a0a0a',-.016,.004,.017,.004,.004,.004);dcMesh(h,M,hd);
  dcMesh(b,M,g);g.scale.setScalar(1.8);g.traverse(x=>x.frustumCulled=false);return {g,hd,hopT:-9};}
/* --- a red-tailed hawk soaring --- */
function bhHawkMake(M){const G=DCG,g=new THREE.Group();let b=[];dcPut(b,G.sph,'#6a4a30',0,0,0,.12,.1,.32);dcPut(b,G.sph,'#e8dcc8',0,-.04,.08,.09,.06,.16);dcPut(b,G.sph,'#5a3a24',0,.03,.3,.08,.08,.09);dcPut(b,G.cone,'#e6c33a',0,.02,.39,.025,.05,.02,Math.PI/2,0,0);
  dcPut(b,G.box,'#b5512a',0,0,-.42,.22,.02,.24);const wings=[];dcMesh(b,M,g);[1,-1].forEach(sg=>{const w=bhGrp(g,sg*.1,.02,.02);const q=[];dcPut(q,G.sph,'#6a4a30',sg*.42,0,0,.44,.025,.17);dcPut(q,G.sph,'#d8ccb4',sg*.42,-.012,.0,.38,.018,.13);dcMesh(q,M,w);wings.push(w);});
  g.scale.setScalar(1.4);g.traverse(x=>x.frustumCulled=false);return {g,wings,a:0};}
/* --- a fish for the otters, and the keeper's bucket --- */
function bhFishMake(M){const G=DCG,g=new THREE.Group(),b=[];dcPut(b,G.sph,'#c9d2d8',0,0,0,.025,.035,.09);dcPut(b,G.cone,'#9aa6ae',0,0,-.1,.035,.05,.008,-Math.PI/2);dcMesh(b,M,g);g.visible=false;g.traverse(x=>x.frustumCulled=false);return g;}

/* =====================================================================
   THE OTTER POND: a pool among rocks with a waterfall, a rock slide and an underwater window
   (the window is in a little room down some steps, below the ground on the west side)
   ===================================================================== */
const BHSLT=new THREE.Vector3(BHOX+3.6,1.74,-4.3),BHSLB=new THREE.Vector3(BHOX+2.15,-.08,-1.75);   /* the slide, top and bottom */
const BHSLP=[[BHOX+4.5,-.05,-1.15],[BHOX+5.4,.64,-1.4],[BHOX+5.6,.95,-2.6],[BHOX+5.0,1.5,-3.7],[BHOX+4.15,1.76,-4.5],[BHOX+3.6,1.74,-4.3]];   /* the otters' climb up to the slide */
const BHWIN={x:BHOX-5.52,z0:-1.5,z1:1.5,y0:-1.75,y1:-.2};
function bhOtterTex(S){const P=BHPAL[S];return cvs(1024,1024,(c,w,h)=>{bhGroundBase(c,w,h,S,21);const X=x=>(x-BHOX+30)/60*w,Z=z=>(z+30)/60*h,k=w/60;
  c.fillStyle=P.edge;c.fillRect(X(-3.8),Z(4.2),7.6*k,2.6*k);for(let i=0;i<14;i++){c.fillStyle=shade('#8a6a48',.8+((i*7)%5)*.08);c.fillRect(X(-3.7)+i*.54*k,Z(4.25),.5*k,2.5*k);}
  if(S==='winter'){c.fillStyle='rgba(240,244,248,.55)';c.fillRect(X(-3.8),Z(4.2),7.6*k,2.6*k);}
  c.strokeStyle=P.path;c.lineCap='round';c.lineWidth=2*k;c.beginPath();c.moveTo(X(0),Z(7));c.quadraticCurveTo(X(-6),Z(6.5),X(-7.2),Z(2.6));c.lineTo(X(-7.4),Z(0));c.stroke();c.beginPath();c.moveTo(X(0),Z(7));c.lineTo(X(0),Z(20));c.stroke();
  c.fillStyle='#6a6660';c.fillRect(X(-8.8),Z(-2.6),3.4*k,5.2*k);});}
function bhBuildOtter(W){const A=new THREE.Group();W.scene.add(A);W.areas.otter=A;const G=DCG,PL=BHPOOL,ox=BHOX;
  const gm=bhGround(A,300,ox,0,60,null,PL.rim,[ox,0,PL.a,PL.b]);bhSeasonal(gm.material,bhOtterTex);
  /* the pool: rock walls (seen from inside), a pebbly floor, the water */
  const rt=cvs(512,256,(c,w,h)=>{c.fillStyle='#5a6058';c.fillRect(0,0,w,h);const r=bhRng(14);for(let i=0;i<260;i++){c.fillStyle=['#6a6a5e','#4e544c','#7a7a6a','#5e665a','#3e463e'][(r()*5)|0];c.beginPath();c.ellipse(r()*w,r()*h,8+r()*30,6+r()*18,r()*3,0,6.283);c.fill();}
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.3,'rgba(40,80,60,.3)');g.addColorStop(1,'rgba(20,60,50,.5)');c.fillStyle=g;c.fillRect(0,0,w,h);bhNoise(c,w,h,3000,.08,3);});rep(rt,7,1);
  const wall=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,64,1,true),bhStd({map:rt,side:THREE.BackSide,roughness:.95}));wall.scale.set(PL.a,PL.rim-PL.floor,PL.b);wall.position.set(ox,(PL.rim+PL.floor)/2,0);A.add(wall);
  const ft=cvs(256,256,(c,w,h)=>{c.fillStyle='#7a7a62';c.fillRect(0,0,w,h);const r=bhRng(15);for(let i=0;i<900;i++){c.fillStyle=['#8a8670','#6a6a58','#9a9480','#5a5a4a'][(r()*4)|0];c.beginPath();c.ellipse(r()*w,r()*h,2+r()*6,2+r()*4,r()*3,0,6.283);c.fill();}});rep(ft,4,3);
  const fl=new THREE.Mesh(new THREE.CircleGeometry(1,48),bhStd({map:ft,roughness:1}));fl.rotation.x=-Math.PI/2;fl.scale.set(PL.a,PL.b,1);fl.position.set(ox,PL.floor,0);A.add(fl);
  bhRocks(A,[[ox+2.6,PL.floor+.1,2.4,.6,.45,.5,.4],[ox+3.8,PL.floor+.1,-1.4,.7,.6,.6,1.2],[ox-1,PL.floor+.05,-2.8,.6,.5,.5,2.1],[ox+.6,PL.floor+.05,.6,.4,.3,.4,.8],[ox-2.6,PL.floor,2.6,.5,.4,.4,2.6],[ox-3.3,PL.floor,-2.2,.45,.35,.4,.2]],W.graniteM);
  W.waterT=bhRippleTex('#3f8a86');rep(W.waterT,3,2);
  W.waterM=bhStd({map:W.waterT,color:bhC('#bfe6e0'),roughness:.08,metalness:.15,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:1.1});
  {const wg=bhEllGeo(PL.a+.05,PL.b+.05,64);const wm=new THREE.Mesh(wg,W.waterM);wm.position.set(ox,0,0);wm.renderOrder=5;A.add(wm);W.water=wm;}
  /* rocks around the rim (not in front of the deck), and the big rocks at the back */
  {const L=[],r=bhRng(16);for(let i=0;i<46;i++){const a=i/46*6.2832,x=ox+Math.cos(a)*(PL.a+.15),z=Math.sin(a)*(PL.b+.15);if(z>2.2&&Math.abs(x-ox)<3.8)continue;if(x<ox-4.5&&Math.abs(z)<2.2)continue;const sc=.35+r()*.35;L.push([x,PL.rim-.12,z,sc*1.2,sc,sc,r()*6]);}
    [[ox-2.9,.9,-4.7,1.2,1.0,1.0,.3],[ox-1.6,1.3,-5.0,1.3,1.5,1.0,1.2],[ox-.2,.9,-4.9,1.1,.9,1.0,2.3],[ox+1.4,.8,-5.0,1.0,.9,.9,.7],[ox+5.6,.5,-2.6,.9,.75,.9,1.9],[ox+5.0,.8,-3.8,1.0,1.0,.9,.4],[ox+4.4,1.0,-5.0,1.0,.9,1.0,2.8],[ox-4.6,.7,-3.2,1.0,.8,.9,1.6],[ox+6.2,.6,1.2,.9,.7,.8,.2]].forEach(q=>L.push(q));
    bhRocks(A,L,W.graniteM);}
  {const ld=cyl(.85,.95,1.2,W.graniteM,ox+4.25,1.16,-4.55,A,10);ld.rotation.y=.4;}
  /* the waterfall: falling water over the back rocks, and a little foam where it lands */
  {W.fallT=bhFallTex();W.fallT.wrapS=W.fallT.wrapT=THREE.RepeatWrapping;W.fallT.repeat.set(1,1.4);const fm=new THREE.MeshBasicMaterial({map:W.fallT,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true});
    const f=new THREE.Mesh(new THREE.PlaneGeometry(1.0,2.45),fm);f.position.set(ox-1.6,1.15,-3.55);f.renderOrder=4;A.add(f);W.fall=f;
    const fo=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.2),new THREE.MeshBasicMaterial({map:bhDotTex(),transparent:true,depthWrite:false,opacity:.7,fog:true}));fo.rotation.x=-Math.PI/2;fo.position.set(ox-1.6,.1,-3.3);fo.renderOrder=6;A.add(fo);W.foam=fo;}
  /* the slide: a smooth wet chute from the high rock down into the water */
  {const d=new THREE.Vector3().subVectors(BHSLB,BHSLT),L=d.length(),G2=new THREE.Group();G2.position.copy(BHSLT).addScaledVector(d,.5);G2.lookAt(BHSLB);A.add(G2);
    const cm=bhStd({color:bhC('#8f8678'),roughness:.35,metalness:.05,envMapIntensity:.8});box(.6,.12,L+.3,cm,0,-.06,0,G2);[-1,1].forEach(k=>box(.1,.2,L+.3,cm,k*.33,.02,0,G2));
    W.slideG=G2;}
  /* the deck railing */
  {const wd=bhStd({color:bhC('#6a4a30'),roughness:.9});for(let i=0;i<=6;i++)box(.12,1.05,.12,wd,ox-3.6+i*1.2,PL.rim+.52,4.35,A);[.55,1.0].forEach(y=>box(7.4,.09,.09,wd,ox,PL.rim+y,4.35,A));}
  /* the underwater room: walls around the window, the window glass and its frame */
  {const cm=bhStd({map:rep(cvs(128,128,(c,w,h)=>{c.fillStyle='#7f8486';c.fillRect(0,0,w,h);bhNoise(c,w,h,1200,.1,4);}),2,2),roughness:.95}),W2=BHWIN,x0=ox-8.6,x1=W2.x-.03,y0=-2.0,y1=.25,zA=-2.4,zB=2.4;
    box(.2,y1-y0,zB-zA,cm,x0-.1,(y0+y1)/2,0,A);box(x1-x0,.2,zB-zA,cm,(x0+x1)/2,y0-.1,0,A);box(x1-x0,.2,zB-zA,cm,(x0+x1)/2,y1+.1,0,A);
    [zA-.1,zB+.1].forEach(z=>box(x1-x0,y1-y0,.2,cm,(x0+x1)/2,(y0+y1)/2,z,A));
    const fx=x1-.1;box(.2,y1-y0,W2.z0-zA,cm,fx,(y0+y1)/2,(zA+W2.z0)/2,A);box(.2,y1-y0,zB-W2.z1,cm,fx,(y0+y1)/2,(zB+W2.z1)/2,A);box(.2,y1-W2.y1,W2.z1-W2.z0,cm,fx,(y1+W2.y1)/2,0,A);box(.2,W2.y0-y0,W2.z1-W2.z0,cm,fx,(y0+W2.y0)/2,0,A);
    const fr=bhStd({color:bhC('#2a2d30'),roughness:.5});box(.3,.12,3.2,fr,W2.x-.05,W2.y1,0,A);box(.3,.12,3.2,fr,W2.x-.05,W2.y0,0,A);[W2.z0,W2.z1].forEach(z=>box(.3,1.67,.12,fr,W2.x-.05,(W2.y0+W2.y1)/2,z,A));
    const gm2=bhStd({color:bhC('#bfe6e6'),roughness:.03,metalness:.1,transparent:true,opacity:.12,depthWrite:false,envMapIntensity:.5});const gp=new THREE.Mesh(new THREE.PlaneGeometry(W2.z1-W2.z0,W2.y1-W2.y0),gm2);gp.rotation.y=-Math.PI/2;gp.position.set(W2.x,(W2.y0+W2.y1)/2,0);gp.renderOrder=6;A.add(gp);
    const sg=bhSignTex(512,128,'#1f4a4a',[['RIVER OTTERS',64,'#e8f4f0']],{border:'#9ad0c8'});const sm=bhStd({map:sg,roughness:.7});bhBox(1.6,.4,.06,[cm,cm,cm,cm,sm,cm],ox-6.9,-.15,zA+.03,A);
    W.underLight=new THREE.PointLight(0x9fe0d8,0,9,1.6);W.underLight.position.set(ox-3,-.6,0);A.add(W.underLight);}
  /* bubbles (under the water) */
  {const n=36,pos=new Float32Array(n*3);for(let i=0;i<n;i++){pos[i*3]=ox;pos[i*3+1]=-9;pos[i*3+2]=0;}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    W.bubM=new THREE.PointsMaterial({map:bhBubTex(),size:.09,transparent:true,depthWrite:false,opacity:.85});W.bub=new THREE.Points(g,W.bubM);W.bub.frustumCulled=false;W.bub.renderOrder=4;A.add(W.bub);W.bubD=new Float32Array(n*4);for(let i=0;i<n;i++)W.bubD[i*4+3]=-1;}
  /* the otters, the keeper's fish and bucket */
  W.otterM=bhVC({roughness:.42,envMapIntensity:.8});W.otters=[0,1].map(i=>{const O=bhOtterMake(W.otterM);A.add(O.g);O.ra=3.9-i*.6;O.rb=2.4-i*.4;O.dir=i?-1:1;return O;});
  W.fishM=bhVC({roughness:.3,metalness:.4});W.fish=bhFishMake(W.fishM);A.add(W.fish);W.fishF={on:false,t0:0,a:new THREE.Vector3(),b:new THREE.Vector3(),o:null};
  {const bk=new THREE.Group();const b=[];dcPut(b,dcTp(.85,1,14),'#d9dde0',0,.17,0,.17,.34,.17);dcPut(b,G.tor,'#9aa0a6',0,.34,0,.17,.17,.17,Math.PI/2,0,0);dcMesh(b,bhVC({roughness:.4,metalness:.5}),bk);bk.position.set(ox+1.35,PL.rim,-5.05);A.add(bk);}
  /* trees around the otter pond */
  {const L=bhScatter(110,ox,0,9,70,31,(x,z)=>(Math.abs(x-ox)<8&&z>-8&&z<12)||(x<ox-4&&x>ox-11&&Math.abs(z)<4)).map((q,i)=>[q[0],PL.rim,q[1],i%3===0?0:(i%6===1?2:1),8+q[2]*7,q[2]-.5]);bhForest(A,L);}}

/* =====================================================================
   INSIDE THE MUSEUM: a wood-panelled room with a big turtle tank and a mural of the Blue Hills
   ===================================================================== */
function bhBuildInside(W){const A=new THREE.Group();W.scene.add(A);W.areas.inside=A;const ix=BHIX;
  const wall=bhStd({map:rep(bhBoardTex('#8a6440',256,256,true),5,1),roughness:.85}),floor=bhStd({map:rep(bhBoardTex('#a07a50',256,256,false),3,4),roughness:.7}),ceil=bhStd({map:rep(bhBoardTex('#cdb89a',256,256,false),3,2),roughness:.9});
  const mural=bhStd({roughness:.9,map:cvs(1024,368,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8ec2e8');g.addColorStop(.6,'#dceaf2');c.fillStyle=g;c.fillRect(0,0,w,h);
      c.fillStyle='#5a7a9a';c.beginPath();c.moveTo(0,250);c.quadraticCurveTo(260,60,520,220);c.quadraticCurveTo(760,120,1024,230);c.lineTo(1024,h);c.lineTo(0,h);c.fill();c.fillStyle='#6a8a5a';c.beginPath();c.moveTo(0,300);c.quadraticCurveTo(400,200,1024,300);c.lineTo(1024,h);c.lineTo(0,h);c.fill();
      c.fillStyle='#8a8478';c.fillRect(255,96,14,26);const r=bhRng(4);for(let i=0;i<160;i++){c.fillStyle=['#3f6a3a','#2f5034','#4f7a40'][(r()*3)|0];c.beginPath();c.arc(r()*w,280+r()*90,6+r()*10,0,6.283);c.fill();}
      c.strokeStyle='#8a6440';c.lineWidth=26;c.strokeRect(0,0,w,h);})});
  const win=bhStd({roughness:.6,map:cvs(512,256,(c,w,h)=>{c.fillStyle='#8a6440';c.fillRect(0,0,w,h);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfe6f8');g.addColorStop(1,'#f4f8f0');c.fillStyle=g;c.fillRect(150,30,212,180);c.fillStyle='#efe6d2';c.fillRect(252,30,8,180);c.fillRect(150,116,212,8);}),emissive:new THREE.Color(0xffffff),emissiveIntensity:.25});
  win.emissiveMap=win.map;
  const room=new THREE.Mesh(new THREE.BoxGeometry(10,3.6,8),[win,wall,ceil,floor,wall,mural]);room.material.forEach(m=>m.side=THREE.BackSide);room.position.set(ix,1.8,0);A.add(room);
  /* the tank: a dark wood stand, a box of water with gravel, a log and plants, glass in front */
  const st=bhStd({color:bhC('#3a2a1c'),roughness:.7});box(2.6,.8,1.0,st,ix,.4,-3.15,A);
  const tb=cvs(512,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#6ab0a0');g.addColorStop(1,'#1f4a3a');c.fillStyle=g;c.fillRect(0,0,w,h);const r=bhRng(5);for(let i=0;i<40;i++){c.strokeStyle='rgba(40,110,50,.7)';c.lineWidth=4+r()*5;c.beginPath();const x=r()*w;c.moveTo(x,h);c.quadraticCurveTo(x+r()*30-15,h*.5,x+r()*20-10,h*(.15+r()*.4));c.stroke();}});
  const tg=cvs(256,128,(c,w,h)=>{c.fillStyle='#8a7a5a';c.fillRect(0,0,w,h);const r=bhRng(6);for(let i=0;i<700;i++){c.fillStyle=['#a09070','#6a5a40','#b8a888','#5a4a30'][(r()*4)|0];c.beginPath();c.arc(r()*w,r()*h,1.5+r()*3,0,6.283);c.fill();}});
  const ts=bhStd({color:bhC('#2a4a40'),roughness:.8}),inv=new THREE.MeshBasicMaterial({visible:false});
  const tank=new THREE.Mesh(new THREE.BoxGeometry(2.2,.9,.8),[ts,ts,inv,bhStd({map:tg,roughness:1}),inv,bhStd({map:tb,roughness:.9,emissive:new THREE.Color(0xffffff),emissiveMap:tb,emissiveIntensity:.25})]);tank.material.forEach(m=>m.side=THREE.BackSide);tank.position.set(ix,1.27,-3.15);A.add(tank);
  const lg=cyl(.07,.08,1.1,bhStd({color:bhC('#5a4030'),roughness:1}),ix+.35,.9,-3.25,A,8);lg.rotation.z=Math.PI/2;lg.rotation.y=.25;
  const wsf=new THREE.Mesh(new THREE.PlaneGeometry(2.18,.78),new THREE.MeshStandardMaterial({color:bhC('#9fd6cc'),transparent:true,opacity:.3,depthWrite:false,roughness:.1,side:THREE.DoubleSide}));wsf.rotation.x=-Math.PI/2;wsf.position.set(ix,1.6,-3.15);wsf.renderOrder=5;A.add(wsf);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.9),new THREE.MeshStandardMaterial({color:bhC('#cfeee6'),transparent:true,opacity:.16,depthWrite:false,roughness:.04,metalness:.1}));gl.position.set(ix,1.27,-2.73);gl.renderOrder=6;A.add(gl);
  const fr=bhStd({color:bhC('#1a1a1a'),roughness:.5});box(2.3,.06,.12,fr,ix,1.74,-2.75,A);box(2.3,.06,.12,fr,ix,.82,-2.75,A);[-1.12,1.12].forEach(x=>box(.06,.98,.12,fr,ix+x,1.27,-2.75,A));
  const sg=bhSignTex(512,160,'#3b2414',[['PAINTED TURTLE',62,'#f1e2bd']],{wood:1,border:'#c9a86a'}),sm=bhStd({map:sg,roughness:.8});bhBox(1.4,.44,.06,[st,st,st,st,sm,st],ix-1.8,1.5,-3.9,A);
  W.turtM=bhVC({roughness:.5});W.turtle=bhTurtleMake(W.turtM);A.add(W.turtle.g);W.turtle.g.position.set(ix,1.2,-3.15);
  W.inLight=new THREE.PointLight(0xfff1dc,0,14,1.4);W.inLight.position.set(ix,3.2,0);A.add(W.inLight);}

/* =====================================================================
   GREAT BLUE HILL: a granite hill in the woods, the red dot trail spiralling up, the stone tower at the top,
   the old stone weather station with its wind cups, and Boston far away to the north
   ===================================================================== */
const BHTC={x:BHHX+1.5,z:-3.5},BHOBS={x:BHHX+12,z:5.5},BHYARD={x:BHHX+5.5,z:9};
function bhH(x,z){const lx=x-BHHX,lz=z,r=Math.hypot(lx,lz);if(r>118)return 0;const base=22*Math.exp(-(r/38)*(r/38)),h=-Math.log(Math.exp(-base)+Math.exp(-20.6));
  const n=(.55*Math.sin(lx*.21+1)*Math.sin(lz*.17)+.3*Math.sin(lx*.5+lz*.4+2)+.2*Math.sin(lx*.9-lz*.7))*ss(8,16,r);return (h+n)*(1-ss(100,118,r))+n*0;}
/* the trail: a spiral from the bottom (west side) to the stair at the top, sampled every half metre */
function bhTrailBuild(W){const xs=[],zs=[],ss2=[];const N=1400,th1=Math.atan2(-2.6,-11.5)+6.2832,th0=th1-6.6;let L=0,px=0,pz=0;
  for(let i=0;i<=N;i++){const t=i/N,r=72-(72-11.8)*Math.pow(t,.9)+2.2*Math.sin(t*21)*(1-t),th=th0+(th1-th0)*t,x=BHHX+r*Math.cos(th),z=r*Math.sin(th);if(i){L+=Math.hypot(x-px,z-pz);}xs.push(x);zs.push(z);ss2.push(L);px=x;pz=z;}
  W.trail={x:xs,z:zs,s:ss2,L};}
function bhTrailAt(s,o,out){const T=BHO.W.trail;s=clamp(s,0,T.L);let lo=0,hi=T.s.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(T.s[m]<=s)lo=m;else hi=m;}const f=(s-T.s[lo])/Math.max(1e-6,T.s[hi]-T.s[lo]);
  const x=bhL(T.x[lo],T.x[hi],f),z=bhL(T.z[lo],T.z[hi],f),dx=T.x[hi]-T.x[lo],dz=T.z[hi]-T.z[lo],l=Math.hypot(dx,dz)||1;out.set(x-dz/l*o,0,z+dx/l*o);out.y=bhH(out.x,out.z);out.hx=dx/l;out.hz=dz/l;return out;}
function bhTrailPts(s0,s1,o){const P=[],n=Math.max(2,Math.ceil(Math.abs(s1-s0)/1.5));for(let i=0;i<=n;i++){bhTrailAt(bhL(s0,s1,i/n),o,bhV);P.push([bhV.x,bhV.z]);}return P;}
function bhTrailDist(x,z){const T=BHO.W.trail;let d=1e9;for(let i=0;i<T.x.length;i+=6){const dd=(T.x[i]-x)*(T.x[i]-x)+(T.z[i]-z)*(T.z[i]-z);if(dd<d)d=dd;}return Math.sqrt(d);}
function bhHillTex(S){const P=BHPAL[S];return cvs(1024,1024,(c,w,h)=>{bhGroundBase(c,w,h,S,31);const X=x=>(x-BHHX+120)/240*w,Z=z=>(z+120)/240*h,k=w/240,r=bhRng(32);
  /* granite showing through: more near the top */
  for(let i=0;i<420;i++){const a=r()*6.2832,d=Math.pow(r(),.7)*100,x=BHHX+Math.cos(a)*d,z=Math.sin(a)*d,s=(1.5+r()*5)*(d<30?1.6:1);c.fillStyle=S==='winter'?'rgba(150,146,138,'+(.25+r()*.3)+')':'rgba(150,146,138,'+(.35+r()*.4)+')';c.beginPath();c.ellipse(X(x),Z(z),s*k,s*.6*k,r()*3,0,6.283);c.fill();}
  c.fillStyle=S==='winter'?'rgba(170,166,158,.5)':'rgba(160,156,146,.75)';c.beginPath();c.arc(X(BHHX),Z(0),13*k,0,6.283);c.fill();
  /* the trail, with the stair landing */
  const T=BHO.W.trail;c.lineCap='round';c.lineJoin='round';[[P.edge,2.3],[P.path,1.6]].forEach(q=>{c.strokeStyle=q[0];c.lineWidth=q[1]*k;c.beginPath();for(let i=0;i<T.x.length;i+=4){const x=X(T.x[i]),z=Z(T.z[i]);if(i)c.lineTo(x,z);else c.moveTo(x,z);}c.lineTo(X(BHTC.x-11),Z(BHTC.z));c.stroke();});
  if(S==='winter'){const s0=BHO.W.trail.L*.52;for(let i=-8;i<=8;i++){bhTrailAt(s0+i*.35,i*.45,bhV);c.fillStyle='rgba(110,120,140,.55)';c.beginPath();c.ellipse(X(bhV.x)+(i%2)*2,Z(bhV.z),1.6,2.2,0,0,6.283);c.fill();}}
  c.strokeStyle=P.path;c.lineWidth=3*k;c.beginPath();c.moveTo(X(BHTC.x),Z(BHTC.z));c.lineTo(X(BHOBS.x),Z(BHOBS.z));c.lineTo(X(BHYARD.x),Z(BHYARD.z));c.stroke();});}
function bhFarTex(S){return cvs(512,512,(c,w,h)=>{const wi=S==='winter',r=bhRng(51);c.fillStyle=wi?'#b9bfc2':S==='fall'?'#7a5a30':'#3a5a32';c.fillRect(0,0,w,h);
  const cols=wi?['#6a5e52','#7a7a76','#d8dde0','#5e5a52','#eef2f4']:S==='fall'?['#b5651d','#d9822b','#8a3a20','#2f5034','#c7a030']:['#2f5034','#3f6a3a','#4f7a40','#25432c'];
  for(let i=0;i<16000;i++){c.fillStyle=cols[(r()*cols.length)|0];c.globalAlpha=.4+r()*.5;c.beginPath();c.arc(r()*w,r()*h,1+r()*2.4,0,6.283);c.fill();}c.globalAlpha=1;});}
function bhSkylineTex(){return cvs(2048,256,(c,w,h)=>{c.clearRect(0,0,w,h);const base=h-6,r=bhRng(77);
  c.fillStyle='rgba(120,140,160,1)';for(let i=0;i<70;i++){const x=600+r()*900,bw=10+r()*26,bh=20+r()*70;c.fillRect(x,base-bh,bw,bh);}
  const tall=[[960,34,190],[1010,26,150],[1060,40,215],[1120,28,170],[900,30,140],[1180,24,128],[840,22,112],[1240,30,118],[1300,20,96],[780,26,92]];
  tall.forEach(q=>{c.fillStyle='rgba(92,110,132,1)';c.fillRect(q[0],base-q[2],q[1],q[2]);c.fillStyle='rgba(150,170,190,.6)';for(let y=base-q[2]+6;y<base-4;y+=8)c.fillRect(q[0]+3,y,q[1]-6,2);});
  c.fillStyle='rgba(92,110,132,1)';c.beginPath();c.moveTo(1060,base-215);c.lineTo(1080,base-238);c.lineTo(1100,base-215);c.fill();c.fillRect(1078,base-252,3,20);
  c.fillStyle='rgba(110,150,190,.9)';c.fillRect(1350,base-6,600,6);c.fillRect(0,base-2,w,8);});}
function bhStoneTex(seed,arches){return cvs(512,512,(c,w,h)=>{bhRubble(c,w,h,'#8f8a80',seed,1.6);if(arches){c.fillStyle='#22201c';c.beginPath();c.moveTo(w*.3,h);c.lineTo(w*.3,h*.72);c.arc(w*.5,h*.72,w*.2,Math.PI,0);c.lineTo(w*.7,h);c.fill();c.strokeStyle='#b8b0a0';c.lineWidth=10;c.beginPath();c.arc(w*.5,h*.72,w*.21,Math.PI,0);c.stroke();}});}
function bhBuildHill(W){const A=new THREE.Group();W.scene.add(A);W.areas.hill=A;const G=DCG;bhTrailBuild(W);
  /* the hill itself: a round mesh in rings, painted, and a far plain of woods around it */
  {const R=[0],NR=64;for(let i=1;i<=NR;i++)R.push(118*Math.pow(i/NR,1.25));const NS=96,pos=[],uv=[],idx=[];
    for(let i=0;i<=NR;i++)for(let j=0;j<=NS;j++){const a=j/NS*6.2832,x=BHHX+R[i]*Math.cos(a),z=R[i]*Math.sin(a);pos.push(x,bhH(x,z),z);uv.push((x-BHHX+120)/240,1-(z+120)/240);}
    for(let i=0;i<NR;i++)for(let j=0;j<NS;j++){const a=i*(NS+1)+j,b=a+NS+1;idx.push(a,a+1,b,a+1,b+1,b);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const m=new THREE.Mesh(g,bhStd({roughness:.97}));bhSeasonal(m.material,bhHillTex);A.add(m);
    const rg=new THREE.RingGeometry(118,1000,96,1);rg.rotateX(-Math.PI/2);const pu=rg.attributes.position,ru=rg.attributes.uv;for(let i=0;i<pu.count;i++)ru.setXY(i,pu.getX(i)/40,pu.getZ(i)/40);
    const fm=new THREE.Mesh(rg,bhStd({roughness:1}));fm.position.set(BHHX,0,0);bhSeasonal(fm.material,S=>{const t=bhFarTex(S);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;});A.add(fm);}
  /* Boston, far away to the north, and other low hills */
  {const t=bhSkylineTex(),m=new THREE.Mesh(new THREE.PlaneGeometry(520,65),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.4,depthWrite:true,fog:true}));m.position.set(BHHX+40,24,-640);A.add(m);W.boston=m;W.bostonP=new THREE.Vector3(BHHX+40,30,-640);
    const hm=bhStd({roughness:1});bhSeasonal(hm,bhHillFarTex);[[BHHX-260,-380,150,30],[BHHX+300,-300,120,24],[BHHX+420,200,170,34],[BHHX-380,260,140,26]].forEach(q=>{const h=new THREE.Mesh(new THREE.SphereGeometry(1,32,10,0,6.2832,0,Math.PI/2),hm);h.scale.set(q[2],q[3],q[2]*.7);h.position.set(q[0],-5,q[1]);A.add(h);});}
  /* trees: the woods on the hill (none on the trail or the summit), and some out on the plain */
  {const L=[],r=bhRng(61);for(let i=0;i<900&&L.length<560;i++){const a=r()*6.2832,d=14+Math.pow(r(),.8)*102,x=BHHX+Math.cos(a)*d,z=Math.sin(a)*d;if(bhTrailDist(x,z)<3.4)continue;if(Math.hypot(x-BHTC.x+10,z-BHTC.z)<6)continue;
      const k=r(),kind=d<30?(k<.6?0:1):(k<.42?0:k<.84?1:2);L.push([x,bhH(x,z),z,kind,(d<30?7:10)+r()*6,r()-.5]);}
    for(let i=0;i<160;i++){const a=r()*6.2832,d=125+r()*80,x=BHHX+Math.cos(a)*d,z=Math.sin(a)*d;L.push([x,0,z,r()<.5?0:1,10+r()*6,0]);}
    /* the three marked trees beside the trail (pines with a red dot painted on the trunk) */
    W.dotS=[];const T=W.trail;[.22,.255,.29].forEach((f,i)=>{const s0=T.L*f;W.dotS.push(s0);bhTrailAt(s0,(i%2?-1:1)*1.75,bhV);L.push([bhV.x,bhV.y,bhV.z,0,11,0]);});
    W.hillTrees=bhForest(A,L);
    const dm=bhStd({color:bhC('#d9261c'),roughness:.6,emissive:bhC('#6a0a06'),emissiveIntensity:.4});W.dots=[];
    W.dotS.forEach((s0,i)=>{const o=(i%2?-1:1)*1.75;bhTrailAt(s0,o,bhV);const cx=bhV.x,cz=bhV.z,cy=bhV.y;bhTrailAt(s0,0,bhV2);const dx=bhV2.x-cx,dz=bhV2.z-cz,l=Math.hypot(dx,dz);
      const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,10),dm);m.scale.set(.17,.17,.06);m.position.set(cx+dx/l*.17,cy+1.55,cz+dz/l*.17);m.lookAt(cx+dx/l*5,cy+1.55,cz+dz/l*5);A.add(m);W.dots.push(m);});}
  /* granite: boulders along the trail, the rock steps, the summit ledges */
  {const L=[],r=bhRng(62),T=W.trail;for(let s0=6;s0<T.L-4;s0+=7+r()*6){bhTrailAt(s0,(r()<.5?-1:1)*(1.9+r()*1.4),bhV);const sc=.35+r()*.7;L.push([bhV.x,bhV.y+sc*.15,bhV.z,sc*1.3,sc,sc*1.1,r()*6]);}
    for(let i=0;i<40;i++){const a=r()*6.2832,d=8+r()*30,x=BHHX+Math.cos(a)*d,z=Math.sin(a)*d;if(bhTrailDist(x,z)<2.6||Math.hypot(x-BHTC.x+5,z-BHTC.z)<7||Math.hypot(x-BHOBS.x,z-BHOBS.z)<6||Math.hypot(x-BHYARD.x,z-BHYARD.z)<4)continue;const sc=.6+r()*1.4;L.push([x,bhH(x,z)+sc*.1,z,sc*1.6,sc*.6,sc*1.3,r()*6]);}
    /* the chipmunk's rock and the water-break rock */
    W.chipS=T.L*.33;bhTrailAt(W.chipS,-2.1,bhV);W.chipRock=new THREE.Vector3(bhV.x,bhV.y,bhV.z);L.push([bhV.x,bhV.y+.1,bhV.z,.75,.5,.7,1]);
    W.restS=T.L*.76;bhTrailAt(W.restS,1.9,bhV);W.restRock=new THREE.Vector3(bhV.x,bhV.y,bhV.z);L.push([bhV.x,bhV.y+.05,bhV.z,1.0,.45,.8,2]);
    bhRocks(A,L,W.graniteM);
    /* the steps: three granite blocks across the trail */
    W.stepS=T.L*.62;W.steps=[];const sm=bhStd({map:rep(bhGraniteTex(),1,1),roughness:.95});for(let i=0;i<3;i++){const s0=W.stepS+2+i*.9;bhTrailAt(s0,0,bhV);const yaw=Math.atan2(bhV.hx,bhV.hz),top=bhV.y+.16;
      const b=box(2.0,.5,.55,sm,bhV.x,top-.25,bhV.z,A);b.rotation.y=yaw;W.steps.push({x:bhV.x,z:bhV.z,hx:bhV.hx,hz:bhV.hz,top});}}
  /* the stone tower: arches below, a deck on top with battlements, a stone stair up the west side */
  {const tx=BHTC.x,tz=BHTC.z,hT=bhH(tx,tz);W.towerH=hT;const sm=bhStd({map:bhStoneTex(41,true),roughness:.95}),sp=bhStd({map:rep(bhStoneTex(42,false),1,1),roughness:.95}),top=bhStd({map:rep(bhGraniteTex(),2,2),roughness:.9});
    bhBox(5,6.6,5,[sm,sm,top,sp,sm,sm],tx,hT+6-3.3,tz,A);
    const pw=(x,z,w,d)=>box(w,1.0,d,sp,x,hT+6.5,z,A);pw(tx+2.33,tz,.35,5);pw(tx,tz-2.33,5,.35);pw(tx,tz+2.33,5,.35);pw(tx-2.33,tz-1.72,.35,1.55);pw(tx-2.33,tz+1.72,.35,1.55);
    for(let i=0;i<5;i++){const o=-2+i;[[tx+2.33,tz+o,.36,.5],[tx+o,tz-2.33,.5,.36],[tx+o,tz+2.33,.5,.36]].forEach(q=>box(q[2],.5,q[3],sp,q[0],hT+7.2,q[1],A));}
    [[tx-2.33,tz-2],[tx-2.33,tz+2]].forEach(q=>box(.36,.5,.5,sp,q[0],hT+7.2,q[1],A));
    const xs=tx-2.5-8,hs0=bhH(xs,tz),n=16;W.stair={x0:xs,x1:tx-2.5,z:tz,h0:hs0,h1:hT+6};const sb=[];
    for(let i=0;i<n;i++){const x0=xs+i*.5,y1=bhL(hs0,hT+6,(i+1)/n),yb=Math.min(bhH(x0,tz),bhH(x0+.5,tz))-.4;const b=box(.5,y1-yb,1.5,top,x0+.25,(y1+yb)/2,tz,A);sb.push(b);}
    [-1,1].forEach(k=>{const L=Math.hypot(8,hT+6-hs0),m=box(L,.55,.25,sp,xs+4,(hs0+hT+6)/2+.35,tz+k*.88,A);m.rotation.z=Math.atan2(hT+6-hs0,8);});}
  /* the old stone weather station, its tower with battlements and the wind cups on top */
  {const ox=BHOBS.x,oz=BHOBS.z,h0=bhH(ox,oz),sm=bhStd({map:rep(bhStoneTex(43,false),2,1),roughness:.95}),cr=bhStd({color:bhC('#d8d4ca'),roughness:.9});W.obsH=h0;
    const win=cvs(512,256,(c,w,h)=>{bhRubble(c,w,h,'#8f8a80',44,1.4);[90,230,370].forEach(x=>{c.fillStyle='#e8e2d6';c.fillRect(x-6,70,64,110);c.fillStyle='#2a3440';c.fillRect(x,76,52,98);c.fillStyle='#e8e2d6';c.fillRect(x+24,76,4,98);});});const wm=bhStd({map:win,roughness:.95});
    bhBox(9,5.4,6,[wm,wm,sm,sm,wm,wm],ox,h0+2.2,oz,A);box(9.3,.35,6.3,cr,ox,h0+5.05,oz,A);
    bhBox(3.4,11.5,3.4,[cr,cr,cr,cr,cr,cr],ox-2.4,h0+5.2,oz-.8,A);for(let i=0;i<4;i++){const o=-1.35+i*.9;[[ox-2.4+o,oz-.8-1.55],[ox-2.4+o,oz-.8+1.55],[ox-2.4-1.55,oz-.8+o],[ox-2.4+1.55,oz-.8+o]].forEach(q=>box(.42,.55,.42,cr,q[0],h0+11.2,q[1],A));}
    const mt=bhStd({color:bhC('#9aa0a6'),roughness:.4,metalness:.7});cyl(.06,.06,3.2,mt,ox-2.4,h0+12.5,oz-.8,A,8);
    W.cupsTop=new THREE.Group();W.cupsTop.position.set(ox-2.4,h0+14.1,oz-.8);A.add(W.cupsTop);bhCups(W.cupsTop,mt,.5);}
  /* the instrument yard: a white louvred box (thermometer), a rain gauge, and the wind spinner and windsock on a pole */
  {const yx=BHYARD.x,yz=BHYARD.z,h0=bhH(yx,yz);W.yardH=h0;const wh=bhStd({color:bhC('#f4f4f0'),roughness:.6}),mt=bhStd({color:bhC('#9aa0a6'),roughness:.4,metalness:.7});
    const lv=cvs(256,256,(c,w,h)=>{c.fillStyle='#f4f4f0';c.fillRect(0,0,w,h);c.fillStyle='rgba(0,0,0,.18)';for(let y=12;y<h-8;y+=14)c.fillRect(10,y,w-20,5);c.strokeStyle='#d8d8d2';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10);});const lm=bhStd({map:lv,roughness:.6});
    bhBox(1.0,.8,.7,[lm,lm,wh,wh,lm,lm],yx,h0+1.55,yz,A);const rf=box(1.2,.08,.9,wh,yx,h0+2.0,yz,A);rf.rotation.x=.12;[[-.4,-.25],[.4,-.25],[-.4,.25],[.4,.25]].forEach(q=>box(.06,1.2,.06,wh,yx+q[0],h0+.6,yz+q[1],A));
    W.thermoP=new THREE.Vector3(yx,h0+1.55,yz+.36);
    const rg=cyl(.13,.13,.55,bhStd({color:bhC('#b87333'),roughness:.35,metalness:.8}),yx+2.2,h0+.95,yz+.6,A,16);box(.08,.7,.08,mt,yx+2.2,h0+.35,yz+.6,A);W.rainP=new THREE.Vector3(yx+2.2,h0+1.1,yz+.6);
    const px=yx-2.2,pz=yz+.8;cyl(.05,.06,3.2,mt,px,h0+1.6,pz,A,8);W.cups=new THREE.Group();W.cups.position.set(px,h0+3.25,pz);A.add(W.cups);bhCups(W.cups,mt,.9);W.cupsP=new THREE.Vector3(px,h0+3.2,pz);
    /* the windsock on its own pole */
    cyl(.05,.06,3.6,mt,px-1.4,h0+1.8,pz-.4,A,8);W.sock=new THREE.Group();W.sock.position.set(px-1.4,h0+3.5,pz-.4);A.add(W.sock);
    {const b=[];for(let i=0;i<5;i++){const r0=.2-i*.025;dcPut(b,dcTp((r0-.025)/r0,1,14),i%2?'#f4f4f0':'#f07a1a',0,0,.16+i*.3,r0,.3,r0,Math.PI/2,0,0);}dcPut(b,G.tor,'#9aa0a6',0,0,.01,.2,.2,.2);const sk=dcMesh(b,bhVC({roughness:.7,side:THREE.DoubleSide}),W.sock);W.sockM=sk;}}
  /* tree roots across the trail, mushrooms beside it */
  {const T=W.trail,rm=bhStd({color:bhC('#5a4030'),roughness:1});W.rootS=T.L*.47;for(let i=0;i<3;i++){bhTrailAt(W.rootS+i*1.1,0,bhV);const c=cyl(.06,.07,2.4,rm,bhV.x,bhV.y+.015,bhV.z,A,7);c.rotation.set(0,Math.atan2(bhV.hx,bhV.hz)+(i-1)*.25,Math.PI/2,'YXZ');}
    W.mushS=T.L*.52;W.mush=new THREE.Group();A.add(W.mush);const mb=[];const r=bhRng(66);for(let i=0;i<7;i++){bhTrailAt(W.mushS+(i%3)*.5,(i<4?1:-1)*(1.25+r()*.6),bhV);const sc=.6+r()*.6;dcPut(mb,G.cyl,'#efe8d8',bhV.x,bhV.y+.05*sc,bhV.z,.018*sc,.1*sc,.018*sc);dcPut(mb,G.cap,i%2?'#c0392b':'#a0703a',bhV.x,bhV.y+.08*sc,bhV.z,.06*sc,.05*sc,.06*sc);if(i%2)dcPut(mb,G.sph,'#ffffff',bhV.x+.02*sc,bhV.y+.125*sc,bhV.z,.01*sc,.006*sc,.01*sc);}
    dcMesh(mb,bhVC({roughness:.7}),W.mush);W.snowy=W.snowy||[];
    /* fox tracks crossing the trail in the snow (winter only) */
    const tb=[];for(let i=-9;i<=9;i++){bhTrailAt(W.mushS+.3+i*.32,i*.42+(i%2)*.08,bhV);dcPut(tb,G.sph,'#8a94a6',bhV.x,bhV.y,bhV.z,.045,.02,.065);}W.tracks=dcMesh(tb,bhVC({roughness:1}),A);W.snowy.push(W.tracks);}
  /* the hawk, the chipmunk and the chickadee */
  W.hawkM=bhVC({roughness:.8});W.hawk=bhHawkMake(W.hawkM);A.add(W.hawk.g);
  W.chip=bhChipMake(bhVC({roughness:.8}));A.add(W.chip.g);W.chip.g.position.copy(W.chipRock);W.chip.g.position.y+=.47;
  {const s0=W.trail.L*.42;W.birdS=s0;bhTrailAt(s0,-1.6,bhV);const bark=bhStd({color:bhC('#e9e5dd'),roughness:.9});const tr=cyl(.12,.16,5,bark,bhV.x,bhV.y+2.4,bhV.z,A,8);
    const tw=cyl(.02,.025,.9,bhStd({color:bhC('#5a4630')}),bhV.x,bhV.y+1.75,bhV.z,A,5);bhTrailAt(s0,0,bhV2);const yaw=Math.atan2(bhV2.x-bhV.x,bhV2.z-bhV.z);tw.rotation.set(0,yaw,0);tw.rotateX(Math.PI/2);tw.position.x+=Math.sin(yaw)*.45;tw.position.z+=Math.cos(yaw)*.45;
    W.bird=bhBirdMake(bhVC({roughness:.8}));A.add(W.bird.g);W.bird.g.position.set(bhV.x+Math.sin(yaw)*.62,bhV.y+1.77,bhV.z+Math.cos(yaw)*.62);W.bird.g.rotation.y=yaw+1.6;}
  /* Mom's water bottle */
  {const b=[];dcPut(b,G.cyl,'#2d7fe0',0,.1,0,.035,.2,.035);dcPut(b,G.cyl,'#e9ecef',0,.22,0,.02,.04,.02);W.bottle=dcMesh(b,bhVC({roughness:.4}));W.bottle.visible=false;W.bottle.frustumCulled=false;A.add(W.bottle);}}
/* the cup anemometer: three cups on arms that spin in the wind, and a little wind vane */
function bhCups(par,mt,sc){const G=DCG,b=[];for(let i=0;i<3;i++){const a=i/3*6.2832,x=Math.cos(a)*.3,z=Math.sin(a)*.3;dcPut(b,G.cyl,'#9aa0a6',x/2,0,z/2,.012,.3,.012,0,-a,Math.PI/2);dcPut(b,G.sph,'#e9ecef',x,0,z,.07,.06,.07);}dcPut(b,G.cyl,'#9aa0a6',0,0,0,.03,.1,.03);
  const m=dcMesh(b,bhVC({roughness:.4,metalness:.5}),par);m.scale.setScalar(sc);m.frustumCulled=false;return m;}

/* =====================================================================
   HOUGHTON'S POND: a sandy beach, a wide pond in the woods, ducks; Great Blue Hill beyond
   ===================================================================== */
const BHPOND={x:BHPX,z:-22,a:30,b:17};
function bhPondTex(S){const P=BHPAL[S];return cvs(1024,1024,(c,w,h)=>{bhGroundBase(c,w,h,S,41);const X=x=>(x-BHPX+80)/160*w,Z=z=>(z+80)/160*h,k=w/160,r=bhRng(42);
  c.fillStyle=S==='winter'?'#e6e2d8':'#d8c79a';c.beginPath();c.ellipse(X(BHPX),Z(-14),24*k,14*k,0,0,6.283);c.fill();for(let i=0;i<900;i++){c.fillStyle=S==='winter'?'rgba(200,190,170,.3)':'rgba(160,140,100,.25)';c.fillRect(X(BHPX-22)+r()*44*k,Z(-6)+r()*10*k,2,2);}
  c.strokeStyle=P.path;c.lineWidth=2.2*k;c.lineCap='round';c.beginPath();c.moveTo(X(BHPX-14),Z(6));c.quadraticCurveTo(X(BHPX-4),Z(2),X(BHPX+20),Z(8));c.stroke();});}
function bhBuildPond(W){const A=new THREE.Group();W.scene.add(A);W.areas.pond=A;const Pd=BHPOND;
  const gm=bhGround(A,330,BHPX,0,160,null,0,[Pd.x,Pd.z,Pd.a,Pd.b]);bhSeasonal(gm.material,bhPondTex);
  W.pondT=bhRippleTex('#3a6f88');rep(W.pondT,10,6);const wm=bhStd({color:bhC('#3f6f8a'),roughness:.55,metalness:0,envMapIntensity:.06});
  {const g=bhEllGeo(Pd.a+.7,Pd.b+.7,72);const m=new THREE.Mesh(g,wm);m.position.set(Pd.x,-.12,Pd.z);A.add(m);}
  /* the far hill with its tower, beyond the pond */
  {const m=new THREE.Mesh(new THREE.SphereGeometry(1,48,16,0,6.2832,0,Math.PI/2),bhStd({roughness:1}));bhSeasonal(m.material,bhHillFarTex);m.scale.set(230,55,120);m.position.set(BHPX-30,-2,-340);A.add(m);
    box(5,9,5,bhStd({color:bhC('#8c867a'),roughness:.95}),BHPX-30,56.5,-340,A);}
  /* a stone bathhouse by the beach and a picnic table */
  {const st=bhStd({map:rep(bhStoneTex(45,false),2,1),roughness:.95}),rf=bhSeasonal(bhStd({roughness:.85}),bhRoofTex);box(9,3.2,5,st,BHPX-17,1.6,5.5,A);const r1=box(10,.2,3.2,rf,BHPX-17,3.6,4.3,A);r1.rotation.x=.42;const r2=box(10,.2,3.2,rf,BHPX-17,3.6,6.7,A);r2.rotation.x=-.42;
    const wd=bhStd({color:bhC('#7a5a3a'),roughness:.9});box(2.2,.08,.8,wd,BHPX+9,.78,2.5,A);[-.55,.55].forEach(z=>box(2.2,.06,.3,wd,BHPX+9,.45,2.5+z,A));[-.9,.9].forEach(x=>box(.08,.78,.08,wd,BHPX+9+x,.39,2.5,A));}
  /* trees all around the pond */
  {const L=bhScatter(220,BHPX,-18,16,100,71,(x,z)=>(((x-Pd.x)/(Pd.a+5))**2+((z-Pd.z)/(Pd.b+5))**2<1)||(Math.abs(x-BHPX)<26&&z>-8&&z<12)||(z<-40&&Math.abs(x-BHPX+30)<30)).map((q,i)=>[q[0],0,q[1],i%2?0:(i%5===0?2:1),9+q[2]*7,q[2]-.5]);bhForest(A,L);}
  W.ducks=[0,1,2,3].map(i=>{const D=bhDuckMake(bhVC({roughness:i%2?.8:.45}),i%2===0);A.add(D.g);D.cx=BHPX+(i-1.5)*2.6;D.cz=-8.6-(i%2)*1.8;D.r=1.2+i*.3;D.w=(i%2?.18:-.22);D.th=i*1.7;return D;});
  W.stone=new THREE.Mesh(new THREE.SphereGeometry(1,10,6),bhStd({color:bhC('#8a8680'),roughness:.8}));W.stone.scale.set(.05,.02,.05);W.stone.visible=false;W.stone.frustumCulled=false;A.add(W.stone);
  W.rings=[];const rt=bhRingTex();for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:rt,transparent:true,depthWrite:false,opacity:0}));m.rotation.x=-Math.PI/2;m.renderOrder=5;m.visible=false;m.frustumCulled=false;A.add(m);W.rings.push({m,t0:-9,x:0,z:0});}
  W.skip={on:false,t0:0,n:0};}

/* =====================================================================
   PEOPLE: the girl, Mom and Dad, the otter keeper, and a few other visitors (dcFig rigs from dance.js)
   ===================================================================== */
function bhBuildCast(W){const S=W.scene,cast=new THREE.Group();S.add(cast);W.cast=cast;const G=DCG;
  const add=o=>{const F=dcFig(o);cast.add(F.g);dcRest(F.cur);dcCalib(F);dcRest(F.cur);F.mv='idle';F.mb=0;F.mt=-9;F.gy=0;F.fy=0;F.ph=0;F.post=null;F.gyFn=null;F.g.traverse(m=>m.frustumCulled=false);return F;};
  const K=add({kid:1,L:.46,T:.34,R:.165,A:.34,W:.155,lr:.058,ar:.042,fh:.05,fl:.14,skin:'#f1c9a5',top:'#d9362b',sleeve:'long',leg:'#4a3a6a',shoe:'#ff6fa8',sole:'#e9ecef',hair:'#6a3a1e',b:'flare',bot:'#8a4fc7'});
  /* her pigtails, with pink hair ties */
  {const R=K.R,hy=R*.95,b=[];[1,-1].forEach(sg=>{dcPut(b,G.sph,'#6a3a1e',sg*R*1.02,hy-R*.05,-R*.42,R*.3,R*.44,R*.3,0,0,sg*.35);dcPut(b,G.sph,'#ff6fa8',sg*R*.9,hy+R*.3,-R*.36,R*.13,R*.13,R*.13);});dcMesh(b,null,K.head);}
  const Mo=add({L:.88,T:.52,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#f2cfb3',top:'#2f7f7a',sleeve:'long',leg:'#2f3a4f',shoe:'#6a4a35',sole:'#2a2018',hair:'#6a3a1e',hs:'bun'});
  const Da=add({L:.95,T:.56,R:.155,A:.62,W:.21,lr:.066,ar:.046,fh:.06,fl:.22,skin:'#f1c9a5',top:'#3a4f7a',sleeve:'long',leg:'#4a4a52',shoe:'#3a2a1a',sole:'#222',hair:'#4a2f1b'});
  const Kp=add({L:.9,T:.52,R:.15,A:.6,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#8a5a3c',top:'#2f6b3a',sleeve:'long',leg:'#8a7a5a',shoe:'#4a3a2a',sole:'#222',hair:'#1a1a1e',hs:'puff'});
  {const b=[];dcPut(b,G.sph,'#ffd23f',.07,Kp.T*.72,Kp.W*.8,.035,.02,.012);dcMesh(b,null,Kp.torso);}
  const V=[add({L:.88,T:.5,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#e0ac85',top:'#c94f3a',sleeve:'long',leg:'#3a3a4a',shoe:'#e9ecef',sole:'#c9ced6',hair:'#c9a24a',hs:'bun'}),
    add({kid:1,L:.5,T:.36,R:.165,A:.36,W:.16,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#8a5a3c',top:'#ffd23f',sleeve:'long',leg:'#3a5a8a',shoe:'#2d7fe0',sole:'#c9ced6',hair:'#1a1a1e',hs:'puff'}),
    add({L:.95,T:.55,R:.15,A:.62,W:.21,lr:.066,ar:.046,fh:.06,fl:.22,skin:'#8a5a3c',top:'#3f8a5a',sleeve:'long',leg:'#2a2a33',shoe:'#5a3a25',sole:'#222',hair:'#1a1a1e'})];
  V.forEach((F,i)=>F.ph=i*1.37);
  /* backpacks (shown on the hike): hers is small, Mom's and Dad's are bigger */
  const pack=(F,col,k)=>{const W2=F.W,T=F.T,b=[];dcPut(b,G.sph,col,0,T*.5,-W2*(.95+.25*k),W2*(.8+.25*k),T*(.42+.12*k),W2*(.42+.15*k));dcPut(b,G.sph,shade(col,.8),0,T*.3,-W2*(1.25+.35*k),W2*.5,T*.2,W2*.2);
    [1,-1].forEach(sg=>dcPut(b,G.box,'#2a2a30',sg*W2*.42,T*.58,-W2*.06,.03,T*.82,W2*1.62));const m=dcMesh(b,null,F.torso);m.visible=false;F.pack=m;};
  pack(K,'#2fa7a0',0);pack(Mo,'#8a4f7a',1);pack(Da,'#4a5a3a',1.4);
  const bt=bhBlobTex();[K,Mo,Da,Kp].concat(V).forEach(F=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
    m.rotation.x=-Math.PI/2;m.renderOrder=2;m.frustumCulled=false;S.add(m);F.blob=m;});
  BHO.F={K,Mo,Da,Kp,V,all:[K,Mo,Da,Kp].concat(V)};}
const BHPOSE={
  look(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=-.25;o[DCTY]=.04;},
  lookup(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=-.7;o[DCTX]=-.08;},
  lookdn(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=.38;o[DCTX]=.14;},
  point(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,1.75,1.2,.12,0);o[DCHX]=-.22;},
  pointw(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,1.5,1.35,.1,0);o[DCHX]=-.1;},
  pointup(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,2.45,.75,.15,0);o[DCHX]=-.5;},
  pointdn(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,1.15,1.3,.1,0);o[DCHX]=.3;o[DCTX]=.12;},
  toss(o,b,F){DCPOSE.idle(o,b,F);const k=ss(0,.45,b)-ss(.6,1.3,b);dcArm(o,1,.35+2.0*k,1.1,.3+.5*(1-k),0);dcArm(o,0,.25,.3,.6,0);o[DCTX]=-.05*k;},
  march(o,b,F){const B=b*.8;DCPOSE.march(o,B,F);o[DCLP]*=.45;o[DCLM]*=.45;o[DCLP+2]*=.45;o[DCLM+2]*=.45;},
  clap(o,b,F){DCPOSE.clap(o,b,F);},yay(o,b,F){DCPOSE.yay(o,b,F);},wave(o,b,F){DCPOSE.hello(o,b,F);},idle(o,b,F){DCPOSE.idle(o,b,F);},shh(o,b,F){DCPOSE.idle(o,b,F);}};
function bhDo(F,mv){if(!F||F.mv===mv)return;F.pa.set(F.cur);F.mv=mv;F.mb=BHO.t;F.mt=BHO.t;}
function bhPlace(F,x,z,yaw,gy){F.rt=null;F.px=x;F.pz=z;F.yaw=F.yawT=F.face=yaw||0;F.wk=0;F.snap=true;F.gy=gy||0;F.fy=F.gy;F.post=null;if(F.gyFn){F.gy=F.fy=F.gyFn(x,z);}}
function bhFaceTo(F,x,z){return Math.atan2(x-F.px,z-F.pz);}
function bhWalk(F,pts,speed,face,dur){const R=dcRoute(pts,.5);F.rt=R;F.rt0=BHO.t;F.rtD=dur||Math.max(.8,R.L/(speed||.95)*1.2);F.face=face==null?F.yaw:face;F.dist=0;return F.rtD;}
/* the girl walks between Mom and Dad: same start, same arrival */
function bhWalk3(kp,mp,dp,face,speed){const F=BHO.F,rs=[kp,mp,dp].map(p=>dcRoute(p,.5)),d=Math.max(.8,Math.max(rs[0].L,rs[1].L,rs[2].L)/(speed||.95)*1.2);bhWalk(F.K,kp,0,face,d);bhWalk(F.Mo,mp,0,face,d);bhWalk(F.Da,dp,0,face,d);return d;}
/* three abreast: Mom on her left, Dad on her right (o = sideways offset from the girl's line, in metres) */
function bhPlace3(x,z,yaw,gy){const F=BHO.F,cx=Math.cos(yaw),sx=Math.sin(yaw);bhPlace(F.K,x,z,yaw,gy);bhPlace(F.Mo,x+cx*.6,z-sx*.6,yaw,gy);bhPlace(F.Da,x-cx*.6,z+sx*.6,yaw,gy);}
function bhOff(pts,o){const out=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;out.push([pts[i][0]+dz/l*o,pts[i][1]-dx/l*o]);}return out;}
function bhGo3(pts,face,speed){const F=BHO.F;pts=[[F.K.px,F.K.pz]].concat(pts);return bhWalk3(pts,[[F.Mo.px,F.Mo.pz]].concat(bhOff(pts,.6).slice(1)),[[F.Da.px,F.Da.pz]].concat(bhOff(pts,-.6).slice(1)),face,speed);}
const bhRo={x:0,z:0,hx:0,hz:1};
function bhFloorApply(F,dt){let v=0;if(F.rt){const R=F.rt,u=clamp((BHO.t-F.rt0)/F.rtD,0,1),e=ss(0,1,u),s=e*R.L;v=(u>0&&u<1)?6*u*(1-u)/F.rtD*R.L:0;dcRAt(R,s,bhRo);F.px=bhRo.x;F.pz=bhRo.z;F.dist=s;if(v>.05)F.yawT=Math.atan2(bhRo.hx,bhRo.hz);if(u>=1){F.rt=null;F.yawT=F.face;}}
  if(F.gyFn){F.gy=F.fy=F.gyFn(F.px,F.pz);}
  F.wk+=((v>.04?1:0)-F.wk)*(1-Math.exp(-dt/.16));F.wa=clamp(v/.9,0,1)*.42;F.yaw+=bhWrap(F.yawT-F.yaw)*(1-Math.exp(-dt/.22));
  const t=F.tgt,w=ss(0,.42,BHO.t-F.mt),b=(BHO.t-F.mb)*1.6+F.ph;(BHPOSE[F.mv]||DCPOSE[F.mv]||DCPOSE.idle)(F.pb,b,F);
  if(w<1){for(let i=0;i<DCN;i++)t[i]=bhL(F.pa[i],F.pb[i],w);}else t.set(F.pb);
  if(F.wk>.002){DCPOSE.walk(F.pw,0,F);for(let i=0;i<DCN;i++)t[i]=bhL(t[i],F.pw[i],F.wk);}
  const c=F.cur,k=F.snap?1:1-Math.exp(-dt/.06);F.snap=false;for(let i=0;i<DCN;i++)c[i]+=(t[i]-c[i])*k;
  dcApply(F,c);if(F.gy){F.g.position.y+=F.gy;F.g.updateMatrixWorld(true);}}
/* two-bone arm reach (the same method as climb.js, own scratch vectors) */
function bhIK(root,mid,l1,l2,T,P,sgn){root.getWorldPosition(bhV);bhV2.copy(T).sub(bhV);const D=bhV2.length(),Dc=clamp(D,Math.abs(l1-l2)+1e-3,(l1+l2)*.9995);
  const ci=clamp((l1*l1+l2*l2-Dc*Dc)/(2*l1*l2),-1,1),th=sgn*(Math.PI-Math.acos(ci));mid.rotation.set(th,0,0);
  bhA0.set(0,-l1-l2*Math.cos(th),-l2*Math.sin(th)).normalize();bhB0.set(0,-1,0);bhB0.addScaledVector(bhA0,-bhB0.dot(bhA0)).normalize();bhC0.crossVectors(bhA0,bhB0);
  if(D<1e-5)bhA1.set(0,-1,0);else bhA1.copy(bhV2).multiplyScalar(1/D);bhB1.copy(P).addScaledVector(bhA1,-P.dot(bhA1));if(bhB1.lengthSq()<1e-8)bhB1.set(0,0,1).addScaledVector(bhA1,-bhA1.z);bhB1.normalize();bhC1.crossVectors(bhA1,bhB1);
  bhM.makeBasis(bhA1,bhB1,bhC1);bhM2.makeBasis(bhA0,bhB0,bhC0).transpose();bhM.multiply(bhM2);bhQ.setFromRotationMatrix(bhM);
  root.parent.getWorldQuaternion(bhQ2);root.quaternion.copy(bhQ2.invert()).multiply(bhQ);root.updateMatrixWorld(true);}
function bhHandTo(F,s,T,pole){F.tw[s].rotation.set(0,0,0);if(pole)bhP2.copy(pole);else{bhP2.set(0,-1,0);bhS.set(s?-1:1,0,0).applyQuaternion(F.g.quaternion);bhP2.addScaledVector(bhS,.7);}
  bhIK(F.sh[s],F.el[s],F.A1,F.A2+F.o.ar*.5,T,bhP2,-1);}
/* holding hands: the girl's left hand in Mom's, her right hand in Dad's (whoever is close on each side) */
function bhHands(){const F=BHO.F,K=F.K;[F.Mo,F.Da].forEach(X=>{const dx=X.px-K.px,dz=X.pz-K.pz;if(dx*dx+dz*dz>1.3||Math.abs(K.gy-X.gy)>.3)return;const xs=Math.cos(K.yaw)*dx-Math.sin(K.yaw)*dz,ks=xs>0?0:1,as=1-ks;
  K.sh[ks].getWorldPosition(bhV4);X.sh[as].getWorldPosition(bhV5);bhV4.lerp(bhV5,.42);bhV4.y=Math.min(bhV4.y,X.g.position.y+.74*(X.L/.92));bhHandTo(K,ks,bhV4);bhHandTo(X,as,bhV4);});}
function bhShhPost(F){bhV4.set(0,F.R*.62,F.R*1.25);F.head.localToWorld(bhV4);bhV6.set(0,-1,0);bhS.set(-Math.cos(F.yaw),0,Math.sin(F.yaw));bhV6.addScaledVector(bhS,.5);bhHandTo(F,1,bhV4,bhV6);}
/* Mom holds out the water bottle; then the girl drinks */
function bhBottlePost(F){const W=BHO.W;bhV4.set(-.1,F.L*.95+F.gy,0);bhV5.set(Math.sin(F.yaw)*.32,0,Math.cos(F.yaw)*.32);bhV4.set(F.px+bhV5.x,F.gy+F.L+F.T*.55,F.pz+bhV5.z);bhHandTo(F,1,bhV4);W.bottle.position.copy(bhV4);W.bottle.position.y-=.06;W.bottle.rotation.set(0,0,0);}
function bhDrinkPost(F){const W=BHO.W;F.head.getWorldPosition(bhV4);bhV.set(Math.sin(F.yaw)*.12,-.02,Math.cos(F.yaw)*.12);bhV4.add(bhV);bhHandTo(F,1,bhV4);W.bottle.position.copy(bhV4);W.bottle.position.y-=.1;W.bottle.rotation.set(-.9*Math.cos(F.yaw),0,.9*Math.sin(F.yaw));}
/* where everybody else stands in each place: [x, z, facing (angle, or a point [x,z]), pose, gy, patrol] */
function bhFace(x,z,f){return Array.isArray(f)?Math.atan2(f[0]-x,f[1]-z):f;}
function bhCrowdOf(a){const ox=BHOX;return {park:{V:[[33.2,4.7,[33.6,11],'look'],[33.9,4.6,[35,11],'pointw'],[14,2.9,Math.PI/2,'idle',0,[[12,2.9],[44,2.9]]]]},
  otter:{Kp:[ox+3.6,-5.9,[ox,0],'idle',BHPOOL.rim],V:[[ox+2.7,5.45,[ox+2,0],'look',BHPOOL.rim],[ox+3.3,5.35,[ox+2.4,0],'pointw',BHPOOL.rim],null]},
  inside:{V:[[302.8,1.6,[303,-4],'look'],null,null]},
  pond:{V:[[BHPX+8.4,1.4,[BHPX,-14],'look'],[BHPX+9.4,1.1,[BHPX,-14],'pointw'],null]},hill:{}}[a]||{};}
function bhCrowd(a){const L=bhCrowdOf(a),F=BHO.F,set=(f,q)=>{const on=!!q;f.g.visible=on;f.blob.visible=on;f.gyFn=null;if(!q)return;bhPlace(f,q[0],q[1],bhFace(q[0],q[1],q[2]),q[4]||0);f.mv='';bhDo(f,q[3]);f.snap=true;f.patrol=null;
    if(q[5]){f.patrol=q[5];f.pi=1;f.pw0=BHO.t+2;}};
  set(F.Kp,L.Kp);F.V.forEach((f,i)=>set(f,L.V&&L.V[i]));}
function bhPatrol(f){if(!f.patrol||f.rt||BHO.t<f.pw0)return;const P=f.patrol,a=P[1-f.pi],b=P[f.pi];bhWalk(f,[[f.px,f.pz],b],.7,Math.atan2(b[0]-a[0],b[1]-a[1]));f.pi=1-f.pi;f.pw0=BHO.t+f.rtD+2.5;}
function bhPoseAll(dt){const F=BHO.F;for(let i=0;i<F.all.length;i++){const f=F.all[i];if(!f.g.visible)continue;if(f.patrol)bhPatrol(f);bhFloorApply(f,dt);}
  for(let i=0;i<F.all.length;i++){const f=F.all[i];if(f.g.visible&&f.post)f.post(f);}
  if(BHO.handsOn&&(F.K.rt||F.Mo.rt||F.Da.rt||BHO.handsStill))bhHands();
  for(let i=0;i<F.all.length;i++){const f=F.all[i],b=f.blob;if(!f.g.visible){b.visible=false;continue;}b.visible=true;f.hip.getWorldPosition(bhV);b.position.set(bhV.x,f.fy+.03,bhV.z);b.scale.set(f.L*.95,f.L*.95,1);}}

/* ---------- the sky (follows the camera), clouds, the sparkle ---------- */
function bhBuildSky(W){W.skyT={};W.skyM=new THREE.MeshBasicMaterial({map:bhSkyTex('summer'),side:THREE.BackSide,depthWrite:false,fog:false});W.sky=new THREE.Mesh(new THREE.SphereGeometry(600,24,14),W.skyM);W.sky.renderOrder=-2;W.sky.frustumCulled=false;W.scene.add(W.sky);
  const ct=bhCloudTex(),r=bhRng(19);for(let i=0;i<9;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:ct,transparent:true,depthWrite:false,fog:false,opacity:.85}));const a=r()*6.2832,d=380+r()*120;sp.position.set(Math.cos(a)*d,70+r()*110,Math.sin(a)*d);sp.scale.set(150+r()*90,60+r()*30,1);sp.renderOrder=-1;sp.frustumCulled=false;W.sky.add(sp);}}
function bhBuildFx(W){const n=18,pos=new Float32Array(n*3),B=new Float32Array(n*3),r=bhRng(3);for(let i=0;i<n;i++){const a=r()*6.28,e=r()*1.2-.2,d=.15+r()*.3;B[i*3]=Math.cos(a)*Math.cos(e)*d;B[i*3+1]=Math.sin(e)*d+.05;B[i*3+2]=Math.sin(a)*Math.cos(e)*d;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));W.spkM=new THREE.PointsMaterial({map:bhDotTex(),size:.16,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  W.spk=new THREE.Points(g,W.spkM);W.spk.renderOrder=30;W.spk.frustumCulled=false;W.spk.visible=false;W.spkB=B;W.scene.add(W.spk);BHO.spkP=new THREE.Vector3();}
function bhSparkle(p){BHO.spkT=BHO.t;BHO.spkP.copy(p);}
function bhSpkUpd(){const W=BHO.W,u=(BHO.t-BHO.spkT)/1.1;W.spk.visible=u>=0&&u<1;if(!W.spk.visible)return;const a=W.spk.geometry.attributes.position.array,b=W.spkB,p=BHO.spkP,d=Math.max(1,cam.position.distanceTo(p)/6),s=(.5+u*1.2)*d;
  for(let i=0;i<a.length/3;i++){a[i*3]=p.x+b[i*3]*s;a[i*3+1]=p.y+b[i*3+1]*s+u*.2*d;a[i*3+2]=p.z+b[i*3+2]*s;}W.spk.geometry.attributes.position.needsUpdate=true;W.spkM.opacity=Math.sin(Math.PI*u);W.spkM.size=.16*d;}

/* ---------- areas: what is shown, the light, the fog, near and far ---------- */
const BHLIT={park:{bg:'#cfe0ee',hemi:[.95,'#e8f1ff','#7a7462'],sun:[1.6,-40,60,30],fog:['#d6e2ec',90,650],near:.2,far:760,sky:1},
  otter:{bg:'#cfe0ee',hemi:[.95,'#e8f1ff','#7a7462'],sun:[1.5,BHOX-30,50,25],fog:['#d6e2ec',60,560],near:.12,far:700,sky:1},
  under:{bg:'#2c6a68',hemi:[.75,'#a8e8e0','#1a3a38'],sun:[.45,BHOX,30,0],fog:['#2c6a68',.7,10],near:.06,far:40,sky:0,ul:1.1},
  inside:{bg:'#1a1410',hemi:[.6,'#fff1dc','#5a4632'],sun:[.45,BHIX+20,20,10],fog:['#1a1410',30,70],near:.08,far:40,sky:0,il:1.3},
  hill:{bg:'#cfe0ee',hemi:[.95,'#e8f1ff','#7a7462'],sun:[1.6,BHHX-60,80,50],fog:['#d2dde8',150,1150],near:.25,far:1250,sky:1},
  pond:{bg:'#cfe0ee',hemi:[.95,'#e8f1ff','#7a7462'],sun:[1.6,BHPX-40,60,40],fog:['#d6e2ec',90,650],near:.2,far:760,sky:1}};
function bhArea(a,sub){const key=sub||a;if(BHO.area===a&&BHO.sub===key)return;const W=BHO.W,L=BHLIT[key],ch=BHO.area!==a;BHO.area=a;BHO.sub=key;for(const k in W.areas)W.areas[k].visible=k===a;W.sky.visible=!!L.sky;
  W.scene.background.set(L.bg);W.hemi.intensity=L.hemi[0]*(BHO.sn==='winter'&&L.sky?1.08:1);W.hemi.color.set(L.hemi[1]);W.hemi.groundColor.set(L.hemi[2]);W.sun.intensity=L.sun[0];W.sun.position.set(L.sun[1],L.sun[2],L.sun[3]);
  const cx={park:0,otter:BHOX,under:BHOX,inside:BHIX,hill:BHHX,pond:BHPX}[key];W.sun.target.position.set(cx,0,0);W.sun.target.updateMatrixWorld();
  W.scene.fog.color.set(L.fog[0]);W.scene.fog.near=L.fog[1];W.scene.fog.far=L.fog[2];cam.near=L.near;cam.far=L.far;cam.updateProjectionMatrix();
  W.underLight.intensity=L.ul||0;W.inLight.intensity=L.il||0;W.bub.visible=key==='under';if(ch)bhCrowd(a);}

/* =====================================================================
   ANIMAL MOTION, every frame
   ===================================================================== */
/* --- otters: swim toward a moving target (any mode can hand back to swimming smoothly) --- */
function bhOtterInit(){const W=BHO.W;W.otters.forEach((O,i)=>{O.mode='loop';O.u=0;O.th=i*3;O.p.set(BHOX+O.ra*Math.cos(O.th),-.05,O.rb*Math.sin(O.th));O.yaw=i?Math.PI:0;O.pit=0;O.rol=0;O.rolT=0;O.sp=.6;O.land=0;O.arch=0;O.flx=-.9;O.bt=0;O.st=0;});
  W.fish.visible=false;W.fishF.on=false;W.splashT=-9;}
function bhOtterTo(O,T,speed,dt,surf){const dx=T.x-O.p.x,dy=T.y-O.p.y,dz=T.z-O.p.z,hd=Math.hypot(dx,dz);
  if(hd>.05)O.yaw+=bhWrap(Math.atan2(dx,dz)-O.yaw)*Math.min(1,dt*2.4);const pT=surf?0:clamp(Math.atan2(-dy,Math.max(hd,.4)),-.8,.9);O.pit+=(pT-O.pit)*Math.min(1,dt*2.5);
  O.sp+=(speed-O.sp)*Math.min(1,dt*1.6);const cp=Math.cos(O.pit);O.p.x+=Math.sin(O.yaw)*cp*O.sp*dt;O.p.z+=Math.cos(O.yaw)*cp*O.sp*dt;O.p.y+=surf?(T.y-O.p.y)*Math.min(1,dt*3):-Math.sin(O.pit)*O.sp*dt;
  const PL=BHPOOL,ex=(O.p.x-BHOX)/(PL.a-.55),ez=O.p.z/(PL.b-.55),e=ex*ex+ez*ez;if(e>1){const k=1/Math.sqrt(e);O.p.x=BHOX+(O.p.x-BHOX)*k;O.p.z*=k;}O.p.y=clamp(O.p.y,PL.floor+.28,-.03);return Math.hypot(hd,dy);}
/* the climb up to the slide follows the real tops of the rocks and the ground: the path is sampled every 8 cm, each point is
   dropped onto whatever is under it, and lifted to the highest top within an otter's length, so no part of the otter goes into a rock */
function bhSlideClimb(){const W=BHO.W;if(W.slC)return W.slC;const A=W.areas.otter,skip=new Set();A.updateMatrixWorld(true);W.otters.forEach(O=>O.g.traverse(m=>skip.add(m)));W.fish.traverse(m=>skip.add(m));
  const M=[];A.traverse(m=>{if(m.isMesh&&!skip.has(m)&&!(m.material&&m.material.transparent))M.push(m);});
  const R=new THREE.Raycaster(),o=new THREE.Vector3(),dn=new THREE.Vector3(0,-1,0),P=[];
  for(let i=1;i<BHSLP.length;i++){const a=BHSLP[i-1],b=BHSLP[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/.08));for(let k=i===1?0:1;k<=n;k++){const f=k/n;P.push([bhL(a[0],b[0],f),0,bhL(a[2],b[2],f)]);}}
  const top=P.map(p=>{o.set(p[0],6,p[2]);R.set(o,dn);const h=R.intersectObjects(M,false);return h.length?h[0].point.y:-9;}),S=[0];
  for(let i=1;i<P.length;i++)S.push(S[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][2]-P[i-1][2]));
  for(let i=0;i<P.length;i++){let m=-9;for(let j=0;j<P.length;j++)if(Math.abs(S[j]-S[i])<=.34)m=Math.max(m,top[j]);P[i][1]=Math.max(BHSLP[0][1],m+.11);}
  P[P.length-1][1]=Math.max(P[P.length-1][1],BHSLT.y+.1);
  const L=[0];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];L.push(L[i-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]));}return W.slC={P,L};}
function bhOtterUpd(O,dt){const W=BHO.W,ox=BHOX,T=O.tgt;O.u+=dt;let spd=.85,surf=true,steer=true;O.land=0;
  const loopT=(cx,ra,rb,y,lead)=>{const th=Math.atan2(O.p.z/rb,(O.p.x-cx)/ra)+(lead||.7)*O.dir;T.set(cx+ra*Math.cos(th),y,rb*Math.sin(th));};
  switch(O.mode){
    case 'loop':case 'twirl':loopT(ox,O.ra,O.rb,-.05);if(O.mode==='twirl'){O.rol+=dt*7;if(O.u>2.6){O.mode='loop';O.rolT=Math.round(O.rol/6.2832)*6.2832;}}break;
    case 'dive':loopT(ox,O.ra,O.rb,O.u<2.4?-1.25:-.05);surf=O.u>3.6;if(O.u>5){O.mode='loop';}break;
    case 'under':surf=false;spd=1.0;{const th=Math.atan2(O.p.z/1.8,(O.p.x-(ox-2.4))/2.3)+.7*O.dir;T.set(ox-2.4+2.3*Math.cos(th),-1.0+.3*Math.sin(2*th),1.8*Math.sin(th));}break;
    case 'pop':surf=false;spd=1.1;T.set(ox-4.7,-.85,0);if(O.p.distanceTo(T)<.4){steer=false;O.sp*=Math.exp(-dt*4);O.yaw+=bhWrap(-Math.PI/2-O.yaw)*Math.min(1,dt*3);O.pit+=(-.35-O.pit)*Math.min(1,dt*3);O.p.y=-.85+.04*Math.sin(BHO.t*2.2);O.hdy=.25*Math.sin(BHO.t*1.3);}if(O.u>6){O.mode='under';O.hdy=0;}break;
    case 'catch':spd=1.35;T.copy(O.tgt);if(O.p.distanceTo(T)<.4){O.mode='eat';O.u=0;W.fish.visible=false;W.fishF.on=false;}break;
    case 'eat':case 'back':O.rolT=Math.PI;spd=.14;loopT(ox,O.ra,O.rb,-.03,.4);if(O.u>(O.mode==='eat'?3.4:8)){O.mode='loop';O.rolT=0;}break;
    case 'slide':steer=false;
      if(O.st===0){steer=true;spd=1.6;T.set(BHSLP[0][0],BHSLP[0][1],BHSLP[0][2]);if(O.p.distanceTo(T)<.45){O.st=1;O.s=0;}}
      else if(O.st===1){O.land=1;O.s+=dt*1.05;const C=bhSlideClimb(),L=C.L,Q=C.P;let i=1;while(i<L.length-1&&L[i]<O.s)i++;const a=Q[i-1],b=Q[Math.min(i+2,Q.length-1)],f=clamp((O.s-L[i-1])/(L[i]-L[i-1]),0,1);
        O.p.set(bhL(Q[i-1][0],Q[i][0],f),bhL(Q[i-1][1],Q[i][1],f),bhL(Q[i-1][2],Q[i][2],f));const dx=b[0]-a[0],dz=b[2]-a[2];O.yaw+=bhWrap(Math.atan2(dx,dz)-O.yaw)*Math.min(1,dt*6);O.pit+=(-Math.atan2(b[1]-a[1],Math.hypot(dx,dz))*.8-O.pit)*Math.min(1,dt*6);O.rol=0;O.rolT=0;
        O.ph+=dt*10;O.wa=.05;O.arch=.18*Math.sin(O.ph);if(O.s>=L[L.length-1]){O.st=2;O.u=0;}}
      else if(O.st===2){O.land=1;O.arch*=.8;const yw=Math.atan2(BHSLB.x-BHSLT.x,BHSLB.z-BHSLT.z),sl=Math.atan2(BHSLT.y-BHSLB.y,Math.hypot(BHSLB.x-BHSLT.x,BHSLB.z-BHSLT.z));O.yaw+=bhWrap(yw-O.yaw)*Math.min(1,dt*5);O.pit+=(sl-O.pit)*Math.min(1,dt*5);O.p.copy(BHSLT);O.p.y+=.18;if(O.u>.6){O.st=3;O.u=0;bhWhoosh();}}
      else{const k=Math.min(1,(O.u/1.05)*(O.u/1.05));O.p.lerpVectors(BHSLT,BHSLB,k);O.p.y+=.1+.08*(1-Math.min(1,k*4));O.flx=-1.3;O.arch=0;O.wa=.02;if(k>=1){O.mode='dive';O.u=1.4;O.sp=1.4;W.splashT=BHO.t;bhSplash(true);O.flx=-.9;}}
      break;}
  if(steer){bhOtterTo(O,T,spd,dt,surf);O.ph+=dt*(4+O.sp*4);O.wa=.07+.1*Math.min(1,O.sp);O.kick=.45;O.arch*=.9;}
  if(O.mode!=='twirl'&&O.mode!=='slide')O.rol+=(O.rolT-O.rol)*Math.min(1,dt*3);
  O.flx=O.mode==='slide'&&O.st===3?-1.3:(Math.abs(O.rol-Math.PI)<1.2?1.0:-.9);O.hdx=Math.abs(O.rol-Math.PI)<1.2?-.35:0;
  bhOtterPose(O);
  /* bubbles from the nose while under the water */
  O.bt-=dt;if(O.p.y<-.4&&O.bt<=0){O.bt=.16;const D=W.bubD,a=W.bub.geometry.attributes.position.array;for(let i=0;i<D.length/4;i++)if(D[i*4+3]<0){D[i*4+3]=0;D[i*4]=Math.random()*6;a[i*3]=O.p.x+Math.sin(O.yaw)*.3;a[i*3+1]=O.p.y+.05;a[i*3+2]=O.p.z+Math.cos(O.yaw)*.3;break;}}}
function bhOtterArea(dt){const W=BHO.W,t=BHO.t;W.otters.forEach((O,i)=>{bhOtterUpd(O,dt);O.hd.getWorldPosition(W.otHot[i]);});
  W.waterT.offset.set(t*.012,t*.008);W.fallT.offset.y=-t*1.3;W.foam.material.opacity=.55+.15*Math.sin(t*7)+(t-W.splashT<.8?.3:0);
  const D=W.bubD,a=W.bub.geometry.attributes.position.array;for(let i=0;i<D.length/4;i++){if(D[i*4+3]<0){a[i*3+1]=-9;continue;}D[i*4+3]+=dt;a[i*3+1]+=dt*.55;a[i*3]+=Math.sin(t*5+D[i*4])*.003;if(a[i*3+1]>-.06){D[i*4+3]=-1;a[i*3+1]=-9;}}W.bub.geometry.attributes.position.needsUpdate=true;
  /* the keeper's fish: a little arc into the water, then the nearest otter swims to it */
  const f=W.fishF;if(f.on){const u=(t-f.t0)/.85;if(u<1){W.fish.visible=true;W.fish.position.lerpVectors(f.a,f.b,u);W.fish.position.y+=Math.sin(Math.PI*u)*1.1;W.fish.rotation.set(u*6,0,0);}
    else{W.fish.position.copy(f.b);W.fish.position.y=-.03+.02*Math.sin(t*4);W.fish.rotation.set(0,t,Math.PI/2);if(!f.spl){f.spl=1;bhSplash(false);const O=W.otters[f.o];O.mode='catch';O.u=0;O.tgt.copy(f.b);O.rolT=0;}}}}
function bhToss(i){const W=BHO.W,Kp=BHO.F.Kp,f=W.fishF,P=[[BHOX+.5,-.03,-1.4],[BHOX-1.3,-.03,-.7],[BHOX+1.7,-.03,-.3]][i%3];bhDo(Kp,'toss');Kp.mb=BHO.t;
  f.on=true;f.spl=0;f.t0=BHO.t+.35;f.a.set(Kp.px+Math.sin(Kp.yaw)*.35,BHPOOL.rim+1.45,Kp.pz+Math.cos(Kp.yaw)*.35);f.b.set(P[0],P[1],P[2]);f.o=i%2;W.fish.visible=false;}
/* --- the park animals: the sleeping fox, the owls, the deer --- */
function bhParkArea(dt){const W=BHO.W,t=BHO.t,Fx=W.fox;
  {const s=Math.sin(t*1.7);Fx.bd.scale.set(1+.018*s,1+.045*s,1+.01*s);Fx.tl.rotation.y=.05*Math.sin(t*.5);const u=t-Fx.twT;Fx.ears.forEach((e,k)=>{e.rotation.z=(k?-1:1)*.55*Math.exp(-u*5)*Math.sin(u*28)*(u>0?1:0);});
    const w=t-Fx.wakeT,aw=w>0&&w<2.6;Fx.shut.forEach(m=>m.visible=!aw);Fx.open.forEach(m=>m.visible=aw);Fx.hd.rotation.x=.15-(aw?.22*Math.sin(Math.min(1,w/.5)*Math.PI/2):0);}
  W.owls.forEach((O,i)=>{O.blinkT-=dt;if(O.blinkT<=0){O.blink=.16;O.blinkT=2.4+Math.random()*3;}O.blink-=dt;const bs=O.blink>0?.12:1;O.eyes.forEach(e=>e.scale.y=bs);
    const u=t-O.turnT;let y=.45*Math.sin(t*.32+i*2);if(u>0&&u<3.4)y=bhL(y,(i?-1:1)*2.6*Math.sin(Math.PI*u/3.4),ss(0,.4,u)*(1-ss(3,3.4,u)));O.hd.rotation.y=y;O.hd.rotation.z=.08*Math.sin(t*.7+i);
    const fu=t-O.flapT;O.wings.forEach((w,k)=>w.rotation.z=(k?-1:1)*(fu>0&&fu<1.4?.9*Math.abs(Math.sin(fu*9)):0));const hu=t-O.hootT;O.g.scale.y=O.g.scale.x*(1+(hu>0&&hu<1.4?.04*Math.sin(hu*14):0));});
  W.deer.forEach((D,i)=>{const c=(t+D.t0)%9,want=(t-D.flagT<4)?0:(c<5.2?1:0);D.graze+=(want-D.graze)*Math.min(1,dt*1.4);D.nk.rotation.x=bhL(.35,1.95,D.graze);D.hd.rotation.x=-bhL(.25,.9,D.graze);D.hd.rotation.y=(1-D.graze)*.3*Math.sin(t*.4+i);
    const fu=t-D.flagT;D.tail.rotation.x=fu>0&&fu<3.5?-1.25*ss(0,.25,fu)*(1-ss(3,3.5,fu)):-.05*Math.abs(Math.sin(t*3+i));
    const eu=t-D.earT;D.ears.forEach((e,k)=>e.rotation.z=(k?-1:1)*(.25+(eu>0&&eu<.8?.5*Math.sin(eu*20)*Math.exp(-eu*3):0)));
    D.g.getWorldPosition(D.hot);D.hot.y+=1.1*D.g.scale.x;});}
/* --- the turtle in its tank --- */
function bhInsideArea(dt){const W=BHO.W,T=W.turtle,t=BHO.t;const hid=t-T.hideT<3.2;T.hide+=((hid?1:0)-T.hide)*Math.min(1,dt*6);if(!hid)T.tt=(T.tt||0)+dt;const tt=T.tt||0;
  const x=BHIX+.62*Math.sin(tt*.32),y=1.22+.22*Math.sin(tt*.47),z=-3.15+.1*Math.sin(tt*.27),dx=.62*.32*Math.cos(tt*.32),dz=.1*.27*Math.cos(tt*.27);T.g.position.set(x,y,z);T.g.rotation.y=Math.atan2(dx,dz+.001);T.g.rotation.x=-.2*Math.cos(tt*.47);
  T.hd.position.z=bhL(.11,.035,T.hide);T.legs.forEach((l,k)=>{l.rotation.y=(1-T.hide)*.6*Math.sin(tt*3+k*1.6);l.scale.setScalar(1-.6*T.hide);});T.g.getWorldPosition(W.turtHot);}
/* --- the hill: the hawk, the wind cups and windsock, the chipmunk, the chickadee --- */
function bhHillArea(dt){const W=BHO.W,t=BHO.t,H=W.hawk;H.a+=dt*.22;const r=24;H.g.position.set(BHTC.x+r*Math.cos(H.a),W.towerH+30+2*Math.sin(t*.4),BHTC.z-10+r*Math.sin(H.a));H.g.rotation.set(0,Math.atan2(-Math.sin(H.a),Math.cos(H.a)),-.35,'YXZ');H.wings.forEach((w,k)=>w.rotation.z=(k?-1:1)*(.08+.06*Math.sin(t*1.3)));
  W.windB=Math.max(0,(W.windB||0)-dt*.12);const wind=(BHO.sn==='winter'?.55:.4)+W.windB;W.cups.rotation.y+=dt*wind*9;W.cupsTop.rotation.y+=dt*wind*8;W.sock.rotation.set(1.15*(1-Math.min(1,wind*1.2))+.06*Math.sin(t*5),1.9+.15*Math.sin(t*.8),0,'YXZ');
  const C=W.chip,cu=t-C.runT;if(cu>0&&cu<1.4){const k=cu/1.4;C.g.position.set(W.chipRock.x+k*2.6,W.chipRock.y+.47+Math.abs(Math.sin(cu*14))*.12*(1-k)-k*.3,W.chipRock.z-k*1.2);C.g.rotation.set(0,1.9,0);}else if(cu>=1.4){C.g.visible=false;}else{C.g.rotation.set(0,1.2+.3*Math.sin(t*.9),0);C.g.scale.y=1.6*(1+.03*Math.sin(t*6));}
  const B=W.bird,bu=t-B.hopT;B.hd.rotation.z=.4*Math.sin(t*1.7)*(Math.sin(t*.6)>0?1:0);B.g.position.y=B.y0+(bu>0&&bu<.5?.1*Math.sin(bu/.5*Math.PI):0);}
/* --- the pond: ducks paddling, the skipping stone and its rings --- */
function bhPondArea(dt){const W=BHO.W,t=BHO.t;W.pondT.offset.set(t*.01,t*.006);
  W.ducks.forEach((D,i)=>{D.th+=D.w*dt;D.g.position.set(D.cx+D.r*Math.cos(D.th),-.1+.012*Math.sin(t*2+D.ph),D.cz+D.r*Math.sin(D.th));D.g.rotation.y=Math.atan2(-Math.sin(D.th)*Math.sign(D.w),Math.cos(D.th)*Math.sign(D.w));
    const du=(t+D.ph*3)%11,dab=du<1.6?Math.sin(du/1.6*Math.PI):0;D.g.rotation.x=dab*.9;const qu=t-D.qT;D.hd.rotation.x=qu>0&&qu<.6?-.4*Math.sin(qu*20):0;D.g.getWorldPosition(D.hot);D.hot.y+=.15;});
  const S=W.skip;if(S.on){const u=t-S.t0,B=[[0,.7],[.7,1.25],[1.25,1.7],[1.7,2.05]],z0=-3.2,Z=[-8,-12,-15.2,-17.6];let k=-1;for(let i=0;i<B.length;i++)if(u>=B[i][0]&&u<B[i][1])k=i;
    if(k<0){W.stone.visible=false;if(u>2.05)S.on=false;}else{const f=(u-B[k][0])/(B[k][1]-B[k][0]),za=k?Z[k-1]:z0,zb=Z[k],h=k?(.6/(k+1)):1.0,y0=k?-.1:1.0;W.stone.visible=true;W.stone.position.set(S.x+k*.3+f*.3,bhL(y0,-.1,f)+Math.sin(Math.PI*f)*h,bhL(za,zb,f));
      if(f>.95&&S.n<=k){S.n=k+1;const R=W.rings[k%W.rings.length];R.t0=t;R.x=W.stone.position.x;R.z=zb;if(!bhQuiet())tone(900+k*120,.06,'sine',.06);puff(.05,.15,2400);}}}
  W.rings.forEach(R=>{const u=(t-R.t0)/1.6;R.m.visible=u>=0&&u<1;if(!R.m.visible)return;R.m.position.set(R.x,-.02,R.z);R.m.scale.setScalar(.3+u*2.2);R.m.material.opacity=.8*(1-u);});}

/* the park animals placed in their homes */
function bhBuildParkAnimals(W){const A=W.areas.park,fm=bhVC({roughness:.9});
  W.fox=bhFoxMake(fm);W.fox.g.position.set(20,.5,-3.3);W.fox.g.rotation.y=.4;A.add(W.fox.g);W.foxHot=new THREE.Vector3(20.1,.72,-3.1);
  W.owls=[bhOwlMake(fm,true),bhOwlMake(fm,false)];W.owls[0].g.position.set(29.4,2.14,-3.6);W.owls[1].g.position.set(31.1,2.14,-3.6);W.owls.forEach(O=>{O.g.rotation.y=.12;A.add(O.g);});
  W.owlHot=[new THREE.Vector3(29.4,2.75,-3.5),new THREE.Vector3(31.1,2.45,-3.5)];
  const coat=BHO.sn==='winter'?'#7a6656':'#a5683f';W.deer=[[35.4,8.6,2.6,1],[39.2,9.4,-2.4,1],[37.3,7.6,.4,.72]].map((q,i)=>{const D=bhDeerMake(fm,coat,q[3]);D.g.position.set(q[0],0,q[1]);D.g.rotation.y=q[2];A.add(D.g);D.hot=new THREE.Vector3();D.t0=i*3.1;return D;});}

/* =====================================================================
   THE PARTS
   ===================================================================== */
function bhGyHill(x,z){const W=BHO.W,St=W.stair;if(Math.abs(x-BHTC.x)<2.45&&Math.abs(z-BHTC.z)<2.45)return St.h1;
  if(x>=St.x0-.3&&x<=St.x1+.05&&Math.abs(z-St.z)<.85)return Math.max(bhH(x,z),bhL(St.h0,St.h1,clamp((x-St.x0)/(St.x1-St.x0),0,1)));
  let h=bhH(x,z);for(const S of W.steps){const dx=x-S.x,dz=z-S.z,a=dx*S.hx+dz*S.hz,b=dx*S.hz-dz*S.hx;if(Math.abs(a)<.3&&Math.abs(b)<1.0)h=Math.max(h,S.top);}return h;}
function bhSetGy(fn){const F=BHO.F;[F.K,F.Mo,F.Da].forEach(f=>{f.gyFn=fn;});}
/* ---------- arriving: out of the van at Trailside ---------- */
function* bhPhArrive(){const F=BHO.F,K=F.K,Mo=F.Mo,Da=F.Da;bhArea('park');bhSetGy(null);BHO.handsOn=true;BHO.from=null;
  bhPlace(K,-12.75,4.4,Math.PI/2);bhPlace(Mo,-12.6,5.2,Math.PI/2);bhPlace(Da,-12.65,3.4,Math.PI/2);[K,Mo,Da].forEach(f=>bhDo(f,'idle'));BHO.shot='p_arrive';BHO.camSnap=true;
  yield bhW(.6);bhDo(K,'lookup');yield* bhTalk('park',.1);bhDo(K,'idle');bhSay('out');
  bhGo3([[-9,6.6],[-3.6,6.4],[-1.4,3.4],[-1,.95]],Math.PI,1.0);BHO.shot='p_walk';const said={};
  while(K.rt){if(K.px>-8.5&&!said.m){said.m=1;yield bhW(.01);bhSay('museum');BHO.shot='p_museum';}yield bhW(.1);}
  BHO.handsStill=true;BHO.shot='p_hill';bhDo(K,'pointup');yield* bhTalk('hills',.2);bhDo(K,'idle');}
/* ---------- the map board ---------- */
function* bhPhMap(){const F=BHO.F,K=F.K;bhArea('park');bhSetGy(null);const sn=bhSnap();BHO.handsOn=true;BHO.handsStill=true;
  if(sn||BHO.from||Math.hypot(K.px+1,K.pz-.95)>.3){bhDip();BHO.camSnap=true;bhPlace3(-1,.95,Math.PI,0);}
  [K,F.Mo,F.Da].forEach(f=>bhDo(f,'idle'));if(BHO.shot!=='p_map'){BHO.shot='p_map';}BHO.from=null;
  bhSay(BHO.nVis===0?'map':BHO.nVis>=2?'map3':'map2');bhMap(true);
  let r=yield bhWT(BHEXK.concat(['home']),24);bhMap(false);
  if(!r){yield* bhTalk('auto');r=BHO.nVis>=2?'home':bhNextUnvisited();}
  BHO.choice=r;bhChime();yield* bhTalk('go_'+r,.1);}
/* ---------- goodbye ---------- */
function* bhPhBye(){const F=BHO.F;bhSnap();bhArea('park');bhSetGy(null);bhDip();BHO.camSnap=true;bhPlace3(-1,.6,0,0);BHO.handsOn=false;BHO.shot='bye';yield bhW(.4);bhFinish();yield bhW(30);}
function bhFinish(){if(BHO.fin)return;BHO.fin=true;const id=BHO.id;bhBtns([]);bhMap(false);bhHot();addStar(3);confetti();try{snd.fanfare();}catch(e){}bhSay('end');const F=BHO.F;
  bhDo(F.K,'wave');bhDo(F.Mo,'wave');bhDo(F.Da,'wave');BHO.shot='bye';
  setTimeout(()=>{if(BHO.on&&BHO.id===id&&mode==='bluehills')confetti();},1800);clearTimeout(BHO.homeT);BHO.homeT=setTimeout(()=>{if(BHO.on&&BHO.id===id&&mode==='bluehills')setMode('menu');},8500);}

/* ---------- the river otters ---------- */
function* bhExOtter(){const F=BHO.F,K=F.K,Mo=F.Mo,Da=F.Da,W=BHO.W,ox=BHOX,rim=BHPOOL.rim;bhSnap();bhArea('otter');bhDip();BHO.camSnap=true;bhSetGy(null);bhOtterInit();
  bhPlace3(ox-.4,5.35,Math.PI,rim);BHO.handsOn=true;BHO.handsStill=true;BHO.shot='o_deck';const O=W.otters;
  yield bhW(.6);bhDo(K,'pointw');yield* bhTalk('o_here',.2);bhDo(K,'idle');BHO.handsOn=false;
  yield* bhCountTaps('o_count',[['o0',W.otHot[0],95],['o1',W.otHot[1],95]],'otter');yield* bhTalk('o_two',.1);addStar(1);
  /* the slide */
  BHO.shot='o_slide';let r=yield* bhAsk('o_slide',['slide'],'slide',12,[['slide',W.slideP,110]]);O[0].mode='slide';O[0].st=0;O[0].u=0;
  yield bhWF(()=>O[0].mode==='slide'&&O[0].st>=2,14);bhDo(K,'pointw');yield bhWF(()=>O[0].mode!=='slide',5);bhSay('o_whee');bhDo(K,'yay');yield bhW(2.6);bhDo(K,'idle');
  r=yield* bhAsk('o_again',['slide'],'slide',10,[['slide',W.slideP,110]]);O[1].mode='slide';O[1].st=0;O[1].u=0;yield bhWF(()=>O[1].mode==='slide'&&O[1].st>=3,14);yield bhWF(()=>O[1].mode!=='slide',4);bhDo(K,'clap');yield bhW(1.4);bhDo(K,'idle');addStar(1);
  /* dive */
  BHO.shot='o_deck';r=yield* bhAsk('o_dive',['dive'],'dive',12,[['d0',W.otHot[0],95],['d1',W.otHot[1],95]]);const di=r==='d1'?1:0;O[di].mode='dive';O[di].u=0;bhSplash(false);yield* bhTalk('o_dove',.3);
  /* down to the underwater window */
  yield* bhTalk('o_down');bhArea('otter','under');bhDip();BHO.camSnap=true;bhPlace3(ox-6.45,1.25,Math.PI/2,-2.0);BHO.handsOn=false;O.forEach((o,i)=>{o.mode='under';o.rol=o.rolT=0;o.p.set(ox-2.4+(i?-1:1)*1.8,-1.0,i?.8:-.8);o.pit=0;});BHO.shot='o_win';
  yield bhW(.5);bhDo(K,'look');yield* bhTalk('o_window',.6);yield* bhTalk('o_feet',.6);
  r=yield* bhAsk('o_peek',['peek'],'peek',12,[['peek',W.winP,140]]);O[0].mode='pop';O[0].u=0;yield bhWF(()=>O[0].p.distanceTo(bhV.set(ox-4.7,-.85,0))<.5,6);bhCut('o_whisk');bhDo(K,'yay');yield* bhTalk('o_whisk',.5);addStar(1);
  /* back up to the deck: floating on its back, then feeding time */
  bhArea('otter');bhDip();BHO.camSnap=true;bhPlace3(ox-.4,5.35,Math.PI,rim);BHO.shot='o_deck';O.forEach((o,i)=>{o.mode='loop';o.p.y=-.05;o.pit=0;});O[1].mode='back';O[1].u=0;O[1].rolT=Math.PI;
  bhDo(K,'idle');yield bhW(1.2);yield* bhTalk('o_back',.4);
  const Kp=F.Kp;bhWalk(Kp,[[Kp.px,Kp.pz],[ox+1.9,-5.2],[ox+.9,-5.05]],.9,Math.PI*.98);BHO.shot='o_feed';yield* bhTalk('o_feed',.1);yield* bhTalk('o_keeper',.1);
  for(let i=0;i<3;i++){r=yield* bhAsk(i?null:'o_fish',['fish'],'fish',i?8:12);bhToss(i);yield bhW(1.3);bhSay('n'+(i+1));bhDo(K,i===2?'yay':'clap');yield bhW(2.2);}
  bhDo(K,'idle');yield* bhTalk('o_eat',.2);
  O[0].mode='twirl';O[0].u=0;yield* bhTalk(BHO.sn==='winter'?'o_snow':'o_play',.2);
  BHO.shot='o_deck';r=yield* bhAsk('o_bye',['wave'],'wave',10);bhDo(K,'wave');bhDo(Mo,'wave');bhDo(Da,'wave');yield bhW(2);addStar(1);bhWalk(Kp,[[Kp.px,Kp.pz],[ox+3.6,-5.9]],.8,0);}
/* ---------- the museum animals ---------- */
function* bhExZoo(){const F=BHO.F,K=F.K,Mo=F.Mo,Da=F.Da,W=BHO.W;bhSnap();bhArea('park');bhDip();BHO.camSnap=true;bhSetGy(null);
  W.fox.twT=-9;W.fox.wakeT=-9;bhPlace3(20,1.9,Math.PI,0);BHO.handsOn=false;BHO.shot='z_rules';yield bhW(.5);
  yield* bhTalk('z_rules',.1);let r=yield* bhAsk('z_eyes',['eyes'],'eyes',11);bhDo(K,'look');bhChime();yield* bhTalk('z_good',.2);addStar(1);
  /* the sleeping fox */
  BHO.shot='z_fox';yield* bhTalk('z_fox',.3);r=yield* bhAsk('z_shh',['shh'],'shh',11);K.post=bhShhPost;bhDo(K,'lookdn');yield* bhTalk('z_shh2',.4);K.post=null;
  r=yield* bhAsk('z_foxtap',['fox'],'fox',11,[['fox',W.foxHot,110]]);W.fox.twT=BHO.t;W.fox.wakeT=BHO.t+.3;yield* bhTalk(BHO.sn==='winter'?'z_foxear_w':'z_foxear',.3);yield* bhTalk('z_foxcol',.2);yield* bhTalk('z_foxeat',.2);bhDo(K,'idle');addStar(1);
  /* the owls */
  bhGo3([[25,2.4],[30,1.9]],Math.PI,1.1);BHO.shot='z_walk';yield bhWF(()=>!K.rt,8);BHO.shot='z_owl';bhDo(K,'lookup');yield* bhTalk('z_owl',.2);
  for(let k=0;k<2;k++){r=yield* bhAsk(k?null:'z_big',['big'],'big',11,[['big',W.owlHot[0],110],['small',W.owlHot[1],80]]);if(r==='small'&&!k){bhSay('z_big');continue;}break;}
  W.owls[0].flapT=BHO.t;bhSparkle(W.owlHot[0]);yield* bhTalk('z_bigok',.2);
  r=yield* bhAsk('z_hoot',['who'],'who',11);bhHoot();W.owls.forEach(o=>o.hootT=BHO.t);bhDo(K,'yay');yield* bhTalk('z_who',.2);bhDo(K,'lookup');W.owls[0].turnT=BHO.t;yield* bhTalk('z_turn',.8);yield* bhTalk('z_night',.2);bhDo(K,'idle');addStar(1);
  /* the deer */
  bhGo3([[33,2.8],[35.4,3.4]],0,1.1);BHO.shot='z_walk';yield bhWF(()=>!K.rt,8);BHO.shot='z_deer';yield* bhTalk('z_deer',.2);
  yield* bhCountTaps('z_dcount',W.deer.map((D,i)=>['dr'+i,D.hot,100,()=>{D.flagT=BHO.t;D.earT=BHO.t;}]),'deer');yield* bhTalk('z_three',.1);
  W.deer.forEach(D=>{D.flagT=BHO.t;});yield* bhTalk('z_tail',.2);yield* bhTalk('z_dsize',.2);addStar(1);
  /* inside: the turtle, and day and night */
  yield* bhTalk('z_in');bhArea('inside');bhDip();BHO.camSnap=true;bhPlace3(BHIX-1.1,-1.3,Math.PI,0);BHO.shot='i_tank';W.turtle.hideT=-9;yield bhW(.6);
  yield* bhTalk('z_turt',.3);r=yield* bhAsk('z_turtap',['turtle'],'turtle',11,[['turtle',W.turtHot,110]]);W.turtle.hideT=BHO.t;yield* bhTalk('z_hide',.4);yield* bhTalk('z_turteat',.2);
  r=yield* bhAsk('z_day',['owl','turtle','deer'],null,12);if(r&&r!=='owl'){r=yield* bhAsk('z_dayno',['owl'],'owl',10);}bhChime();bhDo(K,'yay');yield* bhTalk('z_dayok',.2);addStar(1);
  bhDo(K,'wave');yield* bhTalk('z_bye',.2);bhDo(K,'idle');}
/* ---------- the hike up Great Blue Hill ---------- */
function bhTrailWalk(s0,s1,speed){const F=BHO.F;const kp=bhTrailPts(s0,s1,0),mp=bhTrailPts(s0,s1,.6),dp=bhTrailPts(s0,s1,-.6);bhTrailAt(s1,0,bhV);const dn=s1<s0?Math.PI:0;return bhWalk3(kp,dn?dp:mp,dn?mp:dp,Math.atan2(bhV.hx,bhV.hz)+dn,speed||1.05);}
function bhTrailPlace(s0,dn){bhTrailAt(s0,0,bhV);bhPlace3(bhV.x,bhV.z,Math.atan2(bhV.hx,bhV.hz)+(dn?Math.PI:0),0);}
function bhPacks(on){const F=BHO.F;[F.K,F.Mo,F.Da].forEach(f=>f.pack.visible=on);}
function bhKnock(){if(bhQuiet())return;for(let i=0;i<6;i++){tone(1400,.03,'square',.06,i*.09);puff(.06,.05,1800);}}
function* bhExHike(){const F=BHO.F,K=F.K,Mo=F.Mo,Da=F.Da,W=BHO.W,T=W.trail;bhSnap();bhArea('hill');bhDip();BHO.camSnap=true;bhSetGy(bhGyHill);bhPacks(true);
  W.chip.g.visible=true;W.chip.runT=-9;W.chip.g.position.copy(W.chipRock);W.chip.g.position.y+=.47;W.windB=0;W.mush.visible=BHO.sn!=='winter';
  bhTrailPlace(1.5);BHO.handsOn=false;BHO.shot='h_pack';yield bhW(.5);
  /* pack the backpack: what do we bring on a hike? */
  yield* bhTalk('k_pack',.2);const items=['k_water','k_snack',BHO.sn==='winter'?'k_mitt':'k_hat','k_aid','k_map'];bhSay('k_what');let left=items.slice();
  while(left.length){bhBtns(left,left[0]);let r=yield bhWT(left,BHO.idleN>0?6:12);bhBtns([]);if(!r){if(!BHO.idleN)yield* bhTalk('help');BHO.idleN++;r=left[0];}else BHO.idleN=0;
    left=left.filter(x=>x!==r);bhPop();K.g.updateMatrixWorld(true);K.torso.getWorldPosition(bhV);bhSparkle(bhV);yield* bhTalk(r,.1);}
  bhChime();bhDo(K,'yay');yield* bhTalk('k_packed',.2);bhDo(K,'idle');addStar(1);
  /* which marker is ours? */
  BHO.shot='h_follow';yield* bhTalk('h_start',.1);
  for(let k=0;k<2;k++){let r=yield* bhAsk(k?null:'k_which',['mk_blue','mk_red','mk_yel'],k?'mk_red':null,12);if(r&&r!=='mk_red'&&!k){bhSay('k_notred');continue;}break;}
  bhChime();yield* bhTalk('k_red',.2);
  let r=yield* bhAsk('h_hands',['hands'],'hands',11);BHO.handsOn=true;bhChime();
  bhSay('h_go');bhTrailWalk(1.5,16);yield bhW(2.6);bhSay(BHO.sn==='winter'?'h_woods_w':BHO.sn==='fall'?'h_woods_f':'h_woods');bhCrunch();yield bhWF(()=>!K.rt,16);
  /* count the red dots */
  const d0=W.dotS[0];bhDip();BHO.camSnap=true;bhTrailPlace(d0-9);bhTrailWalk(d0-9,d0-3.5);BHO.shot='h_follow';yield bhWF(()=>!K.rt,8);BHO.shot='h_dots';
  yield* bhCountTaps('h_dots',W.dots.map((m,i)=>['dot'+i,m.position,90]),'dot');yield* bhTalk('h_three',.1);addStar(1);
  /* the chipmunk */
  BHO.shot='h_follow';bhTrailWalk(d0-3.5,W.chipS-2.5);yield bhWF(()=>!K.rt,22);BHO.shot='h_chip';const cp=W.chip.g.position;
  r=yield* bhAsk('h_chip',['chip'],'chip',11,[['chip',cp,110]]);W.chip.runT=BHO.t;bhChip();yield* bhTalk('h_chip2',.2);
  /* tree roots: big careful steps */
  bhDip();BHO.camSnap=true;bhTrailPlace(W.rootS-2.2);BHO.shot='h_steps';yield bhW(.3);
  for(let i=0;i<2;i++){r=yield* bhAsk(i?null:'k_roots',['step'],'step',i?8:11);bhTrailWalk(W.rootS-2.2+i*1.6,W.rootS-.6+i*1.6,.8);bhSay('h_step');yield bhWF(()=>!K.rt,4);}yield* bhTalk('k_roots2',.1);
  /* listen: a woodpecker; look: mushrooms, or tracks in the snow */
  r=yield* bhAsk('k_listen',['ear'],'ear',11);bhKnock();bhDo(K,'lookup');yield bhW(.6);bhKnock();yield* bhTalk('k_wood',.3);bhDo(K,'idle');
  BHO.shot='h_follow';bhTrailWalk(W.rootS+1,W.mushS-1.5);yield bhWF(()=>!K.rt,12);BHO.shot='h_look';bhDo(K,'lookdn');yield* bhTalk(BHO.sn==='winter'?'k_tracks':'k_mush',.3);bhDo(K,'idle');
  /* the chickadee */
  BHO.shot='h_follow';bhTrailWalk(W.mushS-1.5,W.birdS-2);yield bhWF(()=>!K.rt,20);BHO.shot='h_bird';W.bird.hopT=BHO.t;bhTweet();bhDo(K,'lookup');yield* bhTalk('h_bird',.3);bhDo(K,'idle');
  /* stick together: wait for Dad */
  {const s0=W.birdS+6;bhDip();BHO.camSnap=true;bhTrailAt(s0,.6,bhV);const yw=Math.atan2(bhV.hx,bhV.hz);bhPlace(Mo,bhV.x,bhV.z,yw);bhTrailAt(s0,0,bhV);bhPlace(K,bhV.x,bhV.z,yw+Math.PI);bhTrailAt(s0-7,-.4,bhV);bhPlace(Da,bhV.x,bhV.z,yw);BHO.handsOn=false;BHO.shot='h_wait';yield bhW(.4);
    r=yield* bhAsk('k_wait',['hand'],'hand',11);bhDo(K,'wave');bhWalk(Da,bhTrailPts(s0-7,s0,-.6),1.2,yw);yield bhWF(()=>!Da.rt,9);K.yawT=K.face=yw;bhDo(K,'idle');BHO.handsOn=true;yield* bhTalk('k_waited',.2);addStar(1);}
  /* the granite steps: walking feet, and Dad helps */
  bhDip();BHO.camSnap=true;bhTrailPlace(W.stepS);BHO.shot='h_steps';yield bhW(.4);
  r=yield* bhAsk('k_walk',['walk'],'walk',11);bhDo(K,'march');yield* bhTalk('k_walk2',.1);bhDo(K,'idle');
  for(let i=0;i<3;i++){r=yield* bhAsk(i?null:'h_rocks',['step'],'step',i?8:12);bhTrailWalk(W.stepS+i*.9,W.stepS+2+i*.9+.45,.9);bhSay('h_step');yield bhWF(()=>!K.rt,4);}
  bhDo(K,'yay');yield* bhTalk('h_up',.2);bhDo(K,'idle');addStar(1);
  /* tired? rest on a rock: water, a snack, and the wrapper goes home in the backpack */
  bhDip();BHO.camSnap=true;bhTrailPlace(W.restS);BHO.shot='h_rest';yield bhW(.4);yield* bhTalk('k_tired',.2);Mo.yawT=Mo.face=bhFaceTo(Mo,K.px,K.pz);W.bottle.visible=true;Mo.post=bhBottlePost;
  r=yield* bhAsk('h_water',['water'],'water',11);Mo.post=null;K.post=bhDrinkPost;bhGulp();yield* bhTalk('h_glug',.3);K.post=null;W.bottle.visible=false;Mo.yawT=Mo.face=K.yaw;
  r=yield* bhAsk('k_snack2',['snack'],'snack',11);bhCrunch();yield* bhTalk('k_munch',.2);
  r=yield* bhAsk('k_trash',['pack'],'pack',11);bhPop();K.torso.getWorldPosition(bhV);bhSparkle(bhV);yield* bhTalk('k_trash2',.2);addStar(1);
  /* the map: where are we? */
  r=yield* bhAsk('k_mapl',['map'],'map',11);bhDo(K,'lookdn');yield* bhTalk('k_mapl2',.2);bhDo(K,'idle');
  /* the top */
  bhDip();BHO.camSnap=true;bhTrailPlace(T.L-12);bhTrailWalk(T.L-12,T.L);BHO.shot='h_follow';yield bhWF(()=>!K.rt,16);
  const St=W.stair;bhGo3([[St.x0-.6,St.z]],Math.PI/2,1.0);yield bhWF(()=>!K.rt,6);bhDo(K,'yay');addStar(1);BHO.shot='h_tower';yield* bhTalk('h_top',.2);bhDo(K,'idle');
  /* up the tower stairs, counting */
  yield* bhTalk('h_tower',.1);const sx=[St.x0+1.4,St.x0+3,St.x0+4.6,St.x0+6.2,St.x1+.9];BHO.shot='h_climb';
  for(let i=0;i<5;i++){r=yield* bhAsk(null,['climb'],'climb',i?7:11);bhGo3([[sx[i],St.z]],Math.PI/2,1.2);bhSay('n'+(i+1));yield bhWF(()=>!K.rt,4);}
  bhGo3([[BHTC.x+.3,BHTC.z-1.2]],Math.PI,1.0);yield bhWF(()=>!K.rt,4);yield* bhTalk('h_tdone',.1);
  /* far, near, up */
  BHO.shot='h_view';yield bhW(.6);r=yield* bhAsk('h_far',['boston'],'boston',12,[['boston',W.bostonP,150]]);bhDo(K,'point');yield* bhTalk('h_boston',.4);
  BHO.shot='h_near';r=yield* bhAsk('h_near',['trees'],'trees',11,[['trees',W.nearP,150]]);bhDo(K,'pointdn');yield* bhTalk('h_trees',.3);
  BHO.shot='h_sky';r=yield* bhAsk('h_sky',['hawk'],'hawk',11,[['hawk',W.hawk.g.position,130]]);bhSkree();bhDo(K,'pointup');yield* bhTalk('h_hawk',.3);bhDo(K,'idle');addStar(1);
  /* the weather station */
  bhDip();BHO.camSnap=true;bhPlace3(BHYARD.x-.3,BHYARD.z+2.4,Math.PI,0);BHO.shot='h_yard';yield bhW(.4);yield* bhTalk('h_wx',.2);
  r=yield* bhAsk('h_wind',['wind'],'wind',11,[['wind',W.cupsP,120]]);W.windB=1.4;bhWhoosh();yield* bhTalk('h_windy',.3);
  r=yield* bhAsk('h_temp',['temp'],'temp',11,[['temp',W.thermoP,110]]);yield* bhTalk(BHO.sn==='winter'?'h_cold':BHO.sn==='summer'?'h_warm':'h_cool',.3);addStar(1);
  /* back down: little steps */
  yield* bhTalk('h_down',.2);bhDip();BHO.camSnap=true;bhTrailPlace(T.L-3,true);BHO.handsOn=true;BHO.shot='h_follow';yield bhW(.4);
  for(let i=0;i<2;i++){r=yield* bhAsk(i?null:'k_down',['step'],'step',i?8:11);bhTrailWalk(T.L-3-i*3.5,T.L-6.5-i*3.5,.6);bhSay('k_down2');yield bhWF(()=>!K.rt,8);}
  bhDo(K,'yay');bhChime();yield* bhTalk('k_hiker',.3);addStar(2);bhDo(K,'idle');}
/* ---------- Houghton's Pond ---------- */
function* bhExPond(){const F=BHO.F,K=F.K,Mo=F.Mo,Da=F.Da,W=BHO.W;bhSnap();bhArea('pond');bhDip();BHO.camSnap=true;bhSetGy(null);W.skip.on=false;W.stone.visible=false;
  bhPlace3(BHPX,-3.3,Math.PI,0);BHO.handsOn=true;BHO.handsStill=true;BHO.shot='p_shore';yield bhW(.6);yield* bhTalk('p_here',.3);BHO.handsOn=false;
  yield* bhCountTaps('p_ducks',W.ducks.map((D,i)=>['dk'+i,D.hot,90,()=>{D.qT=BHO.t;bhQuack();}]),'duck');yield* bhTalk('p_four',.1);yield* bhTalk('p_col',.2);addStar(1);
  for(let i=0;i<2;i++){let r=yield* bhAsk(i?'p_again':'p_skip',['stone'],'stone',11);bhDo(K,'toss');K.mb=BHO.t;yield bhW(.45);W.skip.on=true;W.skip.t0=BHO.t;W.skip.n=0;W.skip.x=K.px+.2;yield bhW(2.3);bhDo(K,'yay');if(!i)yield* bhTalk('p_skip2',.2);else yield bhW(.6);bhDo(K,'idle');}
  addStar(1);yield* bhTalk('p_float',.2);let r=yield* bhAsk('p_bye',['wave'],'wave',10);bhDo(K,'wave');bhDo(Mo,'wave');bhDo(Da,'wave');W.ducks.forEach(D=>D.qT=BHO.t);bhQuack();yield bhW(2);}

/* =====================================================================
   THE CAMERA: each shot is a target; the camera glides there (big cuts go through black)
   ===================================================================== */
function bhShot(P,L){const tl=innerWidth<innerHeight,tp=(a,b)=>tl?b:a,F=BHO.F,K=F.K,Mo=F.Mo,W=BHO.W,kx=K.px,kz=K.pz,ky=K.gy,ox=BHOX;let pb=true;
  switch(BHO.shot){
  case 'p_arrive':P.set(-6.4,tp(1.7,2.1),10.2);L.set(-12.6,1.0,4.2);break;
  case 'p_walk':P.set(kx+tp(3.4,4.4),tp(1.8,2.3),kz+tp(5.2,7));L.set(kx-.4,1.0,kz-.8);break;
  case 'p_museum':P.set(kx+3.2,tp(1.8,2.2),kz+5.5);L.set(9,3.0,-8);break;
  case 'p_hill':P.set(1.6,tp(1.6,2.0),5.6);L.set(-38,38,-270);pb=false;break;
  case 'p_map':P.set(-1,tp(1.75,2.2),tp(4.4,5.2));L.set(-1,1.35,-1.6);break;
  case 'bye':P.set(-1,tp(1.5,1.8),tp(4.6,5.8));L.set(-1,.95,.6);break;
  case 'o_deck':P.set(ox+1.2,tp(3.5,4.2),tp(8.2,9.8));L.set(ox+.2,-.5,-.7);break;
  case 'o_slide':P.set(ox+1.2,tp(3.4,3.9),tp(5.4,6.8));L.set(ox+3.3,.4,-2.9);break;
  case 'o_feed':P.set(ox-1.2,tp(3.8,4.4),tp(8.8,10.4));L.set(ox+.4,-.2,-2.4);break;
  case 'o_win':P.set(ox-8.2,tp(-.6,-.5),tp(-1.7,-1.9));L.set(ox-3.6,-1.15,.6);pb=false;break;
  case 'o_whisk':P.set(ox-6.5,-.85,0);L.set(ox-4.6,-.88,0);pb=false;break;
  case 'z_rules':P.set(22.2,tp(1.6,2.0),tp(5.4,6.8));L.set(20,.9,0);break;
  case 'z_walk':P.set(kx+tp(1.5,1),tp(1.9,2.3),kz+tp(5.4,7));L.set(kx,1.0,kz-1.2);break;
  case 'z_fox':P.set(20.5,tp(1.05,1.2),tp(1.1,1.6));L.set(20.05,.62,-3.3);pb=false;break;
  case 'z_owl':P.set(31.5,tp(1.7,1.8),tp(1.4,1.9));L.set(30.2,2.3,-3.6);pb=false;break;
  case 'z_deer':P.set(39.4,tp(2.0,2.4),tp(1.6,.6));L.set(36.8,.8,8.6);break;
  case 'i_tank':P.set(BHIX+1.5,tp(1.55,1.7),tp(.5,1.4));L.set(BHIX,1.15,-3.0);break;
  case 'h_follow':case 'h_steps':case 'h_rest':{bhV3.set(Math.sin(K.yaw),0,Math.cos(K.yaw));const back=BHO.shot==='h_follow'?tp(4.6,6):tp(3.4,4.6),side=BHO.shot==='h_rest'?-2.2:1.2;
    P.set(kx-bhV3.x*back+bhV3.z*side,0,kz-bhV3.z*back-bhV3.x*side);P.y=Math.max(bhH(P.x,P.z),ky)+tp(2.2,2.8);L.set(kx+bhV3.x*3,ky+.8,kz+bhV3.z*3);break;}
  case 'h_dots':{const m=W.dots[1].position;bhV3.set(Math.sin(K.yaw),0,Math.cos(K.yaw));P.set(kx-bhV3.x*3.2+bhV3.z*.6,0,kz-bhV3.z*3.2-bhV3.x*.6);P.y=Math.max(bhH(P.x,P.z),ky)+tp(1.9,2.4);L.set(m.x,m.y-.3,m.z);break;}
  case 'h_chip':{const c=W.chipRock;P.set(kx*.5+c.x*.5,0,kz*.5+c.z*.5);bhV3.set(Math.sin(K.yaw),0,Math.cos(K.yaw));P.x-=bhV3.x*1.8;P.z-=bhV3.z*1.8;P.y=Math.max(bhH(P.x,P.z),ky)+1.3;L.set(c.x,c.y+.45,c.z);break;}
  case 'h_bird':{const b=W.bird.g.position;bhV3.set(Math.sin(K.yaw),0,Math.cos(K.yaw));P.set(kx-bhV3.x*2.4,0,kz-bhV3.z*2.4);P.y=Math.max(bhH(P.x,P.z),ky)+1.5;L.set(b.x,b.y,b.z);break;}
  case 'h_pack':{bhV3.set(Math.sin(K.yaw),0,Math.cos(K.yaw));P.set(kx+bhV3.x*2.6-bhV3.z*1.2,0,kz+bhV3.z*2.6+bhV3.x*1.2);P.y=Math.max(bhH(P.x,P.z),ky)+tp(1.5,1.9);L.set(kx,ky+.65,kz);break;}
  case 'h_look':{bhV3.set(Math.sin(K.yaw),0,Math.cos(K.yaw));P.set(kx+bhV3.x*3.6+bhV3.z*1.2,0,kz+bhV3.z*3.6-bhV3.x*1.2);P.y=Math.max(bhH(P.x,P.z),ky)+1.6;L.set(kx+bhV3.x*1.6,ky+.05,kz+bhV3.z*1.6);break;}
  case 'h_wait':{bhV3.set(Math.sin(Mo.yaw),0,Math.cos(Mo.yaw));P.set(kx+bhV3.x*3.2-bhV3.z*2,0,kz+bhV3.z*3.2+bhV3.x*2);P.y=Math.max(bhH(P.x,P.z),ky)+tp(2.2,2.8);L.set(kx-bhV3.x*3,ky+.6,kz-bhV3.z*3);break;}
  case 'h_tower':P.set(BHTC.x-16,W.towerH+tp(3.5,4.5),BHTC.z+10);L.set(BHTC.x-4,W.towerH+3.5,BHTC.z);pb=false;break;
  case 'h_climb':P.set(BHTC.x-12.5,W.towerH+tp(4.5,5.5),BHTC.z+6.5);L.set(kx,ky+.9,kz);break;
  case 'h_view':P.set(BHTC.x+.2,W.towerH+6+tp(1.9,2.3),BHTC.z+tp(2.0,2.2));L.set(BHTC.x+30,W.towerH+8,BHTC.z-300);pb=false;break;
  case 'h_near':P.set(BHTC.x+.4,W.towerH+8.9,BHTC.z-1.4);L.copy(W.nearP);pb=false;break;
  case 'h_sky':P.set(BHTC.x,W.towerH+7.2,BHTC.z+1.6);L.copy(W.hawk.g.position);pb=false;break;
  case 'h_yard':P.set(BHYARD.x-.6,W.yardH+tp(1.8,2.2),BHYARD.z+tp(6,7.2));L.set(BHYARD.x-.6,W.yardH+1.6,BHYARD.z);break;
  case 'p_shore':P.set(BHPX+1.3,tp(1.8,2.2),tp(-.4,.8));L.set(BHPX,-.25,-10.5);break;
  default:P.set(kx,ky+2,kz+5);L.set(kx,ky+1,kz);}
  if(pb&&tl)P.sub(L).multiplyScalar(1.12).add(L);bhClampCam(P);}
/* keep the camera inside the room it is filming, and above the ground on the hill */
function bhClampCam(P){const a=BHO.area,s=BHO.sub;
  if(s==='under'){P.x=clamp(P.x,BHOX-8.4,BHOX-5.7);P.y=clamp(P.y,-1.85,.1);P.z=clamp(P.z,-2.2,2.2);}
  else if(a==='inside'){P.x=clamp(P.x,BHIX-4.7,BHIX+4.7);P.y=clamp(P.y,.3,3.3);P.z=clamp(P.z,-2.4,3.7);}
  else if(a==='hill'){P.y=Math.max(P.y,bhH(P.x,P.z)+1.0);}
  else if(a==='otter'){P.y=Math.max(P.y,BHPOOL.rim+.9);}}
function bhSpring(p,v,t,dt,w){const e=Math.exp(-w*dt);bhV3.copy(p).sub(t);bhV2.copy(v).addScaledVector(bhV3,w).multiplyScalar(dt);v.addScaledVector(bhV2,-w).multiplyScalar(e);p.copy(t).addScaledVector(bhV3.add(bhV2),e);}
function bhCam(dt){bhShot(bhTP,bhTL);if(bhCP.distanceTo(bhTP)>30)BHO.camSnap=true;if(BHO.camSnap){BHO.camSnap=false;bhCP.copy(bhTP);bhCL.copy(bhTL);bhCPv.set(0,0,0);bhCLv.set(0,0,0);}else if(dt>0){bhSpring(bhCP,bhCPv,bhTP,dt,1.6);bhSpring(bhCL,bhCLv,bhTL,dt,1.9);}
  cam.position.copy(bhCP);cam.up.set(0,1,0);cam.lookAt(bhCL);}

/* =====================================================================
   BUILD, EVERY FRAME, ENTER / LEAVE
   ===================================================================== */
function bhBuild(){if(BHO.built)return;BHO.built=true;dcGeo();BHO.sn=bhSn();const S=new THREE.Scene();S.background=new THREE.Color(0xcfe0ee);S.fog=new THREE.Fog(0xd6e2ec,90,650);try{if(typeof ENV!=='undefined')S.environment=ENV;}catch(e){}
  const W=BHO.W={scene:S,areas:{},seasonal:[],forests:[],otHot:[new THREE.Vector3(),new THREE.Vector3()],turtHot:new THREE.Vector3()};
  W.hemi=new THREE.HemisphereLight(0xe8f1ff,0x7a7462,.95);S.add(W.hemi);W.sun=new THREE.DirectionalLight(0xfff1dc,1.6);S.add(W.sun);S.add(W.sun.target);
  bhBuildSky(W);bhBuildPark(W);bhBuildParkAnimals(W);bhBuildOtter(W);bhBuildInside(W);bhBuildHill(W);bhBuildPond(W);bhBuildCast(W);bhBuildFx(W);
  W.slideP=new THREE.Vector3().addVectors(BHSLT,BHSLB).multiplyScalar(.5);W.winP=new THREE.Vector3(BHWIN.x,-1.0,0);W.bird.y0=W.bird.g.position.y;
  W.nearP=new THREE.Vector3(BHTC.x+4,W.towerH-4,BHTC.z-26);W.ducks.forEach(D=>D.hot=new THREE.Vector3());
  for(const k in W.areas)W.areas[k].visible=false;bhApplySeason(BHO.sn);W.applied=BHO.sn;}
function bhUpd(dt){if(!BHO.on||!BHO.built)return;if(BHO.freeze)dt=0;BHO.t+=dt;BHO.dt=dt;if(!BHO.freeze)bhRun();const W=BHO.W;
  switch(BHO.area){case 'park':bhParkArea(dt);break;case 'otter':bhOtterArea(dt);break;case 'inside':bhInsideArea(dt);break;case 'hill':bhHillArea(dt);break;case 'pond':bhPondArea(dt);break;}
  bhPoseAll(dt);bhSpkUpd();bhCam(dt);W.sky.position.copy(cam.position);}
function bhScene(){if(!BHO.built)bhBuild();return BHO.W.scene;}
function bhEnter(){if(typeof dcFig!=='function')return;bhBuild();bhHud();BHO.on=true;BHO.id++;BHO.t=0;BHO.fin=false;BHO.sayEnd=0;BHO.btnK='?';BHO.mapK='?';BHO.area='';BHO.sub='';BHO.snapNext=false;BHO.camSnap=true;BHO.tapK=null;BHO.freeze=false;
  BHO.visited={};BHO.nVis=0;BHO.idleN=0;BHO.from=null;BHO.choice=null;BHO.ex=null;BHO.spkT=-9;BHO.handsOn=false;clearTimeout(BHO.homeT);
  const S=bhSn();if(S!==BHO.W.applied){BHO.sn=S;bhApplySeason(S);BHO.W.applied=S;}
  const F=BHO.F;F.all.forEach(f=>{f.post=null;f.rt=null;f.patrol=null;f.mv='';bhDo(f,'idle');f.snap=true;f.gy=0;f.fy=0;f.gyFn=null;});
  $('bhHud').classList.remove('hide');bhCapOff();bhBtns([]);bhMap(false);const cb=$('camb');BHO.camb=cb.classList.contains('hide');cb.classList.add('hide');
  try{if(AC&&eng)engine(0,200,0,40);}catch(e){}/* the car's motor hum stops when we park */
  BHO.far0=cam.far;BHO.near0=cam.near;cam.up.set(0,1,0);
  bhSeg('arrive');bhUpd(0);
  if(!BHO.compiled){BHO.compiled=true;const W=BHO.W,hid=[];W.scene.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true;}});try{renderer.compile(W.scene,cam);}catch(e){}
    /* send every texture to the GPU now (behind the fade), so a new place does not hitch on its first frame */
    if(renderer.initTexture){const seen=new Set();W.scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(m=>['map','emissiveMap'].forEach(k=>{const t=m[k];if(t&&t.isTexture&&!seen.has(t)){seen.add(t);try{renderer.initTexture(t);}catch(e){}}}));});}
    hid.forEach(o=>o.visible=false);}}
function bhLeave(){BHO.on=false;BHO.id++;BHO.gen=null;BHO.w=null;clearTimeout(BHO.homeT);bhCapOff();bhBtns([]);bhMap(false);bhHot();const h=$('bhHud');if(h)h.classList.add('hide');const cb=$('camb');if(cb&&!BHO.camb)cb.classList.remove('hide');
  cam.far=BHO.far0||14000;cam.near=BHO.near0||1;cam.updateProjectionMatrix();}
window.bhDbg={BHO,BHSAY,bhSkip,bhTapKey,bhSeg,bhArea,
  /* test helpers: where a 3D point is on screen */
  xy(p){bhV.copy(p).project(cam);return [(bhV.x+1)/2*innerWidth,(1-bhV.y)/2*innerHeight,bhV.z];}};







