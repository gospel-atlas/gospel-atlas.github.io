// Outlines of Machaerus and Tell es-Sultan: © OpenStreetMap contributors (ODbL 1.0), carried by Pleiades (CC BY 3.0).
let showLand=true
const LEVELS=[1200,600,300,150,75],CELL=.128,TILE=307,MOST=96,landTiles=new Map()
const lonX=lon=>(lon-35)*U/360,latY=lat=>project(lat,35)[1],near=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
const flat={}
for(let k in outlines)flat[k]=outlines[k].map(v=>project(...v))
for(let r of roads)r.line=r[2].map(v=>project(...v))
flat.box=bounds(flat.lake)
const inLake=(x,y)=>x>flat.box[0]&&x<flat.box[2]&&y>flat.box[1]&&y<flat.box[3]&&inPoly(x,y,flat.lake)
flat.lake.push(flat.lake[0]);flat.river=[[]];for(let p of flat.jordan){let q=flat.river[flat.river.length-1].slice(-1)[0];if(inLake(...p)||q&&inLake((p[0]+q[0])/2,(p[1]+q[1])/2)){if(q)flat.river.push([]);if(inLake(...p))continue}flat.river[flat.river.length-1].push(p)}
const city30={"wall":[[[[31.77703,35.234262],[31.776617,35.233088],[31.776508,35.2318]],0],[[[31.776508,35.2318],[31.776435,35.23087]],1],[[[31.776435,35.23087],[31.77635,35.229654],[31.776252,35.228223]],0],[[[31.776252,35.228223],[31.776228,35.227723],[31.775645,35.227508],[31.774551,35.227422]],1],[[[31.774551,35.227422],[31.773579,35.227222],[31.772486,35.22705],[31.771514,35.22705],[31.770664,35.227293],[31.769995,35.228009]],0],[[[31.769995,35.228009],[31.769752,35.228939],[31.769667,35.230227]],1],[[[31.769667,35.230227],[31.769667,35.231514],[31.769813,35.232516],[31.769874,35.233374],[31.769935,35.234233],[31.769995,35.234948],[31.770323,35.235449],[31.771028,35.235592],[31.771636,35.235635],[31.772365,35.235835],[31.772972,35.236021],[31.773579,35.236093],[31.774187,35.236207],[31.774855,35.236594],[31.775523,35.237095],[31.776058,35.237524]],0]],"second":[[31.776471,35.231371],[31.777224,35.231314],[31.778196,35.231085],[31.779168,35.231157],[31.779897,35.231657],[31.780165,35.232802],[31.780043,35.233703]],"tyro":[[31.78172,35.230298],[31.780748,35.231085],[31.779654,35.231944],[31.778561,35.232731],[31.777224,35.233303],[31.776009,35.233546],[31.774916,35.233632],[31.773579,35.233804],[31.772365,35.233947],[31.771271,35.234161],[31.770542,35.234548],[31.769327,35.235449]],"hinnom":[[31.774551,35.225576],[31.772851,35.22582],[31.771271,35.226006],[31.769935,35.226649],[31.768963,35.227794],[31.768501,35.229225],[31.768574,35.231085],[31.768659,35.233088],[31.768659,35.234519],[31.768452,35.235091]],"quarters":{"upper":[[31.77607,35.227909],[31.776179,35.229654],[31.776325,35.231371],[31.776447,35.233203],[31.774916,35.233446],[31.773762,35.233546],[31.772851,35.232831],[31.771636,35.232401],[31.770664,35.231657],[31.769959,35.230513],[31.769983,35.228939],[31.770275,35.228152],[31.771028,35.227508],[31.772122,35.227293],[31.773458,35.227508],[31.77443,35.22768]],"lower":[[31.77375,35.233575],[31.772729,35.233789],[31.771514,35.233875],[31.770542,35.234319],[31.770117,35.233374],[31.769935,35.231944],[31.769947,35.230599],[31.770639,35.2317],[31.771611,35.232444],[31.772826,35.232874]],"david":[[31.774673,35.234748],[31.77477,35.236236],[31.774187,35.236007],[31.773033,35.235893],[31.772304,35.235692],[31.771393,35.235463],[31.770785,35.235177],[31.770907,35.234662],[31.772122,35.234347],[31.773336,35.234462]],"north":[[31.776617,35.231572],[31.777224,35.231486],[31.778196,35.231271],[31.779071,35.231343],[31.779751,35.2318],[31.779994,35.232802],[31.779897,35.233632],[31.778682,35.233947],[31.777407,35.234176],[31.776738,35.23316]]},"hasmonean":[[31.77635,35.231872],[31.776422,35.23306],[31.775742,35.233117],[31.775645,35.232058]]}
const jer={wall:city30.wall.map(([w,solid])=>[w.map(v=>project(...v)),solid]),second:city30.second.map(v=>project(...v)),tyro:city30.tyro.map(v=>project(...v)),hinnom:city30.hinnom.map(v=>project(...v)),quarters:Object.values(city30.quarters).map(q=>q.map(v=>project(...v))),hasmonean:city30.hasmonean.map(v=>project(...v))}
jer.ring=jer.wall.flatMap(w=>w[0]);jer.north=[...jer.second,...jer.wall[0][0].slice(0,3)]
const inCity=(x,y)=>inPoly(x,y,jer.ring)||inPoly(x,y,jer.north)

function hamlets(){
 if(hamlets.list&&hamlets.of===contexts.length)return hamlets.list
 let out=[],wide={Jerusalem:1.7,Caesarea:1.3,Tyre:1.3,Sidon:1.3,Tiberias:1.2,Jericho:1.5}
 for(let k of keys){
  if(['Market','Temple','Siloam','Bethesda','Golgotha','Galilee','Jordan','Qumran','Olivet','Gethsemane','Well'].includes(k))continue
  let list=(districts.get(k)||[]).filter(o=>o.properties.geometry_status==='synthetic'),[x,y]=pt(k),r=.08
  if(list.length){let b=[1/0,1/0,-1/0,-1/0];for(let {box:[l,t,m,n]} of list)b=[Math.min(b[0],l),Math.min(b[1],t),Math.max(b[2],m),Math.max(b[3],n)];x=(b[0]+b[2])/2;y=(b[1]+b[3])/2;r=Math.max(b[2]-b[0],b[3]-b[1])*.46}
  out.push([x,y,r,wide[k]||1,k])
 }
 for(let id of ['askar','balata','qana','ettell','elaraj','sepphoris','einkarem','bethphage','ephraim','sebaste','gadara','hippos','qalunya','qubeibeh','abughosh','nicopolis','gerasa','pella','aenon1','aenon2']){let s=sites.find(s=>s.id===id);out.push([...project(...s.at),.09,.8,id])}
 hamlets.of=contexts.length;return hamlets.list=out
}
const roll=(a,b)=>{let r=rng(a*31+7,b*17+13);r();r();return r}
const corner=(i,j)=>{let r=roll(i*3+1,j*5+2);return [(i+(r()-.5)*.46)*CELL,(j+(r()-.5)*.46)*CELL]}

