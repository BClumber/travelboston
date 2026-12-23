'use strict';

const $=id=>document.getElementById(id), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), rnd=(a,b)=>a+Math.random()*(b-a);
const V3=THREE.Vector3;

/* ---------- renderer ---------- */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
/* phones start lighter: fewer pixels and smaller, harder-edged shadows (see QUAL below for the step-downs) */
const PHONE=(()=>{try{return matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900;}catch(e){return false;}})();
const SHMAP=PHONE?1024:2048;
const PR0=Math.min(window.devicePixelRatio||1,PHONE?1.5:2);
let PR=PR0;renderer.setPixelRatio(PR);
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=PHONE?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
const cam=new THREE.PerspectiveCamera(60,1,1,14000);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?78:60;cam.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
/* ---------- quality steps ----------
   When the game runs slow (two slow checks in a row), it steps down: 1 = fewer pixels, 2 = no shadows,
   3 = fewer pixels again, 4 = lowest. The step is remembered on this phone so the next visit starts there. */
const QUAL={L:0,noShadow:false,seen:new Map(),slow:0};
function qualApply(){const L=QUAL.L,pr=[PR0,Math.min(PR0,1.3),Math.min(PR0,1.3),1,.8][L];
  PR=pr;renderer.setPixelRatio(PR);resize();QUAL.noShadow=L>=2;QUAL.seen.clear();
  try{localStorage.setItem('tbQual',String(L));}catch(e){}}
function qualDown(){if(QUAL.L>=4)return;QUAL.L++;qualApply();}
try{const q=+localStorage.getItem('tbQual');if(q>0&&q<=4){QUAL.L=q;qualApply();}}catch(e){}
{const _render=renderer.render.bind(renderer);
  renderer.render=function(sc,c){if(QUAL.noShadow&&sc&&sc.traverse){const t=performance.now(),k=QUAL.seen.get(sc);
      if(!k||t-k>2000){QUAL.seen.set(sc,t);sc.traverse(o=>{if(o.isLight&&o.castShadow)o.castShadow=false;});}}
    return _render(sc,c);};}
const ANISO=renderer.capabilities.getMaxAnisotropy();

/* ---------- helpers ---------- */
const C=c=>new THREE.Color(c).convertSRGBToLinear();
const mats={};
function M(c,o){const k=c+(o?JSON.stringify(o):'');return mats[k]||(mats[k]=new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:.85,metalness:0},o||{})));}
const GL=c=>new THREE.MeshBasicMaterial({color:C(c)});
function box(w,h,d,mat,x,y,z,p){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x||0,y||0,z||0);if(p)p.add(m);return m;}
function cyl(rt,rb,h,mat,x,y,z,p,seg){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||14),mat);m.position.set(x||0,y||0,z||0);if(p)p.add(m);return m;}
function sph(r,mat,x,y,z,p){const m=new THREE.Mesh(new THREE.SphereGeometry(r,18,12),mat);m.position.set(x||0,y||0,z||0);if(p)p.add(m);return m;}
function cvs(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=ANISO;return t;}
function rep(t,x,y){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(x,y);return t;}
function signTex(text,bg,stripe){return cvs(512,128,(g,w,h)=>{g.fillStyle=bg||'#1b2145';g.fillRect(0,0,w,h);g.fillStyle=stripe||'#8a3aa8';g.fillRect(0,h-22,w,22);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let f=68;g.font='800 '+f+'px Arial,sans-serif';while(g.measureText(text).width>w-30){f-=4;g.font='800 '+f+'px Arial,sans-serif';}g.fillText(text,w/2,h/2-8);});}
function pip(x,z,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function shade(hex,k){const c=new THREE.Color(hex);return 'rgb('+[c.r,c.g,c.b].map(v=>Math.min(255,(v*255*k)|0)).join(',')+')';}
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function glassFill(g,y,h){const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#5d7f9f');gr.addColorStop(.4,'#22303f');gr.addColorStop(1,'#0d141c');g.fillStyle=gr;}
/* tileable value noise */
const N1=(()=>{const n=64,a=new Float32Array(n*n);for(let i=0;i<a.length;i++)a[i]=Math.random();return (x,y)=>{x=((x%n)+n)%n;y=((y%n)+n)%n;const xi=x|0,yi=y|0,xf=x-xi,yf=y-yi,x1=(xi+1)%n,y1=(yi+1)%n,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);return (a[yi*n+xi]*(1-u)+a[yi*n+x1]*u)*(1-v)+(a[y1*n+xi]*(1-u)+a[y1*n+x1]*u)*v;};})();
function fbm(u,v,b){let s=0,a=.5,f=b;for(let o=0;o<4;o++){s+=a*N1(u*f,v*f);a*=.5;f*=2;}return s/.9375;}
function noiseTex(sz,fn,srgb){const c=document.createElement('canvas');c.width=c.height=sz;const g=c.getContext('2d'),im=g.createImageData(sz,sz),d=im.data;for(let y=0;y<sz;y++)for(let x=0;x<sz;x++){const p=fn(x/sz,y/sz),i=(y*sz+x)*4;d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2];d[i+3]=p.length>3?p[3]:255;}g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb!==false)t.encoding=THREE.sRGBEncoding;t.anisotropy=ANISO;return t;}
const grassTex=noiseTex(256,(u,v)=>{const n=fbm(u,v,8),m=N1(u*64,v*64),k=.5+n*.55+(m-.5)*.3;return [58*k+22,80*k+28,38*k+16];});
const concTex=noiseTex(128,(u,v)=>{const k=150+fbm(u,v,8)*50+(N1(u*64,v*64)-.5)*24;return [k,k,k*.97];});
const waterN=noiseTex(256,(u,v)=>{const e=1/256,h=fbm(u,v,8),dx=(h-fbm(u+e,v,8))*46,dy=(h-fbm(u,v+e,8))*46,l=Math.hypot(dx,dy,1);return [(dx/l*.5+.5)*255,(dy/l*.5+.5)*255,(1/l*.5+.5)*255];},false);
const trackTex=cvs(256,128,(g,w,h)=>{g.fillStyle='#6f6a62';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const s=rnd(2,5);g.fillStyle=['#58544d','#8a847a','#77716a','#9a948a','#4b4741'][i%5];g.beginPath();g.ellipse(rnd(0,w),rnd(0,h),s,s*.7,rnd(0,3),0,7);g.fill();}
  const x0=w*.25,tw=w*.5,y0=h*.3,th=h*.4;g.fillStyle='#3d2e22';g.fillRect(x0,y0,tw,th);for(let i=0;i<40;i++){g.fillStyle='rgba('+(i%2?'20,14,8':'110,85,60')+','+rnd(.1,.3)+')';g.fillRect(x0,y0+rnd(0,th),tw,1);}
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x0,y0+th,tw,3);
  [.356,.644].forEach(u=>{g.fillStyle='#2a2623';g.fillRect(w*u-9,y0+4,18,th-8);const gr=g.createLinearGradient(w*u-14,0,w*u+14,0);gr.addColorStop(0,'rgba(90,50,25,0)');gr.addColorStop(.5,'rgba(90,50,25,.4)');gr.addColorStop(1,'rgba(90,50,25,0)');g.fillStyle=gr;g.fillRect(w*u-14,0,28,h);});});
trackTex.wrapS=trackTex.wrapT=THREE.RepeatWrapping;
const trackMat=new THREE.MeshStandardMaterial({map:trackTex,roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
const flatC={};function flat(c,layer,o){const k=c+'|'+layer+'|'+(o?JSON.stringify(o):'');return flatC[k]||(flatC[k]=flat0(c,layer,o));}
function flat0(c,layer,o){return new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:.9,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-layer,polygonOffsetUnits:-layer},o||{}));}
function strip2(fA,fB,d0,d1,mat,step,vRep){
  const n=Math.max(1,Math.ceil((d1-d0)/(step||3))),pos=[],uv=[],idx=[];
  for(let i=0;i<=n;i++){const d=d0+(d1-d0)*i/n,a=fA(d),b=fB(d);pos.push(a.x,a.y,a.z,b.x,b.y,b.z);const v=vRep?d/vRep:i/n;uv.push(0,v,1,v);if(i<n){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.userData.noCast=true;return m;
}
function strip(posFn,d0,d1,o1,y1,o2,y2,mat,step,vRep){return strip2(d=>{const p=posFn(d,o1);p.y=(p.y||0)+y1;return p;},d=>{const p=posFn(d,o2);p.y=(p.y||0)+y2;return p;},d0,d1,mat,step,vRep);}
const ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function inst(geo,mat,items,k,fn){const g=new THREE.BufferGeometry();for(const n in geo.attributes)g.setAttribute(n,geo.attributes[n]);g.setIndex(geo.index);g.groups=geo.groups;
  const m=new THREE.InstancedMesh(g,mat,items.length*k),c=new V3();items.forEach(it=>c.add(new V3(it[0],0,it[1])));c.multiplyScalar(1/Math.max(1,items.length));let r=0;items.forEach(it=>{r=Math.max(r,Math.hypot(it[0]-c.x,it[1]-c.z)+(it.y||0));});
  g.boundingSphere=new THREE.Sphere(c,r+60);m.frustumCulled=true;const dm=new THREE.Object3D(),col=new THREE.Color();items.forEach((it,i)=>fn(it,i,m,dm,col));return m;}
const railTop=new THREE.MeshStandardMaterial({color:C('#b9bec6'),roughness:.22,metalness:1,side:THREE.DoubleSide}),railSide=new THREE.MeshStandardMaterial({color:C('#4d382b'),roughness:.8,metalness:.3,side:THREE.DoubleSide});
function rails(posFn,d0,d1,off,parent,s,step,y0){[-.75,.75].forEach(r=>{const o=off+r*s,hw=.075*s,y1=y0+.28*s;parent.add(strip(posFn,d0,d1,o-hw,y1,o+hw,y1,railTop,step));parent.add(strip(posFn,d0,d1,o-hw,y0,o-hw,y1,railSide,step));parent.add(strip(posFn,d0,d1,o+hw,y0,o+hw,y1,railSide,step));});}
function gable(w,h,l){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:l,bevelEnabled:false});g.translate(0,0,-l/2);return g;}
function shadowize(root){root.traverse(o=>{if(!o.isMesh)return;const m=Array.isArray(o.material)?o.material[0]:o.material,t=o.geometry.type,fg=t==='PlaneGeometry'||t==='ShapeGeometry'||t==='CircleGeometry';o.receiveShadow=!m.isMeshBasicMaterial;o.castShadow=!(fg||m.isMeshBasicMaterial||m.transparent||m.polygonOffset||o.userData.noCast);});return root;}

