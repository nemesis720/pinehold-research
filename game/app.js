/* Browser controls, local saves, menus and two-seat network client. */
(async()=>{
'use strict';
await Art.ready;
const $=id=>document.getElementById(id),{items,clamp,tile,DAY,NIGHT}=Pine;
const buttons=Pine.resourceIcons;
const art=Object.fromEntries(Object.entries(Art.icons).map(([k,canvas])=>[k,canvas.toDataURL()]));
Art.sprites.lodge.forEach((img,i)=>art['home'+(i+1)]=img.toDataURL());
const icon=k=>'<img draggable="false" alt="" src="'+art[k]+'">';
const html=(id,s)=>{if($(id)._s!==s){$(id).innerHTML=s;$(id)._s=s}};
const txt=(id,s)=>{if($(id).textContent!==String(s))$(id).textContent=String(s)};
// A laptop with a touch screen still plays with keys and mouse in the Windows app.
const touch=matchMedia('(pointer:coarse)').matches||!window.PINEHOLD_PC&&navigator.maxTouchPoints>0;
const pc=!!window.PINEHOLD_PC
const keyName=Keys.name
let binding=null,bindNote='',skipClick=0
const gathering=[false,false],strikes=[false,false]
const lan=location.protocol==='http:'&&/^#crew=[a-f0-9]{32}$/.test(location.hash),token=lan?location.hash.slice(6):'';
const slotKey=n=>'pinehold.iso.save.'+(n+1);
let smoothPlay=read('pinehold.smooth')==='yes'
World.smooth(smoothPlay)
let slot=[0,1,2].includes(+read('pinehold.active'))?+read('pinehold.active'):0,STORE=slotKey(slot),targetSlot=0;
const seedText=a=>a.worldSeed?'Seed '+String(a.worldSeed).padStart(6,'0'):'Classic valley';
function read(k){try{return localStorage.getItem(k)}catch{return null}}
function write(k,v){try{localStorage.setItem(k,v);return true}catch{return false}}
let g=Pine.start(lan?0:Pine.rollSeed()),me=0,invite='',invites=[],inviteIndex=0,online=false,oldCount=0,lastFx=0,lastSave=0,lastMap=0,timer=0;
let valleyChart=false;
let who=0,bend=false,tentAt=null,roam=false;
let gesture=null,managed=null,shownLevels={},autoWalk=read('pinehold.iso.tap')==='yes',pins=[null,null];
const cleanups=new Set();
let menu='',dirty=true,mouse=null,remove=false,hover='',flash=0,toastTill=0,frameNow=0;
let audio,muted=read('pinehold.mute')==='y',bird=4;
const keys=new Set(),sticks=[{},{}],aimStick=[null,null],actionTouch=[false,false],taps=[false,false],looking=[0,0];
if(!lan){

 try{
 let saved=JSON.parse(read(STORE));
 if(saved&&saved.base&&saved.day>0&&!saved.over&&saved.p?.length&&saved.p.length<3&&saved.taken&&saved.walls){
 g=Pine.migrate(saved);lastFx=g.seq
 }
 }catch{}
}
function save(){
 if(lan)return true;
 return write(STORE,g.over?'null':JSON.stringify({...g,ev:[],paused:false}))
}
function slotGame(n){
 if(n===slot)return g
 try{let a=JSON.parse(read(slotKey(n)));return a?.p?.length&&a.base&&a.day&&!a.over?a:null}catch{return null}
}
function worldSlots(){
 return '<div class="worlds">'+[0,1,2].map(n=>{
  let a=slotGame(n),current=n===slot,cls=current?' current':''
  let info=a?(a.base.built?Pine.homeNames[a.base.lvl]:'No shelter')+' · Day '+a.day+' · '+a.kills+' defeated':'Create a forest with a new or shared seed'
  return '<section class="saveRow'+cls+'">'+icon(a?a.base.built?'house':'tent':'guide')+'<div class="grow"><h3>'+(a?seedText(a):'Empty slot')+'</h3><div>'+info+'</div></div>'+
   (a?act(current?'Playing':'Load',current?'close':'load-'+n,current?'primary':''):'')+
   (!current?act(a?'Replace':'Create','slot-'+n,a?'danger':'primary'):'')+'</section>'
 }).join('')+'</div><p class="muted">Each slot has its own supplies and buildings. Share the number to start on matching terrain.</p>'+act('Back','pause')
}
function previewSeed(){
 const seed=Number($('worldNumber').value),c=$('seedmap'),d=c.getContext('2d')
 d.clearRect(0,0,c.width,c.height)
 const start=document.querySelector('[data-do="makeWorld"]')
 start.disabled=!Pine.seedValid(seed)
 if(start.disabled){$('seedInfo').textContent='Use a number from 1 to 999999.';return}
 const a=Regions.make(seed,Pine)
 d.save();d.translate(240,176);d.scale(240/Pine.X,176/Pine.Y)
 d.fillStyle='#91b455';d.fillRect(-800,-600,1600,1200)
 const dot=(x,y,r,color)=>{d.fillStyle=color;d.beginPath();d.arc(x,y,r,0,7);d.fill()}
 for(const n of a.nodes)if(n.k==='pine'||n.k==='oak')dot(n.x,n.y,12,n.k==='pine'?'#376e4d':'#5a8936')
 for(const t of a.trails){d.beginPath();for(const [x,y] of t)d.lineTo(x,y);d.strokeStyle='#efc780';d.lineWidth=14;d.stroke()}
 // Preview the same signed shores without changing the active world's seed.
 const topo=Wilds.create({...Pine,...a,sites:a.locations.slice(0,4).map((p,i)=>({...p,kind:Pine.sites[i].kind})),places:a.locations.slice(4)})
 topo.reset(seed)
 for(let i=-3;i<=2;i++)for(let j=-2;j<=1;j++){
  const values=topo.water.block(i,j)
  for(let u=4;u<68;u++)for(let v=4;v<68;v++){
   const h=values[v*73+u];if(h>=0)continue
   d.fillStyle=h<-28?'#2588a4':'#42bacc'
   d.fillRect(i*384+u*6-27,j*384+v*6-27,7,7)
  }
 }
 d.fillStyle='#754535';for(let y of a.bridges)d.fillRect(a.river(y)-49,y-13,98,26)
 for(const [i,p] of a.locations.entries()){if(i===4)continue;dot(p.x,p.y,22,'#502e26');dot(p.x,p.y,15,i<4?'#ffdb72':Pine.everyPlace[i-4].tone)}
 dot(0,0,24,'#543128');dot(0,0,17,'#ffffe9');d.restore()
 $('seedInfo').textContent='White marks your start. Gold marks supply caches.'
}
function emptySlot(){return [0,1,2].find(i=>i!==slot&&(!read(slotKey(i))||read(slotKey(i))==='null'))}
function changeWorld(n,seed){
 if(lan||![0,1,2].includes(n)||n===slot||!save())return toast('Could not save this camp')
 let current=slotGame(n),next
 if(seed==='tour'){
  if(n!==emptySlot()||current||g.p.length!==1)return toast('Choose an empty slot')
  next=Pine.townTour(g.p[0].avatar)
 }else if(seed===undefined){
  if(!current)return
  next=Pine.migrate(current)
 }else{
  if(!Pine.seedValid(seed))return
  next=Pine.start(seed)
  if(g.p.length===2)Pine.team(next,2)
 }
 if(!write(slotKey(n),JSON.stringify(next))||!write('pinehold.active',String(n))){
  Pine.setWorld(g.worldSeed);return toast('Local storage is full')
 }
 slot=n;STORE=slotKey(n);g=next;lastFx=g.seq;oldCount=0;who=0
 pins=[null,null];gesture=null;roam=false;managed=null;tentAt=null;mouse=null;remove=false
 World.reset(seed==='tour'?2:undefined);hide();toast(seed==='tour'?'Willowbank · Meet your neighbors':seedText(g))
}
function unlock(){
 if(muted)return;
 try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
 if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
function tone(f,end,len=.11,vol=.04,type='sine',delay=0){
 if(!audio||muted||audio.state!=='running')return;
 let t=audio.currentTime+delay,o=audio.createOscillator(),v=audio.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
 v.gain.setValueAtTime(.00001,t);v.gain.exponentialRampToValueAtTime(vol,t+.008);v.gain.exponentialRampToValueAtTime(.00001,t+len);
 o.connect(v).connect(audio.destination);o.start(t);o.stop(t+len+.02)
}
function sfx(k){
 if(k==='loot'||k==='dawn'){[523,659,784,1046].slice(0,k==='loot'?2:4).forEach((n,i)=>tone(n,n,.32,.038,'triangle',.084*i))}
 else if(k==='build'){tone(220,84,.14,.075,'triangle');tone(490,1080,.18,.036,'sine',.08)}
 else if(k==='chop'){tone(195,58,.13,.085,'square');tone(510,225,.06,.03,'triangle',.02)}
 else if(k==='night'||k==='end'){[155,130,98].forEach((n,j)=>tone(n,n*.925,1,.056,'triangle',j*.34))}
 else if(k==='eclipse'){[92,87,82].forEach((n,j)=>tone(n,n*.8,2.2,.06,'sawtooth',j*.3))}
 else if(k==='hurt'||k==='break')tone(105,36,.31,.055,'sawtooth');
 else if(k==='hit'||k==='poof')tone(182,45,.17,.052,'triangle');
 else if(k==='swing'||k==='dash')tone(380,53,.11,.022,'triangle');
 else if(k==='bow')tone(350,140,.11,.019,'square');
 else if(k==='tap')tone(490,350,.079,.025,'square')
}
function toast(s,seconds=2.1){
 let a=document.createElement('span');$('toast').classList.toggle('night',g.night);a.textContent=s;$('toast').replaceChildren(a);toastTill=performance.now()+seconds*1000
}
function effects(){
 for(let e of g.ev){
 if(e.i<=lastFx)continue;
 lastFx=e.i;
 if(e.k==='tip'){if(e.b===-1||e.b===me||!lan)toast(e.a);continue}
 World.fx(e);sfx(e.k);if(e.k==='hurt'&&e.b==='lodge')flash=.65;
 if(e.k==='dawn')save()
 }
}
let channel=null,req=0,pending=[],sending=false,change='',lastSend=0,retryTimer=0,retryAt=0,failures=0;
// Draw between adjacent LAN positions without predicting through an obstacle.
// Gameplay and all clicks continue to use the authoritative server state.
let previousFrame=null,receivedAt=0
function displayFrame(t){
 if(!lan||!previousFrame||!online||g.paused||g.over)return g
 const span=g.time-previousFrame.time
 if(span<=0||span>.12)return g
 const k=clamp((t-receivedAt)/(1000*span),0,1)
 if(k===1)return g
 const p=g.p.map((b,i)=>{
  const a=previousFrame.p[i]
  if(!a||a.z!==b.z||a.dead||b.dead||!b.step||Pine.d2(a,b)>span*306+.01)return b
  return {...b,x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,
   swing:b.swing>0&&a.swing>=b.swing?a.swing+(b.swing-a.swing)*k:b.swing,step:a.step<=b.step?a.step+(b.step-a.step)*k:b.step}
 })
 const previous=new Map(previousFrame.enemies.map(e=>[e.id,e]))
 const enemies=g.enemies.map(b=>{
  const a=previous.get(b.id)
  if(!a||a.z!==b.z||Pine.d2(a,b)>18)return b
  return {...b,x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,step:a.step+(b.step-a.step)*k,
   attack:b.attack>0&&a.attack>=b.attack?a.attack+(b.attack-a.attack)*k:b.attack}
 })
 const mates=new Map((previousFrame.crew||[]).map(c=>[c.cid,c])),crew=g.crew.map(b=>{const a=mates.get(b.cid);return !a||a.z!==b.z||Pine.d2(a,b)>24?b:{...b,x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,step:a.step+(b.step-a.step)*k}})
 return {...g,p,enemies,crew}
}
function connect(){
 if(!lan)return;
 channel=new EventSource('/sync?key='+token);
 channel.onmessage=e=>{
 let s=JSON.parse(e.data);
 if(s.error){channel.close();display('disconnected');return}
 if(s.you!==undefined){me=s.you;invites=s.invites||[];inviteIndex=0;invite=invites[0]?.url||'';return}
 // The host sends what changed. The first message after connecting is complete.
 if(!s.d)return;
 s.g=online?{...g,...s.d}:s.d;
 let first=!online;
 if(first||s.g.worldSeed!==g.worldSeed||s.g.time<g.time-.1){
 tentAt=null;roam=false;
 pins=[null,null];gesture=null;clearKeys();
 lastFx=s.g.seq;World.reset();oldCount=0;
 }
 previousFrame=first||g.paused?null:g;receivedAt=performance.now()
 const held=g.paused;g=s.g;Pine.setWorld(g.worldSeed);online=true;if(g.base.built)tentAt=null;
 if(first){
 clearTimeout(retryTimer);retryAt=0;failures=0;change='';
 if(menu==='connecting'||menu==='disconnected')hide();

 toast('Connected as P'+(me+1))
 }
 if(menu==='choose'&&unchosen()<0)hide()
 if(g.paused&&!menu&&!g.over)display('pause');
 // Only when the pause really ended, not while the host has yet to hear of it.
 if(held&&!g.paused&&menu==='pause')hide();
 if(!g.over&&menu==='lost')hide()
 };
 channel.onerror=()=>{
 online=false;clearKeys();pending=[];clearTimeout(retryTimer);
 retryTimer=setTimeout(()=>{if(!online)display('disconnected')},1300)
 }
}
function send(c){
 if(!lan||!online||performance.now()<retryAt)return;
 if(c&&pending.length<30)pending.push(c);
 if(sending)return;
 let move=inputs()[me]||{},u=JSON.stringify(move),t=performance.now();
 if(!pending.length&&u===change&&t-lastSend<(move.x||move.y||move.act?105:260))return;
 lastSend=t;change=u;sending=true;
 let body=JSON.stringify({n:++req,move,cmd:pending.splice(0,30)});
 fetch('/input?key='+token,{method:'POST',headers:{'Content-Type':'application/json'},body,signal:AbortSignal.timeout(2500)})
 .then(r=>{if(!r.ok)throw Error();failures=0;retryAt=0})
 .catch(()=>{
 // Don't replay stale movement or purchases after a connection break.
 clearKeys();change='';pending=[{k:'stop'}];
 retryAt=performance.now()+Math.min(2500,400*2**Math.min(failures,3));
 if(failures++===0)toast('Connection interrupted')
 })
 .finally(()=>{sending=false;if(online&&(pending.length||JSON.stringify(inputs()[me]||{})!==change))send()})
}
function doIt(c,i=me){
 if(lan)send(c);
 else Pine.command(g,i,c);
 dirty=true
}
function clearKeys(){
 gesture=null;for(let clear of cleanups)clear();
 keys.clear();for(let i=0;i<2;i++){sticks[i]={};aimStick[i]=null;actionTouch[i]=false;taps[i]=strikes[i]=false}
 document.querySelectorAll('.pad i').forEach(el=>el.style.transform='')
}
function inUse(){return g.p.length>1&&!lan}
function inputs(){
 return g.p.map((p,i)=>{
 if(menu||desk.active||lan&&i!==me)return {x:0,y:0,act:false};
 let st=sticks[i],arrow=!inUse()||i===1,wasd=!inUse()||i===0;
 let key=s=>+keys.has(s),on=id=>+Keys.held(id,keys,!inUse());
 let x=st.x||0,y=st.y||0;
 if(wasd){x+=on('right')-on('left');y+=on('down')-on('up')}
 if(arrow&&inUse()){x+=key('ArrowRight')-key('ArrowLeft');y+=key('ArrowDown')-key('ArrowUp')}
 if(x||y){let u=World.input(x,y);x=u.x;y=u.y;looking[i]=Math.atan2(y,x)}
 const strike=wasd&&!p.sel&&(on('attack')||strikes[i])
 let act=taps[i]||actionTouch[i]||strike||!p.sel&&(wasd&&gathering[i]&&on('use')||arrow&&inUse()&&key('Enter'));
 const out={x:clamp(x,-1,1),y:clamp(y,-1,1),act:!!act}
 if(!lan&&(taps[i]||strikes[i]))out.tap=true
 if(strike&&mouse){const a=aimAt(p);if(a!=null)out.aim=a}
 if(aimStick[i]!=null)out.aim=aimStick[i]
 return out
 })
}
const shooting=p=>!!Pine.tools[p?.tool]?.ranged&&!p.sel&&!(p.dead>0)
// Where each ranger points a bow right now, for the dotted line.
const aims=()=>g.p.map((p,i)=>!shooting(p)||menu||desk.active||lan&&i!==me?null:aimStick[i]??(mouse&&!touch&&(!inUse()||i===0)?aimAt(p):null))
// The angle from a ranger to the mouse, measured from the middle of the body.
function aimAt(p){
 const a=mouse&&World.locate(mouse.x,mouse.y);if(!a)return null
 const [u,v]=World.project(a.x,a.y),[pu,pv]=World.project(p.x,p.y),d=World.inverse(u-pu,v-pv+13)
 return Math.round(Math.atan2(d.y,d.x)*50)/50
}
function choose(s,i=me){
 tentAt=null;
 if(s===6&&Pine.isHome(g.p[i]?.z))return furnish(i);
 if(s&&g.p[i]?.z)return toast('Build outdoors');
 if(s&&s!==12&&!g.base.built)return display('build');
 gesture=null;if(g.p[i]?.sel===s)s=0;
 doIt({k:'select',s},i);remove=false;mouse=null;hover='';$('tooltip').hidden=true;
}
function dash(i){let u=inputs()[i]||{};doIt({k:'dash',a:u.x||u.y?Math.atan2(u.y,u.x):(g.p[i]?.vx!=null?Math.atan2(g.p[i].vy,g.p[i].vx):Math.PI/2)},i)}
function inspect(b,i){
 if(!b)return;
 who=lan?me:i;managed={id:b.id,i,expect:b.kind||Pine.tierOf(b)};
 display('structure')
}
function atTile(i,t){
 const p=g.p[i],b=Pine.at(g,t.x,t.y);
 if(b&&(p.sel===1||p.sel===6))return inspect(b,i);
 if(p.sel===12)return pointAt(i,t);
 if(p.sel===6&&g.base.built&&Pine.inside(t,g.base))return display('lodge');
 doIt({k:'build',...t},i)
}
function place(i){
 let p=g.p[i];if(!p)return;
 if(p.sel===12&&tentAt?.i===i)return placeTent();
 let a=mouse&&World.locate(mouse.x,mouse.y);
 atTile(i,a&&a.i===i?tile(a.x,a.y):World.front(p))
}
function use(i){
 let p=g.p[i];if(!p)return;
 if(p.sel)place(i);
 else if(lan)doIt({k:'attack'});
 else taps[i]=true
}
// What the use key would do right now: a door or station, then loose supplies,
// then someone to talk to.
function nearby(i){
 const p=g.p[i];if(!p||p.dead>0)return null
 const a=Pine.usePrompt(g,p),n=Pine.nearest(g,p,34)
 if(Pine.inn(p.z)){
  let best=a,far=a?a.d:99
  for(const q of Pine.insiders(g,p.z)){const d=Pine.d2(q,p);if(d<34&&d<far){far=d;best={label:'Talk to '+(q.citizen?g.folk.find(f=>f.id===q.fid)?.name||'neighbor':Rm.names[q.id]),cmd:'folk',who:q}}}
  return best
 }
 if(a&&!(n&&!Pine.wet(p.x,p.y)&&['refill','warm'].includes(a.cmd)))return a
 if(n||g.enemies.some(e=>e.z===p.z&&e.hp>0&&Pine.d2(e,p)<120))return null
 let best=null,far=36
 for(const q of p.z||!g.folk.length?[]:Pine.residents(g))if(q.citizen&&!q.guard){const d=Pine.d2(q,p);if(d<far){far=d;best={label:'Talk to '+(g.folk.find(f=>f.id===q.fid)?.name||'neighbor'),cmd:'folk',who:q}}}
 if(!best)for(const c of Pine.realm.active(g))if(c.z===p.z&&!c.moving&&Pine.d2(c,p)<30)best={label:'Talk to '+c.name,cmd:'mate',who:c}
 return best
}
function pressUse(i){
 gathering[i]=false
 if(g.p[i]?.sel)return place(i)
 if(nearby(i))return doNearby(i)
 gathering[i]=true;taps[i]=true
}
function meet(visitor,i){
 who=lan?me:i
 if(Pine.inn(g.p[i].z)&&!visitor.citizen&&!visitor.cid)return civicAction('talk-'+visitor.id)
 if(visitor.cid){crewPick=visitor.cid;return Pine.d2(g.p[i],visitor)<90?civicAction('talk-'+visitor.who):display('crew')}
 const f=g.folk.find(f=>f.id===visitor.fid);neighbor=visitor.fid||0;topic=0;speakerName=f?.name||'Neighbor'
 if(visitor.guard)return inspect(g.walls.find(t=>t.id===visitor.building),i)
 display('neighbor')
}
function cancelTravel(i){
 pins[i]=null;doIt({k:'stop'},i)
}
function moveOrGather(a){
 let i=a.i,p=g.p[i];
 if(!p)return;
 let b=World.targetBuilding(g,a);
 if(p.sel){
 if(p.sel===6&&b)return inspect(b,i);
 return atTile(i,tile(a.x,a.y))
 }
 let visitor=World.targetResident(g,a);
 let enemy=World.targetEnemy(g,a);
 if(!enemy&&World.targetHero(g,a)===p&&!p.goal)return feel(i);
 if(enemy){
 if(autoWalk)doIt({k:'chase',id:enemy.id},i);
 else if(Pine.d2(p,enemy)<(enemy.k>1?46:39))doIt({k:'attack'},i);
 else toast('Get closer to attack',1.25);
 return
 }
 if(visitor?.cid)return meet(visitor,i)
 if(visitor?.companion){pins[i]=null;return seeCompanion(i)}
 if(visitor?.citizen)return meet(visitor,i)
 if(visitor)return inspect(g.walls.find(t=>t.id===visitor.building),i);
 if(b)return inspect(b,i);
 if(p.z){
 let opt=Pine.usePrompt(g,p);
 if(opt&&Pine.d2(a,opt)<40)return doNearby(i);
 if(autoWalk)doIt({k:'go',x:a.x,y:a.y},i);
 return
 }
 let n=World.target(g,a);
 let door=World.door(g,a);
 if(door&&!n){
 if(Pine.usePrompt(g,p)?.cmd==='enter'+door.z)return doNearby(i);
 if(door===g.base)return display('lodge');
 const dest=Pine.doorway(door,7)
 if(autoWalk)doIt({k:'go',...dest},i);
 else{pins[i]={...dest,title:door.name};toast('Move to the doorway')}
 return
 }
 if(autoWalk){
 let {x,y}=a;doIt({k:'go',x,y,id:n?.id},i)
 }else if(n){
 if(Pine.d2(p,n)<34)doIt({k:'interact',id:n.id},i);
 else{
 pins[i]={x:n.x,y:n.y,id:n.id,title:n.name||Pine.names[n.k]};
 toast('Walk to the marker and hold your action button',1.4)
 }
 }else if(!g.started)toast(touch?'Use the stick to move':'Move with '+Keys.moves(),1.35)
}
function chooseFence(kind,i=me){
 if(!Pine.fences[kind])return;
 doIt({k:'fence',kind},i);gesture=null;mouse=null
}
function linePreview(a){
 let gr=gesture;
 if(!gr||a.i!==gr.i)return;
 if(gr.s&&gr.s!==1)gr.cursor={...tile(a.x,a.y),i:a.i};
 if(gr.s!==1)return;
 let end=tile(a.x,a.y);
 if(gr.ex===end.x&&gr.ey===end.y)return;
 gr.ex=end.x;gr.ey=end.y;
 gr.q=Pine.plan(g,gr.x,gr.y,gr.ex,gr.ey,gr.kind,bend)
}
// How a ranger is doing: opened from the portrait, a symbol or the character itself.
function feel(i=me){who=lan?me:i;display('pack')}
const field=$('field');
const desk=createRoomEditor({state:()=>g,commit:doIt,leave:()=>{clearKeys();dirty=true;mouse=null},icon,costs,lan,save,notify:toast,field})
function roomSeat(){return Pine.isHome(g.p[me]?.z)?me:!lan?g.p.findIndex(p=>Pine.isHome(p.z)):-1}
function furnish(i=roomSeat(),piece=null){
 if(!g.p[i]||!Pine.isHome(g.p[i].z)||g.p[i].dead||!g.base.built||g.over)return
 if(menu)close()
 clearKeys();mouse=null;doIt({k:'stop'},i);desk.open(i,piece)
}
function openBuild(){if(roomSeat()>=0&&Pine.isHome(g.p[me].z))furnish();else display('build')}
field.onpointerdown=e=>{
 unlock();if(desk.active)return desk.down(e);if(menu||g.over||gesture)return;
 let a=World.locate(e.clientX,e.clientY);if(!a||!g.p[a.i])return;
 // With a mouse the buttons are binds. A building in hand is placed with the left
 // button and dropped with the right one.
 const self=g.p[a.i];
 if(e.pointerType==='mouse'&&e.button===0&&!self.sel&&World.targetHero(g,a)===self&&!World.target(g,a)&&!g.enemies.some(q=>q.z===self.z&&q.hp>0&&Pine.d2(q,self)<170))return feel(a.i);
 if(e.pointerType==='mouse'&&!(e.button===0&&(autoWalk||g.p[a.i].sel))){
  mouse={x:e.clientX,y:e.clientY}
  if(e.button===2&&g.p[a.i].sel)return choose(0,a.i)
  field.setPointerCapture(e.pointerId);keys.add('Mouse'+e.button);pressed('Mouse'+e.button);if(lan)send();return
 }
 if(e.button!==0)return;
 let p=g.p[a.i];
 mouse=e.pointerType==='mouse'?{x:e.clientX,y:e.clientY}:null;
 gesture={id:e.pointerId,s:p.sel,i:a.i,kind:p.fence||'log',start:a,px:e.clientX,py:e.clientY,...tile(a.x,a.y)};
 field.setPointerCapture(e.pointerId);
 linePreview(a)
};
field.onpointermove=e=>{
 if(desk.active)return desk.move(e);
 if(gesture?.id===e.pointerId){
 let a=World.locate(e.clientX,e.clientY);if(a)linePreview(a);
 }
 if(e.pointerType!=='mouse')return;
 // A button let go outside the window never reports back. Drop it here.
 if(!e.buttons)releaseMouse();
 mouse={x:e.clientX,y:e.clientY};
 let a=World.locate(e.clientX,e.clientY);
 if(!a)return;
 field.style.cursor=g.p[a.i]?.sel||!autoWalk?'crosshair':World.targetBuilding(g,a)||World.target(g,a)||!g.p[a.i]?.z&&World.door(g,a)?'pointer':'default'
};
function releaseMouse(){let any=false;for(const k of [...keys])if(k.startsWith('Mouse')){keys.delete(k);any=true}if(any&&lan)send()}
window.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&keys.delete('Mouse'+e.button)&&lan)send()})
window.addEventListener('mouseup',e=>{if(keys.delete('Mouse'+e.button)&&lan)send()})
// A second button pressed while one is held arrives as a mouse event only.
field.addEventListener('mousedown',e=>{
 if(e.button===1)e.preventDefault()
 const code='Mouse'+e.button
 if(menu||desk.active||g.over||keys.has(code)||![...keys].some(k=>k.startsWith('Mouse')))return
 keys.add(code);pressed(code);if(lan)send()
})
field.onpointerup=e=>{
 if(desk.active)return desk.up(e);
 if(gesture?.id!==e.pointerId)return;
 const gr=gesture,a=World.locate(e.clientX,e.clientY);
 gesture=null;
 if(menu||!a||a.i!==gr.i||g.p[a.i]?.sel!==gr.s||g.over)return;
 let dist=Math.hypot(e.clientX-gr.px,e.clientY-gr.py);
 if(gr.s===1){
 let to=dist<8?gr:tile(a.x,a.y);
 if(to.x===gr.x&&to.y===gr.y){
 let b=Pine.at(g,gr.x,gr.y);
 if(b)return inspect(b,gr.i)
 }
 doIt({k:'build',x:gr.x,y:gr.y,ex:to.x,ey:to.y,bend},gr.i)
 }else if(gr.s===12)pointAt(a.i,tile(a.x,a.y));
 else if(dist<=14||gr.s)moveOrGather(dist<=14?gr.start:a)
};
field.onpointercancel=field.onlostpointercapture=e=>{if(gesture?.id===e.pointerId)gesture=null};
field.onpointerleave=()=>{if(!keys.has('Mouse0'))mouse=null};

