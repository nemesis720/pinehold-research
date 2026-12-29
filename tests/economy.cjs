// Storage limits, new materials, market, smelter, every dungeon floor and the upstairs.
'use strict'
const P=require('./stocked.cjs'),D=P.delve,assert=require('node:assert/strict'),{R}=P
let g=P.start(6712),p=g.p[0]
const cmd=(k,c={},i=0)=>P.command(g,i,{k,...c}),step=(n,i=[{}])=>{while(n--)P.tick(g,i,1/60)}
const dawn=()=>{g.night=true;g.q=0;g.enemies=[];step(1)}
const sum=a=>P.worth.reduce((s,v,i)=>s+v*(a[i]||0),0)+(a[15]||0)
assert.equal(P.resourceNames.length,17);assert.equal(P.resourceIcons.length,17);assert.equal(g.r.length,17)
// Nothing that can be repeated without limit creates value from the market.
const buy=a=>a.reduce((s,n,i)=>s+(n?(i===15?n:n/P.lots[i]*P.price(i,true)):0),0),sell=a=>a.reduce((s,n,i)=>s+(n?(i===15?n:n/P.lots[i]*P.price(i,false)):0),0)
for(let i=0;i<P.lots.length;i++)assert(P.price(i,true)>P.price(i,false),P.resourceNames[i])
for(const q of [...P.recipes,...P.smelts]){
 assert(sell(q.yield)<buy(q.cost),q.name+' loops for profit')
 const gain=sum(q.yield)/sum(q.cost);assert(gain>.85&&gain<1.75,q.name+' '+gain)
}
for(const q of P.jobs)if(q){const f=sum(q.get)/sum(q.give);assert(f>.75&&f<2.9,q.duty+' '+f)}
let last=0
for(let lvl=0;lvl<5;lvl++){
 g.base.built=true;g.base.lvl=lvl
 const cost=P.upgrade(g,'lvl'),v=sum(cost);assert(v>last*1.4,'tier '+lvl);last=v
 // The road to each home asks for storehouses before the price outgrows the shelter.
 g.walls=[...Array([0,0,1,1,2][lvl])].map((_,i)=>({s:33,hp:9,plus:lvl>3,id:i+1,x:0,y:0}))
 for(const k of P.bulk)assert((cost[k]||0)<=P.capacity(g),'fits storage '+lvl);g.walls=[]
}
// Every new material can be found near the start of random worlds.
for(const seed of [6712,5,592367,777,31337,999999,42,8080]){
 g=P.start(seed);p=g.p[0]
 const have={};for(const n of P.nodes)if(!n.gone)have[n.k]=(have[n.k]||0)+1
 for(const k of ['coal','clay','flax'])assert(have[k]>=7,[seed,k,have[k]])
 for(const y of P.bridges){
  const x=P.river(y);assert(P.land.shore(x,y)<-9);for(const s of [-1,1])assert(P.land.shore(x+s*53,y)>-6,[seed,'bank',y])
  assert(!P.nodes.some(n=>!n.gone&&n.k!=='cache'&&!n.quarry&&Math.abs(n.x-x)<90&&Math.abs(n.y-y)<26),'clear approach')
 }
}
g=P.start(6712);p=g.p[0]
for(const [k,j] of [['coal',R.coal],['clay',R.clay],['flax',R.fiber]]){
 const n=P.nodes.find(n=>n.k===k&&!n.gone&&P.land.list(n.x,n.y,1).some(q=>q.id===n.id))
 Object.assign(p,{x:n.x+4,y:n.y,tool:1,goal:null});cmd('interact',{id:n.id});step(200);assert(g.taken[n.id],k);assert(g.r[j]>0,k)
}
// The limit stops gathering and harvests, never loot.
g=P.start(6712);p=g.p[0]
assert.equal(P.capacity(g),120);g.r[1]=119
const rocks=P.nodes.filter(n=>n.k==='rock'&&!n.gone&&!n.quarry&&P.land.list(n.x,n.y,1).some(q=>q.id===n.id))
const mine=n=>{Object.assign(p,{x:n.x+4,y:n.y,tool:1,goal:null,cd:0});cmd('interact',{id:n.id});step(200)}
mine(rocks[0]);assert.equal(g.r[1],120);mine(rocks[1]);assert.equal(g.r[1],120);assert(!g.taken[rocks[1].id])
g.r[0]=119;Object.assign(p,{x:0,y:40});cmd('select',{s:12});g.r[0]=400;cmd('build',{x:0,y:0});assert(g.base.built);assert.equal(g.r[0],392)
dawn();assert.equal(g.r[0],392)
g.home.placed.push({key:'100',c:9,r:6,t:0,id:900});assert.equal(P.capacity(g),170)
for(const n of P.nodes)if(Math.abs(n.x)<200&&Math.abs(n.y)<200)g.taken[n.id]=1
const put=(s,x,y)=>{g.r.fill(500);cmd('select',{s});cmd('build',{x,y});const b=g.walls.at(-1);assert.equal(b?.s,s,P.spot(g,x,y,s));return b}
g.base.lvl=3
const barn=put(33,-96,0),kiln=put(34,72,0),bow=put(35,72,48),market=put(23,0,96)
assert.equal(P.capacity(g),260+50+150);cmd('manage',{id:barn.id,mode:'improve'});assert.equal(P.capacity(g),260+50+300)
// Smelting by hand and at dawn.
Object.assign(p,{x:kiln.x,y:kiln.y+20})
const r=g.r.slice();cmd('station',{id:kiln.id,recipe:0});assert.equal(g.r[R.brick],r[R.brick]+2);assert.equal(g.r[R.clay],r[R.clay]-5)
cmd('station',{id:kiln.id,recipe:2});assert.equal(g.r[R.core],r[R.core]);cmd('manage',{id:kiln.id,mode:'improve'});assert(kiln.plus)
const c=g.r[R.core];cmd('station',{id:kiln.id,recipe:2});assert.equal(g.r[R.core],c+1)
g.r.fill(20);dawn();assert.equal(g.r[R.steel],22);assert.equal(g.r[R.iron],14);assert.equal(g.r[R.coal],16)
g.r.fill(0);dawn();assert.equal(g.r[R.steel],0)
// Market: price, daily limit, shared stock and refusal without coins.
Object.assign(p,{x:market.x,y:market.y+40});g.r.fill(0);g.r[0]=100
cmd('market',{id:market.id,good:0,buy:false});assert.equal(g.r[0],90);assert.equal(g.r[15],P.price(0,false))
cmd('market',{id:market.id,good:6,buy:true});assert.equal(g.r[6],0)
for(let i=0;i<9;i++)cmd('market',{id:market.id,good:0,buy:false})
assert.equal(P.dealsLeft(g),0);assert.equal(g.r[0],60);dawn();assert.equal(P.dealsLeft(g),4)
// The ballista picks the toughest enemy within reach.
g.enemies=[[1,60],[2,300]].map(([id,hp])=>({z:0,x:bow.x+150,y:bow.y+id*8,k:0,hp,max:hp,hurt:0,id,cd:9,attack:0,step:0}))
g.night=true;g.q=1;g.next=99;step(80);assert.equal(g.enemies.find(e=>e.id===1).hp,60);assert(g.enemies.find(e=>e.id===2).hp<230)
console.log('OK  16 supplies, storage limits, smelter, market prices, daily deals, ballista and safe bridges in 8 worlds.')
// Upstairs: reach it, furnish it, sleep there, and lose nothing in a rebuild.
g.enemies=[];g.q=0;g.night=false;g.clock=0;g.base.lvl=1;g.r.fill(400)
Object.assign(p,P.doorway(g.base,6));cmd('action',{cmd:'enter1'});assert.equal(p.z,1)
const foot=P.cabin.stairFoot(g)
Object.assign(p,foot);assert.notEqual(P.usePrompt(g,p)?.cmd,'upstairs')
g.base.lvl=2;Object.assign(p,foot);assert.equal(P.usePrompt(g,p)?.cmd,'upstairs');cmd('action',{cmd:'upstairs'})
assert.equal(p.z,P.LOFT);assert.equal(P.usePrompt(g,p)?.cmd,'downstairs')
const n=g.home.placed.length
cmd('furnish',{op:'place',id:0,key:'022',c:3,r:3,t:0,rev:g.home.rev});assert.equal(g.home.placed.length,n+1);assert.equal(g.home.placed.at(-1).f,1)
cmd('furnish',{op:'place',id:0,key:'021',c:13,r:1,t:3,rev:g.home.rev});assert.equal(g.home.placed.length,n+1)
cmd('go',{x:-60,y:70});step(400);assert(P.d2(p,{x:-60,y:70})<14);assert.equal(p.z,P.LOFT)
p.hp=30;Object.assign(p,{x:-66,y:40});P.cabin.standClear(g,p);const u=P.usePrompt(g,p);if(u?.cmd==='rest'){cmd('action',{cmd:'rest'});assert.equal(p.hp,80)}
g=P.migrate(JSON.parse(JSON.stringify(g)));p=g.p[0];assert.equal(p.z,P.LOFT)
Object.assign(p,foot);cmd('action',{cmd:'downstairs'});assert.equal(p.z,1);Object.assign(p,P.cabin.exit(g));cmd('action',{cmd:'leave'});assert.equal(p.z,0)
for(let l=0;l<6;l++){g.base.lvl=l;const e=P.limits(g,1);assert(e.x1>=152&&e.y1>=90);if(l>1)assert(e.x1>P.cabin.bounds({base:{built:true,lvl:l-1}}).x1)}
const total=()=>g.home.placed.length+Object.values(g.home.stored).reduce((a,b)=>a+b,0),had=total()
g.base.hp=0;step(1);assert(!g.base.built);g.r.fill(300);cmd('select',{s:12});cmd('build',{x:0,y:0});assert(g.base.built);assert.equal(total(),had);assert(!g.home.placed.some(a=>a.f))
console.log('OK  Six growing interiors, stairs, upstairs furniture, saving and rebuilding without losing a piece.')
// Walk every floor of every building.
for(const seed of [3,592367,71,4444])for(const place of P.places){
 g=P.start(seed);p=g.p[0];g.r[3]=50
 Object.assign(p,P.doorway(P.room(place.z),6));cmd('action',{cmd:'enter'+place.z})
 let z=place.z,floors=0,best=0
 while(true){
  floors++;assert.equal(p.z,z);const room=g.rooms[z];assert(room)
  assert(g.enemies.filter(e=>e.z===z).length>=2)
  for(const e of g.enemies)assert(!D.solid(g.rooms[e.z],e.x,e.y))
  for(const spot of Object.values(D.spots))assert(!D.solid(room,...spot),[z,spot])
  g.enemies=[]
  const go=s=>{cmd('go',{x:s[0],y:s[1]});for(let i=0;i<900&&p.goal;i++){p.hp=100;step(1)};assert(P.d2(p,{x:s[0],y:s[1]})<4,['route',seed,z,s,p.x,p.y])}
  go(D.spots.cache);cmd('action',{cmd:'open'});assert(room.looted)
  const v=sum(D.cache(z,place.goods));assert(v>best,'floor '+z+' pays '+v+' after '+best);best=v
  if(D.isSeal(z)){D.sigils.forEach((s,j)=>{go(s);cmd('action',{cmd:'seal'+j})})}
  if(!D.next(z))break
  go(D.spots.next);const use=P.usePrompt(g,p);assert(['down','boss'].includes(use?.cmd),[z,use?.cmd]);cmd('action',{cmd:use.cmd});z=D.next(z)
 }
 assert.equal(floors,place.z<6?3:5)
 go2:{const s=D.spots.back;cmd('go',{x:s[0],y:s[1]});for(let i=0;i<900&&p.goal;i++){p.hp=100;step(1)};cmd('action',{cmd:'up'});assert.equal(p.z,D.prev(z))}
}
// A 2.9 save made below ground returns to the entrance with everything kept.
g=P.start(6712);p=g.p[0];g.v=3;g.r=[50,40,30,20,4,3,2,5,1];g.rooms={8:{looted:true,seals:1}};p.z=8
g=P.migrate(JSON.parse(JSON.stringify(g)));p=g.p[0];assert.equal(p.z,0);assert.equal(g.v,7);assert.deepEqual(g.r.slice(0,9),[50,40,30,20,4,3,2,5,1]);assert.equal(g.r[12],0);assert.deepEqual(g.rooms,{})
assert(P.d2(p,P.room(6))<90)
console.log('OK  24 full walks through 22 floors, rising rewards, clear routes and conversion of version 2.9 saves.')
