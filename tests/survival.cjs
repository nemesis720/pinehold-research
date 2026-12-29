const P=require('../game/core'),assert=require('node:assert/strict')
P.rules.roads=false
const clone=g=>JSON.parse(JSON.stringify(g))
let g,p
const doIt=(k,opts={},i=0)=>P.command(g,i,{k,...opts})
const make=(tool,expect=g.kit[tool],i=0)=>doIt('forge',{tool,expect},i)
function step(n,input={}){for(let i=0;i<n;i++)P.tick(g,[input],1/60)}
function init(seed,avatar=0){g=P.start(seed);p=g.p[0];doIt('avatar',{avatar})}
function build(x=0,y=48){doIt('select',{s:12});doIt('build',{x,y});assert(g.base.built)}
function visit(){let {x,y}=P.companionAt(g);Object.assign(p,{x:x+15,y:y+10,z:0})}
function enter(){Object.assign(p,P.doorway(g.base,7));doIt('action',{cmd:'enter1'});assert.equal(p.z,1)}
function go(dest){
 doIt('go',{x:dest.x,y:dest.y,id:dest.id})
 for(let n=0;n<2400&&p.goal;n++)step(1)
 assert.ok(P.d2(p,dest)<35)
}
for(let seed of [0,592367,948237,1111,...Array.from({length:60},(_,n)=>5001+n*919)]){
 g=P.start(seed);p=g.p[0]
 assert.equal(p.avatar,null);assert.equal(p.tool,4)
 assert.deepEqual(g.kit,P.tools.map(()=>0));assert.deepEqual(g.r.slice(0,3),[0,0,0])
 assert(!g.base.built&&!g.walls.length&&!P.companionAt(g))
 for(let avatar of ['0',-1,null,2,1.5,{}])doIt('avatar',{avatar})
 assert.equal(p.avatar,null);step(5,{act:true});assert(!g.started)
 doIt('avatar',{avatar:seed%2});doIt('avatar',{avatar:1-seed%2});assert.equal(p.avatar,seed%2)
 const buddy=P.companionAt(g)
 assert.equal(buddy.avatar,1-p.avatar);assert.equal(buddy.z,0);assert(!P.wet(buddy.x,buddy.y))
 assert(P.d2(buddy,P.sites[2])<71)
 for(let tool=0;tool<4;tool++){doIt('equip',{tool});make(tool);assert.equal(p.tool,4)}
 step(85,{act:true})
 assert(g.r[0]>=3&&g.r[1]>=2)
 const old=g.r.slice();make(0,2);assert.deepEqual(g.r,old)
 make(0);assert.equal(p.tool,0);assert.equal(g.kit[0],1);assert.equal(g.r[0],old[0]-3)
 const after=g.r.slice();make(0,0);assert.deepEqual(g.r,after)
}
console.log('OK  64 maps. Unarmed resources, valid choices, dry companion location, no camp or unlocked gear.')
init(592367,1)
step(75,{act:true});make(0)
const tree=P.nodes.filter(n=>n.k==='pine'&&!g.taken[n.id]).sort((a,b)=>P.d2(a,p)-P.d2(b,p))[0]
go(tree);assert(g.taken[tree.id]);make(1);assert.equal(p.tool,1)
const rock=P.nodes.filter(n=>n.k==='rock'&&!g.taken[n.id]).sort((a,b)=>P.d2(a,p)-P.d2(b,p))[0]
go(rock);assert(g.taken[rock.id])
const wood=P.nodes.filter(n=>n.k==='oak'&&!g.taken[n.id]).sort((a,b)=>P.d2(a,p)-P.d2(b,p))[0]
doIt('equip',{tool:0});go(wood);assert(g.taken[wood.id]);go({x:0,y:48});build()
let buddy=P.companionAt(g);doIt('invite');assert(!g.companion.recruited)
go({x:buddy.x,y:buddy.y});assert.equal(P.usePrompt(g,p).cmd,'companion')
doIt('invite');assert(g.companion.recruited)
go(P.doorway(g.base,8));doIt('action',{cmd:'enter1'});assert.equal(p.z,1)
assert.equal(P.companionAt(g).z,1);assert(!g.over)
console.log('OK  Fresh solo run. Gathered, felled pine and oak, mined stone, pitched a tent, found and housed a companion.')
for(let avatar of [0,1]){
 init(753284,avatar);visit();doIt('invite');assert(!g.companion.recruited)
 g.r.fill(250);p.x=0;p.y=45;build()
 doIt('invite');assert(!g.companion.recruited)
 visit();doIt('invite');assert.equal(P.companionAt(g).id,avatar?0:28)
 enter();let c=P.companionAt(g);Object.assign(p,{x:c.x-12,y:c.y})
 assert.equal(P.usePrompt(g,p).cmd,'companion')
 assert.equal(c.z,1);assert(!P.cabin.solid(g,c.x,c.y))
 doIt('upgrade',{key:'lvl'})
 P.team(g,2);doIt('avatar',{avatar:1-avatar},1)
 P.team(g,1);g=P.migrate(clone(g));p=g.p[0];P.team(g,2)
 assert.equal(g.p[1].avatar,1-avatar);assert.equal(p.avatar,avatar)
 assert.equal(P.companionAt(g).avatar,1-avatar);assert.equal(g.companion.day,1)
 g.base.hp=0;step(2);assert(!g.base.built);assert(!P.companionAt(g));build();assert.equal(P.companionAt(g).z,1)
}
console.log('OK  Both genders, range and shelter checks, reconnect, persistence, home upgrade and shelter loss.')
for(let k=0;k<4;k++){
 init(31337);g.r.fill(500)
 if(k===3){make(k);assert(!g.kit[k]);build()}
 make(k);assert.equal(g.kit[k],1)
 P.team(g,2);doIt('avatar',{avatar:1},1)
 if(!g.base.built){make(k);assert.equal(g.kit[k],1);build()}
 for(let tier=2;tier<=5;tier++){
  if(tier>=3){
   assert(P.forgePlan(g,k).need);make(k);assert.equal(g.kit[k],tier-1)
   if(tier===3){
    require('./stocked.cjs').furnish(g)
    doIt('upgrade',{key:'lvl'});const layout=g.home.placed;g.home.placed=[]
    make(k);assert.equal(g.kit[k],tier-1);g.home.placed=layout
   }else g.village.rank=tier-3
  }
  const old=g.r.slice(),plan=P.forgePlan(g,k),dmg=P.strike(g,p)
  assert(plan.ready);g.r[0]=0;make(k);assert.equal(g.kit[k],tier-1);g.r[0]=old[0]
  make(k);make(k,tier-1,1)
  assert.equal(g.kit[k],tier);assert.equal(g.p[1].tool,4)
  assert(P.strike(g,p)>dmg);assert.deepEqual(g.r,old.map((v,i)=>v-(plan.cost[i]||0)))
  assert.equal(P.strike(g,p,4),4)
 }
 let before=g.r.slice()
 make(k);assert.deepEqual(g.r,before);assert.equal(P.forgePlan(g,k),null)
 doIt('equip',{tool:k},1);assert.equal(g.p[1].tool,k)
 let after=P.migrate(clone(g));assert.equal(after.kit[k],5)
}
console.log('OK  Every item and tier. Sequential gates, costs, rising damage, no duplicate co-op charges, cap and reload.')
init(9001);g.r.fill(225);build();delete g.kit;delete g.companion;delete p.avatar;p.tool=2
g=P.migrate(clone(g));assert(g.base.built);assert.deepEqual(g.kit,P.tools.map((_,k)=>Number(k<4)));assert.equal(g.p[0].tool,2)
assert.equal(g.p[0].avatar,null);doIt('avatar',{avatar:1});assert.equal(P.companionAt(g).avatar,0)
console.log('OK  v2.3 settlement and equipped bat preserved.')
