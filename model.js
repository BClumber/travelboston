'use strict';
/* =====================================================================
   MODEL TRAIN TABLE: terrain, lots of pieces, tunnels, and a wild coaster mode
   ===================================================================== */
let model=null;
const MT={W:320,D:220,c:1.25,ty:2,lv:0,tool:'look',az:.55,el:.78,dist:205,tx:0,tz:0,d:0,style:0,lay:0,ride:false,chuffD:0,wild:false,smoke:true,v:0,fw:0,night:0};
const UP=new V3(0,1,0),_mx=new V3(),_my=new V3(),_mz=new V3(),_mm=new THREE.Matrix4();
const MSTY=[['steam','tender','box:#b5412e','tank:#f0f0f4','box:#2f8f5b','caboose'],['loco','coach','coach','coach'],['bullet','bulletmid','bulletmid','bulletT']],MICON=['🚂','🚆','🚄'];
/* ---------- levels: the table is 320 x 220 (four times the first one) with three stepped levels: the valley (0), the town
   level and the castle hill (10) and the snowy summit (20). mLV is the ground height of the level itself, without hills. */
const LH=10;
function lvF(d){return ss(-.6,4.6,d);}
function mLV(x,z){if(MT.wild)return 0;const w=Math.sin(x*.07)*2.2+Math.sin(x*.19+1)*1.1,qx=Math.abs(x+38)-100+14,qz=Math.abs(z+62)-52+14-w,d2=14-Math.hypot(Math.max(qx,0),Math.max(qz,0))-Math.min(Math.max(qx,qz),0),a=Math.atan2(z-20,x-110),dm=(1-Math.hypot((x-110)/36,(z-20)/30))*30+Math.sin(a*5)*1.3,b=Math.atan2(z+70,x+66),d3=(1-Math.hypot((x+66)/64,(z+70)/35))*36+Math.sin(b*7)*1.2;
  return LH*Math.max(lvF(d2),lvF(dm))+LH*lvF(d3);}
/* the grand tour: along the valley, up round the castle hill, through the mountain to the town, up to the summit, then down a tall trestle */
const TOUR=[[-120,93,0],[-60,92,0],[10,89,0],[70,92,0],[122,86,0],[147,58,0],[149,22,1.6],[143,-14,4],[120,-40,6.6],[84,-49,8.7],[50,-53,10],[22,-66,12.2],[-4,-84,15.4],[-30,-95,18.6],[-62,-96,20],[-100,-90,20],[-128,-82,19.4],[-146,-60,17.6],[-151,-28,14.8],[-148,4,11.8],[-130,27,9.2],[-96,30,6.3],[-76,46,4],[-90,63,2],[-122,64,.4],[-146,72,0],[-144,88,0]];
const LOOPS=[[0,5,45,56,23,0],[2,-66,-64,40,19,1]];/* [level, centre x, centre z, radius x, radius z, train style]: each has its own little train */
/* heights for a drawn line: it follows the levels on gentle ramps, and where it crosses itself one line goes over the other */
function levelPath(pts){const c=new THREE.CatmullRomCurve3(pts.map(p=>new V3(p[0],0,p[1])),true,'centripetal');c.arcLengthDivisions=800;const L=c.getLength(),N=clamp(Math.round(L/4),24,420),st=L/N,P=[],G=.13;for(let i=0;i<N;i++){const p=c.getPointAt(i/N);P.push([p.x,p.z,mLV(p.x,p.z)]);}
  const env=(v,g,s)=>{const o=v.slice();for(let k=0;k<2;k++){for(let i=0;i<N*2;i++){const a=i%N,b=(i+1)%N;o[b]=s>0?Math.max(o[b],o[a]-g*st):Math.min(o[b],o[a]+g*st);}for(let i=N*2;i>0;i--){const a=i%N,b=(i-1)%N;o[b]=s>0?Math.max(o[b],o[a]-g*st):Math.min(o[b],o[a]+g*st);}}return o;};
  const T=P.map(p=>p[2]),hi=env(T,G,1),lo=env(T,G,-1);let y=hi.map((h,i)=>(h+lo[i])/2);const smooth=n=>{for(let k=0;k<n;k++)y=y.map((v,i)=>(y[(i+N-1)%N]+2*v+y[(i+1)%N])/4);};smooth(4);
  const need=y.map(()=>-1);let any=0;for(let i=0;i<N;i++)for(let j=i+2;j<N;j++){if(i===0&&j===N-1)continue;const a=P[i],b=P[(i+1)%N],e=P[j],f=P[(j+1)%N],X=(p,q,s)=>(q[0]-p[0])*(s[1]-p[1])-(q[1]-p[1])*(s[0]-p[0]);if(X(a,b,e)*X(a,b,f)<0&&X(e,f,a)*X(e,f,b)<0&&Math.abs(y[i]-y[j])<6.2){const u=y[i]>=y[j]?i:j,d=u===i?j:i;any=1;for(let k=-1;k<=2;k++)need[(u+k+N)%N]=Math.max(need[(u+k+N)%N],y[d]+6.6);}}
  if(any){const up=env(need.map((v,i)=>Math.max(v,-99)),.17,1);y=y.map((v,i)=>Math.max(v,up[i]));smooth(2);}
  return P.map((p,i)=>[p[0],p[1],Math.max(0,y[i])]);}
function layoutPts(k){const p=[];if(k===0)return TOUR;
  else if(k===1)for(let i=0;i<30;i++){const a=i/30*6.2832;p.push([Math.sin(a)*140,Math.sin(2*a)*84]);}
  else if(k===2)for(let i=0;i<32;i++){const a=i/32*6.2832,r=1+.28*Math.sin(3*a);p.push([Math.cos(a)*112*r,Math.sin(a)*74*r]);}
  else for(let i=0;i<40;i++){const a=i/40*6.2832,r=1+.16*Math.sin(5*a)+.1*Math.cos(2*a);p.push([Math.cos(a)*112*r,Math.sin(a)*78*r]);}
  return levelPath(p);}
/* wild coaster: climb, big drop, a vertical loop, a helix */
function wildPts(){const P=[[-56,1.2,44],[-20,1.2,46],[20,1.2,44],[52,3,36],[68,8,16],[66,15,-10],[52,22,-30],[26,28,-42],[4,20,-42],[-10,6,-40]];
  const cx=-30,cy=13.5,cz=-40,R=11;for(let k=0;k<=8;k++){const t=k/8*6.2832;P.push([cx-R*Math.sin(t)-k*.4,cy-R*Math.cos(t),cz+k*.75]);}
  P.push([-50,3,-32],[-66,4,-20]);for(let k=0;k<=10;k++){const t=k/10*6.2832*1.5;P.push([-52+14*Math.cos(t+Math.PI),5+k*1.1-(k>6?(k-6)*3.4:0),2+14*Math.sin(t+Math.PI)*-1]);}
  P.push([-70,2,26],[-68,1.4,38]);return P.map(p=>[p[0]*1.8,p[1]*1.8,p[2]*1.8]);}
/* ---------- terrain ---------- */
function TH0(x,z){let y=0;for(const f of model.feat){const dx=x-f.x,dz=z-f.z,r2=(dx*dx+dz*dz)/(f.r*f.r);if(r2>=1)continue;const k=(1-r2)*(1-r2);
    if(f.t==='hill')y=Math.max(y,f.h*k);else{const n=fbm(((x/61)%1+1)%1,((z/61)%1+1)%1,8),rd=1-Math.abs(2*n-1);let h=f.h*k*(.62+.6*rd);if(f.t==='volcano'){const c=Math.sqrt(r2);if(c<.2)h=Math.min(h,f.h*(.52+c*1.6));}y=Math.max(y,h);}}return y+mLV(x,z);}
function gridH(x,z){const c=MT.c,nx=Math.round(MT.W/c),nz=Math.round(MT.D/c),fx=clamp((x+MT.W/2)/c,0,nx-.001),fz=clamp((z+MT.D/2)/c,0,nz-.001),ix=fx|0,iz=fz|0,a=fx-ix,b=fz-iz,H=model.hgt,n=nx+1;return (H[iz*n+ix]*(1-a)+H[iz*n+ix+1]*a)*(1-b)+(H[(iz+1)*n+ix]*(1-a)+H[(iz+1)*n+ix+1]*a)*b;}
/* ---------- real tunnels: a bored, stone-lined tube with arched stone portals ----------
   The mountain is a height field, so the mouth is cut open in the terrain shader (MTB) and the
   tube and portal are real geometry behind it. */
