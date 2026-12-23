'use strict';
const _dkU=new V3(0,1,0);
/* =====================================================================
   DUCK BOAT TOUR (mode 'duckboat'): a ride on an amphibious "duck" boat, the kind that drives on the streets and then
   splashes into the Charles River. The girl sits with Mom and Dad on the bench; the captain drives.
   On land: the Prudential tower, Copley Square (Trinity Church and the Boston Public Library), the Public Garden (oldest
   botanical garden in America, swan boats), Boston Common (oldest park in America; cows used to graze there), the State
   House and its gold dome, Faneuil Hall and its grasshopper weathervane, Old North Church ("one if by land, two if by sea").
   Then the big splash by the Museum of Science: wheels on land, propeller in the water. On the river: the Longfellow
   Bridge ("salt and pepper shakers", with a Red Line train crossing), the MIT dome, the Hatch Shell, sailboats, and she
   steers the duck boat to scoop up floating rubber ducks. A 🦆 Quack button all the way (people quack back).
   Map squeezed like the rest of the game. Generic boat, no company names.
   Found on the Car Ride: a "Duck Tours" sign near the end of the drive; also in the grown-up secret panel.
   ===================================================================== */
const DK={on:false,built:false,W:null,t:0,gen:null,wt:0,wfn:null,s:0,v:0,go:false,lat:0,latT:0,view:'seat',yaw:0,warp:1,tap:null,tapK:null,steer:false,fin:false,homeT:0,in:{}};
const DK_SAY={
  hello:['🦆','Duck boat tour!','Welcome aboard the duck boat! This boat is special. It drives on the road like a truck, and it swims in the water like a boat!'],
  quackers:['🦆','Quack, quack!','On a duck boat, everybody quacks! When you see people, tap the quack button and they quack back!'],
  jackets:['🦺','Life jackets','The life jackets are under our seats, in case we need them in the water. Safety first!'],
  pru:['🏙️','The Prudential tower','We start by the Prudential tower. It is one of the tallest buildings in Boston. People call it the Pru!'],
  copley:['⛪','Copley Square','This is Copley Square! The church with the big tower is Trinity Church. Across the square is the Boston Public Library, one of the first big free libraries in America.'],
  hancock:['🪞','The glass tower','Look at the tall glass tower. It is like a giant mirror! You can see the sky and the church in it.'],
  garden:['🦢','The Public Garden','This is the Public Garden, the oldest botanical garden in America. See the swan boats on the pond? People pedal them!'],
  common:['🌳','Boston Common','And this is Boston Common, the oldest park in America. Long, long ago, families let their cows eat the grass here!'],
  dome:['✨','The gold dome','Look up the hill! The State House has a dome made of real gold. It shines in the sun!'],
  faneuil:['🦗','Faneuil Hall','This is Faneuil Hall. On the very top is a golden grasshopper weathervane. It shows which way the wind blows.'],
  church:['🏮','Old North Church','The tall white steeple is Old North Church. Long ago, they hung lanterns in it. One if by land, two if by sea! Tap the two lanterns!'],
  churchok:['🏮','Two if by sea!','Two lanterns! Two if by sea. And our duck boat goes by land and by sea!'],
  museum:['🦖','The Museum of Science','Here is the Museum of Science. And there is the river! Hold on tight. We are going into the water!'],
  count:['💦','Get ready...','Three. Two. One.'],
  splash:['💦','SPLASH!','Splash! We are in the river! Now the wheels stop, and a propeller pushes us through the water. We are a boat!'],
  river:['🌊','The Charles River','This is the Charles River. Boston is on one side and Cambridge is on the other side.'],
  bridge:['🌉','The Longfellow Bridge','This is the Longfellow Bridge. Its stone towers look like salt and pepper shakers! And look, the red subway train goes right across it!'],
  steer:['🧑‍✈️','You drive!','The captain says you can drive the duck boat! Scoop up the rubber ducks floating in the river!'],
  steerOk:['🐤','Got one!','Got a rubber duck!'],
  steerDone:['⭐','Great captain!','Great driving, captain! The captain takes the wheel again.'],
  mit:['🏛️','The big dome','On the Cambridge side is the big dome of MIT, a school where people study science and building things.'],
  hatch:['🎵','The Hatch Shell','On the Boston side is the Hatch Shell. On the Fourth of July, the orchestra plays there and there are fireworks over the river!'],
  sail:['⛵','Sailboats','Look at all the sailboats! The wind pushes their sails. Let us count them: one, two, three!'],
  back:['🦆','Back to land','Time to drive back up the ramp. Wheels down! Vroom!'],
  home:['🎉','What a tour!','What a tour! We drove on the streets and swam in the river. Quack quack, goodbye!']
};
/* the route: x east, z south. land at y 1.5, the river at y 0; the ramp is by the Museum of Science */
const DK_PATH=[[0,1.5,0],[120,1.5,0],[200,1.5,0],[330,1.5,0],[460,1.5,-10],[520,1.5,-80],[600,1.5,-170],[700,1.5,-170],[820,1.5,-200],[930,1.5,-230],[1000,1.5,-330],[1040,1.5,-420],[990,1.5,-560],[880,1.5,-680],[770,1.5,-740],
  [720,0,-800],[660,0,-900],[450,0,-985],[200,0,-1015],[-50,0,-1025],[-180,0,-995],[-70,0,-930],[200,0,-935],[450,0,-945],[640,0,-885],[700,0,-805],[760,1.5,-745],[800,1.5,-720]];
const DK_LM={pru:[-60,70],hancock:[270,95],trinity:[200,78],bpl:[205,-82],garden:[430,-110],common:[640,-90],statehouse:[700,-232],faneuil:[935,-275],quincy:[990,-250],church:[1095,-445],museum:[800,-800],mit:[-90,-1260],hatch:[120,-850],longf:450};

