'use strict';
/* =====================================================================
   PEOPLE: one sculpted body for everybody (loaded after dance.js, replaces the bodies of dcFig, nutFig and bbFig).
   The joints are exactly the old ones, so every walk, dance and hand-hold keeps working. What is new:
   - one skin over all the joints (THREE.SkinnedMesh), so elbows, knees and waists bend instead of being balls and sticks
   - a modelled face: skull, cheeks, nose, ears, lips, eyeballs with lids and brows, hair with strands, hands with fingers, clothes
   - life: blinking, glances, breathing, and lips that move with the recorded voice of whoever is talking (ppLife, once a frame)
   A figure is also ONE draw call now (it was about 14).
   ===================================================================== */
const PP={all:[],n:0,t:0,mats:{},lvl:0,say:null};
/* kinds of surface, read by the shader: 0 skin, 1 knit, 2 denim or woven, 3 hair, 4 leather, 5 eye, 6 lips, 7 plain */
function ppMat(dbl){const k=dbl?'d':'s';if(PP.mats[k])return PP.mats[k];const m=new THREE.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.8,metalness:0,envMapIntensity:.75,side:dbl?THREE.DoubleSide:THREE.FrontSide});m.extensions={derivatives:true};m.defines=Object.assign(m.defines||{},{PPL:''});
  m.onBeforeCompile=s=>{s.vertexShader='attribute float aK;attribute vec2 aS;varying float vK;varying vec2 vS;varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=aK;vS=aS;vB=position;');
    s.fragmentShader='varying float vK;varying vec2 vS;varying vec3 vB;\n'+PPN+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
  float ppK=floor(vK+.5);float ppD=length(vViewPosition);float ppNear=1.-smoothstep(2.5,9.,ppD);float ppH=0.;
  if(ppK==1.||ppK==2.){float w=(ppK==1.?sin(vS.x*900.)*sin(vS.y*760.):sin((vS.x+vS.y)*1050.))*(1.-smoothstep(.5,1.3,max(fwidth(vS.x),fwidth(vS.y))*900.));float f=ppN3(vB*vec3(7.,11.,7.))*.6+ppN3(vB*vec3(17.,8.,17.)+3.)*.4;ppH=f*.034+w*.0004;diffuseColor.rgb*=.86+.24*f+w*.035;if(ppK==2.)diffuseColor.rgb*=.9+.2*ppN3(vB*vec3(60.,9.,60.));}
  else if(ppK==3.){float a=ppN3(vec3(vS.x*46.,vS.y*2.2,1.)),b=ppN3(vec3(vS.x*150.,vS.y*4.,5.));diffuseColor.rgb*=.62+.55*a+.3*(b-.5);ppH=(a*.6+b*.4)*.007;}
  else if(ppK==0.){float a=ppN3(vB*38.);diffuseColor.rgb*=.965+.07*a;ppH=ppN3(vB*300.)*.00016*ppNear;}
  else if(ppK==4.)ppH=ppN3(vB*90.)*.0015;`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n  roughnessFactor=ppK==0.?.5:ppK==1.?.94:ppK==2.?.86:ppK==3.?.46:ppK==4.?.42:ppK==5.?.06:ppK==6.?.34:.7;')
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  if(ppK<5.){vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),kA=cross(py,normal),kB=cross(normal,px);float dt=dot(px,kA);vec3 gr=sign(dt)*(dFdx(ppH)*kA+dFdy(ppH)*kB);normal=normalize(max(abs(dt),1e-9)*normal-gr*min(1.,1.6*exp(-ppD*.04)));}`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.),rim=pow(1.-nv,2.5);
   if(ppK==0.||ppK==6.){reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.16,.05,.03)*(.4+rim);reflectedLight.directDiffuse*=vec3(1.05,.985,.965);}
   else if(ppK==1.||ppK==2.)reflectedLight.indirectDiffuse+=diffuseColor.rgb*rim*.22;}`);};
  m.customProgramCacheKey=()=>'ppl'+k;return PP.mats[k]=m;}
const PPN=`float ppH3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ppN3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(ppH3(i),ppH3(i+vec3(1,0,0)),f.x),mix(ppH3(i+vec3(0,1,0)),ppH3(i+vec3(1,1,0)),f.x),f.y),mix(mix(ppH3(i+vec3(0,0,1)),ppH3(i+vec3(1,0,1)),f.x),mix(ppH3(i+vec3(0,1,1)),ppH3(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const ppMix=(a,b,k)=>{const x=new THREE.Color(a).lerp(new THREE.Color(b),k);return '#'+x.getHexString();},ppG=(x,s)=>Math.exp(-x*x/(2*s*s));

/* ---------- a builder: rings of points become one skinned surface ---------- */
function ppKit(){const P=[],K=[],S=[],Cc=[],I=[],W=[],J=[],cc={};let ox=0,oy=0,oz=0,sc=1;
  const kit={off(x,y,z,s){ox=x;oy=y;oz=z;sc=s||1;return kit;},
    v(x,y,z,col,k,w,s,t){const c=typeof col==='string'?(cc[col]||(cc[col]=C(col))):col;P.push(ox+x*sc,oy+y*sc,oz+z*sc);Cc.push(c.r,c.g,c.b);K.push(k);S.push(s||0,t||0);const a=w.length>4?w.slice(0,4):w;let q=0;for(let i=0;i<4;i++)q+=i*2<a.length?a[i*2+1]:0;for(let i=0;i<4;i++){J.push(i*2<a.length?a[i*2]:0);W.push(i*2<a.length?a[i*2+1]/(q||1):0);}return P.length/3-1;},
    tri(a,b,c){I.push(a,b,c);},
    /* rings: [x,y,z, a,b, colour, kind, weights, extra]; U and V are the ring's two axes; fn(theta,ring) can reshape */
    tube(R,n,o){o=o||{};const U=o.U||[1,0,0],V=o.V||[0,0,1],id=[];let len=0;R.forEach((r,j)=>{if(j)len+=Math.hypot(r[0]-R[j-1][0],r[1]-R[j-1][1],r[2]-R[j-1][2])||.0001;const row=[],u=(r[8]&&r[8].U)||U,v=(r[8]&&r[8].V)||V;for(let i=0;i<n;i++){const th=i/n*6.2832,c=Math.cos(th),s=Math.sin(th),e=o.e||1,ca=Math.sign(c)*Math.pow(Math.abs(c),e),sa=Math.sign(s)*Math.pow(Math.abs(s),e),k=o.fn?o.fn(th,j,r):1;let x=r[0]+(u[0]*ca*r[3]+v[0]*sa*r[4])*k,y=r[1]+(u[1]*ca*r[3]+v[1]*sa*r[4])*k,z=r[2]+(u[2]*ca*r[3]+v[2]*sa*r[4])*k;if(o.post){const q=o.post(x,y,z);x=q[0];y=q[1];z=q[2];}
        row.push(kit.v(x,y,z,o.col?o.col(x,y,z,r,th):r[5],r[6],o.w?o.w(x,y,z,r):r[7],(o.st?i/n*o.st:th*Math.max(r[3],r[4])),o.st?len*8:len));}id.push(row);});
      const fl=o.flip;for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const a=id[j][i],b=id[j][(i+1)%n],c=id[j+1][i],d=id[j+1][(i+1)%n];if(fl)I.push(a,c,b,b,c,d);else I.push(a,b,c,b,d,c);}
      [[o.cap0,0],[o.cap1,R.length-1]].forEach(q=>{if(!q[0])return;const r=R[q[1]],m=kit.v(r[0],r[1],r[2],r[5],r[6],r[7],0,0);for(let i=0;i<n;i++){const a=id[q[1]][i],b=id[q[1]][(i+1)%n];if((q[1]===0)!==!!fl)I.push(m,b,a);else I.push(m,a,b);}});return id;},
    ball(x,y,z,a,b,c,col,k,w,n,m,o){o=o||{};n=n||12;m=m||8;const R=[];for(let j=0;j<=m;j++){const f=j/m*Math.PI,s=Math.sin(f)+1e-4;R.push([0,-Math.cos(f),0,s,s,col,k,w]);}const cr=Math.cos(o.rz||0),sr=Math.sin(o.rz||0),cx=Math.cos(o.rx||0),sx=Math.sin(o.rx||0);return kit.tube(R,n,{st:o.st,col:o.col,post:(p,q,r)=>{p*=a;q*=b;r*=c;let y1=q*cx-r*sx,z1=q*sx+r*cx;return [x+p*cr-y1*sr,y+p*sr+y1*cr,z+z1];}});},
    geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(K,1));g.setAttribute('aS',new THREE.Float32BufferAttribute(S,2));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(J,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(W,4));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();return g;}};return kit;}

