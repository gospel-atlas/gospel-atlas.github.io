let tilted=true,coarse,detail
const steps={}
for(let e in squares){let [x,y,w,h,runs]=squares[e],has=new Uint8Array(w*h),n=0,on=0;for(let r of runs){has.fill(on,n,n+r);n+=r;on^=1}steps[e]={e:+e,x,y,w,h,has,full:[],half:[]}}
let overview=null,hollows=null
async function packed(file,w){
 const res=await fetch(file)
 if(!res.ok)throw Error(file)
 const b=await gunzip(new Uint8Array(await res.arrayBuffer())),n=b.length/2,a=new Int16Array(n)
 for(let i=0;i<n;){let rise=0;for(let end=i+w;i<end;i++){let z=b[i]|b[i+n]<<8;rise+=z>>1^-(z&1);a[i]=(i<w?0:a[i-w])+rise}}
 return a
}
async function gunzip(b){
 if(window.DecompressionStream)try{return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}catch(e){}
 return inflate(b)
}
async function inflate(b){
 const size=(b[b.length-1]<<24|b[b.length-2]<<16|b[b.length-3]<<8|b[b.length-4])>>>0,out=new Uint8Array(size)
 let at=10,held=0,left=0,n=0,last=0,turn=performance.now()
 const bits=k=>{while(left<k){held|=b[at++]<<left;left+=8}let v=held&(1<<k)-1;held>>>=k;left-=k;return v}
 const table=sizes=>{let count=new Uint16Array(16),place=new Uint16Array(16),list=new Uint16Array(sizes.length);for(let k of sizes)count[k]++;count[0]=0;for(let k=1;k<15;k++)place[k+1]=place[k]+count[k];sizes.forEach((k,j)=>{if(k)list[place[k]++]=j});return {count,list}}
 const next=({count,list})=>{let code=0,first=0,index=0;for(let k=1;k<16;k++){if(!left){held=b[at++];left=8}code|=held&1;held>>>=1;left--;let c=count[k];if(code-c<first)return list[index+code-first];index+=c;first=first+c<<1;code<<=1}throw Error('Bad code')}
 const spread=(step,from)=>{let base=[],more=[];for(let j=0,v=from;j<30;j++){let e=j<step*2?0:(j/step|0)-1;base.push(v);more.push(e);v+=1<<e}return [base,more]}
 const [longs,longMore]=spread(4,3),[fars,farMore]=spread(2,1);longs[28]=258;longMore[28]=0
 const plain=[table([...Array(288)].map((_,j)=>j<144?8:j<256?9:j<280?7:8)),table(Array(30).fill(5))]
 while(!last){
  last=bits(1);let kind=bits(2),codes=plain
  if(!kind){held=left=0;let len=b[at]|b[at+1]<<8;at+=4;out.set(b.subarray(at,at+len),n);at+=len;n+=len;continue}
  if(kind===2){
   let many=bits(5)+257,wide=bits(5)+1,short=bits(4)+4,sizes=Array(19).fill(0),all=[]
   for(let j of [16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15].slice(0,short))sizes[j]=bits(3)
   let key=table(sizes)
   while(all.length<many+wide){let s=next(key);if(s<16)all.push(s);else{let v=s===16?all[all.length-1]:0,k=s===16?bits(2)+3:s===17?bits(3)+3:bits(7)+11;while(k--)all.push(v)}}
   codes=[table(all.slice(0,many)),table(all.slice(many))]
  }
  for(let s,tick=0;(s=next(codes[0]))!==256;){
   if(s<256)out[n++]=s
   else{let len=longs[s-257]+bits(longMore[s-257]),f=next(codes[1]),back=fars[f]+bits(farMore[f]);while(len--){out[n]=out[n-back];n++}}
   if(!(++tick&4095)&&performance.now()-turn>12){await new Promise(r=>setTimeout(r));turn=performance.now()}
  }
 }
 if(n!==size)throw Error('Short file')
 return out
}
async function readOverview(){
 let a=await packed('heights/base.bin',576).catch(()=>packed('heights/base.bin',576))
 let w=576,h=704,soft=Float32Array.from(a),line=new Float32Array(704)
 for(let pass=0;pass<2;pass++){
  for(let y=0;y<h;y++){let o=y*w;line.set(soft.subarray(o,o+w));for(let x=0;x<w;x++){let s=0;for(let k=-3;k<4;k++)s+=line[Math.max(0,Math.min(w-1,x+k))];soft[o+x]=s/7}}
  for(let x=0;x<w;x++){for(let y=0;y<h;y++)line[y]=soft[y*w+x];for(let y=0;y<h;y++){let s=0;for(let k=-3;k<4;k++)s+=line[Math.max(0,Math.min(h-1,y+k))];soft[y*w+x]=s/7}}
 }
 for(let n=0;n<soft.length;n++)soft[n]=Math.tanh((a[n]-soft[n])/170)
 hollows=soft;overview=coarse=a;ground.raise(null)
}
const haul={list:[],busy:new Set(),failed:new Map(),count:0}
function fetchSquares(list){haul.list=list;pump()}
function pump(){
 while(haul.busy.size<6&&haul.list.length){
  let [e,n]=haul.list.shift(),t=steps[e],key=e+':'+n;if(t.full[n]||haul.busy.has(key)||(haul.failed.get(key)||0)>performance.now())continue
  haul.busy.add(key)
  square(t,n).then(()=>{haul.busy.delete(key);thinOut();ground.raise(t,n)},()=>{haul.failed.set(key,performance.now()+8000);haul.busy.delete(key);setTimeout(()=>ground.wake(),8100)}).then(pump)
 }
}
async function square(t,n){
 let a=await packed('heights/'+t.e+'-'+(t.x+n%t.w)+'-'+(t.y+(n/t.w|0))+'.bin',512);if(t.full[n])return
 t.full[n]=a;haul.count++
 if(t.e!==20){let q=t.half[n]=new Float32Array(65536);for(let y=0,k=0;y<512;y+=2)for(let x=0;x<512;x+=2,k++){let p=y*512+x;q[k]=(a[p]+a[p+1]+a[p+512]+a[p+513])/4}}
}
function lateOn(line){
 let t=steps[17],late=new Set()
 for(let [x,y] of line){let X=Math.floor((x/U+ox)*256)-t.x,Y=Math.floor((y/U+oy)*256)-t.y,n=Y*t.w+X;if(X>=0&&Y>=0&&X<t.w&&Y<t.h&&t.has[n]&&!t.full[n])late.add(n)}
 return [...late]
}
const bring=(late,then)=>Promise.all(late.map(n=>square(steps[17],n).then(()=>ground.raise(steps[17],n)))).then(then,()=>{})
function thinOut(){
 let most=compact.matches?64:170;if(haul.count<=most)return
 let all=[];for(let e of [19,20]){let t=steps[e],k=U/2**(e-9);t.full.forEach((a,n)=>{if(a)all.push([t,n,Math.hypot((t.x+n%t.w+.5)*k-U*ox-cam[0],(t.y+(n/t.w|0)+.5)*k-U*oy-cam[1])/k])})}
 all.sort((a,b)=>b[2]-a[2]);for(let [t,n] of all.slice(0,8)){delete t.full[n];delete t.half[n];haul.count--}
}
function look(t,u,v){
 let m=2**t.e,a=u*m-.5,b=v*m-.5,i=Math.floor(a),j=Math.floor(b),X=(i>>9)-t.x,Y=(j>>9)-t.y
 if(X<0||Y<0||X>=t.w||Y>=t.h)return
 let n=Y*t.w+X,q=t.full[n];if(!q)return t.has[n]?undefined:0
 let x=i&511,y=j&511,p=y*512+x;a-=i;b-=j
 if(x<511&&y<511)return (q[p]*(1-a)+q[p+1]*a)*(1-b)+(q[p+512]*(1-a)+q[p+513]*a)*b
 let g=(i,j)=>{let X=(i>>9)-t.x,Y=(j>>9)-t.y,r=X<t.w&&Y<t.h?t.full[Y*t.w+X]:null;return r?r[(j&511)*512+(i&511)]:q[p]}
 return (q[p]*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b
}
function lookWide(a,u,v){
 let x=Math.max(0,Math.min(574.999,u*32768-19328.5)),y=Math.max(0,Math.min(702.999,v*32768-12992.5)),i=x|0,j=y|0,p=j*576+i;x-=i;y-=j
 return (a[p]*(1-x)+a[p+1]*x)*(1-y)+(a[p+576]*(1-x)+a[p+577]*x)*y
}
const free=()=>ground.ready()
const levels={'JRS-PLATFORM':[743,true],'JRS-SILOAM':[644.5],'JRS-BETHESDA':[745.2],'JRS-STRUTHION':[757],'QUM-CISTERN':[-331],'CAE-TRACK':[6.8]},pads=[]
function levelGround(list){
 pads.length=0
 for(let o of list){let l=levels[o.id];if(l)pads.push({o,box:o.box,points:o.points,level:l[0],court:!!l[1]})}
 ground.relevel(pads.map(p=>p.box))
}
function padAt(x,y){for(let p of pads){let b=p.box;if(x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]&&inPoly(x,y,p.points))return p}}
const BANK=.035
function graded(p,x,y,h){
 let b=p.box,m=p.court?0:BANK;if(!(x>b[0]-m&&x<b[2]+m&&y>b[1]-m&&y<b[3]+m))return h
 if(inPoly(x,y,p.points))return p.level
 if(p.court)return h
 let d=m;for(let i=1;i<p.points.length;i++){let [a,c]=p.points[i-1],[u,v]=p.points[i],w=u-a,z=v-c,t=sat(((x-a)*w+(y-c)*z)/(w*w+z*z||1));d=Math.min(d,Math.hypot(x-a-w*t,y-c-z*t))}
 let k=d/m;k=k*k*(3-2*k);return p.level+(h-p.level)*k
}
function elev(x,y){
 if(!free())return plainElev(x,y)
 if(!overview)return 0
 let h=bare(x,y);for(let p of pads)h=graded(p,x,y,h);return h
}
function bare(x,y){
 if(!overview)return 0
 let u=x/U+ox,v=y/U+oy
 return look(steps[20],u,v)??look(steps[19],u,v)??look(steps[17],u,v)??lookWide(overview,u,v)
}
function heightsOf(e,i0,j0,w,h,lack){
 let out=new Float32Array(w*h),m=2**e
 let rough=(i,j)=>{let u=(i+.5)/m,v=(j+.5)/m;return (e>19?look(steps[19],u,v):undefined)??(e>17?look(steps[17],u,v):undefined)??lookWide(overview,u,v)}
 if(e<16){for(let j=0;j<h;j++)for(let i=0;i<w;i++)out[j*w+i]=lookWide(overview,(i0+i+.5)/m,(j0+j+.5)/m);return out}
 let p=e===18?19:e===16?17:e,t=steps[p],store=p===e?t.full:t.half,k=p===e?9:8,side=1<<k
 for(let Y=j0>>k;Y<<k<j0+h;Y++)for(let X=i0>>k;X<<k<i0+w;X++){
  let l=Math.max(i0,X<<k),r=Math.min(i0+w,X+1<<k),a=Math.max(j0,Y<<k),b=Math.min(j0+h,Y+1<<k),inside=X>=t.x&&Y>=t.y&&X<t.x+t.w&&Y<t.y+t.h,n=(Y-t.y)*t.w+X-t.x,q=inside?store[n]:null
  if(q)for(let j=a;j<b;j++){let from=(j-(Y<<k))*side+l-(X<<k);out.set(q.subarray(from,from+r-l),(j-j0)*w+l-i0)}
  else if(!inside||t.has[n]){if(inside)lack.push([p,n]);for(let j=a;j<b;j++)for(let i=l;i<r;i++)out[(j-j0)*w+i-i0]=rough(i,j)}
 }
 return out
}

