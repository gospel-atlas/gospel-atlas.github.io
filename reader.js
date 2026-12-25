const store={
 get(k,other){try{return localStorage.getItem('atlas.'+k)??other}catch(e){return other}},
 set(k,v){try{localStorage.setItem('atlas.'+k,v)}catch(e){}}
}
function say(text){
 let el=$('#say');if(!el){el=document.createElement('div');el.id='say';el.className='sr';el.setAttribute('role','status')}
 (dlg.open?dlg:document.body).append(el);el.textContent='';setTimeout(()=>{el.textContent=text},60)
}

const sizes=[.85,1,1.15,1.3,1.5,1.75]
let sizeAt=Math.min(sizes.length-1,Math.max(0,+store.get('size',1)||0)),readMode=2
function textSize(step){
 sizeAt=Math.min(sizes.length-1,Math.max(0,sizeAt+step));page.style.setProperty('--read',sizes[sizeAt])
 for(let b of document.querySelectorAll('[data-size]'))b.disabled=+b.dataset.size<0?!sizeAt:sizeAt===sizes.length-1
 if(step){store.set('size',sizeAt);say('Text size '+Math.round(sizes[sizeAt]*100)+' percent')}
}
const sizer='<span class=sizer role=group aria-label="Text size"><button data-size=-1 aria-label="Smaller text" onclick="textSize(-1)">A<small>−</small></button><button data-size=1 aria-label="Larger text" onclick="textSize(1)">A<small>+</small></button></span>'

