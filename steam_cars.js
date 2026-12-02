'use strict';
/* =====================================================================
   steam_cars.js : the trains of the Old-Time Train and their insides.
   otBuildTrain()        -> the steam train, 8 cars, each with walk stops
   otBuildFreight(kind)  -> 'freight' or 'streamliner', for the other track
   Car axes: +z = front (direction of travel), +x = LEFT of travel, y up,
   y=0 at the ground, rail top y=.33.
   Everything is built from small coloured pieces and then baked (otcBake)
   into a handful of vertex-coloured meshes per car, so a whole car costs
   only a few draw calls. Groups marked userData.dyn stay separate so they
   can move.
   ===================================================================== */
const OTC={FY:1.25,GRN:'#27493a',GOLD:'#e8c24a',ROAD:'BOSTON & CLEVELAND',mats:{},K:{},lab:{},A:null,S:2048,seed:7};
const otcR=()=>(OTC.seed=(OTC.seed*16807)%2147483647)/2147483647;
/* build-time materials: only carry a colour and a kind. kinds: x outside paint, m shiny metal, i inside (glows a little, readable in tunnels), g lamp (unlit) */
function otcK(c,k){const key=k+c;let m=OTC.mats[key];if(!m){m=new THREE.MeshStandardMaterial({color:C(c)});m.userData.k=k;OTC.mats[key]=m;}return m;}
const otcX=c=>otcK(c,'x'),otcI=c=>otcK(c,'i'),otcG=c=>otcK(c,'g'),otcMe=c=>otcK(c,'m');
function otcAtlas(){if(OTC.A)return OTC.A;const c=document.createElement('canvas');c.width=c.height=OTC.S;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=ANISO;return OTC.A={c,g:c.getContext('2d'),t,x:0,y:0,h:0};}
/* the few real materials everything is baked into */
function otcMat(k){if(OTC.K[k])return OTC.K[k];let m;
  if(k==='g')m=new THREE.MeshBasicMaterial({vertexColors:true});
  else if(k==='m')m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.85});
  else if(k==='i'){m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n\ttotalEmissiveRadiance=vColor.rgb*.36;');};}
  else if(k==='w')m=new THREE.MeshStandardMaterial({color:C('#a9cfe0'),transparent:true,opacity:.2,roughness:.08,metalness:.1,side:THREE.DoubleSide,depthWrite:false});
  else if(k==='a'){const t=otcAtlas().t;m=new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.36,alphaTest:.4,roughness:.85});}
  else if(k==='e')m=new THREE.MeshStandardMaterial({map:otcAtlas().t,alphaTest:.4,roughness:.7,metalness:.05});
  else m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:.05});
  return OTC.K[k]=m;}
function otcBake(root){
  root.updateMatrixWorld(true);
  const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),mm=new THREE.Matrix4(),n3=new THREE.Matrix3(),v=new THREE.Vector3(),B={},kill=[],subs=[];
  const add=o=>{const k=o.material.userData.k,g=o.geometry,pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv,ix=g.index,b=B[k]||(B[k]={P:[],N:[],C:[],U:[],I:[],n:0}),col=o.material.color,base=b.n,sg=o.userData.inv?-1:1;
    mm.multiplyMatrices(inv,o.matrixWorld);n3.getNormalMatrix(mm);const flip=(mm.determinant()<0)!==(sg<0);
    for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(mm);b.P.push(v.x,v.y,v.z);v.fromBufferAttribute(na,i).applyMatrix3(n3).normalize();b.N.push(v.x*sg,v.y*sg,v.z*sg);b.C.push(col.r,col.g,col.b);if(ua)b.U.push(ua.getX(i),ua.getY(i));else b.U.push(0,0);}
    b.n+=pa.count;const n=ix?ix.count:pa.count;for(let i=0;i<n;i+=3){const a=base+(ix?ix.getX(i):i),c1=base+(ix?ix.getX(i+1):i+1),c2=base+(ix?ix.getX(i+2):i+2);if(flip)b.I.push(a,c2,c1);else b.I.push(a,c1,c2);}};
  const walk=o=>{for(let i=0;i<o.children.length;i++){const ch=o.children[i];if(ch.userData.dyn){subs.push(ch);continue;}if(ch.isMesh&&!ch.isInstancedMesh&&ch.material&&ch.material.userData&&ch.material.userData.k&&!ch.userData.keep){add(ch);kill.push(ch);}walk(ch);}};
  walk(root);kill.forEach(o=>{o.parent.remove(o);o.geometry.dispose();});
  const prune=o=>{for(let i=o.children.length-1;i>=0;i--){const ch=o.children[i];if(ch.userData.dyn||ch.isMesh||ch.isSprite)continue;prune(ch);if(!ch.children.length)o.remove(ch);}};prune(root);
  for(const k in B){const b=B[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.N,3));
    if(k==='a'||k==='e')g.setAttribute('uv',new THREE.Float32BufferAttribute(b.U,2));else if(k!=='w')g.setAttribute('color',new THREE.Float32BufferAttribute(b.C,3));
    g.setIndex(b.n>65535?new THREE.Uint32BufferAttribute(b.I,1):new THREE.Uint16BufferAttribute(b.I,1));g.computeBoundingSphere();const m=new THREE.Mesh(g,otcMat(k));m.matrixAutoUpdate=false;m.userData.baked=true;root.add(m);}
  subs.forEach(otcBake);return root;}
/* ---- small building blocks ---- */
function otcCy(rt,rb,h,mat,x,y,z,p,seg,ax){const m=cyl(rt,rb,h,mat,x,y,z,p,seg||10);if(ax==='z')m.rotation.x=Math.PI/2;else if(ax==='x')m.rotation.z=Math.PI/2;return m;}
function otcSp(r,mat,x,y,z,p,sx,sy,sz,ws,hs){const m=new THREE.Mesh(new THREE.SphereGeometry(r,ws||10,hs||7),mat);m.position.set(x,y,z);if(sx)m.scale.set(sx,sy,sz);p.add(m);return m;}
function otcGr(p,x,y,z,ry,dyn){const g=new THREE.Group();g.position.set(x||0,y||0,z||0);g.rotation.y=ry||0;if(dyn)g.userData.dyn=true;if(p)p.add(g);return g;}
function otcRb(w,h,d,mat,x,y,z,p,rx,ry,rz){const m=box(w,h,d,mat,x,y,z,p);m.rotation.set(rx||0,ry||0,rz||0);return m;}
/* a round-topped roof: half an ellipse, hw half-width, rise high, len long (along z) */
function otcArc(p,mat,hw,rise,len,x,y,z,seg){const m=new THREE.Mesh(new THREE.CylinderGeometry(hw,hw,len,seg||12,1,false,Math.PI/2,Math.PI),mat);m.rotation.x=Math.PI/2;m.scale.set(1,1,rise/hw);m.position.set(x,y,z);p.add(m);return m;}
/* a picture or words from the shared atlas. kind 'a' = inside (glows), 'e' = outside paint. The plane faces +z before ry/rx. */
function otcLab(p,w,h,pw,ph,draw,x,y,z,ry,rx,key,kind,pad){const A=otcAtlas(),S=OTC.S;let r=key&&OTC.lab[key];
  if(!r){if(A.x+pw+6>S){A.x=0;A.y+=A.h+6;A.h=0;}r=[A.x+2,A.y+2,pw,ph];A.x+=pw+6;A.h=Math.max(A.h,ph);if(A.y+ph+4>S)console.error('otc atlas full');const c=A.g;c.save();c.translate(r[0],r[1]);if(pad){c.fillStyle=pad;c.fillRect(-3,-3,pw+6,ph+6);}c.beginPath();c.rect(0,0,pw,ph);c.clip();draw(c,pw,ph);c.restore();A.t.needsUpdate=true;if(key)OTC.lab[key]=r;}
  const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(r[0]+uv.getX(i)*r[2])/S,1-(r[1]+(1-uv.getY(i))*r[3])/S);
  const m=new THREE.Mesh(g,otcK('#ffffff',kind||'a'));m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0,'YXZ');p.add(m);return m;}
