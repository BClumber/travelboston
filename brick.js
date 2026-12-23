'use strict';
/* =====================================================================
   THE BRICK TRAIN THROUGH THE MOUNTAINS (mode 'brick'). On the Model Train table a tiny brick train sits on the wooden rim.
   Tap it and you shrink down to toy size and climb aboard: the girl drives the engine, Mom and Dad ride in the open coach.
   Everything on the layout is our own design of plain building bricks (no real toy brand, no brand figures).
   The way round: Brick Station, the colour towers, a zigzag up the mountain (goats to count), a snowman to stack at the top,
   a high trestle with three missing bricks to snap in, a dark tunnel with a crystal cave, and then a surprise at the edge of
   the table, the long hill down, and home. Never a fail: the train waits, a wrong brick just says its own colour.
   Also in the grown-up secret panel.
   ===================================================================== */
const BK={on:false,built:false,W:null,t:0,gen:null,wfn:null,wt:0,s:0,v:0,lvl:0,cap:99,stop:1e9,view:'out',warp:1,tap:null,want:null,cnt:0,dark:0,cat:0,chuff:0,yaw:0,homeT:0,fin:false,built3:0};
const BKU=1.2,BKC=2.4,BKN=108;/* a layer of terrain, a terrain cell, cells each way */
const BK_P=[[-60,2,100],[-20,2,100],[30,2,100],[76,2,94],[102,3.4,72],[104,4.6,44],[88,5.8,27],[60,7.6,24],[36,9.4,22],[24,10.6,10],[36,12,-2],[62,14,-2],[88,16,-4],[100,17.4,-16],[88,19,-28],[60,21.5,-30],[34,24,-31],[4,24.4,-32],[-26,23.4,-33],[-60,21,-33],[-92,18.4,-30],[-114,16,-14],[-118,13,10],[-104,10,32],[-92,6,58],[-90,3.4,82],[-78,2,97]];
const BK_COL={red:'#d8261c',blue:'#1668c8',yellow:'#f7c51d',green:'#2c9a3f',white:'#f4f5f2',grey:'#9aa0a6',dark:'#4d535a',tan:'#d8bf8a',brown:'#6b3f22',black:'#202327',orange:'#f07d1a',lime:'#8fcf3a'};
const BK_SAY={
  hello:['🧱','We are tiny!','Wow! We shrank down, down, down! Now we are as small as a toy. Climb aboard the brick train!'],
  go:['🐇','Tap the bunny to go!','You are the driver! Tap the bunny to go fast. Tap the turtle to go slow.'],
  color:['🗼','Find the blue tower','Look at the brick towers! Red, blue and yellow. Can you tap the blue one?'],
  colorok:['💙','Blue!','Yes! Blue! The blue tower is made of blue bricks.'],
  up:['⬆️','Up, up, up!','Here comes the mountain. Up, up, up we go! The track goes zig, and then it goes zag.'],
  goats:['🐐','Count the goats!','Look! Mountain goats made of bricks. Count the goats!'],
  goatsok:['✋','Three goats!','One, two, three. Three goats! Good counting!'],
  top:['🏔️','The very top!','We made it to the very top! It is snowy up here. Let us build a snowman. Tap the white brick five times!'],
  topok:['⛄','A brick snowman!','Five bricks tall! Hello, snowman!'],
  broke:['🌉','Uh oh! Bricks are missing!','Uh oh! Stop the train! The bridge has a gap. We can fix it. Three bricks are missing.'],
  red:['🟥','Find the red brick','First, we need a red brick. Tap red!'],
  blue:['🟦','Find the blue brick','Next, we need a blue brick. Tap blue!'],
  yellow:['🟨','Find the yellow brick','One more! We need a yellow brick. Tap yellow!'],
  fixed:['👷','We fixed the bridge!','Click! We fixed the bridge! You are a great builder. Now we can go across.'],
  high:['👀','So high!','We are up so high! Look down. The river is way down low.'],
  dark:['🔦','Turn on the light!','Here comes a tunnel. It is dark inside! Tap the light.'],
  light:['💡','Light on!','The light is on! Now we can see.'],
  cave:['💎','A crystal cave!','Ooh! A secret crystal cave! See the sparkly crystals? Pink, purple, green and blue.'],
  cat:['🐱','A giant kitty!','Surprise! It is a kitty cat! The kitty is so big, and we are so small. Tap the kitty to say hello!'],
  catok:['😻','Purrrr','Meow! The kitty is happy to see us. Bye bye, kitty!'],
  down:['⬇️','Down, down, down!','Now we go down the mountain. Not too fast! Tap the turtle to go slow.'],
  downok:['🐢','Nice and slow','Nice and slow. Good driving!'],
  home:['🚉','Brick Station','There is our station. We are going to stop.'],
  end:['🏁','We did it!','We rode all the way over the mountain! Time to grow big again. High five!']};
const BK_NO={red:'That one is red.',blue:'That one is blue.',yellow:'That one is yellow.'};
const BK_NUM=['','One!','Two!','Three!','Four!','Five!'];

/* ---------- a little geometry kit: many bricks become one mesh ---------- */
const BKG={};
function bkBase(k){if(BKG[k])return BKG[k];const g={box:()=>new THREE.BoxGeometry(1,1,1),cyl:()=>new THREE.CylinderGeometry(1,1,1,16),stud:()=>new THREE.CylinderGeometry(1,1,1,7,1),cone:()=>new THREE.CylinderGeometry(0,1,1,12),sph:()=>new THREE.SphereGeometry(1,18,12)}[k]().toNonIndexed();return BKG[k]=g;}
function bkKit(){const P=[],N=[],K=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),nm=new THREE.Matrix3(),v=new V3(),pc={};
  const kit={off:new V3(),put(k,sx,sy,sz,col,x,y,z,rx,ry,rz){const g=bkBase(k),a=g.attributes.position,b=g.attributes.normal,c=pc[col]||(pc[col]=C(BK_COL[col]||col));m.compose(new V3(x,y,z).add(kit.off),q.setFromEuler(e.set(rx||0,ry||0,rz||0)),new V3(sx,sy,sz));nm.getNormalMatrix(m);
      for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);K.push(c.r,c.g,c.b);}return kit;},
    /* a brick standing on y: w by d studs of size u, h tall, with its studs on top unless ns */
    brick(w,d,h,col,x,y,z,u,ns){u=u||.4;kit.put('box',w*u-.025,h-.02,d*u-.025,col,x,y+h/2,z);if(!ns)for(let i=0;i<w;i++)for(let j=0;j<d;j++)kit.put('stud',u*.3,u*.22,u*.3,col,x+(i-(w-1)/2)*u,y+h+u*.1,z+(j-(d-1)/2)*u);return kit;},
    mesh(mat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));const o=new THREE.Mesh(g,mat||bkMat());o.castShadow=o.receiveShadow=true;return o;}};return kit;}
function bkMat(){if(!BK.mat){BK.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:0,envMapIntensity:.8});}return BK.mat;}
/* our engine and cars; origin on the rails, front is +z */
function bkWheels(g,zs,r,col){g.userData.wh=g.userData.wh||[];zs.forEach(z=>{const k=bkKit();[1,-1].forEach(s=>{k.put('cyl',r,.22,r,'black',s*.78,0,0,0,0,Math.PI/2);k.put('cyl',r*.6,.26,r*.6,col,s*.79,0,0,0,0,Math.PI/2);k.put('box',.3,r*1.1,r*.2,'white',s*.8,0,0);});k.put('cyl',.09,1.5,.09,'dark',0,0,0,0,0,Math.PI/2);const w=k.mesh();w.position.set(0,r,z);w.userData.r=r;g.add(w);g.userData.wh.push(w);});}
function bkLoco(){const g=new THREE.Group(),k=bkKit();
  k.brick(6,16,.32,'black',0,.75,0,.4,1);k.brick(6,16,.16,'red',0,1.07,0,.4);
  k.put('cyl',.82,3.5,.82,'blue',0,2.05,1.25,Math.PI/2);[0,1.2,2.4].forEach(z=>k.put('cyl',.87,.16,.87,'yellow',0,2.05,z,Math.PI/2));k.put('cyl',.86,.3,.86,'black',0,2.05,3.05,Math.PI/2);k.put('cyl',.3,.16,.3,'yellow',0,2.05,3.25,Math.PI/2);
  k.put('cyl',.26,.8,.26,'black',0,3.1,2.35);k.put('cyl',.4,.26,.4,'red',0,3.55,2.35);k.put('cyl',.24,.2,.24,'yellow',0,2.92,1.0);k.put('sph',.24,.18,.24,'yellow',0,3.02,1.0);
  k.brick(4,1,.5,'yellow',0,1.23,3.1,.4);k.put('box',2.4,.34,.3,'yellow',0,.85,3.3);[-.8,-.4,0,.4,.8].forEach(x=>k.put('box',.2,.5,.6,'red',x,.5,3.45,.5));
  /* the cab: low sides, posts and a roof, open at the back so you can see the driver */
  [1,-1].forEach(s=>{k.brick(1,6,.48,'red',s*1.0,1.23,-1.9,.4,1);k.brick(1,6,.32,'yellow',s*1.0,1.71,-1.9,.4,1);k.put('box',.2,1.35,.2,'red',s*1.05,2.7,-.85);k.put('box',.2,1.35,.2,'red',s*1.05,2.7,-2.95);});
  k.brick(4,1,.48,'red',0,1.23,-.85,.4,1);k.brick(7,7,.2,'green',0,3.38,-1.9,.4);
  g.add(k.mesh());const lm=new THREE.Mesh(bkBase('cyl'),new THREE.MeshBasicMaterial({color:0xfff2b8}));lm.scale.set(.24,.12,.24);lm.rotation.x=Math.PI/2;lm.position.set(0,2.75,3.16);g.add(lm);
  bkWheels(g,[-2.2,-.7],.62,'red');bkWheels(g,[1.2,2.5],.42,'yellow');g.userData.stack=new V3(0,3.8,2.35);return g;}
