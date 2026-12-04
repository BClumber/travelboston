'use strict';
/* =====================================================================
   FRANKLIN PARK ZOO (mode 'zoo'): a HIDDEN outing.
   Found on the Car Ride (tunnel.js): after the Blue Hills a brown attraction sign "Franklin Park Zoo" sparkles by
   the highway; tap it for a golden ticket, tap the ticket and we drive to the zoo (TSEC entry 'zoo').
   The family parks the black minivan in the zoo lot, walks to the entrance, gets a hand stamp, learns the zoo
   manners, then the child picks from a PICTURE MAP laid out like the zoo's own map: inside the big domed
   Tropical Forest the western lowland gorillas, the pygmy hippo, the giant anteater and the snakes (green anaconda,
   ball python, emerald tree boa); outside Giraffe Savannah (high deck at giraffe height), Serengeti Crossing
   (zebras and ostriches), the lions, the kangaroos on the Outback Trail and Franklin Farm (pet the goats gently,
   wash hands). After three the map also offers "go home". Never a fail state: with no taps the grown-up helps,
   and the map picks for the child. Exhibit names and animals follow zoonewengland.org; the buildings, keepers,
   visitors and every animal are invented and built from simple shapes (no logos, photos or real animal names).
   People are the jointed figures from dance.js (dcFig, dcApply, DCPOSE), walked like aquarium.js.
   ANIMALS: each kind is a little rig of parts (body, neck, head, jaw, legs, tail ...) driven by plain Object3D
   nodes; every part type is ONE InstancedMesh for the whole herd (a few draw calls per kind, no skinning).
   GRAPHICS: phones may have 16-bit depth, so no two parallel surfaces closer than ~10 cm (markings are painted into
   textures or vertex colours), a tight near/far per place, transparent water, glass, mist and sparkles never write
   depth and have a fixed draw order, animated/instanced things are never frustum-culled, nothing allocates per frame.
   ===================================================================== */
const ZO={on:false,built:false,id:0,t:0,dt:0,gen:null,w:null,wv:undefined,tapK:null,sayEnd:0,btnK:'?',mapK:'?',seg:'',ex:null,choice:null,from:null,visited:{},nVis:0,
  snapNext:false,camSnap:true,shot:'a_lot',fin:false,homeT:0,camb:false,compiled:false,far0:14000,near0:1,area:'',spkT:-9,spkP:new THREE.Vector3(),hot:[],idleN:0,lastTap:0,
  handsOn:false,handsStill:false,hold:false,trop:0};
/* every spoken line, word for word: [picture, caption, spoken] (the voice builder reads this table) */
const ZON=n=>'<i class="num">'+n+'</i>';
const ZOANT='<svg viewBox="0 0 48 32" width="1.4em" height="1em"><path d="M30 13c-5-8-15-6-19-2-3 3-4 9-2 12h22c4 0 5-4 3-6z" fill="#8a8478"/><path d="M28 12C35 13 41 16 47 20l-1 1c-6-2-12-3-17-2z" fill="#6f6a60"/><path d="M12 12c-6-6-11-4-11 2 0 5 4 8 9 8" fill="#4a463e"/><path d="M14 11l9 9h-5l-7-7z" fill="#1d1d1d"/><path d="M15 11l8 8" stroke="#f1eee6" stroke-width="1.6"/><rect x="13" y="22" width="3" height="7" rx="1" fill="#5a564c"/><rect x="25" y="22" width="3" height="7" rx="1" fill="#5a564c"/><circle cx="33" cy="15" r="1.1" fill="#111"/></svg>';
const ZOSAY={
  /* the parking lot, the entrance, the hand stamp, the zoo manners */
  lot:['🚐','The zoo!','We drove to the zoo! Franklin Park Zoo, in Boston.'],
  park:['🌳','A big old park','The zoo is inside Franklin Park. Look at all the big, old trees!'],
  hands:['🤝','Hold hands','In the parking lot, we hold hands with Mom and Dad. Tap hold hands!'],
  handsY:['🤝','Holding hands!','Good! Holding hands with Mom and Dad. Now we walk to the gate.'],
  gate:['🦒','The zoo gate','Here is the zoo gate. Hello, zoo!'],
  stamp:['✋','A hand stamp!','First, we get a stamp on our hand. Hold out your hand! Tap the stamp!'],
  stamped:['🦒','A giraffe stamp!','Stamp! A little giraffe on your hand. Now we can go in!'],
  hello:['👋','Hello!','Hello! Welcome to the zoo. I am a zookeeper. I take care of the animals.'],
  rules:['☝️','Zoo manners','Before we see the animals, let us learn the zoo manners.'],
  fence:['🚧','Behind the fence','We always stay behind the fence. The animals have their home, and we have ours. Tap stay back!'],
  quiet:['🤫','Quiet voices','Quiet voices, so we do not scare the animals, and let the sleepy ones sleep. Tap quiet voice!'],
  nofeed:['🚫','Do not feed the animals','We do not feed the animals. The zookeepers give them the right food. Tap no feeding!'],
  hold:['🤝','Hold hands','And we hold hands with Mom and Dad. Tap hold hands!'],
  good:['⭐','Great listening!','Great listening! Now you are ready to see the animals.'],
  /* the map */
  map:['🗺️','Where shall we go?','Here is the zoo map. Where shall we go first? Tap a picture!'],
  map2:['🗺️','Where next?','Where shall we go next? Tap a picture!'],
  map3:['🗺️','More, or go home?','Shall we see more animals, or go home? Tap a picture!'],
  auto:['🙂','Let us go this way!','I know! Let us go this way.'],
  help:['🤝','I will help','Let me help you.'],
  go_gor:['🦍','The gorillas!','The gorillas! They live in the Tropical Forest.'],
  go_hip:['🦛','The pygmy hippo!','The pygmy hippo! It lives in the Tropical Forest.'],
  go_ant:[ZOANT,'The anteater!','The giant anteater! It lives in the Tropical Forest too.'],
  go_snk:['🐍','The snakes!','The snakes! They live in the Tropical Forest, behind the glass.'],
  go_gir:['🦒','The giraffes!','The giraffes! To Giraffe Savannah.'],
  go_zeb:['🦓','Zebras and ostriches!','Zebras and ostriches! To Serengeti Crossing.'],
  go_lion:['🦁','The lions!','The lions! This way.'],
  go_roo:['🦘','The kangaroos!','The kangaroos! On the Outback Trail.'],
  go_farm:['🐐','The farm!','Franklin Farm! Let us see the goats.'],
  go_home:['🏠','Time to go home','OK. Time to go home.'],
  /* the Tropical Forest (the first time in) */
  tf_in:['🌿','The Tropical Forest!','Wow! The Tropical Forest. It is a big round building, warm and wet, like a rain forest.'],
  tf_mist:['💧','A waterfall!','Listen. Splash, splash! A waterfall, and misty air. And birds flying over our heads!'],
  /* gorillas */
  g_in:['🦍','Gorillas!','Western lowland gorillas! A gorilla family is called a troop.'],
  g_sb:['🦍','Tap the silverback!','See the biggest one? Tap the big gorilla!'],
  g_sb2:['🦍','The silverback','He is the silverback, the gorilla dad. See the silver hair on his back?'],
  g_count:['👆','Count the gorillas','How many gorillas? Let us count! Tap to count.'],
  g_four:['🦍','Four gorillas!','Four gorillas! A gorilla family.'],
  g_baby:['👶','A piggyback ride!','Look! The baby rides on mom’s back. A piggyback ride!'],
  g_walk:['✊','Knuckle walking','Gorillas walk on their hands and feet. They walk on their knuckles! Tap walk!'],
  g_walked:['✊','Knuckle, knuckle!','Knuckle, knuckle, knuckle! He walks on his knuckles.'],
  g_beat:['🥁','Thump, thump!','The silverback stands up tall. Tap thump!'],
  g_beat2:['💪','Big and strong','Thump, thump, thump! He beats his chest to say, I am big and strong. We stay calm, and just watch.'],
  g_eat:['🥬','What do gorillas eat?','Lunch time! What do gorillas eat?'],
  g_eatY:['🥬','Leaves and fruit!','Yes! Gorillas eat leaves, and fruit, and veggies. Munch, munch!'],
  g_eatN:['🥬','Silly!','Silly! No burgers for gorillas. Gorillas eat leaves, and fruit, and veggies. Munch, munch!'],
  g_bye:['👋','Bye bye, gorillas!','Bye bye, gorillas!'],
  /* pygmy hippo */
  h_in:['🦛','A pygmy hippo!','A pygmy hippo! Pygmy means small. This hippo is a small hippo.'],
  h_size:['📏','Big or small?','The sign shows two hippos. Which one is the pygmy hippo? Tap big, or small.'],
  h_sizeY:['🦛','Small!','Yes! The pygmy hippo is small. The big river hippo is as heavy as a car!'],
  h_sizeN:['🦛','The small one!','That is the big river hippo. It is as heavy as a car! The pygmy hippo is the small one.'],
  h_wade:['💦','Into the water!','Pygmy hippos love the water. Tap splash!'],
  h_waded:['💦','Splash!','Splash! In it goes. Wade, wade, wade.'],
  h_open:['😮','Open wide!','The hippo can open its mouth so wide! Tap open wide!'],
  h_opened:['😮','Ahhh!','Ahhh! A great big mouth! Can you open wide too?'],
  h_dive:['⬇️','Dive!','Hippos can hold their breath, and dive down under the water. Tap dive!'],
  h_bub:['🫧','Bubbles!','Down it goes. Look at the bubbles! Blub, blub, blub.'],
  h_up:['⬆️','Pop up!','Now tap up, and the hippo comes back up!'],
  h_peek:['🦛','Peekaboo!','Peekaboo! Hello, hippo! Its ears wiggle, wiggle.'],
  h_food:['🥬','Leaves and fruit','Pygmy hippos eat leaves, and grass, and fruit.'],
  h_bye:['👋','Bye bye, hippo!','Bye bye, pygmy hippo!'],
  /* giant anteater */
  a_in:[ZOANT,'A giant anteater!','A giant anteater! Look at its long, long nose.'],
  a_nose:['👃','Tap its nose!','Tap the anteater’s long nose!'],
  a_nose2:['👃','Sniff, sniff!','Sniff, sniff! It smells the ants with its long nose.'],
  a_lick:['👅','Tap lick!','Its tongue is long, and sticky! Tap lick, and count!'],
  a_ants:['🐜','Yum, ants!','Lick, lick, lick! The ants stick to its sticky tongue. Yum!'],
  a_tail:['🧹','A bushy tail','And look at its big bushy tail. Like a big broom!'],
  a_walk:['✊','Tap walk!','The anteater walks on its knuckles, to keep its big claws safe. Tap walk!'],
  a_walked:['✊','Knuckle walking!','Step, step, step. It walks on its knuckles, just like the gorilla!'],
  a_eat:['🐜','What does it eat?','What does the anteater eat?'],
  a_eatY:['🐜','Ants!','Yes! Ants, and termites. Lots and lots of them!'],
  a_eatN:['🐜','Ants!','No cake for anteaters! It eats ants, and termites. Lots and lots of them!'],
  a_bye:['👋','Bye bye, anteater!','Bye bye, anteater!'],
  /* snakes */
  s_in:['🐍','The snakes!','Mom points. Look! The snakes live here, behind the glass. Snakes are reptiles.'],
  s_quiet:['🤫','Snakes are quiet','Snakes are quiet, and we are quiet too. We look with our eyes. Tap quiet!'],
  s_quietY:['👀','Looking with our eyes','Shh. We look with our eyes, and no tapping on the glass.'],
  s_tongue:['👅','Flick, flick!','Watch its tongue. Flick, flick! A snake smells with its tongue. Tap flick!'],
  s_flicked:['👅','Flick, flick, flick!','Flick, flick, flick! It is smelling the air.'],
  s_long:['📏','Long or short?','Which snake is long? Tap the long one, or the short one.'],
  s_longY:['🐍','Long!','Yes! The green anaconda is long, long, long! It is one of the biggest snakes in the world.'],
  s_longN:['🐍','That one is short','That is the ball python. It is short. The green anaconda is the long one!'],
  s_ball:['⚽','Curl up!','When the ball python feels shy, it curls up into a ball. Tap curl!'],
  s_balled:['⚽','A ball!','Curl, curl, curl! Now it is a ball. That is why it is called a ball python.'],
  s_col:['🎨','What colour?','Look up on the branch. This snake is an emerald tree boa. What colour is it?'],
  s_colY:['💚','Green!','Green! Bright green, with little white stripes. It hides in the green leaves.'],
  s_colN:['💚','Green!','Look again. It is bright green, with little white stripes. It hides in the green leaves.'],
  s_legs:['🐍','No legs','Snakes have no legs. They slither on their tummy. Tap slither!'],
  s_slid:['〰️','Slither, slither!','Slither, slither, slither! Wiggly snakes.'],
  s_bye:['👋','Bye bye, snakes!','Bye bye, snakes!'],
  /* giraffes */
  r_in:['🦒','Giraffe Savannah!','Giraffe Savannah! Up the stairs we go, to the high deck. Dad lifts you up to see!'],
  r_tall:['📏','So tall!','Giraffes are the tallest animals in the whole world. Up here, we are as tall as a giraffe!'],
  r_spots:['🦒','Tap the spots!','Giraffes have spots. Tap the giraffe’s spots!'],
  r_spots2:['🟤','Brown spots','Brown spots! Every giraffe has its very own spots. No two are the same.'],
  r_count:['👆','How many giraffes?','How many giraffes? Let us count! Tap to count.'],
  r_three:['🦒','Three giraffes!','Three giraffes! A tall giraffe family.'],
  r_feed:['🌿','Tap the leaves!','The zookeeper has some leaves for the giraffe. Tap the leaves!'],
  r_tongue:['👅','A long tongue!','Look at its long tongue! It is dark purple. It wraps around the leaves. Munch, munch.'],
  r_tallQ:['📏','Tall or short?','Is a giraffe tall, or short?'],
  r_tallY:['🦒','Tall!','Tall! A long neck, and long legs. Tall, tall, tall!'],
  r_tallN:['🦒','Tall!','Look up, up, up! A giraffe is tall, tall, tall!'],
  r_bye:['👋','Bye bye, giraffes!','Bye bye, giraffes!'],
  /* zebras and ostriches */
  z_in:['🦓','Serengeti Crossing!','Serengeti Crossing! Zebras and ostriches, from Africa.'],
  z_pat:['🦓','Stripes or spots?','Look at the zebras. Do zebras have stripes, or spots?'],
  z_patY:['🦓','Stripes!','Stripes! Black and white stripes. Every zebra has its own stripes.'],
  z_patN:['🦓','Stripes!','Giraffes have spots. Zebras have stripes! Black and white stripes.'],
  z_count:['👆','How many zebras?','How many zebras? Let us count! Tap to count.'],
  z_three:['🦓','Three zebras!','Three zebras!'],
  z_ost:['🪶','An ostrich!','That big bird is an ostrich. It is the biggest bird in the world! It cannot fly. But it can run!'],
  z_run:['💨','Tap run!','Tap run!'],
  z_ran:['💨','Zoom!','Zoom, zoom! Look at them run!'],
  z_fast:['💨','Fast or slow?','Is the ostrich fast, or slow?'],
  z_fastY:['🐇','Fast!','Fast! Ostriches are super fast runners.'],
  z_fastN:['🐇','Fast!','Look again. Zoom! The ostrich is fast, fast, fast!'],
  z_bye:['👋','Bye bye, zebras!','Bye bye, zebras! Bye bye, ostriches!'],
  /* lions */
  l_in:['🦁','The lions!','The lions! Lions sleep a lot. Up to twenty hours a day!'],
  l_shh:['🤫','Shh, he is sleeping','Shh. The lion is sleeping in the warm sun. Tap quiet voice!'],
  l_shhY:['😴','Zzz','Good, quiet voices. Zzz. He is having a nice nap.'],
  l_mane:['🦁','Tap the mane!','See his big, fluffy mane? Tap the mane!'],
  l_mane2:['🦁','A big mane','The boy lion has a big mane, like a big fluffy scarf. The girl lion has no mane.'],
  l_wake:['🥱','A big yawn','He is waking up. A big, big yawn!'],
  l_roar:['📣','Tap roar!','Lions roar to talk to each other, from far, far away. Tap roar!'],
  l_roared:['🦁','ROAR!','Roar! Can you roar like a lion?'],
  l_count:['👆','How many lions?','How many lions? Let us count! Tap to count.'],
  l_two:['🦁','Two lions!','Two lions!'],
  l_sleep:['😴','Back to sleep','Now he goes back to sleep. Night night, lion.'],
  l_bye:['👋','Bye bye, lions!','Bye bye, lions!'],
  /* kangaroos */
  k_in:['🦘','The Outback Trail!','The Outback Trail! Animals from Australia. Kangaroos!'],
  k_path:['🚶','Stay on the path','We stay on the path, and let the kangaroos hop where they like.'],
  k_hop:['🦘','Tap hop!','Kangaroos hop on their big back feet. Tap hop, and count!'],
  k_hops:['🦘','Hop, hop, hop!','Hop, hop, hop! Three big hops!'],
  k_joey:['👶','A baby in the pouch!','Look! Mom has a pouch, like a pocket. Who is in there? Tap peekaboo!'],
  k_joey2:['🦘','A joey!','Peekaboo! A baby kangaroo. A baby kangaroo is called a joey.'],
  k_tail:['🦘','A strong tail','Its big, strong tail helps it balance, and sit. Like a chair!'],
  k_bye:['👋','Bye bye, kangaroos!','Bye bye, kangaroos!'],
  /* the farm */
  f_in:['🐐','Franklin Farm!','Franklin Farm! Goats, and a red barn.'],
  f_say:['🐐','What does a goat say?','What does a goat say? Tap a goat!'],
  f_maa:['🐐','Maa!','Maa! Maa! Hello, goat!'],
  f_count:['👆','How many goats?','How many goats? Let us count! Tap to count.'],
  f_three:['🐐','Three goats!','Three goats!'],
  f_pet:['🖐️','Pet gently','We can pet the goats, gently, with a flat hand. Tap pet!'],
  f_soft:['😊','Soft!','Pet, pet, pet. So soft! The goat likes gentle hands.'],
  f_nofeed:['🚫','No feeding','We do not feed the goats. The farmers give them hay.'],
  f_wash:['🧼','Wash our hands','All done petting. Now we wash our hands! Tap wash!'],
  f_washed:['💧','Scrub, scrub!','Scrub, scrub, rinse! Clean hands!'],
  f_bye:['👋','Bye bye, goats!','Bye bye, goats!'],
  /* counting */
  n1:[ZON(1),'One!','One!'],n2:[ZON(2),'Two!','Two!'],n3:[ZON(3),'Three!','Three!'],n4:[ZON(4),'Four!','Four!'],
  /* goodbye */
  bye:['👋','Wave goodbye!','What a fun day! Wave goodbye to the zoo!'],
  end:['🎉','What a fun day!','Yay! What a fun day at the zoo! Bye bye, animals!']};
/* the brown sign on the Car Ride (tunnel.js TSEC 'zoo'): its spoken line is in the TSEC table there */
/* the big buttons: key -> [picture, word] */
const ZODOT=(c,x)=>'<i class="dot" style="background:'+c+(x||'')+'"></i>';
const ZOBTN={hands:['🤝','Hold hands'],hold:['🤝','Hold hands'],stamp:['✋','Stamp'],fence:['🚧','Stay back'],quiet:['🤫','Quiet voice'],nofeed:['🚫','No feeding'],count:['👆','Count'],
  walk:['✊','Walk'],thump:['🥁','Thump'],leaf:['🥬','Leaves'],burger:['🍔','Burger'],big:['🐘','Big'],small:['🐭','Small'],splash:['💦','Splash'],open:['😮','Open wide'],
  dive:['⬇️','Dive'],up:['⬆️','Up'],nose:['👃','Nose'],lick:['👅','Lick'],ants:['🐜','Ants'],cake:['🎂','Cake'],flick:['👅','Flick'],long:['〰️','Long'],short:['➖','Short'],
  curl:['🌀','Curl'],green:[ZODOT('#2fb24a'),'Green'],red:[ZODOT('#e0352b'),'Red'],slither:['〰️','Slither'],spots:['🟤','Spots'],stripes:['🦓','Stripes'],
  leaves:['🌿','Leaves'],tall:['🦒','Tall'],shortT:['🐁','Short'],run:['💨','Run'],fast:['🐇','Fast'],slow:['🐢','Slow'],mane:['🦁','Mane'],roar:['📣','Roar'],
  hop:['🦘','Hop'],peek:['👀','Peekaboo'],goat:['🐐','Goat'],pet:['🖐️','Pet'],wash:['🧼','Wash'],wave:['👋','Wave'],sb:['🦍','Big gorilla'],giraffe:['🦒','Giraffe']};
/* the map: the exhibits the child can pick, and where each sits on the picture map (percent of the map) */
const ZOEX=[['gor','🦍','Gorillas',47,40],['hip','🦛','Pygmy hippo',64,47],['ant',ZOANT,'Anteater',31,49],['snk','🐍','Snakes',48,63],
  ['gir','🦒','Giraffes',22,80],['zeb','🦓','Zebras',12,48],['lion','🦁','Lions',17,17],['roo','🦘','Kangaroos',84,62],['farm','🐐','Farm',79,17]];
const ZOEXK=ZOEX.map(e=>e[0]);
const ZOTROP={gor:1,hip:1,ant:1,snk:1};

/* ---------- places ----------
   lot (x≈0): the parking lot, the entrance gate and booth, the plaza with the big zoo map board (the hub)
   trop (x≈-300): inside the Tropical Forest dome: gorillas north, pygmy hippo pool east, anteater west, the
     snake wall south by the door, the waterfall north-east
   sav (x=200) giraffe deck,  serg (x=400) Serengeti Crossing,  lion (x=600),  roo (x=800) Outback Trail,  farm (x=1000) */
const ZOTX=-300,ZOSX=200,ZOZX=400,ZOLX=600,ZOKX=800,ZOFX=1000,ZODECK=2.4;

/* ---------- small helpers (nothing per frame allocates) ---------- */
const zoV=new THREE.Vector3(),zoV2=new THREE.Vector3(),zoV3=new THREE.Vector3(),zoV4=new THREE.Vector3(),zoV5=new THREE.Vector3(),zoV6=new THREE.Vector3(),
  zoA0=new THREE.Vector3(),zoA1=new THREE.Vector3(),zoB0=new THREE.Vector3(),zoB1=new THREE.Vector3(),zoC0=new THREE.Vector3(),zoC1=new THREE.Vector3(),zoP2=new THREE.Vector3(),zoS=new THREE.Vector3(),
  zoM=new THREE.Matrix4(),zoM2=new THREE.Matrix4(),zoQ=new THREE.Quaternion(),zoQ2=new THREE.Quaternion(),zoE=new THREE.Euler(),zoSc=new THREE.Vector3(),zoOne=new THREE.Vector3(1,1,1),
  zoTP=new THREE.Vector3(),zoTL=new THREE.Vector3(),zoCP=new THREE.Vector3(),zoCL=new THREE.Vector3(),zoCPv=new THREE.Vector3(),zoCLv=new THREE.Vector3();
const zoL=(a,b,k)=>a+(b-a)*k;
function zoRng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function zoQuiet(){return (window.__warp||1)>2||!AC||(typeof muted!=='undefined'&&muted);}
function zoWrap(a){a=(a+Math.PI)%6.2832;if(a<0)a+=6.2832;return a-Math.PI;}
function zoDip(){if(typeof camDip==='function')camDip();}
function zoYaw(x,z,tx,tz){return Math.atan2(tx-x,tz-z);}
const zoCC={};function zoC(h){return zoCC[h]||(zoCC[h]=C(h));}
const zoH=(x,y,z)=>{const s=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return s-Math.floor(s);};

/* ---------- sounds (made, not recorded) ---------- */
function zoPop(){if(zoQuiet())return;tone(660,.08,'sine',.1);tone(990,.12,'sine',.08,.06);}
function zoChime(){if(zoQuiet())return;[1047,1319,1568].forEach((f,i)=>tone(f,.35,'sine',.06,i*.09));}
function zoThump(){if(zoQuiet())return;for(let i=0;i<5;i++){tone(70,.12,'sine',.3,i*.17);puff(.18,.08,300);}}
function zoRoar(){if(zoQuiet())return;puff(.4,1.6,260);puff(.25,1.3,520);tone(92,1.3,'sawtooth',.09);tone(130,1.0,'sawtooth',.05,.08);}
function zoYawn(){if(zoQuiet())return;puff(.12,1.0,420);tone(140,.9,'sine',.05);}
function zoBleat(){if(zoQuiet())return;for(let i=0;i<7;i++)tone(i%2?470:520,.09,'sawtooth',.05,i*.075);}
function zoSplash(big){if(zoQuiet())return;puff(big?.35:.22,big?.9:.55,900);puff(.12,.4,2600);}
function zoBlub(){if(zoQuiet())return;for(let i=0;i<4;i++)tone(300+i*90+Math.random()*60,.08,'sine',.07,i*.13);}
function zoHiss(){if(zoQuiet())return;puff(.05,.7,5200);}
function zoHoof(n){if(zoQuiet())return;for(let i=0;i<(n||8);i++)tone(110+(i%3)*25,.05,'triangle',.08,i*.1);}
function zoGrunt(){if(zoQuiet())return;tone(95,.35,'sawtooth',.07);tone(80,.4,'sine',.1,.05);}
function zoScrub(){if(zoQuiet())return;for(let i=0;i<5;i++)puff(.08,.12,2400+Math.random()*800);}
function zoStampS(){if(zoQuiet())return;tone(180,.07,'square',.12);puff(.2,.06,1500);}
function zoMunch(){if(zoQuiet())return;for(let i=0;i<4;i++)puff(.08,.06,1800,i*.16);}
function zoBird(){if(zoQuiet())return;[1800,2300,2050].forEach((f,i)=>tone(f,.07,'sine',.04,i*.09));}
function zoVan(){if(zoQuiet())return;puff(.12,.3,700);tone(240,.12,'square',.04,.25);}

/* =====================================================================
   BAKING: many coloured parts -> one geometry. A part's colour may be a function of the point on the unit shape
   (u...) and of the baked point (p...): stripes, spots, a silver saddle, a pale belly.
   ===================================================================== */
const ZOG={};
function zoGeo(){if(ZOG.sph)return;dcGeo();ZOG.sph=DCG.sph;ZOG.sphL=DCG.sphL;ZOG.box=DCG.box;ZOG.cyl=DCG.cyl;ZOG.cone=DCG.cone;
  ZOG.sphH=new THREE.SphereGeometry(1,44,30);ZOG.cylH=new THREE.CylinderGeometry(1,1,1,20,16);ZOG.ico=new THREE.IcosahedronGeometry(1,1);
  ZOG.lit=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0});ZOG.wet=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:0,envMapIntensity:.6});
  ZOG.scale=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:0});ZOG.glow=new THREE.MeshBasicMaterial({vertexColors:true});}
function zoTp(rt,rb,seg,hs){return new THREE.CylinderGeometry(rt,rb,1,seg||14,hs||1);}
const zoTpC={};function zoTpk(rt,rb,seg,hs){const k=rt+'|'+rb+'|'+(seg||14)+'|'+(hs||1);return zoTpC[k]||(zoTpC[k]=zoTp(rt,rb,seg,hs));}
function zoPut(bag,geo,col,x,y,z,sx,sy,sz,rx,ry,rz){bag.push([geo,col,x||0,y||0,z||0,sx==null?1:sx,sy==null?1:sy,sz==null?1:sz,rx||0,ry||0,rz||0]);}
/* a limb from point a to point b (a tapered cylinder), radius ra at a and rb at b */
function zoLimb(bag,col,a,b,ra,rb,seg){const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);zoV.set(dx,dy,dz).normalize();zoQ.setFromUnitVectors(zoV2.set(0,1,0),zoV);zoE.setFromQuaternion(zoQ);
  zoPut(bag,zoTpk(rb/Math.max(ra,1e-3),1,seg||12,4),col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,ra,L,ra,zoE.x,zoE.y,zoE.z);}
