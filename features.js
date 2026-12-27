const groundTiles=new Map(),relief=new Map(),districts=new Map(),texture=new Image()
texture.want=()=>{if(!texture.asked){texture.asked=true;texture.fetchPriority='low';texture.src='ground.webp'}}
const seen=new Map(),loaded=new Map()
let showInfill=false,objects=[],visible=[],references=[],contexts=[],ready=false
const overrides={Jerusalem:[31.7753,35.2305],Nazareth:[32.70245,35.29718],Magdala:[32.8268,35.51355],Capernaum:[32.88079,35.5753],Caesarea:[32.49963,34.89348],Tiberias:[32.7879,35.5425],Tyre:[33.272,35.195],Sidon:[33.561,35.3716],Qumran:[31.74093,35.45941],Bethesda:[31.78147,35.23599],Siloam:[31.770401,35.235123],Market:[31.77594,35.23405]}
for(let k in overrides)gps[k].splice(0,2,...overrides[k])
const sat=x=>Math.min(1,Math.max(0,x)),range=(x,y)=>Math.hypot(x,y)
function rng(a,b){let seed=(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0;return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function bounds(p){let a=p.map(v=>v[0]),b=p.map(v=>v[1]);return [Math.min(...a),Math.min(...b),Math.max(...a),Math.max(...b)]}
function register(f){
 let p=f.properties,points=f.geometry.coordinates[0].map(([lon,lat])=>project(lat,lon)),box=bounds(points)
 let o={id:f.id,properties:p,feature:f,points,box,centre:project(p.anchor_lat,p.anchor_lon)}
 seen.set(f.id,o)
 if(!districts.has(p.place))districts.set(p.place,[])
 districts.get(p.place).push(o)
 for(let x=Math.floor(box[0]*4);x<=Math.floor(box[2]*4);x++)for(let y=Math.floor(box[1]*4);y<=Math.floor(box[3]*4);y++){
  let slot=x+','+y;if(!loaded.has(slot))loaded.set(slot,[]);loaded.get(slot).push(o)
 }
 return o
}
async function loadMap(){
 texture.onload=()=>{let go=()=>{groundTiles.clear();ground.refresh();draw()};texture.decode?texture.decode().then(go,go):go()}
 try{
 let response=await fetch('references.geojson');references=(await response.json()).features.map(register)
 levelGround(references)
 ready=true;later(()=>(contexts.length||showInfill?Promise.resolve():toggleContext()).then(homesIn,homesIn))
 if(chosen==='Jerusalem'&&!selected&&events[i].old===29&&!touched){city('Jerusalem');cancelAnimationFrame(frame);cam=target}
 draw()
 }catch(e){$('#status').textContent='Could not load building records';console.error(e)}
}
async function toggleContext(){
 if($('#infill').disabled)return
 stop()
 if(!contexts.length){
 $('#infill').disabled=true
 try{let r=await fetch('illustrative.geojson',{priority:'low'});if(!r.ok)throw Error(r.status);contexts=(await r.json()).features.map(register)}
 catch(e){$('#infill').textContent='Retry inferred homes';return}finally{$('#infill').disabled=false}
 }
 showInfill=!showInfill
 $('#infill').classList.toggle('active',showInfill)
 $('#infill').textContent='Inferred homes · '+(showInfill?'On':'Off')
 $('#infill').setAttribute('aria-pressed',showInfill)
 if(!showInfill&&selected?.properties.geometry_status==='synthetic')city(selected.properties.place)
 ground.repaint();draw()
}
function addTerrain(xy,s){
 if(s<44)return
 c.save();c.globalAlpha=sat((s-44)/75)
 for(let [src,z,x,y] of terrain){
 let d=U/2**z,[a,b]=xy([d*x-U*ox,d*y-U*oy]),side=d*s
 if(a>W||b>H||a+side<0||b+side<0)continue
 if(!relief.has(src))relief.set(src,loadImg(src,'high'))
 let img=relief.get(src)
 if(img.ready){img.warm=performance.now();c.drawImage(meltEdges(img,x,y),a,b,side+.6,side+.6)}
 }
 c.restore()
}
const patch=new Set(terrain.map(([,,x,y])=>x+':'+y))
function meltEdges(img,x,y){
 if(img.melted!==undefined)return img.melted||img
 let open=[[-1,0],[1,0],[0,-1],[0,1]].map(([a,b])=>!patch.has((x+a)+':'+(y+b)));img.melted=null
 if(!open.includes(true))return img
 let el=document.createElement('canvas'),n=el.width=el.height=img.naturalWidth,g=el.getContext('2d'),w=n*.3
 g.drawImage(img,0,0);g.globalCompositeOperation='destination-out'
 open.forEach((edge,k)=>{if(!edge)return;let line=[[0,0,w,0],[n,0,n-w,0],[0,0,0,w],[0,n,0,n-w]][k],fade=g.createLinearGradient(...line);fade.addColorStop(0,'#000');fade.addColorStop(.35,'#000000a8');fade.addColorStop(1,'#0000');g.fillStyle=fade;g.fillRect(k===1?n-w:0,k===3?n-w:0,k<2?w:n,k<2?n:w)})
 return img.melted=el
}
function groundChunk(ix,iy){
 ix=ix&3;iy=iy&3;let key=ix+':'+iy
 if(groundTiles.has(key))return groundTiles.get(key)
 let el=document.createElement('canvas');el.width=el.height=608
 let g=el.getContext('2d'),r=rng(ix,iy)
 g.setTransform(4,0,0,4,48,48)
 if(texture.naturalWidth){
 for(let x=-1;x<3;x++)for(let y=-1;y<3;y++){
 let tx=2*ix+x,ty=2*iy+y
 g.save();g.translate(x*64+(tx&1?64:0),y*64+(ty&1?64:0));g.scale(tx&1?-1:1,ty&1?-1:1)
 g.drawImage(texture,0,0,64,64);g.restore()
 }}
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
 let rnd=rng((ix+a)&3,(iy+b)&3)
 for(let j=0;j<13;j++){
 let x=a*128+rnd()*128,y=b*128+rnd()*128,radius=6+rnd()*32,color=rnd()<.46?'84,94,38':'231,192,128'
 if(x+radius< -12||x-radius>140||y+radius< -12||y-radius>140)continue
 let blend=g.createRadialGradient(x,y,0,x,y,radius);blend.addColorStop(0,'rgba('+color+',.48)');blend.addColorStop(1,'rgba('+color+',0)');g.fillStyle=blend;g.fillRect(x-radius,y-radius,2*radius,2*radius)
 }}
 if(groundTiles.size>=16)groundTiles.delete(groundTiles.keys().next().value)
 groundTiles.set(key,el);return el
}
function groundPass(xy,s){
 if(s<290)return
 if(!texture.asked)return texture.want()
 if(!texture.complete||!texture.naturalWidth)return
 let [X,Y]=cam,cx=Math.floor((X-W/2/s)/.128),cy=Math.floor((Y-H/2/s)/.128)
 let cols=Math.ceil(W/s/.128)+1,rows=Math.ceil(H/s/.128)+1
 if(!groundPass.buffer)groundPass.buffer=document.createElement('canvas')
 let el=groundPass.buffer;if(el.width!==W||el.height!==H){el.width=W;el.height=H}
 let g=el.getContext('2d');g.clearRect(0,0,W,H)
 for(let x=cx;x<cx+cols;x++)for(let y=cy;y<cy+rows;y++){
 let [a,b]=xy([x*.128,y*.128]);if(a>W||b>H)continue
 g.drawImage(groundChunk(x,y),a-.012*s,b-.012*s,.152*s,.152*s)
 }
 c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.87*sat((s-320)/370);c.drawImage(el,0,0);c.restore()
}
function around(X,Y,dx,dy){
 let out=new Set()
 for(let i=Math.floor((X-dx)*4);i<=Math.floor((X+dx)*4);i++)for(let j=Math.floor((Y-dy)*4);j<=Math.floor((Y+dy)*4);j++){
 for(let o of loaded.get(i+','+j)||[]){
 if(!showInfill&&o.properties.geometry_status==='synthetic')continue
 let [x,y,a,b]=o.box
 if(a>X-dx&&b>Y-dy&&x<X+dx&&y<Y+dy)out.add(o)
 }}
 return [...out]
}
function inPoly(x,y,points){
 let inside=false
 for(let i=0,j=points.length-1;i<points.length;j=i++){
 let [a,b]=points[i],[d,e]=points[j]
 if((b>y)!=(e>y)&&x<(d-a)*(y-b)/(e-b)+a)inside=!inside
 }
 return inside
}
function encroaches(x,y){
 for(let o of loaded.get(Math.floor(x*4)+','+Math.floor(y*4))||[]){
 if(!showInfill&&o.properties.geometry_status==='synthetic')continue
 let [l,t,r,b]=o.box;if(x>=l&&x<=r&&y>=t&&y<=b)return true
 }
 return false
}
function drawFoot(o,xy,s,flat){
 let p=o.properties,k=p.kind,inferred=p.geometry_status==='synthetic',u=s/1000
 let outline=new Path2D()
 for(let v of o.points)outline.lineTo(...xy(v));outline.closePath()
 let [x,y]=xy(o.centre),[left,top,right,bottom]=o.box,w=(right-left)*s,h=(bottom-top)*s
 let basalt=p.place==='Capernaum'&&inferred,water=k==='pool',ground=['precinct','site','arena','ruin','theater'].includes(k)
 if(!ground&&!water&&!slope&&!flat){c.save();let offset=Math.min(18,p.height_est_m||4)*u;c.translate(offset*.52,offset*.72);c.fillStyle='#2c1d10a6';c.fill(outline);c.restore()}
 let seed=[...o.id].reduce((v,ch)=>v*17+ch.charCodeAt(0)|0,0),r=rng(seed,17)
 c.fillStyle=water?'#497f7b':k==='stall'?['#b9633a','#994630','#dbaa58','#decc9d'][Math.floor(r()*4)]:k==='precinct'?'#dfceaa':k==='site'?'#bf9d6c83':k==='sanctuary'?'#fff2cb':basalt?basalts[Math.floor(r()*5)]:inferred?['#c0aa87','#baa07c','#dcc9a5','#af9071','#e1cda8'][Math.floor(r()*5)]:'#e7d1a5'
 c.fill(outline);c.save();c.clip(outline)
 if(w>10&&h>8){
 if(flat)c.translate(...xy(o.centre));else c.transform(...laid(o.centre,p.height_est_m||0,s))
 if(inferred||k==='house'||k==='hall')c.rotate((p.axis_true_deg-90)*rad)
 c.strokeStyle='#563a22a8';c.lineWidth=Math.max(.6,u*.52);c.translate(.7*u,.7*u);c.strokeStyle='#73543555'
 if(water||k==='theater'||k==='arena'){
 c.strokeStyle=water?'#e8d8b8':'#a5855d';c.lineWidth=Math.max(.5,u*.74)
 for(let n=1;n<=(k==='theater'?16:4);n++){let ratio=1-n*(k==='theater'?.04:.06);c.beginPath();c.ellipse(0,0,w*ratio*.5,h*ratio*.5,0,0,7);c.stroke()}
 }else if(k==='precinct'||k==='portico'||k==='sanctuary'){
 c.rotate(-.16);c.lineWidth=Math.max(.35,u*.12);let m=Math.max(w,h)*1.4,step=Math.max(6,3.5*u);c.beginPath()
 for(let v=-m;v<m;v+=step){c.moveTo(-m,v);c.lineTo(m,v);c.moveTo(v,-m);c.lineTo(v,m)}c.stroke()
 if(k==='sanctuary'){c.fillStyle='#a47830';c.fillRect(-w*.28,-h*.27,w*.56,h*.54);c.fillStyle='#f9e2aa';c.fillRect(-w*.24,-h*.23,w*.48,h*.46)}
 if(k==='portico'){c.fillStyle='#c5a77a';c.fillRect(-w*.51,-14*u,w*1.02,28*u);c.fillStyle='#f6e4bf';for(let a=-w*.46;a<w*.46;a+=5*u){c.fillRect(a,-14*u,2*u,2*u);c.fillRect(a,12*u,2*u,2*u)}}
 }else if(k==='stall'){c.fillStyle='#f2daa0aa';for(let n=-2;n<2;n+=.74)c.fillRect(n*u,-4*u,.3*u,8*u)}
 else if(k==='palace'||k==='hall'||o.id==='JRS-MANSION'){
 c.fillStyle='#b68e5c';c.fillRect(-w*.34,-h*.34,w*.68,h*.68)
 c.fillStyle='#e2c79b';c.fillRect(-w*.27,-h*.27,w*.54,h*.54)
 for(let a=-3;a<=3;a++){c.fillStyle='#fff0c6';for(let b of [-1,1])c.fillRect(w*a*.09,b*h*.3,2,2)}
 }
 else if(!ground){
 c.fillStyle='#53463188';c.fillRect(-w*.26,-h*.29,w*.19,h*.17);c.fillStyle='#6e5335';c.fillRect(w*.15,h*.12,u,1.35*u)
 c.fillStyle='#f7e2ae';c.fillRect(w*.15,h*.12,.8*u,.79*u)
 if(w>24){for(let j=0;j<11;j++){c.fillStyle=j%2?'#fffada20':'#6a451323';c.fillRect((r()-.5)*w,(r()-.5)*h,w*.12,h*.07)}}
 }}
 c.restore()
 c.strokeStyle=selected===o&&!flat?'#ffcf63':inferred?'#735b40':p.geometry_status==='mapped'?'#124e4b':'#914620'
 c.lineWidth=selected===o&&!flat?3:inferred?Math.min(1,u*.29):1.6
 if(!inferred&&p.geometry_status==='estimated')c.setLineDash([5,3])
 c.stroke(outline);c.setLineDash([])
 if(w>15&&h>12&&!water){c.save();c.clip(outline);c.translate(-u*.36,-u*.36);c.strokeStyle='#fff6c698';c.lineWidth=Math.min(4,u*.55);c.stroke(outline);c.restore()}
}
function flatWorks(xy,s){
 if(s<60)return
 let near=around(cam[0],cam[1],W/2/s+.03,H/2/s+.03)
 c.save();c.lineJoin='round'
 let dark=new Path2D(),rim=new Path2D(),add=(p,q)=>{let area=0;q.forEach(([x,y],i)=>{let [a,b]=q[(i+1)%q.length];area+=x*b-a*y});if(area<0)q=q.slice().reverse();q.forEach((v,i)=>i?p.lineTo(...v):p.moveTo(...v));p.closePath()}
 for(let o of near){
  let h=o.properties.height_est_m;if(!h||padAt(...o.centre))continue
  let q=o.points.slice(0,-1).map(xy),d=Math.min(18,h)*s/1000,to=([x,y])=>[x+d*.62,y+d*.86],far=q.map(to)
  add(dark,far);add(rim,q);q.forEach((a,i)=>{let b=q[(i+1)%q.length];add(dark,[a,b,to(b),to(a)])})
 }
 for(let [line,solid] of jer.wall)if(solid)line.slice(1).forEach((b,i)=>{let a=xy(line[i]),e=xy(b),k=9*s/1000,to=([x,y])=>[x+k*.62,y+k*.86];add(dark,[a,e,to(e),to(a)])})
 c.globalAlpha=sat((s-60)/60)
 c.fillStyle='#2c1d1078';c.fill(dark);c.fillStyle='#2c1d1055';c.fill(rim);c.strokeStyle='#2c1d1038';c.lineWidth=1.6*s/1000;c.stroke(rim)
 for(let o of near)if(o.properties.geometry_status!=='synthetic'&&!o.properties.height_est_m&&!levels[o.id]?.[1])drawFoot(o,xy,s,true)
 c.restore()
 wallCourse(xy,s)
}
function wallCourse(xy,s){
 if(s<110)return
 let [X,Y]=jer.ring[0],a=sat((s-110)/90),m=s/1000,put=line=>{c.beginPath();for(let p of line)c.lineTo(...xy(p))};if(Math.abs(X-cam[0])>W/s+1.4||Math.abs(Y-cam[1])>H/s+1.6)return
 let dashes=(line,on,off,wide,dark,light)=>{put(line);c.setLineDash([on,off]);c.strokeStyle=dark;c.lineWidth=wide*1.6;c.stroke();c.strokeStyle=light;c.lineWidth=wide;c.stroke();c.setLineDash([])}
 c.save();c.lineJoin='round';c.globalAlpha=a
 for(let [line,solid] of jer.wall)if(!solid)dashes(line,Math.max(8,m*17),Math.max(5,m*9),Math.max(1.6,m*3.8),'#5d4526','#ead4a2')
 dashes(jer.second,Math.max(4,m*7),Math.max(5,m*9),Math.max(1.4,m*2.8),'#5a2410','#f3b98b')
 if(s>=240){c.globalAlpha=a*sat((s-240)/90);put(jer.hasmonean);c.closePath();c.fillStyle='#8a3b1e24';c.fill();c.setLineDash([5,4]);c.strokeStyle='#ffe0b8';c.lineWidth=1.6;c.stroke();c.setLineDash([])}
 c.restore()
}
function glow(o){
 if(!o?.points||!visible.includes(o))return
 let h=o.properties.height_est_m||0,q=o.points,up=h?q.map(v=>roofSpot(o,v)):q.flatMap((v,n)=>{if(!n)return [];let a=q[n-1],k=Math.max(1,Math.ceil(len(a,v)/.012));return Array.from({length:k},(_,i)=>viewPoint([a[0]+(v[0]-a[0])*(i+1)/k,a[1]+(v[1]-a[1])*(i+1)/k]))})
 c.save();c.lineJoin='round';c.beginPath();for(let v of up)c.lineTo(...v);c.closePath();c.fillStyle='#ffcf6340';c.fill();c.strokeStyle='#5a2410';c.lineWidth=5;c.stroke();c.strokeStyle='#ffcf63';c.lineWidth=3;c.stroke();c.restore()
}
function buildWorld(xy,s){
 visible=[]
 if(s<38)return
 let [L,T,R,B]=sight(),wide=o=>['site','precinct'].includes(o.properties.kind),deep=o=>(o.centre[0]-cam[0])*tsi-(o.centre[1]-cam[1])*tco
 visible=references.filter(({box:[l,t,r,b],centre})=>r>L-.03&&b>T-.25&&l<R+.03&&t<B+.25&&farness(centre)<2.7)
 if(showInfill&&selected?.properties?.geometry_status==='synthetic')visible.push(selected)
 visible.sort((a,b)=>Number(wide(b))-Number(wide(a))||deep(b)-deep(a))
 if(showInfill&&contexts.length&&!ground.homes())homePlate.show()
 if(free())return glow(selected)
 for(let f of visible){
 let height=f.properties.height_est_m||0,near=s/farness(f.centre)
 if(height&&slope&&!wide(f)){let off=Math.min(18,height)/1000;c.beginPath();for(let [a,b] of f.points)c.lineTo(...viewPoint([a+off*.7,b+off*.9]));c.fillStyle='#2c1d1080';c.fill()}
 walls(f,near);drawFoot(f,v=>viewPoint(v,height),near);court(f,near)
 }
 cityWalls(s);templePlan(s)
}
let marks=[]
function drawTargets(xy,s){
 marks=[]
 if(s<85)return
 for(let o of visible){
 if(o!==selected&&(o.properties.geometry_status==='synthetic'||!workShown(o)))continue
 let [x,y]=roofSpot(o),known=o.properties.geometry_status==='mapped'
 if(x<0||y<0||x>W||y>H||o!==selected&&lost(o.centre,o.properties.height_est_m||0))continue
 if((compact.matches||W<=900)&&o!==selected&&hits.some(([,l,r,cy])=>x>=l-6&&x<=r+6&&Math.abs(y-cy)<19))continue
 let color=known?'#135450':'#93451e'
 if(o===selected)color='#9e3d17'
 if(!['site','precinct'].includes(o.properties.kind)||s<240){
 c.fillStyle=color;c.strokeStyle='#fff5db';c.lineWidth=1.5;c.beginPath()
 if(known)c.arc(x,y,5,0,Math.PI*2)
 else{c.moveTo(x,y-7);c.lineTo(x+7,y);c.lineTo(x,y+7);c.lineTo(x-7,y);c.closePath()}
 c.fill();c.stroke();marks.push([x-7,y-7,x+7,y+7,o])
 }
 if(o!==selected&&(s<410||['site','precinct'].includes(o.properties.kind)))continue
 let t=o.properties.name;c.font='bold 12px Arial'
 let w=c.measureText(t).width+14,l=x-w/2,top=y-33
 if(l<2||l+w>W-2||top<58||top>H-29-pad[2])continue
 if(o!==selected&&(hits.some(([,a,b,v])=>a<l+w&&b>l&&Math.abs(v-top-10)<24)||marks.some(([a,b,d,e])=>l<d&&l+w>a&&top<e&&top+20>b)))continue
 c.beginPath();c.roundRect(l,top,w,20,4);c.fillStyle=color;c.fill();c.fillStyle='white';c.textAlign='center';c.fillText(t,x,top+14);marks.push([l,top,l+w,top+20,o])
 }
}
function safeclick(o,e){return marks.some(([a,b,d,f,it])=>o===it&&e.offsetX>=a&&e.offsetX<=d&&e.offsetY>=b&&e.offsetY<=f)}
function pick(e){
 let x=e.offsetX,y=e.offsetY
 for(let n=marks.length-1;n>=0;n--){let [l,t,r,b,o]=marks[n];if(x>=l&&x<=r&&y>=t&&y<=b)return o}
 if(free())for(let o of visible)if(o.properties.height_est_m>=4&&o.points.length<9){
 let up=o.points.map(v=>roofSpot(o,v)),low=o.points.map(v=>viewPoint(v));if(inPoly(x,y,up)||up.some((p,n)=>n&&inPoly(x,y,[up[n-1],p,low[n],low[n-1]])))return o
 }
 ;[x,y]=worldPoint(x,y)
 let under=o=>{let [l,t,r,b]=o.box;return x>=l&&x<=r&&y>=t&&y<=b&&inPoly(x,y,o.points)},wide=o=>['site','precinct'].includes(o.properties.kind)
 for(let j=visible.length-1;j>=0;j--)if(!wide(visible[j])&&under(visible[j]))return visible[j]
 if(showInfill&&cam[2]>=38)for(let o of loaded.get(Math.floor(x*4)+','+Math.floor(y*4))||[])if(o.properties.geometry_status==='synthetic'&&under(o))return o
 for(let j=visible.length-1;j>=0;j--)if(wide(visible[j])&&under(visible[j]))return visible[j]
}
const statusText={mapped:'Mapped present-day extent',estimated:'Named structure · Estimated footprint',synthetic:'Illustrative only · No historical match'}
function jump(id){
 let o=seen.get(id);if(!o)return
 dlg.close();inspectBuilding(o)
 if(o.site){target=frameSite(o,false);return animate()}
 let [l,t,r,b]=o.box;target=[...o.centre,Math.min(closest(),roomX()/(r-l+.075)/1.65,roomY()/(b-t+.075)/1.65)]
 animate()
}
const inApp=/; wv\)/.test(navigator.userAgent)||/(^|\.)androidplatform\.net$/.test(location.hostname)
const appNote='This app view can’t save files. Copy the text here, or open the atlas in a web browser to download it.'
async function copyText(button,text,done='Copied ✓'){
 let ok=false,label=button.dataset.label||(button.dataset.label=button.textContent)
 try{let words=typeof text==='string'?text:await text();try{await navigator.clipboard.writeText(words);ok=true}catch(e){let el=document.createElement('textarea');el.value=words;el.readOnly=true;el.style.cssText='position:fixed;top:0;left:-9999px';(dlg.open?dlg:document.body).append(el);el.select();ok=document.execCommand('copy');el.remove()}}catch(e){}
 button.textContent=ok?done:'Could not copy';button.focus({preventScroll:true});say(button.textContent);setTimeout(()=>{button.textContent=label},2400)
}
async function fieldGuide(){try{let t=await(await fetch('schema.txt')).text();show('3D asset field guide','<pre class=plain></pre>');$('section pre').textContent=t}catch(e){}}
function downloads(){
 if(inApp)return '<div class="download inapp" role=note><p>'+appNote+'</p><button onclick="copyText(this,()=>fetch(\'references.geojson\').then(r=>r.text()))">Copy the historical references · GeoJSON</button><p class=sub>The file of inferred buildings is too large to copy. It is on the website.</p><button onclick="fieldGuide()">3D asset field guide</button></div>'
 return '<div class=download><a href="references.geojson" download>Historical references · GeoJSON ↓</a><a href="illustrative.geojson" download>Inferred buildings only · GeoJSON ↓</a><a href="schema.txt" target=_blank>3D asset field guide ↗</a></div>'
}
function rowFor(o){
 let p=o.properties;return '<button class=entry onclick="jump(\''+o.id+'\')">'+p.name+'<span>'+o.id+' · '+(p.geometry_status==='mapped'?'Mapped extent':'Estimated shape')+'</span></button>'
}
function local(k){return references.filter(o=>o.properties.place===k||k==='Jerusalem'&&cityKeys.includes(o.properties.place))}
function nearby(k){return '<div class=actions><button onclick="flyCity(\''+k+'\')">Zoom to site</button><button class=primary onclick="registry()">Building register</button></div>'}
function placePreview(k){
 let f=local(k)
 return f.length?'<details open><summary>Structures and sites · '+f.length+'</summary>'+f.map(rowFor).join('')+'</details>':'<p class=sub>No individual structures are linked to evidence here yet. Inferred homes, where available, have separate IDs and no historical match.</p>'
}
function registry(){
 let sections=''
 for(let k of ['Jerusalem','Caesarea','Capernaum','Magdala','Nazareth','Philippi','Qumran']){
 let list=local(k);if(list.length)sections+='<h3>'+nameOf(k)+'</h3>'+list.map(rowFor).join('')
 }
 show('Building register','<p>Select a structure to fly to its footprint. Teal outlines show mapped features as they survive today. Dashed copper outlines show estimated plans for known structures.</p><p class=sub>20 historical references · 8 mapped outlines · 12 estimated plans. The optional layer contains 5,411 unverified models. Each has a separate ID.</p>'+downloads()+sections+credit())
}
function credit(){return '<p class=sub>Reference geometry © <a href="https://www.openstreetmap.org/copyright" target=_blank>OpenStreetMap contributors</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/" target=_blank>ODbL 1.0</a>. Elevation from Mapzen Terrain Tiles. The map uses modern topography and illustrative vegetation.</p>'}
function inspectBuilding(o){
 if(o.site)return siteCard(o)
 stop();cancelAnimationFrame(frame);selected=o;chosen=o.properties.place;$('#view').value='Site'
 let p=o.properties,synth=p.geometry_status==='synthetic'
 $('aside').innerHTML='<button class=text onclick="city(\''+p.place+'\')">← '+nameOf(p.place)+'</button><h1>'+p.name+'</h1><div class="classification '+p.geometry_status+'">'+statusText[p.geometry_status]+'</div><p>'+(synth?'This model illustrates settlement density. No excavated object or historical address has been matched to this footprint. It is excluded from the historical references export.':p.limitations)+'</p><div class=actions><button class=primary onclick="jump(\''+o.id+'\')">Center footprint</button><button onclick="registry()">All structures</button></div><hr><small>3D asset record</small><dl>'+[['Feature ID',o.id],['Latitude',p.anchor_lat+'° N'],['Longitude',p.anchor_lon+'° E'],['Polygon area',Math.round(p.area_m2)+' m²'],['Terrain estimate',p.terrain_m==null?'Unknown':p.terrain_m+' m'],['Long axis',p.axis_true_deg+'°'],['Height model',p.height_est_m?p.height_est_m+' m · Estimated':'Unassigned'],['Asset','Unassigned']].map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl><button id=export onclick="saveFeature()">'+(inApp?'Copy this polygon as text':'Export this polygon ↓')+'</button>'+(inApp?'<p class=sub>'+appNote+'</p>':'')+(synth?'':'<hr><small>Evidence and geometry</small><div class=download><a target=_blank href="'+p.source+'">Historical context ↗</a><a target=_blank href="'+p.geometry_source+'">Geometry reference · '+p.geometry_source.split('/').slice(-2).join(' ')+' ↗</a></div>')+cite(p.place)+credit()
 $('aside').scrollTop=0;draw()
}
function saveFeature(){
 if(!selected)return
 let text=JSON.stringify({type:'FeatureCollection',attribution:'© OpenStreetMap contributors · ODbL 1.0',features:[selected.feature]},null,2)
 if(inApp)return copyText($('#export'),text)
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/geo+json'}));a.download=selected.id+'.geojson';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function mapGuide(){return '<p>The reconstruction focuses on the lifetime of Jesus. Use 3D / 2D to tilt the terrain or look straight down. '+(compact.matches?'Slide two fingers up or down to change the tilt, and twist them to turn the map.':'Drag with the right mouse button, or hold Ctrl and drag, to turn and tilt the map.')+' From far off, heights are drawn up to two and a half times as tall so that they show. The closest view spans about '+(compact.matches?(W/closest()).toFixed(1):1)+' km east to west. The land follows modern elevation data, one height about every 32 m from the coast to the hills across the Jordan and every 65 m beyond. The Dead Sea is drawn at 396 m below sea level, higher than today. One study puts it between about 390 and 415 m below in those centuries. Ancient slopes, water levels and coastlines remain approximate. Building heights and roof forms are illustrative. Every building stands in the slope, with a level roof and walls that run down into the ground. The Temple court is drawn level on its retaining walls. Use Buildings to find a named structure, then select its polygon for the ID, coordinates and evidence. The terrain and buildings stay in one map at every scale.</p><p>Solid teal marks show present-day mapped extents. Copper diamonds mark known structures with estimated outlines. Inferred homes are optional examples with no documented counterpart. Local lanes follow gaps between illustrative homes. Colonnades, fields, terraces, groves, flocks, wells, boats, tombs, quarries and roof details are illustrative.</p><p><b>Gospel sites.</b> The labels are off when the atlas opens. Press Gospel sites to show them, and Show wonders to mark the places of Gospel wonders in gold. A full circle is verified, a ring with a dot is traditional, a wave is approximate and a question mark is disputed. A dashed label with a question mark has no known place, so it hangs beside the town or region that the text names. Every one opens a card with its scripture, coordinates, first-century look, remains and sources. Coordinates are copied from the source named on the card. Every card also says whether a place is named in the Gospels, comes from later tradition, comes from a text outside the Bible, or is historical context only. Filter shows one life stage or one kind at a time.</p><p><b>Jerusalem around AD 30.</b> Solid First Wall stretches mark where remains were excavated. Dashed stretches follow Josephus. The Second Wall is disputed. The Third Wall is left out because Agrippa I began it in AD 41 to 44, and so are the Ottoman walls of today. Wall and valley lines are schematic and must not be measured from.</p><p><b>Roads.</b> Dashed roads and paths are approximate. They join named places along the gentlest slopes of the modern terrain. On the four named roads, long dashes mark stretches that run within 2 km of a Roman-period road in the Barrington Atlas, and dots mark likely connections. Only the Adummim stretch of the Jericho road follows a mapped line. Comparison data © <a href="https://awmc.unc.edu/" target=_blank>Ancient World Mapping Center</a>, <a href="https://opendatacommons.org/licenses/odbl/1-0/" target=_blank>ODbL 1.0</a>.</p><p>Each timeline step is a scene. While you follow the journey, the map shows only the places, the way and the buildings of that passage. Show everything brings the rest back, and Only this step hides it again. Dates and dashed routes are estimates. Geographic pins adapt <a href="https://www.openbible.info/geo/data/merged.txt" target=_blank>OpenBible.info</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target=_blank>CC BY 4.0</a>) and editorial location estimates. Points in Egypt and some others come from <a href="https://pleiades.stoa.org/" target=_blank>Pleiades</a> (<a href="https://creativecommons.org/licenses/by/3.0/" target=_blank>CC BY 3.0</a>). The Egypt background uses Natural Earth, which is in the public domain. The location of a miracle cannot be established by archaeology alone. Scripture from holy-bible 1.3.0 · <a href="bible-license.txt" target=_blank>Credits</a>.</p>'+credit()+downloads()}
