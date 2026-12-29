'use strict'
const assert=require('node:assert/strict')
const P=require('./stocked.cjs'),D=require('../game/defense')
const atlas=require('../game/media/defenses.json')
const dirs=[[0,-24,1],[24,0,2],[0,24,4],[-24,0,8]]
const generated=new Set()
for(let m=0;m<16;m++){
 const near=dirs.map(([x,y,bit])=>({x,y,s:m&bit?1:2}))
 assert.equal(D.mask(D.index(near),0,0),m)
 assert.equal(D.mask(D.index([],near.filter(t=>t.s===1)),0,0),m)
 for(const kind of Object.keys(P.fences))for(const thorns of [false,true]){
  let name=D.key(kind,m,thorns),a=atlas.frames[name]
  assert(a&&a.side>0&&a.ax>0&&a.ax<1&&a.ay>0&&a.ay<1,name)
  generated.add(a.i)
 }
}
assert.equal(generated.size,77)
assert.notEqual(atlas.frames.spikes.i,atlas.frames.steelSpikes.i)
const g=P.daySix()
assert.deepEqual(g.r.slice(0,4),[415,90,10,108]);assert.equal(g.day,6)
assert.equal(P.moon(g).name,'Harvest Moon')
assert.equal(g.r.slice(4,7).reduce((a,b)=>a+b,0),19)
const grid=D.index(g.walls),corners=[]
for(const b of g.walls){
 if(b.s!==1)continue
 const mask=D.mask(grid,b.x,b.y)
 assert.equal(mask.toString(2).split('1').length-1,2)
 if(mask!==5&&mask!==10)corners.push(mask)
 assert(b.thorns)
}
assert.deepEqual(corners.sort((a,b)=>a-b),[3,6,9,12])
const cmd=c=>P.command(g,0,c)
let wall=P.at(g,-144,-96);assert.equal(wall.kind,'stone');g.r[P.R.steel]=4
cmd({k:'manage',id:wall.id,mode:'improve'})
assert.equal(wall.kind,'iron');assert(wall.thorns)
const save=P.migrate(JSON.parse(JSON.stringify(g)))
assert.deepEqual(save.walls,g.walls)
cmd({k:'manage',id:wall.id,mode:'salvage'})
assert.equal(D.mask(D.index(g.walls),wall.x,wall.y-24)&4,0)
cmd({k:'fence',kind:'log'});cmd({k:'build',x:wall.x,y:wall.y})
assert.equal(D.mask(D.index(g.walls),wall.x,wall.y-24)&4,4)
for(let plus of [false,true]){
 const q=P.daySix();q.walls=[];q.enemies=[]
 const x=48,y=-96
 P.command(q,0,{k:'select',s:2});P.command(q,0,{k:'build',x,y})
 assert.equal(q.walls.length,1)
 let trap=q.walls[0];assert.equal(trap.s,2)
 if(plus)P.command(q,0,{k:'manage',id:trap.id,mode:'improve'})
 assert.equal(trap.plus,plus)
 const foe={z:0,x,y,k:0,hp:80,max:80,hurt:0,id:1,cd:1,attack:0,step:0}
 q.enemies.push(foe)
 P.tick(q,[{}],1/60)
 assert.equal(foe.hp,80-(plus?36:22));assert.equal(trap.hp,trap.max-3)
 P.tick(q,[{}],1/60)
 assert.equal(foe.hp,80-(plus?36:22))
}
console.log('OK  16 neighbor masks, 77 wall views, end caps, bends, demolition, upgrades, spike damage and cooldown.')
