const fs=require('node:fs'),sharp=require('sharp')
const dest='../../game/media/',meta=JSON.parse(fs.readFileSync('cache/defenses.json'))
const {size:w,cols,frames}=meta,rows=Math.ceil(Object.keys(frames).length/cols)
const bytes=fs.readFileSync('cache/defenses.rgba'),out=Buffer.alloc(w*w*4*cols*rows)
for (const {i} of Object.values(frames)) {
 for(let y=0;y<w;y++){
  const start=(i*w+y)*w*4
  bytes.copy(out,((Math.floor(i/cols)*w+y)*cols+i%cols)*w*4,start,start+w*4)
 }
}
sharp(out,{raw:{width:w*cols,height:w*rows,channels:4}}).webp({quality:76,alphaQuality:95,effort:4}).toFile(dest+'defenses.webp')
 .then(()=>fs.writeFileSync(dest+'defenses.json',JSON.stringify(meta)))
 .catch(e=>{console.error(e);process.exitCode=1})
