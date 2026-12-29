/* Offline display and animation tests for a new install and a v1.8 preference. */
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),url=require('node:url')
const bundled=url.pathToFileURL(path.resolve(__dirname,'../dist/Pinehold.html')).href
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']})
 const errors=[]
 try{
 for(const [width,height,phone] of [[1280,720,false],[846,390,true]]){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:phone?2:1,hasTouch:phone,isMobile:phone})
  p.setDefaultNavigationTimeout(60000);p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.stack))
  const tap=s=>p.locator(s)[phone?'tap':'click']()
  const ready=()=>p.waitForSelector('#load',{state:'hidden'})
  await p.goto(bundled)
  // Storage touched before the page commits can come back empty in headless Chrome.
  await p.evaluate(v=>localStorage.setItem('pinehold.iso.graphics',v),phone?'Fine pixel':'Pixel')
  await require('./prime.cjs')(p);await ready()
  const verify=await p.evaluate(async()=>{
   // Every pose of every figure lands on whole pixels and is complete.
   const seen=[0,0,0],W=170,c=Cast.canvas(W).getContext('2d',{willReadFrequently:true})
   const check=(a,q,time,hero,least)=>{
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,W);c.setTransform(Pixel.PX,0,0,Pixel.PX,85,140);Cast.draw(c,a,q,time,hero)
    const b=c.getImageData(0,0,W,W).data;let area=0
    for(let k=3;k<b.length;k+=4){if(b[k]&&b[k]<255)throw Error('Soft edge '+a.name);if(b[k])area++}
    if(area<least)throw Error('Incomplete pose '+[a.id,a.skin,q.heading,area])
   }
   for(const a of Cast.all)if(a)for(let j=0;j<5;j++){
    const animal=a.id>=20&&a.id<24,q={heading:-j*Math.PI/4,id:0}
    check(a,q,0,false,animal?30:a.id===37?250:330);seen[1]++
    for(let f=0;f<a.walk;f++){check(a,{...q,moving:true,step:(f+.5)/a.walk*2*Math.PI},0,false,animal?30:a.id===37?250:330);seen[animal?2:1]++}
    for(let f=0;f<a.attack;f++){check(a,{...q,attack:.26*(1-(f+.5)/a.attack)},0,false,a.id===37?250:330);seen[1]++}
   }
   for(const m of Cast.models)for(const o of Skins.outfits)for(const [k] of Pine.tools.entries())for(let j=0;j<5;j++)for(const packShown of [true,false])for(const swing of [0,.1]){
    check(Cast.player({skin:m,outfit:o.id}),{heading:-j*Math.PI/4,tool:k,packShown,swing},0,true,420);seen[0]++
   }
   return seen
  })
  assert.deepEqual(verify,[4800,2050,160].map((n,i)=>i===1?verify[1]:n));assert(verify[1]>1900)
  await tap('#face0');await tap('[data-do=village]');await tap('[data-do=looks]')
  await p.waitForFunction(()=>document.getElementById('model').width===450)
  assert.equal(await p.locator('#model').evaluate(e=>getComputedStyle(e).imageRendering),'pixelated')
  for(let tab of [1,2,0])await tap('[data-do=tab-'+tab+']')
  for(let id of [1,4,5,7]){
   await tap('[data-do=pick-'+id+']')
   await p.waitForSelector('[data-do=pick-'+id+'][aria-pressed=true]')
  }
  await tap('[data-do=job-7]')
  assert.match(await p.locator('#panel').innerText(),/Powerhouse/)
  await tap('button.close')
  await tap('#sl0');await tap('[data-do=equip-1]')
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('pinehold.iso.save.1')).p[0].tool===1)
  await tap('#pause')
  assert.equal(await p.locator('[data-do=graphics]').count(),0)
  await tap('button.close')
  await p.keyboard.press('o')
  await p.reload();await ready()
  assert.equal(await p.locator('#face0').getAttribute('data-look'),'0,,')
  assert.equal(await p.locator('#sl0').getAttribute('data-tool'),'pickaxe')
  assert.equal(await p.locator('#field').evaluate(e=>getComputedStyle(e).imageRendering),'pixelated')
  assert.equal(await p.evaluate(()=>localStorage.getItem('pinehold.iso.graphics')),phone?'Fine pixel':'Pixel')
  await p.close()
  console.log('OK ',width,'every pose, outfit and weapon on whole pixels, gallery, legacy graphics ignored and selection saved.')
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
