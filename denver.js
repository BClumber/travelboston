'use strict';
/* =====================================================================
   AIRLINER TRIP TO DENVER (mode 'denver'): a special airline outing.
   Entries: the grown-up secret panel (starts at Logan check-in), and a hidden one in Fly mode: pick the Airliner and
   Providence; while the plane is still on the runway a golden "Change course to Denver?" ticket sparkles. Tapping it
   starts the trip at the runway (straight to take-off from Logan).
   The girl travels with Mom and Dad: check in the purple suitcase, the security check (shoes in the bin, walk through
   the arch), wait at the gate by the big window, board on the jet bridge, count the rows, buckle up, the safety demo,
   pushback, taxi, take-off over Boston Harbor, climb through the clouds, then a long cruise across nine states with a
   map, a snack cart, a bumpy bit, an optional walk around the plane (galley, lavatory, exit row, a reader, a sleeping
   baby, the cockpit visit with lessons on height, speed, compass and wind), the Rocky Mountains, the landing at Denver
   under its white tent roof, the baggage carousel and a wave to Denver outside. Never a fail state.
   Rendering: several passes. An "outside" pass (the shared Boston world at Logan, or this file's own sky scenes:
   SKYF = far things with a big near plane, SKYN = close things with a small near plane), then an "inside" overlay
   (terminal or cabin) drawn after a depth clear, so 16-bit depth buffers never have to span metres and miles at once.
   Flat ground layers do not write depth and are ordered by renderOrder (no coplanar fights).
   People are the jointed figures from dance.js (dcFig). No real brands or people.
   ===================================================================== */
const DV={on:false,built:false,id:0,t:0,dt:0,gen:null,w:null,wv:undefined,tapK:null,pi:0,sayEnd:0,btnK:'?',wbK:'?',snapNext:false,camSnap:true,fin:false,homeT:0,camb:false,
  compiled:false,entry:'panel',ov:null,out:null,area:'',shot:'',lens:52,near0:1,far0:14000,hold:false,
  /* outside: world (Logan) plane state */
  wx:0,wz:0,wy:0,wyaw:0,wpitch:0,wroll:0,wv2:0,
  /* sky: regime 'route' (cruise, map scale 1:10) or 'den' (true scale near Denver) */
  reg:'route',s:0,alt:1500,yaw:-1.57,pitch:0,roll:0,lat:42.3,lon:-71,ox:0,oz:0,dx:0,dz:0,spd:950,wo:0,bump:0,cov:.45,
  st:-1,stSaid:{},walk:false,wi:3,wgen:null,ww:null,wwv:undefined,canWalk:false,seated:true,cockpit:0,visited:{},hlt:'',mapT:0,mapOn:false,belt:0,drink:'',bag:0,rows:0};
const DVN=n=>'<i class="num">'+n+'</i>';
/* every spoken line, word for word: key -> [picture, caption, spoken, voice] ('c' = captain / announcements in the conductor voice; otherwise the teacher) */
const DVSAY={
  hello:['🧳','Off to Denver!','Today we are going on a big airplane, all the way to Denver, Colorado! It is a long, long trip.'],
  logan:['🛫','Logan Airport','This is Logan Airport in Boston. Stay close to Mom and Dad. Airports are busy places!'],
  line:['🚶','We wait in line','First we wait in line. Nice and patient. It is almost our turn.'],
  agent:['👋','Hello! Where to today?','Hello! Where are you flying today? Denver! Wonderful.'],
  bag:['🧳','Put the suitcase on the belt!','Our purple suitcase goes on the belt. Tap the suitcase!'],
  bag2:['🧳','Bye bye, suitcase!','There it goes, on the moving belt! It rides in the bottom of the plane. We will see it again in Denver.'],
  pass:['🎫','Here is your boarding pass','Here is your boarding pass. It says Denver, and our seat numbers. Tap to take it!'],
  thanks1:['🙏','Thank you!','Thank you!'],
  sec:['🛂','The security check','Now the security check. It keeps everybody safe on the airplane.'],
  shoes:['👟','Shoes go in the bin','Shoes off! Put your shoes in the grey bin. Tap the shoes!'],
  xray:['📦','Through the machine','The bin rides through the machine. It can see inside, like a magic camera!'],
  arch:['🚶','Walk through the arch','Now walk through the arch. One at a time. Tap to walk!'],
  green:['✅','Green light! All done','Green light! All done. Good job waiting your turn.'],
  shoes2:['👟','Shoes back on','Shoes back on. Left foot, right foot. Off to our gate!'],
  gate:['🪟','Our gate, by the big window','This is our gate. Look out the big window at all the airplanes!'],
  planes:['✈️','So many airplanes','So many airplanes! A blue one, a red one, a green one.'],
  ours:['💙','That is our airplane!','The blue one, right outside, is our airplane. The jet bridge connects it to the building.'],
  small:['🔍','Far away looks small','Look at that orange plane driving away. It looks smaller and smaller. Far away things look small!'],
  smallq:['🤏','Big, then small','When it was close, it looked big. Now it is far away, and it looks tiny!'],
  board:['📢','Now boarding to Denver','Now boarding, flight one two three to Denver. Families with small children may board first.','c'],
  scan:['🎫','Tap to scan your pass','Show your boarding pass. Tap to scan it!'],
  beep:['✅','Beep! Have a good flight','Beep! Have a great flight!'],
  bridge:['🚇','The jet bridge','This is the jet bridge. It is a hallway right to the airplane door.'],
  welcome:['👩‍✈️','Welcome aboard!','Hello, and welcome aboard! What is your row number? Row six. Right this way!'],
  count:['🔢','Count the rows to six','Let us count the rows. Our row is number six. Tap to count!'],
  r1:[DVN(1),'One!','One!'],r2:[DVN(2),'Two!','Two!'],r3:[DVN(3),'Three!','Three!'],r4:[DVN(4),'Four!','Four!'],r5:[DVN(5),'Five!','Five!'],
  r6:[DVN(6),'Six! This is our row','Six! This is our row!'],
  win:['🪟','The window seat!','You get the window seat! Mom sits in the middle, and Dad sits by the aisle.'],
  bin:['🧳','The overhead bin','Dad puts our little bag up in the overhead bin. Tap to help!'],
  binok:['👍','Bag up, door closed','Up it goes! Close the bin. Click!'],
  belt:['🔒','Buckle your seatbelt!','Now buckle your seatbelt. Snug and low. Tap to buckle!'],
  click:['✅','Click!','Click! Buckled.'],
  voice:['🤫','Inside voice on the plane','On the airplane we use our inside voice, so everybody can rest.'],
  demo:['👩‍✈️','The safety show','Look at the flight attendant. She shows us how to stay safe.'],
  demo1:['🔒','The seatbelt','This is how the seatbelt works. Click it in, pull it snug.'],
  demo2:['😷','The air mask','If we need it, a yellow mask drops down. Grown ups put theirs on first, then help you.'],
  demo3:['🦺','The life vest','There is a life vest under every seat.'],
  demo4:['🚪','The exits','The exits are here, here, and here. Look for the lights on the floor.'],
  push:['🚜','Pushback!','A little tractor pushes our airplane back from the gate. Beep, beep!','' ],
  depart:['📢','Prepare for departure','Flight attendants, please prepare for departure.','c'],
  taxi:['🛣️','Taxi to the runway','Now the airplane drives slowly to the runway. That is called taxiing.'],
  later:['⏩','A little later…','A little later.'],
  runway:['🛫','Cleared for take off!','Ladies and gentlemen, we are cleared for take off. Flight attendants, please be seated.','c'],
  fast:['💨','Faster and faster!','The engines get loud. Faster, and faster, and faster!'],
  up:['🛫','Up, up, up!','And up, up, up! We are flying!'],
  wheels:['⬆️','Wheels up!','Thunk! The wheels fold up inside the plane.'],
  harbor:['🌊','Boston Harbor','Look out the window! Boston Harbor, and the islands in the water.'],
  city:['🏙️','The city of Boston','And there is the city of Boston, with all its tall buildings. Bye bye, Boston!'],
  ma:['🦞','Number 1: Massachusetts','Number one, Massachusetts! That is our home state, by the ocean.'],
  ears:['👂','Ears feel funny?','Your ears might feel funny when we go up. Swallow, or do a big yawn. Tap to yawn!'],
  pop:['😮','Pop! All better','Big yawn. Pop! All better.'],
  west:['🌇','We fly west','We are flying west, to Denver. The sun goes west too, every single day!'],
  clouds:['☁️','Into the clouds!','We are going into the clouds. Everything is white, like being inside a big fluffy pillow!'],
  above:['☀️','Above the clouds the sun is shining','Look! We are above the clouds. Above the clouds, the sun is always shining!'],
  ding:['🔔','The seatbelt sign is off','Ding! The seatbelt sign is off. We can walk around the plane, with a grown up.'],
  walkhint:['🚶','Tap the walking button','Want to walk around the airplane? Tap the walking button.'],
  map:['🗺️','The map on the screen','Look at the map! The little plane is us. We started in Boston, here. We are flying all the way across to Denver.'],
  mapeast:['➡️','East to west','Boston is in the east. Denver is in the west. We fly from east to west, the same way the sun goes.'],
  ny:['🍎','Number 2: New York','Number two, New York! New York has a giant city, and lots and lots of apple trees.'],
  nyv:['🌳','Green hills and forests','Look down. Green hills and forests, and little towns.'],
  pa:['🍫','Number 3: Pennsylvania','Number three, Pennsylvania! It has long green mountains, and a town where they make chocolate.'],
  oh:['🚜','Number 4: Ohio','Number four, Ohio! Ohio has lots of farms, and rivers.'],
  erie:['🌊','A Great Lake!','Look out the window. A giant lake! That is Lake Erie. It is one of the Great Lakes. Big, big lakes!'],
  in:['🏎️','Number 5: Indiana','Number five, Indiana! Indiana has a famous race car track. Vroom, vroom!'],
  fields:['🟩','Squares of fields','Look at the farm fields. They look like squares. Green squares, yellow squares, and brown squares!'],
  il:['🏙️','Number 6: Illinois','Number six, Illinois! Look, a big city by a big lake. That is Chicago, by Lake Michigan.'],
  ia:['🌽','Number 7: Iowa','Number seven, Iowa! Iowa has corn fields, everywhere you look.'],
  river:['🏞️','A very long river','We just flew over the Mississippi River. It is a very, very long river!'],
  ne:['🐄','Number 8: Nebraska','Number eight, Nebraska! Nebraska is wide and flat. These are the Great Plains. Cows live on big ranches here.'],
  circ:['⭕','Circle fields!','See the circles? Those are fields with giant sprinklers that go round and round, like a clock.'],
  co:['🏔️','Number 9: Colorado','Number nine, Colorado! Colorado has the Rocky Mountains. We are almost there!'],
  nine:['9️⃣','Nine states!','We flew over nine states! One, two, three, four, five, six, seven, eight, nine!'],
  stname_ma:['🦞','Massachusetts','Massachusetts.'],stname_ny:['🍎','New York','New York.'],stname_pa:['🍫','Pennsylvania','Pennsylvania.'],stname_oh:['🚜','Ohio','Ohio.'],
  stname_in:['🏎️','Indiana','Indiana.'],stname_il:['🏙️','Illinois','Illinois.'],stname_ia:['🌽','Iowa','Iowa.'],stname_ne:['🐄','Nebraska','Nebraska.'],stname_co:['🏔️','Colorado','Colorado.'],
  cart:['🛒','The snack cart is coming!','Here comes the snack cart! The flight attendant has drinks and snacks.'],
  drinkq:['🥤','What would you like?','Would you like a drink? Apple juice, water, or milk?'],
  please:['🙏','What do we say?','What do we say when we ask for something? Please!'],
  pls:['🙏','Please!','Please!'],
  here:['😊','Here you go!','Here you go! And some little crackers too.'],
  ty:['🙏','Thank you!','Thank you! Good manners!'],
  sip:['🥤','Sip, sip!','Sip, sip. Yummy!'],
  bumpy0:['🔔','Seatbelt sign on','Ding! The seatbelt sign is on. Everybody back to their seats.','' ],
  bumpy:['〰️','A bumpy part','Bumpy, bumpy! That is turbulence. The wind makes little bumps, like a bumpy road.'],
  hand:['🤝','Hold Mom\'s hand','Hold Mom\'s hand. Tap to hold hands!'],
  ok:['💗','It is okay','It is okay. The airplane is very strong. The bumps will stop soon.'],
  smooth:['😌','Smooth again','All smooth again. Good job staying calm!'],
  seatback:['💺','Back to our seat','Let us go back to our seat now.'],
  cartsoon:['🛒','Snack time soon','The snack cart is coming. Let us go back to our seat!'],
  tiny:['✈️','A tiny airplane!','Look, another airplane, way over there! It looks tiny, because it is far away.'],
  /* walking around */
  walk:['🚶','Walk around the plane','Let us walk around the airplane, with Dad. Tap the arrows. Walk, do not run!'],
  w_seat:['💺','Our row','This is our row, number six. Mom is waving!'],
  w_reader:['📖','Someone is reading','This man is reading a book. Shh, let us walk by quietly.'],
  w_baby:['👶','A baby is sleeping','Shh. A baby is sleeping. Let us use our very quiet voice.'],
  w_exit:['🚪','The emergency exit','This is the emergency exit. It is a big door, just for grown ups, only if the crew says so.'],
  w_lav:['🚻','The bathroom','This is the airplane bathroom. The sign says occupied. Someone is inside. We wait our turn.'],
  w_lav2:['🟢','Vacant!','Now the sign says vacant. It is free! After the potty, we always wash our hands. Tap to wash!'],
  w_wash:['🧼','Scrub, scrub!','Scrub, scrub, scrub! Rinse, and dry. Clean hands!'],
  w_galley:['🍽️','The galley','This is the galley. It is the airplane kitchen. The carts live here.'],
  w_water:['💧','A cup of water?','Would you like a cup of water? Tap the cup!'],
  w_cup:['💧','Thank you!','Here you go! Thank you! Gulp, gulp.'],
  w_front:['🚪','The cockpit door','At the very front is the cockpit door. The pilots fly the plane in there.'],
  invite:['👨‍✈️','Visit the cockpit?','Guess what? The captain says you may visit the cockpit! Tap to go to the front.'],
  w_knock:['✊','Knock, knock!','The captain says you may come and visit! Tap to knock on the door.'],
  /* the cockpit */
  ck_hi:['👨‍✈️','Hello! I am Captain Sam','Hello! Welcome to the cockpit. I am Captain Sam.','c'],
  ck_hi2:['👩‍✈️','And First Officer Rosa','And I am First Officer Rosa. Let me show you around!'],
  ck_win:['🪟','Look out the front windows','Look out the big front windows. The sky, the clouds, and the land, way down below!'],
  ck_btn:['🎛️','So many buttons!','So many buttons, switches, and screens. Pilots learn what every one does.'],
  ck_yoke:['🕹️','The control wheel','This is the control wheel. Pull it, and the plane goes up. Push it, and the plane goes down. Turn it to turn.'],
  ck_thr:['⏫','The throttles','These are the throttles. Push them forward for more power, and pull them back to slow down.'],
  ck_alt:['📏','Tap the altimeter','This screen shows how high we are. It is called the altimeter. Tap it!'],
  ck_alt2:['⛅','35,000 feet up!','We are thirty five thousand feet up! Higher than the clouds, and higher than the tallest mountains.'],
  ck_elev:['🌊','Boston is by the sea','Boston is right next to the ocean. It is down low, at sea level.'],
  ck_elev2:['🏔️','Denver is a mile up','Denver is called the Mile High City. The ground there is one mile up high! And the mountains are even higher.'],
  ck_spd:['💨','Tap the speed','This number shows how fast we fly. Tap it!'],
  ck_spd2:['🚀','So fast!','We are flying about five hundred miles every hour. Much, much faster than a car!'],
  ck_hdg:['🧭','Tap the compass','This is the compass. Tap it!'],
  ck_hdg2:['⬅️','W is for west','The compass says W. W is for west. We fly west, the same way the sun goes.'],
  ck_wind:['🌬️','Tap the wind arrow','This little arrow shows the wind. Tap it!'],
  ck_wind2:['🌬️','A headwind','The wind blows from the west, right at our nose. That is a headwind. It pushes against us, so the trip takes a little longer.'],
  ck_wind3:['🏠','A tailwind','When we fly home to Boston, the wind will push us from behind. That is a tailwind. It helps us go faster!'],
  ck_wind4:['〰️','Wind makes bumps','Wind can make the air bumpy, too. And at the airport, a windsock shows which way the wind blows.'],
  ck_auto:['🤖','The autopilot','This is the autopilot. It helps fly the plane, but the pilots are always watching.'],
  ck_radio:['📻','Talking on the radio','The pilots talk on the radio to the controllers on the ground. They help planes stay far apart.'],
  ck_radio2:['📻','Denver Center, hello','Denver Center, good afternoon, flight one two three, at flight level three five zero.','c'],
  ck_sign:['🔔','Press the seatbelt sign','You may press the seatbelt sign button. Tap it!'],
  ck_ding:['🔔','Ding!','Ding! Good job, co pilot!'],
  ck_bye:['👋','Wave bye to the pilots!','Thank you for visiting! Wave bye bye to the pilots.'],
  ck_byeok:['👋','Bye bye!','Bye bye, Captain Sam! Bye bye, Rosa!'],
  /* Colorado, the descent and the landing */
  rocky:['🏔️','The Rocky Mountains!','Look out the window! The Rocky Mountains! Mountains are much taller than hills. See the snow on top?'],
  rocky2:['❄️','Snow on the tops','The tops of the mountains are so high and cold, the snow stays up there.'],
  desc:['📢','We are starting our descent','Ladies and gentlemen, we are starting our descent into Denver. Please return to your seats.','c'],
  ears2:['👂','Ears again!','Going down, your ears might feel funny again. Tap to yawn!'],
  dtown:['🏙️','Downtown Denver','Far away is the city of Denver, right next to the mountains.'],
  sock:['🌬️','The windsock','See the orange windsock? It shows which way the wind blows. Planes land into the wind.'],
  roof:['⛺','A roof like snowy mountains','Look at the airport roof! It is white and pointy, like a row of snowy mountains.'],
  gear:['⬇️','Wheels down','Thunk! The wheels come down, ready to land.'],
  land:['🛬','Touchdown!','Touchdown! We landed in Denver!'],
  slow:['🐢','Slowing down','Slowing down. The engines go whoosh, to help us stop.'],
  wel:['📢','Welcome to Denver!','Welcome to Denver! The local time is two hours earlier than in Boston.','c'],
  unbuck:['🔓','Unbuckle your seatbelt','We are at the gate. Ding! Now we can unbuckle. Tap to unbuckle!'],
  unclick:['🔓','Click!','Click! Unbuckled.'],
  getbag:['🧳','Get the bag from the bin','Dad opens the overhead bin. Tap to get our little bag!'],
  off:['🚶','Walk off the plane','Now we walk off the plane. Stay with Mom and Dad.'],
  byecrew:['👋','Say thank you to the crew','Say thank you and goodbye to the crew. Tap to wave!'],
  byecrew2:['😊','Bye! Thank you!','Thank you, and goodbye! Welcome to Denver!'],
  carousel:['🛄','The baggage carousel','This is baggage claim. The suitcases come around and around on the carousel.'],
  which:['🟣','Which one is ours?','Which one is ours? The purple one! Tap when you see the purple suitcase!'],
  gotbag:['🧳','We got it!','We got it! Our purple suitcase came all the way to Denver too!'],
  notyet:['🧳','Not that one','Not that one. Wait for the purple one.'],
  tent:['⛺','Under the tent roof','Look up! We are under the big white tent roof.'],
  clock:['🕐','Denver\'s clock is different','Look at the clocks. Denver\'s clock is different. It is two hours earlier here than in Boston!'],
  clock2:['🌎','Time zones','We flew west, so we are a little behind the sun. Different places have different clock times.'],
  outside:['🏔️','Hello, Denver!','We are outside! Look, the mountains, far away. And the air is fresh and cool.'],
  mile:['⛰️','One mile up','Remember, Denver is one mile up high. We are standing up high right now!'],
  wave:['👋','Wave to Denver!','Wave hello to Denver! Tap to wave!'],
  bye:['🎉','What a trip!','Yay! What a big trip! From Boston, all the way to Denver. Great job, traveller!'],
  divert:['📢','Would you like to go to Denver?','Ladies and gentlemen, this is your captain. Would you like to fly all the way to Denver today?','c'],
  divok:['🏔️','Off to Denver!','Okay! Change of plans. We are flying all the way to Denver, Colorado!','c']};
/* the big buttons: key -> [picture, word] */
const DVBTN={bag:['🧳','Suitcase'],pass:['🎫','Take it'],ty:['🙏','Thank you'],shoes:['👟','Shoes'],arch:['🚶','Walk'],scan:['🎫','Scan'],count:['🔢','Count'],bin:['🧳','Bag up'],
  belt:['🔒','Buckle'],yawn:['😮','Yawn'],juice:['🧃','Juice'],water:['💧','Water'],milk:['🥛','Milk'],please:['🙏','Please'],hand:['🤝','Hold hands'],wash:['🧼','Wash'],cup:['🥤','Cup'],
  knock:['✊','Knock'],alt:['📏','Height'],spd:['💨','Speed'],hdg:['🧭','Compass'],wind:['🌬️','Wind'],sign:['🔔','Press'],wave:['👋','Wave'],unbuck:['🔓','Unbuckle'],getbag:['🧳','Get bag'],
  grab:['🟣','Purple one!'],cockpit:['👨‍✈️','Cockpit']};
for(let i=1;i<=6;i++)DVBTN['n'+i]=[DVN(i),'Count'];
/* the states we fly over: [key, name, picture, colour on the map] in flying order */
const DVST=[['ma','Massachusetts','🦞','#9ad0f5'],['ny','New York','🍎','#f7b2b7'],['pa','Pennsylvania','🍫','#c8b6f2'],['oh','Ohio','🚜','#ffd59a'],['in','Indiana','🏎️','#b8e6a8'],
  ['il','Illinois','🏙️','#f5c6e6'],['ia','Iowa','🌽','#fff0a0'],['ne','Nebraska','🐄','#a8e0d8'],['co','Colorado','🏔️','#d6c2a8']];
/* rough state outlines (lon, lat) for the map and for "where are we now" */
const DVPOLY={
  ma:[[-73.5,42.05],[-73.26,42.75],[-71.3,42.7],[-70.8,42.87],[-70.6,42.55],[-71.0,42.25],[-70.6,42.0],[-70.0,41.75],[-70.0,42.05],[-69.95,41.65],[-70.65,41.55],[-71.12,41.5],[-71.4,42.02]],
  ny:[[-79.76,42.0],[-79.76,42.5],[-79.0,42.85],[-79.05,43.3],[-76.3,43.5],[-76.2,44.2],[-74.7,45.0],[-73.35,45.0],[-73.26,42.75],[-73.5,42.05],[-73.5,41.1],[-74.0,40.7],[-74.7,41.35],[-75.36,42.0]],
  pa:[[-80.52,42.0],[-80.52,42.3],[-79.76,42.5],[-79.76,42.0],[-75.36,42.0],[-74.7,41.35],[-75.1,40.0],[-75.8,39.72],[-80.52,39.72]],
  oh:[[-84.8,41.7],[-83.45,41.73],[-82.7,41.45],[-81.5,41.6],[-80.52,42.0],[-80.52,40.6],[-80.7,39.8],[-81.8,38.95],[-82.6,38.45],[-84.8,39.1]],
  in:[[-87.52,41.76],[-84.8,41.76],[-84.8,39.1],[-86.3,38.0],[-87.95,37.8],[-87.52,39.4]],
  il:[[-90.6,42.5],[-87.8,42.5],[-87.52,41.76],[-87.52,39.4],[-87.95,37.8],[-88.1,37.5],[-89.15,37.0],[-89.5,37.3],[-90.2,38.5],[-91.4,40.4],[-91.1,41.0],[-90.2,41.8]],
  ia:[[-96.6,43.5],[-91.2,43.5],[-90.65,42.5],[-90.2,41.8],[-91.1,41.0],[-91.4,40.4],[-95.8,40.58],[-96.1,41.5],[-96.5,42.5]],
  ne:[[-104.05,41.0],[-104.05,43.0],[-98.5,43.0],[-96.5,42.5],[-96.1,41.5],[-95.8,40.58],[-95.3,40.0],[-102.05,40.0],[-102.05,41.0]],
  co:[[-109.05,41.0],[-102.05,41.0],[-102.05,37.0],[-109.05,37.0]]};
const DVLAKE=[[[-83.45,41.73],[-82.7,41.45],[-81.5,41.6],[-80.52,42.0],[-79.76,42.5],[-79.0,42.85],[-79.9,42.85],[-81.2,42.62],[-82.4,42.0],[-83.2,42.0]],                 /* Erie */
  [[-79.05,43.3],[-76.3,43.5],[-76.2,44.2],[-77.5,44.0],[-79.7,43.6]],                                                                                                       /* Ontario */
  [[-87.52,41.76],[-87.2,41.62],[-86.5,41.9],[-86.2,42.7],[-86.4,43.6],[-86.2,44.6],[-85.6,45.5],[-84.9,45.8],[-85.5,46.1],[-87.0,45.7],[-87.6,44.9],[-87.7,44.2],[-87.9,43.0],[-87.8,42.5]], /* Michigan */
  [[-84.7,45.85],[-83.4,45.95],[-81.5,45.9],[-80.5,45.3],[-80.0,44.5],[-81.7,44.6],[-81.7,43.3],[-82.5,43.0],[-82.5,43.9],[-83.3,44.4],[-83.3,45.1]],                           /* Huron */
  [[-92.1,46.7],[-90.4,46.6],[-87.6,46.5],[-84.6,46.5],[-84.9,47.0],[-86.5,47.6],[-89.0,48.2],[-91.5,47.3]]];                                                                    /* Superior */
const DVCOAST=[[-66.8,47.5],[-67.0,44.8],[-68.8,44.3],[-70.2,43.6],[-70.8,42.87],[-70.6,42.55],[-71.0,42.25],[-70.6,42.0],[-70.0,41.75],[-69.95,41.65],[-70.65,41.55],[-71.9,41.3],[-73.7,40.9],[-74.0,40.6],[-74.1,39.8],[-74.9,38.9],[-75.5,38.0],[-76.0,36.0],[-60,36],[-60,47.5]];
const DVRIV=[[[-91.2,43.5],[-91.05,42.75],[-90.45,42.3],[-90.2,41.8],[-90.6,41.5],[-91.05,41.15],[-91.4,40.45],[-91.1,39.7],[-90.3,38.8]],                      /* Mississippi */
  [[-96.6,42.8],[-96.4,42.45],[-96.05,41.7],[-95.9,41.05],[-95.8,40.5],[-95.3,40.0],[-94.9,39.3]],                                                             /* Missouri */
  [[-95.9,41.05],[-96.6,41.2],[-97.4,41.4],[-98.4,40.95],[-99.5,40.7],[-100.8,41.1],[-101.7,41.05],[-102.6,40.95],[-103.6,40.3],[-104.4,40.15],[-104.85,39.8]], /* Platte */
  [[-73.95,40.75],[-73.95,41.6],[-73.8,42.6],[-73.7,43.3]],                                                                                                        /* Hudson */
  [[-76.15,42.0],[-76.3,41.6],[-76.9,41.2],[-76.9,40.6],[-76.6,39.6]],                                                                                            /* Susquehanna */
  [[-88.4,42.0],[-88.6,41.5],[-89.3,41.3],[-89.6,40.7],[-90.2,39.8],[-90.5,38.9]]];                                                                                /* Illinois river */
