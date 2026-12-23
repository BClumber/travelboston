'use strict';
/* =====================================================================
   DRUMLIN FARM (mode 'drumlin'): Mass Audubon's Drumlin Farm Wildlife Sanctuary in Lincoln, as it really is laid out.
   The girl, Mom and Dad check in at the Nature Center at the top, walk down the welcome hill past the Nature Play Area's
   spiral, meet the miniature donkeys (Vinny and Martin) by the Red Barn in the middle of the farm, visit the farmyard
   (cows, pigs, sheep, goats, chickens: collect the eggs), then ride the tractor hayride, which picks up at the Red Barn,
   past the crop fields and up the drumlin: a hill the glaciers left long ago, high enough to see Mount Wachusett on a
   clear day. Then Bird Hill (owls, hawks, a turkey vulture, a pheasant), New England Wildlife (the red fox at the edge of
   the forest and field, a rabbit, a skunk, wild turkeys), the Ice Pond (frogs, a turtle on a log), the Forest Discovery
   Trail (the giant bird nest with eggs, woodchuck tunnels, the rhododendron tunnel, the stump jump), and the farm stand.
   Map squeezed (right order and direction, not true distance). Mass Audubon's own names for its places; no logos.
   Seasons follow the game (seasons.js): snow in winter, orange leaves in fall, baby lambs and goat kids in spring.
   Found on the Car Ride (the brown Drumlin Farm sign) and in the grown-up secret panel.
   People are the dance.js figures; the fox, owls and hawk are the Blue Hills ones.
   ===================================================================== */
const DF={on:false,built:false,W:null,t:0,gen:null,wt:0,wfn:null,shot:null,tap:null,tapK:null,fin:false,homeT:0,warp:1,ride:false,s:0,v:0,cnt:0,need:0};
const DF_SAY={
  hello:['🚜','Drumlin Farm!','Welcome to Drumlin Farm! It is a real working farm, and a wildlife sanctuary too. Mom and Dad are here with you!'],
  checkin:['🎟️','Check in','First we check in at the window of the Nature Center and get a map of the farm. Tap the window!'],
  checkok:['🗺️','Here is our map','Here is our map! It shows the barns, the trails, the pond, and the big hill.'],
  welcome:['🚶','The welcome hill','Now we walk down the welcome hill. Everything on the farm is down below.'],
  spiral:['🌀','The Nature Play Area','Halfway down is the Nature Play Area. Let us walk the spiral! Tap each step around and around.'],
  spiralok:['🌀','Around and around!','Around and around to the middle! You did it!'],
  barn:['🏚️','The Red Barn','This is the Red Barn, right in the middle of the farm. The hayride starts here.'],
  donkeys:['🫏','The miniature donkeys','Look! Two little donkeys, Vinny and Martin. Miniature donkeys are small, with long fuzzy ears. Tap to say hello!'],
  heehaw:['🫏','Hee-haw!','Hee-haw! That is how a donkey talks!'],
  cows:['🐄','The cows','Here are the cows. Cows eat grass and hay all day long, and they chew and chew. Moo!'],
  pigs:['🐖','The pigs','The pigs are so happy in the mud! Mud keeps them cool, like sunscreen. Oink oink!'],
  sheep:['🐑','Sheep and goats','The sheep have thick, woolly coats. The farmers shear the wool in spring, like a haircut, and it can be made into sweaters!'],
  lambs:['🐑','Baby lambs!','It is spring! Look at the baby lambs and baby goats. They were born this spring. So little!'],
  woolq:['🧶','Who gives us wool?','Who gives us wool for warm sweaters?'],woolok:['🐑','The sheep!','Yes! The sheep gives us wool!'],
  hens:['🐔','The chickens','Cluck cluck! The hens lay eggs in their nest boxes. Let us help collect the eggs. Tap each egg!'],
  eggsok:['🥚','Five eggs!','Five eggs! Gently, gently, into the basket. Eggs can crack!'],
  hayride:['🚜','The hayride!','All aboard the hayride! We sit on the hay bales, and the tractor pulls the wagon around the farm. Hold on!'],
  fields:['🥕','The crop fields','These are the crop fields. The farmers grow vegetables here: carrots, lettuce, tomatoes, and corn. Count the carrots!'],
  carrotok:['🥕','Four carrots!','Four carrots! The vegetables go to the farm stand, so families can take them home.'],
  climb:['⛰️','Up the drumlin','Now the tractor climbs up the big hill. This hill is called a drumlin. That is where the farm gets its name!'],
  glacier:['🧊','A glacier made it','A long, long time ago, a giant sheet of ice called a glacier covered everything here. When the ice melted, it left this smooth, round hill behind.'],
  top:['🔭','The top of the drumlin','We are on the top! It is one of the highest places near Boston. On a clear day you can see Mount Wachusett, a mountain far, far away. Can you find it?'],
  topok:['🏔️','Mount Wachusett!','There it is! Mount Wachusett, way out to the west!'],
  down:['🚜','Back down','Down, down, down the hill. The tractor goes slow and steady.'],
  birdhill:['🦉','Bird Hill','This is Bird Hill. Owls, hawks and other birds who live in Massachusetts are here. Many were hurt and could not live in the wild anymore, so they live here safely.'],
  owl:['🦉','The owl','Owls hunt at night. Their big eyes see in the dark, and they fly with no sound at all. Hoo hoo!'],
  hawk:['🦅','The hawk','Hawks have super sharp eyes. They can see a tiny mouse from high in the sky!'],
  vulture:['🐦‍⬛','The turkey vulture','This is a turkey vulture. Its bald red head looks a little like a turkey. Vultures help clean up nature.'],
  wildlife:['🦊','New England wildlife','This is where the forest meets the field. Lots of animals like to live right at the edge. Can you find the red fox?'],
  foxok:['🦊','The red fox!','The red fox! See its bushy tail with a white tip? Foxes curl it around their nose to stay warm.'],
  critters:['🐇','More neighbors','There is a cottontail rabbit, a striped skunk, and wild turkeys too. Wild turkeys sleep up in the trees at night!'],
  pond:['🐸','The Ice Pond','This is the Ice Pond. Long ago, people cut blocks of ice from it in winter to keep food cold. Look for a frog and a turtle on the log!'],
  pondok:['🐢','A turtle!','A turtle, warming up in the sun on the log!'],
  pondw:['🧊','The Ice Pond','This is the Ice Pond. In winter it freezes solid. Long ago, people cut big blocks of ice from it to keep food cold. Tap the ice!'],
  pondwok:['🐸','Shh, sleeping frogs','The frogs and turtles are asleep in the mud at the bottom of the pond, all winter long. They wake up in spring!'],
  forest:['🌲','The Forest Discovery Trail','The Forest Discovery Trail starts behind the Red Barn. Look at that giant bird nest! You can sit in it like a baby bird. Tap the nest!'],
  nestok:['🪺','Tweet tweet!','Tweet tweet! You are a baby bird in a giant nest, with giant eggs!'],
  tunnel:['🕳️','Woodchuck tunnels','Woodchucks dig long tunnels under the ground. Crawl through the woodchuck tunnel, and then the rhododendron tunnel made of bushes!'],
  stumps:['🪵','The stump jump','Now the stump jump! Jump from stump to stump. Tap each stump!'],
  stumpok:['🪵','Hop hop hop!','Hop, hop, hop! What a great jumper!'],
  stand:['🍎','The farm stand','Last stop, the farm stand! It has vegetables from the fields and eggs from the hens. Mom picks some apples for home.'],
  bye:['👋','Bye bye, Drumlin Farm!','What a day at Drumlin Farm! Bye bye, donkeys! Bye bye, cows! See you next time!']
};
/* the map (x east, z south): Nature Center at the top in the south, the drumlin to the north */
const DF_P={nc:[0,240],spiral:[34,128],barn:[0,0],donk:[30,16],cows:[-70,-12],pigs:[-62,40],sheep:[-120,-46],coop:[46,-36],fields:[190,40],stand:[110,70],drum:[0,-300],bird:[110,-130],wild:[-58,-100],pond:[-140,110],forest:[-170,-170],wach:[-1300,-560]};
function dfH(x,z){/* welcome hill rising to the Nature Center, the drumlin to the north, gentle rolls elsewhere */
  const hill=14*Math.exp(-((x/180)**2+((z-250)/110)**2)),drum=48*Math.exp(-((x/170)**2+((z+300)/120)**2)),roll=1.6*Math.sin(x*.012)*Math.cos(z*.01);return hill+drum+roll;}

