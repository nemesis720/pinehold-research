/* Two-player host for a private network: Wi-Fi, a cable or a VPN such as Radmin.
   Used by host.cjs and by the Windows app in pc/. Only Node's own modules. */
'use strict';
const http=require('node:http'),os=require('node:os'),fs=require('node:fs'),path=require('node:path');
const {randomBytes}=require('node:crypto');
const sim=require('./game/core.js'),QR=require('./vendor/qrcode.cjs');
const VERSION=require('./package.json').version;
const allowed=new Set(['movePiece','expand','exchange','market','greet','deliver','rotate','furnish','indoorCraft','forge','avatar','invite','pause','skip','upgrade','eat','dash','go','attack','chase','build','select','stop','manage','fence','interact','action','drink','cure','skill','station','undo','equip','backpack','assign','trade','promote','outfit','gift','enlist','crew','job','autojobs','suit','saga','creative','fletch','power']);
const token=()=>randomBytes(16).toString('hex'),LOCAL=/^(::ffff:)?127\.0\.0\.1$/;
// Radmin first, then other adapters. Radmin gives every computer a 26.x.x.x address.
function addresses(){
 let all=[];try{all=Object.entries(os.networkInterfaces()).flatMap(([name,list])=>list.map(v=>({name,address:v.address,ok:v.family==='IPv4'&&!v.internal})))}catch{}
 const radmin=a=>/radmin/i.test(a.name)||a.address.startsWith('26.');
 return all.filter(a=>a.ok&&!a.address.startsWith('169.254.')).map(a=>({name:radmin(a)?'Radmin VPN':a.name,address:a.address,radmin:radmin(a)})).sort((a,b)=>b.radmin-a.radmin)
}
const short=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?Math.round(v*1000)/1000:v;
/* page(req, isPlayerHere) returns [type, body] for a path, or null.
   saveFile keeps the shared world. publicPort is the port friends connect to. */
