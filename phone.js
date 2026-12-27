const body=document.body,page=document.documentElement,mini=$('#grip'),aside=$('aside'),foot=$('footer'),dock=$('#dock')
const side=matchMedia('(min-width:600px)')
const drawer=document.createElement('div');drawer.id='drawer';drawer.setAttribute('role','region');drawer.setAttribute('aria-label','Place and journey card')
const ui=(()=>{
 let state='peek',seen=0,live=false,opened=false
 function height(name){
  let tall=drawer.offsetHeight,safe=safeBottom(),peek=dock.offsetHeight+safe
  if(name==='bare')return 18+safe
  if(name==='peek')return peek
  if(name==='full')return tall
  return Math.min(tall,Math.max(peek+170,Math.round(innerHeight*(innerHeight<520?.64:.45))))
 }
 function clear(){
  if(!compact.matches){pad=[0,0,0,0];return}
  if(side.matches){
   let wide=state==='half'||state==='full'
   pad=[wide?10:0,0,24,wide?drawer.getBoundingClientRect().right+6:0];return
  }
  pad=[state==='bare'?0:Math.round($('#layers').offsetTop+44),0,height(state==='full'?'half':state),0]
 }
 function lift(v){seen=v;page.style.setProperty('--lift',v+'px')}
 function set(next){
  state=next;if(next==='half'||next==='full')opened=true
  body.classList.toggle('open',next==='half'||next==='full')
  body.classList.toggle('full',next==='full');body.classList.toggle('bare',next==='bare')
  let shut=compact.matches&&(next==='peek'||next==='bare')
  aside.inert=shut;foot.inert=shut
  $('#finder').inert=$('.float').inert=$('#layers').inert=compact.matches&&next==='bare'
  $('#backOne').inert=$('#forwardOne').inert=next==='bare'
  if(next!=='full')aside.scrollTop=0
  lift(height(next));clear();caption()
  mini.setAttribute('aria-expanded',!shut)
 }
 function caption(){
  let title=aside.querySelector('h1')?.textContent||'The Gospel Atlas',b=$('#placeTitle')
  b.textContent=title
  body.classList.toggle('shorttitle',compact.matches&&b.scrollWidth<=b.clientWidth)
  let what=selected?.site?surety[selected.site.c][0]:selected?'Building record':chosen?'Place guide':'Step '+(i+1)+' of '+events.length+' · '+whereOf(i)
  $('#hint').textContent=timer?'Playing · Tap the map to stop':state==='bare'||!opened?what+' · Swipe up':what
  mini.setAttribute('aria-label',title+'. '+what+'. '+(body.classList.contains('open')?'Close details':'Open details'))
  $('#backOne').disabled=hopTo(-1)<0;$('#forwardOne').disabled=hopTo(1)<0
 }
 return {set,lift,height,caption,clear,
  get state(){return state},get seen(){return seen},get live(){return live},set live(v){live=v},
  raise(){if(state==='peek'||state==='bare')set('half')},
  lower(){if(state==='half'||state==='full'&&!side.matches)set('peek')},
  blank(){set(state==='peek'?'bare':'peek')}
 }
})()
const probe=document.createElement('i');probe.style.cssText='position:fixed;visibility:hidden;height:env(safe-area-inset-bottom,0px)';body.append(probe)
function safeBottom(){return probe.offsetHeight}
function arrange(){
 if(compact.matches){if(aside.parentNode!==drawer){$('main').append(drawer);drawer.append(dock,foot,aside)}}
 else if(aside.parentNode===drawer){$('main').append(aside,dock);$('main').after(foot);drawer.remove()}
}
new MutationObserver(()=>ui.caption()).observe(aside,{childList:true})
new MutationObserver(()=>ui.caption()).observe($('#play'),{childList:true})

