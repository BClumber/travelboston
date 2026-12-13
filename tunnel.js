'use strict';
/* =====================================================================
   tunnel.js : drive through the harbor tunnel to the airport.
   A learning trip for 3-4 year olds: under/over, dark/light, down/up,
   in/out, counting, colours, and what the things in a tunnel are for.
   ===================================================================== */
let tun=null;
const TU={d:0,v:0,view:'chase',xray:false,xrayT:0,lights:false,veh:0,done:false,lesson:0,wheel:0,seen:{},colT:0,fid:0,need:null,needT:0,sk:{},tk:null,tkT:0,sq:null,hint:0,leave:0,secLook:null};
const TW=5.5,TH=6.2,CA=410,CB=1410,WA=540,WB=1290,TEND=1760,T0=-2300;
/* the mapped drive, in order: home in Stoughton, the highway north, the Blue Hills, the river bridge, the bay, the tunnel, Boston */
const TMAP=[[T0,'🏠'],[-1950,'🛣️'],[-1250,'⛰️'],[-830,'🌉'],[-480,'🌊'],[330,'🚇'],[TEND,'🏙️']];
const tss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
/* road centre line: gentle S-curve, down under the harbor and back up */
function tY(d){return -24*tss(262,470,d)*(1-tss(1330,1545,d))-2.5*Math.exp(-(((d-910)/260)**2))*tss(470,560,d)*(1-tss(1250,1330,d));}
function tX(d){return 38*Math.sin(d/470)*tss(120,420,d);}
function uP(d,o,y){const e=.5,dx=tX(d+e)-tX(d-e),dz=-2*e,l=Math.hypot(dx,dz),tx=dx/l,tz=dz/l;o=o||0;return new V3(tX(d)-tz*o,tY(d)+(y||0),-d+tx*o);}
/* o>0 is the driver's right */
function tYaw(d){const e=.5;return Math.atan2(tX(d+e)-tX(d-e),-2*e);}
const tTop=d=>-11*tss(WA,WA+55,d)*(1-tss(WB-55,WB,d));       // ground or sea-bed height above the tunnel
const tIn=d=>tss(CA-6,CA+34,d)*(1-tss(CB-34,CB+6,d));          // 0 outside, 1 deep inside

const TLESS=[
  {d:T0+24,e:'👋',w:'Bye bye, Stoughton!',s:'We are driving to Boston. Wave bye bye to Stoughton!'},
  {d:T0+95,e:'👀',w:'I look out the window',s:'I sit nicely in my seat and look out the back window. I see houses.'},
  {d:T0+230,e:'🐢',w:'SLOW in town',s:'In town we drive slow.'},
  {d:-1960,e:'🛣️',w:'The highway. FAST!',s:'Here is the highway. Now we can go fast!'},
  {d:-1760,e:'🌲',w:'Green trees',s:'Trees, trees, trees. The trees are green.'},
  {d:-1420,e:'⛰️',w:'The Blue Hills, on the LEFT',s:'Look left! The Blue Hills. They are big, big hills.'},
  {d:-1180,e:'⬆️',w:'UP high',s:'The top of the hill is up high. The road is down low.'},
  {d:-930,e:'🌉',w:'A bridge OVER the river',s:'We drive over the river on a bridge.'},
  {d:-690,e:'🌊',w:'The sea, on the RIGHT',s:'Look right! The sea. The water is blue.'},
  {d:-615,e:'⛵',w:'One boat',s:'One boat.'},{d:-500,e:'⛵',w:'Two boats',s:'Two boats.'},{d:-385,e:'⛵',w:'Three boats!',s:'Three boats! One, two, three.'},
  {d:-300,e:'⚪',w:'A BIG round tank',s:'A big round tank. It is white.'},
  {d:-180,e:'🏙️',w:'I see Boston, FAR away',s:'I see Boston! The tall buildings are far away.'},
  {d:40,e:'🐢',w:'Slow down',s:'Slow down. The tunnel is coming.'},
  {d:170,e:'🚇',w:'A tunnel!',s:'Look! A tunnel. A tunnel is a road that goes under.'},
  {d:290,e:'⬇️',w:'Down',s:'Down, down, down we go.'},
  {d:398,e:'💡',w:'Dark! Lights on',s:'It is dark inside. Turn on your lights!',need:'tlight'},
  {d:470,e:'➡️',w:'In',s:'We are in the tunnel.'},
  {d:705,e:'🌊',w:'Under the water',s:'We are under the water now. Tap the eyes to see what is above us.',need:'txray'},
  {d:835,e:'🐟',w:'Fish swim over us',s:'Fish swim over us. Boats float on top. We drive under them all.'},
  {d:1000,e:'📣',w:'Honk! Echo',s:'Honk the horn. Can you hear the echo?',need:'thorn'},
  {d:1110,e:'🚪',w:'Green door = way out',s:'See the green door? Green means the way out.'},
  {d:1215,e:'☎️',w:'Help phone',s:'The orange phone is for calling help.'},
  {d:1332,e:'⬆️',w:'Up',s:'Up, up, up we go.'},
  {d:1402,e:'☀️',w:'Light!',s:'I see light! Here comes the sun.'},
  {d:1478,e:'👋',w:'Out',s:'We came out of the tunnel.'},
  {d:1560,e:'😊',w:'Still buckled. Good riding!',s:'I am still buckled in my seat. I am a good rider.'},
  {d:1640,e:'🏙️',w:'Boston, NEAR now!',s:'Hello, Boston! Now the tall buildings are near.'},
  {d:1705,e:'🌉',w:'The big white bridge',s:'Look at the big white bridge.'}];
const TCOUNT=[560,582,604,626,648],TFANS=[866,894,922];
const TCOLS=[['#d9362b','Red'],['#f2c21b','Yellow'],['#2d7fe0','Blue'],['#35b45a','Green'],['#f08a1c','Orange'],['#f4f5f7','White'],['#8a4fc7','Purple'],['#22252b','Black']];

const tBig=capQueue(tBigNow,1900);
function tBigNow(e,w,ms){const b=$('tbig');b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.classList.remove('hide');b.style.opacity=1;clearTimeout(TU.bt);TU.bt=setTimeout(()=>{b.style.opacity=0;},ms||3200);}
function tNeed(id){if(TU.need)$(TU.need).classList.remove('pulse');TU.need=id;TU.needT=0;if(id)$(id).classList.add('pulse');}
function tPraise(){addStar(1);snd.ding();tBig('⭐','Great job!',1800);}

/* ---------- the family minivan, the child and the car seat ---------- */
let _tface=null;
/* our girl: pink-striped top, purple skirt and leggings, brown pigtails with pink bows */
function tKid(seated){const g=new THREE.Group(),S=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:.75},o||{})),skin=S('#f1c9a5',{roughness:.6}),pn=S('#5a4a9a',{roughness:.9}),hair=S('#6a3f1f',{roughness:.95}),shoe=S('#e9ecef',{roughness:.6}),sole=S('#d9362b');
  const shT=cvs(64,64,c=>{c.fillStyle='#fff6fa';c.fillRect(0,0,64,64);c.fillStyle='#ff6fa8';for(let y=4;y<64;y+=16)c.fillRect(0,y,64,7);}),sh=new THREE.MeshStandardMaterial({map:shT,roughness:.85});
  const limb=(r1,r2,len,m,par)=>{const q=new THREE.Group(),c=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,len,12),m);c.position.y=-len/2;q.add(c);const s1=new THREE.Mesh(new THREE.SphereGeometry(r1,12,8),m);q.add(s1);const s2=new THREE.Mesh(new THREE.SphereGeometry(r2,12,8),m);s2.position.y=-len;q.add(s2);par.add(q);return q;};
  const hy=seated?.6:.78,head=new THREE.Group();head.position.y=hy;
  const sk=new THREE.Mesh(new THREE.SphereGeometry(.15,24,18),skin);sk.scale.set(.94,1.04,1);head.add(sk);
  const hc=new THREE.Mesh(new THREE.SphereGeometry(.158,24,14,0,6.283,0,1.75),hair);hc.scale.set(.97,1.06,1.03);hc.rotation.x=-.42;hc.position.set(0,.012,-.008);head.add(hc);
  for(let i=0;i<7;i++){const t=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),hair);t.scale.set(1,.55,.6);t.position.set(-.09+i*.03,.105-Math.abs(i-3)*.006,.115-Math.abs(i-3)*.012);head.add(t);}
  {const bw=S('#ff4f9a',{roughness:.5});[-1,1].forEach(k=>{const a=new THREE.Mesh(new THREE.SphereGeometry(.04,10,8),hair);a.position.set(k*.148,.035,-.045);head.add(a);const tl=new THREE.Mesh(new THREE.SphereGeometry(.034,10,8),hair);tl.scale.set(1,2.1,1);tl.position.set(k*.178,-.035,-.05);tl.rotation.z=k*.35;head.add(tl);
    [-1,1].forEach(j=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.024,8,6),bw);b.scale.set(.6,.9,1.3);b.position.set(k*.158,.052,-.045+j*.03);b.rotation.x=j*.3;head.add(b);});});}
  [-1,1].forEach(k=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),skin);e.scale.set(.5,1,.8);e.position.set(k*.142,-.01,0);head.add(e);
    const w=new THREE.Mesh(new THREE.SphereGeometry(.027,12,10),S('#ffffff',{roughness:.3}));w.scale.set(1,1.1,.5);w.position.set(k*.052,.018,.132);head.add(w);const ir=new THREE.Mesh(new THREE.SphereGeometry(.015,10,8),S('#3b2a1c',{roughness:.2}));ir.position.set(k*.052,.018,.146);head.add(ir);const gl=new THREE.Mesh(new THREE.SphereGeometry(.005,6,5),new THREE.MeshBasicMaterial({color:0xffffff}));gl.position.set(k*.052+.006,.025,.159);head.add(gl);
    const br=new THREE.Mesh(new THREE.BoxGeometry(.04,.008,.008),hair);br.position.set(k*.052,.058,.14);br.rotation.z=-k*.12;head.add(br);
    const ch=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),S('#f0a595',{roughness:.7,transparent:true,opacity:.75}));ch.scale.set(1,.8,.3);ch.position.set(k*.085,-.035,.118);head.add(ch);});
  const ns=new THREE.Mesh(new THREE.SphereGeometry(.018,10,8),skin);ns.position.set(0,-.012,.15);head.add(ns);
  const mo=new THREE.Mesh(new THREE.TorusGeometry(.045,.007,6,14,Math.PI*.8),S('#a8443f',{roughness:.5}));mo.rotation.z=Math.PI+.314;mo.position.set(0,-.035,.136);mo.rotation.x=-.25;head.add(mo);
  g.add(head);cyl(.045,.05,.06,skin,0,hy-.16,0,g,10);
  const body=y=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.115,.13,.26,14),sh);t.position.y=y;g.add(t);const s1=new THREE.Mesh(new THREE.SphereGeometry(.115,14,10),sh);s1.scale.y=.55;s1.position.y=y+.13;g.add(s1);const hp=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),pn);hp.scale.y=.6;hp.position.y=y-.13;g.add(hp);const sk2=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,.13,16),S('#7a5ad6',{roughness:.85}));sk2.position.y=y-.15;g.add(sk2);};
  if(seated){body(.3);[-1,1].forEach(k=>{const th=limb(.058,.05,.24,pn,g);th.position.set(k*.07,.15,.04);th.rotation.x=-1.5;const sn=limb(.045,.04,.2,skin,g);sn.position.set(k*.07,.14,.29);sn.rotation.x=-.25;const sx=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),shoe);sx.scale.set(1,.7,1.7);sx.position.set(k*.07,-.07,.31);g.add(sx);
      const ua=limb(.04,.036,.15,sh,g);ua.position.set(k*.15,.4,0);ua.rotation.set(-.5,0,k*.2);const fa=limb(.034,.03,.14,skin,g);fa.position.set(k*.165,.275,.075);fa.rotation.x=-1.25;const hd=new THREE.Mesh(new THREE.SphereGeometry(.036,10,8),skin);hd.position.set(k*.165,.23,.215);g.add(hd);});}
  else{body(.48);const legs=[-1,1].map(k=>{const l=limb(.055,.045,.3,pn,g);l.position.set(k*.065,.33,0);const sx=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),shoe);sx.scale.set(1,.7,1.7);sx.position.set(0,-.31,.035);l.add(sx);const so=new THREE.Mesh(new THREE.BoxGeometry(.09,.02,.16),sole);so.position.set(0,-.345,.035);l.add(so);return l;}),
      arms=[-1,1].map(k=>{const l=limb(.04,.033,.27,sh,g);l.position.set(k*.155,.59,0);l.rotation.z=k*.12;const hd=new THREE.Mesh(new THREE.SphereGeometry(.036,10,8),skin);hd.position.y=-.3;l.add(hd);return l;});g.userData={legs,arms};}
  g.userData.head=head;return g;}
