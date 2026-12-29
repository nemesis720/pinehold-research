'use strict'
const assert=require('node:assert/strict'),P=require('./stocked.cjs')
const copy=x=>JSON.parse(JSON.stringify(x))
let g=P.start()
const cmd=(k,data={},i=0)=>P.command(g,i,{k,...data})
const step=(frames=1,input={})=>{for(let i=0;i<frames;i++)P.tick(g,[input,{}],1/60)}
const set=(tool,i=0)=>cmd('equip',{tool},i)
P.team(g,2)
assert.deepEqual(g.p.map(p=>p.look),[0,0])
assert.equal(P.looks.length,8)
for(let look=1;look<8;look++){
 cmd('look',{look});cmd('look',{look},1)
 assert.deepEqual(g.p.map(p=>p.look),[0,0]);assert(!P.validLook(look))
}
set(3);set(1,1);cmd('backpack',{shown:false},1)
for(const id of [-2,12,999,'3',null,1.5,NaN,{},Infinity,undefined])set(id)
assert.equal(g.p[0].tool,3);assert(g.p[0].packShown)
assert.equal(g.started,false)
P.team(g,1);g=P.migrate(copy(g));P.team(g,2)
assert.deepEqual(g.p.map(p=>[p.look,p.tool,p.packShown]),[[0,3,true],[0,1,false]])
P.team(g,1)
for(let p of [g.p[0],g.reserved]){delete p.packShown;delete p.tool;p.look=6}
delete g.village
g=P.migrate(copy(g));P.team(g,2)
assert.deepEqual(g.p.map(p=>[p.look,p.tool,p.packShown]),[[0,0,true],[0,0,true]])
assert.deepEqual(g.village,{rank:0,used:{}})
console.log('OK  Survivor-only seats, independent equipment, reconnect, invalid tool IDs and legacy save conversion.')
for(let k=0;k<5;k++){
 g=P.start();let p=g.p[0];set(k)
 const dummy={id:81,k:0,x:p.x+11,y:p.y,z:0,hp:100}
 g.enemies=[dummy];cmd('attack')
 assert.equal(100-dummy.hp,[28,10,32,34,4][k])
 set((k+1)%5);cmd('attack');assert.equal(100-dummy.hp,[28,10,32,34,4][k],'switching cannot reset cooldown')
 for(let lvl=1;lvl<7;lvl++){
  g.base.axe=lvl;p.skills[0]=1;g.relics[12]=1
  let hits=[3,2,0,1,4].map(n=>P.strike(g,p,n))
  assert(hits.every((v,i)=>v>0&&(!i||hits[i-1]>v)))
 }
}
for(const [kind,allowed] of Object.entries({pine:0,oak:0,ore:1,rock:1,bush:-1,chest:-1,cache:-1})){
 for(let k=0;k<5;k++){
  g=P.start();const n=P.nodes.find(t=>t.k===kind&&!g.taken[t.id]),p=g.p[0]
  assert(n,kind);Object.assign(p,{x:n.x+3,y:n.y});set(k)
  cmd('interact',{id:n.id});step(100)
  const ok=k===allowed||allowed<0
  assert.equal(Boolean(g.taken[n.id]),ok,kind+' / '+k)
  assert(!g.work[n.id]);assert.equal(p.harvest,null)
  if(!ok){
   cmd('go',{x:n.x,y:n.y,id:n.id});step(30)
   assert(!g.work[n.id]&&!g.taken[n.id]&&!p.goal&&p.harvest===null)
  }
 }
}
console.log('OK  All five melee outcomes, cooldowns, damage upgrades and 35 resource/tool pairings.')
g=P.start();g.r.fill(5000)
function put(s,x,y){
 cmd('select',{s});cmd('build',{x,y})
 if(s===12)return
 const b=P.at(g,x,y)
 assert.equal(b?.s,s,'Place '+s+' @ '+x+','+y+'')
 return b
}
function build(s){
 for(let r=1;r<=11;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
  if(Math.max(Math.abs(i),Math.abs(j))!==r)continue
  let x=i*24,y=j*24
  if(Math.abs(x)<=96&&y>=-120&&y<=96&&!P.spot(g,x,y,s))return put(s,x,y)
 }
 throw Error('No plot')
}
put(12,0,0);cmd('upgrade',{key:'lvl'})
// Clear a test site for a complete rectangular perimeter.
for(const n of P.nodes)if(Math.abs(n.x)<235&&Math.abs(n.y)<235)g.taken[n.id]=g.day
cmd('promote',{expect:0});assert.equal(g.village.rank,0)
for(let j=1;j<=7;j++){
 const b=build(P.jobs[j].s)
 cmd('assign',{role:j%7+1,id:b.id,expect:0});assert(!b.resident)
 cmd('assign',{role:j,id:b.id,expect:0})
 assert.equal(P.post(g,j),b)
}
// Those whose workplace has a room are inside it.
assert.equal(P.residents(g).length+g.walls.reduce((n,b)=>n+P.insiders(g,P.inner.zOf(b)).length,0),7)
assert(P.insiders(g,P.inner.zOf(P.post(g,1))).some(q=>q.id===1))
assert.equal(P.progress(g).staff,7)
const radius=P.radius(g);cmd('promote',{expect:0});assert.equal(g.village.rank,1);assert.equal(P.radius(g),radius+24)
cmd('upgrade',{key:'lvl'});const gate=put(20,0,144),sections=[]
for(let x=-6;x<=6;x++)for(let y=-7;y<=6;y++)if((Math.abs(x)===6||y===-7||y===6)&&(x||y!==6))sections.push(put(1,x*24,y*24))
assert(P.enclosed(g))
cmd('promote',{expect:0});assert.equal(g.village.rank,1)
cmd('promote',{expect:1});assert.equal(g.village.rank,2)
cmd('upgrade',{key:'lvl'});cmd('upgrade',{key:'lvl'})
cmd('promote',{expect:2});assert.equal(g.village.rank,2)
for(let b of sections)cmd('manage',{id:b.id,mode:'improve'})
const side=sections.find(b=>b.x===144&&b.y===0)
side.hp=0
assert(!P.enclosed(g));cmd('promote',{expect:2});assert.equal(g.village.rank,2)
side.hp=side.max
cmd('promote',{expect:2});assert.equal(g.village.rank,3)
assert(!P.progress(g).ready)
P.team(g,2)
// Trades need room in the stores.
g.r=g.r.map(()=>150)
const place=(b,i=0)=>Object.assign(g.p[i],{x:b.x,y:b.y,z:0})
for(let role=1;role<=7;role++){
 const b=P.post(g,role),order={id:b.id,role,day:g.day}
 const{get,give}=P.jobs[role],before=g.r.slice()
 place({x:450,y:250});cmd('trade',order);assert.deepEqual(g.r,before)
 place(b);place(b,1);g.p[0].z=1;cmd('trade',order);assert.deepEqual(g.r,before)
 place(b);g.r.fill(0);cmd('trade',order);assert(!g.village.used[role])
 g.r=before.slice();cmd('trade',order);cmd('trade',order,1)
 assert.deepEqual(g.r,before.map((v,i)=>v+(get[i]||0)-(give[i]||0)))
}
let old=P.post(g,1),second=build(8)
cmd('assign',{id:second.id,role:1,expect:0});assert.equal(P.post(g,1),old)
cmd('assign',{id:second.id,role:1,expect:old.id});assert(!old.resident);assert.equal(P.post(g,1),second)
cmd('assign',{id:second.id,role:1,expect:second.id,release:true});assert(!P.post(g,1))
cmd('assign',{id:old.id,role:1,expect:0});place(old)
g=P.migrate(copy(g))
assert.equal(P.progress(g).staff,7);assert.equal(g.village.rank,3)
const bag=g.r.slice()
cmd('trade',{id:old.id,role:1,day:g.day});assert.deepEqual(g.r,bag)
g.p[0].hp=25;g.base.hp-=90
const hp=g.base.hp
for(const k of P.bulk)g.r[k]=0
g.night=true;g.enemies=[];g.q=0;step()
assert.equal(g.day,2);assert.equal(g.p[0].hp,80);assert.equal(g.base.hp,hp+40)
assert.equal(g.lastYield[0],20);assert(g.lastYield[3]>=10);assert.equal(g.lastYield[2],3);assert.equal(g.lastYield[8],1)
cmd('trade',{id:old.id,role:1,day:1});assert(!g.village.used[1])
cmd('trade',{id:old.id,role:1,day:2});assert.equal(g.village.used[1],2)
cmd('manage',{id:old.id,mode:'salvage'});assert(!P.post(g,1))
P.post(g,3).hp=0;step();assert(!P.post(g,3));assert.equal(P.progress(g).staff,5)
console.log('OK  Seven workstations, concurrent trades, reassignment, destroyed posts, yield, daily reset and all city milestones.')
