'use strict';
/* =====================================================================
   ROCK CONCERT (mode 'concert'): a ticket to a rock show at TD Garden, the big
   arena that sits right on top of North Station. The band (The Rockin' Robins),
   their three songs, the stage and all the lettering are our own invention: no
   real band, song, team, logo or sponsor. Same contract as the theatre
   (theatre.js): everything on screen is a pure function of the story clock RK.t,
   so the skip button and re-entering are always clean. People are made with the
   theatre's figure builder (nutFig, nutPut, nutBake ...) so everyone in Travel
   Boston looks like one family.
   Learning: instruments by name and sound, quiet and LOUD, slow and fast, counting
   the beat, colours of the lights. Behaviour: headphones on, stay with your grown-up,
   dance in your spot.
   ===================================================================== */
const RK={on:false,built:false,t:0,ci:0,id:0,sec:-1,phones:1e9,tapT:-99,tapK:'',said:{},bonus:0,met:-1,mv:null,btn:'?',fin:false,capT:0,bus:null,mi:0,vi:0,duckT:-99,gv:-1,camb:false,lt:0,snap:true,cutAt:-1,shot:-1,rtT:0,big:'?',feat:'',scr:-1,clapAcc:0};
/* story clock (seconds): A outside, B inside the arena, D lights down, E band on, I instruments, S1..S3 songs, N encore, U lights up, Z stars */
const RKT={A:0,B:25,D:62,E:68,I:77,S1:110,S2:140,S3:174,N:208,U:229.8,Z:251.5};
const RKSKIP=[25,41.6,62,77,110,140,174,208,229.8,251.5];
const RKOX=600,RKSY=1.8,RKDY=2.25;              /* the street set lives at x+600; stage deck height; drum riser height */
const RKA=30,RKB=13,RKCR=8;                     /* the arena floor (rink): half length, half width, corner radius */
const RKRZ=15,RKRD=.85,RKRH=.42,RKKR=5;         /* lower bowl rows on the south side: row 1 front edge, depth, rise; our row */
const RKKX=-11.65,RKGX=-11.1,RKDX=-12.2,RKKZ=RKRZ+(RKKR-1)*RKRD+.5,RKWZ=RKRZ+(RKKR-1)*RKRD+.26,RKKY=RKRH*RKKR;  /* our seats, seat centre z, the line we shuffle along, row tread height */
const RKHS=.7,RKVOL=[1,.6,.35,.18],RKBASE=.75;  /* hand-holding distance; music volume steps; music level under the voice */
let rkW=null;
const RKG={};   /* shared low-poly shapes and materials for the crowds */
const rkV=new V3(),rkV2=new V3(),rkV3=new V3(),rkV4=new V3(),rkV5=new V3(),rkV6=new V3(),rkDm=new THREE.Object3D(),rkO={x:0,z:0,hx:0,hz:1},rkO2={x:0,z:0,hx:0,hz:1};
const rkL=(a,b,k)=>a+(b-a)*k;
function rkRowZ(k){return RKRZ+(k-1)*RKRD;}
function rkRowY(k){return RKRH*k;}
/* aisle stairs: two half-steps per row, each step softened over a few centimetres so feet follow */
function rkStairY(z){if(z<RKRZ-.2)return 0;const f=(z-RKRZ)/(RKRD/2)+1,n=Math.floor(f);return RKRH/2*clamp(n+ss(.8,1,f-n),0,28);}
/* the floor under a person by our seats: walkway, aisle half-steps, or the row itself */
function rkGround(x,z){if(z<RKRZ-.2)return 0;const ay=rkStairY(z);if(z<RKRZ)return ay;const k=clamp(Math.floor((z-RKRZ)/RKRD)+1,1,14),w=clamp(ss(-12.58,-12.5,x)+(1-ss(-13.98,-13.9,x)),0,1);return rkL(ay,rkRowY(k),w);}
/* the drummer's way onto the riser (a step, then the riser) */
function rkDrumY(z){return RKSY+.225*ss(-2.36,-2.3,z)+.225*ss(-1.96,-1.9,z);}
function rkSet(D,x,y,z,yaw){const g=D.g;g.visible=true;g.position.set(x,y,z);g.rotation.set(0,yaw,0);nutRest(D);}
function rkYawL(a,b,k){return a+nutWrap(b-a)*k;}
/* walking with a smooth start and stop: distance and speed at time t for L metres between t0 and t1 */
function rkProf(t,t0,t1,L,r){const T=t1-t0;r=Math.min(r||.8,T/2);const v=L/(T-r),u=t-t0;if(u<=0)return 0;if(u>=T)return L;const S=x=>x*x*x-x*x*x*x/2;
  if(u<r)return v*r*S(u/r);if(u>T-r)return L-v*r*S((T-u)/r);return v*(r/2+u-r);}
function rkProfV(t,t0,t1,L,r){const T=t1-t0;r=Math.min(r||.8,T/2);const v=L/(T-r),u=t-t0;if(u<=0||u>=T)return 0;if(u<r)return v*ss(0,1,u/r);if(u>T-r)return v*ss(0,1,(T-u)/r);return v;}
function rkBox(bag,col,x0,x1,y0,y1,z0,z1){nutPut(bag,NUTG.box,col,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,x1-x0,y1-y0,z1-z0);}
function rkL1(o){o.traverse(q=>q.layers.enable(1));return o;}

/* ---------- pictures painted once (our own designs) ---------- */
const RKFONT='"Baloo 2","Arial Black",Arial,sans-serif';
/* our band's mascot: a round robin with a little yellow guitar */
function rkRobin(c,cx,cy,s){c.save();c.translate(cx,cy);c.scale(s,s);c.lineJoin='round';
  c.fillStyle='#5a3418';c.beginPath();c.moveTo(-38,14);c.lineTo(-74,34);c.lineTo(-70,4);c.closePath();c.fill();
  c.fillStyle='#7a4a2a';c.beginPath();c.ellipse(0,10,46,40,0,0,7);c.fill();
  c.fillStyle='#ff6a3d';c.beginPath();c.ellipse(12,22,29,26,0,0,7);c.fill();
  c.fillStyle='#7a4a2a';c.beginPath();c.arc(16,-32,27,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(25,-38,9.5,0,7);c.fill();c.fillStyle='#111';c.beginPath();c.arc(27.5,-38,5,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(29,-40,1.7,0,7);c.fill();
  c.fillStyle='#ffb52e';c.beginPath();c.moveTo(39,-33);c.lineTo(60,-26);c.lineTo(39,-21);c.closePath();c.fill();
  c.strokeStyle='#ffb52e';c.lineWidth=5;c.beginPath();c.moveTo(-6,46);c.lineTo(-8,62);c.moveTo(12,46);c.lineTo(14,62);c.stroke();
  c.save();c.translate(10,24);c.rotate(-.55);c.fillStyle='#ffd23f';c.beginPath();c.ellipse(-6,0,17,13,0,0,7);c.fill();c.beginPath();c.ellipse(8,0,12,10,0,0,7);c.fill();c.fillStyle='#7a4a1a';c.fillRect(14,-3.5,38,7);c.fillStyle='#2a1c14';c.fillRect(50,-5,10,10);c.fillStyle='#2a1c14';c.beginPath();c.arc(-2,0,4,0,7);c.fill();c.restore();
  c.fillStyle='#5a3418';c.beginPath();c.ellipse(-14,8,22,13,.7,0,7);c.fill();c.restore();}
function rkNotes(c,w,h,n,seed,col){const r=nutRng(seed);c.fillStyle=col;for(let i=0;i<n;i++){const x=r()*w,y=r()*h,s=10+r()*14;c.beginPath();c.ellipse(x,y,s*.62,s*.46,-.4,0,7);c.fill();c.fillRect(x+s*.5,y-s*2.2,s*.18,s*2.2);}}
function rkLogoTex(){return cvs(1024,512,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1b1050');g.addColorStop(1,'#4a1a6a');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.save();c.translate(w*.3,h*.55);for(let i=0;i<24;i++){c.rotate(Math.PI/12);c.fillStyle=i%2?'rgba(255,210,63,.16)':'rgba(63,208,255,.12)';c.beginPath();c.moveTo(0,0);c.lineTo(900,-60);c.lineTo(900,60);c.closePath();c.fill();}c.restore();
  rkNotes(c,w,h,10,4,'rgba(255,255,255,.18)');rkRobin(c,w*.27,h*.56,2.3);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffd23f';c.font='800 70px '+RKFONT;c.fillText("THE ROCKIN'",w*.68,h*.38);c.fillStyle='#ff6a3d';c.font='800 120px '+RKFONT;c.fillText('ROBINS',w*.68,h*.62);});}
function rkCrowdTex(){return cvs(1024,128,(c,w,h)=>{c.clearRect(0,0,w,h);const r=nutRng(17),sk=['#f1c9a5','#e0ac85','#c68a5f','#8d5a3b','#f6d7bd'],hr=['#2a1c14','#4a2f1b','#8a5a2b','#c9a24a','#1a1a1e','#a8452c','#9a9aa2'],sh=['#d9362b','#3b6fb5','#ffd23f','#8a3aa8','#2fb5a8','#ff8a3a','#e9ecef','#44506a','#ff6fa5','#7a8ad0','#ffffff','#5a6a3a'];
  for(let i=0;i<12;i++){const x=i*w/12+w/24;c.fillStyle='#2d3040';rr(c,x-30,h-46,60,46,8);c.fill();if(r()<.12)continue;const s=.85+r()*.3;
    c.fillStyle=sh[(r()*sh.length)|0];rr(c,x-27*s,h-64*s,54*s,64*s,14*s);c.fill();c.fillStyle=sk[(r()*sk.length)|0];c.beginPath();c.arc(x+(r()-.5)*6,h-80*s,15*s,0,7);c.fill();
    c.fillStyle=hr[(r()*hr.length)|0];c.beginPath();c.arc(x,h-84*s,15.5*s,Math.PI*1.05,Math.PI*1.95);c.fill();}});}
function rkSuiteTex(){return cvs(512,128,(c,w,h)=>{c.fillStyle='#15141f';c.fillRect(0,0,w,h);const r=nutRng(23);for(let x=6;x<w;x+=64){c.fillStyle=r()<.55?'#ffcf7a':'#2a3a66';c.fillRect(x,30,52,50);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x+25,30,3,50);}c.fillStyle='#3a3948';c.fillRect(0,84,w,6);});}
function rkFloorTex(){return cvs(1024,512,(c,w,h)=>{c.clearRect(0,0,w,h);c.save();c.scale(w/60,h/26);c.translate(30,13);
  const rrm=(x,y,ww,hh,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+ww,y,x+ww,y+hh,r);c.arcTo(x+ww,y+hh,x,y+hh,r);c.arcTo(x,y+hh,x,y,r);c.arcTo(x,y,x+ww,y,r);c.closePath();};
  rrm(-30,-13,60,26,8);c.fillStyle='#2c2e37';c.fill();c.clip();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=.05;for(let x=-30;x<30;x+=2.4){c.beginPath();c.moveTo(x,-13);c.lineTo(x,13);c.stroke();}for(let z=-13;z<13;z+=1.2){c.beginPath();c.moveTo(-30,z);c.lineTo(30,z);c.stroke();}
  c.fillStyle='rgba(255,255,255,.04)';for(let x=-30;x<30;x+=4.8)c.fillRect(x,-13,2.4,26);
  /* one panel lifted at the far end: the ice underneath, with a painted line */
  c.fillStyle='#eaf4ff';c.fillRect(22.8,-2.4,4.8,4.8);c.fillStyle='#d9362b';c.fillRect(25.0,-2.4,.3,4.8);c.fillStyle='#3b6fb5';c.fillRect(22.8,-2.4,.3,4.8);c.strokeStyle='#14151a';c.lineWidth=.12;c.strokeRect(22.8,-2.4,4.8,4.8);c.restore();});}
function rkKeysTex(){return cvs(512,64,(c,w,h)=>{c.fillStyle='#f6f4ee';c.fillRect(0,0,w,h);c.fillStyle='#222';for(let i=0;i<=28;i++)c.fillRect(i*w/28,0,1.5,h);for(let i=0;i<28;i++){const n=i%7;if(n===2||n===6)continue;c.fillRect((i+.65)*w/28,0,w/28*.7,h*.6);}});}

/* ---------- sound: our own bus, so leaving silences everything at once; music sits well under the voice ---------- */
function rkBus(){if(!AC)return null;if(!RK.bus){RK.bus=AC.createGain();RK.bus.gain.value=RKBASE*RKVOL[RK.vi];RK.bus.connect(master);RK.gv=-1;}return RK.bus;}
function rkEnv(g,t,v,a,d){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+a+d);}
function rkOsc(type,f,t,dur,v,a,B,lp){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;rkEnv(g,t,v,a,dur);if(lp){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;o.connect(fl);fl.connect(g);}else o.connect(g);g.connect(B);o.start(t);o.stop(t+a+dur+.05);}
function rkNoise(t,dur,v,type,fr,q,B,a){if(!noiseBuf)return;const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=noiseBuf;f.type=type;f.frequency.value=fr;f.Q.value=q||.7;rkEnv(g,t,v,a||.002,dur);n.connect(f);f.connect(g);g.connect(B);n.start(t,Math.random()*1.5);n.stop(t+(a||.002)+dur+.05);}
function rkSweep(f0,f1,t,dur,v,B){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.5);rkEnv(g,t,v,.003,dur);o.connect(g);g.connect(B);o.start(t);o.stop(t+dur+.05);}
function rkF(n){const sem={C:0,D:2,E:4,F:5,G:7,A:9,B:11},sh=n[1]==='#'?1:n[1]==='b'?-1:0,oc=+n[n.length-1];return 440*Math.pow(2,(12*(oc+1)+sem[n[0]]+sh-69)/12);}
const RKCH={C:['C3','E4','G4','C5'],G:['G2','D4','G4','B4'],Am:['A2','E4','A4','C5'],F:['F2','F4','A4','C5'],Dm:['D3','D4','F4','A4'],Bb:['Bb2','D4','F4','Bb4'],Em:['E2','E4','G4','B4'],D:['D3','D4','F#4','A4']};
function rkPlay(e,w){const B=rkBus();if(!B)return;const t=AC.currentTime+w,v=e.v;
  switch(e.k){
    case 'K':rkSweep(118,46,t,.26,.32*v,B);rkNoise(t,.02,.04*v,'lowpass',2400,.7,B);break;
    case 'S':rkNoise(t,.13,.1*v,'bandpass',1900,.8,B);rkOsc('triangle',196,t,.07,.045*v,.002,B);break;
    case 'R':rkNoise(t,e.d||.08,.028*v,'highpass',7200,.7,B);break;
    case 'C':rkNoise(t,1.1,.045*v,'highpass',4600,.6,B);break;
    case 'T1':rkSweep(170,120,t,.26,.19*v,B);break;
    case 'T2':rkSweep(120,86,t,.3,.2*v,B);break;
    case 'X':rkOsc('square',1900,t,.03,.03,.001,B,4200);rkNoise(t,.03,.045,'highpass',3000,.7,B);break;
    case 'B':rkOsc('sawtooth',e.f,t,Math.max(.14,e.d),.1*v,.012,B,720);rkOsc('sine',e.f,t,Math.max(.14,e.d),.08*v,.012,B);break;
    case 'G':{const c=RKCH[e.c];for(let i=1;i<4;i++)rkOsc('sawtooth',rkF(c[i])*(1+(i-2)*.003),t+(i-1)*.016,e.d,.026*v,.006,B,1500);break;}
    case 'g':rkOsc('triangle',e.f,t,e.d,.05*v,.005,B,2200);rkOsc('sawtooth',e.f,t,e.d*.6,.01*v,.005,B,1300);break;
    case 'P':rkOsc('sine',e.f,t,e.d,.045*v,.008,B);rkOsc('sine',e.f*2,t,e.d*.45,.014*v,.004,B);break;
    case 'M':{const o=AC.createOscillator(),o2=AC.createOscillator(),lf=AC.createOscillator(),lg=AC.createGain(),g=AC.createGain(),g2=AC.createGain(),fl=AC.createBiquadFilter(),d=e.d,V=.07*v;
      o.type='triangle';o2.type='sine';o.frequency.value=e.f;o2.frequency.value=e.f*2;lf.frequency.value=5.4;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(e.f*.011,t+Math.min(.35,d*.6));
      lf.connect(lg);lg.connect(o.frequency);fl.type='lowpass';fl.frequency.value=2300;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(V,t+.045);g.gain.setValueAtTime(V,t+d*.82);g.gain.exponentialRampToValueAtTime(.0005,t+d+.14);
      g2.gain.value=.25;o.connect(fl);o2.connect(g2);g2.connect(fl);fl.connect(g);g.connect(B);[o,o2,lf].forEach(q=>{q.start(t);q.stop(t+d+.2);});break;}}}
function rkCheer(v){const B=rkBus();if(!B||(window.__warp||1)>2)return;const t=AC.currentTime;rkNoise(t,2.6,.055*v,'bandpass',1100,.45,B,.5);rkNoise(t+.2,2.0,.03*v,'bandpass',2400,.6,B,.4);for(let i=0;i<14;i++)rkNoise(t+Math.random()*1.8,.06,.04*v,'bandpass',1500+Math.random()*1500,.9,B);}
function rkClaps(n,v){const B=rkBus();if(!B||(window.__warp||1)>2)return;const t=AC.currentTime;for(let i=0;i<n;i++)rkNoise(t+i*.09+Math.random()*.02,.07,v-i*.02,'bandpass',1500+Math.random()*1400,.9,B);}
function rkChant(){const B=rkBus();if(!B||(window.__warp||1)>2)return;const t=AC.currentTime;[[2.5,.3],[2.95,.3],[3.55,.5]].forEach(q=>{rkNoise(t+q[0],q[1],.09,'bandpass',620,1.4,B,.04);rkOsc('sawtooth',185,t+q[0],q[1],.016,.04,B,900);});}
function rkPopSnd(){const B=rkBus();if(!B||(window.__warp||1)>2)return;const t=AC.currentTime;rkNoise(t,.35,.16,'lowpass',800,.7,B);rkNoise(t+.05,.8,.05,'highpass',5000,.7,B,.05);}

