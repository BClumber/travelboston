'use strict';
/* =====================================================================
   Plane side games (in the sky) + games for waiting at the airport.
   Opened from the 🎮 button in plane mode or on the aircraft pick screen.
   Toddler rules: no fail states, lots of praise, the lever is the only flying control,
   everything else is a big tap. Every spoken line lives in the tables below
   (listed for the recorded voice by /home/claude/tts/enum.js).
   ===================================================================== */

/* ---------- spoken lines: the pilot (conductor voice) in the sky ---------- */
const FG_SAY={
  rings:'Rainbow rings! Fly through every ring. Lever up to go up. Lever down to go down.',
  up:'Up, up, up! Push the lever up.',
  down:'Down, down! Pull the lever down.',
  again:'Almost! Let us try that ring again.',
  star:'Ten rings! Now catch the big star!',
  starGot:'You caught the star! Super flying!',
  pop:'Balloon pop! Fly into the balloons to pop them. Tap a balloon to fly to it.',
  popEnd:'Eight balloons! Pop, pop, hooray!',
  big:'Pop a big balloon!',bigYes:'Yes! A big balloon!',
  small:'Pop a small balloon!',smallYes:'Yes! A small balloon!',
  drop:'Present delivery! Tap the arrows to turn. Then drop the box.',
  left:'It is on the left. Tap the left arrow.',
  right:'It is on the right. Tap the right arrow.',
  goodL:'Left! Good turning!',goodR:'Right! Good turning!',
  other:'Try the other arrow.',
  straight:'Straight ahead!',
  now:'Now! Tap the box!',
  notYet:'Not yet. Fly to the glowing light.',
  turn:'Let us turn around and try again.',
  help:'I will help you turn.',
  dropEnd:'Four presents delivered! You are a super pilot!',
  hunt:'Let us find places in Boston! Follow the arrow.',
  see:'Do you see it? Tap it!',
  huntEnd:'You found them all! Great looking!'
};
/* rings: colour, caption emoji, caption, spoken */
const FG_RING=[['#e53935','🔴','Red ring! 1','Red ring! One!'],['#fb8c00','🟠','Orange ring! 2','Orange ring! Two!'],['#fdd835','🟡','Yellow ring! 3','Yellow ring! Three!'],
  ['#43a047','🟢','Green ring! 4','Green ring! Four!'],['#1e88e5','🔵','Blue ring! 5','Blue ring! Five!'],['#8e24aa','🟣','Purple ring! 6','Purple ring! Six!'],
  ['#ec407a','🩷','Pink ring! 7','Pink ring! Seven!'],['#e53935','🔴','Red ring! 8','Red ring! Eight!'],['#fb8c00','🟠','Orange ring! 9','Orange ring! Nine!'],['#fdd835','🟡','Yellow ring! 10','Yellow ring! Ten!']];
const FG_POPN=['Pop! One!','Pop! Two!','Pop! Three!','Pop! Four!','Pop! Five!','Pop! Six!','Pop! Seven!'];
/* balloons: colour, word, ask, yes, emoji */
const FG_BAL=[['#e53935','red','Find the red balloon!','Yes! The red balloon!','🔴'],['#1e88e5','blue','Find the blue balloon!','Yes! The blue balloon!','🔵'],
  ['#fdd835','yellow','Find the yellow balloon!','Yes! The yellow balloon!','🟡'],['#43a047','green','Find the green balloon!','Yes! The green balloon!','🟢'],
  ['#8e24aa','purple','Find the purple balloon!','Yes! The purple balloon!','🟣'],['#fb8c00','orange','Find the orange balloon!','Yes! The orange balloon!','🟠']];
/* delivery places: name, emoji, x, z, top height, ask, delivered */
const FG_DROP=[['THE ZOO','🦒',-880,1130,20,'Take a present to the zoo animals!','Delivered! The giraffes say thank you!'],
  ['THE CASTLE','🏰',975,300,15,'Take a present to the castle on the island!','Delivered to the castle! Hooray!'],
  ['THE BALLPARK','⚾',-1250,165,30,'Take a present to the baseball park!','Delivered! A new ball for the players!'],
  ['THE PARK','🌳',-530,-400,60,'Take a picnic to the big park!','Delivered! Picnic time in the park!'],
  ['THE LIBRARY','📚',520,640,50,'Take some books to the library!','Delivered! New books to read!'],
  ['THE MUSEUM','🦕',-440,-925,45,'Take a present to the science museum!','Delivered! The museum says thank you!']];
/* landmark hunt: name, emoji, x, z, look-at height, top height, ask, found */
const FG_HUNT=[['ZAKIM BRIDGE','🌉',-250,-1000,40,95,'Can you find the big bridge?','You found the Zakim Bridge! Cars drive across it.'],
  ['BUNKER HILL','🗼',-120,-1215,40,75,'Can you find the tall stone tower?','You found Bunker Hill Monument! It has lots and lots of stairs.'],
  ['STATE HOUSE','🏛️',-420,-560,30,60,'Can you find the gold dome?','You found the State House! Its dome is shiny gold.'],
  ['FENWAY PARK','⚾',-1250,165,10,30,'Can you find the baseball park?','You found Fenway Park! The Red Sox play baseball here.'],
  ['SCIENCE MUSEUM','🦕',-440,-925,20,45,'Can you find the science museum?','You found the Museum of Science! You can see dinosaurs inside.'],
  ['THE ZOO','🦒',-880,1130,8,20,'Can you find the zoo?','You found the zoo! Giraffes and zebras live here.'],
  ['CASTLE ISLAND','🏰',975,300,6,15,'Can you find the castle?','You found Castle Island! It is an old stone fort by the sea.'],
  ['CLOCK TOWER','🕰️',60,-560,120,190,'Can you find the clock tower?','You found the Custom House Tower! It has a big clock.'],
  ['CONTROL TOWER','📡',700,-830,90,115,'Can you find the airport tower?','You found the control tower! People there talk to the pilots.']];

/* ---------- spoken lines at the airport (teacher voice, calm like the theatre) ---------- */
const FG_TSAY={
  bags:'Time to check in! Put the bags on the belt.',
  bagBig:'Put the big suitcase on the belt.',
  bagSmall:'Put the small suitcase on the belt.',
  tryOther:'Try another one!',
  xray:'Security! Put a toy in the grey bin.',
  xrayNext:'Put another toy in the bin.',
  xrayEnd:'All the toys are safe. Great job!',
  spot:'Look out the big window! Let us find things.',
  look:'Not that one. Look again!',
  spotEnd:'Great spotting! You found everything.',
  wait:'We wait in our seat. Nice and calm.',
  in:'Smell the flower. Breathe in.',
  out:'Blow out the candle. Breathe out.',
  board:'Now boarding! Show your ticket.',
  beep:'Beep! Have a good flight.',
  walk:'Walk to the plane. Tap the feet.',
  aboard:'Welcome aboard! Find your seat.'
};
const FG_BAGC=[['#e53935','red','Put the red suitcase on the belt.'],['#1e88e5','blue','Put the blue suitcase on the belt.'],['#43a047','green','Put the green suitcase on the belt.'],
  ['#fdd835','yellow','Put the yellow suitcase on the belt.'],['#8e24aa','purple','Put the purple suitcase on the belt.']];
const FG_BAGN=['One bag!','Two bags!','Three bags!','Four bags!','Five bags! All checked in. Great job!'];
const FG_TOYS=[['🧸','It is a teddy bear!'],['🚗','It is a toy car!'],['🦆','It is a rubber duck!'],['🦖','It is a dinosaur!'],['⚽','It is a ball!'],['🚂','It is a toy train!']];
/* the five planes parked at Logan (world built by region.js): tail colour, word, ask, yes */
const FG_TAILS=[['#b3261f','red','Find the plane with the red tail!','Yes! That plane has a red tail!'],['#1f5fbf','blue','Find the plane with the blue tail!','Yes! That plane has a blue tail!'],
  ['#2e8b57','green','Find the plane with the green tail!','Yes! That plane has a green tail!'],['#d9821a','orange','Find the plane with the orange tail!','Yes! That plane has an orange tail!'],
  ['#6f2c91','purple','Find the plane with the purple tail!','Yes! That plane has a purple tail!'],['#f2c230','yellow','Find the plane with the yellow tail!','Yes! That plane has a yellow tail!']];
/* which planes out of the window have each tail colour (p0..p4 parked, taxi = towed, off = taking off) */
const FG_TAILID=[['p0','off'],['p1'],['p2'],['p3'],['p4'],['taxi']];
const FG_SPOTQ={
  small:{ask:'Which plane is small? Tap the little plane!',yes:'Yes! That plane is small!',e:'🛩️',c:'Find the little plane'},
  big:{ask:'Which plane is big? Tap a big plane!',yes:'Yes! That plane is big!',e:'✈️',c:'Find a big plane'},
  fuel:{ask:'Find the fuel truck! It gives the plane fuel.',yes:'Yes! The fuel truck!',e:'⛽',c:'Find the fuel truck'},
  bags:{ask:'Find the baggage cart! It carries the suitcases.',yes:'Yes! The baggage cart!',e:'🧳',c:'Find the baggage cart'},
  tug:{ask:'Find the little tug! It pulls the big plane.',yes:'Yes! The tug pulls the plane!',e:'🚜',c:'Find the little tug'},
  off:{ask:'Look! A plane is taking off! Tap it!',yes:'Yes! Up, up and away!',e:'🛫',c:'Tap the plane taking off'},
  count:{ask:'Let us count the parked planes. Tap each one!',yes:'',e:'🔢',c:'Count the parked planes'}
};
const FG_CNTN=['One!','Two!','Three!','Four!','Five planes! Great counting!'];

/* ---------- state ---------- */
const FG_GAMES=[['rings','🌈','Rings',1],['pop','🎈','Balloons',1],['drop','📦','Delivery',1],['hunt','🔎','Find it',1],
  ['bags','🧳','Bags',0],['xray','🧸','X-ray',0],['xspy','🔍','I Spy',0],['spot','🪟','Window',0],['wait','🪑','Board',0]];
const FG_SKY={rings:1,pop:1,drop:1,hunt:1};
const FG_HUB={x:1350,z:250};          /* open harbour water east of downtown: the rings and balloons play here */
const FG={on:null,t:0,q:[],n:0,ph:'',fr:0,floor:0,tx:0,tz:0,steer:0,wy:0,st:{},rv:null,capT:0,lock:false};
const FG3={};const FGV={a:new THREE.Vector3(),b:new THREE.Vector3(),c:new THREE.Vector3(),d:new THREE.Vector3()},FG_M=new THREE.Matrix4(),FG_Q=new THREE.Quaternion(),FG_S=new THREE.Vector3();
function fgEl(id){return document.getElementById(id);}
function fgLater(s,fn){FG.q.push({t:FG.t+s,fn});}
function fgTick(dt){FG.t+=dt;for(let i=0;i<FG.q.length;i++){const e=FG.q[i];if(e.t<=FG.t){FG.q.splice(i,1);i--;e.fn();if(!FG.on)return;}}}
/* say a line at most once every `gap` seconds (per key) */
function fgSayT(k,t,gap){if(FG.t-(FG.st[k]===undefined?-99:FG.st[k])<gap)return false;FG.st[k]=FG.t;say(t);return true;}
function fgCapNow(e,w,ms){const b=fgEl('fgCap');b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;clearTimeout(FG.capT);FG.capT=setTimeout(()=>{b.style.opacity=0;},ms||3400);}
const fgCap=capQueue(fgCapNow,1500,4);
function fgCnt(t){const c=fgEl('fgCnt');c.textContent=t;c.classList.toggle('hide',!t);}
function fgWrap(a){return Math.atan2(Math.sin(a),Math.cos(a));}
function fgLin(hex,col){return col.set(hex).convertSRGBToLinear();}

