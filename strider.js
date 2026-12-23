'use strict';
/* =====================================================================
   STRIDER BIKE ON THE ESPLANADE (mode 'strider'). The girl rides her balance bike (a Strider: no pedals, you walk it
   along with your feet and then lift them and glide) along the Charles River Esplanade, Mom and Dad walking behind.
   West from the Longfellow Bridge (the "salt and pepper" towers, the Red Line train going over) past Community Boating's
   sailboats, the Charlesbank playground, the Hatch Shell and the big shiny Arthur Fiedler head, over a little footbridge
   at the lagoon, past the docks and the ducks, to the Mass Ave (Harvard) Bridge with MIT's dome across the river.
   The river is on the right the whole way; Storrow Drive and the Back Bay are on the left. Map squeezed (right order,
   not true distances). Helmet first, push-push-push, lift your feet and glide, stop for the ducks, ring the bell to pass.
   Found on the Car Ride (the green Esplanade sign in Boston) and in the grown-up secret panel.
   ===================================================================== */
const STRD={on:false,built:false,W:null,t:0,gen:null,wt:0,wfn:null,s:0,v:0,pushT:0,lastPush:-9,brake:0,ph:0,helmet:false,fin:false,homeT:0,warp:1,tap:null,tapK:null,cnt:0,view:0,cap:99,ducks:0,bell:0,walker:null};
const STRD_P=[[40,0],[-30,-2],[-110,3],[-190,-3],[-260,2],[-320,-4],[-350,-12],[-372,-12],[-420,-3],[-480,2],[-540,-4],[-600,-2],[-640,-6]];
const STRD_BR=[-361,9];/* the lagoon footbridge: x of its middle, half length */
const STRD_SAY={
  hello:['🚲','The Esplanade!','We are at the Esplanade, a long park by the Charles River. Today I ride my Strider bike! Mom and Dad walk with me.'],
  helmet:['⛑️','Helmet first!','Helmet first! It keeps my head safe. Tap the helmet. Click!'],
  helmetok:['⛑️','Click!','Click! My helmet is on. Now we can ride.'],
  push:['👟','Walk, walk, walk!','A Strider has no pedals. I walk it with my feet. Push, push, push! Tap the shoe.'],
  bridge:['🌉','The Longfellow Bridge','Look back! That is the Longfellow Bridge. Its towers look like salt and pepper shakers. The red train goes over it!'],
  glide:['🦶','Lift your feet and glide!','Now I am going fast enough. Lift my feet up and glide! Wheee! Stop pushing and glide.'],
  glideok:['🙌','I am gliding!','I am gliding! I am balancing all by myself!'],
  right:['➡️','Stay on the right','On the path we stay on the right side, so people can go by.'],
  sail:['⛵','Sailboats!','Look at the river! Those little sailboats are from Community Boating. The wind pushes the sails. Count the sailboats!'],
  geese:['🪿','Geese on the grass','In winter, Canada geese walk on the grass by the river. Count the geese!'],
  countok:['✋','Three!','One, two, three! Good counting!'],
  play:['🛝','A playground!','There is the Charlesbank playground, with slides and swings. Maybe after our ride!'],
  ducks:['🦆','Ducks crossing! STOP!','Oh! Ducks are walking across the path. Stop! Put your feet down. Tap the stop hand!'],
  ducksgo:['🦆','Quack quack, thank you!','We waited for the ducks. Quack quack, thank you! Now we can go.'],
  shell:['🎵','The Hatch Shell','This big round stage is the Hatch Shell. On the Fourth of July, the Boston Pops play music here and there are fireworks over the river!'],
  head:['🗿','A giant shiny head!','Look at the giant shiny head! It is a statue of Arthur Fiedler. He led the Boston Pops band for a long, long time.'],
  foot:['🌉','A little bridge','Here comes a little bridge over the lagoon. Up we go, then lift your feet and glide down!'],
  bell:['🔔','Ring your bell','Someone is walking ahead of us. Ring your bell, so they know we are coming! Ring ring!'],
  bellok:['👋','Thank you!','They moved over. Say thank you! We go by slowly, on the left.'],
  docks:['⚓','The docks','The docks float on the water. Boats tie up here. Can you see the ducks swimming?'],
  mit:['🏛️','The big dome','Across the river is MIT, a big school. See its big round dome? And here is the Mass Ave Bridge.'],
  slow:['🐢','Slow down','We are almost at the end. Slow down. Put your feet down to stop.'],
  end:['🏁','We did it!','We rode the whole Esplanade! I balanced and glided all by myself. High five, Mom and Dad!']};

function stPath(){if(STRD.cv)return STRD.cv;const c=new THREE.CatmullRomCurve3(STRD_P.map(p=>new V3(p[0],0,p[1])),false,'centripetal');STRD.cv=c;STRD.L=c.getLength();return c;}
function stBump(x){const d=Math.abs(x-STRD_BR[0])/STRD_BR[1];return d<1?1.25*Math.cos(d*Math.PI/2)**2:0;}
const _stA=new V3(),_stB=new V3();
function stAt(s,o){const c=stPath(),u=clamp(s/STRD.L,0,1);c.getPointAt(u,o);const t=c.getTangentAt(u,_stA);o.y=stBump(o.x);return Math.atan2(t.x,t.z);}

