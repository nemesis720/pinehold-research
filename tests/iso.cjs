const assert=require('node:assert/strict'),P=require('./stocked.cjs'),frames=require('../game/media/frames.json');
let g=P.start();P.command(g,0,{k:'restore'});
assert.ok(g.base.built&&g.base.lvl===1&&g.p[0].z===1);
assert.deepEqual(g.r.slice(0,3),[2,4,2]);let r=g.r.slice();
P.command(g,0,{k:'restore'});assert.deepEqual(g.r,r)
let a=P.start();const kept=a.r;a.r=a.r.map(()=>500);P.command(a,0,{k:'select',s:12});P.command(a,0,{k:'build',x:-96,y:48});P.command(a,0,{k:'upgrade',key:'lvl'});
assert.deepEqual(g.base,a.base);assert.equal(a.r[0],500-8-30);a.r=g.r.slice();a.p[0]=JSON.parse(JSON.stringify(g.p[0]))
let b=P.start();b.r[0]=23;P.command(b,0,{k:'restore'});assert.equal(b.r[0],23);assert.ok(!b.base.built)
let far=P.start();far.p[0].x=540;P.command(far,0,{k:'restore'});assert.ok(!far.base.built)
assert.equal(frames.length,36);assert.equal(new Set(frames.map(f=>f.id)).size,36)
const count=frames.reduce((n,f)=>n+(1+f.walk+f.attack+(f.idle?.length||0))*5,0);
assert.equal(count,2760);
// Pixel sheets: every frame lies inside its sheet, and Survivors carry each weapon in all directions.
for(const f of frames){
 const per=1+f.walk+f.attack+(f.idle?.length||0);assert.equal(f.rects.length,5*per)
 for(const r of f.rects)assert(r.length===6&&r.every(Number.isInteger)&&r[2]>0&&r[3]>0&&r[3]<140)
}
for(const id of ['m','f']){
 const f=require('../game/media/skin-'+id+'.json'),{walk,slash,shoot,idle}=f.frames,per=1+walk+slash+shoot+idle
 assert.deepEqual([walk,slash,shoot,idle],[8,6,3,2]);assert.equal(f.rects.body.length,5*per);assert(f.rects.body.every(Boolean))
 for(const t of P.tools)if(t.art){assert(f.rects[t.art],t.art);for(let d=0;d<5;d++)assert(f.rects[t.art].slice(d*per,d*per+per).filter(Boolean).length>=9,id+' '+t.art+' '+d)}
}
console.log('OK  Restoring a cabin costs the same as building it. All 36 actors and their directional frames registered.')

// Equal play time should give equal travel even when the display rate changes.
function march(hz,amount){
 const g=P.start(),p=g.p[0],x=p.x
 for(let frame=0;frame<hz;frame++)P.tick(g,[{x:amount,y:0}],1/hz)
 let d=p.x-x,atRelease=p.x
 assert.ok(Math.abs(p.step-d*P.TAU/36)<1e-7)
 P.tick(g,[{}],1/hz)
 assert.equal(p.x,atRelease)
 assert.equal(p.step,0)
 assert.equal(p.walkX,0)
 return d
}
const travel=[30,60,90,120].map(hz=>march(hz,1))
assert.ok(Math.max(...travel)-Math.min(...travel)<1e-7)
assert.ok(travel[0]>90&&travel[0]<93)
assert.ok(Math.abs(march(60,.25)-travel[0]/4)<1e-7)
const blocked=P.start()
P.command(blocked,0,{k:'restore'})
Object.assign(blocked.p[0],{x:blocked.base.x,y:blocked.base.y+P.TILE/2,z:0})
for(let j=0;j<12;j++)P.tick(blocked,[{y:-1}],1/60)
assert.equal(blocked.p[0].step,0)
assert.equal(blocked.p[0].y,blocked.base.y+P.TILE/2)
console.log('OK  Equal distance at 30/60/90/120 Hz, quarter-speed control, stop on release and no running in place.')
const seam=P.nodes.filter(n=>n.quarry)
assert.deepEqual(seam.map(n=>n.k),['ore','rock','ore','rock','ore'])
const quarryRun=P.start(),ranger=quarryRun.p[0]
P.command(quarryRun,0,{k:'equip',tool:1})
for(const n of seam){
 Object.assign(ranger,{x:n.x+5,y:n.y})
 P.command(quarryRun,0,{k:'interact',id:n.id})
 for(let t=0;t<110;t++)P.tick(quarryRun,[{}],1/60)
 assert.ok(quarryRun.taken[n.id])
}
assert.equal(quarryRun.r[1],32)
assert.equal(quarryRun.r[2],14)
console.log('OK  All five quarry deposits can be collected separately.')