/* ---------- screen parts (built once) ---------- */
(function(){
  const css=`
#fgBtn{position:fixed;left:50%;bottom:14px;margin-left:-33px;width:66px;height:66px;border-radius:50%;background:#fff;font-size:34px;box-shadow:0 5px 0 #0003,0 8px 14px #0003;z-index:5;display:flex;align-items:center;justify-content:center}
#fgPB{position:fixed;left:14px;bottom:14px;padding:8px 18px;border-radius:26px;background:#ffd23f;font-weight:800;font-size:22px;box-shadow:0 5px 0 #0004;z-index:2}
#fgPick{position:fixed;inset:0;z-index:6;background:#0d1b44ee;display:flex;align-items:center;justify-content:center;padding:70px 10px 10px;overflow:auto}
#fgPick .w{display:flex;flex-direction:column;align-items:center;gap:6px}
#fgPick h3{margin:0;color:#fff;font-size:20px;line-height:1.2}
.fgrow{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
.fgrow button{width:clamp(72px,19vmin,108px);height:clamp(72px,19vmin,108px);border-radius:24px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 5px 0 #0004;font-weight:800;font-size:14px;line-height:1}
.fgrow button span{font-size:clamp(32px,9vmin,50px);line-height:1.15}.fgrow.a button{background:#e3f3ff}
.fgrow button:active,#fgEnd button:active,.fgbig:active{transform:translateY(4px)}
#fgPX{position:fixed;top:10px;right:10px;width:58px;height:58px;border-radius:50%;background:#fff;font-size:26px;box-shadow:0 5px 0 #0003;z-index:7}
#fgCap{position:fixed;top:66px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:5px 16px 5px 10px;border-radius:22px;background:rgba(255,255,255,.85);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 4px 12px #0004;z-index:8;pointer-events:none;transition:opacity .4s;max-width:calc(100% - 300px);width:max-content;opacity:0}
#fgCap span{font-size:30px;line-height:1}#fgCap b{font-size:clamp(16px,2.8vw,22px);line-height:1.1;color:#1d2440}
#fgX{position:fixed;left:10px;top:76px;width:58px;height:58px;border-radius:50%;background:#fff;color:#c62828;font-size:28px;font-weight:800;box-shadow:0 5px 0 #0003;z-index:8;display:flex;align-items:center;justify-content:center}
#fgCnt{position:fixed;left:10px;top:142px;padding:2px 14px;border-radius:18px;background:#fff;font-weight:800;font-size:22px;z-index:8;box-shadow:0 3px 0 #0003;pointer-events:none}
.fgbig{position:fixed;bottom:18px;width:86px;height:86px;border-radius:50%;background:#fff;font-size:46px;z-index:6;box-shadow:0 6px 0 #0004,0 8px 14px #0004;display:flex;align-items:center;justify-content:center;touch-action:manipulation}
#fgL{left:18px}#fgR{right:120px}#fgDrop{left:50%;margin-left:-43px}
.fgbig.go{background:#ffd23f;animation:fgPulse .9s ease-in-out infinite}.fgbig.dim{opacity:.55}
@keyframes fgPulse{50%{transform:scale(1.12)}}
#fgEnd{position:fixed;inset:0;z-index:8;background:#0d1b44b0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:66px 10px 10px}
#fgEnd .e{font-size:64px;line-height:1}#fgEnd .r{display:flex;gap:14px}
#fgEnd button{width:104px;height:104px;border-radius:26px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:15px;box-shadow:0 6px 0 #0004}#fgEnd button span{font-size:46px;line-height:1.1}
#fgAir{position:fixed;inset:0;z-index:6;background:linear-gradient(#cbe8ff,#f3ede2 55%,#e4dccd);overflow:hidden}
#fgScene{position:absolute;left:76px;right:8px;top:112px;bottom:0}
#fgWin{position:fixed;inset:0;z-index:6;pointer-events:none;border:16px solid #3b414d;border-bottom-width:30px;box-shadow:inset 0 0 0 4px #9aa3b0}
#fgWin::before{content:'';position:absolute;left:0;right:0;top:0;height:10px;background:#3b414d}
#fgTap{position:fixed;inset:0;z-index:6;touch-action:none}
.fgHalo{position:fixed;left:0;top:0;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;border:7px solid #ffd23f;box-shadow:0 0 22px #ffd23f;z-index:7;pointer-events:none}
.fgBadge{position:fixed;left:0;top:0;width:50px;height:50px;margin:-25px 0 0 -25px;border-radius:50%;background:#ffd23f;border:4px solid #fff;font-weight:800;font-size:28px;display:flex;align-items:center;justify-content:center;z-index:7;pointer-events:none;box-shadow:0 4px 8px #0005}
body.fgon #joy,body.fgon #auto,body.fgon #gear,body.fgon #dist,body.fgon #alt,body.fgon #fgBtn,body.fgair #mute{display:none!important}
body.fgsky #fgL,body.fgsky #fgR,body.fgsky #fgDrop{display:flex}
/* check-in */
.fgDesk{position:absolute;left:30%;right:0;top:0;height:42%;background:linear-gradient(#61708f,#3e4a66);border-radius:20px 0 0 0}
.fgAgent{position:absolute;left:52%;bottom:2%;font-size:13vmin;line-height:1}
.fgSign{position:absolute;left:5%;top:10%;padding:2px 12px;border-radius:10px;background:#1f5fbf;color:#fff;font-weight:800;font-size:3.6vmin}
.fgBelt{position:absolute;left:30%;right:0;top:42%;height:9%;background:repeating-linear-gradient(90deg,#2b2f36 0 18px,#434955 18px 36px);border-top:5px solid #9aa1ac}
.fgBelt.run{animation:fgBeltA .45s linear infinite}@keyframes fgBeltA{to{background-position:36px 0}}
.fgCurt{position:absolute;right:0;top:12%;width:9%;height:39%;background:repeating-linear-gradient(90deg,#1d2026 0 7px,#3a3f49 7px 11px);border-radius:10px 0 0 0;z-index:3}
.fgBag{position:absolute;transform:translate(-50%,-100%);border-radius:16%;box-shadow:inset 0 -9px 0 #0003,inset 7px 0 0 #fff3,0 6px 10px #0004;transition:left .7s ease,top .7s ease,opacity .5s;z-index:2;touch-action:manipulation}
.fgBag::before{content:'';position:absolute;left:30%;right:30%;top:-15%;height:16%;border:5px solid #333;border-bottom:0;border-radius:10px 10px 0 0}
.fgBag.big{width:21vmin;height:25vmin}.fgBag.small{width:12vmin;height:14vmin}
.fgBag i{position:absolute;left:58%;top:18%;font-style:normal;font-size:7vmin;transform:rotate(14deg)}
.fgBag.ride{transition:left 2.4s linear,opacity .5s}
.fgBag.wig{animation:fgWig .45s}.fgBag.glow{box-shadow:0 0 0 6px #ffd23f,0 0 24px #ffd23f}
@keyframes fgWig{25%{transform:translate(-56%,-100%) rotate(-6deg)}75%{transform:translate(-44%,-100%) rotate(6deg)}}
/* security */
.fgMon{position:absolute;right:2%;top:0;width:30%;height:46%;background:#0b1e3a;border:6px solid #3a3f4a;border-radius:14px;overflow:hidden;display:flex;align-items:center;justify-content:center}
.fgMon::after{content:'X-RAY';position:absolute;left:6px;top:2px;color:#7df9ff;font-weight:800;font-size:13px}
.fgXr{font-size:18vmin;line-height:1;filter:grayscale(1) invert(1) sepia(1) saturate(5) hue-rotate(150deg) brightness(1.1) drop-shadow(0 0 8px #7df9ff);opacity:0;transition:opacity .4s}
.fgMon.on .fgXr{opacity:1}.fgScan{position:absolute;left:0;right:0;top:-20%;height:18%;background:linear-gradient(transparent,#7df9ff99,transparent)}
.fgMon.on .fgScan{animation:fgScanA 1.1s linear 2}@keyframes fgScanA{to{top:105%}}
.fgBelt2{position:absolute;left:0;right:0;top:60%;height:6%;background:repeating-linear-gradient(90deg,#2b2f36 0 16px,#434955 16px 32px);border-top:4px solid #9aa1ac}
.fgMach{position:absolute;left:34%;width:28%;top:14%;height:46%;background:linear-gradient(#e2e6ec,#a9b1bd);border-radius:16px 16px 0 0;z-index:3;display:flex;justify-content:center}
.fgMach::after{content:'';position:absolute;left:12%;right:12%;bottom:0;height:52%;background:repeating-linear-gradient(90deg,#1d2026 0 7px,#3a3f49 7px 11px);border-radius:8px 8px 0 0}
.fgMach b{margin-top:6%;font-size:5vmin}
.fgBin{position:absolute;left:12%;top:60%;width:17vmin;height:7vmin;transform:translate(-50%,-100%);background:linear-gradient(#a2a9b3,#7c838d);border-radius:4px 4px 14px 14px;z-index:2;display:flex;justify-content:center;align-items:flex-end;font-size:9vmin;line-height:1;transition:left 1.6s ease-in-out}
.fgBin.fast{transition:none}
.fgToys{position:absolute;left:0;right:0;bottom:3%;display:flex;justify-content:center;gap:2.2vmin}
.fgToys button{width:14vmin;height:14vmin;border-radius:50%;background:#fff;font-size:9vmin;box-shadow:0 5px 0 #0003;display:flex;align-items:center;justify-content:center}
.fgToys button.gone{visibility:hidden}
/* waiting + boarding */
.fgView{position:absolute;left:3%;right:3%;top:0;height:50%;border:10px solid #4a5160;border-radius:18px;background:linear-gradient(#78c2f4,#d6eeff 64%,#8f969f 64%);overflow:hidden}
.fgView b{position:absolute;top:26%;left:5%;font-size:15vmin;line-height:1;animation:fgTaxi 16s linear infinite alternate}
@keyframes fgTaxi{to{left:72%}}
.fgSeats{position:absolute;left:0;right:0;bottom:2%;display:flex;justify-content:center;align-items:flex-end;font-size:12vmin;line-height:1;gap:1vmin}
.fgBub{position:absolute;left:50%;top:62%;width:15vmin;height:15vmin;margin:-7.5vmin 0 0 -7.5vmin;border-radius:50%;background:radial-gradient(circle at 35% 32%,#fff,#a8ecff 55%,#56b6ee);box-shadow:0 0 30px #a8ecff;transition:transform 3.6s ease-in-out,opacity .6s;opacity:0;z-index:2;display:flex;align-items:center;justify-content:center;font-size:7vmin}
.fgBub.on{opacity:.96}.fgBub.in{transform:scale(2.2)}
.fgTick{position:absolute;left:50%;top:58%;transform:translate(-50%,-50%);padding:1.5vmin 5vmin;border-radius:24px;background:#fff;font-size:12vmin;line-height:1;box-shadow:0 6px 0 #0004;z-index:3;animation:fgPulse 1s ease-in-out infinite}
.fgTick.ok{background:#35c46a;animation:none}
.fgBridge{position:absolute;inset:0;background:linear-gradient(#59606e,#3a404c);border-radius:14px;overflow:hidden}
.fgFloorJ{position:absolute;left:0;right:0;bottom:0;top:30%;background:linear-gradient(#6e4b8c,#9b73b8);clip-path:polygon(0 100%,100% 100%,60% 0,40% 0)}
.fgDoor{position:absolute;left:50%;top:6%;width:13vmin;height:26%;transform:translateX(-50%);background:#eef1f5;border:5px solid #c7ccd4;border-radius:40% 40% 10% 10%;display:flex;justify-content:center;align-items:flex-start;padding-top:6px;font-size:5vmin;line-height:1;transition:background .5s}
.fgDoor.open{background:#1d2440}
.fgKid{position:absolute;left:50%;top:94%;font-size:17vmin;line-height:1;transform:translate(-50%,-100%) scale(1);transform-origin:50% 100%;transition:top .6s ease,transform .6s ease,opacity .6s}
.fgFeet{position:absolute;right:3%;bottom:5%;width:20vmin;height:20vmin;border-radius:50%;background:#ffd23f;font-size:11vmin;box-shadow:0 6px 0 #0004;display:flex;align-items:center;justify-content:center;animation:fgPulse 1s ease-in-out infinite;z-index:3}
@media (orientation:portrait){
  #fgCap{top:214px;max-width:calc(100% - 24px)}#fgScene{left:0;right:0;top:282px}
  #fgDrop{bottom:122px}#fgR{right:112px}#fgL{left:14px}
  .fgFeet{right:50%;margin-right:-10vmin;bottom:4%}
  #fgBtn{bottom:190px;left:auto;right:16px;margin:0;width:64px;height:64px}
}
@media (orientation:landscape) and (max-height:430px){#fgCap{max-width:calc(100% - 320px)}#fgCap span{font-size:26px}}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const add=(html,par)=>{const d=document.createElement('div');d.innerHTML=html.trim();const e=d.firstChild;(par||document.body).appendChild(e);return e;};
  add('<button id="fgBtn" aria-label="Games">🎮</button>',$('hFly'));
  add('<button id="fgPB" aria-label="Games">🎮 Games</button>',$('pick'));
  const row=s=>FG_GAMES.filter(g=>g[3]===s).map(g=>'<button data-g="'+g[0]+'"><span>'+g[1]+'</span>'+g[2]+'</button>').join('');
  add('<div id="fgPick" class="hide"><div class="w"><h3>☁️ In the sky</h3><div class="fgrow">'+row(1)+'</div><h3>🧳 At the airport</h3><div class="fgrow a">'+row(0)+'</div></div><button id="fgPX" aria-label="Close">✖</button></div>');
  add('<div id="fgAir" class="hide"><div id="fgScene"></div></div>');
  add('<div id="fgWin" class="hide"></div>');add('<div id="fgTap" class="hide"></div>');add('<div id="fgMarks"></div>');
  add('<button class="fgbig hide" id="fgL" aria-label="Left">⬅️</button>');add('<button class="fgbig hide" id="fgR" aria-label="Right">➡️</button>');add('<button class="fgbig hide" id="fgDrop" aria-label="Drop the box">📦</button>');
  add('<div id="fgCap"></div>');add('<button id="fgX" class="hide" aria-label="Stop the game">✖</button>');add('<div id="fgCnt" class="hide"></div>');
  add('<div id="fgEnd" class="hide"><div class="e">🎉</div><div class="r"><button data-a="again"><span>🔁</span>Again</button><button data-a="games"><span>🎮</span>Games</button><button data-a="fly"><span>✈️</span>Fly</button></div></div>');
  fgEl('fgBtn').onclick=()=>{audioInit();fgPickOpen();};fgEl('fgPB').onclick=()=>{audioInit();fgPickOpen();};
  fgEl('fgPX').onclick=()=>fgPickClose();
  fgEl('fgPick').addEventListener('click',e=>{const b=e.target.closest('button[data-g]');if(b)fgStart(b.dataset.g);});
  fgEl('fgX').onclick=()=>fgExit();
  fgEl('fgEnd').addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const k=FG.on||FG.last,a=b.dataset.a;
    if(a==='again'){fgStop();fgStart(k);}else if(a==='games'){fgExit();fgPickOpen();}else{if(FG_SKY[k]||F.phase==='fly')fgExit();else{fgStop();startFlight();}}});
  fgEl('fgL').addEventListener('pointerdown',e=>{e.preventDefault();fgTurnTap(1);});fgEl('fgR').addEventListener('pointerdown',e=>{e.preventDefault();fgTurnTap(-1);});
  fgEl('fgDrop').addEventListener('pointerdown',e=>{e.preventDefault();fgDropTap();});
  fgEl('fgTap').addEventListener('pointerdown',e=>{if(FG.on==='spot')fgSpotTap(e.clientX,e.clientY);});
  canvas.addEventListener('pointerdown',e=>{if(mode!=='fly')return;if(FG.on==='pop')fgPopTap(e.clientX,e.clientY);else if(FG.on==='hunt')fgHuntTap(e.clientX,e.clientY);});
  /* the camera button would switch to the cockpit: games stay in the outside view */
  $('camb').addEventListener('click',e=>{if(FG.on){e.stopImmediatePropagation();e.preventDefault();}},true);
  if(typeof keyTap!=='undefined'){const o=keyTap.Enter;keyTap.Enter=()=>{if(FG.on||!fgEl('fgPick').classList.contains('hide'))return;if(o)o();};}
})();
function fgPickOpen(){fgEl('fgPick').classList.remove('hide');}
function fgPickClose(){fgEl('fgPick').classList.add('hide');}

/* ---------- 3D props (built the first time a game starts, then reused) ---------- */
function fgBuild3(){if(FG3.ok)return;FG3.ok=1;
  const tg=new THREE.TorusGeometry(1,.075,10,48),dg=new THREE.CircleGeometry(.93,36);FG3.rings=[];
  for(let i=0;i<4;i++){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0xff0000,transparent:true,opacity:.95,fog:false}),dm=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.14,side:THREE.DoubleSide,depthWrite:false,fog:false});
    g.add(new THREE.Mesh(tg,m));g.add(new THREE.Mesh(dg,dm));g.visible=false;world.add(g);FG3.rings.push({g,m,dm,k:-1,pop:0});}
  {const s=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.46:1,a=i/10*Math.PI*2,x=Math.sin(a)*r,y=Math.cos(a)*r;if(i)s.lineTo(x,y);else s.moveTo(x,y);}s.closePath();
    const sg=new THREE.ExtrudeGeometry(s,{depth:.32,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:1});sg.center();
    FG3.star=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:C('#ffd23f'),fog:false}));FG3.star.visible=false;world.add(FG3.star);}
  {const bg=new THREE.SphereGeometry(1,18,14);bg.scale(1,1.18,1);FG3.bal=new THREE.InstancedMesh(bg,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.3,metalness:.05,emissive:0x222222}),8);
    const sg=new THREE.CylinderGeometry(.04,.04,1,4);sg.translate(0,-.5,0);FG3.str=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({color:0x555555}),8);
    const col=new THREE.Color(1,1,1);for(let i=0;i<8;i++){FG_M.makeScale(0,0,0);FG3.bal.setMatrixAt(i,FG_M);FG3.str.setMatrixAt(i,FG_M);FG3.bal.setColorAt(i,col);}
    [FG3.bal,FG3.str].forEach(m=>{m.frustumCulled=false;m.visible=false;world.add(m);});
    const pg=new THREE.TetrahedronGeometry(1.6);FG3.pop=new THREE.InstancedMesh(pg,new THREE.MeshBasicMaterial({color:0xffffff,fog:false}),40);FG3.pop.frustumCulled=false;FG3.pop.visible=false;
    for(let i=0;i<40;i++){FG_M.makeScale(0,0,0);FG3.pop.setMatrixAt(i,FG_M);FG3.pop.setColorAt(i,col);}world.add(FG3.pop);FG3.pp=new Float32Array(40*7);
    FG3.halo=new THREE.Mesh(new THREE.TorusGeometry(1,.06,8,40),new THREE.MeshBasicMaterial({color:C('#fff27a'),transparent:true,opacity:.9,fog:false,depthWrite:false}));FG3.halo.visible=false;world.add(FG3.halo);}
  /* parcels: a box with a bow under a striped parachute */
  FG3.par=[];for(let i=0;i<2;i++){const g=new THREE.Group(),bx=M('#b07a42'),rb=M('#e53935');box(5,5,5,bx,0,0,0,g);box(5.2,5.2,1,rb,0,0,0,g);box(1,5.2,5.2,rb,0,0,0,g);
    const ch=new THREE.Group();ch.position.y=13;g.add(ch);const dome=new THREE.Mesh(new THREE.SphereGeometry(9,16,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:C(i?'#1e88e5':'#ff5a5f'),roughness:.6,side:THREE.DoubleSide}));ch.add(dome);
    [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(q=>{const l=cyl(.08,.08,13.5,M('#eeeeee'),q[0]*4.6,-6.5,q[1]*4.6,ch,4);l.rotation.z=-q[0]*.3;l.rotation.x=q[1]*.3;});
    g.visible=false;world.add(g);FG3.par.push({g,ch,on:false,y:0,vy:0,land:0});}
  /* guide beacon + name sign + glowing ring on the ground */
  FG3.bc=new THREE.Mesh(new THREE.CylinderGeometry(12,12,1400,16,1,true),new THREE.MeshBasicMaterial({color:C('#ffd23f'),transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false,fog:false}));FG3.bc.visible=false;world.add(FG3.bc);
  FG3.lb=new THREE.Sprite(new THREE.SpriteMaterial({fog:false,depthWrite:false,transparent:true}));FG3.lb.visible=false;world.add(FG3.lb);
  FG3.gr=new THREE.Mesh(new THREE.RingGeometry(34,46,40),new THREE.MeshBasicMaterial({color:C('#ffd23f'),transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false,fog:false}));FG3.gr.rotation.x=-Math.PI/2;FG3.gr.visible=false;world.add(FG3.gr);
  FG3.lbTex={};FG3.tmpC=new THREE.Color();FG3.white=new THREE.Color(1,1,1);
}
function fgBeacon(x,z,name,col,ground){const B=FG3.bc;B.material.color.copy(C(col));B.position.set(x,700,z);B.visible=true;
  let t=FG3.lbTex[name];if(!t)t=FG3.lbTex[name]=signTex(name,'#1d2440',col);FG3.lb.material.map=t;FG3.lb.material.needsUpdate=true;FG3.lb.scale.set(300,75,1);FG3.lb.position.set(x,(ground||0)+260,z);FG3.lb.visible=true;
  FG3.gr.position.set(x,(ground||0)+2,z);FG3.gr.material.color.copy(C(col));FG3.gr.visible=true;}
function fgBeaconOff(){if(!FG3.ok)return;FG3.bc.visible=FG3.lb.visible=FG3.gr.visible=false;}
function fgHide3(){if(!FG3.ok)return;FG3.rings.forEach(r=>{r.g.visible=false;r.pop=0;});FG3.star.visible=false;FG3.bal.visible=FG3.str.visible=FG3.pop.visible=false;FG3.halo.visible=false;
  FG3.par.forEach(p=>{p.on=false;p.g.visible=false;});fgBeaconOff();if(FG3.sp)FG3.sp.all.forEach(a=>a.o.visible=false);}

/* ---------- flying in a game: the lever sets the height, the plane steers itself ---------- */
function fgBand(){return ACS[F.type].heli?[35,170]:[55,240];}
function fgSpeed(){const S=ACS[F.type];return S.heli?40:Math.min(S.vmax*.5,62);}
function fgPyY(){return F.alt+ACS[F.type].gh;}
function fgFloorAt(x,z){let h=hillH(x,z);for(let i=0;i<BLD.length;i++){const b=BLD[i],r=Math.max(b[2],b[3])+70,dx=x-b[0],dz=z-b[1];if(dx*dx+dz*dz<r*r&&b[5]>h)h=b[5];}
  for(let i=0;i<FG_HUNT.length;i++){const q=FG_HUNT[i],dx=x-q[2],dz=z-q[3];if(dx*dx+dz*dz<9000&&q[5]>h)h=q[5];}return h;}
function fgPlace(x,z,yaw){const b=fgBand(),S=ACS[F.type];Object.assign(F,{x,z,yaw,alt:(b[0]+b[1])/2,vy:0,v:fgSpeed(),pitch:0,roll:0,onG:false,flew:true,done:false,brake:false,gear:0,gt:0,rpm:1});
  levF.set(.5);FG.floor=Math.max(fgFloorAt(x,z),0);PL.visible=true;cam.position.set(x-Math.sin(yaw)*S.cb,F.alt+S.cu+6,z-Math.cos(yaw)*S.cb);}
function fgFlyStep(dt){
  const S=ACS[F.type],heli=!!S.heli,v=fgSpeed();
  const want=FG.steer?FG.wy:Math.atan2(FG.tx-F.x,FG.tz-F.z),dy=fgWrap(want-F.yaw),rate=heli?.75:.5,turn=clamp(dy,-rate*dt,rate*dt);F.yaw+=turn;
  if(((FG.fr=(FG.fr+1)|0)%6)===0)FG.floor=Math.max(fgFloorAt(F.x,F.z),fgFloorAt(F.x+Math.sin(F.yaw)*v*2.5,F.z+Math.cos(F.yaw)*v*2.5));
  const b=fgBand();let wa=b[0]+(b[1]-b[0])*levF.v;wa=Math.max(wa,FG.floor+24);
  const vm=heli?16:22,vyT=clamp((wa-F.alt)*.8,-vm,vm);F.vy+=(vyT-F.vy)*Math.min(1,dt*2.5);F.alt+=F.vy*dt;if(F.alt<FG.floor+10)F.alt=FG.floor+10;
  F.v+=(v-F.v)*Math.min(1,dt*1.5);const fx=Math.sin(F.yaw),fz=Math.cos(F.yaw);F.x+=fx*F.v*dt;F.z+=fz*F.v*dt;
  const yr=turn/Math.max(dt,1e-4);F.roll+=(clamp(-yr*(heli?.4:1.1),heli?-.22:-.5,heli?.22:.5)-F.roll)*Math.min(1,dt*3);
  F.pitch+=((heli?-.1:clamp(F.vy/Math.max(F.v,1),-.3,.3))-F.pitch)*Math.min(1,dt*3);F.onG=false;
  PL.position.set(F.x,F.alt+S.gh,F.z);PL.rotation.set(-F.pitch,F.yaw,F.roll);const u=PL.userData;
  if(u.gear){u.gear.visible=false;}const pr=u.props||[];for(let i=0;i<pr.length;i++)pr[i].rotation.z+=dt*45;
  if(heli){u.rotor.rotation.y+=dt*30;u.trotor.rotation.x+=dt*50;engine(.05,500,.016,110);}else if(F.type==='prop')engine(.04,700,.05,100);else engine(.06,1200,.02,320);
  /* camera: chase, or watching a falling parcel */
  const P=FG.camP;
  if(P){FGV.a.set(P.x+Math.sin(FG.t*.3)*38,P.y+16,P.z+Math.cos(FG.t*.3)*38);cam.position.lerp(FGV.a,1-Math.exp(-dt*2.2));cam.lookAt(P.x,P.y-2,P.z);}
  else{FGV.a.set(PL.position.x-fx*S.cb,PL.position.y+S.cu,PL.position.z-fz*S.cb);if(cam.position.distanceTo(FGV.a)>400)cam.position.copy(FGV.a);else cam.position.lerp(FGV.a,1-Math.exp(-dt*4));
    cam.lookAt(PL.position.x+fx*S.cb*.5,PL.position.y+S.cu*.2,PL.position.z+fz*S.cb*.5);}
  if((FG.fr&3)===0){const ax=FG.tx-F.x,az=FG.tz-F.z,ang=Math.atan2(-(ax*fz-az*fx),ax*fx+az*fz),ar=$('arrow');ar.style.transform='rotate('+(-ang)+'rad)';ar.style.opacity=FG.ph==='done'?0:1;}
  sunFollow(F.x,0,F.z,F.alt<60?240:520);
}

/* ---------- start / stop / leave ---------- */
function fgStart(k){if(!k)return;if(k==='xspy'){fgPickClose();if(typeof xsOpen==='function')xsOpen();return;}audioInit();fgPickClose();if(FG.on)fgStop();FGL.mv=null;fgBuild3();const sky=!!FG_SKY[k];
  if(sky&&F.phase!=='fly')startFlight();
  if(!FG.rv)FG.rv=RINGS.map(r=>r.g.visible);
  try{msg.flush();}catch(e){}$('msg').style.opacity=0;$('again').classList.add('hide');
  FG.on=k;FG.last=k;FG.t=0;FG.q.length=0;FG.n=0;FG.ph='';FG.st={};FG.steer=0;FG.camP=null;FG.lock=false;
  fgEl('fgEnd').classList.add('hide');fgEl('fgX').classList.remove('hide');fgCnt('');
  if(sky){document.body.classList.add('fgon');RINGS.forEach(r=>r.g.visible=false);beacon.visible=blabel.visible=false;setFlyView('chase');$('hFly').classList.remove('hide');$('pick').classList.add('hide');}
  else{document.body.classList.add('fgair');$('pick').classList.add('hide');$('hFly').classList.add('hide');if(PL)PL.visible=false;engine(0,200,0,40);}
  if(typeof camDip==='function')camDip();
  ({rings:fgRingsStart,pop:fgPopStart,drop:fgDropStart,hunt:fgHuntStart,bags:fgBagsStart,xray:fgXrayStart,spot:fgSpotStart,wait:fgWaitStart,park:fgParkStart,food:fgFoodStart})[k]();}
/* clears everything a game made: objects, buttons, scheduled steps, captions. Safe to call any time. */
function fgStop(reset){FGL.mv=null;FG.loopAsk=0;FG.hubSaid=0;fgEl('fgAir').className='hide';if(reset){FG.nwOn=false;FG.nwAt=0;fgEl('fgNw').classList.add('hide');}$('fgLoop').classList.remove('go');if(reset){FG.rv=null;fgSmokeClear();document.body.classList.remove('fgbi');FGL.fr=0;}const was=FG.on;if(was==='spot'){F.view='chase';cam.zoom=1;cam.updateProjectionMatrix();}FG.on=null;FG.q.length=0;FG.ph='';FG.camP=null;FG.steer=0;fgHide3();
  document.body.classList.remove('fgon','fgair','fgsky');['fgEnd','fgX','fgCnt','fgAir','fgWin','fgTap','fgL','fgR','fgDrop','fgPick'].forEach(id=>fgEl(id).classList.add('hide'));
  ['fgL','fgR','fgDrop'].forEach(id=>fgEl(id).classList.remove('go','dim'));fgEl('fgMarks').innerHTML='';fgEl('fgScene').innerHTML='';fgEl('fgScene').className='';
  fgCap.flush();clearTimeout(FG.capT);fgEl('fgCap').style.opacity=0;if(was)$('arrow').style.opacity=1;return was;}
/* the ✖ button: back to normal flying (or the aircraft pick screen when no flight has started) */
function fgExit(){const rv=FG.rv;fgStop();FG.rv=null;if(mode!=='fly')return;if(typeof camDip==='function')camDip();if(FG.nwOn){fgNwOffer(true);return;}
  if(F.phase==='fly'){$('hFly').classList.remove('hide');if(rv)RINGS.forEach((r,i)=>{r.g.visible=!!rv[i]&&i>=F.wi;});beacon.visible=blabel.visible=true;F.done=false;respawn();levF.set(.7);msg('✈️ Back on course!',2500);}
  else openPicker();}
function fgEnd(){if(!FG.on)return;FG.ph='done';fgEl('fgEnd').classList.remove('hide');['fgL','fgR','fgDrop'].forEach(id=>fgEl(id).classList.add('hide'));}
function fgCheer(n){addStar(n);snd.fanfare();confetti();}
/* called from updFly every step; true = the game drew this frame */
const FG_UPD={rings:dt=>fgRingsUpd(dt),pop:dt=>fgPopUpd(dt),drop:dt=>fgDropUpd(dt),hunt:dt=>fgHuntUpd(dt)};
function fgUpd(dt){if(F.type==='bi'){fgScarf();if((FGL.fr=(FGL.fr+1)|0)%8===0){const on=F.phase==='fly'&&FG.on!=='drop'&&(!FG.on||!!FG_SKY[FG.on]);if(document.body.classList.contains('fgbi')!==on)document.body.classList.toggle('fgbi',on);}}
  else if(FGL.fr!==-1){FGL.fr=-1;document.body.classList.remove('fgbi');}
  fgSmokeUpd(dt);fgNwWatch();
  if(FGL.mv){if(FG.on){fgTick(dt);if(FG_SKY[FG.on])fgAnim(dt);}if(FGL.mv)fgMvStep(dt);return true;}
  if(!FG.on)return false;fgTick(dt);if(!FG.on)return false;const k=FG.on;
  if(FG_SKY[k]){if(FG.ph==='done'){FG.steer=1;FG.wy=F.yaw+.12;}fgFlyStep(dt);if(FG.ph!=='done')FG_UPD[k](dt);fgAnim(dt);}
  else if(k==='spot')fgSpotUpd(dt);
  else{engine(0,200,0,40);}
  return true;}
/* little effects that run in every sky game */
function fgAnim(dt){
  for(let i=0;i<4;i++){const r=FG3.rings[i];if(r.pop>0){r.pop+=dt;const k=r.pop/.6;r.g.scale.setScalar(FG.R*(1+k*1.2));r.m.opacity=.95*Math.max(0,1-k);r.dm.opacity=.14*Math.max(0,1-k);if(k>=1){r.pop=0;r.g.visible=false;}}}
  if(FG3.pop.visible){const p=FG3.pp;let any=false;for(let i=0;i<40;i++){const o=i*7;if(p[o+6]>0){any=true;p[o+6]-=dt;p[o+3]*=1-dt*.9;p[o+5]*=1-dt*.9;p[o+4]-=dt*18;p[o]+=p[o+3]*dt;p[o+1]+=p[o+4]*dt;p[o+2]+=p[o+5]*dt;
        const s=Math.max(0,Math.min(1,p[o+6]*1.6));FG_Q.setFromAxisAngle(FGV.d.set(0,1,0),p[o+6]*9+i);FG_S.set(s,s,s);FGV.c.set(p[o],p[o+1],p[o+2]);FG_M.compose(FGV.c,FG_Q,FG_S);FG3.pop.setMatrixAt(i,FG_M);}
      else if(p[o+6]>-1){p[o+6]=-2;FG_M.makeScale(0,0,0);FG3.pop.setMatrixAt(i,FG_M);}}
    FG3.pop.instanceMatrix.needsUpdate=true;if(!any)FG3.pop.visible=false;}
  for(let i=0;i<2;i++){const q=FG3.par[i];if(!q.on)continue;const g=q.g;
    if(q.land>0){q.land-=dt;q.ch.scale.y=Math.max(.05,q.ch.scale.y-dt*1.5);if(q.land<=0){q.on=false;g.visible=false;}continue;}
    q.vy=Math.max(q.vy-dt*20,-15);g.position.y+=q.vy*dt;g.position.x+=(q.tx-g.position.x)*Math.min(1,dt*.55);g.position.z+=(q.tz-g.position.z)*Math.min(1,dt*.55);g.rotation.y+=dt*.6;g.rotation.z=Math.sin(FG.t*2+i)*.08;
    q.ch.scale.setScalar(Math.min(1,q.ch.scale.x+dt*2));const gy=q.gy+3;if(g.position.y<=gy){g.position.y=gy;q.land=2.2;fgDelivered();}}
}
function fgBurst(x,y,z,hex){const p=FG3.pp,col=fgLin(hex,FG3.tmpC);let k=0;for(let i=0;i<40&&k<14;i++){const o=i*7;if(p[o+6]>0)continue;k++;
    const a=Math.random()*6.283,e=Math.random()*2-1,s=18+Math.random()*16;p[o]=x;p[o+1]=y;p[o+2]=z;p[o+3]=Math.cos(a)*s*Math.sqrt(1-e*e);p[o+4]=e*s+6;p[o+5]=Math.sin(a)*s*Math.sqrt(1-e*e);p[o+6]=.9+Math.random()*.4;FG3.pop.setColorAt(i,i%3?col:FG3.white);}
  FG3.pop.instanceColor.needsUpdate=true;FG3.pop.visible=true;}

/* =========================== 1. Rainbow rings =========================== */
function fgRingsStart(){const S=ACS[F.type];FG.R=S.heli?22:F.type==='liner'?34:F.type==='jet'?28:25;const v=fgSpeed(),sp=v*8.5;
  let x=FG_HUB.x+500,z=FG_HUB.z+750,h=Math.atan2(FG_HUB.x-x,FG_HUB.z-z);fgPlace(x,z,h);
  const fr=[.5,.85,.2,.75,.5,.15,.85,.3,.8,.5],b=fgBand();FG.P=[];
  for(let i=0;i<10;i++){const d=fgWrap(Math.atan2(FG_HUB.x-x,FG_HUB.z-z)-h),far=Math.hypot(FG_HUB.x-x,FG_HUB.z-z)>600;h+=far?clamp(d,-.6,.6):rnd(-.5,.5);
    const nx=x+Math.sin(h)*sp*(i?1:.8),nz=z+Math.cos(h)*sp*(i?1:.8);FG.P.push({x:nx,y:Math.max(b[0]+(b[1]-b[0])*fr[i],fgFloorAt(nx,nz)+FG.R+20),z:nz,nx:0,nz:1,tries:0});x=nx;z=nz;}
  FG.i=0;FG.hint=-1;fgRingNext();fgCnt('🌈 0/10');say(FG_SAY.rings);fgCap('🌈','Fly through the rings!',5000);fgCap('⬆️⬇️','Lever up = up. Lever down = down.',4200);}
function fgRingSet(k){const r=FG3.rings[k%4],p=FG.P[k];if(!p){r.g.visible=false;return;}r.k=k;r.pop=0;r.g.visible=true;r.g.position.set(p.x,p.y,p.z);r.g.scale.setScalar(FG.R);fgLin(FG_RING[k][0],r.m.color);r.m.opacity=.95;r.dm.opacity=k===FG.i?.2:.08;
  r.g.lookAt(FGV.b.set(p.x+p.nx,p.y,p.z+p.nz));}
function fgRingNext(){const p=FG.P[FG.i],dx=p.x-F.x,dz=p.z-F.z,l=Math.hypot(dx,dz)||1;p.nx=dx/l;p.nz=dz/l;
  for(let k=FG.i+1;k<Math.min(10,FG.i+3);k++){const q=FG.P[k],o=FG.P[k-1],ex=q.x-o.x,ez=q.z-o.z,m=Math.hypot(ex,ez)||1;q.nx=ex/m;q.nz=ez/m;}
  for(let k=FG.i;k<Math.min(10,FG.i+3);k++)fgRingSet(k);}
function fgRingsUpd(dt){const v=fgSpeed(),py=fgPyY();if(FG.loopAsk){FG.tx=F.x+Math.sin(F.yaw)*600;FG.tz=F.z+Math.cos(F.yaw)*600;return;}
  if(FG.ph==='star'){const s=FG3.star;s.position.y+=(py-s.position.y)*Math.min(1,dt*1.2);s.rotation.y+=dt*2.2;FG.tx=s.position.x;FG.tz=s.position.z;
    if(s.position.distanceTo(PL.position)<FG.R+10){s.visible=false;FG.ph='fin';say(FG_SAY.starGot);fgCap('🌟','You caught the star!',5000);fgCheer(3);fgBurst(s.position.x,s.position.y,s.position.z,'#ffd23f');fgLater(4.5,fgEnd);}return;}
  if(FG.ph==='fin')return;
  const p=FG.P[FG.i];FG.tx=p.x+p.nx*30;FG.tz=p.z+p.nz*30;
  const s=(F.x-p.x)*p.nx+(F.z-p.z)*p.nz,dv=p.y-py;
  /* a gentle pull for the last stretch, stronger after a miss */
  if(s>-v*1.7&&s<0&&Math.abs(dv)<FG.R*(p.tries?4:1.8))F.alt+=clamp(dv*dt*1.8,-14*dt,14*dt);
  if(FG.hint!==FG.i&&s>-v*5&&s<-v*1.7){if(dv>FG.R*.7){FG.hint=FG.i;say(FG_SAY.up);fgCap('⬆️','Up! Push the lever up!',3000);}else if(dv<-FG.R*.7){FG.hint=FG.i;say(FG_SAY.down);fgCap('⬇️','Down! Pull the lever down!',3000);}}
  if(s<0)return;
  const lat=Math.abs((F.x-p.x)*p.nz-(F.z-p.z)*p.nx);
  if(Math.hypot(lat,dv)<FG.R*1.1){const R=FG_RING[FG.i],r=FG3.rings[FG.i%4];r.pop=.001;say(R[3]);fgCap(R[1],R[2],2600);addStar(1);snd.ding();tone(520+FG.i*70,.25,'triangle',.14,.12);
    FG.i++;fgCnt('🌈 '+FG.i+'/10');
    if(FG.i>=10){FG.ph='star';const st=FG3.star,fx=Math.sin(F.yaw),fz=Math.cos(F.yaw);st.position.set(F.x+fx*v*7,py,F.z+fz*v*7);st.scale.setScalar(FG.R*.9);st.visible=true;fgLater(1.6,()=>{say(FG_SAY.star);fgCap('⭐','Catch the big star!',4000);});}
    else if(F.type==='bi'&&FG.i===5&&!FG.loopAsk){FG.loopAsk=1;for(let k=0;k<4;k++)if(!FG3.rings[k].pop)FG3.rings[k].g.visible=false;
      fgLater(1.8,()=>{if(FG.loopAsk!==1)return;say(FG_SAY.loopRing);fgCap('🔄','Tap the Loop button!',4000);$('fgLoop').classList.add('go');});fgLater(15,()=>{if(FG.loopAsk===1)fgMvTap('loop');});}
    else fgRingNext();}
  else{p.tries++;const fx=Math.sin(F.yaw),fz=Math.cos(F.yaw);p.x=F.x+fx*v*7;p.z=F.z+fz*v*7;if(p.tries>=2)p.y=py;FG.hint=-1;say(FG_SAY.again);fgCap('🔁','Almost! Try again!',2600);
    for(let k=FG.i+1;k<10;k++){const q=FG.P[k];q.x+=fx*v*7;q.z+=fz*v*7;}fgRingNext();}}

/* =========================== 2. Balloon pop =========================== */
function fgPopStart(){fgPlace(FG_HUB.x-650,FG_HUB.z-600,Math.atan2(650,600));FG.B=[];FG.want=null;FG.tap=null;FG.tg=null;FG.miss=0;FG.hint=null;FG.ci=(Math.random()*6)|0;
  for(let i=0;i<8;i++){const b={i,x:0,y:0,z:0,r:10,c:0,big:false,alive:false};FG.B.push(b);if(i<7)fgBalSpawn(b,i);}
  FG3.bal.visible=FG3.str.visible=true;fgCnt('🎈 0/8');say(FG_SAY.pop);fgCap('🎈','Fly into the balloons!',4500);fgCap('👆','Tap a balloon to fly to it',4000);}
function fgBalSpawn(b,k){const v=fgSpeed(),bd=fgBand(),dh=Math.hypot(FG_HUB.x-F.x,FG_HUB.z-F.z);let a=F.yaw+rnd(-.75,.75);
  if(dh>700)a=Math.atan2(FG_HUB.x-F.x,FG_HUB.z-F.z)+rnd(-.5,.5);
  const d=k===undefined?rnd(v*5,v*9):v*(3+k*1.1);b.x=F.x+Math.sin(a)*d;b.z=F.z+Math.cos(a)*d;b.big=Math.random()<.5;b.r=b.big?12:6.5;
  b.y=Math.max(bd[0]+(bd[1]-bd[0])*[.15,.5,.85][(Math.random()*3)|0],fgFloorAt(b.x,b.z)+30);b.c=FG.ci++%6;b.alive=true;FG3.bal.setColorAt(b.i,fgLin(FG_BAL[b.c][0],FG3.tmpC));FG3.bal.instanceColor.needsUpdate=true;}
function fgBalOk(b){const w=FG.want;if(!w)return true;return w.k==='c'?b.c===w.c:w.k==='big'?b.big:!b.big;}
function fgPopPick(){const fx=Math.sin(F.yaw),fz=Math.cos(F.yaw);let best=null,bs=1e9;
  if(FG.tap&&FG.tap.alive)return FG.tap;FG.tap=null;
  for(let pass=0;pass<2&&!best;pass++)for(const b of FG.B){if(!b.alive||(pass===0&&!fgBalOk(b)))continue;const dx=b.x-F.x,dz=b.z-F.z,d=Math.hypot(dx,dz),c=(dx*fx+dz*fz)/(d||1),sc=d*(c>.2?1:3);if(sc<bs){bs=sc;best=b;}}
  return best;}
function fgPopUpd(dt){const v=fgSpeed(),py=fgPyY(),fx=Math.sin(F.yaw),fz=Math.cos(F.yaw);
  if(((FG.fr)&7)===0||!FG.tg||!FG.tg.alive)FG.tg=fgPopPick();const T=FG.tg;
  if(T){FG.tx=T.x;FG.tz=T.z;const hd=Math.hypot(T.x-F.x,T.z-F.z),dv=T.y-py;
    if(hd<v*1.9&&(Math.abs(dv)<T.r*2.8||FG.miss>=2))T.y+=clamp(py-T.y,-20*dt,20*dt);
    if(FG.hint!==T&&hd<v*4.5&&hd>v*2){if(dv>T.r+10){FG.hint=T;fgSayT('ud',FG_SAY.up,4);fgCap('⬆️','Up! Push the lever up!',2600);}else if(dv<-T.r-10){FG.hint=T;fgSayT('ud',FG_SAY.down,4);fgCap('⬇️','Down! Pull the lever down!',2600);}}
    const H=FG3.halo;H.visible=true;H.position.set(T.x,T.y+Math.sin(FG.t*1.3+T.i)*2,T.z);H.scale.setScalar(T.r*1.75+Math.sin(FG.t*6)*1.2);H.lookAt(cam.position);}
  else FG3.halo.visible=false;
  const cr=ACS[F.type].heli?7:F.type==='liner'?13:10;
  for(const b of FG.B){if(!b.alive)continue;const by=b.y+Math.sin(FG.t*1.3+b.i)*2,dx=b.x-F.x,dz=b.z-F.z;
    if(Math.hypot(dx,by-py,dz)<b.r+cr){fgPopIt(b,by);continue;}
    if(dx*fx+dz*fz<-80&&dx*dx+dz*dz>90000){if(b===T)FG.miss++;fgBalSpawn(b);}}
  for(const b of FG.B){if(b.alive){FGV.c.set(b.x,b.y+Math.sin(FG.t*1.3+b.i)*2,b.z);FG_Q.setFromAxisAngle(FGV.d.set(0,0,1),Math.sin(FG.t*.9+b.i)*.12);FG_S.set(b.r,b.r,b.r);FG_M.compose(FGV.c,FG_Q,FG_S);FG3.bal.setMatrixAt(b.i,FG_M);
      FGV.c.y-=b.r*1.15;FG_S.set(1,b.r*2.4,1);FG_M.compose(FGV.c,FG_Q,FG_S);FG3.str.setMatrixAt(b.i,FG_M);}
    else{FG_M.makeScale(0,0,0);FG3.bal.setMatrixAt(b.i,FG_M);FG3.str.setMatrixAt(b.i,FG_M);}}
  FG3.bal.instanceMatrix.needsUpdate=true;FG3.str.instanceMatrix.needsUpdate=true;}
function fgPopIt(b,by){b.alive=false;if(FG.ph==='fin'||FG.ph==='done'){fgBurst(b.x,by,b.z,FG_BAL[b.c][0]);puff(.55,.18,2400);return;}if(FG.tap===b)FG.tap=null;FG.miss=0;FG.n++;const n=FG.n,W=FG.want,ok=W&&fgBalOk(b);
  fgBurst(b.x,by,b.z,FG_BAL[b.c][0]);puff(.55,.18,2400);tone(1250,.08,'square',.1);tone(700,.18,'sine',.16,.05);confetti();addStar(1);fgCnt('🎈 '+n+'/8');
  if(ok){FG.want=null;const t=W.k==='c'?FG_BAL[W.c][3]:W.k==='big'?FG_SAY.bigYes:FG_SAY.smallYes;say(t);fgCap(W.k==='c'?FG_BAL[W.c][4]:'🎈',W.k==='c'?'Yes! '+FG_BAL[W.c][1]+'!':W.k==='big'?'Yes! A big one!':'Yes! A small one!',2600);snd.ding();}
  else if(n<8){say(FG_POPN[n-1]);fgCap('🎈','Pop! '+n,2000);}
  if(n>=8){FG.ph='fin';FG3.halo.visible=false;fgLater(ok?2.2:.3,()=>{say(FG_SAY.popEnd);fgCap('🎉','8 balloons! Hooray!',5000);fgCheer(3);});fgLater(5,fgEnd);return;}
  fgLater(1.4,()=>{if(FG.on==='pop'&&!b.alive)fgBalSpawn(b);});
  if(!FG.want&&(n===2||n===3||n===5||n===6))fgLater(ok?2.6:1.8,()=>fgPopAsk(n===3?'big':n===6?'small':'c'));}
function fgPopAsk(k){if(FG.on!=='pop'||FG.ph==='fin')return;const fx=Math.sin(F.yaw),fz=Math.cos(F.yaw);
  const ahead=FG.B.filter(b=>b.alive&&((b.x-F.x)*fx+(b.z-F.z)*fz)>fgSpeed()*2.5);if(!ahead.length)return;const b=ahead[(Math.random()*ahead.length)|0];
  if(k==='c'){FG.want={k,c:b.c};say(FG_BAL[b.c][2]);fgCap(FG_BAL[b.c][4],'Find the '+FG_BAL[b.c][1]+' balloon!',4200);}
  else{if(!ahead.some(q=>q.big===(k==='big'))){b.big=k==='big';b.r=b.big?12:6.5;}FG.want={k};say(k==='big'?FG_SAY.big:FG_SAY.small);fgCap('🎈',k==='big'?'Pop a BIG balloon!':'Pop a small balloon!',4200);}
  FG.tap=null;FG.tg=null;}
function fgProj(x,y,z){FGV.c.set(x,y,z).project(cam);return FGV.c.z<1;}
function fgPopTap(cx,cy){if(FG.ph==='fin')return;let best=null,bd=Math.max(80,Math.min(innerWidth,innerHeight)*.2);
  for(const b of FG.B){if(!b.alive||!fgProj(b.x,b.y,b.z))continue;const sx=(FGV.c.x+1)/2*innerWidth,sy=(1-FGV.c.y)/2*innerHeight,d=Math.hypot(sx-cx,sy-cy);if(d<bd){bd=d;best=b;}}
  if(best){FG.tap=best;FG.tg=best;FG.hint=null;tone(880,.1,'sine',.15);tone(1180,.12,'sine',.12,.08);}}

/* =========================== 3. Present delivery =========================== */
function fgDropStart(){const sx=FG_HUB.x-200,sz=FG_HUB.z-150;const left=FG_DROP.map((d,i)=>i);FG.order=[];let px=sx,pz=sz;
  for(let k=0;k<4;k++){let bi=0,bd=1e9;left.forEach((i,j)=>{const d=Math.hypot(FG_DROP[i][2]-px,FG_DROP[i][3]-pz);if(d<bd){bd=d;bi=j;}});const i=left.splice(bi,1)[0];FG.order.push(i);px=FG_DROP[i][2];pz=FG_DROP[i][3];}
  const t0=FG_DROP[FG.order[0]],side=Math.random()<.5?1:-1;fgPlace(sx,sz,Math.atan2(t0[2]-sx,t0[3]-sz)+side*1.4);
  FG.steer=1;FG.wy=F.yaw;FG.di=0;document.body.classList.add('fgsky');['fgL','fgR','fgDrop'].forEach(id=>fgEl(id).classList.remove('hide'));fgEl('fgDrop').classList.add('dim');
  fgCnt('📦 0/4');say(FG_SAY.drop);fgCap('📦','Present delivery!',3800);fgCap('⬅️➡️','Tap the arrows to turn',3800);fgLater(5.5,()=>fgDropSet());}
function fgDropSet(){if(FG.on!=='drop')return;const D=FG_DROP[FG.order[FG.di]];FG.D=D;FG.tx=D[2];FG.tz=D[3];FG.gy=hillH(D[2],D[3]);
  FG.inWin=false;FG.dropped=false;FG.straight=false;FG.auto=false;FG.good=FG.t;FG.ph='go';FG.lr=0;
  fgBeacon(D[2],D[3],D[0],'#ffd23f',FG.gy);say(D[5]);fgCap(D[1],'Fly to '+D[0].toLowerCase()+'!',4000);}
function fgDropUpd(dt){if(FG.ph!=='go'&&FG.ph!=='wait'){return;}const D=FG.D,v=fgSpeed(),dx=D[2]-F.x,dz=D[3]-F.z,dist=Math.hypot(dx,dz),dh=fgWrap(Math.atan2(dx,dz)-F.yaw),win=Math.max(170,v*2.8);
  FG3.gr.material.opacity=.55+.3*Math.sin(FG.t*5);
  if(FG.ph==='wait'){FG.wy=F.yaw+fgWrap(dh-1.25);return;}   /* circle the place while the parachute floats down */
  const L=fgEl('fgL'),R=fgEl('fgR'),Dp=fgEl('fgDrop');
  if(Math.abs(dh)<.35||FG.auto){FG.wy=F.yaw+dh;if(Math.abs(dh)<.35){FG.auto=false;if(!FG.straight&&dist>win*1.3){FG.straight=true;say(FG_SAY.straight);fgCap('⬆️','Straight ahead!',2400);}}}
  else if(Math.abs(fgWrap(FG.wy-F.yaw))<.05&&Math.abs(dh)<.6)FG.wy=F.yaw+dh;
  const need=Math.abs(dh)>.45&&dist>win,nl=need&&dh>0,nr=need&&dh<0;if(L.classList.contains('go')!==nl)L.classList.toggle('go',nl);if(R.classList.contains('go')!==nr)R.classList.toggle('go',nr);
  if(need&&!FG.auto){if(FG.t-FG.lr>7){FG.lr=FG.t;say(dh>0?FG_SAY.left:FG_SAY.right);fgCap(dh>0?'⬅️':'➡️',dh>0?'It is on the LEFT':'It is on the RIGHT',3000);}
    if(FG.t-FG.good>13){FG.auto=true;FG.good=FG.t;say(FG_SAY.help);fgCap('🤝','I will help you turn',2600);}}
  else if(!need)FG.good=FG.t;
  const inw=dist<win;if(inw&&!FG.inWin){FG.inWin=true;say(FG_SAY.now);fgCap('📦','Tap the box now!',3000);}
  if(Dp.classList.contains('go')!==inw){Dp.classList.toggle('go',inw);Dp.classList.toggle('dim',!inw);}
  if(FG.inWin&&dist>win*1.35){FG.inWin=false;FG.auto=true;FG.straight=false;say(FG_SAY.turn);fgCap('🔄','Turn around and try again',3000);}}
function fgTurnTap(s){if(FG.on!=='drop'||FG.ph!=='go')return;audioInit();const D=FG.D,dh=fgWrap(Math.atan2(D[2]-F.x,D[3]-F.z)-F.yaw);
  FG.auto=false;FG.wy=F.yaw+clamp(fgWrap(FG.wy-F.yaw)+s*.6,-1.3,1.3);tone(s>0?520:660,.12,'triangle',.14);
  if(Math.abs(dh)<.3)return;if(Math.sign(dh)===s){FG.good=FG.t;fgSayT('lr',s>0?FG_SAY.goodL:FG_SAY.goodR,3);fgCap(s>0?'⬅️':'➡️',s>0?'Left! Good turning!':'Right! Good turning!',2000);}
  else{fgSayT('oth',FG_SAY.other,3.5);fgCap('🔄','Try the other arrow',2200);}}
function fgDropTap(){if(FG.on!=='drop')return;audioInit();if(FG.ph!=='go')return;
  if(!FG.inWin){if(fgSayT('ny',FG_SAY.notYet,4))fgCap('✨','Fly to the glowing light',2600);return;}
  const q=FG3.par[0].on?FG3.par[1]:FG3.par[0],S=ACS[F.type];q.on=true;q.land=0;q.vy=-4;q.tx=FG.D[2];q.tz=FG.D[3];q.gy=FG.gy;q.g.position.set(F.x,F.alt+S.gh-4,F.z);q.ch.scale.setScalar(.05);q.g.visible=true;
  FG.ph='wait';FG.dropped=true;FG.inWin=false;FG.camP=q.g.position;puff(.35,.5,500);tone(400,.3,'sine',.14);tone(300,.4,'sine',.12,.2);
  ['fgL','fgR','fgDrop'].forEach(id=>{fgEl(id).classList.remove('go');});fgEl('fgDrop').classList.add('dim');fgCap('🪂','Wheee! Down it goes!',3000);}
function fgDelivered(){if(FG.on!=='drop')return;const D=FG.D;FG.n++;fgCnt('📦 '+FG.n+'/4');say(D[6]);fgCap(D[1],'Delivered!',3200);addStar(1);snd.ding();confetti();fgBurst(FG.tx,FG.gy+6,FG.tz,'#ffd23f');fgBeaconOff();
  fgLater(1.8,()=>{FG.camP=null;});
  if(FG.n>=4){FG.ph='fin';fgLater(3.4,()=>{say(FG_SAY.dropEnd);fgCap('🎉','4 presents! Super pilot!',5000);fgCheer(3);});fgLater(7,fgEnd);}
  else{FG.di++;fgLater(4,()=>fgDropSet());}}

/* =========================== 4. Find the landmark =========================== */
function fgHuntStart(){const st=Math.random()<.5?[FG_HUB.x-600,FG_HUB.z-700]:[FG_HUB.x-700,FG_HUB.z+200],left=FG_HUNT.map((h,i)=>i);FG.order=[];
  let px=st[0],pz=st[1],i0=(Math.random()*left.length)|0;
  for(let k=0;k<4;k++){let bi=k?0:i0,bd=1e9;if(k)left.forEach((i,j)=>{const d=Math.hypot(FG_HUNT[i][2]-px,FG_HUNT[i][3]-pz);if(d<bd){bd=d;bi=j;}});const i=left.splice(bi,1)[0];FG.order.push(i);px=FG_HUNT[i][2];pz=FG_HUNT[i][3];}
  /* start a short way from the first place */
  const H0=FG_HUNT[FG.order[0]],a=Math.atan2(st[0]-H0[2],st[1]-H0[3]);fgPlace(H0[2]+Math.sin(a)*1500,H0[3]+Math.cos(a)*1500,a+Math.PI);
  FG.hi=0;fgCnt('🔎 0/4');say(FG_SAY.hunt);fgCap('🔎','Find places in Boston!',3800);fgLater(4.2,fgHuntSet);}
function fgHuntSet(){if(FG.on!=='hunt')return;const H=FG_HUNT[FG.order[FG.hi]];FG.H=H;FG.tx=H[2];FG.tz=H[3];FG.ph='go';FG.see=false;FG.found=false;FG.steer=0;
  fgBeacon(H[2],H[3],H[0],'#5dff8a',hillH(H[2],H[3]));say(H[6]);fgCap(H[1],H[6].replace('Can you find','Find').replace('?','!'),4500);}
function fgHuntUpd(dt){const H=FG.H;if(!H)return;FG3.gr.material.opacity=.5+.3*Math.sin(FG.t*5);const dist=Math.hypot(H[2]-F.x,H[3]-F.z);
  if(FG.ph==='found'){FG.steer=1;FG.wy=F.yaw+fgWrap(Math.atan2(H[2]-F.x,H[3]-F.z)-F.yaw-1.3);return;}
  if(FG.ph!=='go')return;
  if(!FG.see&&dist<900){FG.see=true;say(FG_SAY.see);fgCap('👀','Do you see it? Tap it!',3200);}
  if(dist<230)fgHuntFound();}
function fgHuntTap(cx,cy){if(FG.ph!=='go'||!FG.H)return;const H=FG.H;if(Math.hypot(H[2]-F.x,H[3]-F.z)>1100)return;
  if(!fgProj(H[2],H[4],H[3]))return;const sx=(FGV.c.x+1)/2*innerWidth,sy=(1-FGV.c.y)/2*innerHeight;if(Math.hypot(sx-cx,sy-cy)<Math.min(innerWidth,innerHeight)*.28+50)fgHuntFound();}
function fgHuntFound(){if(FG.ph!=='go')return;const H=FG.H;FG.ph='found';FG.n++;fgCnt('🔎 '+FG.n+'/4');say(H[7]);fgCap(H[1],'You found it!',4200);addStar(1);snd.ding();confetti();
  if(FG.n>=4){fgLater(6.5,()=>{FG.ph='fin';fgBeaconOff();say(FG_SAY.huntEnd);fgCap('🎉','You found them all!',5000);fgCheer(3);});fgLater(10,fgEnd);}
  else{FG.hi++;fgLater(7,()=>{fgBeaconOff();fgHuntSet();});}}

/* =========================== airport scenes (2D) =========================== */
function fgScene(cls,html){fgEl('fgAir').classList.remove('hide');const s=fgEl('fgScene');s.className=cls;s.innerHTML=html;return s;}

/* ---- A. check-in: bags on the belt ---- */
function fgBagsStart(){fgScene('bags','<div class="fgDesk"><div class="fgSign">✈️ CHECK-IN</div><div class="fgAgent">💁</div></div><div class="fgBelt"></div><div class="fgCurt"></div>');
  FG.n=0;fgCnt('🧳 0/5');say(FG_TSAY.bags);fgCap('🧳','Bags on the belt!',3500);fgLater(3.6,fgBagRound);}
function fgBagRound(){if(FG.on!=='bags')return;const s=fgEl('fgScene');s.querySelectorAll('.fgBag').forEach(e=>e.remove());
  const kind=['c','big','c','small','c'][FG.n],cols=[0,1,2,3,4].sort(()=>Math.random()-.5).slice(0,3),ok=(Math.random()*3)|0,big=[0,1,2].map(i=>kind==='big'?i===ok:kind==='small'?i!==ok:Math.random()<.5);
  FG.bags=[];FG.wrong=0;FG.lock=false;
  [16,47,78].forEach((x,i)=>{const b=document.createElement('button');b.className='fgBag '+(big[i]?'big':'small');b.style.left=x+'%';b.style.top='97%';b.style.background=FG_BAGC[cols[i]][0];b.setAttribute('aria-label','suitcase');
    b.addEventListener('pointerdown',e=>{e.preventDefault();fgBagTap(i);});s.appendChild(b);FG.bags.push(b);});
  FG.ok=ok;if(kind==='c'){say(FG_BAGC[cols[ok]][2]);fgCap('🧳','The '+FG_BAGC[cols[ok]][1]+' suitcase',3200);}else{say(kind==='big'?FG_TSAY.bagBig:FG_TSAY.bagSmall);fgCap('🧳',kind==='big'?'The BIG suitcase':'The small suitcase',3200);}}
function fgBagTap(i){if(FG.on!=='bags'||FG.lock)return;audioInit();const b=FG.bags[i];
  if(i!==FG.ok){b.classList.remove('wig');void b.offsetWidth;b.classList.add('wig');tone(330,.15,'triangle',.12);FG.wrong++;fgSayT('try',FG_TSAY.tryOther,3);if(FG.wrong>=2)FG.bags[FG.ok].classList.add('glow');return;}
  FG.lock=true;b.classList.remove('glow');FG.bags.forEach((o,j)=>{if(j!==i)o.style.opacity=0;});b.style.left='40%';b.style.top='44%';tone(600,.12,'sine',.16);
  fgLater(.8,()=>{const t=document.createElement('i');t.textContent='🏷️';b.appendChild(t);tone(1400,.09,'square',.08);tone(1400,.09,'square',.08,.14);});
  fgLater(1.5,()=>{const bl=fgEl('fgScene').querySelector('.fgBelt');bl.classList.add('run');b.classList.add('ride');b.style.left='112%';puff(.12,2.2,300);
    FG.n++;fgCnt('🧳 '+FG.n+'/5');say(FG_BAGN[FG.n-1]);fgCap('🧳',FG.n+(FG.n>1?' bags!':' bag!'),2600);addStar(1);snd.ding();if(FG.n>=5){confetti();snd.fanfare();addStar(2);}});
  fgLater(4.3,()=>{const bl=fgEl('fgScene').querySelector('.fgBelt');if(bl)bl.classList.remove('run');if(FG.n>=5)fgEnd();else fgBagRound();});}

/* ---- B. security: toys through the X-ray ---- */
function fgXrayStart(){fgScene('xray','<div class="fgMon"><div class="fgXr"></div><div class="fgScan"></div></div><div class="fgBelt2"></div><div class="fgMach"><b>🔍</b></div><div class="fgBin"></div><div class="fgToys">'+
    FG_TOYS.map((t,i)=>'<button data-t="'+i+'">'+t[0]+'</button>').join('')+'</div>');
  fgEl('fgScene').querySelector('.fgToys').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b){e.preventDefault();fgToyTap(+b.dataset.t,b);}});
  FG.n=0;FG.lock=false;fgCnt('🧸 0/4');say(FG_TSAY.xray);fgCap('🧸','Put a toy in the grey bin',3600);}
function fgToyTap(i,btn){if(FG.on!=='xray'||FG.lock)return;audioInit();FG.lock=true;const T=FG_TOYS[i],s=fgEl('fgScene'),bin=s.querySelector('.fgBin'),mon=s.querySelector('.fgMon');
  btn.classList.add('gone');bin.textContent=T[0];tone(700,.1,'sine',.15);
  fgLater(.5,()=>{bin.style.left='48%';puff(.1,1.6,300);});
  fgLater(2.1,()=>{bin.style.visibility='hidden';mon.querySelector('.fgXr').textContent=T[0];mon.classList.add('on');tone(880,.6,'sine',.06);});
  fgLater(2.9,()=>{say(T[1]);fgCap(T[0],T[1],3000);snd.ding();addStar(1);});
  fgLater(5.4,()=>{mon.classList.remove('on');bin.style.visibility='';bin.style.left='84%';});
  fgLater(7.2,()=>{FG.n++;fgCnt('🧸 '+FG.n+'/4');bin.classList.add('fast');bin.textContent='';bin.style.left='12%';void bin.offsetWidth;bin.classList.remove('fast');FG.lock=false;
    if(FG.n>=4){FG.lock=true;say(FG_TSAY.xrayEnd);fgCap('✅','All the toys are safe!',4000);fgCheer(2);fgLater(4.2,fgEnd);}else{say(FG_TSAY.xrayNext);fgCap('🧸','Another toy!',2400);}});}

/* ---- C. at the gate window: plane spotting (3D, out of the window at Logan) ---- */
const FG_SPOTCAM={x:630,y:24,z:-640,lx:800,ly:-3,lz:-640};
function fgVeh(kind){const g=new THREE.Group(),wh=M('#f2f4f7',{roughness:.4}),dk=M('#22262c',{roughness:.6});
  const wheels=(xs,zs,r)=>xs.forEach(x=>zs.forEach(z=>{const w=cyl(r,r,r*.8,M('#141414',{roughness:.9}),x,r,z,g,10);w.rotation.z=Math.PI/2;}));
  if(kind==='fuel'){box(2.6,2.4,2.6,M('#d63a2f'),0,2.3,3.6,g);box(2.4,1,1.2,M('#1c3246',{roughness:.1,metalness:.8}),0,3,4.6,g);const t=cyl(1.4,1.4,6,M('#d9dde3',{metalness:.7,roughness:.3}),0,2.6,-.6,g,16);t.rotation.x=Math.PI/2;box(2.8,.4,8.5,dk,0,.9,1,g);wheels([-1.2,1.2],[4,-2.5],.55);}
  else if(kind==='tug'){box(2.6,1.1,4,M('#f2c230'),0,1.1,0,g);box(2,1.3,1.4,M('#1c3246',{roughness:.1,metalness:.8}),0,2.3,-.9,g);wheels([-1.2,1.2],[1.3,-1.3],.5);}
  else{box(2.2,1.2,2.6,M('#2e7d32'),0,1.1,3.4,g);box(1.8,1,1.2,M('#1c3246',{roughness:.1,metalness:.8}),0,2.2,3,g);wheels([-1,1],[3.8,2.6],.45);
    ['#e53935','#1e88e5','#fdd835'].forEach((c,k)=>{const z=-k*3.6;box(2.4,.3,3,M('#8a9098',{metalness:.5}),0,.9,z,g);box(1.4,1.2,1.1,M(c),-.4,1.65,z-.5,g);box(1,.9,1,M(['#8e24aa','#43a047','#fb8c00'][k]),.6,1.5,z+.6,g);wheels([-1,1],[z+.9,z-.9],.35);});}
  g.scale.setScalar(1.35);return shadowize(g);}
function fgBuildSpot(){if(FG3.sp)return;const A=FG3.sp={all:[]};
  const add=(id,o,y,s,kind)=>{o.rotation.order='YXZ';o.visible=false;world.add(o);const a={id,o,y,s,kind};A[id]=a;A.all.push(a);return a;};
  add('taxi',makePlane('#f2c230'),6,22,'big');add('off',makePlane('#b3261f'),6,22,'big');add('small',makeProp('#0a8fa0'),2,8,'small');
  add('fuel',fgVeh('fuel'),3,7,'veh');add('bags',fgVeh('bags'),2,8,'veh');add('tug',fgVeh('tug'),2,4,'veh');
  /* the five planes that are always parked at the gates (built in region.js) */
  for(let k=0;k<5;k++){const a=-1+k*.5,o=new THREE.Object3D();o.position.set(640+Math.cos(a)*170,6,-640+Math.sin(a)*170);A.all.push(A['p'+k]={id:'p'+k,o,y:0,s:22,kind:'big',park:1});}}
function fgSpotStart(){fgBuildSpot();FG3.sp.all.forEach(a=>{if(!a.park)a.o.visible=true;});fgEl('fgWin').classList.remove('hide');fgEl('fgTap').classList.remove('hide');
  FG.offT=8;FG.yaw=0;F.view='side';cam.zoom=1.45;cam.updateProjectionMatrix();FG.qi=-1;FG.cnt=[];FG.qs=[[0,2,5,5][(Math.random()*4)|0],'small','fuel','big','bags','tug','off','count'];fgCnt('⭐ 0/8');
  say(FG_TSAY.spot);fgCap('🪟','Look out the window!',3600);fgSpotUpd(0);fgLater(4.2,fgSpotNext);}
function fgSpotNext(){if(FG.on!=='spot')return;FG.qi++;fgEl('fgMarks').innerHTML='';FG.halo=null;FG.wrong=0;FG.asked=FG.t;FG.reask=0;
  if(FG.qi>=FG.qs.length){say(FG_TSAY.spotEnd);fgCap('🎉','Great spotting!',4200);fgCheer(2);FG.q2=null;fgLater(4.5,fgEnd);return;}
  const q=FG.qs[FG.qi];FG.q2=q;
  if(typeof q==='number'){FG.want='p'+q;say(FG_TAILS[q][2]);fgCap('✈️','The plane with the '+FG_TAILS[q][1]+' tail',4200);}
  else{const Q=FG_SPOTQ[q];FG.want=q;if(q==='off')FG.offT=0;if(q==='count'){FG.cnt=[];}say(Q.ask);fgCap(Q.e,Q.c,4200);}}
function fgSpotOk(a){const q=FG.q2;if(q===null||q===undefined)return false;if(typeof q==='number')return FG_TAILID[q].indexOf(a.id)>=0;if(q==='big')return a.kind==='big';if(q==='count')return !!a.park&&FG.cnt.indexOf(a.id)<0;return a.id===q;}
function fgSpotScr(a){const o=a.o;if(!fgProj(o.position.x,o.position.y+a.y,o.position.z))return null;const sx=(FGV.c.x+1)/2*innerWidth,sy=(1-FGV.c.y)/2*innerHeight,
  d=cam.position.distanceTo(o.position)||1,pr=a.s/d*(innerHeight/2)/Math.tan(cam.fov*Math.PI/360)*cam.zoom;return [sx,sy,pr];}
function fgSpotTap(cx,cy){if(FG.on!=='spot'||FG.q2===null||FG.q2===undefined||FG.ph==='done')return;audioInit();let hit=null,hs=1e9,right=null;
  for(const a of FG3.sp.all){if(!a.park&&!a.o.visible)continue;const s=fgSpotScr(a);if(!s)continue;const d=Math.hypot(s[0]-cx,s[1]-cy),r=Math.max(46,s[2])+34;
    if(d<r&&fgSpotOk(a)&&(!right||d<right[1]))right=[a,d];if(d<r&&d/r<hs){hs=d/r;hit=a;}}
  if(right){const a=right[0];tone(880,.12,'sine',.16);
    if(FG.q2==='count'){FG.cnt.push(a.id);const n=FG.cnt.length,b=document.createElement('div');b.className='fgBadge';b.textContent=n;b.dataset.id=a.id;fgEl('fgMarks').appendChild(b);say(FG_CNTN[n-1]);fgCap('✈️',n<5?''+n:'5 planes!',1800);
      if(n>=5){addStar(1);snd.ding();FG.q2=null;fgLater(3.2,fgSpotNext);}return;}
    const q=FG.q2,t=typeof q==='number'?FG_TAILS[q][3]:FG_SPOTQ[q].yes;FG.q2=null;say(t);fgCap('⭐','Yes!',2600);addStar(1);snd.ding();confetti();fgEl('fgMarks').innerHTML='';FG.halo=null;fgCnt('⭐ '+(FG.qi+1)+'/8');fgLater(3.8,fgSpotNext);return;}
  if(hit){tone(300,.14,'triangle',.1);FG.wrong++;fgSayT('look',FG_TSAY.look,3);if(FG.wrong>=2)fgSpotHalo();}}
function fgSpotHalo(){if(FG.halo||FG.q2==='count')return;const want=FG3.sp.all.find(a=>fgSpotOk(a)&&(a.park||a.o.visible));if(!want)return;FG.halo=want;const h=document.createElement('div');h.className='fgHalo';fgEl('fgMarks').appendChild(h);}
function fgSpotUpd(dt){const A=FG3.sp,t=FG.t;
  /* yellow-tail plane towed round a long loop between the gates, with the tug at its nose */
  {const u=t*.09,x=748+10*Math.sin(u),z=-640+58*Math.cos(u),yaw=Math.atan2(10*Math.cos(u),-58*Math.sin(u));A.taxi.o.position.set(x,3.25,z);A.taxi.o.rotation.set(0,yaw,0);
    A.tug.o.position.set(x+Math.sin(yaw)*27,0,z+Math.cos(yaw)*27);A.tug.o.rotation.set(0,yaw,0);}
  {const u=t*.35,x=700+12*Math.cos(u),z=-606+12*Math.sin(u);A.small.o.position.set(x,1.55,z);A.small.o.rotation.set(0,Math.atan2(-12*Math.sin(u),12*Math.cos(u)),0);for(const p of A.small.o.userData.props)p.rotation.z+=dt*30;}
  {const u=-t*.3,x=700+12*Math.cos(u),z=-676+12*Math.sin(u);A.bags.o.position.set(x,0,z);A.bags.o.rotation.set(0,Math.atan2(12*Math.sin(u),-12*Math.cos(u)),0);}
  {const k=(Math.sin(t*.25)+1)/2;A.fuel.o.position.set(786-k*4,0,-684+k*3);A.fuel.o.rotation.set(0,-2.2,0);}
  /* pink-tail plane: waits, rolls down runway 4R, lifts off and climbs away; then lines up again */
  {FG.offT+=dt;const c=FG.offT%40,ax=1000,az=-200,bx=1500,bz=-1100,L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,tt=Math.max(0,c-4),s=Math.min(1.9*tt*tt,L*1.4),y=s>560?(s-560)*.2:0;
    A.off.o.position.set(ax+ux*s,3.25+y,az+uz*s);A.off.o.rotation.set(-(s>560?.16:0),Math.atan2(ux,uz),0);A.off.o.visible=c<30;if(A.off.o.userData.gear)A.off.o.userData.gear.visible=y<40;}
  /* camera: wide in landscape; on a tall phone it turns gently toward what we are looking for */
  let ty=0;{const w=FG.halo||(FG.q2==='count'?A.all.find(a=>a.park&&FG.cnt.indexOf(a.id)<0):FG.q2!==null&&FG.q2!==undefined?A.all.find(a=>fgSpotOk(a)&&(a.park||a.o.visible)):null);
    if(w)ty=clamp(Math.atan2(w.o.position.z-FG_SPOTCAM.z,w.o.position.x-FG_SPOTCAM.x),-1,1)*(innerHeight>innerWidth?.9:.8);}
  FG.yaw+=(ty-FG.yaw)*Math.min(1,dt*.8);const C0=FG_SPOTCAM,dl=C0.lx-C0.x;cam.position.set(C0.x,C0.y,C0.z);cam.lookAt(C0.x+Math.cos(FG.yaw)*dl,C0.ly,C0.z+Math.sin(FG.yaw)*dl);sunFollow(660,0,-640,420);
  if(FG.q2!==null&&FG.q2!==undefined&&FG.t-FG.asked>14&&!FG.halo){fgSpotHalo();}
  if(FG.q2==='off'&&FG.t-FG.asked>24){FG.offT=0;FG.asked=FG.t;}
  /* keep the hint ring and the count badges on their planes */
  if((FG.fr=(FG.fr+1)|0)%2===0){const ms=fgEl('fgMarks').children;for(let i=0;i<ms.length;i++){const m=ms[i],a=m.dataset.id?A[m.dataset.id]:FG.halo;if(!a)continue;const s=fgSpotScr(a);
      if(s){m.style.transform='translate('+s[0].toFixed(0)+'px,'+(s[1]-(m.dataset.id?Math.max(30,s[2]*.6):0)).toFixed(0)+'px)';m.style.visibility='';}else m.style.visibility='hidden';}}}

/* ---- D. waiting calmly, then boarding ---- */
function fgWaitStart(){fgScene('wait','<div class="fgView"><b>✈️</b></div><div class="fgSeats"><span>💺</span><span>🧒</span><span>💺</span><span>🧳</span><span>💺</span></div><div class="fgBub">🌸</div>');
  const bub=fgEl('fgScene').querySelector('.fgBub');bub.addEventListener('pointerdown',()=>{tone(990,.2,'sine',.08);});
  say(FG_TSAY.wait);fgCap('🪑','We wait in our seat',4000);fgCnt('');
  for(let k=0;k<3;k++){const T=4.5+k*9;fgLater(T,()=>{bub.classList.add('on','in');bub.textContent='🌸';say(FG_TSAY.in);fgCap('🌸','Breathe in…',3600);});
    fgLater(T+4.5,()=>{bub.classList.remove('in');bub.textContent='🕯️';say(FG_TSAY.out);fgCap('🕯️','Breathe out…',3600);});}
  fgLater(4.5+27+.5,()=>{bub.classList.remove('on');say(FG_TSAY.board);fgCap('🎫','Now boarding!',4000);snd.chime();
    const t=document.createElement('button');t.className='fgTick';t.textContent='🎫';t.setAttribute('aria-label','Ticket');fgEl('fgScene').appendChild(t);
    t.addEventListener('pointerdown',e=>{e.preventDefault();if(t.classList.contains('ok'))return;t.classList.add('ok');t.textContent='✅';tone(1500,.1,'square',.09);tone(1500,.1,'square',.09,.18);say(FG_TSAY.beep);fgCap('✅','Have a good flight!',2600);addStar(1);fgLater(2.8,fgBridge);});});}
function fgBridge(){if(FG.on!=='wait')return;const s=fgScene('wait','<div class="fgBridge"><div class="fgFloorJ"></div><div class="fgDoor">🪟</div><div class="fgKid">🧒</div><button class="fgFeet" aria-label="Walk">👣</button></div>');
  FG.steps=0;say(FG_TSAY.walk);fgCap('👣','Tap the feet to walk',3400);
  s.querySelector('.fgFeet').addEventListener('pointerdown',e=>{e.preventDefault();if(FG.on!=='wait'||FG.steps>=5)return;FG.steps++;const p=FG.steps/5,k=s.querySelector('.fgKid');k.style.top=(94-58*p)+'%';k.style.transform='translate(-50%,-100%) scale('+(1-.62*p)+')';
    tone(300+FG.steps*60,.12,'triangle',.14);puff(.06,.12,900);
    if(FG.steps>=5){s.querySelector('.fgDoor').classList.add('open');s.querySelector('.fgFeet').style.visibility='hidden';say(FG_TSAY.aboard);fgCap('✈️','Welcome aboard!',3000);snd.chime();
      fgLater(1.4,()=>{k.style.opacity=0;});fgLater(3.6,()=>{fgStop();FG.rv=null;startFlight();});}});}

/* =====================================================================
   The biplane: an old open-cockpit two-wing plane that can loop the loop and barrel roll.
   Flies like the other planes (lever, runway, no crashes). Loops and rolls are short
   scripted moves with a white smoke trail; they climb first when too low.
   ===================================================================== */
const FG_LOOPN=['Right side up! One loop!','Right side up! Two loops!','Right side up! Three loops!','Right side up! Four loops!','Right side up! Five loops!',
  'Right side up! Six loops!','Right side up! Seven loops!','Right side up! Eight loops!','Right side up! Nine loops!','Right side up! Ten loops!','Right side up! So many loops!'];
Object.assign(FG_SAY,{loopGo:'Whee! Loop the loop!',upside:'Upside down!',loopLow:'Too low for a loop. Climbing up first!',loopGround:'Fly up high first. Then we can loop!',
  roll:'Barrel roll! Spin, spin, spin!',rollEnd:'Right side up! What a roll!',loopRing:'Time for a loop the loop! Tap the loop button.'});
function fgMakeBiplane(){
  const g=new THREE.Group(),red=M('#c62828',{roughness:.45}),yel=M('#f2c230',{roughness:.5,side:THREE.DoubleSide}),dk=M('#2a2a2e',{roughness:.6,metalness:.4}),wood=M('#8b5a2b',{roughness:.7}),
    gm=M('#9aa1ac',{roughness:.35,metalness:.8}),skin=M('#f1c27d',{roughness:.8}),lea=M('#6b3f22',{roughness:.8}),wire=M('#3a3a3a',{roughness:.6});
  g.add(fuse([[-3.7,.06],[-3.2,.22],[-1.5,.5],[0,.6],[1.6,.62],[2.3,.6],[2.6,.56]],18,red));
  /* round engine: cowl ring and cylinders */
  const cw=cyl(.7,.66,.5,dk,0,0,2.7,g,20);cw.rotation.x=Math.PI/2;for(let i=0;i<7;i++){const a=i/7*Math.PI*2,c=cyl(.12,.12,.42,gm,Math.cos(a)*.62,Math.sin(a)*.62,2.75,g,8);c.rotation.z=a-Math.PI/2;}
  /* wooden propeller */
  const pr=new THREE.Group();pr.position.set(0,0,3.05);const hub=cyl(.14,.18,.35,gm,0,0,0,pr,10);hub.rotation.x=Math.PI/2;
  [1,-1].forEach(s=>{const b=box(.22,1.35,.07,wood,0,s*.72,0,pr);b.rotation.y=s*.25;});
  const pd=new THREE.Mesh(new THREE.CircleGeometry(1.45,24),new THREE.MeshBasicMaterial({color:0x8b5a2b,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}));pr.add(pd);g.add(pr);
  /* two wings, struts and crossed wires */
  box(9.2,.12,1.45,yel,0,1.3,.55,g);box(8.4,.12,1.35,yel,0,-.42,.35,g);[[4.6,1.3,.55],[-4.6,1.3,.55],[4.2,-.42,.35],[-4.2,-.42,.35]].forEach(p=>{const t=cyl(.72,.72,.12,yel,p[0],p[1],p[2],g,16);t.scale.z=1;t.rotation.x=0;});
  [3.3,-3.3].forEach(x=>{[.95,0].forEach(z=>cyl(.05,.05,1.72,wood,x,.44,z,g,6));const w1=cyl(.018,.018,2.05,wire,x,.44,.48,g,4);w1.rotation.x=.98;const w2=cyl(.018,.018,2.05,wire,x,.44,.48,g,4);w2.rotation.x=-.98;});
  [.45,-.45].forEach(x=>{const c=cyl(.04,.04,.9,gm,x,.95,.75,g,6);c.rotation.z=x>0?-.35:.35;});
  /* tail */
  box(3.0,.08,1.0,yel,0,.12,-3.25,g);g.add(new THREE.Mesh(finGeo([[-2.9,.2],[-3.7,1.35],[-4.05,1.35],[-3.8,.1]],.08),red));
  const sk=box(.08,.5,.12,dk,0,-.28,-3.5,g);sk.rotation.x=.5;
  /* fixed landing gear */
  [.85,-.85].forEach(x=>{const s1=cyl(.045,.045,1.1,gm,x*.75,-.85,1.0,g,6);s1.rotation.z=x>0?.3:-.3;const s2=cyl(.045,.045,1.15,gm,x*.75,-.85,.45,g,6);s2.rotation.z=x>0?.3:-.3;s2.rotation.x=-.4;
    const wh=cyl(.38,.38,.18,M('#141414',{roughness:.9}),x,-1.22,.85,g,16);wh.rotation.z=Math.PI/2;cyl(.12,.12,.2,gm,x,-1.22,.85,g,8).rotation.z=Math.PI/2;});
  const ax=cyl(.04,.04,1.7,gm,0,-1.22,.85,g,6);ax.rotation.z=Math.PI/2;
  /* open cockpit and a pilot with a leather helmet, goggles and a fluttering scarf */
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.42,.07,8,20),lea);rim.rotation.x=Math.PI/2;rim.position.set(0,.6,-.55);g.add(rim);
  const ws=box(.6,.3,.03,new THREE.MeshStandardMaterial({color:C('#bfe4ff'),transparent:true,opacity:.45,roughness:.1}),0,.78,-.05,g);ws.rotation.x=-.3;
  sph(.24,lea,0,.72,-.6,g).scale.set(1.05,.75,1.1);const hd=sph(.22,skin,0,.98,-.58,g);const hl=sph(.235,lea,0,1.03,-.6,g);hl.scale.set(1,.85,1.05);
  [.09,-.09].forEach(x=>{const gg=new THREE.Mesh(new THREE.TorusGeometry(.065,.022,6,12),M('#b08d57',{metalness:.6,roughness:.3}));gg.position.set(x,1.08,-.39);g.add(gg);const ln=new THREE.Mesh(new THREE.CircleGeometry(.055,12),M('#7fd3ff',{metalness:.3,roughness:.1}));ln.position.set(x,1.08,-.38);g.add(ln);});
  box(.24,.03,.02,M('#b08d57'),0,1.08,-.38,g);
  const scarf=[];let par=g,px=0,py=.82,pz=-.72;for(let i=0;i<4;i++){const s=new THREE.Group();s.position.set(px,py,pz);par.add(s);const p=box(.2,.04,.42,M(i%2?'#ffffff':'#f5f5f5',{side:THREE.DoubleSide}),0,0,-.2,s);scarf.push(s);par=s;px=0;py=0;pz=-.4;}
  const gear=new THREE.Group();g.add(gear);
  const root=new THREE.Group();g.scale.setScalar(1.3);root.add(g);root.userData={gear,props:[pr],scarf};return shadowize(root);
}
ACS.bi={make:()=>fgMakeBiplane(),vr:24,vmax:70,acc:9,gh:2.08,cb:17,cu:5,ck:[1.0,-.9,.6]};
/* a fifth button on the aircraft pick screen */
(function(){const b=document.createElement('button');b.dataset.ac='bi';b.innerHTML='<span>🛩️</span><b>Biplane</b><i>loop the loop!</i>';$('pAC').appendChild(b);
  b.onclick=()=>{F.type='bi';document.querySelectorAll('#pAC button').forEach(x=>x.classList.toggle('on',x===b));};
  /* the other aircraft buttons were wired before this one existed: make them clear it too */
  document.querySelectorAll('#pAC button').forEach(x=>{if(x!==b)x.addEventListener('click',()=>b.classList.remove('on'));});
  const add=(h)=>{const d=document.createElement('div');d.innerHTML=h;const e=d.firstChild;$('hFly').appendChild(e);return e;};
  add('<button class="fgtr" id="fgLoop" aria-label="Loop the loop">🔄<i>Loop!</i></button>');add('<button class="fgtr" id="fgRoll" aria-label="Barrel roll">🌀<i>Roll!</i></button>');
  const st=document.createElement('style');st.textContent=`
.fgtr{position:fixed;bottom:14px;width:66px;height:66px;border-radius:50%;background:#ffd23f;font-size:30px;line-height:1;box-shadow:0 5px 0 #0003,0 8px 14px #0003;z-index:5;display:none;flex-direction:column;align-items:center;justify-content:center;touch-action:manipulation}
.fgtr i{font-style:normal;font-size:12px;font-weight:800;line-height:1}.fgtr:active{transform:translateY(4px)}.fgtr.go{animation:fgPulse .9s ease-in-out infinite;background:#ff9f1c}
#fgLoop{left:50%;margin-left:44px}#fgRoll{left:50%;margin-left:120px}
body.fgbi .fgtr{display:flex}body.fgbi.fgnotr .fgtr,.ckpt .fgtr{display:none!important}
@media (orientation:portrait){#fgLoop,#fgRoll{left:auto;right:26px;margin:0}#fgLoop{bottom:342px}#fgRoll{bottom:418px}#fgBtn{bottom:262px!important;right:26px!important}}`;document.head.appendChild(st);
  $('fgLoop').addEventListener('pointerdown',e=>{e.preventDefault();audioInit();fgMvTap('loop');});$('fgRoll').addEventListener('pointerdown',e=>{e.preventDefault();audioInit();fgMvTap('roll');});
  if(typeof keyTap!=='undefined'){keyTap.o=()=>{if(mode==='fly')fgMvTap('loop');};keyTap.r=()=>{if(mode==='fly')fgMvTap('roll');};}})();
/* white smoke puffs, pooled */
const FGL={mv:null,loops:0,fr:0,sm:null,sd:null,si:0,sn:0,emit:0};
function fgSmokeBuild(){if(FGL.sm)return;const m=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,depthWrite:false}),220);
  m.frustumCulled=false;FG_M.makeScale(0,0,0);for(let i=0;i<220;i++)m.setMatrixAt(i,FG_M);world.add(m);FGL.sm=m;FGL.sd=new Float32Array(220*4);}