function stBuild(){if(STRD.built)return;STRD.built=true;dcGeo();stPath();const S=new THREE.Scene();S.environment=ENV;
  const ssn=typeof snSeason==='function'?snSeason():'summer',winter=ssn==='winter',fall=ssn==='fall'||ssn==='autumn';STRD.ssn=ssn;
  S.background=new THREE.Color(winter?0xdfe7ee:0xcfe2f0);S.fog=new THREE.Fog(S.background.clone(),400,2600);
  const hemi=new THREE.HemisphereLight(0xdde8ff,0x5a6a3a,.95),sun=new THREE.DirectionalLight(0xfff2dc,1.8);sun.position.set(-150,260,120);if(winter){hemi.intensity=.5;sun.intensity=1.45;sun.color.set(0xffe6c4);sun.position.set(-190,150,150);S.userData.dim=1;}S.add(hemi,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);{const c=sun.shadow.camera;c.left=c.bottom=-30;c.right=c.top=30;c.near=10;c.far=800;}
  {const sm=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color(winter?0x9bb7cf:0x4f8fd8)},mid:{value:new THREE.Color(winter?0xd5e0ea:0xb6d8f0)},bot:{value:new THREE.Color(winter?0xeef2f6:0xeef4e6)}},
    vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top,mid,bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>.12?mix(mid,top,smoothstep(.12,.7,h)):mix(bot,mid,smoothstep(-.02,.12,h));gl_FragColor=vec4(c,1.);}'});
    const d=new THREE.Mesh(new THREE.SphereGeometry(3000,32,16),sm);d.frustumCulled=false;d.renderOrder=-10;d.onBeforeRender=(r,sc,c)=>{d.position.copy(c.position);d.updateMatrixWorld();};S.add(d);}
  const W=STRD.W={S,sun,boats:[],cars:[],geese:[],ducks:[]};const add=o=>{S.add(o);return o;},std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:.9},o||{}));
  /* the park: grass (or snow) from the river wall to Storrow Drive, the river, the lagoon */
  {const g=new THREE.PlaneGeometry(1400,60,140,12);g.rotateX(-Math.PI/2);g.translate(-260,0,8);const p=g.attributes.position,col=[],a=new THREE.Color(winter?'#d5dee8':fall?'#8a9a4a':'#6f9e4a'),b=new THREE.Color(winter?'#c3cfdd':fall?'#9a8a40':'#5f8f3f');
    for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),n=.5+.5*Math.sin(x*.08)*Math.cos(z*.2);const c=a.clone().lerp(b,n);col.push(c.r,c.g,c.b);}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));m.receiveShadow=true;add(m);}
  const wtr=new THREE.MeshStandardMaterial({color:C('#2b5c7a'),roughness:.15,metalness:.35,envMapIntensity:.6});W.wtr=wtr;
  {const r=new THREE.Mesh(new THREE.PlaneGeometry(3000,900),wtr);r.rotation.x=-Math.PI/2;r.position.set(-300,-.9,-472);add(r);box(1400,1.1,.8,std('#9a948a'),-260,-.4,-22.4,S);}
  {const l=new THREE.Mesh(new THREE.CircleGeometry(1,40),wtr);l.rotation.x=-Math.PI/2;l.scale.set(30,8,1);l.position.set(STRD_BR[0]+4,.03,-14);add(l);}
  /* the paved path (the footbridge lifts it), lamp posts and benches along it */
  {const n=900,pos=[],idx=[];for(let i=0;i<=n;i++){const s=i/n*STRD.L,y=stAt(s,_stB),nx=Math.cos(y),nz=-Math.sin(y);[1,-1].forEach(sd=>pos.push(_stB.x+nx*1.6*sd,_stB.y+.05,_stB.z+nz*1.6*sd));if(i<n){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,std(winter?'#b9b4ab':'#a8a196',{side:THREE.DoubleSide}));m.receiveShadow=true;add(m);}
  {/* footbridge: stone arch with railings */const x=STRD_BR[0],G=add(new THREE.Group());for(let i=-8;i<=8;i++){const xx=x+i,y=stBump(xx);[1,-1].forEach(sd=>{box(.12,.9,.12,std('#7a6a5a'),xx,y+.5,-12+sd*1.7,G);});box(1.05,.08,.08,std('#6a5a4a'),xx,y+.95,-13.7,G);box(1.05,.08,.08,std('#6a5a4a'),xx,y+.95,-10.3,G);}
    const ar=new THREE.Mesh(new THREE.TorusGeometry(5,.9,8,20,Math.PI),std('#9a8f80'));ar.rotation.y=Math.PI/2;ar.position.set(x,-3.8,-12);ar.scale.set(1,1,1);add(ar);}
  const lamp=(x,z)=>{const G=add(new THREE.Group());G.position.set(x,0,z);cyl(.07,.1,3.6,std('#20262b',{metalness:.5,roughness:.4}),0,1.8,0,G,8);sph(.24,new THREE.MeshStandardMaterial({color:C('#fff6d8'),emissive:C('#ffe9a8'),emissiveIntensity:.4}),0,3.8,0,G);cyl(.04,.2,.2,std('#20262b'),0,4.05,0,G,8);};
  for(let s=20;s<STRD.L;s+=28){if(Math.abs(_stB.x-STRD_BR[0])<14)continue;const y=stAt(s,_stB);lamp(_stB.x-Math.cos(y)*2.4,_stB.z+Math.sin(y)*2.4);}
  for(let s=34;s<STRD.L;s+=56){const y=stAt(s,_stB);if(Math.abs(_stB.x-STRD_BR[0])<14)continue;const G=add(new THREE.Group());G.position.set(_stB.x-Math.cos(y)*2.6,0,_stB.z+Math.sin(y)*2.6);G.rotation.y=y+Math.PI/2;box(1.6,.08,.45,std('#6a4a2a'),0,.45,0,G);box(1.6,.4,.06,std('#6a4a2a'),0,.75,-.22,G);[-.7,.7].forEach(x=>box(.06,.45,.4,std('#20262b'),x,.22,0,G));}
  /* trees: big shady ones along the path and willows by the lagoon (bare in winter) */
  {const pts=[];for(let i=0;i<260;i++){const x=40-Math.random()*700,z=-18+Math.random()*48;let ok=true;for(let s=0;s<STRD.L;s+=6){stAt(s,_stB);if(Math.hypot(_stB.x-x,_stB.z-z)<4.5){ok=false;break;}}
      if(ok&&!(x>-300&&x<-235&&z>-6&&z<26)&&!(x>-140&&x<-95&&z>4&&z<24)&&!(Math.abs(x-STRD_BR[0])<36&&z<-4&&z>-24))pts.push([x,z]);}
    const crown=winter?'#7a6a5a':fall?'#d0742a':'#3f7a3a',tm=new THREE.InstancedMesh(flCrown(4,2),flFix(flLeaf({color:winter?'#ffffff':fall?'#e08a3a':'#5b9444'}),winter?'winter':'summer'),pts.length),tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(.28,.4,6,6),std('#5a4a3a'),pts.length);
    const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new V3();pts.forEach((p,i)=>{const k=.8+Math.random()*.6;m4.compose(new V3(p[0],3*k,p[1]),q,sc.set(k,k,k));tr.setMatrixAt(i,m4);m4.compose(new V3(p[0],6.8*k,p[1]),q,sc.set(k*1.2,k,k*1.2));tm.setMatrixAt(i,m4);});tm.castShadow=true;add(tm);add(tr);}
  /* Storrow Drive with cars, then the Back Bay: brick rows, the Prudential and the Hancock; Beacon Hill's gold dome near the start */
  {box(1400,.1,12,std('#3a3d42'),-260,.05,46,S);box(1400,.6,.4,std('#c9c3b2'),-260,.3,40,S);const cc=['#d9362b','#f4f5f7','#2d7fe0','#22252b','#9aa0a8','#35b45a'];
    for(let i=0;i<14;i++){const G=add(new THREE.Group());G.add(flCar(cc[i%6]));W.cars.push({G,x:-700+i*100,v:(i%2?1:-1)*(14+i%3*2),z:i%2?43:49});}
    const brick=['#8a4a3a','#9a5a44','#7a4234','#a0644a','#b9a48a'],stBr=brick.map(c=>new THREE.MeshStandardMaterial({map:flFacade(c,{w:3,h:4}),roughness:.88}));for(let x=60;x>-720;x-=11){const h=12+((x*7)%9+9)%9;box(10.6,h,14,stBr[((x/11|0)%5+5)%5],x,h/2,62,S);if(((x/11|0)%3)===0)box(10.6,h*.9,14,stBr[((x/11|0)%4+4)%4],x,h*.45,80,S);}
    box(42,230,42,(()=>{const t=flFacade('#9aa0a8',{w:8,h:8,kind:'glass'});t.repeat.set(1,5);return new THREE.MeshStandardMaterial({map:t,roughness:.45,metalness:.3});})(),-380,115,330,S);cyl(4,4,40,std('#9aa0a8'),-380,250,330,S,8);
    const hk=box(28,240,58,std('#6a8fb0',{roughness:.05,metalness:.8}),-300,120,400,S);hk.rotation.y=.5;
    const gd=sph(8,std('#e3b24a',{metalness:.85,roughness:.25}),90,34,260,S);gd.scale.y=.8;box(30,26,22,std('#a04a34'),90,13,262,S);}
  /* the Longfellow Bridge: stone piers, steel arches and the four "salt and pepper" towers; the Red Line train crosses */
  {const x=60,G=add(new THREE.Group());G.position.x=x;box(14,1,380,std('#8a8f98'),0,9,-210,G);for(let z=-40;z>=-400;z-=60){box(6,10,8,std('#9a948a'),0,4,z,G);const a=new THREE.Mesh(new THREE.TorusGeometry(26,.7,6,20,Math.PI),std('#4a5058',{metalness:.5}));a.position.set(0,-14,z-30);a.rotation.y=Math.PI/2;G.add(a);}
    [[-7,-185],[7,-185],[-7,-235],[7,-235]].forEach(q=>{cyl(2.6,3,16,std('#b8ae9a'),q[0],17,q[1],G,12);const tp=cyl(.6,2.6,5,std('#b8ae9a'),q[0],27.5,q[1],G,12);sph(.9,std('#b8ae9a'),q[0],30.5,q[1],G);});
    const tr=new THREE.Group();G.add(tr);for(let i=0;i<4;i++){box(2.8,3.2,15,std('#e8e8e8',{roughness:.4}),0,11.1,i*15.5,tr);box(2.84,.6,15,std('#d32f2f'),0,10.6,i*15.5,tr);box(2.86,.9,13,std('#1a222c',{roughness:.1}),0,11.8,i*15.5,tr);}W.train=tr;}
  /* Community Boating dock and sailboats on the river (summer), the docks further on */
  {const dock=(x,z,w)=>{box(w,.3,3,std('#8a7a6a'),x,-.35,z,S);for(let i=0;i<w;i+=3)cyl(.15,.15,2,std('#6a5a4a'),x-w/2+i,-.6,z+1.5,S,6);};dock(-60,-30,40);dock(-500,-30,30);
    if(!winter)for(let i=0;i<7;i++){const G=add(new THREE.Group());box(1.4,.5,4,std('#f4f5f7',{roughness:.4}),0,-.6,0,G);cyl(.06,.06,6,std('#c9ced6'),0,2.4,.4,G,6);
      const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(0,5.4);sh.lineTo(2.6,0);sh.lineTo(0,0);const sl=new THREE.Mesh(new THREE.ShapeGeometry(sh),std(i===2?'#e94f4f':'#fbfaf5',{side:THREE.DoubleSide}));sl.position.set(0,-.2,.35);sl.rotation.y=-Math.PI/2;G.add(sl);
      G.position.set(-40-i*45,0,-45-(i%3)*25);G.rotation.y=i*.9;W.boats.push({G,ph:i});}
    for(let i=0;i<6;i++){const g=stBird(true);g.position.set(-490+i*3,-.75,-40+(i%2)*2);add(g);W.ducks.push(g);}}
  /* Cambridge across the river, and MIT's Great Dome */
  {for(let x=60;x>-760;x-=24){const h=10+((x*13)%25+25)%25;box(22,h,18,std(['#a0644a','#c9c3b2','#8a8f98','#b9a48a'][((x/24|0)%4+4)%4]),x,h/2-1,-560,S);}
    const G=add(new THREE.Group());G.position.set(-600,0,-520);box(70,22,24,std('#d9d2c2'),0,11,0,G);for(let i=0;i<10;i++)cyl(.8,.8,16,std('#ece6d8'),-10+i*2.2,10,-12.5,G,10);box(24,4,3,std('#ece6d8'),0,20,-12.5,G);cyl(12,12,6,std('#d9d2c2'),0,25,0,G,24);const dm=sph(12,std('#d9d2c2'),0,28,0,G);dm.scale.y=.75;
    /* the Mass Ave (Harvard) Bridge, long and low */box(14,.8,560,std('#8a8f98'),-640,5,-300,S);for(let z=-40;z>=-560;z-=45){box(4,6,4,std('#7a7f88'),-640,1.5,z,S);}for(let z=-30;z>=-560;z-=22)cyl(.1,.1,3,std('#3a3f47'),-646,7,z,S,6);}
  /* the Hatch Shell: the half-dome band shell with its arches, the lawn in front; the big shiny Fiedler head */
  {const G=add(new THREE.Group());G.position.set(-268,0,20);G.rotation.y=Math.PI;box(24,1.4,10,std('#d9d2c2'),0,.7,-1,G);
    for(let i=0;i<5;i++){const r=11-i*1.2,a=new THREE.Mesh(new THREE.SphereGeometry(r,28,14,0,Math.PI,0,Math.PI/2),std(i%2?'#efe9da':'#e2dccb',{side:THREE.DoubleSide}));a.rotation.y=-Math.PI/2;a.rotation.z=0;a.position.set(0,1.4,-4+i*.9);a.scale.set(1,1,.6);G.add(a);}
    const sg=cvs(512,64,(c,w,h)=>{c.fillStyle='#d9d2c2';c.fillRect(0,0,w,h);c.fillStyle='#5a4a3a';c.font='700 34px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('EDWARD A. HATCH MEMORIAL SHELL',w/2,h/2);});const pl=new THREE.Mesh(new THREE.PlaneGeometry(16,2),new THREE.MeshBasicMaterial({map:sg}));pl.position.set(0,12.6,-2.2);G.add(pl);W.shell=G;}
  {const G=add(new THREE.Group());G.position.set(-306,0,9);box(1.6,1.4,1.6,std('#9a948a'),0,.7,0,G);const mt=std('#c9ced6',{metalness:1,roughness:.18});const h=sph(1.5,mt,0,3.1,0,G);h.scale.set(.85,1.1,.95);
    for(let i=0;i<14;i++){const a=i/14*Math.PI*2;const r=box(.18,1.2,.5,mt,Math.cos(a)*1.1,3.7+Math.sin(i)*.3,Math.sin(a)*1.0,G);r.rotation.set(Math.sin(a)*.5,a,Math.cos(a)*.5);}sph(.35,mt,0,2.9,1.35,G);W.head=G;}
  /* Charlesbank playground: slide, swings, climber */
  {const G=add(new THREE.Group());G.position.set(-118,0,14);box(14,.05,10,std('#4a8fd0'),0,.03,0,G);box(2,2.4,2,std('#f2c230'),-3,1.2,0,G);const sl=box(.9,.1,4,std('#e94f4f'),-3,1.3,2.9,G);sl.rotation.x=.55;
    box(.14,2.8,.14,std('#2e7d32'),2,1.4,-1.5,G);box(.14,2.8,.14,std('#2e7d32'),2,1.4,1.5,G);box(.14,2.8,.14,std('#2e7d32'),5,1.4,-1.5,G);box(.14,2.8,.14,std('#2e7d32'),5,1.4,1.5,G);box(3.2,.14,.14,std('#2e7d32'),3.5,2.8,-1.5,G);box(3.2,.14,.14,std('#2e7d32'),3.5,2.8,1.5,G);box(.14,.14,3,std('#2e7d32'),2,2.8,0,G);
    [3,4.2].forEach(x=>{box(.6,.06,.3,std('#222'),x,.6,0,G);[-.25,.25].forEach(dz=>cyl(.01,.01,2.2,std('#999'),x,1.7,dz,G,4));});}
  /* geese on the lawn in winter; ducks for the crossing */
  for(let i=0;i<3;i++){const g=stBird(false);g.position.set(-150-i*4,0,-10-(i%2)*2);g.rotation.y=i;add(g);W.geese.push(g);g.visible=winter;}
  W.cross=[0,1,2].map(i=>{const g=stBird(true);g.visible=false;add(g);return g;});
  /* the bike and the family */
  W.bike=stBike();add(W.bike);stFamily();}
function stBird(duck){const g=new THREE.Group(),bd=new THREE.MeshStandardMaterial({color:C(duck?'#8a6a4a':'#6a5a4a'),roughness:.8}),hd=new THREE.MeshStandardMaterial({color:C(duck?'#1f6b3a':'#1a1a1a'),roughness:.4}),bk=new THREE.MeshStandardMaterial({color:C(duck?'#f2c230':'#1a1a1a')});
  const b=sph(.2,bd,0,.22,0,g);b.scale.set(.8,.7,1.3);const n=cyl(.05,.06,duck?.12:.32,hd,0,duck?.36:.44,.2,g,6);n.rotation.x=-.3;sph(.08,hd,0,duck?.44:.6,.24,g);const bkk=box(.06,.03,.1,bk,0,duck?.43:.59,.33,g);if(!duck)box(.11,.05,.06,new THREE.MeshStandardMaterial({color:C('#f4f4f4')}),0,.58,.24,g);
  [1,-1].forEach(s=>cyl(.012,.012,.14,bk,s*.06,.07,0,g,4));g.scale.setScalar(duck?1.3:1.6);return g;}
/* the Strider: a little red balance bike, no pedals, a low seat, foam tyres */
function stBike(){const g=new THREE.Group(),fr=new THREE.MeshStandardMaterial({color:C('#e53935'),roughness:.3,metalness:.4}),bl=new THREE.MeshStandardMaterial({color:C('#1a1a1a'),roughness:.8}),gy=new THREE.MeshStandardMaterial({color:C('#c9ced6'),metalness:.7,roughness:.3});
  const wh=z=>{const w=new THREE.Group();w.position.set(0,.15,z);const t=new THREE.Mesh(new THREE.TorusGeometry(.125,.035,8,20),bl);t.rotation.y=Math.PI/2;w.add(t);const hb=cyl(.04,.04,.06,gy,0,0,0,w,10);hb.rotation.z=Math.PI/2;
    for(let i=0;i<5;i++){const sp=box(.02,.22,.03,new THREE.MeshStandardMaterial({color:C('#f4f4f4')}),0,0,0,w);sp.rotation.x=i*Math.PI/5;}g.add(w);return w;};
  g.userData.wh=[wh(.3),wh(-.27)];
  const tube=(a,b,r,m)=>{const v=new V3().subVectors(b,a),c=cyl(r,r,v.length(),m,0,0,0,g,8);c.position.copy(a).add(b).multiplyScalar(.5);c.quaternion.setFromUnitVectors(new V3(0,1,0),v.normalize());return c;};
  const H=new V3(0,.42,.22),Rr=new V3(0,.22,-.27),Sp=new V3(0,.34,-.1);tube(H,new V3(0,.3,-.12),.025,fr);tube(new V3(0,.3,-.12),Rr,.022,fr);tube(new V3(0,.34,-.1),new V3(0,.15,-.27),.018,fr);
  tube(H,new V3(0,.15,.3),.02,fr);tube(new V3(0,.36,-.12),new V3(0,.4,-.14),.016,gy);box(.11,.04,.2,bl,0,.42,-.13,g);tube(H,new V3(0,.56,.2),.018,gy);
  const hb=cyl(.013,.013,.42,gy,0,.56,.2,g,8);hb.rotation.z=Math.PI/2;[1,-1].forEach(s=>{const gp=cyl(.022,.022,.09,bl,s*.19,.56,.2,g,8);gp.rotation.z=Math.PI/2;});
  /* a little silver bell on the handlebar */sph(.03,gy,.08,.59,.2,g);
  g.traverse(m=>{if(m.isMesh)m.castShadow=true;});return g;}
function stFamily(){const W=STRD.W,fam=new THREE.Group();W.S.add(fam);
  const add=o=>{const F=dcFig(o);fam.add(F.g);dcRest(F.cur);dcCalib(F);dcRest(F.cur);F.mv='idle';F.px=0;F.pz=0;F.yaw=0;F.dist=0;F.wa=0;F.stride=F.stride||(o.kid?.5:.8);F.g.traverse(m=>m.frustumCulled=false);return F;};
  const K=add({kid:1,L:.46,T:.34,R:.165,A:.34,W:.155,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#f1c9a5',top:'#ff8fbf',sleeve:'long',b:'flare',bot:'#8a5ad0',leg:'#f6d6e2',shoe:'#ff5fa8',sole:'#c9ced6',hair:'#6a3a1e',hs:'pig',bow:'#ff4f9a'});
  const Mo=add({L:.9,T:.52,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#f0c8a8',top:'#3f8aa0',sleeve:'long',leg:'#2f3a52',shoe:'#e9ecef',sole:'#c9ced6',hair:'#7a4a24',hs:'bun'});
  const Da=add({L:.96,T:.56,R:.155,A:.62,W:.21,lr:.066,ar:.046,fh:.06,fl:.22,skin:'#e0ac85',top:'#5a6f3f',sleeve:'long',leg:'#2a3442',shoe:'#6a4a35',sole:'#2a2018',hair:'#3a2618'});
  const Wk=add({L:.94,T:.54,R:.15,A:.6,W:.2,lr:.062,ar:.044,fh:.06,fl:.21,skin:'#c99068',top:'#e0703a',sleeve:'long',leg:'#3a3f47',shoe:'#f4f4f4',sole:'#ccc',hair:'#1a1a1a'});
  /* her helmet: a purple shell with a little visor, hidden until she puts it on */
  {const hm=new THREE.MeshStandardMaterial({color:C('#9b5de5'),roughness:.35,metalness:.1}),h=new THREE.Group();const sh=new THREE.Mesh(new THREE.SphereGeometry(.2,20,12,0,Math.PI*2,0,Math.PI/2),hm);h.add(sh);box(.2,.02,.08,hm,0,.02,.17,h);
    [1,-1].forEach(s=>box(.012,.12,.012,new THREE.MeshStandardMaterial({color:C('#333')}),s*.14,-.07,.03,h));h.position.y=K.R*.55;K.head.add(h);h.visible=false;W.helm=h;}
  W.F={K,M:Mo,D:Da,Wk};}
/* her riding poses: walking the bike along, gliding with her feet up, and standing over it */
DCPOSE.stRide=(o,b,F)=>{dcRest(o);const s=Math.sin(F.rph||0);dcLeg(o,0,.3+.5*s,.12,.25+.45*Math.max(0,s),0);dcLeg(o,1,.3-.5*s,.12,.25+.45*Math.max(0,-s),0);dcArm(o,0,.95,1.3,.5,0);dcArm(o,1,.95,1.3,.5,0);o[DCTX]=.2;o[DCHX]=-.14;};
DCPOSE.stGlide=(o,b,F)=>{dcRest(o);dcLeg(o,0,.95,.16,.55,.2);dcLeg(o,1,.95,.16,.55,.2);dcArm(o,0,.95,1.3,.5,0);dcArm(o,1,.95,1.3,.5,0);o[DCTX]=.14;o[DCHX]=-.1;};
DCPOSE.stStand=(o,b,F)=>{dcRest(o);dcLeg(o,0,.2,.16,.12,0);dcLeg(o,1,.2,.16,.12,0);dcArm(o,0,.95,1.3,.5,0);dcArm(o,1,.95,1.3,.5,0);o[DCTX]=.12;};

/* ---------- the ride ---------- */
function stTalk(k,gap){const q=STRD_SAY[k];stBig(q[0],q[1],Math.max(3400,rvDur(q[2],q[2].length*.066)*1000+500));say(q[2]);return rvDur(q[2],q[2].length*.066)+(gap||.4);}
function stAsk(k,btn){stTalk(k);STRD.tap=null;stNeed(btn);return ()=>STRD.tap===btn;}
const stAtS=x=>{const L=STRD.L;for(let s=0;s<L;s+=1){stAt(s,_stB);if(_stB.x<=x)return s;}return L;};
function* stRide(){const W=STRD.W;STRD.cap=0;yield stTalk('hello');yield stAsk('helmet','hel');stNeed(null);W.helm.visible=true;snd.ding();addStar(1);STRD.helmet=true;yield stTalk('helmetok');
  STRD.cap=99;yield stAsk('push','push');stNeed(null);yield ()=>STRD.v>.9;addStar(1);
  yield ()=>STRD.s>stAtS(-10);STRD.look=new V3(60,14,-200);yield stTalk('bridge');STRD.look=null;
  yield ()=>STRD.s>stAtS(-40)&&STRD.v>1.4;STRD.gok=0;stTalk('glide');STRD.gw=1;{const g0=STRD.t;/* little ones love the shoe: if she never stops tapping, count it anyway */yield ()=>STRD.gok||STRD.t>g0+9;}STRD.gw=0;snd.ding();addStar(1);yield stTalk('glideok');
  yield ()=>STRD.s>stAtS(-75);yield stTalk('right');
  yield ()=>STRD.s>stAtS(-95);STRD.cap=1.2;STRD.look=STRD.ssn==='winter'?new V3(-152,0,-11):new V3(-120,1,-60);yield stCount(STRD.ssn==='winter'?'geese':'sail',3,STRD.ssn==='winter'?'🪿':'⛵');stChipsOff();addStar(1);yield stTalk('countok');STRD.look=null;STRD.cap=99;
  yield ()=>STRD.s>stAtS(-112);STRD.look=new V3(-118,1,14);yield stTalk('play');STRD.look=null;
  yield ()=>STRD.s>stAtS(-200);/* ducks waddle out onto the path */STRD.ducks=1;STRD.duckS=STRD.s+9;stDuckPlace(0);yield stAsk('ducks','stop');stNeed(null);STRD.cap=0;STRD.brake=2;yield ()=>STRD.v<.05;STRD.dt0=STRD.t;yield ()=>STRD.t-STRD.dt0>3.2;STRD.ducks=2;snd.ding();addStar(1);yield stTalk('ducksgo');STRD.cap=99;
  yield ()=>STRD.s>stAtS(-258);STRD.look=new V3(-268,6,22);yield stTalk('shell');yield ()=>STRD.s>stAtS(-296);STRD.look=new V3(-306,3,9);yield stTalk('head');STRD.look=null;
  yield ()=>STRD.s>stAtS(-335);yield stTalk('foot');yield ()=>STRD.s>stAtS(-385);
  /* a walker ahead on the path: ring the bell to pass */const wkS=STRD.s+16;STRD.walker={s:wkS,lat:0};STRD.cap=99;yield ()=>STRD.s>wkS-7;yield stAsk('bell','bell');stNeed(null);STRD.walker.move=1;addStar(1);yield stTalk('bellok');yield ()=>STRD.s>STRD.walker.s+6;STRD.walker=null;
  yield ()=>STRD.s>stAtS(-495);STRD.look=new V3(-500,0,-40);yield stTalk('docks');STRD.look=null;
  yield ()=>STRD.s>stAtS(-575);STRD.look=new V3(-600,25,-520);yield stTalk('mit');STRD.look=null;
  yield ()=>STRD.s>STRD.L-26;STRD.cap=.8;yield stTalk('slow');yield ()=>STRD.s>STRD.L-6;STRD.cap=0;STRD.brake=3;yield ()=>STRD.v<.05;
  STRD.done=1;confetti();snd.fanfare();addStar(3);W.F.M.mv=W.F.D.mv='yay';yield stTalk('end');STRD.fin=true;STRD.homeT=setTimeout(()=>{if(mode==='strider'&&STRD.fin)setMode('menu');},6500);}
function stCount(k,n,emo){stTalk(k);STRD.cnt=0;stChips(n,emo);return ()=>STRD.cnt>=n;}
function stDuckPlace(k){const W=STRD.W;W.cross.forEach((d,i)=>{const yw=stAt(STRD.duckS+i*.6,_stB);d.visible=STRD.ducks===1||k<1;d.position.set(_stB.x+Math.cos(yw)*(2.6-k*5.2+i*.5),0,_stB.z-Math.sin(yw)*(2.6-k*5.2+i*.5));d.rotation.y=yw-Math.PI/2;});}

/* ---------- each frame ---------- */
function stUpd(dt){if(!STRD.on||!STRD.built)return;const W=STRD.W;dt=Math.min(dt,.05)*(STRD.warp||1);STRD.t+=dt;
  if(STRD.gen){if(STRD.wfn){if(STRD.wfn())STRD.wfn=null;}else if(STRD.wt>0)STRD.wt-=dt;if(!STRD.wfn&&STRD.wt<=0){const r=STRD.gen.next();if(r.done)STRD.gen=null;else if(typeof r.value==='function')STRD.wfn=r.value;else STRD.wt=r.value||0;}}
  /* riding: pushes add speed, rolling slows it; the footbridge pulls up then down; the ducks and the walker hold her back */
  const yw0=stAt(STRD.s,_stB),slope=(stBump(_stB.x-Math.sin(yw0)*.3)-stBump(_stB.x+Math.sin(yw0)*.3))/.6;
  STRD.pushT-=dt;STRD.v+=(-.18-.06*STRD.v*STRD.v+slope*-3.2)*dt;if(STRD.brake>0){STRD.brake-=dt;STRD.v-=3*dt;}
  let cap=Math.min(STRD.cap,3.4);if(STRD.ducks===1)cap=Math.min(cap,Math.max(0,(STRD.duckS-3-STRD.s)*.8));if(STRD.walker&&!STRD.walker.move)cap=Math.min(cap,Math.max(0,(STRD.walker.s-3-STRD.s)*.8));
  STRD.v=clamp(STRD.v,0,cap);STRD.s=Math.min(STRD.L-1,STRD.s+STRD.v*dt);if(STRD.pushT>0)STRD.ph+=dt*7;
  if(STRD.gw&&STRD.v>1.1&&STRD.t-STRD.lastPush>1.4)STRD.gok=1;
  /* the ducks waddle across, then into the grass */if(STRD.ducks===2){STRD.dk=(STRD.dk||0)+dt*.35;stDuckPlace(Math.min(1.4,STRD.dk));if(STRD.dk>1.4){W.cross.forEach(d=>d.visible=false);STRD.ducks=3;}}else if(STRD.ducks===1)W.cross.forEach((d,i)=>{d.rotation.z=Math.sin(STRD.t*8+i)*.08;});
  const F=W.F,K=F.K,yw=stAt(STRD.s,_stB),bx=_stB.x,bz=_stB.z,by=_stB.y,lat=-.55;/* she keeps to the right */
  const px=bx-Math.cos(yw)*lat,pz=bz+Math.sin(yw)*lat;W.bike.position.set(px,by,pz);W.bike.rotation.set(0,yw,0);const pitch=-Math.atan(slope*.9);W.bike.rotation.x=pitch;W.bike.userData.wh.forEach(w=>w.rotation.x+=STRD.v*dt/.16);
  K.px=px+Math.sin(yw)*-.05;K.pz=pz+Math.cos(yw)*-.05;K.yaw=yw;K.rph=STRD.ph;const mv=STRD.pushT>0?'stRide':STRD.v>.5?'stGlide':'stStand';dcEval(K,mv,STRD.t,K.pb);K.cur.set(K.pb);dcApply(K,K.cur);K.g.position.y=by+.47-K.L+.02;K.g.updateMatrixWorld(true);
  /* Mom and Dad walk behind, on either side */const wsp=Math.max(STRD.v,0);[[F.M,-.7,1.0],[F.D,-1.2,1.95]].forEach(q=>{const A=q[0],s=Math.max(0,STRD.s+q[1]),y=stAt(s,_stB);A.px=_stB.x-Math.cos(y)*q[2];A.pz=_stB.z+Math.sin(y)*q[2];A.yaw=y;A.dist+=wsp*dt;A.wa=clamp(wsp/.9,0,1)*.42;
    const m=STRD.done?'yay':wsp>.15?'walk':'idle';dcEval(A,m,STRD.t,A.pb);A.cur.set(A.pb);dcApply(A,A.cur);A.g.position.y+=_stB.y;A.g.updateMatrixWorld(true);});
  {const Wk=F.Wk;Wk.g.visible=!!STRD.walker;if(STRD.walker){const w=STRD.walker;w.s+=.9*dt;if(w.move)w.lat+=(1.05-w.lat)*Math.min(1,dt*2);const y=stAt(w.s,_stB);Wk.px=_stB.x-Math.cos(y)*(-.5+w.lat);Wk.pz=_stB.z+Math.sin(y)*(-.5+w.lat);Wk.yaw=y;Wk.dist+=.9*dt;Wk.wa=.42;dcEval(Wk,'walk',STRD.t,Wk.pb);Wk.cur.set(Wk.pb);dcApply(Wk,Wk.cur);Wk.g.position.y+=_stB.y;}}
  /* the river: sailboats bob along, the Red Line train goes over the Longfellow, cars on Storrow */
  W.boats.forEach(b=>{b.G.position.x+=Math.sin(b.G.rotation.y)*dt*1.2;b.G.position.y=Math.sin(STRD.t*1.2+b.ph)*.12;b.G.rotation.z=Math.sin(STRD.t*.9+b.ph)*.08;});
  W.train.position.z=-((STRD.t*14)%520)+40;W.cars.forEach(c=>{c.x+=c.v*dt;if(c.x>120)c.x=-760;if(c.x<-760)c.x=120;c.G.position.set(c.x,0,c.z);c.G.rotation.y=c.v>0?Math.PI/2:-Math.PI/2;});
  W.ducks.forEach((d,i)=>{d.position.x+=Math.sin(STRD.t*.3+i)*dt*.4;d.position.y=-.75+Math.sin(STRD.t*2+i)*.03;});
  engine(.004,120,.002,30);stCam(dt);}
function stCam(dt){const W=STRD.W,K=W.F.K,yw=K.yaw,f=new V3(Math.sin(yw),0,Math.cos(yw)),r=new V3(-f.z,0,f.x),b=W.bike.position,tall=innerWidth<innerHeight;let P=new V3(),L=new V3();
  if(STRD.view===0){P.copy(b).addScaledVector(f,tall?-5.4:-4.4).addScaledVector(r,-.3).add(new V3(0,tall?2.7:2.1,0));L.copy(b).addScaledVector(f,3).add(new V3(0,.35,0));}
  else if(STRD.view===1){P.copy(b).addScaledVector(r,tall?-4.5:-3.6).addScaledVector(f,.6).add(new V3(0,1.1,0));L.copy(b).add(new V3(0,.55,0));}
  else{P.copy(b).addScaledVector(f,3.2).add(new V3(0,1.2,0));L.copy(b).addScaledVector(f,-1).add(new V3(0,.6,0));}
  if(STRD.look&&STRD.view===0){L.lerp(STRD.look,.0).lerp(STRD.look,STRD.lookW=Math.min(.7,(STRD.lookW||0)+dt*.6));}else STRD.lookW=Math.max(0,(STRD.lookW||0)-dt*.8);
  if(!STRD.camL||STRD.snap){cam.position.copy(P);STRD.camL=L.clone();STRD.snap=false;}else{cam.position.lerp(P,1-Math.exp(-dt*4));STRD.camL.lerp(STRD.look&&STRD.view===0?L:L,1-Math.exp(-dt*3));}
  cam.up.set(0,1,0);cam.lookAt(STRD.camL);const fv=tall?66:52;if(Math.abs(cam.fov-fv)>.05){cam.fov+=(fv-cam.fov)*Math.min(1,dt*2.5);cam.updateProjectionMatrix();}
  W.sun.position.copy(b).add(new V3(-60,120,50));W.sun.target.position.copy(b);}
function stScene(){if(!STRD.built)stBuild();return STRD.W.S;}

/* ---------- buttons ---------- */
function stPush(){if(!STRD.on||!STRD.helmet||STRD.cap<=0&&!STRD.tapK)return;audioInit();STRD.v=Math.min(3.4,STRD.v+.75);STRD.pushT=.55;STRD.lastPush=STRD.t;if(STRD.tapK==='push')STRD.tap='push';try{tone(220,.05,'sine',.05);}catch(e){}}
function stStop(){if(!STRD.on)return;audioInit();STRD.brake=1.2;if(STRD.tapK==='stop')STRD.tap='stop';}
function stBell(){if(!STRD.on)return;audioInit();try{tone(2093,.5,'sine',.14);tone(2637,.45,'sine',.08,.02);tone(2093,.4,'sine',.1,.25);}catch(e){}if(STRD.tapK==='bell')STRD.tap='bell';}
function stBig(e,t,ms){const b=$('stBig');b.innerHTML='<span>'+e+'</span><b>'+t+'</b>';b.style.opacity=1;clearTimeout(STRD.bigT);STRD.bigT=setTimeout(()=>b.style.opacity=0,ms||3000);}
function stNeed(k){STRD.tapK=k;['hel','push','stop','bell'].forEach(x=>{const b=$('st_'+x);if(b)b.classList.toggle('pulse',x===k);});$('st_hel').classList.toggle('hide',STRD.helmet||k!=='hel');}
const STKN=['','One!','Two!','Three!','Four!','Five!'];
function stChips(n,emo){const r=$('stRow');r.innerHTML='';for(let i=0;i<n;i++){const b=document.createElement('button');b.textContent=emo;b.onclick=()=>{if(b.classList.contains('done'))return;b.classList.add('done');STRD.cnt++;say(STKN[STRD.cnt]);try{tone(523+STRD.cnt*70,.12,'sine',.12);}catch(e){}};r.appendChild(b);}r.classList.remove('hide');}
function stChipsOff(){$('stRow').classList.add('hide');}
function stHud(){if($('stHud'))return;const st=document.createElement('style');st.textContent=
  '#stHud{position:fixed;inset:0;z-index:7;pointer-events:none;color:#fff;font-family:inherit}#stHud .hide{display:none!important}#stHud button{pointer-events:auto;touch-action:manipulation}'+
  '#stBig{position:absolute;left:50%;top:15%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:#0009;border-radius:18px;padding:8px 16px;transition:opacity .4s;opacity:0;max-width:92vw}#stBig span{font-size:34px}#stBig b{font-size:clamp(18px,4.6vmin,30px)}'+
  '#stCtl{position:absolute;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));display:flex;justify-content:space-between;align-items:flex-end;padding:0 14px}#stCtl .l,#stCtl .r{display:flex;gap:12px;align-items:flex-end}'+
  '#stCtl button{border-radius:50%;background:#fff;color:#1b2550;box-shadow:0 5px 0 #0005;font-size:34px;width:72px;height:72px}#st_push{width:104px!important;height:104px!important;font-size:52px!important;background:#ffd23f!important}#st_stop{background:#ff6b6b!important}'+
  '#stCtl button.pulse,#st_hel.pulse{animation:stG 1s ease-in-out infinite}@keyframes stG{50%{transform:scale(1.14);box-shadow:0 0 0 8px #fff8,0 5px 0 #0005}}'+
  '#st_hel{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);width:120px;height:120px;border-radius:50%;background:#9b5de5;font-size:64px;box-shadow:0 6px 0 #0005}'+
  '#stRow{position:absolute;left:0;right:0;bottom:max(140px,calc(env(safe-area-inset-bottom) + 130px));display:flex;justify-content:center;gap:10px}#stRow button{min-width:74px;min-height:74px;border-radius:20px;background:#fff;font-size:40px;box-shadow:0 5px 0 #0005}#stRow button.done{opacity:.35;transform:scale(.9)}'+
  '#stHud .rb2{position:absolute;right:10px;top:max(64px,calc(env(safe-area-inset-top) + 56px));display:flex;flex-direction:column;gap:8px}#stHud .rb2 button{width:52px;height:52px;border-radius:50%;background:#0008;color:#fff;font-size:24px}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='stHud';h.className='hide';
  h.innerHTML='<div class="rb2"><button id="stCam" aria-label="Camera">🎥</button><button id="stFast" aria-label="Faster">⏩</button></div><div id="stBig"></div><button id="st_hel" class="hide" aria-label="Helmet">⛑️</button><div id="stRow" class="hide"></div>'+
    '<div id="stCtl"><div class="l"><button id="st_stop" aria-label="Stop">✋</button><button id="st_bell" aria-label="Bell">🔔</button></div><div class="r"><button id="st_push" aria-label="Push">👟</button></div></div>';
  document.body.appendChild(h);
  $('st_hel').onclick=()=>{audioInit();if(STRD.tapK==='hel')STRD.tap='hel';};$('st_push').onclick=stPush;$('st_stop').onclick=stStop;$('st_bell').onclick=stBell;
  $('stCam').onclick=()=>{STRD.view=(STRD.view+1)%3;};$('stFast').onclick=()=>{STRD.warp=STRD.warp>1?1:3;$('stFast').style.background=STRD.warp>1?'#2e9e57':'#0008';};
  addEventListener('keydown',e=>{if(mode!=='strider')return;if(e.key===' '||e.key==='ArrowUp'){stPush();e.preventDefault();}else if(e.key==='ArrowDown')stStop();else if(e.key==='b')stBell();else if(e.key==='Enter'&&STRD.tapK==='hel')STRD.tap='hel';},true);}
function stEnter(){stHud();stBuild();const W=STRD.W;Object.assign(STRD,{on:true,t:0,s:0,v:0,pushT:0,lastPush:-9,brake:0,ph:0,helmet:false,fin:false,done:0,warp:1,tap:null,tapK:null,cnt:0,view:0,cap:0,ducks:0,dk:0,walker:null,look:null,camL:null,snap:true,gw:0,gok:0,wt:0,wfn:null});
  W.helm.visible=false;W.F.M.mv=W.F.D.mv='idle';W.cross.forEach(d=>d.visible=false);$('stHud').classList.remove('hide');$('stRow').classList.add('hide');$('stFast').style.background='#0008';stNeed(null);
  const cb=$('camb');if(cb)cb.classList.add('hide');cam.near=.1;cam.far=6000;cam.updateProjectionMatrix();STRD.gen=stRide();}
function stLeave(){STRD.on=false;STRD.gen=null;clearTimeout(STRD.homeT);const h=$('stHud');if(h)h.classList.add('hide');try{engine(0,200,0,40);}catch(e){}cam.near=.3;cam.far=14000;cam.updateProjectionMatrix();}
