const tiers={
 A:['Contemporary artifact','Finds or remains of those years at this place. They show the place, not the event.'],
 X:['Contemporary text','A text written in those years, about 16 BC to AD 43.'],
 M:['Earlier manuscript','A manuscript older than the events.'],
 L:['Later ancient testimony','An ancient writer after the events.'],
 P:['Pilgrimage tradition','Later church or pilgrim tradition points here.'],
 D:['Disputed provenance','Where the object came from is disputed.'],
 G:['Gospel text only','No evidence outside the Gospels fixes a spot.'],
 K:['Known geography','A city, valley, mountain or region whose position is known.'],
 S:['Modern proposal','A modern identification from the name, nearby finds or the lay of the land.'],
 N:['Modern study','A modern work of scholarship, not ancient evidence.']},sixTiers=[...'AXMLPD']
const confidence={verified:['Verified archaeology','Remains or known geography fix the place'],approximate:['Strong consensus','The area is agreed, or one candidate leads'],traditional:['Traditional','A long tradition points here'],disputed:['Disputed','Rival places have a case'],unknown:['No known place','Nobody can place it']}
const siteTier={nativity:'P',egypt:'G',einkarem:'P|Set at a place of its own from the early fourteenth century',nazsyn:'G',synchurch:'P',precipice:'P',sepphoris:'K',
maghtas:'P|Remembered here since the fourth century',yahud:'P',wilderness:'K',quruntul:'P',aenon1:'L|Eusebius, fourth century',aenon2:'S',askar:'L|A pilgrim of AD 333',balata:'S',
gerizim:'K',sebaste:'K',qana:'A',beatitudes:'P',capsyn:'A|An earlier basalt phase is reported under the later synagogue. It is debated',dalmanutha:'S',ettell:'A',elaraj:'A',mountain:'G',
gadara:'A',gerasa:'A',hippos:'K',tabor:'P|Since the fourth century',hermon:'S',perea:'K',damiyeh:'K',jreach:'K',pella:'K',machaerus:'L|Josephus, Antiquities 18.116–119, c. AD 93–94',
ephraim:'S',winter:'A',sycamore:'G',lazarus:'P',bethphage:'P',dominus:'P',kidron:'K',gihon:'K',cenacle:'P',locked:'G',caiaphas:'P',
kishle:'X|Philo, Embassy to Gaius 299–306, puts Pilate’s shields in Herod’s palace',antonia:'P',gabbatha:'P',antipas:'G',gardentomb:'S|Proposed in the nineteenth century',akeldama:'P',
portico:'K',pinnacle:'L|Josephus, Antiquities 15.411–412, c. AD 93–94',trumpet:'A',firstwall:'A',secondwall:'L|Josephus, first century',hinnom:'K',tyropoeon:'K',
qalunya:'L|Josephus, first century',nicopolis:'P',qubeibeh:'P|The name is first attached to it in 1290',abughosh:'P|Since the Crusaders',tell:'K',steps:'A|Coins under the paving run to about AD 30 to 31',
annun:'P',johnbirth:'P|Elizabeth is remembered here in the seventh or eighth century, John’s birth from the ninth',primacy:'P',ascension:'P',maryborn:'P',herodium:'A',ramah:'K',zarephath:'K',arimathea:'S',
pelusium:'K',bubastis:'P|The Vision of Theophilus. Its oldest leaf is of the tenth or eleventh century',matariyya:'P|Writers mention the well from the thirteenth century',abuserga:'P',natrun:'P',
muharraq:'P|The Vision of Theophilus, under the name of a patriarch of AD 385 to 412. Its oldest leaf is of the tenth or eleventh century',alexandria:'K',
zechariah:'K',joseph:'G',census:'G',circumcision:'G',magiherod:'G',magi:'G',innocents:'G',return:'G',pilgrims:'G',trade:'G',johnpreach:'K',nicodemus:'G',jairus:'G',taxbooth:'G',pharisee:'G',
plain:'G',boyheal:'G',martha:'G',samaritaninn:'G',lepers:'G',samvillage:'G',richman:'G',simonleper:'G',figtree:'G',treasury:'K',siloamtower:'G',annas:'G',council:'G',wayofcross:'G',
judea:'K',galileeland:'K',samarialand:'K',tencities:'K',idumea:'K',ituraea:'K',trachonitis:'K',abilene:'K',syria:'K',phoenicia:'K',canaan:'K',sodom:'S',gomorrah:'S',nineveh:'K',babylon:'K',sheba:'S',east:'G',cyrene:'K'}
const pinTier={Jerusalem:'K',Temple:'A',Market:'A',Bethesda:'A',Siloam:'A',Gethsemane:'P',Golgotha:'P|A tradition at least as old as the fourth century',Olivet:'K',Bethany:'K',Bethlehem:'K',Fields:'P',
Nazareth:'A',Cana:'A',Capernaum:'A',Magdala:'A|A first-century synagogue was unearthed here in 2009',Tiberias:'A|A coin of Herod Antipas names Tiberias, AD 29/30',Gennesaret:'K',Galilee:'K',Tabgha:'P',
Bethsaida:'S',Chorazin:'K',Nain:'K',Decapolis:'S',Samaria:'S',Well:'P',Jordan:'P',Jericho:'A',Qumran:'A',Philippi:'A|A coin of Philip the tetrarch was struck here, AD 26/7',
Caesarea:'A|The Pilate inscription was found here',Tyre:'K',Sidon:'K'}
for(let s of sites)s.e=siteTier[s.id]||s.e
for(let k in cards)cards[k].e=pinTier[k]
const tierOf=f=>{let [k,note]=(f.e||'G').split('|');return {k,name:tiers[k][0],note:note?note+'.':tiers[k][1]}}
const tierLine=f=>{let t=tierOf(f);return '<p class="tier t'+t.k+'"><b>'+t.name+'</b><span>'+t.note+'</span></p>'}
const tierGuide=()=>'<h3>Evidence labels</h3><p class=sub>Each place and source carries one label. The first six name ancient evidence. The rest say plainly that there is none.</p>'+Object.entries(tiers).map(([k,[t,d]])=>'<p class="tier t'+k+'"><b>'+t+'</b><span>'+d+'</span></p>').join('')

records.push(
['Caesarea','Philo on Pilate’s shields','Embassy to Gaius 299–306 · Written about AD 41 to 42','In a letter of King Agrippa that Philo of Alexandria gives, Pilate set up gilded shields in Herod’s palace in Jerusalem. They carried no image, only an inscription. Leading Jews wrote to Tiberius, who ordered the shields moved to the temple of Augustus at Caesarea. Philo calls the palace the governor’s house. He does not mention Jesus.','Perseids · Yonge translation'],
[null,'Josephus on John the Baptist','Antiquities 18.116–119 · c. 93–94 CE','Josephus calls John a good man who urged justice, piety and baptism. Herod feared his hold on the crowds, sent him as a prisoner to the fortress Machaerus and had him killed there. Some Jews saw the later defeat of Herod’s army as punishment for it.','Lexundria · Whiston translation'],
['Caesarea','Josephus on Pilate','Antiquities 18.55–62 · c. 93–94 CE','Pilate brought standards with the emperor’s image into Jerusalem by night. Crowds protested at Caesarea for days until he had them taken away. Later he paid for an aqueduct with sacred money and put down the protest by force.','Lexundria · Whiston translation'],
[null,'Josephus on Caiaphas','Antiquities 18.34–35 and 18.95 · c. 93–94 CE','Gratus, the governor before Pilate, made Joseph Caiaphas high priest. Vitellius later removed him and appointed Jonathan son of Ananus. Josephus says nothing here about the trial of Jesus.','Lexundria · Whiston translation'],
[null,'Josephus on Jesus · wording disputed','Antiquities 18.63–64 · c. 93–94 CE','As the text stands, it calls Jesus a wise man and says that Pilate condemned him to the cross and that his followers did not give him up. How much of the wording is from Josephus is disputed. The passage on James in Book 20 is separate.','Lexundria · Whiston translation'],
[null,'The Theodotos inscription','Before AD 70 for most scholars · Inscription','A Greek inscription found in a cistern in the City of David. Theodotos, a priest and head of a synagogue, records that he founded a synagogue in Jerusalem. It is the first known use of the word for a building. Museums and scholars give dates from the first century BC to before AD 70, and a few argued for later. It names no one from the Gospels.','Posen Library · Text and notes'],
['Temple','The Temple warning','23 BC to AD 70 · Inscription','Greek notices on the barrier around the sanctuary forbade foreigners to pass, on pain of death. A whole stone was found in 1871 and a fragment in 1935. The first is in Istanbul, the second in the Israel Museum, Jerusalem.','K. C. Hanson · Text, translation and bibliography'],
[null,'The Caiaphas ossuary','First century CE · Ossuary','A bone box inscribed “Joseph bar Caiaphas” came from a family burial cave in southern Jerusalem, found in December 1990. It may be the high priest’s. That is possible and not settled.','Israel Museum · Exhibition record'],
['Magdala','The Magdala synagogue','First century CE · Excavation','A synagogue was unearthed at Magdala in 2009. Coins found in it run from AD 5 to 63, and a coin of AD 43 is reported from under its mosaic. ʿAtiqot 90 covers the houses about 55 m to the south. A second synagogue was announced in 2021. No Gospel describes a visit by Jesus to the town.','Magdala · Archaeology'],
[null,'Coins of the rulers','26/7 to 41/2 CE · Coins','Coins name the rulers of the Gospels in their own years: Philip the tetrarch at Caesarea Paneas (AD 26/7), Herod Antipas at Tiberias (AD 29/30), a Jerusalem issue of Tiberius’s year 17 (AD 30, in Pilate’s term, without his name) and Agrippa I (AD 41/2). Each shows a ruler in office in one year. They say nothing of Jesus.','Roman Provincial Coinage online · RPC I 4923'],
[null,'The Nazareth Inscription','Date and origin disputed · Inscription','A marble slab with a Greek decree against disturbing tombs. Its collector noted only that it was “sent from Nazareth” in 1878. A recent study of the marble points to the island of Cos and questions the link with Nazareth. It gets no pin.','Bibliothèque nationale de France · Catalogue record'])
links.push('https://cts.perseids.org/read/greekLit/tlg0018/tlg031/1st1K-eng1/299','https://lexundria.com/j_aj/18.116-18.119/wst','https://lexundria.com/j_aj/18.55-18.62/wst','https://lexundria.com/j_aj/18.34-18.35/wst','https://lexundria.com/j_aj/18.63-18.64/wst',
'https://www.posenlibrary.com/entry/theodotos-inscription','https://www.kchanson.com/ANCDOCS/greek/templewarning.html','https://www.imj.org.il/en/exhibitions/ossuary-caiaphas-high-priest-18-36-ce','https://www.magdala.org/archaeology','https://rpc.ashmus.ox.ac.uk/coins/1/4923','https://medaillesetantiques.bnf.fr/ws/catalogue/app/collection/record/ark:/12148/c33gb6sb')
const recordTier=['A','A','A','A','M','L|Often dated to the second century CE','L|c. 93–94 CE','L|c. 112 CE','L|c. 116 CE','N','N','N','X','L|c. 93–94 CE','L|c. 93–94 CE','L|c. 93–94 CE','L|c. 93–94 CE. The wording is disputed','A','A','A|That it is the high priest’s is possible, not settled','A','A','D']
const recordMore={12:[['Embassy to Gaius 305 · the shields go to Caesarea','https://cts.perseids.org/read/greekLit/tlg0018/tlg031/1st1K-eng1/305'],['Embassy to Gaius 306 · the governor’s residence','https://cts.perseids.org/read/greekLit/tlg0018/tlg031/1st1K-eng1/306']],18:[['JERU0599 · Inscriptions of Israel/Palestine, Brown University','https://search.inscriptionsisraelpalestine.org/inscriptions/jeru0599']],0:[['The inscription · Israel Museum record','https://www.imj.org.il/en/node/6580989']],15:[['Antiquities 18.95 · Vitellius removes Caiaphas','https://lexundria.com/j_aj/18.95/wst']],17:[['Israel Museum record · Google Arts & Culture','https://artsandculture.google.com/asset/greek-dedicatory-inscription-from-the-synagogue-of-theodotus-unknown/pQFOJqa5mPHa_w']],
19:[['Interpreting Caiaphas’s prophecy · F. F. Judd, BYU Religious Studies Center (PDF)','https://rsc.byu.edu/sites/default/files/pub_content/pdf/05%20Judd.pdf']],20:[['Magdala Archaeological Project 2010–2012 · ʿAtiqot 90 (2018)','https://publications.iaa.org.il/atiqot/vol90/iss1/7/']],
21:[['RPC I 4944 · Philip, Caesarea Paneas','https://rpc.ashmus.ox.ac.uk/coins/1/4944'],['RPC I 4968 · Jerusalem, year 17 of Tiberius','https://rpc.ashmus.ox.ac.uk/coins/1/4968'],['British Museum 1908,0110.526 · year 17 of Tiberius','https://www.britishmuseum.org/collection/object/C_1908-0110-526'],['RPC I 4981 · Agrippa I','https://rpc.ashmus.ox.ac.uk/coins/1/4981']]}

function geoApart(a,b){
 let R=6371008.8,r=Math.PI/180,p1=a[0]*r,p2=b[0]*r,dp=p2-p1,dl=(b[1]-a[1])*r,h=Math.sin(dp/2)**2+Math.cos(p1)*Math.cos(p2)*Math.sin(dl/2)**2
 return {d:2*R*Math.asin(Math.sqrt(h)),north:dp*R,east:dl*R*Math.cos((p1+p2)/2),bear:(Math.atan2(Math.sin(dl)*Math.cos(p2),Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl))/r+360)%360}
}
const farText=m=>m<1000?Math.round(m)+' m':(m/1000).toFixed(m<10000?1:0)+' km'

