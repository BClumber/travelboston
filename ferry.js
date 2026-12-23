'use strict';
const FYLF=flFix(flLeaf({color:'#5b9444'}));
/* =====================================================================
   THE HARBOR FERRY (mode 'ferry'): a trip on the Boston Harbor Islands ferry, Long Wharf -> Georges Island -> home at sunset.
   The girl goes with Mom and Dad (dance.js figures, standing at the rail of the top deck).
   On the wharf: buy tickets, life jackets (where they are on a boat, and hers goes on), the gangway, the horn.
   On the way out: bow / stern / port / starboard (front, back, left, right, and the red and green lights), the Custom House
   clock tower, Harbor Towers and the Aquarium, the airplanes landing at Logan right over the water, red and green buoys
   ("red, right, returning"), Castle Island's old fort, knots (how boats measure speed), the wake, the Deer Island eggs that
   clean the water, Spectacle Island, harbor seals on the rocks, lobster buoys, tides, the compass, and the captain lets her
   steer between the buoys. Binoculars: an I-spy with real zoom.
   Georges Island: Fort Warren (granite walls, the grass inside, an old cannon), and Boston Light, one of the oldest lighthouses
   in America, flashing out by the sea. Home at sunset: the boat's red and green lights, city lights, the lighthouse beam behind.
   Map compressed like the rest of the game (right order and direction, not true distance). Generic boats, no real brands.
   ===================================================================== */
const FY={on:false,built:false,W:null,t:0,gen:null,wt:0,wfn:null,s:0,v:0,dir:1,lat:0,latT:0,view:'deck',yaw:0,pitch:0,warp:1,tap:null,said:{},night:0,steer:false,gates:[],gi:0,spy:null,fin:false,homeT:0,id:0};
const FY_SAY={
  hello:['⛴️','Boat day!','Today we are taking a big boat, a ferry, across Boston Harbor to an island! Mom and Dad are coming too.'],
  wharf:['⚓','Long Wharf','This is Long Wharf. Boats have been tying up here for almost three hundred years!'],
  ticket:['🎟️','Tickets, please!','First we need tickets. Tap the ticket window!'],
  ticketok:['🎟️','Three tickets!','Three tickets. One for Mom, one for Dad, and one for you!'],
  jacket:['🦺','Life jackets','On a boat, life jackets keep us safe. They float! On the ferry they live under the seats. Tap to put yours on!'],
  jacketok:['🦺','Snug and safe','Click, click. All buckled. Now you float like a duck!'],
  gang:['🚶','The gangway','This little bridge is called a gangway. Hold Dad\'s hand. Tap to walk on!'],
  aboard:['⛴️','Welcome aboard!','Welcome aboard! Let us go up to the top deck, where we can see everything.'],
  horn:['📯','Blow the horn!','The captain says we are ready. One long blast means we are leaving. Tap the horn!'],
  hornok:['📯','Toooot!','Toooot! Here we go!'],
  bowstern:['⛴️','Bow and stern','The front of a boat is called the bow. The back is called the stern. We are at the bow, looking ahead!'],
  port:['🔴','Port is left','The left side of a boat is called port. It has a red light.'],
  stbd:['🟢','Starboard is right','The right side is called starboard. It has a green light. Port, red, left. Starboard, green, right!'],
  custom:['🕰️','The Custom House tower','Look back at the city! The tall tower with the clock is the Custom House. Long ago, ships paid their taxes there.'],
  towers:['🏢','Harbor Towers','Those two tall towers by the water are called Harbor Towers. And the building next to our wharf is the New England Aquarium!'],
  buoy:['🔴','Red and green buoys','See the red and green floats? They are called buoys. They show the boats where the deep water is, like lines on a road.'],
  rrr:['🟢','Red, right, returning','Sailors say: red, right, returning. Coming home, keep the red buoys on your right. Going out, they are on our left!'],
  logan:['✈️','Airplanes!','Look! Logan Airport is right next to the water. The airplanes fly in low over the harbor to land!'],
  plane:['🛬','Here comes one!','Here comes a plane! Down, down, down, and wheels on the runway!'],
  knots:['🚤','Knots','Boats measure speed in knots. We are going about twenty five knots. That is about as fast as a car on a busy road!'],
  castle:['🏰','Castle Island','On the right is Castle Island. That old stone fort is called Fort Independence. Now people walk around it and eat ice cream!'],
  wake:['🌊','The wake','Look behind the boat! The white bubbly trail is called the wake. Our boat pushes the water and makes waves.'],
  eggs:['🥚','The giant eggs','Look at the giant eggs on Deer Island! They are really machines that clean the water, so the harbor stays clean for fish and seals.'],
  spectacle:['⛰️','Spectacle Island','That island with the big green hill is Spectacle Island. It has a beach and trails to the top.'],
  steer:['🧑‍✈️','Want to steer?','The captain says you can steer the ferry! Go up to the wheelhouse. Steer between the red and green buoys!'],
  steerL:['⬅️','Steer left','Steer left!'],steerR:['➡️','Steer right','Steer right!'],steerOk:['⭐','Right between them!','Right between the buoys! Great steering, captain!'],
  steerDone:['🧑‍✈️','Super captain!','Super steering! The captain takes the wheel again. Thank you, captain!'],
  seals:['🦭','Harbor seals!','Look on the rocks! Harbor seals! They like to rest in the sun. Shh, let us not scare them.'],
  lobster:['🦞','Lobster buoys','The little colorful floats are lobster buoys. Under each one, way down on the bottom, is a trap. Each lobster boat has its own colors.'],
  tide:['🌊','The tide','See the wet dark line on the rocks? That shows the tide. The sea goes up and down twice every day!'],
  compass:['🧭','East!','We are going east, toward the open ocean. The sun comes up in the east!'],
  spy:['🔭','Binoculars','Tap the binoculars to look far away!'],
  georges:['🏝️','Georges Island!','There it is! Georges Island! See the big stone fort? It is called Fort Warren.'],
  dock:['⚓','Tie up the boat','The deckhand ties a rope around the bollard. That holds the boat to the dock. Tap to throw the rope!'],
  dockok:['🪢','All tied up!','All tied up! Let us walk off. Watch your step.'],
  fort:['🏰','Fort Warren','Long ago, soldiers lived in this fort to keep Boston safe. The walls are made of big granite stones.'],
  inside:['🌿','Inside the fort','Inside the walls there is a big grassy field. Kids love to run here! Look at the old cannon.'],
  cannon:['💥','The old cannon','The cannon is very old and very heavy. It does not work anymore. Now it is just for looking!'],
  light:['🗼','Boston Light','Look far out by the sea. That white tower is Boston Light, one of the oldest lighthouses in America! Its light flashes to warn ships about the rocks.'],
  picnic:['🧺','Picnic time','Picnic time on the grass! Mom brought sandwiches and apples. Yum!'],
  back:['⛴️','Time to go home','The ferry is back. Time to go home to Boston!'],
  sunset:['🌅','Sunset','The sun is going down. The sky is turning orange and pink. The city lights are coming on!'],
  lights:['🔴','Red and green lights','Now you can see the boat\'s lights! Red on the left, port. Green on the right, starboard. That is how other boats know which way we are going.'],
  beam:['🗼','The lighthouse is shining','Look back! Boston Light is flashing, to help the boats find their way home in the dark.'],
  rrr2:['🔴','Red, right, returning!','We are coming home, so now the red buoys are on our right! Red, right, returning!'],
  home:['🎉','Home at Long Wharf!','We are back at Long Wharf! What a great boat trip. Yay!']
};

/* ---------- the map (x east, z south; metres, squeezed) ---------- */
const FY_ROUTE=[[30,0],[260,8],[600,-6],[1000,-36],[1400,30],[1800,70],[2200,52],[2600,20],[2880,70]];
const FY_LM={aq:[-30,-62],custom:[-210,-70],towers:[[-90,120],[-120,175]],logan:[900,-560],castle:[720,430],spect:[1520,360],deer:[2040,-560],longi:[2330,470],georges:[3040,110],light:[3560,-160],seals:[1700,250],lob:[[1350,170],[1900,-160],[2450,230],[2700,-130]]};

