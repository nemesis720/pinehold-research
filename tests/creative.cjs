// Creative worlds are free and calm, survival worlds never become creative. Also staffing, rooms, moves and clicks.
const P=require('../game/core'),assert=require('node:assert/strict')
let g=P.start(),c=(k,o={})=>P.command(g,0,{k,...o})
c('avatar',{avatar:0});c('creative',{op:'people'});assert(!g.creative);assert(!P.afford(g,[50]))
g=P.start();c('avatar',{avatar:0,creative:true});assert(g.creative)
const put=(s,x,y)=>{c('select',{s});c('build',{x,y});const b=P.at(g,x,y);assert(b?.s===s,s+' '+P.spot(g,x,y,s));return b}
c('select',{s:12});c('build',{x:0,y:0});assert(g.base.built);const r=g.r.join()
const cottage=put(21,-96,24),bakery=put(43,96,24),gen=put(10,0,120),gun=put(7,72,120);assert.equal(g.r.join(),r)
for(let i=0;i<5;i++)c('upgrade',{key:'lvl'});assert.equal(g.base.lvl,5)
c('creative',{op:'people'});assert.equal(g.folk.length,4)
const [a,b]=g.folk;c('job',{who:a.id,id:bakery.id,n:1});assert.equal(a.job,bakery.id);c('job',{who:b.id,id:bakery.id,n:1});assert.equal(a.job,0);assert.equal(b.job,bakery.id);c('job',{who:b.id,id:bakery.id,n:-1});assert.equal(b.job,0);c('job',{who:b.id,id:bakery.id,n:1})
const p=g.p[0],q=P.porch(bakery,3);Object.assign(p,{x:q.x,y:q.y,sel:0});const door=P.usePrompt(g,p);assert.equal(door.cmd,'enter'+P.inner.zOf(bakery));c('action',{cmd:door.cmd});assert.equal(p.z,P.inner.zOf(bakery))
assert.equal(P.insiders(g,p.z).length,1);assert(!P.residents(g).some(q=>q.fid===b.id))
const clock=g.clock;for(let i=0;i<1200;i++)P.tick(g,[{x:Math.cos(i/90),y:Math.sin(i/70)}],1/60);assert.equal(g.clock,clock);assert.equal(p.hunger,100);assert.equal(p.z,P.inner.zOf(bakery));assert(!P.cabin.solid(P.nest(g,p.z),p.x,p.y))
// Saved and loaded inside a building, then the building is taken down around them.
g=P.migrate(JSON.parse(JSON.stringify(g)));assert.equal(g.p[0].z,P.inner.zOf(bakery));g.walls=g.walls.filter(w=>w.id!==bakery.id);P.tick(g,[{}],1/60);assert.equal(g.p[0].z,0)
c('movePiece',{id:gun.id});c('build',{x:72,y:168});assert.equal(g.walls.find(w=>w.id===gun.id).y,168)
// A click during a swing counts once. Out of reach, an automatic walk gives up.
Object.assign(g.p[0],{x:0,y:400,z:0});c('equip',{tool:3});let n=0,was=0;const run=(k,o)=>{for(let i=0;i<k;i++){P.tick(g,[i?{}:o],1/60);if(g.p[0].swing>was+.05)n++;was=g.p[0].swing}}
{ // The same click seen by several steps of one slow frame is still one click.
 for(let i=0;i<4;i++)P.tick(g,[{act:true,tap:true}],1/60);let m=1;was=g.p[0].swing;for(let i=0;i<90;i++){P.tick(g,[{}],1/60);if(g.p[0].swing>was+.05)m++;was=g.p[0].swing}assert.equal(m,1,'one click, one swing')
}
run(6,{act:true,tap:true});run(60,{act:true,tap:true});assert.equal(n,2);run(120,{});assert.equal(n,2)
const tree=P.land.list(0,400,400).find(n=>n.k==='pine'&&!g.taken[n.id]);Object.assign(g.p[0],{x:tree.x+60,y:tree.y,harvest:tree.id,goal:{x:tree.x+60,y:tree.y}});n=0;run(200,{});assert.equal(n,0);assert.equal(g.p[0].harvest,null)
console.log('OK  Creative and survival stay apart. Rooms, named jobs, free moves, saves inside a building and honest clicks.')