const MTB={n:{value:0},p:{value:Array.from({length:64},()=>new V3())}},TNL={hw:1.38,wh:1.85};
function tnlProf(hw,wh,n){const P=[[-hw,0],[-hw,wh]];for(let i=1;i<n;i++){const a=Math.PI-i/n*Math.PI;P.push([Math.cos(a)*hw,wh+Math.sin(a)*hw]);}P.push([hw,wh],[hw,0]);return P;}
function tnlMats(){if(TNL.m)return TNL.m;const st=cvs(256,256,g=>{g.fillStyle='#6f6a62';g.fillRect(0,0,256,256);for(let r=0;r<8;r++)for(let c=-1;c<5;c++){g.fillStyle=shade('#8f897e',rnd(.7,1.18));rr(g,c*64+(r%2?32:0)+1.5,r*32+1.5,61,29,3);g.fill();}for(let i=0;i<700;i++){g.fillStyle='rgba(0,0,0,'+rnd(0,.14)+')';g.fillRect(rnd(0,256),rnd(0,256),3,2);}for(let i=0;i<10;i++){const x=rnd(0,256),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(20,24,18,.28)');gr.addColorStop(1,'rgba(20,24,18,0)');g.fillStyle=gr;g.fillRect(x,0,rnd(4,12),256);}}),
    hc=mkCan(256,256,g=>{g.fillStyle='#4a4a4a';g.fillRect(0,0,256,256);for(let r=0;r<8;r++)for(let c=-1;c<5;c++){const k=150+Math.random()*50|0;g.fillStyle='rgb('+k+','+k+','+k+')';rr(g,c*64+(r%2?32:0)+2.5,r*32+2.5,59,27,4);g.fill();}}),nm=normalFrom(hc,2.4);st.wrapS=st.wrapT=THREE.RepeatWrapping;
  const mk=(o)=>new THREE.MeshStandardMaterial(Object.assign({map:st,normalMap:nm,roughness:.95,metalness:0},o));
  return TNL.m={wall:mk({}),ring:mk({color:C('#d9d2c2')}),line:mk({color:C('#8f8a80'),side:THREE.BackSide,envMapIntensity:.08}),soot:new THREE.MeshBasicMaterial({color:0x0b0a09,side:THREE.BackSide}),lamp:new THREE.MeshBasicMaterial({color:0xffd9a0})};}
function modelTunnels(S,o,nb0){const N=S.length,m=tnlMats(),hw=TNL.hw,wh=TNL.wh,runs=[];let i0=-1;for(let i=0;i<N;i++)if(!S[i][2]){i0=i;break;}if(i0<0)return nb0;
  let st=null;for(let k=1;k<=N;k++){const f=S[(i0+k)%N][2],pf=S[(i0+k-1)%N][2];if(f&&!pf)st=(i0+k)*.7;if(!f&&pf&&st!==null){runs.push([st-.35,(i0+k)*.7-.35]);st=null;}}
  const fr=d=>{const p=o.pos(d),t=o.tan(d);t.y=0;t.normalize();return {p,t,l:new V3(t.z,0,-t.x)};};let nb=nb0;
  runs.forEach(R=>{if(R[1]-R[0]<3)return;const a=R[0],b=R[1],g=new THREE.Group();
    /* lining: horseshoe tube with a floor, plus a soot-black inner tube deeper in so it fades to dark */
    [[tnlProf(hw,wh,10),m.line,a-.3,b+.3,0],[tnlProf(hw*.985,wh,8),m.soot,a+7,b-7,1]].forEach(q=>{const P=q[0].concat([q[0][0]]),pos=[],uv=[],idx=[],n=P.length;if(q[3]-q[2]<1)return;const steps=Math.max(2,Math.ceil((q[3]-q[2])/1.1));
      for(let s=0;s<=steps;s++){const d=q[2]+(q[3]-q[2])*s/steps,f=fr(d);P.forEach((v,j)=>{pos.push(f.p.x+f.l.x*v[0],f.p.y+.03+v[1],f.p.z+f.l.z*v[0]);uv.push(j/(n-1)*2.4,d/3.2);});}
      for(let s=0;s<steps;s++)for(let j=0;j<n-1;j++){const A=s*n+j,B=A+n;idx.push(A,B,A+1,A+1,B,B+1);}
      const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));bg.setIndex(idx);bg.computeVertexNormals();const me=new THREE.Mesh(bg,q[1]);me.material.side=THREE.DoubleSide;me.receiveShadow=!q[4];g.add(me);});
    for(let d=a+2.5;d<b-1.5;d+=5){const f=fr(d);box(.16,.1,.3,m.lamp,f.p.x,f.p.y+wh+hw-.12,f.p.z,g);}
    /* a portal at each end: headwall with the arch cut through it, raised arch ring, keystone, coping, wing walls */
    [[a,1],[b,-1]].forEach(e=>{const f=fr(e[0]),pg=new THREE.Group(),W=3.5,H=4.7,sh=new THREE.Shape();sh.moveTo(-W,0);sh.lineTo(-W*.86,H);sh.lineTo(W*.86,H);sh.lineTo(W,0);sh.closePath();const ho=new THREE.Path(),pr=tnlProf(hw,wh,12);ho.moveTo(pr[0][0],pr[0][1]);pr.slice(1).forEach(v=>ho.lineTo(v[0],v[1]));ho.closePath();sh.holes.push(ho);
      const uvs=g2=>{const u=g2.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/3.2,u.getY(i)/3.2);return g2;},wall=new THREE.Mesh(uvs(new THREE.ExtrudeGeometry(sh,{depth:.7,bevelEnabled:false})),m.wall);wall.position.z=-.35;pg.add(wall);
      const rs=new THREE.Shape(),po=tnlProf(hw+.42,wh,12);rs.moveTo(po[0][0],po[0][1]);po.slice(1).forEach(v=>rs.lineTo(v[0],v[1]));rs.closePath();const rh=new THREE.Path();rh.moveTo(pr[0][0],pr[0][1]);pr.slice(1).forEach(v=>rh.lineTo(v[0],v[1]));rh.closePath();rs.holes.push(rh);const ring=new THREE.Mesh(uvs(new THREE.ExtrudeGeometry(rs,{depth:.92,bevelEnabled:false})),m.ring);ring.position.z=-.46;pg.add(ring);
      box(.62,.8,1.06,m.ring,0,wh+hw+.3,0,pg);box(W*1.78,.34,1.0,m.ring,0,H+.17,0,pg);[-1,1].forEach(k=>{const w=box(2.6,3.0,.5,m.wall,k*(W+1.05),1.5,-e[1]*.75,pg);w.rotation.y=k*e[1]*.5;box(2.7,.24,.62,m.ring,k*(W+1.05),3.1,-e[1]*.75,pg).rotation.y=k*e[1]*.5;});
      pg.position.set(f.p.x,f.p.y+.02,f.p.z);pg.rotation.y=Math.atan2(f.t.x,f.t.z);g.add(shadowize(pg));
      for(let k=0;k<4&&nb<64;k++){const q=fr(e[0]+e[1]*(-1.3+k*1.25));MTB.p.value[nb++].set(q.p.x,q.p.z,q.p.y);}});
    model.portals.add(g);});return nb;}
