'use strict';
/* =====================================================================
   acela_cars.js : the Fast Train's own cars, with insides to walk through.
   afxBuildTrain() -> 6 cars, front to back:
     power car with the driver's cab, first class, cafe car, quiet car,
     business class, and the back power car (a second cab at the end).
   Car axes: +z = front (direction of travel), +x = LEFT of travel, y up,
   y=0 at the ground, rail top y=.33, floor top AFX.F.
   Everything is built from small coloured pieces and baked (afxBake) into a
   handful of vertex-coloured meshes per car, so a car costs only a few draw
   calls. Groups marked userData.dyn and meshes marked userData.keep stay
   separate so they can move or change colour.
   AFXW holds every walk stop: p = eye, look = where the eye looks (car frame),
   e = emoji, t = caption, say = spoken line. Each one teaches something that
   is in view from that spot; counts in the words match what is built.
   ===================================================================== */
const AFX={F:1.25,mats:{},K:{},lab:{},A:null,S:2048,seed:11,BODY:'#e3e7ec',BAND:'#1d2a40',STR:'#2a6fc0',RED:'#c8312b',IN:'#eef0f3',WORD:'FAST TRAIN'};
const AFXW={
  cab:[
    {p:[.62,2.95,4.15],look:[-.62,2.45,5.35],e:'🧑‍✈️',t:'The driver drives the train',say:'This is the driver. She drives the fast train. Her job is to watch the track and keep us safe.'},
    {p:[.15,3.0,5.55],look:[-.55,2.4,6.4],e:'🖥️',t:'The speed screen',say:'This screen shows how fast we go. A big number means fast. A small number means slow.'},
    {p:[.3,2.9,5.15],look:[.18,2.26,6.12],e:'🔴',t:'Four round buttons',say:'Count the round buttons. One, two, three, four. Red, yellow, green, and blue.'},
    {p:[.05,2.75,5.45],look:[0,5.9,40],e:'⚡',t:'The wire up high',say:'See the wire up high? An arm on the roof touches the wire. Electricity comes down the arm and makes the train go!'},
    {p:[.38,2.85,-2.1],look:[-.5,2.5,-3.25],e:'🔋',t:'The power room',say:'This is the power room. Electricity from the wire goes into the big boxes. Then the motors turn the wheels. Zoom!'}],
  first:[
    {p:[-.2,3.05,9.8],look:[-.6,1.9,5.8],e:'💺',t:'Big comfy seats',say:'This is first class. The seats are big, blue, and soft. Lots of room for your legs.'},
    {p:[.22,3.2,2.35],look:[1,2.15,3.25],e:'💻',t:'A man on his laptop',say:'A man works on his laptop. Tap, tap, tap. He can do his job on the train.'}],
  cafe:[
    {p:[.4,2.85,2.9],look:[-1.1,2.55,-.3],e:'☕',t:'The cafe car',say:'This is the cafe car. The attendant sells food and drinks. Her job is to help you. Hello!'},
    {p:[.85,2.75,1.5],look:[-.6,2.45,1.5],e:'🔺',t:'Circle, square, triangle',say:'Look in the glass case. A round cookie, a square sandwich, and a triangle sandwich. Circle, square, triangle!'},
    {p:[.35,2.65,.35],look:[-.6,2.45,.15],e:'🍵',t:'A hot drink',say:'A hot drink. See the steam go up? Hot, hot! Blow on it before you drink.'},
    {p:[.35,2.65,-.7],look:[-.6,2.4,-.75],e:'🥤',t:'A big cup and a small cup',say:'A big cup and a small cup. The orange cup is big. The green cup is small.'},
    {p:[.35,2.7,-1.75],look:[-.6,2.3,-1.85],e:'🍎',t:'Apples and bananas',say:'Count the red apples. One, two, three. And two yellow bananas. Yum!'}],
  quiet:[
    {p:[-.05,2.75,8.2],look:[.96,2.6,10.65],e:'🤫',t:'The quiet car',say:'This is the quiet car. Shh! We use whisper voices here, so people can rest.'},
    {p:[-.12,2.85,5.85],look:[.45,2.6,5.05],e:'😴',t:'Shh, he is sleeping',say:'This man is fast asleep. His eyes are closed. Zzz. Shh, quiet please.'},
    {p:[.12,2.85,1.2],look:[-.48,2.3,.5],e:'📕',t:'A lady reads a book',say:'A lady reads a book. Her book is red. She turns the pages very quietly.'}],
  biz:[
    {p:[-.25,2.55,6.25],look:[.85,1.8,8.05],e:'🧳',t:'A big and a small suitcase',say:'Suitcases ride on the rack. A big red suitcase and a small blue suitcase. Which one is big?'},
    {p:[-.32,3.1,2.55],look:[.78,2.07,3.05],e:'🧩',t:'A puzzle at the table',say:'A girl does a puzzle at the table. Count the pieces. One, two, three, four. Red, blue, yellow, green!'},
    {p:[.15,2.95,-1.55],look:[-.35,2.3,-2.65],e:'🎫',t:'Tickets, please!',say:'The conductor checks the tickets. Beep! She scans the ticket on the phone. That is her job.'},
    {p:[.5,2.6,-4.75],look:[30,2.0,-3],e:'🪟',t:'Look out the window',say:'Look out the window. The poles near the track zoom by so fast. The far away hills go slow.'},
    {p:[.35,2.95,-6.85],look:[-.27,3.2,-7.95],e:'🚻',t:'The bathroom light',say:'The bathroom door has a little light. Red means someone is inside. Green means it is free.'}],
  tail:[
    {p:[0,3.0,-5.9],look:[0,1.3,-60],e:'🛤️',t:'Bye-bye, track!',say:'This is the very back of the train. Look back at the track. The rails get smaller and smaller, far, far away.'}]};
const afxR=()=>(AFX.seed=(AFX.seed*16807)%2147483647)/2147483647;
const afxM4=new THREE.Matrix4();
/* build-time materials only carry a colour and a kind. kinds: x outside paint, m shiny metal, i inside (glows a little, readable in tunnels), g lamp (unlit), w window glass */
function afxK(c,k){const key=k+c;let m=AFX.mats[key];if(!m){m=new THREE.MeshStandardMaterial({color:C(c)});m.userData.k=k;AFX.mats[key]=m;}return m;}
const afxX=c=>afxK(c,'x'),afxI=c=>afxK(c,'i'),afxG=c=>afxK(c,'g'),afxMe=c=>afxK(c,'m');
function afxAtlas(){if(AFX.A)return AFX.A;const c=document.createElement('canvas');c.width=c.height=AFX.S;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=ANISO;return AFX.A={c,g:c.getContext('2d'),t,x:0,y:0,h:0};}
function afxMat(k){if(AFX.K[k])return AFX.K[k];let m;
  if(k==='g')m=new THREE.MeshBasicMaterial({vertexColors:true});
  else if(k==='m')m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.85});
  else if(k==='x')m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.35});
  else if(k==='i'){m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n\ttotalEmissiveRadiance=vColor.rgb*.38;');};}
  else if(k==='w')m=new THREE.MeshStandardMaterial({color:C('#9fc4dc'),transparent:true,opacity:.18,roughness:.08,metalness:.1,side:THREE.DoubleSide,depthWrite:false});
  else if(k==='a'){const t=afxAtlas().t;m=new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.4,alphaTest:.4,roughness:.85});}
  else if(k==='e')m=new THREE.MeshStandardMaterial({map:afxAtlas().t,alphaTest:.4,roughness:.5,metalness:.1});
  else m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:.05});
  return AFX.K[k]=m;}
