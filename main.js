'use strict';
/* =====================================================================
   mode switching + loop
   ===================================================================== */
let mode='menu';
function setMode(m){if(m==='playball'&&typeof pbEnter!=='function')m='ballgame';if(typeof dcHold==='function'&&dcHold(m))return;if(typeof nutLeave==='function'&&mode==='theatre'&&m!=='theatre')nutLeave();if(typeof rkLeave==='function'&&mode==='concert'&&m!=='concert')rkLeave();if(typeof bbLeave==='function'&&mode==='ballgame'&&m!=='ballgame'){bbLeave();if(typeof pbAfterShow==='function')pbAfterShow();}if(typeof pbLeave==='function'&&mode==='playball'&&m!=='playball')pbLeave();if(typeof dcLeave==='function'&&mode==='dance'&&m!=='dance')dcLeave();if(typeof scLeave==='function'&&mode==='soccer'&&m!=='soccer')scLeave();if(typeof clLeave==='function'&&mode==='climb'&&m!=='climb')clLeave();if(typeof muLeave==='function'&&mode==='museum'&&m!=='museum')muLeave();if(typeof nwoLeave==='function'&&mode==='norwood'&&m!=='norwood')nwoLeave();if(typeof aqLeave==='function'&&mode==='aquarium'&&m!=='aquarium')aqLeave();if(typeof zoLeave==='function'&&mode==='zoo'&&m!=='zoo')zoLeave();if(typeof bhLeave==='function'&&mode==='bluehills'&&m!=='bluehills')bhLeave();if(typeof mvLeave==='function'&&mode==='movie'&&m!=='movie')mvLeave();if(typeof dvLeave==='function'&&mode==='denver'&&m!=='denver')dvLeave();if(typeof spLeave==='function'&&mode==='spaceport'&&m!=='spaceport')spLeave();if(typeof krLeave==='function'&&mode==='kart'&&m!=='kart')krLeave();if(typeof fyLeave==='function'&&mode==='ferry'&&m!=='ferry')fyLeave();if(typeof dkLeave==='function'&&mode==='duckboat'&&m!=='duckboat')dkLeave();if(typeof dfLeave==='function'&&mode==='drumlin'&&m!=='drumlin')dfLeave();if(typeof stLeave==='function'&&mode==='strider'&&m!=='strider')stLeave();if(typeof mpLeave==='function'&&mode==='maple'&&m!=='maple')mpLeave();if(typeof bkLeave==='function'&&mode==='brick'&&m!=='brick')bkLeave();if(cam.view&&cam.view.enabled)cam.clearViewOffset();try{msg.flush();}catch(e){}const mch=m!==mode;if(mch&&typeof camDip==='function')camDip();/* the subway's motor hum does not follow us out (it is only set while riding) */if(mch&&mode==='subway')try{engine(0,200,0,40);}catch(e){}mode=m;if(typeof tmShow==='function')setTimeout(tmShow,0);LBL.forEach(sp=>sp.visible=m==='fly'||(m==='train'&&!sp.userData.rail));$('keys').classList.toggle('hide',m!=='fly'&&m!=='train');$('kFly').classList.toggle('hide',m!=='fly');$('kTrain').classList.toggle('hide',m!=='train');cam.up.set(0,1,0);$('menu').classList.toggle('hide',m!=='menu');$('hud').classList.toggle('hide',m==='menu');
  $('hTrain').classList.toggle('hide',m!=='train');$('hFly').classList.toggle('hide',m!=='fly');$('hModel').classList.toggle('hide',m!=='model');$('hTun').classList.toggle('hide',m!=='tunnel');$('hAc').classList.toggle('hide',m!=='acela');$('hSub').classList.toggle('hide',m!=='subway');$('showpick').classList.add('hide');if(m!=='subway')$('sticket').classList.add('hide');$('hOt').classList.toggle('hide',m!=='steam');$('again').classList.add('hide');
  flyShow(m==='fly');$('pick').classList.add('hide');
  cam.near=(m==='model'||m==='tunnel'||m==='subway'||m==='steam')?.3:1;cam.updateProjectionMatrix();
  setView('cab');if(m!=='train'){hemi.intensity=HEMI_I;CAR.all.forEach(q=>q.envMapIntensity=1);}
  if(m==='train'){resetTrain();msg('Push the lever up to go! 🚆',6000);say('Welcome aboard! Push the lever up to go.');}
  if(m==='fly')openPicker();
  if(m==='model'){if(!model)buildModel();mHome();MT.ride=false;msg('Tap ✏️ and draw your own track!',6000);}
  if(m==='tunnel'){if(!tun)buildTunnel();tReset();$('msg').style.opacity=0;}
  if(m==='acela'){if(!ace)buildAcela();aReset();$('msg').style.opacity=0;aBig('🚄','Push the lever up to go!',6000);say('All aboard! Push the lever up to go.');}
  if(m==='theatre'){$('msg').style.opacity=0;nutEnter();}
  if(m==='concert'){$('msg').style.opacity=0;rkEnter();}
  if(m==='ballgame'){$('msg').style.opacity=0;bbEnter();}
  if(m==='dance'){$('msg').style.opacity=0;dcEnter();}
  if(m==='soccer'){$('msg').style.opacity=0;scEnter();}
  if(m==='climb'){$('msg').style.opacity=0;clEnter();}
  if(m==='museum'){$('msg').style.opacity=0;muEnter();}
  if(m==='norwood'){$('msg').style.opacity=0;nwoEnter();}
  if(m==='aquarium'){$('msg').style.opacity=0;aqEnter();}
  if(m==='zoo'){$('msg').style.opacity=0;zoEnter();}
  if(m==='bluehills'){$('msg').style.opacity=0;bhEnter();}
  if(m==='movie'){$('msg').style.opacity=0;mvEnter();}
  if(m==='denver'){$('msg').style.opacity=0;dvEnter();}
  if(m==='spaceport'&&typeof spEnter==='function'){$('msg').style.opacity=0;spEnter();}
  if(m==='playball'){$('msg').style.opacity=0;pbEnter();}
  if(m==='kart'&&typeof krEnter==='function'){$('msg').style.opacity=0;krEnter();}
  if(m==='ferry'&&typeof fyEnter==='function'){$('msg').style.opacity=0;fyEnter();}
  if(m==='duckboat'&&typeof dkEnter==='function'){$('msg').style.opacity=0;dkEnter();}
  if(m==='drumlin'&&typeof dfEnter==='function'){$('msg').style.opacity=0;dfEnter();}
  if(m==='strider'&&typeof stEnter==='function'){$('msg').style.opacity=0;stEnter();}
  if(m==='maple'&&typeof mpEnter==='function'){$('msg').style.opacity=0;mpEnter();}
  if(m==='brick'&&typeof bkEnter==='function'){$('msg').style.opacity=0;bkEnter();}
  if(m==='steam'){if(!oldt)otBuild();otReset();$('msg').style.opacity=0;otBig('🚂','Push the lever up to go!',6000);say('All aboard the old time train to Cleveland! Push the lever up to go.');}
  if(m==='subway'){$('msg').style.opacity=0;subPick();}
  if(m==='menu'){engine(0,200,0,40);try{speechSynthesis.cancel();}catch(e){}}
  if(typeof snMode==='function')snMode(m);
  /* a new scene starts at its own lens: no slow zoom left over from the last one while the fade lifts */
  if(mch)try{cam.fov=lensFor()*(innerWidth<innerHeight?1.3:1);cam.updateProjectionMatrix();}catch(e){}
}
/* phones: go full screen and turn the game sideways, even when the phone or the app showing it will not rotate */
/* No browser full-screen call: it pops a "site is now full screen" notice on phones. The home-screen app is already full screen. */
/* Boston Shows: a picker of the three outings */
document.querySelectorAll('#showpick [data-show]').forEach(b=>b.onclick=()=>{audioInit();const s=b.dataset.show,ok={theatre:'nutEnter',concert:'rkEnter',ballgame:'bbEnter',dance:'dcEnter',soccer:'scEnter'}[s];if(typeof window[ok]!=='function')return;$('showpick').classList.add('hide');setMode(s);});
$('showx').onclick=()=>$('showpick').classList.add('hide');
document.querySelectorAll('.card').forEach(b=>b.onclick=()=>{if(b.dataset.m==='shows'){audioInit();/* only offer outings that exist in this version */document.querySelectorAll('#showpick [data-show]').forEach(x=>{const f={theatre:'nutEnter',concert:'rkEnter',ballgame:'bbEnter',dance:'dcEnter',soccer:'scEnter',playball:'pbEnter'}[x.dataset.show];if(f&&x.dataset.show!=='playball')x.style.display=typeof window[f]==='function'?'':'none';});$('showpick').classList.remove('hide');return;}audioInit();const m=b.dataset.m;/* the old-time train takes a few seconds to build the first time: say so, then build */if((m==='steam'&&!oldt)||(m==='acela'&&!ace)){$('load').classList.add('on');setTimeout(()=>{try{setMode(m);}finally{$('load').classList.remove('on');}},80);}else setMode(m);});
['orientationchange','fullscreenchange'].forEach(ev=>addEventListener(ev,()=>{resize();setTimeout(resize,250);setTimeout(resize,800);}));if(screen.orientation&&screen.orientation.addEventListener)screen.orientation.addEventListener('change',()=>{setTimeout(resize,250);});if(window.visualViewport)visualViewport.addEventListener('resize',()=>resize());
$('home').onclick=()=>setMode('menu');
$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'🔇':'🔊';if(master)master.gain.value=muted?0:.8;if(muted)try{speechSynthesis.cancel();}catch(e){}};
$('camb').onclick=()=>{if(mode==='train'){const nv={cab:'nose',nose:'seat',seat:'out',out:'cab'}[TR.view];setView(nv);msg({cab:"🚆 Driver's cab. Drag to look around",nose:'📷 Front camera',seat:'💺 Passenger seat. Drag to look around',out:'🎥 Outside view'}[nv],3000);}else if(mode==='fly'&&FL.phase!=='pick'){setFlyView(FL.view==='chase'?'cockpit':'chase');msg(FL.view==='cockpit'?'🧑‍✈️ Cockpit. Drag to look around':'🎥 Outside view',3000);}else if(mode==='model')MT.ride=!MT.ride;else if(mode==='subway'){subNextView();}else if(mode==='steam'){otNextView();}else if(mode==='acela'){afxNextView();}else if(mode==='tunnel'){tNextView();}};
$('horn').onclick=()=>{audioInit();snd.horn();};$('bell').onclick=()=>{audioInit();snd.bell();setTimeout(snd.bell,400);};
$('again').onclick=()=>{$('again').classList.add('hide');if(mode==='train'){resetTrain();msg('Push the lever up to go! 🚆');}else if(mode==='fly')openPicker();};