document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
 if(e.target.id==='worldNumber'){
  if(e.code==='Enter')document.querySelector('[data-do="makeWorld"]')?.click()
  if(e.code==='Escape')display('worlds')
  return
 }
 if(binding){e.preventDefault();if(!e.repeat)bindKey(e.code);return}
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 unlock();let k=e.code;
 if(k==='Tab')return;
 if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&['Enter','Space'].includes(k))return;
 e.preventDefault();
 const id=Keys.of(k)
 if(desk.active){if(!e.repeat||k.startsWith('Arrow'))desk.key(({rotate:'KeyR',build:'KeyB',use:'Enter'})[id]||k);return}
 if(e.repeat)return;
 if(menu){
  const own={map:['map'],home:['lodge'],guide:['guide'],village:['looks','village','job'],tools:['tools'],pack:['pack'],skills:['skills'],journey:['journey'],stores:['stores'],build:['build'],coop:['coop']}
  if(k==='Escape'||id==='pause'||own[id]?.includes(menu))close()
  return
 }
 keys.add(k)
 if(k==='Escape'){if(g.p[me].sel)choose(0);else if(pins[me]||g.p[me].goal||g.p[me].chase)cancelTravel(me);else display('pause')}
 // Player 2 on a shared keyboard keeps a fixed set of keys.
 else if(inUse()&&/^(Arrow\w+|Enter|ShiftRight|Slash|KeyN|KeyY|Comma|Period)$/.test(k)){
  if(k.startsWith('Arrow')){if(g.p[1]?.goal||g.p[1]?.chase)doIt({k:'stop'},1)}
  else if(k==='Enter')use(1)
  else if(k==='ShiftRight')dash(1)
  else if(k==='Slash')doIt({k:'eat'},1)
  else if(k==='KeyN')doNearby(1)
  else if(k==='KeyY')showTools(1)
  else choose((g.p[1].sel+(k==='Period'?1:6))%7,1)
 }
 else if(k==='Enter'&&!id){if(tentAt)placeTent();else pressUse(me)}
 else pressed(k)
 if(lan)send()
});
const buildKeys={fence:1,trap:2,tower:3,mill:4,frost:5,manage:6}
function pressed(code){
 const id=Keys.of(code),p=g.p[me],click=code.startsWith('Mouse')
 if(!id||!p||menu||g.over)return
 if(['up','down','left','right'].includes(id)){if(p.sel&&!click)mouse=null;if(p.goal||p.chase)doIt({k:'stop'},me)}
 else if(id==='dash')dash(me)
 else if(id==='halt')cancelTravel(me)
 else if(id==='attack'){if(p.sel){if(!click)place(me)}else if(lan)doIt({k:'attack',a:mouse?aimAt(p):undefined});else strikes[me]=true}
 else if(id==='use')pressUse(me)
 else if(id==='eat')doIt({k:'eat'})
 else if(id==='cycle'){if(p.sel===1){const all=['rail','log','thorn'];chooseFence(all[(all.indexOf(p.fence)+1)%3])}else if(!p.sel)cycleTool(me)}
 else if(id==='tools'){if(p.sel&&code==='Digit1')choose(0);else showTools(me)}
 else if(id==='build')openBuild()
 else if(buildKeys[id])choose(buildKeys[id])
 else if(id==='rotate'){if(Pine.canTurn(p.sel))doIt({k:'rotate'});else if(p.sel===6)place(me)}
 else if(id==='undo')doIt({k:'undo'})
 else if(id==='village')showVillage()
 else if(id==='home')homeMenu()
 else if(id==='zoom')World.cycleZoom()
 else if(['map','stores','pack','skills','journey','guide','coop','pause'].includes(id)){who=me;display(id)}
}
// The Controls page listens for the next key or mouse button.
function bindKey(code){
 const b=binding;binding=null
 if(code==='Escape')bindNote=''
 else if(Keys.locked.has(code))bindNote=Keys.label(code)+' is reserved.'
 else{
  const lost=Keys.set(b.id,b.slot,code),name=Keys.list.find(a=>a.id===b.id).name
  bindNote=Keys.label(code)+' is now '+name+'.'+(lost?' It was '+lost.name+(Keys.binds(lost.id).some(Boolean)?', which keeps its other key.':', which now has no key.'):'')
  tagKeys()
 }
 redrawBinds()
}
function redrawBinds(){const b=binding,top=$('panel').scrollTop;display('controls');binding=b;$('panel').scrollTop=top}
function controlsMenu(){
 return '<p class="bindNote" role="status">'+(binding?'Press a key or mouse button for <b>'+Keys.list.find(a=>a.id===binding.id).name+'</b>. Esc cancels.':bindNote||'Choose a key to change it. Esc always opens the pause menu.')+'</p>'+
  Keys.groups.map((name,n)=>'<h2>'+name+'</h2><div class="binds">'+Keys.list.filter(a=>a.group===n).map(a=>'<div class="bind"><span>'+a.name+'</span>'+[0,1].map(i=>{const on=binding?.id===a.id&&binding.slot===i,code=Keys.binds(a.id)[i];return '<button data-do="bind-'+a.id+'-'+i+'" class="'+(on?'listening':code?'':'empty')+'" aria-label="'+a.name+(i?', second key: ':': ')+(Keys.label(code)||'none')+'">'+(on?'Press…':Keys.label(code)||'–')+'</button>'}).join('')+(Keys.binds(a.id).some(Boolean)?'<button class="unbind" data-do="unbind-'+a.id+'" aria-label="Clear '+a.name+'">×</button>':'<i></i>')+'</div>').join('')+'</div>').join('')+
  '<div class="actions">'+act('Reset to default','bindReset')+act('Done','close','primary')+'</div>'
}
document.addEventListener('pointerdown',e=>{
 if(!binding||e.pointerType!=='mouse')return
 e.preventDefault();e.stopImmediatePropagation();if(!e.button)skipClick=performance.now()+700;bindKey('Mouse'+e.button)
},true)
document.addEventListener('click',e=>{if(performance.now()<skipClick){skipClick=0;e.stopImmediatePropagation();e.preventDefault()}},true)
document.addEventListener('keyup',e=>{keys.delete(e.code);if(lan)send()});
function touchUI(){
 clearKeys();cleanups.clear();let root=$('touch');root.replaceChildren();root.classList.toggle('duo',inUse());
 if(!touch)return;
 for(let i of inUse()?[0,1]:[me]){
 let pad=document.createElement('div');pad.className='pad '+(inUse()&&i===1?'right':'left');
 let knob=document.createElement('i');pad.append(knob);root.append(pad);
 let id=-1;
 function stick(e){
 if(id!==e.pointerId)return;
 let a=pad.getBoundingClientRect(),dx=e.clientX-a.left-a.width*.5,dy=e.clientY-a.top-a.height*.5;
 let len=Math.hypot(dx,dy),r=a.width*.28;
 // A continuous response outside the dead zone allows slow, precise steps.
 let gain=clamp((len/r-.14)/.86,0,1)/(len||1);
 sticks[i]={x:dx*gain,y:dy*gain};knob.style.transform='translate('+dx*gain*r+'px,'+dy*gain*r+'px)';
 if(lan)send()
 }
 cleanups.add(()=>{id=-1;knob.style.transform=''});
 pad.onpointerdown=e=>{
 if(id!==-1||menu)return;
 e.preventDefault();unlock();id=e.pointerId;pad.setPointerCapture(id);
 if(g.p[i]?.goal||g.p[i]?.chase||g.p[i]?.dash>0)doIt({k:'stop'},i);
 stick(e)
 };
 pad.onpointermove=stick;pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
 if(id!==e.pointerId)return;id=-1;sticks[i]={};knob.style.transform='';if(lan)send()
 };
 for(let a of ['axe','dash']){
 let b=document.createElement('button');b.className=a+' '+(inUse()&&i===0?'left':'right');b.innerHTML=icon(a);if(a==='axe')b.dataset.seat=i;b.ariaLabel=a==='axe'?'Gather or attack':'Dash';
 let held=-1,from=null,wait=0,drawn=false;
 const rest=()=>{held=-1;clearTimeout(wait);b.classList.remove('aiming')};cleanups.add(rest);
 b.onpointerdown=e=>{
 if(held!==-1||menu)return;held=e.pointerId;from=[e.clientX,e.clientY];drawn=false;
 unlock();e.preventDefault();b.setPointerCapture(e.pointerId);
 if(a==='dash')return dash(i);
 if(g.p[i]?.sel)choose(0,i);
 // A bow waits for a moment: drag to aim, hold to shoot the nearest enemy, tap for one arrow.
 if(shooting(g.p[i])){wait=setTimeout(()=>{if(held!==-1){drawn=true;actionTouch[i]=true}},230);return}
 actionTouch[i]=true;if(lan)doIt({k:'attack'});else taps[i]=true
 };
 b.onpointermove=e=>{
 if(a!=='axe'||held!==e.pointerId||!shooting(g.p[i]))return;
 const dx=e.clientX-from[0],dy=e.clientY-from[1];
 if(aimStick[i]==null&&Math.hypot(dx,dy)<16)return;
 const d=World.inverse(dx,dy);aimStick[i]=Math.round(Math.atan2(d.y,d.x)*50)/50;b.classList.add('aiming');b.style.setProperty('--turn',Math.atan2(dy,dx)+'rad');
 clearTimeout(wait);drawn=true;actionTouch[i]=true;if(lan)send()
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
 if(held!==e.pointerId)return;rest();if(a!=='axe')return;
 if(e.type==='pointerup'&&!drawn&&shooting(g.p[i])){if(lan)doIt({k:'attack'});else taps[i]=true}
 actionTouch[i]=false;aimStick[i]=null;if(lan)send()
 };
 root.append(b)
 }
 }
}
function costs(a){
 if(g.creative)return a?.some?.(Boolean)?'<span class="costs free">Free</span>':''
 return '<span class="costs">'+Array.from(a,v=>v||0).map((n,i)=>n?'<span title="'+Pine.resourceNames[i]+'" class="'+((g.r[i]||0)<n?'danger':'')+'">'+icon(buttons[i])+n+'</span>':'').join('')+'</span>'
}
function info(i){
 let u=items[i];return '<strong>'+u.name+'</strong><span>'+u.hint+'</span>'+(u.level>g.base.lvl&&!g.creative?'<span class="danger">Requires '+Pine.homeNames[u.level]+'</span>':'')+costs(u.cost)
}
function tooltip(b,content){
 b.onpointerenter=e=>{
 if(e.pointerType!=='mouse'||menu||touch)return;
 let a=b.getBoundingClientRect(),t=$('tooltip');t.hidden=false;t.innerHTML=content();
 let w=t.offsetWidth,h=t.offsetHeight;t.style.left=clamp(a.x+a.width/2-w/2,6,innerWidth-w-6)+'px';
 t.style.top=(a.y>innerHeight/2?a.y-h-14:a.bottom+12)+'px'
 };
 b.onpointerleave=()=>{$('tooltip').hidden=true}
}
function showTools(i=me){
 who=lan?me:i;pick=0;tab=0;previewTime=performance.now();display('tools')
}
function equip(i,tool){
 const item=Pine.tools[tool]
 if(!item||!g.p[i]||!Pine.unlocked(g,tool))return
 if(menu)close()
 doIt({k:'equip',tool},i);remove=false;gesture=null;mouse=null;tentAt=null;save()
 toast(item.name+'  ·  '+item.hint,1.35)
}
function unchosen(){
 if(g.over)return -1
 return lan?(online&&g.p[me]?.avatar===null?me:-1):g.p.findIndex(p=>p.avatar==null)
}
let creativeStart=false
function avatarMenu(){
 const fresh=who===0&&!g.started&&!g.base.built&&(!lan||me===0)
 return (fresh?'<div class="modes" role="group" aria-label="Game mode"><button data-do="mode-0" class="'+(creativeStart?'':'sel')+'"><b>Survival</b><small>The full game</small></button><button data-do="mode-1" class="'+(creativeStart?'sel':'')+'"><b>Creative</b><small>Build freely, for testing</small></button></div>':'')+'<div class="choices">'+['Male','Female'].map((name,j)=>
  '<button data-do="avatar-'+j+'" aria-label="'+name+' Survivor"><canvas width="370" height="352" id="avatar'+j+'"></canvas><span>'+name+'</span></button>'
 ).join('')+'</div><div class="kitNote">'+(g.p.length>1?'Player '+(who+1)+'  ·  ':'')+'Choose once per world. Both have the same skills.</div>'
}
function paintChoices(t){
 for(let j=0;j<2;j++){
  const c=$('avatar'+j).getContext('2d')
  c.clearRect(0,0,370,352);c.save();c.translate(185,297)
  c.fillStyle='#130f1c63';c.beginPath();c.ellipse(0,2,114,27,0,0,7);c.fill()
  const a=Cast.player({avatar:j});Cast.draw(c,a,{heading:j?-.7:.7,tool:4,step:0},t*.001,true,0,a.height*8/1.27)
  c.restore()
 }
}
function cycleTool(i){
 const all=Pine.tools.length
 for(let n=1;n<=all;n++){
  const k=(g.p[i].tool+n)%all
  if(Pine.unlocked(g,k))return equip(i,k)
 }
}
let forgeKey=0
function forgeMenu(){
 const p=g.p[who],k=forgeKey,t=Pine.tools[k],rank=g.kit[k],plan=Pine.forgePlan(g,k)
 const next=Pine.tiers[plan?.rank||rank],power=Pine.strike(g,p,k,plan?.rank||rank)
 const steps=Pine.tiers.slice(1).map((q,i)=>'<span class="'+(i<rank?'finished':i===rank?'upNext':'')+'" style="--tint:'+q.color+'">'+q.name+'</span>').join('')
 let out='<div class="steps">'+steps+'</div><div class="duty smith">'+icon(t.icon)+'<div><h3 style="color:'+next.color+'">'+next.name+' '+t.name+'</h3><p>'+t.hint+' · '+(rank&&plan?Pine.strike(g,p,k)+' → ':'')+power+' damage</p></div></div>'
 if(plan){
  out+='<div class="price">'+costs(plan.cost)+'</div>'+needs(plan.cost)
  if(plan.need)out+='<div class="short">'+plan.need+' first</div>'
  if(!rank&&k<2&&!plan.ready)out+='<div class="kitNote">Gather fallen wood and loose stone by hand near the starting point.</div>'
  if(k>4&&t.pace)out+='<div class="kitNote">'+(t.ranged?'Reaches '+Math.round(t.range/24)+' tiles':t.push?'Knocks enemies back':'Hits everything in a line')+' · '+(t.pace>1.3?'Slow':'Steady')+' attack</div>'
  if(k<2&&(plan.rank===2||plan.rank===4))out+='<div class="kitNote">Gain an extra harvesting hit per swing.</div>'
  if(plan.ready)out+=act((rank?'Upgrade to '+next.name:'Craft '+t.name)+' & equip','make-tool-'+k+'-'+rank,'primary')
 }else out+='<div class="kitNote">Highest tier reached</div>'
 if(t.ammo)out+='<h2>Arrows · '+(g.creative?'unlimited':g.r[16]||0)+'</h2>'+(rank?'<button class="action bulk" data-do="fletch" '+(Pine.afford(g,Pine.fletching.cost)?'':'disabled')+'>Make '+Pine.fletching.n+' arrows'+costs(Pine.fletching.cost)+'</button>':'<div class="kitNote">Your first bow comes with 20 arrows.</div>')+'<div class="kitNote">'+(touch?'Drag from the action button to aim. Hold it to shoot the nearest enemy.':'Shoots where you point the mouse.')+' About one arrow in three can be used again.</div>'
 return out+act('Back to equipment','tools')
}
function toolMenu(){
 const p=g.p[who]
 return personNav()+'<div class="toolRack"><div class="kitView"><button class="stage" data-do="pose" aria-label="Preview attack"><canvas id="model" width="450" height="416"></canvas><span>'+Pine.tools[p.tool].name+'</span></button>'+
 act((p.packShown?'Hide':'Show')+' backpack','backpack')+act('Wardrobe','wardrobe')+'</div><div class="kitList">'+Pine.tools.map((t,k)=>{
  if(t.saga&&!Pine.unlocked(g,k))return ''
  const rank=g.kit[k],owned=Pine.unlocked(g,k),tier=Pine.tierFor(k,rank||0),plan=Pine.forgePlan(g,k)
  const detail=k===4?'Empty hands':!owned?t.hint:tier.name+' · '+(['Chop','Mine','Melee','Melee'][k]||(t.ammo?(g.creative?'Unlimited':g.r[16]||0)+' arrows':t.ranged?'Ranged':'Melee'))
  return '<div class="toolLine"><button class="toolRow" data-do="'+(owned?'equip-':'forge-')+k+'" aria-pressed="'+(k===p.tool)+'">'+icon(t.icon)+'<span><b>'+t.name+'</b><small style="color:'+(tier?.color||'#efd5b4')+'">'+detail+'</small></span><strong>'+Pine.strike(g,p,k)+'<small>DMG</small></strong></button>'+
  (k===4?'':'<button class="tune '+(plan?.ready?'ready':'')+'" data-do="'+(t.saga?'road-1':'forge-'+k)+'">'+(!owned?'Craft':t.saga?'Awaken':plan?'Upgrade':'Mythic')+'</button>')+'</div>'
 }).join('')+'<h2>Worn by both players</h2>'+Pine.suits.map((t,i)=>{const n=g.suit[i],plan=Pine.suitPlan(g,i);return '<div class="toolLine"><div class="toolRow">'+icon(t.icon)+'<span><b>'+t.name+(n?' · '+Pine.tiers[n].name:'')+'</b><small>'+t.gain+'</small>'+(plan?plan.need?'<small class="danger">'+plan.need+'</small>':costs(plan.cost):'')+'</span></div><button class="tune '+(plan?.ready?'ready':'')+'" data-do="suit-'+i+'-'+n+'" '+(plan?.ready?'':'disabled')+'>'+(plan?n?'Upgrade':'Make':'Mythic')+'</button></div>'}).join('')+act('Legendary weapons','road-1')+'</div></div><div class="kitNote">Crafting unlocks a tool for both players. Tap its name to equip.'+(touch?'':' Q cycles unlocked gear.')+'</div>'
}
function seeCompanion(i=me){
 who=lan?me:i
 if(!Pine.companionAt(g))return toast('Waiting for the first Survivor')
 display('companion')
}
function companionMenu(){
 const q=Pine.companionAt(g),p=g.p[who],home=g.companion.recruited
 if(!q)return '<p>Waiting for a survivor.</p>'
 const here=q.z===p.z&&Pine.d2(q,p)<=44
 const place=home?Pine.homeNames[g.base.lvl]+' · Joined on day '+g.companion.day:'Lost Camp'
 const card='<div class="duty guest">'+(portrait(q,0))+'<div><h3>'+(q.avatar?'Female':'Male')+' Survivor</h3><p>'+place+'</p></div></div>'
 if(home)return card+'<p>Your companion lives inside your home and stays here while you explore.</p>'+(!p.z?act(autoWalk?'Walk home':'Mark home','home','primary'):Pine.isHome(p.z)?act('Talk','talk-0','primary'):act('Close','close','primary'))
 if(!here)return card+'<p>A survivor is stranded near Lost Camp. Find the turquoise diamond and approach them to invite them home.</p>'+(!g.base.built?'<div class="kitNote">You’ll need a tent before they can move in.</div>':'')+(p.z?act('Close','close'):act(autoWalk?'Walk to survivor':'Mark survivor','locateBuddy','primary'))
 if(!g.base.built)return card+'<p>“I’d like to come with you. Can you set up a tent for us first?”</p>'+act('Choose a tent site','pitch','primary')+act('Later','close')
 return card+'<p>“I’ve been alone out here for days. Is there room for one more at your place?”</p>'+act('Invite home','invite','primary')+act('Maybe later','close')
}
function showVillage(i=me){who=lan?me:i;display('village')}
function townMenu(){
 const {rank,staff,tasks,ready}=Pine.progress(g)
 const next=Pine.ranks[rank+1],p=g.p[who]
 let banner='<div class="townBanner">'+icon(g.base.built&&g.base.lvl?'home'+g.base.lvl:'gear12')+
  '<div><div class="eyebrow">'+(next?'Next settlement':'Settlement complete')+'</div><h2>'+(next||Pine.ranks[rank])+'</h2><p>'+Pine.grants[rank+(next?1:0)]+'</p></div></div>'
 if(next){
  banner+='<div class="tasks">'+tasks.map(([label,have,need])=>'<span class="'+(have>=need?'met':'')+'">'+(have>=need?'✓ ':'')+label+' <b>'+Math.min(have,need)+'/'+need+'</b></span>').join('')+'</div>'
  if(rank===2&&!ready)banner+='<div class="kitNote">Surround your home with a continuous fence or wall. Leave one tile for a gate.</div>'
  if(ready)banner+=act('Advance to '+next,'promote-'+rank,'primary')
 }
 const grid=Pine.jobs.map((job,j)=>{
  if(!job)return ''
  const b=Pine.post(g,j),placed=g.walls.find(o=>o.s===job.s&&o.hp>0)
  const label=b?g.village.used[j]===g.day?'Traded':Pine.reaches(g,p,b,54)?'Trade':'On duty':placed?'Assign':'Build'
  return '<button class="jobCard '+(b?'staffed':'')+'" data-do="job-'+j+'"><img draggable="false" alt="" src="'+Cast.choose(j).icon+'"><span><b>'+Rm.names[j]+'</b><small>'+Pine.looks[j]+' · '+items[job.s].name+'</small>'+heartRow(Rm.hearts(g,j))+'</span><em>'+label+'</em></button>'
 }).join('')
 const friend=Pine.companionAt(g)
 const companion=friend&&!g.companion.recruited?'<button class="friend" data-do="companion">'+portrait(friend)+'<span>Companion</span><small>'+(g.companion.recruited?'At home':'Find at Lost Camp')+'  ›</small></button>':''
 return realmTabs('village')+personNav()+banner+companion+censusLink()+'<div class="workTitle"><h2>Residents · '+staff+'/7</h2><button data-do="looks">Field guide ›</button></div><div class="jobGrid">'+grid+
 '<button class="jobCard planner" data-do="'+(g.base.built?'lodge':'build')+'">'+icon('build')+'<span><b>'+(g.base.built?'Manage home':'Settle here')+'</b><small>'+(g.base.built?Pine.homeNames[g.base.lvl]:'Pitch a tent')+'</small></span></button></div>'
}
function jobMenu(j){
 const job=Pine.jobs[j],b=Pine.post(g,j),all=g.walls.filter(t=>t.s===job.s&&t.hp>0)
 const p=g.p[who],name=items[job.s].name
 let out='<div class="duty"><img alt="" src="'+Cast.choose(j).icon+'"><div><h3>'+name+'</h3><p>'+job.duty+'</p></div></div>'
 out+=tradePanel(b,j,who)
 if(b)out+='<div class="actions">'+act('Workplace','visit-'+b.id)+act('Unassign','release-'+j+'-'+b.id+'-'+b.id)+'</div>'
 for(let t of all)if(t!==b){
  const where=all.length>1?' · '+(!p.z?Math.ceil(Pine.d2(t,p)/24)+' tiles':'#'+t.id):''
  out+=act((b?'Move to ':'Assign to ')+name+where,'assign-'+j+'-'+t.id+'-'+(b?.id||0),b?'':'primary')
 }
 if(!p.z&&g.base.built)out+=act('Build '+name,'worksite-'+job.s,all.length?'':'primary')
 if(!g.base.built)out+=act('Pitch a tent first','pitch','primary')
 else if(p.z&&!all.length)out+='<div class="cap">Go outdoors to build a '+name+'.</div>'
 return out+act('All residents','village')
}
function tradePanel(b,j,i){
 const job=Pine.jobs[j],p=g.p[i]
 const near=b&&Pine.reaches(g,p,b,54),used=g.village.used[j]===g.day
 let out='<div class="barter"><div><small>YOU GIVE</small>'+Pine.resources(job.give)+'</div><strong>›</strong><div><small>YOU GET</small>'+Pine.resources(Pine.tradeYield(g,j))+'</div></div>'
 if(near)out=act('Talk to '+Pine.looks[j],'talk-'+j,'primary')+out
 if(!b)return out+'<div class="kitNote">Assign a workplace to start trading.</div>'
 if(used)return out+'<div class="cap">Trade completed · New stock at dawn</div>'
 if(!near)return out+(p.z?'<div class="cap">Visit the workplace outside to trade.</div>':act('Find '+Pine.looks[j]+' · '+Math.ceil(Pine.d2(b,p)/24)+' tiles','locate-'+b.id,'primary'))
 return out+(Pine.afford(g,job.give)?act('Trade with '+Pine.looks[j],'trade-'+j+'-'+b.id+'-'+g.day,'primary'):needs(job.give))+'<div class="kitNote">One trade per resident per day, shared by both players.</div>'
}
function workPanel(b,i){
 const j=Pine.jobFor(b)
 if(j<1)return ''
 const old=Pine.post(g,j),here=old===b
 return '<div class="duty"><img alt="" src="'+Cast.choose(j).icon+'"><div><h3>'+Pine.looks[j]+(here?' · On duty':'')+'</h3><p>'+Pine.jobs[j].duty+'</p></div></div>'+
 (here?tradePanel(b,j,i)+act('Unassign '+Pine.looks[j],'release-'+j+'-'+b.id+'-'+b.id):act((old?'Move ':'Assign ')+Pine.looks[j]+' here','assign-'+j+'-'+b.id+'-'+(old?.id||0),'primary'))
}
let focusJob=1
function councilAction(k){
 const [action,j,id,expect]=k.split('-').map((v,i)=>i?+v:v)
 if(action==='job'){focusJob=j;display('job');return}
 if(action==='visit')return inspect(g.walls.find(b=>b.id===j),who)
 if(action==='locate'){
  const b=g.walls.find(t=>t.id===j)
  if(b)return setPin(b.x,b.y,null,who,Pine.looks[b.resident]||items[b.s].name)
  return close()
 }
 if(action==='worksite'){close();if(g.p[who].sel!==j)choose(j,who);return}
 let cmd=action==='promote'?{k:action,expect:j}:action==='trade'?{k:action,role:j,id,day:expect}:{k:'assign',role:j,id,expect,release:action==='release'}
 const from=menu
 if(lan&&g.paused)doIt({k:'pause',value:false})
 doIt(cmd,who);save()
 if(lan||action==='trade'||from==='structure')return hide()
 display('village')
}