function fgSmokeAdd(x,y,z){const d=FGL.sd,i=FGL.si;FGL.si=(i+1)%220;d[i*4]=x;d[i*4+1]=y;d[i*4+2]=z;d[i*4+3]=7;FGL.sn=220;}
function fgSmokeUpd(dt){if(!FGL.sn)return;const d=FGL.sd;let alive=0;
  for(let i=0;i<220;i++){const o=i*4;if(d[o+3]<=0)continue;d[o+3]-=dt;d[o+1]+=dt*.4;const l=d[o+3],s=l<=0?0:Math.min(1.2+(7-l)*.45,l*2.4);alive++;FG_S.set(s,s,s);FGV.c.set(d[o],d[o+1],d[o+2]);FG_Q.identity();FG_M.compose(FGV.c,FG_Q,FG_S);FGL.sm.setMatrixAt(i,FG_M);}
  FGL.sm.instanceMatrix.needsUpdate=true;if(!alive){FGL.sn=0;}}
function fgSmokeClear(){if(!FGL.sm)return;FGL.sd.fill(0);FG_M.makeScale(0,0,0);for(let i=0;i<220;i++)FGL.sm.setMatrixAt(i,FG_M);FGL.sm.instanceMatrix.needsUpdate=true;FGL.sn=0;}
/* a short crowd cheer: claps and a happy roar */
function fgCrowd(){if(!AC)return;const t0=AC.currentTime;
  for(let i=0;i<22;i++){const t=t0+.05+Math.random()*1.1,n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;f.type='bandpass';f.frequency.value=1400+Math.random()*1600;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.12,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+.07);n.connect(f);f.connect(g);g.connect(master);n.start(t,Math.random());n.stop(t+.1);}
  const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;f.type='bandpass';f.frequency.value=700;f.Q.value=.7;g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(.16,t0+.25);g.gain.exponentialRampToValueAtTime(.001,t0+1.5);n.connect(f);f.connect(g);g.connect(master);n.start(t0,Math.random());n.stop(t0+1.6);
  [523,659,784].forEach((q,i)=>tone(q,.35,'triangle',.06,.1+i*.08));}
