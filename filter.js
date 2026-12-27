const gospelNames={M:'Matthew',K:'Mark',L:'Luke',J:'John',A:'Acts'},gospelShort={M:'Mt',K:'Mk',L:'Lk',J:'Jn',A:'Acts'}
const bookLetter=r=>/^Matt/.test(r)?'M':/^Mark/.test(r)?'K':/^Luke/.test(r)?'L':/^John/.test(r)?'J':/^Acts/.test(r)?'A':''
const parallels=`Luke 1:5-25
Luke 1:26-38
Luke 1:39-56
Luke 1:57-80
Luke 2:1-7
Luke 2:1-20; Matthew 1:18-25
Luke 2:22-38
Matthew 2:1-12
Matthew 2:13-18
Matthew 2:19-23
Luke 2:39-40
Luke 2:41-50
Luke 2:51-52
Matthew 3:13-17; Mark 1:9-11; Luke 3:21-22; John 1:29-34
Matthew 4:1-11; Mark 1:12-13; Luke 4:1-13
John 2:1-11
John 2:12
John 2:13-22
John 4:3-42
John 4:43-54
Luke 4:16-30
Luke 4:31-41; Mark 1:21-34; Matthew 8:14-17
Luke 5:1-11; Matthew 4:18-22; Mark 1:16-20
Luke 7:11-17
Mark 4:35-41; Matthew 8:23-27; Luke 8:22-25
Mark 5:1-20; Matthew 8:28-34; Luke 8:26-39
Mark 5:21-43; Matthew 9:18-26; Luke 8:40-56
Mark 7:24-30; Matthew 15:21-28
Mark 7:31-37
Mark 8:1-10; Matthew 15:32-39
Mark 8:27-33; Matthew 16:13-23; Luke 9:18-22
Mark 9:2-8; Matthew 17:1-8; Luke 9:28-36
Mark 9:30-37; Matthew 18:1-5; Luke 9:46-48
John 9:1-12
John 11:17-44
John 11:54-57
Luke 19:1-10
John 12:1-8; Matthew 26:6-13; Mark 14:3-9
Luke 19:28-44; Matthew 21:1-11; Mark 11:1-10; John 12:12-19
Mark 11:11
Mark 11:11-12; Matthew 21:17
Mark 11:12-19; Matthew 21:12-17; Luke 19:45-48
Mark 11:20-33; Matthew 21:23-27; Luke 20:1-8
Mark 13:1-13; Matthew 24:1-14; Luke 21:5-19
Mark 14:12-26; Matthew 26:17-30; Luke 22:7-23; John 13:1-30
Mark 14:32-52; Matthew 26:36-56; Luke 22:39-53; John 18:1-12
John 18:28-40; Matthew 27:11-26; Mark 15:1-15; Luke 23:1-5
Luke 23:6-12
Luke 23:26-49; Matthew 27:32-56; Mark 15:21-41; John 19:16-37
John 19:38-42; Matthew 27:57-61; Mark 15:42-47; Luke 23:50-56
Luke 23:55-56
John 20:1-18; Matthew 28:1-10; Mark 16:1-8; Luke 24:1-12
Luke 24:13-35
John 20:19-23; Luke 24:36-49
John 20:24-29
John 21:1-19
Matthew 28:16-20
Acts 1:1-12; Luke 24:50-53`.split('\n').map(l=>l.split('; '))
const orderNotes={
'Matthew 3:13-17':'John does not narrate the baptism. In John 1:29-34 the Baptist tells what he saw.',
'John 2:13-22':'John tells the clearing of the Temple here, at the first Passover of the ministry. Matthew, Mark and Luke tell it in the last week. The atlas keeps both places in the story and does not merge them.',
'Luke 4:16-30':'Only Luke has the reading from Isaiah, and he sets it at the start. Matthew 13:53-58 and Mark 6:1-6 tell of a rejection at Nazareth later in the ministry.',
'Luke 5:1-11':'Only Luke has the great catch of fish. John 1:35-42 tells of a first meeting with Andrew and Peter by the Jordan.',
'John 12:1-8':'John dates this dinner six days before the Passover (John 12:1). Mark and Matthew tell it after the note that the feast was two days away (Mark 14:1-3). Luke 7:36-50 tells a different anointing, in Galilee.',
'Mark 11:12-19':'Matthew, Mark and Luke tell the clearing of the Temple here, in the last week. John tells it at the first Passover of the ministry (John 2:13-22).',
'Mark 14:12-26':'Matthew, Mark and Luke present the meal as the Passover. In John 18:28 the authorities have still to eat it. John tells the supper with the washing of feet.',
'Luke 23:26-49':'Mark gives the third hour for the crucifixion (Mark 15:25). John has Pilate give judgment at about the sixth hour (John 19:14).',
'Luke 23:55-56':'Matthew 27:62-66 tells of a guard set at the tomb on that day.',
'Luke 24:13-35':'Mark 16:12-13, in the longer ending, mentions two who walked into the country.',
'Acts 1:1-12':'Luke 24:50-53 tells the parting near Bethany. Acts 1 names the Mount of Olives.'}
const stepGospels=n=>[...new Set(parallels[n].map(bookLetter))].join('')
const lettersOf=list=>[...new Set((list||[]).map(bookLetter))].join('')
for(let s of sites)s.gs=[...new Set(lettersOf(s.r)+events.map((e,n)=>e.site===s.id||s.r.includes(e[3])?stepGospels(n):'').join(''))].join('')
for(let k in cards)cards[k].gs=[...new Set(lettersOf(gps[k][2])+lettersOf(cards[k].r)+events.map((e,n)=>e[1]===k&&!e.site?stepGospels(n):'').join(''))].join('')
const stepIn=n=>!picked.gospels.size||[...picked.gospels].some(g=>stepGospels(n).includes(g))
const inGospel=f=>!picked.gospels.size||[...picked.gospels].some(g=>(f.gs||'').includes(g))
const gospelPicked=()=>[...'MKLJ'].filter(g=>picked.gospels.has(g)).map(g=>gospelNames[g]).join(' and ')
function gospelTags(gs){return '<span class=gtags aria-label="'+([...'MKLJA'].filter(g=>gs.includes(g)).map(g=>gospelNames[g]).join(', ')||'No Gospel')+'">'+[...'MKLJ'].map(g=>'<i class="'+(gs.includes(g)?'on g'+g:'')+'">'+gospelShort[g]+'</i>').join('')+(gs.includes('A')?'<i class="on gA">Acts</i>':'')+'</span>'}
const gospelChip=r=>{let g=bookLetter(r);return g?'<span class=gtags><i class="on g'+g+'">'+gospelShort[g]+'</i></span> ':''}
const onlyIn=gs=>{let four=[...'MKLJ'].filter(g=>gs.includes(g));return four.length===1&&!gs.includes('A')?'Only in '+gospelNames[four[0]]:four.length===4?'In all four Gospels':''}
function gospelBlock(n){
 let p=parallels[n],gs=stepGospels(n),note=orderNotes[events[n][3]],off=picked.gospels.size&&!stepIn(n)
 return '<div class=gline>'+gospelTags(gs)+(onlyIn(gs)?'<b>'+onlyIn(gs)+'</b>':'')+'</div>'
 +(p.length>1?'<p class=also>Also told in '+p.slice(1).map(r=>passages[r]?'<button class=chip onclick="readExtra(\''+r+'\')">'+r+'</button>':'<span>'+r+'</span>').join('')+'</p>':'')
 +(note?'<p class="sub order"><b>The Gospels differ.</b> '+note+'</p>':'')+(off?'<p class="sub order">This step is not told in '+gospelPicked()+'. The Gospel view is set to '+gospelPicked()+'.</p>':'')
}
const gospelRow=f=>'<dt>Gospels</dt><dd>'+(f.gs?gospelTags(f.gs)+(!f.id&&onlyIn(f.gs)?' <span>'+onlyIn(f.gs).replace('Only in','Named only in').replace('In all','Named in all')+'</span>':''):'<span>'+(f.l==='extra'?'None. This is not in the Bible.':'No Gospel names this place.')+'</span>')+'</dd>'
function hopTo(d,from=i){let n=from+d;while(n>=0&&n<events.length&&!stepIn(n))n+=d;return n>=0&&n<events.length?n:-1}
function hop(d,auto=false){let n=hopTo(d);if(n>=0)go(n,auto);else if(auto)stop()}
function setGospel(v){picked.gospels=new Set(v&&v!=='*'?[v]:[]);gospelChanged()}
function pickGospel(g){picked.gospels.has(g)?picked.gospels.delete(g):picked.gospels.add(g);if(picked.gospels.size===4)picked.gospels.clear();gospelChanged()}
function syncGospel(){
 let sel=$('#gospelPick'),g=[...picked.gospels];if(!sel)return
 sel.querySelector('[value="*"]')?.remove()
 if(g.length>1){let o=document.createElement('option');o.value='*';o.textContent=g.length+' Gospels';sel.append(o)}
 sel.value=g.length>1?'*':g[0]||'';sel.classList.toggle('on',g.length>0)
 let kept=events.filter((e,n)=>stepIn(n)).length;sel.title=g.length?gospelPicked()+' · '+kept+' of '+events.length+' steps':'All four Gospels together'
}
function gospelChanged(){
 syncGospel();syncFilter()
 if($('#filterList'))filterResults()
 let on=picked.gospels.size>0,kept=events.filter((e,n)=>stepIn(n)).length
 say(on?gospelPicked()+' only. '+kept+' of '+events.length+' steps':'All four Gospels');
 if(!chosen&&!selected&&!dlg.open)go(on&&!stepIn(i)?(hopTo(1)>=0?hopTo(1):hopTo(-1)):i);else{refreshStep();draw()}
}
function refreshStep(){
 if(chosen||selected||!$('#gbox'))return
 $('#gbox').innerHTML=gospelBlock(i);if($('#trip')){let t=model();$('#trip').textContent=t;legLine(t)}
 $('#prev').disabled=hopTo(-1)<0;$('#next').disabled=hopTo(1)<0
 if($('#backOne')){$('#backOne').disabled=hopTo(-1)<0;$('#forwardOne').disabled=hopTo(1)<0}
}