function tVan(col){const g=new THREE.Group(),wheels=[];
  /* the family minivan: a glossy black Odyssey-style body lofted from cross-sections (one mesh), dark window band, sliding door */
  const paint=new THREE.MeshPhysicalMaterial({color:C(col),metalness:0,roughness:.42,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:.75}),
    trim=M('#0b0c0e',{roughness:.5,metalness:.2}),dk=M('#15171b',{roughness:.6}),
    glassO=new THREE.MeshStandardMaterial({color:C('#1a2630'),roughness:.04,metalness:.4,envMapIntensity:1.4,transparent:true,opacity:.46,depthWrite:false}),
    glassI=new THREE.MeshStandardMaterial({color:C('#a9c0cf'),roughness:.1,metalness:0,transparent:true,opacity:.1,side:THREE.BackSide,depthWrite:false}),
    cabM=new THREE.MeshStandardMaterial({color:C('#55585e'),roughness:.9,side:THREE.BackSide}),
    red=GL('#ff2a1f'),chrome=M('#dfe3e8',{metalness:1,roughness:.16}),lth=M('#2a2c31',{roughness:.5}),carpet=M('#35383d',{roughness:.95}),
    S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
  /* side-profile and plan curves along z (+z is the nose) */
  const top=z=>z>=1.55?1.22-(z-1.55)*.2-(z-1.55)**2*.12:z>=.55?1.22+.73*(1.55-z):z>=-1.6?1.97-.02*((z+.6)/1.15)**2:1.955-.07*((-1.6-z)/.8)**2,
    belt=z=>z>-1?1.16+(1.45-z)/2.45*.08:z>-1.16?1.24-.14*S(-1,-1.16,z):1.1+(-1.16-z)/1.14*.05,   /* the beltline kinks down behind the sliding door */
    wid=z=>1-(z>1.9?.55*(z-1.9)**2:0)-(z<-2.1?1.2*(-2.1-z)**2:0),
    arch=z=>{let y=.34;[1.55,-1.5].forEach(c=>{const d=z-c;if(Math.abs(d)<.46)y=Math.max(y,.36+Math.sqrt(.2116-d*d));});return y;},
    zsh=(z,y)=>z<-2.25?z+Math.max(0,y-1.15)*.12*S(-2.25,-2.45,z):z>2.2?z-(Math.max(0,y-.78)*.35+Math.max(0,.45-y)*.25)*S(2.2,2.45,z):z,
    ring=z=>{const w=wid(z),t=top(z),wt=t-.08,bl=Math.min(belt(z),wt),yb=arch(z),tb=.06+.09*S(1.6,.9,z),ix=w-tb-.07;
      return [[0,.3],[.76,.3],[.76,yb],[w-.03,yb],[w-.005,Math.max(yb+.03,.56)],[w,Math.min(.95,bl-.06)],[w-.035,bl],[w-tb,wt],[ix,t-.015],[Math.min(.42,ix*.55),t],[0,t+.008]];};
  /* stations: key edges first, then a 5 cm grid, denser over the wheel arches */
  const st=[1.12,1.114,1.126,.34,.334,.346,-.99,-.984,-.996,1.48,.4,.3,-.9,-1.02,-2.15,.55,.6,1.5,1.55,1.58,-1,-1.16,-1.08,-2.45,2.45],
    put=z=>{if(z>=-2.45&&z<=2.45&&!st.some(q=>Math.abs(q-z)<.012))st.push(z);};
  [1.55,-1.5].forEach(c=>{for(let d=-.46;d<.47;d+=.023)put(+(c+d).toFixed(3));});for(let z=-2.4;z<2.42;z+=.05)put(+z.toFixed(3));st.sort((a,b)=>a-b);
  const seam=z=>Math.abs(z-1.12)<.0065||Math.abs(z-.34)<.0065||Math.abs(z+.99)<.0065,inDoor=z=>z>-.99&&z<.34,
    cls=(k,z,s,door)=>{if(s<0&&k>=3&&k<=6&&inDoor(z)!==door)return -1;if(door&&!(k>=3&&k<=6&&inDoor(z)))return -1;
      if(k<=2)return 1;if(k<=5)return seam(z)?1:0;
      if(k===6)return (z>.4&&z<1.5)||(z<.3&&z>-.9)||(z<-1.02&&z>-2.15)?2:1;   /* window band: glass with black pillars */
      if(k===7)return z>.55&&z<1.55?1:0;return z>.6&&z<1.5?2:z>.55&&z<1.58?1:0;};
  const shell=(door)=>{const P=[],ix=[[],[],[]],R=st.map(ring);
    [1,-1].forEach(s=>{const b0=P.length/3;st.forEach((z,i)=>R[i].forEach(p=>P.push(s*p[0],p[1],zsh(z,p[1]))));
      for(let i=0;i<st.length-1;i++)for(let k=0;k<10;k++){const m=cls(k,(st[i]+st[i+1])/2,s,door);if(m<0)continue;
        const a=b0+i*11+k,b=a+1,c=a+11,d=c+1;if(s>0)ix[m].push(a,b,c,b,d,c);else ix[m].push(a,c,b,b,c,d);}});
    if(!door)[[2.45,1],[-2.45,-1]].forEach(([z,f])=>{const r=ring(z),o=r.concat(r.slice(1,10).reverse().map(p=>[-p[0],p[1]])),
        win=f<0?[[-.68,1.2],[.68,1.2],[.67,1.26],[.6,1.72],[.56,1.75],[-.56,1.75],[-.6,1.72],[-.67,1.26]]:null,
        tri=(pts,holes,m)=>{const all=pts.concat(...(holes||[])),b0=P.length/3;all.forEach(p=>P.push(p[0],p[1],zsh(z,p[1])));
          THREE.ShapeUtils.triangulateShape(pts.map(p=>new THREE.Vector2(p[0],p[1])),(holes||[]).map(h=>h.map(p=>new THREE.Vector2(p[0],p[1])))).forEach(t=>{
            const A=all[t[0]],B=all[t[1]],Cc=all[t[2]],cz=(B[0]-A[0])*(Cc[1]-A[1])-(B[1]-A[1])*(Cc[0]-A[0]);
            if(cz*f>0)ix[m].push(b0+t[0],b0+t[1],b0+t[2]);else ix[m].push(b0+t[0],b0+t[2],b0+t[1]);});};
      tri(o,win?[win]:null,0);if(win)tri(win,null,2);});
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));let n=0;
    q.setIndex(ix[0].concat(ix[1],ix[2]));ix.forEach((l,m)=>{q.addGroup(n,l.length,m);n+=l.length;});q.computeVertexNormals();
    const o=new THREE.Mesh(q,[paint,trim,glassO]),i=new THREE.Mesh(q,[cabM,cabM,glassI]);o.renderOrder=i.renderOrder=2;return [o,i];};
  shell(false).forEach(m=>g.add(m));
  /* merged trim pieces, one mesh per material */
  const parts=new Map(),addG=(q,m)=>{(parts.get(m)||parts.set(m,[]).get(m)).push(q);},
    mx=(x,y,z,rx,ry,rz)=>new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)).setPosition(x,y,z),
    bx=(m,w,h,d,x,y,z,rx,ry,rz)=>addG(new THREE.BoxGeometry(w,h,d).applyMatrix4(mx(x,y,z,rx,ry,rz)),m),
    merge=l=>{l=l.map(q=>q.index?q.toNonIndexed():q);let n=0;l.forEach(q=>n+=q.attributes.position.count);const p=new Float32Array(n*3),nr=new Float32Array(n*3);n=0;
      l.forEach(q=>{p.set(q.attributes.position.array,n*3);nr.set(q.attributes.normal.array,n*3);n+=q.attributes.position.count;});
      const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(p,3));r.setAttribute('normal',new THREE.BufferAttribute(nr,3));return r;},
    flush=(par,dz)=>{parts.forEach((l,m)=>{const q=merge(l);if(dz)q.translate(0,0,dz);par.add(new THREE.Mesh(q,m));});parts.clear();},
    rail=(m,s,z0,z1,dy,out,r)=>{const pts=[];for(let z=z0;z>=z1-1e-6;z-=.05){const p=ring(z)[6];pts.push(new V3(s*(p[0]+out),Math.min(belt(z),top(z)-.08)+dy,z));}
      addG(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),pts.length*2,r,5,false),m);};
  /* chrome along the beltline (it follows the lightning-bolt kink), and the sliding-door track on the rear quarter */
  [1,-1].forEach(s=>{if(s>0)rail(chrome,s,1.45,-2.12,-.004,.012,.011);else{rail(chrome,s,1.45,.35,-.004,.012,.011);rail(chrome,s,-1.0,-2.12,-.004,.012,.011);}
    rail(trim,s,-1.02,-2.08,-.05,.006,.012);
    bx(chrome,.03,.025,.15,s*.995,1.04,.62);if(s>0)bx(chrome,.03,.025,.15,.995,1.12,-.78);   /* door handles */
    bx(trim,.1,.04,.06,s*1.0,1.22,1.3);bx(trim,.17,.13,.2,s*1.1,1.27,1.28,0,s*.12,0);         /* side mirror */
    bx(trim,.045,.035,2.3,s*.6,2.005,-.85);bx(trim,.05,.06,.14,s*.6,1.975,.22);bx(trim,.05,.07,.14,s*.6,1.97,-1.95);   /* roof rails */
    bx(red,.16,.44,.05,s*.75,1.2,-2.472,.12,0,0);           /* tall tail lights at the rear corners */
    bx(chrome,.42,.035,.05,s*.37,.795,2.445,0,0,s*-.06);});
  bx(GL('#c81d16'),1.36,.035,.04,0,1.145,-2.472);                                    /* thin light bar across the tailgate */
  {const sh=new THREE.Shape([[-.5,.76],[.5,.76],[.6,.52],[.52,.43],[-.52,.43],[-.6,.52]].map(p=>new THREE.Vector2(p[0],p[1])));
   addG(new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false}).translate(0,0,2.425),M('#07080a',{roughness:.22,metalness:.6}));}
  [.5,.58,.66].forEach(y=>bx(M('#3b4048',{metalness:.8,roughness:.3}),1.0-(.76-y)*.3,.014,.02,0,y,2.48));
  bx(trim,1.3,.1,.05,0,.33,2.43);bx(trim,.5,.16,.04,0,.78,-2.47);bx(trim,1.6,.08,.05,0,.37,-2.475);   /* lower intake, plate recess, rear bumper strip */
  flush(g);
  /* wheels: black alloys with silver spokes */
  const tire=M('#121316',{roughness:.88,side:THREE.DoubleSide}),rimM=M('#17191d',{metalness:.7,roughness:.32,side:THREE.DoubleSide}),spM=M('#c5cad1',{metalness:.9,roughness:.25}),
    tireG=new THREE.LatheGeometry([[.24,-.1],[.3,-.11],[.345,-.105],[.36,-.07],[.36,.07],[.345,.105],[.3,.11],[.24,.1]].map(p=>new THREE.Vector2(p[0],p[1])),22),
    rimG=new THREE.LatheGeometry([[0,.055],[.2,.055],[.232,.07],[.245,.092],[.245,-.08]].map(p=>new THREE.Vector2(p[0],p[1])),20);
  const wheel=(x,z)=>{const s=Math.sign(x),wg=new THREE.Group();wg.position.set(x,.36,z);
    [[tireG,tire],[rimG,rimM]].forEach(([q,m])=>{const w=new THREE.Mesh(q,m);w.rotation.z=-s*Math.PI/2;wg.add(w);});
    const l=[];for(let k=0;k<5;k++){const a=k*Math.PI*2/5;l.push(new THREE.BoxGeometry(.03,.19,.045).applyMatrix4(mx(s*.08,.125*Math.cos(a),.125*Math.sin(a),a)));}
    l.push(new THREE.CylinderGeometry(.055,.055,.03,12).applyMatrix4(mx(s*.08,0,0,0,0,Math.PI/2)));wg.add(new THREE.Mesh(merge(l),spM));g.add(wg);wheels.push(wg);};
  [[1.0,1.55],[-1.0,1.55],[1.0,-1.5],[-1.0,-1.5]].forEach(q=>wheel(q[0],q[1]));
  /* the sliding door (passenger side): same skin, pops out 16 cm and slides back */
  const door=new THREE.Group();{const dm=shell(true);dm[0].geometry.translate(0,0,.325);dm.forEach(m=>door.add(m));}
  rail(chrome,-1,.33,-.98,-.004,.012,.011);bx(chrome,.03,.025,.15,-.995,1.12,-.78);flush(door,.325);
  door.position.set(0,0,-.325);door.updateMatrix=function(){this.position.x=-.16*S(0,.2,-.325-this.position.z);THREE.Object3D.prototype.updateMatrix.call(this);};g.add(door);
  /* cabin: carpet floor and sills, dark leather seats, dashboard */
  box(1.52,.1,3.8,carpet,0,.5,-.45,g);[1,-1].forEach(s=>{box(.18,.1,2.13,carpet,s*.85,.5,.025,g);box(.18,.1,.38,carpet,s*.85,.5,-2.15,g);});
  [.5,-.5].forEach(x=>{box(.5,.12,.5,lth,x,.86,.62,g);box(.5,.62,.1,lth,x,1.22,.36,g);box(.26,.2,.09,lth,x,1.66,.36,g);});box(1.7,.28,.4,dk,0,1.14,1.2,g);const sw=cyl(.17,.17,.03,dk,.5,1.4,1.02,g,14);sw.rotation.x=1.15;
  /* Dad drives; Mom rides in the front passenger seat */
  {const sk=M('#e8bf9a',{roughness:.8});box(.4,.5,.2,M('#3f6f8f',{roughness:.8}),.5,1.2,.52,g);sph(.15,sk,.5,1.62,.55,g);const h=sph(.16,M('#3a2a1c',{roughness:.9}),.5,1.66,.51,g);h.scale.set(1,.92,.9);[.3,.7].forEach(x=>{const ar=box(.07,.07,.44,M('#3f6f8f'),x,1.3,.8,g);ar.rotation.x=-.3;});}
  {const sk=M('#efc4a0',{roughness:.8}),top=M('#d4605a',{roughness:.8}),hr=M('#6b3f22',{roughness:.9});box(.38,.48,.2,top,-.5,1.19,.52,g);sph(.145,sk,-.5,1.6,.55,g);
   const c=sph(.155,hr,-.5,1.64,.52,g);c.scale.set(1.02,.95,.92);const l=sph(.15,hr,-.5,1.5,.47,g);l.scale.set(1.08,1.45,.62);   /* long hair to the shoulders */
   [-.68,-.32].forEach(x=>{const ar=box(.07,.07,.34,top,x,1.12,.66,g);ar.rotation.x=.35;});}
  /* middle bench with the car seat on the door side, and a low third row */
  box(1.8,.28,.55,lth,0,.69,-.62,g);box(1.8,.6,.12,lth,0,1.1,-.92,g);box(1.3,.26,.5,lth,0,.7,-1.7,g);box(1.3,.48,.11,lth,0,1.04,-1.98,g);
  const teal=M('#1f8f8a',{roughness:.7}),cs=new THREE.Group();cs.position.set(-.5,.83,-.42);cs.rotation.y=Math.PI;g.add(cs); /* rear-facing: the child looks out the back */box(.46,.12,.44,teal,0,.06,.04,cs);box(.46,.7,.1,teal,0,.4,-.2,cs);[.21,-.21].forEach(x=>box(.05,.16,.4,teal,x,.2,.02,cs));box(.3,.18,.06,teal,0,.78,-.2,cs);
  const kid=tKid(true);kid.position.set(0,.14,-.04);cs.add(kid);kid.visible=false;
  const st2=new THREE.Group(),stm=M('#e23d3d',{roughness:.6});[.075,-.075].forEach(x=>{const b=box(.065,.36,.03,stm,x,.47,.1,st2);b.rotation.x=.12;});box(.15,.06,.035,M('#c9ced6',{metalness:.6}),0,.42,.1,st2);box(.05,.14,.03,dk,0,.25,.1,st2);box(.07,.07,.04,M('#d9362b'),0,.18,.11,st2);st2.position.copy(kid.position);cs.add(st2);st2.visible=false;
  /* slim swept-back headlights (the 'lights on' lesson colours these lenses) */
  const lm=new THREE.MeshBasicMaterial({color:0x8a8f98});g.userData.lens=[1,-1].map(s=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.14,16,8),lm.clone());m.position.set(s*.6,.86,2.405);m.scale.set(1.9,.36,.7);m.rotation.set(0,s*.42,s*.1);g.add(m);return m;});
  g.userData.wheels=wheels;g.userData.len=4.9;g.userData.eye=[.5,1.62,.75];g.userData.door=door;g.userData.kid=kid;g.userData.straps=st2;g.userData.seatEye=new V3(-.5,.83+.14+.64,-.5);g.userData.van=1;return g;}
function tCar(col,kind){
  const g=new THREE.Group(),dk=M('#15171b',{roughness:.6}),gl=M('#18222e',{roughness:.08,metalness:.85}),hub=M('#aeb3bb',{metalness:.8,roughness:.3}),wheels=[];
  const wheel=(x,y,z,r,w)=>{const wg=new THREE.Group();wg.position.set(x,y,z);const t=cyl(r,r,w,dk,0,0,0,wg,14);t.rotation.z=Math.PI/2;const h=cyl(r*.55,r*.55,w+.04,hub,0,0,0,wg,8);h.rotation.z=Math.PI/2;box(w+.06,r*1.5,.1,dk,0,0,0,wg);g.add(wg);wheels.push(wg);};
  let hl=[],len=4.4,eye=[.42,1.3,.2];
  if(kind==='bus'){const b=new THREE.Mesh(busGeo(),busMat('school'));b.position.y=1.9;g.add(b);[[1.25,3.6],[-1.25,3.6],[1.25,-3.4],[-1.25,-3.4]].forEach(q=>wheel(q[0],.55,q[1],.55,.36));hl=[[.95,1.0,5.82],[-.95,1.0,5.82]];len=11.6;eye=[.6,2.5,4.4];
    const sg=cvs(64,64,(c,w,h)=>{c.fillStyle='#c5221f';c.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;c.lineTo(32+30*Math.cos(a),32+30*Math.sin(a));}c.fill();c.fillStyle='#fff';c.font='800 20px Arial';c.textAlign='center';c.fillText('STOP',32,39);});
    const st=new THREE.Mesh(new THREE.PlaneGeometry(.9,.9),new THREE.MeshBasicMaterial({map:sg,transparent:true,side:THREE.DoubleSide}));st.position.set(1.42,2.1,2.6);st.rotation.y=Math.PI/2;g.add(st);g.userData.stopSign=st;}
  else if(kind==='fire'){const red=M('#c5221f',{roughness:.3,metalness:.4}),wh=M('#f2f4f7',{roughness:.3}),ch=M('#c9ced6',{metalness:.9,roughness:.2});
    box(2.5,1.5,5.6,red,0,1.7,-1.3,g);box(2.5,2.1,2.6,red,0,2.0,2.9,g);box(2.52,.22,8.3,wh,0,1.25,.1,g);box(2.3,.9,.12,gl,0,2.55,4.22,g);[1.26,-1.26].forEach(x=>box(.08,.8,1.5,gl,x,2.5,3.2,g));box(2.56,.3,8.5,ch,0,.75,.1,g);
    for(let i=0;i<5;i++)box(.5,.9,.06,ch,1.27,1.75,-3.4+i*1.0,g),box(.5,.9,.06,ch,-1.27,1.75,-3.4+i*1.0,g);
    [.5,-.5].forEach(x=>box(.08,.08,6.4,ch,x,2.75,-.9,g));for(let i=0;i<9;i++)box(1.0,.07,.07,ch,0,2.75,-3.9+i*.75,g);
    const lb=box(1.5,.26,.5,M('#22252b'),0,3.2,3.0,g);g.userData.beac=[box(.6,.24,.46,GL('#ff2a1f'),.42,3.22,3.0,g),box(.6,.24,.46,GL('#2a6bff'),-.42,3.22,3.0,g)];
    cyl(.25,.25,.7,ch,.9,2.75,-4.0,g,10).rotation.x=Math.PI/2;[[1.3,2.9],[-1.3,2.9],[1.3,-2.2],[-1.3,-2.2],[1.3,-3.4],[-1.3,-3.4]].forEach(q=>wheel(q[0],.6,q[1],.6,.4));hl=[[.9,1.25,4.24],[-.9,1.25,4.24]];len=8.6;eye=[.55,2.55,3.4];}
  else{const bc=M(col,{roughness:.25,metalness:.55});box(1.9,.62,4.4,bc,0,.72,0,g);const cab=box(1.72,.62,2.3,bc,0,1.32,-.25,g);box(1.6,.5,.06,gl,0,1.34,.92,g).rotation.x=-.5;box(1.6,.48,.06,gl,0,1.34,-1.42,g).rotation.x=.45;[.87,-.87].forEach(x=>box(.04,.42,1.9,gl,x,1.36,-.25,g));
    box(1.92,.16,4.5,dk,0,.4,0,g);box(1.7,.1,.5,bc,0,1.0,1.75,g).rotation.x=.12;[[.92,1.45],[-.92,1.45],[.92,-1.4],[-.92,-1.4]].forEach(q=>wheel(q[0],.36,q[1],.36,.26));hl=[[.68,.78,2.22],[-.68,.78,2.22]];
    [.68,-.68].forEach(x=>box(.4,.16,.06,GL('#ff2a1f'),x,.82,-2.22,g));}
  g.userData.lens=hl.map(p=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.14,8,6),new THREE.MeshBasicMaterial({color:0x8a8f98}));m.position.set(p[0],p[1],p[2]);g.add(m);return m;});
  if(kind!=='car')[.9,-.9].forEach(x=>box(.4,.2,.06,GL('#ff2a1f'),x,1.0,-len/2-.02+(kind==='fire'?.1:0),g));
  g.userData.wheels=wheels;g.userData.len=len;g.userData.eye=eye;return g;
}

