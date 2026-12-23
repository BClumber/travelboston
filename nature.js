'use strict';
/* =====================================================================
   NATURE AND CARS: shared scenery for every mode (loaded after gfx.js, before the places are built).
   flCrown(R)      a leafy crown, R = radius, centred like the ball it replaces: a shaded core and sprays of real-looking leaves
   flPine(r,h)     a pine: drooping tiers of needles, centred like the cone it replaces
   flLeaf(o)/flNeedle(o)  their materials (white pictures, so any material or instance colour tints them); they sway in the wind.
   flSeason(S)     swaps the pictures: leaves, or bare snowy twigs and snow-dusted needles in winter
   flCarBits()     a smooth car body in parts: paint, glass, trim (tyres), hub, lamp, tail
   ===================================================================== */
const FLU={t:{value:0},a:{value:1}},FLM={leaf:[],pine:[]},FLT={},FLG={};let FLS='';
function flRng(s){return ()=>{s=(s*16807)%2147483647;return (s&0xffffff)/0x1000000;};}
function flTex(k){if(FLT[k])return FLT[k];const N=256,r=flRng(k.length*977+31);
  const t=cvs(N,N,(c)=>{c.clearRect(0,0,N,N);const g=v=>'rgb('+[v*.97,v,v*.9].map(q=>Math.max(0,Math.min(255,q*255))|0).join(',')+')';
    if(k==='leaf'){/* left 7/8: a spray of leaves; the bottom right corner is solid, for the core */
      const leaf=(x,y,a,l,v)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle=g(v);c.beginPath();c.moveTo(-l*.5,0);c.quadraticCurveTo(0,-l*.42,l*.55,0);c.quadraticCurveTo(0,l*.42,-l*.5,0);c.fill();c.strokeStyle=g(v*1.18);c.lineWidth=1;c.beginPath();c.moveTo(-l*.5,0);c.lineTo(l*.45,0);c.stroke();c.restore();};
      for(let i=0;i<430;i++){const q=i/430,a=r()*6.283,d=Math.sqrt(r())*(112-q*14),x=128+Math.cos(a)*d*(.82+.18*Math.sin(a*3+1)),y=128+Math.sin(a)*d*(.82+.18*Math.cos(a*4));leaf(x,y,r()*6.283,17+r()*13,.5+q*.42+(r()-.5)*.2-(y-128)/900);}
      c.fillStyle=g(.55);c.fillRect(220,220,36,36);for(let i=0;i<50;i++)leaf(222+r()*34,222+r()*34,r()*6.28,9,.45+r()*.35);}
    else if(k==='twig'){c.lineCap='round';const br=(x,y,a,l,w,d)=>{const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;c.strokeStyle='#5d4c3e';c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
        if(Math.abs(Math.cos(a))>.2){c.strokeStyle='#f4f8fc';c.lineWidth=Math.max(1.6,w*.62);c.beginPath();c.moveTo(x,y-w*.42);c.lineTo(x2,y2-w*.42);c.stroke();}
        if(d>0){br(x2,y2,a+(r()-.5)*.5,l*.8,w*.75,d-1);br(x+(x2-x)*.6,y+(y2-y)*.6,a+.5+r()*.5,l*.62,w*.6,d-1);br(x2,y2,a-.5-r()*.5,l*.62,w*.6,d-1);}};
      for(let i=0;i<5;i++)br(128,128,i*1.2566+.3,34,6,3);}
    else{const wn=k==='pinew';/* v=0 at the trunk (top of picture), v=1 at the tips */const G=c.createLinearGradient(0,0,0,N);G.addColorStop(0,'rgb(70,84,70)');G.addColorStop(.6,'rgb(128,150,124)');G.addColorStop(1,'rgb(150,170,140)');c.fillStyle=G;c.fillRect(0,0,N,N*.6);
      for(let i=0;i<1500;i++){const y=r()*N*.8,x=r()*N,l=26+r()*34,v=.3+(y/N)*.62+(r()-.5)*.24;for(const o of[0,-N,N]){c.strokeStyle=g(v);c.lineWidth=1.8+r()*1.6;c.beginPath();c.moveTo(x+o,y);c.lineTo(x+o+(r()-.5)*20,Math.min(N-2-(Math.sin(x*.147)*.5+.5)*26-r()*14,y+l));c.stroke();}}
      if(wn)for(let i=0;i<620;i++){const y=Math.pow(r(),.6)*N*.86,x=r()*N;c.fillStyle='rgba(248,251,255,'+(.6+r()*.4)+')';c.beginPath();c.ellipse(x,y,4+r()*9,3+r()*6,0,0,7);c.fill();}}});
  t.wrapS=THREE.RepeatWrapping;t.wrapT=k==='leaf'||k==='twig'?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.anisotropy=4;return FLT[k]=t;}