/* ---------- the music of the whole show, written out once (our own tunes) ---------- */
const RKEV=[];
function rkE(t,k,f,d,v,c){RKEV.push({t,k,f:f||0,d:d||0,v:v==null?1:v,c:c||''});}
function rkMel(t0,b,s,v){let t=t0;s.trim().split(/\s+/).forEach(q=>{if(q==='|')return;const p=q.split(':'),d=+p[1]*b;if(p[0]!=='R')rkE(t,'M',rkF(p[0]),d*.92,v||1);t+=d;});}
/* one song: one chord and one style per bar. Styles: i intro, f full, q quiet, L loud, x stop-time accents, e ending; a trailing F adds a tom fill */
function rkSong(t0,bpm,bars){const b=60/bpm;
  bars.forEach((q,i)=>{const ch=q[0],st=q[1][0],fill=q[1].indexOf('F')>0,T=t0+i*4*b,c=RKCH[ch],root=rkF(c[0]),prev=i>0?bars[i-1][1][0]:'',first=prev!==st,dyn=st==='q'?.34:st==='L'?1.05:.82;
    const hit=(q,k,v)=>rkE(T+q*b,k,0,0,v*dyn);
    if(st==='f'||st==='L'||st==='i'){for(let q4=0;q4<4;q4++){if(q4===0&&(first||st==='L'))hit(0,'C',1);if(q4===0||q4===2)hit(q4,'K',1);if(st!=='i'&&(q4===1||q4===3)&&!(fill&&q4===3))hit(q4,'S',1);
        for(let e=0;e<2;e++)if(!(q4===0&&e===0&&(first||st==='L'))&&!(fill&&q4===3))hit(q4+e*.5,'R',e?.6:.9);
        if(st!=='i'||i>0){for(let e=0;e<2;e++)rkE(T+(q4+e*.5)*b,'B',root,b*.45,dyn);}
        rkE(T+q4*b,'G',root,b*.9,dyn*(st==='L'?1.1:1),ch);
        if(st!=='i'&&(q4===1||q4===3))[c[1],c[2]].forEach(n=>rkE(T+(q4+.5)*b,'P',rkF(n)*2,b*.4,dyn*.8));}}
    if(st==='q'){hit(0,'K',.8);hit(2,'S',.6);for(let q4=0;q4<4;q4++)hit(q4,'R',.5);rkE(T,'B',root,b*1.9,dyn);rkE(T+2*b,'B',root,b*1.9,dyn);
      for(let e=0;e<8;e++)rkE(T+e*.5*b,'g',rkF(c[1+e%3]),b*.9,dyn);[c[1],c[2],c[3]].forEach(n=>rkE(T,'P',rkF(n),b*3.6,dyn*.7));}
    if(st==='x'){[0,2].forEach(q4=>{hit(q4,'K',1.1);hit(q4,'S',1);if(q4===0)hit(0,'C',1);rkE(T+q4*b,'B',root,b*.9,dyn);rkE(T+q4*b,'G',root,b*.9,dyn*1.1,ch);});}
    if(st==='e'){hit(0,'C',1.1);hit(0,'K',1.1);rkE(T,'B',root,b*3,dyn);rkE(T,'G',root,b*3,dyn*1.1,ch);[c[1],c[2],c[3]].forEach(n=>rkE(T,'P',rkF(n)*2,b*3,dyn*.7));}
    if(fill){hit(3,'T1',1);hit(3.25,'T1',1);hit(3.5,'T2',1);hit(3.75,'T2',1);}});}
/* song windows (for bobbing, crowd bounce and lights): start, end, beats per minute */
const RKSB=[[80.6,84.2,100],[87.8,91.2,109],[93.2,97,133],[99.4,102.2,150],[105.8,109,150],[114.07,136.8,116],[142,170.57,84],[176,205.1,140],[219.94,229.6,124]];
function rkBuildMusic(){if(RKEV.length)return;
  /* meet the instruments */
  [[80.6,'K'],[81.2,'K'],[81.9,'S'],[82.3,'S'],[82.7,'T1'],[82.9,'T1'],[83.1,'T2'],[83.3,'T2'],[83.8,'C'],[83.8,'K']].forEach(q=>rkE(q[0],q[1],0,0,1));
  ['C3','C3','G2','G2','A2','G2'].forEach((n,i)=>rkE(87.8+i*.55,'B',rkF(n),.5,1.1));
  ['C','C','G','G','Am','Am','F','C'].forEach((ch,i)=>rkE(93.2+i*.45,'G',rkF(RKCH[ch][0]),.42,1.1,ch));
  ['C5','E5','G5','C6','G5','E5','C5'].forEach((n,i)=>rkE(99.4+i*.3,'P',rkF(n),.5,1.2));['C4','E4','G4'].forEach(n=>rkE(101.6,'P',rkF(n),1.2,.9));
  rkMel(105.8,.4,'G4:1 A4:1 B4:1 C5:2 E5:1 D5:1 C5:2.5',1.1);
  /* song 1: "Hello, Boston!" (count-in, then intro, verse, chorus, ending) */
  for(let i=0;i<4;i++)rkE(112+i*60/116,'X');
  const b1=60/116,s1=114.07;rkSong(s1,116,[['C','i'],['G','i'],['C','f'],['G','f'],['Am','f'],['F','f'],['C','f'],['G','f'],['Am','f'],['F','fF'],['C','e']]);
  rkMel(s1+8*b1,b1,'E4:.5 G4:.5 C5:1 C5:.5 B4:.5 G4:1 | D4:.5 G4:.5 B4:1 B4:.5 A4:.5 G4:1 | C5:.5 C5:.5 E5:1 D5:.5 C5:.5 A4:1 | A4:.5 C5:.5 F5:1 E5:.5 D5:.5 C5:1');
  rkMel(s1+24*b1,b1,'G4:1 E5:1 E5:1 R:1 | D5:.5 D5:.5 D5:.5 B4:.5 G4:2 | A4:1 C5:1 E5:1 R:1 | F5:.5 E5:.5 D5:.5 C5:.5 D5:2 | C5:3');
  /* song 2: the slow glow-stick song, quiet, then LOUD, then quiet */
  const b2=60/84,s2=142;rkSong(s2,84,[['F','q'],['C','q'],['Dm','q'],['Bb','q'],['F','L'],['C','L'],['Dm','L'],['Bb','L'],['C','q'],['F','e']]);
  const m2='C5:2 A4:1 F4:1 | G4:2 E4:1 C4:1 | D4:1 F4:1 A4:2 | Bb4:1 A4:1 G4:2';rkMel(s2,b2,m2,.75);rkMel(s2+16*b2,b2,m2,1.15);rkMel(s2+32*b2,b2,'E4:2 G4:2 | F4:4',.75);
  /* song 3: the fast stomping song */
  const b3=60/140,s3=176;rkSong(s3,140,[['G','iF'],['G','f'],['C','f'],['D','f'],['G','f'],['G','x'],['C','x'],['D','f'],['G','f'],['Em','f'],['C','f'],['D','f'],['G','f'],['G','x'],['C','x'],['D','fF'],['G','e']]);
  const mA='B4:.5 B4:.5 D5:1 B4:.5 G4:.5 A4:1 | C5:.5 C5:.5 E5:1 D5:.5 C5:.5 B4:1 | A4:.5 A4:.5 D5:1 C5:.5 A4:.5 F#4:1 | G4:1 B4:1 G4:1 R:1',mB='G5:1 R:1 G5:1 R:1 | E5:1 R:1 E5:1 R:1 | F#5:.5 E5:.5 D5:.5 C5:.5 B4:.5 A4:.5 F#4:1';
  rkMel(s3+4*b3,b3,mA);rkMel(s3+20*b3,b3,mB+' | G4:2 D5:2');rkMel(s3+36*b3,b3,mA);rkMel(s3+52*b3,b3,mB+' | G4:4');
  /* the encore: a short "Hello, Boston!" again */
  for(let i=0;i<4;i++)rkE(218+i*60/124,'X');
  const b4=60/124,s4=218+4*b4;rkSong(s4,124,[['C','f'],['G','f'],['Am','f'],['F','fF'],['C','e']]);rkMel(s4,b4,'G4:1 E5:1 E5:1 R:1 | D5:.5 D5:.5 D5:.5 B4:.5 G4:2 | A4:1 C5:1 E5:1 R:1 | F5:.5 E5:.5 D5:.5 C5:.5 D5:2 | C5:3');
  RKEV.sort((a,b)=>a.t-b.t);
  /* what each player's hands do, taken from the same notes (so sticks land on the drum as it sounds) */
  const tr=(f)=>{const a=RKEV.filter(f),o={t:new Float32Array(a.length),a:new Float32Array(a.length)};a.forEach((e,i)=>{o.t[i]=e.t;o.a[i]=e.k==='S'?0:e.k==='T1'?1:e.k==='T2'?2:e.k==='R'?3:e.k==='C'?4:e.f;});return o;};
  const ded=(o)=>{const t=[],a=[];for(let i=0;i<o.t.length;i++){if(t.length&&o.t[i]-t[t.length-1]<.03){continue;}t.push(o.t[i]);a.push(o.a[i]);}return {t:Float32Array.from(t),a:Float32Array.from(a)};};
  RK.trL=ded(tr(e=>e.k==='S'||e.k==='T1'||e.k==='C'));RK.trR=ded(tr(e=>e.k==='R'||e.k==='T2'));RK.trK=ded(tr(e=>e.k==='K'));RK.trX=ded(tr(e=>e.k==='X'));
  RK.trG=ded(tr(e=>e.k==='G'||e.k==='g'));RK.trB=ded(tr(e=>e.k==='B'));RK.trP=tr(e=>e.k==='P');RK.trM=tr(e=>e.k==='M');RK.trMd=Float32Array.from(RKEV.filter(e=>e.k==='M').map(e=>e.d));}
/* index of the last entry at or before t (-1 if none) */
function rkPrev(T,t){let lo=0,hi=T.length-1;if(hi<0||T[0]>t)return -1;while(lo<hi){const m=(lo+hi+1)>>1;if(T[m]<=t)lo=m;else hi=m-1;}return lo;}
/* how far a hand is lifted: 0 on a hit, back to 1 shortly after, and coming down just before the next hit */
function rkLift(tr,t,up,dn){const i=rkPrev(tr.t,t),tp=i>=0?tr.t[i]:-1e9,tn=i+1<tr.t.length?tr.t[i+1]:1e9;return {i,h:Math.min(1,(t-tp)/up)*Math.min(1,(tn-t)/dn),tp,tn};}
function rkSongAt(t){for(let i=0;i<RKSB.length;i++){const q=RKSB[i];if(t>=q[0]&&t<q[1])return q;}return null;}