const DVCITY=[[-71.06,42.36,.16],[-73.76,42.65,.07],[-76.15,43.05,.06],[-80.08,42.12,.05],[-81.69,41.5,.12],[-83.55,41.66,.07],[-86.25,41.68,.06],[-87.7,41.85,.3],[-88.0,41.75,.18],
  [-91.67,41.98,.07],[-93.6,41.59,.1],[-95.95,41.26,.12],[-96.7,40.81,.07],[-98.35,40.92,.04],[-100.77,41.12,.04],[-104.95,39.74,.22],[-104.82,39.95,.1]];
/* our route: Boston to Denver along the airways (roughly the I-80 corridor), real km along it */
const DVWP=[[-71.01,42.36],[-73.6,42.45],[-76.5,42.2],[-79.5,41.8],[-82.5,41.25],[-86.0,41.3],[-88.5,41.6],[-91.0,41.6],[-93.5,41.6],[-96.0,41.2],[-101.0,40.8],[-104.67,39.86]];
const DVR={P:[],S:[],L:0};
(function(){const P=DVR.P,S=DVR.S;for(let i=0;i<DVWP.length-1;i++){const a=DVWP[i],b=DVWP[i+1];for(let k=0;k<20;k++){const t=k/20;P.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}}P.push(DVWP[DVWP.length-1]);
  let s=0;S.push(0);for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],la=(a[1]+b[1])/2*Math.PI/180;s+=Math.hypot((b[0]-a[0])*111.32*Math.cos(la),(b[1]-a[1])*110.54);S.push(s);}DVR.L=s;})();
function dvRouteAt(s,o){const P=DVR.P,S=DVR.S;s=clamp(s,0,DVR.L);let lo=0,hi=S.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(S[m]<=s)lo=m;else hi=m;}const f=(s-S[lo])/Math.max(1e-6,S[hi]-S[lo]),a=P[lo],b=P[hi];
  o.lon=a[0]+(b[0]-a[0])*f;o.lat=a[1]+(b[1]-a[1])*f;const la=o.lat*Math.PI/180;o.hd=Math.atan2((b[0]-a[0])*Math.cos(la),-(b[1]-a[1]));return o;}
function dvPip(x,y,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function dvStateAt(lon,lat){for(let i=0;i<DVST.length;i++)if(dvPip(lon,lat,DVPOLY[DVST[i][0]]))return i;return -1;}
/* where each state starts along the route (km): sampled once */
const DVSTS=(function(){const o={},r=[];let last=-2;for(let s=0;s<=DVR.L;s+=2){dvRouteAt(s,o);const i=dvStateAt(o.lon,o.lat);if(i>last){r[i]=s;last=i;}}return r;})();
/* Denver airport (the tent-roof terminal) and the map frame of the ground texture */
const DVDEN={lon:-104.673,lat:39.849};
const DVMAPB={lon0:-110,lon1:-66,lat0:35,lat1:47};
const DVKX=111320,DVKZ=110540;
const DVTILE=64000;

/* ---------- scratch (nothing per frame allocates) ---------- */
const dvV=new THREE.Vector3(),dvV2=new THREE.Vector3(),dvV3=new THREE.Vector3(),dvV4=new THREE.Vector3(),dvV5=new THREE.Vector3(),dvV6=new THREE.Vector3(),dvQ=new THREE.Quaternion(),dvQ2=new THREE.Quaternion(),
  dvE=new THREE.Euler(),dvM=new THREE.Matrix4(),dvM2=new THREE.Matrix4(),dvTP=new THREE.Vector3(),dvTL=new THREE.Vector3(),dvCP=new THREE.Vector3(),dvCL=new THREE.Vector3(),dvCPv=new THREE.Vector3(),dvCLv=new THREE.Vector3(),
  dvA0=new THREE.Vector3(),dvB0=new THREE.Vector3(),dvC0=new THREE.Vector3(),dvA1=new THREE.Vector3(),dvB1=new THREE.Vector3(),dvC1=new THREE.Vector3(),dvP2=new THREE.Vector3(),dvS=new THREE.Vector3(),
  dvOvM=new THREE.Matrix4(),dvOvQ=new THREE.Quaternion(),dvRo={lon:0,lat:0,hd:0},dvFo={x:0,z:0,hx:0,hz:1};
const dvL=(a,b,k)=>a+(b-a)*k;
function dvRng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function dvWrap(a){a=(a+Math.PI)%6.2832;if(a<0)a+=6.2832;return a-Math.PI;}
function dvQuiet(){return (window.__warp||1)>2||!AC;}

/* ---------- canvas textures ---------- */
function dvSeam(c,w,h,fn){for(const ox of [-w,0,w])for(const oy of [-h,0,h]){c.save();c.translate(ox,oy);fn();c.restore();}}
function dvBlobs(c,w,h,r,n,cols,rmin,rmax,alpha){for(let i=0;i<n;i++){const x=r()*w,y=r()*h,rad=rmin+r()*(rmax-rmin),col=cols[(r()*cols.length)|0];c.globalAlpha=alpha==null?1:alpha;c.fillStyle=col;
  dvSeam(c,w,h,()=>{c.beginPath();c.ellipse(x,y,rad,rad*(.6+r()*.5),r()*3,0,7);c.fill();});}c.globalAlpha=1;}
function dvNoiseTex(){const t=cvs(256,256,(c,w,h)=>{c.fillStyle='#808080';c.fillRect(0,0,w,h);const r=dvRng(77);for(let i=0;i<900;i++){const x=r()*w,y=r()*h,rad=6+r()*40,k=(r()*255)|0;c.globalAlpha=.08;c.fillStyle='rgb('+k+','+k+','+k+')';dvSeam(c,w,h,()=>{c.beginPath();c.arc(x,y,rad,0,7);c.fill();});}c.globalAlpha=1;});
  t.encoding=THREE.LinearEncoding;return rep(t,1,1);}
function dvForestTex(){return rep(cvs(1024,1024,(c,w,h)=>{c.fillStyle='#355a2c';c.fillRect(0,0,w,h);const r=dvRng(3);
  dvBlobs(c,w,h,r,900,['#2c4f26','#3d6631','#456e36','#2a4824','#4a7339','#5b6f35'],6,40,.55);
  dvBlobs(c,w,h,r,60,['#7d9a4e','#90a85a','#a3a866','#86955a'],14,40,.9);        /* clearings and fields */
  dvBlobs(c,w,h,r,10,['#2e5a7a','#355f80'],5,14,1);                              /* little ponds */
  c.strokeStyle='rgba(190,185,170,.55)';c.lineWidth=2;const rd=dvRng(9);for(let i=0;i<7;i++){let x=rd()*w,y=rd()*h;c.beginPath();c.moveTo(x,y);for(let k=0;k<12;k++){x+=(rd()-.5)*90;y+=(rd()-.3)*90;c.lineTo(x,y);}c.stroke();}
  for(let i=0;i<9;i++){const x=r()*w,y=r()*h;c.fillStyle='rgba(150,145,140,.75)';for(let k=0;k<26;k++)c.fillRect(x+(r()-.5)*36,y+(r()-.5)*36,3,3);}}),1,1);}
function dvFarmTex(){return rep(cvs(1024,1024,(c,w,h)=>{const r=dvRng(5),pal=['#6c9a3c','#7fa847','#5a8a34','#c9b45a','#d4c070','#9a7a4a','#8a6a40','#a9b86a','#b7a25a','#74983f','#e0cf88'];
  c.fillStyle='#8a8070';c.fillRect(0,0,w,h);const n=8,s=w/n;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i*s,y=j*s,sp=r();const cell=(a,b,cw,ch)=>{c.fillStyle=pal[(r()*pal.length)|0];c.fillRect(a+1.5,b+1.5,cw-3,ch-3);
      if(r()<.6){c.strokeStyle='rgba(0,0,0,.08)';c.lineWidth=1;for(let q=3;q<(r()<.5?cw:ch);q+=5){c.beginPath();if(cw>ch){c.moveTo(a+q,b+2);c.lineTo(a+q,b+ch-2);}else{c.moveTo(a+2,b+q);c.lineTo(a+cw-2,b+q);}c.stroke();}}};
    if(sp<.3)cell(x,y,s,s);else if(sp<.6){cell(x,y,s/2,s);cell(x+s/2,y,s/2,s);}else if(sp<.85){cell(x,y,s,s/2);cell(x,y+s/2,s,s/2);}else{cell(x,y,s/2,s/2);cell(x+s/2,y,s/2,s/2);cell(x,y+s/2,s/2,s/2);cell(x+s/2,y+s/2,s/2,s/2);}
    if(r()<.35){const fx=x+(r()<.5?6:s-22),fy=y+(r()<.5?6:s-22);c.fillStyle='#2f4a26';c.beginPath();c.arc(fx+8,fy+8,9,0,7);c.fill();c.fillStyle='#e8e4da';c.fillRect(fx+5,fy+5,5,4);c.fillStyle='#a03a2a';c.fillRect(fx+11,fy+9,4,5);}}
  c.fillStyle='rgba(200,195,180,.9)';for(let i=0;i<=n;i++){c.fillRect(i*s-1.5,0,3,h);c.fillRect(0,i*s-1.5,w,3);}
  c.strokeStyle='#2f5a78';c.lineWidth=5;c.beginPath();c.moveTo(0,h*.3);for(let x=0;x<=w;x+=16)c.lineTo(x,h*.3+Math.sin(x/w*6.2832*2)*40+Math.sin(x/w*6.2832*5)*12);c.stroke();
  c.strokeStyle='rgba(40,70,35,.8)';c.lineWidth=7;c.beginPath();c.moveTo(0,h*.3);for(let x=0;x<=w;x+=16)c.lineTo(x,h*.3+Math.sin(x/w*6.2832*2)*40+Math.sin(x/w*6.2832*5)*12);c.globalAlpha=.35;c.stroke();c.globalAlpha=1;}),1,1);}
function dvPlainsTex(){return rep(cvs(1024,1024,(c,w,h)=>{const r=dvRng(8);c.fillStyle='#b5a372';c.fillRect(0,0,w,h);dvBlobs(c,w,h,r,140,['#a89566','#c2b182','#9f9a62','#bcae7a'],30,120,.5);
  const n=6,s=w/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=i*s,y=j*s,k=r();if(k<.45){c.fillStyle=r()<.6?'#6f9440':'#8aa451';c.beginPath();c.arc(x+s/2,y+s/2,s*.47,0,7);c.fill();
      c.strokeStyle='rgba(60,80,40,.25)';c.lineWidth=2;for(let q=s*.1;q<s*.47;q+=s*.08){c.beginPath();c.arc(x+s/2,y+s/2,q,0,7);c.stroke();}}
    else if(k<.65){c.fillStyle=['#c9b46a','#9c8455','#a7b066'][(r()*3)|0];c.fillRect(x+3,y+3,s-6,s-6);}}
  c.fillStyle='rgba(215,205,180,.85)';for(let i=0;i<=n;i++){c.fillRect(i*s-1,0,2,h);c.fillRect(0,i*s-1,w,2);}
  c.strokeStyle='#4f6f7a';c.lineWidth=3;c.beginPath();c.moveTo(w*.62,0);for(let y=0;y<=h;y+=16)c.lineTo(w*.62+Math.sin(y/h*6.2832*3)*30,y);c.stroke();
  c.strokeStyle='rgba(60,90,50,.6)';c.lineWidth=9;c.globalAlpha=.4;c.beginPath();c.moveTo(w*.62,0);for(let y=0;y<=h;y+=16)c.lineTo(w*.62+Math.sin(y/h*6.2832*3)*30,y);c.stroke();c.globalAlpha=1;}),1,1);}
function dvWaterTex(){return rep(cvs(512,512,(c,w,h)=>{c.fillStyle='#24537c';c.fillRect(0,0,w,h);const r=dvRng(4);dvBlobs(c,w,h,r,200,['#2a5c86','#1f4a70','#2d6290'],10,60,.35);
  c.strokeStyle='rgba(255,255,255,.05)';for(let i=0;i<300;i++){const x=r()*w,y=r()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+8,y);c.stroke();}}),1,1);}
function dvCityTex(){return rep(cvs(512,512,(c,w,h)=>{c.fillStyle='#8a8884';c.fillRect(0,0,w,h);const r=dvRng(6),s=16;for(let y=0;y<h;y+=s)for(let x=0;x<w;x+=s){const k=r();c.fillStyle=k<.12?'#5f7d4a':k<.5?'#9a9690':k<.8?'#77746e':'#b0aca4';c.fillRect(x+2,y+2,s-3,s-3);}
  c.fillStyle='#5d5b58';for(let i=0;i<w;i+=s*4){c.fillRect(i,0,3,h);c.fillRect(0,i,w,3);}}),1,1);}
function dvCloudTex(){const t=cvs(512,512,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);const r=dvRng(12);for(let i=0;i<260;i++){const x=r()*w,y=r()*h,rad=10+r()*48,k=.25+r()*.5;
  dvSeam(c,w,h,()=>{const g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,'rgba(255,255,255,'+k+')');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2);});}});
  t.encoding=THREE.LinearEncoding;return rep(t,1,1);}
/* the ground map: R land cover (1 forest, .5 farms, 0 plains), G water, B city */
function dvMapTex(){const B=DVMAPB,W=2048,H=512,X=lon=>(lon-B.lon0)/(B.lon1-B.lon0)*W,Y=lat=>(B.lat1-lat)/(B.lat1-B.lat0)*H;
  const t=cvs(W,H,(c,w,h)=>{const g=c.createLinearGradient(X(-105.6),0,X(-70),0);
    g.addColorStop(0,'rgb(230,0,0)');g.addColorStop((X(-104.9)-X(-105.6))/(X(-70)-X(-105.6)),'rgb(0,0,0)');g.addColorStop((X(-98.6)-X(-105.6))/(X(-70)-X(-105.6)),'rgb(0,0,0)');
    g.addColorStop((X(-96.8)-X(-105.6))/(X(-70)-X(-105.6)),'rgb(128,0,0)');g.addColorStop((X(-81.0)-X(-105.6))/(X(-70)-X(-105.6)),'rgb(128,0,0)');g.addColorStop((X(-79.6)-X(-105.6))/(X(-70)-X(-105.6)),'rgb(255,0,0)');g.addColorStop(1,'rgb(255,0,0)');
    c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgb(255,0,0)';c.fillRect(X(-70),0,w-X(-70),h);c.fillStyle='rgb(230,0,0)';c.fillRect(0,0,X(-105.6),h);
    const poly=(P,col)=>{c.fillStyle=col;c.beginPath();P.forEach((p,i)=>i?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));c.closePath();c.fill();};
    c.globalCompositeOperation='lighter';
    poly(DVCOAST,'rgb(0,255,0)');DVLAKE.forEach(P=>poly(P,'rgb(0,255,0)'));
    c.strokeStyle='rgb(0,255,0)';c.lineCap='round';c.lineJoin='round';DVRIV.forEach((P,i)=>{c.lineWidth=i<2?2.6:1.6;c.beginPath();P.forEach((p,k)=>k?c.lineTo(X(p[0]),Y(p[1])):c.moveTo(X(p[0]),Y(p[1])));c.stroke();});
    DVCITY.forEach(q=>{const rx=q[2]/(B.lon1-B.lon0)*W,gr=c.createRadialGradient(X(q[0]),Y(q[1]),0,X(q[0]),Y(q[1]),rx);gr.addColorStop(0,'rgb(0,0,255)');gr.addColorStop(.6,'rgb(0,0,200)');gr.addColorStop(1,'rgb(0,0,0)');c.fillStyle=gr;c.fillRect(X(q[0])-rx,Y(q[1])-rx,rx*2,rx*2);});
    c.globalCompositeOperation='source-over';});
  t.encoding=THREE.LinearEncoding;t.anisotropy=1;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t;}

/* ---------- shaders: ground, clouds, dome, mountains (all paint in display colour, with the same haze) ---------- */
const DVU={uOff:{value:new THREE.Vector2()},uLL:{value:new THREE.Vector2(-71,42.3)},uK:{value:new THREE.Vector2(1e-4,1e-4)},uBox:{value:new THREE.Vector4(DVMAPB.lon0,DVMAPB.lat0,DVMAPB.lon1-DVMAPB.lon0,DVMAPB.lat1-DVMAPB.lat0)},
  uHaze:{value:new THREE.Color('#c9dbef')},uHazeD:{value:90000},uSun:{value:new THREE.Vector3(-.55,.62,.42).normalize()},uT:{value:0},uCov:{value:.45},uSkyT:{value:new THREE.Color('#2f6dc4')},uDay:{value:1}};
const DVHP='#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#endif\n';
const DVGV='precision highp float;\nvarying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
function dvGroundMat(T,disc){return new THREE.ShaderMaterial({uniforms:Object.assign({tMap:{value:T.map},tFor:{value:T.forest},tFarm:{value:T.farm},tPl:{value:T.plains},tWat:{value:T.water},tCity:{value:T.city},tNoise:{value:T.noise},uDisc:{value:new THREE.Vector2(disc?5500:0,disc?8000:0)}},DVU),
  vertexShader:DVGV,transparent:!!disc,depthWrite:false,
  fragmentShader:DVHP+'uniform sampler2D tMap,tFor,tFarm,tPl,tWat,tCity,tNoise;uniform vec2 uOff,uLL,uK,uDisc;uniform vec4 uBox;uniform vec3 uHaze,uSun;uniform float uHazeD,uDay;varying vec3 vW;'+
  'void main(){vec2 p=vW.xz+uOff;vec2 ll=uLL+vec2(vW.x*uK.x,-vW.z*uK.y);float n=texture2D(tNoise,p/32000.).r,n2=texture2D(tNoise,p/7300.+.37).r;'+
  'vec4 m=texture2D(tMap,(ll-uBox.xy)/uBox.zw+(vec2(n,n2)-.5)*vec2(.006,.02));'+
  'vec3 fo=texture2D(tFor,p/4000.).rgb,fa=texture2D(tFarm,p/6400.).rgb,pl=texture2D(tPl,p/8000.).rgb,ci=texture2D(tCity,p/3200.).rgb,wa=texture2D(tWat,p/2000.).rgb;'+
  'float wF=smoothstep(.55,.95,m.r),wP=1.-smoothstep(.12,.4,m.r);vec3 c=mix(mix(fa,fo,wF),pl,wP*(1.-wF));c=mix(c,ci,smoothstep(.25,.75,m.b));c*=.84+.32*n;'+
  'vec3 V=normalize(cameraPosition-vW);vec3 R=reflect(-V,vec3(0.,1.,0.));float g=pow(max(dot(R,uSun),0.),40.)*1.4;'+
  'c=mix(c,wa+g*vec3(1.,.95,.85)+(1.-V.y)*.2*uHaze,smoothstep(.3,.62,m.g));'+
  'float d=length(cameraPosition-vW);c=mix(c,uHaze,1.-exp(-d/uHazeD));c*=uDay;'+
  'float a=1.;if(uDisc.y>0.)a=1.-smoothstep(uDisc.x,uDisc.y,length(vW.xz-cameraPosition.xz));gl_FragColor=vec4(c,a);}'});}
function dvCloudMat(T){return new THREE.ShaderMaterial({uniforms:Object.assign({tC:{value:T.cloud}},DVU),vertexShader:DVGV,transparent:true,depthWrite:false,
  fragmentShader:DVHP+'uniform sampler2D tC;uniform vec2 uOff;uniform vec3 uHaze;uniform float uHazeD,uCov,uT,uDay;varying vec3 vW;'+
  'void main(){vec2 p=vW.xz+uOff+vec2(uT*6.,uT*2.);float a=texture2D(tC,p/9000.).r*.7+texture2D(tC,p/26000.+.3).r*.75+texture2D(tC,p/2300.+.6).r*.18;'+
  'float al=smoothstep(1.05-uCov,1.25-uCov,a);vec3 c=mix(vec3(.74,.78,.86),vec3(1.),smoothstep(.55,1.05,a));float d=length(cameraPosition-vW);float h=1.-exp(-d/(uHazeD*1.2));c=mix(c,uHaze,h*.85);'+
  'al*=1.-smoothstep(.8,1.,h);gl_FragColor=vec4(c*uDay,al*.97);}'});}
function dvDomeMat(){return new THREE.ShaderMaterial({uniforms:DVU,side:THREE.BackSide,depthWrite:false,
  vertexShader:'precision highp float;\nvarying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:DVHP+'uniform vec3 uHaze,uSun,uSkyT;uniform float uDay;varying vec3 vD;void main(){float y=vD.y;vec3 c=mix(uHaze,uSkyT,smoothstep(-.02,.45,y));c=mix(c,uHaze*.92,smoothstep(0.,-.2,y));'+
  'float s=max(dot(vD,uSun),0.);c+=vec3(1.,.9,.7)*(pow(s,600.)*1.5+pow(s,12.)*.18);gl_FragColor=vec4(c*uDay,1.);}'});}
function dvMtnMat(){return new THREE.ShaderMaterial({uniforms:DVU,vertexColors:true,
  vertexShader:'precision highp float;\nvarying vec3 vW;varying vec3 vN;varying vec3 vC;void main(){vC=color;vN=normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:DVHP+'uniform vec3 uHaze,uSun;uniform float uHazeD,uDay;varying vec3 vW;varying vec3 vN;varying vec3 vC;void main(){float l=.42+.75*max(dot(normalize(vN),uSun),0.);vec3 c=vC*l;'+
  'float d=length(cameraPosition-vW);c=mix(c,mix(uHaze,vec3(.42,.52,.68),.45),(1.-exp(-d/(uHazeD*1.5)))*.78);gl_FragColor=vec4(c*uDay,1.);}'});}
function dvNoise2(x,z){const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s);}
function dvVN(x,z){const xi=Math.floor(x),zi=Math.floor(z),fx=x-xi,fz=z-zi,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);return dvL(dvL(dvNoise2(xi,zi),dvNoise2(xi+1,zi),u),dvL(dvNoise2(xi,zi+1),dvNoise2(xi+1,zi+1),u),v);}
function dvRidge(x,z){let a=0,f=1,w=1;for(let o=0;o<5;o++){const n=1-Math.abs(dvVN(x*f,z*f)*2-1);a+=n*n*w;f*=2.03;w*=.5;}return a/1.6;}
/* the Rocky Mountains: one heightfield west of Denver (metres, Denver-local: x east, z south) */
function dvMtnGeo(){const W=78000,D=150000,nx=150,nz=170,g=new THREE.PlaneGeometry(W,D,nx,nz);g.rotateX(-Math.PI/2);g.translate(-41000-W/2,0,-10000);
  const p=g.attributes.position,col=new Float32Array(p.count*3),c=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=ss(-40500,-60000,x),edge=ss(0,9000,Math.min(x+119000,D/2-Math.abs(z+10000)));
    let h=k*edge*(700+2500*dvRidge(x/16000,z/16000)*ss(-42000,-72000,x)+300*dvVN(x/3000,z/3000));if(x>-41000)h=-30;p.setY(i,h);
    const sn=h>2000+500*dvVN(x/4000,z/4000);if(sn)c.set('#f4f6fa');else if(h>1500)c.set('#7f7a72');else if(h>500)c.set('#3f5a3a');else c.set('#8f8a62');col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();return g;}

/* =====================================================================
   BUILD
   ===================================================================== */
/* Logan terminal frame: x along the window, +z out through the glass, floor y=0; world: at the apron east of the terminal ring */
const DVLG={a:.25,r:115,y:5};
function dvLGMat(o){const a=DVLG.a,x=640+Math.cos(a)*DVLG.r,z=-640+Math.sin(a)*DVLG.r;o.makeRotationY(Math.atan2(Math.cos(a),Math.sin(a)));o.setPosition(x,DVLG.y,z);return o;}
function dvMat(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:.8,metalness:0},o||{}));}
function dvBox(w,h,d,m,x,y,z,p,ry){const b=box(w,h,d,m,x,y,z,p);if(ry)b.rotation.y=ry;b.castShadow=b.receiveShadow=false;return b;}
function dvPlane(w,h,m,x,y,z,rx,ry,p){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.set(rx||0,ry||0,0);if(p)p.add(q);return q;}
function dvSign(txt,bg,fg,w,h,sub){return cvs(w||512,h||128,(c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.font='800 '+(H*(sub?.42:.55))+'px Arial';c.fillText(txt,W/2,H*(sub?.36:.53));
  if(sub){c.font='700 '+(H*.26)+'px Arial';c.globalAlpha=.85;c.fillText(sub,W/2,H*.76);c.globalAlpha=1;}});}
function dvSignM(t){return new THREE.MeshBasicMaterial({map:t,toneMapped:false});}
function dvBuild(){if(DV.built)return;DV.built=true;dcGeo();const W=DV.W={};
  const T=W.tex={map:dvMapTex(),forest:dvForestTex(),farm:dvFarmTex(),plains:dvPlainsTex(),water:dvWaterTex(),city:dvCityTex(),noise:dvNoiseTex(),cloud:dvCloudTex()};
  W.empty=new THREE.Scene();
  dvBuildSky(W);dvBuildTerm(W);dvBuildCab(W);dvBuildWorld(W);dvBuildCast(W);dvHud();}

/* ---------- the sky scenes ---------- */
function dvBuildSky(W){const F=W.skyF=new THREE.Scene(),N=W.skyN=new THREE.Scene(),T=W.tex;
  W.dome=new THREE.Mesh(new THREE.SphereGeometry(9e5,32,16),dvDomeMat());W.dome.renderOrder=-10;W.dome.frustumCulled=false;F.add(W.dome);
  W.ground=new THREE.Mesh(new THREE.PlaneGeometry(2.2e6,2.2e6),dvGroundMat(T,false));W.ground.rotation.x=-Math.PI/2;W.ground.renderOrder=-9;W.ground.frustumCulled=false;F.add(W.ground);
  W.cloud=new THREE.Mesh(new THREE.PlaneGeometry(1.4e6,1.4e6),dvCloudMat(T));W.cloud.rotation.x=-Math.PI/2;W.cloud.position.y=2400;W.cloud.renderOrder=5;W.cloud.frustumCulled=false;F.add(W.cloud);
  W.mtn=new THREE.Mesh(dvMtnGeo(),dvMtnMat());W.mtn.visible=false;F.add(W.mtn);
  /* downtown Denver, far to the south west (Denver-local metres) */
  {const b=[],r=dvRng(21);for(let i=0;i<34;i++){const h=40+r()*r()*230,w=25+r()*40,x=(r()-.5)*1600,z=(r()-.5)*1400;dcPut(b,DCG.box||new THREE.BoxGeometry(1,1,1),['#8fa0b2','#a9b4c0','#6f8296','#c2c8cc'][(r()*4)|0],x,h/2,z,w,h,w);}
    dcGeo();W.dtown=new THREE.Mesh(dcBake(b),new THREE.MeshLambertMaterial({vertexColors:true}));W.dtown.userData.p=[-27000,13500];F.add(W.dtown);}
  F.add(new THREE.HemisphereLight(0xe8f0ff,0x8a8070,.8));const sl=new THREE.DirectionalLight(0xfff0dc,1.2);sl.position.copy(DVU.uSun.value).multiplyScalar(100);F.add(sl);
  /* near: the low ground disc, the Denver airport, our airplane for outside shots, another airplane far away, the inside-a-cloud whiteness */
  W.disc=new THREE.Mesh(new THREE.CircleGeometry(8000,48),dvGroundMat(T,true));W.disc.rotation.x=-Math.PI/2;W.disc.renderOrder=-9;W.disc.frustumCulled=false;N.add(W.disc);
  N.add(new THREE.HemisphereLight(0xe8f0ff,0x8a8070,.9));const nl=new THREE.DirectionalLight(0xfff0dc,1.5);nl.position.copy(DVU.uSun.value).multiplyScalar(100);N.add(nl);
  W.sp=makePlane('#1f5fbf');W.sp.rotation.order='YXZ';N.add(W.sp);W.sp.traverse(o=>{o.castShadow=o.receiveShadow=false;});
  W.sp2=makePlane('#b3261f');W.sp2.rotation.order='YXZ';N.add(W.sp2);W.sp2.visible=false;W.sp2.traverse(o=>{o.castShadow=o.receiveShadow=false;});
  W.wo=new THREE.Mesh(new THREE.SphereGeometry(40,16,10),new THREE.MeshBasicMaterial({color:0xf4f6fa,transparent:true,opacity:0,side:THREE.BackSide,depthTest:false,depthWrite:false,toneMapped:false}));W.wo.renderOrder=999;W.wo.frustumCulled=false;N.add(W.wo);
  dvBuildDen(W);}