/* ---------- the head ----------
   q: {R, kid, fem, skin, hair, ...o}; bones by number; everything around the middle of the skull */
function ppSkull(q){const R=q.R,kid=q.kid,fem=q.fem,jw=kid?.13:fem?.24:.19,seed=q.seed;return (az,el)=>{const ce=Math.cos(el),se=Math.sin(el),sa=Math.sin(az),ca=Math.cos(az);let x=sa*ce*.8,y=se*1.04,z=ca*ce*(ca>0?.9:.97);
    if(y<0){const d=ss(0,1,-y);x*=1-jw*d;if(ca<0)z*=1-.3*d;}if(y>.35)z*=1-.05*ss(.35,1,y);
    if(ca>0){const f=ss(0,.35,ca),ax=Math.abs(x);let d=0;d-=.075*ppG(ax-.31,.15)*ppG(y-.09,.12);d+=(kid?.0:fem?.012:.035)*ppG(y-.3,.09)*ppG(ax-.2,.26);
      d+=(kid?.1:.15)*ppG(x,.07)*ppG(y+.13,kid?.075:.09)+(kid?.02:.07)*ppG(x,.06)*ppG(y-.03,.12);d+=.05*ppG(ax-.085,.05)*ppG(y+.17,.055);
      d+=(kid?.085:.04)*ppG(ax-.42,.2)*ppG(y+.22,.2);d+=.035*ppG(x,.24)*ppG(y+.42,.12);d-=.03*ppG(x,.2)*ppG(y+.6,.05);d+=(kid?.03:.055+seed*.02)*ppG(x,.17)*ppG(y+.82,.13);z+=d*f;if(kid)x*=1+.07*ppG(y+.25,.22);}
    return [x*R,y*R,z*R];};}
function ppHead(k,q,B,cx,cy,cz){const R=q.R,H=B.head,skin=q.skin,f=ppSkull(q),kid=q.kid,fem=q.fem,on=(x,y)=>{let a=Math.asin(clamp(x/(R*.8),-1,1)),e=Math.asin(clamp(y/(R*1.04),-1,1)),p;for(let i=0;i<9;i++){p=f(a,e);a+=(x-p[0])/R;e+=(y-p[1])/R;}return p;};
  k.off(cx,cy,cz);const cs=C(skin),cb=C(ppMix(skin,'#e0523f',.42)),cd=C(ppMix(skin,'#6a2a1c',.3)),col=new THREE.Color(),n=34,m=26,id=[];
  for(let j=0;j<=m;j++){const e=-Math.PI/2+j/m*Math.PI,row=[];for(let i=0;i<n;i++){const t=i/n*2-1,az=Math.sign(t)*Math.PI*Math.pow(Math.abs(t),1.55),p=f(az,clamp(e,-1.57,1.57)),x=p[0]/R,y=p[1]/R,fr=p[2]>0?1:0,ax=Math.abs(x);
      col.copy(cs).lerp(cb,fr*((kid?.5:.26)*ppG(ax-.42,.15)*ppG(y+.2,.13)+.3*ppG(x,.09)*ppG(y+.15,.07))).lerp(cd,fr*.34*ppG(ax-.31,.15)*ppG(y-.1,.1)+.25*ss(-.72,-1,y));
      const jw=fr*ss(-.4,-.6,y)*(1-ss(.35,.75,ax));row.push(k.v(p[0],p[1],p[2],{r:col.r,g:col.g,b:col.b},0,jw>.01?[H,1-jw,B.jaw,jw]:[H,1],0,0));}id.push(row);}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=id[j][i],b=id[j][(i+1)%n],c=id[j+1][i],d=id[j+1][(i+1)%n];k.tri(a,b,c);k.tri(b,d,c);}
  /* ears */[1,-1].forEach(s=>{k.ball(s*R*.8,-R*.02,-R*.08,R*.06,R*.19,R*.12,ppMix(skin,'#e0523f',.16),0,[H,1],10,7,{rz:-s*.16});k.ball(s*R*.845,-R*.0,-R*.06,R*.025,R*.1,R*.06,ppMix(skin,'#7a2a1c',.35),0,[H,1],8,5,{rz:-s*.16});});
  /* eyes: balls that turn, lids that close, a lower rim */const er=R*(kid?.165:.145),ex=R*.31,ey=R*.085,ez=on(ex,ey)[2]-er*.62,F={er,ex,ey,ez},iris=q.iris||['#5a3a20','#3f6a86','#4a6a3a','#6a4a28'][q.n%4];
  [1,-1].forEach((s,i)=>{const bw=[B.eye[i],1],r=(a)=>[0,0,Math.cos(a)*er,Math.sin(a)*er,Math.sin(a)*er],o={U:[1,0,0],V:[0,1,0],flip:1,post:(x,y,z)=>[s*ex+x,ey+y,ez+z]},g=(a,c,kk)=>r(a).concat([c,kk||5,bw]);
    k.tube([g(.01,'#080605'),g(.26,'#080605'),g(.27,ppMix(iris,'#000000',.25)),g(.4,iris),g(.52,iris),g(.58,ppMix(iris,'#000000',.6)),g(.6,'#f7f3ec'),g(1.0,'#f6f1ea'),g(1.6,'#eadfd6')],14,o);
    k.ball(s*ex+er*.3,ey+er*.36,ez+er*.95,er*.11,er*.11,er*.05,'#ffffff',5,[H,1],6,4);
    const lw=[B.lid[i],1],L=er*1.07,lash=fem||kid?'#1d120c':ppMix(skin,'#1d120c',.62);k.tube([[0,L,0,.0001,.0001,skin,0,lw],[0,L*.9,0,L*.44,L*.44,skin,0,lw],[0,L*.62,0,L*.785,L*.785,ppMix(skin,'#a0503c',.12),0,lw],[0,L*.26,0,L*.966,L*.966,ppMix(skin,'#a0503c',.2),0,lw],[0,L*.06,0,L*.998,L*.998,ppMix(skin,'#a0503c',.2),0,lw],[0,L*.05,0,L*1.012,L*1.012,lash,7,lw],[0,-L*.03,0,L*(fem||kid?1.1:1.02),L*(fem||kid?1.1:1.02),lash,7,lw],[0,-L*.05,0,L*.98,L*.98,lash,7,lw]],14,{flip:1,post:(x,y,z)=>[s*ex+x,ey+y,ez+z]});
    /* the lower lid: a fixed crescent */k.tube([[0,-L*1.0,0,L*.05,L*.05,skin,0,[H,1]],[0,-L*.8,0,L*.6,L*.6,skin,0,[H,1]],[0,-L*.58,0,L*.82,L*.82,ppMix(skin,'#c0604c',.22),0,[H,1]],[0,-L*.52,0,L*.8,L*.8,ppMix(skin,'#c0604c',.3),0,[H,1]]],14,{post:(x,y,z)=>[s*ex+x,ey+y,ez+z]});
    /* brow */const N=7,br=[];for(let j=0;j<N;j++){const u=j/(N-1),x=R*(.12+.4*u),y=R*((kid?.375:.345)+.03*Math.sin(u*3.1)-.05*u*u),p=on(x,y),th=R*(fem||kid?.02:.032)*(1-.75*Math.pow(Math.abs(u-.35)/.65,2));br.push([s*x,y,p[2]+R*.004,th,th*1.25,ppMix(q.hair||'#4a3a2a','#1a1009',.25),3,[B.brow[i],1]]);}k.tube(br,6,{U:[0,0,.55],V:[0,1,0],flip:s<0,cap0:1,cap1:1,st:.3});});
  /* mouth: upper lip still, lower lip and the inside follow the jaw */const mw=R*(kid?.235:.265),my=-R*.43,lip=ppMix(skin,kid?'#d2524a':fem?'#c23b4a':'#a8483c',fem?.62:.45),N=10,up=[],lo=[],a0=[],b0=[],te=[];
  for(let i=0;i<=N;i++){const u=i/N*2-1,x=u*mw,cv=R*(kid?.085:.06)*(u*u-.35),g=Math.pow(Math.max(0,1-u*u),.55),p=on(x,my+cv),jw=g*.92,wj=[H,1-jw,B.jaw,jw],z=p[2],bow=R*.018*(ppG(Math.abs(u)-.22,.14)-ppG(u,.1));
    up.push([x,my+cv+R*.016*g+bow*.6,z-R*.004,R*.026*g+R*.004,R*.03*g+R*.004,lip,6,[H,1]]);lo.push([x,my+cv-R*.03*g,z-R*.002,R*.034*g+R*.004,R*.036*g+R*.004,ppMix(lip,'#ffd0c0',.1),6,wj]);a0.push([x*.97,my+cv,z-R*.004]);b0.push([x*.97,my+cv-R*.006,z-R*.004,wj]);te.push([x*.8,my+cv+R*.004,z-R*.026,g]);}
  k.tube(up,7,{U:[0,1,0],V:[0,0,1]});k.tube(lo,7,{U:[0,1,0],V:[0,0,1]});
  const st=(A,Bb,ca,cb2,kk,wa,wb)=>{let pa=-1,pb=-1;for(let i=0;i<=N;i++){const a=k.v(A[i][0],A[i][1],A[i][2],ca,kk,wa,0,0),b=k.v(Bb[i][0],Bb[i][1],Bb[i][2],cb2,kk,wb||Bb[i][3],0,0);if(i){k.tri(pa,pb,a);k.tri(a,pb,b);}pa=a;pb=b;}};
  st(a0,b0,'#3a0d10','#6a1c20',7,[H,1]);st(te.map(t=>[t[0],t[1],t[2]+R*.03]),te.map(t=>[t[0],t[1]-R*.055*t[3],t[2]+R*.03]),'#fbf6ec','#f6efe2',5,[H,1],[H,1]);
  if(q.hair)ppHair(k,q,B,f);k.off(0,0,0);return F;}