function afxBake(root){
  root.updateMatrixWorld(true);
  const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),mm=new THREE.Matrix4(),n3=new THREE.Matrix3(),v=new THREE.Vector3(),B={},kill=[],subs=[];
  const add=o=>{const k=o.material.userData.k,g=o.geometry,pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv,ix=g.index,b=B[k]||(B[k]={P:[],N:[],C:[],U:[],I:[],n:0}),col=o.material.color,base=b.n;
    mm.multiplyMatrices(inv,o.matrixWorld);n3.getNormalMatrix(mm);const flip=mm.determinant()<0;
    for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(mm);b.P.push(v.x,v.y,v.z);v.fromBufferAttribute(na,i).applyMatrix3(n3).normalize();b.N.push(v.x,v.y,v.z);b.C.push(col.r,col.g,col.b);if(ua)b.U.push(ua.getX(i),ua.getY(i));else b.U.push(0,0);}
    b.n+=pa.count;const n=ix?ix.count:pa.count;for(let i=0;i<n;i+=3){const a=base+(ix?ix.getX(i):i),c1=base+(ix?ix.getX(i+1):i+1),c2=base+(ix?ix.getX(i+2):i+2);if(flip)b.I.push(a,c2,c1);else b.I.push(a,c1,c2);}};
  const walk=o=>{for(let i=0;i<o.children.length;i++){const ch=o.children[i];if(ch.userData.dyn){subs.push(ch);continue;}if(ch.isMesh&&!ch.isInstancedMesh&&ch.material&&ch.material.userData&&ch.material.userData.k&&!ch.userData.keep){add(ch);kill.push(ch);}walk(ch);}};
  walk(root);kill.forEach(o=>{o.parent.remove(o);o.geometry.dispose();});
  const prune=o=>{for(let i=o.children.length-1;i>=0;i--){const ch=o.children[i];if(ch.userData.dyn||ch.isMesh||ch.isSprite)continue;prune(ch);if(!ch.children.length)o.remove(ch);}};prune(root);
  for(const k in B){const b=B[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.N,3));
    if(k==='a'||k==='e')g.setAttribute('uv',new THREE.Float32BufferAttribute(b.U,2));else if(k!=='w')g.setAttribute('color',new THREE.Float32BufferAttribute(b.C,3));
    g.setIndex(b.n>65535?new THREE.Uint32BufferAttribute(b.I,1):new THREE.Uint16BufferAttribute(b.I,1));g.computeBoundingSphere();const m=new THREE.Mesh(g,afxMat(k));m.matrixAutoUpdate=false;m.userData.baked=true;if(k==='w')m.renderOrder=2;root.add(m);}
  subs.forEach(afxBake);return root;}
/* ---- small building blocks ---- */
function afxCy(rt,rb,h,mat,x,y,z,p,seg,ax){const m=cyl(rt,rb,h,mat,x,y,z,p,seg||10);if(ax==='z')m.rotation.x=Math.PI/2;else if(ax==='x')m.rotation.z=Math.PI/2;return m;}
function afxSp(r,mat,x,y,z,p,sx,sy,sz,ws,hs){const m=new THREE.Mesh(new THREE.SphereGeometry(r,ws||10,hs||7),mat);m.position.set(x,y,z);if(sx)m.scale.set(sx,sy,sz);p.add(m);return m;}
function afxGr(p,x,y,z,ry,dyn){const g=new THREE.Group();g.position.set(x||0,y||0,z||0);g.rotation.y=ry||0;if(dyn)g.userData.dyn=true;if(p)p.add(g);return g;}
function afxRb(w,h,d,mat,x,y,z,p,rx,ry,rz){const m=box(w,h,d,mat,x,y,z,p);m.rotation.set(rx||0,ry||0,rz||0);return m;}
function afxArc(p,mat,hw,rise,len,x,y,z,seg){const m=new THREE.Mesh(new THREE.CylinderGeometry(hw,hw,len,seg||12,1,false,Math.PI/2,Math.PI),mat);m.rotation.x=Math.PI/2;m.scale.set(1,1,rise/hw);m.position.set(x,y,z);p.add(m);return m;}
/* a picture or words from the shared atlas. kind 'a' = inside (glows a little), 'e' = outside paint. The plane faces +z before ry/rx. */
function afxLab(p,w,h,pw,ph,draw,x,y,z,ry,rx,key,kind,pad){const A=afxAtlas(),S=AFX.S;let r=key&&AFX.lab[key];
  if(!r){if(A.x+pw+6>S){A.x=0;A.y+=A.h+6;A.h=0;}r=[A.x+2,A.y+2,pw,ph];A.x+=pw+6;A.h=Math.max(A.h,ph);if(A.y+ph+4>S)console.error('afx atlas full');const c=A.g;c.save();c.translate(r[0],r[1]);if(pad){c.fillStyle=pad;c.fillRect(-3,-3,pw+6,ph+6);}c.beginPath();c.rect(0,0,pw,ph);c.clip();draw(c,pw,ph);c.restore();A.t.needsUpdate=true;if(key)AFX.lab[key]=r;}
  const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(r[0]+uv.getX(i)*r[2])/S,1-(r[1]+(1-uv.getY(i))*r[3])/S);
  const m=new THREE.Mesh(g,afxK('#ffffff',kind||'a'));m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0,'YXZ');p.add(m);return m;}
