'use strict'
const P=require('../game/core.js'),assert=require('node:assert/strict')
P.rules.roads=false
const g=P.townTour(1),L=P.land,a=g.p[0]
const kinds=[1,2,3,5,10,11,19,20,21,22,27,30]
g.walls=[]
for(let i=-9;i<=9;i++)for(let j=-8;j<=8;j++){
 const id=++g.bid
 g.walls.push({id,x:i*72+24,y:j*72-24,s:kinds[id%kinds.length],hp:400,max:400,plus:!(id%5),angle:0,cd:0,hit:0})
}
function compare(){
 const random=P.rnd(1001)
 const check=(x,y)=>{
  assert.equal(P.at(g,x,y),g.walls.find(b=>P.town.covers(b,x,y)))
 }
 for(let i=0;i<1200;i++)check(random()*1550-775,random()*1550-775)
 for(const b of g.walls){
  check(b.x,b.y)
  check(b.x-12,b.y+12)
 }
}
compare()
for(const b of g.walls)if(b.s===10){b.plus=!b.plus;if(b.id%7===0)b.hp=0}
compare()
g.walls=g.walls.slice().reverse().slice(27)
compare()
console.log('OK  Building footprints match an exhaustive scan after removal, damage and upgrades.')
const position=(x,y)=>{a.x=x;a.y=y;L.sync(g)}
position(1,-1);position(-1,-1);position(-1,1);position(1,1)
const start=L.stats().builds
for(let i=0;i<250;i++)position(i%2?-1:1,i%4<2?-1:1)
assert.equal(L.stats().builds,start)
for(let i=0;i<128;i++){
 position(26*i,42*i);L.warmEdge(a)
 assert(L.stats().cached<=16&&L.stats().chunks<=34)
}
console.log('OK  250 returns at a chunk corner with no regeneration. Nearby chunk history stays bounded on a long walk.')