function otcTxt(p,txt,w,h,col,x,y,z,ry,o){o=o||{};const ph=o.px||64,pw=Math.min(1024,Math.max(16,Math.round(ph*w/h)));
  return otcLab(p,w,h,pw,ph,(c,W,H)=>{if(o.bg){c.fillStyle=o.bg;c.fillRect(0,0,W,H);}if(o.edge){c.strokeStyle=o.edge;c.lineWidth=H*.1;c.strokeRect(H*.05,H*.05,W-H*.1,H-H*.1);}
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';let f=H*(o.f||.74);const ff=o.sans?'px Arial,Helvetica,sans-serif':'px Georgia,"Times New Roman",serif';c.font='bold '+f+ff;while(c.measureText(txt).width>W-H*.3&&f>8){f-=2;c.font='bold '+f+ff;}c.fillText(txt,W/2,H/2+f*.04);},x,y,z,ry,o.rx,txt+col+(o.bg||'')+pw+(o.edge||''),o.kind,o.bg);}
/* solid spans left between holes [[centre,width],...] from z0 to z1 */
function otcGaps(z0,z1,holes){const hs=holes.map(h=>[h[0]-h[1]/2,h[0]+h[1]/2]).sort((a,b)=>a[0]-b[0]),out=[];let a=z0;hs.forEach(h=>{if(h[0]>a+.001)out.push([a,h[0]]);a=Math.max(a,h[1]);});if(z1>a+.001)out.push([a,z1]);return out;}
function otcTruck(g,z,r,wb,three){const K=otcX('#232528'),y=.33+r;[wb/2,-wb/2].concat(three?[0]:[]).forEach(dz=>{[1,-1].forEach(s=>{otcCy(r,r,.13,otcX('#2e3035'),s*.75,y,z+dz,g,14,'x');otcCy(r*.45,r*.45,.15,otcX('#50545c'),s*.76,y,z+dz,g,8,'x');box(.12,.2,.26,K,s*.98,y,z+dz,g);});otcCy(.07,.07,1.5,K,0,y,z+dz,g,6,'x');});
  [1,-1].forEach(s=>{box(.1,.22,wb+.9,K,s*.98,y+.2,z,g);box(.14,.16,.5,K,s*.98,y-.02,z,g);});box(2,.2,.5,K,0,y+.15,z,g);}
/* a person. Faces +z, feet at y=0. o.sit = seat height. aL/aR = [shoulder swing (minus = forward), elbow bend, spread out]. */
function otcMan(p,x,y,z,ry,o){o=o||{};const g=otcGr(p,x,y,z,ry),I=otcI,sk=I(o.skin||'#f0c9a4'),sh=I(o.shirt||'#3f6ea8'),pa=I(o.pants||'#2b3040'),so=I(o.shoe||'#1c1c1e'),sit=o.sit||0,hip=sit?sit+.06:.8,hy=hip+.78;g.scale.setScalar(o.k||1);
  [1,-1].forEach(s=>{if(sit){box(.17,.15,.48,pa,s*.11,sit+.08,.2,g);box(.15,sit,.15,pa,s*.11,sit/2,.42,g);box(.16,.08,.26,so,s*.11,.04,.47,g);}else{box(.17,.8,.19,pa,s*.11,.4,0,g);box(.17,.08,.28,so,s*.11,.04,.04,g);}
    const a=o[s>0?'aL':'aR']||[0,0,0],A=otcGr(g,s*.29,hip+.5,0);A.rotation.set(a[0]||0,0,s*(a[2]||0));box(.12,.3,.13,sh,0,-.15,0,A);const E=otcGr(A,0,-.3,0);E.rotation.x=a[1]||0;box(.11,.28,.12,o.bare?sk:sh,0,-.14,0,E);otcSp(.065,o.glove?I(o.glove):sk,0,-.31,0,E,0,0,0,8,6);
    if(o.wave===(s>0?'L':'R')){A.userData.dyn=true;g.userData.arm=A;}g.userData[s>0?'hL':'hR']=E;});
  box(.44,.56,.25,sh,0,hip+.28,0,g);if(o.dress){if(sit)box(.44,.16,.56,I(o.dress),0,sit+.1,.2,g);else cyl(.2,.36,.6,I(o.dress),0,hip-.22,0,g,10);}
  if(o.apron)box(.38,.7,.03,I(o.apron),0,hip+.05,.14,g);if(o.tie)box(.06,.3,.02,I(o.tie),0,hip+.38,.13,g);if(o.btn)[.1,.25,.4].forEach(q=>box(.04,.04,.02,I(o.btn),0,hip+q,.13,g));
  cyl(.06,.06,.1,sk,0,hip+.6,0,g,6);otcSp(.155,sk,0,hy,0,g);[1,-1].forEach(s=>box(.035,.035,.02,I('#1b1b1b'),s*.06,hy+.02,.148,g));box(.07,.02,.02,I('#a8322c'),0,hy-.065,.146,g);
  if(o.hair!==0){otcSp(.165,I(o.hair||'#4a3321'),0,hy+.035,-.035,g,1,.92,1);if(o.long)box(.3,.26,.1,I(o.hair||'#4a3321'),0,hy-.1,-.12,g);}
  const h=o.hat,hc=o.hatC||'#2b3040';
  if(h==='cap'){cyl(.165,.17,.1,I(hc),0,hy+.15,0,g,10);box(.22,.02,.14,I(hc),0,hy+.11,.17,g);}
  else if(h==='stripe'){[0,1,2,3].forEach(i=>cyl(.166-i*.004,.17-i*.004,.035,I(i%2?'#f1f3f6':'#3a5fa0'),0,hy+.11+i*.035,0,g,10));cyl(.15,.155,.02,I('#3a5fa0'),0,hy+.25,0,g,10);box(.22,.02,.14,I('#3a5fa0'),0,hy+.1,.17,g);}
  else if(h==='top'){cyl(.14,.13,.3,I('#141416'),0,hy+.3,0,g,12);cyl(.24,.24,.02,I('#141416'),0,hy+.15,0,g,12);cyl(.142,.134,.05,I('#c5221f'),0,hy+.19,0,g,12);}
  else if(h==='chef'){cyl(.15,.14,.24,I('#ffffff'),0,hy+.25,0,g,10);otcSp(.2,I('#ffffff'),0,hy+.4,0,g,1,.55,1);}
  else if(h==='fedora'){cyl(.14,.16,.13,I(hc),0,hy+.2,0,g,10);cyl(.25,.25,.02,I(hc),0,hy+.135,0,g,12);}
  else if(h==='lady'){cyl(.28,.28,.025,I(hc),0,hy+.135,0,g,12);cyl(.13,.15,.09,I(hc),0,hy+.19,0,g,10);otcSp(.05,I(o.flower||'#e23d6a'),.12,hy+.19,.1,g,0,0,0,6,5);}
  else if(h==='cond'){cyl(.165,.16,.11,I(hc),0,hy+.19,0,g,10);cyl(.167,.167,.03,I(OTC.GOLD),0,hy+.145,0,g,10);box(.2,.02,.12,I('#111'),0,hy+.13,.17,g);}
  else if(h==='cone'){cyl(0,.14,.34,I(hc),0,hy+.3,0,g,10);otcSp(.05,I('#ffffff'),0,hy+.48,0,g,0,0,0,6,5);}
  g.userData.hy=hy;g.userData.hip=hip;return g;}
/* the body of a passenger car: walls built round real window holes, floor, ceiling and lights, roof, ends with open doorways and diaphragms, trucks, lettering */
function otcShell(o){
  const g=new THREE.Group(),L=o.L||21.2,H=L/2,F=OTC.FY,X=otcX,I=otcI,col=o.col||OTC.GRN,c2=o.col2||OTC.GOLD,inC=o.inC||'#e9dfc8',inLo=o.inLo||inC,y0=o.wy0||2.15,y1=o.wy1||3.15,zr=o.tail!==undefined?o.tail:-H,ln=H-zr,zm=(H+zr)/2,endC=o.endC||'#1d2023';
  box(2.9,.28,ln,X('#222428'),0,1.06,zm,g);box(2.84,.06,ln-.1,I(o.flC||'#6b4a36'),0,F-.03,zm,g);box(2.84,.06,ln-.1,I(o.ceC||'#f1ead8'),0,3.73,zm,g);
  for(let z=H-1.6;z>zr+1;z-=2.6){box(.34,.03,.9,otcG('#fff6dc'),0,3.69,z,g);box(.4,.02,.96,I('#b9a05a'),0,3.698,z,g);}
  [1,-1].forEach(s=>{const sd=s>0?'l':'r',W=(o.wins&&o.wins[sd])||[],D=(o.doors&&o.doors[sd])||[];
    otcGaps(zr,H,D).forEach(q=>{const l=q[1]-q[0],z=(q[0]+q[1])/2;box(.06,y0-.92,l,X(col),s*1.47,(y0+.92)/2,z,g);box(.06,y0-F,l,I(inLo),s*1.41,(y0+F)/2,z,g);box(.02,.07,l,X(c2),s*1.505,y0-.12,z,g);});
    otcGaps(zr,H,W.concat(D)).forEach(q=>{const l=q[1]-q[0],z=(q[0]+q[1])/2;box(.06,y1-y0,l,X(o.pierC||col),s*1.47,(y0+y1)/2,z,g);box(.06,y1-y0,l,I(inC),s*1.41,(y0+y1)/2,z,g);});
    box(.06,3.78-y1,ln,X(col),s*1.47,(3.78+y1)/2,zm,g);box(.06,3.7-y1,ln,I(inC),s*1.41,(3.7+y1)/2,zm,g);box(.02,.06,ln,X(c2),s*1.505,y1+.07,zm,g);
    W.forEach(w=>{if(o.bars){const n=Math.round(w[1]/.2);for(let i=1;i<n;i++)box(.04,y1-y0,.04,I(c2),s*1.44,(y0+y1)/2,w[0]-w[1]/2+i*w[1]/n,g);}
      else{const m=new THREE.Mesh(new THREE.PlaneGeometry(w[1],y1-y0),otcK('#ffffff','w'));m.position.set(s*1.44,(y0+y1)/2,w[0]);m.rotation.y=s*Math.PI/2;g.add(m);box(.1,.04,w[1]+.06,I(o.sillC||'#7a5a3a'),s*1.38,y0,w[0],g);}});
    if(!o.noVest){box(.03,2.1,.82,X(o.vestC||'#1f3a2e'),s*1.512,F+1.12,H-.72,g);box(.02,.5,.4,X('#10161a'),s*1.53,F+1.7,H-.72,g);box(.05,.12,.05,otcMe('#d7b55a'),s*1.54,F+1.1,H-.42,g);box(.3,.06,.8,X('#222428'),s*1.36,.72,H-.72,g);}
    if(o.road!=='')otcTxt(g,o.road||OTC.ROAD,o.roadW||5.6,(3.78-y1-.2)*.8,o.letC||c2,s*1.506,(3.78+y1)/2+.05,zm+(o.roadZ||0),s*Math.PI/2,{bg:col,kind:'e'});
    if(o.name)otcTxt(g,o.name,o.nameW||3.2,.34,o.letC||c2,s*1.506,(y0+.92)/2+.02,zm+(o.nameZ||0),s*Math.PI/2,{bg:col,kind:'e'});});
  const end=(z,d,door)=>{const zo=z-d*.03,zi=z-d*.09;
    if(door){[1,-1].forEach(s=>{box(.9,2.86,.06,X(endC),s*1.05,2.35,zo,g);box(.82,2.45,.06,I(inC),s*1.01,F+1.225,zi,g);box(.1,2.2,.38,I('#2b2d31'),s*.67,F+1.05,z+d*.19,g);box(.06,2.05,.05,I('#6d5236'),s*.61,F+1.02,zi-d*.03,g);});
      box(1.2,.48,.06,X(endC),0,3.54,zo,g);box(1.2,.4,.06,I(inC),0,3.5,zi,g);box(1.44,.1,.38,I('#2b2d31'),0,F+2.2,z+d*.19,g);box(1.34,.06,.44,I('#7b7d82'),0,F-.03,z+d*.2,g);}
    else{box(3,2.86,.06,X(endC),0,2.35,zo,g);box(2.84,2.45,.06,I(inC),0,F+1.225,zi,g);}
    box(.24,.24,.7,X('#1a1a1c'),0,.8,z+d*.25,g);};
  end(H,1,!o.noFront);if(o.tail===undefined)end(-H,-1,!o.noRear);
  if(!o.noRoof){otcArc(g,X(o.roofC||'#2b2d30'),1.5,.5,ln,0,3.76,zm);for(let z=H-2;z>zr+1;z-=2.9)box(.34,.12,.6,X(o.roofC||'#2b2d30'),0,4.3,z,g);}
  otcTruck(g,H-3.3,.45,2.1);otcTruck(g,-H+3.3,.45,2.1);
  otcCy(.3,.3,2.6,X('#26282c'),.75,.72,1.2,g,10,'z');otcCy(.22,.22,1.6,X('#26282c'),-.8,.7,2.2,g,8,'z');box(.75,.5,1.7,X('#26282c'),-.95,.68,-1.6,g);box(.6,.42,1.1,X('#303338'),.95,.7,-2.4,g);
  return g;}
function otcFin(g){g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});otcBake(g);return g;}
/* ================= the steam engine ================= */
function otcLoco(){
  const g=new THREE.Group(),X=otcX,I=otcI,G=otcG,Me=otcMe,K='#121316',K2='#25272c',GR='#3a3c41',BRS='#d0a548',ST='#8f949c',CG='#3d6b52',R=1,AY=1.33,DZ=[1.6,-.55,-2.7],BY=3.15,CF=1.9,CR=.32,LM=3.4,PI=Math.PI;
  box(1.3,.4,12.6,X(K2),0,1.6,-.1,g);
  otcCy(1.05,1.05,10.35,X(K),0,BY,.125,g,20,'z');otcCy(1,1,1.25,X(GR),0,BY,5.9,g,20,'z');otcCy(.84,.92,.1,X(GR),0,BY,6.57,g,18,'z');otcSp(.8,X(GR),0,BY,6.6,g,1,1,.22,14,8);
  [4.2,2.6,1,-.6,-2.2,-3.8].forEach(z=>otcCy(1.07,1.07,.07,X(K2),0,BY,z,g,20,'z'));
  box(.62,.26,.04,X('#a3241d'),0,BY,6.79,g);otcTxt(g,'1950',.56,.22,'#f4e4a8',0,BY,6.815,0,{bg:'#a3241d',kind:'e'});
  box(.3,.2,.3,X(K),0,4.22,6.2,g);otcCy(.24,.24,.36,X(K),0,4.48,6.25,g,12,'z');otcCy(.2,.2,.02,otcG('#fff3c4'),0,4.48,6.44,g,12,'z');
  otcCy(.3,.25,.62,X(K),0,4.46,5.7,g,12);otcCy(.34,.34,.08,X(K),0,4.78,5.7,g,12);
  otcSp(.5,X(K),0,4.15,3.4,g,1,.8,1.35);otcSp(.46,X(K),0,4.15,1.2,g,1,.85,1);
  [1,-1].forEach(s=>box(.04,.42,.04,X(K),s*.2,4.4,4.6,g));box(.44,.04,.04,X(K),0,4.62,4.6,g);
  const bell=otcGr(g,0,4.6,4.6,0,true);otcCy(.06,.17,.24,Me(BRS),0,-.15,0,bell,10);otcSp(.04,Me(BRS),0,-.3,0,bell,0,0,0,6,5);
  otcCy(.04,.04,.28,Me(BRS),.35,4.3,.5,g,6);otcCy(.06,.06,.1,Me(BRS),.35,4.45,.5,g,6);[1,-1].forEach(s=>otcCy(.05,.05,.25,Me(BRS),s*.13,4.3,-.3,g,6));box(.4,.3,.5,X(K),-.3,4.25,-1.4,g);
  [1,-1].forEach(s=>{otcCy(.025,.025,8.6,Me(ST),s*.99,BY+.56,.9,g,5,'z');box(.44,.06,9.9,X(K2),s*1.27,2.42,.4,g);box(.02,.07,9.9,X('#e8e4d8'),s*1.495,2.42,.4,g);otcCy(.2,.2,2.4,X(K2),s*1.2,2.1,-1.3,g,8,'z');otcCy(.04,.04,6,X(K2),s*1.12,2.7,0,g,5,'z');
    otcCy(.42,.42,1.3,X(K),s*1.22,AY,4.5,g,14,'z');otcCy(.37,.37,.04,Me(ST),s*1.22,AY,5.17,g,14,'z');box(.52,.42,1.3,X(K),s*1.22,AY+.58,4.5,g);
    box(.06,.06,1.9,Me(ST),s*1.2,AY+.21,2.85,g);box(.06,.06,1.9,Me(ST),s*1.2,AY-.21,2.85,g);box(.1,.5,.1,X(K2),s*1.2,AY+.48,1.95,g);
    otcRb(.05,.07,2.3,Me(ST),s*1.3,AY+.74,2.4,g,.06,0,0);box(.06,.5,.06,Me(ST),s*1.3,AY+.52,1.3,g);
    box(.3,.04,.4,X(K2),s*1.3,1.5,-7.45,g);box(.3,.04,.4,X(K2),s*1.3,1,-7.45,g);
    otcRb(1.52,.08,.08,X(K),s*.72,.42,7.2,g,0,s*.34,0);});
  box(2.3,.95,1.25,X(K),0,1.95,4.5,g);box(2.2,1.3,1.9,X(K),0,2.3,-4.1,g);
  box(2.9,.36,.26,X('#8f2019'),0,1.35,6.72,g);for(let i=-5;i<=5;i++)otcRb(.07,1.05,.07,X(K),i*.26,.82,7.14-Math.abs(i)*.1,g,-.6,0,0);box(.2,.2,.5,X(K2),0,.85,7.45,g);box(.24,.24,.6,X(K2),0,.8,-7.8,g);
  otcTruck(g,4.8,.45,1.6);otcTruck(g,-4.95,.55,1.3);
  /* the three big driving axles: they turn */
  const ax=DZ.map(z=>{const a=otcGr(g,0,AY,z,0,true);[1,-1].forEach(s=>{const w=otcGr(a,s*.78,0,0);w.rotation.x=s<0?PI/2:0;
    const t=new THREE.Mesh(new THREE.TorusGeometry(R-.07,.07,6,24),X('#1b1c20'));t.rotation.y=PI/2;w.add(t);const t2=new THREE.Mesh(new THREE.TorusGeometry(R-.05,.024,4,24),X('#e3dfd2'));t2.rotation.y=PI/2;t2.position.x=s*.06;w.add(t2);
    for(let i=0;i<7;i++)otcRb(.07,2*R-.2,.07,X(K2),0,0,0,w,i*PI/7,0,0);otcCy(.2,.2,.2,X(K2),0,0,0,w,10,'x');
    const cw=new THREE.Mesh(new THREE.CylinderGeometry(R-.14,R-.14,.1,8,1,false,PI-.75,1.5),X(K2));cw.rotation.z=PI/2;w.add(cw);otcCy(.1,.1,.34,Me(ST),s*.17,0,CR,w,8,'x');});
    otcCy(.09,.09,1.5,X(K2),0,0,0,a,6,'x');return a;});
  /* side rods, main rods and crossheads: moved every frame from the wheel angle */
  const rods=[1,-1].map(s=>{const sr=otcGr(g,s*1,AY,-.55,0,true);box(.07,.17,4.5,Me(ST),0,0,0,sr);DZ.forEach(z=>otcCy(.13,.13,.09,Me(ST),0,0,z+.55,sr,8,'x'));
    const mr=otcGr(g,s*1.13,AY,-.55,0,true);box(.06,.15,LM,Me(ST),0,0,LM/2,mr);otcCy(.12,.12,.08,Me(ST),0,0,0,mr,8,'x');
    const ch=otcGr(g,s*1.2,AY,2.85,0,true);box(.14,.34,.34,Me(ST),0,0,0,ch);otcCy(.045,.045,1.6,Me(ST),0,0,.8,ch,6,'z');box(.05,.42,.05,Me(ST),0,-.3,-.05,ch);return {s,sr,mr,ch};});
  /* the cab */
  box(2.9,.1,2.8,I('#4a3f35'),0,CF-.05,-6.4,g);box(2.84,.05,2.7,I('#8a6a45'),0,4.27,-6.4,g);box(.3,.03,.3,G('#fff0c8'),0,4.24,-6.8,g);
  [1,-1].forEach(s=>{box(.06,1.2,2.7,X(K),s*1.47,2.4,-6.4,g);box(.06,1.1,2.7,I(CG),s*1.41,2.45,-6.4,g);
    [-5.11,-6.4,-7.6].forEach((z,i)=>{const w=i===1?.1:i?.3:.12;box(.06,.75,w,X(K),s*1.47,3.375,z,g);box(.06,.75,w,I(CG),s*1.41,3.375,z,g);});
    box(.06,.55,2.7,X(K),s*1.47,4.025,-6.4,g);box(.06,.5,2.7,I(CG),s*1.41,4,-6.4,g);box(.16,.05,2,I('#6d5236'),s*1.4,3,-6.4,g);
    box(.1,2.5,.05,X(K),s*1.46,3.05,-5.05,g);box(.44,1.15,.05,X(K),s*1.2,2.375,-5.05,g);box(.44,.35,.05,X(K),s*1.2,4.125,-5.05,g);
    box(.1,2.4,.05,I(CG),s*1.43,3.1,-5.1,g);box(.44,1.05,.05,I(CG),s*1.2,2.425,-5.1,g);box(.44,.3,.05,I(CG),s*1.2,4.1,-5.1,g);
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(.44,1),otcK('#ffffff','w'));gl.position.set(s*1.2,3.45,-5.075);g.add(gl);
    otcTxt(g,'1950',1,.42,OTC.GOLD,s*1.506,2.45,-6.4,s*PI/2,{bg:K,kind:'e'});
    box(.5,.58,.5,I('#3a3a3e'),s*1.08,CF+.29,-6.4,g);box(.5,.06,.5,I('#7a3b2a'),s*1.08,CF+.6,-6.4,g);});
  box(1.96,2.5,.05,X(K),0,3.05,-5.05,g);box(1.96,2.4,.05,I(CG),0,3.1,-5.1,g);otcArc(g,X(K),1.56,.3,3.2,0,4.3,-6.55);
  otcCy(1,1,.45,I('#2c2d31'),0,BY,-5.33,g,18,'z');box(1.9,1.3,.45,I('#2c2d31'),0,2.5,-5.33,g);
  box(.74,.6,.06,I('#55575d'),0,2.5,-5.57,g);const fire=box(.5,.36,.02,new THREE.MeshBasicMaterial({color:0xff7a1a}),0,2.5,-5.61,g);fire.userData.dyn=true;
  [1,-1].forEach(s=>otcRb(.24,.44,.04,I('#6a6c72'),s*.4,2.5,-5.68,g,0,s*.9,0));
  [[0,3.8,.17],[.42,3.62,.12],[-.42,3.62,.12]].forEach((q,i)=>{otcCy(q[2]+.03,q[2]+.03,.06,Me(BRS),q[0],q[1],-5.58,g,14,'z');otcCy(q[2],q[2],.07,G('#fbf7ea'),q[0],q[1],-5.585,g,14,'z');otcCy(.02,.02,.08,G('#222222'),q[0],q[1],-5.59,g,6,'z');if(i)otcRb(.02,q[2]*.8,.01,G('#b3261e'),q[0]+(i===1?.03:-.03),q[1]+.03,-5.626,g,0,0,i===1?-.7:.7);});
  const needle=otcGr(g,0,3.8,-5.626,0,true);box(.024,.14,.01,G('#b3261e'),0,.06,0,needle);
  otcRb(.05,.05,1,I('#8f2019'),-.6,3.98,-5.9,g,0,.93,0);otcSp(.06,I('#c5221f'),-1,3.98,-6.2,g,0,0,0,8,6);
  otcCy(.04,.04,.75,Me(BRS),-.8,CF+.37,-5.75,g,6);box(.3,.04,.05,Me(BRS),-.9,CF+.76,-5.75,g);
  otcCy(.035,.035,.42,G('#d6eeff'),.5,3.2,-5.6,g,6);otcCy(.038,.038,.2,G('#2b7bd6'),.5,3.09,-5.6,g,6);[2.98,3.42].forEach(y=>otcCy(.05,.05,.04,Me(BRS),.5,y,-5.6,g,6));
  box(.015,.015,1.5,I('#d8c48a'),-.9,4.18,-6.2,g);box(.015,.25,.015,I('#d8c48a'),-.9,4.06,-5.85,g);otcSp(.04,I('#c5221f'),-.9,3.93,-5.85,g,0,0,0,6,5);
  const en=otcMan(g,-1.08,CF,-6.45,0,{sit:.63,shirt:'#4a6fa8',pants:'#3a5a8f',hat:'stripe',hair:'#6b5a48',aR:[-1.1,-.3,0],aL:[-.9,-.5,0],glove:'#c9a36a'});box(.33,.09,.29,I('#c5221f'),0,en.userData.hip+.585,0,en);otcRb(.17,.17,.02,I('#c5221f'),0,en.userData.hip+.5,.135,en,0,0,PI/4);
  const fm=otcMan(g,.82,CF,-6.55,-.75,{shirt:'#7a4a2e',pants:'#3b4252',hat:'cap',hatC:'#3b3b3f',aR:[-.9,-.4,0],aL:[-.7,-.6,0],glove:'#8a6b45'});otcRb(.04,.04,1.15,I('#8a6a45'),-.03,.98,.5,fm,.22,0,0);box(.34,.03,.4,I('#b4b8bf'),-.03,.86,1.12,fm);[[-.1,.95,1.04],[.06,.95,1.06],[-.02,.96,1.2],[-.11,.94,1.24],[.07,.94,1.25],[-.02,1.05,1.12]].forEach(q=>{const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.085,0),I('#0c0c0e'));m.position.set(q[0],q[1],q[2]);fm.add(m);});
  otcFin(g);let ba=0;
  return {id:'loco',name:'Steam engine',e:'🚂',g,len:16,stack:[0,4.9,5.7],eye:[-1.2,3.45,-5.45],
    stops:[{p:[0,3.15,-7.95],look:[0,2.8,-5.6],e:'🔥',t:'The hot fire',say:'The fire is hot and orange. Fire heats the water. Hot water makes steam. Steam pushes the wheels!'},
      {p:[0,3.3,-6.9],look:[0,3.72,-5.6],e:'⏲️',t:'Three round gauges',say:'Count the round gauges. One, two, three. The needle shows how strong the steam is.'},
      {p:[.25,3.3,-5.85],look:[-1.1,3.4,-6.5],e:'🧑‍✈️',t:'The engineer drives',say:'The engineer drives the train. He has a striped cap and a red bandana.'},
      {p:[-.5,3.5,-8.3],look:[.3,2.9,-6],e:'⛏️',t:'The fireman shovels coal',say:'The fireman shovels black coal into the fire. Scoop, scoop, scoop!'}],
    upd(dt,t,v,d){const th=d/R;for(let i=0;i<3;i++)ax[i].rotation.x=th;
      for(let i=0;i<2;i++){const q=rods[i],a=th+(q.s<0?PI/2:0),py=-CR*Math.sin(a),pz=CR*Math.cos(a);q.sr.position.y=AY+py;q.sr.position.z=-.55+pz;q.mr.position.y=AY+py;q.mr.position.z=-.55+pz;q.mr.rotation.x=Math.asin(py/LM);q.ch.position.z=-.55+pz+Math.sqrt(LM*LM-py*py);}
      ba+=((v>.3&&v<11?1:0)-ba)*Math.min(1,dt*1.5);bell.rotation.x=Math.sin(t*5.2)*.55*ba;
      fire.material.color.setRGB(1,.3+.1*Math.sin(t*9)+.07*Math.sin(t*23.7),.03);needle.rotation.z=1.9-Math.min(3.8,v*.09+1.2+.05*Math.sin(t*3));}};}
