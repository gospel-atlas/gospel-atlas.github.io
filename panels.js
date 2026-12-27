// Mapped outlines: © OpenStreetMap contributors (ODbL 1.0).
const folds={side:'noside',foot:'nofoot',clean:'clean'}
const session={get(k){try{return sessionStorage.getItem('atlas.'+k)==='1'}catch(e){return false}},set(k,v){try{sessionStorage.setItem('atlas.'+k,v?1:0)}catch(e){}}}
function setFold(k,off){body.classList.toggle(folds[k],off);session.set(k,off);syncPanels()}
function foldPanel(k,open){
 let off=open===undefined?!body.classList.contains(folds[k]):!open,box=k==='side'?aside:foot,inside=box.contains(document.activeElement)
 setFold(k,off)
 if(off&&inside)$(k==='side'?'#foldSide':'#foldFoot').focus()
 if(!off&&k==='side'&&open){let h=$('aside h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
 say((k==='side'?'Reading panel ':'Journey bar ')+(off?'hidden':'shown'))
}
function cleanMap(on=!(compact.matches?ui.state==='bare':body.classList.contains('clean'))){
 if(compact.matches){ui.set(on?'bare':'peek');session.set('bare',on);if(on)$('#bring').focus({preventScroll:true})}
 else{setFold('clean',on);(on?$('#bring'):$('#cleanOn')).focus({preventScroll:true})}
 say(on?'Map controls hidden':'Map controls shown');draw()
}
function toggleWonders(){only=!only;$('#wonder').classList.toggle('primary',only);syncLayers();draw();say(only?'Wonders are marked in gold':'Wonders are hidden')}
function toggleLayer(k){
 if(k==='sites'){showSites=!showSites;lent=false;if(!showSites&&selected?.site)city(selected.site.p)}
 else showLand=showRoads=!showLand
 syncLayers();ground.refresh();draw()
}
syncFilter()
function syncLayers(){
 let on={sites:showSites,land:showLand,homes:showInfill}
 for(let b of document.querySelectorAll('[data-layer]'))b.setAttribute('aria-pressed',on[b.dataset.layer])
 let word=(only?'Hide':'Show')+' wonders';if(!$('#wonder').textContent.endsWith(word)){$('#wonder').textContent='✦ '+word;$('#wonder').title=only?'Take the gold marks away':'Mark the places of Gospel wonders in gold'}$('#wonder2').textContent=word;$('#wonder2').classList.toggle('on',only);document.body.classList.toggle('golden',only)
 layerState();document.getElementById('lsites')?.setAttribute('aria-checked',showSites);document.getElementById('lland')?.setAttribute('aria-checked',showLand)
}
new MutationObserver(syncLayers).observe($('#infill'),{childList:true,attributes:true});new MutationObserver(syncLayers).observe($('#wonder'),{attributes:true})
function syncPanels(){
 let wide=!compact.matches,off=k=>body.classList.contains(folds[k])
 body.classList.toggle('wide',wide)
 let side=$('#foldSide'),bar=$('#foldFoot'),put=(b,name,hidden,key)=>{let t=(hidden?'Show ':'Hide ')+name;b.setAttribute('aria-expanded',!hidden);b.setAttribute('aria-label',t);b.title=t+'  ('+key+')'}
 put(side,'the reading panel',off('side'),'B');put(bar,'the journey bar',off('foot'),'J')
 let mini=$('#mini'),title=$('aside h1')?.textContent
 mini.classList.toggle('on',wide&&off('side')&&!off('clean')&&!!title)
 mini.querySelector('b').textContent=title||''
 mini.querySelector('span').textContent=selected?.site?surety[selected.site.c][0]:selected?'Building record':chosen?surety[cards[chosen].c][0]:'Step '+(i+1)+' of '+events.length+' · '+whereOf(i)
}
new MutationObserver(syncPanels).observe(aside,{childList:true})
compact.addEventListener('change',syncPanels)
for(let k in folds)if(session.get(k))body.classList.add(folds[k])
syncPanels();syncLayers();if(compact.matches&&session.get('bare'))ui.set('bare')
{let original=document.onkeydown;document.onkeydown=e=>{
 let key=e.key.length===1?e.key.toLowerCase():e.key,typing=e.target.matches?.('input:not([type=range]),textarea,select')
 if(!dlg.open&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing){
  if(key==='m'){e.preventDefault();return cleanMap()}
  if(key==='f'){e.preventDefault();return filterPanel()}
  if(!compact.matches&&(key==='b'||key==='j')){e.preventDefault();return foldPanel(key==='b'?'side':'foot')}
  if(key==='Escape'&&!compact.matches&&body.classList.contains('clean')){e.preventDefault();return cleanMap(false)}
 }
 return original(e)
}}
document.addEventListener('transitionend',e=>{if(compact.matches&&e.propertyName==='transform'&&(e.target===drawer||e.target.matches?.('.float,#finder,#layers')))draw()})



const refChips=list=>list.map(r=>passages[r]?'<button class=chip onclick="readExtra(\''+r+'\')">'+r+'</button>':'<span>'+r+'</span>').join('')
const stepRange=e=>Array.from({length:e[3]-e[2]+1},(_,n)=>e[2]+n)
async function copyLink(button,hash,what){
 let text=location.origin+location.pathname+hash,done=false,was=button.textContent
 try{await navigator.clipboard.writeText(text);done=true}catch(e){
  let box=document.createElement('textarea'),at=document.activeElement;box.value=text;box.className='sr';box.readOnly=true;(dlg.open?dlg:document.body).append(box);box.select()
  try{done=document.execCommand('copy')}catch(_){}
  box.remove();at?.focus?.({preventScroll:true})
 }
 clearTimeout(button.timer);button.textContent=done?'Link copied ✓':'Could not copy';button.classList.toggle('done',done)
 say(done?'Link to '+what+' copied':'Could not copy the link')
 button.timer=setTimeout(()=>{button.textContent=button.dataset.label||was;button.classList.remove('done')},1800)
}

const eras=[
['Birth and Egypt','Birth and Egypt',0,9,'c. 7–4 BCE'],
['Hidden years','Hidden',10,12,'One scene at age twelve · c. 7–9 CE'],
['John and the early ministry','Early ministry',13,19,'c. 27–30 CE'],
['Galilee ministry','Galilee',20,32,'c. 28–32 CE'],
['Judea and Perea','Judea · Perea',33,36,'c. 29–33 CE'],
['Passion week','Passion week',37,50,'Passover season · 30 or 33 CE'],
['Resurrection and ascension','Resurrection',51,57,'Spring · 30 or 33 CE']]
const eraOf=n=>eras.findIndex(e=>n>=e[2]&&n<=e[3])
const feasts=[
{k:'P',n:'Passover',s:'Spring',at:11,ref:'Luke 2:41-42',x:'His parents went up to Jerusalem every year for this feast. At twelve Jesus goes with them.'},
{k:'P',n:'Passover',s:'Spring',at:17,ref:'John 2:13',x:'The Passover is at hand, and Jesus goes up from Galilee to Jerusalem.'},
{k:'F',n:'A feast, not named',s:'',pos:19.5,pin:'Bethesda',ref:'John 5:1',x:'John writes only, “there was a feast of the Jews; and Jesus went up to Jerusalem”. He does not say which feast. The healing at Bethesda follows.'},
{k:'P',n:'Passover, spent in Galilee',s:'Spring',pos:26.5,pin:'Tabgha',ref:'John 6:4',x:'The Passover is near when the crowd is fed by the lake. John tells of no journey to Jerusalem for it.'},
{k:'T',n:'Tabernacles (Sukkot)',s:'Autumn',at:33,ref:'John 7:2; 7:10; 7:37',x:'Jesus goes up to the feast, not openly, and teaches in the Temple. The healing at Siloam follows in John 9, with no new date.'},
{k:'D',n:'Dedication (Hanukkah)',s:'Winter',pos:33.5,site:'portico',ref:'John 10:22-23',x:'John writes, “it was at Jerusalem the feast of the dedication, and it was winter”. Jesus walks in Solomon’s porch.'},
{k:'P',n:'Passover, drawing near',s:'Spring',at:35,ref:'John 11:55',x:'Many go up from the country before the feast to purify themselves. Jesus is at Ephraim, near the wilderness.'},
{k:'U',n:'Passover and Unleavened Bread',s:'Spring',at:44,ref:'Mark 14:1; 14:12; Luke 22:1; John 12:1; 13:1',x:'The last week is set by this feast. Six days before it Jesus comes to Bethany. Matthew, Mark and Luke present the supper as the Passover meal. In John 18:28 the authorities have still to eat it.'},
{k:'W',n:'Pentecost (Shavuot)',s:'Late spring',at:57,ref:'Acts 1:3; 2:1',x:'Acts counts forty days of appearances before the ascension. Then, “when the day of Pentecost was fully come”, the disciples are together in Jerusalem. The journey of this atlas ends just before that day.'}]
const feastWhen=[
['Passover','The 14th day of the first month, at evening (Leviticus 23:5). Spring.'],
['Unleavened Bread','Seven days from the 15th of the same month (Leviticus 23:6). Luke 22:1 says it “is called the Passover”.'],
['Pentecost (Shavuot, the feast of weeks)','Fifty days are counted from the sheaf offering (Leviticus 23:15-16). Late spring.'],
['Tabernacles (Sukkot)','Seven days from the 15th of the seventh month, when the fruit of the land is gathered in (Leviticus 23:34, 39). Autumn.'],
['Dedication (Hanukkah)','Eight days from the 25th of the ninth month, kept since the altar was dedicated anew (1 Maccabees 4:52-59). John 10:22 says it was winter. Josephus says it was called Lights (Antiquities 12.325).']]
const feastLinks=[['Leviticus 23 · King James Version','https://ebible.org/KJV/LEV23.htm'],['Deuteronomy 16 · King James Version','https://ebible.org/KJV/DEU16.htm'],['1 Maccabees 4 · King James Version with Apocrypha','https://ebible.org/KJV/1MA04.htm'],['Antiquities 12.325 · Josephus, Whiston translation','https://lexundria.com/j_aj/12.325/wst']]
const weekDays=[
['Six days before the Passover','John 12:1',[37]],
['Entry day','Traditionally Sunday',[38,39,40]],
['Next day','Traditionally Monday',[41]],
['Following day','Traditionally Tuesday',[42,43]],
['Between','No scene is placed here',[]],
['Evening of the supper','Traditionally Thursday',[44,45]],
['Day of the crucifixion','Friday · Preparation day',[46,47,48,49]],
['Sabbath','Saturday',[50]],
['First day of the week','Sunday',[51,52,53]]]
const feastsAt=n=>feasts.filter(f=>f.at===n)
function tlBuild(){
 let el=$('#strip');if(!el)return
 if(tour.on){
  let t=tourOf(tour.id);el.dataset.mode='tour:'+t.id;el.className='stops'
  el.innerHTML=t.stops.map((s,n)=>'<button class=seg style="flex:1 1 0" aria-label="Stop '+(n+1)+': '+tourStop(t,n).title+'" title="'+tourStop(t,n).title+'" onclick="tourGo(\''+t.id+'\','+n+')"><span>'+(n+1)+'</span></button>').join('')
  return
 }
 el.dataset.mode='journey';el.className=''
 el.innerHTML=eras.map((e,n)=>'<button class=seg style="flex:'+(e[3]-e[2]+1)+' 1 0" title="'+e[0]+' · '+e[4]+'" aria-label="'+e[0]+', '+(e[3]-e[2]+1)+' steps" onclick="tlEra('+n+')"><span>'+e[1]+'</span></button>').join('')
 +'<div class=ticks aria-hidden=true>'+events.map(()=>'<i></i>').join('')+'</div>'
 +feasts.map((f,j)=>'<button tabindex=-1 class="fm f'+f.k+'" style="left:'+(((f.pos??f.at)+.5)/events.length*100).toFixed(2)+'%" title="'+f.n+' · '+f.ref+'" aria-label="'+f.n+', '+f.ref+'" onclick="feastGo('+j+')"></button>').join('')
}
function tlSync(){
 let el=$('#strip');if(!el)return
 let mode=tour.on?'tour:'+tour.id:'journey';if(el.dataset.mode!==mode)tlBuild()
 let segs=el.querySelectorAll('.seg'),open=$('#tlOpen .tlp')
 if(tour.on){
  segs.forEach((b,n)=>{b.classList.toggle('on',n===tour.at);b.classList.toggle('past',n<tour.at);b.setAttribute('aria-current',n===tour.at)})
  open.textContent=tourOf(tour.id).n;$('#tlDates').textContent='Short tour · '+tourOf(tour.id).stops.length+' stops';$('#tlFeast').textContent='The journey waits at step '+(i+1)
 }else{
  let cur=eraOf(i)
  segs.forEach((b,n)=>{let told=stepRange(eras[n]).some(stepIn);b.classList.toggle('on',n===cur);b.classList.toggle('off',!told);b.disabled=!told;b.setAttribute('aria-current',n===cur)})
  el.querySelectorAll('.ticks i').forEach((t,n)=>{t.className=(stepIn(n)?'':'off')+(n===i?' now':'')})
  let f=feastsAt(i)[0];open.textContent=eras[cur][0]
  $('#tlDates').textContent=eras[cur][0]+' · '+eras[cur][4];$('#tlFeast').textContent=f?'◆ '+f.n+' · '+f.ref:'◆ marks a feast'
 }
 let box=$('#tl');if(box&&!box.hidden){let inside=box.contains(document.activeElement),top=box.scrollTop;box.innerHTML=tlHtml();box.scrollTop=top;if(inside)(box.querySelector('.day button.on')||box.querySelector('.entry.on'))?.focus({preventScroll:true});tlDay(box)}
}
function tlHtml(){
 let cur=eraOf(i),g=picked.gospels.size>0
 let macro='<section class=tlmacro><h3>Life stages</h3>'+eras.map((e,n)=>{let list=stepRange(e),k=list.filter(stepIn).length;return '<button class="entry'+(n===cur?' on':'')+'" '+(k?'':'disabled ')+'onclick="tlEra('+n+')">'+e[0]+'<span>'+e[4]+' · '+(g?k+' of '+list.length+' steps in '+gospelPicked():list.length+' steps')+'</span></button>'}).join('')
 +'<p class="sub order"><b>Years are estimates.</b> The birth is usually put about 6 to 4 BCE, before Herod’s death, and Luke’s census raises a difficulty. For the crucifixion two Fridays are most often proposed, 7 April 30 and 3 April 33. The atlas shows both and chooses neither.</p><button class=text onclick="dateInfo()">How these dates are estimated ↗</button> <button class="copy tlcopy" data-label="Copy link to this step" onclick="copyLink(this,\'#step=\'+(i+1),\'step \'+(i+1))">Copy link to this step</button></section>'
 let week='<section class=tlweek><h3>Passion week, day by day</h3><div class=days>'+weekDays.map(([d,sub,list])=>'<div class="day'+(list.includes(i)?' on':'')+(list.length?'':' gap')+'"><b>'+d+'</b><small>'+sub+'</small>'+list.map(n=>'<button class="'+(n===i?'on':'')+(stepIn(n)?'':' off')+'" '+(n===i?'aria-current=step ':'')+'onclick="go('+n+')">'+events[n][2]+'</button>').join('')+(list.length?'':'<span>Mark 14:1 counts two days to the feast. The atlas adds no day of its own here.</span>')+'</div>').join('')+'</div>'
 +'<p class="sub order"><b>The Gospels differ.</b> Matthew, Mark and Luke present the supper as the Passover meal. In John 18:28 the authorities have still to eat it. The days here are relative, so both counts stay readable. The Friday is '+dateOf(48)+'.</p>'+entry(9)+'</section>'
 let fl='<section class=tlfeasts><h3>Feasts and seasons</h3><p class=sub>Deuteronomy 16:16 names three feasts for going up to the place of worship: Unleavened Bread, Weeks and Tabernacles. In John, Jesus goes up to Jerusalem for one feast after another. That is why the story keeps moving between Galilee, Samaria and Judea.</p>'
 +feasts.map((f,j)=>'<button class="feast'+(f.at===i?' on':'')+'" onclick="feastGo('+j+')"><i class="fm f'+f.k+'" aria-hidden=true></i><b>'+f.n+'</b><small>'+(f.s?f.s+' · ':'')+f.ref+' · '+(f.at!==undefined?'Step '+(f.at+1)+', '+events[f.at][2]:f.site?siteOf(f.site).n:nameOf(f.pin))+'</small><span>'+f.x+'</span></button>').join('')
 +'<details class=more><summary>When each feast falls<small>Five feasts</small></summary><dl class=tfacts>'+feastWhen.map(([t,d])=>'<dt>'+t+'</dt><dd>'+d+'</dd>').join('')+'</dl><p class=sub>The season words are the usual reading of those calendar days.</p><span class=links>'+feastLinks.map(u=>outLink(...u)).join('')+'</span></details></section>'
 return '<div class=tlgrid>'+macro+week+fl+'</div>'
}
const tlDay=box=>{let d=box.querySelector('.day.on');if(d)d.parentNode.scrollLeft=d.offsetLeft-d.parentNode.offsetLeft-70}
function tlEra(n){let s=stepRange(eras[n]).find(stepIn);if(s!==undefined)go(s)}
function feastGo(j){let f=feasts[j];if(dlg.open)dlg.close();if(f.at!==undefined)go(f.at);else if(f.site)openSite(f.site);else city(f.pin)}
function timelineToggle(open){
 if(compact.matches){show('Timeline and feasts',tlHtml());dlg.className='timeline';tlDay(dlg);return}
 let on=open===undefined?!body.classList.contains('tlopen'):open,box=$('#tl')
 if(on&&body.classList.contains('nofoot'))setFold('foot',false)
 body.classList.toggle('tlopen',on);box.hidden=!on;box.innerHTML=on?tlHtml():'';if(on)tlDay(box);$('#tlOpen').setAttribute('aria-expanded',on);session.set('tl',on)
 say(on?'Timeline and feasts shown':'Timeline closed')
}

const tripLinks={casson:['Speed under Sail of Ancient Ships · L. Casson, TAPA 82 (1951)','https://penelope.uchicago.edu/Thayer/E/Journals/TAPA/82/Speed_under_Sail_of_Ancient_Ships*.html'],boat:['Ancient Seafaring and the Jesus Boat · S. Wachsmann, reprint','https://jesusboat.com/jesusboat-archive/ancient-seafaring-and-the-jesus-boat'],heat:['Climatic variability across the Palestinian territory · ARIJ report, 2012 (PDF)','https://www.arij.org/wp-content/uploads/2014/01/Climate-change-analysis-_PDF.pdf'],rain:['Rain · Encyclopaedia Judaica, at Jewish Virtual Library','https://www.jewishvirtuallibrary.org/rain'],itinere:['Itiner-e static version 2024, v1.3 · Zenodo','https://zenodo.org/records/17122148'],paper:['Itiner-e: a high-resolution dataset of roads of the Roman Empire · Scientific Data 12, 1731 (2025)','https://pmc.ncbi.nlm.nih.gov/articles/PMC12592351'],awmc:['AWMC geodata · Ancient World Mapping Center','https://github.com/AWMC/geodata']}
const tripNum=n=>(n<0?'−':'')+Math.abs(Math.round(n)).toLocaleString('en-US'),tripFeet=m=>tripNum(m*3.28084)+' ft'
const tripKm=km=>km<5?km.toFixed(1):String(Math.round(km)),tripHours=h=>h<1?Math.max(5,Math.round(h*12)*5)+' min':h<10?(Math.round(h*2)/2)+' h':Math.round(h)+' h'
const roadNote=()=>'Roman roads: the Itiner-e dataset (CC BY 4.0) is not included, so none of its lines are drawn or measured here. On the four named roads, long dashes mark the stretches that run within 2 km of a road in the Ancient World Mapping Center data (ODbL 1.0).'
function tripChart(F,from,to){
 let w=320,h=96,l=8,r=8,t=14,b=18,lo=Math.min(F.lo,0),hi=Math.max(F.hi,0),span=Math.max(60,hi-lo),x=k=>l+(w-l-r)*k/Math.max(.001,F.km),y=v=>t+(h-t-b)*(1-(v-lo)/span)
 let top=F.prof.map(([k,v])=>x(k).toFixed(1)+','+y(v).toFixed(1)).join(' ')
 return '<svg class=prof viewBox="0 0 '+w+' '+h+'" role=img aria-label="Height along the way from '+from+', '+tripNum(F.from)+' m, to '+to+', '+tripNum(F.to)+' m. Lowest '+tripNum(F.lo)+' m, highest '+tripNum(F.hi)+' m."><polygon points="'+l+','+(h-b)+' '+top+' '+(w-r)+','+(h-b)+'" fill="#cfdcc4"/><polyline points="'+top+'" fill="none" stroke="#174944" stroke-width="1.8" stroke-linejoin="round"/>'
 +(lo<0&&hi>0?'<line x1="'+l+'" x2="'+(w-r)+'" y1="'+y(0)+'" y2="'+y(0)+'" stroke="#1d4f7a" stroke-width="1" stroke-dasharray="4 3"/><text x="'+(w-r)+'" y="'+(y(0)-3)+'" text-anchor="end" font-size="9" fill="#1d4f7a">sea level</text>':'')
 +'<text x="'+l+'" y="'+(h-5)+'" font-size="10" fill="#33382f">'+from+' '+tripNum(F.from)+' m</text><text x="'+(w-r)+'" y="'+(h-5)+'" text-anchor="end" font-size="10" fill="#33382f">'+to+' '+tripNum(F.to)+' m</text><text x="'+l+'" y="10" font-size="9" fill="#55564a">highest '+tripNum(F.hi)+' m · lowest '+tripNum(F.lo)+' m</text></svg>'
}
function tripHtml(F,o){
 let km=o.km??F.km,wet=o.water?F.wet:o.across||0,boat=wet>=1,land=boat&&o.water?Math.max(0,km-F.wet):km,hill=F.known&&o.water!=='leg',d30=Math.ceil(land/30),d20=Math.ceil(land/20),out=[]
 out.push('<p class=tripline><b>≈ '+tripKm(km)+' km</b> '+o.via+'</p><dl class=tfacts>')
 if(land>=1)out.push('<dt>On foot'+(boat&&o.water?', the part on land':'')+'</dt><dd>'+(land<3?Math.round(land*12)+' to '+Math.round(land*20)+' minutes':(land/5).toFixed(1)+' to '+(land/3).toFixed(1)+' hours of walking')+' at 3 to 5 km an hour.'+(land>20?(d30===d20?' About '+d30+' day'+(d30>1?'s':'')+' at 20 to 30 km a day.':' About '+d30+' day'+(d30>1?'s':'')+' at 30 km a day, or '+d20+' days at a slower 20 km a day.'):'')+'</dd>')
 if(boat)out.push('<dt>By boat'+(o.water?'':' instead')+'</dt><dd>About '+tripKm(wet)+' km of '+(o.water==='leg'?'this line':'the straight line')+' lies over the lake: about '+tripHours(wet/7.408)+' to '+tripHours(wet/3.704)+' at 2 to 4 knots. That speed is an analogy, not a figure for a lake boat.'+(o.water==='line'&&land>=1?' A walker has to go round the shore, which is longer than this line.':'')+'</dd>')
 if(hill)out.push('<dt>Climb</dt><dd>Up '+tripNum(F.up)+' m ('+tripFeet(F.up)+') and down '+tripNum(F.down)+' m ('+tripFeet(F.down)+') in all. The end lies '+tripNum(Math.abs(F.to-F.from))+' m ('+tripFeet(Math.abs(F.to-F.from))+') '+(F.to>=F.from?'higher':'lower')+' than the start.</dd>')
 else if(o.water!=='leg')out.push('<dt>Climb</dt><dd>'+(coarse&&!F.late.length?'Part of this line lies beyond the terrain data of the atlas, so no climb is given.':'The heights along this line are still loading. If they do not appear in a moment, close this and open it again.')+'</dd>')
 out.push('</dl>'+(hill?tripChart(F,o.from,o.to):''))
 let notes=['<b>Modeled estimates.</b> '+(o.straight?'This is a straight line between the two pins. Any road is longer.':'The line is the atlas’s own and is approximate. Nobody has surveyed the ancient track.')+' ORBIS uses 30 km a day for ordinary travelers on foot. The 20 km day and the 3 to 5 km hour are checks. Rests, loads and weather change all of them.']
 if(o.water==='leg')notes.push('The Gospels name no landing place on either shore, so the line across the lake is itself a guess.')
 if(hill)notes.push('Heights come from the terrain grid of this atlas, one value about every '+(free()?260:520)+' m. Small rises are smoothed out, so the climb is a low estimate.')
 if(o.study)notes.push('For comparison, a 2025 route study models about 29 km and 1,594 m of cumulative ascent between Jericho and Jerusalem.')
 if(boat)notes.push('No source gives the speed of a small lake boat. The range comes from Casson’s averages for ancient sailing ships: under 2 to 2½ knots against the wind, 3 to 4 knots along coasts with a fair wind. The old boat found at Ginosar is 8.2 m long, and its excavators reckon it needed four rowers and a helmsman. John 6:19 tells of 25 to 30 furlongs rowed against the wind, and Mark 4:37 of a sudden storm.')
 if(hill&&F.lo<-100)notes.push('Season: part of this line lies far below sea level in the Jordan valley, where summers are hot and dry. One report gives summer means of 30 to 32 °C around Jericho, with highs that can reach 47 °C.')
 notes.push('Season: rain falls from about October to May, and summers are almost rainless.')
 return out.join('')+notes.map(t=>'<p class=sub>'+t+'</p>').join('')+'<span class=links>'+[boat?tripLinks.casson:null,boat?tripLinks.boat:null,hill&&F.lo<-100?tripLinks.heat:null,tripLinks.rain].filter(Boolean).map(u=>outLink(...u)).join('')+'</span>'+entry(10)+(o.study?entry(11):'')+'<details class=more><summary>Which road data is used<small>'+(roadData.itinere?'Itiner-e':'Itiner-e not loaded')+'</small></summary><p class=sub>'+roadNote()+'</p><span class=links>'+[tripLinks.itinere,tripLinks.paper,tripLinks.awmc].map(u=>outLink(...u)).join('')+'</span></details>'
}
function tripLeg(){
 let e=events[i],o=e.old;if(route.length<2||o===undefined||!o)return null
 if([35,36,37,41].includes(o))return {unsure:true}
 let from=nameOf(events[stepOf(o-1)][1]),to=nameOf(e[1]),road=o===27?alongRoad(route[0],route[route.length-1]):null
 return {line:road?road.line:route,km:road?undefined:dist,from,to,study:o===27,water:[17,18].includes(o)?'leg':'',via:road?'from '+from+' to '+to+', along the atlas’s line for “'+road.name+'”.':'from '+from+' to '+to+', along the dashed line of this leg.'}
}
function tripSeed(){let p=$('#trip');if(!p||$('#tripMore'))return;p.insertAdjacentHTML('afterend','<details class="more trip" id=tripMore ontoggle="tripOpen(this)"><summary>Trip time and terrain<small>Modeled</small></summary><div id=tripOut></div></details>')}
function tripOpen(el){
 if(!el.open)return
 let leg=tripLeg(),F=leg&&!leg.unsure?tripFacts(leg.line):null
 if(F?.late.length){let at=i;bring(F.late,()=>{if(i===at&&el.isConnected)tripOpen(el)})}
 $('#tripOut').innerHTML=(leg&&leg.unsure?'<p class=sub><b>Not measured.</b> Where these places stood inside the city is uncertain, so the atlas gives no distance, time or climb for this leg. '+$('#trip').textContent+'.</p>':leg?tripHtml(F,leg):'<p class=sub>No leg is drawn for this step, so nothing is measured. '+$('#trip').textContent+'.</p>')+'<div class=actions><button onclick="measurePanel()">Measure between two places</button></div>'
}

const measure={a:'',b:'',line:null,km:0}
const measureSpot=v=>{if(!v)return null;let id=v.slice(2);if(v[0]==='p')return {n:nameOf(id),P:pt(id),g:gps[id]};let s=siteOf(id);return {n:s.n.replace(/ · .*/,''),P:siteAt(id).centre,g:s.at}}
function measurePanel(a,b){
 let pins=keys.map(k=>['p:'+k,nameOf(k)]).sort((x,y)=>x[1].localeCompare(y[1])),more=sites.filter(s=>s.at&&!s.far).map(s=>['s:'+s.id,s.n]).sort((x,y)=>x[1].localeCompare(y[1]))
 a=a||measure.a||'p:'+(chosen&&cards[chosen]?chosen:events[i][1]);b=b||(a===measure.a?measure.b:'')
 let pick=(id,label,v)=>'<label>'+label+'<select id='+id+' onchange="measureRun()"><option value="">Choose a place</option><optgroup label="Main places">'+pins.map(([k,t])=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+t+'</option>').join('')+'</optgroup><optgroup label="Other pinned sites">'+more.map(([k,t])=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+t+'</option>').join('')+'</optgroup></select></label>'
 show('Measure between two places','<p class=sub>Choose two pinned places. The atlas gives the straight-line distance, a walking estimate and the climb from its own terrain. Every figure is a modeled estimate.</p><div class=mrow>'+pick('mA','From',a)+pick('mB','To',b)+'</div><div id=mOut role=status></div>')
 dlg.className='measure';measureRun()
}
function measureRun(){
 let va=$('#mA').value,vb=$('#mB').value,A=measureSpot(va),B=measureSpot(vb),out=$('#mOut')
 if(!A||!B){out.innerHTML='<p class=sub>Choose both places.</p>';return}
 if(va===vb){out.innerHTML='<p class=sub>Choose two different places.</p>';return}
 let far=geoApart(A.g,B.g).d/1000,road=alongRoad(A.P,B.P),line=road?road.line:[A.P,B.P],F=tripFacts(line),across=road?tripFacts([A.P,B.P]).wet:0,study=[va,vb].some(v=>v==='p:Jericho')&&[va,vb].some(v=>/^p:(Jerusalem|Temple|Olivet|Bethany)$/.test(v))
 if(F.late.length)bring(F.late,()=>{if($('#mA')?.value===va&&$('#mB')?.value===vb)measureRun()})
 Object.assign(measure,{a:va,b:vb,pending:{line,km:road?F.km:far,from:A.n,to:B.n}})
 out.innerHTML='<p class=tripline>Straight line: <b>'+tripKm(far)+' km</b> from '+A.n+' to '+B.n+'.</p><div class=actions><button class=primary onclick="measureShow()">Show on the map</button><button onclick="measureSwap()">Swap</button><button onclick="measureClear()" '+(measure.line?'':'disabled')+'>Clear the line</button></div>'
 +tripHtml(F,{km:road?undefined:far,from:A.n,to:B.n,straight:!road,study,water:road?'':'line',across,via:road?'along the atlas’s line for “'+road.name+'”, with a straight piece from each pin to that line.':'in a straight line.'})
}
function measureSwap(){let a=$('#mA').value;$('#mA').value=$('#mB').value;$('#mB').value=a;measureRun()}
function measureSync(){let b=$('#measureOn');if(b){b.setAttribute('aria-pressed',!!measure.line);b.title=measure.line?'Measured line shown, about '+tripKm(measure.km)+' km. Open Measure  (D)':'Measure between two places  (D)';b.setAttribute('aria-label',measure.line?'Measure. A line of about '+tripKm(measure.km)+' km is shown':'Measure between two places')}}
function measureShow(){
 let p=measure.pending;if(!p)return
 Object.assign(measure,p);dlg.close();if(compact.matches)ui.lower()
 let xs=p.line.map(v=>v[0]),ys=p.line.map(v=>v[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys)
 cancelAnimationFrame(frame);target=[(l+r)/2,(t+b)/2,Math.max(floor(),Math.min(closest(),roomX()/((r-l)*1.5+.4),roomY()/((b-t)*1.5+.4)))];$('#view').value='Site';measureSync();animate()
 say('Line from '+p.from+' to '+p.to+' shown, about '+tripKm(p.km)+' kilometres')
}
function measureClear(){measure.line=null;measureSync();if(dlg.open)measureRun();draw();say('Measured line cleared')}
function measureDraw(){
 if(!measure.line||body.classList.contains('clean')||compact.matches&&ui.state==='bare')return
 path(viewPoint,measure.line,'#10233fcc',5.5);path(viewPoint,measure.line,'#cfe8ff',2.6,[3,6])
 let L=measure.line,a=viewPoint(L[0]),b=viewPoint(L[L.length-1]),m=viewPoint(L.length>2?L[Math.floor((L.length-1)*.7)]:[(L[0][0]+L[1][0])/2,(L[0][1]+L[1][1])/2])
 for(let [x,y] of [a,b]){c.beginPath();c.arc(x,y,5.5,0,7);c.fillStyle='#cfe8ff';c.fill();c.lineWidth=2;c.strokeStyle='#10233f';c.stroke()}
 if(m[0]>40&&m[0]<W-40&&m[1]>20&&m[1]<H-44){
  let t='≈ '+tripKm(measure.km)+' km';c.save();c.font='bold 13px Arial';let w=c.measureText(t).width+16,x=m[0]-w/2,y=m[1]+13
  c.beginPath();c.roundRect(x,y,w,22,11);c.fillStyle='#10233f';c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(t,m[0],y+11.5);c.restore()
 }
}
{let original=drawSites;drawSites=function(s,occupied){original(s,occupied);measureDraw()}}

const tours=[
{id:'temptation',n:'The Temptation',sub:'Three tests in three kinds of place: a desert, a mountain and a corner of the Temple.',stops:[
 {step:14,site:'wilderness',t:'Forty days in the wilderness',d:'Matthew 4:1–4',r:['Matthew 4:1-11','Mark 1:12-13','Luke 4:1-13'],x:['After the baptism the Spirit leads Jesus into the wilderness. He fasts forty days, and the first test is to turn stones into bread.','The Gospels name no cave, summit or side of the river. The map shades the Judean desert and pins nothing.']},
 {site:'quruntul',t:'The high mountain',d:'Matthew 4:8–10 · Luke 4:5–8',r:['Matthew 4:1-11','Luke 4:1-13'],x:['The devil shows Jesus all the kingdoms of the world and offers them in return for worship. Matthew says “an exceeding high mountain” and Luke “an high mountain”. Neither names it.','A later tradition points to Quruntul, the height above Jericho. The marker stands for that tradition and for nothing more.'],note:'Matthew tells the pinnacle second and the mountain third. Luke tells the mountain second and the pinnacle third. This tour follows Luke’s order.'},
 {site:'pinnacle',rival:0,t:'The pinnacle of the Temple',d:'Matthew 4:5–7 · Luke 4:9–12',r:['Matthew 4:1-11','Luke 4:1-13'],x:['In Jerusalem the devil sets Jesus on a pinnacle of the Temple and says, “cast thyself down”. Jesus answers, “Thou shalt not tempt the Lord thy God.”','This is not the test of the mountain. On the mountain the kingdoms are offered. At the pinnacle the test is to jump and be caught.','The Gospels do not say which part of the Temple the pinnacle was. Two corners of the platform have a case. Choose one below to see it.'],note:'Matthew tells the pinnacle second and the mountain third. Luke tells the mountain second and the pinnacle third.'}]},
{id:'infancy',n:'Infancy and the flight to Egypt',sub:'Nazareth, Ein Karem, Bethlehem, the Temple, Egypt, and home to Nazareth.',stops:[
 {step:1,site:'annun'},
 {step:2,rival:3,more:['Two churches at Ein Karem mark two events, this visit and the birth of John. They are two places, not rivals.']},
 {step:3,rival:3},
 {step:5,site:'nativity'},
 {step:6},
 {step:8},
 {site:'matariyya',egypt:1,where:'Egypt, beyond this map',t:'Egypt · stops of the later tradition',d:'Matthew 2:13–15',r:['Matthew 2:13-18'],x:['Matthew names no town in Egypt. Later Coptic tradition names many stops.','Each stop below is labelled as pilgrimage tradition, and its card says how far back that tradition can be traced.']},
 {step:9}]},
{id:'week',n:'One week in Jerusalem',sub:'From the Mount of Olives to the empty tomb, in the order of the days.',stops:[
 {step:38},{step:39},{step:40},{step:41},{step:44,site:'cenacle'},{step:45},
 {step:46,rival:10,more:['Before this, Jesus is questioned at the high priest’s house. Luke adds a hearing before Herod Antipas. Neither place is proven.']},
 {step:48,rival:9},{step:51}]},
{id:'lake',n:'Around the Sea of Galilee',sub:'Towns of the north shore, then a crossing to the far side and back.',stops:[
 {pin:'Capernaum'},{pin:'Magdala'},{pin:'Tabgha'},{pin:'Bethsaida',rival:1},{pin:'Chorazin'},{step:24},{step:25,rival:7},{step:26}]},
{id:'parables',n:'Parables in place',sub:'Four parables, and what the Gospels say about where they were told.',stops:[
 {site:'samaritaninn',t:'The Good Samaritan',d:'Luke 10:25–37',r:['Luke 10:25-37'],trip:['Jerusalem','Jericho'],x:['The parable begins, “A certain man went down from Jerusalem to Jericho”. The road falls from the hill country to the Jordan valley, far below sea level.','The inn belongs to the story, so it has no address. A road stop east of Jerusalem has carried its name since about AD 400.']},
 {pin:'Galilee',t:'The sower and the mustard seed',d:'Mark 4:1–9, 30–32',r:['Mark 4:1-9','Mark 4:30-32','Matthew 13:1-9','Matthew 13:31-32','Luke 8:4-8'],x:['Mark and Matthew set these parables by the lake. The crowd stands on the shore, and Jesus sits in a boat to teach.','They name no beach. The pin marks the lake as a whole, not a spot on its shore.']},
 {view:'region',where:'No town is named',t:'The great supper',d:'Luke 14:15–24',r:['Luke 14:15-24'],x:['Luke sets this parable at table on a Sabbath, in the house of one of the chief Pharisees. A guest speaks of eating bread in the kingdom of God, and Jesus answers with the story of a supper and its excuses.','Luke names no town. The atlas has no pin for the house, so the map draws back to the whole land.']},
 {view:'region',where:'No town is named',t:'The lost son',d:'Luke 15:11–32',r:['Luke 15:11-32'],x:['Luke gives the occasion and not the place. Tax collectors and sinners draw near to listen, and the Pharisees and scribes complain that Jesus eats with them. The parable of the two sons is part of his answer.','No town is named, so nothing is pinned.']}]},
{id:'ot',n:'Old Testament ties',sub:'Four places where a Gospel points back to the older scriptures.',stops:[
 {pin:'Well',t:'Jacob’s well',d:'John 4:5–6, 12',r:['John 4:3-42','Genesis 33:18-19','Joshua 24:32','Genesis 48:22'],x:['John sets the meeting with the Samaritan woman at Jacob’s well, near the ground that Jacob gave to his son Joseph.','Genesis 33:18–19 tells how Jacob bought a field by Shechem, and Joshua 24:32 says that Joseph was buried in it. Those verses tell of the field and do not mention a well. In John the woman speaks of “our father Jacob, which gave us the well”.']},
 {step:20,rec:4,t:'Nazareth and the scroll of Isaiah',d:'Luke 4:16–21',r:['Luke 4:16-30','Isaiah 61:1-2'],x:['In the synagogue Jesus is handed the book of Isaiah and reads, “The Spirit of the Lord is upon me”. The words are from Isaiah 61:1–2.','The Great Isaiah Scroll from Qumran Cave 1, 1QIsaᵃ, was copied in the second century BCE, before Jesus. It shows what such a scroll and its text were like. Luke does not say which copy was read in Nazareth.']},
 {pin:'Bethlehem',t:'Bethlehem and Micah',d:'Matthew 2:4–6',r:['Matthew 2:1-12','Micah 5:2'],x:['Herod asks the chief priests and scribes where the Christ should be born. They answer, “In Bethlehem of Judaea”, and quote the prophet.','The words come from Micah 5:2, which names Bethlehem Ephratah as the place from which a ruler in Israel will come.']},
 {pin:'Capernaum',t:'Capernaum, Zebulun and Naphtali',d:'Matthew 4:13–16',r:['Matthew 4:13-16','Isaiah 9:1-2'],x:['Matthew says that Jesus left Nazareth and lived in Capernaum, “in the borders of Zabulon and Nephthalim”.','He then quotes Isaiah 9:1–2 on the land of Zebulun and Naphtali, by the way of the sea, where the people who walked in darkness see a great light.']}]}]
const tour={id:null,at:0,on:false}
const tourOf=id=>tours.find(t=>t.id===id)
const tourMem={get(){try{return JSON.parse(localStorage.getItem('atlas.tours'))||{}}catch(e){return {}}},set(v){try{localStorage.setItem('atlas.tours',JSON.stringify(v))}catch(e){}}}
function tourStop(t,n){
 let st=t.stops[n],ev=st.step!==undefined?events[st.step]:null,site=st.site?siteOf(st.site):ev&&ev.site?siteOf(ev.site):null,k=st.pin||(ev&&!ev.site?ev[1]:null)
 return {st,ev,site,k,title:st.t||(ev?ev[2]:site?site.n:nameOf(k))}
}
const tourMinutes=t=>{let words=0;t.stops.forEach((s,n)=>{let {st,ev,k}=tourStop(t,n);words+=((st.x||[]).concat(st.more||[]).join(' ')+' '+(ev&&!st.x?ev[5]:'')+' '+(k&&!ev&&!st.x?cards[k].w+cards[k].then+cards[k].now:'')).split(/\s+/).length});return Math.max(2,Math.round(words/170+t.stops.length*.3))}
const tourHash=()=>'#tour='+tour.id+'&stop='+(tour.at+1)
function toursPanel(){
 let m=tourMem.get()
 show('Short tours','<p class=sub>Guided paths of a few minutes each. They run beside the full journey of '+events.length+' steps and change nothing in it. Each stop shows the evidence label of its place.</p>'
 +tours.map(t=>{let at=m.at?.[t.id],N=t.stops.length,done=m.done?.[t.id];return '<div class=tourrow><div><b>'+t.n+'</b><span>'+t.sub+'</span><small>'+N+' stops · about '+tourMinutes(t)+' minutes'+(done?' · Finished once':'')+'</small>'+(at!==undefined?'<div class=tprog aria-hidden=true><i style="width:'+((at+1)/N*100)+'%"></i></div>':'')+'</div><div class=actions>'+(at?'<button class=primary onclick="tourGo(\''+t.id+'\','+at+')">Resume at stop '+(at+1)+'</button><button onclick="tourGo(\''+t.id+'\',0)">Start over</button>':'<button class=primary onclick="tourGo(\''+t.id+'\',0)">Start</button>')+'</div></div>'}).join(''))
 dlg.className='tours'
}
function tourGo(id,n,auto=false){
 let t=tourOf(id);if(!t)return
 n=Math.max(0,Math.min(t.stops.length-1,n|0))
 if(!auto)stop()
 if(dlg.open)dlg.close()
 if(compact.matches&&ui.live){if(ui.state==='full')ui.set('half');else ui.raise()}
 let inside=aside.contains(document.activeElement)
 Object.assign(tour,{id,at:n,on:true})
 let m=tourMem.get();m.last=id;m.at=Object.assign(m.at||{},{[id]:n});if(n===t.stops.length-1)(m.done=m.done||{})[id]=1;tourMem.set(m)
 try{history.replaceState(null,'',location.pathname+location.search+tourHash())}catch(e){}
 let {st,site,k}=tourStop(t,n),set=st.rival!==undefined?rivalSets[st.rival]:null
 reading=null;if(only)$('#wonder').click()
 selected=null;chosen=null;quietStep=true
 if(set){let j=set.items.findIndex(it=>site&&it.site===site||!site&&k&&it.pin===k);if(j>=0)set.cur=j}
 if(site){selected=siteAt(site.id);chosen=site.p}else if(k)chosen=k
 tourRender();$('aside').scrollTop=0;$('#view').value='Site';tourBar();tourAim()
 if(inside)$('aside .tournav .primary')?.focus({preventScroll:true})
 say('Tour stop '+(n+1)+' of '+t.stops.length+': '+tourStop(t,n).title)
 if(auto&&n>=t.stops.length-1)stop()
}
function tourAim(){
 let {st,site,k}=tourStop(tourOf(tour.id),tour.at),set=st.rival!==undefined?rivalSets[st.rival]:null,it=set&&set.items[set.cur]
 cancelAnimationFrame(frame)
 if(st.view==='region')target=whole()
 else if(it&&it.look&&site?.id===set.host)target=[...project(...it.look),Math.min(closest(),900)]
 else if(site)target=frameSite(siteAt(site.id),true)
 else if(k)target=center(k,spanFor(k))
 else return draw()
 animate()
}
function tourRender(){
 let t=tourOf(tour.id),n=tour.at,N=t.stops.length,{st,ev,site,k,title}=tourStop(t,n),set=st.rival!==undefined?rivalSets[st.rival]:null,f=site||(k?cards[k]:null)
 let where=st.where||(ev?whereOf(st.step):site?site.step||site.n:k?nameOf(k):''),label=st.d||(ev?ev[4]:f?surety[f.c][0]:'')
 let text=(st.x||(ev?[ev[5]]:k?[cards[k].w]:[])).concat(st.more||[]).map(p=>'<p>'+p+'</p>').join('')
 let facts=!st.x&&!ev&&k?'<dl class=tfacts><dt>First century</dt><dd>'+cards[k].then+'</dd><dt>Remains today</dt><dd>'+cards[k].now+'</dd></dl>':''
 let refs=st.r||(ev?parallels[st.step]:f?f.r:[])
 let open=ev&&!st.x?'<button onclick="go('+st.step+')">Open journey step '+(st.step+1)+'</button>':site?'<button onclick="openSite(\''+site.id+'\')">Open the place card</button>':k?'<button onclick="city(\''+k+'\')">Open the place card</button>':''
 if(ev&&st.x)open='<button onclick="go('+st.step+')">Open journey step '+(st.step+1)+'</button>'+(site?'<button onclick="openSite(\''+site.id+'\')">Open the place card</button>':'')
 $('aside').innerHTML='<div class="row tourtop"><small>Tour · '+t.n+'</small><button class=text onclick="tourLeave()">Leave tour ✕</button></div>'
 +'<div class=tprog role=progressbar aria-label="Tour progress" aria-valuemin=1 aria-valuemax='+N+' aria-valuenow='+(n+1)+'><i style="width:'+((n+1)/N*100)+'%"></i></div>'
 +'<small class=tourcard>Stop '+(n+1)+' of '+N+(label?' · '+label:'')+'</small><h1>'+title+'</h1>'
 +(where?'<div class=loc>⌖　'+where+'</div>':'')
 +(st.egypt?tierLine({e:'P|Named by later Coptic tradition, not by Matthew. Each card below gives its own dating note'}):f?(site&&ev&&st.site?'<p class=sub><b>'+site.n+'</b></p>':'')+siteLine(f):'<p class=sub>No place is named in the text, so no evidence label applies.</p>')
 +text+facts
 +(st.note?'<p class="sub order"><b>The Gospels differ.</b> '+st.note+'</p>':'')
 +(set?rivalBar(set,set.cur).replace(/pickRival\(/g,'tourRival('):'')
 +(st.egypt?'<h3>Stops of the Coptic tradition</h3>'+['bubastis','matariyya','abuserga','natrun','muharraq'].map(id=>siteRow(siteOf(id))).join('')+figureFor(siteOf('matariyya')):'')
 +(refs.length?'<div class="box tourrefs"><b>Read</b><p class=also>'+refChips(refs)+'</p></div>':'')
 +(st.rec!==undefined?entry(st.rec):'')
 +(st.trip?'<button class=text onclick="measurePanel(\'p:'+st.trip[0]+'\',\'p:'+st.trip[1]+'\')">Trip time and climb, '+nameOf(st.trip[0])+' to '+nameOf(st.trip[1])+' →</button>':'')
 +'<div class="actions tournav"><button onclick="tourHop(-1)" '+(n?'':'disabled')+'>← Previous</button>'+(n<N-1?'<button class=primary onclick="tourHop(1)">Next stop →</button>':'<button class=primary onclick="toursPanel()">Finish · All tours</button>')+'</div>'
 +'<div class=actions>'+open+'<button class=copy data-label="Copy link" onclick="copyLink(this,tourHash(),\'this stop\')">Copy link</button></div>'
 +'<p class=sub>The link opens this tour at this stop. The full journey is unchanged and waits at step '+(i+1)+'.</p>'
}
function tourRival(n,j){
 let set=rivalSets[n],it=set.items[j],top=$('aside').scrollTop;set.cur=j
 if(it.site){selected=siteAt(it.site.id);chosen=it.site.p}else if(it.pin){selected=null;chosen=it.pin}else{selected=siteAt(set.host);chosen=selected.site.p}
 tourRender();$('aside').scrollTop=top
 cancelAnimationFrame(frame)
 if(it.look)target=[...project(...it.look),Math.max(cam[2],Math.min(closest(),900))]
 else if(it.site&&rivalPoint(it))target=frameSite(siteAt(it.site.id),false)
 else if(it.pin)target=center(it.pin,spanFor(it.pin))
 else return draw()
 animate()
}
function tourHop(d,auto=false){let t=tourOf(tour.id),n=tour.at+d;if(n<0||n>=t.stops.length){if(auto)stop();return}tourGo(tour.id,n,auto)}
function tourLeave(){tour.on=false;quietStep=false;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}go(i);say('Tour left. Back at step '+(i+1))}
function tourBar(){
 let on=tour.on,t=on&&tourOf(tour.id),N=on?t.stops.length:events.length
 body.classList.toggle('touring',!!on)
 $('#slider').max=N-1;$('#slider').value=on?tour.at:i;$('#slider').setAttribute('aria-label',on?'Tour stop':'Journey step')
 if(on){$('#count').textContent='Tour · stop '+(tour.at+1)+' / '+N;$('#phase').textContent=t.n}
 else{$('#count').textContent='Step '+(i+1)+' / '+events.length;$('#phase').textContent=stages[events[i][0]]}
 let back=on?tour.at<=0:hopTo(-1)<0,fwd=on?tour.at>=N-1:hopTo(1)<0
 $('#next .hide').textContent=on?'Next stop　':'Next step　';$('#prev').disabled=$('#backOne').disabled=back;$('#next').disabled=$('#forwardOne').disabled=fwd
 for(let [id,what] of [['#prev','Previous'],['#next','Next'],['#backOne','Previous'],['#forwardOne','Next']])$(id).setAttribute('aria-label',what+(on?' tour stop':id==='#prev'||id==='#next'?' step':' journey step'))
 let pill=$('#tourPill'),held=!on&&tour.id&&tourOf(tour.id);pill.hidden=!held;if(held)pill.textContent='Resume tour · '+(tour.at+1)+'/'+tourOf(tour.id).stops.length
 tlSync();tourHint()
}
function tourHint(){
 if(!tour.on||!$('aside .tourcard'))return
 let text='Tour · stop '+(tour.at+1)+' of '+tourOf(tour.id).stops.length,hint=$('#hint'),mini=$('#mini span')
 if(hint&&!hint.textContent.startsWith('Playing')&&!hint.textContent.startsWith(text))hint.textContent=text+(hint.textContent.endsWith('Swipe up')?' · Swipe up':'')
 if(mini&&mini.textContent!==text)mini.textContent=text
 $('#backOne').disabled=tour.at<=0;$('#forwardOne').disabled=tour.at>=tourOf(tour.id).stops.length-1
}
new MutationObserver(tourHint).observe($('#hint'),{childList:true,characterData:true,subtree:true});new MutationObserver(tourHint).observe($('#play'),{childList:true})
new MutationObserver(()=>{
 tourHint()
 if(!tour.on||$('aside .tourcard')||$('aside .tourback'))return
 let b=document.createElement('button');b.className='text tourback';b.textContent='← Back to the tour · '+tourOf(tour.id).n+', stop '+(tour.at+1);b.onclick=()=>tourGo(tour.id,tour.at);$('aside').prepend(b)
}).observe(aside,{childList:true})
{let original=go;go=function(n,auto){
 let was=tour.on,ok=n>=0&&n<events.length
 if(ok){tour.on=false;quietStep=false;if(was){$('#slider').max=events.length-1;try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}}
 let out=original.apply(this,arguments)
 if(ok){tripSeed();tourBar()}
 return out
}}
{let original=hop;hop=function(d,auto){return tour.on?tourHop(d,auto):original(d,auto)}}
{let original=toggle;toggle=function(){
 if(!tour.on)return original()
 if(timer)return stop()
 if(tour.at>=tourOf(tour.id).stops.length-1)tourGo(tour.id,0)
 if(compact.matches&&ui.state!=='bare')ui.set('peek')
 $('#play').textContent='Ⅱ';timer=setInterval(()=>tourHop(1,true),15000)
}}
$('#slider').oninput=e=>tour.on?tourGo(tour.id,+e.target.value):go(+e.target.value)
{let original=syncGospel;syncGospel=function(){original();tlSync()}}
{let original=gospelChanged;gospelChanged=function(){if(!tour.on)return original();syncGospel();syncFilter();if($('#filterList'))filterResults();say(picked.gospels.size?gospelPicked()+' only':'All four Gospels');draw()}}
{let original=refreshStep;refreshStep=function(){original();let m=$('#tripMore');if(m){m.open=false;$('#tripOut').innerHTML=''}if(tour.on)tourBar()}}
function applyHash(){
 let h=new URLSearchParams(location.hash.slice(1)),id=h.get('tour'),s=parseInt(h.get('stop'))||1,step=parseInt(h.get('step'))
 if(id&&tourOf(id)){if(!(tour.on&&tour.id===id&&tour.at===s-1)){if(compact.matches)ui.live=true;tourGo(id,s-1)}}
 else if(step>=1&&step<=events.length&&(tour.on||step-1!==i||chosen)){if(compact.matches)ui.live=true;go(step-1)}
}
addEventListener('hashchange',applyHash)
{let original=method;method=function(){original();let d=document.createElement('div');d.innerHTML='<h3>Trip times, roads and the timeline</h3><p class=sub>Trip times and climbs are modeled estimates. Distances follow the atlas’s own approximate lines or a straight line, and heights come from its terrain grid. '+roadNote()+'</p><p class=sub>The timeline groups the journey steps into seven stretches. Its years repeat the estimates on the step cards, and the feasts are placed where the Gospels and Acts name them.</p><span class=links>'+[tripLinks.itinere,tripLinks.paper,tripLinks.awmc].map(u=>outLink(...u)).join('')+'</span>';$('section').append(d)}}
{let original=mapOptions;mapOptions=function(){original();$('section .choices')?.insertAdjacentHTML('beforeend','<button onclick="timelineToggle()">Timeline and feasts</button><button onclick="toursPanel()">Short tours</button><button onclick="measurePanel()">Measure distance</button>')}}
shortcutList.splice(6,0,['T','Short tours'],['L','Timeline and feasts'],['D','Measure between two places'])
{let original=document.onkeydown;document.onkeydown=e=>{
 let key=e.key.length===1?e.key.toLowerCase():e.key,typing=e.target.matches?.('input:not([type=range]),textarea,select')
 if(!dlg.open&&!typing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing){
  if(key==='t'){e.preventDefault();return toursPanel()}
  if(key==='l'){e.preventDefault();return timelineToggle()}
  if(key==='d'){e.preventDefault();return measurePanel()}
 }
 return original(e)
}}
tlBuild();tripSeed();tourBar();measureSync()
if(!compact.matches&&session.get('tl'))timelineToggle(true)
compact.addEventListener('change',()=>{if(compact.matches&&body.classList.contains('tlopen'))timelineToggle(false);tlSync()})
if(location.hash.length>1)setTimeout(applyHash,0)



const scopeNames={J:['Stop on the journey','A step of the journey is set here'],G:['Told in the Gospels','Named or described there, without a step of its own'],T:['Later tradition','The Gospels do not place anything here'],B:['Background','A site of the region. No Gospel scene is set here']}
const homesAt=new Set('Jerusalem Bethlehem Nazareth Capernaum Cana Nain Bethany Samaria Philippi Caesarea Magdala Jericho Tiberias Tyre Sidon Gennesaret Bethsaida Chorazin Decapolis Tabgha Market'.split(' '))
const siteLibrary=siteRows.map(([id,reg,cls,base,left,co,era,per])=>{
 let pin=!!(cards[id]&&gps[id]),f=pin?cards[id]:siteOf(id),steps=events.some(e=>pin?e[1]===id&&!e.site:e.site===id)
 let scope=steps?'J':f.l==='context'?'B':f.l==='tradition'||f.l==='extra'?'T':(f.gs||f.r?.length)?'G':'B'
 return {id,pin,f,name:pin?nameOf(id):f.n,reg,cls,base,left,co,era,per,scope,at:pin?gps[id]:f.at,far:!!f.far}
}),libOf=id=>siteLibrary.find(r=>r.id===id)
const heldBy=(r,brief)=>({E:brief?'':'Excavated.',S:'Known on the ground. No dig is relied on here.',T:'From a text only.',P:'A tradition, not a find.'})[r.cls]+' '+r.per+'.'
const drawnBy=r=>({M:'The outline of the standing remains is mapped. Roofs and heights are drawn.',F:'The outline is an estimate.',R:'Houses and streets are imagined.',N:r.far?'Beyond the map, so nothing is drawn.':r.co==='-'?'Nothing. A label stands beside a town, not on a spot.':r.co==='R'?'Nothing. A label marks the area.':'Nothing. A marker only.'})[r.base]+(homesAt.has(r.id)&&r.base!=='R'?' Homes around it are imagined.':'')
const tag=(k,t,c='')=>'<i class="ltag '+c+'">'+t+'</i>'
const badge=f=>{let t=tierOf(f);return '<span class="tier t'+t.k+'"><b>'+t.name+'</b></span>'}
const linkList=u=>u?.length?'<span class=links>'+u.map(v=>outLink(...v)).join('')+'</span>':''

let guideNext='',guideNow=''
const lifeThemes=id=>{let pin=cards[id]&&gps[id];return pin?lifeFor(id):[...new Set([...Object.keys(lifeAt[id]||{}),...primFor(id).flatMap(p=>p.th)])]}
function openGuide(id,tab=''){if(dlg.open)dlg.close();guideNext=tab;openPlace(id);guideNext=''}
function guideTabs(id){
 let h=$('aside h1');if(!h||$('#gTabs'))return
 let over=document.createElement('div'),pane=document.createElement('div'),bar=document.createElement('div')
 over.id='gOver';pane.id='gPane';pane.hidden=true;for(let p of [over,pane]){p.setAttribute('role','tabpanel')}
 while(h.nextSibling)over.append(h.nextSibling)
 let own=primFor(id).length,list=[['over','Overview'],...(own?[['src','Primary sources <em>'+own+'</em>']]:[]),...(lifeThemes(id).length?[['life','Everyday life']]:[]),...(tnFor(id)?[['tn','Then &amp; Now']]:[]),...(libOf(id)?[['rec','Site record']]:[])]
 bar.id='gTabs';bar.setAttribute('role','tablist');bar.setAttribute('aria-label','Parts of this guide')
 bar.innerHTML=list.map(([k,t])=>'<button role=tab id="gt-'+k+'" data-tab='+k+' aria-controls='+(k==='over'?'gOver':'gPane')+'>'+t+'</button>').join('')
 bar.onclick=e=>{let b=e.target.closest('[data-tab]');if(b)guideTab(id,b.dataset.tab,true)}
 bar.onkeydown=e=>{let all=[...bar.children],n=all.indexOf(e.target.closest('[data-tab]')),to=e.key==='ArrowRight'?n+1:e.key==='ArrowLeft'?n-1:e.key==='Home'?0:e.key==='End'?all.length-1:-9;if(n<0||to===-9||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopPropagation();let b=all[(to+all.length)%all.length];guideTab(id,b.dataset.tab);b.focus()}
 h.after(bar,over,pane);guideTab(id,list.some(l=>l[0]===guideNext)?guideNext:'over')
}
function guideTab(id,k,tapped){
 guideNow=k;let pane=$('#gPane')
 for(let b of document.querySelectorAll('#gTabs [data-tab]')){let on=b.dataset.tab===k;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1}
 $('#gOver').hidden=k!=='over';pane.hidden=k==='over';pane.setAttribute('aria-labelledby','gt-'+k);$('#gOver').setAttribute('aria-labelledby','gt-over')
 pane.innerHTML=k==='src'?srcPane(id):k==='life'?lifePane(id):k==='rec'?recPane(id):''
 if(k==='tn')tnPane(pane,id)
 if(k!=='over'&&compact.matches&&ui.live&&(ui.state==='half'||ui.state==='peek'))ui.set('full')
 if(tapped){let t=$('#gTabs').offsetTop-aside.offsetTop-10;if(aside.scrollTop>Math.max(0,t))aside.scrollTop=Math.max(0,t)}
}
{let original=city;city=function(k){original(k);guideTabs(k)}}
{let original=siteCard;siteCard=function(o){original(o);guideTabs(o.site.id)}}

const refChip=r=>passages[r]?'<button class=chip onclick="readExtra(\''+r+'\')">'+r+'</button>':'<span class=refless>'+r+'</span>'
const primHead=p=>badge(p)+'<b class=pname>'+p.n+'</b><span class=pwhen>'+primKinds[p.k]+' · '+p.d+'</span>'
function primBody(p,from=''){
 let row=(t,v)=>v?'<dt>'+t+'</dt><dd>'+v+'</dd>':'',note=p.e.split('|')[1],text=p.k==='text'
 return (note?'<p class="sub pnote">'+note+'.</p>':'')+'<p>'+p.sum+'</p>'+(p.ex?'<blockquote class=pex>“'+p.ex[0]+'”<small>'+p.ex[1]+'</small></blockquote>':'')
 +'<dl class=pfacts>'+row('Date',p.d+'. '+(p.dn||''))+row('Beside the years 16 BC to AD 43',dateClasses[p.dc][0])+row('Material',p.mat)+row('Language',p.lang)+row('Found',p.find)+row(text?'Passage':'Kept',p.coll)+'</dl>'
 +'<div class=three><h4>Three separate questions</h4><dl><dt>'+(text?'Is the text what it claims to be?':'Is it authentic?')+'</dt><dd>'+p.q[0]+'</dd><dt>Does it fix a place?</dt><dd>'+p.q[1]+'</dd><dt>Does it confirm a Gospel event?</dt><dd>'+p.q[2]+'</dd></dl></div>'
 +(p.r.length?'<p class=prefs><b>Read beside</b> '+p.r.map(refChip).join('')+'</p>':'')
 +'<p class=prefs><b>Places</b> '+p.pl.map(k=>k===from?'<span class=refless>'+primPlace(k)+'</span>':'<button class=chip onclick="openGuide(\''+k+'\',\'src\')">'+primPlace(k)+'</button>').join('')+'</p>'+linkList(p.u)
}
const primCard=(p,open,from)=>'<details class=pcard'+(open?' open':'')+'><summary>'+primHead(p)+'</summary><div>'+primBody(p,from)+'</div></details>'
function srcPane(id){
 let own=primFor(id)
 return '<p class=sub>'+(own.length===1?'One object or text belongs':own.length+' objects and texts belong')+' with this place. Each card asks three things apart: whether it is authentic, whether it fixes a place, and whether it confirms an event.</p>'
 +own.map((p,n)=>primCard(p,!n,id)).join('')+'<button onclick="primIndex()">All primary sources</button>'
}
const recRows=[[1,'span','Judea'],[2,'span','Galilee'],[3,'span','Galilee'],[5,'after','Egypt'],[6,'after','Judea'],[7,'after','Farther lands'],[8,'after','Farther lands'],[14,'after','Judea'],[16,'after','Judea']]
const recCard={0:'pilate',4:'1qisaa',12:'philoshields',13:'josjohn',15:'joscaiaphas',17:'theodotos',18:'warning',19:'caiaphas',20:'magdalasyn',21:'coinphilip',22:'nazareth'}
const pf={q:'',e:'',dc:'',reg:'',pl:'',th:''}
const optList=(v,list)=>list.map(([k,t])=>'<option value="'+k+'"'+(k===v?' selected':'')+'>'+t+'</option>').join('')
const foldBox=(on,inner)=>'<details class=ffold'+(compact.matches&&!on?'':' open')+'><summary>Filters<small class=fon></small></summary><div class=fgrid>'+inner+'</div></details>'
const foldNote=o=>{let n=Object.entries(o).filter(([k,v])=>k!=='q'&&v).length,el=$('section .fon');if(el)el.textContent=n?n+' on':''}
const pickBox=(id,label,all,v,list,fn)=>'<label class=fbox><span>'+label+'</span><select data-f="'+id+'" onchange="'+fn+'(this)">'+optList(v,[['',all],...list])+'</select></label>'
const pfDocs=()=>[...prim.map(p=>({p,id:p.id,n:p.n,e:p.e[0],dc:p.dc,reg:p.reg,pl:p.pl,th:p.th,text:plain([p.n,p.sum,p.d,p.coll,p.find,p.lang,p.mat,p.r.join(' '),p.pl.map(primPlace).join(' '),primKinds[p.k],tierOf(p).name].join(' '))})),
 ...recRows.map(([j,dc,reg])=>({j,n:records[j][1],e:recordTier[j][0],dc,reg,pl:records[j][0]?[records[j][0]]:[],th:[],text:plain(records[j].join(' '))}))]
function primIndex(preset){
 if(dlg.open)dlg.close()
 if(preset)Object.assign(pf,{q:'',e:'',dc:'',reg:'',pl:'',th:''},preset)
 let docs=pfDocs(),has=(k,v)=>docs.some(d=>d[k]===v),spots=[...new Set(prim.flatMap(p=>p.pl).concat(recRows.map(r=>records[r[0]][0]).filter(Boolean)))].map(k=>[k,primPlace(k)]).sort((a,b)=>a[1]<b[1]?-1:1)
 show('Primary sources','<p class=sub>Objects, scrolls, coins and texts from or about the years 16 BC to AD 43, with nine older records of the atlas. Being authentic, fixing a place and confirming an event are three separate questions, and every card answers each one.</p>'
 +'<div class=fgrid><label class="fbox wide"><span>Search</span><input id=pq type=search autocomplete=off spellcheck=false placeholder="Pilate, coin, synagogue, Luke 4" value="'+pf.q.replace(/[&"<]/g,'')+'"></label></div>'+foldBox(pf.e||pf.dc||pf.reg||pf.pl||pf.th,
 pickBox('e','Evidence label','Every label',pf.e,sixTiers.filter(k=>has('e',k)).map(k=>[k,tiers[k][0]]),'pfSet')+pickBox('dc','Date','Every date',pf.dc,Object.entries(dateClasses).map(([k,v])=>[k,v[0]]),'pfSet')
 +pickBox('reg','Region','Every region',pf.reg,[...new Set(docs.map(d=>d.reg))].sort().map(k=>[k,k]),'pfSet')+pickBox('pl','Place','Every place',pf.pl,spots,'pfSet')+pickBox('th','Everyday life','Every theme',pf.th,life.map(t=>[t.id,t.short]),'pfSet'))
 +'<div id=pList></div><div class=filterbar><p id=pCount role=status></p><button id=pClear onclick="primIndex({})">Clear</button><button class=primary id=pMap onclick="primOnMap()">Show places on map</button></div>')
 dlg.className='lib prims';$('#pq').oninput=e=>{pf.q=e.target.value;pfList()};pfList()
}
function pfSet(el){pf[el.dataset.f]=el.value;pfList()}
const pfKept=()=>{let w=plain(pf.q).split(/\s+/).filter(Boolean);return pfDocs().filter(d=>(!pf.e||d.e===pf.e)&&(!pf.dc||d.dc===pf.dc)&&(!pf.reg||d.reg===pf.reg)&&(!pf.pl||d.pl.includes(pf.pl))&&(!pf.th||d.th.includes(pf.th))&&w.every(x=>d.text.includes(x)))}
function pfList(){
 let list=pfKept(),on=Object.values(pf).some(Boolean)
 $('#pList').innerHTML=sixTiers.map(k=>{let part=list.filter(d=>d.e===k);return part.length?'<h3>'+tiers[k][0]+' · '+part.length+'</h3><p class=sub>'+tiers[k][1]+'</p>'+part.map(d=>d.p?'<button class="entry prow t'+k+'" onclick="primOpen(\''+d.id+'\')">'+d.n+'<span>'+primKinds[d.p.k]+' · '+d.p.d+' · '+d.pl.slice(0,3).map(primPlace).join(', ')+'</span></button>':'<button class="entry prow t'+k+'" onclick="source('+d.j+')">'+d.n+'<span>'+records[d.j][2]+(d.pl[0]?' · '+primPlace(d.pl[0]):'')+'</span></button>').join(''):''}).join('')||'<p>Nothing matches. Clear a choice.</p>'
 foldNote(pf);$('#pCount').textContent=list.length+(list.length===1?' source':' sources');$('#pClear').disabled=!on;$('#pMap').disabled=!list.some(d=>d.pl.length)
}
function primOpen(id){
 let p=primOf(id);if(dlg.open)dlg.close()
 show(p.n,'<button class=text onclick="primIndex()">← All primary sources</button>'+badge(p)+'<p class=pwhen>'+primKinds[p.k]+' · '+p.d+'</p>'+primBody(p));dlg.className='lib prims one'
}
function primOnMap(){let ids=new Set(pfKept().flatMap(d=>d.pl));libOnMap([...ids],'Sources')}
{let original=source;source=function(j){original(j);let id=recCard[j];if(id)$('section hr')?.insertAdjacentHTML('beforebegin','<p><button onclick="'+(j===21?'primIndex({th:\'coins\'})':'primOpen(\''+id+'\')')+'">'+(j===21?'Open the coin cards':'Open the full card')+'</button></p>')}}
{let original=go;go=function(n,auto){
 original(n,auto);let at=[...document.querySelectorAll('aside button')].find(b=>b.getAttribute('onclick')==='library()'),refs=parallels[i]
 let box=$('#stepSources'),count=()=>{if(!box)return;let n=box.querySelectorAll('.entry').length;box.hidden=!n;box.firstElementChild.textContent='Sources for this scene · '+n}
 if(!at||!refs||chosen||selected)return count()
 let seen=new Set([...document.querySelectorAll('aside .entry')].map(b=>(b.getAttribute('onclick')||'').match(/^source\((\d+)\)/)?.[1]).filter(Boolean).map(j=>recCard[j]).filter(Boolean)),fit=prim.filter(p=>p.r.some(r=>refs.includes(r))&&!seen.has(p.id)).slice(0,4)
 if(fit.length)at.insertAdjacentHTML('beforebegin',fit.map(p=>'<button class="entry prow t'+p.e[0]+'" onclick="primOpen(\''+p.id+'\')">'+p.n+'<span>'+primKinds[p.k]+' · '+p.d+' · '+tierOf(p).name+'</span></button>').join(''))
 count()
}}

const ink=(d,o='')=>'<path d="'+d+'" '+o+'/>'
const lifeIcon={
 coins:'<circle cx="9" cy="13" r="6.2"/><circle cx="15.5" cy="10.5" r="6.2"/>',syn:'<path d="M6 4h12v16H6z"/><path d="M4 4v16M20 4v16M9 8h6M9 11h6M9 14h4"/>',
 road:'<path d="M9 21C7 15 15 13 12 8S13 3 14 3M17 21c0-6 3-8 1-12"/>',boat:'<path d="M3 14h18l-3 5H6zM12 14V4l6 7h-6"/>',pure:'<path d="M3 5h4v4h4v4h4v4h6"/><path d="M3 20c2-1.4 4-1.4 6 0s4 1.4 6 0 4-1.4 6 0"/>'}
const icon=k=>'<svg class=lic viewBox="0 0 24 24" aria-hidden=true>'+lifeIcon[k]+'</svg>'
function lifeArt(k){
 let S='stroke="#5b3d1c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"',t=(x,y,s,a='middle')=>'<text x="'+x+'" y="'+y+'" font-size="11.5" text-anchor="'+a+'" fill="#2b2414">'+s+'</text>'
 let coin=(x,y,c,art)=>'<circle cx="'+x+'" cy="'+y+'" r="31" fill="'+c+'" stroke="#5b3d1c" stroke-width="1.6"/><circle cx="'+x+'" cy="'+y+'" r="27" fill="none" stroke="#5b3d1c" stroke-opacity=".5" stroke-dasharray="1 3.4" stroke-width="1.6"/><g transform="translate('+x+' '+y+')" fill="none" '+S+'>'+art+'</g>'
 let leaf=(n,f)=>[...Array(n).keys()].map(f).join(''),wreath=leaf(12,j=>{let a=(j*27+18-162)*Math.PI/180+Math.PI/2,x=Math.cos(a)*18,y=Math.sin(a)*18;return '<ellipse cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" rx="5" ry="2" transform="rotate('+(a*180/Math.PI+90+20)+' '+x.toFixed(1)+' '+y.toFixed(1)+')" fill="#5b3d1c" fill-opacity=".35"/>'})
 let art={
  coins:'<rect width="400" height="118" fill="#ead9b2"/>'
   +coin(36,46,'#c79a5b','<path d="M0 20V-6"/>'+leaf(5,j=>'<path d="M0 '+(-6+j*3)+'C'+(6+j*2)+' '+(-16+j*4)+' '+(13+j)+' '+(-12+j*5)+' '+(15-j)+' '+(-4+j*5)+'M0 '+(-6+j*3)+'C'+(-6-j*2)+' '+(-16+j*4)+' '+(-13-j)+' '+(-12+j*5)+' '+(-15+j)+' '+(-4+j*5)+'"/>'))+coin(100,46,'#c79a5b',wreath)
   +coin(170,46,'#b98a52','<path d="M-4 21L4 -8C6 -17 -8 -18 -7 -9S5 -4 2 -11"/>')+coin(234,46,'#b98a52',wreath)
   +coin(303,46,'#c0924f','<path d="M0 20V-14M-17 -2C-14 -16 14 -16 17 -2ZM-17 -2V4M-10 -2V5M-3 -2V5M4 -2V5M11 -2V5M17 -2V4"/>')+coin(367,46,'#c0924f','<path d="M0 20C0 6 0 0 0 -4M0 14C-6 8 -9 3 -10 -2M0 14C6 8 9 3 10 -2"/>'+[[0,-12],[-12,-9],[12,-9]].map(([x,y])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="3.6" ry="8" fill="#5b3d1c" fill-opacity=".35" transform="rotate('+x*1.4+' '+x+' '+y+')"/>').join(''))
   +t(68,98,'Antipas, Tiberias')+t(68,111,'palm, wreath')+t(202,98,'Pilate’s years')+t(202,111,'augur’s staff, wreath')+t(335,98,'Agrippa I')+t(335,111,'canopy, ears of grain'),
  syn:'<rect width="400" height="118" fill="#ead9b2"/><path d="M0 92H400V118H0Z" fill="#d3bf92"/><path d="M34 92V24H366V92" fill="#f1e4c3" '+S+'/><path d="M34 92V80H64V68H92V92M366 92V80H336V68H308V92" fill="#dcc79a" '+S+'/><path d="M128 92V34M136 92V34M264 92V34M272 92V34M122 34H142M258 34H278" fill="none" '+S+'/><path d="M184 92L188 70H214L218 92Z" fill="#cdb98c" '+S+'/><path d="M186 66C186 62 192 62 192 66S186 70 186 66M192 63H210M192 69H210M210 66C210 62 216 62 216 66S210 70 210 66" fill="#fff6df" '+S+'/>'
   +[[48,76],[78,64],[322,64],[352,76],[236,86]].map(([x,y])=>'<g transform="translate('+x+' '+y+')" fill="#8c6a43" '+S+'><circle cx="0" cy="-15" r="4.4"/><path d="M-6 4C-6 -8 6 -8 6 4Z"/></g>').join('')+t(200,111,'Benches along the walls, a reader and a stone for the scroll'),
  road:'<rect width="400" height="118" fill="#e9dcb8"/><path d="M0 58C60 28 120 66 180 42S320 22 400 50V118H0Z" fill="#c9b67f"/><path d="M0 82C80 60 150 92 230 70S360 62 400 74V118H0Z" fill="#b5a367"/><path d="M-6 112C80 96 120 104 180 88S300 84 406 60" fill="none" stroke="#f0dfb0" stroke-width="13"/>'
   +[[120,94,1],[146,91,.9],[168,87,1],[248,80,.9],[266,78,1]].map(([x,y,k])=>'<g transform="translate('+x+' '+y+') scale('+k+')" fill="#7a4a2a" '+S+'><circle cx="0" cy="-21" r="3.8"/><path d="M-5 0L-4 -15C-3 -18 3 -18 4 -15L5 0Z"/><path d="M7 1V-20" fill="none"/></g>').join('')
   +'<g transform="translate(204 82)" fill="#8d8374" '+S+'><path d="M-13 0V-9C-13 -13 9 -13 10 -10L15 -16 18 -12 14 -6 11 -6V0M-9 0V-6M6 0V-6"/><path d="M-9 -11C-6 -20 5 -20 7 -11Z" fill="#a14d2b"/></g>'+t(200,111,'People walked in company. Pack animals carried the load'),
  boat:'<rect width="400" height="118" fill="#e3e3cc"/><path d="M0 44C60 26 110 40 170 34S320 24 400 38V52H0Z" fill="#b7ad7f"/><rect y="52" width="400" height="66" fill="#8fb9b4"/><path d="M96 66H292C286 88 270 92 252 92H140C116 92 104 84 96 66Z" fill="#8a5a33" '+S+'/><path d="M100 73H288" fill="none" '+S+'/>'
   +[136,166,196,226].map(x=>'<g transform="translate('+x+' 64)" fill="#6b4527" '+S+'><circle cx="0" cy="-13" r="4"/><path d="M-5 2C-5 -8 5 -8 5 2Z"/><path d="M3 -3L-16 32" fill="none"/></g>').join('')+'<g transform="translate(274 62)" fill="#6b4527" '+S+'><circle cx="0" cy="-15" r="4"/><path d="M-5 4C-5 -9 5 -9 5 4Z"/><path d="M4 -4L30 32" fill="none"/></g>'
   +t(200,111,'Four at the oars and one to steer, as the excavator reckons'),
  pure:'<rect width="400" height="118" fill="#ead9b2"/><path d="M0 34H60V44H78V54H96V64H114V74H132V84H150V92H238V34H400V118H0Z" fill="#cdb98c" '+S+'/><path d="M114 74H238V92H150V84H132V74Z" fill="#7fb3b1" '+S+'/><path d="M120 78C128 75 134 81 142 78S158 75 166 78 182 81 190 78 206 75 214 78 226 81 234 78" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.4"/>'
   +'<g fill="#f4ecd8" '+S+'><path d="M268 34L272 14H292L296 34Z"/><path d="M296 20C304 18 304 30 295 28" fill="none"/><path d="M312 34C308 22 312 20 314 18H342C344 20 348 22 344 34Z"/><path d="M360 34L358 6H384L382 34Z"/></g><path d="M270 22H294M271 27H295M360 12H383M360 28H383" fill="none" stroke="#5b3d1c" stroke-width="1" stroke-opacity=".6"/>'+t(118,111,'Seven steps down to the water')+t(326,54,'Chalk cup, bowl and mug')}
 return '<svg class=lart viewBox="0 0 400 118" role=img aria-label="Drawing: '+lifeOf(k).n+'">'+art[k]+'</svg>'
}
let lifeOpen={}
function lifePane(id){
 let list=lifeThemes(id),k=list.includes(lifeOpen[id])?lifeOpen[id]:list[0]
 return '<div class=ltabs role=group aria-label="Everyday life themes">'+list.map(t=>'<button aria-pressed='+(t===k)+' data-life='+t+' onclick="lifePick(\''+id+'\',\''+t+'\')">'+icon(t)+lifeOf(t).short+'</button>').join('')+'</div><div id=lifeBox>'+lifeTheme(id,k)+'</div>'
}
function lifePick(id,t){lifeOpen={[id]:t};for(let b of document.querySelectorAll('[data-life]'))b.setAttribute('aria-pressed',b.dataset.life===t);$('#lifeBox').innerHTML=lifeTheme(id,t)}
function lifeTheme(id,k){
 let t=lifeOf(k),here=lifeAt[id]?.[k],own=prim.filter(p=>p.th.includes(k)),near=primFor(id),mine=own.filter(p=>near.includes(p)),rest=own.filter(p=>!near.includes(p)),name=primPlace(id)
 return '<h3>'+t.n+'</h3>'+lifeArt(k)+'<p class="sub lcap">A drawing by this atlas, not a find.</p>'+(here?'<p class=here><b>At '+name+'</b> '+here+'</p>':'<p class="sub here none">No find of this kind from '+name+' is used here. The notes below are about the country as a whole.</p>')
 +'<p>'+t.lead+'</p><ul class=lfacts>'+t.f.map(([w,x,n,u])=>'<li><i class="ltag w'+w+'">'+factWhen[w]+'</i> '+x+' '+outLink(n,u)+'</li>').join('')+'</ul><p class="sub order"><b>What is not known.</b> '+t.gap+'</p>'
 +(mine.length?'<h3>Cards for this place</h3>'+mine.map(p=>primCard(p,false,id)).join(''):'')+(rest.length?'<h3>More on this theme</h3>'+rest.map(p=>'<button class="entry prow t'+p.e[0]+'" onclick="primOpen(\''+p.id+'\')">'+p.n+'<span>'+primKinds[p.k]+' · '+p.d+'</span></button>').join(''):'')
}

function recPane(id){
 let r=libOf(id),f=r.f,own=primFor(id),row=(t,v,d)=>'<dt>'+t+'</dt><dd><b>'+v+'</b>'+(d?'<span>'+d+'</span>':'')+'</dd>',u=[...(f.by?[f.by]:[]),...(f.u||[]),...(r.pin?catalog[id].slice(0,4).map(j=>bibliography[j]):[])]
 return '<p class=sub>The entry for this place in the site library. It keeps what was found apart from what is drawn.</p><div class=vr><p><b>What stands on evidence</b>'+heldBy(r)+'</p><p><b>What this map draws</b>'+drawnBy(r)+'</p></div>'
 +'<dl class=rec>'+row('Period',r.per)+row('About 16 BC to AD 43',...eraNames[r.era])+row('Site class',...siteClasses[r.cls])+row('How buildings are placed',...basisNames[r.base])+row('Remains today',...leftNames[r.left])
 +row('Coordinate',coordNames[r.co][0],(r.at&&r.co!=='-'?(+r.at[0]).toFixed(5)+'° N, '+(+r.at[1]).toFixed(5)+'° E. ':'')+coordNames[r.co][1])+row('Certainty of the place',...surety[f.c])+row('In the story',...scopeNames[r.scope])+'<dt>Evidence label</dt><dd>'+tierLine(f)+'</dd>'
 +'<dt>Primary sources</dt><dd>'+(own.length?own.map(p=>'<button class=chip onclick="primOpen(\''+p.id+'\')">'+p.n+'</button>').join(''):'<span>No primary source card belongs to this place.</span>')+'</dd></dl>'+(u.length?'<h3>Links</h3>'+linkList(u):'')+'<button onclick="libraryPanel()">Open the site library</button>'
}
const lf={q:'',era:'',reg:'',left:'',sure:'',tier:'',cls:'',scope:'',base:''}
const lfText=r=>r.text||(r.text=plain([r.name,r.id,r.per,regionNames[r.reg],siteClasses[r.cls][0],leftNames[r.left][0],scopeNames[r.scope][0],tierOf(r.f).name,r.f.w||'',r.f.then||'',(r.f.r||[]).join(' '),primFor(r.id).map(p=>p.n).join(' ')].join(' ')))
const lfKept=()=>{let w=plain(lf.q).split(/\s+/).filter(Boolean);return siteLibrary.filter(r=>(!lf.era||r.era===lf.era)&&(!lf.reg||r.reg===lf.reg)&&(!lf.left||r.left===lf.left)&&(!lf.sure||r.f.c===lf.sure)&&(!lf.tier||r.f.e[0]===lf.tier)&&(!lf.cls||r.cls===lf.cls)&&(!lf.scope||r.scope===lf.scope)&&(!lf.base||r.base===lf.base)&&w.every(x=>lfText(r).includes(x)))}
function libraryPanel(preset){
 if(dlg.open)dlg.close()
 if(preset)Object.assign(lf,{q:'',era:'',reg:'',left:'',sure:'',tier:'',cls:'',scope:'',base:''},preset)
 let opts=o=>Object.entries(o).map(([k,v])=>[k,Array.isArray(v)?v[0]:v]),n=k=>siteLibrary.filter(r=>r.cls===k).length
 show('Site library','<p class=sub>All '+siteLibrary.length+' places of the atlas, from Egypt to Syria. Each row says what rests on evidence and what is only drawn. It lists the sites this atlas has checked, not every site of the region.</p>'
 +'<div class=lkey role=group aria-label="Site class">'+Object.entries(siteClasses).map(([k,v])=>'<button data-cls='+k+' onclick="lfClass(\''+k+'\')"><b>'+n(k)+'</b>'+v[0]+'</button>').join('')+'</div>'
 +'<div class=fgrid><label class="fbox wide"><span>Search</span><input id=lq type=search autocomplete=off spellcheck=false placeholder="Masada, synagogue, Decapolis, coin" value="'+lf.q.replace(/[&"<]/g,'')+'"></label></div>'+foldBox(lf.era||lf.reg||lf.left||lf.sure||lf.tier||lf.scope||lf.base,
 pickBox('era','In use 16 BC to AD 43','Any period',lf.era,opts(eraNames),'lfSet')+pickBox('reg','Region','Every region',lf.reg,opts(regionNames),'lfSet')+pickBox('left','Remains today','Any remains',lf.left,opts(leftNames),'lfSet')+pickBox('sure','Certainty','Any certainty',lf.sure,opts(surety),'lfSet')
 +pickBox('tier','Source type','Every source type',lf.tier,opts(tiers).filter(([k])=>siteLibrary.some(r=>r.f.e[0]===k)),'lfSet')+pickBox('scope','In the story','Any part',lf.scope,opts(scopeNames),'lfSet')+pickBox('base','How it is drawn','Any way',lf.base,opts(basisNames),'lfSet'))
 +'<p class=tnrow><b>Then &amp; Now</b> '+tnPlaces.map(p=>'<button class=chip onclick="openGuide(\''+p.pl[0]+'\',\'tn\')">'+p.n+'</button>').join('')+'</p>'
 +'<div id=lList></div><p class=sub><button class=text onclick="libraryExport(this)">'+(inApp?'Copy the library as JSON':'Download the library as JSON')+'</button></p><div class=filterbar><p id=lCount role=status></p><button id=lClear onclick="libraryPanel({})">Clear</button><button class=primary id=lMap onclick="libOnMap(lfKept().map(r=>r.id),\'Library\')">Show on map</button></div>')
 dlg.className='lib sites';$('#lq').oninput=e=>{lf.q=e.target.value;lfList()};lfList()
}
function lfSet(el){lf[el.dataset.f]=el.value;lfList()}
function lfClass(k){lf.cls=lf.cls===k?'':k;lfList()}
function lfList(){
 let list=lfKept()
 for(let b of document.querySelectorAll('[data-cls]'))b.setAttribute('aria-pressed',lf.cls===b.dataset.cls)
 $('#lList').innerHTML=Object.entries(regionNames).map(([k,t])=>{let part=list.filter(r=>r.reg===k);return part.length?'<h3>'+t+' · '+part.length+'</h3>'+part.map(r=>'<button class="entry lrow" onclick="openGuide(\''+r.id+'\',\'rec\')">'+sign(r.f.c)+r.name+'<span class=ltags>'+tag('',siteClasses[r.cls][0],'c'+r.cls)+tag('',leftNames[r.left][0]==='Unknown'?'Remains unknown':leftNames[r.left][0])+tag('',scopeNames[r.scope][0],'s'+r.scope)+'</span><span><b>Evidence</b> '+heldBy(r,1)+'</span><span><b>Drawn</b> '+drawnBy(r)+'</span></button>').join(''):''}).join('')||'<p>Nothing matches. Clear a choice.</p>'
 foldNote({...lf,cls:''});$('#lCount').textContent=list.length+' of '+siteLibrary.length+' places';$('#lClear').disabled=!Object.values(lf).some(Boolean);$('#lMap').disabled=!list.length
}
const libraryJson=()=>JSON.stringify({name:'The Gospel Atlas · site library',version:'6.5',window:'about 16 BC to AD 43',entries:siteLibrary.map(r=>({id:r.id,name:r.name,region:regionNames[r.reg],periodRange:r.per,eraOverlap:eraNames[r.era][0],siteClass:{E:'excavated',S:'surveyed',T:'textual-only',P:'tradition'}[r.cls],buildingPlacementBasis:basisNames[r.base][0],remainsToday:{V:'visible',B:'buried',D:'destroyed',S:'submerged',U:'unknown'}[r.left],coordConfidence:coordNames[r.co][0],latitude:r.at&&r.co!=='-'?+r.at[0]:null,longitude:r.at&&r.co!=='-'?+r.at[1]:null,certainty:surety[r.f.c][0],scope:scopeNames[r.scope][0],evidenceBadge:tierOf(r.f).name,primarySources:primFor(r.id).map(p=>p.n),links:[...(r.f.by?[r.f.by]:[]),...(r.f.u||[])].map(u=>({title:u[0],url:u[1]}))}))},null,1)
function libraryExport(b){
 if(inApp)return copyText(b,libraryJson())
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([libraryJson()],{type:'application/json'}));a.download='gospel-atlas-site-library.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function libOnMap(ids,name){
 libOn=new Set(ids.map(id=>cards[id]&&gps[id]?cards[id]:siteOf(id)).filter(Boolean));libName=name;syncFilter();showKept()
 say(libOn.size+' places on the map. Clear the filter to see all.')
}
{let original=mapOptions;mapOptions=function(){original();$('section .choices')?.insertAdjacentHTML('beforeend','<button onclick="libraryPanel()">Site library</button>')}}
{let original=atlasIndex;atlasIndex=function(){
 let out=original(),add=(type,name,note,more,act)=>out.push({type,name,note,act,head:plain(name),text:plain(name+' '+note+' '+more)})
 for(let p of prim)add('source',p.n,tierOf(p).name+' · '+p.d,primKinds[p.k]+' '+p.sum+' '+p.coll+' '+p.r.join(' ')+' '+p.pl.map(primPlace).join(' '),()=>primOpen(p.id))
 for(let t of life)add('source',t.n,'Everyday life',t.lead,()=>openGuide(t.id==='boat'?'Galilee':t.id==='pure'?'Magdala':'Jerusalem','life',lifeOpen={[t.id==='boat'?'Galilee':t.id==='pure'?'Magdala':'Jerusalem']:t.id}))
 return out
}}
{let original=method;method=function(){original();let d=document.createElement('div');d.innerHTML='<h3>Source cards, site library and Then &amp; Now</h3><p class=sub>A source card asks three things apart: whether an object or text is authentic, whether it fixes a place, and whether it confirms an event of the Gospels. The site library gives every place its period, its class, what is left, how sure its point is and what the map only draws. The Then &amp; Now plans use the mapped outlines of this atlas and published sizes. No photograph and no plan of an excavator was copied.</p><div class=actions><button onclick="primIndex()">Primary sources</button><button onclick="libraryPanel()">Site library</button></div>';let k=$('section .keyhelp');k?k.before(d):$('section').append(d)}}

const tnBasis={M:'Mapped outline',S:'Published size',W:'Placed by description',D:'Proposed, debated',X:'Not drawn'}
const tnInk={base:['#f1e4c3','#5b3d1c',2.6],size:['#e9d5a6','#5b3d1c',1.5],est:['#f6ead0','#8f3f1b',1.6,'6 4'],prop:['none','#8f3f1b',2,'4 4'],street:['#d3bf92','#8b744c',1],streetq:['none','#8b744c',1.4,'5 4'],water:['#7fb3b1','#3e6f6d',1.2],sea:['#8fc0bd','#3e6f6d',1.2],garden:['#a9b06d','#5f6a32',1.2],dark:['#6b4a24','#4a3014',1],hatch:['#c9a878','#5b3d1c',1.2],line:['none','#5b3d1c',1.4],
 nbase:['#dde3da','#135450',2.6],stand:['#b3c4c1','#135450',1.7],later:['#8da4ae','#274a52',1.5],ghost:['none','#6f6d58',1.3,'4 4'],ndark:['#4f6a68','#22403d',1],nwater:['#86aab8','#3b5f6d',1.2],lawn:['#a9c48c','#5d7a42',1.2],nstreet:['#c5c8bb','#6f7b6d',1],nline:['none','#135450',1.4],under:['#86aab866','#3b5f6d',1.4,'5 4']}
const tnMount=[[0,0],[277.5,45.9],[253,279],[245,358],[230.8,488],[230.3,513.3],[-87.5,483.8],[-81.7,456],[-67.5,386],[-54,315],[-40,239],[-30.8,178],[-24.5,142],[-14,83],[-4.3,28]]
const tnA=(a,b)=>[a*.9866-b*.178,a*.1632+b*.984],tnBox=(a,b,c,d)=>[tnA(a,c),tnA(b,c),tnA(b,d),tnA(a,d)]
const rect=(x,y,w,h,turn=0)=>{let r=turn*Math.PI/180,C=Math.cos(r),S=Math.sin(r);return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([a,b])=>[x+a*C-b*S,y+a*S+b*C])}
const ngon=(x,y,across,n=8,turn=22.5)=>[...Array(n).keys()].map(j=>{let a=(j*360/n+turn)*Math.PI/180,r=across/2/Math.cos(Math.PI/n);return [x+Math.cos(a)*r,y+Math.sin(a)*r]})
const row=(a,b,n)=>[...Array(n).keys()].map(j=>[a[0]+(b[0]-a[0])*j/(n-1),a[1]+(b[1]-a[1])*j/(n-1)])
const tnSquare=[[269.9,118.7],[8.9,91.3],[-18.5,352.3],[242.5,379.7]]
const tnCoast=[[-150,480],[-152,350],[-170,240],[-172,150],[-184,60],[-186,-6],[-206,-120],[-226,-240],[-232,-300],[-297,-298],[-303,-324],[-293,-334],[-262,-350],[-238,-354],[-196,-400],[-176,-470],[-170,-540]]
const tnTheatre=[[-142.6,-446.2],[-148.7,-469.6],[-143.2,-471],[-142.7,-477.4],[-128.9,-478],[-117,-475.4],[-105.8,-467.1],[-98.8,-458.1],[-92.5,-443.8],[-92.4,-429.3],[-95.1,-418.6],[-102.1,-406.5],[-118.4,-395.4],[-129.1,-420.7],[-121.1,-432.7],[-124.8,-443],[-133.8,-446.6]],tnPalace=[[-300.9,-324.2],[-292.9,-332.8],[-262.7,-348.3],[-238.7,-352.8],[-232.4,-308.7],[-297.4,-299.2]],tnTrack=[[-155.1,-198.8],[-175.3,-194.8],[-166.7,-153.6],[-152.1,-157.1],[-149.1,-146.6],[-144,-148.1],[-131.4,-81.9],[-144.5,-80.4],[-136.5,-38.2],[-124.4,-42.7],[-121.9,-23.2],[-126.9,-20.2],[-143,-12.6],[-156.6,-11.1],[-174.8,-9.6],[-224.1,-277.1],[-221.6,-292.6],[-211.5,-302.6],[-196.9,-306.2],[-186.8,-306.2],[-180.8,-303.1],[-172.7,-291.1]]
const tnSouthArm=[[-172,170],[-420,170],[-455,178],[-478,205],[-486,240],[-486,345],[-446,345],[-446,240],[-440,222],[-420,210],[-172,210]],tnNorthArm=[[-152,302],[-420,302],[-420,362],[-151,362]]
const tnQumran=[[-74.8,70.7],[-93.1,65.7],[-87.2,21.4],[-78.1,21.1],[-66.7,-59.6],[-45.1,-71.7],[-16.1,-40.8],[6.7,-8],[6,32.8],[-67.4,58.3]],tnMach=[[-19.2,18.2],[28.1,-40.7],[8.9,-58],[-15.9,-67],[-55.6,-33.4],[-45.1,-28.4],[-58.8,-16.3],[-59.4,-6.7],[-52.3,6.4],[-41.5,16.5]]
const tnMag=[[9.8,-4.2],[8.5,6.7],[-3.4,5.3],[-2.1,-5.6]],tnCap=[[12.7,-.2],[10.1,13.5],[-4.6,10.8],[-2,-3]]
const tnPlaces=[
{id:'temple',n:'Temple Mount',pl:['Temple','Jerusalem','Market','trumpet','pinnacle','portico'],gps:[31.77675,35.23541],zoom:17,views:[
 {n:'Whole platform',box:[-150,325,-72,560],bar:100,
  then:[['p',tnBox(-11.5,-3,70,470),'streetq'],['p',tnBox(-11.5,-3,-6.7,70),'street'],['p',tnBox(-3,281,-6.7,0),'street'],['p',tnBox(78,142,-22,-6.7),'size'],['p',tnMount,'base'],['p',tnBox(0,281,0,32),'est'],['o',[tnA(3,6),tnA(278,6)],'line'],['o',[tnA(3,14),tnA(278,14)],'line'],['o',[tnA(3,22),tnA(278,22)],'line'],['p',tnSquare,'prop'],['p',[[94.2,231.6],[102.9,275.7],[52.9,285.6],[44.2,241.5]],'est'],['p',tnBox(-16.6,-13,12,27.2),'dark'],['p',tnBox(-13,0,12,27.2),'hatch'],['p',tnBox(103.6,116.4,-2,3),'dark'],['p',tnBox(175.8,190.3,-2,3),'dark'],
   ['n',92,430,1],['n',212,352,2],['n',73.5,258.6,3],['n',...tnA(200,16),4],['n',...tnA(-22,120),5],['n',...tnA(-32,20),6],['n',...tnA(110,-34),7],['n',293,30,8]],
  now:[['p',tnBox(-11.5,-3,-5,65),'nstreet'],['p',tnBox(78,142,-22,-6.7),'stand'],['p',tnMount,'nbase'],['p',[[-31,334],[125,366],[156,206],[18,180]],'stand'],['p',ngon(62.2,265.2,43),'later'],['c',62.2,265.2,10,'line'],['p',tnBox(92,148,0,83),'later'],['p',tnBox(-16.6,-13,12,27.2),'ndark'],['p',tnBox(110,116.4,-2,3),'ndark'],['p',tnBox(175.8,190.3,-2,3),'ndark'],['p',tnSquare,'ghost'],
   ['n',92,430,1],['n',212,352,2],['n',...tnA(-22,120),5],['n',...tnA(-32,20),6],['n',...tnA(110,-34),7],['n',293,30,8],['n',62.2,265.2,'A'],['n',...tnA(120,45),'B'],['n',130,330,'C']],
  list:[[1,'M','The walls of the platform','About 485 m on the west, 278 on the south, 468 on the east and 315 on the north by L. Ritmeyer. The same walls stand today.'],[2,'D','A square of 500 cubits','L. Ritmeyer’s proposal for the older Temple Mount, 262 m a side. Other scholars draw it elsewhere.'],[3,'W','The sanctuary','The atlas’s own estimate. Its spot is not known from a dig.'],[4,'W','The royal portico','Ran along the whole south wall, with four rows of columns. Its depth here is an estimate.'],[5,'S','The street under the west wall','About 8.5 m wide. Some 70 m of it are dug. The paving is of Pilate’s time or a little later.'],[6,'S','Robinson’s Arch','See the southwest corner.'],[7,'S','Double Gate, Triple Gate and the wide steps','The steps are 64 m wide if the west half matches the east. Both gates are walled up today.'],[8,'M','Southeast corner','One of two corners proposed for the pinnacle.']],
  today:[['A','S','Dome of the Rock','Finished about AD 691. Eight sides of about 18 m.'],['B','S','Al-Aqsa Mosque','About 83 by 56 m, against the south wall.'],['C','S','Raised platform','Its sides measure 168, 163, 159 and 138 m. How it is turned is estimated.']]},
 {n:'Southwest corner',box:[-44,62,-32,74],bar:20,
  then:[['p',tnMount,'base'],['p',tnBox(-11.5,-3,-32,90),'street'],['o',[tnA(-11.5,-32),tnA(-11.5,90)],'line'],['o',[tnA(-3,-6.7),tnA(-3,90)],'line'],['p',tnBox(-3,80,-6.7,-.4),'street'],['p',tnBox(0,120,0,32),'est'],['d',[3,11,19,27].flatMap(b=>row(tnA(5,b),tnA(75,b),11)),.9],['p',tnBox(-13,0,12,27.2),'hatch'],['o',[tnA(-13,12),tnA(0,27.2)],'line'],['o',[tnA(-13,27.2),tnA(0,12)],'line'],['p',tnBox(-16.6,-13,12,27.2),'dark'],...[13.4,17,20.6,24.2].map(b=>['p',tnBox(-14.6,-13,b,b+1.8),'size']),['c',...tnA(2.6,2.6),2.2,'prop'],
   ['n',...tnA(-6.5,19.6),6],['n',...tnA(-21,19.6),9],['n',...tnA(-7.2,50),5],['n',...tnA(40,17),4],['n',...tnA(8.6,8.4),10]],
  now:[['p',tnMount,'nbase'],['p',tnBox(-11.5,-3,-5,65),'nstreet'],['o',[tnA(-11.5,-5),tnA(-11.5,65)],'nline'],['o',[tnA(-3,-5),tnA(-3,65)],'nline'],['p',tnBox(-3,8.3,-6.7,-.4),'nstreet'],['p',tnBox(-2,0,12,27.2),'ndark'],['p',tnBox(-16.6,-13,12,27.2),'ndark'],...[13.4,17,20.6,24.2].map(b=>['p',tnBox(-14.6,-13,b,b+1.8),'nstreet']),...[[-8,31],[-5.6,34],[-9,37],[-6.4,40],[-9.4,43],[-5.4,29]].map(([a,b])=>['p',rect(...tnA(a,b),2.4,1.7,a*40),'stand']),['p',tnBox(-13,-2,12,27.2),'ghost'],['c',...tnA(-1.4,-1.2),1.1,'ndark'],
   ['n',...tnA(-6.5,19.6),6],['n',...tnA(-21,19.6),9],['n',...tnA(-7.2,50),5],['n',...tnA(5.4,-12),10]],
  list:[[6,'S','Robinson’s Arch','It sprang 12 m north of the corner, spanned 13 m and hung 17.5 m over the street. Today a few stones of it stick out of the wall. The stairs that led down from it are not drawn.'],[9,'S','Its pier','15.2 by 3.6 m, 13 m from the wall. Four small rooms opened on the street, probably shops. About 5 m of its height is left.'],[5,'S','The paved street','8.5 m between its curbs. Fallen blocks lie on it today. Those drawn here only show the idea.'],[4,'W','End of the royal portico','Gone. The columns are drawn evenly, not measured.'],[10,'W','The trumpeters’ place','Then: probably on top of this corner. The stone was found about 1.5 m from the corner, on the street. It is in the Israel Museum.']],today:[]},
 {n:'Southeast corner',box:[160,304,-8,136],bar:20,
  then:[['p',tnBox(150,300,-6.7,0),'street'],['p',tnMount,'base'],['p',tnBox(120,281,0,32),'est'],['d',[3,11,19,27].flatMap(b=>row(tnA(140,b),tnA(274,b),20)),.9],['p',tnBox(175.8,190.3,-1.6,2),'dark'],['o',[[274.1,78],[266,77.2]],'line'],['p',tnSquare,'prop'],
   ['n',...tnA(183,-9),7],['n',...tnA(245,16),4],['n',287,80,11],['n',290,44,8],['n',...tnA(219,86),2]],
  now:[['p',tnMount,'nbase'],['p',tnBox(175.8,190.3,-1.6,2),'ndark'],['o',[[274.1,78],[266,77.2]],'nline'],['p',tnSquare,'ghost'],['n',...tnA(183,-9),7],['n',287,80,11],['n',290,44,8]],
  list:[[8,'M','The southeast corner','The wall is about 47 to 48 m high here by one measure. Josephus says that a person who looked down from the portico grew dizzy.'],[4,'W','End of the royal portico','Gone. The columns are drawn evenly, not measured.'],[11,'S','The seam','A straight joint in the east wall, 32 m north of the corner. South of it the Mount was made longer. It can be seen today.'],[7,'S','Triple Gate','About 14.5 m wide and 90 m from this corner. Walled up today. Part of the old threshold is left.'],[2,'D','Corner of the 500-cubit square','L. Ritmeyer’s proposal, at a slight bend in the wall 73 m from the corner.']],today:[]}],
 see:'The southwest corner, the stub of Robinson’s Arch and its pier, the paved street with its fallen stones, and the wide steps can be walked in the archaeological park. Above them stand Al-Aqsa and the Dome of the Rock.',
 made:'The white limestone steps are modern and the gray ones are old. The royal portico, the full arch, the trumpeters’ parapet and the 500-cubit square are scholars’ drawings.',
 u:[['Robinson’s Arch · Jerusalem Archaeological Park','http://www.archpark.org.il/article.asp?id=62'],['The southern steps and gates · Jerusalem Archaeological Park','http://www.archpark.org.il/article.asp?id=70'],['The Temple Mount in the Herodian period · L. Ritmeyer','https://www.ritmeyer.com/2014/11/24/the-temple-mount-in-the-herodian-period-37-bc-70-ad/'],['The Trumpeting Place stone · Israel Museum','https://www.imj.org.il/en/node/6580950']]},
{id:'capernaum',n:'Capernaum',pl:['Capernaum','capsyn'],gps:[32.88102,35.57544],zoom:19,views:[{n:'Synagogue and house',box:[-34,46,-28,80],bar:20,
 then:[['p',rect(3.3,57.5,18.5,24.2),'prop'],['p',rect(3.3,57.5,16.1,21.8),'prop'],['p',[[18,-28],[21,-28],[21,42],[18,42]],'streetq'],['p',tnCap,'est'],['p',rect(4,5,5.8,6.45,-10),'size'],['t',-18,-14,'to the lake ↓'],
  ['n',3.3,57.5,1],['n',4,5,2],['n',-8,14,3],['n',27,20,4]],
 now:[['p',rect(4,5,27,27),'ghost'],['p',rect(3.3,57.5,18.65,24.4),'stand'],['p',[[12.7,45.3],[23.7,45.3],[23.7,65.8],[12.7,65.8]],'nstreet'],['p',[[-6,41.3],[23.7,41.3],[23.7,45.3],[-6,45.3]],'nstreet'],['d',[...row([-2.2,48.5],[-2.2,65],7),...row([8.8,48.5],[8.8,65],7),[1.5,66.2],[5.1,66.2]],.75],['p',ngon(4,5,16.5),'later'],['p',ngon(4,5,8),'nbase'],['p',[[18,-28],[21,-28],[21,42],[18,42]],'nstreet'],['t',-18,-14,'to the lake ↓'],
  ['n',3.3,57.5,1],['n',4,5,2],['n',-12.5,-6,'A'],['n',27,20,4]],
 list:[[1,'D','The synagogue','Then: basalt walls about 24.2 by 18.5 m, under the later building. One excavator took them as the synagogue of Jesus’ time, the other did not. Now: the white hall, about 24.4 by 18.65 m, of the late fourth to sixth century. Scholars differ on the date.'],[2,'S','The room shown as Peter’s','About 5.8 by 6.45 m. That it was his is an old tradition, not a proof. An eight-sided church of the fifth century, 16.5 m across, was built over it.'],[3,'W','The house around it','The atlas’s own estimate. Reports speak of four or five rooms around a court.'],[4,'W','The main street','It ran north and south past the house. About 110 m are dug. Its width is not given on the pages read.']],
 today:[['A','S','Enclosure of the fourth century','About 27 by 27 m around the house. A church of 1990 on eight pillars now hangs over the room. Its size is not given on the pages read, so it is not drawn.']]}],
 see:'The white limestone synagogue with black basalt walls at its foot, low basalt house walls, and a modern church over the room shown as Peter’s.',
 made:'Part of the synagogue was put back up from 1976 with its own fallen blocks. The synagogue of the first century and the look of its houses are proposals.',
 u:[['Capernaum · Custody of the Holy Land','https://www.custodia.org/en/sanctuaries/capernaum'],['Capernaum synagogue · Kinneret College catalog','https://synagogues.kinneret.ac.il/synagogues/capernaum/'],['An archaeological survey of the village · BYU (PDF)','https://rsc.byu.edu/sites/default/files/pub_content/pdf/Simon_Peter_in_Capernaum_An_Archaeological_Survey_of_the_First-Century_Village.pdf']]},
{id:'magdala',n:'Magdala',pl:['Magdala'],gps:[32.827,35.5136],zoom:19,views:[{n:'Synagogue',box:[-14,18,-15,14],bar:5,
 then:[['p',[[-2.1,-5.6],[-3.4,5.3],[-8.4,4.7],[-7.1,-6.2]],'est'],['p',[[-2.1,-5.6],[5,-4.75],[5.5,-8.7],[-1.6,-9.55]],'est'],['p',tnMag,'est'],['p',rect(3.2,.55,9.2,8.2,-6.8),'line'],['p',rect(3.2,.55,6,5,-6.8),'line'],['d',[[1.2,2.9],[3,3.1],[4.8,3.3],[1.7,-2.3],[3.5,-2.1],[5.3,-1.9]],.38],['p',rect(3.2,.55,.75,.6,-6.8),'dark'],
  ['n',7.4,-1.6,1],['n',4.6,1.3,2],['n',-5.3,-.6,3],['n',2,-7.2,4]],
 now:[['p',[[-2.1,-5.6],[-3.4,5.3],[-8.4,4.7],[-7.1,-6.2]],'stand'],['p',[[-2.1,-5.6],[5,-4.75],[5.5,-8.7],[-1.6,-9.55]],'stand'],['p',tnMag,'stand'],['p',rect(3.2,.55,9.2,8.2,-6.8),'nline'],['d',[[1.2,2.9],[4.8,3.3],[1.7,-2.3],[5.3,-1.9]],.38],['p',rect(3.2,.55,.75,.6,-6.8),'later'],
  ['n',7.4,-1.6,1],['n',4.6,1.3,2],['n',-5.3,-.6,3],['n',2,-7.2,4]],
 list:[[1,'S','The main hall','Drawn as 11 by 12 m from its published area of about 120 square meters. Benches ran along the walls and six columns held the roof. The mosaic seen today is later than AD 43.'],[2,'W','The carved stone','It stood in the middle of the hall. The stone there today is a copy.'],[3,'W','Entrance hall','On the west side. Its size is not published on the pages read. A new study argues for a main door on the south.'],[4,'W','Small room','On the south side, perhaps for scrolls. Its size is not published on the pages read.']],today:[]},
 {n:'Town and harbor',box:[-24,250,-146,44],bar:50,
 then:[['p',[[196,-150],[250,-150],[250,44],[200,44],[193,-20],[190,-66],[196,-90]],'sea'],['o',[[196,-150],[196,-90],[190,-66],[193,-20],[200,44]],'line'],['p',tnMag,'size'],['p',rect(6,-34,22,18,-6.8),'est'],['p',rect(0,-72,20.5,20.5,-6.8),'size'],['p',rect(23.5,-95,17.9,17.9,-6.8),'size'],['p',rect(94,-95,21.9,21.9,-6.8),'size'],['p',rect(182,-95,17,17,-6.8),'size'],['p',rect(180,-52,26,28),'water'],
  ['n',20,2,1],['n',26,-34,5],['n',0,-72,'a'],['n',23.5,-95,'b'],['n',94,-95,'c'],['n',182,-95,'d'],['n',180,-52,6],['t',216,20,'the lake']],
 now:[['p',tnMag,'stand'],['p',rect(6,-34,22,18,-6.8),'stand'],['p',rect(0,-72,20.5,20.5,-6.8),'stand'],['p',rect(23.5,-95,17.9,17.9,-6.8),'stand'],['p',rect(94,-95,21.9,21.9,-6.8),'stand'],['p',rect(182,-95,17,17,-6.8),'stand'],['p',rect(180,-52,26,28),'ghost'],['o',[[196,-150],[196,-90],[190,-66],[193,-20],[200,44]],'ghost'],['t',214,20,'dry land'],
  ['n',20,2,1],['n',26,-34,5],['n',0,-72,'a'],['n',23.5,-95,'b'],['n',94,-95,'c'],['n',182,-95,'d'],['n',180,-52,6]],
 list:[[1,'S','The synagogue','See the first plan.'],[5,'W','Shops','South of the synagogue. The outline only marks the spot.'],['a–d','S','Dig areas A to D','Houses, streets and ritual baths, dug from 2010 to 2012. Their distances are published. Each square has the published area, not the true shape.'],[6,'W','The harbor','About 20 m north of area D. The shore of that time is a rough line. The harbor has filled with silt and lies on dry land. In the south of the town the old quay is about 250 m from today’s water.']],today:[]}],
 see:'The low walls, benches, column pieces and part of the mosaic of the synagogue, with streets, shops and ritual baths, and a church of 2014 by the lake.',
 made:'The stone in the synagogue is a copy and the west entrance was rebuilt by 2017. Any roof, full column or shore line is drawn from the finds. No Gospel tells of a visit of Jesus to this town.',
 u:[['Archaeology · Magdala','https://www.magdala.org/archaeology'],['Migdal synagogue · Kinneret College catalog','https://synagogues.kinneret.ac.il/synagogues/migdal/'],['The Magdala Archaeological Project · ʿAtiqot 90 (PDF)','https://www.anahuac.mx/mexico/EscuelasyFacultades/educacion/sites/default/files/inline-files/The-Magdala-Archaeological-Project.pdf']]},
{id:'caesarea',n:'Caesarea',pl:['Caesarea'],gps:[32.49963,34.89348],zoom:16,views:[{n:'Harbor and palace',box:[-540,120,-500,470],bar:200,
 then:[['p',[[-540,480],...tnCoast,[-540,-540]],'sea'],['p',[[-150,150],[-50,150],[-50,350],[-150,350]],'water'],['p',tnSouthArm,'size'],['p',tnNorthArm,'size'],['p',rect(5,250,90,100),'size'],['p',rect(2,250,46.2,28.5,28),'est'],['p',tnTrack,'base'],['p',[[-303,-300],[-128,-326],[-136,-380],[-310,-354]],'est'],['p',tnPalace,'base'],['p',rect(-268,-326,35,18,-8),'water'],['p',tnTheatre,'base'],
  ['n',-320,190,1],['n',-290,332,1],['n',-434,396,2],['n',-100,250,3],['n',32,280,4],['n',-160,-90,5],['n',-330,-318,6],['n',-108,-436,7],['t',-486,-60,'the sea']],
 now:[['p',[[-540,480],...tnCoast,[-540,-540]],'nwater'],['p',[[-150,150],[-50,150],[-50,350],[-150,350]],'lawn'],['p',tnSouthArm,'under'],['p',tnNorthArm,'under'],['p',rect(5,250,90,100),'stand'],['p',rect(-60,240,230,520),'ghost'],['p',tnTrack,'nbase'],['p',tnPalace,'nbase'],['p',rect(-268,-326,35,18,-8),'nwater'],['p',tnTheatre,'nbase'],
  ['n',-320,190,1],['n',-290,332,1],['n',-100,250,3],['n',32,280,4],['n',-160,-90,5],['n',-330,-318,6],['n',-108,-436,7],['n',20,40,'A'],['t',-486,-60,'the sea']],
 list:[[1,'S','The two breakwaters','Drawn from a survey of 1983: the south arm about 480 m long, the north arm about 280 m. A study of 2025 gives 650 and 250 m. Where they start is approximate. Now: the outer harbor lies under about 5 m of water. Its date and cause are disputed.'],[2,'S','The entrance','From the north, 20 to 30 m wide.'],[3,'S','The inner basin','About 200 by 100 m. It is a lawn today.'],[4,'S','Temple of Rome and Augustus','A platform of about 90 by 100 m above the harbor. Philo says that Pilate’s shields were moved to the temple of Augustus here.'],[5,'M','The track by the sea','Herod’s circus, about 300 m long.'],[6,'M','The palace on the point','Its pool is cut in the rock, 35 by 18 m. The dashed line shows the largest size published, 175 by 54 m. Part of it may be of the first Roman governors.'],[7,'M','The theater','The Pilate stone was found here in 1961, reused as a step. Where it first stood is not known.']],
 today:[['A','S','The Crusader town','Walls of 1251 around about 12 hectares. The size is published and the position is approximate. The small harbor of today is not drawn, because no measure was found.']]}],
 see:'A restored theater, the track by the shore, the rock-cut pool of the palace, Crusader walls and a gate, lawns where ships once lay, and a small port with restaurants.',
 made:'An Italian mission restored the theater in the 1960s. The moles, the temple and the palace halls are drawn from published sizes.',
 u:[['Caesarea National Park','https://en.parks.org.il/reserve-park/caesarea-national-park/'],['The harbor in 1983 · Hohlfelder and others (PDF)','https://ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Levant/Caesarea-Hohlfelder1983.pdf'],['The harbor in 2025 · Gambash and others, open access','https://www.mdpi.com/2077-1312/13/5/940/html'],['The Pilate stone · Israel Museum','https://www.imj.org.il/en/node/6580989']]},
{id:'jericho',n:'Jericho palaces',pl:['winter','Jericho'],gps:[31.85336,35.43528],zoom:17,loose:1,views:[{n:'Palaces on both banks',box:[-112,176,-246,122],bar:50,
 then:[['p',[[-112,-12],[-40,-7],[30,-12],[110,-6],[176,-10],[176,9],[110,12],[30,7],[-40,12],[-112,8]],'street'],['p',rect(76,40,32,18),'water'],['p',rect(77,78,34,28),'size'],['p',rect(-45,32,29,19),'size'],['p',rect(-18,32,19.1,18.7),'garden'],['c',4,30,4,'size'],['p',[[-22,-20],[-16,-20],[-16,20],[-22,20]],'est'],['p',rect(-33,-41,113.67,37.27),'garden'],['p',rect(36,-52,20.5,19.5),'size'],['c',36,-52,7.8,'est'],['p',rect(104,-66,90,40,-30),'water'],['p',rect(-20,-182,87,46),'size'],
  ['n',-68,32,1],['n',-18,32,2],['n',12,42,3],['n',-33,-41,4],['n',36,-76,5],['n',104,-66,6],['n',76,40,7],['n',77,78,7],['n',-20,-182,8],['t',150,18,'Wadi Qelt']],
 now:[['p',[[-112,-12],[-40,-7],[30,-12],[110,-6],[176,-10],[176,9],[110,12],[30,7],[-40,12],[-112,8]],'nstreet'],['p',rect(76,40,32,18),'ghost'],['p',rect(77,78,34,28),'ghost'],['p',rect(-45,32,29,19),'stand'],['d',[...row([-57,38],[-34,38],7),...row([-57,26],[-34,26],7)],.9],['p',rect(-18,32,19.1,18.7),'ghost'],['c',4,30,4,'stand'],['p',rect(-33,-41,113.67,37.27),'ghost'],['c',36,-52,14,'stand'],['p',rect(104,-66,90,40,-30),'ghost'],['p',rect(-20,-182,87,46),'ghost'],['c',28,92,22,'stand'],
  ['n',-68,32,1],['n',-18,32,2],['n',12,42,3],['n',-33,-41,4],['n',36,-76,5],['n',104,-66,6],['n',76,40,7],['n',-20,-182,8],['n',28,92,'A'],['t',150,18,'Wadi Qelt']],
 list:[[1,'S','Great hall of the third palace','29 by 19 m. Column stumps can be seen today.'],[2,'S','Court with Ionic columns','About 19 by 19 m. Its floor tiles are gone.'],[3,'S','Round hot room of the baths','8 m across. Part of the bathhouse can be seen.'],[4,'S','Sunken garden','About 114 by 37 m by its excavator, or 145 by 40 m elsewhere. Mostly not dug.'],[5,'S','Mound with a round hall','A frame of 20.5 by 19.5 m with a hall 15 to 16 m across, above the east end of the garden. A bare mound today.'],[6,'S','Great pool','90 by 40 m, east of the garden and turned by about 30°.'],[7,'S','Second palace','A pool of 32 by 18 m and a court of 34 by 28 m on the north bank.'],[8,'S','First palace','87 by 46 m on the south bank.']],
 today:[['A','W','The northern mound','An older palace of the Hasmoneans stood on a mound 15 m high. Its place here is approximate.']]}],
 see:'Low walls on both banks, part of a Roman-style bathhouse, column stumps of the great hall and two bare mounds. Most of the dig was covered again to protect it.',
 made:'The sizes are published. How the parts lie to each other is only schematic, because no source read here prints a plan with bearings. Josephus says that one palace burned after Herod’s death and was rebuilt. He does not say which.',
 u:[['Palaces of Tulul Abu el-ʿAlayiq · UNESCO tentative list','https://whc.unesco.org/en/tentativelists/6947/'],['The sunken garden · Gardens of the Roman Empire','https://roman-gardens.github.io/place/judaea/jericho/herodian_third_palace_sunken_garden'],['The Winter Palace of King Herod · Jewish Virtual Library','https://www.jewishvirtuallibrary.org/jericho-the-winter-palace-of-king-herod']]},
{id:'qumran',n:'Qumran',pl:['Qumran'],gps:[31.74093,35.45941],zoom:18,views:[{n:'The settlement',box:[-118,66,-96,92],bar:50,
 then:[['p',tnQumran,'base'],['p',rect(-12,-1,37,37),'size'],['p',rect(-25.5,12.5,10,10),'dark'],['p',rect(-20,-31,22,4.5),'size'],['p',rect(-3,-26,7,5),'water'],['p',rect(-55,-44,8,6),'water'],['c',-57,-28,3.4,'water'],['p',[[38,-60],[66,-60],[66,60],[38,60]],'streetq'],['o',[[-68,-52],[-92,-68]],'line'],['t',-97,-62,'cave 4,'],['t',-97,-69,'80 m'],['t',14,82,'cave 1 ↑ 1 km or more'],
  ['n',-10,0,1],['n',-25.5,12.5,2],['n',-34,-37,3],['n',6,-26,4],['n',-66,-36,4],['n',52,0,5],['n',-79,48,6]],
 now:[['p',tnQumran,'nbase'],['p',rect(-12,-1,37,37),'stand'],['p',rect(-25.5,12.5,10,10),'ndark'],['p',rect(-20,-31,22,4.5),'stand'],['p',rect(-3,-26,7,5),'ndark'],['p',rect(-55,-44,8,6),'ndark'],['c',-57,-28,3.4,'ndark'],['p',[[38,-60],[66,-60],[66,60],[38,60]],'ghost'],['o',[[-68,-52],[-92,-68]],'nline'],['t',-97,-62,'cave 4,'],['t',-97,-69,'80 m'],
  ['n',-10,0,1],['n',-25.5,12.5,2],['n',-34,-37,3],['n',6,-26,4],['n',-66,-36,4],['n',52,0,5],['n',-79,48,6]],
 list:[[6,'M','The dig area','The outline mapped today. The buildings are said to cover about 100 by 80 m.'],[1,'S','Main building','About 37 m square, with the writing room of the usual theory on its upper floor. That floor is gone.'],[2,'W','The tower','At its northwest corner. It still stands up to about 4.5 m. Its width is not given on the pages read.'],[3,'S','The long room','22 by 4.5 m, on the south side, beside a store of more than 1,000 dishes.'],[4,'W','Pools and cisterns','Sixteen in all. Scholars count ten of them, or fewer, as ritual baths. Their sizes here only mark the spot.'],[5,'W','The cemetery','It begins 30 to 40 m east. More than 1,100 graves.']],today:[]}],
 see:'Low stone walls, the stump of the tower, stepped pools and channels, and cave 4 across the ravine. The scrolls are in Jerusalem.',
 made:'The spots inside the mapped outline follow the reports in words. The tower on the main map stands about 16 m farther east, which shows how rough both are. Walls were restored in 2020 and 2021, by one popular source.',
 u:[['Qumran Park, brochure · Israel Nature and Parks Authority (PDF)','https://static.parks.org.il/wp-content/uploads/2025/11/kumeran-en.pdf'],['Virtual Qumran · Hebrew University','https://virtualqumran.huji.ac.il/tour/VTAssemblyHall.htm'],['The caves · Israel Antiquities Authority','https://www.deadseascrolls.org.il/learn-about-the-scrolls/discovery-sites']]},
{id:'machaerus',n:'Machaerus',pl:['machaerus'],gps:[31.56762,35.62431],zoom:18,views:[{n:'The hilltop',box:[-84,52,-84,40],bar:20,
 then:[['p',tnMach,'base'],['p',rect(-16,-21,25.7,25.7,42),'est'],['p',rect(-16,-21,11.75,5.4,42),'water'],['p',ngon(-25.6,-11.4,6,6),'est'],['p',rect(-20,8,9,9,42),'size'],['p',rect(-49,-4,9,9,20),'size'],['p',rect(-7,-56,9,9,20),'size'],['p',rect(17,-40,9,9,42),'size'],
  ['n',-34,-44,1],['n',-6,-13,2],['n',-13,-32,3],['n',-30.5,-4,4],['n',-20,8,5],['n',-49,-4,5]],
 now:[['p',tnMach,'nbase'],['p',rect(-16,-21,25.7,25.7,42),'stand'],['p',rect(-16,-21,11.75,5.4,42),'ndark'],['p',ngon(-25.6,-11.4,6,6),'stand'],['d',[[-9,-17],[8,-34]],1.5],['p',rect(-20,8,9,9,42),'stand'],['p',rect(-49,-4,9,9,20),'stand'],['p',ngon(-16,-22,104,9,0),'ghost'],
  ['n',-34,-44,1],['n',-13,-32,3],['n',-30.5,-4,4],['n',-20,8,5],['n',-49,-4,5],['n',5,-23,'A'],['n',34,8,'B']],
 list:[[1,'M','The hilltop','The outline mapped today. Older reports give about 100 by 60 m.'],[2,'S','Royal court','660 square meters, with columns around it. Its sides are not published on the pages read, so it is drawn as a square of that area.'],[3,'S','Cistern under the court','11.75 by 5.4 m and 9.5 m deep.'],[4,'W','Throne niche','On the northwest side of the court. Its walls can be seen.'],[5,'W','Towers','Four are known now. One on the northeast held a ritual bath with 12 steps. Two are drawn on the plan of today. All sizes and spots only mark the idea.']],
 today:[['A','W','Two columns','Raised again in 2014 from their own drums, one in the court and one in the baths. Their spots here are approximate.'],['B','W','Roman wall','A wall with many sides around the hilltop, from after AD 44. A siege wall 3.5 km long, of AD 71 or 72, circles the hill outside this plan.']]}],
 see:'A bare hilltop with low walls, deep cisterns, bath rooms, the throne niche and two standing columns, with the Dead Sea far below.',
 made:'The two columns were raised again in 2014. The full palace exists only in drawings and models. Josephus names this place for the death of John the Baptist. The Gospels name none.',
 u:[['Mukawir · Jordan Department of Antiquities','https://doa.gov.jo/Archeological-sites-Previewen.aspx?Id=6'],['Mukawir · Jordan Tourism Board','https://international.visitjordan.com/wheretogo/mukawir/'],['The Hungarian excavations · G. Vörös, ADAJ 59 (PDF)','https://publication.doa.gov.jo/uploads/publications/43/ADAJ_2018_59-435-454.pdf']]}]
const tnFor=id=>tnPlaces.find(p=>p.pl.includes(id))
function tnSvg(v,now){
 let [l,r,b,t]=v.box,k=400/(r-l),H=Math.round((t-b)*k),X=x=>((x-l)*k).toFixed(1),Y=y=>((t-y)*k).toFixed(1),path=(p,z)=>'M'+p.map(q=>X(q[0])+' '+Y(q[1])).join('L')+(z?'Z':'')
 let style=s=>{let [f,c,w,d]=tnInk[s];return 'fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'"'+(d?' stroke-dasharray="'+d+'"':'')+' stroke-linejoin="round"'},ink=now?'#1f342f':'#3d2912',back=now?'#cfd2bf':'#e6d3a8'
 let one=([kind,...a])=>kind==='p'?'<path d="'+path(a[0],1)+'" '+style(a[1])+'/>':kind==='o'?'<path d="'+path(a[0])+'" '+style(a[1]).replace(/fill="[^"]*"/,'fill="none"')+'/>':kind==='c'?'<circle cx="'+X(a[0])+'" cy="'+Y(a[1])+'" r="'+(a[2]*k).toFixed(1)+'" '+style(a[3])+'/>':kind==='d'?a[0].map(q=>'<circle cx="'+X(q[0])+'" cy="'+Y(q[1])+'" r="'+Math.max(1.6,a[1]*k).toFixed(1)+'" fill="'+ink+'"/>').join('')
  :kind==='t'?'<text x="'+X(a[0])+'" y="'+Y(a[1])+'" font-size="12" font-style="italic" text-anchor="middle" fill="'+ink+'" stroke="'+back+'" stroke-width="3" stroke-opacity=".8">'+a[2]+'</text>'
  :'<circle cx="'+X(a[0])+'" cy="'+Y(a[1])+'" r="9.5" fill="'+(now?'#123f3b':'#7a2e16')+'" stroke="#fff" stroke-width="1.4"/><text x="'+X(a[0])+'" y="'+(+Y(a[1])+4.2).toFixed(1)+'" font-size="12" font-weight="700" text-anchor="middle" fill="#fff" stroke="none">'+a[2]+'</text>'
 let w=v.bar*k,by=H-14
 return '<svg viewBox="0 0 400 '+H+'" role=img aria-label="Plan of '+v.n.toLowerCase()+', '+(now?'today':'about AD 30')+'. North is up. The list below names every number."><rect width="400" height="'+H+'" fill="'+back+'"/>'+(now?v.now:v.then).map(one).join('')
 +'<g><rect x="8" y="'+(by-22)+'" width="'+(w+16)+'" height="30" rx="4" fill="'+back+'" fill-opacity=".85"/><path d="M16 '+(by-4)+'V'+by+'H'+(16+w)+'V'+(by-4)+'" fill="none" stroke="'+ink+'" stroke-width="1.8"/><text x="16" y="'+(by-8)+'" font-size="11.5" fill="'+ink+'">'+v.bar+' m</text></g>'
 +'<g transform="translate(382 '+(H-20)+')"><circle r="13" fill="'+back+'" fill-opacity=".85"/><path d="M0 -10L4.5 6 0 3 -4.5 6Z" fill="'+ink+'"/></g><text x="382" y="'+(H-35)+'" font-size="11" font-weight="700" text-anchor="middle" fill="'+ink+'">N</text></svg>'
}
const tnAt={}
function tnFigure(p,big){
 let n=tnAt[p.id]||0,v=p.views[n],li=([m,b,t,x])=>'<li><i class=tnno>'+m+'</i><div><b>'+t+'</b> <i class="ltag b'+b+'">'+tnBasis[b]+'</i><span>'+x+'</span></div></li>'
 return '<figure class="fig tn'+(big?' big':'')+'" data-tn='+p.id+'>'+(p.views.length>1?'<div class=tnviews role=group aria-label="Part of the site">'+p.views.map((w,j)=>'<button aria-pressed='+(j===n)+' onclick="tnView(this,'+j+')">'+w.n+'</button>').join('')+'</div>':'')
 +'<div class=tnbox style="--cut:50%"><div class=tnthen>'+tnSvg(v)+'</div><div class=tnnow>'+tnSvg(v,true)+'</div><b class="tntag l">About AD 30</b><b class="tntag r">Today</b><i class=tnhandle aria-hidden=true></i></div>'
 +'<input class=tnrange type=range min=0 max=100 value=50 aria-label="Compare about AD 30 with today" aria-valuetext="Half and half"><div class="actions tnbtn"><button data-cut=100>About AD 30</button><button data-cut=50>Half and half</button><button data-cut=0>Today</button>'+(big?'':'<button class=tnlarge onclick="tnLarge(\''+p.id+'\')">Open large</button>')+'</div>'
 +'<figcaption>Plans drawn by this atlas, north up, to one scale. '+(p.loose?'<b>Sizes are to scale. Positions, gaps and directions are schematic.</b> ':'')+'They show the setting, not a Gospel event. Mapped outlines © OpenStreetMap contributors, ODbL 1.0.</figcaption>'
 +'<ul class=tnlist>'+v.list.map(li).join('')+(v.today.length?'<li class=tnhead>Only in the plan of today</li>'+v.today.map(li).join(''):'')+'</ul></figure>'
}
function tnWire(f){
 let box=f.querySelector('.tnbox'),range=f.querySelector('.tnrange'),held=null
 let set=v=>{v=Math.max(0,Math.min(100,v));range.value=v;v=+range.value;box.style.setProperty('--cut',v+'%');range.setAttribute('aria-valuetext',v>=99?'About AD 30':v<=1?'Today':Math.round(v)+' percent about AD 30');box.classList.toggle('allthen',v>86);box.classList.toggle('allnow',v<14);for(let b of f.querySelectorAll('[data-cut]'))b.setAttribute('aria-pressed',+b.dataset.cut===v)}
 let to=e=>{let r=box.getBoundingClientRect();set((e.clientX-r.left)/r.width*100)}
 range.step=1;range.oninput=()=>set(+range.value)
 for(let b of f.querySelectorAll('[data-cut]'))b.onclick=()=>set(+b.dataset.cut)
 box.onpointerdown=e=>{if(e.button)return;held=e.pointerId;box.setPointerCapture?.(held);to(e)}
 box.onpointermove=e=>{if(held===e.pointerId)to(e)}
 box.onpointerup=box.onpointercancel=()=>{held=null}
 set(50)
}
function tnView(b,j){let f=b.closest('.tn'),p=tnPlaces.find(q=>q.id===f.dataset.tn),el=document.createElement('div');tnAt[p.id]=j;el.innerHTML=tnFigure(p,f.classList.contains('big'));let g=el.firstChild;f.replaceWith(g);tnWire(g);g.querySelectorAll('.tnviews button')[j]?.focus({preventScroll:true})}
const tnMaps=p=>{let [a,b]=p.gps;return linkList([['Map of the real place · OpenStreetMap','https://www.openstreetmap.org/?mlat='+a+'&mlon='+b+'#map='+p.zoom+'/'+a+'/'+b],['Satellite view · Google Maps','https://www.google.com/maps/@?api=1&map_action=map&center='+a+'%2C'+b+'&zoom='+p.zoom+'&basemap=satellite']])}
function tnPane(pane,id){
 let p=tnFor(id);if(id==='trumpet'&&!(p.id in tnAt))tnAt[p.id]=1
 pane.innerHTML='<p class=sub>Drag the edge to compare the place about AD 30 with what is there now.</p>'+tnFigure(p)
 +'<div class=tnsee><h3>What you see today</h3><p>'+p.see+'</p><p class=sub><b>Rebuilt or drawn.</b> '+p.made+'</p><p class=gps>'+p.gps[0].toFixed(5)+'° N　'+p.gps[1].toFixed(5)+'° E</p>'+tnMaps(p)+linkList(p.u)+'</div>'
 +'<h3>Other places to compare</h3><p>'+tnPlaces.filter(q=>q!==p).map(q=>'<button class=chip onclick="openGuide(\''+q.pl[0]+'\',\'tn\')">'+q.n+'</button>').join('')+'</p>'
 tnWire(pane.querySelector('.tn'))
}
function tnLarge(id){let p=tnPlaces.find(q=>q.id===id);if(dlg.open)dlg.close();show('Then and now · '+p.n,tnFigure(p,true));dlg.className='wide tnwide';tnWire($('dialog .tn'))}
