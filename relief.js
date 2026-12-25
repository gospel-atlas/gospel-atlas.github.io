let tilted=true,coarse,detail
const surface=document.createElement('canvas'),brush=surface.getContext('2d',{willReadFrequently:true})
const smallTiles=new Map(terrain.map(([,z,x,y],i)=>[x*20000+y,i*16384]))
async function readHeights(name){
 const a=await packed(name).catch(()=>plainHeights(name))
 if(name==='fine')detail=a;else coarse=a
 ground.refresh(true)
 draw()
}
async function plainHeights(name){
 const res=await fetch(name+'.bin')
 if(!res.ok)throw Error(name)
 return new Int16Array(await res.arrayBuffer())
}
async function packed(name){
 const res=await fetch(name+'-packed.bin')
 if(!res.ok)throw Error(name)
 const b=await gunzip(new Uint8Array(await res.arrayBuffer())),n=b.length/2,w=name==='fine'?128:1152,a=new Int16Array(n)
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
function interp(a,i,w,x,y){
 return (a[i]*(1-x)+a[i+1]*x)*(1-y)+(a[i+w]*(1-x)+a[i+w+1]*x)*y
}
function elev(x,y){
 let u=(x/U+ox)*512,v=(y/U+oy)*512
 let a=(u-302)*128,b=(v-203)*128
 if(!coarse||a<0||b<0||a>=1151||b>=1407)return 0
 let h=interp(coarse,(b|0)*1152+(a|0),1152,a%1,b%1)
 if(!detail||cam[2]<12)return h
 u*=32;v*=32
 let i=u|0,j=v|0,start=smallTiles.get(i*20000+j)
 if(start===undefined)return h
 let m=Math.min(126.999,(u-i)*128),n=Math.min(126.999,(v-j)*128)
 let edge=1
 if(m<12&&!smallTiles.has((i-1)*20000+j))edge=m/12
 if(m>115&&!smallTiles.has((i+1)*20000+j))edge=Math.min(edge,(127-m)/12)
 if(n<12&&!smallTiles.has(i*20000+j-1))edge=Math.min(edge,n/12)
 if(n>115&&!smallTiles.has(i*20000+j+1))edge=Math.min(edge,(127-n)/12)
 return h+(interp(detail,start+(n|0)*128+(m|0),128,m%1,n%1)-h)*edge*sat((cam[2]-12)/40)
}
let slope=0,cosine=1,datum=0
function viewPoint([a,b],height=0){
 let [x,y,s]=cam
 return [(a-x)*s+W/2,H/2+(b-y)*s*cosine-(slope?(elev(a,b)+height-datum)*s*slope/1000:0)]
}
function worldPoint(a,b){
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
 slope=tilted&&coarse?.56:0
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
 tilted=!tilted
 $('#tilt').setAttribute('aria-pressed',tilted)
 if(!ground.ready())return draw()
 let from=lean,to=tilted?.56:0,began=performance.now(),turn=tilted
 if(calm.matches){lean=to;return draw()}
 requestAnimationFrame(function step(t){
  if(turn!==tilted)return
  let u=Math.min(1,Math.max(0,t-began)/380);u=u*u*(3-2*u)
  lean=from+(to-from)*u;stir();draw();if(u<1)requestAnimationFrame(step)
 })
}
function walls(o,s){
 let p=o.properties,t=p.height_est_m
 if(!slope||!t)return
 let a=o.points.map(v=>viewPoint(v)),b=o.points.map(v=>viewPoint(v,t))
 for(let i=1;i<a.length;i++){
  let [x,y]=a[i-1],[u,v]=a[i]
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