function zoBake(bag){let n=0;const gs=bag.map(p=>{const g=p[0].index?p[0].toNonIndexed():p[0].clone();if(typeof p[1]==='function')g.userData.src=g.attributes.position.array.slice();
    zoM.compose(zoV.set(p[2],p[3],p[4]),zoQ.setFromEuler(zoE.set(p[8],p[9],p[10])),zoSc.set(p[5],p[6],p[7]));g.applyMatrix4(zoM);n+=g.attributes.position.count;return g;});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
  gs.forEach((g,i)=>{const k=g.attributes.position.count,f=bag[i][1],s=g.userData.src,P=g.attributes.position.array;pos.set(P,o*3);nor.set(g.attributes.normal.array,o*3);
    for(let j=0;j<k;j++){const c=typeof f==='function'?zoC(f(s[j*3],s[j*3+1],s[j*3+2],P[j*3],P[j*3+1],P[j*3+2])):zoC(f);col[(o+j)*3]=c.r;col[(o+j)*3+1]=c.g;col[(o+j)*3+2]=c.b;}o+=k;g.dispose();});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('color',new THREE.BufferAttribute(col,3));G.computeBoundingSphere();return G;}
function zoMesh(bag,mat,parent){const m=new THREE.Mesh(zoBake(bag),mat||ZOG.lit);if(parent)parent.add(m);return m;}
function zoStd(o){return new THREE.MeshStandardMaterial(Object.assign({roughness:.85,metalness:0},o));}
function zoPlane(g,mat,w,h,x,y,z,rx,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0);g.add(m);return m;}
function zoNoise(c,w,h,n,a,seed){const r=zoRng(seed||3);for(let i=0;i<n;i++){c.fillStyle=(r()<.5?'rgba(0,0,0,':'rgba(255,255,255,')+(r()*a)+')';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*3);}}

/* =====================================================================
   ANIMAL RIGS: a kind = parts; each part type is one InstancedMesh for the whole herd.
   parts: [{k, bag, at:[[x,y,z],...] pivots in the parent's space, par:'body'|other part k (same index if both repeat)}]
   Each animal gets a little tree of plain Object3D nodes (never in the scene); its parts copy the nodes' matrices.
   ===================================================================== */
function zoKind(area,parts,n,mat){const K={n,parts,ims:{},A:[]};
  parts.forEach(p=>{const cnt=p.at?p.at.length:1,im=new THREE.InstancedMesh(zoBake(p.bag),mat||ZOG.lit,n*cnt);im.frustumCulled=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);area.add(im);K.ims[p.k]=im;p.cnt=cnt;});
  for(let i=0;i<n;i++){const N={},root=new THREE.Object3D();N.root=root;
    parts.forEach(p=>{const arr=[];for(let j=0;j<p.cnt;j++){const o=new THREE.Object3D(),a=p.at?p.at[j]:[0,0,0];o.position.set(a[0],a[1],a[2]);
        const par=p.par?(Array.isArray(N[p.par])?(N[p.par][j]||N[p.par][0]):N[p.par]):root;par.add(o);arr.push(o);}
      N[p.k]=p.cnt>1||p.at&&p.at.length>1?arr:arr[0];});
    K.A.push({N,x:0,z:0,y:0,yaw:0,ph:0,spd:0,vis:true,s:1,i});}
  return K;}
/* copy every animal's part matrices into its kind's instanced meshes (hidden animals are scaled to nothing) */
function zoKindUpd(K){for(let i=0;i<K.n;i++){const a=K.A[i],r=a.N.root;r.position.set(a.x,a.y,a.z);r.rotation.y=a.yaw;r.scale.setScalar(a.vis?a.s:1e-4);r.updateMatrixWorld(true);
    for(let q=0;q<K.parts.length;q++){const p=K.parts[q],im=K.ims[p.k],nd=a.N[p.k];if(p.cnt>1)for(let j=0;j<p.cnt;j++)im.setMatrixAt(i*p.cnt+j,nd[j].matrixWorld);else im.setMatrixAt(i,nd.matrixWorld);}}
  for(const k in K.ims)K.ims[k].instanceMatrix.needsUpdate=true;}
/* walking toward a target: turn, step, and keep the gait clock (ph, in strides) going */
function zoSteer(a,tx,tz,spd,dt,turn){const dx=tx-a.x,dz=tz-a.z,d=Math.hypot(dx,dz);if(d<.08){a.spd+=(0-a.spd)*(1-Math.exp(-dt/.25));return true;}
  const want=Math.atan2(dx,dz);a.yaw+=zoWrap(want-a.yaw)*(1-Math.exp(-dt*(turn||2.2)));const al=Math.max(0,Math.cos(zoWrap(want-a.yaw)));
  a.spd+=(spd*Math.min(1,d/1.2)*al-a.spd)*(1-Math.exp(-dt/.35));a.x+=Math.sin(a.yaw)*a.spd*dt;a.z+=Math.cos(a.yaw)*a.spd*dt;return false;}
function zoStop(a,dt){a.spd+=(0-a.spd)*(1-Math.exp(-dt/.3));a.x+=Math.sin(a.yaw)*a.spd*dt;a.z+=Math.cos(a.yaw)*a.spd*dt;}
/* four legs: lateral walk (hind-fore-hind-fore) or a gallop; legs swing at the hip, shins bend at the knee */
const ZOWALK=[.25,.75,0,.5],ZOGAL=[0,.12,.5,.62];   /* LF RF LH RH */
function zoLegs(a,legs,shins,amp,run,fk,hk){const off=run?ZOGAL:ZOWALK;for(let j=0;j<4;j++){const p=(a.ph+off[j])*6.2832,s=Math.sin(p),c=Math.cos(p),front=j<2;
    legs[j].rotation.x=-s*amp;if(shins)shins[j].rotation.x=front?Math.max(0,c)*amp*(fk||1.3):-Math.max(0,c)*amp*(hk||1.1);}}

/* ---------- coat patterns (colour functions; p = the baked point) ---------- */
/* giraffe patches: a jittered cell net; thin cream lines between rich brown patches (each patch its own brown) */
function zoVoro(x,y,z,s){const gx=Math.floor(x/s),gy=Math.floor(y/s),gz=Math.floor(z/s);let d1=9,d2=9,id=0;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){const cx=gx+i,cy=gy+j,cz=gz+k,px=(cx+zoH(cx,cy,cz))*s,py=(cy+zoH(cy,cz,cx+7))*s,pz=(cz+zoH(cz+3,cx,cy))*s,d=Math.hypot(x-px,y-py,z-pz);
    if(d<d1){d2=d1;d1=d;id=zoH(cx+1,cy+2,cz+3);}else if(d<d2)d2=d;}return [d2-d1,id];}
const ZOGSP=['#7a3f17','#8a4a1c','#6e3814','#94541f'];
function zoGirCoat(cream,line,pale){return (ux,uy,uz,x,y,z)=>{const v=zoVoro(x,y,z,.2);if(pale&&y<pale)return cream;return v[0]<line?cream:ZOGSP[(v[1]*4)|0];};}
/* zebra stripes: rings around the body that bend a little, rings around the legs; a white belly */
function zoZebBody(ux,uy,uz,x,y,z){if(uy<-.55)return '#f2efe6';const s=Math.sin(z*26+Math.sin(y*7)*1.1+(z<-.35?Math.sin(y*9)*1.6:0));return s>.12?'#18181a':'#f2efe6';}
function zoZebRing(k){return (ux,uy,uz,x,y,z)=>Math.sin(y*k)>.15?'#18181a':'#f2efe6';}

/* ---------- the kinds ---------- */
/* Masai giraffe (~5 m): long legs and neck, ossicones, a dark purple tongue */
function zoGiraffe(area,n){const G=ZOG,coat=zoGirCoat('#ecd8ae',.028),b=[],nk=[],hd=[],lg=[],sh=[],tl=[],tg=[];
  zoPut(b,G.sphH,coat,0,0,0,.52,.62,1.02,-.16,0,0);zoPut(b,G.sphH,coat,0,.05,.62,.46,.6,.5,-.3,0,0);zoPut(b,G.sph,'#f0e2c2',0,-.4,.1,.36,.2,.72);
  zoLimb(nk,coat,[0,-.1,0],[0,1.95,0],.24,.11,16);zoPut(nk,G.box,'#5a3416',0,.95,-.15,.04,1.9,.06,.06,0,0);
  zoPut(hd,G.sph,'#d9bf8e',0,.04,.12,.14,.15,.3,.25,0,0);zoPut(hd,G.sph,'#b8956a',0,-.03,.36,.1,.1,.12);zoPut(hd,G.sph,'#3a2a20',0,-.06,.44,.05,.04,.03);
  [-1,1].forEach(s=>{zoLimb(hd,'#c9a874',[s*.05,.12,-.02],[s*.07,.3,-.06],.03,.025);zoPut(hd,G.sph,'#2a1c12',s*.07,.31,-.06,.04,.04,.04);zoPut(hd,G.sph,'#d9bf8e',s*.15,.13,-.06,.1,.035,.05,0,0,s*.4);
    zoPut(hd,G.sphL,'#140e0a',s*.11,.1,.12,.03,.035,.035);});
  zoLimb(tg,'#3b2440',[0,0,0],[0,0,.4],.025,.018,8);
  zoLimb(lg,coat,[0,0,0],[0,-.95,0],.15,.08,12);zoPut(lg,G.sph,coat,0,-.95,0,.085,.09,.085);
  zoLimb(sh,'#ead7b0',[0,0,0],[0,-.92,0],.075,.06,10);zoPut(sh,G.cyl,'#2e2620',0,-.96,.02,.075,.1,.085);
  zoLimb(tl,'#c9a874',[0,0,0],[0,-.9,-.08],.035,.02,8);zoPut(tl,G.sph,'#1e1612',0,-1.0,-.09,.06,.14,.06);
  const K=zoKind(area,[{k:'body',bag:b,at:[[0,2.25,0]]},{k:'neck',bag:nk,at:[[0,.35,.82]],par:'body'},{k:'head',bag:hd,at:[[0,1.95,0]],par:'neck'},{k:'tongue',bag:tg,at:[[0,-.05,.46]],par:'head'},
    {k:'leg',bag:lg,at:[[-.22,-.32,.62],[.22,-.32,.62],[-.2,-.32,-.62],[.2,-.32,-.62]],par:'body'},{k:'shin',bag:sh,at:[[0,-.95,0],[0,-.95,0],[0,-.95,0],[0,-.95,0]],par:'leg'},{k:'tail',bag:tl,at:[[0,.15,-.98]],par:'body'}],n);
  K.A.forEach(a=>{a.neck=0;a.reach=0;a.tongue=0;a.mode='graze';});return K;}
function zoGirPose(K,t,dt){for(const a of K.A){const N=a.N,gait=a.spd/1.0;a.ph+=a.spd*dt/1.8;zoLegs(a,N.leg,N.shin,.32*Math.min(1,gait*1.4),false,1.1,.9);
    N.body.rotation.z=.03*Math.sin(a.ph*6.2832);N.body.position.y=2.25-.03*Math.abs(Math.sin(a.ph*6.2832*2))*Math.min(1,gait);
    const nod=.08*Math.sin(a.ph*6.2832*2)*Math.min(1,gait),down=a.mode==='graze'?1:0;a.neck+=((down?1:0)-a.neck)*(1-Math.exp(-dt/1.2));
    /* reach: the neck swings forward and down to the leaves on the deck */
    const rx=zoL(.42,1.25,a.neck)+zoL(0,.55,a.reach)+nod;N.neck.rotation.x=rx;N.head.rotation.x=zoL(.05,.2,a.neck)-.85*a.reach+.06*Math.sin(t*.7+a.i)-nod*.5;N.head.rotation.y=.12*Math.sin(t*.4+a.i*2)*(1-a.reach);
    N.tongue.scale.set(1,1,Math.max(.02,a.tongue));N.tongue.rotation.x=.25*Math.sin(t*7)*a.tongue;N.tail.rotation.z=.25*Math.sin(t*1.6+a.i);N.tail.rotation.x=.15;}
  zoKindUpd(K);}

/* Hartmann's mountain zebra (~1.3 m at the shoulder) */
function zoZebra(area,n){const G=ZOG,b=[],nk=[],hd=[],lg=[],sh=[],tl=[];
  zoPut(b,G.sphH,zoZebBody,0,0,0,.36,.42,.8);zoPut(b,G.sphH,zoZebBody,0,.06,.48,.3,.38,.36);zoPut(b,G.sphH,zoZebBody,0,.04,-.5,.33,.38,.36);
  zoLimb(nk,zoZebRing(30),[0,-.05,0],[0,.62,.05],.19,.13,14);for(let i=0;i<9;i++)zoPut(nk,G.box,i%2?'#f2efe6':'#18181a',0,.08+i*.065,-.12,.035,.065,.09,-.08,0,0);
  zoPut(hd,G.sphH,(ux,uy,uz,x,y,z)=>z>.27?'#1c1a1a':Math.sin(z*30)>.1?'#18181a':'#f2efe6',0,0,.14,.12,.13,.3,.35,0,0);
  [-1,1].forEach(s=>{zoPut(hd,G.sph,'#e9e4da',s*.07,.15,-.05,.04,.11,.03,-.2,0,s*.25);zoPut(hd,G.sphL,'#0c0c0c',s*.1,.05,.1,.028,.03,.03);});
  zoLimb(lg,zoZebRing(40),[0,0,0],[0,-.45,0],.1,.065,12);zoLimb(sh,zoZebRing(46),[0,0,0],[0,-.44,0],.06,.045,10);zoPut(sh,G.cyl,'#2a2522',0,-.47,.01,.055,.07,.065);
  zoLimb(tl,zoZebRing(50),[0,0,0],[0,-.5,-.06],.03,.02,8);zoPut(tl,G.sph,'#161414',0,-.62,-.07,.05,.13,.05);
  const K=zoKind(area,[{k:'body',bag:b,at:[[0,1.02,0]]},{k:'neck',bag:nk,at:[[0,.22,.62]],par:'body'},{k:'head',bag:hd,at:[[0,.6,.07]],par:'neck'},
    {k:'leg',bag:lg,at:[[-.17,-.12,.5],[.17,-.12,.5],[-.17,-.12,-.5],[.17,-.12,-.5]],par:'body'},{k:'shin',bag:sh,at:[[0,-.45,0],[0,-.45,0],[0,-.45,0],[0,-.45,0]],par:'leg'},{k:'tail',bag:tl,at:[[0,.18,-.82]],par:'body'}],n);
  K.A.forEach(a=>{a.graze=0;a.run=0;});return K;}
function zoZebPose(K,t,dt){for(const a of K.A){const N=a.N,run=a.spd>2.6;a.run+=((run?1:0)-a.run)*(1-Math.exp(-dt/.25));a.ph+=a.spd*dt/(run?2.6:1.15);
    zoLegs(a,N.leg,N.shin,zoL(.34*Math.min(1,a.spd/.8),.75,a.run),a.run>.5,1.3,1.0);const w=Math.sin(a.ph*6.2832);
    N.body.rotation.x=.08*a.run*w;N.body.position.y=1.02+.07*a.run*Math.abs(w);a.graze+=((a.spd<.2&&a.wantG?1:0)-a.graze)*(1-Math.exp(-dt/.8));
    N.neck.rotation.x=zoL(.55,1.55,a.graze)-.2*a.run;N.head.rotation.x=zoL(0,-.3,a.graze)+.08*Math.sin(t*.8+a.i);N.tail.rotation.z=.3*Math.sin(t*2+a.i);N.tail.rotation.x=.2+.6*a.run;}
  zoKindUpd(K);}

/* ostrich (~2.2 m): black body, white plumes, long bare neck and legs */
function zoOstrich(area,n){const G=ZOG,b=[],nk=[],hd=[],lg=[],sh=[];
  zoPut(b,G.sphH,'#1b1a1c',0,0,0,.4,.34,.52);[-1,1].forEach(s=>{zoPut(b,G.sph,'#f4f1ea',s*.36,.05,-.2,.06,.17,.22,.2,0,s*.3);});zoPut(b,G.sph,'#f4f1ea',0,.15,-.5,.22,.2,.16,-.6,0,0);
  zoLimb(nk,'#c9a8a0',[0,0,0],[0,.92,.08],.07,.04,10);zoPut(nk,G.sph,'#1b1a1c',0,-.02,0,.12,.1,.12);
  zoPut(hd,G.sph,'#c9a8a0',0,0,0,.07,.06,.08);zoPut(hd,G.cone,'#d8b48a',0,-.01,.12,.035,.1,.022,Math.PI/2,0,0);[-1,1].forEach(s=>zoPut(hd,G.sphL,'#111',s*.05,.015,.03,.022,.026,.022));
  zoLimb(lg,'#d9b7a8',[0,0,0],[0,-.5,.08],.1,.06,10);zoLimb(sh,'#d4ab9e',[0,0,0],[0,-.6,-.04],.045,.035,8);zoPut(sh,G.sph,'#b88a7c',0,-.62,.06,.06,.03,.12);
  const K=zoKind(area,[{k:'body',bag:b,at:[[0,1.3,0]]},{k:'neck',bag:nk,at:[[0,.2,.4]],par:'body'},{k:'head',bag:hd,at:[[0,.92,.08]],par:'neck'},
    {k:'leg',bag:lg,at:[[-.14,-.18,.02],[.14,-.18,.02]],par:'body'},{k:'shin',bag:sh,at:[[0,-.5,.08],[0,-.5,.08]],par:'leg'}],n);K.A.forEach(a=>{a.peck=0;});return K;}
function zoOstPose(K,t,dt){for(const a of K.A){const N=a.N,r=Math.min(1,a.spd/4);a.ph+=a.spd*dt/(1.2+r*2.4);for(let j=0;j<2;j++){const p=(a.ph+j*.5)*6.2832,s=Math.sin(p),c=Math.cos(p);N.leg[j].rotation.x=-s*zoL(.3*Math.min(1,a.spd/.6),.8,r);N.shin[j].rotation.x=-Math.max(0,c)*zoL(.4,1.2,r);}
    N.body.position.y=1.3+.07*Math.abs(Math.sin(a.ph*6.2832))*Math.min(1,a.spd);N.body.rotation.x=.25*r;N.neck.rotation.x=.12+.5*r+.2*a.peck*(1+Math.sin(t*6));N.head.rotation.x=-.15-.4*r+.2*Math.sin(t*1.3+a.i);}
  zoKindUpd(K);}

/* African lion: tawny, a big dark mane on the male, a tufted tail; a jaw that opens to roar and yawn */
function zoLion(area,n){const G=ZOG,b=[],hd=[],jw=[],mn=[],lg=[],sh=[],tl=[],tw='#c79a5c';
  zoPut(b,G.sphH,(ux,uy)=>uy<-.5?'#e3c79c':tw,0,0,0,.34,.36,.86);zoPut(b,G.sphH,tw,0,.04,.5,.33,.38,.4);
  zoPut(hd,G.sphH,tw,0,0,0,.21,.21,.23);zoPut(hd,G.sph,'#e3c79c',0,-.07,.19,.12,.1,.13);zoPut(hd,G.sph,'#3a2a24',0,-.01,.29,.045,.035,.035);
  [-1,1].forEach(s=>{zoPut(hd,G.sph,tw,s*.15,.17,-.03,.06,.06,.035);zoPut(hd,G.sphL,'#2a2016',s*.085,.06,.18,.028,.022,.022);});zoPut(hd,G.sph,'#9a3a34',0,-.11,.17,.08,.035,.09);
  zoPut(jw,G.sph,'#e3c79c',0,-.03,.1,.1,.05,.12);[-1,1].forEach(s=>zoPut(jw,G.cone,'#f4efe2',s*.05,.03,.18,.012,.05,.012));
  for(let i=0;i<46;i++){const r=zoRng(5+i*13),th=r()*6.28,ph=r()*2.6-.2,R=.3+r()*.06,x=Math.cos(th)*Math.cos(ph)*R,y=Math.sin(ph)*R*.9+.02,z=Math.sin(th)*Math.cos(ph)*R*.55-.1;
    if(z>.1&&Math.abs(x)<.18&&y<.2&&y>-.25)continue;zoPut(mn,G.sph,r()<.5?'#5a3416':'#7a4a22',x,y,z,.16,.16,.16);}
  zoLimb(lg,tw,[0,0,0],[0,-.38,0],.12,.085,12);zoLimb(sh,tw,[0,0,0],[0,-.32,.02],.075,.065,10);zoPut(sh,G.sph,'#d9b78a',0,-.35,.06,.08,.055,.1);
  zoLimb(tl,tw,[0,0,0],[0,-.75,-.25],.04,.025,8);zoPut(tl,G.sph,'#3a2414',0,-.8,-.27,.06,.11,.06);
  const K=zoKind(area,[{k:'body',bag:b,at:[[0,.82,0]]},{k:'head',bag:hd,at:[[0,.2,.92]],par:'body'},{k:'jaw',bag:jw,at:[[0,-.12,.08]],par:'head'},{k:'mane',bag:mn,at:[[0,0,0]],par:'head'},
    {k:'leg',bag:lg,at:[[-.19,-.08,.56],[.19,-.08,.56],[-.19,-.08,-.58],[.19,-.08,-.58]],par:'body'},{k:'shin',bag:sh,at:[[0,-.38,0],[0,-.38,0],[0,-.38,0],[0,-.38,0]],par:'leg'},{k:'tail',bag:tl,at:[[0,.12,-.86]],par:'body'}],n);
  K.A.forEach(a=>{a.lie=1;a.sleep=1;a.jaw=0;a.male=1;a.look=0;});return K;}
function zoLionPose(K,t,dt){for(const a of K.A){const N=a.N,L=a.lie;a.ph+=a.spd*dt/1.5;zoLegs(a,N.leg,N.shin,.4*Math.min(1,a.spd/.6)*(1-L),false);
    /* lying down like a sphinx: legs folded, body low, the head resting when asleep */
    for(let j=0;j<4;j++){N.leg[j].rotation.x+=zoL(0,j<2?-1.25:1.35,L);N.shin[j].rotation.x+=zoL(0,j<2?1.1:-1.6,L);}
    const br=Math.sin(t*1.3+a.i)*(a.sleep?.012:.004);N.body.position.y=zoL(.82,.38,L)+br;N.body.scale.set(1+br,1+br,1);
    N.head.rotation.x=zoL(0,.35,a.sleep)-.6*a.jaw*.4;N.head.rotation.y=a.look;N.head.position.y=.2-.12*a.sleep;N.jaw.rotation.x=.75*a.jaw;N.mane.scale.setScalar(a.male?1:1e-3);
    N.tail.rotation.z=.4*Math.sin(t*(a.sleep?.4:1.2)+a.i);N.tail.rotation.x=-.3*L;}
  zoKindUpd(K);}

/* western lowland gorilla: knuckle-walking on long arms, a silver saddle on the silverback (instance colour darkens
   it on the others), a crest on the head; stands up to thump its chest */
function zoGorilla(area,n){const G=ZOG,fur='#262426',sk='#2f2a2c',b=[],hd=[],ar=[],lg=[];
  zoPut(b,G.sphH,(ux,uy,uz)=>(uy>.15&&uz<.35)?'#8f8d8a':fur,0,0,0,.42,.52,.48);zoPut(b,G.sphH,fur,0,-.35,0,.36,.3,.38);zoPut(b,G.sph,sk,0,.1,.38,.26,.28,.14);
  zoPut(hd,G.sphH,fur,0,0,0,.19,.2,.19);zoPut(hd,G.sph,fur,0,.14,-.03,.09,.12,.15);zoPut(hd,G.sph,sk,0,-.04,.14,.15,.14,.1);zoPut(hd,G.box,'#1a1819',0,.07,.15,.24,.04,.06);
  zoPut(hd,G.sph,'#3a3436',0,-.07,.21,.08,.06,.05);[-1,1].forEach(s=>{zoPut(hd,G.sphL,'#140f0c',s*.055,.025,.19,.022,.02,.015);zoPut(hd,G.sphL,'#5a3a2a',s*.05,.022,.181,.03,.025,.02);});
  zoLimb(ar,fur,[0,0,0],[0,-.55,.02],.14,.1,12);zoLimb(ar,fur,[0,-.55,.02],[0,-1.0,.04],.1,.08,12);zoPut(ar,G.sph,sk,0,-1.05,.05,.09,.07,.1);
  zoLimb(lg,fur,[0,0,0],[0,-.5,.05],.14,.1,12);zoPut(lg,G.sph,sk,0,-.55,.13,.08,.05,.14);
  const K=zoKind(area,[{k:'body',bag:b,at:[[0,.95,0]]},{k:'head',bag:hd,at:[[0,.45,.42]],par:'body'},{k:'arm',bag:ar,at:[[-.38,.2,.3],[.38,.2,.3]],par:'body'},{k:'leg',bag:lg,at:[[-.2,-.25,-.32],[.2,-.25,-.32]],par:'body'}],n,ZOG.lit.clone());
  /* instance colours on every part (a material shared with uncoloured instances would ask for a missing attribute) */
  const ci=new THREE.Color();K.A.forEach((a,i)=>{a.stand=0;a.beat=0;a.eat=0;a.sit=0;});K.parts.forEach(P=>{for(let i=0;i<n*P.cnt;i++)K.ims[P.k].setColorAt(i,ci.setScalar(P.k==='body'&&((i/P.cnt)|0)!==0?.42:1));K.ims[P.k].instanceColor.needsUpdate=true;});return K;}
function zoGorPose(K,t,dt){for(const a of K.A){const N=a.N,st=a.stand,sit=a.sit,w=Math.min(1,a.spd/.5);a.ph+=a.spd*dt/1.1;
    const bx=zoL(zoL(-.45,-1.45,st),-1.2,sit);N.body.rotation.x=bx+.04*Math.sin(a.ph*6.2832*2)*w;N.body.position.y=zoL(zoL(.85,.95,st),.62,sit);
    for(let s=0;s<2;s++){const p=(a.ph+(s?.5:0))*6.2832,sw=Math.sin(p)*.42*w,sg=s?1:-1;
      /* arms: straight down to the knuckles when walking; up and in, thumping, when standing; to the mouth when eating */
      const thump=st*(.5+.5*Math.sin(t*12+s*Math.PI))*a.beat,eatA=a.eat*(s?1:0)*(.5+.5*Math.sin(t*2.2));
      N.arm[s].rotation.x=-bx-sw-st*(1.25+.35*thump)-eatA*1.6-sit*.5;N.arm[s].rotation.z=sg*(st*(.55+.25*thump)+eatA*.6);
      const p2=(a.ph+(s?0:.5))*6.2832;N.leg[s].rotation.x=-bx-Math.sin(p2)*.35*w-sit*1.3;N.leg[s].rotation.z=sg*.08*sit;}
    N.head.rotation.x=-bx*.95+.06*Math.sin(t*.5+a.i)+(a.eat?.08*Math.sin(t*4.4):0);N.head.rotation.y=.25*Math.sin(t*.23+a.i*1.7);
    if(a.ride){const m=a.ride,r=m.N.root;r.position.set(m.x,m.y,m.z);r.rotation.y=m.yaw;r.scale.setScalar(m.s);r.updateMatrixWorld(true);zoV.set(0,.5,-.18);m.N.body.localToWorld(zoV);a.x=zoV.x;a.y=zoV.y-.25;a.z=zoV.z;a.yaw=m.yaw;}}
  zoKindUpd(K);}

