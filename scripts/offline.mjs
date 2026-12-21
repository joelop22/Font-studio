import fs from 'node:fs';
import path from 'node:path';
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
const files=['./',...walk('dist').map(p=>'./'+p.replaceAll('\\','/').slice(5))];
const version='typeva-'+Date.now();
fs.writeFileSync('dist/sw.js',`const CACHE=${JSON.stringify(version)},FILES=${JSON.stringify(files)};self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('typeva-')&&k!==CACHE).map(k=>caches.delete(k))))));self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;event.respondWith(caches.match(event.request,{ignoreVary:true}).then(hit=>hit||(event.request.mode==='navigate'?caches.match(new URL('./index.html',self.location.href).href):null)).then(hit=>hit||fetch(event.request)));});`);
console.log('Offline cache generated for '+files.length+' application assets.');
