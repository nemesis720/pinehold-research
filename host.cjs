/* Start a two-player game from the project folder: node host.cjs */
'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{create}=require('./server.cjs');
const types={js:'text/javascript',css:'text/css',woff:'font/woff',html:'text/html; charset=utf-8'},dir=path.join(__dirname,'game');
const files=new Map(fs.readdirSync(dir).filter(f=>types[f.split('.').pop()]).map(f=>['/'+(f==='index.html'?'':f),[types[f.split('.').pop()],fs.readFileSync(path.join(dir,f))]]));
const port=Number(process.env.PORT||8173);
const host=create({port,page:p=>files.get(p),seed:process.env.PINEHOLD_SEED,log:s=>console.log(s),saveFile:process.env.PINEHOLD_SAVE===''?null:process.env.PINEHOLD_SAVE||path.join(__dirname,'coop-world.json')});
const server=http.createServer(host.respond);
server.on('error',e=>{console.error('Could not start the host. '+e.message);process.exitCode=1});
server.listen(port,process.env.PINEHOLD_BIND||'0.0.0.0',()=>{
 console.log('PINEHOLD  /  Private network game');
 console.log('Player 1 on this computer   http://127.0.0.1:'+port+'/host');
 for(const a of host.addresses()){console.log(a.name);console.log('  Player 1 on a phone       '+host.link(a.address,0));console.log('  Player 2 invitation       '+host.link(a.address,1))}
 if(!host.addresses().length)console.log('Player 2 on this computer   '+host.link('127.0.0.1',1));
 console.log('Keep this window open. Press Ctrl+C to end the session.');host.start()
});
process.on('SIGINT',()=>{host.stop();process.exit()});