let slope=0,cosine=1,datum=0,turn=0,tco=1,tsi=0,eye=1,lens=1,tall=0,stand=0
const steepest=1.26,easy=.94
const growth=s=>1.15+1.35*sat(1-Math.log(s/2)/Math.log(300))
function level(x,y,s){let r=Math.min(40,.3*W/s),d=r*.7,v=elev(x,y)*2;for(let [a,b] of [[r,0],[-r,0],[0,r],[0,-r],[d,d],[-d,d],[d,-d],[-d,-d]])v+=elev(x+a,y+b);return v/10}
function tiltAt([x,y,s],want=lean){
 if(want<.004||!overview)return 0
 let [l,t,r,b]=edges(),E=lens/s,grow=growth(s),low=level(x,y,s);l+=.4;t+=.4;r-=.4;b-=.4
 let fits=p=>{
  let sn=Math.sin(p),co=Math.cos(p),ex=x-E*sn*tsi,ey=y+E*sn*tco
  if(p>.5&&(elev(ex,ey)-low)*grow>E*(co*1000-45))return false
  for(let Y of [H/2/lens,-H/2/lens]){
   for(let side of [-1,-.5,0,.5,1])for(let n=0,k=0,deep=0;n<3;n++){
    let fall=co-Y*sn;k=fall>1e-4?Math.min(7,(co+deep/E)/fall):7
    let g=E*(k*(sn+Y*co)-sn),q=side*E*k*W/2/lens,X=x+q*tco+g*tsi,Z=y+q*tsi-g*tco;if(X<l||X>r||Z<t||Z>b)return false
    deep=Math.max(deep,(low-elev(X,Z))*grow/1000);if(!deep)break
   }
  }
  return true
 }
 if(fits(want))return want
 let lo=0,hi=want;for(let n=0;n<9;n++){let m=(lo+hi)/2;if(fits(m))lo=m;else hi=m}
 return lo
}
function stance(){
 if(!free())return
 let [x,y,s]=cam;lens=1.5*Math.max(H,W*.7);eye=lens/s;tco=Math.cos(turn);tsi=Math.sin(turn)
 let p=tiltAt(cam);slope=Math.sin(p);cosine=Math.cos(p);stand=sat(p/.3);tall=stand*growth(s);datum=tall?level(x,y,s):0
}
function from(at,job){
 let kept=[cam,slope,cosine,datum,tco,tsi,eye,lens,tall,stand];cam=at;stance()
 try{return job()}finally{[cam,slope,cosine,datum,tco,tsi,eye,lens,tall,stand]=kept}
}
function viewPoint([a,b],height=0,base){
 if(!free())return plainView(a,b,height)
 let dx=a-cam[0],dy=b-cam[1],g=dx*tsi-dy*tco,h=tall?(((base??elev(a,b))-datum)*tall+height*stand)/1000:0,k=cam[2]*eye/Math.max(eye*.06,eye+g*slope-h*cosine)
 return [W/2+(dx*tco+dy*tsi)*k,H/2-(g*cosine+h*slope)*k]
}
const farness=([a,b])=>free()?1+((a-cam[0])*tsi-(b-cam[1])*tco)*slope/eye:1
function lost([a,b],height=0){
 if(!free()||slope<.35)return false
 let f=farness([a,b]);if(f>3.1||f<.1)return true
 let ex=cam[0]-eye*slope*tsi,ey=cam[1]+eye*slope*tco,ez=eye*cosine*1000,z=(elev(a,b)-datum)*tall+height+10
 for(let t of [.012,.025,.045,.07,.1,.14,.19,.26,.35,.47,.62])if((elev(a+(ex-a)*t,b+(ey-b)*t)-datum)*tall>z+(ez-z)*t+eye*7)return true
 return false
}
function worldPoint(a,b){
 if(!free())return plainWorld(a,b)
 let X=(a-W/2)/lens,Y=(H/2-b)/lens,dg=slope+Y*cosine,dh=Y*slope-cosine,g0=-eye*slope,h0=eye*cosine,[x,y]=cam
 let at=t=>{let u=X*t,g=g0+dg*t;return [x+u*tco+g*tsi,y+u*tsi-g*tco]}
 if(!tall)return at(eye)
 let over=t=>{let [p,q]=at(t);return h0+dh*t-(elev(p,q)-datum)*tall/1000}
 let low=(-431-datum)*tall/1000,high=(3100-datum)*tall/1000,end=dh<-.02?Math.min(eye*7,(low-h0)/dh):eye*7,t0=Math.max(eye*.05,dh<0?(high-h0)/dh:0),n=48,last=t0,t=t0
 for(let k=1;k<=n;k++){t=t0+(end-t0)*(k/n)**1.5;if(over(t)<=0)break;last=t}
 for(let k=0;k<14;k++){let m=(last+t)/2;if(over(m)>0)last=m;else t=m}
 return at(t)
}

