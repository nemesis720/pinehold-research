const {chromium}=require('playwright'),assert=require('node:assert/strict'),url=require('node:url'),path=require('node:path')
const file=url.pathToFileURL(path.resolve(__dirname,'../dist/Pinehold.html')).href
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
 for(const phone of [true,false]){
  const p=await b.newPage({viewport:phone?{width:846,height:390}:{width:1200,height:680},isMobile:phone,hasTouch:phone})
  p.setDefaultNavigationTimeout(60000);p.setDefaultTimeout(17000)
  const errors=[]
  p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
  const tap=sel=>p.locator(sel).first()[phone?'tap':'click']()
  const shot=async name=>{if(process.env.QA_DIR){await p.waitForTimeout(280);await p.screenshot({path:path.join(process.env.QA_DIR,(phone?'phone-':'pc-')+name+'.jpg'),quality:93})}}
  const capture=async()=>{
   await p.waitForSelector('#load',{state:'hidden'})
   await p.evaluate(()=>{const render=World.render;World.render=(...a)=>{window.gNow=a[0];return render(...a)}})
   await p.waitForFunction(()=>window.gNow)
  }
  const aim=async(x,y,click=true)=>{
   const a=await p.evaluate(([x,y])=>{const o=World.locate(0,0),d=World.locate(1,0),s=World.project(d.x-o.x,d.y-o.y)[0];return World.project(x-o.x,y-o.y).map(n=>n/s)},[x,y])
   if(!click)return p.mouse.move(...a)
   if(phone)await p.touchscreen.tap(...a)
   else await p.mouse.click(...a)
  }
  await p.goto(file);await require('./prime.cjs')(p);await capture()
  await tap('[data-quick=tent]');await aim(0,0)
  if(phone)await tap('[data-quick=rotate]');else await p.keyboard.press('r')
  await p.waitForFunction(()=>gNow.p[0].placing===3)
  await shot('turn-tent');await tap('[data-quick=place]')
  await p.waitForFunction(()=>gNow.base.built&&gNow.base.turn===3)
  await p.evaluate(()=>{gNow.r.fill(999);for(let n of Pine.nodes)if(Math.hypot(n.x,n.y)<176)gNow.taken[n.id]=1;for(let i=0;i<4;i++)Pine.command(gNow,0,{k:'upgrade',key:'lvl'})})
  await p.waitForFunction(()=>gNow.base.lvl===4)
  await tap('#upgrade');await tap('[data-do=turnHome]')
  await p.waitForFunction(()=>gNow.base.turn===0)
  await shot('turn-keep')
  await tap('#build');await tap('[data-do=group-1]');await tap('[data-do=build-17]')
  await tap('[data-quick=rotate]')
  if(!phone)await aim(-48,72,false)
  await shot('press-aim');await aim(-48,72)
  await p.waitForFunction(()=>Pine.at(gNow,-48,72)?.turn===3)
  await tap('#sl6');await aim(-48,24);await tap('[data-do=turnPlaced]')
  await p.waitForFunction(()=>Pine.at(gNow,-48,72)?.turn===0)
  await tap('#sl6')
  await p.evaluate(()=>{let p=gNow.p[0];p.x=46;p.y=76;World.reset(2)
   for(let [s,x,y] of [[18,-48,0],[10,-48,-24],[19,0,24],[19,0,48],[20,0,72],[1,24,72],[1,-24,72],[3,72,-72]]){
    Pine.command(gNow,0,{k:'select',s});Pine.command(gNow,0,{k:'build',x,y})
    const w=Pine.at(gNow,x,y);if([20,19].includes(s)&&w)Pine.command(gNow,0,{k:'manage',id:w.id,mode:'improve'})
   }
   Pine.command(gNow,0,{k:'select',s:0})
  })
  await shot('village')
  await p.evaluate(()=>{let p=gNow.p[0];p.y=Pine.bridges[0]+51;p.x=Pine.river(Pine.bridges[0])+35;World.reset()})
  await shot('bridge')
  await p.evaluate(()=>{let p=gNow.p[0];p.y=Pine.places[0].y+30;p.x=Pine.places[0].x+52;World.reset()})
  await shot('hospital')
  await tap('#pause');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('pinehold.iso.save.1')||'null')?.base.turn===0)
  await p.reload();await p.waitForSelector('#load',{state:'hidden'});await tap('[data-do=close].primary')
  await capture();assert(await p.evaluate(()=>gNow.base.turn===0&&Pine.at(gNow,-48,72)?.turn===0))
  assert.deepEqual(errors,[])
  console.log('OK',phone?'Touch':'PC','rotated tent, home, press, reloaded turns, walked world')
  await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
