const {chromium}=require('playwright'),path=require('node:path'),url=require('node:url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']})
 const p=await b.newPage({viewport:{width:920,height:414},hasTouch:true,isMobile:true,deviceScaleFactor:1.75})
 p.setDefaultTimeout(22000);p.setDefaultNavigationTimeout(60000)
 p.on('pageerror',e=>console.error(e.message))
 try{
  await p.goto(url.pathToFileURL(path.resolve(process.argv[2]||'dist/Pinehold.html')).href)
  await require('./prime.cjs')(p)
  await p.tap('#pause');await p.tap('[data-do=townDemo]');await p.tap('[data-do=openTour]')
  await p.waitForFunction(()=>staged.worldSeed===6712&&staged.walls.length>=45)
  await p.waitForFunction(()=>!Ground.stats().queued,null,{timeout:45000})
  const stats=await p.evaluate(async()=>{
    const times={},counts={}
    function wrap(o,k){
     const f=o[k]; if(!f)return
     o[k]=function(...a){
      const t=performance.now(),v=f.apply(this,a)
      times[k]=(times[k]||0)+(performance.now()-t);counts[k]=(counts[k]||0)+1;return v
     }
    }
    const play=()=>new Promise(r=>requestAnimationFrame(r))
    const result={pixels:[field.width,field.height],ground:Ground.stats()}
    for(const [o,k] of [[World,'render'],[Pine,'tick'],[Pine,'residents'],[Pine,'usePrompt'],[Pine.land,'get'],[Ground,'draw'],[Cast,'draw'],[World,'mini']])wrap(o,k)
    for(const phase of ['day','night']){
     staged.night=phase==='night';staged.q=1;staged.next=100;staged.clock=25
     await play()
     const dt=[],start=performance.now()
     let last=start
     for(let i=0;i<100;i++){
      await play()
      const now=performance.now()
      dt.push(now-last);last=now
     }
     dt.sort((a,b)=>a-b)
     result[phase]={ms:Math.round((last-start)*10)/1000,p50:dt[50],p95:dt[95],calls:{...counts},costs:Object.fromEntries(Object.entries(times).map(([k,v])=>[k,Math.round(v*10)/1000]))}
     for(let k in times)counts[k]=times[k]=0
    }
    result.endPixels=[field.width,field.height]
    return result
  })
  console.log(JSON.stringify(stats))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