function rebuildTerrain(){
  const W=MT.W,D=MT.D,cz=MT.c,nx=Math.round(W/cz),nz=Math.round(D/cz),n=nx+1,g=model.terr.geometry,p=g.attributes.position,bk=new Map(),key=(a,b)=>a*1000+b;
  while(model.portals.children.length){const o=model.portals.children[0];o.traverse(q=>{if(q.geometry)q.geometry.dispose();});model.portals.remove(o);}
  MTB.n.value=0;model.loops.forEach(o=>{o.on=!MT.wild&&!loopHit(o);o.grp.visible=o.on;o.con.cars.forEach(c=>c.visible=o.on);});const lines=MT.wild?[]:[model].concat(model.loops.filter(o=>o.on));let nb=0;
  lines.forEach(o=>{const S=[];for(let d=0;d<o.L;d+=.7){const q=o.pos(d),s=[q.x,q.z,TH0(q.x,q.z)-q.y>4.8?1:0,q.y];S.push(s);const k=key(((q.x+200)/6)|0,((q.z+200)/6)|0);let a=bk.get(k);if(!a)bk.set(k,a=[]);a.push(s);}nb=modelTunnels(S,o,nb);});MTB.n.value=nb;
  const col=[],cg=C('#5e9a48'),ch=C('#4a7f3a'),c2=C('#8fa348'),cr=C('#807a70'),cb=C('#a08a6c'),cs=C('#f4f6f8'),cl=C('#d8431c'),cd=C('#3a3431'),c=new THREE.Color();
  for(let iz=0;iz<=nz;iz++)for(let ix=0;ix<=nx;ix++){const x=ix*cz-W/2,z=iz*cz-D/2;let h=TH0(x,z);
      /* every line keeps its own cutting; a line just above the ground gets a bank, one well above it stands on a trestle */
      {let hi=1e9,fy=-1,fd=99;const kx=((x+200)/6)|0,kz=((z+200)/6)|0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=bk.get(key(kx+a,kz+b));if(L)for(const s of L){if(s[2])continue;const q=(s[0]-x)**2+(s[1]-z)**2;if(q>=36)continue;const d=Math.sqrt(q);hi=Math.min(hi,s[3]+Math.max(0,d-1.9)*1.9);if(d<fd){fd=d;fy=s[3];}}}
        if(hi<h)h=hi+(h-hi)*ss(4.6,6,fd);else if(fd<6&&fy>h&&fy-h<1.7)h+=(fy-h)*(1-ss(1.6,5.5,fd));}
      const e=Math.min(ix,nx-ix,iz,nz-iz)*cz;if(e<3)h*=e/3;model.hgt[iz*n+ix]=h;p.setY(iz*n+ix,h);}
  g.computeVertexNormals();const nr=g.attributes.normal;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),lv=mLV(x,z),h=Math.max(0,y-lv),sl=1-nr.getY(i);let vol=null;for(const f of model.feat)if(f.t==='volcano'&&Math.hypot(x-f.x,z-f.z)<f.r)vol=f;
    c.copy(cg).lerp(c2,ss(4,10,lv)*.75).lerp(cs,ss(13,18,lv)*.92).lerp(ch,clamp(h/5,0,1)*(1-ss(13,18,lv)*.8)).lerp(cr,clamp(sl*3.4-.3+(h-9)/9,0,1));if(sl>.3&&h<8)c.lerp(cb,.45*ss(.3,.5,sl));if(vol){c.lerp(cd,clamp(h/6,0,1));if(Math.hypot(x-vol.x,z-vol.z)<vol.r*.2)c.lerp(cl,.9);}else if(h>17)c.lerp(cs,clamp((h-17)/4,0,1)*(1-clamp(sl*2.2-.5,0,1)));col.push(c.r,c.g,c.b);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));p.needsUpdate=true;
  model.scen.children.forEach(o=>{if(!o.userData.fly)o.position.y=gridH(o.position.x,o.position.z)+(o.userData.y0||0);});
  stepAside(MT.wild?[model]:lines);trestles(lines);if(model.fix)model.fix.visible=!MT.wild;if(model.stream)drape(model.stream);MT.shK='';
}
/* ---------- track ---------- */
/* a little train's loop steps aside when the main line would run into it */
function loopHit(o){for(let d=0;d<model.L;d+=3){const p=model.pos(d),u=(p.x-o.def[1])/o.def[3],v=(p.z-o.def[2])/o.def[4],q=Math.hypot(u,v);if(Math.abs(q-1)*Math.min(o.def[3],o.def[4])<5&&Math.abs(p.y-o.y)<5)return true;}return false;}
function lineOf(o,c){c.arcLengthDivisions=1600;o.curve=c;o.L=c.getLength();const wrap=d=>((d/o.L)%1+1)%1;o.pos=d=>c.getPointAt(wrap(d));o.tan=d=>c.getTangentAt(wrap(d));o.up=()=>UP.clone();return wrap;}
function layRails(o,grp,wild){const A=(d,q,h)=>{const p=o.pos(d),u=o.up(d),l=new V3().crossVectors(u,o.tan(d)).normalize();return p.addScaledVector(l,q).addScaledVector(u,h);},L=o.L,st=wild?.6:.75;
  grp.add(strip2(d=>A(d,-.83,.24),d=>A(d,.83,.24),0,L,wild?model.neon:trackMat,st,wild?6:.48));
  if(wild)grp.add(strip2(d=>A(d,-.83,.1),d=>A(d,.83,.1),0,L,M('#20232b',{side:THREE.DoubleSide}),st));
  else{const gd=M('#6a4a30',{side:THREE.DoubleSide,roughness:.9});[-.83,.83].forEach(q=>grp.add(strip2(d=>A(d,q,-.22),d=>A(d,q,.24),0,L,gd,1.5)));grp.add(strip2(d=>A(d,-.83,-.22),d=>A(d,.83,-.22),0,L,gd,1.5));}
  [-.24,.24].forEach(r=>{grp.add(strip2(d=>A(d,r-.024,.33),d=>A(d,r+.024,.33),0,L,wild?model.glow:railTop,st));if(!wild){grp.add(strip2(d=>A(d,r-.024,.24),d=>A(d,r-.024,.33),0,L,railSide,st));grp.add(strip2(d=>A(d,r+.024,.24),d=>A(d,r+.024,.33),0,L,railSide,st));}});}
function setPath(pts,wild){
  const c=new THREE.CatmullRomCurve3(pts.map(p=>wild?new V3(p[0],p[1],p[2]):new V3(p[0],p[2]||0,p[1])),true,'centripetal'),wrap=lineOf(model,c);
  if(wild){const N=900,F=c.computeFrenetFrames(N,true),t0=F.tangents[0],u0=UP.clone().addScaledVector(t0,-UP.dot(t0)).normalize(),n0=F.normals[0],th=Math.atan2(new V3().crossVectors(n0,u0).dot(t0),n0.dot(u0)),ups=F.normals.map((nn,i)=>nn.clone().multiplyScalar(Math.cos(th)).addScaledVector(new V3().crossVectors(F.tangents[i],nn),Math.sin(th)));
    model.up=d=>{const f=wrap(d)*N,i=f|0;return ups[i].clone().lerp(ups[Math.min(N,i+1)],f-i).normalize();};}
  while(model.track.children.length){const m=model.track.children.pop();if(m.geometry)m.geometry.dispose();}
  layRails(model,model.track,wild);
  if(wild){const sm=M('#c9ccd4',{metalness:.8,roughness:.35});for(let d=0;d<model.L;d+=8){const p=model.pos(d),u=model.up(d);if(p.y>1.6&&u.y>.35){const h=p.y-.1;cyl(.2,.3,h,sm,p.x,h/2,p.z,model.track,6);}}
    model.track.children.forEach(m=>{m.userData.noCast=false;});shadowize(model.track);}
  model.track.children.forEach(m=>m.receiveShadow=true);
}
/* buildings and animals in the way of a line are put away until the line moves again */
const MT_PR={castle:8,church:6,barn:6.5,station:3.4,ferris:6.5,sky:4.2,house:4.2,windmill:3.4,lighthouse:3,tower:4,pond:5,dino:3.5};
function stepAside(lines){const S=[];lines.forEach(o=>{for(let d=0;d<o.L;d+=1.6)S.push(o.pos(d));});model.scen.children.forEach(g=>{const r=(MT_PR[g.userData.kind]||1.9)+.6,y=g.position.y;g.visible=!!g.userData.fly||!S.some(p=>p.y>y-3&&p.y<y+9&&(p.x-g.position.x)**2+(p.z-g.position.z)**2<r*r);});}
/* wooden trestles wherever a line runs above the ground; legs never stand on a line below */
function trestles(lines){if(model.tres){model.scene.remove(model.tres);model.tres.geometry.dispose();model.tres=null;}if(typeof bkKit!=='function')return;const k=bkKit(),S=[];let n=0;lines.forEach(o=>{for(let d=0;d<o.L;d+=2)S.push(o.pos(d));});
  lines.forEach(o=>{for(let d=0;d<o.L;d+=4.2){const p=o.pos(d),g=gridH(p.x,p.z),h=p.y-.25-g;if(h<.9||TH0(p.x,p.z)>p.y)continue;if(S.some(q=>q.y<p.y-3&&(q.x-p.x)**2+(q.z-p.z)**2<7))continue;const t=o.tan(d),ry=Math.atan2(t.x,t.z),cx=Math.cos(ry),sx=Math.sin(ry),sp=.55+Math.min(1.5,h*.09),col=n++%2?'#7a5534':'#70492b';
      [1,-1].forEach(s=>{const a=new V3(p.x+cx*.6*s,p.y-.25,p.z-sx*.6*s),b=new V3(p.x+cx*(.6+sp)*s,0,p.z-sx*(.6+sp)*s);b.y=Math.min(g,gridH(b.x,b.z))-.3;const L=a.distanceTo(b),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP,a.clone().sub(b).normalize()));k.put('box',.24,L,.24,col,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,e.x,e.y,e.z);});
      k.put('box',1.9,.22,.32,col,p.x,p.y-.34,p.z,0,ry);for(let y=2.4;y<h;y+=2.6){const f=1.2+2*sp*y/h;k.put('box',f+.3,.16,.16,col,p.x,p.y-.25-y,p.z,0,ry);}}});
  if(!n)return;model.tres=k.mesh(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,envMapIntensity:.5}));model.scene.add(model.tres);}
/* the stream runs off the summit, over two falls and into the pond */
function drape(m){const a=m.geometry.attributes.position,b=m.userData.b;for(let i=0;i<a.count;i++){const x=b[i*3],z=b[i*3+2];let y=0;for(const q of [-.6,0,.6])y=Math.max(y,gridH(x,z+q));a.setXYZ(i,x,y+.3,z+.5);}a.needsUpdate=true;m.geometry.computeVertexNormals();}
function wildCar(k){const g=new THREE.Group();
  if(k==='rocket'){const b=cyl(1.5,1.5,13,M('#e9ecf1',{roughness:.2,metalness:.7}),0,2.6,0,g,18);b.rotation.x=Math.PI/2;const n=cyl(0,1.5,5,M('#e02d2d',{roughness:.3}),0,2.6,9,g,18);n.rotation.x=Math.PI/2;[0,1,2,3].forEach(i=>{const f=box(.2,3,3.4,M('#e02d2d'),0,0,0,g);f.position.set(Math.sin(i*1.571)*2,2.6+Math.cos(i*1.571)*2,-5.4);f.rotation.z=-i*1.571;});
    box(1.6,.9,2.4,M('#18222e',{roughness:.05,metalness:.9}),0,3.75,3,g);const fl=cyl(1.2,0,5,new THREE.MeshBasicMaterial({color:C('#ffb21a'),transparent:true,opacity:.9}),0,2.6,-9,g,12);fl.rotation.x=Math.PI/2;g.userData.flame=fl;bogies(g,[4,-4]);}
  else{const hue=Math.random();const m=new THREE.MeshStandardMaterial({color:new THREE.Color().setHSL(hue,.85,.5).convertSRGBToLinear(),roughness:.3,metalness:.3,emissive:new THREE.Color().setHSL(hue,.9,.25).convertSRGBToLinear()});box(3.1,2.2,17,m,0,2.1,0,g);box(3.3,.3,17.4,M('#f2c230'),0,3.3,0,g);for(let i=-2;i<=2;i++){sph(.75,M(['#f1c9a5','#c99772','#8d5e3f'][Math.abs(i)%3]),0,4.1,i*3.2,g);}bogies(g);}
  return shadowize(g);}