/* ---------- 1. outside: North Station and the arena at night ---------- */
function rkBuildOut(S){const G=NUTG,g=new THREE.Group();g.position.x=RKOX;S.add(g);const L=[],H=[];
  const ft=cvs(1024,512,(c,w,h)=>{const X=m=>(m+26)/52*w,Y=m=>h-m/26*h;const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#232035');gr.addColorStop(1,'#3a3646');c.fillStyle=gr;c.fillRect(0,0,w,h);
    /* the big glass wall, lit from inside */
    const gw=c.createLinearGradient(0,Y(24),0,Y(8.6));gw.addColorStop(0,'#5a3f7a');gw.addColorStop(.55,'#d98a5a');gw.addColorStop(1,'#ffd08a');c.fillStyle=gw;c.fillRect(X(-22),Y(24),X(22)-X(-22),Y(8.6)-Y(24));
    c.strokeStyle='rgba(20,15,30,.55)';c.lineWidth=2;for(let x=-22;x<=22;x+=2.2){c.beginPath();c.moveTo(X(x),Y(24));c.lineTo(X(x),Y(8.6));c.stroke();}for(let y=8.6;y<=24;y+=2.2){c.beginPath();c.moveTo(X(-22),Y(y));c.lineTo(X(22),Y(y));c.stroke();}
    c.strokeStyle='rgba(60,40,50,.6)';c.lineWidth=6;[[-18,9.5,-8,17],[6,9.5,16,17]].forEach(q=>{c.beginPath();c.moveTo(X(q[0]),Y(q[1]));c.lineTo(X(q[2]),Y(q[3]));c.stroke();});
    const r=nutRng(31);for(let i=0;i<60;i++){const x=-21+r()*42,y=9+r()*8;c.fillStyle=['#3b2a4a','#4a2f3a','#2a3a5a'][i%3];c.fillRect(X(x),Y(y+.9),3,10);c.beginPath();c.arc(X(x)+1.5,Y(y+1.05),3,0,7);c.fill();}
    /* the name, in plain lit letters */
    c.fillStyle='#16131f';c.fillRect(X(-15),Y(23.4),X(15)-X(-15),Y(19.4)-Y(23.4));c.shadowColor='#ffffff';c.shadowBlur=18;c.fillStyle='#ffffff';c.font='800 64px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('TD GARDEN',w/2,Y(21.35));c.shadowBlur=0;
    /* the station level below */
    c.fillStyle='#2d2a36';c.fillRect(0,Y(8.6),w,Y(0)-Y(8.6));for(let y=1;y<8.6;y+=1.4){c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,Y(y),w,2);}
    c.fillStyle='#1b2a5c';c.fillRect(X(-11),Y(6.3),X(11)-X(-11),Y(4.6)-Y(6.3));c.fillStyle='#ffffff';c.font='800 34px Arial,sans-serif';c.fillText('NORTH STATION',w/2+18,Y(5.45));
    const tx=X(-7.9),ty=Y(5.45);c.fillStyle='#ffffff';rr(c,tx-16,ty-13,32,22,5);c.fill();c.fillStyle='#1b2a5c';c.fillRect(tx-11,ty-8,9,7);c.fillRect(tx+2,ty-8,9,7);c.beginPath();c.arc(tx-8,ty+12,3.4,0,7);c.arc(tx+8,ty+12,3.4,0,7);c.fill();
    [-5,0,5].forEach(x=>{c.fillStyle='#caa24a';c.fillRect(X(x-1.35),Y(3.35),X(x+1.35)-X(x-1.35),Y(0)-Y(3.35));});
    [-5,0,5].forEach(x=>c.clearRect(X(x-1.2),Y(3.2),X(x+1.2)-X(x-1.2),h-Y(3.2)+2));
    c.fillStyle='rgba(255,220,150,.85)';[-16,-11,11,16].forEach(x=>c.fillRect(X(x-1.6),Y(3.4),X(x+1.6)-X(x-1.6),Y(.6)-Y(3.4)));});
  const fm=new THREE.Mesh(new THREE.PlaneGeometry(52,26),new THREE.MeshBasicMaterial({map:ft,alphaTest:.5}));fm.position.set(0,13,0);g.add(fm);
  /* behind the doors: a warm lit hall seen through the openings */
  const vst=cvs(512,128,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ffe0a8');gr.addColorStop(1,'#d89a5a');c.fillStyle=gr;c.fillRect(0,0,w,h);c.fillStyle='#4a2a5a';c.fillRect(0,h*.78,w,h*.22);for(let x=20;x<w;x+=70){c.fillStyle='rgba(120,60,30,.3)';c.fillRect(x,0,10,h*.78);}});
  const vb=new THREE.Mesh(new THREE.PlaneGeometry(18,4),new THREE.MeshBasicMaterial({map:vst}));vb.position.set(0,2,-4.2);g.add(vb);
  rkBox(L,'#5a3a5a',-9,9,0,.02,-4.2,0);rkBox(L,'#2a2026',-9,9,3.9,4.0,-4.2,0);[-9,9].forEach(x=>rkBox(L,'#e8c48a',x-.05,x+.05,0,4,-4.2,0));
  /* sliding glass doors in the middle opening */
  const dm=new THREE.MeshBasicMaterial({color:C('#bfe4ff'),transparent:true,opacity:.32,depthWrite:false});const doors=[-1,1].map(sd=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1.2,3.15,.05),dm);m.position.set(sd*.6,1.58,-.08);g.add(m);return m;});
  /* canopy with down-lights, plaza, street, lamps, planters */
  rkBox(L,'#1d1b24',-14,14,3.55,3.8,0,2.2);for(let x=-13;x<=13.1;x+=2)nutPut(H,G.sphL,'#fff0c0',x,3.5,1.6,.12,.05,.12);
  rkBox(L,'#4a4c58',-40,40,-.2,0,0,9.2);rkBox(L,'#9a9cab',-40,40,-.18,.06,9.2,9.5);rkBox(L,'#1f2128',-40,40,-.3,-.05,9.5,30);for(let x=-38;x<40;x+=5)rkBox(L,'#d9d2a0',x,x+2.4,-.04,-.03,19.5,19.7);
  for(let x=-36;x<37;x+=3)nutPut(L,G.box,'#55586a',x,-.005,4.6,.04,.01,9);
  [-15,-5,5,15].forEach(x=>{nutPut(L,G.cyl,'#1d1f26',x,2.4,9.9,.08,4.8,.08);nutPut(L,G.box,'#1d1f26',x,4.82,9.9,.6,.08,.5);nutPut(H,G.sph,'#fff0c0',x,4.62,9.9,.22,.18,.22);});
  [-9.5,9.5].forEach(x=>{rkBox(L,'#3a3440',x-1,x+1,0,.55,7.2,8.4);nutPut(L,G.sph,'#2f6a4a',x,.75,7.8,.95,.5,.55);for(let k=0;k<8;k++)nutPut(H,G.sphL,['#ffd23f','#ff6fa5','#7fd4ff'][k%3],x-.8+k*.23,.95+Math.sin(k)*.12,7.8+Math.cos(k*2)*.3,.05,.05,.05);});
  /* the big sign on a pole: tonight's show */
  const mt=cvs(768,384,(c,w,h)=>{c.fillStyle='#120c2a';c.fillRect(0,0,w,h);rkNotes(c,w,h,8,9,'rgba(255,255,255,.14)');rkRobin(c,w*.2,h*.58,1.55);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#7fe8ff';c.font='800 60px '+RKFONT;c.fillText('TONIGHT',w*.64,h*.22);c.fillStyle='#ffd23f';c.font='800 62px '+RKFONT;c.fillText("THE ROCKIN'",w*.64,h*.5);c.fillStyle='#ff6a3d';c.font='800 92px '+RKFONT;c.fillText('ROBINS',w*.64,h*.77);});
  const ms=new THREE.Mesh(new THREE.PlaneGeometry(6,3),new THREE.MeshBasicMaterial({map:mt}));ms.position.set(13,7.2,4.86);g.add(ms);rkBox(L,'#17151d',9.8,16.2,5.5,8.9,4.3,4.84);nutPut(L,G.box,'#17151d',13,2.75,4.55,.6,5.5,.5);
  const b0=[],b1=[];let bi=0;const bulb=(x,y)=>nutPut((bi++%2)?b1:b0,G.sphL,'#ffffff',x,y,4.9,.07,.07,.07);for(let x=9.95;x<=16.06;x+=.34){bulb(x,5.62);bulb(x,8.78);}for(let y=5.96;y<8.6;y+=.34){bulb(9.95,y);bulb(16.05,y);}
  const bm0=new THREE.MeshBasicMaterial({vertexColors:true}),bm1=new THREE.MeshBasicMaterial({vertexColors:true});g.add(new THREE.Mesh(nutBake(b0),bm0));g.add(new THREE.Mesh(nutBake(b1),bm1));
  nutPut(H,G.sph,'#f3f1dc',-30,34,-60,2.6,2.6,.3);
  nutMesh(L,null,g);nutMesh(H,NUTG.glow,g);
  /* searchlights sweeping the sky from the roof */
  const sl=[-1,1].map(sd=>{const cg=new THREE.CylinderGeometry(.3,4.5,1,16,1,true);cg.translate(0,-.5,0);cg.rotateX(-Math.PI/2);const m=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({color:C('#bcd8ff'),transparent:true,opacity:.07,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.position.set(sd*18,26.2,-2);m.frustumCulled=false;g.add(m);return m;});
  /* people going in, bundled up, in all sorts of colours (no team colours) */
  const P=[],cols=[['#7a2f8a','#ffd23f','#e9ecef'],['#2fb5a8','#ff6fa5','#ffffff'],['#ff8a3a','#35506e','#ffd23f'],['#3b6fb5','#ffffff','#ff6a3d'],['#b0457a','#ffd23f','#7fd4ff'],['#44506a','#ff8a3a','#e9ecef'],['#ffd23f','#7a2f8a','#ffffff'],['#d9362b','#e9ecef','#3b6fb5']];
  cols.forEach((q,i)=>{const m=nutCoat(q[0],q[1],q[2],i%4===3?.62:1,i%2?'#c68a5f':'#f1c9a5');g.add(m);P.push(m);});
  /* their walks: along the plaza in one lane per side, in through a side door (the middle one is ours) */
  const R=[-1,1].map(sd=>nutRoute([[sd*24,2.3],[sd*5,2.3],[sd*5,-2.2]],.8));
  return {g,P,R,doors,bm0,bm1,sl};}

/* ---------- 2. the arena: bowl, floor, stage ---------- */
/* points round the bowl at offset d outside the rink edge, west to east along the south side, round the east end, back along the north side */
function rkRingPts(d){const a=RKA-RKCR,b=RKB-RKCR,r=RKCR+d,P=[],xs=[];for(let x=-a;x<a-.01;x+=2)xs.push(x);xs.push(-21.3,-17.6,-3,a);xs.sort((p,q)=>p-q);
  xs.forEach(x=>P.push([x,b+r,0,1]));for(let i=1;i<10;i++){const an=Math.PI/2*(1-i/10);P.push([a+Math.cos(an)*r,b+Math.sin(an)*r,Math.cos(an),Math.sin(an)]);}
  for(let z=b;z>-b-.01;z-=2)P.push([a+r,z,1,0]);for(let i=1;i<10;i++){const an=-Math.PI/2*i/10;P.push([a+Math.cos(an)*r,-b+Math.sin(an)*r,Math.cos(an),Math.sin(an)]);}
  xs.slice().reverse().forEach(x=>P.push([x,-(b+r),0,-1]));return P;}
function rkRowDef(k){if(k<=14)return {d:2+(k-1)*.85,dep:.85,y:.42*k,y0:k===1?0:.42*(k-1)};return {d:13.9+(k-15)*.8,dep:.8,y:10.08+.55*(k-14),y0:k===15?5.88:10.08+.55*(k-15)};}
function rkGeo(p,c,u){const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(c)G.setAttribute('color',new THREE.Float32BufferAttribute(c,3));if(u)G.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));G.computeBoundingSphere();return G;}
function rkBuildBowl(g,W){const bp=[],bc=[],cp=[],cu=[],sp=[],su=[],rp=[],ph=[],near=[];const r=nutRng(77);
  const quad=(A,a,b,c,d)=>{A.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2]);};
  const qcol=(col)=>{const c=C(col);for(let i=0;i<6;i++)bc.push(c.r,c.g,c.b);};
  const quv=(A,u0,u1,v0,v1)=>A.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1);
  const cut=(mx,mz,k)=>mx<-21.3||(k<=14&&mz>0&&mx<-3);
  for(let k=1;k<=28;k++){const R=rkRowDef(k),P=rkRingPts(R.d);let s=r()*20;
    for(let i=0;i<P.length-1;i++){const p=P[i],q=P[i+1],mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,len=Math.hypot(q[0]-p[0],q[1]-p[1]);if(cut(mx,mz,k)){s+=len;continue;}
      const o=(P,e)=>[P[0]+P[2]*e,P[1]+P[3]*e];const pi=o(p,0),qi=o(q,0),po=o(p,R.dep),qo=o(q,R.dep);
      quad(bp,[pi[0],R.y,pi[1]],[qi[0],R.y,qi[1]],[qo[0],R.y,qo[1]],[po[0],R.y,po[1]]);qcol(k%2?'#23252f':'#262833');
      if(k===15){quad(sp,[pi[0],R.y0,pi[1]],[qi[0],R.y0,qi[1]],[qi[0],R.y,qi[1]],[pi[0],R.y,pi[1]]);quv(su,s/8,(s+len)/8,0,1);const a=o(p,-.03),b=o(q,-.03);quad(rp,[a[0],9.95,a[1]],[b[0],9.95,b[1]],[b[0],10.5,b[1]],[a[0],10.5,a[1]]);}
      else{quad(bp,[pi[0],R.y0,pi[1]],[qi[0],R.y0,qi[1]],[qi[0],R.y,qi[1]],[pi[0],R.y,pi[1]]);qcol('#30333f');}
      const ca=o(p,.42),cb=o(q,.42);quad(cp,[ca[0],R.y+.1,ca[1]],[cb[0],R.y+.1,cb[1]],[cb[0],R.y+1.28,cb[1]],[ca[0],R.y+1.28,ca[1]]);quv(cu,s/6.6,(s+len)/6.6,0,1);
      const n=Math.floor(len*.5+r());for(let j=0;j<n;j++){const u=r(),e=.3+r()*.3;ph.push(p[0]+(q[0]-p[0])*u+p[2]*e,R.y+1.15+r()*.3,p[1]+(q[1]-p[1])*u+p[3]*e,0);}
      if(k===28){const a=o(p,R.dep),b=o(q,R.dep);quad(bp,[a[0],R.y,a[1]],[b[0],R.y,b[1]],[b[0],26.5,b[1]],[a[0],26.5,a[1]]);qcol('#141319');}
      s+=len;}}
  /* the rink boards round the floor (not across the stage end) */
  {const P=rkRingPts(0);for(let i=0;i<P.length-1;i++){const p=P[i],q=P[i+1];if((p[0]+q[0])/2<-19.2)continue;const a=[p[0],p[1]],b=[q[0],q[1]],a2=[p[0]+p[2]*.18,p[1]+p[3]*.18],b2=[q[0]+q[2]*.18,q[1]+q[3]*.18];
    quad(bp,[a[0],.22,a[1]],[b[0],.22,b[1]],[b[0],1.07,b[1]],[a[0],1.07,a[1]]);qcol('#dfe3ea');quad(bp,[a[0],0,a[1]],[b[0],0,b[1]],[b[0],.22,b[1]],[a[0],.22,a[1]]);qcol('#c9a63a');
    quad(bp,[a[0],1.07,a[1]],[b[0],1.07,b[1]],[b2[0],1.07,b2[1]],[a2[0],1.07,a2[1]]);qcol('#9a9eab');quad(bp,[a2[0],0,a2[1]],[b2[0],0,b2[1]],[b2[0],1.07,b2[1]],[a2[0],1.07,a2[1]]);qcol('#3a3d4a');}}
  W.bowlM=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});g.add(new THREE.Mesh(rkGeo(bp,bc),W.bowlM));
  const ct=rkCrowdTex();ct.wrapS=THREE.RepeatWrapping;W.crowdM=new THREE.MeshBasicMaterial({map:ct,alphaTest:.5,side:THREE.DoubleSide});g.add(new THREE.Mesh(rkGeo(cp,null,cu),W.crowdM));
  const st=rkSuiteTex();st.wrapS=THREE.RepeatWrapping;W.suiteM=new THREE.MeshBasicMaterial({map:st,side:THREE.DoubleSide});g.add(new THREE.Mesh(rkGeo(sp,null,su),W.suiteM));
  W.ribM=new THREE.MeshBasicMaterial({color:C('#3fd0ff'),side:THREE.DoubleSide});g.add(new THREE.Mesh(rkGeo(rp),W.ribM));
  /* the floor: concrete round the edge, the show cover over the rink (one panel lifted to show the ice) */
  const cf=new THREE.Mesh(new THREE.PlaneGeometry(130,110),new THREE.MeshStandardMaterial({color:C('#24252c'),roughness:.9}));cf.rotation.x=-Math.PI/2;cf.position.set(10,-.02,0);g.add(cf);
  W.floorM=new THREE.MeshStandardMaterial({map:rkFloorTex(),roughness:.75,alphaTest:.5});const fl=new THREE.Mesh(new THREE.PlaneGeometry(60,26),W.floorM);fl.rotation.x=-Math.PI/2;fl.position.y=.005;g.add(fl);
  /* masking drapes behind the stage end of the bowl; the south one has the tunnel we come in through */
  const dt=cvs(256,64,(c,w,h)=>{for(let x=0;x<w;x++){const k=.5+.5*Math.sin(x/w*6.2832*9);c.fillStyle='rgb('+(10+k*14|0)+','+(9+k*12|0)+','+(16+k*18|0)+')';c.fillRect(x,0,1,h);}});dt.wrapS=THREE.RepeatWrapping;dt.repeat.set(4,1);
  const drM=new THREE.MeshBasicMaterial({map:dt,side:THREE.DoubleSide});const dr=(z0,z1,y0,y1)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(z1-z0,y1-y0),drM);m.rotation.y=Math.PI/2;m.position.set(-21.3,(y0+y1)/2,(z0+z1)/2);g.add(m);};
  dr(15.05,42,0,26.5);dr(13.25,15.05,2.5,26.5);dr(-42,-13.25,0,26.5);
  {const L=[];rkBox(L,'#6a5440',-24.8,-21.32,2.48,2.55,13.2,15.1);rkBox(L,'#806650',-24.8,-21.32,0,2.5,15.08,15.14);rkBox(L,'#806650',-24.8,-21.32,0,2.5,13.16,13.22);rkBox(L,'#ffe2b0',-24.86,-24.8,0,2.5,13.2,15.1);rkBox(L,'#3a3438',-24.8,-21.32,0,.01,13.2,15.1);W.tun=nutMesh(L,NUTG.glow,g);
    const et=cvs(128,64,(c,w,h)=>{c.fillStyle='#1a0505';c.fillRect(0,0,w,h);c.fillStyle='#ff3a2a';c.font='800 44px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('EXIT',w/2,h/2+2);}),em=new THREE.Mesh(new THREE.PlaneGeometry(.9,.45),new THREE.MeshBasicMaterial({map:et}));em.rotation.y=Math.PI/2;em.position.set(-21.27,2.85,14.15);g.add(em);}
  /* roof, house lights, scoreboard */
  {const L=[],H=[];rkBox(L,'#0c0b12',-31,58,26.5,27,-42,42);for(let x=-16;x<50;x+=9)rkBox(L,'#24242e',x,x+.4,25.6,26.5,-40,40);for(let x=-14;x<50;x+=6)for(let z=-30;z<=30;z+=10)nutPut(H,NUTG.sphL,'#fff2d0',x,25.5,z,.35,.12,.35);
    nutMesh(L,RKG.basicV,g);W.houseM=new THREE.MeshBasicMaterial({vertexColors:true});g.add(new THREE.Mesh(nutBake(H),W.houseM));}
  {const sb=new THREE.Mesh(new THREE.BoxGeometry(6,3.4,6),[W.logoM2,W.logoM2,RKG.dark,RKG.dark,W.logoM2,W.logoM2]);sb.position.set(6,19.2,0);g.add(sb);const L=[];nutPut(L,NUTG.cyl,'#2a2a33',6,23,0,.08,7.5,.08);rkBox(L,'#1a1a22',3.4,8.6,17.3,17.5,-2.6,2.6);nutMesh(L,RKG.basicV,g);}
  return ph;}

/* our corner of the bowl, built properly: stairs, seats, people (the rest of the bowl is painted) */
function rkSeatXs(){const a=[];for(let x=-14.2;x>-21.1;x-=.55)a.push([x,-1]);for(let i=0;i<17;i++)a.push([RKDX+i*.55,i]);return a;}
function rkBuildNear(g,W,ph){const G=NUTG,L=[];
  for(let k=1;k<=14;k++){const z0=rkRowZ(k),z1=z0+RKRD,y=rkRowY(k);rkBox(L,k%2?'#23252f':'#262833',-21.3,-13.9,0,y,z0,z1);rkBox(L,k%2?'#23252f':'#262833',-12.5,-3,0,y,z0,z1);
    rkBox(L,'#2b2d38',-13.9,-12.5,0,y-.21,z0,z0+.425);rkBox(L,'#2b2d38',-13.9,-12.5,0,y,z0+.425,z1);rkBox(L,'#d9b23a',-13.88,-12.52,y-.215,y-.205,z0,z0+.06);rkBox(L,'#d9b23a',-13.88,-12.52,y-.005,y+.005,z0+.425,z0+.485);}
    W.nearMesh=nutMesh(L,W.bowlM,g);
  /* seats: one instanced arena chair (seat, back, two legs); empty ones next to ours fold up */
  const sb=[];rkBox(sb,'#3a3f52',-.23,.23,.41,.47,-.2,.22);nutPut(sb,G.box,'#3a3f52',0,.72,-.25,.46,.5,.05,-.12,0,0);rkBox(sb,'#22242c',-.27,-.23,0,.5,-.2,.2);rkBox(sb,'#22242c',.23,.27,0,.5,-.2,.2);
  const seats=[],ppl=[],r=nutRng(91),xs=rkSeatXs();
  for(let k=1;k<=14;k++)xs.forEach(q=>{const x=q[0],i=q[1],y=rkRowY(k),z=rkRowZ(k)+.5;if(k===RKKR&&i>=0&&i<=2)return;seats.push([x,y,z]);if((k===RKKR+1||k===RKKR-1)&&i>=0&&i<=2)return;if(r()<.88)ppl.push({x:x+(r()-.5)*.04,y,z,s:.9+r()*.15,ph:r()*6.28,kid:r()<.1});});
  const sm=new THREE.InstancedMesh(nutBake(sb),NUTG.lit,seats.length);seats.forEach((q,i)=>{rkDm.position.set(q[0],q[1],q[2]);rkDm.rotation.set(0,Math.PI,0);rkDm.scale.setScalar(1);rkDm.updateMatrix();sm.setMatrixAt(i,rkDm.matrix);});g.add(sm);
  /* our two seats, with seats that fold down when we sit */
  W.ourSeats=[RKKX,RKGX,RKDX].map(x=>{const s=new THREE.Group();s.position.set(x,RKKY,RKKZ);s.rotation.y=Math.PI;g.add(s);const b=[];nutPut(b,G.box,'#3a3f52',0,.72,-.25,.46,.5,.05,-.12,0,0);rkBox(b,'#22242c',-.27,-.23,0,.5,-.2,.2);rkBox(b,'#22242c',.23,.27,0,.5,-.2,.2);nutMesh(b,null,s);
    const pv=new THREE.Group();pv.position.set(0,.44,-.2);s.add(pv);const pb=[];rkBox(pb,'#3a3f52',-.23,.23,-.03,.03,0,.42);nutMesh(pb,null,pv);return pv;});
  /* the people sitting: bodies (shirt colours) and heads (skin, with hair) */
  const bb=[],RG=RKG;nutPut(bb,RG.tap,'#ffffff',0,.31,0,.19,.6,.14);nutPut(bb,RG.sph,'#ffffff',0,.6,0,.22,.09,.14);[-1,1].forEach(k=>{nutPut(bb,RG.cyl,'#4a5068',k*.09,.06,.2,.07,.42,.07,Math.PI/2,0,0);nutPut(bb,RG.cyl,'#4a5068',k*.09,-.17,.4,.062,.44,.062);nutPut(bb,RG.cyl,'#ffffff',k*.22,.36,.1,.05,.46,.05,-.55,0,k*.12);});
  const n=ppl.length,bm=new THREE.InstancedMesh(nutBake(bb),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),n),hm=new THREE.InstancedMesh(RG.head,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),n);
  const skins=['#f1c9a5','#e0ac85','#c68a5f','#8d5a3b','#f6d7bd'],shirts=['#d9362b','#3b6fb5','#ffd23f','#8a3aa8','#2fb5a8','#ff8a3a','#e9ecef','#44506a','#ff6fa5','#7a8ad0','#5a6a3a','#b0457a'],col=new THREE.Color();
  ppl.forEach((p,i)=>{const sy=p.kid?.72:p.s;p.sy=sy;rkDm.rotation.set(0,Math.PI+(r()-.5)*.4,0);rkDm.scale.setScalar(sy);rkDm.position.set(p.x,p.y+.47,p.z);rkDm.updateMatrix();bm.setMatrixAt(i,rkDm.matrix);rkDm.position.y=p.y+.47-.8*sy;rkDm.updateMatrix();hm.setMatrixAt(i,rkDm.matrix);
    bm.setColorAt(i,col.copy(C(shirts[(r()*shirts.length)|0])));hm.setColorAt(i,col.copy(C(skins[(r()*skins.length)|0])));if(r()<.45&&Math.hypot(p.x-RKKX,p.z-RKKZ)>4.5)ph.push(p.x+(r()-.5)*.3,p.y+1.6+r()*.25,p.z-.15,1);});
  [bm,hm].forEach(m=>{m.frustumCulled=false;g.add(m);});W.nb=bm;W.nh=hm;W.np=ppl;
  /* the row marker for counting, and the usher's flashlight beam */
  W.bar=new THREE.Mesh(new THREE.BoxGeometry(1.3,.12,.5),new THREE.MeshBasicMaterial({color:C('#ffe23f')}));g.add(W.bar);
  W.seatsN=seats.length;}

/* the floor crowd: standing people facing the stage, instanced (bodies + heads share one set of matrices) */
function rkBuildFloor(g,W,ph){const RG=RKG,r=nutRng(5),P=[];
  for(let x=-17.4;x<7.5;x+=1.0)for(let z=-11.6;z<=11.61;z+=1.05){if(r()<.1)continue;P.push({x:x+(r()-.5)*.28,z:z+(r()-.5)*.28,s:.86+r()*.2,ph:r()*6.28,yw:(r()-.5)*.6,glow:r()<.6,gc:(r()*5)|0});}
  const bb=[];[-1,1].forEach(k=>nutPut(bb,RG.cyl,'#4a5068',k*.09,.45,0,.075,.9,.075));nutPut(bb,RG.tap,'#ffffff',0,1.1,0,.2,.68,.14);nutPut(bb,RG.sph,'#ffffff',0,1.43,0,.23,.1,.14);
  [-1,1].forEach(k=>nutPut(bb,RG.cyl,'#ffffff',k*.25,1.13,0,.055,.58,.055,0,0,k*.1));
  const n=P.length,bm=new THREE.InstancedMesh(nutBake(bb),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),n),hm=new THREE.InstancedMesh(RG.head,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),n);
  const skins=['#f1c9a5','#e0ac85','#c68a5f','#8d5a3b','#f6d7bd'],shirts=['#d9362b','#3b6fb5','#ffd23f','#8a3aa8','#2fb5a8','#ff8a3a','#e9ecef','#44506a','#ff6fa5','#7a8ad0','#ffffff','#b0457a'],col=new THREE.Color();
  P.forEach((p,i)=>{rkDm.position.set(p.x,0,p.z);rkDm.rotation.set(0,-Math.PI/2+p.yw,0);rkDm.scale.setScalar(p.s);rkDm.updateMatrix();bm.setMatrixAt(i,rkDm.matrix);bm.setColorAt(i,col.copy(C(shirts[(r()*shirts.length)|0])));hm.setColorAt(i,col.copy(C(skins[(r()*skins.length)|0])));
    p.pi=-1;if(p.glow){p.pi=ph.length/4;ph.push(p.x+.05,1.95*p.s,p.z,2+p.gc);}});
  hm.instanceMatrix=bm.instanceMatrix;[bm,hm].forEach(m=>{m.frustumCulled=false;g.add(m);});
  /* hands in the air (claps, waves): the front part of the crowd */
  const F=P.filter(p=>p.x<-4),hh=new THREE.InstancedMesh(new THREE.SphereGeometry(.055,5,3),new THREE.MeshStandardMaterial({color:C('#e9bd98'),roughness:.8}),F.length*2);hh.frustumCulled=false;g.add(hh);
  rkDm.rotation.set(0,0,0);rkDm.scale.setScalar(1);rkDm.position.set(0,-5,0);rkDm.updateMatrix();for(let i=0;i<F.length*2;i++)hh.setMatrixAt(i,rkDm.matrix);
  W.fb=bm;W.fh=hm;W.fp=P;W.hands=hh;W.fH=F;}

