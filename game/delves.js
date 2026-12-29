/* One persistent floor record per visit. Both seats interact with the same
   seals, hazard clock and caches. State only refreshes when the entire party
   is out of that dungeon at dawn, two days after it was opened. */
const Delves=(()=>{
// Fixed points are written for a 304 x 168 room. S enlarges every floor.
const S=1.5,bounds={x0:-152*S,x1:152*S,y0:-78*S,y1:90*S}
// Floor IDs in walking order. IDs never change, so new floors use new numbers.
const chains={2:[2,14,15],3:[3,16,17],4:[4,18,19],5:[5,20,21],6:[6,22,8,24,12],7:[7,23,9,25,13]}
const home={},order={}
for(const [k,list] of Object.entries(chains))list.forEach((z,i)=>{home[z]=+k;order[z]=i})
Object.assign(home,{10:6,11:7});Object.assign(order,{10:3,11:3})
const family=z=>home[z]??z
const depth=z=>(order[z]??0)+1
const floors=z=>chains[family(z)]?.length||1
const next=z=>chains[family(z)]?.[order[z]+1]
const prev=z=>z===10?8:z===11?9:chains[family(z)]?.[order[z]-1]
const vault=z=>z===8?10:11
const isVault=z=>z===10||z===11,isBoss=z=>z===12||z===13,isSeal=z=>z===8||z===9
const crypt=z=>family(z)===6
const names=['','','Hill Hospital','Pine Mart','Military Outpost','Bunker 09',
 'Root Crypt · Atrium','Ember Mine · Pithead','Hall of Roots','Smelting Hall',
 'Offering Vault','Paymaster’s Vault','Thorn Sanctum','The Crucible',
 'Hospital · Upper Ward','Hospital · Sealed Lab','Mart · Stockroom','Mart · Cold Cellar',
 'Outpost · Barracks','Outpost · Command Post','Bunker · Generator Hall','Bunker · Deep Archive',
 'Bone Gallery','Cart Tunnels','Drowned Cloister','Magma Works']
const bonus=['','','Search medicine case','Search stockroom','Open armoury','Recover battery']
const supplies=[[],[],[0,0,0,0,0,0,0,2,2],[1,0,0,6,0,0,0,3],[0,0,4,0,0,2],[0,0,0,0,2,0,1]]
const boss=z=>z===12?'Thorn King':'Iron Warden'
const relic=z=>z===12?'Root charm · +4 melee damage':'Ember core · +5 arrow damage'
const sigils=[[-119*S,32*S],[119*S,32*S]]
// Deeper floors pay better. Index: wood stone iron food gear plate core flask
// serum coal clay fiber brick steel cloth coin.
const rich={
 14:[0,0,2,3,0,0,0,2,1,0,0,0,0,0,3,10],15:[0,0,3,2,1,0,0,2,3,0,0,0,0,1,3,25],
 16:[10,0,0,10,0,0,0,3,0,0,0,8,0,0,2,10],17:[0,0,3,14,1,0,0,2,1,0,0,0,0,0,4,28],
 18:[0,6,10,2,1,1,0,1,0,4,0,0,0,2,1,14],19:[0,6,10,0,1,2,0,1,1,0,0,0,0,4,0,40],
 20:[0,6,6,0,1,1,0,1,0,8,0,0,5,1,0,14],21:[0,0,8,0,2,1,1,2,1,6,0,0,4,2,0,30],
 22:[0,10,4,2,1,1,0,1,1,4,6,0,5,0,2,18],23:[0,12,10,0,1,1,0,1,0,10,0,0,5,2,0,18],
 8:[12,18,8,4,2,2,1,3,1,6,0,0,5,1,1,20],9:[12,18,12,2,2,3,1,3,0,10,0,0,5,2,0,20],
 24:[0,14,8,5,2,3,1,2,2,6,8,0,10,3,4,40],25:[0,16,14,0,2,3,1,2,1,14,0,0,10,6,0,40],
 10:[8,7,4,7,3,3,1,5,3,0,0,0,4,2,3,40],11:[8,7,8,3,3,3,1,5,2,8,0,0,4,4,0,40],
 12:[21,24,15,5,4,4,3,4,3,8,0,0,10,5,5,80],13:[21,24,20,2,4,5,3,4,2,16,0,0,10,8,2,80]
}
const cache=(z,first)=>rich[z]||first
function plan(seed,z,day,rnd){
 const r=rnd((Math.imul(seed||6737,0x85ebca6b)^Math.imul(z,742951)^Math.imul(day,13313))>>>0)
 const orientation=r()<.5?1:-1,layout=Math.floor(r()*4)
 let blocks=[],hazards=[]
 const block=(x,y,tall)=>blocks.push({x:x*S,y:y*S,w:tall?12:25,h:tall?25:12,turn:tall?1:0})
 for(const dir of [-1,1]){
  const tall=layout===0||layout===1&&dir===orientation
  const x=dir*(tall?64:68),y=layout===2?-12:dir*orientation*15-8
  block(x,y,tall)
  // An outer pair near the entrance breaks up the longer sight lines.
  if(layout===3)block(dir*30,34,false)
  else block(dir*62,54,layout===1)
 }
 if(depth(z)>1)block(orientation*(layout===3?0:16),layout===3?-22:4,layout===2)
 // Every corridor stays at least 30 units wide after accounting for body size.
 const count=isBoss(z)?5:isVault(z)?3:Math.max(0,depth(z)-1)
 for(let j=0;j<count;j++){
  const [x,y]=[[-34*orientation,17],[34*orientation,-32],[0,40],[107*orientation,-8],[-104*orientation,52]][j]
  hazards.push({x:x*S,y:y*S,r:isBoss(z)?20:16,phase:j*1.27+r()*.25})
 }
 addStairs({blocks},z)
 return {blocks,hazards,layout,orientation}
}
function addStairs(p,z){if(hasStairs(z)&&!p.blocks.some(b=>b.stairs))p.blocks.push({...STAIR,turn:0,stairs:true})}
function inside(q,x,y){return Math.abs(x-q.x)<q.w&&Math.abs(y-q.y)<q.h}
const solid=(s,x,y)=>!!s?.plan?.blocks.some(q=>inside(q,x,y))
function clear(s,a,b){
 if(!s?.plan)return true
 for(const q of s.plan.blocks){
  let lo=0,hi=1
  for(const k of ['x','y']){
   const r=(k==='x'?q.w:q.h)-.001,d=b[k]-a[k],m=q[k]-a[k]
   if(!d){if(Math.abs(m)>=r){lo=1;hi=0;break}continue}
   const x=(m-r)/d,y=(m+r)/d
   lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y))
  }
  if(lo<hi)return false
 }
 return true
}
function nearest(s,a){
 if(!s?.plan)return a
 let {x,y}=a
 for(const q of s.plan.blocks)if(inside(q,x,y)){
  if(q.stairs){if(q.x-x>q.y+q.h-y-30)x=q.x-q.w-1;else y=q.y+q.h+1}
  else if(q.w-Math.abs(x-q.x)<q.h-Math.abs(y-q.y))x=q.x+(q.w+1)*(x<q.x?-1:1)
  else y=q.y+(q.h+1)*(y<q.y?-1:1)
 }
 return {x,y}
}
// Visibility graph for both an auto-walking ranger and the chasing guards.
const graphs=new WeakMap()
function graph(s){
 const points=[]
 for(let q of s.plan.blocks)for(let i of [-1,1])for(let j of [-1,1]){const a={x:q.x+i*(q.w+1.5),y:q.y+j*(q.h+1.5)};if(a.x>bounds.x0&&a.x<bounds.x1&&a.y>bounds.y0&&a.y<bounds.y1)points.push(a)}
 const costs=points.map(a=>points.map(b=>clear(s,a,b)?Math.hypot(a.x-b.x,a.y-b.y):Infinity))
 for(let k=0;k<costs.length;k++)for(let i=0;i<costs.length;i++)for(let j=0;j<costs.length;j++)costs[i][j]=Math.min(costs[i][j],costs[i][k]+costs[k][j])
 const value={points,costs};graphs.set(s.plan,value);return value
}
function route(s,a,b){
 if(clear(s,a,b))return b
 const {points,costs}=graphs.get(s.plan)||graph(s)
 let step=b,best=Infinity
 for(let i=0;i<points.length;i++){
  const p=points[i],d=Math.hypot(a.x-p.x,a.y-p.y)
  if(d<.25||!clear(s,a,p))continue
  for(let j=0;j<points.length;j++){
   const q=points[j],total=d+costs[i][j]+Math.hypot(b.x-q.x,b.y-q.y)
   if(total<best&&clear(s,q,b)){best=total;step=p}
  }
 }
 return step
}
function phase(g,trap){return (g.time+trap.phase)%3.8}
const packs={8:[0,4,5,1,0,4],9:[2,1,5,4,0,1],10:[4,0,5,1],11:[1,2,0,4],12:[4,1,3,0,5],13:[5,1,2,0,4],
 14:[0,4,0,1,0],15:[5,0,4,2,0,1],16:[1,0,0,1,4],17:[0,5,1,4,1,2],18:[0,1,2,0,1],19:[2,1,0,2,5,0],
 20:[5,0,4,0,1],21:[2,5,0,4,1,2],22:[0,4,0,1,5],23:[1,0,4,0,2],24:[5,4,1,0,2,4,0],25:[2,1,5,0,4,1,2]}