function afxTxt(p,txt,w,h,col,x,y,z,ry,o){o=o||{};const ph=o.px||64,pw=Math.min(1024,Math.max(16,Math.round(ph*w/h)));
  return afxLab(p,w,h,pw,ph,(c,W,H)=>{if(o.bg){c.fillStyle=o.bg;c.fillRect(0,0,W,H);}c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';let f=H*(o.f||.72);const ff='px Arial,Helvetica,sans-serif';c.font='800 '+f+ff;while(c.measureText(txt).width>W-H*.3&&f>8){f-=2;c.font='800 '+f+ff;}c.fillText(txt,W/2,H/2+f*.05);},x,y,z,ry,o.rx,txt+col+(o.bg||'')+pw,o.kind,o.bg);}
function afxGaps(z0,z1,holes){const hs=holes.map(h=>[h[0]-h[1]/2,h[0]+h[1]/2]).sort((a,b)=>a[0]-b[0]),out=[];let a=z0;hs.forEach(h=>{if(h[0]>a+.001)out.push([a,h[0]]);a=Math.max(a,h[1]);});if(z1>a+.001)out.push([a,z1]);return out;}
function afxTruck(g,z){const K=afxX('#24272c'),r=.45,y=.33+r,wb=2.6;[wb/2,-wb/2].forEach(dz=>{[1,-1].forEach(s=>{afxCy(r,r,.13,afxX('#30333a'),s*.75,y,z+dz,g,14,'x');afxCy(r*.45,r*.45,.15,afxX('#8a9099'),s*.76,y,z+dz,g,8,'x');});afxCy(.07,.07,1.5,K,0,y,z+dz,g,6,'x');});
  [1,-1].forEach(s=>{box(.14,.32,wb+.9,K,s*.98,y+.08,z,g);afxCy(.13,.13,.3,afxX(AFX.RED),s*.98,y+.36,z,g,8);});box(2.1,.22,.7,K,0,y+.18,z,g);}
/* a person. Faces +z, feet at y=0. o.sit = seat height. aL/aR = [shoulder swing (minus = forward), elbow bend, spread]. */
function afxMan(p,x,y,z,ry,o){o=o||{};const g=afxGr(p,x,y,z,ry),I=afxI,sk=I(o.skin||'#f0c9a4'),sh=I(o.shirt||'#3f6ea8'),pa=I(o.pants||'#2b3040'),so=I(o.shoe||'#1c1c1e'),sit=o.sit||0,hip=sit?sit+.06:.8,hy=hip+.78;g.scale.setScalar(o.k||1);
  [1,-1].forEach(s=>{if(sit){box(.17,.15,.48,pa,s*.11,sit+.08,.2,g);box(.15,sit,.15,pa,s*.11,sit/2,.42,g);box(.16,.08,.26,so,s*.11,.04,.47,g);}else{box(.17,.8,.19,pa,s*.11,.4,0,g);box(.17,.08,.28,so,s*.11,.04,.04,g);}
    const a=o[s>0?'aL':'aR']||[0,0,0],A=afxGr(g,s*.29,hip+.5,0);A.rotation.set(a[0]||0,0,s*(a[2]||0));box(.12,.3,.13,sh,0,-.15,0,A);const E=afxGr(A,0,-.3,0);E.rotation.x=a[1]||0;box(.11,.28,.12,sh,0,-.14,0,E);afxSp(.065,sk,0,-.31,0,E,0,0,0,8,6);g.userData[s>0?'hL':'hR']=E;});
  box(.44,.56,.25,sh,0,hip+.28,0,g);if(o.dress){if(sit)box(.44,.16,.56,I(o.dress),0,sit+.1,.2,g);else cyl(.2,.36,.6,I(o.dress),0,hip-.22,0,g,10);}
  if(o.vest)box(.46,.4,.27,I(o.vest),0,hip+.34,0,g);if(o.tie)box(.06,.3,.02,I(o.tie),0,hip+.38,.13,g);if(o.btn)[.12,.27,.42].forEach(q=>box(.04,.04,.02,I(o.btn),0,hip+q,.14,g));if(o.badge)box(.1,.07,.02,I(o.badge),.12,hip+.44,.135,g);
  cyl(.06,.06,.1,sk,0,hip+.6,0,g,6);const hd=afxGr(g,0,hy,0);hd.rotation.set(o.nod||0,0,o.tilt||0);afxSp(.155,sk,0,0,0,hd);
  if(o.shut)[1,-1].forEach(s=>box(.06,.014,.02,I('#1b1b1b'),s*.06,.015,.15,hd));else[1,-1].forEach(s=>box(.035,.035,.02,I('#1b1b1b'),s*.06,.02,.148,hd));
  box(.07,.02,.02,I(o.shut?'#b0645c':'#a8322c'),0,-.065,.146,hd);
  if(o.glasses){[1,-1].forEach(s=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.04,.009,4,12),I('#222222'));r.position.set(s*.06,.02,.152);hd.add(r);});box(.04,.01,.01,I('#222222'),0,.025,.155,hd);}
  if(o.hair!==0){afxSp(.165,I(o.hair||'#4a3321'),0,.035,-.035,hd,1,.92,1);if(o.long)box(.3,.3,.1,I(o.hair||'#4a3321'),0,-.12,-.12,hd);if(o.bun)afxSp(.08,I(o.hair||'#4a3321'),0,.12,-.15,hd,0,0,0,8,6);}
  if(o.hat==='cap'){const hc=o.hatC||'#1f2f55';cyl(.165,.17,.1,I(hc),0,.15,0,hd,10);box(.22,.02,.14,I(hc),0,.11,.17,hd);if(o.hatB)box(.08,.05,.01,I(o.hatB),0,.15,.168,hd);}
  else if(o.hat==='head')[1,-1].forEach(s=>{afxSp(.05,I('#2b2f36'),s*.16,0,0,hd,0,0,0,8,6);});
  g.userData.hy=hy;g.userData.hip=hip;return g;}
/* a seat: faces +z. big = first class */
function afxSeat(g,x,z,c,big,ry){const I=afxI,F=AFX.F,w=big?.64:.46,q=afxGr(g,x,F,z,ry||0);box(w,.16,big?.58:.5,I(c),0,.47,.02,q);box(w*.5,.38,.3,I('#3a3f48'),0,.2,0,q);
  afxRb(w,big?1:.82,.14,I(c),0,big?.98:.9,-.27,q,-.12,0,0);box(w*.82,.2,.1,I('#e8ecf2'),0,big?1.52:1.36,-.33,q);[1,-1].forEach(s=>box(.07,.08,big?.5:.42,I(big?c:'#4a505a'),s*(w/2+.02),.68,0,q));return q;}
/* the body of a passenger car: walls built round real window holes, floor, ceiling and lights, roof, ends with doorways and gangways, trucks, lettering */
function afxShell(o){
  const g=new THREE.Group(),L=o.L||22,H=L/2,F=AFX.F,X=afxX,I=afxI,G=afxG,y0=o.wy0||2.02,y1=o.wy1||2.98,E=H-.3,body=o.body||AFX.BODY,band=AFX.BAND,inC=o.inC||AFX.IN,inLo=o.inLo||'#d5dae1';
  box(2.9,.36,L-.1,X('#2a2d33'),0,1.0,0,g);box(2.84,.06,2*E,I(o.flC||'#34466a'),0,F-.03,0,g);box(2.84,.06,2*E,I('#f6f7f9'),0,3.65,0,g);
  [1,-1].forEach(s=>box(.18,.02,2*E-1.2,G('#fffbe8'),s*.62,3.615,0,g));
  [1,-1].forEach(s=>{const W=(o.wins&&o.wins[s>0?'l':'r'])||[];
    box(.06,y0-.9,L,X(body),s*1.47,(y0+.9)/2,0,g);box(.05,y0-F,2*E,I(inLo),s*1.41,(y0+F)/2,0,g);
    afxGaps(-H,H,W).forEach(q=>{const l=q[1]-q[0],z=(q[0]+q[1])/2;box(.06,y1-y0,l,X(band),s*1.47,(y0+y1)/2,z,g);});
    afxGaps(-E,E,W).forEach(q=>{const l=q[1]-q[0],z=(q[0]+q[1])/2;box(.05,y1-y0,l,I(inC),s*1.41,(y0+y1)/2,z,g);});
    box(.06,3.74-y1,L,X(body),s*1.47,(3.74+y1)/2,0,g);box(.05,3.62-y1,2*E,I(inC),s*1.41,(3.62+y1)/2,0,g);
    W.forEach(w=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w[1],y1-y0),afxK('#ffffff','w'));m.position.set(s*1.44,(y0+y1)/2,w[0]);m.rotation.y=s*Math.PI/2;g.add(m);box(.1,.04,w[1]+.04,I('#b9c0c9'),s*1.37,y0,w[0],g);box(.06,.04,w[1]+.04,I('#c9ced6'),s*1.39,y1,w[0],g);});
    box(.02,.11,L,X(AFX.STR),s*1.505,y0-.2,0,g);box(.02,.05,L,X(AFX.RED),s*1.505,y0-.34,0,g);
    /* doors on the outside near each end, with a small window */
    [H-1.4,-H+1.4].forEach(z=>{box(.02,2.2,1.05,X('#cfd4db'),s*1.5,1.0+1.1,z,g);box(.025,2.24,.03,X('#7a828c'),s*1.505,2.1,z+.54,g);box(.025,2.24,.03,X('#7a828c'),s*1.505,2.1,z-.54,g);box(.026,.6,.5,X(band),s*1.51,2.55,z,g);});
    if(o.word!=='')afxTxt(g,o.word||AFX.WORD,4.2,.42,'#1d2a40',s*1.506,(3.74+y1)/2,o.wordZ||0,s*Math.PI/2,{bg:body,kind:'e'});
    if(o.name)afxTxt(g,o.name,o.nameW||2.4,.3,AFX.STR,s*1.506,1.42,H-3.1,s*Math.PI/2,{bg:body,kind:'e'});});
  /* ends: a doorway, then a gangway to the next car */
  [1,-1].forEach(d=>{const zo=d*E,zi=d*(E-.06);[1,-1].forEach(s=>{box(.92,2.5,.06,X('#c9ced6'),s*.96,F+1.2,zo,g);box(.92,2.37,.06,I(inC),s*.96,F+1.185,zi,g);box(.16,2.3,.3,I('#1b1d21'),s*.62,F+1.15,d*(H-.15),g);box(.05,2.2,.05,I('#9aa1ab'),s*.52,F+1.1,zi-d*.03,g);});
    box(1.0,.37,.06,X('#c9ced6'),0,F+2.33,zo,g);box(1.0,.27,.06,I(inC),0,F+2.28,zi,g);box(1.4,.12,.3,I('#1b1d21'),0,F+2.33,d*(H-.15),g);box(1.24,.05,.32,I('#6e737b'),0,F-.025,d*(H-.15),g);
    box(.22,.22,.6,X('#1a1a1c'),0,.85,d*(H-.05),g);});
  afxArc(g,X('#cdd2d9'),1.5,.42,L,0,3.74,0);box(1.4,.18,3,X('#9aa1ab'),0,4.18,H-5,g);box(1.4,.18,3,X('#9aa1ab'),0,4.18,-H+5,g);
  box(2.95,.55,L-4,X('#8a9099'),0,.78,0,g);afxTruck(g,H-3.2);afxTruck(g,-H+3.2);
  /* luggage shelves over the seats */
  if(o.racks!==false)[1,-1].forEach(s=>{box(.46,.03,2*E-2.6,I('#c3c9d1'),s*1.17,3.18,0,g);box(.03,.08,2*E-2.6,I('#9aa1ab'),s*.95,3.2,0,g);});
  return g;}
