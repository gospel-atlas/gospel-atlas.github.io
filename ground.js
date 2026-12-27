const basalts=['#77736b','#6b675f','#858075','#7d7467','#93897a'],roofTints=['#c0aa87','#baa07c','#dcc9a5','#af9071','#e1cda8'],stallTints=['#b9633a','#994630','#dbaa58','#decc9d']
const rgba4=t=>[1,3,5,7].map(n=>t.length>n?parseInt(t.slice(n,n+2),16):255)
const homeInk=Object.fromEntries(Object.entries({dark:'#94704b',light:'#b89a71',shadow:'#2c1d10a6',rim:'#735b40',edge:'#fff6c698',open:'#53463188',door:'#6e5335',sill:'#f7e2ae',fleckLight:'#fffada20',fleckDark:'#6a451323',stripe:'#f2daa0aa'}).map(([k,t])=>[k,[t,...rgba4(t)]]))
function triangles(q){
 let left=q.map((_,n)=>n),out=[],cross=(a,b,d)=>(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])
 let way=Math.sign(q.reduce((v,[x,y],n)=>{let [a,b]=q[(n+1)%q.length];return v+x*b-a*y},0))||1
 for(let guard=0;left.length>3&&guard<q.length+40;guard++){
  let n=left.findIndex((m,n)=>{let a=q[left[(n+left.length-1)%left.length]],b=q[m],d=q[left[(n+1)%left.length]];return cross(a,b,d)*way>0&&!left.some(o=>q[o]!==a&&q[o]!==b&&q[o]!==d&&cross(a,b,q[o])*way>=0&&cross(b,d,q[o])*way>=0&&cross(d,a,q[o])*way>=0)})
  if(n<0)break
  out.push(left[(n+left.length-1)%left.length],left[n],left[(n+1)%left.length]);left.splice(n,1)
 }
 for(let n=1;n<left.length-1;n++)out.push(left[0],left[n],left[n+1])
 return out
}
let homeStamp=0
const fleckLimit=()=>Math.max(1600,screen.width||0,screen.height||0)
function seat(o){
 let court=free()&&padAt(...o.centre);if(court?.court)return {base:court.level,foot:court.level-1}
 let z=o.points.map(([x,y])=>free()?bare(x,y):elev(x,y)),lo=Math.min(...z),hi=Math.max(...z);return {base:hi-.35*(hi-lo),foot:lo-4}
}
const roofSpot=(o,v=o.centre)=>viewPoint(v,o.properties.height_est_m||0,free()&&o.properties.height_est_m?seat(o).base:undefined)
const sunny=([nx,ny],a,b)=>{let t=(1+nx*.585+ny*.81)/2,A=rgba4(a),B=rgba4(b);return ['',...A.slice(0,3).map((v,n)=>Math.round(v+(B[n]-v)*t)),255]}
function homeKit(o){
 let p=o.properties,q=o.points.slice(0,-1),n=q.length,t=p.height_est_m||0,up=t/1000,off=Math.min(18,t||4)/1000
 let r=rng([...o.id].reduce((v,ch)=>v*17+ch.charCodeAt(0)|0,0),17),stall=p.kind==='stall'
 let roof=stall?stallTints[Math.floor(r()*4)]:(p.place==='Capernaum'?basalts:roofTints)[Math.floor(r()*5)]
 let z=q.map(([x,y])=>elev(x,y)/1000),[cx,cy]=o.centre,tri=triangles(q),low=Math.min(...z),high=Math.max(...z),base=high-.35*(high-low),foot=low-.004
 let area=0;for(let i=0;i<n;i++){let [x,y]=q[i],[a,b]=q[(i+1)%n];area+=x*b-a*y}
 let way=area>0?1:-1,inn=q.map(([x,y],i)=>{let [a,b]=q[(i+1)%n],dx=a-x,dy=b-y,l=Math.hypot(dx,dy)||1;return [-dy/l*way,dx/l*way]})
 let [left,top,right,bottom]=o.box,w=right-left,h=bottom-top
 let lodEdge=Math.max(15/w,12/h),edge=[],sun=[-.00036,-.00036],bandOf=i=>{let d=inn[i][0]*sun[0]+inn[i][1]*sun[1];return d>1e-7?[Math.max(0,d-.000275),d+.000275]:null}
 for(let i=0;i<n;i++){
  let me=bandOf(i);if(!me)continue
  let j=(i+1)%n,prev=bandOf((i+n-1)%n)||[0,0],next=bandOf(j)||[0,0],np=inn[(i+n-1)%n],nn=inn[j],ni=inn[i]
  let at=(v,d,nb,e)=>{let x=v[0]+ni[0]*d+nb[0]*e,y=v[1]+ni[1]*d+nb[1]*e;return [x,y,base+up]}
  edge.push([at(q[i],me[0],np,prev[0]),at(q[j],me[0],nn,next[0]),at(q[j],me[1],nn,next[1]),at(q[i],me[1],np,prev[1])])
 }
 let turn=(p.axis_true_deg-90)*rad,co=Math.cos(turn),si=Math.sin(turn),into=([x,y])=>[(x-cx)*co+(y-cy)*si,-(x-cx)*si+(y-cy)*co],out=(x,y)=>[cx+x*co-y*si,cy+x*si+y*co]
 let fq=q.map(into),uniq=a=>a.sort((x,y)=>x-y).filter((v,i)=>!i||v-a[i-1]>1e-6),xs=uniq(fq.map(v=>v[0])),ys=uniq(fq.map(v=>v[1])),cells=[]
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++)if(inPoly((xs[i]+xs[i+1])/2,(ys[j]+ys[j+1])/2,fq))cells.push([xs[i],ys[j],xs[i+1],ys[j+1]])
 let fine=[],lodFine=Math.max(10/w,8/h),lodFleck=Math.max(24/w,lodFine)
 let put=(x,y,a,b,paint,lod)=>{x+=.0007;y+=.0007
  for(let [l,t,r2,b2] of cells){
   let x0=Math.max(x,l),y0=Math.max(y,t),x1=Math.min(x+a,r2),y1=Math.min(y+b,b2);if(x1-x0<1e-6||y1-y0<1e-6)continue
   fine.push({paint,lod,pts:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([u,v])=>{let [X,Y]=out(u,v);return [X,Y,base+up]})})
  }}
 if(stall){for(let m=-2;m<2;m+=.74)put(m/1000,-.004,.0003,.008,'stripe',lodFine)}
 else{
  put(-w*.26,-h*.29,w*.19,h*.17,'open',lodFine);put(w*.15,h*.12,.001,.00135,'door',lodFine);put(w*.15,h*.12,.0008,.00079,'sill',lodFine)
  let show=lodFleck<=fleckLimit();for(let j=0;j<11;j++){let x=(r()-.5)*w,y=(r()-.5)*h;if(show)put(x,y,w*.12,h*.07,j%2?'fleckLight':'fleckDark',lodFleck)}
 }
 return {o,q,z,n,base,foot,up,off,tri,inn,roof,rgb:rgba4(roof),dark:inn.map(([x,y])=>x*.585+y*.81<0),edge,lodEdge,fine}
}
const homeTowns=new Map()
function homeTown(k){
 let t=homeTowns.get(k);if(t)return t
 let list=(districts.get(k)||[]).filter(o=>o.properties.geometry_status==='synthetic').sort((a,b)=>a.centre[1]-b.centre[1]),box=[1/0,1/0,-1/0,-1/0]
 for(let {box:[a,b,d,e]} of list)box=[Math.min(box[0],a),Math.min(box[1],b),Math.max(box[2],d),Math.max(box[3],e)]
 homeTowns.set(k,t={k,list,box,kits:[],stamp:-1,due:1,gl:null,used:0});return t
}
const homePlaces=()=>{if(!homePlaces.list||homePlaces.n!==contexts.length){homePlaces.n=contexts.length;homePlaces.list=[...new Set(contexts.map(o=>o.properties.place))].map(homeTown)}return homePlaces.list}
function* kitWork(town){
 let due=town.due+homeStamp*1e4
 if(town.stamp!==due){town.kits=[];town.stamp=due}
 while(town.kits.length<town.list.length){
  let real=cam;cam=[cam[0],cam[1],Math.max(60,cam[2])]
  try{for(let stop=Math.min(town.list.length,town.kits.length+16);town.kits.length<stop;)town.kits.push(homeKit(town.list[town.kits.length]))}finally{cam=real}
  if(town.kits.length<town.list.length)yield
 }
}
const kitsReady=t=>t.stamp===t.due+homeStamp*1e4&&t.kits.length===t.list.length

