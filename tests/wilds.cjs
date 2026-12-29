'use strict'
const assert=require('node:assert/strict'),P=require('./stocked.cjs'),D=require('../game/defense'),w=P.land
const N=w.SIZE,copy=x=>JSON.parse(JSON.stringify(x))
const run=(g,n,controls=[])=>{for(let i=0;i<n;i++)P.tick(g,controls,1/60)}
const warp=(g,x,y,i=0)=>{Object.assign(g.p[i],{x,y});P.stop(g.p[i]);w.sync(g)}
const nextDay=g=>{g.started=true;g.night=true;g.q=0;g.enemies=[];P.tick(g,[],1/60)}
let g=P.start(592367)
assert.equal(N,P.TILE*16)
for(let x of [-N-1,-N,-N+1,-1,0,N-1,N,N+1]){
 assert.equal(w.index(x),Math.floor(x/N))
}
const positions=[[1,0],[-1,0],[0,1],[0,-1]]
for(const [x,y] of positions){
 const a=P.start(592367)
 run(a,1250,[{x,y}])
 assert(x?a.p[0].x*x>P.X+600:a.p[0].y*y>P.Y+600)
 assert.equal(w.stats().chunks,25)
}
console.log('OK  Walked past all four former edges, including negative chunk boundaries.')
const origin=copy(w.get(-51,91))
let count=0
for(let j=0;j<320;j++){
 warp(g,(-51+j)*N,91*N)
 const chunk=w.get(-51+j,91)
 assert.equal(w.stats().chunks,25)
 const ids=new Set()
 for(let q of chunk.items){
  assert.equal(w.index(q.x),chunk.i);assert.equal(w.index(q.y),chunk.j)
  assert.equal(w.lookup(q.id),q)
  assert(!ids.has(q.id));ids.add(q.id)
  assert.equal(w.wet(q.x,q.y),false)
 }
 count+=chunk.items.length
}
assert.equal(w.activeId(origin.items[0].id),false)
assert(JSON.stringify(g).length<12000)
warp(g,-51*N,91*N)
assert.deepEqual(copy(w.get(-51,91)),origin)
P.start(592368);assert.notDeepEqual(copy(w.get(-51,91)),origin)
g=P.migrate(copy(g))
assert.deepEqual(copy(w.get(-51,91)),origin)
console.log('OK  320 chunk centers, '+count+' stable harvest IDs. Generated terrain never entered the save.')
const stops=w.around(g.p[0].x,g.p[0].y,655).flatMap(c=>c.stops)
assert(stops.length)
const cache=w.lookup(stops[0].id)
assert.equal(cache.k,'cache')
const tree=w.list(cache.x,cache.y,360).find(n=>n.k==='pine')
assert(tree)
function harvest(n,t){
 warp(g,n.x,n.y+5);g.p[0].cd=0
 P.command(g,0,{k:'interact',id:n.id});run(g,t);P.stop(g.p[0])
}
harvest(tree,1);assert.equal(g.work[tree.id],1)
harvest(cache,1);assert.equal(g.taken[cache.id],1)
const bag=g.r.slice()
harvest(cache,2);assert.deepEqual(g.r,bag)
warp(g,17000,-89000);assert(!w.activeId(cache.id))
g=P.migrate(copy(g));warp(g,cache.x,cache.y)
assert.deepEqual(g.r,bag);assert.equal(g.taken[cache.id],1);assert.equal(g.work[tree.id],1)
harvest(tree,50);assert.equal(g.taken[tree.id],1);assert.equal(g.work[tree.id],undefined)
warp(g,72000,44000)
nextDay(g);assert.equal(g.taken[cache.id],1);assert.equal(g.taken[tree.id],1)
nextDay(g);assert.equal(g.taken[tree.id],undefined);assert.equal(g.taken[cache.id],1)
nextDay(g);assert.equal(g.taken[cache.id],undefined)
console.log('OK  Unloading, saving, visiting again and dawn regeneration preserve the harvest rules.')
for(let column of [-100,-2,-1,0,1,2,91]){
 const x=column*w.GAP,y=-21*N
 const crossings=w.rivers(x,y,790).find(q=>q.i===column).b
 assert(crossings.length>=1)
 for(let y of crossings){
  const u=w.stream(column,y)
  assert.equal(w.wet(u,y),false)
  assert.equal(w.wet(w.stream(column,y+30),y+30),true)
  const temp=P.start(76);warp(temp,w.stream(column,y+30),y+30)
  assert.equal(P.usePrompt(temp,temp.p[0]).cmd,'refill')
  P.setWorld(g.worldSeed)
 }
}
console.log('OK  River crossings, swimming and water prompts far from spawn.')
g=P.start(607001);g.r.fill(5000)
let x=-51*N,y=92*N
for(let i=0;i<60&&P.tentSpot(g,x,y);i++)x+=24
assert.equal(P.tentSpot(g,x,y),'')
warp(g,x,y);P.command(g,0,{k:'select',s:12});P.command(g,0,{k:'rotate'});P.command(g,0,{k:'build',x,y})
assert.equal(g.base.turn,3)
for(let n of w.list(x,y,150))g.taken[n.id]=g.day
P.command(g,0,{k:'fence',kind:'log'})
P.command(g,0,{k:'build',x:x-48,y:y+48,ex:x+48,ey:y+48})
assert.equal(g.walls.length,5)
assert.equal(D.mask(D.index(g.walls),x,y+48),10)
assert.equal(D.mask(D.index([{x,y,s:1}]),x+24,y-24*4096+24),0)
P.command(g,0,{k:'upgrade',key:'lvl'})
const door=P.doorway(g.base,8);warp(g,door.x,door.y)
P.command(g,0,{k:'action',cmd:'enter1'});assert.equal(g.p[0].z,1)
Object.assign(g.p[0],P.cabin.exit(g))
P.command(g,0,{k:'action',cmd:'leave'});assert.equal(g.p[0].z,0)
assert(P.d2(g.p[0],door)<14)
P.team(g,2);warp(g,50000,50000,1);warp(g,-90000,72000)
assert.equal(w.stats().chunks,59);assert(w.activeId('w'+w.key(w.index(x),w.index(y))+':1'))
const n=w.list(50000,50000,240).find(n=>n.k==='bush')
warp(g,n.x,n.y,1);g.r[3]=0
P.command(g,1,{k:'interact',id:n.id});run(g,2)
assert(g.taken[n.id])
g=P.migrate(copy(g));assert.equal(g.base.turn,3);assert.equal(g.walls.length,5)
assert(w.stats().chunks<=59)
P.command(g,0,{k:'skip'});run(g,90)
assert(g.enemies.length&&P.d2(g.enemies[0],g.base)<350)
console.log('OK  Remote home, rotated door, connected fences, two separated rangers, shared resources and camp defense.')
g=P.start(1234);P.command(g,0,{k:'skip'});run(g,90)
assert(g.enemies.length)
g.q=0
warp(g,-7300,-9800)
run(g,5)
assert.equal(g.kills,0)
assert.equal(g.day,2)
console.log('OK  A pursuit outside all active player areas cannot stall dawn for a traveling party.')