function bkCar(kind){const g=new THREE.Group(),k=bkKit(),c={coach:'yellow',box:'green',tail:'red'}[kind];k.brick(6,14,.32,'black',0,.75,0,.4,1);k.brick(6,14,.16,c==='yellow'?'blue':'yellow',0,1.07,0,.4,1);k.put('box',.4,.2,1.4,'dark',0,.8,3.2);
  if(kind==='coach'){[1,-1].forEach(s=>{k.brick(1,14,.32,c,s*1.0,1.23,0,.4,1);k.brick(1,14,.2,'orange',s*1.0,1.55,0,.4);});[1,-1].forEach(s=>k.brick(4,1,.52,c,0,1.23,s*2.6,.4));
    [.9,-1.3].forEach(z=>{k.brick(4,2,.44,'brown',0,1.23,z,.4,1);k.brick(4,1,.5,'brown',0,1.67,z-.45,.4,1);});}
  else if(kind==='box'){for(let i=0;i<4;i++)k.brick(6,12,.4,i%2?'lime':'green',0,1.23+i*.4,0,.4,i<3);[1,-1].forEach(s=>k.put('box',.06,1.1,1.3,'white',s*1.2,2.0,0));k.brick(2,3,.4,'red',0,2.9,-1,.4);k.brick(2,2,.4,'blue',.2,2.9,1.2,.4);}
  else{for(let i=0;i<4;i++)k.brick(5,8,.4,'red',0,1.23+i*.4,0,.4,1);k.brick(6,10,.2,'white',0,2.83,0,.4);k.brick(3,3,.5,'red',0,3.03,.2,.4,1);k.brick(4,4,.2,'white',0,3.53,.2,.4);[1,-1].forEach(s=>[-.9,.9].forEach(z=>k.put('box',.06,.6,.7,'#9fd6f2',s*1.0,2.2,z)));k.brick(6,1,.5,'yellow',0,1.23,-2.6,.4);}
  g.add(k.mesh());bkWheels(g,[-1.9,1.9],.42,c==='yellow'?'orange':'yellow');return g;}

/* ---------- the way round ---------- */
function bkPath(){if(BK.cv)return;const c=new THREE.CatmullRomCurve3(BK_P.map(p=>new V3(p[0],p[1],p[2])),true,'centripetal');c.arcLengthDivisions=1600;BK.cv=c;BK.L=c.getLength();BK.sm=[];for(let s=0;s<BK.L;s+=1.5){const p=bkPos(s,new V3());BK.sm.push({s,x:p.x,y:p.y,z:p.z});}
  const near=(x,z)=>{let b=1e9,r=0;BK.sm.forEach(q=>{const d=(q.x-x)**2+(q.z-z)**2;if(d<b){b=d;r=q.s;}});return r;};BK.near=near;BK.br=[near(27,-31),near(-25,-33)];const m=near(4,-32);BK.gap=[m-6,m+6];
  const tn=BK.sm.filter(q=>q.z<-12&&q.x<-30&&q.x>-100&&bkRaw(q.x,q.z)>q.y+9.6);BK.tn=[tn[0].s,tn[tn.length-1].s];}
function bkPos(s,o){const u=((s/BK.L)%1+1)%1;return BK.cv.getPointAt(u,o);}
function bkTan(s,o){const u=((s/BK.L)%1+1)%1;return BK.cv.getTangentAt(u,o);}
function bkRaw(x,z){const n=Math.sin(x*.11+z*.05)*Math.cos(z*.13-x*.03),n2=Math.sin(x*.31)*Math.sin(z*.27+1);let h=2+n*1.1;
  [[72,-66,80,50],[-58,-36,62,58],[-104,-96,48,34],[-30,-112,50,40],[112,-112,50,40],[60,66,26,9],[-40,62,22,8],[-60,16,26,12]].forEach(m=>{const r=Math.hypot(x-m[0],z-m[1])/m[2];if(r<1){const e=m[3]*Math.pow(1-r,1.12);h=Math.max(h,e+(n*3+n2*2.2)*Math.min(1,e/9));}});
  /* the river comes down its canyon and fills a lake */
  const rx=Math.abs(x-5-7*Math.sin(z*.045));if(z<40)h=Math.min(h,Math.max(0,(rx-7)*1.9));const lk=Math.hypot(x-2,(z-46)*1.1);if(lk<30)h=Math.min(h,Math.max(0,(lk-22)*.7));return h;}
/* each terrain cell is one or two stacks of bricks: [bottom, top] in layers (two where a tunnel runs through) */
function bkTerrain(W){const N=BKN,cell=new Array(N*N),H0=-N*BKC/2,hf=3.9;W.top=new Float32Array(N*N);W.nr=new Float32Array(N*N);
  const mid=(BK.tn[0]+BK.tn[1])/2;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=H0+(i+.5)*BKC,z=H0+(j+.5)*BKC;let h=bkRaw(x,z),hi=1e9,lo=-1e9,best=1e9,bq=null;
    for(const q of BK.sm){const d2=(q.x-x)**2+(q.z-z)**2;if(d2>1100)continue;const d=Math.sqrt(d2),tn=q.s>=BK.tn[0]&&q.s<=BK.tn[1],br=q.s>BK.br[0]&&q.s<BK.br[1];if(d<best){best=d;bq=q;}const e=Math.max(0,d-hf);if(!tn){hi=Math.min(hi,q.y-.25+e*1.5);if(!br)lo=Math.max(lo,q.y-.25-e*1.7);}}
    const tun=bq&&bq.s>=BK.tn[0]&&bq.s<=BK.tn[1],cv=tun&&Math.abs(bq.s-mid)<11,wd=cv?8.4:hf;h=Math.min(Math.max(h,lo),hi);let L=Math.round(h/BKU);if(bq&&best<hf&&!tun)L=Math.min(L,Math.floor((bq.y-.25)/BKU));
    if(tun&&best<wd){const f=Math.floor((bq.y-.25)/BKU),r=f+(cv?8:6);L=Math.max(Math.round(bkRaw(x,z)/BKU),r+1);cell[j*N+i]=[[-1,f],[r,L]];}else cell[j*N+i]=[[-1,L]];
    W.top[j*N+i]=L*BKU;W.nr[j*N+i]=best;}
  const at=(i,j)=>i<0||j<0||i>=N||j>=N?null:cell[j*N+i],pal={};['#2f9c45','#38a84d','#58b548','#8fa05a','#9aa0a6','#868d94','#777e86','#f3f6f8','#e3eaf0','#1f7fd0','#2b8fe0','#d8bf8a'].forEach(c=>pal[c]=C(c));
  const colr=(L,i,j,top)=>{const r=(i*7+j*13+L*5)%5;if(L<=0)return pal[r%2?'#1f7fd0':'#2b8fe0'];if(L<=1&&top===2)return pal['#d8bf8a'];if(L<6+r%2)return pal[['#2f9c45','#38a84d','#2f9c45','#58b548','#38a84d'][r]];if(L<9)return pal[r<2?'#8fa05a':'#9aa0a6'];if(L<24+r%3)return pal[['#9aa0a6','#868d94','#9aa0a6','#777e86','#868d94'][r]];return pal[r%2?'#f3f6f8':'#e3eaf0'];};
  const topT=cvs(128,128,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);for(let a=0;a<2;a++)for(let b=0;b<2;b++){const x=32+a*64,y=32+b*64;let r=g.createRadialGradient(x+3,y+4,16,x+3,y+4,27);r.addColorStop(0,'rgba(0,0,0,.4)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(x-32,y-32,64,64);g.fillStyle='#fff';g.beginPath();g.arc(x,y,19,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=2;g.stroke();}g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=3;g.strokeRect(0,0,128,128);}),
    sideT=cvs(64,64,(g)=>{const r=g.createLinearGradient(0,0,0,64);r.addColorStop(0,'#fff');r.addColorStop(1,'#d6d6d6');g.fillStyle=r;g.fillRect(0,0,64,64);g.strokeStyle='rgba(0,0,0,.38)';g.lineWidth=3;g.strokeRect(0,0,64,64);});
  const mk=t=>new THREE.MeshStandardMaterial({map:t,vertexColors:true,roughness:.4,envMapIntensity:.55,side:THREE.FrontSide});W.tm=mk(topT);W.sm=mk(sideT);
  const CH=27;for(let cj=0;cj<N;cj+=CH)for(let ci=0;ci<N;ci+=CH){const T={p:[],n:[],c:[],u:[]},S={p:[],n:[],c:[],u:[]},st=bkKit(),tr=bkKit();
    const quad=(B,a,b,c,d,n,col)=>{[[a,0,0],[b,1,0],[c,1,1],[a,0,0],[c,1,1],[d,0,1]].forEach(q=>{B.p.push(q[0][0],q[0][1],q[0][2]);B.n.push(n[0],n[1],n[2]);B.c.push(col.r,col.g,col.b);B.u.push(q[1],q[2]);});};
    for(let j=cj;j<Math.min(N,cj+CH);j++)for(let i=ci;i<Math.min(N,ci+CH);i++){const x0=H0+i*BKC,x1=x0+BKC,z0=H0+j*BKC,z1=z0+BKC,sp=at(i,j),lake=[at(i+1,j),at(i-1,j),at(i,j+1),at(i,j-1)].some(c=>c&&c[0][1]<=0);
      sp.forEach((q,si)=>{const y=q[1]*BKU,col=colr(q[1],i,j,lake?2:1);quad(T,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0],col);
        if(si===1){const b=q[0]*BKU;quad(T,[x0,b,z0],[x1,b,z0],[x1,b,z1],[x0,b,z1],[0,-1,0],pal['#777e86']);}
        if(q[1]>0&&W.nr[j*N+i]<8&&!(si===1)&&(sp.length===1)){const cs='#'+col.clone().convertLinearToSRGB().getHexString();[-.6,.6].forEach(a=>[-.6,.6].forEach(b=>st.put('stud',.36,.24,.36,cs,(x0+x1)/2+a,y+.12,(z0+z1)/2+b)));}
        [[1,0],[-1,0],[0,1],[0,-1]].forEach(d=>{const nb=at(i+d[0],j+d[1]);for(let l=q[0];l<q[1];l++){if(nb&&nb.some(s=>l>=s[0]&&l<s[1]))continue;const a=l*BKU,b=a+BKU,cc=colr(l+1,i,j,0);
          if(d[0]===1)quad(S,[x1,a,z1],[x1,a,z0],[x1,b,z0],[x1,b,z1],[1,0,0],cc);else if(d[0]===-1)quad(S,[x0,a,z0],[x0,a,z1],[x0,b,z1],[x0,b,z0],[-1,0,0],cc);
          else if(d[1]===1)quad(S,[x0,a,z1],[x1,a,z1],[x1,b,z1],[x0,b,z1],[0,0,1],cc);else quad(S,[x1,a,z0],[x0,a,z0],[x0,b,z0],[x1,b,z0],[0,0,-1],cc);}});});
      /* brick trees on the green, spaced out and off the line */
      const L=sp[0][1],r=((i*73856093)^(j*19349663))>>>0;if(sp.length===1&&L>=1&&L<12&&W.nr[j*N+i]>7.5&&!lake&&r%23===0&&!bkClear((x0+x1)/2,(z0+z1)/2)){const x=(x0+x1)/2,z=(z0+z1)/2,y=L*BKU,k=.8+(r%5)*.12,gc=r%3?'green':'#1f7a34';tr.brick(1,1,1.1*k,'brown',x,y,z,.7,1);[[5,1.1],[4,2.2],[3,3.3],[2,4.4],[1,5.5]].forEach(a=>tr.brick(a[0],a[0],1.0*k,gc,x,y+a[1]*k,z,.62*k,a[0]>3));}}
    [[T,W.tm],[S,W.sm]].forEach(q=>{const B=q[0];if(!B.p.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));const m=new THREE.Mesh(g,q[1]);m.receiveShadow=true;m.castShadow=B===S;W.S.add(m);});
    [st,tr].forEach((q,i)=>{const m=q.mesh();m.castShadow=!!i;if(m.geometry.attributes.position.count)W.S.add(m);});}}