/* geometry kit: quads and triangles with their own normals, plus aF = [shade, how much the wind moves it] */
function flKit(){const P=[],N=[],U=[],F=[],I=[];return {P,N,U,F,I,v(p,n,u,f){P.push(...p);N.push(...n);U.push(...u);F.push(...f);return P.length/3-1;},geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('aF',new THREE.Float32BufferAttribute(F,2));g.setIndex(I);g.computeBoundingSphere();return g;}};}
function flCrown(R,q){q=q==null?1:q;const key='c'+R+'_'+q;if(FLG[key])return FLG[key];const k=flKit(),r=flRng(91),n=[16,34,64][q],sh=(y,d)=>(.62+.3*(y*.5+.5))*(.62+.42*d);
  /* the core: an uneven ball, darker, so you never see through the tree */
  {const g=new THREE.IcosahedronGeometry(1,q>1?2:1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=.7+.1*Math.sin(x*5+1)*Math.sin(y*6)*Math.sin(z*5+2);k.I.push(k.v([x*d*R,y*d*R*.92,z*d*R],[x,y,z],[.88+(Math.abs(Math.sin(x*9+z*4)))*.1,.02+Math.abs(Math.sin(y*8+x*3))*.1],[sh(y,.35),.15]));}}
  const up=new V3(),a=new V3(),b=new V3(),d=new V3(),c=new V3();
  for(let i=0;i<n;i++){const y=1-(i+.5)/n*1.86,an=i*2.39996+r()*.4,s=Math.sqrt(Math.max(0,1-y*y));d.set(Math.cos(an)*s,y,Math.sin(an)*s);c.copy(d).multiplyScalar(R*(.7+r()*.12));c.y*=.92;
    /* a card tipped away from the radius, so some face you and some catch the edge */
    up.set(r()-.5,r()-.5,r()-.5).normalize();b.copy(d).addScaledVector(up,.75).normalize();a.crossVectors(b,up.set(r()-.5,.6,r()-.5)).normalize();up.crossVectors(a,b);const h=R*([.62,.5,.4][q])*(.85+r()*.35);
    const id=[[-1,-1],[1,-1],[1,1],[-1,1]].map(e=>{const p=[c.x+(a.x*e[0]+up.x*e[1])*h,c.y+(a.y*e[0]+up.y*e[1])*h,c.z+(a.z*e[0]+up.z*e[1])*h],l=Math.hypot(...p),m=[p[0]/l*.8+d.x*.2,p[1]/l*.8+d.y*.2+.12,p[2]/l*.8+d.z*.2];return k.v(p,m,[(e[0]*.5+.5)*.86,(e[1]*.5+.5)*.86+.14],[sh(p[1]/R,Math.min(1.1,l/R)),1]);});k.I.push(id[0],id[1],id[2],id[0],id[2],id[3]);}
  return FLG[key]=k.geo();}
function flPine(rad,h,q){q=q==null?1:q;const key='p'+rad+'_'+h+'_'+q;if(FLG[key])return FLG[key];const k=flKit(),r=flRng(37),T=[4,7,10][q],S=[7,10,14][q];
  for(let t=0;t<T;t++){const u=t/T,y1=h*(-.5+Math.pow(u,.92)*.9)+h*(q?.2:.3),y0=h*(-.5+Math.pow(u,.92)*.9),R=rad*Math.pow(1-u,.85)*(1+(t%2)*.08)*1.08,ph=t*1.7,ids=[];
    for(let i=0;i<=S;i++){const a=i/S*6.2832+ph,j=(i%2?1:.86)*(1+.1*Math.sin((i%S)*3.1+t)),c=Math.cos(a),s=Math.sin(a),dr=(i%2?-.035:.01)*h;const top=Math.min(h*.5,y1);
      ids.push([k.v([c*R*.06,top,s*R*.06],[c*.6,.8,s*.6],[i/S*3+t*.31,.985],[.55+u*.2,u*.4]),k.v([c*R*.62*j,y0+(top-y0)*.36,s*R*.62*j],[c*.8,.6,s*.8],[i/S*3+t*.31,.45],[.8+u*.2,.3+u*.6]),k.v([c*R*j,y0+dr,s*R*j],[c*.92,.4,s*.92],[i/S*3+t*.31,.01],[1+u*.15,.7+u*.7])]);}
    for(let i=0;i<S;i++)for(let e=0;e<2;e++){const A=ids[i][e],B=ids[i+1][e],C2=ids[i+1][e+1],D=ids[i][e+1];k.I.push(A,B,C2,A,C2,D);}}
  return FLG[key]=k.geo();}
function flPatch(m,depth){m.onBeforeCompile=s=>{s.uniforms.flT=FLU.t;s.uniforms.flA=FLU.a;
    s.vertexShader='attribute vec2 aF;uniform float flT,flA;varying float vFl;\n'+s.vertexShader;
    const turn='vec3 flO=modelMatrix[3].xyz;\n#ifdef USE_INSTANCING\nflO+=instanceMatrix[3].xyz;\n#endif\nfloat flR=fract(sin(dot(flO.xz,vec2(12.98,78.2)))*437.5)*6.2832,flC=cos(flR),flSn=sin(flR);mat2 flM=mat2(flC,flSn,-flSn,flC);\n';
    if(!depth)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+turn+'objectNormal.xz=flM*objectNormal.xz;');
    s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(depth?turn:'')+'transformed.xz=flM*transformed.xz;vFl=aF.x;{float w=flT+flO.x*.13+flO.z*.17;transformed.xz+=vec2(sin(w*1.3+position.y),cos(w*1.05+position.x))*aF.y*flA*(abs(position.x)+abs(position.y)+abs(position.z))*.014;}');
    if(!depth)s.fragmentShader='varying float vFl;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=vFl*1.28;').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;if(dot(normal,normalize(vViewPosition))<0.)normal=normalize(normal+normalize(vViewPosition)*.6);').replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse+=diffuseColor.rgb*.05;');};
  m.customProgramCacheKey=()=>'fl'+(depth?1:0);return m;}
