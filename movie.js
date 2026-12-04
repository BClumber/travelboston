'use strict';
/* =====================================================================
   THE MOVIE THEATRE (mode 'movie'): a hidden outing at Gillette Stadium.
   On the walk from FOXBORO station a lit-up cinema sparkles; tapping it gives a golden movie ticket.
   The point of it: learn how to be at a movie theatre, step by step, with taps and never a fail:
   the lobby (posters, waiting in line, tickets, a snack with please and thank you, the usher),
   finding row 3 seat 5, the lights going down, the rules, whispering and sitting still,
   the movie itself, and the end (credits, lights up, clapping, trash in the bin, walking out).
   The film on the big screen, "The Snow Castle", is our own invented story, drawn live into a
   render target: Lina (bright red scarf), her little brother Pip, Bramble (a fluffy cream snow-elk)
   and Pebble (a round two-ball snow friend with a knitted blue hat, a pinecone nose and red mittens).
   Music is our own, synthesized. People and building blocks come from theatre.js (nut* helpers).
   ===================================================================== */
const MV={on:false,built:false,id:0,t:0,pi:-1,steps:null,si:0,su:0,fin:false,btnK:'?',capT:0,snap:true,shot:'',cut:false,sec:-1,
  house:1,houseT:1,ft:-1,film:false,scr:'welcome',slide:-1,spill:0,kidL:0,kidLT:0,beam:0,statue:false,snack:'pop',bus:null,trk:[{},{}],
  marker:'',mk:0,tkOn:false,ct:0,cin:null,far0:14000,camb:false,compiled:false,cred:-1,giggleT:-9,clapT:-9,lastSp:'',spX:-1,spY:-1};
const MVLX=-60;                                   /* the lobby set lives off to the side of the auditorium */
const MVFILM=80;                                  /* the film is 80 seconds long */
const MVR=r=>6.5+(r-1)*1.1,MVH=r=>.42*r,MVSX=n=>4.75-(n-1)*.7;   /* row centre z, row floor height, seat x (seat 1 by the aisle) */
const MVKR=3,MVKS=5,MVWZ=8.22;                    /* the girl's row and seat; the walkway along row 3 */
const mvV=new V3(),mvV2=new V3(),mvV3=new V3(),mvFP=new V3(),mvFL=new V3();
const mvL=(a,b,k)=>a+(b-a)*k;
function mvRng(s){return()=>{s=(s*16807)%2147483647;return s/2147483647;};}
function mvStepY(zz,d,h,n){const f=zz/d,k=Math.floor(f);return h*clamp(k+ss(.8,1,f-k),0,n);}
/* the floor under a walker: the lobby is flat; in the auditorium the aisle has half steps and the rows are platforms */
function mvFloorY(x,z){if(MV.sec===0)return 0;const ai=mvStepY(z-5.4,.55,.21,16),rw=z<5.95?0:.42*clamp(Math.floor((z-5.95)/1.1)+1,0,8);
  if(x>=5.3)return ai;if(x<=5.1)return rw;return mvL(rw,ai,ss(5.1,5.3,x));}

/* every spoken line, word for word: [picture, caption, spoken] (the voice builder reads this table) */
const MVN=n=>'<i class="num">'+n+'</i>';
const MVSAY={
  tk:['🎬','A movie ticket!','Look! A golden movie ticket! Tap it to go to the movie theatre and see a snowy movie.'],
  hi:['🎬','The movie theatre!','Here we are at the movie theatre, with Mom and Dad. Today we will watch a snowy movie.'],
  post:['🖼️','Look at the posters','Look at the posters. Each poster shows a different movie. Can you find the snowy one? Tap the snowflake.'],
  post2:['❄️','The Snow Castle!','Yes! That is our movie. The Snow Castle.'],
  line:['🚶','We wait in line','Lots of people want tickets, so we wait in line. We take turns. Wait, wait, wait.'],
  turn:['😊','Our turn!','Now it is our turn!'],
  buy:['🎟️','Dad buys the tickets','Dad buys the tickets. Three tickets for the Snow Castle, please.'],
  buy2:['💛','Here are your tickets','Thank you! Here are your tickets.'],
  hold:['🎫','Your own ticket','Dad gives you your very own ticket. Hold it carefully.'],
  snack:['🍿','Choose a snack','Mom helps us choose a snack. Popcorn, a drink, or a little treat?'],
  pop:['🍿','Popcorn!','Popcorn! Crunchy and yummy.'],
  drink:['🥤','A drink!','A cold drink, with a straw.'],
  treat:['🍬','A little treat!','A little treat. Just a small one.'],
  please:['🙏','Say please','What do we say when we ask for something? Tap please.'],
  please2:['🙏','Please!','Please!'],
  here:['😊','Here you go!','Here you go! Enjoy.'],
  thank:['💛','Say thank you','And what do we say now? Tap thank you.'],
  thank2:['💛','Thank you!','Thank you! What good manners.'],
  usher:['🎫','Give your ticket to the usher','This is the usher. Give your ticket to the usher. Tap the ticket.'],
  usher2:['😊','Theatre 3. Enjoy!','Thank you! You are in theatre three. Enjoy the movie!'],
  walk:['🤝','Walking feet','We use walking feet, and hold hands with Mom and Dad.'],
  big:['🎞️','A giant screen!','Wow! Look at the giant screen. This is where the movie will play.'],
  tix:['🎫','Row 3, seat 5','Our ticket says row three, seat five. Let us find our seats.'],
  steps:['✨','Careful on the steps','The steps have little lights. Walk carefully, one step at a time.'],
  rows:['🔢','Count the rows','Count the rows with me. Tap to count.'],
  r1:[MVN(1),'Row 1','One.'],r2:[MVN(2),'Row 2','Two.'],r3:[MVN(3),'Row 3. Our row!','Three! This is our row.'],
  seats:['🔢','Now count the seats','Now count the seats. Tap to count.'],
  s1:[MVN(1),'Seat 1','One.'],s2:[MVN(2),'Seat 2','Two.'],s3:[MVN(3),'Seat 3','Three.'],s4:[MVN(4),'Seat 4','Four.'],
  s5:[MVN(5),'Seat 5. It matches our ticket!','Five! Seat five. It matches our ticket!'],
  excuse:['🙇','Say excuse me','Some people are already sitting. We walk past carefully and say excuse me. Tap excuse me.'],
  excuse2:['🙇','Excuse me!','Excuse me, please. Thank you.'],
  knees:['😊','They make room','They move their knees to make room for us. That is kind.'],
  fold:['💺','Push the seat down','The seat is folded up. Tap to push it down.'],
  sit:['🪑','Sit on your bottom','Now sit down, on your bottom. Mom is on one side, and Dad is on the other side.'],
  dim:['💡','The lights get dark','Look. The lights get dark, slowly. That is okay. It is a movie. Mom and Dad are right here.'],
  rules:['📋','Movie theatre rules','The big screen shows the movie theatre rules.'],
  ru1:['🤫','Quiet voices','Use a quiet voice. We whisper.'],
  ru2:['📵','Phones away','Phones are off, and put away.'],
  ru3:['👟','Feet off the seats','Feet stay down, off the seats.'],
  ru4:['💺','Stay in your seat','Stay in your seat during the movie.'],
  ru5:['👂','Whisper to Mom or Dad','If you need something, whisper to Mom or Dad.'],
  wh:['🤫','Practise whispering','Let us practise whispering. Tap the shh, and whisper hello, very softly.'],
  wh2:['🤫','hello...','Psst... hello...'],
  wh3:['🌟','Lovely whispering!','Lovely whispering. Nice and quiet.'],
  st:['🗿','Still as a statue','Can you sit still as a statue? Tap the statue, and freeze!'],
  st2:['🗿','Freeze!','Freeze! Still, still, still.'],
  stn:['','','Five. Four. Three. Two. One.'],
  st3:['🌟','Great sitting still!','Great sitting still! Now you are ready for the movie.'],
  start:['🎬','The movie is starting!','Shh. The movie is starting.'],
  m1:['❄️','A snowy story','It is a snowy story, about a girl called Lina and her little brother Pip.'],
  q1:['🧣','Whisper: what colour is her scarf?','Whisper to me. What colour is Lina’s scarf?'],
  q1y:['🔴','Red!','Yes. Red. A bright red scarf.'],
  q1n:['🔴','It is red','Good try. Look again. Her scarf is red.'],
  laugh:['😄','A funny part!','Oops, Pebble slipped on the ice! That is funny. We can laugh, quietly. Tap to giggle.'],
  laugh2:['🤭','Hee hee!',''],
  loud:['🙉','It is a little loud','It is a little loud now. You can cover your ears, or hold Mom’s hand.'],
  ok:['💛','That helps','That helps. The loud part is almost over.'],
  kind:['💛','Sharing is kind','Pip is cold, so Lina shares her scarf with him. That is kind.'],
  end:['🎞️','The end!','The end! The words going up are the credits. They name everyone who made the movie.'],
  up:['💡','The lights come up','The lights come up, slowly.'],
  clap:['👏','Clap if you liked it','Did you like the movie? Clap if you liked it! Tap the hands.'],
  trash:['🗑️','Pick up your trash','Now we pick up our trash. Tap to pick it up.'],
  out:['🚶','Walk out carefully','We walk out carefully, down the steps, holding hands.'],
  bin:['🗑️','Throw it away','Here is the trash can. Tap to throw it away.'],
  bin2:['✨','All tidy!','In it goes! All tidy.'],
  like:['💬','What did you like?','What did you like best in the movie? Tap one.'],
  lk1:['🦌','Bramble!','Bramble! The fluffy friend who pulled the sled.'],
  lk2:['⛄','Pebble!','Pebble! The funny snow friend.'],
  lk3:['🏰','The castle!','The sparkly ice castle!'],
  bye:['🌟','Great movie watching!','You were a wonderful movie watcher. Bye bye, movie theatre!']};

/* ---------- small geometry helpers on top of theatre.js ---------- */
const MVG={};
function mvMats(){if(MVG.lit)return;nutGeo();MVG.lit=NUTG.lit;MVG.glow=NUTG.glow;MVG.house=new THREE.MeshBasicMaterial({vertexColors:true});MVG.flm=new THREE.MeshLambertMaterial({vertexColors:true});
  MVG.fglow=new THREE.MeshBasicMaterial({vertexColors:true,fog:false});}
/* number tags: boxes that show one cell of a 4x4 number atlas on one face (numbers are painted, never decals) */
function mvAtlas(){if(MVG.atl)return MVG.atl;MVG.atl=cvs(512,512,(c)=>{for(let i=0;i<16;i++){const x=(i%4)*128,y=Math.floor(i/4)*128;c.fillStyle='#2a1418';c.fillRect(x,y,128,128);if(i===15)continue;
    c.strokeStyle='#d9b354';c.lineWidth=6;c.strokeRect(x+6,y+6,116,116);c.fillStyle='#ffe08a';c.font='800 84px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(i+1),x+64,y+70);}});return MVG.atl;}
function mvTags(list){const P=[],N=[],U=[],I=[];let o=0;list.forEach(q=>{const g=new THREE.BoxGeometry(q[3],q[4],q[5]),uv=g.attributes.uv;
    for(let f=0;f<6;f++)for(let v=0;v<4;v++){const j=f*4+v,c=f===q[6]?q[7]:15,u0=(c%4)/4,u1=u0+.25,v1=1-Math.floor(c/4)/4,v0=v1-.25,uu=f===q[6]?(v%2?u1:u0):u0+.12,vv=f===q[6]?(v<2?v1:v0):v0+.12;uv.setXY(j,uu,vv);}
    g.translate(q[0],q[1],q[2]);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);U.push(...uv.array);g.index.array.forEach(k=>I.push(k+o));o+=g.attributes.position.count;g.dispose();});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);return G;}

/* ---------- posters (our own invented movies) ---------- */
function mvPoster(k){return cvs(256,384,(c,w,h)=>{const bg={snow:['#0d1a4a','#5b6fc0'],space:['#140c33','#4a2a8a'],dino:['#2f7a3a','#bfe39a'],sea:['#063a5a','#2fb0c8']}[k],g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);c.fillStyle=g;c.fillRect(0,0,w,h);
  const r=mvRng(k.length*7);c.textAlign='center';c.textBaseline='middle';
  if(k==='snow'){c.fillStyle='#fff';for(let i=0;i<60;i++){c.globalAlpha=.4+r()*.6;c.beginPath();c.arc(r()*w,r()*h*.7,1+r()*2.2,0,7);c.fill();}c.globalAlpha=1;
    c.fillStyle='#bfe6ff';[[128,120,34,150],[78,170,22,96],[178,170,22,96]].forEach(q=>{c.fillRect(q[0]-q[2]/2,q[1],q[2],q[3]);c.beginPath();c.moveTo(q[0]-q[2]*.7,q[1]);c.lineTo(q[0],q[1]-q[2]*1.6);c.lineTo(q[0]+q[2]*.7,q[1]);c.fill();});
    c.fillStyle='#f4f8ff';c.beginPath();c.ellipse(w/2,h*.86,w*.7,h*.12,0,Math.PI,0);c.fill();c.fillRect(0,h*.86,w,h*.14);
    c.fillStyle='#2f6fb0';c.beginPath();c.arc(96,262,15,0,7);c.fill();c.fillRect(84,272,24,36);c.fillStyle='#e0322f';c.fillRect(84,272,24,8);c.fillRect(100,276,8,26);
    c.fillStyle='#fff';c.beginPath();c.arc(168,292,18,0,7);c.fill();c.beginPath();c.arc(168,262,12,0,7);c.fill();c.fillStyle='#2f6fb0';c.beginPath();c.arc(168,256,11,Math.PI,0);c.fill();
    c.fillStyle='#fff6d0';c.font='800 30px Georgia,serif';c.fillText('THE SNOW',w/2,34);c.fillText('CASTLE',w/2,68);}
  if(k==='space'){c.fillStyle='#fff';for(let i=0;i<70;i++){c.beginPath();c.arc(r()*w,r()*h,r()*1.6,0,7);c.fill();}c.fillStyle='#ffb84a';c.beginPath();c.arc(190,110,34,0,7);c.fill();
    c.save();c.translate(110,230);c.rotate(-.5);c.fillStyle='#e8ecf2';c.fillRect(-18,-60,36,110);c.fillStyle='#e23d3d';c.beginPath();c.moveTo(-18,-60);c.lineTo(0,-96);c.lineTo(18,-60);c.fill();c.fillStyle='#ffd23f';c.beginPath();c.moveTo(-14,50);c.lineTo(0,90);c.lineTo(14,50);c.fill();c.fillStyle='#7fd4ff';c.beginPath();c.arc(0,-24,12,0,7);c.fill();c.restore();
    c.fillStyle='#ffe08a';c.font='800 34px Arial';c.fillText('SPACE PUPS',w/2,h-36);}
  if(k==='dino'){c.fillStyle='#ffe6a0';c.beginPath();c.arc(200,70,30,0,7);c.fill();c.fillStyle='#4aa05a';c.beginPath();c.ellipse(120,250,70,40,0,0,7);c.fill();c.fillRect(160,170,22,80);c.beginPath();c.arc(176,166,22,0,7);c.fill();c.fillRect(70,270,16,40);c.fillRect(150,270,16,40);
    c.fillStyle='#e23d3d';c.fillRect(30,320,190,30);c.fillStyle='#fff';for(let x=30;x<220;x+=20)c.fillRect(x,320,10,30);c.fillStyle='#1d2440';c.font='800 32px Arial';c.fillText('DINO PICNIC',w/2,36);}
  if(k==='sea'){for(let i=0;i<14;i++){c.fillStyle=['#ffd23f','#ff8a5a','#7fe0ff','#ff6fa5'][i%4];const x=r()*w,y=60+r()*(h-120);c.beginPath();c.ellipse(x,y,14,8,0,0,7);c.fill();c.beginPath();c.moveTo(x-12,y);c.lineTo(x-22,y-8);c.lineTo(x-22,y+8);c.fill();}
    c.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<20;i++){c.beginPath();c.arc(r()*w,r()*h,2+r()*5,0,7);c.fill();}c.fillStyle='#e9fbff';c.font='800 30px Arial';c.fillText('OCEAN LIGHTS',w/2,36);}
  c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12);});}

