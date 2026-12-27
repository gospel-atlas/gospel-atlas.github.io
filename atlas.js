let renderPending=false,quietStep=false
function loadImg(s,priority){
 let img=new Image;img.decoding='async'
 let done=()=>{img.ready=!!img.naturalWidth;img.warm=performance.now();ground.refresh();if(W&&!renderPending){renderPending=true;requestAnimationFrame(()=>{renderPending=false;draw()})}}
 img.onload=()=>{img.decode?img.decode().then(done,done):done()}
 img.want=level=>{if(img.asked)return;img.asked=true;if(level)img.fetchPriority=level;img.src=s};if(priority)img.want(priority);return img}
let homesIn;const homes=new Promise(r=>{homesIn=r})
function opening(){
 return Promise.race([new Promise(r=>setTimeout(r,6000)),new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0))).then(()=>Promise.all([[tint],...layers].filter(([img])=>img.asked&&!img.complete).map(([img])=>new Promise(r=>{img.addEventListener('load',r);img.addEventListener('error',r)}))))])
}
function later(job){
 let began=performance.now();(function wait(){
  let busy=free()?!detail||!tint.complete:!coarse||layers.some(([img])=>img.asked&&!img.complete)
  if(busy&&performance.now()-began<12000)return setTimeout(wait,150)
  window.requestIdleCallback?requestIdleCallback(job,{timeout:1500}):setTimeout(job,60)
 })()
}
const tint=loadImg('land.webp','high')
land.unshift(['south.webp',9,302,203,9,11]);let layers=land.map(([f,z,x,y,w,h])=>[loadImg(f),U*(x/2**z-ox),U*(y/2**z-oy),w*U/2**z,h*U/2**z,z])