function wetEdge(i,j){
 let x=(i+.5)*CELL,y=(j+.5)*CELL,b=flat.box;if(x<b[0]-.3||x>b[2]+.3||y<b[1]-.3||y>b[3]+.3)return false
 for(let [u,v] of [corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1),[x,y]])if(inLake(u,v)||elev(u,v)<-208)return true
 return false
}
function landUse(i,j){
 let x=(i+.5)*CELL,y=(j+.5)*CELL,h=elev(x,y)
 if(h<-396||wetEdge(i,j)||h<1.5&&x<lonX(35.25)&&y<latY(32.3))return null
 let e=.05,gx=(elev(x+e,y)-elev(x-e,y))/(2000*e),gy=(elev(x,y+e)-elev(x,y-e))/(2000*e),slope=Math.hypot(gx,gy),r=roll(i,j),a=r()
 let gap=9,home=null
 for(let v of hamlets()){let d=(near([x,y],v)-v[2])/v[3];if(d<gap){gap=d;home=v}}
 if(gap>3.4)return null
 let to=k=>near([x,y],pt(k)),dry=y>latY(32.1)?sat((x-lonX(35.3)+(y-latY(31.9))*.08)/1.6):h<-180&&y>latY(32.45)?.8:0
 let it={x,y,h,gx,gy,slope,r,gap,home,fade:sat((3.4-gap)/1.2)}
 if(home[4]!=='Jericho'&&gap<-.05||inCity(x,y)||to('Temple')<.32||to('Golgotha')<.13)return null
 let oasis=near([x,y],project(31.858,35.44));if(near([x,y],project(31.853361,35.435278))<.24)return {...it,use:'none'}
 if(oasis<1.7+a*1.1&&h<-150&&slope<.09&&dry>.3)return {...it,fade:sat((2.9-oasis)/.9),use:gap<0?'none':r()<.52?'palm':a<.6?'garden':'field'}
 if(to('Fields')<.62&&to('Bethlehem')>.3)return {...it,use:a<.66?'graze':a<.86?'field':'scrub',flock:a<.4}
 if(to('Olivet')<.95&&x>flat.kidron[60][0]-.05)return {...it,use:a<.5?'olive':a<.66?'terrace':a<.8?'scrub':'graze',loose:true}
 if(dry>.55)return {...it,use:a<.32?'scrub':a<.36&&dry<.95?'graze':'none',flock:a<.36&&a>.33}
 if(slope>.36)return {...it,use:a<.8?'scrub':'none'}
 if(gap<1){
  if(slope<.075)return {...it,use:a<.56?'field':a<.7?'olive':a<.82?'vine':'graze',flock:a>.9}
  return {...it,use:a<.72?'terrace':a<.82?'olive':'graze',flock:a>.93}
 }
 if(gap<2)return {...it,use:a<.26?(slope<.09?'field':'terrace'):a<.62?'graze':'scrub',flock:a>.3&&a<.44}
 return {...it,use:a<.1&&slope<.09?'field':a<.35?'graze':'scrub',flock:a>.12&&a<.17}
}
const crops=['#c9a24c','#b9ad5c','#87934a','#a06f3b','#d6bf82','#c4b06a','#93994f']
function paintParcel(g,i,j,X,Y,f){
 let it=landUse(i,j);if(!it||it.use==='none')return
 let P=([x,y])=>[(x-X)*f+TILE/2,(y-Y)*f+TILE/2],r=it.r,q=[corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1)].map(P),m=f/1000,fine=f>=300,close=f>=600
 let mix=(u,v)=>[0,1].map(n=>(q[0][n]*(1-u)+q[1][n]*u)*(1-v)+(q[3][n]*(1-u)+q[2][n]*u)*v)
 let shape=()=>{g.beginPath();for(let p of q)g.lineTo(...p);g.closePath()}
 let blocked=(u,v)=>{let [a,b]=mix(u,v);return encloses(X+(a-TILE/2)/f,Y+(b-TILE/2)/f)}
 g.save();g.globalAlpha=it.fade
 let tint=(color,a)=>{shape();g.globalAlpha=a*it.fade;g.fillStyle=color;g.fill();g.globalAlpha=it.fade}
 let tree=(x,y,size,light='#7c8449')=>{
  if(!fine){g.fillStyle='#3c4527b8';g.fillRect(x-.6,y-.6,1.3,1.3);return}
  g.fillStyle='#241f1390';g.beginPath();g.ellipse(x+size*.7,y+size*.55,size*1.2,size,.35,0,7);g.fill()
  g.fillStyle='#3d462c';g.beginPath();g.arc(x,y,size,0,7);g.fill();g.fillStyle=light;g.beginPath();g.arc(x-size*.22,y-size*.24,size*.76,0,7);g.fill()
 }
 let level=Math.abs(it.gx)>Math.abs(it.gy),span=(u,v)=>level?mix(v,u):mix(u,v)
 let use=it.use
 if(use==='field'||use==='garden'){
  let n=use==='garden'?4+Math.floor(r()*3):1+Math.floor(r()*3)
  for(let k=0;k<n;k++){
   let a=k/n,b=(k+1)/n;g.beginPath();for(let [u,v] of [[0,a],[1,a],[1,b],[0,b]])g.lineTo(...span(u,v));g.closePath()
   g.globalAlpha=.42*it.fade;g.fillStyle=use==='garden'?['#6f8a3f','#8fa14d','#5e7a3a','#a7a255'][Math.floor(r()*4)]:crops[Math.floor(r()*7)];g.fill()
   if(fine){
    let rows=Math.round((use==='garden'?7:14)*(close?1:.6));g.globalAlpha=.34*it.fade;g.strokeStyle=k%2?'#6e5228':'#f3e3ab';g.lineWidth=Math.max(.35,m*.5);g.beginPath()
    for(let t=1;t<rows;t++){let v=a+(b-a)*t/rows;g.moveTo(...span(.02,v));g.lineTo(...span(.98,v))}g.stroke()
   }
   g.globalAlpha=(use==='garden'?.5:.7)*it.fade;g.strokeStyle='#e9d8a4';g.lineWidth=Math.max(.4,m*1.1);g.beginPath();g.moveTo(...span(0,b));g.lineTo(...span(1,b));g.stroke()
  }
  if(fine)for(let k=0;k<3;k++)if(r()<.45){let u=r(),v=r();if(!blocked(u,v))tree(...mix(u,v),m*(2+r()*1.4))}
 }else if(use==='terrace'){
  tint(r()<.5?'#a8a05a':'#b99d5e',.24)
  let crop=r(),g0=it.slope||.1,nx=it.gx/g0,ny=it.gy/g0,gap=(it.slope>.2?7:10)/1000
  shape();g.save();g.clip()
  for(let k=-9;k<=9;k++){
   if(!close&&k%2||f<150&&k%4)continue
   let run=[]
   for(let way of [-1,1]){
    let x=it.x+nx*k*gap,y=it.y+ny*k*gap,part=[]
    for(let t=0;t<8;t++){
     part.push([x,y]);let e=.016,a=elev(x+e,y)-elev(x-e,y),b=elev(x,y+e)-elev(x,y-e),d=Math.hypot(a,b)||1,w=.36
     let ux=a/d*w+nx*(1-w),uy=b/d*w+ny*(1-w),l=Math.hypot(ux,uy)||1;x-=uy/l*.0125*way;y+=ux/l*.0125*way
    }
    run=way<0?part.reverse():run.concat(part.slice(1))
   }
   let line=(dy)=>{g.beginPath();for(let p of run){let [a,b]=P(p);g.lineTo(a+dy*.4,b+dy)}}
   if(fine){line(m*1.1);g.strokeStyle='#3d2f1a73';g.lineWidth=Math.max(.5,m*1.3);g.stroke()}
   line(0);g.strokeStyle=fine?'#e8d7a3c9':'#e8d7a37a';g.lineWidth=Math.max(.45,m*1);g.stroke()
   if(fine&&crop<.78&&k%(crop<.42?2:1)===0)for(let t=1;t<run.length-1;t+=crop<.42?(close?1:2):1){
    if(r()<.24||encloses(...run[t]))continue;let [a,b]=P(run[t])
    if(crop<.42)tree(a,b-m*3.4,m*(1.7+r()*.9));else{g.fillStyle='#5c6a31cc';for(let z=0;z<3;z++)g.fillRect(a+(z-1)*m*3.6,b-m*3.4,Math.max(.7,m*1.7),Math.max(.6,m*1.2))}
   }
  }
  g.restore()
 }else if(use==='olive'||use==='palm'){
  tint(use==='palm'?'#5f8140':'#8b8a4c',use==='palm'?.34:.24)
  let loose=it.loose?.9:.32,n=f<150?5:f<300?8:12
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){
   let u=(a+.5+(r()-.5)*loose)/n,v=(b+.5+(r()-.5)*loose)/n;if(r()<(it.loose?.42:.14)||fine&&blocked(u,v))continue
   let [x,y]=mix(u,v)
   if(use==='palm'&&close){
    let size=m*(2.4+r());g.strokeStyle='#26301a8c';g.lineWidth=m*.7;g.beginPath();g.ellipse(x+size*.6,y+size*.5,size*.8,size*.5,.3,0,7);g.stroke()
    g.strokeStyle='#557036';g.lineWidth=Math.max(.6,m*.62);g.beginPath();for(let t=0;t<7;t++){let w=t*.9+a;g.moveTo(x,y);g.lineTo(x+Math.cos(w)*size,y+Math.sin(w)*size*.85)}g.stroke();g.fillStyle='#9a9b4e';g.fillRect(x-m*.5,y-m*.5,m,m)
   }else tree(x,y,m*(use==='palm'?2.3:1.7+r()*1.1),use==='palm'?'#6f8b41':'#7c8449')
  }
  if(use==='palm'&&fine){g.strokeStyle='#5d8d8fb0';g.lineWidth=Math.max(.5,m*1.1);g.beginPath();g.moveTo(...mix(0,.5));g.lineTo(...mix(1,.5));g.stroke()}
 }else if(use==='vine'){
  tint('#8d9a4c',.3);let n=f<300?7:18
  g.strokeStyle='#56642ec4';g.lineWidth=Math.max(.5,m*1.5);g.setLineDash(f<300?[]:[m*1.7,m*1.5]);g.beginPath()
  for(let k=1;k<n;k++){g.moveTo(...span(.04,k/n));g.lineTo(...span(.96,k/n))}g.stroke();g.setLineDash([])
  g.strokeStyle='#e9d8a4a8';g.lineWidth=Math.max(.4,m*1);shape();g.stroke()
 }else{
  if(use==='graze')tint('#a3a258',.2)
  let n=Math.round((use==='graze'?14:22)*(f<150?.4:f<300?.6:1))
  for(let k=0;k<n;k++){let u=r(),v=r();if(fine&&blocked(u,v))continue;let [x,y]=mix(u,v),big=use==='scrub'&&r()<.2;if(big)tree(x,y,m*(1.6+r()*1.2),'#717b42');else{g.fillStyle=fine?'#5d633799':'#5d633770';g.beginPath();g.arc(x,y,Math.max(.5,m*(.6+r()*.8)),0,7);g.fill()}}
  if(it.flock&&close){
   let u=.35+r()*.3,v=.35+r()*.3,count=12+Math.floor(r()*16),[x,y]=mix(u,v)
   if(!blocked(u,v)){
   for(let k=0;k<count;k++){let a=r()*7,d=Math.sqrt(r())*17*m,X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*.62;sheep(g,X,Y,m*1.45,r()*7)}
   g.fillStyle='#3a2c1cb0';g.beginPath();g.ellipse(x+20.6*m,y+1.4*m,1.3*m,.6*m,.3,0,7);g.fill();g.fillStyle='#8b4a2c';g.beginPath();g.arc(x+20*m,y,m*.95,0,7);g.fill();g.fillStyle='#e8cfa0';g.beginPath();g.arc(x+20*m,y-m*.35,m*.42,0,7);g.fill()}
  }
 }
 g.restore()
}
function sheep(g,x,y,z,turn){
 g.save();g.translate(x,y);g.rotate(turn);g.fillStyle='#382d1e94';g.fillRect(-z*.6,-z*.2,z*1.6,z*.85)
 g.fillStyle='#fff7da';g.beginPath();g.ellipse(0,0,z*.85,z*.5,0,0,7);g.fill();g.fillStyle='#6a5436';g.fillRect(z*.58,-z*.2,z*.46,z*.4);g.restore()
}
function encloses(x,y,room=.004){
 for(let o of loaded.get(Math.floor(x*4)+','+Math.floor(y*4))||[]){let [l,t,r,b]=o.box;if(o.properties.kind!=='site'&&x>l-room&&x<r+room&&y>t-room&&y<b+room)return true}
 return false
}
function paintVillage(g,X,Y,f){
 let m=f/1000,half=TILE/2/f,P=(x,y)=>[(x-X)*f+TILE/2,(y-Y)*f+TILE/2],seenHere=new Set()
 for(let a=Math.floor((X-half-.02)*4);a<=Math.floor((X+half+.02)*4);a++)for(let b=Math.floor((Y-half-.02)*4);b<=Math.floor((Y+half+.02)*4);b++)for(let o of loaded.get(a+','+b)||[]){
  let p=o.properties;if(seenHere.has(o)||p.geometry_status!=='synthetic'||p.kind!=='house')continue;seenHere.add(o)
  let [x,y]=o.centre;if(Math.abs(x-X)>half+.02||Math.abs(y-Y)>half+.02)continue
  let r=roll(Math.round(x*9000),Math.round(y*9000));if(r()>(p.place==='Jerusalem'?.3:.62))continue
  let [l,t,R,B]=o.box,w=Math.max(.006,(R-l)*(.55+r()*.35)),h=Math.max(.0055,(B-t)*(.5+r()*.3)),side=Math.floor(r()*4)
  let c=[side===0?l-w/2:side===1?R+w/2:x,side===2?t-h/2:side===3?B+h/2:y]
  if([[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].some(([u,v])=>{let q=c[0]+u*w*.42,z=c[1]+v*h*.42;for(let n of loaded.get(Math.floor(q*4)+','+Math.floor(z*4))||[])if(n!==o&&n.properties.kind!=='site'&&q>n.box[0]&&q<n.box[2]&&z>n.box[1]&&z<n.box[3])return true;return false}))continue
  let [cx,cy]=P(...c),W2=w*f/2,H2=h*f/2,dark=p.place==='Capernaum'
  g.save();g.translate(cx,cy);g.rotate(((p.axis_true_deg%90)>45?p.axis_true_deg%90-90:p.axis_true_deg%90)*rad)
  g.fillStyle=dark?'#a99c86cc':'#d9c497cc';g.fillRect(-W2,-H2,2*W2,2*H2)
  if(dark){g.strokeStyle='#5c564a66';g.lineWidth=Math.max(.3,m*.18);g.beginPath();for(let u=-W2;u<W2;u+=m*1.5){g.moveTo(u,-H2);g.lineTo(u,H2)}for(let v=-H2;v<H2;v+=m*1.5){g.moveTo(-W2,v);g.lineTo(W2,v)}g.stroke()}
  g.strokeStyle='#4b3a2280';g.lineWidth=m*.9;g.strokeRect(-W2+m*.3,-H2+m*.35,2*W2,2*H2);g.strokeStyle=dark?'#6f695c':'#b1955f';g.lineWidth=Math.max(.5,m*.6);g.strokeRect(-W2,-H2,2*W2,2*H2)
  let kind=r();if(kind<.4){g.fillStyle='#5a3b22';g.beginPath();g.arc(W2*.45,H2*.35,m*.8,0,7);g.fill();g.fillStyle='#e08a3c';g.beginPath();g.arc(W2*.45,H2*.35,m*.35,0,7);g.fill()}
  else if(kind<.62){g.fillStyle='#39452a';g.beginPath();g.arc(-W2*.4,-H2*.3,m*1.5,0,7);g.fill();g.fillStyle='#7c8449';g.beginPath();g.arc(-W2*.48,-H2*.42,m*1.1,0,7);g.fill()}
  g.restore()
 }
 for(let [x,y,r0,,k] of hamlets()){
  if(!keys.includes(k)||k==='Jerusalem'||Math.abs(x-X)>half+r0+.2||Math.abs(y-Y)>half+r0+.2)continue
  let r=roll(k.length*7,k.charCodeAt(1));
  for(let n=0;n<4;n++){
   let a=r()*7,best=null;for(let t=0;t<9;t++){let w=a+t*.7,q=[x+Math.cos(w)*(r0+.045),y+Math.sin(w)*(r0+.045)];if(inLake(...q)||encloses(...q,.012))continue;let e=.02,s=Math.hypot(elev(q[0]+e,q[1])-elev(q[0]-e,q[1]),elev(q[0],q[1]+e)-elev(q[0],q[1]-e));if(!best||s<best[2])best=[...q,s]}
   if(!best)continue
   let [u,v]=P(...best);if(u<-20||v<-20||u>TILE+20||v>TILE+20)continue
   if(n<2){
    g.fillStyle='#e2cf9acc';g.beginPath();g.ellipse(u,v,m*8,m*7,0,0,7);g.fill();g.strokeStyle='#9d8350b0';g.lineWidth=Math.max(.5,m*.7);g.stroke()
    g.fillStyle='#d8a93f99';g.beginPath();g.ellipse(u+m*2,v-m,m*2.6,m*2,0,0,7);g.fill()
   }else drawWell(g,u,v,m)
  }
 }
}
function drawWell(g,u,v,m){
 g.fillStyle='#2f241770';g.beginPath();g.ellipse(u+m*.8,v+m*.7,m*2.7,m*2.2,0,0,7);g.fill()
 g.fillStyle='#dcc795';g.beginPath();g.arc(u,v,m*2.2,0,7);g.fill();g.strokeStyle='#7d6540';g.lineWidth=Math.max(.5,m*.5);g.stroke()
 g.fillStyle='#22403f';g.beginPath();g.arc(u,v,m*1.15,0,7);g.fill();g.fillStyle='#b99b66';g.fillRect(u+m*3,v-m*.7,m*3.2,m*1.4);g.fillStyle='#4f8a8c';g.fillRect(u+m*3.3,v-m*.4,m*2.6,m*.8)
}

function* tileWork(level,i,j){
 let f=LEVELS[level],size=TILE/f,X=(i+.5)*size,Y=(j+.5)*size,el=document.createElement('canvas'),kept=cam;el.width=el.height=TILE
 let g=el.getContext('2d',{willReadFrequently:true}),half=size/2+CELL*.75
 let lend=job=>{kept=cam;try{cam=[X,Y,Math.max(60,f)];job()}finally{cam=kept}},count=0
 for(let a=Math.floor((X-half)/CELL);a*CELL<X+half;a++)for(let b=Math.floor((Y-half)/CELL);b*CELL<Y+half;b++){lend(()=>paintParcel(g,a,b,X,Y,f));if(++count%3===0)yield}
 if(f>=600)lend(()=>paintVillage(g,X,Y,f))
 return el
}
function freshFields(){let version=contexts.length+':'+references.length+(free()?'':':'+!!detail+':'+!!coarse);if(landTiles.version!==version){landTiles.clear();landTiles.version=version;landView=''}}
const levelFor=s=>{let level=LEVELS.length-1;while(level&&LEVELS[level]<s*.8)level--;return level}
const farmed=(i,j,size)=>hamlets().some(([x,y,r,reach])=>Math.abs(x-(i+.5)*size)<size/2+r+3.5*reach&&Math.abs(y-(j+.5)*size)<size/2+r+3.5*reach)
function fieldsUnder(X,Y,half,s){
 if(!showLand||s<45)return []
 freshFields();let level=levelFor(s),size=TILE/LEVELS[level],out=[]
 for(let i=Math.floor((X-half)/size);i*size<X+half;i++)for(let j=Math.floor((Y-half)/size);j*size<Y+half;j++)if(farmed(i,j,size))out.push(landTiles.has(level+':'+i+':'+j)?null:[level,i,j])
 return out
}
function* growField([level,i,j]){
 let version=landTiles.version,el=yield* tileWork(level,i,j);if(version!==landTiles.version)return
 landTiles.set(level+':'+i+':'+j,el);while(landTiles.size>MOST)landTiles.delete(landTiles.keys().next().value)
}
const landQueue=[];let landJob=0,landView=''
function farmland(xy,s){
 if(!showLand||s<45)return
 freshFields()
 let level=levelFor(s)
 let size=TILE/LEVELS[level],[X,Y]=cam,dx=W/2/s,dy=H/2/s,need=[]
 if(landFirst)landQueue.length=0
 c.save();c.globalAlpha=sat((s-45)/70)
 for(let i=Math.floor((X-dx)/size);i*size<X+dx;i++)for(let j=Math.floor((Y-dy)/size);j*size<Y+dy;j++){
  if(!farmed(i,j,size))continue
  let key=level+':'+i+':'+j,el=landTiles.get(key),[l,t]=xy([i*size,j*size]),side=size*s
  if(el){landTiles.delete(key);landTiles.set(key,el);c.drawImage(el,l,t,side,side);continue}
  need.push([level,i,j,near([(i+.5)*size,(j+.5)*size],[X,Y])])
  for(let up=level+1;up<LEVELS.length&&up<level+4;up++){
   let k=2**(up-level),a=Math.floor(i/k),b=Math.floor(j/k),old=landTiles.get(up+':'+a+':'+b);if(!old)continue
   c.drawImage(old,(i-a*k)*TILE/k,(j-b*k)*TILE/k,TILE/k,TILE/k,l,t,side,side);break
  }
 }
 c.restore()
 if(free()||!coarse||!need.length)return
 landQueue.push(...need);landQueue.sort((a,b)=>a[3]-b[3]);landQueue.splice(MOST-12)
 if(!landJob)landJob=rest(growLand)
}
const rest=job=>window.requestIdleCallback?requestIdleCallback(job,{timeout:400}):setTimeout(job,30)
let growing=null
function growLand(){
 landJob=0
 if(!landQueue.length&&!growing)return
 if(moving()&&!flying()||fingers.size||document.hidden){landJob=setTimeout(()=>{landJob=0;growLand()},220);return}
 let began=performance.now()
 while((landQueue.length||growing)&&performance.now()-began<(moving()?3:6)){
  if(!growing){let [level,i,j]=landQueue.shift(),key=level+':'+i+':'+j;if(landTiles.has(key))continue;growing={key,version:landTiles.version,gen:tileWork(level,i,j)}}
  let r=growing.gen.next();if(!r.done)continue
  if(growing.version===landTiles.version)landTiles.set(growing.key,r.value)
  growing=null;while(landTiles.size>MOST)landTiles.delete(landTiles.keys().next().value)
 }
 if(landQueue.length||growing){landJob=rest(growLand);return}
 let view=[...landTiles.keys()].slice(-1)[0]+landTiles.size+cam.join()
 if(view!==landView){landView=view;ground.repaint();if(!ground.ready()||!ground.frame())draw()}
}

function regions(xy,s){
 if(!showSites||s>150||free()&&xy!==viewPoint)return
 let fade=1-sat((s-60)/90)
 let glow=(lat,lon,km,color,a)=>{let P=project(lat,lon),[x,y]=xy(P),r=km*s,far=farness(P);if(far>2.3||far<.5||free()&&(x<-W*.7||x>W*1.7||y<-H*.7||y>H*1.7))return;if(free()){c.save();c.transform(...laid(P,0,s));x=y=0}else if(x+r<0||y+r<0||x-r>W||y-r>H)return;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+color+','+a+')');g.addColorStop(.55,'rgba('+color+','+a*.62+')');g.addColorStop(1,'rgba('+color+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);if(free())c.restore()}
 c.save();c.globalAlpha=fade
 if(s<9&&ringShown('egypt'))glow(30.1,32.2,165,'214,160,60',.5*(1-sat((s-2.5)/6.5)))
 if(ringShown('wilderness'))for(let [a,b] of [[31.92,35.41],[31.79,35.39],[31.66,35.36],[31.53,35.33]])glow(a,b,10.5,'205,120,40',.24)
 c.beginPath();c.lineTo(...xy(project(32.62,35.57)));for(let line of flat.river)for(let p of line)if(p[1]>latY(32.62))c.lineTo(...xy(p));for(let [a,b] of [[31.74,35.58],[31.6,35.59],[31.4,35.57],[31.3,35.57],[31.3,36.4],[32.62,36.4]])c.lineTo(...xy(project(a,b)));c.closePath();c.clip()
 if(ringShown('perea'))for(let [a,b] of [[32.4,35.68],[32.24,35.71],[32.08,35.71],[31.92,35.73],[31.76,35.73],[31.6,35.7]])glow(a,b,13,'40,130,120',.3)
 c.restore()
 let ring=(id,rx,ry,way)=>{let o=siteAt(id),[x,y]=xy(o.centre);c.save();c.globalAlpha=fade;c.beginPath();if(free())for(let n=0;n<48;n++){let a=n*Math.PI/24,u=Math.max(rx,7/s)*Math.cos(a),v=Math.max(ry,7/s)*Math.sin(a);c.lineTo(...xy([o.centre[0]+u*Math.cos(way)-v*Math.sin(way),o.centre[1]+u*Math.sin(way)+v*Math.cos(way)]))}else c.ellipse(x,y,Math.max(rx*s,7),Math.max(ry*s,7),way,0,7);c.closePath();c.fillStyle='#fbe2a326';c.globalAlpha=fade*(1-sat((s-20)/50));c.fill();c.globalAlpha=fade;c.setLineDash([7,5]);c.lineWidth=2;c.strokeStyle='#fff2cfe6';c.stroke();c.restore()}
 if(s>4&&ringShown('tabor'))ring('tabor',1.15,1.05,0);if(ringShown('hermon'))ring('hermon',7.5,14,.62)
}

