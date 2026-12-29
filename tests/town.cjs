const P=require('./stocked.cjs'),assert=require('node:assert/strict'),T=P.town
let g=P.start(6712),p=g.p[0]
const cmd=(k,o={})=>P.command(g,0,{k,...o})
const cells=(s,test=()=>true)=>{
 for(let r=0;r<=60;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
  if(Math.max(Math.abs(i),Math.abs(j))!==r)continue
  const x=i*24,y=j*24
  if(test({x,y})&&!P.spot(g,x,y,s))return {x,y}
 }
 throw Error('No plot for '+s)
}
function place(s,target=cells(s)){
 const m=g.walls.length
 cmd('select',{s});cmd('build',target)
 assert.equal(g.walls.length,m+1,'placed '+s)
 return g.walls.at(-1)
}
function morning(){
 cmd('select',{s:0})
 g.night=true;g.q=0;g.enemies=[];P.tick(g,[{}],1/60)
 assert(!g.night)
}
for(const k of T.goods.keys()){
 const n=T.closest(g,p,k,P.land)
 assert(n,'track '+k);assert.equal(T.drop(n,P.land),k)
 Object.assign(p,{x:n.x+4,y:n.y,tool:Math.max(P.needed(n),0)})
 cmd('interact',{id:n.id})
 for(let f=0;f<220&&!g.taken[n.id];f++)P.tick(g,[{}],1/60)
 assert(g.town.stock[k]>0,'harvest '+k)
}
console.log('OK  Each atlas destination leads to a harvestable source for its specific material.')
g=P.start(6712);p=g.p[0];g.r.fill(5000)
cmd('select',{s:12});cmd('build',{x:0,y:0});cmd('upgrade',{key:'lvl'})
assert(g.base.built)
const hall=place(22),radius=P.radius(g)
assert(P.spot(g,-144,24,22))
assert(P.spot(g,hall.x+24,hall.y+24,27))
for(let step=0;step<9;step++){
 for(let j=0;j<2;j++)cmd('expand',{id:hall.id,expect:step})
 assert.equal(P.radius(g),radius+144*Math.min(step+1,8))
}
const cottage=place(21),market=place(23),mill=place(24),green=place(25,cells(25,p=>P.d2(p,mill)<145))
assert.equal(T.production(g,mill),3)
assert.equal(P.spot(g,0,0,26),'Build closer to water')
const pier=place(26)
assert(P.land.shore(pier.x,pier.y)<=61)
const planks=place(19,cells(19,q=>P.wet(q.x,q.y)))
assert(P.onDeck(g,planks))
for(let s=27;s<=32;s++)place(s)
let old=g.r.slice(),next=cells(21)
cmd('movePiece',{id:cottage.id});cmd('rotate');cmd('build',next)
assert.equal(p.movingId,0);assert.equal(cottage.x,next.x);assert.equal(cottage.y,next.y);assert.equal(cottage.turn,3);assert.deepEqual(old,g.r)
g.r[3]=60;const supply=g.r[3]
morning()
assert.equal(g.town.people,4);assert.equal(g.town.stock[6],1);assert.equal(g.r[3]-supply,8)
const gears=g.r[4]
morning()
assert.equal(g.r[4],gears+1)
console.log('OK  All 12 additions, overlapping footprints, relocation, 8 land grants, bridge, morning arrivals and production.')
g.town.stock.fill(12);g.r=g.r.map(()=>60);Object.assign(p,{x:market.x+1,y:market.y})
for(const i of T.goods.keys()){
 const was=g.r.slice()
 for(let j=0;j<2;j++)cmd('exchange',{id:market.id,good:i,expect:i})
 assert.equal(g.town.stock[i],10)
 assert.deepEqual(g.r,was.map((v,j)=>v+(T.goods[i].reward[j]||0)))
}
for(let j=1;j<P.jobs.length;j++){
 g.creative=true;const b=place(P.jobs[j].s);g.creative=false;cmd('assign',{role:j,id:b.id,expect:0})
 assert.equal(b.resident,j)
 Object.assign(p,{x:b.x+22,y:b.y})
 cmd('greet',{role:j,id:b.id})
 assert.equal(g.town.met[j],g.day)
 const k=T.tasks[j].type,before=g.town.stock[k]
 for(let m=0;m<2;m++)cmd('deliver',{role:j,id:b.id,day:g.day})
 assert.equal(g.town.stock[k],before-2)
}
g.companion.recruited=true;const qty=g.town.stock[6]
cmd('deliver',{role:0,day:g.day});assert.equal(g.town.stock[6],qty)
p.z=1;cmd('deliver',{role:0,day:g.day});assert.equal(g.town.stock[6],qty-2);p.z=0
assert(g.town.done.every(v=>v===g.day))
const copy=JSON.parse(JSON.stringify(g));P.migrate(copy)
assert.deepEqual(copy.town,g.town);delete copy.town;P.migrate(copy);assert.deepEqual(copy.town,T.seed())
console.log('OK  7 exchange rates, duplicate sale protection, all specialists and companion, daily limits, migration and stock retention.')
g=P.townTour(1);p=g.p[0]
assert.equal(g.walls.length,49);assert(g.walls.some(b=>b.s===26));assert.equal(P.companionAt(g).avatar,0)
for(const s of [23,22,21,26]){
 const target=g.walls.find(b=>b.s===s)
 cmd('go',{x:target.x,y:target.y})
 for(let j=0;j<500&&p.goal;j++){
  P.tick(g,[{}],1/60)
  assert(!T.streets(g).obstacle(p.x,p.y))
 }
 assert(!p.goal&&P.d2(p,target)<39)
}
console.log('OK  Demo has its own fully playable 49-item layout. Routes arrive outside each building.')
{
 const rand=P.rnd(302),sample=P.start(6712)
 sample.base={x:0,y:0,built:true}
 for(let j=-5;j<=5;j++)for(let k=-4;k<=4;k++)if((j||k)&&rand()<.87)
  sample.walls.push({x:j*72,y:k*72-24,s:21,hp:180,id:++sample.bid})
 const s=T.streets(sample),rnd=()=>s.outside({x:rand()*1324-662,y:rand()*1024-512})
 for(let j=0;j<500;j++){
  const a=rnd(),b=rnd()
  for(let m=0;m<2000&&P.d2(a,b)>2.5;m++){
   const pt=s.guide(a,b),d=P.d2(pt,a)||1,dx=1.55*(pt.x-a.x)/d,dy=1.55*(pt.y-a.y)/d
   if(!s.obstacle(a.x+dx,a.y))a.x+=dx
   if(!s.obstacle(a.x,a.y+dy))a.y+=dy
   assert(!s.obstacle(a.x,a.y))
  }
  assert(P.d2(a,b)<=2.5)
 }
 console.log('OK  500 routes across '+sample.walls.length+' tightly grouped buildings.')
}
for(const seed of [0,1,42,6712,592367,962883]){
 P.start(seed)
 const w=P.land.water
 for(const lake of w.valley())assert(w.shore(lake.x,lake.y)<0)
 for(const k of [0,-1])for(let x=-2400;x<2400;x+=2){
  const y=w.branch(k,x)
  assert(w.shore(x,y)<0&&Math.abs(y-w.branch(k,x+2))<6)
 }
}
console.log('OK  Both lakes, tributary connectivity across chunk edges and negative coordinates for six seeds.')