/* pygmy hippo (~0.8 m tall): a shiny barrel, short legs, a big mouth, little ears that wiggle */
function zoHippo(area,n){const G=ZOG,sl='#4f4548',pk='#b48478',b=[],hd=[],jw=[],ea=[],lg=[];
  zoPut(b,G.sphH,(ux,uy)=>uy<-.45?pk:sl,0,0,0,.4,.38,.78);zoPut(b,G.sphH,sl,0,.02,.45,.36,.35,.38);
  zoPut(hd,G.sphH,sl,0,0,0,.25,.22,.26);zoPut(hd,G.sphH,(ux,uy)=>uy<-.3?pk:'#5d5254',0,-.05,.22,.24,.16,.18);
  [-1,1].forEach(s=>{zoPut(hd,G.sphL,'#1a1012',s*.1,.0,.36,.025,.02,.015);zoPut(hd,G.sphL,'#140c0c',s*.17,.12,.08,.032,.028,.025);zoPut(hd,G.sph,sl,s*.14,.14,.02,.045,.03,.035);});
  zoPut(hd,G.sph,'#8a3a40',0,-.15,.22,.18,.04,.16);
  zoPut(jw,G.sphH,(ux,uy)=>uy>.3?'#a8505a':pk,0,0,.14,.2,.08,.2);[-1,1].forEach(s=>zoPut(jw,G.cone,'#f2ead6',s*.13,.07,.26,.018,.07,.018));
  zoPut(ea,G.sph,'#5d5254',0,.05,0,.045,.06,.025);
  zoLimb(lg,sl,[0,0,0],[0,-.3,0],.12,.1,12);zoPut(lg,G.sph,'#3e3638',0,-.32,.03,.1,.05,.11);
  const K=zoKind(area,[{k:'body',bag:b,at:[[0,.5,0]]},{k:'head',bag:hd,at:[[0,.12,.8]],par:'body'},{k:'jaw',bag:jw,at:[[0,-.12,.0]],par:'head'},{k:'ear',bag:ea,at:[[-.16,.17,-.06],[.16,.17,-.06]],par:'head'},
    {k:'leg',bag:lg,at:[[-.22,-.2,.45],[.22,-.2,.45],[-.22,-.2,-.48],[.22,-.2,-.48]],par:'body'}],n,ZOG.wet);K.A.forEach(a=>{a.jaw=0;a.wig=0;});return K;}
function zoHipPose(K,t,dt){for(const a of K.A){const N=a.N;a.ph+=a.spd*dt/.9;zoLegs(a,N.leg,null,.4*Math.min(1,a.spd/.4),false);N.body.rotation.z=.04*Math.sin(a.ph*6.2832);
    N.head.rotation.x=-.65*a.jaw+.05*Math.sin(t*.6);N.jaw.rotation.x=1.05*a.jaw;for(let s=0;s<2;s++)N.ear[s].rotation.z=(s?1:-1)*(.2+.5*a.wig*Math.max(0,Math.sin(t*14+s)));}
  zoKindUpd(K);}

/* giant anteater: a long tube of a nose, a sticky tongue, the black and white shoulder stripe, a huge bushy tail */
function zoAnteater(area,n){const G=ZOG,b=[],hd=[],tg=[],lg=[],tl=[],gr='#8c8576';
  const stripe=(ux,uy,uz,x,y,z)=>{if(y<-.05)return '#4a453c';const e=z-(.42-1.25*(y-.0));return Math.abs(e)<.075?'#151413':(e>.075&&e<.13)?'#ece8dc':gr;};
  zoPut(b,G.sphH,stripe,0,0,0,.27,.34,.66);zoPut(b,G.sphH,gr,0,.04,.42,.22,.26,.3);for(let i=0;i<9;i++)zoPut(b,G.box,'#5a5448',0,.33-Math.abs(i-4)*.02,-.3+i*.07,.03,.06,.06);
  zoLimb(hd,gr,[0,0,0],[0,-.14,.6],.13,.035,14);zoPut(hd,G.sph,'#2a2824',0,-.14,.6,.035,.03,.03);[-1,1].forEach(s=>{zoPut(hd,G.sphL,'#111',s*.07,.04,.12,.018,.018,.018);zoPut(hd,G.sph,gr,s*.08,.1,-.02,.035,.04,.02);});
  zoLimb(tg,'#d6607a',[0,0,0],[0,0,1],.012,.006,6);
  zoLimb(lg,'#3e3a34',[0,0,0],[0,-.42,0],.09,.07,10);zoPut(lg,G.sph,'#2e2a26',0,-.44,-.02,.075,.05,.1);
  zoPut(tl,G.sphH,(ux,uy)=>uy<-.2?'#2e2b26':'#4a463c',0,-.08,-.48,.09,.3,.56,-.15,0,0);for(let i=0;i<14;i++){const r=zoRng(40+i*7);zoPut(tl,G.cone,r()<.5?'#3a362f':'#565146',(r()-.5)*.1,-.3-r()*.15,-.2-r()*.7,.05,.25,.04,Math.PI,0,0);}
  const K=zoKind(area,[{k:'body',bag:b,at:[[0,.62,0]]},{k:'head',bag:hd,at:[[0,.15,.62]],par:'body'},{k:'tongue',bag:tg,at:[[0,-.14,.62]],par:'head'},
    {k:'leg',bag:lg,at:[[-.16,-.2,.38],[.16,-.2,.38],[-.16,-.2,-.42],[.16,-.2,-.42]],par:'body'},{k:'tail',bag:tl,at:[[0,.12,-.6]],par:'body'}],n);
  K.A.forEach(a=>{a.lick=0;a.sniff=0;});return K;}
function zoAntPose(K,t,dt){for(const a of K.A){const N=a.N;a.ph+=a.spd*dt/.9;zoLegs(a,N.leg,null,.42*Math.min(1,a.spd/.4),false);
    N.head.rotation.x=.25+.18*a.sniff+.05*Math.sin(t*3)*a.sniff;N.head.rotation.y=.2*Math.sin(t*.9+a.i)*a.sniff;
    const lk=a.lick>0?Math.max(0,Math.sin(t*16)):0;N.tongue.scale.set(1,1,.02+.42*lk*a.lick);N.tongue.rotation.x=.5;
    N.tail.rotation.y=.12*Math.sin(t*.8+a.i)+.1*Math.sin(a.ph*6.2832);N.tail.rotation.x=.05*Math.sin(t*.6);N.body.rotation.z=.03*Math.sin(a.ph*6.2832);}
  zoKindUpd(K);}

/* kangaroo: big back feet (both hop together), a thick tail, short arms, tall ears; mom carries a joey in her pouch */
function zoRoo(area,n){const G=ZOG,fu='#a07a58',pl='#e6d3bb',b=[],hd=[],ar=[],hl=[],tl=[],jo=[];
  zoPut(b,G.sphH,(ux,uy,uz)=>uz>.45?pl:fu,0,0,0,.25,.4,.3,.35,0,0);zoPut(b,G.sphH,fu,0,.35,.08,.17,.22,.17,.2,0,0);zoPut(b,G.sph,'#8a6446',0,-.2,.24,.15,.08,.04,.4,0,0);
  zoPut(hd,G.sphH,fu,0,0,0,.1,.1,.12);zoPut(hd,G.sph,fu,0,-.03,.12,.06,.06,.11);zoPut(hd,G.sph,'#2a1a14',0,-.03,.22,.025,.02,.02);
  [-1,1].forEach(s=>{zoPut(hd,G.sph,fu,s*.05,.15,-.03,.035,.1,.02,-.2,0,s*.2);zoPut(hd,G.sphL,'#140c08',s*.055,.03,.08,.018,.02,.018);});
  zoLimb(ar,fu,[0,0,0],[0,-.22,.1],.04,.03,8);zoPut(ar,G.sph,'#5a3e2c',0,-.24,.11,.035,.03,.035);
  zoPut(hl,G.sphH,fu,0,-.08,0,.13,.2,.2);zoLimb(hl,fu,[0,-.2,-.08],[0,-.45,-.22],.07,.05,10);zoPut(hl,G.sph,'#6a4a34',0,-.47,0,.06,.035,.27);
  zoLimb(tl,fu,[0,0,0],[0,-.42,-.9],.1,.035,12);
  zoPut(jo,G.sph,fu,0,0,0,.065,.065,.07);zoPut(jo,G.sph,fu,0,-.02,.07,.035,.035,.06);[-1,1].forEach(s=>{zoPut(jo,G.sph,fu,s*.035,.08,-.02,.02,.055,.012);zoPut(jo,G.sphL,'#140c08',s*.035,.02,.05,.012,.012,.012);});
  const K=zoKind(area,[{k:'body',bag:b,at:[[0,.68,0]]},{k:'head',bag:hd,at:[[0,.62,.12]],par:'body'},{k:'arm',bag:ar,at:[[-.12,.32,.2],[.12,.32,.2]],par:'body'},
    {k:'hleg',bag:hl,at:[[-.15,-.18,-.02],[.15,-.18,-.02]],par:'body'},{k:'tail',bag:tl,at:[[0,-.22,-.22]],par:'body'},{k:'joey',bag:jo,at:[[0,-.08,.25]],par:'body'}],n);
  K.A.forEach(a=>{a.hop=-9;a.joey=0;a.mom=0;a.hx0=0;a.hz0=0;a.hx1=0;a.hz1=0;a.graze=0;});return K;}
function zoRooPose(K,t,dt){for(const a of K.A){const N=a.N,u=clamp((t-a.hop)/.62,0,1),air=u>0&&u<1,h=air?Math.sin(Math.PI*u):0;
    if(air){a.x=zoL(a.hx0,a.hx1,u);a.z=zoL(a.hz0,a.hz1,u);}a.y=h*.45;a.graze+=((a.wantG&&!air?1:0)-a.graze)*(1-Math.exp(-dt/.6));
    N.body.rotation.x=zoL(-.15,.45,a.graze)+.25*h;N.body.position.y=.68-.1*a.graze;for(let s=0;s<2;s++){N.hleg[s].rotation.x=zoL(.05,.25,a.graze)-.55*h+.25*(air?Math.cos(Math.PI*u):0);N.arm[s].rotation.x=-.3+.5*a.graze;}
    N.tail.rotation.x=-.12*h+.1*a.graze;N.head.rotation.x=-.1+.4*a.graze+.05*Math.sin(t*.7+a.i);N.head.rotation.y=.3*Math.sin(t*.3+a.i);
    const jk=a.mom?a.joey:0;N.joey.position.y=-.16+.13*jk;N.joey.scale.setScalar(a.mom?.4+.6*jk:1e-3);}
  zoKindUpd(K);}

/* goats: small, horns that curve back, a beard; each a different coat (instance colour) */
function zoGoat(area,n){const G=ZOG,b=[],nk=[],hd=[],lg=[],sh=[],tl=[],wh='#f2eee6';
  zoPut(b,G.sphH,wh,0,0,0,.23,.27,.45);zoPut(b,G.sphH,wh,0,.03,.26,.21,.25,.23);
  zoLimb(nk,wh,[0,0,0],[0,.3,.1],.1,.08,10);
  zoPut(hd,G.sph,wh,0,0,.06,.09,.1,.16,.3,0,0);zoPut(hd,G.sph,'#d8a8a0',0,-.05,.2,.04,.035,.03);zoPut(hd,G.sph,'#e8e2d8',0,-.13,.12,.03,.07,.03);
  [-1,1].forEach(s=>{zoLimb(hd,'#8a7a62',[s*.04,.08,.0],[s*.06,.2,-.1],.022,.01);zoPut(hd,G.sph,wh,s*.12,.03,-.01,.08,.025,.035,0,0,-s*.35);zoPut(hd,G.sphL,'#2a1c12',s*.07,.04,.1,.017,.02,.017);});
  zoLimb(lg,wh,[0,0,0],[0,-.24,0],.06,.045,8);zoLimb(sh,wh,[0,0,0],[0,-.22,0],.035,.03,8);zoPut(sh,G.cyl,'#3a3430',0,-.24,0,.035,.04,.04);
  zoPut(tl,G.sph,wh,0,.03,-.03,.035,.08,.03,-.6,0,0);
  const K=zoKind(area,[{k:'body',bag:b,at:[[0,.6,0]]},{k:'neck',bag:nk,at:[[0,.12,.3]],par:'body'},{k:'head',bag:hd,at:[[0,.3,.1]],par:'neck'},
    {k:'leg',bag:lg,at:[[-.12,-.15,.28],[.12,-.15,.28],[-.12,-.15,-.3],[.12,-.15,-.3]],par:'body'},{k:'shin',bag:sh,at:[[0,-.24,0],[0,-.24,0],[0,-.24,0],[0,-.24,0]],par:'leg'},{k:'tail',bag:tl,at:[[0,.12,-.45]],par:'body'}],n,ZOG.lit.clone());
  const cs=['#ffffff','#c9874a','#6a5a52'];for(const k in K.ims){const P=K.parts.find(q=>q.k===k);K.A.forEach((a,i)=>{for(let j=0;j<P.cnt;j++)K.ims[k].setColorAt(i*P.cnt+j,zoC(cs[i%3]));});K.ims[k].instanceColor.needsUpdate=true;}
  K.A.forEach(a=>{a.graze=0;a.bleat=-9;a.pet=0;});return K;}
function zoGoatPose(K,t,dt){for(const a of K.A){const N=a.N;a.ph+=a.spd*dt/.7;zoLegs(a,N.leg,N.shin,.38*Math.min(1,a.spd/.4),false);a.graze+=((a.wantG&&a.spd<.15?1:0)-a.graze)*(1-Math.exp(-dt/.6));
    const bl=clamp((t-a.bleat)/.8,0,1),bk=bl>0&&bl<1?Math.sin(Math.PI*bl):0;N.neck.rotation.x=zoL(.1,1.2,a.graze)-.35*bk;N.head.rotation.x=zoL(.2,0,a.graze)-.3*bk+.06*Math.sin(t*1.7+a.i);
    N.head.rotation.y=.25*Math.sin(t*.5+a.i)*(1-a.graze);N.tail.rotation.x=-.4+.4*Math.sin(t*(a.pet?14:3)+a.i);N.body.rotation.z=.03*Math.sin(a.ph*6.2832);}
  zoKindUpd(K);}

/* little forest birds (turacos: green with red wings) flying loops under the dome */
function zoBirds(area,n){const G=ZOG,b=[],w=[];zoPut(b,G.sph,'#2f8a3a',0,0,0,.07,.07,.16);zoPut(b,G.sph,'#2f8a3a',0,.05,.13,.05,.05,.05);zoPut(b,G.cone,'#d8642a',0,.04,.19,.015,.04,.015,Math.PI/2,0,0);
  zoPut(b,G.sph,'#1f6a2a',0,.11,.12,.02,.05,.04,-.4,0,0);zoPut(b,G.sph,'#1f5a2a',0,0,-.22,.04,.015,.12);
  zoPut(w,G.sph,(ux,uy,uz)=>Math.abs(ux)>.5?'#c8262a':'#2f8a3a',.15,0,0,.16,.012,.07);
  const K=zoKind(area,[{k:'body',bag:b},{k:'wing',bag:w,at:[[.04,.02,0],[-.04,.02,0]]}],n);
  K.A.forEach((a,i)=>{a.N.wing[1].rotation.y=Math.PI;a.cx=0;a.cz=0;a.r=3+i;a.h=6+i*.7;a.w=.5+i*.07;a.ph=i*1.7;});return K;}
function zoBirdPose(K,t,dt){for(const a of K.A){const th=a.ph+t*a.w*(a.i%2?1:-1),s=a.i%2?1:-1;a.x=a.cx+Math.cos(th)*a.r;a.z=a.cz+Math.sin(th)*a.r*.7;a.y=a.h+.6*Math.sin(t*.7+a.i);
    a.yaw=Math.atan2(-Math.sin(th)*a.r*s,Math.cos(th)*a.r*.7*s);const f=Math.sin(t*(11+a.i))*.9;a.N.wing[0].rotation.z=f;a.N.wing[1].rotation.z=f;a.N.body.rotation.z=-.3*s;}
  zoKindUpd(K);}

/* ---------- snakes: a tube re-shaped every frame along a moving spine (allocation-free) ---------- */
function zoSnake(g,o){const N=o.n||64,R=8,P=new Float32Array((N+1)*R*3),Nn=new Float32Array((N+1)*R*3),Cc=new Float32Array((N+1)*R*3),idx=[];
  for(let i=0;i<=N;i++){const u=i/N;for(let j=0;j<R;j++){const c=zoC(o.col(u,j/R));Cc.set([c.r,c.g,c.b],(i*R+j)*3);}}
  for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*R+j,b=i*R+(j+1)%R,c=(i+1)*R+j,d=(i+1)*R+(j+1)%R;idx.push(a,c,b,b,c,d);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('normal',new THREE.BufferAttribute(Nn,3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('color',new THREE.BufferAttribute(Cc,3));geo.setIndex(idx);const m=new THREE.Mesh(geo,ZOG.scale);m.frustumCulled=false;g.add(m);
  /* the head: eyes on the sides, a forked tongue that flicks */
  const hb=[];zoPut(hb,ZOG.sph,o.head,0,0,.02,o.r*1.25,o.r*.85,o.r*2.0);[-1,1].forEach(s=>zoPut(hb,ZOG.sphL,'#0e0c08',s*o.r*1.05,o.r*.3,o.r*.9,o.r*.28,o.r*.28,o.r*.28));
  const hd=zoMesh(hb,ZOG.scale,g);hd.frustumCulled=false;const tb=[];zoLimb(tb,'#c0283a',[0,0,0],[0,0,1],.006,.004,5);[-1,1].forEach(s=>zoLimb(tb,'#c0283a',[0,0,1],[s*.25,0,1.35],.004,.003,4));
  const tg=zoMesh(tb,ZOG.glow,hd);tg.position.set(0,-o.r*.2,o.r*2.0);tg.scale.set(o.r*.9,o.r*.9,o.r*1.6);
  return {m,geo,P,Nn,N,R,o,hd,tg,pts:new Float32Array((N+2)*3),k:0,flick:0};}
const zoSp0=new THREE.Vector3(),zoSp1=new THREE.Vector3(),zoSt=new THREE.Vector3(),zoSs=new THREE.Vector3(),zoSn=new THREE.Vector3(),zoUp=new THREE.Vector3(0,1,0);
function zoSnakeUpd(S,t){const N=S.N,R=S.R,P=S.P,Nn=S.Nn,pts=S.pts,o=S.o;for(let i=0;i<=N;i++){o.spine(i/N,t,S,zoSp0);pts[i*3]=zoSp0.x;pts[i*3+1]=zoSp0.y;pts[i*3+2]=zoSp0.z;}
  for(let i=0;i<=N;i++){const a=Math.max(0,i-1),b=Math.min(N,i+1);zoSt.set(pts[b*3]-pts[a*3],pts[b*3+1]-pts[a*3+1],pts[b*3+2]-pts[a*3+2]).normalize();
    zoSs.crossVectors(zoSt,zoUp);if(zoSs.lengthSq()<1e-6)zoSs.set(1,0,0);zoSs.normalize();zoSn.crossVectors(zoSs,zoSt);const u=i/N,r=o.r*(u<.08?.25+.75*u/.08:u>.93?zoL(1,.82,(u-.93)/.07):1)*(o.fat?o.fat(u):1);
    for(let j=0;j<R;j++){const th=j/R*6.2832,c=Math.cos(th),s=Math.sin(th),nx=zoSs.x*c+zoSn.x*s,ny=(zoSs.y*c+zoSn.y*s),nz=zoSs.z*c+zoSn.z*s,k=(i*R+j)*3,fl=s<0?.72:1;
      P[k]=pts[i*3]+nx*r;P[k+1]=pts[i*3+1]+ny*r*fl;P[k+2]=pts[i*3+2]+nz*r;Nn[k]=nx;Nn[k+1]=ny;Nn[k+2]=nz;}}
  S.geo.attributes.position.needsUpdate=true;S.geo.attributes.normal.needsUpdate=true;
  /* head on the last point, looking along the spine */
  const e=N*3,f=(N-2)*3;S.hd.position.set(pts[e],pts[e+1],pts[e+2]);zoV.set(pts[e]-pts[f],pts[e+1]-pts[f+1],pts[e+2]-pts[f+2]);S.hd.rotation.set(0,Math.atan2(zoV.x,zoV.z),0);
  S.hd.rotateX(-Math.atan2(zoV.y,Math.hypot(zoV.x,zoV.z)));const fk=Math.max(0,Math.sin(t*9))*(S.flick>0?1:.25*Math.max(0,Math.sin(t*.9+o.r*50)));S.tg.scale.z=o.r*1.6*(.05+fk);S.tg.visible=fk>.05;}

/* =====================================================================
   TEXTURES (painted once on canvases)
   ===================================================================== */
function zoSkyTex(){return cvs(64,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#3d7fd2');g.addColorStop(.36,'#8bbcec');g.addColorStop(.5,'#dcebf5');g.addColorStop(.56,'#c9d9c4');g.addColorStop(1,'#9fb08f');c.fillStyle=g;c.fillRect(0,0,w,h);
  const r=zoRng(9);for(let i=0;i<26;i++){const x=r()*w,y=h*(.18+r()*.26),s=4+r()*10;c.fillStyle='rgba(255,255,255,'+(.25+r()*.35)+')';c.beginPath();c.ellipse(x,y,s*2,s*.7,0,0,6.283);c.fill();}});}
function zoGrassTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#5f8a3c';c.fillRect(0,0,w,h);const r=zoRng(4);for(let i=0;i<5200;i++){c.fillStyle=['#6f9a45','#567f34','#7aa64e','#4d7330','#86ad58'][(r()*5)|0];c.fillRect(r()*w,r()*h,1+r()*2,2+r()*4);}
  for(let i=0;i<40;i++){c.fillStyle='rgba(90,70,30,.12)';c.beginPath();c.arc(r()*w,r()*h,6+r()*14,0,6.283);c.fill();}});}
function zoDryTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#a8925e';c.fillRect(0,0,w,h);const r=zoRng(14);for(let i=0;i<5000;i++){c.fillStyle=['#b9a36c','#998350','#8c9a52','#c2ae78','#7f8a48'][(r()*5)|0];c.fillRect(r()*w,r()*h,1+r()*2,2+r()*4);}});}
function zoPathTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#9d978c';c.fillRect(0,0,w,h);zoNoise(c,w,h,9000,.14,6);const r=zoRng(2);c.strokeStyle='rgba(40,36,30,.25)';c.lineWidth=1;for(let i=0;i<6;i++){c.beginPath();let x=r()*w,y=r()*h;c.moveTo(x,y);for(let k=0;k<6;k++){x+=r()*30-15;y+=r()*30-15;c.lineTo(x,y);}c.stroke();}});}
function zoLotTex(){return cvs(512,512,(c,w,h)=>{c.fillStyle='#4a4b4d';c.fillRect(0,0,w,h);zoNoise(c,w,h,16000,.12,8);c.fillStyle='#e9e6dc';
  /* stalls: two rows of white lines across the lot (the lot is 30 m x 24 m: 17 px per metre) */
  for(let i=0;i<10;i++){const x=12+i*50;c.fillRect(x,20,4,90);c.fillRect(x,402,4,90);}c.fillStyle='#d8b13a';for(let x=20;x<w;x+=40)c.fillRect(x,254,22,4);});}
function zoStoneTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#6c6258';c.fillRect(0,0,w,h);const r=zoRng(31);for(let i=0;i<240;i++){const x=r()*w,y=r()*h,s=6+r()*18;c.fillStyle=['#7d7266','#5d544b','#8b7e70','#6f665c','#4f4740'][(r()*5)|0];c.beginPath();c.ellipse(x,y,s,s*.7,r()*3,0,6.283);c.fill();}
  /* Roxbury puddingstone: pebbles set in the rock */
  for(let i=0;i<500;i++){c.fillStyle=['#a89a86','#8a7a6a','#c2b49a','#5a4f45'][(r()*4)|0];c.beginPath();c.arc(r()*w,r()*h,1+r()*3,0,6.283);c.fill();}});}
function zoBrickTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#7a6a5e';c.fillRect(0,0,w,h);const r=zoRng(9);for(let j=0;j<16;j++)for(let i=-1;i<9;i++){const x=i*32+(j%2)*16,y=j*16;c.fillStyle=['#8a4a36','#7c3f2e','#94523c','#6e3a2a'][(r()*4)|0];c.fillRect(x+1,y+1,30,14);}});}
function zoWoodTex(col){return cvs(128,256,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);const r=zoRng(12);for(let i=0;i<90;i++){c.fillStyle='rgba(0,0,0,'+(r()*.18)+')';c.fillRect(r()*w,0,1+r()*2,h);}for(let x=0;x<w;x+=32){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x,0,2,h);}});}
function zoFloorTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#a39a86';c.fillRect(0,0,w,h);zoNoise(c,w,h,7000,.12,3);c.strokeStyle='rgba(60,50,40,.3)';c.lineWidth=2;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(0,i*64);c.lineTo(w,i*64);c.stroke();c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,h);c.stroke();}});}
function zoMulchTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#5a4230';c.fillRect(0,0,w,h);const r=zoRng(23);for(let i=0;i<2600;i++){c.fillStyle=['#6e5238','#4a3626','#7c5e40','#3e2c1e','#4f6a34'][(r()*5)|0];c.save();c.translate(r()*w,r()*h);c.rotate(r()*3);c.fillRect(-4,-1,8,2);c.restore();}});}
function zoDomeTex(){return cvs(512,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fbfdf8');g.addColorStop(1,'#d7e0d0');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.strokeStyle='rgba(120,130,120,.55)';c.lineWidth=3;for(let x=0;x<w;x+=32){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}c.strokeStyle='rgba(140,150,140,.35)';c.lineWidth=2;for(let y=24;y<h;y+=46){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}});}
function zoFallTex(){return cvs(64,256,(c,w,h)=>{c.clearRect(0,0,w,h);const r=zoRng(5);for(let i=0;i<70;i++){const x=r()*w,y=r()*h,l=20+r()*70;const g=c.createLinearGradient(0,y,0,y+l);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,'+(.4+r()*.5)+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x,y,1.5+r()*3,l);c.fillRect(x,y-h,1.5+r()*3,l);}});}
function zoWaterTex(){return cvs(256,256,(c,w,h)=>{c.fillStyle='#3f7d86';c.fillRect(0,0,w,h);const r=zoRng(21);for(let i=0;i<600;i++){const x=r()*w,y=r()*h,l=6+r()*20;c.strokeStyle=r()<.5?'rgba(255,255,255,.18)':'rgba(10,40,50,.2)';c.lineWidth=1+r()*1.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-3,x+l,y);c.stroke();}});}
function zoDotTex(){return cvs(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,240,180,.9)');g.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});}
function zoMistTex(){return cvs(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});}
function zoBubTex(){return cvs(64,64,c=>{c.strokeStyle='rgba(235,250,255,.95)';c.lineWidth=5;c.beginPath();c.arc(32,32,22,0,6.283);c.stroke();c.fillStyle='rgba(220,245,255,.25)';c.beginPath();c.arc(32,32,20,0,6.283);c.fill();});}
function zoBlobTex(){return cvs(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});}
function zoGlassTex(){return cvs(128,128,(c,w,h)=>{c.fillStyle='rgba(200,230,240,.10)';c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(20,0);c.lineTo(44,0);c.lineTo(10,h);c.lineTo(-14,h);c.fill();c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.moveTo(60,0);c.lineTo(70,0);c.lineTo(36,h);c.lineTo(26,h);c.fill();});}
/* a brown park sign: picture + words (ours, no logos) */
function zoSignTex(e,t,sub){return cvs(512,256,(c,w,h)=>{c.fillStyle='#5a3a22';c.fillRect(0,0,w,h);c.strokeStyle='#e8dcc0';c.lineWidth=8;rr(c,10,10,w-20,h-20,18);c.stroke();
  c.font='110px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(e,w*.18,h*.5+6);c.fillStyle='#f4ead2';c.textAlign='left';let f=64;c.font='800 '+f+'px Georgia,serif';while(c.measureText(t).width>w*.62&&f>24){f-=2;c.font='800 '+f+'px Georgia,serif';}
  c.fillText(t,w*.33,sub?h*.4:h*.52);if(sub){c.font='600 32px Georgia,serif';c.fillStyle='#d9c9a2';c.fillText(sub,w*.33,h*.72);}});}
/* the zoo's big arch sign at the gate */
function zoGateTex(){return cvs(1024,192,(c,w,h)=>{c.fillStyle='#1f4a33';c.fillRect(0,0,w,h);c.strokeStyle='#e7c766';c.lineWidth=8;rr(c,8,8,w-16,h-16,26);c.stroke();c.fillStyle='#f6eed6';c.font='800 92px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText('FRANKLIN PARK ZOO',w*.53,h*.53);c.font='92px sans-serif';c.fillText('🦒',w*.07,h*.53);c.fillText('🦍',w*.94,h*.53);});}
/* the hippo size sign: a big river hippo, a little pygmy hippo and a child, side by side */
function zoSizeTex(){return cvs(512,320,(c,w,h)=>{c.fillStyle='#efe6cf';c.fillRect(0,0,w,h);c.strokeStyle='#5a3a22';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10);c.fillStyle='#2a2a2a';c.font='800 34px Georgia,serif';c.textAlign='center';c.fillText('BIG HIPPO   ·   SMALL HIPPO',w/2,46);
  const hip=(x,y,s,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,90*s,50*s,0,0,6.283);c.fill();c.beginPath();c.ellipse(x+86*s,y-8*s,42*s,32*s,0,0,6.283);c.fill();for(const d of[-55,-25,30,60])c.fillRect(x+d*s-10*s,y+30*s,20*s,40*s);c.beginPath();c.arc(x+100*s,y-36*s,8*s,0,6.283);c.fill();};
  hip(150,190,1.25,'#6a5f63');hip(390,232,.55,'#8a6f6a');c.fillStyle='#3a6ea8';c.beginPath();c.arc(460,186,11,0,6.283);c.fill();c.fillRect(452,198,16,36);c.fillRect(450,234,8,26);c.fillRect(462,234,8,26);
  c.fillStyle='#5a3a22';c.fillRect(20,h-34,w-40,4);});}
/* the snake house wall and the terrarium backs */
function zoTerrTex(col,leaf){return cvs(256,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,col);g.addColorStop(1,'#2a2418');c.fillStyle=g;c.fillRect(0,0,w,h);const r=zoRng(leaf?7:3);
  for(let i=0;i<60;i++){c.fillStyle=leaf?['#2f7a34','#3f9a3a','#236a2a'][(r()*3)|0]:['#6a5a44','#7a6a50','#5a4a36'][(r()*3)|0];c.beginPath();c.ellipse(r()*w,h*(.3+r()*.7),6+r()*14,3+r()*6,r()*3,0,6.283);c.fill();}});}
/* the picture map board (also drawn as the HTML map): park green, winding paths, the dome in the middle */
function zoMapPaint(c,w,h){c.fillStyle='#8fc06a';c.fillRect(0,0,w,h);const r=zoRng(3);for(let i=0;i<70;i++){c.fillStyle='rgba(40,100,40,.35)';c.beginPath();c.arc(r()*w,r()*h,(6+r()*14)*w/600,0,6.283);c.fill();}
  c.strokeStyle='#f2e6c8';c.lineCap='round';c.lineWidth=w*.026;c.beginPath();const P=(x,y)=>[x*w/100,y*h/100];
  const ln=pts=>{c.beginPath();pts.forEach((p,i)=>{const q=P(p[0],p[1]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);});c.stroke();};
  ln([[50,97],[50,80],[30,80],[16,62],[14,30],[22,14],[50,10],[78,14],[86,40],[84,64],[64,80],[50,80]]);ln([[50,80],[48,64],[48,30]]);ln([[30,80],[31,52]]);ln([[64,80],[64,50]]);
  c.fillStyle='#e8efe3';c.strokeStyle='#7a8a76';c.lineWidth=w*.006;const d=P(48,48);c.beginPath();c.ellipse(d[0],d[1],w*.2,h*.24,0,0,6.283);c.fill();c.stroke();
  c.fillStyle='#3a5a2a';c.font='800 '+(w*.03|0)+'px Georgia,serif';c.textAlign='center';c.fillText('TROPICAL FOREST',d[0],d[1]-h*.17);c.fillStyle='#5a3a22';c.fillText('ENTRANCE',w*.5,h*.99);
  c.fillStyle='#c9d6e6';const b=P(50,24);c.fillRect(b[0]-w*.06,b[1]-h*.05,w*.12,h*.07);c.fillStyle='#3a4a6a';c.font='700 '+(w*.022|0)+'px Georgia,serif';c.fillText("BIRD'S WORLD",b[0],b[1]-h*.005);}
function zoMapTex(){return cvs(1024,640,(c,w,h)=>{zoMapPaint(c,w,h);c.font=(w*.06|0)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
  ZOEX.forEach(e=>{const x=e[3]*w/100,y=e[4]*h/100;c.fillStyle='#fffdf4';c.beginPath();c.arc(x,y,w*.045,0,6.283);c.fill();c.strokeStyle='#5a3a22';c.lineWidth=4;c.stroke();c.fillStyle='#000';c.fillText(e[1].charAt(0)==='<'?'🐜':e[1],x,y+4);});
  c.fillStyle='#e23d3d';c.beginPath();c.arc(w*.5,h*.9,w*.018,0,6.283);c.fill();c.fillStyle='#fff';c.font='800 '+(w*.02|0)+'px Arial';c.fillText('YOU',w*.5,h*.9+1);});}

/* =====================================================================
   SCENERY BUILDING BLOCKS (instanced where there are many)
   ===================================================================== */
const zoDm=new THREE.Object3D(),zoCol=new THREE.Color();
/* big old park trees: a trunk with two big limbs and a crown of leafy blobs (all instanced: 3 draw calls) */
function zoTrees(g,list,o){o=o||{};const n=list.length,trunk=new THREE.InstancedMesh(zoTpk(.55,1,8),zoStd({color:zoC(o.bark||'#5a4a3c'),roughness:1}),n*3),r=zoRng(o.seed||7);
  const ico=new THREE.IcosahedronGeometry(1,1),p=ico.attributes.position,nm=ico.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.85+zoH(Math.round(x*9),Math.round(y*9),Math.round(z*9))*.3;nm.setXYZ(i,x,y,z);p.setXYZ(i,x*k,y*k,z*k);}/* soft, round leaf clumps: normals stay those of the sphere */
  const nb=o.blobs||5,crown=new THREE.InstancedMesh(ico,zoStd({color:0xffffff,roughness:.95}),n*nb);
  list.forEach((t,i)=>{const s=t[2]||1,h=(o.h||7)*s,x=t[0],z=t[1],y=o.y||0;zoDm.rotation.set(0,0,0);zoDm.scale.set(.5*s*(o.tw||1),h,.5*s*(o.tw||1));zoDm.position.set(x,y+h/2,z);zoDm.updateMatrix();trunk.setMatrixAt(i*3,zoDm.matrix);
    for(let k=1;k<3;k++){const a=r()*6.28,l=h*.55;zoDm.scale.set(.28*s,l,.28*s);zoDm.rotation.set(Math.cos(a)*.7,0,Math.sin(a)*.7);zoDm.position.set(x+Math.sin(a)*.0,y+h*.75+l*.35,z);zoDm.updateMatrix();trunk.setMatrixAt(i*3+k,zoDm.matrix);}
    for(let k=0;k<nb;k++){const a=k/nb*6.28+r(),R=(o.cr||3.6)*s;zoDm.rotation.set(r()*3,r()*3,0);const fl=o.flat||1;zoDm.scale.set(R*(.7+r()*.4),R*(.55+r()*.3)*fl,R*(.7+r()*.4));
      zoDm.position.set(x+Math.cos(a)*R*(k?.8:0),y+h+R*(k?.2+r()*.5:.7)*fl,z+Math.sin(a)*R*(k?.8:0));zoDm.updateMatrix();crown.setMatrixAt(i*nb+k,zoDm.matrix);
      crown.setColorAt(i*nb+k,zoCol.copy(zoC((o.leaf||['#3f7a32','#4c8a3a','#2f6a2a','#5a9440'])[(r()*(o.leaf?o.leaf.length:4))|0])));}});
  g.add(trunk,crown);return [trunk,crown];}
/* a fence along a polyline: posts every step, rails between them (2 draw calls) */
function zoFence(g,pts,o){o=o||{};const step=o.step||2,P=[],R=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/step));
    for(let k=0;k<n;k++){const u=k/n,v=(k+1)/n;P.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]);R.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v]);}}
  P.push(pts[pts.length-1]);const h=o.h||1.2,y=o.y||0,rails=o.rails||[.45,.95],mat=zoStd({color:zoC(o.col||'#7a5a3c'),roughness:.9,metalness:o.metal?.6:0});
  const pm=new THREE.InstancedMesh(o.round?zoTpk(1,1,8):ZOG.box,mat,P.length),rm=new THREE.InstancedMesh(ZOG.box,mat,R.length*rails.length);
  P.forEach((p,i)=>{zoDm.rotation.set(0,0,0);zoDm.scale.set(o.pw||.12,h,o.pw||.12);zoDm.position.set(p[0],y+h/2,p[1]);zoDm.updateMatrix();pm.setMatrixAt(i,zoDm.matrix);});
  R.forEach((q,i)=>rails.forEach((ry,j)=>{const L=Math.hypot(q[2]-q[0],q[3]-q[1]);zoDm.rotation.set(0,Math.atan2(q[2]-q[0],q[3]-q[1]),0);zoDm.scale.set(o.rw||.06,o.rh||.1,L);zoDm.position.set((q[0]+q[2])/2,y+ry*h,(q[1]+q[3])/2);zoDm.updateMatrix();rm.setMatrixAt(i*rails.length+j,zoDm.matrix);}));
  g.add(pm,rm);return [pm,rm];}
/* rocks: lumpy, instanced */
function zoRockGeo(seed){const g=ZOG.ico.clone(),p=g.attributes.position,r=zoRng(seed||3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.78+zoH(x*2.1+seed,y*2.1,z*2.1)*.44;p.setXYZ(i,x*k,y*k*(y<0?.4:1),z*k);}g.computeVertexNormals();return g;}
function zoRocks(g,list,col,seed){const m=new THREE.InstancedMesh(zoRockGeo(seed||5),zoStd({color:zoC(col||'#8a8276'),roughness:.95,flatShading:true}),list.length),r=zoRng(seed||5);
  list.forEach((q,i)=>{zoDm.rotation.set(0,r()*6,0);zoDm.scale.set(q[3],q[4],q[5]||q[3]);zoDm.position.set(q[0],q[1],q[2]);zoDm.updateMatrix();m.setMatrixAt(i,zoDm.matrix);});g.add(m);return m;}
/* tufts of tall grass or ferns: thin cones in a clump (one draw call) */
function zoTufts(g,list,col,h,seed){const r=zoRng(seed||11),n=list.length*5,m=new THREE.InstancedMesh(new THREE.ConeGeometry(.05,1,4),zoStd({color:0xffffff,roughness:1}),n);
  list.forEach((p,i)=>{for(let k=0;k<5;k++){zoDm.rotation.set((r()-.5)*.7,r()*3,(r()-.5)*.7);const s=(h||.8)*(.6+r()*.6);zoDm.scale.set(1+r(),s,1+r());zoDm.position.set(p[0]+(r()-.5)*.3,p[1]+s/2,p[2]+(r()-.5)*.3);zoDm.updateMatrix();m.setMatrixAt(i*5+k,zoDm.matrix);m.setColorAt(i*5+k,zoCol.copy(zoC(col[(r()*col.length)|0])));}});g.add(m);return m;}
/* a slab: a box whose top is at y (anything standing on it stands at y) */
function zoSlab(g,mat,x0,x1,z0,z1,y,d){const D=d||.3;return box(x1-x0,D,z1-z0,mat,(x0+x1)/2,y-D/2,(z0+z1)/2,g);}
function zoDisc(g,mat,x,z,r,y,d,seg){const D=d||.3,m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,D,seg||40),mat);m.position.set(x,y-D/2,z);g.add(m);return m;}
function zoMat(t,rx,ry,o){if(rx)rep(t,rx,ry);return zoStd(Object.assign({map:t},o||{}));}
/* a sign on a post */
function zoSign(g,x,z,ry,e,t,sub,y){const G=new THREE.Group();G.position.set(x,y||0,z);G.rotation.y=ry;g.add(G);const pm=M('#4a3220',{roughness:.9});[-.8,.8].forEach(px=>box(.12,1.6,.12,pm,px,.8,0,G));const mt=new THREE.MeshBasicMaterial({map:zoSignTex(e,t,sub)});
  /* the words are painted on the board's own faces: nothing floats a hair in front of it */
  const bd=new THREE.Mesh(ZOG.box,[pm,pm,pm,pm,mt,mt]);bd.scale.set(2.0,1.0,.1);bd.position.set(0,1.75,0);G.add(bd);return G;}
/* a bench and a lamp post */
function zoBench(g,x,z,ry,y){const G=new THREE.Group();G.position.set(x,y||0,z);G.rotation.y=ry;g.add(G);const w=M('#6a4a2c',{roughness:.85}),ir=M('#2a2e2a',{metalness:.6,roughness:.5});
  [-.7,.7].forEach(px=>{box(.06,.45,.5,ir,px,.22,0,G);box(.06,.5,.06,ir,px,.7,-.22,G);});for(let i=0;i<3;i++)box(1.6,.04,.12,w,0,.46,-.16+i*.15,G);for(let i=0;i<2;i++)box(1.6,.1,.04,w,0,.68+i*.17,-.25,G);}
function zoLamp(g,x,z,y){const ir=M('#23302a',{metalness:.6,roughness:.5});cyl(.06,.09,3.4,ir,x,(y||0)+1.7,z,g,8);const l=new THREE.Mesh(new THREE.SphereGeometry(.2,12,8),new THREE.MeshBasicMaterial({color:zoC('#fff3d0')}));l.position.set(x,(y||0)+3.55,z);g.add(l);cyl(.24,.1,.12,ir,x,(y||0)+3.74,z,g,8);}
/* the sky dome and a ring of far woods for an outdoor place */
function zoOutdoor(W,g,cx,cz,o){o=o||{};zoDisc(g,W.grassM,cx,cz,120,-.12,.3,48);
  const L=[],r=zoRng(o.seed||3);for(let i=0;i<(o.n||46);i++){const a=i/(o.n||46)*6.283+r()*.1,R=(o.r0||40)+r()*30,x=cx+Math.cos(a)*R,z=cz+Math.sin(a)*R;if(o.skip&&o.skip(x,z))continue;L.push([x,z,.8+r()*.6]);}
  if(o.extra)o.extra.forEach(q=>L.push(q));zoTrees(g,L,{seed:o.seed||3,y:-.12});}

/* =====================================================================
   PLACES
   ===================================================================== */
/* our black minivan (just the outside: it parks and the family hops out) */
function zoVanGeo(){const b=[],bk='#121315',gl='#1d2630',tr='#2a2c30';
  zoPut(b,ZOG.box,bk,0,.78,0,1.96,.92,5.0);zoPut(b,ZOG.box,bk,0,1.5,-.35,1.86,.6,3.9);zoPut(b,ZOG.box,gl,0,1.52,-.35,1.9,.46,3.6);
  zoPut(b,ZOG.box,gl,0,1.42,1.82,1.8,.5,.5,-.95,0,0);zoPut(b,ZOG.box,bk,0,1.82,-.4,1.8,.08,3.8);zoPut(b,ZOG.box,bk,0,1.05,2.2,1.9,.3,.75,.25,0,0);
  zoPut(b,ZOG.box,tr,0,.42,0,2.0,.2,5.08);zoPut(b,ZOG.box,'#c9ccd0',0,.62,2.56,1.6,.12,.12);
  [-1,1].forEach(s=>{zoPut(b,ZOG.box,'#f4f1e2',s*.72,.98,2.53,.36,.16,.12);zoPut(b,ZOG.box,'#b3201c',s*.82,1.05,-2.53,.22,.36,.12);zoPut(b,ZOG.box,bk,s*1.0,1.3,1.35,.12,.1,.18);
    [-1.62,1.62].forEach(z=>{zoPut(b,ZOG.cyl,'#141414',s*.88,.36,z,.36,.24,.36,0,0,Math.PI/2);zoPut(b,ZOG.cyl,'#a8acb2',s*.99,.36,z,.2,.04,.2,0,0,Math.PI/2);});});
  return b;}
/* parked cars in the lot, baked into one mesh */
function zoCars(g,list){const b=[];list.forEach(q=>{const[x,z,ry,col]=q,c=Math.cos(ry),s=Math.sin(ry),P=(lx,ly,lz,sx,sy,sz,cl,rz)=>zoPut(b,ZOG.box,cl,x+lx*c+lz*s,ly,z-lx*s+lz*c,sx,sy,sz,0,ry,rz||0);
    P(0,.7,0,1.8,.6,4.4,col);P(0,1.2,-.2,1.66,.5,2.4,'#24303a');P(0,1.47,-.2,1.6,.06,2.2,col);[-1,1].forEach(sd=>[-1.4,1.4].forEach(zz=>{zoPut(b,ZOG.cyl,'#151515',x+sd*.82*c+zz*s,.34,z-sd*.82*s+zz*c,.34,.2,.34,0,ry,Math.PI/2);}));});
  return zoMesh(b,ZOG.lit,g);}
function zoBuildLot(W){const g=W.areas.lot=new THREE.Group();W.scene.add(g);
  zoOutdoor(W,g,6,4,{seed:4,r0:42,skip:(x,z)=>false,extra:[[-38,-12,1.5],[2,-16,1.6],[30,-20,1.4],[50,-8,1.5],[52,18,1.6],[32,26,1.3],[-6,30,1.5],[-38,30,1.4],[14,-26,1.3],[44,30,1.2],[60,4,1.5]]});
  zoSlab(g,zoMat(zoLotTex()),-32,0,-4,20,0);zoSlab(g,W.pathM,0,23,1.5,6.5,0);zoSlab(g,W.pathM2,23,45,-6,14,0);
  /* Roxbury puddingstone walls around the lot, like the old walls of Franklin Park */
  const sm=zoMat(zoStoneTex(),6,1);box(32,.9,.7,sm,-16,.45,-4.6,g);box(32,.9,.7,sm,-16,.45,20.6,g);box(.7,.9,24.5,sm,-32.6,.45,8,g);
  /* the zoo fence and the gate */
  zoFence(g,[[21,-30],[21,.6]],{h:2.2,col:'#22352a',metal:1,round:1,pw:.07,step:.35,rails:[.08,.95],rw:.06,rh:.06});zoFence(g,[[21,7.4],[21,34]],{h:2.2,col:'#22352a',metal:1,round:1,pw:.07,step:.35,rails:[.08,.95],rw:.06,rh:.06});
  const bm=zoMat(zoBrickTex(),1,2);[[.1],[7.9]].forEach(q=>{box(1.2,3.6,1.2,bm,21,1.8,q[0],g);box(1.5,.3,1.5,M('#b9ad98'),21,3.75,q[0],g);});
  {const gt=new THREE.MeshBasicMaterial({map:zoGateTex()}),gm=M('#1f4a33',{roughness:.6});const bd=new THREE.Mesh(ZOG.box,[gm,gm,gm,gm,gm,gm]);bd.scale.set(.5,1.5,9.4);bd.position.set(21,4.75,4);g.add(bd);
    /* the words are on the faces that look along the path (both ways) */
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(8.6,1.6),gt);sg.position.set(20.72,4.75,4);sg.rotation.y=-Math.PI/2;g.add(sg);const sg2=sg.clone();sg2.position.x=21.28;sg2.rotation.y=Math.PI/2;g.add(sg2);bd.scale.z=9.4;bd.scale.x=.3;}
  /* the ticket booth beside the path, its window facing the path */
  {const wt=cvs(256,256,(c,w,h)=>{c.fillStyle='#8a4a36';c.fillRect(0,0,w,h);zoNoise(c,w,h,2000,.15,3);c.fillStyle='#e9e2d0';c.fillRect(40,60,176,120);c.fillStyle='#2a3a48';c.fillRect(50,70,156,100);c.fillStyle='rgba(255,255,255,.2)';c.fillRect(60,74,30,92);
      c.fillStyle='#1f4a33';c.fillRect(30,14,196,38);c.fillStyle='#f6eed6';c.font='800 30px Georgia,serif';c.textAlign='center';c.fillText('TICKETS',128,44);c.fillStyle='#e9e2d0';c.fillRect(40,180,176,14);}),
      bw=zoMat(zoBrickTex(),1,1),fm=zoStd({map:wt});const bx=new THREE.Mesh(ZOG.box,[bw,bw,bw,bw,fm,bw]);bx.scale.set(3,2.8,2.4);bx.position.set(15.5,1.4,-1.4);g.add(bx);
    const rf=new THREE.Mesh(new THREE.ConeGeometry(2.6,1.2,4),M('#2e4a3a',{roughness:.7}));rf.position.set(15.5,3.4,-1.4);rf.rotation.y=Math.PI/4;g.add(rf);}
  /* the plaza: the big picture map, benches, lamps, flower beds */
  {const G=new THREE.Group();G.position.set(33,0,-4.2);g.add(G);const pm=M('#4a3220',{roughness:.9}),mt=zoStd({map:zoMapTex(),roughness:.7});
    [-2.4,2.4].forEach(x=>box(.18,3.6,.18,pm,x,1.8,0,G));const bd=new THREE.Mesh(ZOG.box,[pm,pm,pm,pm,mt,pm]);bd.scale.set(4.6,2.9,.16);bd.position.set(0,2.15,0);G.add(bd);
    const rf=box(5.2,.14,.7,pm,0,3.75,0,G);rf.rotation.x=.12;}
  zoBench(g,27,-1,Math.PI/2);zoBench(g,39,-1,-Math.PI/2);zoBench(g,40,10,-Math.PI/2);zoLamp(g,25,-4.5);zoLamp(g,41,-4.5);zoLamp(g,25,12.5);zoLamp(g,41,12.5);zoLamp(g,10,0.8);
  {const fm=zoMat(zoMulchTex(),2,1);[[28,13],[38,13]].forEach(q=>{zoSlab(g,fm,q[0]-2.5,q[0]+2.5,q[1]-.6,q[1]+.6,.45,.45);});const fl=[];for(let i=0;i<40;i++)fl.push([25.6+((i*37)%10)*.48+(i>19?10:0),.45,12.5+((i*13)%5)*.22]);
    zoTufts(g,fl,['#e23d6a','#ffd23f','#ff8a2a','#b45ae0','#ffffff'],.35,4);}
  zoCars(g,[[-28,0,0,'#a8adb4'],[-22,0,0,'#7a1f1f'],[-16,16,Math.PI,'#2d5fa8'],[-4,0,0,'#e9e9e6'],[-25,16,Math.PI,'#3a5a3a'],[-7,16,Math.PI,'#5a5a60']]);
  const van=new THREE.Group();zoMesh(zoVanGeo(),zoStd({vertexColors:true,roughness:.32,metalness:.45}),van);g.add(van);W.van=van;van.position.set(-12,0,8.4);van.rotation.y=Math.PI/2;
  const grass=[];for(let i=0;i<90;i++){const r=zoRng(70+i),a=r()*6.283,R=12+r()*30;const x=33+Math.cos(a)*R,z=4+Math.sin(a)*R;if(x>-33&&x<46&&z>-7&&z<21)continue;grass.push([x,-.12,z]);}zoTufts(g,grass,['#4a7a30','#5a8a3a','#3f6a2a'],.45,9);}