let last=performance.now(),mt=0,lastRaw=performance.now(),fAcc=0,fN=0,qLevel=0;
/* ---------- PASS 3: camera and lens ----------
   View changes ease over ~0.85 s instead of cutting, scene changes dip through black,
   and each kind of shot gets its own focal length (wide inside, longer outside, long on the skyline). */
const CF={t:1,fp:new V3(),fq:new THREE.Quaternion(),tp:new V3(),tq:new THREE.Quaternion(),lp:new V3(),lq:new THREE.Quaternion()};
function camBlend(){CF.fp.copy(CF.lp);CF.fq.copy(CF.lq);CF.t=0;}
/* walking through a train: true when something solid (a wall, a door, a counter) stands between two eye points, so the
   camera must cut (camDip) instead of gliding through it. objs = the car groups to test against. */
const _wkR=new THREE.Raycaster(),_wkD=new THREE.Vector3();
function walkBlocked(a,b,objs){_wkD.copy(b).sub(a);const L=_wkD.length();if(L<.05)return false;_wkR.set(a,_wkD.multiplyScalar(1/L));_wkR.near=0;_wkR.far=L;
  const hs=_wkR.intersectObjects(objs,true);for(let i=0;i<hs.length;i++){const o=hs[i].object,m=o.material;if(!o.visible||o.isPoints||o.isSprite||o.isLine)continue;if(m&&(m.transparent&&!m.depthWrite||m.visible===false))continue;
    let v=o,ok=true;while(v){if(!v.visible){ok=false;break;}v=v.parent;}if(ok)return true;}return false;}
