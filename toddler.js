'use strict';
/* =====================================================================
   TODDLER MODE (Dec 24 2026). Loaded last. On unless a grown-up turns it off (tb_tod = 'off').
   The problem: she taps everything, so one stray tap on 🏠 or ⏭ ended the ride. What this does:
   1. The way out is locked: 🏠 and every ✕ need one finger held for 3 seconds. The phone's back button is caught too.
   2. Only the buttons that play stay on the screen. Camera, sound, skip and fast-forward are in the grown-ups' box.
   3. Nothing ever stands still: if she does not drive, the ride drives itself. If the story waits for a tap, a finger points
      at the button, and after a while the story taps it for her.
   4. Something to do in the ride: little jobs (honk, ring, pop balloons). Frantic tapping brings balloons, not an exit.
   5. A reason to stay: a present waits at the end of a track along the top, and opens as a sticker when the ride is finished.
   6. Three rides to choose from, not seven. A finished ride gives its place to a new one.
   ===================================================================== */
const TD={on:true,grown:false,out:false,t:0,idle:0,ask:0,mode:'menu',last:'',jobT:0,job:null,jobN:0,p:0,said:{},taps:[],bal:0,hold:null,stk:{},book:{},press:0,done:null};
try{TD.on=localStorage.getItem('tb_tod')!=='off';TD.book=JSON.parse(localStorage.getItem('tb_book')||'{}')||{};}catch(e){}
const TDM={train:['🚆','Train'],fly:['✈️','Airplane'],acela:['🚄','Fast train'],steam:['🚂','Old-time train'],subway:['🚇','Subway'],tunnel:['🚐','Car ride'],model:['🛤️','Model trains'],
  theatre:['🩰','Nutcracker'],concert:['🎸','Concert'],ballgame:['⚾','Ball game'],dance:['💃','Dance class'],soccer:['⚽','Soccer'],climb:['🧗','Climbing'],museum:['🦖','Museum'],norwood:['🛝','Playground'],aquarium:['🐧','Aquarium'],
  zoo:['🦁','Zoo'],bluehills:['🦦','Blue Hills'],movie:['🍿','Movie'],denver:['🏔️','Denver flight'],spaceport:['🚀','Rocket'],kart:['🏎️','Race'],ferry:['⛴️','Ferry'],duckboat:['🦆','Duck boat'],drumlin:['🐄','Farm'],strider:['🚲','Bike ride'],maple:['🌰','Acorn'],brick:['🧱','Brick train']};
const TDS={pick:'Pick a ride!',pickfly:'Which one do you want to fly?',go:'Here we go!',drive:'I will help you drive. Here we go!',tap:'Tap the glowing button!',
  horn:'Can you honk the horn?',whistle:'Can you blow the whistle?',bell:'Can you ring the bell?',pop:'Look, balloons! Can you pop them all?',
  y0:'Great job!',y1:'You did it!',y2:'Nice work, driver!',y3:'That was perfect!',popped:'You popped them all!',
  start:'There is a present at the end of the ride. Let us go get it!',half:'We are halfway to your present!',near:'Almost there! Your present is coming up!',
  stick:'You finished the whole ride! Here is your sticker!',next:'Do you want to do it again, or pick a new one?'};
const TDL={train:()=>levT,acela:()=>levA,steam:()=>levO,subway:()=>levS,tunnel:()=>levU};
const TDSKIP={aquarium:'aqskip',ballgame:'bbskip',bluehills:'bhskip',climb:'clskip',concert:'rkskip',dance:'dcskip',denver:'dvskip',movie:'mvskip',museum:'muskip',norwood:'nwoskip',soccer:'scskip',spaceport:'spSkip',theatre:'nutskip',zoo:'zoskip',
  ferry:'fyFast',duckboat:'dkFast',drumlin:'dfFast',strider:'stFast',maple:'mpWarp',brick:'bkWarp'};