/* hair: a cap that grows out of the hairline, and whatever the style adds */
function ppHair(k,q,B,f){const R=q.R,H=[B.head,1],hc=q.hair,hs=q.hs,fem=q.fem,kid=q.kid,n=40,m=9,id=[],fr=hs==='pig'||hs==='pony'&&q.fringe!==0&&kid,hl=a=>{a=Math.abs(a);const front=fr?.52:fem?.74:kid?.6:.8;let e=front-(fr?.06*Math.sin(a*9):0);e+=(-.12-front)*ss(.75,1.2,a);e+=(-.32)*ss(1.75,2.2,a);return e-(fem?.12:0)*ss(1.9,2.6,a);};
  const part=fem?0:.42;for(let i=0;i<n;i++){const az=i/n*6.2832-Math.PI,e0=hl(az),col=[];for(let j=0;j<=m;j++){const u=j/m,e=e0+(1.5708-e0)*(1-Math.pow(1-u,1.25)),p=f(az,e),t=R*(j===0?-.012:(.045+.075*ss(0,.35,u))*(1+.12*Math.sin(az*7+q.n))+.05*ppG(az-part,.5)*ss(0,.3,u)*(1-u)*(fem?1:1.7)-(fem?.045*ppG(az-part,.05):0)),l=Math.hypot(p[0],p[1],p[2])||1;const s=1+t/l;col.push(k.v(p[0]*s,p[1]*s+(j?R*.012:0),p[2]*s,hc,3,H,az*.16,u*1.2));}id.push(col);}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=id[i][j],b=id[(i+1)%n][j],c=id[i][j+1],d=id[(i+1)%n][j+1];k.tri(a,b,c);k.tri(b,d,c);}
  const lock=(pts,rs,fl,n2)=>k.tube(pts.map((p,i)=>[p[0]*R,p[1]*R,p[2]*R,rs[i]*R,rs[i]*R*(fl||1),hc,3,H]),n2||12,{st:.5,cap0:1,cap1:1,flip:1,fn:(t,j)=>1+.05*Math.sin(t*5+j)}),bow=(x,y,z,r)=>{const c=q.bow||'#ff4f9a';[1,-1].forEach(s=>k.ball(R*x,R*(y+.02),R*(z+s*.13*r),R*.05*r,R*.1*r,R*.13*r,c,1,H,9,6,{rx:s*.35}));k.ball(R*x,R*y,R*z,R*.06*r,R*.06*r,R*.05*r,ppMix(c,'#000000',.2),1,H,8,5);};
  if(hs==='pig')[1,-1].forEach(s=>{lock([[s*.76,.36,-.3],[s*.92,.36,-.34],[s*1.06,.22,-.36],[s*1.13,-.05,-.35],[s*1.12,-.35,-.3],[s*1.05,-.58,-.26],[s*.98,-.7,-.24]],[.1,.13,.2,.23,.19,.1,.02],.95);bow(s*.9,.42,-.32,1);});
  if(hs==='pony'){lock([[0,.42,-.84],[0,.44,-1.0],[0,.32,-1.17],[0,.0,-1.24],[0,-.4,-1.16],[0,-.78,-1.05],[0,-.98,-1.0]],[.1,.12,.2,.23,.19,.1,.02],.85);if(q.bow)bow(0,.47,-.98,1.1);else k.ball(0,R*.44,-R*.97,R*.13,R*.13,R*.05,ppMix(hc,'#000000',.45),1,H,10,6);}
  if(hs==='bun'){k.ball(0,R*.62,-R*.86,R*.33,R*.32,R*.3,hc,3,H,14,10,{st:.6});k.ball(0,R*.5,-R*.72,R*.25,R*.2,R*.1,ppMix(hc,'#000000',.4),3,H,10,6);}
  if(hs==='puff')k.ball(0,R*.62,-R*.4,R*.78,R*.66,R*.74,hc,3,H,18,12,{st:1.2});
  if(hs==='long')k.tube([[0,.7,-.42,.5,.4],[0,.3,-.4,.84,.62],[0,-.1,-.38,.9,.62],[0,-.6,-.36,.86,.52],[0,-1.1,-.4,.78,.36],[0,-1.5,-.44,.6,.2],[0,-1.62,-.45,.4,.08]].map(p=>[p[0]*R,p[1]*R,p[2]*R,p[3]*R,p[4]*R,hc,3,H]),26,{st:1.6,flip:1,cap1:1,post:(x,y,z)=>[x,y,z>-R*.04&&y<R*.45?-R*.04+(z+R*.04)*.18:z],fn:(t,j)=>1+.035*Math.sin(t*11+j)});
  if(hs==='tuft')for(let i=0;i<5;i++)lock([[(i-2)*.17+.06,.84,.34],[(i-2)*.18+.1,.95,.5],[(i-2)*.19+.16,.9,.68],[(i-2)*.2+.2,.8,.76]],[.08,.13,.1,.02],.7,8);
  if(hs==='spike')for(let i=0;i<9;i++){const a=(i-4)*.27;lock([[Math.sin(a)*.6,.8*Math.cos(a)+.1,-.1],[Math.sin(a)*.8,1.12*Math.cos(a)+.12,-.2],[Math.sin(a)*.95,1.4*Math.cos(a)+.12,-.34]],[.17,.11,.01],1,7);}}

