/* A draft is local to the editor. Only a confirmed edit changes the shared layout. */
function createRoomEditor({state,commit,leave,icon,costs,lan,save,notify,field}){
 const F=Pine.cabin,root=document.getElementById('decorUI'),by=id=>document.getElementById(id)
 const icons={
  rotate:'<path d="M20 9a8 8 0 1 0-1 8M20 3v6h-6"/>',
  pack:'<path d="M4 9v11h16V9M2 5h20v4H2zM9 13h6"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',
  tick:'<path d="M4 13l5 5L20 6"/>',
  up:'<path d="M12 19V5M6 11l6-6 6 6"/>',
  down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
  chair:'<path d="M6 12V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v6M3 14h18v3H3zM5 17v4M19 17v4"/>',
  exit:'<path d="M12 4H4v16h8M10 12h11m-5-5 5 5-5 5"/>'
 }
 const svg=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>'
 root.innerHTML='<aside id="shelf" class="frame"><header>'+svg('chair')+'<div><b>Furnish</b><button id="inRoom" data-tab="5" title="Select any placed item" aria-label="List all placed furniture"><span id="roomCount"></span><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 3l4 4 4-4"/></svg></button></div><button id="stock" data-tab="4" aria-label="Stored furniture" title="Stored furniture">'+svg('pack')+'<span id="stockCount"></span></button></header><nav id="deskTabs" aria-label="Furniture categories">'+F.tabs.slice(0,4).map((a,j)=>'<button data-tab="'+j+'">'+a+'</button>').join('')+'</nav><div id="patterns"></div></aside><div id="floorFrame"></div><div id="editorBar"><div id="woodStock" class="frame"></div><button id="finish" data-edit="done" class="frame">'+svg('exit')+'Done</button></div><div id="pieceTools" class="frame"></div>'
 const pics=new Map()
 function thumb(key,t){
  const id=key+'_'+t
  if(!pics.has(id)){
   let p=Cast.canvas(156),s=Models[key].w
   p.getContext('2d').drawImage(Cast.pictures['p'+key],0,s*t,s,s,0,0,156,156)
   pics.set(id,p.toDataURL('image/webp',.89))
  }
  return '<img class="miniProp" draggable="false" src="'+pics.get(id)+'" alt="">'
 }
 let lastTop=0
 Object.values(F.catalog).forEach((d,i)=>d.rank=F.order.indexOf(d.key))
 let ed=null,tab=0,drag=null,signature='',seen=-1,resourceSig='',status='',timer=0,waitFor=null
 const room=()=>F.size(state()),level=()=>state().p[ed?.i]?.z===Pine.LOFT?1:0,here=()=>state().home.placed.filter(a=>F.floor(a)===level())
 function fit(){
  if(!ed)return
  const {x,y,width:w,height:h}=by('floorFrame').getBoundingClientRect()
  ed.rect={x,y,w,h}
 }
 function open(i,a){
  if(ed)return
  const g=state()
  ed={i,sel:null,issue:'',rect:{}}
  root.hidden=false
  by('hud').hidden=true
  by('tooltip').hidden=true
  root.classList.toggle('onlineRoom',lan)
  fit();tab=0;signature=resourceSig='';seen=g.home.rev
  if(a)chooseExisting(a);else pickTab(0)
  sync();World.reset()
 }
 function close(){
  if(!ed)return
  ed=drag=waitFor=null;root.hidden=true;by('hud').hidden=false;status=''
  clearTimeout(timer);World.reset();save();leave()
 }
 function feedback(msg){
  status=msg;clearTimeout(timer);timer=setTimeout(()=>{status='';if(ed)details()},1900)
 }
 function catalog(){
  const g=state(),h=g.home
  root.querySelectorAll('[data-tab]').forEach(q=>q.setAttribute('aria-pressed',+q.dataset.tab===tab))
  by('roomCount').textContent=here().length+' placed'+(lan?' · Live':'')
  const total=Object.values(h.stored).reduce((s,c)=>s+c,0)
  by('stockCount').textContent=total;by('stock').setAttribute('aria-label','Stored furniture · '+total)
  if(tab===5){
   by('patterns').innerHTML=here().map(a=>{
    const b=F.box(a),cell=a.on?'On top':String.fromCharCode(65+a.c)+(a.r+1)
    return '<button data-placed="'+a.id+'" aria-label="'+b.def.name+' at '+cell+'" aria-pressed="'+(ed.sel?.id===a.id)+'"><small>'+cell+'</small>'+thumb(a.key,a.t)+'<b>'+b.def.name+'</b></button>'
   }).join('')||'<p class="emptyShelf">The room is empty. Choose a category to place your first piece.</p>'
   return
  }
  const list=Object.values(F.catalog).filter(d=>tab===4?h.stored[d.key]>0:d.tab===tab)
  // Numeric-looking keys sort first in JS, so follow the written order instead.
  list.sort((a,b)=>a.rank-b.rank)
  const look=h.look||[0,0],swatch=(kind,j)=>'<p>'+['Walls','Floor'][j]+'</p><div>'+F.looks[kind].map(([name,c],k)=>'<button data-look="'+j+'-'+k+'" title="'+name+'" aria-label="'+['Wall','Floor'][j]+' color · '+name+'" aria-pressed="'+(look[j]===k)+'" style="--c:'+(Array.isArray(c)?c[0]:c)+'"></button>').join('')+'</div>'
  const paint=tab===3?'<div class="roomLooks">'+swatch('wall',0)+swatch('floor',1)+'</div>':''
  by('patterns').innerHTML=paint+list.map(d=>{
   let owned=h.stored[d.key]||0,b=F.box({key:d.key,c:0,r:0,t:d.turn})
   return '<button data-piece="'+d.key+'" aria-label="'+d.name+'" aria-pressed="'+(ed.sel?.key===d.key)+'"><small>'+(d.layer==='top'?'':d.small?'On top or floor':d.spots?'Holds '+d.spots.length:b.w+'×'+b.h)+'</small>'+thumb(d.key,d.turn)+'<b>'+d.name+'</b>'+(owned?'<span class="have">Stored × '+owned+'</span>':costs(d.cost))+'</button>'
  }).join('')||'<p class="emptyShelf">No stored pieces yet. Select a piece in the room and choose Store to use it again for free.</p>'
 }
 function pickTab(n){
  tab=n;status='';ed.sel=null;ed.issue='';drag=null
  catalog();by('patterns').scrollTop=0;details()
 }
 function details(){
  let g=state(),a=ed.sel,out=''
  root.querySelectorAll('[data-piece]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.piece===a?.key)))
  root.querySelectorAll('[data-placed]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.placed===a?.id)))
  if(!a){
   ed.issue=''
   out='<div class="roomMessage">'+(status?svg('tick')+status:tab===2?'Pick something small, then tap a table, shelf or chest.':'Choose a piece or tap furniture to move it.')+'</div>'
  }else{
   const b=F.box(a),d=b.def,wall=d.layer==='wall'
   ed.issue=F.issue(g,a)||(!a.id&&!a.stock&&!Pine.afford(g,d.cost)?'Need more supplies':'')
   const top=a.on&&F.host(g,a)
   const label=top?'On the '+F.catalog[top.key].name.toLowerCase():wall?(a.t===3?'Back wall':'Left wall')+' · drag it anywhere':d.spots?'Room for '+d.spots.length+' things on it':b.w+' × '+b.h+' tiles · '+(a.t===d.turn?'Front':'Side')
   out='<div id="pieceName"><b>'+d.name+'</b><span class="'+(ed.issue?'bad':'')+'">'+(ed.issue||label)+'</span></div>'+
    '<div class="roomButtons"><button data-edit="cancel" aria-label="Cancel placement" title="Cancel (Esc)">'+svg('close')+'</button>'+
    (a.id?'<button data-edit="store" title="Store without dismantling">'+svg('pack')+'Store</button>':'')+
    (wall?'<button data-edit="up" title="Hang higher (Up)" aria-label="Hang higher">'+svg('up')+'</button><button data-edit="down" title="Hang lower (Down)" aria-label="Hang lower">'+svg('down')+'</button>':'')+
    '<button data-edit="turn" title="'+(wall?'Move to the other wall (R)':'Switch front and side (R)')+'">'+svg('rotate')+(wall?'Other wall':'Rotate')+'</button>'+
    '<button class="accept" data-edit="place" '+(ed.issue||waitFor?'disabled':'')+'>'+svg('tick')+(a.id?'Apply':a.stock?'Place':'Craft & place')+'</button></div>'
  }
  if(out!==signature){by('pieceTools').innerHTML=out;signature=out}
 }
 function set(a){
  status='';ed.sel=a
  const b=F.box(a);ed.pivot={c:a.c+b.w*.5,r:a.r+b.h*.5,wall:a.t===3?a.c:a.r}
  details()
 }
 function chooseExisting(a){
  let cur=state().home.placed.find(j=>j.id===a.id)
  if(cur)set({...cur})
 }
 function newPiece(key){
  let g=state(),d=F.catalog[key]
  const a={id:0,key,f:level(),t:d.turn,c:0,r:0,stock:!!g.home.stored[key]}
  if(d.small){
   const free=World.slots(g,level(),0)
   if(free.length){
    const near=free.find(o=>o.on===lastTop)||free.sort((p,q)=>Math.hypot(p.x,p.y)-Math.hypot(q.x,q.y))[0]
    return settle(a,near)
   }
  }
  let best=Infinity,at={c:Math.floor(room().cols/2),r:2}
  if(d.layer!=='top')for(let t of d.layer==='wall'?[3,2]:[a.t])for(let y of d.layer==='wall'?[undefined,39,9]:[0])for(let r=0;r<room().rows;r++)for(let c=0;c<room().cols;c++){
   let q={...a,c,r,t}
   if(d.layer==='wall'){if(y!==undefined)q.up=y;if(t===3?r:c)continue}
   if(F.issue(g,q))continue
   let b=F.box(q),distance=Math.hypot(b.x-30,b.y-11)+(y?300:0)
   if(distance<best){best=distance;at={c,r,t};if(q.up)at.up=q.up}
  }
  set({...a,...at})
 }
 // Stand a small piece on a free spot of a table, shelf or chest.
 function settle(a,o){
  const h=state().home.placed.find(q=>q.id===o.on)
  set({...a,on:o.on,at:o.at,c:h.c,r:h.r})
 }
 const spots=()=>World.slots(state(),level(),ed.sel?.id||0)
 function align(a,c,r){
  const b=F.box(a)
  a.c=Pine.clamp(Math.round(c),0,room().cols-b.w)
  a.r=Pine.clamp(Math.round(r),0,room().rows-b.h)
  if(b.def.layer==='wall'){if(a.t===3)a.r=0;else a.c=0;if(a.up!==undefined)a.up=Pine.clamp(Math.round(a.up/F.RAISE)*F.RAISE,3,70-F.tall[a.key])}
 }
 function raise(n){const a=ed.sel;a.up=F.hang(a)+n*F.RAISE;align(a,a.c,a.r);set(a)}
 function turn(){
  let a=ed.sel;if(!a)return
  if(F.catalog[a.key].layer==='wall'){
   let pos=ed.pivot.wall
   a.t=a.t===3?2:3;align(a,pos,pos)
   details();return
  }
  a.t=F.facing(a.key,(a.t+1)%4)
  if(a.on)return details()
  let b=F.box(a);align(a,ed.pivot.c-b.w*.5,ed.pivot.r-b.h*.5)
  details()
 }
 function discard(msg){
  ed.sel=null;drag=null;waitFor=null
  if(msg)feedback(msg);else status=''
  catalog();details()
 }
 function sync(){
  if(!ed)return
  const g=state(),h=g.home,p=g.p[ed.i]
  if(!p||!Pine.isHome(p.z)||g.over||g.paused||p.dead>0||!g.base.built){close();return}
  let rev=h.rev
  if(seen!==rev){
   const w=waitFor;seen=rev
   let success=w&&(w.op==='store'?!h.placed.some(m=>m.id===w.id):h.placed.some(m=>m.id===w.expected&&m.key===w.key&&m.t===w.t&&m.c===w.c&&m.r===w.r&&(m.on||0)===(w.on||0)&&(m.at||0)===(w.at||0)))
   discard(success?w.label:'Room updated')
   save()
  }
  if(waitFor&&performance.now()>waitFor.time+2800){waitFor=null;details()}
  const sig=g.r.slice(0,4).join(',')
  if(sig!==resourceSig){
   resourceSig=sig
   by('woodStock').innerHTML=g.r.slice(0,4).map((n,j)=>'<span>'+icon(Pine.resourceIcons[j])+n+'</span>').join('')
   catalog();details()
  }else if(lan&&ed.sel)details()
 }
 function action(k){
  if(k==='done')return close()
  if(waitFor)return
  if(k==='cancel')return discard()
  if(!ed.sel)return
  if(k==='turn')return turn()
  if(k==='up'||k==='down')return raise(k==='up'?1:-1)
  if(!['place','store'].includes(k))return
  const h=state().home,a=ed.sel,d=F.catalog[a.key]
  if(k==='place'&&ed.issue||k==='store'&&!a.id)return
  const cmd={k:'furnish',op:k,...a,rev:h.rev}
  if(a.on)lastTop=a.on
  waitFor={...cmd,time:performance.now(),expected:a.id||h.next,label:d.name+(k==='store'?' stored':a.id?' moved':' placed')}
  commit(cmd,ed.i);sync()
  if(ed&&waitFor&&!lan){waitFor=null;details()}
 }
 root.addEventListener('click',e=>{
  let el=e.target.closest('button')
  if(!el||!ed)return
  if(el.dataset.edit)return action(el.dataset.edit)
  if(waitFor)return
  if(el.dataset.look){
   const [j,n]=el.dataset.look.split('-').map(Number),look=[...(state().home.look||[0,0])];look[j]=n
   commit({k:'furnish',op:'look',wall:look[0],floor:look[1],rev:state().home.rev},ed.i);return sync()
  }
  if(el.dataset.tab!==undefined)pickTab(+el.dataset.tab)
  if(el.dataset.placed)chooseExisting({id:+el.dataset.placed})
  if(el.dataset.piece)newPiece(el.dataset.piece)
 })
 function moveTo(pos){
  let a=ed.sel;if(!a)return
  const d=F.catalog[a.key]
  if(d.layer==='wall'){
   const w=World.wall(pos)
   a.t=w.t
   const b=F.box(a),n=w.along+(drag?.da||0)-(w.t===3?b.w:b.h)*.5
   a.up=w.lift+(drag?.dl||0)-F.tall[a.key]*.5
   align(a,n,n);set(a);return
  }
  if(d.small){
   const o=World.nearSlot(spots(),pos,d.layer==='top'?1e9:15)
   if(o)return settle(a,o)
   if(d.layer==='top')return
   delete a.on;delete a.at
  }
  let x=(pos.x-F.left)/24,y=(pos.y-F.top)/24
  const b=F.box(a)
  align(a,x-b.w*.5+(drag?.dc||0),y-b.h*.5+(drag?.dr||0));set(a)
 }
 function down(e){
  if(!ed||waitFor)return
  if(e.button===2){action('cancel');return}
  if(e.button!==0||drag)return
  const pos=World.locate(e.clientX,e.clientY)
  if(!pos)return
  const hit=World.hitPiece(pos)
  let grabbed=false
  if(!ed.sel&&hit){chooseExisting(hit);grabbed=true}
  if(!ed.sel)return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  const b=F.box(ed.sel)
  if(grabbed&&b.def.layer==='wall'){
   const w=World.wall(pos)
   if(w.t===b.t){drag.da=(b.t===3?b.c+b.w*.5:b.r+b.h*.5)-w.along;drag.dl=F.hang(b)+F.tall[b.key]*.5-w.lift}
  }else if(grabbed&&!b.on){
   drag.dc=(b.x-pos.x)/24;drag.dr=(b.y-pos.y)/24
  }
  if(!grabbed)moveTo(pos)
  field.setPointerCapture(e.pointerId)
 }
 function move(e){
  if(drag?.id!==e.pointerId||!ed||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<3)return
  let pos=World.locate(e.clientX,e.clientY);if(pos)moveTo(pos)
 }
 function up(e){if(drag?.id===e.pointerId){move(e);drag=null}}
 function key(k){
  if(k==='Escape')return ed.sel?action('cancel'):close()
  if(k==='KeyB')return close()
  if(waitFor)return
  if(k==='KeyR')return action('turn')
  if(k==='Enter'||k==='Space')return action('place')
  let d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k]
  if(d&&ed.sel?.on){
   const list=spots(),n=list.findIndex(o=>o.on===ed.sel.on&&o.at===ed.sel.at)
   return settle(ed.sel,list[(n+(d[0]+d[1])+list.length)%list.length])
  }
  if(d&&ed.sel&&F.catalog[ed.sel.key].layer==='wall'){
   if(d[1])return raise(-d[1])
   const a=ed.sel;align(a,a.c+d[0],a.r+d[0]);return set(a)
  }
  if(d&&ed.sel){let a=ed.sel;align(a,a.c+d[0],a.r+d[1]);set(a)}
 }
 window.addEventListener('resize',fit)
 field.addEventListener('pointercancel',()=>drag=null)
 field.addEventListener('lostpointercapture',()=>drag=null)
 return {get active(){return ed},open,close,key,down,move,up,sync}
}
