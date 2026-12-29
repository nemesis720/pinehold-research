// Equipment and inventory fixture for tests that start after foraging.
const sim=require('../game/core')
// These scenarios build ahead of the story. tests/realm.cjs covers the requirements.
sim.rules.roads=false
// Homes start empty since 4.2. These scenarios use the furnished cabin of old.
const F=sim.cabin,layout='012,1,1 022,2,1 021,1,1 024,5,0 025,10,2 020,8,0 102,4,0 100,1,6 011,0,4 011,11,0 105,4,1 105,8,1 023,0,1,2 010,1,0 010,9,0 010,0,3,2 015,3,0 093,7,0'
function furnish(g){
 g.home={placed:layout.split(' ').map((s,i)=>{const [key,c,r,t]=s.split(',');return {key,c:+c,r:+r,t:t?+t:F.catalog[key].turn,id:i+1}}),stored:{},next:19,rev:0}
}
function stock(g){
 furnish(g)
 g.kit.fill(1)
 g.r=[28,14,5,4,0,0,0,5,1,0,0,0,0,0,0,0,0]
 for(const p of g.p){p.tool=0;p.avatar=0}
 return g
}
module.exports={...sim,furnish,start:seed=>stock(sim.start(seed)),team(g,n){
 const add=!g.reserved&&g.p.length===1&&n===2
 sim.team(g,n)
 if(add)Object.assign(g.p[1],{tool:0,avatar:0})
}}
// Recreate the historical paid-cabin scenario via ordinary build commands.
module.exports.command=function(g,i,c){
 if(c.k!=='restore')return sim.command(g,i,c)
 const p=g.p[i]
 if(g.base.built||p.z||!sim.afford(g,[26,10,3])||sim.tentSpot(g,-96,48)||sim.d2(p,{x:-96,y:48})>206)return
 const before=[...g.r]
 g.r.fill(500)
 sim.command(g,i,{k:'select',s:12})
 sim.command(g,i,{k:'build',x:-96,y:48})
 if(g.base.built){
  sim.command(g,i,{k:'upgrade',key:'lvl'})
  Object.assign(p,sim.doorway(g.base,6))
  sim.command(g,i,{k:'action',cmd:'enter1'})
  p.x=-8;p.y=20
 }
 // The fixture keeps the price of the first version of this scenario.
 g.r=before.map((n,j)=>n-([26,10,3][j]||0))
}
