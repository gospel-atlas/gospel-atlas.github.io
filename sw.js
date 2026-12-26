const VERSION='v6.6',DATA='atlas-data-3',CODE='atlas-code-',META='atlas-meta'
const code=['./','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','bible-license.txt','schema.txt','plates.css','phone.css','study.css','data.js','passages.js','plates.js','geo.js','scripture.js','sites.js','land.js','terrain.js','features.js','base.js','lanes.js','lines.js','relief.js','ground.js','evidence.js','filter.js','figures.js','country.js','atlas.js','phone.js','reader.js','search.js','keys.js','panels.js','offline.js']
const data=['heights/base.bin','land.webp','references.geojson','illustrative.geojson','ground.webp','plates.png','egypt.webp']
const root=new URL('./',location).pathname,known=new Set(code),at=name=>new URL(name,new URL(root,location)).href
const before=['region.bin','fine.bin','region-packed.bin','fine-packed.bin','south.webp','land0.webp','land1.webp','land2.webp','land3.webp','land4.webp','land5.webp']
const isOld=name=>before.includes(name)||/^relief\/[\d-]+\.webp$/.test(name)
const isData=name=>data.includes(name)||/^heights\/\d+-\d+-\d+\.bin$/.test(name)||isOld(name)
const kinds={js:/javascript/,css:/css/,html:/html/,png:/image/,svg:/image/}
const pause=ms=>new Promise(r=>setTimeout(r,ms)),hex=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('')

async function load(name){
 let r=await fetch(at(name),{cache:'no-cache',credentials:'same-origin'}),type=r.headers.get('content-type')||'',kind=name==='./'?'html':name.split('.').pop()
 if(!r.ok||(kinds[kind]?!kinds[kind].test(type):/html/.test(type)))throw Error('Unexpected answer for '+name)
 let body=await r.arrayBuffer()
 if(name==='./'&&!new TextDecoder().decode(body).includes('<title>The Gospel Atlas</title>'))throw Error('Unexpected page')
 let headers=new Headers(r.headers);headers.delete('content-encoding');headers.delete('content-length')
 return {name,body,headers}
}
async function edition(){
 let files=await Promise.all(code.map(load)),marks=await Promise.all(files.map(f=>crypto.subtle.digest('SHA-256',f.body)))
 return {files,id:hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(marks.map(hex).join()))).slice(0,16)}
}
async function current(){return (await (await caches.open(META)).match(at('current')))?.text()}
let checking=null
function refresh(){return checking||(checking=update().finally(()=>{checking=null}))}
async function update(){
 let next=await edition(),old=await current()
 if(next.id===old&&await caches.has(CODE+old))return false
 if(old){await pause(1500);if((await edition()).id!==next.id)return false}
 let box=await caches.open(CODE+next.id)
 await Promise.all(next.files.map(f=>box.put(at(f.name),new Response(f.body,{headers:f.headers}))))
 await (await caches.open(META)).put(at('current'),new Response(next.id))
 for(let key of await caches.keys())if(key.startsWith(CODE)&&key!==CODE+next.id&&key!==CODE+old)await caches.delete(key)
 return !!old
}
const tell=async m=>{for(let c of await self.clients.matchAll({includeUncontrolled:true}))c.postMessage(m)}

self.addEventListener('install',e=>e.waitUntil(refresh().then(changed=>{self.changed=changed;return self.skipWaiting()})))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(let key of await caches.keys())if(key.startsWith('atlas-data-')&&key!==DATA)await caches.delete(key)
 await self.clients.claim();if(self.changed)await tell({type:'updated',version:VERSION})
})()))

const opened=new Map()
async function fromEdition(e,name){
 let id
 if(e.request.mode==='navigate'){id=await current();opened.set(e.resultingClientId,id);if(opened.size>40)opened.delete(opened.keys().next().value)}
 else id=opened.get(e.clientId)||await current()
 return id&&await caches.match(at(name),{cacheName:CODE+id})||fetch(e.request)
}
async function fromData(e,name){
 let box=await caches.open(DATA),hit=await box.match(at(name))
 if(hit)return hit
 let r=await fetch(e.request)
 if(r.status===200&&!/html/.test(r.headers.get('content-type')||''))e.waitUntil(box.put(at(name),r.clone()).catch(()=>{}))
 return r
}
self.addEventListener('fetch',e=>{
 let u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(root))return
 let name=decodeURIComponent(u.pathname.slice(root.length));if(!name||name==='index.html')name='./'
 if(known.has(name))e.respondWith(fromEdition(e,name));else if(isData(name))e.respondWith(fromData(e,name))
})

let warming=null
async function warm(flat){
 let id=await current(),list=await (await caches.match(at(flat?'terrain.js':'land.js'),{cacheName:CODE+id})).text()
 let more=flat?[...before.slice(2),...list.match(/relief\/[\d-]+\.webp/g)]:list.match(/\b\d\d-\d+-\d+\b/g).map(n=>'heights/'+n+'.bin')
 let all=[...data,...more],box=await caches.open(DATA),have=new Set((await box.keys()).map(r=>r.url)),todo=all.filter(f=>!have.has(at(f))),left=todo.length,failed=0
 await tell({type:'offline',done:all.length-left,total:all.length})
 await Promise.all([0,1,2,3].map(async()=>{
  for(let f;f=todo.shift();){
   try{let r=await fetch(at(f));if(r.status!==200||/html/.test(r.headers.get('content-type')||''))throw 0;await box.put(at(f),r)}catch(_){failed++}
   left--;if(left%10===0||!left)await tell({type:'offline',done:all.length-left-failed,total:all.length})
  }
 }))
 let pages=await self.clients.matchAll(),now=await current(),saved=!flat&&!failed
 if(saved&&pages.length&&pages.every(p=>opened.get(p.id)===now))for(let r of await box.keys())if(isOld(r.url.slice(at('./').length)))await box.delete(r)
}
self.addEventListener('message',e=>{
 if(e.data==='check')e.waitUntil(refresh().then(changed=>changed&&tell({type:'updated',version:VERSION})).catch(()=>{}))
 if(e.data==='warm'||e.data==='warm flat')e.waitUntil(warming||(warming=warm(e.data!=='warm').catch(()=>{}).finally(()=>{warming=null})))
})