/* ---------- vehicles (front = +z, origin at rail level, ~20 long) ---------- */
function steel(g,w,h){const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#dfe3e8');gr.addColorStop(.5,'#c6cbd2');gr.addColorStop(1,'#a7adb6');g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<200;i++){g.fillStyle='rgba(255,255,255,'+rnd(.02,.09)+')';g.fillRect(0,rnd(0,h),w,1);}g.fillStyle='rgba(0,0,0,.10)';for(let y=h*.8;y<h*.96;y+=5)g.fillRect(0,y,w,1.5);}
function grime(g,w,h){const gg=g.createLinearGradient(0,h*.78,0,h);gg.addColorStop(0,'rgba(60,50,40,0)');gg.addColorStop(1,'rgba(60,50,40,.4)');g.fillStyle=gg;g.fillRect(0,h*.78,w,h*.22);}
const CAR={};
function carMats(){if(CAR.ok)return;CAR.ok=1;
  const T=(t,o)=>new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.38,metalness:.55},o||{})),flip=t=>{const c=t.clone();c.wrapS=THREE.RepeatWrapping;c.repeat.x=-1;c.offset.x=1;c.needsUpdate=true;return c;};
  const cs=cvs(1024,160,(g,w,h)=>{steel(g,w,h);g.fillStyle='#5f2583';g.fillRect(0,h*.5,w,h*.14);g.fillStyle='#f2bf1b';g.fillRect(0,h*.65,w,h*.035);
    for(let x=96;x<w-150;x+=74){glassFill(g,h*.14,h*.3);rr(g,x,h*.14,56,h*.3,7);g.fill();g.strokeStyle='#6d737d';g.lineWidth=3;g.stroke();}
    [22,w-70].forEach(x=>{g.strokeStyle='#5d636d';g.lineWidth=3;g.strokeRect(x,h*.1,48,h*.82);glassFill(g,h*.16,h*.26);g.fillRect(x+10,h*.16,28,h*.26);});grime(g,w,h);});
  const ce=cvs(128,128,(g,w,h)=>{steel(g,w,h);g.strokeStyle='#555b65';g.lineWidth=3;g.strokeRect(w*.3,h*.12,w*.4,h*.8);glassFill(g,h*.18,h*.25);g.fillRect(w*.38,h*.18,w*.24,h*.25);grime(g,w,h);});
  const roof=M('#8d939d',{roughness:.6,metalness:.4}),under=M('#1f2126');
  CAR.coach=[T(cs),T(cs),roof,under,T(ce),T(ce)];
  const ls=cvs(1024,160,(g,w,h)=>{steel(g,w,h);g.fillStyle='#5f2583';g.fillRect(0,h*.34,w,h*.38);g.fillStyle='#f2bf1b';g.fillRect(0,h*.72,w,h*.05);g.fillRect(0,h*.30,w,h*.035);
    glassFill(g,h*.07,h*.2);rr(g,36,h*.07,74,h*.2,6);g.fill();g.strokeStyle='#3d3f45';g.lineWidth=3;g.strokeRect(128,h*.07,46,h*.84);
    for(let x=250;x<920;x+=150){g.fillStyle='#262a30';g.fillRect(x,h*.06,112,h*.2);g.fillStyle='#5b616b';for(let y=h*.08;y<h*.25;y+=5)g.fillRect(x,y,112,1.5);}
    g.fillStyle='#fff';g.font='700 36px Arial';g.fillText('1050',430,h*.63);grime(g,w,h);});
  const lf=cvs(256,256,(g,w,h)=>{steel(g,w,h);g.fillStyle='#5f2583';g.fillRect(0,h*.34,w,h*.38);g.fillStyle='#f2bf1b';g.fillRect(0,h*.72,w,h*.05);
    g.beginPath();g.moveTo(w*.08,h*.36);g.lineTo(w*.5,h*.6);g.lineTo(w*.92,h*.36);g.lineTo(w*.92,h*.45);g.lineTo(w*.5,h*.69);g.lineTo(w*.08,h*.45);g.closePath();g.fill();
    glassFill(g,h*.06,h*.22);rr(g,w*.1,h*.06,w*.37,h*.22,8);g.fill();rr(g,w*.53,h*.06,w*.37,h*.22,8);g.fill();g.fillStyle='#16181c';g.fillRect(w*.38,h*.8,w*.24,h*.2);grime(g,w,h);});
  CAR.loco=[T(ls),T(flip(ls)),roof,under,T(lf),T(ce)];
  const ms=cvs(1024,160,(g,w,h)=>{steel(g,w,h);g.fillStyle='#e8731a';g.fillRect(0,h*.52,w,h*.12);for(let x=40;x<w-60;x+=58){if((x-40)/58%5===2)continue;glassFill(g,h*.16,h*.3);rr(g,x,h*.16,44,h*.3,5);g.fill();}
    [156,446,736].forEach(x=>{g.fillStyle='#b9bec6';g.fillRect(x,h*.1,62,h*.82);g.strokeStyle='#4d535d';g.lineWidth=3;g.strokeRect(x,h*.1,31,h*.82);g.strokeRect(x+31,h*.1,31,h*.82);glassFill(g,h*.16,h*.3);g.fillRect(x+6,h*.16,20,h*.3);g.fillRect(x+36,h*.16,20,h*.3);});grime(g,w,h);});
  const mf=cvs(128,128,(g,w,h)=>{steel(g,w,h);g.fillStyle='#e8731a';g.fillRect(0,h*.52,w,h*.12);glassFill(g,h*.1,h*.34);g.fillRect(w*.1,h*.1,w*.8,h*.34);grime(g,w,h);});
  CAR.metro=[T(ms),T(ms),roof,under,T(mf),T(mf)];CAR.all=CAR.coach.concat(CAR.loco,CAR.metro);
  CAR.mc={};CAR.metroC=c=>{if(CAR.mc[c])return CAR.mc[c];const sd=cvs(1024,160,(g,w,h)=>{steel(g,w,h);g.fillStyle=c;g.fillRect(0,h*.5,w,h*.16);g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,h*.66,w,h*.025);for(let x=40;x<w-60;x+=58){if((x-40)/58%5===2)continue;glassFill(g,h*.16,h*.3);rr(g,x,h*.16,44,h*.3,5);g.fill();}
      [156,446,736].forEach(x=>{g.fillStyle='#b9bec6';g.fillRect(x,h*.1,62,h*.82);g.strokeStyle='#4d535d';g.lineWidth=3;g.strokeRect(x,h*.1,31,h*.82);g.strokeRect(x+31,h*.1,31,h*.82);glassFill(g,h*.16,h*.3);g.fillRect(x+6,h*.16,20,h*.3);g.fillRect(x+36,h*.16,20,h*.3);});grime(g,w,h);}),
      fr=cvs(128,128,(g,w,h)=>{steel(g,w,h);g.fillStyle=c;g.fillRect(0,h*.5,w,h*.16);glassFill(g,h*.1,h*.34);g.fillRect(w*.1,h*.1,w*.8,h*.34);g.fillStyle='#0b0e12';g.fillRect(w*.2,h*.02,w*.6,h*.07);grime(g,w,h);}),a=[T(sd),T(sd),roof,under,T(fr),T(fr)];a.forEach(m=>{if(CAR.all.indexOf(m)<0)CAR.all.push(m);});return CAR.mc[c]=a;};
  CAR.roofG=l=>{const g=new THREE.CylinderGeometry(1.6,1.6,l,14,1,false,0,Math.PI);g.rotateX(Math.PI/2);g.rotateZ(Math.PI/2);g.scale(1,.32,1);return g;};
}
function bogies(g,zs){const dk=M('#1d1f24',{roughness:.7,metalness:.4}),wm=M('#6a6f78',{roughness:.35,metalness:.9});(zs||[6.5,-6.5]).forEach(z=>{box(2.3,.6,4.4,dk,0,.7,z,g);box(2.6,.25,3.2,dk,0,.55,z,g);[1.4,-1.4].forEach(dz=>{const w=cyl(.5,.5,2.1,wm,0,.5,z+dz,g,14);w.rotation.z=Math.PI/2;});});}
function makeCar(type){
  carMats();const g=new THREE.Group(),col=type.split(':')[1];type=type.split(':')[0];
  const glass=M('#141d28',{roughness:.08,metalness:.9}),dark=M('#1f2126',{roughness:.7,metalness:.3}),roofM=CAR.coach[2];
  if(type==='loco'){
    box(3.2,3.3,20,CAR.loco,0,2.55,0,g);const r=new THREE.Mesh(CAR.roofG(20),roofM);r.position.y=4.2;g.add(r);
    [-5,-1,3].forEach(z=>{cyl(.85,.85,.25,dark,0,4.78,z,g,16);cyl(.7,.7,.06,M('#3a3f48',{metalness:.8,roughness:.4}),0,4.92,z,g,16);});box(1.2,.5,2,dark,0,4.85,-8,g);
    [-.95,.95].forEach(x=>sph(.24,GL('#fff4b8'),x,1.75,10.02,g));sph(.2,GL('#fff4b8'),0,4.72,9.6,g);[-.6,.6].forEach(x=>sph(.14,GL('#ff3b30'),x,1.3,10.02,g));
    box(2.8,.5,18.5,dark,0,1.05,0,g);const ft=cyl(.75,.75,5,dark,0,.85,0,g,12);ft.rotation.x=Math.PI/2;box(2.6,.9,.5,dark,0,.85,10.2,g);box(.4,.4,.9,dark,0,.9,10.6,g);box(3,.12,.5,M('#f2bf1b'),0,1.32,10.25,g);bogies(g);
  }else if(type==='coach'){
    box(3.2,3.3,20.6,CAR.coach,0,2.55,0,g);const r=new THREE.Mesh(CAR.roofG(20.6),roofM);r.position.y=4.2;g.add(r);[-6,6].forEach(z=>box(1.6,.3,2.4,dark,0,4.72,z,g));
    box(2.8,.5,19,dark,0,1.05,0,g);box(1.6,.7,4,dark,0,.75,0,g);[10.5,-10.5].forEach(z=>box(.4,.4,.8,dark,0,.9,z,g));bogies(g);
  }else if(type==='metro'){
    box(3.1,3.2,20.6,col?CAR.metroC(col):CAR.metro,0,2.5,0,g);const r=new THREE.Mesh(CAR.roofG(20.6),roofM);r.position.y=4.1;r.scale.x=.97;g.add(r);box(2.8,.5,19,dark,0,1.05,0,g);[.8,-.8].forEach(x=>{sph(.2,GL('#fff4b8'),x,1.6,10.32,g);sph(.2,GL('#ff3b30'),x,1.6,-10.32,g);});bogies(g);
  }else if(type==='steam'){
    const blk=M('#17191d',{roughness:.3,metalness:.6}),red=M('#b3261f',{roughness:.35,metalness:.2}),gold=M('#d6a531',{roughness:.25,metalness:1});
    const b=cyl(1.35,1.35,11.5,blk,0,2.5,2.2,g,20);b.rotation.x=Math.PI/2;const sb=cyl(1.45,1.45,1.2,M('#2c2f36',{roughness:.4,metalness:.7}),0,2.5,8.2,g,20);sb.rotation.x=Math.PI/2;
    [0,3.5,6.5].forEach(z=>{const bd=cyl(1.39,1.39,.18,gold,0,2.5,z,g,20);bd.rotation.x=Math.PI/2;});
    cyl(.55,.4,1.8,blk,0,4.5,7.4,g);cyl(.75,.55,.5,red,0,5.5,7.4,g);sph(.7,gold,0,3.8,3.5,g);cyl(.35,.35,.9,gold,0,4.0,.6,g);
    box(3.1,3.2,4.6,red,0,2.9,-6.2,g);box(3.5,.3,5.4,blk,0,4.65,-6.2,g);box(3.14,1.1,2.4,glass,0,3.6,-6.2,g);
    box(3.0,.3,13,red,0,1.2,2,g);const cc=cyl(0,1.7,2.2,red,0,.75,9.6,g,4);cc.rotation.x=Math.PI/2;cc.rotation.z=Math.PI/4;cc.scale.set(1,1,.62);
    sph(.3,GL('#fff4b8'),0,3.6,8.85,g);
    [-1.6,1.6].forEach(s=>{[-3,-0.4,2.2].forEach(z=>{const w=cyl(1.15,1.15,.35,red,s,1.15,z,g,18);w.rotation.z=Math.PI/2;});[5.4,7.2].forEach(z=>{const w=cyl(.6,.6,.35,red,s,.6,z,g,14);w.rotation.z=Math.PI/2;});box(.2,.25,6.4,M('#b9bec6',{metalness:1,roughness:.3}),s*1.12,1.15,-.4,g);});
    g.userData.stack=new V3(0,5.9,7.4);
  }else if(type==='tender'){
    const blk=M('#17191d',{roughness:.3,metalness:.6});box(3,2.2,9,blk,0,2,0,g);box(2.5,.7,7.5,M('#0c0c0d',{roughness:1}),0,3.2,0,g);box(3.04,.25,9.04,M('#b3261f'),0,1.2,0,g);bogies(g,[2.6,-2.6]);
  }else if(type==='box'){
    box(3.1,3.2,18,M(col||'#9a3a2a',{roughness:.6,metalness:.2}),0,2.7,0,g);box(3.3,.25,18.4,M('#2f231d'),0,4.4,0,g);box(3.18,2.7,3.6,M('#3a2a22',{roughness:.7}),0,2.6,0,g);box(2.8,.5,18,dark,0,1.0,0,g);bogies(g);
  }else if(type==='tank'){
    const t=cyl(1.6,1.6,17,M(col||'#dfe1e6',{roughness:.3,metalness:.5}),0,2.8,0,g,20);t.rotation.x=Math.PI/2;cyl(.7,.7,.7,dark,0,4.6,0,g);box(2.8,.5,18,dark,0,1.0,0,g);bogies(g);
  }else if(type==='caboose'){
    const rd=M('#b8301f',{roughness:.5});box(3.1,3.0,13,rd,0,2.6,0,g);box(2.2,1.3,3.5,rd,0,4.6,0,g);box(2.24,.7,3.0,glass,0,4.7,0,g);box(3.3,.25,14,M('#4a1813'),0,4.15,0,g);box(3.14,.9,1.4,glass,0,3,3,g);box(3.14,.9,1.4,glass,0,3,-3,g);box(2.8,.5,15,dark,0,1.0,0,g);bogies(g,[4,-4]);
  }else if(type==='hsF'||type==='hsR'||type==='hsC'||type==='eloco'||type==='amc'){
    /* intercity electric trains: a high-speed tilting set and a regional with an electric engine */
    if(!CAR.ic){const T=(t)=>new THREE.MeshStandardMaterial({map:t,roughness:.3,metalness:.6}),flip=t=>{const c=t.clone();c.wrapS=THREE.RepeatWrapping;c.repeat.x=-1;c.offset.x=1;c.needsUpdate=true;return c;},six=(t,rf)=>[T(t),T(flip(t)),rf,M('#1f2126'),T(t),T(t)];
      const rfS=M('#b9bfc8',{roughness:.45,metalness:.6}),rfD=M('#565c66',{roughness:.6,metalness:.4});
      const hs=cvs(1024,160,(g,w,h)=>{steel(g,w,h);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(0,0,w,h);g.fillStyle='#16324f';g.fillRect(0,h*.2,w,h*.3);g.fillStyle='#0f7fa8';g.fillRect(0,h*.52,w,h*.05);g.fillStyle='#b8242a';g.fillRect(0,h*.86,w,h*.04);
        for(let x=70;x<w-90;x+=92){glassFill(g,h*.23,h*.22);rr(g,x,h*.23,72,h*.22,10);g.fill();}[16,w-56].forEach(x=>{g.strokeStyle='#7d838d';g.lineWidth=3;g.strokeRect(x,h*.12,40,h*.78);});grime(g,w,h);});
      const hp=cvs(1024,160,(g,w,h)=>{steel(g,w,h);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(0,0,w,h);g.fillStyle='#16324f';g.fillRect(0,h*.2,w,h*.3);g.fillStyle='#0f7fa8';g.fillRect(0,h*.52,w,h*.05);g.fillStyle='#b8242a';g.fillRect(0,h*.86,w,h*.04);
        for(let x=120;x<w-120;x+=150){g.fillStyle='#2a3038';for(let k=0;k<7;k++)g.fillRect(x,h*.6+k*5,96,2.5);}grime(g,w,h);});
      const am=cvs(1024,160,(g,w,h)=>{steel(g,w,h);for(let y=0;y<h;y+=7){g.fillStyle=y%14?'rgba(255,255,255,.16)':'rgba(0,0,0,.14)';g.fillRect(0,y,w,3);}g.fillStyle='#1b3f77';g.fillRect(0,h*.22,w,h*.27);g.fillStyle='#b8242a';g.fillRect(0,h*.5,w,h*.045);g.fillStyle='#f4f5f7';g.fillRect(0,h*.55,w,h*.03);
        for(let x=110;x<w-130;x+=66){glassFill(g,h*.26,h*.18);rr(g,x,h*.26,46,h*.18,8);g.fill();}[20,w-68].forEach(x=>{g.strokeStyle='#5d636d';g.lineWidth=3;g.strokeRect(x,h*.1,46,h*.82);glassFill(g,h*.2,h*.2);g.fillRect(x+10,h*.2,26,h*.2);});grime(g,w,h);});
      const el=cvs(1024,160,(g,w,h)=>{g.fillStyle='#d9dde3';g.fillRect(0,0,w,h);g.fillStyle='#1b3f77';g.fillRect(0,h*.08,w,h*.5);g.fillStyle='#b8242a';g.fillRect(0,h*.6,w,h*.06);g.fillStyle='#2a3038';[[200,150],[440,150],[680,150]].forEach(q=>{for(let k=0;k<8;k++)g.fillRect(q[0],h*.16+k*6,q[1],3);});
        [30,w-110].forEach(x=>{glassFill(g,h*.14,h*.26);rr(g,x,h*.14,80,h*.26,8);g.fill();});grime(g,w,h);});
      const end=cvs(128,128,(g,w,h)=>{steel(g,w,h);g.strokeStyle='#555b65';g.lineWidth=3;g.strokeRect(w*.3,h*.12,w*.4,h*.8);grime(g,w,h);});
      CAR.ic={hs:six(hs,rfS),hp:six(hp,rfS),am:six(am,rfS),el:six(el,rfD)};[CAR.ic.hs,CAR.ic.hp,CAR.ic.am,CAR.ic.el].forEach(a=>{a[4]=T(end);a[5]=a[4];a.forEach(m=>{if(CAR.all&&CAR.all.indexOf(m)<0)CAR.all.push(m);});});}
    const gm=M('#3a3f48',{roughness:.5,metalness:.8}),panto=(z,up)=>{box(1.5,.18,2.6,gm,0,4.45,z,g);if(!up){box(.1,.1,2.4,gm,0,4.62,z,g);return;}const a=box(.1,.1,1.9,gm,0,5.0,z-.35,g);a.rotation.x=-.75;const b=box(.1,.1,1.9,gm,0,5.75,z-.35,g);b.rotation.x=.75;box(2.1,.09,.28,gm,0,6.38,z+.3,g);[-.7,.7].forEach(x=>box(.3,.3,.3,M('#8a4a2a'),x,4.65,z+.9,g));};
    const skirt=M('#7e8593',{metalness:.5,roughness:.5}),wh=M('#e9edf2',{roughness:.22,metalness:.45}),navy=M('#16324f',{roughness:.3,metalness:.4});
    if(type==='hsC'){box(3.2,3.1,20.8,CAR.ic.hs,0,2.55,0,g);const r=new THREE.Mesh(CAR.roofG(20.8),CAR.ic.hs[2]);r.position.y=4.1;g.add(r);box(2.95,.6,19.6,skirt,0,.95,0,g);[10.5,-10.5].forEach(z=>box(2.6,2.6,.5,dark,0,2.5,z,g));bogies(g);}
    else if(type==='hsF'||type==='hsR'){const s=type==='hsR'?-1:1;box(3.2,3.1,13,CAR.ic.hp,0,2.55,-3.9*s,g);const r=new THREE.Mesh(CAR.roofG(13),CAR.ic.hp[2]);r.position.set(0,4.1,-3.9*s);g.add(r);
      const n=sph(1,wh,0,2.3,2.2*s,g);n.scale.set(1.6,1.32,8.3);const nb=sph(1,navy,0,2.75,2.0*s,g);nb.scale.set(1.615,.5,7.6);const cw=sph(1,glass,0,3.2,4.3*s,g);cw.scale.set(1.12,.56,2.5);
      box(2.5,.8,2.4,skirt,0,.9,6.6*s,g);[.75,-.75].forEach(x=>{sph(.2,GL(s>0?'#fff4b8':'#ff3b30'),x,1.75,9.55*s,g);});sph(.17,GL(s>0?'#fff4b8':'#7a1512'),0,3.85,6.5*s,g);
      box(2.95,.6,18,skirt,0,.95,-1.2*s,g);panto(-6*s,s<0);[-1,-3.6].forEach(z=>box(1.8,.35,1.6,gm,0,4.4,z*s,g));bogies(g);}
    else if(type==='amc'){box(3.2,3.25,20.6,CAR.ic.am,0,2.55,0,g);const r=new THREE.Mesh(CAR.roofG(20.6),CAR.ic.am[2]);r.position.y=4.18;g.add(r);[-6,6].forEach(z=>box(1.5,.25,2.2,dark,0,4.7,z,g));box(2.8,.5,19,dark,0,1.05,0,g);box(1.6,.7,4,dark,0,.75,0,g);[10.5,-10.5].forEach(z=>box(.4,.4,.8,dark,0,.9,z,g));bogies(g);}
    else{box(3.2,3.2,15.2,CAR.ic.el,0,2.6,0,g);[1,-1].forEach(s=>{const cab=box(3.2,3.2,2.6,M('#1b3f77',{roughness:.3,metalness:.5}),0,2.6,8.7*s,g);cab.rotation.x=-.16*s;const w=box(2.7,1.0,.2,glass,0,3.55,9.85*s,g);w.rotation.x=-.16*s;box(3.24,.2,2.7,M('#b8242a'),0,1.75,8.75*s,g);});
      const r=new THREE.Mesh(CAR.roofG(17),CAR.ic.el[2]);r.position.y=4.2;g.add(r);[.95,-.95].forEach(x=>{sph(.22,GL('#fff4b8'),x,1.6,10.12,g);sph(.14,GL('#ff3b30'),x,1.25,10.12,g);});sph(.2,GL('#fff4b8'),0,4.45,9.55,g);
      box(2.8,.5,18.5,dark,0,1.05,0,g);box(2.6,.9,.5,dark,0,.85,10.2,g);box(.4,.4,.9,dark,0,.9,10.6,g);[-2.5,2.5].forEach(z=>box(2,.5,2.4,gm,0,4.45,z,g));panto(5.6,true);panto(-5.6,false);bogies(g);}
  }else{
    const wh=M('#eef1f5',{roughness:.22,metalness:.3}),blue=M('#1b5fc0',{roughness:.3,metalness:.3});
    if(type==='bulletmid'){box(3.2,3.1,20.8,wh,0,2.55,0,g);box(3.26,.8,18.5,glass,0,3.1,0,g);box(3.28,.35,20.84,blue,0,2.2,0,g);}
    else{const s=type==='bulletT'?-1:1;box(3.2,3.1,12,wh,0,2.55,-4.4*s,g);const n=sph(1,wh,0,2.25,1.6*s,g);n.scale.set(1.6,1.25,8.6);const cw=sph(1,glass,0,3.05,3.2*s,g);cw.scale.set(1.15,.62,3.2);
      box(3.26,.8,9.5,glass,0,3.1,-5.2*s,g);box(3.28,.35,12.04,blue,0,2.2,-4.4*s,g);[.7,-.7].forEach(x=>sph(.25,GL('#fff4b8'),x,1.7,9.6*s,g));}
    box(2.9,.6,19.5,M('#7e8593',{metalness:.5,roughness:.5}),0,.95,0,g);bogies(g);
  }
  shadowize(g);batchStatic(g,null,1e9);return g;
}
class Consist{
  constructor(types,scale,parent){this.s=scale;this.cars=types.map(t=>{const c=makeCar(t);c.scale.setScalar(scale);parent.add(c);return c;});this.grp=parent;}
  place(posFn,d,dir,y){dir=dir||1;const s=this.s;this.cars.forEach((c,i)=>{const cd=d-dir*(10+i*22)*s,a=posFn(cd+dir*7*s,0),b=posFn(cd-dir*7*s,0);c.position.set((a.x+b.x)/2,y+((a.y||0)+(b.y||0))/2,(a.z+b.z)/2);a.y=(a.y||0)+y;c.lookAt(a);});}
  remove(){this.cars.forEach(c=>this.grp.remove(c));}
}
let fusTex=null;
function makePlane(tail){
  const g=new THREE.Group(),gg=new THREE.Group(),wh=M('#f2f4f7',{roughness:.25,metalness:.25,side:THREE.DoubleSide}),tc=M(tail||'#1f5fbf',{roughness:.3,metalness:.2}),gr=M('#9aa1ac',{roughness:.3,metalness:.9});
  g.add(gg);g.userData.gear=gg;
  if(!fusTex)fusTex=cvs(256,1024,(c,w,h)=>{c.fillStyle='#f3f5f8';c.fillRect(0,0,w,h);c.fillStyle='#d6dae0';c.fillRect(0,0,w*.1,h);c.fillRect(w*.9,0,w*.1,h);
    const vy=y=>(1-(y+22)/41)*h;c.fillStyle='#1a2430';for(let y=-11;y<=11.5;y+=.95)[.293,.707].forEach(u=>{rr(c,w*u-3,vy(y)-5,6,9,2);c.fill();});
    c.fillStyle='#2a63b8';[.225,.775].forEach(u=>c.fillRect(w*u-2,vy(14),4,vy(-16)-vy(14)));
    c.fillStyle='#121a24';[[.34,.42],[.43,.495],[.505,.57],[.58,.66]].forEach(p=>{c.beginPath();c.moveTo(w*p[0],vy(15.2));c.lineTo(w*p[1],vy(15.2));c.lineTo(w*(p[1]-.008),vy(16.5));c.lineTo(w*(p[0]+.008),vy(16.5));c.closePath();c.fill();});
    [.293,.707].forEach(u=>{c.strokeStyle='#8a9099';c.lineWidth=1.5;c.strokeRect(w*u-6,vy(13)-10,12,22);c.strokeRect(w*u-6,vy(-13)-10,12,22);});});
  const prof=[[-22,.05],[-21.5,.55],[-18,1.15],[-13,1.72],[-8,2],[10,2],[13,1.9],[15.5,1.6],[17.4,1.1],[18.6,.5],[19,.02]],pts=[];
  for(let i=0;i<=40;i++){const y=-22+41*i/40;let k=0;while(k<prof.length-2&&prof[k+1][0]<y)k++;const a=prof[k],b=prof[k+1],t=clamp((y-a[0])/(b[0]-a[0]),0,1),s=t*t*(3-2*t);pts.push(new THREE.Vector2(Math.max(.02,a[1]+(b[1]-a[1])*s),y));}
  const fg=new THREE.LatheGeometry(pts,28);fg.rotateX(Math.PI/2);g.add(new THREE.Mesh(fg,new THREE.MeshStandardMaterial({map:fusTex,roughness:.25,metalness:.25})));
  const wingG=(()=>{const s=new THREE.Shape();s.moveTo(1.2,4.2);s.lineTo(17.5,-4.6);s.lineTo(17.5,-6.6);s.lineTo(6,-3.4);s.lineTo(1.2,-3.2);s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:.5,bevelEnabled:false});e.rotateX(Math.PI/2);return e;})();
  [1,-1].forEach(s=>{const w=new THREE.Mesh(wingG,wh);w.scale.x=s;w.position.set(0,-.55,0);w.rotation.z=s*.07;g.add(w);
    const wl=box(.25,2,1.8,tc,s*17.6,1.5,-5.3,g);wl.rotation.z=-s*.15;wl.rotation.x=-.3;
    const e=cyl(1.1,.95,4.6,gr,s*6.3,-1.75,1.6,g,18);e.rotation.x=Math.PI/2;const ei=cyl(.9,.9,.1,M('#0c0e11'),s*6.3,-1.75,3.92,g,18);ei.rotation.x=Math.PI/2;box(.35,1,2.6,wh,s*6.3,-.9,.6,g);
    const st=new THREE.Mesh(wingG,wh);st.scale.set(s*.4,.7,.42);st.position.set(0,1,-18.6);g.add(st);
    box(.3,1.7,.3,gr,s*2.6,-2.3,-1.5,gg);[-.5,.5].forEach(dz=>{const t=cyl(.65,.65,.5,M('#141414',{roughness:.9}),s*2.6,-2.9,-1.5+dz*1.5,gg,14);t.rotation.z=Math.PI/2;});});
  const fin=(()=>{const s=new THREE.Shape();s.moveTo(-15.5,1.2);s.lineTo(-21,9.2);s.lineTo(-23.2,9.2);s.lineTo(-21.6,1.2);s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:.4,bevelEnabled:false});e.rotateY(-Math.PI/2);e.translate(.2,0,0);return e;})();
  g.add(new THREE.Mesh(fin,M(tail||'#1f5fbf',{roughness:.3,metalness:.2,side:THREE.DoubleSide})));
  box(.3,2,.3,gr,0,-2.2,12,gg);const nw=cyl(.5,.5,.5,M('#141414',{roughness:.9}),0,-3.05,12,gg,14);nw.rotation.z=Math.PI/2;
  return shadowize(g);
}

