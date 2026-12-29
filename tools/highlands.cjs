// Make transparent in-game sprites from the two 3 by 2 illustrated sheets.
const fs=require('node:fs'),sharp=require('sharp'),path=require('node:path')
process.chdir(path.join(__dirname,'..'))
;(async()=>{
 const images=[],out=process.argv[2]
 const names=['Snow-pine','Alpine-spruce','Frost-oak','Honey-oak','Copper-maple','Lavender-tree','Summit','Crag','Copper-ridge','Snow-peak','Quartz-ridge','Scree']
 if(out)fs.mkdirSync(out,{recursive:true})
 for(const sheet of ['trees','rocks']){
  const src='sources/Highland-'+sheet+'.png'
  for(let i=0;i<6;i++){
   const {data,info}=await sharp(src).extract({left:i%3*512,top:i<3?0:512,width:512,height:512}).ensureAlpha().raw().toBuffer({resolveWithObject:true})
   let x=512,y=512,r=0,b=0
   for(let j=0;j<512;j++)for(let k=0;k<512;k++){
    const a=data[4*(j*512+k)+3]
    if(a<88)continue
    x=Math.min(x,k);r=Math.max(r,k);y=Math.min(y,j);b=Math.max(b,j)
   }
   console.log(sheet,i,x,y,r,b)
   if(x<3||y<3||r>509||b>509)throw Error('Missing transparent margin')
   const piece=sharp(data,{raw:info}).extract({left:x-2,top:y-2,width:r-x+5,height:b-y+5})
   if(out)await piece.clone().png().toFile(path.join(out,names[images.length]+'.png'))
   images.push({input:await piece.resize(320,320,{fit:'fill'}).png().toBuffer(),left:i%3*320,top:Math.floor(images.length/3)*320})
  }
 }
 await sharp({create:{width:960,height:1280,channels:4,background:'#00000000'}}).composite(images).webp({quality:95,alphaQuality:99,smartSubsample:true}).toFile('game/media/highlands.webp')
})().catch(err=>{console.error(err.message);process.exit(1)})
