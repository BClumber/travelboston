'use strict';
/* =====================================================================
   xmas.js : Christmas time in winter.
   When the season is winter (and the grown-up has not switched it off in the
   season picker), every outdoor world gets Christmas: coloured lights along
   the roof lines, wreaths with red bows on the doors and lamp posts, candles
   in the windows, lit trees in the yards and at the stations, a big tree on
   Boston Common, the Old-Time Train dressed as a holiday train, Santa waving
   on a platform, and now and then Santa's sleigh flying across the sky.
   Built once per scene (on first need), then only shown or hidden.
   Draw calls stay low: per 1.5 km cell one Points object for every bulb,
   one instanced mesh each for wreaths, trees, stars and presents.
   seasons.js calls xmApply(scene,S) from snApply and xmUpd(dt) from snUpd.
   ===================================================================== */
/* every spoken line, as literal text, so the voice builder can find it (enum.js block 'christmas') */
const XMSAY={
  start:'It is winter, and it is Christmas time! Look at the snow and all the twinkly lights.',
  on:'Christmas lights on!',off:'Christmas lights off.',
  sleigh:'Look up in the sky! It is Santa and his reindeer! Wave hello to Santa!',
  wave:'Look! Santa is on the platform. He is waving at us! Wave back to Santa!',
  holiday:'Our train has a Christmas wreath on the front. It is a holiday train!',
  common:'Look down! The big Christmas tree on Boston Common, with a star on top!'};
/* Christmas questions (asked inside Science and "A bit of everything" when it is Christmas): question, right answer, wrong answers, praise, picture */
const LXMAS=[
  ['What goes on top of the Christmas tree?','⭐',['🍎','🚗'],'Yes! A star goes on top of the tree.','🎄'],
  ['What colour is the Christmas tree?','🟢',['🔴','🔵'],'Yes! The Christmas tree is green.','🎄'],
  ["What colour is Santa's coat?",'🔴',['🟢','🔵'],"Yes! Santa's coat is red. Red and green are Christmas colours.",'🎅'],
  ['Find the red light.','🔴',['🟢','🟡'],'Yes! Red, like a bow on a wreath.','💡'],
  ['Find the green light.','🟢',['🔴','🔵'],'Yes! Green, like a Christmas tree.','💡'],
  ["Who pulls Santa's sleigh?",'🦌',['🐄','🐟'],'Yes! Reindeer pull the sleigh.','🛷'],
  ['Who says ho, ho, ho?','🎅',['🐶','🐸'],'Yes! Santa says ho, ho, ho!'],
  ['What goes jingle, jingle?','🔔',['🥁','🚗'],'Yes! Bells go jingle, jingle.'],
  ['What do we say when we get a present?','🙏 Thank you!',['👋 Bye bye!','🙈 Nothing'],'Yes! We say thank you. Saying thank you is kind.','🎁'],
  ['Giving is kind. What can we give to a friend?','🎁',['🗑️','🪨'],'Yes! A present. Giving makes our friends happy.'],
  ['What do we put on the Christmas tree?','💡',['🐟','👟'],'Yes! Pretty lights on the tree.','🎄']];
const LXCOUNT={q:'How many presents?',say:'How many presents? Count them.',yes:['','Yes! One present.','Yes! Two presents.','Yes! Three presents.','Yes! Four presents.','Yes! Five presents.']};

const XM={on:true,mus:true,rec:new WeakMap(),cur:null,t:0,mode:'',santa:{next:0,run:null},waved:false,holi:false,common:false,hideI:[],ui:null};
try{XM.on=localStorage.getItem('tb_xmas')!=='0';XM.mus=localStorage.getItem('tb_xmus')!=='0';}catch(e){}
function xmOn(){return XM.on&&typeof SNST!=='undefined'&&SNST.cur==='winter';}

/* ---------- shared look ---------- */
const XMC={red:[1,.13,.1],green:[.12,.95,.3],blue:[.22,.45,1],amber:[1,.62,.08],white:[1,.9,.66],pink:[1,.3,.7],gold:[1,.82,.3],candle:[1,.7,.32]};
const XMPAL=[XMC.red,XMC.green,XMC.blue,XMC.amber,XMC.pink];
const XMU={uT:{value:0},uPx:{value:400}};
/* one glowing bulb = one point: a solid coloured centre (so it shows on white snow in daylight) and a soft additive halo.
   Size is in metres, so far bulbs shrink; below 3 px they fade instead of flickering. Twinkle is slow and gentle. */
function xmGlowMat(far){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,fog:false,
    blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendEquation:THREE.AddEquation,
    uniforms:{uT:XMU.uT,uPx:XMU.uPx,uFar:{value:far||1400}},
    vertexShader:'attribute vec3 aC;attribute vec2 aS;uniform float uT,uPx,uFar;varying vec3 vC;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float d=max(-mv.z,.2);float s=aS.x*uPx/d;vA=clamp(s/3.,0.,1.)*(.8+.2*sin(uT*1.15+aS.y))*(1.-smoothstep(uFar*.55,uFar,d));gl_PointSize=clamp(s,3.,56.);vC=aC;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying vec3 vC;varying float vA;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float core=smoothstep(.2,.09,r);float halo=exp(-r*3.6)*.6*(1.-core);vec3 c=mix(vC,vec3(1.,.97,.9),core*.3);gl_FragColor=vec4(c*(core+halo)*vA,core*vA);}'});
  m.userData.snSkip=true;return m;}
function xmTex(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=2;return t;}
function xmMats(){if(XM.M)return XM.M;const sk=m=>{m.userData.snSkip=true;return m;};
  /* wreath: a ring of fir with red berries and a big red bow at the bottom */
  const wt=xmTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);const R=(a,b)=>a+Math.random()*(b-a);
    for(let i=0;i<260;i++){const a=R(0,6.283),r=R(34,54);g.fillStyle=['#1d4a24','#24592b','#2f6b33','#163d1e','#3a7a3a'][i%5];g.beginPath();g.ellipse(64+Math.cos(a)*r,64+Math.sin(a)*r,R(5,9),R(2.5,4),a+R(-.8,.8),0,7);g.fill();}
    for(let i=0;i<14;i++){const a=R(0,6.283),r=R(38,50);g.fillStyle='#d81f26';g.beginPath();g.arc(64+Math.cos(a)*r,64+Math.sin(a)*r,3.2,0,7);g.fill();}
    g.fillStyle='#d4141c';g.strokeStyle='#8e0c10';g.lineWidth=2;
    [[-1],[1]].forEach(k=>{g.beginPath();g.moveTo(64,104);g.quadraticCurveTo(64+k*34,84,64+k*30,108);g.quadraticCurveTo(64+k*20,118,64,104);g.fill();g.stroke();});
    [[-1],[1]].forEach(k=>{g.beginPath();g.moveTo(62,106);g.lineTo(64+k*18,127);g.lineTo(64+k*9,127);g.lineTo(64,110);g.fill();});
    g.beginPath();g.arc(64,105,6,0,7);g.fill();g.stroke();});
  const wr=sk(new THREE.MeshLambertMaterial({map:wt,emissiveMap:wt,emissive:C('#5a5a5a'),alphaTest:.5,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  const tree=sk(new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.9}));
  const star=sk(new THREE.MeshBasicMaterial({color:C('#ffd34a'),side:THREE.DoubleSide}));
  const pt=xmTex(64,64,(g,w,h)=>{g.fillStyle='#e9e9e9';g.fillRect(0,0,w,h);g.fillStyle='#ffffff';g.fillRect(27,0,10,h);g.fillRect(0,27,w,10);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,h-4,w,4);});
  const pres=sk(new THREE.MeshLambertMaterial({map:pt}));
  const L=(c,o)=>sk(new THREE.MeshLambertMaterial(Object.assign({color:C(c)},o||{})));
  return XM.M={wr,tree,star,pres,red:L('#c8161d'),fur:L('#f7f4ee'),skin:L('#f1c9a5'),blk:L('#1d1b1c'),gold:L('#e8b923',{emissive:C('#3a2a00')}),brown:L('#7a4b2a'),dkb:L('#4a2e1a'),sack:L('#8a5a34'),runner:L('#d9a520'),nose:sk(new THREE.MeshBasicMaterial({color:C('#ff2a1a')}))};}