/* ---------- sound ---------- */
let AC=null,master,eng,noiseBuf,muted=false;
/* phones (iPhones especially) only allow speech once it has been started from a tap; the old-time train now starts a moment after the tap
   and its walk buttons react on touch-down, so wake the voice up on the tap itself */
function voxUnlock(){if(VOX.unl||!window.speechSynthesis)return;VOX.unl=1;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u);}catch(e){}}
['touchend','click','keydown'].forEach(ev=>addEventListener(ev,()=>{voxUnlock();if(AC&&AC.state==='suspended')AC.resume();},true));
function audioInit(){voxUnlock();if(AC){if(AC.state==='suspended')AC.resume();return;}try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;return;}
  master=AC.createGain();master.gain.value=muted?0:.8;master.connect(AC.destination);
  noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const n=AC.createBufferSource();n.buffer=noiseBuf;n.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=200;const g=AC.createGain();g.gain.value=0;n.connect(f);f.connect(g);g.connect(master);n.start();
  const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=40;const of=AC.createBiquadFilter();of.type='lowpass';of.frequency.value=260;const og=AC.createGain();og.gain.value=0;o.connect(of);of.connect(og);og.connect(master);o.start();
  eng={f,g,o,og};}
function engine(ng,cut,ogain,freq){if(!AC)return;const t=AC.currentTime;/* duck the motor while someone is talking, so the voice is always clear */{let tk=false;try{tk=!!(RV.src||(window.speechSynthesis&&speechSynthesis.speaking));}catch(e){}if(tk){ng*=.45;ogain*=.45;}}eng.g.gain.setTargetAtTime(ng,t,.15);eng.f.frequency.setTargetAtTime(cut,t,.15);eng.og.gain.setTargetAtTime(ogain,t,.15);eng.o.frequency.setTargetAtTime(freq,t,.15);}
function tone(freq,dur,type,vol,when){if(!AC)return;const t=AC.currentTime+(when||0),o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=2600;o.type=type||'sine';o.frequency.value=freq;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol||.2,t+.03);g.gain.setValueAtTime(vol||.2,t+dur*.6);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(f);f.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.05);}
function puff(vol,dur,cut){if(!AC)return;const t=AC.currentTime,n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;f.type='bandpass';f.frequency.value=cut||900;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(f);f.connect(g);g.connect(master);n.start(t,Math.random());n.stop(t+dur+.05);}
const snd={horn(){[277,330,415].forEach(f=>tone(f,1.2,'sawtooth',.1));},bell(){tone(1320,.45,'sine',.16);tone(1975,.35,'sine',.07);},ding(){tone(880,.16,'sine',.22);tone(1320,.35,'sine',.22,.13);},
  whistle(){[587,740,880].forEach(f=>tone(f,.95,'triangle',.12));},fanfare(){[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,.28,'triangle',.2,i*.14));},chime(){tone(659,.4,'sine',.2);tone(523,.6,'sine',.2,.35);}};
