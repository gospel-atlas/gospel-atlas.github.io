const shortcutList=[['/ or Ctrl+K, Cmd+K','Search'],['Arrow keys','Move the map'],['+ and −','Zoom in and out'],['3','3D terrain on or off'],['Shift+↑ and Shift+↓','Tilt the map more or less'],[', and .','Turn the map left and right'],['0','North at the top'],['M','Clean map: hide or show the controls'],['F','Filter by life stage or kind'],['B','Hide or show the reading panel'],['J','Hide or show the journey bar'],['R','Recenter on the scene or place'],['N and P','Next and previous journey step'],['Shift+→ and Shift+←','Next and previous journey step'],['Esc','Close a menu or card'],['?','This list']]
const readerList=[['→ and ←','Next and previous passage'],['+ and −','Larger and smaller text'],['C','Copy the passage']]
function shortcuts(){
 let table=list=>'<dl class=keylist>'+list.map(([k,t])=>'<dt><kbd>'+k+'</kbd></dt><dd>'+t+'</dd>').join('')+'</dl>'
 show('Keyboard shortcuts',table(shortcutList)+'<h3>In the scripture reader</h3>'+table(readerList)+'<p class=sub>Arrow keys scroll the reading panel after you click in it. Click the map or press R to steer the map again.</p>')
}
{let original=method;method=function(){original();let b=document.createElement('button');b.className='keyhelp';b.textContent='Keyboard shortcuts';b.onclick=shortcuts;$('section').append(b)}}

const arrows={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},held=new Set()
const pressedAt={}
let drift=[0,0],driftAt=0,reading_panel=false
document.addEventListener('pointerdown',e=>{reading_panel=aside.contains(e.target)},true)
function steer(t){
 let dt=Math.min(64,Math.max(1,t-driftAt)),want=[0,0];driftAt=t
 for(let k of held){want[0]+=arrows[k][0];want[1]+=arrows[k][1]}
 let ease=1-Math.exp(-dt/75);drift=drift.map((v,n)=>v+(want[n]*.72-v)*ease)
 let m=middle();hold(worldPoint(...m),[m[0]-drift[0]*dt,m[1]-drift[1]*dt],cam[2])
 if(held.size||Math.hypot(...drift)>.02)frame=steer.run=requestAnimationFrame(steer);else{drift=[0,0];steer.run=0}
}
function press(key){
 stop();touched=true
 if(calm.matches){let m=middle(),[x,y]=arrows[key];cancelAnimationFrame(frame);return hold(worldPoint(...m),[m[0]-x*90,m[1]-y*90],cam[2])}
 if(!held.has(key))pressedAt[key]=performance.now()
 held.add(key)
 if(steer.run&&steer.run===frame)return
 cancelAnimationFrame(frame);wheel=null;gliding=0;driftAt=performance.now();frame=steer.run=requestAnimationFrame(steer)
}
addEventListener('keyup',e=>{let key=e.key;setTimeout(()=>{if(pressedAt[key]!==undefined&&performance.now()-pressedAt[key]>=115)held.delete(key)},Math.max(0,120-(performance.now()-pressedAt[key]||0)));if(e.key==='Meta'||e.key==='Shift')held.clear()});addEventListener('blur',()=>held.clear())
document.onkeydown=e=>{
 let key=e.key.length===1?e.key.toLowerCase():e.key,typing=e.target.matches?.('input:not([type=range]),textarea,select')
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&key==='k'){e.preventDefault();return search()}
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return
 if(key==='/'&&!typing){e.preventDefault();return search()}
 if(typing)return
 let act=run=>{e.preventDefault();run()}
 if(dlg.open){
  if(!dlg.classList.contains('reader'))return
  if(key==='ArrowRight'||key==='ArrowLeft')act(()=>turnPage(key==='ArrowRight'?1:-1))
  else if(key==='+'||key==='=')act(()=>textSize(1));else if(key==='-'||key==='_')act(()=>textSize(-1))
  else if(key==='c')act(()=>$('.readerbar .copy').click())
  return
 }
 if(e.key==='Escape'&&selected)return city(selected.properties.place)
 if(e.shiftKey&&(key==='ArrowRight'||key==='ArrowLeft'))return act(()=>hop(key==='ArrowRight'?1:-1))
 if(key==='n'||key==='p')return act(()=>hop(key==='n'?1:-1))
 if(key==='?')return act(shortcuts)
 if(key==='3')return act(changeTilt)
 if(free()){
  if(e.shiftKey&&(key==='ArrowUp'||key==='ArrowDown'))return act(()=>swing(turn,Math.max(0,Math.min(steepest,lean+(key==='ArrowUp'?.17:-.17))),260))
  if(key===','||key==='.')return act(()=>swing(turn+(key===','?-.35:.35),lean,300))
  if(key==='0')return act(()=>swing(0,lean))
 }
 if(key==='r')return act(()=>{reading_panel=false;$('[aria-label="Center on scene"]').click()})
 let step=e.repeat?1.12:1.55
 if(key==='+'||key==='=')return act(()=>zoom(step));if(key==='-'||key==='_')return act(()=>zoom(1/step))
 if(arrows[key]&&!e.target.matches?.('input')&&!aside.contains(document.activeElement)&&!reading_panel)act(()=>press(key))
}
new MutationObserver(()=>$('#play').setAttribute('aria-label',timer?'Pause journey':'Play journey')).observe($('#play'),{childList:true})

let pinched=null
cv.addEventListener('gesturestart',e=>{if(fingers.size)return;let r=cv.getBoundingClientRect(),p=[e.clientX-r.left,e.clientY-r.top];cancelAnimationFrame(frame);wheel=null;stop();touched=true;pinched={p,P:worldPoint(...p),s:cam[2]}})
cv.addEventListener('gesturechange',e=>{if(pinched&&!fingers.size)hold(pinched.P,pinched.p,pinched.s*e.scale)})
cv.addEventListener('gestureend',()=>{pinched=null})
for(let [target,type] of [[document,'visibilitychange'],[window,'pageshow']])target.addEventListener(type,()=>{held.clear();if(!document.hidden){ground.recover();draw()}})
$('.skip').onclick=e=>{e.preventDefault();if(compact.matches)ui.raise();aside.focus({preventScroll:true})}