/* ---------- building the harbor ---------- */
function fyBuild(){if(FY.built)return;FY.built=true;const S=new THREE.Scene();S.environment=ENV;S.background=C(HAZE);S.fog=new THREE.Fog(C(HAZE),900,5200);
  const hemi=new THREE.HemisphereLight(0xd8e8ff,0x77705f,.9),sun=new THREE.DirectionalLight(0xfff0d6,1.9);goldLights(hemi,sun);S.add(hemi,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  {const c=sun.shadow.camera;c.left=c.bottom=-60;c.right=c.top=60;c.near=10;c.far=900;}
  goldDome(S);const W=FY.W={S,hemi,sun,lit:[],anim:[],spot:{}};
  const add=o=>{S.add(o);return o;},std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:.9},o||{}));
  /* sea */const sea=new THREE.Mesh(new THREE.PlaneGeometry(24000,24000),waterHook(new THREE.MeshStandardMaterial({color:C('#164a66'),roughness:.07,metalness:.3,envMapIntensity:1.7})));sea.rotation.x=-Math.PI/2;sea.receiveShadow=true;add(sea);
  /* the route */
  const curve=new THREE.CatmullRomCurve3(FY_ROUTE.map(p=>new V3(p[0],0,p[1])),false,'catmullrom',.5);W.curve=curve;W.len=curve.getLength();
  const land=(pts,col,y)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],-p[1]):s.moveTo(p[0],-p[1]));const g=new THREE.ExtrudeGeometry(s,{depth:(y||2)+1.5,bevelEnabled:true,bevelThickness:2,bevelSize:4,bevelSegments:2});g.rotateX(-Math.PI/2);g.translate(0,-1.5,0);const m=new THREE.Mesh(g,std(col));m.receiveShadow=true;return add(m);};
  const blob=(x,z,rx,rz,h,col)=>{const g=new THREE.SphereGeometry(1,28,14,0,Math.PI*2,0,Math.PI/2);const m=new THREE.Mesh(g,std(col));m.scale.set(rx,h,rz);m.position.set(x,-.5,z);m.receiveShadow=true;return add(m);};
  const rocks=(x,z,n,r)=>{for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),std(i%2?'#6f6a63':'#857f76'));const s=r*(.5+Math.random());m.scale.set(s,s*.55,s*.8);m.position.set(x+(Math.random()-.5)*r*5,-.2,z+(Math.random()-.5)*r*3);m.rotation.y=Math.random()*6;add(m);}
    /* the tide line: a dark wet band */const t=new THREE.Mesh(new THREE.RingGeometry(r*2.6,r*3.1,24),new THREE.MeshBasicMaterial({color:0x2f3a30,transparent:true,opacity:.35,depthWrite:false}));t.rotation.x=-Math.PI/2;t.position.set(x,.15,z);add(t);};
  const winTex=(col,lit)=>flFacade(col,{w:5,h:7,kind:'glass',lit}),winTex0=(col,lit)=>{const t=cvs(128,256,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);for(let y=10;y<h-6;y+=18)for(let x=8;x<w-8;x+=20){c.fillStyle=lit&&Math.random()<.55?'#ffd98a':'#2b3a4a';c.fillRect(x,y,12,11);}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
  const tower=(x,z,w,d,h,col)=>{const day=winTex(col,false),night=winTex(col,true);[day,night].forEach(t=>t.repeat.set(Math.max(1,w/14),Math.max(1,h/26)));const m=new THREE.MeshStandardMaterial({map:day,roughness:.7,emissiveMap:night,emissive:new THREE.Color(0x000000)});W.lit.push(m);
    const b=box(w,h,d,m,x,h/2,z,S);b.castShadow=true;return b;};
  /* --- downtown: skyline, Custom House, Harbor Towers, the Aquarium, Long Wharf --- */
  land([[-900,-420],[-40,-420],[-20,-120],[-55,-30],[-55,30],[-40,90],[-60,300],[-900,320]],'#7a7f76',1.5);
  const sk=[['#a9b2bd',30,140],['#7e8b9b',26,200],['#c3c9d0',34,110],['#8a96a4',24,170],['#b0b8c2',28,240],['#9aa4b0',36,95]];
  for(let i=0;i<30;i++){const q=sk[i%6],x=-170-Math.random()*620,z=-380+Math.random()*640;if(Math.hypot(x-FY_LM.custom[0],z-FY_LM.custom[1])<40)continue;tower(x,z,q[1],q[1],q[2]*(.6+Math.random()*.6),q[0]);}
  {/* Custom House: granite base, tall shaft, clock faces, pyramid top */const [x,z]=FY_LM.custom,gm=std('#d8cdb8'),G=new THREE.Group();G.position.set(x,0,z);add(G);box(46,26,46,gm,0,13,0,G);const sh=box(22,120,22,gm,0,86,0,G);sh.castShadow=true;
    const clk=cvs(128,128,(c,w,h)=>{c.fillStyle='#1d2a3a';c.beginPath();c.arc(64,64,60,0,7);c.fill();c.strokeStyle='#e8d48a';c.lineWidth=6;c.stroke();c.fillStyle='#e8d48a';for(let i=0;i<12;i++){const a=i/12*6.283;c.fillRect(64+Math.cos(a)*48-3,64+Math.sin(a)*48-3,6,6);}c.lineWidth=5;c.beginPath();c.moveTo(64,64);c.lineTo(64,26);c.moveTo(64,64);c.lineTo(92,64);c.stroke();});
    [[0,11.1,0],[0,-11.1,Math.PI],[11.1,0,Math.PI/2],[-11.1,0,-Math.PI/2]].forEach(q=>{const m=new THREE.Mesh(new THREE.CircleGeometry(8,24),new THREE.MeshBasicMaterial({map:clk}));m.position.set(q[0],132,q[1]);m.rotation.y=q[2];G.add(m);});
    const py=new THREE.Mesh(new THREE.ConeGeometry(15.5,22,4),std('#4f7a6a',{roughness:.6,metalness:.3}));py.position.y=157;py.rotation.y=Math.PI/4;G.add(py);W.spot.custom=G;}
  FY_LM.towers.forEach(([x,z])=>{const m=std('#b9b3a6');const t=box(28,120,28,m,x,60,z,S);t.castShadow=true;for(let y=6;y<120;y+=6)box(28.6,.8,28.6,std('#8a8478'),x,y,z,S);});W.spot.towers={position:new V3(-105,60,150)};
  {/* the Aquarium: a concrete box with a blue wave front */const [x,z]=FY_LM.aq;box(60,22,50,std('#b8b4aa'),x,11,z,S);box(2,14,40,std('#2d6fa8',{roughness:.3,metalness:.4}),x+31,12,z,S);W.spot.aq={position:new V3(x,11,z)};}
  {/* Long Wharf: granite pier, the ticket booth, bollards, gangway */const gt=flGround('slab').clone();gt.needsUpdate=true;gt.repeat.set(14,4);const gm=std('#9b958b'),gtm=new THREE.MeshStandardMaterial({map:gt,roughness:.9});{const p=new THREE.Mesh(new THREE.BoxGeometry(110,3,30),[gm,gm,gtm,gm,gm,gm]);p.position.set(-25,1.2,0);p.receiveShadow=true;S.add(p);for(let x=-76;x<=22;x+=14){flLamp(S,x,-12.6,2.7,4.4);if(x<20)flLamp(S,x+7,12.6,2.7,4.4);}[[-62,-11.6,0],[-34,-11.6,0],[-6,-11.6,0],[-54,11.6,Math.PI],[-20,11.6,Math.PI]].forEach(q=>flBench(S,q[0],q[1],q[2],2.7));const r=flRng(77);flFolk(S,[[-62.4,-11.5,.0,1],[-33.6,-11.5,0,1],[-48,-9,1.2],[-46.8,-8.4,-1.8],[-20.4,11.5,Math.PI,1],[-28,9.6,2.6],[-12,-9.6,.4],[-10.9,-9.1,-1],[4,10.4,2.9],[-70,8,1.8]].map(q=>flSomeone(r,{x:q[0],y:2.7,z:q[1],ry:q[2],sit:q[3]?.46:0,cap:r()<.4?'#1f4f86':0})));}for(let i=0;i<8;i++){cyl(.45,.55,1.2,std('#2a2d31',{metalness:.5}),20-i*12,3.2,-14,S,10);cyl(.45,.55,1.2,std('#2a2d31',{metalness:.5}),20-i*12,3.2,14,S,10);}
    const G=new THREE.Group();G.position.set(-45,2.7,10);add(G);box(8,4,5,std('#1f4f86'),0,2,0,G);box(8.6,.5,5.6,std('#e9ecef'),0,4.2,0,G);box(3,1.6,.1,new THREE.MeshStandardMaterial({color:C('#bfe3f2'),roughness:.1,metalness:.2}),0,2.2,2.55,G);
    const st=cvs(256,64,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#1f4f86';c.font='800 27px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('ISLAND FERRY',w/2,h/2);});
    const sg=new THREE.Mesh(new THREE.PlaneGeometry(7,1.6),new THREE.MeshBasicMaterial({map:st}));sg.position.set(0,5.4,2.6);G.add(sg);W.booth=G;
    W.gang=box(2.2,.2,10,std('#c9ced6',{metalness:.6}),14,3.2,9,S);W.gang.rotation.x=-.12;
    const ws=cvs(512,96,(c,w,h)=>{c.fillStyle='#183b6b';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='800 54px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('LONG WHARF',w/2,h/2+3);});
    const wsg=new THREE.Mesh(new THREE.PlaneGeometry(14,2.6),new THREE.MeshBasicMaterial({map:ws}));wsg.position.set(-60,8,0);wsg.rotation.y=Math.PI/2;add(wsg);box(.5,8,.5,std('#2a2d31'),-60,4,-6,S);box(.5,8,.5,std('#2a2d31'),-60,4,6,S);}
  /* --- Logan: flat land, runway, terminal, tower, planes parked; one plane lands over the water --- */
  {land([[300,-380],[1500,-380],[1550,-900],[300,-1000]],'#6f7a5f',1);const rw=new THREE.Mesh(new THREE.PlaneGeometry(1150,45),std('#3e4146'));rw.rotation.x=-Math.PI/2;rw.position.set(900,3.6,-470);add(rw);
    for(let x=360;x<1450;x+=60)box(28,.1,1.4,std('#f2f2f2'),x,3.7,-470,S);box(380,30,60,std('#c4c8cc'),800,17,-700,S);
    const tw=new THREE.Group();tw.position.set(620,0,-600);add(tw);cyl(6,8,80,std('#d9dde2'),0,40,0,tw,16);cyl(13,9,10,new THREE.MeshStandardMaterial({color:C('#2a3a48'),roughness:.1,metalness:.6}),0,85,0,tw,16);cyl(13.6,13.6,2,std('#e9ecef'),0,90.5,0,tw,16);
    if(typeof makePlane==='function'){['#b3261f','#1f5fbf','#2e8b57'].forEach((c,i)=>{const p=makePlane(c);p.position.set(700+i*120,7,-620);p.rotation.y=Math.PI;add(p);});
      const lp=makePlane('#f2c230');add(lp);W.lander={m:lp,t:-1};}
    W.spot.logan={position:new V3(900,20,-470)};}
  /* --- Castle Island: a five-sided granite fort on a green island, with a causeway --- */
  {const [x,z]=FY_LM.castle;blob(x,z,120,90,6,'#5f8f4a');const G=new THREE.Group();G.position.set(x,5,z);add(G);const gm=std('#a39d92');
    for(let k=0;k<5;k++){const a=k/5*6.283,b=(k+1)/5*6.283,r=52,ax=Math.cos(a)*r,az=Math.sin(a)*r,bx=Math.cos(b)*r,bz=Math.sin(b)*r,L=Math.hypot(bx-ax,bz-az);const w=box(L,14,6,gm,(ax+bx)/2,7,(az+bz)/2,G);w.rotation.y=-Math.atan2(bz-az,bx-ax);w.castShadow=true;
      const bs=box(14,16,14,gm,ax,8,az,G);bs.rotation.y=a;}
    box(400,2,10,std('#8f8a80'),x-220,1,z+40,S);W.spot.castle=G;}
  /* --- Spectacle Island: a big green drumlin with a beach and a little dock --- */
  {const [x,z]=FY_LM.spect;blob(x,z,170,120,10,'#d9c48f');blob(x,z,140,95,52,'#5f9a48');blob(x+50,z-20,80,60,38,'#6aa552');W.spot.spect={position:new V3(x,40,z)};
    for(let i=0;i<18;i++){const a=Math.random()*6.283,r=60+Math.random()*60;const tr=new THREE.Mesh(flCrown(6,1),FYLF);tr.position.set(x+Math.cos(a)*r*1.1,10+Math.random()*12,z+Math.sin(a)*r*.75);add(tr);}}
  /* --- Deer Island: the egg-shaped digesters (twelve of them, in pairs) --- */
  {const [x,z]=FY_LM.deer;land([[x-260,z-140],[x+260,z-160],[x+300,z+120],[x-260,z+140]],'#7f8a6a',2);const em=new THREE.MeshPhysicalMaterial({color:C('#c9c2b0'),metalness:.75,roughness:.28,clearcoat:.6});
    for(let i=0;i<12;i++){const e=new THREE.Mesh(new THREE.SphereGeometry(1,24,18),em);e.scale.set(13,26,13);e.position.set(x-110+(i%6)*44,26+2,z-24+((i/6)|0)*48);e.castShadow=true;add(e);cyl(10,10,4,std('#8a8f98'),e.position.x,3.5,e.position.z,S,16);}
    box(60,14,40,std('#c7c2b8'),x+150,9,z+20,S);W.spot.eggs={position:new V3(x,30,z)};}
  /* --- Long Island, with its little white lighthouse --- */
  {const [x,z]=FY_LM.longi;blob(x,z,260,70,18,'#6a9a52');cyl(3,3.6,16,std('#f2f2f2'),x-200,26,z-30,S,12);cyl(3.2,3.2,3,std('#222'),x-200,35.5,z-30,S,12);}
  /* --- Georges Island and Fort Warren (granite walls, grass on top and inside, a gate, a cannon) --- */
  {const [x,z]=FY_LM.georges;blob(x,z,230,190,8,'#6a9a52');const G=new THREE.Group();G.position.set(x,7.6,z);add(G);W.fort=G;const gm=std('#a8a196'),gr=std('#5f9a48');
    const R=95;for(let k=0;k<5;k++){const a=k/5*6.283+.3,b=(k+1)/5*6.283+.3,ax=Math.cos(a)*R,az=Math.sin(a)*R,bx=Math.cos(b)*R,bz=Math.sin(b)*R,L=Math.hypot(bx-ax,bz-az),ang=-Math.atan2(bz-az,bx-ax);
      const w=box(L,12,16,gm,(ax+bx)/2,6,(az+bz)/2,G);w.rotation.y=ang;w.castShadow=true;const top=box(L,1.2,16.4,gr,(ax+bx)/2,12.4,(az+bz)/2,G);top.rotation.y=ang;
      for(let i=1;i<6;i++){const t=i/6,px=ax+(bx-ax)*t,pz=az+(bz-az)*t,ox=-Math.sin(-ang)*8.3,oz=Math.cos(-ang)*8.3;const ar=box(2.4,3.4,.3,std('#3a3530'),px+Math.sin(ang)*0+ox*(-1)*0,5,pz,G);ar.rotation.y=ang;ar.position.x+=Math.cos(ang+Math.PI/2)*8.25;ar.position.z-=Math.sin(ang+Math.PI/2)*8.25;}}
    const lawn=new THREE.Mesh(new THREE.CircleGeometry(80,5),gr);lawn.rotation.x=-Math.PI/2;lawn.rotation.z=.3;lawn.position.y=.15;G.add(lawn);
    box(8,9,18,std('#7d766b'),-R*.97,4.5,-6,G);/* the gate */box(5,6,18.5,std('#2a2622'),-R*.97,3,-6,G);
    {/* the old cannon on its carriage */const cg=new THREE.Group();cg.position.set(-20,0,10);G.add(cg);const cm=std('#2b2e33',{metalness:.6,roughness:.4});const brl=cyl(.55,.8,4.4,cm,0,1.6,0,cg,14);brl.rotation.z=Math.PI/2-.12;
      box(2.2,1,1.8,std('#5a3d26'),-.4,.8,0,cg);[-1,1].forEach(s=>{const wl=cyl(.9,.9,.25,std('#4a3020'),-.2,.9,s*1.05,cg,14);wl.rotation.x=Math.PI/2;});W.cannon=cg;}
    /* the dock: a long pier where the ferry ties up, with bollards */box(70,2.4,12,std('#8f8a80'),x-195,1,z-30,S);for(let i=0;i<4;i++)cyl(.45,.55,1.2,std('#2a2d31',{metalness:.5}),x-170-i*16,2.8,z-36,S,10);
    W.dock=new V3(x-200,0,z-30);
    /* picnic blanket + basket inside the fort */const bl=new THREE.Mesh(new THREE.PlaneGeometry(4,3),new THREE.MeshStandardMaterial({map:cvs(64,64,(c,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){c.fillStyle=(i+j)%2?'#e53935':'#fff';c.fillRect(i*8,j*8,8,8);}}),roughness:.9}));bl.rotation.x=-Math.PI/2;bl.position.set(15,.25,-12);G.add(bl);W.blanket=bl;
    box(1,.7,.7,std('#a5743a'),16,.6,-12,G);}
  /* --- Boston Light on Little Brewster: a white cone tower, black lantern, the keeper's house, and a sweeping beam --- */
  {const [x,z]=FY_LM.light;blob(x,z,60,40,6,'#7f8a6a');rocks(x+40,z+20,8,4);const G=new THREE.Group();G.position.set(x,5,z);add(G);
    const tw=new THREE.Mesh(new THREE.CylinderGeometry(3.2,5.2,26,20),std('#f4f2ea'));tw.position.y=13;tw.castShadow=true;G.add(tw);cyl(3.8,3.8,.8,std('#222'),0,26.4,0,G,16);
    const lan=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2.4,3.2,12),new THREE.MeshStandardMaterial({color:C('#f6e9b0'),emissive:C('#000000'),roughness:.2}));lan.position.y=28.4;G.add(lan);W.lamp=lan;
    const cap=new THREE.Mesh(new THREE.ConeGeometry(3,3,12),std('#1c1c1c'));cap.position.y=31.5;G.add(cap);box(10,6,8,std('#f2efe6'),14,3,4,G);const rf=box(11,1,9,std('#8a2a22'),14,6.5,4,G);
    const bm=new THREE.Mesh(new THREE.ConeGeometry(18,600,24,1,true),new THREE.MeshBasicMaterial({color:0xfff2b0,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}));bm.geometry.translate(0,-300,0);bm.rotation.z=Math.PI/2;
    const bg=new THREE.Group();bg.position.y=28.4;bg.add(bm);G.add(bg);W.beam={g:bg,m:bm};W.spot.light=G;}
  /* --- seals on the rocks, lobster buoys, gulls, sailboats, a tug and barge, a cargo ship --- */
  {const [x,z]=FY_LM.seals;rocks(x,z,7,3.5);W.seals=[];for(let i=0;i<4;i++){const s=new THREE.Group();s.position.set(x-6+i*4,1.6,z+(i%2)*3);s.rotation.y=Math.random()*6;add(s);
      const b=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),std(i%2?'#6b6f74':'#8a8d90',{roughness:.5}));b.scale.set(.6,.5,1.4);s.add(b);const h=new THREE.Mesh(new THREE.SphereGeometry(.45,12,10),b.material);h.position.set(0,.35,1.3);s.add(h);
      [[-.15,.45,1.7],[.15,.45,1.7]].forEach(p=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.07,6,6),new THREE.MeshBasicMaterial({color:0x111111}));e.position.set(p[0],p[1],p[2]);s.add(e);});W.seals.push(s);}W.spot.seals={position:new V3(x,2,z)};}
  W.lob=[];FY_LM.lob.forEach(([x,z],k)=>{const cols=[['#e53935','#fdd835'],['#1e88e5','#ffffff'],['#43a047','#fb8c00'],['#8e24aa','#fdd835']][k];for(let i=0;i<7;i++){const b=new THREE.Group();b.position.set(x+(Math.random()-.5)*90,0,z+(Math.random()-.5)*60);add(b);
      const f=cyl(.35,.35,1.1,std(cols[0],{roughness:.5}),0,.3,0,b,10);cyl(.36,.36,.35,std(cols[1]),0,.45,0,b,10);cyl(.05,.05,.9,std('#c9a26a'),0,1.2,0,b,6);W.lob.push(b);}});W.spot.lob={position:new V3(FY_LM.lob[0][0],1,FY_LM.lob[0][1])};
  W.gulls=[];for(let i=0;i<8;i++){const g=new THREE.Group();const wm=new THREE.MeshStandardMaterial({color:0xf4f4f4,side:THREE.DoubleSide});[-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.4),wm);w.position.x=s*.7;w.rotation.y=0;g.add(w);g.userData['w'+s]=w;});
    const b=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),wm);b.scale.z=2;g.add(b);add(g);W.gulls.push({g,ph:Math.random()*6,r:20+Math.random()*25,h:14+Math.random()*10,o:Math.random()*400});}
  W.boats=[];const sail=(x,z,s)=>{const G=new THREE.Group();G.position.set(x,0,z);G.scale.setScalar(s);add(G);const hm=std('#ffffff');box(2,1,7,hm,0,.5,0,G);cyl(.08,.08,10,std('#888'),0,5.8,.6,G,6);
    const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(0,9);sh.lineTo(-4,0);const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),std('#fdfdfd',{side:THREE.DoubleSide}));m.rotation.y=Math.PI/2;m.position.set(0,1.2,.5);G.add(m);G.rotation.y=Math.random()*6;W.boats.push(G);};
  for(let i=0;i<12;i++)sail(300+Math.random()*2600,(Math.random()<.5?-1:1)*(120+Math.random()*250),1+Math.random()*.5);
  {const T=new THREE.Group();T.position.set(1150,0,-190);add(T);box(10,3,26,std('#d63a2f'),0,1.5,0,T);box(7,5,7,std('#f2f2f2'),0,5,4,T);box(16,3,40,std('#555a60'),0,1.5,-34,T);W.tug=T;W.spot.tug=T;}
  {const sh=new THREE.Group();sh.position.set(-150,0,-480);sh.rotation.y=.3;add(sh);box(30,14,200,std('#1f3a5a'),0,7,0,sh);const cs=['#d63a2f','#2e7d32','#1e88e5','#f2c230','#8e24aa'];for(let i=0;i<20;i++)box(8,6,12,std(cs[i%5]),((i%3)-1)*9,17,-80+((i/3)|0)*14,sh);box(26,22,16,std('#e9ecef'),0,25,85,sh);}
  /* --- channel buoys: red "nuns" on the left going out, green "cans" on the right, numbered --- */
  W.buoys=[];const num=(n,col)=>cvs(64,64,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='800 40px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(n,w/2,h/2+2);});
  for(let k=0,s=200;s<W.len-200;s+=170,k++){const p=curve.getPointAt(s/W.len),t=curve.getTangentAt(s/W.len),nx=t.z,nz=-t.x;   /* left of travel (going out) */
    [[1,'red'],[-1,'green']].forEach(([side,c])=>{const G=new THREE.Group();G.position.set(p.x+nx*side*38,0,p.z+nz*side*38);add(G);const col=c==='red'?'#d32f2f':'#2e7d32',m=std(col,{roughness:.5});
      cyl(1.3,1.6,1.4,m,0,.5,0,G,14);if(c==='red'){const cn=new THREE.Mesh(new THREE.ConeGeometry(1.3,2.6,14),m);cn.position.y=2.5;G.add(cn);}else cyl(1.2,1.2,2.6,m,0,2.4,0,G,14);
      const lab=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.3),new THREE.MeshBasicMaterial({map:num(c==='red'?2*k+2:2*k+1,col)}));lab.position.set(0,2.2,1.32);G.add(lab);const lab2=lab.clone();lab2.position.z=-1.32;lab2.rotation.y=Math.PI;G.add(lab2);
      const lt=new THREE.Mesh(new THREE.SphereGeometry(.28,8,6),new THREE.MeshBasicMaterial({color:c==='red'?0xff3030:0x30ff60}));lt.position.y=c==='red'?4.0:3.9;G.add(lt);W.buoys.push({G,lt,s,side,ph:Math.random()*6});});}
  /* --- the ferry --- */
  W.boat=fyBoat();add(W.boat.g);
  /* --- the family on the top deck (dance.js people) --- */
  if(typeof dcFig==='function')fyFamily();
  /* wake: a long white V of foam behind the boat */
  {const wt=cvs(64,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;for(let i=0;i<70;i++){c.globalAlpha=Math.random()*.7;c.beginPath();c.arc(Math.random()*w,Math.random()*h*.9,2+Math.random()*5,0,7);c.fill();}});
    const wm=new THREE.MeshBasicMaterial({map:wt,transparent:true,depthWrite:false,opacity:.85});const wg=new THREE.Group();[-1,1].forEach(s=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(10,120),wm);m.rotation.x=-Math.PI/2;m.rotation.z=s*.16;m.position.set(s*6,.25,-75);wg.add(m);});
    const c2=new THREE.Mesh(new THREE.PlaneGeometry(14,70),wm);c2.rotation.x=-Math.PI/2;c2.position.set(0,.3,-48);wg.add(c2);W.boat.g.add(wg);W.wake=wg;}
  shadowize(W.boat.g);}