function setStyle(i){MT.style=i;if(model.consist)model.consist.remove();
  if(MT.wild){const cars=['rocket','party','party','party'].map(k=>{const c=wildCar(k);c.scale.setScalar(.3);model.scene.add(c);return c;});model.consist={cars,remove(){cars.forEach(c=>model.scene.remove(c));}};$('mtrain').textContent='🚀';}
  else{model.consist=new Consist(MSTY[i],.3,model.scene);$('mtrain').textContent=MICON[i];}}
function placeTrain(){runCars(model,model.consist,MT.d);}
function runCars(o,con,d0){const s=.3;con.cars.forEach((c,i)=>{const cd=d0-(10+i*22)*s,a=o.pos(cd+7*s),b=o.pos(cd-7*s),u=o.up(cd);_mz.subVectors(a,b).normalize();_mx.crossVectors(u,_mz).normalize();_my.crossVectors(_mz,_mx);_mm.makeBasis(_mx,_my,_mz);c.quaternion.setFromRotationMatrix(_mm);c.position.addVectors(a,b).multiplyScalar(.5).addScaledVector(_my,.33);});}
/* ---------- pieces ---------- */
const PIECES={
  tree(g){cyl(.3,.42,2.2,M('#5a4028'),0,1.1,0,g,6);[[0,3.6,0,1.9],[.9,3,.4,1.3],[-.8,3.1,-.5,1.4],[0,4.9,0,1.3]].forEach(a=>{const s=sph(a[3],M(['#3f7a3a','#35692f','#4d8a42'][(Math.random()*3)|0],{roughness:1}),a[0],a[1],a[2],g);s.scale.y=.85;});g.scale.setScalar(rnd(.8,1.25));},
  pine(g){cyl(.25,.35,1.6,M('#4a3626'),0,.8,0,g,6);[[2,3.2,2.2],[1.5,2.8,4.2],[1,2.4,6]].forEach(a=>{const c=new THREE.Mesh(new THREE.ConeGeometry(a[0],a[1],9),M('#264a2c',{roughness:1}));c.position.y=a[2];g.add(c);});g.scale.setScalar(rnd(.8,1.3));},
  house(g){box(5,3.2,4,M(['#f3ead7','#d9e6f2','#f7e6a6','#f2c9c2','#b5553f'][(Math.random()*5)|0]),0,1.6,0,g);const r=new THREE.Mesh(gable(5.6,2.2,4.6),M('#5a3a32'));r.position.y=3.2;g.add(r);box(1,1.8,.1,M('#6b4a2f'),0,.9,2.02,g);[-1.5,1.5].forEach(x=>box(1,1,.1,M('#18222e',{roughness:.1,metalness:.8}),x,1.9,2.02,g));box(.6,1.6,.6,M('#8a4a3a'),1.4,4.2,-.6,g);g.rotation.y=rnd(-.4,.4);},
  station(g,x,z){box(14,.7,4.6,M('#b8bcc2'),0,.35,0,g);box(7,3,3,bt[2],0,2.2,.6,g);const r=new THREE.Mesh(gable(14,1.6,5.4),M('#4a3550'));r.position.y=3.9;g.add(r);[-6,6].forEach(q=>cyl(.15,.15,3.4,M('#444b5e'),q,2.2,-1.9,g,6));const sg=new THREE.Mesh(new THREE.PlaneGeometry(4.4,1.1),new THREE.MeshBasicMaterial({map:signTex('STATION')}));sg.position.set(0,3.1,-.95);sg.rotation.y=Math.PI;g.add(sg);
    let b=1e9,bt2=null;for(let i=0;i<240;i++){const p=model.curve.getPointAt(i/240),q=(p.x-x)**2+(p.z-z)**2;if(q<b){b=q;bt2=model.curve.getTangentAt(i/240);}}(model.loops||[]).forEach(o=>{for(let i=0;i<90;i++){const p=o.curve.getPointAt(i/90),q=(p.x-x)**2+(p.z-z)**2;if(q<b){b=q;bt2=o.curve.getTangentAt(i/90);}}});if(bt2)g.rotation.y=Math.atan2(bt2.x,bt2.z)+Math.PI/2;},
  barn(g){box(7,4,9,M('#a3271f'),0,2,0,g);const r=new THREE.Mesh(gable(7.6,3,9.6),M('#4a4f58'));r.position.y=4;g.add(r);box(2.6,3,.1,M('#f4f1ea'),0,1.5,4.52,g);cyl(1.6,1.6,7.5,M('#c9ccd4',{metalness:.6,roughness:.4}),6,3.75,-2,g,14);sph(1.6,M('#9aa0ab',{metalness:.6}),6,7.5,-2,g).scale.y=.6;},
  church(g){box(5,5,9,M('#f4f1ea'),0,2.5,0,g);const r=new THREE.Mesh(gable(5.6,3,9.6),M('#3a3d44'));r.position.y=5;g.add(r);box(2.6,9,2.6,M('#f4f1ea'),0,4.5,5,g);const s=cyl(0,1.8,5,M('#3a3d44'),0,11.5,5,g,4);s.rotation.y=Math.PI/4;},
  windmill(g,x,z,an){cyl(1.2,2,7,M('#e9dcc0'),0,3.5,0,g,10);cyl(0,1.5,1.6,M('#7a3b2e'),0,7.8,0,g,10);const w=new THREE.Group();w.position.set(0,6.4,1.5);[0,1,2,3].forEach(i=>{const b=box(.9,5,.1,M('#f4f1ea'),0,0,0,w);b.position.set(Math.sin(i*1.571)*2.6,Math.cos(i*1.571)*2.6,0);b.rotation.z=-i*1.571;});g.add(w);an.push(dt=>w.rotation.z+=dt*1.6);},
  tower(g){[[1.6,1.6],[1.6,-1.6],[-1.6,1.6],[-1.6,-1.6]].forEach(a=>{const l=cyl(.14,.14,7,M('#6b6f76',{metalness:.7}),a[0],3.5,a[1],g,6);});cyl(2.6,2.6,3.2,M('#9fb7c8',{metalness:.5,roughness:.4}),0,8.4,0,g,16);cyl(0,2.8,1.4,M('#6b7f8f',{metalness:.5}),0,10.7,0,g,16);},
  lighthouse(g,x,z,an){cyl(1.2,2,10,M('#f4f1ea'),0,5,0,g,14);[2.5,6].forEach(y=>cyl(1.75-y*.08,1.8-y*.08,1.6,M('#c8322b'),0,y,0,g,14));cyl(1.5,1.5,.3,M('#22252b'),0,10.1,0,g,14);const l=cyl(1,1,1.4,new THREE.MeshBasicMaterial({color:C('#fff3a0')}),0,10.9,0,g,12);cyl(0,1.4,1.2,M('#c8322b'),0,12.2,0,g,12);an.push(()=>l.material.color.setScalar(.6+.4*Math.sin(performance.now()*.006)));},
  castle(g){box(9,5,9,M('#9a9690'),0,2.5,0,g);[[4.5,4.5],[4.5,-4.5],[-4.5,4.5],[-4.5,-4.5]].forEach(a=>{cyl(1.6,1.6,8,M('#8a8680'),a[0],4,a[1],g,10);cyl(0,2,2.6,M('#b3261f'),a[0],9.3,a[1],g,10);});box(2.2,3,.2,M('#3d2d20'),0,1.5,4.55,g);for(let i=-3;i<=3;i+=2)box(1,1,1,M('#9a9690'),i,5.5,4.2,g);},
  ferris(g,x,z,an){[[-1,0],[1,0]].forEach(a=>{const l=box(.25,9,.25,M('#5a6b8a'),a[0]*2,4.2,0,g);l.rotation.z=a[0]*.24;});const w=new THREE.Group();w.position.y=8.2;const rim=new THREE.Mesh(new THREE.TorusGeometry(6,.16,6,28),M('#e23d3d'));w.add(rim);for(let i=0;i<8;i++){const a=i/8*6.283,s=box(.1,12,.1,M('#ddd'),0,0,0,w);s.rotation.z=a;const c=box(1.2,1,1,M(['#ffd23f','#35c46a','#1f7ae0','#e2572b'][i%4]),Math.cos(a)*6,Math.sin(a)*6,0,w);c.userData.cab=1;}g.add(w);an.push(dt=>{w.rotation.z+=dt*.5;w.children.forEach(c=>{if(c.userData.cab)c.rotation.z=-w.rotation.z;});});},
  sky(g){const h=rnd(12,22);const m=new THREE.Mesh(new THREE.BoxGeometry(5,h,5),bt[(Math.random()*6)|0]);m.position.y=h/2;g.add(m);box(2.4,1,2.4,M('#8b8f96'),0,h+.5,0,g);},
  cow(g){const w=M('#fafafa'),k=M('#222');box(1.2,1.2,2.4,w,0,1.5,0,g);box(1.22,.7,.9,k,0,1.6,-.3,g);box(.9,.9,.9,w,0,1.9,1.5,g);box(.92,.4,.4,M('#f3a6b5'),0,1.6,1.85,g);[[.4,.8],[-.4,.8],[.4,-.8],[-.4,-.8]].forEach(a=>box(.3,1,.3,k,a[0],.5,a[1],g));g.rotation.y=rnd(0,6.28);g.scale.setScalar(.8);},
  horse(g){const b=M(['#6b4a2f','#3a2a1e','#c9a36a'][(Math.random()*3)|0]);box(.9,1.1,2.6,b,0,1.9,0,g);const n=box(.6,1.5,.7,b,0,2.7,1.3,g);n.rotation.x=.5;box(.5,.6,1.1,b,0,3.3,1.9,g);[[.3,.9],[-.3,.9],[.3,-.9],[-.3,-.9]].forEach(a=>box(.25,1.4,.25,b,a[0],.7,a[1],g));box(.15,1,.15,M('#222'),0,1.9,-1.4,g).rotation.x=-.5;g.rotation.y=rnd(0,6.28);g.scale.setScalar(.8);},
  people(g){for(let i=0;i<3;i++){const x=rnd(-1.2,1.2),z=rnd(-1.2,1.2);cyl(.28,.24,.8,M('#2b3040'),x,.4,z,g,8);cyl(.28,.34,1.1,M(['#b5452b','#27578f','#2f7a4a','#c79a1c','#6d3a86'][(Math.random()*5)|0]),x,1.3,z,g,8);sph(.27,M(['#e8bf9a','#c99772','#8d5e3f'][i%3]),x,2.1,z,g);}},
  car(g){car(g,0,0,0,rnd(0,6.28));g.scale.setScalar(.75);},
  dino(g,x,z,an){const m=M('#3f8f4a',{roughness:.8}),b=box(1.6,2.2,3.4,m,0,3,0,g);b.rotation.x=-.35;const n=box(1.1,2.2,1.1,m,0,4.6,1.6,g);const hd=box(1.3,1.2,2.2,m,0,5.7,2.3,g);box(1.32,.2,1.2,M('#fff'),0,5.25,2.9,g);const t=box(.9,.9,3.6,m,0,2.2,-2.6,g);t.rotation.x=.3;[[.6,0],[-.6,0]].forEach(a=>box(.6,2,.8,m,a[0],1,a[1],g));[[.8,1.4],[-.8,1.4]].forEach(a=>box(.25,.8,.25,m,a[0],3.4,a[1],g));sph(.15,M('#111'),.66,6,2.9,g);sph(.15,M('#111'),-.66,6,2.9,g);g.rotation.y=rnd(0,6.28);an.push(()=>{hd.rotation.x=Math.sin(performance.now()*.003+x)*.15;});},
  balloon(g,x,z,an){const b=sph(3,M(['#e23d3d','#1f7ae0','#ffd23f','#35c46a'][(Math.random()*4)|0],{roughness:.5}),0,7,0,g);b.scale.y=1.2;const c=new THREE.Mesh(new THREE.ConeGeometry(2.4,3,12,1,true),b.material);c.position.y=3.2;c.rotation.x=Math.PI;g.add(c);box(1.1,.9,1.1,M('#8a5f3c'),0,.9,0,g);g.userData.fly=1;const y0=rnd(10,20),ph=rnd(0,6);an.push(()=>{g.position.y=y0+Math.sin(performance.now()*.0008+ph)*2;});},
  rocks(g){for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(.6,1.3),0),new THREE.MeshStandardMaterial({color:C('#807a70'),roughness:1,flatShading:true}));r.position.set(rnd(-1.5,1.5),.5,rnd(-1.5,1.5));r.rotation.set(rnd(0,3),rnd(0,3),0);g.add(r);}},
  signal(g,x,z,an){cyl(.12,.12,4.4,M('#444b5e'),0,2.2,0,g,6);box(.8,1.9,.5,M('#16181c'),0,4.6,0,g);const a=new THREE.MeshBasicMaterial({color:0x39ff6a}),b=new THREE.MeshBasicMaterial({color:0x400000});sph(.24,a,0,5.1,.3,g);sph(.24,b,0,4.2,.3,g);an.push(()=>{const k=(performance.now()/1400|0)%2;a.color.set(k?0x39ff6a:0x063010);b.color.set(k?0x400000:0xff2a2a);});},
  pond(g){const w=new THREE.Mesh(new THREE.CircleGeometry(1,28),water2());w.rotation.x=-Math.PI/2;w.scale.set(rnd(6,9),rnd(4,6),1);w.position.y=.12;g.add(w);const s=new THREE.Mesh(new THREE.RingGeometry(.94,1.1,28),flat('#b9a77a',1));s.rotation.x=-Math.PI/2;s.scale.copy(w.scale);s.position.y=.1;g.add(s);g.rotation.y=rnd(0,3);}
};
const MT_MOVES={windmill:1,lighthouse:1,ferris:1,dino:1,balloon:1,signal:1};
function addScen(kind,x,z){const g=new THREE.Group();PIECES[kind](g,x,z,model.anim);g.userData.kind=kind;g.userData.y0=.15;g.position.set(x,(g.userData.fly?0:gridH(x,z))+.15,z);shadowize(g);/* still pieces: parts sharing a paint become one mesh, so a full table stays light */if(!MT_MOVES[kind]&&typeof mpBake==='function'){const p=g.position.clone(),q=g.rotation.clone(),k=g.scale.clone();g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.set(1,1,1);mpBake(g);g.position.copy(p);g.rotation.copy(q);g.scale.copy(k);}model.scen.add(g);return g;}
function addFeat(t,x,z){model.feat.push({t,x,z,r:t==='hill'?rnd(12,17):t==='volcano'?24:rnd(24,30),h:t==='hill'?rnd(3,4.4):t==='volcano'?20:rnd(22,28)});rebuildTerrain();
  if(t!=='hill'){const f=model.feat[model.feat.length-1];for(let i=0;i<(t==='volcano'?0:16);i++){const a=rnd(0,6.283),r=rnd(.45,.95)*f.r,px=f.x+Math.cos(a)*r,pz=f.z+Math.sin(a)*r;if(Math.abs(px)<MT.W/2-3&&Math.abs(pz)<MT.D/2-3&&gridH(px,pz)-mLV(px,pz)<15&&gridH(px,pz)-mLV(px,pz)>.5)addScen('pine',px,pz);}}}