/* places kept free of trees: the station, the towers, the goats and the snowman */
function bkClear(x,z){return (x>-58&&x<2&&z>103)||(x>74&&x<98&&z>38&&z<72)||(x>40&&x<80&&z<-6&&z>-22)||(x>34&&x<56&&z<-33&&z>-46);}
function bkTop(x,z){const i=clamp((x+BKN*BKC/2)/BKC|0,0,BKN-1),j=clamp((z+BKN*BKC/2)/BKC|0,0,BKN-1);return Math.abs(x)>BKN*BKC/2||Math.abs(z)>BKN*BKC/2?-1.2:BK.W.top[j*BKN+i];}
/* a strip of track from a to b: the brick roadbed, sleepers and two rails */
function bkTrack(a,b,deep,col){const k=bkKit(),n=Math.max(1,Math.round((b-a)/1.0)),p=new V3(),t=new V3();for(let i=0;i<n;i++){const s=a+(i+.5)*(b-a)/n,l=(b-a)/n+.12;bkPos(s,p);bkTan(s,t);const ry=Math.atan2(t.x,t.z),rx=-Math.asin(t.y),E=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,0,'YXZ')),'XYZ');/* turn first, then tip */
    const at=(w,h,d,c,ox,oy)=>{const cx=Math.cos(ry),sx=Math.sin(ry);k.put('box',w,h,d,c,p.x+cx*ox,p.y+oy,p.z-sx*ox,E.x,E.y,E.z);};
    at(3.6,deep,l,col||(i%2?'#a8adb3':'#9aa0a6'),0,-.1-deep/2);if(!(i%1))at(2.5,.14,.42,'brown',0,-.03);[.78,-.78].forEach(o=>at(.16,.2,l,'#c9ced6',o,.07));}return k.mesh();}

function bkBuild(){if(BK.built)return;BK.built=true;dcGeo();bkPath();const S=new THREE.Scene();S.environment=ENV;S.background=C('#e9dcc6');const W=BK.W={S,mats:[],puffs:[],goats:[]};
  W.hemi=new THREE.HemisphereLight(0xfff4e2,0xa08a6a,.72);W.sun=new THREE.DirectionalLight(0xffedd0,1.9);S.add(W.hemi,W.sun,W.sun.target);W.sun.castShadow=true;W.sun.shadow.mapSize.set(SHMAP,SHMAP);{const c=W.sun.shadow.camera;c.left=c.bottom=-42;c.right=c.top=42;c.near=10;c.far=260;}W.sun.shadow.bias=-.0006;W.sun.shadow.normalBias=.06;
  W.lamp=new THREE.PointLight(0xffe2a8,0,46,1.5);S.add(W.lamp);
  bkTerrain(W);
  /* track, with the three missing pieces of the trestle kept apart */
  for(let s=0;s<BK.L;s+=60){const b=Math.min(BK.L,s+60);[[s,Math.min(b,BK.br[0]),1.5],[Math.max(s,BK.br[0]),Math.min(b,BK.gap[0]),.7],[Math.max(s,BK.gap[1]),Math.min(b,BK.br[1]),.7],[Math.max(s,BK.br[1]),b,1.5]].forEach(q=>{if(q[1]-q[0]>.05)S.add(bkTrack(q[0],q[1],q[2]));});}
  W.miss=['red','blue','yellow'].map((c,i)=>{const a=BK.gap[0]+i*4,m=bkTrack(a,a+4,1.0,c),g=bkTrack(a,a+4,1.0,'white');g.material=new THREE.MeshBasicMaterial({color:C(BK_COL[c]),transparent:true,opacity:.35,depthWrite:false});g.castShadow=false;S.add(m,g);return {m,g,y:0,v:0,on:false,c};});
  /* the trestle: brick towers from the canyon floor up to the deck */
  {const k=bkKit(),p=new V3(),t=new V3(),cs=['red','yellow','blue','white'];let n=0;for(let s=BK.br[0]+2;s<BK.br[1];s+=6.5){if(s>BK.gap[0]-.5&&s<BK.gap[1]+.5)continue;bkPos(s,p);bkTan(s,t);const nx=t.z,nz=-t.x;n++;[1.4,-1.4].forEach(o=>{const x=p.x+nx*o,z=p.z+nz*o,b=Math.min(bkTop(x,z),bkTop(x+.5,z+.5),bkTop(x-.5,z-.5),bkTop(x+.5,z-.5),bkTop(x-.5,z+.5))-.6;for(let y=b,i=0;y<p.y-.9;y+=1,i++)k.brick(2,2,Math.min(1,p.y-.85-y),cs[(n+i)%4],x,y,z,.45,1);});for(let y=bkTop(p.x,p.z)+3;y<p.y-2;y+=4)k.put('box',.5,.35,3,'dark',p.x,y,p.z,0,Math.atan2(nx,nz));}S.add(k.mesh());}
  /* tunnel mouths */
  BK.tn.forEach((s,e)=>{const p=bkPos(s+(e?1.6:-1.6),new V3()),t=bkTan(s,new V3()),k=bkKit();[1,-1].forEach(o=>{for(let y=0;y<7;y++)k.brick(2,2,1,y%2?'#b9b2a4':'tan',o*4.3,y-1,0,1,1);});for(let i=-5;i<=5;i++)k.brick(1,2,1,i%2?'red':'white',i,6,0,1);k.brick(13,2,.5,'tan',0,7,0,.85);const m=k.mesh();m.position.copy(p);m.rotation.y=Math.atan2(t.x,t.z);S.add(m);});
  /* the crystal cave: clear coloured bricks growing from the walls */
  {const mid=(BK.tn[0]+BK.tn[1])/2,cc=['#ff5fb0','#a05cff','#39e08a','#3fb4ff','#ffd23f'];W.cry=[];for(let i=0;i<34;i++){const s=mid-9+(i*7%19),p=bkPos(s,new V3()),t=bkTan(s,new V3()),sd=i%2?1:-1,o=sd*(4.4+(i*5%7)*.45),h=1.2+(i*3%5)*.55,m=new THREE.Mesh(bkBase(i%3?'box':'cone'),new THREE.MeshStandardMaterial({color:C(cc[i%5]),emissive:C(cc[i%5]),emissiveIntensity:.55,roughness:.08,transparent:true,opacity:.88}));
      m.scale.set(.5,h,.5);m.position.set(p.x+t.z*o,Math.floor((p.y-.25)/BKU)*BKU+h/2,p.z-t.x*o);m.rotation.set(sd*t.x*.18,i,sd*t.z*.18);S.add(m);W.cry.push(m);}}
  bkPlaces(W);bkRoom(W);
  /* the train and the family */
  W.cars=[bkLoco(),bkCar('coach'),bkCar('box'),bkCar('tail')];W.cars.forEach(c=>{c.rotation.order='YXZ';S.add(c);});bkFamily(W);
  for(let i=0;i<12;i++){const k=bkKit();k.brick(2,2,.4,'white',0,0,0,.3);const m=k.mesh(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5,transparent:true,opacity:0,depthWrite:false}));m.castShadow=false;m.visible=false;m.userData.life=0;S.add(m);W.puffs.push(m);}}
