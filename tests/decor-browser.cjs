// Decorate a shelf, a table and a wall with a mouse and by touch.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']})
 for(const touch of [false,true]){
  const c=await b.newContext({viewport:touch?{width:846,height:390}:{width:1280,height:720},hasTouch:touch,isMobile:touch}),p=await c.newPage(),errors=[]
  p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(20000)
  await p.goto('file://'+path.resolve(__dirname,'../dist/Pinehold.html'));await require('./prime.cjs')(p)
  await p.evaluate(()=>{const g=staged;g.r=g.r.map(()=>500);Pine.command(g,0,{k:'select',s:12});Pine.command(g,0,{k:'build',x:0,y:0});g.base.lvl=2;Object.assign(g.p[0],{z:1,x:0,y:60,goal:null})
   const put=(key,c,r,t)=>Pine.cabin.edit(g,g.p[0],{op:'place',id:0,key,c,r,t,rev:g.home.rev});put('dining',9,4,0)})
  await p.waitForTimeout(400)
  if(touch)await p.locator('button:has-text("Furnish"),button:has-text("Build a bed")').first().tap();else await p.keyboard.press('KeyB')
  const press=async s=>{await p.waitForTimeout(120);touch?await p.locator(s).tap():await p.locator(s).click()}
  const aim=(u,t)=>p.evaluate(([x,y])=>{const f=document.getElementById('field').getBoundingClientRect();let best=null,d=1e9;for(let i=0;i<innerWidth;i+=2)for(let j=0;j<innerHeight;j+=2){const q=World.locate(i,j);if(!q)continue;const [a,b]=World.project(q.x,q.y),e=Math.hypot(a-x,b-y);if(e<d){d=e;best=[i,j]}}return best},[u,t])
  const home=()=>p.evaluate(()=>JSON.parse(JSON.stringify(staged.home)))
  // A shelf dragged high up on the left wall.
  await press('[data-tab="3"]');await press('[data-piece=shelf]')
  const [x0,y0]=await p.evaluate(()=>{const F=Pine.cabin,x=F.left,y=F.top+24*4;const [u,t]=World.project(x,y);return [u,t-50]})
  const at=await aim(x0,y0);touch?await p.touchscreen.tap(...at):await p.mouse.click(...at)
  await press('[data-edit=up]');await press('[data-edit=down]');await press('[data-edit=place]');let h=await home(),shelf=h.placed.at(-1)
  assert.equal(shelf.key,'shelf');assert.equal(shelf.t,2);assert(shelf.up>=33,'height '+shelf.up)
  // A vase on the middle of the table, then books on the shelf.
  await press('[data-tab="2"]')
  for(const [key,host,k] of [['vase',1,1],['books',shelf.id,2]]){
   await press('[data-piece='+key+']')
   const spot=await p.evaluate(([id,k])=>{const s=World.slots(staged,0,0).find(o=>o.on===id&&o.at===k);return [s.u,s.t-5]},[host,k]),q=await aim(...spot)
   touch?await p.touchscreen.tap(...q):await p.mouse.click(...q)
   if(key==='vase')await p.screenshot({path:'/tmp/decor-'+(touch?'touch':'pc')+'.png'})
   await press('[data-edit=place]');const a=(await home()).placed.at(-1);assert.deepEqual([a.key,a.on,a.at],[key,host,k])
  }
  // Colors, then store the table. The vase goes with it.
  await press('[data-tab="3"]');await press('[data-look="0-2"]');assert.deepEqual((await home()).look,[2,0])
  await press('[data-tab="1"]')
  const t=await p.evaluate(()=>{const o=Pine.cabin.box(staged.home.placed[0]);const [u,t]=World.project(o.x,o.y);return [u-14,t-17]}),q=await aim(...t);touch?await p.touchscreen.tap(...q):await p.mouse.click(...q)
  await press('[data-edit=store]');h=await home();assert.deepEqual([h.stored.dining,h.stored.vase,h.placed.length],[1,1,2])
  assert.deepEqual(errors,[]);console.log('OK ',touch?'Touch':'PC','shelf on the wall, vase on the table, books on the shelf, room colors, storing with contents.');await c.close()
 }
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
