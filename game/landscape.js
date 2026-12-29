/* Paint one world-space tile plus a sampling gutter. No mutable game state
   is used by the worker. Identical jobs also work in older Android WebViews. */
function paintLandscape(job,c){
const {seed,left,top,gutter,trails,bridges,quarry,dirt,depths,climate,roads,mines=[]}=job
const W=c.width,H=c.height,TAU=2*Math.PI,X=gutter-left,Y=gutter-top
const b=c.getContext('2d',{willReadFrequently:true})
const random=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
function hash(x,y){
 let h=seed^Math.imul(x,0x9e3779b1)^Math.imul(y,0x85ebca77)
 h=Math.imul(h^(h>>>16),0x7feb352d)
 h=Math.imul(h^(h>>>15),0x846ca68b)
 return (h^(h>>>16))>>>0
}
let r=random(seed^45017)
const l=(a,b,m)=>a+(b-a)*m,sat=t=>Math.max(0,Math.min(t,1))
function tint(offset,h,v){
 const k=offset+292
 return (climate[offset]+h*(climate[offset+4]-climate[offset]))*(1-v)+(climate[k]+h*(climate[k+4]-climate[k]))*v
}
const pick=p=>p[Math.floor(r()*p.length)]
const grain=Array.from({length:65536},()=>r())
function noise(x,y,s) {
 x=(x-X+960)*2/s;y=(y-Y+760)*2/s;let u=Math.floor(x),v=Math.floor(y),h=(u+v*256)&65535
 let m=x-u,n=y-v;m=m*m*(3-2*m);n=n*n*(3-2*n);
 return l(l(grain[h],grain[h+1&65535],m),l(grain[h+256&65535],grain[h+257&65535],m),n)
}
function oval(x,y,w,h,col,rot=0){
 b.fillStyle=col;b.beginPath();b.ellipse(x,y,w,h,rot,0,TAU);b.fill()
}
b.setTransform(1,0,0,1,X,Y);b.lineJoin=b.lineCap='round'
for(let j=6;j>=0;j--){
 let col='rgba(255,255,255,'+(.16+j*.011)+')';b.strokeStyle=col;
 for(let [idx,p] of trails.entries()){
  b.beginPath();p.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y));b.lineWidth=(idx<3?23:14+(idx%3)*2)+j*2.9;b.stroke()
 }
 for(const p of roads){
  b.beginPath();p.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y));b.lineWidth=13+j*2.6;b.stroke()
 }
 for(let [x,y,ax,ay] of dirt)oval(x,y,ax+j*3,ay+j*2,col)
}
const data=b.getImageData(0,0,W,H),D=data.data,alpha=new Uint8ClampedArray(W*H),field=new Uint8ClampedArray(W*H)
for(let i=0;i<W*H;i++)alpha[i]=D[i*4+3]
for(let j=0;j<H;j++){
 let y=j-Y,hi=Math.floor(j/6)*73,hy=j/6-Math.floor(j/6)
 for(let i=0;i<W;i++){
  let idx=j*W+i,k=idx*4,x=i-X,wave=noise(i,j,16)-.5,small=noise(i,j,4)-.5,large=noise(i,j,82)-.5,mid=noise(i,j,33)-.5,soft=noise(i,j,217)-.5,grit=hash(x,y)/4294967296-.5
  let xi=~~(i+mid*8+wave*5+small*2),yi=~~(j+wave*8+small*4+grit*1.5)
  let road=sat(((alpha[yi*W+xi]||0)/255-.28+small*.41+wave*.26+grit*.08)*2.56)
  const jx=i/6|0,hx=i/6-jx,id=hi+jx
  const depth=(depths[id]*(1-hx)+depths[id+1]*hx)*(1-hy)+(depths[id+73]*(1-hx)+depths[id+74]*hx)*hy
  let dist=31+depth+wave*2.8+mid*2.4+small*.9
  let cool=sat((dist-29)*.075),woody=(x*x+y*y>48100?1:sat((Math.hypot(x/1.23,y)-80)/85))
  let light=large*27+wave*7+mid*17+small*8+grit*5+soft*19+9
  let shade=light+Math.floor((large*18+mid*10+wave*5+small*5)/4)*4-woody*6
  let hue=15*(1-cool)+10*woody
  let rr=l(138+shade*1.4-hue*1.3,225+light+mid*12,road)
  let gg=l(174+shade*.93-hue*.56,167+light*1.15+mid*13,road)
  let bb=l(66+shade*.38+hue*.82,86+light*1.04+mid*11,road)
  // Use premultiplied colors so every channel fades near shores and trails.
  // Continuous bilinear interpolation spans both sides of each chunk edge.
  const ci=4*id,coverage=sat((dist-32)/16)*(1-road),w=tint(ci+3,hx,hy)
  const variation=light*.93+large*5+mid*3+small*4
  rr+=coverage*(tint(ci,hx,hy)+(variation-rr)*w)
  gg+=coverage*(tint(ci+1,hx,hy)+(variation-gg)*w)
  bb+=coverage*(tint(ci+2,hx,hy)+(variation-bb)*w)
  if(dist<37) {
    let f=sat((37-dist)/4);rr=l(rr,174+light*1.4,f);gg=l(gg,128+light,f);bb=l(bb,65+light,f)
    if(dist<32.5){rr=94+light;gg=77+light;bb=58+light}
    if(dist<31.2){
      let edge=sat((dist-21)/10),t=soft*19+large*12+mid*5+wave*4
      const deep=sat((-dist+15)/66)
      const glint=2.4*Math.sin(.18*y+.26*x+large*5+mid*4)
      rr=30+edge*58+t-10*deep;gg=151+edge*53+t*1.5-66*deep+glint;bb=176+edge*22+t-25*deep+glint
      if(dist>30){rr=122+light;gg=209+light;bb=200+light}
    }
  }
  field[idx]=dist<36?2:road>.4?1:0
  // Weathered quarry floor. Blend the stone dust into existing grass
  // and trails with the same noise that draws the forest.
  let dx=x-quarry.x,dy=y-quarry.y
  if(Math.abs(dx)<165&&Math.abs(dy)<165){
   let u=(dx-dy)*.7071,v=(dx+dy)*.43534
   let rim=Math.hypot(u/108,(v+11)/58)+.23*mid+.15*wave+.09*small+.21*large
   let f=sat((1.08-rim)*3.45),wear=road*.54+sat((v+19)/68)*.25
   let tone=light+mid*20+wave*10+grit*12-Math.max(0,Math.min(29,-v-10))
   rr=l(rr,183+tone+wear*44,f)
   gg=l(gg,148+tone+wear*22,f)
   bb=l(bb,124+tone-wear*29,f)
   if(f>.25)field[idx]=1
  }
  // A flat apron of stone and packed earth under the complete mine.
  // Sample in world coordinates so a seam cannot appear at a chunk edge.
  if(mines.length&&dist>=37)for(let j=0;j<mines.length;j++){
   const [mx,my,scale]=mines[j],dx=x-mx,dy=y-my
   if(Math.abs(dx)>124||Math.abs(dy)>124)continue
   const u=(dx-dy)*.7071/scale,v=(dx+dy)*.43534/scale
   const rim=(u/86)**2+((v+9)/37)**2+mid*.14+wave*.16+grit*.1
   if(rim>=1.12)continue
   const f=sat((1.12-rim)*2.65)
   const tone=light+mid*15+wave*9+grit*17+sat((v+9)/38)*28
   const path=sat(1.45-Math.abs(dx)/19)*sat((dy-12)/25)
   rr=l(rr,120+tone+path*49,f);gg=l(gg,92+tone+path*32,f);bb=l(bb,84+tone-path*8,f)
   if(f>.24)field[idx]=1
  }
  D[k]=rr;D[k+1]=gg;D[k+2]=bb;D[k+3]=255
 }
}
b.resetTransform();b.putImageData(data,0,0);b.setTransform(1,0,0,1,X,Y)
// Give each patch of grass an independent stream, even where a flower
// rooted outside this tile reaches over its edge.
for(let sy=top-48;sy<=top+384;sy+=48)for(let sx=left-48;sx<=left+384;sx+=48){
 r=random(hash(sx,sy))
 for(let t=0;t<38;t++){
 let x=sx+r()*48,y=sy+r()*48,ty=field[Math.floor(y+Y)*W+Math.floor(x+X)]
 if(ty==2)continue
 let w=r()*1.78+.22
 if(ty){
  if(r()<.48)continue
  let col=pick(['#b7734259','#ffed9aaf','#ffecaa99','#a2683866'])
  oval(x,y,w,w*.54,col,-.2+r())
  if(w>1.35&&r()<.29){
   oval(x,y+.8,w+.4,w*.72,'#ae6637a3');oval(x,y,w,w*.66,'#d39159')
   oval(x-.28,y-.35,w*.78,w*.45,'#f2c47a')
  }
 }else{
  let col=pick(['#5378314d','#5f994878','#e3e55c9e','#bbd24d98','#f3e3766a','#7a973999'])
  for(let i=0;i<3;i++){let dx=x+r()*4,dy=y+r()*4;oval(dx,dy,w*r()+.14,.32+r()*.47,col,r()*Math.PI)}
  if(r()<.057){
    for(let j=0;j<4;j++){
      let a=x+r()*6,z=y+r()*5;
      let petals=r()<.6?'#fffbd9':'#ffde5f'
      oval(a,z+.5,1.5,1,'#41612380')
      for(let u=0;u<5;u++)oval(a+.76*Math.cos(u*1.257),z+.76*Math.sin(u*1.257),.63,.68,petals)
      oval(a,z,.6,.6,'#ef9623')
    }
  }
 }
}
}
// Shore stones, shallow wavelets and short reed clumps on the whole river network.
for(let sy=top-24;sy<top+408;sy+=8)for(let sx=left-24;sx<left+408;sx+=8){
 r=random(hash(sx,sy)^87653)
 const x=sx+r()*8,y=sy+r()*8,ix=Math.floor(x+X),iy=Math.floor(y+Y)
 if(field[iy*W+ix]!==2)continue
 const h=depths[Math.round(iy/6)*73+Math.round(ix/6)]
 if(h< -5){
  oval(x,y,1+r()*3.3,.24+r()*.39,pick(['#69d2d27e','#a2fae755','#186f935f','#c6ffff6b']),-.76)
 }else if(h> -1){
  let size=r()*2.6+1
  oval(x,y+1,size*1.25,size*.9,'#23333577');oval(x,y,size*1.06,size*.91,'#675652');oval(x,y-.65,size*.92,size*.8,'#bea38a')
  if(r()<.27)for(let i=0;i<5;i++)oval(x+(r()-.5)*6,y+1,.67,2+3*r(),pick(['#608432','#75902d','#b5be40']),r()*1.7)
 }else if(r()<.6)oval(x,y,2,.48,'#edffffab',-.7)
}
for(let [x,y] of bridges){
 r=random(hash(448,y))
 b.fillStyle='#472a29';b.fillRect(x-46,y-16,92,33)
 for(let i=-7;i<=7;i++){
  let xx=x+i*6,h=r()*2
  b.fillStyle=pick(['#c38543','#b86d35','#d49550']);b.fillRect(xx-3,y-15+h,5.55,31-h*1.4)
  b.fillStyle='#f1ae5a';b.fillRect(xx-2.9,y-15+h,1,30-h*1.4)
  for(let t of [-12,12])oval(xx,y+t,.8,.9,'#37241d')
 }
}
// Track bed, ballast, split wooden sleepers and steel rails. Their physical
// axis in the world matches the wheels at x = 35 on the cart above them.
if(Math.abs(quarry.x+X-W/2)<=W/2+180&&Math.abs(quarry.y+Y-H/2)<=H/2+180){
r=random(hash(0,178))
b.save();b.translate(quarry.x,quarry.y)
for(let n=0;n<590;n++){
 let a=r()*TAU,d=Math.sqrt(r()),u=Math.cos(a)*d*102,v=Math.sin(a)*d*50-11;
 let x=u*.7071+v*1.1485,y=v*1.1485-u*.7071;
 let s=.45+r()**3*(v<-18?3.7:1.65)
 oval(x+.55,y+.56,s*1.4,s*.89,'#52343154')
 oval(x,y,s*1.2,s*.88,pick(['#966d5e','#947467','#c09371','#b89b8b','#977b73']))
 oval(x-.38,y-.48,s*.89,s*.53,pick(['#f4c795','#d7b291','#e8c2a4','#c4aba1']))
}
for(let n=0;n<195;n++)oval(35+28*(r()-.5),r()*102-48,.8+r()*2.7,.6+r(),pick(['#62443c40','#6d4a414d','#95725c81']))
for(let t=-44;t<57;t+=9.6){
 let x=35+1.35*r(),w=11+r()*2.2
 b.fillStyle='#493337';b.fillRect(x-w,t,2*w,4.6)
 b.fillStyle=pick(['#89502d','#a76a3e','#b57239']);b.fillRect(x-w+.5,t+.55,2*w-1.7,2.75)
 b.fillStyle='#e29b53';b.fillRect(x-w+.9,t+.65,2*w-2.55,.7)
 for(let f of [-1,1])oval(35+f*8.7,t+1.85,.86,.81,'#473237')
}
for(let x of [28.5,41.5]){
 b.fillStyle='#423137';b.fillRect(x-1.5,-45,3.1,101)
 b.fillStyle='#817c7c';b.fillRect(x-.9,-45,1.65,100.5)
 b.fillStyle='#f0d2a4';b.fillRect(x-.95,-45,.78,100)
}
b.restore()
}
return c
}