function dfBuild(){if(DF.built)return;DF.built=true;dcGeo();const S=new THREE.Scene();S.environment=ENV;
  const ssn=typeof snSeason==='function'?snSeason():'summer',winter=ssn==='winter',fall=ssn==='fall'||ssn==='autumn',spring=ssn==='spring';DF.ssn=ssn;
  S.background=new THREE.Color(winter?0xdfe7ee:0xcfe2f0);S.fog=new THREE.Fog(S.background.clone(),500,3800);
  const hemi=new THREE.HemisphereLight(0xdde8ff,0x5a6a3a,.95),sun=new THREE.DirectionalLight(0xfff2dc,1.8);sun.position.set(200,300,150);if(winter){hemi.intensity=.5;sun.intensity=1.45;sun.color.set(0xffe6c4);sun.position.set(260,190,190);}S.add(hemi,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);{const c=sun.shadow.camera;c.left=c.bottom=-60;c.right=c.top=60;c.near=10;c.far=1000;}
  {const sm=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color(winter?0x9bb7cf:0x4f8fd8)},mid:{value:new THREE.Color(winter?0xd5e0ea:0xb6d8f0)},bot:{value:new THREE.Color(winter?0xeef2f6:0xeef4e6)}},
    vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top,mid,bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>.12?mix(mid,top,smoothstep(.12,.7,h)):mix(bot,mid,smoothstep(-.02,.12,h));gl_FragColor=vec4(c,1.);}'});
    const d=new THREE.Mesh(new THREE.SphereGeometry(4000,32,16),sm);d.frustumCulled=false;d.renderOrder=-10;d.onBeforeRender=(r,sc,c)=>{d.position.copy(c.position);d.updateMatrixWorld();};S.add(d);}
  const W=DF.W={S,sun,spot:{},anim:[]};const add=o=>{S.add(o);return o;},std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:.9},o||{})),VC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});W.VC=VC;
  /* ground: a big field with the drumlin and the welcome hill, grass (or snow), mown paths and crop rows painted on */
  {const g=new THREE.PlaneGeometry(2400,2400,160,160);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=[];const gc=new THREE.Color(winter?'#d5dee8':fall?'#8a9a4a':'#6f9e4a'),gc2=new THREE.Color(winter?'#c3cfdd':fall?'#a08a40':'#5f8f3f');
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,dfH(x,z));const n=.5+.5*Math.sin(x*.05)*Math.cos(z*.043);const c=gc.clone().lerp(gc2,n);col.push(c.r,c.g,c.b);}
    g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));m.receiveShadow=true;add(m);}
  const at=(x,z,o)=>{o.position.set(x,dfH(x,z),z);return add(o);};
  /* far hills all around, and Mount Wachusett to the west */
  {for(let i=0;i<24;i++){const a=i/24*Math.PI*2;if(Math.abs(((a-3.55)+9.42)%6.283-3.14)<.45)continue;const r=1700+Math.random()*300,h=60+Math.random()*90;const m=new THREE.Mesh(new THREE.ConeGeometry(260+Math.random()*200,h,16),std(winter?'#c9d6e0':'#7d9a86'));m.position.set(Math.cos(a)*r,h/2-10,Math.sin(a)*r);add(m);}
    const w=new THREE.Mesh(new THREE.ConeGeometry(420,260,24),std('#8197b4'));w.position.set(DF_P.wach[0],120,DF_P.wach[1]);add(w);const wc=new THREE.Mesh(new THREE.ConeGeometry(150,70,16),std(winter?'#f4f7fa':'#8fa2bf'));wc.position.set(DF_P.wach[0],220,DF_P.wach[1]);add(wc);W.spot.wach={position:new V3(DF_P.wach[0],140,DF_P.wach[1])};}
  /* trees: woods around the edges and the Forest Discovery Trail */
  {const pts=[];const tryAdd=(x,z)=>{if(Math.hypot(x-DF_P.barn[0],z-DF_P.barn[1])<70||Math.abs(x)<40&&z>-40&&z<240||x>120&&x<320&&z>-30&&z<130||Math.hypot(x,z+300)<140)return;pts.push([x,z]);};
    for(let i=0;i<500;i++){const a=Math.random()*6.283,r=260+Math.random()*420;tryAdd(Math.cos(a)*r,Math.sin(a)*r);}for(let i=0;i<160;i++){const x=DF_P.forest[0]+(Math.random()-.5)*130,z=DF_P.forest[1]+(Math.random()-.5)*110;if(Math.hypot(x-DF_P.forest[0],z-DF_P.forest[1])>24)tryAdd(x,z);}
    const crownC=winter?'#5a6a5a':fall?'#d0742a':'#3f7a3a',crownC2=winter?'#3f5a45':fall?'#e0a030':'#4f8a40';
    const tm=new THREE.InstancedMesh(flCrown(5.4,1),flFix(flLeaf({color:winter?'#ffffff':fall?'#e08a3a':'#5b9444'}),winter?'winter':'summer'),pts.length),tm2=new THREE.InstancedMesh(flPine(3.6,13,1),flFix(flNeedle({color:winter?'#8fae90':'#5f8a5c'}),winter?'winter':'summer'),pts.length),tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(.4,.55,6,6),std('#5a3d26'),pts.length);
    const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new V3(),hide=new V3(0,-999,0);pts.forEach((p,i)=>{const k=.8+Math.random()*.7,y=dfH(p[0],p[1]),pine=Math.random()<.35;m4.compose(new V3(p[0],y+3*k,p[1]),q,s.set(k,k,k));tr.setMatrixAt(i,m4);
      m4.compose(pine?hide:new V3(p[0],y+8*k,p[1]),q,s.set(k*1.1,k,k*1.1));tm.setMatrixAt(i,m4);m4.compose(pine?new V3(p[0],y+9*k,p[1]):hide,q,s.set(k,k,k));tm2.setMatrixAt(i,m4);});tm.castShadow=tm2.castShadow=true;add(tm);add(tm2);add(tr);}
  /* farm road: a mown/dirt path down the welcome hill and around the hayride loop */
  const road=(pts,w,col)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(p[0],0,p[1])),false);const n=Math.max(20,(c.getLength()/3)|0),pos=[],idx=[];for(let i=0;i<=n;i++){const u=i/n,p=c.getPointAt(u),t=c.getTangentAt(u),nx=t.z,nz=-t.x;
      [1,-1].forEach(sd=>{const x=p.x+nx*w/2*sd,z=p.z+nz*w/2*sd;pos.push(x,dfH(x,z)+.08,z);});if(i<n){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    const m=new THREE.Mesh(g,std(col,{side:THREE.DoubleSide}));m.receiveShadow=true;add(m);return c;};
  road([[0,240],[10,180],[30,128],[10,60],[0,14]],5,winter?'#cfd3d6':'#b8a37e');
  W.loop=road([[8,-6],[80,10],[160,0],[260,-20],[240,-130],[140,-220],[60,-290],[0,-312],[-60,-290],[-120,-220],[-140,-120],[-90,-40],[-30,-12],[8,-6]],6,winter?'#cfd3d6':'#a8916a');
  /* crop fields: rows of vegetables (or bare winter rows) east of the barn, and the farm stand */
  {const rows=new THREE.InstancedMesh(new THREE.BoxGeometry(110,.6,1.4),std(winter?'#e9eef2':'#4f8a32'),20),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new V3(1,1,1);for(let i=0;i<20;i++){const z=-10+i*5,x=DF_P.fields[0];m4.compose(new V3(x,dfH(x,z)+.3,z),q,s);rows.setMatrixAt(i,m4);}add(rows);
    if(!winter){for(let i=0;i<10;i++){const corn=new THREE.Mesh(new THREE.ConeGeometry(.6,3,6),std('#7aa83a'));at(DF_P.fields[0]+50+i*1.6,DF_P.fields[1]+42,corn).position.y+=1.5;}}
    const [x,z]=DF_P.stand,G=at(x,z,new THREE.Group());box(8,3,4,std('#a33a2a'),0,1.5,0,G);box(9,.4,5,std('#e9e2d2'),0,3.4,0,G);box(8,.9,1.4,std('#7a5a3a'),0,1.1,2.6,G);
    [['#e53935',-3],['#fb8c00',-1],['#43a047',1],['#fdd835',3]].forEach(q=>{for(let k=0;k<4;k++){const f=new THREE.Mesh(new THREE.SphereGeometry(.25,8,6),std(q[0]));f.position.set(q[1]+(k%2)*.4,1.7,2.4+(k>>1)*.4);G.add(f);}});W.spot.stand=G;}
  /* --- buildings --- */
  {/* the Nature Center at the top of the welcome hill: low, wooden, solar panels on the roof, the admission window */
   const [x,z]=DF_P.nc,G=at(x,z,new THREE.Group());G.rotation.y=Math.PI;const wbd=flBoards('#9a7a58');wbd.repeat.set(5,1.6);box(40,7,14,new THREE.MeshStandardMaterial({map:wbd,roughness:.85}),0,3.5,0,G);{const fr=std('#f0ebdf'),gl=new THREE.MeshStandardMaterial({color:C('#30424f'),roughness:.06,metalness:.5});[-17,-11.5,13,17].forEach(x=>{box(3,3,.16,fr,x,3.2,7.06,G);box(2.6,2.6,.18,gl,x,3.2,7.09,G);box(.1,2.6,.2,fr,x,3.2,7.1,G);box(2.6,.1,.2,fr,x,3.2,7.1,G);});box(2.6,4.4,.2,std('#4a5f3f'),0,2.2,7.08,G);box(1.8,2.2,.24,gl,0,2.9,7.1,G);for(let i=0;i<8;i++)box(.3,7,.3,std('#6b5238'),-19.4+i*5.54,3.5,7.6,G);flBench(G,-14.2,8.4,0,0);flBench(G,9.6,8.4,0,0);}const rf=box(42,1,16,std('#3a3f47'),0,7.5,0,G);for(let i=0;i<8;i++){const p=box(4,.15,6,new THREE.MeshStandardMaterial({color:C('#1f3a6b'),metalness:.6,roughness:.2}),-15+i*4.3,8.3,0,G);p.rotation.x=-.35;}
   box(3,2,.2,std('#bfe3f2',{roughness:.1}),6,3,7.1,G);const sg=cvs(512,96,(c,w,h)=>{c.fillStyle='#f4ecdc';c.fillRect(0,0,w,h);c.fillStyle='#3a2a1a';c.font='800 44px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('DRUMLIN FARM',w/2,h/2);});
   const s1=new THREE.Mesh(new THREE.PlaneGeometry(14,2.6),new THREE.MeshBasicMaterial({map:sg}));s1.position.set(-6,5.4,7.1);G.add(s1);W.spot.nc=G;}
  const redBarn=(x,z,w,d,h,rot,col)=>{const G=at(x,z,new THREE.Group());G.rotation.y=rot||0;const rbd=flBoards(col||'#a33a2a',1);rbd.repeat.set(3,1);const rm=new THREE.MeshStandardMaterial({map:rbd,roughness:.88}),tr=std('#f4f2ea');box(w,h,d,rm,0,h/2,0,G);
    const sh=new THREE.Shape(),r=w/2;sh.moveTo(-r-.5,0);sh.lineTo(-r*.72,h*.42);sh.lineTo(0,h*.62);sh.lineTo(r*.72,h*.42);sh.lineTo(r+.5,0);sh.lineTo(-r-.5,0);
    const e=new THREE.ExtrudeGeometry(sh,{depth:d+1,bevelEnabled:false});e.translate(0,h,-(d+1)/2);const roof=new THREE.Mesh(e,std(winter?'#eef2f6':'#4a4a4a'));G.add(roof);const gab=new THREE.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false});
    [d/2+.05,-d/2-.25].forEach(zz=>{const gm=new THREE.Mesh(gab,std(col||'#98382a'));gm.scale.set(.96,.96,1);gm.position.set(0,h,zz);G.add(gm);});
    box(w*.32,h*.62,.3,std('#7a2a1e'),0,h*.31,d/2+.1,G);[1,-1].forEach(s=>{const x1=box(w*.32*1.4,.3,.32,tr,0,h*.31,d/2+.18,G);x1.rotation.z=s*.9;});box(w*.32,.3,.34,tr,0,h*.62,d/2+.2,G);box(.3,h*.62,.34,tr,-w*.16,h*.31,d/2+.2,G);box(.3,h*.62,.34,tr,w*.16,h*.31,d/2+.2,G);
    box(w*.12,w*.12,.3,std('#2a2a2a'),0,h*1.25,d/2+.2,G);G.traverse(o=>{if(o.isMesh)o.castShadow=true;});return G;};
  W.spot.barn=redBarn(DF_P.barn[0],DF_P.barn[1],22,30,9,0);redBarn(DF_P.cows[0]-8,DF_P.cows[1]-22,16,14,6,.3,'#8a3a2c');redBarn(DF_P.pigs[0]-14,DF_P.pigs[1]+14,12,10,5,-.4,'#9a4a34');
  {/* the chicken coop with nest boxes */const [x,z]=DF_P.coop,G=at(x,z,new THREE.Group());box(8,4,6,std('#e9d39a'),0,2,0,G);const r=box(9,.4,7,std('#7a2a1e'),0,4.4,0,G);r.rotation.z=.15;box(1.2,1.6,.2,std('#3a2a1a'),-2,1,3.05,G);W.spot.coop=G;}
  {/* New England Wildlife Explorations: a long low building with a fenced yard at the forest edge */const [x,z]=DF_P.wild,G=at(x,z,new THREE.Group());box(24,5,10,std('#7a5a3a'),0,2.5,-8,G);box(26,.6,12,std('#3a3f47'),0,5.3,-8,G);
    const sg=cvs(512,96,(c,w,h)=>{c.fillStyle='#2f5a37';c.fillRect(0,0,w,h);c.fillStyle='#f4ecdc';c.font='700 36px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('New England Wildlife',w/2,h/2);});const s1=new THREE.Mesh(new THREE.PlaneGeometry(12,2.2),new THREE.MeshBasicMaterial({map:sg}));s1.position.set(0,4,-2.9);G.add(s1);W.spot.wild=G;}
  /* fences: split-rail around the pastures */
  const fence=(cx,cz,rx,rz)=>{const n=Math.round((rx+rz)*1.2),posts=new THREE.InstancedMesh(new THREE.BoxGeometry(.25,1.4,.25),std('#8a6a4a'),n),rails=new THREE.InstancedMesh(new THREE.BoxGeometry(.12,.12,1),std('#9a7a5a'),n*2),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new V3();
    let pv=null;for(let i=0;i<n;i++){const a=i/n*6.283,x=cx+Math.cos(a)*rx,z=cz+Math.sin(a)*rz,y=dfH(x,z);m4.compose(new V3(x,y+.7,z),q.identity(),s.set(1,1,1));posts.setMatrixAt(i,m4);
      const a2=(i+1)/n*6.283,x2=cx+Math.cos(a2)*rx,z2=cz+Math.sin(a2)*rz,L=Math.hypot(x2-x,z2-z);q.setFromEuler(new THREE.Euler(0,Math.atan2(x2-x,z2-z),0));[.5,1.1].forEach((hh,k)=>{m4.compose(new V3((x+x2)/2,y+hh,(z+z2)/2),q,s.set(1,1,L));rails.setMatrixAt(i*2+k,m4);});}add(posts);add(rails);};
  fence(DF_P.cows[0],DF_P.cows[1],22,16);fence(DF_P.pigs[0],DF_P.pigs[1],14,11);fence(DF_P.sheep[0],DF_P.sheep[1],28,20);fence(DF_P.donk[0],DF_P.donk[1],9,7);fence(DF_P.coop[0],DF_P.coop[1]+4,10,8);fence(DF_P.wild[0],DF_P.wild[1]+4,16,9);
  /* mud for the pigs */{const m=new THREE.Mesh(new THREE.CircleGeometry(7,20),std('#5a3d26',{roughness:.6}));m.rotation.x=-Math.PI/2;at(DF_P.pigs[0]+2,DF_P.pigs[1],m).position.y+=.12;}
  /* the Ice Pond, with a log and lily pads */{const [x,z]=DF_P.pond,y=dfH(x,z);const pd=new THREE.Mesh(new THREE.CircleGeometry(1,32),winter?std('#b4d3e6',{roughness:.15}):std('#3a6a7a',{roughness:.08,metalness:.3}));pd.scale.set(30,20,1);pd.rotation.x=-Math.PI/2;pd.position.set(x,y+.35,z);add(pd);
    const lg=cyl(.6,.7,9,std('#6a4a2a'),x+6,y+.7,z+4,S,10);lg.rotation.z=Math.PI/2;lg.rotation.y=.4;if(!winter)for(let i=0;i<8;i++){const lp=new THREE.Mesh(new THREE.CircleGeometry(.9,12),std('#4f8a32'));lp.rotation.x=-Math.PI/2;lp.position.set(x-10+Math.random()*20,y+.45,z-6+Math.random()*12);add(lp);}
    W.spot.pond={position:new V3(x,y,z)};W.pondY=y;}
  /* Bird Hill: wire-mesh enclosures up a little path */
  {const mesh=cvs(64,64,(c,w,h)=>{c.strokeStyle='rgba(60,60,60,.55)';c.lineWidth=2;for(let i=0;i<=64;i+=8){c.beginPath();c.moveTo(i,0);c.lineTo(i,64);c.moveTo(0,i);c.lineTo(64,i);c.stroke();}});mesh.wrapS=mesh.wrapT=THREE.RepeatWrapping;mesh.repeat.set(14,8);
    const mm=new THREE.MeshBasicMaterial({map:mesh,transparent:true,depthWrite:false,side:THREE.DoubleSide});W.aviary=[];
    for(let i=0;i<4;i++){const x=DF_P.bird[0]-18+i*12,z=DF_P.bird[1]-(i%2)*4,G=at(x,z,new THREE.Group());box(9,.4,8,std('#7a6a5a'),0,5.2,0,G);[-4.4,4.4].forEach(xx=>box(.3,5,.3,std('#6a5a4a'),xx,2.5,4,G));
      const fr=new THREE.Mesh(new THREE.PlaneGeometry(9,5),mm);fr.position.set(0,2.5,4);G.add(fr);box(.4,2,.4,std('#6a4a2a'),0,1,0,G);box(3,.3,.3,std('#6a4a2a'),0,2.1,0,G);W.aviary.push(G);}W.spot.bird={position:new V3(DF_P.bird[0],4,DF_P.bird[1])};}
  /* Nature Play Area: a spiral of stepping stumps */
  {const [x,z]=DF_P.spiral;W.spiral=[];for(let i=0;i<12;i++){const a=i*.75,r=7-i*.5,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;const st=cyl(.6,.7,.6,std('#8a6a4a'),0,0,0,null,10);at(px,pz,st).position.y+=.3;W.spiral.push(st);}W.spot.spiral={position:new V3(x,dfH(x,z),z)};}
  /* Forest Discovery Trail: the giant nest with eggs, the woodchuck tunnels, the rhododendron tunnel, the stumps */
  {const [x,z]=DF_P.forest,y=dfH(x,z),G=at(x,z,new THREE.Group());const nest=new THREE.Mesh(new THREE.TorusGeometry(3,1.1,10,28),std('#7a5a3a'));nest.rotation.x=Math.PI/2;nest.position.y=.9;G.add(nest);
    for(let i=0;i<40;i++){const tw=cyl(.06,.06,3,std('#6a4a2a'),Math.cos(i)*3.2,1.2+(i%3)*.3,Math.sin(i)*3.2,G,4);tw.rotation.set(Math.random(),Math.random()*3,Math.random());}
    for(let i=0;i<3;i++){const e=new THREE.Mesh(new THREE.SphereGeometry(.7,14,10),std('#9fd4e6',{roughness:.4}));e.scale.y=1.3;e.position.set(-1+i,.9,(i%2)*.8-.4);G.add(e);}W.nest=G;
    const tub=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,8,16,1,true),std('#6a4a2a',{side:THREE.DoubleSide}));tub.rotation.z=Math.PI/2;tub.position.set(10,1,6);G.add(tub);
    for(let i=0;i<6;i++){const a=new THREE.Mesh(new THREE.TorusGeometry(2.4,.9,8,16,Math.PI),std('#2f6a3a'));a.position.set(-12,0,i*1.6-4);G.add(a);}
    W.stumps=[];for(let i=0;i<6;i++){const st=cyl(.55,.65,.5+((i*3)%4)*.15,std('#7a5a3a'),6+i*1.8,.3,-6+(i%2)*1.2,G,10);W.stumps.push(st);}W.spot.forest=G;}
  /* --- animals --- */
  const A=W.A={};const G=DCG;
  const mk=(fn,x,z,yaw,sc)=>{const g=new THREE.Group();fn(g);g.scale.setScalar(sc||1);g.rotation.y=yaw||0;at(x,z,g);g.traverse(o=>{o.castShadow=true;o.frustumCulled=false;});W.anim.push({g,y0:g.position.y,ph:Math.random()*6,yaw:yaw||0});return g;};
  const cow=g=>{const b=[];dcPut(b,G.sph,'#f2efe8',0,1.15,0,.48,.46,.92);[[.2,1.3,.3,.25],[-.25,1.1,-.35,.3],[.1,1.45,-.1,.22],[-.3,1.25,.45,.18]].forEach(q=>dcPut(b,G.sph,'#1e1c1a',q[0],q[1],q[2],q[3]*1.3,q[3],q[3]*1.4));
    dcPut(b,G.sph,'#f2efe8',0,1.3,1.02,.24,.26,.32);dcPut(b,G.sph,'#e9a9a0',0,1.18,1.3,.18,.14,.12);dcPut(b,G.sph,'#1e1c1a',0,1.42,1.02,.2,.16,.24);[1,-1].forEach(s=>{dcPut(b,G.sph,'#1e1c1a',s*.27,1.48,.98,.1,.05,.06);dcPut(b,G.cone,'#e9e2c8',s*.13,1.6,.98,.03,.1,.03,0,0,-s*.5);});
    [[.25,.5],[-.25,.5],[.25,-.6],[-.25,-.6]].forEach(q=>{dcPut(b,G.cyl,'#f2efe8',q[0],.45,q[1],.09,.9,.09);dcPut(b,G.cyl,'#2a2522',q[0],.04,q[1],.1,.08,.1);});dcPut(b,G.sph,'#e9a9a0',0,.68,-.3,.18,.12,.2);dcPut(b,G.cyl,'#1e1c1a',0,.9,-.92,.03,.7,.03,.3,0,0);dcMesh(b,VC,g);};
  const pig=g=>{const b=[],pk='#f1b0a8';dcPut(b,G.sph,pk,0,.5,0,.42,.36,.62);dcPut(b,G.sph,pk,0,.6,.62,.26,.24,.24);dcPut(b,G.cyl,'#e8908a',0,.55,.86,.1,.08,.1,Math.PI/2,0,0);[1,-1].forEach(s=>{dcPut(b,G.cone,'#e8908a',s*.14,.85,.58,.08,.14,.05,-.3,0,-s*.3);dcPut(b,G.sph,'#1a1a1a',s*.09,.68,.82,.025,.025,.02);});
    [[.2,.35],[-.2,.35],[.2,-.38],[-.2,-.38]].forEach(q=>dcPut(b,G.cyl,pk,q[0],.16,q[1],.07,.32,.07));dcPut(b,G.sph,'#6a4a2a',.15,.3,-.2,.25,.12,.3);dcMesh(b,VC,g);};
  const sheep=(g,baby)=>{const b=[],w=baby?'#fbf8f0':'#efe9dc';for(let i=0;i<9;i++)dcPut(b,G.sph,w,(i%3-1)*.22,.75+((i/3|0)%2)*.12,(Math.floor(i/3)-1)*.3,.28,.25,.3);dcPut(b,G.sph,'#2a2522',0,.85,.62,.15,.17,.2);[1,-1].forEach(s=>dcPut(b,G.sph,'#2a2522',s*.16,.92,.56,.08,.04,.05));
    [[.16,.3],[-.16,.3],[.16,-.3],[-.16,-.3]].forEach(q=>dcPut(b,G.cyl,'#2a2522',q[0],.28,q[1],.045,.56,.045));dcMesh(b,VC,g);};
  const goat=(g,col)=>{const b=[];dcPut(b,G.sph,col,0,.8,0,.28,.3,.55);dcPut(b,G.sph,col,0,1.12,.55,.14,.17,.22);dcPut(b,G.cone,'#3a2a1a',0,.9,.74,.04,.16,.04,Math.PI,0,0);[1,-1].forEach(s=>{dcPut(b,G.cone,'#8a7a6a',s*.07,1.32,.5,.03,.18,.03,-.6,0,0);dcPut(b,G.sph,col,s*.15,1.15,.5,.1,.03,.05);});
    [[.14,.35],[-.14,.35],[.14,-.35],[-.14,-.35]].forEach(q=>dcPut(b,G.cyl,col,q[0],.3,q[1],.05,.6,.05));dcMesh(b,VC,g);};
  const hen=(g,col)=>{const b=[];dcPut(b,G.sph,col,0,.32,0,.17,.16,.22);dcPut(b,G.sph,col,0,.48,.15,.1,.11,.1);dcPut(b,G.sph,'#d32f2f',0,.6,.15,.03,.06,.07);dcPut(b,G.cone,'#f2c230',0,.47,.27,.03,.07,.03,Math.PI/2,0,0);dcPut(b,G.sph,'#d32f2f',0,.41,.24,.025,.04,.02);
    dcPut(b,G.sph,col,0,.42,-.2,.1,.14,.06,-.5,0,0);[1,-1].forEach(s=>dcPut(b,G.cyl,'#f2c230',s*.06,.08,0,.015,.16,.015));dcMesh(b,VC,g);};
  const donkey=(g,col)=>{const b=[];dcPut(b,G.sph,col,0,.78,0,.28,.3,.55);dcPut(b,G.cyl,col,0,1.0,.45,.13,.4,.13,-.7,0,0);dcPut(b,G.sph,col,0,1.18,.66,.15,.15,.26,.3,0,0);dcPut(b,G.sph,'#e8e2d6',0,1.1,.86,.11,.1,.1);
    [1,-1].forEach(s=>{dcPut(b,G.sph,col,s*.08,1.48,.55,.05,.2,.035,-.2,0,-s*.25);dcPut(b,G.sph,'#2a2522',s*.08,1.5,.56,.025,.12,.02,-.2,0,-s*.25);});dcPut(b,G.box,'#2a2522',0,1.12,.38,.04,.22,.34,-.7,0,0);
    [[.14,.32],[-.14,.32],[.14,-.32],[-.14,-.32]].forEach(q=>{dcPut(b,G.cyl,col,q[0],.32,q[1],.055,.62,.055);dcPut(b,G.cyl,'#2a2522',q[0],.03,q[1],.06,.06,.06);});dcPut(b,G.cyl,col,0,.75,-.56,.025,.4,.025,.4,0,0);dcMesh(b,VC,g);};
  const turkey=g=>{const b=[];dcPut(b,G.sph,'#4a3424',0,.55,0,.24,.25,.3);for(let i=0;i<9;i++){const a=-1.2+i*.3;dcPut(b,G.sph,i%2?'#6a4a30':'#3a2618',Math.sin(a)*.32,.8+Math.cos(a)*.3,-.25,.07,.28,.03,0,0,-a);}
    dcPut(b,G.cyl,'#8a7a9a',0,.85,.25,.05,.35,.05,.3,0,0);dcPut(b,G.sph,'#4a6a9a',0,1.04,.32,.07,.07,.08);dcPut(b,G.sph,'#d32f2f',0,.96,.38,.03,.08,.03);[1,-1].forEach(s=>dcPut(b,G.cyl,'#c9a080',s*.08,.18,0,.02,.36,.02));dcMesh(b,VC,g);};
  const rabbit=g=>{const b=[];dcPut(b,G.sph,'#8a6a4a',0,.18,0,.13,.13,.18);dcPut(b,G.sph,'#8a6a4a',0,.3,.15,.08,.08,.09);[1,-1].forEach(s=>dcPut(b,G.sph,'#8a6a4a',s*.03,.45,.12,.025,.1,.02,-.2,0,0));dcPut(b,G.sph,'#ffffff',0,.2,-.18,.05,.05,.05);dcMesh(b,VC,g);};
  const skunk=g=>{const b=[];dcPut(b,G.sph,'#1a1a1a',0,.2,0,.15,.14,.26);dcPut(b,G.sph,'#f4f4f4',0,.33,0,.05,.03,.24);dcPut(b,G.sph,'#1a1a1a',0,.22,.25,.09,.08,.1);dcPut(b,G.sph,'#f4f4f4',0,.28,.3,.02,.05,.05);
    dcPut(b,G.sph,'#1a1a1a',0,.42,-.32,.12,.22,.1,.5,0,0);dcPut(b,G.sph,'#f4f4f4',0,.46,-.33,.05,.2,.06,.5,0,0);dcMesh(b,VC,g);};
  const vulture=g=>{const b=[];dcPut(b,G.sph,'#1e1a18',0,.5,0,.2,.3,.18);dcPut(b,G.sph,'#2a2522',0,.45,-.1,.22,.32,.08);dcPut(b,G.sph,'#c0392b',0,.86,.08,.07,.07,.08);dcPut(b,G.cone,'#e8e2d6',0,.85,.17,.02,.06,.02,Math.PI/2,0,0);dcPut(b,G.sph,'#1e1a18',0,.76,.04,.08,.06,.08);dcMesh(b,VC,g);};
  const pheasant=g=>{const b=[];dcPut(b,G.sph,'#b5652a',0,.32,0,.16,.15,.22);dcPut(b,G.sph,'#1f5a3a',0,.52,.15,.07,.09,.07);dcPut(b,G.sph,'#d32f2f',.04,.55,.2,.02,.04,.03);dcPut(b,G.sph,'#ffffff',0,.43,.15,.075,.02,.075);dcPut(b,G.box,'#8a5a2a',0,.36,-.5,.04,.04,.6,-.2,0,0);dcMesh(b,VC,g);};
  const frog=g=>{const b=[];dcPut(b,G.sph,'#4f8a32',0,.12,0,.14,.1,.16);[1,-1].forEach(s=>{dcPut(b,G.sph,'#4f8a32',s*.07,.2,.08,.04,.04,.04);dcPut(b,G.sph,'#111',s*.07,.22,.11,.02,.02,.02);});dcMesh(b,VC,g);};
  const turtle=g=>{const b=[];dcPut(b,G.sph,'#3a4a2a',0,.12,0,.28,.13,.34);dcPut(b,G.sph,'#5a6a3a',0,.08,.36,.08,.07,.1);dcMesh(b,VC,g);};
  A.donks=[mk(g=>donkey(g,'#8a7a6a'),DF_P.donk[0]-3,DF_P.donk[1],2.4,1.1),mk(g=>donkey(g,'#5a4a3e'),DF_P.donk[0]+3,DF_P.donk[1]+2,-2.2,1.05)];
  A.cows=[0,1,2].map(i=>mk(cow,DF_P.cows[0]-10+i*9,DF_P.cows[1]+(i%2)*6,.6+i,1.2));A.pigs=[0,1,2].map(i=>mk(pig,DF_P.pigs[0]-5+i*4,DF_P.pigs[1]+(i%2)*3,i*2,1.1));
  A.sheep=[0,1,2,3].map(i=>mk(g=>sheep(g,false),DF_P.sheep[0]-14+i*8,DF_P.sheep[1]+(i%2)*7,i,1.2));A.goats=[mk(g=>goat(g,'#e9e2d6'),DF_P.sheep[0]+16,DF_P.sheep[1]-6,1.2),mk(g=>goat(g,'#6a4a30'),DF_P.sheep[0]+20,DF_P.sheep[1]+4,-2)];
  if(spring){A.lambs=[0,1,2].map(i=>mk(g=>sheep(g,true),DF_P.sheep[0]-8+i*6,DF_P.sheep[1]+10,i*1.5,.6));mk(g=>goat(g,'#e9e2d6'),DF_P.sheep[0]+12,DF_P.sheep[1],.5,.55);}
  A.hens=[0,1,2,3,4].map(i=>mk(g=>hen(g,i%2?'#f4f2ea':'#a0522d'),DF_P.coop[0]-5+i*2.4,DF_P.coop[1]+6+(i%2),i*1.3,1.4));
  A.turkeys=[0,1].map(i=>mk(turkey,DF_P.wild[0]-8+i*3,DF_P.wild[1]+8,i*2,1.2));mk(rabbit,DF_P.wild[0]+5,DF_P.wild[1]+6,1,1.5);mk(skunk,DF_P.wild[0]+9,DF_P.wild[1]+9,-1,1.5);
  try{const fm=W.VC;A.fox=bhFoxMake(fm);at(DF_P.wild[0]-2,DF_P.wild[1]+2,A.fox.g);A.fox.g.scale.setScalar(2.2);A.fox.g.rotation.y=.4;}catch(e){}
  try{const o1=bhOwlMake(W.VC,false),o2=bhOwlMake(W.VC,true);[o1,o2].forEach((o,i)=>{o.g.scale.multiplyScalar(2.2);W.aviary[i].add(o.g);o.g.position.set(0,2.25,0);o.g.rotation.y=.2;});A.owls=[o1,o2];
    const hk=bhHawkMake(W.VC);hk.g.scale.multiplyScalar(1.6);hk.wings.forEach(w=>{w.rotation.z=0;w.scale.set(.22,1,1);});W.aviary[2].add(hk.g);hk.g.position.set(0,2.75,.1);hk.g.rotation.x=-1.3;A.hawk=hk;}catch(e){}
  {const v=new THREE.Group();vulture(v);v.scale.setScalar(2);v.position.set(0,2.2,0);W.aviary[3].add(v);const ph=new THREE.Group();pheasant(ph);ph.scale.setScalar(2);ph.position.set(2,0,1.5);W.aviary[3].add(ph);}
  A.frogs=(winter?[]:[0,1]).map(i=>{const g=new THREE.Group();frog(g);g.scale.setScalar(2.4);g.position.set(DF_P.pond[0]-6+i*5,W.pondY+.5,DF_P.pond[1]-4+i*3);add(g);return g;});
  if(!winter){const t=new THREE.Group();turtle(t);t.scale.setScalar(2);t.position.set(DF_P.pond[0]+6,W.pondY+1.3,DF_P.pond[1]+4);t.rotation.y=.4;add(t);W.spot.turtle=t;}
  /* eggs to collect in the coop, carrots to count in the field (shown when asked) */
  W.eggs=[0,1,2,3,4].map(i=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),std(i%2?'#f4ead8':'#d9a774'));e.scale.y=1.3;e.visible=false;at(DF_P.coop[0]-3+i*1.4,DF_P.coop[1]+3,e).position.y+=.25;return e;});
  /* the tractor and the hay wagon, with straw bales to sit on */
  {const T=new THREE.Group();add(T);W.tractor=T;const gr=std('#2e7d32',{roughness:.5}),yl=std('#f2c230');box(1.6,1.2,3,gr,0,1.4,.6,T);box(1.5,1.4,1.4,gr,0,2.5,-.3,T);box(1.4,.8,.1,std('#bfe3f2',{roughness:.1}),0,2.7,.42,T);cyl(.1,.1,1,std('#333'),.5,2.4,1.6,T,6);
    [[-1,-.6,1.1],[1,-.6,1.1],[-.85,1.6,.55],[.85,1.6,.55]].forEach(q=>{const w=cyl(q[2],q[2],.5,std('#1a1a1a'),q[0],q[2],q[1],T,14);w.rotation.z=Math.PI/2;cyl(q[2]*.5,q[2]*.5,.52,yl,q[0],q[2],q[1],T,10).rotation.z=Math.PI/2;});
    const Wg=new THREE.Group();add(Wg);W.wagon=Wg;box(3,.3,6,std('#8a6a4a'),0,1,0,Wg);[[-1.3,-2],[1.3,-2],[-1.3,2],[1.3,2]].forEach(q=>{const w=cyl(.45,.45,.3,std('#1a1a1a'),q[0],.45,q[1],Wg,12);w.rotation.z=Math.PI/2;});
    const hay=std('#e0c070',{roughness:1});[[-.8,-1.8],[.8,-1.8],[-.8,0],[.8,0],[-.8,1.8],[.8,1.8]].forEach(q=>box(1.2,.6,1.4,hay,q[0],1.45,q[1],Wg));[-1.45,1.45].forEach(x=>box(.1,.8,6,std('#7a5a3a'),x,1.6,0,Wg));
    T.traverse(o=>{if(o.isMesh)o.castShadow=true;});Wg.traverse(o=>{if(o.isMesh)o.castShadow=true;});}
  /* the family */if(typeof dcFig==='function')dfFamily();}
