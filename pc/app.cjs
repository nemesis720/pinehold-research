/* Pinehold for Windows. Runs a small server on this computer, opens the game in
   an app window and closes when the window does. Friends connect to PUBLIC. */
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn}=require('node:child_process');
const {create,addresses,VERSION}=require('../server.cjs');
const PORT=Number(process.env.PINEHOLD_PORT||47615),PUBLIC=PORT+1;
let sea=null;try{sea=require('node:sea');if(!sea.isSea())sea=null}catch{}
const asset=(name,file)=>sea?Buffer.from(sea.getRawAsset(name)):fs.readFileSync(path.join(__dirname,file));
const home=process.env.PINEHOLD_DATA||path.join(process.env.LOCALAPPDATA||path.join(os.homedir(),'.local','share'),'Pinehold');
fs.mkdirSync(home,{recursive:true});
const log=s=>{try{fs.appendFileSync(path.join(home,'log.txt'),new Date().toISOString()+' '+s+'\n')}catch{}};
const game=asset('game.html','../dist/Pinehold.html'),menu=asset('menu.html','menu.html'),HTML='text/html; charset=utf-8';
const mark='<main id="game">',at=game.indexOf(mark);
const mine=Buffer.concat([game.subarray(0,at),Buffer.from('<script>window.PINEHOLD_PC=new EventSource("/alive")</script>'),game.subarray(at)]);
const windows=new Set();let closing=null,shared=null,sharing=null;
const host=create({port:PORT,publicPort:PUBLIC,saveFile:path.join(home,'coop-world.json'),log,
 page:(p,local)=>p==='/'?[HTML,local?mine:game]:p==='/menu'&&local?[HTML,menu]:null,
 pc(req,res,url,{api,json,read}){
  if(req.method==='GET'&&url.pathname==='/alive'){
   // Each open game window holds one of these. The app ends with the last one.
   res.writeHead(200,{'Content-Type':'text/event-stream'});res.write('data: 1\n\n');windows.add(res);clearTimeout(closing);
   res.on('close',()=>{windows.delete(res);if(!windows.size)closing=setTimeout(quit,15000)});return true
  }
  if(req.method==='GET'&&url.pathname==='/info'){json(res,{...api.info(),networks:addresses().map(a=>({name:a.name,radmin:a.radmin}))});return true}
  if(req.method==='POST'&&url.pathname==='/open'){
   read(req,4e6,o=>{if(!o)return json(res,{error:'Could not read that world.'},400);share(e=>{if(e)return json(res,{error:'Another program uses port '+PUBLIC+'. Close it and try again.'});const to=api.open(o.mode,o.world,Number.isInteger(o.slot)?o.slot:undefined);json(res,to?.error?to:to?{url:to}:{error:'Could not read that world.'})})});return true
  }
  if(req.method==='POST'&&url.pathname==='/join'){read(req,4000,o=>api.join(o?.link,r=>json(res,r)));return true}
  if(req.method==='POST'&&url.pathname==='/quit'){json(res,{});setTimeout(quit,200);return true}
  return false
 }});
// Only listen on the network once someone chooses to host.
function share(done){
 if(shared)return done();
 if(sharing)return sharing.push(done);
 sharing=[done];const s=http.createServer(host.respond),end=e=>{const all=sharing;sharing=null;all.forEach(f=>f(e))};
 s.once('error',e=>{log('Share '+e.message);end(e)});s.listen(PUBLIC,'0.0.0.0',()=>{shared=s;end()})
}
function quit(){host.stop();log('Closed');process.exit(0)}
function show(url){
 if(process.env.PINEHOLD_NO_WINDOW)return;
 const E=process.env,roots=[E['ProgramFiles(x86)'],E.ProgramFiles,E.LOCALAPPDATA].filter(Boolean);
 const found=['Microsoft\\Edge\\Application\\msedge.exe','Google\\Chrome\\Application\\chrome.exe'].flatMap(p=>roots.map(r=>path.join(r,p))).find(p=>fs.existsSync(p));
 const plain=()=>spawn('cmd',['/c','start','""',url],{windowsHide:true,stdio:'ignore',detached:true}).on('error',e=>log('Browser '+e.message)).unref();
 if(!found)return plain();
 spawn(found,['--app='+url,'--user-data-dir='+path.join(home,'window'),'--no-first-run','--no-default-browser-check','--start-maximized','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'],{stdio:'ignore',detached:true}).on('error',e=>{log('Window '+e.message);plain()}).unref()
}
const server=http.createServer(host.respond),start='http://127.0.0.1:'+PORT+'/menu';
server.on('error',e=>{
 log('Start '+e.message);
 // Already running: bring up another window of the same game.
 const q=http.get({host:'127.0.0.1',port:PORT,path:'/info',timeout:1500},r=>{r.resume();if(r.statusCode===200)show(start);setTimeout(()=>process.exit(0),800)});
 q.on('timeout',()=>q.destroy());q.on('error',()=>process.exit(1))
});
server.listen(PORT,'127.0.0.1',()=>{log('Pinehold '+VERSION+' started');host.start();show(start);closing=setTimeout(quit,90000);console.log('ready '+start)});
process.on('uncaughtException',e=>{log('Error '+(e.stack||e));host.save()});
for(const s of ['SIGINT','SIGTERM','SIGHUP'])process.on(s,quit);