const TDCAM={ferry:'fyCam',duckboat:'dkCam',drumlin:'dfCam',strider:'stCam',maple:'mpView',brick:'bkView'};
(function(){
const el=(id,html,cls)=>{const d=document.createElement('div');d.id=id;if(cls)d.className=cls;d.innerHTML=html||'';document.body.appendChild(d);return d;};
const st=document.createElement('style');st.textContent=
 'body.tod :is(#camb,#mute,#keys,#sw,#auto,#turn,#novox,#tveh,#pDS,#pGo,#pick h2+#pDS,#levF,#awalk,#owalk,#amap,#omap,#tmap,#smap,#dkMap,#fyMap,#fyKn,#fyCo,#fgBtn,#fgPB,#pAC [data-ac=jet],'+Object.values(TDSKIP).concat(Object.values(TDCAM)).map(i=>'#'+i).join(',')+'){display:none!important}'+
 'body.tod #pick h2:nth-of-type(2){display:none!important}body.tod #pAC button{min-width:min(21vw,190px);padding:14px 8px}body.tod #pAC button span{font-size:clamp(44px,13vmin,84px)}body.tod #pAC button.on{background:#fff}'+
 'body.tod #hModel :is(#mlev,#mzin,#mzout,#msnake,#mlay,#mnight,#mwild,#mclr,#msmoke,#mspd,.sep){display:none!important}'+
 'body.tod #hModel [data-tool]:not([data-tool=look]):not([data-tool=draw]):not([data-tool=tree]):not([data-tool=house]):not([data-tool=cow]):not([data-tool=balloon]):not([data-tool=dino]){display:none!important}body.tod #mbar{justify-content:center}body.tod #mbar button{min-width:66px;min-height:66px;font-size:34px}'+
 'body.tod #home{width:44px;height:44px;font-size:0;opacity:.5;box-shadow:none;background:#fff}body.tod #home:before{content:"🔒";font-size:19px}'+
 'body.tod.tdm:not(.grown) :is(#mrow,#offl){display:none!important}'+
 'body.tod:not(.grown) .card{display:none}body.tod:not(.grown) .card.td3{display:flex;flex:1 1 30%;max-width:290px;min-height:min(46vh,250px)}body.tod:not(.grown) .card.td3 .e{font-size:clamp(70px,24vmin,130px)}body.tod:not(.grown) .card.td3 b{font-size:26px}body.tod:not(.grown) .card.td3 div span{display:none}'+
 '@media (orientation:portrait){body.tod:not(.grown) .card.td3{flex:1 1 100%;max-width:340px;min-height:22vh}}'+
 '#tdG{position:fixed;left:12px;top:max(10px,env(safe-area-inset-top));z-index:7;min-height:40px;padding:0 14px;border-radius:20px;border:0;background:#ffffffa8;color:#1d2440;font:inherit;font-size:14px;font-weight:700;display:none;touch-action:none}body.tdm #tdG{display:block}'+
 '#tdBook{position:fixed;right:12px;top:max(8px,env(safe-area-inset-top));z-index:6;display:none;gap:4px;max-width:56vw;overflow:hidden;font-size:28px;padding:3px 12px;border-radius:24px;background:#ffffffc8;line-height:1.3;white-space:nowrap;pointer-events:none}body.tod.tdm #tdBook:not(:empty){display:flex}'+
 '#tdRing{position:fixed;z-index:70;width:92px;height:92px;margin:-46px 0 0 -46px;border-radius:50%;pointer-events:none;display:none;background:conic-gradient(#35c46a var(--p,0%),#0004 0);-webkit-mask:radial-gradient(circle,#0000 34px,#000 35px);mask:radial-gradient(circle,#0000 34px,#000 35px)}'+
 '#tdBox{position:fixed;inset:0;z-index:69;background:#0d1b44cc;display:flex;align-items:center;justify-content:center;padding:14px}#tdBox .in{background:#fff;color:#1b2550;border-radius:22px;padding:14px 18px;width:min(430px,100%);max-height:100%;overflow:auto}#tdBox h3{margin:0 0 8px;font-size:19px}#tdBox button{display:block;width:100%;min-height:46px;margin-top:7px;border:0;border-radius:13px;background:#eef1ff;color:#1b2550;font:inherit;font-weight:700;font-size:16px;touch-action:manipulation}#tdBox button.k{background:#35c46a;color:#fff}'+
 '#tdBox.hide,#tdEnd.hide,#tdPath.hide,#tdPt.hide{display:none!important}'+
 '#tdPath{position:fixed;z-index:6;left:66px;top:16px;width:min(25vw,210px);height:32px;border-radius:16px;background:#fffd;box-shadow:0 3px 8px #0003;pointer-events:none}#tdPath i{position:absolute;left:14px;right:34px;top:13px;height:6px;border-radius:3px;background:#c9d3f2;overflow:hidden}#tdPath i:before{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--w,0%);background:#35c46a}#tdPath b{position:absolute;top:0;font-size:22px;line-height:31px;transform:translateX(-50%) scaleX(-1);left:calc(14px + (100% - 48px)*var(--n,0));transition:left .6s}#tdPath u{position:absolute;right:3px;top:-3px;font-size:28px;line-height:36px;text-decoration:none;animation:tdBob 1.6s ease-in-out infinite}'+
 'body.tod #spBtns [data-k=again],body.tod #spInv,body.tod #spLand{display:none!important}body:has(#spPick:not(.hide)) #tdPath{opacity:0}'+
 '@media (orientation:portrait){#tdBook{top:60px;right:auto;left:12px;max-width:calc(100vw - 24px)}}'+
 '@media (orientation:portrait){#tdPath{width:calc(100vw - 210px)}}'+
 '#tdPt{position:fixed;z-index:40;font-size:58px;line-height:1;pointer-events:none;animation:tdPt .8s ease-in-out infinite alternate;filter:drop-shadow(0 4px 5px #0007)}.tdGlow{animation:tdGl .8s ease-in-out infinite alternate!important}'+
 '@keyframes tdPt{from{transform:translate(-50%,0)}to{transform:translate(-50%,18px)}}@keyframes tdGl{from{box-shadow:0 0 0 0 #ffd23f}to{box-shadow:0 0 0 14px #ffd23fcc,0 0 34px 16px #ffd23f}}@keyframes tdBob{50%{transform:translateY(-3px) rotate(-6deg)}}'+
 '.tdBal{position:fixed;z-index:39;width:104px;height:104px;margin-left:-52px;border:0;padding:0;background:none;font-size:86px;line-height:1.1;touch-action:none;animation:tdUp linear forwards}@keyframes tdUp{from{top:104%}to{top:-24%}}.tdBal.x{animation-play-state:paused;transform:scale(1.5);opacity:0;transition:.18s}'+
 '.tdSp{position:fixed;z-index:38;pointer-events:none;font-size:30px;margin:-18px 0 0 -18px;animation:tdSp .6s ease-out forwards}@keyframes tdSp{from{transform:scale(.4)}to{transform:translateY(-46px) scale(1.2);opacity:0}}'+
 '#tdEnd{position:fixed;inset:0;z-index:57;background:radial-gradient(#ffe99a,#ffb84a);color:#1b2550;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:min(3vh,18px);text-align:center}#tdEnd .s{font-size:min(34vh,190px);line-height:1.1;background:#fff;border-radius:50%;width:min(42vh,240px);height:min(42vh,240px);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px #0004;animation:tdPop .7s cubic-bezier(.2,1.8,.4,1) both}@keyframes tdPop{from{transform:scale(0) rotate(-90deg)}}#tdEnd h2{margin:0;font-size:min(8vh,38px)}#tdEnd .r{display:flex;gap:22px;transition:opacity .4s}#tdEnd button{border:0;border-radius:28px;min-width:min(38vw,210px);min-height:min(24vh,112px);background:#fff;box-shadow:0 7px 0 #0003;font:inherit;font-weight:800;font-size:22px;color:#1b2550;touch-action:manipulation}#tdEnd button span{display:block;font-size:min(12vh,54px);line-height:1.15}#tdEnd .r.w{opacity:0;pointer-events:none}';
document.head.appendChild(st);
const ring=el('tdRing'),box=el('tdBox','','hide'),end=el('tdEnd','','hide'),path=el('tdPath','<i></i><b></b><u>🎁</u>','hide'),pt=el('tdPt','👆','hide'),book=el('tdBook');
const gb=document.createElement('button');gb.id='tdG';document.body.appendChild(gb);
const vis=b=>{if(!b||!b.isConnected||b.disabled)return false;const r=b.getBoundingClientRect();if(r.width<8||r.height<8||r.right<0||r.bottom<0||r.left>innerWidth||r.top>innerHeight)return false;const s=getComputedStyle(b);if(s.visibility==='hidden'||s.pointerEvents==='none')return false;for(let e=b;e&&e!==document.body;e=e.parentElement)if(+getComputedStyle(e).opacity<.15)return false;return true;};
const talking=()=>typeof RV!=='undefined'&&!!(RV.src||RV.pend||(RV.q&&RV.q.length)),busy=()=>window.__quizOpen||!box.classList.contains('hide')||!end.classList.contains('hide')||(typeof SBK!=='undefined'&&SBK.busy);
/* a full-screen game or picture book laid over the ride (secret tickets) */
const cover=()=>['ar','tz','lp','xs','spi','secp','tpanel','vpanel','spanel','tdone','showpick'].some(i=>{const e=$(i);return e&&!e.classList.contains('hide')&&getComputedStyle(e).display!=='none';});
const S=k=>say(TDS[k]);

/* ---------- 1. the lock ---------- */
const SAFE='#secp,#tpanel,#vpanel,#spanel,#tdBox,#tdEnd,#bg,#quiz,#tdone';
function gate(t){if(!TD.on||!t||!t.closest)return null;const b=t.closest('button,a');if(!b)return null;if(b.id==='home'||b.id==='tdG')return b;if(b.closest(SAFE))return null;return /^[✕✖❌×]\s*$/.test(b.textContent.trim())?b:null;}
function holdOff(){if(TD.hold){clearInterval(TD.hold.iv);TD.hold=null;}ring.style.display='none';}
function holdOn(b,e){holdOff();const h=TD.hold={b,id:e.pointerId,t0:performance.now()};const r=b.getBoundingClientRect();ring.style.left=Math.max(50,r.left+r.width/2)+'px';ring.style.top=Math.max(50,Math.min(innerHeight-50,r.top+r.height/2))+'px';ring.style.setProperty('--p','0%');ring.style.display='block';
  h.iv=setInterval(()=>{const k=(performance.now()-h.t0)/3000;ring.style.setProperty('--p',Math.min(100,k*100)+'%');if(k>=1){holdOff();unlock(b);}},50);}
function unlock(b){if(b.id==='home')boxOpen();else if(b.id==='tdG')grown(!TD.grown);else{TD.pass=b;b.click();TD.pass=null;}}
let fingers=0;const fid=new Set();
addEventListener('pointerdown',e=>{fid.add(e.pointerId);fingers=fid.size;const b=gate(e.target);if(fingers>1)holdOff();if(b){e.stopImmediatePropagation();if(fingers===1)holdOn(b,e);}},true);
['pointerup','pointercancel'].forEach(k=>addEventListener(k,e=>{fid.delete(e.pointerId);if(TD.hold&&TD.hold.id===e.pointerId)holdOff();},true));
addEventListener('pointermove',e=>{if(TD.hold&&TD.hold.id===e.pointerId){const r=TD.hold.b.getBoundingClientRect();if(e.clientX<r.left-30||e.clientX>r.right+30||e.clientY<r.top-30||e.clientY>r.bottom+30)holdOff();}},true);
['touchstart','mousedown'].forEach(k=>addEventListener(k,e=>{if(gate(e.target))e.stopImmediatePropagation();},{capture:true,passive:true}));
addEventListener('click',e=>{const b=gate(e.target);if(b&&TD.pass!==b){e.stopImmediatePropagation();e.preventDefault();}},true);
addEventListener('contextmenu',e=>{if(TD.on)e.preventDefault();});
/* the phone's back button or swipe: caught while toddler mode is on */
let trap=false;function setTrap(){if(!TD.on||trap)return;try{history.pushState({td:1},'');trap=true;}catch(e){}}
addEventListener('popstate',()=>{trap=false;if(TD.on)setTrap();});addEventListener('pointerup',setTrap);

/* ---------- the grown-ups' box ---------- */
let boxT=0;function boxClose(){box.classList.add('hide');clearTimeout(boxT);}
function boxOpen(){const m=mode,sk=$(TDSKIP[m]),cm=TDCAM[m]?$(TDCAM[m]):/^(train|fly|tunnel|acela|steam|subway|model)$/.test(m)?$('camb'):null,ff=/Fast|Warp/.test(TDSKIP[m]||''),L=[['Keep playing',()=>{},'k']];
  if(sk)L.push([ff?'Speed up / normal speed':'Skip to the next part',()=>sk.click()]);if(cm)L.push(['Change the view',()=>cm.click()]);
  L.push([muted?'Turn sound on':'Turn sound off',()=>$('mute').click()],['Leave this ride',()=>{TD.out=true;try{setMode('menu');}finally{TD.out=false;}}],['Turn toddler mode off',()=>tdSet(false)]);
  box.innerHTML='<div class="in"><h3>For grown-ups</h3></div>';const d=box.firstChild;L.forEach(q=>{const b=document.createElement('button');b.textContent=q[0];if(q[2])b.className=q[2];b.onclick=()=>{boxClose();q[1]();};d.appendChild(b);});
  box.classList.remove('hide');d.style.pointerEvents='none';setTimeout(()=>d.style.pointerEvents='',500);clearTimeout(boxT);boxT=setTimeout(boxClose,12000);}
function grown(v){TD.grown=v;document.body.classList.toggle('grown',v);clearTimeout(TD.gT);if(v){TD.gT=setTimeout(()=>grown(false),60000);}label();}
function label(){gb.textContent=!TD.on?'Toddler mode: off (tap to turn on)':TD.grown?'🔒 Hold to lock again':'🔒 Grown-ups: hold';}
window.tdSet=function(v){TD.on=v;try{localStorage.setItem('tb_tod',v?'on':'off');}catch(e){}document.body.classList.toggle('tod',v);if(!v){grown(false);path.classList.add('hide');point(null);clearBal();}else if(mode==='menu')cards();label();};
gb.onclick=()=>{if(!TD.on)tdSet(true);};

/* ---------- 6. three rides at a time ---------- */
const TD3=['fly','train','subway'];/* the three big pictures, always the same, in this order */
function cards(){const all=[...document.querySelectorAll('#cards .card')],ord=all.filter(b=>TD3.includes(b.dataset.m));ord.forEach(b=>b.style.order=TD.on&&!document.body.classList.contains('grown')?TD3.indexOf(b.dataset.m)-3:'');
  /* the finger points at the one she has played least */const low=ord.slice().sort((a,b)=>(TD.book[a.dataset.m]||0)-(TD.book[b.dataset.m]||0)||(a.dataset.m===TD.last)-(b.dataset.m===TD.last)||TD3.indexOf(a.dataset.m)-TD3.indexOf(b.dataset.m))[0];all.forEach(b=>b.classList.toggle('tdn',b===low));all.forEach(b=>b.classList.toggle('td3',ord.includes(b)));
  book.innerHTML=Object.keys(TD.book).filter(k=>TDM[k]).slice(-9).map(k=>'<span>'+TDM[k][0]+'</span>').join('');}

/* ---------- 5. the sticker at the end ---------- */
function finish(m){const q=TDM[m]||['⭐',''];TD.last=m;TD.book[m]=(TD.book[m]||0)+1;try{localStorage.setItem('tb_book',JSON.stringify(TD.book));}catch(e){}cards();
  end.innerHTML='<div class="s">'+q[0]+'</div><h2>You did it!</h2><div class="r w"><button data-a="1"><span>🔁</span>Again</button><button data-a="0"><span>🎁</span>New ride</button></div>';end.classList.remove('hide');
  try{snd.fanfare();}catch(e){}confetti();S('stick');S('next');const r=end.querySelector('.r');setTimeout(()=>r.classList.remove('w'),2600);
  r.onclick=e=>{const b=e.target.closest('button');if(!b)return;end.classList.add('hide');audioInit();try{speechSynthesis.cancel();}catch(x){}if(b.dataset.a==='1')setMode(m);else{if(mode!=='menu'){TD.out=true;try{setMode('menu');}finally{TD.out=false;}}S('pick');}};}
const base=setMode;setMode=function(m){const was=mode,bf=m==='model'&&(was==='brick'&&BK.fin||was==='maple'&&MP.fin);base(m);if(mode===was&&m!==was)return;enter(mode,was);if(TD.on&&mode==='menu'&&was!=='menu'&&!TD.out&&!(typeof TM!=='undefined'&&TM.done))finish(was);else if(TD.on&&bf&&mode==='model')finish(was);};
function enter(m,was){TD.mode=m;document.body.classList.toggle('tdm',m==='menu');TD.t=0;TD.idle=0;TD.rest=0;TD.p=0;TD.said={};TD.ask=0;TD.press=0;TD.job=null;TD.jobT=0;TD.jobN=0;TD.drv=0;TD.lv=0;point(null);clearBal();boxClose();
  if(m!=='menu'){end.classList.add('hide');grown(false);path.querySelector('b').textContent=(TDM[m]||['⭐'])[0];path.querySelector('b').style.transform=/^(theatre|concert|ballgame|dance|soccer|climb|museum|norwood|aquarium|zoo|bluehills|movie|denver|spaceport|fly|model|brick)$/.test(m)?'translateX(-50%)':'';}
  path.classList.toggle('hide',!TD.on||m==='menu'||m==='kart');if(m==='menu')cards();}

/* how far along the ride is, 0 to 1 */
function prog(){try{switch(mode){case 'train':return (TR.d-137)/((TR.prov?DJ+SL:RL)-150-137);case 'acela':return (AC_.d-AST[0].d)/(AST[AST.length-1].d-AST[0].d);case 'steam':return (OT.d-OTST[0].d)/(OTST[OTST.length-1].d-OTST[0].d);
    case 'subway':return SB.phase==='run'?(SB.d-sbStop(0))/(sbStop(sub.L.stops.length-1)-sbStop(0)):0;case 'tunnel':return (TU.d-T0)/(TEND-T0);case 'fly':return F.phase==='pick'?0:F.done?1:F.wi/(F.wps.length+1);
    case 'strider':return STRD.s/STRD.L;case 'duckboat':return DK.s/DK.W.len;case 'climb':return CL.pi/CLPH.length;case 'dance':return DC.pi/DCPH.length;case 'denver':return DV.pi/DVPH.length;case 'museum':return (MU.nVis||0)/4;case 'aquarium':return (AQ.nVis||0)/4;case 'zoo':return (ZO.nVis||0)/4;case 'bluehills':return (BHO.nVis||0)/3;}}catch(e){}
  return .92*(1-Math.exp(-TD.t/170));}

/* ---------- the pointing finger ---------- */
let ptB=null;function point(b){if(ptB===b&&b){place();return;}if(ptB)ptB.classList.remove('tdGlow');ptB=b;pt.classList.toggle('hide',!b);if(b){b.classList.add('tdGlow');place();}}
function place(){const r=ptB.getBoundingClientRect(),up=r.top>innerHeight*.5;pt.textContent=up?'👇':'👆';pt.style.left=Math.max(34,Math.min(innerWidth-34,r.left+r.width/2))+'px';pt.style.top=(up?Math.max(4,r.top-86):Math.min(innerHeight-70,r.bottom+4))+'px';}
/* what the story is waiting for her to tap, best first */
const ACT='.pulse,.need,.glow,#fyAct.glow,#dkAct,#dfAct,#mpRow button,#bkRow button,#dfRow button,#stRow button,#mvbtns button,#scdir button,#scact,.aqb,.bhb,.clb,.dcb,.dvb,.nwb,.mub,.zob,.spb,#spGo,#spick button,#pAC button,#krGo,#dvdiv,.fgAct,.fgbig';
function wants(){if(mode==='menu')return document.querySelector('.card.tdn');if(mode==='strider'&&STRD.helmet&&STRD.cap>.5&&STRD.v<.35&&!STRD.tapK&&!STRD.done){const b=$('st_push');if(vis(b))return b;}
  const L=[...document.querySelectorAll(ACT)].filter(b=>b.tagName==='BUTTON'&&!b.classList.contains('done')&&!b.classList.contains('no')&&!gate(b)&&(b.matches('.pulse,.need')||!/^(🐢|🛑|✋)$/.test(b.textContent.trim()))&&vis(b));return L.find(b=>b.matches('.pulse,.need,.glow'))||L.find(b=>b.matches('.home,#spGo'))||L.find(b=>b.matches('.bhb,.mub,.zob,.aqb')&&!b.classList.contains('seen'))||L[TD.press%Math.max(1,L.length)]||null;}

/* ---------- 4. little jobs ---------- */
const JB={train:[['horn','horn'],['bell','bell']],acela:[['ahorn','horn']],steam:[['ohorn','whistle'],['obell','bell']],subway:[['shorn','horn']],tunnel:[['thorn','horn']],fly:[],model:[['mwh','whistle']],maple:[['mp_wh','whistle']],brick:[['bk_wh','horn']],ferry:[],duckboat:[]};
function praise(){try{snd.ding();}catch(e){}addStar(1);S('y'+((TD.jobN+Math.random()*2|0)%4));}
function clearBal(){document.querySelectorAll('.tdBal').forEach(b=>b.remove());TD.bal=0;}
function balloons(n,quiet){if(TD.bal>0)return;TD.bal=n;TD.balOk=0;const id=TD.balId=(TD.balId||0)+1;if(!quiet)S('pop');for(let i=0;i<n;i++)setTimeout(()=>{if(TD.balId!==id||mode==='menu'||!TD.on){return;}const b=document.createElement('button');b.className='tdBal';b.setAttribute('aria-label','Balloon');b.textContent='🎈';b.style.left=22+((i*37+Math.random()*9)%56)+'%';b.style.filter='hue-rotate('+[0,210,110,45,280][i%5]+'deg)';b.style.animationDuration=7.5+Math.random()*2+'s';
    const gone=ok=>{if(b.dataset.g)return;b.dataset.g=1;TD.bal=Math.max(0,TD.bal-1);if(ok){TD.balOk++;b.classList.add('x');try{puff(.1,.4,1400);tone(523+TD.balOk*90,.12,'sine',.13);}catch(e){}setTimeout(()=>b.remove(),200);}else b.remove();if(!TD.bal&&TD.balId===id&&TD.balOk>=n-1){try{snd.ding();}catch(e){}addStar(1);S('popped');}};
    b.addEventListener('pointerdown',e=>{e.stopPropagation();audioInit();TD.idle=0;gone(true);});b.onclick=()=>gone(true);b.addEventListener('animationend',()=>gone(false));document.body.appendChild(b);},i*650);}
function job(){const L=(JB[mode]||[]).filter(q=>vis($(q[0]))),n=TD.jobN++;if(!JB[mode])return;if(!L.length||n%3===2)return balloons(5);const q=L[n%L.length],b=$(q[0]);TD.job={b,t:0};S(q[1]);point(b);}
addEventListener('click',e=>{if(!TD.on)return;const b=e.target.closest&&e.target.closest('button');if(TD.job&&b===TD.job.b){TD.job=null;point(null);setTimeout(praise,900);}if(b&&b===ptB){point(null);TD.press=0;}},true);
/* every touch: a small star so tapping feels good, and frantic tapping on nothing brings balloons */
addEventListener('pointerdown',e=>{if(!TD.on)return;TD.idle=0;TD.rest=0;TD.ask=0;const b=e.target.closest&&e.target.closest('button,.lever,#joy,input,a');if(b||mode==='menu'||cover())return;const s=document.createElement('span');s.className='tdSp';s.textContent=['⭐','✨','💛','🌟'][Math.random()*4|0];s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';document.body.appendChild(s);setTimeout(()=>s.remove(),620);
  const n=performance.now();TD.taps=TD.taps.filter(t=>n-t<2500);TD.taps.push(n);if(TD.taps.length>=6&&!TD.bal&&n-(TD.balT||-1e9)>20000&&!busy()&&!wants()&&mode!=='model'){TD.balT=n;TD.taps=[];balloons(5,talking());}},true);

/* ---------- 3. nothing stands still ---------- */
function drive(dt){
  if(mode==='fly'&&F.phase==='fly'){if(!F.auto){F.auto=true;$('auto').classList.add('on');}if(!F.done&&levF.v<.8&&!(F.onG&&F.flew))levF.set(Math.min(.95,levF.v+dt*.5));return;}
  if(mode==='spaceport'){if(!SP.auto){SP.auto=true;$('spAuto').classList.add('on');}TD.spT=SP.phase==='done'?(TD.spT||0)+dt:0;if(TD.spT>8){TD.spT=0;setMode('menu');}return;}
  if(mode==='maple'&&MP.lvl<2&&MP.lvl>0&&!MP.want&&TD.rest>8){mpLvl(2);return;}if(mode==='brick'&&BK.lvl<2&&BK.lvl>0&&!BK.want&&TD.rest>8){bkLvl(2);return;}
  if(mode==='strider'){if(TD.rest>8&&STRD.helmet&&!STRD.tapK&&!STRD.done&&!STRD.gw&&STRD.cap>.5&&STRD.v<Math.min(1.7,STRD.cap*.8))stPush();return;}
  const g=TDL[mode];if(!g)return;const L=g(),A={train:TR,acela:AC_,steam:OT,subway:SB,tunnel:TU}[mode];if(A.done||L.drag!=null){TD.drv=0;return;}
  if(mode==='subway'&&SB.phase!=='run')return;if(mode==='tunnel'&&TU.phase==='intro')return;
  if(mode==='train'){const N=(TR.prov?STNP:STN),ns=N[TR.next],rem=ns?ns.d+52-TR.d:1e9;if(ns&&TR.next<N.length-1&&rem<62&&rem>-60&&TR.dwell<=0){L.set(0);TD.drv=0;return;}}
  if(A.dwell>0){TD.drv=3;return;}
  if(L.v<.55){TD.drv+=dt;if(TD.drv>6){if(!TD.said.drv){TD.said.drv=1;S('drive');}L.set(Math.min(.9,L.v+dt*.45));if(L.v<.88)TD.drv=6.01;else TD.drv=0;}}else if(TD.drv>6&&L.v<.88)L.set(L.v+dt*.45);else TD.drv=0;}
/* lessons: not on a chooser, not in the first minute, not over a job. An unanswered one shows the answer, then lets the ride go on. */
const lcan=lCanAsk;lCanAsk=function(){if(TD.on&&(TD.t<60||TD.job||TD.bal||performance.now()-(TD.qz||-1e9)<90000||wants()&&mode!=='strider'))return false;return lcan();};
function lesson(dt){TD.qz=performance.now();if(QZ.lock){point(null);return;}TD.qt=(TD.qt||0)+dt;const a=$('quiz').querySelector('button[data-i="'+(QZ.cur?QZ.cur.ans:0)+'"]');if(TD.qt>9&&a)point(a);if(TD.qt>20){point(null);lClose();}}
function tick(dt){if(!TD.on||document.hidden)return;if(ptB&&!vis(ptB))point(null);if(window.__quizOpen&&QZ.open){lesson(dt);return;}TD.qt=0;
  if(busy()||cover()){TD.idle=0;point(null);return;}TD.t+=dt;TD.idle+=dt;TD.rest=(TD.rest||0)+dt;
  if(mode!=='menu'){drive(dt);if(!path.classList.contains('hide')){TD.p=Math.max(TD.p,Math.min(1,prog()||0));path.style.setProperty('--n',TD.p);path.style.setProperty('--w',TD.p*100+'%');
      if(!talking()){if(!TD.said.st&&TD.t>14&&TD.p<.4){TD.said.st=1;S('start');}else if(TD.p>.5&&TD.p<.7&&!TD.said.half){TD.said.half=1;S('half');}else if(TD.p>.86&&TD.p<.97&&!TD.said.near){TD.said.near=1;S('near');}}}
    /* jobs come when the ride is quiet */
    if(JB[mode]){if(TD.job){TD.job.t+=dt;if(TD.job.t>13){TD.job=null;point(null);}else if(ptB)place();return;}if(!talking()&&!TD.bal&&!wants())TD.jobT+=dt;if(TD.jobT>21&&!(TDL[mode]&&TDL[mode]().v<.1)){TD.jobT=0;job();return;}}}
  if(mode==='model')return;
  /* waiting for her: point after 6 s, ask after 9 s, tap it for her after 20 s */
  if(TD.idle>6){const b=wants();if(!b){point(null);if(TD.idle<20)TD.idle=Math.min(TD.idle,6.01);return;}point(b);if(TD.idle>9&&!TD.ask&&!talking()){TD.ask=1;S(mode==='menu'?'pick':mode==='fly'&&F.phase==='pick'?'pickfly':'tap');}
    if(mode!=='menu'&&TD.idle>20){TD.press++;const q=TD.press;b.click();point(null);TD.press=q;TD.idle=11;TD.ask=1;}}}
let lt=performance.now();setInterval(()=>{const n=performance.now(),dt=Math.min(.5,(n-lt)/1000);lt=n;if(!window.__tdHold)tick(dt*(window.__warp||1));},100);window.tdTick=tick;window.tdWants=wants;window.tdJob=job;
/* flying: one tap on an aircraft and off it goes */
document.querySelectorAll('#pAC button').forEach(b=>b.addEventListener('click',()=>{if(!TD.on||F.phase!=='pick')return;F.dest='norwood';audioInit();S('go');startFlight();F.auto=true;}));
/* a second tap from the same excited hand must not land on whatever the new scene puts there */
addEventListener('click',e=>{if(TD.on&&e.isTrusted&&mode!=='menu'&&TD.t<.7&&!(e.target.closest&&e.target.closest(SAFE))){e.stopImmediatePropagation();e.preventDefault();}},true);
document.body.classList.toggle('tod',TD.on);document.body.classList.toggle('tdm',mode==='menu');cards();label();
})();
