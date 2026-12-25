const $=s=>document.querySelector(s),dlg=$('dialog'),cv=$('canvas');let c=cv.getContext('2d'),nameOf=k=>names[k]||k,pt=k=>places[k],len=([x,y],[a,b])=>Math.hypot(x-a,y-b)
let i=1,ver=0,timer,cam=[25,131,3],target=cam,W,H,hits=[],frame,route=[],dist=0
const rad=Math.PI/180,U=40075.017*Math.cos(32*rad),ox=215/360,oy=.5-Math.asinh(Math.tan(33.45*rad))/(2*Math.PI)
function project(a,b){return [(b-35)*U/360,(.5-Math.asinh(Math.tan(a*rad))/(2*Math.PI)-oy)*U]}
let chosen=null,only=false,drag=null,selected=null
Object.assign(names,{Market:'Temple market',Fields:'Shepherds’ fields',Bethesda:'Pool of Bethesda',Siloam:'Pool of Siloam',Decapolis:'Kursi',Philippi:'Caesarea Philippi'})
for(let k in gps)places[k]=project(...gps[k])
const keys=['Jerusalem','Capernaum','Nazareth','Bethlehem','Cana','Jericho','Caesarea','Samaria','Well','Nain','Philippi','Tyre','Sidon','Jordan','Qumran','Bethany','Olivet','Siloam','Bethesda','Temple','Market','Golgotha','Gethsemane','Fields','Magdala','Tiberias','Chorazin','Bethsaida','Galilee','Gennesaret','Decapolis','Tabgha']