const bibles=['King James','American Standard']
function passageText(ref,mode){
 let clean=t=>t.replace(/\x60([^'\x60]+)'/g,'$1'),one=m=>ref+' ('+bibles[m]+')\n'+passages[ref].map(v=>v[0]+' '+clean(v[m+1])).join('\n')
 return mode===2?one(0)+'\n\n'+one(1):one(mode)
}
async function copyPassage(button,ref,mode){
 let text=passageText(ref,mode),done=false
 try{await navigator.clipboard.writeText(text);done=true}catch(e){
  let box=document.createElement('textarea'),was=document.activeElement;box.value=text;box.className='sr';box.readOnly=true;(dlg.open?dlg:document.body).append(box);box.select()
  try{done=document.execCommand('copy')}catch(_){}
  box.remove();was?.focus?.({preventScroll:true})
 }
 clearTimeout(button.timer);button.textContent=done?'Copied ✓':'Could not copy';button.classList.toggle('done',done)
 say(done?ref+' copied':'Could not copy the passage')
 button.timer=setTimeout(()=>{button.textContent='Copy';button.classList.remove('done')},1800)
}

function shelf(){
 if(!reading)return {at:i,list:events.map((e,n)=>({title:e[2],ref:e[3]})),kind:'scene'}
 let k=chosen||events[i][1],site=selected?.site||!chosen&&events[i].site&&siteAt(events[i].site).site
 let named=[...(wonders[k]||[]),...(options[k]||[])].map(q=>{let [title,ref]=q.split('|');return {title,ref}}),plainRefs=list=>list.map(r=>({title:r,ref:r.replace(/^Matt /,'Matthew ')})).filter(v=>passages[v.ref])
 for(let list of [site?plainRefs(site.r):[],named,plainRefs(cards[k].r),plainRefs(gps[k][2])]){let at=list.findIndex(v=>v.ref===reading);if(at>=0)return {at,list,kind:'reading',k,site}}
 return {at:0,list:[{title:reading,ref:reading}],kind:'reading',k,site}
}
function turner(prev,next,kind,act){
 let one=(v,d)=>v?'<button class="turn '+(d<0?'back':'on')+'" data-turn='+d+' onclick="'+act(d)+'"><span>'+(d<0?'← Previous ':'Next ')+kind+(d<0?'':' →')+'</span><b>'+v.title+'</b></button>':'<span></span>'
 return '<nav class=turns aria-label="Previous and next '+kind+'">'+one(prev,-1)+one(next,1)+'</nav>'
}
reader=function(m=2){
 let ref=reading||events[i][3],{at,list,kind,k,site}=shelf()
 readMode=m
 if(m<2){ver=m;store.set('translation',m);if($('aside select')){$('aside select').selectedIndex=m;verse()}}
 show(ref,'<p class="sub scene">'+(reading?(site?site.n:nameOf(k))+(list[at].title===ref?'':' · '+list[at].title):'Step '+(i+1)+' of '+events.length+' · '+events[i][2]+' · '+whereOf(i))+'</p>'
 +'<div class="tabs readerbar" role=toolbar aria-label="Reading options">'+[...bibles,'Compare'].map((t,j)=>'<button class="'+(m==j?'primary':'')+'" aria-pressed='+(m==j)+' onclick="reader('+j+')">'+t+'</button>').join('')+sizer+'<button class=copy onclick="copyPassage(this,\''+ref+'\','+m+')">Copy</button></div>'
 +'<div class=reading>'+(m==2?'<div class=parallel><small>King James</small><small>American Standard</small></div>':'')+passages[ref].map(([n,a,b])=>'<div class="parallel '+(m==2?'':'single')+'">'+(m==1?'':'<p>'+line(n,a)+'</p>')+(m==0?'':'<p>'+line(n,b)+'</p>')+'</div>').join('')+'</div>'
 +turner(list[at-1],list[at+1],kind,d=>'turnPage('+d+')')
 +'<button class="text onmap" onclick="readerMap()">Show '+(reading?site?site.n:nameOf(k):whereOf(i))+' on the map →</button>')
 dlg.className='wide reader';textSize(0)
}
function turnPage(d){
 let {at,list}=shelf(),next=list[at+d];if(at<0||!next)return
 if(reading)reading=next.ref
 else{let live=ui.live;ui.live=false;try{go(i+d)}finally{ui.live=live}}
 reader(readMode);dlg.classList.add('still')
 ;($('dialog [data-turn="'+d+'"]')||$('dialog [data-turn]'))?.focus({preventScroll:true});dlg.scrollTop=0
 say(next.title+'. '+next.ref)
}
function readerMap(){
 dlg.close()
 if(selected?.site)jump(selected.id);else if(reading)city(chosen||events[i][1]);else{if(compact.matches&&ui.state!=='peek')ui.set('peek');focusMap('Follow journey')}
 cv.focus({preventScroll:true})
}

function finish(){
 let box=$('aside .box')
 if(box&&!box.querySelector('.copy')){
  let row=document.createElement('div');row.className='boxtools';row.innerHTML='<button class=copy onclick="copyPassage(this,events[i][3],ver)">Copy</button>'+sizer
  row.prepend(box.lastElementChild);box.append(row)
 }
 if(!$('aside .turns')){
  let extra=''
  if(chosen&&!selected){
   let here=pt(chosen),near=keys.filter(k=>k!==chosen).map(k=>[k,len(here,pt(k))]).sort((a,b)=>a[1]-b[1]).slice(0,4)
   extra='<h3>Nearby places</h3><div class=near>'+near.map(([k,d])=>'<button class=chip onclick="city(\''+k+'\')">'+nameOf(k)+' · '+(d<1?Math.max(50,Math.round(d*20)*50)+' m':d<10?d.toFixed(1)+' km':Math.round(d)+' km')+'</button>').join('')+'</div><p class=sub>Straight-line distances between reference pins.</p>'
  }else if(!chosen)extra=turner(events[i-1]&&{title:i+'. '+events[i-1][2]},events[i+1]&&{title:(i+2)+'. '+events[i+1][2]},'step',d=>'go(i'+(d<0?'-1':'+1')+')')
  if(extra)$('aside').insertAdjacentHTML('beforeend',extra)
 }
 textSize(0)
 $('#wonder').setAttribute('aria-pressed',only);$('#slider').setAttribute('aria-valuetext','Step '+(i+1)+' of '+events.length+', '+events[i][2])
}
for(let name of ['go','city','inspectBuilding']){
 let original=window[name]
 window[name]=function(...args){
  let inside=$('aside').contains(document.activeElement)||dlg.open,before=$('aside h1')
  original.apply(this,args);finish()
  let title=$('aside h1');if(!title||title===before)return
  if(inside&&!dlg.open){title.tabIndex=-1;title.focus({preventScroll:true})}
  if(name==='go')say('Step '+(i+1)+' of '+events.length+'. '+title.textContent);else say(title.textContent)
 }
}
{let original=show;show=function(...args){original(...args);let h=$('section h2');if(h)h.id='dlgTitle'}}
aside.addEventListener('change',e=>{if(e.target.matches('.box select'))store.set('translation',ver)})
ver=+store.get('translation',0)?1:0;if($('aside select')){$('aside select').selectedIndex=ver;verse()}
textSize(0);finish()
