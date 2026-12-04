'use strict';
/* =====================================================================
   acela_world.js : the things to see along the Fast Train line, built
   where their words come up (AMARK in acela.js). Each one is placed a
   little further along than its words, so the outside camera (behind the
   train, looking ahead) has it on screen while the line is shown.
   One export: afxBuildWorld(scene, helpers) -> {upd(dt,t,d)}.
   AFXCLR: boxes [d0,d1,o0,o1] kept free of trees and houses round them.
   Local frame inside place(): +z = along the line (forward), +x = LEFT.
   Counts the words ask for are exact: 4 cows, 3 harbor boats, 4 sails,
   3 white birds, 4 freight cars, 2 horses.
   ===================================================================== */
/* where the outside camera glances while each sight's words are up: key -> [d, o, height] (o minus = left) */
const AFXAT={bostonsky:[475,-10,55],dome:[1700,-150,22],cows:[2120,-44,3],harbor:[3160,-76,4],thames:[3330,-60,0],lighthouse:[3760,-92,16],ctriver:[3760,-50,0],newhaven:[4440,85,22],sound:[4600,-110,4],redbridge:[5540,2,30],nyc:[6080,-120,90],marsh:[7700,-42,3],liftbridge:[7860,2,30],freight:[8400,16,3],schoolbus:[9030,-22,3],delaware:[9500,150,8],redbarn:[10040,-45,5],philly:[10640,96,50],susq:[12200,-80,0],baltimore:[13640,-95,14],capitol:[15640,230,25],monument:[15800,-170,60]};
const AFXCLR=[[15480,15800,40,420],[15700,15900,-280,-60],[1560,1840,-270,-40],[400,460,-125,-65],[490,550,85,140],[2060,2180,-80,-10],[4390,4500,55,130],[7665,7735,-66,-18],[8285,8480,8,26],[8995,9065,-62,62],[9965,10105,-100,-10],[13560,13760,-190,-20]];
function afxBuildWorld(s,h){
  const PI=Math.PI,place=h.place,tag=h.tag;
  /* one palette texture: almost every piece shares one material, so a whole sight merges into one or two draw calls */
  const PN=16,pc=document.createElement('canvas');pc.width=pc.height=PN*4;const px=pc.getContext('2d'),pmap={};let pn=0;
  const pt=new THREE.CanvasTexture(pc);pt.encoding=THREE.sRGBEncoding;pt.magFilter=pt.minFilter=THREE.NearestFilter;pt.generateMipmaps=false;
  const puv=c=>{let q=pmap[c];if(!q){const i=Math.min(pn++,PN*PN-1);px.fillStyle=c;px.fillRect((i%PN)*4,((i/PN)|0)*4,4,4);q=pmap[c]=[((i%PN)+.5)/PN,1-(((i/PN)|0)+.5)/PN];pt.needsUpdate=true;}return q;};
  const PM=new THREE.MeshStandardMaterial({map:pt,roughness:.8}),PMD=new THREE.MeshStandardMaterial({map:pt,roughness:.8,side:THREE.DoubleSide}),PX=new THREE.MeshStandardMaterial({map:pt,roughness:.3,metalness:.55});
  const paint=(g,c)=>{const q=puv(c),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,q[0],q[1]);return g;};
  const pm=(g,c,x,y,z,par,mat)=>{const m=new THREE.Mesh(paint(g,c),mat||PM);m.position.set(x||0,y||0,z||0);if(par)par.add(m);return m;};
  const bx=(w,hh,d,c,x,y,z,par,mat)=>pm(new THREE.BoxGeometry(w,hh,d),c,x,y,z,par,mat);
  const cy=(rt,rb,hh,c,x,y,z,par,seg,mat)=>pm(new THREE.CylinderGeometry(rt,rb,hh,seg||8),c,x,y,z,par,mat);
  const sp=(r,c,x,y,z,par,mat)=>pm(new THREE.SphereGeometry(r,10,7),c,x,y,z,par,mat);
  const gb=(w,hh,l,c,x,y,z,par)=>pm(gable(w,hh,l),c,x,y,z,par);
  const tri=(par,pts,c)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(pts.length/3*2).fill(0),2));g.computeVertexNormals();return pm(g,c,0,0,0,par,PMD);};
  const sub=(par,x,y,z,ry)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);g.rotation.y=ry||0;par.add(g);return g;};
  const water=h.G.water,pond=(d,o,r,sx)=>{const w=new THREE.Mesh(new THREE.CircleGeometry(r,20),water);w.rotation.x=-PI/2;w.scale.y=sx||1;w.position.copy(aP(d,o,.07));s.add(w);return w;};
  /* a sailboat: white hull, a mast and one white sail. Faces +z. */
  const sailboat=(g,x,z,k,hc)=>{const b=sub(g,x,0,z,0);b.scale.setScalar(k||1);bx(2.6,1.2,8,hc||'#f4f4f0',0,.2,0,b);bx(2.2,.2,7.4,'#b98a54',0,.86,0,b);cy(.1,.1,10,'#8a6a3a',0,5.8,.9,b,5);bx(1.4,.9,2,'#f4f4f0',0,1.3,-1.6,b);
    tri(b,[0,1.5,.8, 0,10.6,.8, 0,1.5,-3.4],'#ffffff');return b;};
  /* a black and white cow, standing. Faces +z. */
  const cow=(g,x,z,ry)=>{const c=sub(g,x,0,z,ry);c.scale.setScalar(2.8);bx(.9,.8,1.8,'#f4f2ec',0,1.15,0,c);[[.46,1.25,.3,.5],[-.46,1.05,-.4,.55],[.46,1.0,-.55,.4],[-.46,1.3,.45,.4]].forEach(q=>bx(.02,.42,q[3],'#1b1b1b',q[0],q[1],q[2],c));bx(.5,.36,.5,'#1b1b1b',0,1.56,-.1,c).scale.set(1.7,.1,1.2);
    bx(.48,.5,.6,'#f4f2ec',0,1.42,1.12,c);bx(.4,.22,.2,'#f2a6b0',0,1.28,1.46,c);bx(.5,.24,.4,'#1b1b1b',0,1.62,1.06,c);[1,-1].forEach(s=>{bx(.14,.08,.08,'#e8dcc0',s*.3,1.7,1.0,c);bx(.04,.06,.02,'#1b1b1b',s*.16,1.5,1.42,c);});
    [[.3,.65],[-.3,.65],[.3,-.65],[-.3,-.65]].forEach(q=>bx(.18,.8,.18,'#f4f2ec',q[0],.4,q[1],c));bx(.06,.6,.06,'#1b1b1b',0,1.0,-.92,c);bx(.3,.16,.3,'#f2a6b0',0,.72,.3,c);return c;};
  const horse=(g,x,z,ry,col,mane)=>{const c=sub(g,x,0,z,ry);c.scale.setScalar(2.6);bx(.62,.7,1.6,col,0,1.3,0,c);const n=bx(.34,.9,.4,col,0,1.85,.85,c);n.rotation.x=.55;bx(.3,.34,.7,col,0,2.15,1.25,c);bx(.08,.2,.08,col,.1,2.38,1.0,c);bx(.08,.2,.08,col,-.1,2.38,1.0,c);bx(.08,.7,.3,mane,0,1.95,.75,c).rotation.x=.55;
    [1,-1].forEach(s=>bx(.03,.06,.06,'#1b1b1b',s*.15,2.22,1.4,c));[[.2,.6],[-.2,.6],[.2,-.6],[-.2,-.6]].forEach(q=>bx(.14,.95,.14,col,q[0],.47,q[1],c));const t=bx(.12,.8,.12,mane,0,1.25,-.9,c);t.rotation.x=-.3;return c;};
  /* winter only (seasons.js): a trodden, hay-strewn patch of brown ground under the animals, so white cows and a white horse
     still stand out against the snow and the count stays easy. Its own materials, kept out of the snow tint. */
  const WM=(c)=>{const m=new THREE.MeshStandardMaterial({color:C(c),roughness:1});m.userData.snSkip=true;return m;},wmud=WM('#7a5a3c'),wstraw=WM('#b8934e'),whay=WM('#d9b45a');
  const winterPatch=(g,W,L,bales)=>{const w=sub(g,0,0,0,0);w.userData.dyn=true;w.userData.snOnly=['winter'];w.visible=false;
    const m=new THREE.Mesh(new THREE.BoxGeometry(W,.08,L),wmud);m.position.y=.12;w.add(m);
    for(let i=0;i<14;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(1.6+(i%3),.04,1.2+(i%4)*.5),wstraw);p.position.set(((i*37)%10/10-.5)*W*.8,.18,((i*53)%10/10-.5)*L*.8);p.rotation.y=i;w.add(p);}
    (bales||[]).forEach(q=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,1.5,14),whay);b.rotation.z=PI/2;b.position.set(q[0],1.1,q[1]);w.add(b);});return w;};
  const fence=(g,x0,z0,x1,z1,c)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/3)),ry=Math.atan2(x1-x0,z1-z0),f=sub(g,(x0+x1)/2,0,(z0+z1)/2,ry);for(let i=0;i<=n;i++)bx(.2,1.4,.2,c,0,.7,-L/2+i*L/n,f);[.6,1.15].forEach(y=>bx(.1,.14,L,c,0,y,0,f));};
  /* ---- Boston: a tall blue glass tower and a tall grey tower with an antenna ---- */
  place(430,-95,g=>{bx(26,150,12,'#5f8fc0',0,75,0,g,PX);bx(26.4,.6,12.4,'#3f6f9f',0,150,0,g);for(let y=12;y<150;y+=12)bx(26.2,.25,12.2,'#7fa8d0',0,y,0,g,PX);});
  place(520,110,g=>{bx(26,128,26,'#9aa0a8',0,64,0,g);for(let y=8;y<128;y+=6)bx(26.3,2.2,26.3,'#4a5662',0,y,0,g);bx(18,10,18,'#9aa0a8',0,133,0,g);cy(.5,1,26,'#c9ced6',0,151,0,g,6);});tag('Boston',470,0,180,1.2);
  /* ---- four cows in a field with a white fence ---- */
  place(2120,-44,g=>{const W=20,L=50;fence(g,-W,-L/2,W,-L/2,'#f4f4f0');fence(g,-W,L/2,W,L/2,'#f4f4f0');fence(g,-W,-L/2,-W,L/2,'#f4f4f0');fence(g,W,-L/2,W,L/2,'#f4f4f0');bx(2*W,.06,L,'#7fae45',0,.04,0,g);
    cow(g,-10,-15,PI/2);cow(g,8,-6,-.4);cow(g,-6,8,PI);cow(g,10,17,PI/2+.3);bx(1.2,.6,3,'#6b4a2c',-14,.3,18,g);winterPatch(g,2*W-1,L-1,[[15,-20],[-15,2]]);});
  /* ---- the harbor: a wooden dock and three sailboats ---- */
  place(3160,-46,g=>{bx(26,.4,3,'#8a6a45',13,.25,0,g);for(let x=2;x<=26;x+=4)[-1.4,1.4].forEach(z=>cy(.2,.2,3,'#5a4630',x,-1,z,g,5));
    sailboat(g,22,-14,1.3);sailboat(g,38,8,1.4,'#d4e6f4');sailboat(g,26,28,1.2,'#f4e2c8');});
  /* ---- New Haven: an old school with two tall stone towers ---- */
  place(4440,85,g=>{const st='#b8a888',dk='#8f8270';bx(40,14,18,st,0,7,0,g);gb(40,6,18.6,dk,0,14,0,g).rotation.y=PI/2;
    [[-10,46,12],[12,38,10]].forEach(q=>{const x=q[0],H=q[1],w=q[2];bx(w,H,w,st,x,H/2,0,g);bx(w+.8,1,w+.8,dk,x,H,0,g);const c=cy(0,w*.62,10,dk,x,H+5.5,0,g,4);c.rotation.y=PI/4;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(a=>{cy(.5,.7,6,st,x+a[0]*w/2,H+3,a[1]*w/2,g,5);cy(0,.6,2.4,dk,x+a[0]*w/2,H+7.2,a[1]*w/2,g,4);});
      for(let y=8;y<H-4;y+=8)[-1,1].forEach(s=>bx(1.6,4,.3,'#3a4a5a',x+s*w*.22,y,w/2+.05,g));});});
  /* ---- Long Island Sound: four sailboats ---- */
  place(4600,-110,g=>{sailboat(g,30,-8,1.15);sailboat(g,6,12,1.3,'#e8d0d0');sailboat(g,-24,-14,1.2,'#d4e6f4');sailboat(g,-12,38,1.1);});
  /* ---- under the river: blue water painted along the tunnel walls ---- */
  { const wt=cvs(512,128,(c,w,hh)=>{c.fillStyle='#1f6fa8';c.fillRect(0,0,w,hh);c.strokeStyle='#8fd3ff';c.lineWidth=7;for(let r=0;r<3;r++){c.beginPath();for(let x=0;x<=w;x+=8)c.lineTo(x,22+r*36+8*Math.sin(x/32+r));c.stroke();}
      [[90,70,'#ffd23f'],[300,40,'#ff8c1a'],[420,92,'#ffd23f']].forEach(f=>{c.fillStyle=f[2];c.beginPath();c.ellipse(f[0],f[1],22,12,0,0,7);c.fill();c.beginPath();c.moveTo(f[0]-18,f[1]);c.lineTo(f[0]-36,f[1]-12);c.lineTo(f[0]-36,f[1]+12);c.fill();c.fillStyle='#1b1b1b';c.beginPath();c.arc(f[0]+10,f[1]-3,3,0,7);c.fill();});});
    wt.wrapS=THREE.RepeatWrapping;const wm=new THREE.MeshBasicMaterial({map:wt,side:THREE.DoubleSide});
    [[-4.42,1],[ATB+4.42,1]].forEach(q=>{const m=strip2(h.at(q[0],4.4),h.at(q[0],7.6),6800,7160,wm,12,0);const uv=m.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i)*24,uv.getX(i));uv.needsUpdate=true;s.add(m);});}
  /* ---- the marsh: a pond with tall grass and three white birds ---- */
  pond(7700,-42,15,.7);place(7700,-42,g=>{for(let i=0;i<22;i++){const a=i/22*PI*2,r=13+(i%3);cy(.12,.18,2.6+(i%4)*.5,'#6f7f3a',Math.cos(a)*r,1.2,Math.sin(a)*r*.75,g,4);cy(.22,.22,.8,'#6b4a2c',Math.cos(a)*r,2.8+(i%4)*.5,Math.sin(a)*r*.75,g,5);}
    [[-4,-5,.3],[3,2,-.8],[-1,7,2.4]].forEach(q=>{const b=sub(g,q[0],0,q[1],q[2]);b.scale.setScalar(2.6);[.12,-.12].forEach(x=>cy(.04,.04,1.1,'#1b1b1b',x,.55,0,b,4));const bd=sp(.5,'#ffffff',0,1.35,0,b);bd.scale.set(.75,.7,1.3);const nk=cy(.09,.12,1.1,'#ffffff',0,1.95,.45,b,5);nk.rotation.x=.35;sp(.2,'#ffffff',0,2.5,.62,b);const bk=cy(0,.07,.6,'#f2c21b',0,2.48,.98,b,4);bk.rotation.x=PI/2;bx(.02,.02,.02,'#1b1b1b',.11,2.55,.72,b);bx(.02,.02,.02,'#1b1b1b',-.11,2.55,.72,b);});});
  /* ---- the lift bridge: two tall towers each side lift the middle part up ---- */
  place(7860,ATB/2,g=>{const c='#5a6e66',dk='#3f4f49';[-1,1].forEach(e=>[-(ATB/2+6),ATB/2+6].forEach(x=>{bx(3,42,3,c,x,21,e*22,g);for(let y=6;y<40;y+=8){const d=bx(.4,9.5,.4,dk,x,y+4,e*22-1.6,g);d.rotation.x=.4;}bx(3.6,4,3.6,dk,x,43,e*22,g);bx(1.6,6,1.6,'#9aa1ab',x,30,e*22+(e<0?2.2:-2.2),g);}));
    [-1,1].forEach(e=>bx(ATB+15,2,2.4,c,0,44,e*22,g));[-(ATB/2+6),ATB/2+6].forEach(x=>bx(1.4,1.4,44,c,x,44,0,g));
    [-(ATB/2+4.6),ATB/2+4.6].forEach(x=>{bx(.6,.6,44,dk,x,9.2,0,g);for(let z=-20;z<=20;z+=8){bx(.5,9,.5,dk,x,4.5,z,g);const d=bx(.4,10.4,.4,dk,x,4.5,z+4,g);d.rotation.x=(z/8|0)%2?.75:-.75;}});});
  /* ---- a freight train waiting on a siding: an engine and four cars, red, blue, yellow, green ---- */
  rails(aP,8285,8480,16,s,1,10,.05);place(8380,16,g=>{const cars=['#c5221f','#2b6fc0','#f2c21b','#2f9e4a'],K='#22252b';
    {const z=48;bx(2.9,3.6,16,'#e8731c',0,2.6,z,g);bx(3,.5,16.2,K,0,4.6,z,g);bx(2.9,1,2.4,'#22252b',0,3.6,z+6.6,g);bx(3.02,.25,16.1,'#ffffff',0,1.6,z,g);[-5,5].forEach(dz=>[1,-1].forEach(sd=>cy(.5,.5,.3,K,sd*1.2,.6,z+dz,g,10).rotation.z=PI/2));cy(.3,.3,.3,'#fff6cf',0,3.2,z+8.05,g,10).rotation.x=PI/2;bx(2.8,.5,16,K,0,1,z,g);}
    cars.forEach((c,i)=>{const z=32.5-i*13.2;bx(2.9,3.2,12.4,c,0,2.75,z,g);bx(3,.2,12.6,K,0,4.45,z,g);bx(.06,2.6,3,'#3a3a3e',1.47,2.6,z,g);bx(.06,2.6,3,'#3a3a3e',-1.47,2.6,z,g);bx(2.8,.5,12.4,K,0,1,z,g);[-4.5,4.5].forEach(dz=>[1,-1].forEach(sd=>cy(.45,.45,.3,K,sd*1.2,.55,z+dz,g,10).rotation.z=PI/2));});});
  /* ---- a yellow school bus waiting at a road crossing ---- */
  place(9030,ATB/2,g=>{bx(150,.12,9,'#4a4d52',0,.06,0,g);for(let x=-70;x<70;x+=6)if(Math.abs(x)>12)bx(3,.13,.3,'#f2f2ee',x,.07,0,g);
    /* crossing gates are down: a white and red arm across each side of the road */
    [[ATB/2+6,-1],[-(ATB/2+6),1]].forEach(q=>{const x=q[0],z=q[1]*5.6;cy(.15,.15,4.2,'#f4f4f0',x,2.1,z,g,6);bx(.5,.5,.5,'#22252b',x,3.6,z,g);sp(.28,'#ff2a1f',x,4.4,z,g);bx(.25,.35,5,'#f4f4f0',x,3.2,z-q[1]*2.7,g);for(let k=0;k<2;k++)bx(.27,.37,.9,'#c5221f',x,3.2,z-q[1]*(1.4+k*2.2),g);});
    const b=sub(g,ATB/2+22,0,-2.3,0);b.scale.setScalar(1.7);bx(10,2.7,2.5,'#f2b51b',0,2.15,0,b);bx(10.05,.18,2.55,'#1b1b1b',0,1.55,0,b);bx(10.05,.18,2.55,'#1b1b1b',0,2.3,0,b);bx(1.6,1.4,2.4,'#f2b51b',-5.6,1.5,0,b);
    for(let i=0;i<7;i++)bx(1,.8,2.56,'#2c3a4a',-3.3+i*1.2,2.95,0,b);bx(.1,.8,2.1,'#2c3a4a',-5.02,2.95,0,b);[-3.8,3.4].forEach(x=>[1.3,-1.3].forEach(z=>cy(.55,.55,.35,'#1b1b1b',x,.6,z,b,12).rotation.x=PI/2));bx(.1,.5,.5,'#c5221f',-4.3,3.2,1.32,b);sp(.18,'#fff6cf',-6.42,1.6,.7,b);sp(.18,'#fff6cf',-6.42,1.6,-.7,b);});
  /* ---- a big red barn, a field and two horses (one brown, one white) ---- */
  place(10060,-62,g=>{bx(16,9,22,'#b3261f',0,4.5,0,g);const r=gb(16.8,6,22.8,'#3f3a38',0,9,0,g);r.rotation.y=0;bx(6,6.4,.2,'#f4f4f0',-8.05,3.2,0,g).rotation.y=PI/2;bx(5.4,5.8,.24,'#8f1c16',-8.1,3.0,0,g).rotation.y=PI/2;[1,-1].forEach(sd=>{const xb=bx(.3,7.6,.3,'#f4f4f0',-8.2,3.1,0,g);xb.rotation.x=sd*.68;});bx(2,2,.2,'#f4f4f0',-8.06,7.8,0,g).rotation.y=PI/2;
    cy(3,3,15,'#9aa1ab',4,7.5,-16,g,14);sp(3,'#7d838d',4,15,-16,g);});
  place(10010,-30,g=>{fence(g,-12,-22,12,-22,'#f4f4f0');fence(g,-12,22,12,22,'#f4f4f0');fence(g,12,-22,12,22,'#f4f4f0');fence(g,-12,-22,-12,22,'#f4f4f0');horse(g,-1,-9,.3,'#8a5a2a','#3a2414');horse(g,3,9,-2.4,'#f4f2ec','#d8d2c4');winterPatch(g,23,43,[[-8,18]]);});
  /* ---- Baltimore harbor: an old ship with three tall masts ---- */
  pond(13650,-120,80,.6);place(13640,-95,g=>{g.scale.setScalar(1.5);const hc='#3a2a1c';bx(5,3.6,30,hc,0,.8,0,g);const bw=cy(0,2.5,6,hc,0,.8,17.6,g,4);bw.rotation.x=PI/2;bw.scale.set(1,1,.7);bx(5.2,.4,30.2,'#c9a84a',0,2.4,0,g);bx(4.4,.2,29,'#a8844a',0,2.65,0,g);bx(5,2.4,6,hc,0,3.6,-12,g);
    for(let i=0;i<8;i++)bx(.1,.4,.4,'#f4f4f0',2.55,1.4,-12+i*3.4,g);
    [[9,22],[0,26],[-9,21]].forEach(q=>{cy(.25,.35,q[1],'#6b4a2c',0,2.6+q[1]/2,q[0],g,6);[.45,.72].forEach(f=>{const y=2.6+q[1]*f;cy(.12,.12,9*(1.1-f*.5),'#6b4a2c',0,y,q[0],g,5).rotation.z=PI/2;bx(8*(1.1-f*.5),4,.1,'#f4efe0',0,y-2.2,q[0]+.2,g,PMD);});});
    bx(.1,.1,14,'#3a3a3e',0,16,13,g).rotation.x=-.9;});tag('Baltimore',13640,-95,58,.9);
  return {upd(){}};}
