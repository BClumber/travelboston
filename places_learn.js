'use strict';
/* =====================================================================
   LEARNING PLACES: ten picture-book outings with the girl, Mom and Dad (an overlay over the scene).
   Each place is a painted scene with spoken lessons and big tap activities (find it, count, in order, choose,
   plus special ones: dial 9-1-1, brush teeth, play the xylophone, follow a letter to Grandma).
     weather   Blue Hills weather station: hot and cold, wind, rain gauge, clouds, dress for the weather, rainbow
     grocery   the grocery store: the picture list, colours, cold things go in the freezer, paying with coins
     fire      the fire station: gear, the truck, stop drop and roll, a smoke alarm, call 9-1-1, the meeting place
     police    the police station: if you get lost, your name, crossing the street, seat belts
     library   the Boston Public Library: letters, inside voice, a story, returning books
     doctor    the doctor and the dentist: scale, height, heartbeat, say ahh, brushing teeth, a sticker
     farm      Drumlin Farm: animal sounds, what animals give us, planting a seed, feeding time
     post      the post office: a letter to Grandma, stamp, mailbox, how a letter travels
     build     the construction site: which machine does which job, shapes in a building, hard hats, stacking
     music     the music room at Symphony Hall: instruments, loud and soft, fast and slow, high and low, play a song
   Hidden around the game (subway stops and Car Ride signs) and in the grown-up secret panel.
   Spoken lines play in the phone's voice until they are recorded (lpLines()).
   ===================================================================== */