/* the stage, the lights, the speakers, the screens, the instruments */
function rkBuildStage(g,W){const G=NUTG,L=[],H=[],B=[];
  /* deck, drum riser and its step, LED edge */
  rkBox(B,'#16151b',-30.6,-19,0,RKSY,-12,12);rkBox(B,'#1d1c24',-29,-25.4,RKSY,RKDY,-1.9,1.9);rkBox(B,'#1d1c24',-28.1,-26.8,RKSY,RKSY+.225,-2.3,-1.9);rkBox(H,'#3fd0ff',-19.02,-18.97,1.6,1.68,-12,12);rkBox(H,'#ff6a3d',-25.42,-25.37,RKDY-.07,RKDY-.03,-1.9,1.9);
  rkBox(L,'#0d0c12',-31.2,-30.6,0,26.5,-13.3,13.3);rkBox(L,'#101016',-30.62,-30.5,1.6,11.7,-9.3,9.3);
  /* truss with moving lights, hung on chains */
  [[-19.8,1],[-29,1]].forEach(q=>{rkBox(L,'#80858f',q[0]-.18,q[0]+.18,12.62,12.98,-11.2,11.2);});[-11,11].forEach(z=>rkBox(L,'#80858f',-29.2,-19.6,12.62,12.98,z-.18,z+.18));[[-19.8,-11],[-19.8,11],[-29,-11],[-29,11],[-24.4,0]].forEach(q=>nutPut(L,G.cyl,'#3a3a44',q[0],19.8,q[1],.03,13.6,.03));
  W.beamPos=[];[-19.8,-29].forEach(x=>[-7.5,-2.5,2.5,7.5].forEach(z=>{rkBox(L,'#1d1d24',x-.2,x+.2,12.2,12.6,z-.2,z+.2);nutPut(H,G.sphL,'#ffffff',x,12.12,z,.13,.06,.13);W.beamPos.push(new V3(x,12.1,z));}));
  /* speaker hangs and the giant side screens */
  [-1,1].forEach(sd=>{for(let i=0;i<7;i++)nutPut(L,G.box,'#121216',-19.4,11.3-i*.45,sd*10.9,.7,.42,1.2,0,0,-i*.04);rkBox(L,'#121216',-21.0,-19.8,6.2,6.6,sd*12.3-.1,sd*12.3+.1);});
  W.scr=[-1,1].map(sd=>{const fr=[];rkBox(fr,'#0b0b10',-3.85,3.85,-2.25,2.25,-.14,0);const fg=new THREE.Group();fg.position.set(-20.6,9.9,sd*12.4);fg.rotation.y=Math.PI/2+sd*.42;g.add(fg);nutMesh(fr,RKG.basicV,fg);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(7.4,4.16),W.logoM);m.position.z=.02;fg.add(m);nutPut(L,G.cyl,'#3a3a44',-20.6,18.5,sd*12.4,.03,13,.03);return m;});
  /* monitor wedges, amps, mic stand, confetti cannons, barricade */
  [-3.6,0,3.6].forEach(z=>nutPut(B,G.box,'#1a1a20',-19.65,RKSY+.17,z,.55,.34,.8,0,0,.45));
  rkBox(B,'#1a1a1e',-24.55,-24.05,RKSY,RKSY+1.0,-4.8,-4.0);rkBox(B,'#3a3a42',-24.06,-24.03,RKSY+.12,RKSY+.85,-4.75,-4.05);rkBox(B,'#d9b23a',-24.05,-24.02,RKSY+.9,RKSY+.96,-4.6,-4.2);
  rkBox(B,'#1a1a1e',-24.6,-24.0,RKSY,RKSY+1.4,4.0,4.8);rkBox(B,'#3a3a42',-24.01,-23.98,RKSY+.12,RKSY+1.25,4.05,4.75);rkBox(B,'#d9b23a',-24.0,-23.97,RKSY+1.3,RKSY+1.36,4.2,4.6);
  nutPut(B,G.cyl,'#2a2a30',-20.85,RKSY+.02,0,.18,.04,.18);nutPut(B,G.cyl,'#9aa0aa',-20.85,RKSY+.6,0,.014,1.2,.014);nutPut(B,G.sphL,'#2a2a30',-20.85,RKSY+1.21,0,.03,.03,.03);
  [-1,1].forEach(sd=>{nutPut(B,G.cyl,'#2a2a30',-19.55,RKSY+.35,sd*8.3,.16,.7,.16,0,0,-.35);nutPut(B,G.cyl,'#ffd23f',-19.43,RKSY+.67,sd*8.3,.165,.04,.165,0,0,-.35);});
  rkBox(L,'#5a5d68',-18.4,-18.25,0,1.15,-12.4,12.4);rkBox(L,'#80858f',-18.45,-18.2,1.15,1.22,-12.4,12.4);
  /* sound desk under a little roof in the middle of the floor */
  rkBox(L,'#1d1d24',9,13,0,.3,-2.1,2.1);rkBox(L,'#2a2a33',9.6,10.6,.3,1.25,-1.6,1.6);[[9.1,-2],[9.1,2],[12.9,-2],[12.9,2]].forEach(q=>nutPut(L,G.cyl,'#3a3a44',q[0],1.5,q[1],.04,2.4,.04));rkBox(L,'#121216',8.9,13.1,2.7,2.85,-2.2,2.2);
  for(let z=-1.4;z<=1.41;z+=.7)rkBox(H,z===0?'#3fd0ff':'#ffb14a',9.58,9.62,1.0,1.2,z-.25,z+.25);
  /* the keyboard on its stand */
  [-6.75,-5.65].forEach(z=>{nutPut(B,G.box,'#2a2a30',-25.21,RKSY+.46,z,.04,1.0,.04,0,0,.6);nutPut(B,G.box,'#2a2a30',-25.21,RKSY+.46,z,.04,1.0,.04,0,0,-.6);});rkBox(B,'#17171c',-25.44,-24.98,RKSY+.9,RKSY+.99,-6.88,-5.52);
  for(let i=0;i<20;i++){const n=i%7;if(n===2||n===6)continue;rkBox(B,'#111114',-25.4,-25.22,RKSY+1.0,RKSY+1.03,-6.82+i*.0645+.04,-6.82+i*.0645+.075);}
  /* the drum kit (red shells, gold cymbals) on the riser */
  const Y=RKDY,sh='#d9362b',cr='#c9ccd4',gd='#d9b23a';
  nutPut(B,G.cyl,'#2a2a30',-27.45,Y+.22,0,.04,.44,.04);nutPut(B,G.cyl,'#1a1a1e',-27.45,Y+.47,0,.16,.07,.16);
  nutPut(B,G.cyl,sh,-26.75,Y+.3,0,.3,.38,.3,0,0,Math.PI/2);nutPut(B,G.cyl,cr,-26.75,Y+.3,0,.31,.05,.31,0,0,Math.PI/2);
  nutPut(B,G.cyl,sh,-26.98,2.9,-.4,.18,.14,.18);nutPut(B,G.cyl,'#f4f1e6',-26.98,2.975,-.4,.175,.01,.175);nutPut(B,G.cyl,cr,-26.98,Y+.3,-.4,.012,.58,.012);
  nutPut(B,G.cyl,sh,-26.62,3.0,-.14,.13,.16,.13);nutPut(B,G.cyl,'#f4f1e6',-26.62,3.085,-.14,.125,.01,.125);nutPut(B,G.cyl,cr,-26.66,2.75,-.08,.012,.4,.012);
  nutPut(B,G.cyl,sh,-26.98,2.7,.5,.19,.3,.19);nutPut(B,G.cyl,'#f4f1e6',-26.98,2.855,.5,.185,.01,.185);[0,2.1,4.2].forEach(a=>nutPut(B,G.cyl,cr,-26.98+Math.cos(a)*.21,Y+.22,.5+Math.sin(a)*.21,.01,.44,.01));
  nutPut(B,G.cyl,gd,-26.72,3.18,.62,.25,.012,.25);nutPut(B,G.cyl,cr,-26.72,Y+.46,.62,.012,.92,.012);
  nutPut(B,G.cyl,gd,-26.5,3.38,-.5,.22,.012,.22);nutPut(B,G.cyl,cr,-26.5,Y+.56,-.5,.012,1.12,.012);
  nutPut(B,G.cyl,gd,-26.98,3.05,-.82,.17,.012,.17);nutPut(B,G.cyl,gd,-26.98,3.03,-.82,.17,.012,.17);nutPut(B,G.cyl,cr,-26.98,Y+.4,-.82,.012,.8,.012);
  [-1,1].forEach(k=>nutPut(B,G.box,'#3a3a44',-27.0,Y+.02,k*.12,.24,.03,.08));
  W.stageL=nutMesh(L,null,g);W.stageB=rkL1(nutMesh(B,null,g));W.stageH=nutMesh(H,NUTG.glow,g);rkL1(W.stageH);
  /* the kick drum's front head shows the robin */
  const kt=cvs(256,256,(c,w,h)=>{c.fillStyle='#fff6e8';c.beginPath();c.arc(w/2,h/2,w/2,0,7);c.fill();rkRobin(c,w*.52,h*.5,1.25);c.fillStyle='#d9362b';c.font='800 30px '+RKFONT;c.textAlign='center';c.fillText('ROBINS',w/2,h*.92);});
  const kh=new THREE.Mesh(new THREE.CircleGeometry(.29,24),new THREE.MeshBasicMaterial({map:kt,color:C('#c8c0b8')}));kh.rotation.y=Math.PI/2;kh.position.set(-26.555,RKDY+.3,0);g.add(kh);rkL1(kh);
  /* the LED wall (main camera), and a stand-in for it that only the screen camera sees (a screen never films itself) */
  W.wall=new THREE.Mesh(new THREE.PlaneGeometry(18.4,9.9),W.logoM);W.wall.rotation.y=Math.PI/2;W.wall.position.set(-30.48,6.65,0);g.add(W.wall);
  const px=new THREE.Mesh(new THREE.PlaneGeometry(18.4,9.9),W.logoM3);px.rotation.y=Math.PI/2;px.position.set(-30.48,6.65,0);px.layers.set(1);g.add(px);}

/* ---------- people ---------- */
function rkGuitar(bass){const G=NUTG,b=[],k=bass?1.2:1,body=bass?'#3b6fb5':'#d9362b';nutPut(b,G.sph,body,-.05*k,0,0,.2*k,.17*k,.045);nutPut(b,G.sph,body,.12*k,.02,0,.14*k,.12*k,.045);nutPut(b,G.sph,'#f4f1e6',.02,-.04,.034,.11*k,.08*k,.012);
  [-.06,.02].forEach(x=>rkBox(b,'#111114',x-.015,x+.015,-.035,.035,.04,.052));rkBox(b,'#c9ccd4',-.15,-.11,-.05,.05,.04,.052);nutPut(b,G.sphL,'#e9ecef',-.14,-.1,.05,.015,.015,.012);
  const nl=bass?.82:.62;nutPut(b,G.box,'#c08a4a',.2+nl/2,0,.02,nl,.055,.03);nutPut(b,G.box,'#3a2416',.2+nl/2,0,.037,nl-.02,.048,.006);nutPut(b,G.box,'#2a1c14',.24+nl,0,.02,.14,.08,.025);
  [-.018,-.006,.006,.018].forEach(y=>{if(bass&&Math.abs(y)<.01)return;nutPut(b,G.box,'#e9e9e9',(-.13+.2+nl)/2,y*(bass?1.3:1),.045,.33+nl,.003,.003);});
  return {bag:b,nl};}
function rkBuildBand(S,W){const G=NUTG,bg=new THREE.Group();S.add(bg);W.bandG=bg;W.figs=[];const add=(o)=>{const D=nutFig(o);bg.add(D.g);D.g.visible=false;W.figs.push(D);return D;};
  const B={};W.band=B;
  B.sing=add({L:.86,T:.46,R:.13,A:.56,W:.18,lr:.055,ar:.036,top:'#ff6a3d',b:'skirt',bot:'#2b2440',leg:'#2b2440',shoe:'#ffffff',hair:'#6a2e1a',hs:'long',headSep:1,cuff:'#ffd23f',skin:'#f1c9a5'});
  B.gtr=add({top:'#3b6fb5',leg:'#25304a',shoe:'#d9362b',hair:'#e0b040',hs:'tuft',smile:1,headSep:1,skin:'#c68a5f',belt:'#111111'});
  B.bass=add({L:.88,T:.48,top:'#8a3aa8',leg:'#2a2a3a',shoe:'#ffd23f',hair:'#1a1a1e',hs:'bun',smile:1,headSep:1,skin:'#8d5a3b',cuff:'#ffffff'});
  B.keys=add({top:'#1fb5b0',leg:'#2a2a3a',shoe:'#ff7fb5',hair:'#4a2f1b',hs:'long',smile:1,headSep:1,skin:'#e0ac85',btn:'#ffffff'});
  B.drum=add({top:'#f2c230',leg:'#2a2a3a',shoe:'#111111',hair:'#a8452c',hs:'tuft',smile:1,headSep:1,skin:'#f6d7bd'});
  {const hb=[],R=B.drum.R;nutPut(hb,G.cyl,'#d9362b',0,R*.42,0,R*1.03,R*.22,R*1.02,-.2,0,0);rkL1(nutMesh(hb,null,B.drum.head));}
  /* guitars on straps */
  [['gtr',0],['bass',1]].forEach(q=>{const D=B[q[0]],gu=rkGuitar(q[1]),gg=new THREE.Group();gg.position.set(-.05,q[1]?-.06:-.03,D.W*.74+.12);gg.rotation.z=.45;D.torso.add(gg);nutMesh(gu.bag,null,gg);D.gg=gg;D.nl=gu.nl;
    const sb=[];nutPut(sb,G.box,'#17171c',.02,D.T*.5,D.W*.74,.045,D.T*1.15,.012,0,0,-.62);nutMesh(sb,null,D.torso);});
  /* the singer's mouth (opens as she sings) and her microphone */
  {const D=B.sing,mb=[];nutPut(mb,G.sph,'#5a1a1a',0,0,0,1,1,1);D.mouth=nutMesh(mb,null,D.head);D.mouth.position.set(0,-D.R*.34,D.R*.92);D.mouth.scale.set(D.R*.26,D.R*.06,D.R*.07);
    const mi=[];nutPut(mi,G.cyl,'#1a1a1e',0,.07,0,.018,.16,.018);nutPut(mi,G.sph,'#9aa0aa',0,.17,0,.034,.04,.034);D.mic=new THREE.Group();nutMesh(mi,null,D.mic);D.aM.add(D.mic);}
  /* drumsticks */
  [B.drum.aP,B.drum.aM].forEach((a,i)=>{const sb=[];nutPut(sb,G.cyl,'#e8d2a0',0,0,0,.009,.42,.009);const s=new THREE.Group();s.position.set(0,-B.drum.A,0);a.add(s);const m=nutMesh(sb,null,s);m.position.set(0,-.25*.15,.97*.15);m.rotation.x=Math.atan2(.97,-.25);s.userData.tip=new V3(0,-.09,.35);if(i)B.drum.stR=s;else B.drum.stL=s;});
  rkL1(bg);
  /* the walk on from the wings (lanes chosen so nobody walks through an amp, a drum or each other) */
  W.bandWalk={drum:{R:nutRoute([[-27.45,-11.6],[-27.45,-.62]],0),t0:68,v:1.6},keys:{R:nutRoute([[-25.75,-11.6],[-25.75,-6.2]],0),t0:68.5,v:1.6},gtr:{R:nutRoute([[-23,-11.6],[-23,-3.6],[-22.4,-3.6]],.45),t0:68.9,v:1.6},bass:{R:nutRoute([[-23,11.6],[-23,3.6],[-22.4,3.6]],.45),t0:68.9,v:1.6},sing:{R:nutRoute([[-21.2,-11.6],[-21.2,-.9],[-21.45,0]],.5),t0:70.0,v:1.8}};
  for(const k in W.bandWalk){const q=W.bandWalk[k];q.t1=q.t0+q.R.L/q.v+.4;const n=q.R.X.length-1;q.ey=Math.atan2(q.R.X[n]-q.R.X[n-1],q.R.Z[n]-q.R.Z[n-1]);}}

/* each player's hand poses, found once by reaching for the real drum, string or key (a small search over the two shoulder angles) */
function rkIK(arm,tip,target,sg,wr){const P=arm.parent;let best=1e9,bx=0,bz=0,bw=0;
  const ev=(x,z,w)=>{arm.rotation.set(x,0,z);arm.updateMatrix();arm.matrixWorld.multiplyMatrices(P.matrixWorld,arm.matrix);if(wr){wr.rotation.x=w;wr.updateMatrix();wr.matrixWorld.multiplyMatrices(arm.matrixWorld,wr.matrix);rkV.copy(tip).applyMatrix4(wr.matrixWorld);}else rkV.copy(tip).applyMatrix4(arm.matrixWorld);return rkV.distanceToSquared(target);};
  const nw=wr?8:0;for(let i=0;i<=32;i++)for(let j=0;j<=24;j++)for(let k=0;k<=nw;k++){const x=-3.1+i*3.8/32,z=sg*(-1.1+j*2.8/24),w=wr?-.8+k*1.6/nw:0,d=ev(x,z,w);if(d<best){best=d;bx=x;bz=z;bw=w;}}
  let st=.06;const dirs=wr?[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]];
  for(let it=0;it<60&&st>.001;it++){let imp=false;dirs.forEach(q=>{const w=clamp(bw+q[2]*st,-.9,.9),d=ev(bx+q[0]*st,bz+q[1]*st,w);if(d<best){best=d;bx+=q[0]*st;bz+=q[1]*st;bw=w;imp=true;}});if(!imp)st*=.5;}
  arm.rotation.set(0,0,0);arm.updateMatrix();if(wr){wr.rotation.x=0;wr.updateMatrix();}return {x:bx,z:bz,w:bw,e:Math.sqrt(best)};}
function rkPlace(D,x,z,yaw,seat){rkSet(D,x,seat?1.86:RKSY,z,yaw);if(seat){D.lP.rotation.x=D.lM.rotation.x=-1.5;D.kP.rotation.x=D.kM.rotation.x=1.5;}D.g.updateMatrixWorld(true);}
function rkSolveBand(){const W=rkW,B=W.band,hand=new V3(),h=(D)=>hand.set(0,-D.A,0),P={};W.pose=P;W.scene.updateMatrixWorld(true);
  /* drums: the stick tip on each drum head (and a little above it) */
  {const D=B.drum;rkPlace(D,-27.45,0,Math.PI/2,1);const tgt=[[-27.0,2.975,-.38],[-26.66,3.085,-.15],[-26.98,2.86,.45],[-26.8,3.19,.55],[-26.6,3.39,-.44]],tl=D.stL.userData.tip,tr=D.stR.userData.tip;
    P.dL=tgt.map(q=>[rkIK(D.aP,tl,rkV2.set(q[0],q[1],q[2]),1,D.stL),rkIK(D.aP,tl,rkV2.set(q[0]-.06,q[1]+.3,q[2]),1,D.stL)]);P.dR=tgt.map(q=>[rkIK(D.aM,tr,rkV2.set(q[0],q[1],q[2]),-1,D.stR),rkIK(D.aM,tr,rkV2.set(q[0]-.06,q[1]+.3,q[2]),-1,D.stR)]);
    P.dXL=rkIK(D.aP,tl,rkV2.set(-27.12,3.85,-.06),1,D.stL);P.dXR=rkIK(D.aM,tr,rkV2.set(-27.12,3.85,.06),-1,D.stR);}
  /* guitars: fretting hand on the neck (towards the head and towards the body), strumming hand above and below the strings */
  ['gtr','bass'].forEach(k=>{const D=B[k],p=RKBP[k];rkPlace(D,p[0],p[1],Math.PI/2);const gm=D.gg.matrixWorld,o={};
    o.fN=rkIK(D.aP,h(D),rkV2.set(.2+D.nl*.85,0,.07).applyMatrix4(gm),1);o.fB=rkIK(D.aP,h(D),rkV2.set(.2+D.nl*.3,0,.07).applyMatrix4(gm),1);
    o.sU=rkIK(D.aM,h(D),rkV2.set(-.02,.1,.1).applyMatrix4(gm),-1);o.sD=rkIK(D.aM,h(D),rkV2.set(-.06,-.1,.1).applyMatrix4(gm),-1);P[k]=o;});
  /* keys: each hand over its end of the keyboard */
  {const D=B.keys,p=RKBP.keys;rkPlace(D,p[0],p[1],Math.PI/2);const y=RKSY+1.09;P.kL=[rkIK(D.aP,h(D),rkV2.set(-25.3,y,-6.7),1),rkIK(D.aP,h(D),rkV2.set(-25.3,y,-6.25),1)];P.kR=[rkIK(D.aM,h(D),rkV2.set(-25.3,y,-6.15),-1),rkIK(D.aM,h(D),rkV2.set(-25.3,y,-5.7),-1)];}
  /* the singer's microphone hand, in front of her chin; the mic points back at her mouth */
  {const D=B.sing,p=RKBP.sing;rkPlace(D,p[0],p[1],Math.PI/2);D.head.updateMatrixWorld(true);const mouth=rkV3.set(0,-D.R*.34,D.R*1.0).applyMatrix4(D.head.matrixWorld);rkV4.set(.04,D.T+.08,D.W*.9+.38).applyMatrix4(D.torso.matrixWorld);
    P.mic=rkIK(D.aM,h(D),rkV4,-1);D.aM.rotation.set(P.mic.x,0,P.mic.z);D.aM.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(D.aM.matrixWorld).invert(),ml=mouth.clone().applyMatrix4(inv),hl=new V3(0,-D.A,0);
    D.mic.position.copy(hl);D.mic.quaternion.setFromUnitVectors(new V3(0,1,0),ml.sub(hl).normalize());D.aM.rotation.set(0,0,0);}
  W.figs.forEach(D=>{D.g.visible=false;});}
