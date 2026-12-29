// Preserve transparent sprite gutters when encoding both 3 x 2 sheets.
const sharp=require('sharp')
;(async()=>{
 for(const key of ['landmarks','upgrades']){
  const a=sharp('sources/'+key+'.png'),{width,height,hasAlpha}=await a.metadata()
  if(width!==1536||height!==1024||!hasAlpha)throw Error('Expected a 3 by 2 RGBA sheet')
  await a.webp({quality:91,alphaQuality:100,smartSubsample:true,effort:5}).toFile('game/media/'+key+'.webp')
 }
})().catch(e=>{console.error(e);process.exitCode=1})
