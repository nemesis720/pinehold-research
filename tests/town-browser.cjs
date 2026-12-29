// Exercise the bundled game on a phone-size touchscreen and inspect the rendered UI.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),url=require('node:url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']})
 const errors=[]
 const p=await b.newPage({viewport:{width:846,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true})
 p.setDefaultTimeout(12000);p.setDefaultNavigationTimeout(60000)
 p.on('pageerror',e=>{if(!errors.length)console.error(e.stack);errors.push(e.message)})
 const tap=sel=>p.locator(sel).first().tap(),act=k=>tap('[data-do="'+k+'"]'),key=k=>p.keyboard.press(k)
 const snap=async n=>{if(process.env.QA_DIR)await p.screenshot({path:path.join(process.env.QA_DIR,'town-'+n+'.jpg'),quality:93})}
 const plot=async(x,y)=>{
  const pt=await p.evaluate(([x,y])=>{const o=World.locate(0,0),d=World.locate(1,0),s=World.project(d.x-o.x,d.y-o.y)[0];return World.project(x-o.x,y-o.y).map(n=>n/s)},[x,y])
  await p.touchscreen.tap(...pt)
 }
 try{
  await p.goto(url.pathToFileURL(path.resolve(__dirname,'../dist/Pinehold.html')).href)
  await require('./prime.cjs')(p)
  await p.evaluate(()=>{
   const g=staged;g.r.fill(5000)
   // The map is random. Clear the plots this test builds on.
   for(const n of Pine.nodes)if(Math.abs(n.x)<260&&Math.abs(n.y)<260)g.taken[n.id]=1
   window.issue=(k,o={})=>Pine.command(g,0,{k,...o})
   issue('select',{s:12});issue('build',{x:0,y:0});issue('upgrade',{key:'lvl'})
   issue('select',{s:0});Object.assign(g.p[0],{x:0,y:22})
  })
  await tap('#build');await act('group-3');await snap('plans')
  assert.equal(await p.locator('.craftitem').count(),12)
  await act('group-4');await snap('decor');await act('group-3');await act('build-21')
  await p.waitForTimeout(400);await plot(-96,0)
  await p.waitForFunction(()=>staged.walls.some(b=>b.s===21));await snap('build');await key('Escape')
  await p.evaluate(()=>{
   const g=staged
   for(const [s,i,j] of [[22,0,-5],[23,4,0],[24,-4,-4],[25,4,-4],[4,0,4],[27,0,2],[28,1,2],[29,2,2],[31,-2,2],[30,-1,3],[32,3,2]]){
    const x=i*24,y=j*24
    if(Pine.spot(g,x,y,s))throw Error('blocked '+s+' '+Pine.spot(g,x,y,s))
    issue('select',{s});issue('build',{x,y})
   }
   issue('select',{s:0});issue('assign',{role:6,id:g.walls.find(b=>b.s===4).id,expect:0})
   g.night=true;g.q=0;g.enemies=[];g.town.stock.fill(6)
  })
  await p.waitForFunction(()=>staged.town.people===4);await p.waitForTimeout(550);await snap('square')
  await key('j');await act('census');await snap('records');await tap('[data-do^="expand-"]')
  assert.equal(await p.evaluate(()=>staged.town.land),1)
  await act('close')
  await p.evaluate(()=>{Object.assign(staged.p[0],{x:60,y:0});staged.r=staged.r.map(()=>80)})
  await p.waitForTimeout(650);await plot(96,0);await tap('[data-do^="bazaar-"]');await snap('market');await act('stall-1');await tap('[data-do^="sell-0"]')
  assert.equal(await p.evaluate(()=>staged.town.sold),1);await act('close')
  await p.evaluate(()=>Object.assign(staged.p[0],{x:18,y:96}))
  await key('j');await act('job-6');await act('talk-6');await act('say-1');await snap('story');await act('say-3');await snap('errand');await tap('[data-do^="handin-"]')
  assert.equal(await p.evaluate(()=>staged.town.done[6]===staged.day),true)
  await act('close')
  await tap('#minimap');await snap('map');await act('atlas');await snap('atlas');await act('track-4')
  await p.waitForTimeout(350);await snap('pin')
  await p.evaluate(()=>{const a=Pine.land.water.valley()[1];issue('stop');Object.assign(staged.p[0],{x:a.x-75,y:a.y-25})})
  await p.waitForTimeout(1100);await snap('lake')
  await p.evaluate(()=>{const g=staged;g.companion.recruited=true;g.companion.day=g.day;Object.assign(g.p[0],Pine.doorway(g.base,6));issue('action',{cmd:'enter1'})})
  await p.evaluate(()=>{const q=Pine.companionAt(staged);Object.assign(staged.p[0],{x:q.x,y:q.y+12})});await p.waitForTimeout(200);await tap('#nearby button');await act('say-3');await snap('home');await tap('[data-do^="handin-"]')
  assert.equal(await p.evaluate(()=>staged.town.done[0]===staged.day),true)
  await act('close');await tap('#pause');await act('townDemo');await act('openTour')
  await p.waitForFunction(()=>staged.worldSeed===6712&&staged.walls.length>=45)
  await p.waitForTimeout(2100);await snap('willow')
  assert.equal(await p.evaluate(()=>localStorage.getItem('pinehold.active')),'1')
  await tap('#build');await act('group-3');await act('build-24')
  await p.touchscreen.tap(538,193)
  await p.waitForTimeout(280);await key('Escape')
  await tap('#pause');await act('worlds');await act('load-0')
  await p.waitForFunction(()=>staged.p[0].z===1&&staged.town.land===1&&staged.town.sold===1)
  assert.equal(await p.evaluate(()=>staged.town.done[0]===staged.day),true)
  assert.deepEqual(errors,[]);console.log('OK  Town and Decor touch catalogs, placement, market, charter, atlas, lake and daily orders for a resident and companion.')
 }catch(e){await snap('issue');throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