function fgScarf(){const u=PL&&PL.userData;if(!u||!u.scarf)return;const t=performance.now()*.001;for(let i=0;i<u.scarf.length;i++){const s=u.scarf[i];s.rotation.y=Math.sin(t*9+i*1.3)*.35;s.rotation.x=-.08+Math.sin(t*13+i)*.12;}}
/* tap Loop / Roll */
function fgMvTap(k){if(F.type!=='bi'||F.phase!=='fly'||FGL.mv||F.done)return;
  if(F.onG||F.alt<12){if(fgSayT('lg',FG_SAY.loopGround,4))fgCap('⬆️','Fly up high first!',2600);return;}
  const R=k==='loop'?34:0,v=34,fx=Math.sin(F.yaw),fz=Math.cos(F.yaw);let fl=0;for(let d=0;d<=100;d+=25)fl=Math.max(fl,fgFloorAt(F.x+fx*d,F.z+fz*d));
  const need=fl+(k==='loop'?2*R+30:30);FGL.mv={k,ph:need>F.alt?'climb':'go',t:0,need,R,v,x0:0,z0:0,a0:0,fx,fz,yaw:F.yaw,said:0,camT:0,dir:Math.random()<.5?1:-1};
  if(FG.on==='rings'&&FG.loopAsk)FG.loopAsk=2;
  const S=ACS[F.type];if(FGL.mv.ph==='climb'){say(FG_SAY.loopLow);fgCap('⬆️','Climbing up first!',2600);}else fgMvBegin();}
