'use strict';
/* =====================================================================
   REPORT A BUG. A grown-up form (🐞 on the home screen, and in the secret panel): what went wrong, where, and an
   optional screenshot from the phone's photos. It fills in by itself which game and screen was open, the phone's
   screen size and turn, and the version. Reports are kept on this phone (it's a website with no server), and each
   one can be sent with the phone's Share button (text, email, or paste it to Claude) or copied.
   ===================================================================== */
(function(){
const KEY='tb-bugs',VER=()=>{const v=$('ver');return v?v.textContent:'';};
let last={mode:'menu',at:0,ov:''};
/* remember the last game screen, so a report made from the home screen still says where the bug was */
function where(){const m=typeof mode!=='undefined'?mode:'?';let ov='';[['#ar:not(.hide)','arcade '+((window.AR&&AR.k)||'')],['#xs:not(.hide)','X-ray I Spy'],['#tr:not(.hide)','trolley'],['#spi:not(.hide)','Space Patrol'],['#lp:not(.hide)','learning place']].forEach(q=>{try{if(document.querySelector(q[0]))ov=q[1];}catch(e){}});
  const view=m==='tunnel'&&typeof TU!=='undefined'?(' · '+['minivan','bus','fire truck','ambulance'][TU.veh]+', '+TU.view+' view'):m==='kart'&&typeof KR!=='undefined'&&KR.lv?' · '+KR.lv:'';return m+view+(ov?' · '+ov:'');}
setInterval(()=>{try{const w=where();if(!/^menu$/.test(w))last={w,at:Date.now()};}catch(e){}},2000);
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'[]');}catch(e){return[];}}
function save(a){try{localStorage.setItem(KEY,JSON.stringify(a));return true;}catch(e){return false;}}
function text(r){return '🐞 Travel Boston bug report\n'+'When: '+new Date(r.t).toLocaleString()+'\nWhere: '+r.where+'\nWhat happened: '+r.what+(r.want?'\nWhat should happen: '+r.want:'')+'\nPhone: '+r.dev+'\nVersion: '+r.ver;}
function dev(){const s=screen||{};return innerWidth+'x'+innerHeight+' '+(innerWidth<innerHeight?'portrait':'landscape')+', dpr '+(devicePixelRatio||1)+', '+(/iPhone|iPad/.test(navigator.userAgent)?'iPhone/iPad':/Android/.test(navigator.userAgent)?'Android':'desktop')+(/CriOS|Chrome/.test(navigator.userAgent)?' Chrome':/Safari/.test(navigator.userAgent)?' Safari':'');}
async function share(r){const t=text(r);try{if(navigator.share){const d={title:'Travel Boston bug',text:t};if(r.img&&navigator.canShare){const b=await (await fetch(r.img)).blob(),f=new File([b],'bug-screenshot.jpg',{type:'image/jpeg'});if(navigator.canShare({files:[f]}))d.files=[f];}await navigator.share(d);return;}}catch(e){if(e&&e.name==='AbortError')return;}copy(t);}
function copy(t){const done=()=>flash('📋 Copied. Paste it in a text, an email, or to Claude.');try{navigator.clipboard.writeText(t).then(done,()=>{fallback(t);done();});}catch(e){fallback(t);done();}}
function fallback(t){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();}
function flash(m){const f=$('bgFlash');f.textContent=m;f.style.opacity=1;clearTimeout(flash.t);flash.t=setTimeout(()=>f.style.opacity=0,2600);}
/* a screenshot picked from the phone's photos, shrunk so it fits in the phone's storage */
function shrink(file,cb){const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,720/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k|0;c.height=im.height*k|0;c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.7));};im.src=rd.result;};rd.readAsDataURL(file);}
function css(){if($('bg'))return;const st=document.createElement('style');st.textContent=
  '#bg{position:fixed;inset:0;z-index:80;background:#0b1430f2;color:#1b2550;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:max(14px,env(safe-area-inset-top)) 12px 30px;font-family:inherit}#bg.hide{display:none}'+
  '#bg .w{background:#fff;border-radius:22px;max-width:560px;width:100%;padding:16px 16px 18px;box-shadow:0 10px 30px #0008}#bg h2{margin:0 0 4px;font-size:24px}#bg .sub{margin:0 0 12px;opacity:.75;font-size:14px}'+
  '#bg label{display:block;font-weight:800;font-size:15px;margin:10px 0 4px}#bg textarea,#bg select{width:100%;box-sizing:border-box;border:2px solid #c9d3e6;border-radius:12px;padding:10px;font:inherit;font-size:16px;color:#1b2550;background:#f7f9fd}#bg textarea{min-height:84px;resize:vertical}'+
  '#bg .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#bg button{min-height:48px;padding:0 16px;border-radius:14px;font-weight:800;font-size:16px;background:#e8eefb;color:#1b2550;touch-action:manipulation}#bg button.p{background:#2e9e57;color:#fff}#bg button.s{background:#3b6fe0;color:#fff}#bg button.x{background:#c0392b;color:#fff}'+
  '#bg .auto{font-size:13px;background:#f1f4fa;border-radius:10px;padding:8px 10px;margin-top:10px;line-height:1.45}#bg img.sh{max-width:120px;max-height:120px;border-radius:8px;margin-top:6px;display:block}'+
  '#bg .list{margin-top:16px;border-top:2px solid #e3e8f2;padding-top:10px}#bg .it{border:2px solid #e3e8f2;border-radius:14px;padding:10px;margin-top:8px;font-size:14px}#bg .it b{display:block;font-size:15px}#bg .it .row{margin-top:8px}#bg .it button{min-height:40px;font-size:14px;padding:0 12px}'+
  '#bgFlash{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#1b2550;color:#fff;border-radius:14px;padding:10px 16px;font-weight:800;z-index:81;opacity:0;transition:opacity .3s;pointer-events:none;max-width:90vw;text-align:center}';
  document.head.appendChild(st);const d=document.createElement('div');d.id='bg';d.className='hide';
  d.innerHTML='<div class="w"><h2>🐞 Report a bug</h2><p class="sub">For grown-ups. Tell what went wrong; the game fills in the rest.</p>'+
   '<label for="bgWhere">Where was it?</label><select id="bgWhere"></select>'+
   '<label for="bgWhat">What happened?</label><textarea id="bgWhat" placeholder="Example: In portrait, the Next block is cut off in Container Stacker."></textarea>'+
   '<label for="bgWant">What should happen? (optional)</label><textarea id="bgWant" style="min-height:56px"></textarea>'+
   '<label>Screenshot (optional)</label><input id="bgImg" type="file" accept="image/*"><img class="sh hide" id="bgPrev" alt="">'+
   '<div class="auto" id="bgAuto"></div>'+
   '<div class="row"><button class="p" id="bgSave">💾 Save report</button><button class="s" id="bgSend">📤 Save and send</button><button id="bgClose">Close</button></div>'+
   '<div class="list" id="bgList"></div></div>';
  document.body.appendChild(d);const f=document.createElement('div');f.id='bgFlash';document.body.appendChild(f);
  let img='';$('bgImg').onchange=e=>{const fl=e.target.files&&e.target.files[0];if(!fl)return;shrink(fl,u=>{img=u;const p=$('bgPrev');p.src=u;p.classList.remove('hide');});};
  const make=()=>{const what=$('bgWhat').value.trim();if(!what){flash('Tell what happened first 🙂');$('bgWhat').focus();return null;}
    const r={t:Date.now(),where:$('bgWhere').value,what,want:$('bgWant').value.trim(),dev:dev(),ver:VER(),img};const a=load();a.unshift(r);if(!save(a)){r.img='';a[0]=r;save(a);}
    $('bgWhat').value=$('bgWant').value='';$('bgImg').value='';img='';$('bgPrev').classList.add('hide');list();return r;};
  $('bgSave').onclick=()=>{if(make())flash('💾 Saved on this phone.');};$('bgSend').onclick=()=>{const r=make();if(r)share(r);};$('bgClose').onclick=close;}
