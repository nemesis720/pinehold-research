// Inline only the local files that make up the game.
require('./sheets.cjs');
const fs=require('node:fs'),path=require('node:path');
const folder=path.resolve(__dirname,'..'),read=(f,enc='utf8')=>fs.readFileSync(path.join(folder,'game',f),enc);
const css=read('style.css').replace('url(nunito.woff)','url(data:font/woff;base64,'+read('nunito.woff','base64')+')');
let html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+css+'\n</style>');
html=html.replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,s)=>'<script>\n'+read(s)+'\n</script>');
html=html.replace("PINEHOLD_VERSION='test'","PINEHOLD_VERSION='"+require('../package.json').version+"'");
const picture=f=>'data:image/'+f.split('.').pop()+';base64,'+read(f,'base64');
for(const f of ['media/banner.webp','media/logo.png','media/icon.png','media/wordmark.png'])html=html.replaceAll(f,()=>picture(f));
html+='\n<!-- Nunito font\n'+read('nunito-license.txt').replaceAll('--','- -')+'\n-->\n';
fs.mkdirSync(path.join(folder,'dist'),{recursive:true});
fs.writeFileSync(path.join(folder,'dist','Pinehold.html'),html);