function buildTunnel(){
  const s=new THREE.Scene();s.background=C(HAZE);s.environment=ENV;
  const hemi=new THREE.HemisphereLight(0xd8e8ff,0x77705f,.85),sun=new THREE.DirectionalLight(0xfff0d6,2.1);goldLights(hemi,sun);s.add(hemi,sun);const tdome=goldDome(s);s.fog=null;
  const lamp=new THREE.PointLight(0xfff1cf,0,70,1.6),head=new THREE.SpotLight(0xfff6dc,0,90,.5,.5,1.2),ht=new THREE.Object3D();s.add(lamp,head,ht);head.target=ht;
  const add=m=>{s.add(m);return m;},T=(t,o)=>new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.8,side:THREE.DoubleSide,envMapIntensity:.25},o||{}));
  /* --- textures (canvas x runs across the strip, canvas y along it) --- */
  const roadT=rep(cvs(256,256,(c,w,h)=>{c.fillStyle='#34363b';c.fillRect(0,0,w,h);for(let i=0;i<1600;i++){const k=40+Math.random()*40;c.fillStyle='rgba('+k+','+k+','+(k+4)+',.5)';c.fillRect(Math.random()*w,Math.random()*h,2,2);}
      c.fillStyle='#e9c21c';c.fillRect(w*.07,0,5,h);c.fillStyle='#f1f2f4';c.fillRect(w*.93-5,0,5,h);c.fillRect(w/2-3,0,6,h*.55);c.fillStyle='rgba(20,20,22,.25)';c.fillRect(w*.2,0,w*.12,h);c.fillRect(w*.68,0,w*.12,h);}),1,1);
  const tileT=rep(cvs(256,256,(c,w,h)=>{c.fillStyle='#e7e9ea';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=16)for(let y=0;y<h;y+=32){const k=222+Math.random()*26;c.fillStyle='rgb('+k+','+k+','+(k+2)+')';c.fillRect(x+1,y+1,14,30);}
      c.fillStyle='#3d4046';c.fillRect(0,0,w*.085,h);c.fillStyle='#1f6fb5';c.fillRect(w*.3,0,w*.05,h);const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(.45,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(255,250,225,.2)');c.fillStyle=g;c.fillRect(0,0,w,h);
      c.fillStyle='rgba(60,50,30,.07)';for(let i=0;i<14;i++)c.fillRect(w*.085,Math.random()*h,w*.25,3);}),1,1);
  const ceilT=rep(cvs(128,128,(c,w,h)=>{c.fillStyle='#4a4d52';c.fillRect(0,0,w,h);c.strokeStyle='#2c2e32';c.lineWidth=2;for(let i=0;i<=4;i++){c.strokeRect(i*w/4,0,w/4,h);}c.strokeRect(0,0,w,h/2);}),1,1);
  const earthT=rep(cvs(256,256,(c,w,h)=>{[['#6b5237',0,.2],['#8a7355',.2,.42],['#6f7a80',.42,.7],['#565b60',.7,1]].forEach(l=>{c.fillStyle=l[0];c.fillRect(0,0,w,h);});
      const bands=[['#6b5237',1],['#8a7355',.78],['#6f7a80',.55],['#565b60',.28]];bands.forEach(b=>{c.fillStyle=b[0];c.fillRect(0,0,w*b[1],h);});for(let i=0;i<500;i++){c.fillStyle='rgba(0,0,0,'+(.05+Math.random()*.12)+')';c.beginPath();c.arc(Math.random()*w,Math.random()*h,1+Math.random()*4,0,7);c.fill();}}),1,1);
  const grassM=new THREE.MeshStandardMaterial({color:C('#5f8f4a'),roughness:1,side:THREE.DoubleSide}),paveM=new THREE.MeshStandardMaterial({color:C('#8f9499'),roughness:.95,side:THREE.DoubleSide}),concM=T(rep(concTex.clone(),1,1),{color:C('#b9bcc0')});concM.map.needsUpdate=true;
  const roadM=T(roadT,{roughness:.55,metalness:.1}),wallM=T(tileT,{roughness:.35,emissive:new THREE.Color(0xffffff),emissiveMap:tileT,emissiveIntensity:.17}),ceilM=T(ceilT,{emissive:new THREE.Color(0xffffff),emissiveMap:ceilT,emissiveIntensity:.12}),earthM=T(earthT,{roughness:1});
  const g0=d=>{const p=uP(d,0,0);return p;},at=(o,yf)=>d=>{const p=uP(d,o,0);p.y=typeof yf==='function'?yf(d):tY(d)+yf;return p;};
  /* --- road all the way, kerb and walkway --- */
  add(strip2(at(-TW,0),at(TW,0),T0-140,TEND+260,roadM,5,14));
  /* --- the tube --- */
  const left=new THREE.Group(),xr=new THREE.Group(),nearTop=new THREE.Group();s.add(left,xr,nearTop);xr.visible=false;
  left.add(strip2(at(-TW,0),at(-TW,TH),CA,CB,wallM,5,16));add(strip2(at(TW,0),at(TW,TH),CA,CB,wallM,5,16));add(strip2(at(-TW,TH),at(TW,TH),CA,CB,ceilM,5,8));
  add(strip2(at(-TW,.55),at(-TW+1.3,.55),CA-60,CB+60,concM,5,6));add(strip2(at(-TW+1.3,.55),at(-TW+1.3,0),CA-60,CB+60,concM,5,6));add(strip2(at(TW-.5,.3),at(TW,.3),CA-60,CB+60,concM,5,6));add(strip2(at(TW-.5,0),at(TW-.5,.3),CA-60,CB+60,concM,5,6));
  /* hand rail on the walkway */
  {const rm=M('#c9ced6',{metalness:.8,roughness:.3});add(strip2(at(-TW+1.25,1.5),at(-TW+1.25,1.58),CA,CB,rm,5));const pts=[];for(let d=CA;d<=CB;d+=6)pts.push(d);const im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.04,.04,1,5),rm,pts.length),dm=new THREE.Object3D();pts.forEach((d,i)=>{const p=uP(d,-TW+1.25,1.05);dm.position.copy(p);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);});im.frustumCulled=false;s.add(im);}
  /* open ramps: retaining walls rising to the street */
  [[262,CA],[CB,1548]].forEach(r=>{left.add(strip2(at(-TW,0),at(-TW,d=>1.1),r[0],r[1],concM,5,10));add(strip2(at(TW,d=>1.1),at(TW,0),r[0],r[1],concM,5,10));});
  /* portals */
  const nameT=cvs(1024,128,(c,w,h)=>{c.fillStyle='#b9bcc0';c.fillRect(0,0,w,h);c.fillStyle='#2b3038';c.font='800 78px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('HARBOR TUNNEL',w/2,h/2+4);});
  [[CA,1],[CB,-1]].forEach(q=>{const p=uP(q[0],0,0),ry=tYaw(q[0]),G=new THREE.Group();G.position.copy(p);G.rotation.y=ry;s.add(G);const hh=-tY(q[0])+3;
    box(3,hh,2.4,concM,-TW-1.5,hh/2,0,G);box(3,hh,2.4,concM,TW+1.5,hh/2,0,G);box(TW*2+6,hh-TH,2.4,concM,0,TH+(hh-TH)/2,0,G);
    const n=new THREE.Mesh(new THREE.PlaneGeometry(11,1.4),new THREE.MeshBasicMaterial({map:nameT}));n.position.set(0,TH+1.3,-1.25*q[1]);n.rotation.y=q[1]>0?Math.PI:0;G.add(n);
    box(TW*2+.4,.5,.4,GL('#ffb21a'),0,TH+.25,-1.3*q[1],G);});
  /* ceiling lights: two rows of glowing fixtures */
  {const L=[];for(let d=CA+4;d<CB;d+=9)L.push([d,-2.6],[d,2.6]);const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.5,.12,3.4),new THREE.MeshBasicMaterial({color:0xfff3c8}),L.length),dm=new THREE.Object3D();L.forEach((l,i)=>{dm.position.copy(uP(l[0],l[1],TH-.1));dm.rotation.y=tYaw(l[0]);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);});im.frustumCulled=false;s.add(im);}
  /* road studs */
  {const L=[];for(let d=CA;d<CB;d+=7)L.push(d);const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.16,.05,.3),new THREE.MeshBasicMaterial({color:0xffe9a0}),L.length*2),dm=new THREE.Object3D();L.forEach((d,i)=>{[-4.55,4.55].forEach((o,k)=>{dm.position.copy(uP(d,o,.03));dm.updateMatrix();im.setMatrixAt(i*2+k,dm.matrix);});});im.frustumCulled=false;s.add(im);}
  /* signs made from canvases */
  const sign=(w,h,draw,x,y,z,ry,par,lit)=>{const t=cvs(Math.round(256*w/h),256,draw),m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,transparent:true}));m.position.set(x,y,z);m.rotation.y=ry;(par||s).add(m);return m;};
  const onPath=(d,o,y,fn)=>{const G=new THREE.Group();G.position.copy(uP(d,o,y));G.rotation.y=tYaw(d);s.add(G);fn(G);return G;};
  /* 1-2-3-4-5: green lane arrows to count */
  tun={scene:s,nums:[],fans:[],veh:[],traf:[]};
  TCOUNT.forEach((d,i)=>onPath(d,0,TH-1.25,G=>{box(TW*2,.18,.18,M('#2c2e32'),0,.75,0,G);[-2.6,2.6].forEach(x=>{box(1.5,1.5,.25,M('#16181c'),x,0,0,G);sign(1.3,1.3,(c,w,h)=>{c.fillStyle='#0b0e12';c.fillRect(0,0,w,h);c.fillStyle='#39e06f';c.beginPath();c.moveTo(w*.5,h*.9);c.lineTo(w*.14,h*.48);c.lineTo(w*.38,h*.48);c.lineTo(w*.38,h*.1);c.lineTo(w*.62,h*.1);c.lineTo(w*.62,h*.48);c.lineTo(w*.86,h*.48);c.fill();},x,0,-.14,Math.PI,G);});
      const n=sign(1.6,1.6,(c,w,h)=>{c.fillStyle='#ffd23f';c.beginPath();c.arc(w/2,h/2,w*.46,0,7);c.fill();c.fillStyle='#1d2440';c.font='800 180px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,w/2,h/2+10);},0,-.05,-.16,Math.PI,G);tun.nums.push(n);}));
  /* jet fans */
  const fanM=M('#b9bec6',{metalness:.85,roughness:.3});
  [600,740,...TFANS,1060,1240].forEach(d=>onPath(d,0,TH-.95,G=>{[-2.7,2.7].forEach(x=>{const c=cyl(.72,.72,3.4,fanM,x,0,0,G,16);c.rotation.x=Math.PI/2;c.material.side=THREE.DoubleSide;[-1.2,1.2].forEach(z=>box(.1,.5,.1,fanM,x,.72,z,G));const r=new THREE.Group();r.position.set(x,0,-1.72);for(let k=0;k<5;k++){const b=box(.22,.62,.04,M('#3a3f48'),0,.34,0,r);b.geometry=b.geometry.clone();b.position.set(0,0,0);b.geometry.translate(0,.36,0);b.rotation.z=k*Math.PI*2/5;}cyl(.14,.14,.2,M('#2c2e32'),0,0,0,r,8).rotation.x=Math.PI/2;G.add(r);tun.fans.push(r);});}));
  /* green exit doors, help phones, fire cabinets along the walkway */
  for(let d=CA+70;d<CB-40;d+=150)onPath(d,-TW+.06,0,G=>{box(.1,2.5,1.5,M('#1f8a4c',{emissive:C('#0c5a2c'),emissiveIntensity:.6}),0,1.85,0,G);box(.12,2.7,.12,GL('#39e06f'),0,1.9,.82,G);box(.12,2.7,.12,GL('#39e06f'),0,1.9,-.82,G);box(.12,.12,1.76,GL('#39e06f'),0,3.2,0,G);
    sign(1.7,.85,(c,w,h)=>{c.fillStyle='#1f8a4c';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='800 120px Arial';c.textAlign='left';c.textBaseline='middle';c.fillText('EXIT',w*.07,h/2+8);c.font='150px sans-serif';c.fillText('🏃',w*.64,h/2+8);},-.09,3.95,0,-Math.PI/2,G);});
  for(let d=CA+145;d<CB-40;d+=150)onPath(d,-TW+.06,0,G=>{box(.3,.9,.7,M('#f08a1c',{emissive:C('#7a3a00'),emissiveIntensity:.5}),-.1,2.0,0,G);sign(.9,.9,(c,w,h)=>{c.fillStyle='#f08a1c';c.fillRect(0,0,w,h);c.font='170px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('☎️',w/2,h/2+8);},-.12,3.0,0,-Math.PI/2,G);
    box(.25,.9,.6,M('#c5221f'),-.1,2.0,2.4,G);sign(.5,.5,(c,w,h)=>{c.fillStyle='#c5221f';c.fillRect(0,0,w,h);c.font='170px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🧯',w/2,h/2+8);},-.24,2.0,2.4,-Math.PI/2,G);});
  /* overhead road signs */
  const big=(d,l1,l2)=>onPath(d,0,0,G=>{[-TW-1.2,TW+1.2].forEach(x=>box(.4,8.4,.4,M('#8a8f98',{metalness:.7}),x,4.2,0,G));box(TW*2+2.8,.4,.4,M('#8a8f98',{metalness:.7}),0,8.3,0,G);sign(9,3,(c,w,h)=>{c.fillStyle='#17703f';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=10;c.strokeRect(10,10,w-20,h-20);c.fillStyle='#fff';c.textAlign='center';c.font='800 92px Arial';c.fillText(l1,w/2,105);c.font='800 80px Arial';c.fillText(l2,w/2,205);},0,6.6,-.25,Math.PI,G);});
  big(150,'TUNNEL','Boston ⬆');big(1500,'BOSTON','Downtown ⬆');big(-1975,'HIGHWAY NORTH','Boston ⬆');
  onPath(330,TW+1.6,0,G=>{box(.14,3.6,.14,M('#8a8f98'),0,1.8,0,G);sign(1.5,1.9,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.strokeStyle='#111';c.lineWidth=10;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#111';c.textAlign='center';c.font='800 44px Arial';c.fillText('SPEED',w/2,60);c.fillText('LIMIT',w/2,108);c.font='800 120px Arial';c.fillText('40',w/2,225);},0,3.4,-.1,Math.PI,G);});
  onPath(CA-4,0,TH+2.2,G=>{box(6.4,1.3,.3,M('#16181c'),0,0,-1.5,G);sign(6,1.05,(c,w,h)=>{c.fillStyle='#0b0e12';c.fillRect(0,0,w,h);c.fillStyle='#ffb21a';c.font='800 150px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('💡 LIGHTS ON',w/2,h/2+10);},0,0,-1.68,Math.PI,G);});
  /* --- the land and the harbor on top --- */
  const far=new THREE.Group();s.add(far);
  const topAt=(o)=>d=>{const p=uP(d,o,0);p.y=d>CA-2&&d<CB+2?tTop(d):0;return p;};
  [[T0-140,-900,grassM],[-760,262,grassM],[1548,TEND+260,paveM]].forEach(r=>nearTop.add(strip2(at(-420,d=>0),at(-TW,d=>0),r[0],r[1],r[2],20)));[[T0-140,-900,grassM],[-760,-700,grassM],[-250,262,grassM],[1548,TEND+260,paveM]].forEach(r=>far.add(strip2(at(TW,d=>0),at(420,d=>0),r[0],r[1],r[2],20)));
  [[262,CA],[CB,1548]].forEach(r=>{nearTop.add(strip2(at(-320,d=>0),at(-TW,d=>1.1),r[0],r[1],r[0]<800?grassM:paveM,10));far.add(strip2(at(TW,d=>1.1),at(320,d=>0),r[0],r[1],r[0]<800?grassM:paveM,10));});
  nearTop.add(strip2(topAt(-320),topAt(-TW-.6),CA,CB,M('#7a8f5a',{roughness:1,side:THREE.DoubleSide}),10));far.add(strip2(topAt(-TW-.6),topAt(320),CA,CB,M('#7a8f5a',{roughness:1,side:THREE.DoubleSide}),10));
  const seaM=waterHook(new THREE.MeshStandardMaterial({color:C('#17506e'),roughness:.07,metalness:.3,envMapIntensity:1.7,transparent:true,opacity:.84,side:THREE.DoubleSide}));
  const seaN=strip2(at(-320,d=>-.5),at(-TW-.6,d=>-.5),WA+8,WB-8,seaM,20),seaF=strip2(at(-TW-.6,d=>-.5),at(320,d=>-.5),WA+8,WB-8,seaM,20);nearTop.add(seaN);far.add(seaF);
  /* --- the mapped drive north: woods, the Blue Hills, the river bridge, the bay --- */
  { const stone=M('#a8a39a',{roughness:.95,side:THREE.DoubleSide}),bayM=waterHook(new THREE.MeshStandardMaterial({color:C('#1f6fa8'),roughness:.25,metalness:.05,envMapIntensity:.55,side:THREE.DoubleSide})),W=(a0,b0,o0,o1,grp)=>grp.add(strip2(at(o0,d=>-.6),at(o1,d=>-.6),a0,b0,bayM,20));
    W(-900,-760,-420,-TW,nearTop);W(-900,-760,TW,420,far);W(-700,-250,TW+9,420,far);far.add(strip2(at(TW,d=>0),at(TW+9,d=>-.4),-700,-250,stone,20));
    [-TW-.3,TW+.3].forEach(o=>{far.add(strip2(at(o,d=>0),at(o,d=>1.1),-902,-758,M('#d9dce0',{roughness:.6,side:THREE.DoubleSide}),10));far.add(strip2(at(o,d=>-.6),at(o,d=>0),-902,-758,stone,10));});for(let d=-890;d<-760;d+=32){const p=uP(d,0,-1.3);box(TW*2+1,1.6,3,stone,p.x,p.y,p.z,far);}
    const hillM=M('#4d7f45',{roughness:1});[[-1330,-200,150,74],[-1180,-275,175,100],[-1035,-205,140,62]].forEach(q=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,22,10,0,6.283,0,Math.PI/2),hillM),p=uP(q[0],q[1],0);m.scale.set(q[2],q[3],q[2]*.9);m.position.copy(p);nearTop.add(m);});
    {const p=uP(-1180,-275,0);cyl(2.2,2.8,12,M('#d9d4c8'),p.x,105,p.z,nearTop,10);cyl(3.2,3.2,1,M('#8a8f98'),p.x,111.5,p.z,nearTop,10);box(9,6,7,M('#c9c2b4'),p.x+6,102,p.z,nearTop);}
    tun.sail=[];[[-600,70],[-485,120],[-370,84]].forEach((q,i)=>{const p=uP(q[0],q[1],-.6),gg=new THREE.Group();gg.position.copy(p);gg.rotation.y=i*1.3;far.add(gg);box(2.8,1.5,9,M('#f2f4f7'),0,.5,0,gg);box(.16,13,.16,M('#8a6a3a'),0,7,.8,gg);const sl=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new V3(0,1.8,.6),new V3(0,13,.6),new V3(0,1.8,-4.4)]),new THREE.MeshBasicMaterial({color:[0xffffff,0xffd23f,0xf2685a][i],side:THREE.DoubleSide}));gg.add(sl);});
    {const p=uP(-290,46,0);cyl(15,15,22,M('#f4f4f0',{roughness:.5}),p.x,11,p.z,far,28);cyl(15.1,15.1,2.4,M('#2d7fe0'),p.x,15,p.z,far,28);const dm=new THREE.Mesh(new THREE.SphereGeometry(15,28,8,0,6.283,0,.5),M('#e6e6e0'));dm.scale.y=.5;dm.position.set(p.x,15.4,p.z);far.add(dm);cyl(18,18,.6,stone,p.x,-.2,p.z,far,24);}
    /* the far skyline you see before the tunnel, and the white cable bridge after it */
    for(let i=0;i<40;i++){const sd=i%2?1:-1,d=330+i*24,o=sd*(440+((i*37)%7)*30),h=70+((i*53)%9)*20,w=24+((i*17)%5)*5,p=uP(d,o,0),f=bt[i%bt.length],m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),[f,f,M('#3c4046'),M('#3c4046'),f,f]);m.position.set(p.x,h/2,p.z);(sd<0?nearTop:far).add(m);}
    {const wh=M('#f1f1ee',{roughness:.5}),cm=new THREE.LineBasicMaterial({color:0xf4f4f4});[1688,1740].forEach((d,k)=>onPath(d,0,0,G=>{[-1,1].forEach(sd=>{const l=box(1.4,34,1.6,wh,sd*(TW+6),17,0,G);l.rotation.z=sd*.2;});box(1.6,22,1.8,wh,0,44,0,G);box(TW*2+14,1.4,1.6,wh,0,9,0,G);
        const pts=[];for(let j=1;j<=7;j++)[-1,1].forEach(sd=>{pts.push(new V3(0,34+j*2.6,0),new V3(sd*(TW+1),.6,(k?-1:1)*j*-9));});G.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),cm));}));}
  }
  /* --- x-ray cut: what the ground looks like sliced open beside the tunnel --- */
  const cut=-TW-.6;
  xr.add(strip2(at(cut,-34),at(cut,-1),CA-150,CB+150,earthM,6,30));xr.add(strip2(at(cut,TH+1),at(cut,d=>Math.max(tY(d)+TH+1,d>CA&&d<CB?tTop(d):0)),CA,CB,earthM,6,30));
  xr.add(strip2(at(cut,-1),at(cut,0),CA-150,CB+150,concM,6,8));xr.add(strip2(at(cut,TH),at(cut,TH+1),CA,CB,concM,6,8));
  {const wt=cvs(64,8,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#1c5f9a');g.addColorStop(1,'#5cb6e8');c.fillStyle=g;c.fillRect(0,0,w,h);});xr.add(strip2(at(cut,d=>tTop(d)),at(cut,d=>-.5),WA+8,WB-8,new THREE.MeshBasicMaterial({map:wt,transparent:true,opacity:.86,side:THREE.DoubleSide}),10));}
  xr.add(strip2(at(140,d=>tTop(d)-1),at(140,d=>-.5),WA,WB,new THREE.MeshBasicMaterial({color:0x1f5f96,side:THREE.DoubleSide}),20));
  /* labels that only show in the x-ray view */
  const tag=(txt,d,o,y)=>{const t=cvs(512,128,(c,w,h)=>{c.fillStyle='#1d2440';rr(c,4,4,w-8,h-8,50);c.fill();c.fillStyle='#fff';c.font='800 74px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,w/2,h/2+5);}),sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false}));sp.scale.set(13,3.25,1);sp.position.copy(uP(d,o,0));sp.position.y=y;sp.renderOrder=5;xr.add(sp);};
  for(let d=WA+90;d<WB;d+=260){tag('🚢 BOAT',d,-TW,5.5);tag('🌊 WATER',d+70,-TW,-5.5);tag('🚇 TUNNEL',d+140,-TW,tY(d+140)+TH+3);}
  /* boats */
  const boat=(kind)=>{const G=new THREE.Group(),wh=M('#f2f4f7'),hull=M(kind===1?'#c5221f':kind===2?'#1b3f77':'#f2f4f7',{roughness:.5});
    if(kind===0){const hb=box(2.2,1.2,7,hull,0,.2,0,G);box(.12,8,.12,M('#8a6a3a'),0,4.4,.6,G);const sl=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new V3(0,1.2,.5),new V3(0,8.2,.5),new V3(0,1.2,-3.2)]),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}));G.add(sl);const jb=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new V3(0,1.2,.8),new V3(0,7,.8),new V3(0,1.2,3.3)]),new THREE.MeshBasicMaterial({color:0xfff0d0,side:THREE.DoubleSide}));G.add(jb);}
    else if(kind===1){box(4,2.2,11,hull,0,.3,0,G);box(3,2,4,wh,0,2.4,1.5,G);box(2.2,1.2,2.4,wh,0,4,1.8,G);cyl(.5,.5,2.4,M('#22252b'),0,4.6,-.6,G,10);box(4.2,.4,11.2,M('#22252b'),0,1.5,0,G);}
    else{box(7,2.6,24,hull,0,.4,0,G);box(6.4,2.6,18,wh,0,3,0,G);box(5.4,2.2,9,wh,0,5.4,1,G);cyl(.9,.9,2.6,M('#f2c21b'),0,7.6,-1,G,12);for(let i=0;i<8;i++)box(6.44,.9,1.2,M('#18222e',{roughness:.1,metalness:.8}),0,3.2,-7.4+i*2.1,G);}
    far.add(G);return G;};
  tun.boats=[[2,WA+170,30,.9],[0,WA+330,-12,1.4],[1,WA+470,18,-1.1],[0,WA+600,46,-1.5],[2,WA+690,-6,.7]].map(b=>({g:boat(b[0]),d:b[1],o:b[2],v:b[3]}));
  /* fish */
  {const ft=['🐟','🐠','🐡','🦀','🐙','🦈'].map(e=>cvs(96,96,(c,w,h)=>{c.font='72px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(e,w/2,h/2+6);}));tun.fish=[];
    for(let i=0;i<46;i++){const k=i%6,sp=new THREE.Sprite(new THREE.SpriteMaterial({map:ft[k],transparent:true}));const sc=k===5?4.2:k===3?1.5:2.2;sp.scale.set(sc,sc,1);xr.add(sp);tun.fish.push({sp,d:WA+60+Math.random()*(WB-WA-120),o:-TW-.9-Math.random()*1.6,y:k===3?0:1.5+Math.random()*7,v:(k===3?.4:1.5+Math.random()*2)*(Math.random()<.5?1:-1),k,ph:Math.random()*6});}}
  /* --- Stoughton side: houses, a home with a driveway, a town sign --- */
  const tsign=(txt,d,o,col)=>{const t=cvs(512,128,(c,w,h)=>{c.fillStyle=col;c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=8;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#fff';c.font='800 62px Arial';c.textAlign='center';c.textBaseline='middle';let f=62;while(c.measureText(txt).width>w-50){f-=3;c.font='800 '+f+'px Arial';}c.fillText(txt,w/2,h/2+3);}),p=uP(d,o,0),gg=new THREE.Group();gg.position.copy(p);gg.rotation.y=tYaw(d);far.add(gg);
    [0,Math.PI].forEach(ry=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(9,2.25),new THREE.MeshBasicMaterial({map:t}));m.position.set(0,5.2,ry?-.06:.06);m.rotation.y=ry+Math.PI;gg.add(m);});box(9.3,2.5,.08,M('#e8e8e8'),0,5.2,0,gg);[-3.6,3.6].forEach(x=>cyl(.14,.14,5.4,M('#8a8f98',{metalness:.6}),x,2.7,0,gg,6));};
  const thome=(d,o,wall,hero)=>{const p=uP(d,o,0),gg=new THREE.Group(),sd=o>0?1:-1;gg.position.copy(p);gg.rotation.y=tYaw(d);far.add(gg);box(9,5,8,M(wall,{roughness:.9}),0,2.5,0,gg);const rf=new THREE.Mesh(new THREE.ConeGeometry(7.4,3.4,4),M('#5b4038',{roughness:.9}));rf.position.y=6.7;rf.rotation.y=Math.PI/4;gg.add(rf);
    box(.12,2.1,1.1,M('#c5221f',{roughness:.5}),sd*4.52,1.05,0,gg);[-2.6,2.6].forEach(z=>box(.1,1.3,1.5,M('#27425c',{roughness:.1,metalness:.7}),sd*4.52,2.9,z,gg));box(1.1,1.3,.3,M('#b9a58c'),0,8,-2.2,gg);if(hero)box(Math.abs(o)-4.5-6.2,.05,1.5,M('#b9b5ac',{roughness:.9}),sd*(4.5+(Math.abs(o)-10.7)/2),.03,0,gg);};
  thome(T0+1,18.6,'#f0e6d2',1);{const cl=['#c9d6e2','#e8dcc0','#d9b9a0','#b9cfae','#f0e6d2','#c7b0c9'];for(let i=0;i<26;i++){const sd=i%2?1:-1,d=T0-110+i*17,o=sd*(19+((i*7)%4)*13);if(sd>0&&Math.abs(d-T0-1)<16)continue;thome(d,o,cl[i%6]);}}
  tsign('STOUGHTON',T0+58,10.5,'#2f6f3f');tsign('BOSTON',1590,10.5,'#2f6f3f');
  /* the child who walks out to the van */
  tun.kid=tKid(false);tun.kid.visible=false;s.add(tun.kid);
  {const L=[];for(let d=T0-120;d<262;d+=d<-1950||d>0?26:52)L.push([d,-8.2],[d+13,8.2]);for(let d=1548;d<TEND+240;d+=26)L.push([d,-8.2],[d+13,8.2]);const pm=M('#2f3440',{metalness:.7}),im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.17,7,6),pm,L.length),im2=new THREE.InstancedMesh(new THREE.BoxGeometry(2.2,.18,.5),new THREE.MeshBasicMaterial({color:0xfff3c4}),L.length),dm=new THREE.Object3D();
    L.forEach((l,i)=>{dm.rotation.set(0,0,0);dm.position.copy(uP(l[0],l[1],3.5));dm.updateMatrix();im.setMatrixAt(i,dm.matrix);dm.position.copy(uP(l[0],l[1]-Math.sign(l[1])*1.1,7));dm.updateMatrix();im2.setMatrixAt(i,dm.matrix);});im.frustumCulled=im2.frustumCulled=false;s.add(im,im2);}
  {const tr=[];for(let i=0;i<70;i++){const d=Math.random()<.5?-120+Math.random()*520:1420+Math.random()*120,o=(Math.random()<.5?-1:1)*(12+Math.random()*120);if(d>250&&d<1420&&Math.abs(o)<16)continue;if(tSecClear(d,o,4))continue;tr.push(uP(d,o,0));}
    for(let i=0;i<420;i++){const wood=i<170,d=wood?-1880+Math.random()*440:T0-120+Math.random()*(T0*-1+60),sd=Math.random()<.5?-1:1,o=sd*(12+Math.random()*(wood?70:150));if(d>-905&&d<-755)continue;if(sd>0&&d>-705&&d<-245)continue;if(d<T0+300&&Math.abs(o)<60)continue;if(tSecClear(d,o,4))continue;tr.push(uP(d,o,0));}
    const tm=M('#3f7a3a',{roughness:1}),tk=M('#5b4630',{roughness:1}),a=new THREE.InstancedMesh(new THREE.SphereGeometry(2.6,7,5),tm,tr.length),b=new THREE.InstancedMesh(new THREE.CylinderGeometry(.3,.4,3,5),tk,tr.length),dm=new THREE.Object3D();tr.forEach((p,i)=>{const k=.8+Math.random()*.6;dm.scale.set(k,k*1.15,k);dm.position.set(p.x,4.2*k,p.z);dm.updateMatrix();a.setMatrixAt(i,dm.matrix);dm.scale.set(1,k,1);dm.position.set(p.x,1.5*k,p.z);dm.updateMatrix();b.setMatrixAt(i,dm.matrix);});a.frustumCulled=b.frustumCulled=false;s.add(a,b);}
  /* --- Boston side: the city rises as we come out of the tunnel --- */
  for(let i=0;i<46;i++){const sd=i%2?1:-1,d=1556+i*11+Math.random()*6,o=sd*(22+Math.random()*90),h=24+Math.random()*90,w=14+Math.random()*12,p=uP(d,o,0),f=bt[i%bt.length];if(tSecClear(d,o,w*.72+1))continue;const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),[f,f,M('#3c4046'),M('#3c4046'),f,f]);m.position.set(p.x,h/2,p.z);m.rotation.y=tYaw(d);far.add(m);}
  {tun.planes=[];const fl=ACS.liner.make();if(fl.userData.gear)fl.userData.gear.visible=false;s.add(fl);tun.flyer=fl;}
  /* --- vehicles --- */
  tun.veh=[tVan('#0a0c11'),trBus(tCar('','bus')),trFire(tCar('','fire')),tAmb()];tun.veh.forEach((v,i)=>{v.visible=i===0;s.add(v);});
  TCOLS.forEach((c,i)=>{const g=tCar(c[0],'car');g.userData.wheels.forEach(w=>{});s.add(g);tun.traf.push({g,d:140+i*190+Math.random()*60,v:13+((i*7)%5)*1.6,ci:i});});
  tSecBuild(s);tun.lights={hemi,sun,lamp,head,ht};tun.left=left;tun.xr=xr;tun.nearTop=nearTop;tun.far=far;
  s.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
}