function eraseAt(x,z){let best=null,bd=64;model.scen.children.forEach(o=>{const q=(o.position.x-x)**2+(o.position.z-z)**2;if(q<bd){bd=q;best=o;}});if(best){model.scen.remove(best);return true;}
  const i=model.feat.findIndex(f=>Math.hypot(f.x-x,f.z-z)<f.r*.7);if(i>=0){model.feat.splice(i,1);rebuildTerrain();return true;}return false;}
/* ---------- scene ---------- */
function buildModel(){
  const s=new THREE.Scene();s.background=C('#e3cfb4');s.environment=ENV;const hemi2=new THREE.HemisphereLight(C(LOOK.fill),C(LOOK.bounce),.62);s.add(hemi2);
  const l=new THREE.DirectionalLight(C(LOOK.sun),2.5);l.position.set(-170,120,105);l.shadow.radius=2.4;l.castShadow=true;l.shadow.mapSize.set(SHMAP,SHMAP);const sc=l.shadow.camera;sc.left=-205;sc.right=205;sc.top=205;sc.bottom=-205;sc.near=20;sc.far=900;l.shadow.bias=-.0004;l.shadow.normalBias=.14;s.add(l);
  const wood=cvs(512,512,(g,w,h)=>{g.fillStyle='#b98a55';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.strokeStyle='rgba('+(i%2?'90,60,30':'225,185,130')+','+rnd(.08,.3)+')';g.lineWidth=rnd(.6,2.4);g.beginPath();const y=rnd(0,h);g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd(-9,9),w*.7,y+rnd(-9,9),w,y+rnd(-4,4));g.stroke();}});wood.wrapS=wood.wrapT=THREE.RepeatWrapping;
  const wm=new THREE.MeshStandardMaterial({map:wood,roughness:.45}),flT=cvs(512,512,(g,w,h)=>{for(let r=0;r<8;r++){for(let c=0;c<2;c++){g.fillStyle=shade('#8a5f3c',rnd(.8,1.1));g.fillRect(c*256+(r%2?128:0)-128,r*64,256,64);g.fillRect(c*256+(r%2?128:0)+384,r*64,256,64);}g.fillStyle='rgba(30,18,8,.6)';g.fillRect(0,r*64,w,2);}});rep(flT,12,12);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(1500,1500),new THREE.MeshStandardMaterial({map:flT,roughness:.4}));fl.rotation.x=-Math.PI/2;fl.position.y=-52;s.add(fl);
  const wall=new THREE.MeshStandardMaterial({color:C('#e6ddcf'),roughness:.95});[[0,-470,0],[-470,0,Math.PI/2],[470,0,-Math.PI/2],[0,470,Math.PI]].forEach(a=>{const w=new THREE.Mesh(new THREE.PlaneGeometry(1500,620),wall);w.position.set(a[0],258,a[1]);w.rotation.y=a[2];s.add(w);});
  box(MT.W+10,4,MT.D+10,wm,0,-2.15,0,s);[[1,1],[1,-1],[-1,1],[-1,-1],[0,1],[0,-1]].forEach(a=>box(7,50,7,wm,a[0]*(MT.W/2-2),-28,a[1]*(MT.D/2-2),s));
  const gm=noiseTex(256,(u,v)=>{const k=.72+fbm(u,v,8)*.36+(N1(u*64,v*64)-.5)*.3;return [255*k,255*k,255*k];});rep(gm,14,10);
  const tg=new THREE.PlaneGeometry(MT.W,MT.D,Math.round(MT.W/MT.c),Math.round(MT.D/MT.c));tg.rotateX(-Math.PI/2);const terrM=new THREE.MeshStandardMaterial({map:gm,vertexColors:true,roughness:1,side:THREE.DoubleSide});terrM.onBeforeCompile=sh=>{sh.uniforms.uBn=MTB.n;sh.uniforms.uB=MTB.p;sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');sh.fragmentShader='uniform float uBn;uniform vec3 uB[64];varying vec3 vWp;\n'+sh.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfor(int i=0;i<64;i++){if(float(i)>=uBn)break;vec2 q=vWp.xz-uB[i].xy;float y=vWp.y-uB[i].z;if(y>.1&&y<3.75&&dot(q,q)<2.6)discard;}');};
  const terr=new THREE.Mesh(tg,terrM);terr.receiveShadow=true;terr.castShadow=true;terr.position.y=.02;s.add(terr);
  const neonT=cvs(64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);['#ff3b6b','#ffb21a','#f7f03a','#39e06a','#2aa8ff','#a05cff','#ff3b6b'].forEach((c,i)=>gr.addColorStop(i/6,c));g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<h;y+=16)g.fillRect(0,y,w,5);});neonT.wrapS=neonT.wrapT=THREE.RepeatWrapping;
  model={scene:s,terr,loops:[],hgt:new Float32Array((Math.round(MT.W/MT.c)+1)*(Math.round(MT.D/MT.c)+1)),feat:[],anim:[],track:new THREE.Group(),scen:new THREE.Group(),portals:new THREE.Group(),consist:null,smoke:[],fx:[],dots:null,draw:[],hemi:hemi2,sun:l,wall,
    neon:new THREE.MeshBasicMaterial({map:neonT,side:THREE.DoubleSide}),glow:new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}),stars:new THREE.Group()};
  model.lamp=new THREE.PointLight(0xffe2a8,0,46,1.6);s.add(model.lamp);s.add(model.track,model.scen,model.portals,model.stars);model.stars.visible=false;const stm=new THREE.MeshBasicMaterial({color:0xffffff});for(let i=0;i<160;i++){const a=rnd(0,6.283),e=rnd(.1,1.3);sph(rnd(.5,1.2),stm,Math.cos(a)*Math.cos(e)*430,Math.sin(e)*430-20,Math.sin(a)*Math.cos(e)*430,model.stars);}
  for(let i=0;i<10;i++){const p=sph(.25,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}),0,-99,0,s);p.userData.life=0;model.smoke.push(p);}
  for(let i=0;i<90;i++){const p=sph(.35,new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}),0,-99,0,s);p.userData={life:0,v:new V3()};model.fx.push(p);}
  model.dots=new THREE.InstancedMesh(new THREE.CylinderGeometry(.9,.9,.3,10),new THREE.MeshBasicMaterial({color:C('#ffd23f')}),600);model.dots.count=0;s.add(model.dots);
  model.plane=new THREE.Plane(new V3(0,1,0),-.2);shadowize(s);terr.castShadow=true;
  model.feat.push({t:'mount',x:92,z:-52,r:36,h:30},{t:'mount',x:-66,z:-64,r:17,h:17},{t:'mount',x:-116,z:30,r:23,h:21},{t:'hill',x:20,z:-30,r:13,h:3},{t:'hill',x:-20,z:48,r:15,h:3.6},{t:'hill',x:96,z:70,r:14,h:4});
  LOOPS.forEach(q=>{const o={def:q,y:q[0]*LH,d:0,grp:new THREE.Group()},P=[];for(let i=0;i<20;i++){const a=i/20*6.2832;P.push(new V3(q[1]+Math.cos(a)*q[3],o.y,q[2]+Math.sin(a)*q[4]));}lineOf(o,new THREE.CatmullRomCurve3(P,true,'centripetal'));layRails(o,o.grp,false);o.grp.children.forEach(m=>m.receiveShadow=true);s.add(o.grp);o.con=new Consist(q[5]?['loco','coach','coach']:['steam','tender','box:#1f7ae0','caboose'],.3,s);model.loops.push(o);});
  setPath(layoutPts(0),false);rebuildTerrain();setStyle(0);modelFix(s);
  [/* the valley */[-34,101,'station'],[60,101,'people'],[8,30,'station'],[36,44,'barn'],[22,48,'cow'],[14,54,'cow'],[28,56,'horse'],[-2,58,'windmill'],[-30,36,'tree'],[46,56,'tree'],[-110,78,'house'],[-98,76,'tree'],[-60,74,'house'],[-46,76,'house'],[-28,76,'church'],[30,78,'tree'],[-70,10,'pine'],[-84,8,'pine'],[-104,2,'rocks'],[84,66,'ferris'],[126,104,'tree'],[110,104,'tree'],[70,-8,'tree'],[76,4,'pine'],[134,-76,'pine'],[126,-88,'pine'],[112,-92,'tree'],[90,-94,'lighthouse'],[140,-96,'pond'],[20,8,'house'],[34,10,'house'],[48,6,'people'],[-14,8,'tree'],
   /* the town and the castle hill */[110,24,'castle'],[96,32,'pine'],[124,34,'pine'],[126,12,'tree'],[-20,-26,'house'],[-8,-24,'house'],[4,-38,'sky'],[14,-46,'sky'],[26,-44,'sky'],[36,-38,'sky'],[40,-24,'church'],[-2,-46,'tower'],[-58,-22,'house'],[-72,-22,'house'],[-90,-22,'windmill'],[-110,-24,'tree'],[-122,-30,'tree'],[34,-86,'pine'],[48,-84,'pine'],[40,-96,'pine'],[12,-18,'car'],[28,-18,'car'],[54,-72,'signal'],
   /* the snowy summit */[-66,-104,'station'],[-30,-76,'pine'],[-22,-66,'pine'],[-112,-62,'pine'],[-114,-74,'pine'],[-86,-64,'house'],[-46,-64,'people'],[-90,-88,'rocks'],[-120,60,'balloon'],[60,20,'balloon']].forEach(a=>addScen(a[2],a[0],a[1]));
  if(typeof bkTable==='function')bkTable(s);/* the tiny brick train on the rim: a secret way into brick.js */
}
/* things that belong to the levels: the stream with its falls, and the cable cars between the castle hill and the summit */
function modelFix(s){const G=model.fix=new THREE.Group();s.add(G);
  {const g=new THREE.PlaneGeometry(4.4,40,5,64);g.rotateX(-Math.PI/2);const a=g.attributes.position;for(let i=0;i<a.count;i++){const z=a.getZ(i)-22;a.setX(i,a.getX(i)*(1+.25*Math.sin(z*.3))-40+1.6*Math.sin(z*.22));a.setZ(i,z);}const tx=cvs(64,256,(q,w,h)=>{q.fillStyle='#4f9cc4';q.fillRect(0,0,w,h);for(let i=0;i<120;i++){q.fillStyle='rgba(255,255,255,'+rnd(.1,.55)+')';q.fillRect(rnd(0,w),rnd(0,h),rnd(1,3),rnd(10,46));}});tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(1,3);const m=model.stream=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tx,roughness:.18,envMapIntensity:.9,side:THREE.DoubleSide}));m.userData.b=Float32Array.from(a.array);m.receiveShadow=true;G.add(m);model.fall=tx;drape(m);
    const w=new THREE.Mesh(new THREE.CircleGeometry(1,30),water2());w.rotation.x=-Math.PI/2;w.scale.set(10,6.5,1);w.position.set(-40,.16,1.5);G.add(w);const b=new THREE.Mesh(new THREE.RingGeometry(.95,1.12,30),flat('#b9a77a',1));b.rotation.x=-Math.PI/2;b.scale.copy(w.scale);b.position.set(-40,.13,1.5);G.add(b);}
  const st=M('#5a6b8a',{metalness:.5}),pt=[[110,8,10],[46,-27,15],[-18,-62,10]].map(q=>{const y=gridH(q[0],q[1]);cyl(.35,.6,q[2],st,q[0],y+q[2]/2,q[1],G,10);const a=box(.4,.4,5,st,q[0],y+q[2],q[1],G);a.rotation.y=Math.atan2(128,70)-Math.PI/2;return new V3(q[0],y+q[2],q[1]);}),n=new V3(70,0,-128).normalize().multiplyScalar(2.2),at=(u,sd)=>{const i=u<.5?0:1,k=u*2-i,p=pt[i].clone().lerp(pt[i+1],k);p.y-=Math.sin(k*Math.PI)*2.4;return p.addScaledVector(n,sd);};
  [1,-1].forEach(sd=>{const c=new THREE.CatmullRomCurve3(Array.from({length:25},(_,i)=>at(i/24,sd)));G.add(new THREE.Mesh(new THREE.TubeGeometry(c,60,.07,5),M('#2c3038')));});
  const cb=[0,1,2,3].map(i=>{const g=new THREE.Group(),c=M(['#e23d3d','#ffd23f','#1f7ae0','#35c46a'][i]);box(2.4,.7,2,c,0,-3.3,0,g);box(2.2,1.1,1.8,M('#bfe0f0',{roughness:.08,metalness:.3}),0,-2.4,0,g);box(2.5,.3,2.1,c,0,-1.75,0,g);box(.12,1.7,.12,st,0,-.85,0,g);G.add(g);return g;});model.cable=()=>{const t=performance.now()*.000022;cb.forEach((g,i)=>{const u=(t+i/4)%1,sd=u<.5?1:-1;g.position.copy(at(u<.5?u*2:2-u*2,sd));g.rotation.y=Math.atan2(128,70)+Math.PI/2;});};model.cable();shadowize(G);}
