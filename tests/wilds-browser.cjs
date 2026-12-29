'use strict'
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),url=require('node:url')
const file=url.pathToFileURL(path.resolve(__dirname,'../dist/Pinehold.html')).href
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
  for(const phone of [false,true]){
   const p=await b.newPage({viewport:phone?{width:846,height:390}:{width:1240,height:700},hasTouch:phone,isMobile:phone})
   p.setDefaultNavigationTimeout(60000);p.setDefaultTimeout(25000)
   const errors=[]
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
   p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,240))})
   const tap=selector=>p.locator(selector)[phone?'tap':'click']()
   const snap=async name=>{if(process.env.QA_DIR){await p.waitForTimeout(260);await p.screenshot({path:path.join(process.env.QA_DIR,(phone?'touch-':'pc-')+'wilds-'+name+'.jpg'),quality:92})}}
   const ready=async()=>{
    await p.waitForSelector('#load',{state:'hidden'})
    await p.evaluate(()=>{let old=World.render;World.render=(...args)=>{window.sim=args[0];return old(...args)}})
    if(await p.locator('[data-do=close].primary').count())await tap('[data-do=close].primary')
    await p.waitForFunction(()=>window.sim)
   }
   if(phone)await p.addInitScript(()=>{window.Worker=undefined})
   await p.goto(file);await require('./prime.cjs')(p);await ready()
   await p.waitForFunction(()=>!Ground.stats().queued,null,{timeout:45000})
   const before=await p.evaluate(()=>Ground.stats())
   assert.equal(before.worker,!phone)
   await p.evaluate(()=>{let g=sim;g.started=true;g.p[0].x=316;g.p[0].y=38;World.reset(0)})
   await p.waitForFunction(()=>sim.p[0].x===316&&Ground.stats().queued===0)
   const initial=await p.evaluate(()=>Ground.stats())
   // Move across a logical seam with real screen-relative input.
   await p.keyboard.down('d');await p.keyboard.down('s')
   await p.waitForFunction(()=>sim.p[0].x>482)
   await p.keyboard.up('s');await p.keyboard.up('d')
   const after=await p.evaluate(()=>Ground.stats())
   assert(after.images<=25&&after.misses<=initial.misses+4)
   await p.evaluate(()=>{const p=sim.p[0];Object.assign(p,{x:792,y:35});World.reset(0)})
   await snap('border')
   await p.evaluate(()=>{const p=sim.p[0];Object.assign(p,{x:-7350,y:4368});World.reset(1)})
   await p.waitForFunction(()=>Math.abs(World.locate(innerWidth/2,innerHeight/2)?.x+7350)<90)
   await snap('field')
   await tap('#minimap')
   await p.waitForFunction(()=>document.querySelector('#bigmap')?.center?.x< -6000)
   await snap('map');await tap('[data-do=chart-valley]')
   assert.equal(await p.evaluate(()=>document.querySelector('#bigmap').center.x),0)
   await tap('[data-do=chart-here]')
   assert.equal(await p.evaluate(()=>document.querySelector('#mapPos').textContent.includes('W')),true)
   const dest=await p.evaluate(()=>{
    const el=document.querySelector('#bigmap'),r=el.getBoundingClientRect(),x=el.center.x,y=el.center.y
    const c=el.outposts.find(t=>Math.abs(t.x-x)<Pine.X-65&&Math.abs(t.y-y)<Pine.Y-65)
    if(!c)return null
    return {id:c.id,x:r.x+r.width*(.5+(c.x-x)/(2*Pine.X)),y:r.y+r.height*(.5+(c.y-y)/(2*Pine.Y))}
   })
   if(dest){
    if(phone)await p.touchscreen.tap(dest.x,dest.y);else await p.mouse.click(dest.x,dest.y)
    await p.waitForSelector('#stopWalk')
    const node=await p.evaluate(id=>Pine.land.lookup(id),dest.id)
    assert((await p.locator('#tutorial').innerText()).includes(node.name))
    await tap('#stopWalk')
   }else await tap('button.close')
   const state=await p.evaluate(()=>{
    const p=sim.p[0],n=Pine.land.around(p.x,p.y,600).flatMap(q=>q.items).find(n=>n.k==='cache')
    p.x=n.x+5;p.y=n.y;Pine.command(sim,0,{k:'interact',id:n.id})
    World.reset(0)
    return {id:n.id,x:p.x,y:p.y,seed:sim.worldSeed}
   })
   await p.waitForFunction(id=>sim.taken[id],state.id);await snap('cache')
   await tap('#pause')
   await p.waitForFunction(id=>JSON.parse(localStorage.getItem('pinehold.iso.save.1')).taken[id],state.id)
   await p.reload();await ready()
   assert(await p.evaluate(a=>sim.worldSeed===a.seed&&sim.taken[a.id]&&sim.p[0].x===a.x&&sim.p[0].y===a.y,state))
   await p.evaluate(()=>{Pine.team(sim,2);Object.assign(sim.p[1],{avatar:1,x:8061,y:-13175});World.reset(0)})
   await p.waitForFunction(()=>Pine.land.stats().chunks===50)
   await snap('split')
   assert(await p.evaluate(()=>World.locate(10,10)?.i===0&&World.locate(innerWidth-10,10)?.i===1&&Ground.stats().images<=50))
   assert.deepEqual(errors,[])
   console.log('OK',phone?'Touch fallback':'Desktop worker','streamed across boundary, map, outpost, remote save, split screen. Synchronous tiles during walk:',after.misses-initial.misses)
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