function flMat(k,o){flTex(k);const m=flPatch(new THREE.MeshStandardMaterial(Object.assign({color:0xffffff,roughness:.92,metalness:0,envMapIntensity:.7},o||{},{map:FLT[k],alphaTest:.42,side:THREE.DoubleSide,flatShading:false})));
  if(o&&typeof o.color==='string')m.color=C(o.color);m.userData.fl=k;m.flD=flPatch(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:FLT[k],alphaTest:.42,side:THREE.DoubleSide}),true);FLM[k].push(m);if(FLS==='winter')flSwap(m,k,'winter');return m;}
/* a material that keeps one season's picture whatever the rest of the world does */
function flFix(m,S){m.userData.flOwn=true;flSwap(m,m.userData.fl,S||'summer');return m;}
const flLeaf=o=>flMat('leaf',o),flNeedle=o=>flMat('pine',o);
function flSwap(m,k,S){const t=flTex(S==='winter'?(k==='leaf'?'twig':'pinew'):k);m.map=t;m.flD.map=t;}
function flSeason(S){S=S==='winter'?'winter':'summer';if(S===FLS)return;FLS=S;for(const k in FLM)FLM[k].forEach(m=>{if(!m.userData.flOwn)flSwap(m,k,S);});}
/* leaf shadows use the leaf picture too (the shadow material travels with the leaf material) */
Object.defineProperty(THREE.Mesh.prototype,'customDepthMaterial',{configurable:true,get(){return this._cdm||(this.material&&this.material.flD)||undefined;},set(v){this._cdm=v;}});
/* a few trees at once: L = [[x,y,z,R,colour],...] crowns only (the trunks are built by the place) */
function flGrove(par,L,o){const m=new THREE.InstancedMesh(flCrown(1,o&&o.q!=null?o.q:2),flLeaf(),Math.max(1,L.length)),d=new THREE.Object3D();L.forEach((q,i)=>{d.position.set(q[0],q[1],q[2]);d.scale.set(q[3],q[3]*(q[5]||.9),q[3]);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,C(q[4]||'#4d8a3c'));});m.count=L.length;m.castShadow=!(o&&o.ns);if(par)par.add(m);return m;}

/* ---------- cars: a body lofted along its length from real proportions (+z is the nose, wheels on y=0) ---------- */
function flCarBits(kind){kind=kind||'sedan';if(FLG['car'+kind])return FLG['car'+kind];
  const lo=kind==='lo',van=kind==='van',L=van?2.5:2.25,WB=van?1.55:1.38,W=van?.98:.93,S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
  const belt=z=>(van?1.08:.9)-.16*S(L*.35,L,z)-.05*S(-L*.7,-L,z),top=van?(z=>z>1.75?belt(z):z>.75?1.08+.74*S(1.75,.75,z)-.02:z>-2.1?1.82-.05*S(0,-2.1,z):1.77-.62*S(-2.1,-2.5,z)):(z=>z>1.12?belt(z):z>.2?.9+.53*S(1.12,.15,z):z>-.75?1.43:z>-1.62?1.43-.47*S(-.75,-1.62,z):belt(z)+.02);
  const wid=z=>W*(1-.24*Math.pow(Math.max(0,Math.abs(z)-L*.66)/(L*.34),2.2)),arch=z=>{let y=.2;[WB,-WB].forEach(c=>{const d=z-c;if(Math.abs(d)<.41)y=Math.max(y,.33+Math.sqrt(.1681-d*d));});return y;};
  const zs=[];for(let i=0,n=lo?8:26;i<=n;i++)zs.push(-L+i/n*2*L);[WB,-WB].forEach(c=>(lo?[-.41,-.2,.2,.41]:[-.41,-.3,-.15,.15,.3,.41]).forEach(d=>zs.push(c+d)));if(!van)zs.push(1.12,.2,-.75,-1.62,-.2,-.26);else zs.push(1.75,.75,.7,-.55,-.61,-1.65,-1.71);zs.sort((a,b)=>a-b);
  const ring=z=>{const w=wid(z),b=belt(z),t=Math.max(top(z),b+.012),g=t-b,yb=arch(z),in1=w-.05-g*.3;return [[w*.9,yb],[w*.985,Math.max(yb+.02,.42)],[w,Math.max(yb+.03,Math.min(.6,b-.14))],[w*.985,b-.04],[w*.95,b],[Math.min(w*.93,in1+.04),b+g*.86],[in1-.08,t-.01],[in1*.45,t+.012],[0,t+.018]];};
  const G={paint:[],glass:[],trim:[],hub:[],lamp:[],tail:[]},tri=(k,a,b,c)=>G[k].push(...a,...b,...c),R=zs.map(ring);
  for(let i=0;i<zs.length-1;i++){const z0=zs[i],z1=zs[i+1],zm=(z0+z1)/2;if(z1-z0<1e-4)continue;const g=top(zm)-belt(zm),slope=Math.abs(top(z1)-top(z0))/(z1-z0);
    for(let j=0;j<8;j++)for(const s of[1,-1]){const A=[s*R[i][j][0],R[i][j][1],z0],B=[s*R[i+1][j][0],R[i+1][j][1],z1],D=[s*R[i][j+1][0],R[i][j+1][1],z0],E=[s*R[i+1][j+1][0],R[i+1][j+1][1],z1];
      const pil=van?(Math.abs(zm-.72)<.04||Math.abs(zm+.58)<.04||Math.abs(zm+1.68)<.04):Math.abs(zm+.23)<.04;
      const kk=j===4&&g>.2&&!pil?'glass':j>=5&&g>.06&&slope>.35&&j>=6?'glass':j===0?'trim':'paint';
      if(s>0){tri(kk,A,D,B);tri(kk,B,D,E);}else{tri(kk,A,B,D);tri(kk,B,E,D);}}}
  /* ends */[[0,-1],[zs.length-1,1]].forEach(e=>{const q=R[e[0]],z=zs[e[0]],pts=q.map(p=>[p[0],p[1],z]).concat(q.slice().reverse().map(p=>[-p[0],p[1],z]));const c=[0,.5,z];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];if(e[1]>0)tri('paint',c,a,b);else tri('paint',c,b,a);}});
  const add=(k,g,x,y,z,sx,sy,sz,rz,ry)=>{const m=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,rz||0)),new V3(sx,sy,sz));const q=(g.index?g.toNonIndexed():g.clone()).applyMatrix4(m);G[k].push(...q.attributes.position.array);};
  const bx=new THREE.BoxGeometry(1,1,1),cy=new THREE.CylinderGeometry(1,1,1,lo?9:16),sp=new THREE.SphereGeometry(1,lo?6:10,lo?4:7),wl=[];
  [[W-.13,WB],[-W+.13,WB],[W-.13,-WB],[-W+.13,-WB]].forEach(p=>{wl.push([p[0],p[1]]);add('trim',cy,p[0],.33,p[1],.33,.23,.33,Math.PI/2);add('hub',cy,p[0]+Math.sign(p[0])*.012,.33,p[1],.21,.23,.21,Math.PI/2);if(!lo)for(let i=0;i<5;i++){const a=i*1.2566;add('trim',bx,p[0]+Math.sign(p[0])*.128,.33+Math.cos(a)*.125,p[1]+Math.sin(a)*.125,.006,.06,.06);}});
  add('trim',bx,0,.3,0,W*1.7,.18,L*1.55);add('trim',bx,0,.5,L-.02,W*.95,.16,.08);add('hub',bx,0,.5,L+.022,.34,.1,.01);add('hub',bx,0,.62,-L-.005,.34,.1,.03);add('trim',bx,0,.36,L-.05,W*1.3,.1,.14);add('trim',bx,0,.36,-L+.05,W*1.3,.1,.14);
  [1,-1].forEach(s=>{add('lamp',sp,s*W*.63,belt(L)-.13,L-.075,.17,.075,.12);add('tail',sp,s*W*.68,belt(-L)-.14,-L+.07,.14,.1,.11);add('paint',sp,s*(W+.06),belt(.75)+.1,van?1.0:.62,.1,.075,.06);add('trim',bx,s*(W+.004),belt(0)-.13,-.05,.02,.022,.13);add('trim',bx,s*(W+.004),belt(0)-.13,-.95,.02,.022,.13);});
  const out={wheels:wl,L};for(const k in G){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G[k],3));flSmooth(g,k==='paint'||k==='glass'?.72:.8);g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(G[k].length/3*2),2));out[k]=g;}
  return FLG['car'+kind]=out;}