/* ================= the tender ================= */
function otcTender(){const g=new THREE.Group(),X=otcX,I=otcI,K='#121316',K2='#25272c',PI=Math.PI;
  box(2.8,.3,8.5,X(K2),0,1.08,0,g);box(2.9,2,7.1,X(K),0,2.25,-.65,g);box(2.9,.68,1.3,X(K2),0,1.56,3.55,g);box(2.7,.04,1.3,I('#4a3f35'),0,1.91,3.55,g);
  [1,-1].forEach(s=>{box(.08,1.35,1.3,X(K),s*1.41,2.57,3.55,g);box(.08,1.3,1.3,I('#2a2c30'),s*1.36,2.57,3.55,g);box(.08,.62,4,X(K),s*1.41,3.56,.9,g);otcTxt(g,OTC.ROAD,5.6,.5,OTC.GOLD,s*1.456,2.35,-.5,s*PI/2,{bg:K,kind:'e'});box(.02,.05,7.4,X(OTC.GOLD),s*1.456,1.5,-.5,g);
    [.2,-.2].forEach(q=>box(.04,2,.04,X(K2),s*1.47,2.3,-3.9+q,g));for(let i=0;i<5;i++)box(.04,.04,.4,X(K2),s*1.47,1.6+i*.4,-3.9,g);});
  box(2.9,.62,.08,X(K),0,3.56,-1.1,g);box(2.7,.5,3.8,X('#0d0d0f'),0,3.4,.9,g);
  for(let i=0;i<46;i++){const x=(otcR()-.5)*2.4,z=-.9+otcR()*3.7,h=3.62+.4*(1-Math.abs(x)/1.3)*(.5+.5*otcR()),m=new THREE.Mesh(new THREE.IcosahedronGeometry(.2+otcR()*.14,0),X(i%3?'#0e0e11':'#202127'));m.position.set(x,h,z);m.rotation.set(otcR()*3,otcR()*3,0);g.add(m);}
  box(2.74,1.3,.04,I('#2a2c30'),0,2.6,2.92,g);box(1,.6,.05,I('#08080a'),0,2.22,2.94,g);[2.62,2.82,3.02].forEach(y=>box(1.1,.16,.05,I('#5b4630'),0,y,2.95,g));
  for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.1+otcR()*.06,0),I('#0c0c0e'));m.position.set((otcR()-.5)*.8,1.98+(i<3?.12:0),3+otcR()*.25);g.add(m);}
  otcTxt(g,'COAL',.8,.24,'#ffffff',0,3.02,2.99,0,{bg:'#5b4630'});
  box(.78,1.3,.3,I('#2f3b4a'),.98,2.6,3.08,g);otcTxt(g,'WATER',.66,.22,'#ffffff',.98,3.06,3.235,0,{bg:'#1d5fae'});box(.62,.56,.02,I('#aeb4bd'),.98,2.62,3.235,g);box(.54,.48,.02,otcG('#2b8be0'),.98,2.62,3.245,g);[[2.74,-.06],[2.6,.07],[2.46,-.04]].forEach(q=>box(.3,.035,.02,otcG('#a9dcff'),.98+q[1],q[0],3.25,g));{const t=new THREE.Mesh(new THREE.TorusGeometry(.09,.022,5,12),I('#d42a22'));t.position.set(.98,2.2,3.27);g.add(t);box(.04,.04,.1,I('#9a9da3'),.98,2.2,3.26,g);box(.05,.05,.2,I('#9a9da3'),.98,2.12,3.32,g);}
  otcCy(.19,.15,.3,I('#aeb4bd'),.98,2.08,3.5,g,10);otcCy(.17,.17,.02,otcG('#2b8be0'),.98,2.225,3.5,g,10);
  box(1.6,.05,.95,I('#55575c'),0,1.9,4.6,g);
  otcCy(.42,.42,.14,X(K2),0,3.3,-2.9,g,12);box(.3,.05,.05,X('#8d9299'),0,3.4,-2.9,g);otcCy(.1,.1,.1,otcG('#ff3b2f'),-1.1,2.9,-4.22,g,8,'z');
  otcTruck(g,2.5,.45,1.7);otcTruck(g,-2.5,.45,1.7);box(.24,.24,.7,X(K2),0,.8,-4.3,g);box(.24,.24,.5,X(K2),0,.8,4.3,g);
  otcFin(g);
  return {id:'tender',name:'Coal tender',e:'🪨',g,len:9,stops:[{p:[.4,3.5,5.2],look:[.5,3.1,2.95],e:'🪨',t:'Coal and water',say:'Black coal for the fire. Blue water to make steam. The engine is hungry and thirsty!'}],upd(){}};}
/* ================= the mail car ================= */
function otcTrunk(g,x,y,z,w,h,d,c){const I=otcI;box(w,h,d,I(c),x,y+h/2,z,g);box(w+.02,.03,d+.02,I('#2a2420'),x,y+h*.68,z,g);[-.3,.3].forEach(q=>box(w+.03,h+.02,.06,I('#5a4024'),x,y+h/2,z+q*d,g));[-1,1].forEach(a=>[-1,1].forEach(b=>[0,1].forEach(c2=>box(.07,.07,.07,otcMe('#d0a548'),x+a*w/2,y+c2*h,z+b*d/2,g))));}
function otcCase(g,x,y,z,w,h,d,c,ry){const q=otcGr(g,x,y,z,ry||0);box(w,h,d,otcI(c),0,h/2,0,q);box(w+.01,.02,d+.01,otcI('#3a2a1c'),0,h*.5,0,q);box(.16,.03,.05,otcI('#3a2a1c'),0,h+.03,0,q);[-.3,.3].forEach(a=>box(.04,.06,d+.02,otcMe('#d0a548'),a*w,h*.5,0,q));return q;}
function otcMail(){const F=OTC.FY,I=otcI,X=otcX,Me=otcMe,PI=Math.PI,W1='#8a6a45',W2='#6d5236';
  const g=otcShell({name:'U.S. MAIL',nameZ:4.5,inC:'#c9b48a',flC:'#5e4630',wins:{l:[[8.3,.8],[6.2,.8],[4.1,.8],[-6,.8],[-8.2,.8]],r:[[2.6,.8],[-6,.8],[-8.2,.8]]},doors:{l:[[-.5,2]]}});
  box(.04,2.2,2,X('#1f3a2e'),1.535,2.25,-2.62,g);box(.03,2.2,2,X('#1f3a2e'),-1.515,2.25,-.5,g);box(.02,.5,.5,X('#10161a'),-1.53,2.8,-.5,g);box(.06,.05,4.3,X('#111'),1.53,3.38,-1.6,g);
  box(.06,.06,2,I('#d42a22'),1.46,2.62,-.5,g);otcRb(.06,.06,.75,I('#d42a22'),1.6,2.9,-.2,g,0,-.42,0);otcRb(.06,.06,.75,I('#d42a22'),1.6,2.34,-.2,g,0,-.42,0);box(.06,.62,.06,I('#d42a22'),1.75,2.62,-.54,g);box(.06,.62,.06,I('#d42a22'),1.46,2.62,.14,g);
  /* sorting desk with pigeonholes full of letters */
  box(.62,.06,4.7,I(W1),-1.07,F+.85,6.85,g);box(.06,.85,4.7,I(W2),-.78,F+.42,6.85,g);box(.06,1.1,4.7,I('#5b4630'),-1.35,F+1.45,6.85,g);
  for(let i=0;i<4;i++)box(.3,.03,4.7,I(W1),-1.2,F+.92+i*.35,6.85,g);for(let i=0;i<=12;i++)box(.3,1.05,.03,I(W1),-1.2,F+1.44,4.51+i*.39,g);
  const LC=['#ffffff','#f3ead2','#dfe9f5','#f7d9d9'];for(let r=0;r<3;r++)for(let c=0;c<12;c++)if(otcR()>.25){const h=.08+otcR()*.17;box(.2,h,.22,I(LC[(r+c)%4]),-1.18,F+.935+r*.35+h/2,4.705+c*.39,g);}
  box(.3,.03,.4,I('#ffffff'),-1.02,F+.9,7.4,g);box(.28,.05,.36,I('#f3ead2'),-1.05,F+.9,5.6,g);otcCy(.1,.14,.16,otcG('#ffe9a8'),-1.1,F+1.05,8.6,g,8);
  const ck=otcMan(g,-.5,F,6.5,-PI/2,{shirt:'#e8e4da',pants:'#3b3f4a',hat:'cap',hatC:'#2f6b4a',aL:[-1,-.5,0],aR:[-.6,-1,0],tie:'#222222',hair:'#8a8a8a'});box(.17,.11,.01,I('#ffffff'),-.3,ck.userData.hip+.3,.42,ck);
  /* parcels on a shelf */
  box(.55,.05,5.4,I(W1),1.1,F+.6,6.3,g);[3.7,6.3,8.9].forEach(z=>box(.5,.6,.06,I(W2),1.1,F+.3,z,g));
  [[8.6,.5,.4,.5,'#b8894f'],[7.8,.4,.3,.6,'#c79a5e'],[7.0,.5,.5,.45,'#a97a42'],[6.1,.45,.25,.7,'#c79a5e'],[5.2,.5,.42,.5,'#b8894f'],[4.3,.4,.34,.4,'#d3ab72']].forEach(q=>{box(q[1],q[2],q[3],I(q[4]),1.1,F+.625+q[2]/2,q[0],g);box(q[1]+.01,q[2]+.01,.025,I('#f3ead2'),1.1,F+.625+q[2]/2,q[0],g);box(.025,q[2]+.01,q[3]+.01,I('#f3ead2'),1.1,F+.625+q[2]/2,q[0],g);});
  /* three mail sacks by the door */
  [-.9,0,.9].forEach(x=>{const z=1;otcSp(.38,I('#7f8894'),x,F+.46,z,g,1,1.2,1,8,6);cyl(.08,.16,.22,I('#6c747f'),x,F+.98,z,g,8);box(.26,.045,.045,I('#d42a22'),x,F+.93,z,g);cyl(.386,.386,.22,I('#1d4fae'),x,F+.48,z,g,10);otcTxt(g,'MAIL',.46,.17,'#ffffff',x,F+.48,z+.392,0,{bg:'#1d4fae',sans:1});});
  /* trunks, suitcases and a red bicycle */
  otcTrunk(g,-1,F,-3.6,.7,.62,1,'#7a4f2a');otcCase(g,-1,F+.64,-3.6,.5,.2,.7,'#2f6b8f');otcTrunk(g,1,F,-4.3,.7,.7,1.1,'#2f6b4a');otcTrunk(g,1,F,-5.7,.7,.55,1,'#27408b');otcCase(g,1,F+.57,-5.7,.5,.22,.74,'#b8452b');
  otcCase(g,1.05,F,-7.4,.6,.24,.9,'#8a5a2a');otcCase(g,1.05,F+.25,-7.4,.55,.2,.8,'#c7a22a');otcCase(g,1.05,F+.46,-7.4,.45,.18,.66,'#7a2d46');otcTrunk(g,-1,F,-9.2,.7,.6,1,'#5a3a22');box(.6,.5,.6,I('#c9a36a'),.98,F+.25,-9.3,g);
  {const b=otcGr(g,-1.12,F,-6.4),RD=I('#d42a22'),T=I('#151517');b.rotation.z=.13;[-.52,.52].forEach(z=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.32,.028,5,18),T);t.rotation.y=PI/2;t.position.set(0,.35,z);b.add(t);for(let i=0;i<4;i++)otcRb(.012,.62,.012,I('#b9bdc4'),0,.35,z,b,i*PI/4,0,0);});
    otcRb(.04,.04,.68,RD,0,.8,.12,b,-.06,0,0);otcRb(.04,.04,.68,RD,0,.58,.16,b,.72,0,0);otcRb(.04,.55,.04,RD,0,.6,-.2,b,.25,0,0);otcRb(.03,.04,.5,RD,0,.37,-.32,b,-.08,0,0);otcRb(.04,.6,.04,RD,0,.62,.5,b,-.3,0,0);
    box(.44,.03,.03,I('#b9bdc4'),0,.95,.42,b);box(.12,.05,.24,T,0,.9,-.26,b);box(.2,.03,.03,T,0,.33,-.06,b);}
  otcFin(g);
  return {id:'mail',name:'Mail car',e:'✉️',g,len:22,upd(){},stops:[
    {p:[.5,2.5,8.9],look:[-1.1,2.45,6.5],e:'✉️',t:'Sorting the letters',say:'The mail clerk sorts the letters. Each letter goes in a little square box.'},
    {p:[0,2.5,3.7],look:[.3,1.9,.6],e:'📬',t:'Three mail bags',say:'Count the mail bags. One, two, three. The hook on the door grabs a bag as the train rushes by.'},
    {p:[.3,2.5,-2.9],look:[-.95,1.8,-6],e:'🚲',t:'Trunks and a red bicycle',say:'Big trunks and small suitcases. And a red bicycle with two round wheels.'}]};}