const RKBP={sing:[-21.45,0],gtr:[-22.4,-3.6],bass:[-22.4,3.6],keys:[-25.75,-6.2],drum:[-27.45,0]};

/* the child, the grown-up, the usher, the headphones, the glow stick */
function rkBuildFolks(S,W){const G=NUTG,ps=new THREE.Group();S.add(ps);
  W.kid=nutFig({L:.4,T:.32,R:.15,A:.3,W:.15,lr:.055,ar:.04,top:'#fff6fa',stripe:'#ff6fa8',b:'skirt',bot:'#7a5ad6',leg:'#3f4f8f',shoe:'#e9ecef',hair:'#6a3f1f',hs:'pig',bow:'#ff4f9a',smile:1,headSep:1});ps.add(W.kid.g);   /* our girl */
  W.dad=nutFig({top:'#2f5a7a',b:'coat',bot:'#2f5a7a',leg:'#2a2a33',shoe:'#2a1e18',hair:'#4a2f1b',beard:'#4a2f1b',smile:1,headSep:1,cuff:'#ffd23f'});ps.add(W.dad.g);   /* Dad (Mom is W.grown) */
  W.grown=nutFig({top:'#6a4a8a',b:'coat',bot:'#6a4a8a',leg:'#2a2a3a',shoe:'#3a2a22',hair:'#3a2618',hs:'bun',smile:1,headSep:1,belt:'#4a2f6a',cuff:'#9fd8ff'});ps.add(W.grown.g);
  W.usher=nutFig({top:'#2f5fb5',leg:'#1d1d26',shoe:'#111111',hair:'#2a1c14',smile:1,headSep:1,skin:'#8d5a3b',btn:'#ffd23f',glove:'#8d5a3b'});ps.add(W.usher.g);
  /* big comfy headphones */
  const phones=(R,band,cup)=>{const b=[];nutPut(b,new THREE.TorusGeometry(1,.1,6,16,Math.PI),band,0,R*.05,0,R*1.16,R*1.16,R*1.16);[-1,1].forEach(k=>{nutPut(b,G.cyl,cup,k*R*1.06,0,0,R*.56,R*.36,R*.56,0,0,Math.PI/2);nutPut(b,G.cyl,'#ff9fc4',k*R*.9,0,0,R*.5,R*.1,R*.5,0,0,Math.PI/2);nutPut(b,G.sphL,band,k*R*1.22,0,0,R*.2,R*.2,R*.2);});return b;};
  W.kp=nutMesh(phones(W.kid.R,'#ffd23f','#39b6ff'),null,W.kid.head);W.kp.visible=false;
  W.kp2=nutMesh(phones(W.kid.R,'#ffd23f','#39b6ff'),null,ps);W.kp2.visible=false;
  nutMesh(phones(W.grown.R,'#8a3aa8','#2fb5a8'),null,W.grown.head);nutMesh(phones(W.dad.R,'#2f5a7a','#ffd23f'),null,W.dad.head);
  /* the glow stick, in the child's hand */
  {const b=[];nutPut(b,G.cyl,'#ff6fd8',0,0,0,.016,.24,.016);W.glow=nutMesh(b,NUTG.glow,W.kid.aP);W.glow.position.set(0,-W.kid.A-.08,.04);W.glow.rotation.x=1.2;W.glow.visible=false;}
  /* the usher's flashlight */
  {const b=[];nutPut(b,G.cyl,'#222',0,0,0,.025,.16,.025);nutPut(b,G.sphL,'#fff6c0',0,-.085,0,.03,.02,.03);const m=nutMesh(b,null,W.usher.aP);m.position.set(0,-W.usher.A-.02,.05);m.rotation.x=1.3;}
  W.folks=[W.kid,W.grown,W.dad,W.usher];}

