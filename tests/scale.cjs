// Every shelter upgrade must look larger from both sides, and people must fit the buildings.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp'),assert=require('node:assert/strict')
const media=path.join(__dirname,'../game/media'),read=f=>JSON.parse(fs.readFileSync(path.join(media,f)))
const models={...read('props.json'),...read('architecture.json')}
const view=fs.readFileSync(path.join(__dirname,'../game/view.js'),'utf8'),cast=fs.readFileSync(path.join(__dirname,'../game/cast.js'),'utf8')
const small=JSON.parse(view.match(/shelterSize=(\[[^\]]+\])/)[1]),heights=Object.fromEntries(read('frames.json').map(a=>[a.id,a.height]));for(const [i,k] of [[0,'m'],[28,'f']])heights[i]=read('skin-'+k+'.json').height/1.27
;(async()=>{
 const tiers=[]
 for(const [i,key] of ['121','120','lodge','hall','keep','citadel'].entries()){
  const m=models[key],length=small[i]??m.length
  for(const t of [0,3]){
   const {data}=await sharp(path.join(media,'p'+key+'.webp')).extract({left:0,top:t*m.w,width:m.w,height:m.w}).ensureAlpha().raw().toBuffer({resolveWithObject:true})
   let a=m.w,b=m.w,c=0,d=0
   for(let y=0;y<m.w;y++)for(let x=0;x<m.w;x++)if(data[(y*m.w+x)*4+3]>60){a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,y);d=Math.max(d,y)}
   const f=length/m.turns[t][2]/m.w,size=[(c-a+1)*f,(d-b+1)*f]
   ;(tiers[i]??=[]).push(size)
   if(i)for(const j of [0,1])assert(size[j]>=tiers[i-1][+(t>0)][j]-.5,key+' shrinks in view '+t+': '+size+' after '+tiers[i-1][+(t>0)])
   if(i)assert(size[0]*size[1]>1.05*tiers[i-1][+(t>0)][0]*tiers[i-1][+(t>0)][1],key+' barely grows in view '+t)
  }
 }
 for(const i of [0,1,2,3,4,5,6,7,28])assert(heights[i]<.5*tiers[1][0][1],'Person '+i+' is too tall for a cabin')
 console.log('OK  Six shelter tiers grow in both views:',tiers.map(t=>t.map(s=>s.map(Math.round).join('x')).join(' / ')).join(' | '))
})().catch(e=>{console.error(e);process.exitCode=1})