// The field guide previews all actors. Only the Survivor can be equipped.
let pick=0,tab=0,previewTime=0;
const families=[
 ['Residents',[0,1,2,3,4,5,6,7]],
 ['Infected',[12,13,14,15,8,9,10,17]],
 ['Raiders',[27,18,24,19,11,29,30,31]],
 ['Wildlife',[20,21,22,23]]];
const notes=['','','','','','','','','Heavy melee','Walker variant','Ranged acid','Every fifth night','Slow melee','Fast melee','Rush attack','Ranged acid','Root Crypt','Crypt and mine','Outpost','Dungeon depths','Wanders near camp','Scout the berry bushes','Near the river','By the track','Pine Mart','Pine Mart','Bunker and outpost','Breaker · Drills through walls','','Siege boss · Calls runners','Siege boss · Shrugs off arrows','Siege boss · Steps over walls'];
Object.assign(notes,{8:'Brute · Heavy melee',9:'Howler · Speeds up the horde',10:'Ranged acid',11:'Siege boss · Nights 5 and 25',17:'Weaver · Climbs over fences',18:'Marksman · Shoots over walls',19:'Reaper · Leaps at you',24:'Butcher · Ignores most arrow damage'});
const portrait=(p,i)=>'<img draggable="false" alt="'+(p.avatar?'Female':'Male')+' Survivor" src="'+Cast.player(p).icon+'">';
function showLooks(i=me,id=g.p[i]?.look||0){
 who=lan?me:i;pick=id;tab=families.findIndex(f=>f[1].includes(id));previewTime=performance.now();display('looks')
}
function gallery(){
 let player=g.p[who]||g.p[0],mob=tab!==0;
 let seat=inUse()?'<div class="seats">'+g.p.map((q,i)=>'<button class="'+(i===who?'sel':'')+'" data-do="seat-'+i+'">P'+(i+1)+'</button>').join('')+'</div>':'';
 let nav='<div class="filters">'+families.map(([s],j)=>'<button data-do="tab-'+j+'" class="'+(tab===j?'sel':'')+'">'+s+'</button>').join('')+'</div>';
 let cards=families[tab][1].map(j=>'<button data-do="pick-'+j+'" aria-pressed="'+(pick===j)+'" class="card'+(pick===j?' sel':'')+'">'+(j===player.look?'<i>✓</i>':'')+'<img draggable="false" alt="" src="'+(j===0?Cast.player(player):Cast.choose(j)).card+'"><span>'+Cast.names[j]+'</span></button>').join('');
 let name=Cast.names[pick],trigger=mob?act('Back to residents','looks','primary'):pick===0?act('Equipment','tools','primary'):act('Workplace','job-'+pick,'primary')
 let tip=mob?notes[pick]:pick===0?'Survivor · Player character':items[Pine.jobs[pick].s].name+' · '+Pine.jobs[pick].duty
 return seat+nav+'<div class="gallery"><div class="showcase"><button class="stage" data-do="pose" aria-label="Preview movement"><canvas id="model" width="450" height="416"></canvas><span>'+name+'</span></button>'+trigger+'</div><div class="gridBox"><div class="portraits">'+cards+'</div><div class="galleryHint">'+tip+'</div></div></div>'
}
function paintPreview(t){
 let surface=$('model');if(!surface)return;
 let c=surface.getContext('2d'),wear=menu==='wardrobe',a=wear||pick===0?Cast.player(g.p[who]):Cast.choose(pick),age=Math.max(0,(t-previewTime)*.001),phase=age%6;
 let bg=c.createRadialGradient(226,173,9,226,196,254);bg.addColorStop(0,tab===0||tab===3?'#80865c':'#86504a');bg.addColorStop(1,'#20282b');
 c.fillStyle=bg;c.fillRect(0,0,450,416);c.save();c.translate(225,314);
 c.beginPath();c.ellipse(0,4,120,31,0,0,7);c.fillStyle='#100e1677';c.fill();
 let moving=phase>1&&phase<4.2,hit=phase>4.3&&phase<4.86?1-(phase-4.3)/.56:0;
 let q={id:1,tool:g.p[who]?.tool,packShown:g.p[who]?.packShown,step:moving?phase*12:0,moving,heading:moving?-(phase-1)*Math.PI*.625-.4:-.48,swing:hit*.205,attack:hit*.26};
 if(wear)Object.assign(q,{heading:-.48-wearPose*Math.PI/4,moving:false,step:0,swing:0});
 const tall=wear||pick===0?a.height*7.6:Math.min(270,a.height*6.6);Cast.draw(c,a,q,age+4.55,wear||pick===0,0,Math.max(a.height,Math.round(tall/a.height*1.27)/1.27*a.height));
 c.restore()
}

/* Food and water above the toolbar, ten pieces each, and small icons for what
   ails you. Drawn from these little pixel maps. */