const rivalSets=[
{name:'Pinnacle of the Temple',host:'pinnacle',note:'The Gospels say “the pinnacle of the temple” and no more. Two corners of the platform have a case. Neither source uses the word pinnacle.',items:[
 {n:'Southeast corner',sub:'End of the Royal Stoa',look:[31.77620,35.23737],e:'L|Josephus, Antiquities 15.411–412, c. AD 93–94',w:'Josephus sets the royal portico along the south side, from the east valley to the west one. He says that anyone who looked down from the top into the valley grew giddy, because the depth was so great.',u:[['Antiquities 15.411 · Josephus, Whiston translation','https://lexundria.com/j_aj/15.411/wst'],['Antiquities 15.412 · Josephus, Whiston translation','https://lexundria.com/j_aj/15.412/wst']]},
 {n:'Southwest corner',sub:'The Trumpeting Place',look:[31.77582,35.23477],e:'A|The “place of trumpeting” stone apparently fell from this corner',w:'A stone inscribed “to the place of trumpeting” was found below this corner, above the paved street. Josephus tells of a priest who gave the Sabbath signal by trumpet from the top of the Pastophoria. He does not say which corner that was.',u:[['Jewish War 4.582 · Josephus, Whiston translation','https://lexundria.com/j_bj/4.582/wst'],['The trumpeting stone · Israel Museum','https://www.imj.org.il/en/node/6580950']]}]},
{name:'Bethsaida',note:'Two mounds are under excavation, each with finds of the period. The main pin is OpenBible’s midpoint between them.',ids:['ettell','elaraj'],pins:['Bethsaida']},
{name:'Aenon near Salim',note:'John 3:23 names the place and says only that there was much water. The sources used here report no excavation of the springs at either place.',ids:['aenon1','aenon2']},
{name:'Ein Karem',pair:1,ids:['einkarem','johnbirth']},
{name:'Emmaus',note:'Luke gives a distance from Jerusalem, and the manuscripts differ on it. Four places have been proposed.',ids:['qalunya','nicopolis','qubeibeh','abughosh']},
{name:'Sychar',note:'John sets Sychar near Jacob’s well. The main pin is OpenBible’s point.',ids:['askar','balata'],pins:['Samaria']},
{name:'Bethany beyond the Jordan',note:'The two banks face each other across the river. The old channel has moved.',ids:['maghtas','yahud'],pins:['Jordan']},
{name:'The far shore',note:'The manuscripts name Gerasenes, Gadarenes and Gergesenes. The main pin stands at Kursi, a possible setting on the shore.',ids:['gadara','gerasa'],pins:['Decapolis']},
{name:'Cana',note:'Two villages have a case. The main pin stands at Kafr Kanna.',ids:['qana'],pins:['Cana']},
{name:'Golgotha and the tomb',note:'The main pin marks the Holy Sepulchre area. The Garden Tomb is a modern alternative.',ids:['gardentomb'],pins:['Golgotha']},
{name:'The praetorium',note:'Where Pilate sat in judgment is debated. John’s Pavement goes with the praetorium, wherever that was.',ids:['kishle','antonia','gabbatha']},
{name:'The high mountain',note:'The Gospels name no mountain for the transfiguration.',ids:['tabor','hermon']},
{name:'Sodom',host:'sodom',note:'No excavated mound is agreed to be Sodom. Neither proposal has a point printed in the sources used here, so neither gets a pin.',items:[
 {n:'Southeast of the Dead Sea',sub:'Often Bab edh-Dhra',e:'S',w:'The older view looks southeast of the Dead Sea, often to Bab edh-Dhra.',u:[['Where Is Sodom? · Biblical Archaeology Society','https://www.biblicalarchaeology.org/daily/biblical-sites-places/biblical-archaeology-sites/where-is-sodom/'],['Bab edh-Dhra · BiblePlaces','https://www.bibleplaces.com/babedhdhra/']]},
 {n:'North of the Dead Sea',sub:'Tall el-Hammam',e:'S',w:'A newer view looks north of the Dead Sea, to Tall el-Hammam. A study that blamed an exploding meteor there was withdrawn in 2025.',u:[['Arguments Against Tall el-Hammam · Biblical Archaeology Society (T. Bolen)','https://www.biblicalarchaeology.org/daily/biblical-sites-places/biblical-archaeology-sites/arguments-against-locating-sodom-at-tall-el-hammam/'],['Retraction note, Tall el-Hammam airburst paper · Scientific Reports (PMC)','https://pmc.ncbi.nlm.nih.gov/articles/PMC12022329/']]}]}]
const siteOf=id=>sites.find(s=>s.id===id)
const rivalName={ettell:'Et-Tell',elaraj:'El-Araj',aenon1:'Springs by Tel Shalem',aenon2:'Khirbet Einun',qalunya:'Qalunya',nicopolis:'Nicopolis',qubeibeh:'El-Qubeibeh',abughosh:'Abu Ghosh',askar:'Askar',balata:'Tell Balata',
maghtas:'Al-Maghtas, east bank',yahud:'Qasr al-Yahud, west bank',gadara:'Gadara',gerasa:'Gerasa',qana:'Khirbet Qana',gardentomb:'Garden Tomb',kishle:'Herod’s palace',antonia:'Antonia',gabbatha:'Ecce Homo pavement',tabor:'Tabor',hermon:'Hermon',
einkarem:'Church of the Visitation',johnbirth:'Church of St John',Bethsaida:'Midpoint',Samaria:'OpenBible’s point',Jordan:'The lower Jordan',Decapolis:'Kursi',Cana:'Kafr Kanna',Golgotha:'Holy Sepulchre area'}
for(let set of rivalSets){
 set.items=set.items||[...(set.pins||[]).map(k=>({n:rivalName[k],sub:'Main pin',pin:k,e:cards[k].e})),...set.ids.map(id=>{let s=siteOf(id);return {n:rivalName[id],sub:'',site:s,e:s.e}})]
 set.cur=0
}
{let [a,b]=['einkarem','johnbirth'].map(siteOf),v=geoApart(a.at,b.at),set=rivalSets.find(s=>s.pair)
 set.items[0].n='Church of the Visitation';set.items[0].sub='Mary and Elizabeth';set.items[1].n='Church of St John';set.items[1].sub='Birth of John'
 set.note='Two events and two churches. They are not rivals. St John’s stands '+farText(v.d)+' from the Church of the Visitation: '+Math.round(Math.abs(v.east))+' m '+(v.east>0?'east':'west')+' and '+Math.round(Math.abs(v.north))+' m '+(v.north>0?'north':'south')+', on a bearing of about '+Math.round(v.bear)+'°. Luke names no town for either event.'}
const setOfSite=id=>rivalSets.find(set=>set.host===id||set.items.some(it=>it.site?.id===id)),setOfPin=k=>rivalSets.find(set=>set.items.some(it=>it.pin===k))
const rivalSetNow=()=>selected?.site?setOfSite(selected.site.id):chosen&&!selected?setOfPin(chosen):null
const rivalPoint=it=>it.site?(it.site.far||!(it.site.at||it.site.look)?null:siteAt(it.site.id).centre):it.pin?pt(it.pin):it.look?project(...it.look):null
function rivalBar(set,cur){
 let n=rivalSets.indexOf(set),it=set.items[cur],inline=it&&!it.site&&!it.pin,two=set.items.map(rivalPoint)
 let gap=!set.pair&&set.items.length===2&&set.items.every(v=>v.site?.at)?' They lie '+farText(geoApart(set.items[0].site.at,set.items[1].site.at).d)+' apart.':''
 return '<div class=rivals><h3>'+(set.pair?'Two places':'Candidates')+' · '+set.name+'</h3><div class=cands role=group aria-label="'+(set.pair?'Places':'Candidates')+' for '+set.name+'">'
 +set.items.map((v,j)=>'<button aria-pressed='+(j===cur)+' onclick="pickRival('+n+','+j+')"><b>'+v.n+'</b><small>'+(v.sub?v.sub+' · ':'')+tiers[v.e[0]][0]+(two[j]?'':' · No pin')+'</small></button>').join('')+'</div>'
 +'<p class=sub>'+set.note+gap+(two.filter(Boolean).length>1?' Dashed rings mark them on the map.':'')+'</p>'+(two.filter(Boolean).length>1?'<button class=text onclick="frameRivals('+n+')">Show all '+two.filter(Boolean).length+' on the map →</button>':'')
 +(inline?'<div class="fact disputed">'+tierLine(it)+'<p class=case>'+it.w+'</p><span class=links>'+it.u.map(u=>outLink(...u)).join('')+'</span><p class=sub>'+(it.look?'The ring marks the corner on the temple plan. No source gives a point for the pinnacle itself.':'No pin.')+'</p></div>':'')+'</div>'
}
const rivalFor=o=>{let set=o.site?setOfSite(o.site.id):setOfPin(o);if(!set)return '';let cur=o.site?set.items.findIndex(it=>it.site===o.site):set.items.findIndex(it=>it.pin===o);return rivalBar(set,cur<0?set.cur:cur)}
function pickRival(n,j){
 let set=rivalSets[n],it=set.items[j];set.cur=j
 if(it.site)return openSite(it.site.id)
 if(it.pin)return city(it.pin)
 openSite(set.host)
 if(it.look){cancelAnimationFrame(frame);target=[...project(...it.look),Math.max(cam[2],Math.min(closest(),900))];animate()}
}
function frameRivals(n){
 let at=rivalSets[n].items.map(rivalPoint).filter(Boolean);if(at.length<2)return
 if(compact.matches&&typeof ui!=='undefined')ui.set('peek')
 let l=Math.min(...at.map(p=>p[0])),r=Math.max(...at.map(p=>p[0])),t=Math.min(...at.map(p=>p[1])),b=Math.max(...at.map(p=>p[1]))
 cancelAnimationFrame(frame);target=[(l+r)/2,(t+b)/2,Math.max(floor(),Math.min(closest(),roomX()/((r-l)*1.7+.12),roomY()/((b-t)*1.7+.12)))];animate()
}
function rivalRings(){
 let set=rivalSetNow();if(!set||body.classList.contains('clean')||compact.matches&&typeof ui!=='undefined'&&ui.state==='bare')return
 let roof=seen.get('JRS-PLATFORM')?.properties.height_est_m||0
 set.items.forEach((it,j)=>{
  let p=rivalPoint(it);if(!p)return
  let [x,y]=viewPoint(p,it.look||it.site?.kind==='plan'&&it.site.p==='Temple'?roof:0);if(x<-30||y<-30||x>W+30||y>H+30)return
  let on=it.site?selected?.site===it.site:it.pin?chosen===it.pin&&!selected:set.cur===j&&selected?.site?.id===set.host,r=on?17:14
  c.save();c.setLineDash([5,4]);c.beginPath();c.arc(x,y,r,0,7);c.lineWidth=on?4.2:3.4;c.strokeStyle='#23180c99';c.stroke();c.lineWidth=on?2.2:1.5;c.strokeStyle=on?'#ffd27a':'#fff3cf';c.stroke();c.restore()
 })
}