function dkBuild(){if(DK.built)return;DK.built=true;const S=new THREE.Scene();S.environment=ENV;S.background=C(HAZE);S.fog=new THREE.Fog(C(HAZE),600,3600);
  const hemi=new THREE.HemisphereLight(0xd8e8ff,0x77705f,.9),sun=new THREE.DirectionalLight(0xfff0d6,1.9);goldLights(hemi,sun);S.add(hemi,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);{const c=sun.shadow.camera;c.left=c.bottom=-50;c.right=c.top=50;c.near=10;c.far=900;}
  /* our own sky: a soft blue gradient dome that follows the camera (no painted hills on it) */
  {const sm=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color(0x4f8fd8)},mid:{value:new THREE.Color(0xa9d0ee)},bot:{value:new THREE.Color(0xf3e6cf)}},
      vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform vec3 top,mid,bot;varying vec3 vP;void main(){float h=vP.y;vec3 c=h>0.15?mix(mid,top,smoothstep(.15,.7,h)):mix(bot,mid,smoothstep(-.02,.15,h));gl_FragColor=vec4(c,1.);}'});
    const d=new THREE.Mesh(new THREE.SphereGeometry(3000,32,16),sm);d.frustumCulled=false;d.renderOrder=-10;d.onBeforeRender=(r,sc,c)=>{d.position.copy(c.position);d.updateMatrixWorld();};S.add(d);}
  S.fog.color.set(0xd9e4ee);S.background=new THREE.Color(0xd9e4ee);
  const W=DK.W={S,hemi,sun,spot:{}};const add=o=>{S.add(o);return o;},std=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:.9},o||{}));
  /* water, land and the road */
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(12000,12000),waterHook(new THREE.MeshStandardMaterial({color:C('#1d4a63'),roughness:.12,metalness:.1,envMapIntensity:.7})));sea.rotation.x=-Math.PI/2;add(sea);
  const land=(pts,col,h)=>{const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],-p[1]):s.moveTo(p[0],-p[1]));const g=new THREE.ExtrudeGeometry(s,{depth:h+1,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,-1,0);const m=new THREE.Mesh(flPave(g,h>1&&col==='#8a8f86'?11:9),col==='#8a8f86'?new THREE.MeshStandardMaterial({map:flGround('slab'),roughness:.92}):std(col));m.receiveShadow=true;return add(m);};
  land([[-900,-820],[680,-820],[690,-780],[740,-760],[1500,-760],[1500,500],[-900,500]],'#8a8f86',1.5);land([[-900,-1185],[1500,-1185],[1500,-2000],[-900,-2000]],'#7d8a6a',1.5);
  /* the ramp into the river */{const r=new THREE.Mesh(new THREE.PlaneGeometry(14,80),std('#77736c'));r.rotation.x=-Math.PI/2+Math.atan2(1.5,64);r.rotation.z=Math.atan2(-60,50)*0+.7;r.position.set(735,.6,-775);add(r);}
  const curve=new THREE.CatmullRomCurve3(DK_PATH.map(p=>new V3(p[0],p[1],p[2])),false,'catmullrom',.5);W.curve=curve;W.len=curve.getLength();
  /* find where the splash is and the river part ends */{let sp=0,back=0;for(let i=0;i<=600;i++){const u=i/600,p=curve.getPointAt(u);if(!sp&&p.y<.25)sp=u*W.len;if(sp&&!back&&u*W.len>sp+300&&p.y>.25)back=u*W.len;}W.splashS=sp;W.backS=back||W.len-60;}
  /* road: a dark ribbon along the land part */{const pos=[],idx=[];const n=400,land=W.splashS-20;for(let i=0;i<=n;i++){const s=i/n*land,u=s/W.len,p=curve.getPointAt(u),t=curve.getTangentAt(u),nx=t.z,nz=-t.x;pos.push(p.x+nx*9,1.53,p.z+nz*9,p.x-nx*9,1.53,p.z-nz*9);if(i<n){const a=i*2;idx.push(a,a+2,a+1,a+1,a+2,a+3);}}
    const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));rg.setIndex(idx);rg.computeVertexNormals();flPave(rg,7);const rm=new THREE.Mesh(rg,new THREE.MeshStandardMaterial({map:flGround('road'),roughness:.95,side:THREE.DoubleSide}));rm.receiveShadow=true;add(rm);}
  /* parks: the Public Garden (with its pond) and Boston Common (with the Frog Pond) */
  const park=(x,z,rx,rz)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(1,32),std('#5f9a48'));m.scale.set(rx,rz,1);m.rotation.x=-Math.PI/2;m.position.set(x,1.55,z);add(m);};
  park(DK_LM.garden[0],DK_LM.garden[1]+30,80,55);park(DK_LM.common[0],DK_LM.common[1]+20,95,60);
  {const pd=new THREE.Mesh(new THREE.CircleGeometry(1,24),std('#3b6d94',{roughness:.1,metalness:.3}));pd.scale.set(32,14,1);pd.rotation.x=-Math.PI/2;pd.position.set(DK_LM.garden[0],1.6,DK_LM.garden[1]+30);add(pd);
    W.swans=[];for(let i=0;i<3;i++){const G=new THREE.Group();G.position.set(DK_LM.garden[0]-18+i*16,1.6,DK_LM.garden[1]+30);add(G);box(2.4,.5,4.5,std('#ffffff'),0,.3,0,G);const nk=cyl(.2,.28,1.8,std('#ffffff'),0,1.3,1.8,G,8);nk.rotation.x=-.3;const hd=new THREE.Mesh(new THREE.SphereGeometry(.36,10,8),std('#ffffff'));hd.position.set(0,2.2,2.2);G.add(hd);box(.15,.15,.4,std('#f39c12'),0,2.15,2.55,G);W.swans.push(G);}
    const fp=new THREE.Mesh(new THREE.CircleGeometry(12,24),std('#5b8fb0',{roughness:.1}));fp.rotation.x=-Math.PI/2;fp.position.set(DK_LM.common[0]-20,1.6,DK_LM.common[1]+40);add(fp);}
  const trees=(x,z,rx,rz,n)=>{const g=flCrown(4.4,2),tm=flFix(flLeaf({color:'#5b9444'})),tr=new THREE.CylinderGeometry(.35,.45,4,6),trm=std('#5a3d26');const im=new THREE.InstancedMesh(g,tm,n),it=new THREE.InstancedMesh(tr,trm,n),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new V3();
    for(let i=0;i<n;i++){const a=Math.random()*6.28,r=Math.sqrt(Math.random());const px=x+Math.cos(a)*rx*r,pz=z+Math.sin(a)*rz*r,k=.8+Math.random()*.6;m4.compose(new V3(px,1.5+6*k,pz),q,s.set(k,k*1.1,k));im.setMatrixAt(i,m4);m4.compose(new V3(px,1.5+2*k,pz),q,s.set(k,k,k));it.setMatrixAt(i,m4);}im.castShadow=true;add(im);add(it);};
  trees(DK_LM.garden[0],DK_LM.garden[1]+30,75,50,40);trees(DK_LM.common[0],DK_LM.common[1]+20,90,55,55);trees(100,-860,500,22,60);
  /* rows of brick and brownstone buildings along the street, leaving room for the landmarks and the parks */
  {const near=(x,z)=>Object.values(DK_LM).some(p=>Array.isArray(p)&&Math.hypot(p[0]-x,p[1]-z)<55)||Math.hypot(x-DK_LM.garden[0],z-DK_LM.garden[1]-30)<95||Math.hypot(x-DK_LM.common[0],z-DK_LM.common[1]-20)<110;
    const wt=c=>flFacade(c,{w:3,h:5,kind:c==='#a8a096'?'stone':'brick'}),wt0=(col)=>{const t=cvs(128,256,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);for(let y=14;y<h-10;y+=30)for(let x=12;x<w-10;x+=30){c.fillStyle='#e9e2d2';c.fillRect(x-3,y-3,20,24);c.fillStyle='#2b3a4a';c.fillRect(x,y,14,18);}c.fillStyle='#3a3230';c.fillRect(0,0,w,6);});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;};
    const mats=['#8a4430','#9a5a3c','#7a3a2c','#b07a5a','#a8a096','#6b4a3a'].map(c=>new THREE.MeshStandardMaterial({map:wt(c),roughness:.85}));
    const land=W.splashS-30;for(let s=30;s<land;s+=16)for(const side of[1,-1]){const u=s/W.len,p=curve.getPointAt(u),t=curve.getTangentAt(u),nx=t.z*side,nz=-t.x*side,x=p.x+nx*24,z=p.z+nz*24;if(near(x,z))continue;
      const h=12+Math.random()*16,b=new THREE.Mesh(new THREE.BoxGeometry(15,h,14),mats[(Math.random()*mats.length)|0]);b.position.set(x,1.5+h/2,z);b.rotation.y=Math.atan2(t.x,t.z);b.castShadow=true;add(b);}}
  /* the street itself: trees in their pits, lamps, parked cars and people on the pavement */
  {const r=flRng(41),L=W.splashS-40,T=[],P=[],K=[],F=[],near=(x,z)=>Math.hypot(x-DK_LM.garden[0],z-DK_LM.garden[1]-30)<78||Math.hypot(x-DK_LM.common[0],z-DK_LM.common[1]-20)<88;
    for(let s=10,i=0;s<L;s+=11,i++)for(const side of[1,-1]){const u=s/W.len,p=curve.getPointAt(u),t=curve.getTangentAt(u),nx=t.z*side,nz=-t.x*side,at=o=>[p.x+nx*o,p.z+nz*o],k=(i+(side>0?0:2))%4;
      if(k===0){const q=at(12);T.push([q[0],q[1],.8+r()*.4]);}else if(k===1||k===3){if(r()<.75){const q=at(7.4);K.push([q[0],q[1],Math.atan2(t.x,t.z)+(side>0?0:Math.PI),['#b3261f','#1f4f9f','#e6e6e6','#2b2b2b','#8a8f98','#2e6b45'][(r()*6)|0]]);}}
      if(k===2&&i%3===0){const q=at(10.6);flLamp(S,q[0],q[1],1.5,5);}if(F.length<34&&r()<.42){const q=at(11.5+r()*4);F.push(flSomeone(r,{x:q[0],y:1.5,z:q[1],ry:Math.atan2(-nx,-nz)+(r()-.5),aR:r()<.4?[-2.6,-.5,.3]:[-.1,-.3,0]}));}}
    const d=new THREE.Object3D(),put=(g,m,A,f)=>{const q=new THREE.InstancedMesh(g,m,Math.max(1,A.length));A.forEach((a,i)=>{d.rotation.set(0,0,0);d.scale.set(1,1,1);f(a,i,q);d.updateMatrix();q.setMatrixAt(i,d.matrix);});q.castShadow=true;add(q);return q;};
    put(flCrown(3,1),flFix(flLeaf({color:'#66a04c'})),T,a=>{d.position.set(a[0],1.5+5.6*a[2],a[1]);d.scale.setScalar(a[2]);});put(new THREE.CylinderGeometry(.13,.2,4.6,7),std('#5a4636'),T,a=>{d.position.set(a[0],1.5+2.3*a[2],a[1]);d.scale.setScalar(a[2]);});
    put(flCarBits('lo').paint,flPaint(),K,(a,i,q)=>{d.position.set(a[0],1.55,a[1]);d.rotation.y=a[2];q.setColorAt(i,C(a[3]));});put(flCarDark('lo'),flDarkM(),K,a=>{d.position.set(a[0],1.55,a[1]);d.rotation.y=a[2];});flFolk(S,F);}
  /* --- landmarks --- */
  const glass=new THREE.MeshPhysicalMaterial({color:C('#6f9ec4'),roughness:.05,metalness:.8,envMapIntensity:1.6});
  {const [x,z]=DK_LM.pru;box(34,160,34,std('#9aa4b0'),x,81,z,S).castShadow=true;box(36,6,36,std('#6f7a86'),x,158,z,S);cyl(.8,.8,40,std('#ccc'),x,180,z,S,6);W.spot.pru={position:new V3(x,90,z)};}
  {const [x,z]=DK_LM.hancock;const b=box(26,150,50,glass,x,76,z,S);b.rotation.y=.5;W.spot.hancock={position:new V3(x,80,z)};}
  {const [x,z]=DK_LM.trinity;const sm=std('#9a6a4a'),rf=std('#7a3a2c');box(40,16,34,sm,x,9.5,z,S);box(16,34,16,sm,x,18.5,z,S);const py=new THREE.Mesh(new THREE.ConeGeometry(12,14,4),rf);py.position.set(x,42,z);py.rotation.y=Math.PI/4;add(py);
    for(const d of[-1,1]){const tw=box(6,22,6,sm,x+d*17,12.5,z+14,S);const tp=new THREE.Mesh(new THREE.ConeGeometry(4.5,8,4),rf);tp.position.set(x+d*17,27.5,z+14);tp.rotation.y=Math.PI/4;add(tp);}W.spot.copley={position:new V3(x,22,z)};}
  {const [x,z]=DK_LM.bpl;const t=cvs(256,128,(c,w,h)=>{c.fillStyle='#d8d0bc';c.fillRect(0,0,w,h);c.fillStyle='#3a4a5a';for(let i=0;i<13;i++){c.beginPath();c.moveTo(8+i*19,h*.75);c.lineTo(8+i*19,h*.45);c.arc(15+i*19,h*.45,7,Math.PI,0);c.lineTo(22+i*19,h*.75);c.fill();}c.fillStyle='#a8a090';c.fillRect(0,h*.86,w,h*.14);});
    const m=new THREE.MeshStandardMaterial({map:t,roughness:.8}),pl=std('#d8d0bc');box(70,20,40,[pl,pl,std('#7a5a4a'),pl,m,m],x,11.5,z,S);const tx=cvs(512,64,(c,w,h)=>{c.fillStyle='#d8d0bc';c.fillRect(0,0,w,h);c.fillStyle='#4a4436';c.font='700 34px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('BOSTON PUBLIC LIBRARY',w/2,h/2);});
    const lab=new THREE.Mesh(new THREE.PlaneGeometry(40,4.5),new THREE.MeshBasicMaterial({map:tx}));lab.position.set(x,19,z+20.1);add(lab);}
  {const [x,z]=DK_LM.statehouse;const br=std('#a0503a'),wh=std('#f2efe6');box(60,22,30,br,x,12.5,z,S);for(let i=0;i<8;i++)cyl(.9,.9,12,wh,x-14+i*4,14,z+16,S,10);box(34,3,6,wh,x,21.5,z+16,S);
    const gold=new THREE.MeshStandardMaterial({color:C('#e8b830'),metalness:1,roughness:.22,envMapIntensity:1.8});cyl(9,9,6,wh,x,26.5,z,S,24);const d=new THREE.Mesh(new THREE.SphereGeometry(9,28,16,0,Math.PI*2,0,Math.PI/2),gold);d.position.set(x,29.5,z);add(d);
    cyl(1.6,1.6,3,wh,x,39.5,z,S,12);const lt=new THREE.Mesh(new THREE.ConeGeometry(.8,3,10),gold);lt.position.set(x,42.5,z);add(lt);W.spot.dome={position:new V3(x,32,z)};}
  {const [x,z]=DK_LM.faneuil;const br=std('#a0503a'),wh=std('#f2efe6');box(36,18,24,br,x,10.5,z,S);const rf=box(37,2,25,std('#4a4a4a'),x,20,z,S);cyl(3,3,6,wh,x,24,z,S,8);const cp=new THREE.Mesh(new THREE.ConeGeometry(3.2,4,8),std('#c9c4b8'));cp.position.set(x,29,z);add(cp);
    const gh=new THREE.Group();gh.position.set(x,32,z);add(gh);const gm=new THREE.MeshStandardMaterial({color:C('#c9a23a'),metalness:1,roughness:.3});const bdy=new THREE.Mesh(new THREE.SphereGeometry(.6,10,8),gm);bdy.scale.set(2.5,.8,.8);gh.add(bdy);[-1,1].forEach(s=>{const lg=box(1.6,.1,.1,gm,s*.6,-.5,.3,gh);lg.rotation.z=s*.6;});W.hopper=gh;W.spot.faneuil={position:new V3(x,24,z)};
    const [qx,qz]=DK_LM.quincy;box(14,12,90,std('#c9c2b4'),qx,7.5,qz,S).rotation.y=1.2;const qd=new THREE.Mesh(new THREE.SphereGeometry(7,20,10,0,Math.PI*2,0,Math.PI/2),std('#7a8a8a',{metalness:.5,roughness:.4}));qd.position.set(qx,13.5,qz);add(qd);}
  {const [x,z]=DK_LM.church;const br=std('#8a4430'),wh=std('#f4f2ea');box(22,16,36,br,x,9.5,z+10,S);box(10,24,10,br,x,13.5,z-10,S);box(8,8,8,wh,x,29.5,z-10,S);box(6,6,6,wh,x,36.5,z-10,S);const sp=new THREE.Mesh(new THREE.ConeGeometry(3.2,20,8),wh);sp.position.set(x,49.5,z-10);add(sp);
    W.lanterns=[0,1].map(i=>{const l=new THREE.Mesh(new THREE.SphereGeometry(.9,10,8),new THREE.MeshBasicMaterial({color:0x553300}));l.position.set(x-1.6+i*3.2,30,z-5.9);add(l);return l;});W.spot.church={position:new V3(x,34,z-10)};}
  {const [x,z]=DK_LM.museum;box(90,22,40,std('#c9ccd0'),x+30,12.5,z+10,S);box(50,6,42,glass,x+30,26,z+10,S);const tx=cvs(512,64,(c,w,h)=>{c.fillStyle='#c9ccd0';c.fillRect(0,0,w,h);c.fillStyle='#1f3a6b';c.font='800 36px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('MUSEUM OF SCIENCE',w/2,h/2);});
    const lab=new THREE.Mesh(new THREE.PlaneGeometry(50,6),new THREE.MeshBasicMaterial({map:tx}));lab.position.set(x+30,18,z-10.2);lab.rotation.y=Math.PI;add(lab);W.spot.museum={position:new V3(x+30,14,z+10)};}
  {const [x,z]=DK_LM.mit;const wh=std('#e8e2d4');box(110,24,30,wh,x,13.5,z,S);for(let i=0;i<10;i++)cyl(1.2,1.2,20,wh,x-27+i*6,13.5,z+16,S,10);box(64,4,8,wh,x,25.5,z+16,S);
    const dm=new THREE.Mesh(new THREE.SphereGeometry(16,28,14,0,Math.PI*2,0,Math.PI/2),std('#d4ccbc'));dm.position.set(x,27.5,z);add(dm);cyl(16,16,4,wh,x,26,z,S,28);W.spot.mit={position:new V3(x,30,z)};}
  {const [x,z]=DK_LM.hatch;const sh=new THREE.Mesh(new THREE.SphereGeometry(14,24,12,0,Math.PI,0,Math.PI/2),std('#f2f0ea',{side:THREE.DoubleSide}));sh.rotation.y=Math.PI;sh.position.set(x,1.5,z+6);add(sh);box(30,1.2,12,std('#c9c4b8'),x,2,z+4,S);W.spot.hatch={position:new V3(x,8,z)};}
  {/* the Longfellow Bridge: stone arches and the salt-and-pepper towers, with the red train going across */const x=DK_LM.longf,st=std('#b0a898');const deck=box(26,2,380,st,x,11,-1000,S);
    for(let i=0;i<7;i++){const z=-1170+i*56;box(26,11,6,st,x,5,z,S);}
    for(const z of[-1060,-940])for(const s of[-1,1]){const tw=cyl(2.6,3,14,st,x+s*10,19,z,S,10);const cp=new THREE.Mesh(new THREE.ConeGeometry(3,5,10),st);cp.position.set(x+s*10,28.5,z);add(cp);}
    const tr=new THREE.Group();add(tr);for(let i=0;i<4;i++){box(3,3.4,15,std('#d32f2f',{roughness:.5}),0,14,i*16,tr);box(3.05,1,13,std('#1d2a33',{roughness:.1,metalness:.6}),0,14.6,i*16,tr);}W.redline=tr;W.spot.bridge={position:new V3(x,18,-1000)};}
  W.sails=[];for(let i=0;i<10;i++){const G=new THREE.Group();G.position.set(-200+Math.random()*800,0,-860-Math.random()*300);add(G);box(1.6,.8,5,std('#ffffff'),0,.4,0,G);cyl(.06,.06,8,std('#999'),0,4.8,.4,G,6);
    const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(0,7);sh.lineTo(-3.4,0);const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),std(['#ffffff','#f4e04d','#e53935'][i%3],{side:THREE.DoubleSide}));m.rotation.y=Math.PI/2;m.position.set(0,1,.4);G.add(m);G.rotation.y=Math.random()*6;G.userData.ph=Math.random()*6;W.sails.push(G);}
  /* people on the sidewalks (simple figures) who quack back */
  {dcGeo();const n=70,b1=[],b2=[];[-1,1].forEach(k=>{dcPut(b1,flLimbU(7),'#59607a',k*.1,-.57,0,.095,.84,.1);dcPut(b1,DCG.sphL,'#3a3230',k*.1,-.95,.05,.07,.05,.13);dcPut(b1,flLimbU(6),'#ffffff',k*.27,.22,.05,.055,.6,.055,-.25,0,k*.12);dcPut(b1,DCG.sphL,'#e0ac85',k*.31,-.1,.13,.045,.06,.045);});dcPut(b1,flTorsoU(10),'#ffffff',0,.14,0,.21,.68,.14);dcPut(b1,flLimbU(7),'#e0ac85',0,.53,0,.06,.16,.06);flHeadPut(dcPut,b2,0,.72,0,.15,'#ffffff','#4a3222',1);const vm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),im=new THREE.InstancedMesh(dcBake(b1),vm,n),hd=new THREE.InstancedMesh(dcBake(b2),vm.clone(),n),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new V3(1,1,1),c=new THREE.Color();W.ppl=[];
    for(let i=0;i<n;i++){const ss=30+Math.random()*(W.splashS-80),u=ss/W.len,p=curve.getPointAt(u),t=curve.getTangentAt(u),side=Math.random()<.5?1:-1,x=p.x+t.z*side*12.5,z=p.z-t.x*side*12.5;W.ppl.push([x,z,Math.random()*6,Math.atan2(-t.z*side,t.x*side)]);q.setFromAxisAngle(new V3(0,1,0),W.ppl[i][3]);
      m4.compose(new V3(x,2.5,z),q,s);im.setMatrixAt(i,m4);im.setColorAt(i,c.set(['#e53935','#1e88e5','#fdd835','#43a047','#8e24aa','#fb8c00','#ffffff'][i%7]));m4.compose(new V3(x,2.5,z),q,s);hd.setMatrixAt(i,m4);hd.setColorAt(i,c.set(['#e0ac85','#8d5524','#f1c27d','#c68642'][i%4]));}
    add(im);add(hd);W.pim=im;W.phd=hd;}
  /* the duck boat with the family on the bench and the captain up front */
  W.boat=typeof krVehicle==='function'?krVehicle('duck'):new THREE.Group();add(W.boat);W.boat.traverse(o=>{o.frustumCulled=false;});
  const prop=new THREE.Group();prop.position.set(0,.9,-3.5);W.boat.add(prop);for(let i=0;i<3;i++){const b=box(.12,.9,.2,std('#c9ced6',{metalness:.8}),0,.35,0,prop);b.rotation.z=i*2.09;b.position.set(Math.sin(i*2.09)*.3,Math.cos(i*2.09)*.3,0);}W.prop=prop;
  if(typeof dcFig==='function')dkFamily();
  /* splash drops */{const n=260,pa=new Float32Array(n*3);const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pa,3));W.drops=new THREE.Points(pg,new THREE.PointsMaterial({color:0xe8f6ff,size:.5,transparent:true,opacity:.9,depthWrite:false}));W.drops.frustumCulled=false;W.drops.visible=false;add(W.drops);W.dv=new Float32Array(n*3);}
  /* rubber ducks to scoop up on the river */W.rd=[];for(let i=0;i<8;i++){const G=new THREE.Group();const y=std('#ffd23f',{roughness:.4});const b=new THREE.Mesh(new THREE.SphereGeometry(.9,12,10),y);b.scale.set(1,.75,1.2);G.add(b);const h=new THREE.Mesh(new THREE.SphereGeometry(.55,12,10),y);h.position.set(0,.8,.6);G.add(h);box(.3,.15,.4,std('#fb8c00'),0,.75,1.15,G);G.visible=false;add(G);W.rd.push({G,s:0,off:0,got:false});}
  shadowize(W.boat);}
