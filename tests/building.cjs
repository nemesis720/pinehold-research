/* Offline regression tests for Pinehold 1.2. Run with node tests/building.cjs. */
'use strict';
const assert=require('node:assert/strict');
const P=require('./stocked.cjs');
// A carried-over cabin with the 1.1 starting supplies.
function oldCamp(){
 let a=P.start();
 a.v=2;a.r=[24,12,3,2];a.base={x:0,y:-17,hp:320,max:320,lvl:1,axe:1,bow:1,hit:0};
 P.migrate(a);
 P.command(a,0,{k:'fence',kind:'rail'});
 for(let x of [-96,-72,72,96])P.command(a,0,{k:'build',x,y:0});
 a.r[0]=24;a.p[0].sel=0;a.p[0].fence='log';a.p[0].undo=null;a.started=false;
 return a
}

let g=oldCamp();
const send=(k,o={},i=0)=>P.command(g,i,{k,...o});
const build=(x,y,ex=x,ey=y)=>send('build',{x,y,ex,ey});
const manage=(b,mode='improve',i=0,expect=b.kind||Number(!!b.plus))=>send('manage',{mode,id:b.id,expect},i);
const ticks=(n,input={})=>{for(let i=0;i<n;i++)P.tick(g,[input],1/60)};
const advance=()=>{g.night=true;g.q=0;g.enemies=[];ticks(1)};
const up=(expect=g.base.lvl)=>send('upgrade',{key:'lvl',expect});
const pos=p=>[p.x,p.y];

// A partially damaged v1.0 palisade and an interrupted travel order.
g.walls=[{s:1,x:0,y:24,hp:61,max:118,cd:0,hit:0}];
delete g.v;delete g.bid;g.r.length=4;g.started=true;
Object.assign(g.p[0],{chase:6,dash:.12,dx:-1,goal:{x:512,y:10},harvest:39,sel:1});
P.migrate(g);
assert.deepEqual(g.r,[24,12,3,2,0,0,0,5,1,0,0,0,0,0,0,0,0]);assert.equal(g.walls[0].hp,61);
assert.equal(g.walls[0].kind,'log');assert.equal(g.walls.length,1);
let p=g.p[0],here=pos(p);
assert.equal(p.chase,0);assert.equal(p.goal,null);assert.equal(p.harvest,null);
assert.equal(p.dash,0);assert.equal(p.sel,0);
ticks(60);assert.deepEqual(pos(p),here);
const chest=P.nodes.find(n=>n.k==='chest'&&n.x===108);
send('interact',{id:chest.id});ticks(42);assert.deepEqual(pos(p),here);
assert.equal(g.collected,0);
send('go',{x:108,y:49,id:chest.id});ticks(20);send('stop');
assert.notDeepEqual(pos(p),here);here=pos(p);ticks(40);assert.deepEqual(pos(p),here);
send('go',{x:108,y:49});ticks(1,{x:-1});assert.equal(p.goal,null);
send('dash',{a:0});send('pause',{value:true});send('pause',{value:false});
here=pos(p);ticks(20);assert.deepEqual(pos(p),here);
Object.assign(p,{x:chest.x-29,y:chest.y});
here=pos(p);send('interact',{id:chest.id});ticks(50);
assert.equal(g.r[4],1);assert.deepEqual(pos(p),here);
console.log('OK  Migration, no resumed travel, cancellations and stationary gathering.');

g=oldCamp();P.team(g,2);
send('fence',{kind:'rail'});build(-48,24,48,24);
assert.equal(g.walls.length,9);assert.equal(g.r[0],14);
let w=P.at(g,0,24);assert.ok(w);assert.equal(w.hp,64);
build(-48,24,48,24);assert.equal(g.r[0],14);
build(-48,0,48,0);assert.equal(g.r[0],14);assert.equal(g.walls.length,9);
build(0,72,9999,72);assert.equal(g.walls.length,9);
g.r[0]=8;build(-48,-72,48,-72);assert.equal(g.walls.length,9);assert.equal(g.r[0],8);
g.r.fill(100);build(-72,24,72,24);assert.equal(g.walls.length,11);assert.equal(g.r[0],96);
const uniq=new Set(g.walls.map(b=>b.id));assert.equal(uniq.size,g.walls.length);
manage(w);assert.equal(w.kind,'log');assert.equal(g.r[0],94);
manage(w);assert.equal(w.kind,'log');
g.r.fill(100);up();up(1);assert.equal(g.base.lvl,2);
let orig=g.r.slice();manage(w);manage(w,'improve',1,'log');
assert.equal(w.kind,'stone');assert.equal(w.hp,270);assert.equal(g.r[1],orig[1]-4);
manage(w);assert.equal(w.kind,'stone');
g.r[5]=0;up();assert.equal(g.base.lvl,2);g.r.fill(400);g.r[P.R.steel]=0;up();assert.equal(g.base.lvl,3);
manage(w);assert.equal(w.kind,'stone');
g.r[P.R.steel]=1;manage(w);assert.equal(w.kind,'iron');assert.equal(g.r[P.R.steel],0);
assert.equal(P.nextTier(w),null);
w.hp=120;assert.equal(P.refund(w)[P.R.steel],0);
manage(w,'repair');assert.equal(w.hp,250);assert.equal(P.refund(w)[P.R.steel],1);
const plates=g.r[5];manage(w,'salvage');assert.equal(P.at(g,0,24),undefined);
const after=g.r.slice();manage(w,'salvage');assert.deepEqual(g.r,after);assert(g.r[5]<=plates+1);
console.log('OK  Line costs, blocked tiles, co-op races, stone, iron, repairs and salvage.');