/* ---------- voice: use the most natural voice the device has ----------
   Devices ship several voices; the default is often the most robotic. Score them, prefer the
   enhanced / natural ones, and let a grown-up pick one on the home screen (saved on the device). */
const VOX={list:[],pick:null,saved:''};try{VOX.saved=localStorage.getItem('tb_voice')||'';}catch(e){}
function voxScore(v){const n=v.name||'',l=(v.lang||'').replace('_','-');if(!/^en/i.test(l))return -1;let s=0;if(/^en-US/i.test(l))s+=30;else if(/^en-(GB|AU|CA|IE)/i.test(l))s+=18;else s+=10;
  if(/premium/i.test(n))s+=60;if(/enhanced/i.test(n))s+=50;if(/natural|neural|online/i.test(n))s+=55;if(/siri/i.test(n))s+=45;if(/google/i.test(n))s+=28;
  if(/\b(ava|samantha|allison|zoe|susan|nicky|evan|joelle|noelle|aria|jenny|michelle|emma|libby|sonia|karen|serena|moira|tessa)\b/i.test(n))s+=22;
  if(/compact|espeak|festival|pico/i.test(n))s-=30;if(/\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph|rocko|grandma|grandpa|shelley|sandy|flo|eddy|reed|deranged|hysterical|pipe)\b/i.test(n))s-=80;
  if(v.localService)s+=4;return s;}