/* ---------- the body ----------
   J: the joints {hip,torso,head,tw[2],el[2],lg[2],kn[2],an[2]} as groups in their resting place under g; d: sizes */
function ppDress(g,J,d,o){const B={hip:0,torso:1,head:2,tw:[3,4],el:[5,6],lg:[7,8],kn:[9,10],an:[11,12],jaw:13,eye:[14,15],lid:[16,17],brow:[18,19]},k=ppKit(),kid=!!o.kid,fem=o.fem!==undefined?o.fem:(!kid&&/^(pony|long|bun)$/.test(o.hs||'')||!!o.b&&!kid&&o.b!=='coat'),L=d.L,T=d.T,R=d.R,Wd=d.W,ar=d.ar,lr=d.lr,skin=o.skin||'#f1c9a5',top=o.top||'#5a6f9a',leg=o.leg||'#3b4e74',hipc=o.hip||leg,num=PP.n++;
  const hb=J.head,q=Object.assign({},o,{R,kid,fem,skin,n:num,seed:(num*.37)%1}),jaw=new THREE.Group(),eye=[0,1].map(()=>new THREE.Group()),lid=[0,1].map(()=>new THREE.Group()),brow=[0,1].map(()=>new THREE.Group());
  const hc=d.hc;/* the middle of the skull above the head joint */
  const w1=(a,b,t)=>t<=0?[a,1]:t>=1?[b,1]:[a,1-t,b,t],HT=y=>w1(B.hip,B.torso,ss(-.05,.13,y));
  /* hips and trousers */
  const bl=o.b,un=(bl==='flare'||bl==='tutu')?hipc:leg;
  k.tube([[0,-Wd*.46,0,Wd*.3,Wd*.42],[0,-Wd*.36,-Wd*.02,Wd*.68,Wd*.56],[0,-Wd*.1,-Wd*.04,Wd*(fem?.9:.82),Wd*.64],[0,Wd*.25,-Wd*.01,Wd*(fem?.8:.78),Wd*.58],[0,Wd*.55,0,Wd*.72,Wd*.54]].map(r=>[r[0],L+r[1],r[2],r[3],r[4],un,2,HT(r[1])]),18,{cap0:1,flip:1,e:.92});
  /* shirt: hem, belly, chest, shoulders, collar */
  const sl=o.sleeve,nl=o.neckline,belly=kid?.05:0,hem=(bl&&bl!=='coat')||o.belt?.05:-.075,yy=[[hem-.004,.86,.66],[hem,.92,.73],[hem+.05,.89,.7],[T*.16,.8+belly,.62+belly*1.6],[T*.36,(fem?.74:.8)+belly,.6+belly],[T*.58,.86,.64+(fem?.05:0)],[T*.74,.95,.66+(fem?.07:0)],[T*.86,.98,.6],[T*.925,.93,.53],[T*.97,.74,.45],[T*.995,.52,.39],[T+.012,.4,.36],[T+.024,.29,.29]],tc=(o.stripe?(y)=>(Math.floor(y/(T*.13))&1?o.stripe:top):()=>top);
  const rows=[];yy.forEach((r,i)=>rows.push(r));let dense=[];for(let i=0;i<rows.length-1;i++){const a=rows[i],b=rows[i+1],st=o.stripe?Math.max(1,Math.round((b[0]-a[0])/(T*.043))):nl?4:2;for(let j=0;j<st;j++){const t=j/st;dense.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);}}dense.push(rows[rows.length-1]);
  const shr=[];dense.forEach((r,i)=>{const c=tc(r[0]+.001),p=i?tc(dense[i-1][0]+.001):c,z=Wd*(-.02+.05*ppG(r[0]-T*.62,T*.2)),mk=cc=>[0,L+r[0],z,r[1]*Wd,r[2]*Wd,cc,1,HT(r[0])];if(c!==p)shr.push(mk(p));shr.push(mk(c));});
  const nk=nl?(x,y,z)=>{const f=y-(L+T*.8);return z>0&&f>0&&Math.abs(x)<Wd*(.2+f*1.6)?skin:null;}:null;
  k.tube(shr,nl?40:22,{flip:1,e:.94,col:nk?(x,y,z,r)=>nk(x,y,z)||r[5]:undefined});
  /* collar ring and neck */
  if(!nl)k.tube([[0,L+T-.012,.004,Wd*.38+.004,Wd*.35+.004],[0,L+T+.016,.002,Wd*.3+.004,Wd*.3+.006],[0,L+T+.022,0,Wd*.27,Wd*.28]].map(r=>r.concat([ppMix(o.trim||o.stripe||top,'#000000',o.trim?0:.12),1,[B.torso,1]])),16,{flip:1});
  const nr=kid?R*.33:fem?R*.34:R*.42,ny=d.ny;k.tube([[0,L+T-.03,-.004,nr*1.25,nr*1.2,skin,0,[B.torso,1]],[0,L+T+.02,-.004,nr,nr*1.04,skin,0,[B.torso,.75,B.head,.25]],[0,L+ny+.01,-.004,nr*.98,nr*1.02,ppMix(skin,'#7a3524',.12),0,[B.torso,.3,B.head,.7]],[0,L+ny+hc*.8*.45,-.008,nr*1.02,nr*1.05,ppMix(skin,'#7a3524',.22),0,[B.head,1]]],14,{flip:1});
  if(o.belt)k.tube([[0,L+.045,0,Wd*.8,Wd*.61],[0,L+.045,0,Wd*.86,Wd*.67],[0,L+.09,0,Wd*.86,Wd*.67],[0,L+.09,0,Wd*.8,Wd*.6]].map(r=>r.concat([o.belt,4,HT(.06)])),18,{flip:1});
  /* arms */
  [0,1].forEach(s=>{const sg=s?-1:1,sx=sg*d.sx,sy=L+d.sy,A1=d.A1,A2=d.A2,U=B.tw[s],E=B.el[s],we=y=>w1(U,E,ss(-A1+.045,-A1-.045,y)),sleeveC=o.sleeveC||top,long=sl==='long',bare=sl==='bare',cl=bare?skin:sleeveC,ck=bare?0:1,R1=[],skn=[],lc=y=>o.stripe&&!bare?tc((T+d.sy-T+y)+T*4):cl;
    const pr=y=>{const u=-y/(A1+A2);return ar*(y>0?1.3:1.3-.18*ss(0,.28,u)-.2*ss(.3,.5,u)+.08*ppG(u-.6,.07)-.42*ss(.62,1,u))*(kid?.98:1);};
    const end=long?-(A1+A2)*.955:sl==='bare'?-A1*.02:-A1*(o.sleeveLen||.66);
    const cloth=[];cloth.push([ar*.8,.1],[ar*.68,.5],[ar*.3,.86],[-ar*.3,1.04]);const nC=long?(o.stripe?16:11):4;for(let i=1;i<=nC;i++)cloth.push([end*i/nC,1.12]);
    let pc=null;cloth.forEach((r,i)=>{const y=r[0],c=lc(y),rr=(y>0?ar*1.3:pr(y)*(bare?1:r[1])*(!bare&&!long?1+.16*ss(-A1*.15,end,y):1)+(long&&!bare?ar*.1*ss(-A1*.7,-(A1+A2)*.8,y):0))*(y>0?r[1]:1);const mk=q2=>[sx-sg*ar*(y>0?.32+.55*(1-Math.min(1,r[1])):.32*(1-ss(0,-A1*.6,y))),sy+y,0,rr,rr*1.03,q2,ck,y>0?[B.torso,.45*(1-r[1])+.1,U,1-.45*(1-r[1])-.1]:we(y)];if(pc&&pc!==c)R1.push(mk(pc));R1.push(mk(c));pc=c;});
    const lr0=R1[R1.length-1];if(!bare){if(o.cuff)[1.12,1.14].forEach((z,i)=>R1.push([sx,sy+end-(i?.045:0),0,lr0[3]*z,lr0[4]*z,o.cuff,1,we(end)]));R1.push([sx,sy+end-(o.cuff?.045:.004),0,lr0[3]*.94,lr0[4]*.94,ppMix(cl,'#000000',.4),1,we(end)],[sx,sy+end+.02,0,pr(end)*.95,pr(end)*.95,ppMix(cl,'#000000',.5),1,we(end)]);}
    k.tube(R1,12,{flip:0,cap0:1});
    /* skin from the sleeve to the wrist */const y0=bare?end:end+.03,yN=-(A1+A2),nS=long?2:9;for(let i=0;i<=nS;i++){const y=y0+(yN-y0)*i/nS;skn.push([sx,sy+y,0,pr(y)*(1-.1*ss(-A1-A2*.7,yN,y)),pr(y),o.arm&&!bare?o.arm:skin,o.arm?1:0,we(y)]);}
    k.tube(skn,12);
    /* the hand: palm towards the leg, thumb in front */const hcol=o.glove||o.hand||skin,hk=o.glove?1:0,hy=sy+yN,a=ar*(kid?1.04:1),we1=[E,1],cu=-sg;
    k.tube([[sx,hy+a*.25,0,a*.62,a*.68],[sx,hy-a*.35,a*.03,a*.42,a*.82],[sx+cu*a*.04,hy-a*1.0,a*.05,a*.42,a*1.0],[sx+cu*a*.1,hy-a*1.65,a*.05,a*.36,a*.98],[sx+cu*a*.12,hy-a*1.85,a*.05,a*.24,a*.86]].map(r=>r.concat([hcol,hk,we1])),12,{cap1:1,e:.9});
    [[.72,1.35],[.27,1.6],[-.2,1.5],[-.64,1.2]].forEach((f,i)=>{const z=a*(.05+f[0]),l=a*f[1],r=a*.215,c=[[0,0],[.35,.05],[.7,.2],[1,.42]].map((p,j)=>[sx+cu*a*(.1+p[1]),hy-a*1.7-l*p[0]*(1-p[1]*.12),z,r*(1-j*.09),r*(1-j*.09),j===3?ppMix(hcol,'#e0705c',o.glove?0:.15):hcol,hk,we1]);c.push([c[3][0]+cu*a*.04,c[3][1]-r*.7,z,r*.35,r*.35,hcol,hk,we1]);k.tube(c,7,{cap1:1});});
    k.tube([[sx,hy-a*.45,a*.6,a*.3],[sx+cu*a*.1,hy-a*.85,a*1.05,a*.29],[sx+cu*a*.2,hy-a*1.35,a*1.3,a*.24],[sx+cu*a*.24,hy-a*1.75,a*1.36,a*.17],[sx+cu*a*.25,hy-a*1.88,a*1.36,a*.05]].map(r=>[r[0],r[1],r[2],r[3],r[3],hcol,hk,we1]),7,{cap1:1});});
  /* legs and shoes */
  [0,1].forEach(s=>{const sg=s?-1:1,lx=sg*d.lx,G1=B.lg[s],K=B.kn[s],N=B.an[s],L1=d.L1,yk=L-L1,ya=L-L1*2+d.ank,wl=y=>y>L-.02?w1(G1,B.hip,.35*ss(L-.02,L+.06,y)):y>yk+.05?[G1,1]:w1(G1,K,ss(yk+.05,yk-.05,y)),bt=o.boot?o.shoe:null,wide=o.tight||kid||bl==='tutu'||bl==='flare'?.86:1;
    const rr=y=>{const u=(L-y)/(L-ya);return lr*(1.34-.28*ss(0,.4,u)-.45*ss(L-.01,L+.05,y)-.1*ss(.4,.52,u)+(wide<1?.06*ppG(u-.66,.1)-.32*ss(.6,1,u):.02*ss(.6,1,u)))*(wide<1?.95:1);},P2=[];const n=15,sk=o.sock;let pc=null;
    for(let i=0;i<=n;i++){const y=L+.03+(ya-L-.03)*i/n,u=(L-y)/(L-ya),c=bt&&u>.52?bt:sk&&u>.6?sk:leg,kk=c===bt?4:c===sk?1:wide<1?1:2,f=c===bt?1.12:c===sk?.88:1,mk=(cc,k2,f2)=>[lx+sg*lr*.1*(1-u),y,lr*(-.06+.1*ppG(u-.25,.2)-.1*ppG(u-.68,.12)),rr(y)*f2,rr(y)*f2*1.05,cc,k2,wl(y)];if(pc&&pc[0]!==c)P2.push(mk(pc[0],pc[1],pc[2]*(c===bt?1:1.04)));P2.push(mk(c,kk,f));pc=[c,kk,f];}
    const e=P2[P2.length-1];P2.push([e[0],ya,e[2],e[3]*.7,e[4]*.7,ppMix(leg,'#000000',.55),2,wl(ya)]);k.tube(P2,14,{flip:0,cap0:1});
    /* the shoe: heel to toe, flat underneath, with a sole */const sh=o.shoe||'#2a2420',so=o.sole||ppMix(sh,'#000000',.45),fy=L-L1*2-d.fh,hF=d.fh,fl=d.fl,wn=[N,1],ft=[[-.2,.5,.5,.55],[-.17,.78,.95,.95],[-.05,.92,1.28,1.32],[.1,.95,1.36,1.36],[.26,1.0,1.02,1.0],[.45,1.1,.78,.76],[.64,1.1,.62,.6],[.78,.95,.52,.5],[.87,.6,.4,.38],[.9,.2,.26,.24]];
    k.tube(ft.map(r=>[lx,fy+hF*r[2]*.5,d.fz+fl*r[0],lr*1.08*r[1]*(d.fw||1),hF*r[2]*.62,sh,4,wn]),16,{V:[0,1,0],cap0:1,cap1:1,flip:1,post:(x,y,z)=>[x,Math.max(y,fy),z],col:(x,y,z)=>y<fy+hF*.27?so:o.lace&&y>fy+hF*.55&&z>d.fz+fl*.2&&z<d.fz+fl*.55&&Math.abs(x-lx)<lr*.45?o.lace:sh});});
  /* skirts, tutus and coats: they hang from the hips and swing a little with the legs */
  const hang=(x,y,z,f)=>{const a=clamp(.5+x/(Wd*1.2),0,1),t=f*.55;return [B.hip,1-t,B.lg[0],t*a,B.lg[1],t*(1-a)];};
  const skirt=(y0,y1,r0,r1,c,c2,fold,kk)=>{const n=8,Rg=[];for(let i=0;i<=n;i++){const u=i/n;Rg.push([0,L+y0+(y1-y0)*u,0,r0+(r1-r0)*Math.pow(u,.8),(r0+(r1-r0)*Math.pow(u,.8))*.9,c2&&u>.86?c2:c,kk||1,null,{u}]);}for(let i=n;i>=0;i-=2){const r=Rg[i].slice();r[3]*=.965;r[4]*=.965;r[5]=ppMix(c,'#000000',.35);Rg.push(r);}k.tube(Rg,30,{flip:1,fn:(t,j,r)=>1+fold*r[8].u*Math.sin(t*9+Math.sin(t*2)),w:(x,y,z,r)=>hang(x,y,z,r[8].u)});};
  if(bl==='flare')skirt(.06,-Math.max(.12,L*.3),Wd*.84,Wd*1.5,o.bot,null,.07);
  if(bl==='skirt')skirt(.06,-L*.49,Wd*.82,Wd*1.7,o.bot,o.bot2,.05);if(bl==='long')skirt(.06,-L*.86,Wd*.82,Wd*2.0,o.bot,o.bot2,.05);if(bl==='coat')skirt(.05,-L*.52,Wd*.86,Wd*1.12,o.bot||top,null,.015);if(o.skirt)skirt(.06,-L*.49,Wd*.82,Wd*1.7,o.skirt,null,.05);
  if(bl==='tutu')[[.06,Wd*2.9,o.bot,.03],[.09,Wd*2.5,o.bot2||'#ffffff',.045],[.03,Wd*2.6,ppMix(o.bot,'#ffffff',.4),.02]].forEach((t,j)=>{const Rg=[],n=6;for(let i=0;i<=n;i++){const u=i/n,r=Wd*.7+(t[1]-Wd*.7)*u;Rg.push([0,L+t[0]-u*u*.03,0,r,r,t[2],1,[B.hip,1],{u}]);}for(let i=n;i>=0;i-=3){const r=Rg[i].slice();r[1]-=.012;Rg.push(r);}k.tube(Rg,48,{flip:1,post:(x,y,z)=>[x,y+Math.sin(Math.atan2(z,x)*16+j*2)*t[3]*Math.min(1,Math.hypot(x,z)/t[1])*.5,z]});});
  if(o.btn)for(let i=0;i<3;i++)k.ball(0,L+T*(.25+i*.22),Wd*.665,.017,.017,.01,o.btn,4,[B.torso,1],8,5);
  if(o.sash)k.tube([0,.25,.5,.75,1].map(u=>[Wd*(.62-1.2*u),L+T*(.95-.85*u),Wd*(.36+.36*Math.sin(u*3.14)),.012,.045,o.sash,1,[B.torso,1]]),8,{U:[0,0,1],V:[.7,.7,0],flip:1});
  /* head, at its own scale */
  const HS=d.hs,hx=0,hy0=L+d.hy,cy=hy0+hc*HS;const kk={v:k.v,tri:k.tri};let fc;{const oldOff=k.off;/* the head is built full size, then scaled about its joint by the head group */fc=ppHead(k,q,B,0,hy0+hc,0);}
  const pos=(gr,x,y,z)=>{gr.position.set(x,hc+y,z);hb.add(gr);};pos(jaw,0,-R*.08,-R*.1);[1,-1].forEach((s,i)=>{pos(eye[i],s*fc.ex,fc.ey,fc.ez);pos(lid[i],s*fc.ex,fc.ey,fc.ez);pos(brow[i],s*R*.32,R*.33,R*.7);});
  const bones=[J.hip,J.torso,hb,J.tw[0],J.tw[1],J.el[0],J.el[1],J.lg[0],J.lg[1],J.kn[0],J.kn[1],J.an[0]||J.kn[0],J.an[1]||J.kn[1],jaw,eye[0],eye[1],lid[0],lid[1],brow[0],brow[1]];
  g.updateMatrixWorld(true);const mesh=new THREE.SkinnedMesh(k.geo(),ppMat(false));mesh.bind(new THREE.Skeleton(bones.map(b=>b),bones.map(b=>new THREE.Matrix4().copy(b.matrixWorld).invert())),new THREE.Matrix4());mesh.geometry.boundingSphere=new THREE.Sphere(new V3(0,(L+T)*.6,0),(L+T+R*2)*.95);mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);
  /* the smaller head: scale the joint after binding so hats on it shrink too */hb.scale.setScalar(HS);if(d.hdrop)hb.position.y-=d.hdrop;
  const A={g,o,mesh,kid,fem,jaw,eye,lid,brow,head:hb,torso:J.torso,R,n:num,seen:-9,bl:0,nb:1+Math.random()*3,gz:[0,0],gt:[0,0],ng:0,op:0,sm:0,lidR:kid?-.34:fem?-.3:-.2};mesh.onBeforeRender=()=>{A.seen=PP.t;};PP.all.push(A);g.userData.pp=A;return A;}
