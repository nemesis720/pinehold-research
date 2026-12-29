// The Windows app with two copies on two ports. PINEHOLD_EXE="wine path" runs the built program.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),os=require('node:os'),{spawn}=require('node:child_process')
const root=path.resolve(__dirname,'..'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'pine-')),exe=process.env.PINEHOLD_EXE?.split(' '),wine=p=>exe?'Z:'+p.replaceAll('/','\\'):p
const kids=[],start=(port,name)=>new Promise((ok,bad)=>{
 const [cmd,...args]=exe||[process.execPath,path.join(root,'pc/app.cjs')],env=exe?{HOME:'/root',PATH:process.env.PATH,WINEPREFIX:process.env.WINEPREFIX,WINEDEBUG:'-all'}:{...process.env}
 const c=spawn(cmd,args,{stdio:'ignore',env:{...env,PINEHOLD_PORT:String(port),PINEHOLD_DATA:wine(path.join(tmp,name)),PINEHOLD_NO_WINDOW:'1'}});kids.push(c)
 const t=setTimeout(()=>bad(Error('No start '+name)),60000);c.on('error',bad);const poll=setInterval(()=>fetch('http://127.0.0.1:'+port+'/info').then(r=>{if(r.ok){clearInterval(poll);clearTimeout(t);ok(c)}},()=>{}),300);c.gone=new Promise(r=>c.on('exit',r))})
