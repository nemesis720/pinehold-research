// The problem report on PC and touch: opens from pause, holds the facts, hides paths, copies.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox']}),version=require('../package.json').version
 for(const touch of [false,true]){
  const c=await b.newContext({viewport:touch?{width:846,height:390}:{width:1280,height:720},hasTouch:touch,isMobile:touch}),p=await c.newPage();p.setDefaultTimeout(20000)
  await p.goto('file://'+path.resolve(__dirname,'../dist/Pinehold.html'));await require('./prime.cjs')(p)
  await p.evaluate(()=>{staged.started=true;setTimeout(()=>{const e=Error('made for the test');e.stack='Error: made for the test\n at play (file:///C:/Users/Someone/Desktop/game.html:3:9)\n at C:\\Users\\Someone\\x.js:1';throw e},0)});await p.waitForTimeout(700)
  if(touch)await p.locator('[data-do=pause],#pause').first().tap();else await p.keyboard.press('Escape')
  const press=async s=>{const l=p.locator(s).first();await l.scrollIntoViewIfNeeded();touch?await l.tap():await l.click()}
  await press('[data-do=report]');const text=await p.locator('#reportText').inputValue()
  assert(text.includes('Version: '+version));assert(/day \d/.test(text));assert(/fps/.test(text));assert(text.includes('made for the test'));assert(!/Someone|Users/.test(text),text)
  await p.screenshot({path:'/tmp/report-'+(touch?'touch':'pc')+'.png'})
  await press('[data-do=copyReport]');await p.waitForTimeout(200);assert.match(await p.locator('[data-do=copyReport]').textContent(),/Copied/)
  await press('[data-do=pause]');assert.equal(await p.locator('[data-do=report]').count(),1)
  console.log('OK ',touch?'Touch':'PC','problem report');if(!touch)console.log(text);await c.close()
 }
 await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