function tSetVeh(i){if(TU.phase==='intro'&&i!==TU.veh){if(TU.it>17)return;TU.it=0;TU.is=-1;tun.kid.visible=false;}const ch=TU.veh!==i;TU.veh=i;TU.L=tLessons(i);if(ch&&TU.phase==='run'){TU.lesson=0;while(TU.lesson<TU.L.length&&TU.L[TU.lesson].d<=TU.d)TU.lesson++;}{const me=document.querySelector('#tmap .me');if(me)me.textContent=TR_ICON[i];}tun.veh.forEach(v=>{const U=v.userData;if(U.ext){U.ext.visible=true;U.inside.visible=false;}});tun.veh.forEach((v,k)=>v.visible=k===i);document.querySelectorAll('#tveh button').forEach((b,k)=>b.classList.toggle('on',k===i));}
function tReset(){tMap();TU.veh=TU.veh||0;TU.L=tLessons(TU.veh);TU.d=T0;TU.v=0;TU.done=false;TU.lesson=0;TU.seen={};TU.xray=false;TU.xrayT=0;TU.lights=false;TU.view='seat';TU.phase='intro';TU.it=0;TU.is=-1;TU.yaw=0;TU.pitch=0;TU.colT=4;TU.fid++;TU.sk={};TU.tk=null;TU.sq=null;TU.hint=0;TU.leave=0;TU.tkExt=0;TU.secLook=null;$('tsec').classList.add('hide');if(tun.sec)tun.sec.forEach(x=>{x.sp[0].visible=x.sp[1].visible=false;});levU.set(0);tNeed(null);$('tbig').style.opacity=0;$('tlight').classList.remove('on');$('txray').classList.remove('on');tSetVeh(TU.veh);
  tun.traf.forEach((t,i)=>{t.d=T0+140+i*190;});cam.position.copy(uP(T0,2,6));}