function voxLoad(){try{const all=speechSynthesis.getVoices()||[];VOX.list=all.map(v=>({v,s:voxScore(v)})).filter(q=>q.s>=0).sort((a,b)=>b.s-a.s);VOX.pick=(VOX.saved&&VOX.list.find(q=>q.v.voiceURI===VOX.saved||q.v.name===VOX.saved)||VOX.list[0]||{}).v||null;}catch(e){}}
if(window.speechSynthesis){voxLoad();try{speechSynthesis.addEventListener('voiceschanged',voxLoad);}catch(e){speechSynthesis.onvoiceschanged=voxLoad;}setTimeout(voxLoad,800);setTimeout(voxLoad,3000);}
function voxSet(uri){VOX.saved=uri||'';try{localStorage.setItem('tb_voice',VOX.saved);}catch(e){}voxLoad();}
function rvTts(t){try{if(!window.speechSynthesis)return;if(!VOX.list.length)voxLoad();const u=new SpeechSynthesisUtterance(t);if(VOX.pick){u.voice=VOX.pick;u.lang=VOX.pick.lang;}else u.lang='en-US';u.rate=.9;u.pitch=(typeof MPV!=='undefined'&&MPV.get(t))||1.02;/* talking engines have their own voices */speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){}}
/* ---------- recorded voice ----------
   Every line the game says is pre-recorded with a natural voice (vox/<hash>.mp3; the list is vox/index.js = window.RVOX,
   made by build_vox.py): a Conductor for the trains, plane and car, a Teacher for lessons, the show and the timer.
   say() plays the recording through WebAudio, so it works even in app windows that have no speechSynthesis, and the mute
   button silences it. A line with no recording, or the phone's own voice chosen in the Voice panel, uses speechSynthesis. */
