/* Run with node tests/frontier.cjs. All checks use the browser and LAN simulation. */
'use strict';
const P=require('./stocked.cjs'),assert=require('node:assert/strict');
let g,p;
const start=()=>{g=P.start();p=g.p[0]};
function cmd(k,args={},i=0){P.command(g,i,{k,...args})}
function step(n=1,input=[]){for(let i=0;i<n;i++)P.tick(g,input,1/60)}
function build(s,x,y){cmd('select',{s});cmd('build',{x,y});return P.at(g,x,y)}
function nearby(action,i=0){
 const opt=P.usePrompt(g,g.p[i]);assert.equal(opt?.cmd,action);cmd('action',{cmd:action},i)
}
function stand(t,i=0){g.p[i].x=t.x;g.p[i].y=t.y}
const dawn=()=>{g.night=true;g.enemies=[];g.q=0;step()};
start();P.team(g,2);build(12,24,0);nearby('enter1',1);assert.equal(g.p[1].z,1);
start();assert.ok(!g.base.built&&!g.walls.length);
step(20);assert.equal(g.time,0);
build(12,-216,0);assert.equal(g.r[0],28);assert.equal(g.base.built,false);
build(12,600,0);assert.equal(g.r[0],28);
P.team(g,2);
stand({x:360,y:-86});build(12,360,-120);assert.equal(g.base.x,360);assert.equal(g.base.y,-120);
assert.equal(g.base.lvl,0);assert.equal(g.r[0],20);
cmd('select',{s:12},1);cmd('build',{x:0,y:0},1);assert.equal(g.r[0],20);
nearby('enter1');assert.equal(p.z,1);assert.equal(g.p[1].z,0);
stand({x:-90,y:-32});p.hp=40;p.heat=11;nearby('rest');assert.equal(p.hp,90);assert.equal(p.heat,100);
stand({x:90,y:-22});p.thirst=15;nearby('tank');assert.equal(g.r[7],8);assert.equal(p.thirst,100);
let migrated=P.migrate(JSON.parse(JSON.stringify(g)));assert.equal(migrated.p[0].z,1);assert.equal(migrated.base.x,360);
stand({x:0,y:83});nearby('leave');assert.equal(p.z,0);assert.equal(p.y,-100);
g.r.fill(100);cmd('upgrade',{key:'lvl'});assert.equal(g.base.hp,320);assert.equal(g.base.x,360);
console.log('OK  Empty start, illegal sites, moved base, single ownership, shelter services and saved rooms.');
start();build(12,0,0);g.r.fill(200);cmd('fence',{kind:'rail'});
for(const n of P.nodes)if(Math.abs(n.x)<160&&Math.abs(n.y)<130)g.taken[n.id]=1
cmd('build',{x:-96,y:-72,ex:-72,ey:24,bend:true});
assert.equal(g.walls.length,6);assert.equal(g.r[0],188);cmd('undo');assert.equal(g.r[0],200);assert.equal(g.walls.length,0);
let farm=build(11,-24,24),bench=build(9,0,24),aid=build(8,72,72),turret=build(7,-72,-24);
assert.ok(farm&&bench&&aid&&turret);assert.equal(P.powered(g,turret),false);
let gen=build(10,-72,72);gen.fuel=20;assert.ok(P.powered(g,turret)&&P.powered(g,aid));
g.r[3]=20;let food=g.r[3];dawn();assert.equal(g.r[3],food+6);g.r.fill(200);assert.equal(P.undoable(g,p),false);
stand(aid);p.infection=89;p.hp=41;cmd('station',{id:aid.id});assert.equal(p.infection,0);assert.equal(p.hp,100);
stand(bench);for(let [recipe,index] of [[0,8],[1,4],[2,5]]){
 let n=g.r[index];cmd('station',{id:bench.id,recipe});assert.equal(g.r[index],n+1)
}
cmd('upgrade',{key:'lvl'});cmd('upgrade',{key:'lvl'});
for(let b of [farm,aid,gen,turret,bench]){cmd('manage',{mode:'improve',id:b.id});assert.ok(b.plus)}
let monster={x:-146,y:-30,cd:1,hp:150,max:150,hurt:0,step:0,z:0,k:0,face:1,id:++g.serial};
g.enemies=[monster];step(27);assert.ok(monster.hp<=114);
cmd('manage',{mode:'salvage',id:gen.id});assert.ok(!P.powered(g,turret));
console.log('OK  Corner undo, powered farming, clinic, recipes, turret fire, generator removal and all station upgrades.');
for(const dest of P.places){
 start();P.team(g,2);stand({x:dest.x,y:dest.y+15});nearby('enter'+dest.z);
 assert.equal(p.z,dest.z);assert.equal(g.enemies.length,dest.mob.length);
 stand({x:dest.x,y:dest.y+15},1);nearby('enter'+dest.z,1);assert.equal(g.enemies.length,dest.mob.length);
 stand({x:0,y:-88});nearby('guard');assert.ok(!g.rooms[p.z].looted);
 p.hp=100;g.base.axe=6;step(450,[{act:true},{act:true}]);
 assert.ok(!g.enemies.length,dest.name+' not cleared');stand({x:0,y:-88});
 nearby('open');const after=g.r.slice();stand({x:0,y:-89},1);cmd('action',{cmd:'open'},1);assert.deepEqual(g.r,after);
 {
 stand({x:192,y:-73});nearby('down');assert.equal(p.z,P.delve.next(dest.z));assert.ok(g.enemies.length);
 let hp=g.p[1].hp;step(200,[{act:true}]);assert.equal(g.p[1].hp,hp);
 }
 stand({x:0,y:128});nearby('leave');assert.ok(!p.z);assert.equal(p.y,dest.y+20);
 stand({x:0,y:128},1);nearby('leave',1);dawn();assert.ok(g.rooms[dest.z]);dawn();assert.ok(!g.rooms[dest.z]);
}
console.log('OK  Four scavenging sites, two dungeons, lower levels, room isolation, single-claim caches and respawn.');
start();g.started=true;step(180);assert.ok(p.hunger<100&&p.thirst<100);
p.infection=80;p.thirst=22;p.hunger=40;step(200);assert.ok(p.hp<100);
cmd('drink');cmd('eat');cmd('cure');assert.equal(p.thirst,100);assert.ok(p.hunger>70);assert.equal(p.infection,0);
p.points=3;cmd('skill',{branch:2,expect:2});assert.equal(p.points,3);
for(let j=0;j<3;j++)cmd('skill',{branch:2,expect:j});assert.equal(p.skills[2],3);
start();g.day=2;cmd('skip');let ore=P.nodes.find(n=>n.k==='ore');stand(ore);let iron=g.r[2];
cmd('equip',{tool:1});cmd('interact',{id:ore.id});step(90);assert.equal(g.r[2]-iron,6);assert.equal(P.moon(g).name,'Miner Moon');
start();g.day=3;cmd('skip');assert.ok(g.q>=36);assert.equal(P.moon(g).name,'Blood Moon');
start();g.day=4;cmd('skip');step(150);assert.ok(p.heat<95);stand({x:310,y:140});step(330);assert.ok(p.heat<91);
start();cmd('skip');step(60*65,[{act:true}]);assert.ok(!g.over&&g.day===2&&g.kills===16&&p.points>0);
start();build(12,0,0);build(3,0,24);cmd('skip');step(60*65);assert.ok(g.base.built&&g.day===2);
start();build(12,0,0);nearby('enter1');g.base.hp=0;step();assert.ok(!p.z&&!g.base.built&&!g.over);
build(12,0,0);assert.ok(g.base.built);
console.log('OK  Survival, skill gates, moon modifiers, first night both ways, ejection and rebuilding.');