function trace(xy,line,room=.12){
 c.beginPath();if(line.length<24){for(let p of line)c.lineTo(...xy(p));return}
 room=Math.max(room,7/cam[2]);let [X,Y]=cam,dx=W/2/cam[2]+room,dy=H/2/cam[2]+room,on=false,last=null
 for(let p of line){
  let out=!last?true:Math.max(p[0],last[0])<X-dx||Math.min(p[0],last[0])>X+dx||Math.max(p[1],last[1])<Y-dy||Math.min(p[1],last[1])>Y+dy
  if(!out){if(!on)c.moveTo(...xy(last));c.lineTo(...xy(p))}
  on=!out;last=p
 }
}
const onView=(line,s,room=.1)=>{room=Math.max(room,7/s);let b=line.reach||(line.reach=bounds(line)),[X,Y]=cam;return b[0]<X+W/2/s+room&&b[2]>X-W/2/s-room&&b[1]<Y+H/2/s+room&&b[3]>Y-H/2/s-room}
function waters(xy,s){
 c.save();c.lineJoin=c.lineCap='round'
 for(let line of flat.river){
  if(line.length<2||!onView(line,s,.3))continue
  trace(xy,line)
  if(s>=45&&showLand){
   c.strokeStyle='#5f7d3c';for(let [w,o] of [[.23,.12],[.17,.13],[.11,.18]]){c.globalAlpha=o*sat((s-45)/60);c.lineWidth=s*w;c.stroke()}
   if(s>=155){thicket(xy,line,s);trace(xy,line)}
   c.globalAlpha=1
  }
  if(s>=45){c.strokeStyle='#cdb98aa0';c.lineWidth=Math.max(3,s*.036);c.stroke()}
  c.strokeStyle='#366778';c.lineWidth=Math.max(1.8,s*.024);c.stroke()
 }
 if(s>=45&&onView(flat.lake,s)){
  trace(xy,flat.lake);let a=sat((s-45)/60)
  c.strokeStyle='#a9c6b8';for(let w of [.06,.038,.02]){c.globalAlpha=a*.2;c.lineWidth=Math.max(1.5,s*w);c.stroke()}c.globalAlpha=a*.62;c.strokeStyle='#e2d3a4';c.lineWidth=Math.max(1.2,s*.008);c.stroke()
 }
 c.restore()
 if(s>=260&&showLand)boats(xy,s)
}
function thicket(xy,line,s){
 let [X,Y]=cam,dx=W/2/s+.15,dy=H/2/s+.15,m=s/1000,every=Math.max(.009,4/s),left=2600
 c.save();c.globalAlpha=.9*sat((s-155)/120)
 for(let n=1;n<line.length&&left>0;n++){
  let [a,b]=line[n-1],[d,e]=line[n],l=Math.hypot(d-a,e-b);if(!l||Math.abs(d-X)>dx+l||Math.abs(e-Y)>dy+l)continue
  let r=roll(n,Math.round(a*50)),ux=(d-a)/l,uy=(e-b)/l
  for(let t=0;t<l&&left>0;t+=every)for(let side of [-1,1]){
   let off=(.017+r()*r()*.085)*side,z=r(),[x,y]=xy([a+ux*(t+r()*every)-uy*off,b+uy*(t+r()*every)+ux*off]),size=Math.max(.8,m*(1.6+z*2.6));left--
   if(s>300){c.fillStyle='#22260f70';c.beginPath();c.arc(x+size*.5,y+size*.45,size,0,7);c.fill()}
   c.fillStyle=z<.4?'#4a5e2c':z<.75?'#637a38':'#7d8a45';c.beginPath();c.arc(x,y,size,0,7);c.fill()
  }
 }
 c.restore()
}
function boats(xy,s){
 for(let k of ['Capernaum','Magdala','Tiberias','Tabgha','Gennesaret']){
  let P=pt(k),n=0,best=9;for(let j=0;j<flat.lake.length;j++){let d=near(P,flat.lake[j]);if(d<best){best=d;n=j}}
  if(best>1.4)continue
  let r=roll(k.length*5,k.charCodeAt(2)),A=flat.lake[n],m=s/1000
  if(Math.abs(A[0]-cam[0])>W/2/s+.2||Math.abs(A[1]-cam[1])>H/2/s+.2)continue
  for(let b=0;b<7;b++){
   let q=[A[0]+(r()-.5)*.22,A[1]+(r()-.5)*.22],turn=r()*7;if(!inLake(...q)||!inLake(q[0]+.006,q[1])||!inLake(q[0]-.006,q[1])||!inLake(q[0],q[1]+.006)||!inLake(q[0],q[1]-.006))continue
   c.save();c.translate(...xy(q));c.rotate(turn);c.globalAlpha=sat((s-260)/140)
   c.fillStyle='#173f4677';c.beginPath();c.ellipse(m*.6,m*.8,m*4.6,m*1.6,0,0,7);c.fill()
   c.fillStyle='#6d4a2a';c.beginPath();c.moveTo(-m*4.2,0);c.quadraticCurveTo(0,-m*2.3,m*4.4,0);c.quadraticCurveTo(0,m*2.3,-m*4.2,0);c.fill()
   c.fillStyle='#c49a62';c.beginPath();c.moveTo(-m*3.4,0);c.quadraticCurveTo(0,-m*1.5,m*3.5,0);c.quadraticCurveTo(0,m*1.5,-m*3.4,0);c.fill()
   c.strokeStyle='#5a3b20';c.lineWidth=Math.max(.5,m*.35);c.beginPath();for(let t of [-1.6,0,1.6]){c.moveTo(m*t,-m*.9);c.lineTo(m*t,m*.9)}c.stroke();c.restore()
  }
 }
}
function routes(xy,s){
 if(!showRoads||s<12)return
 c.save();c.lineJoin='round'
 for(let r of roads){
  let main=!!r[1],a=main?sat((s-12)/8):sat((s-45)/50);if(!a||!onView(r.line,s))continue
  let wide=s<155?(main?2.1:1.4):Math.max(main?2.1:1.4,s*(main?.0052:.0026))
  let last=r.line.length-1,known=roadMatch[r[0]],parts=[]
  if(!known)parts.push([0,last,1.4])
  else{let at=0;for(let [p,q] of known){if(p>at)parts.push([at,p,0]);parts.push([p,q,2.2]);at=q}if(at<last)parts.push([at,last,0])}
  c.globalAlpha=a
  for(let [p,q,dash] of parts){
   trace(xy,r.line.slice(p,q+1));c.setLineDash(dash?[Math.max(dash>2?11:7,wide*(dash>2?4:2.4)),Math.max(5,wide*1.4)]:[.1,Math.max(6,wide*2.1)]);c.lineCap=dash?'butt':'round'
   c.strokeStyle='#4a3115a8';c.lineWidth=wide+1.6;c.stroke()
   c.strokeStyle=main?'#f4dca0':'#e6cf9c';c.lineWidth=wide;c.stroke()
  }
 }
 c.restore()
}
function cityGround(xy,s){
 if(s<90||!onView(jer.ring,s,1.4))return
 let a=sat((s-90)/110),m=s/1000;c.save();c.lineJoin=c.lineCap='round'
 let valley=(line,widths,color)=>{trace(xy,line);c.strokeStyle=color;for(let w of widths){c.lineWidth=w*m;c.stroke()}}
 if(!free()){c.globalAlpha=a*.1;valley(flat.kidron.filter(p=>p[1]<latY(31.752)),[170,125,85,50,26],'#1f2c18');valley(jer.hinnom,[150,110,70,38,20],'#1f2c18')}
 c.globalAlpha=a*.5;c.setLineDash([m*22,m*12]);valley(flat.kidron.filter(p=>p[1]<latY(31.752)),[4],'#a7bfae');c.setLineDash([])
 c.globalAlpha=a*.34;c.fillStyle='#d2bb8c';for(let q of jer.quarters){trace(xy,q);c.closePath();c.fill()}
 c.globalAlpha=a*.13;valley(jer.tyro,[75,50,28],'#3a2a14')
 steppedStreet(xy,s,a)
 if(showLand){
  let r=roll(30,33);c.globalAlpha=a*.8
  for(let [la,lo] of [[31.7797,35.2286],[31.7826,35.2308],[31.7836,35.2331],[31.7806,35.2268]]){let [x,y]=xy(project(la,lo));for(let n=0;n<9;n++){let u=x+(r()-.5)*70*m,v=y+(r()-.5)*50*m,w=(7+r()*13)*m,h=(5+r()*8)*m;c.fillStyle='#5b4b32a6';c.fillRect(u,v,w,h);c.fillStyle='#e3d8bb';c.fillRect(u+m,v+m*1.4,w-m,h-m*1.4)}}
  if(s>=280){c.globalAlpha=sat((s-280)/160);for(let [line,side,from,to] of [[flat.kidron,1,18,95],[jer.hinnom,-1,3,9]])for(let n=0;n<34;n++){let j=Math.floor(from+r()*(to-from)),p=line[Math.min(j,line.length-1)],q=side>0?[p[0]+.05+r()*.17,p[1]+(r()-.5)*.03]:[p[0]+(r()-.5)*.12,p[1]+.03+r()*.09];if(q[1]>latY(31.7655))continue;let [x,y]=xy(q);c.fillStyle='#d8c9a4';c.fillRect(x-3.4*m,y-2.6*m,6.8*m,5.2*m);c.fillStyle='#241a10';c.fillRect(x-1.3*m,y-1.4*m,2.6*m,3.2*m)}}
 }
 c.restore()
}
const shoreline=shores.map(rings=>rings.map(ring=>{let x=0,y=0,out=[];for(let k=0;k<ring.length;k+=2)out.push([(x+=ring[k])/100,(y+=ring[k+1])/100]);return out}))
shoreline.push([flat.lake.slice(0,-1)])
for(let rings of shoreline)rings.box=bounds(rings[0])
function cropped(ring,box){
 for(let side=0;side<4&&ring.length;side++){
  let axis=side&1,edge=box[side],more=side<2?1:-1,out=[],[p]=ring.slice(-1),was=(p[axis]-edge)*more>=0
  for(let q of ring){let now=(q[axis]-edge)*more>=0;if(now!==was){let t=(edge-p[axis])/(q[axis]-p[axis]);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}if(now)out.push(q);p=q;was=now}
  ring=out
 }
 return ring
}
const basin=document.createElement('canvas')
function openWater(xy,s){
 let [X,Y]=cam,dx=W/2/s,dy=H/2/s,room=46/s,area=[X-dx-room,Y-dy-room,X+dx+room,Y+dy+room],g=null,m=c.getTransform()
 for(let rings of shoreline){
  let b=rings.box;if(b[0]>X+dx||b[2]<X-dx||b[1]>Y+dy||b[3]<Y-dy)continue
  let path=new Path2D(),shore=false
  for(let ring of rings){let part=cropped(ring,area);if(part.length<3)continue;if(part.length>4||part.some(p=>ring.includes(p)))shore=true;part.forEach((p,n)=>n?path.lineTo(...xy(p)):path.moveTo(...xy(p)));path.closePath();path.any=true}
  if(!path.any)continue
  if(!g){let el=c.canvas;g=basin.getContext('2d',{willReadFrequently:true});if(basin.width!==el.width||basin.height!==el.height){basin.width=el.width;basin.height=el.height}g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,basin.width,basin.height);g.setTransform(m)}
  g.globalCompositeOperation='source-over';g.fillStyle='#1d586c';g.fill(path,'evenodd')
  if(!shore)continue
  g.globalCompositeOperation='source-atop';g.lineJoin='round';g.strokeStyle='#5b9ba6';g.globalAlpha=.085
  for(let [px,km] of [[5,.3],[4,.23],[3.1,.17],[2.4,.12],[1.7,.08],[1.1,.045],[.6,.02]]){g.lineWidth=2*Math.max(px,Math.min(km*s,40));g.stroke(path)}
  g.globalAlpha=1
 }
 if(g){c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(basin,0,0);c.restore()}
}
function country(xy,s){regions(xy,s);waters(xy,s);farmland(xy,s);cityGround(xy,s);routes(xy,s);palaceGround(xy,s);mappedOutline(xy,s);wellhead(xy,s)}
const streetLine=()=>{let e=pt('Siloam');return [...jer.tyro.filter(p=>p[1]<e[1]-.12&&p[1]>=latY(31.7758)),[e[0],e[1]-.03]]}
function steppedStreet(xy,s,a){
 if(!showSites)return
 let m=s/1000,line=streetLine()
 c.save();c.globalAlpha=a*.8;c.lineCap='butt';trace(xy,line);c.setLineDash([m*13,m*5]);c.lineWidth=Math.max(2,m*9);c.strokeStyle='#5b4526';c.stroke();c.lineWidth=Math.max(1,m*7);c.strokeStyle='#ecdcb4';c.stroke();c.restore()
}
function palaceGround(xy,s){
 if(s<120||!showSites)return
 let [x,y]=xy(project(31.8527,35.4358)),m=s/1000;c.save();c.globalAlpha=sat((s-120)/120)
 c.beginPath();c.ellipse(x,y,235*m,190*m,.6,0,7);c.fillStyle='#d9c08a66';c.fill();c.setLineDash([m*16,m*10]);c.lineWidth=Math.max(1.4,m*3);c.strokeStyle='#f6e2b0cc';c.stroke();c.setLineDash([]);c.restore()
}
function wellhead(xy,s){if(s<260||!showLand)return;let [x,y]=xy(pt('Well'));c.save();c.globalAlpha=sat((s-260)/140);drawWell(c,x,y,s/1000*1.5);c.restore()}