const RV={buf:new Map(),src:null,seq:0,phone:false,cancel:null,log:null,n:0,pend:0};try{RV.phone=localStorage.getItem('tb_rvoice')==='phone';}catch(e){}
/* how long a line really takes to say (seconds): the recording's own length when there is one, otherwise the guess */
function rvDur(t,g){const e=window.RVOX&&!RV.phone&&RVOX[rvKey(t)];return e&&e.d?Math.max(1.6,e.d+.2):Math.max(2.4,g);}
function rvKey(t){t=String(t).replace(/\s+/g,' ').trim();let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,0x01000193);}return ('0000000'+(h>>>0).toString(16)).slice(-8);}
function rvHave(){return !!(window.RVOX&&typeof RVOX==='object'&&Object.keys(RVOX).length);}
function rvSet(phone){RV.phone=!!phone;try{localStorage.setItem('tb_rvoice',phone?'phone':'rec');}catch(e){}}
function rvStop(){RV.seq++;RV.q=[];if(RV.src){try{RV.src.stop();}catch(e){}RV.src=null;}}
/* Dec 4 2026: with the slower teaching voice, lines no longer cut each other off. A line that arrives while another is
   playing waits its turn (at most 3 waiting; a waiting line older than 12 s is dropped as out of date).
   rvStop (leaving a ride, mute, menu) clears the queue. sayNow(t) still interrupts for urgent moments. */
function rvNext(){if(!RV.q||!RV.q.length)return;const now=performance.now();while(RV.q.length){const it=RV.q.shift();if(now-it.at<12000){setTimeout(()=>say(it.t,it.f,1),280);return;}}}
function sayNow(t){RV.q=[];RV.qbusy=0;say(t,false,1);}
/* fetch + decode, keeping the last 40 lines decoded */
/* recordings live in a few bundle files (vox/packN.mp3); each line is a slice of one bundle */
const RVPK=new Map();
function rvPack(p){let q=RVPK.get(p);if(!q){q=fetch('vox/'+p).then(r=>{if(!r.ok)throw new Error('vox '+r.status);return r.arrayBuffer();});q.catch(()=>RVPK.delete(p));RVPK.set(p,q);}return q;}
function rvBytes(f){const e=Object.values(RVOX).find(x=>x.f===f);if(e&&e.p)return rvPack(e.p).then(ab=>ab.slice(e.o,e.o+e.l));return fetch('vox/'+f).then(r=>{if(!r.ok)throw new Error('vox '+r.status);return r.arrayBuffer();});}
function rvGet(f){let p=RV.buf.get(f);if(p){RV.buf.delete(f);RV.buf.set(f,p);return p;}
  p=rvBytes(f)
    .then(ab=>new Promise((res,rej)=>{const q=AC.decodeAudioData(ab,res,rej);if(q&&q.then)q.then(res,rej);}));
  p.catch(()=>RV.buf.delete(f));RV.buf.set(f,p);if(RV.buf.size>40)RV.buf.delete(RV.buf.keys().next().value);return p;}
/* a new line cuts off the one playing (as speechSynthesis.cancel() did), so stopping speech anywhere stops a recording too */
if(window.speechSynthesis){try{const oc=speechSynthesis.cancel.bind(speechSynthesis);RV.cancel=oc;speechSynthesis.cancel=function(){rvStop();oc();};}catch(e){}}
function say(t,force,fromQ){try{if(muted&&!force)return;
  if(!fromQ&&!force&&(RV.src||RV.pend)){(RV.q=RV.q||[]).push({t,f:force,at:performance.now()});if(RV.q.length>3)RV.q.shift();return;}
  RV.n++;try{if(!SBK.own)sbHook(t);}catch(x){}   /* RV.n counts lines so a talk-back moment knows if something else spoke; sbHook: see "say it back" below */
  const e=(RV.phone&&window.speechSynthesis)?null:(window.RVOX&&RVOX[rvKey(t)]);
  if(e&&!AC)audioInit();
  if(!e||!AC){{const q=RV.q;rvStop();RV.q=q;}RV.pend=0;rvTts(t);if(RV.log)RV.log.push({t,tts:1});return;}
  if(AC.state==='suspended')AC.resume();
  {const q=RV.q;rvStop();RV.q=q;}if(RV.cancel)try{RV.cancel();}catch(x){}
  const id=RV.seq,L=RV.log&&{t,f:e.f};if(L)RV.log.push(L);RV.pend=id+1;   /* RV.pend: a line is loading (not playing yet) */
  rvGet(e.f).then(b=>{if(L)L.dec=1;if(RV.pend===id+1)RV.pend=0;if(id!==RV.seq||(muted&&!force))return;const s=AC.createBufferSource();s.buffer=b;
      /* a grown-up's voice test (force) is heard even with the game muted */
      if(muted){const g=AC.createGain();g.gain.value=.8;s.connect(g);g.connect(AC.destination);}else{/* the analyser is how people's lips know how loud the voice is (people.js) */if(!RV.an){RV.an=AC.createAnalyser();RV.an.fftSize=512;RV.an.connect(master);}s.connect(RV.an);}
      RV.who=e.v;s.onended=()=>{if(RV.src===s){RV.src=null;rvNext();}};RV.src=s;s.start();if(L){L.on=1;L.dur=b.duration;}})
    .catch(err=>{if(L)L.err=String(err);if(RV.pend===id+1)RV.pend=0;if(id===RV.seq)rvTts(t);});
}catch(x){}}
/* is anything being said right now (a recording loading or playing, or the phone's voice)? */
function talking(){return !!(RV.src||RV.pend||(RV.q&&RV.q.length)||(window.speechSynthesis&&(speechSynthesis.speaking||speechSynthesis.pending)));}
/* ---------- say it back: talk-back moments that help a 3-4 year old learn to talk ----------
   Speech therapists ask grown-ups to model a word, then WAIT (a few seconds, expectantly) so the child can try it,
   then answer warmly and add a little more ("train" -> "Yes! Train. A long train!"). sayBack(key) does that:
   it waits until nothing else is talking, pauses the game (window.__quizOpen, like a lesson), says the model line
   ("Can you say train? Train!"), shows the word big with an ear, waits ~4 s of quiet with the engine turned down,
   then always praises (no microphone, never a fail). Tapping the bubble ends the wait early. Off switch: Voice panel.
   Every line is a literal string here so /home/claude/tts/enum.js finds them ('sayback' block, teacher voice).
   key: [picture, big word, model line, praise + expansion] */
const SAYB={
  /* rides (teacher joins the conductor) */
  aboard:['🚂','All aboard!','Say it with me. All aboard!','Yes! All aboard! Here we go.'],
  doors:['🚪','Doors open!','Can you say it? Doors open!','Yes! Doors open! In we go.'],
  /* numbers */
  one:['1️⃣','one','Can you say one? One!','Yes! One. Just one.'],two:['2️⃣','two','Can you say two? Two!','Yes! Two. One, two.'],
  three:['3️⃣','three','Can you say three? Three!','Yes! Three. One, two, three.'],four:['4️⃣','four','Can you say four? Four!','Yes! Four. One, two, three, four.'],
  five:['5️⃣','five','Can you say five? Five!','Yes! Five. Five fingers!'],six:['6️⃣','six','Can you say six? Six!','Yes! Six. Big six!'],
  /* words (letters lesson, science, seasons) */
  apple:['🍎','apple','Can you say apple? Apple!','Yes! Apple. A red apple!'],bus:['🚌','bus','Can you say bus? Bus!','Yes! Bus. A big bus!'],
  car:['🚗','car','Can you say car? Car!','Yes! Car. A fast car!'],dog:['🐶','dog','Can you say dog? Dog!','Yes! Dog. Woof woof!'],
  fish:['🐟','fish','Can you say fish? Fish!','Yes! Fish. Fish swim!'],house:['🏠','house','Can you say house? House!','Yes! House. My house!'],
  moon:['🌙','moon','Can you say moon? Moon!','Yes! Moon. The moon at night!'],plane:['✈️','plane','Can you say plane? Plane!','Yes! Plane. The plane flies!'],
  star:['⭐','star','Can you say star? Star!','Yes! Star. A bright star!'],train:['🚆','train','Can you say train? Train!','Yes! Train. A long train!'],
  boat:['⛵','boat','Can you say boat? Boat!','Yes! Boat. The boat floats!'],rocket:['🚀','rocket','Can you say rocket? Rocket!','Yes! Rocket. Up, up, up!'],
  key:['🔑','key','Can you say key? Key!','Yes! Key. A shiny key!'],lion:['🦁','lion','Can you say lion? Lion!','Yes! Lion. Roar!'],
  sun:['☀️','sun','Can you say sun? Sun!','Yes! Sun. The hot sun!'],ice:['🧊','ice','Can you say ice? Ice!','Yes! Ice. Cold ice!'],
  water:['💧','water','Can you say water? Water!','Yes! Water. Drink water!'],rain:['🌧️','rain','Can you say rain? Rain!','Yes! Rain. Drip, drop!'],
  ball:['⚽','ball','Can you say ball? Ball!','Yes! Ball. The ball rolls!'],rainbow:['🌈','rainbow','Can you say rainbow? Rainbow!','Yes! Rainbow. A pretty rainbow!'],
  elephant:['🐘','elephant','Can you say elephant? Elephant!','Yes! Elephant. A big elephant!'],
  snow:['❄️','snow','Can you say snow? Snow!','Yes! Snow. Cold snow!'],coat:['🧥','coat','Can you say coat? Coat!','Yes! Coat. A warm coat!'],
  flower:['🌷','flower','Can you say flower? Flower!','Yes! Flower. A pretty flower!'],snowman:['⛄','snowman','Can you say snowman? Snowman!','Yes! Snowman. A big snowman!'],
  pumpkin:['🎃','pumpkin','Can you say pumpkin? Pumpkin!','Yes! Pumpkin. An orange pumpkin!'],
  /* shapes */
  cube:['🧊','cube','Can you say cube? Cube!','Yes! Cube. A block is a cube!'],sphere:['⚽','sphere','Can you say sphere? Sphere!','Yes! Sphere. Round like a ball!'],
  cone:['🍦','cone','Can you say cone? Cone!','Yes! Cone. A pointy cone!'],cylinder:['🥫','cylinder','Can you say cylinder? Cylinder!','Yes! Cylinder. Like a can!'],
  pyramid:['⛺','pyramid','Can you say pyramid? Pyramid!','Yes! Pyramid. A pointy top!'],
  /* colours (patterns) */
  red:['🔴','red','Can you say red? Red!','Yes! Red. A red ball!'],blue:['🔵','blue','Can you say blue? Blue!','Yes! Blue. Blue like the sky!'],
  yellow:['🟡','yellow','Can you say yellow? Yellow!','Yes! Yellow. Yellow like the sun!'],green:['🟢','green','Can you say green? Green!','Yes! Green. Green like grass!']};