/* the catamaran ferry: forward = +Z, 36 m long, two decks, wheelhouse on top */
function fyBoat(){const g=new THREE.Group(),P=c=>new THREE.MeshPhysicalMaterial({color:C(c),metalness:.05,roughness:.35,clearcoat:.8,clearcoatRoughness:.1}),wh=P('#f4f5f2'),nv=P('#1f3b6e'),rd=P('#a8322a'),gl=new THREE.MeshPhysicalMaterial({color:C('#1b2833'),roughness:.05,metalness:.3,clearcoat:1}),dk=M('#7d8790',{roughness:.8}),rail=M('#d7dde3',{metalness:.8,roughness:.3});
  /* two hulls */[-4.2,4.2].forEach(x=>{const sh=new THREE.Shape();sh.moveTo(-18,0);sh.lineTo(15,0);sh.quadraticCurveTo(19,1.5,18.5,4.2);sh.lineTo(-18,4.2);sh.closePath();
    const e=new THREE.ExtrudeGeometry(sh,{depth:2.4,bevelEnabled:true,bevelThickness:.3,bevelSize:.3,bevelSegments:2});e.translate(0,-1.4,-1.2);e.rotateY(-Math.PI/2);const h=new THREE.Mesh(e,wh);h.position.x=x;g.add(h);
    const wl=box(3.05,.5,33,rd,x,-1.0,-1,g);const st=box(3.08,.35,34,nv,x,.9,-.6,g);});
  box(11.6,1,34,wh,0,2.6,-1,g);box(11.7,.25,34.2,nv,0,2.0,-1,g);/* main deck */
  /* main cabin with windows */box(11,3.2,22,wh,0,4.7,-2,g);box(11.06,1.5,20,gl,0,5.0,-2,g);for(let z=-11;z<=8;z+=2.5)box(11.1,1.5,.25,wh,0,5.0,z,g);box(9,2.2,.2,gl,0,5.0,9.05,g);
  /* top deck: floor, rails, benches, the wheelhouse at the front */box(11.4,.4,26,dk,0,6.5,-3,g);
  for(const x of[-5.6,5.6]){box(.08,1.1,26,rail,x,7.3,-3,g);box(.1,.1,26,rail,x,7.85,-3,g);for(let z=-15.5;z<=9.5;z+=2)box(.08,1.1,.08,rail,x,7.25,z,g);}box(11.2,.1,.1,rail,0,7.85,-16,g);
  for(let z=-14;z<=-2;z+=3){box(4,.5,1,M('#2e6db0'),-2.4,7.0,z,g);box(4,.5,1,M('#2e6db0'),2.4,7.0,z,g);}
  const wh2=new THREE.Group();wh2.position.set(0,6.7,5.5);g.add(wh2);const clr=new THREE.MeshPhysicalMaterial({color:C('#bfe0f0'),roughness:.02,metalness:0,transparent:true,opacity:.18,depthWrite:false});box(8,1.4,6,wh,0,.7,0,wh2);box(8,.4,6,wh,0,2.8,0,wh2);[[-3.85,2.85],[3.85,2.85],[-3.85,-2.85],[3.85,-2.85]].forEach(q=>box(.3,1.4,.3,wh,q[0],2.1,q[1],wh2));box(8,1.4,.15,wh,0,2.1,-2.95,wh2);box(7.6,1.3,.15,clr,0,2.1,3.05,wh2);box(.15,1.3,5.6,clr,-4.05,2.1,0,wh2);box(.15,1.3,5.6,clr,4.05,2.1,0,wh2);box(3,1,1.2,M('#2b2f36'),0,1.0,2.2,wh2);box(8.6,.3,6.6,nv,0,3.15,0,wh2);
  const whl=new THREE.Mesh(new THREE.TorusGeometry(.45,.06,8,20),M('#6a4a2a'));whl.position.set(0,1.75,1.6);whl.rotation.x=-.4;wh2.add(whl);for(let i=0;i<4;i++){const sp=box(.9,.05,.05,M('#6a4a2a'),0,0,0);sp.rotation.z=i*Math.PI/4;whl.add(sp);}
  cyl(.08,.08,3.5,rail,0,4.9,-1,wh2,6);box(1.2,.1,.1,rail,0,6.4,-1,wh2);const horn=cyl(.25,.12,.8,M('#e0c060',{metalness:.8,roughness:.3}),.5,3.6,1,wh2,10);horn.rotation.x=Math.PI/2;
  /* life rings and the life jacket box */[[-5.75,7.4,-8],[5.75,7.4,-8]].forEach(p=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.42,.12,8,18),M('#ff6d00'));r.position.set(p[0],p[1],p[2]);r.rotation.y=Math.PI/2;g.add(r);});
  const ljb=box(2.4,.9,1,M('#ff6d00'),0,7.15,-15,g);
  /* the open bow of the main deck, with rails, where the family stands */for(const x of[-5.5,5.5]){box(.08,1.1,7,rail,x,3.65,12.6,g);box(.1,.1,7,rail,x,4.2,12.6,g);}box(11,.1,.1,rail,0,4.2,16.1,g);
  /* navigation lights: red on the left (port; facing +Z the left is +X), green on the right (starboard) */
  const red=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshBasicMaterial({color:0xff2020})),grn=new THREE.Mesh(new THREE.SphereGeometry(.22,10,8),new THREE.MeshBasicMaterial({color:0x20ff50}));
  red.position.set(4.2,9.3,5.5);grn.position.set(-4.2,9.3,5.5);g.add(red,grn);const mast=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),new THREE.MeshBasicMaterial({color:0xffffff}));mast.position.set(0,11.6,4.5);g.add(mast);
  const name=cvs(512,96,(c,w,h)=>{c.fillStyle='#f4f5f2';c.fillRect(0,0,w,h);c.fillStyle='#1f3b6e';c.font='800 60px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('ISLAND FERRY',w/2,h/2+4);});
  [-1,1].forEach(s=>{const n=new THREE.Mesh(new THREE.PlaneGeometry(9,1.6),new THREE.MeshBasicMaterial({map:name}));n.position.set(s*5.52,4.1,4);n.rotation.y=s*Math.PI/2;g.add(n);});
  return {g,red,grn,mast,wh:wh2,whl,horn,ljb};}

/* ---------- the family ---------- */
function fyFamily(){const W=FY.W,fam=new THREE.Group();fam.position.set(0,3.1,0);W.boat.g.add(fam);
  const add=o=>{const F=dcFig(o);fam.add(F.g);dcRest(F.cur);dcCalib(F);dcRest(F.cur);F.mv='look';F.px=0;F.pz=0;F.yaw=0;F.g.traverse(m=>m.frustumCulled=false);return F;};
  const K=add({kid:1,L:.46,T:.34,R:.165,A:.34,W:.155,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#f1c9a5',top:'#ff8fbf',sleeve:'tee',b:'flare',bot:'#8a5ad0',leg:'#f6d6e2',shoe:'#ff5fa8',sole:'#c9ced6',hair:'#6a3a1e',hs:'pig',bow:'#ff4f9a'});
  const Mo=add({L:.9,T:.52,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#f0c8a8',top:'#3f8aa0',sleeve:'long',leg:'#2f3a52',shoe:'#e9ecef',sole:'#c9ced6',hair:'#7a4a24',hs:'bun'});
  const Da=add({L:.96,T:.56,R:.155,A:.62,W:.21,lr:.066,ar:.046,fh:.06,fl:.22,skin:'#e0ac85',top:'#5a6f3f',sleeve:'long',leg:'#2a3442',shoe:'#6a4a35',sole:'#2a2018',hair:'#3a2618'});
  /* her orange life jacket (shown once she puts it on) */const lj=new THREE.Group();K.torso.add(lj);const lm=M('#ff6d00',{roughness:.6});const v=box(.36,.34,.24,lm,0,.17,.02,lj);box(.05,.3,.02,M('#222'),0,.17,.15,lj);lj.visible=false;W.lj=lj;
  W.F={K,M:Mo,D:Da,all:[K,Mo,Da],grp:fam};fyFamAt('deck');}
/* where the family stands: at the front rail of the top deck, on the dock, or in the fort */
function fyFamAt(where){const W=FY.W;if(!W.F)return;const F=W.F;
  if(where==='deck'){if(F.grp.parent!==W.boat.g)W.boat.g.add(F.grp);F.grp.position.set(0,3.1,0);F.grp.rotation.set(0,0,0);[[F.K,0,14.4,0],[F.M,1.15,13.4,0],[F.D,-1.2,13.3,0]].forEach(q=>{q[0].px=q[1];q[0].pz=q[2];q[0].yaw=q[3];});}
  else{if(F.grp.parent!==W.S)W.S.add(F.grp);const p=where==='wharf'?[-14,2.7,-4,Math.PI/2]:where==='dock'?[W.dock.x+8,2.2,W.dock.z-4,Math.PI/2]:[FY_LM.georges[0]+12,7.8,FY_LM.georges[1]-10,Math.PI*.9];
    F.grp.position.set(p[0],p[1],p[2]);F.grp.rotation.set(0,p[3],0);[[F.K,0,0],[F.M,.8,-.1],[F.D,-.85,-.1]].forEach(q=>{q[0].px=q[1];q[0].pz=q[2];q[0].yaw=0;});}}
function fyFamDo(k,m,d){const F=FY.W&&FY.W.F;if(!F)return;F.K.mv=k;F.M.mv=m||k;F.D.mv=d||m||k;}
const fyV=new V3();
/* dcApply stands people on y=0 of the world; we lift them to the deck, the pier or the fort they are standing on */
function fyFamUpd(){const F=FY.W.F;if(!F)return;F.grp.updateMatrixWorld(true);const py=F.grp.getWorldPosition(fyV).y;for(const f of F.all){dcEval(f,f.mv,FY.t*1.2,f.pb);f.cur.set(f.pb);dcApply(f,f.cur);f.g.position.y+=py;f.g.updateMatrixWorld(true);}}

/* ---------- the trip, step by step (a generator: yield seconds, or a function that returns true when ready) ---------- */
const fyW=s=>s,fyUntil=f=>f;
function fyTalk(k,gap){const q=FY_SAY[k];fyBig(q[0],q[1],Math.max(3400,rvDur(q[2],q[2].length*.066)*1000+500));say(q[2]);return rvDur(q[2],q[2].length*.066)+(gap||.4);}
function fyAsk(k,btn,lab){fyTalk(k);FY.tap=null;fyBtn(btn,lab);return ()=>FY.tap===btn;}
function* fyTrip(){const W=FY.W;
  /* on the wharf */
  FY.phase='wharf';FY.s=0;FY.dir=1;FY.v=0;FY.night=0;fyFamAt('wharf');fyFamDo('look');W.lj&&(W.lj.visible=false);fyShot('wharf');
  yield fyTalk('hello');yield fyTalk('wharf');
  fyShot('booth');yield fyAsk('ticket','ticket','🎟️ Tickets');fyBtn(null);snd.ding();addStar(1);yield fyTalk('ticketok');
  fyShot('wharf');yield fyAsk('jacket','jacket','🦺 Put it on');fyBtn(null);W.lj&&(W.lj.visible=true);tone(700,.08,'square',.06);tone(900,.08,'square',.06,.15);addStar(1);yield fyTalk('jacketok');
  fyShot('gang');yield fyAsk('gang','walk','🚶 Walk on');fyBtn(null);fyFamDo('yay','look','look');yield 1.2;
  fyFamAt('deck');fyFamDo('look');FY.view='deck';fyShot(null);yield fyTalk('aboard');
  yield fyAsk('horn','horn','📯 Horn');fyBtn(null);fyHorn(2.2);fyFamDo('yay','look','look');yield fyTalk('hornok');fyFamDo('look');
  /* out across the harbor */
  FY.phase='out';FY.go=true;fyBtn('spy','🔭 Look');FY.spyOn=true;
  const at=(s,k,fn)=>({s,k,fn});
  const plan=[at(40,'bowstern'),at(120,'port'),at(170,'stbd'),at(250,'custom',()=>fyLook('custom')),at(340,'towers',()=>fyLook('towers')),at(420,'buoy'),at(500,'rrr'),
    at(620,'logan',()=>fyLook('logan')),at(700,'plane',()=>{if(W.lander)W.lander.t=0;}),at(820,'knots'),at(900,'castle',()=>fyLook('castle')),at(1060,'wake',()=>fyLook('wake')),at(1240,'lobster',()=>fyLook('lob')),
    at(1400,'spectacle',()=>fyLook('spect')),at(1520,'seals',()=>fyLook('seals')),at(1620,'tide'),at(1720,'steer'),at(2160,'eggs',()=>fyLook('eggs')),at(2300,'compass'),at(2520,'georges',()=>fyLook('fort'))];
  for(const q of plan){yield ()=>FY.s>=q.s;if(q.fn)q.fn();if(q.k==='steer'){yield* fySteer();continue;}fyFamDo(q.k==='plane'||q.k==='seals'?'yay':'look');yield fyTalk(q.k,.2);FY.look=null;}
  yield ()=>FY.s>=W.len-6;FY.go=false;FY.v=0;fyBtn(null);FY.spyOn=false;
  /* Georges Island */
  FY.phase='island';fyShot('dock');yield fyAsk('dock','rope','🪢 Throw the rope');fyBtn(null);addStar(1);snd.ding();yield fyTalk('dockok');
  fyFamAt('dock');fyFamDo('look');yield 1.2;fyShot('gate');yield fyTalk('fort');fyFamAt('fort');fyShot('inside');fyFamDo('yay','look','look');yield fyTalk('inside');
  fyShot('cannon');yield fyAsk('cannon','cannon','💥 The cannon');fyBtn(null);addStar(1);yield fyTalk('cannon');
  fyShot('light');fyFamDo('point','look','look');yield fyAsk('light','light','🗼 The lighthouse');fyBtn(null);addStar(1);
  fyShot('picnic');fyFamDo('clap','look','look');yield fyTalk('picnic');yield 2;
  /* home at sunset */
  FY.phase='back';fyShot('dock');fyFamAt('dock');yield fyTalk('back');fyFamAt('deck');FY.view='deck';fyShot(null);FY.dir=-1;FY.s=W.len-8;FY.go=true;FY.spyOn=true;fyBtn('spy','🔭 Look');
  const back=[at(2400,'sunset',()=>{FY.toNight=1;}),at(2100,'lights',()=>{FY.view='out';fyShot(null);}),at(1700,'beam',()=>{FY.view='stern';}),at(1300,'rrr2',()=>{FY.view='deck';})];
  for(const q of back){yield ()=>FY.s<=q.s;if(q.fn)q.fn();yield fyTalk(q.k,.2);}
  yield ()=>FY.s<=14;FY.go=false;FY.v=0;fyBtn(null);fyHorn(1.2);
  FY.phase='done';FY.look=null;FY.spy=null;fyFamAt('wharf');fyFamDo('yay');fyShot('wharf');confetti();snd.fanfare();addStar(3);yield fyTalk('home');FY.fin=true;
  FY.homeT=setTimeout(()=>{if(mode==='ferry'&&FY.fin)setMode('menu');},6000);}
/* the steering part: the captain lets her drive between five pairs of buoys */
function* fySteer(){const W=FY.W;FY.view='wheel';fyShot(null);yield fyTalk('steer',.2);FY.steer=true;$('fyL').classList.remove('hide');$('fyR').classList.remove('hide');
  FY.gates=[];for(let i=0;i<5;i++)FY.gates.push({s:FY.s+90+i*80,off:(i%2?1:-1)*(10+Math.random()*12),done:false,obj:fyGate()});FY.gi=0;
  for(const gt of FY.gates){const tr=gt.obj;yield ()=>{fyGatePlace(gt);const d=gt.s-FY.s;if(d<70&&!gt.told){gt.told=1;const k=gt.off>FY.lat?'steerL':'steerR';/* left of travel = +lateral */if(Math.abs(gt.off-FY.lat)>4){fyBig(FY_SAY[k][0],FY_SAY[k][1],1500);say(FY_SAY[k][2]);}}return FY.s>=gt.s;};
    if(Math.abs(FY.lat-gt.off)<11){addStar(1);snd.ding();fyBig('⭐','Through the buoys!',1400);if(!FY.said.steerOk){FY.said.steerOk=1;say(FY_SAY.steerOk[2]);}}else{tone(330,.15,'triangle',.08);}
    yield .3;tr.visible=false;}
  FY.steer=false;$('fyL').classList.add('hide');$('fyR').classList.add('hide');FY.latT=0;yield fyTalk('steerDone');FY.view='deck';}
function fyGate(){const W=FY.W,g=new THREE.Group();[1,-1].forEach(s=>{const b=new THREE.Group();b.position.x=s*10;g.add(b);const m=M(s>0?'#d32f2f':'#2e7d32',{roughness:.5});cyl(.9,1.1,1.2,m,0,.5,0,b,12);const c=new THREE.Mesh(new THREE.ConeGeometry(.9,1.8,12),m);c.position.y=1.9;b.add(c);
  const f=new THREE.Mesh(new THREE.SphereGeometry(.35,8,6),new THREE.MeshBasicMaterial({color:0xffe066}));f.position.y=3.2;b.add(f);});W.S.add(g);return g;}
function fyGatePlace(gt){const W=FY.W,u=Math.min(1,Math.max(0,gt.s/W.len)),p=W.curve.getPointAt(u),t=W.curve.getTangentAt(u),nx=t.z,nz=-t.x;gt.obj.position.set(p.x+nx*gt.off,0,p.z+nz*gt.off);gt.obj.rotation.y=Math.atan2(t.x,t.z);gt.obj.position.y=Math.sin(FY.t*1.5+gt.s)*.2;}
function fyHorn(d){try{tone(110,d,'sawtooth',.16);tone(165,d,'sawtooth',.1);tone(220,d,'square',.04);}catch(e){}}

/* ---------- camera shots ---------- */
function fyShot(k){FY.shot=k;FY.snap=true;}
function fyLook(k){FY.look=k;}
function fyCamUpd(dt){const W=FY.W,B=W.boat.g,f=new V3(Math.sin(B.rotation.y),0,Math.cos(B.rotation.y)),r=new V3(-f.z,0,f.x);let P=new V3(),L=new V3(),fov=55;
  const fixed={wharf:[[-30,6,-13],[6,3.6,5]],booth:[[-45,6.5,28],[-45,4.5,10]],gang:[[34,9,30],[10,4,6]],dock:[[W.dock.x-30,10,W.dock.z-40],[W.dock.x+10,4,W.dock.z]],gate:[[FY_LM.georges[0]-140,16,FY_LM.georges[1]-40],[FY_LM.georges[0]-90,12,FY_LM.georges[1]-6]],
    inside:[[FY_LM.georges[0]-6,11.5,FY_LM.georges[1]+8],[FY_LM.georges[0]+12,8.6,FY_LM.georges[1]-10]],cannon:[[FY_LM.georges[0]-14,9,FY_LM.georges[1]+22],[FY_LM.georges[0]-20,7,FY_LM.georges[1]+10]],
    light:[[FY_LM.light[0]-170,24,FY_LM.light[1]+50],[FY_LM.light[0],18,FY_LM.light[1]]],picnic:[[FY_LM.georges[0]+22,10,FY_LM.georges[1]-22],[FY_LM.georges[0]+14,6,FY_LM.georges[1]-10]]};
  if(FY.shot&&fixed[FY.shot]){const q=fixed[FY.shot];P.set(q[0][0],q[0][1],q[0][2]);L.set(q[1][0],q[1][1],q[1][2]);if(FY.shot==='light')fov=32;}
  else{const by=B.position.y,yaw=FY.yaw||0;
    if(FY.view==='deck'){P.copy(B.position).addScaledVector(f,10.6).add(new V3(0,by+5.1,0));const ld=new V3(Math.sin(B.rotation.y+yaw),0,Math.cos(B.rotation.y+yaw));L.copy(P).addScaledVector(ld,40);L.y+=-5.5+FY.pitch*30;}
    else if(FY.view==='wheel'){P.copy(B.position).addScaledVector(f,5.6).add(new V3(0,by+8.9,0));L.copy(P).addScaledVector(f,60);L.y-=5;fov=62;}
    else if(FY.view==='stern'){P.copy(B.position).addScaledVector(f,-14).add(new V3(0,by+10,0));L.copy(P).addScaledVector(f,-60);L.y+=2;}
    else{P.copy(B.position).addScaledVector(f,-48).addScaledVector(r,22).add(new V3(0,22,0));L.copy(B.position).addScaledVector(f,10);L.y+=4;}
    /* a lesson can swing the camera toward something */
    if(FY.look&&FY.view!=='wheel'){const tgt=FY.look==='wake'?null:FY.look==='fort'?W.fort:W.spot[FY.look];if(FY.look==='wake'){P.copy(B.position).addScaledVector(f,-12).add(new V3(0,12,0));L.copy(B.position).addScaledVector(f,-70);}
      else if(tgt){const tp=tgt.position;L.lerp(new V3(tp.x,(tp.y||10),tp.z),.85);fov=Math.max(28,Math.min(55,1800/Math.max(60,P.distanceTo(tp))*8));}}}
  if(FY.spy){fov=12;L.copy(FY.spy.p);}
  /* cameras riding on the boat move with it exactly (a lagging camera slides back under the top deck) */
  const onBoat=!FY.shot&&!FY.spy&&(FY.view==='deck'||FY.view==='wheel'||FY.view==='stern');
  if(FY.snap){cam.position.copy(P);FY.camL=L.clone();FY.snap=false;}else{if(onBoat)cam.position.copy(P);else cam.position.lerp(P,1-Math.exp(-dt*3));if(onBoat)FY.camL.lerp(L,1-Math.exp(-dt*6));else FY.camL.lerp(L,1-Math.exp(-dt*2.5));}
  /* a gentle roll of the sea */const roll=FY.go?Math.sin(FY.t*.9)*.012:0;cam.up.set(Math.sin(roll),1,0).normalize();cam.lookAt(FY.camL);
  const fv=fov*(innerWidth<innerHeight&&!FY.spy?1.3:1);if(Math.abs(cam.fov-fv)>.05){cam.fov+=(fv-cam.fov)*Math.min(1,dt*3);cam.updateProjectionMatrix();}}

/* ---------- each frame ---------- */
function fyUpd(dt){if(!FY.on||!FY.built)return;const W=FY.W;dt=Math.min(dt,.05)*(FY.warp||1);FY.t+=dt;WU.uT.value+=dt;
  /* the trip runner */if(FY.gen){if(FY.wfn){if(FY.wfn())FY.wfn=null;}else if(FY.wt>0)FY.wt-=dt;if(!FY.wfn&&FY.wt<=0){const r=FY.gen.next();if(r.done)FY.gen=null;else if(typeof r.value==='function')FY.wfn=r.value;else FY.wt=r.value||0;}}
  /* the ferry moves along the channel */const want=FY.go?(FY.steer?11:14):0;FY.v+=(want-FY.v)*Math.min(1,dt*.5);FY.s=Math.min(W.len-4,Math.max(4,FY.s+FY.v*dt*FY.dir));
  if(FY.steer){const st=(FY.in.l?1:0)-(FY.in.r?1:0);FY.latT=Math.max(-30,Math.min(30,FY.latT+st*16*dt));if(FY.lv==='little'&&FY.gates[FY.gi]){}}
  else FY.latT*=Math.exp(-dt*.4);FY.lat+=(FY.latT-FY.lat)*Math.min(1,dt*1.5);
  {const B=W.boat.g,u=FY.s/W.len,p=W.curve.getPointAt(u),t=W.curve.getTangentAt(u);let yaw=Math.atan2(t.x,t.z)+(FY.dir<0?Math.PI:0);yaw+=(FY.latT-FY.lat)*.012*FY.dir;
    if(FY.phase==='wharf'||FY.phase==='done'){B.position.set(32,0,14);yaw=Math.PI/2;}
    else if(FY.phase==='island'){B.position.set(W.dock.x+6,0,W.dock.z+10);yaw=Math.PI/2;}
    else{const nx=t.z,nz=-t.x;B.position.set(p.x+nx*FY.lat,0,p.z+nz*FY.lat);}
    B.position.y=Math.sin(FY.t*1.1)*.18+(FY.go?.25:0);B.rotation.set(Math.sin(FY.t*.8)*.012,yaw,Math.sin(FY.t*.9)*.02);W.wake.visible=FY.v>3;W.wake.scale.z=Math.min(1,FY.v/12);
    W.sun.position.copy(B.position).add(SD.clone().multiplyScalar(300));W.sun.target.position.copy(B.position);
    $('fyKn').innerHTML=Math.round(FY.v*1.94)+'<small>knots</small>';const hd=((yaw*180/Math.PI)%360+360)%360,dirs=['N','NE','E','SE','S','SW','W','NW'];$('fyCo').innerHTML='🧭 '+dirs[Math.round(((180-hd+360)%360)/45)%8];
    const m=$('fyMap').lastChild;if(m)m.style.left=(FY.s/W.len*100)+'%';}
  /* the landing plane at Logan: comes in from the east over the water and touches down */
  if(W.lander&&W.lander.t>=0){const L=W.lander;L.t+=dt;const k=Math.min(1,L.t/14),x=1900-k*1150,y=Math.max(7,160*(1-k)*(1-k)+7);L.m.position.set(x,y,-470);L.m.rotation.set(-.06*(1-k),-Math.PI/2,0);L.m.visible=L.t<20;if(L.t>20)L.t=-1;}
  else if(W.lander)W.lander.m.visible=false;
  /* gulls circle, boats bob, buoys bob and blink, seals nod, the lighthouse turns */
  for(const g of W.gulls){const a=FY.t*.35+g.ph,c=FY.W.boat.g.position;g.g.position.set(c.x+Math.cos(a)*g.r-30+g.o*.05,g.h+Math.sin(FY.t*1.3+g.ph),c.z+Math.sin(a)*g.r);g.g.rotation.y=-a;const fl=Math.sin(FY.t*7+g.ph)*.5;g.g.userData['w1'].rotation.z=fl;g.g.userData['w-1'].rotation.z=-fl;}
  for(const b of W.boats){b.position.y=Math.sin(FY.t+b.id)*.15;}for(const b of W.buoys){b.G.position.y=Math.sin(FY.t*1.4+b.ph)*.18;b.G.rotation.z=Math.sin(FY.t+b.ph)*.05;b.lt.visible=((FY.t*1.2+b.ph)%2.5)<.6||FY.night<.3&&false;}
  for(const s of W.lob)s.position.y=Math.sin(FY.t*1.6+s.id)*.12;W.seals.forEach((s,i)=>{s.children[1].position.y=.35+Math.sin(FY.t*1.5+i)*.08;});
  W.beam.g.rotation.y+=dt*.9;W.beam.m.material.opacity=.05+FY.night*.35;W.lamp.material.emissive.setRGB(FY.night*.9+.15,FY.night*.8+.12,FY.night*.4+.05);
  /* sunset on the way home */if(FY.toNight)FY.night=Math.min(1,FY.night+dt*.05);fyNight();
  /* the family */if(W.F)fyFamUpd();
  /* engine: low rumble with the speed */if(FY.go)engine(.03+FY.v*.004,160+FY.v*12,.02+FY.v*.0015,38+FY.v*2.5);else engine(.01,150,.006,34);
  fyCamUpd(dt);}
function fyNight(){const W=FY.W,n=FY.night;W.hemi.intensity=.9-.55*n;W.sun.intensity=1.9*(1-.75*n);W.sun.color.setRGB(1,.94-.3*n,.84-.5*n);
  const fc=new THREE.Color(C(HAZE)).lerp(new THREE.Color(0x8a5a6a),n*.8);W.S.fog.color.copy(fc);W.S.background=fc;
  for(const m of W.lit)m.emissive.setRGB(n,n,n);W.boat.red.visible=W.boat.grn.visible=true;}
function fyScene(){if(!FY.built)fyBuild();return FY.W.S;}

/* ---------- binoculars: zoom in and find something ---------- */
const FY_SPY=[['seals','🦭','the seals'],['lob','🦞','a lobster buoy'],['tug','🚢','the tugboat'],['light','🗼','the lighthouse'],['eggs','🥚','the giant eggs'],['castle','🏰','the castle fort'],['custom','🕰️','the clock tower'],['logan','✈️','the airport']];
function fySpy(){const W=FY.W;if(FY.spy){FY.spy=null;fyBtn('spy','🔭 Look');return;}const B=W.boat.g.position;let best=null,bd=1e9;for(const q of FY_SPY){const o=W.spot[q[0]];if(!o)continue;const d=B.distanceTo(o.position);if(d>120&&d<bd){bd=d;best=q;}}
  if(!best)return;const o=W.spot[best[0]];FY.spy={k:best[0],p:new V3(o.position.x,(o.position.y||2)+2,o.position.z)};fyBig(best[1],'In the binoculars: '+best[2]+'!',3200);say('Look through the binoculars. Can you see '+best[2]+'?');addStar(1);fyBtn('spy','❌ Done looking');
  clearTimeout(FY.spyT);FY.spyT=setTimeout(()=>{if(FY.spy){FY.spy=null;if(FY.spyOn)fyBtn('spy','🔭 Look');}},7000);}

/* ---------- HUD ---------- */
function fyBig(e,t,ms){const b=$('fyBig');b.innerHTML='<span>'+e+'</span><b>'+t+'</b>';b.style.opacity=1;clearTimeout(FY.bigT);FY.bigT=setTimeout(()=>b.style.opacity=0,ms||3000);}
function fyBtn(k,lab){const b=$('fyAct');FY.tapK=k;if(!k){b.classList.add('hide');return;}b.innerHTML=lab;b.classList.remove('hide');b.classList.toggle('glow',k!=='spy');}
function fyHud(){if($('fyHud'))return;const st=document.createElement('style');st.textContent=
  '#fyHud{position:fixed;inset:0;z-index:7;pointer-events:none;color:#fff;font-family:inherit}#fyHud .hide{display:none!important}#fyHud button{pointer-events:auto;touch-action:manipulation}'+
  '#fyHud .tl{position:absolute;left:10px;top:max(64px,calc(env(safe-area-inset-top) + 56px));display:flex;gap:8px}#fyHud .pl{background:#0008;border-radius:14px;padding:6px 12px;font-weight:800;font-size:20px;line-height:1.05}#fyHud .pl small{display:block;font-size:11px;opacity:.8}'+
  '#fyBig{position:absolute;left:50%;top:15%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:#0009;border-radius:18px;padding:8px 16px;transition:opacity .4s;opacity:0;max-width:92vw}#fyBig span{font-size:34px}#fyBig b{font-size:clamp(18px,4.6vmin,30px)}'+
  '#fyAct{position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);min-height:66px;padding:0 26px;border-radius:22px;background:#fff;color:#1b2550;font-weight:800;font-size:22px;box-shadow:0 6px 0 #0006}#fyAct.glow{animation:fyG 1.1s ease-in-out infinite;background:#ffd23f}@keyframes fyG{50%{transform:translateX(-50%) scale(1.08)}}'+
  '#fyHud .rb2{position:absolute;right:10px;top:max(64px,calc(env(safe-area-inset-top) + 56px));display:flex;flex-direction:column;gap:8px}#fyHud .rb2 button{width:52px;height:52px;border-radius:50%;background:#0008;color:#fff;font-size:24px}'+
  '#fyL,#fyR{position:absolute;bottom:max(18px,env(safe-area-inset-bottom));width:84px;height:84px;border-radius:50%;background:#ffffff3a;border:3px solid #fffb;color:#fff;font-size:34px}#fyL{left:14px}#fyR{right:14px}#fyL.on,#fyR.on{background:#ffffff88}'+
  '#fyMap{position:absolute;left:12%;right:12%;bottom:max(96px,calc(env(safe-area-inset-bottom) + 92px));height:6px;background:#ffffff55;border-radius:3px}#fyMap i{position:absolute;top:-9px;font-style:normal;font-size:20px;transform:translateX(-50%)}#fyMap b{position:absolute;top:-5px;width:16px;height:16px;border-radius:50%;background:#ffd23f;border:2px solid #fff;transform:translateX(-50%)}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='fyHud';h.className='hide';
  h.innerHTML='<div class="tl"><div class="pl" id="fyKn">0<small>knots</small></div><div class="pl" id="fyCo">🧭 E</div></div><div class="rb2"><button id="fyCam" aria-label="Camera">🎥</button><button id="fyFast" aria-label="Faster">⏩</button></div>'+
   '<div id="fyBig"></div><div id="fyMap"><i style="left:0">⚓</i><i style="left:100%">🏝️</i><b style="left:0"></b></div><button id="fyAct" class="hide"></button><button id="fyL" class="hide" aria-label="Steer left">◀</button><button id="fyR" class="hide" aria-label="Steer right">▶</button>';
  document.body.appendChild(h);
  $('fyAct').onclick=()=>{audioInit();if(FY.tapK==='spy'){fySpy();return;}FY.tap=FY.tapK;};
  $('fyCam').onclick=()=>{if(FY.shot)return;const o=['deck','out','wheel','stern'];FY.view=o[(o.indexOf(FY.view)+1)%o.length];FY.yaw=0;FY.pitch=0;};
  $('fyFast').onclick=()=>{FY.warp=FY.warp>1?1:3;$('fyFast').style.background=FY.warp>1?'#2e9e57':'#0008';};
  const hold=(id,k)=>{const b=$(id),on=e=>{e.preventDefault();FY.in[k]=1;b.classList.add('on');},off=()=>{FY.in[k]=0;b.classList.remove('on');};b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,off));};
  hold('fyL','l');hold('fyR','r');
  /* drag to look around from the deck */let id=null,lx=0,ly=0;canvas.addEventListener('pointerdown',e=>{if(mode!=='ferry'||FY.view!=='deck'||FY.shot)return;id=e.pointerId;lx=e.clientX;ly=e.clientY;});
  addEventListener('pointermove',e=>{if(e.pointerId!==id)return;FY.yaw=Math.max(-2.6,Math.min(2.6,FY.yaw-(e.clientX-lx)*.006));FY.pitch=Math.max(-.4,Math.min(.4,FY.pitch-(e.clientY-ly)*.003));lx=e.clientX;ly=e.clientY;});
  addEventListener('pointerup',e=>{if(e.pointerId===id)id=null;});
  addEventListener('keydown',e=>{if(mode!=='ferry')return;if(e.key==='ArrowLeft')FY.in.l=1;else if(e.key==='ArrowRight')FY.in.r=1;else if(e.key===' '||e.key==='Enter'){if(FY.tapK)$('fyAct').click();}else return;e.preventDefault();e.stopPropagation();},true);
  addEventListener('keyup',e=>{if(mode!=='ferry')return;if(e.key==='ArrowLeft')FY.in.l=0;else if(e.key==='ArrowRight')FY.in.r=0;},true);}
function fyEnter(){fyHud();fyBuild();FY.on=true;FY.id++;FY.in={};FY.t=0;FY.warp=1;FY.fin=false;FY.said={};FY.look=null;FY.spy=null;FY.toNight=0;FY.night=0;FY.go=false;FY.steer=false;FY.view='deck';FY.lat=FY.latT=0;FY.wt=0;FY.wfn=null;
  FY.camL=new V3();FY.lv='kid';$('fyHud').classList.remove('hide');$('fyL').classList.add('hide');$('fyR').classList.add('hide');$('fyFast').style.background='#0008';const cb=$('camb');if(cb)cb.classList.add('hide');
  cam.near=.3;cam.far=9000;cam.updateProjectionMatrix();FY.W.gates=[];FY.gen=fyTrip();}
function fyLeave(){FY.on=false;FY.gen=null;clearTimeout(FY.homeT);clearTimeout(FY.spyT);const h=$('fyHud');if(h)h.classList.add('hide');try{engine(0,200,0,40);}catch(e){}cam.up.set(0,1,0);cam.far=14000;cam.updateProjectionMatrix();
  if(FY.gates)FY.gates.forEach(g=>{if(g.obj&&g.obj.parent)g.obj.parent.remove(g.obj);});FY.gates=[];}