/* ================= the circus car ================= */
const otcM4=new THREE.Matrix4();
function otcDk(d){for(let i=0;i<OTZ.length;i++){const z=OTZ[i];if(z[2]==='tunnel'&&d>z[0]-8&&d<z[1]+8)return 1;}return 0;}
function otcCircus(){const F=OTC.FY,I=otcI,X=otcX,G=otcG,PI=Math.PI,RD='#c5221f',GD='#f2c230',WH='#f7f1e3',BL='#2b7bd6',H=10.6;
  const wz=[[8,3.4],[4,3.4],[0,3.4],[-4,3.4],[-8,3.4]];
  const g=otcShell({col:RD,col2:GD,pierC:GD,inC:'#d9433b',inLo:'#b3261e',flC:'#d6b45c',ceC:'#27408b',wins:{l:wz,r:wz},bars:true,wy0:1.85,wy1:3.3,road:'',noVest:true,noRoof:true,endC:'#8f1a17'});
  for(let i=0;i<10;i++)otcArc(g,X(i%2?WH:RD),1.5,.5,2.12,0,3.76,H-1.06-i*2.12);
  [1,-1].forEach(s=>{box(.06,.1,21.2,X(GD),s*1.5,3.8,0,g);otcTxt(g,'★ CIRCUS ★',5,.66,GD,s*1.506,1.4,0,s*PI/2,{bg:RD,kind:'e'});otcTxt(g,'ANIMALS · CLOWNS · JUGGLERS',7.2,.3,RD,s*1.506,3.56,0,s*PI/2,{bg:GD,kind:'e'});box(.015,.36,7.4,X(GD),s*1.5,3.56,0,g);
    [6.5,-6.5].forEach(z=>{otcCy(.4,.4,.03,X(GD),s*1.51,1.4,z,g,14,'x');otcCy(.3,.3,.04,X(RD),s*1.51,1.4,z,g,14,'x');otcCy(.1,.1,.06,X(GD),s*1.51,1.4,z,g,8,'x');for(let i=0;i<4;i++)otcRb(.035,.6,.035,X(GD),s*1.53,1.4,z,g,i*PI/4,0,0);});
    const PC=[RD,GD,BL,'#2f9e5a',WH];for(let i=0;i<40;i++){const m=cyl(.13,0,.24,I(PC[i%5]),s*1.36,3.16,10.1-i*.52,g,3);m.scale.x=.12;}});
  for(let i=0;i<16;i++)box(.09,.02,.09,G('#ffe45c'),(otcR()-.5)*2.4,3.695,10-i*1.3+otcR()*.6,g);
  /* ringmaster, calliope and drums */
  const rm=otcMan(g,-.85,F,8.3,.46,{shirt:RD,pants:WH,shoe:'#111111',hat:'top',hair:'#2a1a12',btn:GD,wave:'L',aR:[-.2,-.5,.1]});box(.15,.03,.02,I('#2a1a12'),0,rm.userData.hy-.035,.15,rm);box(.44,.36,.05,I(RD),0,rm.userData.hip-.16,-.11,rm);otcCy(.015,.015,.9,I(GD),-.33,.5,.2,rm,5);
  box(.7,.9,1.3,I(RD),1.02,F+.45,8.2,g);box(.72,.08,1.32,I(GD),1.02,F+.9,8.2,g);box(.72,.08,1.32,I(GD),1.02,F+.08,8.2,g);box(.1,.04,1.1,I(WH),.63,F+.7,8.2,g);for(let i=0;i<8;i++)otcCy(.045,.045,.3+i*.085,I(GD),1.1,F+.94+(.3+i*.085)/2,7.68+i*.15,g,8);
  otcCy(.38,.38,.3,I(RD),1.05,F+.4,9.85,g,14,'x');otcCy(.36,.36,.32,I(WH),1.05,F+.4,9.85,g,14,'x');otcCy(.39,.39,.04,I(GD),.92,F+.4,9.85,g,14,'x');otcCy(.39,.39,.04,I(GD),1.18,F+.4,9.85,g,14,'x');
  otcCy(.2,.2,.14,I(BL),.55,F+.62,9.95,g,12);otcCy(.19,.19,.15,I(WH),.55,F+.62,9.95,g,12);otcCy(.02,.02,.56,I('#9a9da3'),.55,F+.28,9.95,g,5);otcRb(.02,.02,.3,I('#c9a36a'),.5,F+.72,9.9,g,.2,.5,0);otcRb(.02,.02,.3,I('#c9a36a'),.62,F+.72,9.92,g,.2,-.4,0);
  /* elephant */
  const el=otcGr(g,.58,F,5.5,-.3),GY=I('#8d9299'),GY2=I('#7b8088');
  otcSp(.75,GY,0,1.25,0,el,.85,.9,1.35,12,8);[[.36,.62],[-.36,.62],[.36,-.62],[-.36,-.62]].forEach(q=>{otcCy(.19,.2,.8,GY,q[0],.4,q[1],el,8);box(.3,.06,.1,I('#e9e2cf'),q[0],.04,q[1]+.17,el);});
  otcSp(.48,GY,0,1.55,1.1,el,1,1,1,12,8);[1,-1].forEach(s=>{otcSp(.045,I('#111111'),s*.3,1.68,1.44,el,0,0,0,6,5);const t=otcCy(.02,.05,.42,I('#fffbe8'),s*.2,1.22,1.55,el,6);t.rotation.x=-1.9;});
  const ears=[1,-1].map(s=>{const e=otcGr(el,s*.4,1.6,1.02,0,true);otcSp(.42,GY2,s*.32,0,-.04,e,.9,1,.14);return e;});
  const t0=otcGr(el,0,1.42,1.52,0,true);otcCy(.16,.13,.42,GY,0,-.2,0,t0,8);const t1=otcGr(t0,0,-.4,0,0,true);otcCy(.13,.1,.42,GY,0,-.2,0,t1,8);const t2=otcGr(t1,0,-.4,0,0,true);otcCy(.1,.07,.38,GY,0,-.18,0,t2,8);
  box(1.16,.05,1,I(RD),0,1.93,0,el);[1,-1].forEach(s=>{otcRb(.05,.5,1,I(RD),s*.6,1.72,0,el,0,0,s*.12);box(.07,.07,1.02,I(GD),s*.64,1.48,0,el);});otcSp(.13,I(GD),0,2,1.18,el,1,.5,1);otcRb(.04,.6,.04,GY,0,1.3,-1.03,el,.3,0,0);
  /* giraffe: its neck goes up through a hatch in the roof, and ducks for tunnels */
  const gi=otcGr(g,.72,F,2.1,-.15),YL=I('#e8b84a'),BRN=I('#8a5a2a');
  otcSp(.5,YL,0,1.45,0,gi,.72,.8,1.2);[[.2,.42],[-.2,.42],[.2,-.42],[-.2,-.42]].forEach(q=>{otcCy(.07,.08,1.15,YL,q[0],.575,q[1],gi,6);box(.14,.08,.16,BRN,q[0],.04,q[1],gi);});otcRb(.03,.6,.03,YL,0,1.2,-.62,gi,.2,0,0);
  [[.34,1.55,.3],[.35,1.35,-.1],[.33,1.6,-.35],[-.34,1.5,.2],[-.35,1.4,-.3],[-.33,1.62,.5],[0,1.86,0],[.1,1.84,-.4]].forEach(q=>otcSp(.1,BRN,q[0],q[1],q[2],gi,q[0]?.3:1,q[0]?1:.3,1,6,5));
  const nk=otcGr(gi,0,1.72,.42,0,true);otcCy(.12,.17,2.1,YL,0,1.05,0,nk,8);box(.03,1.9,.06,BRN,0,1.05,-.15,nk);[[.13,.4],[-.14,.75],[.12,1.1],[-.12,1.45],[.11,1.75]].forEach(q=>otcSp(.08,BRN,q[0],q[1],.02,nk,.3,1,1,6,5));
  otcSp(.17,YL,0,2.2,.14,nk,.9,.9,1.9);otcSp(.1,I('#f6dfa8'),0,2.16,.42,nk,1,.8,1);[1,-1].forEach(s=>{otcCy(.02,.02,.16,BRN,s*.07,2.4,.04,nk,5);otcSp(.035,BRN,s*.07,2.49,.04,nk,0,0,0,6,5);otcSp(.07,YL,s*.18,2.27,-.02,nk,1.4,.6,.4,6,5);otcSp(.032,I('#111111'),s*.135,2.24,.2,nk,0,0,0,6,5);});
  nk.rotation.x=.12;nk.rotation.order='YXZ';nk.scale.setScalar(.78);box(.56,.02,.56,I('#0b1026'),.68,3.694,2.6,g);[[0,.33],[0,-.33]].forEach(q=>box(.72,.1,.06,X(GD),.68,4.2,2.68+q[1],g));[.33,-.33].forEach(q=>box(.06,.1,.72,X(GD),.68+q,4.2,2.68,g));otcRb(.66,.04,.6,X(RD),.68,4.4,2.08,g,.7,0,0);
  /* lion in a gold cage */
  box(1.4,.2,2.8,I(RD),.7,F+.1,-.9,g);box(1.4,.14,2.8,I(RD),.7,F+2,-.9,g);box(1.44,.05,2.84,I(GD),.7,F+.22,-.9,g);box(1.44,.05,2.84,I(GD),.7,F+1.92,-.9,g);
  for(let z=-2.22;z<.5;z+=.24)box(.035,1.7,.035,I(GD),.03,F+1.07,z,g);[-2.28,.48].forEach(z=>{for(let x=.2;x<1.35;x+=.2)box(.035,1.7,.035,I(GD),x,F+1.07,z,g);});otcTxt(g,'LION',.9,.24,GD,-.005,F+2,-.9,-PI/2,{bg:RD});
  const li=otcGr(g,.72,F+.2,-.9,-PI/2),TAN=I('#cf8a2a'),MN=I('#6b3f12');li.scale.setScalar(.85);
  otcSp(.33,TAN,0,.62,-.1,li,.85,.85,1.6);[[.17,.3],[-.17,.3],[.17,-.45],[-.17,-.45]].forEach(q=>{otcCy(.08,.085,.5,TAN,q[0],.25,q[1],li,6);box(.18,.07,.2,TAN,q[0],.035,q[1]+.04,li);});
  otcSp(.3,MN,0,.95,.36,li,1,1,.7);otcSp(.2,TAN,0,.95,.5,li);otcSp(.09,I('#f3e0b8'),0,.9,.67,li);box(.06,.04,.03,I('#2a1a12'),0,.93,.76,li);[1,-1].forEach(s=>{otcSp(.03,I('#111111'),s*.08,1.02,.67,li,0,0,0,6,5);otcSp(.06,TAN,s*.17,1.16,.42,li,0,0,0,6,5);});
  const tl=otcGr(li,0,.72,-.6,0,true);otcCy(.025,.025,.6,TAN,0,.3,0,tl,5);otcSp(.07,MN,0,.62,0,tl,0,0,0,6,5);
  /* seal balancing a ball */
  otcCy(.42,.52,.42,I(RD),.72,F+.21,-3.7,g,12);otcCy(.53,.53,.06,I(GD),.72,F+.05,-3.7,g,12);otcCy(.43,.43,.05,I(GD),.72,F+.42,-3.7,g,12);
  const se=otcGr(g,.72,F+.44,-3.7,-PI/2,true),DK=I('#4d535e');otcSp(.24,DK,0,.2,-.08,se,1,.8,1.8);{const n=otcCy(.13,.2,.6,DK,0,.48,.22,se,8);n.rotation.x=.35;}otcSp(.14,DK,0,.82,.36,se,1,1,1.2);otcSp(.07,I('#6a7079'),0,.84,.52,se);otcSp(.025,I('#111111'),0,.87,.585,se,0,0,0,6,5);
  [1,-1].forEach(s=>{otcSp(.022,I('#111111'),s*.08,.9,.44,se,0,0,0,6,5);otcRb(.3,.04,.16,DK,s*.26,.16,.22,se,0,0,-s*.5);otcRb(.14,.03,.26,DK,s*.1,.1,-.5,se,0,s*.5,0);});
  const bl=otcGr(se,0,1.12,.54,0,true);for(let i=0;i<6;i++)bl.add(new THREE.Mesh(new THREE.SphereGeometry(.2,3,8,i*PI/3,PI/3),I([RD,GD,BL][i%3])));
  otcCy(.15,.12,.26,I('#9a9da3'),.25,F+.13,-4.75,g,8);[0,1].forEach(i=>otcRb(.05,.03,.2,I('#c9d3dc'),.25+i*.06,F+.3,-4.75,g,.9,i*1.5,0));
  /* the little ring with a striped tent top: clown and juggler */
  const RX=.1,RZ=-7.5;otcCy(1.15,1.15,.02,I('#ecd592'),RX,F+.012,RZ,g,20);
  for(let i=0;i<12;i++){const c=I(i%2?WH:RD),c2=I(i%2?RD:WH),m=new THREE.Mesh(new THREE.TorusGeometry(1.2,.1,5,3,PI/6),c);m.rotation.set(PI/2,0,i*PI/6);m.position.set(RX,F+.08,RZ);g.add(m);
    const t=new THREE.Mesh(new THREE.CylinderGeometry(.05,1.3,.44,1,1,true,i*PI/6,PI/6),c);t.userData.inv=true;t.position.set(RX,3.46,RZ);g.add(t);
    [0,1].forEach(q=>{const v=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,.16,1,1,true,i*PI/6,PI/6),c2);v.userData.inv=!!q;v.position.set(RX,3.17,RZ);g.add(v);});}
  const cl=otcMan(g,.75,F,-6.7,-.76,{shirt:'#f4d03f',pants:BL,shoe:RD,hat:'cone',hatC:'#2f9e5a',hair:0,wave:'L',aR:[-.3,-.8,.2],skin:'#fbeee0',btn:RD});
  otcSp(.05,I(RD),0,cl.userData.hy-.01,.165,cl,0,0,0,6,5);[1,-1].forEach(s=>{otcSp(.11,I('#f07a1a'),s*.17,cl.userData.hy+.03,-.02,cl,0,0,0,6,5);box(.2,.1,.42,I(RD),s*.12,.05,.1,cl);});cyl(.25,.25,.05,I(WH),0,cl.userData.hip+.58,0,cl,12);
  const jg=otcMan(g,.35,F,-8.5,-.35,{shirt:'#7a3fb0',pants:'#1c1c1e',hair:'#2a1a12',btn:GD,aL:[-.35,-1.25,.4],aR:[-.35,-1.25,.4],bare:1});box(.46,.2,.27,I(GD),0,jg.userData.hip+.1,0,jg);
  const jb=otcGr(g,.35,F,-8.5,-.35,true),balls=new THREE.InstancedMesh(new THREE.SphereGeometry(.1,10,8),new THREE.MeshBasicMaterial(),3);[RD,'#ffd21f',BL].forEach((c,i)=>balls.setColorAt(i,C(c)));balls.frustumCulled=false;jb.add(balls);
  /* flags on the roof */
  const flags=[6,-6].map((z,i)=>{otcCy(.03,.03,.7,X(GD),0,4.6,z,g,5);otcSp(.06,X(GD),0,4.93,z,g,0,0,0,6,5);const f=otcGr(g,0,4.75,z,0,true);box(.02,.3,.55,X(i?BL:GD),0,0,-.3,f);box(.022,.1,.55,X(RD),0,0,-.3,f);return f;});
  otcFin(g);let nk0=0;
  return {id:'circus',name:'Circus car',e:'🎪',g,len:22,stops:[
    {p:[.1,2.9,10.2],look:[.1,2.45,6.6],e:'🎪',t:'Welcome to the circus!',say:'Welcome to the circus! The ringmaster has a red coat and a tall black hat. The elephant is big and gray. Its trunk swings.'},
    {p:[-1.1,2.5,4.4],look:[.6,2.75,1.6],e:'🦒',t:'Tall giraffe, loud lion',say:'The giraffe is so tall! Its neck goes up through the roof. The lion is in the gold cage. Roar! That is loud.'},
    {p:[-1,2.5,-2.2],look:[.5,2.55,-3.7],e:'🦭',t:'A seal with a ball',say:'The seal balances a round ball on its nose. The ball is red, yellow and blue.'},
    {p:[-.95,2.5,-5],look:[.4,2.75,-7.8],e:'🤹',t:'Three juggling balls',say:'Count the juggling balls. One, two, three. Up and down they go! The clown waves hello.'}],
    upd(dt,t,v,d){const a=Math.sin(t*1.3),b=Math.sin(t*1.1);
      t0.rotation.x=-.25+.15*a;t0.rotation.z=.35*b;t1.rotation.z=.3*Math.sin(t*1.1-.6);t1.rotation.x=.2*Math.sin(t*1.3-.5)-.1;t2.rotation.x=-.5-.4*Math.sin(t*1.3-1);t2.rotation.z=.25*Math.sin(t*1.1-1.2);
      ears[0].rotation.y=.25+.25*Math.sin(t*2.1);ears[1].rotation.y=-.25-.25*Math.sin(t*2.1+.4);
      nk0+=((otcDk(d-10)||otcDk(d-62)?1:0)-nk0)*Math.min(1,dt*2.6);nk.rotation.x=.12+1.3*nk0+.04*Math.sin(t*.9)*(1-nk0);nk.rotation.y=.4*nk0;nk.rotation.z=.05*Math.sin(t*.7);
      tl.rotation.z=.7*Math.sin(t*2.4);tl.rotation.x=-.25;
      se.rotation.z=.07*Math.sin(t*2.2);se.position.y=F+.44+.015*Math.sin(t*4.4);bl.rotation.y=t*3;bl.rotation.z=.1*Math.sin(t*2.2+1);
      rm.userData.arm.rotation.z=2.7+.25*Math.sin(t*2);rm.userData.arm.rotation.x=.3*Math.sin(t*1.4);cl.userData.arm.rotation.z=2.5+.4*Math.sin(t*6);
      for(let i=0;i<3;i++){const u=(t*.9+i/3)%1;let x,y;if(u<.72){const s=u/.72;x=-.36+.72*s;y=1.2+3.1*s*(1-s);}else{const s=(u-.72)/.28;x=.36-.72*s;y=1.2-.08*Math.sin(PI*s);}otcM4.makeTranslation(x,y,.4);balls.setMatrixAt(i,otcM4);}balls.instanceMatrix.needsUpdate=true;
      const fa=.12+Math.min(1,v/6)*.3;flags[0].rotation.y=fa*Math.sin(t*7);flags[1].rotation.y=fa*Math.sin(t*7.6+1);}};}