function dvRunwayTex(num1,num2){return cvs(64,1024,(c,w,h)=>{c.fillStyle='#3a3b3e';c.fillRect(0,0,w,h);const r=dvRng(2);for(let i=0;i<1500;i++){c.fillStyle='rgba(255,255,255,'+(r()*.05)+')';c.fillRect(r()*w,r()*h,1,1);}
  c.fillStyle='#ecebe4';for(let y=60;y<h-60;y+=36)c.fillRect(w/2-1,y,2,18);c.fillRect(3,0,2,h);c.fillRect(w-5,0,2,h);for(let i=0;i<8;i++){c.fillRect(8+i*6.2,6,3,30);c.fillRect(8+i*6.2,h-36,3,30);}
  c.font='800 22px Arial';c.textAlign='center';c.save();c.translate(w/2,58);c.fillText(num1,0,0);c.restore();c.save();c.translate(w/2,h-46);c.rotate(Math.PI);c.fillText(num2,0,0);c.restore();});}
/* Denver International: the white tent roof terminal, three concourses, runways, a tower, a windsock (Denver-local metres: x east, z south; y up from the plains) */
function dvBuildDen(W){const g=W.den=new THREE.Group();W.skyN.add(g);g.visible=false;
  const flat=(w,l,mat,x,z,ro)=>{const m=dvPlane(w,l,mat,x,0,z,-Math.PI/2,0,g);m.renderOrder=ro;mat.depthWrite=false;mat.transparent=true;return m;};
  const conc=new THREE.MeshLambertMaterial({color:C('#b9b6ae')}),grass=new THREE.MeshLambertMaterial({color:C('#a9a272')});
  flat(9000,9000,grass,-500,-1500,-8);
  const rwT=dvRunwayTex('16R','34L'),rw=new THREE.MeshLambertMaterial({map:rwT});W.rw=rw;
  flat(60,4000,rw,-1800,-2000,-6);flat(60,3700,new THREE.MeshLambertMaterial({map:dvRunwayTex('16L','34R')}),-2500,-2100,-6);flat(60,3700,new THREE.MeshLambertMaterial({map:dvRunwayTex('17R','35L')}),2600,-1800,-6);
  {const m=flat(60,3700,new THREE.MeshLambertMaterial({map:dvRunwayTex('8','26')}),400,-3700,-6);m.rotation.z=Math.PI/2;}
  flat(23,4000,conc,-1680,-2000,-7);flat(1650,22,conc,-950,-1180,-7);flat(1650,22,conc,-950,-1820,-7);flat(1650,22,conc,-950,-2420,-7);
  flat(1300,260,conc,0,-1180,-7);flat(1300,260,conc,0,-1820,-7);flat(1300,260,conc,0,-2420,-7);flat(260,420,conc,0,-160,-7);
  const wall=new THREE.MeshLambertMaterial({color:C('#d8d6d0')}),glass=new THREE.MeshLambertMaterial({color:C('#3c5a74')});
  [-1180,-1820,-2420].forEach(z=>{dvBox(1100,14,42,wall,0,7,z,g);dvBox(1100,4,43,glass,0,10,z,g);});
  dvBox(110,14,320,wall,0,7,0,g);dvBox(112,4,322,glass,0,9,0,g);
  /* the roof: two rows of white peaks */
  const tm=new THREE.MeshLambertMaterial({color:C('#fbfbf8'),emissive:C('#3a3a38')});const cg=new THREE.ConeGeometry(30,34,10,1,true);
  for(let i=0;i<8;i++)for(const x of [-26,26]){const m=new THREE.Mesh(cg,tm);m.position.set(x,31,-140+i*40);g.add(m);}
  dvBox(118,3,340,new THREE.MeshLambertMaterial({color:C('#e4e2dc')}),0,14.5,0,g);
  {const t=cyl(5,7,70,wall,620,35,-600,g,10);const cab=cyl(13,10,10,glass,620,75,-600,g,10);cyl(14,14,2,wall,620,81,-600,g,10);}
  /* the windsock by our runway */
  {const sg=new THREE.Group();sg.position.set(-1720,0,-3500);g.add(sg);cyl(.25,.3,9,dvMat('#d0d0d0'),0,4.5,0,sg,6);const sk=new THREE.Group();sk.position.set(0,8.6,0);sg.add(sk);
    const sm=new THREE.MeshLambertMaterial({map:cvs(64,16,(c,w,h)=>{for(let i=0;i<5;i++){c.fillStyle=i%2?'#ffffff':'#ff6a1a';c.fillRect(i*w/5,0,w/5,h);}}),side:THREE.DoubleSide});
    const cn=new THREE.Mesh(new THREE.CylinderGeometry(1.2,.55,6,12,1,true),sm);cn.rotation.z=Math.PI/2;cn.position.x=3.1;sk.add(cn);sk.rotation.y=-Math.PI/2+.25;W.sock=sk;}
  /* parked airplanes at concourse B */
  for(let i=0;i<3;i++){const p=makePlane(['#2e8b57','#d9821a','#6f2c91'][i]);p.position.set(-300+i*260,3.25,-1820+60);p.rotation.y=Math.PI;p.traverse(o=>{o.castShadow=o.receiveShadow=false;});g.add(p);}
  W.denGate={x:200,z:-1820+68,yaw:Math.PI};}

/* ---------- the Logan terminal (inside) + the Denver baggage claim + the curb outside, all one overlay scene ---------- */
function dvFloorTex(){return rep(cvs(256,256,(c,w,h)=>{c.fillStyle='#d9d4ca';c.fillRect(0,0,w,h);const r=dvRng(14);for(let i=0;i<2500;i++){c.fillStyle=['#c9c2b6','#e6e1d8','#b8b0a2','#8a8a8a'][(r()*4)|0];c.fillRect(r()*w,r()*h,2,2);}
  c.strokeStyle='rgba(120,110,100,.35)';c.lineWidth=2;c.strokeRect(0,0,w,h);}),10,10);}
function dvCarpetTex(c1,c2){return rep(cvs(128,128,(c,w,h)=>{c.fillStyle=c1;c.fillRect(0,0,w,h);const r=dvRng(31);for(let i=0;i<900;i++){c.fillStyle=r()<.5?c2:'rgba(0,0,0,.12)';c.fillRect(r()*w,r()*h,2,2);}}),1,1);}
function dvClockTex(){return cvs(1024,512,(c,w,h)=>{c.fillStyle='#1f4f9a';c.fillRect(0,0,w,h);[[256,'BOSTON',3],[768,'DENVER',1]].forEach(q=>{const x=q[0],y=235,r=165;c.fillStyle='#ffffff';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle='#10161f';c.lineWidth=12;c.stroke();
    c.fillStyle='#10161f';c.font='800 40px Arial';c.textAlign='center';c.textBaseline='middle';for(let i=1;i<=12;i++){const a=i/12*6.2832-1.5708;c.fillText(i,x+Math.cos(a)*128,y+Math.sin(a)*128);}
    const hand=(a,l,wd)=>{c.lineWidth=wd;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke();};hand(q[2]/12*6.2832-1.5708,80,16);hand(-1.5708,118,9);
    c.fillStyle='#ffd23f';c.font='800 58px Arial';c.fillText(q[1],x,y+215>h-30?h-38:y+215);});});}
function dvBuildTerm(W){const S=W.term=new THREE.Scene();S.add(new THREE.HemisphereLight(0xfff6ea,0x807a70,.95));const dl=new THREE.DirectionalLight(0xfff2e0,.9);dl.position.set(20,30,25);S.add(dl);W.termL=dl;
  const lg=W.lg=new THREE.Group();S.add(lg);
  const fl=dvPlane(70,17,new THREE.MeshStandardMaterial({map:dvFloorTex(),roughness:.35}),-11,0,-8.5,-Math.PI/2,0,lg);fl.material.map.repeat.set(14,3.4);
  const wallM=dvMat('#e9e6df'),dark=dvMat('#3a3f48'),steel=dvMat('#a7adb5',{metalness:.5,roughness:.4}),blue=dvMat('#2a5aa8');
  dvBox(70,1,17,dvMat('#f2f0ea'),-11,7.5,-8.5,lg);                                      /* ceiling */
  dvBox(70,7.4,.4,wallM,-11,3.7,-17.2,lg);dvBox(.4,7.4,17,wallM,-46.2,3.7,-8.5,lg);dvBox(.4,7.4,17,wallM,24.2,3.7,-8.5,lg);
  dvBox(32,7.4,.4,wallM,-30.2,3.7,.2,lg);                                                /* solid front wall left of the glass */
  /* the big window: mullions, sill and header; the glass itself is a faint tint */
  dvBox(39,.6,.5,dark,4.7,.3,.15,lg);dvBox(39,.9,.5,dark,4.7,6.95,.15,lg);for(let x=-14;x<=24;x+=3.2)dvBox(.14,6.2,.3,dark,x,3.5,.15,lg);dvBox(39,.1,.25,dark,4.7,3.3,.15,lg);
  {const gl=dvPlane(38,6,new THREE.MeshBasicMaterial({color:C('#bcd6ea'),transparent:true,opacity:.1,depthWrite:false}),4.7,3.6,.05,0,Math.PI,lg);gl.renderOrder=20;}
  /* check-in */
  dvBox(9,1.1,1,dvMat('#5a6a80'),-37,.55,-10.6,lg);dvBox(9.2,.08,1.1,dvMat('#e8e8e8',{roughness:.3}),-37,1.14,-10.6,lg);dvBox(14,3,.3,blue,-37,5,-16.9,lg);
  dvPlane(13,2.4,dvSignM(dvSign('CHECK-IN','#1f4f9a','#ffffff',1024,192,'Bags • Tickets')),-37,5,-16.7,0,0,lg);
  W.beltT=rep(cvs(64,64,(c,w,h)=>{c.fillStyle='#2a2c30';c.fillRect(0,0,w,h);c.fillStyle='#3c3f45';for(let y=0;y<h;y+=8)c.fillRect(0,y,w,4);}),1,6);
  dvBox(1.3,.5,5,new THREE.MeshStandardMaterial({map:W.beltT,roughness:.6}),-31.6,.25,-13.2,lg);dvBox(.1,.7,5,steel,-32.3,.35,-13.2,lg);dvBox(.1,.7,5,steel,-30.9,.35,-13.2,lg);
  dvBox(1.6,2.2,.3,dark,-31.6,1.1,-16.4,lg);for(let i=0;i<6;i++)dvBox(.2,.9,.04,dvMat('#202226'),-32.1+i*.2,.95,-16.2,lg);
  for(let i=0;i<4;i++){const x=-42+i*2;cyl(.05,.05,1,steel,x,.5,-6,lg,8);}dvBox(6,.05,.03,dvMat('#2a4fa0'),-39,.9,-6,lg);
  /* security */
  dvBox(7,.8,1,dvMat('#c9ccd2'),-22,.4,-8,lg);dvBox(2.4,1.8,1.4,dvMat('#d8dce2'),-21.5,1.3,-8,lg);dvPlane(2,1.4,dvSignM(dvSign('X-RAY','#2b3a52','#ffffff',256,128)),-21.5,1.5,-7.29,0,0,lg);
  for(let i=0;i<8;i++)dvBox(.22,.6,.04,dvMat('#2a2c30'),-22.6+i*.0,1.0,-7.8+((i%4)-1.5)*.25,lg).position.x=-22.75;
  W.arch=new THREE.Group();W.arch.position.set(-22,0,-4.2);lg.add(W.arch);dvBox(.25,2.3,.6,dvMat('#b8bec8'),-.6,1.15,0,W.arch);dvBox(.25,2.3,.6,dvMat('#b8bec8'),.6,1.15,0,W.arch);dvBox(1.45,.3,.6,dvMat('#b8bec8'),0,2.4,0,W.arch);
  W.archL=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),new THREE.MeshBasicMaterial({color:0x666666}));W.archL.position.set(0,2.62,.0);W.arch.add(W.archL);
  W.bin=new THREE.Group();lg.add(W.bin);dvBox(.7,.14,.5,dvMat('#8a9099'),0,.07,0,W.bin);W.shoes=new THREE.Group();W.bin.add(W.shoes);
  [-.12,.12].forEach(x=>{dvBox(.11,.09,.2,dvMat('#ff6fa8'),x,.19,0,W.shoes);});W.shoes.visible=false;
  dvBox(5,3,.3,blue,-22,5,-16.9,lg);dvPlane(4.6,2.2,dvSignM(dvSign('SECURITY','#1f4f9a','#ffffff',512,192,'Shoes in the bin')),-22,5,-16.7,0,0,lg);
  /* gate: rows of seats facing the window, the desk, the board, the jet bridge door */
  {const b=[];for(let r=0;r<3;r++)for(let i=0;i<10;i++){const x=-6+i*.62+(i>4?.8:0),z=-4.2-r*2.2;dcPut(b,DCG.box,'#2f3b52',x,.45,z,.55,.08,.5);dcPut(b,DCG.box,'#2f3b52',x,.8,z-.24,.55,.65,.07);dcPut(b,DCG.box,'#8a9099',x,.22,z,.06,.44,.06);}
    W.chairs=dcMesh(b,null,lg);}
  dvBox(2.8,1.1,1,dvMat('#5a6a80'),14,.55,-6,lg);dvBox(4,2.2,.2,dark,14,4.3,-16.95,lg);
  W.board=dvPlane(3.8,2,dvSignM(dvSign('GATE B6','#10161f','#ffd23f',512,256,'DENVER  •  ON TIME')),14,4.3,-16.8,0,0,lg);
  dvBox(2.2,2.6,.3,dark,4,1.3,-.1,lg);W.jdoor=dvBox(1.5,2.3,.08,dvMat('#90a0b4',{metalness:.3}),4,1.15,-.3,lg);
  /* the jet bridge, inside: from the door in the glass to our airplane's front door (worked out from the world airplane) */
  W.jb=new THREE.Group();lg.add(W.jb);
  /* Denver: baggage claim under the tent roof (x 200.., same scene) */
  const dn=W.dn=new THREE.Group();S.add(dn);dn.position.set(300,0,0);
  dvPlane(60,40,new THREE.MeshStandardMaterial({map:(()=>{const t=dvFloorTex().clone();t.needsUpdate=true;t.repeat.set(12,8);return t;})(),roughness:.35}),0,0,0,-Math.PI/2,0,dn);
  dvBox(60,12,.4,wallM,0,6,-20,dn);dvBox(60,12,.4,wallM,0,6,20,dn);dvBox(.4,12,40,wallM,-30,6,0,dn);dvBox(.4,12,40,wallM,30,6,0,dn);
  {const tm=new THREE.MeshStandardMaterial({color:C('#fbfbf8'),emissive:C('#8a8a86'),side:THREE.DoubleSide,roughness:.9}),cg=new THREE.ConeGeometry(11,9,12,1,true);
    for(let i=0;i<3;i++)for(const z of [-9,9]){const m=new THREE.Mesh(cg,tm);m.position.set(-20+i*20,16.5,z);dn.add(m);}dvBox(60,.5,40,dvMat('#f6f5f1'),0,12.2,0,dn);}
  /* the carousel: an oval ring; its slats are a scrolling texture */
  W.carT=rep(cvs(64,32,(c,w,h)=>{c.fillStyle='#4a4d55';c.fillRect(0,0,w,h);c.fillStyle='#6a6e78';c.fillRect(2,2,w-4,h-4);c.fillStyle='#2a2c30';c.fillRect(0,0,3,h);}),40,1);
  {const sh=new THREE.Shape();sh.absellipse(0,0,7,3,0,6.2832,false,0);const hole=new THREE.Path();hole.absellipse(0,0,5.6,1.6,0,6.2832,true,0);sh.holes.push(hole);
    const eg=new THREE.ExtrudeGeometry(sh,{depth:.75,bevelEnabled:false,curveSegments:40});eg.rotateX(-Math.PI/2);const base=new THREE.Mesh(eg,dvMat('#9aa1ac',{metalness:.4,roughness:.4}));dn.add(base);
    const rg=new THREE.RingGeometry(0,1,64,1);const p=rg.attributes.position,uv=rg.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),a=Math.atan2(y,x),k=Math.hypot(x,y);p.setXY(i,Math.cos(a)*dvL(5.75,6.85,k),Math.sin(a)*dvL(1.75,2.85,k));uv.setXY(i,(a+Math.PI)/6.2832,k);}
    const top=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({map:W.carT,roughness:.6}));top.rotation.x=-Math.PI/2;top.position.y=.8;dn.add(top);
    dvBox(10.6,.8,.9,dvMat('#7a808a'),0,.4,0,dn);}
  W.bags=[];{const cols=['#2a2c30','#3a5a8a','#8a2a2a','#2a6a4a','#c9b45a','#2a8a9a','#2a2c30','#e07a2a'];for(let i=0;i<8;i++){const b=new THREE.Group();dvBox(.5,.25,.72,dvMat(cols[i],{roughness:.5}),0,.125,0,b);dvBox(.06,.05,.2,dvMat('#222'),0,.27,0,b);dn.add(b);W.bags.push(b);}}
  W.clock=dvPlane(7,3.5,dvSignM(dvClockTex()),6,4.2,-19.7,0,0,dn);
  dvPlane(8,1.4,dvSignM(dvSign('BAGGAGE CLAIM','#1f4f9a','#ffffff',1024,160)),-14,6.5,-19.7,0,0,dn);
  /* the curb outside at Denver: only people and a sign stand here; the place is the sky scene */
  W.curb=new THREE.Group();S.add(W.curb);W.curb.position.set(600,0,0);
  /* the purple suitcase (ours) */
  W.suit=new THREE.Group();dvBox(.48,.66,.26,dvMat('#8a4fd6',{roughness:.45}),0,.38,0,W.suit);dvBox(.04,.3,.04,dvMat('#333'),0,.86,0,W.suit);for(const x of [-.16,.16])cyl(.04,.04,.03,dvMat('#222'),x,.04,-.08,W.suit,8).rotation.z=Math.PI/2;S.add(W.suit);
  for(const m of [dvMat('#fff7c0')])dvBox(.01,.01,.01,m,0,-50,0,S);}
/* the jet bridge tunnel (inside), placed once the world airplane is parked */
function dvJetBridge(W){const g=W.jb,A=new THREE.Vector3(4,0,.3),B=W.doorLG.clone(),L=Math.hypot(B.x-A.x,B.z-A.z),dy=B.y-A.y;g.position.copy(A);g.rotation.y=Math.atan2(B.x-A.x,B.z-A.z);
  const fm=dvMat('#6a6f78'),wm=dvMat('#cfd3d8'),cm=dvMat('#e8e8e6');const sl=Math.atan2(dy,L);
  const seg=new THREE.Group();seg.rotation.x=-sl;g.add(seg);
  dvBox(2.2,.1,L,fm,0,-.05,L/2,seg);dvBox(.1,1.0,L,wm,-1.1,.5,L/2,seg);dvBox(.1,1.0,L,wm,1.1,.5,L/2,seg);dvBox(.1,.8,L,wm,-1.1,2.0,L/2,seg);dvBox(.1,.8,L,wm,1.1,2.0,L/2,seg);dvBox(2.3,.12,L,cm,0,2.45,L/2,seg);
  for(let z=1;z<L;z+=2.4){dvBox(.14,.6,.14,dvMat('#40444c'),-1.1,1.3,z,seg);dvBox(.14,.6,.14,dvMat('#40444c'),1.1,1.3,z,seg);}
  /* the open airplane door at the end: a painted doorway */
  const dt=cvs(256,384,(c,w,h)=>{c.fillStyle='#f4f2ee';c.fillRect(0,0,w,h);c.fillStyle='#e9e6df';c.fillRect(20,20,w-40,h-40);const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#fff9ec');gr.addColorStop(1,'#cfc6b6');c.fillStyle=gr;rr(c,36,30,w-72,h-60,30);c.fill();
    c.fillStyle='#2b4a8a';c.fillRect(36,h-80,w-72,50);c.fillStyle='#c9ccd2';c.fillRect(56,60,70,120);c.fillRect(136,60,70,120);c.strokeStyle='#999';c.strokeRect(56,60,70,120);c.strokeRect(136,60,70,120);});
  dvPlane(1.6,2.3,new THREE.MeshBasicMaterial({map:dt}),0,1.15,L-.06,0,Math.PI,seg).rotation.y=Math.PI;
  dvBox(2.2,2.6,.1,dvMat('#f2f4f7'),0,1.3,L+.02,seg);W.jbLen=L;W.jbSl=sl;}

/* ---------- the cabin: makePlane coordinates (front +z, floor y=-.8); seats, bins, windows, galley, lavatory, exits, cockpit ---------- */
const DVROW=r=>10.2-(r-1)*.82, DVSX=[1.49,1.02,.55,-.55,-1.02,-1.49], DVFL=-.8, DVMY=6;
function dvWallTex(){const t=cvs(256,128,(c,w,h)=>{c.fillStyle='#ece9e3';c.fillRect(0,0,w,h);const u=.3706,cx=u*w,cy=h/2,ww=w*.19,hh=h*.48;
  const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(0,0,0,.08)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.1)');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='#d9d5cd';rr(c,cx-ww*.85,cy-hh*.85,ww*1.7,hh*1.7,22);c.fill();c.fillStyle='#c4bfb5';rr(c,cx-ww*.66,cy-hh*.66,ww*1.32,hh*1.32,18);c.fill();
  c.fillStyle='#f6f4f0';rr(c,cx-ww*.55,cy-hh*.62,ww*1.1,hh*.22,8);c.fill();            /* the window shade, pulled up */
  c.globalCompositeOperation='destination-out';rr(c,cx-ww*.5,cy-hh*.5,ww,hh,16);c.fill();c.globalCompositeOperation='source-over';});
  t.wrapS=THREE.ClampToEdgeWrapping;t.wrapT=THREE.RepeatWrapping;return t;}
