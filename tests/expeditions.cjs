'use strict'
const P=require('./stocked.cjs'),D=require('../game/delves'),R=require('../game/regions'),assert=require('node:assert/strict')
const copy=a=>JSON.parse(JSON.stringify(a))
const state=()=>JSON.stringify([P.places,P.sites,P.nodes,P.bridges,P.trails,[-555,-44,11,367,499].map(P.river)])
const original=state(),seen=new Set()
for(const seed of [1,177,592367,4444,999999]){
 const g=P.start(seed),s=state()
 assert(!seen.has(s));seen.add(s)
 P.command(g,0,{k:'restore'});assert.ok(g.base.built)
 assert.equal(g.worldSeed,seed)
 g.taken[49]=2
 P.start(0);assert.equal(original,state())
 const a=P.migrate(copy(g));assert.equal(a.taken[49],2);assert.equal(state(),s)
 assert.equal(a.relics[12],undefined)
}
for(let i=1;i<=Number(process.env.SEED_CHECKS||96);i++){
 const seed=i*7919%999999||1
 const a=R.make(seed,P)
 assert.equal(a.locations.length,10)
 assert.equal(a.bridges.length,3)
 assert.equal(a.nodes.filter(q=>q.k==='cache').length,4)
 assert.equal(a.nodes.filter(q=>q.quarry).length,5)
 for(const [j,n] of a.nodes.entries())assert.equal(n.id,j)
 for(const p of a.locations){
  assert(Math.abs(p.x-a.river(p.y))>140)
  assert(!a.nodes.some(n=>n.k==='chest'&&Math.abs(n.x-p.x)<64&&Math.abs(n.y-p.y)<60))
 }
 for(const br of a.bridges)assert(a.trails.find(t=>t[0][1]===br&&t[1][1]===br&&Math.abs(t[0][0]-t[1][0])>105))
}
console.log('OK  Repeatable layouts, distinct world seeds, connected bridges, 10 separated sites, multiple saves and classic restoration.')
let g,p
function cmd(k,extra={},i=0){P.command(g,i,{k,...extra})}
function step(n,input=[]){while(n--)P.tick(g,input,1/60)}
function use(expected,i=0){
 const q=P.usePrompt(g,g.p[i])
 assert.equal(q?.cmd,expected,[g.p[i].z,g.p[i].x,g.p[i].y,q?.cmd,expected])
 cmd('action',{cmd:expected},i)
}
const foot=[136,-41]
function walk(u,v){
 const x=u*D.S,y=v*D.S
 cmd('go',{x,y})
 for(let t=0;t<700&&p.goal;t++){
  step(1)
  assert.ok(!D.solid(g.rooms[p.z],p.x,p.y))
 }
 assert(P.d2(p,{x,y})<3.1,'navigation '+[g.worldSeed,p.z,x,y,p.x,p.y])
}
function fight(){
 const z=p.z
 let frames=0
 while(g.enemies.some(e=>e.z===z)&&frames++<2600){
  const foe=g.enemies.filter(e=>e.z===z).sort((a,b)=>P.d2(p,a)-P.d2(p,b))[0]
  if(foe&&p.chase!==foe.id)cmd('chase',{id:foe.id})
  if(p.hp<55)cmd('eat')
  step(1,[{act:true}])
  assert(!g.over&&!p.dead,'death '+[z,g.worldSeed])
  for(const e of g.enemies)assert.ok(!D.solid(g.rooms[e.z],e.x,e.y))
 }
 assert(!g.enemies.some(e=>e.z===z),'room not cleared '+[z,g.worldSeed,p.x,p.y,JSON.stringify(g.enemies)])
}
function claim(){
 walk(0,-59);use('open')
 const r=g.r.slice()
 cmd('action',{cmd:'open'});assert.deepEqual(g.r,r)
}
for(const seed of [0,1,15,592367,19332,754101,999999,71,113,1963,7765,514,37,3])for(const dest of [6,7]){
 g=P.start(seed);p=g.p[0];g.base.axe=5;g.r[3]=60;g.kit.fill(2)
 let site=P.room(dest)
 Object.assign(p,{x:site.x,y:site.y+12});use('enter'+dest)
 fight();claim();walk(...foot);use('down');assert.equal(p.z,D.next(dest))
 fight();claim();walk(...foot);use('down');assert.equal(p.z,dest+2)
 fight();claim()
 walk(...foot);use('sealed')
 cmd('action',{cmd:'down'});assert.equal(p.z,dest+2)
 walk(-119,32);use('seal0')
 let s=copy(g);g=P.migrate(s);p=g.p[0]
 walk(119,32);use('seal1')
 walk(-127,-72);use('vault');assert.equal(p.z,dest+4)
 fight();claim();walk(-143,74);use('up')
 assert.equal(g.rooms[p.z].seals,3)
 walk(...foot);use('down');assert.equal(D.depth(p.z),4);fight();claim();walk(...foot);use('boss');assert.equal(p.z,dest+6)
 let boss=g.enemies.find(x=>x.boss)
 assert.ok(boss);boss.smash=.65;step(1);assert.ok(boss.mark)
 fight();claim();assert.ok(g.relics[dest+6])
 walk(0,85);use('leave');assert.equal(p.z,0);assert.equal(p.y,site.y+20)
}
console.log('OK  28 full combat routes including incoming hits, chasing, locked doors, saving between seals, vaults, bosses and relics.')
g=P.start(592367);p=g.p[0];P.team(g,2)
for(const a of g.p)Object.assign(a,{x:P.room(3).x,y:P.room(3).y+15})
use('enter3');use('enter3',1)
for(const a of g.p)Object.assign(a,{x:-183,y:52})
const stock=g.r[7];use('supply');cmd('action',{cmd:'supply'},1);assert.equal(g.r[7],stock+3)
const q=g.rooms[3].plan.blocks[0]
assert(!D.clear(g.rooms[3],{x:q.x-50,y:q.y},{x:q.x+50,y:q.y}))
console.log('OK  Cover blocks attacks and two seats can only take one shared bonus.')
g=P.start(592367);p=g.p[0];cmd('select',{s:12});cmd('build',{x:0,y:0});g.r.fill(200);g.base.lvl=3
const build=(s,x,y)=>{
 cmd('select',{s});cmd('build',{x,y});const b=g.walls.at(-1)
 assert.equal(b?.s,s,[s,x,y,P.spot(g,x,y,s)])
 return b
}
for(let n of P.nodes)if(Math.abs(n.x)<240&&Math.abs(n.y)<240)g.taken[n.id]=g.day
let gen=build(10,-96,-72);gen.fuel=20
const buildings=[]
for(let [i,s] of [13,14,15,16,17,18,19,20].entries()){
 const b=build(s,...[[-120,48],[-48,72],[0,48],[24,48],[72,96],[120,48],[0,96],[72,24]][i]);buildings.push(b)
 const paid=g.r.slice(),tier=P.nextTier(b)
 cmd('manage',{mode:'improve',id:b.id})
 assert(b.plus);tier.cost.forEach((n,j)=>assert.equal(g.r[j],paid[j]-(n||0)))
}
const [barrel,winch,fire,lantern,press,coil,road,gate]=buildings
assert(P.powered(g,press)&&P.powered(g,coil))
g.night=true;g.q=0;g.r[7]=2;for(const k of P.bulk)g.r[k]=0;let r=g.r.slice();step(1)
for(let [i,n] of [[1,14],[2,4],[4,1],[5,1],[7,4]])assert.equal(g.r[i],r[i]+n)
Object.assign(p,{x:fire.x,y:fire.y,hp:80,heat:45});step(61);assert(p.hp>80&&p.heat>45)
Object.assign(p,{x:gate.x,y:gate.y});step(14);assert.equal(gate.open,1)
Object.assign(p,{x:road.x,y:road.y});const slow=copy(g);slow.walls=slow.walls.filter(b=>b.s!==19);step(5,[{x:1}]);for(let j=0;j<5;j++)P.tick(slow,[{x:1}],1/60);assert(Math.abs(p.x-1.45*slow.p[0].x)<1e-6)
Object.assign(p,{x:190,y:190});step(16);assert.equal(gate.open,0)
g.enemies=[{k:0,x:coil.x+60,y:coil.y,step:0,z:0,hurt:0,cd:1,hp:55,max:55,id:17}]
step(1);assert.equal(g.enemies[0].hp,17)
cmd('manage',{id:gen.id,mode:'salvage'});assert.equal(P.powered(g,press),false)
for(const b of buildings)cmd('manage',{id:b.id,mode:'salvage'})
assert.equal(g.walls.length,0)
console.log('OK  Eight structures, upgrades, rates, powered chain shock, gate, road, healing and salvage.')