;(async()=>{let browser;try{
 let host=await start(47815,'host');await start(47915,'friend')
 browser=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server']})
 const errs=[],page=async()=>{const p=await browser.newPage({viewport:{width:1280,height:720}});p.setDefaultTimeout(25000);p.on('pageerror',e=>errs.push(e.stack));return p}
 const spy=async p=>{await p.waitForFunction(()=>typeof World!=='undefined'&&document.getElementById('load').hidden);await p.evaluate(()=>{const d=World.render;World.render=(...a)=>{window.S=a[0];return d(...a)}})}
 let a=await page();const b=await page(),snap=async(p,n)=>{if(process.env.QA_DIR)await p.screenshot({path:path.join(process.env.QA_DIR,n+'.png')})}
 await a.goto('http://127.0.0.1:47815/menu');await a.waitForFunction(()=>document.fonts.ready.then(()=>true));await snap(a,'menu')
 // A solo world is saved in the window and can be taken online.
 await a.click('#solo');await a.click('[data-do=avatar-0]');await spy(a);await a.waitForFunction(()=>window.S?.p[0].avatar===0)
 await a.evaluate(()=>{const g=S,P=Pine,c=(k,o={})=>P.command(g,0,{k,...o});P.rules.roads=false;for(const n of P.land.list(0,0,300))if(n.k!=='cache')g.taken[n.id]=1;const full=()=>g.r=g.r.map(()=>900);full();c('select',{s:12});c('build',{x:0,y:0});for(let i=0;i<3;i++){full();c('upgrade',{key:'lvl'})}
  for(const [s,x,y] of [[21,-96,48],[11,96,24],[8,0,72],[23,96,96]]){full();c('select',{s});c('build',{x,y})}c('select',{s:0});full();g.town.people=4;g.town.stock.fill(9);g.trust[1]=70;P.realm.enlist(g,0,'fighter');g.companion.recruited=true;c('assign',{role:1,id:g.walls.find(b=>b.s===8).id,expect:0});g.started=true})
 await a.keyboard.press('c');await a.click('[data-do=pchost]');await a.waitForFunction(()=>location.hash.length>20&&document.getElementById('mode')?.textContent.includes('LAN'));await spy(a)
 await a.waitForFunction(()=>window.S?.base.built&&S.walls.length===4)
 if(await a.locator('#overlay').isVisible())await a.keyboard.press('Escape')
 await a.click('#coop');await snap(a,'invite');const link=await a.locator('#address').innerText();assert.match(link,/^http:\/\/\d+\.\d+\.\d+\.\d+:47816\/#crew=/);await a.keyboard.press('Escape')
 // Wrong links explain themselves. The right one joins through the friend's own copy.
 await b.goto('http://127.0.0.1:47915/menu#join');await b.fill('#link','hello');await b.click('#go');await b.waitForFunction(()=>/not a Pinehold invite/.test(document.getElementById('say').textContent))
 await b.fill('#link',link.slice(0,-3)+'000');await b.click('#go');await b.waitForFunction(()=>/no longer valid/.test(document.getElementById('say').textContent));await snap(b,'join')
 await b.fill('#link',link);await b.click('#go');await b.click('[data-do=avatar-1]');await spy(b)
 await b.waitForFunction(()=>document.getElementById('mode').textContent.includes('P2')&&window.S?.p[1]?.avatar===1);await a.waitForFunction(()=>S.p.length===2&&S.p[1].avatar===1)
 // Everything new in version 4 works from the second seat, and both see it.
 const both=async(f,arg)=>{for(const p of [a,b])await p.waitForFunction(f,arg)}
 const say=(c)=>b.evaluate(c=>fetch('/input?key='+location.hash.slice(6),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({n:Date.now(),move:{},cmd:[c]})}).then(r=>r.status),c)
 // Raw commands outrun the page's own counter, so the host sees seat 2 as idle. Keep repeating a walk.
 const walk=async q=>{for(let i=0;i<40;i++){await say({k:'go',x:q.x,y:q.y});await b.waitForTimeout(400);if(await b.evaluate(q=>Math.hypot(S.p[1].x-q.x,S.p[1].y-q.y)<30,q))return}throw Error('Never arrived '+JSON.stringify([q,await b.evaluate(()=>({p:S.p[1],base:[S.base.x,S.base.y],night:S.night,paused:S.paused,clock:S.clock,walls:S.walls.map(w=>[w.s,w.x,w.y]),panel:document.getElementById('panel').innerText.slice(0,80)}))]))}
 await b.keyboard.press('j');await b.click('[data-do=wardrobe]');await b.click('[data-do=wear-ember]');await both(()=>S.p[1].outfit==='ember')
 await b.keyboard.press('j');await b.click('[data-do=crew]');await b.click('[data-do=order-follow]');await both(()=>S.crew[0].order==='follow'&&S.crew[0].with===1)
 await b.keyboard.press('j');await b.click('#panel [data-do=city]');await b.click('[data-do=autojobs]');await both(()=>S.folk.some(f=>f.job))
 await b.keyboard.press('Escape');await b.waitForSelector('#overlay',{state:'hidden'});await b.keyboard.press('t');await b.click('[data-do=suit-0-0]');await both(()=>S.suit[0]===1);if(await b.locator('#overlay').isVisible())await b.keyboard.press('Escape')
 const near=await b.evaluate(()=>{const q=S.walls.find(b=>b.s===8);return {x:q.x,y:q.y+46}});await walk(near)
 const id=await b.evaluate(()=>S.walls.find(b=>b.s===8).id);await say({k:'greet',role:1,id});await say({k:'gift',role:1,good:1});await both(()=>S.trust[1]>=85);await say({k:'enlist',role:1});await both(()=>S.crew.length===2)
 const market=await b.evaluate(()=>{const q=S.walls.find(b=>b.s===23);return {x:q.x,y:q.y+44,id:q.id}});await walk(market);const coins=await b.evaluate(()=>S.r[15]);await say({k:'market',id:market.id,good:0,buy:false});await both(n=>S.r[15]>n,coins)
 // Smooth enough for a VPN: small messages, steady updates.
 const load=await b.evaluate(async()=>{const cdp=performance.now();let n=0,size=0;const E=World.render;await new Promise(r=>setTimeout(r,200));const t0=S.time;await new Promise(r=>setTimeout(r,2000));return S.time-t0});assert(load>1.6&&load<2.5,load)
 const c=await b.context().newCDPSession(b);await c.send('Network.enable');let bytes=0;c.on('Network.dataReceived',e=>bytes+=e.dataLength);await b.waitForTimeout(3000);const rate=bytes/3/1024;assert(rate<60,rate+' KB/s')
 await snap(b,'together')
 // Either player can save on the host, and take a copy home as their own Survivor.
 await b.reload();await spy(b);await b.waitForFunction(()=>window.S?.p.length===2&&document.getElementById('mode').textContent.includes('P2'));if(await b.locator('#overlay').isVisible())await b.keyboard.press('Escape')
 await b.keyboard.press('p');await b.click('[data-do=saveNow]');await b.waitForFunction(()=>/World saved/.test(document.getElementById('toast').textContent))
 await b.click('[data-do=keepCopy]');await b.waitForFunction(()=>/Copy saved/.test(document.getElementById('toast').textContent))
 const copy=await b.evaluate(()=>[1,2,3].map(n=>JSON.parse(localStorage.getItem('pinehold.iso.save.'+n)||'null')).find(w=>w?.base?.built));assert.equal(copy.p.length,1);assert.equal(copy.p[0].outfit,'ember');assert(copy.reserved);assert.equal(copy.walls.length,4)
 await b.keyboard.press('Escape');await b.waitForFunction(()=>!S.paused)
 // The friend drops out and returns with a plain browser. Their Survivor waits.
 await b.goto('about:blank');await a.waitForFunction(()=>S.p.length===1);const d=await page();await d.goto(link);await d.waitForFunction(()=>document.getElementById('mode')?.textContent.includes('P2'));await a.waitForFunction(()=>S.p.length===2&&S.p[1].outfit==='ember')
 assert.equal(await d.evaluate(()=>!!window.PINEHOLD_PC),false);for(const p of ['/menu','/info','/host'])assert.equal(await d.evaluate(p=>fetch(p).then(r=>r.status),p),404,p);assert.equal(await d.evaluate(()=>fetch('/open',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"mode":"new"}'}).then(r=>r.status)),404)
 await d.close()
 // Closing the window saves the shared world and ends the program.
 const solo=await a.evaluate(()=>({...localStorage}));await a.close();await Promise.race([host.gone,new Promise((_,r)=>setTimeout(()=>r(Error('App stayed open')),30000))])
 host=await start(47815,'host');a=await page();await a.goto('http://127.0.0.1:47815/menu');await a.click('#toHost');await a.waitForSelector('#slots .main');assert.match(await a.locator('#slots .main').innerText(),/Stone Hall/);await snap(a,'host');await a.click('#slots .main');await spy(a)
 await a.waitForFunction(()=>window.S?.suit[0]===1&&S.crew.length===2&&S.town.people===4)
 // Hosting the same solo world again carries on. It used to wipe what they did together.
 await a.goto('http://127.0.0.1:47815/menu');await a.evaluate(o=>{for(const k in o)localStorage.setItem(k,o[k])},solo);await a.goto('http://127.0.0.1:47815/');await spy(a);if(await a.locator('#overlay').isVisible())await a.keyboard.press('Escape');await a.waitForFunction(()=>window.S);assert.equal(await a.evaluate(()=>S.suit[0]),0)
 await a.keyboard.press('c');await a.click('[data-do=pchost]');await a.waitForFunction(()=>location.hash.length>20&&document.getElementById('mode')?.textContent.includes('LAN'));await spy(a);await a.waitForFunction(()=>window.S?.suit[0]===1&&S.crew.length===2)
 assert.deepEqual(errs,[])
 console.log('OK  Solo world taken online, joined through a second copy, all new commands from seat 2, '+rate.toFixed(0)+' KB/s, rejoin by browser, private menu, save, copy, close, continue and host again.')
}finally{await browser?.close();kids.forEach(k=>k.kill('SIGKILL'))}
})().catch(e=>{console.error(e);process.exitCode=1})