/* old-style add-ons (hats, wings, helmets): baked parts on a joint */
function ppExtra(par,put,mat){dcGeo();const b=[];put(b,DCG);if(!b.length)return null;const m=dcMesh(b,mat,par);m.castShadow=true;return m;}
function ppHats(b,G,o,hy,R){const P=dcPut,hat=o.hat,X=.88;
  if(hat==='tiara')for(let i=-2;i<=2;i++)P(b,G.cone,o.hatC||'#e9eef7',i*R*.22,hy+R*(1.16-Math.abs(i)*.09),R*(.5-Math.abs(i)*.07),R*.09,R*(.42-Math.abs(i)*.09),R*.09);
  if(hat==='band')P(b,G.tor,o.hatC,0,hy+R*.42,-R*.02,R*.96,R*1.08,R*1.25,Math.PI/2-.42,0,0);
  if(o.shades){[-1,1].forEach(k=>P(b,G.box,'#16161c',k*R*.33,hy+R*.1,R*.93,R*.46,R*.28,.02,0,k*.25,0));P(b,G.box,'#16161c',0,hy+R*.18,R*.95,R*.36,R*.05,.02);}
  if(hat==='shako'){P(b,G.cyl,'#17171c',0,hy+R*1.45,0,R*.82,R*1.3,R*.86);P(b,G.cyl,'#e2b53a',0,hy+R*.95,0,R*.86,R*.2,R*.9);P(b,G.sph,o.plume||'#e23d3d',0,hy+R*2.25,0,R*.3,R*.42,R*.3);P(b,G.cyl,'#17171c',0,hy+R*.84,R*.5,R*.7,.02,R*.6);}
  if(hat==='crown'){P(b,dcTp(1,.82),'#f2c230',0,hy+R*1.1,0,R*.66,R*.42,R*.66);for(let i=0;i<6;i++){const a=i/6*6.2832;P(b,G.cone,'#f2c230',Math.sin(a)*R*.58,hy+R*1.5,Math.cos(a)*R*.58,R*.16,R*.4,R*.16);P(b,G.sphL,i%2?'#e23d3d':'#39b6ff',Math.sin(a)*R*.58,hy+R*1.74,Math.cos(a)*R*.58,R*.09,R*.09,R*.09);}}
  if(hat==='top'){P(b,G.cyl,'#1b1b22',0,hy+R*.92,0,R*1.15,.03,R*1.15);P(b,G.cyl,'#1b1b22',0,hy+R*1.45,0,R*.78,R*1.05,R*.82);P(b,G.cyl,'#8a3aa8',0,hy+R*1.02,0,R*.8,R*.18,R*.84);}
  if(hat==='pill'){P(b,G.cyl,'#b3261f',0,hy+R*1.05,0,R*.74,R*.42,R*.74);P(b,G.cyl,'#e2b53a',0,hy+R*.88,0,R*.77,R*.1,R*.77);}
  if(hat==='bow'){[-1,1].forEach(k=>P(b,G.sph,o.hatC||'#ff7fae',k*R*.32,hy+R*1.12,-R*.1,R*.32,R*.2,R*.13,0,0,k*.5));P(b,G.sphL,o.hatC||'#ff7fae',0,hy+R*1.1,-R*.1,R*.13,R*.13,R*.13);}
  if(hat==='petal')for(let i=0;i<6;i++){const a=i/6*6.2832;P(b,G.sph,o.hatC||'#ff7fae',Math.sin(a)*R*.62,hy+R*.98,Math.cos(a)*R*.66-R*.05,R*.32,R*.1,R*.32);}
  if(o.cap){P(b,G.cap,o.cap,0,hy+R*.2,-R*.03,R*.95,R*1.04,R*1.12,-.2,0,0);P(b,G.cyl,o.capB||o.cap,0,hy+R*.36,R*.98,R*.62,.016,R*.56,-.1,0,0);P(b,G.sphL,o.capB||o.cap,0,hy+R*1.22,-R*.15,R*.1,R*.06,R*.1);}
  if(o.helm){P(b,G.cap,o.helm,0,hy+R*.16,-R*.04,R*1.06,R*1.14,R*1.2,-.2,0,0);P(b,G.cyl,o.helm,0,hy+R*.32,R*1.0,R*.56,.018,R*.42,-.12,0,0);P(b,G.sph,o.helm,R*.86,hy-R*.12,0,R*.24,R*.46,R*.46);}
  if(o.mask){P(b,G.cap,o.mask,0,hy+R*.14,-R*.03,R*1.04,R*1.12,R*1.18,-.2,0,0);for(let i=0;i<3;i++)P(b,G.box,'#2a2a30',0,hy-R*(.45-i*.3),R*1.12,R*1.1,.018,.018);P(b,G.box,'#2a2a30',0,hy-R*.1,R*1.13,.018,R*1.1,.018);}}

