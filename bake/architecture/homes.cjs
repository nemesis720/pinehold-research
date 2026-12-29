const fs=require('fs'),sharp=require('sharp')
;(async()=>{
 for(const name of ['storehouse','smelter','ballista','stairs'])
  await sharp(fs.readFileSync('cache/'+name+'.rgba'),{raw:{width:400,height:1600,channels:4}}).webp({quality:93,alphaQuality:100,effort:4,smartSubsample:true}).toFile('../../game/media/p'+name+'.webp')
})().catch(e=>{console.error(e);process.exitCode=1})