/* soft normals, but keep the creases sharper than the limit */
function flSmooth(g,lim){const p=g.attributes.position,n=p.count,F=[],by=new Map(),a=new V3(),b=new V3(),c=new V3();for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);b.sub(a);c.sub(a);F.push(b.clone().cross(c));}
  const K=i=>Math.round(p.getX(i)*500)+'_'+Math.round(p.getY(i)*500)+'_'+Math.round(p.getZ(i)*500),U=F.map(f=>f.clone().normalize());for(let i=0;i<n;i++){const k=K(i);(by.get(k)||by.set(k,[]).get(k)).push(i/3|0);}
  const N=new Float32Array(n*3);for(let i=0;i<n;i++){const f=i/3|0;a.set(0,0,0);by.get(K(i)).forEach(q=>{if(U[q].dot(U[f])>lim)a.add(F[q]);});if(a.lengthSq()<1e-14)a.copy(U[f]);a.normalize();N.set([a.x,a.y,a.z],i*3);}g.setAttribute('normal',new THREE.BufferAttribute(N,3));return g;}
const FLCD=[['glass','#141c24'],['trim','#141518'],['hub','#80868e'],['lamp','#f4f6f4'],['tail','#a81812']];
/* the parts that are not paint, in one vertex-coloured geometry (for instancing and single draws) */
function flCarDark(kind,noW){const key='cd'+(kind||'')+(noW?1:0);if(FLG[key])return FLG[key];const B=flCarBits(kind),P=[],N=[],K=[];FLCD.forEach(q=>{const g=B[q[0]],c=C(q[1]);P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)K.push(c.r,c.g,c.b);});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.computeBoundingSphere();return FLG[key]=g;}
const flPaint=o=>new THREE.MeshPhysicalMaterial(Object.assign({envMap:typeof ENV!=='undefined'?ENV:null,roughness:.38,metalness:.25,clearcoat:PHONE?0:.9,clearcoatRoughness:.06,envMapIntensity:1},o||{}));
let FLDM=null;const flDarkM=()=>{if(!FLDM){FLDM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.16,metalness:.55,envMapIntensity:1.5,envMap:ENV});FLDM.userData.snSkip=true;}return FLDM;};
const FLPC={};function flCar(col,kind){const g=new THREE.Group(),B=flCarBits(kind),m=FLPC[col]||(FLPC[col]=flPaint({color:C(col)}));m.userData.snSkip=true;const a=new THREE.Mesh(B.paint,m),b=new THREE.Mesh(flCarDark(kind),flDarkM());a.castShadow=b.castShadow=a.receiveShadow=true;g.add(a,b);return g;}
/* for the vertex-colour "bags" some places are baked from */
function flCarPut(put,bag,col,x,y,z,ry,s,kind){const B=flCarBits(kind);s=s||1;[['paint',col],...FLCD].forEach(q=>put(bag,B[q[0]],q[1],x,y,z,s,s,s,0,ry||0,0));}