function fgMvBegin(){const m=FGL.mv;m.ph='go';m.t=0;m.x0=F.x;m.z0=F.z;m.a0=F.alt;fgSmokeBuild();
  if(m.k==='loop'){say(FG_SAY.loopGo);fgCap('🔄','Whee! Loop the loop!',2400);}else{say(FG_SAY.roll);fgCap('🌀','Barrel roll!',2400);}}
/* runs instead of the normal flying while a loop or roll is on */
function fgMvStep(dt){const m=FGL.mv,S=ACS[F.type];m.t+=dt;const fx=m.fx,fz=m.fz,rx=-fz,rz=fx;   /* note: right side is (-cos,0,sin); for the camera we only need a side */
  let pitch=0,roll=0;
  if(m.ph==='climb'){F.alt+=dt*22;F.x+=fx*m.v*dt;F.z+=fz*m.v*dt;pitch=.35;if(F.alt>=m.need)fgMvBegin();}
  else if(m.ph==='go'&&m.k==='loop'){const T=5.2,u=Math.min(1,m.t/T),th=u*Math.PI*2,R=m.R,dr=26;
    F.x=m.x0+fx*(R*Math.sin(th)+dr*u);F.z=m.z0+fz*(R*Math.sin(th)+dr*u);F.alt=m.a0+R*(1-Math.cos(th));pitch=Math.atan2(R*Math.sin(th),R*Math.cos(th)+dr/(Math.PI*2));if(pitch<0&&th>Math.PI*.5)pitch+=Math.PI*2;
    if(m.said===0&&th>.35){m.said=1;fgCap('⬆️','Up, up!',1500);}
    if(m.said===1&&th>Math.PI*.92){m.said=2;say(FG_SAY.upside);fgCap('🙃','Upside down!',1800);}
    if(m.said===2&&th>Math.PI*1.35){m.said=3;fgCap('⬇️','Down we go!',1500);}
    if(u>=1){FGL.loops++;const n=Math.min(FGL.loops,11)-1;say(FG_LOOPN[n]);fgCap('🙂',FGL.loops<=10?'Right side up! '+FGL.loops+(FGL.loops>1?' loops!':' loop!'):'So many loops!',2600);addStar(1);fgCrowd();confetti();m.ph='out';m.t=0;}}
  else if(m.ph==='go'){const T=3,u=Math.min(1,m.t/T),ph=(u<.5?2*u*u:1-2*(1-u)*(1-u))*Math.PI*2,r=7;
    F.x+=fx*m.v*dt;F.z+=fz*m.v*dt;const lat=r*Math.sin(ph)*m.dir;F.x=F.x+rx*0;F.alt=m.a0+r*(1-Math.cos(ph));roll=ph*m.dir;m.lat=lat;
    if(m.said===0&&ph>Math.PI*.9){m.said=1;say(FG_SAY.upside);fgCap('🙃','Upside down!',1500);}
    if(u>=1){say(FG_SAY.rollEnd);fgCap('🙂','Right side up!',2400);addStar(1);fgCrowd();confetti();m.ph='out';m.t=0;m.lat=0;}}
  else{F.x+=fx*m.v*dt;F.z+=fz*m.v*dt;if(m.t>1.3){FGL.mv=null;Object.assign(F,{pitch:0,roll:0,vy:0,v:Math.max(F.v,S.vr*1.3),yaw:m.yaw,onG:false,flew:true});if(FG.on==='rings'&&FG.loopAsk===2)fgRingsAfterLoop();}}
  F.yaw=m.yaw;F.onG=false;F.pitch=pitch;F.roll=roll;
  const lx=m.lat?rx*m.lat:0,lz=m.lat?rz*m.lat:0;PL.visible=true;PL.position.set(F.x+lx,F.alt+S.gh,F.z+lz);PL.rotation.set(-pitch,F.yaw,roll);
  const u=PL.userData;for(let i=0;i<u.props.length;i++)u.props[i].rotation.z+=dt*45;engine(.05,800,.07,120);
  /* the height readout follows the plane up and round the loop */
  if((F.fr++&3)===0&&typeof flyAltTxt==='function')flyAltTxt();
  /* smoke from the tail */
  if(m.ph==='go'){FGL.emit-=dt;if(FGL.emit<=0){FGL.emit=.045;PL.updateMatrixWorld();FGV.d.set(0,0,-5.4).applyMatrix4(PL.matrixWorld);fgSmokeAdd(FGV.d.x,FGV.d.y,FGV.d.z);}}
  /* camera: off to the side of the loop so its whole shape shows, world-up so it never flips */
  const cx=m.x0+fx*(m.k==='loop'?13:m.v*m.t*.5),cz=m.z0+fz*(m.k==='loop'?13:m.v*m.t*.5);
  if(m.k==='loop'&&m.ph!=='climb'){const sd=m.R*2.1;FGV.a.set(cx+rx*sd-fx*14,m.a0+m.R*.85,cz+rz*sd-fz*14);FGV.b.set(cx,m.a0+m.R,cz).lerp(PL.position,.55);}
  else{FGV.a.set(PL.position.x-fx*S.cb*1.3+rx*6,PL.position.y+S.cu+2,PL.position.z-fz*S.cb*1.3+rz*6);FGV.b.set(PL.position.x+fx*8,PL.position.y,PL.position.z+fz*8);}
  if(m.ph==='out'){FGV.a.set(PL.position.x-fx*S.cb,PL.position.y+S.cu,PL.position.z-fz*S.cb);FGV.b.lerp(FGV.d.set(PL.position.x+fx*S.cb*.5,PL.position.y+S.cu*.2,PL.position.z+fz*S.cb*.5),Math.min(1,m.t/1.2));}
  cam.position.lerp(FGV.a,1-Math.exp(-dt*(m.ph==='out'?3:2.2)));cam.up.set(0,1,0);cam.lookAt(FGV.b);
  sunFollow(F.x,0,F.z,520);}
