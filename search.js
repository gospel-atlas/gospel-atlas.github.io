const chips=[['all','All'],['place','Places'],['site','Sites and notes'],['mapped','Mapped sites'],['estimated','Estimated plans'],['wonder','Wonders'],['source','Primary sources'],['step','Journey steps']]
const plain=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’‘ʿ']/g,'').toLowerCase()
let filter='all',found=[]
function atlasIndex(){
 let out=[],add=(type,name,note,more,act)=>out.push({type,name,note,act,head:plain(name),text:plain(name+' '+note+' '+more)})
 let order=['Jerusalem','Capernaum','Galilee','Bethlehem'];for(let k of [...order,...keys.filter(k=>!order.includes(k)).sort((a,b)=>nameOf(a)<nameOf(b)?-1:1)])add('place',nameOf(k),(catalog[k].length+' local sources')+(wonders[k]?' · ✦ Gospel wonders':''),k,()=>city(k))
 for(let o of siteList_){let v=o.site;add('site',v.n,surety[v.c][0]+(v.l==='gospel'?'':' · '+kinds4[v.l][0])+(v.r[0]?' · '+v.r[0]:''),v.id+' '+stageNames(v.t)+' '+v.r.join(' ')+' '+nameOf(v.p)+' '+(v.g||'')+' '+v.w,()=>jump(o.id))}
 for(let o of references)add(o.properties.geometry_status==='mapped'?'mapped':'estimated',o.properties.name,nameOf(o.properties.place)+' · '+(o.properties.geometry_status==='mapped'?'Mapped site':'Estimated plan'),o.id+' '+o.properties.place+' building',()=>jump(o.id))
 for(let k in wonders)for(let q of wonders[k]){let [title,ref]=q.split('|');add('wonder',title,nameOf(k)+' · '+ref,k+' wonder miracle',()=>{city(k);readExtra(ref)})}
 events.forEach((e,n)=>add('step',(n+1)+'. '+e[2],whereOf(n)+' · '+e[3]+' · '+dateOf(n),e[1]+' '+e[2]+' step '+(n+1),()=>go(n)))
 return out
}
function rank(item,words,whole){
 if(!words.every(w=>item.text.includes(w)))return -1
 let bare=item.head.replace(/^\d+\. /,'')
 return bare===whole?0:bare.startsWith(whole)?1:words.every(w=>(' '+item.head).includes(' '+w))?2:item.head.includes(whole)?3:4
}
function apart(a,b){
 let row=[...Array(b.length+1).keys()]
 for(let x=1;x<=a.length;x++){let last=row[0];row[0]=x;for(let y=1;y<=b.length;y++){let up=row[y];row[y]=Math.min(up+1,row[y-1]+1,last+(a[x-1]!==b[y-1]));last=up}}
 return row[b.length]
}
function search(start=''){
 if(dlg.open)dlg.close()
 show('Search the atlas','<div class=seekbar><div class=field><svg viewBox="0 0 24 24" aria-hidden=true><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg><input id=placeQuery type=search enterkeyhint=search autocomplete=off autocapitalize=off spellcheck=false placeholder="Town, building, wonder or passage" aria-label="Search the atlas" aria-controls=searchList><button class=wipe aria-label="Clear search" hidden>✕</button></div><div class=filters role=group aria-label="Show">'+chips.map(([id,t])=>'<button data-filter='+id+'>'+t+'</button>').join('')+'</div></div><p id=searchCount class=sub role=status></p><div id=searchList></div>')
 dlg.className='search'
 found=atlasIndex();filter='all'
 let input=$('#placeQuery');input.value=start
 input.oninput=results
 $('.wipe').onclick=()=>{input.value='';results();input.focus()}
 for(let b of document.querySelectorAll('[data-filter]'))b.onclick=()=>{filter=b.dataset.filter;results();b.scrollIntoView({block:'nearest',inline:'nearest'})}
 $('section').onkeydown=searchKeys
 results();input.focus()
}
function results(){
 let input=$('#placeQuery'),typed=input.value.trim(),whole=plain(typed),words=whole.split(/\s+/).filter(Boolean),list=$('#searchList')
 $('.wipe').hidden=!input.value
 for(let b of document.querySelectorAll('[data-filter]'))b.setAttribute('aria-pressed',b.dataset.filter===filter)
 let hits=found.map((item,n)=>({item,n,at:words.length?rank(item,words,whole):0})).filter(h=>h.at>=0).sort((a,b)=>a.at-b.at||a.n-b.n).map(h=>h.item),shown=filter==='all'?hits:hits.filter(h=>h.type===filter)
 list.replaceChildren()
 let row=item=>{
  let b=document.createElement('button'),note=document.createElement('span');b.className='entry hit '+item.type
  let from=words[0]&&item.head.length===item.name.length?item.head.indexOf(whole):-1
  if(from>=0){let m=document.createElement('mark');m.textContent=item.name.slice(from,from+whole.length);b.append(item.name.slice(0,from),m,item.name.slice(from+whole.length))}else b.append(item.name)
  note.textContent=item.note;b.append(note);b.onclick=()=>{dlg.close();item.act()};return b
 }
 if(filter==='all'){
  let kinds=chips.slice(1).map(([id,t])=>[id,t,shown.filter(h=>h.type===id)]).filter(k=>k[2].length)
  if(words.length)kinds.sort((a,b)=>shown.indexOf(a[2][0])-shown.indexOf(b[2][0]))
  for(let [id,t,items] of kinds){
   let h=document.createElement('h3'),most=words.length?6:id==='place'?8:3;h.textContent=t;list.append(h,...items.slice(0,most).map(row))
   if(items.length>most){let all=document.createElement('button');all.className='text more';all.textContent='All '+items.length+' '+t.toLowerCase()+' →';all.onclick=()=>{filter=id;results();dlg.scrollTop=0;$('#placeQuery').focus()};list.append(all)}
  }
 }else list.append(...shown.map(row))
 $('#searchCount').textContent=shown.length?(words.length||filter!=='all'?shown.length+(shown.length===1?' result':' results'):'Choose something below or start typing.'):'Nothing matches “'+typed+'”'+(filter==='all'?'.':' in '+chips.find(k=>k[0]===filter)[1].toLowerCase()+'.')
 if(!shown.length)empty(list,typed,whole,hits)
}
function empty(list,typed,whole,elsewhere){
 let box=document.createElement('div');box.className='nothing'
 let offer=(label,items)=>{let p=document.createElement('p'),g=document.createElement('div');p.textContent=label;g.className='near';for(let [t,act] of items){let b=document.createElement('button');b.className='chip';b.textContent=t;b.onclick=act;g.append(b)}box.append(p,g)}
 let use=t=>()=>{$('#placeQuery').value=t;filter='all';results();$('#placeQuery').focus()}
 if(elsewhere.length)offer('Found under other filters:',[['Show all '+elsewhere.length,()=>{filter='all';results()}]])
 else{
  let names=[...new Set(found.filter(f=>f.type==='place').map(f=>f.name))].map(n=>[n,Math.min(...plain(n).split(' ').map(w=>apart(whole,w)),apart(whole,plain(n)))]).filter(([n,d])=>d<=Math.max(1,Math.floor(whole.length/3))).sort((a,b)=>a[1]-b[1]).slice(0,3)
  if(names.length)offer('Did you mean:',names.map(([n])=>[n,use(n)]))
  offer('Try one of these:',['Jerusalem','Sea of Galilee','John 6','Pool','Healing'].map(t=>[t,use(t)]))
 }
 list.append(box)
}
function searchKeys(e){
 let input=$('#placeQuery');if(!input||e.ctrlKey||e.metaKey||e.altKey)return
 let rows=[...document.querySelectorAll('#searchList button')],n=rows.indexOf(document.activeElement)
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  if(n<0&&(e.key==='ArrowUp'||document.activeElement!==input&&!e.target.closest('.filters')))return
  e.preventDefault();let next=n<0?rows[0]:e.key==='ArrowDown'?rows[n+1]:rows[n-1]||input;next?.focus({preventScroll:true});next?.scrollIntoView({block:'nearest'})
 }else if(e.key==='Enter'&&e.target===input){e.preventDefault();$('#searchList .hit')?.click()}
 else if(n>=0&&e.key.length===1&&e.key!==' '){input.focus()}
 else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&e.target.dataset.filter){let all=[...document.querySelectorAll('[data-filter]')];e.preventDefault();all[(all.indexOf(e.target)+(e.key==='ArrowRight'?1:-1)+all.length)%all.length].focus()}
}