(function(){
const P={open:false,k:null,i:0,st:null,t:0,raf:0,last:0,items:[],tapped:0,onClose:null,paused0:false,busy:false,stars:0};
const sh=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const N=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
/* ---------- the places: each step is {s:spoken, c:caption, e:emoji} plus one activity ---------- */
const PL={
 weather:{t:'⛅ The Weather Station',bg:'sky',where:'Blue Hills',steps:[
  {e:'⛅',c:'The weather station',s:'Welcome to the weather station on top of Great Blue Hill! People here have watched the weather for more than one hundred years.'},
  {e:'🌡️',c:'Hot or cold?',s:'A thermometer tells us if it is hot or cold. Which one is hot?',pick:[['☀️','Sunny beach',1],['⛄','Snowman',0],['🧊','Ice',0]],ok:'Yes! The sunny beach is hot!'},
  {e:'🌬️',c:'Which way is the wind?',s:'The wind sock shows the wind. It blows away from the wind, like a flag. Tap the wind sock!',find:'windsock',items:[['🎐','windsock'],['🌳','tree'],['🏠','house']],ok:'Whoosh! The wind is blowing!'},
  {e:'🌧️',c:'Count the raindrops',s:'The rain gauge catches the rain, so we can measure it. Count the raindrops!',count:5,ce:'💧'},
  {e:'☁️',c:'Clouds',s:'Big white fluffy clouds mean a nice day. Dark gray clouds mean rain is coming. Which cloud brings rain?',pick:[['🌧️','Dark rain cloud',1],['⛅','Fluffy cloud',0],['☀️','No clouds',0]],ok:'Yes! Dark clouds bring the rain!'},
  {e:'☔',c:'Dress for the weather',s:'It is raining today! What should we wear?',pick:[['☔','Raincoat and umbrella',1],['🩱','Swim suit',0],['🧤','Mittens only',0]],ok:'Yes! A raincoat and umbrella keep us dry!'},
  {e:'🌈',c:'Rainbow colors',s:'After the rain comes a rainbow! Tap the colors in order: red, orange, yellow, green, blue, purple.',order:['🟥','🟧','🟨','🟩','🟦','🟪'],ok:'A beautiful rainbow!'},
  {e:'⭐',c:'Weather helper!',s:'You are a great weather helper! Now you know how to read the weather.',end:1}]},
 grocery:{t:'🛒 The Grocery Store',bg:'store',where:'the market',steps:[
  {e:'🛒',c:'Shopping with Mom and Dad',s:'We are going shopping! Mom made a list with pictures. Let us push the cart.'},
  {e:'🍌',c:'Find the bananas',s:'First on the list: bananas! Can you find the yellow bananas?',find:'banana',items:[['🍌','banana'],['🍎','apple'],['🥕','carrot'],['🍇','grapes']],ok:'Yellow bananas! In the cart.'},
  {e:'🍎',c:'Three apples',s:'Now we need three red apples. Tap three apples!',count:3,ce:'🍎'},
  {e:'🥛',c:'Cold things',s:'Milk and ice cream must stay cold. Which one goes in the freezer?',pick:[['🍦','Ice cream',1],['🍞','Bread',0],['🍌','Banana',0]],ok:'Yes! Ice cream goes in the freezer so it does not melt!'},
  {e:'🥦',c:'Healthy food',s:'Which one is a vegetable?',pick:[['🥦','Broccoli',1],['🍪','Cookie',0],['🍭','Lollipop',0]],ok:'Broccoli! It helps you grow big and strong!'},
  {e:'🧺',c:'Heavy at the bottom',s:'At the checkout we bag the food. Heavy things go on the bottom, so the bread does not get squished. Tap the heavy milk first, then the bread!',order:['🥛','🍞'],ok:'Milk on the bottom, bread on top. Smart!'},
  {e:'🪙',c:'Pay with coins',s:'Time to pay! It costs three dollars. Count three coins!',count:3,ce:'🪙'},
  {e:'⭐',c:'Great shopper!',s:'Thank you! Have a nice day! You are a great shopper!',end:1}]},
 fire:{t:'🚒 The Fire Station',bg:'firehouse',where:'the firehouse',steps:[
  {e:'🚒',c:'The fire station',s:'This is the fire station! The firefighters keep us safe. Look at the big red fire truck!'},
  {e:'👩‍🚒',c:'Firefighter gear',s:'Firefighters wear special clothes. Tap the helmet, the coat and the boots!',order:['⛑️','🧥','🥾'],ok:'Helmet, coat and boots. Ready to help!'},
  {e:'🪜',c:'The fire truck',s:'The fire truck carries a tall ladder, long hoses, and fire extinguishers. Tap the fire extinguisher!',find:'ext',items:[['🪜','ladder'],['🧯','ext'],['🔔','bell']],ok:'Psssh! A fire extinguisher puts out small fires.'},
  {e:'🚨',c:'The smoke alarm',s:'Beep beep beep! That is a smoke alarm. When it beeps, what do we do?',pick:[['🚪','Go outside fast',1],['🙈','Hide under the bed',0],['🧸','Get toys first',0]],ok:'Yes! Get out fast, and never hide. Firefighters need to find you!',beep:1},
  {e:'🔥',c:'Stop, drop and roll',s:'If your clothes ever catch fire: stop, drop, and roll! Tap them in order.',order:['✋','⬇️','🔄'],ok:'Stop, drop and roll! Great job!'},
  {e:'☎️',c:'Call 9-1-1',s:'In an emergency, a grown-up calls 9-1-1. Tap nine, one, one on the phone!',dial:'911',ok:'9-1-1! Help is on the way.'},
  {e:'🌳',c:'The meeting place',s:'Every family picks a meeting place outside, like a big tree. Then everyone knows you are safe!'},
  {e:'⭐',c:'Junior firefighter!',s:'You are a junior firefighter! Here is your sticker badge!',end:1}]},
 police:{t:'🚓 The Police Station',bg:'police',where:'the police station',steps:[
  {e:'🚓',c:'The police station',s:'This is the police station. Police officers help people and keep everyone safe.'},
  {e:'👮',c:'If you get lost',s:'If you ever get lost, stay where you are, and look for a helper. Who is a good helper?',pick:[['👮','A police officer',1],['🐕','A dog',0],['🚗','A car',0]],ok:'Yes! A police officer, or a mom with kids, can help you find your family.'},
  {e:'🗣️',c:'Know your name',s:'Helpers will ask your name, and your mom or dad\'s name. Can you say your name out loud? Great!'},
  {e:'🚦',c:'Crossing the street',s:'At the crosswalk, wait for the walking person light. Which light means walk?',pick:[['🚶','Walking person',1],['✋','Red hand',0]],ok:'The walking person means walk. Hold a grown-up\'s hand!'},
  {e:'👀',c:'Look both ways',s:'Before crossing, look left, look right, and look left again. Tap left, right, left!',order:['⬅️','➡️','⬅️'],ok:'Left, right, left. All clear!'},
  {e:'🔒',c:'Buckle up',s:'In the car, everyone wears a seat belt, and kids sit in their car seat. Click!'},
  {e:'⭐',c:'Safety star!',s:'You are a safety star! The officer gives you a sticker badge!',end:1}]},
 library:{t:'📚 The Library',bg:'library',where:'Boston Public Library',steps:[
  {e:'📚',c:'Boston Public Library',s:'This is the Boston Public Library at Copley Square. It is full of books, and you can borrow them for free!'},
  {e:'🤫',c:'Inside voice',s:'In the library, we use a quiet inside voice. Which one is an inside voice?',pick:[['🤫','Whisper',1],['📣','Shout',0]],ok:'Shh! A whisper is just right.'},
  {e:'🔤',c:'Find the letter',s:'Books about animals are on the shelf with the letter A. Find the letter A!',find:'A',items:[['A','A'],['B','B'],['M','M'],['S','S']],txt:1,ok:'A! A is for animals!'},
  {e:'🐻',c:'Story time',s:'Story time! Once upon a time, a little bear could not sleep. He counted the stars. One, two, three. And then he yawned, and fell fast asleep. The end!'},
  {e:'⭐',c:'Count the stars',s:'How many stars did the bear count? Tap them!',count:3,ce:'⭐'},
  {e:'🪪',c:'Library card',s:'To borrow a book, we show our library card. Tap the card!',find:'card',items:[['🪪','card'],['🍕','pizza'],['🧦','sock']],ok:'Beep! The book is yours for three weeks.'},
  {e:'📥',c:'Return the book',s:'When we finish, we bring the book back, so other kids can read it too. Tap the book into the return slot!',find:'book',items:[['📕','book']],ok:'Thunk! Thank you for bringing it back!'},
  {e:'⭐',c:'Book lover!',s:'You are a book lover! Reading every day makes your brain grow!',end:1}]},
 doctor:{t:'🩺 Doctor and Dentist',bg:'clinic',where:'the doctor',steps:[
  {e:'🩺',c:'Check-up day',s:'Today is check-up day! The doctor helps us stay healthy. Mom and Dad are right here with you.'},
  {e:'⚖️',c:'Step on the scale',s:'First we step on the scale to see how much we weigh. Tap the scale!',find:'scale',items:[['⚖️','scale']],ok:'Wow, you are growing!'},
  {e:'📏',c:'How tall?',s:'Now stand up tall against the wall. Who is the tallest?',pick:[['👨','Dad',1],['👧','You',0],['🧸','Teddy',0]],ok:'Dad is the tallest, and you are getting taller every day!'},
  {e:'❤️',c:'Listen to your heart',s:'The doctor listens to your heart with a stethoscope. It goes bump bump, bump bump. Tap four heartbeats!',count:4,ce:'❤️',heart:1},
  {e:'😮',c:'Say ahh',s:'Open wide and say ahh! The doctor looks in your mouth with a little light. Ahhh!'},
  {e:'🪥',c:'Brushing teeth',s:'Now the dentist! We brush our teeth two times every day. Tap each tooth to brush it clean!',brush:8,ok:'Sparkly clean teeth!'},
  {e:'🍎',c:'Healthy snack',s:'Which snack is good for your teeth?',pick:[['🍎','Apple',1],['🍬','Candy',0],['🥤','Soda',0]],ok:'Crunchy apples are great for your teeth!'},
  {e:'⭐',c:'Brave and healthy!',s:'You were so brave! Here is a sticker from the doctor!',end:1}]},
 farm:{t:'🐄 Drumlin Farm',bg:'farm',where:'Drumlin Farm',steps:[
  {e:'🚜',c:'Drumlin Farm',s:'Welcome to Drumlin Farm! Mass Audubon takes care of this farm, with lots of animals and gardens.'},
  {e:'🐄',c:'Who says moo?',s:'Who says moo?',pick:[['🐄','Cow',1],['🐑','Sheep',0],['🐔','Hen',0]],ok:'Moooo! The cow says moo!'},
  {e:'🐑',c:'Who says baa?',s:'Who says baa?',pick:[['🐖','Pig',0],['🐑','Sheep',1],['🦆','Duck',0]],ok:'Baaa! The sheep says baa!'},
  {e:'🥚',c:'What do animals give us?',s:'Hens give us eggs. Tap the hen to find the eggs!',find:'hen',items:[['🐔','hen'],['🐄','cow'],['🐑','sheep']],ok:'Eggs! Cows give milk, and sheep give wool for sweaters.'},
  {e:'🥚',c:'Collect the eggs',s:'Let us collect the eggs. Count them!',count:4,ce:'🥚'},
  {e:'🌱',c:'Plant a seed',s:'Now let us plant a seed! Dig a hole, put in the seed, give it water, and wait for the sun. Tap them in order!',order:['🕳️','🌰','💧','☀️'],ok:'Look! A little sprout is growing!'},
  {e:'🥕',c:'Feeding time',s:'The bunny is hungry. What does a bunny like to eat?',pick:[['🥕','Carrot',1],['🍕','Pizza',0],['🍩','Donut',0]],ok:'Crunch crunch! Bunnies love carrots!'},
  {e:'⭐',c:'Farm friend!',s:'You are a great farm friend! The animals say thank you!',end:1}]},
 post:{t:'✉️ The Post Office',bg:'post',where:'the post office',steps:[
  {e:'✉️',c:'A letter to Grandma',s:'Let us send a letter to Grandma! First we draw her a picture. Pick a picture to send.',pick:[['🌈','Rainbow',1],['🐶','Puppy',1],['🚂','Train',1]],ok:'Grandma will love it!'},
  {e:'💌',c:'In the envelope',s:'Fold the letter and put it in the envelope. Then we write Grandma\'s address, so the mail carrier knows where to bring it.'},
  {e:'🏷️',c:'A stamp',s:'Every letter needs a stamp in the corner. That pays for the trip. Tap the stamp!',find:'stamp',items:[['🏷️','stamp'],['🧦','sock'],['🍌','banana']],ok:'Stamp on! Ready to go!'},
  {e:'📦',c:'Big and small',s:'At the post office there are big boxes and small letters. Which one is the big box?',pick:[['📦','Big box',1],['✉️','Little letter',0]],ok:'The big box! It needs more stamps, too.'},
  {e:'🚚',c:'The letter\'s trip',s:'Now watch the letter travel! First a mail truck, then an airplane, then another truck, all the way to Grandma\'s mailbox! Tap them in order.',order:['🚚','✈️','🚚','📬'],ok:'Grandma got your letter!'},
  {e:'👵',c:'Grandma says',s:'Grandma says: thank you for my beautiful picture! I love you!'},
  {e:'⭐',c:'Mail helper!',s:'You are a great mail helper!',end:1}]},
 build:{t:'🏗️ The Construction Site',bg:'build',where:'the construction site',steps:[
  {e:'⛑️',c:'Hard hats on!',s:'At a construction site, everybody wears a hard hat to stay safe. Tap the hard hat to put it on!',find:'hat',items:[['⛑️','hat'],['🎩','tophat'],['🧢','cap']],ok:'Hard hat on! Now we can look.'},
  {e:'🚜',c:'Which machine digs?',s:'Which machine digs big holes in the ground?',pick:[['🚜','Excavator',1],['🚛','Dump truck',0],['🏗️','Crane',0]],ok:'The excavator digs with its big bucket!'},
  {e:'🏗️',c:'Which machine lifts?',s:'Which machine lifts heavy things way up high?',pick:[['🚛','Dump truck',0],['🏗️','Crane',1],['🚜','Excavator',0]],ok:'The tall crane lifts heavy beams up to the top!'},
  {e:'🚛',c:'Which machine carries?',s:'Which truck carries dirt away and dumps it out?',pick:[['🚛','Dump truck',1],['🚒','Fire truck',0],['🚌','School bus',0]],ok:'The dump truck! Beep beep, dump!'},
  {e:'🔺',c:'Shapes in a house',s:'Buildings are made of shapes! The roof is a triangle. Tap the triangle!',find:'tri',items:[['🔺','tri'],['🟦','sq'],['⚪','ci']],ok:'A triangle roof! The door is a rectangle and the window is a circle.'},
  {e:'🧱',c:'Build a tower',s:'Let us build a tower! Count the blocks as you stack them. Tap five blocks!',count:5,ce:'🧱'},
  {e:'⭐',c:'Great builder!',s:'You are a great builder! Someday you can build a whole city!',end:1}]},
 music:{t:'🎻 Symphony Hall',bg:'hall',where:'Symphony Hall',steps:[
  {e:'🎻',c:'Symphony Hall',s:'This is Symphony Hall, where the Boston orchestra plays. It is one of the best concert halls in the whole world!'},
  {e:'🥁',c:'Which instrument?',s:'Listen! Which instrument goes boom boom?',pick:[['🥁','Drum',1],['🎻','Violin',0],['🎺','Trumpet',0]],ok:'Boom boom! The drum!',snd:'drum'},
  {e:'🎺',c:'Which instrument?',s:'Listen! Which instrument goes toot toot?',pick:[['🎻','Violin',0],['🎺','Trumpet',1],['🥁','Drum',0]],ok:'Toot toot! The trumpet!',snd:'trumpet'},
  {e:'🔊',c:'Loud and soft',s:'Music can be loud or soft. Listen. Was that loud or soft?',pick:[['🔊','Loud',1],['🔈','Soft',0]],ok:'That was loud! Now listen to soft. Shh.',snd:'loud'},
  {e:'🐇',c:'Fast and slow',s:'Music can be fast or slow. Listen. Fast or slow?',pick:[['🐇','Fast',1],['🐢','Slow',0]],ok:'Fast, like a bunny!',snd:'fast'},
  {e:'🐦',c:'High and low',s:'Some notes are high like a bird, and some are low like a bear. Listen. High or low?',pick:[['🐦','High',1],['🐻','Low',0]],ok:'High, like a little bird!',snd:'high'},
  {e:'🎶',c:'Play a song',s:'Your turn to play! Tap the colors on the xylophone: red, orange, yellow, green, blue. Play it!',xylo:1,ok:'Beautiful music! The audience claps!'},
  {e:'👏',c:'Bravo!',s:'Bravo! At a concert, we clap at the very end. Clap clap clap! You are a musician!',end:1}]}
};
const XY=[['#e53935',523],['#fb8c00',587],['#fdd835',659],['#43a047',698],['#1e88e5',784],['#8e24aa',880]];

/* ---------- styles + elements ---------- */
const css=document.createElement('style');css.textContent=
'#lp{position:fixed;inset:0;z-index:59;background:#0b1430;color:#1b2550;-webkit-user-select:none;user-select:none;touch-action:manipulation;font-family:inherit}#lp.hide,#lp .hide{display:none!important}#lp canvas{position:absolute;inset:0;width:100%;height:100%}'+
'#lp .top{position:absolute;left:0;right:0;top:0;display:flex;gap:8px;align-items:center;padding:max(8px,env(safe-area-inset-top)) 10px 0}#lp .top button{width:46px;height:46px;border-radius:50%;background:#0006;color:#fff;font-size:22px}'+
'#lp .cap{flex:1;display:flex;align-items:center;gap:10px;justify-content:center;background:#ffffffee;border-radius:18px;padding:6px 12px;min-height:52px;font-weight:800;font-size:clamp(17px,4.4vmin,26px);box-shadow:0 4px 0 #0003}#lp .cap i{font-style:normal;font-size:1.5em}'+
'#lp .pl{background:#fffd;border-radius:14px;padding:6px 10px;font-weight:800}#lp .area{position:absolute;left:0;right:0;top:18%;bottom:24%;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:clamp(10px,3vmin,26px);padding:0 12px}'+
'#lp .it{min-width:clamp(78px,20vmin,150px);min-height:clamp(78px,20vmin,150px);border-radius:26px;background:#fffffff0;box-shadow:0 6px 0 #0004;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:clamp(44px,12vmin,96px);line-height:1;padding:6px 10px;font-weight:800;color:#1b2550}'+
'#lp .it small{font-size:clamp(13px,3.2vmin,18px);margin-top:4px}#lp .it.done{opacity:.35;transform:scale(.9)}#lp .it.ok{background:#c8f7c5}#lp .it.no{animation:lpN .4s}#lp .it.glow{box-shadow:0 0 0 6px #ffd23f,0 6px 0 #0004}@keyframes lpN{30%{transform:translateX(-8px)}70%{transform:translateX(8px)}}'+
'#lp .it.txt{font-family:Georgia,serif}#lp .key{display:grid;grid-template-columns:repeat(3,clamp(64px,16vmin,92px));gap:10px}#lp .key button{height:clamp(64px,16vmin,92px);border-radius:18px;background:#fff;font-size:clamp(28px,8vmin,44px);font-weight:800;color:#1b2550;box-shadow:0 5px 0 #0004}'+
'#lp .dial{width:100%;text-align:center;font-size:40px;font-weight:800;letter-spacing:8px;color:#fff;text-shadow:0 2px 6px #000}#lp .xy{display:flex;gap:6px;align-items:flex-end}#lp .xy button{width:clamp(40px,11vmin,70px);border-radius:10px;box-shadow:0 5px 0 #0005}'+
'#lp .nx{position:absolute;right:14px;bottom:max(16px,env(safe-area-inset-bottom));min-height:60px;padding:0 24px;border-radius:20px;background:#2e9e57;color:#fff;font-weight:800;font-size:22px;box-shadow:0 6px 0 #0005}'+
'#lp .fam{position:absolute;left:12px;bottom:max(14px,env(safe-area-inset-bottom));font-size:clamp(40px,10vmin,70px);line-height:1;pointer-events:none;filter:drop-shadow(0 3px 2px #0004)}'+
'#lp .end{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#0b1430cc;padding:16px}#lp .end .w{background:#fff;border-radius:24px;padding:18px;max-width:420px;text-align:center}#lp .end h2{margin:0;font-size:30px}#lp .end p{font-size:18px}'+
'#lp .end button{min-height:54px;padding:0 18px;margin:4px;border-radius:16px;font-weight:800;font-size:18px;color:#fff;background:#3b6fe0}#lp .end button.g{background:#2e9e57}';
document.head.appendChild(css);
const root=document.createElement('div');root.id='lp';root.className='hide';
root.innerHTML='<canvas></canvas><div class="top"><button class="x" aria-label="Close">✕</button><div class="cap"><i></i><span></span></div><div class="pl st">⭐ 0</div></div><div class="area"></div><div class="fam">👧👩👨</div><button class="nx hide">Next ➜</button>'+
 '<div class="end hide"><div class="w"><h2></h2><p></p><button class="g ag">Again</button><button class="bye">Done</button></div></div>';
document.body.appendChild(root);
const $p=s=>root.querySelector(s),cv=$p('canvas'),g=cv.getContext('2d'),area=$p('.area');
const tn=(f,d,ty,v,w)=>{try{tone(f,d,ty,v,w);}catch(e){}};
const talk=t=>{try{say(t);}catch(e){}};
let W=1,H=1,DPR=1;function resize(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);}

/* ---------- painted backgrounds ---------- */
function bg(k){g.setTransform(DPR,0,0,DPR,0,0);const t=P.t,grad=(a,b,y0,y1)=>{const q=g.createLinearGradient(0,y0||0,0,y1||H);q.addColorStop(0,a);q.addColorStop(1,b);return q;};
  const fl=(c,y)=>{g.fillStyle=c;g.fillRect(0,y,W,H-y);},bx=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);},e=(s,x,y,z)=>{g.font=z+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y);};
  if(k==='sky'){g.fillStyle=grad('#4f8fd8','#cfe6f5');g.fillRect(0,0,W,H);for(let i=0;i<4;i++)e('☁️',((t*12+i*W/3)%(W+200))-100,H*.15+i*30,60);g.fillStyle='#5f8a4a';g.beginPath();g.moveTo(0,H);g.quadraticCurveTo(W*.5,H*.45,W,H);g.fill();
    bx(W*.72,H*.5,W*.12,H*.3,'#8a857c');bx(W*.7,H*.48,W*.16,H*.03,'#6f6a63');e('🌀',W*.78,H*.44,30+Math.sin(t*4)*4);}
  else if(k==='store'){g.fillStyle=grad('#f4f1e8','#e9e2d2');g.fillRect(0,0,W,H);for(let r=0;r<3;r++){bx(0,H*(.2+r*.2),W,8,'#b0b8c2');for(let i=0;i<12;i++)e(['🥫','🍞','🧃','🥣','🍝','🧀'][(i+r)%6],(i+.5)*W/12,H*(.2+r*.2)-18,26);}fl('#d8d0c0',H*.78);e('🛒',W*.88,H*.86,60);}
  else if(k==='firehouse'){g.fillStyle=grad('#8fc3ee','#d9ecf7');g.fillRect(0,0,W,H);bx(W*.1,H*.2,W*.8,H*.6,'#a33a2a');for(let i=0;i<3;i++){bx(W*(.16+i*.24),H*.38,W*.2,H*.42,'#2b2f36');}e('🚒',W*.4,H*.7,80);bx(W*.1,H*.18,W*.8,H*.05,'#7a2a1e');fl('#9a958c',H*.8);}
  else if(k==='police'){g.fillStyle=grad('#8fc3ee','#e4f0f8');g.fillRect(0,0,W,H);bx(W*.1,H*.25,W*.8,H*.55,'#c9c2b4');bx(W*.4,H*.5,W*.2,H*.3,'#1f3a6b');for(let i=0;i<6;i++)bx(W*(.14+i*.12),H*.3,W*.08,H*.12,'#3a5a7a');e('🚓',W*.8,H*.78,60);fl('#9a958c',H*.8);}
  else if(k==='library'){g.fillStyle=grad('#e8dcc4','#c9b896');g.fillRect(0,0,W,H);for(let r=0;r<4;r++){bx(0,H*(.18+r*.16),W,6,'#6b4a2a');for(let i=0;i<30;i++){g.fillStyle=['#a33a2a','#2e6db0','#3f7a3a','#e0a030','#6f2c91'][(i*7+r)%5];g.fillRect(i*W/30+2,H*(.18+r*.16)-34,W/30-3,34);}}fl('#8a6a4a',H*.82);}
  else if(k==='clinic'){g.fillStyle=grad('#e8f4f8','#d0e6ee');g.fillRect(0,0,W,H);bx(W*.06,H*.2,W*.2,H*.5,'#ffffff');e('🩺',W*.16,H*.4,50);bx(W*.74,H*.25,W*.2,H*.08,'#bde0f0');e('➕',W*.84,H*.29,30);fl('#bcd3dc',H*.8);}
  else if(k==='farm'){g.fillStyle=grad('#7fbff0','#e4f3fb');g.fillRect(0,0,W,H*.6);fl('#7aaa4f',H*.55);bx(W*.7,H*.3,W*.2,H*.28,'#a33a2a');g.fillStyle='#7a2a1e';g.beginPath();g.moveTo(W*.68,H*.3);g.lineTo(W*.8,H*.18);g.lineTo(W*.92,H*.3);g.fill();e('🌻',W*.1,H*.6,40);e('🌻',W*.2,H*.62,34);e('🚜',W*.4,H*.86,50);}
  else if(k==='post'){g.fillStyle=grad('#8fc3ee','#e4f0f8');g.fillRect(0,0,W,H);bx(W*.1,H*.25,W*.8,H*.55,'#e9e2d2');bx(W*.1,H*.22,W*.8,H*.06,'#1f3a6b');for(let i=0;i<10;i++)bx(W*(.15+i*.07),H*.4,W*.05,H*.06,'#c9a24a');e('📬',W*.86,H*.82,60);fl('#9a958c',H*.82);}
  else if(k==='build'){g.fillStyle=grad('#8fc3ee','#f0e6c8');g.fillRect(0,0,W,H);fl('#b08a5a',H*.7);g.strokeStyle='#f2c230';g.lineWidth=6;g.beginPath();g.moveTo(W*.8,H*.7);g.lineTo(W*.8,H*.1);g.lineTo(W*.4,H*.1);g.stroke();g.beginPath();g.moveTo(W*.55,H*.1);g.lineTo(W*.55,H*.3+Math.sin(t)*10);g.stroke();
    e('🧱',W*.55,H*.33+Math.sin(t)*10,30);e('🚜',W*.2,H*.8,60);e('🚛',W*.5,H*.85,50);for(let i=0;i<8;i++)bx(W*(.05+i*.11),H*.68,W*.05,6,i%2?'#ff6d00':'#fff');}
  else if(k==='hall'){g.fillStyle=grad('#4a2a1a','#7a4a2a');g.fillRect(0,0,W,H);g.fillStyle='#e9dcc0';for(let i=0;i<9;i++){g.fillRect(i*W/9+W/36,H*.1,W/22,H*.5);}bx(0,H*.6,W,H*.4,'#5a3020');g.fillStyle='#8a1e1e';for(let i=0;i<14;i++)g.fillRect(i*W/14+4,H*.78,W/14-8,H*.2);
    e('🎻',W*.2,H*.55,36);e('🎺',W*.4,H*.52,32);e('🥁',W*.6,H*.55,34);e('🎹',W*.8,H*.55,36);}
  else{g.fillStyle='#0b1430';g.fillRect(0,0,W,H);}}