const SBK={on:true,busy:false,own:false,last:0,lastK:{},wait:4000};try{SBK.on=localStorage.getItem('tb_sayback')!=='off';}catch(e){}
function sbSet(on){SBK.on=!!on;try{localStorage.setItem('tb_sayback',on?'on':'off');}catch(e){}if(!on&&SBK.stop)SBK.stop();}
/* ride moments: after these lines are spoken, invite the child to say them too. Sparing: one ride talk-back every 2 minutes at most,
   the same one every 4 minutes at most. Looked at a moment later, so the game has finished setting up the stop (e.g. a secret ticket stop). */
const SBHOOK=[[/^All aboard!/,'aboard',/^(train|acela|steam)$/],[/Doors open\.$/,'doors',/^(subway|acela)$/]];
function sbHook(t){if(!SBK.on||SBK.busy)return;const h=SBHOOK.find(q=>q[0].test(t));if(!h||!h[2].test(mode))return;
  const now=Date.now();if(now-SBK.last<12e4||now-(SBK.lastK[h[1]]||0)<24e4)return;
  setTimeout(()=>{if(SBK.busy||window.__quizOpen||!h[2].test(mode))return;
    if(mode==='subway'&&typeof SB!=='undefined'&&(SB.dwell>6||SB.done))return;   /* a secret-ticket stop has its own talking */
    SBK.last=Date.now();SBK.lastK[h[1]]=SBK.last;sayBack(h[1]);},0);}
let sbCss=0;
function sbEl(){let el=document.getElementById('saybk');if(el)return el;
  if(!sbCss){sbCss=1;const s=document.createElement('style');s.textContent=
    '#saybk{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) scale(.6);opacity:0;z-index:12;pointer-events:none;transition:transform .35s cubic-bezier(.3,1.5,.5,1),opacity .25s;'+
    'background:#fff;border:5px solid #ffb300;border-radius:32px;box-shadow:0 12px 40px #0007;padding:10px 26px 14px;text-align:center;min-width:min(70vw,260px);max-width:92vw;font-family:inherit;color:#1d2440}'+
    '#saybk.on{opacity:1;transform:translate(-50%,-50%) scale(1);pointer-events:auto}'+
    '#saybk .sbe{font-size:56px;line-height:1.1}#saybk .sbw{font-size:clamp(40px,11vmin,76px);font-weight:800;line-height:1.05;letter-spacing:1px;word-break:break-word}'+
    '#saybk .sbh{font-size:20px;font-weight:800;color:#5a6280;margin-top:2px}#saybk .sbd{margin-top:8px;display:flex;gap:10px;justify-content:center}'+
    '#saybk .sbd i{width:16px;height:16px;border-radius:50%;background:#ffd54f;transition:background .3s}#saybk .sbd i.x{background:#e3e6ef}'+
    '#saybk.lis .sbh{animation:sbp 1.1s ease-in-out infinite}#saybk.yes{border-color:#35c46a}#saybk.yes .sbh{color:#1f8f49}'+
    '@keyframes sbp{50%{transform:scale(1.12)}}'+
    '@media (orientation:landscape) and (max-height:430px){#saybk .sbe{font-size:40px}#saybk{padding:6px 22px 10px}}';
    document.head.appendChild(s);}
  el=document.createElement('div');el.id='saybk';el.setAttribute('role','status');el.innerHTML='<div class="sbe"></div><div class="sbw"></div><div class="sbh"></div><div class="sbd"><i></i><i></i><i></i><i></i></div>';
  document.body.appendChild(el);return el;}
/* returns a Promise that resolves when the moment is over (or skipped). opts.keepPause: the caller already paused the game (a lesson). */
function sayBack(key,opts){opts=opts||{};const q=SAYB[key];
  if(!q||!SBK.on||muted||SBK.busy||mode==='menu')return Promise.resolve(false);
  SBK.busy=true;const m0=mode,el=sbEl(),pausedByMe=!opts.keepPause&&!window.__quizOpen;if(pausedByMe)window.__quizOpen=true;
  let duck=null,done=false,tm=0,res;const P=new Promise(r=>res=r);
  const gone=()=>done||mode!==m0||!SBK.on||muted;
  const finish=ok=>{if(done)return;done=true;clearTimeout(tm);el.classList.remove('on','lis','yes');el.onclick=null;
    if(duck&&AC&&eng){const t=AC.currentTime;eng.g.gain.setTargetAtTime(duck[0],t,.3);eng.og.gain.setTargetAtTime(duck[1],t,.3);}
    if(pausedByMe&&window.__quizOpen&&!(typeof QZ!=='undefined'&&QZ.open))window.__quizOpen=false;SBK.busy=false;SBK.stop=null;res(ok);};
  SBK.stop=()=>finish(false);
  const speak=t=>{SBK.own=true;try{say(t);}finally{SBK.own=false;}return RV.n;};
  /* wait until nothing else is talking (and has been quiet a moment); give up after 10 s */
  const quiet=(then,limit)=>{let q0=0;const t0=Date.now();const tick=()=>{if(gone())return finish(false);
      if(talking())q0=0;else if(!q0)q0=Date.now();
      if(q0&&Date.now()-q0>=250)return then();if(Date.now()-t0>(limit||1e4))return finish(false);tm=setTimeout(tick,120);};tick();};
  quiet(()=>{
    el.querySelector('.sbe').textContent=q[0];el.querySelector('.sbw').textContent=q[1];el.querySelector('.sbh').textContent='👄 Say it!';
    el.querySelectorAll('.sbd i').forEach(i=>i.classList.remove('x'));el.classList.remove('yes','lis');el.classList.add('on');
    const n=speak(q[2]);
    /* then the child's turn: engine down, ear up, dots count the wait down */
    quiet(()=>{if(RV.n!==n)return finish(false);
      if(AC&&eng){duck=[eng.g.gain.value,eng.og.gain.value];const t=AC.currentTime;eng.g.gain.setTargetAtTime(duck[0]*.25,t,.25);eng.og.gain.setTargetAtTime(duck[1]*.25,t,.25);}
      el.classList.add('lis');el.querySelector('.sbh').textContent='👂 Your turn!';
      const dots=[...el.querySelectorAll('.sbd i')],step=SBK.wait/dots.length,t0=Date.now();
      const praise=()=>{if(gone())return finish(false);clearTimeout(tm);el.onclick=null;el.classList.remove('lis');el.classList.add('yes');el.querySelector('.sbh').textContent='⭐ Yes!';
        dots.forEach(i=>i.classList.add('x'));try{snd.ding();}catch(e){}const n2=speak(q[3]);
        quiet(()=>finish(RV.n===n2),9000);};
      el.onclick=()=>praise();
      const w=()=>{if(gone())return finish(false);if(RV.n!==n)return finish(false);const k=Math.floor((Date.now()-t0)/step);dots.forEach((i,j)=>i.classList.toggle('x',j<k));
        if(Date.now()-t0>=SBK.wait)praise();else tm=setTimeout(w,100);};w();},12000);});
  return P;}
/* no speechSynthesis to cancel: still stop a recording when going home or muting */
addEventListener('load',()=>{if(!window.speechSynthesis&&typeof setMode==='function'){const o=setMode;setMode=function(m){if(m==='menu')rvStop();return o.apply(this,arguments);};}
  const mb=document.getElementById('mute');if(mb)mb.addEventListener('click',()=>setTimeout(()=>{if(muted)rvStop();},0));
  setTimeout(rvWarm,15000);});
/* offline: once the game is installed (service worker running) and the signal is not on data saver, quietly save every
   recording, one at a time, so the voice works with no signal. Each one is also saved the first time it plays. */
function rvWarm(){try{const sw=navigator.serviceWorker,c=navigator.connection;if(!rvHave()||!window.caches||!sw||!sw.controller)return;if(c&&(c.saveData||/2g/.test(c.effectiveType||'')))return;
  const fs=[...new Set(Object.values(RVOX).map(e=>e.p||e.f))];let i=0;
  const next=()=>{if(i>=fs.length)return;const f='vox/'+fs[i++];caches.match(f,{ignoreSearch:true}).then(m=>m?next():fetch(f).then(r=>{if(r.ok)setTimeout(next,120);},()=>{}));};next();}catch(e){}}