/* the whole table, or one level at a time */
function mHome(){const p=canvasPortrait();MT.lv=0;MT.tx=p?10:0;MT.tz=p?0:-4;MT.az=p?1.12:.42;MT.el=p?.86:.74;MT.dist=p?262:205;if(typeof bkSpot==='function')bkSpot();}
addEventListener('resize',()=>{if(mode==='model'&&typeof bkSpot==='function')bkSpot();});
function mLevel(){MT.lv=(MT.lv+1)%4;MT.ride=false;if(!MT.lv){mHome();msg('🗺️ The whole table',2200);say('The whole table.');return;}const q=[[5,52,92],[14,-30,96],[-66,-66,96]][MT.lv-1];MT.tx=q[0];MT.tz=q[1];MT.dist=q[2];MT.az=MT.lv===2?.3:.42;MT.el=.62;const w=['One','Two','Three'][MT.lv-1],n=['the valley','the town','the snowy summit'][MT.lv-1];msg(['1️⃣','2️⃣','3️⃣'][MT.lv-1]+' Level '+w.toLowerCase()+': '+n,3000);say('Level '+w.toLowerCase()+'. '+['Down in the valley.','Up to the town.','The snowy summit, way up high!'][MT.lv-1]);}
/* sharp shadows close up, wide ones from far away */
function mShadow(){const b=MT.ride||MT.dist<75?70:MT.dist<130?120:205,p=MT.ride?model.pos(MT.d):null,x=b===205?0:Math.round((p?p.x:MT.tx)/12)*12,z=b===205?0:Math.round((p?p.z:MT.tz)/12)*12,k=b+'_'+x+'_'+z;if(k===MT.shK)return;MT.shK=k;const l=model.sun,c=l.shadow.camera;c.left=c.bottom=-b;c.right=c.top=b;c.updateProjectionMatrix();l.position.set(x-255,180,z+158);l.target.position.set(x,0,z);l.target.updateMatrixWorld();}
function mLook(){const dark=MT.wild||MT.night;model.stars.visible=dark;model.scene.environment=dark?null:ENV;model.scene.background=C(MT.wild?'#0b0f2a':MT.night?'#101a3c':'#e3cfb4');model.wall.color.copy(C(dark?'#141a3a':'#ecdcc4'));model.hemi.intensity=MT.wild?.22:MT.night?.3:.62;model.sun.intensity=MT.wild?.9:MT.night?.75:2.5;model.sun.color.set(MT.night&&!MT.wild?0xa9c4ff:new THREE.Color(C(LOOK.sun)).getHex());if(model.lamp)model.lamp.intensity=dark?1.6:0;}
function setNight(on){MT.night=on;$('mnight').classList.toggle('on',on);mLook();msg(on?'🌙 Night time. The train has its light on':'☀️ Day time',2600);say(on?'Night time.':'Day time.');}
function setWild(on){MT.wild=on;$('mwild').classList.toggle('on',on);mLook();
  if(on){if(!model.feat.some(f=>f.t==='volcano')){let best=[20,0],bd=-1;[[40,20],[-60,-30],[70,40],[-50,44],[0,-50],[60,-70]].forEach(q=>{let d=1e9;model.scen.children.forEach(o=>{d=Math.min(d,Math.hypot(o.position.x-q[0],o.position.z-q[1]));});if(d>bd){bd=d;best=q;}});model.feat.push({t:'volcano',x:best[0],z:best[1],r:24,h:20,wild:1});}setPath(wildPts(),true);}
  else{model.feat=model.feat.filter(f=>!f.wild);setPath(MT.userPts||layoutPts(MT.lay),false);}rebuildTerrain();setStyle(MT.style);MT.d=0;MT.v=8;
  msg(on?'🤪 WILD MODE! Hold on tight!':'🚂 Back to the regular railroad',4000);if(on){say('Wild mode! Hold on tight!');snd.fanfare();}}