const pixels={
 food:[['......kkkk.','....kkmmmmk','...kmhhmmmk','...kmhmmmdk','..kmmmmmmdk','..kmmmmmdk.','..kdmmmdk..','.kwkdddk...','kwwwkkk....','kgkwk......','.k.kk......'],{k:'#2b1414',m:'#c9713a',h:'#f6b26b',d:'#94431f',w:'#fff1d6',g:'#d8bd95'}],
 drop:[['.....k.....','....kbk....','....kbk....','...kbbbk...','..kbhbbbk..','..khbbbbk..','.kbhbbbbdk.','.kbhbbbbdk.','.kbbbbbddk.','..kbbbddk..','...kkkkk...'],{k:'#10203a',b:'#45b6f2',h:'#d4f5ff',d:'#2379c4'}],
 germ:[['..k..k..k..','...kkkkk...','k.kpppppk.k','.kpphpppdk.','.kphppkpdk.','kkpppppdpkk','.kpkppppdk.','.kppppkddk.','k.kpdddpk.k','...kkkkk...','..k..k..k..'],{k:'#1d3312',p:'#96dd4a',h:'#eaffb8',d:'#5fa12f'}],
 cold:[['.....c.....','.c.c.c.c.c.','..c..c..c..','.c.c.c.c.c.','....ccc....','ccccchccccc','....ccc....','.c.c.c.c.c.','..c..c..c..','.c.c.c.c.c.','.....c.....'],{c:'#9fe4ff',h:'#ffffff'}],
 wade:[['...........','..ww...ww..','.w..w.w..w.','w....w....w','...........','..bb...bb..','.b..b.b..b.','b....b....b','...........','..ww...ww..','.w..w.w..w.'],{w:'#bff0ff',b:'#4db4f0'}],
 heal:[['...kkkkk...','...kgggk...','...kghgk...','kkkkghgkkkk','kgggghggggk','kghhhhhhhgk','kgggghggggk','kkkkghgkkkk','...kghgk...','...kgggk...','...kkkkk...'],{k:'#123a22',g:'#3fc46a',h:'#c9ffd2'}]
}
function pixelIcon(name,part=1){
 const [rows,pal]=pixels[name],c=document.createElement('canvas');c.width=c.height=11;const d=c.getContext('2d')
 rows.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch==='.')return;d.fillStyle=ch==='k'?pal.k:x<11*part?pal[ch]:'#3a2826';d.fillRect(x,y,1,1)}))
 return c.toDataURL()
}
const morsels={food:[0,.5,1].map(f=>pixelIcon('food',f)),drop:[0,.5,1].map(f=>pixelIcon('drop',f))}
const ailments=Object.fromEntries(['germ','cold','food','drop','wade','heal'].map(k=>[k,pixelIcon(k)]))
$('vitals').innerHTML=[['food','Hunger'],['drop','Thirst']].map(([k,n])=>'<button id="v_'+k+'" class="morsels '+k+'" aria-label="'+n+'">'+Array.from({length:10},()=>'<img draggable="false" alt="" src="'+morsels[k][2]+'">').join('')+'</button>').join('<div id="ails" aria-live="polite"></div>')
$('v_food').onclick=()=>doIt({k:'eat'});$('v_drop').onclick=()=>doIt({k:'drink'})
tooltip($('v_food'),()=>'<strong>Hunger '+Math.round(g.p[me].hunger)+'%</strong>Eat berries ['+keyName('eat')+']')
tooltip($('v_drop'),()=>'<strong>Thirst '+Math.round(g.p[me].thirst)+'%</strong>Drink from a flask, or refill at water')
$('ails').onclick=()=>feel(me)
/* Everything that is affecting a ranger. [symbol, name, strength, what it does, what helps, how bad 0 to 2] */
function conditions(p){
 const out=[],pit=!p.z&&g.walls.find(b=>b.s===15&&b.plus&&b.hp>0&&Pine.d2(p,b)<84)
 if(p.infection>=1)out.push(['germ','Infection',Math.round(p.infection)+'%',p.infection>=75?'You lose 4 HP every few seconds.':'It grows slowly. At 75% you start to lose health.','Use serum, or get treated in the hospital.',p.infection>=75?2:p.infection>=40?1:0])
 if(p.heat<50)out.push(['cold','Cold',temp(p),p.heat<15?'You are freezing and lose 4 HP every few seconds.':'Below 32.8 °C you start to lose health.','Stand by a fire or a powerhouse, or go indoors.',p.heat<15?2:p.heat<30?1:0])
 if(p.hunger<25)out.push(['food','Hungry',Math.round(p.hunger)+'%',p.hunger?'At 0% you start to lose health.':'You are starving and lose 4 HP every few seconds.','Eat berries.',p.hunger?1:2])
 if(p.thirst<25)out.push(['drop','Thirsty',Math.round(p.thirst)+'%',p.thirst?'At 0% you start to lose health.':'You are parched and lose 4 HP every few seconds.','Drink from a flask, or refill at water.',p.thirst?1:2])
 if(!p.z&&Pine.wet(p.x,p.y)&&!Pine.onDeck(g,p))out.push(['wade','Wading','','You move at half speed and lose warmth.','Use a bridge, or lay a boardwalk over the water.',0])
 if(pit&&p.hp<100)out.push(['heal','Healing','+2 HP/s','The healing hearth mends you while nothing attacks.','Stay close to it.',-1])
 return out
}
const ailing=p=>conditions(p).map(([k,name,n,what,,bad])=>'<button class="ail '+k+(bad>1?' bad':'')+'" title="'+name+(n?' '+n:'')+'. '+what+'" aria-label="'+name+' '+n+'"><img draggable="false" alt="" src="'+ailments[k]+'">'+(k==='germ'?'<b>'+n+'</b>':'')+'</button>').join('')
function vitalsHud(p){
 for(const [k,v] of [['food',p.hunger],['drop',p.thirst]]){
  const el=$('v_'+k),half=Math.ceil(clamp(v,0,100)/5)
  if(el._half!==half){el._half=half;[...el.children].forEach((im,i)=>{im.src=morsels[k][clamp(half-i*2,0,2)]})}
  el.classList.toggle('risk',v<22)
 }
 html('ails',ailing(p))
}
const roster=()=>g.p.map((p,i)=>'<div class="person frame"><button id="face'+i+'" class="face" aria-label="Condition of player '+(i+1)+'"></button><div class="stats"><div class="hearts">'+[0,1,2,3,4].map(j=>'<span class="heart"><i id="h'+i+j+'"></i></span>').join('')+'</div><div class="energy"><i id="en'+i+'"></i></div><div class="meters" '+(i===me?'hidden':'')+'>'+['Food','Water','Warmth','Infection'].map((v,j)=>'<span title="'+v+'"><i id="meter'+i+'_'+j+'"></i></span>').join('')+'</div></div></div>').join('');
document.documentElement.style.setProperty('--heart','url("'+art.heart+'")');
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
$('resources').innerHTML=buttons.slice(0,4).map((k,i)=>'<button id="'+(i===3?'eat':'r'+i)+'" class="resource" aria-label="'+['Wood','Stone','Iron','Eat berries'][i]+'">'+icon(k)+'<b id="res'+i+'"></b></button>').join('');
$('resources').insertAdjacentHTML('beforeend','<button id="parts" class="resource" aria-label="All supplies and storage">'+icon('gear33')+'<b id="totalParts">0</b></button>');
$('parts').onclick=()=>display('stores');
tooltip($('parts'),()=>'<strong>All supplies [I]</strong>'+stash());
for(let i=0;i<4;i++){
 let b=$(i===3?'eat':'r'+i);
 tooltip(b,()=>['Chop trees for wood','Break rocks for stone','Mine orange veins for iron','Eat berries  [F]  +40 HP'][i]);
 b.onclick=()=>i===3?doIt({k:'eat'}):toast(['Chop trees for wood','Break rocks for stone','Mine orange veins for iron'][i])
}
const slots=[['sl0','Equipment','axe','T'],['sl1','Fences','gear1','2'],['sl2','Spike trap','gear2','3'],['sl3','Watchtower','gear3','4'],['build','Build structures','build','B'],['sl6','Manage','hammer','7'],['upgrade','Shelter','gear12','U'],['pack','Survival','pack','V'],['skills','Skill tree','skill','K']];
$('toolbar').innerHTML=slots.map(([id,name,ico,key])=>'<button id="'+id+'" aria-label="'+name+'" class="frame slot">'+icon(ico)+'<span class="keytag">'+key+'</span><i class="arrow" hidden></i></button>').join('');
const slotKeys={sl0:'tools',sl1:'fence',sl2:'trap',sl3:'tower',build:'build',sl6:'manage',upgrade:'home',pack:'pack',skills:'skills'}
function tagKeys(){
 for(const [el,k] of [...Object.entries(slotKeys).map(([id,k])=>[$(id),k]),[$('minimap'),'map']]){
  const t=el.querySelector('.keytag'),n=keyName(k);t.textContent=n;t.hidden=n==='unset';t.classList.toggle('long',n.length>2)
 }
}
for(let [id,name,ico,key] of slots){
 let b=$(id),s=id.startsWith('sl')?Number(id.slice(2)):null;
 b.onclick=()=>{if(s===0&&!g.p[me].sel)showTools();else if(s!==null)choose(s);else if(id==='upgrade')homeMenu();else if(id==='build')openBuild();else{who=me;display(id)}};
 tooltip(b,()=>Pine.isHome(g.p[me]?.z)&&['build','sl6'].includes(id)?'<strong>Furnish ['+keyName('build')+']</strong>Craft, move, rotate or store furniture':s===0?'<strong>Equipment ['+keyName('tools')+']</strong>Switch tools · Cycle with '+keyName('cycle'):s!==null?info(s):'<strong>'+name+' ['+keyName(slotKeys[id])+']</strong>'+(id==='upgrade'?(g.base.built?Pine.homeNames[g.base.lvl]+' · '+g.base.hp+'/'+g.base.max+' HP':'Pitch a tent · 8 wood'):id==='pack'?'Food, water, warmth and infection':id==='skills'?'Spend skill points':'Camp construction'))
}
tagKeys()
$('zoom').onclick=()=>World.cycleZoom();
$('guide').onclick=()=>display('guide');
$('coop').onclick=()=>display('coop');
$('creative').onclick=()=>display('creative');
$('clock').onclick=()=>display('skip');
$('minimap').onclick=()=>display('map');
$('pause').onclick=()=>display('pause');
$('sound').onclick=()=>{
 muted=!muted;write('pinehold.mute',muted?'y':'n');if(!muted){unlock();sfx('loot')}dirty=true
};
async function fullscreen(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Fullscreen unavailable here')}
}
$('full').onclick=fullscreen;
document.addEventListener('pointerdown',e=>{unlock();if(e.target.closest('button'))sfx('tap')},true);
document.addEventListener('click',e=>{e.target.closest('button')?.blur();$('tooltip').hidden=true},true);
function meter(el,amount){
 if(el._shown===amount)return
 el.style.width=amount+'%'
 el._shown=amount
}
function hud(){
 let crew=g.p.length;
 if(crew!==oldCount){
 oldCount=crew;$('players').innerHTML=roster();
 document.querySelectorAll('.face').forEach((f,i)=>{
 f.title='How you are doing';f.onclick=()=>feel(i);
 if(lan&&i!==me){f.title='Co-op partner';f.disabled=true;f.setAttribute('aria-label','Co-op partner')}
 });touchUI();dirty=true
 }
 let p=g.p[me]||g.p[0];
 for(let [i,q] of g.p.entries()){
 let face=$('face'+i);
 const look=[q.avatar,q.skin,q.outfit].join();if(face.dataset.look!==look){face.dataset.look=look;face.innerHTML=portrait(q,i)}
 for(let j=0;j<5;j++){
 let clip=100-clamp((q.hp-20*j)*5,0,100);
 const h=$('h'+i+j)
 if(h._clip!==clip){h.style.clipPath='inset(0 '+clip+'% 0 0)';h._clip=clip}
 }
 meter($('en'+i),Math.round(q.en*2)/2)
 values(q).forEach((v,j)=>{let m=$('meter'+i+'_'+j);meter(m,Math.round(v));if(!m.style.background)m.style.background=vitalColors[j];m.parentElement.classList.toggle('risk',j===3?v>=65:v<22)})
 }
 vitalsHud(p);$('creative').hidden=!g.creative
 html('crewbar',g.crew.filter(c=>Rm.away(c)).map(c=>'<button data-mate="'+c.cid+'" aria-label="'+c.name+'" class="'+(c.down>0?'down':'')+'">'+face(c)+'<i style="width:'+Math.round(100*c.hp/c.max)+'%"></i></button>').join(''))
 const limit=Pine.capacity(g)
 g.r.slice(0,4).forEach((n,i)=>{txt('res'+i,n);$('res'+i).classList.toggle('full',n>=limit&&!g.creative)});
 txt('totalParts',g.r.slice(9,15).reduce((s,n)=>s+(n||0),0)+g.r[4]+g.r[5]+g.r[6]);
 for(let i=0;i<2;i++){
 let pin=pins[i],q=g.p[i];
 if(pin&&(!q||pin.id!==undefined&&g.taken[pin.id]||!q.z&&pin.id===undefined&&Pine.d2(q,pin)<13))pins[i]=null
 }
 txt('mode',lan?'LAN · P'+(me+1):crew===2?'2P':'CO-OP');
 $('coop').classList.toggle('active',crew===2);
 html('sound',icon(muted?'mute':'sound'));html('dayicon',icon(Pine.dark(g)||g.night&&Pine.eclipse(g)?'eclipse':g.night?'moon'+((g.day-1)%5):'sun'));
 txt('day',(g.night?'NIGHT ':'DAY ')+g.day);
 let min=g.night?1200+Math.min(719,Math.floor(g.clock/NIGHT*720)):480+Math.floor(g.clock/DAY*720);
 txt('time',String(Math.floor(min/60)%24).padStart(2,'0')+':'+String(min%60).padStart(2,'0'));
 let line=$('sunline').firstElementChild;meter(line,Math.round((g.night?Math.min(g.clock/NIGHT,1):1-g.clock/DAY)*400)/4)
 if(line._night!==g.night){line.style.background=g.night?'#7bd2e2':'#ffc650';line._night=g.night}
 let z=p.z,inHome=Pine.isHome(z),room=z&&!inHome?Pine.roomName(g,z):z===Pine.LOFT?'Upstairs':'',left=g.q+g.enemies.filter(e=>!e.z).length;
 let warn=p.thirst<22?'Drink water':p.hunger<22?'Eat food':p.heat<22?'Find warmth':p.infection>=65?'Use serum':'';
 $('hud').classList.toggle('exploring',!!z&&!inHome);
 const chief=g.night&&g.enemies.find(e=>e.siege&&e.hp>0)
 let top=chief?Rm.bosses.find(b=>b.id===chief.siege).name+' · '+Math.ceil(100*chief.hp/chief.max)+'%':g.night?Pine.moon(g).name+' · '+left+' left'+(g.base.built?' · '+g.base.hp+' HP':''):room||warn||(Pine.dark(g)?'Eclipse · Solar plants have stopped':!g.started?'':Pine.eclipse(g)&&g.clock<DAY*.42&&!g.still?'The sun will go black at midday':Pine.eclipse(g,g.day+1)&&g.clock>DAY*.5?'An eclipse comes tomorrow':'')||(!g.base.built&&!g.started?'':g.raid?.day===g.day&&g.base.built?(Rm.bossNight(g.day)?Rm.bossOf(g.day).name+' ':'Raid ')+'from the '+Rm.raidText(g):g.clock>80?Pine.moon(g).name+' tonight':'');
 $('wave').hidden=!top;txt('wave',top);$('wave').style.color=g.night?Pine.moon(g).color:warn?'#ffb889':'#ffdf9e';
 for(const btn of [$('sl0'),...document.querySelectorAll('button.axe[data-seat]')]){
  const q=g.p[btn.dataset.seat??me];if(!q)continue
  const item=Pine.tools[q.tool]||Pine.tools[0]
  const rank=g.kit[q.tool]||0
  if(btn.dataset.rank!==q.tool+'/'+rank){
   btn.dataset.rank=q.tool+'/'+rank;btn.style.setProperty('--rank',(Pine.tierFor(q.tool,rank)||Pine.tiers[0]).color)
  }
  const ammo=item.ammo&&!q.sel?g.creative?'∞':String(g.r[16]||0):''
  if(btn.dataset.ammo!==ammo){btn.dataset.ammo=ammo;btn.classList.toggle('dry',ammo==='0')}
  if(btn.dataset.tool!==item.icon){
   btn.dataset.tool=item.icon;btn.querySelector('img').src=art[item.icon]
   btn.ariaLabel=(btn.id==='sl0'?'Equipment · ':'Use ')+item.name
  }
 }
 const idFor=n=>[0,1,2,3,6].includes(n)?'sl'+n:n===12?'upgrade':'build';
 for(let [id] of slots){
 let b=$(id);
 b.classList.toggle('active',id===idFor(p.sel));b.classList.toggle('p2',inUse()&&id===idFor(g.p[1].sel));
 b.classList.toggle('locked',Boolean(z&&(inHome?['sl1','sl2','sl3']:['sl1','sl2','sl3','sl6','build']).includes(id)))
 if(id==='build'&&b._inside!==inHome){b._inside=inHome;b.setAttribute('aria-label',inHome?'Furnish room':'Build structures')}
 }
 let homeIcon=$('upgrade').querySelector('img'),which=g.base.built?'house':'gear12';
 if(homeIcon.dataset.skin!==which){homeIcon.src=art[which];homeIcon.dataset.skin=which}
 let up=Pine.upgrade(g,'lvl');
 $('upgrade').querySelector('.arrow').hidden=!up||!Pine.afford(g,up)||!Pine.homeOpen(g);
 $('skills').querySelector('.arrow').hidden=!p.points;
 $('pack').querySelector('.arrow').hidden=!warn;
 actionStrip();
 let s=p.sel,u=items[s],msg='';
 const spin=Pine.canTurn(s)?'<button data-quick="rotate" title="Switch front and side" aria-label="Switch front and side">↻ '+(touch?'Rotate':'Rotate ['+keyName('rotate')+']')+' · '+(Pine.turn(p.placing)?'Side':'Front')+'</button>':'';
 if(p.dead>0)msg='Reviving in '+Math.ceil(p.dead)+'s';
 else if(s===12){
 let site=tentAt&&tentAt.i===me?tentAt:null;
 if(site)site.problem=Pine.tentSpot(g,site.x,site.y)||(Pine.d2(p,site)>206?'Move closer to the site':g.r[0]<8?'Gather '+(8-g.r[0])+' more wood':'');
 msg=site?(site.problem?'<b>'+site.problem+'</b>':'<button data-quick="place">Pitch here '+costs([8])+'</button>'):'<b>Canvas tent</b>'+costs([8])+' Tap dry ground';
 msg+=spin+'<button id="cancel">×</button>'
 }else if(s===1){
 let kind=p.fence||'log',f=Pine.fences[kind],q=gesture?.q;
 msg='<div class="fence-choices">'+['rail','log','thorn'].map((k,j)=>{
 let n=Pine.fences[k];
 return '<button class="variant '+(k===kind?'chosen':'')+'" data-kind="'+k+'" aria-label="'+n.name+'">'+icon('f_'+k)+'<span>'+['Rail','Palisade','Barbed'][j]+'</span>'+costs(n.cost)+'</button>'
 }).join('')+'<button id="cancel" aria-label="Cancel">×</button></div>';
 msg+='<div class="fence-help">'+(q&&q.tiles.length>1?q.tiles.length+' tiles  '+costs(q.cost):(f.hp+' HP · '+(kind==='thorn'?'Barbs · ':'')+'Drag to build'))+' <button data-quick="bend">'+(bend?'Corner ↳':'Straight')+'</button></div>';
 }else if(s){
 msg='<b>'+(p.movingId?'Move ':'')+u.name+'</b>'+(p.movingId?'':costs(u.cost))+'<span class="sep"></span>';
 if(s===6)msg+='Tap a structure to manage';
 else msg+=spin||(touch?'Tap to build':'Click to build');
 msg+='<button id="cancel" aria-label="Cancel"> × </button>'
 }else if(autoWalk&&(p.goal||p.chase)){
 msg='<b>'+(p.chase?'Following enemy':p.harvest!==null?'Auto-gather':'Walking')+'</b><button id="stopWalk">Stop ×</button>'
 }else if(p.z){
 const shop=Pine.host(g,p.z)
 if(shop){if(Rm.slots[shop.s]&&!Rm.workers(g,shop))msg='<button data-quick="hire">No '+Rm.trade[shop.s].toLowerCase()+' yet · Choose someone</button>'}
 else if(!Pine.usePrompt(g,p))msg=Pine.isHome(p.z)?'':Delves.objective(g,p)
 }else if(!g.night&&!pins[me]&&!g.kit[0]){
 const ready=Pine.forgePlan(g,0).ready
 msg=ready?'<button data-quick="firstaxe">Craft axe '+costs([3,2])+'</button>':(touch?'Hold the fist':'Hold '+keyName('use'))+' · Gather loose wood and stone'
 }else if(!g.night&&!pins[me]&&!g.base.built&&g.day===1&&g.clock<DAY-13){
 msg='<button data-quick="tent">Pitch tent '+costs([8])+'</button>'+(!g.kit[1]?'<button data-quick="pick">Craft pickaxe</button>':'<button data-quick="village">Village</button>')
 }else if(!g.night&&!pins[me]&&!g.kit[6]&&g.day<4&&g.base.built&&Pine.forgePlan(g,6)?.ready){
 msg='<button data-quick="bow">Craft a bow '+costs(Pine.forgePlan(g,6).cost)+'</button>'
 }else if(pins[me]){
 msg='<b>'+pins[me].title+'</b> · '+(Pine.d2(p,pins[me])<34?(pins[me].id===undefined?'At destination':'Use your tool'):Math.ceil(Pine.d2(p,pins[me])/24)+' tiles')+' <button id="stopWalk">Clear ×</button>'
 }else if(!g.started){
 msg=touch?(autoWalk?'Tap to move  ·  Tap first slot for tools':'Stick to move  ·  Tap first slot for tools'):inUse()?'<kbd>'+Keys.moves()+'</kbd> + <kbd>'+keyName('use')+'</kbd><span class="sep"></span><kbd>Arrows</kbd> + <kbd>Enter</kbd>':'<kbd>'+Keys.moves()+'</kbd> Move<span class="sep"></span><kbd>'+keyName('attack')+'</kbd> Swing<span class="sep"></span><kbd>'+keyName('use')+'</kbd> Use<span class="sep"></span><kbd>Esc</kbd> Controls'
 }else if(!g.night&&g.clock>DAY-13)msg='Night in '+Math.ceil(DAY-g.clock)+'s · '+Pine.moon(g).name;
 else if(g.base.built&&!g.night&&g.day===1&&g.placed===0&&g.clock>6&&g.clock<25)msg='Build a watchtower before nightfall';
 else if(!g.night&&g.day===1&&g.clock<6&&!g.collected)msg=touch?'Axe for trees · Pickaxe for rock':'Swing at trees and rocks with '+keyName('attack').toLowerCase();
 else if(!g.night&&p.hp<60&&g.r[3])msg=touch?'Tap berries to heal':'Press '+keyName('eat')+' to eat berries';
 if(!p.z&&p.dead<=0&&Pine.undoable(g,p)){
 if(s===1)msg=msg.replace('data-quick="bend"', 'data-quick="undo">Undo</button> <button data-quick="bend"');
 else if(!s)msg='<button data-quick="undo">Undo last build</button>';
 else msg+='<button data-quick="undo">Undo</button>'
 }
 if(roomSeat()>=0&&!g.p[roomSeat()].dead&&!s){const next=Pine.cabin.missing(g);msg='<button data-quick="furnish">'+icon('gear9')+(next?'Build a '+next[1]+costs(Pine.cabin.catalog[next[0]].cost):'Furnish')+(touch?'':' ['+keyName('build')+']')+'</button>'}
 html('tutorial',msg);
 if(s&&$('cancel'))$('cancel').onclick=()=>choose(0);
 if($('stopWalk'))$('stopWalk').onclick=()=>cancelTravel(me);
 $('tutorial').classList.toggle('fencemode',s===1&&p.dead<=0);
 if(s===1)$('tutorial').querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>chooseFence(b.dataset.kind));
 if(frameNow>lastMap+(smoothPlay||g.enemies.length>12?290:182)){
  const ready=g.base.built&&Pine.progress(g).ready
  for(const btn of document.querySelectorAll('.face:not(:disabled)'))btn.classList.toggle('canAdvance',ready)
  World.mini($('mini'),g,false,pins,me);lastMap=frameNow;if($('bigmap'))paintMap()}
 dirty=false
}

