// Egypt: elevation from Mapzen Terrain Tiles, water from Natural Earth (public domain).
// Points: Pleiades (CC BY 3.0) and Wikidata (CC0).
const coastRoad=[['Gaza',31.5202095,34.451719],['Raphia',31.290688,34.242503],['Rhinocolura',31.111755,33.796926],['Ostrakine',31.11593,33.430636],['Mount Casius',31.2116,33.0779],['Pelusium',31.042627,32.547105]]
let copticStops=false
function inset(lat,lon){let a=lat*Math.PI/180;return [((lon+180)/360-.5805555555555556)/.0191650390625,((1-Math.asinh(Math.tan(a))/Math.PI)/2-.4024682919996957)/.0198974609375]}
function egyptSvg(big){
 let W=big?760:340,H=Math.round(W*1304/1256),k=big?1.05:1,fs=big?14:11.5,at=(la,lo)=>inset(la,lo).map((v,n)=>v*(n?H:W))
 let text=(x,y,t,o={})=>'<text x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" font-size="'+(o.s||fs)+'" text-anchor="'+(o.a||'start')+'" fill="'+(o.c||'#fffaf0')+'" stroke="'+(o.h||'#23231a')+'" stroke-width="'+(o.w||2.6)+'" stroke-opacity=".85" font-weight="'+(o.b||600)+'"'+(o.i?' font-style="italic"':'')+'>'+t+'</text>'
 let spotAt=(id,name,la,lo,kind,side='r',d=[0,0])=>{
  let [x,y]=at(la,lo),r=4.4*k,shape=kind==='context'?'<rect x="'+(x-r)+'" y="'+(y-r)+'" width="'+2*r+'" height="'+2*r+'" fill="#e8e8df" stroke="#33382f" stroke-width="1.6"/>':kind==='tradition'?'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fff8e3" stroke="#4d5f2a" stroke-width="1.8"/><circle cx="'+x+'" cy="'+y+'" r="1.6" fill="#4d5f2a"/>':'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#135450" stroke="#fff8d9" stroke-width="1.8"/>'
  let lx=x+d[0]*k*(big?1.5:1)+(side==='r'?7:-7),ly=y+d[1]*k*(big?1.5:1)+4,line=d[0]||d[1]?'<path d="M'+x+' '+y+'L'+(lx+(side==='r'?-3:3))+' '+(ly-4)+'" stroke="#fff3cf" stroke-width="1.3"/>':''
  return '<g'+(id?' class=spot onclick="'+(siteById.has(id)?'openSite':'city')+'(\''+id+'\')"':'')+'>'+line+shape+text(lx,ly,name,{a:side==='r'?'start':'end'})+(id?'<rect x="'+(Math.min(x,side==='r'?x:lx-name.length*fs*.56)-9)+'" y="'+(Math.min(y,ly)-15)+'" width="'+(Math.abs(lx-x)+name.length*fs*.56+18)+'" height="'+(Math.abs(ly-4-y)+28)+'" style="fill:transparent;stroke:none"/>':'')+'</g>'
 }
 let [gx,gy]=at(31.5202095,34.451719),road='M'+coastRoad.map(([,a,b])=>at(a,b).map(v=>v.toFixed(1)).join(' ')).join('L'),mid=at(31.1,33.95),tail=at(30.62,32.0),from=at(31.0,32.5)
 return '<svg viewBox="0 0 '+W+' '+H+'" role=img aria-label="Map from Judea to Egypt. '+(copticStops?'Traditional stops are shown.':'Traditional stops are hidden.')+'"><image href="./egypt.webp" width="'+W+'" height="'+H+'" preserveAspectRatio="none"/>'
 +text(...at(32.35,32.0),'Mediterranean Sea',{i:1,b:400,s:fs+1,a:'middle'})+text(...at(28.55,33.85),'Sinai',{i:1,b:400,s:fs+2,a:'middle'})+(big?text(...at(28.3,33.05),'Gulf of Suez',{i:1,b:400,a:'middle',s:12}):'')
 +text(...at(28.75,30.5),'EGYPT',{s:big?30:19,a:'middle',c:'#ffe9ae',b:700})+text(...at(28.75,30.5).map((v,n)=>v+(n?(big?20:15):0)),'the only name in Matthew',{a:'middle',c:'#ffe9ae',i:1,b:400})
 +'<path d="'+road+'" fill="none" stroke="#33200e" stroke-width="'+4.4*k+'" stroke-dasharray="9 6" stroke-opacity=".8"/><path d="'+road+'" fill="none" stroke="#ffda86" stroke-width="'+2.3*k+'" stroke-dasharray="9 6"/>'
 +text(mid[0],mid[1]+(big?26:20),'Coast road',{a:'middle',i:1,c:'#ffe9b4'})+text(mid[0],mid[1]+(big?44:33),big?'historical corridor, unnamed in Matthew':'unnamed in Matthew',{a:'middle',i:1,b:400,c:'#ffe9b4',s:big?13:11})
 +spotAt('Bethlehem','Bethlehem',31.70428,35.20584,'gospel',big?'r':'l',big?[0,0]:[-4,-13])+spotAt('Nazareth','Nazareth',32.70245,35.29718,'gospel','l')+spotAt('','Gaza',31.5202095,34.451719,'context','l',[-3,-7])
 +spotAt('pelusium','Pelusium',31.042627,32.547105,'context','l',big?[-5,-13]:[-2,-26])
 +spotAt('alexandria',big?'Alexandria · context only':'Alexandria',31.201435,29.909773,'context','r',[0,-10])
 +(big?coastRoad.slice(1,5).map(([n,a,b],j)=>spotAt('',n,a,b,'context',['r','r','l','l'][j],[[2,8],[-2,-22],[8,-32],[-6,-16]][j])).join(''):'')
 +(copticStops?spotAt('bubastis','Tell Basta',30.572382,31.511085,'tradition','r')+spotAt('matariyya',big?'El-Matariyya · Virgin’s Tree':'Virgin’s Tree',30.12057,31.30912,'tradition','r',[14,-3])+spotAt('abuserga',big?'Abu Serga · Old Cairo':'Abu Serga',30.00625,31.230639,'tradition','r',[14,13])+spotAt('natrun','Wadi el-Natrun',30.319056,30.359847,'tradition',big?'l':'r',big?[0,0]:[-34,15])+spotAt('muharraq','Deir el-Muharraq',27.3853,30.7792,'tradition','r'):'')
 +'</svg>'
}
const tradOn=()=>copticStops&&picked.kinds.has('tradition')
function egyptFigure(big){
 let was=copticStops;copticStops=tradOn();let art=egyptSvg(big);copticStops=was
 return '<figure class="fig egypt'+(big?' big':'')+'">'+(big?'<div class=figure>'+art+'</div>':art)+'<div class=actions><button aria-pressed='+tradOn()+' onclick="toggleCoptic(this)">Traditional stops · '+(tradOn()?'On':'Off')+'</button>'+(big?'':'<button onclick="egyptLarge()">Open large</button>')+'</div><figcaption>Matthew names only Egypt. The dashes are the coast road that armies and travelers used, not a known road of the family. '+(tradOn()?'Rings are stops in later Coptic tradition. ':'')+'Squares are historical context.</figcaption>'
 +(big?'<p class=sub>Points: Pleiades, CC BY 3.0, and Wikidata, CC0. The coast and the Nile are drawn as they are today.</p>'+['egypt','pelusium',...(tradOn()?['bubastis','matariyya','abuserga','natrun','muharraq']:[]),'alexandria','return'].map(id=>siteRow(siteAt(id).site)).join(''):'')+'</figure>'
}
function toggleCoptic(b){
 copticStops=!tradOn();if(copticStops&&!picked.kinds.has('tradition')){picked.kinds.add('tradition');syncFilter();draw()}
 let inside=dlg.open&&dlg.contains(b)
 for(let f of document.querySelectorAll('.fig.egypt')){let el=document.createElement('div');el.innerHTML=egyptFigure(f.classList.contains('big'));f.replaceWith(el.firstChild)}
 $((inside?'dialog':'aside')+' .fig.egypt .actions button')?.focus({preventScroll:true});say('Traditional stops '+(copticStops?'shown':'hidden'))
}
function egyptLarge(){show('The way to Egypt','<p class=sub>Matthew 2:13–23 · after the birth of Jesus</p>'+egyptFigure(true));dlg.className='wide';let b=$('dialog .figure');b.scrollLeft=(b.scrollWidth-b.clientWidth)*.55}
function palacesFigure(){
 let box=(n,x,y,w,h,fill,inner='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="#5b4124" stroke-width="1.5"/>'+inner+num(n,x+w/2,y+h/2)
 let num=(n,x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="8.5" fill="#fffaf0" stroke="#5b4124"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2b2414">'+n+'</text>'
 let note=(x,y,t,a='start')=>'<text x="'+x+'" y="'+y+'" font-size="12" text-anchor="'+a+'" fill="#2b2414" font-style="italic">'+t+'</text>'
 return '<figure class=fig><svg viewBox="0 0 340 262" role=img aria-label="Sizes of the palace buildings at Jericho, to scale. Their arrangement is schematic."><rect width="340" height="262" fill="#dfcba0"/><path d="M0 132C70 118 120 146 190 133S300 122 340 134V152C300 142 250 154 190 152S80 140 0 151Z" fill="#b99f6d"/>'
 +note(8,126,'Wadi Qelt')+note(332,18,'North bank','end')+note(332,254,'South bank','end')
 +box(1,18,188,87,46,'#efe0ba','<rect x="42" y="199" width="39" height="24" fill="#cdb98c"/>')
 +box(2,206,42,32,18,'#6fa3a0')+box(3,248,34,34,28,'#d5c28d')
 +box(4,72,72,29,19,'#f4e7c5')+'<circle cx="128" cy="82" r="4" fill="#f4e7c5" stroke="#5b4124" stroke-width="1.5"/>'+num(5,146,82)
 +box(6,118,166,113.67,37.27,'#a9b06d')+box(7,241,166,90,40,'#6fa3a0')
 +'<rect x="211" y="209" width="20.5" height="19.5" fill="#efe0ba" stroke="#5b4124" stroke-width="1.5"/><circle cx="221.2" cy="218.8" r="7.8" fill="#dfcba0" stroke="#5b4124"/>'+num(8,199,219)
 +'<path d="M18 22H68M18 18V26M68 18V26" stroke="#2b2414" stroke-width="1.6" fill="none"/>'+note(74,26,'50 m')
 +'</svg><figcaption><b>Sizes to scale. Positions, gaps and directions are schematic.</b><ol><li>First palace, about 87 by 46 m</li><li>Second palace, pool 32 by 18 m</li><li>Second palace, northern court 34 by 28 m</li><li>Third palace, great hall 29 by 19 m</li><li>Round sweating room of the baths, 8 m across</li><li>Sunken garden, about 114 by 37 m</li><li>Great pool, 90 by 40 m. On the ground it is turned by about 30°</li><li>Mound with a round hall, about 15 to 16 m across, above the east end of the garden</li></ol>Measured sizes: the excavations of Ehud Netzer, as published in the sources named on this card. The third palace stood on both banks, joined by a bridge.</figcaption></figure>'
}
const figureFor=s=>s.fig==='egypt'?(s.l==='tradition'&&(copticStops=true),egyptFigure()):s.fig==='palaces'?palacesFigure():''
function dashes(line,text,at){
 path(viewPoint,line,'#3a2410c0',5.4,[10,7]);path(viewPoint,line,'#ffda86',2.7,[10,7])
 let [x,y]=viewPoint(at);c.font='italic 600 13px Georgia';let half=c.measureText(text).width/2+8;if(x>0&&x<W+half&&y>0&&y<H)label(text,Math.max(half,Math.min(W-half,x)),y,c.font,'#ffe9b4')
}
function drawCorridor(s){if(s<14)dashes(coastRoad.map(([,a,b])=>project(a,b)),compact.matches?'Coast road · unnamed in Matthew':'Coast road · historical corridor, unnamed in Matthew',project(31.42,33.55))}
function drawWays(s){
 if(s>30)return
 let way=k=>roads.find(r=>r[0]===k).line,naz=pt('Nazareth'),beth=pt('Bethlehem'),ridge=way('ridge'),valley=way('valley')
 dashes([naz,project(32.55,35.27),...[...ridge].reverse().filter(p=>p[1]<beth[1]),beth],'over the hills',project(32.42,35.02))
 dashes([naz,project(32.6,35.47),...[...valley].reverse().filter(p=>p[1]>latY(32.55)),pt('Jericho'),...[...way('ascent')].reverse().filter(p=>p[0]<pt('Jericho')[0]),beth],'by the Jordan valley',project(32.2,35.78))
}