/* ================= the coach ================= */
function otcCoach(){const F=OTC.FY,I=otcI,Me=otcMe,PI=Math.PI,PL='#8a2d3a';
  const wz=[];for(let i=0;i<8;i++)wz.push([8.025-i*2.3,1.75]);
  const g=otcShell({name:'COACH',wins:{l:wz,r:wz},flC:'#4a3a3e',inLo:'#8a6a45'});
  for(let k=0;k<16;k++){const z=8.6-k*1.15;[1,-1].forEach(s=>{box(1,.14,.5,I(PL),s*.9,F+.45,z,g);box(.9,.38,.4,I('#3a2a2a'),s*.9,F+.19,z,g);otcRb(1,.78,.12,I(PL),s*.9,F+.86,z-.29,g,-.08,0,0);box(1,.2,.02,I('#f4efe2'),s*.9,F+1.14,z-.25,g);box(.06,.22,.45,I('#5a3a2a'),s*.4,F+.6,z,g);box(.05,.08,.05,Me('#d0a548'),s*.43,F+1.24,z-.32,g);});}
  [1,-1].forEach(s=>{box(.4,.03,19,I('#b9a05a'),s*1.18,F+1.98,-.2,g);box(.03,.03,19,I('#d0a548'),s*.98,F+2.05,-.2,g);for(let z=9;z>-9.5;z-=2.3)box(.03,.14,.4,I('#b9a05a'),s*1.18,F+1.9,z+.1,g);});
  [[1,7.6,'#8a5a2a'],[1,5,'#2f6b8f'],[1,1.2,'#b8452b'],[1,-3.3,'#c7a22a'],[1,-6.5,'#5a3a22'],[-1,6.4,'#7a2d46'],[-1,3.4,'#2f6b4a'],[-1,-1.6,'#8a5a2a'],[-1,-4.8,'#27408b'],[-1,-7.6,'#b8894f']].forEach((q,i)=>otcCase(g,q[0]*1.18,F+2,q[1],.34,.2+(i%3)*.03,.55+(i%2)*.12,q[2]));
  const S=.52,sit=(x,k,o)=>{const z=8.6-k*1.15,kk=o.k||1;o.sit=S;return otcMan(g,x,F+S*(1-kk),z-.02,0,o);};
  /* a boy with a toy train, and a lady with a round hat box */
  const boy=sit(.58,2,{k:.72,shirt:'#e9c22f',pants:'#3b5a8f',hair:'#5a3a1c',hat:'cap',hatC:'#c5221f',aL:[-.9,-.7,-.15],aR:[-.9,-.7,-.15]});{const y=boy.userData.hip+.2,z=.46;box(.1,.09,.26,I('#c5221f'),0,y,z,boy);otcCy(.045,.045,.16,I('#151517'),0,y+.07,z+.04,boy,8,'z');box(.1,.1,.09,I('#2b7bd6'),0,y+.08,z-.09,boy);cyl(.02,.025,.06,I('#151517'),0,y+.13,z+.09,boy,6);[-.08,.02,.1].forEach(q=>[1,-1].forEach(s=>otcCy(.03,.03,.02,I('#151517'),s*.055,y-.04,z+q,boy,8,'x')));}
  const lady=sit(1.03,2,{shirt:'#d9608f',dress:'#d9608f',pants:'#e8cdb5',shoe:'#7a2d46',hair:'#6b3a1c',long:1,hat:'lady',hatC:'#f4efe2',aL:[-.7,-.9,0],aR:[-.7,-.9,0]});{const y=lady.userData.hip+.27;cyl(.2,.2,.17,I('#9fd3e8'),0,y,.34,lady,14);cyl(.21,.21,.04,I('#f7f1e3'),0,y+.09,.34,lady,14);box(.03,.18,.41,I('#e23d6a'),0,y,.34,lady);otcSp(.04,I('#e23d6a'),0,y+.12,.34,lady,0,0,0,6,5);}
  /* a man reading the newspaper, and the conductor */
  const man=sit(.65,9,{shirt:'#6b6f7a',pants:'#3a3d46',hat:'fedora',hatC:'#5a4a3a',tie:'#8f2019',aL:[-1.1,-.9,.1],aR:[-1.1,-.9,.1]});{const y=man.userData.hip+.52;box(.56,.4,.012,I('#f4efe2'),0,y,.5,man);
    otcLab(man,.54,.38,384,272,(c,w,h)=>{c.fillStyle='#f4efe2';c.fillRect(0,0,w,h);c.fillStyle='#16161a';c.textAlign='center';c.textBaseline='middle';c.font='bold 40px Georgia,serif';c.fillText('THE DAILY TRAIN',w/2,30);c.fillRect(10,56,w-20,4);c.font='bold 52px Georgia,serif';c.fillText('BIG PARADE',w/2,100);c.fillText('TODAY!',w/2,152);c.fillStyle='#8b8f98';c.fillRect(14,186,150,74);c.fillStyle='#55585f';for(let i=0;i<6;i++)c.fillRect(180,188+i*13,190,5);},0,y,.508,0,0,'news');}
  const co=otcMan(g,.3,F,-3.05,-.25,{shirt:'#1f2f55',pants:'#1f2f55',hat:'cond',hatC:'#1f2f55',btn:OTC.GOLD,hair:'#9a9a9a',aR:[-.9,-.9,0],aL:[-.6,-1.1,0]});box(.15,.03,.02,I('#9a9a9a'),0,co.userData.hy-.035,.15,co);box(.12,.07,.01,I('#fff6c8'),.27,co.userData.hip+.33,.42,co);box(.05,.1,.14,I('#c9ced6'),-.27,co.userData.hip+.3,.48,co);
  sit(-.65,4,{shirt:'#5a4a3a',pants:'#3a3028',hat:'fedora',hatC:'#3a3028',tie:'#27408b'});sit(-1.03,4,{shirt:'#3f8f6a',dress:'#3f8f6a',pants:'#e8cdb5',hair:'#2a1a12',long:1,skin:'#c99772'});
  sit(1.03,5,{shirt:'#b8452b',pants:'#2b3040',hair:'#d9b45a',skin:'#f3d3b5'});sit(-1.03,10,{k:.8,shirt:'#9fd3e8',dress:'#9fd3e8',pants:'#e8cdb5',hair:'#2a1a12',long:1,skin:'#8d5e3f'});sit(-.65,10,{shirt:'#7a2d46',dress:'#7a2d46',pants:'#c99772',hair:'#1c1c1e',skin:'#8d5e3f',hat:'lady',hatC:'#27408b',flower:'#ffd21f'});
  sit(1.03,12,{shirt:'#c9b8e8',dress:'#c9b8e8',pants:'#e8cdb5',hair:'#d8d8d8',skin:'#f0cfae'});sit(-1.03,13,{shirt:'#3a5fa0',pants:'#2b3040',hat:'fedora',hatC:'#2b3040',skin:'#c99772'});sit(.65,14,{shirt:'#2f6b4a',pants:'#3a3028',hair:'#8a5a2a'});sit(1.03,7,{shirt:'#e8e4da',pants:'#3b3f4a',hair:'#3a2a1c',tie:'#222222'});
  otcFin(g);
  return {id:'coach',name:'Coach',e:'💺',g,len:22,seat:[-1.02,2.6,.62],upd(){},stops:[
    {p:[0,2.5,9.6],look:[0,2.3,2],e:'💺',t:'Rows of soft red seats',say:'The seats are red and soft. Look up! Suitcases ride on the rack.'},
    {p:[-.2,2.5,7.6],look:[.9,2.12,6.3],e:'🚂',t:'A boy with a toy train',say:'The boy has a little red toy train. The lady has a round hat box on her lap.'},
    {p:[-.2,2.5,-.4],look:[.55,2.6,-2.3],e:'🎫',t:'Tickets, please!',say:'The conductor wears a blue uniform. Click! He punches a hole in the ticket. The man reads the newspaper.'}]};}