/* merge geometries (position + normal + optional vertex colour) into one non-indexed geometry */
function xmMerge(list){const P=[],N=[],K=[];list.forEach(q=>{const g=q[0].index?q[0].toNonIndexed():q[0];g.computeVertexNormals&&!g.attributes.normal&&g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,c=q[1];
    for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));if(c){const f=typeof c==='function'?c(p.getY(i),i):c;K.push(f[0],f[1],f[2]);}}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(K.length)g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));return g;}
/* a Christmas tree 1 unit tall: four snowy-tipped tiers and a trunk */
const XMTIER=[[.44,.46,.12],[.35,.38,.36],[.26,.3,.58],[.16,.24,.78]];
function xmTreeGeo(){if(XM.TG)return XM.TG;const lin=c=>{const k=C(c);return [k.r,k.g,k.b];},dk=lin('#0e3519'),md=lin('#165226'),tr=lin('#4a3220');
  const L=[[new THREE.CylinderGeometry(.045,.06,.16,6).translate(0,.08,0),tr]];
  XMTIER.forEach((t,i)=>{const g=new THREE.ConeGeometry(t[0],t[1],10,1,true).translate(0,t[2]+t[1]/2,0);L.push([g,(y,j)=>j%2?md:dk]);});
  return XM.TG=xmMerge(L);}
function xmEnv(f){let r=0;for(const t of XMTIER)if(f>=t[2]&&f<=t[2]+t[1])r=Math.max(r,t[0]*(1-(f-t[2])/t[1]));return r;}
function xmStarGeo(){if(XM.SG)return XM.SG;const s=new THREE.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.21:.5;if(i)s.lineTo(Math.cos(a)*r,Math.sin(a)*r);else s.moveTo(Math.cos(a)*r,Math.sin(a)*r);}s.closePath();
  const a=new THREE.ShapeGeometry(s),b=new THREE.ShapeGeometry(s).rotateY(Math.PI/2);return XM.SG=xmMerge([[a],[b]]);}

/* ---------- a kit: collect bulbs, wreaths, trees, stars, presents; then build them in a few draw calls ---------- */
function xmKit(cell,far){return {cell:cell||1500,far:far||1400,L:[],W:[],T:[],S:[],P:[],santa:[],extra:[]};}
const xL=(k,x,y,z,c,s)=>{k.L.push(x,y,z,c[0],c[1],c[2],s,Math.random()*6.283);};
const xW=(k,x,y,z,yaw,s)=>{k.W.push(x,y,z,yaw,s||1);};
/* a lit tree h metres tall standing at x,y,z: bulbs spiral up it, a star on top */
function xT(k,x,y,z,h,o){o=o||{};k.T.push(x,y,z,h,Math.random()*6.283);const n=Math.round(Math.min(280,Math.max(12,h*h*.9+h*3))),sz=o.bs||Math.max(.2,h*.055),out=Math.max(.04,h*.015),ph=Math.random()*6.283,pal=o.pal||XMPAL;
  for(let i=0;i<n;i++){const f=.13+.8*(i+.5)/n,r=xmEnv(f)*h+out,a=ph+i*2.39996;xL(k,x+Math.cos(a)*r,y+f*h,z+Math.sin(a)*r,pal[i%pal.length],sz);}
  k.S.push(x,y+h*1.02,z,h*.17);xL(k,x,y+h*1.02,z,XMC.gold,h*.2);}
/* presents round a tree */
function xP(k,x,y,z,n,R,s){for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.4,r=R*(.75+Math.random()*.35),q=s*(.7+Math.random()*.6);k.P.push(x+Math.cos(a)*r,y+q*.4,z+Math.sin(a)*r,q,Math.random()*3,i%6);}}
/* a straight string of bulbs from a to b (n bulbs), colours from pal; sag: how far the middle hangs down */
function xStr(k,ax,ay,az,bx,by,bz,n,pal,s,sag,c0){for(let i=0;i<n;i++){const t=n>1?i/(n-1):.5;xL(k,ax+(bx-ax)*t,ay+(by-ay)*t-(sag||0)*Math.sin(Math.PI*t),az+(bz-az)*t,pal[((c0||0)+i)%pal.length],s);}}
const XMPRC=['#c8161d','#1f7a3a','#2456b8','#e8b923','#7b3fa8','#f2f2f2'].map(c=>C(c));
function xmBuild(k,name){const g=new THREE.Group();g.name='xmas:'+name;g.userData.snSkip=true;g.userData.dyn=true;g.userData.keep=true;g.visible=false;
  const M=xmMats(),cells=new Map(),key=(x,z)=>Math.floor(x/k.cell)+'_'+Math.floor(z/k.cell),cellOf=(x,z)=>{const q=key(x,z);let c=cells.get(q);if(!c)cells.set(q,c={L:[],W:[],T:[],S:[],P:[]});return c;};
  for(let i=0;i<k.L.length;i+=8)cellOf(k.L[i],k.L[i+2]).L.push(i);for(let i=0;i<k.W.length;i+=5)cellOf(k.W[i],k.W[i+2]).W.push(i);for(let i=0;i<k.T.length;i+=5)cellOf(k.T[i],k.T[i+2]).T.push(i);
  for(let i=0;i<k.S.length;i+=4)cellOf(k.S[i],k.S[i+2]).S.push(i);for(let i=0;i<k.P.length;i+=6)cellOf(k.P[i],k.P[i+2]).P.push(i);
  const gm=xmGlowMat(k.far),dm=new THREE.Object3D(),col=new THREE.Color(),wg=new THREE.PlaneGeometry(1,1),tg=xmTreeGeo(),sg=xmStarGeo(),pg=new THREE.BoxGeometry(1,1,1);
  const im=(geo,mat,n,c,fill)=>{const gg=new THREE.BufferGeometry();for(const a in geo.attributes)gg.setAttribute(a,geo.attributes[a]);if(geo.index)gg.setIndex(geo.index);const m=new THREE.InstancedMesh(gg,mat,n);let cx=0,cy=0,cz=0,r=0;const P=[];
    for(let i=0;i<n;i++){const p=fill(i);P.push(p);cx+=p[0];cy+=p[1];cz+=p[2];m.setMatrixAt(i,dm.matrix);if(p[4])m.setColorAt(i,p[4]);}cx/=n;cy/=n;cz/=n;P.forEach(p=>{r=Math.max(r,Math.hypot(p[0]-cx,p[1]-cy,p[2]-cz)+p[3]);});
    gg.boundingSphere=new THREE.Sphere(new V3(cx,cy,cz),r+2);m.castShadow=m.receiveShadow=false;m.matrixAutoUpdate=false;m.updateMatrix();m.userData.snSkip=true;g.add(m);return m;};
  cells.forEach(c=>{
    if(c.L.length){const n=c.L.length,P=new Float32Array(n*3),K=new Float32Array(n*3),S=new Float32Array(n*2);c.L.forEach((i,j)=>{const q=k.L;P[j*3]=q[i];P[j*3+1]=q[i+1];P[j*3+2]=q[i+2];K[j*3]=q[i+3];K[j*3+1]=q[i+4];K[j*3+2]=q[i+5];S[j*2]=q[i+6];S[j*2+1]=q[i+7];});
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('aC',new THREE.BufferAttribute(K,3));geo.setAttribute('aS',new THREE.BufferAttribute(S,2));geo.computeBoundingSphere();geo.boundingSphere.radius+=3;
      const p=new THREE.Points(geo,gm);p.renderOrder=2;p.matrixAutoUpdate=false;p.userData.snSkip=true;g.add(p);}
    if(c.W.length)im(wg,M.wr,c.W.length,0,j=>{const i=c.W[j],q=k.W;dm.position.set(q[i],q[i+1],q[i+2]);dm.rotation.set(0,q[i+3],0);dm.scale.setScalar(q[i+4]);dm.updateMatrix();return [q[i],q[i+1],q[i+2],q[i+4]];});
    if(c.T.length)im(tg,M.tree,c.T.length,0,j=>{const i=c.T[j],q=k.T;dm.position.set(q[i],q[i+1],q[i+2]);dm.rotation.set(0,q[i+4],0);dm.scale.setScalar(q[i+3]);dm.updateMatrix();return [q[i],q[i+1]+q[i+3]/2,q[i+2],q[i+3]];});
    if(c.S.length)im(sg,M.star,c.S.length,0,j=>{const i=c.S[j],q=k.S;dm.position.set(q[i],q[i+1],q[i+2]);dm.rotation.set(0,j*.7,0);dm.scale.setScalar(q[i+3]);dm.updateMatrix();return [q[i],q[i+1],q[i+2],q[i+3]];});
    if(c.P.length)im(pg,M.pres,c.P.length,1,j=>{const i=c.P[j],q=k.P;dm.position.set(q[i],q[i+1],q[i+2]);dm.rotation.set(0,q[i+4],0);dm.scale.set(q[i+3],q[i+3]*.8,q[i+3]);dm.updateMatrix();return [q[i],q[i+1],q[i+2],q[i+3],XMPRC[q[i+5]]];});});
  k.santa.forEach(s=>{const f=xmSantaFig();f.position.set(s[0],s[1],s[2]);f.rotation.y=s[3];f.scale.setScalar(s[4]||1);g.add(f);XM.lastSanta=f;});
  return g;}

