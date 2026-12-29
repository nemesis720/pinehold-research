// Complete horizontal and vertical crossings sampled every four tiles.
// Leave out both runs truncated by the transect endpoints.
const assert=require('node:assert/strict')
const P=require('../game/core.js'),land=P.land
P.rules.roads=false
const widths=[]
let home=0,wet=0
for(let s of [0,1,42,6712,592367,962883,85,40656]){
 P.start(s)
 const w=land.water
 for(let dir of [0,1])for(let n=0;n<12;n++){
  let prev=null,from=0
  for(let i=-5000;i<=5000;i+=4){
   const u=24*i,v=24*(n*227-1000)+33,x=dir?u:v,y=dir?v:u,k=land.habitatAt(x,y).type
   if(prev!==k){
    if(prev!=null&&from!==-5000)widths.push(i-from)
    prev=k;from=i
   }
  }
 }
 for(const p of w.valley())if(w.shore(p.x,p.y)>0)wet++
 let a0=land.habitatAt(0,0).type
 for(let a=0;a<12;a++)for(let r=1;r<50;r++)if(land.habitatAt(Math.sin(a)*24*r,Math.cos(a)*24*r).type!==a0)home++
}
// Every world has all seven climates within reach of the starting valley.
for(let s=1;s<60;s++){
 P.start(s*7919)
 const far=new Map()
 for(let a=0;a<48;a++)for(let r=0;r<235;r+=5){const t=land.habitatAt(Math.cos(a*Math.PI/24)*24*r,Math.sin(a*Math.PI/24)*24*r).type;if(!far.has(t)||far.get(t)>r)far.set(t,r)}
 assert.equal(far.size,7,'all biomes near seed '+s*7919)
 assert(Math.min(...[...far.values()].filter(Boolean))<=105)
}
widths.sort((a,b)=>a-b)
const median=widths[Math.floor(widths.length/2)]
const typical=widths.filter(w=>w>=110&&w<=210).length/widths.length
const large=widths.filter(w=>w>256).length/widths.length
assert(median>=120&&median<=195)
assert(typical>.5&&large>.02)
assert.equal(home,0,'starting forest changed within 50 tiles')
assert.equal(wet,0,'named lake on dry land')
console.log('OK ',widths.length,'biome crossings, median',median,'tiles,',(100*typical).toFixed(1)+'% between 110 and 210,',(100*large).toFixed(1)+'% over 256.')
