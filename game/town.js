/* Civic buildings, woodland goods and daily work orders. Shared by the host and local play. */
const Town=(()=>{
const catalog=[
 ['cottage','Cottage', [12,5],165,'Homes for 4 townsfolk. Arrivals at dawn.'],
 ['townHall','Town hall',[20,14,4],380,'Buy land and review town growth.',1],
 ['market','Market stall',[9,4,1],155,'Exchange local finds for supplies.'],
 ['windmill','Windmill',[16,8,2],215,'Mills up to 3 nearby farms for +3 food each.'],
 ['glasshouse','Glasshouse',[12,8,3,2],170,'Grows 6 food and 1 lavender at dawn.'],
 ['fishery','Fishing cabin',[10,3,1],180,'Build by water for 7 food at dawn.'],
 ['fountain','Stone fountain',[0,9,1],125,'Refill flasks at the fountain.'],
 ['bench','Oak bench',[4,0,1],75,'Rest beside it for faster stamina recovery.'],
 ['planter','Flower box',[3,0,0,1],60,'Flowers attract new arrivals.'],
 ['archway','Festival arch',[6,2],105,'Hang pennants over a path.'],
 ['sakura','Blossom tree',[4,0,0,3],110,'Pink blossoms and falling petals.'],
 ['clockpost','Street clock',[3,4,2],105,'A lighted clock for your town square.'],
 ['storehouse','Storehouse',[26,14,3],300,'Holds 150 more of every raw material.'],
 ['smelter','Smelter',[4,16,2,0,0,0,0,0,0,0,6],190,'Fires bricks and steel. Smelts 1 steel at dawn.'],
 ['ballista','Ballista',[14,8,2,0,1,0,0,0,0,0,0,0,0,2],200,'Slow, long-range bolts for the toughest enemy.',2],
 ['guardpost','Guard post',[14,6,3],170,'Give one of your townsfolk a bow and a place to stand.',1],
 ['tarpit','Tar pit',[4,2,0,0,0,0,0,0,0,4],120,'Slows everything that wades through it.',1],
 ['keg','Blast keg',[6,0,4,0,0,0,0,0,0,6],60,'Explodes under the first enemy. Refilled at dawn for 2 coal.',1],
 ['mortar','Stone thrower',[22,18,6,0,2],210,'Lobs rocks into crowds. Cannot hit what is close.',2],
 ['flame','Flame tower',[8,18,6,0,1,0,0,0,0,10,0,0,4],230,'Burns every enemy within a few steps.',2],
 ['bell','Watch bell',[10,4,5],120,'Tells you at sunrise which way the raid will come.',1],
 ['well','Stone well',[6,16,2],180,'Clean water for ten townsfolk. Refill flasks here.'],
 ['bakery','Bakery',[24,16,3,0,0,0,0,0,0,0,0,0,4],220,'A staffed bakery makes food go a quarter further.',1],
 ['tavern','Tavern',[34,20,4,0,1,0,0,0,0,0,0,0,6,0,2],260,'Warmth, music and happier townsfolk.',2],
 ['statue','Founder’s statue',[0,16,2],160,'A proud figure for the square.'],
 ['hedge','Round hedge',[3,0,0,2],60,'Trimmed every spring.'],
 ['pumpkins','Pumpkin patch',[2,0,0,3],50,'Bright orange and never eaten.'],
 ['banner','Town banner',[4,0,1,0,0,0,0,0,0,0,0,3],70,'Your colors on a tall pole.'],
 ['picnic','Picnic table',[8,0,1],80,'Room for four and a jug of cider.'],
 ['swing','Garden swing',[7,0,2,0,0,0,0,0,0,0,0,2],80,'Creaks a little. Everyone likes it.'],
 ['scarecrow','Scarecrow',[4,0,0,0,0,0,0,0,0,0,0,4],60,'Keeps the ravens thinking.'],
 ['birdbath','Bird bath',[0,8],70,'The ravens forgive you.'],
 ['streetlamp','Street lamp',[1,2,3],90,'Lights the way home.'],
 ['signpost','Signpost',[3],60,'Two arrows. One of them is right.'],
 ['trellis','Rose arch',[5,0,0,3],80,'Walk under the roses.'],
 ['flowerbed','Flower bed',[0,3,0,3],50,'Five colors in neat rows.'],
 ['stonelantern','Stone lantern',[0,8,1],110,'A small flame that never goes out.'],
 ['birdhouse','Birdhouse',[4,0,1],60,'Already taken by a yellow lodger.'],
 ['gnome','Garden gnome',[0,0,0,0,0,0,0,0,0,0,4],50,'Moves when nobody looks.'],
 ['cart','Flower cart',[7,0,1,3],70,'Fresh blooms on two wheels.'],
 ['sundial','Sundial',[0,9,1],110,'Exact, as long as the sun is out.'],
 ['pond','Lily pond',[0,8,0,2],90,'Two reeds and one patient frog.'],
 ['windvane','Garden windmill',[5,1,2,0,0,0,0,0,0,0,0,2],70,'Spins with the weather.'],
 ['gazebo','Gazebo',[30,10,3,0,0,0,0,0,0,0,0,6],240,'A roof for summer evenings. 3 × 3 plot.',1],
 ['smithy','Blacksmith',[26,24,8,0,1,0,0,0,0,4],280,'Mends every defense by 25 HP at dawn. 3 × 3 plot.',1],
 ['library','Library',[34,16,2,0,1,0,0,0,0,0,0,0,4,0,2],260,'Each survivor learns 15 XP at dawn. 3 × 3 plot.',2],
 ['lighthouse','Lighthouse',[8,24,4,0,1,0,0,0,0,0,0,0,4],240,'Lights the night far around. Travelers leave 8 coins at dawn.',1],
 ['coop','Chicken coop',[12,2,0,6],110,'Fresh eggs. 5 food at dawn.'],
 ['solar','Solar plant',[10,14,10,0,2],190,'Makes 8 power from sunlight. No coal, but nothing at night. 3 × 3 plot.',1]
].map(([key,name,cost,hp,hint,level=0],j)=>({key,name,cost,hp,hint,level,span:j<6||['storehouse','bakery','tavern','gazebo','smithy','library','solar'].includes(key)?3:1}))
const goods=[
 ['Pine resin','Trees',['pine','oak'],'#89d9a5',[14]],
 ['Wild honey','Bushes and trees',['bush','oak','pine'],'#ffe17b',[0,0,0,12]],
 ['Malachite','Rocks and ore',['rock','ore'],'#73dccf',[0,0,6]],
 ['Briar silk','Bushes',['bush'],'#efa3c6',[0,0,0,0,0,0,0,0,0,0,0,0,0,0,2]],
 ['Frost quartz','Rocks and ore',['rock','ore'],'#a2e6ff',[0,0,0,0,0,1]],
 ['Amber','Trees',['oak','pine'],'#ffb365',[0,0,0,0,1]],
 ['Lavender','Bushes',['bush'],'#d8b1ff',[0,0,0,0,0,0,0,0,1]]
].map(([name,source,kinds,color,reward])=>({name,source,kinds,color,reward}))
const tasks=[
 [6,'Would you bring me two sprigs for the windowsill?', [5,0,0,5]],
 [1,'I could use some honey for the bitter medicine.',[0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,10]],
 [5,'Two pieces of amber might get our radio parts back.',[0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,12]],
 [3,'The straps are fraying. I need silk to mend them.',[0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,10]],
 [4,'Bring me two crystals. I can grow a sun core from them.',[0,0,0,0,0,0,1]],
 [0,'Resin keeps my bowstring dry on misty mornings.',[0,0,0,12]],
 [2,'Bring malachite to the mill. I’ll cut the next load for you.',[24,6]],
 [5,'A pair of amber lenses would fix the generator lamps.',[0,0,12]]
].map(([type,line,reward])=>({type,line,reward}))
function seed(t={}){
 const number=n=>Number.isSafeInteger(n)&&n>=0?n:0
 return {land:Math.min(8,number(t.land)),stock:goods.map((_,i)=>number(t.stock?.[i])),done:tasks.map((_,i)=>number(t.done?.[i])),met:tasks.map((_,i)=>number(t.met?.[i])),people:number(t.people),arrived:number(t.arrived),lastFood:number(t.lastFood),sold:number(t.sold)}
}
function stats(g){
 const cottages=[],styles=new Set()
 let markets=0,hall=null
 for(const b of g.walls)if(b.hp>0){
  if(b.s===21)cottages.push(b)
  if(b.s===22)hall=b
  if(b.s===23)markets++
  if(b.s>=27&&b.s<=32||b.s>=45&&b.s<=64)styles.add(b.s)
 }
 const beds=cottages.length*4,people=Math.min(g.town.people,beds),beauty=styles.size,happy=g.happy??60
 const baker=g.walls.some(b=>b.s===43&&b.hp>0&&g.folk?.some(f=>f.job===b.id))
 return {cottages,people,beds,beauty,markets,hall,food:Math.ceil(people/4*(baker?.75:1)),limit:happy<40?0:1+Math.floor(beauty/2)+Number(happy>=75)}
}
function price(g){
 const n=g.town.land
 return n>=8?null:[10+n*5,6+n*4,2+n*2,0,Math.floor(n/2)]
}
// The hospital, powerhouse, stone winch and salvage press outgrew their single tile.
const grown=new Set([8,10,14,17])
const span=k=>grown.has(k)?3:catalog[k-21]?.span||1
const covers=(b,x,y)=>Math.abs(x-b.x)<span(b.s)*12&&Math.abs(y-b.y)<span(b.s)*12
function plots(x,y,k){
 const n=span(k)===3?24:0,a=[]
 for(let i=-n;i<=n;i+=24)for(let j=-n;j<=n;j+=24)a.push({x:x+i,y:y+j})
 return a
}
function drop(n,land){
 const k=n.biome??land.habitatAt(n.x,n.y).type
 return goods[k]?.kinds.includes(n.k)?k:-1
}
function closest(g,p,k,land){
 // Scan loaded tiles first. For remote goods, trace the direction to the
 // nearest suitable regions, then generate only the chunks at the border.
 let best=null,dist=Infinity
 const seen=new Set()
 function sample(x,y){
  const i=land.index(x),j=land.index(y),id=land.key(i,j)
  if(seen.has(id)||Math.abs(x)>land.WORLD-land.SIZE||Math.abs(y)>land.WORLD-land.SIZE)return
  seen.add(id)
  for(const n of land.get(i,j).items){
   if(g.taken[n.id]||!goods[k].kinds.includes(n.k)||drop(n,land)!==k)continue
   const d=(n.x-p.x)**2+(n.y-p.y)**2
   if(d<dist){best=n;dist=d}
  }
 }
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)sample(p.x+i*land.SIZE,p.y+j*land.SIZE)
 if(best)return best
 let targets=land.regions(p.x,p.y,k,4)
 if(!targets.length)targets=land.regions(p.x,p.y,k,10)
 const points=[]
 for(const m of targets.slice(0,6)){
  const dx=m.x-p.x,dy=m.y-p.y,len=Math.hypot(dx,dy)||1
  const n=Math.max(1,Math.ceil(len/land.SIZE))
  for(let j=1;j<=n;j++){
   const x=p.x+dx*j/n,y=p.y+dy*j/n
   if(land.habitatAt(x,y).type!==k)continue
   points.push({x,y,vx:dx/len,vy:dy/len,d:len*j/n});break
  }
 }
 points.sort((a,b)=>a.d-b.d)
 for(const hit of points){
  if(hit.d>Math.sqrt(dist)+land.SIZE*1.5)break
  for(let j=0;j<5;j++){
   sample(hit.x+land.SIZE*j*hit.vx,hit.y+land.SIZE*j*hit.vy)
   if(best)break
  }
 }
 if(!best)for(const m of targets.slice(0,3)){
  sample(m.x,m.y)
  if(best)break
 }
 return best
}
function morning(g,extra){
 const a=stats(g),t=g.town
 let settlers=a.people
 const serving=Math.min(a.food,g.r[3]+extra[3])
 if(serving<a.food||(g.happy??60)<25)settlers=Math.max(0,settlers-1)
 t.arrived=serving===a.food?Math.min(a.limit,a.beds-settlers,Math.floor((g.r[3]+extra[3]-serving)/2)):0
 t.people=settlers+t.arrived
 t.lastFood=serving+2*t.arrived
 extra[3]-=t.lastFood
 if(a.markets&&settlers>=4)extra[4]+=Math.min(a.markets,Math.floor(settlers/4))
}
function production(g,b){
 if(b.s===26)return 7
 if(b.s===68)return 5
 if(b.s===25)return 6
 if(b.s===24)return 3*Math.min(3,g.walls.filter(t=>(t.s===11||t.s===25)&&t.hp>0&&Math.hypot(t.x-b.x,t.y-b.y)<=145).length)
 return 0
}
// Keep pathfinding local to the built-up part of the town. Half-tile alley
// junctions stay open even where neighboring 3 × 3 plots share an edge.
const streetMaps=new WeakMap()
const invalidate=g=>streetMaps.delete(g)
function streets(g){
 const cached=streetMaps.get(g)
 if(cached&&cached.id===g.bid&&cached.n===g.walls.length)return cached.city
 const houses=g.walls.filter(b=>span(b.s)===3&&b.hp>0).map(b=>({x:b.x,y:b.y,r:28}))
 const city=houses.length&&g.base.built?streetPlan(houses,{x:g.base.x,y:g.base.y-24,r:36}):null
 streetMaps.set(g,{id:g.bid,n:g.walls.length,city})
 return city
}
function streetPlan(houses,home){
 const blocks=[home,...houses],byCell=new Map(),routes=new WeakMap()
 const key=(x,y)=>Math.round((x-home.x)/24)*512+Math.round((y-home.y)/24)
 let extent=5
 for(const h of blocks){
  extent=Math.max(extent,Math.ceil(Math.max(Math.abs(h.x-home.x),Math.abs(h.y-home.y))/12)+6)
  for(let dx=-24;dx<=24;dx+=24)for(let dy=-24;dy<=24;dy+=24)byCell.set(key(h.x+dx,h.y+dy),h)
 }
 const W=extent*2+1,L=home.x-extent*12,Y=home.y-extent*12
 function obstacle(x,y){
  if(Math.abs(x-home.x)>extent*12||Math.abs(y-home.y)>extent*12)return null
  const h=byCell.get(key(x,y))
  return h&&Math.abs(x-h.x)<h.r&&Math.abs(y-h.y)<h.r?h:null
 }
 function outside(t,from=t){
  const h=obstacle(t.x,t.y)
  if(!h)return t
  const dx=from.x-h.x,dy=from.y-h.y,d=h.r+4
  return Math.abs(dx)>Math.abs(dy)?{x:h.x+Math.sign(dx)*d,y:h.y}:{x:h.x,y:h.y+(dy<0?-d:d)}
 }
 function clear(a,b){
  const dx=b.x-a.x,dy=b.y-a.y
  for(const h of blocks){
   const u=h.x-a.x,v=h.y-a.y,r=h.r
   if(Math.abs(u-dx/2)>=Math.abs(dx/2)+r||Math.abs(v-dy/2)>=Math.abs(dy/2)+r)continue
   if(Math.abs(dx*v-dy*u)<r*(Math.abs(dx)+Math.abs(dy)))return false
  }
  return true
 }
 let mask
 const pos=i=>{
  let x=L+(i%W)*12,y=Y+Math.floor(i/W)*12
  if(Math.abs(x-home.x)===36)x+=Math.sign(x-home.x)*3
  if(Math.abs(y-home.y)===36)y+=Math.sign(y-home.y)*3
  return {x,y}
 }
 function nearest(a){
  const clip=i=>Math.max(1,Math.min(W-2,Math.round(i)))
  const start=clip((a.x-L)/12)+W*clip((a.y-Y)/12)
  if(!mask[start])return start
  let best=Infinity,at=start
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
   const i=start+dx+dy*W
   if(mask[i])continue
   const b=pos(i),d=(a.x-b.x)**2+(a.y-b.y)**2
   if(d<best&&clear(a,b)){best=d;at=i}
  }
  return at
 }
 function path(a,b){
  if(clear(a,b))return []
  if(!mask){
   mask=new Uint8Array(W*W)
   for(const h of blocks){
    const c=(h.x-L)/12+(h.y-Y)/12*W
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)mask[c+i+j*W]=1
   }
  }
  const start=nearest(a),end=nearest(b),queue=new Int32Array(W*W),prev=new Int32Array(W*W).fill(-1)
  let tail=1
  queue[0]=start;prev[start]=start
  for(let j=0;j<tail&&prev[end]===-1;j++){
   const u=queue[j],x=u%W
   for(const d of [-1,1,-W,W]){
    const v=u+d
    if(v<0||v>=mask.length||d===-1&&!x||d===1&&x===W-1||prev[v]!==-1||mask[v])continue
    queue[tail++]=v;prev[v]=u
   }
  }
  if(prev[end]===-1)return []
  const result=[]
  for(let u=end;;u=prev[u]){result.push(pos(u));if(u===start)break}
  return result
 }
 function guide(p,b){
  let r=routes.get(p)
  if(!r||r.x!==b.x||r.y!==b.y||r.goal!==b){
   r={x:b.x,y:b.y,goal:b,steps:path(p,b)}
   routes.set(p,r)
  }
  const q=r.steps
  if(q.length){
   if(clear(p,b))q.length=0
   while(q.length>1&&clear(p,q.at(-2)))q.pop()
   if(q.length&&Math.hypot(q.at(-1).x-p.x,q.at(-1).y-p.y)<2.6)q.pop()
  }
  return q.at(-1)||b
 }
 return {obstacle,outside,guide}
}
return {streets,invalidate,catalog,goods,tasks,seed,price,stats,span,covers,plots,drop,closest,morning,production}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=Town