/* ---------- the three old figure makers, with the same joints and the new body ---------- */
dcFig=function(o){dcGeo();const L=o.L,T=o.T,R=o.R,A=o.A,W=o.W,lr=o.lr,ar=o.ar,fh=o.fh||.05,fl=o.fl||L*.2,A1=A*.5,A2=A*.46,L1=(L-fh)/2,mk=(p,x,y,z)=>{const q=new THREE.Group();q.position.set(x,y,z);p.add(q);return q;};
  const g=new THREE.Group(),hip=mk(g,0,L,0),torso=mk(hip,0,0,0),head=mk(torso,0,T+.05,0);
  const F={g,hip,torso,head,o,L,T,R,A,W,fh,fl,L1,A1,A2,sh:[],tw:[],el:[],lg:[],kn:[],an:[],kid:!!o.kid,cur:new Float32Array(DCN),tgt:new Float32Array(DCN),pa:new Float32Array(DCN),pb:new Float32Array(DCN),pw:new Float32Array(DCN),
    mv:'idle',mb:0,mt:-9,px:0,pz:0,yaw:0,yawT:0,face:0,rt:null,rt0:0,rtD:1,dist:0,wk:0,frozen:false,jh:o.kid?.2:.26,stride:o.kid?.5:.95,clapAz:2.2,tendu:.5};
  [0,1].forEach(s=>{const sg=s?-1:1,sh=mk(torso,sg*W*.98,T-.055,0),tw=mk(sh,0,0,0),el=mk(tw,0,-A1,0),lg=mk(hip,sg*W*.45,0,0),kn=mk(lg,0,-L1,0),an=mk(kn,0,-L1,0);F.sh.push(sh);F.tw.push(tw);F.el.push(el);F.lg.push(lg);F.kn.push(kn);F.an.push(an);});
  F.pp=ppDress(g,{hip,torso,head,tw:F.tw,el:F.el,lg:F.lg,kn:F.kn,an:F.an},{L,T,R,W,ar,lr,fh,fl,L1,A1,A2,sx:W*.98,sy:T-.055,lx:W*.45,ny:T+.05,hy:T+.05,hc:R*.95,hs:o.kid?.86:.82,fz:0,ank:.01},o);F.pp.F=F;
  ppExtra(head,(b,G)=>ppHats(b,G,o,R*.95,R));
  ppExtra(torso,(b,G)=>{if(o.bolt){dcPut(b,G.box,o.bolt,-.03,T*.62,W*.69,.05,.12,.02,0,0,.5);dcPut(b,G.box,o.bolt,.03,T*.42,W*.66,.05,.12,.02,0,0,.5);dcPut(b,G.box,o.bolt,0,T*.52,W*.68,.09,.035,.02);}
    if(o.wings)[-1,1].forEach(k=>{dcPut(b,G.sph,o.wings,k*W*.78,T*.66,-W*.86,.21,.3,.016,0,k*.35,k*.55);dcPut(b,G.sph,o.wings,k*W*.62,T*.26,-W*.82,.12,.17,.014,0,k*.3,-k*.5);});});
  F.sole=[new V3(0,-fh,-fl*.13),new V3(0,-fh*.95,fl*.82),new V3(0,-fh*.6,fl*.85)];F.hand=new V3(0,-A2-ar*.5,0);return F;};