/* ---------- Santa: standing and waving, and in his sleigh ---------- */
function xmSantaFig(){const M=xmMats(),g=new THREE.Group(),B=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;},
  Cy=(r1,r2,h,m,x,y,z,par)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,12),m);o.position.set(x,y,z);(par||g).add(o);return o;},Sp=(r,m,x,y,z,par)=>{const o=new THREE.Mesh(new THREE.SphereGeometry(r,12,9),m);o.position.set(x,y,z);(par||g).add(o);return o;};
  [-.13,.13].forEach(x=>{B(.17,.5,.2,M.red,x,.45,0);B(.2,.2,.3,M.blk,x,.1,.04);});
  Cy(.27,.34,.62,M.red,0,1.0,0);Cy(.35,.35,.08,M.fur,0,.7,0);Cy(.3,.3,.09,M.blk,0,.96,0);B(.12,.1,.04,M.gold,0,.96,.3);B(.07,.55,.04,M.fur,0,1.05,.29);
  Sp(.17,M.skin,0,1.47,0);const be=Sp(.16,M.fur,0,1.36,.07);be.scale.set(1,1.15,.8);Sp(.035,M.red,0,1.47,.17);
  const hat=new THREE.Mesh(new THREE.ConeGeometry(.17,.36,12),M.red);hat.position.set(0,1.74,0);hat.rotation.z=-.25;g.add(hat);Cy(.18,.18,.07,M.fur,0,1.58,0);Sp(.06,M.fur,.09,1.9,0);
  /* left arm hangs; right arm waves from the shoulder */
  const la=Cy(.07,.08,.5,M.red,-.33,1.03,0);la.rotation.z=-.2;Sp(.07,M.fur,-.38,.78,0);
  const sh=new THREE.Group();sh.position.set(.3,1.22,0);g.add(sh);const ra=Cy(.07,.08,.5,M.red,0,.25,0,sh);Sp(.075,M.fur,0,.52,0,sh);sh.rotation.z=-.9;g.userData.arm=sh;
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});g.userData.snSkip=true;return g;}
/* the sleigh, Santa, a sack of presents and four reindeer (one with a shining red nose); front is +z */
function xmSleigh(){const M=xmMats(),g=new THREE.Group(),B=(w,h,d,m,x,y,z,par)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);(par||g).add(o);return o;};
  B(1.5,.7,2.4,M.red,0,.75,0);B(1.6,.9,.3,M.red,0,1.0,-1.15);const f=B(1.5,.5,.5,M.red,0,1.05,1.25);f.rotation.x=-.5;B(1.62,.1,2.5,M.gold,0,1.12,0);
  [-.62,.62].forEach(x=>{B(.08,.08,3.1,M.runner,x,.12,.1);const c=B(.08,.5,.08,M.runner,x,.38,1.62);c.rotation.x=.6;});
  const sk=new THREE.Mesh(new THREE.SphereGeometry(.55,10,8),M.sack);sk.position.set(0,1.35,-.7);sk.scale.set(1,.9,1);g.add(sk);
  const s=xmSantaFig();s.position.set(0,.45,.2);s.scale.setScalar(.95);g.add(s);g.userData.arm=s.userData.arm;
  /* reindeer: instanced bodies, heads, necks, legs and antlers */
  const N=4,pos=[[-.55,0,4.2],[.55,0,4.2],[-.55,0,6.6],[.55,0,6.6]],I=(geo,m,n)=>{const im=new THREE.InstancedMesh(geo,m,n);im.frustumCulled=false;g.add(im);return im;};
  const body=I(new THREE.BoxGeometry(.5,.55,1.25),M.brown,N),neck=I(new THREE.BoxGeometry(.22,.6,.25),M.brown,N),head=I(new THREE.BoxGeometry(.28,.3,.5),M.brown,N),legs=I(new THREE.BoxGeometry(.11,.7,.11).translate(0,-.35,0),M.dkb,N*4),ant=I(new THREE.BoxGeometry(.05,.4,.05).translate(0,.2,0),M.dkb,N*2);
  const nose=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),M.nose);g.add(nose);
  const reins=B(.04,.04,4.4,M.gold,0,1.2,3.4);g.userData.deer={pos,body,neck,head,legs,ant,nose,reins};g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=false;});g.userData.snSkip=true;return g;}
