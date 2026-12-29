/* Run after bundling. Requires Playwright Chromium or CHROME pointing to a local Chrome build. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),url=require('node:url');
const bundled=url.pathToFileURL(path.resolve(__dirname,'../dist/Pinehold.html')).href;
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']});
const errors=[];
try{
async function start(mobile=false){
 const p=await browser.newPage({viewport:mobile?{width:846,height:390}:{width:1192,height:670},hasTouch:mobile,isMobile:mobile});
 p.setDefaultNavigationTimeout(30000);p.setDefaultTimeout(10000);p.on('pageerror',e=>errors.push(e.stack));p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,180))})
 await p.goto(bundled);await require('./prime.cjs')(p);
 await p.evaluate(()=>{const orig=World.render;World.render=(...a)=>{window.state=a[0];return orig(...a)}});
 await p.waitForFunction(()=>!!window.state);
 return p
}
let p=await start();
const pos=(x,y)=>p.evaluate(([x,y])=>{
 const a=World.locate(0,0),b=World.locate(1,0),c=World.locate(0,1),
 q=World.project(x-a.x,y-a.y);return [q[0]/World.project(b.x-a.x,b.y-a.y)[0],q[1]/World.project(c.x-a.x,c.y-a.y)[1]]
},[x,y])
const poll=(fn)=>p.waitForFunction(fn,undefined,{timeout:3600});
const get=()=>p.evaluate(()=>JSON.parse(JSON.stringify(state)));
const click=async selector=>p.locator(selector).first().click();
const checkView=async name=>{if(process.env.QA_DIR)await p.screenshot({path:path.join(process.env.QA_DIR,name+'.jpg'),quality:88})};
let projection=await p.evaluate(()=>{
 let worst=0;
 for(let j=0;j<150;j++){let x=Math.random()*1400-700,y=Math.random()*1000-500,r=World.inverse(...World.project(x,y));worst=Math.max(worst,Math.hypot(r.x-x,r.y-y))}
 return [worst,Math.atan2(...World.project(24,0).reverse())*180/Math.PI,Cast.all.filter(Boolean).length]
});
assert.ok(projection[0]<1e-8&&Math.abs(projection[1]-31.62)<.13&&projection[2]===36)
console.log('OK  29 models, projection error <1e-8. Floor edge angle',projection[1].toFixed(2))
await click('#face0');await click('[data-do=village]');await click('[data-do=looks]');
for(let j of [1,2,3,0]){
 await click('[data-do=tab-'+j+']');assert.equal(await p.locator('.card').count(),j===3?4:8)
}
await click('[data-do=pick-6]');await click('[data-do=job-6]');assert.match(await p.locator('#panel').innerText(),/Sawmill/);await click('button.close');await poll(()=>state.p[0].look===0);
await click('#zoom');await click('#zoom');await click('#zoom');
await click('[data-quick=tent]');await poll(()=>state.p[0].sel===12);
await p.mouse.click(...await pos(0,0));await click('[data-quick=place]');await poll(()=>state.base.built===true)
assert.equal((await get()).r[0],20)
await click('#sl1');await poll(()=>state.p[0].sel===1)
let from=await pos(-24,24),to=await pos(24,24);
await p.mouse.move(...from);await p.mouse.down();await p.mouse.move(...to,{steps:6});await checkView('drag');await p.mouse.up();await poll(()=>state.walls.length===3)
assert.deepEqual((await get()).walls.map(w=>[w.x,w.y]),[[-24,24],[0,24],[24,24]]);
await p.keyboard.press('z');await poll(()=>state.walls.length===0);await p.keyboard.press('Escape')
await p.evaluate(()=>{Pine.rules.roads=false;staged.r=staged.r.map(()=>100)});await click('#upgrade');await click('[data-do=up-lvl]');await p.waitForTimeout(200);if(await p.locator('#overlay').isVisible())await p.keyboard.press('Escape');
await poll(()=>state.base.lvl===1);
console.log('OK  Tent placement, drag 3 tiles, undo, upgrade and resident guide.')
await p.keyboard.press('g');await poll(()=>state.p[0].z===1)
await p.keyboard.down('s');await poll(()=>state.p[0].y>73);await p.keyboard.up('s');
await p.keyboard.press('g');await poll(()=>state.p[0].z===0);
await p.keyboard.down('d');await p.waitForTimeout(210);await p.keyboard.up('d');
let before=(await get()).p[0];await p.waitForTimeout(300);let after=(await get()).p[0];
assert.equal(after.x,before.x);assert.equal(after.y,before.y);
await click('#coop');await click('[data-do=toggle]');await click('[data-do=avatar-1]');await poll(()=>state.p.length===2);
await p.keyboard.down('ArrowRight');await p.waitForTimeout(650);await p.keyboard.up('ArrowRight');
let a=await get();assert.ok(Math.abs(a.p[0].x-a.p[1].x)>30)
await p.keyboard.press('m');await p.waitForSelector('#bigmap');await p.keyboard.press('Escape');
await click('#clock');await click('[data-do=night]');await poll(()=>state.night&&state.enemies.length>0);await checkView('night')
await click('#pause');await p.reload();await p.waitForSelector('#panel .primary');assert.match(await p.locator('#panel').innerText(),/Resume/);await p.close();
console.log('OK  Room entry and exit, key release, co-op, map, first wave, save and reload.')
p=await start(true)
await p.evaluate(()=>testShelter());await poll(()=>state.p[0].z===1);
let g=await get();assert.deepEqual(g.r.slice(0,3),[2,4,2])
await checkView('mcabin');
const pad=await p.locator('#touch .pad').boundingBox(),client=await p.context().newCDPSession(p),
 drag=async(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:pad.x+pad.width*(x+.5),y:pad.y+pad.height*(y+.5)}]});
await drag('touchStart',0,0);await drag('touchMove',-.235,.173);await poll(()=>state.p[0].y>52);await drag('touchEnd');
await p.waitForTimeout(150);before=(await get()).p[0];await p.waitForTimeout(200);after=(await get()).p[0];assert.equal(after.x,before.x);assert.equal(after.y,before.y)
await p.tap('#nearby button');await poll(()=>state.p[0].z===0)
await checkView('moutside');await p.tap('#zoom');await p.waitForTimeout(250);await checkView('mzoom')
console.log('OK  Mobile shelter, touch joystick, stop, exit and zoom.')
await p.close()
p=await start()
await p.keyboard.down('a');await poll(()=>state.p[0].x< -34);await p.keyboard.up('a');await p.keyboard.down('e');await poll(()=>state.collected>0);await p.keyboard.up('e')
await p.waitForTimeout(200);await p.keyboard.press('j');await click('[data-do=looks]');await click('[data-do=tab-2]');await click('[data-do=pick-27]');await p.waitForTimeout(370);await p.keyboard.press('Escape')
assert(await p.evaluate(()=>Cast.all.every(a=>!a||Cast.pictures['actor'+a.id].naturalWidth>0)))
assert.ok((await get()).collected>0);console.log('OK  Walk, gather and decode every animation sheet.')
assert.deepEqual(errors,[])
}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
