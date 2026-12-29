/* Build Pinehold.exe on any system:  npm install --prefix pc && npm run build && node pc/build.cjs
   The Node runtime for Windows and this Node must be the same version line. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{execFileSync:run}=require('node:child_process'),here=__dirname,out=path.join(here,'out');
const need=n=>require(require.resolve(n,{paths:[here]}));
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const b64=f=>fs.readFileSync(path.join(here,f)).toString('base64');
 fs.writeFileSync(path.join(here,'menu.html'),fs.readFileSync(path.join(here,'menu.src.html'),'utf8').replace('FONT','data:font/woff;base64,'+b64('../game/nunito.woff')).replace('ICON',()=>'data:image/png;base64,'+b64('../game/media/icon.png')).replace('ART','data:image/webp;base64,'+b64('../game/media/banner.webp')));
 need('esbuild').buildSync({entryPoints:[path.join(here,'app.cjs')],bundle:true,platform:'node',target:'node22',outfile:path.join(out,'app.js'),external:['node:*'],legalComments:'none'});
 fs.writeFileSync(path.join(out,'sea.json'),JSON.stringify({main:path.join(out,'app.js'),output:path.join(out,'app.blob'),disableExperimentalSEAWarning:true,assets:{'game.html':path.join(here,'../dist/Pinehold.html'),'menu.html':path.join(here,'menu.html')}}));
 run(process.execPath,['--experimental-sea-config',path.join(out,'sea.json')],{stdio:'inherit'});
 const exe=path.join(out,'Pinehold.exe'),win=path.join(here,'node_modules/.win'),node=process.env.WIN_NODE||path.join(win,'package/bin/node.exe');
 if(!fs.existsSync(node)){
  // The Windows runtime that matches this Node, signed by the OpenJS Foundation.
  fs.mkdirSync(win,{recursive:true});run('npm',['pack','node-win-x64@'+process.versions.node],{cwd:win,shell:process.platform==='win32'});run('tar',['xzf','node-win-x64-'+process.versions.node+'.tgz'],{cwd:win})
 }
 // Name, version and icon. The old signature belongs to plain Node, so it goes.
 const {NtExecutable,NtExecutableResource,Resource,Data}=await import(require('node:url').pathToFileURL(path.join(here,'node_modules/resedit/dist/index.js')).href);
 const nt=NtExecutable.from(fs.readFileSync(node),{ignoreCert:true}),res=NtExecutableResource.from(nt);
 const icon=Data.IconFile.from(fs.readFileSync(path.join(here,'icon.ico'))),group=Resource.IconGroupEntry.fromEntries(res.entries);
 Resource.IconGroupEntry.replaceIconsForResource(res.entries,group[0]?.id??1,1033,icon.icons.map(i=>i.data));
 const v=Resource.VersionInfo.fromEntries(res.entries)[0],[a,b,c]=require('../package.json').version.split('.').map(Number);
 v.setFileVersion(a,b,c,0,1033);v.setProductVersion(a,b,c,0,1033);
 v.setStringValues(v.getAllLanguagesForStringValues()[0],{ProductName:'Pinehold',FileDescription:'Pinehold',CompanyName:'Pinehold',LegalCopyright:'',InternalName:'Pinehold',OriginalFilename:'Pinehold.exe'});
 v.outputToResourceEntries(res.entries);
 // Node looks for its program in a raw data resource with this name.
 const blob=fs.readFileSync(path.join(out,'app.blob'));
 res.entries.push({type:10,id:'NODE_SEA_BLOB',lang:0,codepage:0,bin:blob.buffer.slice(blob.byteOffset,blob.byteOffset+blob.length)});
 res.outputResource(nt);
 const bin=Buffer.from(nt.generate()),fuse=Buffer.from('NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2:0'),at=bin.indexOf(fuse);
 if(at<0||bin.indexOf(fuse,at+1)>=0)throw Error('This Node build has no single program switch');
 bin.writeUInt8(49,at+fuse.length-1);
 // Subsystem 2 is a windowed program, so no black console appears.
 bin.writeUInt16LE(2,bin.readUInt32LE(0x3c)+24+68);fs.writeFileSync(exe,bin);
 console.log('Pinehold.exe',(fs.statSync(exe).size/1048576).toFixed(1)+' MB')
})().catch(e=>{console.error(e);process.exit(1)})