/* theatre, cinema and concert people. Mice keep their old bodies: they are costumes */
if(typeof nutFig==='function'){const old=nutFig;nutFig=function(o){if(o.mouse)return old(o);nutGeo();const L=o.L||.9,T=o.T||.5,R=o.R||.135,A=o.A||.58,W=o.W||.2,lr=o.lr||.062,ar=o.ar||.04,mk=(p,x,y,z)=>{const q=new THREE.Group();q.position.set(x,y,z);p.add(q);return q;},g=new THREE.Group(),torso=mk(g,0,L,0),hy=T+.05+R*.92,head=mk(torso,0,hy,0),D={g,torso,head:o.headSep?head:null,L,T,A,W,R,o},P=o.bare?{sleeve:'bare'}:{sleeve:'long',sleeveC:o.sleeve||o.top},oo=Object.assign({},o,P,{kid:o.kid||L<.6});
    const tw=[],el=[],lg=[],kn=[];[1,-1].forEach(sg=>{const a=mk(torso,sg*W*.94,T-.05,0),e=mk(a,0,-A*.52,0),l=mk(g,sg*W*.42,L,0),k=mk(l,0,-L/2,0);tw.push(a);el.push(e);lg.push(l);kn.push(k);if(sg>0){D.aP=a;D.lP=l;D.kP=k;}else{D.aM=a;D.lM=l;D.kM=k;}
      ppExtra(e,(b,G)=>{if(o.puff)dcPut(b,G.sph,o.top,0,A*.5,0,ar*1.9,ar*1.7,ar*1.9);if(o.baton&&sg>0)dcPut(b,G.cyl,'#ffffff',0,-A*.48-.03,.2,.008,.42,.008,Math.PI/2,0,0);});});
    /* a soft bend in the elbow so straight-armed dancers look relaxed */D.els=el;
    D.pp=ppDress(g,{hip:g,torso,head,tw,el,lg,kn,an:[]},{L,T,R,W,ar,lr,fh:.065,fl:lr*3.7,L1:L/2-.0325,A1:A*.52,A2:A*.44,sx:W*.94,sy:T-.05,lx:W*.42,ny:T+.04,hy,hc:0,hs:oo.kid?.86:.82,hdrop:R*.17,fz:0,ank:.01},oo);D.pp.F=D;ppExtra(head,(b,G)=>ppHats(b,G,o,0,R));el.forEach(e=>e.rotation.x=-.16);return D;};}
