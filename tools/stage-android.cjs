// The APK holds the same single page as the desktop build. Its art is read back
// for outfits and portraits, which a WebView only allows for embedded images.
const fs=require('node:fs'),path=require('node:path')
function stage(dir){
 const from=path.resolve(__dirname,'../dist/Pinehold.html')
 fs.mkdirSync(dir,{recursive:true})
 fs.copyFileSync(from,path.join(dir,'Pinehold.html'))
 console.log('Page',fs.statSync(from).size,'bytes')
}
if(require.main===module){
 if(!process.argv[2])throw Error('Provide the assets directory')
 stage(path.resolve(process.argv[2]))
}
module.exports=stage