function tMap(){const m=$('tmap'),f=d=>((d-T0)/(TEND-T0)*100);m.style.setProperty('--c','#5b606b');m.innerHTML='<i class="ln"></i>'+TMAP.map(q=>'<i class="dot" data-d="'+q[0]+'" style="left:'+f(q[0])+'%"></i><i class="lb" style="left:'+f(q[0])+'%">'+q[1]+'</i>').join('')+'<i class="me">🚐</i>';}
/* the getting-in story: walk out, climb in alone, sit in the car seat, buckle, happy, go */
const TINTRO=[[0,'🚐','Time for a ride!','Time to go for a ride in the minivan.'],[4.2,'🧒','I climb in all by myself','I climb into the van all by myself.'],[8.4,'💺','I sit in my car seat','I sit down in my car seat. It faces the back.'],[11.8,'🔒','Click! I buckle up','Click, click! I am buckled in. Safe and snug.'],[15.6,'😊','No crying. I am happy!','No crying. I feel happy. I am ready to go!'],[19.6,'👀','Push the lever. Let\'s go!','Push the lever up. Let\'s look out the window on the way to Boston.']];
function tIntro(dt){if(TU.veh)return tIntro2(dt);const V=tun.veh[0],U=V.userData,K=tun.kid,t=(TU.it+=dt);if(levU.v>.15&&t<19.6&&t>1)TU.it=19.6;
  {let k=TU.is;while(k+1<TINTRO.length&&t>=TINTRO[k+1][0])k++;if(k-TU.is>1)TU.is=k-1;}
  while(TU.is+1<TINTRO.length&&t>=TINTRO[TU.is+1][0]){const q=TINTRO[++TU.is];tBig(q[1],q[2],q[0]>19?6000:3700);say(q[3]);if(TU.is===3){[1400,1900].forEach((f,i)=>tone(f,.07,'square',.09,i*.16));}if(TU.is===4)snd.ding();}
  const p=uP(TU.d,2.3,0);V.position.copy(p);V.rotation.set(0,tYaw(TU.d),0);V.visible=true;tun.flyer.visible=false;
  const doorP=uP(TU.d-.35,2.3+1.75,0),from=uP(TU.d+1,13.8,0),w=clamp((t-.6)/3.4,0,1),c=clamp((t-4.6)/2.6,0,1);
  U.door.position.z=-.325-1.38*(t<16.4?1:clamp(1-(t-16.4)/1.2,0,1));
  if(t<7.4){K.visible=true;U.kid.visible=false;U.straps.visible=false;const sw=Math.sin(t*9)*(w<1?.55:c>0&&c<1?.4:0);K.userData.legs[0].rotation.x=sw;K.userData.legs[1].rotation.x=-sw;K.userData.arms[0].rotation.x=-sw;K.userData.arms[1].rotation.x=sw;
    if(c<=0){K.position.lerpVectors(from,doorP,w);K.position.y=Math.abs(Math.sin(t*9))*.04*(w<1?1:0);K.lookAt(doorP.x,K.position.y,doorP.z);if(w>=1){const vp=uP(TU.d-.35,2.3,0);K.lookAt(vp.x,0,vp.z);}}
    else{V.updateMatrixWorld();const seat=U.kid.getWorldPosition(new V3());K.position.lerpVectors(doorP,seat,c*c*(3-2*c));K.position.y=seat.y*c+Math.sin(c*Math.PI)*.25-.0;K.scale.setScalar(1);}}
  else{K.visible=false;U.kid.visible=true;U.straps.visible=t>=12.3;U.kid.userData.head.rotation.y=t>15.6?.6+Math.sin(t*1.2)*.25:Math.sin(t*1.5)*.2;}
  /* camera: wide on the driveway, then close on the car seat through the open door, then inside */
  const tall=innerWidth<innerHeight,wide=tall?uP(TU.d+11,2.3+5.2,2.5):uP(TU.d+7.5,2.3+7.2,1.9),close=uP(TU.d-1.05,2.3+(tall?2.9:2.35),1.62),k=clamp((t-7.2)/1.6,0,1),cp=wide.clone().lerp(close,k*k*(3-2*k));
  if(t<18.4){if(t<.1)cam.position.copy(cp);else cam.position.lerp(cp,1-Math.exp(-dt*4));const w0=K.visible?K.position.clone().lerp(doorP,tall?.3:.45).setY(1.0):doorP.clone().setY(1.0),w1=uP(TU.d-.42,2.3+.5,1.5);cam.lookAt(w0.lerp(w1,k*k*(3-2*k)));}
  if(t>=19.6+.2&&levU.v>.05||t>=26){TU.phase='run';camBlend();}
  else if(t>=18.4){TU.view='seat';tSeatCam(V,dt);}
  const L=tun.lights;L.hemi.intensity=GOLD.h;L.sun.intensity=GOLD.s;L.lamp.intensity=0;L.head.intensity=0;tun.left.visible=true;tun.xr.visible=false;tun.nearTop.visible=true;
  tun.traf.forEach(tr=>{tr.d+=tr.v*dt;if(tr.d>T0+600)tr.d=T0-120;const q=uP(tr.d,-2.2,0);tr.g.position.copy(q);tr.g.rotation.set(0,tYaw(tr.d),0);});engine(.02,200,0,40);}
function tSeatCam(V,dt){V.updateMatrixWorld();const U=V.userData,t=performance.now()/1000;cam.position.copy(V.localToWorld(U.seatEye.clone()));cam.quaternion.copy(V.quaternion).multiply(QYs).multiply(_q.setFromEuler(_e.set(.03+(TU.pitch||0),(TU.sy=tSeatYaw(dt))+.26*Math.sin(t*.22)+(TU.yaw||0),0,'YXZ')));if(U.kid){U.kid.visible=false;U.straps.visible=false;}}
function tSeatYaw(dt){const U=tun.veh[TU.veh].userData,base=U.van?-2.1:U.seatYaw,cur=isFinite(TU.sy)?TU.sy:base,sw=TU.secW,want=isFinite(sw)?sw:(TU.d>300&&TU.d<1500)?(U.van?-3.1416:U.seatTun):(U.van&&TU.d>-1500&&TU.d<-950)?-4.18:base;return cur+(want-cur)*Math.min(1,(dt||.016)*1.2);}
function tNextView(){if(TU.phase==='intro')return;const van=TU.veh===0,o=['seat','chase','drive'];TU.view=o[(o.indexOf(TU.view)+1)%o.length];TU.yaw=0;TU.pitch=0;if(TU.xray)tXray(false);msg(TU.view==='seat'?(van?'💺 My car seat. Drag to look around':'💺 My seat. Drag to look around'):TU.view==='drive'?"🧑 Driver's seat":'🎥 Outside view',2600);}
(function(){let id=null,lx=0,ly=0;canvas.addEventListener('pointerdown',e=>{if(mode!=='tunnel'||TU.view!=='seat')return;id=e.pointerId;lx=e.clientX;ly=e.clientY;});addEventListener('pointermove',e=>{if(e.pointerId!==id)return;TU.yaw=clamp((TU.yaw||0)+(e.clientX-lx)*.006,-2,2.6);TU.pitch=clamp((TU.pitch||0)+(e.clientY-ly)*.004,-.5,.5);lx=e.clientX;ly=e.clientY;});['pointerup','pointercancel'].forEach(k=>addEventListener(k,e=>{if(e.pointerId===id)id=null;}));})();
function tXray(on,auto){if(on&&(TU.phase==='intro'||TU.d<300||TU.d>1500)){if(TU.phase!=='intro')msg('👀 The see-through view works inside the tunnel',2800);return;}TU.xray=on;TU.xrayT=on?13:0;$('txray').classList.toggle('on',on);if(on){say('The tunnel is under the water. Boats float on top. Fish swim in the water. We drive under them all.');tBig('👀','Look! Under the water',4200);}}
const levU=Lever($('levU'));
$('thorn').onclick=()=>{audioInit();if(TU.veh===3)trSiren();else snd.horn();if(tIn(TU.d)>.5){[277,330,415].forEach(f=>{tone(f,.9,'sawtooth',.045,.42);tone(f,.8,'sawtooth',.02,.84);tone(f,.7,'sawtooth',.009,1.26);});}if(TU.need==='thorn'){tNeed(null);tPraise();}};
$('tlight').onclick=()=>{TU.lights=!TU.lights;$('tlight').classList.toggle('on',TU.lights);snd.ding&&tone(1200,.08,'sine',.12);if(TU.lights&&TU.need==='tlight'){tNeed(null);tPraise();say('Lights on. Now we can see.');}};
$('txray').onclick=()=>{const was=TU.need==='txray';tXray(!TU.xray,false);if(was&&TU.xray){tNeed(null);addStar(1);snd.ding();}};
document.querySelectorAll('#tveh button').forEach((b,i)=>b.onclick=()=>{audioInit();const was=TU.veh;tSetVeh(i);if(TU.phase==='intro')return;if(was!==i){TU.view='seat';TU.sy=NaN;}say(TR_NAMES[i]);});

const _tv=new THREE.Vector3(),_tw=new THREE.Vector3();
function updTunnel(dt){
  if(TU.phase==='intro'){tIntro(dt);return;}tun.flyer.visible=true;
  const L=tun.lights,V=tun.veh[TU.veh],k=tIn(TU.d);
  if(keys.ArrowUp||keys.w)levU.set(levU.v+dt*.7);if(keys.ArrowDown||keys.s)levU.set(levU.v-dt*.9);
  /* speed: gentle, with a slow-down for each thing to look at */
  const hw=TU.d>-1950&&TU.d<60,sc=!TU.done&&tun.sec&&tun.sec.some(tSecLive),vmax=TU.done||TU.leave?0:Math.min(TU.xray?7:TU.need?9:hw?27:17,sc?(hw?18:11):99),vt=levU.v*vmax;TU.v+=clamp(vt-TU.v,-16*dt,6*dt);if(TU.v<.05&&vt===0)TU.v=0;TU.d+=TU.v*dt;TU.wheel+=TU.v*dt;
  const p=uP(TU.d,2.3,0),yaw=tYaw(TU.d),pitch=Math.atan2(tY(TU.d+2)-tY(TU.d-2),4);
  V.position.copy(p);V.rotation.set(0,0,0);V.rotation.y=yaw;V.rotateX(-pitch);V.userData.wheels.forEach(w=>w.rotation.x=TU.wheel/(.4));
  if(V.userData.beac){const f=(performance.now()/160|0)%2;V.userData.beac[0].visible=!!f;V.userData.beac[1].visible=!f;}
  V.userData.lens.forEach(m=>m.material.color.setHex(TU.lights?0xfff6c8:0x8a8f98));
  /* light: bright day outside, lamp-lit inside */
  {const kk=TU.xray?0:k;L.hemi.intensity=GOLD.h*(1-.7*kk);L.sun.intensity=GOLD.s*(1-kk);WU.uT.value+=dt;}L.lamp.intensity=1.15*k;L.lamp.position.copy(uP(TU.d+4,0,TH-1.2));
  L.head.intensity=TU.lights?(1.2+2.6*k):0;L.head.position.copy(uP(TU.d+V.userData.len/2,2.3,1.1));L.ht.position.copy(uP(TU.d+V.userData.len/2+30,2.3,.2));
  tun.scene.background.copy(C(HAZE));
  /* traffic in the other lane */
  tun.traf.forEach(t=>{t.d+=t.v*dt;if(t.d>TEND+200)t.d=T0-120;if(t.d<TU.d-320)t.d=TU.d+420+Math.random()*200;const q=uP(t.d,-2.2,0);t.g.position.copy(q);t.g.rotation.set(0,0,0);t.g.rotation.y=tYaw(t.d);t.g.rotateX(-Math.atan2(tY(t.d+2)-tY(t.d-2),4));t.g.userData.wheels.forEach(w=>w.rotation.x=t.d/.36);t.g.userData.lens.forEach(m=>m.material.color.setHex(tIn(t.d)>.3?0xfff6c8:0x8a8f98));
    TU.colT-=dt/tun.traf.length;if(Math.abs(t.d-TU.d)<5&&TU.colT<=0&&TU.v>3&&!TU.need&&!TU.tk&&!TU.secLook&&!TU.xray&&!TU.done&&!(TU.L[TU.lesson]&&TU.L[TU.lesson].d-TU.d<TU.v*3.2)&&performance.now()-(TU.lesT||0)>3000){TU.colT=13;tBig('<i style="display:inline-block;width:58px;height:58px;border-radius:50%;border:5px solid #fff;background:'+TCOLS[t.ci][0]+'"></i>',TCOLS[t.ci][1]+' car',2600);say('A '+TCOLS[t.ci][1].toLowerCase()+' car.');}});
  tun.fans.forEach(f=>f.rotation.z+=dt*14);
  tun.boats.forEach(b=>{b.o+=b.v*dt;if(b.o>110)b.o=-60;if(b.o<-60)b.o=110;const q=uP(b.d,b.o,0);b.g.position.set(q.x,-.5+Math.sin(performance.now()/900+b.d)*.15,q.z);b.g.rotation.y=tYaw(b.d)+(b.v>0?-Math.PI/2:Math.PI/2);});
  if(TU.xray)tun.fish.forEach(f=>{f.d+=f.v*dt;if(f.d>WB-50)f.v=-Math.abs(f.v);if(f.d<WA+50)f.v=Math.abs(f.v);const q=uP(f.d,f.o,0);f.sp.position.set(q.x,tTop(f.d)+.8+f.y*.9+Math.sin(performance.now()/700+f.ph)*.4,q.z);f.sp.position.y=Math.min(f.sp.position.y,-1.6);});
  { const t=performance.now()/1000%26,f=tun.flyer,q=uP(1250+t*42,-150+t*5,0);f.position.set(q.x,8+Math.max(0,t-6)*9,q.z);f.rotation.set(-Math.min(.22,Math.max(0,t-6)*.05),tYaw(1600),0);}
  /* lessons */
  if(!TU.done){
    while(TU.lesson<TU.L.length&&TU.d>=TU.L[TU.lesson].d){const l=TU.L[TU.lesT=performance.now(),TU.lesson++];if(l.ted===2&&V.userData.teddy)V.userData.teddy.userData.band.visible=true;if(l.need==='tlight'&&TU.lights){tBig('💡','Lights on!',2400);say('It is dark inside. Good thing our lights are on.');continue;}tBig(l.e,l.w,l.need?6000:3400);say(l.s);if(l.need)tNeed(l.need);}
    TCOUNT.forEach((d,i)=>{if(TU.d>=d-9&&!TU.seen['c'+i]){TU.seen['c'+i]=1;tBig('<i class="num">'+(i+1)+'</i>',['One','Two','Three','Four','Five'][i]+(i===4?'! Five green arrows':''),1500);say(['One','Two','Three','Four','Five green arrows!'][i]);tone(520+i*80,.18,'sine',.16);}});
    TFANS.forEach((d,i)=>{if(TU.d>=d-12&&!TU.seen['f'+i]){TU.seen['f'+i]=1;tBig('🌀',['One fan','Two fans','Three fans'][i],1700);say(i===2?'Three fans. Fans blow fresh air. Whoosh!':['One fan','Two fans'][i]);puff(.12,.9,500);}});
    if(TU.d>=536&&!TU.seen.cn){TU.seen.cn=1;tBig('🔢','Count the green arrows',2200);say('Let\'s count the green arrows.');}
    if(TU.need){TU.needT+=dt;if(TU.needT>14){TU.needT=0;const l=TU.L.find(x=>x.need===TU.need);if(l)say(l.s);}}
    if(TU.xrayT>0){TU.xrayT-=dt;if(TU.xrayT<=0)tXray(false);}
    if(TU.d>=TEND-60&&levU.v>.02&&TU.d<TEND)TU.v=Math.min(TU.v,Math.max(2,(TEND-TU.d)*.45));
    if(TU.d>=TEND){TU.done=true;TU.v=0;levU.set(0);tNeed(null);if(TU.xray)tXray(false);addStar(3);tBig('🎉','Yay! We made it to Boston!',7400);say(TR_END[TU.veh]);snd.fanfare();confetti();
      const id=++TU.fid;setTimeout(()=>{if(mode==='tunnel'&&TU.done)confetti();},1800);setTimeout(()=>{if(mode==='tunnel'&&TU.done&&TU.fid===id)setMode('menu');},7500);}
  }
  tSecUpd(dt);TU.secW=tSecYaw(V);
  {const m=$('tmap'),me=m.lastChild;if(me){me.style.left=(clamp((TU.d-T0)/(TEND-T0),0,1)*100)+'%';const ds=m.querySelectorAll('.dot');for(let i=0;i<ds.length;i++)ds[i].classList.toggle('on',TU.d>=+ds[i].dataset.d-2);}}
  engine(.03+TU.v*.004,260+TU.v*34,.022+TU.v*.0012,52+TU.v*4.2);
  /* cameras */
  const xr=TU.xray;tun.left.visible=!xr;tun.xr.visible=xr;tun.nearTop.visible=!xr;
  if(xr){const wide=innerWidth>innerHeight,dist=wide?50:Math.min(74,35*Math.max(1,(innerHeight/innerWidth)*1.6)),c=uP(TU.d+2,-dist,0),dep=clamp(-tY(TU.d)/24,0,1);_tv.set(c.x,tY(TU.d)+(wide?9:4),c.z);cam.position.lerp(_tv,1-Math.exp(-dt*3));const q=uP(TU.d+2,2.3,0);cam.lookAt(q.x,tY(TU.d)+TH/2+(wide?3.5:12.5)*dep,q.z);}
  V.visible=xr||TU.view!=='drive'||!!V.userData.van;if(V.userData.ext){const si=!xr&&TU.view==='seat';V.userData.ext.visible=!si;V.userData.inside.visible=si;}if(V.userData.van){const U=V.userData,st=!xr&&TU.view==='seat';U.kid.visible=!st;U.straps.visible=!st;U.kid.userData.head.rotation.y=.65+Math.sin(performance.now()/1000*.9)*.3;tun.kid.visible=false;}
  if(!xr&&TU.view==='seat'&&V.userData.seatEye)tSeatCam(V,dt);
  else if(!xr&&TU.view==='drive'){const e=V.userData.eye;_tv.set(e[0],e[1],e[2]).applyQuaternion(V.quaternion).add(V.position);cam.position.copy(_tv);const t=uP(TU.d+26,1.6,1.4);tSecAim(t,dt);cam.lookAt(t);}
  else if(!xr){const van=!!V.userData.van,back=van?4.6:V.userData.len*.5+7.5,c=uP(TU.d-back,van?2.3+4.4:1.2,van?2.5:Math.min(4.3,2.6+V.userData.len*.14));cam.position.lerp(c,1-Math.exp(-dt*5));const t=van?uP(TU.d+3.5,2.0,1.5):uP(TU.d+10,2.0,1.4);tSecAim(t,dt);cam.lookAt(t);}
}

