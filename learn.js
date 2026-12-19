'use strict';
/* =====================================================================
   learn.js : a different lesson every time the app is opened.
   Subjects rotate on each launch: letters, counting, adding, 3D shapes,
   science, patterns. While a game is being played a quick question pops
   up now and then: a spoken prompt and three big picture answers.
   The game pauses while a question is on screen.
   ===================================================================== */
const LSUB=[
  {id:'read',e:'🔤',n:'Letters'},{id:'count',e:'🔢',n:'Counting'},{id:'math',e:'➕',n:'Adding'},
  {id:'shape',e:'🧊',n:'3D shapes'},{id:'sci',e:'🔬',n:'Science'},{id:'pat',e:'🧩',n:'Patterns'},
  {id:'mix',e:'🌈',n:'A bit of everything'},{id:'off',e:'🚫',n:'No questions'}];
const QZ={sub:0,open:false,t:0,next:22,cur:null,wrong:0,last:'',n:0,hid:0};
const lr=n=>Math.random()*n|0,lpick=a=>a[lr(a.length)],lshuf=a=>{for(let i=a.length-1;i>0;i--){const j=lr(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;};
/* build a question from the right answer plus wrong ones; answers are shuffled */
function lq(q,sayQ,right,wrongs,yes,show){const o=lshuf([right,...wrongs.slice(0,2)]);return {q,say:sayQ,opts:o,ans:o.indexOf(right),yes,show:show||''};}
const LTHINGS=['🚆','🚗','✈️','⛵','🚌','🚒','🚁','⭐','🍎','🐟'],LNAMES={'🚆':'trains','🚗':'cars','✈️':'planes','⛵':'boats','🚌':'buses','🚒':'fire trucks','🚁':'helicopters','⭐':'stars','🍎':'apples','🐟':'fish'};
const LWORDS=[['A','🍎','apple'],['B','🚌','bus'],['C','🚗','car'],['D','🐶','dog'],['F','🐟','fish'],['H','🏠','house'],['M','🌙','moon'],['P','✈️','plane'],['S','⭐','star'],['T','🚆','train'],['B','⛵','boat'],['R','🚀','rocket'],['K','🔑','key'],['L','🦁','lion']];
const LNUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
/* shaded 3D shapes drawn as small pictures */
function shapeSVG(k,c){c=c||'#2d7fe0';const d='#00000033',l='#ffffff55',s='<svg viewBox="0 0 64 64" width="52" height="52">';
  if(k==='cube')return s+'<polygon points="10,22 32,12 54,22 32,32" fill="'+c+'"/><polygon points="10,22 32,32 32,56 10,46" fill="'+c+'"/><polygon points="32,32 54,22 54,46 32,56" fill="'+c+'"/><polygon points="10,22 32,12 54,22 32,32" fill="'+l+'"/><polygon points="32,32 54,22 54,46 32,56" fill="'+d+'"/></svg>';
  if(k==='sphere')return s+'<defs><radialGradient id="g'+c.slice(1)+'" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".35" stop-color="'+c+'"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs><circle cx="32" cy="32" r="24" fill="'+c+'"/><circle cx="32" cy="32" r="24" fill="url(#g'+c.slice(1)+')"/></svg>';
  if(k==='cone')return s+'<ellipse cx="32" cy="50" rx="22" ry="7" fill="'+c+'"/><polygon points="32,6 10,50 54,50" fill="'+c+'"/><polygon points="32,6 32,57 54,50" fill="'+d+'"/><ellipse cx="32" cy="50" rx="22" ry="7" fill="'+d+'"/></svg>';
  if(k==='cyl')return s+'<rect x="12" y="16" width="40" height="34" fill="'+c+'"/><ellipse cx="32" cy="50" rx="20" ry="7" fill="'+c+'"/><rect x="34" y="16" width="18" height="34" fill="'+d+'"/><ellipse cx="32" cy="16" rx="20" ry="7" fill="'+c+'"/><ellipse cx="32" cy="16" rx="20" ry="7" fill="'+l+'"/></svg>';
  return s+'<polygon points="32,8 8,50 40,58" fill="'+c+'"/><polygon points="32,8 40,58 58,44" fill="'+c+'"/><polygon points="32,8 40,58 58,44" fill="'+d+'"/></svg>';}
const LSH=[['cube','cube','🧊','A block is a cube. It has flat sides.'],['sphere','sphere','⚽','A ball is a sphere. It is round all over.'],['cone','cone','🍦','An ice cream cone is a cone. It has a point.'],['cyl','cylinder','🥫','A can is a cylinder. It is round and tall.'],['pyr','pyramid','⛺','A pyramid has a point on top and triangle sides.']],LCOL=['#2d7fe0','#d9362b','#35b45a','#f08a1c','#8a4fc7'];
const LSCI=[
  ['Which one floats on water?','⛵',['🪨','🔑'],'Yes! A boat floats. A rock sinks.'],['Which one is hot?','☀️',['🧊','⛄'],'Yes! The sun is hot.'],['Which one is cold?','🧊',['🔥','☀️'],'Yes! Ice is cold.'],
  ['What do plants need to grow?','💧',['🧦','🔑'],'Yes! Plants need water and sunshine.'],['Which one is alive?','🐶',['🪨','🚗'],'Yes! A dog is alive. It eats and grows.'],['Which one can fly?','✈️',['🚗','🚆'],'Yes! A plane flies in the sky.'],
  ['What falls from clouds?','🌧️',['🍎','⭐'],'Yes! Rain falls from clouds.'],['When do we see the moon?','🌙',['☀️','🌈'],'Yes! We see the moon at night.'],['Which one melts in the sun?','🍦',['🪨','🔑'],'Yes! Ice cream melts when it is warm.'],
  ['Which one is heavy?','🐘',['🪶','🎈'],'Yes! An elephant is very heavy.'],['What does a magnet pull?','🔑',['🍎','🧦'],'Yes! A magnet pulls metal, like a key.'],['Which one rolls?','⚽',['🧊','📦'],'Yes! A ball rolls because it is round.'],
  ['What makes a train go on the track?','🛤️',['🌊','☁️'],'Yes! Trains ride on rails.'],['Which one lives in water?','🐟',['🐶','🐦'],'Yes! Fish live in water.'],['What do we see after rain and sun?','🌈',['🌙','⭐'],'Yes! A rainbow.']];
/* seasons (asked as part of Science and "A bit of everything"): question, right answer, wrong answers, praise, picture */
const LSEAS=[
  ['Which season has snow?','❄️',['☀️','🌷'],'Yes! Winter has snow. Brr!'],['When do the leaves fall down?','🍂',['❄️','🌷'],'Yes! In the fall, the leaves fall down.'],
  ['What do we wear in winter?','🧥',['👙','🩳'],'Yes! A warm coat in winter.','❄️'],['What do we wear when it is hot?','👙',['🧥','🧣'],'Yes! A swimsuit when it is hot.','☀️'],
  ['Which season is hot?','☀️',['❄️','🍂'],'Yes! Summer is hot and sunny.'],['When do the flowers grow?','🌷',['❄️','🍂'],'Yes! Flowers grow in the spring.'],
  ['What can we make with snow?','⛄',['🍦','🌻'],'Yes! A snowman!'],['Which one do we see in the fall?','🎃',['⛄','🌷'],'Yes! Pumpkins in the fall.'],
  ['What do we wear on our hands in the snow?','🧤',['🕶️','👙'],'Yes! Warm mittens.','❄️'],
  ['What comes after winter?','🌷',['🍂','☀️'],'Yes! After winter comes spring.','❄️ ➡️ <b>?</b>'],['What comes after spring?','☀️',['❄️','🍂'],'Yes! After spring comes summer.','🌷 ➡️ <b>?</b>'],
  ['What comes after summer?','🍂',['🌷','❄️'],'Yes! After summer comes fall.','☀️ ➡️ <b>?</b>'],['What comes after fall?','❄️',['☀️','🌷'],'Yes! After fall comes winter.','🍂 ➡️ <b>?</b>']];
/* "what season is it?" matches the season the game is showing */
const LSNOW={q:'Look outside. What season is it?',e:{spring:'🌷',summer:'☀️',fall:'🍂',winter:'❄️'},yes:{spring:'Yes! It is spring.',summer:'Yes! It is summer.',fall:'Yes! It is fall.',winter:'Yes! It is winter.'}};
const LGEN={
  count(){const n=1+lr(6),e=lpick(LTHINGS),w=lshuf([1,2,3,4,5,6].filter(x=>x!==n));return lq('How many?','How many '+LNAMES[e]+'? Count them.',''+n,[''+w[0],''+w[1]],'Yes! '+LNUM[n]+'.',e.repeat(n));},
  math(){const t=lr(3);if(t===0){const a=1+lr(3),b=1+lr(2),e=lpick(LTHINGS),s=a+b,w=lshuf([1,2,3,4,5,6].filter(x=>x!==s));return lq(a+' and '+b+' more','We have '+LNUM[a]+'. '+LNUM[b]+' more '+(b===1?'comes':'come')+'. How many now?',''+s,[''+w[0],''+w[1]],'Yes! '+LNUM[a]+' and '+LNUM[b]+' make '+LNUM[s]+'.',e.repeat(a)+' <b>+</b> '+e.repeat(b));}
    if(t===1){const e=lpick(LTHINGS),a=1+lr(2),b=a+2+lr(2);return lq('Which has MORE?','Which side has more?',e.repeat(b),[e.repeat(a)],'Yes! '+LNUM[b]+' is more than '+LNUM[a]+'.');}
    const n=1+lr(5),w=lshuf([1,2,3,4,5,6,7].filter(x=>x!==n+1));return lq('What comes after '+n+'?','What number comes after '+LNUM[n]+'?',''+(n+1),[''+w[0],''+w[1]],'Yes! '+LNUM[n+1]+' comes after '+LNUM[n]+'.');},
  read(){const t=lr(3),x=lpick(LWORDS),ot=lshuf(LWORDS.filter(y=>y[0]!==x[0])),ol=lshuf([...new Set(LWORDS.map(y=>y[0]))].filter(c=>c!==x[0]));
    if(t===0)return lq('Find the letter '+x[0],'Find the letter '+x[0]+'.',x[0],[ol[0],ol[1]],'Yes! That is '+x[0]+'. '+x[0]+' is for '+x[2]+'.');
    if(t===1)return lq(x[0]+' is for...',x[0]+' is for... which one?',x[1],[ot[0][1],ot[1][1]],'Yes! '+x[0]+' is for '+x[2]+'.','<b class="bigl">'+x[0]+'</b>');
    return lq('What letter does it start with?',x[2]+'. What letter does '+x[2]+' start with?',x[0],[ol[0],ol[1]],'Yes! '+x[2]+' starts with '+x[0]+'.',x[1]);},
  shape(){const t=lr(3),x=lpick(LSH),ot=lshuf(LSH.filter(y=>y!==x&&!((x[0]==='pyr'&&y[0]==='cone')||(x[0]==='cone'&&y[0]==='pyr')))),c=lshuf(LCOL.slice());
    if(t===0)return lq('Find the '+x[1],'Find the '+x[1]+'.',shapeSVG(x[0],c[0]),[shapeSVG(ot[0][0],c[1]),shapeSVG(ot[1][0],c[2])],'Yes! '+x[3]);
    if(t===1)return lq('Which shape is it like?','Look at this. Which shape is it like?',shapeSVG(x[0],c[0]),[shapeSVG(ot[0][0],c[1]),shapeSVG(ot[1][0],c[2])],'Yes! '+x[3],x[2]);
    return lq('Which shape can roll?','Which shape can roll?',shapeSVG('sphere',c[0]),[shapeSVG('cube',c[1]),shapeSVG('pyr',c[2])],'Yes! A sphere rolls. It is round all over.');},
  sci(){if(lr(5)<2)return LGEN.seas();const x=lpick(LSCI);return lq(x[0],x[0],x[1],x[2],x[3]);},
  seas(){if(typeof snSeason==='function'&&/^(train|fly|acela|steam|tunnel)$/.test(mode)&&lr(4)===0){const s=snSeason(),w=lshuf(['spring','summer','fall','winter'].filter(x=>x!==s));return lq(LSNOW.q,LSNOW.q,LSNOW.e[s],[LSNOW.e[w[0]],LSNOW.e[w[1]]],LSNOW.yes[s]);}
    const x=lpick(LSEAS);return lq(x[0],x[0],x[1],x[2],x[3],x[4]);},
  pat(){const p=lshuf(['🔴','🔵','🟡','🟢','🚆','🚗','⭐']),a=p[0],b=p[1],t=lr(2);return t?lq('What comes next?','Look at the pattern. What comes next?',a,[b,p[2]],'Yes! The pattern goes on.',a+b+a+b+'<b>?</b>'):lq('What comes next?','Look at the pattern. What comes next?',b,[a,p[2]],'Yes! The pattern goes on.',a+a+b+a+a+'<b>?</b>');}};
function lNext(){let id=LSUB[QZ.sub].id;if(id==='mix')id=lpick(['read','count','math','shape','sci','pat','seas']);let q,k=0;do{q=LGEN[id]();}while(q.q+q.say===QZ.last&&++k<6);QZ.last=q.q+q.say;return q;}
function lShowSub(){const s=LSUB[QZ.sub],b=$('lset');if(b)b.innerHTML='📚 '+s.e+'<span class="l"> '+s.n+'</span>';}
function lSetSub(i,save){QZ.sub=(i+LSUB.length)%LSUB.length;if(save)try{localStorage.setItem('tb_lesson',QZ.sub);}catch(e){}lShowSub();}
function lCanAsk(){if(mode==='menu'||LSUB[QZ.sub].id==='off')return false;if(typeof SBK!=='undefined'&&SBK.busy)return false;if(typeof TM!=='undefined'&&TM.done)return false;
  if(mode==='tunnel'&&(TU.phase==='intro'||TU.need||TU.xray||TU.done))return false;if(mode==='acela'&&(AC_.done||AC_.dwell>0))return false;if(mode==='steam'&&(OT.done||OT.dwell>0))return false;if(mode==='norwood'||mode==='theatre'||mode==='concert'||mode==='ballgame'||mode==='playball'||mode==='dance'||mode==='soccer'||mode==='climb'||mode==='museum'||mode==='aquarium'||mode==='movie'||mode==='zoo'||mode==='bluehills'||mode==='denver'||mode==='kart'||mode==='ferry'||mode==='duckboat'||mode==='drumlin'||mode==='strider'||mode==='brick'||mode==='maple')return false;if(mode==='subway'&&(SB.phase!=='run'||SB.done||SB.dwell>0))return false;
  if(mode==='model')return false;if(mode==='spaceport'&&!(typeof SP!=='undefined'&&(SP.phase==='orbit'||SP.phase==='cruise'||SP.phase==='cruiseHome')))return false;if(mode==='fly'&&((typeof F!=='undefined'&&(F.done||F.landed))||!$('pick').classList.contains('hide')))return false;return true;}
function lAsk(){const q=QZ.cur=lNext();QZ.open=true;window.__quizOpen=true;QZ.wrong=0;QZ.t=0;const el=$('quiz');
  el.innerHTML='<div class="qq">'+LSUB[QZ.sub===6?6:QZ.sub].e+' '+q.q+'</div>'+(q.show?'<div class="qs">'+q.show+'</div>':'')+'<div class="qa">'+q.opts.map((o,i)=>'<button data-i="'+i+'">'+o+'</button>').join('')+'</div>';
  el.classList.remove('hide');say(q.say);try{snd.chime();}catch(e){}}
/* the word a right answer can be said back as (a key of SAYB in core.js), or '' */
const LSBE={'🚆':'train','🚗':'car','✈️':'plane','⛵':'boat','🚌':'bus','⭐':'star','🍎':'apple','🐟':'fish','🐶':'dog','🏠':'house','🌙':'moon','🚀':'rocket','🔑':'key','🦁':'lion',
  '☀️':'sun','🧊':'ice','💧':'water','🌧️':'rain','⚽':'ball','🌈':'rainbow','🐘':'elephant','❄️':'snow','🧥':'coat','🌷':'flower','⛄':'snowman','🎃':'pumpkin','🔴':'red','🔵':'blue','🟡':'yellow','🟢':'green'};
function lSbKey(q){if(typeof SAYB==='undefined')return '';const r=String(q.opts[q.ans]);let k='';
  if(/^\d+$/.test(r))k=LNUM[+r]||'';
  else if(/^[A-Z]$/.test(r)){const m=/is for (\w+)\.$/.exec(q.yes)||/^Yes! (\w+) starts with/.exec(q.yes);k=m?m[1]:'';}
  else if(r.indexOf('<svg')===0){const m=/\b(cube|sphere|cone|cylinder|pyramid)\b/.exec(q.yes);k=m?m[1]:'';}
  else k=LSBE[r]||'';
  return SAYB[k]?k:'';}
function lClose(){QZ.open=false;window.__quizOpen=false;$('quiz').classList.add('hide');QZ.next=40+lr(20);QZ.t=0;}
$('quiz').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!QZ.open||QZ.lock)return;const q=QZ.cur,i=+b.dataset.i;
  if(i===q.ans){QZ.lock=true;b.classList.add('ok');say(q.yes);try{snd.ding();addStar(1);}catch(x){}QZ.n++;
    /* every other right answer: invite the child to say the word out loud (sayBack in core.js waits for the praise to finish) */
    const k=typeof sayBack==='function'?lSbKey(q):'',t0=Date.now(),shut=()=>setTimeout(()=>{QZ.lock=false;lClose();},Math.max(0,2600-(Date.now()-t0)));
    if(k&&SBK.on&&!muted&&QZ.n%2===1&&k!==QZ.sbLast){QZ.sbLast=k;sayBack(k,{keepPause:true}).then(shut,shut);}else shut();}
  else{b.classList.add('no');QZ.wrong++;say(QZ.wrong>1?'Look for the one that is glowing.':'Not that one. Try again!');if(QZ.wrong>1){const r=$('quiz').querySelector('button[data-i="'+q.ans+'"]');if(r)r.classList.add('hint');}setTimeout(()=>b.classList.remove('no'),500);}});