/* ---------- running a place ---------- */
function setCap(e,c){$p('.cap i').innerHTML=e;$p('.cap span').textContent=c;}
function star(){P.stars++;$p('.st').textContent='⭐ '+P.stars;try{addStar(1);}catch(e){}}
function ding(){try{snd.ding();}catch(e){tn(880,.15,'sine',.12);}}
function sndFx(k){if(k==='drum'){[0,.3,.6].forEach(w=>tn(70,.25,'sine',.35,w));}else if(k==='trumpet'){[0,.35].forEach(w=>tn(523,.3,'sawtooth',.1,w));}else if(k==='loud'){[392,523,659].forEach(f=>tn(f,.8,'square',.16));}
  else if(k==='fast'){for(let i=0;i<10;i++)tn(523+(i%4)*110,.08,'square',.06,i*.1);}else if(k==='high'){[1568,1760,1976].forEach((f,i)=>tn(f,.2,'sine',.1,i*.18));}}
function next(){P.i++;show();}
function after(ok,wait){P.busy=true;if(ok){talk(ok);star();ding();}setTimeout(()=>{if(!P.open)return;P.busy=false;next();},(wait||Math.max(2200,(ok||'').length*70)));}
function btn(html,cls){const b=document.createElement('button');b.className='it'+(cls?' '+cls:'');b.innerHTML=html;area.appendChild(b);return b;}
function show(){const L=PL[P.k],s=L.steps[P.i];area.innerHTML='';$p('.nx').classList.add('hide');if(!s){finish();return;}
  setCap(s.e,s.c);talk(s.s);if(s.beep)for(let i=0;i<6;i++)tn(3100,.12,'square',.05,i*.22);if(s.snd)setTimeout(()=>sndFx(s.snd),Math.min(5000,s.s.length*60));
  const readT=Math.max(1800,s.s.length*62);
  if(s.end){try{snd.fanfare();confetti();}catch(e){}star();setTimeout(()=>{if(P.open&&P.i===L.steps.indexOf(s))finish();},readT+600);return;}
  if(s.pick){sh(s.pick).forEach(o=>{const b=btn(o[0]+'<small>'+o[1]+'</small>');b.onclick=()=>{if(P.busy)return;if(s.snd&&false)sndFx(s.snd);if(o[2]){b.classList.add('ok');after(s.ok);}else{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');tn(300,.12,'triangle',.08);talk('Try again!');}};});return;}
  if(s.find){const it=sh(s.items);let miss=0;it.forEach(o=>{const b=btn(o[0],s.txt?'txt':'');b.dataset.id=o[1];b.onclick=()=>{if(P.busy)return;if(o[1]===s.find){b.classList.add('ok');after(s.ok);}else{b.classList.add('no');tn(300,.12,'triangle',.08);if(++miss>=1)area.querySelectorAll('.it').forEach(x=>x.classList.toggle('glow',x.dataset.id===s.find));setTimeout(()=>b.classList.remove('no'),400);}};});return;}
  if(s.count){let n=0;for(let i=0;i<s.count;i++){const b=btn(s.ce);b.onclick=()=>{if(P.busy||b.classList.contains('done'))return;b.classList.add('done');n++;talk(N[n][0].toUpperCase()+N[n].slice(1)+'!');tn(s.heart?90:523+n*60,s.heart?.2:.12,s.heart?'sine':'sine',.15);if(s.heart)tn(80,.2,'sine',.15,.25);
      if(n>=s.count)after(N[n][0].toUpperCase()+N[n].slice(1)+'! You counted '+N[n]+'!',2600);};}return;}
  if(s.order){let n=0;sh(s.order.map((e,i)=>[e,i])).forEach(o=>{const b=btn(o[0]);b.onclick=()=>{if(P.busy||b.classList.contains('done'))return;if(s.order[n]===o[0]&&!(b.classList.contains('done'))){b.classList.add('done');n++;tn(440+n*90,.15,'sine',.12);if(n>=s.order.length)after(s.ok);}
      else{b.classList.add('no');tn(300,.12,'triangle',.08);setTimeout(()=>b.classList.remove('no'),400);area.querySelectorAll('.it').forEach(x=>x.classList.toggle('glow',!x.classList.contains('done')&&x.textContent===s.order[n]));}};});return;}
  if(s.dial){const d=document.createElement('div');d.className='dial';d.textContent='☎️ ';area.appendChild(d);const k=document.createElement('div');k.className='key';area.appendChild(k);let typed='';
    '123456789'.split('').concat(['','0','']).forEach(c=>{const b=document.createElement('button');b.textContent=c;if(!c){b.style.visibility='hidden';}k.appendChild(b);b.onclick=()=>{if(P.busy)return;const want=s.dial[typed.length];if(c===want){typed+=c;d.textContent='☎️ '+typed.split('').join('-');tn(700+(+c)*40,.12,'sine',.1);if(typed===s.dial)after(s.ok);}else{tn(300,.12,'triangle',.08);talk(want==='9'?'Nine first!':'Now one!');}};});return;}
  if(s.brush){let n=0;const row=document.createElement('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:520px';area.appendChild(row);
    for(let i=0;i<s.brush;i++){const b=document.createElement('button');b.className='it';b.textContent='🦷';b.style.filter='sepia(.9) saturate(2)';row.appendChild(b);b.onclick=()=>{if(b.dataset.c)return;b.dataset.c=1;b.style.filter='';b.innerHTML='🦷✨';n++;tn(1200+n*40,.08,'sine',.06);if(n>=s.brush)after(s.ok);};}return;}
  if(s.xylo){const x=document.createElement('div');x.className='xy';area.appendChild(x);let n=0;XY.slice(0,5).forEach((q,i)=>{const b=document.createElement('button');b.style.background=q[0];b.style.height=(150-i*18)+'px';x.appendChild(b);b.onclick=()=>{tn(q[1],.5,'sine',.25);tn(q[1]*2,.3,'sine',.05);
      if(i===n){n++;b.style.outline='4px solid #fff';if(n>=5){after(s.ok,3000);setTimeout(()=>{for(let k=0;k<12;k++)tn(200+Math.random()*100,.05,'square',.03,k*.12);},800);}}};});return;}
  /* plain narration: a Next button (and it moves on by itself after the speech) */
  $p('.nx').classList.remove('hide');const id=P.i;P.auto=setTimeout(()=>{if(P.open&&P.i===id)next();},readT+2500);}
function finish(){const L=PL[P.k],e=$p('.end');e.querySelector('h2').textContent='🎉 '+L.t.replace(/^\S+\s/,'')+'!';e.querySelector('p').textContent='You earned ⭐ '+P.stars+' stars with Mom and Dad!';e.classList.remove('hide');}
function frame(ts){if(!P.open)return;P.raf=requestAnimationFrame(frame);const dt=Math.min(.05,(ts-(P.last||ts))/1000);P.last=ts;P.t+=dt;bg(PL[P.k].bg);}
function open(k,opt){opt=opt||{};if(!PL[k])return;try{audioInit();}catch(e){}if(P.open)close();P.open=true;P.k=k;P.i=0;P.stars=0;P.busy=false;P.onClose=opt.onClose||null;P.paused0=!!window.__quizOpen;if(typeof mode!=='undefined'&&mode!=='menu')window.__quizOpen=true;
  root.classList.remove('hide');$p('.end').classList.add('hide');$p('.st').textContent='⭐ 0';resize();P.last=0;cancelAnimationFrame(P.raf);P.raf=requestAnimationFrame(frame);show();}
function close(){if(!P.open)return;P.open=false;clearTimeout(P.auto);cancelAnimationFrame(P.raf);root.classList.add('hide');try{speechSynthesis.cancel();}catch(e){}if(!P.paused0)window.__quizOpen=false;if(P.onClose){const f=P.onClose;P.onClose=null;f();}}
$p('.top .x').onclick=close;$p('.nx').onclick=()=>{clearTimeout(P.auto);next();};$p('.ag').onclick=()=>{$p('.end').classList.add('hide');P.i=0;P.stars=0;$p('.st').textContent='⭐ 0';show();};$p('.end .bye').onclick=close;
addEventListener('resize',()=>{if(P.open)resize();});
function lines(){const a=[];for(const k in PL)PL[k].steps.forEach(s=>{a.push(s.s);if(s.ok)a.push(s.ok);});return a;}
window.lpOpen=open;window.lpClose=close;window.lpLines=lines;window.LP_PLACES=PL;window.LPS=P;
})();