const _xd=new THREE.Object3D();
function xmDeerPose(g,t){const D=g.userData.deer;D.pos.forEach((p,i)=>{const b=Math.sin(t*7+i*1.3)*.12,y=1.35+b+(i<2?0:.15);
    _xd.rotation.set(Math.sin(t*7+i*1.3)*.06,0,0);_xd.scale.set(1,1,1);_xd.position.set(p[0],y,p[2]);_xd.updateMatrix();D.body.setMatrixAt(i,_xd.matrix);
    _xd.rotation.set(-.35,0,0);_xd.position.set(p[0],y+.45,p[2]+.6);_xd.updateMatrix();D.neck.setMatrixAt(i,_xd.matrix);
    _xd.rotation.set(0,0,0);_xd.position.set(p[0],y+.78,p[2]+.82);_xd.updateMatrix();D.head.setMatrixAt(i,_xd.matrix);
    [-.42,.42].forEach((z,j)=>[-.17,.17].forEach((x,k)=>{const sw=Math.sin(t*7+i*1.3+(j?Math.PI:0))*.75;_xd.rotation.set(sw,0,0);_xd.position.set(p[0]+x,y-.2,p[2]+z);_xd.updateMatrix();D.legs.setMatrixAt(i*4+j*2+k,_xd.matrix);}));
    [-1,1].forEach((s,j)=>{_xd.rotation.set(-.2,0,s*.45);_xd.position.set(p[0]+s*.08,y+.92,p[2]+.72);_xd.updateMatrix();D.ant.setMatrixAt(i*2+j,_xd.matrix);});
    if(i===2)D.nose.position.set(p[0],y+.78,p[2]+1.1);});
  D.nose.position.set(D.pos[2][0]*0+0,D.nose.position.y,D.pos[2][2]+1.1);D.nose.position.x=(D.pos[2][0]+D.pos[3][0])/2-.0;
  ['body','neck','head','legs','ant'].forEach(k=>D[k].instanceMatrix.needsUpdate=true);}

/* ---------- what to decorate in each world ---------- */
/* turn a local point of a box (centre cx,cz, yaw r) into world */
function xmLoc(cx,cz,r){const c=Math.cos(r),s=Math.sin(r);return (lx,lz)=>[cx+lx*c+lz*s,cz-lx*s+lz*c];}
/* a house painted lights style: a few kinds, like a real street */
function xmHousePal(i){const k=i%10;return k<5?XMPAL:k<8?[XMC.white]:k===8?[XMC.blue,XMC.white]:[XMC.red,XMC.green];}
/* Drive the Train, the plane and the home screen: the Boston world */
function xmWorldKit(){const k=xmKit(1500,1500),R=Math.random;
  /* houses by the line (world.js XMHOUSE: [x,z,1,sy], .r yaw); box 10 x 6sy x 8, gable roof 11 wide 4 high with its ridge along z */
  const H=typeof XMHOUSE!=='undefined'?XMHOUSE:[];let hi=0;
  H.forEach((s,i)=>{const sy=s[3]||1;if(sy>2.05)return;if(H.length>2600&&R()>2600/H.length)return;const L=xmLoc(s[0],s[1],s.r||0),pal=xmHousePal(hi),y0=6*sy,P=(lx,y,lz,c,sz)=>{const q=L(lx,lz);xL(k,q[0],y,q[1],c,sz);};hi++;
    for(const sd of [-1,1])for(let j=0;j<6;j++)P(sd*5.64,y0-.12,-4.3+j*8.6/5,pal[(j+(sd>0?1:0))%pal.length],.66);
    for(const fz of [4.66,-4.66])for(let j=0;j<7;j++){const u=j/6,x=-5.5+11*u,y=y0+4*(1-Math.abs(u*2-1))+.08;P(x,y,fz,pal[j%pal.length],.62);}
    for(const fz of [1,-1]){const q=L(0,fz*4.16);xW(k,q[0],Math.min(2.9*sy,3.3),q[1],(s.r||0)+(fz<0?Math.PI:0),1.05);
      for(const wx of [-3.44,3.44]){if(fz>0&&wx<0&&hi%3===0){for(let a=0;a<3;a++)for(let b=0;b<=a;b++)P(wx+(b-a/2)*.34,2.25*sy+1.05-a*.38,fz*4.16,XMPAL[(a+b)%5],.24);}else P(wx,2.45*sy,fz*4.14,XMC.candle,.5);}}
    if(hi%5===0){const q=L(8.2*(hi%2?1:-1),3.5);xT(k,q[0],0,q[1],3.4);}});
  /* lamp posts on the streets (life.js): a wreath both ways on each pole */
  if(typeof LIFE!=='undefined')LIFE.lamps.forEach(l=>{const sx=Math.sin(l[2]),cz=Math.cos(l[2]);xW(k,l[0]+sx*.24,4.25,l[1]+cz*.24,l[2],.85);xW(k,l[0]-sx*.24,4.25,l[1]-cz*.24,l[2]+Math.PI,.85);});
  /* old brick blocks (North End, Beacon Hill, the town centres): white lights on the roof line, a wreath on every side */
  if(typeof XMBOX!=='undefined'&&typeof bt!=='undefined')XMBOX.forEach(b=>{if(b[7]!==bt[2]||b[1]>22)return;const w=b[0],h=b[1],d=b[2],L=xmLoc(b[3],b[5],b[6]),top=b[4]+h/2+.16,bot=b[4]-h/2;
    const edge=(ax,az,bx,bz)=>{const n=Math.max(2,Math.round(Math.hypot(bx-ax,bz-az)/1.5));for(let i=0;i<n;i++){const t=i/(n-1),q=L(ax+(bx-ax)*t,az+(bz-az)*t);xL(k,q[0],top,q[1],XMC.white,.6);}};
    const ox=w/2+.2,oz=d/2+.2;edge(-ox,oz,ox,oz);edge(ox,-oz,-ox,-oz);edge(ox,oz,ox,-oz);edge(-ox,-oz,-ox,oz);
    const wy=bot+Math.min(3.4,h*.45);[[0,d/2+.16,0],[0,-d/2-.16,Math.PI],[w/2+.16,0,Math.PI/2],[-w/2-.16,0,-Math.PI/2]].forEach(f=>{const q=L(f[0],f[1]);xW(k,q[0],wy,q[1],b[6]+f[2],1.4);});});
  /* Boston Common: the big tree, presents, and lights in the trees of the Common and the Public Garden */
  {const tx=-548,tz=-376,h=30;xT(k,tx,0,tz,h,{bs:1.15});xP(k,tx,0,tz,9,6.2,1.5);
    XM.hideI=[];if(typeof TREEM!=='undefined'){const mats=new Set(TREEM.map(t=>t.m)),m4=new THREE.Matrix4(),pal=XMPAL.concat([XMC.white,XMC.white]);
      world.children.forEach(o=>{if(!o.isInstancedMesh||!mats.has(o.material))return;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);const e=m4.elements,x=e[12],z=e[14],c1=((x+530)/105)**2+((z+400)/82)**2,c2=((x+640)/48)**2+((z+330)/56)**2;
        if(Math.hypot(x-tx,z-tz)<11){XM.hideI.push([o,i,m4.clone()]);continue;}if(c1>1.08&&c2>1.15)continue;
        const w=Math.hypot(e[0],e[1],e[2]),hh=e[5],yaw=Math.atan2(-e[2],e[0]),Lq=xmLoc(x,z,yaw),wh=c2<=1.15;
        for(let j=0;j<26;j++){let u,v;do{u=R()*2-1;v=R()*2-1;}while(u*u+v*v>1);const side=j%2?1:-1,q=j%4<2?Lq(u*.36*w,side*.3):Lq(side*.3,u*.36*w);xL(k,q[0],e[13]+hh*(.62+v*.28),q[1],wh?XMC.white:pal[j%pal.length],.7);}}});}}
  /* stations: lights along the canopy edge (swagged between the posts), wreaths on the posts, a lit tree at the end of the platform */
  const station=(pos,tan,d,sides,c0,c1,tree)=>{const n0=pos(d,0),n1=pos(d,1),nx=n1.x-n0.x,nz=n1.z-n0.z;
    sides.forEach(o=>{const kk=o[0]<0?-1:1,yaw=Math.atan2(-kk*nx,-kk*nz);
      for(let j=0;j<4;j++){const a=d-32+j*16,b=a+16;for(let i=0;i<11;i++){const t=i/11,p=pos(a+16*t,o[0]+kk*1.32);xL(k,p.x,p.y+5.05-.5*Math.sin(Math.PI*t),p.z,XMPAL[(i+j)%5],.5);}}
      for(let q=d-32;q<=d+32;q+=16){const p=pos(q,o[0]+kk*4.5-kk*.3);xW(k,p.x,p.y+3.0,p.z,yaw,.95);}
      if(tree){const p=pos(d+54,(o[0]+o[1])/2);xT(k,p.x,p.y+1.15,p.z,4.6);xP(k,p.x,p.y+1.15,p.z,4,1.5,.55);}});};
  if(typeof STN!=='undefined')STN.forEach((s,i)=>{if(i<3)return;const two=i<=5;station((d,o)=>rpos(d,o),rtan,s.d,two?[[-2.1,-8],[TB+2.1,TB+8]]:[[-2.1,-8]],0,0,true);
    if(i===4){const p=rpos(s.d+22,-6),n0=rpos(s.d+22,0),dx=n0.x-p.x,dz=n0.z-p.z;k.santa.push([p.x,p.y+1.15,p.z,Math.atan2(dx,dz),1.05]);}});
  if(typeof PST!=='undefined')PST.forEach(st=>station((d,o)=>{const p=spos(d,o);p.y=0;return p;},null,st.s,[[-2.1,-8],[TB+2.1,TB+8]],0,0,true));
  return k;}
