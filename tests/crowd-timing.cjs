// Deterministic motion through a crowded town. Timing arrays give mean, median, p95 and worst in ms.
const {chromium}=require('playwright'),path=require('node:path'),url=require('node:url')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--disable-dev-shm-usage']})
 const p=await b.newPage({viewport:{width:800,height:360},hasTouch:true,isMobile:true,deviceScaleFactor:2})
 p.setDefaultTimeout(26000);p.setDefaultNavigationTimeout(60000)
 p.on('pageerror',e=>console.error(e.message))
 try{
  await p.goto(url.pathToFileURL(path.resolve(process.argv[2]||'dist/Pinehold.html')).href)
  await require('./prime.cjs')(p)
  await p.evaluate(()=>{
   const out=Cast.canvas(1000,756),c=out.getContext('2d')
   c.fillStyle='#76a359';c.fillRect(0,0,1000,756)
   for(let row=0;row<4;row++)for(let j=0;j<5;j++){
    const a=Cast.choose(row<2?0:28)
    c.save();c.translate(100+200*j,167+row*189)
    Cast.draw(c,a,{heading:-j*Math.PI/4,step:row%2?4.95:0,id:0,packShown:!(row%2),tool:row%2?3:0},0,true,0,165)
    c.restore()
   }
  })
  await p.tap('#pause');await p.tap('[data-do=townDemo]');await p.tap('[data-do=openTour]')
  await p.waitForFunction(()=>staged.worldSeed===6712&&staged.walls.length>=45)
  await p.waitForFunction(()=>!Ground.stats().queued,null,{timeout:45000})
  const record=await p.evaluate(async(mode)=>{
    const act=staged.p[0],g=staged
    const play=()=>new Promise(r=>requestAnimationFrame(r))
    const result={},d=document.createElement('canvas').getContext('2d').constructor.prototype
    let tick=0,rend=0,n=0,area=0,created=0,rot=0,canvas=0,view=0
    const raw=World.render,sim=Pine.tick,draw=d.drawImage,create=document.createElement
    document.createElement=function(e,...a){if(e==='canvas')created++;return create.call(this,e,...a)}
    d.drawImage=function(im,...a){
      if(this.canvas===field){n++;area+=im.width*im.height;if(a.length===2)view++}
      else {canvas++;if(im.width>700)rot++}
      return draw.call(this,im,...a)
    }
    World.render=(...a)=>{const t=performance.now();raw(...a);rend+=performance.now()-t}
    Pine.tick=(...a)=>{let t=performance.now();sim(...a);tick+=performance.now()-t}
    const x0=act.x,y0=act.y
    for(const phase of ['siege','built']){
     const origin={x:x0,y:y0}
     g.night=phase==='siege';g.q=1;g.next=1000;g.clock=25;act.avatar=1;act.tool=0
     Object.assign(act,origin,{z:0,goal:null});Pine.land.sync(g);World.reset(2)
     
     if(phase==='siege'){
      for(const v of g.walls){v.hp=v.max=10000}
      g.base.hp=g.base.max=9000;act.hp=5000
      for(let a=0;a<40;a++){
       const t=a*2.4,r=95+55*Math.sin(a*1.54)
       g.enemies.push({id:++g.serial,x:x0+r*Math.cos(t),y:y0+r*Math.sin(t),z:0,k:a%6,hp:250,max:250,cd:.5,hurt:0,step:0,face:1,slow:1,rush:0})
      }
     }else{
      g.enemies=[];g.shots=[]
      const grid=new Set(g.walls.map(w=>w.x+','+w.y))
      for(let i=-13;i<=13;i++)for(let j=-13;j<=13;j++){
       const x=g.base.x+24*i,y=g.base.y+24*j
       if(Math.max(Math.abs(i),Math.abs(j))<7||grid.has(x+','+y))continue
       const type=[1,1,1,2,3,4,5,7,8,9,10,11,13,14,15,16,17,18,19,19,19,27,28,29,30,31,32][(i+13+j*29+13*29)%27]
       g.walls.push({id:++g.bid,x,y,s:type,turn:(j%2?3:0),kind:'log',hp:500,max:500,cd:0,hit:0,angle:0})
      }
     }
     for(let j=0;j<50;j++)await play()
     const dt=[],cpu=[],simu=[],counts=[],samples=mode==='short'?90:156
     let last=performance.now(),px=field.width*field.height,cc=0,cv=0,rt=0
     const before=Ground.stats()
     for(let i=0;i<samples;i++){
      act.x=origin.x+(50*Math.sin(i/32));act.y=origin.y+(32*Math.cos(i/32)-32)
      act.vx=Math.cos(i/32);act.vy=-Math.sin(i/32)
      const step=i*.328%6.283
      const fn=Pine.tick
      Pine.tick=(...a)=>{fn(...a);act.step=step}
      tick=0;rend=0;n=0;area=0;created=0;rot=0;canvas=0;view=0
      await play()
      Pine.tick=fn
      const now=performance.now()
      dt.push(now-last);last=now;cpu.push(rend);simu.push(tick);counts.push(n);cc+=created;cv+=canvas;rt+=rot
     }
     const stats=xs=>{xs.sort((a,b)=>a-b);const n=xs.length;return [xs.reduce((a,b)=>a+b,0)/n,xs[Math.floor(n*.50)],xs[Math.floor(n*.95)],xs[n-1]].map(x=>+x.toFixed(2))}
     result[phase]={buildings:g.walls.length,enemies:g.enemies.length,timing:stats(dt),js:stats(cpu),tick:stats(simu),images:stats(counts),over40:dt.filter(x=>x>40).length,canvas:cc,copies:cv,big:rt,pixels:[px,field.width*field.height],miss:Ground.stats().misses-before.misses}
    }
    return result
  },process.env.SHORT?'short':'long')
  console.log(JSON.stringify(record))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