function afxZoned(p,geo,fn,kind,x,y,z,sx,sy,sz){const P=geo.attributes.position,ix=geo.index,by={},v=new THREE.Vector3();for(let i=0;i<ix.count;i+=3){v.set(0,0,0);for(let k=0;k<3;k++)v.x+=P.getX(ix.getX(i+k))/3,v.y+=P.getY(ix.getX(i+k))/3,v.z+=P.getZ(ix.getX(i+k))/3;const c=fn(v.x,v.y,v.z);(by[c]||(by[c]=[])).push(ix.getX(i),ix.getX(i+1),ix.getX(i+2));}
  for(const c in by){const g=geo.clone();g.setIndex(by[c]);const m=new THREE.Mesh(g,afxK(c,kind||'x'));m.position.set(x,y,z);m.scale.set(sx,sy,sz);p.add(m);}}
function afxFin(g){g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});afxBake(g);return g;}
/* ================= the power cars: cab, power room, pantograph ================= */
function afxPower(tail){
  const g=new THREE.Group(),X=afxX,I=afxI,G=afxG,Me=afxMe,F=AFX.F,PI=Math.PI,body=AFX.BODY,ZC=2.6,ZN=5.0;
  box(2.9,.36,15,X('#2a2d33'),0,1.0,-2.5,g);box(2.84,.06,ZN+9.7,I('#3a404a'),0,F-.03,(ZN-9.7)/2,g);box(2.84,.06,ZN+9.7,I('#f2f3f5'),0,3.65,(ZN-9.7)/2,g);
  /* outside skin from the back end to the nose */
  const cw=[[4.15,1.7]];
  [1,-1].forEach(s=>{box(.06,2.84,ZC+10,X(body),s*1.47,2.32,(ZC-10)/2,g);
    afxGaps(ZC,ZN,cw).forEach(q=>{const l=q[1]-q[0],z=(q[0]+q[1])/2;box(.06,.95,l,X(AFX.BAND),s*1.47,2.6,z,g);});box(.06,1.13-.0,ZN-ZC,X(body),s*1.47,1.6,(ZC+ZN)/2,g);box(.06,.67,ZN-ZC,X(body),s*1.47,3.405,(ZC+ZN)/2,g);
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.95),afxK('#ffffff','w'));gl.position.set(s*1.44,2.6,4.15);gl.rotation.y=s*PI/2;g.add(gl);
    /* inside of the cab walls, round the side window */
    box(.05,.95,ZN+.9-ZC,I('#d9dde3'),s*1.39,F+.43,(ZC+ZN+.9)/2,g);box(.05,.6,ZN+.9-ZC,I('#e8eaee'),s*1.39,3.32,(ZC+ZN+.9)/2,g);[[ZC,3.3],[5.0,ZN+.9]].forEach(q=>box(.05,.95,q[1]-q[0],I('#e8eaee'),s*1.39,2.6,(q[0]+q[1])/2,g));
    /* grilles and stripes on the power room */
    for(let i=0;i<4;i++)box(.02,.7,1.6,X('#5a616b'),s*1.505,3.05,-1-i*2.2,g);box(.02,.11,14.4,X(AFX.STR),s*1.505,1.82,-2.6,g);box(.02,.05,14.4,X(AFX.RED),s*1.505,1.68,-2.6,g);
    afxTxt(g,AFX.WORD,4.6,.5,'#1d2a40',s*1.506,2.3,-3.6,s*PI/2,{bg:body,kind:'e'});
    box(.02,2.2,.9,X('#cfd4db'),s*1.5,2.1,ZC-.6,g);box(.026,.55,.45,X(AFX.BAND),s*1.51,2.6,ZC-.6,g);});
  afxArc(g,X('#cdd2d9'),1.5,.42,ZN+10,0,3.74,(ZN-10)/2);
  /* the nose: smooth, with a dark windscreen; from inside the cab it cannot be seen, so the driver looks straight out */
  afxZoned(g,new THREE.SphereGeometry(1,64,40),(x,y,z)=>{const t=Math.acos(clamp(y/Math.hypot(x,y,z),-1,1))*180/Math.PI;return t<72&&t>14&&z>.2&&Math.abs(x)<.8*Math.hypot(x,z)+.02&&Math.abs(Math.atan2(x,z))<.85?AFX.BAND:t>95&&t<103.5&&z>-.3?AFX.STR:t>=103.5&&t<108&&z>-.3?AFX.RED:body;},'x',0,2.45,ZN-.4,1.5,1.7,5.4);
  [1,-1].forEach(s=>{afxSp(.17,G(tail?'#ff3b30':'#fff6cf'),s*.7,1.85,9.25,g,1,.7,.5,10,7);});
  /* cab inside: back wall with a doorway, dashboard, screens, buttons, the driver's chair */
  [1,-1].forEach(s=>{box(.92,2.37,.06,I('#e8eaee'),s*.96,F+1.185,ZC,g);});box(1,.27,.06,I('#e8eaee'),0,F+2.28,ZC,g);
  box(2.76,.98,.75,I('#2c313a'),0,F+.49,6.3,g);afxRb(2.76,.05,.62,I('#3b414c'),0,F+1.0,6.18,g,.22,0,0);
  [1,-1].forEach(s=>{afxRb(.06,1.4,1.35,I('#e8eaee'),s*1.24,2.95,6.35,g,0,-s*.42,0);afxRb(.08,1.3,.1,I('#bfc4cc'),s*.98,2.95,6.55,g,-.35,0,0);});
  afxRb(2.3,.3,.75,I('#e8eaee'),0,3.52,6.25,g,-.35,0,0);box(2.6,.25,.4,I('#2c313a'),0,F+1.1,6.66,g);
  /* screen two: a picture lesson - the arm on the roof touches the wire */
  afxLab(g,.62,.42,256,174,(c,w,h)=>{c.fillStyle='#0c2238';c.fillRect(0,0,w,h);c.strokeStyle='#ffd23f';c.lineWidth=5;c.beginPath();c.moveTo(0,22);c.lineTo(w,22);c.stroke();c.fillStyle='#e8ecf2';c.fillRect(40,118,176,40);c.fillStyle='#2a6fc0';c.fillRect(40,134,176,8);c.fillStyle='#1d2a40';for(let i=0;i<5;i++)c.fillRect(54+i*32,124,20,9);
    c.strokeStyle='#c9ced6';c.lineWidth=6;c.beginPath();c.moveTo(110,118);c.lineTo(150,70);c.lineTo(118,26);c.stroke();c.fillStyle='#c9ced6';c.fillRect(96,22,48,8);
    c.fillStyle='#ffd23f';c.beginPath();c.moveTo(178,34);c.lineTo(160,70);c.lineTo(174,70);c.lineTo(160,104);c.lineTo(196,62);c.lineTo(180,62);c.lineTo(192,34);c.closePath();c.fill();c.fillStyle='#2b2b2b';[60,196].forEach(x=>{c.fillRect(x-14,158,28,12);});},.45,2.4,6.42,PI,-.5,'pscreen');
  box(.68,.48,.05,I('#1a1d22'),.45,2.386,6.446,g).rotation.x=.5;
  /* four round buttons: red, yellow, green, blue */
  ['#e23d3d','#ffd23f','#35c46a','#2b7bd6'].forEach((c,i)=>{const b=afxCy(.06,.065,.05,G(c),.48-i*.2,2.27,6.12,g,14);b.rotation.x=.22;afxCy(.075,.075,.02,I('#1a1d22'),.48-i*.2,2.255,6.124,g,14).rotation.x=.22;});
  afxRb(.05,.05,.32,I('#c9ced6'),-.36,2.3,5.95,g,.9,0,0);box(.16,.08,.08,I('#1a1d22'),-.36,2.43,5.86,g);
  /* the driver's chair */
  const ch=afxGr(g,-.62,F,4.95);box(.56,.14,.52,I('#22262d'),0,.5,0,ch);box(.12,.42,.12,I('#5a616b'),0,.22,0,ch);afxRb(.56,.78,.12,I('#22262d'),0,.95,-.27,ch,-.1,0,0);box(.4,.2,.1,I('#22262d'),0,1.42,-.32,ch);
  /* power room: big grey boxes either side of a narrow corridor, a lightning sign, a doorway at the back */
  const pc='#6f7782';[1,-1].forEach(s=>{[[-8.6,-5.2],[-4.9,-1.6],[-1.3,1.6]].forEach((q,i)=>{const z=(q[0]+q[1])/2,l=q[1]-q[0];box(.82,2.1,l,I(i===1&&s<0?'#6d7f95':pc),s*.95,F+1.05,z,g);box(.02,1.8,l-.2,I('#a3aab3'),s*.53,F+1.05,z,g);for(let k=0;k<3;k++)box(.02,.06,l-.4,I('#5a616b'),s*.52,F+.5+k*.6,z,g);});
    box(.92,2.37,.06,I('#e8eaee'),s*.96,F+1.185,-9.64,g);box(.16,2.3,.3,I('#1b1d21'),s*.62,F+1.15,-9.85,g);});
  box(1,.27,.06,I('#e8eaee'),0,F+2.28,-9.64,g);box(1.4,.12,.3,I('#1b1d21'),0,F+2.33,-9.85,g);box(1.24,.05,.32,I('#6e737b'),0,F-.025,-9.85,g);box(.22,.22,.6,X('#1a1a1c'),0,.85,-9.95,g);
  afxLab(g,.8,.8,160,160,(c,w,h)=>{c.fillStyle='#ffd23f';c.beginPath();c.moveTo(w/2,6);c.lineTo(w-6,h-8);c.lineTo(6,h-8);c.closePath();c.fill();c.strokeStyle='#1b1b1b';c.lineWidth=8;c.stroke();c.fillStyle='#1b1b1b';c.beginPath();c.moveTo(88,38);c.lineTo(62,96);c.lineTo(80,96);c.lineTo(66,138);c.lineTo(104,82);c.lineTo(86,82);c.lineTo(100,38);c.closePath();c.fill();},-.505,2.5,-3.25,PI/2,0,'bolt');
  for(let k=0;k<3;k++)box(.04,.04,.9,I('#2b2f36'),-.52,1.95+k*.4,-1.9,g);[1,-1].forEach(s=>box(.18,.02,13,G('#fffbe8'),s*.2,3.615,-3.2,g));
  /* pantograph up on the roof, touching the wire */
  const pm=X('#3a3f48');box(1.6,.2,2.2,pm,0,4.24,-6.2,g);[[-.5,1],[.5,1]].forEach(q=>afxCy(.08,.1,.3,X('#d9d2b0'),q[0],4.2,-6.2+q[1]*.8,g,6));
  {const a=afxRb(.1,.1,2.0,pm,0,5.0,-6.75,g,-.86,0,0);const b=afxRb(.1,.1,2.0,pm,0,6.15,-6.75,g,.86,0,0);box(1.9,.08,.3,afxX('#22262b'),0,6.83,-6.1,g);[1,-1].forEach(s=>box(.12,.12,.12,pm,s*.4,6.75,-6.1,g));box(.5,.06,.06,pm,0,5.6,-6.1,g);}
  afxTruck(g,6.4);afxTruck(g,-6.6);box(2.95,.55,14,X('#8a9099'),0,.78,-2.6,g);
  return g;}