function dfFamily(){const W=DF.W,fam=new THREE.Group();W.S.add(fam);
  const add=o=>{const F=dcFig(o);fam.add(F.g);dcRest(F.cur);dcCalib(F);dcRest(F.cur);F.mv='look';F.px=0;F.pz=0;F.yaw=0;F.g.traverse(m=>m.frustumCulled=false);return F;};
  const K=add({kid:1,L:.46,T:.34,R:.165,A:.34,W:.155,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#f1c9a5',top:'#ff8fbf',sleeve:'tee',b:'flare',bot:'#8a5ad0',leg:'#f6d6e2',shoe:'#ff5fa8',sole:'#c9ced6',hair:'#6a3a1e',hs:'pig',bow:'#ff4f9a'});
  const Mo=add({L:.9,T:.52,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#f0c8a8',top:'#3f8aa0',sleeve:'long',leg:'#2f3a52',shoe:'#e9ecef',sole:'#c9ced6',hair:'#7a4a24',hs:'bun'});
  const Da=add({L:.96,T:.56,R:.155,A:.62,W:.21,lr:.066,ar:.046,fh:.06,fl:.22,skin:'#e0ac85',top:'#5a6f3f',sleeve:'long',leg:'#2a3442',shoe:'#6a4a35',sole:'#2a2018',hair:'#3a2618'});
  if(DF.ssn==='winter'){[K,Mo,Da].forEach(f=>{f.torso.traverse(o=>{if(o.isMesh&&o.material&&o.material.vertexColors)return;});});}
  W.F={K,M:Mo,D:Da,all:[K,Mo,Da],grp:fam};}
/* stand the family at a spot, facing a direction (or on the hay wagon) */
function dfFamAt(x,z,yaw,wagon){const W=DF.W,F=W.F;if(!F)return;F.wagon=!!wagon;if(wagon){if(F.grp.parent!==W.wagon)W.wagon.add(F.grp);F.grp.position.set(0,1.75,0);F.grp.rotation.set(0,0,0);[[F.K,0,0],[F.M,.8,-1.8],[F.D,-.8,-1.8]].forEach(q=>{q[0].px=q[1];q[0].pz=q[2];q[0].yaw=0;q[0].mv='sit';});return;}
  if(F.grp.parent!==W.S)W.S.add(F.grp);F.grp.position.set(x,dfH(x,z),z);F.grp.rotation.set(0,yaw||0,0);[[F.K,0,.3],[F.M,.85,0],[F.D,-.9,0]].forEach(q=>{q[0].px=q[1];q[0].pz=q[2];q[0].yaw=0;if(q[0].mv==='sit')q[0].mv='look';});}
function dfFamDo(k,m,d){const F=DF.W&&DF.W.F;if(!F||F.wagon)return;F.K.mv=k;F.M.mv=m||k;F.D.mv=d||m||k;}
const dfV=new V3();
function dfFamUpd(){const F=DF.W.F;if(!F)return;F.grp.updateMatrixWorld(true);const py=F.grp.getWorldPosition(dfV).y;for(const f of F.all){if(f.mv==='sit'&&typeof DVPOSE!=='undefined')DVPOSE.sit(f.pb,DF.t*1.2,f);else dcEval(f,f.mv,DF.t*1.2,f.pb);f.cur.set(f.pb);dcApply(f,f.cur);f.g.position.y+=py;f.g.updateMatrixWorld(true);}}

/* ---------- the visit ---------- */
function dfTalk(k,gap){const q=DF_SAY[k];dfBig(q[0],q[1],Math.max(3400,rvDur(q[2],q[2].length*.066)*1000+500));say(q[2]);return rvDur(q[2],q[2].length*.066)+(gap||.4);}
function dfAsk(k,btn,lab){dfTalk(k);DF.tap=null;dfBtn(btn,lab);return ()=>DF.tap===btn;}
function dfCount(k,n,emo){dfTalk(k);DF.cnt=0;DF.need=n;dfChips(n,emo);return ()=>DF.cnt>=n;}
function dfPick(k,opts){dfTalk(k);DF.picked=null;dfChoices(opts);return ()=>DF.picked!==null;}
/* camera shots: [where the camera is, what it looks at], relative to a place on the map */
function dfShot(x,z,dx,dy,dz,lx,ly,lz){const y=dfH(x,z);DF.shot={P:new V3(x+dx,y+dy,z+dz),L:new V3(x+(lx||0),y+(ly||1.5),z+(lz||0))};DF.snap=true;}
function* dfVisit(){const W=DF.W,P=DF_P,spring=DF.ssn==='spring';DF.ride=false;
  /* the Nature Center */dfFamAt(P.nc[0]-4,P.nc[1]-14,Math.PI);dfShot(P.nc[0],P.nc[1],-10,4,-32,0,4,0);yield dfTalk('hello');
  yield dfAsk('checkin','win','🎟️ The window');dfBtn(null);snd.ding();addStar(1);yield dfTalk('checkok');
  /* down the welcome hill to the spiral */dfFamAt(10,180,Math.PI);dfShot(10,180,6,5,14,0,-1,-30);yield dfTalk('welcome');
  dfFamAt(P.spiral[0]-2,P.spiral[1]+10,Math.PI);dfShot(P.spiral[0],P.spiral[1],-8,7,14,0,0,0);yield dfCount('spiral',6,'🪵');dfChipsOff();addStar(1);dfFamDo('yay');yield dfTalk('spiralok');dfFamDo('look');
  /* the Red Barn and the donkeys */dfFamAt(P.barn[0]+6,P.barn[1]+22,Math.PI);dfShot(P.barn[0],P.barn[1],18,7,34,0,5,0);yield dfTalk('barn');
  dfFamAt(P.donk[0],P.donk[1]+11,Math.PI);dfShot(P.donk[0],P.donk[1],6,3.5,16,0,1,0);dfFamDo('point','look','look');yield dfAsk('donkeys','hee','🫏 Say hello');dfBtn(null);dfSound('heehaw');addStar(1);W.A.donks.forEach(d=>d.userData.nod=1.5);yield dfTalk('heehaw');dfFamDo('look');
  /* the farmyard */dfFamAt(P.cows[0]+14,P.cows[1]+20,Math.PI*1.15);dfShot(P.cows[0],P.cows[1],22,7,30,0,1,0);dfSound('moo');yield dfTalk('cows');
  dfFamAt(P.pigs[0]+10,P.pigs[1]+16,Math.PI*1.1);dfShot(P.pigs[0],P.pigs[1],14,6,20,0,.5,0);dfSound('oink');yield dfTalk('pigs');
  dfFamAt(P.sheep[0]+18,P.sheep[1]+24,Math.PI*1.2);dfShot(P.sheep[0],P.sheep[1],14,5,20,0,1,0);dfSound('baa');yield dfTalk(spring?'lambs':'sheep');
  yield dfPick('woolq',[['🐑','Sheep',1],['🐖','Pig',0],['🐔','Hen',0]]);dfChoicesOff();addStar(1);snd.ding();yield dfTalk('woolok');
  dfFamAt(P.coop[0],P.coop[1]+14,Math.PI);dfShot(P.coop[0],P.coop[1],7,4,14,0,1,2);dfSound('cluck');W.eggs.forEach(e=>e.visible=true);yield dfCount('hens',5,'🥚');dfChipsOff();W.eggs.forEach(e=>e.visible=false);addStar(1);yield dfTalk('eggsok');
  /* the hayride from the Red Barn */dfFamAt(0,0,0,true);DF.ride=true;DF.s=0;DF.view='wagon';DF.shot=null;DF.snap=true;dfShot2();yield dfTalk('hayride');DF.go=true;
  yield ()=>DF.s>130;DF.go=false;DF.look='fields';yield dfCount('fields',4,'🥕');dfChipsOff();addStar(1);yield dfTalk('carrotok');DF.look=null;DF.go=true;
  yield ()=>DF.s>330;yield dfTalk('climb');yield ()=>DF.s>420;yield dfTalk('glacier');
  yield ()=>DF.s>W.loop.getLength()*.5;DF.go=false;DF.look='wach';yield dfAsk('top','look','🔭 Find the mountain');dfBtn(null);addStar(1);snd.ding();yield dfTalk('topok');DF.look=null;DF.go=true;
  yield ()=>DF.s>W.loop.getLength()*.62;yield dfTalk('down');yield ()=>DF.s>W.loop.getLength()-4;DF.go=false;DF.ride=false;
  /* Bird Hill */dfFamAt(P.bird[0],P.bird[1]+14,Math.PI);dfShot(P.bird[0],P.bird[1],4,5,18,0,3,0);yield dfTalk('birdhill');dfShot(P.bird[0]-18,P.bird[1],1,3,11,0,2.6,0);dfSound('hoo');yield dfTalk('owl');
  dfShot(P.bird[0]+6,P.bird[1]-4,1,3,11,0,2.6,0);yield dfTalk('hawk');dfShot(P.bird[0]+18,P.bird[1],1,3,11,0,2.4,0);yield dfTalk('vulture');
  /* New England Wildlife */dfFamAt(P.wild[0],P.wild[1]+16,Math.PI);dfShot(P.wild[0],P.wild[1],3,3,13,0,.6,4);yield dfAsk('wildlife','fox','🦊 The fox!');dfBtn(null);addStar(1);snd.ding();if(W.A.fox)W.A.fox.wakeT=DF.t;yield dfTalk('foxok');yield dfTalk('critters');
  /* the Ice Pond */dfFamAt(P.pond[0]+10,P.pond[1]+22,Math.PI*1.1);dfShot(P.pond[0],P.pond[1],10,4,18,4,.6,3);if(DF.ssn==='winter'){yield dfAsk('pondw','ice','🧊 The ice');dfBtn(null);addStar(1);yield dfTalk('pondwok');}else{dfSound('ribbit');yield dfAsk('pond','turtle','🐢 The turtle');dfBtn(null);addStar(1);yield dfTalk('pondok');}
  /* the Forest Discovery Trail */dfFamAt(P.forest[0],P.forest[1]+8,Math.PI);dfShot(P.forest[0],P.forest[1],4,6,13,0,.8,0);yield dfAsk('forest','nest','🪺 The nest');dfBtn(null);dfFamAt(P.forest[0],P.forest[1]-.4,Math.PI);dfFamDo('yay');addStar(1);dfSound('tweet');yield dfTalk('nestok');
  dfFamAt(P.forest[0]+10,P.forest[1]+9,Math.PI);dfShot(P.forest[0]+10,P.forest[1]+6,-6,4,10,-8,1,0);yield dfTalk('tunnel');
  dfFamAt(P.forest[0]+8,P.forest[1]-2,Math.PI/2);dfShot(P.forest[0]+10,P.forest[1]-6,-2,3,8,4,.5,0);yield dfCount('stumps',6,'🪵');dfChipsOff();dfFamDo('yay');addStar(1);yield dfTalk('stumpok');
  /* the farm stand and goodbye */dfFamAt(P.stand[0],P.stand[1]+8,Math.PI);dfShot(P.stand[0],P.stand[1],6,3,12,0,1.6,0);dfFamDo('look');yield dfTalk('stand');
  dfFamAt(P.barn[0]+6,P.barn[1]+22,Math.PI);dfShot(P.barn[0],P.barn[1],18,7,34,0,5,0);dfFamDo('yay');confetti();snd.fanfare();addStar(3);yield dfTalk('bye');DF.fin=true;DF.homeT=setTimeout(()=>{if(mode==='drumlin'&&DF.fin)setMode('menu');},6000);}
function dfShot2(){DF.shot=null;DF.snap=true;}
function dfSound(k){try{if(k==='moo'){tone(110,.9,'sawtooth',.12);tone(98,.9,'sawtooth',.08,.3);}else if(k==='oink'){[0,.25].forEach(w=>{tone(260,.12,'square',.08,w);tone(200,.12,'square',.06,w+.06);});}
  else if(k==='baa'){for(let i=0;i<6;i++)tone(400+(i%2)*30,.1,'sawtooth',.06,i*.1);}else if(k==='cluck'){for(let i=0;i<4;i++)tone(700-i*40,.06,'square',.05,i*.14);}
  else if(k==='heehaw'){[0,.5].forEach(w=>{tone(520,.35,'sawtooth',.08,w);tone(300,.3,'sawtooth',.08,w+.25);});}else if(k==='hoo'){[0,.6].forEach(w=>tone(330,.4,'sine',.12,w));}
  else if(k==='ribbit'){[0,.35].forEach(w=>{tone(180,.08,'square',.06,w);tone(140,.1,'square',.06,w+.08);});}else if(k==='tweet'){for(let i=0;i<4;i++)tone(1800+i*100,.06,'sine',.06,i*.1);}}catch(e){}}

/* ---------- each frame ---------- */
function dfUpd(dt){if(!DF.on||!DF.built)return;const W=DF.W;dt=Math.min(dt,.05)*(DF.warp||1);DF.t+=dt;
  if(DF.gen){if(DF.wfn){if(DF.wfn())DF.wfn=null;}else if(DF.wt>0)DF.wt-=dt;if(!DF.wfn&&DF.wt<=0){const r=DF.gen.next();if(r.done)DF.gen=null;else if(typeof r.value==='function')DF.wfn=r.value;else DF.wt=r.value||0;}}
  /* the hayride: the tractor pulls the wagon along the loop */
  {const L=W.loop.getLength();DF.v+=((DF.go?4.2:0)-DF.v)*Math.min(1,dt*.8);if(DF.ride)DF.s=Math.min(L-1,DF.s+DF.v*dt);const s=DF.ride?DF.s:0;
    const place=(o,ss,yoff)=>{const u=Math.max(0,Math.min(1,ss/L)),p=W.loop.getPointAt(u),t=W.loop.getTangentAt(u);o.position.set(p.x,dfH(p.x,p.z)+(yoff||0),p.z);o.rotation.y=Math.atan2(t.x,t.z);
      const ah=dfH(p.x+t.x*2,p.z+t.z*2)-dfH(p.x-t.x*2,p.z-t.z*2);o.rotation.x=-Math.atan2(ah,4);};
    place(W.tractor,s+5.5);place(W.wagon,s);}
  /* animals: breathing, grazing, nodding */for(const a of W.anim){a.g.position.y=a.y0+Math.max(0,Math.sin(DF.t*1.5+a.ph))*.03;a.g.rotation.y=a.yaw+Math.sin(DF.t*.3+a.ph)*.15;if(a.g.userData.nod>0){a.g.userData.nod-=dt;a.g.rotation.x=Math.sin(DF.t*8)*.1;}else a.g.rotation.x=0;}
  if(W.A.owls)W.A.owls.forEach((o,i)=>{o.hd.rotation.y=Math.sin(DF.t*.4+i*2)*1.1;});if(W.A.fox&&W.A.fox.wakeT>0){const k=Math.min(1,(DF.t-W.A.fox.wakeT)*.8);W.A.fox.hd.rotation.x=-.4*k;W.A.fox.open.forEach(m=>m.visible=k>.3);W.A.fox.shut.forEach(m=>m.visible=k<=.3);}
  W.A.frogs.forEach((f,i)=>{const j=Math.max(0,Math.sin(DF.t*1.3+i*2));f.position.y=W.pondY+.5+j*j*.8;});
  if(W.F)dfFamUpd();
  if(DF.ride&&DF.go)engine(.035+DF.v*.01,120+DF.v*20,.03,30+DF.v*4);else engine(.01,150,.006,34);
  dfCam(dt);}
function dfCam(dt){const W=DF.W;let P=new V3(),L=new V3(),fov=50;
  if(DF.ride){const Wg=W.wagon,f=new V3(Math.sin(Wg.rotation.y),0,Math.cos(Wg.rotation.y));if(DF.view==='wagon'){P.copy(Wg.position).addScaledVector(f,-4.6).add(new V3(0,5.2,0));L.copy(Wg.position).addScaledVector(f,26).add(new V3(0,1.5,0));}
      else{const r=new V3(-f.z,0,f.x);P.copy(Wg.position).addScaledVector(f,-14).addScaledVector(r,9).add(new V3(0,8,0));L.copy(Wg.position).addScaledVector(f,6);}
      if(DF.look==='wach'){P.y+=22;L.set(DF_P.wach[0],150,DF_P.wach[1]);fov=22;}else if(DF.look==='fields'){L.set(DF_P.fields[0],dfH(DF_P.fields[0],DF_P.fields[1])+1,DF_P.fields[1]);fov=46;}}
  else if(DF.shot){P.copy(DF.shot.P);L.copy(DF.shot.L);}
  if(!DF.camL||DF.snap){cam.position.copy(P);DF.camL=L.clone();DF.snap=false;}else{if(DF.ride&&DF.view==='wagon')cam.position.copy(P);else cam.position.lerp(P,1-Math.exp(-dt*2.5));DF.camL.lerp(L,1-Math.exp(-dt*2.5));}
  cam.up.set(0,1,0);cam.lookAt(DF.camL);const fv=fov*(innerWidth<innerHeight?1.3:1);if(Math.abs(cam.fov-fv)>.05){cam.fov+=(fv-cam.fov)*Math.min(1,dt*2.5);cam.updateProjectionMatrix();}
  W.sun.position.copy(cam.position).add(new V3(120,220,90));W.sun.target.position.copy(cam.position).add(new V3(0,0,-20));}
function dfScene(){if(!DF.built)dfBuild();return DF.W.S;}

/* ---------- HUD ---------- */
function dfBig(e,t,ms){const b=$('dfBig');b.innerHTML='<span>'+e+'</span><b>'+t+'</b>';b.style.opacity=1;clearTimeout(DF.bigT);DF.bigT=setTimeout(()=>b.style.opacity=0,ms||3000);}
function dfBtn(k,lab){const b=$('dfAct');DF.tapK=k;if(!k){b.classList.add('hide');return;}b.innerHTML=lab;b.classList.remove('hide');}
const DFN=['','One!','Two!','Three!','Four!','Five!','Six!','Seven!'];
function dfChips(n,emo){const r=$('dfRow');r.innerHTML='';for(let i=0;i<n;i++){const b=document.createElement('button');b.textContent=emo;b.onclick=()=>{if(b.classList.contains('done'))return;b.classList.add('done');DF.cnt++;say(DFN[DF.cnt]);try{tone(523+DF.cnt*70,.12,'sine',.12);}catch(e){}};r.appendChild(b);}r.classList.remove('hide');}
function dfChipsOff(){$('dfRow').classList.add('hide');}
function dfChoices(opts){const r=$('dfRow');r.innerHTML='';opts.forEach(o=>{const b=document.createElement('button');b.innerHTML=o[0]+'<small>'+o[1]+'</small>';b.onclick=()=>{if(o[2])DF.picked=o[1];else{b.classList.remove('no');void b.offsetWidth;b.classList.add('no');say('Try again!');}};r.appendChild(b);});r.classList.remove('hide');}
function dfChoicesOff(){$('dfRow').classList.add('hide');}
function dfHud(){if($('dfHud'))return;const st=document.createElement('style');st.textContent=
  '#dfHud{position:fixed;inset:0;z-index:7;pointer-events:none;color:#fff;font-family:inherit}#dfHud .hide{display:none!important}#dfHud button{pointer-events:auto;touch-action:manipulation}'+
  '#dfBig{position:absolute;left:50%;top:15%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:#0009;border-radius:18px;padding:8px 16px;transition:opacity .4s;opacity:0;max-width:92vw}#dfBig span{font-size:34px}#dfBig b{font-size:clamp(18px,4.6vmin,30px)}'+
  '#dfAct{position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);min-height:66px;padding:0 26px;border-radius:22px;background:#ffd23f;color:#1b2550;font-weight:800;font-size:22px;box-shadow:0 6px 0 #0006;animation:dfG 1.1s ease-in-out infinite}@keyframes dfG{50%{transform:translateX(-50%) scale(1.08)}}'+
  '#dfRow{position:absolute;left:0;right:0;bottom:max(16px,env(safe-area-inset-bottom));display:flex;justify-content:center;gap:10px;flex-wrap:wrap;padding:0 10px}#dfRow button{min-width:74px;min-height:74px;border-radius:20px;background:#fff;color:#1b2550;font-size:40px;line-height:1;box-shadow:0 5px 0 #0005;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:4px 10px}'+
  '#dfRow button small{font-size:13px;font-weight:800}#dfRow button.done{opacity:.35;transform:scale(.9)}#dfRow button.no{animation:dfN .4s}@keyframes dfN{30%{transform:translateX(-8px)}70%{transform:translateX(8px)}}'+
  '#dfHud .rb2{position:absolute;right:10px;top:max(64px,calc(env(safe-area-inset-top) + 56px));display:flex;flex-direction:column;gap:8px}#dfHud .rb2 button{width:52px;height:52px;border-radius:50%;background:#0008;color:#fff;font-size:24px}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='dfHud';h.className='hide';
  h.innerHTML='<div class="rb2"><button id="dfCam" aria-label="Camera">🎥</button><button id="dfFast" aria-label="Faster">⏩</button></div><div id="dfBig"></div><button id="dfAct" class="hide"></button><div id="dfRow" class="hide"></div>';
  document.body.appendChild(h);
  $('dfAct').onclick=()=>{audioInit();DF.tap=DF.tapK;};$('dfCam').onclick=()=>{if(DF.ride)DF.view=DF.view==='wagon'?'out':'wagon';};$('dfFast').onclick=()=>{DF.warp=DF.warp>1?1:3;$('dfFast').style.background=DF.warp>1?'#2e9e57':'#0008';};
  addEventListener('keydown',e=>{if(mode!=='drumlin')return;if(e.key==='Enter'||e.key===' '){if(DF.tapK)DF.tap=DF.tapK;e.preventDefault();}},true);}
function dfEnter(){dfHud();dfBuild();Object.assign(DF,{on:true,t:0,warp:1,fin:false,ride:false,go:false,s:0,v:0,shot:null,look:null,wt:0,wfn:null,camL:null,view:'wagon',cnt:0,need:0,picked:null});
  $('dfHud').classList.remove('hide');$('dfRow').classList.add('hide');$('dfFast').style.background='#0008';const cb=$('camb');if(cb)cb.classList.add('hide');cam.near=.3;cam.far=8000;cam.updateProjectionMatrix();DF.gen=dfVisit();}
function dfLeave(){DF.on=false;DF.gen=null;clearTimeout(DF.homeT);const h=$('dfHud');if(h)h.classList.add('hide');try{engine(0,200,0,40);}catch(e){}cam.far=14000;cam.updateProjectionMatrix();}