function create({port,publicPort=port,page,saveFile,seed,log=()=>{},pc=null}){
 const keys=[token(),token()],here=token();
 const peers=[null,null],lastSeen=[0,0],moves=[{},{}],numbers=[-1,-1],sent=[{},{}];
 // Up to three shared worlds. The first keeps the file name from older versions.
 const files=saveFile?[saveFile,...[2,3].map(n=>saveFile.replace(/(\.json)?$/,'-'+n+'.json'))]:[null];
 const age=f=>{try{return fs.statSync(f).mtimeMs}catch{return 0}};
 let slot=files.reduce((best,f,n)=>age(f)>age(files[best])?n:best,0);
 let g=load()||fresh(seed),previous=performance.now(),offlineAt=0,remote=null,savedAt=0,timers=[];
 function fresh(seed){return sim.start(sim.seedValid(+seed)?+seed:sim.rollSeed())}
 function load(){
  const s=stored(slot);return s&&seat(sim.migrate(s))
 }
 function stored(n){
  if(!files[n])return null;
  for(const f of [files[n],files[n]+'.bak'])try{const s=JSON.parse(fs.readFileSync(f,'utf8'));if(s?.base&&s.p?.length&&!s.over)return s}catch{}
  return null
 }
 // Player 2 waits in reserve until they connect.
 function seat(w){if(w.p.length===2)sim.team(w,1);w.paused=true;return w}
 function save(){
  if(!files[slot]||!g.started&&!g.base.built)return true;
  const file=files[slot];
  try{
   const text=JSON.stringify({...g,ev:[],paused:false});fs.mkdirSync(path.dirname(file),{recursive:true});
   fs.writeFileSync(file+'.tmp',text);if(fs.existsSync(file))fs.copyFileSync(file,file+'.bak');fs.renameSync(file+'.tmp',file);savedAt=Date.now();return true
  }catch(e){log('Could not save. '+e.message);return false}
 }
 const link=(a,i)=>'http://'+a+':'+(i?publicPort:port)+'/#crew='+keys[i];
 function codes(){
  const list=addresses();if(!list.length)list.push({name:'This computer',address:'127.0.0.1'});
  return list.map(a=>{const url=link(a.address,1),qr=QR(0,'M');qr.addData(url);qr.make();return {url,name:a.name,src:qr.createDataURL(6)}})
 }
 function play(i,body){
  if(!peers[i]||!Number.isSafeInteger(body?.n)||body.n<=numbers[i])return;
  numbers[i]=body.n;
  const m=body.move;lastSeen[i]=Date.now();
  if(g.p[i]?.avatar!=null&&typeof m?.x==='number'&&typeof m.y==='number'&&isFinite(m.x)&&isFinite(m.y))moves[i]={x:sim.clamp(m.x,-1,1),y:sim.clamp(m.y,-1,1),act:m.act===true,...(Number.isFinite(m.aim)?{aim:m.aim}:{})};
  if(!Array.isArray(body.cmd))return;
  for(const c of body.cmd.slice(0,30)){
   if(!c||typeof c!=='object')continue;
   if(c.k==='reset'&&!i&&(g.over||g.paused)){g=sim.start(g.worldSeed);if(peers[1])sim.team(g,2);moves.fill({});continue}
   if(c.k==='save'){const ok=save();g.ev.push({i:++g.seq,k:'tip',x:0,y:0,a:ok?'World saved · Day '+g.day:'The host could not save this world',b:-1,z:0,t:g.time});continue}
   if(!allowed.has(c.k)||g.p[i]?.avatar==null&&!['avatar','pause','stop'].includes(c.k))continue;
   if(c.k==='pause')moves.fill({});
   if(c.k==='saga'?typeof c.id!=='string':c.id!==undefined&&(!Number.isInteger(c.id)||c.id<0)){
    const outpost=(c.k==='go'||c.k==='interact')&&sim.land.validId(c.id)&&(sim.land.activeId(c.id)||c.k==='go'&&g.p[i]&&Math.hypot(c.x-g.p[i].x,c.y-g.p[i].y)<1550);
    if(!outpost&&!(c.k==='rotate'&&c.id==='home'))continue
   }
   if(c.k==='upgrade'&&!['lvl','bow','axe','heal'].includes(c.key))continue;
   if((c.k==='go'||c.k==='build')&&(!Number.isFinite(c.x)||!Number.isFinite(c.y)))continue;
   sim.command(g,i,c)
  }
 }
 function frame(){
  const now=performance.now(),dt=Math.min(.09,(now-previous)/1000);previous=now;
  if(!peers[0])return;
  if(offlineAt&&Date.now()-offlineAt>8000&&!peers[1]){sim.team(g,1);offlineAt=0}
  for(let i=0;i<2;i++)if(Date.now()-lastSeen[i]>600){moves[i]={};if(g.p[i]&&Date.now()-lastSeen[i]>1300)sim.stop(g.p[i])}
  const steps=Math.max(1,Math.ceil(dt*60)),day=g.day;
  for(let n=0;n<steps;n++)sim.tick(g,moves,dt/steps);
  if(g.day!==day||Date.now()-savedAt>10000){savedAt=Date.now();save()}
 }
 // Send only the parts of the world that changed since the last message. Cooldowns
 // of buildings tick every frame but only matter here, so they stay behind.
 function broadcast(){
  if(!peers.some(Boolean))return;
  const near=o=>Object.fromEntries(Object.entries(o).filter(([id])=>id[0]!=='w'||sim.land.activeId(id)));
  const view={...g,reserved:null,taken:near(g.taken),work:near(g.work),ev:g.ev.filter(e=>e.t>g.time-2).slice(-34),
   walls:g.walls.map(({cd,...b})=>({...b,cd:0,hit:b.hit>0?.1:0,shot:b.shot>0?Math.round(b.shot*20)/20:0}))};
  const parts=Object.entries(view).map(([k,v])=>[k,JSON.stringify(v===undefined?null:v,short)]);
  for(const [i,res] of peers.entries()){
   if(!res||res.writableNeedDrain)continue;
   const now=parts.filter(([k,s])=>sent[i][k]!==s);
   for(const [k,s] of now)sent[i][k]=s;
   res.write('data: {"d":{'+now.map(([k,s])=>JSON.stringify(k)+':'+s).join(',')+'}}\n\n')
  }
 }
 function relay(req,res,url){
  // This computer joined someone else's world. Pass its traffic on.
  const to=http.request({host:remote.host,port:remote.port,method:req.method,path:url.pathname+'?key='+remote.key,agent:remote.agent,headers:req.method==='POST'?{'Content-Type':'application/json','Content-Length':req.headers['content-length']||0}:{}},r=>{
   res.writeHead(r.statusCode,{'Content-Type':r.headers['content-type']||'text/plain'});r.pipe(res)
  });
  to.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end()});
  to.on('socket',s=>s.setNoDelay(true));
  res.on('close',()=>to.destroy());req.pipe(to)
 }
 const json=(res,o,code=200)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(o))};
 const read=(req,limit,done)=>{let s='',over=false;req.setEncoding('utf8');req.on('data',d=>{if(s.length<=limit)s+=d;else over=true});req.on('end',()=>{if(over||s.length>limit)return done(null);try{done(JSON.parse(s))}catch{done(null)}})};
 const api={
  info(){const card=w=>w&&(w.started||w.base.built)?{day:w.day,home:w.base.built?sim.homeNames[w.base.lvl]:'No shelter',seed:w.worldSeed,creative:!!w.creative}:null;return {coop:card(g)||false,slot,worlds:files.map((_,n)=>card(n===slot?g:stored(n))),friend:!!peers[1],version:VERSION}},
  // Start hosting: the saved shared world, a new one, or a copy of a solo world.
  open(mode,copy,n=slot){
   if(!files[n]&&n!==0)return null;
   const turn=to=>{if(to!==slot){save();slot=to;g=load()||fresh()}};
   if(mode==='world'){
    if(!copy?.base||!Array.isArray(copy.p)||!copy.p.length||!Array.isArray(copy.walls)||!copy.taken)return null;
    // A solo world that was hosted before continues from where the two of you
    // stopped, unless it has been played further alone since then.
    const all=files.map((_,k)=>k===slot?(g.started||g.base.built?g:null):stored(k)),same=all.findIndex(w=>w&&copy.uid&&w.uid===copy.uid);
    if(same>=0){turn(same);if((all[same].time||0)<(copy.time||0))g=sim.migrate(copy)}
    else{const free=all.findIndex(w=>!w);if(free<0)return {error:'All three shared worlds are in use. Replace one from the main menu under Host co-op.'};turn(free);g=sim.migrate(copy)}
   }else{turn(n);if(mode==='new')g=fresh()}
   if(!peers[0]&&!peers[1])seat(g);
   remote=null;save();return '/#crew='+keys[0]
  },
  join(text,answer){
   let told=false;const done=o=>{if(!told){told=true;answer(o)}};
   const m=/^\s*(?:http:\/\/)?(\d{1,3}(?:\.\d{1,3}){3}):(\d{2,5})\/?#crew=([a-f0-9]{32})\s*$/.exec(text||'');
   if(!m)return done({error:'That is not a Pinehold invite. Copy the whole link from your friend’s Co-op screen.'});
   const target={host:m[1],port:+m[2],key:m[3],agent:new http.Agent({keepAlive:true,maxSockets:4})};
   const q=http.get({host:target.host,port:target.port,path:'/hello?key='+target.key,timeout:7000},r=>read(r,2000,o=>{
    if(o?.game!=='pinehold')return done({error:'Your friend’s game answered, but this invite is no longer valid. Ask for a new one.'});
    if(o.version!==VERSION)return done({error:'You have version '+VERSION+' and your friend has '+o.version+'. Use the same version.'});
    if(!o.free)return done({error:'Someone is already in that seat.'});
    remote=target;done({url:'/#crew='+here})
   }));
   q.on('timeout',()=>q.destroy(Error('timeout')));q.on('error',()=>done({error:'Could not reach your friend. Check that you are both in the same Radmin network and that their firewall allows Pinehold.'}))
  }
 };
 function respond(req,res){
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');
  const fail=code=>{res.writeHead(code);res.end()};
  let url;try{url=new URL(req.url,'http://localhost')}catch{return fail(400)}
  if(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)return fail(403);
  const local=LOCAL.test(req.socket.remoteAddress||'')&&req.headers.host==='127.0.0.1:'+port;
  if(local&&req.method==='GET'&&url.pathname==='/host'){res.writeHead(302,{Location:'http://127.0.0.1:'+port+'/#crew='+keys[0]});return res.end()}
  if(local&&pc&&pc(req,res,url,{api,json,read,save}))return;
  if(req.method==='GET'){const f=page(url.pathname,local);if(f){res.writeHead(200,{'Content-Type':f[0]});return res.end(f[1])}}
  const key=url.searchParams.get('key'),i=keys.indexOf(key);
  if(local&&remote&&key===here&&['/sync','/input','/world'].includes(url.pathname))return relay(req,res,url);
  if(i<0||i===0&&!local&&pc)return fail(404);
  if(url.pathname==='/hello')return json(res,{game:'pinehold',version:VERSION,free:!peers[i]});
  if(url.pathname==='/world'&&req.method==='GET'&&peers[i])return json(res,{...g,ev:[],paused:false,p:[g.p[i]],reserved:g.p[1-i]||g.reserved||null});
  if(url.pathname==='/sync'&&req.method==='GET'){
   req.socket.setNoDelay(true);
   res.writeHead(200,{'Content-Type':'text/event-stream','Connection':'keep-alive','X-Accel-Buffering':'no'});
   if(peers[i]){res.end('data: {"error":"This seat is already in use"}\n\n');return}
   peers[i]=res;numbers[i]=-1;lastSeen[i]=Date.now();sent[i]={};
   if(i===1){offlineAt=0;sim.team(g,2)}
   if(!peers[0])g.paused=true;
   res.write('retry: 1000\ndata: '+JSON.stringify({you:i,invites:i?[]:codes()})+'\n\n');log('Player '+(i+1)+' connected.');
   res.on('close',()=>{
    if(peers[i]!==res)return;
    log('Player '+(i+1)+' left.');peers[i]=null;moves[i]={};if(g.p[i])sim.stop(g.p[i]);
    if(i===0)g.paused=true;else offlineAt=Date.now();
    save()
   });
   return broadcast()
  }
  if(url.pathname==='/input'&&req.method==='POST'&&req.headers['content-type']==='application/json')
   return read(req,8000,body=>{if(!body)return fail(400);try{play(i,body);res.writeHead(204);res.end()}catch{fail(400)}});
  fail(404)
 }
 return {respond,api,save,link,addresses,start(){timers=[setInterval(frame,1000/60),setInterval(broadcast,1000/20)]},stop(){timers.forEach(clearInterval);save()}}
}
module.exports={create,addresses,VERSION}