/* inside the Tropical Forest: the dome over gorillas, the hippo, the anteater, the snake wall, a waterfall */
function zoBuildTrop(W){const g=W.areas.trop=new THREE.Group();W.scene.add(g);const X=ZOTX;
  zoDisc(g,zoMat(zoFloorTex(),12,12),X,0,31,0,.3,56);
  {const dm=new THREE.Mesh(new THREE.SphereGeometry(32,48,14,0,6.2832,0,Math.PI/2),new THREE.MeshBasicMaterial({map:rep(zoDomeTex(),6,1),side:THREE.BackSide,fog:false}));dm.scale.y=.56;dm.position.set(X,0,0);g.add(dm);
    const wl=new THREE.Mesh(new THREE.CylinderGeometry(31.5,31.5,2.4,56,1,true),zoMat(zoStoneTex(),20,1,{side:THREE.BackSide}));wl.position.set(X,1.2,0);g.add(wl);
    box(4,3.4,.6,M('#2a2420'),X,1.7,30.8,g);}
  const grassM=W.grassM,mulch=zoMat(zoMulchTex(),4,4),rock='#8c8070';
  /* gorillas (north): a grassy hill behind a tall glass window, rock walls, a big tree, logs */
  zoSlab(g,zoMat(zoGrassTex(),6,4),X-14,X+14,-26,-8.6,.35,.3);
  zoRocks(g,[[X-11,.3,-26,4,3.2,2.4],[X-5,.3,-27,4.5,4,2.4],[X+2,.3,-26.5,4,3.6,2.4],[X+8,.3,-25.5,4.2,3,2.4],[X+12.5,.3,-22,2.5,2.6,4],[X-13,.3,-20,2.5,2.8,4],
    [X-10,0,-8.6,2.6,3.0,1.2],[X-7.4,0,-8.5,1.6,2.6,1.0],[X+7.4,0,-8.5,1.6,2.6,1.0],[X+10,0,-8.6,2.6,3.0,1.2],[X+12.6,0,-10,1.6,2.4,2],[X-12.6,0,-10,1.6,2.4,2]],rock,17);
  zoTrees(g,[[X-6,-19,1.0],[X+9,-17,.8]],{seed:9,h:5,y:.35,cr:2.6,leaf:['#3f8a32','#2f7a2a','#4f9a3a']});
  {const lm=M('#5a4430',{roughness:1});const l1=cyl(.25,.3,5,lm,X+2,.6,-15,g,10);l1.rotation.z=Math.PI/2;l1.rotation.y=.4;const l2=cyl(.2,.25,3.6,lm,X-3,1.2,-13.5,g,10);l2.rotation.z=1.2;}
  zoTufts(g,Array.from({length:30},(_,i)=>[X-12+((i*7)%24),.35,-24+((i*5)%14)]),['#5a8a3a','#7a9a3a','#4a7a2a'],.55,5);
  {const gm=new THREE.MeshBasicMaterial({map:zoGlassTex(),transparent:true,depthWrite:false,side:THREE.DoubleSide});const gl=zoPlane(g,gm,12.6,3.2,X,1.6,-8.4);gl.renderOrder=6;W.glass=[gl];
    box(12.8,.3,.4,M('#3a3430'),X,.15,-8.2,g);box(12.8,.2,.3,M('#3a3430'),X,3.3,-8.4,g);}
  /* pygmy hippo (east): a deep pool behind glass (we see under the water), a sandy bank with a ramp */
  {const sd=zoMat(zoDryTex(),3,3),cm=M('#7a7468',{roughness:.9});zoSlab(g,cm,X+8.2,X+16,-1,11,.12,.12);zoSlab(g,sd,X+16,X+24,-3,13,1.05,1.05);
    const rp=box(3.3,.25,5,sd,X+14.5,.48,5,g);rp.rotation.z=.3;box(8.2,1.4,.5,cm,X+12.1,.7,-1.25,g);box(8.2,1.4,.5,cm,X+12.1,.7,11.25,g);
    W.hipW=new THREE.Mesh(new THREE.PlaneGeometry(8,12),new THREE.MeshStandardMaterial({map:rep(zoWaterTex(),2,3),color:zoC('#9fd0d6'),transparent:true,opacity:.55,depthWrite:false,roughness:.15,side:THREE.DoubleSide}));
    W.hipW.rotation.x=-Math.PI/2;W.hipW.position.set(X+12.1,.95,5);W.hipW.renderOrder=4;g.add(W.hipW);
    const tint=zoPlane(g,new THREE.MeshBasicMaterial({color:zoC('#2f7f8a'),transparent:true,opacity:.26,depthWrite:false}),12,.83,X+8.15,.535,5,0,-Math.PI/2);tint.renderOrder=3;
    const gm=new THREE.MeshBasicMaterial({map:zoGlassTex(),transparent:true,depthWrite:false,side:THREE.DoubleSide});const gl=zoPlane(g,gm,12.4,1.7,X+7.8,.85,5,0,Math.PI/2);gl.renderOrder=6;W.glass.push(gl);
    box(.3,.2,12.4,M('#3a3430'),X+7.8,1.75,5,g);
    zoRocks(g,[[X+23,1,-2,2,1.8,2],[X+23.5,1,4,2.4,2.2,2],[X+22.6,1,10,2,2,2],[X+19,1,12.8,2,1.4,1.2]],rock,23);
    zoTrees(g,[[X+21,8,.7],[X+20,-1,.6]],{seed:13,h:3.6,y:1.05,cr:1.9,leaf:['#3f8a32','#2f7a2a']});
    /* the sign: big river hippo and little pygmy hippo */
    const sg=new THREE.Group();sg.position.set(X+7.0,0,-2.6);sg.rotation.y=-Math.PI/2+.5;g.add(sg);const pm=M('#4a3220');[-.7,.7].forEach(x=>box(.1,1.1,.1,pm,x,.55,0,sg));
    const sm=zoStd({map:zoSizeTex()});const bd=new THREE.Mesh(ZOG.box,[pm,pm,pm,pm,sm,pm]);bd.scale.set(1.6,1.0,.08);bd.position.set(0,1.45,0);sg.add(bd);W.sizeSign=sg;}
  /* giant anteater (west): mulch, a termite mound, a log, a low wall with glass on top */
  {zoSlab(g,mulch,X-18,X-6.2,-3,11,.35,.3);box(.4,.6,14.2,M('#6a5e50'),X-6.0,.3,4,g);
    const gm=new THREE.MeshBasicMaterial({map:zoGlassTex(),transparent:true,depthWrite:false,side:THREE.DoubleSide});const gl=zoPlane(g,gm,14,1.2,X-6.0,1.2,4,0,Math.PI/2);gl.renderOrder=6;W.glass.push(gl);
    const mt=new THREE.Mesh(new THREE.ConeGeometry(1.0,2.0,10,3),M('#9a6a3e',{roughness:1,flatShading:true}));mt.position.set(X-13.5,1.35,1.5);g.add(mt);W.mound=mt;
    const lg=cyl(.3,.35,3.4,M('#5a4430'),X-14,.6,7.5,g,10);lg.rotation.z=Math.PI/2;lg.rotation.y=.5;
    zoRocks(g,[[X-17,.3,-2,1.6,1.4,1.6],[X-17.4,.3,9.5,1.4,1.2,1.4]],rock,29);
    zoTufts(g,Array.from({length:22},(_,i)=>[X-17+((i*5)%10),.35,-2.5+((i*7)%13)]),['#3f8a32','#5a9a3a','#2f6a2a'],.7,6);}
  /* the snake wall (south, facing the middle): three lit terrariums behind glass, names painted above */
  {const Z=13,wm=M('#3a3a36',{roughness:.9}),lab=cvs(1024,128,(c,w,h)=>{c.fillStyle='#2e2e2a';c.fillRect(0,0,w,h);zoNoise(c,w,h,3000,.1,2);c.fillStyle='#f0e6c8';c.textAlign='center';c.textBaseline='middle';
      [['GREEN ANACONDA',w*.25],['BALL PYTHON',w*.5],['EMERALD TREE BOA',w*.75]].forEach(q=>{c.font='800 26px Georgia,serif';c.fillText(q[0],q[1],h*.4);c.font='30px sans-serif';c.fillText('🐍',q[1],h*.8);});}),lm=zoStd({map:lab});
    const up=new THREE.Mesh(ZOG.box,[wm,wm,wm,wm,wm,lm]);up.scale.set(12,1.55,.5);up.position.set(X,2.625,Z+.25);g.add(up);box(12,.7,.5,wm,X,.35,Z+.25,g);
    [[-6,-4],[-2,-1],[1,2],[4,6]].forEach(q=>box(q[1]-q[0],1.15,.5,wm,X+(q[0]+q[1])/2,1.275,Z+.25,g));
    W.terr=[];[[3,'#6a7a4a',false],[0,'#b8a27a',false],[-3,'#3f6a4a',true]].forEach((q,i)=>{const cx=X+q[0],tb=new THREE.Mesh(new THREE.BoxGeometry(2,1.15,1.8),new THREE.MeshBasicMaterial({map:zoTerrTex(q[1],q[2]),side:THREE.BackSide}));
      tb.position.set(cx,1.275,Z+.5+.9);g.add(tb);const gl=zoPlane(g,new THREE.MeshBasicMaterial({map:zoGlassTex(),transparent:true,depthWrite:false,side:THREE.DoubleSide}),2,1.15,cx,1.275,Z+.05);gl.renderOrder=6;W.glass.push(gl);W.terr.push(cx);});
    /* the tree boa's branch, the anaconda's pool and log, the python's rock */
    const br=cyl(.06,.07,1.9,M('#5a4430'),X-3,1.33,Z+1.3,g,8);br.rotation.z=Math.PI/2;const wp=zoDisc(g,M('#2f5a5a',{roughness:.2}),X+3.45,Z+1.85,.45,.82,.12,20);
    zoRocks(g,[[X+.6,.7,Z+1.9,.25,.18,.2],[X-.7,.7,Z+1.95,.2,.15,.2],[X+2.3,.7,Z+1.95,.2,.14,.2]],'#6a6052',37);}
  /* the waterfall (north-east): a rock cliff, falling water, a pool, mist */
  {const fx=X+21,fz=-13;zoRocks(g,[[fx+2,0,fz,3.5,6.2,3.6],[fx+1.2,0,fz-3.4,2.6,4.8,2.6],[fx+1,0,fz+3.4,2.6,4.2,2.6],[fx+3.5,3,fz,2.2,4.6,2.6],[fx-1.5,0,fz+3.6,1.2,.8,1.2],[fx-1.6,0,fz-3.6,1.2,.9,1.2]],rock,41);
    W.fallT=rep(zoFallTex(),1,2);const fm=new THREE.MeshBasicMaterial({map:W.fallT,transparent:true,depthWrite:false,opacity:.85,color:zoC('#e8f6ff'),side:THREE.DoubleSide});
    const f1=zoPlane(g,fm,2.2,5.6,fx-1.3,3.1,fz,0,-Math.PI/2+.08);f1.renderOrder=5;
    zoDisc(g,zoMat(zoWaterTex(),1,1,{roughness:.15,color:zoC('#9fd0d6')}),fx-3,fz,2.6,.4,.4,28);zoRocks(g,Array.from({length:9},(_,i)=>{const a=i/9*6.283;return [fx-3+Math.cos(a)*2.8,0,fz+Math.sin(a)*2.8,.6,.5,.6];}),rock,43);
    const n=60,pos=new Float32Array(n*3),sd=new Float32Array(n*4),r=zoRng(5);for(let i=0;i<n;i++){sd[i*4]=r();sd[i*4+1]=r();sd[i*4+2]=r();sd[i*4+3]=r();}
    const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));
    W.mist={pts:new THREE.Points(pg,new THREE.PointsMaterial({map:zoMistTex(),size:1.6,transparent:true,depthWrite:false,opacity:.5})),pos,sd,n,x:fx-3,z:fz};W.mist.pts.renderOrder=7;W.mist.pts.frustumCulled=false;g.add(W.mist.pts);}
  /* the forest: palms and leafy plants all around the edge, ferns along the paths */
  {const L=[],r=zoRng(19);for(let i=0;i<34;i++){const a=r()*6.283,R=24+r()*5,x=X+Math.cos(a)*R,z=Math.sin(a)*R;if(z>24&&Math.abs(x-X)<5)continue;L.push([x,z,.7+r()*.5]);}
    [[X-8,-3],[X+5,-4],[X-9,9.6],[X+6.5,15],[X-7,17],[X+3,20],[X-3,-5.5]].forEach(q=>L.push([q[0],q[1],.55]));
    zoTrees(g,L,{seed:21,h:6,cr:2.6,flat:.7,leaf:['#2f7a2a','#3f8a32','#246a24','#4f9a3a','#5aa040'],bark:'#6a5a44'});
    const pl=[];for(let i=0;i<14;i++){const a=r()*6.283,R=19+r()*8;pl.push([X+Math.cos(a)*R,Math.sin(a)*R]);}pl.push([X-4,23],[X+4,24],[X+9,-6],[X-9,-6]);
    const tr=new THREE.InstancedMesh(zoTpk(.7,1,7),M('#8a7a5a',{roughness:1}),pl.length),fr=new THREE.InstancedMesh(new THREE.ConeGeometry(.35,3.2,4),zoStd({color:zoC('#3f8a32'),roughness:.9,side:THREE.DoubleSide}),pl.length*8);
    pl.forEach((p,i)=>{const h=6+r()*4;zoDm.rotation.set((r()-.5)*.2,0,(r()-.5)*.2);zoDm.scale.set(.22,h,.22);zoDm.position.set(p[0],h/2,p[1]);zoDm.updateMatrix();tr.setMatrixAt(i,zoDm.matrix);
      for(let k=0;k<8;k++){const a=k/8*6.283;zoDm.rotation.set(0,a,0);zoDm.rotateX(Math.PI/2+.5);zoDm.scale.set(1,1,.15);zoDm.position.set(p[0]+Math.sin(a)*1.4,h+.1,p[1]+Math.cos(a)*1.4);zoDm.updateMatrix();fr.setMatrixAt(i*8+k,zoDm.matrix);}});g.add(tr,fr);
    const fe=[];for(let i=0;i<60;i++){const a=r()*6.283,R=20+r()*9;fe.push([X+Math.cos(a)*R,0,Math.sin(a)*R]);}[[X-6.5,0,-6.6],[X+6.5,0,-6.6],[X-5,0,12.4],[X+5,0,12.4],[X+7.4,0,13],[X-7.4,0,-4]].forEach(q=>fe.push(q));
    zoTufts(g,fe,['#3f8a32','#2f7a2a','#5a9a3a'],1.1,13);}
  /* bench, lamps */
  zoBench(g,X-2,6,0);zoBench(g,X+3,-5.2,Math.PI);}

/* Giraffe Savannah: a high deck at giraffe height over a big sandy yard with acacia trees */
function zoBuildSav(W){const g=W.areas.sav=new THREE.Group();W.scene.add(g);const X=ZOSX,dry=zoMat(zoDryTex(),20,20),wd=zoMat(zoWoodTex('#8a6a48'),2,2);
  zoOutdoor(W,g,X,-10,{seed:6,r0:48});zoDisc(g,dry,X,-22,32,-.02,.3,40);
  zoSlab(g,wd,X-6,X+6,1.5,6.5,ZODECK,.3);for(const px of[-5.6,-2,2,5.6])for(const pz of[1.8,6.2])box(.25,ZODECK-.3,.25,M('#6a4a2c'),X+px,(ZODECK-.3)/2-.06,pz,g);
  for(let i=0;i<8;i++)box(2.2,.18,.42,wd,X+4.6,.15+i*.3,9.9-i*.42,g);zoSlab(g,W.pathM,X-8,X+8,7,14,0);
  zoFence(g,[[X-6,1.5],[X+6,1.5]],{h:1.1,y:ZODECK,col:'#6a4a2c',step:1.5,rails:[.5,1],rh:.12});zoFence(g,[[X-6,1.5],[X-6,6.5]],{h:1.1,y:ZODECK,col:'#6a4a2c',step:1.5,rails:[.5,1],rh:.12});zoFence(g,[[X+6,1.5],[X+6,4.6]],{h:1.1,y:ZODECK,col:'#6a4a2c',step:1.5,rails:[.5,1],rh:.12});
  zoFence(g,[[X-30,.6],[X+30,.6]],{h:1.6,col:'#5a4a3a',step:2.5,rails:[.3,.65,1]});
  zoTrees(g,[[X-14,-18,1.1],[X+12,-26,1.2],[X+20,-12,.9],[X-22,-32,1]],{seed:8,h:5,cr:4.2,flat:.35,nb:5,leaf:['#5a7a32','#6a8a3a','#4a6a2a'],bark:'#4a3a2c',y:-.12});
  /* the tall feeder pole with a hay basket (giraffes eat up high) */
  cyl(.15,.15,5,M('#5a4a3a'),X-8,2.4,-8,g,8);cyl(.7,.45,.8,M('#3a3a36',{metalness:.5}),X-8,4.7,-8,g,10);zoTufts(g,[[X-8,4.9,-8]],['#c9b46a','#b8a058'],.5,3);
  zoRocks(g,[[X+6,-.12,-18,2,1,2],[X-18,-.12,-10,1.5,.8,1.5]],'#9a8e7a',51);zoTufts(g,Array.from({length:50},(_,i)=>[X-28+((i*13)%56),-.12,-6-((i*7)%40)]),['#b8a058','#9a9a4a','#c9b46a'],.7,7);
  zoSign(g,X+9,8,-.6,'🦒','Giraffe Savannah','Masai giraffes');}
/* Serengeti Crossing: zebras and ostriches on a wide grassy plain; a viewing rail */
function zoBuildSerg(W){const g=W.areas.serg=new THREE.Group();W.scene.add(g);const X=ZOZX;zoOutdoor(W,g,X,-14,{seed:9,r0:50});zoDisc(g,zoMat(zoDryTex(),16,16),X,-22,36,-.02,.3,40);
  zoSlab(g,W.pathM,X-10,X+10,4.5,9,0);zoFence(g,[[X-10,4.2],[X+10,4.2]],{h:1.0,col:'#3a3a36',metal:1,round:1,step:1.2,pw:.06,rails:[.5,1],rw:.05,rh:.05});
  zoFence(g,[[X-36,2.4],[X+36,2.4]],{h:1.4,col:'#5a4a3a',step:2.5,rails:[.3,.65,1]});
  zoTrees(g,[[X-16,-22,1.2],[X+14,-30,1],[X+24,-14,1.1],[X-28,-12,.9]],{seed:10,h:5,cr:4.4,flat:.33,nb:5,leaf:['#5a7a32','#6a8a3a'],bark:'#4a3a2c',y:-.12});
  zoDisc(g,zoMat(zoWaterTex(),2,2,{roughness:.12,color:zoC('#a9d6dc')}),X+10,-12,4,0,.2,32);zoRocks(g,[[X+6,-.12,-9.5,.9,.5,.9],[X+13.6,-.12,-13,1,.6,1]],'#9a8e7a',53);
  const mt=new THREE.Mesh(new THREE.ConeGeometry(1.2,2.6,9,3),M('#b07a4a',{roughness:1,flatShading:true}));mt.position.set(X-9,1.18,-16);g.add(mt);
  zoTufts(g,Array.from({length:70},(_,i)=>[X-30+((i*17)%60),-.12,-4-((i*11)%40)]),['#b8a058','#9a9a4a','#c9b46a'],.8,8);zoSign(g,X-8.5,8.6,.5,'🦓','Serengeti Crossing','Zebras · ostriches');}
/* the lions: a big warm rock, tall grass, a glass window on a low wall */
function zoBuildLion(W){const g=W.areas.lion=new THREE.Group();W.scene.add(g);const X=ZOLX;zoOutdoor(W,g,X,-10,{seed:12,r0:44});zoDisc(g,zoMat(zoDryTex(),12,12),X,-14,24,-.02,.3,40);
  zoSlab(g,W.pathM,X-8,X+8,3.8,9,0);box(12,.7,.4,M('#7a6a58'),X,.35,3.3,g);
  {const gm=new THREE.MeshBasicMaterial({map:zoGlassTex(),transparent:true,depthWrite:false,side:THREE.DoubleSide});const gl=zoPlane(g,gm,11.6,1.6,X,1.5,3.3);gl.renderOrder=6;W.glass.push(gl);box(12,.12,.2,M('#4a4038'),X,2.36,3.3,g);
    [-6,6].forEach(x=>box(.2,2.4,.3,M('#4a4038'),X+x,1.2,3.3,g));}
  zoFence(g,[[X-24,2.8],[X-6.2,2.8]],{h:2.6,col:'#2a2e2a',metal:1,round:1,step:.3,pw:.06,rails:[.1,.95],rw:.05,rh:.05});zoFence(g,[[X+6.2,2.8],[X+24,2.8]],{h:2.6,col:'#2a2e2a',metal:1,round:1,step:.3,pw:.06,rails:[.1,.95],rw:.05,rh:.05});
  /* the warm rock, flat on top (the lion naps up there) */
  zoRocks(g,[[X+1.2,-.12,-4.5,2.6,1.35,2.0],[X+3.2,-.12,-5.6,1.5,1.0,1.4],[X-6,-.12,-9,2,1.4,2],[X+8,-.12,-11,2.4,1.8,2]],'#a89a84',61);zoSlab(g,M('#a89a84',{roughness:.95,flatShading:true}),X-.3,X+2.5,-5.5,-3.6,1.2,.5);
  zoTrees(g,[[X-10,-14,1.2],[X+12,-18,1.1]],{seed:14,h:5,cr:4,flat:.4,nb:5,leaf:['#5a7a32','#6a8a3a'],bark:'#4a3a2c',y:-.12});
  zoTufts(g,Array.from({length:60},(_,i)=>[X-20+((i*13)%40),-.12,-1-((i*7)%22)]),['#c9b46a','#b8a058','#a89a4a'],1.0,15);zoSign(g,X-7.6,8.4,.5,'🦁','Lions','African lions');}
/* the Outback Trail: a winding path with a low rope; kangaroos hop on the grass on both sides */
function zoBuildRoo(W){const g=W.areas.roo=new THREE.Group();W.scene.add(g);const X=ZOKX;zoOutdoor(W,g,X,0,{seed:15,r0:40});
  zoSlab(g,zoMat(zoDryTex(),3,1),X-22,X+22,-1.4,1.4,0);
  const rope={h:.6,col:'#8a6a3c',step:2,rails:[.95],rw:.04,rh:.04,pw:.08,round:1};zoFence(g,[[X-22,-1.8],[X+22,-1.8]],rope);zoFence(g,[[X-22,1.8],[X+22,1.8]],rope);
  zoTrees(g,[[X-10,-9,1],[X+8,-12,1.2],[X+14,8,1],[X-14,10,1.1],[X+2,14,.9]],{seed:16,h:8,cr:2.8,flat:.8,leaf:['#7a9a7a','#6a8a6a','#8aa88a'],bark:'#c9c2b4',tw:.7,y:-.12});
  zoRocks(g,[[X-5,-.12,-6,1.2,.6,1.2],[X+11,-.12,5,1.5,.8,1.4]],'#b0705a',71);zoTufts(g,Array.from({length:50},(_,i)=>[X-20+((i*11)%40),-.12,(i%2?1:-1)*(3+((i*7)%14))]),['#b8a058','#9a9a4a'],.6,17);
  zoSign(g,X-6,2.9,Math.PI,'🦘','Outback Trail','Kangaroos · Australia');}
/* Franklin Farm: a red barn, a goat pen with a gate, and a hand-washing sink */
function zoBuildFarm(W){const g=W.areas.farm=new THREE.Group();W.scene.add(g);const X=ZOFX;zoOutdoor(W,g,X,-4,{seed:18,r0:38});
  zoSlab(g,W.pathM,X-12,X+12,1.6,6,0);zoSlab(g,zoMat(zoDryTex(),4,3),X-9,X+9,-10,1.2,0);
  {const rt=cvs(256,256,(c,w,h)=>{c.fillStyle='#a8322a';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){c.fillStyle='rgba(0,0,0,.18)';c.fillRect(x,0,2,h);}c.fillStyle='#f2ead8';c.fillRect(80,110,96,146);c.fillStyle='#a8322a';c.fillRect(90,120,76,136);
      c.strokeStyle='#f2ead8';c.lineWidth=8;c.beginPath();c.moveTo(90,120);c.lineTo(166,256);c.moveTo(166,120);c.lineTo(90,256);c.stroke();c.fillStyle='#f2ead8';c.fillRect(104,40,48,40);c.fillStyle='#3a2a20';c.fillRect(110,46,36,28);}),
      rw=zoMat(zoWoodTex('#a8322a'),3,1),fm=zoStd({map:rt});const bx=new THREE.Mesh(ZOG.box,[rw,rw,rw,rw,fm,rw]);bx.scale.set(10,5,8);bx.position.set(X,2.5,-14.5);g.add(bx);
    const sh=new THREE.Shape();sh.moveTo(-4.5,0);sh.lineTo(4.5,0);sh.lineTo(0,3.0);sh.lineTo(-4.5,0);const rg=new THREE.ExtrudeGeometry(sh,{depth:10.6,bevelEnabled:false});rg.translate(0,0,-5.3);
    const rf=new THREE.Mesh(rg,M('#4a4a50',{roughness:.7}));rf.rotation.y=Math.PI/2;rf.position.set(X,5,-14.5);g.add(rf);}
  zoFence(g,[[X-9,1.2],[X-1.2,1.2]],{h:.95,col:'#e8e2d4',step:1.6,rails:[.35,.75],rh:.1});zoFence(g,[[X+1.2,1.2],[X+9,1.2],[X+9,-10],[X-9,-10],[X-9,1.2]],{h:.95,col:'#e8e2d4',step:1.6,rails:[.35,.75],rh:.1});
  zoTufts(g,[[X-6,0,-8],[X-5.4,0,-8.4]],['#d9c27a','#c9b46a'],.5,19);box(1.6,.8,1,M('#d9c27a',{roughness:1}),X-7,.4,-7.6,g);
  /* the sink: a little cabinet with a basin and a tap, and a sign */
  {const S=new THREE.Group();S.position.set(X+6.5,0,6.6);g.add(S);box(1.2,.75,.6,M('#d8d4cc'),0,.375,0,S);cyl(.26,.2,.16,M('#f4f4f2',{roughness:.3}),0,.83,0,S,16);
    box(.06,.3,.06,M('#c0c4c8',{metalness:.8,roughness:.3}),0,.98,-.2,S);box(.06,.06,.22,M('#c0c4c8',{metalness:.8,roughness:.3}),0,1.12,-.1,S);
    W.tap=new THREE.Mesh(zoTpk(1,1,8),new THREE.MeshBasicMaterial({color:zoC('#cfefff'),transparent:true,opacity:.6,depthWrite:false}));W.tap.scale.set(.025,.2,.025);W.tap.position.set(X+6.5,.98,6.6);W.tap.renderOrder=5;W.tap.visible=false;g.add(W.tap);
    zoSign(g,X+8.4,6.9,-.4,'🧼','Wash your hands!');}
  zoSign(g,X-7,5.8,Math.PI-.3,'🐐','Franklin Farm','Goats · barn');zoTrees(g,[[X-14,-6,1.3],[X+14,-8,1.2]],{seed:20,y:-.12});}

/* =====================================================================
   PEOPLE: our girl, Mom and Dad, a zookeeper, and other visitors (dance.js figures)
   ===================================================================== */
