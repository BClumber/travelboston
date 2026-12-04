'use strict';
/* =====================================================================
   steam_world.js : the scenery for the Old-Time Train (mode 'steam').
   1950s America from Boston to Cleveland: track, telegraph line,
   stations, towns, farms, the Berkshire hills, the Erie Canal, Lake Erie,
   the steel mills, and every "thing to see" listed in OTSIGHT.
   One export: otBuildWorld(scene) -> {upd(dt,t,d)}.
   Local frame inside place(): +x = right of travel, -z = further along
   the line, +z = back toward Boston. A flat sign faces an oncoming train
   unless it is turned. Sign faces are single sided, so they can never
   read mirrored.
   ===================================================================== */
function otBuildWorld(s){
  let seed=19500;
  const R=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const rn=(a,b)=>a+R()*(b-a),pick=a=>a[(R()*a.length)|0],sgn=()=>R()<.5?-1:1,PI=Math.PI,TB=OTTB;
  /* big = buildings, ground, landmarks (merged in large cells). det = small props (merged in small cells, hidden when far).
     live = things that move. */
  const big=new THREE.Group(),mid=new THREE.Group(),det=new THREE.Group(),live=new THREE.Group();s.add(big,mid,det,live);live.userData.dyn=true;
  const at=(o,y)=>d=>otP(d,o,y),zEnd=OTEND+300;
  /* ---- one palette texture, so almost every painted box shares one material and merges into few draw calls ---- */
  const PN=16,pcv=document.createElement('canvas');pcv.width=pcv.height=PN*4;const pcx=pcv.getContext('2d'),pmap={};let pn=0;
  const ptex=new THREE.CanvasTexture(pcv);ptex.encoding=THREE.sRGBEncoding;ptex.magFilter=ptex.minFilter=THREE.NearestFilter;ptex.generateMipmaps=false;
  const puv=c=>{let q=pmap[c];if(!q){const i=Math.min(pn++,PN*PN-1);pcx.fillStyle=c;pcx.fillRect((i%PN)*4,((i/PN)|0)*4,4,4);q=pmap[c]=[((i%PN)+.5)/PN,1-(((i/PN)|0)+.5)/PN];ptex.needsUpdate=true;}return q;};
  const PM=new THREE.MeshStandardMaterial({map:ptex,roughness:.86}),PMD=new THREE.MeshStandardMaterial({map:ptex,roughness:.86,side:THREE.DoubleSide}),
    PX=new THREE.MeshStandardMaterial({map:ptex,roughness:.3,metalness:.55}),PG=new THREE.MeshBasicMaterial({map:ptex}),PGD=new THREE.MeshBasicMaterial({map:ptex,side:THREE.DoubleSide});
  const paint=(g,c)=>{const q=puv(c),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,q[0],q[1]);return g;};
  const pm=(g,c,x,y,z,par,mat)=>{const m=new THREE.Mesh(paint(g,c),mat||PM);m.position.set(x||0,y||0,z||0);if(par)par.add(m);return m;};
  const bx=(w,h,d,c,x,y,z,par,mat)=>pm(new THREE.BoxGeometry(w,h,d),c,x,y,z,par,mat);
  const cy=(rt,rb,h,c,x,y,z,par,seg,mat)=>pm(new THREE.CylinderGeometry(rt,rb,h,seg||8),c,x,y,z,par,mat);
  const sp=(r,c,x,y,z,par,mat)=>pm(new THREE.SphereGeometry(r,8,6),c,x,y,z,par,mat);
  const gb=(w,h,l,c,x,y,z,par,mat)=>pm(gable(w,h,l),c,x,y,z,par,mat);            /* ridge runs along z */
  const sub=(par,x,y,z,ry)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);g.rotation.y=ry||0;if(par)par.add(g);return g;};
  /* merge all the meshes of a group into one mesh per material (for things that move as one piece) */
  const fuse=g=>{g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(g.matrixWorld).invert(),by=new Map(),m4=new THREE.Matrix4(),n3=new THREE.Matrix3(),v=new V3(),kill=[];
    g.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const ge=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=ge.attributes.position,N=ge.attributes.normal,U=ge.attributes.uv;m4.multiplyMatrices(inv,o.matrixWorld);n3.getNormalMatrix(m4);
      let b=by.get(o.material);if(!b)by.set(o.material,b={p:[],n:[],u:[]});
      for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m4);b.p.push(v.x,v.y,v.z);if(N){v.fromBufferAttribute(N,i).applyMatrix3(n3).normalize();b.n.push(v.x,v.y,v.z);}else b.n.push(0,1,0);b.u.push(U?U.getX(i):0,U?U.getY(i):0);}kill.push(o);});
    kill.forEach(o=>{o.parent.remove(o);o.geometry.dispose();});
    by.forEach((b,mat)=>{const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));ge.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));ge.computeBoundingSphere();g.add(new THREE.Mesh(ge,mat));});return g;};
  /* place a group on the line */
  const place=(d,o,fn,par,y,rot)=>{const g=new THREE.Group();g.position.copy(otP(d,o,y||0));g.rotation.y=otYaw(d)+PI+(rot||0);(par||det).add(g);if(fn)fn(g);return g;};
  /* ---- things that are hidden when far away, and things that move ---- */
  const culls=[],anim=[];
  const cullAdd=(o,a,b,far,back)=>{culls.push({o,a,b,far:far||1500,back:back||far||1500});return o;};
  const dyn=(d,o,fn,y,rot,far)=>{const g=place(d,o,fn,live,y,rot);cullAdd(g,d,d,far||1300);return g;};
  const ani=(d,f,range)=>anim.push({d,f,r:range||900});
  /* ---- instanced scenery in chunks ---- */
  const chunks=(geo,mat,items,colored,far)=>{if(!items.length)return;const by=new Map();items.forEach(it=>{const k=Math.floor(it.d/600);(by.get(k)||by.set(k,[]).get(k)).push(it);});const dm=new THREE.Object3D(),col=new THREE.Color();
    by.forEach(list=>{const g=geo.clone(),m=new THREE.InstancedMesh(g,mat,list.length),c=new V3();let a=1e9,b=-1e9;list.forEach(it=>{c.add(it.p);a=Math.min(a,it.d);b=Math.max(b,it.d);});c.multiplyScalar(1/list.length);let r=0;
      list.forEach((it,i)=>{r=Math.max(r,it.p.distanceTo(c));dm.position.copy(it.p);dm.rotation.set(it.rx||0,it.ry||0,it.rz||0);dm.scale.set(it.sx||it.s||1,it.sy||it.s||1,it.sz||it.s||1);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);if(colored)m.setColorAt(i,col.set(it.c||'#ffffff').convertSRGBToLinear());});
      g.boundingSphere=new THREE.Sphere(c,r+60);m.frustumCulled=true;s.add(m);cullAdd(m,a,b,far||1800);});};
  const white=()=>new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9}),whiteF=()=>new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true});
  /* ---- textures ---- */
  const nzT=rep(cvs(128,128,(c,w,h)=>{c.fillStyle='#e9e9e9';c.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const k=200+Math.random()*55|0;c.fillStyle='rgb('+k+','+k+','+k+')';c.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*3,2);}}),5,1);
  const rowT=rep(cvs(64,64,(c,w,h)=>{c.fillStyle='#f2f2f2';c.fillRect(0,0,w,h);c.fillStyle='#c4c4c4';for(let x=0;x<w;x+=8)c.fillRect(x,0,3,h);}),12,1);
  /* ground colours are vertex colours on two shared materials (plain ground, and crops in rows) */
  const GV=new THREE.MeshStandardMaterial({map:nzT,roughness:1,side:THREE.DoubleSide,vertexColors:true}),CV=new THREE.MeshStandardMaterial({map:rowT,roughness:1,side:THREE.DoubleSide,vertexColors:true});
  const tint=(m,c)=>{const k=C(c),n=m.geometry.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=k.r;a[i*3+1]=k.g;a[i*3+2]=k.b;}m.geometry.setAttribute('color',new THREE.BufferAttribute(a,3));return m;};
  const vs=(fA,fB,a,b,c,step,vRep)=>tint(strip2(fA,fB,a,b,c.crop?CV:GV,step,vRep),c.crop||c);
  const over=(c,o,k)=>new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-(k||3),polygonOffsetUnits:-(k||3)},o||{}));
  const roadT=cvs(64,128,(c,w,h)=>{c.fillStyle='#55565a';c.fillRect(0,0,w,h);for(let i=0;i<500;i++){c.fillStyle='rgba(255,255,255,'+Math.random()*.07+')';c.fillRect(Math.random()*w,Math.random()*h,2,2);}c.fillStyle='#e9e4d2';c.fillRect(w/2-1.5,0,3,h*.5);c.fillStyle='#8a8478';c.fillRect(0,0,3,h);c.fillRect(w-3,0,3,h);});roadT.wrapS=roadT.wrapT=THREE.RepeatWrapping;
  const G={grass:'#6f9c49',grass2:'#62903f',woods:'#517c38',city:'#8b877f',yard:'#9a9388',walk:'#b9b4a8',dirt:'#a88c62',sand:'#e3d19c',tow:'#b9a074',cinder:'#6b635c',bank:'#6d7a45',
    road:new THREE.MeshStandardMaterial({map:roadT,roughness:.95,side:THREE.DoubleSide}),roadO:new THREE.MeshStandardMaterial({map:roadT,roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),
    water:waterHook(new THREE.MeshStandardMaterial({color:C('#1c5a78'),roughness:.08,metalness:.3,envMapIntensity:1.6,side:THREE.DoubleSide})),
    waterO:waterHook(new THREE.MeshStandardMaterial({color:C('#2a6f8c'),roughness:.08,metalness:.3,envMapIntensity:1.6,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),4),
    stone:new THREE.MeshStandardMaterial({color:C('#9a9288'),roughness:.95,side:THREE.DoubleSide}),tube:new THREE.MeshStandardMaterial({color:C('#5d554c'),roughness:1}),rock:new THREE.MeshStandardMaterial({color:C('#8f8a80'),roughness:1,flatShading:true,map:(()=>{const t=cvs(128,128,(c,w,h)=>{c.fillStyle='#b4b0a8';c.fillRect(0,0,w,h);for(let i=0;i<30;i++){c.fillStyle='rgba('+(i%2?'50,46,40':'235,230,220')+','+(.08+Math.random()*.25)+')';c.fillRect(Math.random()*w,0,3+Math.random()*10,h);}for(let i=0;i<60;i++){c.fillStyle='rgba(30,28,26,.4)';c.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*16,2);}});t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;})()}),
    dark:new THREE.MeshStandardMaterial({color:C('#2b2e33'),roughness:.9,side:THREE.DoubleSide})};
  const crop=['#d9b84a','#7fae45','#4f8a3a','#8a6a45','#b7c95a','#e3d36a','#6aa04a'].map(c=>({crop:c}));
  const fo=o=>typeof o==='function'?o:(()=>o);
  /* a flat ribbon of ground between two side offsets (o1 is the left edge) */
  const gs=(o1,o2,a,b,mat,y1,y2,step,par)=>{const f1=fo(o1),f2=fo(o2),g1=fo(y1||0),g2=fo(y2===undefined?(y1||0):y2);const fA=d=>otP(d,f2(d),g2(d)),fB=d=>otP(d,f1(d),g1(d)),m=typeof mat==='string'||mat.crop?vs(fA,fB,a,b,mat,step||30,12):strip2(fA,fB,a,b,mat,step||30,12);(par||big).add(m);return m;};
  /* ---- the shape of the land ---- */
  const ZA={city:0,town:10,woods:26,farm:13,hills:0,tunnel:0,bridge:0,canal:48,lake:26,mill:0},Aarr=[];
  {const raw=[];for(let d=-400;d<=zEnd+100;d+=20){let m=1e9;for(let e=-120;e<=120;e+=40)m=Math.min(m,ZA[otZone(clamp(d+e,-300,zEnd-1))]);raw.push(m);}raw.forEach((v,i)=>{let t=0,n=0;for(let j=-4;j<=4;j++){const q=raw[i+j];if(q!==undefined){t+=q;n++;}}Aarr.push(t/n);});}
  const ampAt=d=>{const f=clamp((d+400)/20,0,Aarr.length-1.001),i=f|0;return Aarr[i]+(Aarr[i+1]-Aarr[i])*(f-i);};
  const nz=(d,o)=>.5+.27*Math.sin(d/97+o/61)+.23*Math.sin(d/43-o/71+1.7),nzB=(d,o)=>.5+.3*Math.sin(d/260+o/190+.6)+.2*Math.sin(d/140-o/230+2.1);
  const TUN=OTZ.filter(z=>z[2]==='tunnel')[0],HL=-34,HR=22.5;
  const hillK=d=>ss(3600,3780,d)*(1-ss(4740,4900,d));
  const cutK=d=>Math.max(ss(3690,3710,d)*(1-ss(3790,3810,d)),ss(4430,4450,d)*(1-ss(4540,4560,d)),d<=TUN[0]?ss(TUN[0]-70,TUN[0]-30,d):0,d>=TUN[1]?1-ss(TUN[1]+30,TUN[1]+70,d):0);
  const hillB=(d,o)=>{const k=hillK(d);if(k<=0)return 0;const e=o<0?HL-o:o-HR;if(e<=0)return 0;return k*(cutK(d)*10*ss(0,4,e)+(5+16*nz(d,o))*ss(2,60,e)+215*Math.pow(clamp(e/700,0,1),1.35)*(.35+1.1*nzB(d,o)));};
  const tunH=(d,o)=>hillB(d,o)+20+7*nz(d,o);
  const lakeFrom=9350,shore=d=>262-216*(ss(9790,9900,d)*(1-ss(10640,10760,d))+ss(11140,11260,d)*(1-ss(11840,11940,d)));
  /* The caption fires 90 before a sight. The outside camera rides ahead of the engine and looks back, so a sight comes into view as the
     engine passes it: each sight is built a little early (more for far-off ones) so it is on screen while its caption is up. */
  const sightD=q=>q[0]-(q[1]===0?0:q[1]>0?30-Math.max(0,q[1]-20)*.5:45);
  const NIA=sightD(OTSIGHT.filter(q=>q[2]==='niagara')[0]),flatK=(d,o)=>o>0?1-ss(NIA-260,NIA-180,d)*(1-ss(NIA+180,NIA+260,d)):1;
  const gy=(d,o)=>{if(d>TUN[0]&&d<TUN[1])return tunH(d,o);const A=ampAt(d),e=Math.abs(o)-120;return hillB(d,o)+(e>0&&A>0?flatK(d,o)*A*Math.pow(e/780,.8)*(.3+1.4*nzB(d,o)):0);};
  const zcol={city:'#8b877f',town:'#6a9647',woods:'#4b7836',farm:'#7ea348',hills:'#4f7a3c',tunnel:'#4f7a3c',canal:'#5f8f42',lake:'#6a9647',mill:'#6b635c'},fieldC=['#d9b84a','#7fae45','#4f8a3a','#8a6a45','#b7c95a','#6aa04a'];
  const terMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true});
  /* a grid of land: rows along the line, columns at the given side offsets */
  const terrain=(a,b,offs,hf,kind,step)=>{const n=Math.max(1,Math.ceil((b-a)/(step||40))),P=[],Cl=[],I=[],c=new THREE.Color(),m=offs.length;
    for(let i=0;i<=n;i++){const d=a+(b-a)*i/n;offs.forEach((o,j)=>{const h=hf(d,o),p=otP(d,o,h);P.push(p.x,p.y,p.z);
        if(kind==='farm'&&Math.abs(o)<700)c.set(fieldC[(Math.floor(d/160)*3+j*5+(o<0?1:0))%fieldC.length]);else c.set(zcol[kind]||'#5f8f42');
        if(kind==='hills'||kind==='tunnel'){const e=o<0?HL-o:o-HR,steep=cutK(d)>.5&&e>0&&e<12;if(steep)c.set('#77736c');else if(h>170)c.set('#7c8474');else if(h>100)c.set('#55704a');else if(h>40)c.set('#3f6b38');}
        const k=.86+.28*nz(d*1.7,o*1.3);c.convertSRGBToLinear();Cl.push(c.r*k,c.g*k,c.b*k);
        if(i<n&&j<m-1){const q=i*m+j;I.push(q,q+1,q+m,q+1,q+m+1,q+m);}});}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cl,3));g.setIndex(I);g.computeVertexNormals();const me=new THREE.Mesh(g,terMat);me.userData.keep=true;s.add(me);cullAdd(me,a,b,4200);return me;};
  const FAR=[120,170,240,330,440,570,720,900],FARL=FAR.map(o=>-o).reverse(),NL=[-900,-720,-570,-440,-330,-240,-170,-120,-85,-60,-46,-38,HL],NR=[HR,26.5,34,50,80,120,170,240,330,440,570,720,900];
  /* ---- track bed, rails, telegraph line ---- */
  const bedT=cvs(256,64,(c,w,h)=>{c.fillStyle='#7a746c';c.fillRect(0,0,w,h);for(let i=0;i<1500;i++){const k=92+Math.random()*70|0;c.fillStyle='rgb('+k+','+(k-5)+','+(k-12)+')';c.fillRect(Math.random()*w,Math.random()*h,2,2);}
    [.302,.698].forEach(u=>{c.fillStyle='#4b3524';c.fillRect(w*(u-.094),h*.28,w*.188,h*.42);c.fillStyle='rgba(0,0,0,.28)';c.fillRect(w*(u-.094),h*.66,w*.188,h*.06);c.fillStyle='rgba(255,220,170,.12)';c.fillRect(w*(u-.094),h*.28,w*.188,h*.06);});});bedT.wrapS=bedT.wrapT=THREE.RepeatWrapping;
  {const m=strip2(at(TB+4.2,.03),at(-4.2,.03),-300,zEnd,new THREE.MeshStandardMaterial({map:bedT,roughness:1,side:THREE.DoubleSide}),10,.8);big.add(m);}
  rails(otP,-300,OTEND+9,0,big,1,24,.05);rails(otP,-300,OTEND+9,TB,big,1,24,.05);
  const inTun=d=>d>TUN[0]-6&&d<TUN[1]+6,isBr=d=>otZone(d)==='bridge',STN=OTST.map(q=>({n:q.n,d:q.d})).concat(OTPASS.map(q=>({n:q[0],d:q[1],pass:1})));
  const nearSt=(d,m)=>STN.some(q=>d>q.d-(q.pass?110:190)-(m||0)&&d<q.d+40+(m||0));
  {const pl=[],ar=[],PO=10.7;for(let d=-270;d<zEnd-20;d+=45){if(inTun(d))continue;const o=isBr(d)?9.5:PO,ry=otYaw(d);pl.push({d,p:otP(d,o,4.4)});ar.push({d,p:otP(d,o,8.1),ry},{d,p:otP(d,o,7.4),ry,sx:.8});}
    const wood=M('#4f3b2a',{roughness:1});chunks(new THREE.CylinderGeometry(.13,.19,8.8,6),wood,pl,false,1500);chunks(new THREE.BoxGeometry(2.6,.14,.16),wood,ar,false,1100);
    const wm=new THREE.MeshBasicMaterial({color:0x1d1f22,side:THREE.DoubleSide});[[-300,-270+45*Math.floor((TUN[0]-6+270)/45)],[-270+45*Math.ceil((TUN[1]+6+270)/45),zEnd-40]].forEach(q=>[[-1.15,8.22],[1.15,8.22],[-.9,7.52],[.9,7.52]].forEach(w=>{const a=-270+45*Math.ceil((q[0]+270)/45),n=Math.floor((q[1]-a)/45);if(n>0)big.add(strip2(at(PO+w[0]-.035,w[1]),at(PO+w[0]+.035,w[1]),a,a+n*45,wm,45));}));}
  /* ---- signs and labels ---- */
  const sgC={};
  /* a painted sign: text lines split by \n. o: bg, fg, edge, draw(ctx,w,h) for a picture, area [x0,y0,x1,y1] for the words, font */
  const signMat=(txt,w,h,o)=>{o=o||{};const key=txt+'|'+(w/h).toFixed(2)+'|'+(o.bg||'')+(o.fg||'')+(o.k||'');if(sgC[key])return sgC[key];
    const ch=o.hi?256:128,want=ch*w/h,cw=[64,128,256,512,1024].reduce((b,v)=>Math.abs(v-want)<Math.abs(b-want)?v:b,128);
    const t=cvs(cw,ch,(c,W,H)=>{const sx=(want/cw);c.fillStyle=o.bg||'#f4efe0';c.fillRect(0,0,W,H);if(o.edge!==0){c.strokeStyle=o.edge||o.fg||'#22252b';c.lineWidth=H*.07;c.strokeRect(H*.035,H*.035,W-H*.07,H-H*.07);}
      if(o.draw){c.save();c.scale(1/sx,1);o.draw(c,want,H);c.restore();}
      const A=o.area||[.04,.06,.96,.94],lines=String(txt).split('\n'),ax=A[0]*want,aw=(A[2]-A[0])*want,ay=A[1]*H,ah=(A[3]-A[1])*H,lh=ah/lines.length;c.save();c.scale(1/sx,1);c.fillStyle=o.fg||'#22252b';c.textAlign='center';c.textBaseline='middle';
      lines.forEach((ln,i)=>{let f=lh*.82;const fam=o.font||'Arial';c.font='800 '+f+'px '+fam;while(c.measureText(ln).width>aw*.94&&f>6){f-=2;c.font='800 '+f+'px '+fam;}c.fillText(ln,ax+aw/2,ay+lh*(i+.5)+f*.06);});c.restore();});
    return sgC[key]=new THREE.MeshBasicMaterial({map:t});};
  const board=(par,txt,w,h,x,y,z,ry,o)=>{const g=sub(par,x,y,z,ry),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),signMat(txt,w,h,o));m.position.z=.07;g.add(m);bx(w+.3,h+.3,.1,(o&&o.back)||'#3a2c20',0,0,0,g);return g;};
  /* a right-hand sign as a wedge: one face toward an oncoming train, one toward the look-back camera. (x,z) is the edge nearest the line */
  const wedge=(par,txt,w,h,x,y,z,o)=>{const k=.3536*w;board(par,txt,w,h,x+k,y,z+k,-PI/4,o);board(par,txt,w,h,x+k,y,z-k,-3*PI/4,o);};
  /* a sign that can be read from both faces */
  const board2=(par,txt,w,h,x,y,z,ry,o)=>{const g=board(par,txt,w,h,x,y,z,ry,o),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),signMat(txt,w,h,o));m.position.z=-.07;m.rotation.y=PI;g.add(m);return g;};
  const tag=(txt,d,o,y,sc)=>{const t=cvs(512,128,(c,w,h)=>{c.fillStyle='#3a2416';rr(c,4,4,w-8,h-8,50);c.fill();c.strokeStyle='#e8c66a';c.lineWidth=5;rr(c,9,9,w-18,h-18,44);c.stroke();c.fillStyle='#fff4d8';c.textAlign='center';c.textBaseline='middle';let f=64;c.font='800 '+f+'px Arial';while(c.measureText(txt).width>w-60){f-=3;c.font='800 '+f+'px Arial';}c.fillText(txt,w/2,h/2+4);}),
      spr=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,fog:false}));spr.scale.set(48*(sc||1),12*(sc||1),1);spr.position.copy(otP(d,o,y));spr.renderOrder=5;spr.userData.dyn=true;s.add(spr);cullAdd(spr,d,d,1250,700);return spr;};
  /* ---- ground, zone by zone ---- */
  const RDL=30,RDR=37,RDC=33.5,CN=-20,roadKind=k=>k==='city'||k==='town'||k==='woods'||k==='farm'||k==='canal'||k==='mill';
  const fields=(o1,o2,a,b,seg,alt)=>{for(let d=a;d<b-1;){const e=Math.min(b,d+seg*rn(.75,1.3));gs(o1,o2,d,e,alt&&R()<alt?G.grass2:pick(crop));d=e;}};
  OTZ.forEach(z=>{const a=z[0],b=z[1],k=z[2],L=(o1,o2,m,y1,y2,st)=>gs(o1,o2,a,b,m,y1,y2,st),lk=a>=lakeFrom,base={city:G.city,town:G.grass,woods:G.woods,farm:G.grass,canal:G.grass,lake:G.grass,mill:G.cinder}[k];
    if(k==='bridge'){const by=d=>-17*ss(a,a+24,d)*(1-ss(b-24,b,d));gs(-900,900,a,a+26,G.bank,by,by,4);gs(-900,900,b-26,b,G.bank,by,by,4);gs(-900,900,a+18,b-18,G.water,-15,-15,30);
      const stone=a<4000,sm=stone?G.stone:G.dark;[-4.5,TB+4.5].forEach(o=>big.add(strip2(at(o,-1.7),at(o,stone?1.05:.3),a,b,sm,15)));big.add(strip2(at(-4.5,-1.7),at(TB+4.5,-1.7),a,b,sm,15));
      if(stone){const S=(b-a)/5,W=TB+9;for(let i=0;i<5;i++)place(a+S*(i+.5),TB/2,g=>{const sh=new THREE.Shape();sh.moveTo(-S/2,-17.5);sh.lineTo(S/2,-17.5);sh.lineTo(S/2,-1.7);sh.lineTo(-S/2,-1.7);sh.closePath();const h=new THREE.Path();h.moveTo(-S/2+3,-17.2);h.lineTo(-S/2+3,-12);h.absellipse(0,-12,S/2-3,8.2,PI,0,true);h.lineTo(S/2-3,-17.2);h.closePath();sh.holes.push(h);
          const ge=new THREE.ExtrudeGeometry(sh,{depth:W,bevelEnabled:false,curveSegments:9});ge.rotateY(PI/2);ge.translate(-W/2,0,0);g.add(new THREE.Mesh(ge,G.stone));bx(W+1.6,.7,3.4,'#8a8278',0,-2.2,S/2,g);bx(W+1.6,.7,3.4,'#8a8278',0,-2.2,-S/2,g);},big);}
      else{const tc='#3f5a4a',X=TB/2+4.8,N=Math.round((b-a)/12.5),S=(b-a)/N,Ld=Math.hypot(S,9.6),th=Math.atan2(S,9.6);
        for(let i=0;i<=N;i++)place(a+S*i,TB/2,g=>{[-X,X].forEach(x=>{bx(.5,9.6,.5,tc,x,5,0,g);if(i<N){bx(.55,.55,S+.3,tc,x,9.8,-S/2,g);bx(.5,.5,S+.3,tc,x,.25,-S/2,g);const dg=bx(.38,Ld,.38,tc,x,5,-S/2,g);dg.rotation.x=i%2?th:-th;}});bx(X*2+.5,.45,.45,tc,0,9.8,0,g);if(i%2===0&&i<N){const br=bx(.25,.25,Math.hypot(S,X*2),tc,0,9.8,-S/2,g);br.rotation.y=Math.atan2(X*2,S);}},big);
        for(let d=a+25;d<b-10;d+=50)place(d,TB/2,g=>{bx(TB+12,16,5,'#9a9288',0,-9.7,0,g);bx(TB+14,1,6,'#8a8278',0,-2.2,0,g);},big);}
      return;}
    if(k==='hills'){terrain(a,b,NL,hillB,k,30);terrain(a,b,NR,hillB,k,30);L(HL,-4.2,G.grass2);L(TB+4.2,HR,G.grass2);
      /* a mountain stream beside the line */
      const sc=d=>16.6+2*Math.sin(d/37);gs(d=>sc(d)-2.2,d=>sc(d)+2.2,a+30,b-30,G.waterO,.07,.07,8);return;}
    if(k==='tunnel'){terrain(a,b,NL.concat([-20,-8,2.75,13],NR),tunH,k,30);const Lw=-4.5,Rw=TB+4.5,H=8.2;
      big.add(strip2(at(Lw,0),at(Lw,H),a,b,G.tube,20));big.add(strip2(at(Rw,H),at(Rw,0),a,b,G.tube,20));big.add(strip2(at(Lw,H),at(Rw,H),a,b,G.tube,20));
      [[a,1],[b,-1]].forEach(q=>{const D=q[0],f0=o=>otP(D,o,hillB(D,o)),f1=o=>otP(D,o,tunH(D,o)),seg=(o0,o1,lo)=>{const A=lo?(o=>otP(D,o,lo)):f0;big.add(q[1]>0?strip2(A,f1,o0,o1,G.rock,18,26):strip2(f1,A,o0,o1,G.rock,18,26));};seg(-900,Lw);seg(Rw,900);seg(Lw,Rw,H);
        place(D,TB/2,g=>{const X=TB/2+6,zo=q[1]*.9,st='#a39a8c',dk='#857c70';[-X,X].forEach(x=>{bx(3,13.4,2.6,st,x,6.7,zo,g);bx(3.6,.8,3.2,dk,x,13.6,zo,g);bx(3.6,.9,3.2,dk,x,.45,zo,g);});bx(X*2+3,4.6,2.6,st,0,10.5,zo,g);bx(X*2+4.4,.8,3.2,dk,0,13.2,zo,g);bx(2,3,3,dk,0,9.9,zo,g);
          for(let i=-4;i<=4;i++)if(i)bx(1.5,1.1,2.9,dk,i*1.55,8.75,zo,g);},big);});
      return;}
    terrain(a,b,FARL,gy,k);
    if(!lk)terrain(a,b,FAR,gy,k);else{if(k==='lake'){L(TB+4.2,13,G.grass);L(13,d=>shore(d)-24,G.grass2);}else L(120,d=>shore(d)-24,base);L(d=>shore(d)-24,shore,G.sand,0,-1.35);L(shore,3300,G.water,-1.2,-1.2,60);}
    const road=()=>{L(RDL,RDR,G.road);};
    if(k==='city'){L(-120,-12,G.city);L(-12,-4.2,G.yard);L(TB+4.2,27.5,G.yard);L(27.5,RDL,G.walk);road();L(RDR,39.5,G.walk);L(39.5,120,G.city);}
    else if(k==='town'){L(-120,-4.2,G.grass);L(TB+4.2,RDL,G.grass);road();L(RDR,39.5,G.walk);L(39.5,120,G.grass);}
    else if(k==='woods'){L(-120,-4.2,G.woods);L(TB+4.2,RDL,G.woods);road();L(RDR,120,G.woods);}
    else if(k==='mill'){L(-120,-4.2,G.cinder);L(TB+4.2,RDL,G.cinder);road();L(RDR,120,G.cinder);}
    else if(k==='farm'){L(-12,-4.2,G.grass);fields(-66,-12,a,b,120);fields(-120,-66,a,b,150);L(TB+4.2,12,G.grass);fields(12,29,a,b,100,.5);L(29,RDL,G.grass);road();L(RDR,39,G.grass);fields(39,80,a,b,130);fields(80,120,a,b,160);}
    else if(k==='canal'){L(-6,-4.2,G.grass);L(-11.5,-6,G.tow);L(-13,-11.5,G.bank,-1,0);L(-27,-13,G.water,-.7,-.7);L(-29,-27,G.bank,0,-1);L(-120,-29,G.grass2);
      L(TB+4.2,RDL,G.grass);road();L(RDR,39,G.grass);fields(39,120,a,b,170,.45);
      [a,b].forEach(D=>place(D,CN,g=>{bx(18,2.2,1.4,'#9a9288',0,-.1,0,g);},big));}
    else if(k==='lake'){L(-12,-4.2,G.grass);fields(-66,-12,a,b,140,.3);fields(-120,-66,a,b,170,.3);}
  });
  /* ---- semaphore signals and whistle posts ---- */
  const quiet=d=>nearSt(d,40)||inTun(d)||d>TUN[0]-60&&d<TUN[1]+60||isBr(d)||isBr(d+20)||isBr(d-20);
  const semaphore=(d,o,up)=>place(d,o,g=>{const k=o<0?-1:1;cy(.09,.13,7.4,'#2b2e33',0,3.7,0,g,6);bx(.7,.3,.7,'#8a8278',0,.15,0,g);cy(0,.16,.5,'#c5221f',0,7.65,0,g,6);for(let y=.8;y<6.4;y+=.55)bx(.5,.05,.05,'#2b2e33',0,y,.16,g);
      const a=sub(g,0,6.5,.12);a.rotation.z=up?k*.8:0;bx(2,.36,.06,'#c5221f',k*1.1,0,0,a);bx(.22,.38,.07,'#f2f2ee',k*1.6,0,0,a);bx(.5,.5,.1,'#22252b',k*-.1,0,0,a);
      sp(.17,up?'#35d06a':'#ff3b30',k*-.1,6.5,.22,g,PG);});
  for(let d=380;d<OTEND-200;d+=560){if(!quiet(d))semaphore(d,-3.7,true);if(!quiet(d+250))semaphore(d+250,TB+3.7,false);}
  const whistle=d=>{if(quiet(d))return;place(d,-4.7,g=>{bx(.2,2.1,.2,'#f2f2ee',0,1.05,0,g);board2(g,'W',1.2,1.2,0,2.6,0,0,{bg:'#f7f5ee',fg:'#111'});});};
  /* ---- props ---- */
  const carC=['#7fb7b0','#c5221f','#e9e2c8','#27405f','#2f6b4a','#1d1f22','#c9a23a','#7d2b2b','#9fc0d8','#d98c6a'],CH='#d8dade',TY='#16171a',GLS='#1c2630';
  /* a rounded 1950s car, nose toward -z. kind: car, truck, wagon */
  const car50=(par,c,x,z,ry,kind)=>{const g=sub(par,x,0,z,ry);c=c||pick(carC);
    bx(1.76,.6,4.2,c,0,.74,0,g);[-2.1,2.1].forEach(q=>{cy(.3,.3,1.76,c,0,.74,q,g,8).rotation.z=PI/2;bx(1.92,.14,.14,CH,0,.44,q*1.16,g,PX);});
    sp(1,c,0,1.0,-1.3,g).scale.set(.84,.33,1.05);
    if(kind==='truck'){bx(1.7,.75,1.5,c,0,1.4,-.2,g);bx(1.5,.42,1.2,GLS,0,1.52,-.24,g);sp(1,c,0,1.76,-.2,g).scale.set(.84,.16,.78);bx(1.76,.5,2,c,0,1.2,1.3,g);bx(1.5,.3,1.76,'#4a3b2c',0,1.36,1.3,g);}
    else{sp(1,c,0,1.0,1.5,g).scale.set(.84,.3,.85);bx(1.58,.5,kind==='wagon'?2.9:2,GLS,0,1.3,kind==='wagon'?.6:.15,g);sp(1,c,0,1.56,kind==='wagon'?.6:.15,g).scale.set(.84,.2,kind==='wagon'?1.55:1.12);[-1,1].forEach(k=>bx(.08,.5,.16,c,k*.78,1.3,.15,g));}
    [[-1,-1.45],[1,-1.45],[-1,1.45],[1,1.45]].forEach(q=>{sp(1,c,q[0]*.84,.62,q[1],g).scale.set(.3,.42,.62);cy(.36,.36,.24,TY,q[0]*.88,.36,q[1],g,10).rotation.z=PI/2;cy(.17,.17,.27,CH,q[0]*.88,.36,q[1],g,8,PX).rotation.z=PI/2;});
    [-.6,.6].forEach(k=>{sp(.15,'#fff6c8',k,.88,-2.36,g,PG);bx(.2,.14,.06,'#b3261f',k,.84,2.4,g);});bx(.9,.22,.06,CH,0,.74,-2.41,g,PX);return g;};
  /* four-legged animals, nose toward -z */
  const cow=(par,x,z,ry,brown)=>{const g=sub(par,x,0,z,ry),c=brown?'#8a5a34':'#f1ede4',p=brown?'#6b4226':'#22252b';bx(.78,.82,1.9,c,0,1.15,0,g);bx(.8,.5,.7,p,0,1.3,.35,g);bx(.5,.84,.5,p,.16,1.15,-.55,g);bx(.44,.46,.62,c,0,1.4,-1.2,g);bx(.34,.26,.2,'#e7a9a0',0,1.3,-1.56,g);bx(.46,.2,.3,p,0,1.62,-1.05,g);
    [-1,1].forEach(k=>{bx(.08,.08,.24,'#e9e2c8',k*.26,1.68,-1.12,g);bx(.18,.12,.08,p,k*.32,1.52,-1.05,g);});[[-1,-.72],[1,-.72],[-1,.72],[1,.72]].forEach(q=>bx(.17,.76,.17,c,q[0]*.27,.38,q[1],g));bx(.3,.2,.4,'#e7a9a0',0,.68,.45,g);bx(.07,.7,.07,p,0,1.15,.98,g);return g;};
  const horse=(par,x,z,ry,c,o)=>{o=o||{};const g=sub(par,x,0,z,ry),m=o.mane||'#3a2a1c';bx(.6,.72,1.9,c,0,1.5,0,g);const n=bx(.32,1,.46,c,0,2.05,-1.0,g);n.rotation.x=-.55;bx(.28,.32,.74,c,0,2.42,-1.52,g);bx(.1,.9,.3,m,0,2.2,-.78,g).rotation.x=-.55;
    [-1,1].forEach(k=>bx(.08,o.ears||.18,.08,c,k*.1,2.66,-1.3,g));const legs=[];[[-1,-.74],[1,-.74],[-1,.74],[1,.74]].forEach(q=>{const l=sub(g,q[0]*.2,1.16,q[1]);bx(.16,1.16,.16,c,0,-.58,0,l);bx(.17,.14,.18,'#2a2019',0,-1.09,0,l);legs.push(l);});const t=bx(.14,.85,.14,m,0,1.3,1.04,g);t.rotation.x=.25;g.userData.legs=legs;return g;};
  const sheep=(par,x,z,ry)=>{const g=sub(par,x,0,z,ry);sp(1,'#f1ede4',0,.78,0,g).scale.set(.46,.42,.72);bx(.26,.28,.34,'#2a2623',0,.9,-.74,g);[[-1,-.4],[1,-.4],[-1,.4],[1,.4]].forEach(q=>bx(.1,.44,.1,'#2a2623',q[0]*.22,.22,q[1],g));return g;};
  const deer=(par,x,z,ry,k,buck)=>{const g=sub(par,x,0,z,ry),c='#b07a44';g.scale.setScalar(k||1);bx(.44,.54,1.3,c,0,1.12,0,g);bx(.4,.2,.9,'#e9dcc4',0,.88,0,g);const n=bx(.24,.8,.3,c,0,1.6,-.68,g);n.rotation.x=-.4;bx(.24,.26,.5,c,0,2,-.98,g);bx(.12,.1,.1,'#22252b',0,1.96,-1.26,g);
    [-1,1].forEach(q=>{bx(.07,.2,.1,c,q*.15,2.2,-.84,g);if(buck){bx(.05,.6,.05,'#e9e2c8',q*.16,2.44,-.82,g).rotation.z=-q*.35;bx(.05,.3,.05,'#e9e2c8',q*.3,2.6,-.9,g).rotation.z=-q*1.1;}});
    [[-1,-.5],[1,-.5],[-1,.5],[1,.5]].forEach(q=>bx(.09,.86,.09,c,q[0]*.15,.43,q[1],g));bx(.16,.2,.1,'#fbf7ee',0,1.28,.68,g);return g;};
  /* a modelled person (for the few who are not in the instanced crowd) */
  const skinC=['#f0cfae','#c99772','#8d5e3f','#e8bf9a'],suitC=['#3a3f4a','#5a5146','#2b3550','#6b6257','#444b3a','#7a6a55'],dressC=['#c5221f','#2f6fa8','#e3b93a','#3f8a5a','#d77fa1','#f0ead8','#7a4a9a','#e07b39'],hatC=['#3a2e26','#22252b','#6b5a48','#8a7a66'];
  const fig=(par,x,z,ry,o)=>{o=o||{};const g=sub(par,x,o.y||0,z,ry),sk=o.skin||pick(skinC),sh=o.shirt||pick(suitC),k=o.k||1;g.scale.setScalar(k);
    if(o.sit){bx(.4,.22,.7,o.legs||'#2b3040',0,.5,-.2,g);bx(.4,.5,.2,o.legs||'#2b3040',0,.25,-.5,g);}else if(o.dress){cy(.14,.38,.9,sh,0,.52,0,g,7);}else bx(.4,.84,.26,o.legs||'#2b3040',0,.42,0,g);
    const y0=o.sit?-.3:0;bx(.48,.64,.28,sh,0,1.16+y0,0,g);sp(.18,sk,0,1.66+y0,0,g);if(!o.noArmL)bx(.13,.6,.14,sh,-.31,1.14+y0,0,g);if(!o.noArmR)bx(.13,.6,.14,sh,.31,1.14+y0,0,g);
    if(o.hat){cy(.16,.18,.17,o.hat,0,1.88+y0,0,g,8);cy(.29,.29,.035,o.hat,0,1.8+y0,0,g,8);}if(o.cap){cy(.19,.19,.13,o.cap,0,1.86+y0,0,g,8);bx(.3,.04,.22,o.cap,0,1.8+y0,-.2,g);}return g;};
  /* the instanced crowd */
  const pB=[],pH=[],pL=[],pS=[],pT=[],pBr=[];
  const person=(d,p,o)=>{o=o||{};const k=o.k||rn(.9,1.08),w=o.child?R()<.5:(o.w!==undefined?o.w:R()<.42),c=w?pick(dressC):pick(suitC),P=y=>p.clone().setY(p.y+y*k);
    pB.push({d,p:P(1.14),s:k,c:o.c||c});pH.push({d,p:P(1.66),s:k,c:pick(skinC)});if(w)pS.push({d,p:P(.5),s:k,c:o.c||c});else pL.push({d,p:P(.42),s:k,c:pick(['#2b3040','#3a3a3a','#4a4238'])});
    if(!o.child&&R()<(w?.5:.85)||o.hat){const h=o.hat||(w?pick(['#f0ead8','#c5221f','#2b3550','#e3b93a']):pick(hatC));pT.push({d,p:P(1.89),s:k,c:h});pBr.push({d,p:P(1.81),s:k,sx:k*(w?1.25:1),sz:k*(w?1.25:1),c:h});}};
  /* waving arms: one instanced mesh per place, animated in upd */
  const wavers=[];
  const waveSite=d=>{const S={d,pts:[]};wavers.push(S);return S;};
  const waver=(S,par,x,z,ry,o)=>{o=Object.assign({noArmR:1,shirt:pick(dressC)},o||{});const g=fig(par,x,z,ry,o),k=o.k||1;g.updateWorldMatrix(true,false);S.pts.push({g,l:new V3(.31,1.42+(o.sit?-.3:0),0),k,c:o.shirt});return g;};
  /* trees */
  const trN=[],trF=[],trunks=[],pines=[],bushes=[],lc=['#3f7a3a','#4b8a3f','#35692f','#5a8f3a','#44803c','#6a9a3e'],pc=['#2f5f38','#27502f','#356a40','#2b5a44'],clear=[];
  const free=(d,o)=>!clear.some(q=>d>q[0]&&d<q[1]&&o>q[2]&&o<q[3]);
  const tree=(d,o,k,c)=>{const y=gy(d,o),p=otP(d,o,0);k=k||rn(.8,1.5);(Math.abs(o)<80?trN:trF).push({d,p:p.clone().setY(y+5.2*k),s:k,sy:k*1.15,c:c||pick(lc)});trunks.push({d,p:p.clone().setY(y+1.8*k),s:k});};
  const pine=(d,o,k)=>{const y=gy(d,o),p=otP(d,o,0);k=k||rn(.8,1.6);pines.push({d,p:p.clone().setY(y+6.2*k),s:k,c:pick(pc)});trunks.push({d,p:p.clone().setY(y+1.5*k),s:k*.9});};
  const bush=(d,o,k,c)=>{k=k||rn(.6,1.1);const p=otP(d,o,gy(d,o)+.45*k);bushes.push({d,p,sx:k*1.2,sy:k*.8,sz:k*1.2,ry:rn(0,3),c:c||pick(pc)});};
  /* fences: u = up the fence, v = along it */
  const fenceMat=fn=>{const t=cvs(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);fn(c,w,h);});t.wrapS=t.wrapT=THREE.RepeatWrapping;return new THREE.MeshStandardMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide,roughness:.9});};
  const FEN={picket:{m:fenceMat((c,w,h)=>{c.fillStyle='#f6f4ec';for(let y=0;y<h;y+=16){c.fillRect(0,y+3,54,10);c.beginPath();c.moveTo(54,y+3);c.lineTo(63,y+8);c.lineTo(54,y+13);c.fill();}c.fillStyle='#e2dfd4';c.fillRect(14,0,6,h);c.fillRect(38,0,6,h);}),h:1.15,t:1.2},
    rail:{m:fenceMat((c,w,h)=>{c.fillStyle='#7a6248';c.fillRect(0,27,62,9);c.fillStyle='#8a7256';c.fillRect(20,0,7,h);c.fillRect(44,0,7,h);}),h:1.3,t:2.6},
    white:{m:fenceMat((c,w,h)=>{c.fillStyle='#f4f2ea';c.fillRect(0,27,62,9);c.fillRect(18,0,7,h);c.fillRect(34,0,7,h);c.fillRect(50,0,7,h);}),h:1.4,t:2.6},
    wire:{m:fenceMat((c,w,h)=>{c.fillStyle='#6b5a48';c.fillRect(0,28,62,7);c.fillStyle='#55504a';[16,30,44,56].forEach(x=>c.fillRect(x,0,2,h));}),h:1.25,t:3}};
  const fenceAlong=(o,a,b,kind)=>{const F=FEN[kind];det.add(strip2(at(o,0),at(o,F.h),a,b,F.m,10,F.t));};
  const fenceSeg=(par,x1,z1,x2,z2,kind,y)=>{const F=FEN[kind],L=Math.hypot(x2-x1,z2-z1)/F.t,g=new THREE.BufferGeometry();y=y||0;g.setAttribute('position',new THREE.Float32BufferAttribute([x1,y,z1,x1,y+F.h,z1,x2,y,z2,x2,y+F.h,z2],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,L,1,L],2));g.setIndex([0,2,1,1,2,3]);g.computeVertexNormals();par.add(new THREE.Mesh(g,F.m));};
  const pen=(par,x0,z0,x1,z1,kind)=>{fenceSeg(par,x0,z0,x1,z0,kind);fenceSeg(par,x1,z0,x1,z1,kind);fenceSeg(par,x1,z1,x0,z1,kind);fenceSeg(par,x0,z1,x0,z0,kind);};
  /* buildings */
  const houseC=['#f1ede2','#e6d9a8','#b9c9d6','#b7c9a6','#e3c4b4','#d9d2c2','#c9b79c'],roofC=['#5a4a42','#6b3a30','#3f4650','#4a5a4a'],WIN='#2c3a4a',TRIM='#fbf9f2',BRK='#8f4a36';
  const win=(g,x,y,z,ry,w,h)=>{const q=sub(g,x,y,z,ry);bx(w||1,h||1.3,.1,WIN,0,0,.04,q);bx((w||1)+.26,(h||1.3)+.26,.1,TRIM,0,0,0,q);};
  /* a wooden house with a front porch; the front faces +z of its own group */
  const XMH=[];   /* xmas.js: every house, so it can hang lights and a wreath on each */
  const house=(par,x,z,ry,o)=>{o=o||{};const g=sub(par,x,0,z,ry),w=o.w||rn(8,11),dp=o.d||rn(7,9),two=o.two!==undefined?o.two:R()<.45,h=two?5.8:3.2,c=o.c||pick(houseC),rc=o.roof||pick(roofC);
    bx(w+.3,.5,dp+.3,'#8a8278',0,.25,0,g);bx(w,h,dp,c,0,.5+h/2,0,g);const rf=gb(dp+1,two?2.6:2.2,w+1,rc,0,.5+h,0,g);rf.rotation.y=PI/2;bx(.9,2.4,.9,BRK,w*.28,.5+h+1.6,-dp*.15,g);
    const pw=w*.82;bx(pw,.3,2.4,'#b9b4a8',0,.55,dp/2+1.2,g);const pr=bx(pw+.5,.16,2.9,rc,0,3.25,dp/2+1.35,g);pr.rotation.x=.1;for(let i=0;i<4;i++)bx(.16,2.5,.16,TRIM,-pw/2+.15+i*(pw-.3)/3,1.95,dp/2+2.25,g);bx(pw,.1,.08,TRIM,0,1.5,dp/2+2.25,g);bx(1.8,.25,.7,'#9a9388',0,.3,dp/2+2.7,g);
    XMH.push([g,w,dp,h,two]);bx(1,2.05,.1,o.door||'#6b3a2a',0,1.55,dp/2+.03,g);[-1,1].forEach(k=>{win(g,k*w*.3,2.2,dp/2,0);if(two)win(g,k*w*.3,4.9,dp/2,0);win(g,k*w/2,2.2,0,k*PI/2);if(two)win(g,k*w/2,4.9,0,k*PI/2);});if(two)win(g,0,4.9,dp/2,0);return g;};
  const shopN=['BAKERY','DRUGS','TOYS','BARBER','HARDWARE','SHOES','GROCER','BOOKS','HATS','ICE CREAM','FLOWERS','RADIO','CAFE','TAILOR','BANK','POST OFFICE','FIVE & DIME','MOVIES'],awnC=['#c5221f','#2f6b4a','#27405f','#c9a23a','#7a4a9a'];let shopI=0;
  /* a main-street shop; front faces +z */
  const shop=(par,x,z,ry,o)=>{o=o||{};const g=sub(par,x,0,z,ry),w=o.w||rn(8,10.5),h=o.h||rn(6.5,9.5),dp=11,c=o.c||pick(['#8f4a36','#a35a40','#b9a58a','#7d3f30','#c9b79c']),nm=o.n||shopN[shopI++%shopN.length],aw=pick(awnC);
    bx(w,h,dp,c,0,h/2,0,g);bx(w+.4,.5,dp+.4,'#e9e2d2',0,h+.1,0,g);bx(w-.8,2.5,.12,GLS,0,1.75,dp/2+.02,g);bx(1.1,2.2,.14,'#5a3a26',w*.3,1.2,dp/2+.03,g);bx(w,.5,.2,'#e9e2d2',0,.25,dp/2+.05,g);
    const a=bx(w-.3,.12,2,aw,0,3.25,dp/2+.95,g);a.rotation.x=.32;bx(w-.3,.4,.06,TRIM,0,2.86,dp/2+1.9,g);board(g,nm,Math.min(w-1,7.5),1.25,0,4.5,dp/2+.08,0,{bg:'#f6efd8',fg:'#3a2416'});
    if(h>7.4)[-1,0,1].forEach(k=>win(g,k*w*.3,6.5,dp/2,0,1.1,1.5));return g;};
  const DKR=new THREE.MeshStandardMaterial({color:C('#3a3b40'),roughness:.95});
  /* a city block with a window facade from the shared set */
  const block=(par,x,z,w,h,dp,fi)=>{const f=bt[fi%bt.length],ge=new THREE.BoxGeometry(w,h,dp),uv=ge.attributes.uv,kx=Math.max(1,Math.round(Math.max(w,dp)/14)),ky=Math.max(1,Math.round(h/14));for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*kx,uv.getY(i)*ky);const m=new THREE.Mesh(ge,[f,f,DKR,DKR,f,f]);m.position.set(x,h/2,z);par.add(m);return m;};
  const roofTank=(g,x,y,z,k)=>{k=k||1;const q=sub(g,x,y,z);q.scale.setScalar(k);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>bx(.18,2.4,.18,'#3a3b40',a[0]*1.1,1.2,a[1]*1.1,q));cy(1.7,1.7,3,'#7a5a3c',0,3.9,0,q,10);cy(0,1.9,1.3,'#4a3b2c',0,6.05,0,q,10);cy(1.74,1.74,.12,'#3a2c20',0,3.2,0,q,10);cy(1.74,1.74,.12,'#3a2c20',0,4.7,0,q,10);};
  const church=(par,x,z,ry,c)=>{const g=sub(par,x,0,z,ry);c=c||'#f4f1e8';bx(9,7,17,c,0,3.5,0,g);gb(10,4.2,18,'#4a4f58',0,7,0,g);bx(4,14,4,c,0,7,10.5,g);bx(4.6,.5,4.6,TRIM,0,14.2,10.5,g);bx(3,3,3,c,0,15.9,10.5,g);[0,1,2,3].forEach(i=>{const q=sub(g,0,15.9,10.5,i*PI/2);bx(1.2,1.9,.1,WIN,0,0,1.52,q);});
    const sp2=cy(0,2.5,10,'#4a4f58',0,22.4,10.5,g,4);sp2.rotation.y=PI/4;sp(.35,'#e3c35a',0,27.6,10.5,g,PX);bx(1.6,2.8,.14,'#6b3a2a',0,1.4,12.55,g);[-5.5,-1.5,2.5].forEach(q=>[-1,1].forEach(k=>{const w2=sub(g,k*4.52,3.8,q,k*PI/2);bx(1.1,3,.1,'#3f6f9a',0,0,0,w2);}));return g;};
  const bbW=['FRESH MILK','COLA 5¢','GOOD SOAP','NEW HATS','RADIO SHOW','HOT COFFEE','APPLE PIE','CIRCUS IS COMING','RIDE THE TRAIN','ICE CREAM','SEE THE LAKE','SHOE SHINE'],bbC=[['#f7e8b8','#b3261f'],['#b3261f','#fff4d8'],['#1f4f7a','#fff4d8'],['#2f6b4a','#f7e8b8'],['#f2c53a','#3a2416']];let bbI=0;
  /* a billboard on posts; by default it faces an oncoming train */
  const billboard=(par,x,z,ry,txt,w,h)=>{w=w||11;h=h||4.6;const V=ry==='V',g=sub(par,x,0,z,V?0:ry),c=bbC[bbI%bbC.length],o={bg:c[0],fg:c[1],edge:c[1]};txt=(txt||bbW[bbI%bbW.length]).replace(' ','\n');bbI++;
    if(V){wedge(g,txt,w,h,0,3.2+h/2,0,o);[[0,0],[.707*w,.707*w],[.707*w,-.707*w]].forEach(q=>bx(.3,3.2+h,.3,'#4f3b2a',q[0]+.3,(3.2+h)/2,q[1]*.96,g));return g;}
    [-w*.36,w*.36].forEach(q=>{bx(.3,3.2+h,.3,'#4f3b2a',q,(3.2+h)/2,-.25,g);const br=bx(.2,4,.2,'#4f3b2a',q,1.7,-1.5,g);br.rotation.x=-.7;});board(g,txt,w,h,0,3.2+h/2,0,0,o);bx(w+.7,.3,.5,'#3a2c20',0,3.05,0,g);return g;};
  const bench=(g,x,z,ry,y)=>{const q=sub(g,x,y||0,z,ry);bx(2.2,.1,.55,'#6b4a2c',0,.5,0,q);bx(2.2,.5,.08,'#6b4a2c',0,.85,-.26,q);[-.95,.95].forEach(k=>bx(.1,.5,.5,'#2b2e33',k,.25,0,q));return q;};
  const trunkC=['#6b4a2c','#7d2b2b','#2f4f6b','#3f5a3a','#a8843c','#4a3b2c'];
  const cart=(g,x,z,ry,y)=>{const q=sub(g,x,y||0,z,ry);bx(1.5,.14,2.8,'#3f6b4a',0,.85,0,q);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>{const w=cy(.42,.42,.1,'#c5221f',a[0]*.82,.42,a[1]*1,q,10);w.rotation.z=PI/2;});bx(.08,1.1,.08,'#3f6b4a',0,1.4,-1.36,q);bx(.08,1.1,.08,'#3f6b4a',0,1.4,1.36,q);bx(1.3,.08,.08,'#3f6b4a',0,1.9,-1.36,q);bx(.08,.08,1.4,'#2b2e33',0,.7,-2,q);
    bx(1.1,.7,1.2,trunkC[0],0,1.28,.55,q);bx(1.14,.1,1.24,'#c9a23a',0,1.3,.55,q);bx(.9,.5,.9,trunkC[1],-.1,1.18,-.65,q);bx(.7,.42,.5,trunkC[2],.1,1.86,.5,q);bx(.2,.5,.7,trunkC[4],0,1.68,-.6,q);return q;};
  const bag=(g,x,z,y,i)=>{bx(.22,.5,.7,trunkC[(i||0)%6],x,(y||0)+.27,z,g);bx(.06,.1,.2,'#22252b',x,(y||0)+.57,z,g);};
  const lamp=(g,x,z,y,h)=>{h=h||4;cy(.07,.1,h,'#22352b',x,(y||0)+h/2,z,g,6);sp(.26,'#fff3c4',x,(y||0)+h+.2,z,g,PG);cy(.3,.1,.14,'#22352b',x,(y||0)+h+.5,z,g,6);};
  const tri=(par,a,b,c,col,mat)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,0,0,0,0],2));g.computeVertexNormals();return pm(g,col,0,0,0,par,mat||PMD);};
  /* a flat strip of road between two points of a group */
  const roadSeg=(par,x1,z1,x2,z2,w,y,mat)=>{const dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),nx=-dz/L*w/2,nz2=dx/L*w/2,g=new THREE.BufferGeometry();y=y||.1;g.setAttribute('position',new THREE.Float32BufferAttribute([x1+nx,y,z1+nz2,x1-nx,y,z1-nz2,x2+nx,y,z2+nz2,x2-nx,y,z2-nz2],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,0,L/12,1,L/12],2));g.setIndex([0,2,1,1,2,3]);g.computeVertexNormals();const m=new THREE.Mesh(g,mat||G.roadO);par.add(m);return m;};
  const barn=(par,x,z,ry,o)=>{o=o||{};const g=sub(par,x,0,z,ry),c=o.c||'#b3261f',w=o.w||12,l=o.l||17,h=o.h||7;bx(w,h,l,c,0,h/2,0,g);gb(w+1,h*.72,l+1,'#4a4038',0,h,0,g);
    [1,-1].forEach(k=>{bx(4.2,4.6,.12,TRIM,0,2.3,k*(l/2+.02),g);bx(3.8,4.2,.14,c,0,2.3,k*(l/2+.03),g);[-1,1].forEach(q=>{const d=bx(.2,5.6,.16,TRIM,0,2.3,k*(l/2+.05),g);d.rotation.z=q*.74;});bx(1.6,1.6,.14,TRIM,0,h+1.6,k*(l/2+.03),g);bx(1.2,1.2,.16,'#3a2c20',0,h+1.6,k*(l/2+.04),g);});
    [-1,1].forEach(k=>[-l*.3,0,l*.3].forEach(q=>{bx(.12,1.3,1.3,TRIM,k*(w/2+.02),3.4,q,g);bx(.14,1,1,'#3a2c20',k*(w/2+.03),3.4,q,g);}));return g;};
  const silo=(par,x,z,h)=>{h=h||13;cy(2.4,2.4,h,'#d9d6cc',x,h/2,z,par,12);const d=sp(2.4,'#8a9aa8',x,h,z,par,PX);d.scale.y=.55;for(let y=2;y<h;y+=2.6)cy(2.44,2.44,.12,'#8a8f98',x,y,z,par,12);};
  const haystack=(par,x,z,k)=>{k=k||1;const m=sp(2.2*k,'#d9bd62',x,.9*k,z,par);m.scale.y=1.05;cy(0,1.2*k,1.2*k,'#c9aa50',x,3.2*k,z,par,7);};
  const scarecrow=(par,x,z,ry)=>{const g=sub(par,x,0,z,ry);bx(.12,2.6,.12,'#6b4a2c',0,1.3,0,g);bx(2.2,.1,.1,'#6b4a2c',0,2,0,g);bx(.7,.9,.3,'#c5221f',0,1.75,0,g);bx(.9,.22,.26,'#c5221f',-.75,2,0,g);bx(.9,.22,.26,'#c5221f',.75,2,0,g);bx(.56,.7,.26,'#2f4f8a',0,1,0,g);sp(.26,'#e3c98a',0,2.5,0,g);cy(.2,.24,.24,'#c9a23a',0,2.78,0,g,8);cy(.46,.46,.04,'#c9a23a',0,2.68,0,g,8);[-1.2,1.2].forEach(k=>bx(.1,.3,.1,'#d9bd62',k,1.94,0,g));return g;};
  const rowboat=(par,x,z,ry,c,y)=>{const g=sub(par,x,y||0,z,ry);bx(1.3,.42,2.6,c||'#f1ede4',0,.2,0,g);const b=bx(.92,.42,.92,c||'#f1ede4',0,.2,-1.3,g);b.rotation.y=PI/4;bx(1.1,.06,.3,'#8a6a3a',0,.36,.2,g);bx(1.34,.08,2.64,'#6b4a2c',0,.43,0,g);return g;};
  const sailboat=(par,x,z,ry,c,y)=>{const g=sub(par,x,y||0,z,ry);bx(2.4,1.1,7,'#f4f1e8',0,.3,0,g);const b=bx(1.7,1.1,1.7,'#f4f1e8',0,.3,-3.5,g);b.rotation.y=PI/4;bx(2.44,.14,7.04,c||'#27405f',0,.86,0,g);bx(1.4,.6,2.2,'#8a6a3a',0,1.1,.9,g);bx(.14,10.5,.14,'#8a6a3a',0,6,-.6,g);tri(g,[0,1.9,-.5],[0,11,-.5],[0,1.9,3.3],'#fbf7ee');tri(g,[0,1.9,-.8],[0,9,-.8],[0,1.9,-3.4],c==='#c5221f'?'#f2c53a':'#fbf7ee');return g;};
  const canalBoat=(par,x,z,ry,c,y)=>{const g=sub(par,x,y||0,z,ry);bx(3.4,1.3,14,'#3a2c20',0,.3,0,g);const b=bx(2.4,1.3,2.4,'#3a2c20',0,.3,-7,g);b.rotation.y=PI/4;bx(3.5,.16,14.1,c||'#b3261f',0,.98,0,g);bx(2.8,1.5,7.5,c||'#b3261f',0,1.75,1.2,g);bx(3,.14,7.9,'#2f6b4a',0,2.56,1.2,g);[-2,0,2,4].forEach(q=>[-1,1].forEach(k=>bx(.08,.6,.8,'#f7e8b8',k*1.42,1.85,q,g)));
    bx(1.6,.5,2,'#c9a23a',0,1.25,-4.6,g);bx(1.2,.5,1.2,'#8a6a3a',.4,1.25,-3,g);cy(.16,.16,.9,'#22252b',.8,3,3.6,g,6);bx(.1,.1,2.2,'#8a6a3a',0,1.9,6.4,g);fig(g,0,5.7,0,{shirt:'#2f4f8a',hat:'#c9a23a'}).position.y=1.05;return g;};
  /* a road over the tracks with gates down and flashing lights */
  const lightsOn=[];
  const crossing=(d,fn)=>{[[d-170,d+60,-240,-37],[d-40,d+40,-37,240]].forEach(q=>clear.push([d-9,d+9,q[2],q[3]]));whistle(d-150);
    const flashA=new THREE.Group(),flashB=new THREE.Group();
    const g=place(d,0,g=>{roadSeg(g,-240,0,-4.3,0,7);roadSeg(g,TB+4.3,0,240,0,7);[[-3.4,-1],[-.6,.6],[1,4.5],[4.9,6.1],[6.5,8.9]].forEach(q=>bx(q[1]-q[0],.3,7,'#5a4634',(q[0]+q[1])/2,.17,0,g));
      [[-7,1],[TB+7,-1]].forEach(q=>{const x=q[0],k=q[1],zz=k*4.6;cy(.1,.12,4.2,'#d8dade',x,2.1,zz,g,6);[-1,1].forEach(r=>{const b=bx(2.6,.34,.08,'#fbf9f2',x,3.7,zz+k*.1,g);b.rotation.z=r*.72;});bx(1.7,.12,.1,'#22252b',x,2.7,zz+k*.08,g);
          [-1,1].forEach(r=>{cy(.3,.3,.14,'#22252b',x+r*.62,2.7,zz+k*.12,g,10).rotation.x=PI/2;sp(.2,'#5a1410',x+r*.62,2.7,zz+k*.2,g);sp(.24,'#ff2a1a',x+r*.62,2.7,zz+k*.22,r<0?flashA:flashB,PG);cy(.3,.3,.14,'#22252b',x+r*.62,2.7,zz-k*.12,g,10).rotation.x=PI/2;sp(.24,'#ff2a1a',x+r*.62,2.7,zz-k*.22,r<0?flashA:flashB,PG);});
          bx(.5,1.3,.5,'#d8dade',x,.65,-zz*.78,g);for(let i=0;i<6;i++)bx(.13,.16,1.1,i%2?'#fbf9f2':'#c5221f',x,1.15,-zz*.78+k*(.5+i*1.1),g);bx(.4,.5,.5,'#22252b',x,1.15,-zz*.78-k*.5,g);});
      if(fn)fn(g);});
    const fg=place(d,0,null,live);fg.add(flashA,flashB);fuse(flashA);fuse(flashB);cullAdd(fg,d,d,900);lightsOn.push({d,a:flashA,b:flashB});return g;};
  /* cars waiting at a crossing: side -1 = left of the line, +1 = right; n = how far back in the queue */
  const waitCar=(g,side,n,c,kind)=>side<0?car50(g,c,-10.5-n*6.4,1.75,-PI/2,kind):car50(g,c,TB+10.5+n*6.4,-1.75,PI/2,kind);
  /* ================= scenery, zone by zone ================= */
  const hay=[],farH=[],farR=[];
  const farHouse=(d,o)=>{const p=otP(d,o,gy(d,o)),w=rn(7,11),h=rn(4.5,6.5),l=rn(8,12),ry=otYaw(d)+(R()<.5?0:PI/2);farH.push({d,p:p.clone().setY(p.y+h/2),sx:w,sy:h,sz:l,ry,c:pick(houseC)});farR.push({d,p:p.clone().setY(p.y+h+1.5),sx:w*.74,sy:3,sz:l*.74,ry:ry+PI/4,c:pick(roofC)});};
  const maxR=d=>d>=lakeFrom?shore(d)-34:400;
  const scatter=()=>OTZ.forEach(z=>{const a=z[0],b=z[1],k=z[2],L=b-a;
    const rO=()=>{const u=R();return u<.4?rn(13.5,27):40+Math.pow(R(),2.1)*360;},lO=()=>-(38+Math.pow(R(),2.1)*360);
    const T=(n,f)=>{for(let i=0;i<n;i++){const d=rn(a,b),o=R()<.5?lO():rO();if(o>maxR(d)||!free(d,o))continue;f(d,o);}};
    if(k==='woods'){T(L*1.05,(d,o)=>R()<.3?pine(d,o):tree(d,o));for(let i=0;i<L*.3;i++){const d=rn(a,b),o=R()<.6?-rn(7,37):rn(13,28);if(free(d,o)){if(R()<.25)bush(d,o,.3,pick(['#f2e36a','#fbf7ee','#b79ad8','#e58a8a']));else bush(d,o);}}
      for(let i=0;i<L*.02;i++){const d=rn(a,b),o=-rn(8,34);if(free(d,o))place(d,o,g=>{const l=cy(.3,.34,3.4,'#5b4630',0,.32,0,g,7);l.rotation.z=PI/2;l.rotation.y=rn(0,3);sp(.9,'#8a8780',rn(-2,2),.3,rn(-2,2),g).scale.y=.6;});}}
    if(k==='hills'||k==='tunnel'){const tn=k==='tunnel';for(let i=0;i<L*1.15;i++){const d=rn(a+(tn?8:0),b-(tn?8:0)),u=Math.pow(R(),1.7)*460,o=tn&&R()<.25?rn(-36,24):(R()<.5?-(36+u):24+u),e=o<0?HL-o:o-HR;if(!free(d,o)||!tn&&cutK(d)>.4&&e<13)continue;pine(d,o,rn(.9,1.9));}
      if(!tn){for(let i=0;i<L*.16;i++){const d=rn(a,b),o=R()<.5?-rn(8,33):rn(12,22);if(free(d,o))bush(d,o,rn(.5,1.5),R()<.6?pick(['#8a8780','#7d7a74','#9a958c']):0);}}}
    if(k==='town'){T(L*.24,(d,o)=>tree(d,o));for(let i=0;i<L*.09;i++){const d=rn(a,b),o=sgn()*rn(115,330);if(o<maxR(d)&&free(d,o))farHouse(d,o);}
      const ctr=(a+b)/2;
      for(let d=a+14;d<b-12;d+=rn(14,18)){if(nearSt(d,10))continue;if(free(d,-48))place(d,-rn(46,52),g=>{house(g,0,0,PI/2);if(R()<.5)bush(d+rn(-3,3),-40,.8);},mid);if(free(d+6,-82)&&R()<.7)place(d+6,-rn(78,92),g=>house(g,0,0,PI/2),mid);
        if(Math.abs(d-ctr)>(L>600?120:70)||nearSt(d,30)){if(free(d,52)&&52<maxR(d))place(d,rn(50,56),g=>house(g,0,0,-PI/2),mid);}if(free(d+9,88)&&88<maxR(d)&&R()<.7)place(d+9,rn(84,96),g=>house(g,0,0,-PI/2),mid);}
      for(let d=ctr-(L>600?118:68);d<ctr+(L>600?118:68);d+=10.6)if(!nearSt(d,30)&&free(d,46))place(d,45.6,g=>shop(g,0,0,-PI/2,{w:10.2}),mid);
      if(free(ctr+150,-70))place(ctr+150,-72,g=>church(g,0,0,PI/2),mid);
      for(let d=a+10;d<b-10;d+=rn(11,19)){const rt=R()<.5,o=rt?rn(15,25):-rn(14,30);if(!free(d,o)||nearSt(d,8))continue;const q=(R()*6)|0;place(d,o,g=>{
          if(q===0){[-1.6,1.6].forEach(x=>bx(.1,2.2,.1,'#8a8278',0,1.1,x*1.6,g));bx(.04,.04,5.2,'#d8dade',0,2.15,0,g);[-1.6,-.5,.6,1.7].forEach((x,i)=>bx(.05,i%2?.9:.6,.8,pick(['#fbf7ee','#c5221f','#2f6fa8','#e3b93a']),0,i%2?1.68:1.83,x,g));}
          else if(q===1){for(let i=0;i<4;i++)bx(4.4,.2,.5,'#6b4f38',0,.1,i*1.1-1.6,g);for(let i=0;i<16;i++)sp(.22,i%3?'#3f8a3a':'#c5221f',-2+(i%4)*1.3,.35,((i/4)|0)*1.1-1.6,g);}
          else if(q===2){bx(.1,2.4,.1,'#c5221f',-1.3,1.2,0,g).rotation.z=.18;bx(.1,2.4,.1,'#c5221f',1.3,1.2,0,g).rotation.z=-.18;bx(2.9,.1,.1,'#c5221f',0,2.36,0,g);[-.4,.4].forEach(x=>{bx(.03,1.6,.03,'#55504a',x,1.56,0,g);});bx(1,.06,.3,'#6b4a2c',0,.76,0,g);fig(g,rn(1.5,3),rn(-2,2),rn(0,6),{k:.6,shirt:pick(dressC)});}
          else if(q===3){bx(2.4,2,2.8,pick(houseC),0,1,0,g);gb(2.8,1,3.2,'#5a4a42',0,2,0,g);bx(.8,1.5,.08,'#6b3a2a',1.22,.75,0,g).rotation.y=PI/2;}
          else if(q===4){bx(1,.7,1.2,'#b3261f',0,.35,0,g);gb(1.2,.5,1.4,'#4a4038',0,.7,0,g);bx(.3,.26,.6,'#8a5a34',1.2,.3,.2,g);bx(.22,.22,.26,'#8a5a34',1.2,.5,-.1,g);}
          else{for(let i=0;i<7;i++)sp(.3,pick(['#e58a8a','#f2e36a','#fbf7ee','#b79ad8']),rn(-2,2),.3,rn(-2,2),g);fig(g,rn(-1,1),rn(-1,1),rn(0,6),{k:.58,shirt:pick(dressC)});fig(g,rn(2,3),rn(-1,1),rn(0,6),{k:.66,shirt:pick(dressC),dress:1});}});}
      for(let d=a;d<b;d+=38){if(free(d,28.4))place(d,28.6,g=>lamp(g,0,0));if(R()<.5&&free(d+12,28)&&!nearSt(d+12,0))place(d+12,27.8,g=>car50(g,0,0,0,R()<.5?0:PI,R()<.2?'truck':'car'));}}
    if(k==='city'){const bigC=a<0||a>12000||a===9350,dc=a>12000;
      /* a yard track on the left with parked freight cars */
      {const segs=[];let d0=a+24;STN.filter(q=>q.d>a-80&&q.d<b+220).sort((x,y)=>x.d-y.d).forEach(q=>{const s0=q.d-(q.pass?70:204),s1=q.d+(q.pass?50:60);if(s0>d0+90)segs.push([d0,Math.min(s0,b-24)]);d0=Math.max(d0,s1);});if(b-24>d0+90)segs.push([d0,b-24]);
        segs.forEach(q=>{siding(q[0],q[1],-31);for(let d=q[0]+12;d<q[1]-12;d+=13){if(R()<.3){d+=rn(8,40);continue;}if(free(d,-31))place(d,-31,g=>freightCar(g,0,pick(['box','box','tank','gon','flat','box']),pick(['#8f4a36','#6b4a3a','#3f6b4a','#27405f','#e3b93a','#22252b'])));}});}T(L*.05,(d,o)=>{if(Math.abs(o)<60)tree(d,o,rn(.7,1));});
      for(let side=-1;side<=1;side+=2)for(let row=0;row<4;row++)for(let d=a+8;d<b-8;){const dp=rn(14,26),w=rn(14,22),o0=side<0?-(38+w/2+rn(0,5)+row*rn(34,44)):41+w/2+rn(0,4)+row*rn(34,44),o=row>1?o0*rn(1.2,2.3):o0,dd=d+dp/2;d+=dp+rn(1,row?16:5);
          if(side>0&&Math.abs(o)+w/2>maxR(dd)||Math.abs(o)>330||!free(dd,o)||nearSt(dd,-20)&&side>0&&row===0)continue;const h=row===0?rn(9,22):rn(12,bigC?64:34)*(dc&&row>1?1.4:1),fi=pick([2,2,2,3,0,3,2]);
          place(dd,o,g=>{block(g,0,0,w,h,dp,fi);if(row<2&&R()<.4)roofTank(g,rn(-w*.25,w*.25),h,rn(-dp*.25,dp*.25),rn(.9,1.3));if(row<2&&R()<.3){bx(2.4,3,2.4,'#6b6257',w*.2,h+1.5,-dp*.2,g);}if(row<2&&R()<.22)cy(.7,.9,7,BRK,-w*.3,h+3.5,dp*.3,g,8);
            if(row===0&&R()<.3)billboard(g,-side*(w/2-.6),0,-side*PI/2-PI/2+PI/2,0,Math.min(dp-2,11),4.4).position.y=h-3.2;},big);}
      for(let i=0;i<Math.max(1,Math.round(L/260));i++){const d=rn(a+40,b-40),sd=i%2?1:-1,o=sd*rn(64,80);if(free(d,o)&&o<maxR(d)){clear.push([d-16,d+16,o-12,o+12]);place(d,o,g=>church(g,0,0,sd<0?PI/2:-PI/2,i%2?'#a35a40':0),big);}}
      for(let d=a+30;d<b-20;d+=rn(150,200))if(free(d,18)&&!nearSt(d,10))place(d,rn(13.5,17),g=>billboard(g,0,0,'V',0,9.5,4.2));
      for(let d=a+6;d<b;d+=36)if(free(d,28.5))place(d,28.7,g=>lamp(g,0,0));
      for(let d=a+12;d<b-10;d+=rn(26,44)){if(nearSt(d,6))continue;const q=(R()*5)|0,lf=R()<.4,o=lf?-rn(7,12):rn(14,25);if(!free(d,o))continue;place(d,o,g=>{
          if(q===0)for(let i=0;i<6;i++)bx(1,1,1,pick(['#a8843c','#8a6a3a','#6b4a2c']),(i%3)*1.1-1,.5+((i/3)|0),rn(-.4,.4),g);
          else if(q===1){for(let i=0;i<5;i++){cy(.42,.42,1.1,pick(['#6b4a2c','#2f4f6b','#7d2b2b']),rn(-1.6,1.6),.55,rn(-1.4,1.4),g,8);}}
          else if(q===2&&!lf)car50(g,0,0,0,R()<.5?0:PI,'truck');
          else if(q===3&&!lf){bx(5,2.6,7,'#6b6257',0,1.3,0,g);gb(5.6,1.3,7.6,'#3f4650',0,2.6,0,g);const m=sp(2.2,'#22252b',5,.4,0,g);m.scale.set(1,.5,1.3);}
          else{bx(.3,.9,.3,'#c5221f',0,.45,0,g);sp(.2,'#c5221f',0,1,0,g);fig(g,1.4,0,rn(0,6),{hat:pick(hatC)});}});}}
    if(k==='farm'||k==='lake'||k==='canal'){const lake=k==='lake';
      T(L*(k==='canal'?.3:.1),(d,o)=>{if(lake&&o>0)return;if(Math.abs(o)>45)tree(d,o);});
      for(let i=0;i<L*.03;i++){const d=rn(a,b),o=sgn()*rn(125,330);if(o<maxR(d)&&(o<0||!lake)&&free(d,o))farHouse(d,o);}
      for(let d=a+rn(120,260),i=0;d<b-120;d+=rn(330,460),i++){const lf=lake||k==='canal'?k==='canal'?false:true:i%2===0,o=lf?-rn(60,74):rn(64,78);if(!free(d,o)||!free(d+30,o)||!free(d-30,o))continue;clear.push([d-40,d+44,o-26,o+26]);
        place(d,o,g=>{const f=lf?1:-1;barn(g,0,0,0,{c:i%3===2?'#f1ede4':'#b3261f'});silo(g,f*-9.5,-5);house(g,f*4,26,f*PI/2,{two:true,c:'#f1ede2'});haystack(g,f*12,-14);pen(g,f*8,-9,f*24,6,'white');for(let j=0;j<5;j++)sheep(g,f*rn(10,22),rn(-7,4),rn(0,6));
          for(let j=0;j<6;j++)bx(.16,.22,.3,j%2?'#fbf7ee':'#a8743f',f*rn(4,9),.14,rn(8,16),g);fig(g,f*7,12,rn(0,6),{shirt:'#2f4f8a',hat:'#c9a23a'});tree(d-20,o-f*14,1.5);tree(d+38,o+f*10,1.3);tree(d+40,o-f*8,1.6);},mid);}
      for(let d=a+60;d<b-40;d+=rn(170,260)){const o=R()<.5&&k!=='canal'?-rn(18,60):rn(42,110);if(!free(d,o)||lake&&o>0)continue;for(let j=0;j<9;j++)hay.push({d,p:otP(d+rn(-22,22),o+rn(-9,9),.3),ry:rn(0,3)});if(R()<.5)place(d+rn(-10,10),o,g=>haystack(g,0,0,rn(.8,1.2)));}
      if(k==='farm'){[a+L*.3,a+L*.72].forEach((d,i)=>{const o=i?-17:17.5;if(free(d,o))place(d,o,g=>scarecrow(g,0,0,i?-PI/2:PI/2));});
        for(let d=a+90;d<b-60;d+=rn(240,330)){if(!free(d,20)||!free(d+20,20))continue;place(d,20.5,g=>{pen(g,-6.5,-14,7,14,'wire');for(let j=0;j<6;j++)sheep(g,rn(-5,5.5),rn(-12,12),rn(0,6));});}
        for(let d=a+40;d<b-20;d+=rn(300,420))if(free(d,19))place(d,rn(13.5,17),g=>billboard(g,0,0,'V',0,9.5,4.2));}}
    if(k==='canal'){for(let d=a+40;d<b-30;d+=rn(22,36)){const o=-rn(31,40);if(free(d,o))tree(d,o,rn(.9,1.4),pick(['#6a9a3e','#7aa648','#5a8f3a']));}
      for(let d=a+30;d<b;d+=rn(12,22)){const o=R()<.5?-rn(4.6,5.8):-rn(29.4,31);if(free(d,o)){if(R()<.5)bush(d,o,.28,pick(['#f2e36a','#fbf7ee','#b79ad8']));else bush(d,o,rn(.4,.7));}}
      [a+230,a+560,a+1040].forEach((d,i)=>{if(free(d,CN))place(d,CN,g=>canalBoat(g,-3.4,0,i%2?PI:0,['#2f6b4a','#27405f','#b3261f'][i],-.75));});
      for(let i=0;i<10;i++){const d=rn(a+40,b-40);if(free(d,CN))place(d,-rn(15,25),g=>{for(let j=0;j<3;j++){sp(.24,'#fbf7ee',j*.9,-.52,rn(-.5,.5),g).scale.set(.8,.7,1.4);sp(.12,'#e3b93a',j*.9,-.36,-.36,g);}});}
      for(let d=a+90;d<b-60;d+=rn(150,230))if(free(d,-8.6))place(d,-8.6,g=>{fig(g,rn(-1,1),0,rn(0,6),{shirt:pick(suitC),hat:pick(hatC)});if(R()<.5){bx(.06,2.6,.06,'#8a6a3a',-2.6,1.5,.3,g).rotation.z=-.9;fig(g,-1.4,1.2,PI/2,{sit:1,k:.7,shirt:pick(dressC),hat:'#c9a23a'}).position.y=-.25;}});}
    if(k==='lake'){for(let d=a+20;d<b-10;d+=rn(14,24)){const o=rn(13,shore(d)-25);bush(d,o,rn(.4,.8),pick(['#8fa85a','#a8b86a','#7a9a4a']));}
      for(let d=a+70;d<b-60;d+=rn(110,170)){const o=shore(d)-rn(8,18);if(!free(d,o)||shore(d)>70)continue;const q=(R()*3)|0;place(d,o,g=>{g.position.y=-.55;
          if(q===0){cy(.05,.05,2.3,'#fbf7ee',0,1.15,0,g,5);cy(0,1.7,.6,pick(['#c5221f','#2f6fa8','#e3b93a']),0,2.4,0,g,8);bx(1.6,.05,2.2,'#f2c53a',1.2,.04,.4,g);fig(g,1.2,.4,0,{sit:1,shirt:pick(dressC)}).position.y=-.2;fig(g,-1.6,1,rn(0,6),{k:.55,shirt:pick(dressC)});sp(.3,'#c5221f',-2.6,.3,-.6,g);}
          else if(q===1){rowboat(g,0,0,rn(0,3),pick(['#f1ede4','#2f6fa8','#c5221f']));rowboat(g,3,1.5,rn(0,3),'#2f6b4a');}
          else{bx(.5,.5,3.4,'#8a7a66',0,.2,0,g).rotation.y=rn(0,3);fig(g,1.6,0,rn(0,6),{shirt:'#f0ead8',hat:'#c9a23a'});fig(g,2.5,.6,rn(0,6),{k:.6,shirt:pick(dressC),dress:1});}});}}
  });
  /* ================= stations ================= */
  G.plat='#b9b2a4';G.plank='#9a7a56';G.roof=new THREE.MeshStandardMaterial({color:C('#3f5a4a'),roughness:.7,side:THREE.DoubleSide});G.edge='#f1ede2';
  const clockM=new THREE.MeshBasicMaterial({map:cvs(128,128,(c,w,h)=>{c.fillStyle='#3a2c20';c.fillRect(0,0,w,h);c.fillStyle='#fbf7e6';c.beginPath();c.arc(64,64,58,0,7);c.fill();c.strokeStyle='#22252b';c.lineWidth=5;c.stroke();c.fillStyle='#22252b';for(let i=0;i<12;i++){c.save();c.translate(64,64);c.rotate(i*PI/6);c.fillRect(-3,-52,6,i%3?9:16);c.restore();}
    c.lineCap='round';c.lineWidth=8;c.beginPath();c.moveTo(64,64);c.lineTo(40,44);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(64,64);c.lineTo(98,40);c.stroke();c.beginPath();c.arc(64,64,6,0,7);c.fill();})});
  const clockFace=(g,x,y,z,ry,sz)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),clockM);m.position.set(x,y,z);m.rotation.y=ry;g.add(m);};
  const nameO={bg:'#f6efd8',fg:'#3a2416',edge:'#3a2416'};
  const platform=(o1,o2,a,b,mat)=>{gs(o1,o2,a,b,mat,.5,.5,10,det);det.add(vs(at(o1,0),at(o1,.5),a,b,mat,10));det.add(vs(at(o2,0),at(o2,.5),a,b,mat,10));const e=o1<0?o2:o1,k=o1<0?-1:1;det.add(vs(at(e+k*.15,.52),at(e+k*.5,.52),a,b,G.edge,10));
    [a,b].forEach(D=>place(D,(o1+o2)/2,g=>{const r=bx(o2-o1,.5,4,'#b9b2a4',0,.02,D===a?1.9:-1.9,g);r.rotation.x=(D===a?1:-1)*.125;}));};
  const depot=(g,name,o)=>{o=o||{};const L=o.L||34,W=10,H=6.4,c=o.c||BRK;bx(W+.6,.6,L+.6,'#8a8278',0,.3,0,g);bx(W,H,L,c,0,.6+H/2,0,g);const rf=gb(W+5,3.6,L+4,'#4a4f58',0,.6+H,0,g);bx(W+5.2,.3,L+4.2,'#e9e2d2',0,.55+H,0,g);
    bx(3,4.6,7,c,-W/2-1.2,2.9,3,g);bx(3.4,.3,7.4,'#4a4f58',-W/2-1.2,5.3,3,g);[1,3,5].forEach(q=>bx(.1,1.8,1.5,WIN,-W/2-2.72,3,q*1-.01+0,g));
    for(let z=-L/2+3;z<L/2-2;z+=4.2){if(Math.abs(z-3)<4.4)continue;const dr=Math.abs(z+6)<2.2;[-1,1].forEach(k=>{const q=sub(g,k*(W/2+.01),0,z,k*PI/2);if(dr&&k<0){bx(1.8,2.9,.12,'#5a3a26',0,2.05,0,q);bx(2.1,.2,.16,TRIM,0,3.6,0,q);}else{bx(1.3,2.4,.1,WIN,0,3.3,0,q);bx(1.6,.16,.14,TRIM,0,4.58,0,q);bx(1.6,.16,.16,TRIM,0,2.04,0,q);bx(.08,2.4,.13,TRIM,0,3.3,0,q);}});}
    /* clock tower */
    bx(4.6,15,4.6,c,0,7.5,-6,g);bx(5.2,.5,5.2,'#e9e2d2',0,15.1,-6,g);const cap=cy(0,3.7,4.2,'#4a4f58',0,17.4,-6,g,4);cap.rotation.y=PI/4;sp(.3,'#e3c35a',0,19.7,-6,g,PX);[0,1,2,3].forEach(i=>clockFace(g,Math.sin(i*PI/2)*2.34,12.4,-6+Math.cos(i*PI/2)*2.34,i*PI/2,3.3));
    board(g,name.toUpperCase(),Math.min(17,4+name.length*1.5),2.5,-W/2-2.7,8.6,7,-PI/2,nameO);bx(.2,3,.2,'#3a2c20',-W/2-2.6,6.9,2,g);bx(.2,3,.2,'#3a2c20',-W/2-2.6,6.9,12,g);
    bx(.9,2.6,.9,BRK,3,.6+H+2.6,9,g);return g;};
  const crowd=(d,a,b,o1,o2,n,y)=>{for(let i=0;i<n;i++)person(d,otP(rn(a,b),rn(o1,o2),y===undefined?.5:y),R()<.12?{child:1,k:rn(.55,.7)}:0);};
  STN.forEach((st,si)=>{const D=st.d,up=st.n.toUpperCase();
    if(st.pass){const a=D-46,b=D+30,rt=otZone(D)==='canal',po=x=>rt?TB-x:x,rot=rt?PI:0;clear.push([a-12,b+12,-42,42]);whistle(D-170);if(rt)platform(TB+2.4,TB+8.6,a,b,G.plank);else platform(-8.6,-2.4,a,b,G.plank);
      place(D-8,po(-13.3),g=>{const c=['#e6d9a8','#d9d2c2','#c9b79c','#b7c9a6','#e3c4b4','#d8c9a0'][si%6],tr='#3f5a4a';bx(5.6,.5,11,'#8a8278',0,.25,0,g);bx(5.2,3.1,10.4,c,0,2.05,0,g);gb(8.6,2.1,13.4,tr,0,3.6,0,g);bx(8.8,.14,13.6,TRIM,0,3.58,0,g);for(let z=-5;z<=5;z+=1.25)bx(.06,3.1,.08,'#b9a878',2.63,2.05,z,g);
        bx(1.4,2.5,2.6,c,3.2,1.9,1.5,g);bx(1.7,.16,2.9,tr,3.2,3.2,1.5,g);bx(.1,1.2,1.8,WIN,3.92,2.2,1.5,g);bx(.1,2.1,1.1,'#5a3a26',2.63,1.6,-2.4,g);[-4,4.2].forEach(z=>bx(.1,1.3,1,WIN,2.63,2.3,z,g));[-3,3].forEach(z=>bx(.1,1.3,1,WIN,-2.63,2.3,z,g));bx(.6,1.6,.6,BRK,-1,5,-3,g);
        board(g,up,Math.min(9,2.5+up.length*.66),1.4,.09,6.5,0,PI/2,nameO);board(g,up,Math.min(9,2.5+up.length*.66),1.4,-.09,6.5,0,-PI/2,nameO);[-3,3].forEach(z=>bx(.16,.5,.16,tr,0,5.75,z,g));
        bench(g,3.6,-5.6,PI/2,.5);for(let i=0;i<3;i++)cy(.26,.3,.75,'#b9bec6',3.4+rn(-.3,.3),.9,5+i*.7,g,8,PX);},det,0,rot);
      [D+24,D-34].forEach(dd=>place(dd,po(-7.6),g=>{[-1.9,1.9].forEach(x=>bx(.2,3.6,.2,TRIM,x,2.3,0,g));board2(g,up,Math.min(7,2.2+up.length*.52),1.25,0,3.4,0,0,nameO);}));
      place(D+10,po(-6.6),g=>{cart(g,0,0,0,.5);lamp(g,1.4,-7,.5,3.6);lamp(g,1.4,22,.5,3.6);},det,0,rot);
      const S=waveSite(D);place(D,po(-5),g=>{for(let i=0;i<4;i++)waver(S,g,rn(-1.2,1.6),-14+i*7.5+rn(-1.5,1.5),PI/2+rn(-.5,.5),{y:.5,k:i===2?.62:rn(.92,1.05),dress:i%2,hat:i%2?0:pick(hatC),shirt:i%2?pick(dressC):pick(suitC)});},det,0,rot);
      crowd(D,a+6,b-6,Math.min(po(-7.8),po(-3.6)),Math.max(po(-7.8),po(-3.6)),3);return;}
    const a=D-168,b=D+12,first=si===0,last=D>=OTEND;clear.push([a-30,b+(last?140:50),-74,last?120:76]);
    platform(-9.6,-2.4,a,b,G.plat);platform(TB+2.4,TB+9.4,a,b,G.plat);
    /* canopies: over the back half of each platform, so the people at the edge stay in view */
    [[-9.5,-5.3,-7.4],[11.8,TB+9.6,13.4]].forEach(q=>{const cb=q[0]<0?D-64:b-8;det.add(strip2(at(q[1],4.75),at(q[2],4.35),a+18,cb,G.roof,12));det.add(strip2(at(q[2],4.35),at(q[0],4.75),a+18,cb,G.roof,12));
      for(let d=a+20;d<cb;d+=13)place(d,q[2],g=>{bx(.22,3.9,.22,'#3f5a4a',0,2.45,0,g);bx(q[1]-q[0],.14,.16,'#3f5a4a',(q[0]+q[1])/2-q[2],4.3,0,g);});});
    for(let d=a+34;d<b-6;d+=44){place(d,-7.4,g=>{board2(g,up,Math.min(5.6,2+up.length*.42),1.1,0,3.55,0,0,nameO);if(d>D-64)[-1,1].forEach(k=>bx(.16,3.5,.16,'#3f5a4a',k*Math.min(2.6,.9+up.length*.2),2.25,0,g));});place(d+20,TB+9.3,g=>board(g,up,Math.min(7,2.2+up.length*.52),1.25,0,2.6,0,-PI/2,nameO));place(d+10,-9.5,g=>board(g,up,Math.min(7,2.2+up.length*.52),1.25,0,2.6,0,PI/2,nameO));}
    for(let d=a+26;d<b-10;d+=26){place(d,-8.6,g=>{bench(g,0,0,PI/2,.5);if(R()<.6)bag(g,.9,1.6,.5,(R()*6)|0);});place(d+13,-4.2,g=>lamp(g,0,0,.5,3.4));place(d+8,TB+8.4,g=>bench(g,0,0,-PI/2,.5));}
    [D-30,D-92,D-140].forEach((d,i)=>place(d,-6.4,g=>{cart(g,0,0,i?PI:0,.5);if(i<2){fig(g,1.3,-2.6,PI/2,{y:.5,shirt:'#27405f',legs:'#22304a',cap:'#c5221f'});bag(g,1.9,-1.9,.5,i);bag(g,-1.2,2.4,.5,i+2);bx(.9,.6,.6,trunkC[i+3],-1.3,.8,-2.6,g);}}));
    crowd(D,a+8,b-6,-5.6,-3.4,last||first?22:17);crowd(D,a+20,b-10,-8.8,-6,6);crowd(D,a+10,b-8,TB+3.4,TB+7.4,8);
    tag(st.n,D-60,24,last?46:first?40:27,.8);
    if(first){place(D-44,23.6,g=>{const st2='#b9b2a2',dk='#9a9288';bx(11,19,84,st2,0,9.5,0,g);bx(12,1.2,85,dk,0,19.4,0,g);bx(12,1,85,dk,0,.5,0,g);for(let z=-36;z<=36;z+=8){cy(.8,.9,13,'#cfc8b8',-6.3,8.5,z,g,10);bx(.14,3.2,2,WIN,-5.55,5,z+4,g);bx(.14,3.2,2,WIN,-5.55,11,z+4,g);}bx(2.2,1.2,80,dk,-6.3,15.6,0,g);bx(2.2,1,80,dk,-6.3,1.6,0,g);
        bx(7,7,16,st2,-1,23,0,g);clockFace(g,-4.56,23.4,0,-PI/2,5.4);bx(1,1,18,dk,-4.5,27,0,g);cy(.08,.08,6,'#d8dade',-1,29.5,0,g,5);bx(.06,1.5,2.4,'#b3261f',-1,31.6,-1.3,g);
        board(g,'SOUTH STATION',26,3,-5.72,17.6,0,-PI/2,{bg:'#3a2c20',fg:'#f2d98a',edge:'#f2d98a'});board(g,'BOSTON',9,2.2,0,21,42.2,0,nameO);},big);
      place(-140,TB/2,g=>{board2(g,'TRAINS TO THE WEST',15,2.2,0,8.4,0,0,{bg:'#27405f',fg:'#fff4d8',edge:'#fff4d8'});[-9.4,9.4].forEach(x=>bx(.4,9.6,.4,'#3f5a4a',x,4.8,0,g));bx(19.2,.4,.4,'#3f5a4a',0,9.7,0,g);},big);}
    else if(last){place(D+52,TB/2,g=>{const st2='#cfc8b8',dk='#a8a090';bx(96,24,30,st2,0,12,0,g);bx(98,1.4,32,dk,0,24.6,0,g);bx(98,1.2,32,dk,0,.6,0,g);[-32,-16,0,16,32].forEach(x=>{bx(9,13,.3,WIN,x,9,15.1,g);const t=cy(4.5,4.5,.3,WIN,x,15.5,15.1,g,16);t.rotation.x=PI/2;bx(.4,17,.5,dk,x-5.6,10,15.2,g);bx(.4,17,.5,dk,x+5.6,10,15.2,g);});
        board(g,'CLEVELAND UNION TERMINAL',56,4,0,21.6,15.2,0,{bg:'#3a2c20',fg:'#f2d98a',edge:'#f2d98a'});bx(30,8,20,st2,0,28,-2,g);clockFace(g,0,28.4,8.06,0,6);},big);
      [0,TB].forEach(o=>place(D+10.5,o,g=>{bx(2.6,1.5,1.2,'#c5221f',0,1.1,0,g);bx(3,.5,2.2,'#3a3b40',0,.3,.4,g);[-.9,.9].forEach(x=>{cy(.26,.26,.5,'#22252b',x,1.3,.8,g,8).rotation.x=PI/2;});bx(.3,1.2,.3,'#3a3b40',0,2.4,0,g);sp(.24,'#ff3b30',0,3.1,0,g,PG);}));
      place(D-40,24,g=>depot(g,st.n,{c:'#a35a40'}),mid);}
    else place(D-40,24,g=>depot(g,st.n,{c:['#8f4a36','#a35a40','#9a6a4a','#7d3f30','#b9a58a'][si%5]}),mid);
    /* taxis and trucks on the street side of the depot */
    if(!first)place(D-66,23.5,g=>{car50(g,'#f2c53a',0,0,PI/2);car50(g,0,0,-3.4,PI/2);car50(g,0,.4,29,0,'truck');fig(g,-3,-1.6,0,{hat:pick(hatC)});});
  });
  /* ================= moving things: helpers ================= */
  const puffT=cvs(64,64,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.55,'rgba(245,245,245,.5)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h);});
  /* smoke or mist rising from a point of a group (x,y,z in the group's own frame) */
  const smoke=(d,g,x,y,z,o)=>{o=o||{};g.updateWorldMatrix(true,false);const p=new V3(x,y,z).applyMatrix4(g.matrixWorld),n=o.n||3,L=[];for(let i=0;i<n;i++){const sp2=new THREE.Sprite(new THREE.SpriteMaterial({map:puffT,color:C(o.c||'#e9e6e0'),transparent:true,depthWrite:false,opacity:0}));sp2.userData.dyn=true;sp2.visible=false;live.add(sp2);L.push(sp2);}
    const rise=o.rise||14,s0=o.s||2.2,rate=o.rate||.16,dr=o.drift===undefined?5:o.drift,op=o.op||.6;
    anim.push({d,r:o.range||900,f:t=>{if(o.follow)p.set(x,y,z).applyMatrix4(g.matrixWorld);for(let i=0;i<n;i++){const u=(t*rate+i/n)%1,q=L[i];q.position.set(p.x+u*dr,p.y+u*rise,p.z+u*dr*.4);const sc=s0*(1+3.2*u);q.scale.set(sc,sc,1);q.material.opacity=op*(1-u)*Math.min(1,u*7);}},on:v=>{for(let i=0;i<n;i++)L[i].visible=v;}});};
  /* birds circling: one instanced mesh per flock */
  const wingG=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-.25,-1.5,.55,.1,0,0,.3, 0,0,-.25,0,0,.3,1.5,.55,.1],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,0,0,0,0,0,0,0,0,0,0],2));g.computeVertexNormals();return g;})(),flocks=[];
  const flock=(d,o,y,n,c,r,k)=>{const im=new THREE.InstancedMesh(paint(wingG.clone(),c||'#fbf9f2'),PGD,n),p=otP(d,o,y);im.frustumCulled=false;im.visible=false;live.add(im);flocks.push({d,im,p,n,r:r||16,k:k||1,w:rn(.25,.4)*(R()<.5?-1:1)});};
  /* ================= the things to see ================= */
  const SG={};OTSIGHT.forEach(q=>SG[q[2]]={d:sightD(q),d0:q[0],o:q[1]});const gaps=[];
  /* the big friendly state signs */
  const stateSign=(d,o,ry,name,num,bg,pic)=>{clear.push([d-14,d+14,o-12,o+12]);gaps.push([d-12,d+12]);place(d,o,g=>{g.position.y=gy(d,o);const w=9.8,h=5.6,put=(o2)=>{if(o<0){board2(g,'WELCOME TO\n'+name,w,h,0,1.6+h/2,0,PI/4,o2);[-3.6,3.6].forEach(x=>bx(.34,1.8+h,.34,'#f4f1e8',x*.707,(1.8+h)/2,-x*.707,g));}else{wedge(g,'WELCOME TO\n'+name,w,h,0,1.6+h/2,0,o2);[[0,0],[.707*w,.707*w],[.707*w,-.707*w]].forEach(q=>bx(.34,1.8+h,.34,'#f4f1e8',q[0]+.3,(1.8+h)/2,q[1]*.96,g));}};
      put({hi:1,k:name,bg,fg:'#fff8e2',edge:'#fff8e2',area:[.04,.08,.66,.92],draw:(c,W,H)=>{const cx=W*.82,cy2=H*.42,r=H*.3;c.fillStyle='#fff8e2';c.beginPath();c.arc(cx,cy2,r,0,7);c.fill();c.fillStyle=bg;c.font='800 '+(r*1.5)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(num,cx,cy2+r*.08);pic(c,cx,H*.84,H*.11);}});
      for(let i=0;i<9;i++)sp(.3,pick(['#f2e36a','#fbf7ee','#e58a8a','#c5221f']),o<0?-3+i*.7:-1.5-(i%3)*.5,.3,o<0?3.6-i*.7:-4+i,g);});};
  /* --- water tower (Boston) --- */
  {const q=SG.watertower,d=q.d,o=-9.6;clear.push([d-10,d+10,-18,-3]);place(d,o,g=>{[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>{bx(.34,6.6,.34,'#4f3b2a',a[0]*2.2,3.3,a[1]*2.2,g);});[-1,1].forEach(k=>{const b1=bx(.2,7.4,.2,'#4f3b2a',0,3.3,k*2.2,g);b1.rotation.z=.7;const b2=bx(.2,7.4,.2,'#4f3b2a',k*2.2,3.3,0,g);b2.rotation.x=.7;});
      bx(5.6,.3,5.6,'#4f3b2a',0,6.7,0,g);cy(3.3,3.1,5,'#8a6240',0,9.35,0,g,14);[7.6,9.3,11].forEach(y=>cy(3.36,3.36,.14,'#2b2e33',0,y,0,g,14));cy(0,3.7,2,'#4a3b2c',0,12.85,0,g,14);sp(.25,'#c5221f',0,13.95,0,g);
      const s1=bx(4.4,.34,.34,'#22252b',3.9,6.2,0,g);s1.rotation.z=-.45;bx(.5,.7,.5,'#22252b',5.9,5.1,0,g);bx(.05,2.4,.05,'#8a8278',1.9,5.6,.2,g);for(let y=.6;y<6.6;y+=.6)bx(.6,.06,.06,'#4f3b2a',-2.2,y,2.45,g);board(g,'WATER',4.4,1.4,0,9.5,3.34,0,{bg:'#f6efd8',fg:'#3a2416'});board(g,'WATER',4.4,1.4,0,9.5,-3.34,PI,{bg:'#f6efd8',fg:'#3a2416'});},big);}
  /* --- the railroad crossing --- */
  {const d=SG.crossing.d;gaps.push([d-8,d+8]);crossing(d,g=>{waitCar(g,1,0,'#c5221f');waitCar(g,1,1,'#7fb7b0','wagon');waitCar(g,-1,0,'#e9e2c8');waitCar(g,-1,1,'#27405f','truck');waitCar(g,-1,2,'#c9a23a');});}
  /* --- the shiny diner --- */
  {const d=SG.diner.d,o=-11;clear.push([d-26,d+30,-42,-4]);gaps.push([d-13,d+13]);place(d,o,g=>{const S='#cfd4da';bx(6.6,.5,19,'#8a8278',0,.25,0,g);bx(6.2,3.2,17,S,0,2.1,0,g,PX);[-8.5,8.5].forEach(z=>cy(3.1,3.1,3.2,S,0,2.1,z,g,14,PX));const rf=cy(3.1,3.1,17,'#f1ede2',0,3.7,0,g,14);rf.rotation.x=PI/2;rf.scale.y=.42;[-8.5,8.5].forEach(z=>{const c2=sp(3.1,'#f1ede2',0,3.7,z,g);c2.scale.y=.42;});
      bx(6.3,.5,17.2,'#c5221f',0,1.1,0,g);bx(6.3,.16,17.2,'#c5221f',0,3.2,0,g);bx(.1,1.1,15.4,GLS,3.12,2.35,0,g);for(let z=-7;z<=7;z+=2)bx(.14,1.1,.12,S,3.14,2.35,z,g,PX);bx(.14,2.2,1.2,'#c5221f',3.14,1.6,-5,g);bx(2,.3,2.4,'#9a9388',4,.15,-5,g);
      board(g,'DINER',9,2.2,.6,6.2,0,PI/2,{bg:'#c5221f',fg:'#fff8e2',edge:'#fff8e2'});board(g,'DINER',6,1.7,0,6.1,8.6,0,{bg:'#c5221f',fg:'#fff8e2',edge:'#fff8e2'});board(g,'DINER',6,1.7,0,6.1,-8.6,PI,{bg:'#c5221f',fg:'#fff8e2',edge:'#fff8e2'});[-3,3].forEach(z=>bx(.2,1.2,.2,S,.5,4.6,z,g));
      [[9,-6,'#7fb7b0'],[9,-1.5,'#1d1f22'],[9,3,'#c9a23a'],[9,7.5,'#9fc0d8']].forEach((c,i)=>car50(g,c[2],c[0],c[1],PI/2,i===2?'wagon':'car'));fig(g,5,-3.4,PI/2,{shirt:'#f4f1e8',cap:'#f4f1e8'});fig(g,5.6,1,-PI/2,{dress:1,shirt:'#e3b93a'});
      roadSeg(g,3.2,0,19,0,24,.07,over('#a8a294',0,2));},mid,0,PI);}
  /* --- three deer --- */
  {const d=SG.deer.d;clear.push([d-40,d+40,11.5,29.5]);place(d,17.5,g=>{deer(g,0,-4,2.2,1.6,true);deer(g,4,2,2.6,1.4);deer(g,-.6,6.4,1.9,.9);for(let i=0;i<10;i++)sp(.24,pick(['#f2e36a','#fbf7ee','#b79ad8']),rn(-4,8),.2,rn(-12,12),g);});bush(d-26,24,1.2);bush(d+28,22,1.1);}
  /* winter only (seasons.js): trodden brown ground with straw and hay under the animals, so the white cows and the white horse
     stand out from the snow and the counting still works. Own materials, kept out of the snow tint; under live, so never merged. */
  const wPatch=(d,o,W,L,x0,bales)=>place(d,o,g=>{const w=sub(g,x0||0,0,0);w.userData.snOnly=['winter'];w.visible=false;const M2=c=>{const m=new THREE.MeshStandardMaterial({color:C(c),roughness:1});m.userData.snSkip=true;return m;},mu=M2('#7a5a3c'),st=M2('#b8934e'),hy=M2('#d9b45a');
    const m=new THREE.Mesh(new THREE.BoxGeometry(W,.08,L),mu);m.position.y=.1;w.add(m);for(let i=0;i<10;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(1+(i%3)*.5,.04,.8+(i%4)*.4),st);p.position.set(((i*37)%10/10-.5)*W*.8,.16,((i*53)%10/10-.5)*L*.8);p.rotation.y=i;w.add(p);}
    (bales||[]).forEach(q=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.8,.8,1.1,12),hy);b.rotation.z=PI/2;b.position.set(q[0],.8,q[1]);w.add(b);});},live);
  /* --- the big red barn and four cows --- */
  {const q=SG.barn,d=q.d+8;clear.push(q.o<0?[q.d-60,q.d+76,-100,-4]:[q.d-60,q.d+76,12.6,100]);place(d,q.o<0?-37.5:52,g=>{barn(g,0,0,0,{w:15,l:23,h:9});silo(g,-11.5,-5,15);haystack(g,11,-16);house(g,-4,32,PI/2,{two:true,c:'#f1ede2',roof:'#6b3a30'});},mid,0,q.o<0?0:PI);if(q.o<0){tree(d-26,-70,1.7);tree(d+50,-66,1.5);}
    gaps.push([q.d-24,q.d+16]);place(q.d-4,q.o<0?-13.6:20.8,g=>{pen(g,q.o<0?-8.6:-7.6,-17,q.o<0?9:7.6,17,'white');[cow(g,-3,-10,.5),cow(g,4,-3,2.4),cow(g,-4.5,4,-1.2,true),cow(g,3.4,11.5,3.6)].forEach(c=>c.scale.setScalar(1.4));bx(1,.5,2.6,'#6b4a2c',7.6,.3,0,g);bx(.8,.1,2.4,'#3f8fb0',7.6,.52,0,g);for(let i=0;i<3;i++)bx(1,.45,.5,'#d9c06a',-7.4,.25+i*.02,-13+i*1.1,g);});if(q.o<0)wPatch(q.d-4,-13.6,17,33,.2,[[-6,14]]);}
  /* --- the green tractor --- */
  {const q=SG.tractor;clear.push([q.d-60,q.d+110,13,29]);const g=dyn(q.d-16,20,g=>{g.scale.setScalar(1.4);const G1='#2f8a3a',Y='#f2c53a';bx(1.1,.9,2.6,G1,0,1.5,-.6,g);bx(1.3,.5,1.4,G1,0,1.2,1,g);bx(.9,.7,.5,'#22252b',0,1.5,-2,g);cy(.08,.08,1.3,'#22252b',.3,2.5,-1.2,g,6);bx(1.5,.1,1.2,G1,0,2.9,1,g);[-.7,.7].forEach(x=>bx(.08,1.3,.08,G1,x,2.25,1.5,g));
        [-1,1].forEach(k=>{cy(.95,.95,.5,TY,k*.95,.95,1,g,12).rotation.z=PI/2;cy(.5,.5,.54,Y,k*.95,.95,1,g,10).rotation.z=PI/2;cy(.5,.5,.3,TY,k*.7,.5,-1.6,g,10).rotation.z=PI/2;cy(.24,.24,.34,Y,k*.7,.5,-1.6,g,8).rotation.z=PI/2;bx(.5,.1,1.4,G1,k*.95,2,1,g);});
        fig(g,0,.9,0,{sit:1,shirt:'#2f4f8a',hat:'#c9a23a'}).position.y=1.25;bx(2.6,.1,.1,'#55504a',0,.5,3,g);[-1,-.3,.4,1.1].forEach(x=>bx(.1,.7,.5,'#8a8f98',x,.35,3.2,g));bx(.1,.1,1.6,'#55504a',0,.6,2.2,g);fuse(g);});
    let z=0;ani(q.d,(t,dt)=>{z=Math.min(70,z+1.7*dt);for(let i=0;i<g.children.length;i++){g.children[i].position.z=-z;g.children[i].position.y=Math.sin(t*9)*.03;}},320);anim[anim.length-1].on=v=>{if(!v)z=0;};}
  /* --- horses: two brown, one white --- */
  {const q=SG.horses,d=q.d;clear.push([d-34,d+34,-40,-4]);gaps.push([d-27,d+27]);place(d,-14.6,g=>{pen(g,-9.6,-25,9.6,25,'white');bx(1,.5,2.6,'#6b4a2c',-8,.3,-22,g);haystack(g,-7,21,.6);});wPatch(d,-14.6,18.6,49,0);
    const hs=[];dyn(d,-14.6,g=>{['#7a4a2a','#f4f1e8','#8a5a34'].forEach((c,i)=>{const w=sub(g,0,0,0);horse(w,0,0,0,c,i===1?{mane:'#d9d2c2'}:0);fuse(w);w.scale.setScalar(1.3);hs.push(w);});});
    ani(d,t=>{for(let i=0;i<3;i++){const a=t*.55+i*.62,h=hs[i];h.position.set(5.6*Math.sin(a),Math.abs(Math.sin(t*7+i))*.28,-18*Math.cos(a));h.rotation.y=Math.atan2(-5.6*Math.cos(a),-18*Math.sin(a));h.rotation.x=Math.sin(t*7+i)*.07;}});}
  /* --- the covered bridge over a creek --- */
  {const d=SG.coveredbridge.d;clear.push([d-22,d+22,-260,260],[d-70,d+70,11,60]);place(d,0,g=>{roadSeg(g,-250,0,-4.4,0,8,.07,G.waterO);roadSeg(g,TB+4.4,0,250,0,8,.07,G.waterO);[-4.9,TB+4.9].forEach(x=>{bx(1,2,11,'#9a9288',x,.2,0,g);bx(.6,1.1,5,'#22252b',x+(x<0?-.25:.25),.3,0,g);});
      for(let i=0;i<26;i++){const x=rn(-200,220);if(Math.abs(x-2.7)<9||x>26&&x<41)continue;sp(rn(.5,1.1),pick(['#8a8780','#7d7a74','#9a958c']),x,.1,sgn()*rn(4.2,5.4),g).scale.y=.6;}},big);
    place(d,RDC,g=>{const c='#a8322a',W=8.6,Lb=19;bx(W,.3,Lb,'#6b4f38',0,.2,0,g);[-1,1].forEach(k=>{bx(.3,3.9,Lb,c,k*(W/2-.15),2.25,0,g);for(let z=-6;z<=6;z+=4)bx(.34,.8,1.6,'#3a1c16',k*(W/2-.15),2.9,z,g);bx(2,1.4,Lb-8,'#9a9288',k*(W/2+.6),-.2,0,g);});gb(W+1.4,2.6,Lb+1.2,'#4a4038',0,4.2,0,g);
      [-1,1].forEach(e=>{bx(W,.9,.3,c,0,3.75,e*(Lb/2-.15),g);[-1,1].forEach(k=>bx(1.1,3.9,.3,c,k*(W/2-.55),2.25,e*(Lb/2-.15),g));bx(W+.2,.24,.36,TRIM,0,3.3,e*(Lb/2-.1),g);[-1,1].forEach(k=>bx(.24,3.3,.36,TRIM,k*(W/2-1.1),1.75,e*(Lb/2-.1),g));});},mid);}
  /* --- the drive-in movie --- */
  {const q=SG.drivein,d=q.d;clear.push([d-58,d+56,-110,-8]);place(d,-38,g=>{roadSeg(g,0,46,0,-46,58,.07,over('#a8a294',0,2));
      bx(1,13,27,'#f4f1e8',-30,10,0,g);[-11,0,11].forEach(z=>{bx(.5,3.6,.5,'#55504a',-30,1.8,z,g);const b=bx(.4,12,.4,'#55504a',-33.4,5.4,z,g);b.rotation.z=-.6;});
      board(g,'',25,11.5,-29.4,10,0,PI/2,{hi:1,k:'movie',bg:'#27405f',edge:0,draw:(c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2c5fae');gr.addColorStop(.62,'#f3b56b');gr.addColorStop(.63,'#1f6f8a');gr.addColorStop(1,'#124a66');c.fillStyle=gr;c.fillRect(0,0,W,H);c.fillStyle='#fff3b0';c.beginPath();c.arc(W*.76,H*.3,H*.15,0,7);c.fill();
          c.fillStyle='#5a3a26';c.beginPath();c.moveTo(W*.26,H*.7);c.lineTo(W*.56,H*.7);c.lineTo(W*.5,H*.82);c.lineTo(W*.31,H*.82);c.fill();c.fillStyle='#fbf7ee';c.beginPath();c.moveTo(W*.41,H*.16);c.lineTo(W*.41,H*.66);c.lineTo(W*.56,H*.66);c.fill();c.fillStyle='#e9d9b8';c.beginPath();c.moveTo(W*.39,H*.26);c.lineTo(W*.39,H*.66);c.lineTo(W*.28,H*.66);c.fill();c.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<6;i++)c.fillRect(W*(.08+i*.15),H*(.86+(i%2)*.05),W*.09,H*.015);}});
      const cc=carC;for(let r=0;r<3;r++)for(let i=0;i<5;i++){if(r===2&&i===2)continue;const x=-15+r*10.5,z=-26+i*13+((r%2)*3);car50(g,cc[(r*5+i)%cc.length],x,z,PI/2,(r+i)%5===0?'wagon':'car');bx(.1,1.5,.1,'#8a8f98',x-1,.75,z+1.9,g);bx(.24,.3,.2,'#22252b',x-1,1.5,z+1.9,g);}
      bx(4,3,4,'#f1ede2',18,1.5,-34,g);gb(4.6,1.2,4.6,'#c5221f',18,3,-34,g);bx(.1,1,1.6,GLS,20.02,2,-34,g);board2(g,'DRIVE-IN\nMOVIES',8.4,3.4,11,5,40,PI/4,{bg:'#f2c53a',fg:'#7d2b2b',edge:'#7d2b2b'});[-3,3].forEach(x=>bx(.3,3.6,.3,'#55504a',11+x*.707,1.8,40-x*.707,g));},mid);}
  /* --- boats under the river bridge --- */
  const drift=[];
  const floatBoat=(d,o,y,build,vx,range)=>{const g=dyn(d,o,g=>{build(sub(g,0,0,0,vx>=0?-PI/2:PI/2));fuse(g);},y,0,1500);drift.push({g,x0:g.position.x,y0:g.position.y,z0:g.position.z,vx:vx||0,ph:rn(0,6),r:range||40,ax:Math.cos(g.rotation.y),az:-Math.sin(g.rotation.y),d});return g;};
  {const d0=SG.riverbridge.d0;[[d0+34,70,'#c5221f',1.6],[d0+70,150,'#27405f',-1.2],[d0+96,-80,'#2f6b4a',1],[d0+50,-150,'#27405f',1.4]].forEach(q=>floatBoat(q[0],q[1],-15.3,g=>sailboat(g,0,0,0,q[2]),q[3],44));
    floatBoat(d0+84,48,-15.2,g=>{const b=g;bx(3,1.6,8,'#b3261f',0,.4,0,b);bx(2.2,2,3,'#f4f1e8',0,2,-.6,b);cy(.4,.4,2.2,'#22252b',0,3.6,.6,b,8);bx(4.4,1.2,13,'#3a3b40',0,.3,13.5,b);bx(3.6,.5,11,'#8a6a3a',0,1,13.5,b);},.9,26);
    [[d0+24,30],[d0+110,24],[d0+60,-34]].forEach(q=>floatBoat(q[0],q[1],-15.2,g=>{rowboat(g,0,0,rn(0,3),'#f1ede4');fig(g,0,.2,0,{sit:1,shirt:pick(dressC),hat:'#c9a23a'}).position.y=.1;},.25,10));
    flock(d0+60,40,6,7,'#fbf9f2',22,1);}
  tag('The Berkshire Hills',SG.stateline1.d0+110,110,70,1.1);
  /* --- tall pines and a cabin with smoke --- */
  {const q=SG.lookout,d=q.d,o=-12.6;clear.push([d-9,d+9,-24,-4]);for(let i=0;i<16;i++){const dd=q.d+rn(-70,70),oo=i%3===0?rn(24,48):-rn(40,80);if(free(dd,oo))pine(dd,oo,rn(2.4,3.3));}
    place(d,o,g=>{g.position.y=gy(d,o)-.3;const lg='#7a5a3c';bx(7.4,1.2,6.2,'#8a8278',0,-.2,0,g);bx(7,3.2,5.8,lg,0,2,0,g);for(let y=.8;y<3.6;y+=.55){bx(7.3,.07,.08,'#4f3b2a',0,y,2.93,g);bx(.08,.07,6.1,'#4f3b2a',3.53,y,0,g);}const rf=gb(7,2.4,8.4,'#3f5a3a',0,3.6,0,g);rf.rotation.y=PI/2;
      bx(1.3,5.6,1.3,'#8a8780',-2.2,3.2,-1.6,g);bx(.1,2,1,'#5a3a26',3.53,1.4,-1,g);bx(.1,1.1,1.2,'#ffd27a',3.53,2.2,1.4,g,PG);bx(1.2,1.1,.1,'#ffd27a',.8,2.2,2.93,g,PG);bx(2,.3,6,'#6b4f38',4.6,.5,0,g);for(let i=0;i<8;i++){const l=cy(.2,.2,1.3,'#8a6a3a',5.2,.75+((i/4)|0)*.4,2+(i%4)*.42,g,6);l.rotation.z=PI/2;}fig(g,5,-1.6,PI/2,{shirt:'#c5221f',cap:'#3a2e26'}).position.y=.65;
      smoke(d,g,-2.2,6.2,-1.6,{n:4,rise:16,s:1.6});},mid);}
  stateSign(SG.nysign.d,22,0,'NEW YORK','2','#27578f',(c,x,y,r)=>{c.fillStyle='#d8322a';c.beginPath();c.arc(x-r*.45,y,r,0,7);c.arc(x+r*.45,y,r,0,7);c.fill();c.fillStyle='#3f8a3a';c.beginPath();c.ellipse(x+r*.7,y-r*1.2,r*.7,r*.3,-.6,0,7);c.fill();c.fillStyle='#5a3a26';c.fillRect(x-r*.1,y-r*1.5,r*.2,r*.7);});
  /* --- a camp fire --- */
  {const q=SG.campfire,d=q.d,o=-9.6;clear.push([d-12,d+12,-24,-3]);let fl;place(d,o,g=>{g.position.y=gy(d,o);const t1=gb(3.6,2.5,4.6,'#e07b39',-4,0,-2,g);t1.rotation.y=.5;const t2=gb(3.2,2.2,4,'#3f8a5a',-3,0,5,g);t2.rotation.y=-.4;
      for(let i=0;i<7;i++){const a=i/7*6.283;sp(.3,'#8a8780',Math.cos(a)*1.1,.15,Math.sin(a)*1.1,g);}for(let i=0;i<3;i++){const l=cy(.14,.14,1.5,'#4f3b2a',0,.25,0,g,6);l.rotation.z=PI/2;l.rotation.y=i*1.05;}
      const l1=cy(.3,.3,2.4,'#6b4f38',2.4,.3,1,g,7);l1.rotation.x=PI/2;fig(g,2.4,.6,-PI/2,{sit:1,shirt:'#c5221f',cap:'#2f4f8a'}).position.y=.25;fig(g,2.4,1.7,-PI/2,{sit:1,shirt:'#e3b93a',k:.62}).position.y=.25;fig(g,-1.2,-2.6,0,{shirt:'#3f5a3a',hat:'#6b5a48'});
      const cn=bx(.8,.5,4.6,'#c5221f',-8,.3,-5,g);cn.rotation.y=.9;smoke(d,g,0,1.6,0,{n:3,rise:10,s:1.1,c:'#cfcac2'});});
    fl=dyn(d,o,g=>{g.position.y=gy(d,o);cy(0,.55,1.5,'#ff8a2a',0,.95,0,g,7,PG);cy(0,.32,1,'#ffd84a',0,.8,0,g,6,PG);fuse(g);},0,0,900);ani(d,t=>{const k=1+.22*Math.sin(t*13)+.12*Math.sin(t*23);fl.scale.set(1,k,1);},600);}
  /* --- the Hudson River steam boat --- */
  {const d0=SG.hudson.d0;const sb=floatBoat(d0+78,92,-15.2,g=>{const b=g,W='#f8f5ec';bx(9,2.2,38,W,0,.6,0,b);const bw=bx(6.4,2.2,6.4,W,0,.6,-19,b);bw.rotation.y=PI/4;bx(9.2,.3,38.2,'#b3261f',0,1.75,0,b);bx(7.4,2.8,27,W,0,3.2,1,b);bx(8.8,.24,31,W,0,4.7,1,b);bx(6.2,2.5,20,W,0,6,3,b);bx(7.6,.24,23,W,0,7.36,3,b);bx(3.4,2.4,3.8,W,0,8.7,-5,b);bx(4,.24,4.4,'#b3261f',0,10,-5,b);bx(3.5,1,.1,GLS,0,9,-6.95,b);
        for(let z=-11;z<=13;z+=2){[-1,1].forEach(k=>{bx(.1,1.1,.9,GLS,k*3.72,3.5,z,b);bx(.1,1.4,.1,W,k*4.3,5.5,z+1,b);});}[-1,1].forEach(k=>{bx(.08,.08,30,W,k*4.3,5.7,1,b);cy(.55,.55,7.5,'#22252b',k*1.5,11,2,b,10);cy(.6,.6,.8,'#b3261f',k*1.5,13.4,2,b,10);cy(.75,.6,.5,'#22252b',k*1.5,14.9,2,b,10);});
        bx(.1,3.4,.1,'#8a6a3a',0,3.4,-17,b);bx(.06,1,1.6,'#b3261f',0,4.6,-16.2,b);[-1,1].forEach(k=>bx(.5,3,5,W,k*4.2,2.2,20.5,b));},1.1,46);
    const wp=sub(sb,-21.6,2.4,0);for(let i=0;i<10;i++){const a=i/10*6.283,pd=bx(1.2,.16,7.6,'#c5221f',Math.cos(a)*2.9,Math.sin(a)*2.9,0,wp);pd.rotation.z=a;}[-3.8,3.8].forEach(z=>{const r=cy(3.4,3.4,.16,'#8f2a22',0,0,z,wp,14);r.rotation.x=PI/2;});fuse(wp);ani(d0+75,t=>{wp.rotation.z=t*1.6;},1500);
    smoke(d0+75,sb,-2,15.5,-1.5,{n:3,rise:16,s:2,c:'#d9d6d0',range:1500,follow:1});smoke(d0+75,sb,-2,15.5,1.5,{n:3,rise:16,s:2,c:'#d9d6d0',range:1500,follow:1});
    floatBoat(d0+40,-70,-15.3,g=>sailboat(g,0,0,0,'#c5221f'),-1,40);floatBoat(d0+112,-120,-15.3,g=>sailboat(g,0,0,0,'#27405f'),1.2,50);floatBoat(d0+30,34,-15.2,g=>rowboat(g,0,0,1,'#2f6b4a'),.2,8);flock(d0+80,50,8,8,'#fbf9f2',26,1);tag('Hudson River',d0+75,120,22,.9);}
  /* a small steam engine and freight cars for sidings and factory yards (nose toward +z = facing back east) */
  const miniLoco=(g,z)=>{const q=sub(g,0,0,z),B='#22252b';const bo=cy(1.2,1.2,7,B,0,2.5,1.2,q,12);bo.rotation.x=PI/2;bx(2.8,2.8,3,B,0,2.8,-3.6,q);bx(3.1,.2,3.4,'#3a3b40',0,4.3,-3.6,q);bx(.1,.9,1.2,'#ffd27a',1.42,3.3,-3.6,q,PG);bx(.1,.9,1.2,'#ffd27a',-1.42,3.3,-3.6,q,PG);cy(.34,.42,1.3,B,0,4.2,3.6,q,8);cy(.5,.4,.3,B,0,4.95,3.6,q,8);sp(.5,'#c9a23a',0,3.8,1.4,q,PX);bx(2.6,.5,10.6,'#3a3b40',0,1.05,0,q);
    const cw=bx(2.6,.9,1.4,'#c5221f',0,.6,5.6,q);cw.rotation.x=-.5;sp(.3,'#fff6c8',0,3.2,4.75,q,PG);[-1,1].forEach(k=>[-3.4,-.8,1.4,3.4].forEach((zz,i)=>{cy(i<2?.78:.6,i<2?.78:.6,.2,'#c5221f',k*.95,i<2?.8:.62,zz,q,10).rotation.z=PI/2;}));[-1,1].forEach(k=>bx(.12,.14,4.6,'#b9bec6',k*1.1,.8,-2,q,PX));return q;};
  const freightCar=(g,z,kind,c)=>{const q=sub(g,0,0,z);bx(2.7,.4,11.6,'#2b2e33',0,1.05,0,q);[-4,4].forEach(zz=>{bx(2,.4,2.4,'#22252b',0,.6,zz,q);[-1,1].forEach(k=>[-.8,.8].forEach(e=>{cy(.45,.45,.18,'#22252b',k*.95,.47,zz+e,q,6).rotation.z=PI/2;}));});
    if(kind==='box'){bx(2.8,2.9,11.4,c,0,2.7,0,q);bx(3,.2,11.6,'#4a4038',0,4.2,0,q);[-1,1].forEach(k=>bx(.1,2.5,2.2,'#e9e2d2',k*1.42,2.6,0,q));}
    else if(kind==='tank'){const t=cy(1.35,1.35,10.4,c,0,2.6,0,q,12);t.rotation.x=PI/2;cy(.5,.5,.7,c,0,4.1,0,q,8);}
    else if(kind==='gon'){bx(2.8,1.5,11.4,c,0,2,0,q);for(let i=0;i<5;i++)sp(1.2,'#1d1f22',0,2.6,-4.4+i*2.2,q).scale.y=.6;}
    else if(kind==='flat'){for(let i=0;i<3;i++){const l=cy(.5,.5,10,'#8a6240',-.9+i*.9,1.75,0,q,8);l.rotation.x=PI/2;}const l2=cy(.5,.5,10,'#8a6240',-.45,2.55,0,q,8);l2.rotation.x=PI/2;const l3=cy(.5,.5,10,'#8a6240',.45,2.55,0,q,8);l3.rotation.x=PI/2;}
    else{bx(2.8,2.6,8.6,'#c5221f',0,2.55,0,q);bx(3,.2,9,'#7d2b2b',0,3.9,0,q);bx(1.8,1.2,2.2,'#c5221f',0,4.6,0,q);bx(2,.16,2.6,'#7d2b2b',0,5.25,0,q);[-1,1].forEach(k=>{bx(.1,.8,.9,GLS,k*1.42,2.9,-2,q);bx(.1,.8,.9,GLS,k*1.42,2.9,2,q);bx(.1,.6,.9,GLS,k*.92,4.7,0,q);});[-5,5].forEach(zz=>{bx(2.6,.1,1.2,'#2b2e33',0,1.3,zz,q);bx(2.6,.06,.06,'#f2c53a',0,2.3,zz*1.1,q);});}return q;};
  const siding=(a,b,o)=>{gs(o-2.4,o+2.4,a,b,over('#7a746c',{map:nzT},2),.04,.04,20);rails(otP,a,b,o,big,1,12,.06);};
  /* --- the factory that builds train engines --- */
  {const q=SG.factory,d=q.d;clear.push([d-48,d+48,38.5,112]);place(d,66,g=>{const c='#8f4a36';bx(30,10,52,c,0,5,0,g);for(let z=-22.75;z<24;z+=6.5){const r=gb(6.5,3,30,'#4a4f58',0,10,z,g);r.rotation.y=PI/2;}for(let z=-22;z<=22;z+=5.5)[2.4,6.4].forEach(y=>{bx(.12,2.4,3.4,'#ffca6a',-15.02,y+1,z,g,PG);bx(.16,2.4,.2,c,-15.04,y+1,z,g);});
      bx(.2,6.5,7,'#3a2c20',-15.04,3.25,-14,g);cy(1.5,2.1,36,BRK,9,18,-18,g,10);cy(1.7,1.7,1,'#3a3b40',9,36.4,-18,g,10);smoke(d,g,9,37.5,-18,{n:4,rise:26,s:3.2,c:'#b9b4ac',drift:10});board(g,'ENGINE WORKS',24,3.4,-15.1,12.4,6,-PI/2,{bg:'#f6efd8',fg:'#3a2416',edge:'#3a2416'});[-4,16].forEach(z=>bx(.3,3,.3,'#3a2c20',-15,11,z,g));
      roofTank(g,6,10,16,1.3);bx(8,5,12,'#6b6257',-20,2.5,18,g);gb(8.6,2,12.6,'#3f4650',-20,5,18,g);},mid);
    siding(d-30,d+30,44.5);place(d-6,44.5,g=>{miniLoco(g,0);fig(g,-2.6,2,PI/2,{shirt:'#2f4f8a',cap:'#2f4f8a'});fig(g,-2.9,-3,-PI/2,{shirt:'#5a5146',hat:'#3a2e26'});});place(d+14,44.5,g=>freightCar(g,0,'flat'));}
  /* --- the Erie Canal: a mule pulls the boat --- */
  {const q=SG.canalboat;tag('The Erie Canal',q.d+40,-34,18,.9);const g=dyn(q.d-10,CN,g=>{canalBoat(g,0,0,0,'#b3261f',-.75);const m=horse(g,11.4,-19,0,'#7d6a58',{ears:.42,mane:'#3a2e26'});m.scale.setScalar(1.05);const r=bx(.05,.05,16.6,'#d9c9a0',5.7,1.15,-13,g);r.rotation.y=-.76;fig(g,10.4,-21.4,0,{shirt:'#f0ead8',hat:'#c9a23a',k:.85});fuse(g);});
    let z=0;ani(q.d,(t,dt)=>{z=Math.min(120,z+1.5*dt);for(let i=0;i<g.children.length;i++)g.children[i].position.z=-z;},520);anim[anim.length-1].on=v=>{if(!v)z=0;};}
  /* --- a freight train waits on the siding, with a red caboose at the end --- */
  {const q=SG.freightwave,a=q.d-40,o=17.5;clear.push([a-10,a+150,12,24]);siding(a,a+140,o);place(a+16,o,g=>{miniLoco(g,0);smoke(q.d,g,0,5.4,3.6,{n:3,rise:9,s:1.2});});
    [['box','#8f4a36'],['tank','#22252b'],['box','#e3b93a'],['gon','#27405f'],['box','#3f6b4a']].forEach((c,i)=>place(a+31.5+i*13,o,g=>freightCar(g,0,c[0],c[1])));
    const S=waveSite(q.d+30);place(a+31.5+5*13-1.2,o,g=>{freightCar(g,0,'caboose');waver(S,g,-.2,-5,PI/2,{y:1.35,shirt:'#2f4f8a',cap:'#2f4f8a'});});}
  /* --- a canal lock that lifts a boat --- */
  {const q=SG.lock,d=q.d;clear.push([d-30,d+30,-56,-4]);place(d,CN,g=>{const st='#a39a8c';[-1,1].forEach(k=>{bx(4.4,3.6,30,st,k*6,.6,0,g);bx(4.8,.3,30.4,'#857c70',k*6,2.5,0,g);[-13,-4,5,13].forEach(z=>cy(.2,.24,.5,'#22252b',k*4.6,2.9,z,g,7));});
      [-14,14].forEach(z=>[-1,1].forEach(k=>{const gt=bx(4.4,3.4,.4,'#6b4a2c',k*1.9,.9,z,g);gt.rotation.y=k*.3;const bm=bx(7,.4,.5,'#f4f1e8',k*5,2.9,z+.6,g);bm.rotation.y=k*.3;}));
      house(g,-17,4,PI/2,{two:false,c:'#f4f1e8',roof:'#b3261f',w:7,d:6});fig(g,7.4,-12,PI/2,{shirt:'#2f4f8a',cap:'#22304a'}).position.y=2.6;board2(g,'LOCK',4.4,1.5,-10.4,5.2,17,PI/4,{bg:'#f6efd8',fg:'#3a2416'});bx(.2,4.4,.2,'#3a2c20',-10.4,2.2,17,g);},mid);
    const w=dyn(d,CN,g=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(7.6,27.4),G.water);m.rotation.x=-PI/2;g.add(m);const b=sub(g,0,0,0);canalBoat(b,0,0,0,'#27405f',-.05);fuse(b);b.scale.set(.9,.9,.82);});
    ani(d,t=>{const u=.5-.5*Math.cos(t*.5);w.position.y=-.65+u*2.2;});}
  /* --- an old airplane with spinning propellers --- */
  {const q=SG.airfield,d=q.d;clear.push([d-130,d+130,38.5,124]);const props=[];place(d,74,g=>{roadSeg(g,6,120,6,-120,16,.07,over('#9bb86a',0,2));roadSeg(g,-14,30,-14,-30,24,.08,over('#b9b4a8',0,3));
      const hz=-70;const hg=cy(11,11,24,'#b9bec6',26,0,hz,g,16,PX);hg.rotation.x=PI/2;bx(.3,9,17,'#22252b',26,4.4,hz+12.1,g).rotation.y=PI/2;bx(22,11,.4,'#8a8f98',26,5.5,hz-12,g);board(g,'AIRFIELD',14,2.4,26,12.6,hz+12.2,0,{bg:'#f6efd8',fg:'#27405f',edge:'#27405f'});
      cy(.1,.1,7,'#f4f1e8',-2,3.5,52,g,6);const ws=cy(.5,.16,2.6,'#e07b39',-.9,6.8,52,g,8);ws.rotation.z=PI/2;bx(4,3,4,'#f4f1e8',20,1.5,-40,g);bx(4.4,.3,4.4,'#c5221f',20,3.1,-40,g);bx(3,1.6,3,GLS,20,4,-40,g);bx(3.4,.2,3.4,'#c5221f',20,4.9,-40,g);},mid);
    /* the airliner: silver, two engines, tail on the ground */
    const pl=dyn(d,58,g=>{const S='#d8dade',b=sub(g,0,0,0,2.5);b.rotation.order='YXZ';const f=cy(1.35,1.35,12,S,0,3.4,0,b,12,PX);f.rotation.x=PI/2;const tl=cy(.35,1.35,6,S,0,3.4,9,b,12,PX);tl.rotation.x=-PI/2;const ns=sp(1.35,S,0,3.4,-6,b,PX);ns.scale.z=1.7;bx(1.5,.5,.06,GLS,0,4.2,-7.4,b);
        bx(24,.3,3.6,S,0,2.9,-1.4,b,PX);bx(8.4,.2,2,S,0,3.8,10.8,b,PX);const fin=bx(.2,3.4,2.6,S,0,5.2,10.6,b,PX);fin.rotation.x=.3;bx(.24,1,2.4,'#c5221f',0,6.4,11,b).rotation.x=.3;bx(2.74,.3,12,'#c5221f',0,3.4,0,b);for(let z=-5;z<=4;z+=1.3)[-1,1].forEach(k=>bx(.06,.5,.6,GLS,k*1.36,3.9,z,b));
        [-1,1].forEach(k=>{const n=cy(.8,.6,3.4,S,k*4.2,2.8,-2.4,b,10,PX);n.rotation.x=PI/2;cy(.2,.2,2.2,'#55504a',k*4.2,1.4,-2,b,6);cy(.75,.75,.4,TY,k*4.2,.55,-2,b,10).rotation.z=PI/2;});cy(.25,.25,.2,TY,0,1.45,11,b,8).rotation.z=PI/2;bx(.1,1.4,.1,'#55504a',0,2.2,10.9,b);b.rotation.x=.105;fuse(g);
        [-1,1].forEach(k=>{const p=new THREE.Group();g.add(p);p.position.copy(new V3(k*4.2,2.8,-4.3).applyEuler(new THREE.Euler(.105,2.5,0,'YXZ')));p.rotation.set(.105,2.5,0,'YXZ');const h=sub(p,0,0,0);for(let i=0;i<3;i++){const bl=bx(.26,2.3,.06,'#2b2e33',0,0,0,h);bl.geometry.translate(0,1.15,0);bl.rotation.z=i*2.094;}sp(.28,S,0,0,-.1,h,PX);fuse(h);props.push(h);});},0,0,1300);
    ani(d,t=>{props[0].rotation.z=t*17;props[1].rotation.z=-t*17;});
    place(d-44,60,g=>{const Y='#f2c53a',b=sub(g,0,0,0,-2.2);b.rotation.order='YXZ';const f=cy(.6,.4,6,Y,0,1.5,0,b,8);f.rotation.x=PI/2;bx(8.4,.14,1.5,Y,0,2.6,-1.2,b);bx(8.4,.14,1.5,Y,0,1.3,-1.2,b);[-3,3].forEach(x=>{bx(.08,1.3,.08,'#55504a',x,1.95,-1.6,b);bx(.08,1.3,.08,'#55504a',x,1.95,-.8,b);});bx(2.6,.1,1,Y,0,1.6,2.8,b);bx(.1,1,1,'#c5221f',0,2.1,2.9,b);cy(.6,.6,.5,'#c5221f',0,1.5,-3.1,b,8).rotation.x=PI/2;bx(2.2,.16,.08,'#3a2c20',0,1.5,-3.45,b);[-1,1].forEach(k=>cy(.4,.4,.2,TY,k*.9,.4,-1.4,b,8).rotation.z=PI/2);b.rotation.x=.12;fig(g,2.6,1.6,1,{shirt:'#6b5a48',cap:'#3a2e26'});});}
  /* --- the windmill --- */
  {const q=SG.windmill,d=q.d,o=-9.4;gaps.push([d-6,d+6]);clear.push([d-18,d+24,-44,-4]);let fan;place(d,o,g=>{const w=sub(g,0,0,0,.45),m='#8a8f98';[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>{const l=bx(.2,14.2,.2,m,a[0]*1.25,7,a[1]*1.25,w);l.rotation.z=a[0]*.142;l.rotation.x=-a[1]*.142;});[2.5,6,9.5,12.5].forEach(y=>{const s2=2.25-y*.142;bx(s2*2,.1,.1,m,0,y,s2,w);bx(s2*2,.1,.1,m,0,y,-s2,w);bx(.1,.1,s2*2,m,s2,y,0,w);bx(.1,.1,s2*2,m,-s2,y,0,w);});bx(1.4,.14,1.4,m,0,14.1,0,w);
        bx(.14,.14,5.4,m,0,14.8,-2.4,w);const v=bx(.08,2.2,2.6,'#c5221f',0,14.8,-5.6,w);bx(.1,2.24,.5,'#f4f1e8',0,14.8,-4.6,w);
        cy(2.6,2.6,1.3,'#8a6240',-7,.65,2,g,12);cy(2.4,2.4,.1,'#3f8fb0',-7,1.32,2,g,12);bx(.12,.12,7,'#55504a',-3.5,.5,1,g).rotation.y=-1.2;house(g,-25,12,PI/2,{two:false,c:'#f1ede2'});sheep(g,-10,8,1);sheep(g,-6,-5,2.4);sheep(g,-12,-2,4);},mid);
    fan=dyn(d,o,g=>{const w=sub(g,0,0,0,.45),h=sub(w,0,14.8,.7);for(let i=0;i<14;i++){const a=i/14*6.283,bl=bx(.9,3.2,.05,'#d8dade',0,0,0,h,PX);bl.geometry.translate(0,2.4,0);bl.rotation.order='ZYX';bl.rotation.z=a;bl.rotation.y=.35;}const r1=new THREE.Mesh(paint(new THREE.TorusGeometry(3.9,.06,4,24),'#8a8f98'),PM);h.add(r1);const r2=new THREE.Mesh(paint(new THREE.TorusGeometry(1.5,.06,4,16),'#8a8f98'),PM);h.add(r2);sp(.3,'#c5221f',0,0,.1,h);fuse(h);g.userData.h=h;},0,0,1300);
    ani(d,t=>{fan.userData.h.rotation.z=-t*1.9;},1100);}
  /* --- apple trees with red apples --- */
  const dots=[];
  {const q=SG.orchard;clear.push([q.d-62,q.d+82,12.6,29.5],[q.d-62,q.d+82,38.5,112]);const row=o=>{for(let d=q.d-52;d<q.d+76;d+=9.2){tree(d,o,.72,pick(['#4b8a3f','#44803c','#5a8f3a']));const p=otP(d,o,0);for(let i=0;i<7;i++){const a=i*2.4+d,r=2.3+((i*7)%3)*.2;dots.push({d,p:new V3(p.x+Math.cos(a)*r,3.1+((i*5)%4)*.62,p.z+Math.sin(a)*r),s:.3,c:'#d8201c'});}}};
    [16.5,24.5,43,52,61,70,79,88,97].forEach(row);place(q.d+4,20.5,g=>{[-.4,.4].forEach(x=>bx(.1,3.4,.1,'#8a6a3a',x,1.6,2.4,g).rotation.x=.3);for(let y=.5;y<3;y+=.5)bx(.8,.08,.08,'#8a6a3a',0,y,2.9-y*.3,g);fig(g,1.6,1,0,{shirt:'#c5221f',hat:'#c9a23a'});fig(g,-2,-2,2,{dress:1,shirt:'#2f6fa8',hat:'#f0ead8'});
        [[2.4,2.6],[-1.4,3.4],[3,-1],[0,-3.6]].forEach(b=>{cy(.5,.4,.5,'#a8843c',b[0],.25,b[1],g,8);for(let i=0;i<5;i++)sp(.17,'#d8201c',b[0]+rn(-.25,.25),.56,b[1]+rn(-.25,.25),g);});});
    place(q.d+30,27.6,g=>{car50(g,'#2f6b4a',0,0,0,'truck');for(let i=0;i<9;i++)sp(.2,'#d8201c',-.5+(i%3)*.5,1.6,.8+((i/3)|0)*.45,g);});}
  /* --- the yellow school bus at the crossing --- */
  const schoolBus=(par,x,z,ry)=>{const g=sub(par,x,0,z,ry),Y='#f2b21a';bx(2.5,2.2,8.6,Y,0,2,.6,g);bx(2.3,1.2,2,Y,0,1.5,-4.6,g);bx(2.54,.14,8.64,'#1d1f22',0,1.5,.6,g);bx(2.54,.1,8.64,'#1d1f22',0,2.05,.6,g);bx(2.3,.3,8.4,'#f7d24a',0,3.2,.6,g);bx(2.2,.9,.1,GLS,0,2.55,-3.72,g);
    for(let i=0;i<6;i++)[-1,1].forEach(k=>bx(.08,.8,1,GLS,k*1.26,2.6,-2.6+i*1.3,g));[-1,1].forEach(k=>{[-3.6,3.2].forEach(zz=>cy(.52,.52,.3,TY,k*1.12,.52,zz,g,10).rotation.z=PI/2);sp(.16,'#fff6c8',k*.75,1.5,-5.62,g,PG);sp(.14,'#ff3b30',k*.95,3,-3.74,g,PG);sp(.14,'#ff3b30',k*.95,3,4.92,g,PG);
      board(g,'SCHOOL BUS',5,.62,k*1.27,3.02,.6,k*PI/2,{bg:'#f2b21a',fg:'#1d1f22',edge:0});});bx(2.5,.3,.3,'#1d1f22',0,.7,-5.66,g);bx(2.5,.3,.3,'#1d1f22',0,.7,4.96,g);board(g,'SCHOOL BUS',2.3,.5,0,3.02,-3.74,PI,{bg:'#f2b21a',fg:'#1d1f22',edge:0});
    for(let i=0;i<4;i++){sp(.2,pick(skinC),-1.05,2.75,-2+i*1.4,g);sp(.2,pick(skinC),1.05,2.75,-1.4+i*1.4,g);}return g;};
  {const d=SG.schoolbus.d;gaps.push([d-8,d+8]);const S=waveSite(d);crossing(d,g=>{schoolBus(g,-14.4,1.75,-PI/2);waitCar(g,-1,2.1,'#7fb7b0');waitCar(g,1,0,'#c5221f','truck');waitCar(g,1,1,'#e9e2c8');
      [[-9.6,5.4,.6,'#c5221f',1],[-11.4,6,.56,'#2f6fa8',0],[-13.2,5.6,.64,'#e3b93a',1]].forEach(k=>waver(S,g,k[0],k[1],PI/2,{k:k[2],shirt:k[3],dress:k[4]}));});}
  /* --- Niagara Falls: far off on the right, with mist and a rainbow --- */
  const fallT=cvs(64,256,(c,w,h)=>{c.fillStyle='#cfe6f2';c.fillRect(0,0,w,h);for(let i=0;i<150;i++){c.fillStyle=Math.random()<.5?'rgba(255,255,255,.75)':'rgba(120,180,215,.5)';c.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,20+Math.random()*60);}});fallT.wrapS=fallT.wrapT=THREE.RepeatWrapping;
  const fallM=new THREE.MeshBasicMaterial({map:fallT,side:THREE.DoubleSide});
  {const q=SG.niagara,d=q.d,o=q.o,Hf=46;clear.push([d-190,d+190,96,520]);tag('Niagara Falls',d,o+10,76,1.2);
    place(d,o,g=>{const rk='#6b665c',r2='#5c574e',gr='#4f7f3a';[-1,1].forEach(k=>{bx(300,Hf,120,rk,150,Hf/2-.2,k*105,g);bx(300,.6,120,gr,150,Hf+.1,k*105,g);bx(300,Hf*.62,124,r2,146.5,Hf*.31,k*107,g);bx(300,Hf*.3,130,rk,143,Hf*.15,k*110,g);bx(300,1.2,126,r2,148,Hf*.82,k*106,g);
        for(let i=0;i<14;i++){const m=sp(rn(4,9),i%2?rk:r2,rn(-14,-4),rn(0,5),k*rn(48,170),g);m.scale.y=.7;}for(let i=0;i<16;i++){const m=sp(rn(5,8),pick(pc),rn(6,120),Hf+4,k*rn(52,160),g);m.scale.y=1.2;}});
      bx(260,Hf-1.2,90,rk,170,(Hf-1.2)/2-.2,0,g);
      const sheet=(w,x,z,ry)=>{const ge=new THREE.PlaneGeometry(w,Hf),uv=ge.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*w/14);const m=new THREE.Mesh(ge,fallM);m.position.set(x,Hf/2-.4,z);m.rotation.y=ry;g.add(m);};
      sheet(90,39.4,0,-PI/2);sheet(40,20,44.4,PI);sheet(40,20,-44.4,0);
      const top=new THREE.Mesh(new THREE.PlaneGeometry(300,89.6),G.water);top.rotation.x=-PI/2;top.position.set(190,Hf-.55,0);g.add(top);const pool=new THREE.Mesh(new THREE.CircleGeometry(70,24),G.waterO);pool.rotation.x=-PI/2;pool.position.set(8,.3,0);pool.scale.y=.75;g.add(pool);roadSeg(g,-20,-40,-10,-190,26,.3,G.waterO);
      for(let i=0;i<6;i++){const tr=new THREE.Mesh(paint(new THREE.TorusGeometry(52-i*1.5,.8,4,26,PI),['#e0483a','#f08a2a','#f2d53a','#4aa84a','#3a7ad0','#7a4ab0'][i]),PGD);tr.position.set(-6,-2,0);tr.rotation.y=PI/2;g.add(tr);}
      [[36,0],[22,34],[22,-34],[30,18],[30,-18]].forEach((m,i)=>smoke(d,g,m[0]-8,3,m[1],{n:3,rise:34,s:13,c:'#ffffff',rate:.07,drift:-6,op:.8,range:1500}));},big);}
  /* --- Lake Erie --- */
  {const q=SG.lakesign;tag('Lake Erie',q.d+60,150,26,1.1);place(q.d+16,13.6,g=>{wedge(g,'LAKE ERIE',9,2.6,0,3.6,0,{bg:'#27578f',fg:'#fff8e2',edge:'#fff8e2'});[[0,0],[6.36,6.36],[6.36,-6.36]].forEach(p=>bx(.3,3.6,.3,'#f4f1e8',p[0]+.3,1.8,p[1]*.96,g));});
    [[q.d+40,110,'#c5221f',-1.4],[q.d+150,170,'#27405f',1.2],[q.d+420,130,'#2f6b4a',-1],[q.d+640,220,'#c5221f',1.3],[11380,120,'#27405f',-1.2],[11640,190,'#c5221f',1.1],[11760,110,'#2f6b4a',-1]].forEach(b=>floatBoat(b[0],b[1],-1.45,g=>sailboat(g,0,0,0,b[2]),b[3],70));
    for(let d=9900;d<11880;d+=rn(170,260)){if(d>10700&&d<11220)continue;flock(d,shore(d)+rn(-14,30),rn(7,13),6,'#fbf9f2',rn(12,22),1);}}
  /* --- the lighthouse --- */
  {const q=SG.lighthouse,d=q.d,o=q.o;let beam;place(d,o,g=>{const rk='#7d7a74',W='#f8f5ec';cy(10,13,3.4,rk,0,-.2,0,g,12);for(let i=0;i<14;i++){const a=i/14*6.283,m=sp(rn(2,3.6),rk,Math.cos(a)*rn(10,13),-.6,Math.sin(a)*rn(10,13),g);m.scale.y=.7;}for(let x=-44;x<-10;x+=4)sp(rn(2,2.8),rk,x,-1,rn(-1.6,1.6),g).scale.y=.6;
      cy(2.5,3.7,22,W,0,12.5,0,g,14);cy(3.25,3.5,3.4,'#c5221f',0,7,0,g,14);cy(2.75,2.95,3.4,'#c5221f',0,16.5,0,g,14);cy(3.6,3.6,.5,'#22252b',0,23.7,0,g,14);for(let i=0;i<10;i++){const a=i/10*6.283;bx(.08,1.1,.08,'#22252b',Math.cos(a)*3.5,24.5,Math.sin(a)*3.5,g);}
      cy(2,2,3,'#fff3b0',0,25.4,0,g,10,PG);cy(0,2.7,2.4,'#c5221f',0,28.1,0,g,10);sp(.3,'#22252b',0,29.4,0,g);bx(.1,2.2,1,'#5a3a26',-3.5,2.6,0,g);bx(7,4.4,6,W,-1,3.6,-7,g);gb(7.6,2.4,6.6,'#c5221f',-1,5.8,-7,g);bx(.1,1.2,1,WIN,-4.52,3.8,-7,g);},big);
    beam=dyn(d,o,g=>{const bm=new THREE.MeshBasicMaterial({color:C('#fff3b0'),transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});[1,-1].forEach(k=>{const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute([0,-.6,0,0,.6,0,k*70,5,0,0,-.6,0,k*70,5,0,k*70,-5,0],3));g.add(new THREE.Mesh(ge,bm));});g.position.y+=25.4;},0,0,1500);
    ani(d,t=>{beam.rotation.y=t*.8;},1500);}
  /* --- grapes growing in rows --- */
  {const q=SG.vineyard,a=q.d-54,b=q.d+62;clear.push([a-6,b+6,-60,-4]);gaps.push([a-2,b+2]);for(let r=0;r<10;r++){const o=-6-r*4;fenceAlong(o,a,b,'wire');for(let d=a+1;d<b;d+=2.5){const p=otP(d,o,1.15);bushes.push({d,p,sx:1.25,sy:.62,sz:.5,ry:otYaw(d)+PI/2,c:r%2?'#4b8a3f':'#5a9a3e'});if(r<6)for(let i=0;i<2;i++){const e=d+(i?.8:-.6),pp=otP(e,o+(i?.36:-.36),.78+i*.18);dots.push({d,p:pp,s:.3,sy:.42,c:i?'#6a2c8a':'#7a3aa8'});}}}
    place(q.d+4,-8,g=>{[[0,0],[-.4,6],[.2,-7]].forEach(k=>{cy(.5,.4,.5,'#a8843c',k[0],.25,k[1],g,8);for(let i=0;i<6;i++)sp(.17,'#7a3aa8',k[0]+rn(-.26,.26),.56,k[1]+rn(-.26,.26),g);});fig(g,-1,2.6,PI/2,{shirt:'#f0ead8',hat:'#c9a23a'});fig(g,-.6,-3.4,PI/2,{dress:1,shirt:'#c5221f',hat:'#f0ead8'});});}
  stateSign(SG.pasign.d,-9.2,0,'PENNSYLVANIA','3','#2f6b4a',(c,x,y,r)=>{c.fillStyle='#e3b93a';c.beginPath();c.moveTo(x-r*.5,y-r*1.1);c.lineTo(x+r*.5,y-r*1.1);c.lineTo(x+r*1.1,y+r*.8);c.lineTo(x-r*1.1,y+r*.8);c.fill();c.fillRect(x-r*.2,y-r*1.5,r*.4,r*.5);c.beginPath();c.arc(x,y+r*.95,r*.25,0,7);c.fill();});
  /* --- a long, long ship --- */
  {const q=SG.freighter,d=q.d;const g=dyn(d-10,128,g=>{const H='#7d2b2b',W='#f4f1e8';bx(13,5,112,H,0,.6,0,g);const bw=bx(9.2,5,9.2,H,0,.6,-56,g);bw.rotation.y=PI/4;bx(13.2,.5,112.2,'#22252b',0,3.2,0,g);for(let z=-34;z<=30;z+=8)bx(9,.7,5.6,'#8a8f98',0,3.7,z,g);
        bx(11,5,9,W,0,6,-47,g);bx(9,2.6,6,W,0,9.8,-47,g);bx(9.2,1,.1,GLS,0,10.2,-50.05,g);bx(10,.3,7,'#22252b',0,11.2,-47,g);bx(.14,5,.14,'#55504a',0,13.6,-46,g);bx(11,4.4,13,W,0,5.6,46,g);cy(1.5,1.5,6.4,'#22252b',0,10.8,47,g,10);cy(1.56,1.56,1.3,'#c5221f',0,12.2,47,g,10);
        for(let z=-30;z<=30;z+=12)sp(3.2,'#8a4a36',0,3.6,z+2,g).scale.set(1,.4,1.1);fuse(g);},-1.6,0,2200);
    let z=0;ani(d,(t,dt)=>{z=Math.min(200,z+2.6*dt);for(let i=0;i<g.children.length;i++)g.children[i].position.z=-z;},1800);anim[anim.length-1].on=v=>{if(!v)z=0;};smoke(d,g,0,13.5,47,{n:3,rise:16,s:2.6,c:'#cfcac2',follow:1,range:1800});}
  stateSign(SG.ohsign.d,-9.2,0,'OHIO','4','#b3261f',(c,x,y,r)=>{c.fillStyle='#6b3a1c';c.beginPath();c.arc(x,y,r*1.1,0,7);c.fill();c.fillStyle='#e9c9a0';c.beginPath();c.arc(x+r*.3,y-r*.3,r*.5,0,7);c.fill();});
  /* --- the steel mills of Cleveland --- */
  {const q=SG.steelmill,d0=11934;tag('Steel Mills',d0+40,-80,74,1);const HOT='#ff8a2a',BK='#2b2e33',RU='#6b4a3a';
    const stack=(g,x,z,h,c,d)=>{cy(1.3,2.1,h,c||BRK,x,h/2,z,g,10);cy(1.5,1.5,1,BK,x,h+.4,z,g,10);cy(1.1,1.1,.3,HOT,x,h+1,z,g,10,PG);smoke(d,g,x,h+2,z,{n:3,rise:30,s:4,c:'#8a8782',drift:12,rate:.12,op:.7,range:1300});};
    const furnace=(g,x,z)=>{cy(3.2,5.2,16,RU,x,10,z,g,12);cy(5.2,4.4,6,RU,x,3,z,g,12);cy(1.4,3.2,5,RU,x,20.5,z,g,12);cy(5.4,5.4,.6,BK,x,6.2,z,g,12);cy(.8,.8,12,BK,x+4,24,z,g,8).rotation.z=-.9;cy(.8,.8,16,BK,x+9,18,z,g,8);bx(1.2,1,3,HOT,x,1.6,z+5,g,PG);bx(2.4,.2,4,HOT,x,.25,z+7,g,PG);
      for(let i=0;i<3;i++){cy(2.2,2.2,13,'#55504a',x-8,6.5,z-6+i*5.2,g,10);sp(2.2,'#55504a',x-8,13,z-6+i*5.2,g);}const sk=bx(1.4,1.4,30,BK,x+6,11,z-14,g);sk.rotation.x=-.62;};
    const shed=(g,x,z,w,l,h,c)=>{bx(w,h,l,c||'#5a5650',x,h/2,z,g);gb(w+1,h*.3,l+1,'#3a3b40',x,h,z,g);bx(w*.36,1.4,l+.6,BK,x,h+h*.3-.2,z,g);for(let zz=-l/2+4;zz<l/2-2;zz+=6)[-1,1].forEach(k=>bx(.14,h*.3,3.2,HOT,x+k*(w/2+.02),h*.55,z+zz,g,PG));};
    const pile=(g,x,z,r,c)=>{const m=cy(0,r,r*.62,c,x,r*.31,z,g,9);return m;};
    clear.push([11890,12160,-330,330]);
    place(d0+26,-56,g=>{furnace(g,0,0);furnace(g,-4,-52);shed(g,-34,-20,26,90,13);stack(g,-12,24,46,BRK,d0+26);stack(g,-18,-30,54,'#3a3b40',d0+26);stack(g,-46,30,40,BRK,d0+26);
        pile(g,16,22,8,'#8a4a36');pile(g,18,2,7,'#7a3f30');pile(g,15,-34,7.5,'#1d1f22');pile(g,17,-50,6,'#1d1f22');pile(g,14,-72,7,'#b9b4a8');
        /* the ore bridge crane */
        [-1,1].forEach(k=>{bx(.8,15,.8,RU,10,7.5,k*40-14,g);bx(.8,15,.8,RU,24,7.5,k*40-14,g);bx(15,.8,.8,RU,17,15,k*40-14,g);});bx(1,1.6,82,RU,13,15.6,-14,g);bx(1,1.6,82,RU,21,15.6,-14,g);bx(9,3,5,'#c9a23a',17,14,-30,g);bx(.14,6,.14,BK,17,10,-30,g);bx(2.4,1.6,2.4,BK,17,6.6,-30,g);
        bx(6,4,10,HOT,-21,2.4,-66.2,g,PG);},big);
    siding(d0-20,d0+150,-14);[0,13,26,39].forEach((z,i)=>place(d0+20+z,-14,g=>freightCar(g,0,'gon',i%2?'#3a3b40':'#6b4a3a')));
    place(d0+70,84,g=>{shed(g,0,0,30,110,14,'#6b635c');shed(g,40,-10,26,80,12);stack(g,-20,30,50,BRK,d0+70);stack(g,-20,-36,42,'#3a3b40',d0+70);cy(13,13,17,'#8a8f98',64,8.5,40,g,16);cy(13.3,13.3,.5,BK,64,17,40,g,16);pile(g,-26,0,7,'#8a4a36');pile(g,-28,-16,6,'#1d1f22');
        /* ore unloaders by the lake */
        [0,22,44].forEach(z=>{bx(1,16,1,RU,96,8,z-20,g);bx(1,16,1,RU,110,8,z-20,g);bx(30,1.4,1.4,RU,106,16,z-20,g);const a=bx(1.2,12,1.2,RU,120,11,z-20,g);a.rotation.z=.5;bx(3,3,3,BK,122,5,z-20,g);});},big);
    const gl=dyn(d0+26,-56,g=>{bx(1.6,1.6,1.6,'#ffd84a',0,2,7.4,g,PG);bx(1.6,1.6,1.6,'#ffd84a',-4,2,-44.6,g,PG);fuse(g);},0,0,1000);ani(d0+26,t=>{const k=.8+.3*Math.sin(t*11)+.15*Math.sin(t*17);gl.scale.set(1,k,1);},800);}
  /* --- the tall tower of Cleveland --- */
  {const q=SG.tower,d=q.d0-30,o=q.o<0?-70:84;clear.push([d-46,d+46,o-40,o+34]);tag('Terminal Tower',d,o,242,1.3);place(d,o,g=>{const st='#d9d2c2';[[46,34,0],[30,92,34],[22,30,126],[15,22,156]].forEach(s2=>{block(g,0,0,s2[0],s2[1],s2[0],3).position.y=s2[2]+s2[1]/2;});
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>{bx(5,10,5,st,a[0]*12.5,131,a[1]*12.5,g);cy(0,3,6,st,a[0]*12.5,139,a[1]*12.5,g,4).rotation.y=PI/4;});cy(6.4,7,14,st,0,185,0,g,12);for(let i=0;i<12;i++){const a=i/12*6.283;cy(.5,.5,13,'#b9b2a2',Math.cos(a)*7,185,Math.sin(a)*7,g,6);}cy(7.4,7.4,1,st,0,192.4,0,g,12);cy(0,6.2,22,'#9aa8a0',0,203.8,0,g,12);cy(.2,.2,12,'#d8dade',0,220,0,g,5);
      bx(.1,2.4,4,'#b3261f',0,224.6,-2.1,g);},big);}
  /* ================= fill in the land, then build the instanced sets ================= */
  scatter();
  /* fences along the line, with gaps at stations, crossings and signs */
  {const runs=(a,b,f)=>{let d=a;gaps.concat(STN.map(q=>[q.d-(q.pass?60:182),q.d+46])).filter(q=>q[1]>a&&q[0]<b).sort((x,y)=>x[0]-y[0]).forEach(q=>{if(q[0]>d+4)f(d,Math.min(b,q[0]));d=Math.max(d,q[1]);});if(b>d+4)f(d,b);};
    OTZ.forEach(z=>{const k=z[2];if(k==='town')runs(z[0],z[1],(a,b)=>fenceAlong(-11,a,b,'picket'));if(k==='farm'||k==='lake')runs(z[0],z[1],(a,b)=>fenceAlong(-10.4,a,b,'rail'));if(k==='farm')runs(z[0],z[1],(a,b)=>fenceAlong(12.4,a,b,'wire'));});}
  flock(200,34,30,6,'#8a8f98',18,.6);flock(1900,-50,24,5,'#22252b',22,.8);flock(3900,70,70,2,'#3a2e26',44,1.7);flock(4500,-80,80,2,'#3a2e26',40,1.7);flock(6500,-40,14,5,'#fbf9f2',16,.8);flock(7900,50,24,5,'#22252b',24,.8);flock(9000,-40,26,5,'#22252b',22,.8);flock(12300,40,40,6,'#8a8f98',20,.6);
  chunks(new THREE.IcosahedronGeometry(3.3,1),whiteF(),trN,true,1300);chunks(new THREE.IcosahedronGeometry(3.3,0),whiteF(),trF,true,2500);chunks(new THREE.ConeGeometry(2.5,10,7,1,true),whiteF(),pines,true,2100);
  chunks(new THREE.CylinderGeometry(.3,.42,3.6,5,1,true),M('#5b4630',{roughness:1}),trunks,false,900);chunks(new THREE.IcosahedronGeometry(1,0),whiteF(),bushes,true,900);chunks(new THREE.IcosahedronGeometry(1,0),white(),dots,true,650);
  chunks(new THREE.BoxGeometry(1.1,.5,.55),M('#d9c06a',{roughness:1}),hay,false,1000);
  {const ht=cvs(128,128,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=8){c.fillStyle='rgba(0,0,0,.05)';c.fillRect(0,y,w,1);}c.fillStyle='#2c3a4a';[[.12,.16],[.42,.16],[.72,.16],[.12,.58],[.72,.58]].forEach(q=>c.fillRect(w*q[0],h*q[1],w*.17,h*.24));c.fillStyle='#6b3a2a';c.fillRect(w*.43,h*.56,w*.15,h*.44);});
    chunks(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0xffffff,map:ht,roughness:.85}),farH,true,3000);chunks(new THREE.ConeGeometry(1,1,4),white(),farR,true,3000);}
  chunks(new THREE.CylinderGeometry(.25,.28,.7,7),white(),pB,true,700);chunks(new THREE.SphereGeometry(.17,6,4),white(),pH,true,700);chunks(new THREE.BoxGeometry(.4,.84,.26),white(),pL,true,700);chunks(new THREE.CylinderGeometry(.14,.4,.9,7),white(),pS,true,700);
  chunks(new THREE.CylinderGeometry(.16,.18,.17,7),white(),pT,true,700);chunks(new THREE.CylinderGeometry(.29,.29,.035,8),white(),pBr,true,700);
  /* waving arms */
  const DM=new THREE.Object3D();
  {const ag=new THREE.BoxGeometry(.13,.62,.14);ag.translate(0,.31,0);const col=new THREE.Color(),e=new THREE.Euler(),qt=new THREE.Quaternion();
    wavers.forEach(S=>{const n=S.pts.length;if(!n)return;S.im=new THREE.InstancedMesh(ag,white(),n);S.im.frustumCulled=false;S.im.visible=false;live.add(S.im);S.pts.forEach((p,i)=>{p.g.updateWorldMatrix(true,false);p.w=p.l.clone().applyMatrix4(p.g.matrixWorld);p.g.getWorldQuaternion(qt);e.setFromQuaternion(qt,'YXZ');p.ry=e.y;S.im.setColorAt(i,col.set(p.c).convertSRGBToLinear());});});}
  /* cars driving on the road beside the line */
  const rc=[];for(let i=0;i<7;i++){const g=new THREE.Group();car50(g,carC[(i*3)%carC.length],0,0,0,i===3?'truck':i===5?'wagon':'car');fuse(g);g.visible=false;live.add(g);rc.push({g,d:-1e9,v:0,dir:i%3===2?-1:1,ok:false});}
  const roadOK=d=>d>-280&&d<OTEND+20&&roadKind(otZone(d));
  /* ================= merge the static pieces ================= */
  s.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
  /* merge every static mesh of a group into one mesh per material per stretch of line, and hide the stretches that are far away */
  const settle=(root,len,far)=>{root.updateMatrixWorld(true);const B=new Map(),v=new V3(),n3=new THREE.Matrix3(),keep=[],all=[];root.traverse(o=>{if(o.isMesh)all.push(o);});
    all.forEach(o=>{const g=o.geometry,pa=g.attributes.position,mats=Array.isArray(o.material)?o.material:[o.material];if(!pa||mats.some(m=>m.transparent)){keep.push(o);return;}
      if(!g.boundingSphere)g.computeBoundingSphere();v.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);const ck=Math.floor(-v.z/len),mw=o.matrixWorld,idx=g.index,cnt=idx?idx.count:pa.count,grs=Array.isArray(o.material)&&g.groups.length?g.groups:[{start:0,count:cnt,materialIndex:0}],flip=mw.determinant()<0,na=g.attributes.normal,ua=g.attributes.uv,ca=g.attributes.color;n3.getNormalMatrix(mw);
      for(let q=0;q<grs.length;q++){const gr=grs[q],m=mats[gr.materialIndex]||mats[0],key=m.uuid+'|'+ck;let b=B.get(key);if(!b)B.set(key,b={m,P:[],N:[],U:[],K:[],I:[],n:0});const map=new Map(),end=Math.min(cnt,gr.start+gr.count),t=[0,0,0];
        for(let i=gr.start;i<end;i+=3){for(let k=0;k<3;k++){const vi=idx?idx.getX(i+k):i+k;let ni=map.get(vi);if(ni===undefined){ni=b.n++;map.set(vi,ni);v.fromBufferAttribute(pa,vi).applyMatrix4(mw);b.P.push(v.x,v.y,v.z);if(na){v.fromBufferAttribute(na,vi).applyMatrix3(n3).normalize();b.N.push(v.x,v.y,v.z);}else b.N.push(0,1,0);
              if(ua)b.U.push(ua.getX(vi),ua.getY(vi));else b.U.push(0,0);if(m.vertexColors){if(ca)b.K.push(ca.getX(vi),ca.getY(vi),ca.getZ(vi));else b.K.push(1,1,1);}}t[k]=ni;}
          if(flip)b.I.push(t[0],t[2],t[1]);else b.I.push(t[0],t[1],t[2]);}}
      g.dispose();});
    keep.forEach(m=>{root.attach(m);m.updateMatrix();m.matrixAutoUpdate=false;});for(let i=root.children.length-1;i>=0;i--)if(keep.indexOf(root.children[i])<0)root.remove(root.children[i]);
    B.forEach(b=>{if(!b.I.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(b.U,2));if(b.K.length)g.setAttribute('color',new THREE.Float32BufferAttribute(b.K,3));
      g.setIndex(b.n>65535?new THREE.Uint32BufferAttribute(b.I,1):new THREE.Uint16BufferAttribute(b.I,1));g.computeBoundingSphere();const m=new THREE.Mesh(g,b.m);m.matrixAutoUpdate=false;m.userData.batched=true;root.add(m);});
    root.children.forEach(m=>{if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();const c=v.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrixWorld),r=m.geometry.boundingSphere.radius;cullAdd(m,-c.z-r,-c.z+r,far);});root.userData.dyn=true;};
  s.updateMatrixWorld(true);window.XMOTH=XMH.map(q=>[q[0].matrixWorld.clone(),q[1],q[2],q[3],q[4]]);
  settle(det,400,1100);settle(mid,600,1600);settle(big,1200,4000);ptex.needsUpdate=true;
  /* ================= every frame ================= */
  let lastD=-1e9;
  const upd=(dt,t,d)=>{
    for(let i=0;i<culls.length;i++){const c=culls[i],v=d>c.a-c.far&&d<c.b+c.back;if(c.o.visible!==v)c.o.visible=v;}
    for(let i=0;i<anim.length;i++){const a=anim[i],n=Math.abs(a.d-d)<a.r;if(n!==a.near){a.near=n;if(a.on)a.on(n);}if(n)a.f(t,dt);}
    for(let i=0;i<lightsOn.length;i++){const L=lightsOn[i];if(Math.abs(L.d-d)<800){const k=((t*2.4)|0)%2;L.a.visible=!k;L.b.visible=!!k;}}
    for(let j=0;j<wavers.length;j++){const S=wavers[j];if(!S.im)continue;const n=Math.abs(S.d-d)<520;if(S.im.visible!==n)S.im.visible=n;if(!n)continue;
      for(let i=0;i<S.pts.length;i++){const p=S.pts[i];DM.position.copy(p.w);DM.rotation.set(0,p.ry,.35+.55*Math.sin(t*8+i*1.7));DM.scale.setScalar(p.k);DM.updateMatrix();S.im.setMatrixAt(i,DM.matrix);}S.im.instanceMatrix.needsUpdate=true;}
    for(let j=0;j<flocks.length;j++){const F=flocks[j],n=Math.abs(F.d-d)<1000;if(F.im.visible!==n)F.im.visible=n;if(!n)continue;
      for(let i=0;i<F.n;i++){const a=t*F.w+i*6.283/F.n+((i*37)%10)*.05,r=F.r*(.55+.45*((i*53)%10)/10);DM.position.set(F.p.x+Math.cos(a)*r,F.p.y+Math.sin(a*2+i)*1.5+i*.5,F.p.z+Math.sin(a)*r);DM.rotation.set(0,F.w>0?PI-a:-a,0);const k=F.k;DM.scale.set(k,k*(.2+1.1*Math.sin(t*9+i*2)),k);DM.updateMatrix();F.im.setMatrixAt(i,DM.matrix);}F.im.instanceMatrix.needsUpdate=true;}
    for(let j=0;j<drift.length;j++){const B=drift[j];if(Math.abs(B.d-d)>1500)continue;const w=2*B.r,q=((t*B.vx+B.ph*20)%w+w)%w-B.r;B.g.position.x=B.x0+B.ax*q;B.g.position.z=B.z0+B.az*q;B.g.position.y=B.y0+Math.sin(t*1.3+B.ph)*.09;B.g.rotation.z=Math.sin(t*.9+B.ph)*.025;}
    for(let i=0;i<rc.length;i++){const c=rc[i];c.d+=c.dir*c.v*dt;
      if(c.d<d-760||c.d>d+1050||!c.ok||!roadOK(c.d)){const nd=Math.abs(d-lastD)>300?d-600+Math.random()*1500:d+(c.dir>0?420:700)+Math.random()*340;if(roadOK(nd)){c.d=nd;c.v=c.dir>0?8+Math.random()*5:9+Math.random()*4;c.ok=true;}else c.ok=false;}
      if(c.g.visible!==c.ok)c.g.visible=c.ok;if(!c.ok)continue;const o=c.dir>0?35.3:31.7,dx=otX(c.d+.5)-otX(c.d-.5),l=Math.hypot(dx,1);c.g.position.set(otX(c.d)+o/l,0,-c.d+dx/l*o);c.g.rotation.y=Math.atan2(dx,-1)+(c.dir>0?PI:0);}
    lastD=d;
    if(Math.abs(d-SG.niagara.d)<1500)fallT.offset.y=(t*.35)%1;
  };
  return {upd,info:{colors:pn,culls:culls.length,anims:anim.length,flocks:flocks.length}};
}