function list(){const a=load(),L=$('bgList');if(!a.length){L.innerHTML='<p class="sub" style="margin:0">No saved reports yet.</p>';return;}
  L.innerHTML='<b style="font-size:16px">Saved reports ('+a.length+')</b><div class="row"><button class="s" id="bgAll">📤 Send all</button><button id="bgCopyAll">📋 Copy all</button><button class="x" id="bgClear">🗑️ Clear all</button></div>'+
   a.map((r,i)=>'<div class="it"><b>'+esc(r.what.slice(0,90))+'</b>'+esc(r.where)+' · '+new Date(r.t).toLocaleDateString()+(r.img?' · 📷':'')+'<div class="row"><button data-s="'+i+'">📤 Send</button><button data-c="'+i+'">📋 Copy</button><button data-d="'+i+'">✓ Fixed / remove</button></div></div>').join('');
  $('bgAll').onclick=()=>{const t=a.map(text).join('\n\n----------\n\n');if(navigator.share)navigator.share({title:'Travel Boston bugs',text:t}).catch(e=>{if(!e||e.name!=='AbortError')copy(t);});else copy(t);};
  $('bgCopyAll').onclick=()=>copy(a.map(text).join('\n\n----------\n\n'));
  $('bgClear').onclick=()=>{if(confirmClear()){save([]);list();}};
  L.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>share(a[+b.dataset.s]));L.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>copy(text(a[+b.dataset.c])));
  L.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{a.splice(+b.dataset.d,1);save(a);list();});}
let clr=0;function confirmClear(){if(Date.now()-clr<3000)return true;clr=Date.now();flash('Tap 🗑️ again to delete them all');return false;}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PLACES=['Home screen','Drive the Train','Fly the Plane','Fast Train (Acela)','Old-Time Train','Subway','Car Ride','Model Trains','Boston Grand Prix (race)','Container Stacker (Tetris)','Arcade game','Ferry','Duck boat','Drumlin Farm','Strider bike','Learning places','X-ray I Spy','Trolley Zoom','Space Patrol','Lessons','Something else'];
let paused0=false;
function open(){css();const w=where(),recent=last.w&&Date.now()-last.at<15*60*1000?last.w:'',cur=w!=='menu'?w:recent;const sel=$('bgWhere');sel.innerHTML='';
  const opts=(cur?['Right here: '+cur]:[]).concat(PLACES);opts.forEach(o=>{const op=document.createElement('option');op.textContent=o;sel.appendChild(op);});
  $('bgAuto').innerHTML='<b>Filled in for you:</b><br>Screen: '+esc(cur||'home screen')+'<br>Phone: '+esc(dev())+'<br>Version: '+esc(VER());
  paused0=!!window.__quizOpen;window.__quizOpen=true;$('bg').classList.remove('hide');list();}
function close(){$('bg').classList.add('hide');if(!paused0)window.__quizOpen=false;}
window.bugOpen=open;
/* the 🐞 button on the home screen */
function hook(){const row=$('mrow');if(!row||$('bset'))return;const b=document.createElement('button');b.id='bset';b.setAttribute('aria-label','Report a bug');b.innerHTML='🐞<span class="l"> Bug</span>';b.onclick=()=>{try{audioInit();}catch(e){}open();};row.appendChild(b);}
if(document.readyState==='loading')addEventListener('DOMContentLoaded',hook);else hook();
})();
