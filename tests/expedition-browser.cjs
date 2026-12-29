/* Launch a seeded, standalone save. Exercise real menu controls and in-game triggers. */
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),url=require('node:url')
const file=url.pathToFileURL(path.resolve(__dirname,'../dist/Pinehold.html')).href
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']})
 try{
 for(let phone of [true,false]){
  let p=await b.newPage({viewport:phone?{width:846,height:390}:{width:1192,height:670},isMobile:phone,hasTouch:phone})
  p.setDefaultNavigationTimeout(60000);p.setDefaultTimeout(20000)
  const errors=[]
  p.on('pageerror',e=>{console.log(e.message.slice(0,175));errors.push(e.message)})
  const snap=async name=>{if(process.env.QA_DIR){await p.waitForTimeout(350);await p.screenshot({path:path.join(process.env.QA_DIR,(phone?'touch-':'desk-')+name+'.jpg'),quality:88})}}
  const tap=selector=>p.locator(selector).first()[phone?'tap':'click']()
  const action=k=>tap('[data-do="'+k+'"]')
  const get=async()=>{
   await p.waitForSelector('#load',{state:'hidden'})
   await p.evaluate(()=>{let f=World.render;World.render=(...args)=>{window.sim=args[0];return f(...args)}})
   // Pause on resume, then expose the current state through the next render.
   if(await p.locator('[data-do=close].primary').count())await tap('[data-do=close].primary')
   await p.waitForFunction(()=>!!window.sim)
  }
  await p.goto(file);await require('./prime.cjs')(p);await get()
  const initial=await p.evaluate(()=>sim.worldSeed)
  await p.evaluate(()=>testShelter());await p.waitForFunction(()=>sim.p[0].z===1)
  await tap('#pause');await action('worlds');await snap('worlds');await action('slot-1')
  await action('reroll');await p.fill('#worldNumber','0');assert.equal(await p.isDisabled('[data-do=makeWorld]'),true)
  await p.fill('#worldNumber','592367');await snap('seed');await action('makeWorld');await require('./prime.cjs')(p)
  await p.waitForFunction(()=>sim.worldSeed===592367&&sim.p[0].z===0)
  await snap('start')
  await p.keyboard.press('m');await p.waitForSelector('#bigmap');await snap('map');await tap('button.close')
  await tap('#pause');await action('worlds');await action('load-0')
  await p.waitForFunction(n=>sim.worldSeed===n&&sim.base.built&&sim.p[0].z===1,initial)
  await tap('#pause');await action('worlds');await action('load-1');await p.waitForFunction(()=>sim.worldSeed===592367)
  await p.reload();await get();assert.equal(await p.evaluate(()=>sim.worldSeed),592367)
  console.log('OK  '+(phone?'Touch':'PC')+' slots, resume, seed number input, reroll and forest map.')
  // Move to a doorway, use the real action prompt, clear a room and take both routes.
  await p.evaluate(()=>{Pine.rules.roads=false;sim.r.fill(900);sim.base.axe=5;Pine.command(sim,0,{k:'select',s:12});Pine.command(sim,0,{k:'build',x:-96,y:48});Pine.command(sim,0,{k:'upgrade',key:'lvl'});sim.kit.fill(1);sim.p[0].tool=0;Object.assign(sim.p[0],Pine.doorway(sim.base,6));Pine.command(sim,0,{k:'action',cmd:'enter1'});const a=sim.p[0];Object.assign(a,{x:0,y:86});Pine.command(sim,0,{k:'action',cmd:'leave'});for(let j=0;j<3;j++)Pine.command(sim,0,{k:'upgrade',key:'lvl'})})
  await p.waitForFunction(()=>sim.p[0].z===0&&sim.base.lvl===4)
  await snap('keep');await tap('#build');await snap('defenses')
  await action('group-1');await snap('machines')
  await action('group-2');await snap('decor');await action('build-13')
  await p.waitForFunction(()=>sim.p[0].sel===13);await tap('#cancel')
  await p.evaluate(()=>{
   const q=sim.p[0]
   for(const [j,s] of [13,14,15,16,17,18,19,20,10].entries()){
    let pos
    for(let y=24;y<=144&&!pos;y+=24)for(let x=-144;x<=0&&!pos;x+=24)if(!Pine.spot(sim,x,y,s))pos={x,y}
    if(!pos)throw Error('no build site')
    Pine.command(sim,0,{k:'select',s});Pine.command(sim,0,{k:'build',...pos})
   }
   Pine.command(sim,0,{k:'select',s:0})
   if(sim.walls.length!==9)throw Error('missing builds')
  })
  await snap('built')
  const at=async (x,y)=>p.evaluate(([x,y])=>{const k=sim.p[0].z?Delves.S:1;Object.assign(sim.p[0],{x:x*k,y:y*k,hp:100,hurt:30})},[x,y])
  const guard=()=>p.evaluate(()=>{sim.enemies=sim.enemies.filter(e=>e.z!==sim.p[0].z)})
  const use=async cmd=>{
   await p.waitForFunction(cmd=>Pine.usePrompt(sim,sim.p[0])?.cmd===cmd,cmd)
   await tap('#nearby [data-action="0"]')
  }
  for(let z of phone?[3,6]:[3,4,5,6,7]){
   const [x,y]=await p.evaluate(z=>{let d=Pine.room(z);return [d.x,d.y+32]},z)
   await at(x,y);await snap('door'+z);await use('enter'+z);await p.waitForFunction(z=>sim.p[0].z===z,z);await snap('room'+z);await guard()
   if(z<6){await at(-122,35);await use('supply')}
   await at(0,-59);await use('open')
   if(z>=6){
    for(let i=0;i<2;i++){await at(128,-51);await use('down');await guard();if(!i){await at(0,-59);await use('open')}}
    await snap('hall'+z)
    await at(0,-59);await use('open')
    for(let i=0;i<2;i++){await at(i?119:-119,32);await use('seal'+i)}
    await at(-127,-51);await use('vault');await snap('vault'+z);await at(-130,76);await use('up')
    await at(128,-51);await use('down');await guard();await snap('deep'+z);await at(0,-59);await use('open');await at(128,-51);await use('boss');await snap('boss'+z);await guard()
    await at(0,-59);await use('open')
    assert.ok(await p.evaluate(z=>sim.relics[z+6],z))
   }
   await at(0,85);await use('leave');await p.waitForFunction(()=>!sim.p[0].z)
  }
  assert.deepEqual(errors,[]);await p.close()
  console.log('OK  '+(phone?'Touch':'PC')+' structures, travel, seals, side vaults, boss rooms and relic collection.')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