// Keep only the latest view neighborhoods. Panning inside a region uses
// one precomposed image so no seams are visible through a rotated canvas.
const Ground=(()=>{
const land=Pine.land,N=land.SIZE,G=24,L=N+2*G
let epoch=0,seed=null,worker=null,started=false,busy=false,task=null
let painted=new Map(),desired=new Map(),pending=[],buffers=[]
let hits=0,misses=0,warmed=0
function job(q){
 const {left,top,x,y}=q
 const rivers=land.rivers(x,y,L/2,L/2)
 const bridges=rivers.flatMap(s=>s.b.map(v=>[land.stream(s.i,v),v]))
 const depths=land.water.block(q.i,q.j)
 const dirt=[[-2,32,43,29],[44,44,24,20],[-94,34,47,28],
  ...Pine.sites.map(s=>[s.x,s.y,44,36]),...Pine.places.map(s=>[s.x,s.y,54,31])]
 for(const s of q.near)dirt.push([s.x,s.y,50,34])
 return {seed,left,top,gutter:G,quarry:Pine.sites[1],trails:Pine.trails,roads:q.routes,
   dirt:dirt.filter(([u,v])=>Math.abs(u-x)<L/2+95&&Math.abs(v-y)<L/2+95),
   mines:q.ridges.filter(m=>m.kind!=='quarry').map(m=>[m.x,m.y,Math.min(1,m.radius/100)]),
   bridges,depths,climate:land.climate(q)}
}
// Flatten the painted ground into clusters of the shared palette.
function cluster(c,lut){
 const b=c.getContext('2d',{willReadFrequently:true}),im=b.getImageData(0,0,c.width,c.height),d=im.data
 for(let i=0;i<d.length;i+=4){const k=((d[i]>>3)<<10|(d[i+1]>>3)<<5|d[i+2]>>3)*3;d[i]=lut[k];d[i+1]=lut[k+1];d[i+2]=lut[k+2]}
 b.putImageData(im,0,0);return c
}
function fallback(q){return cluster(paintLandscape(job(q),Cast.canvas(L)),Pixel.colors())}
function release(tile){if(tile.close)tile.close();else tile.width=tile.height=1}
function stop(){
 if(worker)worker.terminate()
 worker=null;busy=false;task=null
}
function init(){
 if(started)return
 started=true
 if(!globalThis.Worker||!globalThis.OffscreenCanvas||!OffscreenCanvas.prototype.transferToImageBitmap)return
 try{
  const src=paintLandscape.toString()+cluster.toString()+Pixel.table.toString()+'\nconst lut=table('+JSON.stringify(Palette)+')\nonmessage=e=>{const {id,epoch,job,L}=e.data;const c=new OffscreenCanvas(L,L);paintLandscape(job,c);cluster(c,lut);const img=c.transferToImageBitmap();postMessage({id,epoch,img},[img])}'
  const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}))
  worker=new Worker(url);URL.revokeObjectURL(url)
  worker.onmessage=e=>{
   const m=e.data
   if(m.epoch===epoch&&desired.has(m.id)&&!painted.has(m.id)){painted.set(m.id,m.img);warmed++}
   else release(m.img)
   busy=false;task=null;advance()
  }
  worker.onerror=e=>{e.preventDefault();stop();advance()}
 }catch{stop()}
}
function advance(){
 if(busy)return
 while(pending.length){
  const id=pending.shift(),q=desired.get(id)
  if(!q||painted.has(id))continue
  busy=true;task=id
  if(worker){
   try{worker.postMessage({id,epoch,job:job(land.get(q.a,q.b)),L});return}
   catch{stop();busy=true;task=id}
  }
  const token=epoch
  const warm=()=>{
   if(token===epoch&&desired.has(id)&&!painted.has(id)){painted.set(id,fallback(land.get(q.a,q.b)));warmed++}
   busy=false;task=null;advance()
  }
  if(globalThis.requestIdleCallback)requestIdleCallback(warm,{timeout:500})
  else setTimeout(warm,40)
  return
 }
}
function reset(next){
 if(seed===next)return
 seed=next;epoch++
 for(let t of painted.values())release(t)
 painted.clear();desired.clear();dressed.clear();pending=[];buffers=[]
 hits=misses=warmed=0
 init()
}
// Transparent shadows of one chunk, with room for those that cross its edge.
let layer=null,dressed=new Map()
function dress(a,b){
 const id=land.key(a,b),chunk=land.get(a,b),version=layer.version(chunk),m=layer.margin
 let entry=dressed.get(id)
 if(entry?.version===version)return entry.im
 const im=entry?.im||Cast.canvas(N+2*m),c=im.getContext('2d')
 c.clearRect(0,0,im.width,im.height)
 layer.paint(c,chunk,a*N-m,b*N-m)
 dressed.set(id,{im,version})
 return im
}
function begin(){desired.clear()}
function draw(c,i,centre,span,v,version=0,decorate){
 const {x,y}=centre
 layer=decorate
 // Include chunks whose shadows reach into the view.
 const reach=span+(layer?.margin||0)
 const xa=land.index(x-reach),xb=land.index(x+reach),ya=land.index(y-reach),yb=land.index(y+reach)
 const sig=[xa,xb,ya,yb,version].join('/')
 let buf=buffers[i]
 if(!buf||buf.sig!==sig||buf.waiting.some(id=>painted.has(id))){
  const waiting=[]
  const canvas=buf?.canvas||Cast.canvas(1)
  const w=(xb-xa+1)*N,h=(yb-ya+1)*N
  if(canvas.width!==w)canvas.width=w
  if(canvas.height!==h)canvas.height=h
  const ctx=canvas.getContext('2d',{alpha:false})
  for(let cy=ya;cy<=yb;cy++)for(let cx=xa;cx<=xb;cx++){
   const id=land.key(cx,cy)
   let im=painted.get(id)
   // Off screen, so far only its shadows matter. Let the worker finish it.
   if(!im&&worker&&(cx<land.index(x-span)||cx>land.index(x+span)||cy<land.index(y-span)||cy>land.index(y+span))){waiting.push(id);continue}
   if(!im){im=fallback(land.get(cx,cy));painted.set(id,im);misses++}
   else hits++
   ctx.drawImage(im,G,G,N,N,(cx-xa)*N,(cy-ya)*N,N,N)
  }
  if(layer)for(let cy=ya;cy<=yb;cy++)for(let cx=xa;cx<=xb;cx++)
   ctx.drawImage(dress(cx,cy),(cx-xa)*N-layer.margin,(cy-ya)*N-layer.margin)
  // The source region changed. Force a fresh projection into the same
  // backing store rather than allocating another screen-sized surface.
  const flat=buf?.flat
  if(flat)flat.a=NaN
  buf=buffers[i]={canvas,sig,flat,waiting}
 }
 // Reuse a projected section while the camera crosses a town. The
 // source raster and all interactive coordinates remain in world space.
 const m=c.getTransform(),sx=v.d,sy=v.d
 const left=Math.round(v.l*sx),top=Math.round(v.t*sy)
 const pad=Math.ceil(30*v.s*sx),width=Math.ceil(v.ww*sx)+pad*2,height=Math.ceil(v.hh*sy)+pad*2
 let flat=buf.flat
 if(!flat||flat.a!==m.a||flat.d!==m.d||flat.left!==left||flat.top!==top||width!==flat.im.width||height!==flat.im.height||Math.abs(m.e-flat.x)>pad-2||Math.abs(m.f-flat.y)>pad-2){
  const im=flat?.im||Cast.canvas(width,height)
  if(im.width!==width||im.height!==height){im.width=width;im.height=height}
  const b=im.getContext('2d',{alpha:false})
  b.imageSmoothingEnabled=false
  b.setTransform(m.a,m.b,m.c,m.d,Math.round(m.e)-left+pad,Math.round(m.f)-top+pad)
  b.drawImage(buf.canvas,xa*N,ya*N)
  flat=buf.flat={im,x:Math.round(m.e),y:Math.round(m.f),a:m.a,d:m.d,left,top}
 }
 c.save();c.resetTransform()
 c.drawImage(flat.im,left-pad+Math.round(m.e)-flat.x,top-pad+Math.round(m.f)-flat.y)
 c.restore()
 const radius=span+270
 for(let a=land.index(x-radius);a<=land.index(x+radius);a++)for(let b=land.index(y-radius);b<=land.index(y+radius);b++){
  const id=land.key(a,b)
  if(!desired.has(id))desired.set(id,{a,b,d:Math.hypot((a+.5)*N-x,(b+.5)*N-y)})
 }
 }
function end(count){
 buffers.length=Math.min(count,buffers.length)
 // Keep the last outdoor view warm when everyone briefly goes indoors.
 if(!desired.size)return
 for(let [k,t] of painted)if(!desired.has(k)){release(t);painted.delete(k)}
 for(const k of dressed.keys())if(!desired.has(k))dressed.delete(k)
 // Prepare one layer per frame ahead of the traveler.
 if(layer)for(const [id,o] of desired)if(!dressed.has(id)){dress(o.a,o.b);break}
 pending=[]
 for(let [id,o] of desired)if(!painted.has(id)&&id!==task)pending.push(id)
 pending.sort((a,b)=>desired.get(a).d-desired.get(b).d)
 advance()
}
function stats(){return {images:painted.size,desired:desired.size,queued:pending.length+(busy?1:0),worker:!!worker,hits,misses,warmed}}
return {reset,begin,draw,end,stats}
})()
