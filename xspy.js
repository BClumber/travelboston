'use strict';
/* =====================================================================
   X-RAY I SPY (airport security). An overlay game, opened on top of whatever scene is showing.
   Bags roll through the X-ray on the belt; the screen shows the see-through picture in the real
   airport colours: ORANGE = soft things (food, clothes, wood, books), GREEN = plastic, BLUE = metal.
   Four levels:
     little  (2-4)   3 big things, no overlap, picture hint, find it. No fail state.
     kid     (5-7)   5 things, a little overlap, picture hint, plus colour questions (find something metal).
     big     (8-12)  busy bags, words only, plus "safety check" bags: is anything not allowed on the plane?
     grown-up        Screener: cluttered bags on a timer. Tap what is not allowed, or press All clear. Score + best.
   Entries: the 🎮 airport games in Fly mode (I Spy tile), the grown-up secret panel, and a hidden 🔍 that
   sparkles on screen during the security check on the Denver trip.
   Every item is a family-friendly travel thing. The "not allowed" items are real carry-on rules
   (full water bottle, big jar of peanut butter, big snow globe, hammer, wrench, baseball bat, big scissors).
   New spoken lines play in the phone's voice until they are recorded (all of them: xsLines()).
   ===================================================================== */
(function(){
const XS={open:false,lv:null,raf:0,t:0,last:0,bag:null,next:null,off:0,phase:'',round:0,score:0,finds:0,miss:0,wrong:0,timer:0,tmax:0,
  pop:null,lock:false,ok:0,caught:0,missed:0,fa:0,paused0:false,cw:0,ch:0,dpr:1,k:1,IW:600,IH:340,bx:0,by:0,bw:0,bh:0,noise:null,belt:0,hint:null};
window.XS=XS;

/* ---------- colours (dual-energy X-ray palette, drawn with multiply so overlaps get darker like the real screen) ---------- */
const BASE={O:[214,104,18],P:[46,140,64],M:[26,52,178]};
function col(m,d){d=Math.min(1,d*1.6);const b=BASE[m];return 'rgb('+b.map(v=>Math.round(255-(255-v)*d)).join(',')+')';}

/* ---------- little path helpers (all add sub-paths to the current path) ---------- */
let c=null;
const E=(x,y,rx,ry,r)=>{r=r||0;c.moveTo(x+rx*Math.cos(r),y+rx*Math.sin(r));c.ellipse(x,y,rx,ry,r,0,Math.PI*2);};
const C=(x,y,r)=>E(x,y,r,r,0);
const R=(x,y,w,h,r)=>{r=Math.min(r||0,w/2,h/2);c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();};
const Pl=a=>{c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();};
const L=a=>{c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);};

/* ---------- the things in the bags ----------
   key: [emoji, name, width, height, main material, layers, extras]
   layer: [material, density 0..1, path fn, stroke width (stroke instead of fill)]
   extras: food, clutter (clothes), bad: [short why, fact] (not allowed in a carry-on bag) */
const IT={
 teddy:['🧸','teddy bear',90,112,'O',[['O',.42,()=>{C(0,-30,25);C(-19,-50,10);C(19,-50,10);E(0,14,29,34);E(-31,4,11,20,.6);E(31,4,11,20,-.6);E(-17,44,13,12);E(17,44,13,12);}],
   ['O',.35,()=>{E(0,-22,10,7);E(0,18,16,18);}],['P',.7,()=>{C(-9,-35,3.5);C(9,-35,3.5);}],['O',.8,()=>{E(0,-24,4,3);}]]],
 bunny:['🐰','toy bunny',70,120,'O',[['O',.42,()=>{E(-10,-44,8,22,-.15);E(10,-44,8,22,.15);C(0,-14,20);E(0,26,24,30);C(-14,52,9);C(14,52,9);}],['P',.7,()=>{C(-7,-17,3);C(7,-17,3);}]]],
 duck:['🦆','rubber duck',84,70,'P',[['P',.38,()=>{E(6,14,36,20);C(-14,-12,17);Pl([-28,-14,-44,-8,-29,-4]);}],['P',.75,()=>{C(-17,-15,3);}]]],
 ball:['⚽','ball',70,70,'P',[['P',.36,()=>{C(0,0,34);}],['P',.55,()=>{c.moveTo(-34,0);c.quadraticCurveTo(0,-18,34,0);c.moveTo(-34,0);c.quadraticCurveTo(0,18,34,0);c.moveTo(0,-34);c.lineTo(0,34);},3]]],
 car:['🚗','toy car',104,52,'P',[['P',.45,()=>{Pl([-50,8,-48,-6,-26,-10,-14,-24,18,-24,30,-10,50,-6,50,8]);}],['M',.45,()=>{C(-30,12,10);C(30,12,10);}],['M',.75,()=>{L([-30,12,30,12]);},3],['M',.9,()=>{C(-30,12,3);C(30,12,3);}]]],
 train:['🚂','toy train',124,60,'P',[['P',.45,()=>{R(-58,-6,84,22,3);R(10,-30,34,46,3);R(-48,-24,10,18,2);R(-60,14,104,4,1);}],['M',.55,()=>{C(-42,22,9);C(-16,22,9);C(14,22,11);C(36,22,9);}],['M',.85,()=>{L([-42,22,36,22]);},3]]],
 dino:['🦖','toy dinosaur',124,84,'P',[['P',.45,()=>{Pl([-60,10,-30,0,-14,-10,4,-14,20,-30,34,-38,52,-36,58,-28,46,-22,38,-18,40,-8,30,-8,26,6,18,14,16,38,6,38,4,18,-14,18,-16,40,-26,40,-24,16,-40,16])}],['P',.8,()=>{C(44,-31,2.5);}]]],
 blocks:['🧱','wooden blocks',90,70,'O',[['O',.5,()=>{R(-44,-2,40,36,3);R(2,-2,40,36,3);R(-22,-36,40,36,3);}]]],
 shoe:['👟','sneaker',116,56,'O',[['O',.35,()=>{c.moveTo(-56,14);c.lineTo(-56,-8);c.quadraticCurveTo(-52,-26,-36,-26);c.lineTo(-10,-26);c.quadraticCurveTo(0,-26,6,-12);c.quadraticCurveTo(40,-6,54,4);c.quadraticCurveTo(58,14,52,16);c.closePath();}],['O',.65,()=>{for(let i=0;i<4;i++)L([-28+i*8,-22+i*3,-16+i*8,-24+i*3]);},2],['O',.7,()=>{R(-58,12,116,12,6);}],['M',.7,()=>{for(let i=0;i<4;i++)C(-26+i*8,-18+i*3,2);}]]],
 book:['📕','book',84,104,'O',[['O',.55,()=>{R(-42,-52,84,104,3);}],['O',.75,()=>{L([-30,-52,-30,52]);for(let i=0;i<5;i++)L([-22,-34+i*16,32,-34+i*16]);},2]]],
 crayons:['🖍️','crayons',76,70,'O',[['P',.3,()=>{R(-38,-10,76,44,3);}],['O',.55,()=>{for(let i=0;i<5;i++){Pl([-32+i*15,-10,-32+i*15,-30,-26+i*15,-38,-20+i*15,-30,-20+i*15,-10]);R(-32+i*15,-10,12,40,1);}}]]],
 socks:['🧦','socks',90,80,'O',[['O',.34,()=>{c.moveTo(-28,-40);c.lineTo(-4,-40);c.lineTo(-4,6);c.quadraticCurveTo(-2,12,8,12);c.lineTo(28,12);c.quadraticCurveTo(44,24,28,38);c.lineTo(-8,38);c.quadraticCurveTo(-30,36,-28,14);c.closePath();}],['O',.6,()=>{for(let i=0;i<4;i++)L([-26,-36+i*5,-6,-36+i*5]);},1.6],['O',.55,()=>{E(30,25,9,11);E(-14,30,12,8);}]]],
 apple:['🍎','apple',66,70,'O',[['O',.55,()=>{c.moveTo(0,-20);c.bezierCurveTo(26,-36,40,-8,28,18);c.bezierCurveTo(20,34,6,34,0,28);c.bezierCurveTo(-6,34,-20,34,-28,18);c.bezierCurveTo(-40,-8,-26,-36,0,-20);}],
   ['O',.8,()=>{L([0,-20,4,-34]);},4],['O',.75,()=>{E(-4,4,3,5);E(5,6,3,5);}]],{food:1}],
 banana:['🍌','banana',116,46,'O',[['O',.48,()=>{c.moveTo(-56,-14);c.quadraticCurveTo(0,40,56,-14);c.lineTo(52,-20);c.quadraticCurveTo(0,20,-52,-20);c.closePath();}],['O',.8,()=>{L([-56,-14,-60,-20]);},4]],{food:1}],
 sandwich:['🥪','sandwich',90,60,'O',[['O',.34,()=>{R(-44,-28,88,16,8);R(-44,12,88,16,8);}],['P',.4,()=>{c.moveTo(-46,-10);for(let x=-46;x<=46;x+=8)c.lineTo(x,(x/8)%2?-4:-14);c.lineTo(46,0);c.lineTo(-46,0);c.closePath();}],['O',.62,()=>{R(-42,0,84,10,3);}]],{food:1}],
 cookie:['🍪','cookie',60,60,'O',[['O',.42,()=>{C(0,0,29);}],['O',.75,()=>{C(-10,-8,4);C(9,-12,4);C(4,8,4);C(-12,10,3);C(14,6,3);}]],{food:1}],
 sippy:['🍼','sippy cup',58,88,'P',[['P',.3,()=>{R(-20,-30,40,72,8);Pl([-14,-30,14,-30,8,-44,-8,-44]);}],['O',.45,()=>{R(-18,0,36,40,6);}],['P',.5,()=>{E(-26,6,6,14);E(26,6,6,14);}]],{food:1}],
 spoon:['🥄','spoon',96,26,'M',[['M',.55,()=>{E(-30,0,16,11);R(-16,-3,62,6,3);}]]],
 keys:['🔑','keys',76,56,'M',[['M',.6,()=>{C(-22,-6,13);},4],['M',.62,()=>{C(-4,-12,7);R(2,-15,34,6,1);Pl([22,-9,26,-4,30,-9]);C(-2,8,7);R(4,5,30,6,1);Pl([18,11,22,16,26,11,30,16]);}]]],
 sunglasses:['🕶️','sunglasses',104,40,'P',[['P',.25,()=>{E(-26,2,20,14);E(26,2,20,14);}],['P',.6,()=>{E(-26,2,20,14);E(26,2,20,14);c.moveTo(-6,-2);c.quadraticCurveTo(0,-8,6,-2);L([-46,-4,-52,-8]);L([46,-4,52,-8]);},3],['M',.8,()=>{C(-47,-4,3);C(47,-4,3);}]]],
 toothbrush:['🪥','toothbrush',108,20,'P',[['P',.4,()=>{R(-52,-4,78,8,4);}],['P',.7,()=>{R(28,-8,26,8,2);}],['M',.5,()=>{L([28,-1,52,-1]);},1]]],
 brush:['🪮','hairbrush',114,44,'P',[['P',.45,()=>{R(-56,-6,56,12,6);E(26,0,30,18);}],['P',.75,()=>{for(let x=8;x<=46;x+=8)for(let y=-10;y<=10;y+=7)C(x,y,1.6);}]]],
 headphones:['🎧','headphones',100,94,'P',[['P',.55,()=>{c.moveTo(-36,10);c.bezierCurveTo(-40,-56,40,-56,36,10);},7],['P',.45,()=>{E(-38,22,14,22);E(38,22,14,22);}],['M',.75,()=>{C(-38,22,7);C(38,22,7);}]]],
 phone:['📱','phone',52,98,'P',[['P',.45,()=>{R(-25,-48,50,96,8);}],['M',.5,()=>{R(-17,-14,34,46,3);}],['M',.45,()=>{R(-17,-40,34,20,2);}],['M',.8,()=>{C(-12,-34,4);}]]],
 laptop:['💻','laptop',204,140,'P',[['P',.4,()=>{R(-100,-68,200,136,6);}],['M',.5,()=>{R(-70,14,140,46,4);}],['M',.42,()=>{R(-80,-56,90,52,3);}],['M',.6,()=>{for(let i=0;i<6;i++)L([-76+i*14,-52,-76+i*14,-10]);L([-98,-66,98,-66]);},1.5],['M',.75,()=>{C(40,-36,6);C(62,-36,6);}]]],
 flashlight:['🔦','flashlight',104,32,'M',[['M',.42,()=>{R(-50,-9,72,18,4);Pl([22,-9,22,9,50,15,50,-15]);}],['M',.8,()=>{R(-44,-6,30,12,2);R(-12,-6,30,12,2);}],['P',.5,()=>{R(44,-14,6,28,1);}]]],
 watch:['⌚','watch',48,82,'P',[['P',.4,()=>{R(-11,-41,22,82,4);}],['M',.75,()=>{C(0,0,17);}],['M',.9,()=>{C(0,0,6);}]]],
 coins:['🪙','coins',56,52,'M',[['M',.6,()=>{C(-10,-6,15);}],['M',.6,()=>{C(10,4,15);}],['M',.6,()=>{C(-4,14,13);}]]],
 camera:['📷','camera',94,64,'P',[['P',.45,()=>{R(-46,-22,92,52,7);R(-26,-32,26,12,3);}],['M',.55,()=>{C(6,4,20);}],['M',.75,()=>{C(6,4,11);R(-42,-14,16,38,2);}]]],
 umbrella:['☂️','umbrella',150,34,'O',[['O',.34,()=>{Pl([-60,-14,50,-6,50,6,-60,14]);}],['M',.75,()=>{L([-72,0,62,0]);},3],['M',.55,()=>{for(let i=0;i<4;i++)L([-56,-10+i*7,48,-4+i*2.6]);},1],['P',.55,()=>{c.moveTo(-72,0);c.arc(-72,10,10,-Math.PI/2,Math.PI/2,true);},5]]],
 liquids:['🧴','little bottles bag',100,90,'P',[['P',.14,()=>{R(-48,-42,96,84,4);}],['P',.34,()=>{R(-38,-30,20,52,5);R(-10,-24,22,46,5);R(20,-28,20,50,5);}],['O',.4,()=>{R(-36,-14,16,34,4);R(-8,-8,18,28,4);R(22,-12,16,32,4);}]]],
 shirt:['👕','folded shirt',150,110,'O',[['O',.26,()=>{R(-74,-54,148,108,8);}],['O',.26,()=>{Pl([-20,-54,0,-36,20,-54]);}]],{clutter:1}],
 jacket:['🧥','jacket',200,130,'O',[['O',.24,()=>{R(-98,-62,196,124,14);}],['M',.6,()=>{for(let y=-50;y<=50;y+=5)C(0,y,1.3);}]],{clutter:1}],
 /* ---- not allowed in a carry-on bag ---- */
 water:['💧','full water bottle',44,128,'P',[['P',.3,()=>{R(-20,-46,40,108,8);R(-10,-62,20,18,3);}],['O',.55,()=>{R(-18,-38,36,98,7);}]],
   {bad:['Too much water','Drinks bigger than 3.4 ounces can\'t go through security. Drink it or empty it first, then fill up past security.']}],
 pbjar:['🥜','big jar of peanut butter',76,92,'O',[['P',.3,()=>{R(-34,-34,68,78,10);}],['P',.55,()=>{R(-30,-46,60,14,3);}],['O',.78,()=>{R(-30,-28,60,70,8);}]],
   {bad:['Peanut butter is a spread','If you can spread it, pour it or squeeze it, it counts as a liquid. Big jars go in the checked suitcase.']}],
 globe:['🔮','big snow globe',96,104,'P',[['P',.32,()=>{C(0,-12,42);}],['O',.32,()=>{C(0,-12,38);}],['P',.6,()=>{Pl([-40,30,40,30,30,52,-30,52]);}],['O',.6,()=>{R(-6,-16,12,24,3);Pl([-14,-16,14,-16,0,-38]);}]],
   {bad:['Snow globe is full of water','Snow globes bigger than a tennis ball hold too much water for a carry-on bag.']}],
 hammer:['🔨','hammer',150,62,'O',[['O',.5,()=>{R(-70,-6,118,12,5);}],['M',.9,()=>{Pl([40,-28,64,-28,64,28,56,28,56,8,40,8]);c.moveTo(40,-28);c.quadraticCurveTo(20,-28,16,-40);c.lineTo(40,-14);}]],
   {bad:['Hammers are tools','Tools like hammers have to ride in the checked suitcase.']}],
 wrench:['🔧','big wrench',160,38,'M',[['M',.8,()=>{R(-62,-6,118,12,4);c.moveTo(56,0);c.arc(62,0,18,Math.PI*.75,Math.PI*2.25);c.closePath();E(-68,0,12,12);}]],
   {bad:['Wrench is too long','Tools longer than 7 inches have to go in the checked suitcase.']}],
 bat:['⚾','baseball bat',230,32,'O',[['O',.58,()=>{Pl([-112,-4,-20,-7,112,-14,114,0,112,14,-20,7,-112,4]);E(-112,0,4,8);}]],
   {bad:['Bats go in the checked bag','Baseball bats are not allowed in the cabin. Pack them in the checked suitcase.']}],
 scissors:['✂️','big scissors',136,52,'M',[['M',.78,()=>{Pl([-6,-4,68,-14,70,-10,-6,4]);Pl([-6,4,68,14,70,10,-6,-4]);}],['P',.6,()=>{E(-40,-14,18,11,.3);E(-40,14,18,11,-.3);},6],['M',.95,()=>{C(-4,0,4);}]],
   {bad:['Scissors are too long','Scissors with blades longer than 4 inches have to go in the checked suitcase.']}]
};
const KEYS=Object.keys(IT);
const isBad=k=>!!(IT[k][6]&&IT[k][6].bad);
const isClutter=k=>!!(IT[k][6]&&IT[k][6].clutter);
const FRIENDLY=KEYS.filter(k=>!isBad(k)&&!isClutter(k)&&k!=='liquids');
const EVERY=KEYS.filter(k=>!isBad(k)&&!isClutter(k));
const BAD=KEYS.filter(isBad);
const LITTLE=['teddy','duck','ball','car','train','dino','shoe','book','apple','banana','spoon','keys','sippy','socks','cookie','bunny','sunglasses','toothbrush','headphones','phone','crayons','umbrella'];

/* ---------- levels ---------- */
const LV={
  little:{e:'🧸',n:'Little',a:'ages 2-4',d:'Find the toy',items:3,scale:1.45,even:170,rot:0,over:0,hint:1,rounds:6,col:0},
  kid:{e:'🎒',n:'Kid',a:'ages 5-7',d:'Find it + X-ray colours',items:4,scale:1.3,even:140,rot:.25,over:0,hint:1,rounds:8,col:1},
  big:{e:'🧳',n:'Big kid',a:'ages 8-12',d:'Busy bags + safety checks',items:8,scale:.95,rot:Math.PI,over:.45,hint:0,rounds:10,col:1,safe:.4,clutter:1},
  pro:{e:'🛂',n:'Grown-up',a:'TSA screener',d:'Timed. Catch what can\'t fly.',items:11,scale:.88,rot:Math.PI,over:.7,hint:0,rounds:12,col:0,safe:1,clutter:3,time:14}
};
const OWN=['Mom\'s bag','Dad\'s bag','Your bag','A big suitcase','A backpack','A little bag'];

/* ---------- spoken lines (teacher voice) ---------- */
const XSAY={
  hello:'Airport security! The X-ray can see inside the bags. Let us play I spy!',
  colours:'On the X-ray, soft things look orange. Plastic looks green. Metal looks blue.',
  again:'Look again!',
  that:n=>'That is the '+n+'. Look again!',
  find:n=>'I spy the '+n+'. Can you find it?',
  yes:n=>'Yes! The '+n+'!',
  metal:'Find something made of metal. Metal looks blue!',metalYes:'Yes! Metal looks blue!',
  food:'Find some food. Food looks orange!',foodYes:'Yes! Yummy food looks orange!',
  plastic:'Find something plastic. Plastic looks green!',plasticYes:'Yes! Plastic looks green!',
  safe:'Safety check! Is anything here not allowed on the airplane? Tap it, or press all clear.',
  clearOk:'All clear! That bag can go on the plane.',
  caught:'Good catch! That stays off the airplane.',
  missed:'Oops, there was something in there. Let us look.',
  fine:'That one is fine to bring. Keep looking.',
  done:'You did it! You are a super X-ray spotter!',
  bagIn:'Here comes the next bag.'
};

/* ---------- styles + elements ---------- */
const css=document.createElement('style');
css.textContent=
'#xs{position:fixed;inset:0;z-index:58;background:radial-gradient(120% 90% at 50% 0,#24345e,#0b1430 70%);color:#fff;display:flex;flex-direction:column;font-family:inherit;-webkit-user-select:none;user-select:none;touch-action:manipulation}'+
'#xs.hide,#xs .hide{display:none!important}'+
'#xs .top{display:flex;align-items:center;gap:8px;padding:max(8px,env(safe-area-inset-top)) 10px 6px}'+
'#xs .top button{flex:none;width:46px;height:46px;border-radius:50%;background:#ffffff22;color:#fff;font-size:22px}'+
'#xs .cap{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:10px;min-height:52px;background:#ffffff14;border-radius:16px;padding:4px 12px;font-weight:800;font-size:clamp(17px,4.4vmin,28px);line-height:1.1;text-align:center}'+
'#xs .cap i{font-style:normal;font-size:1.6em;line-height:1}'+
'#xs .sc{flex:none;min-width:58px;text-align:right;font-weight:800;font-size:18px;line-height:1.1}#xs .sc small{display:block;font-size:11px;opacity:.7;font-weight:600}'+
'#xs .mon{position:relative;flex:1;min-height:0;margin:2px 10px 0;border-radius:18px;background:#2c3340;border:7px solid #3d4554;box-shadow:inset 0 0 0 2px #0006,0 8px 26px #0007;overflow:hidden}'+
'#xs .mon canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}'+
'#xs .lab{position:absolute;left:10px;top:7px;font:800 12px/1 sans-serif;color:#7df9ff;letter-spacing:.12em;pointer-events:none;text-shadow:0 0 6px #7df9ff}'+
'#xs .leg{position:absolute;right:8px;top:6px;display:flex;gap:6px;font:700 11px/1 sans-serif;pointer-events:none}'+
'#xs .leg b{padding:4px 7px;border-radius:8px;color:#fff}'+
'#xs .tbar{position:absolute;left:0;right:0;bottom:0;height:7px;background:#0004}#xs .tbar i{display:block;height:100%;width:100%;background:#35c46a;transform-origin:0 50%}'+
'#xs .belt{height:16px;margin:0 10px;background:repeating-linear-gradient(90deg,#252a32 0 18px,#3c424d 18px 36px);border-top:3px solid #8e96a3;border-radius:0 0 8px 8px}'+
'#xs .bot{display:flex;gap:10px;justify-content:center;align-items:center;padding:8px 10px max(10px,env(safe-area-inset-bottom));min-height:66px}'+
'#xs .bot button{min-height:56px;padding:0 22px;border-radius:18px;font-weight:800;font-size:20px;color:#fff;box-shadow:0 5px 0 #0005}'+
'#xs .pk{background:#8e44ad}#xs .pk.on{background:#c38be0}#xs .clr{background:#2e9e57}#xs .nxt{background:#3b6fe0}#xs .tip{font-size:14px;opacity:.85;max-width:560px;text-align:center;line-height:1.3}'+
'#xs .pick{position:absolute;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;padding:70px 12px 16px;overflow:auto;background:#0b1430f2}'+
'#xs .pick .w{max-width:640px;width:100%;text-align:center}#xs .pick h2{margin:0 0 4px;font-size:clamp(24px,6vmin,36px)}#xs .pick p{margin:0 0 12px;opacity:.85;font-size:15px}'+
'#xs .lvs{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}'+
'#xs .lvs button{background:#fff;color:#1b2550;border-radius:20px;padding:12px 8px;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 6px 0 #0005;font-weight:800;font-size:20px}'+
'#xs .lvs button i{font-style:normal;font-size:44px;line-height:1.1}#xs .lvs small{font-size:13px;color:#56608a;font-weight:700}#xs .lvs em{font-style:normal;font-size:12px;color:#7a83a8;font-weight:600}'+
'#xs .key{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:14px;font-weight:700;font-size:14px}#xs .key b{padding:6px 10px;border-radius:10px}'+
'#xs .end{position:absolute;inset:0;z-index:3;display:flex;align-items:center;justify-content:center;background:#0b1430e8;padding:16px}'+
'#xs .end .w{background:#fff;color:#1b2550;border-radius:24px;padding:18px 20px;max-width:440px;width:100%;text-align:center}'+
'#xs .end h2{margin:0;font-size:30px}#xs .end p{margin:8px 0 14px;font-size:17px;line-height:1.35}'+
'#xs .end button{min-height:54px;padding:0 20px;margin:4px;border-radius:16px;font-weight:800;font-size:19px;color:#fff;background:#3b6fe0}#xs .end button.g{background:#2e9e57}'+
'#xsHint{position:fixed;right:14px;top:42%;z-index:30;width:62px;height:62px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fffbe0,#ffd23f 60%,#f0a400);font-size:32px;box-shadow:0 0 0 4px #fff8,0 0 26px #ffd23f;animation:xsSpark 1.4s ease-in-out infinite}'+
'#xsHint.hide{display:none}@keyframes xsSpark{50%{transform:scale(1.13) rotate(8deg);box-shadow:0 0 0 6px #fff9,0 0 40px #ffe680}}';
document.head.appendChild(css);
const lg=(m,t)=>'<b style="background:'+col(m,.9)+'">'+t+'</b>';
const root=document.createElement('div');root.id='xs';root.className='hide';
root.innerHTML='<div class="top"><button class="x" aria-label="Close">✕</button><div class="cap"><i></i><span>X-ray I Spy</span></div><div class="sc"></div></div>'+
 '<div class="mon"><canvas></canvas><div class="lab">X-RAY</div><div class="leg">'+lg('O','soft')+lg('P','plastic')+lg('M','metal')+'</div><div class="tbar hide"><i></i></div></div><div class="belt"></div>'+
 '<div class="bot"><span class="tip"></span><button class="pk hide">👓 Peek</button><button class="clr hide">✅ All clear</button><button class="nxt hide">Next bag ➜</button></div>'+
 '<div class="pick"><div class="w"><h2>🛂 X-ray I Spy</h2><p>The X-ray at airport security sees inside the bags. Find what it asks for!</p><div class="lvs">'+
 Object.keys(LV).map(k=>'<button data-lv="'+k+'"><i>'+LV[k].e+'</i>'+LV[k].n+'<small>'+LV[k].a+'</small><em>'+LV[k].d+'</em></button>').join('')+
 '</div><div class="key">'+lg('O','🟠 Orange = soft things & food')+lg('P','🟢 Green = plastic')+lg('M','🔵 Blue = metal')+'</div><p class="best" style="margin-top:10px;font-size:13px"></p></div></div>'+
 '<div class="end hide"><div class="w"><h2></h2><p></p><button class="g again">Play again</button><button class="lvl">Levels</button><button class="bye">Done</button></div></div>';
document.body.appendChild(root);
const $x=s=>root.querySelector(s);
const cv=$x('canvas'),ctx=cv.getContext('2d'),mon=$x('.mon');
const hintBtn=document.createElement('button');hintBtn.id='xsHint';hintBtn.className='hide';hintBtn.textContent='🔍';hintBtn.setAttribute('aria-label','X-ray I Spy');
document.body.appendChild(hintBtn);

/* ---------- small sound + voice helpers (safe if the game's audio is not ready) ---------- */
const sp=t=>{try{if(XS.lv==='pro')return;say(t);}catch(e){}};
const tn=(f,d,ty,v,w)=>{try{tone(f,d,ty,v,w);}catch(e){}};
const happy=()=>{try{snd.ding();}catch(e){tn(880,.2,'sine',.2);}};
const boo=()=>tn(300,.18,'triangle',.12);
const rnd=n=>Math.random()*n,ri=n=>(Math.random()*n)|0,pickOne=a=>a[ri(a.length)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function setCap(e,t){$x('.cap i').innerHTML=e||'';$x('.cap span').textContent=t;}
function setScore(){const s=$x('.sc');if(!XS.lv){s.innerHTML='';return;}const l=LV[XS.lv];
  s.innerHTML=XS.lv==='pro'?XS.score+'<small>bag '+Math.min(XS.round,l.rounds)+'/'+l.rounds+'</small>':'⭐ '+XS.finds+'<small>'+Math.min(XS.round,l.rounds)+'/'+l.rounds+'</small>';}

/* ---------- layout ---------- */
function resize(){const r=mon.getBoundingClientRect();const dpr=Math.min(2,devicePixelRatio||1);XS.dpr=dpr;XS.cw=Math.max(1,r.width-14);XS.ch=Math.max(1,r.height-14);
  cv.width=Math.round(XS.cw*dpr);cv.height=Math.round(XS.ch*dpr);
  /* bag rectangle fills most of the screen, interior measured in units (short side = 340) */
  const m=Math.min(XS.cw,XS.ch)*.06;XS.bx=m;XS.by=m+8;XS.bw=XS.cw-2*m;XS.bh=XS.ch-2*m-8;
  XS.k=Math.min(XS.bw,XS.bh)/340;XS.IW=XS.bw/XS.k;XS.IH=XS.bh/XS.k;
  XS.noise=null;if(XS.bag){paintBag(XS.bag);}}

/* noise / grain of the screen, made once per size */
function noiseLayer(){if(XS.noise)return XS.noise;const n=document.createElement('canvas');n.width=cv.width;n.height=cv.height;const g=n.getContext('2d');
  const id=g.createImageData(n.width,n.height),d=id.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*26;d[i]=d[i+1]=d[i+2]=255-v;d[i+3]=255;}
  g.putImageData(id,0,0);XS.noise=n;return n;}

/* ---------- making a bag ---------- */
function rad(k,s){return Math.hypot(IT[k][2],IT[k][3])/2*s;}
function place(keys,l){const out=[],W=XS.IW,H=XS.IH,pad=18;
  for(const k of keys){const cl=isClutter(k);let s=l.scale*(cl?1:(.92+rnd(.16)));
    /* little ones: every thing about the same, big size (a cookie as big as a book), so shapes are easy to see */
    if(!cl&&l.even)s=l.even/Math.max(IT[k][2],IT[k][3])*(.95+rnd(.1));let best=null,bs=1e9;
    for(let tries=0;tries<260;tries++){const r=cl?0:(l.rot?(rnd(2)-1)*l.rot:0);
      const hw=(Math.abs(Math.cos(r))*IT[k][2]+Math.abs(Math.sin(r))*IT[k][3])/2*s,hh=(Math.abs(Math.sin(r))*IT[k][2]+Math.abs(Math.cos(r))*IT[k][3])/2*s;
      if(hw*2>W-2*pad||hh*2>H-2*pad){s*=.93;continue;}
      const x=pad+hw+rnd(W-2*pad-2*hw),y=pad+hh+rnd(H-2*pad-2*hh);let ov=0;
      for(const o of out){if(o.cl&&!cl)continue;const d=Math.hypot(o.x-x,o.y-y),rr=(Math.min(hw,hh)+Math.min(o.hw,o.hh))*1.05;if(d<rr)ov+=(rr-d)/rr;}
      const sc=cl?0:Math.max(0,ov-l.over);if(sc<bs){bs=sc;best={k,x,y,r,s,hw,hh,cl};}if(sc===0&&(!l.over||Math.random()<.5))break;}
    if(best)out.push(best);}
  return out;}
function newBag(){const l=LV[XS.lv];let keys,bad=null;
  const pool=XS.lv==='little'?LITTLE:XS.lv==='kid'?FRIENDLY:EVERY;
  /* busy levels fill bigger screens with more things */
  const n=l.over>.3?Math.round(l.items*Math.max(.85,Math.min(1.7,XS.IW*XS.IH/(600*340)))):l.items;
  keys=shuffle(pool).slice(0,n);
  /* safety-check bags: a "not allowed" thing about half the time */
  let safety=false;if(l.safe&&(XS.lv==='pro'||Math.random()<l.safe)){safety=true;if(Math.random()<(XS.lv==='pro'?.5:.6)){bad=pickOne(BAD);keys[ri(keys.length)]=bad;}}
  const cl=[];for(let i=0;i<(l.clutter||0);i++)cl.push(pickOne(['shirt','jacket','socks']));
  const items=place(cl.concat(keys),l);
  const bag={items,own:pickOne(OWN),safety,bad,ask:null,img:null,found:false,hit:null,wrong:0};
  if(!safety){const real=items.filter(o=>!o.cl);
    let q=null;if(l.col&&Math.random()<.34){const m=pickOne(['M','O','P']);const ok=real.filter(o=>m==='O'?!!(IT[o.k][6]&&IT[o.k][6].food):IT[o.k][4]===m);if(ok.length)q={col:m,ok};}
    if(!q){const t=pickOne(real);q={k:t.k,ok:[t]};}
    bag.ask=q;}
  return bag;}

/* draw a bag into its own canvas (the slow part: once per bag) */
function paintBag(bag){const n=bag.img||document.createElement('canvas');n.width=cv.width;n.height=cv.height;const g=n.getContext('2d');c=g;
  g.setTransform(XS.dpr,0,0,XS.dpr,0,0);g.globalCompositeOperation='source-over';g.fillStyle='#f4f6f1';g.fillRect(0,0,XS.cw,XS.ch);
  g.globalCompositeOperation='multiply';
  /* the suitcase itself: fabric edge, zipper, the metal handle tubes and the wheels */
  const x=XS.bx,y=XS.by,w=XS.bw,h=XS.bh,k=XS.k;
  g.beginPath();R(x,y,w,h,22*k);g.fillStyle=col('P',.1);g.fill();
  g.beginPath();R(x,y,w,h,22*k);g.lineWidth=6*k;g.strokeStyle=col('P',.35);g.stroke();
  g.beginPath();R(x+10*k,y+10*k,w-20*k,h-20*k,16*k);g.setLineDash([3*k,4*k]);g.lineWidth=3*k;g.strokeStyle=col('M',.45);g.stroke();g.setLineDash([]);
  const vert=h>w;g.lineWidth=7*k;g.strokeStyle=col('M',.55);g.beginPath();
  if(vert){L([x+w*.32,y+6*k,x+w*.32,y+h-6*k]);L([x+w*.68,y+6*k,x+w*.68,y+h-6*k]);}else{L([x+6*k,y+h*.3,x+w-6*k,y+h*.3]);L([x+6*k,y+h*.7,x+w-6*k,y+h*.7]);}g.stroke();
  g.beginPath();const wr=12*k;if(vert){C(x+18*k,y+h-14*k,wr);C(x+w-18*k,y+h-14*k,wr);}else{C(x+w-14*k,y+18*k,wr);C(x+w-14*k,y+h-18*k,wr);}g.fillStyle=col('P',.55);g.fill();
  /* everything inside */
  for(const o of bag.items){g.save();g.translate(x+o.x*k,y+o.y*k);g.rotate(o.r);g.scale(o.s*k,o.s*k);paintItem(g,o.k,o.s*k);g.restore();}
  g.globalCompositeOperation='multiply';g.globalAlpha=.5;g.setTransform(1,0,0,1,0,0);g.drawImage(noiseLayer(),0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  bag.img=n;}
function paintItem(g,key,sk){const it=IT[key];const o={s:sk,};const k=1;c=g;g.globalCompositeOperation='multiply';{
    for(const ly of it[5]){g.beginPath();ly[2]();if(ly[3]){g.lineWidth=ly[3];g.lineCap='round';g.strokeStyle=col(ly[0],ly[1]);g.stroke();}else{g.fillStyle=col(ly[0],ly[1]);g.fill();
      /* real X-ray pictures have a darker rim where the edge is seen side-on */g.lineWidth=2.4/(o.s*k);g.lineJoin='round';g.strokeStyle=col(ly[0],Math.min(.75,ly[1]*.6+.25));g.stroke();}}
    }}

/* the X-ray picture of one thing, for the question bar (so you match the shape you are looking for) */
function thumb(key){const it=IT[key],cw=it[2]>it[3]*1.6?96:64,chh=48,n=document.createElement('canvas'),d=Math.min(2,devicePixelRatio||1);n.width=cw*d;n.height=chh*d;
  n.style.cssText='width:'+cw+'px;height:'+chh+'px;border-radius:10px;background:#f4f6f1;vertical-align:middle;border:2px solid #7df9ff';
  const g=n.getContext('2d'),sc=Math.min((cw-8)/it[2],(chh-8)/it[3]);g.fillStyle='#f4f6f1';g.fillRect(0,0,n.width,n.height);g.setTransform(d*sc,0,0,d*sc,d*cw/2,d*chh/2);paintItem(g,key,sc);return n;}

/* ---------- drawing each frame ---------- */
function frame(ts){if(!XS.open)return;XS.raf=requestAnimationFrame(frame);const dt=Math.min(.05,(ts-(XS.last||ts))/1000);XS.last=ts;XS.t+=dt;
  if(XS.lv&&!XS.paused())tick(dt);draw();}
XS.paused=()=>!$x('.end').classList.contains('hide')||!$x('.pick').classList.contains('hide');
function tick(dt){const l=LV[XS.lv];
  /* belt: bag slides in (off 1 -> 0) and out (0 -> -1) */
  if(XS.phase==='in'){XS.off=Math.max(0,XS.off-dt*1.25);XS.belt+=dt;if(XS.off===0){XS.phase='look';askNow();}}
  else if(XS.phase==='out'){XS.off-=dt*1.4;XS.belt+=dt;if(XS.off<=-1){nextBag();}}
  else if(XS.phase==='look'&&l.time){XS.timer-=dt;$x('.tbar i').style.transform='scaleX('+Math.max(0,XS.timer/XS.tmax)+')';$x('.tbar i').style.background=XS.timer<4?'#e5484d':'#35c46a';
    if(XS.timer<=0)decideClear(true);}
  $x('.belt').style.backgroundPosition=(-XS.belt*90)+'px 0';}
function draw(){const g=ctx;g.setTransform(1,0,0,1,0,0);g.fillStyle='#f4f6f1';g.fillRect(0,0,cv.width,cv.height);
  const b=XS.bag;if(!b||!b.img){return;}
  const shift=XS.off*cv.width*1.05;g.drawImage(b.img,shift,0);
  /* scanning line while the bag moves */
  if(XS.phase==='in'||XS.phase==='out'){g.fillStyle='#7df9ff55';g.fillRect(cv.width*.5-2,0,4,cv.height);}
  g.setTransform(XS.dpr,0,0,XS.dpr,shift/XS.dpr*0,0);
  const k=XS.k,sx=shift/XS.dpr;
  if(XS.hint&&XS.phase==='look'){const o=XS.hint,p=.5+.5*Math.sin(XS.t*6);g.save();g.translate(XS.bx+o.x*k+sx,XS.by+o.y*k);g.strokeStyle='rgba(255,196,0,'+(.45+.45*p)+')';g.lineWidth=5;
    g.beginPath();g.ellipse(0,0,o.hw*k+14,o.hh*k+14,0,0,Math.PI*2);g.stroke();g.restore();}
  if(XS.peek&&XS.phase==='look'){for(const o of b.items){if(o.cl)continue;const cx=XS.bx+o.x*k+sx,cy=XS.by+o.y*k,fs=Math.max(30,Math.min(90,Math.min(o.hw,o.hh)*k*1.6));
      g.globalAlpha=.85;g.fillStyle='#fff';g.beginPath();g.arc(cx,cy,fs*.62,0,Math.PI*2);g.fill();g.globalAlpha=1;g.font=fs+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(IT[o.k][0],cx,cy);}}
  if(XS.pop){const P=XS.pop,a=Math.min(1,(XS.t-P.t0)*3);for(const o of P.list){const cx=XS.bx+o.x*k+sx,cy=XS.by+o.y*k;
      g.save();g.translate(cx,cy);g.strokeStyle=P.good?'#ffc400':'#e5484d';g.lineWidth=5;g.setLineDash(P.good?[]:[10,7]);g.beginPath();g.ellipse(0,0,(o.hw*k+12)*(1.3-.3*a),(o.hh*k+12)*(1.3-.3*a),0,0,Math.PI*2);g.stroke();g.setLineDash([]);
      if(P.emoji){const fs=Math.max(34,Math.min(96,Math.max(o.hw,o.hh)*k*1.1))*(0.4+.6*a)*(1+.06*Math.sin(XS.t*5));g.font=fs+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';
        g.globalAlpha=.25*a;g.fillStyle='#fff';g.beginPath();g.arc(0,0,fs*.62,0,Math.PI*2);g.fill();g.globalAlpha=a;g.fillText(IT[o.k][0],0,0);}
      g.restore();}
    g.globalAlpha=1;}}

/* ---------- the game flow ---------- */
function start(lv){XS.lv=lv;const l=LV[lv];XS.round=0;XS.score=0;XS.finds=0;XS.miss=0;XS.ok=0;XS.caught=0;XS.missed=0;XS.fa=0;
  $x('.pick').classList.add('hide');$x('.end').classList.add('hide');$x('.leg').classList.toggle('hide',lv==='little');
  $x('.tbar').classList.toggle('hide',!l.time);$x('.tip').textContent=lv==='pro'?'Tap anything that can\'t go in a carry-on bag. Nothing? Press All clear.':'';
  resize();setScore();
  if(lv==='pro'){setCap('🛂','Screener shift: '+l.rounds+' bags');setTimeout(()=>{if(XS.open&&XS.lv===lv&&XS.round===0)nextBag();},900);}
  else{setCap('🛂','Airport security!');sp(XSAY.hello);setTimeout(()=>{if(!XS.open||XS.lv!==lv)return;if(l.col)sp(XSAY.colours);nextBag();},lv==='little'?3200:3400);}}
function nextBag(){const l=LV[XS.lv];XS.pop=null;XS.hint=null;XS.lock=false;$x('.nxt').classList.add('hide');
  if(XS.round>=l.rounds){finish();return;}
  XS.round++;setScore();XS.bag=newBag();paintBag(XS.bag);XS.off=1;XS.phase='in';
  $x('.clr').classList.toggle('hide',!XS.bag.safety);$x('.pk').classList.toggle('hide',XS.lv==='pro');
  setCap('🧳',XS.lv==='pro'?'Bag '+XS.round:XS.bag.own);tn(520,.12,'sine',.08);}
function askNow(){const b=XS.bag,l=LV[XS.lv];b.asked=XS.t;
  if(b.safety){if(XS.lv==='pro'){XS.tmax=XS.timer=l.time;setCap('🔎','Anything that can\'t fly?');}else{setCap('🔎','Safety check! Anything not allowed?');sp(XSAY.safe);}return;}
  const q=b.ask;if(q.col){const w={M:['🔵','Find something METAL'],O:['🟠','Find some FOOD'],P:['🟢','Find something PLASTIC']}[q.col];setCap(w[0],w[1]);sp(XSAY[{M:'metal',O:'food',P:'plastic'}[q.col]]);}
  else{const it=IT[q.k];setCap(l.hint?it[0]:'🔎',(l.hint?'Find the ':'I spy… the ')+it[1]);const ci=$x('.cap i');if(XS.lv!=='pro'){ci.appendChild(document.createTextNode(' '));ci.appendChild(thumb(q.k));}sp(XSAY.find(it[1]));}}
/* which item is under the finger (top-most, with a little slack for small fingers) */
function itemAt(px,py){const b=XS.bag,k=XS.k;const ux=(px-XS.bx)/k,uy=(py-XS.by)/k;let best=null,bd=1e9;
  for(const o of b.items){if(o.cl)continue;const dx=ux-o.x,dy=uy-o.y,cs=Math.cos(-o.r),sn=Math.sin(-o.r);const lx=(dx*cs-dy*sn)/o.s,ly=(dx*sn+dy*cs)/o.s;
    const hw=IT[o.k][2]/2,hh=IT[o.k][3]/2,slack=(XS.lv==='little'?26:XS.lv==='kid'?16:6)/(o.s*k);
    const ex=Math.max(0,Math.abs(lx)-hw),ey=Math.max(0,Math.abs(ly)-hh),d=Math.hypot(ex,ey);if(d>slack)continue;
    /* inside beats near; among those, the one whose middle is closest wins */
    const sc=(d>0?10:0)+Math.hypot(lx/hw,ly/hh);if(sc<bd){bd=sc;best=o;}}
  return best;}
function tap(e){if(!XS.lv||XS.phase!=='look'||XS.lock)return;try{audioInit();}catch(_){}
  const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;const o=itemAt(px,py);const b=XS.bag;
  if(b.safety){if(!o)return;
    if(isBad(o.k)){XS.lock=true;const why=IT[o.k][6].bad;XS.pop={list:[o],good:true,emoji:1,t0:XS.t};happy();
      if(XS.lv==='pro'){const bonus=Math.round(Math.max(0,XS.timer)*10);XS.score+=100+bonus;XS.caught++;setCap('✅','Caught: '+IT[o.k][1]+'  +'+(100+bonus));$x('.tip').textContent=why[1];}
      else{XS.finds++;try{addStar(1);}catch(_){}setCap(IT[o.k][0],'Good catch! '+why[0]);sp(XSAY.caught);$x('.tip').textContent=why[1];}
      setScore();endBag(XS.lv==='pro'?2.6:4.2,true);}
    else{boo();XS.pop={list:[o],good:false,emoji:1,t0:XS.t};
      if(XS.lv==='pro'){XS.score=Math.max(0,XS.score-25);XS.fa++;setCap('⚠️',IT[o.k][1]+' is allowed  −25');setScore();}
      else{setCap(IT[o.k][0],'The '+IT[o.k][1]+' is fine to bring');sp(XSAY.fine);}
      setTimeout(()=>{if(XS.pop&&!XS.pop.good)XS.pop=null;},1200);}
    return;}
  const q=b.ask;
  if(o&&q.ok.indexOf(o)>=0){XS.lock=true;XS.finds++;XS.hint=null;try{addStar(1);}catch(_){}happy();XS.pop={list:[o],good:true,emoji:1,t0:XS.t};
    if(q.col){setCap(IT[o.k][0],'Yes! The '+IT[o.k][1]);sp(XSAY[{M:'metalYes',O:'foodYes',P:'plasticYes'}[q.col]]);}else{setCap(IT[o.k][0],'Yes! The '+IT[o.k][1]+'!');sp(XSAY.yes(IT[o.k][1]));}
    setScore();endBag(XS.lv==='little'?3.6:3.0);return;}
  /* wrong: say what it was (learning the shapes), then help after two misses */
  b.wrong++;XS.miss++;boo();
  if(o){XS.pop={list:[o],good:false,emoji:XS.lv!=='big'?1:0,t0:XS.t};setTimeout(()=>{if(XS.pop&&!XS.pop.good)XS.pop=null;},1300);if(XS.lv!=='big')sp(XSAY.that(IT[o.k][1]));else sp(XSAY.again);}
  else sp(XSAY.again);
  if(b.wrong>=(XS.lv==='little'?1:2)&&XS.lv!=='pro')XS.hint=q.ok[0];}
function decideClear(timeout){const b=XS.bag;if(!b||!b.safety||XS.phase!=='look'||XS.lock)return;XS.lock=true;
  if(!b.bad){if(XS.lv==='pro'){XS.score+=50;XS.ok++;setCap('✅',timeout?'Time! Bag was clear  +50':'Clear  +50');}else{XS.finds++;try{addStar(1);}catch(_){}setCap('✅','All clear!');sp(XSAY.clearOk);}happy();setScore();endBag(XS.lv==='pro'?1.4:3,true);return;}
  const o=b.items.find(i=>i.k===b.bad);XS.pop={list:[o],good:false,emoji:1,t0:XS.t};boo();$x('.tip').textContent=IT[b.bad][6].bad[1];
  if(XS.lv==='pro'){XS.missed++;setCap('❌',(timeout?'Time! ':'Missed: ')+IT[b.bad][1]);}else{setCap(IT[b.bad][0],'There was a '+IT[b.bad][1]);sp(XSAY.missed);}
  endBag(0,true,true);}
function endBag(wait,safety,hold){XS.phase='done';$x('.clr').classList.add('hide');
  const go=()=>{if(!XS.open||XS.phase!=='done')return;if(XS.lv==='pro'||safety)$x('.tip').textContent=XS.lv==='pro'?'Tap anything that can\'t go in a carry-on bag. Nothing? Press All clear.':'';XS.phase='out';tn(440,.1,'sine',.06);};
  if(hold){$x('.nxt').classList.remove('hide');return;}
  setTimeout(go,wait*1000);}
function finish(){XS.phase='end';$x('.pk').classList.add('hide');XS.peek=false;const l=LV[XS.lv],e=$x('.end');e.classList.remove('hide');$x('.clr').classList.add('hide');$x('.nxt').classList.add('hide');
  try{confetti();snd.fanfare();}catch(_){}
  if(XS.lv==='pro'){let best=0;try{best=+localStorage.getItem('xs-best')||0;}catch(_){}const nb=XS.score>best;if(nb)try{localStorage.setItem('xs-best',XS.score);}catch(_){}
    const tot=XS.caught+XS.missed,acc=Math.round(100*(XS.caught+XS.ok)/l.rounds);
    e.querySelector('h2').textContent=nb?'🏆 New best: '+XS.score:'🛂 Shift over: '+XS.score;
    e.querySelector('p').innerHTML='Caught '+XS.caught+' of '+tot+' not-allowed items<br>'+XS.ok+' clear bags sent on · '+XS.fa+' false alarms<br>Accuracy '+acc+'%'+(nb?'':' · Best '+best);}
  else{try{addStar(2);}catch(_){}e.querySelector('h2').textContent='🎉 Super spotting!';e.querySelector('p').textContent='You found '+XS.finds+' things in the X-ray. The bags can go on the airplane!';sp(XSAY.done);}}

/* ---------- open / close ---------- */
function open(opt){opt=opt||{};try{audioInit();}catch(_){}if(XS.open)return;XS.open=true;XS.paused0=!!window.__quizOpen;
  if(typeof mode!=='undefined'&&mode!=='menu')window.__quizOpen=true;   /* pause the scene underneath, like a lesson does */
  root.classList.remove('hide');hintBtn.classList.add('hide');XS.lv=null;XS.bag=null;XS.phase='';setScore();setCap('🛂','X-ray I Spy');
  $x('.pick').classList.remove('hide');$x('.end').classList.add('hide');$x('.clr').classList.add('hide');$x('.nxt').classList.add('hide');$x('.tbar').classList.add('hide');$x('.tip').textContent='';
  let best=0;try{best=+localStorage.getItem('xs-best')||0;}catch(_){}$x('.best').textContent=best?'Grown-up best score: '+best:'';
  requestAnimationFrame(()=>{resize();if(opt.level)start(opt.level);});XS.last=0;cancelAnimationFrame(XS.raf);XS.raf=requestAnimationFrame(frame);}
function close(){if(!XS.open)return;XS.open=false;cancelAnimationFrame(XS.raf);root.classList.add('hide');XS.lv=null;XS.phase='';try{speechSynthesis.cancel();}catch(_){}
  if(!XS.paused0)window.__quizOpen=false;if(XS.onClose){const f=XS.onClose;XS.onClose=null;f();}}
$x('.top .x').onclick=()=>{if(XS.lv&&$x('.pick').classList.contains('hide')){/* in a game: back to the levels */XS.lv=null;XS.bag=null;XS.phase='';setScore();setCap('🛂','X-ray I Spy');$x('.end').classList.add('hide');$x('.clr').classList.add('hide');$x('.nxt').classList.add('hide');$x('.tbar').classList.add('hide');$x('.tip').textContent='';$x('.pick').classList.remove('hide');try{speechSynthesis.cancel();}catch(_){}}else close();};
$x('.lvs').addEventListener('click',e=>{const b=e.target.closest('button[data-lv]');if(b)start(b.dataset.lv);});
$x('.clr').onclick=()=>decideClear(false);
{const pk=$x('.pk'),on=e=>{e.preventDefault();XS.peek=true;pk.classList.add('on');if(XS.bag)XS.bag.peeked=1;},off=()=>{XS.peek=false;pk.classList.remove('on');};
  pk.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(ev=>pk.addEventListener(ev,off));}
$x('.nxt').onclick=()=>{if(XS.phase==='done'){$x('.nxt').classList.add('hide');$x('.tip').textContent=XS.lv==='pro'?'Tap anything that can\'t go in a carry-on bag. Nothing? Press All clear.':'';XS.phase='out';}};
$x('.again').onclick=()=>start(XS.lv);
$x('.lvl').onclick=()=>{$x('.end').classList.add('hide');XS.lv=null;XS.bag=null;setScore();setCap('🛂','X-ray I Spy');$x('.tbar').classList.add('hide');$x('.pick').classList.remove('hide');};
$x('.end .bye').onclick=close;
cv.addEventListener('pointerdown',e=>{e.preventDefault();tap(e);});
addEventListener('resize',()=>{if(XS.open)setTimeout(resize,60);});
if(typeof keyTap!=='undefined'){const o=keyTap.Escape;keyTap.Escape=()=>{if(XS.open){close();return;}if(o)o();};}

/* the hidden 🔍 at the Denver security check: shows while the mode stays put, for up to 80 s */
let hintT=0;
function hint(on){clearInterval(hintT);if(!on){hintBtn.classList.add('hide');return;}const m0=typeof mode!=='undefined'?mode:'';const t0=Date.now();hintBtn.classList.remove('hide');
  hintT=setInterval(()=>{if(XS.open)return;if((typeof mode!=='undefined'&&mode!==m0)||Date.now()-t0>80000){hintBtn.classList.add('hide');clearInterval(hintT);}},500);}
hintBtn.onclick=()=>{try{snd.chime();}catch(_){}open();};

/* every line this game can say (for recording the voice later) */
function lines(){const a=[];for(const k in XSAY)if(typeof XSAY[k]==='string')a.push(XSAY[k]);
  for(const k of EVERY){a.push(XSAY.find(IT[k][1]),XSAY.yes(IT[k][1]),XSAY.that(IT[k][1]));}return a;}

window.xsOpen=open;window.xsClose=close;window.xsHint=hint;window.xsLines=lines;window.XS_IT=IT;
})();