function dvBuildCab(W){const S=W.cab=new THREE.Scene(),g=W.cg=new THREE.Group();S.add(g);
  S.add(new THREE.HemisphereLight(0xfff4e4,0x6a6258,1.0));const dl=new THREE.DirectionalLight(0xfff0dc,1.3);dl.position.set(-30,40,10);S.add(dl);
  W.cp=makePlane('#1f5fbf');W.cp.traverse(o=>{o.castShadow=o.receiveShadow=false;});S.add(W.cp);W.cp.userData.gear.visible=false;
  const L=23.2,zc=.6,nRow=L/.82;
  const wt=dvWallTex();wt.repeat.set(1,nRow);wt.offset.set(0,.5-(((DVROW(1)-zc+L/2)/.82)%1));
  const wm=new THREE.MeshStandardMaterial({map:wt,alphaTest:.5,side:THREE.BackSide,roughness:.8});
  for(const st of [1.131,6.2832-2.75]){const cg=new THREE.CylinderGeometry(1.9,1.9,L,24,1,true,st,1.619);cg.rotateX(Math.PI/2);const m=new THREE.Mesh(cg,wm);m.position.z=zc;g.add(m);}
  /* the right wall's texture runs the other way round: mirror its u so the window sits at the same height */
  g.children[1].geometry.attributes.uv.array.forEach((v,i,a)=>{if(i%2===0)a[i]=1-v;});g.children[1].geometry.attributes.uv.needsUpdate=true;
  const carp=dvCarpetTex('#3b4a6a','rgba(120,140,190,.25)');carp.repeat.set(4,26);dvPlane(3.38,L,new THREE.MeshStandardMaterial({map:carp,roughness:1}),0,DVFL,zc,-Math.PI/2,0,g);
  const ceilT=rep(cvs(64,128,(c,w,h)=>{c.fillStyle='#f5f3ef';c.fillRect(0,0,w,h);c.fillStyle='#fff8e0';c.fillRect(4,0,6,h);c.fillRect(w-10,0,6,h);c.fillStyle='#e2dfd8';c.fillRect(0,h-3,w,3);}),1,nRow);
  dvBox(2.0,.08,L,new THREE.MeshStandardMaterial({map:ceilT,emissive:C('#3a3830'),roughness:.8}),0,1.55,zc,g);
  const binT=rep(cvs(64,128,(c,w,h)=>{c.fillStyle='#f0eee9';c.fillRect(0,0,w,h);c.fillStyle='#cfcac2';c.fillRect(0,h-3,w,3);c.fillStyle='#9a958c';c.fillRect(w*.42,h*.84,w*.16,5);}),1,nRow);
  const binM=new THREE.MeshStandardMaterial({map:binT,roughness:.6});
  for(const s of [1,-1]){const b=dvBox(.56,.42,L,binM,s*1.08,1.08,zc,g);b.rotation.z=-s*.5;}
  /* her bin door (opens) */
  W.binDoor=new THREE.Group();W.binDoor.position.set(-1.08+.24,1.08-.27,DVROW(DVMY));W.binDoor.rotation.z=.5;g.add(W.binDoor);dvBox(.04,.5,.8,dvMat('#f6f4f0'),0,.24,0,W.binDoor);
  W.cbag=new THREE.Group();dvBox(.4,.28,.22,dvMat('#2a4f8a',{roughness:.5}),0,.14,0,W.cbag);dvBox(.18,.04,.04,dvMat('#222'),0,.3,0,W.cbag);g.add(W.cbag);
  /* seats: one instanced mesh; seat backs carry a dark little screen */
  const sb=[];dcPut(sb,DCG.box,'#22335a',0,.39,0,.44,.12,.46);dcPut(sb,DCG.box,'#22335a',0,.82,-.22,.44,.72,.11,-.12);dcPut(sb,DCG.box,'#1a284a',0,1.2,-.25,.42,.12,.13,-.12);
  dcPut(sb,DCG.box,'#e6e6e2',0,1.2,-.24,.3,.13,.135,-.12);dcPut(sb,DCG.box,'#3c4048',.235,.56,-.05,.04,.06,.42);dcPut(sb,DCG.box,'#3c4048',0,.2,0,.36,.06,.36);dcPut(sb,DCG.box,'#2d3138',0,.9,-.285,.2,.13,.02,-.12);
  const sg=dcBake(sb);sg.translate(0,DVFL,0);const nr=22,inst=new THREE.InstancedMesh(sg,DCG.lit,nr*6);let k=0;
  for(let r=1;r<=nr;r++)for(let i=0;i<6;i++){dvM.makeTranslation(DVSX[i],0,DVROW(r));inst.setMatrixAt(k++,dvM);}inst.instanceMatrix.needsUpdate=true;inst.frustumCulled=false;g.add(inst);
  /* the seat-back map screen in front of her (row 5, right window seat) */
  W.scrC=document.createElement('canvas');W.scrC.width=512;W.scrC.height=320;W.scrT=new THREE.CanvasTexture(W.scrC);W.scrT.encoding=THREE.sRGBEncoding;
  {const m=dvPlane(.2,.125,new THREE.MeshBasicMaterial({map:W.scrT,toneMapped:false}),DVSX[5],DVFL+.9,DVROW(DVMY-1)-.285-.03,-.12,Math.PI,g);m.rotation.set(.12,Math.PI,0);W.scr=m;}
  /* seated people: instanced bodies, heads, hair */
  {const tb=[];dcPut(tb,DCG.box,'#ffffff',0,.75,-.12,.36,.5,.22);const hb=[];dcPut(hb,DCG.sph,'#ffffff',0,1.13,-.11,.1,.12,.11);const hr=[];dcPut(hr,DCG.cap,'#ffffff',0,1.15,-.12,.108,.11,.115,-.3);
    const P=[],r=dvRng(55);for(let rr2=1;rr2<=nr;rr2++)for(let i=0;i<6;i++){if(rr2===DVMY&&i>=3)continue;if(rr2===4&&i===2)continue;if(rr2===2&&i===3)continue;if(rr2===13&&i>=3)continue;if(r()<.16)continue;P.push([DVSX[i],DVROW(rr2)]);}W.paxP=P;
    const mk=(bag,cols)=>{const geo=dcBake(bag);geo.translate(0,DVFL,0);const m=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),P.length);const c=new THREE.Color();
      P.forEach((p,i)=>{dvM.makeTranslation(p[0],0,p[1]);m.setMatrixAt(i,dvM);m.setColorAt(i,c.set(cols[(dvNoise2(p[0]*7,p[1]*3)*cols.length)|0]).convertSRGBToLinear());});m.instanceMatrix.needsUpdate=true;m.frustumCulled=false;g.add(m);return m;};
    mk(tb,['#c94f3a','#3f8a5a','#5a6f8f','#e0b040','#8a6ad0','#2f3a4f','#d0d0d0','#7a4a3a']);mk(hb,['#f2cfb3','#e0ac85','#8a5a3c','#c68e65','#f1c9a5']);mk(hr,['#3a2618','#1a1a1e','#c9a24a','#7a4a26','#d8d8d8','#5a3a20']);}
  /* front bulkhead with the cockpit door, the back wall, galley, lavatory, exit doors */
  const bh=dvMat('#e4e1da');dvBox(1.4,2.4,.08,bh,-1.0,.4,11.62,g);dvBox(1.4,2.4,.08,bh,1.0,.4,11.62,g);dvBox(.8,.3,.08,bh,0,1.45,11.62,g);
  W.ckDoor=new THREE.Group();W.ckDoor.position.set(-.4,0,11.6);g.add(W.ckDoor);dvBox(.8,2.0,.05,dvMat('#7d8794'),.4,.2,0,W.ckDoor);dvPlane(.42,.12,new THREE.MeshBasicMaterial({map:dvSign('COCKPIT','#1f3a6a','#ffffff',256,72),toneMapped:false}),.4,.95,-.04,0,Math.PI,W.ckDoor);dvBox(.06,.06,.06,dvMat('#888'),.7,.3,-.04,W.ckDoor);
  dvBox(3.6,2.6,.1,bh,0,.4,-10.95,g);
  /* galley on the right at the back: counters, carts, cups */
  const gm=dvMat('#c9ccd2',{metalness:.4,roughness:.4});dvBox(1.2,1.0,.6,gm,-1.05,-.3,-10.55,g);dvBox(1.2,.04,.62,dvMat('#e8e8e8'),-1.05,.22,-10.55,g);dvBox(1.2,.8,.4,gm,-1.05,1.0,-10.68,g);
  for(let i=0;i<3;i++)cyl(.035,.03,.1,dvMat('#ffffff'),-1.4+i*.12,.29,-10.4,g,8);
  /* the snack cart (moves) */
  W.cart=new THREE.Group();g.add(W.cart);dvBox(.32,.95,.72,gm,0,DVFL+.5,0,W.cart);dvBox(.34,.03,.74,dvMat('#e8e8e8'),0,DVFL+.99,0,W.cart);
  for(let i=0;i<4;i++)dvBox(.07,.15,.07,dvMat(['#e0453a','#f2c81f','#ffffff','#3a8a4a'][i]),-.09+((i%2)*.18),DVFL+1.08,-.2+i*.13,W.cart);W.cart.position.set(-.05,0,-10.0);
  /* the cup she gets (on her tray) */
  W.cup=new THREE.Group();cyl(.035,.03,.1,dvMat('#ffffff'),0,.05,0,W.cup,10);W.cupIn=cyl(.031,.031,.005,dvMat('#ffb22a'),0,.09,0,W.cup,10);g.add(W.cup);W.cup.visible=false;
  W.tray=dvBox(.36,.025,.24,dvMat('#55595f'),DVSX[5],DVFL+.72,DVROW(DVMY)+.31,g);W.tray.visible=false;
  /* lavatory on the left at the back, door faces the aisle */
  dvBox(1.1,2.3,1.5,dvMat('#e6e3dc'),1.15,.35,-10.15,g);W.lavS=cvs(128,48,()=>{});dvLavSign(W,true);
  dvPlane(.6,1.8,dvMat('#d6d2c8'),.595,.15,-10.15,0,-Math.PI/2,g);dvPlane(.3,.11,new THREE.MeshBasicMaterial({map:W.lavS,toneMapped:false}),.59,1.2,-10.15,0,-Math.PI/2,g);
  /* exit hatches over the wing (rows 12 and 13), both sides */
  const ex=cvs(128,256,(c,w,h)=>{c.fillStyle='#e9e6df';c.fillRect(0,0,w,h);c.strokeStyle='#b9b4aa';c.lineWidth=6;rr(c,6,6,w-12,h-12,18);c.stroke();c.fillStyle='#c8202a';c.fillRect(w/2-22,h*.3,44,16);c.fillStyle='#fff';c.font='800 13px Arial';c.textAlign='center';c.fillText('PULL',w/2,h*.3+13);
    c.fillStyle='#c8202a';c.font='800 22px Arial';c.fillText('EXIT',w/2,h*.85);});
  for(const s of [1,-1]){const p=dvPlane(.55,1.05,dvMat('#ffffff',{map:ex}),s*1.69,.05,DVROW(12)+.4,0,-s*Math.PI/2,g);
    const es=dvBox(.3,.1,.04,new THREE.MeshBasicMaterial({map:dvSign('EXIT','#c8202a','#ffffff',128,48),toneMapped:false}),s*1.2,1.36,DVROW(12)+.4,g);es.rotation.y=-s*Math.PI/2;}
  dvBox(.3,.1,.04,new THREE.MeshBasicMaterial({map:dvSign('EXIT','#c8202a','#ffffff',128,48),toneMapped:false}),0,1.62,11.5,g);
  /* the front door (left, where we came in) */
  dvPlane(.85,1.85,dvMat('#ffffff',{map:ex}),1.64,.1,11.05,0,-Math.PI/2,g);
  /* a seatbelt for her (shown once buckled) and the oxygen-mask cup for the demo */
  W.sbelt=dvBox(.2,.035,.05,dvMat('#8a8f99',{metalness:.6,roughness:.3}),DVSX[5],DVFL+.58,DVROW(DVMY)+.05,g);W.sbelt.visible=false;
  W.mask=new THREE.Group();cyl(.06,.05,.07,dvMat('#ffd23f'),0,0,0,W.mask,10);W.mask.visible=false;g.add(W.mask);
  W.vest=dvBox(.34,.4,.08,dvMat('#ffcf1f'),0,0,0,g);W.vest.visible=false;
  W.book=dvBox(.22,.02,.16,dvMat('#2a6a4a'),0,0,0,g);
  dvBuildCockpit(W);}
function dvLavSign(W,occ){const c=W.lavS.image,x=c.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,128,48);x.fillStyle=occ?'#e0453a':'#35c46a';x.font='800 20px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(occ?'OCCUPIED':'VACANT',64,25);W.lavS.needsUpdate=true;W.lavOcc=occ;}
/* the cockpit: a shell inside the nose with windshield openings, panel, glareshield, pedestal, wheels, overhead */
function dvBuildCockpit(W){const g=W.ck=new THREE.Group();W.cg.add(g);
  const prof=[[11.6,1.86],[13,1.84],[15.5,1.54],[17.0,1.08],[17.55,.6],[17.75,.05]],pts=[];for(let i=0;i<=24;i++){const y=11.6+(17.75-11.6)*i/24;let k=0;while(k<prof.length-2&&prof[k+1][0]<y)k++;const a=prof[k],b=prof[k+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1);pts.push(new THREE.Vector2(Math.max(.02,dvL(a[1],b[1],t*t*(3-2*t))),y));}
  const lt=cvs(512,256,(c,w,h)=>{c.fillStyle='#dcd8d0';c.fillRect(0,0,w,h);c.fillStyle='#2a2d33';c.fillRect(0,h*.62,w,h*.38);
    c.globalCompositeOperation='destination-out';const V=z=>(z-11.6)/(17.75-11.6)*h;
    /* lathe u runs around from the bottom; the top is u = .5. Windshield (front) and side windows */
    for(const s of [-1,1]){c.beginPath();c.moveTo(w*(.5+s*.012),h-V(15.4));c.lineTo(w*(.5+s*.085),h-V(15.35));c.lineTo(w*(.5+s*.11),h-V(16.35));c.lineTo(w*(.5+s*.012),h-V(16.55));c.closePath();c.fill();
      c.beginPath();c.moveTo(w*(.5+s*.1),h-V(15.2));c.lineTo(w*(.5+s*.175),h-V(15.0));c.lineTo(w*(.5+s*.19),h-V(15.85));c.lineTo(w*(.5+s*.12),h-V(16.15));c.closePath();c.fill();
      c.beginPath();c.moveTo(w*(.5+s*.185),h-V(14.0));c.lineTo(w*(.5+s*.22),h-V(14.0));c.lineTo(w*(.5+s*.225),h-V(14.85));c.lineTo(w*(.5+s*.19),h-V(14.9));c.closePath();c.fill();}
    c.globalCompositeOperation='source-over';});
  const lg=new THREE.LatheGeometry(pts,40);lg.rotateX(Math.PI/2);const sh=new THREE.Mesh(lg,new THREE.MeshStandardMaterial({map:lt,alphaTest:.5,side:THREE.BackSide,roughness:.8}));g.add(sh);
  dvPlane(3.2,4.4,dvMat('#2f3238'),0,DVFL,13.9,-Math.PI/2,0,g);
  /* panel with screens (painted, redrawn for the lessons) */
  W.pnC=document.createElement('canvas');W.pnC.width=1024;W.pnC.height=320;W.pnT=new THREE.CanvasTexture(W.pnC);W.pnT.encoding=THREE.sRGBEncoding;
  const pn=dvPlane(1.9,.6,new THREE.MeshBasicMaterial({map:W.pnT,toneMapped:false}),0,-.12,15.42,-.35,Math.PI,g);pn.rotation.set(-.35,Math.PI,0,'YXZ');W.pn=pn;
  dvBox(2.0,.66,.2,dvMat('#2a2d33'),0,-.14,15.78,g).rotation.x=-.35;dvBox(2.1,.1,.42,dvMat('#1e2024'),0,.3,15.42,g);
  /* overhead panel */
  const oh=cvs(512,256,(c,w,h)=>{c.fillStyle='#3a3e46';c.fillRect(0,0,w,h);const r=dvRng(3);for(let y=16;y<h-10;y+=26)for(let x=14;x<w-10;x+=30){c.fillStyle=r()<.2?'#d8d8d8':'#20232a';c.fillRect(x,y,18,12);if(r()<.25){c.fillStyle=['#35c46a','#ffd23f','#5aa8ff'][(r()*3)|0];c.fillRect(x+3,y+3,12,3);}}
    c.fillStyle='#f2f2f2';c.font='700 14px Arial';c.fillText('SEAT BELTS',w*.42,h*.9);});
  W.ohP=dvPlane(1.1,.55,new THREE.MeshStandardMaterial({map:oh,emissive:C('#202020'),roughness:.7}),0,1.05,14.3,Math.PI/2+.5,0,g);
  W.signB=dvBox(.08,.06,.04,new THREE.MeshBasicMaterial({color:0x444444}),.03,1.0,14.5,g);W.signB.rotation.x=.5;
  /* pedestal with throttles, two control wheels */
  dvBox(.4,.6,1.0,dvMat('#2a2d33'),0,-.5,14.6,g);W.thr=new THREE.Group();W.thr.position.set(0,-.33,14.75);g.add(W.thr);
  for(const x of [-.06,.06]){dvBox(.03,.22,.03,dvMat('#999'),x,.1,0,W.thr);dvBox(.07,.05,.06,dvMat('#ddd'),x,.22,0,W.thr);}
  W.yk=[];for(const x of [.5,-.5]){const y=new THREE.Group();y.position.set(x,-.45,15.05);g.add(y);const c=cyl(.03,.03,.45,dvMat('#2a2d33'),0,.2,0,y,8);c.rotation.x=.3;
    const wh=new THREE.Mesh(new THREE.TorusGeometry(.14,.022,8,20,Math.PI*1.3),dvMat('#16181c'));wh.position.set(0,.42,-.08);wh.rotation.z=Math.PI+Math.PI*.15;y.add(wh);W.yk.push(y);}
  /* pilot seats */
  for(const x of [.5,-.5]){dvBox(.5,.12,.5,dvMat('#3a3f48'),x,-.4,14.05,g);dvBox(.5,.8,.12,dvMat('#3a3f48'),x,.05,13.75,g);}}

/* ---------- things added to the shared Boston world (only shown during this trip) ---------- */
function dvBuildWorld(W){const g=W.wg=new THREE.Group();world.add(g);g.visible=false;dvLGMat(dvM);W.LGM=dvM.clone();W.LGI=dvM.clone().invert();
  /* our gate building: a long low terminal with a glass front and the jet bridge */
  const b=new THREE.Group();b.applyMatrix4(W.LGM);b.position.y=0;g.add(b);
  dvBox(72,13,22,dvMat('#cdd2d8'),-11,6.5,-11,b);dvBox(72.4,6.4,22.4,dvMat('#2f4a66',{roughness:.15,metalness:.6}),-11,8.5,-11,b);dvBox(73,.8,23,dvMat('#e9ecef'),-11,13.2,-11,b);
  W.wp=makePlane('#1f5fbf');W.wp.rotation.order='YXZ';g.add(W.wp);
  W.wp2=makePlane('#d9821a');W.wp2.rotation.order='YXZ';g.add(W.wp2);
  W.tug=new THREE.Group();dvBox(2.4,1.2,4,dvMat('#f2c230'),0,.6,0,W.tug);dvBox(1.8,.9,1.2,dvMat('#2a2d33'),0,1.5,-1,W.tug);for(const x of [-1.1,1.1])for(const z of [-1.3,1.3]){const t=cyl(.4,.4,.3,dvMat('#141414'),x,.4,z,W.tug,10);t.rotation.z=Math.PI/2;}g.add(W.tug);
  /* where the airplane parks: nose toward the glass */
  const a=DVLG.a,R=147;W.park={x:640+Math.cos(a)*R,z:-640+Math.sin(a)*R,yaw:Math.atan2(-Math.cos(a),-Math.sin(a))};
  W.wp.position.set(W.park.x,3.25,W.park.z);W.wp.rotation.set(0,W.park.yaw,0);W.wp.updateMatrixWorld(true);
  W.doorW=new THREE.Vector3(1.95,DVFL+.02,11.1).applyMatrix4(W.wp.matrixWorld);W.doorLG=W.doorW.clone().applyMatrix4(W.LGI);
  /* the outside jet bridge */
  {const A=new THREE.Vector3(4,0,0).applyMatrix4(W.LGM),B=W.doorW.clone();const L=A.distanceTo(B),j=dvBox(2.8,3,L,dvMat('#b9bec6'),0,0,0,g);j.position.copy(A).add(B).multiplyScalar(.5);j.position.y+=1.2;j.lookAt(B.x,B.y+1.2,B.z);
    const leg=dvBox(.6,(A.y+B.y)/2,.6,dvMat('#6a6f78'),0,0,0,g);leg.position.set(A.x*.35+B.x*.65,(A.y+B.y)/4,A.z*.35+B.z*.65);}
  dvJetBridge(W);
  g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;}});}

/* =====================================================================
   PEOPLE
   ===================================================================== */
