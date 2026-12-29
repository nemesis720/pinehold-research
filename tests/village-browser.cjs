/* Exercise the real offline controls, not just the shared simulation. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),url=require('node:url')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']})
 const errors=[]
 try{
  const p=await browser.newPage({viewport:{width:846,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true})
  p.setDefaultTimeout(30000)
  p.on('pageerror',e=>errors.push(e.stack))
  const tap=s=>p.locator(s).first().tap()
  const snap=async n=>{if(process.env.QA_DIR)await p.screenshot({path:path.join(process.env.QA_DIR,n+'.jpg'),quality:93})}
  await p.goto(url.pathToFileURL(path.resolve(__dirname,'../dist/Pinehold.html')).href)
  const sample=async()=>{
   await p.waitForSelector('#load',{state:'hidden'})
   await p.evaluate(()=>{const draw=World.render;World.render=(...args)=>{window.sim=args[0];return draw(...args)}})
  }
  await require('./prime.cjs')(p);await sample()
  await p.waitForFunction(()=>!!window.sim)
  await tap('#sl0');await snap('equipment-23')
  await tap('[data-do=backpack]');await tap('[data-do=equip-4]')
  await p.waitForFunction(()=>sim.p[0].tool===4&&!sim.p[0].packShown&&document.querySelector('#touch .axe').dataset.tool==='fist')
  await p.keyboard.press('q');await p.waitForFunction(()=>sim.p[0].tool===5)
  await p.keyboard.press('t');await tap('[data-do=equip-1]')
  await p.waitForFunction(()=>sim.p[0].tool===1)
  const gear=await p.evaluate(()=>{
   const actor=Cast.player({avatar:0}),c=Cast.canvas(200,200).getContext('2d',{willReadFrequently:true}),rendered=new Set()
   for(let i=0;i<Pine.tools.length;i++)for(const packShown of [false,true]){
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,200,200);c.setTransform(Pixel.PX,0,0,Pixel.PX,101,142)
    Cast.draw(c,actor,{heading:-1.5,tool:i,packShown},0,true)
    rendered.add(c.canvas.toDataURL())
   }
   return rendered.size
  })
  assert.equal(gear,24)
  // Give a new test player enough resources, then build through real commands.
  await p.evaluate(()=>{
   sim.r.fill(500)
   const issue=(k,extra={})=>Pine.command(sim,0,{k,...extra})
   for(const n of Pine.nodes)if(Math.abs(n.x)<165&&Math.abs(n.y)<165)sim.taken[n.id]=1
   for(const [s,x,y] of [[12,0,0],[11,72,24],[4,-72,24]]){
    issue('select',{s});issue('build',{x,y})
    if(s===12)issue('upgrade',{key:'lvl'})
   }
   issue('select',{s:0});Object.assign(sim.p[0],{x:72,y:49})
  })
  await tap('#face0');await tap('[data-do=village]');await tap('[data-do=job-5]');await tap('[data-do^=assign-5]')
  await tap('[data-do=job-6]');await tap('[data-do^=assign-6]')
  await snap('council-23');await tap('[data-do=promote-0]');await tap('button.close')
  await p.waitForFunction(()=>sim.village.rank===1&&Pine.residents(sim).length===2)
  // Specialists now draw directly from a compact sheet when on duty.
  assert(await p.evaluate(()=>{
   const c=Cast.canvas(160).getContext('2d',{willReadFrequently:true})
   return [5,6].every(i=>{
    const q=Pine.residents(sim).find(r=>r.id===i)
    if(!q)return false
    c.clearRect(0,0,160,160);c.save();c.translate(80,135)
    Cast.draw(c,Cast.choose(i),q,sim.time,false,0,110);c.restore()
    return c.getImageData(0,0,160,160).data.filter((v,j)=>j%4===3&&v>120).length>1000
   })
  }))
  await snap('specialists-23')
  const before=await p.evaluate(()=>sim.r=sim.r.map(()=>90))
  await tap('#nearby button');await snap('trade-23')
  await tap('[data-do^=trade-5]')
  await p.waitForFunction(()=>sim.village.used[5]===1)
  const after=await p.evaluate(()=>sim.r)
  assert.equal(before[0]-after[0],5);assert.equal(after[3]-before[3],4)
  await tap('#nearby button');assert.match(await p.locator('#panel').innerText(),/New stock at dawn/);await tap('button.close')
  await tap('#pause');await p.reload();await sample()
  await tap('[data-do=close].primary')
  await p.waitForFunction(()=>window.sim?.village?.rank===1)
  assert.deepEqual(await p.evaluate(()=>[sim.p[0].look,sim.p[0].tool,sim.p[0].packShown,Pine.progress(sim).staff,sim.village.used[5]]),[0,1,false,2,1])
  assert.deepEqual(errors,[])
  console.log('OK  10 equipment combinations, HUD, cycle, two NPCs, village, trade and save/reload.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