/* ---------- building fronts: brick courses, deep windows with frames, sills, curtains and a bit of sky in the glass ----------
   flFacade(colour,{w,h: windows across and up in one picture, kind:'brick'|'stone'|'glass', lit}) gives a repeating picture */
function flShade(h,k){const n=parseInt(h.slice(1),16);return 'rgb('+[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,v*k))|0).join(',')+')';}
function flFacade(col,o){o=o||{};const nw=o.w||4,nh=o.h||4,W=512,H=512,r=flRng(1+parseInt(col.slice(1),16)%9973),cw=W/nw,ch=H/nh,gl=o.kind==='glass';
  const t=cvs(W,H,(c)=>{c.fillStyle=col;c.fillRect(0,0,W,H);
    if(!gl){const bh=o.kind==='stone'?32:8,bw=o.kind==='stone'?64:22;for(let y=0;y<H;y+=bh)for(let x=-(y/bh%2)*bw/2;x<W;x+=bw){c.fillStyle=flShade(col,.82+r()*.34);c.fillRect(x+.8,y+.8,bw-1.4,bh-1.4);}
      c.fillStyle='rgba(30,24,20,.07)';for(let i=0;i<70;i++)c.fillRect(r()*W,r()*H,3+r()*12,20+r()*90);}
    for(let j=0;j<nh;j++)for(let i=0;i<nw;i++){const x=i*cw+cw*(gl?.03:.24),y=j*ch+ch*(gl?.04:.2),w=cw*(gl?.94:.52),h=ch*(gl?.8:.58);
      if(!gl){c.fillStyle='rgba(20,14,12,.35)';c.fillRect(x-5,y+h+6,w+10,7);c.fillStyle=o.trim||'#ddd6c6';c.fillRect(x-7,y-11,w+14,10);c.fillRect(x-7,y+h+1,w+14,7);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x-7,y+h+1,w+14,1.5);c.fillStyle='#efeade';c.fillRect(x-3,y-2,w+6,h+4);}
      const lit=o.lit&&r()<.5,G=c.createLinearGradient(x,y,x+w*.4,y+h);if(lit){G.addColorStop(0,'#ffe3a0');G.addColorStop(1,'#f0b45c');}else{const b=.75+r()*.6;G.addColorStop(0,flShade('#7f9db8',b));G.addColorStop(.45,flShade('#3c5268',b));G.addColorStop(1,flShade('#1b2732',b));}c.fillStyle=G;c.fillRect(x,y,w,h);
      if(!gl&&r()<.6){c.fillStyle='rgba(240,234,220,.5)';const q=w*(.16+r()*.14);c.fillRect(x,y,q,h);c.fillRect(x+w-q,y,q,h);}if(!gl&&r()<.35){c.fillStyle='rgba(232,224,204,.75)';c.fillRect(x,y,w,h*(.2+r()*.35));}
      const sh=c.createLinearGradient(0,y,0,y+h*.22);sh.addColorStop(0,'rgba(0,0,0,.55)');sh.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=sh;c.fillRect(x,y,w,h*.22);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x,y,gl?1:4,h);
      c.fillStyle=gl?'#8d979f':'#ece7da';c.fillRect(x+w/2-1.5,y,gl?1.5:3,h);if(!gl)c.fillRect(x,y+h/2-2,w,4);}});
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
/* painted or bare boards, laid flat (clapboard) or upright (barn) */
function flBoards(col,up){const r=flRng(13+col.charCodeAt(2));const t=cvs(512,512,(c)=>{if(up){c.translate(512,0);c.rotate(Math.PI/2);}for(let y=0;y<16;y++){const b=.86+r()*.24;c.fillStyle=flShade(col,b);c.fillRect(0,y*32,512,32);for(let i=0;i<14;i++){c.strokeStyle=r()<.5?'rgba(0,0,0,.09)':'rgba(255,255,255,.07)';c.lineWidth=1;const q=y*32+r()*32;c.beginPath();c.moveTo(0,q);c.bezierCurveTo(170,q+(r()-.5)*7,340,q+(r()-.5)*7,512,q);c.stroke();}c.fillStyle='rgba(0,0,0,.42)';c.fillRect(0,y*32+29.5,512,2.5);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(0,y*32,512,1.5);}});t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
/* a road or pavement picture: asphalt with stones in it, or slabs */
const FLGR={};function flGround(k){if(FLGR[k])return FLGR[k];const r=flRng(k==='road'?5:9);const t=cvs(512,512,(c)=>{const b=k==='road'?'#5a5955':k==='grass'?'#5f8c42':'#a9a59c';c.fillStyle=b;c.fillRect(0,0,512,512);
    if(k==='slab')for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.fillStyle=flShade(b,.93+r()*.13);c.fillRect(x*128+1.5,y*128+1.5,125,125);}
    for(let i=0;i<(k==='grass'?9000:7000);i++){const q=k==='grass'?.72+r()*.55:.8+r()*.42;c.fillStyle=flShade(b,q);const x=r()*512,y=r()*512;if(k==='grass')c.fillRect(x,y,1.3,3+r()*4);else c.fillRect(x,y,1+r()*2,1+r()*2);}
    if(k==='road'){c.strokeStyle='rgba(30,30,32,.35)';for(let i=0;i<7;i++){c.lineWidth=1+r();c.beginPath();let x=r()*512,y=r()*512;c.moveTo(x,y);for(let j=0;j<8;j++){x+=(r()-.5)*70;y+=(r()-.5)*70;c.lineTo(x,y);}c.stroke();}}});
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return FLGR[k]=t;}
/* give flat ground a picture measured in metres, whatever its shape (uv from the position) */
function flPave(g,m){const p=g.attributes.position,n=p.count,u=new Float32Array(n*2);let ax=0,ay=2;g.computeBoundingBox();const b=g.boundingBox;if(b.max.y-b.min.y>1&&b.max.z-b.min.z<1){ay=1;}for(let i=0;i<n;i++){u[i*2]=p.array[i*3+ax]/m;u[i*2+1]=p.array[i*3+ay]/m;}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g;}

