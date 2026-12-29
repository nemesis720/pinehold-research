/* Run with node tests/simulation.cjs from the Pinehold directory. */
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

function run(g,seconds,inputs=[]){
 for(let n=0;n<Math.ceil(seconds*60);n++)P.tick(g,inputs,1/60);
}
function command(g,k,o={},i=0){P.command(g,i,{...o,k})}
function build(g,s,x,y,i=0){command(g,'select',{s},i);command(g,'build',{x,y},i)}
let g=oldCamp();
assert.equal(g.walls.length,4);assert.ok(g.walls.every(b=>b.kind==='rail'));g.walls=[];
run(g,10);assert.equal(g.clock,0);
let n=P.nodes.find(n=>n.k==='chest');
command(g,'go',n);run(g,3);
assert.deepEqual(g.r,[30,16,5,3,1,0,0,6,1,0,0,0,0,0,0,0,30]);assert.equal(g.collected,1);
const cost=P.upgrade(g,'lvl');cost.forEach((n,i)=>g.r[i]=n);g.r[0]+=8;g.r[1]+=2;g.r[3]=3
command(g,'upgrade',{key:'lvl'});
assert.equal(g.base.lvl,2);assert.equal(g.base.hp,465);
command(g,'upgrade',{key:'lvl'});assert.equal(g.base.lvl,2);
assert.equal(P.radius(g),216);
P.team(g,2);assert.equal(g.p.length,2);
build(g,1,0,24,1);assert.equal(g.walls.length,1);assert.equal(g.r[0],4);
build(g,1,0,24,0);assert.equal(g.walls.length,1);assert.equal(g.r[0],4);
build(g,1,0,0);build(g,1,288,0);assert.equal(g.walls.length,1);
g.walls[0].hp=21;build(g,6,0,24);assert.equal(g.walls[0].hp,118);
command(g,'build',{x:0,y:24,remove:true});assert.equal(g.walls.length,0);
g.p[1].hp=51;command(g,'eat',{},1);assert.equal(g.p[1].hp,91);
g.p[1].dead=8;g.p[1].hp=0;g.p[0].x=g.p[1].x;g.p[0].y=g.p[1].y;
run(g,2.8);assert.equal(g.p[1].hp,100);
command(g,'pause',{value:true});let t=g.time;run(g,2);assert.equal(g.time,t);
command(g,'pause',{value:false});run(g,.2);assert.ok(g.time>t);
console.log('OK  Shared supplies, upgrades, placement, repairs, food, revival and pause.');

g=oldCamp();g.walls=[];g.r.fill(1000);
build(g,3,0,24);build(g,3,0,-72);build(g,4,72,48);
assert.equal(g.walls.length,3);
g.r[0]=50;const wood=g.r[0];
command(g,'skip');run(g,56);
assert.equal(g.day,2);assert.equal(g.over,false);assert.ok(g.kills>=9);assert.equal(g.r[0],wood+12);
let old=oldCamp();command(old,'skip');run(old,60);assert.equal(old.over,true);
let one=oldCamp();command(one,'skip');
let two=oldCamp();P.team(two,2);command(two,'skip');assert.ok(two.q>one.q);
let wave=0;
for(let day=1;day<=12;day++){
 let a=oldCamp();a.day=day;a.base.max=a.base.hp=1e8;command(a,'skip');
 let scale=day%5===3?1.5:1;assert.ok(a.q/scale>wave);wave=a.q/scale;
 run(a,47);
 if(day%5===0)assert.ok(a.enemies.some(e=>e.k===3));
 assert.equal(a.q,0);
}
console.log('OK  Defense, defeat, sawmill production, 12 escalating waves and bosses.');

let routes=0;
for(let [x,y] of [[0,48],[-68,-45],[0,-99],[142,-72],[-100,0],[88,0],[10,-47],[40,20],[0,6]]){
 for(let [u,v] of P.nodes.slice(0,90).map(o=>[o.x,o.y]).concat([[0,32],[0,-72],[-130,6],[151,-1],[69,-39]])){
 let a=oldCamp(),p=a.p[0];p.x=x;p.y=y;
 command(a,'go',{x:u,y:v});
 for(let i=0;i<1600&&p.goal;i++)P.tick(a,[{}],1/60);
 assert.ok(!p.goal,'Stuck on route from '+x+','+y+' to '+u+','+v);
 routes++
 }
}
console.log('OK  '+routes+' walking routes.');

