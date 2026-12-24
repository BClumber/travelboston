/* Travel Boston offline cache.
   Everything the game needs is saved on the device the first time it opens.
   With a signal it fetches fresh files (so updates show up); with no signal, or a slow one, it plays from the saved copy. */
const C='travelboston-v78';
const FILES=['./','index.html','three.min.js','core.js','gfx.js','nature.js','world.js','seasons.js','aircraft.js','places.js','region.js','life.js','train.js','fly.js','flygames.js','norwood.js','model.js','tunnel.js','tunnel_rides.js','acela.js','acela_cars.js','acela_world.js','subway.js','theatre.js','concert.js','ballgame.js','dance.js','people.js','soccer.js','climb.js','museum.js','aquarium.js','steam.js','steam_world.js','steam_cars.js','movie.js','zoo.js','bluehills.js','denver.js','spaceport_world.js','spaceport.js','main.js','secrets.js','learn.js','xmas.js','xspy.js','trolley.js','kart.js','invaders.js','ferry.js','arcade.js','places_learn.js','duck.js','drumlin.js','strider.js','brick.js','maple.js','bugs.js','toddler.js','vox/index.js','vox/el.js','vox/cast.js','wake.mp4',
 'manifest.webmanifest','baloo-600.woff2','baloo-800.woff2','icon-180.png','icon-192.png','icon-512.png','icon-maskable.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>{if(!r.ok)throw 0;return c.put(f,r);})))));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const saved=req=>caches.match(req,{ignoreSearch:true}).then(m=>m||(req.mode==='navigate'?caches.match('index.html'):undefined));
/* Recorded voice lines (vox/*.mp3, ~600 small files) are not in the install list, so installing stays quick and safe.
   Each is saved the first time it plays, and the game also saves them all quietly in the background (rvWarm in core.js).
   A saved line plays straight from the device (no waiting on a slow signal); a new release clears them with the old cache. */
const voxMp3=u=>/\/vox\/([0-9a-f]+\.mp3|pack\d+\.mp3)$/.test(u.pathname);
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  if(voxMp3(new URL(q.url))){e.respondWith(caches.match(q,{ignoreSearch:true}).then(m=>m||fetch(q).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp));}return r;})));return;}
  e.respondWith(new Promise(done=>{let fin=false;const use=r=>{if(!fin&&r){fin=true;done(r);}};
    const t=setTimeout(()=>saved(q).then(use),2500);            /* slow signal: don't keep a toddler waiting */
    fetch(q).then(r=>{clearTimeout(t);if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp));use(r);}else saved(q).then(m=>use(m||r));})
      .catch(()=>{clearTimeout(t);saved(q).then(m=>use(m||Response.error()));});}));});
self.addEventListener('message',e=>{if(e.data==='check')caches.open(C).then(c=>c.keys()).then(k=>e.source.postMessage({saved:k.length>=FILES.length}));});