/* ---------- UI bits ---------- */
let stars=0;try{stars=+(localStorage.getItem('btp-stars')||0)||0;}catch(e){}
function addStar(n){stars+=n||1;$('sc').textContent=stars;try{localStorage.setItem('btp-stars',stars);}catch(e){}}
$('sc').textContent=stars;
/* A caption stays up at least `hold` ms. One that arrives sooner waits its turn (up to 3 waiting) instead of wiping the one being read. */
function capQueue(show,hold,max){max=max||3;const S={until:0,q:[],t:0};const run=()=>{S.t=0;const n=S.q.shift();if(!n)return;S.until=performance.now()+hold;show.apply(null,n);if(S.q.length)S.t=setTimeout(run,hold);};
  const f=function(){const a=[].slice.call(arguments),now=performance.now();if(now>=S.until&&!S.q.length){S.until=now+hold;show.apply(null,a);}else{if(S.q.length>=max)S.q.shift();S.q.push(a);if(!S.t)S.t=setTimeout(run,Math.max(0,S.until-now));}};f.flush=()=>{S.q.length=0;S.until=0;clearTimeout(S.t);S.t=0;};return f;}
let msgT=0;const msgNow=function(t,ms){const m=$('msg');m.textContent=t;m.style.opacity=1;clearTimeout(msgT);msgT=setTimeout(()=>m.style.opacity=0,ms||3500);},msg=capQueue(msgNow,1700);
function confetti(){const e=['⭐','🎉','🎈','🚆','✈️','💜','🌟'];for(let i=0;i<34;i++){const s=document.createElement('span');s.className='cf';s.textContent=e[i%e.length];s.style.left=Math.random()*96+'%';s.style.animationDelay=Math.random()*.9+'s';document.body.appendChild(s);setTimeout(()=>s.remove(),3800);}}
function Lever(el){const o={v:0},k=el.querySelector('.knob');
  o.set=v=>{o.v=clamp(v,0,1);k.style.bottom=o.v*(el.clientHeight-68)+'px';};
  const ev=e=>{const r=el.getBoundingClientRect();o.set(1-(e.clientY-r.top-34)/(r.height-68));e.preventDefault();};
  el.addEventListener('pointerdown',e=>{audioInit();try{el.setPointerCapture(e.pointerId);}catch(x){}o.drag=e.pointerId;ev(e);});
  el.addEventListener('pointermove',e=>{if(o.drag===e.pointerId)ev(e);});
  const up=e=>{if(o.drag===e.pointerId)o.drag=null;};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);return o;}
const levT=Lever($('levT')),levF=Lever($('levF'));
const joy={x:0,y:0,id:null};(function(){const el=$('joy'),k=el.querySelector('.knob');
  const set=(x,y)=>{joy.x=x;joy.y=y;k.style.transform='translate('+x*44+'px,'+(-y*44)+'px)';};
  const ev=e=>{const r=el.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/55,y=-(e.clientY-r.top-r.height/2)/55;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}set(x,y);e.preventDefault();};
  el.addEventListener('pointerdown',e=>{audioInit();try{el.setPointerCapture(e.pointerId);}catch(x){}joy.id=e.pointerId;ev(e);});
  el.addEventListener('pointermove',e=>{if(joy.id===e.pointerId)ev(e);});
  const up=e=>{if(joy.id===e.pointerId){joy.id=null;set(0,0);}};el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);joy.set=set;})();
const keys={},keyTap={};let kbSeen=false;const kn=e=>e.key.length===1?e.key.toLowerCase():e.key;
addEventListener('keydown',e=>{const k=kn(e);if(/^Arrow|^ $|^Page/.test(k))e.preventDefault();if(!kbSeen){kbSeen=true;document.body.classList.add('kb');}if(!e.repeat&&keyTap[k]){audioInit();keyTap[k](e);}keys[k]=1;});
addEventListener('keyup',e=>{keys[kn(e)]=0;});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;});
/* smoothed keyboard stick so a key press is a gentle push, not full deflection */
const kst={x:0,y:0};function keyStick(dt){const tx=((keys.ArrowRight||keys.d)?1:0)-((keys.ArrowLeft||keys.a)?1:0),ty=(keys.ArrowUp?1:0)-(keys.ArrowDown?1:0),f=keys.Shift?1:.62;
  kst.x+=clamp(tx*f-kst.x,-dt*(tx?2.2:5),dt*(tx?2.2:5));kst.y+=clamp(ty*f-kst.y,-dt*(ty?2.2:5),dt*(ty?2.2:5));return kst;}


/* ---------- merge static scenery into a few big meshes so phones draw far fewer objects ---------- */
function batchStatic(root,dyn,cell){
  cell=cell||700;root.updateMatrixWorld(true);const B=new Map(),kill=[],v=new THREE.Vector3(),n3=new THREE.Matrix3(),base=THREE.Object3D.prototype.onBeforeRender;
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.userData.keep)return;for(let p=o;p&&p!==root;p=p.parent){if(!p.visible||p.userData.dyn||(dyn&&dyn.has(p)))return;}
    const g=o.geometry,pa=g.attributes.position;if(!pa||g.attributes.color||o.customDepthMaterial||o.renderOrder||o.onBeforeRender!==base||(g.morphAttributes&&g.morphAttributes.position))return;
    const mats=Array.isArray(o.material)?o.material:[o.material];if(mats.some(m=>!m||m.transparent||m.depthWrite===false||m.isShaderMaterial))return;
    if(!g.boundingSphere)g.computeBoundingSphere();v.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);const ck=Math.floor(v.x/cell)+'_'+Math.floor(v.z/cell);
    const idx=g.index,cnt=idx?idx.count:pa.count,groups=Array.isArray(o.material)&&g.groups.length?g.groups:[{start:0,count:cnt,materialIndex:0}],flip=o.matrixWorld.determinant()<0,na=g.attributes.normal,ua=g.attributes.uv;n3.getNormalMatrix(o.matrixWorld);
    groups.forEach(gr=>{const m=mats[gr.materialIndex]||mats[0],key=m.uuid+'|'+ck+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0);let b=B.get(key);if(!b)B.set(key,b={m,cast:o.castShadow,recv:o.receiveShadow,P:[],N:[],U:[],I:[],n:0});
      const map=new Map(),end=Math.min(cnt,gr.start+gr.count);for(let i=gr.start;i<end;i+=3){const t=[0,1,2].map(k=>{const vi=idx?idx.getX(i+k):i+k;let ni=map.get(vi);if(ni===undefined){ni=b.n++;map.set(vi,ni);v.fromBufferAttribute(pa,vi).applyMatrix4(o.matrixWorld);b.P.push(v.x,v.y,v.z);
            if(na){v.fromBufferAttribute(na,vi).applyMatrix3(n3).normalize();b.N.push(v.x,v.y,v.z);}else b.N.push(0,1,0);if(ua)b.U.push(ua.getX(vi),ua.getY(vi));else b.U.push(0,0);}return ni;});
        if(flip)b.I.push(t[0],t[2],t[1]);else b.I.push(t[0],t[1],t[2]);}});
    kill.push(o);});
  kill.forEach(o=>{o.parent.remove(o);o.geometry.dispose();});
  B.forEach(b=>{if(!b.I.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.U,2));
    g.setIndex(b.n>65535?new THREE.Uint32BufferAttribute(b.I,1):new THREE.Uint16BufferAttribute(b.I,1));g.computeBoundingSphere();g.computeBoundingBox();const m=new THREE.Mesh(g,b.m);m.castShadow=b.cast;m.receiveShadow=b.recv;m.matrixAutoUpdate=false;m.userData.batched=true;root.add(m);});
  return {merged:kill.length,into:B.size};
}

/* inside some app windows (like the Claude app's viewer) there is no speech at all: offer the real site, where the phone's voice works */
/* (not needed when the recorded voice is here: recordings play in any window) */
if(!window.speechSynthesis&&!rvHave()){const e=document.getElementById('novox');if(e)e.classList.add('on');}

/* ---------- keep the screen on while playing ----------
   Screen Wake Lock asks the phone not to dim or sleep. It must be asked for after a tap, and the phone drops it
   whenever the app goes to the background, so it is asked for again on the next tap or when the app comes back.
   Phones without it (or where it is refused) play a tiny silent looping video instead, which also keeps the screen on. */
const WAKE={lock:null,vid:null,busy:false};
function wakeVideo(){try{if(!WAKE.vid){const v=document.createElement('video');v.src='wake.mp4';v.muted=true;v.loop=true;
    v.setAttribute('playsinline','');v.setAttribute('muted','');v.setAttribute('aria-hidden','true');
    v.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:.01;pointer-events:none;z-index:-1';
    document.body.appendChild(v);WAKE.vid=v;}
  if(WAKE.vid.paused){const p=WAKE.vid.play();if(p&&p.catch)p.catch(()=>{});}}catch(e){}}
function wakeOn(){if(document.hidden||WAKE.busy)return;
  if(WAKE.lock&&!WAKE.lock.released)return;
  if('wakeLock' in navigator){WAKE.busy=true;
    navigator.wakeLock.request('screen').then(l=>{WAKE.lock=l;WAKE.busy=false;if(WAKE.vid&&!WAKE.vid.paused)WAKE.vid.pause();
        l.addEventListener('release',()=>{WAKE.lock=null;});})
      .catch(()=>{WAKE.busy=false;wakeVideo();});}
  else wakeVideo();}
['pointerdown','touchend','keydown','click'].forEach(ev=>document.addEventListener(ev,wakeOn,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wakeOn();});