function afxCabCar(){const g=afxPower(false),I=afxI,F=AFX.F;
  /* the driver: navy uniform, a headset, hands on the controls */
  const dr=afxMan(g,-.62,F,4.98,0,{sit:.56,shirt:'#1f2f55',pants:'#1f2f55',hair:'#6b3a1c',bun:1,skin:'#c99772',hat:'head',badge:'#ffd23f',aR:[-1.05,-.35,0],aL:[-1.15,-.25,.05]});
  /* the speed screen is drawn live, so it is its own mesh */
  const sc=document.createElement('canvas');sc.width=256;sc.height=176;const st=new THREE.CanvasTexture(sc);st.encoding=THREE.sRGBEncoding;
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(.62,.42),new THREE.MeshBasicMaterial({map:st}));sm.position.set(-.55,2.4,6.42);sm.rotation.set(-.5,Math.PI,0,'YXZ');sm.userData.keep=true;g.add(sm);
  box(.68,.48,.05,afxI('#1a1d22'),-.55,2.386,6.446,g).rotation.x=.5;
  const draw=v=>{const c=sc.getContext('2d'),w=256,h=176;c.fillStyle='#0c2238';c.fillRect(0,0,w,h);c.fillStyle='#ffe45e';c.textAlign='center';c.textBaseline='middle';c.font='800 92px Arial';c.fillText(String(v),w/2,72);c.font='800 30px Arial';c.fillStyle='#bfe6ff';c.fillText('MPH',w/2,138);
    c.fillStyle='#22406a';c.fillRect(16,158,w-32,10);c.fillStyle=v>120?'#e23d3d':v>60?'#ffd23f':'#35c46a';c.fillRect(16,158,(w-32)*Math.min(1,v/160),10);st.needsUpdate=true;};draw(0);
  afxFin(g);let last=-1,acc=0;
  return {id:'cab',name:"Driver's cab",e:'🧑‍✈️',g,len:20,stops:AFXW.cab,eye:[-.25,3.02,4.75],
    upd(dt,t,v){acc+=dt;const s=Math.round(v*2);if(s!==last&&acc>.25){acc=0;last=s;draw(s);}}};}
function afxTailCar(){const g=new THREE.Group(),p=afxPower(true);p.rotation.y=Math.PI;g.add(p);
  /* the back cab is empty: no driver */afxFin(g);
  return {id:'tail',name:'The back cab',e:'🛤️',g,len:20,stops:AFXW.tail,upd(){}};}