/* Rainbow Rings with the biplane: halfway, a loop the loop, then the rest of the rings carry on ahead */
function fgRingsAfterLoop(){FG.loopAsk=0;$('fgLoop').classList.remove('go');const p=FG.P[FG.i],v=fgSpeed(),nx=F.x+Math.sin(F.yaw)*v*6,nz=F.z+Math.cos(F.yaw)*v*6,dx=nx-p.x,dz=nz-p.z;
  for(let k=FG.i;k<10;k++){FG.P[k].x+=dx;FG.P[k].z+=dz;}FG.hint=-1;fgRingNext();}

/* =====================================================================
   Landed in Norwood: walk to the playground or to the diner by the airfield.
   Offered after a landing at Norwood (plane or helicopter). Calm teacher voice.
   ===================================================================== */
const FG_NW={
  hello:'We landed in Norwood! Where shall we go?',next:'Where shall we go next?',
  walkPark:'Let us walk to the playground!',park:'The playground! What do you want to play on? Tap one.',
  slide:'The slide! Climb up the ladder. Tap to climb.',high:'We are up high! Ready? Tap to slide down.',whee:'Wheee! Down the slide! Now we are low.',
  swingWait:'Someone is on the swing. Let us wait for our turn.',swingTurn:'Thank you, friend! Now it is your turn. Tap to push.',swingDone:'Great swinging! Let us give someone else a turn.',
  seesaw:'The seesaw! Tap to go up and down.',seeUp:'You are up! Teddy is down.',seeDown:'You are down! Teddy is up.',
  sand:'The sandbox! Tap to dig and build.',sand1:'Dig, dig, dig!',sand2:'Pat the sand.',sand3:'A sandcastle! Great building!',
  dome:'The climbing dome! Tap to climb up.',domeUp:'Higher and higher!',domeTop:'You are at the top! You are so high!',domeDown:'Now climb down. Down, down, down.',domeLow:'Back on the ground. Good climbing!',
  parkBye:'What a fun playground! Say thank you and bye bye!',walkBack:'Let us walk back to the plane.',
  food:'Let us go to the diner! We can watch the planes.',sit:'Here is our table. Let us sit down. Here is the menu.',
  pickMain:'What would you like to eat? Tap a picture.',please:'Can you say please? Tap please.',pleaseYes:'Please! Good manners!',
  pickFruit:'Now pick a fruit or a veggie. They help you grow strong!',pickDrink:'What would you like to drink?',
  waiter:'Here comes the waiter with your food!',thank:'Can you say thank you? Tap thank you.',thankYes:'Thank you! Good manners!',
  eat:'Let us count. Tap the food to eat it!',allGone:'All gone! Yum, yum!',sip:'Sip, sip, through the straw!',
  napkin:'Wipe your hands with the napkin.',clean:'Clean hands! All done.',pay:'Time to pay. Tap the coins.',paid:'Ding! All paid. Thank you!',foodBye:'Bye bye, diner! Back to the plane.'};
