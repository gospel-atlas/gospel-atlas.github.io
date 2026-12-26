const offline={text:'Offline copy: not available in this browser.'}
function offlineNote(text){offline.text=text;let el=document.getElementById('offlineNote');if(el)el.textContent=text}
function toast(text,label,act){
 document.getElementById('toast')?.remove()
 let el=document.createElement('div');el.id='toast';el.setAttribute('role','status')
 let words=document.createElement('span');words.textContent=text;el.append(words)
 if(label){let b=document.createElement('button');b.textContent=label;b.onclick=act;el.append(b)}
 let x=document.createElement('button');x.textContent='✕';x.setAttribute('aria-label','Dismiss');x.onclick=()=>el.remove();el.append(x)
 ;(dlg.open?dlg:document.body).append(el)
 return el
}
{let original=method;method=function(){original();let p=document.createElement('p');p.id='offlineNote';p.className='sub';p.textContent=offline.text;$('section').append(p)}}
;(()=>{
 let sw;try{sw=navigator.serviceWorker}catch(e){}
 let host=location.hostname
 if(!sw||!isSecureContext||!/^https?:$/.test(location.protocol)||/; wv\)/.test(navigator.userAgent)||/(^|\.)androidplatform\.net$/.test(host))return
 if(/[?&]nosw\b/.test(location.search)){
  sw.getRegistrations().then(all=>Promise.all(all.filter(r=>r.scope===new URL('./',location).href).map(r=>r.unregister()))).then(()=>caches.keys()).then(keys=>Promise.all(keys.filter(k=>k.startsWith('atlas-')).map(k=>caches.delete(k)))).then(()=>sw.controller?location.reload():offlineNote('Offline copy: removed from this browser.')).catch(()=>{})
  return
 }
 offlineNote('Offline copy: getting ready.')
 sw.addEventListener('message',e=>{
  let m=e.data||{}
  if(m.type==='offline')offlineNote(m.done>=m.total?'Offline copy: ready. The whole atlas opens without a connection. Hills far from the Gospel places are a little less sharp there, unless you have looked at them before.':'Offline copy: saving map files, '+Math.round(100*m.done/m.total)+'% done.')
  if(m.type==='updated')toast('A newer version of the atlas is ready.','Refresh',()=>location.reload())
 })
 let begin=async()=>{
  try{
   let had=!!sw.controller
   await sw.register('sw.js',{updateViaCache:'none'})
   let ready=await sw.ready
   if(navigator.onLine===false)return offlineNote('You are offline and using the saved copy.')
   if(had)ready.active.postMessage('check')
   if(navigator.connection?.saveData)return offlineNote('Offline copy: places you have opened. Data saver is on, so the rest is not downloaded.')
   let fill=()=>sw.controller?.postMessage(free()?'warm':'warm flat')
   ready.active.postMessage(free()?'warm':'warm flat')
   sw.addEventListener('controllerchange',fill)
  }catch(e){offlineNote('Offline copy: not available in this browser.')}
 }
 let start=()=>later(()=>setTimeout(begin,1200))
 if(document.readyState==='complete')start();else addEventListener('load',start,{once:true})
})()
