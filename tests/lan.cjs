const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{spawn}=require('node:child_process')
;(async()=>{
let port=27394;
const child=spawn(process.execPath,['host.cjs'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:String(port),PINEHOLD_BIND:'127.0.0.1',PINEHOLD_SEED:'592367',PINEHOLD_SAVE:''}});
let browser;
try{
 const ready=new Promise((ok,fail)=>{
  let t=setTimeout(()=>fail(new Error('No host')),5000);
  child.stdout.on('data',d=>{if(d.toString().includes('Player 1 on this computer')){clearTimeout(t);ok()}})
  child.on('error',fail)
 })
 await ready
 browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']})
 let a=await browser.newPage(),b=await browser.newPage(),errs=[]
 for(let p of [a,b]){p.setDefaultNavigationTimeout(60000);p.setDefaultTimeout(20000);p.on('pageerror',err=>errs.push(err.message))}
 await a.goto('http://127.0.0.1:'+port+'/host')
 await a.click('[data-do=avatar-0]');await a.waitForFunction(()=>document.querySelector('#mode').textContent.includes('LAN')&&document.querySelector('#overlay').hidden)
 await a.click('#coop')
 let invite=await a.locator('#address').innerText()
 let token=new URL(invite).hash
 assert.ok(token.startsWith('#crew='))
 await a.click('[data-do=close]')
 await b.goto('http://127.0.0.1:'+port+'/'+token)
 await b.click('[data-do=avatar-1]');await b.waitForFunction(()=>document.querySelector('#mode').textContent.includes('P2')&&document.querySelector('#overlay').hidden);
 await a.waitForSelector('#face1')
 await a.evaluate(()=>{const draw=World.render;World.render=(...args)=>{window.teamState=args[0];return draw(...args)}})
 await a.waitForFunction(()=>window.teamState?.p[1]?.avatar===1)
 assert.deepEqual(await a.evaluate(()=>teamState.p.map(q=>[q.avatar,q.tool])),[[0,4],[1,4]])
 await Promise.all([a.keyboard.down('e'),b.keyboard.down('e')])
 await a.waitForFunction(()=>teamState.r[0]>=8&&teamState.r[1]>=3)
 await a.keyboard.down('w');await b.keyboard.down('d')
 await a.waitForFunction(()=>teamState.p[0].x<-42&&teamState.p[1].x>43)
 await a.keyboard.up('w');await b.keyboard.up('d')
 await a.waitForFunction(()=>teamState.r[0]>=16)
 await a.keyboard.up('e');await b.keyboard.up('e')
 await b.click('[data-quick=firstaxe]');await b.click('[data-do=make-tool-0-0]')
 await a.waitForFunction(()=>teamState.p[1].tool===0&&teamState.kit[0]===1)
 assert.deepEqual(await a.evaluate(()=>teamState.p.map(q=>[q.avatar,q.tool])),[[0,4],[1,0]])
 console.log('OK  Two seats chose different avatars and foraged. Female Survivor crafted a shared axe.')
 await b.click('#face1');await b.click('[data-do=village]');await b.click('[data-do=job-4]')
 assert.match(await b.locator('#panel').innerText(),/Scientist/)
 await b.click('button.close')
 await a.click('[data-quick=tent]');await a.waitForFunction(()=>teamState.p[0].sel===12)
 const aim=await a.evaluate(()=>{
  const o=World.locate(0,0),d=World.locate(1,0),s=World.project(d.x-o.x,d.y-o.y)[0]
  return World.project(-48-o.x,-o.y).map(n=>n/s)
 })
 const wood=await a.evaluate(()=>teamState.r[0])
 await a.mouse.click(...aim);await a.click('[data-quick=place]')
 await a.waitForFunction(()=>teamState.base.built)
 for(const page of [a,b])await page.waitForFunction(v=>document.getElementById('res0').textContent===String(v),wood-8)
 await a.keyboard.press('g')
 await b.evaluate(()=>{const draw=World.render;World.render=(...args)=>{window.sharedRoom=args[0].home;return draw(...args)}})
 await a.click('[data-quick=furnish]');await a.click('[data-piece="021"]')
 await a.click('[data-edit=turn]');await a.click('[data-edit=place]')
 await b.waitForFunction(v=>window.sharedRoom?.rev===1&&document.getElementById('res0').textContent===String(v),wood-10)
 assert.deepEqual(await b.evaluate(()=>[sharedRoom.placed.length,sharedRoom.placed.at(-1).key,sharedRoom.placed.at(-1).t]),[1,'021',2])
 await a.waitForFunction(()=>document.getElementById('roomCount').textContent.startsWith('1'))
 await a.click('[data-edit=done]')
 await b.click('#pause');await a.waitForSelector('#panel button.primary')
 assert.equal(await a.locator('#panel button.primary').innerText(),'Resume')
 assert.deepEqual(errs,[])
 console.log('OK  Two browser seats share a player-built tent, rotated furniture, resource costs, independent tools and pause via LAN.')
}finally{if(browser)await browser.close();child.kill()}
})().catch(e=>{console.error(e);process.exitCode=1})