/* Fast Train: houses (acela.js XMACH: centre p, size sx sy sz, yaw ry) and the stations */
function xmAcelaKit(){const k=xmKit(1500,1400);
  (window.XMACH||[]).forEach((h,i)=>{const L=xmLoc(h.p.x,h.p.z,h.ry),pal=xmHousePal(i),top=h.sy-.15,bot=0,hx=h.sx/2+.16,hz=h.sz/2+.16,P=(lx,y,lz,c,s)=>{const q=L(lx,lz);xL(k,q[0],y,q[1],c,s);};
    const edge=(ax,az,bx,bz,c0)=>{const n=Math.max(2,Math.round(Math.hypot(bx-ax,bz-az)/1.2));for(let j=0;j<n;j++){const t=j/(n-1);P(ax+(bx-ax)*t,top,az+(bz-az)*t,pal[(j+c0)%pal.length],.55);}};
    edge(-hx,hz,hx,hz,0);edge(hx,-hz,-hx,-hz,1);edge(hx,hz,hx,-hz,2);edge(-hx,-hz,-hx,hz,3);
    [1,-1].forEach(fz=>{const q=L(.005*h.sx,fz*(h.sz/2+.15));xW(k,q[0],bot+.3*h.sy,q[1],h.ry+(fz<0?Math.PI:0),.85);[-.295,.305].forEach(u=>P(u*h.sx,bot+.21*h.sy,fz*(h.sz/2+.14),XMC.candle,.48));});
    if(i%5===0){const q=L(h.sx/2+3.2,0);xT(k,q[0],0,q[1],3.4);}});
  if(typeof AST!=='undefined')AST.forEach((st,si)=>{if(si===0||st.hall||st.d>=AEND)return;const a=st.d-150,b=st.d+14,n0=aP(st.d,0,0),n1=aP(st.d,1,0),nx=n1.x-n0.x,nz=n1.z-n0.z;
    [[-2.3,-9.5],[ATB+2.3,ATB+9.5]].forEach(q=>{const kk=q[0]<0?-1:1,edgeO=q[0]+kk*.95,postO=(q[0]+q[1])/2-.1,yaw=Math.atan2(-kk*nx,-kk*nz);
      for(let d=a+24;d+14<b-10;d+=14)for(let i=0;i<9;i++){const t=i/9,p=aP(d+14*t,edgeO,0);xL(k,p.x,5.38-.45*Math.sin(Math.PI*t),p.z,XMPAL[(i+(d|0))%5],.5);}
      for(let d=a+24;d<b-10;d+=14){const p=aP(d,postO-kk*.25,0);xW(k,p.x,3.0,p.z,yaw,.85);}
      const p=aP(b-5,(q[0]+q[1])/2,0);xT(k,p.x,1.15,p.z,4.4);xP(k,p.x,1.15,p.z,4,1.4,.5);});
    if(si===2){const p=aP(st.d-34,-6.3,0),c=aP(st.d-34,0,0);k.santa.push([p.x,1.15,p.z,Math.atan2(c.x-p.x,c.z-p.z),1.05]);}});
  return k;}
/* Old-Time Train: the wooden houses (steam_world.js XMOTH: [matrix, w, depth, h, two storeys]), the stations, and the holiday train itself */
function xmSteamKit(){const k=xmKit(1500,1400),v=new V3();
  (window.XMOTH||[]).forEach((q,i)=>{const m=q[0],w=q[1],dp=q[2],h=q[3],two=q[4],e=m.elements,yaw=Math.atan2(e[8],e[10]),pal=xmHousePal(i),P=(x,y,z,c,s)=>{v.set(x,y,z).applyMatrix4(m);xL(k,v.x,v.y,v.z,c,s);};
    const ez=(dp+1)/2+.14,ey=.5+h-.1,n=Math.max(4,Math.round((w+1)/1.1));for(let j=0;j<n;j++){const x=-(w+1)/2+(w+1)*j/(n-1);P(x,ey,ez,pal[j%pal.length],.5);P(x,ey,-ez,pal[(j+1)%pal.length],.5);}
    const pw=w*.82,pz=dp/2+2.86,np=Math.max(4,Math.round(pw/1));for(let j=0;j<np;j++)P(-(pw+.5)/2+(pw+.5)*j/(np-1),3.1,pz,pal[(j+2)%pal.length],.42);
    v.set(0,2.1,dp/2+.16).applyMatrix4(m);xW(k,v.x,v.y,v.z,yaw,.72);
    [-1,1].forEach(s=>{P(s*w*.3,1.72,dp/2+.16,XMC.candle,.4);if(two)P(s*w*.3,4.42,dp/2+.16,XMC.candle,.4);});
    if(i%4===0){v.set(w/2+3.2,0,dp/2+1.5).applyMatrix4(m);xT(k,v.x,v.y,v.z,3.3);}});
  if(typeof OTST!=='undefined')OTST.forEach((st,si)=>{const D=st.d,a=D-168,cb=D-64,n0=otP(D,0,0),n1=otP(D,1,0),yaw=Math.atan2(n1.x-n0.x,n1.z-n0.z);
    for(let d=a+20;d+13<cb;d+=13)for(let i=0;i<9;i++){const t=i/9,p=otP(d+13*t,-5.15,0);xL(k,p.x,4.62-.4*Math.sin(Math.PI*t),p.z,XMPAL[(i+si)%5],.45);}
    for(let d=a+20;d<cb;d+=13){const p=otP(d,-7.12,0);xW(k,p.x,2.9,p.z,yaw,.8);}
    for(let d=a+26;d<D+2;d+=26){const p=otP(d+13,-4.04,0);xW(k,p.x,2.7,p.z,yaw,.55);}
    const p=otP(D-3,-7.2,0);xT(k,p.x,.5,p.z,4.4);xP(k,p.x,.5,p.z,4,1.4,.5);
    if(si===1){const s=otP(D-52,-5.2,0),c=otP(D-52,0,0);k.santa.push([s.x,.5,s.z,Math.atan2(c.x-s.x,c.z-s.z),1]);}});
  /* the holiday train: a wreath on the engine's smokebox, lights along the observation car roof */
  if(typeof oldt!=='undefined'&&oldt&&oldt.cars){const M=xmMats(),lo=oldt.cars.find(c=>c.id==='loco'),ob=oldt.cars.find(c=>c.id==='obs');
    if(lo){const w=new THREE.Mesh(new THREE.PlaneGeometry(1,1),M.wr);w.position.set(0,2.62,6.95);w.scale.setScalar(.95);w.userData.snSkip=true;lo.g.add(w);k.extra.push(w);}
    if(ob){const t=xmKit(1e6,900);for(let z=10.3;z>=-8.4;z-=.85){const i=Math.round(z*2)+100;xL(t,1.47,4.02,z,XMPAL[i%5],.3);xL(t,-1.47,4.02,z,XMPAL[(i+2)%5],.3);}
      for(let j=0;j<=10;j++){const a=j/10*Math.PI;xL(t,Math.cos(a)*1.47,4.02,-8.6-Math.sin(a)*1.47,XMPAL[j%5],.3);}
      const g=xmBuild(t,'obs');g.visible=true;g.children.forEach(c=>{c.frustumCulled=false;});const wrap=new THREE.Group();wrap.add(g);wrap.userData.snSkip=true;ob.g.add(wrap);k.extra.push(wrap);}}
  return k;}