function bkPlaces(W){const S=W.S;
  {/* Brick Station */const k=bkKit(),y=bkTop(-30,109);k.off.set(-28,0,0);k.brick(40,5,.7,'tan',0,y,105.6,1);for(let i=0;i<5;i++)k.brick(12,5,1,i%2?'#f3ead7':'white',0,y+i,113,1,1);for(let i=0;i<4;i++)k.brick(14-i*2,7-i*1.6|0,.8,'red',0,y+5+i*.8,113,1);[-4,0,4].forEach(x=>k.put('box',1.6,1.9,.12,x?'#8fd0f2':'blue',x,y+(x?2.6:1.5),110.44));
    [-17,-9,9,17].forEach(x=>{k.put('cyl',.16,3.4,.16,'black',x,y+2.3,106.5);k.put('sph',.42,.42,.42,'#fff3c0',x,y+4.2,106.5);});k.brick(3,2,.5,'green',-12,y+.7,106.6,.6);k.brick(3,2,.5,'orange',12,y+.7,106.6,.6);S.add(k.mesh());
    const sg=cvs(512,96,(c,w,h)=>{c.fillStyle='#1668c8';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=6;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#fff';c.font='800 54px "Baloo 2",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('BRICK STATION',w/2,h/2+3);}),m=new THREE.Mesh(new THREE.PlaneGeometry(9,1.7),new THREE.MeshBasicMaterial({map:sg}));m.position.set(-28,y+4.6,110.3);m.rotation.y=Math.PI;S.add(m);}
  {/* the colour towers */const k=bkKit();[['red',64],['blue',55],['yellow',46]].forEach(q=>{const x=87,y=Math.min(...[-2,2].map(a=>bkTop(x+a,q[1]+a)));for(let i=0;i<7;i++)k.brick(4-(i>3?1:0),4-(i>3?1:0),1.2,q[0],x,y+i*1.2,q[1],1,i<6&&i!==3);k.put('cone',2.2,2.4,2.2,q[0],x,y+9.7,q[1]);});S.add(k.mesh());}
  [[52,-14],[60,-15],[68,-13]].forEach((q,i)=>{const k=bkKit();[[.35,.6],[-.35,.6],[.35,-.6],[-.35,-.6]].forEach(a=>k.brick(1,1,.9,'#e9e2d2',a[0],0,a[1],.34,1));k.brick(3,5,.9,'white',0,.9,0,.38);k.brick(2,2,.8,'white',0,1.7,1.2,.4);k.put('box',.5,.35,.4,'#e9c9b0',0,1.95,1.75);[1,-1].forEach(s=>{k.put('cone',.1,.7,.1,'brown',s*.22,2.85,1.1,-.5);k.put('box',.1,.12,.06,'black',s*.2,2.3,1.61);});k.put('box',.25,.45,.25,'#e9e2d2',0,1.5,1.75);const m=k.mesh();m.scale.setScalar(1.25);m.position.set(q[0],bkTop(q[0],q[1]),q[1]);m.rotation.y=.3+i*.5;m.userData.y0=m.position.y;S.add(m);W.goats.push(m);});
  /* the snowman, five bricks tall, beside the line at the top */
  W.snow=[[4,1.1],[3.4,1],[3,1],[2.2,1],[2.6,.9]].map((q,i)=>{const k=bkKit(),u=q[0]/4;if(i<4)k.brick(4,4,q[1],'white',0,0,0,u,i<3);else{k.brick(4,4,.25,'black',0,0,0,.62,1);k.brick(3,3,.9,'black',0,.25,0,.5);k.put('box',1.54,.2,1.54,'red',0,.4,0);}
    if(i===3){k.put('cone',.14,.8,.14,'orange',0,.5,1.4,Math.PI/2);[1,-1].forEach(s=>k.put('stud',.13,.1,.13,'black',s*.5,.72,1.1,Math.PI/2));}if(i===1||i===2)k.put('stud',.16,.14,.16,'black',0,.5,q[0]/2,Math.PI/2);const m=k.mesh();m.visible=false;S.add(m);return {m,h:q[1],y:0,v:0};});
  {const x=44,z=-38.5,y=bkTop(x,z);let a=y;W.snow.forEach(q=>{q.m.position.set(x,a,z);q.y0=a;a+=q.h;});W.snowP=new V3(x,y+2.6,z);BK.sTop=BK.near(49,-30.5);}}
function bkRoom(W){const S=W.S,bm=(c,o)=>new THREE.MeshBasicMaterial(Object.assign({color:C(c)},o||{}));
  /* the table, the far-away walls of the playroom and the giant everyday things around us */
  const wood=cvs(512,512,(g,w,h)=>{g.fillStyle='#b98a55';g.fillRect(0,0,w,h);for(let i=0;i<240;i++){g.strokeStyle='rgba('+(i%2?'90,60,30':'225,185,130')+','+(.08+Math.random()*.2)+')';g.lineWidth=.6+Math.random()*2;g.beginPath();const y=Math.random()*h;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+6,w*.7,y-6,w,y);g.stroke();}});wood.wrapS=wood.wrapT=THREE.RepeatWrapping;wood.repeat.set(3,3);
  const tb=box(350,8,350,new THREE.MeshStandardMaterial({map:wood,roughness:.5,envMapIntensity:.5}),0,-5.25,0,S);tb.receiveShadow=true;
  const wp=cvs(256,256,(g)=>{const r=g.createLinearGradient(0,0,0,256);r.addColorStop(0,'#f3e6cf');r.addColorStop(1,'#dcc6a2');g.fillStyle=r;g.fillRect(0,0,256,256);g.fillStyle='rgba(255,255,255,.28)';for(let i=0;i<8;i++)g.fillRect(i*32,0,14,256);});
  [[0,-520,0],[-520,0,Math.PI/2],[520,0,-Math.PI/2],[0,520,Math.PI]].forEach((a,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1040,620),new THREE.MeshBasicMaterial({map:wp}));m.position.set(a[0],120,a[1]);m.rotation.y=a[2];S.add(m);const g=new THREE.Group();g.position.copy(m.position);g.rotation.y=a[2];S.add(g);
    if(i!==1){const sk=cvs(64,128,(c)=>{const r=c.createLinearGradient(0,0,0,128);r.addColorStop(0,'#7fbcec');r.addColorStop(1,'#eaf5fb');c.fillStyle=r;c.fillRect(0,0,64,128);});const w=new THREE.Mesh(new THREE.PlaneGeometry(240,220),new THREE.MeshBasicMaterial({map:sk}));w.position.set(-60,50,3);g.add(w);const fr=bm('#fffaf0');[[0,112,256,12],[0,-112,270,14],[-124,0,12,230],[124,0,12,230],[0,0,8,220],[0,0,240,8]].forEach(q=>box(q[2],q[3],6,fr,-60+q[0],50+q[1],5,g));}
    const fr=box(110,84,4,bm('#8a5f3c'),260,60,3,g);box(98,72,5,bm(['#7fb7a0','#f0b65a','#9aa8e0','#e58f7a'][i]),260,60,3.4,g);});
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(1040,1040),bm('#a5774a'));fl.rotation.x=-Math.PI/2;fl.position.y=-190;S.add(fl);const ce=new THREE.Mesh(new THREE.PlaneGeometry(1040,1040),bm('#f7efe0'));ce.rotation.x=Math.PI/2;ce.position.y=430;S.add(ce);
  const k=bkKit(),y=-1.25;[['red',-60],['orange',-20],['lime',24],['blue',66]].forEach((q,i)=>{k.put('cyl',3,34,3,q[0],q[1],y+3,152+(i%2)*6,0,.2*(i-1.5),Math.PI/2);k.put('cyl',3.05,24,3.05,'black',q[1],y+3,152+(i%2)*6,0,.2*(i-1.5),Math.PI/2);k.put('cyl',3.1,20,3.1,q[0],q[1],y+3,152+(i%2)*6,0,.2*(i-1.5),Math.PI/2);});
  k.put('cyl',12,28,12,'#3f8aa0',154,y+14,30);k.put('cyl',10.6,.4,10.6,'#5a3018',154,y+27.9,30);k.put('cyl',1.8,16,1.8,'#3f8aa0',168,y+14,30);k.put('cyl',1.8,8,1.8,'#3f8aa0',165,y+21,30,0,0,Math.PI/2);k.put('cyl',1.8,8,1.8,'#3f8aa0',165,y+7,30,0,0,Math.PI/2);
  k.put('sph',11,10,11,'#c8322b',152,y+10,-50);k.put('cyl',.8,7,.8,'brown',152,y+22,-50,0,0,.2);k.put('sph',4,.6,2,'green',156,y+23,-50,0,0,.4);
  [['#27578f',0],['#b5452b',7],['#2f7a4a',13]].forEach((q,i)=>{k.put('box',60-i*8,6,40-i*3,q[0],-20+i*4,y+q[1]+3,-156);k.put('box',58-i*8,4.6,40.4-i*3,'#f4efe2',-18+i*4,y+q[1]+3,-156);});const m=k.mesh();m.castShadow=false;S.add(m);
  /* the surprise: our kitty, as big as a house from down here */
  {const g=new THREE.Group(),fur=new THREE.MeshStandardMaterial({color:C('#e8954a'),roughness:.95,envMapIntensity:.4}),lt=new THREE.MeshStandardMaterial({color:C('#fbe9d2'),roughness:.95,envMapIntensity:.4}),st=new THREE.MeshStandardMaterial({color:C('#b8622a'),roughness:.95}),pk=new THREE.MeshStandardMaterial({color:C('#f09aa0'),roughness:.6}),bl=new THREE.MeshBasicMaterial({color:0x101010}),wh=new THREE.MeshBasicMaterial({color:0xffffff});const hd=new THREE.Group();g.add(hd);W.catH=hd;
    const sp=(r,mt,x,y2,z,sx,sy,sz,p)=>{const m2=new THREE.Mesh(new THREE.SphereGeometry(r,28,20),mt);m2.position.set(x,y2,z);m2.scale.set(sx||1,sy||1,sz||1);(p||hd).add(m2);return m2;};
    sp(14,fur,0,0,0,1.1,.95,.95);sp(5.2,lt,-3.4,-5,11,1,.8,.9);sp(5.2,lt,3.4,-5,11,1,.8,.9);sp(4,lt,0,-8.6,9.6,1.1,.7,.9);sp(1.7,pk,0,-2.3,15.4,1.2,.8,.7);
    W.eyes=[-6,6].map(x=>{const e=new THREE.Group();e.position.set(x,2.4,10.6);e.rotation.y=x*.055;hd.add(e);sp(3.7,new THREE.MeshStandardMaterial({color:C('#7ccf5a'),roughness:.08}),0,0,0,1,1,.6,e);sp(2.2,bl,0,0,1.4,.75,1,.5,e);sp(.8,wh,.9,1.1,2.4,1,1,.4,e);return e;});
    [1,-1].forEach(s=>{const e=new THREE.Mesh(new THREE.ConeGeometry(6,12,4),fur);e.position.set(s*9,14,-1);e.rotation.set(0,Math.PI/4,0);const eg=new THREE.Group();eg.rotation.z=-s*.28;eg.add(e);hd.add(eg);const ip=new THREE.Mesh(new THREE.ConeGeometry(3.4,7.5,4),pk);ip.position.set(s*9,13.4,2.4);ip.rotation.y=Math.PI/4;eg.add(ip);[-1,0,1].forEach(i=>{const w=cyl(.1,.06,15,wh,s*14.5,-4+i*1.6,11.5,hd,5);w.rotation.z=Math.PI/2+s*i*.14;});});
    [-4,0,4].forEach(x=>{const m2=sp(2,st,x,10.4,7.6,.55,.5,1.9);m2.rotation.x=.75;});sp(17,fur,0,-25,-10,1.1,1.3,1,g);W.paws=[1,-1].map(s=>{const p=new THREE.Group();p.position.set(s*13,-14.5,10);sp(5,fur,0,0,0,1,.75,1.3,p);sp(2,lt,-2.6,-.4,5.4,1,.9,.8,p);sp(2,lt,0,-.2,6,1,.9,.8,p);sp(2,lt,2.6,-.4,5.4,1,.9,.8,p);g.add(p);return p;});
    g.position.set(-172,-60,-4);g.rotation.y=Math.PI/2;g.visible=false;S.add(g);W.cat=g;}}