/* ---------- train passengers: real proportions from soft shapes, baked with the carriage (they never move but for a wave) ----------
   I(colour) gives the carriage's own paint; sets hL, hR (forearms), hip, hy like the block people they replace */
const FLP={};
function flLathe(key,rows,seg){/* rows: [y, rx, rz, z] from top to bottom */if(FLP[key])return FLP[key];const k=[],ix=[],S=seg||10;rows.forEach(r=>{for(let i=0;i<=S;i++){const a=i/S*6.2832;k.push(Math.sin(a)*r[1],r[0],Math.cos(a)*r[2]+(r[3]||0));}});for(let j=0;j<rows.length-1;j++)for(let i=0;i<S;i++){const a=j*(S+1)+i,b=a+S+1;ix.push(a,b,a+1,a+1,b,b+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(k,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(k.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();const n=g.attributes.normal;for(let j=0;j<rows.length;j++){const a=j*(S+1),b=a+S,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l);}return FLP[key]=g;}
function flSoft(g,I,grp,o,put){const add=(geo,m,x,y,z,p,sx,sy,sz,rx,ry,rz)=>{const q=new THREE.Mesh(geo.clone(),m);q.position.set(x,y,z);q.scale.set(sx||1,sy||sx||1,sz||sx||1);q.rotation.set(rx||0,ry||0,rz||0);p.add(q);return q;};
  const dk=(h,k)=>I('#'+[1,3,5].map(i=>Math.max(0,Math.min(255,parseInt(h.slice(i,i+2),16)*k|0)).toString(16).padStart(2,'0')).join(''));
  const skC=o.skin||'#f0c9a4',shC=o.shirt||'#3f6ea8',paC=o.pants||'#2b3040',haC=o.hair===0?0:(o.hair||'#4a3321'),sk=I(skC),sh=I(shC),pa=I(paC),so=I(o.shoe||'#1c1c1e'),sit=o.sit||0,hip=sit?sit+.06:.82,hy=hip+.78;
  const LIMB=flLathe('limb',[[.03,.3,.3],[.02,.8,.8],[0,1,1],[-.35,1.06,1.06],[-.75,.9,.9],[-1,.78,.78],[-1.03,.5,.5]],9),SHOE=flLathe('shoe',[[.5,.45,.4,-.1],[.4,.8,.62,-.1],[.05,.95,1,.06],[-.35,1,1.12,.06],[-.5,1,1.1,.06],[-.5,.01,.01]],10),
    TOR=flLathe('tor',[[.575,.05,.05,-.01],[.57,.075,.07,-.012],[.545,.12,.085,-.012],[.52,.18,.105,-.008],[.47,.215,.122,0],[.36,.21,.138,.006],[.2,.178,.12,.004],[.08,.185,.125,0],[0,.195,.135,0],[-.06,.18,.13,0],[-.09,.05,.05,0]],14),
    HD=flLathe('hd',[[.165,.01,.01],[.155,.06,.07],[.12,.108,.125],[.06,.132,.15],[0,.134,.152],[-.05,.124,.145,.004],[-.1,.098,.12,.012],[-.14,.06,.08,.022],[-.155,.01,.01,.02]],14),
    HR=flLathe('hr',[[.182,.01,.01,-.012],[.17,.075,.085,-.012],[.13,.128,.142,-.014],[.07,.15,.15,-.024],[.02,.15,.128,-.05],[-.05,.14,.095,-.08],[-.1,.115,.06,-.1],[-.12,.02,.02,-.1]],14),HAND=flLathe('hand',[[.04,.026,.028],[0,.032,.042],[-.05,.026,.045],[-.09,.014,.03],[-.1,.004,.01]],8),SP=FLP.sp||(FLP.sp=new THREE.SphereGeometry(1,8,6));
  [1,-1].forEach(s=>{const c=o.dress&&sit?skC:paC,m=I(c);
    if(sit){add(LIMB,pa,s*.1,sit+.085,.0,g,.088,.46,.088,-Math.PI/2);add(LIMB,m,s*.1,sit+.06,.43,g,.068,sit-.02,.068);add(SHOE,so,s*.1,.045,.47,g,.052,.09,.115);}
    else{add(LIMB,pa,s*.1,hip-.01,0,g,.093,.4,.1);add(LIMB,m,s*.1,.42,0,g,.074,.37,.08);add(SHOE,so,s*.1,.045,.045,g,.055,.09,.125);}
    const a=o[s>0?'aL':'aR']||[0,0,0],A=grp(g,s*.225,hip+.49,0);A.rotation.set(a[0]||0,0,s*((a[2]||0)+.07));add(SP,sh,0,-.012,0,A,.064,.066,.066);add(LIMB,sh,0,0,0,A,.057,.3,.057);const E=grp(A,0,-.3,0);E.rotation.x=(a[1]||0)-.08;const bare=o.bare;add(LIMB,bare?sk:sh,0,0,0,E,.048,.25,.048);if(!bare)add(LIMB,dk(shC,.8),0,-.235,0,E,.043,.02,.043);add(HAND,o.glove?I(o.glove):sk,0,-.28,0,E,1.1);add(SP,o.glove?I(o.glove):sk,-s*.012,-.285,.045,E,.013,.034,.014);if(o.wave===(s>0?'L':'R')){A.userData.dyn=true;g.userData.arm=A;}g.userData[s>0?'hL':'hR']=E;});
  add(TOR,sh,0,hip,0,g);add(flLathe('nk',[[.1,.052,.054],[.05,.05,.052],[0,.058,.06]],9),sk,0,hip+.55,.0,g);if(!o.dress)add(flLathe('blt',[[.03,.186,.127],[0,.19,.131]],14),dk(paC,.6),0,hip+.0,0,g);
  add(flLathe('col',[[.03,.062,.064],[.032,.074,.076],[0,.088,.082],[-.012,.06,.06]],10),dk(shC,1.12),0,hip+.555,0,g);
  if(o.dress){const d=I(o.dress);if(sit)add(flLathe('ds',[[0,.18,.14],[-.1,.24,.32,.18],[-.2,.25,.34,.2],[-.21,.2,.28,.2]],14),d,0,sit+.24,0,g);else add(flLathe('dr',[[.08,.17,.12],[-.1,.23,.18],[-.35,.29,.25],[-.56,.33,.29],[-.56,.28,.24]],14),d,0,hip,0,g);}
  if(o.vest)add(flLathe('vs',[[.53,.15,.1],[.47,.219,.128],[.36,.214,.143],[.2,.183,.125],[.06,.192,.132]],14),I(o.vest),0,hip,0,g);
  if(o.apron)box(.34,.62,.02,I(o.apron),0,hip+.06,.142,g);if(o.tie){box(.045,.045,.025,I(o.tie),0,hip+.5,.11,g);box(.055,.27,.015,I(o.tie),0,hip+.34,.138,g).rotation.x=-.03;}if(o.btn)[.12,.24,.36].forEach(q=>add(SP,I(o.btn),0,hip+q,.137,g,.014,.014,.008));if(o.badge)box(.08,.055,.012,I(o.badge),.1,hip+.41,.128,g);
  /* the head */const hd=grp(g,0,hy,0);hd.rotation.set(o.nod||0,0,o.tilt||0);add(HD,sk,0,0,0,hd);add(SP,dk(skC,.96),0,-.022,.152,hd,.017,.024,.02);[1,-1].forEach(s=>{add(SP,dk(skC,.93),s*.133,-.01,-.005,hd,.012,.032,.022);
      if(o.shut)add(SP,dk(skC,.5),s*.05,.012,.139,hd,.026,.005,.01);else{add(SP,I('#f6f3ee'),s*.05,.014,.131,hd,.024,.015,.014);add(SP,I(['#3f2a1a','#35506a','#40583a'][(parseInt(skC.slice(3,5),16)+parseInt(shC.slice(1,3),16))%3]),s*.05,.014,.1425,hd,.0125,.0125,.006);add(SP,I('#0c0c0e'),s*.05,.014,.1475,hd,.006,.006,.003);}
      add(SP,haC?dk(haC,.8):dk(skC,.6),s*.052,.05,.134,hd,.03,.006,.012,0,0,-s*.12);});
  add(SP,I('#a9544c'),0,-.077,.131,hd,.034,o.shut?.006:.009,.012);
  if(o.glasses)[1,-1].forEach(s=>add(FLP.gt||(FLP.gt=new THREE.TorusGeometry(.03,.004,4,12)),I('#222222'),s*.05,.014,.155,hd));
  if(haC){const h=I(haC);add(HR,h,0,.012,0,hd);if(!o.hat)for(let i=0;i<5;i++)add(SP,i%2?dk(haC,1.15):h,-.07+i*.035,.112-Math.abs(i-2)*.008,.105-Math.abs(i-2)*.012,hd,.03,.022,.03);if(o.long)add(flLathe('lg',[[.06,.12,.05],[0,.15,.075],[-.14,.155,.065],[-.27,.12,.045],[-.28,.02,.01]],12),h,0,-.03,-.085,hd);if(o.bun)add(SP,h,0,.115,-.145,hd,.062);}
  g.userData.hy=hy;g.userData.hip=hip;return hd;}
/* unit shapes for crowds (drop-ins for a cylinder: 1 tall, radius 1, centred): a limb with soft ends and a chest with shoulders */
const flLimbU=s=>flLathe('lu'+s,[[.52,.3,.3],[.5,.72,.72],[.44,1,1],[.15,1.04,1.04],[-.2,.93,.93],[-.44,.8,.8],[-.5,.62,.62],[-.52,.2,.2]],s||7),
  flTorsoU=s=>flLathe('tu'+s,[[.56,.24,.36],[.53,.42,.55],[.46,.98,.82],[.34,1.1,1.02],[.05,.94,1.06],[-.2,.84,.95],[-.42,.92,1],[-.5,.9,.98],[-.52,.3,.3]],s||9);
/* a head with a face to it: skin, hair (dark, tinted with the skin in one-colour crowds), eyes, ears, mouth */
function flHeadPut(put,b,x,y,z,r,skin,hair,face){put(b,flLathe('hu',[[1.1,.05,.05],[.98,.5,.55],[.55,.92,1.02],[0,.9,1.02],[-.45,.78,.93,.05],[-.85,.45,.6,.12],[-1.02,.05,.05,.12]],9),skin,x,y,z,r,r,r);if(hair)put(b,flLathe('hh',[[1.2,.05,.05,-.08],[1.06,.6,.66,-.1],[.6,1.02,1.08,-.14],[.1,1.04,.88,-.34],[-.5,.9,.55,-.55],[-.7,.2,.1,-.6]],9),hair,x,y,z,r,r,r);
  if(face){const sp=FLP.s6||(FLP.s6=new THREE.SphereGeometry(1,6,4));[-1,1].forEach(k=>{put(b,sp,'#26201c',x+k*r*.35,y+r*.08,z+r*.93,r*.1,r*.12,r*.07);});put(b,sp,'#a0564c',x,y-r*.48,z+r*.9,r*.24,r*.06,r*.08);put(b,sp,skin,x,y-r*.14,z+r*1.02,r*.12,r*.17,r*.13);}}
/* the same limb for big crowds seen from afar: 30 triangles */
const flLimbC=s=>flLathe('lc'+s,[[.52,.3,.3],[.46,1,1],[-.5,.74,.74],[-.52,.2,.2]],s||5);
/* standing or sitting onlookers, all in one mesh: L = [{x,y,z,ry,...the options of flSoft}] */
const FLFM={};function flFolk(par,L){const g=new THREE.Group(),I=c=>FLFM[c]||(FLFM[c]=new THREE.MeshBasicMaterial({color:C(c)})),grp=(p,x,y,z,ry)=>{const q=new THREE.Group();q.position.set(x||0,y||0,z||0);q.rotation.y=ry||0;p.add(q);return q;};
  L.forEach(o=>{const m=grp(g,o.x,o.y,o.z,o.ry);m.scale.setScalar(o.k||1);const hd=flSoft(m,I,grp,o);if(o.cap){const q=new THREE.Mesh(flLathe('fc',[[.2,.02,.02],[.18,.11,.12],[.1,.152,.165],[.07,.154,.168],[.07,.01,.01]],12).clone(),I(o.cap));hd.add(q);box(.2,.012,.13,I(o.cap),0,.075,.19,hd);}});
  g.updateMatrixWorld(true);const P=[],N=[],K=[],n3=new THREE.Matrix3(),v=new V3();g.traverse(o=>{if(!o.isMesh)return;const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=q.attributes.position,n=q.attributes.normal,c=o.material.color;n3.getNormalMatrix(o.matrixWorld);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(n3).normalize();N.push(v.x,v.y,v.z);K.push(c.r,c.g,c.b);}});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('color',new THREE.Float32BufferAttribute(K,3));const m=new THREE.Mesh(G,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}));m.castShadow=true;m.userData.snSkip=true;par.add(m);return m;}
