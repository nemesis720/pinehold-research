/* One absolute shoreline field for terrain, maps, construction and wading.
   Include four samples of overlap at the edges for tile painting in a worker. */
const Waters=(()=>{
const D=384,H=6,N=73,M=24,SPAN=384*28
function create({stream,waterIndex,bridges,sites,places,mix}){
 let seed,ponds=[],cache=new Map()
 // Rivers and lakes have independent locations. Before accepting a lake,
 // reserve a dry ring around the largest possible radius on its entire shore.
 function reset(s){
  seed=s;cache.clear();lakeCells.clear();ponds=[]
  for(let n=0;n<2;n++){
   const sign=n?1:-1
   let best=null,score=Infinity
   for(let j=0;j<90;j++){
    const a=mix(s,n,j,89),b=mix(s,j,n,145)
    const p={x:(b&1?1:-1)*(320+(a%533)),y:sign*(196+(b>>>2)%489),
      rx:100+(a>>>10)%41,ry:84+(b>>>12)%33,lake:true}
    const R=extent(p)
    if(!clearWater(p)||Math.hypot(p.x,p.y)<R+260)continue
    if([...sites,...places].some(t=>Math.hypot(t.x-p.x,t.y-p.y)<R+(t.kind==='quarry'||t.z===7?146:118)))continue
    if(ponds.some(t=>Math.hypot(t.x-p.x,t.y-p.y)<R+extent(t)+160))continue
    // Keep the starter cache, companion and the original valley paths dry.
    const d=Math.hypot(p.x,p.y)+Math.max(0,Math.abs(p.y)-445)*1.8
    if(d<score){score=d;best=p}
   }
   if(!best)best={x:-Math.sign(stream(0,0))*1010,y:sign*398,rx:121,ry:104,lake:true}
   ponds.push({...best,name:n?'Willow Lake':'Mirror Lake'})
  }
 }
 function extent(p){return Math.max(p.rx,p.ry)*1.16}
 function clearWater(p){
  const r=extent(p)+110,ix=waterIndex(p.x),k=Math.floor(p.y/SPAN)
  for(let v=-r;v<r+16;v+=16){
   if(Math.abs(p.x-stream(ix,p.y+v))<r||Math.abs(p.y-branch(k,p.x+v))<r)return false
  }
  return true
 }
 // These widely spaced tributaries are sampled at the same coordinates
 // on both sides of a chunk edge. Their broad bends have no grid corners.
 const phase=k=>mix(seed,k,0,104)/4294967296*6.283
 function branch(k,x){
  const a=phase(k),base=(k+.5)*SPAN
  return base+Math.sin(a*2.35)*602+551*Math.sin(a+x/1690)+121*Math.cos(1.6*a+x/344)+24*Math.sin(a+x/106)
 }
 const lakeCells=new Map(),PERIOD=3072
 function lakeCell(i,j){
  const key=i+','+j
  if(lakeCells.has(key))return lakeCells.get(key)
  const h=mix(seed,i,j,41)
  let result=null
  if(h%100<76){
   for(let n=0;n<4;n++){
    const a=mix(seed,i,j,80+n),b=mix(seed,i,j,-61-n)
    const p={x:i*PERIOD+545+a%(PERIOD-1090),y:j*PERIOD+545+b%(PERIOD-1090),
       rx:155+(b>>>15)%165,ry:126+(a>>>15)%144,lake:true,name:'Highland lake'}
    if(Math.hypot(p.x,p.y)<1460+extent(p)||!clearWater(p))continue
    result=p;break
   }
  }
  if(lakeCells.size>=96)lakeCells.delete(lakeCells.keys().next().value)
  lakeCells.set(key,result)
  return result
 }
 function lakes(x,y,rx,ry=rx){
  const arr=[],near=p=>Math.abs(p.x-x)<rx+extent(p)+114&&Math.abs(p.y-y)<ry+extent(p)+114
  for(const p of ponds)if(near(p))arr.push(p)
  for(let i=Math.floor((x-rx-490)/PERIOD);i<=Math.floor((x+rx+490)/PERIOD);i++){
   for(let j=Math.floor((y-ry-490)/PERIOD);j<=Math.floor((y+ry+490)/PERIOD);j++){
    const p=lakeCell(i,j)
    if(p&&near(p))arr.push(p)
   }
  }
  return arr
 }
 // Blend shore fields over a finite band. The far dry plateau stays
 // exactly 68 so neighboring chunks can safely skip distant channels.
 function union(a,b,k){
  const d=Math.min(a,b)
  if(d>=48)return Math.min(68,d)
  const h=Math.max(0,1-Math.abs(a-b)/k)
  return d-k*.25*h*h*Math.min(1,(48-d)/25)
 }
 function block(i,j){
  const id=i+','+j,hit=cache.get(id)
  if(hit)return hit
  const l=i*D-M,t=j*D-M,cx=l+216,cy=t+216
  const rows=new Float32Array(N*N).fill(68)
  const inlets=lakes(cx,cy,216)
  // Rasterize the distance to the nearest point of each short centerline
  // segment. The centerline continues beyond the gutter at both ends.
  const chan=Math.floor(cy/SPAN)
  if(Math.abs(cy-branch(chan,cx))<720){
   let y0=branch(chan,l-96)
   for(let x=l-96;x<l+528;x+=6){
    const y1=branch(chan,x+6),dy=y1-y0
    const bottom=Math.min(y0,y1)-90,top=Math.max(y0,y1)+90
    if(bottom<t+432&&top>t){
     const x0=Math.max(0,Math.ceil((x-90-l)/6)),x1=Math.min(N-1,Math.floor((x+96-l)/6))
     const yMin=Math.max(0,Math.ceil((bottom-t)/6)),yMax=Math.min(N-1,Math.floor((top-t)/6))
     const denom=1/(36+dy*dy)
     const width=16+2.7*Math.sin(x/76+chan)+1.4*Math.sin(x/33)
     const dw=16+2.7*Math.sin((x+6)/76+chan)+1.4*Math.sin((x+6)/33)-width
     for(let v=yMin;v<=yMax;v++){
      const b=t+6*v-y0
      for(let u=x0;u<=x1;u++){
       const a=l+6*u-x,f=Math.max(0,Math.min(1,(a*6+b*dy)*denom)),id=v*N+u
       const x2=a-6*f,y2=b-dy*f
       const distance=Math.sqrt(x2*x2+y2*y2)-width-f*dw
       if(distance<rows[id])rows[id]=distance
      }
     }
    }
    y0=y1
   }
  }
  const ix=waterIndex(cx)
  if(Math.abs(cx-stream(ix,cy))<820)for(let b=0;b<N;b++){
   const y=t+b*H,w=stream(ix,y),tangent=(stream(ix,y+9)-stream(ix,y-9))/18
   const scale=1/Math.sqrt(1+tangent*tangent)
   for(let a=0;a<N;a++){
    const n=b*N+a
    rows[n]=union(rows[n],Math.abs(l+H*a-w)*scale-31,39)
   }
  }
  for(const p of inlets){
   for(let b=0;b<N;b++){
    const dy=(t+H*b-p.y)/p.ry
    if(Math.abs(dy)>2.4)continue
    for(let a=0;a<N;a++){
     const dx=(l+H*a-p.x)/p.rx,r=Math.hypot(dx,dy)
     if(r>2.4)continue
     const angle=Math.atan2(dy,dx),f=1+.081*Math.sin(3*angle+p.x)+.039*Math.sin(5*angle+p.y)+.024*Math.sin((l+a*H)/26+(t+b*H)/23)
     let d=(r-f)*Math.min(p.rx,p.ry)
     rows[b*N+a]=union(rows[b*N+a],d,34)
    }
   }
  }
  if(cache.size>=160)cache.delete(cache.keys().next().value)
  cache.set(id,rows);return rows
 }
 function shore(x,y){
  const i=Math.floor(x/D),j=Math.floor(y/D),a=(x-i*D+M)/H,b=(y-j*D+M)/H
  const v=block(i,j),u=a|0,w=b|0,n=w*N+u,r=a-u,q=b-w
  return (v[n]*(1-r)+v[n+1]*r)*(1-q)+(v[n+N]*(1-r)+v[n+N+1]*r)*q
 }
 function ripples(i,j){
  let out=[],v=block(i,j)
  for(let b=5;b<68;b+=3)for(let a=5;a<68;a+=3){
   const d=v[b*N+a]
   if(d> -6)continue
   const k=mix(seed,i*64+a,j*64+b,67)
   out.push({x:i*D-M+a*H+(k%7-3),y:j*D-M+b*H+((k>>4&7)-3),seed:k%271,lake:d< -31,side:v[b*N+a+1]-v[b*N+a-1],vertical:Math.abs(v[b*N+a+1]-v[b*N+a-1])>Math.abs(v[b*N+a+N]-v[b*N+a-N])})
  }
  return out
 }
 return {reset,shore,block,lakes,branch,ripples,interval:SPAN,valley:()=>ponds}
}
return {create}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=Waters