/* ---------- 1. the lobby ---------- */
function mvBuildLobby(S,W){const G=NUTG,g=new THREE.Group();g.position.x=MVLX;S.add(g);W.lob=g;const L=[],H=[];
  const ct=cvs(256,256,(c,w,h)=>{c.fillStyle='#3a1a4a';c.fillRect(0,0,w,h);const r=mvRng(3);for(let i=0;i<26;i++){const x=r()*w,y=r()*h,s=6+r()*8;c.fillStyle=['#e2b53a','#ff6fa5','#5fc3ff'][i%3];c.beginPath();for(let k=0;k<10;k++){const a=k/10*6.283,rr=k%2?s*.45:s;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}c.fill();}
    c.strokeStyle='rgba(255,255,255,.06)';c.lineWidth=2;for(let x=0;x<w;x+=32){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}});ct.wrapS=ct.wrapT=THREE.RepeatWrapping;ct.repeat.set(5,4);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(20,16),new THREE.MeshStandardMaterial({map:ct,roughness:1}));fl.rotation.x=-Math.PI/2;g.add(fl);
  /* walls, ceiling */
  nutPut(L,G.box,'#5a2a3a',0,2.25,-8.1,20.2,4.5,.2);nutPut(L,G.box,'#5a2a3a',-10.1,2.25,0,.2,4.5,16.2);nutPut(L,G.box,'#5a2a3a',10.1,2.25,3.4,.2,4.5,9.4);nutPut(L,G.box,'#5a2a3a',10.1,2.25,-7.3,.2,4.5,1.6);nutPut(L,G.box,'#5a2a3a',10.1,3.9,-5.3,.2,1.2,2.6);
  nutPut(L,G.box,'#1d1a24',0,4.55,0,20.4,.1,16.4);nutPut(L,G.box,'#2a2030',0,2.25,8.1,20.2,4.5,.2);
  for(let x=-9.4;x<9.5;x+=1.2)nutPut(L,G.box,'#b48a3a',x,1.0,-7.98,.06,2,.04);nutPut(L,G.box,'#b48a3a',0,2.02,-7.98,20,.06,.05);
  /* glass doors at the entrance, glowing daylight */
  [-2.4,-.8,.8,2.4].forEach(x=>{nutPut(H,G.box,'#cfe6ff',x,1.25,7.96,1.4,2.4,.06);nutPut(L,G.box,'#c9c6bf',x-.72,1.25,7.93,.08,2.5,.12);});nutPut(L,G.box,'#c9c6bf',0,2.5,7.93,3.4,.1,.12);
  /* downlights */
  for(let x=-8;x<=8;x+=4)for(let z=-6;z<=6;z+=4)nutPut(H,G.cyl,'#fff2cf',x,4.46,z,.22,.08,.22);
  /* box office on the left wall */
  nutPut(L,G.box,'#6a1d2a',-9.2,.52,1.5,1.6,1.04,4.2);nutPut(L,G.box,'#6a1d2a',-9.2,2.75,1.5,1.6,1.0,4.2);[-.45,3.45].forEach(z=>nutPut(L,G.box,'#6a1d2a',-9.2,1.65,z,1.6,1.25,.3));nutPut(H,G.box,'#ffe6b8',-9.95,1.65,1.5,.06,1.25,3.6);
  nutPut(L,G.box,'#d9b354',-8.32,1.06,1.5,.36,.08,4.0);nutPut(L,G.box,'#1a1418',-8.36,2.18,1.5,.1,.12,4.2);
  /* queue posts and red ropes */
  [-7.4,-5.9,-4.4].forEach(x=>[.55,2.6].forEach(z=>{nutPut(L,G.cyl,'#d9b354',x,.48,z,.035,.96,.035);nutPut(L,G.sph,'#d9b354',x,.98,z,.06,.06,.06);nutPut(L,G.cyl,'#2a2026',x,.02,z,.16,.04,.16);}));
  [.55,2.6].forEach(z=>[-6.65,-5.15].forEach(x=>nutPut(L,G.cyl,'#a51822',x,.86,z,.022,1.5,.022,0,0,Math.PI/2)));
  /* concession stand */
  nutPut(L,G.box,'#2a1d26',-2,.52,-5.6,8,1.04,.8);nutPut(L,G.box,'#d9b354',-2,1.06,-5.6,8.1,.06,.9);nutPut(L,G.box,'#2a1d26',-2,.52,-7.55,8,1.04,.7);nutPut(L,G.box,'#d9b354',-2,1.06,-7.55,8.1,.06,.76);
  /* popcorn machine: red frame, glowing yellow popcorn behind its glass */
  nutPut(L,G.box,'#c8323a',-4.6,1.75,-7.55,1.1,1.3,.68);nutPut(H,G.box,'#ffe27a',-4.6,1.65,-7.2,.86,.9,.05);nutPut(L,G.box,'#c8323a',-4.6,2.48,-7.55,1.16,.16,.72);
  nutPut(L,G.box,'#2f2f38',.6,1.6,-7.55,1.3,1.0,.6);[0,1,2,3].forEach(i=>nutPut(L,G.box,['#e23d3d','#2f8fd8','#ffb02e','#3fbf6a'][i],.15+i*.3,1.7,-7.23,.2,.32,.05));
  /* sweets case in the counter front */
  const sw=cvs(512,64,(c,w,h)=>{c.fillStyle='#1a1418';c.fillRect(0,0,w,h);const r=mvRng(9);for(let i=0;i<60;i++){c.fillStyle=['#ff6fa5','#ffd23f','#7fd4ff','#9cff9a','#ff8a3a'][i%5];c.fillRect(r()*w,10+r()*(h-24),10,8);}c.strokeStyle='#d9b354';c.lineWidth=3;c.strokeRect(2,2,w-4,h-4);});
  {const m=new THREE.Mesh(new THREE.BoxGeometry(6,.5,.06),[M('#1a1418'),M('#1a1418'),M('#1a1418'),M('#1a1418'),new THREE.MeshBasicMaterial({map:sw}),M('#1a1418')]);m.position.set(-2,.55,-5.18);g.add(m);}
  /* menu boards above the stand */
  const mb=cvs(1024,192,(c,w,h)=>{c.fillStyle='#14121c';c.fillRect(0,0,w,h);c.strokeStyle='#e2b53a';c.lineWidth=5;c.strokeRect(4,4,w-8,h-8);c.textAlign='center';c.textBaseline='middle';
    [['🍿','POPCORN'],['🥤','DRINKS'],['🍬','TREATS'],['🌭','SNACKS']].forEach((q,i)=>{const x=(i+.5)*w/4;c.font='70px sans-serif';c.fillText(q[0],x,h*.4);c.fillStyle='#ffe08a';c.font='800 30px Arial';c.fillText(q[1],x,h*.82);});});
  {const m=new THREE.Mesh(new THREE.BoxGeometry(7.6,1.42,.12),[M('#14121c'),M('#14121c'),M('#14121c'),M('#14121c'),new THREE.MeshBasicMaterial({map:mb}),M('#14121c')]);m.position.set(-2,3.0,-7.92);g.add(m);}
  /* posters on the right wall, lit from inside; the snowy one can glow */
  W.post=[];['space','snow','dino','sea'].forEach((k,i)=>{const z=5.2-i*2.3,fr=new THREE.Mesh(new THREE.BoxGeometry(.16,2.3,1.6),M('#1a1418'));fr.position.set(9.9,2.0,z);g.add(fr);
    const pm=new THREE.Mesh(new THREE.PlaneGeometry(1.34,2.02),new THREE.MeshBasicMaterial({map:mvPoster(k)}));pm.position.set(9.79,2.0,z);pm.rotation.y=-Math.PI/2;g.add(pm);if(k==='snow')W.snowZ=z;});
  W.pglowM=new THREE.MeshBasicMaterial({color:C('#ffe95a'),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
  {const gm=new THREE.Mesh(new THREE.PlaneGeometry(1.9,2.6),W.pglowM);gm.position.set(9.66,2.0,W.snowZ);gm.rotation.y=-Math.PI/2;gm.renderOrder=6;g.add(gm);W.pglow=gm;}
  /* hallway to the theatres, with its sign */
  const hs=cvs(512,96,(c,w,h)=>{c.fillStyle='#14121c';c.fillRect(0,0,w,h);c.fillStyle='#ffe08a';c.font='800 50px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('THEATRES  1 - 8  ➜',w/2,h/2+2);});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.5),new THREE.MeshBasicMaterial({map:hs}));m.position.set(9.88,3.55,-5.3);m.rotation.y=-Math.PI/2;g.add(m);}
  nutPut(L,G.box,'#3a1a4a',11.5,0,-5.3,3,.02,2.6);nutPut(H,G.box,'#ffe0b0',13.0,2.25,-5.3,.1,4.5,2.6);
  /* the usher's podium */
  nutPut(L,G.box,'#2a1d26',6.4,.55,-3.0,.7,1.1,.6);nutPut(L,G.box,'#d9b354',6.4,1.12,-3.0,.8,.05,.7);
  /* big CINEMA sign on the back wall, glowing */
  const cs=cvs(1024,160,(c,w,h)=>{c.clearRect(0,0,w,h);c.font='800 120px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.shadowColor='#ff7fd0';c.shadowBlur=24;c.fillStyle='#ffe6fa';c.fillText('C I N E M A',w/2,h/2+6);});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(4.6,.72),new THREE.MeshBasicMaterial({map:cs,transparent:true,depthWrite:false}));m.position.set(-2,4.1,-7.88);m.renderOrder=3;g.add(m);}
  nutMesh(L,null,g);nutMesh(H,MVG.glow,g);
  /* a few other people in the lobby */
  W.lobFolk=[];[['#3b4f7a','#d9362b','#ffd23f',2.2,-3.6,.3],['#6a3a55','#2f8f6a','#ffffff',7.6,1.4,-1.7],['#2f5f52','#3b6fb5','#e2b53a',8.2,2.2,-1.4],['#7a2f2f','#ffd23f','#3b6fb5',-.6,4.5,2.7]].forEach(q=>{const m=nutCoat(q[0],q[1],q[2],1);m.position.set(q[3],0,q[4]);m.rotation.y=q[5];g.add(m);W.lobFolk.push(m);});
  /* the ticket in Dad's and the girl's hands, the usher's stub */
}

/* ---------- 2. the auditorium ---------- */
function mvBuildHall(S,W){const G=NUTG,g=new THREE.Group();S.add(g);W.hall=g;const L=[],H=[],HS=[];
  /* stadium seating: one stepped block for the rows and one with half steps for the aisle (extruded profiles, no stacked boxes) */
  const prof=(pts,w,x0,col)=>{const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)sh.lineTo(pts[i][0],pts[i][1]);sh.closePath();const eg=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false});eg.rotateY(-Math.PI/2);eg.translate(x0,0,0);
    const m=new THREE.Mesh(eg,new THREE.MeshStandardMaterial({color:C(col),roughness:1}));g.add(m);return m;};
  const rp=[[5.95,-.02],[5.95,0]];for(let r=1;r<=8;r++){const z0=5.95+(r-1)*1.1;rp.push([z0,MVH(r)]);rp.push([z0+1.1,MVH(r)]);}rp.length-=1;rp.push([16.3,MVH(8)]);rp.push([16.3,-.02]);rp.splice(1,1);
  prof(rp,14.4,5.2,'#3a2a34');
  const ap=[[5.95,-.02]];for(let k=1;k<=16;k++){const z=5.4+.55*k;ap.push([z,.21*(k-1)]);ap.push([z,.21*k]);}ap[1][1]=0;ap.push([16.3,.21*16]);ap.push([16.3,-.02]);prof(ap,1.4,6.6,'#4a2a38');
  /* the front floor, walls, ceiling, back wall with the projector window */
  const cp=cvs(256,256,(c,w,h)=>{c.fillStyle='#2a1a24';c.fillRect(0,0,w,h);const r=mvRng(5);for(let i=0;i<300;i++){c.fillStyle='rgba(255,180,200,'+(.03+r()*.05)+')';c.fillRect(r()*w,r()*h,3,3);}});cp.wrapS=cp.wrapT=THREE.RepeatWrapping;cp.repeat.set(4,2);
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(14.4,6.2),new THREE.MeshStandardMaterial({map:cp,roughness:1}));m.rotation.x=-Math.PI/2;m.position.set(0,0,2.9);g.add(m);}
  const wp=cvs(256,256,(c,w,h)=>{c.fillStyle='#2a1c2a';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=64){const gr=c.createLinearGradient(x,0,x+64,0);gr.addColorStop(0,'#3a2236');gr.addColorStop(.5,'#4a2a40');gr.addColorStop(1,'#2a1a28');c.fillStyle=gr;c.fillRect(x+3,6,58,h-12);}});wp.wrapS=wp.wrapT=THREE.RepeatWrapping;wp.repeat.set(5,1);
  const wm=new THREE.MeshStandardMaterial({map:wp,roughness:.95});
  [-1,1].forEach(sd=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(16.6,8.8),wm);m.position.set(sd*7.25,4.4,8.1);m.rotation.y=-sd*Math.PI/2;g.add(m);});
  nutPut(L,G.box,'#16121a',0,4.4,-.12,14.6,8.8,.2);nutPut(L,G.box,'#1b1620',0,8.86,8.1,14.6,.12,16.6);nutPut(L,G.box,'#241a24',0,4.4,16.42,14.6,8.8,.2);
  nutPut(L,G.box,'#0c0a0e',0,4.6,.06,12.4,6.4,.14);   /* black masking frame round the screen */
  nutPut(L,G.box,'#1a1418',0,.35,1.0,14.4,.7,1.9);   /* the low stage under the screen */
  nutPut(H,G.box,'#fff6d8',0,7.1,16.3,1.6,.7,.06);     /* the projector window */
  /* door to the lobby at the front right, with the green EXIT sign; the trash can by it */
  nutPut(L,G.box,'#2a2030',7.17,1.2,3.5,.08,2.4,1.5);nutPut(L,G.box,'#d9b354',7.13,1.2,3.0,.06,.08,.3);
  W.bin=new THREE.Group();g.add(W.bin);W.bin.position.set(6.55,0,2.35);{const b=[];nutPut(b,nutTap(.92,1,16),'#3a3a44',0,.45,0,.3,.9,.3);nutPut(b,G.cyl,'#2a2a32',0,.92,0,.32,.06,.32);nutPut(b,G.box,'#d9b354',0,.6,.3,.25,.12,.02);nutMesh(b,null,W.bin);}
  const ex=cvs(128,64,(c,w,h)=>{c.fillStyle='#0f6a2a';c.fillRect(0,0,w,h);c.fillStyle='#e9ffe9';c.font='800 44px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('EXIT',w/2,h/2+2);});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(.8,.4),new THREE.MeshBasicMaterial({map:ex}));m.position.set(7.12,2.75,3.5);m.rotation.y=-Math.PI/2;g.add(m);}
  /* wall sconces (house lights) and aisle step lights (always on) */
  for(let z=3;z<=15;z+=3)[-1,1].forEach(sd=>{nutPut(HS,G.sph,'#ffd9a0',sd*7.08,5.4,z,.18,.32,.12);nutPut(HS,G.sph,'#ffd9a0',sd*7.08,5.0,z,.1,.12,.08);});
  for(let x=-6;x<=6;x+=2)for(let z=4;z<=15;z+=3.5)nutPut(HS,G.cyl,'#fff0c8',x,8.75,z,.2,.08,.2);
  for(let k=1;k<=16;k++){const z=5.4+.55*k;[5.32,6.48].forEach(x=>nutPut(H,G.box,'#9fd8ff',x,.21*k-.07,z-.02,.1,.04,.06));}
  for(let r=1;r<=8;r++)nutPut(H,G.box,'#9fd8ff',-7.0,MVH(r)+.06,MVR(r)-.3,.06,.04,.5);
  W.lit=nutMesh(L,null,g);nutMesh(H,MVG.glow,g);nutMesh(HS,MVG.house,g);
  /* seats: one instanced chair (seat 5 of row 3 is its own, with a seat that folds) */
  const sb=[];mvSeatBag(sb,true);const seats=[];for(let r=1;r<=8;r++)for(let n=1;n<=15;n++){if(r===MVKR&&n===MVKS)continue;seats.push([MVSX(n),MVH(r),MVR(r)+.12]);}
  const sm=new THREE.InstancedMesh(nutBake(sb),NUTG.lit,seats.length),dm=new THREE.Object3D();seats.forEach((q,i)=>{dm.position.set(q[0],q[1],q[2]);dm.updateMatrix();sm.setMatrixAt(i,dm.matrix);});sm.frustumCulled=false;g.add(sm);
  {const b=[];mvSeatBag(b,false);const m=nutMesh(b,null,g);m.position.set(MVSX(MVKS),MVH(MVKR),MVR(MVKR)+.12);const pv=new THREE.Group();pv.position.set(MVSX(MVKS),MVH(MVKR)+.42,MVR(MVKR)+.12+.2);g.add(pv);
    const c=[];nutPut(c,G.box,'#b01a2c',0,0,-.24,.54,.13,.48);nutMesh(c,null,pv);W.kseat=pv;
    /* a booster cushion, so she can see the screen */const bc=[];nutPut(bc,G.box,'#3b4f7a',0,.13,-.22,.4,.13,.38);W.boost=nutMesh(bc,null,pv);W.boost.visible=false;}
  /* row ends (aisle side) with painted row numbers, and seat numbers on row 3 */
  const ends=[];for(let r=1;r<=8;r++){nutPut(ends,G.box,'#2a1a20',MVSX(1)+.39,MVH(r)+.4,MVR(r)+.12,.07,.8,.66);nutPut(ends,G.box,'#2a1a20',MVSX(15)-.39,MVH(r)+.4,MVR(r)+.12,.07,.8,.66);}nutMesh(ends,null,g);
  const tl=[];for(let r=1;r<=8;r++)tl.push([MVSX(1)+.445,MVH(r)+.62,MVR(r)+.12,.04,.3,.36,0,r-1]);for(let n=1;n<=15;n++)tl.push([MVSX(n),MVH(MVKR)+.97,MVR(MVKR)+.12+.205,.2,.16,.06,5,n-1]);
  W.tagM=new THREE.MeshBasicMaterial({map:mvAtlas()});g.add(new THREE.Mesh(mvTags(tl),W.tagM));
  /* the screen: a canvas picture (welcome, rules, credits) or the film itself */
  W.scrC=document.createElement('canvas');W.scrC.width=1024;W.scrC.height=512;W.scrT=new THREE.CanvasTexture(W.scrC);W.scrT.encoding=THREE.sRGBEncoding;W.scrT.anisotropy=ANISO;
  W.scrM=new THREE.MeshBasicMaterial({map:W.scrT,toneMapped:false});W.scr=new THREE.Mesh(new THREE.PlaneGeometry(11.2,5.6),W.scrM);W.scr.position.set(0,4.6,.3);g.add(W.scr);
  W.rt=new THREE.WebGLRenderTarget(640,320,{depthBuffer:true,stencilBuffer:true});W.rt.texture.generateMipmaps=false;
  W.filmM=new THREE.MeshBasicMaterial({map:W.rt.texture,toneMapped:false});W.filmScr=new THREE.Mesh(new THREE.PlaneGeometry(11.2,5.6),W.filmM);W.filmScr.position.set(0,4.6,.3);W.filmScr.visible=false;g.add(W.filmScr);
  W.credT=cvs(512,2048,mvCredits);W.credT.wrapT=THREE.ClampToEdgeWrapping;W.credT.repeat.set(1,.125);W.credT.offset.set(0,.66);
  /* the projector's beam: soft and steady (it only fades with the picture, never flickers) */
  {const p0=new V3(0,7.1,16.2),p1=new V3(0,4.6,.4),len=p0.distanceTo(p1),cg=new THREE.CylinderGeometry(.12,4.6,len,28,1,true);cg.translate(0,-len/2,0);cg.rotateX(-Math.PI/2);
    W.beamM=new THREE.MeshBasicMaterial({color:C('#cfe0ff'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});const bm=new THREE.Mesh(cg,W.beamM);bm.position.copy(p0);bm.lookAt(p1);bm.renderOrder=5;g.add(bm);W.beam=bm;}
  W.motes=nutDots(90,0,5.9,8.6,4,2.6,14,.05,.5,true,17);W.motes.material.opacity=0;W.motes.renderOrder=6;g.add(W.motes);
  /* the counting markers: a soft bar over a row, a ball over a seat */
  W.bar=new THREE.Mesh(new THREE.BoxGeometry(5.2,.14,.5),new THREE.MeshBasicMaterial({color:C('#ffe23f')}));g.add(W.bar);W.bar.visible=false;
  W.ball=new THREE.Mesh(new THREE.SphereGeometry(.15,14,10),new THREE.MeshBasicMaterial({color:C('#ffd23f')}));g.add(W.ball);W.ball.visible=false;
  mvAudience(g,W);}
function mvSeatBag(b,down){const G=NUTG;nutPut(b,G.box,'#241a20',0,.15,.08,.44,.3,.36);if(down)nutPut(b,G.box,'#b01a2c',0,.42,-.04,.54,.13,.48);
  nutPut(b,G.box,'#a01525',0,.8,.26,.56,.66,.12,.1,0,0);nutPut(b,G.cyl,'#a01525',0,1.12,.29,.1,.56,.1,0,0,Math.PI/2);nutPut(b,G.box,'#241a20',0,.8,.33,.5,.6,.04,.1,0,0);
  nutPut(b,G.box,'#241a20',-.35,.64,.0,.07,.06,.56);nutPut(b,G.box,'#241a20',-.35,.36,.2,.06,.56,.1);nutPut(b,G.tor,'#141014',-.35,.7,-.24,.06,.06,.9,Math.PI/2,0,0);}
function mvCredits(c,w,h){c.fillStyle='#000';c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';let y=h*.28;const L=(a,b)=>{c.fillStyle='#9fb4d8';c.font='600 22px Georgia,serif';c.fillText(a,w/2,y);c.fillStyle='#ffffff';c.font='700 30px Georgia,serif';c.fillText(b,w/2,y+32);y+=96;};
  c.fillStyle='#fff6d0';c.font='800 50px Georgia,serif';c.fillText('THE SNOW CASTLE',w/2,y);y+=110;
  L('Lina','Herself');L('Pip','Himself');L('Pebble','A Snow Friend');L('Bramble','The Fluffiest Snow-Elk');L('Story by','Willow Frost');L('Music by','The Twinkle Bells');L('Snow by','Lots of Snowflakes');L('Ice Castle by','Very Careful Builders');
  y+=40;c.fillStyle='#ffe08a';c.font='800 36px Georgia,serif';c.fillText('Thank you for watching!',w/2,y);}

/* the audience: heads, hair and shoulders (three instanced meshes) */
function mvAudience(g,W){const r=mvRng(42),A=[];for(let row=1;row<=8;row++)for(let n=1;n<=15;n++){if(row===MVKR&&n<=7)continue;if(row===4&&n>=2&&n<=8)continue;if(row===5&&n>=3&&n<=6)continue;if(row===8&&n>=4&&n<=8)continue;if(r()<.5)continue;A.push({x:MVSX(n),y:MVH(row),z:MVR(row)+.12,kid:r()<.16});}
  const hbg=[];nutPut(hbg,new THREE.SphereGeometry(1,10,8),'#ffffff',0,0,0,.112,.112,.112);const hg=nutBake(hbg),cg=new THREE.SphereGeometry(.118,10,6,0,6.2832,0,1.75);cg.rotateX(-.5);cg.scale(1,1.06,1.05);const shg=new THREE.SphereGeometry(1,10,6);shg.scale(.25,.2,.14);shg.translate(0,-.31,0);
  const n=A.length,ih=new THREE.InstancedMesh(hg,new THREE.MeshStandardMaterial({roughness:.85,vertexColors:true}),n),ic=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({roughness:.85}),n),is=new THREE.InstancedMesh(shg,new THREE.MeshStandardMaterial({roughness:.85}),n),
    col=new THREE.Color(),dm=new THREE.Object3D(),skins=['#f1c9a5','#e0ac85','#c68a5f','#8d5a3b','#f6d7bd'],hairs=['#2a1c14','#4a2f1b','#8a5a2b','#c9a24a','#9a9aa2','#1a1a1e','#a8452c'],coats=['#3b4f7a','#5a2f6a','#2f5f52','#7a2f2f','#44444e','#8a6a3a','#2f4f7f','#6a3a55','#d8d0c0'];
  A.forEach((p,i)=>{const s=p.kid?.8:1;dm.position.set(p.x+(r()-.5)*.06,p.y+(p.kid?.95:1.15)+(r()-.5)*.05,p.z+.04);dm.rotation.set(0,(r()-.5)*.4,0);dm.scale.setScalar(s);dm.updateMatrix();ih.setMatrixAt(i,dm.matrix);ic.setMatrixAt(i,dm.matrix);is.setMatrixAt(i,dm.matrix);
    ih.setColorAt(i,col.copy(C(skins[(r()*skins.length)|0])));ic.setColorAt(i,col.copy(C(hairs[(r()*hairs.length)|0])));is.setColorAt(i,col.copy(C(coats[(r()*coats.length)|0])));});
  [ih,ic,is].forEach(m=>{m.frustumCulled=false;g.add(m);});}

/* ---------- 3. people ---------- */
const MVPPL=[];
function mvPerson(o,par,kid,ext){const D=nutFig(o);par.add(D.g);const P={D,x:0,y:0,z:0,yaw:0,rt:null,s:0,spd:1,face:null,wk:0,dist:0,cyc:kid?.62:1.0,sit:0,sitT:0,sz0:0,sz1:0,arm:'',ar:new Float32Array(4),look:0,lookT:0,ph:Math.random()*6,kid:!!kid,props:{},onEnd:null};
  P.ar[0]=.1;P.ar[2]=.1;if(ext)ext(P);MVPPL.push(P);return P;}
function mvCoatP(col,hat,sc,par){const m=nutCoat(col,hat,sc,1);par.add(m);const P={m,x:0,y:0,z:0,yaw:0,rt:null,s:0,spd:1,face:null,wk:0,dist:0,cyc:1,sit:0,sitT:0,ar:null,look:0,lookT:0,ph:Math.random()*6};MVPPL.push(P);return P;}
function mvProp(P,k,bag,sideM){const g=new THREE.Group();g.position.set(0,-P.D.A-.02,.05);(sideM?P.D.aM:P.D.aP).add(g);nutMesh(bag,null,g);g.visible=false;P.props[k]=g;return g;}
function mvBuildPeople(W){const G=NUTG;
  /* the girl: pigtails with yellow bows, a pink jumper and a purple skirt */
  W.kid=mvPerson({L:.4,T:.32,R:.15,A:.3,W:.15,lr:.055,ar:.04,top:'#ff8fb8',b:'skirt',bot:'#7a4ab0',leg:'#f3e3f3',shoe:'#e0322f',hair:'#6a3a1c',smile:1,headSep:1,btn:'#ffffff'},W.lob,true);
  {const K=W.kid.D,R=K.R,b=[];[-1,1].forEach(s=>{nutPut(b,G.sph,'#6a3a1c',s*R*1.02,-R*.3,-R*.25,R*.32,R*.62,R*.32,0,0,-s*.35);nutPut(b,G.sph,'#ffd23f',s*R*.86,R*.18,-R*.32,R*.2,R*.13,R*.1);});nutMesh(b,null,K.head);}
  W.mom=mvPerson({top:'#2f8f8a',b:'skirt',bot:'#2f4f6a',leg:'#2a2a3a',shoe:'#3a2a22',hair:'#5a3418',hs:'long',smile:1,headSep:1,skin:'#e0ac85',T:.48,W:.18,L:.86},W.lob);
  W.dad=mvPerson({top:'#3b5f9a',leg:'#2a2f3a',shoe:'#2a1c14',hair:'#2a1c14',hs:'tuft',smile:1,headSep:1,belt:'#2a1c14',L:.95},W.lob);
  W.teller=mvPerson({top:'#b3261f',leg:'#16161c',shoe:'#111111',hair:'#1a1a1e',hs:'bun',smile:1,headSep:1,skin:'#8d5a3b',btn:'#ffd23f'},W.lob);
  W.server=mvPerson({top:'#b3261f',leg:'#16161c',shoe:'#111111',hair:'#c9a24a',hat:'pill',smile:1,headSep:1,btn:'#ffd23f'},W.lob);
  W.usher=mvPerson({top:'#16161c',leg:'#16161c',shoe:'#111111',hair:'#3a2618',smile:1,headSep:1,skin:'#c68a5f',sash:'#d9b354',cuff:'#d9b354',glove:'#ffffff'},W.lob);
  W.qa=mvCoatP('#44444e','#d9362b','#ffd23f',W.lob);W.qb=mvCoatP('#8a6a3a','#2f6fb0','#ffffff',W.lob);
  /* the two people already sitting in row 3 */
  W.ra=mvPerson({top:'#5a2f6a',leg:'#23232b',shoe:'#3a2a22',hair:'#c9a24a',hs:'long',smile:1,headSep:1},W.hall);W.rb=mvPerson({top:'#2f5f52',leg:'#35506e',shoe:'#e9ecef',hair:'#2a1c14',hs:'tuft',smile:1,headSep:1,skin:'#c68a5f'},W.hall);
  /* props: tickets, snacks, the usher's torn stub */
  const tk=[];nutPut(tk,G.box,'#ffd23f',0,0,0,.14,.02,.08);nutPut(tk,G.box,'#e0322f',0,.012,0,.03,.006,.07);
  W.kid.D&&mvProp(W.kid,'ticket',tk,true);mvProp(W.dad,'ticket',tk,false);mvProp(W.teller,'ticket',tk,false);mvProp(W.usher,'ticket',tk,false);
  {const b=[];for(let i=0;i<6;i++)nutPut(b,G.box,i%2?'#ffffff':'#e0322f',Math.cos(i/6*6.283)*.055,.0,Math.sin(i/6*6.283)*.055,.04,.16,.04,0,-i/6*6.283,0);nutPut(b,nutTap(1,.75),'#e0322f',0,0,0,.075,.16,.075);nutPut(b,G.sph,'#ffe9a0',0,.1,0,.09,.05,.09);mvProp(W.kid,'pop',b);mvProp(W.server,'pop',b);}
  {const b=[];nutPut(b,nutTap(1,.8),'#2f8fd8',0,0,0,.05,.15,.05);nutPut(b,G.cyl,'#ffffff',0,.085,0,.052,.02,.052);nutPut(b,G.cyl,'#ff6fa5',.015,.14,0,.006,.12,.006,0,0,-.2);mvProp(W.kid,'drink',b);mvProp(W.server,'drink',b);}
  {const b=[];nutPut(b,G.box,'#ff6fa5',0,0,0,.1,.07,.05);nutPut(b,G.box,'#ffd23f',0,0,0,.104,.02,.054);mvProp(W.kid,'treat',b);mvProp(W.server,'treat',b);}
  {const b=[];nutPut(b,nutTap(1,.75),'#c9c2b8',0,0,0,.075,.16,.075);mvProp(W.kid,'trash',b);}}
function mvRoute(P,pts,spd,face,cb){const q=[[P.x,P.z]].concat(pts);P.rt=nutRoute(q,.5);P.s=0;P.spd=spd||1;P.face=face==null?null:face;P.onEnd=cb||null;}
function mvTele(P,x,z,yaw){P.rt=null;P.x=x;P.z=z;P.yaw=yaw||0;P.y=mvFloorY(x,z);P.wk=0;}
function mvAt(P){return !P.rt;}
const mvRo={x:0,z:0,hx:0,hz:1};
/* arm poses: [right-out, right-forward, left-out, left-forward] */
const MVARM={'':[.1,0,.1,0],hold:[.62,-.2,.62,-.2],holdL:[.1,0,.38,-.1],holdR:[.38,-.1,.1,0],give:[.15,-1.3,.1,0],carry:[.12,-.85,.1,0],tkt:[.1,0,.12,-.8],ears:[2.25,-.55,2.25,-.55],hand:[.1,-.1,.55,-.45],clap:[.06,-1.15,.06,-1.15],mouth:[.12,-2.3,.1,0],wave:[2.5,0,.1,0],point:[.1,-1.5,.1,0],cheer:[2.6,0,2.6,0],lap:[.05,-.7,.05,-.7]};
function mvPeopleUpd(dt){for(let i=0;i<MVPPL.length;i++){const P=MVPPL[i];
  if(P.rt){P.s=Math.min(P.rt.L,P.s+P.spd*dt);nutRAt(P.rt,P.s,mvRo);P.x=mvRo.x;P.z=mvRo.z;const ty=Math.atan2(mvRo.hx,mvRo.hz);P.yaw+=nutWrap(ty-P.yaw)*Math.min(1,dt*7);P.dist+=P.spd*dt;P.wk=Math.min(1,P.wk+dt*4);
    if(P.s>=P.rt.L-1e-4){P.rt=null;if(P.onEnd){const f=P.onEnd;P.onEnd=null;f();}}}
  else{P.wk=Math.max(0,P.wk-dt*4);if(P.face!=null)P.yaw+=nutWrap(P.face-P.yaw)*Math.min(1,dt*5);}
  P.sit+=clamp(P.sitT-P.sit,-dt*1.3,dt*1.3);
  const fy=mvFloorY(P.x,P.z);
  if(P.m){P.m.position.set(P.x,fy+(P.wk>.01?Math.abs(Math.sin(P.dist*3.4))*.04*P.wk:0),P.z);P.m.rotation.y=P.yaw;continue;}
  const D=P.D,g=D.g,k=P.sit;nutRest(D);
  /* sitting: hips onto the seat, a little back toward the seat */
  const sk=ss(0,1,k);g.position.set(P.x,fy+sk*(.5-D.L+(P.kid?.13:0)),P.z+(P.sz1-P.sz0)*sk);g.rotation.set(0,P.yaw,0);
  if(P.wk>.01&&k<.01){const ph=nutWalk(D,P.dist,P.cyc,.48*P.wk,1,0);nutSwing(D,ph,.3*P.wk);}
  if(k>.001){D.lP.rotation.x=D.lM.rotation.x=-1.5*sk;D.kP.rotation.x=D.kM.rotation.x=1.5*sk;}
  if(P.tuck){g.rotation.y=P.yaw+.75*P.tuck;}
  if(!(P===MV.W.kid&&MV.statue))D.torso.rotation.x+=.025*Math.sin(MV.t*1.5+P.ph);
  const tA=MVARM[P.arm]||MVARM[''],a=P.ar,r=Math.min(1,dt*5);for(let j=0;j<4;j++)a[j]+=(tA[j]-a[j])*r;
  let cl=0;if(P.arm==='clap')cl=.22*Math.abs(Math.sin(MV.t*9+P.ph));
  if(P.arm==='wave')a[0]=2.4+.3*Math.sin(MV.t*7);
  if(!P.wk||P.wk<.3||P.arm){D.aP.rotation.z=a[0]+cl;D.aP.rotation.x=a[1];D.aM.rotation.z=-(a[2]+cl);D.aM.rotation.x=a[3];}
  P.look+=(P.lookT-P.look)*Math.min(1,dt*3);if(D.head)D.head.rotation.y=P.look;
  if(P===MV.W.kid&&MV.statue){D.torso.rotation.set(0,0,0);}}}

/* ---------- 4. the film: "The Snow Castle" (our own story), drawn into the screen ---------- */
function mvFH(x,z){let h=.8*Math.sin(x*.07)*Math.cos(z*.06)+Math.min(4.5,Math.max(0,-z-38)*.2)+Math.exp(-((z-4)/12)*((z-4)/12))*Math.max(0,-x)*.1;return h*ss(6.5,10,Math.hypot(x-24,z-2));}
function mvBuildFilm(W){mvMats();const G=NUTG,S=new THREE.Scene(),F=W.F={scene:S};S.background=C('#2a2f6a');S.fog=new THREE.Fog(C('#8a86c8'),45,170);
  F.cam=new THREE.PerspectiveCamera(40,2,1,220);S.add(F.cam);
  S.add(new THREE.HemisphereLight(C('#cfd8ff'),C('#8a90c0'),.75));F.sun=new THREE.DirectionalLight(C('#ffe2d0'),.85);F.sun.position.set(-40,60,50);S.add(F.sun);F.amb=new THREE.AmbientLight(C('#ffffff'),.18);S.add(F.amb);
  /* sky: twilight blue to soft pink, with stars */
  const sk=cvs(512,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#08103a');g.addColorStop(.42,'#2b3a8a');g.addColorStop(.56,'#9a82c8');g.addColorStop(.62,'#f2bfc0');g.addColorStop(1,'#f6dcc8');c.fillStyle=g;c.fillRect(0,0,w,h);const r=mvRng(31);c.fillStyle='#fff';for(let i=0;i<220;i++){c.globalAlpha=.3+r()*.7;c.beginPath();c.arc(r()*w,r()*h*.45,.5+r()*1.2,0,7);c.fill();}});
  const sky=new THREE.Mesh(new THREE.SphereGeometry(200,24,14),new THREE.MeshBasicMaterial({map:sk,side:THREE.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-1;S.add(sky);F.sky=sky;
  /* snowy ground */
  const gg=new THREE.PlaneGeometry(300,300,70,70);gg.rotateX(-Math.PI/2);const pa=gg.attributes.position,cl=new Float32Array(pa.count*3),c1=C('#ffffff'),c2=C('#b9c8f0'),cc=new THREE.Color();
  for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),y=mvFH(x,z);pa.setY(i,y);cc.copy(c2).lerp(c1,clamp(.55+(y-mvFH(x+2,z+2))*1.5,0,1));cl[i*3]=cc.r;cl[i*3+1]=cc.g;cl[i*3+2]=cc.b;}
  gg.setAttribute('color',new THREE.BufferAttribute(cl,3));gg.computeVertexNormals();S.add(new THREE.Mesh(gg,MVG.flm));
  /* the frozen pond (raised well clear of the snow) */
  {const b=[];nutPut(b,G.cyl,'#bfe3ff',24,.06,2,6,.24,6);nutPut(b,G.cyl,'#e8f6ff',24,.2,2,5.2,.04,5.2);nutMesh(b,MVG.flm,S);}
  /* pine trees with snow */
  {const b=[],r=mvRng(77);const tree=(x,z,s)=>{const y=mvFH(x,z);nutPut(b,G.cyl,'#5a4030',x,y+.4*s,z,.18*s,.8*s,.18*s);for(let i=0;i<4;i++){nutPut(b,G.cone,i%2?'#1f5a3a':'#246640',x,y+(1.2+i*.75)*s,z,(1.5-i*.3)*s,1.4*s,(1.5-i*.3)*s);nutPut(b,G.cone,'#f4f8ff',x,y+(1.55+i*.75)*s,z,(1.0-i*.22)*s,.6*s,(1.0-i*.22)*s);}};
    for(let i=0;i<70;i++){const x=-70+r()*140,z=-26+r()*14;if(Math.abs(x)<16&&z<-20)continue;tree(x,z,.9+r()*.8);}
    for(let i=0;i<60;i++){const a=r()*6.283,d=55+r()*60;const x=Math.cos(a)*d,z=Math.sin(a)*d*.8;if(z>-70&&z<30&&Math.abs(x)<50)continue;tree(x,z,1.2+r()*1.2);}
    for(let i=0;i<14;i++){const x=-14+r()*10,z=14+r()*6;tree(x,z,.7+r()*.5);}
    nutMesh(b,MVG.flm,S);}
  /* the ice castle: towers, walls, spires and glowing windows (our own design) */
  {const b=[],gl=[],yb=mvFH(0,-55)-.5;const tw=(x,z,r,h,c1)=>{nutPut(b,nutTap(.85,1,16),c1,x,yb+h/2,z,r,h,r);nutPut(b,G.cone,'#e6f6ff',x,yb+h+r*1.3,z,r*1.25,r*2.6,r*1.25);nutPut(b,G.sphL,'#ffffff',x,yb+h+r*2.7,z,r*.25,r*.25,r*.25);
      for(let k=0;k<3;k++){const a=k*2.1+x;nutPut(gl,G.box,'#fff1b8',x+Math.sin(a)*r*.92,yb+h*.62,z+Math.cos(a)*r*.92,r*.3,r*.55,r*.3,0,a,0);}};
    tw(0,-56,3,16,'#a9dcff');[[-7,-51],[7,-51],[-5.5,-61],[5.5,-61]].forEach(q=>tw(q[0],q[1],1.6,10,'#bfe6ff'));
    nutPut(b,G.box,'#9fd2f5',0,yb+3,-51,13,6,1.2);nutPut(b,G.box,'#9fd2f5',-6.3,yb+3,-56,1.2,6,9.5);nutPut(b,G.box,'#9fd2f5',6.3,yb+3,-56,1.2,6,9.5);
    nutPut(b,G.box,'#2a4f8a',0,yb+2,-50.3,2.4,4,.2);nutPut(b,G.cyl,'#2a4f8a',0,yb+4,-50.3,1.2,.2,1.2,Math.PI/2,0,0);
    for(let i=0;i<18;i++){const a=i/18*6.283,d=9+(i%3);nutPut(b,G.cone,'#d8f0ff',Math.cos(a)*d,yb+1.2,-56+Math.sin(a)*d*.7,.5,2.4+(i%4)*.6,.5);}
    F.castle=nutMesh(b,new THREE.MeshLambertMaterial({vertexColors:true,emissive:C('#2a4a80'),emissiveIntensity:.5}),S);nutMesh(gl,MVG.fglow,S);F.cy=yb;}
  F.spark=nutDots(90,0,F.cy+12,-56,26,22,14,.6,.95,true,9);F.spark.renderOrder=3;S.add(F.spark);
  F.snow=nutDots(700,0,10,-6,80,26,70,.32,.9,false,13);F.snow.renderOrder=2;S.add(F.snow);
  /* northern lights: three soft ribbons, fading in slowly */
  const at=cvs(256,128,(c,w,h)=>{const g=c.createLinearGradient(0,h,0,0);g.addColorStop(0,'rgba(80,255,170,0)');g.addColorStop(.15,'rgba(80,255,170,.9)');g.addColorStop(.55,'rgba(70,200,255,.45)');g.addColorStop(1,'rgba(170,110,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let x=0;x<w;x+=6){c.fillStyle='rgba(255,255,255,'+(.04+.05*Math.sin(x*.21))+')';c.fillRect(x,0,3,h);}});at.wrapS=THREE.RepeatWrapping;F.auT=at;
  F.auM=new THREE.MeshBasicMaterial({map:at,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
  [[0,52,-120,140,26,.0],[-20,60,-130,120,22,.9],[25,46,-115,100,18,2.1]].forEach(q=>{const pg=new THREE.PlaneGeometry(q[3],q[4],40,1),p=pg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*.04+q[5])*14);p.setY(i,p.getY(i)+Math.sin(x*.07+q[5])*3);}
    const m=new THREE.Mesh(pg,F.auM);m.position.set(q[0],q[1],q[2]);m.rotation.x=.35;m.renderOrder=1;S.add(m);});
  /* the characters */
  F.lina=nutFig({L:.62,T:.44,R:.16,A:.44,W:.17,lr:.06,ar:.045,top:'#2f6fb0',b:'coat',bot:'#2f6fb0',leg:'#3a3a5a',shoe:'#6a3a22',boot:1,hair:'#3a2618',hs:'long',smile:1,headSep:1,glove:'#7a4ab0'});S.add(F.lina.g);
  F.pip=nutFig({L:.42,T:.34,R:.15,A:.32,W:.15,lr:.05,ar:.038,top:'#f2b631',b:'coat',bot:'#f2b631',leg:'#2f4f7a',shoe:'#3a2a22',boot:1,hair:'#c0602a',hs:'tuft',smile:1,headSep:1,glove:'#2f6fb0'});S.add(F.pip.g);
  const hat=(D,col,pom)=>{const b=[],R=D.R;nutPut(b,G.cap,col,0,R*.18,0,R*1.1,R*1.05,R*1.1,-.2,0,0);nutPut(b,G.cyl,pom,0,R*.35,0,R*1.08,R*.22,R*1.08,-.2,0,0);nutPut(b,G.sph,pom,0,R*1.25,-R*.15,R*.32,R*.32,R*.32);nutMesh(b,null,D.head);};
  hat(F.lina,'#7a4ab0','#ffffff');hat(F.pip,'#2f6fb0','#ffd23f');
  const scarf=(D,on)=>{const b=[],T=D.T,Wd=D.W;nutPut(b,G.tor,'#e0322f',0,T+.02,0,Wd*.75,Wd*.75,2.2,Math.PI/2,0,0);nutPut(b,G.box,'#e0322f',Wd*.45,T*.62,Wd*.82,.07,T*.6,.03,.1,0,.08);nutPut(b,G.box,'#ffffff',Wd*.45,T*.36,Wd*.84,.072,.03,.032,.1,0,.08);const m=nutMesh(b,null,D.torso);m.visible=on;return m;};
  F.scA=scarf(F.lina,true);F.scB=scarf(F.pip,false);
  /* Pebble: a round two-ball snow friend, knitted blue hat, pinecone nose, red mittens, blue pebble buttons */
  {const g=new THREE.Group(),b=[];nutPut(b,G.sph,'#f7fbff',0,.5,0,.55,.5,.55);nutPut(b,G.sph,'#f7fbff',0,1.22,0,.37,.36,.37);for(let i=0;i<3;i++)nutPut(b,G.sphL,'#3a6fb5',0,.82-i*.2,.5-Math.abs(i-1)*.03,.055,.055,.04);
    [-1,1].forEach(s=>{nutPut(b,G.sphL,'#1a1a22',s*.12,1.3,.33,.05,.065,.03);nutPut(b,G.sphL,'#ff9fb0',s*.2,1.15,.3,.06,.04,.02);});nutPut(b,G.cone,'#8a5a2a',0,1.21,.44,.07,.16,.07,Math.PI/2,0,0);nutPut(b,G.smile,'#2a1c14',0,1.09,.34,.09,.09,.09,0,0,Math.PI);
    nutPut(b,G.cap,'#2f6fb0',0,1.36,0,.36,.34,.36,-.15,0,0);nutPut(b,G.cyl,'#ffd23f',0,1.43,0,.37,.07,.37,-.15,0,0);nutPut(b,G.sph,'#ffd23f',0,1.76,-.05,.1,.1,.1);nutMesh(b,null,g);
    F.peb={g,arms:[]};[-1,1].forEach(s=>{const a=new THREE.Group();a.position.set(s*.5,.88,0);g.add(a);const q=[];nutPut(q,G.cyl,'#6a4a2a',s*.22,.08,0,.025,.5,.025,0,0,-s*1.2);nutPut(q,G.sph,'#e0322f',s*.43,.2,0,.07,.08,.06);nutMesh(q,null,a);F.peb.arms.push(a);});
    const bb=cvs(256,128,(c,w,h)=>{});F.bub=[mvBubble('Hello! I am Pebble!'),mvBubble('Thank you, Lina!'),mvBubble('Hee hee! Slippy!')];F.bubM=new THREE.MeshBasicMaterial({map:F.bub[0],transparent:true,depthWrite:false,fog:false});
    F.bubble=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.1),F.bubM);F.bubble.renderOrder=8;S.add(F.bubble);S.add(g);}
  /* Bramble: a fluffy cream snow-elk with soft round ears, little nub antlers and a blue harness with bells */
  {const g=new THREE.Group(),b=[];nutPut(b,G.sph,'#efe6d6',0,1.05,0,.5,.55,.95);for(let i=0;i<7;i++)nutPut(b,G.sphL,'#f8f2e8',Math.sin(i*1.7)*.3,1.2+Math.cos(i*2.3)*.2,-.6+i*.2,.28,.26,.28);
    nutPut(b,G.cyl,'#efe6d6',0,1.45,.78,.17,.62,.17,.55,0,0);nutPut(b,G.sph,'#efe6d6',0,1.82,1.05,.25,.24,.33);nutPut(b,G.sph,'#f6d7c8',0,1.74,1.32,.15,.12,.13);nutPut(b,G.sphL,'#3a2a2a',0,1.77,1.44,.05,.04,.03);
    [-1,1].forEach(s=>{nutPut(b,G.sphL,'#1a1a22',s*.13,1.9,1.22,.045,.05,.03);nutPut(b,G.sph,'#e8dccb',s*.26,1.98,.98,.13,.06,.09,0,0,s*.5);nutPut(b,G.cyl,'#d9c39a',s*.1,2.12,.96,.03,.24,.03,0,0,-s*.3);nutPut(b,G.sphL,'#d9c39a',s*.17,2.24,.96,.05,.05,.05);nutPut(b,G.cyl,'#d9c39a',s*.17,2.14,1.02,.02,.12,.02,.8,0,-s*.6);});
    nutPut(b,G.tor,'#2f6fb0',0,1.38,.62,.26,.26,1.6,1.0,0,0);for(let i=-1;i<=1;i++)nutPut(b,G.sphL,'#ffd23f',i*.12,1.2,.84,.05,.05,.05);nutPut(b,G.sph,'#f8f2e8',0,1.15,-.95,.14,.14,.14);
    nutMesh(b,null,g);F.bram={g,legs:[]};[[-.25,.55],[.25,.55],[-.25,-.55],[.25,-.55]].forEach(q=>{const l=new THREE.Group();l.position.set(q[0],.85,q[1]);g.add(l);const lb=[];nutPut(lb,G.cyl,'#d9cdb8',0,-.4,0,.07,.8,.07);nutPut(lb,G.cyl,'#5a4a3a',0,-.82,0,.08,.06,.08);nutMesh(lb,null,l);F.bram.legs.push(l);});S.add(g);}
  /* the sled (with its rope to Bramble's harness) */
  {const g=new THREE.Group(),b=[];nutPut(b,G.box,'#c8323a',0,.36,0,.75,.1,1.6);nutPut(b,G.box,'#c8323a',0,.6,-.78,.75,.45,.08);[-1,1].forEach(s=>{nutPut(b,G.box,'#b8c0cc',s*.34,.08,0,.05,.05,1.7);nutPut(b,G.hook,'#b8c0cc',s*.34,.26,.85,.18,.18,.18,0,Math.PI/2,0);nutPut(b,G.box,'#5a3a22',s*.34,.22,-.3,.04,.26,.04);nutPut(b,G.box,'#5a3a22',s*.34,.22,.4,.04,.26,.04);});
    nutPut(b,G.cyl,'#d9c39a',0,.8,1.6,.015,1.6,.015,1.3,0,0);nutMesh(b,null,g);F.sled=g;S.add(g);}
  /* title and THE END cards (painted lettering of our own), held in front of the film camera */
  const card=(t1,t2)=>cvs(1024,512,(c,w,h)=>{c.clearRect(0,0,w,h);const bg=c.createRadialGradient(w/2,h/2,20,w/2,h/2,w*.48);bg.addColorStop(0,'rgba(10,20,70,.72)');bg.addColorStop(.6,'rgba(10,20,70,.5)');bg.addColorStop(1,'rgba(10,20,70,0)');c.fillStyle=bg;c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';c.shadowColor='#7fc8ff';c.shadowBlur=30;c.fillStyle='#ffffff';c.font='700 '+(t2?96:120)+'px Georgia,serif';c.fillText(t1,w/2,h*(t2?.4:.5));
    if(t2){c.font='italic 600 58px Georgia,serif';c.fillText(t2,w/2,h*.64);}c.shadowBlur=0;c.fillStyle='#e9f6ff';const r=mvRng(t1.length);for(let i=0;i<14;i++){const x=r()*w,y=r()<.5?h*(.08+r()*.12):h*(.82+r()*.12);c.save();c.translate(x,y);for(let k=0;k<6;k++){c.rotate(Math.PI/3);c.fillRect(-1.5,0,3,10);}c.restore();}});
  F.titM=new THREE.MeshBasicMaterial({map:card('The Snow','Castle'),transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false});F.tit=new THREE.Mesh(new THREE.PlaneGeometry(6,3),F.titM);F.tit.position.set(0,.15,-6);F.tit.renderOrder=20;F.cam.add(F.tit);
  F.endM=new THREE.MeshBasicMaterial({map:card('The End',''),transparent:true,opacity:0,depthTest:false,depthWrite:false,fog:false});F.endC=new THREE.Mesh(new THREE.PlaneGeometry(6,3),F.endM);F.endC.position.set(0,.6,-6);F.endC.renderOrder=20;F.cam.add(F.endC);}
function mvBubble(t){return cvs(512,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#ffffff';c.strokeStyle='#2a3a6a';c.lineWidth=8;c.beginPath();c.moveTo(60,30);c.lineTo(w-60,30);c.quadraticCurveTo(w-16,30,w-16,80);c.lineTo(w-16,150);c.quadraticCurveTo(w-16,196,w-60,196);c.lineTo(170,196);c.lineTo(110,246);c.lineTo(120,196);c.lineTo(60,196);c.quadraticCurveTo(16,196,16,150);c.lineTo(16,80);c.quadraticCurveTo(16,30,60,30);c.closePath();c.fill();c.stroke();
  c.fillStyle='#1d2440';c.font='800 44px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(t,w/2,113,w-60);});}
/* place a film person: standing, walking (by distance), or sitting */
function mvFPose(D,x,z,yaw,walk,sit,yo){nutRest(D);D.g.position.set(x,mvFH(x,z)+(yo||0),z);D.g.rotation.set(0,yaw,0);if(walk>0){const ph=nutWalk(D,walk,.9,.5,1,0);nutSwing(D,ph,.35);}if(sit){D.lP.rotation.x=D.lM.rotation.x=-1.45;D.kP.rotation.x=D.kM.rotation.x=1.2;}}
/* everything in the film is a pure function of the film clock u */
function mvFilm(u,dt){const F=MV.W.F,cam_=F.cam,P=mvFP,Lk=mvFL,Li=F.lina,Pi=F.pip,Pb=F.peb,Br=F.bram;let sp=.45,ax=0;
  F.sled.visible=false;F.bubble.visible=false;Pb.g.visible=Br.g.visible=Li.g.visible=Pi.g.visible=true;Pb.g.scale.set(1,1,1);Pb.g.rotation.set(0,0,0);Pb.arms[0].rotation.set(0,0,0);Pb.arms[1].rotation.set(0,0,0);
  F.scA.visible=u<61.2;F.scB.visible=u>=61.2;
  const legs=(sp)=>{for(let i=0;i<4;i++)Br.legs[i].rotation.x=Math.sin(u*sp+(i===0||i===3?0:Math.PI))*.5;};for(let i=0;i<4;i++)Br.legs[i].rotation.x=0;
  F.titM.opacity=ss(1,3,u)-ss(7,8.8,u);F.endM.opacity=ss(74.5,77,u);F.auM.opacity=.85*ss(57,66,u);F.auT.offset.x=u*.01;
  if(u<9){Li.g.visible=Pi.g.visible=Pb.g.visible=Br.g.visible=false;const k=u/9;P.set(0,mvL(13,9,k),mvL(46,34,k));Lk.set(0,F.cy+8,-55);sp=.35;}
  else if(u<22){const lx=-4,lz=12;mvFPose(Li,lx,lz,.35,0);mvFPose(Pi,-2.3,11.4,-.2,0);Br.g.position.set(-6.8,mvFH(-6.8,10.2),10.2);Br.g.rotation.set(0,.6,0);
    const up=ss(10.4,12,u);Pb.g.position.set(-1.0,mvFH(-1,10.4)-1.3*(1-up),10.4);Pb.g.rotation.y=-.3;Pb.arms[1].rotation.z=up*(1.6+.4*Math.sin(u*7))*(u<17?1:0);
    if(u>12.2&&u<16.5){F.bubble.visible=true;F.bubM.map=F.bub[0];F.bubble.position.set(.1,mvFH(-1,10.4)+2.6,10.4);}
    nutArms(Li,.25+(u>12&&u<14?1.4:0),.15);nutArms(Pi,.2,.2+(u>12.5&&u<15?1.8:0));Li.head.rotation.y=-.35*up;Pi.head.rotation.y=-.2*up;
    const zc=ss(13,15,u)-ss(19,21,u);P.set(mvL(-2.6,-3.7,zc),mvL(2.4,1.6,zc)+mvFH(-3,18),mvL(19.5,14.6,zc));Lk.set(mvL(-2.6,-4,zc),mvL(1.2,.95,zc)+mvFH(-4,12),mvL(11,12,zc));sp=.75;}
  else if(u<36){const sx=-30+(u-22)*3.6,sz=4,sy=mvFH(sx,sz),pt=Math.atan2(mvFH(sx+1,sz)-mvFH(sx-1,sz),2);F.sled.visible=true;F.sled.position.set(sx,sy,sz);F.sled.rotation.set(0,Math.PI/2,0);F.sled.rotation.z=0;F.sled.rotateX(-pt);
    mvFPose(Li,sx+.25,sz,Math.PI/2,0,1,.12);mvFPose(Pi,sx+.75,sz,Math.PI/2,0,1,.12);Pb.g.position.set(sx-.5,sy+.15,sz);Pb.g.rotation.set(0,Math.PI/2,0);Pb.g.scale.setScalar(.75);
    const bx=sx+3.3;Br.g.position.set(bx,mvFH(bx,sz)+Math.abs(Math.sin(u*7))*.12,sz);Br.g.rotation.set(0,Math.PI/2,0);legs(14);nutArms(Li,1.3+.3*Math.sin(u*5),1.3+.3*Math.sin(u*5+1));nutArms(Pi,2.4,2.4);
    P.set(sx-1.5,sy+2.4,sz+9);Lk.set(sx+1.6,sy+.8,sz);sp=.95;}
  else if(u<44){const px=mvL(19,27.5,ss(36.2,40,u)),sq=ss(40,40.4,u)-ss(41.2,42.4,u)*.6;Pb.g.position.set(px,.22-sq*.12,2);Pb.g.rotation.y=Math.max(0,Math.min(u,40)-36.2)*5;Pb.g.scale.set(1+sq*.25,1-sq*.3,1+sq*.25);Pb.arms[0].rotation.z=Pb.arms[1].rotation.z=(u<40.2?1.2:.3);
    if(u>40.6&&u<43.6){F.bubble.visible=true;F.bubM.map=F.bub[2];F.bubble.position.set(27.5,2.6,2);}
    const lf=u>40.4?1:0;mvFPose(Li,22,7.6,Math.PI*.9,0,0,lf*Math.abs(Math.sin(u*6))*.08);mvFPose(Pi,23.6,7.9,Math.PI*1.05,0,0,lf*Math.abs(Math.sin(u*6+1))*.1);nutArms(Li,lf*2.3,lf*2.3);nutArms(Pi,lf*2.5,lf*2.5);
    Br.g.position.set(19.5,mvFH(19.5,8.5),8.5);Br.g.rotation.set(0,Math.PI*.85,0);P.set(24,2.6,12.5);Lk.set(24.5,.7,2.5);sp=.85;}
  else if(u<56){const k=ss(44,55,u),wz=-29-k*3.2,wd=(u-44)*1.1;mvFPose(Li,-1.1,wz,Math.PI,wd);mvFPose(Pi,.15,wz-.2,Math.PI,wd*1.1);Pb.g.position.set(1.4,mvFH(1.4,wz)+Math.abs(Math.sin(u*4))*.1,wz);Pb.g.rotation.y=Math.PI;Br.g.position.set(-2.8,mvFH(-2.8,wz-.6),wz-.6);Br.g.rotation.set(0,Math.PI,0);legs(4);
    const w=ss(47,48.5,u)-ss(52.5,54.5,u);ax=w;nutArms(Li,.3,.3+w*1.2,-w*.6,-w*.6);P.set(.2+Math.sin(u*1.3)*.12*w,mvFH(0,-23)+mvL(2.8,4.6,k),mvL(-22.5,-25,k));Lk.set(0,F.cy+mvL(3.5,6.5,k),-55);sp=.6-.25*w;}
  else{const wz=-33,v=u<68?0:1;mvFPose(Li,-1.1,wz,0,0,0,v*Math.abs(Math.sin(u*4))*.06);mvFPose(Pi,.15,wz-.15,-.3*(1-v),0,0,v*Math.abs(Math.sin(u*4+1))*.08);Pb.g.position.set(1.5,mvFH(1.5,wz)+v*Math.abs(Math.sin(u*4+2))*.12,wz-.2);Pb.g.rotation.y=-.2;Br.g.position.set(-2.9,mvFH(-2.9,wz-.8),wz-.8);Br.g.rotation.set(0,.5,0);
    const sh=(u>56.5&&u<61.5)?1:0;Pi.torso.rotation.z=sh*Math.sin(u*30)*.05;const give=ss(58.5,60,u)-ss(61.5,63,u);Li.g.rotation.y=-.8*give+(v?.0:0);nutArms(Li,.2+give*.4,.2+give*.4,-give*1.1,-give*1.1);
    if(u>62&&u<66.5){F.bubble.visible=true;F.bubM.map=F.bub[1];F.bubble.position.set(.9,mvFH(0,wz)+2.1,wz+.2);}
    if(v){nutArms(Li,2.4,2.4);nutArms(Pi,2.5,2.5);Pb.arms[0].rotation.z=Pb.arms[1].rotation.z=1.6+.3*Math.sin(u*5);}
    if(u<68){const lu=ss(63,66.5,u);P.set(-.4,mvFH(0,-28.5)+1.45+lu*.4,-28.6);Lk.set(-.3,mvFH(0,wz)+.95+lu*3.2,wz);sp=.7;}
    else{const k=ss(68,79,u);P.set(0,mvFH(0,-14)+mvL(2.0,3.4,k),mvL(-25,-15,k));Lk.set(0,F.cy+mvL(3.2,6.5,k),-55);sp=.55;}}
  F.bubble.quaternion.copy(cam_.quaternion);
  cam_.position.copy(P);cam_.position.x+=Math.sin(u*.4)*.05;cam_.lookAt(Lk);
  nutDotsUp(F.snow,u,.05+ax*.25,.6+ax*3.5);nutDotsUp(F.spark,u,0,.15);F.spark.material.opacity=.5+.4*ss(44,48,u);
  MV.spillT=sp*(ss(0,1.5,u)-ss(MVFILM-.5,MVFILM,u)*.6);}

/* ---------- 5. sound: our own little bus and our own tunes ---------- */
function mvBusG(){if(!AC)return null;if(!MV.bus){MV.bus=AC.createGain();MV.bus.gain.value=.8;MV.bus.connect(master);}return MV.bus;}
function mvQuiet(){return (window.__warp||1)>2;}
function mvTone(f,dur,type,vol,when,bell){const B=mvBusG();if(!B||mvQuiet())return;const t=AC.currentTime+(when||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);
  if(bell){g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0008,t+dur);}else{g.gain.linearRampToValueAtTime(vol,t+.05);g.gain.setValueAtTime(vol,t+dur*.6);g.gain.exponentialRampToValueAtTime(.0008,t+dur);}
  o.connect(g);g.connect(B);o.start(t);o.stop(t+dur+.05);}
function mvNoise(vol,dur,type,f,when,att){const B=mvBusG();if(!B||!noiseBuf||mvQuiet())return;const t=AC.currentTime+(when||0),n=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;fl.type=type;fl.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+(att||.01));g.gain.setValueAtTime(vol,t+Math.max(att||.01,dur*.55));g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(fl);fl.connect(g);g.connect(B);n.start(t,Math.random()*.5);n.stop(t+dur+.05);}
function mvClapS(n,v){for(let i=0;i<n;i++)mvNoise(v*(.6+Math.random()*.4),.07,'bandpass',1500+Math.random()*1500,i*.09+Math.random()*.03);}
function mvGiggle(){[0,.13,.26,.39].forEach((w,i)=>{mvTone(760+i*60,.1,'sine',.05,w);mvTone(980+i*60,.08,'sine',.03,w+.05);});}
function mvRumble(){mvNoise(.3,5.5,'lowpass',170,0,1.2);[0,1.4,2.8].forEach(w=>{mvTone(55,.9,'sine',.22,w+.3,1);mvTone(41,1.2,'sine',.15,w+.35,1);});mvNoise(.1,4,'bandpass',900,.6,1.5);}
function mvSeqP(s){const sem={C:0,D:2,E:4,F:5,G:7,A:9,B:11},a=s.trim().split(/\s+/),o=new Float32Array(a.length*2);a.forEach((q,i)=>{const p=q.split(':'),n=p[0];let f=0;if(n!=='R'){const sh=n[1]==='#'?1:n[1]==='b'?-1:0,oc=+n[n.length-1];f=440*Math.pow(2,(12*(oc+1)+sem[n[0]]+sh-69)/12);}o[i*2]=f;o[i*2+1]=+p[1];});return o;}
/* tunes written for this outing (not after any film): a slow snowy waltz, a bouncy sled tune, a sparkly castle arpeggio, a lobby tune */
const MVMUS={};
function mvMusB(){if(MVMUS.snow)return;
  MVMUS.snow={b:.46,type:'triangle',vol:.06,seq:mvSeqP('A4:1 D5:1 E5:1 F#5:2 E5:1 D5:2 B4:1 A4:3 G4:1 B4:1 D5:1 E5:2 D5:1 C#5:3 R:3 A4:1 D5:1 E5:1 F#5:2 A5:1 G5:2 F#5:1 E5:3 D5:1 E5:1 F#5:1 E5:2 C#5:1 D5:3 R:3')};
  MVMUS.snowB={b:.46,type:'sine',vol:.05,seq:mvSeqP('D3:3 A2:3 G2:3 D3:3 G2:3 E3:3 A2:3 A2:3 D3:3 B2:3 G2:3 A2:3 G2:3 A2:3 D3:6')};
  MVMUS.sled={b:.22,type:'triangle',vol:.055,seq:mvSeqP('D5:1 F#5:1 A5:1 F#5:1 G5:1 E5:1 C#5:1 E5:1 D5:1 F#5:1 B5:1 A5:1 G5:2 F#5:2 E5:1 G5:1 B5:1 G5:1 A5:1 F#5:1 D5:1 F#5:1 E5:1 C#5:1 A4:1 C#5:1 D5:4')};
  MVMUS.sledB={b:.22,type:'sine',vol:.05,seq:mvSeqP('D3:2 A3:2 D3:2 A3:2 G2:2 D3:2 A2:2 E3:2 G2:2 D3:2 A2:2 E3:2 D3:4 D3:4')};
  MVMUS.castle={b:.2,type:'sine',vol:.06,bell:1,seq:mvSeqP('D5:1 A5:1 F#6:1 A5:1 G5:1 D6:1 B6:1 D6:1 F#5:1 C#6:1 A6:1 C#6:1 E5:1 B5:1 G6:1 B5:1')};
  MVMUS.lobby={b:.4,type:'sine',vol:.035,bell:1,seq:mvSeqP('G5:1 B5:1 D6:2 C6:1 A5:1 F#5:2 G5:1 B5:1 E6:2 D6:1 B5:1 G5:2 R:2')};
  MVMUS.lobbyB={b:.4,type:'sine',vol:.03,seq:mvSeqP('G3:4 D3:4 C3:4 D3:4 G3:4 R:2')};}
function mvPlay(a,b){mvMusB();[a,b].forEach((k,i)=>{const r=MV.trk[i];r.m=k?MVMUS[k]:null;r.i=0;r.next=AC?AC.currentTime+.08:0;});}
function mvMusic(){if(!AC||!MV.bus)return;const now=AC.currentTime;for(let k=0;k<2;k++){const r=MV.trk[k],m=r.m;if(!m)continue;if(r.next<now-.5)r.next=now+.05;let g=0;
  while(r.next<now+.25&&g++<16){const f=m.seq[r.i*2],d=m.seq[r.i*2+1]*m.b;if(f>0)mvTone(f,m.bell?Math.max(.5,d*1.8):d*.95,m.type,m.vol*(MV.film?1.4:1),r.next-now,m.bell);r.next+=d;if(++r.i>=m.seq.length/2)r.i=0;}}}

/* ---------- 6. HUD (made here, so index.html is untouched) ---------- */
function mvHud(){if($('mvHud'))return;const st=document.createElement('style');st.textContent=
  '#mvHud{position:fixed;inset:0;pointer-events:none;z-index:4}#mvHud.hide{display:none}'+
  '#mvcap{position:fixed;left:16px;bottom:16px;display:flex;align-items:center;gap:10px;padding:6px 20px 6px 12px;border-radius:24px;background:rgba(255,255,255,.9);border:1px solid rgba(255,255,255,.7);box-shadow:0 8px 22px rgba(0,0,0,.45);transition:opacity .5s;opacity:0;max-width:calc(100% - 92px);width:max-content;box-sizing:border-box;pointer-events:none;margin-left:58px}'+
  '#mvHud.b1 #mvcap{max-width:calc(100% - 210px)}#mvHud.b2 #mvcap{max-width:calc(100% - 320px)}#mvHud.b3 #mvcap{max-width:calc(100% - 430px)}'+
  '#mvcap span{font-size:32px;line-height:1}#mvcap b{font-size:clamp(18px,3.2vw,28px);font-weight:800;color:#1d2440;line-height:1.08}'+
  '#mvcap .num{display:inline-flex;align-items:center;justify-content:center;width:1.2em;height:1.2em;border-radius:50%;background:#ffd23f;color:#1d2440;font-style:normal;font-weight:800;font-size:28px}'+
  '#mvbtns{position:fixed;right:14px;bottom:14px;display:flex;gap:10px;pointer-events:none}'+
  '#mvbtns button{pointer-events:auto;width:100px;height:100px;border-radius:50%;border:4px solid #fff;background:#ffd23f;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;font:inherit;box-shadow:0 6px 0 #0004,0 10px 18px #0004;touch-action:manipulation;-webkit-tap-highlight-color:transparent}'+
  '#mvbtns button i{font-style:normal;font-size:42px;line-height:1}#mvbtns button u{text-decoration:none;font-size:14px;font-weight:800;color:#1d2440;line-height:1.05;margin-top:3px;max-width:90px}#mvbtns button:active{transform:translateY(4px)}#mvbtns button.pulse:active{transform:none}'+
  '#mvskip{left:12px;bottom:12px;width:46px;height:46px;font-size:20px;opacity:.72;pointer-events:auto;border:0;padding:0}'+
  '#mvtix{position:fixed;top:14px;left:50%;transform:translateX(-50%) rotate(-2deg);padding:6px 18px;border-radius:10px;background:linear-gradient(#fff3b0,#ffc928);border:3px dashed #b3261f;font-weight:800;font-size:20px;color:#5a1a1a;box-shadow:0 6px 16px #0006;transition:opacity .5s;opacity:0;white-space:nowrap}'+
  '#mvbig{position:fixed;left:50%;top:34%;transform:translate(-50%,-50%);width:120px;height:120px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#ffe27a 60%,#ffb52e);display:flex;align-items:center;justify-content:center;font-size:66px;font-weight:800;color:#1d2440;box-shadow:0 0 0 8px rgba(255,255,255,.35),0 10px 30px #0008;opacity:0;transition:opacity .4s}'+
  '@media (orientation:portrait){#mvcap{left:50%;transform:translateX(-50%);margin-left:0;bottom:138px;max-width:calc(100% - 24px)!important}#mvbtns{right:auto;left:50%;transform:translateX(-50%);bottom:22px}#mvtix{top:78px}#mvbig{top:30%}}'+
  '@media (orientation:landscape) and (max-height:430px){#mvbtns button{width:86px;height:86px}#mvbtns button i{font-size:36px}#mvbtns button u{font-size:12px}#mvcap{bottom:12px}#mvcap b{font-size:20px}#mvcap span{font-size:26px}#mvcap .num{font-size:22px}'+
    '#mvHud.b1 #mvcap{max-width:calc(100% - 180px)}#mvHud.b2 #mvcap{max-width:calc(100% - 276px)}#mvHud.b3 #mvcap{max-width:calc(100% - 372px)}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='mvHud';h.className='hide';
  h.innerHTML='<div id="mvtix">🎟️ ROW 3 · SEAT 5</div><div id="mvbig"></div><div id="mvcap"></div><div id="mvbtns"></div><button class="rb" id="mvskip" aria-label="Skip to the next part">⏭</button>';document.body.appendChild(h);
  $('mvbtns').onclick=e=>{const b=e.target.closest('button');if(!b||!MV.on)return;audioInit();const f=MV.btnF;if(f)f(+b.dataset.i);};
  $('mvskip').onclick=()=>{audioInit();mvSkip();};}
/* list of [emoji, word, colour] ; cb(index) */
function mvBtns(list,cb,pulse){MV.btnF=list?cb:null;const k=list?list.map(q=>q[0]+q[1]).join('|')+(pulse===false?'0':'1'):'';if(k===MV.btnK)return;MV.btnK=k;const e=$('mvbtns'),h=$('mvHud');
  h.classList.remove('b1','b2','b3');if(!list){e.innerHTML='';return;}h.classList.add('b'+list.length);
  e.innerHTML=list.map((q,i)=>'<button data-i="'+i+'" class="'+(pulse===false?'':'pulse')+'" style="background:'+(q[2]||'#ffd23f')+'" aria-label="'+q[1]+'"><i>'+q[0]+'</i><u>'+q[1]+'</u></button>').join('');}
function mvCapNow(e,w,ms){const b=$('mvcap');if(!b||!MV.on)return;b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;clearTimeout(MV.capT);MV.capT=setTimeout(()=>{b.style.opacity=0;},ms||3800);}
const mvCap=capQueue(mvCapNow,2100);
function mvCapOff(){mvCap.flush();clearTimeout(MV.capT);const b=$('mvcap');if(b)b.style.opacity=0;}
function mvCue(k,now){const q=MVSAY[k];if(!q||!MV.on)return 0;if(q[1]){if(now){mvCap.flush();mvCapNow(q[0],q[1],2800);}else mvCap(q[0],q[1],4200);}if(q[2])say(q[2]);return q[2]?.7+q[2].split(/\s+/).length*.34:1.2;}
function mvTix(on){const e=$('mvtix');if(e)e.style.opacity=on?1:0;}
function mvBig(t){const e=$('mvbig');if(!e)return;if(t){e.textContent=t;e.style.opacity=1;}else e.style.opacity=0;}

/* ---------- 7. the step runner ---------- */
const mvW=s=>u=>u>=s;
const mvDo=fn=>()=>{fn();return true;};
const mvU=(fn,mx)=>u=>fn()||u>=(mx||20);
function mvS(k){let on=false,est=0;return u=>{if(!on){on=true;est=mvCue(typeof k==='function'?k():k);}return (u>=est*.85&&!talking())||u>=est*1.6+.8;};}
function mvTap(list,mx,fn){let on=false,done=false;return u=>{if(!on){on=true;mvBtns(list,i=>{if(done)return;done=true;mvBtns(null);fn(i);});}if(done)return true;if(u>=mx){done=true;mvBtns(null);fn(-1);return true;}return false;};}
function mvFree(list,dur,fn){let on=false;return u=>{if(!on){on=true;mvBtns(list,fn,false);}if(u>=dur){mvBtns(null);return true;}return false;};}
function mvCount(n,pre,onN){let c=0,last=0,on=false,cu=0,tap=false;return u=>{cu=u;if(!on){on=true;last=u;mvBtns([['👆','Count']],()=>{if(c<n&&cu-last>.4)tap=true;},false);}
  if(c<n&&(tap||u-last>=2.1)){tap=false;c++;last=u;onN(c);mvCue(pre+c,true);snd.chime&&mvTone(660+c*110,.25,'sine',.06,0,1);if(c>=n)mvBtns(null);}return c>=n&&u-last>=1.5;};}
const mvSh=(n,cut)=>()=>{MV.shot=n;if(cut){MV.snap=true;if(typeof camDip==='function')camDip();}return true;};
function mvSec(s){MV.sec=s;const W=MV.W;W.lob.visible=s===0;W.hall.visible=s===1;}
function mvReset(){const W=MV.W;MVPPL.forEach(P=>{P.rt=null;P.onEnd=null;P.wk=0;P.sit=P.sitT=0;P.sz0=P.sz1=0;P.arm='';P.look=P.lookT=0;P.face=null;P.tuck=0;for(const k in P.props)P.props[k].visible=false;});
  MV.statue=false;mvBig('');mvTix(false);W.bar.visible=W.ball.visible=false;W.pglowM.opacity=0;MV.pg=false;}
function mvSitNow(P,x,yawF,instant){P.rt=null;P.x=x;P.z=MVWZ+.25;P.yaw=Math.PI;P.face=Math.PI;P.sz0=0;P.sz1=.55;P.sitT=1;if(instant)P.sit=1;}
function mvHallSeated(){const W=MV.W;[[W.mom,MVSX(6)],[W.kid,MVSX(5)],[W.dad,MVSX(4)]].forEach(q=>{W.hall.add(q[0].D.g);mvSitNow(q[0],q[1],0,true);});W.kseat.rotation.x=0;
  [W.ra,W.rb].forEach((P,i)=>{mvSitNow(P,MVSX(1+i),0,true);});}
/* the five parts: lobby, find the seats, before the movie, the movie, the end */
const MVP=[
  {k:'lobby',set(){const W=MV.W;mvSec(0);mvReset();[W.kid,W.mom,W.dad].forEach(P=>W.lob.add(P.D.g));
      mvTele(W.dad,-.7,7.2,Math.PI);mvTele(W.kid,0,7.3,Math.PI);mvTele(W.mom,.7,7.2,Math.PI);W.kid.arm='hold';W.dad.arm='holdL';W.mom.arm='holdR';
      mvTele(W.qa,-7.7,1.5,-Math.PI/2);mvTele(W.qb,-6.8,1.5,-Math.PI/2);mvTele(W.teller,-9.25,1.5,Math.PI/2);mvTele(W.server,-1.6,-6.5,0);mvTele(W.usher,6.9,-3.6,-.9);
      MV.houseT=MV.house=1;mvPlay('lobby','lobbyB');},
    steps:()=>{const W=MV.W,K=W.kid,Mo=W.mom,Da=W.dad;return [mvSh('lwide',true),mvDo(()=>{mvRoute(Da,[[-1.2,4],[-5.9,1.5]],1.05,-Math.PI/2);mvRoute(K,[[-.4,4],[-5.2,2.15]],1.05,-Math.PI/2);mvRoute(Mo,[[.3,4],[-4.9,1.1]],1.05,-Math.PI/2);}),mvS('hi'),
      mvSh('posters'),mvDo(()=>{K.lookT=1.2;}),mvS('post'),mvTap([['❄️','Snowy one','#9fd8ff']],9,()=>{MV.pg=true;snd.chime();}),mvDo(()=>{MV.pg=true;}),mvS('post2'),mvDo(()=>{K.lookT=0;}),
      mvU(()=>mvAt(Da)&&mvAt(K),8),mvSh('queue'),mvS('line'),mvDo(()=>{mvRoute(W.qa,[[-6.5,-.6],[-3.0,-3.9]],1.0,Math.PI);}),mvW(1.0),mvDo(()=>{mvRoute(W.qb,[[-7.7,1.5]],.9,-Math.PI/2);mvRoute(Da,[[-6.8,1.5]],.9,-Math.PI/2);mvRoute(K,[[-6.2,2.1]],.9,-Math.PI/2);mvRoute(Mo,[[-5.9,1.0]],.9,-Math.PI/2);}),
      mvW(2.6),mvDo(()=>{mvRoute(W.qb,[[-6.6,-.6],[4.6,1.2],[8.2,1.4]],1.0,Math.PI/2);}),mvW(.6),mvDo(()=>{mvRoute(Da,[[-7.7,1.5]],.9,-Math.PI/2);mvRoute(K,[[-7.25,2.15]],.9,-Math.PI/2);mvRoute(Mo,[[-6.9,.95]],.9,-Math.PI/2);K.arm='';Da.arm='';Mo.arm='';}),
      mvS('turn'),mvSh('box'),mvS('buy'),mvDo(()=>{W.teller.arm='give';W.teller.props.ticket.visible=true;}),mvW(1.2),mvDo(()=>{W.teller.props.ticket.visible=false;W.teller.arm='';Da.props.ticket.visible=true;Da.arm='give';}),mvS('buy2'),
      mvDo(()=>{Da.face=.4;K.face=-2.0;}),mvW(.8),mvDo(()=>{Da.props.ticket.visible=false;K.props.ticket.visible=true;K.arm='tkt';Da.arm='';}),mvS('hold'),
      mvDo(()=>{mvRoute(K,[[-5.6,-1.5],[-1.6,-4.7]],1.0,Math.PI);mvRoute(Mo,[[-5.2,-1.7],[-2.3,-4.6]],1.0,Math.PI);mvRoute(Da,[[-5.0,-1.0],[-3.3,-4.0]],.95,Math.PI*.85);}),mvSh('snack'),mvU(()=>mvAt(K)&&mvAt(Mo),9),mvS('snack'),
      mvTap([['🍿','Popcorn','#ffd23f'],['🥤','Drink','#8fd0ff'],['🍬','Treat','#ff9fc4']],12,i=>{MV.snack=['pop','drink','treat'][i<0?0:i];}),mvS(()=>MV.snack),
      mvU(()=>mvAt(K)&&mvAt(Mo),6),mvS('please'),mvTap([['🙏','Please']],8,()=>{}),mvS('please2'),
      mvDo(()=>{W.server.props[MV.snack].visible=true;W.server.arm='give';}),mvW(1.0),mvDo(()=>{W.server.props[MV.snack].visible=false;W.server.arm='';K.props[MV.snack].visible=true;K.arm='carry';if(MV.snack==='pop')[0,.15,.3].forEach(w=>mvNoise(.05,.05,'highpass',2500,w));}),mvS('here'),
      mvS('thank'),mvTap([['💛','Thank you']],8,()=>{}),mvS('thank2'),
      mvDo(()=>{mvRoute(Da,[[1.5,-1.6],[4.4,-1.4]],1.0,-2.3);mvRoute(K,[[1.0,-2.6],[5.6,-2.55]],1.0,-2.3);mvRoute(Mo,[[.6,-1.0],[5.0,-.9]],1.0,-2.3);}),mvSh('usherW'),mvU(()=>mvAt(K),14),mvSh('usher'),
      mvS('usher'),mvTap([['🎫','Ticket','#ffd23f']],9,()=>{}),mvDo(()=>{K.arm='give';W.usher.arm='give';}),mvW(.7),mvDo(()=>{K.props.ticket.visible=false;W.usher.props.ticket.visible=true;mvNoise(.12,.12,'highpass',3000);K.arm='carry';}),mvS('usher2'),
      mvDo(()=>{W.usher.props.ticket.visible=false;W.usher.arm='point';mvRoute(Da,[[8.0,-4.7],[11.4,-5.0]],1.05);mvRoute(K,[[8.0,-5.2],[11.4,-5.4]],1.05);mvRoute(Mo,[[7.9,-5.6],[11.4,-5.8]],1.05);}),mvSh('hallway'),mvS('walk'),mvW(1.0)];}},
  {k:'seats',set(){const W=MV.W;mvSec(1);mvReset();[W.kid,W.mom,W.dad].forEach(P=>W.hall.add(P.D.g));MV.houseT=MV.house=1;mvScreen('welcome');
      mvTele(W.mom,7.0,3.2,-Math.PI/2);mvTele(W.kid,7.0,3.8,-Math.PI/2);mvTele(W.dad,7.0,4.4,-Math.PI/2);W.kid.props[MV.snack].visible=true;W.kid.arm='carry';W.kseat.rotation.x=1.35;
      [W.ra,W.rb].forEach((P,i)=>{mvSitNow(P,MVSX(1+i),0,true);P.tuck=0;});mvPlay('lobby','lobbyB');},
    steps:()=>{const W=MV.W,K=W.kid,Mo=W.mom,Da=W.dad;return [mvSh('hwide',true),mvW(.3),mvS('big'),mvDo(()=>mvTix(true)),mvS('tix'),
      mvDo(()=>{mvRoute(Mo,[[5.95,4.2],[5.95,MVWZ]],.85,Math.PI*1.5);mvRoute(K,[[5.95,4.4],[5.95,4.6]],.85);mvRoute(Da,[[6.3,4.0],[6.3,4.2]],.85);}),mvSh('aisle'),mvS('steps'),
      mvDo(()=>{mvRoute(K,[[5.95,MVWZ-.6]],.8,0);mvRoute(Da,[[6.2,MVWZ-1.2]],.8,0);}),mvSh('rows'),mvS('rows'),mvCount(3,'r',c=>{MV.marker='r'+c;}),mvDo(()=>{MV.marker='';}),
      mvS('seats'),mvCount(5,'s',c=>{MV.marker='s'+c;}),mvW(.4),mvDo(()=>{MV.marker='';}),
      mvSh('row'),mvS('excuse'),mvTap([['🙇','Excuse me','#ffd0a0']],9,()=>{}),mvS('excuse2'),mvDo(()=>{W.ra.tuck=1;W.rb.tuck=1;W.ra.sz1=W.rb.sz1=.62;}),mvS('knees'),
      mvDo(()=>{mvRoute(Mo,[[MVSX(6),MVWZ]],.7,Math.PI);mvRoute(K,[[5.6,MVWZ],[MVSX(5),MVWZ]],.7,Math.PI);mvRoute(Da,[[5.95,MVWZ],[MVSX(4),MVWZ]],.7,Math.PI);}),mvU(()=>mvAt(K)&&mvAt(Da)&&mvAt(Mo),16),
      mvDo(()=>{W.ra.tuck=W.rb.tuck=0;W.ra.sz1=W.rb.sz1=.55;}),mvSh('fold'),mvS('fold'),mvTap([['💺','Push down','#ff9a8a']],8,()=>{}),mvDo(()=>{MV.fold=1;mvTone(130,.25,'sine',.14,.25,1);mvNoise(.08,.12,'lowpass',500,.25);}),mvW(.9),
      mvDo(()=>{mvSitNow(Mo,MVSX(6));mvSitNow(K,MVSX(5));mvSitNow(Da,MVSX(4));K.arm='lap';mvTix(false);}),mvSh('seat'),mvS('sit'),mvW(.6)];}},
  {k:'before',set(snap){const W=MV.W;mvSec(1);if(snap){mvReset();mvHallSeated();W.kid.props[MV.snack].visible=true;W.kid.arm='lap';}MV.houseT=1;mvScreen('welcome');mvPlay();},
    steps:()=>{const W=MV.W,K=W.kid;return [mvSh('seatWide'),mvDo(()=>{MV.houseT=0;}),mvS('dim'),mvW(1.5),mvSh('screen'),mvDo(()=>mvScreen('rule',0)),mvS('rules'),
      mvDo(()=>mvScreen('rule',1)),mvS('ru1'),mvW(.6),mvDo(()=>mvScreen('rule',2)),mvS('ru2'),mvW(.6),mvDo(()=>mvScreen('rule',3)),mvS('ru3'),mvW(.6),mvDo(()=>mvScreen('rule',4)),mvS('ru4'),mvW(.6),mvDo(()=>mvScreen('rule',5)),mvS('ru5'),mvW(.8),
      mvSh('kid'),mvDo(()=>{MV.kidLT=1;}),mvS('wh'),mvTap([['🤫','Shh','#c9b8ff']],9,()=>{}),mvDo(()=>{mvNoise(.08,.9,'highpass',3200,0,.15);K.arm='mouth';W.mom.lookT=-.5;}),mvS('wh2'),mvDo(()=>{K.arm='lap';W.mom.lookT=0;}),mvS('wh3'),
      mvS('st'),mvTap([['🗿','Freeze!','#b8e0ff']],9,()=>{}),mvDo(()=>{MV.statue=true;K.arm='lap';}),mvS('st2'),
      ...[5,4,3,2,1].map(n=>u=>{if(u===0)mvBig(String(n));if(u<.05)mvTone(520+(5-n)*90,.3,'sine',.06,0,1);return u>=1.05;}),mvDo(()=>{mvBig('');MV.statue=false;snd.chime();}),mvS('st3'),mvDo(()=>{MV.kidLT=0;}),
      mvSh('screen'),mvS('start'),mvW(.4)];}},
  {k:'movie',set(snap){const W=MV.W;mvSec(1);if(snap){mvReset();mvHallSeated();W.kid.props[MV.snack].visible=true;W.kid.arm='lap';MV.house=0;}MV.houseT=0;MV.ft=0;MV.film=true;mvScreen('film');mvPlay('snow','snowB');MV.mcue=0;},
    steps:()=>{const W=MV.W,K=W.kid;return [mvSh('screen'),mvU(()=>MV.ft>=4.5,10),mvS('m1'),mvU(()=>MV.ft>=13.6,20),mvS('q1'),
      mvTap([['🔴','Red','#ff6a6a'],['🔵','Blue','#7fb0ff'],['🟡','Yellow','#ffe26a']],9,i=>{MV.qa=i;K.lookT=-.35;mvNoise(.05,.6,'highpass',3200,0,.1);}),mvS(()=>MV.qa===0?'q1y':'q1n'),mvDo(()=>{K.lookT=0;}),
      mvU(()=>MV.ft>=37.6,40),mvS('laugh'),mvTap([['🤭','Giggle','#ffe08a']],7,i=>{if(i>=0){mvGiggle();K.arm='mouth';MV.giggleT=MV.t;}}),mvW(1.2),mvDo(()=>{K.arm='lap';}),
      mvU(()=>MV.ft>=46.4,30),mvS('loud'),mvTap([['🙉','Cover ears','#c9b8ff'],['🤝','Hold hand','#ffd0a0']],8,i=>{K.arm=i===1?'hand':'ears';if(i===1)W.mom.arm='holdR';}),mvSh('kidDark'),mvDo(()=>{MV.kidLT=1;}),mvS('ok'),
      mvU(()=>MV.ft>=55,12),mvDo(()=>{K.arm='lap';W.mom.arm='';MV.kidLT=0;}),mvSh('screen'),mvU(()=>MV.ft>=61.4,20),mvS('kind'),mvU(()=>MV.ft>=MVFILM,30)];}},
  {k:'end',set(snap){const W=MV.W;mvSec(1);if(snap){mvReset();mvHallSeated();W.kid.props[MV.snack].visible=true;W.kid.arm='lap';MV.house=0;}MV.houseT=0;MV.film=false;MV.ft=-1;mvScreen('credits');mvPlay('snow','snowB');},
    steps:()=>{const W=MV.W,K=W.kid,Mo=W.mom,Da=W.dad;return [mvSh('screen'),mvS('end'),mvW(2),mvDo(()=>{MV.houseT=1;}),mvS('up'),mvSh('seat'),
      mvS('clap'),mvFree([['👏','Clap!','#ffd23f']],6,()=>{MV.clapT=MV.t;mvClapS(6,.18);}),mvDo(()=>{K.arm='lap';mvPlay();}),
      mvS('trash'),mvTap([['🗑️','Pick up','#b8f0c0']],8,()=>{}),mvDo(()=>{for(const k of ['pop','drink','treat'])K.props[k].visible=false;K.props.trash.visible=true;K.arm='carry';mvNoise(.06,.15,'bandpass',1200);}),mvW(.6),
      mvDo(()=>{[Mo,K,Da].forEach(P=>{P.sitT=0;});}),mvW(1.0),mvSh('leave'),mvS('out'),
      mvDo(()=>{[Mo,K,Da].forEach(P=>{P.sz1=P.sz0=0;});mvRoute(Da,[[5.95,MVWZ],[5.95,4.6],[6.0,3.1]],.8);mvRoute(K,[[5.6,MVWZ],[5.95,MVWZ-.4],[5.95,4.6],[6.2,2.95]],.8,Math.PI/2);mvRoute(Mo,[[5.5,MVWZ],[5.95,MVWZ+.2],[5.95,5.4],[5.75,3.6]],.8);}),
      mvU(()=>mvAt(K),30),mvSh('exit'),mvS('bin'),mvTap([['🗑️','Throw away','#b8f0c0']],8,()=>{}),mvDo(()=>{K.arm='give';}),mvW(.5),mvDo(()=>{K.props.trash.visible=false;K.arm='';mvTone(110,.2,'sine',.12,0,1);mvNoise(.06,.2,'lowpass',600);}),mvS('bin2'),
      mvS('like'),mvTap([['🦌','Bramble','#f0e2c8'],['⛄','Pebble','#cfe8ff'],['🏰','Castle','#b8d8ff']],10,i=>{MV.like=['lk1','lk2','lk3'][i<0?2:i];}),mvS(()=>MV.like),mvW(.4)];}}];
function mvGo(i,snap){MV.pi=i;mvBtns(null);const B=MVP[i];if(snap){mvCapOff();try{speechSynthesis.cancel();}catch(e){}MV.snap=true;if(typeof camDip==='function')camDip();}
  MV.fold=0;B.set(!!snap);MV.steps=B.steps();MV.si=0;MV.su=0;}
function mvRun(dt){if(!MV.steps||MV.fin)return;let g=0;while(MV.si<MV.steps.length&&g++<40){if(MV.steps[MV.si](MV.su,dt)){MV.si++;MV.su=0;}else{MV.su+=dt;return;}}
  if(MV.si>=MV.steps.length){if(MV.pi<MVP.length-1)mvGo(MV.pi+1,MVP[MV.pi+1].k==='seats');else mvFinish();}}
function mvSkip(){if(!MV.on||MV.fin)return;if(MV.pi>=MVP.length-1){mvFinish();return;}mvGo(MV.pi+1,true);}
function mvFinish(){if(MV.fin)return;MV.fin=true;MV.steps=null;mvBtns(null);const id=MV.id;addStar(3);snd.chime();mvCap.flush();const q=MVSAY.bye;mvCapNow(q[0],q[1],7500);say(q[2]);MV.spk=MV.t;
  setTimeout(()=>{if(MV.on&&MV.id===id&&mode==='movie')setMode('menu');},8000);}

/* ---------- 8. the screen picture ---------- */
const MVRULE=[['📋','Movie Theatre Rules','#ffd23f'],['🤫','Quiet voices','#c9b8ff'],['📵','Phones away','#8fd0ff'],['👟','Feet off the seats','#ffb07a'],['💺','Stay in your seat','#ff8fb8'],['👂','Whisper to Mom or Dad','#9cff9a']];
function mvScreen(k,i){const W=MV.W;const key=k+(i==null?'':i);if(key===MV.scr&&k!=='film')return;MV.scr=key;W.filmScr.visible=k==='film';W.scr.visible=k!=='film';
  if(k==='credits'){W.scrM.map=W.credT;W.credT.offset.y=.66;MV.cred=0;W.scrM.needsUpdate=true;return;}MV.cred=-1;if(k==='film')return;
  if(W.scrM.map!==W.scrT){W.scrM.map=W.scrT;W.scrM.needsUpdate=true;}const c=W.scrC.getContext('2d'),w=1024,h=512;c.textAlign='center';c.textBaseline='middle';
  if(k==='welcome'){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1a1440');g.addColorStop(1,'#3a2470');c.fillStyle=g;c.fillRect(0,0,w,h);c.font='120px sans-serif';c.fillText('🍿',w/2,h*.3);c.fillStyle='#ffe08a';c.font='800 62px Georgia,serif';c.fillText('Welcome to Theatre 3',w/2,h*.6);c.fillStyle='#cfd8ff';c.font='600 36px Georgia,serif';c.fillText('The Snow Castle starts soon',w/2,h*.78);}
  if(k==='rule'){const q=MVRULE[i];c.fillStyle='#10102a';c.fillRect(0,0,w,h);c.fillStyle=q[2];c.fillRect(0,0,w,14);c.fillRect(0,h-14,w,14);c.font='150px sans-serif';c.fillText(q[0],w/2,h*.36);c.fillStyle='#ffffff';c.font='800 72px Arial,sans-serif';c.fillText(q[1],w/2,h*.74);
    if(i>0){c.fillStyle='#ffffff55';for(let j=1;j<=5;j++){c.fillStyle=j===i?'#ffe08a':'#ffffff44';c.beginPath();c.arc(w/2+(j-3)*34,h*.9,9,0,7);c.fill();}}}
  W.scrT.needsUpdate=true;}

/* ---------- 9. the camera: each shot a target; the camera eases to it (cuts go through black) ---------- */
const MVC={p:new V3(),l:new V3(),P:new V3(),L:new V3()};
function mvShot(n,P,L){const tl=innerWidth<innerHeight,X=MVLX,K=MV.W.kid,h3=MVH(3),z3=MVR(3);let pull=tl?1.4:1;
  switch(n){
  case 'lwide':if(tl){P.set(X+3.6,3.2,7.2);L.set(X-2.2,.9,2.2);}else{P.set(X+.6,3.3,7.6);L.set(X-1.8,.9,-2.6);}break;
  case 'posters':P.set(X+5.2,1.75,4.4);L.set(X+10,1.9,2.3);pull=tl?1.15:1;break;
  case 'queue':P.set(X-2.4,2.0,6.6);L.set(X-6.9,1.1,1.3);break;
  case 'box':P.set(X-5.3,1.65,4.0);L.set(X-8.0,1.1,1.5);break;
  case 'snack':P.set(X-.2,1.9,-.6);L.set(X-2.0,1.05,-5.4);break;
  case 'usherW':P.set(X+2.0,2.4,2.2);L.set(X+K.x-X,1.0,K.z);break;
  case 'usher':P.set(X+3.6,1.65,-4.7);L.set(X+6.2,1.0,-2.7);break;
  case 'hallway':P.set(X+5.0,2.0,1.0);L.set(X+10.5,1.0,-5.0);break;
  case 'hwide':P.set(-5.6,2.8,2.4);L.set(2.5,1.4,10);break;
  case 'aisle':P.set(3.6,2.0,2.6);L.set(5.9,mvFloorY(5.95,K.z)+.8,K.z+1.2);break;
  case 'rows':P.set(7.0,2.6,4.6);L.set(3.4,1.0,8.2);break;
  case 'row':P.set(6.55,h3+2.1,6.0);L.set(3.0,h3+.6,8.6);break;
  case 'fold':P.set(MVSX(5)+.2,h3+1.9,z3-1.9);L.set(MVSX(5),h3+.5,z3+.2);break;
  case 'seat':P.set(MVSX(5)+.15,h3+1.3,z3-1.28);L.set(MVSX(5)+.05,h3+.85,z3+.2);pull=tl?1.25:1;break;
  case 'seatWide':P.set(MVSX(5)+2.2,h3+2.6,z3-3.2);L.set(MVSX(5),h3+.8,z3);break;
  case 'kid':case 'kidDark':P.set(MVSX(5)-.75,h3+1.25,z3-1.1);L.set(MVSX(5)+.1,h3+.9,z3+.15);pull=tl?1.2:1;break;
  case 'screen':if(tl){P.set(1.0,MVH(8)+1.85,15.8);L.set(.4,4.0,.3);}else{P.set(2.2,MVH(4)+1.12,MVR(4)+.05);L.set(.9,3.7,.3);}pull=1;break;
  case 'leave':P.set(7.0,3.0,4.6);L.set(4.0,1.4,8.4);break;
  case 'exit':P.set(3.0,1.8,1.4);L.set(6.3,.9,3.0);break;
  default:P.set(0,3,12);L.set(0,3,0);}
  if(pull!==1){mvV.subVectors(P,L).multiplyScalar(pull);P.copy(L).add(mvV);}
  /* never outside the room */if(MV.sec===0){P.x=clamp(P.x,X-9.5,X+9.5);P.z=clamp(P.z,-7.5,7.6);P.y=clamp(P.y,.8,4.1);}else{P.x=clamp(P.x,-6.9,6.9);P.z=clamp(P.z,.8,16.0);P.y=clamp(P.y,mvFloorY(P.x,P.z)+.7,8.4);}}
function mvCam(dt){mvShot(MV.shot,MVC.P,MVC.L);if(MV.snap){MVC.p.copy(MVC.P);MVC.l.copy(MVC.L);MV.snap=false;}else{const k=1-Math.exp(-dt*2.1);MVC.p.lerp(MVC.P,k);MVC.l.lerp(MVC.L,Math.min(1,k*1.4));}
  cam.position.copy(MVC.p);cam.up.set(0,1,0);cam.lookAt(MVC.l);}

/* ---------- 10. build, every frame, enter, leave ---------- */
function mvBuild(){if(MV.built)return;MV.built=true;mvMats();const S=new THREE.Scene();S.background=new THREE.Color(0x07050c);const W=MV.W={scene:S};
  mvBuildLobby(S,W);mvBuildHall(S,W);mvBuildPeople(W);mvBuildFilm(W);
  W.amb=new THREE.AmbientLight(C('#ffffff'),.4);S.add(W.amb);W.hemi=new THREE.HemisphereLight(C('#fff2dc'),C('#5a3a4a'),.5);S.add(W.hemi);
  W.lA=new THREE.PointLight(C('#ffe2c0'),1.2,30,1);S.add(W.lA);W.lB=new THREE.PointLight(C('#b8c8ff'),0,22,1);W.lB.position.set(0,4.2,3.5);S.add(W.lB);W.lC=new THREE.PointLight(C('#ffd9b0'),0,4,1);S.add(W.lC);
  W.spC=new THREE.Color('#c8d4ff');mvHud();}
function mvScene(){if(!MV.built)mvBuild();const W=MV.W;
  /* the film is drawn into the screen's texture once per frame, only while it plays */
  if(MV.on&&MV.film&&W.filmScr.visible){renderer.setRenderTarget(W.rt);renderer.render(W.F.scene,W.F.cam);renderer.setRenderTarget(null);}
  return W.scene;}
function mvLights(dt){const W=MV.W,h=(MV.house+=clamp(MV.houseT-MV.house,-dt*.2,dt*.2));
  if(MV.sec===0){W.amb.intensity=.42;W.hemi.intensity=.55;W.lA.position.set(MVLX-1,3.9,0);W.lA.intensity=1.25;W.lA.distance=30;W.lB.intensity=0;W.lC.intensity=0;return;}
  const sw=MV.film?1:(MV.scr==='welcome'?.55:.4);MV.spill+=((MV.film?(MV.spillT||0):.15)-MV.spill)*Math.min(1,dt*1.5);
  W.amb.intensity=.06+.34*h;W.hemi.intensity=.05+.45*h;W.lA.position.set(0,7.6,9);W.lA.distance=30;W.lA.intensity=1.3*h;MVG.house.color.setScalar(.06+.94*h);
  W.lB.intensity=(.25+.9*MV.spill)*(1-.6*h);W.lB.color.copy(W.spC);
  MV.kidL+=clamp(MV.kidLT-MV.kidL,-dt*.8,dt*.8);W.lC.position.set(MVSX(5)-.5,MVH(3)+1.6,MVR(3)-1.0);W.lC.intensity=MV.kidL*(1-h)*.85;
  const bm=(1-h)*(MV.film?.7+.6*MV.spill:.55);W.beamM.opacity=.015*bm;W.motes.material.opacity=.35*bm;W.motes.visible=W.beam.visible=bm>.01;
  const sb=.25+.75*sw*(1-.45*h);W.scrM.color.setScalar(MV.cred>=0?1:sb);W.filmM.color.setScalar(1);}
function mvUpd(dt){if(!MV.on||!MV.built)return;MV.t+=dt;const W=MV.W;
  mvRun(dt);mvPeopleUpd(dt);
  if(MV.film){MV.ft+=dt;mvFilm(Math.min(MV.ft,MVFILM),dt);
    const u=MV.ft;if(MV.mcue===0&&u>=22){MV.mcue=1;mvPlay('sled','sledB');}if(MV.mcue===1&&u>=36){MV.mcue=2;mvPlay();[0,.18,.36].forEach(w=>mvTone(880+w*400,.2,'sine',.05,w,1));}
    if(MV.mcue===2&&u>=44){MV.mcue=3;mvPlay('castle');}if(MV.mcue===3&&u>=47){MV.mcue=4;mvPlay();mvRumble();}if(MV.mcue===4&&u>=55){MV.mcue=5;mvPlay('snow','snowB');}}
  if(MV.cred>=0){MV.cred+=dt;W.credT.offset.y=Math.max(0,.66-MV.cred*.05);}
  /* the folding seat, the counting markers, the poster glow */
  W.boost.visible=W.kid.sit>.4&&MV.sec===1;const fs=W.kseat;fs.rotation.x+=((MV.fold?0:(MV.pi>=2?0:1.35))-fs.rotation.x)*Math.min(1,dt*6);
  const mk=MV.marker;W.bar.visible=mk[0]==='r';W.ball.visible=mk[0]==='s';if(mk){const n=+mk.slice(1);if(mk[0]==='r')W.bar.position.set(2.0,MVH(n)+1.32+Math.abs(Math.sin(MV.t*5))*.05,MVR(n)+.42);else W.ball.position.set(MVSX(n),MVH(3)+1.4+Math.abs(Math.sin(MV.t*6))*.12,MVR(3)+.3);}
  W.pglowM.opacity+=((MV.pg?.28+.12*Math.sin(MV.t*3):0)-W.pglowM.opacity)*Math.min(1,dt*4);
  if(MV.sec===1)nutDotsUp(W.motes,MV.t,0,.1);
  mvLights(dt);mvCam(dt);mvMusic();}
function mvEnter(){mvBuild();MV.on=true;MV.id++;MV.t=0;MV.fin=false;MV.btnK='?';mvBtns(null);mvCapOff();MV.film=false;MV.ft=-1;MV.snack='pop';MV.like='lk3';MV.scr='';MV.spill=0;MV.kidL=MV.kidLT=0;MV.cred=-1;
  $('mvHud').classList.remove('hide');const cb=$('camb');MV.camb=cb.classList.contains('hide');cb.classList.add('hide');mvScOff();
  cam.near=.12;cam.far=70;cam.up.set(0,1,0);cam.updateProjectionMatrix();if(AC){mvBusG();MV.bus.gain.value=.8;}
  mvGo(0,true);mvUpd(0);
  if(!MV.compiled){MV.compiled=true;const W=MV.W,hid=[];W.scene.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true;}});try{renderer.compile(W.scene,cam);}catch(e){}hid.forEach(o=>o.visible=false);
    const h2=[];W.F.scene.traverse(o=>{if(!o.visible){h2.push(o);o.visible=true;}});try{renderer.compile(W.F.scene,W.F.cam);}catch(e){}h2.forEach(o=>o.visible=false);}}
function mvLeave(){MV.on=false;MV.id++;MV.steps=null;MV.film=false;mvBtns(null);mvCapOff();mvTix(false);mvBig('');const h=$('mvHud');if(h)h.classList.add('hide');const cb=$('camb');if(cb&&!MV.camb)cb.classList.remove('hide');
  mvPlay();if(MV.bus){try{MV.bus.gain.value=0;MV.bus.disconnect();}catch(e){}MV.bus=null;}cam.far=14000;cam.updateProjectionMatrix();}

/* =====================================================================
   THE HIDDEN WAY IN: a lit-up cinema beside the walk from FOXBORO station to Gillette Stadium (soccer.js).
   soccer.js calls mvCinemaBuild(outsideGroup) when it builds, mvScTick(dt) every frame, mvScOff() when it leaves.
   ===================================================================== */
function mvCinemaBuild(par){mvMats();const G=NUTG,g=new THREE.Group();g.position.set(-14,0,-113);g.rotation.y=Math.PI-.35;par.add(g);const b=[],gl=[];
  const fac=cvs(1024,512,(c,w,h)=>{c.fillStyle='#2a2f3c';c.fillRect(0,0,w,h);c.fillStyle='#1d2130';c.fillRect(0,0,w,h*.38);c.textAlign='center';c.textBaseline='middle';c.shadowColor='#ff7fd0';c.shadowBlur=26;c.fillStyle='#ffe6fa';c.font='800 120px Georgia,serif';c.fillText('C I N E M A',w/2,h*.19);c.shadowBlur=0;
    const gg=c.createLinearGradient(0,h*.5,0,h);gg.addColorStop(0,'#ffe9b8');gg.addColorStop(1,'#ffb860');c.fillStyle=gg;c.fillRect(40,h*.56,w-80,h*.44);c.fillStyle='#7a2a4a';c.fillRect(40,h*.92,w-80,h*.08);
    c.fillStyle='rgba(120,40,40,.45)';[120,260,760,900].forEach(x=>c.fillRect(x-40,h*.62,80,110));c.fillStyle='#c8323a';c.fillRect(560,h*.66,70,90);c.fillStyle='#ffe27a';c.fillRect(568,h*.68,54,50);
    c.strokeStyle='#3a3f4c';c.lineWidth=10;for(let x=40;x<=w-40;x+=118){c.beginPath();c.moveTo(x,h*.56);c.lineTo(x,h);c.stroke();}c.fillStyle='#3a3f4c';c.fillRect(420,h*.66,180,h*.34);c.fillStyle='#ffd27a';c.fillRect(430,h*.68,76,h*.32);c.fillRect(514,h*.68,76,h*.32);});
  const sideM=M('#3a3f4c');const body=new THREE.Mesh(new THREE.BoxGeometry(14,8,10),[sideM,sideM,M('#2a2e38'),sideM,new THREE.MeshBasicMaterial({map:fac}),sideM]);body.position.set(0,4,-5);g.add(body);
  const mq=cvs(1024,160,(c,w,h)=>{c.fillStyle='#fff6da';c.fillRect(0,0,w,h);c.strokeStyle='#b3261f';c.lineWidth=8;c.strokeRect(10,10,w-20,h-20);c.fillStyle='#7a2a8a';c.font='800 34px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('NOW SHOWING',w/2,h*.3);c.fillStyle='#1d3a8a';c.font='800 66px Georgia,serif';c.fillText('THE SNOW CASTLE',w/2,h*.66);});
  const mD=M('#2a2030');const mm=new THREE.Mesh(new THREE.BoxGeometry(10,1.6,1.4),[mD,mD,new THREE.MeshBasicMaterial({color:C('#fff2d0')}),mD,new THREE.MeshBasicMaterial({map:mq}),mD]);mm.position.set(0,3.95,.7);g.add(mm);
  for(let x=-4.9;x<=4.91;x+=.49){nutPut(gl,G.sphL,'#ffffff',x,4.82,1.44,.08,.08,.08);nutPut(gl,G.sphL,'#ffffff',x,3.08,1.44,.08,.08,.08);}
  nutPut(b,G.box,'#a51822',0,.03,2.6,4,.06,5);[-2.2,2.2].forEach(x=>nutPut(b,G.cyl,'#d9b354',x,.5,2.8,.05,1,.05));nutPut(b,G.box,'#2a2030',7.4,5.6,.4,.5,5.4,1.8);
  const bl=cvs(128,512,(c,w,h)=>{c.fillStyle='#b3261f';c.fillRect(0,0,w,h);c.fillStyle='#ffe9a0';c.font='800 84px Georgia,serif';c.textAlign='center';c.textBaseline='middle';'MOVIES'.split('').forEach((ch,i)=>c.fillText(ch,w/2,50+i*82));});
  [-1,1].forEach(s=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,5),new THREE.MeshBasicMaterial({map:bl}));m.position.set(7.4+s*.27,5.6,.4);m.rotation.y=s*Math.PI/2;g.add(m);});
  nutMesh(b,null,g);const bm=new THREE.MeshBasicMaterial({vertexColors:true});g.add(new THREE.Mesh(nutBake(gl),bm));
  /* sparkles: soft stars that twinkle gently by the marquee */
  const st=cvs(64,64,c=>{const gr=c.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,230,1)');gr.addColorStop(.25,'rgba(255,236,150,.8)');gr.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=gr;c.fillRect(0,0,64,64);c.fillStyle='rgba(255,255,240,.95)';c.fillRect(30,2,4,60);c.fillRect(2,30,60,4);});
  const sm=new THREE.SpriteMaterial({map:st,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true});const sp=[];[[-5.6,5.4,1.6],[5.5,5.6,1.6],[-1.8,6.4,1.2],[2.6,2.6,1.9]].forEach(q=>{const s=new THREE.Sprite(sm);s.position.set(q[0],q[1],q[2]);s.renderOrder=7;g.add(s);sp.push(s);});
  MV.cin={g,sp,sm,bm,wp:new V3(0,9.3,0)};g.updateMatrixWorld(true);g.localToWorld(MV.cin.wp);
  mvScUi();}
function mvScUi(){if($('mvsp'))return;const st=document.createElement('style');st.textContent='#mvsp{position:fixed;left:0;top:0;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;border:4px solid #fff;background:radial-gradient(#fff8d0,#ffd23f 70%,#ffb52e);font-size:38px;line-height:1;z-index:8;box-shadow:0 0 0 8px #ffe95a55,0 8px 20px #0007;animation:pulse 1.4s ease-in-out infinite;display:flex;align-items:center;justify-content:center;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#mvsp.hide,#mvtk.hide{display:none}'+
  '#mvtk{position:fixed;left:50%;top:50%;width:150px;height:104px;margin:-52px 0 0 -75px;border-radius:16px;border:5px dashed #b3261f;background:linear-gradient(#fff3b0,#ffc928);font-size:46px;line-height:1;z-index:8;box-shadow:0 0 0 10px #ffd23f66,0 10px 30px #0008;animation:tick 1s ease-in-out infinite;display:flex;align-items:center;justify-content:center;padding:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}';
  document.head.appendChild(st);const s=document.createElement('button');s.id='mvsp';s.className='hide';s.setAttribute('aria-label','Something sparkly');s.textContent='✨';document.body.appendChild(s);
  const t=document.createElement('button');t.id='mvtk';t.className='hide';t.setAttribute('aria-label','Golden movie ticket');t.textContent='🎬🎟️';document.body.appendChild(t);
  s.onclick=()=>{audioInit();if(mode!=='soccer'||MV.tkOn)return;MV.tkOn=true;s.classList.add('hide');t.classList.remove('hide');try{snd.chime();}catch(e){}const q=MVSAY.tk;if(typeof scCapNow==='function'){scCap.flush();scCapNow(q[0],q[1],6000);}say(q[2]);};
  t.onclick=()=>{audioInit();t.classList.add('hide');if(mode==='soccer')setMode('movie');};}
function mvScTick(dt){const c=MV.cin;if(!c)return;MV.ct+=dt;const k=.5+.5*Math.sin(MV.ct*2.2);
  for(let i=0;i<c.sp.length;i++){const s=c.sp[i],w=.5+.5*Math.sin(MV.ct*2.2+i*1.7);s.scale.setScalar(1.1+1.3*w);}c.bm.color.setScalar(.75+.25*k);
  const walk=mode==='soccer'&&SCS.on&&!SCS.fin&&((SCS.bi===1&&SCX.kid&&SCX.kid.on)||SCS.bi===2);const sp=$('mvsp'),tk=$('mvtk');if(!sp)return;
  if(!walk){if(!sp.classList.contains('hide'))sp.classList.add('hide');if(!tk.classList.contains('hide'))tk.classList.add('hide');return;}
  if(MV.tkOn){if(!sp.classList.contains('hide'))sp.classList.add('hide');return;}
  mvV3.copy(c.wp).project(cam);const W_=innerWidth,H_=innerHeight;let x=(mvV3.x*.5+.5)*W_,y=(-mvV3.y*.5+.5)*H_;
  /* only while the cinema is on screen */if(mvV3.z>1||x<20||x>W_-20||y<40||y>H_-60){if(!sp.classList.contains('hide'))sp.classList.add('hide');return;}
  x=clamp(x,54,W_-54);y=clamp(y,90,H_-(W_<H_?190:120));if(Math.abs(x-MV.spX)>1.5||Math.abs(y-MV.spY)>1.5){MV.spX=x;MV.spY=y;sp.style.left=(x|0)+'px';sp.style.top=(y|0)+'px';}
  if(sp.classList.contains('hide'))sp.classList.remove('hide');}
function mvScOff(){MV.tkOn=false;MV.spX=-1;const sp=$('mvsp'),tk=$('mvtk');if(sp)sp.classList.add('hide');if(tk)tk.classList.add('hide');}
window.mvDbg={MV,MVP,MVSAY,mvGo,mvSkip,mvShot};