const picked={stages:new Set,kinds:new Set(Object.keys(kinds4)),conf:new Set(Object.keys(surety)),tiers:new Set,gospels:new Set}
const inStage=(n,t)=>[...lifeStages[n][0]].some(l=>(t||'').includes(l))
const stageNames=t=>lifeStages.filter((_,n)=>inStage(n,t)).map(l=>l[1]).join(' · ')||'No Gospel event'
let libOn=null,libName=''
const filtering=()=>!!libOn||picked.stages.size>0||picked.kinds.size<4||picked.conf.size<5||picked.tiers.size>0||picked.gospels.size>0
const keep=f=>(!libOn||libOn.has(f))&&picked.kinds.has(f.l)&&picked.conf.has(f.c)&&(!picked.tiers.size||picked.tiers.has(f.e[0]))&&inGospel(f)&&(!picked.stages.size||[...picked.stages].some(n=>inStage(n,f.t)))
const stepsKept=()=>events.map((e,n)=>[e,n]).filter(([e,n])=>(!picked.stages.size||picked.stages.has(+e[0]))&&stepIn(n))
const pinsKept=()=>keys.filter(k=>keep(cards[k])),sitesKept=()=>sites.filter(keep)
function pinOrder(){
 if(!picked.stages.size)return keys
 let n={};for(let [e] of stepsKept())n[e[1]]=(n[e[1]]||0)+1
 return [...keys].sort((a,b)=>(n[b]||0)-(n[a]||0))
}
function filterName(){
 let s=[...picked.stages],k=[...picked.kinds],g=[...picked.gospels],cf=[...picked.conf],tr=[...picked.tiers],n=(s.length>0)+(k.length<4)+(cf.length<5)+(tr.length>0)+(g.length>0)
 if(libOn)return n?n+1+' choices':libName+' · '+libOn.size
 if(n>1)return n+' choices'
 return s.length===1?lifeStages[s[0]][1]:s.length?s.length+' stages':g.length===1?gospelNames[g[0]]:g.length?g.length+' Gospels':cf.length===1?confidence[cf[0]][0]:cf.length<5?'Confidence':tr.length===1?tiers[tr[0]][0]:tr.length?tr.length+' labels':k.length===1?kinds4[k[0]][0]:'on'
}
function syncFilter(){
 lendSites()
 let on=filtering()
 for(let b of document.querySelectorAll('.filterOn')){b.setAttribute('aria-pressed',on);b.textContent=on?'Filter · '+filterName():'Filter'}
 for(let b of document.querySelectorAll('.filterOff'))b.hidden=!on
}
function clearFilter(){
 libOn=null;picked.stages.clear();picked.kinds=new Set(Object.keys(kinds4));picked.conf=new Set(Object.keys(surety));picked.tiers.clear();picked.gospels.clear();syncGospel();refreshStep();syncFilter()
 if(document.activeElement?.matches('.filterOff')||document.activeElement===document.body)[...document.querySelectorAll('.filterOn')].find(b=>b.offsetWidth)?.focus({preventScroll:true})
 say('Filter cleared');draw()
}
function pickStage(n){picked.stages.has(n)?picked.stages.delete(n):picked.stages.add(n);filterResults()}
function pickKind(k){picked.kinds.has(k)?picked.kinds.delete(k):picked.kinds.add(k);filterResults()}
function pickConf(k){picked.conf.has(k)?picked.conf.delete(k):picked.conf.add(k);filterResults()}
function pickTier(k){picked.tiers.has(k)?picked.tiers.delete(k):picked.tiers.add(k);filterResults()}
function filterPanel(){
 if(dlg.open)dlg.close()
 show('Filter the atlas','<h3>Life stage</h3><p class=sub>Choose one or more. With none chosen, every stage shows.</p><div class=stages role=group aria-label="Life stage">'+lifeStages.map((l,n)=>'<button data-stage='+n+' onclick="pickStage('+n+')">'+l[1]+'</button>').join('')+'</div><h3>Kind of evidence</h3>'
 +Object.entries(kinds4).map(([k,[t,d]])=>'<button class=switch role=switch data-kind='+k+' onclick="pickKind(\''+k+'\')"><span>'+t+'<small>'+d+'</small></span><i></i></button>').join('')
 +'<details class=more><summary>Confidence<small id=confSum></small></summary><p class=sub>How sure the place is. It says nothing about the event.</p>'+Object.entries(confidence).map(([k,[t,d]])=>'<button class=switch role=switch data-conf='+k+' onclick="pickConf(\''+k+'\')"><span>'+t+'<small>'+d+'</small></span><i></i></button>').join('')+'</details>'
 +'<details class=more><summary>Evidence label<small id=tierSum></small></summary><p class=sub>Choose one or more. With none chosen, every label shows.</p><div class=stages role=group aria-label="Evidence label">'+Object.entries(tiers).filter(([k])=>k!=='N'&&k!=='M'&&k!=='D').map(([k,[t]])=>'<button data-tier='+k+' onclick="pickTier(\''+k+'\')">'+t+'</button>').join('')+'</div></details>'
 +'<details class=more><summary>Gospel<small id=gospelSum></small></summary><p class=sub>Choose one or more to see only what those Gospels tell. With none chosen, all four show together.</p><div class=stages role=group aria-label="Gospel">'+[...'MKLJ'].map(g=>'<button data-gospel='+g+' onclick="pickGospel(\''+g+'\')">'+gospelNames[g]+'</button>').join('')+'</div></details>'
 +'<div id=filterList></div><div class=filterbar><p id=filterCount role=status></p><button id=filterReset onclick="clearFilter();filterResults()">Clear</button><button class=primary id=filterShow onclick="showKept()">Show on map</button></div>')
 dlg.className='filter';filterResults()
}
function filterResults(){
 syncFilter();if(!$('#filterList'))return
 for(let b of document.querySelectorAll('[data-stage]'))b.setAttribute('aria-pressed',picked.stages.has(+b.dataset.stage))
 for(let b of document.querySelectorAll('[data-kind]'))b.setAttribute('aria-checked',picked.kinds.has(b.dataset.kind))
 for(let b of document.querySelectorAll('[data-conf]'))b.setAttribute('aria-checked',picked.conf.has(b.dataset.conf))
 for(let b of document.querySelectorAll('[data-tier]'))b.setAttribute('aria-pressed',picked.tiers.has(b.dataset.tier))
 for(let b of document.querySelectorAll('[data-gospel]'))b.setAttribute('aria-pressed',picked.gospels.has(b.dataset.gospel))
 $('#confSum').textContent=picked.conf.size<5?picked.conf.size+' of 5 on':'All';$('#tierSum').textContent=picked.tiers.size?picked.tiers.size+' chosen':'All';$('#gospelSum').textContent=picked.gospels.size?gospelPicked():'All four'
 let steps=picked.kinds.has('gospel')?stepsKept():[],pins=pinsKept(),list=sitesKept(),on=filtering()
 $('#filterCount').textContent=pins.length+list.length?(pins.length+list.length)+' places and notes'+(steps.length?' · '+steps.length+' steps':''):'Nothing matches. Turn a kind back on.'
 $('#filterReset').disabled=!on;$('#filterShow').disabled=!(pins.length+list.length)
 $('#filterList').innerHTML=!on?'':(steps.length&&(picked.stages.size||picked.gospels.size)?'<h3>Journey steps · '+steps.length+'</h3>'+steps.map(([e,n])=>'<button class=entry onclick="go('+n+')">'+(n+1)+'. '+e[2]+'<span>'+whereOf(n)+' · '+e[3]+' · '+dateOf(n)+'</span></button>').join(''):'')
 +(list.length?'<h3>Sites and notes · '+list.length+'</h3>'+list.map(siteRow).join(''):'')
 +(pins.length?'<h3>Main places · '+pins.length+'</h3>'+pins.map(k=>'<button class=entry onclick="city(\''+k+'\')">'+sign(cards[k].c)+nameOf(k)+'<span>'+surety[cards[k].c][0]+' · '+kinds4[cards[k].l][0]+' · '+tiers[cards[k].e[0]][0]+'</span></button>').join(''):'')
 draw()
}
function showKept(){
 let at=[...pinsKept().map(pt),...sitesKept().filter(s=>!s.far).map(s=>siteAt(s.id).centre)];dlg.close()
 if(!showSites){toggleLayer('sites');lent=true}
 if(!at.length){let s=sitesKept()[0];return s&&openSite(s.id)}
 if(compact.matches)ui.lower()
 let l=Math.min(...at.map(p=>p[0])),r=Math.max(...at.map(p=>p[0])),t=Math.min(...at.map(p=>p[1])),b=Math.max(...at.map(p=>p[1]))
 target=[(l+r)/2,(t+b)/2,Math.max(floor(),Math.min(120,roomX()/((r-l)*1.25+3),roomY()/((b-t)*1.25+3)))]
 $('#view').value='Site';animate()
}