function mray(e){const r=canvas.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1)),rc=new THREE.Raycaster();rc.setFromCamera(v,cam);/* walk along the ray until it goes under the ground: much lighter than testing every triangle */const p=new V3(),o=rc.ray.origin,d=rc.ray.direction,at=k=>p.copy(o).addScaledVector(d,k),un=()=>Math.abs(p.x)<=MT.W/2&&Math.abs(p.z)<=MT.D/2&&p.y<=gridH(p.x,p.z);if(d.y<-.01){let a=Math.max(0,(52-o.y)/d.y);const z=-o.y/d.y+2;for(let k=a;k<z;k+=.8){at(k);if(un()){let l=Math.max(0,k-.8),h=k;for(let i=0;i<8;i++){const m=(l+h)/2;at(m);if(un())h=m;else l=m;}return at(h).clone();}}}return rc.ray.intersectPlane(model.plane,p)?p:null;}
function finishDraw(){let pts=model.draw;model.draw=[];model.dots.count=0;let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  if(pts.length<6||len<90){msg('✏️ Draw a BIG loop on the table!');return;}
  const rs=[pts[0]];let acc=0;for(let i=1;i<pts.length;i++){let a=pts[i-1],b=pts[i],sg=Math.hypot(b[0]-a[0],b[1]-a[1]);while(acc+sg>=9){const t=(9-acc)/sg;a=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];rs.push(a);sg=Math.hypot(b[0]-a[0],b[1]-a[1]);acc=0;}acc+=sg;}
  const f=rs[0],e=rs[rs.length-1];if(Math.hypot(f[0]-e[0],f[1]-e[1])<7&&rs.length>4)rs.pop();
  let c=rs;for(let k=0;k<2;k++){const n=[];for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length];n.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}c=n;}
  if(MT.wild){MT.userPts=null;setWild(false);}MT.userPts=levelPath(c.filter((_,i)=>i%2===0));setPath(MT.userPts,false);rebuildTerrain();MT.d=0;snd.ding();addStar(1);msg('🚂 Your track! It climbs the levels all by itself');say('Choo choo!');}