/* Subway: stations under the street (and the open-air ones): a garland of lights above the signs, wreaths on the wall, a tree on each platform */
function xmSubKit(){const k=xmKit(1200,700);if(typeof sub==='undefined'||!sub)return k;
  sub.Z.forEach(z=>{const kd=z[2];if(kd!=='hall'&&kd!=='ost')return;const hall=kd==='hall',d0=sbStop(z[3]),pa=d0-98,pb=d0+8,n0=sbP(d0,0,0),n1=sbP(d0,1,0),nx=n1.x-n0.x,nz=n1.z-n0.z;
    [[-2.2,hall?-11.5:-8.6],[STB+2.2,hall?STB+11.5:STB+8.6]].forEach(q=>{const kk=q[1]<0?-1:1,wo=q[1]-kk*.3,yaw=Math.atan2(-kk*nx,-kk*nz),gy=hall?5.75:4.35;
      for(let d=pa+4;d+12<=pb;d+=12)for(let i=0;i<9;i++){const t=i/9,p=sbP(d+12*t,wo,0);xL(k,p.x,p.y+gy-.45*Math.sin(Math.PI*t),p.z,XMPAL[(i+(d|0))%5],.42);}
      for(let d=pa+28;d<pb-4;d+=24){const p=sbP(d,q[1]-kk*.17,0);xW(k,p.x,p.y+(hall?4.4:3.4),p.z,yaw,1.35);}
      const p=sbP(pb-7,q[1]-kk*1.7,0);xT(k,p.x,p.y+1.1,p.z,hall?4:3.6);xP(k,p.x,p.y+1.1,p.z,3,1.2,.45);});});
  return k;}
/* Car Ride: the homes in Stoughton (tunnel.js thome, same places) and the street lamps */
function xmCarKit(){const k=xmKit(1200,900);if(typeof uP!=='function')return k;
  const home=(d,o,i)=>{const p=uP(d,o,0),y=tYaw(d),sd=o>0?1:-1,L=xmLoc(p.x,p.z,y),pal=xmHousePal(i),P=(lx,yy,lz,c,s)=>{const q=L(lx,lz);xL(k,q[0],yy,q[1],c,s);};
    const edge=(ax,az,bx,bz,c0)=>{const n=Math.max(2,Math.round(Math.hypot(bx-ax,bz-az)/1.1));for(let j=0;j<n;j++){const t=j/(n-1);P(ax+(bx-ax)*t,4.86,az+(bz-az)*t,pal[(j+c0)%pal.length],.5);}};
    edge(-4.66,4.16,4.66,4.16,0);edge(4.66,-4.16,-4.66,-4.16,1);edge(4.66,4.16,4.66,-4.16,2);edge(-4.66,-4.16,-4.66,4.16,3);
    const q=L(sd*4.7,0);xW(k,q[0],1.55,q[1],y+sd*Math.PI/2,.75);[-2.6,2.6].forEach(z=>P(sd*4.68,2.45,z,XMC.candle,.45));
    if(i%3===0){const t=L(0,6.6);xT(k,t[0],0,t[1],3.3);}};
  home(T0+1,18.6,0);for(let i=0;i<26;i++){const sd=i%2?1:-1,d=T0-110+i*17,o=sd*(19+((i*7)%4)*13);if(sd>0&&Math.abs(d-T0-1)<16)continue;home(d,o,i+1);}
  const L=[];for(let d=T0-120;d<262;d+=d<-1950||d>0?26:52)L.push([d,-8.2],[d+13,8.2]);for(let d=1548;d<TEND+240;d+=26)L.push([d,-8.2],[d+13,8.2]);
  L.forEach(l=>{const s=Math.sign(l[1]),p=uP(l[0],l[1]-s*.2,0),c=uP(l[0],0,0);xW(k,p.x,4.1,p.z,Math.atan2(c.x-p.x,c.z-p.z),.7);});
  return k;}
function xmKitFor(scene){if(typeof world!=='undefined'&&scene===world)return [xmWorldKit(),'world'];
  if(typeof ace!=='undefined'&&ace&&scene===ace.scene)return [xmAcelaKit(),'acela'];if(typeof oldt!=='undefined'&&oldt&&scene===oldt.scene)return [xmSteamKit(),'steam'];
  if(typeof sub!=='undefined'&&sub&&scene===sub.scene)return [xmSubKit(),'subway'];if(typeof tun!=='undefined'&&tun&&scene===tun.scene)return [xmCarKit(),'car'];return null;}

/* ---------- show / hide ---------- */
function xmShowRec(r,on){if(!r)return;r.g.visible=on;r.extra.forEach(o=>o.visible=on);
  if(r.name==='world'&&XM.hideI.length){const z=new THREE.Matrix4().makeScale(0,0,0);const seen=new Set();XM.hideI.forEach(q=>{q[0].setMatrixAt(q[1],on?z:q[2]);seen.add(q[0]);});seen.forEach(m=>m.instanceMatrix.needsUpdate=true);}}
function xmApply(scene,S){const want=!!scene&&S==='winter'&&XM.on;let r=scene?XM.rec.get(scene):null;
  if(XM.cur&&XM.cur!==r){xmShowRec(XM.cur,false);XM.cur=null;}
  if(!want){if(r)xmShowRec(r,false);xmSantaStop();return;}
  if(!r){const t0=performance.now(),q=xmKitFor(scene);if(!q)return;const g=xmBuild(q[0],q[1]);scene.add(g);r={g,name:q[1],extra:q[0].extra,santa:XM.lastSanta&&XM.lastSanta.parent===g?XM.lastSanta:null,n:q[0].L.length/8,ms:0};r.ms=performance.now()-t0;XM.rec.set(scene,r);XM.lastSanta=null;}
  xmShowRec(r,true);XM.cur=r;}
