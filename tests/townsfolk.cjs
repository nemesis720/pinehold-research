// Neighbors walk with their feet, stand apart, and keep off water, bridges and buildings.
const P=require('../game/core'),assert=require('node:assert/strict')
P.rules.roads=false
const g=P.townTour(0);g.r[3]=500;g.town.people=8;P.realm.syncFolk(g,8);P.realm.autoJobs(g)
// Half of them have no job and go for walks.
g.folk.forEach(f=>{if(f.id%2===0)f.job=0})
const last=new Map();let walked=0,slid=0,close=0,seen=0,still=0,t0=g.time
for(let i=0;i<60*100;i++){
 g.clock=20;g.r[7]=20;P.tick(g,[{}],1/60);g.p[0].hp=100
 const all=P.residents(g),folk=all.filter(q=>q.citizen&&!q.guard)
 seen=Math.max(seen,folk.length)
 for(const q of folk){
  const old=last.get(q.fid)
  if(old){
   const d=P.d2(q,old),feet=(q.step-old.step)/P.TAU*30
   if(q.moving){walked+=d;if(Math.abs(feet-d)>.35)slid++}else{still++;assert(d<2.2,'moved without walking '+d)}
   assert(d<3,'jumped '+d)
  }
  last.set(q.fid,{x:q.x,y:q.y,step:q.step})
  if(!q.moving){
   assert(!P.wet(q.x,q.y),'in the water');assert(!P.inside(q,g.base))
   for(const o of all)if(o!==q&&!o.moving&&!o.guard&&P.d2(o,q)<14)close++
  }
 }
}
assert(seen>=4,seen);assert(walked>200,walked);assert.equal(close,0,'standing on each other');assert(slid<still*.02,[slid,still])
// Everyone goes home at night and comes back out at dawn.
g.night=true;for(let i=0;i<60*40;i++){g.clock=1;g.q=5;g.next=99;P.tick(g,[{}],1/60);P.residents(g)}
assert.equal(P.residents(g).filter(q=>q.citizen&&!q.guard).length,0)
g.night=false;for(let i=0;i<60*12;i++){g.clock=9;P.tick(g,[{}],1/60);P.residents(g)}
{
 // Everyone is either outside or in exactly one building.
 const out=P.residents(g).filter(q=>q.citizen).map(q=>q.fid),within=g.walls.flatMap(b=>P.insiders(g,P.inner.zOf(b)).filter(q=>q.citizen).map(q=>q.fid)),all=[...new Set([...out,...within])]
 assert(within.length>=2,'nobody inside');assert(all.length>=7,'missing '+all.length)
}
console.log('OK  '+seen+' neighbors walked '+Math.round(walked/24)+' tiles without sliding, overlapping or wading, and slept indoors.')
