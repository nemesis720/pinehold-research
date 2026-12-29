// Tabletops, shelves, wall heights, room colors, indoor and outdoor pieces, landmark chances.
const assert=require('node:assert/strict'),P=require('../game/core.js'),F=P.cabin,W=require('../game/wilds.js')
const g=P.start(77);P.team(g,1);g.r=g.r.map(()=>999);P.command(g,0,{k:'select',s:12})
g.base={...g.base,built:true,lvl:3};Object.assign(g.p[0],{z:1,x:0,y:60})
const put=(key,c,r,t,x={})=>F.edit(g,g.p[0],{op:'place',id:0,key,c,r,t,rev:g.home.rev,...x}),last=()=>g.home.placed.at(-1)
assert.equal(put('desk',2,2,0),'');const desk=last()
assert.match(put('vase',8,3,0),/table/)
assert.equal(put('vase',0,0,0,{on:desk.id,at:0}),'');assert.equal(put('011',0,0,0,{on:desk.id,at:1}),'')
assert.match(put('books',0,0,0,{on:desk.id,at:1}),/stands/);assert.match(put('books',0,0,0,{on:desk.id,at:9}),/table/)
assert.match(put('022',0,0,0,{on:desk.id,at:2}),/table/);assert.match(put('books',0,0,0,{on:last().id,at:0}),/table/)
// Things follow the desk, also when it turns or leaves for storage.
assert.equal(F.edit(g,g.p[0],{op:'place',id:desk.id,key:'desk',c:9,r:3,t:3,rev:g.home.rev}),'')
assert.equal(g.home.placed.filter(a=>a.on===desk.id).length,2)
assert.equal(F.solid(g,F.left+24*2.5,F.top+24*2.5),false)
const saved=P.restore?P.restore(JSON.parse(JSON.stringify(g))):JSON.parse(JSON.stringify(g));assert.equal(saved.home.placed.filter(a=>a.on).length,2)
assert.equal(F.edit(g,g.p[0],{op:'store',id:desk.id,key:'desk',c:9,r:3,t:3,rev:g.home.rev}),'')
assert.deepEqual([g.home.stored.desk,g.home.stored.vase,g.home.stored['011'],g.home.placed.length],[1,1,1,0])
// Wall pieces hang above one another when their heights allow it.
assert.equal(put('shelf',3,0,3,{up:9}),'');const low=last().id;assert.equal(put('shelf',3,0,3,{up:42}),'');assert.match(put('mirror',3,0,3,{up:30}),/Occupied/);assert.match(put('mirror',5,0,3,{up:60}),/lower/)
assert.equal(put('mug',0,0,0,{on:low,at:2}),'');assert.equal(put('sconce',0,3,2),'')
for(const d of Object.values(F.catalog))if(d.layer==='wall')assert(F.tall[d.key]&&F.hang(d)+F.tall[d.key]<=70,d.key)
assert.equal(F.edit(g,g.p[0],{op:'look',wall:2,floor:3,rev:g.home.rev}),'');assert.deepEqual(g.home.look,[2,3]);assert(F.edit(g,g.p[0],{op:'look',wall:9,floor:0,rev:g.home.rev}))
F.tidy(g,0);assert(g.home.placed.every(a=>!a.on||g.home.placed.some(o=>o.id===a.on)))
console.log('OK  Tabletops, shelves, stacked wall pieces, storage, saves and room colors.')
// Outdoor pieces stay out of the house. The indoor workbench counts for the upgrade.
assert.match(put('041',8,2,3),/outdoors/);g.home.stored['041']=1;assert.equal(put('041',8,2,3,{stock:true}),'')
const road=()=>{const l=g.base.lvl;g.base.lvl=0;const t=P.realm.homeRoad(g).find(t=>/workbench/.test(t.label));g.base.lvl=l;return t.done}
g.walls=g.walls.filter(b=>b.s!==9);g.home.placed=[];assert(!road());assert.equal(put('020',9,3,3),'');assert(road())
console.log('OK  Indoor and outdoor pieces are separate and an indoor workbench counts for the upgrade.')
// Landmark chances over six worlds, and variety in every block of the trail grid.
const total=W.landmarks.reduce((s,l)=>s+l.chance,0);assert.equal(total,100)
const seen=W.landmarks.map(()=>0);let n=0,poor=0
for(const seed of [1,77,511562,9001,123456,42]){
 const h=P.start(seed);P.land.sync(h);const found=new Map()
 for(let i=4;i<20;i++)for(let j=-8;j<8;j++)for(const c of P.land.around(i*768+384,j*768+384,390))for(const s of c.stops)found.set(s.id,s)
 for(const s of found.values()){seen[s.v]++;n++;assert(s.name)}
 for(let a=1;a<4;a++)for(let b=-2;b<2;b++){const kinds=new Set([...found.values()].filter(s=>s.x>=a*3072&&s.x<(a+1)*3072&&s.y>=b*3072&&s.y<(b+1)*3072).map(s=>s.v));if(kinds.size<6)poor++}
}
for(const [v,l] of W.landmarks.entries())assert(Math.abs(seen[v]/n*100-l.chance)<3.2,l.name+' '+(seen[v]/n*100).toFixed(1)+' of '+l.chance)
assert.equal(poor,0)
for(const l of W.landmarks.slice(4))assert(l.loot.length<=P.resourceNames.length)
console.log('OK ',n,'landmarks:',W.landmarks.map((l,v)=>l.name+' '+(seen[v]/n*100).toFixed(0)+'%').join(', '))
// Storage limits hold for chests, caches and enemies as well as for trees.
{
 const h=P.start(5);P.team(h,1);P.land.sync(h);const cap=P.capacity(h);h.r=h.r.map(()=>0);for(const i of P.bulk)h.r[i]=cap
 const p=h.p[0],hit=(k,v=0)=>{const n={id:'t'+k+v,k,x:p.x+5,y:p.y,v};for(let i=0;i<6&&!h.taken[n.id];i++)P.gather(h,p,n);return h.taken[n.id]}
 assert(hit('chest'));for(let v=0;v<9;v++)hit('cache',v)
 for(const i of P.bulk)assert(h.r[i]<=cap,P.resourceNames[i]+' '+h.r[i]+' over '+cap)
 assert(h.r[7]>0,'parts and flasks still count')
 h.r[0]=cap+50;hit('cache',4);assert.equal(h.r[0],cap+50,'nothing already owned is taken away')
}
console.log('OK  Chests and caches stop at the storage limit and still give parts.')
// The four structures of 5.3 do their work at dawn.
{
 const T=require('../game/town.js'),keys=['smithy','library','lighthouse','coop'].map(k=>21+T.catalog.findIndex(t=>t.key===k));assert.deepEqual(keys,[65,66,67,68])
 const run=with_=>{const h=P.start(9);P.team(h,1);h.base={...h.base,built:true,lvl:2};h.r=h.r.map(()=>50);h.walls=[{id:1,s:1,x:240,y:0,hp:10,max:64,cd:0}]
  if(with_)keys.forEach((s,i)=>h.walls.push({id:2+i,s,x:-240+i*96,y:-200,hp:100,max:100,cd:0,turn:0}));h.night=true;h.started=true;h.q=0;h.enemies=[];h.p[0].x=60;h.p[0].y=60
  const d=h.day;P.tick(h,[{}],1/60);assert.notEqual(h.day,d);return h}
 const a=run(false),b=run(true),w=h=>h.walls.find(q=>q.id===1).hp,sum=h=>h.p[0].xp+1000*h.p[0].level
 assert.equal(w(b)-w(a),25);assert.equal(b.r[15]-a.r[15],8);assert.equal(b.r[3]-a.r[3],5);assert(sum(b)!==sum(a)||b.p[0].xp!==a.p[0].xp)
 console.log('OK  Blacksmith, library, lighthouse and coop at dawn.')
}