/* ---------- secret tickets hidden along the drive ----------
   Each secret outing waits at its real place, half hidden in the scenery: a highway sign to Foxboro (soccer at
   Gillette Stadium), the light towers and big green wall of Fenway Park (baseball), a theatre marquee in the
   Theater District (the Nutcracker), a climbing-gym window in the old brick North End, and the big arena next to
   the white bridge (rock concert). While we pass one it sparkles; tap the sparkle for a golden ticket, tap the
   ticket to go. Ignore it and the drive just carries on.
   d,o: where it stands (o>0 is the right). a..b: the stretch of road where it sparkles and can be tapped.
   f: ground it covers, kept clear of random trees and buildings. Every spoken line is here, word for word. */
const TSECHINT='Look! Something is sparkling! Can you tap it?';
const TSEC=[
  {k:'soccer', d:-1630,o:11,  a:-1735,b:-1545,f:[-1637,-1623,5,17],   mode:'soccer',  fn:'scEnter', e:'⚽',w:'A secret soccer ticket!',
   s:'Look! The sign says Foxboro. That is where Gillette Stadium is. A secret ticket to the soccer game! Tap it to go!'},
  {k:'fenway', d:-60,  o:-72, a:-210, b:40,   f:[-110,-10,-112,-46],     mode:'ballgame',fn:'bbEnter', e:'⚾',w:'A secret baseball ticket!',
   s:'Look! The tall lights and the big green wall. That is Fenway Park! A secret ticket to the baseball game! Tap it to go!'},
  {k:'theatre',d:1608, o:24,  a:1556, b:1650, f:[1594,1622,12,34],     mode:'theatre', fn:'nutEnter',e:'🩰',w:'A secret theatre ticket!',
   s:'The Theater District! See the bright lights? A secret ticket to the Nutcracker show! Tap it to go!'},
  {k:'climb',  d:1662, o:26,  a:1622, b:1712, f:[1640,1684,18,34],     mode:'climb',   fn:'clEnter', e:'🧗',w:'A secret climbing ticket!',
   s:'The North End! Look in the big window. It is a climbing gym! A secret ticket to go climbing! Tap it to go!'},
  {k:'concert',d:1702, o:-78, a:1668, b:1e9,  f:[1660,1775,-110,-8],   mode:'concert', fn:'rkEnter', e:'🎸',w:'A secret concert ticket!',
   s:'Look! The big arena, TD Garden, right next to the bridge. A secret ticket to a rock concert! Tap it to go!'},
  {k:'space',  d:-90,  o:11,  a:-160, b:-25,  f:[-97,-83,5,17],     mode:'spaceport',fn:'spEnter',e:'🚀',w:'A secret rocket ticket!',
   s:'Look! The sign says Spaceport. Rockets blast off from an island in Boston Harbor. A secret rocket ticket! Tap it to go!'},
  {k:'bluehills',d:-1290,o:-13,a:-1385,b:-1215,f:[-1297,-1283,-19,-7], mode:'bluehills',fn:'bhEnter',e:'🦉',w:'A secret Blue Hills ticket!',
   s:'Look! The brown sign says Blue Hills. The Trailside Museum is there, with otters and owls, and a big hill to climb. A secret ticket! Tap it to go!'},
  {k:'grocery',d:-1700,o:11,  a:-1790,b:-1650,f:[-1707,-1693,5,17],  mode:'',lp:'grocery',fn:'lpOpen',e:'🛒',w:'A secret shopping ticket!',
   s:'Look! The sign says Market. Let us stop and help Mom and Dad shop! A secret ticket! Tap it!'},
  {k:'farm',   d:-1550,o:11,  a:-1600,b:-1500,f:[-1557,-1543,5,17],  mode:'drumlin',fn:'dfEnter',e:'🐄',w:'A secret farm ticket!',
   s:'Look! The brown sign says Drumlin Farm. Cows and sheep and hens live there! A secret ticket! Tap it!'},
  {k:'fire',   d:-760, o:-12, a:-830, b:-700, f:[-767,-753,-18,-6],  mode:'',lp:'fire',fn:'lpOpen',e:'🚒',w:'A secret fire station ticket!',
   s:'Look! The fire station! The big doors are open and the fire truck is inside. A secret ticket! Tap it!'},
  {k:'strider',d:1620,o:-13, a:1590,b:1655, f:[1613,1627,-19,-7],  mode:'strider', fn:'stEnter', e:'🚲',w:'A secret bike ticket!',
   s:'Look! The green sign says Esplanade. A bike path by the river! Let\'s ride my Strider bike! A secret ticket! Tap it!'},
  {k:'duck',   d:1730,o:14,  a:1690, b:1e9, f:[1723,1737,8,20],     mode:'duckboat',fn:'dkEnter',e:'🦆',w:'A secret duck boat ticket!',
   s:'Look! The sign says Duck Tours! A boat that drives on the road and swims in the river! A secret ticket! Tap it!'},
  {k:'ferry',  d:1540,o:-12, a:1490,b:1585, f:[1533,1547,-18,-6],  mode:'ferry',   fn:'fyEnter', e:'⛴️',w:'A secret ferry ticket!',
   s:'Look! The brown sign says Harbor Islands Ferry. Big boats go from Long Wharf to the islands. A secret ferry ticket! Tap it to go!'},
  {k:'kart',   d:-1460,o:11,  a:-1545,b:-1400,f:[-1467,-1453,5,17],  mode:'kart',    fn:'krEnter', e:'🏁',w:'A secret racing ticket!',
   s:'Look! The sign says Grand Prix. That is a race track! A secret ticket to go racing! Tap it to go!'},
  {k:'zoo',    d:-1060,o:11,  a:-1150,b:-990, f:[-1067,-1053,5,17],   mode:'zoo',     fn:'zoEnter', e:'🦒',w:'A secret zoo ticket!',
   s:'Look! The brown sign says Franklin Park Zoo. Gorillas and giraffes live there! A secret ticket. Let\'s drive to the zoo! Tap it to go!'}];
const tSecClear=(d,o,r)=>TSEC.some(q=>d>q.f[0]-r&&d<q.f[1]+r&&o>q.f[2]-r&&o<q.f[3]+r);
const tSecOk=q=>typeof window[q.fn]==='function';
(function(){const st=document.createElement('style');st.textContent='#tsec{position:fixed;left:50%;top:56%;width:136px;height:136px;margin:-68px 0 0 -68px;border-radius:50%;border:6px solid #fff;background:radial-gradient(#fff3b0,#ffc928);font-size:44px;line-height:1;z-index:8;box-shadow:0 0 0 10px #ffd23f66,0 10px 30px #0008;animation:tick 1s ease-in-out infinite;display:flex;align-items:center;justify-content:center;padding:0;letter-spacing:-4px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#tsec.hide{display:none}@media (orientation:portrait){#tsec{top:62%}}';
  document.head.appendChild(st);const b=document.createElement('button');b.id='tsec';b.className='hide';b.setAttribute('aria-label','Secret golden ticket');b.textContent='🎟️';($('hTun')||document.body).appendChild(b);b.onclick=()=>tSecGo();})();