let pad=[0,0,0,0]
const roomX=()=>W-pad[1]-pad[3],roomY=()=>H-pad[0]-pad[2],middle=()=>[pad[3]+roomX()/2,pad[0]+roomY()/2]
function fit(){return Math.min(roomX()/225,roomY()/500)}
const lean3D=()=>coarse&&tilted?.56:0
function edges(){let [l,t,w,h]=extent();return [l+2,t+2,l+w-2,t+h-2]}
function floor(){
 let [l,t,r,b]=edges();if(!free()){let k=lean3D();return Math.max(W/(r-l),H/((b-t)*Math.sqrt(1-k*k)-4*k))*1.0005}
 let a=Math.abs(Math.cos(turn)),d=Math.abs(Math.sin(turn));return Math.max((a*W+d*H)/(r-l),(d*W+a*H)/(b-t))*1.0005
}
function confine([x,y,s]){
 s=Math.max(floor(),s)
 let [l,t,r,b]=edges()
 if(free()){
  let a=Math.abs(Math.cos(turn)),d=Math.abs(Math.sin(turn)),wide=(a*W+d*H)/2/s,high=(d*W+a*H)/2/s
  return [Math.max(l+wide,Math.min(r-wide,x)),Math.max(t+high,Math.min(b-high,y)),s]
 }
 let k=lean3D(),cos=Math.sqrt(1-k*k),half=W/2/s,up=H/2/s
 x=Math.max(l+half,Math.min(r-half,x))
 if(!k)return [x,Math.max(t+up,Math.min(b-up,y)),s]
 k/=1000;let low=1e9,high=-1e9
 for(let n=-6;n<7;n++){let a=x+half*n/6;low=Math.min(low,elev(a,t));high=Math.max(high,elev(a,b))}
 low=t+(up-low*k)/cos;high=b-(up+high*k)/cos
 for(let n=0;n<12;n++){let lift=elev(x,y)*k/cos;if(y-lift<low-1e-6)y=low+lift;else if(y-lift>high+1e-6)y=high+lift;else break}
 return [x,y,s]
}
function whole(){let s=Math.max(fit(),floor()),k=free()?0:lean3D();return [0,Math.min(201,roomY()/2/s/Math.sqrt(1-k*k)-35),s]}
function inOpen(P,at){
 let a,b;if(free())[a,b]=from(at,()=>viewPoint(P));else{let kept=[cam,datum];cam=at;datum=slope?elev(at[0],at[1]):0;[a,b]=viewPoint(P);[cam,datum]=kept}
 return a>pad[3]+12&&a<W-pad[1]-12&&b>pad[0]+12&&b<H-pad[2]-12
}
function center(k,span){return [...pt(k),Math.min(roomX(),roomY())/span]}
function focusMap(mode){
selected=null;$('#view').value=mode
let k=events[i][1],[x,y]=spot(i),[a,b]=route[0]||[x,y],room=dist<6?1.4+dist*.6:5
target=mode=='Region'?whole():mode=='Jerusalem'?center('Jerusalem',3.35):mode=='Galilee'?center('Galilee',39):mode=='Bethlehem'?center('Bethlehem',6):[(x+a)/2,(y+b)/2,Math.min(roomX()/(Math.abs(x-a)*1.22+room),roomY()/(Math.abs(y-b)*1.28+room))]
if(mode=='Follow journey'&&events[i].site)target=frameSite(siteAt(events[i].site))
else if(mode=='Follow journey'&&!dist)target=center(k,cityKeys.includes(k)?3.2:21)
animate()}
function flyCity(k){selected=null;$('#view').value='Site';if(tapped)return showPoint(pt(k));target=center(k,spanFor(k));animate()}
function animate(){gliding=0;target[2]=Math.min(target[2],closest())
if(compact.matches){
 let P=target,s=P[2],m=middle(),pin=selected?.centre||pt(chosen||events[i][1])
 if(!pin||!inOpen(pin,aimAt(P,m,s)))pin=P
 target=solve(P,m,s)
 for(let z=s;z<Math.min(closest(),s*8)&&!inOpen(pin,target);z*=1.08)for(let Q of [P,pin]){let at=solve(Q,m,z);if(inOpen(pin,at)){target=at;break}}
}else target=free()?solve(target,[W/2,H/2],target[2]):confine(target)
cancelAnimationFrame(frame);let start=cam.slice(),end=target.slice(),time=performance.now(),gap=len(start,end),mid=Math.max(floor(),Math.min(start[2],end[2],Math.min(W,H)*1.4/Math.max(.001,gap)))
function step(t){let u=Math.min(1,Math.max(0,t-time)/650);u=u*u*(3-2*u);let s=Math.exp((1-u)*Math.log(start[2])+u*Math.log(end[2]));s=1/(1/s+4*u*(1-u)*Math.max(0,1/mid-1/s));cam=[start[0]+(end[0]-start[0])*u,start[1]+(end[1]-start[1])*u,s];aim=u<1?{goal:end,until:performance.now()+160}:null;stir();draw();if(u<1)frame=requestAnimationFrame(step)}frame=requestAnimationFrame(step)}
function spanFor(k){return ({Jerusalem:1.78,Temple:.72,Market:.175,Capernaum:.44,Nazareth:.46,Magdala:.59,Galilee:8,Bethesda:.2,Siloam:.21,Caesarea:1.32,Tyre:.97,Sidon:.96,Tiberias:1.15,Qumran:.27,Fields:.24,Gethsemane:.2,Jordan:1.9,Well:1.1,Samaria:1,Jericho:1.5})[k]||.65}
function zoom(z,x,y){
if(x===undefined&&(compact.matches||ground.ready())){let p=middle(),from=gliding||cam[2];return glide(p,p,from*z)}
x??=W/2;y??=H/2
cancelAnimationFrame(frame);let s=Math.max(floor(),Math.min(closest(),cam[2]*z)),a=cam[0]+(x-W/2)*(1/cam[2]-1/s),b=cam[1]+(y-H/2)/cosine*(1/cam[2]-1/s)
cam=target=confine([a,b,s]);stance();stir();draw()}
function label(t,x,y,font='bold 14px Arial',color='#fff9e9'){c.font=font;c.textAlign='center';c.strokeStyle='#142318bb';c.lineWidth=3;c.lineJoin='round';c.strokeText(t,x,y);c.fillStyle=color;c.fillText(t,x,y)}
function path(xy,arr,color,width,dashes=[]){c.beginPath();for(let p of arr)c.lineTo(...xy(p));c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dashes);c.stroke();c.setLineDash([])}
function paintLand(xy,s){
c.fillStyle='#d9c8a6';c.fillRect(0,0,W,H)
if(free()){
 let [l,t,w,h]=extent(),[a,b]=xy([l,t]);if(tint.ready)c.drawImage(tint,a,b,w*s,h*s)
 groundPass(xy,s);openWater(xy,s);country(xy,s);streetPlan(xy,s);flatWorks(xy,s);return
}
let shown=[]
for(let [img,x,y,w,h,z] of layers){let [a,b]=xy([x,y])
if(!(a<W&&b<H&&a+w*s>0&&b+h*s>0&&(z<=10||s>=(z==12?6:23))))continue
if(!img.asked)img.want(z===9?'low':'high')
if(!img.ready)continue
let rim=z===10?.065:0;if(z>9&&a+w*s*rim<=0&&b+h*s*rim<=0&&a+w*s*(1-rim)>=W&&b+h*s*(1-rim)>=H)shown.length=0
shown.push([img,z===10?feather(img):img,a,b,w*s,h*s])}
for(let [img,...piece] of shown){img.warm=performance.now();c.drawImage(...piece)}
addTerrain(xy,s)
groundPass(xy,s);country(xy,s);streetPlan(xy,s)
}
function draw(){
if(!W||!H)return
cam=confine([cam[0],cam[1],Math.min(closest(),cam[2])]);stance()
let [X,Y,s]=cam,xy=([x,y])=>[(x-X)*s+W/2,(y-Y)*s+H/2],cur=chosen||(quietStep||events[i].site?null:events[i][1])
hits=[]
if(ground.ready()&&ground.frame())c.clearRect(0,0,W,H)
else{
const screen=c,actual=H
let part=moving()?.5:1
H=tilted&&coarse?2*Math.ceil(H*.8):H
let sw=Math.ceil(W*part),sh=Math.ceil(H*part)
if(surface.width!==sw||surface.height!==sh){surface.width=sw;surface.height=sh}
c=brush;brush.setTransform(sw/W,0,0,sh/H,0,0);paintLand(xy,s);brush.setTransform(1,0,0,1,0,0)
c=screen;H=actual
drape(part)}
xy=viewPoint;syncView()
$('#tilt').textContent=tilted||compact.matches?'3D':'2D'
$('#tilt').title=tilted?'Look straight down  (3)':'Tilt terrain  (3)';compass()
$('#near').disabled=s>=closest()-.01;$('[aria-label="Zoom out"]').disabled=s<=floor()*1.001
$('#wide').textContent=(W/s).toFixed(W/s<10?1:0)+' km across'
if(s<12){for(let [t,a,b] of [['N E G E V',30.65,34.78],['G A L I L E E',32.99,35.26],['S A M A R I A',32.35,35.18],['J U D A E A',31.55,34.87],['P E R A E A',31.97,35.79],['Mediterranean Sea',32.6,34.23],['Dead Sea',31.41,35.61]])if(farness(project(a,b))<2.4)label(t,...xy(project(a,b)),'italic 16px Georgia','#f5eacc')}
if(free())regions(viewPoint,s)
buildWorld(xy,s)
if(!chosen&&!quietStep&&route.length){let way=onGround(route);path(xy,way,'#482d1cbc',5);path(xy,way,'#ffda86',2.7,[7,4])}
let occupied=[]
let order=pinOrder();if(only)order=[...order.filter(k=>wonders[k]),...order.filter(k=>!wonders[k])]
for(let k of new Set(cur?[cur,...order]:order)){
if(k!==cur&&!pinShown(k)||s>2300||selected&&!selected.site&&k===selected.properties.place)continue
let [x,y]=xy(pt(k)),active=k==cur&&!selected?.site
if(x<1||x>W-1||y<1||y>H-1||!active&&lost(pt(k)))continue
let t=nameOf(k),font=active?'bold 16px Arial':'600 13px Arial';c.font=font;let w=c.measureText(t).width+14
let box=null,sides=x>W*.6?[-1,1]:[1,-1]
if(active&&!chosen&&route.length){let [a,b]=xy(route[0]);if(Math.abs(b-y)<24&&(a-x)*sides[0]>0&&Math.abs(a-x)<w+22)sides.reverse()}
for(let sign of sides){let xx=x+sign*(w/2+10),l=Math.min(x-6,xx-w/2),r=Math.max(x+6,xx+w/2)
if(l<0||r>W||occupied.some(([a,b,v])=>Math.abs(v-y)<23&&l<b&&r>a))continue
box=[l,r,y,xx];break}
if(!box&&!active){
if(s>=45&&!hits.some(h=>Math.abs(h[3]-y)<14&&x>h[1]-8&&x<h[2]+8)){c.beginPath();c.fillStyle=only&&wonders[k]?'#fbd178':'#174f48';c.strokeStyle='#fff8d9';c.lineWidth=2;c.arc(x,y,only&&wonders[k]?7:5,0,7);c.fill();c.stroke();hits.push([k,x-7,x+7,y])}
continue}
let [l,r,v,xx]=box||[x-w/2,x+w/2,y,x];occupied.push([l,r,v]);hits.push([k,l,r,y])
c.beginPath();c.fillStyle=active?'#be5527':only&&wonders[k]?'#fbd178':'#174f48';c.strokeStyle='#fff8d9';c.lineWidth=1.8;c.arc(x,y,active?8:only&&wonders[k]?7:5,0,7);c.fill();c.stroke()
if(active){c.fillStyle='#903e20';c.beginPath();c.roundRect(xx-w/2,y-14,w,28,5);c.fill()}
label(t,xx,y+5,font)}
drawTargets(xy,s);drawSites(s,occupied);let km=[50,20,10,5,2,1,.5,.2,.1,.05,.02,.01,.005,.002].find(n=>n*s<90)||.01
$('#status').textContent=compact.matches||W>900?(showInfill?(compact.matches?'Illustrative homes · ':'Inferred buildings on · '):'')+'Mapzen · OpenBible · © OpenStreetMap contributors':(showInfill?'Illustrative homes · ':'')+'© OpenStreetMap contributors'
if(compact.matches)return phoneScale(km<1?km*1000+' m':km+' km',Math.round(km*s))
c.fillStyle='#fff9e5';c.fillRect(W-16-km*s,H-22,km*s,2);label(km<1?km*1000+' m':km+' km',W-16-km*s/2,H-28,'12px Arial')
}
function onGround(line){
 if(!slope)return line
 if(line.dense)return line.dense
 let all=line.slice(1).reduce((s,p,n)=>s+len(p,line[n]),0),out=[line[0]];line.slice(1).forEach((p,n)=>{let a=line[n],k=Math.max(1,Math.ceil(len(a,p)/all*90));for(let j=1;j<=k;j++)out.push([a[0]+(p[0]-a[0])*j/k,a[1]+(p[1]-a[1])*j/k])})
 return line.dense=out
}
function phoneScale(text,wide){let el=$('#scale'),key=text+wide;if(el.key!==key){el.key=key;el.firstElementChild.textContent=text;el.lastElementChild.style.width=wide+'px'}}
function resize(){W=cv.clientWidth;H=cv.clientHeight;cv.width=W*2;cv.height=H*2;c.scale(2,2);if(!initialized){initialized=true;target=cam=center('Jerusalem',1.72)}draw()}
let initialized=false,pointers=new Map(),pinch=0
function hit(e){return hits.find(([k,l,r,y])=>e.offsetX>=l&&e.offsetX<=r&&Math.abs(y-e.offsetY)<13)}
let paintID=0,gesture=null,gliding=0,tapped=null,touched=false,wheel=null
const calm=matchMedia('(prefers-reduced-motion: reduce)')
function queuePaint(){stir();if(!paintID)paintID=requestAnimationFrame(()=>{paintID=0;draw()})}
function grab(a,b,scale){
 let s=Math.min(closest(),Math.max(floor(),scale))
 cam=target=confine([cam[0]+(a[0]-W/2)/cam[2]-(b[0]-W/2)/s,cam[1]+((a[1]-H/2)/cam[2]-(b[1]-H/2)/s)/cosine,s])
 queuePaint()
}
function solve(P,point,s){return confine(aimAt(P,point,s))}
function aimAt(P,[a,b],s){
 if(free()){
  let L=1.5*Math.max(H,W*.7),E=L/s,X=(a-W/2)/L,Y=(H/2-b)/L,ca=Math.cos(turn),sa=Math.sin(turn),at=[P[0],P[1],s],grow=growth(s),up=elev(P[0],P[1])
  for(let n=0;n<14;n++){
   let p=tiltAt(at),sn=Math.sin(p),co=Math.cos(p),z=p?(up-level(at[0],at[1],s))*grow*sat(p/.3)/1000:0,fall=co-Y*sn
   let k=fall>.03?Math.min(6*E,(E*co-z)/fall):6*E,u=X*k,g=k*(sn+Y*co)-E*sn,x=P[0]-u*ca-g*sa,y=P[1]-u*sa+g*ca,step=Math.hypot(x-at[0],y-at[1])
   at=n>5?[(x+at[0])/2,(y+at[1])/2,s]:[x,y,s];if(step*s<.05)break
  }
  return at
 }
 let kept=cam,x=P[0]-(a-W/2)/s,y=P[1]-(b-H/2)/s/cosine
 cam=[x,y,s]
 if(slope){let h=elev(P[0],P[1]);for(let n=0;n<10;n++)y=P[1]-((b-H/2)/s+(h-elev(x,y))*slope/1000)/cosine}
 cam=kept
 return [x,y,s]
}
function hold(P,point,scale){
 cam=target=solve(P,point,Math.min(closest(),Math.max(floor(),scale)))
 if(free())stance();else datum=slope?elev(cam[0],cam[1]):0
 queuePaint()
}
function glide(from,to,scale,time=260){
 cancelAnimationFrame(frame)
 let P=worldPoint(...from),s=cam[2],end=gliding=Math.min(closest(),Math.max(floor(),scale)),began=performance.now()
 if(calm.matches){gliding=0;return hold(P,to,end)}
 function step(t){
  let u=Math.min(1,Math.max(0,t-began)/time),e=1-(1-u)**3
  hold(P,[from[0]+(to[0]-from[0])*e,from[1]+(to[1]-from[1])*e],Math.exp(Math.log(s)+(Math.log(end)-Math.log(s))*e))
  if(u<1)frame=requestAnimationFrame(step);else gliding=0
 }
 frame=requestAnimationFrame(step)
}
function fling(point,[vx,vy]){
 let speed=Math.hypot(vx,vy);if(speed<.12||calm.matches)return
 let {P,off}=grip(point),began=performance.now(),cap=Math.min(1,3.2/speed),glideFor=325
 function step(t){
  let gone=Math.max(0,t-began),d=glideFor*(1-Math.exp(-gone/glideFor))*cap,before=cam
  hold(P,[point[0]+vx*d,point[1]+off+vy*d],cam[2])
  if(speed*cap*Math.exp(-gone/glideFor)>.02&&(gone<40||len(before,cam)>0))frame=requestAnimationFrame(step)
 }
 frame=requestAnimationFrame(step)
}
function showPoint(P){
 let [x,y]=viewPoint(P)
 if(x<pad[3]+24||x>W-pad[1]-60||y<pad[0]+18||y>H-pad[2]-64)glide([x,y],middle(),cam[2],340);else draw()
}
function activate(point){
 let [offsetX,offsetY]=point,e={offsetX,offsetY},h=hit(e),f=pick(e)
 if(!compact.matches){
  if(W<=900&&!h&&(!f||f.properties.geometry_status==='synthetic'))h=hits.find(([,l,r,y])=>offsetX>=l-6&&offsetX<=r+6&&Math.abs(y-offsetY)<19)
  if(f&&(!h||safeclick(f,e)))inspectBuilding(f);else if(h)city(h[0]);else if(f)inspectBuilding(f)
  return
 }
 let best=null,reach=24,off=(v,a,b)=>Math.max(a-v,v-b,0)
 for(let [k,l,r,y] of hits){let d=Math.hypot(off(offsetX,l,r),off(offsetY,y-11,y+11));if(d<reach){reach=d;best=()=>city(k)}}
 for(let [l,t,r,b,o] of marks){let d=Math.hypot(off(offsetX,l,r),off(offsetY,t,b));if(d<reach){reach=d;best=()=>{inspectBuilding(o);showPoint(o.centre)}}}
 if(!best&&f&&(f.properties.geometry_status!=='synthetic'||(f.box[2]-f.box[0])*cam[2]>=6))best=()=>{inspectBuilding(f);showPoint(f.centre)}
 if(!best)return ui.blank()
 tapped=true;ui.raise();try{best()}finally{tapped=null}
}
function grip([a,b]){
 let low=b;if(free()&&slope>.5)for(;low<H&&farness(worldPoint(a,low))>1.7;)low+=12
 return {P:worldPoint(a,low),off:low-b}
}
function mouseDown(e){
 cv.setPointerCapture(e.pointerId)
 let point=[e.offsetX,e.offsetY],spin=free()&&(e.button===2||e.ctrlKey)
 pointers.set(e.pointerId,point);gesture={point,moved:false,...grip(point),spin:spin&&{turn,lean,pivot:middle(),P:worldPoint(...middle())}}
}
function mouseMove(e){
 if(!pointers.has(e.pointerId)){cv.style.cursor=hit(e)||pick(e)?'pointer':'grab';return}
 let next=[e.offsetX,e.offsetY],prior=pointers.get(e.pointerId)
 if(!gesture.moved&&len(next,gesture.point)<2)return
 if(!gesture.moved&&compact.matches)ui.lower()
 gesture.moved=true;pointers.set(e.pointerId,next)
 let g=gesture.spin;if(g){aimView(g.turn-(next[0]-gesture.point[0])*.007,g.lean-(next[1]-gesture.point[1])*.006);return hold(g.P,g.pivot,cam[2])}
 if(ground.ready())hold(gesture.P,[next[0],next[1]+gesture.off],cam[2]);else grab(prior,next,cam[2])
}
function mouseUp(e){
 if(!pointers.delete(e.pointerId))return
 let g=gesture;gesture=null
 if(g.spin&&g.moved)return settleTurn()
 if(e.type==='pointerup'&&!g.moved&&len([e.offsetX,e.offsetY],g.point)<=10)activate(g.point)
}
cv.addEventListener('contextmenu',e=>{if(free())e.preventDefault()})
function aimView(to,tip){
 turn=Math.atan2(Math.sin(to),Math.cos(to));lean=Math.max(0,Math.min(steepest,tip))
 let on=lean>.06;if(on!==tilted){tilted=on;$('#tilt').setAttribute('aria-pressed',on)}
}
function swing(to,tip,time=420){
 if(!free())return
 cancelAnimationFrame(frame);gliding=0;wheel=null
 let m=middle(),P=worldPoint(...m),a=turn,b=lean,way=Math.atan2(Math.sin(to-a),Math.cos(to-a)),s=cam[2],began=performance.now()
 tilted=tip>.06;$('#tilt').setAttribute('aria-pressed',tilted)
 let put=u=>{turn=a+way*u;lean=b+(tip-b)*u;if(u===1)aimView(turn,lean);hold(P,m,s)}
 if(calm.matches)return put(1)
 frame=requestAnimationFrame(function step(t){let u=Math.min(1,Math.max(0,t-began)/time);u=u*u*(3-2*u);put(u);if(u<1)frame=requestAnimationFrame(step)})
}
const settleTurn=()=>{if(turn&&Math.abs(turn)<.12)swing(0,lean,200)}
function compass(){
 let el=$('#north');if(!el)return
 let off=!free()||Math.abs(turn)<.004;if(el.hidden!==off)el.hidden=off
 if(!off){el.firstElementChild.style.transform='rotate('+(-turn/rad).toFixed(1)+'deg)'}
}
const fingers=new Map();let touch=null,lastTap=null,pendingTap=0
const between=()=>{let [a,b]=fingers.values();return [(a[0]+b[0])/2,(a[1]+b[1])/2]},spread=()=>Math.max(24,len(...fingers.values()))
function take(){
 let p=fingers.size===2?between():[...fingers.values()][0]
 Object.assign(touch,{start:p,...grip(p),scale:cam[2],gap:fingers.size===2?spread():0,trail:[],mode:null,from:[...fingers.values()],turn,lean,twist:0})
 if(fingers.size===2&&free()){let m=middle();touch.pivot=m;touch.hub=worldPoint(...m)}
}
const angle=()=>{let [a,b]=fingers.values();return Math.atan2(b[1]-a[1],b[0]-a[0])}
function twoFingers(p){
 let g=touch,[a,b]=[...fingers.values()].map((q,n)=>[q[0]-g.from[n][0],q[1]-g.from[n][1]])
 if(!free())return hold(g.P,p,g.scale*spread()/g.gap)
 if(!g.mode){
  let up=v=>Math.hypot(...v)<5||Math.abs(v[1])>Math.abs(v[0])*1.4,level=Math.abs(g.from[0][1]-g.from[1][1])<Math.abs(g.from[0][0]-g.from[1][0])*1.1
  if(level&&up(a)&&up(b)&&a[1]*b[1]>0&&Math.min(Math.abs(a[1]),Math.abs(b[1]))>4&&Math.abs(spread()-g.gap)<18)g.mode='tilt'
  else if(Math.max(Math.hypot(...a),Math.hypot(...b))<16&&up(a)&&up(b)&&level)return
  else{g.mode='move';g.angle=Math.atan2(g.from[1][1]-g.from[0][1],g.from[1][0]-g.from[0][0])}
 }
 if(g.mode==='tilt'){aimView(turn,g.lean-(a[1]+b[1])/2*.0075);return hold(g.hub,g.pivot,g.scale)}
 let by=angle()-g.angle;by=Math.atan2(Math.sin(by),Math.cos(by))
 if(!g.twist&&Math.abs(by)*spread()/2>22)g.twist=by
 if(g.twist)aimView(g.turn-(by-g.twist),lean)
 hold(g.P,[p[0],p[1]+g.off],g.scale*spread()/g.gap)
}
function touchDown(e){
 if(fingers.size>=2)return
 try{cv.setPointerCapture(e.pointerId)}catch(_){}
 gliding=0;touched=true;clearTimeout(pendingTap)
 let point=[e.offsetX,e.offsetY],now=e.timeStamp
 if(!fingers.size){
  touch={first:point,time:now,double:!!lastTap&&now-lastTap.time<320&&len(point,lastTap.point)<42,count:1,moved:false,lifted:0}
  lastTap=null
 }else{touch.count=2;touch.double=false}
 fingers.set(e.pointerId,point);take()
}
function touchMove(e){
 if(!fingers.has(e.pointerId))return
 let next=[e.offsetX,e.offsetY];fingers.set(e.pointerId,next)
 let two=fingers.size===2,p=two?between():next
 if(!touch.moved){
  if(len(p,touch.start)<7&&(!two||[...fingers.values()].every((q,n)=>len(q,touch.from[n])<7)))return
  touch.moved=true;if(!touch.double)take()
  if(compact.matches)ui.lower()
 }
 if(two)twoFingers(p)
 else if(touch.double)hold(touch.P,[touch.start[0],touch.start[1]+touch.off],touch.scale*Math.exp((p[1]-touch.start[1])*.011))
 else{
  hold(touch.P,[p[0],p[1]+touch.off],touch.scale)
  let all=e.getCoalescedEvents?.()||[];for(let m of all.length?all:[e])touch.trail.push([m.timeStamp,m.offsetX,m.offsetY])
  while(e.timeStamp-touch.trail[0][0]>100)touch.trail.shift()
 }
}
function touchUp(e){
 if(!fingers.delete(e.pointerId))return
 let now=e.timeStamp,g=touch
 if(fingers.size){g.lifted=now;g.turned=g.mode==='tilt'||!!g.twist;take();return}
 touch=null
 if(e.type!=='pointerup')return
 if(g.count===2){
  if(g.turned&&turn&&Math.abs(turn)<.12)return settleTurn()
  if(!g.moved&&now-g.time<350)return glide(g.start,g.start,cam[2]/2)
  if(now-g.lifted<160)return
 }
 if(g.moved){
  let a=g.trail[0],b=g.trail[g.trail.length-1]
  if(!g.double&&a&&b[0]-a[0]>12&&now-b[0]<60)fling([b[1],b[2]],[(b[1]-a[1])/(b[0]-a[0]),(b[2]-a[2])/(b[0]-a[0])])
  return
 }
 if(g.count===2||now-g.time>700)return
 if(g.double)return glide(g.first,g.first,cam[2]*2)
 lastTap={point:g.first,time:now}
 pendingTap=setTimeout(()=>{lastTap=null;activate(g.first)},260)
}
cv.onpointerdown=e=>{cancelAnimationFrame(frame);wheel=null;gliding=0;touched=true;stop();if(e.pointerType==='mouse')mouseDown(e);else touchDown(e)}
cv.onpointermove=e=>{if(e.pointerType==='mouse')mouseMove(e);else touchMove(e)}
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(e.pointerType==='mouse')mouseUp(e);else touchUp(e)}
document.addEventListener('pointerdown',e=>{if(e.target!==cv){clearTimeout(pendingTap);lastTap=null}},true)
cv.onwheel=e=>{
 e.preventDefault()
 if(!ground.ready())return zoom(Math.exp(-Math.sign(e.deltaY)*.24),e.offsetX,e.offsetY)
 stop();touched=true;gliding=0
 if(wheel&&(wheel.run!==frame||performance.now()-wheel.last>3000))wheel=null
 let size=e.deltaY*([1,33,400][e.deltaMode]||1)*(e.ctrlKey?.01:.0024),point=[e.offsetX,e.offsetY],goal=wheel?wheel.goal:cam[2]
 goal=Math.min(closest(),Math.max(floor(),goal*Math.exp(-Math.max(-.24,Math.min(.24,size)))))
 if(!wheel)cancelAnimationFrame(frame)
 if(!wheel||len(point,wheel.point)>1)wheel={point,P:worldPoint(...point),last:wheel?.last||performance.now(),run:wheel?.run}
 wheel.goal=goal
 if(calm.matches){hold(wheel.P,point,goal);wheel=null;return}
 if(!wheel.run)wheel.run=frame=requestAnimationFrame(wheelStep)
}
function wheelStep(t){
 if(!wheel)return
 let part=1-Math.exp(-Math.max(8,t-wheel.last)/55),s=Math.exp(Math.log(cam[2])+(Math.log(wheel.goal)-Math.log(cam[2]))*part),done=Math.abs(Math.log(wheel.goal/s))<.002
 wheel.last=t;hold(wheel.P,wheel.point,done?wheel.goal:s)
 if(done)wheel=null;else wheel.run=frame=requestAnimationFrame(wheelStep)
}
function model(){
let k=events[i][1],o=events[i].old,a=o?events[stepOf(o-1)][1]:null;route=[];dist=0
if(picked.gospels.size&&i&&!(stepIn(i)&&stepIn(i-1)))return 'No leg drawn · '+(stepIn(i)?'The step before is not told in ':'This step is not told in ')+gospelPicked()
if(events[i].site)return ({zechariah:'No journey · Zechariah serves in the Temple',einkarem:'No route drawn · Luke names no road and no town',johnbirth:'No journey · The scene stays with Elizabeth',census:'≈ 130 km from Nazareth · 4–7 walking days · Route unknown',magi:'No route drawn · Matthew says only “from the east”',egypt:'No route drawn · The dashes show the coast road that others used','return':'No route drawn · Matthew gives none'})[events[i].site]||'No route drawn · '+(siteAt(events[i].site).site.at?'The road is unknown':'The place is unknown')
if(!a)return 'No preceding leg · Mary is at home'
if(o==1)return 'Same journey · See the step before'
if(a==k)return 'Same area · No distance inferred'
if([3,6,7,12,15,16,19,21,22,23,24,25,26,31,34,40,43,44].includes(o))return 'Gap in the itinerary · No direct route assumed'
let bends={1:[[25,96],[22,115],[27,138],[20,157],[21,184]],3:[[20,157],[27,138],[22,115],[25,96]],4:[[25,96],[22,115],[27,138],[20,157]],5:[[20,157],[27,138],[22,115],[25,96]],8:[[39,74],[47,68]],9:[[48,72],[43,84],[28,96],[22,115],[27,138],[20,157]],10:[[20,157]],11:[[22,115],[25,96]],13:[[38,76],[48,68]],20:[[20,11],[28,0]],27:[[36,177],[32,182],[28,183]],30:[pt('Olivet')]}
route=[pt(a),...(bends[o]||[]),pt(k)]
route.slice(1).forEach((p,j)=>dist+=len(p,route[j]))
let n=dist<5?+dist.toFixed(1):Math.round(dist),boat=[17,18].includes(o)
if(boat)return 'Boat crossing · Beaches and duration unknown'
if(o==27)return 'Uphill via Bethany · See the 29 km study for the full climb to Jerusalem'
if([35,36,37,41].includes(o))return 'City locations uncertain · Timing unknown'
return '≈ '+n+' km · '+(dist>30?(Math.ceil(dist/30)===Math.ceil(dist/20)?'':Math.ceil(dist/30)+'–')+Math.ceil(dist/20)+' walking days':dist<3?Math.round(dist*12)+'–'+Math.round(dist*20)+' min on foot':(dist/5).toFixed(1)+'–'+(dist/3).toFixed(1)+' walking hours')}
function go(n,auto=false){
if(!auto)stop();if(n<0||n>=events.length)return;dlg.close();chosen=null;reading=null;only=false;$("#wonder").classList.remove("primary");selected=null;i=n
let [phase,k,t,ref,day,desc]=events[i],trip=model(),at=events[n].site&&siteAt(events[n].site)
$('#count').textContent='Step '+(i+1)+' / '+events.length;syncGospel();$('#phase').textContent=stages[phase];$('#slider').value=i;$('#prev').disabled=hopTo(-1)<0;$('#next').disabled=hopTo(1)<0
$('aside').innerHTML=dateBtn(n)+'<small>'+day+'</small><h1>'+t+'</h1><div id=gbox>'+gospelBlock(n)+'</div><div class=loc>⌖　'+whereOf(n)+'<button class=text onclick="'+(at?'openSite(\''+at.site.id:'city(\''+k)+'\')">About this place →</button></div><p>'+desc+'</p>'+(at?figureFor(at.site):'')+'<div class=box><div class=row><b>'+ref+'</b><select aria-label="Bible translation" onchange="ver=this.selectedIndex;verse()"><option>King James</option><option>American Standard</option></select></div><div id=verses tabindex=0></div><button class=text onclick="reading=null;reader()">Expand &amp; compare ↗</button></div>'
+'<div id=leg><hr><small>The way there</small><p class=sub id=trip>'+trip+'</p><button class=text onclick="method()">How routes are drawn ↗</button></div><hr>'
+(at?'<details><summary>How sure is this place? · '+surety[at.site.c][0]+'</summary>'+siteLine(at.site)+'</details>'+siteCite(at.site):'')
+'<details id=stepSources><summary></summary>'+scene(n).records.map(entry).join('')+'<button class=text onclick="library()">Browse all sources →</button></details>';legLine(trip)
$('aside select').selectedIndex=ver;verse();$('aside').scrollTop=0
if(W)focusMap('Follow journey')
if(hopTo(1)<0)stop()}
function stop(){clearInterval(timer);timer=null;$('#play').textContent='▶'}
function toggle(){if(timer)return stop();if(hopTo(1)<0)go(Math.max(0,hopTo(1,-1)));$('#play').textContent='Ⅱ';timer=setInterval(()=>hop(1,true),6500)}
function show(title,body){stop();dlg.className="";$('section').innerHTML='<small>The Gospel Atlas</small><h2>'+title+'</h2>'+body;dlg.showModal();dlg.scrollTop=0}
function entry(j){let r=records[j];return '<button class=entry onclick="source('+j+')">'+r[1]+' ↗<span>'+r[2]+' · '+tiers[recordTier[j][0]][0]+'</span></button>'}
function source(j){let [k,t,date,d,by]=records[j];show(t,'<p class=sub>'+date+'</p>'+tierLine({e:recordTier[j]})+'<p>'+d+'</p><a target=_blank rel=noopener href="'+links[j]+'">'+by+' ↗</a>'+(recordMore[j]||[]).map(u=>'<br><a target=_blank rel=noopener href="'+u[1]+'">'+u[0]+' ↗</a>').join('')+'<hr>'+(k?'<button onclick="locate('+j+')">Show '+nameOf(k)+' on map</button> ':'')+'<button onclick="library()">All sources</button>')}
function locate(j){city(records[j][0])}
function library(){show('Source library','<button class=primary onclick="directory(true)">Browse sources by place</button><p>Each record carries an evidence label. Objects and texts of those years come first, then later ancient writers, then modern studies. Select a record for its scope and original source.</p>'+[...'AXMLDN'].map(k=>{let list=records.map((r,j)=>recordTier[j][0]===k?entry(j):'').join('');return list?'<h3>'+tiers[k][0]+'</h3><p class=sub>'+tiers[k][1]+'</p>'+list:''}).join(''))}
function indexList(k){if(k)return city(k);let b='';records.forEach((r,j)=>{if(k&&r[0]==k)b+=entry(j)});events.forEach(([p,a,t,r],j)=>{if(!k||k==a)b+='<button class=entry onclick="go('+j+')">'+(j+1)+'. '+t+'<span>'+whereOf(j)+' · '+r+' · '+dateOf(j)+'</span></button>'});show(k?nameOf(k):'Journey index',b)}
function method(){show('Map evidence',mapGuide()+tierGuide()+entry(9)+entry(10)+entry(11)+sources([20,69,18,19]))}
$('#slider').max=events.length-1;$('#slider').oninput=e=>go(+e.target.value)
if(free())readOverview().catch(()=>{$('#tilt').title='Elevation unavailable'})
go(stepOf(29));chosen='Jerusalem';resize();new ResizeObserver(resize).observe($('#map'));loadMap()
if(!navigator.connection?.saveData)later(()=>{if(!free())for(let [img] of layers)img.want('low');texture.want()})