DCPOSE.bkSit=(o,b)=>{dcRest(o);dcLeg(o,0,1.5,.1,1.45,0);dcLeg(o,1,1.5,.1,1.45,0);dcArm(o,0,.4,1.0,.9,0);dcArm(o,1,.4,1.0,.9,0);o[DCTZ]=Math.sin(b*1.6)*.03;o[DCHY]=Math.sin(b*.5)*.5;};
DCPOSE.bkWave=(o,b)=>{DCPOSE.bkSit(o,b);dcArm(o,0,2.5+.25*Math.sin(b*9),.2,.4,0);};
DCPOSE.bkDrive=(o,b)=>{dcRest(o);dcArm(o,0,.7,1.3,.5,0);dcArm(o,1,.9,1.3,.4+.15*Math.sin(b*3),0);o[DCHY]=Math.sin(b*.6)*.25;};
function bkFamily(W){const mk=(o,car,x,y,z)=>{const F=dcFig(o);car.add(F.g);dcRest(F.cur);F.yaw=0;F.px=x;F.pz=z;F.by=y;F.g.traverse(m=>{m.frustumCulled=false;if(m.isMesh)m.castShadow=true;});return F;};
  W.F={K:mk({kid:1,L:.46,T:.34,R:.165,A:.34,W:.155,lr:.06,ar:.044,fh:.05,fl:.14,skin:'#f1c9a5',top:'#ff8fbf',sleeve:'long',b:'flare',bot:'#8a5ad0',leg:'#f6d6e2',shoe:'#ff5fa8',sole:'#c9ced6',hair:'#6a3a1e'},W.cars[0],0,1.66,-1.75),
    M:mk({L:.9,T:.52,R:.15,A:.58,W:.19,lr:.06,ar:.043,fh:.06,fl:.2,skin:'#f0c8a8',top:'#3f8aa0',sleeve:'long',leg:'#2f3a52',shoe:'#e9ecef',sole:'#c9ced6',hair:'#7a4a24',hs:'bun'},W.cars[1],.36,1.76,.9),
    D:mk({L:.96,T:.56,R:.155,A:.62,W:.21,lr:.066,ar:.046,fh:.06,fl:.22,skin:'#e0ac85',top:'#5a6f3f',sleeve:'long',leg:'#2a3442',shoe:'#6a4a35',sole:'#2a2018',hair:'#3a2618'},W.cars[1],-.36,1.76,.9)};
  /* a step for her to stand on, so she can see over the cab side */const k=bkKit();k.brick(3,2,.42,'yellow',0,1.23,-1.75,.4,1);W.cars[0].add(k.mesh());}
function bkPose(F,mv,hip){dcEval(F,mv,BK.t,F.cur);dcApply(F,F.cur);if(hip)F.g.position.y=F.by-F.o.L+.06;else F.g.position.y=F.by;}

/* ---------- the ride ---------- */
function bkTalk(k,gap){const q=BK_SAY[k];bkBig(q[0],q[1],Math.max(3400,rvDur(q[2],q[2].length*.066)*1000+500));say(q[2]);return rvDur(q[2],q[2].length*.066)+(gap||.3);}
function bkStopAt(s){BK.stop=s;return ()=>BK.s>=s-.06&&BK.v<.05;}
function bkGo(){BK.stop=1e9;if(BK.lvl<2)bkLvl(2);}
/* big answer buttons: opts=[[label, value, colour]]; the right one ends the wait, a wrong one is only named */
function bkPick(opts,ok){BK.tap=null;const r=$('bkRow');r.innerHTML='';opts.forEach(o=>{const b=document.createElement('button');b.textContent=o[0];b.setAttribute('aria-label',o[1]);if(o[2])b.style.background=o[2];b.onclick=()=>{audioInit();if(BK.tap)return;if(o[1]===ok){BK.tap=ok;snd.ding();r.classList.add('hide');}else{b.classList.add('no');setTimeout(()=>b.classList.remove('no'),500);try{tone(330,.12,'sine',.1);}catch(e){}sayNow(BK_NO[o[1]]);}};r.appendChild(b);});r.classList.remove('hide');return ()=>BK.tap===ok;}
function bkCount(n,emo,fn){BK.cnt=0;BK.tap=null;const r=$('bkRow');r.innerHTML='';const hit=b=>{if(BK.cnt>=n)return;BK.cnt++;sayNow(BK_NUM[BK.cnt]);try{tone(523+BK.cnt*70,.12,'sine',.14);}catch(e){}if(fn)fn(BK.cnt);};
  if(fn){const b=document.createElement('button');b.textContent=emo;b.setAttribute('aria-label','Brick');b.className='big';b.onclick=()=>{audioInit();hit(b);};r.appendChild(b);}
  else for(let i=0;i<n;i++){const b=document.createElement('button');b.textContent=emo;b.onclick=()=>{audioInit();if(b.classList.contains('done'))return;b.classList.add('done');hit(b);};r.appendChild(b);}
  r.classList.remove('hide');return ()=>BK.cnt>=n;}