const act=(title,id,cls='')=>'<button class="action '+cls+'" data-do="'+id+'">'+title+'</button>';
const partNames=['Clockwork gear','Tempered plate','Sun core'];
const partUse=['Upgrade towers and mills. Needed for Stone Hall and later homes.','Reinforce gates and machines. Needed for Stone Hall and later homes.','Power a glacier beacon, Watch Keep or Sun Citadel.'];
function doNearby(i=me){
 let p=g.p[i],a=p&&(nearby(i)||Pine.usePrompt(g,p));
 if(!a)return toast('Step closer to a door or station');
 if(a.cmd==='folk'||a.cmd==='mate')return meet(a.who,i)
 if(a.cmd==='companion'){pins[i]=null;if(g.companion.recruited){who=lan?me:i;return civicAction('talk-0')}return seeCompanion(i)}
 if(a.cmd==='bench'){who=i;return display('insidecraft')}
 if(a.cmd==='store'){who=i;return display('stores')}
 if(a.cmd.startsWith('station'))return inspect(g.walls.find(b=>b.id===Number(a.cmd.slice(7))),i);
 gesture=null;tentAt=null;clearKeys();pins[i]=null;mouse=null;
 doIt({k:'action',cmd:a.cmd},i);save()
}
function pointAt(i,t){
 let p=g.p[i];
 let problem=Pine.tentSpot(g,t.x,t.y);
 if(!problem&&Pine.d2(p,t)>206)problem='Move closer to the site';
 tentAt={x:t.x,y:t.y,i,problem};mouse=null
}
function homeMenu(){
 if(g.base.built)display('lodge');
 else if(g.p[me].z)toast('Go outside to pitch a tent');
 else choose(12)
}
// Name a biome when someone walks into it, once they are clearly inside.
const airs=['The home woods','Open fields, flax and berries','Bare hills full of ore and stone','Thick brambles and berries','Snow, cold ore and coal','Golden maples and clay banks','Purple heath and wild flax']
let biomeNow=null,biomeNext=null,biomeSince=0
function greetBiome(t){
 const p=g?.p?.[me]||g?.p?.[0]
 if(!p||p.z||!g.started||menu)return
 const a=Pine.land.habitatAt(p.x,p.y)
 if(biomeNow===null){biomeNow=a.type;return}
 if(a.type===biomeNow){biomeNext=null;return}
 if(a.type!==biomeNext){biomeNext=a.type;biomeSince=t;return}
 if(t-biomeSince<900)return
 biomeNow=a.type;biomeNext=null;toast(a.name+'  ·  '+airs[a.type],3)
}
// A short text about this session for friends to paste into a chat. It holds no
// names, addresses or file paths, and nothing leaves the device by itself.
let frameTime=16
function reportText(){
 const p=g.p[me]||g.p[0],b=g.base,two=n=>String(n).padStart(2,'0')
 const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<120?m+' min ago':Math.round(m/60)+' h ago'}
 const where=!p?'':p.z===1||p.z===30?'inside the home':p.z?'dungeon room '+p.z:Pine.land.habitatAt(p.x,p.y).name+' ('+Math.round(p.x/24)+', '+Math.round(p.y/24)+')'
 const app=pc?'Windows app':/; wv\)/.test(navigator.userAgent)?'Android app':'Browser',engine=(/(?:Chrome|Firefox|Version)\/[\d]+/.exec(navigator.userAgent)||['unknown'])[0]
 const os=(/Windows NT [\d.]+|Android [\d.]+|Mac OS X [\d_]+|Linux/.exec(navigator.userAgent)||['unknown'])[0]
 const errors=window.PineholdErrors?.()||[]
 return ['PINEHOLD REPORT',
  'Version: '+window.PINEHOLD_VERSION+' · '+app+' · '+os+' · '+engine,
  'Screen: '+innerWidth+' x '+innerHeight+' at '+(+devicePixelRatio.toFixed(2))+' · '+Math.round(1000/frameTime)+' fps · '+(smoothPlay?'Smooth':'Auto')+' graphics',
  'Playing: '+(lan?'co-op, seat '+(me+1)+(online?'':', disconnected'):g.p.length>1?'two on one device':'solo')+' · '+seedText(g),
  'Progress: day '+g.day+(g.night?' (night)':'')+' · home level '+(b.built?b.lvl+' '+Pine.homeNames[b.lvl]:'none')+' · '+g.walls.length+' buildings · '+(g.town?.people||0)+' townsfolk',
  'Position: '+where+' · health '+Math.round(p?.hp||0)+' · '+g.enemies.length+' enemies',
  'Stores: '+g.r.map((v,i)=>v?Math.round(v)+' '+Pine.resourceNames[i]:'').filter(Boolean).join(', ')+' (limit '+Pine.capacity(g)+')',
  'Saving: '+(lan?'by the host':write('pinehold.probe','1')?'works':'blocked'),
  'Errors: '+(errors.length?'':'none'),
  ...errors.map(e=>'- '+ago(e.at)+(e.n>1?' x'+e.n:'')+(e.v!==window.PINEHOLD_VERSION?' (version '+e.v+')':'')+': '+e.text),
  '','What happened: '].join('\n')
}
async function copyText(text,area){
 try{await navigator.clipboard.writeText(text);return true}catch{}
 try{area.focus();area.select();return document.execCommand('copy')}catch{return false}
}
function placeTent(){
 if(!tentAt||tentAt.problem)return;
 let {x,y,i}=tentAt;tentAt=null;
 doIt({k:'build',x,y},i);save()
}
function paintMap(){
 const q=g.p[me]||g.p[0],p=q.z?Pine.entry(g,q.z,q):q
 World.mini($('bigmap'),g,true,pins,me,valleyChart)
 const {name}=Pine.land.habitatAt(p.x,p.y)
 const x=Math.round(p.x/24),y=Math.round(p.y/24)
 txt('mapArea',valleyChart?'Starting valley':name)
 txt('mapPos',Math.abs(x)+(x<0?' W':' E')+'  ·  '+Math.abs(y)+(y<0?' N':' S'))
 for(const k of ['here','valley'])$('panel').querySelector('[data-do=chart-'+k+']').setAttribute('aria-pressed',String((k==='valley')===valleyChart))
}
function markPlace(z){
 let t=Pine.entry(g,z);if(!t)return;
 const step=Pine.doorway(t,8);setPin(step.x,step.y,null,me,z===1?'Home':t.name)
}
// The same data drives the atlas, market and residents' requests.
let bazaarTab=0,marketId=0,speaker=0,topic=0,returnVisit=false
const localVoices=[
 ['It’s good to have a door that closes. I still listen for your steps outside.', 'How was the trail?', 'At Lost Camp I used to count the fireflies until the sun came up. Here I count the windows we’ve lit.', 'A glasshouse will grow lavender for us, even this far from the heath.'],
 ['Leave your pack by the door. Let me look at that scratch.', 'Still in one piece, I see.', 'Our first bandages were strips of a market awning. The red stripes made it hard to tell if we were winning.', 'In the sun meadows, check the trees and berry bushes for honey.'],
 ['I keep the good stuff under the counter. Just ask.', 'Find anything shiny?', 'I found a clock in a flooded cellar. It ticked for a week after I took the gears out.', 'Try the trees in the amber woods. A market stall will take two pieces of amber for two gears.'],
 ['If you hear the bell twice, get inside the gates.', 'Back from patrol?', 'We held a bridge all night once. At sunrise we saw what we’d been guarding. Three goats and a broken cart.', 'A gate seals a gap in your defenses. A festival arch just looks nice.'],
 ['Look through this lens. See the blue sparks?', 'Just in time for the next experiment.', 'The crystals from the ridge hum when I hold two together. Last night a third note came from under the floor.', 'The rocks and ore on Frostpine ridge hold quartz. Mark a deposit before you leave.'],
 ['Speak softly. There’s a deer in the reeds.', 'I know those footsteps.', 'Once I followed a fox across the valley. It led me right back to my own breakfast.', 'Try laying a wooden path across a narrow tributary. You’ll keep your footing and stay above the current.'],
 ['Mind the sawdust. It gets in everything.', 'How are those beams holding up?', 'My first cottage leaned so far east that the front door opened by itself every morning.', 'Leave room for a windmill between your fields. It can serve three plots within six tiles.'],
 ['That rattle? Perfectly normal. Probably.', 'Hear that? Running smooth again.', 'I pushed my bike halfway round Willow Lake before I remembered the spare fuel in the saddlebag.', 'Four townsfolk can run a market for a gear each dawn. More stalls need more hands.']
]
function chatMenu(){
 const j=speaker,p=g.p[who],t=g.town,task=Town.tasks[j],k=task.type,item=Town.goods[k],v=localVoices[j],finished=t.done[j]===g.day
 const art=j?'<img alt="" src="'+Cast.choose(j).icon+'">':portrait(Pine.companionAt(g),0)
 const name=Rm.names[j]
 let line=topic===1?v[2]:topic===2?v[3]:topic===3?(finished?'Thanks for the delivery. I’ll have more work for you at dawn.':task.line):g.night?'Keep your voice down. There’s movement outside.':returnVisit?v[1]:v[0]
 let out='<div class="duty parley">'+art+'<div><div class="eyebrow">'+(j?items[Pine.jobs[j].s].name:'At home')+' · Day '+g.day+'</div><h3>'+name+'</h3><p>“'+line+'”</p></div></div>'
 if(topic===3&&!finished){
  out+='<div class="goodsLine"><div><b style="color:'+item.color+'">'+item.name+' × 2</b><small>In stock · '+t.stock[k]+' &nbsp; / &nbsp; Reward · '+Pine.resources(task.reward)+' + 12 XP</small></div></div>'
  if(t.stock[k]>=2)out+=act('Hand over 2 · '+item.name,'handin-'+g.day,'primary')
  else out+=p.z?'<div class="kitNote">Go outside and open the biome atlas to mark '+item.name.toLowerCase()+'.</div>':act('Find '+item.name.toLowerCase(),'track-'+k,'primary')
 }else if(topic===3)out+='<div class="cap">✓ Request completed today</div>'
 return out+'<div class="actions">'+act('Tell me a story','say-1')+act('Any advice?','say-2')+'</div>'+act(finished?'Today’s delivery ✓':'Need a hand?','say-3',topic===3?'':'primary')+trustPanel(j)+act('See you later','close')
}
function tradeList(selling=false){
 let out='<div class="civicList">'
 for(const [k,item] of Town.goods.entries()){
  const n=g.town.stock[k],txt=selling?'2 for '+Pine.resources(item.reward):Pine.land.areas[k]+' · '+item.source
  out+='<div class="goodsLine"><i style="color:'+item.color+'"></i><div><b style="color:'+item.color+'">'+item.name+'</b><small>'+txt+'</small></div><strong>× '+n+'</strong>'+
   (selling&&n>=2?act('Sell 2','sell-'+k+'-'+g.town.sold,'primary'):act('Find','track-'+k))+'</div>'
 }
 return out+'</div>'
}
function atlasMenu(){
 const p=g.p[who]
 let out='<p class="almanac">'+(p.z?'Go outside to use the trail markers.':'You’re in '+Pine.land.habitatAt(p.x,p.y).name+'. Gather the marked resource to get the local drop.')+'</p>'
 out+=tradeList()+'<div class="actions">'+Pine.land.water.valley().map((a,i)=>act(a.name,'lake-'+i)).join('')+'</div>'
 return out+'<div class="kitNote">Bring pairs to a market stall or fill daily requests. Both survivors share these goods.</div>'+act('Town records','census')
}
function censusLink(){
 const a=Town.stats(g)
 return '<div class="actions">'+act('Townsfolk · '+a.people+' / '+a.beds,'census')+act('Biome atlas','atlas')+'</div>'
}
function censusMenu(){
 const a=Town.stats(g),t=g.town,price=Town.price(g)
 const fields=[['Townsfolk',a.people+' / '+a.beds],['Build radius',Math.floor(Pine.radius(g)/24)+' tiles'],['Decor variety',a.beauty+' / 6'],['Markets',a.markets],['New arrivals',t.arrived],['Daily upkeep',a.food+' food']]
 let out='<div class="counters">'+fields.map(([key,val])=>'<div><small>'+key+'</small><b>'+val+'</b></div>').join('')+'</div>'
 if(a.hall&&price)out+='<div class="cap">Land charter '+(t.land+1)+' / 8 '+costs(price)+'</div>'+(Pine.afford(g,price)?act('Expand radius by 6 tiles','expand-'+a.hall.id+'-'+t.land,'primary'):needs(price))
 else out+='<div class="kitNote">'+(price?'Build a town hall to purchase more land.':'All eight land charters acquired.')+'</div>'
 return out+'<h2>At dawn</h2><p>Each cottage sleeps four. Up to '+a.limit+' new '+(a.limit===1?'settler':'settlers')+' can arrive each morning for 2 food each. Add two different kinds of decor for every extra arrival slot.</p><p>Feed the town 1 food per four people to keep everyone here. Each group of four can run one market for 1 gear a day.</p>'+
  (!g.p[who].z?'<div class="actions">'+act('Build town','buildTown')+act('Decorate','buildDecor')+'</div>':'')+act('Village council','village')
}
function civicBuilding(b,i){
 if(b.s<21)return b.s===1||b.s===19||b.s===20||g.p[i].z?'':act('Move for free','movePiece-'+b.id)
 let out=''
 const a=Town.stats(g),p=g.p[i]
 if(b.s===21){
  const count=Math.max(0,Math.min(4,a.people-a.cottages.indexOf(b)*4))
  out+='<div class="cap">'+count+' / 4 beds occupied</div>'
  if(count)out+=act('Meet a neighbor','neighbor-'+b.id,'primary')
 }
 if(b.s===23)out+=Pine.reaches(g,p,b,76)?act('Trade local goods','bazaar-'+b.id,'primary'):act('Find market','locate-'+b.id)
 if(b.s>=24&&b.s<=26)out+='<div class="cap">Dawn yield · '+Town.production(g,b)+' food'+(b.s===25?' + 1 lavender':'')+'</div>'
 if(b.s===22||b.s===21)out+=act('Town records & land','census',b.s===22?'primary':'')
 return out+(p.z?'':act('Move for free','movePiece-'+b.id))
}
const neighbors=['I’d love to sit by the fountain with a book. A bench there would be perfect.','I saw the windmill from the far bank. That’s how I knew which way to walk.','My daughter planted a flower box. She checks it before she eats breakfast.','How far does the river go? One day I’ll build a boat and find out.','We used to carry everything in one pack. Now we have a whole cupboard.']
let neighbor=0,speakerName='Neighbor'
// People talk about whatever the town lacks most.
function gossip(){
 const low=Rm.needs(g).slice().sort((a,b)=>a.value-b.value)[0]
 const about={Food:'My stomach keeps better time than the clock. Could we plant another field?',Water:'I walk to the river twice a day. A well would save my knees.',Safety:'I count the towers before I go to sleep. I’d like a bigger number.',Warmth:'The nights bite. A fire pit near the cottages would help.',Beauty:'It’s a good town. It could be a pretty one, too.',Work:'I’ve got two hands and nothing to do with them.'}
 if((neighbor+topic)%2===0&&low.value<.6)return about[low.name]
 return neighbors[(neighbor+g.day+topic)%neighbors.length]
}
function civicAction(key){
 const [kind,i,n]=key.split('-').map((v,j)=>j?Number(v):v)
 if(kind==='atlas'){if(menu==='map'||menu==='vitals')who=me;return display('atlas')}
 if(kind==='census')return display('census')
 if(kind==='buildTown'||kind==='buildDecor'){buildGroup=kind==='buildTown'?3:4;return display('build')}
 if(kind==='neighbor'){neighbor=i;topic=0;return display('neighbor')}
 if(kind==='news'){topic++;return display('neighbor')}
 if(kind==='bazaar'){marketId=i;return display('bazaar')}
 if(kind==='stall'){bazaarTab=i;return display('bazaar')}
 if(kind==='talk'){
  speaker=i;topic=0;returnVisit=!!g.town.met[i]
  doIt({k:'greet',role:i,id:i?Pine.post(g,i)?.id:0},who);save();return display('dialogue')
 }
 if(kind==='say'){topic=i;return display('dialogue')}
 if(kind==='track'||kind==='lake'){
  const p=g.p[who];if(p.z)return toast('Go outside to navigate')
  if(kind==='track'){
   const node=Town.closest(g,p,i,Pine.land)
   if(!node)return toast('No source nearby. Try again farther out.')
   return setPin(node.x,node.y,node,who,Town.goods[i].name)
  }
  const lake=Pine.land.water.valley()[i]
  let best=null
  for(let j=0;j<24;j++){
   const dx=Math.cos(j*Math.PI/12),dy=Math.sin(j*Math.PI/12)
   for(let r=12;r<=200;r+=6){
    const x=lake.x+dx*r,y=lake.y+dy*r
    if(Pine.land.shore(x,y)<11)continue
    if(!best||Pine.d2(p,{x,y})<Pine.d2(p,best))best={x,y}
    break
   }
  }
  if(!best)return toast('No clear approach to this shore')
  return setPin(best.x,best.y,null,who,lake.name)
 }
 const cmd=kind==='market'?{k:kind,id:marketId,good:i,buy:n===1}:kind==='movePiece'?{k:kind,id:i}:kind==='expand'?{k:kind,id:i,expect:n}:kind==='sell'?{k:'exchange',id:marketId,good:i,expect:n}:{k:'deliver',role:speaker,id:speaker?Pine.post(g,speaker)?.id:0,day:i}
 close();doIt(cmd,who);save()
 if(lan||kind==='movePiece')return
 if(kind==='handin')topic=3
 display(kind==='sell'||kind==='market'?'bazaar':kind==='expand'?'census':'dialogue')
}