function dkFamily(){const W=DK.W,fam=new THREE.Group();W.boat.add(fam);fam.position.set(0,2.15,0);
  const add=o=>{const F=dcFig(o);fam.add(F.g);dcRest(F.cur);dcCalib(F);dcRest(F.cur);F.mv='sit';F.px=0;F.pz=0;F.yaw=0;F.g.traverse(m=>m.frustumCulled=false);return F;};
  const K=add({kid:1,L:.46,T:.34,R:.165,A:.34,W:.155,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#f1c9a5',top:'#ff8fbf',sleeve:'tee',b:'flare',bot:'#8a5ad0',leg:'#f6d6e2',shoe:'#ff5fa8',sole:'#c9ced6',hair:'#6a3a1e',hs:'pig',bow:'#ff4f9a'});
  const Mo=add({L:.9,T:.52,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#f0c8a8',top:'#3f8aa0',sleeve:'long',leg:'#2f3a52',shoe:'#e9ecef',sole:'#c9ced6',hair:'#7a4a24',hs:'bun'});
  const Da=add({L:.96,T:.56,R:.155,A:.62,W:.21,lr:.066,ar:.046,fh:.06,fl:.22,skin:'#e0ac85',top:'#5a6f3f',sleeve:'long',leg:'#2a3442',shoe:'#6a4a35',sole:'#2a2018',hair:'#3a2618'});
  const Cp=add({L:.92,T:.54,R:.15,A:.6,W:.2,lr:.062,ar:.044,fh:.06,fl:.21,skin:'#c68642',top:'#f4f4f4',sleeve:'tee',leg:'#1f3a6b',shoe:'#222',sole:'#111',hair:'#1a1a1e'});
  {const R=Cp.R,cap=new THREE.Mesh(new THREE.CylinderGeometry(R*1.05,R*1.1,R*.6,14),M('#ffffff'));cap.position.y=R*1.15;Cp.head.add(cap);const br=box(R*2.2,R*.12,R*1.2,M('#111'),0,R*.85,R*.6);Cp.head.add(br);}
  [[K,0,-.15],[Mo,.7,-.25],[Da,-.75,-.25],[Cp,.6,1.85]].forEach(q=>{q[0].px=q[1];q[0].pz=q[2];});W.F={K,M:Mo,D:Da,C:Cp,all:[K,Mo,Da,Cp],grp:fam};}
const dkV=new V3();
function dkFamUpd(){const F=DK.W.F;if(!F)return;F.grp.updateMatrixWorld(true);const py=F.grp.getWorldPosition(dkV).y;for(const f of F.all){if(f.mv==='sit'&&typeof DVPOSE!=='undefined')DVPOSE.sit(f.pb,DK.t*1.2,f);else dcEval(f,f.mv,DK.t*1.2,f.pb);f.cur.set(f.pb);dcApply(f,f.cur);f.g.position.y+=py-(f.mv==='sit'?.0:0);f.g.updateMatrixWorld(true);}}

/* ---------- the tour ---------- */
function dkTalk(k,gap){const q=DK_SAY[k];dkBig(q[0],q[1],Math.max(3400,rvDur(q[2],q[2].length*.066)*1000+500));say(q[2]);return rvDur(q[2],q[2].length*.066)+(gap||.4);}
function dkAsk(k,btn,lab){dkTalk(k);DK.tap=null;dkBtn(btn,lab);return ()=>DK.tap===btn;}
function* dkTour(){const W=DK.W;DK.s=2;DK.v=0;DK.go=false;DK.view='seat';DK.look=null;
  yield dkTalk('hello');yield dkTalk('jackets');yield dkTalk('quackers');DK.go=true;
  const at=(s,k,look)=>({s,k,look});
  const land=[at(30,'pru','pru'),at(170,'copley','copley'),at(260,'hancock','hancock'),at(420,'garden','garden'),at(560,'common','common'),at(680,'dome','dome'),at(880,'faneuil','faneuil'),at(1050,'church','church')];
  for(const q of land){yield ()=>DK.s>=q.s;DK.look=q.look;if(q.k==='church'){DK.slow=1;yield dkAsk('church','lant','🏮 Two lanterns');dkBtn(null);W.lanterns.forEach(l=>l.material.color.setHex(0xffcc33));addStar(1);snd.ding();yield dkTalk('churchok');DK.slow=0;}
    else yield dkTalk(q.k,.2);DK.look=null;}
  yield ()=>DK.s>=W.splashS-70;DK.look='museum';yield dkTalk('museum',.1);DK.look=null;DK.view='side';
  yield ()=>DK.s>=W.splashS-22;yield dkTalk('count',0);yield ()=>DK.s>=W.splashS;dkSplash();DK.water=true;yield dkTalk('splash');DK.view='seat';
  const river=[at(W.splashS+60,'river'),at(W.splashS+200,'bridge','bridge'),at(W.splashS+330,'steer'),at(W.splashS+720,'mit','mit'),at(W.splashS+880,'hatch','hatch'),at(W.splashS+1000,'sail')];
  for(const q of river){yield ()=>DK.s>=q.s;DK.look=q.look||null;if(q.k==='bridge')W.redT=0;if(q.k==='steer'){yield* dkSteer();continue;}yield dkTalk(q.k,.2);DK.look=null;}
  yield ()=>DK.s>=W.backS-30;yield dkTalk('back');yield ()=>DK.s>=W.backS+4;DK.water=false;yield ()=>DK.s>=W.len-6;DK.go=false;DK.v=0;
  if(W.F)W.F.K.mv='yay';/* the grown-ups stay seated: standing up puts their heads through the roof */confetti();snd.fanfare();addStar(3);yield dkTalk('home');DK.fin=true;DK.homeT=setTimeout(()=>{if(mode==='duckboat'&&DK.fin)setMode('menu');},6000);}
function* dkSteer(){const W=DK.W;yield dkTalk('steer',.1);DK.steer=true;$('dkL').classList.remove('hide');$('dkR').classList.remove('hide');DK.view='seat';
  W.rd.forEach((r,i)=>{r.s=DK.s+60+i*45;r.off=(i%2?1:-1)*(6+Math.random()*12);r.got=false;r.G.visible=true;});
  yield ()=>DK.s>=W.rd[W.rd.length-1].s+10;DK.steer=false;$('dkL').classList.add('hide');$('dkR').classList.add('hide');W.rd.forEach(r=>r.G.visible=false);DK.latT=0;yield dkTalk('steerDone');}
function dkSplash(){const W=DK.W,B=W.boat.position,a=W.drops.geometry.attributes.position;for(let i=0;i<a.count;i++){a.setXYZ(i,B.x+(Math.random()-.5)*4,.5,B.z+(Math.random()-.5)*6);const ang=Math.random()*6.28,sp=4+Math.random()*8;W.dv[i*3]=Math.cos(ang)*sp;W.dv[i*3+1]=6+Math.random()*10;W.dv[i*3+2]=Math.sin(ang)*sp;}
  a.needsUpdate=true;W.drops.visible=true;W.dropT=2.5;try{for(let i=0;i<4;i++)tone(200-i*30,.4,'sine',.15,i*.05);}catch(e){}addStar(2);}
function dkQuack(){try{tone(520,.12,'square',.09);tone(440,.16,'square',.09,.12);}catch(e){}if(!DK.water){setTimeout(()=>{if(DK.on){try{tone(760,.08,'square',.05);tone(640,.1,'square',.05,.09);tone(700,.08,'square',.05,.3);tone(580,.1,'square',.05,.39);}catch(e){}}},700);DK.wave=1.2;}
  dkBig('🦆','Quack quack!'+(DK.water?'':' The people quack back!'),1600);}

/* ---------- each frame ---------- */
function dkUpd(dt){if(!DK.on||!DK.built)return;const W=DK.W;dt=Math.min(dt,.05)*(DK.warp||1);DK.t+=dt;WU.uT.value+=dt;
  if(DK.gen){if(DK.wfn){if(DK.wfn())DK.wfn=null;}else if(DK.wt>0)DK.wt-=dt;if(!DK.wfn&&DK.wt<=0){const r=DK.gen.next();if(r.done)DK.gen=null;else if(typeof r.value==='function')DK.wfn=r.value;else DK.wt=r.value||0;}}
  const want=!DK.go?0:DK.slow?3:DK.water?(DK.steer?7:9):11;DK.v+=(want-DK.v)*Math.min(1,dt*.7);DK.s=Math.min(W.len-3,DK.s+DK.v*dt);
  if(DK.steer)DK.latT=Math.max(-20,Math.min(20,DK.latT+((DK.in.l?1:0)-(DK.in.r?1:0))*12*dt));else DK.latT*=Math.exp(-dt*.6);DK.lat+=(DK.latT-DK.lat)*Math.min(1,dt*1.6);
  {const B=W.boat,u=DK.s/W.len,p=W.curve.getPointAt(u),t=W.curve.getTangentAt(u),nx=t.z,nz=-t.x,lat=DK.water?DK.lat:0;B.position.set(p.x+nx*lat,0,p.z+nz*lat);
    const wet=p.y<.6;B.position.y=wet?Math.max(-1.0,p.y-1.0)+Math.sin(DK.t*1.3)*.12:p.y;const yaw=Math.atan2(t.x,t.z)+(DK.latT-DK.lat)*.02;
    B.rotation.set(-Math.atan2(t.y,Math.hypot(t.x,t.z))+(wet?Math.sin(DK.t*.9)*.02:0),yaw,wet?Math.sin(DK.t*1.1)*.025:0);
    const Wh=B.userData.W;if(Wh&&!wet)Wh.forEach(w=>w.rotation.x+=DK.v*dt/.5);W.prop.rotation.z+=wet?dt*DK.v*2:0;
    W.sun.position.copy(B.position).add(SD.clone().multiplyScalar(300));W.sun.target.position.copy(B.position);
    $('dkMap').lastChild.style.left=(DK.s/W.len*100)+'%';}
  /* rubber ducks */for(const r of W.rd){if(!r.G.visible)continue;const u=Math.min(1,r.s/W.len),p=W.curve.getPointAt(u),t=W.curve.getTangentAt(u);r.G.position.set(p.x+t.z*r.off,.3+Math.sin(DK.t*2+r.s)*.15,p.z-t.x*r.off);r.G.rotation.y=DK.t;
    if(!r.got&&W.boat.position.distanceTo(r.G.position)<5.5){r.got=true;r.G.visible=false;addStar(1);snd.ding();dkBig('🐤','Got a rubber duck!',1200);if(!DK.said1){DK.said1=1;say(DK_SAY.steerOk[2]);}}}
  /* splash drops fall */if(W.drops.visible){W.dropT-=dt;const a=W.drops.geometry.attributes.position;for(let i=0;i<a.count;i++){W.dv[i*3+1]-=20*dt;a.setXYZ(i,a.getX(i)+W.dv[i*3]*dt,Math.max(0,a.getY(i)+W.dv[i*3+1]*dt),a.getZ(i)+W.dv[i*3+2]*dt);}a.needsUpdate=true;W.drops.material.opacity=Math.max(0,W.dropT/2.5);if(W.dropT<=0)W.drops.visible=false;}
  /* the red train on the bridge */if(W.redT!==undefined&&W.redT>=0){W.redT+=dt;W.redline.position.set(DK_LM.longf+4,0,-1210+W.redT*30);if(W.redT>16)W.redT=-1;}else W.redline.position.set(0,-50,0);
  /* swans and sailboats drift, the grasshopper turns, people bob when they quack back */
  W.swans.forEach((g,i)=>{g.position.x=DK_LM.garden[0]-18+i*16+Math.sin(DK.t*.3+i)*6;g.rotation.y=Math.cos(DK.t*.3+i)*.8;});W.sails.forEach(g=>{g.position.y=Math.sin(DK.t+g.userData.ph)*.2;});if(W.hopper)W.hopper.rotation.y=Math.sin(DK.t*.4)*1.2;
  if(DK.wave>0){DK.wave-=dt;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new V3(1,1,1);W.ppl.forEach((p,i)=>{q.setFromAxisAngle(_dkU,p[3]);const j=Math.max(0,Math.sin(DK.t*10+p[2]))*.5*Math.min(1,DK.wave);m4.compose(new V3(p[0],2.5+j,p[1]),q,s);W.pim.setMatrixAt(i,m4);m4.compose(new V3(p[0],2.5+j,p[1]),q,s);W.phd.setMatrixAt(i,m4);});W.pim.instanceMatrix.needsUpdate=W.phd.instanceMatrix.needsUpdate=true;}
  if(W.F)dkFamUpd();
  if(DK.go)engine(.04+DK.v*.004,DK.water?140+DK.v*10:220+DK.v*20,.025+DK.v*.002,DK.water?36+DK.v*2:46+DK.v*4);else engine(.012,150,.008,34);
  dkCam(dt);}
function dkCam(dt){const W=DK.W,B=W.boat,f=new V3(Math.sin(B.rotation.y),0,Math.cos(B.rotation.y)),r=new V3(-f.z,0,f.x);let P=new V3(),L=new V3(),fov=55;
  if(DK.view==='seat'){P.copy(B.position).addScaledVector(f,-2.9).add(new V3(0,3.35,0));const ld=new V3(Math.sin(B.rotation.y+DK.yaw),0,Math.cos(B.rotation.y+DK.yaw));L.copy(P).addScaledVector(ld,40);L.y+=1.5;fov=62;}
  else if(DK.view==='side'){P.copy(B.position).addScaledVector(r,-16).addScaledVector(f,10).add(new V3(0,4,0));L.copy(B.position).add(new V3(0,2,0));}
  else{P.copy(B.position).addScaledVector(f,-18).addScaledVector(r,8).add(new V3(0,9,0));L.copy(B.position).addScaledVector(f,8);L.y+=2;}
  if(DK.look&&W.spot[DK.look]&&DK.view!=='side'){const tp=W.spot[DK.look].position;L.lerp(tp,.8);fov=Math.max(34,Math.min(60,1500/Math.max(40,P.distanceTo(tp))*7));}
  /* from the bench, look across at a landmark, not up into the canopy */
  if(DK.view==='seat')L.y=Math.min(L.y,P.y+P.distanceTo(L)*.1);
  const onBoat=DK.view==='seat';if(!DK.camL||DK.snap){cam.position.copy(P);DK.camL=L.clone();DK.snap=false;}else{if(onBoat)cam.position.copy(P);else cam.position.lerp(P,1-Math.exp(-dt*3));DK.camL.lerp(L,1-Math.exp(-dt*(onBoat?4:2.5)));}
  cam.up.set(0,1,0);cam.lookAt(DK.camL);const fv=fov*(innerWidth<innerHeight?1.3:1);if(Math.abs(cam.fov-fv)>.05){cam.fov+=(fv-cam.fov)*Math.min(1,dt*3);cam.updateProjectionMatrix();}}
function dkScene(){if(!DK.built)dkBuild();return DK.W.S;}

/* ---------- HUD ---------- */
function dkBig(e,t,ms){const b=$('dkBig');b.innerHTML='<span>'+e+'</span><b>'+t+'</b>';b.style.opacity=1;clearTimeout(DK.bigT);DK.bigT=setTimeout(()=>b.style.opacity=0,ms||3000);}
function dkBtn(k,lab){const b=$('dkAct');DK.tapK=k;if(!k){b.classList.add('hide');return;}b.innerHTML=lab;b.classList.remove('hide');}
function dkHud(){if($('dkHud'))return;const st=document.createElement('style');st.textContent=
  '#dkHud{position:fixed;inset:0;z-index:7;pointer-events:none;color:#fff;font-family:inherit}#dkHud .hide{display:none!important}#dkHud button{pointer-events:auto;touch-action:manipulation}'+
  '#dkBig{position:absolute;left:50%;top:15%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:#0009;border-radius:18px;padding:8px 16px;transition:opacity .4s;opacity:0;max-width:92vw}#dkBig span{font-size:34px}#dkBig b{font-size:clamp(18px,4.6vmin,30px)}'+
  '#dkAct{position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);min-height:66px;padding:0 26px;border-radius:22px;background:#ffd23f;color:#1b2550;font-weight:800;font-size:22px;box-shadow:0 6px 0 #0006;animation:dkG 1.1s ease-in-out infinite}@keyframes dkG{50%{transform:translateX(-50%) scale(1.08)}}'+
  '#dkQ{position:absolute;right:12px;bottom:max(18px,env(safe-area-inset-bottom));width:92px;height:92px;border-radius:50%;background:radial-gradient(#fff6c0,#ffd23f);font-size:40px;box-shadow:0 6px 0 #0005;color:#1b2550}#dkQ span{display:block;font-size:13px;font-weight:800;margin-top:-4px}'+
  '#dkHud .rb2{position:absolute;right:10px;top:max(64px,calc(env(safe-area-inset-top) + 56px));display:flex;flex-direction:column;gap:8px}#dkHud .rb2 button{width:52px;height:52px;border-radius:50%;background:#0008;color:#fff;font-size:24px}'+
  '#dkL,#dkR{position:absolute;bottom:max(120px,calc(env(safe-area-inset-bottom) + 116px));width:84px;height:84px;border-radius:50%;background:#ffffff3a;border:3px solid #fffb;color:#fff;font-size:34px}#dkL{left:14px}#dkR{right:14px}#dkL.on,#dkR.on{background:#ffffff88}'+
  '#dkMap{position:absolute;left:12%;right:30%;bottom:max(96px,calc(env(safe-area-inset-bottom) + 92px));height:6px;background:#ffffff55;border-radius:3px}#dkMap i{position:absolute;top:-10px;font-style:normal;font-size:20px;transform:translateX(-50%)}#dkMap b{position:absolute;top:-5px;width:16px;height:16px;border-radius:50%;background:#ffd23f;border:2px solid #fff;transform:translateX(-50%)}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='dkHud';h.className='hide';
  h.innerHTML='<div class="rb2"><button id="dkCam" aria-label="Camera">🎥</button><button id="dkFast" aria-label="Faster">⏩</button></div><div id="dkBig"></div><div id="dkMap"><i style="left:0">🏙️</i><i style="left:52%">💦</i><i style="left:100%">🦖</i><b style="left:0"></b></div>'+
    '<button id="dkAct" class="hide"></button><button id="dkQ" aria-label="Quack">🦆<span>QUACK</span></button><button id="dkL" class="hide" aria-label="Steer left">◀</button><button id="dkR" class="hide" aria-label="Steer right">▶</button>';
  document.body.appendChild(h);
  $('dkAct').onclick=()=>{audioInit();DK.tap=DK.tapK;};$('dkQ').onclick=()=>{audioInit();dkQuack();};
  $('dkCam').onclick=()=>{const o=['seat','out','side'];DK.view=o[(o.indexOf(DK.view)+1)%o.length];DK.yaw=0;};$('dkFast').onclick=()=>{DK.warp=DK.warp>1?1:3;$('dkFast').style.background=DK.warp>1?'#2e9e57':'#0008';};
  const hold=(id,k)=>{const b=$(id),on=e=>{e.preventDefault();DK.in[k]=1;b.classList.add('on');},off=()=>{DK.in[k]=0;b.classList.remove('on');};b.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,off));};hold('dkL','l');hold('dkR','r');
  let id=null,lx=0;canvas.addEventListener('pointerdown',e=>{if(mode!=='duckboat'||DK.view!=='seat')return;id=e.pointerId;lx=e.clientX;});addEventListener('pointermove',e=>{if(e.pointerId!==id)return;DK.yaw=Math.max(-2.4,Math.min(2.4,DK.yaw-(e.clientX-lx)*.006));lx=e.clientX;});addEventListener('pointerup',e=>{if(e.pointerId===id)id=null;});
  addEventListener('keydown',e=>{if(mode!=='duckboat')return;if(e.key==='ArrowLeft')DK.in.l=1;else if(e.key==='ArrowRight')DK.in.r=1;else if(e.key==='q'||e.key===' ')dkQuack();else if(e.key==='Enter'){if(DK.tapK)DK.tap=DK.tapK;}else return;e.preventDefault();e.stopPropagation();},true);
  addEventListener('keyup',e=>{if(mode!=='duckboat')return;if(e.key==='ArrowLeft')DK.in.l=0;else if(e.key==='ArrowRight')DK.in.r=0;},true);}
function dkEnter(){dkHud();dkBuild();Object.assign(DK,{on:true,t:0,warp:1,fin:false,go:false,water:false,steer:false,slow:0,lat:0,latT:0,view:'seat',yaw:0,look:null,wt:0,wfn:null,in:{},camL:null,said1:0,wave:0});
  DK.W.lanterns.forEach(l=>l.material.color.setHex(0x553300));DK.W.redT=-1;$('dkHud').classList.remove('hide');$('dkL').classList.add('hide');$('dkR').classList.add('hide');$('dkFast').style.background='#0008';const cb=$('camb');if(cb)cb.classList.add('hide');
  cam.near=.3;cam.far=7000;cam.updateProjectionMatrix();if(DK.W.F)DK.W.F.all.forEach(f=>f.mv='sit');DK.gen=dkTour();}
function dkLeave(){DK.on=false;DK.gen=null;clearTimeout(DK.homeT);const h=$('dkHud');if(h)h.classList.add('hide');try{engine(0,200,0,40);}catch(e){}cam.far=14000;cam.updateProjectionMatrix();}