const BK3=[['','red','#d8261c'],['','blue','#1668c8'],['','yellow','#f7c51d']];
function* bkRide(){const W=BK.W,row=()=>$('bkRow').classList.add('hide');
  yield bkTalk('hello');bkTalk('go');bkNeed('fast');yield ()=>BK.lvl>0;bkNeed(null);snd.whistle();addStar(1);
  yield ()=>BK.s>BK.near(104,56)-22;BK.look=new V3(87,9,55);yield bkStopAt(BK.near(104,55));bkTalk('color');yield bkPick(BK3,'blue');addStar(1);yield bkTalk('colorok');BK.look=null;bkGo();
  yield ()=>BK.s>BK.near(88,27);yield bkTalk('up');
  yield bkStopAt(BK.near(60,-2));BK.look=new V3(60,bkTop(60,-14)+2,-14);bkTalk('goats');yield bkCount(3,'🐐');row();snd.ding();addStar(1);yield bkTalk('goatsok');BK.look=null;bkGo();
  yield bkStopAt(BK.sTop);BK.look=W.snowP;bkTalk('top');yield bkCount(5,'⬜',n=>{const q=W.snow[n-1];q.m.visible=true;q.y=7;q.v=0;});row();yield 1;snd.fanfare();addStar(2);yield bkTalk('topok');BK.look=null;bkGo();
  yield bkStopAt(BK.gap[0]-4);BK.look=bkPos(BK.gap[0]+4,new V3());BK.eye=BK.look.clone().add(new V3(3,9,19));yield bkTalk('broke');
  for(let i=0;i<3;i++){const m=W.miss[i];BK.ghost=i;bkTalk(m.c);yield bkPick(BK3,m.c);m.on=true;m.y=9;m.v=0;BK.ghost=-1;yield ()=>m.y<=0;snd.ding();sayNow(BK_NUM[i+1]);yield 1.1;}
  confetti();addStar(3);yield bkTalk('fixed');BK.look=BK.eye=null;BK.built3=1;bkGo();
  yield ()=>BK.s>BK.gap[0]+3;yield bkTalk('high');
  yield ()=>BK.s>BK.tn[0]-9;bkTalk('dark');bkNeed('lamp');{const s0=BK.s,t0=BK.t;yield ()=>BK.light||BK.s>BK.tn[0]+8||BK.t-t0>14;}if(!BK.light)bkLight();bkNeed(null);yield bkTalk('light');
  yield ()=>BK.s>(BK.tn[0]+BK.tn[1])/2-9;yield bkTalk('cave');
  yield ()=>BK.s>BK.tn[1]+8;BK.cat=1;snd.ding();BK.look=new V3(-160,20,-4);yield bkStopAt(BK.near(-116,-4));BK.light=0;bkTalk('cat');yield bkPick([['🐱','cat','#ffe2b8']],'cat');BK.cat=2;bkMeow();addStar(1);yield 1.4;yield bkTalk('catok');BK.look=null;BK.cat=3;bkGo();
  yield ()=>BK.s>BK.near(-104,32)-6;bkTalk('down');BK.slow=0;bkNeed('slow');{const t0=BK.t;yield ()=>BK.slow||BK.t-t0>9;}bkNeed(null);if(BK.slow)addStar(1);yield bkTalk('downok');
  yield ()=>BK.s>BK.near(-78,97);bkTalk('home');yield bkStopAt(BK.L+42);
  snd.whistle();confetti();snd.fanfare();addStar(3);BK.done=1;yield bkTalk('end');BK.fin=true;BK.homeT=setTimeout(()=>{if(mode==='brick'&&BK.fin)setMode('model');},3500);}
function bkMeow(){if(!AC||muted)return;try{const t=AC.currentTime,o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.setValueAtTime(420,t);o.frequency.linearRampToValueAtTime(760,t+.25);o.frequency.linearRampToValueAtTime(380,t+.95);f.type='bandpass';f.Q.value=2.5;f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(1700,t+.3);f.frequency.linearRampToValueAtTime(600,t+.95);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.12);g.gain.linearRampToValueAtTime(0,t+1);o.connect(f);f.connect(g);g.connect(master);o.start(t);o.stop(t+1.05);}catch(e){}}

/* ---------- each frame ---------- */
const _bkA=new V3(),_bkB=new V3(),_bkT=new V3();
function bkCarAt(c,s){bkPos(s+1.9,_bkA);bkPos(s-1.9,_bkB);c.position.copy(_bkA).add(_bkB).multiplyScalar(.5);c.position.y+=.17;_bkA.sub(_bkB);c.rotation.set(-Math.atan2(_bkA.y,Math.hypot(_bkA.x,_bkA.z)),Math.atan2(_bkA.x,_bkA.z),0);}
function bkUpd(dt){if(!BK.on||!BK.built)return;const W=BK.W;dt=Math.min(dt,.05)*(BK.warp||1);BK.t+=dt;
  if(BK.gen){if(BK.wfn){if(BK.wfn())BK.wfn=null;}else if(BK.wt>0)BK.wt-=dt;if(!BK.wfn&&BK.wt<=0){const r=BK.gen.next();if(r.done)BK.gen=null;else if(typeof r.value==='function')BK.wfn=r.value;else BK.wt=r.value||0;}}
  let tg=[0,4,7.5,11][BK.lvl];/* ease off for a stop, and never over an unbuilt bridge */const lim=Math.min(BK.stop,BK.built3?1e9:BK.gap[0]-4),left=Math.max(0,lim-BK.s);tg=Math.min(tg,Math.sqrt(2*2.2*left),left<.05?0:99);if(left<1.2&&left>=.05)tg=Math.max(Math.min(tg,1),.35);
  BK.v+=clamp(tg-BK.v,-9*dt,2.6*dt);if(left<.05)BK.v=0;BK.s=Math.min(lim,BK.s+BK.v*dt);
  W.cars.forEach((c,i)=>{bkCarAt(c,BK.s-[0,6.9,13.1,19.3][i]);c.userData.wh.forEach(w=>w.rotation.x+=BK.v*dt/w.userData.r);});
  bkPose(W.F.K,BK.done?'yay':'bkDrive');const par=BK.done||BK.cat===2?'bkWave':'bkSit';bkPose(W.F.M,par,1);bkPose(W.F.D,par,1);
  /* puffs of white bricks from the stack, a chuff for each */
  BK.chuff+=BK.v*dt;if(BK.chuff>3.4){BK.chuff=0;try{puff(.1,.1,700);}catch(e){}const p=W.puffs.find(q=>q.userData.life<=0);if(p){W.cars[0].updateMatrixWorld();p.position.copy(W.cars[0].localToWorld(_bkT.copy(W.cars[0].userData.stack)));p.userData.life=1.5;p.visible=true;}}
  W.puffs.forEach(p=>{if(p.userData.life<=0)return;const l=p.userData.life-=dt;p.position.y+=dt*1.7;p.rotation.y+=dt*2;p.scale.setScalar(.8+(1.5-l)*.9);p.material.opacity=Math.max(0,Math.min(.9,l));if(l<=0)p.visible=false;});
  /* dropped bricks fall and bounce once */
  const fall=(q,o)=>{if(!o.visible||q.y<=0&&!q.v)return;q.v-=26*dt;q.y+=q.v*dt;if(q.y<=0){if(q.v<-5){q.v*=-.22;q.y=.001;try{tone(180,.06,'square',.08);tone(1400,.03,'square',.05);}catch(e){}if(q.v<1.6){q.y=0;q.v=0;}}else{q.y=0;q.v=0;}}};
  W.miss.forEach((m,i)=>{m.m.visible=m.on;fall(m,m.m);m.m.position.y=m.y;m.g.visible=!m.on&&BK.s>BK.br[0]-40;m.g.material.opacity=BK.ghost===i?.35+.3*Math.sin(BK.t*6):.14;});
  W.snow.forEach(q=>{fall(q,q.m);q.m.position.y=q.y0+q.y;});W.goats.forEach((g,i)=>{g.position.y=g.userData.y0+Math.max(0,Math.sin(BK.t*3+i*2))*(Math.sin(BK.t*.7+i)>0?.5:0);});
  /* dark in the tunnel until the light goes on */
  const inT=ss(BK.tn[0]-3,BK.tn[0]+6,BK.s)-ss(BK.tn[1]-4,BK.tn[1]+6,BK.s);BK.dark=inT;W.hemi.intensity=.72*(1-inT)+.1*inT;W.sun.intensity=1.9*(1-inT);const ev=1-inT*.93;bkMat().envMapIntensity=.8*ev;W.tm.envMapIntensity=W.sm.envMapIntensity=.55*ev;
  W.lamp.intensity+=((BK.light?1.7*Math.max(inT,.0):0)-W.lamp.intensity)*Math.min(1,dt*5);bkPos(BK.s+6,W.lamp.position);W.lamp.position.y+=3.2;W.cry.forEach((m,i)=>m.material.emissiveIntensity=.28+.2*Math.sin(BK.t*2.2+i));
  /* the kitty pops up, watches the train, blinks, and waves a paw */
  if(BK.cat){const c=W.cat;c.visible=true;BK.catY=(BK.catY||0)+((BK.cat===3&&BK.s>BK.near(-110,26)?0:1)-(BK.catY||0))*Math.min(1,dt*1.6);c.position.y=-60+78*BK.catY;const p=W.cars[0].position,a=Math.atan2(p.x-c.position.x,p.z-c.position.z)-c.rotation.y;W.catH.rotation.y=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-.7,.7)*.8;W.catH.rotation.z=Math.sin(BK.t*.9)*.1;W.catH.rotation.x=.12;
    const bl=BK.cat===2?.18:(BK.t%3.6<.16?.1:1);W.eyes.forEach(e=>e.scale.y+=(bl-e.scale.y)*Math.min(1,dt*14));W.paws[0].position.y=-14.5+(BK.cat>=2&&BK.cat<4?6+Math.sin(BK.t*7)*2.5:0);if(BK.catY<.02)c.visible=BK.cat!==3;}
  engine(.02+BK.v*.004,300,.01,40+BK.v*3);bkCam(dt);}