/* ================= the dining car ================= */
function otcDiner(){const F=OTC.FY,I=otcI,G=otcG,Me=otcMe,PI=Math.PI,WD='#7a5a3a',SS='#c2c7cf',WH='#fdfdfd';
  const tz=[4.6,2.2,-.2,-2.6,-5,-7.4],wz=tz.map(z=>[z,1.6]).concat([[8.4,1.4]]);
  const g=otcShell({name:'DINING CAR',wins:{l:wz,r:wz},flC:'#3d4a5a',inLo:'#8a6a45'});
  /* the galley kitchen at the front: stove on the left, pantry counter on the right */
  [1,-1].forEach(s=>{box(.82,2.45,.08,I(WD),s*.97,F+1.225,6.3,g);});box(2.84,.35,.08,I(WD),0,F+2.27,6.3,g);
  box(.62,.9,3,I(SS),1.07,F+.45,8.3,g);box(.66,.05,3.04,I('#8d9299'),1.07,F+.92,8.3,g);box(.5,.5,.9,I('#2b2d31'),1.02,F+.4,8.3,g);box(.04,.6,3,I(SS),1.36,F+1.5,8.3,g);box(.3,.04,2.6,I(SS),1.2,F+1.9,8.3,g);
  [[7.5,.17,'#c2c7cf'],[8.3,.2,'#b3542a'],[9.1,.15,'#c2c7cf']].forEach(q=>{cyl(q[1],q[1],.22,I(q[2]),1.05,F+1.06,q[0],g,12);cyl(q[1]+.01,q[1]+.01,.02,I('#55575d'),1.05,F+1.18,q[0],g,12);box(.3+q[1]*2,.03,.04,I('#2b2d31'),1.05,F+1.12,q[0],g);cyl(.1,.1,.02,otcG('#ff5a1f'),1.05,F+.95,q[0],g,10);});
  [7.3,7.8,8.6,9.2].forEach((z,i)=>{box(.02,.3,.03,I(SS),1.2,F+1.74,z,g);cyl(.09,.07,.04,I(i%2?'#b3542a':SS),1.2,F+1.58,z,g,8);});
  const steam=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false}),6);steam.frustumCulled=false;steam.userData.dyn=true;g.add(steam);
  const cook=otcMan(g,.5,F,8.3,-.5,{shirt:WH,pants:'#3b3f4a',hat:'chef',apron:WH,hair:'#2a1a12',skin:'#c99772',aL:[-.8,-.6,0],aR:[-.5,-.9,0],btn:'#c2c7cf'});otcRb(.03,.03,.4,I(SS),-.3,cook.userData.hip+.32,.5,cook,-.5,0,0);otcSp(.06,I(SS),-.3,cook.userData.hip+.42,.68,cook,1,.5,1,6,5);
  box(.6,.9,3,I(WD),-1.08,F+.45,8.3,g);box(.64,.05,3.04,I('#f1ead8'),-1.08,F+.92,8.3,g);box(.5,1.1,.8,I(WH),-1.12,F+1.5,7.2,g);box(.02,.9,.6,I('#dfe9f5'),-.86,F+1.5,7.2,g);box(.03,.2,.04,Me('#c2c7cf'),-.84,F+1.5,7.45,g);otcTxt(g,'ICE',.4,.2,'#1d5fae',-.845,F+1.8,7.2,PI/2,{bg:'#ffffff',sans:1});
  /* pie, cake and ice cream on the counter */
  cyl(.2,.16,.07,I('#b9772e'),-1.02,F+.99,9.3,g,14);cyl(.17,.17,.03,I('#e3b062'),-1.02,F+1.03,9.3,g,14);cyl(.24,.24,.02,I(WH),-1.02,F+.955,9.3,g,14);
  cyl(.19,.19,.2,I('#f2a6c0'),-1.02,F+1.07,8.6,g,14);cyl(.2,.2,.03,I(WH),-1.02,F+1.18,8.6,g,14);cyl(.25,.25,.02,I(WH),-1.02,F+.955,8.6,g,14);otcSp(.04,I('#d42a22'),-1.02,F+1.22,8.6,g,0,0,0,6,5);
  cyl(.07,.03,.14,I('#dfe9f5'),-1,F+1.02,8,g,8);otcSp(.075,I('#fff6e0'),-1,F+1.12,8,g,0,0,0,8,6);otcSp(.06,I('#f2a6c0'),-1,F+1.2,8,g,0,0,0,8,6);otcSp(.03,I('#d42a22'),-1,F+1.27,8,g,0,0,0,6,5);
  /* tables: white cloth, four round plates, cups, a little lamp and a flower */
  tz.forEach((z,ti)=>[1,-1].forEach(s=>{const x=s*.95;box(.87,.22,.82,I('#e9eef6'),x,F+.65,z,g);cyl(.06,.1,.56,I(WD),x,F+.28,z,g,6);
    [[-.2,.22],[.2,.22],[-.2,-.22],[.2,-.22]].forEach(q=>{cyl(.125,.1,.016,I('#d0a548'),x+q[0],F+.77,z+q[1],g,14);cyl(.105,.105,.012,I('#ffffff'),x+q[0],F+.778,z+q[1],g,14);});
    [[-.02,.36],[.02,-.36]].forEach(q=>cyl(.035,.03,.06,I('#9fd3e8'),x+q[0],F+.79,z+q[1],g,8));
    cyl(.05,.07,.03,I('#d0a548'),s*1.27,F+.775,z+.13,g,8);cyl(.012,.012,.16,I('#d0a548'),s*1.27,F+.86,z+.13,g,5);cyl(.04,.09,.1,otcG('#ffd98a'),s*1.27,F+.98,z+.13,g,8);
    cyl(.035,.03,.1,I('#2b7bd6'),s*1.25,F+.81,z-.14,g,6);cyl(.008,.008,.12,I('#2f9e5a'),s*1.25,F+.9,z-.14,g,4);otcSp(.04,I(ti%2?'#ffd21f':'#e23d3d'),s*1.25,F+.98,z-.14,g,0,0,0,6,5);
    [.66,-.66].forEach(dz=>[.7,1.08].forEach(cx=>{box(.36,.06,.36,I('#7a2d2d'),s*cx,F+.45,z+dz,g);box(.3,.42,.3,I('#4a3528'),s*cx,F+.21,z+dz,g);box(.36,.5,.05,I('#7a2d2d'),s*cx,F+.72,z+dz+(dz>0?.17:-.17),g);}));}));
  const sitA=(x,z,ry,o)=>{o.sit=.48;return otcMan(g,x,F,z+(ry?.64:-.64),ry,o);};
  sitA(-1.02,2.2,PI,{shirt:'#3a5fa0',pants:'#2b3040',hair:'#8a5a2a',tie:'#8f2019',aL:[-.7,-.8,0]});sitA(-1.02,2.2,0,{shirt:'#d9608f',dress:'#d9608f',pants:'#e8cdb5',hair:'#2a1a12',long:1,hat:'lady',hatC:'#f4efe2',aR:[-.7,-.8,0]});
  sitA(1.02,-2.6,PI,{shirt:'#6b6f7a',pants:'#3a3d46',hair:'#d8d8d8',skin:'#c99772'});sitA(-1.02,-5,0,{shirt:'#2f6b4a',pants:'#3a3028',hat:'fedora',hatC:'#3a3028'});sitA(-.68,-5,PI,{k:.78,shirt:'#ffd21f',pants:'#3b5a8f',hair:'#5a3a1c'});
  /* the waiter with his tray */
  const wt=otcMan(g,.3,F,-3.75,-.12,{shirt:'#f8f6f0',pants:'#1c1c1e',hair:'#1c1c1e',skin:'#8d5e3f',tie:'#111111',btn:OTC.GOLD,aR:[-.6,-1.1,.05],aL:[-.6,-1.1,.05]});{const y=wt.userData.hip+.3,z=.5;cyl(.3,.3,.02,I('#aeb4bd'),0,y,z,wt,16);cyl(.1,.08,.06,I('#b3542a'),-.12,y+.04,z+.05,wt,8);cyl(.09,.09,.02,I(WH),.12,y+.02,z-.04,wt,8);otcSp(.05,I('#2f9e5a'),.12,y+.05,z-.04,wt,1,.6,1,6,5);cyl(.03,.03,.1,I('#9fd3e8'),0,y+.06,z-.16,wt,6);otcSp(.05,I('#e23d3d'),.02,y+.05,z+.16,wt,0,0,0,6,5);}
  otcFin(g);
  return {id:'diner',name:'Dining car',e:'🍽️',g,len:22,stops:[
    {p:[-.45,2.6,10.2],look:[.9,2.75,8.2],e:'🧑‍🍳',t:'The cook is cooking',say:'The cook wears a tall white hat. The pots are hot. See the steam go up, up, up.'},
    {p:[.25,2.5,9.9],look:[-1.02,2.2,8.6],e:'🥧',t:'Pie, cake and ice cream',say:'A brown pie. A pink cake. And cold, cold ice cream with a red cherry on top. Yum!'},
    {p:[-.3,2.8,4.9],look:[.95,2.1,4.6],e:'🍽️',t:'Count the plates',say:'Count the plates on the table. One, two, three, four. Round white plates.'},
    {p:[-.25,2.5,-1.3],look:[.3,2.6,-3.75],e:'🤵',t:'The waiter brings dinner',say:'The waiter wears a white jacket. He carries the food on a round tray. Thank you, waiter!'}],
    upd(dt,t){for(let i=0;i<6;i++){const u=(t*.45+i*.37)%1,s=(.035+.07*u)*Math.min(1,(1-u)*3);otcM4.makeScale(s,s,s).setPosition(1.05+.04*Math.sin(t*2+i),F+1.25+u*.65,7.5+(i%3)*.8);steam.setMatrixAt(i,otcM4);}steam.instanceMatrix.needsUpdate=true;}};}
/* ================= the sleeping car ================= */
function otcSleeper(){const F=OTC.FY,I=otcI,G=otcG,Me=otcMe,PI=Math.PI,WD='#7a5a3a',WD2='#5a4030',CU='#2f5a48',BC=['#3a5fa0','#b3542a','#2f6b4a','#8a2d3a'];
  const wz=[];for(let i=0;i<8;i++)wz.push([8.5-i*2,1.1]);wz.push([-8.5,1]);
  const g=otcShell({name:'SLEEPING CAR',wins:{l:wz,r:wz},flC:'#2f4a5a',inC:'#ddd3bd',inLo:'#8a6a45',ceC:'#d6ceb8'});
  const closedLo={l:[6,7],r:[5,6]},closedUp={l:[1,4,7],r:[0,3,6]};
  [1,-1].forEach(s=>{const sd=s>0?'l':'r';for(let i=0;i<=8;i++)if(i||s>0)box(.9,2.45,.06,I(WD),s*.95,F+1.225,9.5-i*2,g);box(.04,.04,16,Me('#d0a548'),s*.5,F+1.5,1.5,g);box(.04,.04,16,Me('#d0a548'),s*.5,F+2.4,1.5,g);
    for(let i=0;i<8;i++){const z=8.5-i*2,show=s<0&&!i,e=show?-1:1,c=show?'#2f7fe0':BC[(i+(s>0?0:2))%4],c2=show?'#f2c230':BC[(i+(s>0?1:3))%4],x=s*.95;
      if(show){box(.62,.2,.42,I('#ffffff'),x,F+.66,z-.68,g);box(.6,.2,.4,I('#ffffff'),x,F+1.84,z-.68,g);box(.035,.34,1.2,I(c2),s*.49,F+1.58,z+.3,g);[.9,2.07].forEach(y=>box(.1,y<1?1.2:.66,.12,I(CU),s*.5,F+y,z-.89,g));}
      box(.86,.4,1.9,I(WD2),x,F+.2,z,g);box(.86,.14,1.9,I('#f4f1ea'),x,F+.47,z,g);box(.88,.08,1.2,I(c),x,F+.56,z-.3*e,g);box(.88,.085,.14,I('#ffffff'),x,F+.56,z+.36*e,g);box(.6,.12,.36,I('#ffffff'),x,F+.6,z+.7*e,g);
      box(.86,.1,1.9,I(WD),x,F+1.55,z,g);box(.82,.1,1.86,I('#f4f1ea'),x,F+1.65,z,g);box(.84,.07,1.2,I(c2),x,F+1.72,z-.3*e,g);box(.56,.1,.34,I('#ffffff'),x,F+1.75,z+.7*e,g);box(.04,.2,1.94,I(WD),s*.52,F+1.6,z,g);box(.03,.24,.9,I(c2),s*.495,F+1.62,z-.3*e,g);
      if(show);else if(closedLo[sd].indexOf(i)>=0)box(.04,1.2,1.9,I(CU),s*.5,F+.9,z,g);else if(!(s>0&&i===2))[.78,-.78].forEach(q=>box(.06,1.2,.3,I(CU),s*.5,F+.9,z+q,g));
      if(show);else if(closedUp[sd].indexOf(i)>=0)box(.04,.66,1.9,I(CU),s*.5,F+2.07,z,g);else[.8,-.8].forEach(q=>box(.06,.66,.26,I(CU),s*.5,F+2.07,z+q,g));
      box(.06,.1,.14,otcG('#ffe9a8'),s*1.34,F+1.3,z+.85,g);}});
  /* a ladder up to the top bunk */
  {const z=7.98,LD=I('#e0261c');[.22,-.22].forEach(q=>otcRb(.06,1.7,.06,LD,-.42,F+.84,z+q,g,0,0,.09));for(let i=0;i<4;i++)box(.05,.05,.44,LD,-.37-i*.033,F+.3+i*.37,z,g);}
  /* a child asleep with a teddy bear */
  {const z=4.5,SK=I('#f0c9a4'),TB=I('#9a6a3a');otcSp(.13,SK,.98,F+.74,z+.66,g,0,0,0,10,7);otcSp(.14,I('#5a3a1c'),1.02,F+.76,z+.7,g,1,.9,1,8,6);[.04,-.04].forEach(q=>box(.012,.012,.05,I('#3a2a1c'),.86,F+.76,z+.66+q,g));
    otcSp(.24,I(BC[2]),.98,F+.6,z+.05,g,1,.45,2.2,8,6);otcRb(.09,.08,.3,I('#f4f1ea'),.76,F+.66,z+.42,g,0,.5,0);
    otcSp(.09,TB,.64,F+.69,z+.3,g,0,0,0,8,6);otcSp(.07,TB,.64,F+.72,z+.44,g,0,0,0,8,6);[.05,-.05].forEach(q=>{otcSp(.028,TB,.64+q,F+.78,z+.47,g,0,0,0,6,5);otcSp(.035,TB,.64+q*1.7,F+.7,z+.34,g,0,0,0,6,5);otcSp(.035,TB,.64+q*1.4,F+.69,z+.2,g,0,0,0,6,5);});otcSp(.03,I('#e0c08a'),.6,F+.74,z+.46,g,0,0,0,6,5);}
  {const z=2.5;otcSp(.15,I('#c99772'),-.98,F+.74,z+.66,g,0,0,0,10,7);otcSp(.155,I('#2a1a12'),-1.03,F+.76,z+.69,g,1,.9,1,8,6);otcSp(.3,I(BC[0]),-.98,F+.6,z-.05,g,1,.5,2.6,8,6);}
  /* the room at the end, shoes by the door, the sink and the porter */
  box(.06,2.45,3.9,I(WD),-.5,F+1.225,-8.5,g);box(.02,2,.76,I(WD2),-.465,F+1,-8.3,g);otcSp(.035,Me('#d0a548'),-.45,F+1,-8.02,g,0,0,0,6,5);otcTxt(g,'ROOM A',.5,.15,'#3a2a1c',-.452,F+1.72,-8.3,PI/2,{bg:'#e8c24a',sans:1});
  {const q=otcGr(g,-.02,F,-9),BR=I('#c8691c'),DK=I('#4a2a12');box(.84,.4,.72,I('#8a5a2a'),0,.2,0,q);box(.88,.04,.76,I('#5a4030'),0,.4,0,q);box(.78,.02,.66,I('#f4f1ea'),0,.43,0,q);
    [-.21,.21].forEach(x=>{box(.27,.05,.6,DK,x,.465,0,q);box(.25,.13,.3,BR,x,.555,.14,q);otcSp(.125,BR,x,.55,.27,q,1,.55,.8,6,4);box(.25,.24,.26,BR,x,.61,-.16,q);box(.17,.02,.18,DK,x,.735,-.16,q);[.08,.2].forEach(d=>box(.13,.02,.04,I('#ffffff'),x,.625,d,q));box(.07,.02,.1,I('#f6c890'),x-.05,.622,.3,q);});}
  box(.5,.06,1,I('#f4f1ea'),1.12,F+.85,-8.5,g);box(.46,.8,.96,I(WD),1.13,F+.42,-8.5,g);cyl(.17,.13,.08,I('#cfe0ee'),1.1,F+.87,-8.5,g,12);box(.03,.14,.03,Me('#c2c7cf'),1.3,F+.95,-8.5,g);box(.12,.03,.03,Me('#c2c7cf'),1.25,F+1.02,-8.5,g);
  box(.02,.56,.66,I(WD2),1.375,F+1.5,-8.5,g);box(.02,.48,.58,otcG('#cfe6f2'),1.365,F+1.5,-8.5,g);box(.02,.4,.26,I('#ffffff'),1.37,F+1.2,-7.7,g);box(.022,.06,.26,I('#3a5fa0'),1.37,F+1.1,-7.7,g);
  const po=otcMan(g,.7,F,-9.35,-.14,{shirt:'#f8f6f0',pants:'#1f2f55',hat:'cond',hatC:'#1f2f55',hair:'#1c1c1e',skin:'#8d5e3f',btn:OTC.GOLD,aL:[-.75,-.85,0],aR:[-.75,-.85,0]});{const y=po.userData.hip+.2;box(.5,.1,.36,I('#ffffff'),0,y,.42,po);box(.5,.1,.36,I(BC[0]),0,y+.1,.42,po);box(.42,.12,.3,I('#ffffff'),0,y+.21,.42,po);}
  for(let i=0;i<3;i++){box(.4,.03,.9,I(WD),1.17,F+.6+i*.5,-9.85,g);box(.34,.14,.36,I(i%2?BC[1]:'#ffffff'),1.17,F+.69+i*.5,-9.65,g);box(.34,.1,.36,I(i%2?'#ffffff':BC[2]),1.17,F+.67+i*.5,-10.05,g);}
  otcFin(g);
  return {id:'sleeper',name:'Sleeping car',e:'🛏️',g,len:22,upd(){},stops:[
    {p:[.4,3.4,10.2],look:[-.85,2.41,8.1],e:'🪜',t:'Beds up high, beds down low',say:'At night the seats turn into beds. Beds up high and beds down low. A ladder goes UP to the top bunk.'},
    {p:[-.3,2.5,4.6],look:[.95,1.9,4.85],e:'🤫',t:'Shh! Sleeping',say:'Shh. A little child is asleep with a teddy bear. Use your quiet voice.'},
    {p:[.35,2.4,-6.75],look:[.6,2.36,-9.2],e:'👞',t:'The porter and two shoes',say:'The porter makes the beds. Two shoes wait by the door to be shined. One, two. And a little sink to wash your hands.'}]};}