const DVDAD={L:.92,T:.54,R:.15,A:.6,W:.2,lr:.064,ar:.045,fh:.06,fl:.21,skin:'#e0ac85',top:'#5a6f8f',sleeve:'long',leg:'#2f3a4f',shoe:'#6a4a35',sole:'#2a2018',hair:'#3a2618',beard:'#3a2618'};
function dvBuildCast(W){const tc=W.tcast=new THREE.Group();W.term.add(tc);const cc=W.ccast=new THREE.Group();cc.position.y=DVFL;W.cg.add(cc);
  const add=(o,par)=>{const F=dcFig(o);par.add(F.g);dcRest(F.cur);dcCalib(F);dcRest(F.cur);F.mv='idle';F.mb=0;F.mt=-9;F.ph=0;F.post=null;F.sitY=null;F.snap=true;F.blob=null;return F;};
  const K=add(typeof DCGIRL!=='undefined'?DCGIRL:{kid:1,L:.46,T:.34,R:.165,A:.34,W:.155,lr:.06,ar:.044,skin:'#f1c9a5',top:'#fff6fa',leg:'#5a4a9a',shoe:'#e9ecef',hair:'#6a3f1f',hs:'pig'},tc);
  const A=add(DVDAD,tc),B=add(typeof DCMOM!=='undefined'?DCMOM:DVDAD,tc);
  const uni={top:'#1f3a6a',leg:'#1f2a44',shoe:'#1a1a1e',sole:'#111',sleeve:'long'};
  const AG=add(Object.assign({L:.88,T:.52,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#8a5a3c',hair:'#1a1a1e',hs:'bun'},uni,{top:'#2a5aa8'}),tc);            /* check-in agent */
  const OF=add(Object.assign({L:.94,T:.55,R:.15,A:.62,W:.21,lr:.066,ar:.046,fh:.06,fl:.22,skin:'#e0ac85',hair:'#2a1a10'},uni,{top:'#e8e8ea',leg:'#2a2d33'}),tc);   /* security officer */
  const T1=add({L:.9,T:.52,R:.15,A:.6,W:.2,lr:.062,ar:.044,fh:.06,fl:.2,skin:'#f2cfb3',top:'#c94f3a',sleeve:'long',leg:'#3a3a4a',shoe:'#e9ecef',sole:'#c9ced6',hair:'#c9a24a',hs:'bun'},tc);
  const T2=add({L:.95,T:.55,R:.15,A:.62,W:.21,lr:.066,ar:.046,fh:.06,fl:.22,skin:'#8a5a3c',top:'#3f8a5a',sleeve:'long',leg:'#2a2a33',shoe:'#5a3a25',sole:'#222',hair:'#1a1a1e'},tc);
  const FA=add(Object.assign({L:.88,T:.52,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#f2cfb3',hair:'#a0522d',hs:'bun'},uni,{top:'#1f3a6a',leg:'#1f3a6a'}),cc);  /* flight attendant (front) */
  const FB=add(Object.assign({L:.93,T:.54,R:.15,A:.6,W:.2,lr:.064,ar:.045,fh:.06,fl:.21,skin:'#c68e65',hair:'#1a1a1e'},uni),cc);                                    /* flight attendant (galley) */
  const CP=add(Object.assign({L:.93,T:.54,R:.15,A:.6,W:.2,lr:.064,ar:.045,fh:.06,fl:.21,skin:'#e0ac85',hair:'#8a8a8a',beard:'#8a8a8a'},uni,{top:'#f2f2f2'}),cc);      /* Captain Sam */
  const FO=add(Object.assign({L:.88,T:.52,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#8a5a3c',hair:'#1a1a1e',hs:'puff'},uni,{top:'#f2f2f2'}),cc);            /* First Officer Rosa */
  const RD=add({L:.92,T:.54,R:.15,A:.6,W:.2,lr:.064,ar:.045,fh:.06,fl:.21,skin:'#f2cfb3',top:'#8a6ad0',sleeve:'long',leg:'#4a4a52',shoe:'#3a3a3a',sole:'#222',hair:'#d8d8d8'},cc);   /* the reader */
  const BP=add({L:.88,T:.5,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#e0ac85',top:'#3f8a8a',sleeve:'long',leg:'#3a3a4a',shoe:'#e9ecef',sole:'#c9ced6',hair:'#5a3a20',hs:'pony'},cc); /* the baby's mum */
  /* the baby: a little bundle in her arms */
  {const b=new THREE.Group(),G=DCG,p=[];dcPut(p,G.sph,'#f6e7d8',0,0,0,.11,.08,.16);dcPut(p,G.sph,'#f1c9a5',0,.04,.13,.06,.06,.06);dcMesh(p,null,b);BP.torso.add(b);b.position.set(0,.12,.17);W.baby=b;}
  /* the boarding pass in her hand, the book in the reader's */
  W.F={K,A,B,AG,OF,T1,T2,FA,FB,CP,FO,RD,BP,all:[K,A,B,AG,OF,T1,T2,FA,FB,CP,FO,RD,BP]};for(const k in W.F)if(W.F[k]&&W.F[k].g)W.F[k].nm=k;}
const DVPOSE={
  sit(o,b,F){dcRest(o);dcLeg(o,0,1.5,.06,F.kid?1.25:1.5,F.kid?.2:0);dcLeg(o,1,1.5,.06,F.kid?1.25:1.5,F.kid?.2:0);dcArm(o,0,.3,1.05,1.15,0);dcArm(o,1,.3,1.05,1.15,0);o[DCTX]=-.06;o[DCHX]=.05+.03*Math.sin(b*.7);},
  sitwin(o,b,F){DVPOSE.sit(o,b,F);o[DCHY]=-.75;o[DCTY]=-.2;o[DCHX]=.1;},
  sitlook(o,b,F){DVPOSE.sit(o,b,F);o[DCHY]=-.45;o[DCHX]=-.05;},
  sitkid(o,b,F){DVPOSE.sit(o,b,F);o[DCHY]=.35;o[DCHX]=.05;},
  sitwave(o,b,F){DVPOSE.sit(o,b,F);dcArm(o,0,2.5,.3,.5,.5*Math.sin(b*5));o[DCHY]=.3;},
  sityay(o,b,F){DVPOSE.sit(o,b,F);dcArms2(o,2.5,.3,.3,0);},
  sitread(o,b,F){DVPOSE.sit(o,b,F);dcArm(o,0,.45,1.25,1.7,0);dcArm(o,1,.45,1.25,1.7,0);o[DCHX]=.4;},
  sitbaby(o,b,F){DVPOSE.sit(o,b,F);dcArm(o,0,.6,1.0,1.9,0);dcArm(o,1,.6,1.0,1.9,0);o[DCHX]=.35;o[DCHY]=.1*Math.sin(b*.4);},
  sitpilot(o,b,F){DVPOSE.sit(o,b,F);dcArm(o,0,.35,1.3,.9,0);dcArm(o,1,.35,1.3,.9,0);},
  sitturn(o,b,F){DVPOSE.sit(o,b,F);o[DCTY]=F.turn||.6;o[DCHY]=(F.turn||.6)*.8;dcArm(o,0,1.0,.6,.6,0);},
  sitdrink(o,b,F){DVPOSE.sit(o,b,F);dcArm(o,0,.5,1.4,2.2,0);o[DCHX]=-.15;},
  sitbump(o,b,F){DVPOSE.sit(o,b,F);o[DCTZ]=.04*Math.sin(b*9);o[DCHZ]=.05*Math.sin(b*7.3);},
  sityawn(o,b,F){DVPOSE.sit(o,b,F);const k=ss(0,.8,b)-ss(2.2,3,b);dcArms2(o,.3+2.3*k,.4,.4+.5*k,0);o[DCHX]=-.35*k;},
  look(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=-.15;},
  lookup(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=-.55;},
  lookdn(o,b,F){DCPOSE.idle(o,b,F);o[DCHX]=.35;o[DCTX]=.1;},
  give(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,.6,1.45,.35,0);o[DCHX]=.12;},
  point(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,1.55,1.3,.1,0);o[DCHX]=-.1;},
  reachup(o,b,F){DCPOSE.idle(o,b,F);dcArms2(o,2.7,.5,.3,0);o[DCHX]=-.45;},
  wave(o,b,F){DCPOSE.hello(o,b,F);},
  yay(o,b,F){DCPOSE.yay(o,b,F);},
  belt(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,.5,1.1,1.6,0);dcArm(o,1,.5,1.1,1.6,0);const k=Math.sin(b*2.5)*.15;o[DCAP+1]+=k;o[DCAM+1]+=k;},
  mask(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,.9,1.4,2.45,0);o[DCHX]=-.05;},
  vest(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,.7,1.2,1.9,0);dcArm(o,1,.7,1.2,1.9,0);},
  exits(o,b,F){DCPOSE.idle(o,b,F);const s=Math.sin(b*1.3);dcArm(o,0,1.5,.2+.4*s,.05,0);dcArm(o,1,1.5,.2-.4*s,.05,0);},
  wash(o,b,F){DCPOSE.idle(o,b,F);const w=Math.sin(b*9);dcArm(o,0,1.05,F.clapAz-.3+.1*w,1.3,0);dcArm(o,1,1.05,F.clapAz-.3-.1*w,1.3,0);o[DCHX]=.3;},
  cart(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,.5,1.3,.7,0);dcArm(o,1,.5,1.3,.7,0);o[DCTX]=.12;},
  knock(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,0,1.3,1.3,1.3+.4*Math.sin(b*12),0);},
  shh(o,b,F){DCPOSE.idle(o,b,F);dcArm(o,1,1.0,1.4,2.5,0);o[DCHX]=.05;}};
function dvDo(F,mv){if(!F||F.mv===mv)return;F.pa.set(F.cur);F.mv=mv;F.mb=DV.t;F.mt=DV.t;}
function dvPlace(F,x,z,yaw,mv,sitY){F.rt=null;F.px=x;F.pz=z;F.yaw=F.yawT=F.face=yaw||0;F.wk=0;F.snap=true;F.sitY=sitY==null?null:sitY;F.post=null;F.g.visible=true;if(mv){F.mv='';dvDo(F,mv);F.mt=-9;}}
function dvWalk(F,pts,speed,face,dur){F.sitY=null;const R=dcRoute(pts,.5);F.rt=R;F.rt0=DV.t;F.rtD=dur||Math.max(.8,R.L/(speed||.95)*1.2);F.face=face==null?F.yaw:face;F.dist=0;return F.rtD;}
function dvTo(F,par){if(F.g.parent!==par)par.add(F.g);}
function dvFigUpd(F,dt){let v=0;if(F.rt){const R=F.rt,u=clamp((DV.t-F.rt0)/F.rtD,0,1),e=ss(0,1,u),s=e*R.L;v=(u>0&&u<1)?6*u*(1-u)/F.rtD*R.L:0;dcRAt(R,s,dvFo);F.px=dvFo.x;F.pz=dvFo.z;F.dist=s;if(v>.05)F.yawT=Math.atan2(dvFo.hx,dvFo.hz);if(u>=1){F.rt=null;F.yawT=F.face;}}
  F.wk+=((v>.04?1:0)-F.wk)*(1-Math.exp(-dt/.16));F.wa=clamp(v/.9,0,1)*.42;F.yaw+=dvWrap(F.yawT-F.yaw)*(F.snap?1:(1-Math.exp(-dt/.22)));
  const t=F.tgt,w=ss(0,.42,DV.t-F.mt),b=(DV.t-F.mb)*1.6+F.ph;(DVPOSE[F.mv]||DCPOSE[F.mv]||DCPOSE.idle)(F.pb,b,F);
  if(w<1){for(let i=0;i<DCN;i++)t[i]=dvL(F.pa[i],F.pb[i],w);}else t.set(F.pb);
  if(F.wk>.002){DCPOSE.walk(F.pw,0,F);for(let i=0;i<DCN;i++)t[i]=dvL(t[i],F.pw[i],F.wk);}
  const c=F.cur,k=F.snap?1:1-Math.exp(-dt/.06);F.snap=false;for(let i=0;i<DCN;i++)c[i]+=(t[i]-c[i])*k;
  dcApply(F,c);
  /* dcApply stands the feet on WORLD y=0; the cabin's people group sits lower (the cabin floor), so move them down onto it (they used to float 0.8 m up, heads in the ceiling) */
  if(F.sitY!=null){F.g.position.y=F.sitY-F.L;F.g.updateMatrixWorld(true);}else if(F.g.parent&&F.g.parent.position.y){F.g.position.y+=F.g.parent.position.y;F.g.updateMatrixWorld(true);}if(F.post)F.post(F);}
/* two-bone arm reach (as in climb.js / aquarium.js, own scratch) */
function dvIK(root,mid,l1,l2,T,P,sgn){root.getWorldPosition(dvV);dvV2.copy(T).sub(dvV);const D=dvV2.length(),Dc=clamp(D,Math.abs(l1-l2)+1e-3,(l1+l2)*.9995);
  const ci=clamp((l1*l1+l2*l2-Dc*Dc)/(2*l1*l2),-1,1),th=sgn*(Math.PI-Math.acos(ci));mid.rotation.set(th,0,0);
  dvA0.set(0,-l1-l2*Math.cos(th),-l2*Math.sin(th)).normalize();dvB0.set(0,-1,0);dvB0.addScaledVector(dvA0,-dvB0.dot(dvA0)).normalize();dvC0.crossVectors(dvA0,dvB0);
  if(D<1e-5)dvA1.set(0,-1,0);else dvA1.copy(dvV2).multiplyScalar(1/D);dvB1.copy(P).addScaledVector(dvA1,-P.dot(dvA1));if(dvB1.lengthSq()<1e-8)dvB1.set(0,0,1).addScaledVector(dvA1,-dvA1.z);dvB1.normalize();dvC1.crossVectors(dvA1,dvB1);
  dvM.makeBasis(dvA1,dvB1,dvC1);dvM2.makeBasis(dvA0,dvB0,dvC0).transpose();dvM.multiply(dvM2);dvQ.setFromRotationMatrix(dvM);
  root.parent.getWorldQuaternion(dvQ2);root.quaternion.copy(dvQ2.invert()).multiply(dvQ);root.updateMatrixWorld(true);}
function dvHandTo(F,s,T){F.tw[s].rotation.set(0,0,0);dvP2.set(0,-1,0);dvS.set(s?-1:1,0,0).applyQuaternion(F.g.quaternion);dvP2.addScaledVector(dvS,.7);dvIK(F.sh[s],F.el[s],F.A1,F.A2+F.o.ar*.5,T,dvP2,-1);}
/* holding hands: walking together, or Mom and the girl in their seats */
function dvHold(K,A){K.g.updateMatrixWorld(true);A.g.updateMatrixWorld(true);dvV.set(0,0,0);K.g.worldToLocal(A.g.getWorldPosition(dvV));const ks=dvV.x>0?0:1,as=1-ks;
  K.sh[ks].getWorldPosition(dvV4);A.sh[as].getWorldPosition(dvV5);dvV4.lerp(dvV5,.45);dvV4.y=Math.min(dvV4.y,dvV5.y-.2);dvHandTo(K,ks,dvV4);dvHandTo(A,as,dvV4);}
function dvPoseAll(dt){const F=DV.W.F;for(let i=0;i<F.all.length;i++){const f=F.all[i];if(f.g.visible&&f.g.parent&&f.g.parent.parent)dvFigUpd(f,dt);}
  if(DV.hands){const h=DV.hands;if(h[0].g.visible&&h[1].g.visible&&h[0].g.parent===h[1].g.parent)dvHold(h[0],h[1]);}}

/* =====================================================================
   SOUND, SPEECH, CAPTIONS, BUTTONS, THE MAP
   ===================================================================== */
function dvDing(){if(dvQuiet())return;tone(1175,.9,'sine',.1);tone(2350,.5,'sine',.025);}
function dvChime(){if(dvQuiet())return;tone(784,.6,'sine',.09);tone(622,.9,'sine',.09,.4);}
function dvClick(){if(dvQuiet())return;tone(2400,.03,'square',.06);tone(1600,.05,'square',.05,.05);}
function dvBeep(){if(dvQuiet())return;tone(1760,.12,'square',.05);}
function dvThunk(){if(dvQuiet())return;tone(70,.25,'sine',.25);puff(.08,.2,300);}
/* the cabin hum: soft, and softer still while somebody talks */
let dvHumT=0;
function dvHum(dt){dvHumT-=dt;if(dvHumT>0||!AC)return;dvHumT=.25;const tk=talking()?.5:1,k=DV.hum*tk;
  if(DV.out==='world'&&!DV.ov)engine(.012*k,300+900*DV.roar,.004*k,70+40*DV.roar);else engine(.016*k,260+500*DV.roar,.003*k,62+30*DV.roar);}
function dvEst(s){return .8+s.split(/\s+/).length*.37;}
function dvCap(e,w){const b=$('dvcap');if(!b)return;b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;DV.capT=DV.t;DV.capW=w;}
function dvCapOff(){const b=$('dvcap');if(b)b.style.opacity=0;}
/* how long a line lasts: its recorded length (vox/index.js), else an estimate for the slow teaching voice */
function dvDur(k){const q=DVSAY[k];if(!q)return 0;let e=null;try{e=window.RVOX&&RVOX[rvKey(q[2])];}catch(x){}return e&&e.d?e.d:.9+q[2].split(/\s+/).length*.5;}
function dvSay(k){const q=DVSAY[k];if(!q)return 0;dvCap(q[0],q[1]);try{say(q[2]);}catch(e){}const d=dvDur(k);DV.sayEnd=DV.t+d;return d;}
/* a line the child asked for (map tap, walk button): only when nobody is talking, so nothing is cut off */
function dvSayIfQuiet(k){let t=false;try{t=talking();}catch(e){}if(t){const q=DVSAY[k];if(q)dvCap(q[0],q[1]);return;}dvSay(k);}
function dvHud(){if($('dvHud'))return;const st=document.createElement('style');st.textContent=
  '#dvHud{position:fixed;inset:0;pointer-events:none;z-index:4}#dvHud.hide{display:none}'+
  '#dvcap{position:fixed;left:50%;top:12px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:5px 20px 5px 12px;border-radius:24px;background:rgba(255,255,255,.9);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 18px rgba(0,0,0,.35);transition:opacity .4s;opacity:0;max-width:calc(100% - 330px);width:max-content;box-sizing:border-box}'+
  '#dvcap span{font-size:32px;line-height:1;display:flex}#dvcap b{font-size:clamp(18px,3.2vw,27px);font-weight:800;color:#1d2440;line-height:1.08}'+
  '#dvcap .num,.dvb .num{display:inline-flex;align-items:center;justify-content:center;min-width:1.25em;height:1.25em;border-radius:50%;background:#ffd23f;color:#1d2440;font-style:normal;font-weight:800;font-size:28px}'+
  '#dvbtns{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);display:flex;gap:10px;justify-content:center;width:max-content;max-width:calc(100% - 16px)}'+
  '.dvb{pointer-events:auto;width:96px;height:90px;border:0;border-radius:22px;background:#fff;box-shadow:0 5px 0 #c9d3f2,0 8px 16px #0005;font:inherit;font-weight:800;font-size:15px;color:#1b2a5c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent;line-height:1.05}'+
  '.dvb span{font-size:40px;line-height:1.05;display:flex}.dvb.glow{background:linear-gradient(#fff6c8,#ffd23f);animation:dvGlow 1s ease-in-out infinite}.dvb.tap{animation:dvTapA .3s ease-out}.dvb.dim{opacity:.35}'+
  '@keyframes dvGlow{50%{transform:scale(1.1);box-shadow:0 5px 0 #d9a514,0 0 26px 10px #ffe95a}}@keyframes dvTapA{40%{transform:scale(.86)}}'+
  '#dvwalk{position:fixed;right:12px;bottom:10px;display:flex;gap:8px}#dvwalk .dvb{width:78px;height:76px;font-size:13px}#dvwalk .dvb span{font-size:34px}'+
  '#dvbadge{position:fixed;left:10px;bottom:12px;padding:6px 12px;border-radius:16px;background:rgba(13,27,68,.85);color:#fff;font-weight:800;font-size:15px;white-space:nowrap;max-width:40vw;overflow:hidden;text-overflow:ellipsis}#dvbadge.hide{display:none}'+
  '#dvskip{top:76px;right:10px;width:46px;height:46px;font-size:20px;opacity:.75;pointer-events:auto;border:0;padding:0}#dvbtns.hide,#dvwalk.hide,#dvmapw.hide{display:none}'+
  '#dvmapw{position:fixed;left:10px;bottom:10px;width:min(34vw,300px);pointer-events:auto;border-radius:16px;overflow:hidden;box-shadow:0 6px 18px rgba(0,0,0,.45);background:#0d1b44;border:3px solid #fff}#dvmap{display:block;width:100%;height:auto}'+
  '@media (orientation:portrait){#dvcap{top:78px;max-width:calc(100% - 24px)}#dvbtns{bottom:24px}#dvskip{top:auto;bottom:250px}#dvbadge{left:10px;bottom:auto;top:150px;max-width:60vw}#dvmapw{left:10px;bottom:128px;width:min(52vw,220px)}#dvwalk{bottom:24px}}'+
  '@media (orientation:landscape) and (max-height:430px){#dvcap{max-width:calc(100% - 300px)}#dvcap span{font-size:26px}#dvcap b{font-size:20px}.dvb{width:84px;height:78px;font-size:13px}.dvb span{font-size:33px}#dvwalk .dvb{width:66px;height:64px}#dvwalk .dvb span{font-size:28px}#dvmapw{width:min(30vw,230px)}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='dvHud';h.className='hide';
  h.innerHTML='<div id="dvcap"></div><div id="dvmapw" class="hide"><canvas id="dvmap" width="480" height="300"></canvas></div><div id="dvbtns" class="hide"></div><div id="dvbadge" class="hide"></div><div id="dvwalk" class="hide"></div><button class="rb" id="dvskip" aria-label="Skip to the next part">⏭</button>';document.body.appendChild(h);
  $('dvbtns').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audioInit();b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');dvTapKey(b.dataset.k);});
  $('dvwalk').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audioInit();b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');dvWalkKey(b.dataset.k);});
  $('dvskip').onclick=()=>{audioInit();dvSkip();};
  $('dvmap').addEventListener('click',e=>{audioInit();const r=e.target.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*480,y=(e.clientY-r.top)/r.height*300,ll=dvMapInv(x,y,480,300);let i=dvStateAt(ll[0],ll[1]);if(i<0)i=DV.st;if(i>=0)dvSayIfQuiet('stname_'+DVST[i][0]);});}
function dvBtns(keys,glow){const k=keys.join(',')+'|'+(glow||'');if(k===DV.btnK)return;DV.btnK=k;const e=$('dvbtns');e.classList.toggle('hide',!keys.length);
  e.innerHTML=keys.map(q=>{const d=DVBTN[q];return '<button class="dvb'+(q===glow?' glow':'')+'" data-k="'+q+'" aria-label="'+d[1]+'"><span>'+d[0]+'</span>'+d[1]+'</button>';}).join('');}
const DVWB={walk:['🚶','Walk'],prev:['◀️','Back'],next:['▶️','Front'],seat:['💺','My seat'],look:['👀','Look'],unlook:['💺','Back']};
function dvWalkBar(){let keys=[];const busy=DV.btnK.split('|')[0]!=='';if(DV.walk&&!DVK.gen)keys=['prev','seat','next'];else if(!DV.walk&&DV.canWalk&&!DVK.gen&&DV.btnK.split('|')[0]==='')keys=DV.look?['unlook']:['look','walk'];else if(!busy&&!DV.walk&&!DVK.gen&&DV.area==='cabin'&&DV.seated&&!DV.cockpit)keys=[DV.look?'unlook':'look'];
  if(DV.look&&(DV.area!=='cabin'||DV.walk||DV.cockpit))DV.look=false;
  const k=keys.join(',')+(DV.walk?DV.wi:'');if(k===DV.wbK)return;DV.wbK=k;const e=$('dvwalk');e.classList.toggle('hide',!keys.length);
  e.innerHTML=keys.map(q=>{const d=DVWB[q],dim=(q==='prev'&&DV.wi<=0)||(q==='next'&&DV.wi>=DVWS.length-1);return '<button class="dvb'+(dim?' dim':'')+(q==='walk'&&DV.walkGlow?' glow':'')+'" data-k="'+q+'"><span>'+d[0]+'</span>'+d[1]+'</button>';}).join('');}
/* the map: the nine states, the Great Lakes, our route and our airplane */
const DVMP={lon0:-109.8,lon1:-68.5,lat0:36.3,lat1:46.2};
function dvMapXY(lon,lat,w,h){const k=Math.cos(41.5*Math.PI/180),sx=w/((DVMP.lon1-DVMP.lon0)*k),sy=h/(DVMP.lat1-DVMP.lat0),s=Math.min(sx,sy),ox=(w-(DVMP.lon1-DVMP.lon0)*k*s)/2,oy=(h-(DVMP.lat1-DVMP.lat0)*s)/2;
  return [ox+(lon-DVMP.lon0)*k*s,oy+(DVMP.lat1-lat)*s];}
function dvMapInv(x,y,w,h){const k=Math.cos(41.5*Math.PI/180),sx=w/((DVMP.lon1-DVMP.lon0)*k),sy=h/(DVMP.lat1-DVMP.lat0),s=Math.min(sx,sy),ox=(w-(DVMP.lon1-DVMP.lon0)*k*s)/2,oy=(h-(DVMP.lat1-DVMP.lat0)*s)/2;
  return [DVMP.lon0+(x-ox)/(k*s),DVMP.lat1-(y-oy)/s];}
function dvMapDraw(c,w,h){const P=(lon,lat)=>dvMapXY(lon,lat,w,h),poly=(pts,fill,stroke,lw)=>{c.beginPath();pts.forEach((p,i)=>{const q=P(p[0],p[1]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);});c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw||1;c.stroke();}};
  c.fillStyle='#e9e4d4';c.fillRect(0,0,w,h);poly(DVCOAST,'#7fb6e6');DVLAKE.forEach(L=>poly(L,'#7fb6e6'));
  const pulse=.5+.5*Math.sin(DV.t*4);
  DVST.forEach((s,i)=>{const cur=i===DV.st;poly(DVPOLY[s[0]],cur?'rgba(255,210,63,'+(.75+.25*pulse)+')':(i<DV.st?s[3]:'#f6f2e6'),cur?'#c08a00':'#9a9282',cur?3*w/480:1.2*w/480);});
  DVST.forEach((s,i)=>{const P0=DVPOLY[s[0]];let x=0,y=0;P0.forEach(p=>{x+=p[0];y+=p[1];});const q=P(x/P0.length,y/P0.length);c.font=(16*w/480)+'px serif';c.textAlign='center';c.textBaseline='middle';
    if(i<=DV.st)c.fillText(s[2],q[0],q[1]+(s[0]==='ma'?-12*w/480:0));});
  c.strokeStyle='rgba(30,60,140,.35)';c.setLineDash([6*w/480,5*w/480]);c.lineWidth=2.5*w/480;c.beginPath();DVWP.forEach((p,i)=>{const q=P(p[0],p[1]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);});c.stroke();c.setLineDash([]);
  c.strokeStyle='#e0453a';c.lineWidth=3.5*w/480;c.beginPath();const n=40;for(let i=0;i<=n;i++){dvRouteAt(DV.s*i/n,dvRo);const q=P(dvRo.lon,dvRo.lat);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);}c.stroke();
  const a=P(-71.06,42.36),b=P(-104.9,39.74);c.fillStyle='#1d2440';c.font='800 '+(14*w/480)+'px Arial';c.textAlign='center';c.beginPath();c.arc(a[0],a[1],4*w/480,0,7);c.arc(b[0],b[1],4*w/480,0,7);c.fill();
  c.fillText('Boston',a[0]-6*w/480,a[1]+16*w/480);c.fillText('Denver',b[0],b[1]+16*w/480);
  dvRouteAt(DV.s,dvRo);const q=P(DV.lon,DV.lat);c.save();c.translate(q[0],q[1]);c.rotate(dvRo.hd);c.font=(26*w/480)+'px serif';c.fillText('✈️',0,0);c.restore();
  if(DV.st>=0){const s=DVST[DV.st];c.fillStyle='rgba(13,27,68,.85)';c.fillRect(0,h-40*w/480,w,40*w/480);c.fillStyle='#fff';c.font='800 '+(22*w/480)+'px Arial';c.textAlign='left';c.fillText(s[2]+'  '+(DV.st+1)+'. '+s[1],12*w/480,h-19*w/480);}}
function dvMapUpd(){DV.mapT-=DV.dt;if(DV.mapT>0)return;DV.mapT=.5;const away=DV.walk||!!DVK.gen||DV.cockpit,show=DV.mapOn&&DV.on&&!DV.look&&!away;
  {const bd=$('dvbadge'),on=DV.mapOn&&DV.on&&away&&DV.st>=0;bd.classList.toggle('hide',!on);if(on){const t=DVST[DV.st][2]+' '+(DV.st+1)+'. '+DVST[DV.st][1];if(bd.textContent!==t)bd.textContent=t;}}
  /* walking with nothing to do: say what she can do now */
  if(DV.walk&&!DVK.gen&&!DV.W.F.K.rt&&DV.t-(DV.capT||0)>4&&!dvTalking()&&DV.capW!=='Walk to the front or the back!')dvCap('🚶','Walk to the front or the back!');$('dvmapw').classList.toggle('hide',!show);if(show){const c=$('dvmap');dvMapDraw(c.getContext('2d'),480,300);}
  if(DV.ov==='cab'&&DV.W){dvMapDraw(DV.W.scrC.getContext('2d'),512,320);DV.W.scrT.needsUpdate=true;}}
/* the cockpit screens */
function dvPanelDraw(){const c=DV.W.pnC.getContext('2d'),w=1024,h=320,hl=DV.hlt;c.fillStyle='#16181c';c.fillRect(0,0,w,h);
  const scr=(x,k)=>{c.fillStyle='#05080c';c.fillRect(x,30,180,180);c.strokeStyle=hl===k?'#ffd23f':'#333';c.lineWidth=hl===k?8:3;c.strokeRect(x,30,180,180);};
  /* left: attitude + speed + height */
  scr(20,'pfd');c.save();c.beginPath();c.rect(22,32,176,176);c.clip();c.fillStyle='#2a7fd6';c.fillRect(22,32,176,90);c.fillStyle='#7a4a22';c.fillRect(22,122,176,90);c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.moveTo(22,122);c.lineTo(198,122);c.stroke();c.restore();
  c.fillStyle='#ffd23f';c.fillRect(85,119,50,6);const alt=Math.round(DV.alt*3.28/100)*100,kt=Math.round(DV.reg==='den'?Math.max(140,DV.spd*1.94):450);
  c.fillStyle='rgba(0,0,0,.7)';c.fillRect(22,95,46,54);c.fillRect(150,95,48,54);c.fillStyle=hl==='spd'?'#ffd23f':'#7dff9a';c.font='800 22px Arial';c.textAlign='center';c.fillText(kt,45,129);
  c.fillStyle=hl==='alt'?'#ffd23f':'#7dff9a';c.font='800 15px Arial';c.fillText(alt,174,128);
  if(hl==='spd'){c.strokeStyle='#ffd23f';c.lineWidth=5;c.strokeRect(20,92,52,60);}if(hl==='alt'){c.strokeStyle='#ffd23f';c.lineWidth=5;c.strokeRect(147,92,54,60);}
  /* middle: map / compass with the wind arrow */
  scr(220,'nd');c.strokeStyle='#39c46a';c.lineWidth=2;c.beginPath();c.arc(310,130,70,0,7);c.stroke();c.fillStyle='#fff';c.font='800 20px Arial';c.fillText('W',310,58);c.font='700 14px Arial';c.fillText('N',384,135);c.fillText('S',236,135);
  c.fillStyle='#fff';c.beginPath();c.moveTo(310,118);c.lineTo(320,142);c.lineTo(310,136);c.lineTo(300,142);c.closePath();c.fill();c.fillStyle=hl==='hdg'?'#ffd23f':'#7dff9a';c.font='800 18px Arial';c.fillText('HDG 270',310,200);
  if(hl==='hdg'){c.strokeStyle='#ffd23f';c.lineWidth=5;c.beginPath();c.arc(310,130,76,0,7);c.stroke();}
  c.save();c.translate(250,62);c.strokeStyle=hl==='wind'?'#ffd23f':'#5ad0ff';c.fillStyle=c.strokeStyle;c.lineWidth=4;c.beginPath();c.moveTo(0,-14);c.lineTo(0,14);c.stroke();c.beginPath();c.moveTo(-8,6);c.lineTo(0,16);c.lineTo(8,6);c.fill();c.restore();
  c.fillStyle=hl==='wind'?'#ffd23f':'#5ad0ff';c.font='700 13px Arial';c.fillText('WIND',250,92);if(hl==='wind'){c.strokeStyle='#ffd23f';c.lineWidth=4;c.strokeRect(228,40,44,60);}
  /* right: engines and the autopilot */
  scr(420,'eng');for(let i=0;i<2;i++){c.strokeStyle='#ddd';c.lineWidth=3;c.beginPath();c.arc(475+i*70,90,28,Math.PI*.8,Math.PI*2.1);c.stroke();c.strokeStyle='#7dff9a';c.beginPath();c.moveTo(475+i*70,90);c.lineTo(475+i*70+24,74);c.stroke();}
  c.fillStyle='#7dff9a';c.font='700 15px Arial';c.fillText('ENGINES',510,150);
  c.fillStyle='#22252b';c.fillRect(630,40,360,70);c.fillStyle=hl==='auto'?'#ffd23f':'#35c46a';c.font='800 22px Arial';c.fillText('AP 1  ON',720,85);c.fillStyle='#bbb';c.font='700 15px Arial';c.fillText('FL 350',860,70);c.fillText('SPD .78',860,95);
  c.fillStyle='#22252b';c.fillRect(630,130,360,90);c.fillStyle='#ddd';c.font='700 16px Arial';c.fillText('RADIO 128.25',720,175);if(hl==='radio'){c.strokeStyle='#ffd23f';c.lineWidth=5;c.strokeRect(630,130,360,90);}
  if(hl==='auto'){c.strokeStyle='#ffd23f';c.lineWidth=5;c.strokeRect(630,40,360,70);}
  const r=dvRng(8);for(let y=240;y<h-10;y+=24)for(let x=20;x<w-20;x+=34){c.fillStyle=r()<.15?'#35c46a':r()<.3?'#ffd23f':'#3a3e46';c.fillRect(x,y,22,12);}
  DV.W.pnT.needsUpdate=true;}

/* ---------- the hidden way in: a golden ticket on the runway (Fly mode, Airliner, Providence) ---------- */
(function(){const st=document.createElement('style');st.textContent='#dvdiv{position:fixed;left:50%;top:58%;transform:translate(-50%,-50%);z-index:30;border:0;border-radius:22px;padding:14px 22px;font:inherit;font-weight:800;font-size:22px;color:#4a3000;background:linear-gradient(135deg,#fff3a8,#ffd23f 45%,#f0a800);box-shadow:0 6px 0 #b07800,0 0 30px 8px #ffe36a;animation:dvTk 1.1s ease-in-out infinite;display:flex;align-items:center;gap:10px;touch-action:manipulation}'+
  '#dvdiv.hide{display:none}#dvdiv span{font-size:40px}@keyframes dvTk{50%{transform:translate(-50%,-50%) scale(1.08) rotate(-2deg);box-shadow:0 6px 0 #b07800,0 0 44px 16px #fff3a0}}';document.head.appendChild(st);const b=document.createElement('button');b.id='dvdiv';b.className='hide';b.innerHTML='<span>🏔️</span>Change course to Denver?';document.body.appendChild(b);let said=0,shown=false;
  b.addEventListener('click',()=>{try{audioInit();}catch(e){}b.classList.add('hide');shown=false;DV.entry='runway';try{snd.chime();}catch(e){}setMode('denver');});
  setInterval(()=>{let ok=false;try{ok=typeof mode!=='undefined'&&mode==='fly'&&typeof FL!=='undefined'&&FL.phase==='fly'&&FL.type==='liner'&&FL.dest==='providence'&&FL.onG&&!FL.flew&&!FL.done&&FL.v<28&&!window.__quizOpen;}catch(e){}
    if(ok!==shown){shown=ok;b.classList.toggle('hide',!ok);}
    if(ok&&!said){let t=false;try{t=talking();}catch(e){}if(!t){said=1;const q=DVSAY.divert;try{say(q[2]);}catch(e){}}}
    try{if(typeof mode!=='undefined'&&(mode!=='fly'||FL.phase==='pick'))said=0;}catch(e){}},400);})();

/* =====================================================================
   THE DIRECTOR: each part is a little script (a generator) that waits for time, taps or a condition.
   Two runners: the main story, and the walk-around stops (while a stop plays, the story waits).
   ===================================================================== */
const dvW=s=>({k:'t',s}),dvWT=(keys,s)=>({k:'tap',keys,s}),dvWF=(f,s)=>({k:'fn',f,s}),dvWQ=(min,pause)=>({k:'q',min:min||0,pause:pause||0});
function dvTalking(){try{return talking();}catch(e){return false;}}
function dvWaitInit(w){if(!w)return {k:'t',until:DV.t};if(w.k==='t')w.until=DV.t+w.s;if(w.k==='tap'){w.until=DV.t+(w.s||1e9);DV.tapK=null;}if(w.k==='fn'){w.until=DV.t+(w.s||1e9);DV.tw0=DV.t;}if(w.k==='q'){const n=performance.now();w.minT=n+w.min*1000;w.maxT=n+(w.min+12)*1000;w.qT=0;}return w;}
function dvWaitDone(w,X){if(w.k==='t')return DV.t>=w.until;
  if(w.k==='tap'){if(DV.tapK&&w.keys.indexOf(DV.tapK)>=0){X.wv=DV.tapK;DV.tapK=null;return true;}DV.tapK=null;if(DV.t>=w.until){X.wv=null;return true;}return false;}
  if(w.k==='fn'){if(w.f()||DV.t>=w.until){X.wv=true;return true;}return false;}
  if(w.k==='q'){const n=performance.now();if(n>=w.maxT)return true;if(n<w.minT||dvTalking()){w.qT=0;return false;}if(!w.qT)w.qT=n;return n-w.qT>=w.pause*1000;}return true;}
function dvRunX(X,onDone){let g=0;while(X.gen&&g++<12){if(X.w&&!dvWaitDone(X.w,X))return;const v=X.wv;X.wv=undefined;let r;try{r=X.gen.next(v);}catch(e){console.error(e);r={done:true};}if(r.done){X.gen=null;X.w=null;if(onDone)onDone();return;}X.w=dvWaitInit(r.value);}}
function dvTapKey(k){if(!DV.on)return;DV.tapK=k;}
/* every line: wait until the voice is free, say it, wait until it has finished, then a little pause */
function* dvTalk(k,extra){yield dvWQ(0,0);if(k==='walkhint'&&(DV.walk||DVK.gen))return;const d=dvSay(k);yield dvWQ(d*.85,.8);if(extra)yield dvW(extra);}
/* say a line, show buttons, wait for a tap (or carry on by itself after a while: never a fail) */
function* dvAsk(k,keys,glow,s){yield dvWQ(0,0);const d=dvSay(k);dvBtns(keys,glow||keys[0]);const r=yield dvWT(keys,d+Math.max(s||0,20));dvBtns([]);return r||keys[0];}
function* dvLater(){dvDip();DV.camSnap=true;yield* dvTalk('later',.2);}
const DVM={gen:null,w:null,wv:undefined},DVK={gen:null,w:null,wv:undefined};
const DVPH=[dvPhCheck,dvPhSec,dvPhGate,dvPhBoard,dvPhSafety,dvPhPush,dvPhTakeoff,dvPhClimb,dvPhCr1,dvPhCr2,dvPhCr3,dvPhCr4,dvPhCr5,dvPhDesc,dvPhApp,dvPhLand,dvPhArrive,dvPhBag,dvPhOut];
const DVPI=n=>DVPH.indexOf(n);
function dvPhase(i){if(i>=DVPH.length){DVM.gen=null;return;}DV.pi=i;DVM.w=null;DVM.wv=undefined;DV.tapK=null;dvBtns([]);DV.canWalk=false;DV.walkGlow=false;DVM.gen=DVPH[i]();}
function dvSkip(){if(!DV.on)return;if(DV.fin||DV.pi>=DVPH.length-1){if(DV.fin){setMode('menu');return;}dvFinish();return;}try{speechSynthesis.cancel();}catch(e){}dvDip();DV.snapNext=true;DV.camSnap=true;dvCapOff();
  if(DV.walk||DVK.gen){dvEndWalk(true);}dvPhase(DV.pi+1);}
/* ---------- places ---------- */
function dvArea(a){DV.area=a;const W=DV.W;W.lg.visible=a==='logan';W.dn.visible=a==='den';W.curb.visible=a==='curb';W.ck.visible=true;
  DV.ov=a==='cabin'?'cab':(a==='logan'||a==='den'||a==='curb')?'term':null;
  W.term.background=a==='den'?new THREE.Color(0xf2efe8):null;W.suit.visible=false;
  if(a==='den'){W.termL.position.set(10,40,10);}else W.termL.position.set(20,30,25);
  const F=W.F,fam=[F.K,F.A,F.B];const par=a==='cabin'?W.ccast:W.tcast;fam.forEach(f=>{dvTo(f,par);f.g.visible=a!=='ext';f.gy=0;f.gyFn=null;});
  [F.AG,F.OF,F.T1,F.T2].forEach(f=>f.g.visible=a==='logan');if(a!=='cabin')[F.FA].forEach(f=>{if(f.g.parent===W.tcast&&a!=='logan')dvTo(f,W.ccast);});
  DV.hands=null;}
function dvOut(o){DV.out=o;DV.W.wg.visible=o==='world';}
let dvDipT=-9;function dvDip(){const n=performance.now()/1000;if(n-dvDipT<1.5)return;dvDipT=n;if(typeof camDip==='function')camDip();DV.lyaw=DV.lpitch=DV.lyawT=DV.lpitchT=0;}
function dvSnap(){const s=DV.snapNext;DV.snapNext=false;return s;}
function dvShot(f,lens,snap){DV.shotF=f;if(lens)DV.lens=lens;if(snap){DV.camSnap=true;DV.lyawT=DV.lpitchT=0;}}
const dvFix=(px,py,pz,lx,ly,lz)=>(P,L)=>{P.set(px,py,pz);L.set(lx,ly,lz);};
/* her window: the eye close to the glass, looking out and a little down (dy) */
const dvWin=dy=>(P,L)=>{const z=DVROW(DVMY);P.set(-1.56,.47,z-.1);L.set(-2.8,.36+dy*.9,z+.32);};
/* the family's seats in the cabin, and in the gate area */
function dvSeatFamily(){const F=DV.W.F,z=DVROW(DVMY)-.1;dvArea('cabin');dvPlace(F.K,DVSX[5],z,0,'sitwin',.48);dvPlace(F.B,DVSX[4],z,0,'sitkid',.5);dvPlace(F.A,DVSX[3],z,0,'sit',.5);DV.seated=true;DV.walk=false;}
function dvCrew(){const F=DV.W.F;dvTo(F.FA,DV.W.ccast);dvPlace(F.FA,.95,11.05,-Math.PI/2,'idle');dvPlace(F.FB,-.9,-10.0,Math.PI/2,'idle');dvPlace(F.CP,.5,14.05,0,'sitpilot',.5);dvPlace(F.FO,-.5,14.05,0,'sitpilot',.5);
  dvPlace(F.RD,DVSX[2],DVROW(4)-.1,0,'sitread',.5);dvPlace(F.BP,DVSX[3],DVROW(2)-.1,0,'sitbaby',.5);const W=DV.W;W.book.position.set(DVSX[2],DVFL+.78,DVROW(4)+.2);W.book.rotation.set(-.9,0,0);}
/* the outside, world: our airplane parked, pushed, taxiing, rolling, climbing */
function dvWPark(){const P=DV.W.park;DV.wm='park';DV.wx=P.x;DV.wz=P.z;DV.wy=0;DV.wyaw=P.yaw;DV.wpitch=0;DV.wroll=0;DV.wvel=0;DV.push=0;DV.gear=1;}
function dvWDep(){const D=APT.logan.dep;DV.wm='hold';DV.wx=D.x;DV.wz=D.z;DV.wy=0;DV.wyaw=D.yaw;DV.wpitch=0;DV.wroll=0;DV.wvel=0;DV.gear=1;}
/* the outside, sky */
function dvSkyRoute(s,alt){DV.reg='route';DV.s=s;DV.alt=alt;DV.gear=0;dvRouteAt(s,dvRo);DV.lon=dvRo.lon;DV.lat=dvRo.lat;DV.yaw=dvRo.hd;DV.cruise=true;const W=DV.W;W.mtn.visible=false;W.den.visible=false;W.dtown.visible=false;DV.cov=.42;W.cloud.position.y=2400;}
function dvSkyDen(px,pz,alt,yaw,spd){DV.reg='den';DV.cruise=false;DV.px=px;DV.pz=pz;DV.alt=alt;DV.yaw=yaw;DV.spdM=spd||0;const W=DV.W;W.mtn.visible=true;W.den.visible=true;W.dtown.visible=true;DV.cov=.14;W.cloud.position.y=4300;DV.denPath=null;}

/* ---------- 1. check-in ---------- */
function* dvPhCheck(){const W=DV.W,F=W.F;dvArea('logan');dvOut('world');dvWPark();DV.wp2T=-1;W.jdoor.position.x=4;
  dvPlace(F.AG,-37,-11.5,0,'idle');dvPlace(F.OF,-20.3,-3.4,-Math.PI/2,'idle');dvPlace(F.T1,-37,-9.3,Math.PI,'idle');dvPlace(F.T2,8,-7.5,Math.PI/2,'idle');
  dvPlace(F.K,-41,-3.2,Math.PI/2,'idle');dvPlace(F.B,-41.5,-2.5,Math.PI/2,'idle');dvPlace(F.A,-41.8,-3.9,Math.PI/2,'idle');DV.hands=[F.K,F.B];
  W.suit.visible=true;W.suit.position.set(-41.3,0,-4.5);W.suit.rotation.set(0,0,0);DV.suitM=null;
  dvShot(dvFix(-33.2,2.1,-3.4,-37.6,.9,-9.6),48,true);
  yield* dvTalk('hello',.3);
  dvWalk(F.K,[[F.K.px,F.K.pz],[-38.6,-6.6]],.8,Math.PI);dvWalk(F.B,[[F.B.px,F.B.pz],[-39.4,-6.4]],.8,Math.PI);dvWalk(F.A,[[F.A.px,F.A.pz],[-37.8,-6.0]],.8,Math.PI);DV.suitM={f:F.A,dx:.35,dz:-.25};
  yield* dvTalk('logan',.4);yield* dvTalk('line',.5);
  dvDo(F.T1,'wave');yield dvW(1.5);dvWalk(F.T1,[[F.T1.px,F.T1.pz],[-33,-7],[-20,-6],[-12,-5]],1.1,Math.PI/2);yield dvW(1.6);
  dvWalk(F.K,[[F.K.px,F.K.pz],[-37,-9.45]],.8,Math.PI);dvWalk(F.B,[[F.B.px,F.B.pz],[-37.9,-9.2]],.8,Math.PI);dvWalk(F.A,[[F.A.px,F.A.pz],[-36.0,-9.2]],.8,Math.PI);
  yield dvW(2.4);F.T1.g.visible=false;dvDo(F.AG,'wave');yield* dvTalk('agent',.2);dvDo(F.AG,'idle');
  yield* dvAsk('bag',['bag']);DV.suitM=null;dvDo(F.A,'give');const s0=W.suit.position.clone();
  yield dvWF(()=>{const k=ss(0,1,(DV.t-DV.tw0)/1.2);W.suit.position.lerpVectors(s0,dvV.set(-31.6,.5,-11.2),k);W.suit.position.y=s0.y+(.5-s0.y)*k+Math.sin(k*Math.PI)*.4;return k>=1;},3);dvBeep();dvDo(F.A,'idle');
  yield* dvTalk('bag2',0);
  yield* dvAsk('pass',['pass']);dvDo(F.AG,'give');yield dvW(.6);dvDo(F.K,'yay');
  const r=yield* dvAsk('thanks1',['ty'],null,10);dvDo(F.AG,'wave');yield dvW(1.2);dvDo(F.K,'idle');dvDo(F.AG,'idle');}
/* ---------- 2. security ---------- */
function* dvPhSec(){const W=DV.W,F=W.F;if(dvSnap()||DV.area!=='logan'){dvArea('logan');dvOut('world');dvWPark();dvPlace(F.OF,-20.3,-3.4,-Math.PI/2,'idle');dvPlace(F.AG,-37,-11.5,0,'idle');}
  F.T1.g.visible=false;W.suit.visible=false;W.bin.position.set(-24.6,.8,-8);W.shoes.visible=false;W.archL.material.color.set(0x666666);
  dvPlace(F.K,-26.2,-5.2,Math.PI/2,'idle');dvPlace(F.B,-27,-4.6,Math.PI/2,'idle');dvPlace(F.A,-27.1,-5.9,Math.PI/2,'idle');DV.hands=null;
  dvDip();dvShot((P,L)=>{P.set(F.K.px-4.2,2.0,-.4);L.set(F.K.px+.6,.8,-6.0);},48,true);
  yield* dvTalk('sec',.2);dvDo(F.K,'lookdn');if(typeof xsHint==='function')xsHint(true);   /* secret: a 🔍 sparkles; tap it for X-ray I Spy */
  yield* dvAsk('shoes',['shoes']);dvClick();W.shoes.visible=true;dvDo(F.K,'idle');
  const b0=W.bin.position.x;yield* dvTalk('xray',0);yield dvWF(()=>{W.bin.position.x=dvL(b0,-19.6,ss(0,1,(DV.t-DV.tw0)/4));return DV.t-DV.tw0>4;},5);
  dvDo(F.OF,'wave');const r=yield* dvAsk('arch',['arch']);dvDo(F.OF,'idle');
  dvWalk(F.K,[[F.K.px,F.K.pz],[-23.4,-4.2],[-20.9,-4.2],[-20.2,-5.4]],.7,-Math.PI/2);yield dvWF(()=>F.K.px>-21.9,6);
  W.archL.material.color.set(0x35ff6a);dvDing();dvDo(F.K,'yay');yield* dvTalk('green',.2);W.archL.material.color.set(0x666666);
  dvWalk(F.B,[[F.B.px,F.B.pz],[-23.4,-4.2],[-20.9,-4.0],[-20.0,-4.8]],.8,Math.PI/2);yield dvW(1.6);dvWalk(F.A,[[F.A.px,F.A.pz],[-23.4,-4.2],[-20.9,-4.2],[-19.6,-6.0]],.8,Math.PI/2);
  W.shoes.visible=false;dvDo(F.K,'idle');yield* dvTalk('shoes2',.3);if(typeof xsHint==='function')xsHint(false);}
/* ---------- 3. the gate ---------- */
function* dvPhGate(){const W=DV.W,F=W.F;dvArea('logan');dvOut('world');dvWPark();dvDip();DV.camSnap=true;
  const cx=i=>-6+i*.62+(i>4?.8:0);dvPlace(F.K,cx(6),-4.2-.06,0,'sitkid',.5);dvPlace(F.B,cx(7),-4.26,0,'sit',.5);dvPlace(F.A,cx(5),-4.26,0,'sit',.5);
  dvPlace(F.T2,cx(1),-6.4-.06,0,'sitread',.5);dvPlace(F.AG,14,-6.8,0,'idle');F.OF.g.visible=false;F.T1.g.visible=false;
  dvShot(dvFix(-1.8,1.55,-7.4,-.6,1.4,6),46,true);
  yield* dvTalk('gate',.4);DV.shotF=dvFix(-1.6,1.5,-6.6,-1.0,1.6,6);yield* dvTalk('planes',.3);
  dvShot((P,L)=>{P.set(-.4,1.5,-6.0);L.set(.2,1.0,8);},40);dvDo(F.K,'sitwave');yield* dvTalk('ours',.4);dvDo(F.K,'sitkid');
  DV.wp2T=0;dvShot((P,L)=>{P.set(-1.2,1.5,-5.4);W.wp2.getWorldPosition(dvV);dvV.applyMatrix4(W.LGI);L.lerp(dvV,.05);if(L.lengthSq()<1)L.copy(dvV);},44);
  yield dvW(2);yield* dvTalk('small',3);yield* dvTalk('smallq',.5);
  dvShot(dvFix(6,2.1,-11.5,8,1.2,-4),46);dvChime();yield* dvTalk('board',.4);}
/* ---------- 4. boarding ---------- */
function* dvPhBoard(){const W=DV.W,F=W.F;dvArea('logan');dvOut('world');dvWPark();if(dvSnap()){dvDip();}
  dvPlace(F.AG,14,-6.8,0,'idle');dvPlace(F.K,10.6,-4.6,Math.PI/2,'idle');dvPlace(F.B,10.1,-4.0,Math.PI/2,'idle');dvPlace(F.A,10.0,-5.3,Math.PI/2,'idle');DV.hands=[F.K,F.B];F.T2.g.visible=false;
  dvShot(dvFix(10.2,2.0,-1.0,13.6,1.0,-6.4),46,true);
  dvWalk(F.K,[[F.K.px,F.K.pz],[13.4,-5.5]],.8,Math.PI);dvWalk(F.B,[[F.B.px,F.B.pz],[12.7,-5.1]],.8,Math.PI);dvWalk(F.A,[[F.A.px,F.A.pz],[14.4,-5.0]],.8,Math.PI);yield dvW(2);
  yield* dvAsk('scan',['scan']);dvBeep();dvDo(F.AG,'wave');yield* dvTalk('beep',.2);dvDo(F.AG,'idle');
  dvWalk(F.K,[[F.K.px,F.K.pz],[6,-2.6],[4,-.9]],.9,Math.PI*0);dvWalk(F.B,[[F.B.px,F.B.pz],[6.4,-2.4],[4.5,-1.2]],.9,0);dvWalk(F.A,[[F.A.px,F.A.pz],[6.6,-3.4],[4.4,-2.2]],.9,0);
  yield dvW(3.2);
  /* the jet bridge (inside) */
  dvDip();DV.camSnap=true;const g=W.jb,L=W.jbLen,sl=W.jbSl,pt=(t,x)=>{dvV.set(x,0,t);dvV.applyAxisAngle(dvV2.set(1,0,0),-sl);dvV.applyAxisAngle(dvV2.set(0,1,0),g.rotation.y);return [g.position.x+dvV.x,g.position.z+dvV.z,dvV.y];};
  const gy=(x,z)=>{const dx=x-g.position.x,dz=z-g.position.z,t=dx*Math.sin(g.rotation.y)+dz*Math.cos(g.rotation.y);return Math.tan(sl)*clamp(t,0,L);};
  [F.K,F.B,F.A].forEach(f=>f.gyFn=gy);const a=pt(3.6,0),b=pt(L-1.4,0),bm=pt(3.1,.45),em=pt(L-2.2,.45),bd=pt(2.4,-.3),ed=pt(L-2.8,-.3),yw=g.rotation.y;
  dvPlace(F.K,a[0],a[1],yw,'idle');dvPlace(F.B,bm[0],bm[1],yw,'idle');dvPlace(F.A,bd[0],bd[1],yw,'idle');[F.K,F.B,F.A].forEach(f=>f.gyFn=gy);DV.hands=[F.K,F.B];
  dvTo(F.FA,W.tcast);const fa=pt(L-.5,0);dvPlace(F.FA,fa[0],fa[1],yw+Math.PI,'idle');F.FA.gyFn=gy;
  dvShot((P,Lk)=>{const A=F.A,t=Math.max(.35,(A.px-g.position.x)*Math.sin(yw)+(A.pz-g.position.z)*Math.cos(yw)-1.7),p=pt(t,0);P.set(p[0],p[2]+1.95,p[1]);const q=pt(L,0);Lk.set(q[0],q[2]+1.0,q[1]);},50,true);
  const d=dvWalk(F.K,[[a[0],a[1]],[b[0],b[1]]],.85,yw);dvWalk(F.B,[[bm[0],bm[1]],[em[0],em[1]]],0,yw,d);dvWalk(F.A,[[bd[0],bd[1]],[ed[0],ed[1]]],0,yw,d);
  yield* dvTalk('bridge',0);DV.shotF=(P,Lk)=>{const A=F.A,t=Math.max(.35,(A.px-g.position.x)*Math.sin(yw)+(A.pz-g.position.z)*Math.cos(yw)-1.7),p=pt(t,0);P.set(p[0],p[2]+1.95,p[1]);const q=pt(L,0);Lk.set(q[0],q[2]+1.0,q[1]);};
  yield dvW(Math.max(.5,d-4));dvDo(F.FA,'wave');yield* dvTalk('welcome',.2);
  /* inside the airplane, at the front door: count the rows */
  dvCrew();dvArea('cabin');dvOut('world');dvWPark();dvDip();DV.camSnap=true;F.FA.gyFn=null;dvPlace(F.FA,1.0,11.0,-Math.PI/2,'wave');
  W.cbag.visible=true;W.binDoor.rotation.x=0;W.sbelt.visible=false;W.tray.visible=false;W.cup.visible=false;
  dvPlace(F.K,0,10.6,Math.PI,'idle');dvPlace(F.B,.2,11.2,Math.PI,'idle');dvPlace(F.A,-.25,11.5,Math.PI,'idle');DV.hands=[F.K,F.B];DV.cbagF=F.A;
  dvShot((P,Lk)=>{P.set(-.15,1.2,F.K.pz-2.0);Lk.set(0,-.1,F.K.pz+.8);},58,true);
  yield* dvTalk('count',.2);
  for(let r=1;r<=DVMY;r++){const k='n'+r;dvBtns([k],k);const t=yield dvWT([k],8);dvBtns([]);const z=DVROW(r)-.05;const dd=dvWalk(F.K,[[F.K.px,F.K.pz],[0,z]],.8,Math.PI);dvWalk(F.B,[[F.B.px,F.B.pz],[.15,z+.7]],0,Math.PI,dd);dvWalk(F.A,[[F.A.px,F.A.pz],[-.15,z+1.4]],0,Math.PI,dd);
    yield* dvTalk('r'+r,0);}
  dvDo(F.K,'yay');yield dvW(1);dvDip();dvSeatFamily();dvPlace(F.A,0,DVROW(DVMY)+.15,Math.PI/2,'idle');dvDo(F.K,'sitkid');DV.hands=null;
  dvShot(dvFix(.2,1.05,DVROW(DVMY-1)+.15,-1.0,.0,DVROW(DVMY)),56,true);yield* dvTalk('win',.3);
  dvShot(dvFix(.15,1.25,DVROW(DVMY)+2.0,-.6,.55,DVROW(DVMY)),54);yield* dvAsk('bin',['bin']);dvDo(F.A,'reachup');DV.binOpen=1;const b0=W.cbag.position.clone();
  yield dvWF(()=>{const k=ss(0,1,(DV.t-DV.tw0)/1.4);W.cbag.position.lerpVectors(b0,dvV.set(-1.12,1.05,DVROW(DVMY)),k);return k>=1;},3);DV.cbagF=null;
  DV.binOpen=0;dvClick();yield* dvTalk('binok',.2);dvPlace(F.A,DVSX[3],DVROW(DVMY)-.1,0,'sit',.5);
  yield* dvAsk('belt',['belt']);dvClick();W.sbelt.visible=true;yield* dvTalk('click',.2);yield* dvTalk('voice',.3);}
/* ---------- 5. the safety show ---------- */
function* dvPhSafety(){const W=DV.W,F=W.F;if(dvSnap()||DV.area!=='cabin'){dvCrew();dvSeatFamily();dvOut('world');dvWPark();W.sbelt.visible=true;W.cbag.visible=false;W.binDoor.rotation.x=0;}
  dvPlace(F.FA,0,DVROW(4)+.2,Math.PI,'idle');dvShot(dvFix(.1,1.12,DVROW(DVMY)-.7,0,.5,DVROW(4)+.2),52,true);
  yield* dvTalk('demo',.2);dvDo(F.FA,'belt');yield* dvTalk('demo1',.3);dvDo(F.FA,'mask');DV.maskOn=1;yield* dvTalk('demo2',.3);DV.maskOn=0;dvDo(F.FA,'vest');DV.vestOn=1;yield* dvTalk('demo3',.3);DV.vestOn=0;
  dvDo(F.FA,'exits');yield* dvTalk('demo4',.6);dvDo(F.FA,'idle');dvWalk(F.FA,[[F.FA.px,F.FA.pz],[0,10.6]],.9,Math.PI);}
/* ---------- 6. pushback and taxi (outside) ---------- */
function* dvPhPush(){const W=DV.W,F=W.F;dvCrew();dvSeatFamily();W.sbelt.visible=true;W.cbag.visible=false;dvArea('ext');dvOut('world');dvWPark();dvDip();
  const P=W.park;dvShot((Pp,L)=>{Pp.set(P.x+Math.cos(DVLG.a+.9)*80,22,P.z+Math.sin(DVLG.a+.9)*80);L.set(DV.wx,4,DV.wz);},38,true);
  DV.wm='push';DV.push=0;yield* dvTalk('push',.5);DV.hum=.6;yield* dvTalk('depart',2);yield dvWF(()=>DV.push>=1,14);
  DV.wm='taxi';DV.wvel=0;dvShot((Pp,L)=>{Pp.set(DV.wx-Math.sin(DV.wyaw)*38+Math.cos(DV.wyaw)*26,7,DV.wz-Math.cos(DV.wyaw)*38-Math.sin(DV.wyaw)*26);L.set(DV.wx+Math.sin(DV.wyaw)*8,4,DV.wz+Math.cos(DV.wyaw)*8);},44);
  yield* dvTalk('taxi',3);yield* dvLater();}
/* ---------- 7. take-off over Boston Harbor ---------- */
function* dvPhTakeoff(){const W=DV.W,F=W.F;dvCrew();dvSeatFamily();W.sbelt.visible=true;W.cbag.visible=false;W.tray.visible=false;W.cup.visible=false;dvOut('world');dvWDep();DV.hum=.6;DV.roar=0;
  if(DV.entry==='runway'&&DV.pi===DVPI(dvPhTakeoff)&&!DV.saidDiv){DV.saidDiv=1;dvArea('cabin');dvShot(dvFix(.2,1.05,DVROW(DVMY-1)+.15,-1.0,.0,DVROW(DVMY)),56,true);yield* dvTalk('divok',.3);}
  dvArea('cabin');dvDip();dvShot(dvWin(-.32),55,true);dvDo(F.K,'sitwin');
  yield* dvTalk('runway',.3);DV.wm='roll';DV.wvel=0;yield* dvTalk('fast');yield dvWF(()=>DV.wvel>45,14);
  dvShot((P,L)=>{P.set(DV.wx+Math.cos(DV.wyaw)*90-Math.sin(DV.wyaw)*40,10,DV.wz-Math.sin(DV.wyaw)*90-Math.cos(DV.wyaw)*40);L.set(DV.wx,DV.wy+6,DV.wz);},42,true);dvDip();dvArea('ext');
  yield dvWF(()=>DV.wy>6,12);yield* dvTalk('up');DV.gear=0;dvThunk();yield* dvTalk('wheels',.5);
  dvArea('cabin');dvDip();dvShot(dvWin(-.55),55,true);
  yield* dvTalk('harbor',1);yield* dvTalk('city',1);yield* dvTalk('ma',.2);DV.st=0;DV.mapOn=true;
  dvShot(dvFix(.2,1.05,DVROW(DVMY-1)+.15,-1.0,.0,DVROW(DVMY)),56);const r=yield* dvAsk('ears',['yawn']);dvDo(F.K,'sityawn');yield* dvTalk('pop',.6);dvDo(F.K,'sitwin');
  yield* dvTalk('west',.3);}
/* ---------- 8. into the clouds and above ---------- */
function* dvPhClimb(){const W=DV.W,F=W.F;dvCrew();dvSeatFamily();W.sbelt.visible=true;W.cbag.visible=false;dvArea('cabin');dvOut('sky');dvSkyRoute(70,1500);DV.climb=70;DV.st=Math.max(DV.st,0);DV.mapOn=true;DV.hum=.55;DV.roar=.3;
  dvDip();dvShot(dvWin(-.15),55,true);
  yield dvW(1.5);yield* dvTalk('clouds',0);yield dvWF(()=>DV.alt>3100,40);DV.climb=40;yield* dvTalk('above',.6);
  dvShot((P,L)=>{P.set(-30,DV.alt+9,-55).applyAxisAngle(dvV.set(0,1,0),DV.yaw);L.set(0,DV.alt+2,0);},40,true);dvDip();dvArea('ext');yield dvW(4);
  yield* dvLater();DV.alt=10668;DV.climb=0;DV.roar=0;dvArea('cabin');dvShot(dvFix(.2,1.05,DVROW(DVMY-1)+.15,-1.0,.0,DVROW(DVMY)),56,true);dvDing();W.sbelt.visible=true;yield* dvTalk('ding',.3);
  dvShot(dvFix(-1.49,.24,DVROW(DVMY)+.14,-1.49,.1,DVROW(DVMY)+.5),46);yield* dvTalk('map',.3);yield* dvTalk('mapeast',.3);}
/* ---------- 9-13. cruising across the country ---------- */
function dvCruiseSetup(s0){const W=DV.W;if(DV.reg!=='route'||DV.s<s0-1||DV.snapCruise){dvCrew();if(!DV.walk)dvSeatFamily();dvOut('sky');dvSkyRoute(Math.max(DV.s,s0),10668);DV.climb=0;}
  DV.alt=10668;DV.mapOn=true;DV.hum=.5;DV.roar=0;W.sbelt.visible=true;W.cbag.visible=false;if(!DV.walk&&DV.area!=='cabin')dvArea('cabin');}
const DVEXTRA={oh:[['erie',90]],in:[['fields',40]],ia:[['river',5]],ne:[['circ',60]],ny:[['nyv',30]]};
/* cruise until km sEnd: announce each new state, its extra lines, and move the camera around the cabin now and then */
function* dvCruise(sEnd){let next=DV.t+3,shot=0;DV.canWalk=true;
  while(DV.s<sEnd){const i=dvStateAt(DV.lon,DV.lat);
    if(i>DV.st&&i>=0){DV.st=i;const k=DVST[i][0];if(!DV.walk){dvShot(dvWin(-.42),55);dvDo(DV.W.F.K,'sitwin');}DV.canWalk=false;yield* dvTalk(k,.4);DV.canWalk=true;next=DV.t+16;continue;}
    const st=DV.st>=0?DVST[DV.st][0]:'',ex=DVEXTRA[st];if(ex){let done=false;for(const e of ex){if(!DV.stSaid[e[0]]&&DV.s>=DVSTS[DV.st]+e[1]){DV.stSaid[e[0]]=1;if(!DV.walk)dvShot(dvWin(-.5),55);DV.canWalk=false;yield* dvTalk(e[0],.5);DV.canWalk=true;done=true;break;}}if(done)continue;}
    if(!DV.stSaid.tiny&&DV.st>=2&&!DV.walk){DV.stSaid.tiny=1;DV.sp2T=0;dvShot(dvWin(-.12),55);DV.canWalk=false;yield dvW(2);yield* dvTalk('tiny',3);DV.canWalk=true;continue;}
    if(!DV.stSaid.walkhint&&!DV.walk&&!DV.visited.any){DV.stSaid.walkhint=1;DV.walkGlow=true;DV.wbK='?';yield* dvTalk('walkhint',.5);}
    if(DV.t>next&&!DV.walk&&!DV.look&&!dvTalking()){next=DV.t+24;shot=(shot+1)%4;const sh=[dvWin(-.42),
        (P,L)=>{P.set(-34,DV.alt+7,-50).applyAxisAngle(dvV.set(0,1,0),DV.yaw);L.set(0,DV.alt+1,4).applyAxisAngle(dvV,0);},dvFix(.2,1.05,DVROW(DVMY-1)+.15,-1.0,.0,DVROW(DVMY)),dvFix(-1.49,.24,DVROW(DVMY)+.14,-1.49,.1,DVROW(DVMY)+.5)][shot];
      if(shot===1){dvArea('ext');dvDip();dvShot(sh,40,true);}else{if(DV.area!=='cabin'){dvArea('cabin');dvDip();DV.camSnap=true;}dvShot(sh,shot===3?46:55);}}
    yield dvW(.25);}
  DV.canWalk=false;if(DV.area==='ext'){dvArea('cabin');dvDip();DV.camSnap=true;dvShot(dvWin(-.42),55);}}
function dvSkipTo(s){if(DV.s<s){DV.s=s;dvRouteAt(s,dvRo);DV.lon=dvRo.lon;DV.lat=dvRo.lat;}}
/* the story waits for her to be back in her seat (prompting gently, and walking her back after a while) */
function* dvNeedSeat(k){if(!DV.walk&&!DVK.gen)return;yield* dvTalk(k||'seatback');DV.walkGlow=true;const t0=DV.t;yield dvWF(()=>!DV.walk&&!DVK.gen,35);if(DV.walk||DVK.gen)dvEndWalk(true);yield dvW(.5);}
function* dvPhCr1(){if(dvSnap())dvSkipTo(DVSTS[1]-15);dvCruiseSetup(DVSTS[1]-15);yield* dvCruise(DVSTS[3]);}
function* dvPhCr2(){if(dvSnap())dvSkipTo(DVSTS[3]);dvCruiseSetup(DVSTS[3]);yield* dvCruise(DVSTS[3]+110);
  /* the snack cart */
  yield* dvNeedSeat('cartsoon');const W=DV.W,F=W.F;dvSeatFamily();dvArea('cabin');DV.canWalk=false;
  W.cart.position.set(-.05,0,DVROW(DVMY)+.85);dvPlace(F.FB,.08,DVROW(DVMY)+.2,-Math.PI/2,'cart');
  dvShot(dvFix(.2,1.15,DVROW(DVMY)+1.8,-.8,.0,DVROW(DVMY)+.05),54,true);dvDip();yield* dvTalk('cart',.3);dvDo(F.FB,'idle');
  const d=yield* dvAsk('drinkq',['juice','water','milk'],'juice',18);DV.drink=d;W.cupIn.material.color.set(C(d==='juice'?'#ffb22a':d==='milk'?'#ffffff':'#bfe4ff'));
  yield* dvAsk('please',['please'],null,14);yield* dvTalk('pls',.2);dvDo(F.FB,'give');W.tray.visible=true;yield* dvTalk('here',.2);
  W.cup.visible=true;W.cup.position.set(DVSX[5]+.05,DVFL+.735,DVROW(DVMY)+.33);dvDo(F.FB,'idle');
  yield* dvAsk('ty',['ty'],null,12);dvDo(F.FB,'wave');yield dvW(1);dvWalk(F.FB,[[F.FB.px,F.FB.pz],[0,-9.6],[-.9,-10.0]],.8,Math.PI/2);DV.cartBack=1;
  dvDo(F.K,'sitdrink');DV.cupHand=1;yield* dvTalk('sip',1);DV.cupHand=0;dvDo(F.K,'sitwin');W.cup.visible=false;W.tray.visible=false;
  yield* dvCruise(DVSTS[4]);}
function* dvPhCr3(){if(dvSnap())dvSkipTo(DVSTS[4]);dvCruiseSetup(DVSTS[4]);yield* dvCruise(DVSTS[4]+70);
  /* the captain invites her to the cockpit (unless she has been already) */
  if(!DV.visited.front){DV.canWalk=false;yield* dvNeedSeat();if(DV.area!=='cabin'){dvArea('cabin');dvDip();}const F=DV.W.F;dvPlace(F.FA,0,DVROW(DVMY)+.7,Math.PI,'wave');
    dvShot(dvFix(.15,1.15,DVROW(DVMY)+1.6,-.7,.0,DVROW(DVMY)+.1),54,true);const r=yield* dvAsk('invite',['cockpit'],null,16);
    dvPlace(F.FA,0,10.9,Math.PI,'idle');DV.walk=true;DV.wi=DVWS.length-1;dvStartWalkAt(DV.wi);DVK.gen=dvStopGen('front');DVK.w=null;yield dvWF(()=>!DVK.gen,240);if(DV.walk)dvEndWalk(true);}
  yield* dvCruise(DVSTS[6]);}
function* dvPhCr4(){if(dvSnap())dvSkipTo(DVSTS[6]);dvCruiseSetup(DVSTS[6]);yield* dvCruise(DVSTS[6]+60);
  /* a bumpy part */
  const W=DV.W,F=W.F;if(DV.walk||DVK.gen){yield* dvTalk('bumpy0');dvEndWalk(true);}dvSeatFamily();DV.canWalk=false;dvDing();
  dvShot(dvFix(.2,1.05,DVROW(DVMY-1)+.15,-1.0,.0,DVROW(DVMY)),56,true);yield* dvTalk('bumpy0',.2);DV.bump=1;dvDo(F.K,'sitbump');dvDo(F.B,'sitbump');dvDo(F.A,'sitbump');
  yield* dvTalk('bumpy',.3);yield* dvAsk('hand',['hand']);DV.hands=[F.K,F.B];yield* dvTalk('ok',1.5);DV.bump=0;yield dvW(1.5);dvDing();yield* dvTalk('smooth',.5);DV.hands=null;
  dvDo(F.K,'sitwin');dvDo(F.B,'sitkid');dvDo(F.A,'sit');yield* dvCruise(DVSTS[7]);}
function* dvPhCr5(){if(dvSnap())dvSkipTo(DVSTS[7]);dvCruiseSetup(DVSTS[7]);yield* dvCruise(DVSTS[8]);}
/* ---------- 14. Colorado: the Rocky Mountains and the descent ---------- */
function* dvPhDesc(){const W=DV.W,F=W.F;if(DV.walk||DVK.gen)dvEndWalk(true);dvCrew();dvSeatFamily();dvOut('sky');DV.mapOn=true;DV.st=8;W.sbelt.visible=true;W.cbag.visible=false;
  if(!DV.stSaid.co){DV.stSaid.co=1;dvSkyRoute(Math.max(DV.s,DVSTS[8]),10668);dvArea('cabin');dvDip();dvShot(dvWin(-.42),55,true);yield* dvTalk('co',.4);}
  yield* dvLater();DV.s=DVR.L-90;dvSkyDen(38000,-52000,7000,-2.35,210);DV.denPath='d1';dvArea('cabin');dvShot(dvWin(-.1),55,true);
  yield dvW(1);yield* dvTalk('rocky',.6);yield* dvTalk('rocky2',.4);dvShot((P,L)=>{P.set(40,DV.alt+12,-60).applyAxisAngle(dvV.set(0,1,0),DV.yaw);L.set(-200,DV.alt-80,200).applyAxisAngle(dvV,DV.yaw);},40,true);dvDip();dvArea('ext');yield dvW(3.5);
  dvArea('cabin');dvDip();dvShot(dvFix(.2,1.05,DVROW(DVMY-1)+.15,-1.0,.0,DVROW(DVMY)),56,true);yield* dvTalk('nine',.4);dvChime();yield* dvTalk('desc',.3);DV.cmode=1;
  yield* dvAsk('ears2',['yawn']);dvDo(F.K,'sityawn');yield* dvTalk('pop',.4);dvDo(F.K,'sitwin');}
/* ---------- 15. the approach: wheels down, the roof, the windsock ---------- */
function* dvPhApp(){const W=DV.W,F=W.F;dvCrew();dvSeatFamily();dvOut('sky');W.sbelt.visible=true;W.cbag.visible=false;DV.mapOn=false;
  yield* dvLater();dvSkyDen(-1800,-30000,1500,0,120);DV.denPath='d2';dvArea('cabin');dvShot(dvWin(-.12),55,true);
  yield* dvTalk('dtown',.6);DV.gear=1;dvThunk();yield* dvTalk('gear',.4);
  /* outside: over the airport, the roof */
  dvArea('ext');dvDip();dvShot((P,L)=>{P.set(420-DV.px,85,380-DV.pz);L.set(-20-DV.px,18,-60-DV.pz);},40,true);yield* dvTalk('roof',1.5);
  dvShot((P,L)=>{P.set(-1678-DV.px,6.5,-3494-DV.pz);L.set(-1718-DV.px,8.2,-3497-DV.pz);},34,true);dvDip();yield* dvTalk('sock',.6);}
/* ---------- 16. landing ---------- */
function* dvPhLand(){const W=DV.W,F=W.F;dvCrew();dvSeatFamily();dvOut('sky');W.sbelt.visible=true;W.cbag.visible=false;DV.mapOn=false;
  dvSkyDen(-1800,-7600,205,0,82);DV.denPath='final';DV.gear=1;dvArea('ext');dvDip();
  dvShot((P,L)=>{P.set(-1700-DV.px,14,-3500-DV.pz);L.set(0,DV.alt+3,0);},34,true);
  yield dvWF(()=>DV.alt<=0.01,60);dvThunk();yield* dvTalk('land');
  dvArea('cabin');dvDip();dvShot(dvWin(-.25),55,true);yield* dvTalk('slow',.5);
  dvChime();yield* dvTalk('wel',.5);}
/* ---------- 17. at the gate: unbuckle, the bag, walk off ---------- */
function* dvPhArrive(){const W=DV.W,F=W.F;dvCrew();dvSeatFamily();dvOut('sky');const G=W.denGate;dvSkyDen(G.x,G.z,0,G.yaw,0);DV.denPath=null;DV.gear=1;DV.mapOn=false;DV.hum=.25;W.sbelt.visible=true;W.cbag.visible=true;
  W.cbag.position.set(-1.12,1.05,DVROW(DVMY));yield* dvLater();dvArea('cabin');DV.st=8;
  dvShot(dvFix(.2,1.05,DVROW(DVMY-1)+.15,-1.0,.0,DVROW(DVMY)),56,true);dvDing();
  yield* dvAsk('unbuck',['unbuck']);dvClick();W.sbelt.visible=false;yield* dvTalk('unclick',.2);
  dvPlace(F.A,0,DVROW(DVMY)+.15,Math.PI/2,'reachup');dvShot(dvFix(.15,1.25,DVROW(DVMY)+2.0,-.6,.55,DVROW(DVMY)),54);DV.binOpen=1;yield* dvAsk('getbag',['getbag']);const b0=W.cbag.position.clone();
  yield dvWF(()=>{const k=ss(0,1,(DV.t-DV.tw0)/1.2);W.cbag.position.lerpVectors(b0,dvV.set(.2,.0,DVROW(DVMY)+.2),k);return k>=1;},3);DV.cbagF=F.A;DV.binOpen=0;dvDo(F.A,'idle');
  dvDip();dvPlace(F.K,0,DVROW(DVMY)-.1,Math.PI*0,'idle');dvPlace(F.B,0,DVROW(DVMY)-.9,0,'idle');dvPlace(F.A,0,DVROW(DVMY)-1.7,0,'idle');DV.hands=[F.K,F.B];
  dvShot((P,L)=>{P.set(.15,1.2,F.K.pz+2.0);L.set(0,-.05,F.K.pz-.4);},58,true);yield* dvTalk('off',.2);
  const d=dvWalk(F.K,[[F.K.px,F.K.pz],[0,10.0]],.8,0);dvWalk(F.B,[[F.B.px,F.B.pz],[0,9.3]],0,0,d);dvWalk(F.A,[[F.A.px,F.A.pz],[0,8.5]],0,0,d);
  dvPlace(F.FA,1.1,11.1,-Math.PI/2+.3,'wave');F.CP.g.visible=true;dvPlace(F.CP,-.2,11.9,Math.PI,'wave');W.ckDoor.rotation.y=-1.4;
  yield dvW(d-.5);dvShot(dvFix(.95,1.2,9.3,-.1,.4,10.9),52);yield* dvAsk('byecrew',['wave']);dvDo(F.K,'wave');yield* dvTalk('byecrew2',.6);W.ckDoor.rotation.y=0;dvPlace(F.CP,.5,14.05,0,'sitpilot',.5);DV.cbagF=null;}
/* ---------- 18. baggage claim under the tent roof ---------- */
function* dvPhBag(){const W=DV.W,F=W.F;dvArea('den');dvOut(null);dvDip();DV.mapOn=false;DV.hum=0;DV.cbagF=null;W.cbag.visible=false;
  dvPlace(F.K,300+0,3.6,Math.PI,'idle');dvPlace(F.B,300-.8,3.9,Math.PI,'idle');dvPlace(F.A,300+.9,3.9,Math.PI,'idle');DV.hands=[F.K,F.B];
  DV.car=0;DV.purple=-1;W.suit.visible=false;dvShot(dvFix(300+1.5,1.7,8.5,300-.5,.6,0),46,true);
  yield* dvTalk('carousel',.4);dvShot(dvFix(300+.6,2.0,7.0,300,7.5,-12),46);yield* dvTalk('tent',.6);dvShot(dvFix(300+1.5,1.7,8.5,300-.5,.6,0),46);
  DV.purple=0;yield* dvTalk('which',.3);
  yield dvWF(()=>DV.purpleNear,25);dvBtns(['grab'],'grab');const r=yield dvWT(['grab'],14);dvBtns([]);DV.purple=-1;W.suit.visible=true;DV.suitM={f:F.A,dx:.35,dz:.25};dvDo(F.K,'yay');yield* dvTalk('gotbag',.4);dvDo(F.K,'idle');
  dvShot(dvFix(300+3.2,1.7,-9.5,300+6,3.9,-19.7),46,true);dvDip();dvPlace(F.K,300+4.6,-14.6,Math.PI,'lookup');dvPlace(F.B,300+3.8,-14.3,Math.PI,'idle');dvPlace(F.A,300+5.5,-14.2,Math.PI,'idle');yield* dvTalk('clock',.5);yield* dvTalk('clock2',.6);dvDo(F.K,'idle');}
/* ---------- 19. outside in Denver ---------- */
function* dvPhOut(){const W=DV.W,F=W.F;dvSkyDen(60,240,0,0,0);DV.denPath=null;dvArea('curb');dvOut('sky');dvDip();DV.mapOn=false;DV.hum=0;try{engine(0,200,0,40);}catch(e){}
  const o=600;dvPlace(F.K,o,0,-Math.PI/2-.3,'idle');dvPlace(F.B,o+.3,-.8,-Math.PI/2-.3,'idle');dvPlace(F.A,o+.4,.9,-Math.PI/2-.3,'idle');DV.hands=[F.K,F.B];W.suit.visible=true;DV.suitM={f:F.A,dx:.35,dz:.25};
  dvShot(dvFix(o+4.2,1.5,1.6,o-30,8,-14),46,true);yield* dvTalk('outside',.6);yield* dvTalk('mile',.6);
  const r=yield* dvAsk('wave',['wave']);dvDo(F.K,'wave');dvDo(F.B,'wave');dvDo(F.A,'wave');yield dvWQ(0,.3);dvFinish();}
function dvFinish(){if(DV.fin)return;DV.fin=true;const id=DV.id;dvBtns([]);DV.canWalk=false;addStar(3);confetti();try{snd.fanfare();}catch(e){}dvSay('bye');
  setTimeout(()=>{if(DV.on&&DV.id===id&&mode==='denver')confetti();},1800);clearTimeout(DV.homeT);const t0=performance.now(),home=()=>{if(!(DV.on&&DV.id===id&&mode==='denver'))return;if(dvTalking()&&performance.now()-t0<30000){DV.homeT=setTimeout(home,700);return;}setMode('menu');};DV.homeT=setTimeout(home,Math.max(9000,(dvDur('bye')+3)*1000));}

/* =====================================================================
   WALKING AROUND THE PLANE (during the cruise): stops along the aisle, back (tail) to front (cockpit)
   ===================================================================== */
const DVWS=[{k:'galley',z:-9.45},{k:'lav',z:-8.75},{k:'exit',z:DVROW(12)+.4},{k:'seat',z:DVROW(DVMY)},{k:'reader',z:DVROW(4)},{k:'baby',z:DVROW(2)},{k:'front',z:10.75}];
function dvStartWalkAt(i){const F=DV.W.F;dvDip();DV.camSnap=true;dvArea('cabin');DV.walk=true;DV.seated=false;DV.hands=null;const z=DVWS[i].z;dvPlace(F.K,0,z,0,'idle');dvPlace(F.A,0,z-.9,0,'idle');DV.wdir=1;dvPlace(F.B,DVSX[4],DVROW(DVMY)-.1,0,'sitkid',.5);DV.W.sbelt.visible=false;}
function dvWalkKey(k){if(!DV.on)return;const F=DV.W.F;
  if(k==='look'||k==='unlook'){DV.look=k==='look';DV.lookT0=DV.t;DV.wbK='?';DV.lyawT=DV.lpitchT=0;return;}
  if(k==='walk'){if(DV.walk||!DV.canWalk)return;DV.walkGlow=false;DV.wi=3;dvStartWalkAt(3);DV.visited.any=1;dvSayIfQuiet('walk');return;}
  if(!DV.walk||DVK.gen||F.K.rt)return;    /* one step at a time */
  if(k==='seat'){if(DV.wi===3){dvEndWalk(false);return;}dvWalkTo(3);return;}
  if(k==='prev'&&DV.wi>0)dvWalkTo(DV.wi-1);if(k==='next'&&DV.wi<DVWS.length-1)dvWalkTo(DV.wi+1);}
function dvWalkTo(i){const F=DV.W.F,z0=F.K.pz,z=DVWS[i].z,dir=z>z0?1:-1;DV.wdir=dir;DV.wi=i;DV.wbK='?';const d=dvWalk(F.K,[[0,z0],[0,z]],.8,dir>0?0:Math.PI);
  const rev=(F.A.pz-z0)*dir>0;dvWalk(F.A,rev?[[F.A.px,F.A.pz],[.3,F.A.pz],[.3,z0+dir*.3],[0,z-dir*.95]]:[[F.A.px,F.A.pz],[0,z0-dir*.2],[0,z-dir*.95]],0,dir>0?0:Math.PI,d);DVK.gen=dvStopGen(DVWS[i].k,d);DVK.w=null;}
function dvEndWalk(dip){DVK.gen=null;DVK.w=null;DV.walk=false;dvBtns([]);if(dip)dvDip();DV.camSnap=true;dvSeatFamily();dvCrew();const W=DV.W;W.sbelt.visible=true;W.ckDoor.rotation.y=0;DV.hlt='';dvShot(dvFix(.2,1.05,DVROW(DVMY-1)+.15,-1.0,.0,DVROW(DVMY)),56,true);DV.wbK='?';}
/* the walking camera: behind and above her, looking the way she walks */
function dvWalkShot(P,L){const K=DV.W.F.K,d=DV.wdir||1;P.set(.2,1.28,K.pz+d*2.3);L.set(0,-.05,K.pz-d*.5);}
/* a stop: the camera stands up high, ahead of her (Dad is behind her), looking at what she found */
function dvStopShot(tx,ty,tz){return (P,L)=>{const K=DV.W.F.K,d=DV.wdir||1;P.set(tx>0?-.18:.18,1.18,K.pz+d*1.35);L.set(tx,ty,tz);};}
function* dvStopGen(k,d){const W=DV.W,F=W.F;dvShot(dvWalkShot,58);if(d)yield dvW(d+.1);const first=!DV.visited[k];DV.visited[k]=1;
  if(k==='seat'){dvDo(F.B,'sitwave');dvShot(dvStopShot(-1.0,.0,DVROW(DVMY)),54);yield* dvTalk('w_seat',.3);dvDo(F.B,'sitkid');dvShot(dvWalkShot,58);return;}
  if(k==='reader'){dvDo(F.K,'shh');dvShot(dvStopShot(.55,.1,DVROW(4)),54);yield* dvTalk('w_reader',.3);dvDo(F.K,'idle');dvShot(dvWalkShot,58);return;}
  if(k==='baby'){dvDo(F.K,'shh');dvShot(dvStopShot(-.55,.15,DVROW(2)),54);yield* dvTalk('w_baby',.4);dvDo(F.K,'idle');dvShot(dvWalkShot,58);return;}
  if(k==='exit'){dvShot(dvStopShot(1.6,.1,DVROW(12)+.4),54);dvDo(F.A,'point');yield* dvTalk('w_exit',.4);dvDo(F.A,'idle');dvShot(dvWalkShot,58);return;}
  if(k==='lav'){dvShot(dvStopShot(.6,.45,-10.15),52);dvLavSign(W,true);yield* dvTalk('w_lav',1.5);dvLavSign(W,false);dvClick();
    const r=yield* dvAsk('w_lav2',['wash'],null,12);dvDo(F.K,'wash');yield* dvTalk('w_wash',.5);dvDo(F.K,'idle');dvShot(dvWalkShot,58);return;}
  if(k==='galley'){dvPlace(F.FB,-.9,-10.0,Math.PI/2+.3,'wave');dvWalk(F.A,[[F.A.px,F.A.pz],[.3,F.A.pz-.2],[.32,-8.95]],.6,Math.PI);dvShot(dvFix(-.05,1.3,-8.25,-.45,.25,-10.0),54);yield* dvTalk('w_galley',.3);dvDo(F.FB,'give');
    W.cup.visible=true;W.cup.position.set(-.3,DVFL+1.0,-9.75);const r=yield* dvAsk('w_water',['cup'],null,12);W.cupIn.material.color.set(C('#bfe4ff'));W.cup.position.set(-.1,DVFL+.6,-9.55);
    dvDo(F.K,'yay');yield* dvTalk('w_cup',.3);W.cup.visible=false;dvDo(F.K,'idle');dvDo(F.FB,'idle');dvShot(dvWalkShot,58);return;}
  if(k==='front'){dvShot(dvFix(.75,1.2,10.1,-.1,.2,11.5),52);yield* dvTalk('w_front',.2);yield* dvAsk('w_knock',['knock'],null,14);dvDo(F.K,'knock');dvClick();yield dvW(.3);dvClick();yield dvW(.8);dvDo(F.K,'idle');
    yield* dvCockpit();return;}}
/* ---------- the cockpit visit ---------- */
function* dvCockpit(){const W=DV.W,F=W.F;W.ckDoor.rotation.y=-1.4;DV.cockpit=1;DV.visited.front=1;
  dvWalk(F.K,[[F.K.px,F.K.pz],[0,12.4],[0,13.1]],.6,0);dvWalk(F.A,[[F.A.px,F.A.pz],[0,11.2],[0,11.95]],.6,0);yield dvW(1.8);
  dvDip();DV.camSnap=true;dvPlace(F.K,.3,12.6,-.15,'idle');dvPlace(F.A,-.2,11.95,0,'idle');
  /* the cockpit is small: the camera stays up high between the pilots' seats and behind them, and zooms (lens) for close-ups */
  const ckHi=dvFix(-.15,.78,13.62,.2,.05,12.6);
  dvShot(ckHi,52,true);dvDo(F.CP,'sitturn');F.CP.turn=-.7;dvDo(F.FO,'sitturn');F.FO.turn=.7;
  yield* dvTalk('ck_hi',.2);yield* dvTalk('ck_hi2',.4);dvDo(F.CP,'sitpilot');dvDo(F.FO,'sitpilot');
  dvShot(dvFix(0,.55,13.15,0,.45,17.5),58);yield* dvTalk('ck_win',.8);
  dvShot(dvFix(0,.78,13.15,0,-.05,15.4),40);yield* dvTalk('ck_btn',.3);
  dvShot(dvFix(0,.78,13.15,.5,-.1,15.0),32);DV.yokeWig=1;yield* dvTalk('ck_yoke',.3);DV.yokeWig=0;
  dvShot(dvFix(0,.78,13.15,0,-.25,14.8),30);DV.thrWig=1;yield* dvTalk('ck_thr',.3);DV.thrWig=0;
  /* the screens */
  /* the panel: look toward the screen being taught; in portrait step back a little so the whole screen fits */
  const sc=(P,L)=>{const pt=innerWidth<innerHeight,hx={alt:.68,spd:.68,hdg:.3,wind:.38,auto:-.4,radio:-.4}[DV.hlt]||0;P.set(0,.78,13.15);L.set(hx*(pt?1:.5),-.13,15.42);};
  dvShot(sc,34);DV.hlt='alt';dvPanelDraw();yield* dvAsk('ck_alt',['alt'],null,14);yield* dvTalk('ck_alt2',.4);yield* dvTalk('ck_elev',.3);yield* dvTalk('ck_elev2',.5);
  DV.hlt='spd';dvPanelDraw();yield* dvAsk('ck_spd',['spd'],null,14);yield* dvTalk('ck_spd2',.4);
  DV.hlt='hdg';dvPanelDraw();yield* dvAsk('ck_hdg',['hdg'],null,14);yield* dvTalk('ck_hdg2',.4);
  DV.hlt='wind';dvPanelDraw();yield* dvAsk('ck_wind',['wind'],null,14);yield* dvTalk('ck_wind2',.4);yield* dvTalk('ck_wind3',.4);yield* dvTalk('ck_wind4',.4);
  DV.hlt='auto';dvPanelDraw();yield* dvTalk('ck_auto',.4);DV.hlt='radio';dvPanelDraw();yield* dvTalk('ck_radio',.2);dvDo(F.FO,'shh');yield* dvTalk('ck_radio2',.4);dvDo(F.FO,'sitpilot');DV.hlt='';dvPanelDraw();
  dvShot(dvFix(0,.78,13.15,.03,1.0,14.5),40);DV.signGlow=1;yield* dvAsk('ck_sign',['sign'],null,14);DV.signGlow=0;dvDing();yield* dvTalk('ck_ding',.3);
  dvShot(ckHi,52);dvDo(F.CP,'sitwave');dvDo(F.FO,'sitwave');yield* dvAsk('ck_bye',['wave'],null,12);dvDo(F.K,'wave');yield* dvTalk('ck_byeok',.4);
  dvDip();DV.camSnap=true;dvDo(F.CP,'sitpilot');dvDo(F.FO,'sitpilot');W.ckDoor.rotation.y=0;DV.cockpit=0;dvPlace(F.K,0,DVWS[6].z,Math.PI,'idle');dvPlace(F.A,0,DVWS[6].z+.8,Math.PI,'idle');DV.wdir=-1;DV.wi=6;dvShot(dvWalkShot,58,true);}

/* =====================================================================
   EVERY FRAME
   ===================================================================== */
/* the outside, world: our airplane at Logan, the orange one driving away */
function dvWorldUpd(dt){const W=DV.W,P=W.park;
  if(DV.wm==='push'){DV.push=Math.min(1,DV.push+dt/12);const e=ss(0,1,DV.push),a=DVLG.a;DV.wx=P.x+Math.cos(a)*63*ss(0,.8,DV.push);DV.wz=P.z+Math.sin(a)*63*ss(0,.8,DV.push);DV.wyaw=P.yaw+1.35*ss(.45,1,DV.push);}
  else if(DV.wm==='taxi'){DV.wvel=Math.min(7,DV.wvel+dt*1.5);DV.wx+=Math.sin(DV.wyaw)*DV.wvel*dt;DV.wz+=Math.cos(DV.wyaw)*DV.wvel*dt;const dx=DV.wx-640,dz=DV.wz-640*-1,r=Math.hypot(dx,dz)||1,tg=Math.atan2(-dz/r,dx/r);DV.wyaw+=dvWrap(tg-DV.wyaw)*Math.min(1,dt*.8);}
  else if(DV.wm==='roll'){DV.wvel=Math.min(80,DV.wvel+dt*(DV.wvel<60?4.2:2.5));DV.wx+=Math.sin(DV.wyaw)*DV.wvel*dt;DV.wz+=Math.cos(DV.wyaw)*DV.wvel*dt;DV.roar=Math.min(1,DV.wvel/50);
    if(DV.wvel>55){DV.wpitch=Math.min(.16,DV.wpitch+dt*.08);}if(DV.wpitch>.08){DV.wy+=DV.wvel*Math.sin(DV.wpitch)*.9*dt;}
    if(DV.wy>40){DV.wyaw+=dt*.006;}}
  const p=W.wp;p.position.set(DV.wx,3.25+DV.wy,DV.wz);p.rotation.set(-DV.wpitch,DV.wyaw,DV.wroll);p.userData.gear.visible=DV.gear>.5;p.updateMatrixWorld(true);
  p.visible=DV.ov!=='cab';
  const tg=W.tug;tg.visible=DV.wm==='park'||DV.wm==='push';tg.position.set(DV.wx+Math.sin(DV.wyaw)*22.5,0,DV.wz+Math.cos(DV.wyaw)*22.5);tg.rotation.y=DV.wyaw;
  /* the orange airplane: parked away to the left, then taxiing off and getting smaller */
  const q=W.wp2;if(DV.wp2T<0){dvV.set(-55,0,60).applyMatrix4(W.LGM);q.position.set(dvV.x,3.25,dvV.z);dvV2.set(-55,0,90).applyMatrix4(W.LGM);q.rotation.set(0,Math.atan2(dvV2.x-dvV.x,dvV2.z-dvV.z),0);}
  else{DV.wp2T+=dt;const k=ss(0,1,DV.wp2T/26),A=dvV.set(-55,0,60).applyMatrix4(W.LGM),B=dvV2.set(-420,0,900).applyMatrix4(W.LGM);q.position.set(dvL(A.x,B.x,k),3.25,dvL(A.z,B.z,k));q.rotation.set(0,Math.atan2(B.x-A.x,B.z-A.z),0);}
  W.cp.userData.gear.visible=false;sunFollow(DV.wx,0,DV.wz,DV.ov==='term'?320:260);}
/* the outside, sky */
function dvSkyUpd(dt){const W=DV.W;
  if(DV.reg==='route'){if(DV.cruise)DV.s=Math.min(DVR.L-5,DV.s+7*dt*(window.__dvFast||1));dvRouteAt(DV.s,dvRo);DV.lon=dvRo.lon;DV.lat=dvRo.lat;DV.yaw+=dvWrap(dvRo.hd-DV.yaw)*Math.min(1,dt*.5);
    if(DV.climb){DV.alt=Math.min(10668,DV.alt+DV.climb*dt);DV.pitch+=(.09-DV.pitch)*Math.min(1,dt);}else DV.pitch+=(0-DV.pitch)*Math.min(1,dt);
    const cl=Math.cos(DV.lat*Math.PI/180);DVU.uLL.value.set(DV.lon,DV.lat);DVU.uK.value.set(10/(DVKX*cl),10/DVKZ);
    DV.ox=(DV.ox+Math.sin(DV.yaw)*700*dt*(window.__dvFast||1))%DVTILE;DV.oz=(DV.oz+Math.cos(DV.yaw)*700*dt*(window.__dvFast||1))%DVTILE;DVU.uHazeD.value=dvL(26000,95000,ss(1500,9000,DV.alt));}
  else{const P=DV.denPath;
    if(P==='d1'){DV.yaw+=dvWrap(-.785-DV.yaw)*Math.min(1,dt*.3);DV.px+=Math.sin(DV.yaw)*DV.spdM*dt;DV.pz+=Math.cos(DV.yaw)*DV.spdM*dt;DV.alt=Math.max(3800,DV.alt-dt*30);DV.pitch+=(-.03-DV.pitch)*Math.min(1,dt);}
    else if(P==='d2'){DV.pz+=DV.spdM*dt;DV.alt=Math.max(500,DV.alt-dt*16);DV.pitch+=(-.02-DV.pitch)*Math.min(1,dt);}
    else if(P==='final'){if(DV.alt>0){DV.pz+=DV.spdM*dt;DV.alt=Math.max(0,(-3700-DV.pz)*.0524);DV.pitch+=(.03-DV.pitch)*Math.min(1,dt*2);}else{DV.spdM=Math.max(10,DV.spdM-dt*5);DV.pz+=DV.spdM*dt;DV.pitch+=(0-DV.pitch)*Math.min(1,dt*2);DV.roar=DV.spdM>40?.6:0;}}
    const cl=Math.cos(DVDEN.lat*Math.PI/180);DV.lon=DVDEN.lon+DV.px/(DVKX*cl);DV.lat=DVDEN.lat-DV.pz/DVKZ;DVU.uLL.value.set(DV.lon,DV.lat);DVU.uK.value.set(1/(DVKX*cl),1/DVKZ);
    DV.ox=((DV.px%DVTILE)+DVTILE)%DVTILE;DV.oz=((DV.pz%DVTILE)+DVTILE)%DVTILE;DVU.uHazeD.value=dvL(60000,95000,ss(0,7000,DV.alt));
    W.mtn.position.set(-DV.px,0,-DV.pz);W.den.position.set(-DV.px,0,-DV.pz);W.dtown.position.set(W.dtown.userData.p[0]-DV.px,0,W.dtown.userData.p[1]-DV.pz);
    W.sock.rotation.y=-Math.PI/2+.25+Math.sin(DV.t*.7)*.12;}
  DVU.uOff.value.set(DV.ox,DV.oz);DVU.uT.value+=dt;DVU.uCov.value=DV.cov;
  const b=DV.bump?Math.sin(DV.t*7.1)*.012+Math.sin(DV.t*12.7)*.008:0;DV.roll=b*1.5;
  W.sp.position.set(0,DV.alt+3.25+b*6,0);W.sp.rotation.set(-DV.pitch,DV.yaw,DV.roll);W.sp.userData.gear.visible=DV.gear>.5;W.sp.updateMatrixWorld(true);
  W.sp.visible=DV.ov!=='cab'&&DV.area!=='curb';
  /* inside a cloud: everything goes white */
  DV.wo=DV.reg==='route'?clamp(1-Math.abs(DV.alt-2520)/330,0,1)*.96:0;W.wo.material.opacity=DV.wo;
  /* a tiny airplane far away, going the other way */
  const q=W.sp2;if(DV.sp2T>=0&&DV.sp2T<40){DV.sp2T+=dt;q.visible=true;const k=DV.sp2T/40,fx=Math.sin(DV.yaw),fz=Math.cos(DV.yaw),d=dvL(15000,-15000,k);
    q.position.set(fx*d-fz*3600,DV.alt-500,fz*d+fx*3600);q.rotation.set(0,DV.yaw+Math.PI,0);}else q.visible=false;}
/* things that ride along: suitcase with Dad, the little bag, cup, mask, vest, carousel */
function dvPropsUpd(dt){const W=DV.W,F=W.F;
  if(DV.suitM&&W.suit.visible){const f=DV.suitM.f,c=Math.cos(f.yaw),s=Math.sin(f.yaw);W.suit.position.set(f.px+DV.suitM.dx*c+DV.suitM.dz*s,f.g.position.y>0&&f.gyFn?f.gyFn(f.px,f.pz):0,f.pz-DV.suitM.dx*s+DV.suitM.dz*c);W.suit.rotation.y=f.yaw;}
  if(DV.cbagF&&W.cbag.visible){const f=DV.cbagF;f.g.updateMatrixWorld(true);dvV.copy(f.hand);f.el[1].localToWorld(dvV);W.cbag.position.set(dvV.x,dvV.y-.3,dvV.z);}
  W.binDoor.rotation.x=dvL(W.binDoor.rotation.x,DV.binOpen?-1.3:0,Math.min(1,dt*5));
  const FA=F.FA;W.mask.visible=!!DV.maskOn&&FA.g.visible;if(W.mask.visible){FA.head.getWorldPosition(dvV);dvV2.set(Math.sin(FA.yaw),0,Math.cos(FA.yaw));W.mask.position.copy(dvV).addScaledVector(dvV2,.14);W.mask.position.y-=.05;W.mask.lookAt(dvV.x+dvV2.x*2,dvV.y,dvV.z+dvV2.z*2);W.mask.rotateX(Math.PI/2);}
  W.vest.visible=!!DV.vestOn&&FA.g.visible;if(W.vest.visible){FA.torso.getWorldPosition(dvV);dvV2.set(Math.sin(FA.yaw),0,Math.cos(FA.yaw));W.vest.position.copy(dvV).addScaledVector(dvV2,.16);W.vest.position.y+=.25;W.vest.rotation.y=FA.yaw;}
  if(DV.cupHand&&W.cup.visible){const K=F.K;K.g.updateMatrixWorld(true);dvV.copy(K.hand);K.el[0].localToWorld(dvV);W.cup.position.set(dvV.x,dvV.y-.05,dvV.z);}
  if(DV.cartBack){W.cart.position.z=Math.max(-9.9,W.cart.position.z-dt*.75);if(W.cart.position.z<=-9.9)DV.cartBack=0;}
  if(W.dn.visible){DV.car+=dt;W.carT.offset.x=-DV.car*.06;DV.purpleNear=false;const n=W.bags.length;
    for(let i=0;i<n;i++){const b=W.bags[i],u=((i/n)+DV.car*.035)%1,a=u*6.2832;b.position.set(Math.cos(a)*6.3,.82,Math.sin(a)*2.3);b.rotation.y=-a;b.visible=true;}
    if(DV.purple>=0){DV.purple+=dt;const a=(DV.purple*.035*6.2832+Math.PI*1.05)%6.2832;W.suit.visible=true;W.suit.position.set(300+Math.cos(a)*6.3,.82,Math.sin(a)*2.3);W.suit.rotation.set(Math.PI/2,-a,0);
      DV.purpleNear=DV.purple>6&&Math.sin(a)>.55;}
    else if(W.suit.visible&&DV.suitM)W.suit.rotation.x=0;}
  W.signB.material.color.setHex(DV.signGlow&&Math.sin(DV.t*8)>0?0xffd23f:0x444444);
  if(DV.yokeWig)W.yk.forEach(y=>y.rotation.x=Math.sin(DV.t*2)*.15);if(DV.thrWig)W.thr.rotation.x=Math.sin(DV.t*1.5)*.3;}
/* ---------- camera: each shot gives a target; a soft spring follows it (snaps on cuts) ---------- */
function dvSpring(p,v,t,dt,w){const e=Math.exp(-w*dt);dvV3.copy(p).sub(t);dvV2.copy(v).addScaledVector(dvV3,w).multiplyScalar(dt);v.addScaledVector(dvV2,-w).multiplyScalar(e);p.copy(t).addScaledVector(dvV3.addScaledVector(dvV2,1),e);}
const dvBigWin=(P,L)=>{const z=DVROW(DVMY);P.set(-1.63,.3,z);L.set(-3,.12,z+.25);};
function dvCam(dt){if(!DV.shotF)return;if(DV.walk&&!DVK.gen&&DV.shotF!==dvWalkShot&&!DV.cockpit)DV.shotF=dvWalkShot;if(DV.look&&DV.area==='cabin'){if(!DV.lookOn){DV.lookOn=1;DV.camSnap=true;}dvBigWin(dvTP,dvTL);}else{if(DV.lookOn){DV.lookOn=0;DV.camSnap=true;}DV.shotF(dvTP,dvTL);}if(innerWidth<innerHeight&&!DV.ov&&dvTP.distanceTo(dvTL)<16)dvTP.sub(dvTL).multiplyScalar(1.4).add(dvTL);
  if(DV.camSnap){DV.camSnap=false;dvCP.copy(dvTP);dvCL.copy(dvTL);dvCPv.set(0,0,0);dvCLv.set(0,0,0);}else if(dt>0){dvSpring(dvCP,dvCPv,dvTP,dt,2.2);dvSpring(dvCL,dvCLv,dvTL,dt,2.6);}
  /* looking around: drag turns the head (clamped); let go and it drifts gently back after a few seconds */
  if(!dvDrag.id&&performance.now()-dvDrag.t>4000){DV.lyawT*=Math.exp(-dt*.7);DV.lpitchT*=Math.exp(-dt*.7);}
  const kk=1-Math.exp(-dt*6);DV.lyaw+=(DV.lyawT-DV.lyaw)*kk;DV.lpitch+=(DV.lpitchT-DV.lpitch)*kk;
  cam.up.set(0,1,0);cam.position.copy(dvCP);if(DV.bump&&DV.ov==='cab'){cam.position.y+=Math.sin(DV.t*9.3)*.012+Math.sin(DV.t*15.1)*.006;}
  dvV5.copy(dvCL).sub(dvCP);if(Math.abs(DV.lyaw)+Math.abs(DV.lpitch)>1e-4){const L0=dvV5.length();dvV5.applyAxisAngle(dvV6.set(0,1,0),DV.lyaw);dvV6.set(dvV5.z,0,-dvV5.x).normalize();const el=Math.atan2(dvV5.y,Math.hypot(dvV5.x,dvV5.z)),np=clamp(el+DV.lpitch,-1.25,1.25);dvV5.applyAxisAngle(dvV6,el-np);dvV5.setLength(L0);}
  dvV4.copy(dvCP).add(dvV5);cam.lookAt(dvV4);
  /* her own eyes: when the camera is at her seat (window, screen), she is the camera, so she is not drawn */
  if(DV.area==='cabin'){const K=DV.W.F.K;if(K.sitY!=null){K.head.getWorldPosition(dvV6);K.g.visible=dvV6.distanceTo(cam.position)>.55;DV.pov=!K.g.visible;}else{K.g.visible=true;DV.pov=false;}}else DV.pov=false;
  const nr=DV.ov==='cab'?.04:DV.ov==='term'?.1:1,fr=DV.ov==='cab'?70:DV.ov==='term'?400:16000;if(cam.near!==nr||cam.far!==fr){cam.near=nr;cam.far=fr;cam.updateProjectionMatrix();}}
/* ---------- the runners and the frame ---------- */
function dvUpd(dt){if(!DV.on||!DV.built||!DV.W)return;DV.t+=dt;DV.dt=dt;
  if(DVK.gen)dvRunX(DVK,()=>{DV.wbK='?';});else dvRunX(DVM,()=>dvPhase(DV.pi+1));
  if(DV.out==='world')dvWorldUpd(dt);if(DV.out==='sky'||DV.reg)dvSkyUpd(dt);
  const W=DV.W,cast=DV.ov==='cab'?W.ccast:W.tcast;for(let i=0;i<W.F.all.length;i++){const f=W.F.all[i];if(f.g.visible&&f.g.parent===cast){dvFigUpd(f,dt);if(f.gyFn){f.g.position.y+=f.gyFn(f.px,f.pz);f.g.updateMatrixWorld(true);}}}
  if(DV.hands){const h=DV.hands;if(h[0].g.visible&&h[1].g.visible&&h[0].g.parent===h[1].g.parent&&(!h[0].rt||Math.hypot(h[0].px-h[1].px,h[0].pz-h[1].pz)<1.2))dvHold(h[0],h[1]);}
  dvPropsUpd(dt);dvCam(dt);dvWalkBar();dvMapUpd();dvHum(dt);}
const dvOC=new THREE.PerspectiveCamera(50,1,1,1000);
/* drag anywhere on the picture to look around */
const dvDrag={id:0,x:0,y:0,t:-1e9};
(function(){const c=renderer.domElement;c.addEventListener('pointerdown',e=>{if(typeof mode==='undefined'||mode!=='denver'||!DV.on)return;dvDrag.id=e.pointerId+1;dvDrag.x=e.clientX;dvDrag.y=e.clientY;dvDrag.t=performance.now();});
  c.addEventListener('pointermove',e=>{if(dvDrag.id!==e.pointerId+1||mode!=='denver')return;const s=1/Math.max(300,Math.min(innerWidth,innerHeight)),lim=DV.ov==='cab'?1.3:1.7;
    DV.lyawT=clamp(DV.lyawT+(e.clientX-dvDrag.x)*s*1.6,-lim,lim);DV.lpitchT=clamp(DV.lpitchT+(e.clientY-dvDrag.y)*s*1.2,-.7,.7);dvDrag.x=e.clientX;dvDrag.y=e.clientY;dvDrag.t=performance.now();});
  const up=e=>{if(dvDrag.id===e.pointerId+1){dvDrag.id=0;dvDrag.t=performance.now();}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);})();
function dvOvMat(o){if(DV.ov==='cab'){if(DV.out==='world')o.copy(DV.W.wp.matrixWorld);else o.copy(DV.W.sp.matrixWorld);}else if(DV.ov==='term'){if(DV.area==='curb')o.makeTranslation(-600,0,0);else o.copy(DV.W.LGM);}else o.identity();return o;}
function dvScene(){renderer.autoClearColor=true;const W=DV.W;if(!DV.on||!DV.built||!W)return dvEmpty();
  const oc=dvOC;oc.fov=cam.fov;oc.aspect=cam.aspect;dvOvMat(dvOvM);oc.position.copy(cam.position).applyMatrix4(dvOvM);dvOvQ.setFromRotationMatrix(dvOvM);oc.quaternion.copy(dvOvQ).multiply(cam.quaternion);
  const nk=window.__dvNearK||1;if(DV.out==='world'){oc.near=(DV.ov?1.5:1)*nk;oc.far=16000;oc.updateProjectionMatrix();oc.updateMatrixWorld();sky.position.copy(oc.position);sunSpr.position.copy(oc.position).addScaledVector(SD,10500);WU.uT.value+=DV.dt;
    renderer.render(world,oc);renderer.autoClearColor=false;}
  else if(DV.out==='sky'){W.dome.position.copy(oc.position);W.ground.position.set(oc.position.x,0,oc.position.z);W.cloud.position.x=oc.position.x;W.cloud.position.z=oc.position.z;W.wo.position.copy(oc.position);
    W.disc.position.set(oc.position.x,0,oc.position.z);W.disc.visible=oc.position.y<1900;
    oc.near=400*nk;oc.far=1.3e6;oc.updateProjectionMatrix();oc.updateMatrixWorld();renderer.render(W.skyF,oc);renderer.autoClearColor=false;
    oc.near=.8*nk;oc.far=14000;oc.updateProjectionMatrix();renderer.render(W.skyN,oc);}
  if(!DV.ov)return W.empty;return DV.ov==='cab'?W.cab:W.term;}
let dvEm=null;function dvEmpty(){return dvEm||(dvEm=new THREE.Scene());}

/* ---------- enter / leave ---------- */
function dvEnter(){if(typeof dcFig!=='function')return;DV.on=true;DV.id++;const id=DV.id;
  if(!DV.built){$('load').textContent='✈️ Getting the airplane ready…';$('load').classList.add('on');setTimeout(()=>{try{if(DV.on&&DV.id===id){dvBuild();dvStart();}}finally{$('load').classList.remove('on');}},80);}else dvStart();}
function dvStart(){const W=DV.W;DV.t=0;DV.fin=false;DV.sayEnd=0;DV.btnK='?';DV.wbK='?';DV.snapNext=false;DV.camSnap=true;DV.tapK=null;DV.walk=false;DVK.gen=null;DV.st=-1;DV.stSaid={};DV.visited={};DV.hlt='';DV.mapOn=false;
  DV.reg=null;DV.out=null;DV.ov=null;DV.hum=.35;DV.roar=0;DV.bump=0;DV.hands=null;DV.suitM=null;DV.cbagF=null;DV.binOpen=0;DV.maskOn=DV.vestOn=DV.cupHand=0;DV.cartBack=0;DV.sp2T=-1;DV.wp2T=-1;DV.purple=-1;DV.cockpit=0;DV.saidDiv=0;DV.gear=1;DV.signGlow=0;
  DV.s=0;DV.ox=DV.oz=0;DV.climb=0;DV.cov=.42;DV.look=false;DV.lookOn=0;DV.lyaw=DV.lpitch=DV.lyawT=DV.lpitchT=0;clearTimeout(DV.homeT);
  $('dvHud').classList.remove('hide');dvCapOff();dvBtns([]);const cb=$('camb');DV.camb=cb.classList.contains('hide');cb.classList.add('hide');
  W.F.all.forEach(f=>{f.g.visible=false;f.rt=null;f.gyFn=null;f.sitY=null;f.mv='';dvDo(f,'idle');f.snap=true;});dvCrew();W.sbelt.visible=false;W.cbag.visible=false;W.cup.visible=false;W.tray.visible=false;
  W.cart.position.set(-.05,0,-10.0);W.ckDoor.rotation.y=0;dvLavSign(W,true);dvPanelDraw();
  DV.far0=cam.far;DV.near0=cam.near;
  const start=DV.entry==='runway'?DVPI(dvPhTakeoff):0;DV.entry=DV.entry==='runway'?'runway':'panel';dvPhase(start);dvUpd(0);
  if(!DV.compiled){DV.compiled=true;[W.term,W.cab,W.skyF,W.skyN].forEach(S=>{const hid=[];S.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true;}});try{renderer.compile(S,cam);}catch(e){}hid.forEach(o=>o.visible=false);});
    if(renderer.initTexture){Object.values(W.tex).forEach(t=>{try{renderer.initTexture(t);}catch(e){}});}}
  DV.entry='panel';}