function mob(z,def){return packs[z]||def.mob}
// Room features at their real position in the enlarged room.
// The way on is a staircase against the back wall. Its foot is `next`. The vault
// door sits in the back wall and the way back in the left one.
const spots={cache:[0,-59],next:[136,-41],vault:[-127,-72],case:[-122,35],back:[-143,74],exit:[0,88]}
const STAIR={x:204,y:-106,w:30,h:30},climbs=z=>family(z)===2||family(z)===4
const hasStairs=z=>!!next(z)&&!isVault(z)
for(const k in spots)spots[k]=spots[k].map(v=>v*S)
function option(g,p,r,left,add){
 const z=p.z,at=(k,label,cmd,d)=>add(...spots[k],label,cmd,d)
 if(z<6&&!r.searched)at('case',bonus[z],'supply',34)
 if(isSeal(z)){
  const both=r.seals===3
  for(const [j,[x,y]] of sigils.entries())if(!(r.seals&(1<<j)))add(x,y,z===8?'Light rune':'Turn valve','seal'+j,32)
  at('vault',r.looted?'Side vault':'Loot cache first',r.looted?'vault':'sealed',36)
  at('next',!r.looted?'Loot cache first':both?'Descend':z===8?'Light both runes':'Turn both valves',r.looted&&both?'down':'sealed',36)
 }else if(next(z)&&!isVault(z)){
  const last=isBoss(next(z))
  at('next',r.looted?last?'Challenge boss':family(z)<6?'Next floor':'Descend':'Loot cache first',r.looted?last?'boss':'down':'sealed',36)
 }
 if(prev(z))at('back','Go back','up',32)
}
function objective(g,p){
 const z=p.z,r=g.rooms[z]
 if(!r)return ''
 const alive=g.enemies.filter(e=>e.z===z&&e.hp>0).length
 const level=isVault(z)?'':'Floor '+depth(z)+'/'+floors(z)+' · '
 if(alive)return level+(isBoss(z)?'Dodge the rings':'Clear the room')+' · '+alive+' left'
 if(!r.looted)return level+'Collect the gold cache'
 if(isVault(z))return 'Vault cleared · Return to hall'
 if(isBoss(z))return 'Relic secured · Exit below'
 if(isSeal(z)){
  const count=(r.seals&1)+(r.seals>>1&1)
  if(count<2)return level+(z===8?'Light the runes':'Turn the valves')+' · '+count+'/2'
  return level+'Side vault or deeper · Both open'
 }
 if(z<6&&!r.searched)return level+bonus[z]+' · Optional'
 return next(z)?level+(climbs(z)?'Take the stairs up':'Take the stairs down')+' · Right corner':'Building cleared · Exit below'
}
return {STAIR,hasStairs,climbs,addStairs,S,bounds,spots,depth,floors,next,prev,vault,isVault,isBoss,isSeal,crypt,cache,family,names,plan,phase,clear,nearest,route,solid,mob,option,objective,bonus,supplies,sigils,boss,relic}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=Delves