setInterval(()=>{if(document.hidden)return;if(QZ.open&&!QZ.lock&&(mode==='menu'||(typeof TM!=='undefined'&&TM.done))){lClose();return;}if(QZ.open){QZ.t+=.5;if(QZ.t>45&&!QZ.lock)lClose();return;}if(!lCanAsk()){return;}QZ.t+=.5*(window.__quizWarp||1);if(QZ.t>=QZ.next)lAsk();},500);
/* a new subject each time the app is opened (or after it has been away for half an hour) */
(function(){let i=-1,keep=-1;try{const v=localStorage.getItem('tb_lesson'),r=localStorage.getItem('tb_lrot');if(v!==null&&+v>=6)keep=+v;if(r!==null)i=+r;else if(v!==null&&+v<6)i=+v;}catch(e){}i=(i+1)%6;try{localStorage.setItem('tb_lrot',i);}catch(e){}
  /* "A bit of everything" and "No questions" are a grown-up's choice, so they stay until changed */
  if(keep>=6)lSetSub(keep,false);else lSetSub(i,true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)QZ.hid=Date.now();else if(QZ.hid&&Date.now()-QZ.hid>18e5&&QZ.sub<6){lSetSub((QZ.sub+1)%6,true);}});
  const b=$('lset');if(b)b.onclick=()=>{lSetSub(QZ.sub+1,true);const s=LSUB[QZ.sub];say(s.id==='off'?'No questions.':'Today we learn '+s.n+'.');};})();

