/* =====================================================================
   Grown-up's secret games door.
   On the main menu, press and HOLD the "Travel Boston" title for 3 seconds.
   A panel opens with every hidden game, so a grown-up can jump straight in
   without driving the train to Mansfield or riding the subway to Haymarket.
   Only games that exist in this version are listed.
   ===================================================================== */
(function(){
  const LIST=[
    ['💃','Dance Class: ballet',  'dcEnter',()=>{DCI.next='ballet';setMode('dance');}],
    ['🎸','Dance Class: rock',    'dcEnter',()=>{DCI.next='rock';setMode('dance');}],
    ['⚽','Soccer at Gillette',   'scEnter',()=>setMode('soccer')],
    ['🧗','Climbing gym',         'clEnter',()=>setMode('climb')],
    ['⚾','Play baseball',        'pbEnter',()=>setMode('playball')],
    ['🦖','Museum of Science',    'muEnter',()=>setMode('museum')],
    ['🐠','Aquarium',             'aqEnter',()=>setMode('aquarium')],
    ['🛝','Norwood playground & diner','nwoEnter',()=>setMode('norwood')],
    ['🎬','Movie theatre',        'mvEnter',()=>setMode('movie')],
    ['🦒','Franklin Park Zoo',    'zoEnter',()=>setMode('zoo')],
    ['🦉','Blue Hills & Trailside','bhEnter',()=>setMode('bluehills')],
    ['🦆','Duck boat tour','dkEnter',()=>setMode('duckboat')],
    ['⛅','Weather station','lpOpen',()=>lpOpen('weather')],
    ['🛒','Grocery store','lpOpen',()=>lpOpen('grocery')],
    ['🚒','Fire station','lpOpen',()=>lpOpen('fire')],
    ['🚓','Police station','lpOpen',()=>lpOpen('police')],
    ['📚','The library','lpOpen',()=>lpOpen('library')],
    ['🩺','Doctor and dentist','lpOpen',()=>lpOpen('doctor')],
    ['🐄','Drumlin Farm','dfEnter',()=>setMode('drumlin')],
    ['🚲','Strider bike on the Esplanade','stEnter',()=>setMode('strider')],
    ['🍁','Maple the talking engine','mpEnter',()=>setMode('maple')],
    ['🧱','Brick train through the mountains','bkEnter',()=>setMode('brick')],
    ['🐞','Report a bug','bugOpen',()=>bugOpen()],
    ['✉️','Post office','lpOpen',()=>lpOpen('post')],
    ['🏗️','Construction site','lpOpen',()=>lpOpen('build')],
    ['🎻','Symphony Hall music','lpOpen',()=>lpOpen('music')],
    ['🦆','Duckling Crossing','arOpen',()=>arOpen('ducks')],
    ['🥐','North End Maze','arOpen',()=>arOpen('maze')],
    ['📦','Container Stacker','arOpen',()=>arOpen('stack')],
    ['📰','Paper Route','arOpen',()=>arOpen('paper')],
    ['🐿️','Acorn Time','arOpen',()=>arOpen('chip')],
    ['🐦','Seagull Flap','arOpen',()=>arOpen('gull')],
    ['🎰','Train Pinball','arOpen',()=>arOpen('pin')],
    ['🌙','Moon Lander','arOpen',()=>arOpen('lander')],
    ['🐍','Train Snake','arOpen',()=>arOpen('snake')],
    ['⛴️','Harbor ferry to the islands','fyEnter',()=>setMode('ferry')],
    ['🛸','Space Patrol','spiOpen',()=>spiOpen()],
    ['🏁','Boston Grand Prix','krEnter',()=>setMode('kart')],
    ['🚋','Trolley Zoom','trOpen',()=>trOpen()],
    ['🔍','X-ray I Spy (security)','xsOpen',()=>xsOpen()],
    ['🏔️','Flight to Denver',    'dvEnter',()=>setMode('denver')],
    ['🩰','The Nutcracker',       'nutEnter',()=>setMode('theatre')],
    ['🤘','Rock concert',         'rkEnter',()=>setMode('concert')],
    ['🏟️','Baseball at Fenway',   'bbEnter',()=>setMode('ballgame')],
    ['🚀','Spaceport',            'spEnter',()=>setMode('spaceport')]
  ];
  const css=document.createElement('style');
  css.textContent='#secp{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:#0d1b44cc;padding:12px}'+
    '#secp.hide{display:none}#secp .in{background:#fff;color:#1b2550;border-radius:22px;padding:14px 16px 16px;max-width:560px;width:100%;max-height:100%;overflow-y:auto;box-shadow:0 10px 40px #0008}'+
    '#secp h2{margin:0 0 4px;font-size:22px}#secp p{margin:0 0 10px;font-size:13px;color:#56608a}'+
    '#secp .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}'+
    '#secp .g button{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:14px;background:#eef1ff;font-size:16px;font-weight:700;text-align:left;min-height:54px}'+
    '#secp .g button i{font-style:normal;font-size:26px}#secp .x{float:right;background:#eef1ff;border-radius:50%;width:40px;height:40px;font-size:20px}'+
    '#menu h1{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}#menu h1.hold{transition:transform 3s linear;transform:scale(1.06)}';
  document.head.appendChild(css);
  const p=document.createElement('div');p.id='secp';p.className='hide';
  p.innerHTML='<div class="in"><button class="x" aria-label="Close">✕</button><h2>🔑 Secret games</h2><p>For grown-ups. Each one is also hidden somewhere in the game for your child to find.</p><div class="g"></div></div>';
  document.body.appendChild(p);
  const g=p.querySelector('.g');
  function fill(){g.innerHTML='';LIST.forEach(it=>{if(typeof window[it[2]]!=='function')return;const b=document.createElement('button');b.innerHTML='<i>'+it[0]+'</i>'+it[1];
    b.onclick=()=>{try{audioInit();}catch(e){}p.classList.add('hide');if(typeof mode!=='undefined'&&mode!=='menu')setMode('menu');it[3]();};g.appendChild(b);});}
  function open(){fill();p.classList.remove('hide');try{snd.chime();}catch(e){}}
  p.querySelector('.x').onclick=()=>p.classList.add('hide');
  p.addEventListener('click',e=>{if(e.target===p)p.classList.add('hide');});
  const h=document.querySelector('#menu h1');if(!h)return;
  let tm=0,t0=0;
  function down(e){if(e.cancelable&&e.type==='touchstart')e.preventDefault();clearTimeout(tm);t0=performance.now();h.classList.add('hold');tm=setTimeout(()=>{t0=0;h.classList.remove('hold');open();},3000);}
  /* a busy phone can run the timer late: holding 3 s and letting go also opens it */
  function up(){clearTimeout(tm);h.classList.remove('hold');if(t0&&performance.now()-t0>=3000)open();t0=0;}
  h.addEventListener('touchstart',down,{passive:false});h.addEventListener('mousedown',down);
  ['touchend','touchcancel','mouseup','mouseleave'].forEach(ev=>h.addEventListener(ev,up));
  h.addEventListener('contextmenu',e=>e.preventDefault());
  window.secOpen=open;
})();
