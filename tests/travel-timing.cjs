// Repeat a long out-and-back trip, recording the frame intervals during
// travel and after each return to the same town. Runs in a fresh profile.
const {chromium}=require('playwright'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--enable-precise-memory-info']})
 try{
  const p=await b.newPage({viewport:{width:800,height:360},hasTouch:true,isMobile:true,deviceScaleFactor:2})
  const errors=[]
  p.setDefaultTimeout(30000);p.setDefaultNavigationTimeout(60000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url.pathToFileURL(path.resolve(process.argv[2]||'dist/Pinehold.html')).href)
  await require('./prime.cjs')(p)
  await p.tap('#pause');await p.tap('[data-do=townDemo]');await p.tap('[data-do=openTour]')
  await p.waitForFunction(()=>staged.worldSeed===6712&&staged.walls.length>=45)
  await p.waitForFunction(()=>!Ground.stats().queued,null,{timeout:45000})
  const profiler=await p.context().newCDPSession(p)
  const start=await p.evaluate(()=>[staged.p[0].x,staged.p[0].y])
  const phases=Number(process.env.LAPS||3)
  for(let lap=0;lap<=phases;lap++){
   const result=await p.evaluate(async({lap,start})=>{
    const g=staged,p=g.p[0],[x0,y0]=start
    const frame=()=>new Promise(r=>requestAnimationFrame(r))
    const report={},orig=World.mini
    let mini=[]
    World.mini=(...args)=>{const t=performance.now();orig(...args);mini.push(performance.now()-t)}
    const stats=arr=>{arr.sort((a,b)=>a-b);return [arr.reduce((t,v)=>t+v,0)/arr.length,arr[Math.floor(.95*arr.length)],arr.at(-1)].map(a=>+a.toFixed(2))}
    g.night=false;g.clock=15;g.enemies=[];g.next=800;g.q=0
    for(const zone of lap?['road','town']:['town']){
     const moving=zone==='road',frames=moving?1250:170
     if(!moving)for(let i=0;i<32;i++)await frame()
     const dt=[],before=Ground.stats(),gen=Pine.land.stats().builds
     let t0=performance.now()
     mini=[]
     for(let k=0;k<frames;k++){
      const u=moving?Math.sin(k*Math.PI/(frames-1)):0
      const angle=lap*2.35
      p.x=x0+(moving?Math.cos(angle)*u*4050:44*Math.sin(k/25))
      p.y=y0+(moving?Math.sin(angle)*u*4050:20*Math.cos(k/25)-20)
      p.vx=Math.cos(angle);p.vy=Math.sin(angle)
      await frame()
      const t=performance.now();dt.push(t-t0);t0=t
     }
     const ground=Ground.stats(),land=Pine.land.stats()
     report[zone]={avgP95Max:stats(dt),mini:stats(mini),over50:dt.filter(t=>t>50).length,chunks:land.chunks,cached:land.cached,drawn:ground.images,queue:ground.queued,miss:ground.misses-before.misses,builds:land.builds-gen,actors:Object.keys(Cast.pictures).filter(k=>k.startsWith('actor')).length}
    }
    World.mini=orig
    return report
   },{lap,start})
   await profiler.send('HeapProfiler.collectGarbage')
   const {usedSize}=await profiler.send('Runtime.getHeapUsage')
   const {nodes,jsEventListeners}=await profiler.send('Memory.getDOMCounters')
   console.log(JSON.stringify({lap,...result,jsHeapMB:+(usedSize/1e6).toFixed(2),nodes,jsEventListeners}))
   assert(result.town.chunks<=34&&result.town.queue<=25&&result.town.drawn<=25)
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