const homePlate=(()=>{
 const room=1.3,dense=2,probe=document.createElement('canvas').getContext('2d')
 let front=null,job=null,ticking=0
 const settle=el=>{probe.canvas.width=1;probe.drawImage(el,0,0,1,1)}
 const stateOf=()=>[cam[0],cam[1],cam[2],slope,datum,W,H,homeStamp]
 const same=(a,b)=>a&&a.every((v,i)=>Math.abs(v-b[i])<1e-9)
 function* paint(el,at){
  let [x,y,s,sl,dat]=at,co=Math.sqrt(1-sl*sl),u=s/1000,g=el.getContext('2d'),mx=W*(room-1)/2,my=H*(room-1)/2,began=performance.now()
  g.setTransform(dense,0,0,dense,mx*dense,my*dense)
  let dx=W*room/(2*s)+.03,dy=H*room/(2*s*co)+.25,kits=[]
  for(let t of homePlaces()){
   let [a,b,d,e]=t.box;if(!(a<x+dx&&d>x-dx&&b<y+dy&&e>y-dy))continue
   if(!kitsReady(t))for(let w=kitWork(t);!w.next().done;)if(performance.now()-began>5){yield;began=performance.now()}
   for(let k of t.kits){let [l,tp,r,bt]=k.o.box;if(r>x-dx&&bt>y-dy&&l<x+dx&&tp<y+dy)kits.push(k)}
  }
  kits.sort((a,b)=>a.o.centre[1]-b.o.centre[1])
  let px=(wx,wy,wz)=>[(wx-x)*s+W/2,H/2+(wy-y)*s*co-(wz*1000-dat)*s*sl/1000],band=null
  let open=()=>({boxes:[],paths:new Map()}),path=(b,key)=>{let p=b.paths.get(key);if(!p)b.paths.set(key,p=new Path2D);return p}
  let add=(p,pts)=>{p.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)p.lineTo(pts[i][0],pts[i][1]);p.closePath()}
  let flush=()=>{
   if(!band)return
   let fill=(key,css)=>{let p=band.paths.get(key);if(p){g.fillStyle=css;g.fill(p)}}
   fill('dark',homeInk.dark[0]);fill('light',homeInk.light[0]);fill('shadow',homeInk.shadow[0])
   for(let [key,p] of band.paths)if(key[0]==='#'){g.fillStyle=key;g.fill(p)}
   for(let key of ['open','door','sill','fleckLight','fleckDark','stripe'])fill(key,homeInk[key][0])
   let rim=band.paths.get('rim');if(rim){g.strokeStyle=homeInk.rim[0];g.lineWidth=Math.min(1,u*.29);g.stroke(rim)}
   fill('edge',homeInk.edge[0]);band=null
  }
  let count=0
  for(let k of kits){
   let R=k.q.map(([a,b])=>px(a,b,k.base+k.up)),G=sl&&k.up?k.q.map(([a,b],i)=>px(a,b,k.z[i])):null,sx=k.off*s*.52,sy=k.off*s*.72
   let l=1/0,t=1/0,r=-1/0,bt=-1/0;for(let [a,b] of G?R.concat(G):R){l=Math.min(l,a);t=Math.min(t,b);r=Math.max(r,a);bt=Math.max(bt,b)}
   r+=sx;bt+=sy
   if(r<-mx||bt<-my||l>W+mx||t>H+my)continue
   if(band&&sl&&band.boxes.some(q=>l<q[2]&&r>q[0]&&t<q[3]&&bt>q[1]))flush()
   band=band||open();band.boxes.push([l,t,r,bt])
   if(G)for(let i=0;i<k.n;i++){let j=(i+1)%k.n;add(path(band,k.dark[i]?'dark':'light'),[G[i],G[j],R[j],R[i]])}
   add(path(band,'shadow'),(G||R).map(([a,b])=>[a+sx,b+sy]));add(path(band,k.roof),R);add(path(band,'rim'),R)
   if(s>=k.lodEdge)for(let e of k.edge)add(path(band,'edge'),e.map(v=>px(...v)))
   for(let d of k.fine)if(s>=d.lod)add(path(band,d.paint),d.pts.map(v=>px(...v)))
   if(++count%16===0&&performance.now()-began>5){if(sl)flush();settle(el);yield;began=performance.now()}
  }
  flush();settle(el)
 }
 function tick(){
  ticking=0;if(!job)return
  if(moving())return void(job=null)
  let r;try{r=job.gen.next()}catch(e){job=null;return}
  if(!r.done)return void(ticking=requestAnimationFrame(tick))
  if(front)front.el.width=front.el.height=0
  front={el:job.el,at:job.at};job=null;draw()
 }
 function show(){
  let now=stateOf()
  if(front&&front.at[3]===now[3]&&front.at[5]===W&&front.at[6]===H&&front.at[7]===homeStamp){
   let [x0,y0,s0,,d0]=front.at,[x,y,s,sl,d]=now,k=s/s0,co=Math.sqrt(1-sl*sl),mx=W*(room-1)/2,my=H*(room-1)/2
   let X=(-mx-W/2)*k+(x0-x)*s+W/2,Y=(-my-H/2)*k+(y0-y)*s*co+(d-d0)*s*sl/1000+H/2
   c.drawImage(front.el,X,Y,W*room*k,H*room*k)
  }
  if(moving()||same(front&&front.at,now)||job&&same(job.at,now))return
  let el=document.createElement('canvas');el.width=Math.ceil(W*room*dense);el.height=Math.ceil(H*room*dense)
  job={el,at:now,gen:paint(el,now)};if(!ticking)ticking=requestAnimationFrame(tick)
 }
 return {show,drop(){job=null;if(front){front.el.width=front.el.height=0;front=null}},get info(){return {front:!!front,job:!!job}}}
})()