function dvLeave(){if(typeof xsHint==='function')xsHint(false);DV.on=false;DV.id++;DVM.gen=null;DVM.w=null;DVK.gen=null;DV.walk=false;clearTimeout(DV.homeT);renderer.autoClearColor=true;dvCapOff();if(DV.W){dvBtns([]);DV.W.wg.visible=false;}
  const h=$('dvHud');if(h)h.classList.add('hide');const m=$('dvmapw');if(m)m.classList.add('hide');const wb=$('dvwalk');if(wb)wb.classList.add('hide');const cb=$('camb');if(cb&&!DV.camb)cb.classList.remove('hide');
  cam.near=DV.near0||1;cam.far=DV.far0||14000;cam.updateProjectionMatrix();try{engine(0,200,0,40);}catch(e){}$('load').textContent='🚂 Getting the train ready…';}
/* test aid: everything wrong in this frame (people too close to the camera, heads in the ceiling or bins, people standing in seats, the camera outside the cabin) */
const dvCkV=new THREE.Vector3(),dvCkV2=new THREE.Vector3();
const dvCkF=new THREE.Vector3(),dvCkD=new THREE.Vector3();
function dvInView(p){cam.getWorldDirection(dvCkF);dvCkD.copy(p).sub(cam.position);const L=dvCkD.length();if(L<.25)return true;const a=Math.acos(clamp(dvCkD.dot(dvCkF)/L,-1,1)),hf=cam.fov*Math.PI/360*Math.max(1,cam.aspect)*1.15;return a<hf;}
function dvCheck(){const out=[];if(!DV.on||!DV.W)return out;const W=DV.W,cast=DV.ov==='cab'?W.ccast:DV.ov==='term'?W.tcast:null;if(!cast)return out;const cp=cam.position,cab=DV.ov==='cab';
  for(const f of W.F.all){if(!f.g.visible||f.g.parent!==cast)continue;f.g.updateMatrixWorld(true);f.head.getWorldPosition(dvCkV);const top=dvCkV.y+f.R*1.15,dh=dvCkV.distanceTo(cp)-f.R;f.torso.getWorldPosition(dvCkV2);dvCkV2.y+=f.T*.5;const dt=dvCkV2.distanceTo(cp)-f.W*1.1;
    const dmin=Math.min(dh,dt);if(dmin<.6&&(dvInView(dvCkV)||dvInView(dvCkV2)))out.push(['near',f.nm,+dmin.toFixed(2)]);
    if(cab){if(f.sitY==null){const z=f.pz;if(Math.abs(f.px)>.42&&z>DVROW(22)-.45&&z<DVROW(1)+.35)out.push(['inseat',f.nm,+f.px.toFixed(2)]);const ceil=z>11.6?1.55:1.47;if(top>ceil)out.push(['ceiling',f.nm,+top.toFixed(2)]);}
      else if(Math.abs(f.px)>.8&&f.pz<11.6&&top>.8)out.push(['bin',f.nm,+top.toFixed(2)]);}
    else if(f.gyFn){const fl=f.gyFn(f.px,f.pz);if(top-fl>2.3)out.push(['bridge',f.nm,+(top-fl).toFixed(2)]);}
    if(f.sitY==null&&f.mv!=='yay'){let mn=1e9;for(let q=0;q<2;q++)for(let k=0;k<3;k++){dvCkV.copy(f.sole[k]).applyMatrix4(f.an[q].matrixWorld);if(dvCkV.y<mn)mn=dvCkV.y;}const fl=(cab?DVFL:0)+(f.gyFn?f.gyFn(f.px,f.pz):0);if(Math.abs(mn-fl)>.04)out.push(['float',f.nm,+(mn-fl).toFixed(2)]);}}
  if(cab){for(const p of W.paxP){dvCkV.set(p[0],DVFL+1.13,p[1]-.11);const d=dvCkV.distanceTo(cp)-.12;if(d<.6&&dvInView(dvCkV))out.push(['pax',p[0].toFixed(2)+','+p[1].toFixed(2),+d.toFixed(2)]);}
    if(!DV.cockpit&&cp.z<11.55){if(cp.y>1.47)out.push(['camceil','',+cp.y.toFixed(2)]);const wx=Math.sqrt(Math.max(0,1.9*1.9-cp.y*cp.y))-.12;if(Math.abs(cp.x)>wx)out.push(['camwall','',+cp.x.toFixed(2)]);if(Math.abs(cp.x)>.34&&cp.y<.52&&!DV.pov)out.push(['camseat','',+cp.y.toFixed(2)]);}}
  return out;}
window.dvDbg={dvCheck,DV,DVM,DVK,DVPH,DVSTS,DVR,DVWS,dvPhase,dvSkip,dvTapKey,dvWalkKey,dvStateAt,dvRouteAt};