let stepOnly=true
const spanOf=r=>{let m=r.replace(/^Matt /,'Matthew ').match(/^(.+?) (\d+):(\d+)(?:-(?:(\d+):)?(\d+))?/);return m&&[m[1],m[2]*1000+ +m[3],(m[4]||m[2])*1000+ +(m[5]||m[3])]}
const sameText=(a,b)=>{let x=spanOf(a),y=spanOf(b);return !!x&&!!y&&x[0]===y[0]&&x[1]<=y[2]&&y[1]<=x[2]}
const inPassing={'Luke 23:26-49':['gabbatha'],'Luke 4:16-30':['Capernaum','Sidon','zarephath'],'Luke 4:31-41':['Nazareth'],'John 4:43-54':['Jerusalem'],'Luke 24:13-35':['Nazareth'],'John 21:1-19':['Cana']}
const alsoHere={'John 20:1-18':['gardentomb'],'John 18:28-40':['gabbatha']}
const courts=['JRS-PLATFORM','JRS-SANCTUARY'],sceneWorks={Temple:courts,'Mark 13:1-13':courts,'Luke 1:5-25':courts,'John 2:13-22':['JRS-STOA'],'Mark 11:12-19':['JRS-STOA'],'Mark 11:20-33':['JRS-STOA'],'John 9:1-12':['JRS-SILOAM'],'Luke 4:31-41':['CAP-HOUSE']}
const sceneRecords={Temple:[1,18],Nazareth:[3],Capernaum:[2],'Matthew 3:13-17':[13],'Luke 4:16-30':[4],'John 12:1-8':[11],'Mark 13:1-13':[1],'Mark 14:12-26':[9],'John 18:28-40':[5,12,14,0],'Luke 23:26-49':[8,16]}
const scenes=[]
function scene(n){
 if(scenes[n])return scenes[n]
 let e=events[n],[,k,,ref]=e,off=inPassing[ref]||[],pick=t=>[...(e.site?[]:t[k]||[]),...(t[ref]||[])]
 let pins=new Set([k,...keys.filter(q=>gps[q][2].some(r=>sameText(r,ref)))].filter(q=>!off.includes(q)));if(cityKeys.includes(k))pins.add('Jerusalem')
 let near=new Set([...sites.filter(s=>!s.far&&s.r.some(r=>parallels[n].some(q=>sameText(r,q)))).map(s=>s.id),...(alsoHere[ref]||[])].filter(id=>!off.includes(id)))
 return scenes[n]={pins,sites:near,works:new Set(pick(sceneWorks)),records:[...new Set(pick(sceneRecords))]}
}
const onJourney=()=>!chosen&&!selected&&!quietStep
const narrowed=()=>stepOnly&&onJourney()&&!only&&!libOn&&!picked.stages.size&&picked.kinds.size>3&&picked.conf.size>4&&!picked.tiers.size
const legStart=()=>route.length&&events[i].old?events[stepOf(events[i].old-1)][1]:null
const pinShown=k=>narrowed()?scene(i).pins.has(k)||k===legStart():keep(cards[k])
const siteShown=s=>narrowed()?scene(i).sites.has(s.id):keep(s)
const workShown=o=>!narrowed()||scene(i).works.has(o.id)
const sitesOn=()=>showSites||narrowed()
let lent=false,had=false
function lendSites(){
 let f=filtering()&&(!!libOn||picked.stages.size>0||picked.kinds.size<4||picked.conf.size<5||picked.tiers.size>0)
 let turn=on=>{lent=on;if(showSites!==on){showSites=on;syncLayers();ground.refresh();draw()}}
 if(f&&!had&&!showSites)turn(true);else if(!filtering()&&lent)turn(false)
 had=f
}
const ringShown=(...ids)=>!narrowed()||ids.some(id=>scene(i).sites.has(id))
let viewState=''
function syncView(){
 let now=(onJourney()?1:0)+(narrowed()?2:0);if(now===viewState)return
 viewState=now;document.body.classList.toggle('onstep',!!(now&1));document.body.classList.toggle('stepview',now>1)
 for(let b of document.querySelectorAll('.stepAll')){b.textContent=now>1?'Show everything':'Only this step';b.title=now>1?'Show every place, label and layer':'Show only what belongs to this step'}
}
function toggleStepView(){
 if(stepOnly&&!narrowed()){if(only)$('#wonder').click();let g=picked.gospels;picked.gospels=new Set;clearFilter();picked.gospels=g;syncGospel();syncFilter()}
 else{stepOnly=!stepOnly;if(showSites===stepOnly)toggleLayer('sites')}
 draw();say(narrowed()?'Only this step is shown':'Every place is shown')
}
const legKnown=t=>route.length>0||/^(≈|Boat|Uphill)/.test(t)
function legLine(t){let el=$('#leg');if(el)el.hidden=!legKnown(t)}