function camDip(){const f=$('fade');if(!f)return;f.style.transition='none';f.style.opacity=1;requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.transition='opacity .75s ease-out';f.style.opacity=0;}));CF.t=1;}
function lensFor(){if(mode==='menu')return 40;if(mode==='spaceport'&&typeof SP!=='undefined')return SP.lens;if(mode==='denver'&&typeof DV!=='undefined')return DV.lens;if(mode==='model')return 50;const v=mode==='train'?TR.view:mode==='fly'?F.view:mode==='subway'?SB.view:mode==='acela'?(AC_.walk?'seat':AC_.view):mode==='steam'?(OT.walk?'seat':OT.view):mode==='tunnel'?TU.view:'';
  return /cab|seat|nose|cock|drive/.test(v||'')?64:v==='side'?44:52;}
function camFilm(dt){if(CF.t<1){if(CF.fp.distanceTo(cam.position)>260)CF.t=1;else{CF.t=Math.min(1,CF.t+dt/.85);const t=CF.t,k=t*t*t*(t*(t*6-15)+10);CF.tp.copy(cam.position);CF.tq.copy(cam.quaternion);cam.position.lerpVectors(CF.fp,CF.tp,k);cam.quaternion.copy(CF.fq).slerp(CF.tq,k);}}
  CF.lp.copy(cam.position);CF.lq.copy(cam.quaternion);if(/^(kart|ferry|duckboat|drumlin|strider|brick|maple)$/.test(mode))return;const tf=lensFor()*(innerWidth<innerHeight?1.3:1);if(Math.abs(cam.fov-tf)>.05){cam.fov+=(tf-cam.fov)*Math.min(1,dt*3.2);cam.updateProjectionMatrix();}}