function tSecBuild(s){
  const grp=(d,o)=>{const G=new THREE.Group();G.position.copy(uP(d,o,0));G.rotation.y=tYaw(d);s.add(G);return G;},
    pl=(w,h,mat,x,y,z,ry,G)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.y=ry;G.add(m);return m;},
    B=t=>new THREE.MeshBasicMaterial({map:t}),S=(t,o)=>new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.85,envMapIntensity:.4},o||{})),
    brick=(c,w,h,col,k)=>{c.fillStyle=shade(col,.62);c.fillRect(0,0,w,h);for(let y=0,r=0;y<h;y+=k,r++)for(let x=(r%2?-k:0);x<w;x+=k*2){c.fillStyle=shade(col,.8+Math.random()*.38);c.fillRect(x+1,y+1,k*2-2,k-2);}},
    win=(c,x,y,w,h,fr,lit)=>{c.fillStyle=fr;c.fillRect(x-3,y-3,w+6,h+6);const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,lit?'#ffe0a0':'#7f9cb5');g.addColorStop(1,lit?'#e0a050':'#24323f');c.fillStyle=g;c.fillRect(x,y,w,h);c.fillStyle=fr;c.fillRect(x+w/2-1.5,y,3,h);c.fillRect(x,y+h*.45,w,3);};
  const out=[];
  /* 1. soccer: a green highway sign to Foxboro, with a soccer ball on it */
  {const q=TSEC[0],G=grp(q.d,q.o),pm=M('#8a8f98',{metalness:.7,roughness:.4});[-3,3].forEach(x=>cyl(.16,.18,7.1,pm,x,3.55,0,G,8));box(7.5,.14,.14,pm,0,3.5,0,G);
    box(7.6,3.6,.16,M('#14643a',{roughness:.6}),0,5.2,0,G);
    const t=cvs(768,368,(c,w,h)=>{c.fillStyle='#17703f';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=12;rr(c,12,12,w-24,h-24,26);c.stroke();
      c.fillStyle='#fff';c.beginPath();c.arc(w*.17,h*.42,78,0,7);c.fill();c.font='140px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('⚽',w*.17,h*.42+8);
      c.fillStyle='#fff';c.textAlign='left';let f=128;c.font='800 '+f+'px Arial';while(c.measureText('FOXBORO').width>w*.62&&f>40){f-=4;c.font='800 '+f+'px Arial';}c.fillText('FOXBORO',w*.32,h*.36);f=60;c.font='700 '+f+'px Arial';while(c.measureText('Gillette Stadium').width>w*.6&&f>20){f-=2;c.font='700 '+f+'px Arial';}c.fillText('Gillette Stadium',w*.33,h*.68);
      c.font='800 90px Arial';c.textAlign='center';c.fillText('↗',w*.17,h*.82);});
    pl(7.4,3.42,B(t),0,5.2,-.13,Math.PI,G);pl(7.4,3.42,B(t),0,5.2,.13,0,G);
    out.push({G,a:[2.4,5.45,-.7],b:[-2.4,5.45,.7],n:[0,0,-1]});}
  /* 2. Fenway Park: brick stands, the big green wall, and the tall light towers peeking over the trees */
  {const q=TSEC[1],G=grp(q.d,q.o);G.scale.x=-1;/* on the left: built mirrored, so the green wall still faces the road */
    const bt=cvs(512,256,(c,w,h)=>{brick(c,w,h,'#8a4a36',8);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,0,w,14);for(let x=18;x<w;x+=64){c.fillStyle='#2a2522';c.beginPath();c.moveTo(x,h*.55);c.lineTo(x,h*.32);c.arc(x+16,h*.32,16,Math.PI,0);c.lineTo(x+32,h*.55);c.fill();c.fillStyle='#d9cdb4';c.fillRect(x-3,h*.55,38,5);}
      c.fillStyle='#2d5a3a';for(let x=6;x<w;x+=128)c.fillRect(x,h*.72,56,h*.28);});rep(bt,3,1);
    box(44,14,80,S(bt),-5,7,0,G);
    const gt=cvs(512,256,(c,w,h)=>{c.fillStyle='#2f6b45';c.fillRect(0,0,w,h);c.strokeStyle='rgba(0,0,0,.18)';c.lineWidth=2;for(let x=0;x<w;x+=32){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}for(let y=0;y<h;y+=42){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
      c.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<40;i++)c.fillRect(Math.random()*w,Math.random()*h,20,3);c.fillStyle='#1d4a2e';c.fillRect(0,0,w,10);});
    box(2.6,18,62,S(gt,{roughness:.7}),18.5,9,0,G);
    const T=[[18.5,-20],[18.5,20],[-8,-44],[-8,44],[-30,-24],[-30,24]],pm=M('#9aa0a8',{metalness:.7,roughness:.4}),poles=new THREE.InstancedMesh(new THREE.CylinderGeometry(.45,.6,1,8),pm,T.length),
      lt=cvs(128,96,(c,w,h)=>{c.fillStyle='#3a3f46';c.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<6;x++){c.fillStyle='#fffbe6';c.beginPath();c.arc(11+x*21,12+y*24,8,0,7);c.fill();}}),
      heads=new THREE.InstancedMesh(new THREE.BoxGeometry(7,4.6,.8),B(lt),T.length),dm=new THREE.Object3D();
    T.forEach((p,i)=>{const y0=p[0]>10?18:0,top=34;dm.rotation.set(0,0,0);dm.scale.set(1,top-y0,1);dm.position.set(p[0],(top+y0)/2,p[1]);dm.updateMatrix();poles.setMatrixAt(i,dm.matrix);
      dm.scale.set(1,1,1);dm.position.set(p[0],top+2.2,p[1]);dm.rotation.set(-.25,Math.atan2(-5-p[0],-p[1]),0,'YXZ');dm.updateMatrix();heads.setMatrixAt(i,dm.matrix);});
    G.add(poles,heads);out.push({G,a:[20.3,19.6,-20],n:[-1,0,0]});}
  /* 3. the Theater District: a stone theatre with a glowing marquee and a tall blade sign */
  {const q=TSEC[2],G=grp(q.d,q.o),sw=cvs(256,256,(c,w,h)=>{c.fillStyle='#cdbfa6';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){c.fillStyle='rgba(0,0,0,.08)';c.fillRect(0,y,w,2);for(let x=(y/16%2)*24;x<w;x+=48)c.fillRect(x,y,2,16);}c.fillStyle='rgba(0,0,0,.05)';for(let i=0;i<300;i++)c.fillRect(Math.random()*w,Math.random()*h,3,3);});rep(sw,2,2);box(16,16,22,S(sw,{roughness:.9}),0,8,0,G);box(16.6,1,22.6,M('#b9a98c',{roughness:.8}),0,15.7,0,G);
    const ft=cvs(512,384,(c,w,h)=>{c.fillStyle='#d8ccb6';c.fillRect(0,0,w,h);c.fillStyle='rgba(0,0,0,.07)';for(let y=0;y<h;y+=16)c.fillRect(0,y,w,2);
      c.fillStyle='#b9a98c';c.fillRect(0,0,w,22);c.fillRect(0,h*.62,w,10);
      for(let i=0;i<5;i++){const x=34+i*96;c.fillStyle='#8d7d62';c.fillRect(x-5,58,62,124);c.fillStyle='#2a3440';c.fillRect(x,82,52,98);c.beginPath();c.arc(x+26,82,26,Math.PI,0);c.fill();c.fillStyle='#d8b470';c.fillRect(x+4,110,44,66);c.fillStyle='#8d7d62';c.fillRect(x+24,82,4,98);}
      c.fillStyle='#3a2a20';c.fillRect(40,h*.72,w-80,h*.28);for(let i=0;i<6;i++){const x=56+i*72;c.fillStyle='#c79a3c';c.fillRect(x,h*.76,52,h*.24);c.fillStyle='#4a2a1a';c.fillRect(x+6,h*.79,18,h*.21);c.fillRect(x+28,h*.79,18,h*.21);}});
    pl(22,16,S(ft),8.04,8,0,Math.PI/2,G);
    const mm=M('#2a2730',{roughness:.5,metalness:.3});box(3.6,2.5,15.2,mm,9.8,5.5,0,G);box(3.7,.18,15.3,M('#c9a13c',{metalness:.7,roughness:.35}),9.8,6.83,0,G);
    const mt=cvs(1024,144,(c,w,h)=>{c.fillStyle='#0d0b12';c.fillRect(0,0,w,h);c.fillStyle='#fff6d0';c.font='800 92px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('THE NUTCRACKER',w*.47,h/2+4);c.font='80px sans-serif';c.fillText('🩰',w*.93,h/2+6);});
    pl(14.4,1.9,B(mt),11.63,5.45,0,Math.PI/2,G);
    const bl=[[],[]];for(let i=0;i<=30;i++){const z=-7.2+i*.48;bl[i%2].push([11.7,6.55,z],[11.7,4.35,z]);}
    tun.bulbs=bl.map(L=>{const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.12,6,4),new THREE.MeshBasicMaterial({color:0xfff2b0}),L.length),dm=new THREE.Object3D();L.forEach((p,i)=>{dm.position.set(p[0],p[1],p[2]);dm.updateMatrix();im.setMatrixAt(i,dm.matrix);});G.add(im);return im;});
    const bt=cvs(160,512,(c,w,h)=>{c.fillStyle='#b3261f';c.fillRect(0,0,w,h);c.strokeStyle='#ffd23f';c.lineWidth=8;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#fff6d0';c.font='800 62px Georgia,serif';c.textAlign='center';c.textBaseline='middle';'THEATRE'.split('').forEach((ch,i)=>c.fillText(ch,w/2,44+i*68));});
    box(2.5,7.6,.34,M('#7a1a16'),9.5,11.8,9.6,G);pl(2.7,7.9,B(bt),9.5,11.8,9.6-.2,Math.PI,G);pl(2.7,7.9,B(bt),9.5,11.8,9.6+.2,0,G);
    out.push({G,a:[12.4,6.6,-5.5],n:[1,0,0]});}
  /* 4. the North End: old brick row houses with flat roofs; one big upstairs window shows a climbing wall */
  {const q=TSEC[3],G=grp(q.d,q.o),H=[[-14.6,13.5,'#8a4430'],[0,15.6,'#9a5a3c'],[14.6,12.6,'#7a3a2c']];
    H.forEach((hq,k)=>{const z=hq[0],h=hq[1],col=hq[2];box(12,h,14.2,M(shade(col,.85),{roughness:.95}),0,h/2,z,G);
      const ft=cvs(256,Math.round(256*h/14.2),(c,w,hh)=>{brick(c,w,hh,col,6);const fl=hh/h,gy=hh-4.2*fl;c.fillStyle='#2c2a2e';c.fillRect(0,gy,w,hh-gy);c.fillStyle='#e9e4da';c.fillRect(0,gy-6,w,6);
        c.fillStyle=k===1?'#1f6f8f':'#7a1f1f';c.beginPath();c.moveTo(14,gy+4);c.lineTo(w-14,gy+4);c.lineTo(w-6,gy+26);c.lineTo(6,gy+26);c.fill();c.fillStyle='#e9d9a8';c.fillRect(30,gy+34,70,hh-gy-34);c.fillStyle='#4a2c1c';c.fillRect(150,gy+30,40,hh-gy-30);
        const rows=Math.floor((h-4.6)/3.2);for(let r=0;r<rows;r++){const y=gy-14-(r+1)*3.2*fl+10;if(k===1&&(r===1||r===2))continue;[0,1,2].forEach(i=>win(c,24+i*80,y,46,3.2*fl*.62,'#e9e4da',Math.random()<.2));}
        if(k===1){const y0=gy-14-3*3.2*fl+10,y1=gy-14-1*3.2*fl+10+3.2*fl*.62,x0=22,x1=w-22;c.fillStyle='#e9e4da';c.fillRect(x0-5,y0-5,x1-x0+10,y1-y0+10);c.fillStyle='#8fb3c9';c.fillRect(x0,y0,x1-x0,y1-y0);
          c.fillStyle='#5e7f99';for(let i=0;i<5;i++){c.beginPath();c.moveTo(x0+i*46,y0);c.lineTo(x0+i*46+30,y1);c.lineTo(x0+i*46+8,y1);c.lineTo(x0+i*46-22,y0);c.fill();}
          const hc=['#ff3b30','#ffd23f','#34c759','#2d7fe0','#ff9500','#af52de'];for(let i=0;i<46;i++){c.fillStyle=hc[i%6];c.beginPath();c.arc(x0+8+Math.random()*(x1-x0-16),y0+8+Math.random()*(y1-y0-16),3+Math.random()*3,0,7);c.fill();}
          const cx=x0+(x1-x0)*.62,cy=y0+(y1-y0)*.45;c.fillStyle='#e23d3d';c.fillRect(cx-5,cy-4,10,16);c.fillStyle='#f1c9a5';c.beginPath();c.arc(cx,cy-9,6,0,7);c.fill();c.strokeStyle='#f1c9a5';c.lineWidth=3;c.beginPath();c.moveTo(cx-4,cy);c.lineTo(cx-12,cy-12);c.moveTo(cx+4,cy);c.lineTo(cx+12,cy-14);c.moveTo(cx-3,cy+12);c.lineTo(cx-10,cy+22);c.moveTo(cx+3,cy+12);c.lineTo(cx+9,cy+20);c.stroke();
          c.strokeStyle='#ffffffcc';c.lineWidth=4;c.strokeRect(x0,y0,x1-x0,y1-y0);c.fillStyle='#fff';c.font='800 22px Arial';c.textAlign='center';c.fillText('CLIMB',w/2,y0-10);}
        c.strokeStyle='#1a1a1a';c.lineWidth=2;if(k!==1){c.strokeRect(w-96,24,80,gy-60);for(let y=24;y<gy-36;y+=3.2*fl){c.beginPath();c.moveTo(w-96,y);c.lineTo(w-16,y);c.stroke();}}});
      pl(14.2,h,S(ft),6.04,h/2,z,Math.PI/2,G);box(1.3,.9,14.4,M('#5a4a3e',{roughness:.8}),6.2,h-.45,z,G);});
    {const wt=M('#7a5a3a',{roughness:.95});cyl(1.6,1.6,2.6,wt,-2,16,-14.6,G,12);const cn=new THREE.Mesh(new THREE.ConeGeometry(1.75,1.3,12),wt);cn.position.set(-2,17.95,-14.6);G.add(cn);[-1,1].forEach(a=>cyl(.08,.08,1.3,M('#3a3a3a'),-2+a*1.1,14.1,-14.6,G,4));}
    out.push({G,a:[6.6,12.3,-2.2],n:[1,0,0]});}
  /* 5. the big arena next to the white bridge, with its glowing band and a sign out front */
  {const q=TSEC[4],G=grp(q.d,q.o);
    const at=cvs(512,256,(c,w,h)=>{c.fillStyle='#9aa0a6';c.fillRect(0,0,w,h);c.fillStyle='#d9dde0';c.fillRect(0,0,w,h*.16);
      const g=c.createLinearGradient(0,h*.2,0,h*.5);g.addColorStop(0,'#3a2a7a');g.addColorStop(1,'#1d4fa8');c.fillStyle=g;c.fillRect(0,h*.2,w,h*.3);c.fillStyle='rgba(255,255,255,.55)';for(let x=0;x<w;x+=24)c.fillRect(x,h*.2,2,h*.3);
      c.fillStyle='#24323f';c.fillRect(0,h*.68,w,h*.32);c.fillStyle='#ffd58a';for(let x=8;x<w;x+=32)c.fillRect(x,h*.74,20,h*.2);c.fillStyle='#7d848b';for(let x=0;x<w;x+=32)c.fillRect(x,h*.68,5,h*.32);});rep(at,5,1);
    const body=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,40,1,true),S(at,{emissive:new THREE.Color(0xffffff),emissiveMap:at,emissiveIntensity:.18,side:THREE.DoubleSide}));body.scale.set(26,22,36);body.position.y=11;G.add(body);
    const rf=new THREE.Mesh(new THREE.SphereGeometry(1,40,8,0,6.2832,0,1.1),M('#c4c8cc',{roughness:.6}));rf.scale.set(26.6/Math.sin(1.1),5,36.6/Math.sin(1.1));rf.position.y=22-5*Math.cos(1.1);G.add(rf);
    const sm=M('#2a2d33',{roughness:.5,metalness:.4});[-6,6].forEach(z=>cyl(.3,.3,8.6,sm,-29,4.3,z,G,8));box(.5,3.6,16.6,sm,-29,10,0,G);
    const st=cvs(1024,224,(c,w,h)=>{c.fillStyle='#111827';c.fillRect(0,0,w,h);c.strokeStyle='#ffd23f';c.lineWidth=8;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#fff';c.font='800 104px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('TD GARDEN',w*.46,h*.4);
      c.fillStyle='#ffd23f';c.font='800 52px Arial';c.fillText('ROCK CONCERT TONIGHT',w*.46,h*.8);c.font='120px sans-serif';c.fillText('🎸',w*.9,h*.52);});
    pl(16.4,3.45,B(st),-29.3,10,0,-Math.PI/2,G);
    out.push({G,a:[-29.8,10.3,6.4],n:[-1,0,0]});}
  /* 6. the Blue Hills: a brown attraction sign with an owl and an exit arrow, left of the highway by the hills */
  {const q=TSEC.find(x=>x.k==='bluehills'),G=grp(q.d,q.o),pm=M('#8a8f98',{metalness:.7,roughness:.4});[-3,3].forEach(x=>cyl(.16,.18,7.1,pm,x,3.55,0,G,8));box(7.5,.14,.14,pm,0,3.5,0,G);
    const t=cvs(768,368,(c,w,h)=>{c.fillStyle='#6b3f22';c.fillRect(0,0,w,h);c.strokeStyle='#f4ecdc';c.lineWidth=12;rr(c,12,12,w-24,h-24,26);c.stroke();
      c.fillStyle='#f4ecdc';c.beginPath();c.arc(w*.16,h*.42,74,0,7);c.fill();c.font='120px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🦉',w*.16,h*.42+8);
      c.fillStyle='#f4ecdc';c.textAlign='left';let f=118;c.font='800 '+f+'px Arial';while(c.measureText('BLUE HILLS').width>w*.62&&f>40){f-=4;c.font='800 '+f+'px Arial';}c.fillText('BLUE HILLS',w*.31,h*.35);
      f=60;c.font='700 '+f+'px Arial';while(c.measureText('Trailside Museum').width>w*.62&&f>20){f-=2;c.font='700 '+f+'px Arial';}c.fillText('Trailside Museum',w*.32,h*.66);
      c.font='800 90px Arial';c.textAlign='center';c.fillText('↖',w*.16,h*.83);c.font='700 44px Arial';c.fillText('EXIT',w*.86,h*.86);});
    const sm=new THREE.MeshBasicMaterial({map:t}),bm=M('#5a3420',{roughness:.6});box(7.6,3.6,.16,[bm,bm,bm,bm,sm,sm],0,5.2,0,G);
    out.push({G,q,a:[2.2,5.3,-.7],b:[-2.2,5.3,.7],n:[0,0,-1]});}
  /* 7. Franklin Park Zoo: a brown attraction sign with a giraffe and an exit arrow, right of the highway past the hills */
  {const q=TSEC.find(x=>x.k==='zoo'),G=grp(q.d,q.o),pm=M('#8a8f98',{metalness:.7,roughness:.4});[-3,3].forEach(x=>cyl(.16,.18,7.1,pm,x,3.55,0,G,8));box(7.5,.14,.14,pm,0,3.5,0,G);
    const t=cvs(768,368,(c,w,h)=>{c.fillStyle='#6b3f22';c.fillRect(0,0,w,h);c.strokeStyle='#f4ecdc';c.lineWidth=12;rr(c,12,12,w-24,h-24,26);c.stroke();
      c.fillStyle='#f4ecdc';c.beginPath();c.arc(w*.16,h*.42,74,0,7);c.fill();c.font='120px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🦒',w*.16,h*.42+8);
      c.fillStyle='#f4ecdc';c.textAlign='left';let f=100;c.font='800 '+f+'px Arial';while(c.measureText('FRANKLIN PARK').width>w*.62&&f>40){f-=4;c.font='800 '+f+'px Arial';}c.fillText('FRANKLIN PARK',w*.31,h*.35);
      f=88;c.font='800 '+f+'px Arial';while(c.measureText('ZOO').width>w*.62&&f>20){f-=2;c.font='800 '+f+'px Arial';}c.fillText('ZOO',w*.32,h*.66);
      c.font='800 90px Arial';c.textAlign='center';c.fillText('↗',w*.16,h*.83);c.font='700 44px Arial';c.fillText('EXIT',w*.86,h*.86);});
    const sm=new THREE.MeshBasicMaterial({map:t}),bm=M('#5a3420',{roughness:.6});box(7.6,3.6,.16,[bm,bm,bm,bm,sm,sm],0,5.2,0,G);
    out.push({G,q,a:[2.2,5.3,-.7],b:[-2.2,5.3,.7],n:[0,0,-1]});}
  /* the duck boat tour: a yellow sign with a duck */
  {const q=TSEC.find(x=>x.k==='duck'),G=grp(q.d,q.o),pm=M('#8a8f98',{metalness:.7,roughness:.4});[-3,3].forEach(x=>cyl(.16,.18,7.1,pm,x,3.55,0,G,8));box(7.5,.14,.14,pm,0,3.5,0,G);
    const t=cvs(768,368,(c,w,h)=>{c.fillStyle='#f2c230';c.fillRect(0,0,w,h);c.strokeStyle='#1e5aa8';c.lineWidth=12;rr(c,12,12,w-24,h-24,26);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(w*.16,h*.42,74,0,7);c.fill();c.font='120px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🦆',w*.16,h*.42+8);
      c.fillStyle='#1e5aa8';c.textAlign='left';let f=118;c.font='800 '+f+'px Arial';while(c.measureText('DUCK TOURS').width>w*.62&&f>40){f-=4;c.font='800 '+f+'px Arial';}c.fillText('DUCK TOURS',w*.31,h*.36);f=56;c.font='700 '+f+'px Arial';while(c.measureText('Land & River').width>w*.6&&f>20){f-=2;c.font='700 '+f+'px Arial';}c.fillText('Land & River',w*.32,h*.68);});
    const sm=new THREE.MeshBasicMaterial({map:t}),bm=M('#1e5aa8',{roughness:.6});box(7.6,3.6,.16,[bm,bm,bm,bm,sm,sm],0,5.2,0,G);out.push({G,q,a:[2.2,5.3,-.7],b:[-2.2,5.3,.7],n:[0,0,-1]});}
  /* 11-13. the learning places on the drive: a market sign, the farm sign, a fire station sign */
  [['grocery','#17703f','#fff','🛒','MARKET','Groceries · Open','#14643a'],['farm','#6b3f22','#f4ecdc','🐄','DRUMLIN FARM','Mass Audubon','#5a3420'],['fire','#a33a2a','#fff','🚒','FIRE STATION','Engine Company','#7a2a1e'],['strider','#2e7d32','#fff','🚲','ESPLANADE','Bike Path · River','#1f5a24']].forEach(([k,bgc,fg,em,t1,t2,edge])=>{
    const q=TSEC.find(x=>x.k===k);if(!q)return;const G=grp(q.d,q.o),pm=M('#8a8f98',{metalness:.7,roughness:.4});[-3,3].forEach(x=>cyl(.16,.18,7.1,pm,x,3.55,0,G,8));box(7.5,.14,.14,pm,0,3.5,0,G);
    const t=cvs(768,368,(c,w,h)=>{c.fillStyle=bgc;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.lineWidth=12;rr(c,12,12,w-24,h-24,26);c.stroke();c.fillStyle=fg;c.beginPath();c.arc(w*.16,h*.42,74,0,7);c.fill();c.font='120px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(em,w*.16,h*.42+8);
      c.fillStyle=fg;c.textAlign='left';let f=110;c.font='800 '+f+'px Arial';while(c.measureText(t1).width>w*.62&&f>40){f-=4;c.font='800 '+f+'px Arial';}c.fillText(t1,w*.31,h*.36);f=60;c.font='700 '+f+'px Arial';while(c.measureText(t2).width>w*.6&&f>20){f-=2;c.font='700 '+f+'px Arial';}c.fillText(t2,w*.32,h*.68);});
    const sm=new THREE.MeshBasicMaterial({map:t}),bm=M(edge,{roughness:.6});box(7.6,3.6,.16,[bm,bm,bm,bm,sm,sm],0,5.2,0,G);out.push({G,q,a:[2.2,5.3,-.7],b:[-2.2,5.3,.7],n:[0,0,-1]});});
  /* 10. the Harbor Islands ferry: a brown attraction sign with a ferry, on the left by the waterfront */
  {const q=TSEC.find(x=>x.k==='ferry'),G=grp(q.d,q.o),pm=M('#8a8f98',{metalness:.7,roughness:.4});[-3,3].forEach(x=>cyl(.16,.18,7.1,pm,x,3.55,0,G,8));box(7.5,.14,.14,pm,0,3.5,0,G);
    const t=cvs(768,368,(c,w,h)=>{c.fillStyle='#6b3f22';c.fillRect(0,0,w,h);c.strokeStyle='#f4ecdc';c.lineWidth=12;rr(c,12,12,w-24,h-24,26);c.stroke();
      c.fillStyle='#f4ecdc';c.beginPath();c.arc(w*.16,h*.42,74,0,7);c.fill();c.font='120px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('⛴️',w*.16,h*.42+8);
      c.fillStyle='#f4ecdc';c.textAlign='left';let f=100;c.font='800 '+f+'px Arial';while(c.measureText('HARBOR ISLANDS').width>w*.62&&f>40){f-=4;c.font='800 '+f+'px Arial';}c.fillText('HARBOR ISLANDS',w*.31,h*.35);
      f=60;c.font='700 '+f+'px Arial';while(c.measureText('Ferry · Long Wharf').width>w*.62&&f>20){f-=2;c.font='700 '+f+'px Arial';}c.fillText('Ferry · Long Wharf',w*.32,h*.66);
      c.font='800 90px Arial';c.textAlign='center';c.fillText('↖',w*.16,h*.83);c.font='700 44px Arial';c.fillText('EXIT',w*.86,h*.86);});
    const sm=new THREE.MeshBasicMaterial({map:t}),bm=M('#5a3420',{roughness:.6});box(7.6,3.6,.16,[bm,bm,bm,bm,sm,sm],0,5.2,0,G);
    out.push({G,q,a:[2.2,5.3,-.7],b:[-2.2,5.3,.7],n:[0,0,-1]});}
  /* 9. the Boston Grand Prix: a green highway sign with a checkered flag */
  {const q=TSEC.find(x=>x.k==='kart'),G=grp(q.d,q.o),pm=M('#8a8f98',{metalness:.7,roughness:.4});[-3,3].forEach(x=>cyl(.16,.18,7.1,pm,x,3.55,0,G,8));box(7.5,.14,.14,pm,0,3.5,0,G);
    const t=cvs(768,368,(c,w,h)=>{c.fillStyle='#17703f';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=12;rr(c,12,12,w-24,h-24,26);c.stroke();
      c.fillStyle='#fff';c.beginPath();c.arc(w*.16,h*.42,74,0,7);c.fill();c.font='120px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🏁',w*.16,h*.42+8);
      c.fillStyle='#fff';c.textAlign='left';let f=118;c.font='800 '+f+'px Arial';while(c.measureText('GRAND PRIX').width>w*.62&&f>40){f-=4;c.font='800 '+f+'px Arial';}c.fillText('GRAND PRIX',w*.31,h*.36);
      f=60;c.font='700 '+f+'px Arial';while(c.measureText('Race Track').width>w*.6&&f>20){f-=2;c.font='700 '+f+'px Arial';}c.fillText('Race Track',w*.32,h*.68);
      c.font='800 90px Arial';c.textAlign='center';c.fillText('↗',w*.16,h*.83);c.font='700 44px Arial';c.fillText('EXIT',w*.86,h*.86);});
    const sm=new THREE.MeshBasicMaterial({map:t}),bm=M('#14643a',{roughness:.6});box(7.6,3.6,.16,[bm,bm,bm,bm,sm,sm],0,5.2,0,G);
    out.push({G,q,a:[2.2,5.3,-.7],b:[-2.2,5.3,.7],n:[0,0,-1]});}
  /* 8. the Spaceport: a green highway sign with a rocket, by the sea, pointing out to the harbor */
  {const q=TSEC.find(x=>x.k==='space'),G=grp(q.d,q.o),pm=M('#8a8f98',{metalness:.7,roughness:.4});[-3,3].forEach(x=>cyl(.16,.18,7.1,pm,x,3.55,0,G,8));box(7.5,.14,.14,pm,0,3.5,0,G);
    const t=cvs(768,368,(c,w,h)=>{c.fillStyle='#17703f';c.fillRect(0,0,w,h);c.strokeStyle='#fff';c.lineWidth=12;rr(c,12,12,w-24,h-24,26);c.stroke();
      c.fillStyle='#fff';c.beginPath();c.arc(w*.16,h*.42,74,0,7);c.fill();c.font='120px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🚀',w*.16,h*.42+8);
      c.fillStyle='#fff';c.textAlign='left';let f=118;c.font='800 '+f+'px Arial';while(c.measureText('SPACEPORT').width>w*.62&&f>40){f-=4;c.font='800 '+f+'px Arial';}c.fillText('SPACEPORT',w*.31,h*.36);
      f=60;c.font='700 '+f+'px Arial';while(c.measureText('Boston Harbor').width>w*.6&&f>20){f-=2;c.font='700 '+f+'px Arial';}c.fillText('Boston Harbor',w*.32,h*.68);
      c.font='800 90px Arial';c.textAlign='center';c.fillText('↗',w*.16,h*.83);c.font='700 44px Arial';c.fillText('EXIT',w*.86,h*.86);});
    const sm=new THREE.MeshBasicMaterial({map:t}),bm=M('#14643a',{roughness:.6});box(7.6,3.6,.16,[bm,bm,bm,bm,sm,sm],0,5.2,0,G);
    out.push({G,q,a:[2.2,5.3,-.7],b:[-2.2,5.3,.7],n:[0,0,-1]});}
  /* the sparkles: a golden glint and a little twinkle on each secret */
  const gt=cvs(128,128,(c,w,h)=>{const g=c.createRadialGradient(64,64,0,64,64,40);g.addColorStop(0,'rgba(255,255,240,1)');g.addColorStop(.35,'rgba(255,226,120,.85)');g.addColorStop(1,'rgba(255,200,40,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
    c.fillStyle='rgba(255,250,220,1)';c.strokeStyle='rgba(214,140,0,.9)';c.lineWidth=3;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?13:62;c.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r);}c.closePath();c.stroke();c.fill();});
  tun.sec=out.map((o,i)=>{o.G.updateMatrixWorld(true);const v=a=>o.G.localToWorld(new V3(a[0],a[1],a[2])),n=new V3(o.n[0],o.n[1],o.n[2]).applyQuaternion(o.G.quaternion);
    const sp=[0,1].map(k=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,transparent:true,depthWrite:false,depthTest:true}));m.renderOrder=6;m.frustumCulled=false;m.visible=false;s.add(m);return m;});
    return {q:o.q||TSEC[i],G:o.G,pa:v(o.a),pb:o.b?v(o.b):null,n,sp,p:new V3()};});
}
/* is this secret sparkling now? (on our stretch of road, not used yet, and its game exists in this version) */
function tSecLive(x){const q=x.q;return TU.phase==='run'&&!TU.leave&&!TU.xray&&!TU.sk[q.k]&&TU.d>=q.a&&TU.d<=q.b&&tSecOk(q);}
function tSecUpd(dt){if(!tun.sec)return;const now=performance.now(),t=now/1000;let look=null,ld=1e9;
  if(tun.bulbs){const f=(t*3|0)%2;tun.bulbs[0].material.color.setHex(f?0xfff2b0:0x8a6a2a);tun.bulbs[1].material.color.setHex(f?0x8a6a2a:0xfff2b0);}
  tun.sec.forEach((x,i)=>{const on=tSecLive(x);x.sp[0].visible=x.sp[1].visible=on;if(!on)return;
    /* the sparkle sits on the side of the thing we are looking from */
    const back=x.pb&&_tv.copy(cam.position).sub(x.pa).dot(x.n)<0;x.p.copy(back?x.pb:x.pa).addScaledVector(x.n,back?-.05:.05);
    const dist=cam.position.distanceTo(x.p),k=Math.max(2.8,dist*.15),p1=.8+.3*Math.sin(t*5.2+i),p2=.55+.45*Math.max(0,Math.sin(t*3.1+i*2));
    x.sp[0].position.copy(x.p);x.sp[0].scale.setScalar(k*p1);x.sp[0].material.rotation=t*.7;
    x.sp[1].position.copy(x.p).addScaledVector(cam.up,k*.38);x.sp[1].position.x+=k*.25;x.sp[1].scale.setScalar(k*.45*p2);x.sp[1].material.rotation=-t*1.3;
    if(x.q.d<ld){ld=x.q.d;look=x;}});/* the first one still sparkling is the one to look at */
  TU.secLook=look;
  /* the first time on a ride, a gentle hint, in a gap between the lessons */
  if(look&&!TU.hint&&!TU.tk&&!TU.need&&!TU.done&&TU.d>=look.q.d-20&&now-(TU.lesT||0)>3400&&!(TU.L[TU.lesson]&&TU.L[TU.lesson].d-TU.d<Math.max(30,TU.v*3.6))){TU.hint=1;TU.lesT=now;tBig('✨','Something is sparkling!',4200);say(TSECHINT);snd.chime&&snd.chime();}
  /* the ticket line waits for a lesson to finish speaking */
  if(TU.sq&&now>=TU.sq.at&&now-(TU.lesT||0)>2600){say(TU.sq.t);TU.sq=null;TU.lesT=now;}
  /* at the end of the drive a ticket that is up gets its time to be tapped before going home */
  if(TU.done&&TU.tk&&!TU.leave&&!TU.tkExt){TU.tkExt=1;const id=++TU.fid;setTimeout(()=>{if(mode==='tunnel'&&TU.done&&TU.fid===id)setMode('menu');},TU.tkT*1000+800);}
  if(TU.tk&&!TU.leave){TU.tkT-=dt;if(TU.tkT<=0||(TU.d>TU.tk.b+30)){$('tsec').classList.add('hide');TU.tk=null;TU.sq=null;}}}