const FG_PUSH=['One push!','Two pushes!','Three pushes!','Four pushes!','Five pushes! Wheee!'];
const FG_STEP=['Up! One.','Up! Two.','Up! Three. We are at the top!'];
const FG_MAIN=[['🥞','Plane pancakes','Plane pancakes! Shaped like airplanes!'],['🍗','Chicken nuggets','Chicken nuggets! Yum!'],['🍝','Noodles','Noodles! Yum!'],['🥪','A sandwich','A sandwich! Yum!']];
const FG_FRUIT=[['🍎','A red apple! Crunch!'],['🍌','A yellow banana!'],['🥕','An orange carrot!'],['🥦','Green broccoli! Like little trees!'],['🍓','Red strawberries!']];
const FG_DRINK=[['🥛','A cup of milk!'],['🧃','Apple juice!'],['💧','Cold water!']];
(function(){
  const css=`
#fgNw{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:8;display:flex;gap:12px;padding:10px 14px;border-radius:30px;background:rgba(255,255,255,.75);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 18px #0004}
#fgNw button{width:clamp(84px,24vmin,116px);height:clamp(84px,24vmin,116px);border-radius:24px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:15px;line-height:1.1;box-shadow:0 5px 0 #0003}
#fgNw button span{font-size:clamp(38px,11vmin,54px);line-height:1.1}#fgNw button:active{transform:translateY(4px)}
#fgAir.nw{background:linear-gradient(#8fd3ff,#d9f2ff 46%,#8fd16a 46%,#5fae45)}
#fgAir.diner{background:linear-gradient(#ffe8c7,#f6d3a1)}
.fgSv{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.fgK{position:absolute;font-size:13vmin;line-height:1;transform:translate(-50%,-100%);transition:left .7s ease,top .7s ease,transform .5s;z-index:3;pointer-events:none}
.fgK.fast{transition:left 1.1s ease-in,top 1.1s ease-in}
.fgAct{position:absolute;right:2%;bottom:4%;min-width:19vmin;height:19vmin;padding:0 3vmin;border-radius:10vmin;background:#ffd23f;font-size:9vmin;line-height:1;box-shadow:0 6px 0 #0004;display:flex;align-items:center;justify-content:center;gap:1vmin;z-index:5;animation:fgPulse 1s ease-in-out infinite;touch-action:manipulation}
.fgAct b{font-size:4.2vmin}.fgAct.off{visibility:hidden}
.fgHub{position:absolute;inset:0;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:2.4vmin;padding:2vmin}
.fgHub button{width:21vmin;height:21vmin;border-radius:22px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:3.6vmin;line-height:1.1;box-shadow:0 5px 0 #0003;position:relative}
.fgHub button span{font-size:11vmin;line-height:1.1}.fgHub button.done::after{content:'✅';position:absolute;right:-6px;top:-8px;font-size:6vmin}
.fgHub button.home{background:#ffd23f}
.fgSwing{position:absolute;left:50%;top:14%;width:0;height:58%;transform-origin:50% 0;z-index:2}
.fgSwing::before,.fgSwing::after{content:'';position:absolute;top:0;height:100%;width:3px;background:#6b4a2b}.fgSwing::before{left:-8vmin}.fgSwing::after{left:8vmin}
.fgSwing i{position:absolute;left:-9vmin;width:18vmin;bottom:-2vmin;height:2.4vmin;background:#d84315;border-radius:6px}
.fgSwing em{position:absolute;left:0;bottom:-.5vmin;transform:translateX(-50%);font-style:normal;font-size:13vmin;line-height:1;transition:opacity .5s,left .9s}
.fgSwing.push{animation:fgPushA 1.6s ease-in-out}@keyframes fgPushA{25%{transform:rotate(-28deg)}70%{transform:rotate(22deg)}}
.fgPlank{position:absolute;left:22%;width:56%;top:74%;height:3.2%;background:#1e88e5;border-radius:8px;transition:transform .8s ease-in-out;z-index:2}
.fgPlank em{position:absolute;bottom:100%;font-style:normal;font-size:12vmin;line-height:1}.fgPlank em.a{left:0}.fgPlank em.b{right:0}
.fgSand{position:absolute;left:18%;right:18%;top:66%;bottom:6%;background:#f3d58a;border:8px solid #b9894f;border-radius:16px}
.fgCastle{position:absolute;left:50%;top:80%;transform:translate(-50%,-100%) scale(.1);font-size:20vmin;line-height:1;transition:transform .6s cubic-bezier(.3,1.6,.5,1);z-index:2}
.fgDinerWin{position:absolute;left:2%;right:2%;top:0;height:40%;border:9px solid #8d5524;border-radius:16px;background:linear-gradient(#7cc4f5,#d6eeff 62%,#8f969f 62%);overflow:hidden}
.fgDinerWin b{position:absolute;top:24%;left:4%;font-size:12vmin;line-height:1;animation:fgTaxi 14s linear infinite alternate}
.fgTable{position:absolute;left:4%;right:4%;bottom:0;height:30%;background:linear-gradient(#c0392b 0 12%,#fff 12% 24%,#c0392b 24% 36%,#fff 36% 48%,#c0392b 48% 60%,#fff 60% 72%,#c0392b 72% 84%,#fff 84%);border-radius:18px 18px 0 0;z-index:3;box-shadow:0 -4px 0 #0002}
.fgPlate{position:absolute;left:50%;top:8%;width:36vmin;height:13vmin;margin-left:-18vmin;border-radius:50%;background:radial-gradient(#fff 55%,#e6e6e6);box-shadow:0 4px 0 #0003;display:flex;align-items:center;justify-content:center;gap:.5vmin;z-index:4}
.fgPlate button{font-size:7.5vmin;line-height:1;background:none;padding:0 .3vmin;transition:transform .3s,opacity .3s}.fgPlate button.gone{transform:scale(0);opacity:0}
.fgPlate .pc{filter:sepia(1) saturate(2.4) hue-rotate(-12deg) brightness(.95)}
.fgCup,.fgNap{position:absolute;top:2%;font-size:10vmin;line-height:1;z-index:4;background:none}.fgCup{right:12%}.fgNap{left:12%}
.fgCup:empty,.fgNap:empty{display:none}
.fgMenu{position:absolute;left:50%;top:3%;transform:translateX(-50%);display:flex;gap:2vmin;padding:2vmin 3vmin;border-radius:22px;background:#fffdf5;border:4px solid #8d5524;box-shadow:0 8px 18px #0004;z-index:6}
.fgMenu button{width:17vmin;height:17vmin;border-radius:18px;background:#fff3d6;font-size:10vmin;line-height:1;box-shadow:0 4px 0 #0002;display:flex;align-items:center;justify-content:center}
.fgMenu button.pl{width:auto;padding:0 4vmin;font-size:6vmin;font-weight:800;background:#ffd23f;animation:fgPulse 1s ease-in-out infinite}
.fgWaiter{position:absolute;right:-20%;top:34%;font-size:15vmin;line-height:1;transition:right 1.4s ease;z-index:2}
.fgWalk{position:absolute;left:0;right:0;bottom:12%;height:10%;background:#c9b48a;border-radius:10px}
/* playground: the big action button gets its own strip (right side in landscape, bottom in portrait), so it never covers the slide, seesaw, sandbox or dome */
#fgAir.nw #fgScene.nwsc{right:calc(12px + 23vmin)}#fgAir.nw .nwsc .fgAct{right:calc(-21vmin - 4px);bottom:4%}
@media (orientation:portrait){.fgAct{right:50%;margin-right:-11vmin;bottom:3%}.fgHub button{width:26vmin;height:26vmin}.fgMenu{flex-wrap:wrap;justify-content:center;width:92%}
  #fgAir.nw #fgScene.nwsc{right:0;bottom:25vmin}#fgAir.nw .nwsc .fgAct{right:50%;bottom:-22vmin}}`;
  const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
  const d=document.createElement('div');d.innerHTML='<div id="fgNw" class="hide"><button data-n="park"><span>🛝</span>Playground</button><button data-n="food"><span>🍔</span>Diner</button><button data-n="fly"><span>✈️</span>Fly again</button></div>';document.body.appendChild(d.firstChild);
  fgEl('fgNw').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audioInit();const n=b.dataset.n;fgEl('fgNw').classList.add('hide');
    if(n==='fly'){FG.nwOn=false;openPicker();}else if(typeof nwoEnter==='function'){NWO.from='fly';NWO.next=n;setMode('norwood');}else fgStart(n);});})();
/* watch for a landing at Norwood (called every frame from fgUpd) */
function fgNwWatch(){if(F.done&&F.dest==='norwood'&&F.phase==='fly'&&!FG.on&&FG.nwFid!==F.fid){F.fid=(F.fid||0)+1;FG.nwFid=F.fid;FG.nwAt=performance.now()+3400;}
  if(FG.nwAt&&performance.now()>FG.nwAt){FG.nwAt=0;if(mode==='fly'&&F.done&&!FG.on)fgNwOffer(false);}}