g=oldCamp();g.r.fill(500);up();up();
send('fence',{kind:'thorn'});build(0,24);
w=P.at(g,0,24);assert.equal(w.kind,'thorn');manage(w);manage(w);
assert.ok(w.thorns);assert.equal(w.kind,'iron');
const foe=(x,y,k=0,hp=99)=>({x,y,z:0,hp,k,cd:0,hurt:0,id:++g.serial});
g.enemies=[foe(0,34)];ticks(1);assert.equal(w.hp,486);assert.equal(g.enemies[0].hp,89);
w.hp=5;advance();assert.equal(w.hp,40);
g.enemies=[foe(0,98)];ticks(1);assert.equal(g.arrows.length,0);
g.r.fill(900);up();ticks(1);assert.equal(g.arrows.length,1);g.arrows=[];g.base.cd=0;
g.r.fill(900);up();ticks(1);assert.equal(g.arrows.length,2);
assert.equal(g.base.max,900);assert.equal(g.base.hp,900);
assert.equal(P.upgrade(g,'lvl'),null);
advance();assert.equal(w.hp,130);
for(let [s,x] of [[2,-48],[3,-24],[4,24],[5,48]]){
 send('select',{s});build(x,24);let b=P.at(g,x,24);
 assert.equal(b.s,s);manage(b);assert.ok(b.plus);
 assert.equal(P.details(b),P.upgrades[s]);if(P.elite[s])assert.equal(P.nextTier(b),P.elite[s][0]);else assert.equal(P.nextTier(b),null);
 assert.equal(b.hp,b.max);assert.equal(b.hp,P.upgrades[s].hp)
}
g.r[0]=50;advance();assert.equal(g.r[0],76);
console.log('OK  Armor, persistent barbs, dawn repairs, rooftop bolts and four building upgrades.');

g=oldCamp();p=g.p[0];let parts=[0,0,0];
for(const n of P.nodes.filter(n=>n.k==='cache')){
 p.x=n.x;p.y=n.y+19;here=pos(p);
 send('interact',{id:n.id});ticks(30);assert.deepEqual(pos(p),here);
 assert.ok(g.taken[n.id]);
 parts=parts.map((a,i)=>a+P.sites[n.v].loot[i+4]);
 assert.deepEqual(g.r.slice(4,7),parts);
 send('interact',{id:n.id});ticks(5);assert.deepEqual(g.r.slice(4,7),parts)
}
assert.deepEqual(parts,[3,4,1]);advance();assert.ok(P.nodes.filter(n=>n.k==='cache').every(n=>g.taken[n.id]));advance();advance();
assert.ok(P.nodes.filter(n=>n.k==='cache').every(n=>!g.taken[n.id]));
g.enemies=[foe(p.x,p.y+6,3,1)];send('attack');ticks(1);
assert.deepEqual(g.r.slice(4,7),[5,6,2]);
console.log('OK  All rare parts, one claim per landmark, daily restock and Thorn King loot.');

g=oldCamp();P.team(g,2);send('fence',{kind:'rail'});
build(-48,24,48,24);w=P.at(g,0,24);
let row=P.upgradeRow(g,w,'x');
assert.equal(row.line.length,5);assert.deepEqual(row.cost,[10]);
let order={mode:'row',axis:'x',id:w.id,expect:'rail',ids:row.ids};
g.r[0]=9;send('manage',order);assert.equal(g.r[0],9);
assert.ok(row.line.every(b=>b.kind==='rail'));
g.r.fill(100);build(72,24);send('manage',order);
assert.equal(g.r[0],98);assert.equal(w.kind,'rail');
row=P.upgradeRow(g,w,'x');order.ids=row.ids;
send('manage',order,1);send('manage',order,0);assert.equal(g.r[0],86);
assert.ok(row.line.every(b=>b.kind==='log'&&b.hp===118&&b.paid[0]===4));
send('fence',{kind:'log'});build(0,48,0,96);
row=P.upgradeRow(g,w,'y');assert.equal(row.line.length,4);
order={mode:'row',axis:'y',id:w.id,expect:'log',ids:row.ids};
send('manage',order);assert.equal(w.kind,'log');g.r.fill(400);up();g.r.fill(400);send('manage',order);
assert.ok(row.line.every(b=>b.kind==='stone'&&b.hp===270));assert.equal(P.at(g,24,24).kind,'log');
console.log('OK  Matching rows and columns, changed previews and shared purchase guards.');
