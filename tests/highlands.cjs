const P=require('./stocked.cjs'),assert=require('node:assert/strict')
const meta=require('../game/media/town.json'),L=P.land
const rendered=Object.values(meta).filter(o=>o.mesh)
assert.equal(rendered.length,11)
assert(!meta.sakura.mesh)
for(const [key,d] of Object.entries(meta)){
 if(!d.mesh)continue
 assert.equal(d.turns.length,4)
 assert(d.triangles>0)
 const span=d.mesh[0]===1?24:72
 assert(d.dim[0]<=span+.001&&d.dim[2]<=span+.001,key+' stays on its plot')
 for(const [x,y,scale] of d.turns){
  assert(Math.abs(.5-x)<.08&&y>.45&&y<1&&scale>0,key+' grounded on center')
 }
}
console.log('OK  11 isolated models, four pivots each, inside the original one- and nine-tile footprints.')
assert.equal(L.GAP/24,352)
assert.equal(L.water.interval/24,448)
let snowy=false,seenSnowTrees=0,samples=0
for(const seed of [0,1,42,6712,592367,962883]){
 const g=P.start(seed)
 const check=(i,j,di,dj)=>{
  const left=L.get(i,j),right=L.get(i+di,j+dj)
  const a=L.climate(left),b=L.climate(right),u=L.water.block(i,j),v=L.water.block(i+di,j+dj)
  for(let n=0;n<73;n++)for(let h=2;h<=6;h++){
   const k=di?n*73+h:h*73+n,l=k+(di?64:64*73)
   for(let j=0;j<4;j++)assert(Math.abs(a[4*l+j]-b[k*4+j])<.0002,'climate gutter')
   assert(Math.abs(Math.max(-64,Math.min(15,u[l]))-Math.max(-64,Math.min(15,v[k])))<.025,'shore gutter '+[seed,i,j,di,n,h,u[l],v[k]])
   samples++
  }
  for(const n of left.items)if(n.k==='pine'||n.k==='oak'){
   assert.equal(n.biome,L.habitatAt(n.x,n.y).type)
   if(n.biome===4)seenSnowTrees++
  }
 }
 for(const i of [-3,-2,-1,0,1,2]){
  check(i,-1,1,0);check(-1,i,0,1)
  check(i,1,1,0);check(1,i,0,1)
 }
 for(const k of [-1,0])for(let x=-1100;x<1100;x+=3){
  const y=L.water.branch(k,x)
  assert(Math.abs(L.water.branch(k,x-3)+L.water.branch(k,x+3)-2*y)<.6,'abrupt bend')
 }
 const m=L.nearbyRidges(0,0,4200).find(m=>m.kind==='main')
 assert.deepEqual(P.pad(P.room(7)),{x:m.x,y:m.y})
 assert(!L.elevation&&!L.unproject&&!L.onSlope)
 for(let r=0;r<m.radius;r+=2)assert(L.shore(m.x,m.y+r)>0)
 // Sample remote biome boundaries, including negative world coordinates.
 for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
  for(let n=100;n<=1000;n+=2){
   const x=n*24*dx,y=n*24*dy
   if(!L.habitatAt(x,y).type)continue
   const i=L.index(x),j=L.index(y)
   check(i,j,dx!==0?1:0,dx!==0?0:1)
   check(i-1,j,1,0);check(i,j-1,0,1)
   break
  }
 }
 const frost=L.regions(0,0,4)[0]
 check(L.index(frost.x),L.index(frost.y),1,0)
 const q=L.get(L.index(frost.x),L.index(frost.y))
 snowy||=q.items.some(a=>a.k==='pine'&&a.biome===4)
 for(const lake of L.water.lakes(0,0,6000)){
  const R=Math.max(lake.rx,lake.ry)*1.16+50
  assert(L.shore(lake.x,lake.y)<0)
  for(let a=0;a<90;a++){
   const x=lake.x+Math.cos(a*Math.PI/45)*R,y=lake.y+Math.sin(a*Math.PI/45)*R
   assert(L.shore(x,y)>8,'dry ring around '+lake.name)
  }
 }
}
assert(snowy&&seenSnowTrees>0)
console.log('OK ',samples,'shared climate and bank samples, flat ground, separate lakes and',seenSnowTrees,'snow trees.')
let g=P.start(6712)
P.team(g,2)
// Only the land around the players is loaded, so walk outward until a trail mine shows up.
let mine=null
for(let r=0;r<9000&&!mine;r+=700)for(let a=0;a<8&&!mine;a++){
 for(const p of g.p)Object.assign(p,{x:Math.cos(a*Math.PI/4)*r,y:Math.sin(a*Math.PI/4)*r,z:0})
 L.sync(g);mine=L.nearbyRidges(g.p[0].x,g.p[0].y,1500).find(m=>m.kind==='remote')
}
assert(mine?.door)
const entrances=[mine.door,P.room(7)]
for(const [i,p] of g.p.entries())Object.assign(p,P.doorway(entrances[i],6))
L.sync(g)
for(const [i,p] of g.p.entries()){
 assert.equal(P.usePrompt(g,p).cmd,'enter7')
 P.command(g,i,{k:'action',cmd:'enter7'})
 assert.equal(p.z,7)
 assert.equal(P.entry(g,9,p).x,entrances[i].x)
}
const str=JSON.stringify(g)
P.start(42)
g=P.migrate(JSON.parse(str))
for(const [i,p] of g.p.entries()){
 Object.assign(p,{x:0,y:130})
 P.command(g,i,{k:'action',cmd:'leave'})
 assert.equal(p.z,0);assert(!p.mineReturn)
 assert.deepEqual({x:p.x,y:p.y},P.doorway(entrances[i],8,i?13:-13))
}
console.log('OK  Two players entered through separate mountain doors, saved, reloaded and returned to their individual entrances.')