function fgNwOffer(again){FG.nwOn=true;$('hFly').classList.add('hide');beacon.visible=blabel.visible=false;if(PL)PL.visible=true;fgEl('fgNw').classList.remove('hide');say(again?FG_NW.next:FG_NW.hello);fgCap('🛬',again?'Where next?':'Norwood! Where shall we go?',4000);}
function fgNwScene(cls,html){fgEl('fgAir').className=cls;return fgScene('nwsc',html);}
/* walking from the plane (or back to it) */
function fgNwWalk(back,then){const s=fgNwScene(back?'nw':'nw','<div class="fgWalk"></div><div class="fgK" style="left:'+(back?'14%':'88%')+';top:84%;font-size:16vmin">✈️</div><div class="fgK" id="fgKid" style="left:'+(back?'86%':'16%')+';top:86%">🧒</div>'+
    (back?'':'<div class="fgK" style="left:84%;top:84%;font-size:16vmin">'+(FG.on==='park'?'🛝':'🏠')+'</div>'));
  const k=fgEl('fgKid');k.style.transition='left 3.2s linear';fgLater(.3,()=>{k.style.left=back?'22%':'74%';});for(let i=0;i<6;i++)fgLater(.4+i*.5,()=>tone(260+(i%2)*60,.08,'triangle',.08));fgLater(3.8,then);}
/* ---------- playground ---------- */
const FG_PG=[['slide','🛝','Slide'],['swing','🪢','Swings'],['seesaw','⚖️','Seesaw'],['sand','🏖️','Sandbox'],['dome','🧗','Climb']];
function fgParkStart(){FG.done={};fgCnt('');say(FG_NW.walkPark);fgCap('🛝','To the playground!',3200);fgNwWalk(false,fgParkHub);}
function fgParkHub(){if(FG.on!=='park')return;const s=fgNwScene('nw','<div class="fgHub">'+FG_PG.map(p=>'<button data-p="'+p[0]+'"'+(FG.done[p[0]]?' class="done"':'')+'><span>'+p[1]+'</span>'+p[2]+'</button>').join('')+'<button class="home" data-p="home"><span>✈️</span>Back</button></div>');
  if(!FG.hubSaid){FG.hubSaid=1;say(FG_NW.park);fgCap('👆','Tap one to play!',3000);}
  s.querySelector('.fgHub').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;audioInit();tone(700,.1,'sine',.12);const p=b.dataset.p;
    if(p==='home'){say(FG_NW.parkBye);fgCap('👋','Thank you, playground!',3000);fgLater(3.2,()=>{say(FG_NW.walkBack);fgNwWalk(true,()=>{fgStop();fgNwOffer(true);});});s.innerHTML='';}
    else ({slide:fgSlide,swing:fgSwing,seesaw:fgSeesaw,sand:fgSand,dome:fgDome})[p]();});}
function fgActBtn(s,e,t,fn){const b=document.createElement('button');b.className='fgAct';b.innerHTML=e+(t?'<b>'+t+'</b>':'');s.appendChild(b);b.addEventListener('pointerdown',ev=>{ev.preventDefault();if(b.classList.contains('off')||FG.lock)return;audioInit();fn(b);});return b;}
function fgPgDone(k,star){FG.done[k]=1;if(star)addStar(1);snd.ding();confetti();FG.lock=true;fgLater(3.2,()=>{FG.lock=false;fgParkHub();});}
function fgKid(x,y){const k=fgEl('fgKid');k.style.left=x+'%';k.style.top=y+'%';}
function fgSlide(){const s=fgNwScene('nw','<svg class="fgSv" viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="none" stroke-linecap="round" vector-effect="non-scaling-stroke">'+
    '<line x1="20" y1="92" x2="20" y2="30" stroke="#455a64" stroke-width="6" vector-effect="non-scaling-stroke"/><line x1="27" y1="92" x2="27" y2="30" stroke="#455a64" stroke-width="6" vector-effect="non-scaling-stroke"/>'+
    [80,68,56,44,32].map(y=>'<line x1="20" y1="'+y+'" x2="27" y2="'+y+'" stroke="#78909c" stroke-width="5" vector-effect="non-scaling-stroke"/>').join('')+
    '<line x1="18" y1="30" x2="36" y2="30" stroke="#455a64" stroke-width="8" vector-effect="non-scaling-stroke"/><path d="M34 30 C 52 32, 60 80, 86 88 L 94 88" stroke="#ff7043" stroke-width="22" vector-effect="non-scaling-stroke"/>'+
    '<path d="M34 30 C 52 32, 60 80, 86 88 L 94 88" stroke="#ffca28" stroke-width="10" vector-effect="non-scaling-stroke"/></g></svg><div class="fgK" id="fgKid" style="left:23.5%;top:92%">🧒</div>');
  FG.st2=0;say(FG_NW.slide);fgCap('🪜','Tap to climb!',3000);
  fgActBtn(s,'⬆️','Climb',b=>{if(FG.st2<3){const y=[72,52,30][FG.st2];fgKid(23.5,y);say(FG_STEP[FG.st2]);fgCap('⬆️',''+(FG.st2+1),1500);tone(400+FG.st2*120,.15,'triangle',.14);FG.st2++;
      if(FG.st2===3){b.innerHTML='🛝<b>Slide!</b>';fgLater(1.6,()=>{say(FG_NW.high);fgCap('⬆️','Up high!',2400);});}}
    else{b.classList.add('off');const k=fgEl('fgKid');k.classList.add('fast');fgKid(55,60);fgLater(1.1,()=>fgKid(88,88));tone(900,1.4,'sine',.08);[880,784,659,523].forEach((f,i)=>tone(f,.3,'triangle',.1,.2+i*.25));
      fgLater(2.3,()=>{say(FG_NW.whee);fgCap('⬇️','Wheee! Low again!',2800);fgPgDone('slide',true);});}});}
function fgSwing(){const s=fgNwScene('nw','<svg class="fgSv" viewBox="0 0 100 100" preserveAspectRatio="none"><g stroke-linecap="round"><line x1="26" y1="96" x2="38" y2="12" stroke="#8e24aa" stroke-width="9" vector-effect="non-scaling-stroke"/><line x1="74" y1="96" x2="62" y2="12" stroke="#8e24aa" stroke-width="9" vector-effect="non-scaling-stroke"/><line x1="34" y1="13" x2="66" y2="13" stroke="#8e24aa" stroke-width="10" vector-effect="non-scaling-stroke"/></g></svg>'+
    '<div class="fgSwing"><i></i><em>👧</em></div><div class="fgK" id="fgKid" style="left:18%;top:94%">🧒</div>');
  FG.st2=0;FG.lock=true;say(FG_NW.swingWait);fgCap('⏳','Wait for our turn…',3600);const sw=s.querySelector('.fgSwing'),em=sw.querySelector('em');
  const push=()=>{sw.classList.remove('push');void sw.offsetWidth;sw.classList.add('push');};push();fgLater(1.7,push);fgLater(3.4,push);
  fgLater(5.4,()=>{em.style.opacity=0;});fgLater(6.2,()=>{em.textContent='🧒';em.style.opacity=1;fgEl('fgKid').style.opacity=0;FG.lock=false;say(FG_NW.swingTurn);fgCap('🙂','Your turn! Tap to push.',3200);});
  fgActBtn(s,'👐','Push',b=>{if(FG.st2>=5)return;push();say(FG_PUSH[FG.st2]);FG.st2++;fgCap('👐',FG.st2+(FG.st2>1?' pushes':' push'),1500);puff(.08,.6,500);
    if(FG.st2>=5){b.classList.add('off');fgLater(2.4,()=>{say(FG_NW.swingDone);fgCap('🤝','Now someone else gets a turn',3000);fgPgDone('swing',true);});}else{FG.lock=true;fgLater(1.4,()=>{FG.lock=false;});}});}
function fgSeesaw(){const s=fgNwScene('nw','<svg class="fgSv" viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points="44,96 56,96 50,76" fill="#546e7a"/></svg><div class="fgPlank"><em class="a">🧒</em><em class="b">🧸</em></div>');
  FG.st2=0;say(FG_NW.seesaw);fgCap('⚖️','Tap to go up and down!',3000);const pl=s.querySelector('.fgPlank');
  fgActBtn(s,'⬆️⬇️','',b=>{const up=FG.st2%2===0;pl.style.transform='rotate('+(up?12:-12)+'deg)';say(up?FG_NW.seeUp:FG_NW.seeDown);fgCap(up?'⬆️':'⬇️',up?'You are UP!':'You are DOWN!',2000);tone(up?660:440,.25,'triangle',.14);FG.st2++;
    FG.lock=true;fgLater(2,()=>{FG.lock=false;});if(FG.st2>=4){b.classList.add('off');fgLater(2.3,()=>{pl.style.transform='';fgPgDone('seesaw',true);});}});}
function fgSand(){const s=fgNwScene('nw','<div class="fgSand"></div><div class="fgK" style="left:30%;top:86%;font-size:9vmin">🪣</div><div class="fgCastle">🏰</div><div class="fgK" id="fgKid" style="left:72%;top:80%">🧒</div>');
  FG.st2=0;say(FG_NW.sand);fgCap('🏖️','Tap to dig and build!',3000);const c=s.querySelector('.fgCastle');
  fgActBtn(s,'🪣','Build',b=>{FG.st2++;c.style.transform='translate(-50%,-100%) scale('+[.1,.35,.65,1][FG.st2]+')';puff(.15,.25,700);tone(300+FG.st2*100,.12,'triangle',.12);say([FG_NW.sand1,FG_NW.sand2,FG_NW.sand3][FG.st2-1]);fgCap('🏰',['Dig!','Pat!','A sandcastle!'][FG.st2-1],1800);
    FG.lock=true;fgLater(1.3,()=>{FG.lock=false;});if(FG.st2>=3){b.classList.add('off');fgPgDone('sand',true);}});}
function fgDome(){const arcs=[35,26,17].map(r=>'<path d="M'+(50-r)+' 96 A '+r+' '+(r*1.55)+' 0 0 1 '+(50+r)+' 96" fill="none" stroke="#e53935" stroke-width="6" vector-effect="non-scaling-stroke"/>').join('');
  const s=fgNwScene('nw','<svg class="fgSv" viewBox="0 0 100 100" preserveAspectRatio="none">'+arcs+[-1,-.5,0,.5,1].map(k=>'<line x1="50" y1="42" x2="'+(50+k*35)+'" y2="96" stroke="#1e88e5" stroke-width="5" vector-effect="non-scaling-stroke"/>').join('')+'</svg><div class="fgK" id="fgKid" style="left:30%;top:96%">🧒</div>');
  FG.st2=0;say(FG_NW.dome);fgCap('🧗','Tap to climb up!',3000);const P=[[36,76],[42,60],[50,46],[42,62],[34,80],[28,96]];
  fgActBtn(s,'⬆️','Climb',b=>{const i=FG.st2;fgKid(P[i][0],P[i][1]);FG.st2++;tone(i<3?420+i*120:780-(i-3)*140,.15,'triangle',.13);FG.lock=true;fgLater(1.4,()=>{FG.lock=false;});
    if(i===0)say(FG_NW.domeUp);else if(i===2){say(FG_NW.domeTop);fgCap('🙌','At the top! So high!',2600);b.innerHTML='⬇️<b>Down</b>';fgLater(2.8,()=>{say(FG_NW.domeDown);});}
    else if(i===5){b.classList.add('off');say(FG_NW.domeLow);fgCap('🙂','Back on the ground!',2600);fgPgDone('dome',true);}});}
/* ---------- the diner ---------- */
function fgFoodStart(){fgCnt('');say(FG_NW.food);fgCap('🍔','To the diner!',3200);fgNwWalk(false,fgDiner);}
function fgDiner(){if(FG.on!=='food')return;const s=fgNwScene('diner','<div class="fgDinerWin"><b>✈️</b></div><div class="fgK" id="fgKid" style="left:50%;top:74%">🧒</div><div class="fgWaiter">🤵</div>'+
    '<div class="fgTable"><div class="fgPlate"></div><button class="fgCup"></button><button class="fgNap"></button></div>');
  FG.food={};say(FG_NW.sit);fgCap('🍽️','Our table',3000);fgLater(4.2,()=>fgMenu('main'));}
function fgMenu(step){if(FG.on!=='food')return;const s=fgEl('fgScene');const old=s.querySelector('.fgMenu');if(old)old.remove();const m=document.createElement('div');m.className='fgMenu';
  const list=step==='main'?FG_MAIN:step==='fruit'?FG_FRUIT:step==='drink'?FG_DRINK:null;
  if(list)m.innerHTML=list.map((q,i)=>'<button data-i="'+i+'">'+q[0]+'</button>').join('');
  else m.innerHTML='<button class="pl" data-i="0">🙏 '+(step==='please'?'Please':'Thank you')+'</button>';
  s.appendChild(m);
  if(step==='main'){say(FG_NW.pickMain);fgCap('📋','What would you like?',3000);}else if(step==='fruit'){say(FG_NW.pickFruit);fgCap('🍎','A fruit or a veggie',3000);}
  else if(step==='drink'){say(FG_NW.pickDrink);fgCap('🥤','Something to drink',3000);}else if(step==='please'){say(FG_NW.please);fgCap('🙏','Say please',3000);}else{say(FG_NW.thank);fgCap('🙏','Say thank you',3000);}
  m.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||FG.lock)return;e.preventDefault();audioInit();const i=+b.dataset.i;tone(760,.12,'sine',.14);FG.lock=true;m.remove();
    if(step==='main'){FG.food.main=i;say(FG_MAIN[i][2]);fgCap(FG_MAIN[i][0],FG_MAIN[i][1],2600);fgLater(2.8,()=>{FG.lock=false;fgMenu('please');});}
    else if(step==='please'){say(FG_NW.pleaseYes);fgCap('🙏','Please! Good manners!',2400);addStar(1);fgLater(2.4,()=>{FG.lock=false;fgMenu('fruit');});}
    else if(step==='fruit'){FG.food.fruit=i;say(FG_FRUIT[i][1]);fgCap(FG_FRUIT[i][0],'Healthy choice!',2600);fgLater(2.8,()=>{FG.lock=false;fgMenu('drink');});}
    else if(step==='drink'){FG.food.drink=i;say(FG_DRINK[i][1]);fgCap(FG_DRINK[i][0],'Yum!',2200);fgLater(2.4,()=>{FG.lock=false;fgServe();});}
    else{say(FG_NW.thankYes);fgCap('🙏','Thank you! Good manners!',2400);addStar(1);fgLater(2.6,()=>{FG.lock=false;fgEat();});}});}
function fgServe(){const s=fgEl('fgScene'),w=s.querySelector('.fgWaiter');say(FG_NW.waiter);fgCap('🤵','Here comes the food!',3000);w.style.right='14%';
  fgLater(1.8,()=>{const p=s.querySelector('.fgPlate'),M_=FG_MAIN[FG.food.main];p.innerHTML=[0,1,2].map(()=>'<button class="'+(FG.food.main===0?'pc':'')+'">'+(FG.food.main===0?'✈️':M_[0])+'</button>').join('')+'<button>'+FG_FRUIT[FG.food.fruit][0]+'</button>';
    s.querySelector('.fgCup').textContent=FG_DRINK[FG.food.drink][0];s.querySelector('.fgNap').textContent='🧻';snd.ding();});
  fgLater(3.4,()=>{w.style.right='-20%';fgMenu('thank');});}
function fgEat(){const s=fgEl('fgScene'),p=s.querySelector('.fgPlate');FG.bites=0;say(FG_NW.eat);fgCap('😋','Tap the food to eat it!',3000);[...p.children].forEach(b=>b.classList.add('glowf'));
  p.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||b.classList.contains('gone')||FG.on!=='food')return;e.preventDefault();audioInit();b.classList.add('gone');FG.bites++;tone(500+FG.bites*80,.1,'triangle',.13);puff(.06,.1,1500);
    if(FG.bites<4){say(FG_CNTN[FG.bites-1]);fgCap('😋',''+FG.bites,1300);}else{say(FG_NW.allGone);fgCap('😋','All gone! Yum!',2400);addStar(1);fgLater(2.6,fgSip);}});}
function fgSip(){if(FG.on!=='food')return;const s=fgEl('fgScene'),c=s.querySelector('.fgCup');FG.sips=0;say(FG_NW.sip);fgCap('🥤','Tap the cup to sip',2600);c.classList.add('fgAct');c.style.position='absolute';
  c.addEventListener('pointerdown',e=>{e.preventDefault();if(FG.sips>=3||FG.on!=='food')return;FG.sips++;tone(300,.25,'sawtooth',.04);puff(.1,.3,400);if(FG.sips>=3){c.classList.remove('fgAct');fgLater(1,fgNapkin);}});}
function fgNapkin(){if(FG.on!=='food')return;const s=fgEl('fgScene'),n=s.querySelector('.fgNap');FG.wipes=0;say(FG_NW.napkin);fgCap('🧻','Tap the napkin to wipe',2600);n.classList.add('fgAct');n.style.position='absolute';
  n.addEventListener('pointerdown',e=>{e.preventDefault();if(FG.wipes>=3||FG.on!=='food')return;FG.wipes++;puff(.12,.25,2000);if(FG.wipes>=3){n.classList.remove('fgAct');say(FG_NW.clean);fgCap('🙌','Clean hands!',2200);fgLater(2.4,fgPay);}});}
function fgPay(){if(FG.on!=='food')return;const s=fgEl('fgScene');say(FG_NW.pay);fgCap('🪙','Tap the coins to pay',2600);
  fgActBtn(s,'🪙','Pay',b=>{b.classList.add('off');tone(1568,.15,'sine',.16);tone(2093,.5,'sine',.14,.12);say(FG_NW.paid);fgCap('🛎️','Ding! All paid. Thank you!',2600);addStar(1);confetti();
    fgLater(3,()=>{say(FG_NW.foodBye);fgCap('👋','Bye bye, diner!',2400);fgNwWalk(true,()=>{fgStop();fgNwOffer(true);});});});}