let showSites=false,showRoads=true
const siteList_=sites.map(s=>{
 let centre=project(...(s.fig==='egypt'&&s.far?[31.3,33.9]:!s.far&&s.at||s.look||gps[s.p])),half=(s.span||(s.s>=140?.55:s.s>=60?1.7:4.5))/3.3
 let o={id:'G-'+s.id,site:s,centre,points:[],box:[centre[0]-half,centre[1]-half,centre[0]+half,centre[1]+half],properties:{place:s.p,name:s.n,geometry_status:'site',kind:'gospel'}}
 seen.set(o.id,o);return o
}),siteById=new Map(siteList_.map(o=>[o.site.id,o])),siteAt=id=>siteById.get(id)
const spot=n=>events[n].site?siteAt(events[n].site).centre:pt(events[n][1])
const whereOf=n=>{let s=events[n].site&&siteAt(events[n].site).site;return s?s.step||s.n:nameOf(events[n][1])}
function frameSite(o,step=!selected){
 if(o.site.far&&o.site.fig!=='egypt')return cam.slice()
 let v=(step||o.site.far||o.site.id==='egypt')&&(o.site.far?siteAt('egypt').site:o.site).view
 if(o.site.fig==='egypt'&&o.site.id!=='return'){v=siteAt('egypt').site.view;let s=Math.min(roomX(),roomY())/v[2],[x,y]=project(v[0],v[1]);return [x,y,s]}
 if(v)return [...project(v[0],v[1]),Math.min(roomX(),roomY())/v[2]]
 let half=(o.box[2]-o.box[0])/2;return [...o.centre,Math.min(closest(),Math.min(roomX(),roomY())/(half*3.3))]
}
const openSite=id=>jump('G-'+id)
const outLink=(t,u)=>'<a target=_blank rel=noopener href="'+u+'">'+t+' ↗</a>'
const scripture=(list,kind)=>list.length?list.map(r=>'<button class=chip onclick="readExtra(\''+r+'\')">'+r+'</button>').join(''):'<span>'+(kind==='extra'?'None. This is not in the Bible.':'No Gospel names this place.')+'</span>'
function factCard(f,at,by,more=''){
 let where=at?'<span class=gps>'+(+at[0]).toFixed(at[0]==Math.round(at[0]*1e5)/1e5?5:6)+'° N　'+(+at[1]).toFixed(at[1]==Math.round(at[1]*1e5)/1e5?5:6)+'° E</span>'+(by?'<br>'+outLink(by[0],by[1]):'<br><span>Reference pin</span>'):'<span class=gps>'+(f.c==='unknown'?'Unknown. No coordinate exists.':f.kind==='area'?'A region. No single point.':'No single point can be given.')+'</span>'
 return '<div class="fact '+f.c+'">'+kindLine(f)+'<div class=sure>'+sign(f.c)+'<b>'+surety[f.c][0]+'</b><span>'+f.w+'</span></div>'+tierLine(f)+'<dl><dt>Scripture</dt><dd>'+scripture(f.r,f.l)+'</dd>'+gospelRow(f)+'<dt>Coordinates</dt><dd>'+where+'</dd><dt>First century</dt><dd>'+f.then+'</dd><dt>Remains today</dt><dd>'+f.now+(f.u?.length?'<span class=links>'+f.u.map(u=>outLink(...u)).join('')+'</span>':'')+more+'</dd></dl></div>'
}
const sign=c=>'<i class="sign '+c+'" aria-hidden=true>'+(c==='disputed'||c==='unknown'?'?':c==='approximate'?'≈':'')+'</i>'
const kindLine=f=>'<p class="kind '+f.l+'"><b>'+kinds4[f.l][0]+'</b>'+stageNames(f.t)+'</p>'
const siteLine=s=>kindLine(s)+'<div class=sure>'+sign(s.c)+'<b>'+surety[s.c][0]+'</b><span>'+s.w+'</span></div>'+tierLine(s)
function siteCite(s){let u=[...(s.by?[s.by]:[]),...(s.u||[])];return u.length?'<details><summary>Sources · '+u.length+'</summary>'+u.map(([t,h])=>'<a class=ref target=_blank rel=noopener href="'+h+'">'+t+' ↗<span>'+new URL(h).hostname.replace('www.','')+'</span></a>').join('')+'</details>':''}
const siteRow=s=>'<button class=entry onclick="openSite(\''+s.id+'\')">'+sign(s.c)+s.n+'<span>'+surety[s.c][0]+(s.l==='gospel'?'':' · '+kinds4[s.l][0])+(s.r.length?' · '+s.r[0]:s.l==='gospel'?' · No passage':'')+' · '+tiers[s.e[0]][0]+'</span></button>'
function siteList(k){let near=sites.filter(s=>s.p===k);return near.length?'<h3>Related sites and proposals · '+near.length+'</h3>'+near.map(siteRow).join(''):''}
function siteCard(o){
 stop();cancelAnimationFrame(frame);selected=o;chosen=o.site.p;$('#view').value='Site'
 let s=o.site,rivals=s.g?sites.filter(v=>v.g===s.g&&v!==s):[],steps=events.map((e,n)=>[e,n]).filter(([e])=>e.site&&(e.site===s.id||s.g&&siteAt(e.site).site.g===s.g)||s.r.includes(e[3])||s.far&&s.fig&&e.site==='egypt')
 $('aside').innerHTML='<button class=text onclick="city(\''+s.p+'\')">← '+nameOf(s.p)+'</button><h1>'+s.n+'</h1>'+rivalFor(o)+factCard(s,s.at,s.by)+'<div class=actions>'+(s.far&&!s.fig?'':'<button class=primary onclick="openSite(\''+s.id+'\')">'+(s.far?'Show the way to Egypt':'Center on map')+'</button>')+'<button onclick="directory()">All places</button></div>'
 +figureFor(s)+(rivals.length&&!setOfSite(s.id)?'<h3>'+s.g+' · other proposals</h3>'+rivals.map(siteRow).join(''):'')
 +(steps.length?'<h3>Journey scenes · '+steps.length+'</h3>'+steps.map(([e,n])=>'<button class=entry onclick="go('+n+')">'+e[2]+'<span>'+e[3]+' · '+dateOf(n)+'</span></button>').join(''):'')
 +'<p class=sub>Certainty describes the place, not the event. '+(s.far&&s.at?'This place lies beyond the map. ':'')+(s.at?'Coordinates are copied from the source named above.':s.far?'It has no pin.':s.kind==='area'?'The label sits in the middle of the region.':'On the map, the label sits beside the place that the text names.')+'</p>'
 $('aside').scrollTop=0;draw()
}