if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()}
const compact=matchMedia('(max-width:900px),(pointer:coarse) and (max-height:550px)')
const closest=()=>compact.matches?Math.max(W,960):W
let lean=easy,motion=0,settling=0
let aim=null,landFirst=true
const flying=()=>aim&&performance.now()<aim.until?aim.goal:null
function stir(){
 ground.ready()
 motion=performance.now()+140
 clearTimeout(settling);settling=setTimeout(draw,170)
}
const moving=()=>performance.now()<motion
const ground=(()=>{
 const INK=512,GRID=64,RING=GRID+3,tiles=new Map(),paper=document.createElement('canvas')
 let gl,view,program,village,at={},vat={},order,wrap=null,crisp=1,homeJob=null,tilling=0,job=null,toiling=0,tried=false,working=false,broken=false
 let smooth=false,plain=false,drawn='',homeSeq=0,artVersion=1,age=0,shown=[],wish=[],dirty=true,first=true
 const span=()=>(devicePixelRatio||1)>=1.5?320:400
 function wantSmooth(){
  try{
   let g=document.createElement('canvas').getContext('webgl'),x=g.getExtension('WEBGL_debug_renderer_info'),name=(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'')+' '+g.getParameter(g.RENDERER)
   g.getExtension('WEBGL_lose_context')?.loseContext()
   plain=/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)
  }catch(e){}
  return !plain&&(devicePixelRatio||1)<2
 }
 function shader(type,text){
  let s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(s))
  return s
 }
 function link(vertex,fragment){
  let p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));return p
 }
 const see=`uniform vec4 pose;uniform vec4 face;uniform vec4 zone;
vec4 seen(vec2 d,float h,float near){float g=d.x*pose.w-d.y*pose.z,k=face.x+g*pose.y-h*pose.x;
return vec4((d.x*pose.z+d.y*pose.w)*zone.x,(g*pose.x+h*pose.y)*zone.y,k*(zone.z+zone.w/max(k-near,.0001)),k);}`
 function prepare(){
  program=link(`precision highp float;
attribute vec3 p;uniform vec2 shift;uniform float side;${see}varying highp vec2 uv;varying float far;
void main(){uv=clamp(p.xy/side,0.,1.);gl_Position=seen(p.xy+shift,(p.z-face.y)*face.z,0.);far=gl_Position.w/face.x;}`,`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying highp vec2 uv;varying float far;uniform sampler2D art,form;uniform highp vec4 part,spot;uniform vec3 sun,fill;uniform vec2 tall;
float dot1(highp vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
float soft(highp vec2 p){highp vec2 i=floor(p);vec2 f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(dot1(i),dot1(i+vec2(1.,0.)),f.x),mix(dot1(i+vec2(0.,1.)),dot1(i+vec2(1.,1.)),f.x),f.y)-.5;}
void main(){if(uv.x<part.x||uv.y<part.y||uv.x>part.z||uv.y>part.w)discard;
vec3 col=texture2D(art,uv).rgb;vec4 r=texture2D(form,uv)*2.-1.;r-=.0039;
vec2 g=sign(r.xy)*r.xy*r.xy*2.;float steep=length(g);vec3 n=normalize(vec3(-g*tall.x,1.));
float dry=step(.0001,steep);
col=mix(col,mix(col,vec3(.80,.70,.55),.6)*.98,smoothstep(.36,.95,steep)*.75);
if(spot.w>0.&&steep>.0001){highp vec2 km=uv*spot.z+spot.xy;float px=spot.w/far,rough=.35+min(steep,1.)*1.5;
float grain=soft(km*7.)*.5*smoothstep(30.,90.,px)+soft(km*23.)*.55*smoothstep(90.,260.,px)+soft(km*71.)*.6*smoothstep(260.,800.,px);
col*=1.+grain*.30*rough;}
float lit=max(dot(n,sun),0.)/sun.z*.66+max(dot(n,fill),0.)/fill.z*.16+n.z*.18;
lit+=dry*(r.w*.30+r.z*.10);
lit=1.+(lit-1.)*1.3;
vec3 k=lit<1.?mix(vec3(.30,.29,.36),vec3(1.),clamp(lit,0.,1.)):mix(vec3(1.),vec3(1.30,1.25,1.12),clamp((lit-1.)*1.5,0.,1.));
col*=k;
float haze=tall.y*(1.-exp(-pow(max(far-1.45,0.)/2.7,1.5)));
gl_FragColor=vec4(mix(col,vec3(.863,.851,.800),haze),1.);}`)
  for(let n of ['shift','side','pose','face','zone','art','form','part','spot','sun','fill','tall'])at[n]=gl.getUniformLocation(program,n)
  at.p=gl.getAttribLocation(program,'p')
  gl.useProgram(program);gl.uniform1i(at.art,0);gl.uniform1i(at.form,1)
  village=link(`precision highp float;
attribute vec4 p,tint;attribute vec2 push,aux;uniform vec2 shift,hair,pull;uniform float scale;${see}varying lowp vec4 ink;
void main(){float lay=floor(aux.y/16.),rim=aux.y-lay*16.;vec2 d=p.xy+shift;
d+=push*2.*hair.x*max(.2,1.+(d.x*pose.w-d.y*pose.z)*pose.y/face.x);
float a=tint.a*step(aux.x*16.,scale)*mix(1.,hair.y,rim);ink=vec4(tint.rgb*a,a);
gl_Position=seen(d,(p.z-face.y)*face.z+p.w*face.w,pull.x+lay*pull.y);}`,'varying lowp vec4 ink;void main(){if(ink.a<.004)discard;gl_FragColor=ink;}')
  for(let n of ['shift','pose','face','zone','scale','hair','pull'])vat[n]=gl.getUniformLocation(village,n)
  for(let n of ['p','tint','push','aux'])vat[n]=gl.getAttribLocation(village,n)
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
  wrap=gl.getExtension('EXT_texture_filter_anisotropic');crisp=wrap&&!plain?Math.min(4,gl.getParameter(wrap.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1
  let o=new Uint16Array((RING-1)**2*6),n=0
  for(let j=0;j<RING-1;j++)for(let i=0;i<RING-1;i++){let a=j*RING+i;o.set([a,a+1,a+RING,a+1,a+RING+1,a+RING],n);n+=6}
  order=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,order);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,o,gl.STATIC_DRAW)
  job=homeJob=null;tiles.clear();shown=[];working=true;drawn='';dirty=true
  for(let t of [...homeTowns.values(),...works()])t.gl=null
 }
 function start(){
  tried=true
  view=document.createElement('canvas');view.id='ground';view.setAttribute('aria-hidden','true')
  try{
   smooth=wantSmooth()
   gl=view.getContext('webgl',{alpha:false,antialias:smooth,powerPreference:'high-performance'})
   if(!gl)return plainMap()
   prepare()
  }catch(e){working=false;console.warn('Map: using the canvas renderer.',e.message);return plainMap()}
  cv.before(view)
  view.addEventListener('webglcontextlost',e=>{e.preventDefault();working=false;view.hidden=true;plainMap();draw()})
  view.addEventListener('webglcontextrestored',()=>{try{prepare();view.hidden=false}catch(e){working=false}draw()})
 }
 function ready(){
  if(!tried)start()
  return working
 }
 function fail(e){console.warn('Map: using the canvas renderer.',e.message);working=false;job=homeJob=null;broken=!gl.isContextLost();view.hidden=true;turn=0;plainMap()}

 function tile(z,x,y){
  let key=z+'/'+x+'/'+y,t=tiles.get(key)
  if(!t){let side=U/2**z;t={key,z,x,y,side,left:side*x-U*ox,top:side*y-U*oy,lo:-.43,hi:3.1,land:0,art:0,used:0,lack:null,fields:false};tiles.set(key,t)}
  return t
 }
 const whole=t=>t.land&&t.art
 const task=t=>!t.land||t.stale?'land':t.art!==artVersion?'art':!t.fields&&showLand&&t.side<9&&!t.lack?'fields':null

 function* landWork(t){
  let n=t.z>13?128:256,e=t.z+(n===256?8:7),q=steps[20],k=2**(11-t.z),cx=(t.x+.5)*k-q.x,cy=(t.y+.5)*k-q.y,lack=[],M=2,w=n+2*M
  let from=e<20?e:cx>0&&cy>0&&cx<q.w&&cy<q.h?20:19,H
  if(from===e)H=heightsOf(e,t.x*n-M,t.y*n-M,w,w,lack)
  else{
   let r=2**(e-from),a0=(t.x*n-M+.5)/r-.5,b0=(t.y*n-M+.5)/r-.5,i0=Math.floor(a0)-1,j0=Math.floor(b0)-1,m=Math.ceil(w/r)+5,S=heightsOf(from,i0,j0,m,m,lack)
   yield
   let mid=new Float32Array(w*m),bend=f=>[(1-f)**3/6,(3*f**3-6*f*f+4)/6,(-3*f**3+3*f*f+3*f+1)/6,f**3/6];H=new Float32Array(w*w)
   for(let i=0;i<w;i++){let a=a0+i/r-i0-1,f=Math.floor(a),[p,q2,s,u]=bend(a-f);for(let j=0;j<m;j++){let o=j*m+f;mid[j*w+i]=S[o]*p+S[o+1]*q2+S[o+2]*s+S[o+3]*u}}
   for(let j=0;j<w;j++){let b=b0+j/r-j0-1,f=Math.floor(b),[p,q2,s,u]=bend(b-f);for(let i=0;i<w;i++){let o=f*w+i;H[j*w+i]=mid[o]*p+mid[o+w]*q2+mid[o+2*w]*s+mid[o+3*w]*u}}
  }
  let unit=t.side/n;if(unit<.07)for(let pad of pads){
   let m=pad.court?0:BANK,box=[pad.box[0]-m,pad.box[1]-m,pad.box[2]+m,pad.box[3]+m],i0=Math.max(0,Math.floor((box[0]-t.left)/unit)+M),i1=Math.min(w-1,Math.ceil((box[2]-t.left)/unit)+M),j0=Math.max(0,Math.floor((box[1]-t.top)/unit)+M),j1=Math.min(w-1,Math.ceil((box[3]-t.top)/unit)+M)
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){let o=j*w+i,g=graded(pad,t.left+(i-M+.5)*unit,t.top+(j-M+.5)*unit,H[o]);H[o]=pad.court&&g!==H[o]?Math.min(H[o],pad.level-1.5):g}
  }
  yield
  let form=new Uint8Array(n*n*4),d=8*t.side*1000/n,fold=v=>{v/=2;v=v<0?-Math.sqrt(Math.min(1,-v)):Math.sqrt(Math.min(1,v));return 128+v*127},lo=1e9,hi=-1e9,o=0
  let deep=[];for(let b=0;b<9;b++)for(let a=0;a<9;a++)deep.push(lookWide(hollows,(t.x+a/8)/2**t.z,(t.y+b/8)/2**t.z))
  for(let j=0;j<n;j++){
   let gy=(j+.5)/n*8,gj=gy|0;gy-=gj
   for(let i=0;i<n;i++){
    let c=(j+M)*w+i+M,h=H[c],nw=H[c-w-1],ne=H[c-w+1],sw=H[c+w-1],se=H[c+w+1]
    let x=(ne+2*H[c+1]+se-nw-2*H[c-1]-sw)/d,y=(sw+2*H[c+w]+se-nw-2*H[c-w]-ne)/d
    form[o]=fold(x);form[o+1]=fold(y)
    let gx=(i+.5)/n*8,gi=gx|0;gx-=gi;let g=gj*9+gi
    form[o+2]=128+127*((deep[g]*(1-gx)+deep[g+1]*gx)*(1-gy)+(deep[g+9]*(1-gx)+deep[g+10]*gx)*gy)
    let bump=(h*4-H[c-2]-H[c+2]-H[c-2*w]-H[c+2*w])/d;form[o+3]=128+127*Math.max(-1,Math.min(1,bump*1.6))
    if(h<lo)lo=h;if(h>hi)hi=h;o+=4
   }
  }
  yield
  let P=new Float32Array(RING*RING*3),f=n/GRID,deepen=t.side*.018,out=t.side*.0016;o=0
  for(let j=-1;j<=GRID+1;j++)for(let i=-1;i<=GRID+1;i++){
   let a=Math.max(0,Math.min(GRID,i)),b=Math.max(0,Math.min(GRID,j)),c=(b*f+M)*w+a*f+M,h=(H[c]+H[c-1]+H[c-w]+H[c-w-1])/4000
   P[o++]=a*t.side/GRID+(i-a)*out;P[o++]=b*t.side/GRID+(j-b)*out;P[o++]=a===i&&b===j?h:h-deepen
  }
  t.points=t.points||gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,t.points);gl.bufferData(gl.ARRAY_BUFFER,P,gl.STATIC_DRAW)
  t.form=t.form||gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t.form)
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,form);filter(true)
  gl.activeTexture(gl.TEXTURE0)
  t.lo=lo/1000;t.hi=hi/1000;t.land++;t.lack=lack.length?lack:null
  t.stale=lack.some(([e,k])=>steps[e].full[k])
 }
 function filter(small){
  if(!plain)gl.generateMipmap(gl.TEXTURE_2D)
  for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,plain?gl.LINEAR:small?gl.LINEAR_MIPMAP_NEAREST:gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  if(crisp>1)gl.texParameterf(gl.TEXTURE_2D,wrap.TEXTURE_MAX_ANISOTROPY_EXT,crisp)
 }
 function* artWork(t,rich){
  let w=span(),s=w/t.side,X=t.left+t.side/2,Y=t.top+t.side/2,version=artVersion
  if(s>=290&&texture.naturalWidth)for(let n=0;n<16;n++)if(!groundTiles.has((n>>2)+':'+(n&3))){groundChunk(n>>2,n&3);yield}
  if(rich){let found=false;for(let f of fieldsUnder(X,Y,t.side/2,s)){found=true;if(f)yield* growField(f)}if(!found){t.fields=true;return}yield}
  let kept=[W,H,cam,c],g=paper.getContext('2d',{willReadFrequently:true});if(paper.width!==INK)paper.width=paper.height=INK
  try{
   g.setTransform(INK/w,0,0,INK/w,0,0);W=H=w;cam=[X,Y,s];c=g;landFirst=false
   paintLand(([a,b])=>[(a-X)*s+w/2,(b-Y)*s+w/2],s)
  }finally{[W,H,cam,c]=kept;landFirst=true}
  yield
  let fresh=!t.tex;t.tex=t.tex||gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.tex)
  if(fresh)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,paper);else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGB,gl.UNSIGNED_BYTE,paper)
  filter()
  t.art=version;t.fields=!!rich||!showLand
 }
 function drop(t){tiles.delete(t.key);if(t.tex)gl.deleteTexture(t.tex);if(t.form)gl.deleteTexture(t.form);if(t.points)gl.deleteBuffer(t.points)}
 function sweep(){
  let most=compact.matches?84:190;if(tiles.size<=most)return
  let old=[...tiles.values()].filter(t=>t.used<age&&(!job||job.t!==t)&&t.z>8).sort((a,b)=>a.used-b.used)
  for(let t of old.slice(0,tiles.size-most))drop(t)
 }

 function pick(){
  let out=[],[x,y,s]=cam,big=span()*1.45,ax=W/2/lens*1.02,ay=H/2/lens*1.02
  let visit=(z,X,Y,lo,hi)=>{
   let side=U/2**z,l=side*X-U*ox-x,t=side*Y-U*oy-y,known=tiles.get(z+'/'+X+'/'+Y)
   if(known&&known.land){lo=known.lo;hi=known.hi}
   else{let a=1e9,b=-1e9;for(let n=0;n<9;n++){let h=lookWide(overview,(X+(n%3)/2)/2**z,(Y+(n/3|0)/2)/2**z)/1000;if(h<a)a=h;if(h>b)b=h}let room=Math.min(.9,.09+side*.03);lo=Math.max(lo,a-room);hi=Math.min(hi,b+room);if(hi<lo)hi=lo}
   let out0=0,out1=0,out2=0,out3=0,out4=0,near=1e9
   for(let n=0;n<8;n++){
    let dx=l+(n&1?side:0),dy=t+(n&2?side:0),h=((n&4?hi:lo)-datum/1000)*tall,g=dx*tsi-dy*tco,k=eye+g*slope-h*cosine,u=dx*tco+dy*tsi,v=g*cosine+h*slope
    if(k<near)near=k
    if(u<-ax*k)out0++;if(u>ax*k)out1++;if(v<-ay*k)out2++;if(v>ay*k)out3++;if(k<eye*.04)out4++
   }
   if(out0>7||out1>7||out2>7||out3>7||out4>7||near>eye*7)return
   near=Math.max(near,eye*.12)
   if(side*s*eye/near>big&&z<18){for(let n of [0,1,2,3])visit(z+1,X*2+(n&1),Y*2+(n>>1),lo,hi);return}
   let q=tile(z,X,Y);q.near=near;out.push(q)
  }
  for(let X=151;X<156;X++)for(let Y=101;Y<107;Y++)visit(8,X,Y,-.43,3.1)
  return out.sort((a,b)=>a.near-b.near)
 }
 function queue(list){
  age++;wish=[]
  let squares=[],have=new Set(),ask=(t,late)=>{t.used=age;let k=task(t);if(k)wish.push([(k==='land'?0:k==='art'?1:4)+(late||0),t]);if(t.lack)for(let v of t.lack){let key=v[0]*9999+v[1];if(!have.has(key)){have.add(key);squares.push(v)}}}
  for(let t of list){
   ask(t)
   if(!whole(t)&&!instead(t)&&t.z>9){let u=tile(Math.max(8,t.z-3),t.x>>Math.min(3,t.z-8),t.y>>Math.min(3,t.z-8));ask(u,-1)}
  }
  let goal=flying();if(goal&&overview)for(let t of from(goal,()=>pick()))ask(t,2)
  if(!first)for(let n=0;n<30;n++){let t=tile(8,151+n%5,101+(n/5|0));if(task(t))wish.push([6,t])}
  wish.sort((a,b)=>a[0]-b[0]);fetchSquares(squares)
  if((wish.length||job)&&!toiling)toiling=requestAnimationFrame(toil)
 }
 function instead(t){for(let z=t.z-1,x=t.x>>1,y=t.y>>1;z>7;z--,x>>=1,y>>=1){let u=tiles.get(z+'/'+x+'/'+y);if(u&&whole(u))return u}return null}
 let lately=0,pace=16
 function toil(){
  toiling=0;if(!working||!overview)return
  let began=performance.now(),gap=began-lately;lately=began;if(gap<1500)pace+=(gap-pace)*.4
  let room=first?Math.max(24,Math.min(70,pace*.6)):moving()?4:Math.max(9,Math.min(60,pace*.5)),did=false
  try{
   while(performance.now()-began<room){
    if(!job){
     let next;while(wish.length){let t=wish.shift()[1],k=task(t);if(k&&tiles.get(t.key)===t){next=[t,k];break}}
     if(!next)break
     job={t:next[0],kind:next[1],gen:next[1]==='land'?landWork(next[0]):artWork(next[0],next[1]==='fields')}
    }
    if(!job.gen.next().done)continue
    let {t,kind}=job;job=null;dirty=did=true
    let more=task(t);if(more)more==='fields'?wish.push([4,t]):wish.unshift([0,t])
    if(kind==='land'&&t.lack)fetchSquares([...t.lack,...haul.list])
   }
  }catch(e){fail(e);return draw()}
  if(did){sweep();if(!moving())frame()||draw()}
  if((job||wish.length)&&!toiling)toiling=requestAnimationFrame(toil);else if(!wish.length&&!haul.busy.size&&!haul.list.length){detail=detail||true;if(first){first=false;frame()||draw()}}
 }
 function frame(){
  try{render();return true}
  catch(e){fail(e);return false}
 }
 function render(){
  let dpr=Math.min(2,devicePixelRatio||1),vw=Math.round(W*dpr),vh=Math.round(H*dpr)
  if(view.width!==vw||view.height!==vh){view.width=vw;view.height=vh;dirty=true}
  if(!overview){gl.viewport(0,0,vw,vh);gl.clearColor(217/255,200/255,166/255,1);gl.clear(gl.COLOR_BUFFER_BIT);return}
  let [x,y,s]=cam,built=s>=38,now=[x,y,s,slope,turn,datum,built?homesDue()+':'+homeSeq+':'+(s>=480):''].join()
  if(now!==drawn||dirty||wish.length===0)shown=pick()
  queue(shown)
  if(now===drawn&&!dirty)return
  drawn=now;dirty=false
  let near=eye*.04,far=eye*8,zone=[2*lens/W,2*lens/H,(far+near)/(far-near),-2*far*near/(far-near)]
  gl.viewport(0,0,vw,vh);gl.clearColor(.863,.851,.8,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.useProgram(program);gl.enableVertexAttribArray(at.p);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,order)
  gl.uniform4f(at.pose,cosine,slope,tco,tsi);gl.uniform4f(at.face,eye,datum/1000,tall,stand);gl.uniform4f(at.zone,...zone)
  let lamp=(r,f,z)=>{let l=Math.hypot(r,f,z);return [(r*tco+f*tsi)/l,(r*tsi-f*tco)/l,z/l]}
  gl.uniform3f(at.sun,...lamp(-.72,.52,.62));gl.uniform3f(at.fill,...lamp(.75,.25,.8));gl.uniform2f(at.tall,Math.max(tall,growth(s))*1.12,sat((slope-.35)/.3))
  let done=new Set(),lay=(t,l=0,u=0,r=1,b=1)=>{
   if(!l&&!u&&r===1&&b===1){if(done.has(t))return;done.add(t)}
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t.form);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t.tex)
   gl.bindBuffer(gl.ARRAY_BUFFER,t.points);gl.vertexAttribPointer(at.p,3,gl.FLOAT,false,0,0)
   gl.uniform2f(at.shift,t.left-x,t.top-y);gl.uniform1f(at.side,t.side);gl.uniform4f(at.part,l-.0016,u-.0016,r+.0016,b+.0016);let m=v=>v-Math.floor(v/64)*64;gl.uniform4f(at.spot,m(t.left+640),m(t.top+640),t.side,plain?0:s)
   gl.drawElements(gl.TRIANGLES,(RING-1)**2*6,gl.UNSIGNED_SHORT,0)
  }
  for(let t of shown){
   if(whole(t)){lay(t);continue}
   let kids=[0,1,2,3].map(n=>tiles.get(t.z+1+'/'+(t.x*2+(n&1))+'/'+(t.y*2+(n>>1))));if(kids.every(q=>q&&whole(q))){for(let q of kids){q.used=age;lay(q)}continue}
   let u=instead(t);if(!u)continue
   let k=2**(t.z-u.z),l=t.x/k-u.x,a=t.y/k-u.y;u.used=age;lay(u,l,a,l+1/k,a+1/k)
  }
  if(built)homesOnTop(zone)
 }
 const LAY=24
 function pen(){
  let room=6000,raw,f,u,b,n=0,open=()=>{f=new Float32Array(raw);u=new Uint8Array(raw);b=new Int8Array(raw)}
  raw=new ArrayBuffer(room*LAY);open()
  let v=(x,y,z,up,paint,lay,lod=0,px=0,py=0,hair=0)=>{
   if(n===room){let old=u;room*=2;raw=new ArrayBuffer(room*LAY);open();u.set(old)}
   f[n*6]=x;f[n*6+1]=y;f[n*6+2]=z;f[n*6+3]=up;let m=n*LAY+16;u[m]=paint[1];u[m+1]=paint[2];u[m+2]=paint[3];u[m+3]=paint[4];b[m+4]=Math.round(px*63.5);b[m+5]=Math.round(py*63.5);u[m+6]=Math.min(255,Math.ceil(lod/16));u[m+7]=lay*16+hair;n++
  }
  let quad=(a,b2,c2,d,paint,lay,lod)=>{for(let p of [a,b2,c2,a,c2,d])v(p[0],p[1],p[2],p[3],paint,lay,lod)}
  let wall=(a,b2,base,up,foot,paint,lay=1)=>{let low=paint.map((k,i)=>i&&i<4?Math.round(k*.72):k),A=[a[0],a[1],base,up,paint,lay],B=[b2[0],b2[1],base,up,paint,lay],C=[b2[0],b2[1],foot,0,low,lay],D=[a[0],a[1],foot,0,low,lay];for(let p of [D,C,B,D,B,A])v(...p)}
  return {v,quad,wall,get n(){return n},send(t,solid){
   let points=t.gl?.points||gl.createBuffer()
   gl.bindBuffer(gl.ARRAY_BUFFER,points);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(raw,0,n*LAY),gl.STATIC_DRAW)
   t.gl={points,count:solid??n,all:n,stamp:t.due};homeSeq++
  }}
 }
 function* pack(town){
  for(let w=kitWork(town);!w.next().done;)yield
  let kits=town.kits,p=pen(),{v,quad,wall}=p
  for(let i=0;i<kits.length;i++){
   let k=kits[i],{q,base,foot,n:m,up,inn}=k,roof=[0,...k.rgb],rim=homeInk.rim
   for(let e=0;e<m;e++)wall(q[e],q[(e+1)%m],base,up,foot,sunny(inn[e],'#8d6a46','#c1a57b'))
   for(let t of k.tri)v(q[t][0],q[t][1],base,up,roof,2)
   for(let e=0;e<m;e++){
    let j=(e+1)%m,pe=(e+m-1)%m,ax=inn[pe][0]+inn[e][0],ay=inn[pe][1]+inn[e][1],bx=inn[e][0]+inn[j][0],by=inn[e][1]+inn[j][1],A=[q[e][0],q[e][1],base,up],B=[q[j][0],q[j][1],base,up]
    v(...A,rim,3,0,0,0,1);v(...B,rim,3,0,0,0,1);v(...B,rim,3,0,bx,by,1);v(...A,rim,3,0,0,0,1);v(...B,rim,3,0,bx,by,1);v(...A,rim,3,0,ax,ay,1)
   }
   for(let e of k.edge)quad(...e.map(p=>[p[0],p[1],base,up]),homeInk.edge,4,k.lodEdge)
   if(i%40===39)yield
  }
  let solid=p.n
  for(let i=0;i<kits.length;i++){for(let d of kits[i].fine)if(d.lod<=4080)quad(...d.pts.map(p=>[p[0],p[1],kits[i].base,kits[i].up]),homeInk[d.paint],5,d.lod);if(i%80===79)yield}
  p.send(town,solid)
 }
 let workList=null
 function works(){
  if(workList||!references.length)return workList||[]
  let groups=new Map(),add=(k,o,make,sites)=>{let t=groups.get(k);if(!t)groups.set(k,t={k,box:[1/0,1/0,-1/0,-1/0],list:[],stamp:-1,due:1,gl:null,used:0,make,sites});t.list.push(o);let [a,b,d,e]=o.box;t.box=[Math.min(t.box[0],a),Math.min(t.box[1],b),Math.max(t.box[2],d),Math.max(t.box[3],e)]}
  for(let o of references)if(o.properties.height_est_m||levels[o.id]?.[1])add('='+o.id.slice(0,3),o,raiseWorks)
  let line=jer.wall.flatMap(w=>w[0]);add('=walls',{box:bounds(line)},raiseWalls,true)
  return workList=[...groups.values()]
 }
 const stock=()=>[...works().filter(t=>!t.sites||showSites),...(showInfill&&contexts.length?homePlaces():[])]
 const ink=(h,a=255)=>['',...rgba4(h).slice(0,3),a]
 const inward=q=>{let area=0,n=q.length;for(let i=0;i<n;i++){let [x,y]=q[i],[a,b]=q[(i+1)%n];area+=x*b-a*y}let way=area>0?1:-1;return q.map(([x,y],i)=>{let [a,b]=q[(i+1)%n],l=Math.hypot(a-x,b-y)||1;return [-(b-y)/l*way,(a-x)/l*way]})}
 function outline(p,q,inn,z,up,paint,lay,dash){
  q.forEach((A,e)=>{
   let B=q[(e+1)%q.length],l=len(A,B),[nx,ny]=inn[e],at=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],n=dash?Math.max(1,Math.round(l/dash)):1
   for(let i=0;i<n;i++){let a=at(i/n),b=at(dash?(i+.62)/n:1);for(let [v,k] of [[a,0],[b,0],[b,1],[a,0],[b,1],[a,1]])p.v(v[0],v[1],z,up,paint,lay,112,nx*k*2,ny*k*2)}
  })
 }
 function clipped(poly,hull){
  let inn=inward(hull),out=poly
  hull.forEach((A,e)=>{let [nx,ny]=inn[e],side=v=>(v[0]-A[0])*nx+(v[1]-A[1])*ny,next=[];out.forEach((v,i)=>{let w=out[(i+1)%out.length],a=side(v),b=side(w);if(a>=0)next.push(v);if(a*b<0){let t=a/(a-b);next.push([v[0]+(w[0]-v[0])*t,v[1]+(w[1]-v[1])*t])}});out=next})
  return out
 }
 function hullOf(points){
  let a=points.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]),half=list=>{let o=[];for(let v of list){while(o.length>1&&(o[o.length-1][0]-o[o.length-2][0])*(v[1]-o[o.length-2][1])-(o[o.length-1][1]-o[o.length-2][1])*(v[0]-o[o.length-2][0])<=0)o.pop();o.push(v)}o.pop();return o}
  return [...half(a),...half(a.reverse())]
 }
 function* raiseWorks(t){
  let p=pen(),{v,quad,wall}=p
  let court=t.list.find(o=>levels[o.id]?.[1])
  if(court){pave(p,court,t.list);yield}
  for(let o of t.list){
   if(o===court)continue
   let {base,foot}=seat(o),kind=o.properties.kind,up=o.properties.height_est_m/1000,q=o.points.slice(0,-1),inn=inward(q),on=court&&padAt(...o.centre)?6:0;base/=1000;foot/=1000
   let grand=kind==='sanctuary'||kind==='palace'||kind==='portico',[dark,light]=kind==='sanctuary'?['#a98a5c','#eadbb4']:['#94704b','#cdb185']
   q.forEach((a,e)=>wall(a,q[(e+1)%q.length],base,up,foot,sunny(inn[e],dark,light),on+1))
   for(let k of triangles(q))v(q[k][0],q[k][1],base,up,ink(kind==='sanctuary'?'#fff2cb':'#e7d1a5'),on+2)
   let [O,A,,D]=q;if(len(O,D)>len(O,A))[A,D]=[D,A]
   let L=len(O,A)*1000,B=len(O,D)*1000,at=(a,b)=>[O[0]+(A[0]-O[0])*a+(D[0]-O[0])*b,O[1]+(A[1]-O[1])*a+(D[1]-O[1])*b,base,up],rect=(a,b,d,e,paint,lay,lod)=>quad(at(a,b),at(d,b),at(d,e),at(a,e),paint,on+lay,lod)
   if(kind==='sanctuary'){
    for(let k=3.5;k<L;k+=3.5)rect(k/L,0,(k+.3)/L,1,ink('#735435',70),3,560);for(let k=3.5;k<B;k+=3.5)rect(0,k/B,1,(k+.3)/B,ink('#735435',70),3,560)
    rect(.22,.23,.78,.77,ink('#a47830'),4);rect(.26,.27,.74,.73,ink('#f9e2aa'),5)
   }else if(kind==='portico'){
    let e=Math.min(.42,14/B);rect(0,.5-e,1,.5+e,ink('#c5a77a'),3);for(let k=3;k<L-3;k+=5)for(let b of [.5-e,.5+e-2/B])rect(k/L,b,(k+2)/L,b+2/B,ink('#f6e4bf'),4,240)
   }else if(kind==='palace'||kind==='hall'||o.id==='JRS-MANSION'){
    rect(.16,.16,.84,.84,ink('#b68e5c'),3);rect(.23,.23,.77,.77,ink('#e2c79b'),4);for(let k=-3;k<=3;k++)for(let b of [.2,.8])rect(.5+k*.09-.6/L,b-.6/B,.5+k*.09+.6/L,b+.6/B,ink('#fff0c6'),5,320)
   }else{rect(.24,.21,.43,.38,homeInk.open,3,240);rect(.65,.62,.65+1/L,.62+1.4/B,homeInk.door,4,600)}
   outline(p,q,inn,base,up,ink(o.properties.geometry_status==='mapped'?'#124e4b':'#914620'),on+6,grand?.0085:Math.min(.0045,len(O,A)/4))
   yield
  }
  p.send(t)
 }
 function pave(p,o,list){
  let {v,quad,wall}=p,q=o.points.slice(0,-1),inn=inward(q),z=levels[o.id][0]/1000,n=q.length,tri=triangles(q),[cx,cy]=o.centre
  q.forEach((a,e)=>{
   let b=q[(e+1)%n],l=len(a,b),parts=Math.max(1,Math.ceil(l/.02)),at=k=>[a[0]+(b[0]-a[0])*k/parts,a[1]+(b[1]-a[1])*k/parts],paint=sunny(inn[e],'#a08054','#dcc698')
   for(let k=0;k<parts;k++){let A=at(k),B=at(k+1),foot=Math.min(bare(...A),bare(...B),z*1000)/1000-.006;wall(A,B,z,0,foot,paint,0)
    for(let h=.005;h<.04&&z-h>foot;h+=.005)quad([...A,z-h,0],[...B,z-h,0],[...B,z-h-.0005,0],[...A,z-h-.0005,0],ink('#6f5432',90),1,420)}
  })
  for(let k of tri)v(q[k][0],q[k][1],z,0,ink('#dfceaa'),0)
  for(let way of [-.16,-.16+Math.PI/2]){
   let c=Math.cos(way),s=Math.sin(way),off=q.map(([x,y])=>-(x-cx)*s+(y-cy)*c),end=Math.max(...off)
   for(let d=Math.min(...off)+.0035;d<end;d+=.007){
    let cuts=[];q.forEach(([x,y],i)=>{let [a,b]=q[(i+1)%n],m=off[i]-d,w=off[(i+1)%n]-d;if((m<0)!==(w<0)){let k=m/(m-w);cuts.push((x+(a-x)*k-cx)*c+(y+(b-y)*k-cy)*s)}})
    cuts.sort((a,b)=>a-b);let at=(u,e)=>[cx+u*c-(d+e)*s,cy+u*s+(d+e)*c,z,0];for(let k=0;k+1<cuts.length;k+=2)quad(at(cuts[k],0),at(cuts[k+1],0),at(cuts[k+1],.0003),at(cuts[k],.0003),ink('#735435',64),1,560)
   }
  }
  for(let size of [.974,.924]){
   let loop=q.map(([x,y])=>[cx+(x-cx)*size,cy+(y-cy)*size]),band=(w,paint,lay)=>loop.forEach((a,e)=>{let b=loop[(e+1)%n],f=(e+n-1)%n,g=(e+1)%n,m=(i,j)=>{let x=inn[i][0]+inn[j][0],y=inn[i][1]+inn[j][1],k=Math.max(.5,(x*x+y*y)/2);return [x/k*w/2,y/k*w/2]},[ax,ay]=m(f,e),[bx,by]=m(e,g);quad([a[0]-ax,a[1]-ay,z,0],[b[0]-bx,b[1]-by,z,0],[b[0]+bx,b[1]+by,z,0],[a[0]+ax,a[1]+ay,z,0],paint,lay)})
   band(.009,ink('#715334'),2);band(.006,ink('#f1dbaf'),3)
   let gone=0;loop.forEach((a,e)=>{let b=loop[(e+1)%n],l=len(a,b),ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l,[nx,ny]=inn[e],d=(Math.ceil(gone/.0055)*.0055)-gone;for(;d<l-.0015;d+=.0055){let at=(k,w)=>[a[0]+ux*(d+k)+nx*w,a[1]+uy*(d+k)+ny*w,z,0];quad(at(0,-.002),at(.0015,-.002),at(.0015,.002),at(0,.002),ink('#99794e'),4,200)}gone+=l})
  }
  for(let b of list)if(b!==o&&padAt(...b.centre)){
   let d=Math.min(18,b.properties.height_est_m)/1000,foot=b.points.slice(0,-1),hull=hullOf([...foot,...foot.map(([x,y])=>[x+d*.52*1.4,y+d*.72*1.4])]),part=clipped(q,hull);if(part.length>2)for(let k of triangles(part))v(part[k][0],part[k][1],z,0,ink('#2c1d10',118),5)
  }
  outline(p,q,inn,z,0,ink('#124e4b'),6)
 }
 function* raiseWalls(t){
  let p=pen(),{v,quad,wall}=p
  for(let [line,solid] of jer.wall){
   if(!solid)continue
   let way=[line[0]];for(let k=1;k<line.length;k++){let a=line[k-1],b=line[k],n=Math.max(1,Math.ceil(len(a,b)/.009));for(let i=1;i<=n;i++)way.push([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n])}
   let raw=way.map(w=>bare(...w)),z=raw.map((_,i)=>{let a=raw.slice(Math.max(0,i-2),i+3);return a.reduce((s,k)=>s+k)/a.length/1000}),up=.009,half=.0027
   let side=way.map((_,i)=>{let a=way[Math.max(0,i-1)],b=way[Math.min(way.length-1,i+1)],l=len(a,b)||1;return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}),at=(i,k)=>[way[i][0]+side[i][0]*half*k,way[i][1]+side[i][1]*half*k]
   let face=(a,b,za,zb,n)=>{let paint=sunny(n,'#94744a','#d6bd8c'),low=paint.map((k,i)=>i&&i<4?Math.round(k*.72):k);for(let [q,h,w,c] of [[a,za-.014,0,low],[b,zb-.014,0,low],[b,zb,up,paint],[a,za-.014,0,low],[b,zb,up,paint],[a,za,up,paint]])v(q[0],q[1],h,w,c,1)}
   for(let i=0;i+1<way.length;i++){
    let a=at(i,-1),b=at(i+1,-1),d=at(i+1,1),e=at(i,1),n=side[i]
    face(a,b,z[i],z[i+1],n);face(d,e,z[i+1],z[i],[-n[0],-n[1]])
    quad([...a,z[i],up],[...b,z[i+1],up],[...d,z[i+1],up],[...e,z[i],up],ink('#f0dcae'),2)
    for(let k of [-1,1]){let A=[...at(i,k),z[i],up],B=[...at(i+1,k),z[i+1],up],c=ink('#5d4526'),[x,y]=[-n[0]*k*1.3,-n[1]*k*1.3];v(...A,c,4);v(...B,c,4);v(...B,c,4,0,x,y);v(...A,c,4);v(...B,c,4,0,x,y);v(...A,c,4,0,x,y)}
   }
   let m=way.length-1,ux=[side[0][1],-side[0][0]],uz=[-side[m][1],side[m][0]]
   face(at(0,1),at(0,-1),z[0],z[0],[-ux[0],-ux[1]]);face(at(m,-1),at(m,1),z[m],z[m],[-uz[0],-uz[1]]);yield
  }
  let o=seen.get('JRS-PLATFORM');if(o){
   let h=levels[o.id][0]/1000,a=project(31.77935,35.23675),b=project(31.77695,35.23713),l=len(a,b),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],box=[[a,-1],[b,-1],[b,1],[a,1]].map(([w,k])=>[w[0]+n[0]*.0065*k,w[1]+n[1]*.0065*k])
   quad(...box.map(w=>[...w,h,0]),ink('#8a5a2a',112),5,430);outline(p,box,inward(box),h,0,ink('#fff0c4'),6,.009)
   for(let w of [[31.77620,35.23737],[31.77582,35.23477]]){let [x,y]=project(...w),q=[[x-.011,y-.010],[x+.011,y-.010],[x+.011,y+.010],[x-.011,y+.010]];outline(p,q,inward(q),h,0,ink('#5a2410'),6);outline(p,q,inward(q),h,0,ink('#ffd9a0'),7,.0045)}
  }
  p.send(t)
 }
 const meets=(t,[x,y,s])=>{let [a,b,d,e]=t.box,r=Math.hypot(W,H)/2/s*(1+slope*2)+.1;return a<x+r&&d>x-r&&b<y+r&&e>y-r}
 function trim(){
  if(!compact.matches)return
  let goal=flying(),live=[...homeTowns.values()].filter(t=>t.gl),rest=live.filter(t=>!meets(t,cam)&&!(goal&&meets(t,goal))).sort((a,b)=>b.used-a.used)
  for(let t of rest.slice(Math.max(1,6-live.length+rest.length))){gl.deleteBuffer(t.gl.points);t.gl=null;t.kits=[];t.stamp=-1;homeSeq++}
 }
 function till(){
  tilling=0;if(!working||!overview)return
  let began=performance.now(),room=moving()?2.5:Math.max(job?2.5:6,Math.min(40,pace*.3)),goal=flying()
  try{
   while(performance.now()-began<room){
    if(!homeJob){
     let t=stock().find(t=>(!t.gl||t.gl.stamp!==t.due)&&settled(t)&&(meets(t,cam)||goal&&goal[2]>=38&&meets(t,goal)));if(!t)return
     homeJob={town:t,gen:t.make?t.make(t):pack(t)}
    }
    if(homeJob.gen.next().done){homeJob.town.used=performance.now();homeJob=null;dirty=true;trim();if(!moving())frame()||draw()}
   }
  }catch(e){homeJob=null;fail(e);return draw()}
  if(!tilling)tilling=requestAnimationFrame(till)
 }
 function settled(t){
  let q=steps[20],k=U/2048,ok=true
  for(let x of [t.box[0],t.box[2]])for(let y of [t.box[1],t.box[3]]){let X=Math.floor((x+U*ox)/k)-q.x,Y=Math.floor((y+U*oy)/k)-q.y,n=Y*q.w+X;if(X>=0&&Y>=0&&X<q.w&&Y<q.h&&q.has[n]&&!q.full[n]&&!((haul.failed.get('20:'+n)||0)>0)){ok=false;if(!haul.list.some(v=>v[0]===20&&v[1]===n))haul.list.push([20,n])}}
  if(!ok)pump()
  return ok
 }
 function homesDue(){
  let need=!!flying(),names=''
  for(let t of stock()){if(!meets(t,cam))continue;if(!t.gl||t.gl.stamp!==t.due)need=true;if(t.gl)names+=t.k}
  if(need&&!tilling)tilling=requestAnimationFrame(till)
  return names
 }
 function homesOnTop(zone){
  let [x,y,s]=cam,now=performance.now(),towns=stock().filter(t=>t.gl&&meets(t,cam))
  for(let t of towns)t.used=now
  if(!towns.length)return
  let dpr=view.width/W,list=['p','tint','push','aux']
  gl.useProgram(village);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  for(let n of list)gl.enableVertexAttribArray(vat[n])
  gl.uniform2f(vat.shift,-x,-y);gl.uniform4f(vat.pose,cosine,slope,tco,tsi);gl.uniform4f(vat.face,eye,datum/1000,tall,stand);gl.uniform4f(vat.zone,...zone);gl.uniform1f(vat.scale,s)
  gl.uniform2f(vat.hair,1/dpr/s,Math.min(1,.00029*s*dpr))
  let high=1-sat(stand*2.2);gl.uniform2f(vat.pull,eye*(.0006+.0008*high)+.004*Math.max(high,1-sat((s-120)/360)),Math.max(eye*.00018,.0001+.0006*high))
  for(let t of towns){
   gl.bindBuffer(gl.ARRAY_BUFFER,t.gl.points)
   gl.vertexAttribPointer(vat.p,4,gl.FLOAT,false,LAY,0);gl.vertexAttribPointer(vat.tint,4,gl.UNSIGNED_BYTE,true,LAY,16)
   gl.vertexAttribPointer(vat.push,2,gl.BYTE,true,LAY,20);gl.vertexAttribPointer(vat.aux,2,gl.UNSIGNED_BYTE,false,LAY,22)
   gl.drawArrays(gl.TRIANGLES,0,s>=480?t.gl.all:t.gl.count)
  }
  for(let n of list)gl.disableVertexAttribArray(vat[n])
  gl.disable(gl.BLEND)
 }
 return {ready,frame,
  recover(){if(tried&&gl&&!working&&!broken&&!gl.isContextLost())try{prepare();view.hidden=false}catch(e){broken=true}},
  refresh(land){artVersion++;dirty=true;if(land)homeStamp++},repaint(){artVersion++;dirty=true},
  raise(t,n){
   dirty=true
   if(!t){for(let q of tiles.values())q.stale=true;return draw()}
   let e=t.e,k=U/2**(e-9),l=(t.x+n%t.w)*k-U*ox,u=(t.y+(n/t.w|0))*k-U*oy
   for(let q of tiles.values())if(q.lack&&q.lack.some(v=>v[0]===e&&v[1]===n))q.stale=true
   if(e===20)for(let h of [...homeTowns.values(),...works()])if(h.box[0]<l+k&&h.box[2]>l&&h.box[1]<u+k&&h.box[3]>u)h.due++
   if(!moving())draw()
  },
  wake(){if(working&&!moving())draw()},
  relevel(boxes){for(let q of tiles.values())if(boxes.some(b=>q.left<b[2]&&q.left+q.side>b[0]&&q.top<b[3]&&q.top+q.side>b[1])){q.stale=true;q.art=0}dirty=true},
  homes(){return working},
  get busy(){return !overview||!!job||!!homeJob||wish.length>0||haul.busy.size>0||haul.list.length>0},get info(){return {working,tiles,shown,job,wish,homeJob,smooth,haul}}}
})()
function extent(){return [U*(302/512-ox),U*(203/512-oy),U*9/512,U*11/512]}
