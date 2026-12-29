// Stock a fresh character when a regression starts after early crafting.
// Use the chooser and ordinary simulation commands with a controlled inventory.
module.exports=async function prime(page,build=false){
 await page.waitForSelector('[data-do=avatar-0]')
 await page.evaluate(()=>{
  // Browser scenarios build ahead of the story. tests/realm.cjs covers the requirements.
  Pine.rules.roads=false
  const original=World.render
  World.render=(...args)=>{window.staged=args[0];return original(...args)}
  // Homes start empty since 4.2. Room scenarios use the furnished cabin of old.
  window.testFurnish=g=>{g.home={placed:'012,1,1 022,2,1 021,1,1 024,5,0 025,10,2 020,8,0 102,4,0 100,1,6 011,0,4 011,11,0 105,4,1 105,8,1 023,0,1,2 010,1,0 010,9,0 010,0,3,2 015,3,0 093,7,0'.split(' ').map((s,i)=>{const [key,c,r,t]=s.split(',');return {key,c:+c,r:+r,t:t?+t:Pine.cabin.catalog[key].turn,id:i+1}}),stored:{},next:19,rev:0}}
  window.testShelter=()=>{
   const g=window.staged,a=g.p[0],kept=g.r.slice()
   g.r=g.r.map(()=>500)
   Pine.command(g,0,{k:'select',s:12})
   Pine.command(g,0,{k:'build',x:-96,y:48})
   Pine.rules.roads=false;Pine.command(g,0,{k:'upgrade',key:'lvl'})
   g.r=kept.map((n,i)=>n-([26,10,3][i]||0))
   testFurnish(g)
   Object.assign(a,Pine.doorway(g.base,6))
   Pine.command(g,0,{k:'action',cmd:'enter1'})
   if(a.z!==1)throw Error('Shelter setup failed')
   a.x=-8;a.y=20
  }
 })
 await page.click('[data-do=avatar-0]')
 await page.waitForFunction(()=>window.staged?.p[0].avatar===0)
 await page.evaluate(build=>{
  const g=window.staged
  g.kit.fill(1);g.p[0].tool=0;g.r=[28,14,5,4,0,0,0,5,1,0,0,0,0,0,0,0,0]
  if(build)window.testShelter()
 },build)
}