/* the rear-facing car seat turns to look at a sparkling secret */
function tSecYaw(V){const x=TU.secLook,U=V.userData;if(!x||TU.view!=='seat'||!U.seatEye)return NaN;V.updateMatrixWorld();_tw.copy(x.p);V.worldToLocal(_tw);const e=U.seatEye;let a=Math.atan2(_tw.x-e.x,_tw.z-e.z);if(U.van||U.secWrap){if(a>0)a-=Math.PI*2;}return U.van?clamp(a,-4.5,-1.75):clamp(a,U.secMin,U.secMax);}
/* outside and driver's-seat views turn toward a sparkling secret too, so every ride can find them */
function tSecAim(t,dt){const x=TU.secLook;TU.sb=(TU.sb||0)+(((x&&cam.position.distanceTo(x.p)<140)?1:0)-(TU.sb||0))*Math.min(1,dt*1.6);if(x)TU.sbP=(TU.sbP||new V3()).copy(x.p);if(TU.sb>.01&&TU.sbP)t.lerp(TU.sbP,.6*TU.sb);}
function tSecTap(cx,cy){if(mode!=='tunnel'||!tun||!tun.sec||TU.phase!=='run'||TU.leave)return false;const R=Math.max(64,Math.min(innerWidth,innerHeight)*.17);let best=null,bd=R;
  tun.sec.forEach(x=>{if(!tSecLive(x))return;_tv.copy(x.p).project(cam);if(_tv.z>1||_tv.z<-1)return;const sx=(_tv.x+1)/2*innerWidth,sy=(1-_tv.y)/2*innerHeight,dd=Math.hypot(sx-cx,sy-cy);if(dd<bd){bd=dd;best=x;}});
  /* or a tap right on the building, sign or tower itself */
  if(!best){const rc=tSecTap.rc||(tSecTap.rc=new THREE.Raycaster()),nv=new THREE.Vector2(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);rc.setFromCamera(nv,cam);let bh=1e9;
    tun.sec.forEach(x=>{if(!tSecLive(x))return;const h=rc.intersectObject(x.G,true)[0];if(h&&h.distance<bh){bh=h.distance;best=x;}});}
  if(!best)return false;const q=best.q,now=performance.now();audioInit();TU.sk[q.k]=1;TU.tk=q;TU.tkT=16;TU.tkAt=now;const b=$('tsec');b.textContent=q.e+'🎟️';b.classList.remove('hide');
  snd.chime&&snd.chime();tone(1320,.12,'sine',.12,.1);tBig('🎟️',q.w,6000);TU.sq={t:q.s,at:now};
  return true;}
function tSecGo(){const q=TU.tk;if(!q||TU.leave||mode!=='tunnel')return;if(q.lp){if(performance.now()-(TU.tkAt||0)<500)return;audioInit();$('tsec').classList.add('hide');TU.tk=null;TU.sq=null;if(typeof lpOpen==='function')lpOpen(q.lp);return;}/* the same tap that found the sparkle must not also take the ticket */if(performance.now()-(TU.tkAt||0)<500)return;audioInit();$('tsec').classList.add('hide');TU.leave=1;TU.sq=null;const id=++TU.fid;
  tNeed(null);if(TU.xray)tXray(false);levU.set(0);snd.ding();tBig.flush();$('tbig').style.opacity=0;
  setTimeout(()=>{if(mode!=='tunnel'||TU.fid!==id)return;engine(0,200,0,40);setMode(q.mode);},700);}
canvas.addEventListener('pointerdown',e=>{if(mode==='tunnel')tSecTap(e.clientX,e.clientY);});