/* ================= first class ================= */
function afxFirst(){const F=AFX.F,I=afxI,PI=Math.PI,SC='#2a4a86';
  const rz=[];for(let k=0;k<9;k++)rz.push(8.1-k*1.85);
  const wz=rz.map(z=>[z+.05,1.5]);
  const g=afxShell({L:22,name:'FIRST CLASS',nameW:3,wins:{l:wz,r:wz},flC:'#3a3046'});
  rz.forEach((z,k)=>{afxSeat(g,1.0,z,SC,true);afxSeat(g,-.46,z,SC,true);afxSeat(g,-1.1,z,SC,true);});
  /* a small table lamp and flowers at the front, to make it fancy */
  box(.5,.9,.5,I('#5a4636'),-.95,F+.45,9.7,g);afxCy(.07,.05,.22,I('#e8ecf2'),-.95,F+1.02,9.7,g,8);[[-.03,0],[.04,.03],[0,-.04]].forEach((q,i)=>{afxCy(.008,.008,.2,I('#2f9e5a'),-.95+q[0],F+1.2,9.7+q[1],g,4);afxSp(.045,I(['#e23d6a','#ffd23f','#e23d6a'][i]),-.95+q[0],F+1.31,9.7+q[1],g,0,0,0,6,5);});
  const sit=(x,z,o)=>{o.sit=.53;const kk=o.k||1;return afxMan(g,x,F+.53*(1-kk),z+.02,0,o);};
  /* the man on his laptop: tray table, laptop with a bright screen */
  const lm=sit(1.0,rz[3],{shirt:'#e8e4da',pants:'#3b3f4a',hair:'#2a1a12',skin:'#8d5e3f',tie:'#2a6fc0',glasses:1,aL:[-1.2,-.5,0],aR:[-1.2,-.5,0]});
  {const z=rz[3]+.62;box(.62,.04,.42,I('#cfd4db'),1.0,F+.78,z,g);box(.04,.3,.04,I('#9aa1ab'),.72,F+.62,z,g);box(.38,.02,.26,I('#3a3f48'),1.0,F+.81,z-.02,g);
    afxRb(.38,.26,.02,I('#3a3f48'),1.0,F+.94,z+.11,g,-.25,0,0);afxLab(g,.34,.22,200,130,(c,w,h)=>{c.fillStyle='#f4f6fa';c.fillRect(0,0,w,h);c.fillStyle='#2a6fc0';c.fillRect(0,0,w,22);c.fillStyle='#ffd23f';c.fillRect(12,34,80,40);c.fillStyle='#35c46a';c.fillRect(104,34,84,40);c.fillStyle='#e23d6a';c.fillRect(12,84,176,10);c.fillStyle='#9aa1ab';c.fillRect(12,102,140,8);},1.0,F+.94,z+.098,PI,.25,'laptop');}
  sit(-1.1,rz[1],{shirt:'#7a2d46',dress:'#7a2d46',pants:'#e8cdb5',hair:'#d9b45a',long:1});sit(-.46,rz[5],{shirt:'#3a5fa0',pants:'#2b3040',hair:'#d8d8d8',glasses:1});sit(1.0,rz[6],{shirt:'#2f6b4a',pants:'#3a3028',hair:'#1c1c1e',skin:'#c99772'});
  afxFin(g);return {id:'first',name:'First class',e:'💺',g,len:22,stops:AFXW.first,upd(){}};}
/* ================= the cafe car ================= */
function afxCafe(){const F=AFX.F,I=afxI,G=afxG,PI=Math.PI,WD='#7a5236',TOP='#ece6da';
  const wz=[[7.6,1.6],[5.6,1.6],[-5.6,1.6],[-7.6,1.6]],wl=wz.concat([[2.6,1.6],[.4,1.6],[-1.8,1.6]]);
  const g=afxShell({L:22,name:'CAFE',wins:{l:wl,r:wz},flC:'#5a3d2e',racks:false});
  /* the counter on the right side, the attendant behind it, a fridge of drinks and a coffee machine on the back wall */
  box(.52,1.0,5.6,I(WD),-.66,F+.5,0,g);box(.62,.05,5.7,I(TOP),-.68,F+1.02,0,g);box(.02,.6,5.6,I('#9a6a46'),-.39,F+.6,0,g);
  box(.56,2.3,1.2,I('#d9dde3'),-1.12,F+1.15,2.1,g);box(.02,1.7,1.0,I('#cfe7f5'),-.835,F+1.35,2.1,g);for(let i=0;i<4;i++)for(let j=0;j<5;j++)afxCy(.045,.045,.26,I(['#e23d3d','#35c46a','#ffd23f','#2b7bd6','#ff8c1a'][j]),-1.0,F+.75+i*.42,1.72+j*.19,g,8);
  box(.5,.7,.6,I('#3a3f48'),-1.14,F+1.35,-1.6,g);box(.3,.08,.3,I('#c9ced6'),-1.06,F+1.04,-1.6,g);afxCy(.05,.05,.12,I('#c9ced6'),-.95,F+1.5,-1.55,g,8);
  box(.56,.9,1.3,I('#c9ced6'),-1.12,F+.45,-1.2,g);
  afxLab(g,1.6,.7,320,140,(c,w,h)=>{c.fillStyle='#1d2a40';c.fillRect(0,0,w,h);c.fillStyle='#ffd23f';c.font='800 54px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('CAFE',w/2,46);c.fillStyle='#fff';c.font='800 30px Arial';c.fillText('SNACKS  DRINKS',w/2,104);},-1.35,3.05,-.3,PI/2,0,'cafesign');   /* 3.5 cm off the wall (it sat exactly on the wall face and flickered on phones) */
  const at=afxMan(g,-1.13,F,-.3,PI/2,{shirt:'#2a6fc0',pants:'#2b3040',hair:'#1c1c1e',bun:1,skin:'#8d5e3f',vest:'#1d2a40',badge:'#ffd23f',aL:[-1.6,-.2,.25],aR:[-.5,-.6,0]});
  /* the glass case: a round cookie, a square sandwich, a triangle sandwich */
  {const z0=1.5;box(.5,.03,1.4,I('#c9ced6'),-.66,F+1.06,z0,g);const gc=new THREE.Mesh(new THREE.BoxGeometry(.5,.42,1.4),afxK('#ffffff','w'));gc.position.set(-.66,F+1.28,z0);g.add(gc);box(.52,.03,1.42,I('#c9ced6'),-.66,F+1.5,z0,g);
    afxCy(.13,.13,.05,I('#b07a3a'),-.62,F+1.105,z0+.42,g,24);[[.04,.03],[-.05,-.04],[.02,-.07],[-.06,.05]].forEach(q=>afxCy(.022,.022,.02,I('#4a2a16'),-.62+q[0],F+1.14,z0+.42+q[1],g,6));
    box(.24,.09,.24,I('#f1d79a'),-.62,F+1.125,z0,g);box(.245,.03,.245,I('#5aa03a'),-.62,F+1.13,z0,g);
    {const s=new THREE.Shape();s.moveTo(-.14,-.12);s.lineTo(.14,-.12);s.lineTo(0,.14);s.closePath();const tg=new THREE.ExtrudeGeometry(s,{depth:.09,bevelEnabled:false});const t=new THREE.Mesh(tg,I('#f1d79a'));t.rotation.x=-PI/2;t.position.set(-.62,F+1.08,z0-.42);g.add(t);const t2=new THREE.Mesh(tg,I('#e23d3d'));t2.rotation.x=-PI/2;t2.scale.set(1.02,1.02,.25);t2.position.set(-.62,F+1.115,z0-.42);g.add(t2);}}
  /* a hot drink with a lid off */
  afxCy(.075,.06,.16,I('#ffffff'),-.6,F+1.125,.15,g,14);afxCy(.065,.065,.01,I('#6b3a1c'),-.6,F+1.2,.15,g,14);{const hd=new THREE.Mesh(new THREE.TorusGeometry(.04,.012,5,10,Math.PI),I('#ffffff'));hd.position.set(-.6,F+1.13,.24);hd.rotation.y=PI/2;hd.rotation.z=-PI/2;g.add(hd);}
  const steam=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,depthWrite:false}),5);steam.frustumCulled=false;steam.userData.dyn=true;g.add(steam);
  /* a big orange cup and a small green cup */
  afxCy(.11,.085,.34,I('#ff8c1a'),-.6,F+1.215,-.6,g,14);afxCy(.115,.115,.02,I('#ffffff'),-.6,F+1.39,-.6,g,14);afxCy(.015,.015,.18,I('#e23d3d'),-.56,F+1.48,-.62,g,5);
  afxCy(.06,.05,.15,I('#35c46a'),-.6,F+1.12,-.95,g,12);afxCy(.064,.064,.015,I('#ffffff'),-.6,F+1.2,-.95,g,12);
  /* three red apples in a bowl and two yellow bananas */
  {const z=-1.75;afxCy(.2,.12,.09,I('#e8ecf2'),-.6,F+1.09,z,g,16);[[0,.14],[0,0],[0,-.14]].forEach(q=>{afxSp(.068,I('#d42a22'),-.6+q[0],F+1.19,z+q[1],g,0,0,0,10,8);afxCy(.006,.006,.04,I('#4a2a16'),-.6+q[0],F+1.27,z+q[1],g,4);});
    [0,1].forEach(i=>{const b=new THREE.Mesh(new THREE.TorusGeometry(.12,.033,6,12,Math.PI*.8),I('#ffd21f'));b.rotation.set(-PI/2,0,.6);b.position.set(-.66+i*.16,F+1.08,z-.4-i*.12);g.add(b);});}
  /* standing tables by the windows on the left, and booths at both ends */
  [2.6,.4,-1.8].forEach(z=>{box(.4,.04,.9,I(TOP),1.2,F+1.05,z,g);box(.06,1.0,.06,I('#9aa1ab'),1.1,F+.5,z,g);});
  [[1,7.6],[1,5.6],[-1,7.6],[-1,5.6],[1,-5.6],[1,-7.6],[-1,-5.6],[-1,-7.6]].forEach(q=>{const x=q[0]*.92;box(.9,.04,.7,I(TOP),x,F+.75,q[1],g);box(.08,.72,.08,I('#9aa1ab'),x,F+.37,q[1],g);[.75,-.75].forEach(d=>{box(.95,.45,.45,I('#b3542a'),x,F+.23,q[1]+d,g);box(.95,.7,.12,I('#b3542a'),x,F+.8,q[1]+d*1.27,g);});});
  const cu=afxMan(g,1.05,F,.4,-PI/2,{shirt:'#e8c22f',pants:'#3b5a8f',hair:'#8a5a2a',aR:[-1.1,-1.2,0]});afxCy(.05,.045,.12,I('#ffffff'),1.25,F+1.12,.25,g,10);
  afxMan(g,-.92,F+.0,7.6-.75,0,{sit:.48,shirt:'#3f8f6a',pants:'#2b3040',hair:'#2a1a12',long:1,skin:'#f0cfae'});afxMan(g,.92,F,-5.6+.75,PI,{sit:.48,shirt:'#5a4a3a',pants:'#3a3028',hair:'#d8d8d8'});
  afxFin(g);
  return {id:'cafe',name:'Cafe car',e:'☕',g,len:22,stops:AFXW.cafe,
    upd(dt,t){for(let i=0;i<5;i++){const u=(t*.4+i*.2)%1,s=(.02+.05*u)*Math.min(1,(1-u)*3);afxM4.makeScale(s,s*1.3,s).setPosition(-.6+.03*Math.sin(t*2+i*1.7),F+1.25+u*.5,.15+.02*Math.cos(t*1.6+i));steam.setMatrixAt(i,afxM4);}steam.instanceMatrix.needsUpdate=true;}};}