/* ================= the observation car ================= */
function otcObs(){const F=OTC.FY,I=otcI,X=otcX,G=otcG,Me=otcMe,PI=Math.PI,ZC=-8.6,y0=2.15,y1=3.15,col=OTC.GRN,inC='#e6dcc6',flC='#7a2d3a';
  const wz=[];for(let i=0;i<7;i++)wz.push([8.2-i*2.5,2]);
  const g=otcShell({name:'OBSERVATION',tail:ZC,wins:{l:wz,r:wz},flC,inC,inLo:'#8a6a45'});
  /* the rounded glass tail */
  for(let k=0;k<7;k++){const am=(k+.5)*PI/7,cx=Math.cos(am),sz=Math.sin(am),ry=am+PI/2,ro=1.433,ri=1.372;
    otcRb(.68,y0-.92,.06,X(col),ro*cx,(y0+.92)/2,ZC-ro*sz,g,0,ry,0);otcRb(.65,y0-F,.06,I('#8a6a45'),ri*cx,(y0+F)/2,ZC-ri*sz,g,0,ry,0);otcRb(.68,3.78-y1,.06,X(col),ro*cx,(3.78+y1)/2,ZC-ro*sz,g,0,ry,0);otcRb(.65,3.7-y1,.06,I(inC),ri*cx,(3.7+y1)/2,ZC-ri*sz,g,0,ry,0);
    otcRb(.69,.07,.02,X(OTC.GOLD),1.47*cx,y0-.12,ZC-1.47*sz,g,0,ry,0);otcRb(.69,.06,.02,X(OTC.GOLD),1.47*cx,y1+.07,ZC-1.47*sz,g,0,ry,0);
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(.66,y1-y0),otcK('#ffffff','w'));gl.position.set(1.4*cx,(y0+y1)/2,ZC-1.4*sz);gl.rotation.y=ry;g.add(gl);
    if(k){const a=k*PI/7;otcCy(.05,.05,y1-y0,X(col),1.45*Math.cos(a),(y0+y1)/2,ZC-1.45*Math.sin(a),g,6);otcCy(.045,.045,y1-y0,I(inC),1.39*Math.cos(a),(y0+y1)/2,ZC-1.39*Math.sin(a),g,6);}}
  {const d=new THREE.Mesh(new THREE.SphereGeometry(1.5,12,5,PI,PI,0,PI/2),X('#2b2d30'));d.scale.y=.5/1.5;d.position.set(0,3.76,ZC);g.add(d);
    [[1.41,.06,3.73,I('#f1ead8')],[1.41,.06,F-.03,I(flC)],[1.45,.28,1.06,X('#222428')]].forEach(q=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(q[0],q[0],q[1],12,1,false,PI/2,PI),q[3]);m.position.set(0,q[2],ZC);g.add(m);});box(.34,.03,.5,G('#fff6dc'),0,3.69,-8.9,g);}
  /* the drumhead sign, marker lights and a red lantern */
  otcCy(.46,.46,.05,X('#1a1a1c'),0,1.55,ZC-1.46,g,18,'z');otcLab(g,.86,.86,256,256,(c,w,h)=>{c.fillStyle='#b3261e';c.beginPath();c.arc(w/2,h/2,w/2-2,0,7);c.fill();c.fillStyle='#fff6dc';c.beginPath();c.arc(w/2,h/2,w/2-20,0,7);c.fill();c.fillStyle='#1d3f8f';c.beginPath();c.arc(w/2,h/2,w/2-30,0,7);c.fill();c.fillStyle='#fff6dc';c.textAlign='center';c.textBaseline='middle';c.font='bold 44px Georgia,serif';c.fillText('OLD-TIME',w/2,h/2-28);c.font='bold 46px Georgia,serif';c.fillText('EXPRESS',w/2,h/2+28);},0,1.55,ZC-1.49,PI,0,'drum');
  [1,-1].forEach(s=>{box(.14,.22,.14,X('#1a1a1c'),s*1.5,3.42,-8.3,g);otcSp(.07,G('#ff2a1f'),s*1.5,3.42,-8.39,g,0,0,0,8,6);otcSp(.05,G('#ffd21f'),s*1.585,3.42,-8.3,g,0,0,0,6,5);});
  cyl(.07,.09,.2,X('#1a1a1c'),.62,2,-10.02,g,8);cyl(.06,.06,.12,G('#ff2a1f'),.62,2,-10.02,g,8);box(.02,.14,.02,X('#1a1a1c'),.62,2.17,-10.02,g);
  /* armchairs, people, a radio */
  const chair=(s,z,c,ry)=>{const q=otcGr(g,s*.98,F,z,ry!==undefined?ry:-s*PI/2);box(.62,.3,.6,I(c),0,.3,0,q);box(.56,.08,.52,I('#f1e6cf'),0,.47,.02,q);box(.62,.62,.16,I(c),0,.74,-.27,q);[.35,-.35].forEach(x=>box(.12,.24,.6,I(c),x,.56,0,q));return q;};
  const CB='#5a7fa8',CR='#b8607a';[[1,8.6,CB],[1,7,CR],[1,3.4,CB],[1,1.8,CR],[-1,8.6,CR],[-1,7,CB],[-1,5.4,CR],[-1,3.8,CB],[-1,2.2,CR]].forEach(q=>chair(q[0],q[1],q[2]));
  const sitC=(s,z,o)=>{o.sit=.5;return otcMan(g,s*.96,F,z,-s*PI/2,o);};
  const ld=sitC(1,8.6,{shirt:'#2f9e8f',dress:'#2f9e8f',pants:'#e8cdb5',hair:'#8a5a2a',long:1,aL:[-.8,-1,0],aR:[-.8,-1,0]});box(.34,.26,.01,I('#ffe9a8'),0,ld.userData.hip+.38,.42,ld);box(.3,.1,.012,I('#e23d3d'),0,ld.userData.hip+.44,.426,ld);
  sitC(-1,7,{shirt:'#5a4a3a',pants:'#3a3028',hat:'fedora',hatC:'#3a3028',tie:'#2f6b4a',skin:'#c99772'});sitC(-1,3.8,{k:.8,shirt:'#ffd21f',dress:'#ffd21f',pants:'#e8cdb5',hair:'#1c1c1e',long:1,skin:'#8d5e3f'});sitC(1,1.8,{shirt:'#3a5fa0',pants:'#2b3040',hair:'#d8d8d8'});
  box(.5,.95,.8,I('#6b4423'),1.12,F+.475,5.2,g);box(.02,.36,.56,I('#c9a36a'),.865,F+.38,5.2,g);for(let i=0;i<5;i++)box(.025,.34,.02,I('#6b4423'),.86,F+.38,5+i*.1,g);box(.02,.12,.34,G('#ffb53a'),.865,F+.72,5.2,g);[.25,-.25].forEach(q=>otcCy(.035,.035,.04,I('#2a1a12'),.86,F+.72,5.2+q,g,8,'x'));box(.52,.03,.84,I('#8a5a2a'),1.12,F+.96,5.2,g);cyl(.06,.04,.14,I('#2b7bd6'),1.15,F+1.04,5.4,g,8);otcSp(.05,I('#ffd21f'),1.15,F+1.17,5.4,g,0,0,0,6,5);
  /* a game of checkers */
  box(.7,.04,.7,I('#8a5a2a'),.9,F+.62,-2.6,g);cyl(.06,.12,.6,I('#5a4030'),.9,F+.3,-2.6,g,6);
  otcLab(g,.5,.5,256,256,(c,w,h)=>{c.fillStyle='#141416';c.fillRect(0,0,w,h);c.fillStyle='#d42a22';for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2===0)c.fillRect(i*32,j*32,32,32);},.9,F+.645,-2.6,0,-PI/2,'chk');
  [[0,7,1],[2,7,1],[4,7,1],[1,6,1],[3,5,1],[6,6,1],[1,0,0],[3,0,0],[5,0,0],[7,0,0],[2,1,0],[4,2,0]].forEach(q=>cyl(.024,.024,.016,I(q[2]?'#f4efe2':'#3a7fd6'),.9-.25+.03125+q[0]*.0625,F+.655,-2.6-.25+.03125+q[1]*.0625,g,10));
  chair(.92,-1.75,'#7a5a3a',PI).scale.setScalar(.8);chair(.92,-3.45,'#7a5a3a',0).scale.setScalar(.8);
  otcMan(g,.9,F,-1.8,PI,{sit:.4,shirt:'#8a8f6a',pants:'#3a3028',hair:'#e8e8e8',skin:'#f0cfae',aR:[-1,-.6,0]});otcMan(g,.9,F+.1,-3.4,0,{sit:.4,k:.75,shirt:'#e23d6a',dress:'#e23d6a',pants:'#e8cdb5',hair:'#5a3a1c',long:1,aR:[-1,-.5,0]});
  chair(1,-6.9,CB,-PI*.75);chair(-1,-6.9,CR,PI*.75);box(.5,.04,.5,I('#8a5a2a'),-1.05,F+.55,-.6,g);cyl(.05,.1,.54,I('#5a4030'),-1.05,F+.27,-.6,g,6);cyl(.05,.08,.04,I('#d0a548'),-1.05,F+.59,-.6,g,8);cyl(.07,.12,.14,otcG('#ffd98a'),-1.05,F+.76,-.6,g,8);cyl(.012,.012,.12,I('#d0a548'),-1.05,F+.66,-.6,g,5);
  otcFin(g);
  return {id:'obs',name:'Observation car',e:'🔭',g,len:22,upd(){},stops:[
    {p:[-.45,2.5,6.7],look:[1,1.95,5.3],e:'📻',t:'Armchairs and a radio',say:'Big soft armchairs, blue and pink. The radio plays music. La, la, la!'},
    {p:[-.5,2.5,-2.6],look:[.9,1.85,-2.6],e:'⚫',t:'A game of checkers',say:'Checkers! Round pieces on a board of red and black squares.'},
    {p:[0,2.5,-8.4],look:[0,1.95,-30],e:'🛤️',t:'Bye-bye, track!',say:'Look out the back window. The track runs away behind us! Near things rush by fast. Far things go slow.'}]};}