function bkCam(dt){const W=BK.W,tall=innerWidth<innerHeight,c0=W.cars[0],P=_bkA,L=_bkB,t=bkTan(BK.s,_bkT),inT=BK.s>BK.tn[0]-26&&BK.s<BK.tn[1]+22;let v=BK.view,fv=tall?70:54,hard=false;
  W.cars.forEach(c=>c.updateMatrixWorld());
  if(v==='cab'){P.set(.35,3.75,-.4);c0.localToWorld(P);const a=c0.rotation.y+BK.yaw;L.set(P.x+Math.sin(a)*10,P.y-1.9-Math.sin(c0.rotation.x)*10,P.z+Math.cos(a)*10);if(BK.look){const k=.45;L.lerp(_bkT.copy(BK.look),Math.min(k,(BK.lw||0)));}fv=tall?78:64;hard=true;}
  else if(v==='seat'){const c=W.cars[1];P.set(.15,2.75,-1.5);c.localToWorld(P);const a=c.rotation.y+BK.yaw+(BK.side||-1)*.7;L.set(P.x+Math.sin(a)*10,P.y-.6-Math.sin(c.rotation.x)*6,P.z+Math.cos(a)*10);fv=tall?80:66;hard=true;}
  else if(inT){/* outside views ride along inside the tunnel, just above the line */bkPos(BK.s-10.5,P);P.y+=4.5;bkPos(BK.s+5,L);L.y+=2.2;}
  else if(BK.eye){P.copy(BK.eye);if(tall){P.sub(BK.look).multiplyScalar(1.5).add(BK.look);}L.copy(BK.look);}
  else{const ry=Math.atan2(t.x,t.z)+(v==='fly'?1.15+BK.t*.05:.42)+BK.yaw,d=(v==='fly'?32:tall?21:17);L.copy(c0.position);bkPos(BK.s-4,P);L.lerp(P,.5);L.y+=1.6;P.set(L.x-Math.sin(ry)*d,L.y+(v==='fly'?16:tall?10:7.5),L.z-Math.cos(ry)*d);
    if(BK.look){BK.lw=Math.min(1,(BK.lw||0)+dt*.7);/* stand on the far side of the train from the thing to see */const dx=BK.look.x-L.x,dz=BK.look.z-L.z,q=Math.hypot(dx,dz)||1,e=ss(0,1,BK.lw),dd=tall?20:15;P.lerp(new V3(L.x-dx/q*dd,L.y+(tall?8.5:6.5),L.z-dz/q*dd),e*.85);L.lerp(BK.look,e*.5);}
    let y=P.y;for(let i=1;i<=6;i++){const k=i/6,x=L.x+(P.x-L.x)*k,z=L.z+(P.z-L.z)*k,h=bkTop(x,z)+1.6;if(i>1)y=Math.max(y,L.y+(h-L.y)/k);}P.y=Math.min(y,L.y+34);}
  if(!BK.look)BK.lw=Math.max(0,(BK.lw||0)-dt);else if(hard)BK.lw=Math.min(1,(BK.lw||0)+dt*.7);
  if(!BK.camL||BK.snap||hard){cam.position.copy(P);(BK.camL=BK.camL||new V3()).copy(L);BK.snap=false;}else{const k=inT?6:2.6;cam.position.lerp(P,1-Math.exp(-dt*k));BK.camL.lerp(L,1-Math.exp(-dt*(k+.6)));}
  cam.up.set(0,1,0);cam.lookAt(BK.camL);if(Math.abs(cam.fov-fv)>.05){cam.fov+=(fv-cam.fov)*Math.min(1,dt*3);cam.updateProjectionMatrix();}
  const m=c0.position;W.sun.position.set(m.x+50,m.y+95,m.z+60);W.sun.target.position.copy(m);}
function bkScene(){if(!BK.built)bkBuild();return BK.W.S;}

/* ---------- buttons ---------- */
function bkLvl(n){BK.lvl=clamp(n,0,3);document.querySelectorAll('#bkSpd i').forEach((e,i)=>e.classList.toggle('on',i<BK.lvl));}
function bkLight(){BK.light=1;try{tone(900,.05,'square',.1);}catch(e){}$('bk_lamp').classList.add('hide');}
function bkNeed(k){BK.want=k;['fast','slow','lamp'].forEach(x=>$('bk_'+x).classList.toggle('pulse',x===k));$('bk_lamp').classList.toggle('hide',k!=='lamp');}
function bkBig(e,t,ms){const b=$('bkBig');b.innerHTML='<span>'+e+'</span><b>'+t+'</b>';b.style.opacity=1;clearTimeout(BK.bigT);BK.bigT=setTimeout(()=>b.style.opacity=0,ms||3000);}
const BK_V=['out','cab','seat','fly'],BK_VN={out:['🎥','Outside'],cab:['🧑‍✈️','Driver'],seat:['💺','Window seat'],fly:['🐦','Bird view']};
function bkNextView(){BK.view=BK_V[(BK_V.indexOf(BK.view)+1)%4];BK.yaw=0;BK.snap=true;const n=BK_VN[BK.view];bkBig(n[0],n[1],1600);}
function bkHud(){if($('bkHud'))return;const st=document.createElement('style');st.textContent=
  '#bkHud{position:fixed;inset:0;z-index:7;pointer-events:none;color:#fff;font-family:inherit}#bkHud .hide{display:none!important}#bkHud button{pointer-events:auto;touch-action:manipulation}'+
  '#bkBig{position:absolute;left:50%;top:15%;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:#0009;border-radius:18px;padding:8px 16px;transition:opacity .4s;opacity:0;max-width:92vw}#bkBig span{font-size:34px}#bkBig b{font-size:clamp(18px,4.6vmin,30px)}'+
  '#bkCtl{position:absolute;left:0;right:0;bottom:max(14px,env(safe-area-inset-bottom));display:flex;justify-content:space-between;align-items:flex-end;padding:0 14px}#bkCtl .r{display:flex;gap:12px;align-items:flex-end}'+
  '#bkCtl button{border-radius:50%;background:#fff;color:#1b2550;box-shadow:0 5px 0 #0005;font-size:36px;width:76px;height:76px}#bk_fast{background:#ffd23f!important;width:92px!important;height:92px!important;font-size:46px!important}#bk_slow{background:#8fe0a0!important}'+
  '#bkSpd{display:flex;flex-direction:column-reverse;gap:4px;padding-bottom:6px}#bkSpd i{display:block;width:26px;height:18px;border-radius:5px;background:#0007;border:2px solid #fff8}#bkSpd i.on{background:#ff6b3d;border-color:#fff}'+
  '#bkHud button.pulse{animation:bkP 1s ease-in-out infinite}@keyframes bkP{50%{transform:scale(1.14);box-shadow:0 0 0 8px #fff8,0 5px 0 #0005}}'+
  '#bk_lamp{position:absolute;left:50%;top:44%;margin:-55px 0 0 -55px;width:110px;height:110px;border-radius:50%;background:#ffd23f;font-size:56px}'+
  '#bkRow{position:absolute;left:0;right:0;bottom:max(126px,calc(env(safe-area-inset-bottom) + 118px));display:flex;justify-content:center;gap:14px}#bkRow button{width:84px;height:76px;border-radius:16px;background:#fff;font-size:42px;border:3px solid #fff;box-shadow:0 5px 0 #0005}#bkRow button.big{width:120px;height:96px;font-size:56px;background:#7fc4ee}#bkRow button.done{opacity:.35;transform:scale(.9)}#bkRow button.no{animation:bkN .4s}@keyframes bkN{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}'+
  '@media (max-height:440px){#bkRow{bottom:16px}#bkBig{top:8px;max-width:calc(100vw - 420px)}}'+
  '#bkHud .rb2{position:absolute;right:10px;top:max(64px,calc(env(safe-area-inset-top) + 56px));display:flex;flex-direction:column;gap:8px}#bkHud .rb2 button{width:52px;height:52px;border-radius:50%;background:#fffd;color:#1b2550;font-size:24px}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='bkHud';h.className='hide';
  h.innerHTML='<div class="rb2"><button id="bkView" aria-label="Change view">🎥</button><button id="bkWarp" aria-label="Skip ahead faster">⏩</button></div><div id="bkBig"></div><button id="bk_lamp" class="hide" aria-label="Light">🔦</button>'+
    '<div id="bkCtl"><button id="bk_wh" aria-label="Whistle">🎺</button><div class="r"><div id="bkSpd"><i></i><i></i><i></i></div><button id="bk_slow" aria-label="Slower">🐢</button><button id="bk_fast" aria-label="Faster">🐇</button></div></div><div id="bkRow" class="hide"></div>';
  document.body.appendChild(h);
  const fast=()=>{audioInit();bkLvl(BK.lvl+1);},slow=()=>{audioInit();/* after the start, the turtle goes down to a crawl but the train never gets stuck */bkLvl(Math.max(BK.lvl?1:0,BK.lvl-1));BK.slow=1;},wh=()=>{audioInit();snd.whistle();};
  $('bk_fast').onclick=fast;$('bk_slow').onclick=slow;$('bk_wh').onclick=wh;$('bk_lamp').onclick=()=>{audioInit();bkLight();};$('bkView').onclick=bkNextView;$('bkWarp').onclick=()=>{BK.warp=BK.warp>1?1:3;$('bkWarp').style.background=BK.warp>1?'#8fe0a0':'#fffd';};
  addEventListener('keydown',e=>{if(mode!=='brick')return;if(e.key==='ArrowUp'||e.key===' '){fast();e.preventDefault();}else if(e.key==='ArrowDown'){slow();e.preventDefault();}else if(e.key==='w')wh();else if(e.key==='c')bkNextView();else if(e.key==='l'&&BK.want==='lamp')bkLight();},true);
  /* drag to look around */let id=null,lx=0;canvas.addEventListener('pointerdown',e=>{if(mode==='brick'){id=e.pointerId;lx=e.clientX;}});canvas.addEventListener('pointermove',e=>{if(mode!=='brick'||e.pointerId!==id)return;BK.yaw=clamp(BK.yaw-(e.clientX-lx)*.006,-2.6,2.6);lx=e.clientX;});['pointerup','pointercancel'].forEach(n=>canvas.addEventListener(n,()=>{id=null;}));
  /* tapping the kitty itself counts too */canvas.addEventListener('pointerup',e=>{if(mode!=='brick'||BK.cat!==1)return;const r=canvas.getBoundingClientRect(),rc=new THREE.Raycaster();rc.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const b=document.querySelector('#bkRow [aria-label=cat]');if(b&&!$('bkRow').classList.contains('hide')&&rc.intersectObject(BK.W.cat,true).length)b.click();});}