function marker(x,y,kind,active,star){
 let r=active?8:6;c.save();c.lineWidth=2
 c.beginPath();c.arc(x,y,r+1.6,0,7);c.fillStyle='#16302b8f';c.fill()
 if(star){c.beginPath();for(let n=0;n<10;n++){let a=n*Math.PI/5-Math.PI/2,d=n%2?r*.48:r*1.25;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.closePath();c.fillStyle='#ffe7a8';c.fill();c.lineWidth=1.3;c.strokeStyle='#5a2410';c.stroke();c.restore();return}
 let color=active?'#be5527':kind==='verified'?'#135450':kind==='disputed'?'#8f3f1b':'#4d5f2a'
 c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=kind==='verified'||active?color:'#fff8e3';c.fill()
 c.strokeStyle=kind==='verified'||active?'#fff8d9':color;c.stroke()
 if(kind==='disputed'||kind==='approximate'){c.fillStyle=active?'#fff':color;c.font='bold '+(kind==='disputed'?10:12)+'px Arial';c.textAlign='center';c.fillText(kind==='disputed'?'?':'≈',x,y+3.8)}
 else if(kind==='traditional'&&!active){c.beginPath();c.arc(x,y,2,0,7);c.fillStyle=color;c.fill()}
 c.restore()
}
function underControls(){
 let key=W+':'+H+':'+document.body.className
 if(underControls.key!==key||performance.now()-underControls.at>250){
  underControls.key=key;underControls.at=performance.now()
  let m=cv.getBoundingClientRect();underControls.list=[...document.querySelectorAll('#view,.tools,#key,#status,.float,#finder,#layers,#drawer,.bring')].filter(e=>e.offsetWidth&&getComputedStyle(e).visibility!=='hidden').map(e=>{let r=e.getBoundingClientRect();return [r.left-m.left-3,r.top-m.top-3,r.right-m.left+3,r.bottom-m.top+3]})
 }
 return underControls.list
}
const rankOf={mark:0,call:1,area:2,plan:3}
let siteOrder=null
function drawSites(s,occupied){
 if(s>2600)return
 let step=!chosen&&!quietStep&&events[i].site,rset=rivalSetNow(),hot=o=>o===selected||step===o.site.id||step&&o.site.g&&o.site.g===siteAt(step).site.g||rset&&rset.items.some(it=>it.site===o.site)
 if(selected?.site?.fig==='egypt'&&selected.site.id!=='return'||step==='egypt')drawCorridor(s)
 if(step==='census'||selected?.site?.id==='census'||selected?.site?.id==='pilgrims')drawWays(s)
 if(selected?.site?.id==='steps'&&s>200)path(viewPoint,streetLine(),'#33200e',s*.011,[s*.013,s*.005]),path(viewPoint,streetLine(),'#ffe9b4',s*.007,[s*.013,s*.005])
 let all=sitesOn();if(!all&&!selected?.site&&!step)return rivalRings()
 let staged=picked.stages.size>0||!!libOn,few=narrowed()||staged&&sites.filter(keep).length<45,near=few?0:staged?.22:1
 siteOrder=siteOrder||[...siteList_].sort((a,b)=>a.site.s-b.site.s||(rankOf[a.site.kind]||0)-(rankOf[b.site.kind]||0))
 let busy=occupied.map(([l,r,y])=>[l-2,y-13,r+2,y+13]).concat(marks.map(m=>m.slice(0,4)),hits.filter(h=>h[2]-h[1]<16).map(([,l,r,y])=>[l,y-7,r,y+7]),underControls())
 let clear=(l,t,r,b)=>l>2&&r<W-2&&t>2&&b<H-2&&!busy.some(q=>l<q[2]&&r>q[0]&&t<q[3]&&b>q[1])
 let claim=(l,t,r,b,o)=>{busy.push([l,t,r,b]);marks.push([l,t,r,b,o])}
 for(let o of [...siteOrder.filter(hot),...siteOrder.filter(o=>!hot(o))]){
  let v=o.site,on=hot(o),main=o===selected||step===v.id&&!selected
  if(v.far||!on&&(!all||!siteShown(v)||v.list&&!staged||s<(v.s||3)*(compact.matches?1.15:1)*near||s>(v.max||2600)))continue
  if(on&&v.max&&s>v.max*3)continue
  let roof=v.kind==='plan'&&v.p==='Temple'?seen.get('JRS-PLATFORM')?.properties.height_est_m||0:0,[x,y]=viewPoint(o.centre,roof)
  if(x<-60||y<-60||x>W+60||y>H+60||!main&&lost(o.centre,roof))continue
  let quiet=v.quiet&&!main,call=!v.at&&!v.kind||v.kind==='call'||v.kind==='arrow'||v.lead,font=quiet||v.kind==='area'?'italic 600 13px Georgia':'600 12.5px Arial'
  c.font=font;let w=c.measureText(v.n).width+(call?26:12)
  if(v.kind==='arrow'){
   let [a,b]=viewPoint(project(...v.arrow)),d=Math.hypot(a-x,b-y)||1,l=Math.min(120,Math.max(60,d)),ux=(a-x)/d,uy=(b-y)/d,ex=x+ux*l,ey=y+uy*l
   c.save();c.lineCap='round';for(let [col,wd] of [['#3a2410',6],['#ffda86',3]]){c.strokeStyle=c.fillStyle=col;c.lineWidth=wd;c.setLineDash([9,7]);c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(ex+ux*(wd>4?15:12),ey+uy*(wd>4?15:12));c.lineTo(ex-uy*(wd>4?10:7.5),ey+ux*(wd>4?10:7.5));c.lineTo(ex+uy*(wd>4?10:7.5),ey-ux*(wd>4?10:7.5));c.closePath();c.fill()}c.restore()
   claim(Math.min(x,ex)-8,Math.min(y,ey)-8,Math.max(x,ex)+8,Math.max(y,ey)+8,o)
   let l0=Math.max(6,Math.min(W-w-6,x-w/2)),t=y-34;box(v,l0,t,w,on,'unknown');claim(l0,t,l0+w,t+24,o);continue
  }
  if(call){
   let [ox2,oy2]=v.lead?[v.lead[0]*72,v.lead[1]*62]:[v.off[0]*66,v.off[1]*46],best=null
   for(let [p,q] of [[1,1],[-1,1],[1,-1],[-1,-1],[1.7,1.2],[-1.7,-1.2],[.2,2],[.2,-2]]){let cx=x+ox2*p+(ox2*p<0?-1:1)*w*.3,cy=y+oy2*q,l=cx-w/2,t=cy-12;if(clear(l-3,t-3,l+w+3,t+27)){best=[l,t,cx,cy];break}}
   if(!best){if(!main)continue;let l=Math.max(4,Math.min(W-w-4,x-w/2)),t=Math.max(4,Math.min(H-40,y+30));best=[l,t,l+w/2,t+12]}
   let [l,t,cx,cy]=best,tx=Math.max(l+8,Math.min(l+w-8,x)),ty=y<t?t:y>t+24?t+24:cy
   c.save();c.lineCap='round';for(let [col,wd] of [['#182b26b0',3.6],['#fff3cf',1.5]]){c.strokeStyle=col;c.lineWidth=wd;c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke()}c.restore()
   if(v.kind==='plan'){marker(x,y,v.c,main,v.mark==='star');claim(x-9,y-9,x+9,y+9,o)}
   box(v,l,t,w,main,v.c);claim(l,t,l+w,t+24,o);continue
  }
  let dot=!quiet&&v.kind!=='area'
  if(dot){if(!main&&!clear(x-8,y-8,x+8,y+8))continue;marker(x,y,v.c,main);claim(x-9,y-9,x+9,y+9,o)}
  let places=dot?[[x+12+w/2,y],[x-12-w/2,y],[x,y-21],[x,y+22]]:[[x,y],[x,y-22],[x,y+22]],put=places.find(([a,b])=>clear(a-w/2,b-10,a+w/2,b+10))
  if(!put&&main)put=[Math.max(w/2+4,Math.min(W-w/2-4,x)),y-24]
  if(!put||!main&&compact.matches&&s<v.s*1.5*near&&v.kind!=='area')continue
  let [a,b]=put
  if(main){c.fillStyle='#903e20';c.beginPath();c.roundRect(a-w/2,b-12,w,24,5);c.fill()}
  label(v.n,a,b+4.5,font,quiet?'#e4eee0':v.kind==='area'?'#ffeec2':'#fff9e9');claim(a-w/2,b-11,a+w/2,b+11,o)
 }
 if(showRoads&&!narrowed()&&s>=16&&s<330)for(let r of roads){
  if(!r[1])continue
  let t=r[1]+' · approximate';c.font='italic 600 12px Georgia';let w=c.measureText(t).width+10
  for(let f of [.5,.36,.64,.24,.78]){let q=r.line[Math.floor(r.line.length*f)],[x,y]=viewPoint(q);if(lost(q)||!clear(x-w/2,y-24,x+w/2,y-4))continue;label(t,x,y-9,'italic 600 12px Georgia','#ffe9b4');busy.push([x-w/2,y-24,x+w/2,y-4]);break}
 }
 rivalRings()
}
function box(v,l,t,w,main,kind){
 c.save();c.beginPath();c.roundRect(l,t,w,24,5);c.fillStyle=main?'#903e20':'#fff8e4f2';c.fill()
 c.setLineDash(kind==='verified'?[]:[4,3]);c.lineWidth=1.4;c.strokeStyle=main?'#ffe3c4':kind==='verified'?'#135450':'#8f3f1b';c.stroke();c.setLineDash([])
 c.fillStyle=main?'#fff':kind==='verified'?'#135450':'#8f3f1b';c.textAlign='left'
 c.font='bold 12px Arial';c.fillText(kind==='verified'?'●':kind==='approximate'?'≈':'?',l+7,t+16.5);c.fillStyle=main?'#fff':'#2b2414';c.font='600 12.5px Arial';c.fillText(v.n,l+20,t+16.5);c.restore()
}


const eraNames={I:['In use in those years','Remains or a text overlap about 16 BC to AD 43'],O:['Older only','Its dated remains are older'],L:['Later only','Its dated remains are later'],N:['No dated remains','Nothing dated is tied to it']}
const siteClasses={E:['Excavated','Dug and reported'],S:['Surveyed','Recorded on the ground or known as a landmark, without a dig that this atlas relies on'],T:['Textual only','Known from texts. Nothing in the ground is tied to it'],P:['Tradition','A later tradition points here']}
const basisNames={M:['Mapped remains','The outline of standing remains, from OpenStreetMap contributors'],F:['Footprint estimate','Drawn from a published size or a rough position'],R:['Artistic reconstruction','Houses and streets here are imagined'],N:['Nothing drawn','The map shows a marker or a label only']}
const leftNames={V:['Visible','Something can be seen there today'],B:['Mostly buried','Little or nothing shows above ground'],D:['Destroyed','Gone'],S:['Partly under water','Part of it has sunk or was flooded'],U:['Unknown','No source read here says, or the place itself is unknown']}
const coordNames={X:['Exact structure','The point is the building or feature itself'],C:['Site center','The point is the middle of the site'],K:['Candidate','One proposal among several, or a weak point'],R:['Regional','An area, not a spot'],'-':['No coordinate','Nobody can give one']}
const regionNames={JR:'Jerusalem',JD:'Judea',SA:'Samaria',GL:'Galilee',PR:'Perea',DC:'Decapolis',PL:'Philip’s lands',PH:'Phoenicia',SY:'Syria',EG:'Egypt',FL:'Farther lands'}
const siteRows=`Jerusalem|JR|E|M|V|C|I|Herod’s city, to its fall in AD 70
Temple|JR|E|M|V|X|I|Herod’s platform, to AD 70
Market|JR|E|F|V|C|I|Paved street of Pilate’s time or a little later, to AD 70
Bethesda|JR|E|M|V|X|I|Pools in use before AD 70. The date of the northern one is debated
Siloam|JR|E|F|V|X|I|Pool and stepped street, to AD 70
Gethsemane|JR|P|N|V|K|I|A ritual bath of the Second Temple period nearby. The garden itself is remembered, not dug
Golgotha|JR|P|R|B|K|I|Old quarry and tombs outside the wall of the time. The tradition is at least of the fourth century
Olivet|JR|S|R|V|R|I|A ridge with ancient tombs
Bethany|JD|S|R|V|C|I|Village of the Gospels, about fifteen stadia from Jerusalem
Bethlehem|JD|S|R|V|C|N|Hill town. The sources used date little to those years
Fields|JD|P|N|V|K|N|Shrine at the traditional fields
Nazareth|GL|E|F|V|C|I|Early Roman houses
Cana|GL|E|R|V|K|I|Village of the Roman period at Karm er-Ras
Capernaum|GL|E|F|V|C|I|Village houses from about the first century BC on
Magdala|GL|E|F|V|C|I|Harbor from the first century BC. The synagogue was left about AD 67
Tiberias|GL|E|R|V|C|I|City of Antipas. Most of what is dug is later than its founding
Gennesaret|GL|S|R|V|R|N|A plain by the lake
Galilee|GL|S|N|V|R|I|A lake with old harbors, most without exact dates
Tabgha|GL|P|R|V|K|L|Springs. The churches are later
Bethsaida|PL|S|R|V|R|I|Midpoint between two excavated mounds. See each of them
Chorazin|GL|E|R|V|C|L|Much of what shows is later. Its first-century extent is debated
Nain|GL|S|R|V|C|N|Village. No dated remains used here
Decapolis|DC|E|R|V|K|L|Byzantine monastery at Kursi
Samaria|SA|T|R|U|K|N|Sychar. Not securely identified
Well|SA|P|N|V|X|N|A well inside a church, long linked with Jacob
Jordan|PR|S|N|V|R|N|River. The old channel has moved
Jericho|JD|E|R|V|C|I|Hasmonean and Herodian palace estate, from about 134 BC
Qumran|JD|E|M|V|C|I|Settlement from about 100 BC or later, to AD 68
Philippi|PL|E|M|V|C|I|Shrine of Pan and the city of Philip. A coin of AD 26/27 names him
Caesarea|JD|E|M|S|C|I|Harbor city of Herod, opened about 10 BC
Tyre|PH|E|R|V|C|I|Old city, in use throughout. Much of what stands is later
Sidon|PH|E|R|V|C|I|Old city, in use throughout. Many dug layers are older
nativity|JD|P|N|V|X|L|First church in the fourth century
egypt|EG|T|N|U|R|N|Matthew names only Egypt
einkarem|JD|P|N|V|X|L|Chapel of the fifth to sixth century under a sanctuary of 1939 to 1940
nazsyn|GL|T|N|U|-|N|Luke’s synagogue. No building identified
synchurch|GL|P|N|V|X|L|Medieval or later
precipice|GL|P|N|V|K|N|A hill pointed out later
sepphoris|GL|E|N|V|C|I|Rebuilt by Antipas after a fire. Most of what shows is later
maghtas|PR|P|N|V|C|L|Remembered since the fourth century. Roman and Byzantine remains
yahud|JD|P|N|V|C|L|Later monasteries
wilderness|JD|S|N|V|R|N|A desert region
quruntul|JD|P|N|V|C|L|Byzantine tradition. The monastery is of 1895
aenon1|DC|S|N|U|K|L|Named by Eusebius in the fourth century. Survey pottery is mostly Byzantine. No dig report was found for the springs
aenon2|SA|S|N|V|K|I|Many Roman-period sherds in a survey of 1962. No dig report was found
askar|SA|T|N|U|K|I|Roman tombs from the early first to the third century. No village of those years is dug
balata|SA|E|N|V|C|O|Bronze and Iron Age city, destroyed about 107 BC
gerizim|SA|E|N|V|C|O|Samaritan temple and town, in ruins since about 110 BC. A church of AD 484
sebaste|SA|E|N|V|C|I|Herod’s city. Much of what stands is of about AD 200
qana|GL|E|N|V|K|I|Jewish village of the Roman period
beatitudes|GL|P|N|V|K|N|A hillside chosen by tradition
capsyn|GL|E|N|V|C|I|Basalt walls of debated date under a white synagogue of the late fourth to sixth century
dalmanutha|GL|T|N|U|K|N|A name in Mark. The place is not known
ettell|PL|E|N|V|C|I|Mainly an Iron Age city, with Roman-period houses and coins of Philip
elaraj|PL|E|N|V|C|I|Finds of the first century BC and AD, then a Byzantine church
mountain|GL|T|N|U|-|N|Matthew names no mountain
gadara|DC|E|N|V|C|I|Hill city. Its northern theater is of about the start of the first century
gerasa|DC|E|N|V|C|I|Town with a sanctuary of Zeus. Most of what stands is of the second century
hippos|DC|E|N|V|C|I|Walled hilltop town. Most of what stands is later
tabor|GL|P|N|V|C|L|Tradition of the fourth century, with later churches
hermon|PL|S|N|V|R|N|Mountain range with a sanctuary on the summit
perea|PR|S|N|V|R|N|Region beyond the Jordan
damiyeh|PR|S|N|V|C|O|Iron Age sanctuary beside an old crossing
jreach|JD|S|N|V|R|N|Crossing area
pella|DC|E|N|V|C|L|Almost nothing of the first century has been found. The theater is of about AD 150
machaerus|PR|E|M|V|X|I|Fortress of about 90 BC, Herod’s palace from about 30 BC, taken by Rome in AD 71 or 72
ephraim|JD|S|N|V|K|N|Three Roman sherds among 66 in a survey
winter|JD|E|F|V|C|I|Hasmonean palaces, then three of Herod. One was burned after his death and rebuilt
sycamore|JD|T|N|U|-|N|Luke gives no spot
lazarus|JD|P|N|V|X|N|A rock tomb, much altered later
bethphage|JR|P|N|V|C|L|A church with earlier remains
dominus|JR|P|N|V|C|I|Tombs of the Second Temple period beside a later chapel
kidron|JR|S|N|V|R|I|Valley with rock-cut tombs
gihon|JR|S|N|V|X|I|The city’s spring, in use then and now
cenacle|JR|P|N|V|X|L|Hall built after 1335, over older walls of debated date
locked|JR|T|N|U|-|N|John gives no address
caiaphas|JR|P|N|V|X|L|Tradition of the sixth or seventh century. Church of 1931 over rock-cut caverns
kishle|JR|E|F|B|C|I|Foundations and drains of Herod’s palace
antonia|JR|P|N|D|K|I|Herod’s fortress. Little survives above ground
gabbatha|JR|P|N|V|X|L|Roman street, probably after AD 135
antipas|JR|T|N|D|-|N|Luke gives no address. Nothing is left of the Hasmonean palace
gardentomb|JR|S|N|V|X|O|Rock tomb of the eighth or seventh century BC, by Gabriel Barkay
akeldama|JR|P|N|V|C|I|Rock-cut tombs at the traditional field
portico|JR|T|F|D|R|I|Known from texts. The colonnade is gone
pinnacle|JR|T|F|D|K|I|Known from texts. Two corners are proposed
trumpet|JR|E|F|V|C|I|Herodian stone from the southwest corner, now in the Israel Museum
firstwall|JR|E|F|V|C|I|Older city wall, standing until AD 70
secondwall|JR|T|F|U|R|I|Known from Josephus. No certain remains
hinnom|JR|S|N|V|R|I|Valley with rock-cut tombs
tyropoeon|JR|S|N|B|R|I|Valley, mostly filled in later
qalunya|JD|E|N|V|K|I|Early Roman settlement. The colony came after AD 70
nicopolis|JD|E|N|V|K|I|Town of the foothills, with a later basilica
qubeibeh|JD|P|N|V|K|I|Signs of a Roman-period village. First named as Emmaus in 1290
abughosh|JD|P|N|V|K|I|The hill above was in use then. The church is of the twelfth century
tell|JD|E|M|V|C|O|Stone Age and Bronze Age mound
steps|JR|E|F|V|X|I|Latest sealed coins of about AD 30 to 31
annun|GL|P|R|V|X|L|Basilica of 1969 over Crusader and Byzantine churches
johnbirth|JD|P|N|V|X|L|Chapels from the fourth to fifth century. Baths of the first century lie in the village
primacy|GL|P|N|V|X|L|Chapel of 1933 on a church of the fourth or fifth century
ascension|JR|P|N|V|X|L|Crusader octagon. A round church of the late fourth century stood here first
maryborn|JR|P|N|V|C|L|A text of the second century and a church of the twelfth
herodium|JD|E|N|V|C|I|Herod’s palace, fort and burial place
ramah|JD|S|N|V|C|N|Old town of Benjamin, under modern er-Ram
zarephath|PH|E|N|V|C|I|Harbor town, dug at Sarafand from 1969
arimathea|JD|T|N|U|K|N|A proposal by name
pelusium|EG|E|N|V|C|I|Fortress city at the edge of Egypt
bubastis|EG|P|N|V|C|I|A well with pottery of the first to fourth century. The visit is a later tradition
matariyya|EG|P|N|V|C|L|The well is named from the thirteenth century, a sheltering tree from 1395
abuserga|EG|P|N|V|X|L|Fortress of about AD 300. The church was rebuilt about 1050
natrun|EG|P|N|V|R|L|Monasteries from the fourth century on
muharraq|EG|P|N|V|C|L|Church histories name the monastery from the fourteenth century
alexandria|EG|T|N|B|C|I|Great harbor city, mostly under the modern one
zechariah|JR|T|N|D|R|I|A scene in the sanctuary, of which nothing survives
joseph|GL|T|N|U|-|N|Matthew names no place
census|JD|T|N|U|R|N|A journey. No road is named
circumcision|JD|T|N|U|-|N|Luke names no place
magiherod|JR|T|N|U|R|N|Matthew names Jerusalem only
magi|JD|T|N|U|-|N|A house in Bethlehem
innocents|JD|T|N|U|R|N|Bethlehem and the country around it
return|GL|T|N|U|R|N|No road is named
pilgrims|SA|T|N|U|R|N|A yearly journey by one of several roads
trade|GL|T|N|U|-|N|No workshop is known
johnpreach|JD|T|N|V|R|N|Desert and river country
nicodemus|JR|T|N|U|-|N|John gives no house. A late text and a tomb tradition only
jairus|GL|T|N|U|-|N|No town is named
taxbooth|GL|T|N|U|-|N|No spot is given
pharisee|GL|T|N|U|-|N|No town is named
plain|GL|T|N|U|-|N|Luke names no place
boyheal|PL|T|N|U|-|N|No place is named
martha|JD|T|N|U|-|N|A village without a name in Luke
samaritaninn|JD|T|N|U|-|N|An inn in a parable
lepers|SA|T|N|U|-|N|No name is given
samvillage|SA|T|N|U|-|N|No name is given
richman|PR|T|N|U|-|N|On a road
simonleper|JD|T|N|U|-|N|A house in Bethany
figtree|JR|T|N|U|-|N|Beside a road
treasury|JR|T|N|D|R|I|A part of the Temple courts
siloamtower|JR|T|N|D|-|N|A tower that fell. Not found
annas|JR|T|N|U|-|N|No house of his has been identified. The convent shown as his is Armenian from the twelfth century
council|JR|T|N|U|-|N|The place of the council is disputed
wayofcross|JR|T|N|U|-|N|The way is unknown
judea|JD|S|N|V|R|N|Region
galileeland|GL|S|N|V|R|N|Region
samarialand|SA|S|N|V|R|N|Region
tencities|DC|S|N|V|R|N|Region of ten cities
idumea|JD|S|N|V|R|N|Region
ituraea|PL|S|N|V|R|N|Region
trachonitis|PL|S|N|V|R|N|Region
abilene|SY|S|N|V|R|N|Region
syria|SY|S|N|V|R|N|Roman province
phoenicia|PH|S|N|V|R|N|Region
canaan|PH|T|N|U|R|N|An old name for the country
sodom|JD|T|N|U|-|N|Place disputed
gomorrah|JD|T|N|U|-|N|Place disputed
nineveh|FL|E|N|V|C|O|Its greatness ended in 612 BC
babylon|FL|E|N|V|C|O|Old royal city, in decline by then
sheba|FL|T|N|U|R|N|A kingdom in the south
east|FL|T|N|U|R|N|Matthew says only “from the east”
cyrene|FL|E|N|V|C|I|Greek city with a large Jewish community
masada|JD|E|N|V|C|I|Herod’s palace from 35 BC, then the last rebels of the revolt
cypros|JD|E|N|V|K|I|Herod’s fort, to about AD 66
hyrcania|JD|E|N|V|C|I|Fortress, left soon after 4 BC
archelais|JD|E|N|V|C|I|From 4 BC to the first revolt. Resettled in the second century
engedi|JD|E|N|V|C|I|Village of the late Second Temple period and again in Byzantine times
feshkha|JD|E|N|U|C|I|From after 37 BC to about AD 95
umdan|JD|E|N|V|C|I|Synagogue hall from the later first century BC to the second revolt
qiryatsefer|JD|E|N|V|C|I|Village from late Hasmonean times to the second revolt
joppa|JD|E|N|U|C|I|Houses from the late first century BC to the first revolt
jamnia|JD|T|N|B|C|I|Known from Philo and Josephus. The mound is not dug
ascalon|JD|E|N|V|C|I|Basilica begun under Herod, rebuilt in the second and third centuries
alexandrium|SA|E|N|V|C|I|From the first century BC to about AD 70
antipatris|SA|E|N|V|C|I|From about 9 BC to the earthquake of AD 363
dor|PH|E|N|V|C|I|The statue in the synagogue is of about AD 41. What stands is of the second century
ptolemais|PH|E|N|B|C|I|Harbor pottery to the mid first century AD
gamla|PL|E|N|V|C|I|Destroyed in AD 67
yodfat|GL|E|N|V|C|I|From the third or second century BC to AD 67
scythopolis|DC|E|N|V|C|I|Refounded about 57 to 55 BC. Most of what stands is later
callirrhoe|PR|E|N|V|C|I|Founded about the first century BC, villa of the first century AD
petra|FL|E|N|V|C|I|Monuments from the first century BC to the early centuries AD
berytus|PH|T|N|V|C|I|Roman colony from 14 BC
damascus|SY|S|N|V|C|I|Temple begun early in the Roman period
seia|SY|E|N|V|C|I|Temple from 33/32 BC, with an inscription of 13/12 BC
antioch|SY|E|N|B|C|I|Street paved by Herod. Germanicus lay in state here in AD 19
dendera|EG|S|N|V|R|I|Temple from 54 BC, front hall decorated in AD 34
philae|EG|S|N|S|R|I|Temple of Augustus, by one source of 13/12 BC`.split('\n').map(l=>l.split('|'))


const dateClasses={in:['Made or written in those years','About 16 BC to AD 43'],span:['Broad date that covers those years','The source gives a wider range'],before:['Older than those years','Still read or used in them'],after:['Written later','An ancient writer looking back'],open:['Date disputed','Scholars differ']}
const primKinds={ins:'Inscription',coin:'Coin',scroll:'Scroll',text:'Text',obj:'Object',site:'Building or street'}
const prim=[
{id:'pilate',n:'The Pilate stone',e:'A',d:'AD 26 to 36',y:[26,36],dc:'in',k:'ins',mat:'Hard limestone, 80 × 68 × 20 cm',find:'Caesarea, reused as a step in the Roman theater. An Italian mission found it in 1961.',coll:'Israel Museum, Jerusalem · IAA 1961-529',lang:'Latin',
 sum:'A broken dedication that names Pontius Pilate and a “Tiberieum”, usually taken as a building in honor of Tiberius. What is left of his title reads as prefect of Judea. The museum’s own page title calls him procurator, a word that later writers use.',
 r:['Luke 3:1-18','John 18:28-40','Mark 15:16-20'],pl:['Caesarea','kishle'],reg:'Judea',th:[],q:['Yes. No source read here doubts it.','Caesarea is certain. The stone was reused, so its first building is unknown.','No. It names the governor, his title and the emperor. It does not mention Jesus.'],
 u:[['Israel Museum record','https://www.imj.org.il/en/node/6580989'],['Pontius Pilate: Recalled and Recycled · Biblical Archaeology Society','https://library.biblicalarchaeology.org/?p=10443']]},
{id:'theodotos',n:'The Theodotos synagogue inscription',e:'A|The date is debated. Most place it before AD 70',d:'Before AD 70 for most scholars',y:[-100,70],dc:'open',k:'ins',mat:'Limestone, 75 × 43 × 22 cm',find:'A cistern in the City of David, south of the Temple Mount. Raymond Weill found it in the early twentieth century.',coll:'Israel Antiquities Authority, shown by the Israel Museum, Jerusalem',lang:'Greek',
 sum:'Theodotos, a priest and head of a synagogue, built the synagogue for reading the Law and teaching the commandments. It had a guest room, chambers and water for people from abroad. It is the first known use of the word synagogue for a building.',
 dn:'The Israel Museum’s entry says first century BC. The Posen Library says late first century BC or early first century AD. P. Harland, after J. S. Kloppenborg, says before AD 70. H. C. Kee argued for the second or third century, and K. Atkinson answered him.',
 r:['Luke 4:16-30','Luke 4:31-41'],pl:['Jerusalem','Siloam'],reg:'Judea',th:['syn','road'],q:['Yes. No source read here doubts it.','Jerusalem is certain. The synagogue building itself has not been found.','No. It names no one from the Gospels.'],
 u:[['Posen Library · date and text','https://www.posenlibrary.com/entry/theodotos-inscription'],['Israel Museum entry · Google Arts & Culture','https://artsandculture.google.com/asset/greek-dedicatory-inscription-from-the-synagogue-of-theodotus-unknown/pQFOJqa5mPHa_w'],['Translation and date · P. Harland, Associations in the Greco-Roman World','https://philipharland.com/greco-roman-associations/270-dedication-of-a-synagogue-by-theodotos/']]},
{id:'warning',n:'The Temple warning (soreg) inscription',e:'A',d:'23 BC to AD 70',y:[-23,70],dc:'span',k:'ins',mat:'Stone. The fragment is 49 × 27 × 31 cm. Sources call it limestone or marble',find:'Jerusalem. One stone was found in 1871, built into a wall. A fragment turned up in 1935 by the Lions’ Gate, reused in a tomb.',coll:'The whole stone: Istanbul. The fragment: Israel Museum, Jerusalem · 1936-989',lang:'Greek',
 sum:'A notice from the low barrier, the soreg, around the inner Temple. No foreigner may pass it. Anyone caught has himself to blame for the death that follows.',
 ex:['with an inscription, which forbade any foreigner to go in under pain of death','Josephus on this barrier, Antiquities 15.417, Whiston'],
 r:['Mark 11:12-19','Acts 21:27-29'],pl:['Temple'],reg:'Judea',th:[],q:['Yes.','The Temple is certain. Both stones were found reused, so the exact spot is lost.','No. It is background to Acts 21, where Paul is accused of bringing a foreigner in.'],
 u:[['Inscriptions of Israel/Palestine · JERU0599, Brown University','https://search.inscriptionsisraelpalestine.org/inscriptions/jeru0599'],['Text and bibliography · K. C. Hanson','https://www.kchanson.com/ANCDOCS/greek/templewarning.html'],['The barrier · Josephus, War 5.193–194','https://lexundria.com/j_bj/5.184-5.227/wst']]},
{id:'trumpet',n:'The Trumpeting Place inscription',e:'A',d:'Herodian period, first century BC (museum)',y:[-37,-1],dc:'span',k:'ins',mat:'Stone, 31 × 86 × 26 cm',find:'On the street below the southwest corner of the Temple Mount, in the Western Wall excavations.',coll:'Israel Museum, Jerusalem · IAA 1978-1439',lang:'Hebrew',
 sum:'It reads “to the place of trumpeting to …” and breaks off. The museum says that it apparently fell from the southwest corner and was once part of a parapet. The last word may be “declare” the Sabbath or “distinguish” holy from common.',
 dn:'The stone was in place until AD 70.',
 r:['Matthew 4:1-11','Luke 4:1-13'],pl:['Temple','trumpet','pinnacle','Market'],reg:'Judea',th:[],q:['Yes.','The find-spot is certain. That it stood on top of that corner is a strong inference.','No. It never mentions the pinnacle. It shows where a trumpeter stood.'],
 u:[['Israel Museum record','https://www.imj.org.il/en/node/6580950'],['The Sabbath trumpet · Josephus, War 4.582','https://lexundria.com/j_bj/4.582/wst'],['Trumpeting on the Temple Mount · L. Ritmeyer','https://www.ritmeyer.com/2018/01/24/trumpeting-on-the-temple-mount/']]},
{id:'caiaphas',n:'The Caiaphas ossuary',e:'A|That it is the high priest’s is likely to some and not proven',d:'Herodian period, first century AD',y:[1,70],dc:'span',k:'obj',mat:'Soft limestone, 74 cm long and 29 cm wide',find:'A family burial cave at North Talpiyot in southern Jerusalem, dug by Zvi Greenhut in December 1990.',coll:'Israel Antiquities Authority, shown by the Israel Museum, Jerusalem',lang:'Name scratched twice: “Joseph son of Caiaphas”',
 sum:'The finest of twelve bone boxes in a family burial cave, richly decorated. Reports say that it held the bones of six people, one of them a man of about 60. The museum’s “AD 18 to 36” is the high priest’s time in office, not a date for the box.',
 r:['Mark 14:53-65','John 18:12-24','Matthew 26:57-68'],pl:['Jerusalem','caiaphas','annas','council'],reg:'Judea',th:[],q:['Yes.','It comes from a tomb. It does not show where the high priest lived.','No. Even if it is his, it says nothing about the trial.'],
 u:[['Israel Museum entry · Google Arts & Culture','https://artsandculture.google.com/asset/elaborate-ossuary-of-joseph-son-of-caiaphas/yAGAzBvDJz2-Kg'],['The excavator’s account · Z. Greenhut, Jerusalem Perspective','https://www.jerusalemperspective.com/2592'],['How sure is the link? · F. F. Judd, BYU Religious Studies Center (PDF)','https://rsc.byu.edu/sites/default/files/pub_content/pdf/05%20Judd.pdf']]},
{id:'magdalastone',n:'The Magdala stone',e:'A',d:'First century AD, before about AD 67',y:[1,67],dc:'span',k:'obj',mat:'Limestone, about 75 × 60 × 45 cm. Measurements differ between sources',find:'The middle of the main hall of the synagogue at Magdala, 2009.',coll:'Israel Antiquities Authority · 2010-2881. Often on loan. Copies stand at the site',
 sum:'A carved block with a seven-branched lampstand between two jars and columns, made while the Temple still stood. Some read the whole stone as a picture of the Temple. Others see common patterns. It may have held a scroll during the reading.',
 r:['Luke 8:1-3'],pl:['Magdala'],reg:'Galilee',th:['syn'],q:['Yes.','Yes. It stood in the synagogue at Magdala.','No. No Gospel puts Jesus in this building.'],
 u:[['The Metropolitan Museum of Art · loan record','https://www.metmuseum.org/art/collection/search/757657'],['Reading table or Temple image? · D. Gurevich, Bible and Interpretation','https://bibleinterp.arizona.edu/articles/magdalas-stone-contention']]},
{id:'magdalasyn',n:'The synagogue at Magdala',e:'A',d:'About 50 BC to AD 67',y:[-50,67],dc:'span',k:'site',mat:'Stone walls, benches, painted plaster, part of a mosaic floor',find:'Magdala (Migdal), dug in 2009 by D. Avshalom-Gorni and A. Najar. A second synagogue was announced in 2021.',coll:'In place, at the Magdala park',
 sum:'A main hall of about 120 square meters with benches along the walls, built in three phases. Coins run from AD 5 to 63. A coin of AD 43 is reported from under the mosaic, so that floor is later than Jesus. It is not sure that the first phase was already a synagogue.',
 r:['Luke 8:1-3','Luke 4:31-41'],pl:['Magdala'],reg:'Galilee',th:['syn'],q:['Yes. It is an excavated building.','Yes. The town is generally accepted as Magdala.','No. No Gospel describes a visit of Jesus to this town.'],
 u:[['Magdala’s synagogue and its coins · W. V. Cirafesi, Religions 13 (2022)','https://www.mdpi.com/2077-1444/13/12/1218/html'],['Ancient synagogues in Palestine · J. Magness (PDF)','https://jodimagness.org/wp-content/uploads/2024/07/Ancient-Synagogues-in-Palestine.pdf'],['Magdala · Archaeology','https://www.magdala.org/archaeology']]},
{id:'nazareth',n:'The Nazareth Inscription',e:'D',d:'About the turn of the era. Date and origin disputed',y:null,dc:'open',k:'ins',mat:'White marble, 60 × 28 × 6 cm, 37 kg',find:'Unknown. Its collector, W. Froehner, noted only that it was sent from Nazareth in 1878.',coll:'Bibliothèque nationale de France, Paris · Froehner.VIII.13',lang:'Greek, 22 lines',
 sum:'An imperial order. Tombs are not to be disturbed, and whoever moves the dead is to be tried and faces death. A study of 2020 traced the marble to the island of Kos and suggests a link with the tomb of a tyrant, Nikias. Its lead author says that this is not 100 percent certain.',
 dn:'The catalogue says first century and reports a wide debate, from Augustus to Nero.',
 r:['Matthew 28:1-15','John 20:1-18'],pl:['Nazareth'],reg:'Galilee',th:[],q:['It is an ancient text. No source read here calls it a fake.','No. Nobody recorded where it was found. This card is here for its name only, and it gets no pin.','No. A link with the burial of Jesus has not been shown.'],
 u:[['Bibliothèque nationale de France · Catalogue record','https://medaillesetantiques.bnf.fr/ws/catalogue/app/collection/record/ark:/12148/c33gb6sb'],['The marble study · Science News, 2020','https://www.sciencenews.org/article/nazareth-inscription-origins-may-refute-ties-jesus-resurrection']]},
{id:'philoshields',n:'Philo on Pilate’s gilded shields',e:'X|Written about AD 41 to 42',d:'Written about AD 41 to 42',y:[41,42],dc:'in',k:'text',lang:'Greek',coll:'Embassy to Gaius 299–306',
 sum:'Pilate set up gilded shields in Herod’s palace in Jerusalem. They bore no image, only an inscription. Leading Jews wrote to Tiberius, who was angry and had the shields moved to the temple of Augustus at Caesarea. Philo calls the palace the governor’s residence. The story stands in a letter of King Agrippa that Philo gives.',
 dn:'Philo wrote after Gaius died in AD 41, with a case to argue. The events are some years older.',
 ex:['dedicated some gilt shields in the palace of Herod, in the holy city','Embassy to Gaius 299, C. D. Yonge'],
 r:['Mark 15:16-20','John 18:28-40'],pl:['Jerusalem','kishle','Caesarea'],reg:'Judea',th:[],q:['Yes, the work is Philo’s. Scholars think that he wrote the letter himself.','Yes. He ties the governor’s house to Herod’s palace.','No. He says nothing about the trial of Jesus.'],
 u:[['Embassy to Gaius 299 · Perseids','https://cts.perseids.org/read/greekLit/tlg0018/tlg031/1st1K-eng1/299'],['305 · the shields go to Caesarea','https://cts.perseids.org/read/greekLit/tlg0018/tlg031/1st1K-eng1/305'],['306 · the governor’s residence','https://cts.perseids.org/read/greekLit/tlg0018/tlg031/1st1K-eng1/306'],['Pilate in Philo · H. K. Bond, Cambridge University Press','https://www.cambridge.org/core/books/pontius-pilate-in-history-and-interpretation/pilate-in-philo/FAB0D4712D058B0479D83C11378E7297']]},
{id:'philoflaccus',n:'Philo, Against Flaccus',e:'X|Written under Claudius, after AD 41',d:'Written under Claudius, after AD 41',y:[41,54],dc:'in',k:'text',lang:'Greek',coll:'Against Flaccus 36–40, 43, 55, 83',
 sum:'Philo tells of attacks on the Jews of Alexandria, usually put in AD 38. To mock King Agrippa, a crowd dressed a man called Carabas as a king, with a papyrus crown, a mat for a robe and a stick for a scepter. Philo also says that crucified men were sometimes taken down and given to their families before a feast.',
 dn:'No source read here gives a year for the book, only the reign of Claudius (AD 41 to 54).',
 ex:['flattened out a leaf of papyrus and put it on his head instead of a diadem','Against Flaccus 37, C. D. Yonge'],
 r:['Mark 15:16-20','Matthew 27:27-31','John 19:38-42'],pl:['alexandria','Golgotha'],reg:'Egypt',th:[],q:['Yes, the work is Philo’s.','Alexandria, not Jerusalem.','No. It is a parallel from the same age, aimed at a king and not at a condemned man.'],
 u:[['Against Flaccus · Early Christian Writings, Yonge translation','https://earlychristianwritings.com/yonge/book36.html']]},
{id:'philosabbath',n:'Philo on the weekly reading',e:'X|Philo wrote in the first half of the first century',d:'First half of the first century AD',y:[1,50],dc:'in',k:'text',lang:'Greek',coll:'Hypothetica 7.12–13',
 sum:'Philo describes what Jews did on each seventh day. They came together in one place, sat in order and heard the laws read, while a priest or an elder explained them.',
 r:['Luke 4:16-30','Luke 4:31-41'],pl:['nazsyn','capsyn','alexandria'],reg:'Egypt',th:['syn'],q:['Yes, the work is Philo’s. It survives in quotations.','It describes a custom, not one building.','No. It shows what such a meeting was like.'],
 u:[['Philo on the Weekly Reading of Scripture · Posen Library','https://www.posenlibrary.com/node/11175']]},
{id:'1qisaa',n:'The Great Isaiah Scroll (1QIsaᵃ)',e:'M',d:'Second half of the second century BC, for most',y:[-150,-100],dc:'before',k:'scroll',mat:'Parchment, 734 cm long and 22 to 25 cm high, 54 columns',find:'Qumran, Cave 1, 1946 to 1947',coll:'Israel Museum, Jerusalem · Shrine of the Book',lang:'Hebrew',
 sum:'The only scroll of a biblical book kept whole from this time. Read it beside Luke 4, where Jesus reads from Isaiah 61 in Nazareth. It shows what an Isaiah scroll of that age looked like. It was found near the Dead Sea, and nothing ties it to the scroll read in Nazareth.',
 dn:'The museum’s leaflet says 120 to 100 BC. Handwriting study says 150 to 125 BC. The museum’s catalogue entry prints a later date in one field and “Cave 11”, which looks like a slip.',
 r:['Luke 4:16-30','Luke 3:1-18'],pl:['Qumran','Nazareth','nazsyn'],reg:'Judea',th:['syn'],q:['Yes.','Qumran Cave 1 is certain.','No. Luke describes a scroll. He does not say which one.'],
 u:[['Israel Museum entry · Google Arts & Culture','https://artsandculture.google.com/asset/the-great-isaiah-scroll-ms-a-1qisa-1st-century-bce-unknown/egE3f_wDueWd4A'],['The Faces behind the Scrolls · Israel Museum leaflet (PDF)','https://museum.imj.org.il/pdf/dss-english.pdf'],['Radiocarbon dates · Jull and others, 1995 (PDF)','https://www.cambridge.org/core/services/aop-cambridge-core/content/view/8ABC8DDCB3043F747D7701B19B5BA520/S0033822200014740a.pdf/radiocarbon-dating-of-scrolls-and-linen-fragments-from-the-judean-desert.pdf']]},
{id:'1qs',n:'The Community Rule (1QS)',e:'M',d:'100 to 75 BC (museum leaflet and handwriting)',y:[-100,-75],dc:'before',k:'scroll',mat:'Parchment, 250 cm long and 24 cm high',find:'Qumran, Cave 1, 1946 to 1947',coll:'Israel Museum, Jerusalem · 96.83/208A-B',lang:'Hebrew',
 sum:'The rule book of a Jewish community: how to join, shared meals with a blessing over bread and wine, washing that counts only with a changed heart, and a call to prepare the way in the wilderness from Isaiah 40:3. John the Baptist is linked with the same verse.',
 dn:'The museum’s catalogue record gives a wider date, first century BC to first century AD.',
 r:['Luke 3:1-18','Mark 1:5'],pl:['Qumran','johnpreach'],reg:'Judea',th:['pure','syn'],q:['Yes.','Qumran Cave 1 is certain. That its owners lived in the buildings nearby is the usual view.','No. That John ever lived there is a theory.'],
 u:[['Israel Museum record','https://www.imj.org.il/en/node/6594062'],['John the Baptizer and Qumran · Bible Odyssey','https://www.bibleodyssey.org/passages/related-articles/john-the-baptizer-and-qumran']]},
{id:'1qphab',n:'The Habakkuk Commentary (1QpHab)',e:'M|One museum entry gives a later date, first century AD',d:'About 50 BC (leaflet), 30 to 1 BC (handwriting)',y:[-50,-1],dc:'before',k:'scroll',mat:'Parchment, 148 cm long and 14 cm high',find:'Qumran, Cave 1, 1946 to 1947',coll:'Israel Museum, Jerusalem · Shrine of the Book',lang:'Hebrew',
 sum:'It takes two chapters of the prophet Habakkuk line by line and applies them to the writer’s own days. It speaks of a Teacher of Righteousness and of the Kittim, a code name for the Romans. No other copy is known.',
 r:[],pl:['Qumran'],reg:'Judea',th:['syn'],q:['Yes.','Qumran Cave 1 is certain.','No. It shows how some Jews read the prophets as speaking of their own time.'],
 u:[['Israel Museum entry · Google Arts & Culture','https://artsandculture.google.com/asset/the-commentary-on-habakkuk-scroll-1qphab-written-in-hebrew-unknown/VAGcwQw4jLVP-A'],['The Pesher of Habakkuk · Posen Library','https://www.posenlibrary.com/node/13931']]},
{id:'coinphilip',n:'Coin of Philip the tetrarch',e:'A',d:'AD 26/27, year 30',y:[26,27],dc:'in',k:'coin',mat:'Copper alloy, about 19 mm, 7.4 g',find:'Minted at Caesarea Paneas, the Gospels’ Caesarea Philippi',coll:'British Museum 1907,1102.28, and other pieces · RPC I 4944',lang:'Greek',
 sum:'Front: head of Tiberius with his name. Back: a temple with four columns and the words “under Philip the tetrarch”. Philip is the ruler named in Luke 3:1.',
 r:['Luke 3:1-18','Mark 8:27-33'],pl:['Philippi','Bethsaida'],reg:'Philip’s lands',th:['coins'],q:['Yes.','The mint is certain. The coin does not say which temple it shows.','No. It shows Philip in office in one year.'],
 u:[['RPC I 4944 · University of Oxford','https://rpc.ashmus.ox.ac.uk/coins/1/4944'],['British Museum 1907,1102.28','https://www.britishmuseum.org/collection/object/C_1907-1102-28']]},
{id:'coinantipas',n:'Coin of Herod Antipas',e:'A',d:'AD 29/30, year 33',y:[29,30],dc:'in',k:'coin',mat:'Copper alloy, about 18 mm, 6.4 g',find:'Minted at Tiberias',coll:'Oxford lists three pieces, one of them in London · RPC I 4923',lang:'Greek',
 sum:'Front: a palm branch and “of Herod the tetrarch, year 33”. Back: the word Tiberias in a wreath. The coins of Antipas carry no portrait, unlike those of his brother Philip.',
 r:['John 6:23','Mark 6:17-29','Luke 23:6-12'],pl:['Tiberias','Galilee','antipas'],reg:'Galilee',th:['coins'],q:['Yes.','The mint is certain.','No. It shows Antipas and his new city in those years.'],
 u:[['RPC I 4923 · University of Oxford','https://rpc.ashmus.ox.ac.uk/coins/1/4923'],['RPC I 4926 · the next year','https://rpc.ashmus.ox.ac.uk/coins/1/4926']]},
{id:'coinpilate',n:'Bronze coin of Pilate’s years',e:'A',d:'AD 30, year 17 of Tiberius',y:[29,31],dc:'in',k:'coin',mat:'Copper alloy, about 16 mm, 1.8 g',find:'Jerusalem by the Oxford catalogue and the British Museum. One other database says Caesarea',coll:'British Museum 1908,0110.526 · Israel Museum, Sofaer collection · RPC I 4968',lang:'Greek',
 sum:'Front: “of Tiberius Caesar” around an augur’s staff, a tool of Roman religion. Back: the year 17 in a wreath. The coin does not name Pilate. The British Museum lists him as the governor. Two sister coins are of AD 29 and 31.',
 r:['Luke 3:1-18','Mark 12:41-44'],pl:['Jerusalem','Temple','kishle'],reg:'Judea',th:['coins'],q:['Yes.','The land is certain. The mint is most often given as Jerusalem.','No. It is small change from the years of the ministry.'],
 u:[['British Museum 1908,0110.526','https://www.britishmuseum.org/collection/object/C_1908-0110-526'],['RPC I 4968 · AD 30','https://rpc.ashmus.ox.ac.uk/coins/1/4968'],['RPC I 4967 · AD 29','https://rpc.ashmus.ox.ac.uk/coins/1/4967'],['RPC I 4969 · AD 31','https://rpc.ashmus.ox.ac.uk/coins/1/4969']]},
{id:'coinagrippa',n:'Coin of King Agrippa I',e:'A',d:'AD 41/42, year 6',y:[41,42],dc:'in',k:'coin',mat:'Copper alloy, about 17 mm, 2.6 g',find:'Minted in Jerusalem, by the usual view',coll:'British Museum, Israel Museum and others · RPC I 4981',lang:'Greek',
 sum:'Front: a fringed canopy and “of King Agrippa”. Back: three ears of grain and year 6. It belongs to the time after the resurrection, when Judea had a king again and no Roman governor. This is the Herod of Acts 12.',
 dn:'K. Lönnquist proposed Agrippa II and Caesarea instead. The Oxford catalogue reports this and keeps Agrippa I and Jerusalem.',
 r:['Acts 12:19-23'],pl:['Jerusalem','Caesarea'],reg:'Judea',th:['coins'],q:['Yes.','Jerusalem, by the usual view.','No. It marks the change of rule about ten years later.'],
 u:[['RPC I 4981 · University of Oxford','https://rpc.ashmus.ox.ac.uk/coins/1/4981'],['British Museum · canopy coin','https://www.britishmuseum.org/collection/object/C_TC-p230-1-AgrII']]},
{id:'denarius',n:'Denarius of Tiberius',e:'A',d:'AD 14 to 37',y:[14,37],dc:'in',k:'coin',mat:'Silver, about 3.6 g',find:'Minted at Lugdunum (Lyon) in Gaul',coll:'British Museum R1850,0305.237, and many others',lang:'Latin',
 sum:'Front: Tiberius with a laurel wreath. Back: a seated woman with a branch and a scepter. Collectors call it the tribute penny, after the coin that Jesus asks to see. That name is a tradition. Mark says only that it was a denarius with Caesar’s image.',
 dn:'Finds in the land suggest that denarii were not yet the common silver coin there. The Tyrian shekel was.',
 r:['Mark 12:13-17','Matthew 20:1-16'],pl:['Temple'],reg:'Farther lands',th:['coins'],q:['Yes.','Its mint is known. This piece has no find-spot in the land.','No. Nobody can say which type was handed to Jesus.'],
 u:[['British Museum R1850,0305.237','https://www.britishmuseum.org/collection/object/C_R1850-0305-237'],['The tax story · Notre Dame Magazine','https://magazine.nd.edu/news/biblical-tax-story-rendered-implausible/']]},
{id:'tyreshekel',n:'Shekel of Tyre from a Jerusalem drain',e:'A',d:'AD 22',y:[22,22],dc:'in',k:'coin',mat:'Silver, 13 g',find:'The main drain of Second Temple Jerusalem. Eli Shukron and Ronny Reich announced it in 2008.',coll:'Israel Antiquities Authority. No number is published on the pages read',lang:'Greek',
 sum:'Front: the god Melqart. Back: an eagle on a ship’s prow. Until the revolt, people paid the yearly half shekel for the Temple in good silver from Tyre. That the owner of this coin was on the way to pay it is the finder’s suggestion.',
 r:['Matthew 17:24-27','John 2:13-22','Matthew 21:12-17'],pl:['Jerusalem','Temple','Market','Tyre'],reg:'Judea',th:['coins'],q:['Yes.','The find-spot is certain.','No. It is the kind of coin that the Temple tax called for.'],
 u:[['Half shekel and Tyrian silver · Hebrew University','https://en.huji.ac.il/news/rare-half-shekel-coin-great-revolt-found-jerusalem%E2%80%99s-ophel-excavations'],['A shekel of Tyre · Harvard Art Museums 2002.129.17','https://harvardartmuseums.org/collections/object/99897'],['Rare ancient coin found in Jerusalem · Israel Ministry of Foreign Affairs','https://embassies.gov.il/MFA/IsraelExperience/history/Pages/Rare%20ancient%20coin%20found%20in%20Jerusalem%20excavations%2019-Mar-2008.aspx']]},
{id:'street',n:'The stepped street from Siloam',e:'A|Coins under the paving run to about AD 31',d:'About AD 30 to 31 or a little later',y:[30,36],dc:'in',k:'site',mat:'Limestone slabs, about 10,000 tons',find:'Jerusalem, from the Pool of Siloam up to the Temple Mount',coll:'In place, City of David',
 sum:'A stepped street about 600 meters long and 8 meters wide. More than 100 coins lay sealed under its paving stones, the latest of AD 17 to 31. The excavators conclude that it was built under Pontius Pilate. It may have been new in the last year of Jesus, or not yet built.',
 r:['John 9:1-12'],pl:['Siloam','steps','Market','Jerusalem'],reg:'Judea',th:['road'],q:['Yes. It is an excavated street.','Yes.','No. John names the pool, not the street.'],
 u:[['Street built under Pilate · ScienceDaily, on the Tel Aviv journal study','https://www.sciencedaily.com/releases/2019/10/191021082748.htm']]},
{id:'boat',n:'The Galilee boat',e:'A',d:'First century BC to first century AD',y:[-100,100],dc:'span',k:'obj',mat:'Cedar planks and oak frames, 8.2 × 2.3 × 1.2 m',find:'The lake bed by Kibbutz Ginosar. Two brothers, Yuval and Moshe Lufan, found it in January 1986.',coll:'Yigal Allon Center, Ginosar',
 sum:'A mended working boat of twelve kinds of wood. The excavator, S. Wachsmann, reckons a crew of five, four at the oars and one to steer, and room for about fifteen in all. “Jesus Boat” is a nickname.',
 dn:'The date rests on carbon tests, pottery and the way it was built.',
 r:['Luke 5:1-11','Mark 4:35-41','John 21:1-19'],pl:['Galilee','Gennesaret','Magdala','Capernaum'],reg:'Galilee',th:['boat'],q:['Yes.','The find-spot is certain.','No. Nothing links this boat with Jesus or his disciples.'],
 u:[['The ancient boat · Yigal Allon Center','https://yigal-allon-centre.org.il/en/the-museum/the-ancient-boat/'],['Ancient seafaring and the boat · S. Wachsmann','https://jesusboat.com/jesusboat-archive/ancient-seafaring-and-the-jesus-boat']]},
{id:'nets',n:'Net weights and hooks from Magdala',e:'A',d:'First century AD to AD 67',y:[1,67],dc:'span',k:'obj',mat:'Lead weights and metal hooks',find:'On paved floors at Magdala, in the dig of 2010 to 2012 south of the synagogue',coll:'Magdala Archaeological Project',
 sum:'Large numbers of lead net weights and fish hooks lay on the pavements. Four small plastered vats between the synagogue and the harbor may have been for salting fish, but the excavators are not sure. The town’s Greek name, Taricheae, comes from the word for salting.',
 r:['Luke 5:1-11','Luke 8:1-3'],pl:['Magdala','Galilee'],reg:'Galilee',th:['boat'],q:['Yes.','Yes. They come from a dated dig.','No. They show the work of the town.'],
 u:[['The Magdala Archaeological Project · ʿAtiqot 90 (PDF)','https://www.anahuac.mx/mexico/EscuelasyFacultades/educacion/sites/default/files/inline-files/The-Magdala-Archaeological-Project.pdf'],['Fishing and trade at Magdala · R. Hakola (PDF)','https://core.ac.uk/download/84363323.pdf']]},
{id:'baths',n:'Ritual baths at Magdala',e:'A',d:'Mid first century BC to AD 67',y:[-50,67],dc:'span',k:'site',mat:'Cut stone, seven steps each. One is 2.05 × 1.90 m, another 2.5 × 2.0 m',find:'A block of houses south of the synagogue at Magdala',coll:'In place, at the Magdala park',
 sum:'Three stepped pools that filled with ground water from beside the lake. Scholars take such pools as places for ritual washing. Some prefer the plain name “stepped pools”.',
 r:['Mark 7:1','John 2:1-11'],pl:['Magdala'],reg:'Galilee',th:['pure'],q:['Yes. They are excavated.','Yes.','No. They show how people lived with the purity rules that the Gospels mention.'],
 u:[['The Magdala Archaeological Project · ʿAtiqot 90 (PDF)','https://www.anahuac.mx/mexico/EscuelasyFacultades/educacion/sites/default/files/inline-files/The-Magdala-Archaeological-Project.pdf'],['Bathing and stepped pools · R. Bonnie, open access (PDF)','https://library.oapen.org/bitstream/20.500.12657/87357/1/9781003268222_10.4324_9781003268222-8.pdf']]},
{id:'stoneware',n:'Chalk cups and bowls',e:'A',d:'Second half of the first century BC to the second century AD',y:[-50,150],dc:'span',k:'obj',mat:'Soft chalk, cut by hand or on a lathe',find:'Workshops at ʿEinot Amitai by Nazareth and at Reina, south of Kafr Kanna. Vessels in many towns',coll:'Several excavations',
 sum:'Stone was held not to pass on impurity, so many homes kept stone cups and bowls. At ʿEinot Amitai close to 500 cores and broken pieces were found, all of small vessels. No page read here reports a large stone jar from Cana like those in John 2.',
 r:['John 2:1-11','Mark 7:1'],pl:['Cana','Nazareth','sepphoris','qana'],reg:'Galilee',th:['pure'],q:['Yes.','The workshops are certain. They are dated only as Roman period.','No. They show what stone vessels were for.'],
 u:[['Chalk quarry at ʿEinot Amitai · Adler and Mizzi, Israel Exploration Journal 72','https://cris.iucc.ac.il/en/publications/a-roman-era-chalk-quarry-and-chalk-vessel-workshop-at-ceinot-amit/'],['A stone vessel workshop in Galilee · Biblical Archaeology Society','https://www.biblicalarchaeology.org/daily/news/jewish-purification-stone-vessel-workshop-galilee/']]},
{id:'josjohn',n:'Josephus on John the Baptist',e:'L|c. AD 93–94',d:'Written about AD 93 to 94',y:[93,94],dc:'after',k:'text',lang:'Greek',coll:'Antiquities 18.116–119',
 sum:'Josephus calls John a good man who urged justice, piety and baptism. Herod Antipas feared his hold on the crowds, sent him as a prisoner to Machaerus and had him killed there. Josephus tells of no banquet and no dance.',
 ex:['who was a good man, and commanded the Jews to exercise virtue','Antiquities 18.117, Whiston'],
 r:['Mark 6:17-29','Matthew 14:3-12','Luke 3:19-20'],pl:['machaerus','johnpreach','Jordan'],reg:'Perea',th:[],q:['The passage is widely accepted as his.','Yes. He names Machaerus.','It tells of John’s death on its own. The Gospels name no place.'],
 u:[['Antiquities 18.116–119 · Lexundria, Whiston','https://lexundria.com/j_aj/18.116-18.119/wst'],['The fortress · War 7.163–177','https://lexundria.com/j_bj/7.163-7.177/wst']]},
{id:'josjericho',n:'Josephus on the palaces of Jericho',e:'L|c. AD 75 to 94',d:'Written about AD 75 to 94',y:[75,94],dc:'after',k:'text',lang:'Greek',coll:'War 2.57 and Antiquities 17.340',
 sum:'After Herod died, Simon, one of his servants, put on a crown and burned the royal palace at Jericho. Herod’s son Archelaus rebuilt it in splendor and planted palms on the plain. He says neither which of the palaces burned nor what was changed.',
 ex:['the royal palace that was at Jericho, and many other costly edifices besides','War 2.57, Whiston'],
 r:['Luke 19:1-10','Mark 10:46-52'],pl:['Jericho','winter'],reg:'Judea',th:[],q:['Yes, the works are his.','Yes. Digs have uncovered the palaces.','No. Luke names no palace visit.'],
 u:[['War 2.57','https://lexundria.com/j_bj/2.57/wst'],['Antiquities 17.340','https://lexundria.com/j_aj/17.340/wst']]},
{id:'jostemple',n:'Josephus on the Temple Mount',e:'L|c. AD 75 to 94',d:'Written about AD 75 to 94',y:[75,94],dc:'after',k:'text',lang:'Greek',coll:'Antiquities 15.411–412 and 15.417, War 4.582 and 5.184–227',
 sum:'The royal portico ran along the south side, so high that a person who looked down grew dizzy. A stone barrier three cubits high carried warnings in Greek and Latin. A priest gave a trumpet signal when each Sabbath began and ended. He names no corner for the trumpet and never says pinnacle.',
 ex:['if any one looked down from the top of the battlements, or down both those altitudes, he would be giddy','Antiquities 15.412, Whiston'],
 r:['Matthew 4:1-11','Mark 13:1-13','John 10:22-39'],pl:['Temple','pinnacle','trumpet','portico'],reg:'Judea',th:[],q:['Yes, the works are his. He knew the Temple himself.','Yes.','No. He describes the place, not the temptation.'],
 u:[['Antiquities 15.411 · the portico','https://lexundria.com/j_aj/15.411/wst'],['Antiquities 15.412 · the height','https://lexundria.com/j_aj/15.412/wst'],['War 4.582 · the trumpet','https://lexundria.com/j_bj/4.582/wst'],['War 5.184–227 · the courts','https://lexundria.com/j_bj/5.184-5.227/wst']]},
{id:'joscaiaphas',n:'Josephus on Annas and Caiaphas',e:'L|c. AD 93–94',d:'Written about AD 93 to 94',y:[93,94],dc:'after',k:'text',lang:'Greek',coll:'Antiquities 18.34–35, 18.95 and 20.198',
 sum:'The governor Gratus removed Ananus, the Gospels’ Annas. After three others, Joseph Caiaphas followed. Vitellius later removed Caiaphas and appointed Jonathan, a son of Ananus. All five sons of the elder Ananus became high priest. That Annas was his father-in-law is in John only.',
 r:['John 18:12-24','Matthew 26:57-68','Luke 3:1-18'],pl:['caiaphas','annas','council','Jerusalem'],reg:'Judea',th:[],q:['Yes, the work is his.','He gives no house for either man.','No. He says nothing here about the trial.'],
 u:[['Antiquities 18.34–35','https://lexundria.com/j_aj/18.34-18.35/wst'],['Antiquities 18.95','https://lexundria.com/j_aj/18.95/wst'],['Antiquities 20.198','https://lexundria.com/j_aj/20.198/wst']]},
{id:'joscensus',n:'Josephus on the census of Quirinius',e:'L|c. AD 93–94',d:'Written about AD 93 to 94',y:[93,94],dc:'after',k:'text',lang:'Greek',coll:'Antiquities 18.1–10',
 sum:'Quirinius came to take account of property in Judea, with Coponius as governor. Judas called on people to refuse, and said that the assessment was a start of slavery. How this fits with the census in Luke 2 is an old question.',
 ex:['no better than an introduction to slavery','Antiquities 18.4, Whiston'],
 r:['Luke 2:1-7'],pl:['census','Bethlehem'],reg:'Judea',th:['coins'],q:['Yes, the work is his.','Judea as a whole.','No. He does not mention Bethlehem or the family.'],
 u:[['Antiquities 18.1–10','https://lexundria.com/j_aj/18.1-18.10/wst']]},
{id:'josroad',n:'Josephus on the road to Jerusalem',e:'L|Late first century AD',d:'Written late in the first century AD',y:[93,100],dc:'after',k:'text',lang:'Greek',coll:'Life 269',
 sum:'The quick way from Galilee to Jerusalem ran through Samaria and took three days. Josephus speaks of his own journeys in the 60s.',
 ex:['for in that road you may, in three days’ time go from Galilee to Jerusalem','Life 269, Whiston'],
 r:['John 4:3-42','Luke 9:51-56','Luke 2:41-50'],pl:['pilgrims','Samaria','Well','samvillage'],reg:'Samaria',th:['road'],q:['Yes, the work is his.','He names regions, not a road that can be traced.','No. It gives the pace of such a journey.'],
 u:[['Life 269','https://lexundria.com/j_vit/269/wst']]},
{id:'josreading',n:'Josephus on hearing the Law',e:'L|Later than the Antiquities of AD 93–94',d:'Written after the Antiquities of AD 93 to 94',y:[94,100],dc:'after',k:'text',lang:'Greek',coll:'Against Apion 2.175',
 sum:'Moses, he says, had the people leave their work and gather to hear the Law, not once or twice but every week.',
 ex:['to assemble together for the hearing of the law','Against Apion 2.175, Whiston'],
 r:['Luke 4:16-30'],pl:['nazsyn'],reg:'Judea',th:['syn'],q:['Yes, the work is his.','A custom, not one building.','No.'],
 u:[['Against Apion 2.175','https://lexundria.com/j_ap/2.175/wst']]},
{id:'tacitustax',n:'Tacitus on the tribute of Judea',e:'L|Second century AD',d:'Written in the early second century AD',y:[110,120],dc:'after',k:'text',lang:'Latin',coll:'Annals 2.42',
 sum:'Under Tiberius the provinces of Syria and Judea, worn out by their burdens, asked for lower tribute.',
 ex:['exhausted by their burdens, implored a reduction of tribute','Annals 2.42, Church and Brodribb'],
 r:['Mark 12:13-17'],pl:['Jerusalem'],reg:'Judea',th:['coins'],q:['Yes, the work is his.','The two provinces.','No. It is the setting for the question about Caesar’s coin.'],
 u:[['Annals 2.42 · Sacred Texts','https://sacred-texts.com/cla/tac/a02040.htm']]}]
const primOf=id=>prim.find(p=>p.id===id)
const primFor=k=>prim.filter(p=>p.pl.includes(k)||k==='Jerusalem'&&p.pl.some(v=>cityKeys.includes(v)))
const primPlace=id=>gps[id]&&cards[id]?nameOf(id):siteOf(id)?.n||id
const openPlace=id=>gps[id]&&cards[id]?city(id):openSite(id)

const factWhen={in:'From those years',span:'Broad date',late:'Later evidence',story:'Gospel text'}
const life=[
{id:'coins',n:'Coins, wages and taxes',short:'Coins and taxes',lead:'Three kinds of money met in the market: small local bronze, silver from Tyre and the silver denarius of Rome.',
 f:[['story','In Jesus’ story a day in the vineyard pays one denarius (Matthew 20:2). Other sources give the same or less: a drachma a day for a guide in the book of Tobit, and about 0.2 to 0.4 of a denarius for day workers in Egypt.','Wages in Egypt · J. Gee, BYU','https://rsc.byu.edu/new-testament-history-culture-society/cares-world'],
 ['in','A silver shekel struck at Tyre in AD 22 lay in a Jerusalem drain. This kind of silver paid the yearly half shekel for the Temple.','Hebrew University','https://en.huji.ac.il/news/rare-half-shekel-coin-great-revolt-found-jerusalem%E2%80%99s-ophel-excavations'],
 ['in','Antipas put palms and a wreath on his coins at Tiberias, and no portrait. Philip put the emperor’s head on his.','Coins of Antipas · Biblical Archaeology Society','https://library.biblicalarchaeology.org/?p=115540'],
 ['late','Tacitus says that Judea asked Tiberius for lower tribute.','Annals 2.42','https://sacred-texts.com/cla/tac/a02040.htm'],
 ['late','By the reckoning of the Mishnah, about AD 200, a denarius was worth 192 of the smallest bronze coins, the perutah. Nobody has shown the exact rate in Jesus’ day.','Mishnah Kiddushin 1:1, note · COJS','https://cojs.org/?p=6787']],
 gap:'No document of the first century that states a day’s wage in Judea was found.'},
{id:'syn',n:'Synagogues and scrolls',short:'Synagogues and scrolls',lead:'Synagogue means a gathering. People met every week, sat together, heard the Law read and had it explained.',
 f:[['in','Philo, writing in those years, says that Jews sat together in order each seventh day and heard the laws read.','Hypothetica 7.12–13 · Posen Library','https://www.posenlibrary.com/node/11175'],
 ['span','At Umm el-ʿUmdan by Modiʿin a hall of about 11 by 8.6 meters, with stepped benches and two rows of columns, was in use from Herod’s time.','New Encyclopedia of Archaeological Excavations','https://library.biblicalarchaeology.org/book/the-new-encyclopedia-of-archaeological-excavations-in-the-holy-land/umm-el-umdan-khirbet-modiin/'],
 ['span','Gamla’s hall has rows of stone benches and a stepped bath nearby. Its date is debated, from the late first century BC on.','New Encyclopedia of Archaeological Excavations','https://library.biblicalarchaeology.org/book/the-new-encyclopedia-of-archaeological-excavations-in-the-holy-land/gamala/'],
 ['span','About four in five of the Dead Sea Scrolls are leather or parchment. The rest are papyrus.','Israel Antiquities Authority','https://deadseascrolls.org.il/learn-about-the-scrolls/conservation'],
 ['late','A minority view, by L. Matassa, holds that no building can be safely named a first-century synagogue.','Invention of the First-Century Synagogue · SBL Press (PDF)','https://repositorio.uca.edu.ar/bitstream/123456789/8011/1/invention-first-century-synagogue.pdf']],
 gap:'No building at Nazareth has been identified as its synagogue.'},
{id:'road',n:'Roads and hospitality',short:'Roads and lodging',lead:'The Gospels show people walking in company, staying with friends and stopping at an inn. Nobody measured the way for them.',
 f:[['late','Josephus gives three days from Galilee to Jerusalem by the quick way through Samaria.','Life 269','https://lexundria.com/j_vit/269/wst'],
 ['in','In Jerusalem a stepped street 600 meters long climbed from Siloam to the Temple. The latest coins under it are of AD 17 to 31.','ScienceDaily, on the Tel Aviv journal study','https://www.sciencedaily.com/releases/2019/10/191021082748.htm'],
 ['late','The earliest known milestone of the province of Judea is of AD 69. The roads that Jesus walked had none.','B. Isaac, Scripta Classica Israelica 34 (PDF)','https://scriptaclassica.org/index.php/sci/article/download/2339/1733'],
 ['story','The word kataluma in Luke 2:7, often “inn”, means a place to stay. One study reads the line as no room in the family’s own lodging.','New Testament Studies (2010)','https://www.doi.org/10.1017/S0028688509990282'],
 ['span','The Theodotos stone tells of guest rooms and water beside a synagogue for travelers from abroad.','P. Harland, translation','https://philipharland.com/greco-roman-associations/270-dedication-of-a-synagogue-by-theodotos/']],
 gap:'The roads on this map are approximate corridors. None is a surveyed first-century track.'},
{id:'boat',n:'Boats and fishing',short:'Boats and fishing',lead:'The Gospels show crews out at night with nets. Strabo writes that fish from this lake were good for pickling.',
 f:[['span','The Galilee boat is 8.2 meters long. The excavator reckons four at the oars, one to steer and room for about fifteen.','S. Wachsmann','https://jesusboat.com/jesusboat-archive/ancient-seafaring-and-the-jesus-boat'],
 ['span','At Magdala many lead net weights and hooks lay on paved floors of the first century to AD 67.','ʿAtiqot 90 (PDF)','https://www.anahuac.mx/mexico/EscuelasyFacultades/educacion/sites/default/files/inline-files/The-Magdala-Archaeological-Project.pdf'],
 ['span','Magdala had a stone quay from the first century BC. It now lies inland, because the lake has drawn back.','R. Hakola (PDF)','https://core.ac.uk/download/84363323.pdf'],
 ['late','Sixteen old harbors are known round the lake. Most have no exact date.','Jerusalem Perspective','https://www.jerusalemperspective.com/?p=2418'],
 ['late','It is often said that fishermen had to lease their rights. R. Hakola finds that unlikely here and reads the toll post at Capernaum as a tax on goods.','R. Hakola (PDF)','https://core.ac.uk/download/84363323.pdf']],
 gap:'That crews fished at night comes from Luke 5:5 and John 21:3, not from a find.'},
{id:'pure',n:'Purity baths and stone vessels',short:'Baths and stone cups',lead:'Washing in a stepped pool and eating from stone cups were part of daily life for many Jews, not only for priests.',
 f:[['span','Three stepped pools at Magdala filled with ground water from beside the lake.','ʿAtiqot 90 (PDF)','https://www.anahuac.mx/mexico/EscuelasyFacultades/educacion/sites/default/files/inline-files/The-Magdala-Archaeological-Project.pdf'],
 ['span','Such pools appear in Judea near the end of the second century BC. Counts for the whole land run from 459 to more than 900, because scholars count differently.','R. Bonnie, open access (PDF)','https://library.oapen.org/bitstream/20.500.12657/87357/1/9781003268222_10.4324_9781003268222-8.pdf'],
 ['span','Chalk cups and bowls came into use in the later first century BC. Stone was held not to pass on impurity.','Biblical Archaeology Society','https://www.biblicalarchaeology.org/daily/ancient-cultures/daily-life-and-practice/archaeology-and-jewish-purity-practices/'],
 ['span','Quarries near Nazareth and Kafr Kanna made them. The first was dug from 2016 to 2018.','Adler and Mizzi, Israel Exploration Journal 72','https://cris.iucc.ac.il/en/publications/a-roman-era-chalk-quarry-and-chalk-vessel-workshop-at-ceinot-amit/'],
 ['story','Mark 7:3-4 explains the washing of hands, cups and jugs to readers who did not know it. He names no stone cups and no pools.','Mark 7 · USCCB','https://bible.usccb.org/bible/mark/7']],
 gap:'No large stone jar like the six in John 2:6 has been reported from Cana on the pages read.'}]
const lifeOf=id=>life.find(t=>t.id===id)
const lifeAt={
Jerusalem:{syn:'The Theodotos stone, found in a cistern in the City of David, records a synagogue with guest rooms.',pure:'Stone tables and vessels still stood where they were used in houses of the Upper City that burned in AD 70.',coins:'A silver shekel of AD 22, the kind used for the Temple tax, lay in the main drain.',road:'A stepped street climbed from Siloam to the Temple.'},
Temple:{coins:'The half shekel for the Temple was paid in silver from Tyre. The Gospels put money changers in the courts.',road:'A paved street ran below the western wall. Its paving is of Pilate’s time or a little later.'},
Market:{coins:'Four small rooms in the pier of Robinson’s Arch opened on the paved street. They were probably shops.',road:'The street here is about 8.5 meters wide between its curbs.'},
Siloam:{road:'The stepped street to the Temple began at this pool. The latest coins under it are of AD 17 to 31.'},
Bethesda:{pure:'The southern pool had broad steps with landings. The Biblical Archaeology Society’s report takes it as a ritual bath.'},
Magdala:{boat:'Lead net weights and hooks lay on the paved floors here, and the town had a stone quay.',syn:'A synagogue with benches and a carved stone was dug in 2009. A second one was announced in 2021.',pure:'Three stepped pools were dug in one block of houses.',coins:'Two coins of Antipas from Tiberias were among the finds of 2010 to 2012.'},
Capernaum:{boat:'The village stretched for about 300 meters along the shore. The Gospels put fishermen and a toll post here.',syn:'Basalt walls lie under the later white synagogue. Whether they belong to a first-century synagogue is debated.',coins:'The toll post in Mark 2:14 is known from the Gospels only.'},
Galilee:{boat:'A boat of these centuries came out of the mud on the northwest shore in 1986.'},
Gennesaret:{boat:'The Galilee boat was found on this shore, by Kibbutz Ginosar.'},
Bethsaida:{boat:'John 1:44 calls it the town of Philip, Andrew and Peter. Two mounds are proposed.',coins:'It lay in the land of Philip, who struck his own coins.'},
Tiberias:{coins:'Antipas struck coins with the name of this city, AD 29/30.',boat:'John 6:23 has boats come from Tiberias.'},
Philippi:{coins:'Philip struck coins here with the head of Tiberius, AD 26/27.'},
Nazareth:{pure:'A quarry for chalk cups and bowls was dug at ʿEinot Amitai, on the hill beside the town.',syn:'Luke sets the reading from Isaiah here. No synagogue building of that time has been identified.'},
Cana:{pure:'A workshop for chalk vessels lies at Reina, south of Kafr Kanna. No large jar has been reported on the pages read.'},
Qumran:{pure:'By one count, ten of the sixteen water basins here are ritual baths. Others count fewer.',syn:'The Isaiah scroll and many others came from the caves around the settlement.'},
Caesarea:{road:'Herod’s harbor, opened about 10 BC, made this the sea gate of the province.'},
Tyre:{coins:'The silver used for the Temple tax was struck in this city.'},
Jericho:{road:'One route study makes the climb from here to Jerusalem about 29 km, with 1,594 meters of ascent in all.',pure:'The palace digs found a ritual bath as well as Roman-style baths.'},
Bethany:{road:'The Gospels have Jesus stay with friends here, about fifteen stadia from Jerusalem.'},
Bethlehem:{road:'Luke’s word for the lodging that was full means a place to stay. It need not be an inn.'},
Samaria:{road:'The quick road from Galilee to Jerusalem ran through this country, Josephus says.'},
Well:{road:'John has Jesus rest at this well on the way through Samaria (John 4:6).'},
Jordan:{pure:'John baptized in the river. Josephus says that he meant it for the body, once the soul was already clean.'}}
const lifeFor=k=>{let own=Object.keys(lifeAt[k]||{}),rest=life.map(t=>t.id).filter(t=>!own.includes(t));return [...own,...rest]}
