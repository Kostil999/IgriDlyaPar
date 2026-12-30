/* Работа без интернета. Страница берется из сети, если сеть отвечает за 3 секунды, иначе из памяти телефона.
   При замене шрифтов или иконок увеличить номер версии. */
const PRE='igry-na-dvoih-',NAME=PRE+'1';
const FILES=['./','manifest.webmanifest','fonts/dela-cyrillic.woff2','fonts/dela-latin.woff2','fonts/rubik-cyrillic.woff2','fonts/rubik-latin.woff2','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
/* на том же адресе живут и другие игры, поэтому чистим только свои записи */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith(PRE)&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const page=async()=>{
  const c=await caches.open(NAME),old=await c.match('./');
  const net=fetch('./',{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put('./',r.clone());return r});
  if(!old)return net;
  net.catch(()=>{});
  return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(r=>setTimeout(()=>r(old),3000))]);
};
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(e.request.mode==='navigate')e.respondWith(page());
  else e.respondWith(caches.open(NAME).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));
});