/* the light show: beams with a soft gradient, real spotlights on the band, haze, phone lights, confetti */
function rkBuildLights(S,W,ph){const g=W.arena;
  const bt=cvs(8,128,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(0,0,w,h);});
  const cg=new THREE.CylinderGeometry(.06,1,1,18,1,true);cg.translate(0,-.5,0);cg.rotateX(-Math.PI/2);const uv=cg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i));
  W.beams=W.beamPos.map(p=>{const m=new THREE.Mesh(cg,new THREE.MeshBasicMaterial({map:bt,color:C('#ffffff'),transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.position.copy(p);m.frustumCulled=false;g.add(m);return m;});
  W.amb=new THREE.AmbientLight(0xffffff,.5);S.add(W.amb);
  W.key=new THREE.SpotLight(C('#fff4e0'),0,40,.22,.6,0);W.key.position.set(-15,13,0);S.add(W.key);S.add(W.key.target);
  W.wash=[-1,1].map(sd=>{const l=new THREE.SpotLight(0xffffff,0,40,.75,.6,0);l.position.set(-19.8,12.4,sd*8);l.target.position.set(-24,RKSY,-sd*1.5);S.add(l);S.add(l.target);return l;});
  W.back=new THREE.SpotLight(0xffffff,0,30,.7,.6,0);W.back.position.set(-29,12.4,0);W.back.target.position.set(-22.5,RKSY,0);S.add(W.back);S.add(W.back.target);
  W.kidL=new THREE.PointLight(C('#ffd9b0'),0,6,1);W.kidL.position.set(-12.9,4.4,17.3);S.add(W.kidL);
  W.outL=new THREE.PointLight(C('#ffd9a0'),0,30,1);S.add(W.outL);
  [W.amb,W.key,W.wash[0],W.wash[1],W.back].forEach(l=>l.layers.enable(1));
  /* phone lights and glow sticks: one cloud of soft dots, brightness written each frame */
  /* two clouds: the far bowl (big dots, so they read from across the arena) and the floor and our section (small, so they never turn into blobs up close) */
  const mk=(far,size)=>{const q=[];for(let i=0;i<ph.length;i+=4)if((ph[i+3]===0)===far)q.push(ph[i],ph[i+1],ph[i+2],ph[i+3]);const n=q.length/4,pos=new Float32Array(n*3),col=new Float32Array(n*3),kind=new Uint8Array(n),base=new Float32Array(n*4);
    for(let i=0;i<n;i++){pos[i*3]=q[i*4];pos[i*3+1]=q[i*4+1];pos[i*3+2]=q[i*4+2];kind[i]=q[i*4+3];base[i*4]=pos[i*3];base[i*4+1]=pos[i*3+1];base[i*4+2]=pos[i*3+2];base[i*4+3]=Math.random();}
    const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));pg.setAttribute('color',new THREE.BufferAttribute(col,3));pg.boundingSphere=new THREE.Sphere(new V3(5,8,0),70);
    const m=new THREE.Points(pg,new THREE.PointsMaterial({map:RKG.dot,size,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));m.userData={n,kind,base};g.add(m);return m;};
  W.phones=mk(true,1.25);W.phones2=mk(false,.42);
  W.phC=[C('#cfe6ff'),C('#ff6fd8'),C('#7dff9a'),C('#ffd23f'),C('#5ad0ff'),C('#ff8a3a')];
  /* haze over the stage and floor */
  W.haze=nutDots(160,-14,7,0,22,9,24,.9,.12,true,13);g.add(W.haze);
  /* confetti: squares of paper that fly from the cannons and float down over the crowd */
  const cn=420,cp=new Float32Array(cn*3),cc=new Float32Array(cn*3),cb=new Float32Array(cn*6),r=nutRng(61),cl=['#ff6fa5','#ffd23f','#5ad0ff','#7dff9a','#ffffff','#ff8a3a','#b98cff'].map(C);
  for(let i=0;i<cn;i++){const sd=i%2?1:-1,a=r();cb[i*6]=-19.4;cb[i*6+1]=RKSY+.75;cb[i*6+2]=sd*8.3;cb[i*6+3]=4+r()*14;cb[i*6+4]=7+r()*7;cb[i*6+5]=-sd*(1+r()*7)+(r()-.5)*5;const c=cl[i%cl.length];cc[i*3]=c.r;cc[i*3+1]=c.g;cc[i*3+2]=c.b;}
  const cgm=new THREE.BufferGeometry();cgm.setAttribute('position',new THREE.BufferAttribute(cp,3));cgm.setAttribute('color',new THREE.BufferAttribute(cc,3));cgm.boundingSphere=new THREE.Sphere(new V3(-5,6,0),40);
  const sq=cvs(16,16,(c)=>{c.fillStyle='#fff';c.fillRect(3,5,10,6);});W.conf=new THREE.Points(cgm,new THREE.PointsMaterial({map:sq,size:.32,vertexColors:true,transparent:true,alphaTest:.3,sizeAttenuation:true}));W.conf.userData={n:cn,b:cb};W.conf.visible=false;g.add(W.conf);
  /* the screen camera (films the band for the giant screens) */
  W.rt=new THREE.WebGLRenderTarget(384,216);W.cam2=new THREE.PerspectiveCamera(28,16/9,.3,90);W.cam2.layers.set(1);W.scrM=new THREE.MeshBasicMaterial({map:W.rt.texture,toneMapped:false});
  /* colours for the show */
  W.pal={red:C('#ff3a3a'),blue:C('#3a6bff'),yel:C('#ffd23f'),mag:C('#ff4fd8'),cyan:C('#3fd0ff'),pur:C('#8a4aff'),wht:C('#fff4e0'),org:C('#ff8a3a'),grn:C('#5aff8a')};W.tc=new THREE.Color();W.tc2=new THREE.Color();}

/* ---------- build everything once ---------- */
function rkBuild(){if(RK.built)return;RK.built=true;nutGeo();rkBuildMusic();
  if(!RKG.cyl){RKG.cyl=new THREE.CylinderGeometry(1,1,1,6,1,true);RKG.tap=new THREE.CylinderGeometry(.82,1,1,6,1,true);RKG.sph=new THREE.SphereGeometry(1,7,4);RKG.basicV=new THREE.MeshBasicMaterial({vertexColors:true});RKG.dark=new THREE.MeshBasicMaterial({color:C('#101016')});
    RKG.dot=cvs(32,32,(c)=>{const gr=c.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(0,0,32,32);});
    /* a head with hair: one mesh, skin tinted per person, the hair stays dark */
    const hg=new THREE.SphereGeometry(.118,7,5).toNonIndexed(),pa=hg.attributes.position,cl=new Float32Array(pa.count*3),hc=C('#3a2a20');for(let i=0;i<pa.count;i++){const y=pa.getY(i),z=pa.getZ(i),hair=y>.045||(z<-.02&&y>-.06);cl[i*3]=hair?hc.r:1;cl[i*3+1]=hair?hc.g:1;cl[i*3+2]=hair?hc.b:1;}
    hg.setAttribute('color',new THREE.BufferAttribute(cl,3));hg.translate(0,1.62,0);RKG.head=hg;}
  const S=new THREE.Scene();S.background=new THREE.Color(0x05040a);S.fog=new THREE.FogExp2(0x0b0816,.006);const W=rkW={scene:S};
  const lt=rkLogoTex();W.logoM=new THREE.MeshBasicMaterial({map:lt,toneMapped:false});W.logoM2=new THREE.MeshBasicMaterial({map:lt});W.logoM3=new THREE.MeshBasicMaterial({map:lt,color:C('#9a8ab0')});
  W.out=rkBuildOut(S);W.arena=new THREE.Group();S.add(W.arena);const ph=rkBuildBowl(W.arena,W);rkBuildNear(W.arena,W,ph);rkBuildFloor(W.arena,W,ph);rkBuildStage(W.arena,W);rkBuildBand(W.arena,W);rkBuildFolks(S,W);rkBuildLights(S,W,ph);
  W.all=W.figs.concat(W.folks);W.all.forEach(D=>{D.rsR=[D.aP.rotation,D.aM.rotation,D.lP.rotation,D.lM.rotation,D.kP.rotation,D.kM.rotation,D.g.rotation,D.torso.rotation,D.head?D.head.rotation:null];D.rsv=new Float32Array(30);D.rsOn=false;});
  rkSolveBand();rkRows();rkHud();}
function rkScene(){if(!RK.built)rkBuild();return rkW.scene;}

/* ---------- HUD (made here, so index.html is untouched) ---------- */
function rkHud(){if($('rkHud'))return;const st=document.createElement('style');st.textContent=
  '#rkHud{position:fixed;inset:0;pointer-events:none;z-index:4}'+
  '#rkcap{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:6px 20px 6px 12px;border-radius:24px;background:rgba(255,255,255,.86);-webkit-backdrop-filter:blur(12px) saturate(1.4);backdrop-filter:blur(12px) saturate(1.4);border:1px solid rgba(255,255,255,.7);box-shadow:0 8px 22px rgba(0,0,0,.45);transition:opacity .5s;opacity:0;max-width:calc(100% - 270px);width:max-content;box-sizing:border-box;pointer-events:none}'+
  '#rkcap span{font-size:34px;line-height:1}#rkcap b{font-size:clamp(19px,3.4vw,30px);font-weight:800;color:#1d2440;line-height:1.08}'+
  '#rkcap .num{display:inline-flex;align-items:center;justify-content:center;width:1.2em;height:1.2em;border-radius:50%;background:#ffd23f;color:#1d2440;font-style:normal;font-weight:800;font-size:30px}'+
  '#rkact{right:16px;bottom:16px;width:96px;height:96px;font-size:50px;background:#ffd23f;pointer-events:auto;border:0;padding:0}'+
  '#rkskip,#rkvol{bottom:12px;width:46px;height:46px;font-size:20px;opacity:.72;pointer-events:auto;border:0;padding:0}#rkskip{left:12px}#rkvol{left:66px;flex-direction:column;gap:1px}'+
  '#rkvol i{display:flex;gap:2px;height:7px;align-items:flex-end}#rkvol i u{display:block;width:4px;background:#1d2440;border-radius:1px}#rkvol i u.off{opacity:.2}'+
  '#rkmeter{position:fixed;top:17px;left:50%;transform:translateX(-50%);height:40px;padding:0 10px;border-radius:20px;background:rgba(20,16,44,.6);display:flex;align-items:center;gap:1px;font-size:17px;box-shadow:0 3px 0 #0004;white-space:nowrap}'+
  '#rkmeter i{font-style:normal;opacity:.28;filter:grayscale(1);transition:opacity .6s,transform .6s}#rkmeter i.on{opacity:1;filter:none;transform:scale(1.18)}'+
  '#rkbig{position:fixed;left:19%;top:45%;width:136px;height:136px;margin:-68px 0 0 -68px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffffff,#ffe98a 55%,#ffc928);display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:800;font-size:22px;color:#1d2440;box-shadow:0 0 0 8px rgba(255,255,255,.3),0 10px 30px rgba(0,0,0,.5);text-align:center;line-height:1;transition:transform .35s}'+
  '#rkbig b{font-size:64px;line-height:.95}#rkbig.c-red{background:radial-gradient(circle at 35% 30%,#ffb0a8,#ff3a3a 60%,#c41e1e);color:#fff}#rkbig.c-blue{background:radial-gradient(circle at 35% 30%,#b8ccff,#3a6bff 60%,#1d3cb0);color:#fff}#rkbig.c-yel{background:radial-gradient(circle at 35% 30%,#fff6c0,#ffd23f 60%,#e0a800)}'+
  '#rkbig.quiet{transform:scale(.62);background:radial-gradient(circle at 35% 30%,#ffffff,#c9b8ff 60%,#8a6ad8)}#rkbig.loud{transform:scale(1.12);background:radial-gradient(circle at 35% 30%,#fff,#ff9a5a 55%,#ff4f2a);color:#fff}'+
  '@media (orientation:portrait){#rkcap{bottom:128px;max-width:calc(100% - 24px)}#rkmeter{top:78px}#rkbig{left:50%;top:27%}}'+
  '@media (orientation:landscape) and (max-height:430px){#rkact{width:86px;height:86px;font-size:44px}#rkcap{bottom:12px;max-width:calc(100% - 250px)}#rkcap b{font-size:21px}#rkcap span{font-size:28px}#rkcap .num{font-size:24px}#rkbig{width:112px;height:112px;margin:-56px 0 0 -56px;font-size:18px}#rkbig b{font-size:52px}}'+
  '@media (orientation:landscape) and (max-width:700px){#rkmeter{font-size:13px;padding:0 8px;height:34px;top:20px}}';
  document.head.appendChild(st);const h=document.createElement('div');h.id='rkHud';h.className='hide';
  h.innerHTML='<div id="rkmeter" aria-label="Fan meter"></div><div id="rkcap"></div><div id="rkbig" class="hide"></div><button class="big hide" id="rkact" aria-label="Tap"></button><button class="rb" id="rkskip" aria-label="Skip to the next part">⏭</button><button class="rb" id="rkvol" aria-label="Too loud? Make the music quieter" title="Too loud? Tap to make the music quieter">🔉<i></i></button>';document.body.appendChild(h);
  $('rkmeter').innerHTML=new Array(9).join('<i>🎵</i>');
  $('rkact').onclick=()=>{audioInit();rkTap();};$('rkskip').onclick=()=>{audioInit();rkSkip();};$('rkvol').onclick=()=>{audioInit();rkVolStep();};
  try{RK.vi=clamp(+(localStorage.getItem('tb_rkvol')||0)|0,0,3);}catch(e){}rkVolShow();}
function rkVolShow(){const e=$('rkvol');if(!e)return;e.lastChild.innerHTML=[0,1,2,3].map(i=>'<u style="height:'+(3+i*1.4)+'px"'+(i>=4-RK.vi?' class="off"':'')+'></u>').join('');}
function rkVolStep(){RK.vi=(RK.vi+1)%RKVOL.length;try{localStorage.setItem('tb_rkvol',RK.vi);}catch(e){}rkVolShow();RK.gv=-1;rkCap.flush();rkCapNow(RK.vi?'🔉':'🔊',RK.vi?'Music quieter':'Music back up',1800);}
function rkCapNow(e,w,ms){const b=$('rkcap');if(!b||!RK.on)return;b.innerHTML='<span>'+e+'</span><b>'+w+'</b>';b.style.opacity=1;clearTimeout(RK.capT);RK.capT=setTimeout(()=>{b.style.opacity=0;},ms||3600);}
const rkCap=capQueue(rkCapNow,2300);
function rkCapOff(){rkCap.flush();clearTimeout(RK.capT);const b=$('rkcap');if(b)b.style.opacity=0;}

/* ---------- the story: [time, picture, caption, spoken line, action] ---------- */
const RKCUE=[
  [.6,'🏟️','The big arena','Here is the big arena, TD Garden. It sits right on top of North Station.'],
  [5.8,'🎸','A rock concert tonight!','Tonight there is a rock concert! Lots of people are going in.'],
  [9.8,'🎧','Tap the headphones!','Concerts are loud. Headphones keep our ears safe. Tap the headphones to put them on.'],
  [19.2,'🤝','Hold hands','Hold hands with Mom and Dad. Let us go in!'],
  [25.6,'😮','A giant arena!','Wow! What a giant arena!'],
  [29.6,'📺','Big stage, giant screens','Look at the big stage, and the giant screens.'],
  [33.6,'🏒','Ice under the floor','Look at the floor. Under the cover there is ice, for hockey!'],
  [38.2,'👫','Stay with Mom and Dad','Hold hands. We always stay with Mom and Dad.'],
  [41.7,'🪜','Up the stairs','Up the stairs. Count the rows with me.'],
  [43,'<i class="num">1</i>','Row 1','One.','row'],[44,'<i class="num">2</i>','Row 2','Two.','row'],[45,'<i class="num">3</i>','Row 3','Three.','row'],[46,'<i class="num">4</i>','Row 4','Four.','row'],[47,'<i class="num">5</i>','Row 5','Five!','row'],
  [49.6,'💺','Row 5. Our seats!','Row five. Here are our seats!','seats'],
  [54.6,'🪑','Between Mom and Dad','We sit in our seats, right between Mom and Dad.'],
  [58.6,'💃','Dance in your spot','At a concert we can dance, right in our spot. No running around.'],
  [62.2,'💡','The lights go down','The lights go down. The show is starting!','cheer'],
  [65.6,'📱','Twinkly lights','Look! Everybody holds up a light. Twinkle, twinkle.'],
  [69.0,'🐦',"The Rockin' Robins!",'Here comes the band. The Rockin Robins!','cheer'],
  [77.2,'🎶','Meet the instruments','Let us meet the instruments.'],
  [79.2,'🥁','The drums','This is the drum. Boom, boom!'],
  [85.7,'🎸','The bass guitar','This is the bass guitar. It plays low notes. Dum, dum, dum.'],
  [91.7,'🎸','The guitar','This is the guitar. Strum, strum!'],
  [97.7,'🎹','The keyboard','This is the keyboard. Plink, plonk, plink!'],
  [103.7,'🎤','The singer','And this is the singer. She sings with her voice. La, la, la!'],
  [110.0,'🥁','Count with the drummer','Ready? Count with the drummer!'],
  [112.0,'<i class="num">1</i>','One!','One!','now'],[112.517,'<i class="num">2</i>','Two!','Two!','now'],[113.034,'<i class="num">3</i>','Three!','Three!','now'],[113.552,'<i class="num">4</i>','Four!','Four!','now'],
  [115.8,'🎤','“Hello, hello, Boston!”','','lyric'],
  [118.2,'👏','Clap along!','Clap along! Tap the hands.'],
  [124.0,'🔴','Red lights!','Red lights!'],
  [128.1,'🔵','Blue lights!','Blue lights!'],
  [132.2,'🟡','Yellow lights!','Yellow lights!'],
  [137.0,'🎉','Yay!','Yay! Everybody cheers!','cheer'],
  [140.2,'🐢','A slow, quiet song','This song is slow. And quiet. Shh.'],
  [146.4,'✨','Wave your glow stick','Wave your glow stick, slowly. Tap the glow stick.'],
  [153.3,'🔊','Now it is LOUD!','Now the band plays loud!'],
  [165.0,'🤫','Quiet again','And quiet again. Shh.'],
  [171.0,'🎧','Headphones stay on','Headphones stay on. Good job!','cheer'],
  [174.2,'🐇','A fast song!','This one is fast! Can you stomp your feet? Tap the music note.'],
  [186.4,'💃','Wiggle in your spot','Dance in your spot. Wiggle, wiggle!'],
  [196.6,'🎊','Confetti!','Pop! Confetti!','pop'],
  [205.6,'🎉','Hooray!','Hooray!','cheer'],
  [208.2,'👋','“Thank you, Boston!”','Thank you, Boston! You are a great crowd!'],
  [211.4,'🙌','One more song!','Everybody says: one more song!','chant'],
  [215.6,'🔁','An encore!','One more song! That is called an encore.'],
  [221.6,'🎤','“Hello, hello, Boston!”','','lyric'],
  [229.8,'👏','Clap for the band','Clap for the band! Tap the hands.','cheer'],
  [234.6,'💡','The lights come up','The show is over. The lights come up.'],
  [238.0,'🤝','Hold hands','Hold hands, and walk out together.'],
  [247.4,'⭐','Super concert fan!','You were a super concert fan!']];
const RKSAY={phones:'Headphones on! Nice and comfy.',c:'Clap, clap! Everybody claps with you!',g:'Wave, wave! Look at all the lights!',j:'Stomp, stomp! Everybody jumps with you!',e:'Clap, clap! The band says thank you!',fin:'Yay! You did it. What a great rock concert!'};
function rkFire(q){const a=q[4]||'';if(q[2]){if(a==='now'||a==='row'){rkCap.flush();rkCapNow(q[1],q[2],2400);}else rkCap(q[1],q[2],a==='lyric'?3000:3700);}if(q[3]){say(q[3]);RK.duckT=RK.t;}
  if(a==='cheer')rkCheer(1);if(a==='chant')rkChant();if(a==='pop')rkPopSnd();if(a==='seats')snd.ding();}

/* ---------- taps ---------- */
function rkBtnFor(t){if(t>=9.8&&t<18&&RK.phones>1e8)return '🎧';if(t>=118.2&&t<136.6)return '👏';if(t>=146.4&&t<170.4)return '✨';if(t>=174.2&&t<205.2)return '🎵';if(t>=229.8&&t<234.4)return '👏';return '';}
function rkTap(){if(!RK.on)return;const t=RK.t,b=rkBtnFor(t);if(!b)return;
  if(b==='🎧'){RK.phones=t;RK.bonus++;rkCapOff();snd.ding();say(RKSAY.phones);RK.duckT=t;rkCapNow('🎧','Headphones on!',2600);return;}
  const k=b==='👏'?(t>220?'e':'c'):b==='✨'?'g':'j';RK.tapT=t;RK.tapK=k;
  if(!RK.said[k]){RK.said[k]=1;RK.bonus++;say(RKSAY[k]);RK.duckT=t;rkCap.flush();rkCapNow(b,{c:'Everybody claps!',e:'Thank you, band!',g:'So many lights!',j:'Stomp, stomp!'}[k],2400);}
  if(k==='c'||k==='e')rkClaps(5,.3);
  if(k==='g'){const B=rkBus();if(B&&(window.__warp||1)<=2)[1318.5,1568,2093,2637].forEach((f,i)=>rkOsc('sine',f,AC.currentTime+i*.07,.5,.04,.005,B));}
  if(k==='j'){const B=rkBus();if(B&&(window.__warp||1)<=2){rkSweep(110,46,AC.currentTime,.25,.28,B);rkSweep(110,46,AC.currentTime+.28,.25,.28,B);}rkClaps(3,.2);}}
function rkSkip(){if(!RK.on||RK.fin)return;let n=RKT.Z;for(let i=0;i<RKSKIP.length;i++)if(RKSKIP[i]>RK.t+.3){n=RKSKIP[i];break;}rkJump(n);if(typeof camDip==='function')camDip();}
function rkJump(n){RK.t=n;RK.cutAt=n;RK.snap=true;RK.ci=0;while(RK.ci<RKCUE.length&&RKCUE[RK.ci][0]<n)RK.ci++;RK.mi=0;while(RK.mi<RKEV.length&&RKEV[RK.mi].t<n)RK.mi++;rkCapOff();try{speechSynthesis.cancel();}catch(e){}}

/* ---------- enter / leave ---------- */
function rkEnter(){rkBuild();RK.on=true;RK.id++;RK.t=0;RK.ci=0;RK.mi=0;RK.sec=-1;RK.phones=1e9;RK.tapT=-99;RK.tapK='';RK.said={};RK.bonus=0;RK.met=-1;RK.mv=null;RK.btn='?';RK.fin=false;RK.duckT=-99;RK.snap=true;RK.cutAt=0;RK.shot=-1;RK.big='?';RK.feat='';RK.scr=-1;RK.rtT=0;RK.clapAcc=0;rkCapOff();
  $('rkHud').classList.remove('hide');$('rkbig').classList.add('hide');const cb=$('camb');RK.camb=cb.classList.contains('hide');cb.classList.add('hide');
  cam.near=.15;cam.far=500;cam.up.set(0,1,0);cam.updateProjectionMatrix();if(AC&&RK.bus){RK.bus.gain.value=RKBASE*RKVOL[RK.vi];}rkVolShow();rkUpd(0);}
function rkLeave(){RK.on=false;RK.id++;rkCapOff();const h=$('rkHud');if(h)h.classList.add('hide');const cb=$('camb');if(cb&&!RK.camb)cb.classList.remove('hide');
  if(RK.bus){try{RK.bus.gain.value=0;RK.bus.disconnect();}catch(e){}RK.bus=null;}try{renderer.setRenderTarget(null);}catch(e){}cam.far=14000;cam.updateProjectionMatrix();}

/* ---------- the child and the grown-up ---------- */
/* inside: out of the tunnel along the walkway, up the aisle, along row 5 to our seats (and the same way back out) */
function rkRows(){const W=rkW;W.kR=nutRoute([[-23.4,14.45],[-13.45,14.45],[-13.45,RKWZ]],.55);let sA=0;for(let i=0;i<W.kR.S.length;i++)if(W.kR.Z[i]<14.95)sA=W.kR.S[i];W.kSA=sA;
  /* the row-count captions land when the child's feet reach each row */
  const zt=(z)=>{let lo=42,hi=49.6;for(let i=0;i<40;i++){const m=(lo+hi)/2;nutRAt(W.kR,rkKidS(m),rkO);if(rkO.z<z)lo=m;else hi=m;}return lo;};
  let j=0;RKCUE.forEach(q=>{if(q[4]==='row'){q[0]=+zt(rkRowZ(++j)+.05).toFixed(2);}});RKCUE.sort((a,b)=>a[0]-b[0]);}
function rkKidS(t){const W=rkW,R=W.kR,sA=W.kSA;if(t<42.3)return rkProf(t,31.0,41.9,sA,1.0);return sA+rkProf(t,42.3,49.3,R.L-sA,.7);}
function rkKidSV(t){const W=rkW,R=W.kR,sA=W.kSA;if(t<42.3)return rkProfV(t,31.0,41.9,sA,1.0);return rkProfV(t,42.3,49.3,R.L-sA,.7);}
function rkOutS(t){return rkW.kR.L-rkProf(t,241.4,251.0,rkW.kR.L,1.0);}
function rkHold(K,Gp,side){if(side>0){K.aP.rotation.set(0,0,2.1);Gp.aM.rotation.set(0,0,-.2);}else{K.aM.rotation.set(0,0,-2.1);Gp.aP.rotation.set(0,0,.2);}}
const rkBl=(r,x,y,z,k)=>{r.x=rkL(r.x,x,k);r.y=rkL(r.y,y,k);r.z=rkL(r.z,z,k);};
function rkFolks(t,sec){const W=rkW,K=W.kid,Gp=W.grown,U=W.usher,Dd=W.dad,o=rkO,o2=rkO2;let kx,ky,kz,yw,gx,gy,gz,gyw,kD=0,gD=0,kSp=0,gSp=0,hold=0,kf=1,ks=0,gf=1,gs=0,sit=0,gsit=0,vis=true;
  let dx=0,dy=0,dz=0,dyw=0,dD=0,dSp=0,df=1,ds=0,dhold=0,dsit=0,dvis=true;
  const pt=Math.min(RK.phones,18),pk=ss(pt,pt+.9,t);
  if(sec===0){const R0=W.oR0||(W.oR0=nutRoute([[-12,5.4],[-1.8,5.4]],0)),R1=W.oR1||(W.oR1=nutRoute([[-1.8,5.4],[0,3.6],[0,-1.4]],.8));
    if(t<19){const s=rkProf(t,.3,8.6,R0.L,1.0);nutRAt(R0,s,o);kD=s;kSp=rkProfV(t,.3,8.6,R0.L,1.0);}else{const s=rkProf(t,19.0,25.2,R1.L,1.0);nutRAt(R1,s,o);kD=R0.L+s;kSp=rkProfV(t,19.0,25.2,R1.L,1.0);}
    kx=o.x;kz=o.z;gyw=Math.atan2(o.hx,o.hz);gx=kx+o.hz*RKHS;gz=kz-o.hx*RKHS;gD=kD;gSp=kSp;hold=1;dx=kx-o.hz*RKHS+RKOX;dz=kz+o.hx*RKHS;dyw=gyw;dD=kD;dSp=kSp;dhold=1;
    /* the headphones moment: they turn to face each other */
    const fc=rkFc(t);yw=rkYawL(gyw,Math.PI,fc);gyw=rkYawL(gyw,0,fc);if(fc>.01)hold=dhold=0;dyw=rkYawL(dyw,-Math.PI/2,fc);kx+=RKOX;gx+=RKOX;ky=gy=dy=0;
    const W0=W.out;const dk=ss(20.4,21.6,t);W0.doors[0].position.x=-.6-1.15*dk;W0.doors[1].position.x=.6+1.15*dk;}
  else{const R=W.kR;
    if(t<49.6||t>=241.3){const out=t>=241.3,s=out?rkOutS(t):rkKidS(t);nutRAt(R,s,o);kD=s;kSp=out?rkProfV(t,241.4,251.0,R.L,1.0):rkKidSV(t);let hx=o.hx,hz=o.hz;if(out){hx=-hx;hz=-hz;}
      kx=o.x;kz=o.z;yw=Math.atan2(hx,hz);const sd=out?-1:1;gx=kx+hz*RKHS*sd;gz=kz-hx*RKHS*sd;gyw=yw;gD=kD;gSp=kSp;hold=sd;
      if(!out&&t<31)vis=false;if(out&&kx<-22.6&&t>250.6)vis=false;ky=rkGround(kx,kz);gy=rkGround(gx,gz);
      /* Dad walks one step behind the child on the way in, and one step ahead on the way out (he has the aisle seat) */
      {const s2=out?Math.max(0,s-.9):Math.max(0,s-.9);nutRAt(R,s2,o2);dx=o2.x;dz=o2.z;dyw=out?Math.atan2(-o2.hx,-o2.hz):Math.atan2(o2.hx,o2.hz);dD=s2;dSp=kSp;dy=rkGround(dx,dz);dvis=!(!out&&t<31)&&!(out&&dx<-22.6&&t>249.6);}}
    else if(t<54.4||t>=237.5){/* shuffling along row 5 to our seats, turning, and sitting (and the reverse to leave) */
      const back=t>=237.5,u=back?(54.4-(t-237.5)*(4.8/3.8)):t;
      const ge=ss(49.8,51.6,u),ke=ss(50.6,52.3,u),gt=ss(49.6,50.1,u),kt=ss(50.3,50.8,u),tf=ss(52.25,52.75,u);sit=ss(52.9,53.9,u);gsit=sit;
      gx=rkL(-12.75,RKGX,ge);kx=rkL(-13.45,RKKX,ke);kz=rkL(RKWZ,RKKZ,sit);gz=kz;kD=ke*1.25;gD=ge*1.1;kSp=nutDss(50.6,52.3,u)*1.25;gSp=nutDss(49.8,51.6,u)*1.1;
      /* we face the way we shuffle; at the end of the row we turn to face the stage (and back out: face down the aisle) */
      const side=back?-Math.PI/2:Math.PI/2,base=back?Math.PI:0;yw=rkYawL(rkYawL(base,side,kt),Math.PI,tf);gyw=rkYawL(rkYawL(base,side,gt),Math.PI,tf);kf=gf=1;ks=gs=0;
      /* lowering onto the seat: the hips never drop faster than the bending legs allow, so feet stay on the floor */
      const fy=(D,a,b,f)=>f-D.L+D.L/2*(Math.cos(a)+Math.cos(b-a)),kg=rkGround(kx,RKWZ),gg=rkGround(gx,RKWZ);ky=Math.max(rkL(kg,RKKY+.1,sit),fy(K,1.5*sit,1.25*sit,kg));gy=Math.max(rkL(gg,RKKY-.4,gsit),fy(Gp,1.5*gsit,1.5*gsit,gg));
      W.ourSeats.forEach(pv=>pv.rotation.x=-1.45*(1-ss(52.4,52.9,u)));
      {const R=W.kR,a=ss(50.0,51.1,u),de=ss(51.3,52.6,u),dt2=ss(51.1,51.5,u);nutRAt(R,R.L-.9,o2);const ax=o2.x,az=o2.z;dx=rkL(rkL(ax,-13.45,a),RKDX,de);dz=rkL(rkL(az,RKWZ,a),RKKZ,sit);dD=a*.9+de*1.25;dSp=nutDss(50.0,51.1,u)*.9+nutDss(51.3,52.6,u)*1.25;
        dyw=rkYawL(rkYawL(back?Math.PI:0,back?-Math.PI/2:Math.PI/2,dt2),Math.PI,tf);if(back&&a<1)dyw=Math.PI;dsit=sit;const dg=rkGround(dx,dz<RKWZ-.05?dz:RKWZ);dy=Math.max(rkL(dg,RKKY-.4,dsit),fy(Dd,1.5*dsit,1.5*dsit,dg));}}
    else{sit=gsit=1;kx=RKKX;kz=RKKZ;ky=RKKY+.1;gx=RKGX;gz=RKKZ;gy=RKKY-.4;yw=gyw=Math.PI;W.ourSeats.forEach(pv=>pv.rotation.x=0);dsit=1;dx=RKDX;dz=RKKZ;dy=RKKY-.4;dyw=Math.PI;}
    if(t<49.6||t>=241.3)W.ourSeats.forEach(pv=>pv.rotation.x=-1.45);}
  K.g.visible=Gp.g.visible=vis;
  const ka=clamp(kSp/.9,0,1),ga=clamp(gSp/.9,0,1);
  K.g.position.set(kx,ky,kz);K.g.rotation.set(0,yw,0);nutRest(K);const kph=nutWalk(K,kD,.5,.55*ka,kf,ks);
  Gp.g.position.set(gx,gy,gz);Gp.g.rotation.set(0,gyw,0);nutRest(Gp);const gph=nutWalk(Gp,gD,1.2,.35*ga,gf,gs);
  if(!hold){nutSwing(K,kph,.25*ka*kf);nutSwing(Gp,gph+Math.PI,.2*ga*gf);}else rkHold(K,Gp,hold);
  {Dd.g.visible=vis&&dvis;const da=clamp(dSp/.9,0,1);Dd.g.position.set(dx,dy,dz);Dd.g.rotation.set(0,dyw,0);nutRest(Dd);const dph=nutWalk(Dd,dD,1.2,.35*da,df,ds);
    if(dhold&&hold){K.aM.rotation.set(0,0,-2.1);Dd.aP.rotation.set(0,0,.2);}else nutSwing(Dd,dph,.2*da*df);
    if(dsit>0){Dd.lP.rotation.x=Dd.lM.rotation.x=-1.5*dsit;Dd.kP.rotation.x=Dd.kM.rotation.x=1.5*dsit;Dd.lP.rotation.z=Dd.lM.rotation.z=0;nutArms(Dd,.1,.1,-.6*dsit);}
    if(sec===0)Dd.head.rotation.y=-.6*rkFc(t);}
  if(sit>0){K.lP.rotation.x=K.lM.rotation.x=-1.5*sit;K.kP.rotation.x=K.kM.rotation.x=1.25*sit;K.lP.rotation.z=K.lM.rotation.z=0;}
  if(gsit>0){Gp.lP.rotation.x=Gp.lM.rotation.x=-1.5*gsit;Gp.kP.rotation.x=Gp.kM.rotation.x=1.5*gsit;Gp.lP.rotation.z=Gp.lM.rotation.z=0;nutArms(Gp,.1,.1,-.6*gsit);}
  /* headphones: the grown-up holds them out, then they go on (and stay on) */
  W.kp.visible=pk>=1||sec===1;W.kp2.visible=sec===0&&pk<1&&t>=9.3;
  if(sec===0){if(t>=9.3&&t<pt+1.6){const r=ss(9.3,10.2,t)*(1-ss(pt+.6,pt+1.5,t));nutArms(Gp,.15,.15,-1.15*r,-1.15*r);Gp.torso.rotation.x=.32*r;}
    if(W.kp2.visible){const fx=gx+Math.sin(gyw)*.42,fz=gz+Math.cos(gyw)*.42,hy=K.L+K.T+.05+K.R*.92;W.kp2.position.set(rkL(fx,kx,pk),rkL(1.05,ky+hy,pk)+Math.sin(Math.PI*pk)*.25,rkL(fz,kz,pk));W.kp2.rotation.set(0,yw,0);}
    if(rkFc(t)>.5){K.head.rotation.x=-.2*ss(9.6,10.4,t);}}
  /* in the seats: idle bopping to the beat, and what each tap does */
  if(sit>=1&&gsit>=1){const sb=rkSongAt(t),bph=sb?(t-sb[0])*sb[2]/60:0,on=sb?1:0;K.head.rotation.x=on*Math.sin(bph*Math.PI*2)*.12;K.head.rotation.z=on*Math.sin(bph*Math.PI)*.08;Gp.head.rotation.x=on*Math.sin(bph*Math.PI*2+.6)*.07;Dd.head.rotation.x=on*Math.sin(bph*Math.PI*2+1.2)*.08;K.torso.rotation.z=on*Math.sin(bph*Math.PI)*.06;
    const st=t-RK.tapT,hot=st>=0&&st<1.5,k=RK.tapK,hk=hot?ss(0,.25,st)*(1-ss(1.2,1.5,st)):0;
    /* during the glow song the stick is out and waves slowly; a tap makes the wave big */
    const gw=ss(144,145,t)-ss(171,172,t);W.glow.visible=gw>.02;W.glow.scale.setScalar(Math.max(.02,gw));
    if(gw>0){const sw=Math.sin(t*1.8)*.35*(1+(hot&&k==='g'?1.2*hk:0));rkBl(K.aP.rotation,-1.45,0,.55+sw*.6,gw);rkBl(Dd.aP.rotation,-.3,0,.9+sw*.5,gw*.8);rkBl(Gp.aP.rotation,-.3,0,.9+sw*.5,gw*.8);}
    if(hk>0&&(k==='c'||k==='e')){const c=.32+Math.sin(st*14)*.22;rkBl(K.aP.rotation,-1.15,0,.1-c,hk);rkBl(K.aM.rotation,-1.15,0,-.1+c,hk);rkBl(Gp.aP.rotation,-1.1,0,.1-c,hk);rkBl(Gp.aM.rotation,-1.1,0,-.1+c,hk);rkBl(Dd.aP.rotation,-1.1,0,.1-c,hk);rkBl(Dd.aM.rotation,-1.1,0,-.1+c,hk);}
    if(hk>0&&k==='j'){const kk=Math.sin(st*12)*.5*hk,pu=Math.abs(Math.sin(st*7));K.kP.rotation.x=1.25+kk;K.kM.rotation.x=1.25-kk;rkBl(K.aP.rotation,-.3,0,2.2+pu*.4,hk);rkBl(K.aM.rotation,-.3,0,-2.2-pu*.4,hk);rkBl(Gp.aM.rotation,-.4,0,-1.6,hk*.7);rkBl(Dd.aP.rotation,-.4,0,1.6,hk*.7);K.g.position.y+=Math.abs(Math.sin(st*7))*.03*hk;}
    if(hk>0&&k==='g'){Gp.head.rotation.y=.3*hk;}
    /* the goodbye wave as the band waves */
    const wv=ss(226.5,227.2,t)-ss(229.6,230.2,t);if(wv>0){const w=Math.sin(t*6)*.2;rkBl(K.aM.rotation,-2.5,0,-(.45-w),wv);rkBl(Dd.aP.rotation,-2.4,0,.5+w,wv);}
    /* stand up to leave */}
  /* the usher at the foot of our aisle waves the flashlight towards the stairs */
  U.g.visible=sec===1;if(sec===1){rkSet(U,-11.5,0,14.35,-Math.PI/2+.35);const wk=ss(38,39,t)-ss(48,49,t);nutArms(U,.15,.15,-1.25*wk,0);U.aP.rotation.z=.15+.35*wk*(.5+.5*Math.sin(t*3));U.head.rotation.y=.35*wk;}
  return {kx,kz};}
function rkFc(t){return ss(8.7,9.6,t)-ss(18.6,19.3,t);}

/* ---------- the band ---------- */
function rkArmP(a,p,q,k){a.rotation.set(rkL(p.x,q.x,k),0,rkL(p.z,q.z,k));}
function rkBand(t){const W=rkW,B=W.band,P=W.pose,WK=W.bandWalk,sb=rkSongAt(t),bph=sb?(t-sb[0])*sb[2]/60:0,on=sb?1:0;
  for(const k in B){const D=B[k],q=WK[k],p=RKBP[k];if(t<q.t0){D.g.visible=false;continue;}
    let x,z,y,yw,inPlace=false,v=0,s=0;
    if(t<q.t1-.4){s=rkProf(t,q.t0,q.t1-.4,q.R.L,.5);v=rkProfV(t,q.t0,q.t1-.4,q.R.L,.5);nutRAt(q.R,s,rkO2);x=rkO2.x;z=rkO2.z;yw=Math.atan2(rkO2.hx,rkO2.hz);}
    else{const n=q.R.X.length-1;x=q.R.X[n];z=q.R.Z[n];yw=rkYawL(q.ey,Math.PI/2,ss(q.t1-.4,q.t1+.2,t));s=q.R.L;inPlace=true;}
    y=k==='drum'?rkDrumY(z):RKSY;
    if(Math.abs(z)>11.4){D.g.visible=false;continue;}
    rkSet(D,x,y,z,yw);
    /* the drummer slides along onto the stool and sits */
    let seat=0;if(k==='drum'&&inPlace){const sl=ss(q.t1+.5,q.t1+1.5,t);seat=ss(q.t1+.45,q.t1+1.15,t);D.g.position.z=rkL(-.62,0,sl);D.g.position.y=rkL(RKDY,1.86,seat);D.lP.rotation.x=D.lM.rotation.x=-1.5*seat;D.kP.rotation.x=D.kM.rotation.x=1.5*seat;}
    const wa=clamp(v/1.2,0,1);if(!inPlace||t<q.t1+.2)nutWalk(D,s+(inPlace?(t-q.t1)*.6:0),.95,.5*wa+(inPlace?.12*(1-ss(q.t1-.2,q.t1+.3,t)):0),1,0);
    /* everyone bobs to the beat (knees, so feet stay down) */
    if(on&&k!=='drum'&&inPlace){const bb=Math.abs(Math.sin(bph*Math.PI))*.14*(k==='keys'?.25:1);D.lP.rotation.x=-bb;D.lM.rotation.x=-bb;D.kP.rotation.x=2*bb;D.kM.rotation.x=2*bb;nutFeet(D);}
    if(D.head){D.head.rotation.x=on*Math.sin(bph*Math.PI*2)*.1;}
    rkPlay1(k,D,t,P,on,bph,inPlace,wa);}}
const RKFEAT=[[79.2,85.7,'drum'],[85.7,91.7,'bass'],[91.7,97.7,'gtr'],[97.7,103.7,'keys'],[103.7,110,'sing']];
function rkPlay1(k,D,t,P,on,bph,inPlace,wa){const W=rkW;
  /* who is playing right now (in "meet the instruments" only the one we are meeting plays) */
  const wave=ss(226.4,227.1,t)-ss(233,233.8,t),thank=ss(208.2,208.8,t)-ss(211,211.6,t);
  if(k==='drum'){const sit=inPlace&&t>W.bandWalk.drum.t1+1.2;
    if(!sit){nutSwing(D,t*8,.3*wa);return;}
    const L=rkLift(RK.trL,t,.11,.1),R=rkLift(RK.trR,t,.11,.1),arm=(a,s,tr,Lf,PP)=>{const tp=Lf.i>=0?tr.a[Lf.i]|0:0,tn=Lf.i+1<tr.t.length?tr.a[Lf.i+1]|0:tp,gap=Lf.tn-Lf.tp,bl=gap<1.2?ss(Lf.tp,Lf.tn,t):ss(Lf.tn-.5,Lf.tn,t),
      U0=PP[tp][1],U1=PP[tn][1],d=(t-Lf.tp<Lf.tn-t)?tp:tn,Hh=PP[d][0],h=Lf.h;a.rotation.set(rkL(Hh.x,rkL(U0.x,U1.x,bl),h),0,rkL(Hh.z,rkL(U0.z,U1.z,bl),h));s.rotation.x=rkL(Hh.w,rkL(U0.w,U1.w,bl),h);};
    arm(D.aP,D.stL,RK.trL,L,P.dL);arm(D.aM,D.stR,RK.trR,R,P.dR);
    /* counting in: sticks up over the head, tapping together on each click */
    const cnt=ss(111.3,111.7,t)-ss(114.0,114.3,t)+ss(217.3,217.7,t)-ss(219.9,220.2,t);if(cnt>0){const X=rkLift(RK.trX,t,.12,.1),c=.12*(1-X.h);const bx=(a,s,q,sg)=>{a.rotation.x=rkL(a.rotation.x,q.x,cnt);a.rotation.z=rkL(a.rotation.z,q.z+sg*(.1-c),cnt);s.rotation.x=rkL(s.rotation.x,q.w,cnt);};bx(D.aP,D.stL,P.dXL,1);bx(D.aM,D.stR,P.dXR,-1);}
    const Kk=rkLift(RK.trK,t,.12,.08);D.kM.rotation.x=1.5-.18*(1-Kk.h);
    if(wave>0){rkBl(D.aP.rotation,-2.6,0,.3+Math.sin(t*6)*.25,wave);}
    return;}
  if(k==='gtr'||k==='bass'){const o=P[k],feat=t>=RKFEAT[0][0]&&t<110?((k==='bass'&&t>=85.7&&t<91.7)||(k==='gtr'&&t>=91.7&&t<97.7)):true;
    let fu=.5;if(k==='bass'){const i=rkPrev(RK.trB.t,t);if(i>=0)fu=clamp((RK.trB.a[i]-80)/(140-80),0,1);}else{const i=rkPrev(RK.trG.t,t);fu=i>=0?.3+.4*((i*7)%3)/2:.5;}
    rkArmP(D.aP,o.fN,o.fB,fu);
    const G=feat?rkLift(k==='bass'?RK.trB:RK.trG,t,.14,.07):{h:1};rkArmP(D.aM,o.sD,o.sU,G.h);
    if(wave>0){rkBl(D.aM.rotation,-2.5,0,-.4+Math.sin(t*6)*.25,wave);}
    if(!inPlace){D.torso.rotation.y=0;}else D.torso.rotation.z=on*Math.sin(bph*Math.PI)*.05;
    return;}
  if(k==='keys'){const L=rkLift(RK.trP,t,.15,.08),i=L.i>=0?L.i:0,f=RK.trP.a[i]||262,left=f<300,u=clamp((Math.log2(Math.max(f,60)/130))/3,0,1),dip=1-L.h;
    if(!inPlace){nutSwing(D,t*8,.25*wa);return;}
    rkArmP(D.aP,P.kL[0],P.kL[1],left?u*2:.5);rkArmP(D.aM,P.kR[0],P.kR[1],left?.5:(u-.5)*2);(left?D.aP:D.aM).rotation.x+=.08*dip;
    if(wave>0){rkBl(D.aM.rotation,-2.5,0,-.4+Math.sin(t*6)*.25,wave);}return;}
  if(k==='sing'){const M=rkPrev(RK.trM.t,t),sing=M>=0&&t<RK.trM.t[M]+RK.trMd[M]?1:0,ph=M>=0?t-RK.trM.t[M]:9;
    D.mouth.scale.y=D.R*(.06+.12*sing*(.7+.3*Math.sin(ph*14)));
    rkArmP(D.aM,P.mic,P.mic,1);
    if(!inPlace){nutSwing(D,t*8,.3*wa);D.aM.rotation.set(P.mic.x,0,P.mic.z);D.aP.rotation.z=.2+.9*ss(70.5,71.5,t)*Math.abs(Math.sin(t*5));return;}
    /* her free arm: out to the crowd on the beat, up in the chorus, waving at the end */
    const pump=on*(.5+.5*Math.sin(bph*Math.PI*2)),up=(t>=126.5&&t<136.8)||(t>=196.6&&t<205)||(t>=219.9&&t<229)?1:0;
    D.aP.rotation.set(-.6-.5*pump*(1-up)-1.6*up,0,.35+.25*pump+.4*up);
    const ww=Math.max(wave,thank);if(ww>0){rkBl(D.aP.rotation,-2.7,0,.5+Math.sin(t*6)*.3,ww);}
    D.torso.rotation.z=on*Math.sin(bph*Math.PI)*.07;return;}}

/* ---------- crowd, lights, screens ---------- */
function rkCrowd(t){const W=rkW,sb=rkSongAt(t),bph=sb?(t-sb[0])*sb[2]/60:0,st=t-RK.tapT,hot=st>=0&&st<1.6?1-ss(1.1,1.6,st):0,k=RK.tapK;
  let amp=sb?(sb[0]>=176&&sb[0]<205?.12:sb[0]>=142&&sb[0]<171?0:sb[0]>=114?.07:.02):0;if(t>=62&&t<77)amp=Math.max(amp,.04*ss(62,64,t)*(1-ss(75,77,t)));if(hot&&k==='j')amp+=.22*hot;if(hot&&(k==='c'||k==='e'))amp+=.05*hot;
  const sway=t>=142&&t<171?Math.sin(t*1.8):0,a=W.fb.instanceMatrix.array,P=W.fp;
  for(let i=0;i<P.length;i++){const p=P[i],y=amp*Math.abs(Math.sin(bph*Math.PI+p.ph*.25));a[i*16+13]=y;a[i*16+12]=p.x+sway*.04*Math.sin(p.ph);}
  W.fb.instanceMatrix.needsUpdate=true;
  /* hands: up and clapping on claps, swaying on the glow song, pumping on stomps */
  const clap=(hot&&(k==='c'||k==='e'))?hot:0,glowU=t>=142&&t<171?ss(142,144,t)*(1-ss(169,171,t)):0,pump=hot&&k==='j'?hot:0,showH=clap>0||glowU>0||pump>0||(t>=229.8&&t<234.4);W.hands.visible=showH;
  if(showH){const H=W.fH,ha=W.hands.instanceMatrix.array,c2=t>=229.8&&t<234.4?1:clap;for(let i=0;i<H.length;i++){const p=H[i],by=amp*Math.abs(Math.sin(bph*Math.PI+p.ph*.25)),s=p.s,o=i*32;
      let dx=.22,hy=1.95*s+by;if(c2>0){dx=.04+.06*(.5+.5*Math.sin(t*12+p.ph));hy=1.75*s+by;}if(glowU>0){dx=.2+.12*sway;hy=1.9*s+by;}if(pump>0)hy=2.05*s+by+.08*Math.abs(Math.sin(t*7+p.ph));
      ha[o+12]=p.x-.12;ha[o+13]=hy;ha[o+14]=p.z-dx;ha[o+28]=p.x-.12;ha[o+29]=hy;ha[o+30]=p.z+dx;}W.hands.instanceMatrix.needsUpdate=true;}
  /* the seated people by us bob a little to the music */
  {const A=W.nb.instanceMatrix.array,Hh=W.nh.instanceMatrix.array,N=W.np,am=amp*.35;for(let i=0;i<N.length;i++){const p=N[i],y=am*Math.abs(Math.sin(bph*Math.PI+p.ph));A[i*16+13]=p.y+.47+y;Hh[i*16+13]=p.y+.47-.8*p.sy+y;}W.nb.instanceMatrix.needsUpdate=true;W.nh.instanceMatrix.needsUpdate=true;}
  /* phone lights and glow sticks */
  const on=ss(63.5,66,t)*(1-ss(232,236,t)),wave=t>=142&&t<171?ss(142,145,t)*(1-ss(168,171,t)):0,PC=W.phC;
  for(let w=0;w<2;w++){const Pm=w?W.phones2:W.phones,U=Pm.userData,pos=Pm.geometry.attributes.position.array,col=Pm.geometry.attributes.color.array,base=U.base;
  for(let i=0;i<U.n;i++){const kd=U.kind[i],q=base[i*4+3];let b,c;
    if(kd<2){c=PC[0];const w=wave>0?.5+.5*Math.sin(base[i*4]*.25-t*2.2):1;b=on*(.55+.35*Math.sin(t*(1.3+q)+q*40))*(wave>0?rkL(1,.3+1.1*w,wave):1)*(1+(hot&&k==='g'?.8*hot:0));pos[i*3]=base[i*4]+wave*Math.sin(t*1.8+base[i*4+2]*.2)*.3;}
    else{c=PC[kd-1];const fp=W.fp;b=(ss(64,66,t)*(1-ss(232,236,t)))*(sb?.9:.45)*(1+(hot?.6*hot:0));pos[i*3]=base[i*4]+(wave>0?wave*Math.sin(t*1.8)*.25:0);pos[i*3+1]=base[i*4+1]+(sb?amp*Math.abs(Math.sin(bph*Math.PI+q*1.6)):0);}
    col[i*3]=c.r*b;col[i*3+1]=c.g*b;col[i*3+2]=c.b*b;}
  Pm.geometry.attributes.position.needsUpdate=true;Pm.geometry.attributes.color.needsUpdate=true;}
  /* confetti: from the cannons, up, then floating down slowly and drifting */
  const ct=t-196.6;W.conf.visible=ct>0&&ct<16;if(W.conf.visible){const cb=W.conf.userData.b,cp=W.conf.geometry.attributes.position.array,n=W.conf.userData.n;for(let i=0;i<n;i++){const vx=cb[i*6+3],vy=cb[i*6+4],vz=cb[i*6+5],dr=1.6,e=(1-Math.exp(-dr*ct))/dr,
      up=vy*e,fall=Math.max(0,ct-.5)*.55,y=cb[i*6+1]+up-fall*(1+.25*Math.sin(i)),ry=Math.max(.04,y);cp[i*3]=cb[i*6]+vx*e+Math.sin(ct*2+i)*.25*ss(0,1.5,ct);cp[i*3+1]=ry;cp[i*3+2]=cb[i*6+2]+vz*e+Math.cos(ct*1.7+i)*.25*ss(0,1.5,ct);}W.conf.geometry.attributes.position.needsUpdate=true;}}

/* the show's colours at time t (one or two colours for the beams and washes) */
function rkColours(t,o1,o2){const W=rkW,P=W.pal;
  if(t>=124&&t<128.1){o1.copy(P.red);o2.copy(P.red);return 1;}if(t>=128.1&&t<132.2){o1.copy(P.blue);o2.copy(P.blue);return 1;}if(t>=132.2&&t<136.8){o1.copy(P.yel);o2.copy(P.yel);return 1;}
  let A=P.blue,Bc=P.pur,sp=.15;
  if(t>=77&&t<110){A=P.cyan;Bc=P.mag;sp=.2;}else if(t>=110&&t<140){A=P.mag;Bc=P.cyan;sp=.25;}else if(t>=140&&t<174){const loud=t>=153.4&&t<164.9;A=loud?P.wht:P.pur;Bc=loud?P.org:P.blue;sp=.12;}else if(t>=174&&t<208){A=P.grn;Bc=P.mag;sp=.35;}else if(t>=208){A=P.org;Bc=P.yel;sp=.2;}
  const k=.5+.5*Math.sin(t*sp*6.28);o1.copy(A).lerp(Bc,k);o2.copy(Bc).lerp(A,k);return 0;}
function rkLights(t,sec){const W=rkW,hs=1-ss(62,64.5,t)+ss(234.6,237.5,t),show=ss(68,70,t)*(1-ss(234.6,236,t)),tc=W.tc,tc2=W.tc2,sb=rkSongAt(t),bph=sb?(t-sb[0])*sb[2]/60:0;
  if(sec===0){W.amb.color.set(0x5a66a0);W.amb.intensity=.55;W.outL.position.set(RKOX,3.2,4.5);W.outL.intensity=1.4;W.key.intensity=0;W.wash[0].intensity=W.wash[1].intensity=W.back.intensity=0;W.kidL.intensity=0;
    const f=((t*2.5)|0)%2;W.out.bm0.color.setScalar(f?1:.3);W.out.bm1.color.setScalar(f?.3:1);W.out.sl.forEach((m,i)=>{rkV.set(RKOX+(i?1:-1)*18+Math.sin(t*.35+i*2)*16,60,-2+Math.cos(t*.3+i)*10);m.lookAt(rkV);m.scale.set(60*.08,60*.08,60);});return;}
  W.outL.intensity=0;
  const fixed=rkColours(t,tc,tc2),loud=t>=153.4&&t<164.9,quiet=t>=140&&t<174&&!loud;
  W.amb.color.setRGB(rkL(.42,1,hs),rkL(.36,.95,hs),rkL(.62,.9,hs));W.amb.intensity=rkL(.2,.62,hs);
  W.bowlM.color.setScalar(.18+.82*hs);W.crowdM.color.setScalar(.22+.78*hs);W.suiteM.color.setScalar(.45+.55*hs);W.houseM.color.setScalar(.05+.95*hs);W.nearMesh.visible=true;
  W.ribM.color.copy(tc).multiplyScalar(.35+.65*show);if(show<.01)W.ribM.color.setRGB(.25,.8,1);
  /* real lights on the band: a white key on whoever we are meeting (or the singer), coloured washes, a back light */
  const ft=rkFeatAt(t),fp=RKBP[ft]||RKBP.sing;W.key.target.position.set(fp[0],RKSY+1.2,fp[1]);W.key.intensity=show*(t>=77&&t<110?2.2:1.2)*(quiet?.7:1);
  W.wash.forEach((l,i)=>{l.color.copy(i?tc2:tc);l.intensity=show*(quiet?.9:1.6)*(loud?1.3:1)+.25*(1-show)*ss(66,68,t);});W.back.color.copy(tc2);W.back.intensity=show*1.3;
  W.kidL.intensity=(1-hs)*.9;
  /* beams: sweep with the music; the front ones over the crowd, the back ones up and out through the haze */
  const bo=show*(sb?1:.55)*(quiet?.6:1)*(loud?1.4:1),sp=sb?sb[2]/120:.4;
  W.beams.forEach((m,i)=>{const front=i<4,z0=m.position.z,ph=i*.8;m.visible=bo>.02;if(!m.visible)return;
    if(front)rkV.set(-6+Math.sin(t*sp*.9+ph)*10,0,z0*1.4+Math.cos(t*sp*.7+ph)*6);else rkV.set(8+Math.sin(t*sp*.6+ph)*14,9+Math.sin(t*sp*.5+ph*1.7)*7,z0*2.2+Math.cos(t*sp*.8+ph)*9);
    if(t>=77&&t<110){const f=RKBP[ft]||RKBP.sing;if(front){rkV.set(f[0],RKSY,f[1]);}}
    m.lookAt(rkV);const d=rkV.distanceTo(m.position);m.scale.set(d*.13,d*.13,d);m.material.color.copy(i%2?tc:tc2);m.material.opacity=.11*bo*(.75+.25*Math.sin(bph*Math.PI*2+i));});
  W.haze.visible=show>.05;if(W.haze.visible){nutDotsUp(W.haze,t,0,.6);W.haze.material.opacity=.1*show;}
  /* LED wall tint, screens */
  W.logoM.color.copy(tc).lerp(W.pal.wht,.55).multiplyScalar(rkL(.55,1,show));}
function rkFeatAt(t){for(let i=0;i<RKFEAT.length;i++){const q=RKFEAT[i];if(t>=q[0]&&t<q[1])return q[2];}if(t>=110&&t<114)return 'drum';if(t>=114&&t<229.8){const c=['sing','gtr','sing','drum','sing','bass','keys'];return c[Math.floor((t-114)/4.4)%c.length];}return 'all';}
/* the screen camera films one player at a time (or the whole band) for the side screens and, while we meet them, the big wall */
function rkScreens(t){const W=rkW,f=rkFeatAt(t),c=W.cam2,useRT=t>=66&&t<234;
  const scr=useRT?1:0;if(scr!==RK.scr){RK.scr=scr;W.scr.forEach(m=>m.material=scr?W.scrM:W.logoM);}
  if(!useRT)return;const now=performance.now();if(now-RK.rtT<45&&!RK.snap)return;RK.rtT=now;
  if(f==='all'){c.position.set(-13,4.6,0);c.lookAt(-25,3.2,0);c.fov=40;}
  else{const p=RKBP[f];if(f==='drum'){c.position.set(-24.4,3.5,1.1);c.lookAt(-27.2,3.0,0);}else if(f==='keys'){c.position.set(-23.2,3.3,-5.0);c.lookAt(-25.6,3.0,-6.2);}else{c.position.set(p[0]+3.2,RKSY+1.45,p[1]+1.0);c.lookAt(p[0],RKSY+1.2,p[1]);}c.fov=26+3*Math.sin(t*.2);}
  c.updateProjectionMatrix();renderer.setRenderTarget(W.rt);renderer.render(W.scene,c);renderer.setRenderTarget(null);RK.rtInfo=renderer.info.render.calls+'/'+renderer.info.render.triangles;}

/* ---------- the camera: each shot is a pure function of the story clock ----------
   Shots near each other glide (position eased, direction turned by yaw and pitch); shots far apart dip through black. */
const RKSHOT=[[0,'oFac'],[9.5,'oKid'],[19.0,'oWalk'],[25,'aWide'],[33.2,'aFloor'],[37.6,'aWalk'],[41.4,'aStair'],[49.4,'aSeat'],[58.4,'kidView'],[62,'bowlWide'],[68,'stageWide'],[77,'stageFront'],
  [79.2,'cDrum'],[85.7,'cBass'],[91.7,'cGtr'],[97.7,'cKeys'],[103.7,'cSing'],[110,'cDrum'],[114,'stageWide'],[118.2,'kidFace'],[123.6,'stageFront'],[127.6,'cSing'],[131.8,'bowlWide'],[136.8,'kidView'],
  [140,'stageWide'],[146.4,'kidFace'],[151,'bowlWide'],[155,'cDrum'],[159,'stageFront'],[163.2,'cGtr'],[167,'kidView'],[171,'stageWide'],[174.2,'cSing'],[178.4,'kidFace'],[184,'stageWide'],[188.4,'cBass'],[192.2,'cKeys'],[196.2,'stageOut'],[200.5,'bowlWide'],[205.2,'kidView'],
  [208,'cSing'],[211.4,'bowlWide'],[215.6,'kidView'],[219.8,'stageWide'],[223.5,'cDrum'],[226.4,'stageFront'],[229.8,'kidFace'],[234.6,'bowlWide'],[237.8,'aSeat'],[241.6,'aStair'],[245.6,'aWalk'],[249.2,'aWide2']];
function rkTh(){const asp=innerWidth/innerHeight,tall=asp<1;return {asp,th:Math.tan((tall?67.6:52)*Math.PI/360)};}
/* pull the camera back from what it looks at when the screen is narrow (portrait) so the subject still fits */
function rkPull(P,Lk,cap){const q=rkTh(),f=clamp(.87/(q.th*q.asp),1,cap||2.2);if(f>1.001){P.sub(Lk).multiplyScalar(f).add(Lk);}}
function rkShot(id,t,P,Lk){const W=rkW,K=W.kid.g.position,e=(a,b)=>ss(a,b,t);
  switch(id){
    case 'oFac':{const k=e(0,9.5);P.set(RKOX+rkL(-2,-5.2,k),rkL(2.2,1.75,k),rkL(25,13.5,k));Lk.set(RKOX+rkL(0,-4,k),rkL(10,3,k),0);rkPull(P,Lk,1.5);break;}
    case 'oKid':{const hx=K.x-RKOX;P.set(K.x+2.2,1.3,K.z-.1);Lk.set(K.x+.05,.95,K.z-.36);rkPull(P,Lk,1.6);break;}
    case 'oWalk':P.set(K.x+1.3,1.9,K.z+3.6);Lk.set(K.x-.25,1.3,K.z-2.4);rkPull(P,Lk,1.4);break;
    case 'aWide':{const k=e(25,33.2);P.set(rkL(46,38,k),rkL(21,17.5,k),rkL(19,12,k));Lk.set(-20,4.5,rkL(4,1,k));break;}
    case 'aFloor':P.set(14.5,5.2,-8.5+(t-33.2)*.35);Lk.set(25.5,.2,0);rkPull(P,Lk,1.4);break;
    case 'aWalk':P.set(K.x+4.3,2.55,12.25);Lk.set(K.x+.2,1.0,14.1);rkPull(P,Lk,1.5);break;
    case 'aStair':{const z=Math.max(K.z,15.4);P.set(-13.25,rkStairY(z+3.3)+1.75,z+3.3);Lk.set(K.x+.3,K.y+.55,K.z);rkPull(P,Lk,1.3);break;}
    case 'aSeat':P.set(-12.55,3.3,16.95);Lk.set(-12.1,2.8,18.85);rkPull(P,Lk,1.35);break;
    case 'kidView':{P.set(RKKX+.42,3.62,RKKZ+1.22);Lk.set(-23.5,4.3,1.0);const q=rkTh();if(q.asp<1){P.set(RKKX+.55,3.9,RKKZ+1.7);}break;}
    case 'kidFace':P.set(-12.6,3.22,17.4);Lk.set(-11.95,2.92,18.9);rkPull(P,Lk,1.5);break;
    case 'stageOut':P.set(-20.4,4.3,-4.5+(t-196.2)*.25);Lk.set(-2,3.4,1.5);rkPull(P,Lk,1.2);break;
    case 'aWide2':P.set(36,15,14+Math.sin(t*.05)*2);Lk.set(-20,4.5,1);break;
    case 'bowlWide':P.set(40,17.5,-13+Math.sin(t*.05)*3);Lk.set(-18,3.5,2);break;
    case 'stageWide':{const q=rkTh(),d=clamp(14/(q.th*q.asp),15,42);P.set(-24+d,5.4+(d-15)*.12,2*Math.sin(t*.12));Lk.set(-24,4.1,0);break;}
    case 'stageFront':P.set(-17.7,2.9,5*Math.sin(t*.11));Lk.set(-23.5,3.5,0);rkPull(P,Lk,2.4);break;
    case 'cDrum':P.set(-24.7,3.75,1.3+.3*Math.sin(t*.3));Lk.set(-27.1,2.95,0);rkPull(P,Lk,2.2);break;
    case 'cKeys':P.set(-23.5,3.45,-5.1);Lk.set(-25.5,2.85,-6.2);rkPull(P,Lk,2.2);break;
    default:{const m={cBass:'bass',cGtr:'gtr',cSing:'sing'}[id],p=RKBP[m];P.set(p[0]+2.6,RKSY+1.55,p[1]+.9+.25*Math.sin(t*.3));Lk.set(p[0],RKSY+1.15,p[1]);rkPull(P,Lk,2.2);}}}
const rkCA=new V3(),rkCL=new V3(),rkCP=new V3(),rkCK=new V3();
function rkCam(t,sec){let i=0;for(let j=0;j<RKSHOT.length;j++)if(RKSHOT[j][0]<=t)i=j;const P=rkCP,Lk=rkCK,t0=RKSHOT[i][0];rkShot(RKSHOT[i][1],t,P,Lk);
  const G=2.1;if(i>0&&t<t0+G&&!(RK.cutAt>=t0-.01&&RK.cutAt<=t+.01)&&(t0!==RKT.B)){rkShot(RKSHOT[i-1][1],t,rkCA,rkCL);
    if(rkCA.distanceTo(P)<13){const e=ss(t0,t0+G,t),A=rkCA,AL=rkCL;rkV5.copy(AL).sub(A).normalize();rkV6.copy(Lk).sub(P).normalize();
      const yA=Math.atan2(rkV5.x,rkV5.z),yB=Math.atan2(rkV6.x,rkV6.z),pA=Math.asin(clamp(rkV5.y,-1,1)),pB=Math.asin(clamp(rkV6.y,-1,1)),yw=rkYawL(yA,yB,e),pt=rkL(pA,pB,e);
      P.lerpVectors(A,P,e);P.y+=.3*Math.sin(Math.PI*e);Lk.set(P.x+Math.sin(yw)*Math.cos(pt)*5,P.y+Math.sin(pt)*5,P.z+Math.cos(yw)*Math.cos(pt)*5);}
    else if(RK.shot!==i&&RK.shot>=0&&typeof camDip==='function')camDip();}
  RK.shot=i;P.x+=Math.sin(t*.31)*.02;P.y+=Math.sin(t*.23)*.012;cam.position.copy(P);cam.up.set(0,1,0);cam.lookAt(Lk);}

/* ---------- HUD each frame ---------- */
function rkBigAt(t){if(t>=112&&t<114.07)return 'n'+(1+Math.floor((t-112)/(60/116)));if(t>=218&&t<219.94)return 'n'+(1+Math.floor((t-218)/(60/124)));if(t>=124&&t<128.1)return 'red';if(t>=128.1&&t<132.2)return 'blue';if(t>=132.2&&t<136.8)return 'yel';
  if(t>=142&&t<153.4)return 'quiet';if(t>=153.4&&t<164.9)return 'loud';if(t>=164.9&&t<170.5)return 'quiet';return '';}
function rkHudUp(t){const b=rkBtnFor(t);if(b!==RK.btn){RK.btn=b;const e=$('rkact');e.textContent=b;e.classList.toggle('hide',!b);e.classList.toggle('pulse',!!b);}
  const m=t<62?0:t>=RKT.U?8:Math.min(8,Math.floor((t-62)/(RKT.U-62)*8+Math.min(RK.bonus,3)*.34+.001));if(m!==RK.met){RK.met=m;const c=$('rkmeter').children;for(let i=0;i<c.length;i++)c[i].classList.toggle('on',i<m);}
  const mv=t>=RKT.D-.5;if(mv!==RK.mv){RK.mv=mv;$('rkmeter').style.visibility=mv?'visible':'hidden';}
  const g=rkBigAt(t);if(g!==RK.big){RK.big=g;const e=$('rkbig');e.className=g?'':'hide';if(g[0]==='n'){e.innerHTML='<b>'+g.slice(1)+'</b>';}else if(g==='red'||g==='blue'||g==='yel'){e.classList.add('c-'+g);e.innerHTML='<b>'+{red:'🔴',blue:'🔵',yel:'🟡'}[g]+'</b>'+{red:'Red',blue:'Blue',yel:'Yellow'}[g];}else if(g==='quiet'){e.classList.add('quiet');e.innerHTML='<b>🤫</b>quiet';}else if(g==='loud'){e.classList.add('loud');e.innerHTML='<b>🔊</b>LOUD!';}}}

/* ---------- smoothing safety net (as in the theatre) ----------
   Poses are worked out fresh each frame from the story clock. Whatever the frame rate, no joint, body or turn can jump
   between two frames: each moves at most a set speed toward its target. It lets go on a skip, a section change or a teleport. */
const RKVL=[16,16,14,14,14,14,14,8,8];
function rkSmooth(t){const W=rkW,dt=t-RK.lt,snap=RK.snap||!(dt>=0&&dt<.26);RK.lt=t;RK.snap=false;const all=W.all;
  for(let i=0;i<all.length;i++){const D=all[i],g=D.g,v=D.rsv,R=D.rsR;if(!g.visible){D.rsOn=false;continue;}
    if(snap||!D.rsOn||Math.hypot(g.position.x-v[0],g.position.z-v[2])>1.6){D.rsOn=true;v[0]=g.position.x;v[1]=g.position.y;v[2]=g.position.z;for(let j=0;j<9;j++){const r=R[j];if(r){v[3+j*3]=r.x;v[4+j*3]=r.y;v[5+j*3]=r.z;}}continue;}
    const mp=8*dt;let d=clamp(g.position.x-v[0],-mp,mp);v[0]+=d;g.position.x=v[0];d=clamp(g.position.y-v[1],-mp,mp);v[1]+=d;g.position.y=v[1];d=clamp(g.position.z-v[2],-mp,mp);v[2]+=d;g.position.z=v[2];
    for(let j=0;j<9;j++){const r=R[j];if(!r)continue;const m=RKVL[j]*dt,o=3+j*3;
      d=clamp(r.x-v[o],-m,m);v[o]+=d;r.x=v[o];d=r.y-v[o+1];if(j===6)d=nutWrap(d);const my=j===6?30*dt:m;d=clamp(d,-my,my);v[o+1]+=d;r.y=v[o+1];d=clamp(r.z-v[o+2],-m,m);v[o+2]+=d;r.z=v[o+2];}}}

/* ---------- every frame ---------- */
function rkMusic(t){const quiet=(window.__warp||1)>2||!AC;while(RK.mi<RKEV.length&&RKEV[RK.mi].t<t+.12){const e=RKEV[RK.mi++];if(!quiet&&e.t>=t-.06)rkPlay(e,Math.max(0,e.t-t));}
  if(RK.bus){const g=RKBASE*RKVOL[RK.vi]*(t-RK.duckT<3.2&&t>=RK.duckT?.5:1);if(Math.abs(g-RK.gv)>.001){RK.gv=g;RK.bus.gain.setTargetAtTime(g,AC.currentTime,.12);}}}
function rkUpd(dt){if(!RK.on||!RK.built)return;const W=rkW,T=RKT;RK.t+=dt;let t=RK.t;
  while(RK.ci<RKCUE.length&&RKCUE[RK.ci][0]<=t)rkFire(RKCUE[RK.ci++]);t=RK.t;
  const sec=t<T.B?0:1;
  if(sec!==RK.sec){const first=RK.sec<0;RK.sec=sec;W.out.g.visible=sec===0;W.arena.visible=sec===1;W.scene.background.set(sec?0x05040a:0x0b1030);W.scene.fog.color.set(sec?0x0b0816:0x0b1030);W.scene.fog.density=sec?.006:.004;RK.snap=true;if(!first&&typeof camDip==='function')camDip();}
  if(sec===0){const P=W.out.P;for(let i=0;i<P.length;i++){const sd=i%2?1:-1,R=W.out.R[i%2?1:0],p=((t+(i>>1)*5+1)%20)/20,m=P[i];m.visible=p<.95;nutRAt(R,p/.95*R.L,rkO);m.position.set(rkO.x,Math.abs(Math.sin(t*7+i))*.035,rkO.z);m.rotation.set(0,Math.atan2(rkO.hx,rkO.hz),Math.sin(t*7+i)*.04);if(rkO.z<-.6)m.visible=false;}}
  rkFolks(t,sec);
  if(sec===1){rkBand(t);rkCrowd(t);
    const rt=rkRowAt(t);W.bar.visible=rt>0;if(rt>0)W.bar.position.set(-13.2,rkRowY(rt)+1.05+Math.abs(Math.sin(t*5))*.05,rkRowZ(rt)+.42);}
  rkSmooth(t);rkLights(t,sec);rkCam(t,sec);rkHudUp(t);rkMusic(t);if(sec===1)rkScreens(t);
  if(t>=T.Z&&!RK.fin){RK.fin=true;const id=RK.id;addStar(3);confetti();snd.fanfare();rkCap.flush();rkCapNow('🎉','Yay! Great concert!',7500);say(RKSAY.fin);setTimeout(()=>{if(RK.on&&RK.id===id&&mode==='concert')setMode('menu');},8000);}}
/* which row the counting marker sits over (0 = none) */
function rkRowAt(t){let r=0;for(let i=0;i<RKCUE.length;i++){const q=RKCUE[i];if(q[4]==='row'&&t>=q[0])r++;}return t<49.4&&r>0?r:0;}