let pull=null,swallow=0
function pullStart(x,y,target){
 pull={x,y,from:ui.seen,on:false,done:false,text:aside.contains(target),trail:[[performance.now(),y]]}
}
function pullMove(x,y,e){
 if(!pull||pull.done)return
 let dx=x-pull.x,dy=y-pull.y
 if(!pull.on){
  if(pull.text&&ui.state==='full'){
   if(dy<=0||aside.scrollTop>0||Math.abs(dx)>Math.abs(dy)){if(Math.hypot(dx,dy)>5)pull.done=true;return}
   e.cancelable&&e.preventDefault()
  }
  if(Math.abs(dy)<6)return
  pull.on=true;pull.y+=dy>0?6:-6;dy=y-pull.y;body.classList.add('dragging')
 }
 if(e.cancelable)e.preventDefault()
 let t=performance.now();pull.trail.push([t,y]);while(t-pull.trail[0][0]>90&&pull.trail.length>2)pull.trail.shift()
 ui.lift(Math.max(ui.height('bare'),Math.min(ui.height('full'),pull.from-dy)))
}
function pullEnd(cancelled){
 let p=pull;pull=null
 if(!p?.on)return
 swallow=performance.now();body.classList.remove('dragging')
 let a=p.trail[0],b=p.trail[p.trail.length-1],v=performance.now()-b[0]>80||b[0]===a[0]?0:(a[1]-b[1])/(b[0]-a[0])
 let stops=['peek','half','full'],at=ui.seen
 if(cancelled)return ui.set(ui.state)
 let near=stops.reduce((m,k)=>Math.abs(ui.height(k)-at-v*140)<Math.abs(ui.height(m)-at-v*140)?k:m)
 if(v>.35)near=stops.find(k=>ui.height(k)>at+2&&ui.height(k)>=ui.height(near))||'full'
 if(v<-.35)near=[...stops].reverse().find(k=>ui.height(k)<at-2&&ui.height(k)<=ui.height(near))||'peek'
 reveal(near)
}
const loose=t=>t.closest?.('input,select,.tnbox')
drawer.addEventListener('touchstart',e=>{if(e.touches.length===1&&!loose(e.target))pullStart(e.touches[0].clientX,e.touches[0].clientY,e.target);else if(pull?.on)pullEnd(true);else pull=null},{passive:true})
drawer.addEventListener('touchmove',e=>pullMove(e.touches[0].clientX,e.touches[0].clientY,e),{passive:false})
drawer.addEventListener('touchend',()=>pullEnd(false));drawer.addEventListener('touchcancel',()=>pullEnd(true))
dock.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='mouse'||e.button)return
 pullStart(e.clientX,e.clientY,dock)
 let move=e=>pullMove(e.clientX,e.clientY,e),up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);pullEnd(false)}
 addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)
})
drawer.addEventListener('click',e=>{if(performance.now()-swallow<60){e.preventDefault();e.stopPropagation()}},true)
function reveal(next){
 let P=selected?selected.centre:chosen?pt(chosen):spot(i),[x,y]=viewPoint(P),shown=x>0&&x<W&&y>0&&y<H
 ui.set(next);if(shown&&next==='half')showPoint(P)
}
mini.onclick=()=>reveal(ui.state==='bare'?'peek':ui.state==='peek'?'half':'peek')
aside.addEventListener('wheel',e=>{if(compact.matches&&ui.state==='half'&&e.deltaY>0)ui.set('full')},{passive:true})
aside.addEventListener('focusin',e=>{if(compact.matches&&ui.state==='half'&&e.target.matches(':focus-visible')&&e.target.getBoundingClientRect().bottom>innerHeight)ui.set('full')})
document.addEventListener('keydown',e=>{if(compact.matches&&e.key==='Escape'&&!dlg.open&&ui.state!=='peek'){ui.set('peek');e.stopImmediatePropagation()}},true)

for(let name of ['city','inspectBuilding','go']){
 let original=window[name]
 window[name]=function(...args){
  if(compact.matches&&ui.live&&(name!=='go'||dlg.open)){dlg.close();if(ui.state==='full')ui.set('half');else ui.raise()}
  return original.apply(this,args)
 }
}
{let original=toggle;toggle=function(){if(!timer&&compact.matches&&ui.state!=='bare')ui.set('peek');original()}}
let recenter=$('[aria-label="Center on scene"]');recenter.innerHTML='<span>◎</span>'

function mapOptions(){
 let view=$('#view').value,go=v=>'<button aria-current="'+(v===view)+'" onclick="dlg.close();ui.lower();focusMap(\''+v+'\')">'+v+'</button>'
 let flip=(id,label,note,on,act)=>'<button class=switch id="'+id+'" role=switch aria-checked="'+on+'" onclick="'+act+';layerState()"><span>'+label+'<small>'+note+'</small></span><i></i></button>'
 show('Map view and layers','<div class=choices>'+['Region','Follow journey','Jerusalem','Galilee','Bethlehem'].map(go).join('')+'<button onclick="registry()">Buildings</button><button onclick="filterPanel()">Filter by life stage</button></div><h3>Layers</h3>'
 +flip('l3d','3D terrain','Tilt the land to see the hills',tilted,'changeTilt()')
 +flip('lsites','Gospel sites','Traditional, disputed and unknown places',showSites,"toggleLayer('sites')")
 +flip('lland','Landscape and roads','Illustrative fields, terraces, groves, flocks and paths',showLand,"toggleLayer('land')")
 +flip('lwonder','Wonders only','Show only places with a Gospel wonder',only,"$('#wonder').click()")
 +flip('lhomes','Inferred homes','Illustrative buildings with no historical match',showInfill,'toggleContext().then(layerState)')
 +'<h3>Key</h3><p class=sub><span style="color:#135450">●</span> Mapped site　<span style="color:#93451e">◆</span> Estimated plan　<span style="color:#d9a02c">●</span> Gospel wonder, while Wonders only is on</p><p class="sub legendlist">'+Object.keys(surety).map(c=>sign(c)+surety[c][0]).join('<br>')+'</p><p class=sub>Showing '+$('#wide').textContent+'</p><h3>Moving around</h3><p class=sub>Drag to move and pinch to zoom. Twist two fingers to turn the map, and slide them up or down together to tilt it. The compass brings north back to the top. Double-tap to zoom in, tap with two fingers to zoom out, or double-tap and slide for one-handed zoom. Tap empty map, or the crossed eye, to hide the controls.</p>')
}
function layerState(){
 for(let [id,on] of [['l3d',tilted],['lwonder',only],['lhomes',showInfill]])document.getElementById(id)?.setAttribute('aria-checked',on)
}
function atlasMenu(){
 show('The Gospel Atlas','<div class=choices>'+[...document.querySelectorAll('nav button')].map((b,j)=>'<button onclick="document.querySelectorAll(\'nav button\')['+j+'].click()">'+b.textContent+'</button>').join('')+'</div><p class=sub>Swipe the card at the bottom upward to read about the selected place or use the journey slider.</p>')
}

