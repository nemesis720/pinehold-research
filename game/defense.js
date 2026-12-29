/* Connected outdoor defenses. Bits 1,2,4,8 mean north, east, south, west. */
const Defense=(()=>{
 const cell=(x,y)=>x+','+y
 function index(walls,extra=[]){
  const set=new Set()
  for(const q of walls)if(q.s===1||q.s===20)set.add(cell(q.x,q.y))
  for(const q of extra)set.add(cell(q.x,q.y))
  return set
 }
 function mask(grid,x,y){
  return Number(grid.has(cell(x,y-24)))+2*grid.has(cell(x+24,y))+
         4*grid.has(cell(x,y+24))+8*grid.has(cell(x-24,y))
 }
 function key(kind,m,thorns=false){
  const suffix=thorns&&(kind==='stone'||kind==='iron')?'Barbs':''
  const shape=!(m&5)?10:!(m&10)?5:m
  return (kind||'log')+suffix+shape
 }
 const cached=Object.create(null)
 function frame(name){
  if(cached[name])return cached[name]
  const {frames,size,cols}=DefenseAtlas,m=frames[name]
  return cached[name]={...m,defense:name,size,sx:(m.i%cols)*size,sy:Math.floor(m.i/cols)*size}
 }
 function draw(c,pic,m,x,y){
  c.drawImage(pic,m.sx,m.sy,m.size,m.size,x-m.ax*m.side,y-m.ay*m.side,m.side,m.side)
 }
 // One look for each level of the spike trap.
 const traps=['spikes','steelSpikes','hookedSpikes','thornBed']
 return {traps,index,mask,key,frame,draw}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=Defense