/* ---------- voice picker: the recorded voice (default) or one of the device's English voices, best first ---------- */
const RVSAMP=['All aboard! The train to Boston is ready to go.','Hello! I am your teacher. Let us learn together.'];
(function(){const P=$('vpanel'),O=$('vopts');if(!P)return;
  const draw=()=>{voxLoad();const L=window.speechSynthesis?VOX.list.slice(0,14):[],cur=VOX.pick&&VOX.pick.voiceURI,rec=rvHave(),ph=RV.phone&&!!window.speechSynthesis;
    P.classList.toggle('empty',!L.length);if(!L.length&&!rec){O.innerHTML='';if(window.speechSynthesis)$('vnote').textContent='This device did not list any voices yet. Close this, wait a moment and try again.';else $('vnote').innerHTML='The voice cannot talk inside this app window. Open the game in Chrome to hear it.<br><a class="vopen" href="https://bclumber.github.io/travelboston/" target="_blank" rel="noopener">Open in Chrome</a>';return;}
    $('vnote').textContent=!L.length?'The recorded voice works everywhere. This window has no phone voices to pick from.':'The recorded voice works everywhere. Or tap one of the phone\'s own voices. The one you tap last is saved.';
    O.innerHTML=(rec?'<button data-r="rec"'+(ph?'':' class="on"')+'>🎙️ Recorded voice: Conductor and Teacher<small>Natural voices made for this game</small></button>':'')+
      (L.length?'<button data-u=""'+(ph&&!VOX.saved||!rec&&!VOX.saved?' class="on"':'')+'>⭐ '+(rec?'Phone voice: best one':'Best one (automatic)')+'<small>'+L[0].v.name+'</small></button>'+L.map((q,i)=>'<button data-u="'+q.v.voiceURI.replace(/"/g,'&quot;')+'"'+((ph||!rec)&&VOX.saved&&q.v.voiceURI===cur?' class="on"':'')+'>'+q.v.name+'<small>'+q.v.lang+(/premium|enhanced|natural|neural|siri/i.test(q.v.name)?' · higher quality':'')+'</small></button>').join(''):'');};
  /* say-it-back on/off (talk-back pauses in lessons and rides; see sayBack in core.js) */
  const sbb=document.createElement('button');sbb.id='sbtog';sbb.style.cssText='flex:none;margin-top:8px;min-height:46px;border-radius:14px;border:3px solid #1d2440;font:inherit;font-weight:800;font-size:16px;text-align:left;padding:4px 12px;touch-action:manipulation';
  const sbDraw=()=>{const on=typeof SBK!=='undefined'&&SBK.on;sbb.innerHTML='🗣️ Say it back: '+(on?'ON':'OFF')+'<small style="display:block;font-weight:600;font-size:12px">Asks your child to say a word, then waits for them to try</small>';
    sbb.style.background=on?'#35c46a':'#fff';sbb.style.color=on?'#fff':'#1d2440';sbb.style.borderColor=on?'#1f8f49':'#1d2440';};
  sbb.onclick=()=>{if(typeof sbSet==='function')sbSet(!SBK.on);sbDraw();};if($('vclose'))$('vclose').before(sbb);
  $('vset').onclick=()=>{audioInit();draw();sbDraw();P.classList.remove('hide');};$('vclose').onclick=()=>{P.classList.add('hide');clearTimeout(RV.st);};
  O.onclick=e=>{const b=e.target.closest('button');if(!b)return;clearTimeout(RV.st);
    if(b.dataset.r==='rec'){rvSet(false);draw();say(RVSAMP[0],true);const c=window.RVOX&&RVOX[rvKey(RVSAMP[0])];
      /* then let the Teacher say hello too */
      RV.st=setTimeout(()=>{if(!P.classList.contains('hide')&&!RV.phone)say(RVSAMP[1],true);},((c&&c.d)||3)*1000+400);}
    else{rvSet(true);voxSet(b.dataset.u);draw();say(RVSAMP[0],true);}};})();