function xmSet(on){XM.on=!!on;try{localStorage.setItem('tb_xmas',on?'1':'0');}catch(e){}if(typeof SNST!=='undefined')xmApply(SNST.scene,SNST.applied);}

/* ---------- Santa moments ---------- */
function xmCap(e,w,ms){try{if(mode==='acela')aBig(e,w,ms);else if(mode==='steam')otBig(e,w,ms);else if(mode==='subway')sBig(e,w,ms);else if(mode==='tunnel')tBig(e,w,ms);else if(mode!=='menu')msg(e+' '+w,ms);}catch(x){}}
function xmQuiet(){return performance.now()>(XM.busy||0)&&!(typeof talking==='function'&&talking())&&!window.__quizOpen;}
const XSL={v:new V3(),f:new V3(),r:new V3(),b:new V3(),trail:null,tp:null,ti:0,tt:0};
function xmSantaGo(){const sc=typeof snSceneFor==='function'?snSceneFor(mode):null;if(!sc||!xmOn())return false;xmSantaStop();
  if(!XM.sleigh)XM.sleigh=xmSleigh();const g=XM.sleigh,fly=mode==='fly',men=mode==='menu';
  cam.getWorldDirection(XSL.f);const fy=clamp(XSL.f.y,-.5,.5);XSL.f.y=0;if(XSL.f.lengthSq()<1e-4)XSL.f.set(0,0,-1);XSL.f.normalize();XSL.r.set(-XSL.f.z,0,XSL.f.x);
  const D=men?420:fly?260:190,W=men?620:fly?360:240,H=(men?-30:fly?18:6)+fy*(men?420:fly?260:190),dir=Math.random()<.5?1:-1;
  XM.santa.run={t:0,T:men?24:18,D,W,H,dir,sc,f:XSL.f.clone(),r:XSL.r.clone().multiplyScalar(dir),s:men?7:fly?5:3.2,said:false};
  g.scale.setScalar(XM.santa.run.s);g.visible=true;sc.add(g);
  if(!XSL.trail){const k=xmKit(1e9,3000);for(let i=0;i<36;i++)xL(k,0,-1e4,0,i%3?XMC.gold:XMC.white,.01);const tg=xmBuild(k,'trail');tg.visible=true;XSL.trail=tg;XSL.tp=tg.children[0];XSL.tp.frustumCulled=false;XSL.tp.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);XSL.tp.geometry.attributes.aS.setUsage(THREE.DynamicDrawUsage);}
  const P=XSL.tp.geometry.attributes.position.array;for(let i=1;i<P.length;i+=3)P[i]=-1e4;XSL.tp.geometry.attributes.position.needsUpdate=true;sc.add(XSL.trail);
  if(!men){xmCap('🎅','Santa is flying by!',6000);XM.busy=performance.now()+9000;xmJingle();setTimeout(()=>{if(XM.santa.run&&!XM.santa.run.said&&(xmQuiet()||true)){XM.santa.run.said=true;say(XMSAY.sleigh);}},2700);}
  return true;}
function xmSantaStop(){const r=XM.santa.run;if(!r)return;if(XM.sleigh&&XM.sleigh.parent)XM.sleigh.parent.remove(XM.sleigh);if(XSL.trail&&XSL.trail.parent)XSL.trail.parent.remove(XSL.trail);XM.santa.run=null;}
function xmSantaUpd(dt){const r=XM.santa.run;if(!r)return;r.t+=dt;const g=XM.sleigh;if(r.t>r.T||!xmOn()||(typeof snSceneFor==='function'&&snSceneFor(mode)!==r.sc)){xmSantaStop();return;}
  const u=r.t/r.T,x=(u*2-1)*r.W,c=cam.position;XSL.b.copy(c).addScaledVector(r.f,r.D).addScaledVector(r.r,x);XSL.b.y=c.y+r.H+Math.sin(u*Math.PI)*(mode==='menu'?14:9)+Math.sin(r.t*1.7)*1.2;
  if(mode==='menu')XSL.b.y=Math.max(XSL.b.y,140);
  g.position.copy(XSL.b);g.rotation.set(0,Math.atan2(r.r.x,r.r.z),Math.sin(r.t*1.3)*.06);xmDeerPose(g,r.t);if(g.userData.arm)g.userData.arm.rotation.z=-1.9+Math.sin(r.t*4)*.45;
  /* a twinkling trail of stars behind the sleigh */
  XSL.tt+=dt;const A=XSL.tp.geometry.attributes,P=A.position.array,S=A.aS.array,n=P.length/3;if(XSL.tt>.09){XSL.tt=0;const i=XSL.ti=(XSL.ti+1)%n;P[i*3]=g.position.x-r.r.x*r.s*.6+(Math.random()-.5)*r.s;P[i*3+1]=g.position.y+r.s*(.4+Math.random()*.5);P[i*3+2]=g.position.z-r.r.z*r.s*.6+(Math.random()-.5)*r.s;S[i*2]=r.s*.55;}
  for(let i=0;i<n;i++)S[i*2]*=Math.max(0,1-dt*.9);A.position.needsUpdate=true;A.aS.needsUpdate=true;}
/* the platform Santa: waves when the train comes; says so once per ride */
function xmWaveUpd(t){const r=XM.cur;if(!r||!r.santa||!r.g.visible)return;const s=r.santa,dx=s.position.x-cam.position.x,dz=s.position.z-cam.position.z,near=dx*dx+dz*dz<400*400;
  if(near)s.userData.arm.rotation.z=-2.3+Math.sin(t*3.2)*.42;
  if(XM.waved||!near||dx*dx+dz*dz>230*230)return;const run=(mode==='train'&&TR.v>.5)||(mode==='acela'&&AC_.v>.5&&!AC_.walk)||(mode==='steam'&&OT.v>.5&&!OT.walk);if(!run||!xmQuiet())return;
  XM.waved=true;XM.busy=performance.now()+9000;xmCap('🎅','Santa is waving!',6000);xmJingle();setTimeout(()=>say(XMSAY.wave),2600);}

/* ---------- music: soft music-box carols (public domain tunes, played by the synth) ---------- */
/* [midi note, beats]; 0 = rest */
const XMSONG=[
  /* Jingle Bells (chorus) */
  {bpm:112,n:[[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[76,1],[74,1],[74,1],[76,1],[74,2],[79,2],
    [76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],[79,1],[79,1],[77,1],[74,1],[72,4]]},
  /* We Wish You a Merry Christmas */
  {bpm:120,n:[[74,1],[79,1],[79,.5],[81,.5],[79,.5],[78,.5],[76,1],[72,1],[76,1],[81,1],[81,.5],[83,.5],[81,.5],[79,.5],[78,1],[74,1],[74,1],[83,1],[83,.5],[84,.5],[83,.5],[81,.5],[79,1],[76,1],[74,.5],[74,.5],[76,1],[81,1],[78,1],[79,3]]}];
const XMUS={g:null,j:null,si:0,ni:0,at:0,want:false,quiet:false,gap:0};
const xmHz=m=>440*Math.pow(2,(m-69)/12);
function xmBell(out,f,t,dur,vol){const o=AC.createOscillator(),o2=AC.createOscillator(),g=AC.createGain(),g2=AC.createGain();o.type='sine';o2.type='sine';o.frequency.value=f;o2.frequency.value=f*2.01;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+dur);g2.gain.setValueAtTime(0,t);g2.gain.linearRampToValueAtTime(vol*.28,t+.008);g2.gain.exponentialRampToValueAtTime(.0005,t+dur*.45);
  o.connect(g);o2.connect(g2);g.connect(out);g2.connect(out);o.start(t);o2.start(t);o.stop(t+dur+.05);o2.stop(t+dur+.05);}