if(typeof bbFig==='function'){const old=bbFig;bbFig=function(o){if(o.lob)return old(o);bbGeo();const L=o.L||.92,T=o.T||.55,R=o.R||.13,A=o.A||.62,W=o.W||.2,lr=o.lr||.066,ar=o.ar||.043,a1=A*.5,a2=A*.5,mk=(p,x,y,z)=>{const q=new THREE.Group();q.position.set(x,y,z);p.add(q);return q;},g=new THREE.Group(),torso=mk(g,0,L,0),hy=T+.05+R*.92,head=mk(torso,0,hy,0),D={g,torso,head:o.headSep?head:null,L,T,A,a1,a2,W,R,o,hy},tw=[],el=[],lg=[],kn=[],shC=o.sleeve||o.top;
    [1,-1].forEach(sg=>{const a=mk(torso,sg*W*.94,T-.06,0),e=mk(a,0,-a1,0),l=mk(g,sg*W*.42,L,0),k=mk(l,0,-L/2,0);tw.push(a);el.push(e);lg.push(l);kn.push(k);if(sg>0){D.aP=a;D.eP=e;D.lP=l;D.kP=k;}else{D.aM=a;D.eM=e;D.lM=l;D.kM=k;}
      ppExtra(e,(b,G)=>{if(sg>0&&o.mitt){const mc=o.mitt;dcPut(b,G.sph,mc,0,-a2-.07,.035,ar*2.5,ar*3.1,ar*1.25);dcPut(b,G.sph,mc,ar*1.6,-a2-.02,.04,ar*.9,ar*1.6,ar*.7,0,0,.5);dcPut(b,G.box,'#5a3a1c',0,-a2-.07,.088,ar*2.6,.01,.012);}});
      ppExtra(k,(b,G)=>{if(o.shin)dcPut(b,G.box,o.shin,0,-(L/2-.04)*.5,lr*1.1,lr*1.8,(L/2-.04)*.95,.04);});});
    const oo=Object.assign({},o,{sleeve:o.arm&&o.arm===shC?'long':'tee',sleeveC:shC,sleeveLen:.62,kid:o.kid||L<.6,arm:o.arm===shC?undefined:o.arm});
    D.pp=ppDress(g,{hip:g,torso,head,tw,el,lg,kn,an:[]},{L,T,R,W,ar,lr,fh:.065,fl:lr*3.7,L1:L/2-.0325,A1:a1,A2:a2*.94,sx:W*.94,sy:T-.06,lx:W*.42,ny:T+.04,hy,hc:0,hs:oo.kid?.86:.82,hdrop:R*.17,fz:0,ank:.01},oo);D.pp.F=D;
    ppExtra(head,(b,G)=>ppHats(b,G,o,0,R));ppExtra(torso,(b,G)=>{if(o.num)dcPut(b,G.box,o.num,0,T*.55,-W*.66,W*.5,T*.42,.012);if(o.gear)dcPut(b,G.box,o.gear,0,T*.55,W*.68,W*1.25,T*.82,.07);if(o.apron)dcPut(b,G.box,o.apron,0,-.05,W*.7,W*1.3,T*.75,.03);});
    D.J=[D.aP,D.aM,D.eP,D.eM,D.lP,D.lM,D.kP,D.kM,g,torso];if(D.head)D.J.push(head);D.sq=new Float32Array(D.J.length*4);D.sp=new Float32Array(3);D.svOk=false;return D;};}

/* ---------- movement: a walk with weight in it, and bodies that are never quite still ---------- */
DCPOSE.walk=function(o,b,F){dcRest(o);const ph=F.dist/F.stride*6.2832,s=Math.sin(ph),c=Math.cos(ph),a=F.wa,k=a/.42,leg=(sd,s2,c2)=>{/* the thigh swings, the knee folds as the foot passes under, the heel lands first */const fold=Math.max(0,c2)*.95+Math.max(0,-s2)*.18,land=Math.max(0,s2)*Math.max(0,-c2+.35);dcLeg(o,sd,s2*a*(s2>0?1:.82)+.05*k,0,(fold*a*1.75+.09*k),-(.42*land-.55*Math.max(0,-s2)*Math.max(0,-c2+.2))*k*.6);};
  leg(0,s,c);leg(1,-s,-c);dcArm(o,0,.1,0,.28+.2*Math.max(0,-s)*k,0,-s*a*.8);dcArm(o,1,.1,0,.28+.2*Math.max(0,s)*k,0,s*a*.8);
  o[DCTX]=.05*k;o[DCTY]=-s*.09*k;o[DCHY]=s*.07*k;o[DCTZ]=c*.025*k;o[DCHZ]=-c*.02*k;o[DCHX]=-.02*k+.018*Math.cos(ph*2)*k;};
{const ap=dcApply,q=new Float32Array(DCN);dcApply=function(F,c){const P=F.pp;if(!P||F.pa===c){ap(F,c);return;}q.set(c);const t=PP.t+P.n*1.7,still=1-F.wk;q[DCTX]+=Math.sin(t*1.45)*.011;q[DCTZ]+=Math.sin(t*.43)*.014*still;q[DCHX]+=Math.sin(t*.61+1)*.022+(P.nod||0);q[DCHY]+=Math.sin(t*.37)*.05*still+(P.gz[0]*.22);q[DCHZ]+=Math.sin(t*.29+2)*.028*still;q[DCAP]+=Math.sin(t*1.45)*.012;q[DCAM]+=Math.sin(t*1.45)*.012;ap(F,q);};}

/* ---------- faces: once a frame, for everybody who was on screen ---------- */
const _ppV=new V3(),_ppU=new V3();
function ppSpeaker(L){const v=RV.src&&RV.who;if(!v)return null;const fam=mode==='dance'||mode==='climb'?'t':'';let b=null;for(const A of L){const ok=v==='g'?A.kid&&A.o.hs==='pig':v==='m'?!A.kid&&A.fem:v==='d'?!A.kid&&!A.fem:v==='t'&&fam?!A.kid&&A.fem:false;if(ok&&(!b||A.n<b.n))b=A;}return b;}
function ppLoud(){const a=RV.an;if(!a||!RV.src)return 0;if(!PP.buf)PP.buf=new Uint8Array(a.fftSize);a.getByteTimeDomainData(PP.buf);let s=0;for(let i=0;i<PP.buf.length;i+=4){const d=(PP.buf[i]-128)/128;s+=d*d;}return Math.min(1,Math.sqrt(s/(PP.buf.length/4))*5.5);}
function ppLife(dt){PP.t+=dt;const L=PP.all.filter(A=>PP.t-A.seen<.3);if(!L.length)return;const sp=ppSpeaker(L),lo=sp?ppLoud():0;for(const A of L){
    /* blink */A.nb-=dt;if(A.nb<0){A.bl=.17;A.nb=1.6+Math.random()*4;}A.bl=Math.max(0,A.bl-dt);const cl=A.shut?1:A.bl>0?Math.sin(A.bl/.17*Math.PI):0;
    /* where to look: whoever is talking, now and then the camera, otherwise small glances */A.ng-=dt;if(A.ng<0){A.ng=.7+Math.random()*2.4;const r=Math.random(),tg=sp&&sp!==A&&r<.65?sp:r>.86?cam:null;if(tg){(tg===cam?_ppV.copy(cam.position):tg.head.getWorldPosition(_ppV));A.head.worldToLocal(_ppV);const d=Math.hypot(_ppV.x,_ppV.z)||1;A.gt=_ppV.z>-.2*d?[clamp(Math.atan2(_ppV.x,Math.max(.01,_ppV.z)),-.75,.75),clamp(Math.atan2(_ppV.y-A.R,d),-.4,.4)]:[0,0];}else A.gt=[(Math.random()-.5)*.55,(Math.random()-.55)*.24];}
    const e=1-Math.exp(-dt*22);A.gz[0]+=(A.gt[0]-A.gz[0])*e;A.gz[1]+=(A.gt[1]-A.gz[1])*e;A.eye.forEach(q=>q.rotation.set(-A.gz[1],A.gz[0],0));A.lid.forEach(q=>q.rotation.x=A.lidR+(1.16-A.lidR)*cl-A.gz[1]*.5);
    /* mouth and brows */const talk=A===sp,op=A.sing?.35+.35*Math.abs(Math.sin(PP.t*5+A.n)):talk?lo:0;A.op+=(op-A.op)*(1-Math.exp(-dt*(op>A.op?34:16)));A.jaw.rotation.x=.015+A.op*(A.kid?.26:.22);A.nod=talk?Math.sin(PP.t*3.1)*.03+A.op*.03:0;const br=(talk?.35*Math.max(0,Math.sin(PP.t*1.7)):0)+(A.joy||0);A.brow.forEach((q,i)=>{q.position.y=A.browY||(A.browY=q.position.y);q.position.y=A.browY+A.R*.05*br;});}}