const surface=document.createElement('canvas'),brush=surface.getContext('2d',{willReadFrequently:true})
let wide=null,close=null
const smallTiles=new Map(terrain.map(([,z,x,y],i)=>[x*20000+y,i*16384]))
async function plainHeights(name){
 let a=await packed(name+'-packed.bin',name==='fine'?128:1152)
 if(name==='fine')detail=close=a;else coarse=wide=a
 ground.refresh(true);draw()
}
function plainMap(){if(!plainMap.asked){plainMap.asked=true;plainHeights('region').then(()=>plainHeights('fine')).catch(()=>{$('#tilt').title='Elevation unavailable'})}}
function interp(a,i,w,x,y){
 return (a[i]*(1-x)+a[i+1]*x)*(1-y)+(a[i+w]*(1-x)+a[i+w+1]*x)*y
}
function plainElev(x,y){
 let u=(x/U+ox)*512,v=(y/U+oy)*512
 let a=(u-302)*128,b=(v-203)*128
 if(!wide||a<0||b<0||a>=1151||b>=1407)return 0
 let h=interp(wide,(b|0)*1152+(a|0),1152,a%1,b%1)
 if(!close||cam[2]<12)return h
 u*=32;v*=32
 let i=u|0,j=v|0,start=smallTiles.get(i*20000+j)
 if(start===undefined)return h
 let m=Math.min(126.999,(u-i)*128),n=Math.min(126.999,(v-j)*128)
 let edge=1
 if(m<12&&!smallTiles.has((i-1)*20000+j))edge=m/12
 if(m>115&&!smallTiles.has((i+1)*20000+j))edge=Math.min(edge,(127-m)/12)
 if(n<12&&!smallTiles.has(i*20000+j-1))edge=Math.min(edge,n/12)
 if(n>115&&!smallTiles.has(i*20000+j+1))edge=Math.min(edge,(127-n)/12)
 return h+(interp(close,start+(n|0)*128+(m|0),128,m%1,n%1)-h)*edge*sat((cam[2]-12)/40)
}
function plainView(a,b,height){
 let [x,y,s]=cam
 return [(a-x)*s+W/2,H/2+(b-y)*s*cosine-(slope?(elev(a,b)+height-datum)*s*slope/1000:0)]
}
function plainWorld(a,b){
 let [x,y,s]=cam,X=x+(a-W/2)/s,Y=y+(b-H/2)/s/cosine
 if(slope)for(let j=0;j<6;j++)Y=y+((b-H/2)/s+(elev(X,Y)-datum)*slope/1000)/cosine
 return [X,Y]
}
function drape(part=1){
 let full=[W,H,cam]
 if(part<1){W=surface.width;H=Math.ceil(H*part);cam=[cam[0],cam[1],cam[2]*part]}
 try{drapeAt(full)}finally{[W,H,cam]=full;if(slope)datum=elev(cam[0],cam[1])}
}
function drapeAt([wide,high]){
 let [X,Y,s]=cam
 slope=tilted&&wide?.56:0
 cosine=Math.sqrt(1-slope*slope);datum=elev(X,Y)
 if(!slope){c.drawImage(surface,0,0,W,H,0,0,wide,high);return}
 let w=W,h=surface.height,source=new Uint32Array(brush.getImageData(0,0,w,h).data.buffer)
 let result=brush.createImageData(w,H),dest=new Uint32Array(result.data.buffer)
 let step=6,prev=new Float32Array(w),next=new Float32Array(w)
 for(let row=0;row<h+step;row+=step){
  let j=Math.min(h-1,row),y=Y+(j-h/2)/s
  for(let a=0;a<w;a+=step){
   let b=Math.min(w-1,a+step),l=viewPoint([X+(a-W/2)/s,y])[1],r=viewPoint([X+(b-W/2)/s,y])[1]
   for(let x=a;x<=b;x++)next[x]=l+(r-l)*(x-a)/Math.max(1,b-a)
  }
  for(let x=0;x<w;x++){
   let from=row?prev[x]:0,to=next[x],end=j===h-1?H:Math.min(H,Math.ceil(to))
   for(let k=Math.max(0,Math.ceil(from));k<end;k++){
    let t= Math.max(0,Math.min(1,(k-from)/Math.max(.001,to-from)))
    dest[k*w+x]=source[Math.max(0,Math.round(j-(1-t)*Math.min(step,j)))*w+x]
   }
  }
  let temp=prev;prev=next;next=temp
 }
 brush.putImageData(result,0,0);c.drawImage(surface,0,0,W,H,0,0,wide,high)
}
function changeTilt(){
 if(free())return swing(turn,tilted?0:easy)
 tilted=!tilted;$('#tilt').setAttribute('aria-pressed',tilted);draw()
}
function sight(reach=2.6){
 let [x,y,s]=cam;if(!free())return [x-W/2/s,y-H/2/s/cosine,x+W/2/s,y+H/2/s/cosine]
 let xs=[],ys=[];for(let Y of [H/2/lens,-H/2/lens]){let fall=cosine-Y*slope,k=fall>.001?Math.min(reach,cosine/fall):reach,g=eye*(k*(slope+Y*cosine)-slope),u=eye*k*W/2/lens;for(let q of [-u,u]){xs.push(x+q*tco+g*tsi);ys.push(y+q*tsi-g*tco)}}
 return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]
}
function laid([a,b],height,s){
 let e=.012,[x,y]=viewPoint([a,b],height),[p,q]=viewPoint([a+e,b],height),[u,v]=viewPoint([a,b+e],height),k=e*s
 return [(p-x)/k,(q-y)/k,(u-x)/k,(v-y)/k,x,y]
}
function walls(o,s){
 let p=o.properties,t=p.height_est_m
 if(!slope||!t)return
 let a=o.points.map(v=>viewPoint(v)),b=o.points.map(v=>viewPoint(v,t)),area=q=>q.reduce((sum,[x,y],n)=>{let [u,v]=q[(n+1)%q.length];return sum+x*v-u*y},0),way=o.way||(o.way=Math.sign(area(o.points))||1)
 for(let i=1;i<a.length;i++){
  let [x,y]=a[i-1],[u,v]=a[i]
  if(area([a[i-1],a[i],b[i],b[i-1]])*way<=0)continue
  c.fillStyle=(u-x)*(v-y)>0?'#94704b':'#b89a71'
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineTo(...b[i]);c.lineTo(...b[i-1]);c.fill()
 }
}
function streetPlan(xy,s){
 if(!showInfill||s<90)return
 if(!streetPlan.data)streetPlan.data=lanes.map(line=>line.map(([x,y])=>project(y,x)))
 c.save();c.lineJoin=c.lineCap='round';c.beginPath()
 for(let line of streetPlan.data){
 if(Math.abs(line[0][0]-cam[0])>W/s+.95||Math.abs(line[0][1]-cam[1])>H/s+.95)continue
 let [a,b]=xy(line[0]);c.moveTo(a,b)
 for(let n=1;n<line.length;n++){[a,b]=xy(line[n]);c.lineTo(a,b)}
 }
 c.strokeStyle='#78513466';c.lineWidth=Math.max(1,s*.006);c.stroke()
 c.strokeStyle='#e8ca94bd';c.lineWidth=Math.max(.65,s*.004);c.stroke()
 c.restore()
}
function court(o,s){
 if(o.id!=='JRS-PLATFORM'||s<145)return
 let [x,y]=viewPoint(o.centre)
 c.save()
 for(let size of [.974,.924]){
 let loop=new Path2D()
 for(let v of o.points){let [a,b]=viewPoint(v);loop.lineTo(x+(a-x)*size,y+(b-y)*size)}
 loop.closePath()
 c.lineJoin='round';c.strokeStyle='#715334';c.lineWidth=s*.009;c.stroke(loop)
 c.strokeStyle='#f1dbaf';c.lineWidth=s*.006;c.stroke(loop)
 c.setLineDash([s*.0015,s*.004]);c.strokeStyle='#99794e';c.lineWidth=s*.004;c.stroke(loop);c.setLineDash([])
 }
 c.restore()
}
function feather(img){
 if(img.blended)return img.blended
 let tile=document.createElement('canvas'),g=tile.getContext('2d')
 tile.width=img.naturalWidth;tile.height=img.naturalHeight
 g.drawImage(img,0,0);g.globalCompositeOperation='destination-in'
 for(let dir of [0,1]){
 let fade=g.createLinearGradient(0,0,dir?0:tile.width,dir?tile.height:0)
 for(let f of [0,.065,.935,1])fade.addColorStop(f,f===0||f===1?'transparent':'black')
 g.fillStyle=fade;g.fillRect(0,0,tile.width,tile.height)
 }
 return img.blended=tile
}