function xmJingle(){if(typeof AC==='undefined'||!AC||muted)return;if(!XMUS.j){XMUS.j=AC.createGain();XMUS.j.gain.value=1;XMUS.j.connect(master);}const t=AC.currentTime+.05,b=.24;
  [[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,3]].reduce((at,q)=>{xmBell(XMUS.j,xmHz(q[0]),t+at*b,Math.max(.5,q[1]*b*1.6),.05);return at+q[1];},0);
  if(typeof noiseBuf!=='undefined'&&noiseBuf)for(let i=0;i<10;i++){const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),tt=t+i*b;s.buffer=noiseBuf;f.type='highpass';f.frequency.value=7000;g.gain.setValueAtTime(.022,tt);g.gain.exponentialRampToValueAtTime(.0005,tt+.09);s.connect(f);f.connect(g);g.connect(XMUS.j);s.start(tt,Math.random());s.stop(tt+.12);}}
function xmMusic(){if(typeof AC==='undefined'||!AC)return;const want=mode==='menu'&&xmOn()&&XM.mus&&!muted&&!document.hidden,quiet=want&&xmQuiet();
  if(!XMUS.g){XMUS.g=AC.createGain();XMUS.g.gain.value=0;XMUS.g.connect(master);}
  if(want!==XMUS.want||quiet!==XMUS.quiet){XMUS.want=want;XMUS.quiet=quiet;XMUS.g.gain.setTargetAtTime(quiet?1:0,AC.currentTime,quiet?.7:.06);}
  if(!want){XMUS.at=0;return;}const now=AC.currentTime;if(XMUS.at<now)XMUS.at=now+.3;
  while(XMUS.at<now+.5){const S=XMSONG[XMUS.si],q=S.n[XMUS.ni],b=60/S.bpm;if(q[0])xmBell(XMUS.g,xmHz(q[0]),XMUS.at,Math.max(.45,q[1]*b*1.5),.032);if(q[1]>=1&&XMUS.ni%4===0&&q[0])xmBell(XMUS.g,xmHz(q[0]-24),XMUS.at,q[1]*b*1.4,.016);
    XMUS.at+=q[1]*b;if(++XMUS.ni>=S.n.length){XMUS.ni=0;XMUS.si=(XMUS.si+1)%XMSONG.length;XMUS.at+=2.5;}}}

/* ---------- every frame (called by snUpd) ---------- */
const _xv2=new THREE.Vector2();
function xmUpd(dt){XM.t+=dt;XMU.uT.value=XM.t;
  if(XM.cur&&XM.cur.g.visible){renderer.getDrawingBufferSize(_xv2);XMU.uPx.value=_xv2.y/(2*Math.tan(cam.fov*Math.PI/360));}
  if(mode!==XM.mode){XM.mode=mode;XM.waved=false;XM.holi=false;XM.common=false;XM.ht=0;xmSantaStop();const now=performance.now();XM.santa.next=now+(mode==='menu'?45e3:75e3+Math.random()*45e3);}
  try{xmMusic();}catch(e){}
  if(!xmOn()||!XM.cur){if(XM.santa.run)xmSantaStop();return;}
  xmSantaUpd(dt);xmWaveUpd(XM.t);
  const now=performance.now(),out=mode==='menu'?1:(typeof snOut==='function'?snOut():0);
  if(!XM.santa.run&&now>XM.santa.next&&out>.6&&(mode==='menu'||xmQuiet())&&/^(menu|train|fly|acela|steam|tunnel|subway)$/.test(mode)&&!(mode==='fly'&&typeof FL!=='undefined'&&FL.phase==='pick')){
    XM.santa.next=now+(mode==='menu'?100e3+Math.random()*60e3:240e3+Math.random()*120e3);xmSantaGo();}
  /* one-off words: the holiday train as it pulls out, the big tree on Boston Common from the plane */
  if(mode==='steam'&&!XM.holi&&OT.v>2&&!OT.walk&&xmQuiet()&&performance.now()-((XM.ht=XM.ht||performance.now()))>9000){XM.holi=true;xmCap('🎄','A holiday train!',5000);say(XMSAY.holiday);}
  if(mode==='fly'&&!XM.common&&xmQuiet()){const dx=cam.position.x+548,dz=cam.position.z+376;if(dx*dx+dz*dz<520*520&&cam.position.y<700){XM.common=true;xmCap('🎄','The Boston Common tree!',5000);say(XMSAY.common);}}}
window.__xmSanta=()=>xmSantaGo();

/* ---------- learning: Christmas questions join the seasons questions while it is Christmas ---------- */
function xmQuiz(){if(lr(3)===0){const n=1+lr(5),w=lshuf([1,2,3,4,5,6].filter(x=>x!==n));return lq(LXCOUNT.q,LXCOUNT.say,''+n,[''+w[0],''+w[1]],LXCOUNT.yes[n],'🎁'.repeat(n));}
  const x=lpick(LXMAS);return lq(x[0],x[0],x[1],x[2],x[3],x[4]);}
if(typeof LGEN!=='undefined'&&LGEN.seas){const s0=LGEN.seas;LGEN.seas=function(){if(xmOn()&&lr(3)===0)return xmQuiz();return s0();};}

/* ---------- the switch in the season picker (only shown in winter) ---------- */
function xmDraw(){const O=document.getElementById('sopts');if(!O)return;let u=XM.ui;
  if(!u){u=XM.ui=document.createElement('div');u.id='xmopts';u.style.cssText='display:flex;gap:8px;margin-top:10px;flex-wrap:wrap';O.after(u);
    u.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k==='x'){xmSet(!XM.on);say(XM.on?XMSAY.on:XMSAY.off);try{snd.chime();}catch(x){}}else{XM.mus=!XM.mus;try{localStorage.setItem('tb_xmus',XM.mus?'1':'0');}catch(x){}try{snd.ding();}catch(x){}}xmDraw();};}
  const win=typeof SNST!=='undefined'&&SNST.cur==='winter';u.style.display=win?'flex':'none';
  const st=(on)=>'flex:1 1 180px;min-height:46px;border-radius:16px;border:3px solid '+(on?'#1f8f49':'#1d2440')+';background:'+(on?'#35c46a':'#fff')+';color:'+(on?'#fff':'#1d2440')+';font:inherit;font-weight:800;font-size:16px;padding:4px 10px;touch-action:manipulation;cursor:pointer';
  u.innerHTML='<button data-k="x" style="'+st(XM.on)+'">🎄 Christmas: '+(XM.on?'ON':'OFF')+'</button><button data-k="m" style="'+st(XM.on&&XM.mus)+'"'+(XM.on?'':' disabled')+'>🎵 Carols on the home screen: '+(XM.mus?'ON':'OFF')+'</button>';}
/* the scene may already be dressed for winter before this file loaded */
if(typeof SNST!=='undefined'&&SNST.scene)try{xmApply(SNST.scene,SNST.applied);}catch(e){console.warn('xmas',e);}
