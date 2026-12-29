const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),url=require('node:url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']})
 const errors=[]
 const p=await b.newPage({viewport:{width:980,height:500},deviceScaleFactor:1,hasTouch:true,isMobile:true})
 p.setDefaultTimeout(18000);p.setDefaultNavigationTimeout(60000)
 p.on('pageerror',e=>{if(!errors.length)console.error(e.stack);errors.push(e.message)})
 const tap=sel=>p.locator(sel).first().tap(),act=k=>tap('[data-do="'+k+'"]')
 const snap=async n=>{await p.waitForTimeout(850);if(process.env.QA_DIR)await p.screenshot({path:path.join(process.env.QA_DIR,'v28-'+n+'.jpg'),quality:93})}
 try{
  await p.goto(url.pathToFileURL(path.resolve(__dirname,'../dist/Pinehold.html')).href)
  await require('./prime.cjs')(p)
  await tap('#pause');await act('townDemo');await act('openTour')
  await p.waitForFunction(()=>staged.worldSeed===6712&&staged.walls.length>=45)
  await snap('town')
  for(const name of ['main','quarry','remote','water','woods','lake']){
   const here=await p.evaluate(name=>{
    const g=staged,p=g.p[0],L=Pine.land
    const m=L.nearbyRidges(0,0,1200).find(a=>a.kind===name)
    const frost=L.regions(0,0,4)[0],lake=L.water.valley()[0]
    if(name==='remote')assertRidge(m)
    function assertRidge(m){if(!m?.door)throw Error('Missing remote mine')}
    const point=m?{x:m.x,y:m.y+49}:name==='water'?{x:-300,y:L.water.branch(0,-300)+34}:name==='lake'?{x:lake.x+lake.rx,y:lake.y}:{x:frost.x,y:frost.y}
    Object.assign(p,point,{z:0,goal:null});Pine.land.sync(g);World.reset(2)
    return [point,L.habitatAt(p.x,p.y).name]
   },name)
   await snap(name)
   const d=await p.evaluate(()=>{
    const q=World.locate(innerWidth/2,innerHeight*.588),p=staged.p[0]
    return [Math.hypot(q.x-p.x,q.y-p.y),p.x,p.y]
   })
   console.log(name,here,d)
   assert.ok(d[0]<2)
   if(name==='main'||name==='remote'){
    const use=async cmd=>{
     await p.waitForFunction(cmd=>Pine.usePrompt(staged,staged.p[0])?.cmd===cmd,cmd)
     await tap('#nearby [data-action="0"]')
    }
    await use('enter7')
    await p.waitForFunction(()=>staged.p[0].z===7)
    await p.evaluate(()=>{staged.enemies=[];Object.assign(staged.p[0],{x:0,y:130})})
    await use('leave')
    await p.waitForFunction(()=>staged.p[0].z===0)
    assert(await p.evaluate(here=>Pine.d2(here,staged.p[0])<22,here[0]))
    console.log('Touch entry and return',name)
   }
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
