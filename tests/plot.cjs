const P=require('./stocked.cjs'),A=require('../game/media/architecture.json'), assert=require('node:assert/strict')
const shot=['lodge','hall','keep','citadel','press','coil','hospital','mart','outpost','bunker','crypt','mine','rune','bridge','valve','charm','core','pavers','vent','ironGate']
assert.equal(Object.keys(A).length,145)
for(const name of shot){
 const m=A[name];assert(m&&m.length>0&&m.turns.length===4)
 for(const [x,y,s] of m.turns)assert(x>0&&x<1&&y>0&&y<1.2&&s>0)
}
const clone=x=>JSON.parse(JSON.stringify(x))
for(let seed of [0,1,592367,91811]){
 let g=P.start(seed)
 for(let q of P.places){
  const c=P.pad(q)
  assert(c.x%24===0&&c.y%24===0)
  assert.deepEqual(P.doorway(q),{x:c.x,y:c.y+36})
 }
}
for(let initial=0;initial<4;initial++){
 const g=P.start(),p=g.p[0]
 const send=(k,o={})=>P.command(g,0,{k,...o})
 g.r.fill(2000)
 send('select',{s:12})
 for(let j=0;j<initial;j++)send('rotate')
 send('build',{x:0,y:0})
 assert(g.base.built)
 assert.equal(g.base.turn,initial%2?3:0)
 for(let k=0;k<4;k++){
  let r=(initial+k)%2?3:0
  const center=P.pad(g.base);assert.deepEqual(center,{x:0,y:-24})
  assert.deepEqual(P.doorway(g.base),[{x:0,y:12},{x:-36,y:-24},{x:0,y:-60},{x:36,y:-24}][r])
  for(let y=-48;y<=0;y+=24)for(let x=-24;x<=24;x+=24)assert.equal(P.spot(g,x,y,17),'Occupied')
  const step=P.doorway(g.base,8)
  p.x=-step.x;p.y=-48-step.y
  send('go',step)
  for(let t=0;t<240&&p.goal;t++)P.tick(g,[{}],1/60)
  assert(P.d2(p,step)<3&&!p.goal)
  assert.equal(P.usePrompt(g,p)?.cmd,'enter1')
  send('action',{cmd:'enter1'});assert.equal(p.z,1)
  Object.assign(p,P.cabin.exit(g));send('action',{cmd:'leave'})
  assert.equal(p.z,0);assert(!P.inside(p,g.base));assert(P.d2(p,step)<14)
  send('upgrade',{key:'lvl'});assert.equal(g.base.turn,r)
  send('rotate',{id:'home'});assert.equal(g.base.turn,r?0:3)
  assert.equal(P.migrate(clone(g)).base.turn,g.base.turn)
 }
 P.team(g,2)
 const pt={x:0,y:48}
 for(let n of P.nodes)if(P.d2(pt,n)<62)g.taken[n.id]=1
 send('select',{s:17});send('rotate')
 const original=g.r.slice()
 P.command(g,1,{k:'select',s:17})
 assert.equal(g.p[1].placing,0)
 assert.equal(g.p[0].placing,3)
 send('build',pt)
 P.command(g,1,{k:'build',...pt})
 send('build',pt)
 assert.equal(g.walls.length,1)
 let press=P.at(g,0,48)
 assert.equal(press.turn,3)
 assert.equal(original[0]-g.r[0],P.items[17].cost[0])
 P.command(g,1,{k:'rotate',id:press.id})
 assert.equal(press.turn,0)
 send('manage',{mode:'improve',id:press.id})
 assert(press.plus);assert.equal(press.turn,0)
 const re=P.migrate(clone(g));assert.equal(re.walls[0].turn,0)
}
let old=P.daySix(),walls=old.walls.map(b=>[b.id,b.x,b.y])
for(let b of old.walls)delete b.turn
delete old.base.turn
let load=P.migrate(clone(old))
assert.equal(load.base.turn,0)
assert.deepEqual(load.walls.map(b=>[b.id,b.x,b.y]),walls)
console.log('OK  20 assets, four source views and two playable facings, 3 × 3 plots, 16 approach paths, co-op, old saves, rotations, upgrades and duplicate checks.')
