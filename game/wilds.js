/* Deterministic outdoor chunks. World data lives in this bounded working set,
   never on the serialized game object. Persistent changes use absolute IDs. */
const Wilds=(()=>{
'use strict'
const SIZE=384, TILES=16, GAP=SIZE*22, WORLD=24*2**24
const key=(i,j)=>i+','+j, index=x=>Math.floor(x/SIZE)
const validId=id=>typeof id==='string'&&/^w-?\d{1,7},-?\d{1,7}:\d{1,3}$/.test(id)
const areas=['Pine woods','Sun meadows','Copper hills','Bramble grove','Frostpine ridge','Amber woods','Lavender heath']
// What can stand at the crossroads of the wild trails. The numbers are chances
// in a hundred. `loot` is what the chest beside it holds.
const landmarks=[
 {name:'Timber yard',chance:13,key:'mill'},
 {name:'Ridge Mine',chance:16,key:'mine'},
 {name:'Ranger camp',chance:12,key:'tent'},
 {name:'Crystal shrine',chance:9,key:'crystal'},
 {name:'Abandoned barn',chance:14,key:'oldbarn',loot:[10,2,2,9,0,0,0,1,0,0,0,6]},
 {name:'Fallen watchtower',chance:12,key:'fallentower',loot:[4,16,8,0,2,2,0,0,0,4]},
 {name:'Lost wagon',chance:11,key:'wagon',loot:[8,0,6,3,1,0,0,1,0,0,0,3,0,0,1,14]},
 {name:'Standing stones',chance:6,key:'standingstones',loot:[0,10,2,0,0,2,2,0,0,0,6]},
 {name:'Field clinic',chance:7,key:'fieldclinic',loot:[4,0,4,4,0,0,0,2,2,0,0,4]}
]
function mix(seed,x,y,tag){
 let v=(seed^Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca77)^Math.imul(tag,0x45d9f3b))|0
 v=Math.imul(v^(v>>>16),0x7feb352d)
 v=Math.imul(v^(v>>>15),0x846ca68b)
 return (v^(v>>>16))>>>0
}
function create(P){
 const {sites,places,nodes,rnd,river,bridges,trails,zones,X,Y,family=z=>z}=P
 let seed,home=new Map(),active=new Map(),focus='',builds=0
 let activeRidges=[],localRidges=[]
 const outposts=new Map(),decks=new Map()
 // Keep a bounded strip of recently left terrain to avoid rebuilding
 // whole rows of chunks when a fight moves back and forth across a seam.
 const recent=new Map()
 function reset(value){
  outposts.clear();decks.clear();regionCache.clear();recent.clear();fordCache.clear()
  seed=value;water.reset(value);home=new Map();active=new Map();focus='';builds=0
  localRidges=[ridge(places.find(t=>t.z===7)||places[5],'main'),ridge(sites[1],'quarry')]
  activeRidges=localRidges.slice()
  for(const n of nodes){
   if(n.gone)delete n.gone
   // An extra two rows of trees used to hide the hard map edge. Thin only
   // that scenery outside the playable bounds, preserving all resource IDs.
   if(outer(n.x,n.y)&&['oak','pine'].includes(n.k)&&mix(seed,n.x,n.y,66)%4)continue
   const id=key(index(n.x),index(n.y))
   if(!home.has(id))home.set(id,[])
   home.get(id).push(n)
  }
 }
 // Vertical watercourses continue across chunk boundaries. Crossing locations
 // are derived from the same index for rendering, movement and building.
 const waterIndex=x=>Math.round(x/GAP)
 function stream(i,y){
  if(!i&&Math.abs(y)<680)return river(y)
  const a=mix(seed,i,0,15)/4294967296*6.283
  const path=i*GAP+Math.sin(3*a)*610+532*Math.sin(a+y/1730)+128*Math.sin(.31*a-y/386)+26*Math.cos(.77*a+y/112)
  if(i)return path
  const f=Math.min(1,(Math.abs(y)-680)/2560)
  return river(y)+(path-river(y))*f*f*(3-2*f)
 }
 const bank=(x,y)=>stream(waterIndex(x),y)
 const water=(typeof module!=='undefined'&&module.exports?require('./water.js'):Waters).create({stream,waterIndex,bridges,sites,places,mix})
 const shore=water.shore
 // Bridges run along X, so they belong where the channel runs along Y, with
 // dry ground at both ends and open water below. Search one long reach for the
 // best place. Every second chunk has a crossing.
 const REACH=SIZE*2,fordCache=new Map()
 function crossing(i,y){
  const x=stream(i,y),slope=Math.abs(stream(i,y+22)-stream(i,y-22))/44
  let cost=slope*170
  for(const s of [-1,1])for(const d of [-15,0,15]){
   const end=shore(x+s*51,y+d),mid=shore(x+s*8,y+d)
   if(end<7)cost+=(7-end)*9
   if(end>38)cost+=(end-38)*3
   if(mid>-9)cost+=(mid+9)*5
  }
  return cost
 }
 function ford(i,j){
  const id=key(i,j)
  if(!fordCache.has(id)){
   const mid=j*REACH+mix(seed,i,j,19)%161-80
   let best=mid,cost=Infinity
   for(let d=0;d<=252;d+=12)for(const s of d?[-1,1]:[1]){
    const c=crossing(i,mid+s*d)+d*.03
    if(c<cost){cost=c;best=mid+s*d}
   }
   if(fordCache.size>600)fordCache.clear()
   fordCache.set(id,Math.round(best))
  }
  return fordCache.get(id)
 }
 // The valley keeps its own bridges. Skip reaches that would crowd them.
 const reserved=(i,y)=>!i&&Math.abs(y)<780
 // A reach made up of lakes and forks has no good site. Leave it unbridged.
 const spanned=(i,q)=>!reserved(i,q)&&crossing(i,q)<40
 function crossed(i,y){
  if(!i&&Math.abs(y)<600)return bridges.some(q=>Math.abs(q-y)<16)
  const q=ford(i,Math.round(y/REACH))
  return Math.abs(y-q)<16&&spanned(i,q)
 }
 function wet(x,y){const i=waterIndex(x);return shore(x,y)<0&&!(Math.abs(x-stream(i,y))<49&&crossed(i,y))}
 function rivers(x,y,rx,ry=rx){
  const result=[]
  for(let i=waterIndex(x-rx-160);i<=waterIndex(x+rx+160);i++){
   if(Math.abs(stream(i,y)-x)>rx+ry*1.6+180)continue
   const b=[]
   if(!i)for(let q of bridges)if(Math.abs(q-y)<=ry+55)b.push(q)
   for(let j=Math.floor((y-ry-400)/REACH);j<=Math.ceil((y+ry+400)/REACH);j++){
    const q=ford(i,j)
    if(Math.abs(q-y)<=ry+55&&spanned(i,q))b.push(q)
   }
   result.push({i,b})
  }
  return result
 }
 // Settle the scattered resources of the valley. Positions and IDs stay as
 // they were, so older saves still match. Only the kind of some places changes.
 function refine(list){
  const ends=bridges.map(y=>({x:stream(0,y),y}))
  let clay=0,coal=0
  for(const n of list){
   n.k=settle(n,shore(n.x,n.y))
   if(n.k==='clay')clay++
   if(n.k==='coal')coal++
   if(n.k!=='cache'&&!n.quarry&&(blocked(n,ends)||thin(n)))n.gone=true
  }
  // Guarantee a few of each new material within the starting valley.
  const near=k=>list.filter(n=>n.k==='rock'&&!n.quarry&&!n.gone&&!outer(n.x,n.y)).sort((a,b)=>k(a)-k(b))
  if(clay<7)for(const n of near(n=>shore(n.x,n.y)).slice(0,7-clay))n.k='clay'
  if(coal<7)for(const n of near(n=>Math.hypot(n.x,n.y)).slice(3,10-coal))n.k='coal'
  for(const [id,row] of home)home.set(id,row.filter(n=>!n.gone))
 }
 // Keep the approach walkable, and nothing tall between a bridge and the camera.
 const blocked=(n,ends)=>ends.some(q=>{
  const x=n.x-q.x,y=n.y-q.y
  return Math.abs(x)<92&&Math.abs(y)<27||(n.k==='pine'||n.k==='oak')&&x+y>10&&x+y<175&&Math.abs(x-y)<112
 })
 // Dense woods hid paths, ore and people. Open up about one tree in five.
 const thin=n=>(n.k==='pine'||n.k==='oak')&&!outer(n.x,n.y)&&mix(seed,n.x,n.y,67)%100<19
 function settle(n,wetness){
  if(n.quarry||!['rock','bush'].includes(n.k))return n.k
  const h=mix(seed,Math.round(n.x),Math.round(n.y),73)%100,type=n.biome??-1
  if(n.k==='rock'){
   if(wetness<62&&h<58)return 'clay'
   return h>=100-(type===2||type===4?34:22)?'coal':'rock'
  }
  return h<(type===3?16:type===1||type===6?52:34)?'flax':'bush'
 }
 const outer=(x,y,pad=0)=>Math.abs(x)>X+pad||Math.abs(y)>Y+pad
 // A region spans about 10 streamed chunks, 160 tiles. The eight around the
 // starting valley hold all six other climates, so each is a short trip away. Jittered sites and broad noise bends keep borders off the grid.
 const REGION=SIZE*10,BLEND=.135*REGION*REGION
 const palette=[[97,149,82],[179,196,93],[192,144,82],[104,173,104],[189,220,232],[205,141,56],[164,127,185]]
 const regionCache=new Map()
 function ring(){
  if(ring.seed===seed)return ring.deal
  const r=rnd(mix(seed,3,5,72)),c=[1,2,3,4,5,6,1+Math.floor(r()*6),1+Math.floor(r()*6)]
  // Shuffle until no two neighbors around the valley match.
  const order=[0,1,2,4,7,6,5,3]
  for(let t=0;t<30;t++){
   for(let i=7;i>0;i--){const q=Math.floor(r()*(i+1));[c[i],c[q]]=[c[q],c[i]]}
   if(order.every((k,i)=>c[k]!==c[order[(i+1)%8]]))break
  }
  ring.seed=seed;return ring.deal=c
 }
 function region(i,j){
  const k=key(i,j)
  let p=regionCache.get(k)
  if(!p){
   const h=mix(seed,i,j,70),a=mix(seed,i,j,71)
   const x=(i+.24*((h&65535)/65535-.5)+((j&1) ? .18 : 0))*REGION
   const y=(j+.26*((h>>>16)/65535-.5))*REGION
   // The player's valley keeps the classic green trees. Other valleys
   // receive independent climate tags, including repeated neighbors.
   const type=!i&&!j?0:Math.max(Math.abs(i),Math.abs(j))===1?ring()[(i+1)*3+j+1-(i*3+j>0?1:0)]:a%7
   p={x,y,type,name:areas[type]}
   if(regionCache.size>=256)regionCache.delete(regionCache.keys().next().value)
   regionCache.set(k,p)
  }
  return p
 }
 function regions(x,y,type,r=5){
  const a=Math.round(x/REGION),b=Math.round(y/REGION),all=[]
  for(let i=a-r;i<=a+r;i++)for(let j=b-r;j<=b+r;j++){
   const p=region(i,j)
   if(p.type===type&&Math.abs(p.x)<WORLD-SIZE&&Math.abs(p.y)<WORLD-SIZE)all.push(p)
  }
  return all.sort((p,q)=>(p.x-x)**2+(p.y-y)**2-((q.x-x)**2+(q.y-y)**2))
 }
 function patchList(i,j){
  const x=i*SIZE+192,y=j*SIZE+192,u=Math.round(x/REGION),v=Math.round(y/REGION)
  const list=[]
  let best=Infinity
  for(let a=u-1;a<=u+1;a++)for(let b=v-1;b<=v+1;b++){
   const p=region(a,b)
   best=Math.min(best,Math.hypot(p.x-x,p.y-y));list.push(p)
  }
  // The domain shifts at most 575 units per axis and the furthest
  // gutter sample is 306 units from the center. Bound all skipped sites.
  const pad=1130
  return list.filter(p=>Math.hypot(p.x-x,p.y-y)<=Math.sqrt((best+pad)**2+BLEND)+pad)
 }
 function noise(x,y,step,salt){
  x/=step;y/=step
  const i=Math.floor(x),j=Math.floor(y)
  let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v)
  const a=mix(seed,i,j,salt),b=mix(seed,i+1,j,salt),c=mix(seed,i,j+1,salt),d=mix(seed,i+1,j+1,salt)
  return ((a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v)/2147483648-1
 }
 function offset(x,y,n){
  return 416*noise(x,y,2320,n)+114*noise(x,y,798,n+1)+32*noise(x,y,290,n+2)+9*noise(x,y,98,n+3)
 }
 function blend(x,y,list,buf,idx){
  let pick=list[0],high=Infinity
  if(list.length>1){
   const u=x+offset(x,y,201),v=y+offset(x,y,205)
   for(const p of list){
    const d=(p.x-u)**2+(p.y-v)**2
    if(d<high){high=d;pick=p}
   }
   if(buf){
    let r=0,g=0,b=0,total=0
    for(const p of list){
     const t=1-((p.x-u)**2+(p.y-v)**2-high)/BLEND
     if(t<=0)continue
     const f=t*t*(3-2*t),c=palette[p.type]
     total+=f;r+=c[0]*f;g+=c[1]*f;b+=c[2]*f
    }
    buf[idx]=r/total;buf[idx+1]=g/total;buf[idx+2]=b/total;buf[idx+3]=1
   }
  }else if(buf){
   const c=palette[pick.type]
   buf[idx]=c[0];buf[idx+1]=c[1];buf[idx+2]=c[2];buf[idx+3]=1
  }
  return pick
 }
 function climate(q){
  if(q.climate)return q.climate
  const a=new Float32Array(73*73*4)
  if(q.patches.every(p=>p.type===q.patches[0].type)){
   a.set(palette[q.patches[0].type]);a[3]=1
   for(let i=4;i<a.length;i*=2)a.copyWithin(i,0,i)
  }else for(let j=0;j<73;j++)for(let i=0;i<73;i++)blend(q.left-24+i*6,q.top-24+j*6,q.patches,a,(i+73*j)*4)
  return q.climate=a
 }
 function habitatAt(x,y){
  const c=active.get(key(index(x),index(y)))
  return blend(x,y,c?.patches||patchList(index(x),index(y)))
 }
 // Decorative rock faces are anchored to the level mine plot.
 function ridge(t,kind){
  const x=t.x,y=t.y-(kind==='quarry'?0:24),h=mix(seed,Math.floor(x/24),Math.floor(y/24),680)
  const snow=habitatAt(x,y).type===4
  let radius=kind==='quarry'?118:kind==='main'?116:105
  // Stop the rails before the bank.
  for(let n=0;n<20;n++){
   const a=n*Math.PI/10,dx=Math.cos(a),dy=Math.sin(a)
   for(let r=radius;r>54;r-=6){
    if(shore(x+r*dx,y+r*dy)>4)break
    radius=r-6
   }
  }
  return {x,y,radius,kind,snow,h,door:kind==='remote'?{x,y:y+24,name:t.name,z:7,remote:true,id:t.id}:null}
 }
 function nearbyRidges(x,y,d){
  const result=localRidges.filter(m=>Math.abs(x-m.x)<d+m.radius&&Math.abs(y-m.y)<d+m.radius)
  for(const m of activeRidges)if(m.kind==='remote'&&Math.abs(x-m.x)<d+m.radius&&Math.abs(y-m.y)<d+m.radius)result.push(m)
  return result
 }
 function station(i,j){
  const k=key(i,j)
  if(!outposts.has(k)){
   if(outposts.size>=480)outposts.delete(outposts.keys().next().value)
   outposts.set(k,findStation(i,j))
  }
  return outposts.get(k)
 }
 // Deal the landmarks from shuffled decks, one for each block of 4 x 4 crossroads,
 // so that every kind turns up as often as its chance says and never in clumps.
 function deck(a,b){
  const k=key(a,b)
  if(decks.has(k))return decks.get(k)
  if(decks.size>200)decks.clear()
  const r=rnd(mix(seed,a,b,81)),cards=[],from=r()
  let sum=0,n=0
  for(let v=0;v<landmarks.length;v++){
   sum+=landmarks[v].chance*.16
   while(n+from<sum-1e-9){cards.push(v);n++}
  }
  while(cards.length<16)cards.push(4)
  let best=null,score=99
  for(let t=0;t<40&&score;t++){
   const c=cards.slice(0,16);let s=0
   for(let i=15;i>0;i--){const q=Math.floor(r()*(i+1));[c[i],c[q]]=[c[q],c[i]]}
   for(let i=0;i<16;i++)for(const d of [1,3,4,5]){
    const q=i+d
    if(q<16&&Math.abs((q&3)-(i&3))<2&&c[i]===c[q])s++
   }
   if(s<score){score=s;best=c}
  }
  decks.set(k,best);return best
 }
 const dealt=(i,j)=>deck(i>>2,j>>2)[(i&3)*4+(j&3)]
 function findStation(i,j){
  const r=rnd(mix(seed,i,j,5))
  let x=Math.round((2*i+.44+r()*1.12)*TILES)*24,y=Math.round((2*j+.44+r()*1.12)*TILES)*24
  if(!outer(x,y,135)){
   const t=[...sites,...places].reduce((a,b)=>Math.hypot(x-b.x,y-b.y)<Math.hypot(x-a.x,y-a.y)?b:a)
   return {x:t.x,y:t.y+14,local:true}
  }
  let w=bank(x,y)
  if(Math.abs(x-w)<135)x=Math.round((w+(x<w?-150:150))/24)*24
  if(shore(x,y)<64){
   // A fixed, bounded search keeps the camp and its chest in one chunk.
   let best=-Infinity,bx=x,by=y
   for(let u=2*i*16+5;u<2*i*16+28;u+=2)for(let v=2*j*16+5;v<2*j*16+28;v+=2){
    const a=u*24,b=v*24
    if(!outer(a,b,105))continue
    const score=Math.min(68,shore(a,b))*6-Math.hypot(a-x,b-y)*.21
    if(score>best){best=score;bx=a;by=b}
   }
   x=bx;y=by
  }
  r()
  const v=dealt(i,j)
  const s={x,y,v,name:landmarks[v].name,id:'w'+key(index(x),index(y))+':256'}
  if(v===1){
   const biome=habitatAt(x,y).type
   s.name=biome===4?'Frost Mine':biome===5?'Amber Mine':biome===2?'Copper Mine':'Ridge Mine'
   s.ridge=ridge(s,'remote')
  }
  return s
 }
 function road(i,j,dx,dy,a,b){
  if(a.local&&b.local)return null
  const r=rnd(mix(seed,i,j,12+dx)),pts=[[a.x,a.y+17]]
  // Insert a level, walkable bridge section if a trail changes banks.
  for(let z=waterIndex(Math.min(a.x,b.x))-1;z<=waterIndex(Math.max(a.x,b.x))+1;z++){
   let side=Math.sign(a.x-stream(z,a.y))
   if(side===Math.sign(b.x-stream(z,b.y)))continue
   const y=(a.y+b.y)*.5,jj=Math.round(y/REACH)
   let q=reserved(z,ford(z,jj))?bridges.reduce((u,v)=>Math.abs(u-y)<Math.abs(v-y)?u:v):ford(z,jj)
   let x=stream(z,q);pts.push([x+side*65,q],[x-side*65,q])
  }
  pts.push([b.x,b.y+17])
  let line=[pts[0]]
  for(let n=1;n<pts.length;n++){
   let [x,y]=pts[n-1],[ex,ey]=pts[n],steps=Math.ceil(Math.hypot(ex-x,ey-y)/146)
   for(let k=1;k<steps;k++){
    const t=k/steps
    line.push([Math.round(x+(ex-x)*t+r()*55-27),Math.round(y+(ey-y)*t+r()*55-27)])
   }
   line.push([ex,ey])
  }
  return line
 }
 function nearRoad(x,y,roads){
  for(const t of roads)for(let k=1;k<t.length;k++){
   const [x1,y1]=t[k-1],[x2,y2]=t[k]
   if(x<Math.min(x1,x2)-17||x>Math.max(x1,x2)+17||y<Math.min(y1,y2)-17||y>Math.max(y1,y2)+17)continue
   const dx=x2-x1,dy=y2-y1,v=Math.min(1,Math.max(0,((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1)))
   if((x-x1-dx*v)**2+(y-y1-dy*v)**2<256)return true
  }
  return false
 }
 function build(i,j){
  builds++
  const id=key(i,j),left=i*SIZE,top=j*SIZE,x=left+SIZE/2,y=top+SIZE/2
  const items=(home.get(id)||[]).filter(n=>n.k==='cache'||n.quarry||Math.abs(n.x)<125&&Math.abs(n.y)<130||shore(n.x,n.y)>8),routes=[],stops=[],patches=patchList(i,j),critters=[]
  const r=rnd(mix(seed,i,j,30))
  const far=(p,m)=>Math.abs(p.x-x)>SIZE/2+m||Math.abs(p.y-y)>SIZE/2+m
  const sx=Math.floor(i/2),sy=Math.floor(j/2)
  const ridges=localRidges.filter(m=>!far(m,m.radius+54))
  const near=[],junctions=[]
  for(let a=sx-2;a<=sx+2;a++)for(let b=sy-2;b<=sy+2;b++)junctions.push(station(a,b))
  for(let a=sx-2;a<=sx+1;a++)for(let b=sy-2;b<=sy+1;b++){
   const slot=(a-sx+2)*5+b-sy+2, place=junctions[slot]
   if(place.ridge&&!far(place.ridge,place.ridge.radius+54))ridges.push(place.ridge)
   if(!place.local&&!far(place,114)){
    near.push(place)
    if(index(place.x)===i&&index(place.y)===j)stops.push(place)
    if(index(place.x+12)===i&&index(place.y+18)===j)
     items.push({id:place.id,k:'cache',x:place.x+12,y:place.y+18,v:place.v,name:place.name})
   }
   for(let d=0;d<2;d++){
    // Always give a stop one outgoing trail, sometimes a second one.
    if((mix(seed,a,b,44)%3)===d)continue
    const other=junctions[slot+(d?5:1)]
    if(far(place,940)&&far(other,940))continue
    const path=road(a,b,d,1-d,place,other)
    if(path&&path.some(([u,v])=>Math.abs(u-x)<SIZE/2+220&&Math.abs(v-y)<SIZE/2+220))routes.push(path)
   }
  }
  if(outer(x,y,-SIZE/2+55)){
   if(outer(x,y,30))critters.push([20+Math.floor(r()*4),x+r()*96-48,y+r()*96-48,12+r()*18,r()*6])
   for(let b=0;b<16;b++)for(let a=0;a<16;a++){
    const u=left+a*24+Math.floor(8+r()*9),v=top+b*24+Math.floor(8+r()*9)
    if(!outer(u,v,56)||Math.abs(u-bank(u,v))<50||nearRoad(u,v,routes))continue
    if(near.some(p=>(u-p.x)**2+(v-p.y)**2<78**2))continue
    const z=blend(u,v,patches).type
    const noise=.13*Math.sin(.031*u+.024*v)+.08*Math.cos(.026*v-.013*u)
    if(r()>[.55,.19,.32,.37,.32,.39,.33][z]+noise)continue
    const q=r()
    let k=q<.012?'chest':q<(.07+(z===2?.26:0))?'ore':q<(z===2?.69:.21)?'rock':q<(z===3?.55:z===2?.74:.30)?'bush':q<(z===0?.38:.57)?'oak':'pine'
    if(z>=4&&k!=='chest'){
     k=(z===4?(q<.24?'ore':q<.54?'rock':'pine'):z===5?(q<.15?'bush':q<.26?'rock':'oak'):(q<.62?'bush':q<.74?'rock':'pine'))
    }
    if((k==='pine'||k==='oak')&&near.some(p=>u+v>p.x+p.y&&u+v-p.x-p.y<187&&Math.abs(u-v-p.x+p.y)<52))k='bush'
    const variant=k==='chest'?0:Math.floor(r()*4)
    if(shore(u,v)<10)continue
    items.push({k,x:u,y:v,v:variant,biome:z,id:'w'+id+':'+(a+16*b)})
   }
  }
  const fordEnds=rivers(x,y,SIZE/2+180).flatMap(s=>s.b.map(v=>({x:stream(s.i,v),y:v})))
  for(let j=items.length-1;j>=0;j--){
   const n=items[j]
   if(!n.quarry&&n.k!=='cache'&&n.k!=='chest'&&ridges.some(m=>Math.hypot(n.x-m.x,n.y-m.y)<m.radius*.82)){
    if(n.k==='pine'||n.k==='oak'||n.k==='bush'){items.splice(j,1);continue}
   }
   const spot={...n,biome:blend(n.x,n.y,patches).type}
   if(typeof n.id==='string'){
    if(n.k!=='cache'&&blocked(n,fordEnds)||(n.k==='pine'||n.k==='oak')&&mix(seed,n.x,n.y,67)%100<19){items.splice(j,1);continue}
    spot.k=settle(spot,shore(n.x,n.y))
   }
   items[j]=spot
  }
  return {i,j,id,x,y,left,top,ridges,ripples:water.ripples(i,j),items,routes,stops,patches,critters,near}
 }
 // The minimap extends slightly beyond the simulation. Hold its fringe
 // alongside departed chunks so chart updates do not regenerate the same
 // wilderness repeatedly. The active set and world save stay unchanged.
 function remember(id,q){
  recent.set(id,q)
  if(recent.size>16)recent.delete(recent.keys().next().value)
  return q
 }
 function fringe(i,j){
  const k=key(i,j)
  return active.get(k)||recent.get(k)||remember(k,build(i,j))
 }
 function warmEdge(p){
  if(p.z)return false
  const i=index(p.x),j=index(p.y),dx=p.x/SIZE-i,dy=p.y/SIZE-j
  const a=dx<.34?-1:dx>.66?1:0,b=dy<.34?-1:dy>.66?1:0
  function warm(x,y){
   const id=key(x,y)
   if(active.has(id)||recent.has(id))return false
   remember(id,build(x,y));return true
  }
  for(let m of [0,1,-1,2,-2]){
   if(a&&warm(i+3*a,j+m))return true
   if(b&&warm(i+m,j+3*b))return true
  }
  return !!(a&&b&&warm(i+3*a,j+3*b))
 }
 function get(i,j){
  const k=key(i,j)
  return active.get(k)||recent.get(k)||build(i,j)
 }
 function sync(g){
  const centres=g.p.map(p=>{
   const a=family(p.z)===1?g.base:p.z?p.mineReturn||(places.find(s=>s.z===family(p.z))||p):p
   return [index(a.x),index(a.y)]
  })
  
  const camp=g.base.built?key(index(g.base.x),index(g.base.y)):''
  const sig=centres.map(([i,j])=>key(i,j)).join('|')+'@'+camp
  if(sig===focus)return
  const next=new Map()
  function keep(x,y,r){
   for(let i=x-r;i<=x+r;i++)for(let j=y-r;j<=y+r;j++){
    let k=key(i,j);if(!next.has(k))next.set(k,get(i,j))
   }
  }
  for(let [i,j] of centres)keep(i,j,2)
  if(camp)keep(index(g.base.x),index(g.base.y),1)
  const ranges=new Map()
  for(const q of next.values())for(const m of q.ridges)if(m.door)ranges.set(m.door.id,m)
  activeRidges=localRidges.concat([...ranges.values()])
  for(const id of next.keys())recent.delete(id)
  for(const [id,q] of active)if(!next.has(id))remember(id,q)
  active=next;focus=sig
 }
 function around(x,y,rx,ry=rx){
  const chunks=[]
  for(let i=index(x-rx);i<=index(x+rx);i++)for(let j=index(y-ry);j<=index(y+ry);j++)chunks.push(get(i,j))
  return chunks
 }
 function list(x,y,r){
  const out=[]
  for(let a of around(x,y,r))for(let n of a.items)if(Math.abs(n.x-x)<=r&&Math.abs(n.y-y)<=r)out.push(n)
  return out
 }
 function lookup(id){
  if(Number.isInteger(id))return nodes[id]
  if(!validId(id))return
  const [i,j]=id.slice(1).split(':')[0].split(',').map(Number)
  return get(i,j).items.find(q=>q.id===id)
 }
 function stats(){return {chunks:active.size,cached:recent.size,builds,nodes:[...active.values()].reduce((sum,c)=>sum+c.items.length,0)}}
 return {refine,crossing,ford,regions,REGION,nearbyRidges,climate,fringe,warmEdge,water,shore,reset,sync,get,lookup,list,around,areas,stream,bank,wet,rivers,habitatAt,stats,validId,
  SIZE,TILES,GAP,WORLD,index,key,mix,outer,activeId:id=>active.has(id.slice(1,id.indexOf(':')))}
}
return {create,validId,landmarks}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=Wilds
