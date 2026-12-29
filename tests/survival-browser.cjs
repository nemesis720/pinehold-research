/* Run against the offline build. Travel, crafting and visits use the actual controls. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']})
 const errors=[]
 try{
  const p=await b.newPage({viewport:{width:846,height:390},isMobile:true,hasTouch:true})
  p.setDefaultTimeout(16000);p.setDefaultNavigationTimeout(60000)
  p.on('pageerror',err=>{errors.push(err.message);console.error(err.stack)})
  const tap=s=>p.locator(s).first().tap(),act=k=>tap('[data-do="'+k+'"]')
  const snap=async name=>{if(process.env.QA_DIR){await p.waitForTimeout(260);await p.screenshot({path:path.join(process.env.QA_DIR,'survival-'+name+'.jpg'),quality:93})}}
  const watch=async()=>{await p.waitForSelector('#load',{state:'hidden'});await p.evaluate(()=>{
   const orig=World.render;World.render=(...args)=>{window.sim=args[0];return orig(...args)}
  })}
  // Set after loading. Storage touched before the page commits can come back empty in headless Chrome.
  await p.goto(pathToFileURL(path.resolve(__dirname,'../dist/Pinehold.html')).href)
  await p.evaluate(()=>localStorage.setItem('pinehold.iso.tap','yes'));await p.reload()
  await watch()
  await p.keyboard.press('Escape');await snap('choice')
  assert(await p.locator('[data-do=avatar-0]').isVisible())
  await act('avatar-1');await p.waitForFunction(()=>window.sim?.p[0].avatar===1)
  assert.deepEqual(await p.evaluate(()=>[sim.base.built,sim.walls.length,sim.p[0].tool,Cast.player(sim.p[0]).skin,Pine.companionAt(sim).id]),[false,0,4,'f',0])
  assert.equal(await p.locator('[data-quick=restore]').count(),0)
  await snap('start')
  assert.equal(await p.evaluate(()=>{
   const a=Cast.player(sim.p[0]),c=Cast.canvas(280,280).getContext('2d',{willReadFrequently:true}),poses=new Set()
   for(let tool=0;tool<5;tool++)for(const packShown of [false,true]){
    c.clearRect(0,0,280,280);c.save();c.translate(137,197)
    Cast.draw(c,a,{tool,packShown,heading:-.67},.12,true,0,129);c.restore()
    poses.add(c.canvas.toDataURL())
   }
   return poses.size
  }),10)
  const cdp=await p.context().newCDPSession(p),btn=await p.locator('#touch .axe').first().boundingBox()
  const hold=down=>cdp.send('Input.dispatchTouchEvent',{type:down?'touchStart':'touchEnd',touchPoints:down?[{x:btn.x+btn.width/2,y:btn.y+btn.height/2}]:[]})
  await hold(true);await p.waitForSelector('[data-quick=firstaxe]');await hold(false)
  await tap('[data-quick=firstaxe]');await act('make-tool-0-0')
  await p.waitForFunction(()=>sim.p[0].tool===0&&sim.kit[0]===1)
  await tap('#sl0');await snap('equipment');await act('forge-0')
  assert.match(await p.locator('#panel').innerText(),/Pitch a tent first/)
  await tap('button.close')
  await p.keyboard.down('e');await p.keyboard.down('w')
  await p.waitForFunction(()=>sim.p[0].x<-45);await p.keyboard.up('w')
  await p.waitForFunction(()=>sim.r[0]>=5);await p.keyboard.up('e')
  await p.keyboard.down('e');await p.keyboard.down('d')
  await p.waitForFunction(()=>sim.p[0].x>-6);await p.keyboard.up('d')
  await p.waitForFunction(()=>sim.r[0]>=8);await p.keyboard.up('e')
  await tap('[data-quick=tent]')
  await p.touchscreen.tap(430,194)
  await tap('[data-quick=place]');await p.waitForFunction(()=>sim.base.built)
  console.log('OK  Female Survivor with ten equipment combinations, touch hold, craft, build.')
  await tap('#minimap');await act('locateBuddy')
  await p.waitForFunction(()=>!sim.p[0].goal&&Pine.usePrompt(sim,sim.p[0])?.cmd==='companion',null,{timeout:45000})
  await snap('found');await tap('#nearby button');await snap('invite');await act('invite')
  await p.waitForFunction(()=>sim.companion.recruited)
  await tap('#minimap');await act('home')
  await p.waitForFunction(()=>!sim.p[0].goal&&Pine.usePrompt(sim,sim.p[0])?.cmd==='enter1',null,{timeout:45000})
  await tap('#nearby button');await p.waitForFunction(()=>sim.p[0].z===1)
  await snap('room')
  // Let the camera draw the room before locating anyone in it.
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const point=await p.evaluate(()=>{
   const q=Pine.companionAt(sim),o=World.locate(0,0),d=World.locate(1,0),s=World.project(d.x-o.x,d.y-o.y)[0],v=World.project(q.x-o.x,q.y-o.y)
   return [v[0]/s,(v[1]-20)/s]
  })
  await p.touchscreen.tap(...point)
  await p.waitForSelector('.guest')
  assert.match(await p.locator('#panel').innerText(),/Male Survivor/)
  await tap('button.close')
  console.log('OK  Walked to the map marker, invited a companion and tapped him inside the tent.')
  // Fast-forward the settlement only for late tier UI coverage.
  await p.evaluate(()=>{Pine.rules.roads=false;sim.r=Pine.resourceNames.map(()=>300);sim.village.rank=2;Pine.command(sim,0,{k:'upgrade',key:'lvl'});sim.home.placed.push({key:'020',c:8,r:0,t:3,id:1})})
  for(let rank=0;rank<5;rank++){
   await tap('#sl0');await act('forge-3')
   if(rank===4)await snap('mythic')
   await act('make-tool-3-'+rank)
   await p.waitForFunction(v=>sim.kit[3]===v,rank+1)
  }
  await tap('#sl0');await snap('sword');await tap('button.close')
  await tap('#pause');await p.reload();await watch();await tap('button.primary[data-do=close]')
  await p.waitForFunction(()=>window.sim?.p[0].z===1)
  assert.deepEqual(await p.evaluate(()=>[sim.p[0].avatar,sim.kit[3],sim.p[0].tool,sim.companion.recruited,Pine.companionAt(sim).avatar]),[1,5,3,true,0])
  await tap('#pause');await act('confirm');await act('new')
  await act('avatar-0')
  await p.waitForFunction(()=>sim.p[0].avatar===0&&!sim.base.built)
  assert.deepEqual(await p.evaluate(()=>[Pine.companionAt(sim).id,sim.companion.recruited,sim.p[0].tool,...sim.kit]),[28,false,4,...Array(12).fill(0)])
  assert.deepEqual(errors,[])
  console.log('OK  Upgraded sword to Mythic. Reload preserved companion and gear. Restart reversed the pairing.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