function bkEnter(){bkHud();bkBuild();const W=BK.W;Object.assign(BK,{on:true,t:0,s:42,v:0,lvl:0,stop:1e9,view:'out',warp:1,tap:null,want:null,cnt:0,light:0,cat:0,catY:0,chuff:0,yaw:0,fin:false,done:0,built3:0,ghost:-1,look:null,eye:null,lw:0,slow:0,camL:null,snap:true,wt:0,wfn:null});
  W.miss.forEach(m=>{m.on=false;m.y=m.v=0;});W.snow.forEach(q=>{q.m.visible=false;q.y=q.v=0;});W.puffs.forEach(p=>{p.userData.life=0;p.visible=false;});W.cat.visible=false;W.cat.position.y=-60;W.lamp.intensity=0;
  $('bkHud').classList.remove('hide');$('bkRow').classList.add('hide');$('bkWarp').style.background='#fffd';bkLvl(0);bkNeed(null);['camb','horn','bell'].forEach(i=>{const b=$(i);if(b)b.classList.add('hide');});cam.near=.15;cam.far=3000;cam.updateProjectionMatrix();BK.gen=bkRide();}
function bkLeave(){BK.on=false;BK.gen=null;clearTimeout(BK.homeT);const h=$('bkHud');if(h)h.classList.add('hide');['camb','horn','bell'].forEach(i=>{const b=$(i);if(b)b.classList.remove('hide');});try{engine(0,200,0,40);}catch(e){}cam.near=.3;cam.far=14000;cam.updateProjectionMatrix();}

/* ---------- the way in: a tiny brick train on the rim of the Model Train table ---------- */
const BKT={g:null,z:0};
function bkTable(scene){const g=BKT.g=new THREE.Group();[bkLoco(),bkCar('coach')].forEach((c,i)=>{c.position.z=-i*6.9;g.add(c);});const k=bkKit();k.brick(8,36,.3,'grey',0,-.3,-3.4,.42);g.add(k.mesh());g.scale.setScalar(.62);g.position.set(98,.05,-112.6);g.rotation.y=Math.PI/2;
  BKT.hit=new THREE.Mesh(new THREE.BoxGeometry(20,18,32),new THREE.MeshBasicMaterial({visible:false}));BKT.hit.position.set(0,3,-3.4);g.add(BKT.hit);
  const sp=cvs(64,64,c=>{const r=c.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,245,190,1)');r.addColorStop(.25,'rgba(255,220,90,.8)');r.addColorStop(1,'rgba(255,210,60,0)');c.fillStyle=r;c.fillRect(0,0,64,64);c.fillStyle='#fffbe0';c.fillRect(30,4,4,56);c.fillRect(4,30,56,4);});
  BKT.sp=[0,1,2,3].map(i=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:sp,transparent:true,depthWrite:false}));s.position.set((i%2?2:-2),3+i*1.1,-9+i*4.2);g.add(s);return s;});scene.add(g);
  BKT.go=[[g,BKT.hit,'brick']];/* little Acorn next to it: the way into maple.js */if(typeof mpLoco==='function'){const m=new THREE.Group(),l=mpLoco();l.userData.face.mood='happy';[l.userData.face.G].concat(l.userData.wh,l.userData.mud).forEach(o=>o.userData.dyn=1);l.userData.wh.forEach(mpBake);mpBake(l);m.add(l);m.scale.setScalar(.75);m.position.set(124,.05,-112.6);m.rotation.y=Math.PI/2;const h=new THREE.Mesh(BKT.hit.geometry,BKT.hit.material);h.scale.set(.8,.8,.55);h.position.y=3;m.add(h);const s=BKT.sp[1].clone();s.position.set(0,6,1);m.add(s);BKT.sp.push(s);scene.add(m);BKT.go.push([m,h,'maple']);BKT.mf=l.userData.face;}bkSpot();}
/* the two little trains sit on the rim where they can be seen: the back when the phone is sideways, the front when it is upright */
function bkSpot(){if(!BKT.go||BKT.z>0)return;const p=innerWidth<innerHeight;BKT.go.forEach((q,i)=>q[0].position.set(p?[116,90][i]:[98,124][i],.05,p?112.6:-112.6));}
function bkTableUpd(dt){if(!BKT.g)return;if(BKT.mf){MP.t+=dt;mpFaceUpd(BKT.mf,dt,0);}const t=performance.now()*.001;BKT.sp.forEach((s,i)=>{const k=Math.max(0,Math.sin(t*2.1+i*1.7));s.scale.setScalar(.01+(BKT.z>0?2.6:6)*k);});
  if(BKT.z>0){BKT.z-=dt;const k=1-Math.exp(-dt*4.5);MT.ride=false;MT.tx+=(BKT.to[0].position.x-MT.tx)*k;MT.tz+=(BKT.to[0].position.z-MT.tz)*k;MT.dist+=(8-MT.dist)*k;MT.el+=(.3-MT.el)*k;if(BKT.z<=0){BKT.z=0;mHome();setMode(BKT.to[2]);}}}
function bkShrink(to){if(BKT.z>0)return;BKT.to=to;BKT.z=1.5;audioInit();try{[880,740,622,523,440,370,311].forEach((f,i)=>tone(f,.16,'sine',.16,i*.15));}catch(e){}msg('✨ Shrinking down to toy size!',2500);}
(function(){let x=0,y=0,mv=0,n=0;const rc=new THREE.Raycaster(),v=new THREE.Vector2();canvas.addEventListener('pointerdown',e=>{if(mode!=='model')return;n++;x=e.clientX;y=e.clientY;mv=0;});canvas.addEventListener('pointermove',e=>{mv=Math.max(mv,Math.hypot(e.clientX-x,e.clientY-y));});
  canvas.addEventListener('pointerup',e=>{const one=n===1;n=0;if(mode!=='model'||!BKT.g||!one||mv>14||MT.tool==='draw')return;const r=canvas.getBoundingClientRect();v.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));rc.setFromCamera(v,cam);let b=null;BKT.go.forEach(q=>{const h=rc.intersectObject(q[1])[0];if(h&&(!b||h.distance<b[0]))b=[h.distance,q];});if(b)bkShrink(b[1]);});canvas.addEventListener('pointercancel',()=>{n=0;});})();