/* a random passer-by */
function flSomeone(r,o){const p=a=>a[(r()*a.length)|0],w=r()<.5;return Object.assign({shirt:p(['#b5452b','#27578f','#2f7a4a','#c79a1c','#6d3a86','#b65a85','#3b4a6b','#e8e4da','#1f6f8a','#7a9a3a']),pants:p(['#2b3040','#3a3a3a','#4a5a78','#5b4a3a']),skin:p(['#f0cfae','#e8bf9a','#c99772','#a8754f','#8d5e3f']),hair:p(['#1b1512','#3a2718','#6b4a2a','#b08a4a','#8a8f98','#7a2f1a']),long:w?1:0,k:.94+r()*.14,aL:[-.2+r()*.3,-.4*r(),0],aR:[-.2+r()*.3,-.6*r(),0],ry:r()*6.28},o||{});}
/* a street lamp and a bench for places that had a bare floor */
function flLamp(par,x,z,y,h){h=h||4;const ir=M('#23282c',{metalness:.6,roughness:.45});y=y||0;cyl(.05,.08,h,ir,x,y+h/2,z,par,10);cyl(.13,.16,.35,ir,x,y+.17,z,par,10);const l=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),new THREE.MeshStandardMaterial({color:C('#fff6e0'),emissive:C('#8a7a50'),roughness:.3}));l.position.set(x,y+h+.16,z);par.add(l);cyl(.05,.2,.1,ir,x,y+h+.36,z,par,12);}
function flBench(par,x,z,ry,y){const g=new THREE.Group();g.position.set(x,y||0,z);g.rotation.y=ry||0;par.add(g);const w=M('#7d5836',{roughness:.8}),ir=M('#25292c',{metalness:.6,roughness:.5});[-.75,.75].forEach(q=>{box(.05,.44,.46,ir,q,.22,0,g);box(.05,.46,.05,ir,q,.68,-.22,g);});for(let i=0;i<4;i++)box(1.8,.035,.1,w,0,.46,-.17+i*.115,g);for(let i=0;i<3;i++)box(1.8,.09,.035,w,0,.6+i*.12,-.24-i*.01,g);return g;}
