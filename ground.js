const basalts=['#77736b','#6b675f','#858075','#7d7467','#93897a'],roofTints=['#c0aa87','#baa07c','#dcc9a5','#af9071','#e1cda8'],stallTints=['#b9633a','#994630','#dbaa58','#decc9d']
const rgba4=t=>[1,3,5,7].map(n=>t.length>n?parseInt(t.slice(n,n+2),16):255)
const homeInk=Object.fromEntries(Object.entries({dark:'#94704b',light:'#b89a71',shadow:'#2c1d10a6',rim:'#735b40',edge:'#fff6c698',open:'#53463188',door:'#6e5335',sill:'#f7e2ae',fleckLight:'#fffada20',fleckDark:'#6a451323',stripe:'#f2daa0aa'}).map(([k,t])=>[k,[t,...rgba4(t)]]))
function triangles(q){
 let left=q.map((_,n)=>n),out=[],cross=(a,b,d)=>(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])
 let way=Math.sign(q.reduce((v,[x,y],n)=>{let [a,b]=q[(n+1)%q.length];return v+x*b-a*y},0))||1
 for(let guard=0;left.length>3&&guard<40;guard++){
  let n=left.findIndex((m,n)=>{let a=q[left[(n+left.length-1)%left.length]],b=q[m],d=q[left[(n+1)%left.length]];return cross(a,b,d)*way>0&&!left.some(o=>q[o]!==a&&q[o]!==b&&q[o]!==d&&cross(a,b,q[o])*way>=0&&cross(b,d,q[o])*way>=0&&cross(d,a,q[o])*way>=0)})
  if(n<0)break
  out.push(left[(n+left.length-1)%left.length],left[n],left[(n+1)%left.length]);left.splice(n,1)
 }
 for(let n=1;n<left.length-1;n++)out.push(left[0],left[n],left[n+1])
 return out
}
let homeStamp=0
const fleckLimit=()=>Math.max(1600,screen.width||0,screen.height||0)
function homeKit(o){
 let p=o.properties,q=o.points.slice(0,-1),n=q.length,t=p.height_est_m||0,up=t/1000,off=Math.min(18,t||4)/1000
 let r=rng([...o.id].reduce((v,ch)=>v*17+ch.charCodeAt(0)|0,0),17),stall=p.kind==='stall'
 let roof=stall?stallTints[Math.floor(r()*4)]:(p.place==='Capernaum'?basalts:roofTints)[Math.floor(r()*5)]
 let z=q.map(([x,y])=>elev(x,y)/1000),[cx,cy]=o.centre,zc=elev(cx,cy)/1000,tri=triangles(q)
 let area=0;for(let i=0;i<n;i++){let [x,y]=q[i],[a,b]=q[(i+1)%n];area+=x*b-a*y}
 let way=area>0?1:-1,inn=q.map(([x,y],i)=>{let [a,b]=q[(i+1)%n],dx=a-x,dy=b-y,l=Math.hypot(dx,dy)||1;return [-dy/l*way,dx/l*way]})
 let zAt=(x,y)=>{
  for(let m=0;m<tri.length;m+=3){
   let a=tri[m],b=tri[m+1],d=tri[m+2],[x1,y1]=q[a],[x2,y2]=q[b],[x3,y3]=q[d],det=(y2-y3)*(x1-x3)+(x3-x2)*(y1-y3);if(!det)continue
   let u=((y2-y3)*(x-x3)+(x3-x2)*(y-y3))/det,v=((y3-y1)*(x-x3)+(x1-x3)*(y-y3))/det,w=1-u-v
   if(u>=-1e-4&&v>=-1e-4&&w>=-1e-4)return u*z[a]+v*z[b]+w*z[d]
  }
  return zc
 }
 let [left,top,right,bottom]=o.box,w=right-left,h=bottom-top
 let lodEdge=Math.max(15/w,12/h),edge=[],sun=[-.00036,-.00036],bandOf=i=>{let d=inn[i][0]*sun[0]+inn[i][1]*sun[1];return d>1e-7?[Math.max(0,d-.000275),d+.000275]:null}
 for(let i=0;i<n;i++){
  let me=bandOf(i);if(!me)continue
  let j=(i+1)%n,prev=bandOf((i+n-1)%n)||[0,0],next=bandOf(j)||[0,0],np=inn[(i+n-1)%n],nn=inn[j],ni=inn[i]
  let at=(v,d,nb,e)=>{let x=v[0]+ni[0]*d+nb[0]*e,y=v[1]+ni[1]*d+nb[1]*e;return [x,y,zAt(x,y)+up]}
  edge.push([at(q[i],me[0],np,prev[0]),at(q[j],me[0],nn,next[0]),at(q[j],me[1],nn,next[1]),at(q[i],me[1],np,prev[1])])
 }
 let turn=(p.axis_true_deg-90)*rad,co=Math.cos(turn),si=Math.sin(turn),into=([x,y])=>[(x-cx)*co+(y-cy)*si,-(x-cx)*si+(y-cy)*co],out=(x,y)=>[cx+x*co-y*si,cy+x*si+y*co]
 let fq=q.map(into),uniq=a=>a.sort((x,y)=>x-y).filter((v,i)=>!i||v-a[i-1]>1e-6),xs=uniq(fq.map(v=>v[0])),ys=uniq(fq.map(v=>v[1])),cells=[]
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<ys.length-1;j++)if(inPoly((xs[i]+xs[i+1])/2,(ys[j]+ys[j+1])/2,fq))cells.push([xs[i],ys[j],xs[i+1],ys[j+1]])
 let fine=[],lodFine=Math.max(10/w,8/h),lodFleck=Math.max(24/w,lodFine)
 let put=(x,y,a,b,paint,lod)=>{x+=.0007;y+=.0007
  for(let [l,t,r2,b2] of cells){
   let x0=Math.max(x,l),y0=Math.max(y,t),x1=Math.min(x+a,r2),y1=Math.min(y+b,b2);if(x1-x0<1e-6||y1-y0<1e-6)continue
   fine.push({paint,lod,pts:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(([u,v])=>{let [X,Y]=out(u,v);return [X,Y,zAt(X,Y)+up]})})
  }}
 if(stall){for(let m=-2;m<2;m+=.74)put(m/1000,-.004,.0003,.008,'stripe',lodFine)}
 else{
  put(-w*.26,-h*.29,w*.19,h*.17,'open',lodFine);put(w*.15,h*.12,.001,.00135,'door',lodFine);put(w*.15,h*.12,.0008,.00079,'sill',lodFine)
  let show=lodFleck<=fleckLimit();for(let j=0;j<11;j++){let x=(r()-.5)*w,y=(r()-.5)*h;if(show)put(x,y,w*.12,h*.07,j%2?'fleckLight':'fleckDark',lodFleck)}
 }
 return {o,q,z,n,up,off,tri,inn,roof,rgb:rgba4(roof),dark:q.map(([x,y],i)=>{let [a,b]=q[(i+1)%n];return (a-x)*(b-y)>0}),edge,lodEdge,fine}
}
const homeTowns=new Map()
function homeTown(k){
 let t=homeTowns.get(k);if(t)return t
 let list=(districts.get(k)||[]).filter(o=>o.properties.geometry_status==='synthetic').sort((a,b)=>a.centre[1]-b.centre[1]),box=[1/0,1/0,-1/0,-1/0]
 for(let {box:[a,b,d,e]} of list)box=[Math.min(box[0],a),Math.min(box[1],b),Math.max(box[2],d),Math.max(box[3],e)]
 homeTowns.set(k,t={k,list,box,kits:[],stamp:-1,gl:null,used:0});return t
}
const homePlaces=()=>{if(!homePlaces.list||homePlaces.n!==contexts.length){homePlaces.n=contexts.length;homePlaces.list=[...new Set(contexts.map(o=>o.properties.place))].map(homeTown)}return homePlaces.list}
function* kitWork(town){
 if(town.stamp!==homeStamp){town.kits=[];town.stamp=homeStamp}
 while(town.kits.length<town.list.length){
  let real=cam;cam=[cam[0],cam[1],Math.max(60,cam[2])]
  try{for(let stop=Math.min(town.list.length,town.kits.length+16);town.kits.length<stop;)town.kits.push(homeKit(town.list[town.kits.length]))}finally{cam=real}
  if(town.kits.length<town.list.length)yield
 }
}
const kitsReady=t=>t.stamp===homeStamp&&t.kits.length===t.list.length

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
   let R=k.q.map(([a,b],i)=>px(a,b,k.z[i]+k.up)),G=sl&&k.up?k.q.map(([a,b],i)=>px(a,b,k.z[i])):null,sx=k.off*s*.52,sy=k.off*s*.72
   let l=1/0,t=1/0,r=-1/0,bt=-1/0;for(let [a,b] of G?R.concat(G):R){l=Math.min(l,a);t=Math.min(t,b);r=Math.max(r,a);bt=Math.max(bt,b)}
   r+=sx;bt+=sy
   if(r<-mx||bt<-my||l>W+mx||t>H+my)continue
   if(band&&sl&&band.boxes.some(q=>l<q[2]&&r>q[0]&&t<q[3]&&bt>q[1]))flush()
   band=band||open();band.boxes.push([l,t,r,bt])
   if(G)for(let i=0;i<k.n;i++){let j=(i+1)%k.n;add(path(band,k.dark[i]?'dark':'light'),[G[i],G[j],R[j],R[i]])}
   add(path(band,'shadow'),R.map(([a,b])=>[a+sx,b+sy]));add(path(band,k.roof),R);add(path(band,'rim'),R)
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
let lean=compact.matches?0:.56,motion=0,settling=0
let aim=null,landFirst=true
const flying=()=>aim&&performance.now()<aim.until?aim.goal:null
function stir(){
 ground.ready()
 motion=performance.now()+140
 clearTimeout(settling);settling=setTimeout(draw,170)
}
const moving=()=>performance.now()<motion
const ground=(()=>{
 let gl,view,program,village,vat={},homeJob=null,tilling=0,bandPx=380000,at={},near=null,far=null,under=null,spareFar=null,job=null,toiling=0,fading=0,farStale=false,tried=false,working=false,broken=false,stale=true
 let smooth=false,drawn='',sheets=0,homeSeq=0
 function wantSmooth(){
  if((devicePixelRatio||1)>=2)return false
  try{
   let g=document.createElement('canvas').getContext('webgl'),x=g.getExtension('WEBGL_debug_renderer_info'),name=(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'')+' '+g.getParameter(g.RENDERER)
   g.getExtension('WEBGL_lose_context')?.loseContext()
   return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)
  }catch(e){return true}
 }
 const paper=document.createElement('canvas')
 function shader(type,text){
  let s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(s))
  return s
 }
 function prepare(){
  program=gl.createProgram()
  gl.attachShader(program,shader(gl.VERTEX_SHADER,`precision highp float;
attribute vec3 p;uniform vec2 shift,size,sheet;uniform vec4 pose;uniform float scale,deep;varying highp vec2 uv;
void main(){vec2 q=p.xy+shift;uv=p.xy/sheet+.5;
gl_Position=vec4(q.x*scale*2./size.x,-(q.y*pose.x-(p.z-pose.z)*pose.y)*scale*2./size.y,-q.y/deep,1.);}`))
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying highp vec2 uv;uniform sampler2D art;uniform lowp float veil;void main(){gl_FragColor=vec4(texture2D(art,uv).rgb,veil);}`))
  gl.linkProgram(program);gl.useProgram(program)
  for(let n of ['shift','size','sheet','pose','scale','deep','veil'])at[n]=gl.getUniformLocation(program,n)
  at.p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(at.p)
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(217/255,200/255,166/255,1)
  village=gl.createProgram()
  gl.attachShader(village,shader(gl.VERTEX_SHADER,`precision highp float;
attribute vec3 p;attribute vec4 tint;attribute vec2 push,aux;uniform vec2 shift,size,hair;uniform vec4 pose;uniform float scale;varying lowp vec4 ink;
void main(){vec2 q=p.xy+shift+push*2.*hair.x;float a=tint.a*step(aux.x*16.,scale)*mix(1.,hair.y,aux.y);ink=vec4(tint.rgb*a,a);
gl_Position=vec4(q.x*scale*2./size.x,-(q.y*pose.x-(p.z-pose.z)*pose.y)*scale*2./size.y,0.,1.);}`))
  gl.attachShader(village,shader(gl.FRAGMENT_SHADER,'varying lowp vec4 ink;void main(){gl_FragColor=ink;}'))
  gl.linkProgram(village)
  for(let n of ['shift','size','pose','scale','hair'])vat[n]=gl.getUniformLocation(village,n)
  for(let n of ['p','tint','push','aux'])vat[n]=gl.getAttribLocation(village,n)
  near=far=under=spareFar=job=homeJob=null;stale=true;farStale=false;working=true;drawn=''
  for(let t of homeTowns.values())t.gl=null
 }
 function start(){
  tried=true
  view=document.createElement('canvas');view.id='ground';view.setAttribute('aria-hidden','true')
  try{
   smooth=wantSmooth()
   gl=view.getContext('webgl',{alpha:false,antialias:smooth,powerPreference:'high-performance'})
   if(!gl)return
   prepare()
  }catch(e){working=false;return}
  cv.before(view)
  view.addEventListener('webglcontextlost',e=>{e.preventDefault();working=false;view.hidden=true;draw()})
  view.addEventListener('webglcontextrestored',()=>{try{prepare();view.hidden=false}catch(e){working=false}draw()})
 }
 function ready(){
  if(!tried)start()
  return working
 }
 function* work(it,x,y,s,w,h,q,step){
  let tw=Math.round(w*q),th=Math.round(h*q)
  it=it||{tex:gl.createTexture(),points:gl.createBuffer(),order:gl.createBuffer(),nx:0,ny:0,tw:0,th:0};it.w=0
  gl.bindTexture(gl.TEXTURE_2D,it.tex)
  if(it.tw!==tw||it.th!==th){
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,tw,th,0,gl.RGB,gl.UNSIGNED_BYTE,null)
   for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
   for(let k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR)
   it.tw=tw;it.th=th
  }
  if(s>=290&&texture.naturalWidth)for(let n=0;n<16;n++)if(!groundTiles.has((n>>2)+':'+(n&3))){groundChunk(n>>2,n&3);yield}
  for(let until=performance.now()+500;warmUp(x,y,s,w,h)&&performance.now()<until;)yield
  for(let r=0;r<th;){
   let rows=Math.min(th,Math.max(32,Math.ceil(bandPx/tw/16)*16)),tall=rows*h/th,began=performance.now()
   let from=Math.min(r,th-rows),cy=y+((from+rows/2)/th-.5)*h/s,kept=[W,H,cam,c],g=paper.getContext('2d')
   if(paper.width!==tw||paper.height!==rows){paper.width=tw;paper.height=rows}
   try{
    g.setTransform(tw/w,0,0,th/h,0,0);W=w;H=tall;cam=[x,cy,s];c=g;landFirst=!r
    paintLand(([a,b])=>[(a-x)*s+w/2,(b-cy)*s+tall/2],s)
   }finally{[W,H,cam,c]=kept;landFirst=true}
   gl.bindTexture(gl.TEXTURE_2D,it.tex);gl.texSubImage2D(gl.TEXTURE_2D,0,0,from,gl.RGB,gl.UNSIGNED_BYTE,paper)
   let took=performance.now()-began;if(took>12||took<6)bandPx=Math.max(40000,Math.min(380000,bandPx*Math.max(.5,Math.min(1.5,9/Math.max(1,took)))))
   r+=rows;yield
  }
  let nx=Math.min(250,Math.ceil(w/step)+1),ny=Math.min(250,Math.ceil(h/step)+1),p=new Float32Array(nx*ny*3),n=0
  for(let j=0;j<ny;){
   let real=cam;cam=[x,y,s]
   for(let stop=Math.min(ny,j+Math.ceil(9000/nx));j<stop;j++)for(let i=0;i<nx;i++){
    let a=(i/(nx-1)-.5)*w/s,b=(j/(ny-1)-.5)*h/s
    p[n++]=a;p[n++]=b;p[n++]=elev(x+a,y+b)/1000
   }
   cam=real;yield
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,it.points);gl.bufferData(gl.ARRAY_BUFFER,p,gl.DYNAMIC_DRAW)
  if(it.nx!==nx||it.ny!==ny){
   let o=new Uint16Array((nx-1)*(ny-1)*6);n=0
   for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let a=j*nx+i;o.set([a,a+1,a+nx,a+1,a+nx+1,a+nx],n);n+=6}
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,it.order);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,o,gl.STATIC_DRAW)
   it.nx=nx;it.ny=ny
  }
  return Object.assign(it,{x,y,s,w,h,q,id:++sheets})
 }
 function sheet(...spec){let g=work(...spec),r;do r=g.next();while(!r.done);return r.value}
 function plan(at,busy){
  let kept=[cam,datum];cam=at;datum=elev(at[0],at[1])
  let [x,y,s]=at,top=y,bottom=y,dpr=Math.min(2,devicePixelRatio||1)
  for(let a of [0,W/2,W]){top=Math.min(top,worldPoint(a,0)[1]);bottom=Math.max(bottom,worldPoint(a,H)[1])}
  ;[cam,datum]=kept
  let huge=W*H>2.4e6,w=Math.ceil(W*(huge?1.2:1.55)),h=Math.min(H*3,Math.ceil((bottom-top)*s*(huge?1.15:1.45))),limit=gl.getParameter(gl.MAX_TEXTURE_SIZE)
  let fine=s>100?Math.min(1.5,dpr):dpr,q=Math.min(busy?1:fine,limit/w,limit/h,Math.max(busy?0:1,Math.sqrt((busy?1.6e6:5.5e6)/(w*h))))
  return [x,(top+bottom)/2,s,w,h,q,8]
 }
 const covers=(it,at)=>{let [l,r,t,b]=at;return !!it&&it.w>0&&l>=it.x-it.w/2/it.s&&r<=it.x+it.w/2/it.s&&t>=it.y-it.h/2/it.s&&b<=it.y+it.h/2/it.s}
 function begin(spec,busy,country){
  let into=country?spareFar:under;if(country)spareFar=null;else under=null
  job={gen:work(into,...spec),spec,busy,country};if(!toiling)toiling=requestAnimationFrame(toil)
 }
 function drop(){if(job){if(job.country)farStale=true;else stale=true;job=null}}
 function toil(){
  toiling=0;if(!job||!working)return
  if(moving()&&!job.busy&&!flying())return drop()
  let began=performance.now()
  try{
   while(job&&performance.now()-began<5){
    let r=job.gen.next();if(!r.done)continue
    let done=job;job=null
    if(done.country){spareFar=far;far=r.value}
    else{under=near;near=r.value;near.busy=done.busy;near.born=calm.matches?0:performance.now()}
    if(!moving())frame()||draw()
   }
  }catch(e){fail(e);return draw()}
  if(job&&!toiling)toiling=requestAnimationFrame(toil)
 }
 function fail(e){console.warn('Map: using the canvas renderer.',e.message);working=false;job=homeJob=null;broken=!gl.isContextLost();view.hidden=true}
 function lay(it,veil=1){
  let [x,y,s]=cam
  gl.uniform1f(at.veil,veil)
  gl.bindTexture(gl.TEXTURE_2D,it.tex)
  gl.bindBuffer(gl.ARRAY_BUFFER,it.points);gl.vertexAttribPointer(at.p,3,gl.FLOAT,false,0,0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,it.order)
  gl.uniform2f(at.shift,it.x-x,it.y-y);gl.uniform2f(at.size,W,H);gl.uniform2f(at.sheet,it.w/it.s,it.h/it.s)
  gl.uniform4f(at.pose,cosine,slope,datum/1000,0);gl.uniform1f(at.scale,s)
  gl.uniform1f(at.deep,(it.h/it.s/2+Math.abs(it.y-y))*1.02)
  gl.drawElements(gl.TRIANGLES,(it.nx-1)*(it.ny-1)*6,gl.UNSIGNED_SHORT,0)
 }
 function frame(){
  try{render();return true}
  catch(e){fail(e);return false}
 }
 function render(){
  slope=coarse?lean:0;cosine=Math.sqrt(1-slope*slope);datum=elev(cam[0],cam[1])
  let [x,y,s]=cam,busy=moving(),dpr=Math.min(2,devicePixelRatio||1),top=y,bottom=y,left=x-W/2/s,right=x+W/2/s
  for(let a of [0,W/2,W]){top=Math.min(top,worldPoint(a,0)[1]);bottom=Math.max(bottom,worldPoint(a,H)[1])}
  let vw=Math.round(W*dpr),vh=Math.round(H*dpr)
  if(view.width!==vw||view.height!==vh){view.width=vw;view.height=vh}
  let seen=[left,right,top,bottom],zoomed=near?s/near.s:0,rough=!near||!covers(near,seen)||zoomed>1.8||zoomed<.62
  if(!far)far=sheet(null,...region(),14)
  if(!near){near=sheet(null,...plan(cam,false));near.busy=false;stale=false}
  else if(busy){
   let goal=flying(),same=k=>goal&&k&&Math.abs(k.s/goal[2]-1)<.002&&Math.hypot(k.x-goal[0],0)*k.s<W*.1&&Math.abs(k.y-goal[1])*k.s<H
   if(job&&!job.busy&&!goal)drop()
   if(!job&&rough&&!(goal&&same(near)))begin(plan(goal||cam,!goal),!goal)
  }else{
   let mine=job&&!job.country&&!job.busy&&Math.abs(job.spec[2]/s-1)<.002&&covers({x:job.spec[0],y:job.spec[1],s:job.spec[2],w:job.spec[3],h:job.spec[4]},seen)
   if(job&&!job.country&&(!mine||stale)){job=null;stale=true}
   if(!mine&&(rough||near.busy||Math.abs(zoomed-1)>.002))stale=true
   if(stale){if(job)drop();stale=false;begin(plan(cam,false),false)}
   else if(farStale&&!job){farStale=false;begin([...region(),14],false,true)}
  }
  let shown=near.born?Math.min(1,(performance.now()-near.born)/190):1,all=covers(near,seen)&&shown===1&&zoomed>.5
  let homesOn=showInfill&&contexts.length>0&&s>=38,now=[x,y,s,vw,vh,slope,datum,far.id,near.id,under&&under.w?under.id:0,all,homesOn?homesDue()+':'+homeSeq+':'+(s>=480):''].join()
  if(shown===1&&now===drawn)return
  drawn=shown===1?now:''
  gl.viewport(0,0,vw,vh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  if(!all){
   lay(far);gl.clear(gl.DEPTH_BUFFER_BIT)
   if(under&&under.w){lay(under);gl.clear(gl.DEPTH_BUFFER_BIT)}
  }
  if(shown<1){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);lay(near,shown);gl.disable(gl.BLEND)}else lay(near)
  if(shown<1&&!busy&&!fading)fading=requestAnimationFrame(()=>{fading=0;if(working&&!moving())frame()||draw()})
  if(homesOn)homesOnTop()
 }
 const LAY=20
 function* pack(town){
  for(let w=kitWork(town);!w.next().done;)yield
  let kits=town.kits,max=0;for(let k of kits)max+=k.n*12+k.tri.length*2+k.edge.length*6+k.fine.length*6
  let raw=new ArrayBuffer(max*LAY),f=new Float32Array(raw),u=new Uint8Array(raw),b=new Int8Array(raw),n=0
  let v=(x,y,z,paint,lod=0,px=0,py=0,hair=0)=>{f[n*5]=x;f[n*5+1]=y;f[n*5+2]=z;let m=n*LAY+12;u[m]=paint[1];u[m+1]=paint[2];u[m+2]=paint[3];u[m+3]=paint[4];b[m+4]=Math.round(px*63.5);b[m+5]=Math.round(py*63.5);u[m+6]=Math.min(255,Math.ceil(lod/16));u[m+7]=hair;n++}
  let quad=(a,b2,c2,d,paint,lod)=>{for(let p of [a,b2,c2,a,c2,d])v(p[0],p[1],p[2],paint,lod)}
  for(let i=0;i<kits.length;i++){
   let k=kits[i],{q,z,n:m,up,inn}=k,ox=k.off*.52,oy=k.off*.72,roof=[0,...k.rgb],rim=homeInk.rim
   for(let e=0;e<m;e++){let j=(e+1)%m;quad([q[e][0],q[e][1],z[e]],[q[j][0],q[j][1],z[j]],[q[j][0],q[j][1],z[j]+up],[q[e][0],q[e][1],z[e]+up],k.dark[e]?homeInk.dark:homeInk.light)}
   for(let t of k.tri)v(q[t][0]+ox,q[t][1]+oy,z[t]+up,homeInk.shadow)
   for(let t of k.tri)v(q[t][0],q[t][1],z[t]+up,roof)
   for(let e=0;e<m;e++){
    let j=(e+1)%m,pe=(e+m-1)%m,ax=inn[pe][0]+inn[e][0],ay=inn[pe][1]+inn[e][1],bx=inn[e][0]+inn[j][0],by=inn[e][1]+inn[j][1],A=[q[e][0],q[e][1],z[e]+up],B=[q[j][0],q[j][1],z[j]+up]
    v(...A,rim,0,0,0,1);v(...B,rim,0,0,0,1);v(...B,rim,0,bx,by,1);v(...A,rim,0,0,0,1);v(...B,rim,0,bx,by,1);v(...A,rim,0,ax,ay,1)
   }
   for(let e of k.edge)quad(...e,homeInk.edge,k.lodEdge)
   if(i%40===39)yield
  }
  let solid=n
  for(let i=0;i<kits.length;i++){for(let d of kits[i].fine)if(d.lod<=4080)quad(...d.pts,homeInk[d.paint],d.lod);if(i%80===79)yield}
  let points=town.gl?.points||gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,points);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(raw,0,n*LAY),gl.STATIC_DRAW)
  town.gl={points,count:solid,all:n,stamp:homeStamp};homeSeq++
 }
 const meets=(t,[x,y,s])=>{let [a,b,d,e]=t.box,dx=W/2/s+.05,dy=H/s+.3;return a<x+dx&&d>x-dx&&b<y+dy&&e>y-dy}
 function trim(){
  let live=[...homeTowns.values()].filter(t=>t.gl).sort((a,b)=>b.used-a.used)
  for(let t of live.slice(compact.matches?6:99)){gl.deleteBuffer(t.gl.points);t.gl=null;t.kits=[];t.stamp=-1;homeSeq++}
 }
 function till(){
  tilling=0;if(!working)return
  let began=performance.now(),room=job||moving()?2.5:6,goal=flying()
  try{
   while(performance.now()-began<room){
    if(!homeJob){
     let t=homePlaces().find(t=>(!t.gl||t.gl.stamp!==homeStamp)&&(meets(t,cam)||goal&&goal[2]>=38&&meets(t,goal)));if(!t)return
     homeJob={town:t,gen:pack(t)}
    }
    if(homeJob.gen.next().done){homeJob.town.used=performance.now();homeJob=null;trim();if(!moving())frame()||draw()}
   }
  }catch(e){homeJob=null;fail(e);return draw()}
  if(!tilling)tilling=requestAnimationFrame(till)
 }
 function homesDue(){
  let need=!!flying(),names=''
  for(let t of homePlaces()){if(!meets(t,cam))continue;if(!t.gl||t.gl.stamp!==homeStamp)need=true;if(t.gl)names+=t.k}
  if(need&&!tilling)tilling=requestAnimationFrame(till)
  return names
 }
 function homesOnTop(){
  let [x,y,s]=cam,now=performance.now(),towns=homePlaces().filter(t=>t.gl&&meets(t,cam))
  for(let t of towns)t.used=now
  if(!towns.length)return
  let dpr=view.width/W,list=['p','tint','push','aux']
  gl.useProgram(village);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
  for(let n of list)gl.enableVertexAttribArray(vat[n])
  gl.uniform2f(vat.shift,-x,-y);gl.uniform2f(vat.size,W,H);gl.uniform4f(vat.pose,cosine,slope,datum/1000,0);gl.uniform1f(vat.scale,s)
  gl.uniform2f(vat.hair,1/dpr/s,Math.min(1,.00029*s*dpr))
  for(let t of towns){
   gl.bindBuffer(gl.ARRAY_BUFFER,t.gl.points)
   gl.vertexAttribPointer(vat.p,3,gl.FLOAT,false,LAY,0);gl.vertexAttribPointer(vat.tint,4,gl.UNSIGNED_BYTE,true,LAY,12)
   gl.vertexAttribPointer(vat.push,2,gl.BYTE,true,LAY,16);gl.vertexAttribPointer(vat.aux,2,gl.UNSIGNED_BYTE,false,LAY,18)
   gl.drawArrays(gl.TRIANGLES,0,s>=480?t.gl.all:t.gl.count)
  }
  for(let n of list)gl.disableVertexAttribArray(vat[n])
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.useProgram(program);gl.enableVertexAttribArray(at.p)
 }
 function region(){
  let [a,b,w,h]=extent(),s=900/w
  return [a+w/2,b+h/2,s,900,Math.round(h*s),1]
 }
 return {ready,frame,
  recover(){if(tried&&gl&&!working&&!broken&&!gl.isContextLost())try{prepare();view.hidden=false}catch(e){broken=true}},
  refresh(land){stale=farStale=true;if(land)homeStamp++},repaint(){stale=true},
  homes(){return working},
  get busy(){return !!job||stale},get info(){return {working,near,far,job,homeJob,bandPx,smooth}}}
})()
function extent(){return [U*(302/512-ox),U*(203/512-oy),U*9/512,U*11/512]}