function cityWalls(s){
 if(s<110||!showSites)return
 let [L,T,R,B]=sight(),[X,Y]=jer.ring[0];if(X<L-1.3||X>R+1.3||Y<T-1.5||Y>B+1.5||farness([X,Y])>2.7)return
 let a=sat((s-110)/90),m=s/1000/farness([X,Y]),put=(line,h)=>{c.beginPath();for(let p of line)c.lineTo(...viewPoint(p,h))}
 c.save();c.lineJoin='round';c.lineCap='butt';c.globalAlpha=a
 for(let [line,solid] of [...jer.wall].sort((p,q)=>q[1]-p[1])){
  if(solid){
   put(line,0);c.strokeStyle='#2c1d1075';c.lineWidth=Math.max(3,m*11);c.stroke()
   if(slope)for(let n=1;n<line.length;n++){c.beginPath();c.lineTo(...viewPoint(line[n-1]));c.lineTo(...viewPoint(line[n]));c.lineTo(...viewPoint(line[n],9));c.lineTo(...viewPoint(line[n-1],9));c.closePath();c.fillStyle='#9a7d50';c.fill()}
   put(line,9);c.strokeStyle='#5d4526';c.lineWidth=Math.max(3.4,m*8.4);c.stroke();c.strokeStyle='#f0dcae';c.lineWidth=Math.max(2,m*6);c.stroke()
  }else{
   put(line,4);c.setLineDash([Math.max(8,m*17),Math.max(5,m*9)]);c.strokeStyle='#5d4526';c.lineWidth=Math.max(3,m*6);c.stroke();c.strokeStyle='#ead4a2';c.lineWidth=Math.max(1.6,m*3.8);c.stroke();c.setLineDash([])
  }
 }
 put(jer.second,4);c.setLineDash([Math.max(4,m*7),Math.max(5,m*9)]);c.strokeStyle='#5a2410';c.lineWidth=Math.max(2.6,m*4.6);c.stroke();c.strokeStyle='#f3b98b';c.lineWidth=Math.max(1.4,m*2.8);c.stroke();c.setLineDash([])
 if(s>=240){c.globalAlpha=a*sat((s-240)/90);put(jer.hasmonean,3);c.closePath();c.fillStyle='#8a3b1e24';c.fill();c.setLineDash([5,4]);c.strokeStyle='#ffe0b8';c.lineWidth=1.6;c.stroke();c.setLineDash([])}
 c.restore()
}
function templePlan(s){
 if(s<430||!showSites)return
 let o=seen.get('JRS-PLATFORM');if(!o)return
 let m=s/1000/farness(o.centre),h=o.properties.height_est_m||0,p=(la,lo)=>viewPoint(project(la,lo),h),[L,T,R,B]=sight()
 if(o.centre[0]<L-.3||o.centre[0]>R+.3||o.centre[1]<T-.5||o.centre[1]>B+.5||farness(o.centre)>2.2)return
 c.save();c.globalAlpha=sat((s-430)/120)
 let a=p(31.77935,35.23675),b=p(31.77695,35.23713),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l,w=13*m
 c.beginPath();c.moveTo(a[0]-nx*w/2,a[1]-ny*w/2);c.lineTo(b[0]-nx*w/2,b[1]-ny*w/2);c.lineTo(b[0]+nx*w/2,b[1]+ny*w/2);c.lineTo(a[0]+nx*w/2,a[1]+ny*w/2);c.closePath();c.fillStyle='#8a5a2a70';c.fill()
 c.strokeStyle='#fff0c4';c.lineWidth=1.6;c.beginPath();for(let e of [-1,1]){c.moveTo(a[0]+nx*w/2*e,a[1]+ny*w/2*e);c.lineTo(b[0]+nx*w/2*e,b[1]+ny*w/2*e)}c.stroke()
 c.setLineDash([3,4]);c.beginPath();for(let q of [a,b]){c.moveTo(q[0]-nx*w/2,q[1]-ny*w/2);c.lineTo(q[0]+nx*w/2,q[1]+ny*w/2)}c.stroke()
 c.setLineDash([5,4]);c.lineWidth=2.2;for(let [la,lo] of [[31.77620,35.23737],[31.77582,35.23477]]){let [x,y]=p(la,lo);c.strokeStyle='#5a2410';c.strokeRect(x-11*m-1,y-10*m-1,22*m+2,20*m+2);c.strokeStyle='#ffd9a0';c.strokeRect(x-11*m,y-10*m,22*m,20*m)}
 c.restore()
}