/* ---- Crew, city, journey and wardrobe ---- */
const Rm=Pine.realm
const heartRow=n=>'<span class="hearts5" aria-label="'+n+' of 5 hearts">'+[0,1,2,3,4].map(i=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</span>'
const gauge=(v,col='#9bdc7a')=>'<span class="gauge"><i style="width:'+Math.round(100*clamp(v,0,1))+'%;background:'+col+'"></i></span>'
const face=q=>'<img draggable="false" alt="" src="'+Cast.who('job' in q?{...q,...Pine.body(q,g.walls.find(b=>b.id===q.job))}:q).icon+'">'
const realmTabs=on=>'<div class="filters realmTabs">'+[['village','Council'],['crew','Crew'],['city','Town'],['journey','Journey'],['wardrobe','Wardrobe']].map(([k,n])=>'<button class="'+(k===on?'sel':'')+'" data-do="'+k+'">'+n+'</button>').join('')+'</div>'
let crewPick=0
function crewMenu(){
 const cap=Rm.crewCap(g),c=g.crew.find(c=>c.cid===crewPick)||g.crew[0]
 let out=realmTabs('crew')
 if(!c)return out+'<div class="duty">'+icon('crew')+'<div><h3>Nobody walks with you yet</h3><p>Find the lost survivor first. Later, anyone in town who gives you three hearts can join.</p></div></div>'+(Pine.companionAt(g)&&!g.p[me].z?act(autoWalk?'Walk to survivor':'Mark survivor','locateBuddy','primary'):'')
 crewPick=c.cid
 out+='<div class="crewTabs">'+g.crew.map(q=>'<button data-do="mate-'+q.cid+'" class="'+(q===c?'sel':'')+'">'+face(q)+'<span>'+q.name+'</span></button>').join('')+(g.crew.length<cap?'<span class="vacant">'+(cap-g.crew.length)+' open</span>':'')+'</div>'
 const role=Rm.roles[c.role],state=c.down>0?'Recovering · '+Math.ceil(c.down)+'s':Rm.orders[c.order]
 out+='<div class="duty mate">'+face(c)+'<div><h3>'+c.name+' · '+role.name+' · Lv '+c.lvl+'</h3><p>'+role.hint+'</p>'+
  '<div class="pairs"><span>Health</span>'+gauge(c.hp/c.max,'#ef6a5a')+'<b>'+Math.round(c.hp)+'/'+c.max+'</b><span>Next level</span>'+gauge(c.lvl>=Rm.maxLevel?1:c.xp/(c.lvl*28),'#ffcf5e')+'<b>'+(c.lvl>=Rm.maxLevel?'Max':Math.floor(c.xp)+'/'+c.lvl*28)+'</b><span>Pack</span>'+gauge(Rm.bagLoad(c)/Rm.bagSize(c),'#8fc7ff')+'<b>'+Rm.bagLoad(c)+'/'+Rm.bagSize(c)+'</b></div></div></div>'
 out+='<h2>Orders · '+state+'</h2><div class="quad">'+Object.entries(Rm.orders).map(([k,n])=>'<button class="action '+(c.order===k?'primary':'')+'" data-do="order-'+k+'" '+(c.down>0?'disabled':'')+'>'+n+'</button>').join('')+'</div>'
 if(c.who===0)out+='<h2>Role</h2><div class="quad five">'+Object.entries(Rm.roles).map(([k,r])=>'<button class="action pick '+(c.role===k?'primary':'')+'" data-do="calling-'+k+'">'+icon(r.icon)+r.name+'</button>').join('')+'</div>'
 out+='<h2>Gear</h2>'+['weapon','armor'].map(k=>{const cost=Rm.crewGear[c[k]+1];return '<div class="row">'+icon(k==='weapon'?role.icon:'armor')+'<div class="grow"><h3>'+(k==='weapon'?'Weapon':'Armor')+' · '+Pine.tiers[c[k]+1].name+'</h3><span class="muted">'+(k==='weapon'?Rm.crewHit(c)+' damage · +24% per step':'+12% health per step')+'</span>'+(cost?costs(cost):'')+'</div><button class="action '+(cost&&Pine.afford(g,cost)?'primary':'')+'" data-do="matgear-'+k+'-'+c[k]+'" '+(cost&&Pine.afford(g,cost)?'':'disabled')+'>'+(cost?'Improve':'Best')+'</button></div>'}).join('')
 return out+'<p class="muted">Companions level up by fighting, healing, building and gathering. If they fall, they return home and recover. '+(g.crew.length>=cap&&cap<5?'A better home and settlement rank make room for more.':'')+'</p>'
}
function cityMenu(){
 const a=Town.stats(g),need=Rm.needs(g),happy=Math.round(g.happy),goal=Rm.wish(g),busy=g.folk.filter(f=>f.job).length
 let out=realmTabs('city')
 if(!a.beds)return out+'<div class="duty">'+icon('gear21')+'<div><h3>No townsfolk yet</h3><p>Build a cottage. New people arrive at dawn when there is a bed and food.</p></div></div>'+(g.base.built&&!g.p[who].z?act('Build a cottage','worksite-21','primary'):'')+act('Town records','census')
 const word=happy>=75?'Thriving · +25% from every worker':happy>=40?'Content':happy>=25?'Unhappy · nobody new will come':'Miserable · people are leaving'
 out+='<div class="duty mood '+(happy>=75?'good':happy<40?'bad':'')+'">'+icon('city')+'<div class="grow"><h3>Happiness '+happy+'%'+(Math.abs(goal-happy)>2?' → '+goal+'%':'')+'</h3>'+gauge(happy/100,happy>=75?'#9bdc7a':happy<40?'#ef6a5a':'#ffcf5e')+'<p>'+word+'. '+a.people+' of '+a.beds+' beds taken. '+busy+' working.</p></div></div>'
 out+='<h2>What they need</h2><div class="needs">'+need.map(n=>'<div>'+icon(n.icon)+'<div><b>'+n.name+'</b>'+gauge(n.value,n.value>=.7?'#9bdc7a':n.value>=.4?'#ffcf5e':'#ef6a5a')+'<small>'+(n.value>=.95?'All good':n.hint)+'</small></div></div>').join('')+'</div>'
 const free=g.folk.length-busy,sites=g.walls.filter(b=>Rm.slots[b.s]&&b.hp>0)
 out+='<h2>Jobs · '+free+' free</h2>'+(free&&sites.some(b=>Rm.workers(g,b)<Rm.slots[b.s])?act('Fill jobs for me','autojobs','primary'):'')+'<div class="civicList">'+(sites.map(b=>{const n=Rm.workers(g,b),max=Rm.slots[b.s],list=g.folk.filter(f=>f.job===b.id)
  return '<div class="goodsLine">'+icon('gear'+b.s)+'<div><b>'+Pine.details(b).name+'</b><small>'+(n?list.map(f=>f.name).join(' & ')+' · '+Rm.trade[b.s]:Rm.trade[b.s]+' wanted')+'</small></div><button class="action" data-do="hire-'+b.id+'-0" aria-label="Remove worker" '+(n?'':'disabled')+'>−</button><strong>'+n+'/'+max+'</strong><button class="action primary" data-do="hire-'+b.id+'-1" aria-label="Add worker" '+(n<max&&free?'':'disabled')+'>+</button></div>'}).join('')||'<p>Farms, mills, markets, guard posts, bakeries and taverns all need hands.</p>')+'</div>'
 return out+'<p class="muted">Each worker adds half again to what a building makes. Working townsfolk also pay coins at dawn.</p>'+act('Town records','census')
}
// Pick a person for a building, or a building for a person.
let staffAt=0
const jobName=f=>{const b=f.job&&g.walls.find(b=>b.id===f.job);return b?Rm.trade[b.s]+' · '+Pine.details(b).name:'No job yet'}
function staffMenu(){
 const b=g.walls.find(b=>b.id===staffAt&&b.hp>0);if(!b)return '<p>That building is gone.</p>'
 const n=Rm.workers(g,b),max=Rm.slots[b.s],list=g.folk.slice().sort((x,y)=>(y.job===b.id)-(x.job===b.id)||!!x.job-!!y.job)
 return '<div class="cap">'+Rm.trade[b.s]+' · '+n+' of '+max+' working here</div><div class="civicList">'+list.map(f=>'<div class="goodsLine person">'+face(f)+'<div><b>'+f.name+'</b><small>'+jobName(f)+'</small></div>'+(f.job===b.id?'<button class="action" data-do="post-'+f.id+'-'+b.id+'-0">Take off</button>':'<button class="action primary" data-do="post-'+f.id+'-'+b.id+'-1">'+(n>=max?'Swap in':f.job?'Move here':'Assign')+'</button>')+'</div>').join('')+'</div>'+act('Back to building','structure')
}
function officeMenu(){
 const f=g.folk.find(f=>f.id===neighbor);if(!f)return '<p>They have moved away.</p>'
 const all=g.walls.filter(b=>Rm.slots[b.s]&&b.hp>0).sort((x,y)=>(y.id===f.job)-(x.id===f.job))
 return '<div class="duty">'+face(f)+'<div><h3>'+f.name+'</h3><p>'+jobName(f)+'</p></div></div>'+(all.length?'<div class="civicList">'+all.map(b=>{const n=Rm.workers(g,b),max=Rm.slots[b.s];return '<div class="goodsLine">'+icon('gear'+b.s)+'<div><b>'+Rm.trade[b.s]+'</b><small>'+Pine.details(b).name+' · '+n+'/'+max+' working</small></div>'+(f.job===b.id?'<button class="action" data-do="post-'+f.id+'-'+b.id+'-0">Take off</button>':'<button class="action primary" data-do="post-'+f.id+'-'+b.id+'-1">'+(n>=max?'Swap in':'Assign')+'</button>')+'</div>'}).join('')+'</div>':'<p>Nothing here needs a worker yet. Farms, mills, markets, bakeries and guard posts do.</p>')+act('Back','neighbor')
}
/* ---- Creative mode ---- */
function creativeMenu(){
 const b=g.base,home=b.built&&b.lvl<5
 return '<p>Everything is free and unlocked. Food, water and warmth never run low. Enemies cannot hurt you, but they still attack buildings.</p>'+
 '<h2>Build</h2><div class="actions">'+act('Buildings','build','primary')+(home?act('Next home · '+Pine.homeNames[b.lvl+1],'up-lvl'):'')+'</div><p class="muted recover">Pick the hammer and tap a building to move, turn, upgrade or remove it.</p>'+
 '<h2>People</h2><div class="actions">'+act('Add 4 townsfolk','cheat-people')+act('Fill every job','cheat-jobs')+'</div>'+
 '<h2>Time</h2><div class="actions">'+act(g.still?'Time stands still':'Time is running','cheat-still')+(g.night?act('Skip to morning','cheat-dawn'):act('Start night','skip'))+'</div>'+
 '<h2>Test defenses</h2><div class="actions">'+act('Send 8 enemies','cheat-foes')+act('Clear enemies','cheat-calm')+act('Start an eclipse','cheat-eclipse')+'</div>'+act('Back to town','close')
}
let roadTab=0
function journeyMenu(){
 let out=realmTabs('journey')+'<div class="filters sub">'+['Home','Legends','Milestones'].map((n,i)=>'<button class="'+(i===roadTab?'sel':'')+'" data-do="road-'+i+'">'+n+'</button>').join('')+'</div>'
 if(roadTab===0){
  if(!g.base.built)return out+'<p>Your story starts with a tent.</p>'+act('Choose a site','pitch','primary')
  const up=Pine.upgrade(g,'lvl'),next=g.base.lvl+1
  out+='<div class="ladder">'+Pine.homeNames.map((n,i)=>'<span class="'+(i<=g.base.lvl?'done':i===next?'now':'')+'">'+n+'</span>').join('')+'</div>'
  return out+(up?'<div class="duty">'+icon('home'+next)+'<div class="grow"><h3>'+Pine.homeNames[next]+'</h3>'+roadList()+costs(up)+needs(up)+'</div></div>'+storageHint(up)+act('Manage home','lodge','primary'):'<div class="cap prize">The Sun Citadel stands. The valley is yours to keep.</div>')
 }
 if(roadTab===1)return out+Rm.sagas.map(s=>{
  const {at,done,rank}=Rm.sagaState(g,s.id),t=Pine.tools[s.tool],plan=Pine.forgePlan(g,s.tool)
  let body='<div class="duty saga" style="--glow:'+s.color+'">'+icon(t.icon)+'<div class="grow"><h3 style="color:'+s.color+'">'+s.name+(rank?' · '+Pine.tierFor(s.tool,rank).name:'')+'</h3><p>'+s.line+' '+s.power+'.</p>'
  if(!done){
   const step=s.steps[at]
   body+='<ol class="steps5">'+s.steps.map((q,i)=>'<li class="'+(i<at?'done':i===at?'now':'')+'">'+(i<=at?q[0]:'?')+'</li>').join('')+'</ol>'
   if(step[2]){
    const local=(step[2].goods||[]).map(([k,n])=>'<span class="'+(g.town.stock[k]>=n?'':'danger')+'">'+Town.goods[k].name+' '+g.town.stock[k]+'/'+n+'</span>').join(' · '),ok=Pine.afford(g,step[2].give)&&(step[2].goods||[]).every(([k,n])=>g.town.stock[k]>=n)
    body+=costs(step[2].give)+(local?'<p>'+local+'</p>':'')+'<button class="action primary" data-do="saga-'+s.id+'-'+at+'" '+(ok?'':'disabled')+'>Hand over the materials</button>'
   }
  }else if(plan)body+=costs(plan.cost)+'<button class="action primary" data-do="awake-'+s.tool+'-'+(rank||0)+'" '+(plan.ready?'':'disabled')+'>'+(rank?'Awaken further':'Forge '+s.name)+'</button>'
  else body+='<p class="gold">Fully awakened · '+Pine.strike(g,g.p[who],s.tool)+' damage</p>'
  return body+'</div></div>'
 }).join('')
 return out+'<div class="needs">'+Rm.goals.map(q=>{const o=Skins.outfits.find(o=>o.need===q.id);return '<div class="'+(g.goals[q.id]?'won':'')+'">'+icon(g.goals[q.id]?'journey':'wardrobe')+'<div><b>'+q.name+'</b><small>'+(g.goals[q.id]?'Done on day '+g.goals[q.id]:q.hint)+' · '+o.name+' outfit</small></div></div>'}).join('')+'</div>'
}
const roadList=()=>'<div class="tasks road">'+Rm.homeRoad(g).map(t=>'<span class="'+(t.done?'met':'')+'">'+(t.done?'✓ ':'')+t.label+(t.need>1||!t.done?' <b>'+t.have+'/'+t.need+'</b>':'')+'</span>').join('')+'</div>'
function storageHint(cost){
 const cap=Pine.capacity(g),i=Pine.bulk.find(i=>(cost[i]||0)>cap)
 return i===undefined?'':'<div class="cap">This takes '+cost[i]+' '+Pine.resourceNames[i]+'. Your stores hold '+cap+'. Build or upgrade a storehouse.</div>'
}
let wearPose=0
function wardrobeMenu(){
 const p=g.p[who],now=p.outfit||'classic',model=Cast.player(p).skin
 let out=realmTabs('wardrobe')+personNav()+'<div class="toolRack"><div class="kitView"><button class="stage" data-do="spin" aria-label="Turn around"><canvas id="model" width="450" height="416"></canvas><span>'+Skins.find(now).name+'</span></button></div><div>'
 if(Cast.models.length>2)out+='<h2>Character</h2><div class="quad five">'+Cast.models.map(m=>'<button class="action pick '+(m===model?'primary':'')+'" data-do="model-'+m+'"><img alt="" src="'+Cast.player({skin:m,outfit:now}).icon+'">'+(SkinSheets[m].name==='Survivor'?(m==='f'?'Female':'Male'):SkinSheets[m].name)+'</button>').join('')+'</div>'
 out+='<div class="wear">'+Skins.outfits.map(o=>{const ok=!o.need||g.goals[o.need],goal=Rm.goals.find(q=>q.id===o.need);return '<button data-do="wear-'+o.id+'" class="'+(o.id===now?'sel':'')+(ok?'':' shut')+'" '+(ok?'':'disabled')+' title="'+(ok?o.name:goal.hint)+'"><img alt="" src="'+Cast.player({skin:model,outfit:o.id}).card+'"><span>'+o.name+'</span>'+(ok?'':'<small>'+goal.hint+'</small>')+'</button>'}).join('')+'</div>'
 return out+'</div></div>'
}
function trustPanel(j){
 const n=Rm.hearts(g,j),love=Town.goods[Rm.loves[j]],given=g.gifts[j]===g.day,mate=Rm.member(g,j)
 let out='<div class="trust">'+heartRow(n)+'<span>'+Rm.heartPerks[n]+(n<5?' · Next: '+Rm.heartPerks[n+1].toLowerCase():'')+'</span></div>'
 out+='<h2>Give a gift</h2>'+(given?'<div class="cap">You gave a gift today. Come back tomorrow.</div>':'<div class="gifts">'+Town.goods.map((q,k)=>'<button data-do="gift-'+k+'" '+(g.town.stock[k]>0?'':'disabled')+' style="--tint:'+q.color+'"><i></i>'+q.name+' × '+g.town.stock[k]+(n>=1&&k===Rm.loves[j]?' ♥':'')+'</button>').join('')+'</div>'+(n>=1?'':'<p class="muted">At one heart you learn what they love.</p>'))
 if(j&&!mate&&n>=3)out+=g.crew.length<Rm.crewCap(g)?act('Ask '+Rm.names[j]+' to join your crew','enlist','primary'):'<div class="cap">'+Rm.names[j]+' would join you, but your crew is full.</div>'
 if(mate)out+=act('Orders and gear','mate-'+mate.cid)
 return out
}
function realmAction(k){
 const [a,x,y,w]=k.split('-')
 if(['crew','city','journey','wardrobe'].includes(a)){if(!['crew','city','journey','wardrobe','village'].includes(menu))who=me;return display(a)}
 if(a==='mate'){crewPick=+x;return display('crew')}
 if(a==='road'){roadTab=+x;return display('journey')}
 if(a==='spin'){wearPose++;return}
 if(a==='staff'){staffAt=+x;return display('staff')}
 if(a==='offices')return display('offices')
 const at=$('panel').scrollTop,from=menu
 const cmd={order:{k:'crew',cid:crewPick,order:x},calling:{k:'crew',cid:crewPick,role:x},matgear:{k:'crew',cid:crewPick,gear:x,expect:+y},hire:{k:'job',id:+x,n:y==='1'?1:-1},autojobs:{k:'autojobs'},post:{k:'job',who:+x,id:+y,n:w==='0'?-1:1},cheat:{k:'creative',op:x},saga:{k:'saga',id:x,expect:+y},awake:{k:'forge',tool:+x,expect:+y},gift:{k:'gift',role:speaker,good:+x},enlist:{k:'enlist',role:speaker},wear:{k:'outfit',outfit:x},model:{k:'outfit',skin:x,outfit:g.p[who].outfit},suit:{k:'suit',suit:+x,expect:+y}}[a]
 if(!cmd)return
 if(lan&&g.paused)doIt({k:'pause',value:false})
 doIt(cmd,who);save()
 if(lan&&a!=='awake'&&a!=='enlist'){
  // Show the host's answer in the same menu.
  setTimeout(()=>{if(menu===from){display(from);$('panel').scrollTop=at}},260);return
 }
 if(a==='cheat'&&['foes','dawn','eclipse'].includes(x)){if(from==='creative')return close()}
 if(a==='awake'||a==='enlist')return close()
 display(from);$('panel').scrollTop=at
}

let buildGroup=0
function craftMenu(){
 let s='<div class="eyebrow">'+(g.base.built?'Camp structures':'First steps')+'</div>';
 if(!g.base.built)return s+'<div class="facade"><div class="buildingIcon">'+icon('gear12')+'</div><div class="grow"><h2>Canvas tent</h2><p>Pick dry ground, then confirm the site. Small trees and rocks under the tent will be cleared.</p>'+costs([8])+'</div></div>'+act('Choose a site','pitch','primary')+act('Keep exploring','close')+'<p class="muted recover">You can fight without a shelter. If every ranger falls, the run ends.</p>';
 const categories=[['Defenses',[1,20,2,37,38,3,36,35,39,40,7,18,5,41]],['Production',[34,10,69,4,14,11,17,68]],['Camp',[33,19,16,15,13,42]],['Town',[21,22,8,23,24,25,26,43,44,65,66,67]],['Decor',[27,28,29,30,31,32,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64]]]
 s+='<div class="filters craftTabs">'+categories.map(([name],i)=>'<button class="'+(i===buildGroup?'sel':'')+'" data-do="group-'+i+'">'+name+'</button>').join('')+'</div>'+(buildGroup>=3?'<div class="plotTip">'+(buildGroup===3?'3 × 3 plots':'1 tile each · Every new kind makes the town happier')+' · Clears trees, bushes and stone. Tap a placed item to rotate or move it.</div>':'')+'<div class="catalog">'
 for(let k of categories[buildGroup][1]){
 let u=items[k],locked=u.level>g.base.lvl&&!g.creative;
 s+='<button class="craftitem" data-do="build-'+k+'" '+(locked?'disabled':'')+'>'+icon('gear'+k)+'<div><h3>'+u.name+'</h3><div class="muted">'+u.hint+'</div>'+(locked?'Needs '+Pine.homeNames[u.level]:k===1?'<span class="gold">From 2 wood</span>':costs(u.cost))+'</div></button>'
 }
 return s+'</div><div class="actions">'+act('Manage shelter','lodge')+act('Village','village')+act('Power','power')+'</div>'+act('Back','close')
}
function stationMenu(b,i){
 let on=Pine.powered(g,b),near=g.p[i]&&Pine.reaches(g,g.p[i],b,48);
 if(b.s===10||b.s===69){const made=Pine.makes(g,b);return '<div class="cap">'+(made?'Makes '+made+' power':b.s===69?'No sunlight · Makes nothing':'Out of coal')+'</div>'+(b.s===10?fuelLine(b):'')+act('Power screen','power','primary')}
 if([7,11,17,18].includes(b.s))return '<div class="cap">'+(on?'Powered':b.s===11?'No power · Normal harvest':'No power')+' · Uses '+Pine.drawOf(b)+'</div>'+act('Power screen','power',on?'':'primary');
 if(b.s===33)return '<div class="cap">Limit · '+Pine.capacity(g)+' of each raw material</div>'+act('Open stores','stores','primary');
 if(![8,9,34].includes(b.s))return '';
 if(!near)return '<div class="cap">'+(Pine.inner.has(b.s)?'Go inside to use it.':'Stand beside this station to use it.')+'</div>';
 let buttons=b.s===8?[{name:'Treat wounds & infection',cost:b.plus||on?[0,0,0,1]:[0,0,0,2,0,0,0,1]}]:b.s===34?Pine.smelts.filter(r=>!r.plus||b.plus):Pine.recipes;
 return buttons.map((r,j)=>'<button class="action bulk primary" data-do="station-'+j+'" '+(Pine.afford(g,r.cost)?'':'disabled')+'>'+(b.s===9?'Craft ':b.s===34?'Make ':'')+r.name+costs(r.cost)+'</button>').join('')+(b.s===8?'<div class="cap">'+(on?'Powered · Treatment costs less':'No power · Treatment costs more')+'</div>'+act('Power screen','power'):'')
}
// Fuel, supply and demand for the whole camp on one page.
const span_=s=>s===Infinity?'Not burning coal now':s<90?'Coal for '+Math.round(s)+' seconds':'Coal for '+(s<180*1.5?Math.round(s/60)+' minutes':(s/(DAY+NIGHT)).toFixed(1).replace('.0','')+' days')
const fuelLine=b=>'<div class="goodsLine">'+icon('coal')+'<div><b>Hopper · '+(g.creative?'free in creative':Math.ceil(b.fuel||0)+' / '+Pine.hopper(b)+' coal')+'</b><small>'+(g.creative?'Burns nothing':'You have '+(g.r[9]||0)+' in store')+'</small></div><button class="action" data-do="volt-load-'+b.id+'" '+(!g.creative&&g.r[9]>0&&(b.fuel||0)<Pine.hopper(b)-1?'':'disabled')+'>Load 10</button></div>'
function powerMenu(){
 const q=Pine.grid(g),houses=g.walls.filter(b=>b.s===10&&b.hp>0),plants=g.walls.filter(b=>b.s===69&&b.hp>0),top=Math.max(q.make,q.need,1),pct=n=>Math.round(100*n/top)
 let out='<div class="volts"><div class="volt"><b>'+q.make+'</b><small>made</small></div><div class="volt"><b>'+q.need+'</b><small>needed</small></div><div class="volt '+(q.make<q.need?'low':'')+'"><b>'+(q.make-q.used)+'</b><small>spare</small></div></div>'+
  '<div class="voltBar" role="img" aria-label="'+q.used+' of '+q.make+' power in use"><i class="sun" style="width:'+pct(Math.min(q.sun,q.make))+'%"></i><i class="coal" style="width:'+pct(q.coal)+'%"></i><u style="left:'+pct(q.need)+'%"></u></div>'+
  '<p class="muted">'+(q.sun?'<span class="key sun"></span>Sunlight '+q.sun+' ':'')+(q.coal?'<span class="key coal"></span>Coal '+q.coal+' ':'')+(q.make<q.need?' · <b class="danger">'+(q.need-q.make)+' short. Groups at the bottom go dark first.</b>':'')+'</p>'
 if(!houses.length&&!plants.length)out+='<div class="cap">Nothing makes power yet. A powerhouse burns coal day and night. A solar plant needs no fuel but only works in daylight.</div>'
 if(houses.length)out+='<h2>Powerhouses · '+span_(Pine.fuelLeft(g))+'</h2>'+houses.map(fuelLine).join('')+(g.creative?'':act((Pine.grid(g),g.power?.feed!==false)?'✓ Refill from the stores by itself':'Refill from the stores by itself','volt-feed'))
 if(plants.length)out+='<h2>Solar plants</h2><div class="cap">'+plants.length+' built · '+(q.sun?'Making '+q.sun:g.night?'Dark until dawn':'The sun is hidden')+'</div>'
 out+='<h2>Who gets power first</h2><div class="civicList">'+q.rows.map((r,n)=>'<div class="goodsLine '+(r.on?'':'off')+'"><b class="rank">'+(n+1)+'</b><div><b>'+r.name+'</b><small>'+(r.count?!r.on?'Switched off':r.fed+' of '+r.count+' powered · uses '+r.need:'None built')+'</small></div><button class="action" aria-label="Move '+r.name+' up" data-do="volt-up-'+r.i+'" '+(n?'':'disabled')+'>▲</button><button class="action" data-do="volt-off-'+r.i+'">'+(r.on?'On':'Off')+'</button></div>').join('')+'</div>'
 return out+(g.base.built&&!g.p[who].z?'<div class="actions">'+act('Build powerhouse','worksite-10')+act('Build solar plant','worksite-69')+'</div>':'')+act('Back to camp','close')
}
function voltAction(k){
 const [,op,n]=k.split('-'),from=menu,at=$('panel').scrollTop
 if(lan&&g.paused)doIt({k:'pause',value:false})
 doIt({k:'power',op,group:+n,id:+n},who);save()
 const again=()=>{if(menu===from){display(from);$('panel').scrollTop=at}}
 lan?setTimeout(again,260):again()
}
const vitalNames=['Food','Water','Warmth','Infection'],vitalColors=['#f7b55a','#70cfef','#ff8561','#b598ff'];
function values(p){return [p.hunger,p.thirst,p.heat,p.infection]}
function temp(p){return (32+p.heat*.05).toFixed(1)+' °C'}
function vitalBar(p,j){
 let x=Math.round(values(p)[j]);
 return '<div class="surv"><span>'+vitalNames[j]+'</span><div><i style="width:'+x+'%;background:'+vitalColors[j]+'"></i></div><b>'+(j===2?temp(p):x+'%')+'</b></div>'
}
function personNav(){
 return inUse()?'<div class="actions switcher">'+[0,1].map(i=>act('Ranger '+(i+1),'who-'+i,who===i?'primary':'')).join('')+'</div>':''
}
function vitalsMenu(){
 let p=g.p[who]||g.p[me];
 return personNav()+'<div class="condition">'+portrait(p,who)+'<div class="grow"><h2>Ranger '+(who+1)+' · Lv '+p.rank+'</h2><h3>'+Math.round(p.hp)+' HP · '+p.points+' skill points</h3></div></div>'+
 '<div class="feels">'+(conditions(p).map(([k,name,n,what,cure,bad])=>'<div class="feel '+['good','','warn','bad'][bad+1]+'"><img alt="" src="'+ailments[k]+'"><div><b>'+name+(n?' · '+n:'')+'</b><p>'+what+'</p><small>'+cure+'</small></div></div>').join('')||'<div class="feel good"><img alt="" src="'+ailments.heal+'"><div><b>You feel fine</b><p>Nothing is slowing you down. Symbols appear between food and water when something does.</p></div></div>')+'</div>'+
 [0,1,2,3].map(j=>vitalBar(p,j)).join('')+'<div class="supplies">'+
 [['eat','Eat',3],['drink','Drink',7],['cure','Serum',8]].map(([k,name,j])=>'<button class="action" data-do="take-'+k+'" '+(!g.r[j]?'disabled':'')+'>'+icon(buttons[j])+name+' ×'+g.r[j]+'</button>').join('')+'</div>'+
 '<p class="muted recover">Refill water at the river or inside your shelter. A fire or powerhouse restores warmth. At 75% infection, use serum or a medical station to stop losing health.</p>'+
 '<div class="actions">'+act('Skill tree','skills')+act('Equipment','tools')+act('Rare parts','parts')+'</div>'+act('Village and residents','village',g.base.built&&Pine.progress(g).ready?'primary':'')+act('Biome atlas','atlas')
}
function skillMenu(){
 let p=g.p[who]||g.p[me],out=personNav()+'<h3>Lv '+p.rank+' · '+p.xp+' / '+p.rank*20+' XP · '+p.points+' points</h3><p class="muted">Gather, fight and open caches to earn XP. Spend one point for each skill.</p>';
 for(let [j,list] of Pine.stats.entries()){
 out+='<h2>'+list[0]+'</h2><div class="tree">';
 for(let n=1;n<=3;n++){
 let done=p.skills[j]>=n,next=p.skills[j]===n-1;
 out+='<button class="learn '+(done?'got':next?'available':'')+'" data-do="learn-'+j+'-'+(n-1)+'" '+(!next||!p.points?'disabled':'')+'><strong>'+list[n]+'</strong><span>'+list[n+3]+'</span><b>'+(done?'Learned':next?'1 point':'Locked')+'</b></button>'
 }
 out+='</div>'
 }
 return out+act('Survival','pack')
}
function fieldGuide(){
 return '<h2>Start with empty hands</h2><p>Move with the stick or '+Keys.moves()+'. Hold the fist or '+keyName('use')+' near the sparkling piles to collect wood and stone. Open the first slot or press '+keyName('tools')+'. Craft an axe for 3 wood and 2 stone, then a pickaxe for 5 wood and 2 stone. Every weapon can fight. A bow needs arrows, which you make from 3 wood and 1 stone. Aim it with the mouse, or drag from the action button on a touch screen. Use the axe on trees and the pickaxe on rocks or iron.</p>'+
 '<h2>Make a home</h2><p>Collect 8 wood, tap the tent icon, choose dry ground and confirm. A tent unlocks swords and Rare upgrades. Epic requires a cabin and a workbench. Reach Village for Legendary and Town for Mythic. Losing everyone without shelter ends the run.</p>'+
 '<h2>Companion</h2><p>Choose Find survivor on the map. Approach the turquoise diamond at Lost Camp and select Meet survivor or press '+keyName('use')+'. Invite them to stay inside your shelter. In co-op, the companion is shared and is the opposite gender to Player 1.</p>'+
 '<h2>Town life</h2><p>Build cottages for new arrivals. Buy land in the town hall. Every two different decorations let one more person arrive each dawn. Place a wooden path over water to make a crossing. The biome atlas on your map locates seven local materials. Sell pairs at the market, visit a specialist at their workplace or talk to your companion at home for a daily request.</p>'+
 '<h2>Worlds</h2><p>Pause and choose Worlds to create another forest or load a saved camp. Enter a seed to repeat a map. Travel in any direction past the starting valley. A biome usually spans 130 to 190 tiles, and all six others border your home woods. Use the Biome atlas to find distant resources and the two lakes near the start. Copper hills have more ore, bramble groves have berries and pine woods have timber. Open the map to see nearby trails and supplies. Coordinates count tiles from the start. Choose Valley for the five original places. Use Mark start or Mark home to find your way back. Camp defenses keep fighting while you explore.</p>'+
 '<h2>Expeditions</h2><p>At a door press '+keyName('use')+' or tap Enter. Use cover to avoid projectiles. Search the marked case in each surface building for extra supplies. Each has three floors. The mine and crypt have five and a side vault. Clear the guards and loot the chest, then take the stairs in the right corner. Deeper floors pay better and hit harder. On the third floor light both runes or turn both valves to go on. The boss waits at the bottom. Step away from glowing vents and expanding rings.</p>'+
 '<p>Back leads to the last floor. Exit goes straight outside. Take the boss cache to keep a team bonus. The Root charm boosts melee damage and the Ember core adds 5 arrow damage. Each bonus applies once. A building restocks two days after you open it, once nobody is inside.</p>'+
 '<h2>Materials and storage</h2><p>Coal lies in dark seams, clay beside water and flax in meadows. A smelter turns clay and coal into bricks, and iron and coal into steel. Weave fiber into cloth at a workbench. Raw materials share one limit. Raise it with home upgrades, chests indoors and storehouses. Press '+keyName('stores')+' to see everything you own.</p>'+
 '<h2>Markets</h2><p>Sell spare goods for coins and buy what you lack. Each stall handles four deals a day. Buying costs about twice what selling pays, so craft and trade with specialists first.</p>'+
 '<h2>Furnish your home</h2><p>Every home starts empty, and everything inside is yours to craft. Start with a bed, a chest and a workbench. Inside your shelter choose Furnish or press '+keyName('build')+'. Select an item and tap a tile or drag to move it. Tap the placed count to find pieces hidden behind others.</p><p>Tables, shelves, dressers, wardrobes and chests hold small things. Pick one from Tabletop and tap a spot. Whatever stands on a piece moves with it. Drag wall pieces to any height, and choose wall and floor colors in Walls. Lamps for the street, gates and garden pieces are in the build menu outside. Use R or the curved arrow to switch between the front and side views. Green means you can confirm. Store keeps a piece for free reuse. Wall pieces switch between the two rear walls. Use Done to return. Rooms grow with each home, and the Ranger Lodge adds an upstairs. Chests raise your storage limit.</p>'+
 '<h2>Build</h2><p>Open the tools icon or press '+keyName('build')+'. Drag a line of fences or switch to a corner. Tap the spike plate beside Fences to lay a floor trap for 4 wood and 2 stone. A bad tile cancels the row. Tap an existing section to upgrade the whole row or column. Undo returns the full cost for 14 seconds if nothing changed. Palisades and barbed fences upgrade to stone at lodge level 2 and iron at level 3.</p>'+
 '<h2>Building grid</h2><p>The tent and its upgrades use a 3 × 3 plot. The green marker shows the entrance. Use R or Rotate to switch between the front and side views. Open Home or tap a placed structure to turn it again. A gate in a fence line aligns itself.</p><h2>New structures</h2><p>Build a gate in a fence gap. Boardwalk tiles speed up travel. Rain barrels and winches collect materials at dawn.  Upgrade a fire pit to recover health between fights. Use the hammer to upgrade or remove a structure.</p>'+
 '<h2>Supply the camp</h2><p>Turrets, storm coils, presses, farm plots and the hospital run on power. A powerhouse makes it from coal and a solar plant from daylight. Everything in camp is connected by itself. Open Power in the build menu to load coal, see what is short and choose who gets power first. Farms and mills produce at dawn. Stand beside the workbench to craft rare parts or serum. Open the backpack to eat, drink or treat infection. The skill tree belongs to each ranger.</p>'+
 '<h2>Survive the night</h2><p>Tap the clock to preview the moon or start night early. Keep watch outside. Zombies still attack the shelter when you are indoors. Outdoor caches refill after three days. Tap the map to mark an entrance or your home.</p>'+
 '<h2>Companions</h2><p>Your first companion can fight, heal, build, scout or gather. Open Crew to give orders and gear. Anyone in town who trusts you with three hearts can join too. Talk to people daily, bring gifts and fill their requests to earn hearts.</p>'+
 '<h2>Raids</h2><p>Red arrows show which side a raid comes from. New enemies appear as nights pass. Breakers drill walls, weavers climb them, marksmen shoot over them, butchers ignore arrows and howlers speed up the rest. Every fifth night a siege boss leads them. About once a week the sun goes black at midday: solar plants stop, shades walk, and that night is an Eclipse Moon with tougher enemies and better rewards. Mix towers, traps, guard posts and people.</p>'+
 '<h2>Town life</h2><p>Townsfolk have six needs. Meet them and people work harder, pay more coins and tell their friends. Neglect them and they leave. Give them jobs under Town.</p>'+
 '<h2>The long road</h2><p>Press '+keyName('journey')+' or open Journey. Each home needs certain buildings, people and victories first. Four legendary weapons unlock one step at a time.</p>'+
 '<h2>Village and trade</h2><p>Tap your portrait or press '+keyName('village')+'. Assign each of the seven residents to their workplace. Tap a staffed building or visit a resident to trade once per day. Build the listed defenses and upgrade your home to advance from camp to fortified city.</p>'+
 '<h2>Controls</h2><p>On a computer, '+keyName('attack').toLowerCase()+' swings or shoots toward the mouse and '+keyName('use')+' uses, talks or gathers. Choose a building with '+keyName('build')+', place it with a left click and drop it with a right click. To upgrade or remove something, press '+keyName('manage')+' and click it. Every key can be changed under Pause, Controls. Player 2 on the same keyboard uses arrows, Enter, right Shift, / for food, N for nearby actions and Y for equipment.</p>'+act('Back to camp','close','primary')
}
function actionStrip(){
 let res=[];
 for(let i of inUse()?[0,1]:[me]){
 let p=g.p[i];if(!p||p.dead>0||p.sel)continue;
 let option=nearby(i);
 if(option)res.push('<button class="prompt" data-action="'+i+'">'+(inUse()?'P'+(i+1)+' · ':'')+option.label+(!touch?' ['+(inUse()&&i?'N':keyName('use'))+']':'')+'</button>')
 }
 html('nearby',res.join(''))
}
$('crewbar').onclick=e=>{const b=e.target.closest('[data-mate]');if(b){crewPick=+b.dataset.mate;who=me;display('crew')}}
$('nearby').onclick=e=>{let b=e.target.closest('[data-action]');if(b)doNearby(+b.dataset.action)};
$('tutorial').addEventListener('click',e=>{
 let a=e.target.closest('[data-quick]')?.dataset.quick;
 if(a==='furnish')furnish();
 if(a==='hire'){const b=Pine.host(g,g.p[me].z);if(b){who=me;managed={id:b.id,i:me,expect:Pine.tierOf(b)};if(g.folk.length)realmAction('staff-'+b.id);else toast('Nobody to hire yet · Build a cottage')}}
 if(a==='firstaxe'||a==='pick'){who=me;forgeKey=Number(a==='pick');display('forge')}
 if(a==='bow'){who=me;forgeKey=6;display('forge')}
 if(a==='tent')homeMenu();
 if(a==='village')showVillage();
 if(a==='roam'){roam=true;toast('Explore freely  ·  Use the tent icon to camp')}
 if(a==='rotate')doIt({k:'rotate'});
 if(a==='bend')bend=!bend;
 if(a==='place')placeTent();
 if(a==='undo')doIt({k:'undo'})
});


function needs(cost){
 if(!cost||g.creative)return '';
 let missing=cost.map((n,i)=>Math.max(0,n-(g.r[i]||0)));
 if(!missing.some(Boolean))return '';
 return '<div class="short">Need '+Pine.resources(missing)+'</div>'
}
function stash(){
 return '<div class="stash">'+[4,5,6].map((i)=>'<span>'+icon(buttons[i])+g.r[i]+' '+['gears','plates','cores'][i-4]+'</span>').join('')+'</div>'
}
function lodgePanel(){
 shownLevels={...g.base};
 let b=g.base,l=b.lvl,up=Pine.upgrade(g,'lvl'),next=up?l+1:l;
 let banner='<div class="facade"><div class="buildingIcon">'+icon('home'+next)+'</div><div class="grow"><div class="eyebrow">'+(up?'Next home  ·  Lv '+next:'Home complete')+'</div><h2>'+Pine.homeNames[next]+'</h2><div class="muted">'+Pine.homeSkills[next]+'.</div>';
 if(up)banner+='<div class="muted">+'+(l?145:140)+' HP, +2 tower slots, more storage'+(next>=2?', a larger interior'+(next===2?' and an upstairs':''):'')+'. The camp grows too.</div>'+roadList()+costs(up)+needs(up)+storageHint(up)+'<button class="action primary" data-do="up-lvl" '+(Pine.afford(g,up)&&Pine.homeOpen(g)?'':'disabled')+'>Upgrade home</button>';
 banner+='</div></div>';
 let out='<h3>Level '+l+'  ·  '+b.hp+' / '+b.max+' HP  ·  '+g.walls.filter(t=>t.s===3).length+'/'+(l*2+1)+' towers</h3>'+banner;
 out+=act('↻ Turn home to '+(Pine.turn(b.turn)?'front':'side'),'turnHome')
 if(Pine.usePrompt(g,g.p[me])?.cmd==='enter1')out=act('Enter shelter','enterhome','primary')+out;
 out+='<button class="partslink" data-do="parts">'+stash()+'<span>Find parts ›</span></button>';
 for(let [k,ico,label,detail] of [
 ['heal','hammer','Repair home','Restore up to 120 HP.'],
 ['axe','axe','Combat training  Lv '+b.axe,'Both players gain damage, speed and harvesting power.'],
 ['bow','gear3','Tower bows  Lv '+b.bow,'+8 damage and faster shots for every tower.']]){
 let c=Pine.upgrade(g,k),full=k==='heal'&&b.hp>=b.max;
 out+='<div class="row">'+icon(ico)+'<div class="grow"><h3>'+label+'</h3><span class="muted">'+detail+'</span>'+(c&&!full?costs(c):'')+'</div><button class="action '+(c&&Pine.afford(g,c)?'primary':'')+'" data-do="up-'+k+'" '+(!c||full||!Pine.afford(g,c)?'disabled':'')+'>'+(!c?'Max':full?'Full':k==='heal'?'Repair':'Upgrade')+'</button></div>'
 }
 return out+act('Back to camp','close')
}
const sources=['Pine and oak trees','Grey rocks','Orange iron veins','Red berry bushes','Workbench, scavenger, dungeons','Workbench, soldier, dungeons','Blast furnace, scientist, bosses','Rivers and rain barrels','Workbench, medic, Pine Mart, bunker','Dark coal seams near rock and mines','Orange clay banks beside water','Blue flax in meadows','Smelter · 5 clay and 1 coal','Smelter · 3 iron and 2 coal','Workbench · 5 fiber','Sell goods at a market stall','By hand · 3 wood and 1 stone make 10']
const refill=n=>{const d=Math.max(1,g.taken[n.id]+(Pine.regrow[n.k]||2)-g.day);return d===1?'tomorrow':'in '+d+' days'}
function storesPanel(){
 const cap=Pine.capacity(g),cell=i=>{
  const n=g.r[i]||0,raw=Pine.bulk.includes(i),name=Pine.resourceNames[i]
  return '<div class="store'+(raw&&n>=cap?' full':'')+'">'+icon(buttons[i])+'<div><b>'+name[0].toUpperCase()+name.slice(1)+'</b><small>'+sources[i]+'</small>'+(raw?'<i><u style="width:'+Math.min(100,100*n/cap)+'%"></u></i>':'')+'</div><strong>'+n+(raw?'<small> / '+cap+'</small>':'')+'</strong></div>'
 }
 const chests=g.home.placed.filter(a=>a.key==='100'||a.key==='035').length,barns=g.walls.filter(b=>b.s===33).length
 return '<p class="almanac">Raw materials share a limit of <b>'+cap+'</b> each. '+(chests?chests+(chests===1?' chest':' chests'):'No chests')+' · '+(barns?barns+(barns===1?' storehouse':' storehouses'):'No storehouse')+'. Loot, trades and refunds always fit.</p>'+
  '<h2>Raw materials</h2><div class="stores">'+Pine.bulk.map(cell).join('')+'</div><h2>Worked goods and parts</h2><div class="stores">'+[12,13,14,4,5,6,7,8,15,16].map(cell).join('')+'</div>'+
  '<h2>More room</h2><p>Every home upgrade raises the limit. Indoors, an oak chest adds 25 and a field chest adds 40. A storehouse adds 150, or 300 once upgraded.</p><div class="actions">'+(Pine.isHome(g.p[who].z)?act('Furnish','desk','primary'):!g.p[who].z&&g.base.built?act('Build storehouse','worksite-33','primary'):'')+act('Find rare parts','parts')+'</div>'+act('Back','close')
}
function goodsMarket(){
 const left=Pine.dealsLeft(g),near=marketId
 let out='<p class="almanac">'+icon('coin')+' <b>'+(g.r[15]||0)+' coins</b> · '+left+' of '+Pine.dailyLots(g)+' deals left today. Each extra stall adds four.</p><div class="civicList">'
 for(let i=0;i<Pine.lots.length;i++){
  const n=Pine.lots[i],sell=Pine.price(i,false),buy=Pine.price(i,true),name=Pine.resourceNames[i]
  out+='<div class="goodsLine">'+icon(buttons[i])+'<div><b>'+n+' '+name+'</b><small>You have '+(g.r[i]||0)+'</small></div>'+
   '<button class="action" data-do="market-'+i+'-0" '+(left&&g.r[i]>=n?'':'disabled')+'>Sell · '+sell+'</button><button class="action primary" data-do="market-'+i+'-1" '+(left&&(g.r[15]||0)>=buy?'':'disabled')+'>Buy · '+buy+'</button></div>'
 }
 return out+'</div>'
}
function partsPanel(){
 let out='<p>Both rangers share rare parts. Landmark caches restock after three days. Siege bosses drop all three kinds.</p>';
 for(let i=0;i<3;i++){
 let places=Pine.sites.map((s,v)=>{
 let n=Pine.nodes.find(n=>n.k==='cache'&&n.v===v);
 return !s.loot[i+4]?'':'<button class="source" data-do="find-'+v+'" '+(g.taken[n.id]?'disabled':'')+'>'+s.name+' · '+(g.taken[n.id]?refill(n):'+'+s.loot[i+4]+' ›')+'</button>'
 }).join('');
 out+='<div class="row partrow">'+icon(buttons[i+4])+'<div class="grow"><h3>'+partNames[i]+' <b>× '+g.r[i+4]+'</b></h3><span class="muted">'+partUse[i]+'</span><div class="sources">'+places+'</div></div></div>'
 }
 return out+'<p class="muted">Choose a location to '+(autoWalk?'walk there.':'mark it. Follow the gold arrow with your stick or keys.')+'</p><div class="actions">'+act('Forest map','map')+act('Home','lodge')+'</div>'
}
function structurePanel(b){
 if(!b)return '<p>That structure is gone.</p>'+act('Back','close');
 let n=Pine.nextTier(b),u=Pine.details(b),enough=n&&Pine.afford(g,n.cost),locked=n&&n.level>g.base.lvl&&!g.creative,full=b.hp===b.max,refund=Pine.refund(b);
 let out='<div class="condition">'+icon(b.s===20&&b.plus?'ironGate':b.s===19&&b.plus?'paving':b.s===2&&b.plus?Defense.traps[Pine.tierOf(b)]:b.kind?'f_'+b.kind+(b.thorns&&['stone','iron'].includes(b.kind)?'Barbs':''):('gear'+b.s))+'<div class="grow"><h3>'+b.hp+' / '+b.max+' HP</h3><div class="integrity"><div style="width:'+100*b.hp/b.max+'%"></div></div><p class="muted">'+u.hint+(b.thorns&&b.kind!=='thorn'?' · Returns 10 damage per hit':'')+'</p></div></div>';
 if(Pine.canTurn(b.s)){
  const auto=b.s===20&&g.walls.some(a=>a!==b&&(a.s===1||a.s===20)&&Pine.d2(a,b)===24)
  out+=auto?'<div class="cap">This gate follows the fence.</div>':act('↻ Turn to '+(Pine.turn(b.turn)?'front':'side'),'turnPlaced')
 }
 if(b.s!==1&&Pine.elite[b.s])out+='<div class="steps">'+[items[b.s],Pine.upgrades[b.s],...Pine.elite[b.s]].map((q,j)=>'<span class="'+(j<=Pine.tierOf(b)?'finished':j===Pine.tierOf(b)+1?'upNext':'')+'" style="--tint:'+['#e8e5d9','#6cc1ff','#d3a0ff','#ffbd45'][j]+'">'+q.name+'</span>').join('')+'</div>'
 if(b.s===38)out+='<div class="cap">'+(b.spent?'Spent · Refilled at dawn for 2 coal':'Armed')+'</div>'
 if(Rm.slots[b.s]){const n=Rm.workers(g,b),max=Rm.slots[b.s],free=g.folk.some(f=>!f.job);out+='<div class="goodsLine">'+icon('crew')+'<div><b>'+Rm.trade[b.s]+' · '+n+'/'+max+'</b><small>'+(n?g.folk.filter(f=>f.job===b.id).map(f=>f.name).join(' & '):b.s===36?'Give the post a guard so it can shoot.':b.s===33?'A storekeeper finds room for a quarter more.':'A worker adds half again to its output.')+'</small></div><button class="action" data-do="hire-'+b.id+'-0" '+(n?'':'disabled')+'>−</button><button class="action primary" data-do="hire-'+b.id+'-1" '+(n<max&&free?'':'disabled')+'>+</button></div>'+act(g.folk.length?'Choose who works here':'Nobody lives here yet · Build a cottage',g.folk.length?'staff-'+b.id:'worksite-21')}
 out+=workPanel(b,managed.i)+stationMenu(b,managed.i)+civicBuilding(b,managed.i);
 if(n){
 out+='<div class="nexttier">'+icon(b.s===20?'ironGate':b.s===19?'paving':b.s===2?Defense.traps[Pine.tierOf(b)+1]:n.kind?'f_'+n.kind+(b.thorns&&['stone','iron'].includes(n.kind)?'Barbs':''):('gear'+b.s))+'<div class="grow"><div class="eyebrow">Next upgrade</div><h2>'+n.name+'  ·  '+n.hp+' HP</h2><div class="muted">'+n.hint+'. Includes full repairs.</div>'+costs(n.cost)+(locked?'<div class="short">Requires '+Pine.homeNames[n.level]+'</div>':needs(n.cost))+'</div></div>'+
 '<button class="action primary" data-do="improve" '+(!enough||locked?'disabled':'')+'>Upgrade to '+n.name+'</button>';
 if(!locked&&b.s===1)for(let axis of ['x','y']){
 let row=Pine.upgradeRow(g,b,axis);if(!row)continue;
 managed[axis]=row.ids;
 out+='<button class="action bulk" data-do="row-'+axis+'" '+(Pine.afford(g,row.cost)?'':'disabled')+'>Upgrade '+(axis==='x'?'row':'column')+' ('+row.line.length+') '+costs(row.cost)+'</button>'
 }
 if(locked)out+=act('Home upgrades','lodge');
 else if(n.cost.slice(4,7).some((v,i)=>g.r[i+4]<v))out+=act('Find rare parts','parts')
 }else if(b.s<21||b.s>32&&b.s<42)out+='<div class="cap">Fully upgraded</div>';
 out+='<div class="actions"><button class="action" data-do="repair" '+(full||!Pine.afford(g,[2,1])?'disabled':'')+'>'+(full?'Full health':'Repair '+costs([2,1]))+'</button>'+act('Salvage','scrap','danger')+'</div>';
 if(!full)out+='<div class="muted recover">Repair restores up to 130 HP.</div>';
 return out
}
function setPin(x,y,n,i=me,title='Marker'){
 if(g.p[i].z)return toast('Go outside to navigate');
 if(n&&g.taken[n.id]){toast('This cache refills '+refill(n));return}
 close();choose(0,i);
 if(autoWalk){
  if(lan&&n&&typeof n.id==='string'&&Pine.d2(g.p[i],n)>=1550)n=null
  // Stop one tile to the side so the Survivor can face the person they found.
  if(title==='Lost survivor'){
   const dir=Pine.wet(x+17,y-17)?-1:1
   x+=dir*17;y-=dir*17
  }
  doIt({k:'go',x,y,id:n?.id},i);pins[i]=null
 }
 else{pins[i]={x:n?n.x:x,y:n?n.y:y,id:n?.id,title};toast('Marked  ·  '+title,1.6)}
}
function manageAction(mode,axis){
 if(!managed)return;
 let {id,i,expect}=managed;
 close();doIt({k:'manage',id,expect,mode,axis,ids:managed[axis]},i);save()
}


function hide(){
 binding=null; $('overlay').hidden=true;$('panel').innerHTML='';menu='';clearKeys();dirty=true
}
function close(){
 if(g.over||menu==='choose'||menu==='connecting'||menu==='disconnected')return;
 if(lan&&g.paused){doIt({k:'pause',value:false})}
 hide()
}
function display(type){
 if(desk.active)desk.close();
 if(type==='lodge'&&!g.base.built)type='build';
 if(!g.p[who]||lan)who=me;
 menu=type;clearKeys();
 if(!lan)g.p.forEach(Pine.stop);else if(online)doIt({k:'stop'});
 mouse=null;$('tooltip').hidden=true;
 if(type==='pause'){if(lan&&!g.paused)doIt({k:'pause',value:true})}
 let b=g.base,content='',title='',wide=false;
 if(type==='choose'){
 who=unchosen();title='Choose your Survivor';content=avatarMenu()
 }else if(type==='atlas'){
 title='Biome atlas';wide=true;content=atlasMenu()
 }else if(type==='crew'){
 title='Your crew';wide=true;content=crewMenu()
 }else if(type==='city'){
 title='Town life';wide=true;content=cityMenu()
 }else if(type==='journey'){
 title='The long road';wide=true;content=journeyMenu()
 }else if(type==='wardrobe'){
 title='Wardrobe';wide=true;previewTime=performance.now();content=wardrobeMenu()
 }else if(type==='census'){
 title='Town records';content=censusMenu()
 }else if(type==='dialogue'){
 title=Rm.names[speaker];content=chatMenu()
 }else if(type==='neighbor'){
 const f=g.folk.find(f=>f.id===neighbor);title=f?f.name:'Neighbor';content='<div class="duty parley">'+(f?face(f):icon('gear21'))+'<div><h3>'+(f?.job?Rm.trade[g.walls.find(b=>b.id===f.job)?.s]||'Townsfolk':'Looking for work')+'</h3><p>“'+gossip()+'”</p></div></div>'+act('What else is new?','news')+(f?act(f.job?'Change job':'Give a job','offices','primary'):'')+act('Town life','city')+act('Goodbye','close')
 }else if(type==='staff'){
 title='Who works here?';content=staffMenu()
 }else if(type==='offices'){
 title='Give a job';content=officeMenu()
 }else if(type==='creative'){
 title='Creative mode';content=creativeMenu()
 }else if(type==='power'){
 title='Power';content=powerMenu()
 }else if(type==='stores'){
 title='Supplies and storage';wide=true;content=storesPanel()
 }else if(type==='bazaar'){
 title='Market stall';wide=true;content='<div class="filters"><button class="'+(bazaarTab?'':'sel')+'" data-do="stall-0">Buy and sell</button><button class="'+(bazaarTab?'sel':'')+'" data-do="stall-1">Local finds</button></div>'+(bazaarTab?'<p class="almanac">Trade two local finds for supplies.</p>'+tradeList(true)+act('Biome atlas','atlas'):goodsMarket())
 }else if(type==='forge'){
 title=g.kit[forgeKey]?'Upgrade equipment':'Craft equipment';content=forgeMenu()
 }else if(type==='companion'){
 title=g.companion.recruited?'Your companion':'Stranded survivor';content=companionMenu()
 }else if(type==='pause'){
 title='Paused';
 content='<div class="brand" role="img" aria-label="Pinehold"></div><h3>Day '+g.day+'  ·  '+g.kills+' defeated  ·  '+(b.built?Pine.homeNames[b.lvl]:'No shelter')+'</h3><p style="margin-top:12rem">'+(lan?'Co-op paused for both players. The host’s computer saves this world every 10 seconds and when anyone leaves.':!g.started?'The day starts when you move, gather or build.':save()?'Paused. Progress saved on this device.':'Paused. Your browser has blocked local saves.')+'</p>';
 content+='<div class="actions">'+act('Save now','saveNow')+(lan?act('Keep a copy on this device','keepCopy'):'')+'</div>'
 if(g.creative)content+=act('Creative mode','creative','primary')
 if(!lan)content+='<div class="actions">'+act('Worlds  ·  '+seedText(g),'worlds','seedLink')+(g.p.length===1&&emptySlot()!==undefined?act('Town demo','townDemo','primary'):'')+'</div>';
 content+='<div class="actions">'+act('Resume','close','primary')+act('Journey','journey')+act('Wardrobe','wardrobe')+'</div><div class="actions">'+act('Village','village')+act('Crew','crew')+act('Equipment','tools')+'</div>'+act('Tap to walk  ·  '+(autoWalk?'ON':'OFF'),'tapwalk')+'<p class="muted recover">'+(autoWalk?'Tap to walk, gather or pursue. Use Stop or move manually to cancel.':'Move with a stick or the keyboard.')+'</p>'+'<div class="actions">'+act('Field guide','guide')+(touch&&!pc?'':act('Controls','controls'))+act('Co-op','coop')+'</div><div class="actions">'+act('Map','map')+act('Fullscreen','full')+act('Report a problem','report')+'</div>';
 content+=act('Graphics  ·  '+(smoothPlay?'Smooth':'Auto'),'smooth')+'<p class="muted recover">'+(smoothPlay?'Smooth draws fewer lights, sparks and reflections.':'Auto shows every effect. Tap for Smooth if battles stutter.')+'</p>'
 if(!lan&&!g.started&&g.p.length===1)content+=act('Day 6 demo','daySix')
 if(pc)content+=act('Main menu','pcmenu')
 if(!lan||!me)content+=act('Restart run','confirm','danger');
 }else if(type==='report'){
  title='Report a problem'
  content='<p>Copy this text, paste it to whoever sent you the game, and add what went wrong at the end. A screenshot helps too.</p><div class="actions">'+act('Copy report','copyReport','primary')+act('Back','pause')+'</div><textarea id="reportText" readonly rows="11" spellcheck="false" aria-label="Report"></textarea><p class="muted recover">No names, addresses or files. Nothing is sent by itself.</p>'
 }else if(type==='worlds'){
  title='Worlds';wide=true;content=worldSlots()
 }else if(type==='seed'){
  title='New forest';wide=true
  const old=slotGame(targetSlot)
  content='<div class="seedlayout"><canvas id="seedmap" width="480" height="352" aria-label="World preview"></canvas><div><label for="worldNumber">World seed</label><input inputmode="numeric" id="worldNumber" maxlength="6" autocomplete="off" value="'+Pine.rollSeed()+'">'+act('Shuffle map','reroll')+'<p id="seedInfo"></p></div></div>'+
   (old?'<p class="danger">This replaces '+seedText(old)+' on Day '+old.day+'. Your current camp stays in its own slot.</p>':'')+
   '<div class="actions">'+act('Back','worlds')+act(old?'Replace world':'Start world','makeWorld',old?'danger':'primary')+'</div>'
 }else if(type==='townDemo'){
  title='Visit Willowbank'
  content='<div class="condition">'+icon('gear22')+'<div class="grow"><h2>Day 2 · Riverside village</h2><p>Walk around a town with people at work and a scout at your side. Sell goods at the striped stall, talk to the lumberjack or visit your companion inside the cabin.</p></div></div><p>This starts a playable village in empty slot '+(emptySlot()+1)+'. Your current world stays in slot '+(slot+1)+'. Return to it from Pause → Worlds.</p>'+act('Start town demo','openTour','primary')+act('Back','pause')
 }else if(type==='daySix'){
  title='Day 6 camp'
  content='<div class="condition">'+icon('f_iron')+'<div class="grow"><h2>Harvest Moon · 17:15</h2><p>Start a new run with two towers and a complete perimeter of barbed stone and iron walls.</p></div></div><p>This is a recreation from the camp photo. It includes the visible resources. Your original save stays in the previous app.</p>'+act('Start Day 6','daySixStart','primary')+act('Back','pause')
 }else if(type==='insidecraft'){
 title='Cabin workbench'
 content=act('Furnish room','desk','primary')+'<h2>Craft supplies</h2>'+Pine.recipes.map((r,j)=>'<button class="action bulk" data-do="indoor-'+j+'" '+(Pine.afford(g,r.cost)?'':'disabled')+'>'+r.name+costs(r.cost)+'</button>').join('')
 }else if(type==='village'){
 title=Pine.ranks[g.village.rank]+' council';content=townMenu()
 }else if(type==='job'){
 title=Rm.names[focusJob]+' · '+Pine.looks[focusJob];content=jobMenu(focusJob)
 }else if(type==='tools'){
 pick=0;tab=0;previewTime=performance.now();title='Survivor equipment';content=toolMenu()
 }else if(type==='looks'){
 title=tab===0?'Residents':tab===3?'Wildlife':'Bestiary';content=gallery()
 }else if(type==='confirm'){
 title='Start over?';content='<p>Your current camp and supplies will be lost. The same map restarts on Day 1.</p>'+act('Keep camp','close','primary')+act('Start over','new','danger')
 }else if(type==='lost'){
 const best=Math.max(g.day-1,Number(read('pinehold.best')||0));write('pinehold.best',String(best));
 title='Rangers fallen';
 content='<h3>You survived '+(g.day-1)+' night'+(g.day===2?'':'s')+'. Best on this device: '+best+'</h3><p style="margin-top:12rem">'+g.kills+' shadows defeated · '+g.collected+' resources gathered · '+g.placed+' structures built</p><p>Place towers on opposite sides of the lodge. Build walls in front to keep them firing longer.</p>';
 content+=!lan||me===0?act('Try again','new','primary'):'<p>Waiting for the host to restart.</p>'
 }else if(type==='skip'){
 let m=Pine.moon(g);
 title=m.name;
 content='<div class="condition">'+icon(m.eclipse?'eclipse':'moon'+(g.day-1)%5)+'<div class="grow"><h2>Night '+g.day+'</h2><p>'+m.info+'</p></div></div>'+(Rm.bossNight(g.day)?'<div class="cap prize">Siege night · '+Rm.bossOf(g.day).name+' leads the raid</div>':'')+(g.raid?.day===g.day?'<p>Expect them from the '+Rm.raidText(g)+'.</p>':'<p>You learn the direction shortly before dusk. A watch bell tells you at sunrise.</p>')+'<p>'+(b.built?b.hp+' / '+b.max+' shelter HP · '+g.walls.length+' structures':'No shelter. If every ranger falls, this run ends.')+'</p>'+(g.night?act('Back to the fight','close','primary'):act('Start night','night','primary')+act('Keep gathering','close'))
 }else if(type==='build'){
 title='Build';wide=true;content=craftMenu()
 }else if(type==='pack'){
 title='How you are doing';content=vitalsMenu()+(g.lastYield?.some(Boolean)?'<h2>Last harvest</h2>'+costs(g.lastYield):'')+[12,13].map(j=>g.relics[j]?'<div class="cap prize">'+icon(j===12?'charm':'ember')+Delves.relic(j)+'</div>':'').join('')
 }else if(type==='skills'){
 title='Skill tree';wide=true;content=skillMenu()
 }else if(type==='parts'){
 title='Rare parts';wide=true;content=partsPanel()
 }else if(type==='structure'){
 let w=g.walls.find(w=>w.id===managed?.id);
 title=w?Pine.details(w).name:'Camp defenses';content=structurePanel(w)
 }else if(type==='scrap'){
 let w=g.walls.find(w=>w.id===managed?.id);
 title='Salvage '+(w?Pine.details(w).name:'structure')+'?';
 if(!w)content=act('Back to camp','close');
 else{
 let a=Pine.refund(w);
 content='<p>This removes the structure. The refund depends on its current health.</p><h2>You recover</h2>'+(a.some(Boolean)?costs(a):'No materials')+act('Keep structure','structure','primary')+act('Salvage now','salvage','danger')
 }
 }else if(type==='lodge'){
 wide=true;title=Pine.homeNames[b.lvl];content=lodgePanel()
 }else if(type==='map'){
 valleyChart=false;title='Forest map  ·  '+seedText(g);wide=true;
 content='<div class="mapLayout"><div><div class="mapHead"><div><b id="mapArea"></b><span id="mapPos"></span></div><div class="mapTabs"><button data-do="chart-here">Nearby</button><button data-do="chart-valley">Valley</button></div></div><canvas id="bigmap" width="480" height="352" aria-label="Forest map"></canvas><p>'+(g.p[me].z?'Go outside to mark a location.':autoWalk?'Tap a location to travel. Gold chests refill after three days.':'Tap a location to mark it. Gold chests refill after three days.')+'</p></div><div class="destinations">'+act('Biome atlas','atlas','primary')+(!g.companion.recruited?act('Find survivor','locateBuddy','compass'):'')+Pine.places.map(t=>'<button class="source" style="color:'+t.tone+'" data-do="dest-'+t.z+'">'+t.name+(g.relics[t.z+6]&&t.z>=6?' ✓':'')+'</button>').join('')+(b.built?act(autoWalk?'Walk home':'Mark home','home','primary'):act(autoWalk?'Walk to start':'Mark start','origin','primary'))+act('Rare parts','parts')+'</div></div>'
 }else if(type==='guide'){
 title='Field guide';wide=true;content=fieldGuide()
 }else if(type==='controls'){
 title='Controls';wide=true;content=controlsMenu()
 }else if(type==='coop'){
 title='Play together';
 if(!lan)content='<h3>Same screen</h3><p>You share supplies, buildings and a lodge. Stand beside a fallen teammate to revive them faster.</p><h2>Ranger 1</h2><p>'+Keys.moves()+' to move, '+keyName('attack').toLowerCase()+' to fight, '+keyName('use')+' to gather and use things. Change these under Controls.</p><h2>Ranger 2</h2><p>Arrow keys to move, Enter to gather or fight, right Shift to dash and / to heal. Use comma and period to change tools.</p><p>Touch players use the controls on their own side. Landscape works best.</p>'+act(inUse()?'Switch to solo':'Add player 2','toggle','primary')+
 (pc?'<h2>Two computers</h2><p>Host this world and send your friend the invite, or join theirs. If you hosted this world before, you carry on where the two of you stopped. You need to be on the same network, such as Wi-Fi or a Radmin VPN room.</p><div class="actions">'+act('Host this world','pchost','primary')+act('Join a friend','pcjoin')+'</div>':'<h2>Two devices</h2><p>Start the Windows app on a computer to host a game over Wi-Fi or a VPN.</p>');
 else content='<h3>Two computers  ·  Ranger '+(me+1)+'</h3><p>'+g.p.length+' of 2 rangers connected. You each have a full screen and share one camp.</p>'+(me===0?'<h2>Invite your teammate</h2><p>Send this link to your friend. They paste it under Join a friend in Pinehold, or open it in a browser.</p>'+(invites.length?'<div class="cap">Network · '+invites[inviteIndex].name.replace(/[<>&]/g,'')+'</div>':'')+'<img id="qr" alt="Wi-Fi game invitation"><p><code id="address"></code></p>'+(invites.length>1?act('Next network ('+(inviteIndex+1)+' of '+invites.length+')','adapter'):'')+act('Copy invite','copy','primary'):'<p>You joined the host’s game. You will find your keys under Pause, Controls.</p>')+act('Back to game','close')
 }else if(type==='connecting'||type==='disconnected'){
 title=type==='connecting'?'Joining camp...':'Connection lost';
 content='<p>'+(type==='connecting'?'Waiting for the LAN host.':'The host may have closed the game. Check that both computers are on the same network or Radmin room.')+'</p>'+act('Reconnect','reload','primary')+(pc?act('Main menu','pcmenu'):'')
 }
 if(lan&&!g.paused&&!['lost','connecting','disconnected','looks'].includes(type))content+='<div class="cap">Live game · Time is running</div>';
 $('panel').innerHTML=(!g.over&&!['connecting','disconnected','choose'].includes(type)?'<button class="close" data-do="close" aria-label="Close">×</button>':'')+'<h1>'+title+'</h1>'+content;
 if(type==='report')$('reportText').value=reportText();$('panel').classList.toggle('buildPanel',type==='build');$('panel').classList.toggle('ledger',type==='atlas'||type==='bazaar'||type==='stores');$('panel').classList.toggle('chooser',type==='choose');$('panel').classList.toggle('smithy',type==='forge');
 $('panel').classList.toggle('councilPanel',type==='village'||type==='tools');$('panel').classList.toggle('mapPanel',type==='map');$('panel').classList.toggle('castPanel',type==='looks');$('panel').classList.toggle('wide',wide);$('overlay').hidden=false;$('panel').scrollTop=0;
 if($('worldNumber')){
  $('worldNumber').oninput=e=>{e.target.value=e.target.value.replace(/[^0-9]/g,'');previewSeed()}
  previewSeed()
 }
 if($('address')){
 $('address').textContent=invite;
 if(invites[inviteIndex])$('qr').src=invites[inviteIndex].src
 }
 if($('bigmap')){
 paintMap();
 $('bigmap').onclick=e=>{
 const map=$('bigmap'),r=map.getBoundingClientRect()
 let x=map.center.x+((e.clientX-r.x)/r.width*2-1)*Pine.X,y=map.center.y+((e.clientY-r.y)/r.height*2-1)*Pine.Y
 const visitor=Pine.companionAt(g)
 if(visitor&&!visitor.z&&Math.hypot(x-visitor.x,y-visitor.y)<32)return setPin(visitor.x,visitor.y,null,me,'Lost survivor')
 const outpost=map.outposts.find(t=>Math.hypot(x-t.x,y-t.y)<56)
 if(outpost){const n=Pine.land.lookup(outpost.id);if(n)return setPin(n.x,n.y,n,me,outpost.name)}
 let door=Pine.doors(g).find(t=>Math.hypot(t.x-x,t.y-y)<58);if(door)return markPlace(door.z);
 let cache=Pine.nodes.find(n=>n.k==='cache'&&Math.hypot(n.x-x,n.y-y)<66);
 setPin(x,y,cache,me,cache?cache.name||Pine.sites[cache.v]?.name||'Cache':'Waypoint')
 }
 }
}
// A touch released over the canvas can generate a second synthetic click
// at the same location after the inspect panel appears.
let blockFieldClick=false
field.addEventListener('pointerup',()=>{blockFieldClick=!!menu})
document.addEventListener('pointerdown',()=>{blockFieldClick=false},true)
$('overlay').onclick=async e=>{
 if(blockFieldClick&&e.detail){blockFieldClick=false;return}
 if(e.target===$('overlay')){close();return}
 let b=e.target.closest('button');if(!b||!b.dataset.do)return;
 let k=b.dataset.do;
 if(menu==='choose'){
  if(/^mode-[01]$/.test(k)){creativeStart=k==='mode-1';return display('choose')}
  if(!/^avatar-[01]$/.test(k))return
  doIt({k:'avatar',avatar:+k.slice(-1),...(creativeStart&&who===0?{creative:true}:{})},who);creativeStart=false;save()
  if(!lan){hide();who=me}
  return
 }
 if(k==='close')close();
 else if(/^(atlas|census|buildTown|buildDecor|neighbor|news|bazaar|talk|say|track|lake|movePiece|expand|sell|handin|market|stall)(-|$)/.test(k))civicAction(k)
 else if(/^(crew|city|journey|wardrobe|mate|order|calling|matgear|hire|autojobs|road|saga|awake|spin|wear|model|gift|enlist|suit|staff|offices|post|cheat)(-|$)/.test(k))realmAction(k)
 else if(k==='pcmenu'||k==='pcjoin'){save();location.href=k==='pcjoin'?'/menu#join':'/menu'}
 else if(k==='pchost'){
  g.uid=g.uid||Math.random().toString(36).slice(2,12);save();b.disabled=true
  fetch('/open',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:'world',world:{...g,ev:[],paused:false}})}).then(r=>r.json()).then(o=>{if(!o.url)throw Error(o.error);location.href=o.url;location.reload()}).catch(e=>{b.disabled=false;toast(e.message||'Could not start hosting',4)})
 }
 else if(k==='companion')g.companion.recruited?realmAction('crew'):seeCompanion(who)
 else if(k==='locateBuddy'){
  const q=Pine.companionAt(g)
  if(!q||q.z)return toast('Survivor unavailable')
  setPin(q.x,q.y,null,menu==='map'?me:who,'Lost survivor')
 }
 else if(k==='invite'){
  close();pins[who]=null;doIt({k:'invite'},who);save()
 }
 else if(k.startsWith('forge-')){
  forgeKey=+k.slice(6);display('forge')
 }
 else if(k==='fletch'){doIt({k:'fletch'},who);if(lan)hide();else{save();display('forge')}}
 else if(k.startsWith('volt-'))voltAction(k)
 else if(k.startsWith('make-tool-')){
  const [tool,expect]=k.slice(10).split('-').map(Number)
  close();tentAt=null;doIt({k:'forge',tool,expect},who);save()
 }
 else if(k==='turnHome'||k==='turnPlaced'){
  const home=k==='turnHome',id=home?'home':managed?.id
  if(id===undefined)return
  const seat=home?me:managed.i
  close();doIt({k:'rotate',id},seat);save()
 }
 else if(k==='worlds'&&!lan)display('worlds')
 else if(k.startsWith('slot-')&&!lan){targetSlot=+k.slice(5);display('seed')}
 else if(k.startsWith('load-')&&!lan)changeWorld(+k.slice(5))
 else if(k==='reroll'){$('worldNumber').value=Pine.rollSeed();previewSeed()}
 else if(k==='makeWorld'&&menu==='seed')changeWorld(targetSlot,+$('worldNumber').value)
 else if(k==='openTour'&&menu==='townDemo'&&!lan&&emptySlot()!==undefined)changeWorld(emptySlot(),'tour')
 else if(k==='daySixStart'){
  if(lan||g.started||g.p.length!==1||menu!=='daySix')return
  const avatar=g.p[0].avatar;g=Pine.daySix();g.p[0].avatar=avatar;pins=[null,null];gesture=null;lastFx=0;oldCount=0
  World.reset(2);hide();save()
 }
 else if(k==='desk')furnish(who);
 else if(k.startsWith('indoor-')){doIt({k:'indoorCraft',recipe:+k.slice(7)},who);close();save()}

 else if(k==='looks')showLooks(menu==='looks'?who:me);
 else if(k.startsWith('seat-'))showLooks(+k.slice(5));
 else if(k.startsWith('tab-')){
  let index=+k.slice(4),current=g.p[who].look;
  showLooks(who,index===0?current:families[index][1][0])
 }
 else if(k.startsWith('pick-'))showLooks(who,+k.slice(5));
 else if(k==='pose')previewTime=performance.now()-(tab===3?1150:4300);
 else if(k==='tools')showTools(menu==='looks'||menu==='forge'?who:me)
 else if(k==='village')showVillage(menu==='pause'||menu==='build'?me:who)
 else if(k==='backpack'){
  doIt({k:'backpack',shown:!g.p[who].packShown},who);save()
  if(lan)close();else display('tools')
 }
 else if(k.startsWith('equip-'))equip(who,+k.slice(6))
 else if(/^(job|assign|release|trade|promote|visit|locate|worksite)-/.test(k))councilAction(k)
 else if(k==='controls'){binding=null;bindNote='';display('controls')}
 else if(k==='bindReset'){binding=null;Keys.reset();tagKeys();bindNote='All keys are back to default.';redrawBinds()}
 else if(k.startsWith('bind-')){const [,id,n]=k.split('-');binding={id,slot:+n};redrawBinds()}
 else if(k.startsWith('unbind-')){const id=k.slice(7);Keys.set(id,0,'');Keys.set(id,1,'');binding=null;bindNote=Keys.list.find(a=>a.id===id).name+' has no key.';tagKeys();redrawBinds()}
 else if(k==='smooth'){
  smoothPlay=!smoothPlay;World.smooth(smoothPlay);write('pinehold.smooth',smoothPlay?'yes':'no');display('pause')
 }
 else if(k==='tapwalk'){
 autoWalk=!autoWalk;write('pinehold.iso.tap',autoWalk?'yes':'no');pins=[null,null];display('pause')
 }else if(k==='improve'||k==='repair'||k==='salvage')manageAction(k);
 else if(k.startsWith('row-'))manageAction('row',k.slice(4));
 else if(k.startsWith('find-')){
 let v=Number(k.slice(5)),n=Pine.nodes.find(n=>n.k==='cache'&&n.v===v);
 if(n)setPin(n.x,n.y,n,me,Pine.sites[v].name)
 }
 else if(k==='new'){
 if(lan){doIt({k:'reset'});hide();return}
 pins=[null,null];roam=false;tentAt=null;let count=g.p.length;g=Pine.start(g.worldSeed);Pine.team(g,count);World.reset();lastFx=g.seq;oldCount=0;save();hide()
 }else if(k==='night'){close();doIt({k:'skip'})}
 else if(k==='toggle'){Pine.team(g,inUse()?1:2);close();save()}
 else if(k==='chart-here'||k==='chart-valley'){valleyChart=k==='chart-valley';paintMap()}
 else if(k==='origin')setPin(0,44,null,me,'Starting valley')
 else if(k==='home')markPlace(1);
 else if(k==='pitch'){close();homeMenu()}
 else if(k==='enterhome'){close();doNearby()}
 else if(k.startsWith('dest-'))markPlace(+k.slice(5));
 else if(k.startsWith('who-')){who=+k.slice(4);display(menu)}
 else if(k.startsWith('group-')){buildGroup=+k.slice(6);display('build')}
 else if(k.startsWith('build-')){close();choose(+k.slice(6))}
 else if(k.startsWith('take-')){doIt({k:k.slice(5)},who);if(lan)hide();else{display('pack');save()}}
 else if(k.startsWith('learn-')){
 let [,j,n]=k.split('-');doIt({k:'skill',branch:+j,expect:+n},who);if(lan)hide();else{display('skills');save()}
 }
 else if(k.startsWith('station-')){let {id,i}=managed;close();doIt({k:'station',id,recipe:+k.slice(8)},i);save()}
 else if(k==='full')fullscreen();
 else if(k.startsWith('up-')){
 let key=k.slice(3),pos=$('panel').scrollTop;
 if(lan&&g.paused)doIt({k:'pause',value:false});
 doIt({k:'upgrade',key,expect:shownLevels[key]});
 if(lan)hide();else{display('lodge');$('panel').scrollTop=pos;save()}
 }else if(k==='reload')location.reload();
 else if(k==='saveNow'){if(lan)send({k:'save'});else toast(save()?'World saved · Day '+g.day:'Your browser has blocked local saves')}
 else if(k==='keepCopy'){
  // The host sends the complete world, including places far from the camp.
  const n=[0,1,2].find(i=>!read(slotKey(i))||read(slotKey(i))==='null')
  if(n===undefined)return toast('All three solo slots are full')
  b.disabled=true
  try{
   const world=await fetch('/world?key='+token).then(r=>{if(!r.ok)throw Error();return r.json()})
   if(!world?.base||!write(slotKey(n),JSON.stringify(world)))throw Error()
   toast('Copy saved in solo slot '+(n+1)+' · Day '+world.day,3)
  }catch{toast('Could not save a copy');b.disabled=false}
 }
 else if(k==='adapter'){inviteIndex=(inviteIndex+1)%invites.length;invite=invites[inviteIndex].url;display('coop')}
 else if(k==='copyReport'){const area=$('reportText');b.textContent=await copyText(area.value,area)?'Copied. Paste it in your chat':'Hold the text to copy it'}
 else if(k==='copy'){
 try{await navigator.clipboard.writeText(invite);b.textContent='Invite copied'}catch{let sel=window.getSelection(),r=document.createRange();r.selectNodeContents($('address'));sel.removeAllRanges();sel.addRange(r);b.textContent='Select and copy the address'}
 }else display(k)
};
function blur(){
 clearKeys();if(lan&&online)doIt({k:'stop'});if(!lan&&g.started&&!g.over&&!menu)display('pause');if(lan)send();save()
}
window.addEventListener('resize',()=>{dirty=true});
window.addEventListener('blur',blur);
 window.addEventListener('resize',()=>{clearKeys();if(lan&&online)doIt({k:'stop'});else g.p.forEach(Pine.stop)});
 window.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId)gesture=null});
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});
window.addEventListener('pagehide',save);
function animate(t){
 if(!menu&&unchosen()>=0)display('choose')
 if(menu==='choose')paintChoices(t)
 frameNow=t;if(menu==='looks'||menu==='tools'||menu==='wardrobe')paintPreview(t);
 if(t>timer&&t-timer<1000)frameTime+=(t-timer-frameTime)*.04;
 let dt=clamp((t-timer)*.001,0,.08);timer=t;flash=Math.max(0,flash-dt*3);
 if(!lan&&!menu&&!desk.active){
 let values=inputs(),n=Math.max(1,Math.ceil(dt*60));
 // A slow frame runs several steps. A click belongs to the first one only.
 for(let j=0;j<n;j++){Pine.tick(g,values,dt/n);if(!j)for(const v of values)delete v.tap}
 taps.fill(false);strikes.fill(false)
 }else if(lan)send();
 effects();
 if(g.news&&!menu){toast(g.news,8);g.news=''}
 if(g.over&&menu!=='lost'){save();display('lost')}
 if(!menu&&!g.night&&g.started&&(bird-=dt)<0){
 bird=5+Math.random()*11;tone(1370,2110,.16,.011);tone(1610,1170,.18,.012,'sine',.16)
 }
 if(t-lastSave>4500){lastSave=t;save()}
 if(toastTill<t&&$('toast').firstChild)$('toast').replaceChildren();
 desk.sync();
 if(!menu||lan||dirty){
 greetBiome(t);World.render(displayFrame(t),me,lan,dt,mouse,remove,flash,{ed:desk.active,preview:gesture?.q?gesture:null,cursor:gesture?.cursor||tentAt,pins,aims:aims()});
 hud()
 }
 requestAnimationFrame(animate)
}
window.PineholdBack=()=>{if(desk.active){desk.key('Escape');return false}if(!menu)display('pause');else if(menu==='pause'||menu==='lost')return true;else close();return false};
 window.PineholdPause=blur;
 if(lan){display('connecting');connect()}
World.render(g,me,lan,0,null,false,0);hud();World.mini($('mini'),g,false,pins,me);
$('load').hidden=true;
if(!lan&&unchosen()>=0)display('choose');else if(!lan&&g.started)display('pause');
requestAnimationFrame(animate)
})().catch(error=>{
 console.error(error);
 let loading=document.getElementById('load');loading.hidden=false;
 loading.textContent='Could not load Pinehold. Reopen the game in a recent browser or Android WebView.'
});
