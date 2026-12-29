/* The same integer seed recreates all addresses, routes and harvest IDs on the
   host and clients. The combat random stream never advances this generator. */
const Regions=(()=>{
const valid=n=>Number.isInteger(n)&&n>0&&n<=999999
const roll=()=>1+Math.floor(Math.random()*999999)
function make(seed,{X,Y,rnd,clamp}){
 const random=rnd((Math.imul(seed,2654435761)^0x689baa35)>>>0)
 const pick=(l,h)=>l+Math.floor(random()*(h-l+1)),sign=random()<.5?-1:1
 const a=random()*6.28,b=random()*6.28,c=random()*6.28
 const centre=pick(275,306),wavelength=pick(115,163)
 const river=y=>sign*(centre+38*Math.sin(y/wavelength+a)+13*Math.sin(y/53+b)+4*Math.cos(y/19+c))
 const bridges=[pick(-50,66),pick(-446,-275),pick(285,442)]
 const locations=[],nodes=[],trails=[],zones=[]
 // Partition the forest into two banks. Leave enough open space for the
 // free camp and the starting alternative, including its build grid.
 function choose(bank,y0,y1){
  for(let i=0;i<250;i++){
   let y=pick(y0,y1),u=bank?pick(486,675):pick(-665,75)
   if(Math.abs(u)<242&&Math.abs(y)<250)continue
   const x=u*sign
   if(Math.abs(x-river(y))<152||locations.some(p=>Math.hypot(p.x-x,(p.y-y)*1.06)<215))continue
   locations.push({x,y,bank});return
  }
  // Keep a guaranteed-spaced layout for the unlikely case in which a bank
  // has no free candidate after 250 attempts.
  throw new RangeError('regroup')
 }
 try{
 for(let row of [[-449,-276],[-90,90],[281,453]])choose(true,...row)
 for(let row of [[-460,-315],[290,450],[-135,135],[-460,460],[-450,450],[-454,453],[-458,460]])choose(false,...row)
 }catch(error){
  if(error.message!=='regroup')throw error
  locations.length=0
  for(const [x,y] of [[585,-387],[585,0],[585,387],[-600,-397],[-293,-390],[24,-395],[-562,-18],[-620,381],[-310,402],[20,397]])locations.push({x:sign*(x+pick(-14,14)),y:y+pick(-15,15),bank:x>0&&x>400})
 }
 for(let i=9;i>0;i--){let k=pick(0,i);[locations[k],locations[i]]=[locations[i],locations[k]]}
 // Woodland, meadow, copper and berry groves with soft, uneven boundaries.
 for(let j=0;j<4;j++){
  const p=locations[[0,4,1,2][j]]
  zones.push({x:p.x,y:p.y,r:pick(170,258),type:j})
 }
 const bankPoints=[[{x:0,y:34}],[]]
 for(const y of bridges){
  let x=Math.round(river(y)),dx=sign*63
  const lo={x:x-dx,y},hi={x:x+dx,y}
  bankPoints[0].push(lo);bankPoints[1].push(hi)
  trails.push([[lo.x,y],[hi.x,y]])
 }
 for(const p of locations)bankPoints[+p.bank].push({x:p.x,y:p.y+14})
 function trail(u,v,bank){
  const count=Math.ceil(Math.hypot(u.x-v.x,u.y-v.y)/70),way=[[u.x,u.y]]
  for(let t=1;t<count;t++){
   let y=Math.round(u.y+(v.y-u.y)*t/count)+pick(-19,19)
   let x=Math.round(u.x+(v.x-u.x)*t/count)+pick(-19,19)
   if((bank?1:-1)*sign*(x-river(y))<61)x=Math.round(river(y))+(bank?1:-1)*sign*61
   way.push([x,y])
  }
  way.push([v.x,v.y]);trails.push(way)
 }
 // Connect both banks independently, with a second approach to the far
 // landmark on each side. The three crossings close the travel loops.
 for(let bank=0;bank<2;bank++){
  const [first,...rest]=bankPoints[bank],tree=[first],used=new Set()
  while(rest.length){
   let best=Infinity,p,index
   for(let from of tree)for(let [j,to] of rest.entries()){
    let cost=Math.hypot(from.x-to.x,from.y-to.y)*(1+.15*random())
    if(cost<best){p=from;best=cost;index=j}
   }
   const v=rest.splice(index,1)[0]
   used.add(tree.indexOf(p)+'/'+tree.length);tree.push(v);trail(p,v,bank)
  }
  const end=tree.at(-1)
  const other=tree.slice(0,-1).filter((_,i)=>!used.has(i+'/'+(tree.length-1)))
  other.sort((u,v)=>Math.hypot(u.x-end.x,u.y-end.y)-Math.hypot(v.x-end.x,v.y-end.y))
  if(other.length)trail(end,other[0],bank)
 }
 const segments=trails.flatMap(a=>a.slice(1).map(([x,y],i)=>{
  let [u,v]=a[i],dx=x-u,dy=y-v
  return {u,v,dx,dy,m:1/(dx*dx+dy*dy||1)}
 }))
 function onPath(x,y){
  for(const s of segments){
   const dx=x-s.u,dy=y-s.v,t=clamp((dx*s.dx+dy*s.dy)*s.m,0,1)
   if((dx-s.dx*t)**2+(dy-s.dy*t)**2<320)return true
  }
  return false
 }
 const cells=new Set()
 function put(k,x,y,v=pick(0,3),quarry=false){
  x=Math.round(x);y=Math.round(y)
  const item={x,y,k,v:k==='chest'?0:v,id:nodes.length}
  if(quarry)item.quarry=true
  nodes.push(item);cells.add(Math.floor(x/20)+','+Math.floor(y/20))
 }
 // Accessible starter supplies and a protected site for restoring the cabin.
 for(const [k,x,y] of [['bush',-49,61],['bush',86,-48],['chest',108,49],['ore',-137,-92],['ore',147,75],['pine',89,-111],['pine',-91,-127],['oak',144,-33],['oak',-118,144],['rock',124,-12],['rock',-78,96],['rock',23,-114]])put(k,x,y)
 for(const [i,p] of locations.slice(0,4).entries()){
  put('cache',p.x+8,p.y+13,i)
  if(i===1)[[-66,8],[-54,-15],[-37,-36],[-12,-66],[23,-72]].forEach(([x,y],j)=>put(j%2?'rock':'ore',p.x+x,p.y+y,j%3,true))
  else for(let j=-2;j<=2;j++)put(['pine','rock','bush','ore'][i],p.x+35*j,p.y-58-Math.abs(j)*3)
 }
 for(let y=-Y-24;y<Y+34;y+=24)for(let x=-X-32;x<X+34;x+=24){
  const u=x+pick(1,18),v=y+pick(1,18)
  if(Math.abs(u)<136&&Math.abs(v)<117||Math.abs(u+96)<68&&Math.abs(v-30)<62||Math.abs(u-river(v))<46||onPath(u,v))continue
  if(locations.some((p,j)=>(p.x-u)**2+(p.y-v)**2<(j===1?112:86)**2))continue
  if(cells.has(Math.floor(u/20)+','+Math.floor(v/20)))continue
  let zone=zones.find(p=>(p.x-u)**2+(p.y-v)**2<p.r**2)?.type??4
  let n=.17*Math.sin(u*.029+v*.02+a)+.12*Math.cos(v*.026-u*.013+b)
  let density=[.58,.22,.34,.36,.38][zone]+n
  if(Math.abs(u)<X-24&&Math.abs(v)<Y-25&&random()>density)continue
  if(nodes.some(p=>Math.abs(p.x-u)<22&&Math.abs(p.y-v)<22&&(p.x-u)**2+(p.y-v)**2<22**2))continue
  let q=random(),ore=zone===2,berry=zone===3
  let k=q<.014?'chest':q<(ore?.31:.08)?'ore':q<(ore?.67:.23)?'rock':q<(berry?.53:ore?.7:.32)?'bush':q<(zone===0?.42:.54)?'oak':'pine'
  if((Math.abs(u)>X-15||Math.abs(v)>Y-15)&&k==='chest')k='pine'
  // Preserve sight lines down-camera from camp and the six entrances.
  if(k==='pine'||k==='oak'){
   if(Math.abs((u-v)+60)<49&&u+v>45&&u+v<230)k='bush'
   if(locations.some(p=>{let x=u-p.x,y=v-p.y;return x+y>20&&x+y<192&&Math.abs(x-y+16)<47}))k='rock'
  }
  put(k,u,v)
 }
 // Slide each bridge to the straightest nearby stretch of water and carry the
 // ends of its paths along. This runs last and draws no random numbers, so
 // resource IDs in existing worlds stay the same.
 for(const [i,y] of bridges.entries()){
  let best=y,cost=Infinity
  for(let d=-84;d<=84;d+=4){
   const v=y+d,c=Math.abs(river(v+20)-river(v-20))/40*190+Math.abs(d)*.12
   if(Math.abs(v)<Y-70&&c<cost){cost=c;best=v}
  }
  const x0=Math.round(river(y)),x1=Math.round(river(best))
  for(const t of trails)for(const p of t)if(p[1]===y&&Math.abs(Math.abs(p[0]-x0)-63)<2){p[0]+=x1-x0;p[1]=best}
  bridges[i]=best
 }
 return {nodes,river,locations,bridges,trails,zones}
}
return {make,roll,valid}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=Regions