const surveyed={"machaerus":[[31.567784,35.624108],[31.567253,35.624606],[31.567097,35.624404],[31.567016,35.624142],[31.567319,35.623724],[31.567364,35.623834],[31.567473,35.62369],[31.56756,35.623684],[31.567678,35.623759],[31.567769,35.623872],[31.567784,35.624108]],"tell":[[31.872433,35.443906],[31.872115,35.443743],[31.871556,35.443456],[31.871164,35.443284],[31.871046,35.443273],[31.870307,35.44322],[31.869836,35.44322],[31.869763,35.443244],[31.869697,35.44327],[31.869608,35.443311],[31.869521,35.443381],[31.869444,35.443499],[31.869384,35.443764],[31.869407,35.443944],[31.869431,35.444073],[31.869418,35.444271],[31.869506,35.444271],[31.869591,35.44426],[31.869669,35.444365],[31.869829,35.444392],[31.869959,35.444435],[31.870123,35.444515],[31.87036,35.444577],[31.870592,35.444625],[31.870806,35.444697],[31.870991,35.444802],[31.871173,35.444947],[31.87128,35.445051],[31.871383,35.445132],[31.871489,35.445215],[31.871685,35.445293],[31.872022,35.44539],[31.872257,35.445411],[31.8723,35.445315],[31.87238,35.445009],[31.872474,35.44466],[31.872556,35.444284],[31.872523,35.444035],[31.872433,35.443906]]}
function mappedOutline(xy,s){
 if(s<130||!showSites)return
 c.save();c.globalAlpha=sat((s-130)/120);c.lineJoin='round'
 for(let k in surveyed){let line=surveyed[k].line||(surveyed[k].line=surveyed[k].map(v=>project(...v)));if(!onView(line,s))continue
  trace(xy,line);c.closePath();c.fillStyle='#e9d3a02e';c.fill();c.lineWidth=3.4;c.strokeStyle='#2b2414a6';c.stroke();c.lineWidth=1.7;c.strokeStyle='#9fe0d6';c.stroke()}
 c.restore()
}