function otBuildTrain(){OTC.seed=7;return [otcLoco(),otcTender(),otcMail(),otcCircus(),otcCoach(),otcDiner(),otcSleeper(),otcObs()];}
/* ================= trains for the other track ================= */
function otcDiesel(c1,c2,silver,word){const g=new THREE.Group(),X=otcX,B=silver?otcMe:otcX,G=otcG,K='#1c1d20',DG='#0e1418',PI=Math.PI;
  box(2.7,.45,14.6,X(K),0,1,-.2,g);box(2.9,2.3,11.2,B(c1),0,2.35,-1.9,g);otcArc(g,B(c1),1.45,.4,11.2,0,3.5,-1.9);
  otcSp(1.45,B(c1),0,2,3.7,g,1,.83,2.3,14,10);otcSp(1.45,B(c1),0,2.75,3.4,g,1,.8,1.5,14,10);otcSp(1.47,X(c2),0,2,3.7,g,1,.2,2.31,14,6);
  [1,-1].forEach(s=>{otcRb(.8,.46,.05,X(DG),s*.52,3.24,5.12,g,-.62,s*.32,0);box(.03,.5,11.2,X(c2),s*1.46,2,-1.9,g);box(.02,.5,.8,X(DG),s*1.46,3,2.9,g);box(.02,.34,8,X('#34383e'),s*1.46,3.2,-3,g);
    [-.6,-3.1,-5.6].forEach(z=>{otcCy(.3,.3,.03,X(DG),s*1.46,2.75,z,g,12,'x');otcCy(.33,.33,.02,B(silver?'#aeb4bd':c2),s*1.455,2.75,z,g,12,'x');});
    otcTxt(g,word,3.6,.4,silver?'#ffffff':c1,s*1.48,2,-2,s*PI/2,{bg:c2,kind:'e'});box(.3,.05,.5,X(K),s*1.3,.75,2.2,g);});
  otcCy(.2,.2,.3,B(c1),0,2.75,6.28,g,10,'z');otcCy(.16,.16,.02,G('#fff3c4'),0,2.75,6.44,g,10,'z');box(2.6,.6,.3,X(K),0,.8,6.3,g);box(.24,.24,.6,X(K),0,.8,6.8,g);box(.24,.24,.6,X(K),0,.8,-7.7,g);
  [0,1].forEach(i=>otcCy(.07,.1,.4,X('#8d9299'),-.3+i*.6,3.98,2.2,g,6,'z'));[-1,-4].forEach(z=>box(.5,.14,.9,X(K),0,3.92,z,g));box(1.6,.5,3,X(K),0,.85,-1,g);
  otcTruck(g,3.2,.5,2.4);otcTruck(g,-5.2,.5,2.4);return otcFin(g);}
function otcFBase(L,r){const g=new THREE.Group(),K=otcX('#1c1d20');box(2.7,.25,L,K,0,1.05,0,g);otcTruck(g,L/2-2,r||.42,1.7);otcTruck(g,-L/2+2,r||.42,1.7);[1,-1].forEach(s=>box(.24,.24,.8,K,0,.8,s*(L/2+.2),g));return g;}
function otcLadder(g,x,z,y0,n,ry){for(let i=0;i<n;i++)otcRb(.03,.03,.42,otcX('#d8d4c8'),x,y0+i*.4,z,g,0,ry||0,0);}
function otcBoxcar(c,roofC,word,wc,hatch){const g=otcFBase(12),X=otcX,PI=Math.PI;box(2.9,2.55,12,X(c),0,2.45,0,g);otcArc(g,X(roofC),1.5,.28,12.1,0,3.72,0);box(.5,.05,12,X('#4a3a2e'),0,4.03,0,g);
  [1,-1].forEach(s=>{box(.05,2.3,2.2,X(shade(c,.82)),s*1.47,2.4,0,g);box(.06,.08,4.6,X('#2a2a2e'),s*1.48,3.6,-1.1,g);box(.06,.08,4.6,X('#2a2a2e'),s*1.48,1.22,-1.1,g);box(.07,.3,.06,X('#2a2a2e'),s*1.5,2.3,.8,g);
    for(let z=-5.2;z<=5.2;z+=1.3)if(Math.abs(z)>1.3)box(.03,2.5,.07,X(shade(c,.9)),s*1.465,2.45,z,g);otcLadder(g,s*1.48,5.6,1.5,6);otcLadder(g,s*1.48,-5.6,1.5,6);
    otcTxt(g,word,3,.5,wc,s*1.47,2.95,-3.5,s*PI/2,{bg:c,kind:'e'});otcTxt(g,word,3,.5,wc,s*1.47,2.95,3.5,s*PI/2,{bg:c,kind:'e'});});
  if(hatch)[[.8,5],[-.8,5],[.8,-5],[-.8,-5]].forEach(q=>box(.7,.14,.7,X(shade(roofC,1.3)),q[0],3.95,q[1],g));
  const w=new THREE.Mesh(new THREE.TorusGeometry(.2,.03,4,10),X('#2a2a2e'));w.position.set(.8,3.2,-6.08);g.add(w);return otcFin(g);}
function otcTank(){const g=otcFBase(12),X=otcX,K='#141416',PI=Math.PI;otcCy(1.25,1.25,10.4,X(K),0,2.5,0,g,16,'z');[1,-1].forEach(s=>{otcSp(1.25,X(K),0,2.5,s*5.2,g,1,1,.3,14,8);box(.4,.05,10.6,X('#3a3a3e'),s*1.3,1.3,0,g);otcTxt(g,'OIL',2.2,.7,'#ffffff',s*1.255,2.5,0,s*PI/2,{bg:K,kind:'e'});otcLadder(g,s*1.28,1.4,1.5,6);[4,-4].forEach(z=>box(.5,.5,.3,X('#2a2a2e'),s*.8,1.4,z,g));});
  [3.4,0,-3.4].forEach(z=>otcCy(1.27,1.27,.09,X('#2a2a2e'),0,2.5,z,g,16,'z'));otcCy(.5,.5,.55,X(K),0,3.95,0,g,12);otcCy(.3,.3,.08,X('#2a2a2e'),0,4.26,0,g,10);box(1.4,.05,1.6,X('#3a3a3e'),0,3.76,0,g);return otcFin(g);}
function otcHopper(){const g=otcFBase(12),X=otcX,c='#6b4a32',PI=Math.PI;box(2.84,1.9,10.6,X(c),0,2.6,0,g);box(2.94,.1,10.7,X(shade(c,.8)),0,3.56,0,g);[-3.3,0,3.3].forEach(z=>{const m=cyl(1.5,.45,.55,X(shade(c,.85)),0,1.4,z,g,4);m.rotation.y=PI/4;});
  [1,-1].forEach(s=>{for(let z=-4.8;z<=4.8;z+=1.2)box(.07,1.9,.1,X(shade(c,.85)),s*1.45,2.6,z,g);otcTxt(g,'B & C',2.4,.5,'#ffffff',s*1.46,3,-2.4,s*PI/2,{bg:c,kind:'e'});otcLadder(g,s*1.47,5.1,1.6,5);});
  box(2.7,.2,10.4,X('#0d0d0f'),0,3.62,0,g);for(let i=0;i<34;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.22+otcR()*.15,0),X(i%3?'#0e0e11':'#202127'));m.position.set((otcR()-.5)*2.3,3.72+otcR()*.2,(otcR()-.5)*9.8);m.rotation.set(otcR()*3,otcR()*3,0);g.add(m);}return otcFin(g);}
function otcFlat(){const g=otcFBase(12),X=otcX,RD='#d42a22',T='#151517',PI=Math.PI;box(2.9,.22,12,X('#2e6b3e'),0,1.28,0,g);box(2.7,.03,11.8,X('#8a6a45'),0,1.4,0,g);[1,-1].forEach(s=>{for(let z=-5.4;z<=5.4;z+=1.8)box(.08,.3,.12,X('#245a33'),s*1.46,1.3,z,g);otcTxt(g,'B & C',1.6,.2,'#ffffff',s*1.455,1.28,-3.6,s*PI/2,{bg:'#2e6b3e',kind:'e'});});
  /* a red farm tractor, chained down */
  [1,-1].forEach(s=>{otcCy(.78,.78,.42,X(T),s*.85,2.2,-1,g,16,'x');otcCy(.4,.4,.44,X('#ffd21f'),s*.85,2.2,-1,g,10,'x');otcCy(.42,.42,.26,X(T),s*.7,1.84,1.9,g,12,'x');otcCy(.2,.2,.28,X('#ffd21f'),s*.7,1.84,1.9,g,8,'x');otcArc(g,X(RD),.3,.2,1.3,s*.85,3,-1,6);box(.5,.1,.3,X('#5a4030'),s*.9,1.47,-2.1,g);box(.5,.1,.3,X('#5a4030'),s*.75,1.47,2.5,g);});
  box(.8,.55,2.9,X(RD),0,2.3,.6,g);box(.7,.5,1.7,X(RD),0,2.75,1.2,g);box(.72,.06,1.72,X('#8f1a17'),0,3.02,1.2,g);box(.6,.5,.06,X('#2a2a2e'),0,2.7,2.08,g);box(.9,.4,1,X(RD),0,2.25,-1,g);
  box(.5,.08,.5,X(T),0,2.6,-1.1,g);box(.5,.45,.08,X(T),0,2.8,-1.4,g);otcRb(.04,.6,.04,X(T),0,2.9,-.3,g,-.5,0,0);{const w=new THREE.Mesh(new THREE.TorusGeometry(.2,.03,4,12),X(T));w.position.set(0,3.16,-.46);w.rotation.x=1.07;g.add(w);}otcCy(.05,.05,.7,X('#3a3a3e'),.25,3.35,1.6,g,6);return otcFin(g);}
function otcCaboose(){const g=otcFBase(9.4),X=otcX,G=otcG,RD='#c5221f',K='#1c1d20',LIT='#ffe2a0',PI=Math.PI;box(2.8,2.1,7.2,X(RD),0,2.3,0,g);otcArc(g,X('#3a2a22'),1.5,.3,8.8,0,3.35,0);
  box(1.9,.75,2,X(RD),0,3.95,0,g);otcArc(g,X('#3a2a22'),1,.2,2.3,0,4.32,0,8);[1,-1].forEach(s=>{box(.03,.4,1.3,G(LIT),s*.95,4,0,g);box(1.3,.4,.03,G(LIT),0,4,s*1,g);});
  [1,-1].forEach(s=>{[2.3,-2.3].forEach(z=>{box(.03,.62,.72,G(LIT),s*1.4,2.7,z,g);box(.04,.7,.06,X('#f4efe2'),s*1.41,2.7,z,g);});otcTxt(g,'B & C',1.8,.42,'#ffffff',s*1.41,2.2,0,s*PI/2,{bg:RD,kind:'e'});box(.03,.06,7.2,X('#f2c230'),s*1.41,1.7,0,g);
    [4.55,-4.55].forEach(z=>{box(.05,.9,.05,X(K),s*1.3,1.65,z,g);box(.3,.05,.5,X(K),s*1.3,.75,z-Math.sign(z)*.5,g);});
    box(.8,2,.04,X('#7a1512'),0,2.3,s*3.62,g);box(.4,.4,.03,G(LIT),0,2.75,s*3.64,g);box(2.7,.05,.05,X(K),0,2.1,s*4.55,g);box(2.7,.05,.05,X(K),0,1.75,s*4.55,g);
    otcSp(.09,G('#ff2a1f'),s*1.45,3.05,-3.66,g,0,0,0,8,6);box(.14,.2,.14,X(K),s*1.45,3.05,-3.58,g);});
  otcCy(.1,.1,.6,X(K),.7,3.85,-2.3,g,8);otcCy(.14,.14,.06,X(K),.7,4.17,-2.3,g,8);return otcFin(g);}
function otcSilverCar(tail){const g=new THREE.Group(),X=otcX,Me=otcMe,G=otcG,SV='#c9ced6',SV2='#aeb4bd',DG='#0f1a24',RD='#b3261e',PI=Math.PI,zr=tail?-8.1:-9.6,ln=9.6-zr,zm=(9.6+zr)/2;
  box(2.7,.3,ln,X('#1c1d20'),0,1,zm,g);box(2.9,2.5,ln,Me(SV),0,2.4,zm,g);otcArc(g,Me(SV),1.45,.45,ln,0,3.65,zm);
  [1,-1].forEach(s=>{for(let i=0;i<6;i++)box(.03,.05,ln,Me(SV2),s*1.46,1.3+i*.15,zm,g);box(.02,.8,ln-1.6,X(DG),s*1.455,2.85,zm,g);for(let z=9.6-.8;z>zr+.5;z-=1.9)box(.03,.8,.14,Me(SV),s*1.46,2.85,z,g);
    box(.025,.24,ln,X(RD),s*1.46,3.45,zm,g);otcTxt(g,'THE SILVER WIND',4.6,.2,'#ffffff',s*1.475,3.45,zm,s*PI/2,{bg:RD,kind:'e'});});
  box(1.2,2.3,.4,X('#1c1d20'),0,2.3,9.75,g);box(.24,.24,.6,X('#1c1d20'),0,.8,10,g);
  if(tail){[[1.45,2.5,2.4,Me(SV)],[1.458,.8,2.85,X(DG)],[1.462,.24,3.45,X(RD)]].forEach(q=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(q[0],q[0],q[1],14,1,false,PI/2,PI),q[3]);m.position.set(0,q[2],zr);g.add(m);});
    const d=new THREE.Mesh(new THREE.SphereGeometry(1.45,12,5,PI,PI,0,PI/2),Me(SV));d.scale.y=.45/1.45;d.position.set(0,3.65,zr);g.add(d);otcSp(.1,G('#ff2a1f'),0,3.2,zr-1.44,g,0,0,0,8,6);}
  else{box(1.2,2.3,.4,X('#1c1d20'),0,2.3,-9.75,g);box(.24,.24,.6,X('#1c1d20'),0,.8,-10,g);}
  otcTruck(g,6.4,.45,2.1);otcTruck(g,-6.4,.45,2.1);box(.8,.4,3,X('#26282c'),0,.8,0,g);return otcFin(g);}
function otBuildFreight(kind){const mk=(id,name,e,g,len)=>({id,name,e,g,len,upd(){}});
  if(kind==='streamliner')return [mk('silverengine','Silver engine','🚄',otcDiesel('#c9ced6','#b3261e',true,'THE SILVER WIND'),16),mk('silver1','Silver car','🚃',otcSilverCar(),20),mk('silver2','Silver car','🚃',otcSilverCar(),20),mk('silver3','Silver car','🚃',otcSilverCar(),20),mk('silvertail','Silver tail car','🚃',otcSilverCar(true),20)];
  return [mk('diesel','Freight engine','🚆',otcDiesel('#27408b','#f2c230',false,'B & C FREIGHT'),16),mk('boxcar','Red boxcar','📦',otcBoxcar('#a33327','#5a2a22','B & C','#ffffff'),13),mk('reefer','Yellow refrigerator car','🍊',otcBoxcar('#e6b422','#5a3a22','FRESH FRUIT','#a3241d',true),13),
    mk('tank','Black tank car','🛢️',otcTank(),13),mk('hopper','Brown coal car','🪨',otcHopper(),13),mk('flat','Green flat car','🚜',otcFlat(),13),mk('caboose','Red caboose','🟥',otcCaboose(),10.4)];}
