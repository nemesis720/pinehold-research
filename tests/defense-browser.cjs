/* Test the downloaded offline game using real interaction events. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),url=require('node:url')
const bundled=url.pathToFileURL(path.resolve(__dirname,'../dist/Pinehold.html')).href
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']})
 const errors=[]
 try{
 for(const [width,height,mobile] of [[1280,740,false],[846,390,true],[640,360,true]]){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile})
  p.setDefaultNavigationTimeout(60000);p.setDefaultTimeout(20000)
  p.on('pageerror',e=>errors.push(e.stack))
  const click=s=>p.locator(s)[mobile?'tap':'click']()
  const snap=async name=>{if(process.env.QA_DIR){await p.waitForTimeout(140);await p.screenshot({path:path.join(process.env.QA_DIR,width+name+'.jpg'),quality:94})}}
  await p.goto(bundled);await p.waitForSelector('#load',{state:'hidden'})
  await require('./prime.cjs')(p)
  await p.evaluate(()=>{const draw=World.render;window.seen=new Set()
   World.render=(...args)=>{window.runState=args[0];return draw(...args)}
   const frame=Defense.frame;Defense.frame=name=>{seen.add(name);return frame(name)}
  })
  await click('#pause');await click('[data-do=daySix]');await snap('Start')
  await click('[data-do=daySixStart]');await p.waitForFunction(()=>window.runState?.day===6)
  await snap('Camp')
  assert.deepEqual(await p.evaluate(()=>[runState.r[0],runState.walls.length,runState.walls.every(b=>b.s!==1||b.thorns)]),[415,46,true])
  assert(await p.evaluate(()=>['ironBarbs6','ironBarbs9','ironBarbs12','ironBarbs3','stoneBarbs5'].every(k=>seen.has(k))))
  const loc=async(x,y)=>p.evaluate(([x,y])=>{
   const a=World.locate(0,0),b=World.locate(1,0),scale=World.project(b.x-a.x,b.y-a.y)[0]
   return World.project(x-a.x,y-a.y).map(v=>v/scale)
  },[x,y])
  const tap=async(x,y)=>{const point=await loc(x,y);if(mobile)await p.touchscreen.tap(...point);else await p.mouse.click(...point)}
  if(mobile)await click('#sl2');else await p.keyboard.press('3')
  await p.waitForFunction(()=>runState.p[0].sel===2)
  await tap(48,-96)
  await p.waitForFunction(()=>runState.walls.some(b=>b.s===2&&b.x===48&&b.y===-96)&&seen.has('spikes'))
  assert.deepEqual(await p.evaluate(()=>runState.r.slice(0,2)),[411,88])
  await snap('Trap')
  await click('#sl6');await tap(48,-96)
  await p.waitForSelector('[data-do=improve]');await click('[data-do=improve]')
  await p.waitForFunction(()=>runState.walls.some(b=>b.s===2&&b.plus)&&seen.has('steelSpikes'))
  await snap('Steel')
  await click('#sl6')
  await p.evaluate(()=>{runState.p[0].x=81;runState.p[0].y=-154;World.reset()})
  await snap('AtWall')
  await click('#pause')
  await p.reload();await p.waitForSelector('button.primary[data-do=close]')
  await p.evaluate(()=>{const render=World.render;World.render=(...args)=>{window.runState=args[0];return render(...args)}})
  assert.equal(await p.locator('[data-do=daySix]').count(),0)
  await click('button.primary[data-do=close]')
  await p.waitForFunction(()=>window.runState?.walls?.some(b=>b.s===2&&b.plus))
  assert.deepEqual(await p.evaluate(()=>[runState.day,runState.walls.length]),[6,47])
  assert.deepEqual(errors,[])
  console.log('OK ',width,'Day 6, four corners, barbed upgrades, wooden and steel trap placement, save/reload.')
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