$('camb').addEventListener('click',camBlend,true);
(function(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),im=g.createImageData(128,128);for(let i=0;i<im.data.length;i+=4){const k=Math.random()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=k;im.data[i+3]=255;}g.putImageData(im,0,0);const e=$('grain');if(e)e.style.backgroundImage='url('+c.toDataURL()+')';})();
/* ---------- play timer: a grown-up sets it, the game counts down and ends itself kindly ---------- */
const TM={len:0,left:0,done:false,w:{},steps:[0,5,10,15,20,30]};
function tmShow(){const on=TM.len>0;$('tset').innerHTML=on?'⏱️ '+TM.len+'<span class="l"> min</span>':'⏱️<span class="l"> Timer</span> off';const play=on&&mode!=='menu'&&!TM.done;$('tmr').classList.toggle('hide',!play);$('tbar').classList.toggle('hide',!on||TM.done);
  if(on){const mins=Math.ceil(TM.left/60);$('tmr').lastChild.textContent=mins;$('tmr').classList.toggle('low',TM.left<=60);const f=TM.left/(TM.len*60),b=$('tbar').firstChild;b.style.width=(f*100)+'%';b.style.background=TM.left<=60?'#e23d3d':TM.left<=120?'#ffd23f':'#35c46a';}}
function tmSet(n){TM.len=n;TM.left=n*60;TM.done=false;TM.w={};try{localStorage.setItem('tb_timer',n);}catch(e){}tmShow();}
function tmPlaying(){if(mode==='menu'||window.__quizOpen)return false;if(mode==='tunnel'&&TU.phase==='intro')return false;if(mode==='subway'&&SB.phase!=='run')return false;if(mode==='fly'&&!$('pick').classList.contains('hide'))return false;if(mode==='spaceport'&&typeof SP!=='undefined'&&SP.phase==='pick')return false;return true;}
function tmTick(s){if(!TM.len||TM.done||!tmPlaying())return;const b=TM.left;TM.left=Math.max(0,TM.left-s);
  const at=(t,k,txt,sp)=>{if(b>t&&TM.left<=t&&!TM.w[k]&&TM.len*60>t+20){TM.w[k]=1;msg(txt,5000);say(sp);snd.chime();}};at(120,'a','⏳ 2 more minutes','Two more minutes. Then we are all done.');at(60,'b','⏳ 1 more minute','One more minute.');at(10,'c','⏳ Almost done','Almost done. Time to say bye bye.');
  if((b|0)!==(TM.left|0))tmShow();
  if(TM.left<=0){TM.done=true;setMode('menu');$('tgate').classList.add('hide');$('tdone').classList.remove('g');$('tpanel').classList.add('hide');$('tdone').classList.remove('hide');try{localStorage.setItem('tb_tdone',Date.now());}catch(e){}tmShow();snd.chime();say('All done! Great job today. Bye bye, trains!');}}