/* ================= the quiet car ================= */
function afxQuiet(){const F=AFX.F,I=afxI,PI=Math.PI,SC='#3d5a80';
  const rz=[];for(let k=0;k<15;k++)rz.push(8.5-k*1.15);
  const wz=[];for(let k=0;k<8;k++)wz.push([8.1-k*2.3,1.9]);
  const g=afxShell({L:22,name:'QUIET CAR',wins:{l:wz,r:wz},flC:'#2f4a5a'});
  rz.forEach(z=>[1,.5,-.5,-1].forEach(x=>afxSeat(g,x*.97,z,SC)));
  /* the quiet sign on the front wall: a face saying shh */
  afxLab(g,.78,.9,200,232,(c,w,h)=>{c.fillStyle='#1d2a40';c.fillRect(0,0,w,h);c.fillStyle='#ffd23f';c.beginPath();c.arc(w/2,92,70,0,7);c.fill();c.fillStyle='#1b1b1b';c.fillRect(66,72,20,8);c.fillRect(114,72,20,8);c.beginPath();c.arc(w/2,126,12,0,7);c.fill();c.fillStyle='#f0c9a4';c.fillRect(92,96,16,64);c.beginPath();c.arc(100,98,9,0,7);c.fill();
    c.fillStyle='#fff';c.font='800 36px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('QUIET',w/2,190);c.font='800 24px Arial';c.fillText('shh!',w/2,218);},.96,2.6,10.6,PI,0,'shh');
  const sit=(x,k,o)=>{o.sit=.48;const kk=o.k||1;return afxMan(g,x*.97,F+.48*(1-kk),rz[k]+.02,0,o);};
  /* the sleeping man, head tipped over, a little "Z z z" */
  sit(.5,3,{shirt:'#6b6f7a',pants:'#3a3d46',hair:'#5a4a3a',shut:1,tilt:.35,nod:.15,aL:[-.4,-.9,.1],aR:[-.4,-.9,.1]});
  afxLab(g,.36,.3,120,100,(c,w,h)=>{c.fillStyle='#2a6fc0';c.textAlign='center';c.textBaseline='middle';c.font='800 50px Arial';c.fillText('Z',38,62);c.font='800 38px Arial';c.fillText('z',74,40);c.font='800 28px Arial';c.fillText('z',100,22);},.36,2.98,rz[3]+.12,0,0,'zzz');
  /* the lady with a red book */
  const rl=sit(-.5,7,{shirt:'#b8607a',dress:'#b8607a',pants:'#e8cdb5',hair:'#1c1c1e',long:1,skin:'#c99772',glasses:1,aL:[-1.1,-.9,.15],aR:[-1.1,-.9,.15]});
  {const y=rl.userData.hip+.33,z=.42;afxRb(.2,.26,.03,I('#d42a22'),-.1,y,z,rl,-.4,-.25,0);afxRb(.2,.26,.03,I('#d42a22'),.1,y,z,rl,-.4,.25,0);afxRb(.18,.24,.02,I('#fbf7ee'),-.09,y+.005,z+.015,rl,-.4,-.25,0);afxRb(.18,.24,.02,I('#fbf7ee'),.09,y+.005,z+.015,rl,-.4,.25,0);}
  sit(1,1,{shirt:'#2f6b4a',pants:'#3a3028',hair:'#d8d8d8'});sit(-1,5,{shirt:'#3a5fa0',pants:'#2b3040',hair:'#8a5a2a',hat:'head',aL:[-.4,-.9,.1]});sit(1,10,{shirt:'#c9b8e8',dress:'#c9b8e8',pants:'#e8cdb5',hair:'#d8d8d8',long:1});sit(-.5,12,{shirt:'#5a4a3a',pants:'#3a3028',hair:'#1c1c1e',skin:'#8d5e3f',shut:1,tilt:-.2});
  afxFin(g);return {id:'quiet',name:'Quiet car',e:'🤫',g,len:22,stops:AFXW.quiet,upd(){}};}
/* ================= business class ================= */
function afxBiz(){const F=AFX.F,I=afxI,G=afxG,PI=Math.PI,SC='#7a2f3a';
  const wz=[];for(let k=0;k<7;k++)wz.push([5.9-k*2.1,1.8]);
  const g=afxShell({L:22,name:'BUSINESS',wins:{l:wz,r:wz.slice(0,6)},flC:'#3a3046'});
  /* the luggage rack at the front, left: a big red suitcase below, a small blue one on top */
  {const z=8.05;[0,1,2].forEach(i=>box(1.0,.04,1.2,I('#c3c9d1'),.88,F+.05+i*.72,z,g));[1,-1].forEach(s=>box(.04,1.5,.04,I('#9aa1ab'),.4,F+.75,z+s*.58,g));box(.04,1.5,1.2,I('#c3c9d1'),1.38,F+.75,z,g);
    box(.82,.6,.95,I('#d42a22'),.88,F+.38,z,g);box(.26,.04,.04,I('#1b1b1b'),.88,F+.71,z,g);[1,-1].forEach(s=>box(.04,.08,.04,I('#1b1b1b'),.88+s*.12,F+.69,z,g));box(.84,.04,.97,I('#a01c18'),.88,F+.42,z,g);
    box(.46,.34,.4,I('#2b7bd6'),.86,F+.96,z,g);box(.16,.03,.03,I('#1b1b1b'),.86,F+1.15,z,g);}
  /* seats: 2 + 2, with a table bay on the left for the puzzle */
  const rz=[6.35,5.2,4.05,2.9,1.75,.6,-.55,-1.7,-2.85,-4,-5.15];
  rz.forEach((z,k)=>{if(k!==3&&k!==4){afxSeat(g,.97,z,SC);afxSeat(g,.5,z,SC);}afxSeat(g,-.5,z,SC);afxSeat(g,-.97,z,SC);});
  afxSeat(g,.97,2.6,SC);afxSeat(g,.5,2.6,SC);afxSeat(g,.97,3.55,SC,false,PI);afxSeat(g,.5,3.55,SC,false,PI);
  box(.95,.05,.66,I('#e8e4da'),.77,F+.75,3.075,g);box(.08,.72,.08,I('#9aa1ab'),.77,F+.37,3.075,g);
  /* the girl and her puzzle: four pieces, red, blue, yellow, green */
  const kid=afxMan(g,.97,F+.48*.3,2.62,0,{sit:.48,k:.7,shirt:'#e23d6a',pants:'#3b5a8f',hair:'#5a3a1c',long:1,aL:[-1.2,-.4,0],aR:[-1.3,-.2,0]});
  [['#e23d3d',.62,2.95],['#2b7bd6',.86,2.95],['#ffd23f',.62,3.2],['#35c46a',.92,3.26]].forEach((q,i)=>{box(.2,.025,.2,I(q[0]),q[1],F+.79,q[2],g);afxCy(.04,.04,.025,I(q[0]),q[1]+(i%2?-.1:.1),F+.79,q[2],g,8);});
  afxMan(g,.5,F,3.55-.02,PI,{sit:.48,shirt:'#3a5fa0',pants:'#2b3040',hair:'#2a1a12',skin:'#c99772',aL:[-.9,-.6,0]});
  /* the conductor scans a ticket on a phone */
  const co=afxMan(g,-.05,F,-2.6,-PI/2,{shirt:'#1f2f55',pants:'#1f2f55',hat:'cap',hatC:'#1f2f55',hatB:'#ffd23f',hair:'#6b3a1c',long:1,btn:'#ffd23f',badge:'#ffd23f',aR:[-1.15,-.4,-.05],aL:[-.6,-1.1,0]});
  {const E=co.userData.hR;box(.07,.14,.04,I('#2b2f36'),0,-.33,.06,E);box(.05,.05,.01,G('#e23d3d'),0,-.3,.085,E);}
  const ps=afxMan(g,-.5,F,-2.85+.02,0,{sit:.48,shirt:'#2f6b4a',pants:'#3a3028',hair:'#d9b45a',aL:[-1.3,-.6,-.2]});{const E=ps.userData.hL;box(.08,.14,.012,I('#1b1b1b'),0,-.34,.07,E);afxLab(E,.065,.12,40,74,(c,w,h)=>{c.fillStyle='#ffffff';c.fillRect(0,0,w,h);c.fillStyle='#1b1b1b';for(let i=0;i<6;i++)for(let j=0;j<6;j++)if((i*7+j*3)%4<2)c.fillRect(5+i*5,20+j*5,5,5);c.fillStyle='#2a6fc0';c.fillRect(0,0,w,12);},0,-.34,.077,0,0,'qr');}
  [[.97,0],[-.97,1],[.5,5],[-.5,6],[.97,8],[-.97,9],[.5,9]].forEach((q,i)=>afxMan(g,q[0],F,rz[q[1]]+.02,0,{sit:.48,shirt:['#b8452b','#6b6f7a','#e8e4da','#7a2d46','#2f6b8f','#c7a22a','#5a3a22'][i],dress:i%3===1?'#6b6f7a':0,pants:'#2b3040',hair:['#2a1a12','#d9b45a','#1c1c1e','#8a5a2a','#d8d8d8','#5a3a1c','#1c1c1e'][i],long:i%2,skin:['#f0c9a4','#c99772','#8d5e3f','#f0c9a4','#e8bf9a','#c99772','#f0c9a4'][i]}));
  /* the bathroom at the back, right side: a door with a little light that goes red and green */
  {const z0=-7.9;box(1.1,2.4,.05,I('#dfe3e8'),-.85,F+1.2,-6.95,g);box(.05,2.4,1.9,I('#dfe3e8'),-.3,F+1.2,-7.95,g);box(.02,2.0,.82,I('#b9c0c9'),-.27,F+1.0,z0,g);box(.03,.05,.2,I('#5a616b'),-.255,F+1.0,z0+.28,g);
    afxLab(g,.36,.36,128,128,(c,w,h)=>{c.fillStyle='#2a6fc0';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.arc(40,30,12,0,7);c.arc(88,30,12,0,7);c.fill();c.fillRect(28,48,24,46);c.beginPath();c.moveTo(88,46);c.lineTo(110,96);c.lineTo(66,96);c.closePath();c.fill();c.fillRect(60,8,6,112);},-.255,F+1.65,z0-.1,PI/2,0,'wc');
    box(.04,.22,.22,I('#2b2f36'),-.26,F+2.18,z0,g);}
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.075,12,8),new THREE.MeshBasicMaterial({color:0xe23d3d}));lamp.scale.x=.5;lamp.position.set(-.24,F+2.18,-7.9);lamp.userData.keep=true;g.add(lamp);
  afxFin(g);const red=new THREE.Color(0xff2a1f),grn=new THREE.Color(0x2ee66a);let ph=0;
  return {id:'biz',name:'Business class',e:'🧳',g,len:22,stops:AFXW.biz,seat:[.5,2.6,-4.75],
    upd(dt){ph=(ph+dt)%10;lamp.material.color.copy(ph<5?red:grn);}};}
function afxBuildTrain(){AFX.seed=11;return [afxCabCar(),afxFirst(),afxCafe(),afxQuiet(),afxBiz(),afxTailCar()];}
