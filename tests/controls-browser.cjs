/* Mouse and keyboard on a computer: aimed swings, the use key, placing, the
   Controls page, conflicts, saved binds and reset. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),url=require('node:url')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']}),errors=[]
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.stack))
  const page=url.pathToFileURL(path.resolve(__dirname,'../dist/Pinehold.html')).href
  const snap=async n=>{if(process.env.QA_DIR)await p.screenshot({path:path.join(process.env.QA_DIR,n+'.png')})}
  await p.goto(page);await require('./prime.cjs')(p)
  // Where a point of the world is on screen. The camera follows the ranger.
  const spot=(x,y,lift=0)=>p.evaluate(([x,y,lift])=>{const w=innerWidth,h=innerHeight;let best=[0,0],d=1e9;for(let i=0;i<w;i+=8)for(let j=0;j<h;j+=8){const a=World.locate(i,j);if(!a)continue;const e=Math.hypot(a.x-x,a.y-y);if(e<d){d=e;best=[i,j]}}return [best[0],best[1]-lift]},[x,y,lift])
  await p.evaluate(()=>{const g=staged;g.started=true;g.clock=5;Object.assign(g.p[0],{x:60,y:60,tool:3,vx:0,vy:1});for(const n of Pine.nodes)if(Math.hypot(n.x-60,n.y-60)<130)g.taken[n.id]=1;window.foe=(x,y)=>{g.enemies=[{z:0,x,y,k:0,hp:500,max:500,cd:99,step:0,hurt:0,id:++g.serial,face:1,slow:0,rush:0,chill:999}];return g.enemies[0]}})
  await p.waitForTimeout(400)
  const hp=()=>p.evaluate(()=>staged.enemies[0]?.hp)
  const click=async(x,y,hold=60)=>{const [i,j]=await spot(x,y);await p.mouse.move(i,j);await p.mouse.down();await p.waitForTimeout(hold);await p.mouse.up();await p.waitForTimeout(320)}
  await p.evaluate(()=>foe(88,60))
  await click(20,60);assert.equal(await hp(),500,'a swing away from an enemy misses')
  assert(await p.evaluate(()=>staged.p[0].vx<-.5),'the ranger faces the mouse')
  await click(95,60);assert(await hp()<500,'a swing toward it hits')
  const one=500-await hp();await p.evaluate(()=>foe(88,60));await click(95,60,1200);assert(500-await hp()>=one*2.9,'holding keeps swinging')
  assert.equal(await p.evaluate(()=>staged.p[0].x),60,'clicking never walks')
  // A bow shoots the enemy under the mouse, not the closest one.
  await p.evaluate(()=>{const g=staged;foe(60,130);g.enemies.push({...g.enemies[0],id:++g.serial,x:100,y:60});g.p[0].tool=6;g.r[16]=50;g.p[0].cd=0})
  await click(60,135);await p.waitForTimeout(500);assert.deepEqual(await p.evaluate(()=>staged.enemies.map(e=>e.hp<500)),[true,false])
  // The axe chops what is pointed at. E gathers what is nearest, then opens doors.
  await p.evaluate(()=>{const g=staged;g.enemies=[];g.p[0].tool=0;g.p[0].cd=0;const [a,b]=Pine.nodes.filter(n=>n.k==='pine');window.pair=[a.id,b.id];Object.assign(a,{x:82,y:60});Object.assign(b,{x:36,y:60});delete g.taken[a.id];delete g.taken[b.id];Pine.land.reset?.(g.worldSeed);Pine.land.sync(g)})
  await click(80,60);await p.waitForFunction(()=>staged.work[pair[0]]>0&&!staged.work[pair[1]])
  await p.evaluate(()=>{const g=staged;for(const i of pair)g.taken[i]=1;g.r=g.r.map(()=>500)})
  // Right click dashes, and drops a building in hand.
  await p.mouse.click(640,300,{button:'right'});await p.waitForFunction(()=>staged.p[0].en<90)
  await p.keyboard.press('u');await p.waitForFunction(()=>staged.p[0].sel===12);await p.mouse.click(640,300,{button:'right'});await p.waitForFunction(()=>staged.p[0].sel===0)
  await p.evaluate(()=>{const g=staged;Pine.command(g,0,{k:'select',s:12});Pine.command(g,0,{k:'build',x:0,y:0});Object.assign(g.p[0],Pine.doorway(g.base,8))});await p.waitForTimeout(300)
  await p.keyboard.press('e');await p.waitForFunction(()=>staged.p[0].z===1)
  await p.waitForFunction(()=>/Build a bed/.test(document.querySelector('#tutorial').textContent));await snap('home-empty')
  await p.evaluate(()=>Object.assign(staged.p[0],Pine.cabin.exit(staged)));await p.waitForTimeout(200);await p.keyboard.press('g');await p.waitForFunction(()=>staged.p[0].z===0)
  // Placing still uses the left button.
  await p.evaluate(()=>{const g=staged;Object.assign(g.p[0],{x:72,y:60});for(const n of Pine.land.list(72,60,90))g.taken[n.id]=1});await p.waitForTimeout(300)
  await p.keyboard.press('4');await p.waitForFunction(()=>staged.p[0].sel===3);await click(72,96);assert(await p.evaluate(()=>staged.walls.some(b=>b.s===3)),'tower placed');await p.keyboard.press('Escape');await p.waitForFunction(()=>staged.p[0].sel===0)
  // A click on a building swings. The manage key opens it.
  await click(72,96);assert(await p.isHidden('#overlay'));await p.keyboard.press('7');await click(72,96);await p.waitForSelector('#panel h1:has-text("Watchtower")');await p.keyboard.press('Escape');await p.keyboard.press('Escape')
  await p.waitForFunction(()=>staged.p[0].sel===0)
  /* Controls page */
  await p.keyboard.press('Escape');await p.click('[data-do=controls]');await snap('controls')
  assert.equal(await p.locator('.bind').count(),await p.evaluate(()=>Keys.list.length))
  await p.click('[data-do=bind-eat-0]');assert.match(await p.textContent('.bindNote'),/Press a key/);await snap('controls-listening')
  await p.keyboard.press('r');assert.match(await p.textContent('.bindNote'),/R is now Eat\. It was Rotate building, which now has no key/)
  await p.click('[data-do=bind-attack-1]');await p.mouse.click(400,500,{button:'right'});assert.match(await p.textContent('.bindNote'),/Right click is now Swing/);assert.equal(await p.evaluate(()=>Keys.name('dash')),'Left Shift')
  await p.click('[data-do=bind-map-0]');await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>Keys.name('map')),'M');assert(await p.isVisible('.binds'))
  await p.click('[data-do=bind-tools-0]');await p.keyboard.press('Tab');assert.match(await p.textContent('.bindNote'),/reserved/)
  await p.click('[data-do=bind-build-0]');await p.keyboard.press('n');await p.click('#panel .actions [data-do=close]')
  assert.equal(await p.textContent('#build .keytag'),'N');await p.keyboard.press('n');await p.waitForSelector('#panel h1:has-text("Build")');await p.keyboard.press('n');await p.waitForSelector('#overlay',{state:'hidden'})
  await p.evaluate(()=>{staged.p[0].hp=50;staged.p[0].hunger=50});await p.keyboard.press('r');await p.waitForFunction(()=>staged.p[0].hp>=85)
  await p.reload();await p.waitForSelector('#load',{state:'hidden'});assert.equal(await p.evaluate(()=>Keys.name('eat')+Keys.name('build')),'RN')
  await p.keyboard.press('Escape');if(await p.isHidden('#overlay'))await p.keyboard.press('Escape');await p.click('[data-do=controls]');await p.click('[data-do=bindReset]');assert.equal(await p.evaluate(()=>Keys.name('eat')+Keys.name('build')+Keys.name('attack')),'FBLeft click')
  assert.deepEqual(errors,[])
  console.log('OK  Aimed melee, bow and axe, held button, dash, doors, placing, managing, '+31+' rebindable actions, conflicts, saving and reset.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