(function(){let n=0;try{n=+localStorage.getItem('tb_timer')||0;}catch(e){}TM.len=n;TM.left=n*60;
  /* setting it: plain taps. Tap the corner button, tap a time. */
  const opts=()=>{$('topts').innerHTML=TM.steps.map(s=>'<button data-s="'+s+'"'+(s===TM.len?' class="on"':'')+'>'+(s?s+' min':'Off')+'</button>').join('');};
  $('tset').onclick=()=>{opts();$('tpanel').classList.remove('hide');};$('tclose').onclick=()=>$('tpanel').classList.add('hide');
  $('topts').onclick=e=>{const b=e.target.closest('button');if(!b)return;tmSet(+b.dataset.s);opts();setTimeout(()=>$('tpanel').classList.add('hide'),350);};
  /* more time after "All done": a sum only a grown-up can answer, so it works with taps */
  let ans=0;const ask=()=>{const a=3+(Math.random()*5|0),b=4+(Math.random()*5|0);ans=a+b;const o=[ans,ans+1+(Math.random()*2|0),ans-1-(Math.random()*2|0)].sort(()=>Math.random()-.5);$('tq').textContent=a+' + '+b+' = ?';$('tans').innerHTML=o.map(v=>'<button data-v="'+v+'">'+v+'</button>').join('');$('tgate').classList.remove('hide');$('tdone').classList.add('g');};
  $('tmore').onclick=ask;$('tans').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(+b.dataset.v===ans){$('tgate').classList.add('hide');$('tdone').classList.remove('g');$('tdone').classList.add('hide');try{localStorage.removeItem('tb_tdone');}catch(e){}tmSet(TM.len);}else ask();};
  /* reopening the app within ten minutes of "All done" does not get around the lock */
  try{const td=+localStorage.getItem('tb_tdone')||0;if(TM.len&&td&&Date.now()-td<6e5){TM.done=true;TM.left=0;$('tdone').classList.remove('hide');}}catch(e){}
  let tl=Date.now();setInterval(()=>{const n=Date.now(),s=Math.min(2,(n-tl)/1000);tl=n;if(!document.hidden)tmTick(s*(window.__tmWarp||1));},500);
  setTimeout(tmShow,0);})();
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  for(let w=0;w<(window.__warp||1);w++){if(window.__quizOpen){}else if(mode==='train')updTrain(dt);else if(mode==='fly')updFly(dt);else if(mode==='model')updModel(dt);else if(mode==='tunnel')updTunnel(dt);else if(mode==='acela')updAcela(dt);else if(mode==='subway')updSubway(dt);else if(mode==='steam')otUpd(dt);else if(mode==='theatre')nutUpd(dt);else if(mode==='concert')rkUpd(dt);else if(mode==='ballgame')bbUpd(dt);else if(mode==='dance')dcUpd(dt);else if(mode==='soccer')scUpd(dt);else if(mode==='climb'&&typeof clUpd==='function')clUpd(dt);else if(mode==='museum'&&typeof muUpd==='function')muUpd(dt);else if(mode==='norwood'&&typeof nwoUpd==='function')nwoUpd(dt);else if(mode==='aquarium'&&typeof aqUpd==='function')aqUpd(dt);else if(mode==='zoo'&&typeof zoUpd==='function')zoUpd(dt);else if(mode==='bluehills'&&typeof bhUpd==='function')bhUpd(dt);else if(mode==='movie'&&typeof mvUpd==='function')mvUpd(dt);else if(mode==='denver'&&typeof dvUpd==='function')dvUpd(dt);else if(mode==='spaceport'&&typeof spUpd==='function')spUpd(dt);else if(mode==='playball')pbUpd(dt);else if(mode==='kart'&&typeof krUpd==='function')krUpd(dt);else if(mode==='ferry'&&typeof fyUpd==='function')fyUpd(dt);else if(mode==='duckboat'&&typeof dkUpd==='function')dkUpd(dt);else if(mode==='drumlin'&&typeof dfUpd==='function')dfUpd(dt);else if(mode==='strider'&&typeof stUpd==='function')stUpd(dt);else if(mode==='brick'&&typeof bkUpd==='function')bkUpd(dt);else if(mode==='maple'&&typeof mpUpd==='function')mpUpd(dt);}
  if(mode==='menu'){mt+=dt;const a=mt*.06+2.2;cam.position.set(-120+Math.sin(a)*520,170,-180+Math.cos(a)*520);cam.lookAt(-150,40,-260);trainIdle(dt);sunFollow(-200,0,-380,760);}
  if(mode!=='model'&&mode!=='tunnel'&&mode!=='acela'&&mode!=='subway'&&mode!=='steam'&&mode!=='theatre'&&mode!=='concert'&&mode!=='ballgame'&&mode!=='playball'&&mode!=='dance'&&mode!=='soccer'&&mode!=='climb'&&mode!=='museum'&&mode!=='aquarium'&&mode!=='zoo'&&mode!=='bluehills'&&mode!=='norwood'&&mode!=='movie'&&mode!=='denver'&&mode!=='kart'&&mode!=='ferry'&&mode!=='duckboat'&&mode!=='drumlin'&&mode!=='strider'&&mode!=='brick'&&mode!=='maple'&&!(mode==='spaceport'&&(typeof SP==='undefined'||SP.env!=='ground'))){updTraffic(dt);updLife(dt);}
  FLU.t.value+=dt;if(typeof ppLife==='function')ppLife(dt);
  camFilm(dt);
  if(typeof snUpd==='function')snUpd(dt);
  if(window.__dbgCam){const q=window.__dbgCam;cam.position.set(q[0],q[1],q[2]);cam.lookAt(q[3],q[4],q[5]);}
  if(mode==='model')renderer.render(model.scene,cam);else if(mode==='tunnel')renderer.render(tun.scene,cam);else if(mode==='acela')renderer.render(ace.scene,cam);else if(mode==='subway')renderer.render(sub.scene,cam);else if(mode==='steam')renderer.render(oldt.scene,cam);else if(mode==='theatre')renderer.render(nutScene(),cam);else if(mode==='concert')renderer.render(rkScene(),cam);else if(mode==='ballgame')renderer.render(bbScene(),cam);else if(mode==='dance')renderer.render(dcScene(),cam);else if(mode==='soccer')renderer.render(scScene(),cam);else if(mode==='climb'&&typeof clScene==='function')renderer.render(clScene(),cam);else if(mode==='museum'&&typeof muScene==='function')renderer.render(muScene(),cam);else if(mode==='norwood'&&typeof nwoScene==='function')renderer.render(nwoScene(),cam);else if(mode==='aquarium'&&typeof aqScene==='function')renderer.render(aqScene(),cam);else if(mode==='zoo'&&typeof zoScene==='function')renderer.render(zoScene(),cam);else if(mode==='bluehills'&&typeof bhScene==='function')renderer.render(bhScene(),cam);else if(mode==='movie'&&typeof mvScene==='function')renderer.render(mvScene(),cam);else if(mode==='denver'&&typeof dvScene==='function')renderer.render(dvScene(),cam);else if(mode==='spaceport'&&typeof spScene==='function')renderer.render(spScene(),cam);else if(mode==='playball')renderer.render(pbScene(),cam);else if(mode==='kart'&&typeof krScene==='function')renderer.render(krScene(),cam);else if(mode==='ferry'&&typeof fyScene==='function')renderer.render(fyScene(),cam);else if(mode==='duckboat'&&typeof dkScene==='function')renderer.render(dkScene(),cam);else if(mode==='drumlin'&&typeof dfScene==='function')renderer.render(dfScene(),cam);else if(mode==='strider'&&typeof stScene==='function')renderer.render(stScene(),cam);else if(mode==='brick'&&typeof bkScene==='function')renderer.render(bkScene(),cam);else if(mode==='maple'&&typeof mpScene==='function')renderer.render(mpScene(),cam);else{sky.position.copy(cam.position);sunSpr.position.copy(cam.position).addScaledVector(SD,10500);WU.uT.value+=dt;renderer.render(world,cam);}
  fAcc+=(now-lastRaw)/1000;lastRaw=now;if(++fN>=(fAcc>4?20:80)){const fps=fN/fAcc;fAcc=0;fN=0;if(!window.__noAdapt&&!document.hidden){if(fps<28){if(++QUAL.slow>=(fps<20?1:2)){QUAL.slow=0;qualDown();}}else QUAL.slow=0;}}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__sim={OT,levO,otWalk,otWalkTo,TU,levU,AC_,levA,AST,SB,levS,SUBL,subStart,subView,setMode,setView,TR,FL,MT,levT,levF,joy,STN,RL,XING,APT,startFlight,setFlyView,STNP,PST,SL,setSwitch,GEO,K:{VD,VRA,BB,RG,T1,T2,R1,HP,R128,CJ,CC,ST,FHd,DJ,HE}};
LBL.forEach(sp=>sp.visible=false);