dlg.addEventListener('click',e=>{if(!compact.matches||e.target!==dlg)return;let r=dlg.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right)dlg.close()})
let drop=null
dlg.addEventListener('touchstart',e=>{
 drop=null;if(!compact.matches)return
 if(e.touches.length===1&&!loose(e.target)&&dlg.scrollTop<=0)drop={x:e.touches[0].clientX,y:e.touches[0].clientY,t:performance.now(),on:false,d:0}
},{passive:true})
dlg.addEventListener('touchmove',e=>{
 if(!drop||e.touches.length>1)return
 let dy=e.touches[0].clientY-drop.y,dx=e.touches[0].clientX-drop.x
 if(!drop.on){if(dy<=0||Math.abs(dx)>dy){if(Math.hypot(dx,dy)>5)drop=null;return}if(e.cancelable)e.preventDefault();if(dy<6)return;drop.on=true;dlg.classList.add('dragged');dlg.style.transition='none'}
 if(e.cancelable)e.preventDefault();drop.d=Math.max(0,dy-6);dlg.style.transform='translateY('+drop.d+'px)'
},{passive:false})
function dropEnd(e){
 let g=drop;drop=null;if(!g?.on)return
 let fast=g.d/(performance.now()-g.t)>.5&&g.d>24
 if(e.type==='touchend'&&(fast||g.d>Math.min(140,dlg.offsetHeight*.35)))dlg.close()
 else{dlg.style.transition='transform .2s';dlg.style.transform=''}
}
dlg.addEventListener('touchend',dropEnd);dlg.addEventListener('touchcancel',dropEnd)
dlg.addEventListener('close',()=>{dlg.style.transform=dlg.style.transition='';dlg.classList.remove('dragged')})

let zoomed=null
dlg.addEventListener('touchstart',e=>{
 let box=e.target.closest?.('.figure');zoomed=null
 if(!compact.matches||!box||e.touches.length!==2)return
 let [a,b]=e.touches,art=box.querySelector('svg'),r=box.getBoundingClientRect(),w=art.getBoundingClientRect().width
 zoomed={box,art,w,h:art.getBoundingClientRect().height,d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),x:box.scrollLeft+(a.clientX+b.clientX)/2-r.left,y:box.scrollTop+(a.clientY+b.clientY)/2-r.top}
},{passive:true})
dlg.addEventListener('touchmove',e=>{
 if(!zoomed||e.touches.length!==2)return
 e.preventDefault()
 let g=zoomed,[a,b]=e.touches,r=g.box.getBoundingClientRect(),w=Math.max(r.width,Math.min(2600,g.w*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/g.d)),k=w/g.w
 g.box.style.maxHeight='70dvh';Object.assign(g.art.style,{width:w+'px',height:w*(g.art.viewBox.baseVal.height/g.art.viewBox.baseVal.width)+'px',minWidth:0,minHeight:0,maxHeight:'none'})
 g.box.scrollLeft=g.x*k-((a.clientX+b.clientX)/2-r.left);g.box.scrollTop=g.y*k-((a.clientY+b.clientY)/2-r.top)
},{passive:false})
for(let type of ['gesturestart','gesturechange'])document.addEventListener(type,e=>{if(compact.matches||e.target===cv)e.preventDefault()},{passive:false})

function layout(first){
 arrange();if(!compact.matches)dlg.close()
 ui.set(compact.matches&&!first?(ui.state==='bare'?'peek':ui.state):'peek')
}
compact.onchange=()=>{layout();resize()}
side.onchange=()=>layout()
new ResizeObserver(()=>{if(compact.matches&&!pull)ui.set(ui.state)}).observe($('#map'))
layout(true)
if(!free()&&compact.matches){tilted=false;$('#tilt').setAttribute('aria-pressed',false)}
if(compact.matches){resize();cam=target=solve(pt('Jerusalem'),middle(),center('Jerusalem',1.78)[2])}
draw()
for(let type of ['pointerdown','keydown'])addEventListener(type,()=>{ui.live=true},{capture:true,once:true})