function zoBuildCast(W){const S=W.scene,cast=new THREE.Group();S.add(cast);W.cast=cast;
  const add=o=>{const F=dcFig(o);cast.add(F.g);dcRest(F.cur);dcCalib(F);dcRest(F.cur);F.mv='idle';F.mb=0;F.mt=-9;F.gy=0;F.fy=0;F.ph=0;F.post=null;F.gyFn=null;F.g.traverse(m=>m.frustumCulled=false);return F;};
  /* our girl: pink top, purple skirt, pigtails with yellow bobbles */
  const K=add({kid:1,L:.46,T:.34,R:.165,A:.34,W:.155,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#f1c9a5',top:'#ff8fbf',sleeve:'tee',b:'flare',bot:'#8a5ad0',leg:'#f6d6e2',shoe:'#ff5fa8',sole:'#c9ced6',hair:'#6a3a1e'});
  {const R=K.R,hy=R*.95,b=[];[-1,1].forEach(s=>{zoPut(b,ZOG.sph,'#6a3a1e',s*R*1.02,hy+R*.12,-R*.42,R*.3,R*.52,R*.3,.25,0,s*.5);zoPut(b,ZOG.sph,'#ffd23f',s*R*.86,hy+R*.42,-R*.36,R*.14,R*.14,R*.14);});zoMesh(b,DCG.lit,K.head);}
  const Mo=add({L:.9,T:.52,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#f0c8a8',top:'#3f8aa0',sleeve:'long',leg:'#2f3a52',shoe:'#e9ecef',sole:'#c9ced6',hair:'#7a4a24',hs:'bun'});
  const Da=add({L:.96,T:.56,R:.155,A:.62,W:.21,lr:.066,ar:.046,fh:.06,fl:.22,skin:'#e0ac85',top:'#5a6f3f',sleeve:'long',leg:'#2a3442',shoe:'#6a4a35',sole:'#2a2018',hair:'#3a2618'});
  const Sf=add({L:.9,T:.52,R:.15,A:.6,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#8a5a3c',top:'#b8a06a',sleeve:'tee',leg:'#3f5a3a',shoe:'#4a3a2a',sole:'#222',hair:'#1a1a1e',hs:'puff',boot:1});
  const V=[add({L:.88,T:.5,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#f2cfb3',top:'#c94f3a',sleeve:'long',leg:'#3a3a4a',shoe:'#e9ecef',sole:'#c9ced6',hair:'#c9a24a',hs:'bun'}),
    add({kid:1,L:.5,T:.36,R:.165,A:.36,W:.16,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#f2cfb3',top:'#ffd23f',sleeve:'tee',leg:'#3a5a8a',shoe:'#2d7fe0',sole:'#c9ced6',hair:'#c9a24a',hs:'tuft'}),
    add({L:.95,T:.55,R:.15,A:.62,W:.21,lr:.066,ar:.046,fh:.06,fl:.22,skin:'#8a5a3c',top:'#8a6ad0',sleeve:'long',leg:'#2a2a33',shoe:'#5a3a25',sole:'#222',hair:'#1a1a1e'}),
    add({kid:1,L:.48,T:.35,R:.165,A:.35,W:.155,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#8a5a3c',top:'#35b45a',sleeve:'long',leg:'#5a3a6a',shoe:'#e9ecef',sole:'#c9ced6',hair:'#1a1a1e',hs:'puff'}),
    add({L:.88,T:.52,R:.15,A:.58,W:.2,lr:.062,ar:.044,fh:.06,fl:.2,skin:'#e0ac85',top:'#e0a030',sleeve:'long',leg:'#4a4a52',shoe:'#3a3a3a',sole:'#222',hair:'#d8d8d8'})];
  V.forEach((F,i)=>F.ph=i*1.37);
  /* the zookeeper's green cap and a bunch of leaves she can hold */
  {const R=Sf.R,b=[];zoPut(b,ZOG.sph,'#2f5a3a',0,R*1.25,0,R*1.05,R*.5,R*1.05);zoPut(b,ZOG.box,'#2f5a3a',0,R*1.05,R*.95,R*1.3,R*.08,R*.7);zoMesh(b,DCG.lit,Sf.head);
    const lb=[];for(let i=0;i<9;i++){const r=zoRng(90+i);zoPut(lb,ZOG.sph,i%3?'#3f8a32':'#5aa040',(r()-.5)*.14,(r()-.2)*.2,(r()-.5)*.14,.07,.03,.1,r()*3,r()*3,0);}zoLimb(lb,'#6a5a3a',[0,-.12,0],[0,.12,0],.012,.01);
    W.leaves=zoMesh(lb,DCG.lit,cast);W.leaves.visible=false;W.leaves.frustumCulled=false;}
  const bt=zoBlobTex();[K,Mo,Da,Sf].concat(V).forEach(F=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:bt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,fog:false}));
    m.rotation.x=-Math.PI/2;m.renderOrder=2;m.frustumCulled=false;S.add(m);F.blob=m;});
  ZO.F={K,M:Mo,D:Da,S:Sf,V,all:[K,Mo,Da,Sf].concat(V)};}

/* ---------- poses (on top of dance.js DCPOSE) ---------- */
const ZOPOSE={
  look(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=-.2;o[DCTY]=.04;},
  lookup(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=-.7;o[DCTX]=-.08;},
  lookdn(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=.38;o[DCTX]=.14;},
  point(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,1.75,1.2,.12,0);o[DCHX]=-.22;},
  pointup(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,2.45,.75,.15,0);o[DCHX]=-.5;},
  pointdn(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,1.15,1.3,.1,0);o[DCHX]=.3;o[DCTX]=.12;},
  hand(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,1.45,1.35,.25,0);o[DCHX]=.25;},
  wash(o,b,F){dcRest(o);const w=Math.sin(b*9);dcArm(o,0,1.05,F.clapAz-.3+.1*w,1.3,0);dcArm(o,1,1.05,F.clapAz-.3-.1*w,1.3,0);o[DCHX]=.3;o[DCTX]=.08;},
  march(o,b,F){const B=b*.8;DCPOSE.march(o,B,F);o[DCLP]*=.45;o[DCLM]*=.45;o[DCLP+2]*=.45;o[DCLM+2]*=.45;},
  roar(o,b,F){dcRest(o);const k=.5+.5*Math.sin(b*4);dcArms2(o,1.6+.3*k,.5,1.3,0);o[DCHX]=-.35;dcDip(o,.12);o[DCTX]=.08;},
  thump(o,b,F){dcRest(o);const k=Math.sin(b*12);dcArm(o,0,1.0+.2*k,F.clapAz-.15,1.6,0);dcArm(o,1,1.0-.2*k,F.clapAz-.15,1.6,0);o[DCHX]=-.15;},
  hop(o,b,F){DCPOSE.jump(o,b*1.2,F);},
  stay(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,1.45,.0,.05,0);o[DCHX]=-.05;},
  pet(o,b,F){DCPOSE.idle(o,b,F);o[DCTX]=.12;o[DCHX]=.3;},
  lift(o,b,F){dcRest(o);dcArms2(o,1.3,.35,.6,0);o[DCTX]=.05;o[DCHX]=.1;},
  dangle(o,b,F){dcRest(o);dcArms2(o,.9,.6,.5,0);const s=Math.sin(b*2.4);dcLeg(o,0,.35+.15*s,.05,.6,.2);dcLeg(o,1,.35-.15*s,.05,.6,.2);o[DCHX]=.1;},
  sit(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=.05;},
  clap(o,b,F){DCPOSE.clap(o,b,F);},yay(o,b,F){DCPOSE.yay(o,b,F);},wave(o,b,F){DCPOSE.hello(o,b,F);},idle(o,b,F){DCPOSE.idle(o,b,F);},shh(o,b,F){DCPOSE.idle(o,b,F);}};
function zoDo(F,mv){if(!F||F.mv===mv)return;F.pa.set(F.cur);F.mv=mv;F.mb=ZO.t;F.mt=ZO.t;}
function zoPlace(F,x,z,yaw,gy){F.rt=null;F.px=x;F.pz=z;F.yaw=F.yawT=F.face=yaw||0;F.wk=0;F.snap=true;F.gy=gy||0;F.fy=F.gy;F.post=null;F.patrol=null;}
function zoFaceTo(F,x,z){return Math.atan2(x-F.px,z-F.pz);}
function zoWalk(F,pts,speed,face,dur){const R=dcRoute(pts,.5);F.rt=R;F.rt0=ZO.t;F.rtD=dur||Math.max(.8,R.L/(speed||.95)*1.2);F.face=face==null?F.yaw:face;F.dist=0;return F.rtD;}
/* the family walks together: our girl in the middle, Mom on her left, Dad on her right; same start, same arrival */
function zoFamPts(pts,side){const n=pts.length,out=[];for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;out.push([pts[i][0]+dz*side,pts[i][1]-dx*side]);}return out;}
function zoWalkFam(pts,face,speed,gap){const F=ZO.F,g=gap||.56,mp=zoFamPts(pts,g),dp=zoFamPts(pts,-g),rs=[dcRoute(pts,.5),dcRoute(mp,.5),dcRoute(dp,.5)],d=Math.max(.8,Math.max(rs[0].L,rs[1].L,rs[2].L)/(speed||.95)*1.2);
  zoWalk(F.K,pts,0,face,d);zoWalk(F.M,mp,0,face,d);zoWalk(F.D,dp,0,face,d);return d;}
/* stand the family at a spot, facing yaw */
function zoPlaceFam(x,z,yaw,gy,gap){const F=ZO.F,g=gap||.56,lx=Math.cos(yaw),lz=-Math.sin(yaw);zoPlace(F.K,x,z,yaw,gy);zoPlace(F.M,x+lx*g,z+lz*g,yaw,gy);zoPlace(F.D,x-lx*g,z-lz*g,yaw,gy);}
function zoFamFace(yaw){const F=ZO.F;[F.K,F.M,F.D].forEach(f=>{f.yawT=f.face=yaw;});}
function zoFamDo(k,m,d){const F=ZO.F;zoDo(F.K,k);zoDo(F.M,m||k);zoDo(F.D,d||m||k);}
const zoRo={x:0,z:0,hx:0,hz:1};
function zoFloorApply(F,dt){let v=0;if(F.rt){const R=F.rt,u=clamp((ZO.t-F.rt0)/F.rtD,0,1),e=ss(0,1,u),s=e*R.L;v=(u>0&&u<1)?6*u*(1-u)/F.rtD*R.L:0;dcRAt(R,s,zoRo);F.px=zoRo.x;F.pz=zoRo.z;F.dist=s;if(v>.05)F.yawT=Math.atan2(zoRo.hx,zoRo.hz);if(u>=1){F.rt=null;F.yawT=F.face;}}
  if(F.gyFn){F.gy=F.fy=F.gyFn(F.px,F.pz);}
  F.wk+=((v>.04?1:0)-F.wk)*(1-Math.exp(-dt/.16));F.wa=clamp(v/.9,0,1)*.42;F.yaw+=zoWrap(F.yawT-F.yaw)*(1-Math.exp(-dt/.22));
  const t=F.tgt,w=ss(0,.42,ZO.t-F.mt),b=(ZO.t-F.mb)*1.6+F.ph;(ZOPOSE[F.mv]||DCPOSE[F.mv]||DCPOSE.idle)(F.pb,b,F);
  if(w<1){for(let i=0;i<DCN;i++)t[i]=zoL(F.pa[i],F.pb[i],w);}else t.set(F.pb);
  if(F.wk>.002){DCPOSE.walk(F.pw,0,F);for(let i=0;i<DCN;i++)t[i]=zoL(t[i],F.pw[i],F.wk);}
  const c=F.cur,k=F.snap?1:1-Math.exp(-dt/.06);F.snap=false;for(let i=0;i<DCN;i++)c[i]+=(t[i]-c[i])*k;
  dcApply(F,c);if(F.gy){F.g.position.y+=F.gy;F.g.updateMatrixWorld(true);}}
/* two-bone arm reach (the method of climb.js/aquarium.js, own scratch vectors) */
function zoIK(root,mid,l1,l2,T,P,sgn){root.getWorldPosition(zoV);zoV2.copy(T).sub(zoV);const D=zoV2.length(),Dc=clamp(D,Math.abs(l1-l2)+1e-3,(l1+l2)*.9995);
  const ci=clamp((l1*l1+l2*l2-Dc*Dc)/(2*l1*l2),-1,1),th=sgn*(Math.PI-Math.acos(ci));mid.rotation.set(th,0,0);
  zoA0.set(0,-l1-l2*Math.cos(th),-l2*Math.sin(th)).normalize();zoB0.set(0,-1,0);zoB0.addScaledVector(zoA0,-zoB0.dot(zoA0)).normalize();zoC0.crossVectors(zoA0,zoB0);
  if(D<1e-5)zoA1.set(0,-1,0);else zoA1.copy(zoV2).multiplyScalar(1/D);zoB1.copy(P).addScaledVector(zoA1,-P.dot(zoA1));if(zoB1.lengthSq()<1e-8)zoB1.set(0,0,1).addScaledVector(zoA1,-zoA1.z);zoB1.normalize();zoC1.crossVectors(zoA1,zoB1);
  zoM.makeBasis(zoA1,zoB1,zoC1);zoM2.makeBasis(zoA0,zoB0,zoC0).transpose();zoM.multiply(zoM2);zoQ.setFromRotationMatrix(zoM);
  root.parent.getWorldQuaternion(zoQ2);root.quaternion.copy(zoQ2.invert()).multiply(zoQ);root.updateMatrixWorld(true);}
function zoHandTo(F,s,T,pole){F.tw[s].rotation.set(0,0,0);if(pole)zoP2.copy(pole);else{zoP2.set(0,-1,0);zoS.set(s?-1:1,0,0).applyQuaternion(F.g.quaternion);zoP2.addScaledVector(zoS,.7);}
  zoIK(F.sh[s],F.el[s],F.A1,F.A2+F.o.ar*.5,T,zoP2,-1);}
/* holding hands: our girl holds Mom with one hand and Dad with the other */
function zoHands(){const F=ZO.F,K=F.K;[F.M,F.D].forEach(P=>{if(!P.g.visible)return;const dx=P.px-K.px,dz=P.pz-K.pz;if(dx*dx+dz*dz>1.25||Math.abs(K.gy-P.gy)>.25)return;const xs=Math.cos(K.yaw)*dx-Math.sin(K.yaw)*dz,ks=xs>0?0:1;
  const ps=(Math.cos(P.yaw)*-dx-Math.sin(P.yaw)*-dz)>0?0:1;K.sh[ks].getWorldPosition(zoV4);P.sh[ps].getWorldPosition(zoV5);zoV4.lerp(zoV5,.42);zoV4.y=Math.min(zoV4.y,P.g.position.y+.74);zoHandTo(K,ks,zoV4);zoHandTo(P,ps,zoV4);});}
/* Dad lifts our girl up (on the giraffe deck): she floats up in front of him, his hands at her sides */
function zoLiftPost(D){const K=ZO.F.K;K.hip.getWorldPosition(zoV3);for(let s=0;s<2;s++){zoS.set(s?-1:1,0,0).applyQuaternion(K.g.quaternion);zoV4.copy(zoV3).addScaledVector(zoS,K.W*1.05);zoV4.y+=K.T*.55;zoHandTo(D,s,zoV4);}}
/* the keeper holds the leaves out over the rail */
function zoLeafPost(S){const W=ZO.W;S.g.updateMatrixWorld(true);zoV.copy(S.hand);S.el[1].localToWorld(zoV);W.leaves.position.copy(zoV);W.leafP.copy(zoV);}
/* where everybody else stands in each place: [x, z, facing (angle, or a point [x,z]), pose, raise, patrol] */
function zoFace(x,z,f){return Array.isArray(f)?Math.atan2(f[0]-x,f[1]-z):f;}
function zoCrowdOf(a){const T=ZOTX,X=ZOSX;
  return {lot:{S:[15.5,.9,0,'idle'],V:[[30,8,[33,-4],'look'],[30.6,8.4,[33,-4],'pointup'],[38,10,Math.PI/2,'idle',0,[[38,10],[38,-2]]],null,[6,3,Math.PI/2,'idle',0,[[6,3],[19,3]]]]},
    trop:{V:[[T-1.5,-5.6,Math.PI,'look'],[T-2.2,-5.4,Math.PI,'pointup'],[T+4,17,0,'idle',0,[[T+4,17],[T-4,20]]],[T-4.4,8.6,-Math.PI/2,'look'],null]},
    sav:{S:[X+2.6,4.2,Math.PI,'idle'],V:[[X-4.2,3.6,Math.PI,'look'],null,[X-3.4,3.8,Math.PI,'pointup'],null,[X-5,11,0,'idle']]},
    serg:{V:[[ZOZX+5,5.4,Math.PI,'look'],[ZOZX+5.6,5.6,Math.PI,'pointw'],null,null,[ZOZX-6,7,Math.PI/2,'idle',0,[[ZOZX-6,7],[ZOZX+8,7]]]]},
    lion:{V:[[ZOLX+4,5.0,Math.PI,'look'],null,[ZOLX+4.6,5.2,Math.PI,'idle'],[ZOLX-3.8,5.2,Math.PI,'look'],null]},
    roo:{S:[ZOKX+6,.6,-Math.PI/2,'idle'],V:[null,[ZOKX-9,.3,Math.PI/2,'look'],[ZOKX-9.7,-.3,Math.PI/2,'idle'],null,null]},
    farm:{S:[ZOFX-1.6,-2.6,Math.PI/2,'idle'],V:[[ZOFX-4,3.6,Math.PI,'look'],null,null,[ZOFX-4.6,-3,Math.PI/2,'lookdn'],[ZOFX+9,4,-Math.PI/2,'idle',0,[[ZOFX+9,4],[ZOFX-9,4]]]]}}[a]||{};}
function zoCrowd(a){const L=zoCrowdOf(a),F=ZO.F,set=(f,q)=>{const on=!!q;f.g.visible=on;f.blob.visible=on;f.gyFn=null;if(!q)return;zoPlace(f,q[0],q[1],zoFace(q[0],q[1],q[2]),q[4]||0);f.mv='';zoDo(f,q[3]);f.snap=true;
    if(q[5]){f.patrol=q[5];f.pi=1;f.pw0=ZO.t+2;}};
  set(F.S,L.S);F.V.forEach((f,i)=>set(f,L.V&&L.V[i]));}
function zoPatrol(f){if(!f.patrol||f.rt||ZO.t<f.pw0)return;const P=f.patrol,a=P[1-f.pi],b=P[f.pi];zoWalk(f,[[f.px,f.pz],b],.7,Math.atan2(b[0]-a[0],b[1]-a[1]));f.pi=1-f.pi;f.pw0=ZO.t+f.rtD+2.5;}
function zoPoseAll(dt){const F=ZO.F;for(let i=0;i<F.all.length;i++){const f=F.all[i];if(!f.g.visible)continue;if(f.patrol)zoPatrol(f);zoFloorApply(f,dt);}
  for(let i=0;i<F.all.length;i++){const f=F.all[i];if(f.g.visible&&f.post)f.post(f);}
  if(ZO.handsOn&&(F.K.rt||F.M.rt||ZO.handsStill))zoHands();
  for(let i=0;i<F.all.length;i++){const f=F.all[i],b=f.blob;if(!f.g.visible){b.visible=false;continue;}b.visible=true;f.hip.getWorldPosition(zoV);b.position.set(zoV.x,f.fy+.03,zoV.z);b.scale.set(f.L*.95,f.L*.95,1);}}

/* ---------- effects: a burst of sparkles where something was tapped; bubbles ---------- */
function zoSparkle(p){ZO.spkT=ZO.t;ZO.spkP.copy(p);}
function zoSpkUpd(){const W=ZO.W,u=(ZO.t-ZO.spkT)/1.1;W.spk.visible=u>=0&&u<1;if(!W.spk.visible)return;const a=W.spk.geometry.attributes.position.array,b=W.spkB,p=ZO.spkP,s=.5+u*1.2;
  for(let i=0;i<a.length/3;i++){a[i*3]=p.x+b[i*3]*s;a[i*3+1]=p.y+b[i*3+1]*s+u*.2;a[i*3+2]=p.z+b[i*3+2]*s;}W.spk.geometry.attributes.position.needsUpdate=true;W.spkM.opacity=Math.sin(Math.PI*u);}
function zoBuildFx(W){const n=18,pos=new Float32Array(n*3),B=new Float32Array(n*3),r=zoRng(3);for(let i=0;i<n;i++){const a=r()*6.28,e=r()*1.2-.2,d=.15+r()*.3;B[i*3]=Math.cos(a)*Math.cos(e)*d;B[i*3+1]=Math.sin(e)*d+.05;B[i*3+2]=Math.sin(a)*Math.cos(e)*d;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));W.spkM=new THREE.PointsMaterial({map:zoDotTex(),size:.16,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
  W.spk=new THREE.Points(g,W.spkM);W.spk.renderOrder=30;W.spk.frustumCulled=false;W.spk.visible=false;W.spkB=B;W.scene.add(W.spk);
  /* bubbles (the hippo's, and soap at the sink) */
  const m=40,bp=new Float32Array(m*3).fill(-999),bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(bp,3).setUsage(THREE.DynamicDrawUsage));
  const pts=new THREE.Points(bg,new THREE.PointsMaterial({map:zoBubTex(),size:.09,transparent:true,depthWrite:false}));pts.renderOrder=8;pts.frustumCulled=false;W.scene.add(pts);
  W.bub={pts,pos:bp,a:new Float32Array(m).fill(-1),sp:new Float32Array(m),top:new Float32Array(m),n:m};}
function zoBubEmit(x,y,z,top,k,spread){const B=ZO.W.bub;for(let i=0;i<B.n&&k>0;i++){if(B.a[i]>=0)continue;B.a[i]=0;B.pos[i*3]=x+(Math.random()-.5)*(spread||.1);B.pos[i*3+1]=y-Math.random()*.15;B.pos[i*3+2]=z+(Math.random()-.5)*(spread||.1);B.sp[i]=.4+Math.random()*.4;B.top[i]=top;k--;}}
function zoBubUpd(dt){const B=ZO.W.bub,p=B.pos;for(let i=0;i<B.n;i++){if(B.a[i]<0)continue;B.a[i]+=dt;p[i*3+1]+=B.sp[i]*dt;p[i*3]+=Math.sin(B.a[i]*5+i)*.1*dt;if(p[i*3+1]>B.top[i]){B.a[i]=-1;p[i*3+1]=-999;}}B.pts.geometry.attributes.position.needsUpdate=true;}

/* ---------- speech, captions, the big buttons, the picture map ---------- */
function zoEst(s){return .7+s.split(/\s+/).length*.36;}
function zoCap(e,w){const b=$('zocap');if(!b)return;b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;}
function zoCapOff(){const b=$('zocap');if(b)b.style.opacity=0;}
function zoSay(k){const q=ZOSAY[k];if(!q)return 0;zoCap(q[0],q[1]);try{say(q[2]);}catch(e){}const d=zoEst(q[2]);ZO.sayEnd=ZO.t+d;return d;}
let ZOMAPBG='';
function zoHud(){if($('zoHud'))return;const st=document.createElement('style');st.textContent=
  '#zoHud{position:fixed;inset:0;pointer-events:none;z-index:4}#zoHud.hide{display:none}'+
  '#zocap{position:fixed;left:50%;top:12px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:5px 20px 5px 12px;border-radius:24px;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 18px rgba(0,0,0,.35);transition:opacity .4s;opacity:0;max-width:calc(100% - 330px);width:max-content;box-sizing:border-box}'+
  '#zocap span{font-size:32px;line-height:1;display:flex}#zocap b{font-size:clamp(18px,3.2vw,27px);font-weight:800;color:#1d2440;line-height:1.08}'+
  '#zocap .num,.zob .num{display:inline-flex;align-items:center;justify-content:center;min-width:1.25em;height:1.25em;border-radius:50%;background:#ffd23f;color:#1d2440;font-style:normal;font-weight:800;font-size:28px}'+
  '#zobtns{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);display:flex;gap:10px;justify-content:center;width:max-content;max-width:calc(100% - 16px)}'+
  '.zob{pointer-events:auto;width:96px;height:90px;border:0;border-radius:22px;background:#fff;box-shadow:0 5px 0 #c9d3f2,0 8px 16px #0005;font:inherit;font-weight:800;font-size:15px;color:#1b2a5c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent;line-height:1.05;text-align:center}'+
  '.zob span{font-size:40px;line-height:1.05;display:flex}.zob .dot{display:inline-block;width:40px;height:40px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px #0002}.zob.glow{background:linear-gradient(#fff6c8,#ffd23f);animation:zoGlow 1s ease-in-out infinite}.zob.tap{animation:zoTapA .3s ease-out}'+
  '@keyframes zoGlow{50%{transform:scale(1.1);box-shadow:0 5px 0 #d9a514,0 0 26px 10px #ffe95a}}@keyframes zoTapA{40%{transform:scale(.86)}}'+
  '#zoskip{top:76px;right:10px;width:46px;height:46px;font-size:20px;opacity:.75;pointer-events:auto;border:0;padding:0}#zobtns.hide,#zomap.hide{display:none}'+
  /* the picture map: a painted park, buttons where the animals live */
  '#zomap{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);width:min(94vw,calc((100vh - 70px)*1.6));aspect-ratio:16/10;border-radius:22px;border:5px solid #5a3a22;box-shadow:0 8px 24px #0007;pointer-events:auto;background-size:100% 100%;box-sizing:border-box}'+
  '#zomap .zob{position:absolute;transform:translate(-50%,-50%);width:calc(var(--u)*15);height:calc(var(--u)*13.5);border-radius:calc(var(--u)*3);font-size:calc(var(--u)*2.3);box-shadow:0 3px 0 #b9a77a,0 5px 10px #0005;background:#fffdf4}'+
  '#zomap .zob span{font-size:calc(var(--u)*6)}#zomap .zob.seen::after{content:"\\2713";position:absolute;right:4px;top:3px;width:calc(var(--u)*3.6);height:calc(var(--u)*3.6);border-radius:50%;background:#35c46a;color:#fff;font-size:calc(var(--u)*2.6);line-height:calc(var(--u)*3.6)}'+
  '#zomap .zob.home{background:#ffe6b0}'+
  '@media (orientation:portrait){#zocap{top:78px;max-width:calc(100% - 24px)}#zobtns{bottom:24px}#zoskip{top:140px}#zomap{bottom:20px}}'+
  '@media (orientation:landscape) and (max-height:430px){#zocap{max-width:calc(100% - 300px)}#zocap span{font-size:26px}#zocap b{font-size:20px}.zob{width:86px;height:80px;font-size:13px}.zob span{font-size:34px}.zob .dot{width:34px;height:34px}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='zoHud';h.className='hide';
  h.innerHTML='<div id="zocap"></div><div id="zobtns" class="hide"></div><div id="zomap" class="hide"></div><button class="rb" id="zoskip" aria-label="Skip to the next part">⏭</button>';document.body.appendChild(h);
  const tap=e=>{const b=e.target.closest('button');if(!b)return;audioInit();b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');zoTapKey(b.dataset.k);};
  $('zobtns').addEventListener('click',tap);$('zomap').addEventListener('click',tap);
  $('zoskip').onclick=()=>{audioInit();zoSkip();};
  renderer.domElement.addEventListener('pointerdown',zoCanvasTap);
  {const c=document.createElement('canvas');c.width=640;c.height=400;zoMapPaint(c.getContext('2d'),640,400);ZOMAPBG=c.toDataURL('image/jpeg',.85);}
  addEventListener('resize',zoMapSize);}
function zoBtns(keys,glow){const k=keys.join(',')+'|'+(glow||'');if(k===ZO.btnK)return;ZO.btnK=k;const e=$('zobtns');e.classList.toggle('hide',!keys.length);
  e.innerHTML=keys.map(q=>{const d=ZOBTN[q];return '<button class="zob'+(q===glow?' glow':'')+'" data-k="'+q+'" aria-label="'+d[1]+'"><span>'+d[0]+'</span>'+d[1]+'</button>';}).join('');}
function zoMapSize(){const e=$('zomap');if(!e||e.classList.contains('hide'))return;e.style.setProperty('--u',(e.getBoundingClientRect().width/100)+'px');}
function zoMap(on){const e=$('zomap');if(!e)return;if(!on){e.classList.add('hide');ZO.mapK='?';return;}const home=ZO.nVis>=3,k=ZOEXK.map(x=>ZO.visited[x]?1:0).join('')+home;e.classList.remove('hide');zoMapSize();if(k===ZO.mapK)return;ZO.mapK=k;
  e.style.backgroundImage='url('+ZOMAPBG+')';
  e.innerHTML=ZOEX.map(x=>'<button class="zob'+(ZO.visited[x[0]]?' seen':'')+'" style="left:'+x[3]+'%;top:'+x[4]+'%" data-k="'+x[0]+'" aria-label="'+x[2]+'"><span>'+x[1]+'</span>'+x[2]+'</button>').join('')+
    (home?'<button class="zob home" style="left:88%;top:86%" data-k="home" aria-label="Go home"><span>🏠</span>Go home</button>':'');}
/* tapping things in the picture: each tappable thing has a (live) point and a size on screen */
function zoHot(list){ZO.hot.length=0;if(list)list.forEach(q=>ZO.hot.push({k:q[0],p:q[1],r:q[2]||70}));}
function zoCanvasTap(ev){if(!ZO.on||mode!=='zoo'||!ZO.hot.length)return;audioInit();const x=ev.clientX,y=ev.clientY,sc=Math.min(innerWidth,innerHeight)/390;let best=null,bd=1e9;
  for(let i=0;i<ZO.hot.length;i++){const h=ZO.hot[i];zoV.copy(h.p).project(cam);if(zoV.z>1)continue;const sx=(zoV.x+1)/2*innerWidth,sy=(1-zoV.y)/2*innerHeight,d=Math.hypot(sx-x,sy-y);if(d<h.r*sc&&d<bd){bd=d;best=h;}}
  if(best){zoSparkle(best.p);zoTapKey(best.k);}}
function zoTapKey(k){if(!ZO.on)return;ZO.tapK=k;ZO.lastTap=ZO.t;}

/* =====================================================================
   THE DIRECTOR: each part is a little script (a generator) that waits for time, taps or people
   parts: arrive -> gate -> map -> (an exhibit -> map)... -> bye
   ===================================================================== */
const zoW=s=>({k:'t',s}),zoWT=(keys,s)=>({k:'tap',keys,s}),zoWF=(f,s)=>({k:'fn',f,s});
function* zoTalk(k,x){const d=zoSay(k);yield zoW(d+(x||0));}
function zoWaitInit(w){if(!w)return {k:'t',until:ZO.t};if(w.k==='t')w.until=ZO.t+w.s;if(w.k==='tap'){w.until=ZO.t+(w.s||1e9);ZO.tapK=null;}if(w.k==='fn')w.until=ZO.t+(w.s||30);return w;}
function zoWaitDone(w){if(w.k==='t')return ZO.t>=w.until;
  if(w.k==='tap'){if(ZO.tapK&&w.keys.indexOf(ZO.tapK)>=0){ZO.wv=ZO.tapK;ZO.tapK=null;return true;}ZO.tapK=null;if(ZO.t>=w.until){ZO.wv=null;return true;}return false;}
  if(w.k==='fn'){if(w.f()||ZO.t>=w.until){ZO.wv=true;return true;}return false;}return true;}
function zoRun(){let g=0;while(ZO.gen&&g++<12){if(ZO.w&&!zoWaitDone(ZO.w))return;const v=ZO.wv;ZO.wv=undefined;let r;try{r=ZO.gen.next(v);}catch(e){console.error(e);r={done:true};}if(r.done){zoNext();continue;}ZO.w=zoWaitInit(r.value);}}
/* ask for a tap: say the line, show the buttons (and tappable things in the picture); returns the key, or null if nobody tapped.
   With no taps at all a grown-up helps, and the next waits get shorter so nothing drags. */
function* zoAsk(line,keys,glow,secs,hot){if(line)zoSay(line);zoBtns(keys,glow);zoHot(hot);const r=yield zoWT(keys,ZO.idleN>0?Math.min(secs||13,6):(secs||13));zoBtns([]);zoHot();
  if(r)ZO.idleN=0;else{if(!ZO.idleN)yield* zoTalk('help');ZO.idleN++;}return r;}
/* counting n things in the picture: tap (or wait) for each */
function* zoCount(line,pts,each){zoSay(line);for(let i=0;i<pts.length;i++){yield* zoAsk(null,['count'],'count',i?9:13,[['count',pts[i],80]]);zoPop();zoSparkle(pts[i]);if(each)each(i);yield* zoTalk('n'+(i+1),.15);}}
function zoCut(s){if(ZO.shot===s)return;ZO.shot=s;zoDip();ZO.camSnap=true;}
function zoSnap(){const s=ZO.snapNext;ZO.snapNext=false;return s;}
function zoNextUnvisited(){for(const k of ZOEXK)if(!ZO.visited[k])return k;return ZOEXK[0];}
function zoNext(){const s=ZO.seg;if(s==='arrive')return zoSeg('gate');if(s==='gate')return zoSeg('map');
  if(s==='map'){if(!ZO.choice||ZO.choice==='home')return zoSeg('bye');ZO.ex=ZO.choice;ZO.choice=null;return zoSeg('ex');}
  if(s==='ex'){if(!ZO.visited[ZO.ex]){ZO.visited[ZO.ex]=1;ZO.nVis++;}ZO.from=ZO.ex;return zoSeg(ZO.nVis>=ZOEX.length?'bye':'map');}
  ZO.gen=null;}
function zoSeg(s){ZO.seg=s;ZO.handsStill=false;ZO.w=null;ZO.wv=undefined;ZO.tapK=null;zoBtns([]);zoMap(false);zoHot();const F=ZO.F,W=ZO.W;F.all.forEach(f=>{f.post=null;f.gyFn=null;});W.leaves.visible=false;W.tap.visible=false;zoAnimReset();
  ZO.gen=s==='arrive'?zoPhArrive():s==='gate'?zoPhGate():s==='map'?zoPhMap():s==='ex'?ZOXG[ZO.ex]():zoPhBye();}
function zoSkip(){if(!ZO.on)return;if(ZO.seg==='bye'){setMode('menu');return;}try{speechSynthesis.cancel();}catch(e){}zoDip();ZO.snapNext=true;ZO.camSnap=true;zoCapOff();
  if(ZO.seg==='map')ZO.choice=ZO.nVis>=3?'home':zoNextUnvisited();zoNext();}

/* =====================================================================
   ANIMALS IN THEIR HOMES: where they start, how they wander, what the scripts ask of them
   ===================================================================== */
function zoBuildAnimals(W){const T=W.areas.trop,X=ZOTX;
  W.gor=zoGorilla(T,4);W.hip=zoHippo(T,1);W.ant=zoAnteater(T,1);W.birds=zoBirds(T,4);W.birds.A.forEach(a=>{a.cx=X+1;a.cz=2;});
  W.gir=zoGiraffe(W.areas.sav,3);W.zeb=zoZebra(W.areas.serg,3);W.ost=zoOstrich(W.areas.serg,2);W.lion=zoLion(W.areas.lion,2);W.roo=zoRoo(W.areas.roo,3);W.goat=zoGoat(W.areas.farm,3);
  [W.gor,W.hip,W.ant,W.gir,W.zeb,W.ost,W.lion,W.roo,W.goat].forEach(K=>K.A.forEach(a=>{a.hp=new THREE.Vector3();a.bp=new THREE.Vector3();a.wt=0;a.tgt=null;a.hold=false;}));
  /* the snakes in their three windows (snake wall at z=13; windows at X+3 anaconda, X python, X-3 tree boa) */
  const Z=14.35,an=zoSnake(T,{n:84,r:.075,head:'#4f5e26',col:(u,j)=>j>=5?'#c9c07a':(((u*44)|0)%3===0&&j>=1&&j<=3)||(((u*44+1.5)|0)%4===0&&(j===0||j===4))?'#16160e':'#55652a',
      spine:(u,t,S,o)=>{const p=S.ph+u*5.0,s=Math.sin(p),c=Math.cos(p);o.set(X+3+.78*s,.7+.075+.19*Math.pow(Math.max(0,c),2),Z+.95*s*c+.015*Math.sin(u*40+t*2));}}),
    py=zoSnake(T,{n:56,r:.06,head:'#5a4026',col:(u,j)=>j>=5?'#f0e6cc':Math.sin(u*46)>.1&&j>=1&&j<=4?'#d9b070':'#3a2818',
      spine:(u,t,S,o)=>{const k=S.k,sx=X+(u-.5)*1.15,sz=Z+.28*Math.sin(u*6.5-S.ph*3),th=u*6.2*Math.PI,rc=.21-.13*u,bx=X+rc*Math.cos(th),bz=Z+rc*Math.sin(th),by=.7+.06+.1*u+(u>.9?.05:0);
        o.set(zoL(sx,bx,k),zoL(.7+.06,by,k),zoL(sz,bz,k));}}),
    bo=zoSnake(T,{n:64,r:.045,head:'#2a9a40',col:(u,j)=>j>=5?'#d8e060':(j===2&&((u*60)|0)%3===0)?'#f4f4ea':'#1f9a3c',
      spine:(u,t,S,o)=>{const hx=X-3,by=1.33,bz=14.3;if(u>.84){const v=(u-.84)/.16;o.set(hx+.42+v*.18,by+.1+.05*Math.sin(v*3),bz-.02+.04*Math.sin(t*.8)*v);return;}
        const ph=u*2*Math.PI*2.7,dr=.11+.05*Math.sin(ph*.5)*0;o.set(hx-.5+u*1.1,by+dr*Math.cos(ph)-.09*(1-Math.cos(ph))*.5+.01*Math.sin(t+u*9),bz+dr*Math.sin(ph));}});
  W.snk=[an,py,bo];W.snk.forEach((S,i)=>{S.ph=i*.7;S.k=0;S.kw=0;S.sl=0;});}
/* a spot in a rectangle, away from where it is now */
function zoPick(a,R){const r=Math.random;for(let i=0;i<6;i++){const x=R[0]+r()*(R[1]-R[0]),z=R[2]+r()*(R[3]-R[2]);if(Math.hypot(x-a.x,z-a.z)>2){a.tgt=[x,z];return;}}a.tgt=[R[0]+(R[1]-R[0])/2,R[2]+(R[3]-R[2])/2];}
function zoWander(a,dt,R,spd,pause){if(a.hold){if(a.tgt){if(zoSteer(a,a.tgt[0],a.tgt[1],spd,dt))a.tgt=null;return true;}zoStop(a,dt);return false;}if(a.tgt){if(zoSteer(a,a.tgt[0],a.tgt[1],spd,dt)){a.tgt=null;a.wt=(pause||5)*(.6+Math.random()*.8);}return true;}zoStop(a,dt);a.wt-=dt;if(a.wt<=0)zoPick(a,R);return false;}
function zoNodeP(nd,x,y,z,out){out.set(x,y,z).applyMatrix4(nd.matrixWorld);return out;}
/* where the parts are, for taps and the camera (last frame's matrices: plenty close) */
function zoKindPts(K,hx,hy,hz,by){for(const a of K.A){zoNodeP(Array.isArray(a.N.head)?a.N.head[0]:a.N.head,hx||0,hy||0,hz||0,a.hp);zoNodeP(a.N.body,0,by||0,0,a.bp);}}
function zoAnimReset(){const W=ZO.W;if(!W)return;[W.gor,W.hip,W.ant,W.gir,W.zeb,W.ost,W.lion,W.roo,W.goat].forEach(K=>K.A.forEach(a=>{a.hold=false;a.tgt=null;}));}
/* everybody's starting places (on arrival in a place, behind the fade) */
function zoAnimArea(a){const W=ZO.W,X={trop:ZOTX,sav:ZOSX,serg:ZOZX,lion:ZOLX,roo:ZOKX,farm:ZOFX}[a];
  const put=(an,x,z,yaw,y,s)=>{an.x=x;an.z=z;an.yaw=yaw;an.y=y||0;an.spd=0;an.tgt=null;an.hold=false;an.wt=Math.random()*3;if(s)an.s=s;};
  if(a==='trop'){const G=W.gor.A;put(G[0],X-2,-12,.2,.35,1.12);put(G[1],X+3.5,-13,-.4,.35,.92);put(G[2],X-5,-13.5,.5,.35,.62);put(G[3],0,0,0,0,.32);G[3].ride=G[1];G.forEach(g=>{g.stand=0;g.beat=0;g.eat=0;g.sit=0;g.sitW=0;});
    const H=W.hip.A[0];put(H,X+19,5,-Math.PI/2,1.05,1);H.mode='land';H.fl=0;H.jaw=0;H.wig=0;const An=W.ant.A[0];put(An,X-12,4,Math.PI/2,.35,1);An.lick=0;An.sniff=0;
    W.snk.forEach(S=>{S.k=0;S.kw=0;S.sl=0;S.flick=0;});}
  if(a==='sav'){const G=W.gir.A;put(G[0],X+6,-14,-.5,-.12,1);put(G[1],X-9,-20,.6,-.12,.96);put(G[2],X+12,-24,-.2,-.12,.7);G.forEach(g=>{g.mode='graze';g.reach=0;g.tongue=0;g.neck=1;});}
  if(a==='serg'){W.zeb.A.forEach((z,i)=>{put(z,X-6+i*4,-12-i*2.5,.3*i,-.12,1);z.wantG=1;z.run=0;});W.ost.A.forEach((o,i)=>{put(o,X+8+i*3,-18+i*2,-.8,-.12,1);});W.run=0;}
  if(a==='lion'){const L=W.lion.A;put(L[0],X+1.1,-4.6,.35,1.2,1.05);L[0].male=1;L[0].lie=1;L[0].sleep=1;L[0].jaw=0;put(L[1],X-3.6,-2.2,-.5,-.12,.92);L[1].male=0;L[1].lie=1;L[1].sleep=0;L[1].jaw=0;}
  if(a==='roo'){const R=W.roo.A;put(R[0],X+3,-4.6,0,0,1);R[0].mom=1;R[0].joey=0;put(R[1],X-6,5.5,Math.PI,0,.95);put(R[2],X+10,6.5,Math.PI+.5,0,.9);R.forEach(r=>{r.hop=-9;r.wantG=0;r.nh=2+Math.random()*4;});}
  if(a==='farm'){const G=W.goat.A;put(G[0],X-2,-5,.5,0,1);put(G[1],X+3,-7,-.8,0,.9);put(G[2],X-5,-3,1.2,0,.85);G.forEach(g=>{g.wantG=1;g.pet=0;g.bleat=-9;});}}
function zoHipY(x){return x>ZOTX+16?1.05:x<ZOTX+13?.12:zoL(.12,1.05,(x-(ZOTX+13))/3);}
function zoRooHop(a,d){a.hop=ZO.t;a.hx0=a.x;a.hz0=a.z;a.hx1=a.x+Math.sin(a.yaw)*d;a.hz1=a.z+Math.cos(a.yaw)*d;}
/* each place's animals, every frame */
function zoTropUpd(dt){const W=ZO.W,t=ZO.t,X=ZOTX;
  for(const a of W.gor.A){if(a.ride)continue;const moving=zoWander(a,dt,[X-8,X+8,-17,-10.5],.5,7);if(!moving&&!a.hold&&a.wt>1.5&&a.i!==0)a.sitW=1;if(moving||a.hold)a.sitW=a.sitHold?1:0;a.sit+=(a.sitW-a.sit)*(1-Math.exp(-dt/.6));}
  zoGorPose(W.gor,t,dt);zoKindPts(W.gor,0,.05,.1,.2);
  const H=W.hip.A[0];if(H.tgt){if(zoSteer(H,H.tgt[0],H.tgt[1],.45,dt,1.5))H.tgt=null;}else zoStop(H,dt);H.fl+=((H.mode==='up'?.32:0)-H.fl)*(1-Math.exp(-dt/.7));H.y=zoHipY(H.x)+H.fl;
  zoHipPose(W.hip,t,dt);zoKindPts(W.hip,0,.05,.3);if(H.mode==='swim'&&H.fl<.05&&H.x<X+12.5&&((t*3)|0)!==((t*3-dt*3)|0))zoBubEmit(H.hp.x,H.hp.y,H.hp.z,.93,2,.15);
  const An=W.ant.A[0];zoWander(An,dt,[X-16.5,X-9,-1.5,9.5],.45,5);zoAntPose(W.ant,t,dt);zoKindPts(W.ant,0,-.1,.4);
  zoBirdPose(W.birds,t,dt);for(const S of W.snk){S.k+=(S.kw-S.k)*(1-Math.exp(-dt/.8));S.ph+=dt*(.025+.22*S.sl);zoSnakeUpd(S,t);}
  W.fallT.offset.y+=dt*1.6;const M=W.mist;for(let i=0;i<M.n;i++){const u=(M.sd[i*4]+t*.06*(.5+M.sd[i*4+1]))%1;M.pos[i*3]=M.x+(M.sd[i*4+2]-.5)*5+Math.sin(t*.3+i)*.3;M.pos[i*3+1]=.4+u*3.2;M.pos[i*3+2]=M.z+(M.sd[i*4+3]-.5)*5;}M.pts.geometry.attributes.position.needsUpdate=true;
  if(W.hipW.material.map)W.hipW.material.map.offset.set(t*.01,t*.007);}
function zoSavUpd(dt){const W=ZO.W,t=ZO.t,X=ZOSX;for(const a of W.gir.A){const mv=zoWander(a,dt,[X-18,X+18,-30,-8],1.0,8);if(a.mode!=='reach')a.mode=mv?'walk':'graze';}zoGirPose(W.gir,t,dt);zoKindPts(W.gir,0,0,.2,.1);}
function zoSergUpd(dt){const W=ZO.W,t=ZO.t,X=ZOZX;const herd=W.zeb.A.concat(W.ost.A);
  if(W.run>0){W.runA+=dt*.42;herd.forEach((a,i)=>{const k=i<3?0:1,th=W.runA+(k?.25:0)-i*.12,rx=17-i*.6,rz=8.5-i*.3;zoSteer(a,X+Math.cos(th+.35)*rx,-17+Math.sin(th+.35)*rz,k?8:6.2,dt,4);});W.run-=dt;}
  else herd.forEach((a,i)=>zoWander(a,dt,[X-22,X+22,-30,-6],i<3?.8:1.0,6));
  W.zeb.A.forEach(a=>a.wantG=1);zoZebPose(W.zeb,t,dt);zoOstPose(W.ost,t,dt);zoKindPts(W.zeb,0,0,.15);zoKindPts(W.ost,0,0,0);}
function zoLionUpd(dt){const W=ZO.W,t=ZO.t;const F=W.lion.A[1];F.look=.5*Math.sin(t*.25);zoLionPose(W.lion,t,dt);zoKindPts(W.lion,0,.05,.12);}
function zoRooUpd(dt){const W=ZO.W,t=ZO.t,X=ZOKX;for(const a of W.roo.A){if(a.hold)continue;a.nh-=dt;if(a.nh<0&&t-a.hop>.7){const sd=a.z>0?1:-1;let ty=a.yaw+(Math.random()-.5)*1.2;const nx=a.x+Math.sin(ty)*1.1,nz=a.z+Math.cos(ty)*1.1;
      if(nx<X-18||nx>X+18||Math.abs(nz)<3||Math.abs(nz)>12)ty=Math.atan2(X-a.x,sd*7-a.z);a.yaw=ty;zoRooHop(a,1.1);a.nh=1.2+Math.random()*(a.wantG?6:3);a.wantG=Math.random()<.5;}}
  zoRooPose(W.roo,t,dt);zoKindPts(W.roo,0,.05,.1);for(const a of W.roo.A)zoNodeP(a.N.joey,0,.05,.03,a.bp);}
function zoFarmUpd(dt){const W=ZO.W,t=ZO.t,X=ZOFX;for(const a of W.goat.A)zoWander(a,dt,[X-7,X+7,-8.5,-2.5],.5,4);zoGoatPose(W.goat,t,dt);zoKindPts(W.goat,0,0,.1,.2);}

/* ---------- the parking lot, the hand stamp, the zoo manners ---------- */
const ZOMAPK=[33,.2];
function* zoPhArrive(){const F=ZO.F,K=F.K,W=ZO.W;zoArea('lot');ZO.handsOn=false;ZO.from=null;W.vanX=-31;W.van.position.x=W.vanX;
  [K,F.M,F.D].forEach(f=>{f.g.visible=false;f.blob.visible=false;});ZO.shot='a_van';ZO.camSnap=true;zoVan();
  yield zoWF(()=>W.vanX>=-12.01,6);W.van.position.x=-12;yield* zoTalk('lot',.2);
  zoCut('a_fam');[K,F.M,F.D].forEach(f=>{f.g.visible=true;});zoPlaceFam(-12.6,10.9,Math.PI/2);zoPlace(F.M,-13.6,10.6,Math.PI/2);zoPlace(F.D,-11.6,10.6,Math.PI/2);zoFamDo('look');
  yield zoW(.6);zoDo(K,'lookup');yield* zoTalk('park',.2);zoDo(K,'idle');zoWalk(F.M,[[F.M.px,F.M.pz],[-13.0,11.4]],.8,Math.PI/2);zoWalk(F.D,[[F.D.px,F.D.pz],[-12.2,10.4]],.8,Math.PI/2);
  const r=yield* zoAsk('hands',['hands'],'hands',12);ZO.handsOn=true;ZO.handsStill=true;zoChime();yield* zoTalk('handsY',.1);
  zoWalkFam([[-12.6,10.9],[-6,8],[0,4],[10,4],[14.6,4.1]],Math.PI,1.05);ZO.shot='a_walk';
  yield zoWF(()=>!K.rt,30);}
function* zoPhGate(){const F=ZO.F,K=F.K,S=F.S,W=ZO.W;const sn=zoSnap();zoArea('lot');ZO.handsOn=true;ZO.handsStill=true;
  if(sn){zoDip();ZO.camSnap=true;}if(sn||Math.hypot(K.px-14.6,K.pz-4.1)>.3)zoPlaceFam(14.6,4.1,Math.PI);
  zoPlace(S,15.2,1.05,0);zoDo(S,'idle');zoCut('a_gate');zoFamDo('lookup');yield* zoTalk('gate',.2);zoFamDo('idle');
  /* the stamp: our girl holds out her hand; the keeper at the booth stamps it */
  ZO.shot='a_booth';ZO.handsOn=false;zoWalk(K,[[K.px,K.pz],[15.0,2.15]],.6,Math.PI);yield zoW(.8);zoDo(K,'hand');K.hip.getWorldPosition(zoV6);zoV6.y-=.05;zoV6.z-=.3;W.handP.copy(zoV6);
  zoDo(S,'hello');yield* zoTalk('hello',.1);zoDo(S,'idle');
  const r=yield* zoAsk('stamp',['stamp'],'stamp',12,[['stamp',W.handP,110]]);ZO.shot='a_hand';zoDo(S,'point');yield zoW(.5);zoStampS();zoSparkle(W.handP);yield zoW(.3);zoDo(K,'yay');yield* zoTalk('stamped',.2);addStar(1);zoDo(K,'idle');zoDo(S,'idle');
  /* through the gate to the plaza and the big map */
  ZO.handsOn=true;zoWalkFam([[K.px,K.pz],[15.2,4],[24,4],[ZOMAPK[0],ZOMAPK[1]]],Math.PI,1.05);ZO.shot='a_walk';zoWalk(S,[[S.px,S.pz],[15.2,3.2],[24,3.2],[35.4,-.8]],1.1,-Math.PI/2+.4);
  yield zoWF(()=>!K.rt,25);ZO.shot='a_keeper';zoFamFace(zoYaw(K.px,K.pz,S.px,S.pz));yield zoW(.4);
  yield* zoTalk('rules',.1);ZO.handsOn=false;
  const R=[['fence','stay'],['quiet','shh'],['nofeed','stay'],['hold','idle']];
  for(const q of R){yield* zoAsk(q[0],[q[0]],q[0],11);zoChime();zoDo(K,q[1]);if(q[0]==='hold'){ZO.handsOn=true;ZO.handsStill=true;}yield zoW(1.4);zoDo(K,'idle');}
  zoDo(K,'yay');zoDo(S,'clap');yield* zoTalk('good',.2);addStar(1);zoDo(K,'idle');zoDo(S,'idle');zoFamFace(Math.PI);}

/* ---------- the map: the child chooses where to go ---------- */
function* zoPhMap(){const F=ZO.F,K=F.K,S=F.S;zoArea('lot');const sn=zoSnap();ZO.handsOn=true;ZO.handsStill=true;
  if(sn||ZO.from){zoDip();ZO.camSnap=true;if(ZO.from&&!sn){zoPlaceFam(26,4,Math.PI/2);zoWalkFam([[26,4],[29,2],ZOMAPK],Math.PI,1.0);}else zoPlaceFam(ZOMAPK[0],ZOMAPK[1],Math.PI);}
  else if(Math.hypot(K.px-ZOMAPK[0],K.pz-ZOMAPK[1])>.1)zoWalkFam([[K.px,K.pz],ZOMAPK],Math.PI,1.0);
  zoPlace(S,35.4,-.8,-Math.PI/2+.4);zoFamDo('idle');ZO.shot='a_plaza';ZO.from=null;
  zoSay(ZO.nVis===0?'map':ZO.nVis>=3?'map3':'map2');zoMap(true);
  let r=yield zoWT(ZOEXK.concat(['home']),24);zoMap(false);
  if(!r){yield* zoTalk('auto');r=ZO.nVis>=3?'home':zoNextUnvisited();}
  ZO.choice=r;zoChime();yield* zoTalk('go_'+r,.1);}

/* ---------- goodbye: back by the gate, wave to the zoo ---------- */
function* zoPhBye(){const F=ZO.F,K=F.K,S=F.S;zoSnap();zoArea('lot');zoDip();ZO.camSnap=true;zoPlaceFam(25.4,4,-Math.PI/2);zoPlace(S,23.4,1.6,.9);ZO.handsOn=true;ZO.handsStill=true;ZO.shot='a_bye';
  yield zoW(.4);zoSay('bye');zoFamFace(Math.PI/2+.4);zoFamDo('wave');zoDo(S,'wave');yield zoW(3.2);zoFinish();yield zoW(30);}
function zoFinish(){if(ZO.fin)return;ZO.fin=true;const id=ZO.id;zoBtns([]);zoMap(false);addStar(3);confetti();try{snd.fanfare();}catch(e){}zoSay('end');const F=ZO.F;ZO.handsOn=false;
  zoFamDo('wave');zoDo(F.S,'wave');
  setTimeout(()=>{if(ZO.on&&ZO.id===id&&mode==='zoo')confetti();},1800);clearTimeout(ZO.homeT);ZO.homeT=setTimeout(()=>{if(ZO.on&&ZO.id===id&&mode==='zoo')setMode('menu');},8500);}

/* ---------- coming into an exhibit and going back out to the map ---------- */
function* zoComeIn(a,pts,face,o){const F=ZO.F,K=F.K;o=o||{};const cut=ZO.area!==a||o.cut;zoArea(a);const sn=zoSnap();if(cut||sn){zoDip();ZO.camSnap=true;}ZO.handsOn=true;ZO.handsStill=false;const gy=o.gy||0;
  const L=pts[pts.length-1];if(sn||pts.length<2)zoPlaceFam(L[0],L[1],face,gy);
  else{if(cut)zoPlaceFam(pts[0][0],pts[0][1],Math.atan2(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]),gy);zoWalkFam(pts,face,o.sp||1.05);}
  zoFamDo('idle');yield zoW(.05);}
function* zoGoOut(line){const F=ZO.F;F.K.post=F.M.post=F.D.post=null;ZO.handsOn=true;if(line){zoDo(F.K,'wave');zoDo(F.M,'wave');yield* zoTalk(line,.1);}zoFamDo('idle');addStar(1);yield zoW(.3);}
function* zoTropIn(){if(!ZO.trop){ZO.trop=1;const F=ZO.F;yield* zoComeIn('trop',[[ZOTX,27.5],[ZOTX,23.5]],Math.PI,{cut:true});ZO.shot='t_door';yield zoWF(()=>!F.K.rt,6);zoFamDo('lookup');yield* zoTalk('tf_in',.2);zoBird();yield* zoTalk('tf_mist',.2);zoFamDo('idle');}}

/* ---------- gorillas ---------- */
function* zoExGor(){const F=ZO.F,K=F.K,W=ZO.W,G=W.gor.A,X=ZOTX;yield* zoTropIn();
  yield* zoComeIn('trop',[[X+.6,-1.5],[X,-6.4]],Math.PI,{cut:true});ZO.shot='t_gor';yield zoWF(()=>!K.rt,6);zoFamDo('look');
  G.forEach(g=>{g.hold=true;g.tgt=null;g.sitW=0;});G[1].sitHold=1;G[2].sitHold=1;G[1].sitW=1;G[2].sitW=1;G[0].tgt=[X-1,-10.8];
  yield* zoTalk('g_in',.2);ZO.shot='t_gor0';let r=yield* zoAsk('g_sb',['sb'],'sb',13,[['sb',G[0].hp,120]]);if(r){zoPop();zoSparkle(G[0].hp);}zoDo(K,'point');yield* zoTalk('g_sb2',.3);zoDo(K,'look');
  ZO.shot='t_gor';yield* zoCount('g_count',[G[0].hp,G[1].hp,G[2].hp,G[3].hp]);yield* zoTalk('g_four',.2);
  ZO.shot='t_gor1';G[1].sitHold=0;G[1].sitW=0;G[1].tgt=[X+2,-10.6];yield zoW(.6);zoDo(F.M,'point');yield* zoTalk('g_baby',.6);zoDo(F.M,'idle');
  ZO.shot='t_gor0';r=yield* zoAsk('g_walk',['walk'],'walk',12,[['walk',G[0].hp,120]]);G[0].tgt=[X+3.5,-11];zoDo(K,'march');yield* zoTalk('g_walked',.3);yield zoWF(()=>!G[0].tgt,7);zoDo(K,'idle');
  G[0].tgt=null;G[0].yaw=-.2;r=yield* zoAsk('g_beat',['thump'],'thump',12,[['thump',G[0].hp,120]]);G[0].stand=1;yield zoW(.4);G[0].beat=1;zoThump();zoDo(K,'thump');yield* zoTalk('g_beat2',.2);G[0].beat=0;G[0].stand=0;zoDo(K,'look');
  ZO.shot='t_gor';r=yield* zoAsk('g_eat',['leaf','burger'],null,13);G.forEach(g=>{g.sitHold=1;g.sitW=1;g.eat=1;});zoMunch();
  if(r==='burger')yield* zoTalk('g_eatN',.3);else{zoDo(K,'yay');yield* zoTalk('g_eatY',.3);}zoDo(K,'look');yield zoW(1);G.forEach(g=>{g.eat=0;g.sitHold=0;g.hold=false;});
  yield* zoGoOut('g_bye');}
/* ---------- pygmy hippo ---------- */
function* zoExHip(){const F=ZO.F,K=F.K,W=ZO.W,H=W.hip.A[0],X=ZOTX;yield* zoTropIn();
  yield* zoComeIn('trop',[[X+2.6,6.4],[X+6.6,4.8]],Math.PI/2,{cut:true});ZO.shot='t_hip';yield zoWF(()=>!K.rt,6);zoFamDo('look');
  H.mode='land';H.tgt=[X+18.4,4.6];yield* zoTalk('h_in',.3);
  ZO.shot='t_sign';zoDo(F.D,'point');let r=yield* zoAsk('h_size',['big','small'],null,13);zoDo(F.D,'idle');if(r==='big')yield* zoTalk('h_sizeN',.2);else{zoDo(K,'yay');yield* zoTalk('h_sizeY',.2);}zoDo(K,'look');
  ZO.shot='t_hip';r=yield* zoAsk('h_wade',['splash'],'splash',12,[['splash',H.hp,120]]);H.mode='wade';H.tgt=[X+14.2,5];yield zoWF(()=>!H.tgt,8);zoSplash(true);zoBubEmit(H.hp.x,.9,H.hp.z,.95,6,.6);yield* zoTalk('h_waded',.2);
  H.tgt=null;H.yaw=-Math.PI/2-.35;yield zoW(.6);r=yield* zoAsk('h_open',['open'],'open',12,[['open',H.hp,120]]);H.jaw=1;zoGrunt();zoDo(K,'roar');yield* zoTalk('h_opened',.4);H.jaw=0;zoDo(K,'look');
  r=yield* zoAsk('h_dive',['dive'],'dive',12,[['dive',H.hp,120]]);H.mode='swim';H.tgt=[X+10.2,4.4];ZO.shot='t_hipu';zoBlub();yield* zoTalk('h_bub',.2);yield zoWF(()=>!H.tgt,8);H.yaw=-Math.PI/2+.6;
  r=yield* zoAsk('h_up',['up'],'up',12,[['up',H.hp,120]]);H.mode='up';H.wig=1;zoSplash(false);yield zoW(.8);zoDo(K,'yay');yield* zoTalk('h_peek',.2);zoDo(K,'look');yield* zoTalk('h_food',.2);H.wig=0;
  ZO.shot='t_hip';yield* zoGoOut('h_bye');}
/* ---------- giant anteater ---------- */
function* zoExAnt(){const F=ZO.F,K=F.K,W=ZO.W,A=W.ant.A[0],X=ZOTX;yield* zoTropIn();
  yield* zoComeIn('trop',[[X-1.6,6.6],[X-4.6,4.0]],-Math.PI/2,{cut:true});ZO.shot='t_ant';yield zoWF(()=>!K.rt,6);zoFamDo('look');
  A.hold=true;A.tgt=[X-9.4,4.2];yield* zoTalk('a_in',.2);yield zoWF(()=>!A.tgt,6);A.yaw=Math.PI/2+.3;
  ZO.shot='t_ant1';let r=yield* zoAsk('a_nose',['nose'],'nose',12,[['nose',A.hp,110]]);A.sniff=1;zoPop();yield* zoTalk('a_nose2',.3);
  /* to the termite mound: lick, lick, lick */
  A.tgt=[X-11.6,2.9];yield zoWF(()=>!A.tgt,6);A.yaw=zoYaw(A.x,A.z,X-13.5,1.5);ZO.shot='t_ant2';zoSay('a_lick');
  for(let i=0;i<3;i++){yield* zoAsk(null,['lick'],'lick',i?9:13,[['lick',A.hp,110]]);A.lick=1;zoMunch();zoSparkle(A.hp);yield* zoTalk('n'+(i+1),.5);A.lick=0;}
  A.lick=1;yield* zoTalk('a_ants',.3);A.lick=0;A.sniff=0;ZO.shot='t_ant';zoDo(F.D,'point');yield* zoTalk('a_tail',.4);zoDo(F.D,'idle');
  r=yield* zoAsk('a_walk',['walk'],'walk',12,[['walk',A.hp,110]]);A.tgt=[X-10,8];zoDo(K,'march');yield* zoTalk('a_walked',.2);zoDo(K,'look');
  r=yield* zoAsk('a_eat',['ants','cake'],null,13);if(r==='cake')yield* zoTalk('a_eatN',.2);else{zoDo(K,'yay');yield* zoTalk('a_eatY',.2);}zoDo(K,'look');A.hold=false;
  yield* zoGoOut('a_bye');}
/* ---------- snakes ---------- */
function* zoExSnk(){const F=ZO.F,K=F.K,M=F.M,W=ZO.W,X=ZOTX,S=W.snk;yield* zoTropIn();
  yield* zoComeIn('trop',[[X-.2,7.6],[X,11.2]],0,{cut:true});ZO.shot='t_snk';yield zoWF(()=>!K.rt,6);zoFamDo('look');
  zoDo(M,'point');yield* zoTalk('s_in',.2);zoDo(M,'idle');let r=yield* zoAsk('s_quiet',['quiet'],'quiet',12);zoDo(K,'shh');zoDo(F.D,'shh');yield* zoTalk('s_quietY',.2);zoDo(K,'look');zoDo(F.D,'idle');
  ZO.shot='t_snkB';r=yield* zoAsk('s_tongue',['flick'],'flick',12,[['flick',S[2].hd.position,110]]);S.forEach(s=>s.flick=1);zoHiss();yield* zoTalk('s_flicked',.3);S.forEach(s=>s.flick=0);
  ZO.shot='t_snk';r=yield* zoAsk('s_long',['long','short'],null,13,[['long',S[0].hd.position,140],['short',S[1].hd.position,120]]);if(r==='short')yield* zoTalk('s_longN',.2);else{zoDo(K,'yay');yield* zoTalk('s_longY',.2);}zoDo(K,'look');
  ZO.shot='t_snkP';r=yield* zoAsk('s_ball',['curl'],'curl',12,[['curl',S[1].hd.position,120]]);S[1].kw=1;yield* zoTalk('s_balled',.6);
  ZO.shot='t_snkB';zoDo(M,'point');r=yield* zoAsk('s_col',['green','red'],null,13);zoDo(M,'idle');if(r==='red')yield* zoTalk('s_colN',.2);else{zoDo(K,'yay');yield* zoTalk('s_colY',.2);}zoDo(K,'look');
  ZO.shot='t_snkA';S[1].kw=0;r=yield* zoAsk('s_legs',['slither'],'slither',12,[['slither',S[0].hd.position,140]]);S.forEach(s=>s.sl=1);yield* zoTalk('s_slid',.8);S.forEach(s=>s.sl=0);
  ZO.shot='t_snk';yield* zoGoOut('s_bye');}
/* ---------- giraffes (Dad lifts her up on the high deck) ---------- */
function* zoExGir(){const F=ZO.F,K=F.K,D=F.D,S=F.S,W=ZO.W,G=W.gir.A,X=ZOSX;
  yield* zoComeIn('sav',[[X+4.6,12.5],[X+4.6,10.2]],Math.PI,{cut:true});ZO.shot='s_stairs';yield* zoTalk('r_in',.1);yield zoWF(()=>!K.rt,5);
  /* up the stairs (behind a fade) onto the deck */
  zoDip();ZO.camSnap=true;zoPlaceFam(X+.4,2.35,Math.PI,ZODECK);zoPlace(S,X+2.4,2.2,Math.PI,ZODECK);zoDo(S,'idle');ZO.shot='s_deck';yield zoW(.3);
  /* Dad lifts her up: she rises in front of him */
  zoPlace(D,X+.4,2.95,Math.PI,ZODECK);zoPlace(F.M,X-.7,2.4,Math.PI,ZODECK);ZO.handsOn=false;zoDo(D,'lift');zoDo(K,'dangle');K.post=null;D.post=zoLiftPost;
  for(let i=0;i<20;i++){K.gy=K.fy=ZODECK+.5*ss(0,1,i/19);yield zoW(.03);}zoFamFace(Math.PI);
  yield* zoTalk('r_tall',.3);G[0].hold=true;G[0].tgt=[X+5,-6];
  ZO.shot='s_yard';let r=yield* zoAsk('r_spots',['spots'],'spots',12,[['spots',G[1].bp,140],['spots',G[2].bp,120]]);zoPop();yield* zoTalk('r_spots2',.3);
  yield* zoCount('r_count',[G[0].hp,G[1].hp,G[2].hp]);yield* zoTalk('r_three',.2);
  /* feeding: the keeper holds out leaves; the giraffe comes and wraps them up with its long tongue */
  S.post=zoLeafPost;W.leaves.visible=true;zoDo(S,'point');G[0].tgt=[X+2.3,-1.3];ZO.shot='s_feed';
  r=yield* zoAsk('r_feed',['leaves'],'leaves',14,[['leaves',W.leafP,120]]);yield zoWF(()=>!G[0].tgt,8);G[0].yaw=0;G[0].mode='reach';
  for(let i=0;i<30;i++){G[0].reach=ss(0,1,i/29);yield zoW(.04);}G[0].tongue=1;zoMunch();yield* zoTalk('r_tongue',.2);W.leaves.visible=false;S.post=null;zoDo(S,'idle');G[0].tongue=0;
  r=yield* zoAsk('r_tallQ',['tall','shortT'],null,13);if(r==='shortT')yield* zoTalk('r_tallN',.2);else yield* zoTalk('r_tallY',.2);
  for(let i=0;i<20;i++){G[0].reach=1-ss(0,1,i/19);K.gy=K.fy=ZODECK+.5*(1-ss(0,1,i/19));yield zoW(.03);}G[0].hold=false;G[0].mode='graze';D.post=null;zoDo(K,'idle');zoDo(D,'idle');
  ZO.shot='s_deck';yield* zoGoOut('r_bye');}
/* ---------- zebras and ostriches ---------- */
function* zoExZeb(){const F=ZO.F,K=F.K,W=ZO.W,Z=W.zeb.A,O=W.ost.A,X=ZOZX;
  yield* zoComeIn('serg',[[X-5,7.6],[X,5.6]],Math.PI,{cut:true});ZO.shot='z_view';yield zoWF(()=>!K.rt,6);zoFamDo('look');
  Z.forEach((z,i)=>{z.hold=true;z.tgt=[X-3.4+i*3.2,-3.4-i*.9];});yield* zoTalk('z_in',.2);ZO.shot='z_close';
  let r=yield* zoAsk('z_pat',['stripes','spots'],null,13);if(r==='spots')yield* zoTalk('z_patN',.2);else{zoDo(K,'yay');yield* zoTalk('z_patY',.2);}zoDo(K,'look');
  yield* zoCount('z_count',[Z[0].hp,Z[1].hp,Z[2].hp]);yield* zoTalk('z_three',.2);
  ZO.shot='z_ost';O[0].hold=true;O[0].tgt=[X+5.5,-4];zoDo(F.D,'point');yield* zoTalk('z_ost',.3);zoDo(F.D,'idle');
  ZO.shot='z_run';r=yield* zoAsk('z_run',['run'],'run',12);Z.concat(O).forEach(a=>{a.hold=false;a.tgt=null;});W.run=9;W.runA=0;zoHoof(14);zoDo(K,'yay');yield* zoTalk('z_ran',.3);yield zoW(2.5);zoDo(K,'look');
  r=yield* zoAsk('z_fast',['fast','slow'],null,13);if(r==='slow')yield* zoTalk('z_fastN',.2);else yield* zoTalk('z_fastY',.2);
  ZO.shot='z_view';yield* zoGoOut('z_bye');}
/* ---------- lions ---------- */
function* zoExLion(){const F=ZO.F,K=F.K,W=ZO.W,L=W.lion.A,X=ZOLX;
  yield* zoComeIn('lion',[[X-4,7.4],[X,4.7]],Math.PI,{cut:true});ZO.shot='l_view';yield zoWF(()=>!K.rt,6);zoFamDo('look');
  yield* zoTalk('l_in',.2);let r=yield* zoAsk('l_shh',['quiet'],'quiet',12);zoFamDo('shh');yield* zoTalk('l_shhY',.3);zoFamDo('look');
  ZO.shot='l_close';r=yield* zoAsk('l_mane',['mane'],'mane',12,[['mane',L[0].hp,130]]);zoPop();zoDo(K,'point');yield* zoTalk('l_mane2',.3);zoDo(K,'look');
  for(let i=0;i<20;i++){L[0].sleep=1-i/19;yield zoW(.04);}L[0].jaw=.85;zoYawn();yield* zoTalk('l_wake',.2);L[0].jaw=0;
  r=yield* zoAsk('l_roar',['roar'],'roar',12,[['roar',L[0].hp,130]]);L[0].jaw=1;zoRoar();zoFamDo('roar');yield zoW(1.5);L[0].jaw=0;yield* zoTalk('l_roared',.6);zoFamDo('look');
  ZO.shot='l_view';yield* zoCount('l_count',[L[0].hp,L[1].hp]);yield* zoTalk('l_two',.2);
  for(let i=0;i<20;i++){L[0].sleep=i/19;yield zoW(.05);}yield* zoTalk('l_sleep',.3);
  yield* zoGoOut('l_bye');}
/* ---------- kangaroos ---------- */
function* zoExRoo(){const F=ZO.F,K=F.K,W=ZO.W,R=W.roo.A,X=ZOKX;
  yield* zoComeIn('roo',[[X-9,0],[X+2.6,.35]],Math.PI,{cut:true});ZO.shot='k_walk';yield* zoTalk('k_in',.1);yield zoWF(()=>!K.rt,10);zoFamDo('look');ZO.shot='k_view';
  R[0].hold=true;R[0].x=X+3.2;R[0].z=-4.6;R[0].yaw=0;yield* zoTalk('k_path',.2);
  zoSay('k_hop');R[0].yaw=Math.PI/2;for(let i=0;i<3;i++){yield* zoAsk(null,['hop'],'hop',i?9:13,[['hop',R[0].hp,120]]);zoRooHop(R[0],1.0);zoDo(K,'hop');zoHoof(2);yield* zoTalk('n'+(i+1),.5);zoDo(K,'look');}
  yield* zoTalk('k_hops',.2);R[0].yaw=-.35;yield zoW(.6);
  ZO.shot='k_joey';zoDo(F.M,'point');let r=yield* zoAsk('k_joey',['peek'],'peek',13,[['peek',R[0].bp,120]]);zoDo(F.M,'idle');for(let i=0;i<15;i++){R[0].joey=ss(0,1,i/14);yield zoW(.04);}zoPop();zoDo(K,'yay');yield* zoTalk('k_joey2',.3);zoDo(K,'look');
  ZO.shot='k_view';yield* zoTalk('k_tail',.3);R[0].hold=false;R[0].joey=.6;
  yield* zoGoOut('k_bye');}
/* ---------- the farm ---------- */
function* zoExFarm(){const F=ZO.F,K=F.K,W=ZO.W,G=W.goat.A,X=ZOFX;
  yield* zoComeIn('farm',[[X-6,4],[X,3.2],[X,.6],[X+1,-.5]],Math.PI,{cut:true});ZO.shot='f_pen';yield* zoTalk('f_in',.1);yield zoWF(()=>!K.rt,10);zoFamDo('look');
  let r=yield* zoAsk('f_say',['goat'],'goat',12,[['goat',G[1].hp,120],['goat',G[2].hp,120],['goat',G[0].hp,120]]);G.forEach(g=>g.bleat=ZO.t);zoBleat();yield* zoTalk('f_maa',.3);
  yield* zoCount('f_count',[G[0].hp,G[1].hp,G[2].hp],i=>{G[i].bleat=ZO.t;});yield* zoTalk('f_three',.2);
  /* goat number one comes over; pet gently */
  G[0].hold=true;G[0].tgt=[X+1.3,-1.8];yield zoWF(()=>!G[0].tgt,8);G[0].yaw=Math.PI/2;G[0].wantG=0;ZO.shot='f_pet';
  r=yield* zoAsk('f_pet',['pet'],'pet',12,[['pet',G[0].bp,120]]);ZO.handsOn=false;zoDo(K,'pet');K.post=f=>{zoV4.copy(G[0].bp);zoV4.y+=.22+.03*Math.sin(ZO.t*5);zoV4.x+=.12*Math.sin(ZO.t*2.6);zoHandTo(f,1,zoV4);};G[0].pet=1;
  yield* zoTalk('f_soft',.6);K.post=null;G[0].pet=0;zoDo(K,'idle');G[0].hold=false;ZO.shot='f_pen';zoDo(F.D,'stay');yield* zoTalk('f_nofeed',.3);zoDo(F.D,'idle');
  /* out of the pen to the sink */
  ZO.handsOn=true;zoWalkFam([[K.px,K.pz],[X,.6],[X+3,3.2],[X+6.5,6.0]],0,1.0);ZO.shot='f_walk';yield zoWF(()=>!K.rt,12);ZO.shot='f_sink';
  r=yield* zoAsk('f_wash',['wash'],'wash',12);ZO.handsOn=false;W.tap.visible=true;zoDo(K,'wash');zoScrub();for(let i=0;i<5;i++)zoBubEmit(ZOFX+6.5,.95,6.4,1.4,2,.2);yield* zoTalk('f_washed',.6);W.tap.visible=false;zoDo(K,'yay');yield zoW(.6);
  yield* zoGoOut('f_bye');}
const ZOXG={gor:zoExGor,hip:zoExHip,ant:zoExAnt,snk:zoExSnk,gir:zoExGir,zeb:zoExZeb,lion:zoExLion,roo:zoExRoo,farm:zoExFarm};

/* =====================================================================
   LIGHT, FOG AND LENS FOR EACH PLACE; THE CAMERA'S SHOTS
   ===================================================================== */
const ZOOUT={bg:'#a9c8e8',hemi:[.95,'#e8f0ff','#6a7050'],sun:[1.55,40,70,25],fog:['#c9d9c4',55,190],near:.25,far:260};
const ZOLIT={lot:ZOOUT,sav:ZOOUT,serg:ZOOUT,lion:ZOOUT,roo:ZOOUT,farm:ZOOUT,
  trop:{bg:'#d6dfcf',hemi:[1.05,'#fff8e0','#4a5a38'],sun:[.85,12,40,18],fog:['#c4d0bc',24,80],near:.2,far:90}};
const ZOCX={lot:[6,4],trop:[ZOTX,0],sav:[ZOSX,-10],serg:[ZOZX,-14],lion:[ZOLX,-10],roo:[ZOKX,0],farm:[ZOFX,-4]};
function zoArea(a){if(ZO.area===a)return;ZO.area=a;const W=ZO.W,L=ZOLIT[a],c=ZOCX[a];for(const k in W.areas)W.areas[k].visible=k===a;W.sky.visible=a!=='trop';
  W.scene.background.set(L.bg);W.hemi.intensity=L.hemi[0];W.hemi.color.set(L.hemi[1]);W.hemi.groundColor.set(L.hemi[2]);W.sun.intensity=L.sun[0];W.sun.position.set(c[0]+L.sun[1],L.sun[2],c[1]+L.sun[3]);W.sun.target.position.set(c[0],0,c[1]);W.sun.target.updateMatrixWorld();
  W.scene.fog.color.set(L.fog[0]);W.scene.fog.near=L.fog[1];W.scene.fog.far=L.fog[2];cam.near=L.near;cam.far=L.far;cam.updateProjectionMatrix();
  W.leaves.visible=false;zoCrowd(a);zoAnimArea(a);}
function zoShot(P,L){const tl=innerWidth<innerHeight,tp=(a,b)=>tl?b:a,F=ZO.F,K=F.K,kp=K.g.position,W=ZO.W;let pb=true;const T=ZOTX;
  switch(ZO.shot){
  case 'a_van':P.set(-1,3.0,13.2);L.set(W.van.position.x,.9,8.4);break;
  case 'a_fam':P.set(-7.4,1.55,14.2);L.set(-12.4,1.0,10.6);break;
  case 'a_walk':P.set(kp.x-4.4,2.2,kp.z+3.6);L.set(kp.x+3,1.0,kp.z-.6);break;
  case 'a_gate':P.set(10.2,1.9,8.4);L.set(19.5,3.2,3);break;
  case 'a_booth':P.set(12.6,1.45,5.6);L.set(15.3,1.15,1.4);break;
  case 'a_hand':P.set(13.9,1.15,3.8);L.set(15.2,.75,1.9);pb=false;break;
  case 'a_keeper':P.set(30.3,1.5,3.8);L.set(34.2,1.0,-.2);break;
  case 'a_plaza':P.set(33,tp(2.0,2.3),tp(4.8,6.4));L.set(33,tp(2.0,1.6),-4.2);pb=false;break;
  case 'a_bye':P.set(29.6,1.6,6.8);L.set(24.4,1.3,3.4);break;
  case 't_door':P.set(T+.8,2.0,29.4);L.set(T+3,4.6,4);break;
  case 't_gor':P.set(T+3.4,2.2,-2.4);L.set(T-.6,.9,-13);break;
  case 't_gor0':P.set(T+.9,1.55,-7.0);L.set(T,1,-14).lerp(W.gor.A[0].hp,.8);break;
  case 't_gor1':P.set(T+.6,1.55,-7.0);L.copy(W.gor.A[1].hp);break;
  case 't_hip':P.set(T+2.8,2.4,8.2);L.set(T+12,.6,4);break;
  case 't_sign':P.set(T+5.0,1.4,-.2);L.set(T+7.0,1.3,-2.6);pb=false;break;
  case 't_hipu':P.set(T+7.45,.75,2.2);L.set(T+11,.5,4.5).lerp(W.hip.A[0].hp,.7);pb=false;break;
  case 't_ant':P.set(T-1.2,2.3,7.2);L.set(T-11,.5,3.2);break;
  case 't_ant1':P.set(T-5.2,1.3,5.4);L.copy(W.ant.A[0].hp);pb=false;break;
  case 't_ant2':P.set(T-5.3,1.45,3.8);L.set(T-13.5,1.2,1.5).lerp(W.ant.A[0].hp,.5);pb=false;break;
  case 't_snk':P.set(T-.7,1.45,8.9);L.set(T,1.15,14.2);break;
  case 't_snkA':P.set(T+3,1.3,12.2);L.set(T+3,.9,14.4);pb=false;break;
  case 't_snkP':P.set(T+.2,1.3,12.2);L.set(T,.85,14.4);pb=false;break;
  case 't_snkB':P.set(T-3,1.4,12.2);L.set(T-3,1.3,14.3);pb=false;break;
  case 's_stairs':P.set(ZOSX+9.5,2.4,14.5);L.set(ZOSX+3.5,2.4,5);break;
  case 's_deck':P.set(ZOSX+1.6,4.3,6.0);L.set(ZOSX,3.3,-8);pb=false;break;
  case 's_yard':P.set(ZOSX+.9,4.5,5.6);L.set(ZOSX,2.4,-17);pb=false;break;
  case 's_feed':P.set(ZOSX+4.6,4.3,3.6);L.set(ZOSX+1.4,3.7,.2);pb=false;break;
  case 'z_view':P.set(ZOZX+1.2,2.2,9.0);L.set(ZOZX,1.0,-12);break;
  case 'z_close':P.set(ZOZX+.6,1.75,5.0);L.copy(W.zeb.A[1].hp);break;
  case 'z_ost':P.set(ZOZX+.6,1.75,5.0);L.copy(W.ost.A[0].hp);break;
  case 'z_run':P.set(ZOZX,3.6,8.4);L.set(ZOZX,.8,-15);break;
  case 'l_view':P.set(ZOLX+1.2,1.8,7.6);L.set(ZOLX,1.0,-3.6);break;
  case 'l_close':P.set(ZOLX+1.4,1.6,4.0);L.copy(W.lion.A[0].hp);pb=false;break;
  case 'k_walk':P.set(kp.x+4.5,1.8,kp.z+2.6);L.set(kp.x,1.0,kp.z);break;
  case 'k_view':P.set(ZOKX+.2,2.4,3.4);L.set(ZOKX+3.4,.6,-4.6);break;
  case 'k_joey':P.set(ZOKX+2.9,1.3,-1.2);L.copy(W.roo.A[0].bp);pb=false;break;
  case 'f_pen':P.set(ZOFX+2.2,2.0,5.2);L.set(ZOFX,.6,-4);break;
  case 'f_pet':P.set(ZOFX+2.9,1.2,.3);L.set(ZOFX+1.1,.6,-1.3);pb=false;break;
  case 'f_walk':P.set(kp.x-2.6,1.9,kp.z+3.4);L.set(kp.x+1,.9,kp.z+.5);break;
  case 'f_sink':P.set(ZOFX+4.6,1.45,4.2);L.set(ZOFX+6.5,.85,6.6);break;
  default:P.set(kp.x,kp.y+2,kp.z+5);L.copy(kp);}
  if(pb&&tl)P.sub(L).multiplyScalar(1.15).add(L);zoClampCam(P);}
/* keep the camera inside the place it is filming */
function zoClampCam(P){if(ZO.area==='trop'){const dx=P.x-ZOTX,r=Math.hypot(dx,P.z);if(r>29.5){P.x=ZOTX+dx*29.5/r;P.z*=29.5/r;}P.y=clamp(P.y,.3,12);}else P.y=Math.max(P.y,.3);}
function zoSpring(p,v,t,dt,w){const e=Math.exp(-w*dt);zoV3.copy(p).sub(t);zoV2.copy(v).addScaledVector(zoV3,w).multiplyScalar(dt);v.addScaledVector(zoV2,-w).multiplyScalar(e);p.copy(t).addScaledVector(zoV3.add(zoV2),e);}
function zoCam(dt){zoShot(zoTP,zoTL);if(zoCP.distanceTo(zoTP)>25)ZO.camSnap=true;if(ZO.camSnap){ZO.camSnap=false;zoCP.copy(zoTP);zoCL.copy(zoTL);zoCPv.set(0,0,0);zoCLv.set(0,0,0);}else if(dt>0){zoSpring(zoCP,zoCPv,zoTP,dt,1.6);zoSpring(zoCL,zoCLv,zoTL,dt,1.9);}
  cam.position.copy(zoCP);cam.up.set(0,1,0);cam.lookAt(zoCL);}
function zoLotUpd(dt){const W=ZO.W;if(W.vanX<-12){W.vanX=Math.min(-12,W.vanX+dt*Math.max(.7,Math.min(7,(-12-W.vanX)*.9)));W.van.position.x=W.vanX;}}
function zoUpd(dt){if(!ZO.on||!ZO.built)return;if(ZO.freeze)dt=0;ZO.t+=dt;ZO.dt=dt;if(!ZO.hold&&!ZO.freeze)zoRun();
  switch(ZO.area){case 'lot':zoLotUpd(dt);break;case 'trop':zoTropUpd(dt);break;case 'sav':zoSavUpd(dt);break;case 'serg':zoSergUpd(dt);break;case 'lion':zoLionUpd(dt);break;case 'roo':zoRooUpd(dt);break;case 'farm':zoFarmUpd(dt);break;}
  zoPoseAll(dt);zoSpkUpd();zoBubUpd(dt);zoCam(dt);ZO.W.sky.position.copy(cam.position);}
function zoScene(){if(!ZO.built)zoBuild();return ZO.W.scene;}
function zoBuild(){if(ZO.built)return;ZO.built=true;zoGeo();const S=new THREE.Scene();S.background=new THREE.Color(0xa9c8e8);S.fog=new THREE.Fog(0xc9d9c4,55,190);
  const W=ZO.W={scene:S,areas:{},glass:[],leafP:new THREE.Vector3(),handP:new THREE.Vector3(),vanX:-12,run:0,runA:0};
  W.hemi=new THREE.HemisphereLight(0xe8f0ff,0x6a7050,.95);S.add(W.hemi);W.sun=new THREE.DirectionalLight(0xfff1dc,1.5);S.add(W.sun);S.add(W.sun.target);
  W.sky=new THREE.Mesh(new THREE.SphereGeometry(230,24,14),new THREE.MeshBasicMaterial({map:zoSkyTex(),side:THREE.BackSide,depthWrite:false,fog:false}));W.sky.renderOrder=-1;W.sky.frustumCulled=false;S.add(W.sky);
  W.grassM=zoMat(zoGrassTex(),60,60,{roughness:1});W.pathM=zoMat(zoPathTex(),8,2);W.pathM2=zoMat(zoPathTex(),6,6);
  zoBuildLot(W);zoBuildTrop(W);zoBuildSav(W);zoBuildSerg(W);zoBuildLion(W);zoBuildRoo(W);zoBuildFarm(W);zoBuildAnimals(W);zoBuildCast(W);zoBuildFx(W);
  for(const k in W.areas)W.areas[k].visible=false;}

/* ---------- enter / leave ---------- */
function zoEnter(){if(typeof dcFig!=='function')return;zoBuild();zoHud();ZO.on=true;ZO.id++;ZO.t=0;ZO.fin=false;ZO.sayEnd=0;ZO.btnK='?';ZO.mapK='?';ZO.area='';ZO.snapNext=false;ZO.camSnap=true;ZO.tapK=null;ZO.freeze=false;ZO.hold=false;
  ZO.visited={};ZO.nVis=0;ZO.idleN=0;ZO.from=null;ZO.choice=null;ZO.ex=null;ZO.spkT=-9;ZO.handsOn=false;ZO.trop=0;clearTimeout(ZO.homeT);
  const F=ZO.F;F.all.forEach(f=>{f.post=null;f.rt=null;f.patrol=null;f.mv='';zoDo(f,'idle');f.snap=true;f.gy=0;f.fy=0;f.gyFn=null;f.g.visible=true;});
  $('zoHud').classList.remove('hide');zoCapOff();zoBtns([]);zoMap(false);const cb=$('camb');ZO.camb=cb.classList.contains('hide');cb.classList.add('hide');
  try{if(AC&&eng)engine(0,200,0,40);}catch(e){}
  ZO.far0=cam.far;ZO.near0=cam.near;cam.up.set(0,1,0);
  zoSeg('arrive');zoUpd(0);
  if(!ZO.compiled){ZO.compiled=true;const W=ZO.W,hid=[];W.scene.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true;}});try{renderer.compile(W.scene,cam);}catch(e){}
    /* send every texture to the GPU now (behind the fade), so a new place does not hitch on its first frame */
    if(renderer.initTexture){const seen=new Set();W.scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(m=>['map'].forEach(k=>{const t=m[k];if(t&&t.isTexture&&!seen.has(t)){seen.add(t);try{renderer.initTexture(t);}catch(e){}}}));});}
    hid.forEach(o=>o.visible=false);}}
function zoLeave(){ZO.on=false;ZO.id++;ZO.gen=null;ZO.w=null;clearTimeout(ZO.homeT);zoCapOff();zoBtns([]);zoMap(false);zoHot();const h=$('zoHud');if(h)h.classList.add('hide');const cb=$('camb');if(cb&&!ZO.camb)cb.classList.remove('hide');
  cam.far=ZO.far0||14000;cam.near=ZO.near0||1;cam.updateProjectionMatrix();}
window.zoDbg={ZO,ZOSAY,zoSkip,zoTapKey,zoSeg,zoArea,zoPlace,zoDo,
  xy(p){zoV.copy(p).project(cam);return [(zoV.x+1)/2*innerWidth,(1-zoV.y)/2*innerHeight,zoV.z];}};
