// The shared power grid, coal, solar plants, eclipses, the bow and worlds from before version 7.
'use strict'
const P=require('./stocked.cjs'),assert=require('node:assert/strict'),{R}=P
let g,p
const cmd=(k,c={},i=0)=>P.command(g,i,{k,...c}),step=(s,i=[{}])=>{for(let n=0;n<Math.round(s*60);n++)P.tick(g,i,1/60)}
const add=(s,x,y,o={})=>{const u=P.items[s],b={id:++g.bid,x,y,s,turn:0,kind:null,plus:false,hp:u.hp,max:u.hp,cd:0,hit:0,angle:0,paid:[...u.cost],...o};g.walls.push(b);return b}
const camp=()=>{g=P.start(6712);p=g.p[0];g.r=g.r.map(()=>500);cmd('select',{s:12});cmd('build',{x:0,y:0});g.base.lvl=5;g.started=true;g.r[R.coal]=0;g.town.land=8}
camp()
// Distance does not matter, coal does.
const turret=add(7,600,600),aid=add(8,-300,0),press=add(17,0,300),farms=[0,1,2,3].map(i=>add(11,24*i,-200)),house=add(10,-500,-500)
assert(!P.powered(g,turret));cmd('power',{op:'load',id:house.id});assert(!P.powered(g,turret))
g.r[R.coal]=12;cmd('power',{op:'feed'});cmd('power',{op:'load',id:house.id});assert.equal(house.fuel,10);assert.equal(g.r[R.coal],2)
assert.deepEqual([P.grid(g).make,P.grid(g).used,P.grid(g).need],[12,11,11]);assert(farms.every(b=>P.powered(g,b)))
// Too much demand switches off the group at the end of the list first.
const coil=add(18,300,300);assert(P.powered(g,coil)&&P.powered(g,press));assert(!P.powered(g,farms[3]))
cmd('power',{op:'up',group:3});cmd('power',{op:'up',group:3});cmd('power',{op:'up',group:3});assert(farms.every(b=>P.powered(g,b))&&!P.powered(g,press))
cmd('power',{op:'off',group:1});assert(!P.powered(g,aid)&&P.powered(g,press));cmd('power',{op:'off',group:1})
// One coal runs 12 power for 26 seconds.
const before=house.fuel,load=P.grid(g).used;step(13);assert(Math.abs(before-house.fuel-load/24)<.01,before-house.fuel)
house.fuel=.01;step(1);assert.equal(house.fuel,0);assert(!P.powered(g,turret));cmd('power',{op:'feed'});step(.1);assert(P.powered(g,turret));assert(house.fuel>1&&g.r[R.coal]===0)
// Sunlight saves coal, stops at night and during an eclipse.
const sun=add(69,-700,0);assert.equal(P.grid(g).sun,8);const f=house.fuel;step(5);assert(f-house.fuel<5*6.01/312+.001)
g.eclipse=g.day;g.shade=g.time+30;assert.equal(P.grid(g).sun,0);step(1);assert(g.ev.some(e=>e.k==='eclipse'));step(8);assert(g.enemies.some(e=>e.gloom))
g.shade=0;assert.equal(P.grid(g).sun,8);step(14);assert(!g.enemies.some(e=>e.gloom),'daylight burns shades')
sun.plus=true;g.night=true;assert.equal(P.grid(g).sun,5);assert.equal(P.moon(g).name,'Eclipse Moon')
g.r[R.core]=0;g.q=0;g.enemies=[];step(.05);assert.equal(g.day,2);assert(g.r[R.core]>=1)
// About one eclipse a week, never beside another or with a siege boss.
let n=0,days=0;for(const seed of [0,1,42,6712,592367]){let last=-9;for(let d=1;d<=300;d++,days++){const e=P.eclipse({worldSeed:seed,day:d});if(!e)continue;n++;assert(d>5&&d%5&&d-last>1);last=d}}
assert(days/n>5&&days/n<10,'one in '+days/n)
console.log('OK  Power by priority, coal, sunlight and an eclipse every '+(days/n).toFixed(1)+' days.')
// The bow: arrows are used, made and sometimes found again. Aimed shots fly straight.
g=P.start(6712);p=g.p[0];g.started=true;g.r=g.r.map(()=>0);Object.assign(p,{x:0,y:200,tool:6})
for(const q of P.nodes)g.taken[q.id]=1
const foe=(x,y,hp=500)=>{const e={k:2,x,y,step:0,z:0,hurt:0,cd:99,hp,max:hp,id:++g.serial};g.enemies.push(e);return e}
let e=foe(100,200);step(.1,[{act:true}]);assert.equal(g.arrows.length,0);assert(g.ev.some(q=>/Out of arrows/.test(q.a)))
g.r[0]=3;g.r[1]=1;cmd('fletch');assert.equal(g.r[16],10);cmd('fletch');assert.equal(g.r[16],10)
p.cd=0;step(.05,[{act:true}]);assert.equal(g.r[16],9);step(.6);assert(e.hp<500)
g.enemies=[];g.arrows=[];p.cd=0;P.tick(g,[{act:true,aim:Math.PI/2}],1/60);assert.equal(g.arrows.length,1);assert.equal(g.r[16]>7,true);const a=g.arrows[0];step(.2);assert(Math.abs(a.x)<.01&&a.y>240)
e=foe(0,310);step(.4);assert(e.hp<500,'an arrow in flight hits whoever steps in the way')
console.log('OK  Arrows cost wood, run out and hit what they meet.')
// Upstairs in the hospital and back.
camp();const ward=add(8,120,120);Object.assign(p,{x:120,y:182});assert.equal(P.usePrompt(g,p).cmd,'enter'+(1000+ward.id));cmd('action',{cmd:'enter'+(1000+ward.id)})
const foot=P.cabin.stairFoot();Object.assign(p,foot);cmd('action',{cmd:'upstairs'});assert.equal(p.z,1000000+ward.id);assert.equal(P.roomName(g,p.z),'Hospital · Upstairs')
P.migrate(g);assert.equal(g.p[0].z,1000000+ward.id);Object.assign(p,foot);cmd('action',{cmd:'downstairs'});assert.equal(p.z,1000+ward.id)
assert(!P.places.some(t=>t.z===2));assert.equal(P.everyPlace.length,6)
// A world from 6.5: small stations packed side by side, someone inside the old hospital.
camp();g.v=6;delete g.power;g.r.length=16;g.base.lvl=3
const old=[[8,72,48],[10,96,48],[17,120,48],[14,72,72],[9,96,72],[11,120,72]].map(([s,x,y])=>add(s,x,y));old[1].hp=40;old[1].max=175
g.rooms={2:{looted:false,seals:0,day:1}};p.z=2
const wood=g.r[0];g=P.migrate(JSON.parse(JSON.stringify(g)));p=g.p[0]
assert.equal(p.z,0);assert.equal(g.r.length,17);assert.equal(g.v,7);assert.deepEqual(g.rooms,{});assert.equal(g.walls.length,6);assert.equal(g.r[0],wood)
const cells=new Set();for(const b of g.walls)for(const c of P.town.plots(b.x,b.y,b.s)){const k=c.x+','+c.y;assert(!cells.has(k),'overlap at '+k);cells.add(k)}
const w=g.walls.find(b=>b.s===10);assert.equal(w.fuel,20);assert.equal(w.max,P.items[10].hp);assert(Math.abs(w.hp/w.max-40/175)<.01)
assert(g.news.startsWith('Moved'));const again=JSON.stringify(g.walls);P.migrate(g);assert.equal(JSON.stringify(g.walls),again)
console.log('OK  Hospital floors, and an old camp that opens with nothing lost and nothing overlapping.')
