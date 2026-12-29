// Every room fits its walls, leaves the door reachable and has clear floor under its people.
const assert=require('node:assert/strict'),F=require('../game/furniture.js'),I=require('../game/interiors.js')
let bad=[]
for(const s of Object.keys(I.plans)){
 const q=I.room(s)
 for(const a of q.home.placed){const m=F.issue(q,a);if(m)bad.push([s,a.id,a.key,m].join(' '))}
 const pts=[I.plans[s].desk,...I.plans[s].posts.flatMap(p=>[p.slice(0,2),p.slice(2)])]
 for(const [c,r] of pts){const t=I.tile(c,r);if(F.solid(q,t.x,t.y))bad.push(s+' blocked at '+c+','+r)
  else{const g=F.route(q,{z:1,x:0,y:F.exit(q).y},t);if(!g)bad.push(s+' no way to '+c+','+r)}}
 for(const [c,r] of (I.plans[s].upPosts||[]).flatMap(p=>[p.slice(0,2),p.slice(2)])){const t=I.tile(c,r);if(F.solid(q,t.x,t.y,1)||!F.route(q,{z:F.UP+1,...F.stairFoot()},t))bad.push(s+' upstairs blocked at '+c+','+r)}
 for(let n=0;n<(I.plans[s].upPosts||[]).length;n++)for(let t=0;t<60;t+=.1){const p=I.stand(s,n,t,true);if(F.solid(q,p.x,p.y,1)){bad.push(s+' person '+n+' upstairs walks through furniture');break}}
 // Whatever stands on a shelf has to stand on a board that exists.
 for(const a of q.home.placed)if(a.on&&!F.catalog[F.host(q,a).key].spots[a.at])bad.push(s+' '+a.key+' hangs in the air')
 for(let n=0;n<I.plans[s].posts.length;n++)for(let t=0;t<60;t+=.1){const p=I.stand(s,n,t);if(F.solid(q,p.x,p.y)){bad.push(s+' person '+n+' walks through furniture');break}}
}
assert.deepEqual(bad,[]);console.log('OK  '+Object.keys(I.plans).length+' furnished interiors, clear doors, desks and strolls.')