(function(){const P=new Map();let moved=0,pinch=0,pm=null;const slide=(dx,dy)=>{const k=MT.dist*.0016,c=Math.cos(MT.az),s=Math.sin(MT.az);MT.tx=clamp(MT.tx-(dx*c+dy*s)*k,-MT.W/2,MT.W/2);MT.tz=clamp(MT.tz-(-dx*s+dy*c)*k,-MT.D/2,MT.D/2);MT.ride=false;};
  canvas.addEventListener('pointerdown',e=>{audioInit();if(mode!=='model')return;try{canvas.setPointerCapture(e.pointerId);}catch(x){}P.set(e.pointerId,[e.clientX,e.clientY]);moved=0;if(MT.tool==='draw'&&P.size===1){model.draw=[];model.dots.count=0;MT.ride=false;}});
  canvas.addEventListener('pointermove',e=>{if(mode!=='model'||!P.has(e.pointerId))return;const o=P.get(e.pointerId),dx=e.clientX-o[0],dy=e.clientY-o[1];moved+=Math.abs(dx)+Math.abs(dy);P.set(e.pointerId,[e.clientX,e.clientY]);
    if(P.size===2){const a=[...P.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pinch)MT.dist=clamp(MT.dist*pinch/d,22,420);pinch=d;const m=[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2];if(pm)slide(m[0]-pm[0],m[1]-pm[1]);pm=m;return;}
    if(MT.tool==='draw'){const p=mray(e);if(p){const x=clamp(p.x,-MT.W/2+5,MT.W/2-5),z=clamp(p.z,-MT.D/2+5,MT.D/2-5),l=model.draw[model.draw.length-1];if(!l||Math.hypot(x-l[0],z-l[1])>2){model.draw.push([x,z]);if(model.dots.count<600){model.dots.setMatrixAt(model.dots.count++,new THREE.Matrix4().makeTranslation(x,gridH(x,z)+.5,z));model.dots.instanceMatrix.needsUpdate=true;}}}}
    else if(MT.tool==='look'){MT.az-=dx*.008;MT.el=clamp(MT.el+dy*.006,.16,1.45);MT.ride=false;}
    else if(moved>12)slide(dx,dy);});
  const up=e=>{if(mode!=='model'||!P.has(e.pointerId))return;P.delete(e.pointerId);pinch=0;pm=null;
    if(MT.tool==='draw'){if(P.size===0)finishDraw();}
    else if(MT.tool!=='look'&&moved<12){const p=mray(e);if(p&&Math.abs(p.x)<MT.W/2-2&&Math.abs(p.z)<MT.D/2-2){if(MT.tool==='erase'){if(eraseAt(p.x,p.z))puff(.2,.15,500);}else if(MT.tool==='hill'||MT.tool==='mount'||MT.tool==='volcano'){addFeat(MT.tool,p.x,p.z);puff(.3,.3,300);}else{addScen(MT.tool,p.x,p.z);puff(.25,.12,1400);}}}};
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('wheel',e=>{if(mode==='model')MT.dist=clamp(MT.dist+e.deltaY*.1,22,420);},{passive:true});})();
const TIPS={look:'✋ Drag to look around, pinch to zoom, two fingers to slide',draw:'✏️ Draw a big loop with your finger!',erase:'🧽 Tap a piece or a hill to remove it',hill:'Tap to raise a hill',mount:'Tap to raise a mountain. Track through it gets a tunnel',volcano:'Tap to raise a volcano 🌋'};
document.querySelectorAll('#mbar [data-tool]').forEach(b=>b.onclick=()=>{MT.tool=b.dataset.tool;document.querySelectorAll('#mbar [data-tool]').forEach(x=>x.classList.toggle('on',x===b));
  msg(TIPS[MT.tool]||('Tap the table to place it. Drag to slide around'),3500);MT.ride=false;if(MT.tool==='draw'){const p=canvasPortrait();MT.az=p?Math.PI/2:0;MT.el=1.42;MT.tx=p?14:0;MT.tz=p?0:6;MT.dist=p?340:262;MT.lv=0;}else{if(MT.el>1.3)mHome();if(MT.tool!=='look'&&MT.dist>130){MT.dist=120;MT.tx=0;MT.tz=10;}if(MT.tool==='look'&&!MT.lv&&MT.dist<90)mHome();}});
$('mlev').onclick=()=>{audioInit();mLevel();};
function canvasPortrait(){return innerWidth<innerHeight;}
$('mlay').onclick=()=>{if(MT.wild){setWild(false);return;}MT.userPts=null;MT.lay=(MT.lay+1)%4;setPath(layoutPts(MT.lay),false);rebuildTerrain();MT.d=0;snd.ding();};
$('mtrain').onclick=()=>{if(MT.wild){snd.horn();return;}setStyle((MT.style+1)%3);MT.style===0?snd.whistle():snd.horn();};
$('mwh').onclick=()=>{MT.style===0&&!MT.wild?snd.whistle():snd.horn();};
$('msmoke').onclick=()=>{MT.smoke=!MT.smoke;$('msmoke').classList.toggle('on',MT.smoke);msg(MT.smoke?'💨 A little smoke':'Smoke off',2000);};
$('mwild').onclick=()=>setWild(!MT.wild);
$('mzin').onclick=()=>{MT.dist=clamp(MT.dist*.72,22,420);};$('mzout').onclick=()=>{MT.dist=clamp(MT.dist*1.35,22,420);};
$('mnight').onclick=()=>{audioInit();setNight(!MT.night);};
$('mclr').onclick=()=>{while(model.scen.children.length)model.scen.remove(model.scen.children[0]);model.anim.length=0;model.feat=model.feat.filter(f=>MT.wild&&f.t==='volcano');rebuildTerrain();msg('🧹 All clean!');};
function burst(x,y,z,n,hue,up){let k=0;for(const p of model.fx){if(p.userData.life>0)continue;p.position.set(x,y,z);const a=rnd(0,6.283),e=rnd(-1.2,1.5),sp=rnd(5,12);p.userData.v.set(Math.cos(a)*Math.cos(e)*sp,Math.sin(e)*sp+(up||0),Math.sin(a)*Math.cos(e)*sp);p.userData.life=rnd(.8,1.6);p.material.color.setHSL(hue<0?rnd(.02,.1):(hue+rnd(-.05,.05)+1)%1,1,.6);if(++k>=n)break;}}
function updModel(dt){
  const sl=+$('mspd').value;
  if(MT.wild){const y=model.pos(MT.d).y,tz=model.tan(MT.d).y,tgt=Math.max(tz>.12?11:5,Math.sqrt(Math.max(0,2*13*(54-y))))*(.45+sl*1.1);MT.v+=(tgt-MT.v)*Math.min(1,dt*2.2);}else MT.v=sl*28;
  MT.d+=MT.v*dt;placeTrain();model.loops.forEach((o,i)=>{if(!o.on)return;o.d+=(i?7:9)*dt;runCars(o,o.con,o.d);});if(model.fix&&model.fix.visible){model.cable();model.fall.offset.y+=dt*.55;}mShadow();const loco=model.consist.cars[0];
  if(!MT.wild&&MT.style===0&&MT.smoke&&MT.v>.5){MT.chuffD+=MT.v*dt;if(MT.chuffD>5){MT.chuffD=0;puff(.1,.1,700);const p=model.smoke.find(q=>q.userData.life<=0);if(p){p.position.copy(loco.localToWorld(loco.userData.stack.clone()));p.userData.life=.7;p.scale.setScalar(1);}}}
  model.smoke.forEach(p=>{if(p.userData.life>0){p.userData.life-=dt;p.position.y+=dt*1.6;p.scale.multiplyScalar(1+dt*1.2);p.material.opacity=Math.max(0,p.userData.life/.7)*.3;if(p.userData.life<=0){p.position.y=-99;p.material.opacity=0;}}});
  if(MT.wild){if(loco.userData.flame)loco.userData.flame.scale.set(1,rnd(.7,1.3),1);MT.fw-=dt;if(MT.fw<=0){MT.fw=rnd(.6,1.5);burst(rnd(-110,110),rnd(40,80),rnd(-70,70),18,Math.random());if(Math.random()<.5)puff(.15,.25,rnd(300,900));const v=model.feat.find(f=>f.t==='volcano');if(v&&Math.random()<.6)burst(v.x,gridH(v.x,v.z)+1,v.z,14,-1,10);}}
  model.fx.forEach(p=>{const u=p.userData;if(u.life>0){u.life-=dt;p.position.addScaledVector(u.v,dt);u.v.y-=dt*9;p.material.opacity=clamp(u.life,0,1);}else p.material.opacity=0;});
  model.anim.forEach(f=>f(dt));if(typeof bkTableUpd==='function')bkTableUpd(dt);
  if(MT.ride){const u=model.up(MT.d+.5),p=model.pos(MT.d+.5).addScaledVector(u,1.8),l=model.pos(MT.d+9).addScaledVector(model.up(MT.d+9),1.3);cam.up.copy(u);cam.position.copy(p);cam.lookAt(l);}
  if(model.lamp){const lp=model.pos(MT.d+1.5);model.lamp.position.set(lp.x,lp.y+2.2,lp.z);}
  {const low=innerWidth>innerHeight&&innerHeight<440&&!MT.ride;if(low)cam.setViewOffset(innerWidth,innerHeight,0,innerHeight*.11,innerWidth,innerHeight);else if(cam.view&&cam.view.enabled)cam.clearViewOffset();}
  if(MT.ride){}
  else{cam.up.set(0,1,0);const d=MT.dist*(canvasPortrait()?1.3:innerHeight<440?1.1:1),ce=Math.cos(MT.el);cam.position.set(MT.tx+Math.sin(MT.az)*ce*d,Math.sin(MT.el)*d,MT.tz+Math.cos(MT.az)*ce*d);MT.ty+=(mLV(MT.tx,MT.tz)+2-MT.ty)*Math.min(1,dt*4);cam.position.y+=MT.ty-2;cam.lookAt(MT.tx,MT.ty,MT.tz);}
  if(MT.wild)engine(.04+MT.v/40*.3,300+MT.v*40,.03,60+MT.v*6);else engine(MT.style===0?0:.03+MT.v/26*.1,400,MT.style===0?0:.03,50+MT.v*2);
}
