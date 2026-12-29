/* Orthographic world view. Game logic and saves use flat world units throughout. */
const World=(()=>{
'use strict'
const PX=Pixel.PX,A=Math.SQRT1_2,E=Math.sin(38*Math.PI/180),B=A*E,TAU=2*Math.PI,
  {clamp,rnd,d2,nodes,X,Y,tile}=Pine,{sprites:S,icons:I}=Art;
let smoothMode=false,lowCost=false,density=1
function smooth(on){smoothMode=!!on}
const quarry=Pine.sites.find(s=>s.kind==='quarry')
let props=[],prepared=-1
function prepare(g){
 Pine.setWorld(g.worldSeed)
 Pine.land.sync(g)
 if(prepared===g.worldSeed)return
 worldMap=null;roomCache={};props=Art.props()
 Ground.reset(g.worldSeed);prepared=g.worldSeed
}
const U=(x,y)=>(x-y)*A,V=(x,y)=>(x+y)*B
function inverse(u,v){return {x:(u/A+v/B)/2,y:(v/B-u/A)/2}}
function input(x,y){
 let d=inverse(x,y),L=Math.hypot(d.x,d.y)||1,f=Math.min(1,Math.hypot(x,y))/L;
 return {x:d.x*f,y:d.y*f}
}
const field=document.getElementById('field'),ctx=field.getContext('2d',{alpha:false});
const shade=Cast.canvas(1),lamp=shade.getContext('2d')
const random=rnd(343),motes=Array.from({length:520},()=>({x:random()*1900-950,y:random()*1460-730,f:random()*TAU,s:random()}))
let C=ctx,views=[],cams=[],split=false,zoom=0,now=0,recoil={},sparks=[],labels=[],fallen=[],roomCache={},worldMap=null,shake=0;
const zoomIn=[1,1.32,.76]
function cycleZoom(){zoom=(zoom+1)%3;cams=[]}
function rect(x,y,w,h,col){C.fillStyle=col;C.fillRect(x,y,w,h)}
function oval(x,y,w,h,col,edge,width=.5){
 C.beginPath();C.ellipse(x,y,w,h,0,0,TAU)
 if(col){C.fillStyle=col;C.fill()}if(edge){C.strokeStyle=edge;C.lineWidth=width;C.stroke()}
}
function poly(a,col,stroke,lw=.6,open=false){
 C.beginPath();C.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)C.lineTo(a[i],a[i+1]);
 if(!open)C.closePath();if(col){C.fillStyle=col;C.fill()}
 if(stroke){C.strokeStyle=stroke;C.lineWidth=lw;C.stroke()}
}
function line(x,y,u,v,col,w=.7){poly([x,y,u,v],null,col,w,true)}
// World labels stay sharp: they are drawn on a second canvas at full resolution.
const ink=document.getElementById('ink'),pen=ink.getContext('2d')
let inked=false,wrote=false,inkScale=1
function text(t,x,y,col='#fff8d5',sz=5.25,align='center'){
 if(C===ctx){
  const m=ctx.getTransform(),k=inkScale/density
  pen.setTransform(m.a*k,0,0,m.d*k,m.e*k,m.f*k);pen.globalAlpha=ctx.globalAlpha
  pen.font='800 '+sz+'px Nuni,system-ui,sans-serif';pen.textAlign=align;pen.lineWidth=sz*.3;pen.lineJoin='round'
  pen.strokeStyle='#281c21';pen.strokeText(t,x,y);pen.fillStyle=col;pen.fillText(t,x,y);wrote=true
  return
 }
 C.font='bold '+sz+'px system-ui,sans-serif';C.textAlign=align;C.lineWidth=sz*.27;C.lineJoin='round';C.strokeStyle='#281c21e8';C.strokeText(t,x,y);C.fillStyle=col;C.fillText(t,x,y)
}
const glowImages=new Map()
function glow(c,x,y,r,col){
 let stamp=glowImages.get(col)
 if(!stamp){
  stamp=Cast.canvas(128)
  const b=stamp.getContext('2d'),a=b.createRadialGradient(64,64,0,64,64,64)
  a.addColorStop(0,col);a.addColorStop(1,'transparent')
  b.fillStyle=a;b.fillRect(0,0,128,128)
  if(glowImages.size>40)glowImages.clear()
  glowImages.set(col,stamp)
 }
 c.drawImage(stamp,x-r,y-r,2*r,2*r)
}
// Lamp light at its size on this screen, in steps small enough not to show.
const halos=new Map()
function halo(x,y,r,col){
 const px=Math.max(8,Math.round(r*unit/6)*12),id=col+px
 let im=halos.get(id)
 if(!im){
  im=Cast.canvas(px)
  glow(im.getContext('2d'),px/2,px/2,px/2,col)
 }else halos.delete(id)
 halos.set(id,im)
 if(halos.size>48)halos.delete(halos.keys().next().value)
 C.setTransform(1,0,0,1,0,0)
 C.drawImage(im,Math.round(x*unit-px/2)+originX,Math.round(y*unit-px/2)+originY)
 C.setTransform(unit,0,0,unit,originX,originY)
}
function marker(x,y,col='#ffe984'){
 y+=Math.sin(now*3.5)*.87;poly([x-3.4,y-3.4,x+3.4,y-3.4,x,y+.3],col,'#542f23',.76)
}
function shine(x,y,f){
 let d=1.1+1.4*Math.sin(now*3.6+f);if(d<.55)return
 poly([x,y-d*1.7,x+d*.36,y-d*.3,x+d*1.3,y,x+d*.36,y+d*.29,x,y+d*1.7,x-d*.35,y+d*.28,x-d*1.3,y,x-d*.35,y-d*.35],'#fffbe4')
}
function bar(x,y,w,f,col='#fa755b'){
 C.lineCap='round';line(x-w*.5,y,x+w*.5,y,'#281c24',3.2);line(x-w*.5,y,x+w*.5,y,'#753b38',2)
 if(f>0)line(x-w*.5,y,x+w*(clamp(f,0,1)-.5),y,col,1.88)
}
function image(im,x,y,w,h=w*im.height/im.width,anchor=.9,mirror=false){
 if(mirror){C.save();C.translate(x,y);C.scale(-1,1);C.drawImage(im,-w*.5,-h*anchor,w,h);C.restore()}
 else C.drawImage(im,x-w*.5,y-h*anchor,w,h)
}
// Each gate's hinge follows its neighboring fence. Both seats share the same
// opening fraction, even on opposite sides of a split-screen view.
const arcs=[],waves=[]
function gate(u,t,grid,x,y,metal,angle,turn=0){
 const m=Defense.mask(grid,x,y),flip=m?((m&5)&&!(m&10)):turn%2
 if(metal){
  const phase=Math.round(angle*5)
  return drawModel(arch('ironGate'+(phase||''),m?(flip?3:0):turn),u,t)
 }
 C.save();C.translate(u,t);if(flip)C.scale(-1,1)
 const ink='#38232b',warm=metal?'#97a3bf':'#e28d47',side=metal?'#4b5571':'#864726',glint=metal?'#f8e7bb':'#ffcf82'
 function post(x){
  const u=x*A,v=x*B
  poly([u-2.4,v-22,u,v-20.5,u,v+.8,u-2.4,v-.8],warm,ink,.6)
  poly([u,v-20.5,u+2.4,v-22,u+2.4,v-.8,u,v+.8],side,ink,.6)
  poly([u-2.9,v-22,u,v-23.9,u+2.9,v-22,u,v-20.3],glint,ink,.6)
  for(const h of [4,17])line(u-2,v-h-.6,u+1.9,v-h+.15,ink,1.6)
 }
 post(-10.1)
 for(const d of [-1,1]){
  const a=angle*1.15,dx=-d*Math.cos(a),dy=d*Math.sin(a)
  C.save();C.translate(A*d*10,B*d*10);C.transform(A*(dx-dy),B*(dx+dy),0,1,0,0)
  for(let i=0;i<4;i++){
   const y=-18+i*.87
   poly([i*2.44,-1,(i+1)*2.44,-1,(i+1)*2.44,y,i*2.44,y],d<0?warm:side,ink,.55)
   line(i*2.44+.3,y+.42,(i+1)*2.44-.3,y+.42,glint,.61)
  }
  for(let v of [-13,-3]){line(0,v,9.8,v,ink,2.5);line(0,v,9.8,v,metal?'#8697b2':'#efae57',1.3);oval(2,v,.6,.5,'#ffedb5')}
  line(.5,-12,9,-4,ink,1.6);line(.5,-12,9,-4,glint,.8)
  C.restore()
 }
 post(10.1);C.restore()
}
const planks=[]
function pathTile(x,y,stone,turn=0){
 if(stone)return drawModel(arch('pavers',turn),U(x,y),V(x,y)+1)
 const d=turn%2
 if(!planks[d]){
 const previous=C
 planks[d]=Cast.canvas(144,96);C=planks[d].getContext('2d')
 C.setTransform(4,0,0,4,72,48);plane();C.rotate(turn*Math.PI/2)
 rect(-12,-12,24,24,'#4e3a32')
 for(let j=0;j<4;j++){
  const v=j*6-11.7
  rect(-11.8,v,23.6,5.45,['#c17c45','#b66f3a'][j%2])
  rect(-11.8,v,23.6,.66,'#efae64')
  for(let dx of [-10,10])oval(dx,v+2.5,.74,.74,'#66504a')
 }
 C=previous
 }
 C.drawImage(planks[d],U(x,y)-18,V(x,y)-12,36,24)
}
function arc(o){
 const f=(now-o.t)/.23,x=U(o.x,o.y),y=V(o.x,o.y)-27,u=U(o.a,o.b),v=V(o.a,o.b)-15
 C.save();C.globalAlpha=Math.max(0,1-f)
 let points=[x,y]
 for(let j=1;j<8;j++)points.push(x+(u-x)*j/8+Math.sin(j*23+now*91)*3,y+(v-y)*j/8+Math.cos(j*17+now*111)*4)
 points.push(u,v);poly(points,null,'#41dbff',2.3,true);poly(points,null,'#faffff',.82,true)
 C.restore()
}

// Rings that spread over the ground: quakes, blasts, screams and flames.
function wave(e){
 const f=clamp((now-e.t)/e.dur,0,1),u=U(e.x,e.y),t=V(e.x,e.y),r=e.a||110
 C.save();C.globalAlpha=(1-f)*.9
 if(e.k==='flame'){for(let i=0;i<14;i++){const a=i*TAU/14+e.t*3,d=r*(.25+.75*f)*(i%2?.8:1);oval(u+Math.cos(a)*d,t-8+Math.sin(a)*d*E,4.2*(1-f)+1,3.6*(1-f)+1,i%3?'#ff8a30':'#ffd75e')}}
 else if(e.k==='blast'){oval(u,t,r*f,r*f*E,null,'#ffcf6a',3);for(let i=0;i<9;i++){const a=i*TAU/9,d=r*.7*f;oval(u+Math.cos(a)*d,t-10*Math.sin(f*3)+Math.sin(a)*d*E,7*(1-f)+1,6*(1-f)+1,i%2?'#ff7a2e':'#ffe08a')}}
 else{oval(u,t,r*(.3+.7*f),r*(.3+.7*f)*E,null,e.k==='howl'?'#d59bff':'#e8c48a',2.4);oval(u,t,r*(.1+.7*f),r*(.1+.7*f)*E,null,e.k==='howl'?'#b06aea':'#a8764a',1.4)}
 C.restore()
}
function fx(e){
 if(e.k==='eclipse')began=now
 if(e.k==='spark')arcs.push({...e,t:now})
 if(['quake','blast','howl','flame'].includes(e.k))waves.push({...e,t:now,dur:{quake:.42,blast:.4,howl:.7,flame:.32}[e.k]})
 if(e.k==='quake'||e.k==='blast')shake=Math.max(shake,.12)
 if(e.k==='chop'){for(let id in recoil)if(now-recoil[id]>.23)delete recoil[id];recoil[e.b]=now}
 if(e.k==='hurt'&&e.b==='lodge')shake=.14;
 if(e.k==='poof')fallen.push({...e.a,z:e.z,x:e.x,y:e.y,t:now})
 if(['hit','hurt','loot','build','turn'].includes(e.k)&&e.a)labels.push({...e,t:now,dur:e.k==='loot'?1.5:.92});
 if(['hit','hurt','chop','loot','break','build','dash','poof'].includes(e.k)){
  let pal=e.k==='hit'||e.k==='poof'?['#631627','#e35443','#ff966c']:e.k==='chop'?['#683e25','#ad7243','#ffe890']:['#f7b741','#ffdb89','#fff3ac']
  for(let j=0;j<(e.k==='poof'?21:9);j++){
   let a=Math.random()*TAU,r=14+Math.random()*42;
   sparks.push({x:U(e.x,e.y),y:V(e.x,e.y)-9,z:e.z,t:now,d:Math.random()*.33+.2,u:Math.cos(a)*r,v:Math.sin(a)*r-24,col:pal[j%3]})
  }
 }
}
// One art pixel is a whole number of device pixels, close to 264 rows on the
// short side. Drawing this few pixels is cheap on any phone.
 const ROWS=264
 let scaleNow=0
 function size(g,me,lan,dt){
 let w=innerWidth,h=innerHeight,duo=g.p.length===2&&!lan
 const dpr=Math.max(1,devicePixelRatio||1),short=Math.min(w,h)*dpr
 lowCost=smoothMode||g.enemies.length>=26
 const deep=(duo?g.p:[g.p[me]||g.p[0]]).some(p=>p.z)
 let k=Math.max(1,Math.round(short/(deep&&w>=h?ROWS*1.2:ROWS)))
 if(!deep&&zoom===1)k+=Math.max(1,Math.round(k*.32))
 if(!deep&&zoom===2)k=Math.max(1,k-Math.max(1,Math.round(k*.24)))
 const fw=Math.ceil(w*dpr/k),fh=Math.ceil(h*dpr/k)
 if(field.width!==fw||field.height!==fh||scaleNow!==k/dpr){
  scaleNow=k/dpr;field.width=fw;field.height=fh
  field.style.width=fw*scaleNow+'px';field.style.height=fh*scaleNow+'px'
 }
 density=dpr/k;inkScale=Math.min(2,dpr)
 const iw=Math.round(w*inkScale),ih=Math.round(h*inkScale)
 if(ink.width!==iw||ink.height!==ih){ink.width=iw;ink.height=ih;inked=false}
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low'
 const scale=()=>PX/density
 if(!duo)split=false;
 else {
  let [p,q]=g.p,d=scale(w,h,p.z)*Math.max(Math.abs(U(p.x-q.x,p.y-q.y))/(w*.61),Math.abs(V(p.x-q.x,p.y-q.y))/(h*.42))
  if(p.z!==q.z||d>1.1)split=true;else if(d<.78)split=false
 }
 views=[]
 for(let n=0;n<(split?2:1);n++){
  let i=split?n:me,p=g.p[i]||g.p[0],q=duo&&!split?g.p[1]:p,wide=w>=h,ww=w/(split&&wide?2:1),hh=h/(split&&!wide?2:1)
  let scale0=scale(ww,hh,p.z),width=ww/scale0,height=hh/scale0
  let u=U(p.x+q.x,p.y+q.y)/2,v=V(p.x+q.x,p.y+q.y)/2;
  let x=u,y=v-height*.088;
  if(p.z){
   // Follow inside large rooms and settle on the middle of small ones.
   const r=roomEdges(g,p.z),u0=U(r.x0,r.y1),u1=U(r.x1,r.y0),t0=V(r.x0,r.y0)-76,t1=V(r.x1,r.y1)+16
   const fit=(a,lo,hi,size,slack)=>hi-lo+2*slack<=size?(lo+hi)/2:clamp(a,lo-slack+size/2,hi+slack-size/2)
   x=fit(u,u0,u1,width,34);y=fit(v-20,t0,t1,height,42)
  }
  let cam=cams[n]
  if(!cam||cam.z!==p.z||Math.abs(cam.x-x)>width*.7||Math.abs(cam.y-y)>height*.7)cam=cams[n]={x,y,z:p.z}
  // Integrate the moving target over the frame, including missed refreshes.
  let r=10.5*dt,ease=-Math.expm1(-r),follow=r?1-ease/r:0
  let px=cam.tx??x,py=cam.ty??y
  cam.x+=(px-cam.x)*ease+(x-px)*follow;cam.y+=(py-cam.y)*ease+(y-py)*follow;
  cam.tx=x;cam.ty=y
  const l=n&&wide?ww:0,top=n&&!wide?hh:0
  // The figure keeps its place on the pixel grid while the world slides under
  // it in whole pixels, so neither of them trembles.
  const hx=U(p.x,p.y),hy=V(p.x,p.y),L0=Math.round(l*density),T0=Math.round(top*density)
  const shift=shake>0?Math.round(Math.random()*2-1):0
  const px0=L0+Math.round(ww*density*.5)-Math.round(hx*PX)-Math.round((cam.x-hx)*PX)+shift
  const py0=T0+Math.round(hh*density*.5)-Math.round(hy*PX)-Math.round((cam.y-hy)*PX)
  views.push({d:density,i,slot:n,l,t:top,ww,hh,w:width,h:height,s:scale0,px:px0,py:py0,ox:px0/PX-l/scale0,oy:py0/PX-top/scale0,z:p.z,boxes:[]})
 }
}
// Floor rectangle of an interior, including the wall thickness.
function roomEdges(g,z){
 if(Pine.indoor(z)){const {cols,rows}=Pine.cabin.size(Pine.nest(g,z)||g);return {x0:-164,x1:-148+cols*24,y0:-91,y1:-91+rows*24}}
 const S=Delves.S;return {x0:-164*S,x1:164*S,y0:-91*S,y1:101*S}
}
function locate(sx,sy){
 let v=views.find(v=>sx>=v.l&&sy>=v.t&&sx<v.l+v.ww&&sy<v.t+v.hh);if(!v)return null
 let u=(sx-v.l)/v.s-v.ox,t=(sy-v.t)/v.s-v.oy;
 let pos=inverse(u,t)
 return {x:pos.x,y:pos.y,i:v.i}
}
function hit(a,kind){
 let v=views.find(v=>v.i===a.i);if(!v)return null
 let u=U(a.x,a.y),t=V(a.x,a.y)
 for(let j=v.boxes.length-1;j>=0;j--){let b=v.boxes[j];if(b.kind===kind&&Math.abs(u-b.x)<b.w*.48&&t>b.y-b.h&&t<b.y+b.low)return b.obj}
 return null
}
function target(g,a){return g.p[a.i]?.z?null:hit(a,'node')}
function targetResident(g,a){return hit(a,'resident')}
function targetHero(g,a){return hit(a,'hero')}
function targetEnemy(g,a){return hit(a,'foe')}
function door(g,a){return g.p[a.i]?.z?null:hit(a,'door')}
function targetBuilding(g,a){
 if(g.p[a.i]?.z)return null;
 let b=tile(a.x,a.y);return Pine.at(g,b.x,b.y)||hit(a,'built')
}
function front(p){let x=p.vx??0,y=p.vy??1,m=Math.hypot(x,y)||1;return tile(p.x+24*x/m,p.y+24*y/m)}
function plane(){C.transform(A,B,-A,B,0,0)}
function tileBox(x,y,color,stroke='#ffefbd9a',size=11.95){
 const a=2*A*size,u=U(x,y)
 poly([u-a,V(x-size,y+size),u,V(x-size,y-size),u+a,V(x+size,y-size),u,V(x+size,y+size)],color,stroke,.47)
}
function plotCells(q,fill,edge){
 const c=Pine.pad(q)
 for(let dx=-24;dx<=24;dx+=24)for(let dy=-24;dy<=24;dy+=24)tileBox(c.x+dx,c.y+dy,fill,edge)
 const outline=[]
 for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
  const x=c.x+36*a,y=c.y+36*b
  outline.push(U(x,y),V(x,y))
 }
 poly(outline,null,edge,1.4)
}
function floorgrid(g,p,aim,remove,visible){
 if(!p.sel||p.z)return;
 let tent=p.sel===12,rad=tent?206:Pine.radius(g),mid=tent?tile(p.x,p.y):g.base
 const n=Math.ceil(rad/24)
 const u=U(mid.x,mid.y-16),v=V(mid.x,mid.y-16)
 if(!tent){C.setLineDash([3,2]);oval(u,v,rad,rad*E,'#30211e20','#ffe8b1',.63);C.setLineDash([])}
 const cx=Math.round((p.x-mid.x)/24),cy=Math.round((p.y-mid.y)/24),reach=25
 for(let a=Math.max(-n,cx-reach);a<=Math.min(n,cx+reach);a++)for(let b=Math.max(-n,cy-reach);b<=Math.min(n,cy+reach);b++){
  let x=mid.x+a*24,y=mid.y+b*24
  if(!visible(U(x,y),V(x,y),20))continue
  if(Math.hypot(x-(tent?p:mid).x,y-(tent?p:mid).y+(tent?0:16))>rad)continue
  if(p.sel===6&&!tent){if(Pine.at(g,x,y))tileBox(x,y,'#bffce455');continue}
  tileBox(x,y,'#132f1c0b','#fffbd364')
 }
 for(const h of g.walls)if(Town.span(h.s)===3&&Math.abs(h.x-p.x)<680&&Math.abs(h.y-p.y)<680)plotCells({x:h.x,y:h.y+24},h.id===p.movingId?'#fbd87f47':'#78431e27','#ffda7d8e')
 if(g.base.built)plotCells(g.base,'#ddad5020','#f9d57299')
 if(!aim)return
 let {x,y}=aim,s=p.sel,issue=Pine.gridSpot(g,x,y,s,p),ok=!issue
 if(tent||Town.span(s)===3)plotCells(tent?aim:{x,y:y+24},ok?'#41eb8b77':'#fc575784',ok?'#c5ffcc':'#ffc2bd')
 else tileBox(x,y,ok?'#9af8ada6':'#fa514ebf',ok?'#dbffdd':'#481e1c')
 if(s===24){
  oval(U(x,y),V(x,y),145,145*E,'#ffd77d10','#ffec9ca3',.8)
  for(const h of g.walls)if((h.s===11||h.s===25)&&h.hp>0&&Math.hypot(x-h.x,y-h.y)<=145)tileBox(h.x,h.y,'#78f99e77','#aeffca')
 }
 if([3,5,7,15,16,18,35,36,38,39,40].includes(s)){let r=({36:162,38:54,39:235,40:66,35:232,3:134,5:77,7:145,15:60,16:68,18:85})[s];oval(U(x,y),V(x,y),r,r*E,null,'#ffffcfb5',.7)}
}
/* The gun of a sentry turret, modelled in boxes and drawn once for each of 32
   directions. It swings toward its target, kicks back on each shot and sweeps
   slowly from side to side while nothing is near. */
const aims=new Map(),WAYS=32
function turretHead(b,u,t,live){
 const start=b.angle||(b.turn?0:Math.PI/2)
 let a=aims.get(b.id);if(!a)aims.set(b.id,a={at:now,dir:start,mark:start,seen:b.angle,fired:-9})
 if(b.angle!==a.seen||b.shot>0){a.seen=b.angle;if(b.angle)a.mark=b.angle;if(b.shot>0)a.fired=now}
 const idle=now-a.fired>2.5,goal=live&&idle?a.mark+Math.sin(now*.7+b.id)*.75:a.mark
 const dt=clamp(now-a.at,0,.1),gap=Math.atan2(Math.sin(goal-a.dir),Math.cos(goal-a.dir)),most=(idle?1.4:11)*dt;a.at=now
 if(live)a.dir+=clamp(gap,-most,most)
 const k=((Math.round(a.dir/TAU*WAYS)%WAYS)+WAYS)%WAYS,dir=k*TAU/WAYS,cx=Math.cos(dir),sx=Math.sin(dir),twin=!!b.plus
 const m=carve('turret/'+k+(twin?'t':'')+(live?'':'x'),-25,-28,50,46,()=>{
  const G=1.5,W=(p,q)=>[(p*cx-q*sx)*G,(p*sx+q*cx)*G],Y=['#f6cf6a','#dba444','#b57c30'],M=['#c79d90','#9c756b','#765450'],D=['#a08078','#785a55','#57403f']
  const quad=(a,col)=>poly(a.flatMap(([x,y,z])=>[U(x,y),V(x,y)-z*G]),col,'#38232b',.55)
  // [along from, to, side from, to, height from, to, colors]
  const gun=q=>[[5.4,10.6,q-.75,q+.75,2.6,4.2,D],[9.6,11.4,q-1.15,q+1.15,2.1,4.7,M]]
  const parts=[[-5.4,-3,-2.4,1.4,2.4,6.4,Y],[-3,3.2,-2.9,2.9,.4,6,Y],[-1.6,2.6,-1.3,1.3,6,8.7,M],[3.2,5.4,-1.9,1.9,1.4,5,M],...(twin?[...gun(-1.6),...gun(1.6)]:gun(0))]
  oval(0,0,3.6,2.2,'#372a30')
  parts.map(q=>{const [x,y]=W((q[0]+q[1])/2,(q[2]+q[3])/2);return [x+y+(q[4]+q[5])*.35,q]}).sort((x,y)=>x[0]-y[0]).forEach(([,q])=>{
   const [a0,a1,b0,b1,z0,z1,c]=q,P=[W(a0,b0),W(a1,b0),W(a1,b1),W(a0,b1)]
   for(let i=0;i<4;i++){
    const A0=P[i],B0=P[(i+1)%4],nx=B0[1]-A0[1],ny=A0[0]-B0[0]
    if(nx+ny<=.01)continue
    quad([[...A0,z0],[...B0,z0],[...B0,z1],[...A0,z1]],nx>ny?c[1]:c[2])
    // The eye glows while there is power.
    if(q===parts[2]&&i===1){const e=f=>[A0[0]+(B0[0]-A0[0])*f,A0[1]+(B0[1]-A0[1])*f];quad([[...e(.2),z0+.6],[...e(.8),z0+.6],[...e(.8),z1-.5],[...e(.2),z1-.5]],live?'#ffb43a':'#4a3338')}
   }
   quad(P.map(v=>[...v,z1]),c[0])
  })
 })
 const kick=b.shot>0?1.5:0,x=u+.2-U(cx,sx)*kick,y=t-5.6-V(cx,sx)*kick
 drawModel(m,x,y)
 if(b.shot>.05){const f=[x+U(cx,sx)*17,y+V(cx,sx)*17-5];oval(...f,3,2.4,'#ffd75e');oval(...f,1.5,1.2,'#fff6cf')}
}
function fence(x,y,kind,mask,barbs=false){
 drawModel(Defense.frame(Defense.key(kind,mask,barbs)),x,y)
}
// The wall remains opaque when a ranger walks behind it. Reveal only the
// covered portion of that ranger's silhouette, never an entire wall tile.
const cover=Cast.canvas(112),coverCtx=cover.getContext('2d')
function revealRanger(o,walls){
 if(!walls.length)return
 const c=coverCtx,bak=C,ox=originX,oy=originY
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,112,112)
 originX=56-Math.round(o.u*unit);originY=84-Math.round(o.t*unit);C=c
 c.setTransform(unit,0,0,unit,originX,originY);c.globalCompositeOperation='source-over'
 for(let w of walls)drawModel(w.model,w.u,w.t)
 c.globalCompositeOperation='source-in'
 // One flat pass, since every layer would erase the last.
 const s=figure.getContext('2d');s.setTransform(1,0,0,1,0,0);s.clearRect(0,0,112,112);s.setTransform(unit,0,0,unit,56,84)
 Cast.draw(s,o.a,o.ref,now,true)
 c.setTransform(1,0,0,1,0,0);c.drawImage(figure,0,0);c.globalCompositeOperation='source-over'
 C=bak;originX=ox;originY=oy
 C.save();C.setTransform(1,0,0,1,0,0);C.globalAlpha=.5
 C.drawImage(cover,Math.round(o.u*unit)+originX-56,Math.round(o.t*unit)+originY-84);C.restore()
}
const figure=Cast.canvas(112)
// The interior is laid out on the same plane as the overworld. Each wall has its
// own local vertical transform so that beams, windows and tiles share the pitch.
function roomArt(g,z){
 const den=Pine.indoor(z)&&Pine.nest(g,z),level=den?den.base.lvl:0,loft=Pine.floorOf(z)===1
 const look=den?den.home.look||[0,0]:[0,0]
 let key=(Pine.inn(z)?'inn'+den?.s+(loft?'up':''):z)+'-'+level+'-'+look;if(roomCache[key])return roomCache[key];
 const {x0,x1,y0,y1}=roomEdges(g,z),W=x1-x0,H=y1-y0,left0=Math.floor(U(x0,y1))-14,top0=Math.floor(V(x0,y0))-86
 const wide=Math.ceil(U(x1,y0))+14-left0,tall=Math.ceil(V(x1,y1))+24-top0,res=wide>470?3:4
 let r=rnd(52+z),bak=C,pic=Cast.canvas(wide*res,tall*res);C=pic.getContext('2d');C.setTransform(res,0,0,res,-left0*res,-top0*res);C.lineJoin='round';C.lineCap='round';
 const base=Delves.family(z),depth=Delves.depth(z)
 let home=!!den,deep=base>=6&&!home,tone=home?'#ffbd63':Pine.room(z).tone;
 let linecol=home?'#4e2823':deep?'#24202f':'#25343c',wood=home?'#b26436':deep?'#524254':'#516b75',hilite=home?'#fac681':deep?'#aa7688':'#9dacaa',mid=home?'#804022':deep?'#423345':'#384652';
 function panel(x,y,w,h,color,edge=linecol,lw=.75){
  rect(x,y,w,h,color);C.lineWidth=lw;C.strokeStyle=edge;C.strokeRect(x,y,w,h)
  if(h>3){rect(x+.6,y+.48,w-1.2,.62,'#ffffdb60');rect(x+.3,y+h-1.7,w-.6,1.2,'#29102537')}
 }
 // Exposed cutaway masonry at the front
 for(let [x,y,side,width] of [[x0,y1,1,W],[x1,y1,-1,H]]){
  C.save();C.translate(U(x,y),V(x,y));C.transform(A,B*side,0,1,0,0)
  for(let j=0;j<2;j++)for(let i=0;i<width;i+=19)panel(i,j*7,Math.min(19,width-i),7,r()<.5?mid:wood)
  C.restore()
 }
 C.save();plane();
 panel(x0,y0,W,H,wood)
 for(let i=y0;i<y1;i+=12){
   for(let l=x0;l<x1;){
    let w=Math.min(Math.floor(54+r()*46),x1-l)
    let color=home?look[1]?Pine.cabin.looks.floor[look[1]][1][r()*4|0]:(loft?['#b9764a','#c17f51','#bd7848','#c98656']:['#c68452','#cf915d','#cc8850','#d8955e'])[r()*4|0]:deep?['#5c495f','#534259'][r()*2|0]:['#7b8d8c','#768380'][r()*2|0]
    panel(l,i,w,Math.min(12,y1-i),color,mid,.64)
    for(let j=0;j<4&&w>4;j++){
     let x=l+2+r()*(w-4),y=i+1+r()*9;line(x,y,x+r()*(l+w-x),y+r()*.75,r()<.5?'#ffe8af54':'#58252145',.39)
    }
    if(w>5)oval(l+2,i+2,.64,.64,linecol)
    l+=w
   }
 }
 if(!home){
  let root=base===6
  const tint=['','','#dbe8d7','#e8b768','#b8bc78','#7ea5b8'][base]||(root?'#b079de':'#ffa34c')
  const bases=[[],[],['#7baba5','#7ca19e'],['#aa6950','#b4764e'],['#7b7f65','#777962'],['#535c66','#596873']][base]||(root?depth>3?['#4f4a72','#47426a']:['#68537a','#5a5069']:depth>3?['#74403c','#683a38']:['#875547','#795147'])
  const step=deep?24:16
  for(let y=y0,n=0;y<y1;y+=step,n++)for(let x=x0,j=0;x<x1;x+=step,j++){
   const w=Math.min(x1-x,step)
   panel(x,y,w,Math.min(step,y1-y),bases[(n+j)%2],mid,.55)
   if(deep&&r()<.36&&w>12){
    const u=x+step*.37
    poly([u,y,u+4,y+4,u-2,y+8,u+1,y+14],null,'#2c213a80',.65,true)
   }
  }
  for(let sign of [-1,1]){
   const x=sign*(x1-22)
   line(x,y0+21,x,y1-9,tint+'75',2);line(x0+26,sign*78*Delves.S,x1-26,sign*78*Delves.S,tint+'88',1.6)
  }
  if(base===2){
   rect(-5,-25,10,45,'#fffcd4ae');rect(-22,-8,44,11,'#fffcd4af')
  }else if(base===3){
   for(let x of [-83,83])panel(x,y0+6,3,H-18,'#efbb75')
   for(let y=-104;y<105;y+=24)panel(-18,y,36,5,'#e6ab6c')
  }else if(base===4||base===5){
   for(let x of [-57,57])for(let y=y0+12;y<y1-14;y+=11)poly([x,y,x+5,y-4,x+5,y+2,x,y+6],Math.round((y-y0-12)/11)%2?'#e5a951':'#393039')
  }else if(root){
   const radius=Delves.isBoss(z)?74:44
   for(let f of [1,.87,.6])oval(0,0,radius*f,radius*f,f===1?'#2416326e':null,tint+'cc',1)
   for(let j=0;j<12;j++){
    C.save();C.rotate(j*TAU/12)
    poly([-3,radius*.74,0,radius*.61,3,radius*.74,0,radius*.84],j%3===0?'#fbdfff':tint)
    C.restore()
   }
   poly([-11,3,-8,-7,0,8,9,-7,11,3,0,15],null,tint,2,true)
   line(0,-16,0,17,tint,1.4)
   for(let x of [x0+9,x1-14])for(let i=0;i<14;i++){
    poly([x,y0+5,x-10+r()*25,-60+r()*13,x+r()*30-15,-34,x+r()*28-14,12-r()*50],null,r()<.5?'#3b2932':'#805044',r()*3.5+1,true)
   }
  }else{
   for(let y=y0+6;y<y1-6;y+=11){
    panel(-16,y,32,5,'#74402a')
    for(let x of [-10,10])oval(x,y+2,.8,.8,'#432930')
   }
   for(let x of [-10,10])panel(x-1.5,y0,3,H-3,'#c89f87',linecol)
   for(let i=0;i<170;i++){let x=(r()<.5?-1:1)*(x1-40+36*r());oval(x,y0+7+r()*(H-14),.4+2*r(),1.1,r()<.5?'#e5925a':'#332536')}
  }
 }
 if(!loft)for(let j=0;j<5;j++)panel(-22,y1-6+j*5,44,5.5,j%2?wood:hilite)
 C.restore()
 const root0=base===6
 function wall(left){
  let w=left?H:W;
  C.save();C.translate(U(x0,y0),V(x0,y0));C.transform(left?-A:A,B,0,1,0,0)
  panel(0,-72,w,72,home?Pine.cabin.looks.wall[look[0]][1]:deep?(root0?depth>3?'#38315a':'#41344d':depth>3?'#5c342f':'#674333'):['','','#669c9b','#91583c','#59604e','#52626e'][base])
  for(let i=0;i<w;i+=16)line(i,-67,i,-6,home?'#94543570':'#21263362',.53)
  for(let x=0;x<w;x+=21)panel(x,-9,Math.min(w-x,21),10,home?'#cb9268':mid)
  for(let j of [-61,-14])panel(0,j,w,5,wood)
  const posts=Math.max(3,Math.round(w/66))
  for(let x=0;x<=w+.1;x+=w/posts){
   panel(x-3.5,-72,7,73,wood);rect(x-2.5,-70,1.25,68,hilite)
   panel(x-4.4,-13,8.8,3.4,mid)
   if(x>1)poly([x-25,-59,x-18,-59,x-3,-43,x-3,-35],wood,linecol)
   if(x<w-1)poly([x+25,-59,x+18,-59,x+3,-43,x+3,-35],wood,linecol)
  }
  panel(-4,-74,w+8,10,wood);panel(-5,-77,w+10,4,hilite)
  function window(x){
   panel(x-29,-56,58,40,mid)
   let sky=C.createLinearGradient(0,-53,0,-17);sky.addColorStop(0,'#4c91ac');sky.addColorStop(.62,'#9bdbde');sky.addColorStop(1,'#fff6d0');
   panel(x-26,-54,52,36,sky)
   for(let i=0;i<7;i++){
    let u=x-22+i*7,h=r()*16+7;poly([u-4,-19,u,-19-h,u+4,-19],i%2?'#3a7583':'#418f85')
   }
   for(let i of [-17,3,18])line(x+i,-52,x+i-6,-41,'#f5ffffa8',1.5)
   for(let i of [-10,10])panel(x+i-1,-54,2,36,hilite)
   panel(x-27,-36,54,2,hilite);panel(x-31,-19,62,4.5,hilite);
   for(let j of [-1,1]){
    C.save();C.translate(x,0);C.scale(j,1)
    poly([14,-55,31,-58,30,-34,34,-15,24,-14,25,-33,20,-39],'#52765d',linecol)
    line(19,-54,24,-37,'#aec783',1.3);line(26,-29,28,-17,'#aec783',1.4);panel(23,-35,9,3,'#fed078');
    for(let l=0;l<3;l++){line(22+l*4,-54,26+l*1.6,-36,['#395646','#c2c784','#3d624d'][l],.68);line(26+l*2,-31,25+l*3,-16,'#324c36',.58)}
    
    C.restore()
   }
  }
  if(!home&&!deep)for(let k=0;k<posts;k++)if(k%2===(left?1:0)&&k!==Math.floor(posts/2))window((k+.5)*w/posts)
  if(deep){
   const shade=root0?'#dba5fa':'#f5a752'
   for(let x=30;x<w;x+=64){
    panel(x-6,-58,12,37,mid)
    if(!root0){
     panel(x-1.6,-54,3.2,34,'#c77942')
     for(let h of [-51,-29])panel(x-3,h,6,3,'#b99c74')
    }else{
     poly([x,-53,x+4,-43,x,-34,x-4,-43],shade,linecol)
     line(x,-39,x,-27,shade,1.36)
     poly([x,-45,x-15,-71,x-31,-72],null,'#251728',3,true)
     poly([x,-45,x+8,-64,x+28,-71],null,'#755039',2,true)
    }
   }
  }
  if(!left&&!home&&!deep){
   for(let k of [1,2])for(let x of [(k+.5)*w/posts]){
    if(base===4||base===5)continue
    panel(x-19,-48,38,26,mid);panel(x-16,-46,32,22,home?'#f4dbaf':tone)
    if(home){poly([x-15,-25,x-5,-38,x,-33,x+7,-43,x+15,-25],'#628785');poly([x-13,-25,x+1,-35,x+15,-25],'#3e6057');oval(x-9,-39,2.5,2.5,'#ee913d')}
    else if(base===2){rect(x-3,-43,6,17,'#b93b38');rect(x-10,-38,20,6,'#b93b38')}
   }
  }
  C.restore()
 }
 wall(true);wall(false)
 // Low front rail with a wide entrance at the bottom of the rug.
 for(let [x,y,d,w] of loft?[[x0,y1,1,W],[x1,y1,-1,H]]:[[x0,y1,1,-24-x0],[24,y1,1,x1-24],[x1,y1,-1,H]]){
  C.save();C.translate(U(x,y),V(x,y));C.transform(A,B*d,0,1,0,0);
  for(let t=0;t<w;t+=23)panel(t,-7,Math.min(23,w-t),7,home?(r()<.5?'#b28871':'#ab7b65'):mid)
  panel(0,-10,w,4,wood);panel(0,-11,w,1.3,hilite);
  for(let t of [0,w*.5,w-4]){panel(t-2,-15,6,17,wood);panel(t-2.4,-16,6.8,3,hilite)}
  C.restore()
 }
 C=bak;
 if(Object.keys(roomCache).length>=2)roomCache={}
 return roomCache[key]={pic:Pixel.art(pic,0,0,pic.width,pic.height,Math.round(wide*PX),Math.round(tall*PX),{ring:false,edge:60,own:true}),x:left0,y:top0,w:wide,h:tall}
}
// A model view stores the projection of its ground pivot. Even and odd
// tile counts share the same center, so a turn never moves the pivot to a corner.
const modelFrames=new Map()
function modelFrame(key,t,length){
 const id=key+'/'+t+'/'+length,old=modelFrames.get(id)
 if(old)return old
 const m=Models[key], [ax,ay,scale]=m.turns[t],side=length/scale
 const frame={key,t,ax,ay,side,size:m.w}
 modelFrames.set(id,frame);return frame
}
function arch(key,r=0){return modelFrame(key,Pine.turn(r),Models[key].length)}
const landmarks=['hospital','mart','outpost','bunker','crypt','mine']
const homes=['121','120','lodge','hall','keep','citadel']
// Longest side of the tent and cabin. Later tiers carry their size in the art.
const shelterSize=[54,69]
function homeFrame(level,r){
 const key=homes[level]
 return level<2?modelFrame(key,Pine.turn(r),shelterSize[level]):arch(key,r)
}
function campFrame(key,r=0){
 const grand={clinic:['hospital'],gen:['powerhouse'],press:['press',78],derrick:['083',72,3]}[key]
 if(grand){const [id,length,angle=0]=grand;return modelFrame(id,(angle+Pine.turn(r))%4,length||Models[id].length)}
 if(key==='coil'||Models[key]&&Town.catalog.some(t=>t.key===key))return arch(key,r)
 const s=scenery[key];if(!s)return null
 // Restrict the horizontal extent of crafted equipment to one build cell.
 const [id,angle,length]=s,dim=Models[id].dim
 const span=Math.max(dim[0],dim[2])
 return modelFrame(id,(angle+Pine.turn(r))%4,Math.min(length,23.8/span))
}
// Every still object is drawn from a sprite resampled once to its exact size on
// this screen, cropped to its visible pixels. A frame then only copies pixels,
// which matters most in woods where a dozen canopies overlap.
const sprites=new Map(),trims=new WeakMap(),probe=Cast.canvas(64),probeCtx=probe.getContext('2d',{willReadFrequently:true})
let area=0,unit=PX,originX=0,originY=0
function trim(source,slot,sx,sy,sw,sh){
 let all=trims.get(source);if(!all)trims.set(source,all=new Map())
 let box=all.get(slot)
 if(box)return box
 box=[0,0,1,1]
 try{
  probeCtx.clearRect(0,0,64,64);probeCtx.drawImage(source,sx,sy,sw,sh,0,0,64,64)
  const d=probeCtx.getImageData(0,0,64,64).data
  let a=64,b=64,c=-1,e=-1
  for(let y=0;y<64;y++)for(let x=0;x<64;x++)if(d[(y*64+x)*4+3]){if(x<a)a=x;if(x>c)c=x;if(y<b)b=y;if(y>e)e=y}
  if(c>=0)box=[Math.max(0,a-1)/64,Math.max(0,b-1)/64,Math.min(64,c+2)/64,Math.min(64,e+2)/64]
 }catch{}
 all.set(slot,box);return box
}
// Draw part of a source so that its box covers x,y,w,h in world units.
function sprite(source,slot,sx,sy,sw,sh,x,y,w,h,mirror=false){
 const pw=Math.max(1,Math.round(w*unit)),ph=Math.max(1,Math.round(h*unit))
 let sizes=sprites.get(source);if(!sizes)sprites.set(source,sizes=new Map())
 const id=((pw*4096+ph)*2+(mirror?1:0))*512+slot
 let tile=sizes.get(id)
 if(!tile){
  const [a,b,c,e]=trim(source,slot,sx,sy,sw,sh)
  const left=Math.floor(a*pw),up=Math.floor(b*ph),tw=Math.ceil(c*pw)-left,th=Math.ceil(e*ph)-up
  const im=Pixel.art(source,sx+sw*left/pw,sy+sh*up/ph,sw*tw/pw,sh*th/ph,tw,th,{mirror})
  tile={im,dx:(mirror?pw-left-tw:left)-1,dy:up-1,used:0}
  sizes.set(id,tile);area+=im.width*im.height
  if(area>9000000)prune()
 }
 tile.used=now
 const px=Math.round(x*unit)+tile.dx,py=Math.round(y*unit)+tile.dy
 C.setTransform(1,0,0,1,0,0)
 C.drawImage(tile.im,px+originX,py+originY)
 C.setTransform(unit,0,0,unit,originX,originY)
}
function prune(){
 const all=[]
 for(const [source,sizes] of sprites)for(const [id,tile] of sizes)all.push([tile.used,sizes,id,tile,source])
 all.sort((a,b)=>a[0]-b[0])
 for(const [used,sizes,id,tile,source] of all){
  if(area<6000000||used===now)break
  area-=tile.im.width*tile.im.height;sizes.delete(id)
  if(!sizes.size)sprites.delete(source)
 }
}
function drawModel(m,x,y){
 if(m.pic){C.setTransform(1,0,0,1,0,0);C.drawImage(m.pic,Math.round((x+m.l)*unit)+originX-1,Math.round((y+m.t)*unit)+originY-1);C.setTransform(unit,0,0,unit,originX,originY);return}
 if(m.defense)return sprite(Cast.pictures.defenses,m.i,m.sx,m.sy,m.size,m.size,x-m.ax*m.side,y-m.ay*m.side,m.side,m.side)
 const {key,t,ax,ay,side,size}=m
 sprite(Cast.pictures['p'+key],t,0,t*size,size,size,x-side*ax,y-side*ay,side,side)
}
function treeSprite(n){
 const v=(n.v|0)&3
 if(n.biome===4)return n.k==='oak'?'snowoak':(v&1)?'spruce':'snowpine'
 if(n.k==='oak'){
  if(n.biome===5)return v<2?'maple':'honey'
  if(n.biome===6)return 'lilac'
  if(n.biome===2&&v===0)return 'maple'
 }
 return n.k
}
const silhouettes={}
function hitPiece(a){
 const v=views.find(v=>v.i===a.i)
 if(!v)return null
 const u=U(a.x,a.y),t=V(a.x,a.y)
 for(let j=v.boxes.length-1;j>=0;j--){
  const b=v.boxes[j];if(!b.piece)continue
  const f=b.model,x=(u-b.u)/f.side+f.ax,y=(t-b.t)/f.side+f.ay
  if(x<0||x>=1||y<0||y>=1)continue
  const id=f.key+'-'+f.t
  if(!silhouettes[id]){
   const c=Cast.canvas(88),d=c.getContext('2d')
   d.drawImage(Cast.pictures['p'+f.key],0,f.t*f.size,f.size,f.size,0,0,88,88)
   silhouettes[id]=d.getImageData(0,0,88,88).data
  }
  if(silhouettes[id][((x*88|0)+(y*88|0)*88)*4+3]>65)return b.piece
 }
 return null
}
function furnishingFrame(b){
 const def=b.def,m=Models[b.key]
 const fit=Math.min(def.length,(def.w*24-.65)/m.dim[0],(def.h*24-.65)/m.dim[2])
 return modelFrame(b.key,b.t,def.layer==='wall'?def.length:fit)
}
/* Where a placed piece is drawn. Small things stand on a spot of their host, so
   they need no position of their own and move along with it. */
const RISE=Math.cos(38*Math.PI/180)
function fitLength(b){
 const def=b.def,m=Models[b.key]
 return def.layer==='wall'?def.length:Math.min(def.length,(def.w*24-.65)/m.dim[0],(def.h*24-.65)/m.dim[2])
}
function spotAt(host,k){
 const H=Pine.cabin,b=H.box(host),m=Models[host.key],size=fitLength(b),s=H.perch(b,k),wall=b.def.layer==='wall'
 const d=s.along*Math.max(m.dim[0],m.dim[2])*size
 let x=b.x+(s.alongX?d:s.dep),y=b.y+(s.alongX?s.dep:d)
 if(wall){if(b.t===3)y+=4;else x+=4}
 const lift=(wall?H.hang(host):0)+s.high*m.dim[1]*size*RISE
 return {b,x,y,lift,tall:s.tall,wide:s.wide,alongX:s.alongX,u:U(x,y),t:V(x,y)-lift}
}
function standing(g,a,host=Pine.cabin.host(g,a)){
 const H=Pine.cabin,b=H.box(a)
 if(host&&a.on){
  const s=spotAt(host,a.at),m=Models[a.key],size=Math.min(b.def.length,s.tall/m.dim[1],s.wide/Math.max(m.dim[0],m.dim[2]))
  // Books and jars line up with the shelf they stand on.
  return {...s,host,model:modelFrame(a.key,['bookrow','bookrow2','jars'].includes(a.key)?s.alongX?0:3:a.t,size)}
 }
 const lift=b.def.layer==='wall'?H.hang(a):0
 return {b,x:b.x,y:b.y,lift,u:U(b.x,b.y),t:V(b.x,b.y)-lift,model:furnishingFrame(b)}
}
// Free spots on this floor for the piece being placed.
function slots(g,fl,except){
 const H=Pine.cabin,out=[]
 for(const h of g.home.placed){
  const list=H.catalog[h.key].spots
  if(!list||(h.f||0)!==fl||h.id===except)continue
  for(let k=0;k<list.length;k++)if(!H.taken(g,h.id,k,except)){const s=spotAt(h,k);out.push({on:h.id,at:k,x:s.x,y:s.y,u:s.u,t:s.t})}
 }
 return out
}
function nearSlot(list,pos,reach){
 const u=U(pos.x,pos.y),t=V(pos.x,pos.y);let best=null
 for(const o of list){const d=Math.hypot(o.u-u,o.t-6-t);if(d<reach){reach=d;best=o}}
 return best
}
// Turn a point on the screen into a place on the back wall or the left wall.
function wall(pos){
 const H=Pine.cabin,u=U(pos.x,pos.y),t=V(pos.x,pos.y)
 if(u>U(H.left,H.top)){const x=u/A+H.top;return {t:3,along:(x-H.left)/24,lift:(x+H.top)*B-t}}
 const y=H.left-u/A;return {t:2,along:(y-H.top)/24,lift:(H.left+y)*B-t}
}
// The shadow a piece throws on the floor has the shape of its foot: a box for boxy
// furniture, an oval for round things.
const roundFoot=new Set(['025','011','palm','tree','floorlamp','globe','side','catbed','045','telescope','easel','105','053','030','032','094','033','050x','012'])
function contact(b){
 const m=Models[b.key],size=fitLength(b),odd=b.t%2,w=Math.min(b.w*12,m.dim[odd?2:0]*size/2),h=Math.min(b.h*12,m.dim[odd?0:2]*size/2)
 C.save();plane()
 if(roundFoot.has(b.key)){const r=Math.min(w,h)*.8;oval(b.x+2,b.y+.6,r+3,r+2,'#2a120c26');oval(b.x+.8,b.y+.3,r+.6,r+.4,'#2a120c4a')}
 else for(const [grow,dx,col] of [[2.6,2.6,'#2a120c22'],[.7,.9,'#2a120c4d']]){C.beginPath();C.roundRect(b.x-w-grow*.4+dx,b.y-h-grow*.2,2*w+grow,2*h+grow,2.4);C.fillStyle=col;C.fill()}
 C.restore()
}
/* The aquarium is a still picture. The fish, bubbles and light are drawn on its
   front pane every frame. */
const shoal=[['#ff9a3c','#fff1d2',.33,27,0,3],['#ffd84d','#f28f1e',.26,33,2.1,2],['#ff6f91','#ffd1dc',.41,24,4.2,2],['#c9b2ff','#7a5fd0',.3,30,1.1,2],['#7af0c4','#1f9c86',.5,35.5,3.3,1]]
function tank(b,model){
 const s=fitLength(b)/41.6,px=1/unit,snap=v=>Math.round(v*unit)*px
 const at=(a,h)=>b.t===0?[U(b.x+a*s,b.y+9.5*s),V(b.x+a*s,b.y+9.5*s)-h*s*RISE]:[U(b.x+9.5*s,b.y-a*s),V(b.x+9.5*s,b.y-a*s)-h*s*RISE]
 const dot=(u,t,w,h,c)=>rect(snap(u),snap(t),w*px,h*px,c)
 for(let i=0;i<4;i++){const a=-15+i*9.6+Math.sin(now*.6+i*2)*1.6,[u,t]=at(a,37);C.globalAlpha=.16+.1*Math.sin(now*1.3+i);dot(u,t,2,9,'#e9ffff')}
 C.globalAlpha=1
 for(const [col,fin,speed,h,phase,big] of shoal){
  const q=now*speed+phase,a=Math.sin(q)*15,dir=(Math.cos(q)>0?1:-1)*(b.t===0?1:-1),[u,t]=at(a,h+Math.sin(now*1.4+phase*3)*.8),wag=Math.sin(now*9+phase)>0?1:0
  dot(u,t,big+2,big,col);if(big>1)dot(u+px,t+(big-1)*px,big,1,fin)
  dot(u+(dir>0?-1-wag*.01:big+2)*px,t+(wag&&big>1?1:0)*px,1,Math.max(1,big-1),fin);if(big>2)dot(u+(dir>0?-2:big+3)*px,t+(wag?1:0)*px,1,2,fin)
  dot(u+(dir>0?big:1)*px,t,1,1,'#2b1f33')
 }
 for(let i=0;i<6;i++){const f=(now*.32+i/6)%1,[u,t]=at((i%2?-5.4:9)+Math.sin(now*3+i)*.7,21+f*16);dot(u,t,1,1,f>.9?'#ffffff88':'#eaffff')}
}
/* Stairs are built from steps in room coordinates, flush with the back wall, and
   drawn once per kind. Every step sorts on its own, so people pass on both sides. */
const stairArt=new Map()
const STONE={tread:'#c9d0cf',face:'#8b989c',side:'#a3aeb0',dark:'#59656b',edge:'#2b2c36',rail:'#dfe5e2'}
const TIMBER={tread:'#dda066',face:'#9a5a32',side:'#bd7443',dark:'#6d3d26',edge:'#4e2823',rail:'#eab473'}
const CAVE={tread:'#a08474',face:'#69504a',side:'#7f655b',dark:'#40313a',edge:'#2a1f2a',rail:'#c98c50'}
const ROOT={tread:'#8d83a6',face:'#5a5073',side:'#6f658b',dark:'#382f4e',edge:'#241c33',rail:'#b99ad8'}
function carve(id,l,t,w,h,draw){
 let m=stairArt.get(id)
 if(m)return m
 const res=4,big=Cast.canvas(Math.ceil(w*res),Math.ceil(h*res)),bak=C
 C=big.getContext('2d');C.setTransform(res,0,0,res,-l*res,-t*res);C.lineJoin=C.lineCap='round';draw();C=bak
 const pic=Pixel.art(big,0,0,big.width,big.height,Math.round(w*PX),Math.round(h*PX),{ring:false,edge:90,own:true}),side=Math.max(w,h)
 m={pic,l,t,side,ax:Math.max(-l,0)/side,ay:Math.max(-t,0)/side};stairArt.set(id,m);return m
}
const quad=(a,col,edge)=>poly(a.flatMap(([x,y,z])=>[U(x,y),V(x,y)-z]),col,edge,.9)
// A flight that climbs toward the wall behind it. x and y are its back left corner.
function flight(add,x,y,w,d,tone,id,shut){
 const n=7,rise=9,step=d/n
 for(let i=0;i<n;i++){
  const top=(n-i)*rise,a=i*step,b=a+step,k=id+'/'+w+'/'+i+(shut&&i===n-1?'s':'')
  const m=carve(k,-w*A-8,-w*B*.5-top-26,w*A*2+16,w*B+top+40,()=>{
   const X0=-w/2,X1=w/2,Y0=-step/2,Y1=step/2
   quad([[X1,Y0,0],[X1,Y1,0],[X1,Y1,top],[X1,Y0,top]],tone.side,tone.edge)
   quad([[X0,Y1,0],[X1,Y1,0],[X1,Y1,top],[X0,Y1,top]],tone.face,tone.edge)
   quad([[X0,Y0,top],[X1,Y0,top],[X1,Y1,top],[X0,Y1,top]],tone.tread,tone.edge)
   quad([[X0+2,Y1,top-1.6],[X1-2,Y1,top-1.6],[X1-2,Y1,top-3.2],[X0+2,Y1,top-3.2]],tone.dark)
   if(i%2===0)for(const X of [X0+1.5,X1-1.5])line(U(X,0),V(X,0)-top,U(X,0),V(X,0)-top-15,tone.edge,3.2),line(U(X,0),V(X,0)-top,U(X,0),V(X,0)-top-14,tone.side,1.6)
   for(const X of [X0+1.5,X1-1.5]){const s=rise/step,q=[U(X,Y0),V(X,Y0)-top-15-s*step/2,U(X,Y1),V(X,Y1)-top-15+s*step/2];line(...q,tone.edge,3.8);line(q[0],q[1]-.5,q[2],q[3]-.5,tone.rail,2)}
   if(shut&&i===n-1)line(U(X0,Y1),V(X0,Y1)-17,U(X1,Y1),V(X1,Y1)-17,'#4a1f22',4.4),line(U(X0,Y1),V(X0,Y1)-17.5,U(X1,Y1),V(X1,Y1)-17.5,'#d0533f',2.4)
  })
  add('stairs',x+w/2,y+a+step/2,{model:m,order:i*.01})
 }
}
// An opening in the floor, flush with the wall, with steps that lead down into it.
function descent(add,x,y,w,d,tone,id,shut){
 const m=carve(id+'/hole/'+w+'/'+d,-w*A-8,-w*B-30,(w+d)*A+20,(w+d)*B+62,()=>{
  const n=7;quad([[0,0,0],[w,0,0],[w,d,0],[0,d,0]],'#17111c',tone.edge)
  C.save();C.beginPath();for(const [X,Y] of [[0,0],[w,0],[w,d],[0,d]])C.lineTo(U(X,Y),V(X,Y));C.closePath();C.clip()
  // Steps from the bottom up, cut off by the edge of the opening.
  for(let i=n-1;i>=0;i--){const a=d-(i+1)*d/n,b=a+d/n,z=-i*5,f=1-i/n*.85;quad([[2,a,z],[w-2,a,z],[w-2,b,z],[2,b,z]],mixed(tone.tread,f),tone.edge);quad([[2,b,z],[w-2,b,z],[w-2,b,z-4],[2,b,z-4]],mixed(tone.face,f))}
  C.restore()
  quad([[-3,0,0],[0,0,0],[0,d,0],[-3,d,0]],tone.side,tone.edge);quad([[w,0,0],[w+3,0,0],[w+3,d,0],[w,d,0]],tone.side,tone.edge)
 })
 drawModel(m,U(x,y),V(x,y))
 const rail=(ax,ay,bx,by,k)=>{
  const steps=4,dx=(bx-ax)/steps,dy=(by-ay)/steps
  for(let i=0;i<steps;i++){
   const p=carve(id+'/rail/'+k,-Math.abs(U(dx,dy))/2-6,-28,Math.abs(U(dx,dy))+12,42,()=>{
    const a=[U(-dx/2,-dy/2),V(-dx/2,-dy/2)],b=[U(dx/2,dy/2),V(dx/2,dy/2)]
    for(const q of [a,b])line(q[0],q[1],q[0],q[1]-15,tone.edge,3.4),line(q[0],q[1],q[0],q[1]-15,tone.side,1.7)
    line(a[0],a[1]-15,b[0],b[1]-15,k==='rope'?'#4a1f22':tone.edge,4);line(a[0],a[1]-15.5,b[0],b[1]-15.5,k==='rope'?'#d0533f':tone.rail,2.2)
   })
   add('stairs',ax+dx*(i+.5),ay+dy*(i+.5),{model:p})
  }
 }
 rail(x,y+2,x,y+d,'side');rail(x+w,y+2,x+w,y+d,'side')
 if(shut)rail(x,y+d,x+w,y+d,'rope')
}
const mixed=(c,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*f+18*(1-f)).toString(16).padStart(2,'0')).join('')
// A framed door in a wall. `left` puts it in the left wall.
function wallDoor(x,y,left,tone,id,open){
 const m=carve(id+(left?'/L':'/B')+(open?1:0),-34,-84,68,110,()=>{
  C.save();C.transform(left?-A:A,B,0,1,0,0)
  rect(-23,-56,46,58,tone.edge);rect(-21,-54,42,56,tone.side);rect(-20,-53,40,2,tone.rail);rect(-15,-47,30,49,tone.edge)
  if(open){rect(-14,-46,28,48,'#17111c');for(let i=0;i<5;i++)rect(-14+i*1.5,-2-i*5,28-i*3,5,mixed(tone.tread,.95-i*.17)),rect(-14+i*1.5,1.6-i*5,28-i*3,1.4,mixed(tone.dark,.9-i*.15))}
  else{for(let i=0;i<4;i++)rect(-14+i*7,-46,6.3,48,i%2?tone.face:tone.dark);rect(-14,-38,28,4,tone.edge);rect(-14,-12,28,4,tone.edge);oval(9,-24,1.8,1.8,tone.rail)}
  C.restore()
 })
 drawModel(m,U(x,y),V(x,y))
}
function furnishGrid(g,ed){
 const H=Pine.cabin,sel=ed.sel&&!ed.sel.on&&H.catalog[ed.sel.key].layer!=='top'?H.box(ed.sel):null,used=new Set(),{cols,rows}=H.size(g),fl=g.p[ed.i]?.z===Pine.LOFT?1:0,loft=H.hasLoft(g)
 for(let a of g.home.placed)if((a.f||0)===fl&&!a.on&&a.id!==ed.sel?.id&&H.catalog[a.key].layer==='solid')H.tiles(H.box(a),(c,r)=>{used.add(c+99*r)})
 for(let c=0;c<cols;c++)for(let r=0;r<rows;r++){
  if(loft&&c>=H.STAIR.c&&c<H.STAIR.c+H.STAIR.w&&r<H.STAIR.h)continue
  const x=H.left+12+c*24,y=H.top+12+r*24
  const atDoor=H.aisle(c,r,fl,loft)
  tileBox(x,y,atDoor?'#4adad824':used.has(c+99*r)?'#3b1f2625':'#fff1ba0d',atDoor?'#bfffee99':'#ffedc9aa',11.91)
  if(atDoor&&!fl&&c===6&&r>=5){
   const u=U(x,y),t=V(x,y)
   poly([u-4,t-1,u-2,t+2,u+3,t+2],null,'#b6fff5aa',1.35,true)
  }
 }
 if(sel){
  const ok=!ed.issue
  let shade=ok?'#48ee9a85':'#f85557a6',border=ok?'#d6ffcc':'#ffdfd2'
  H.tiles(sel,(c,r)=>{tileBox(H.left+12+c*24,H.top+12+r*24,shade,border)})
  let x=H.left+sel.c*24,y=H.top+sel.r*24,w=sel.w*24,h=sel.h*24
  C.save();plane();C.lineWidth=1.95;C.strokeStyle=ok?'#88ffbc':'#ff5159';C.strokeRect(x+.4,y+.4,w-.8,h-.8);C.restore()
 }
}
const scenery={
 cistern:['025',0,28],derrick:['083',3,40],
 house:['120',0,95],tent:['121',0,73],tower:['123',0,52],rock:['044',0,28],ore:['040',3,28],
 sticks:['102',0,16],pebbles:['044',0,14],stump:['045',0,14],chest:['100',0,17],cache:['100',0,19],logs:['102',0,25],torch:['041',3,41],fire:['043',3,34],
 sign:['073',3,26],mine:['077',3,79],bunker:['075',3,76],clinic:['052',3,32],bush:['101',0,24],
 gen:['054',3,27],crystal:['053',0,32],mill:['051',0,30],turret:['055',3,30],work:['020',3,32],farm:['050',0,25],
 ledge:['080',0,66],hoist:['083',0,46],cart:['081',0,24],bed:['022',0,57]
}
function spriteFor(key,quarry=false,ruin=false){
 if(quarry&&key==='ore')return ['082',0,29]
 if(ruin&&key==='tent')return ['104',0,72]
 return scenery[key]
}
function arrangeView(ed,g){
 const {x,y,w,h}=ed.rect,z=g.p[ed.i]?.z||1,r=roomEdges(g,z)
 const u0=U(r.x0,r.y1),u1=U(r.x1,r.y0),t0=V(r.x0,r.y0)-74,t1=V(r.x1,r.y1)+18
 const s=Math.min(w/(u1-u0+16),h/(t1-t0+8))
 // Frame the whole floor on the same pixel grid, as large as fits.
 const dpr=Math.max(1,devicePixelRatio||1),k=Math.max(1,Math.floor(s*dpr/PX)),fw=Math.ceil(innerWidth*dpr/k),fh=Math.ceil(innerHeight*dpr/k)
 if(field.width!==fw||field.height!==fh||scaleNow!==k/dpr){scaleNow=k/dpr;field.width=fw;field.height=fh;field.style.width=fw*scaleNow+'px';field.style.height=fh*scaleNow+'px'}
 density=dpr/k
 const ss=PX/density,px=Math.round((x+w*.5)*density-(u0+u1)/2*PX),py=Math.round((y+h*.5)*density-(t0+t1)/2*PX)
 views=[{d:density,i:ed.i,l:0,t:0,ww:innerWidth,hh:innerHeight,w:innerWidth/ss,h:innerHeight/ss,s:ss,px,py,ox:px/PX,oy:py/PX,z,boxes:[]}]
 split=false
}

const poolShade=Cast.canvas(144,66)
{
 const b=poolShade.getContext('2d')
 b.beginPath();b.ellipse(78,34,65,24,0,0,6.2832);b.fillStyle='#43261952';b.fill()
 b.beginPath();b.ellipse(71,32,43,16,0,0,6.2832);b.fillStyle='#2a161838';b.fill()
}
function shadow(u,v,r){
 C.drawImage(poolShade,u-r*1.09,v-r*.495,2.21*r,1.015*r)
}
// The contact shadow under a tree. These are painted into the ground raster.
const canopyShadow=Cast.canvas(164,102)
{
 const d=canopyShadow.getContext('2d')
 d.translate(82,58);d.scale(2,2)
 d.beginPath();d.ellipse(6,-5,32.2,17,0,0,TAU);d.fillStyle='#24432b30';d.fill()
 const r=70*.41
 d.drawImage(poolShade,-r*1.09,-r*.495,2.21*r,1.015*r)
}
const isTree=n=>n.k==='pine'||n.k==='oak',grow=n=>1+(n.v%4-1)*.083
// A felled or regrown tree changes its chunk's value, which repaints that
// chunk's shadows only.
function felled(g,chunk){
 let sum=0
 for(const n of chunk.items)if(g.taken[n.id]&&isTree(n))sum=(sum+Math.imul(n.x*31+n.y|0,2654435761))|0
 return sum
}
const groundShadows=new Map(),SPILL=48
function groundShadow(k){
 const f=dims[k.k][0]*grow(k)/140,id=Math.round(f*1000)
 let im=groundShadows.get(id)
 if(!im){
  im=Cast.canvas(2*SPILL)
  const c=im.getContext('2d')
  c.translate(SPILL,SPILL);c.transform(.5/A,-.5/A,.5/B,.5/B,0,0)
  c.imageSmoothingQuality='high'
  c.drawImage(canopyShadow,-82*f,-58*f,164*f,102*f)
  groundShadows.set(id,im)
 }
 return im
}
let shaded=null
const shadowLayer={
 margin:SPILL,
 version:chunk=>felled(shaded,chunk),
 paint(c,chunk,left,top){
  for(const n of chunk.items)if(isTree(n)&&!shaded.taken[n.id])c.drawImage(groundShadow(n),Math.round(n.x-left)-SPILL,Math.round(n.y-top)-SPILL)
 }
}
const dims={sticks:[20,14,.86],pebbles:[17,13,.8],press:[39,39,.82],coil:[45,45,.84],pine:[67,91,.958],oak:[74,75,.956],bush:[28,22,.86],rock:[34,23,.8],ore:[34,29,.82],coal:[33,28,.82],clay:[33,22,.8],flax:[27,24,.86],stump:[16,12,.83],chest:[24,22,.8],cache:[29,27,.82],logs:[34,23,.82],torch:[21,40,.95],sign:[18,26,.92],fire:[38,40,.8],
 ledge:[79,47,.85],cart:[28,29,.86],hoist:[50,52,.86],house:[118,102,.76],tent:[92,72,.77],bunker:[94,78,.77],mine:[91,81,.77],clinic:[37,37,.79],tower:[34,54,.85],gen:[29,29,.83],turret:[29,31,.84],work:[35,31,.8],mill:[34,31,.81],crystal:[21,33,.9],spikes:[32,21,.5],farm:[33,25,.63],bed:[72,68,.66],hearth:[46,56,.79],tank:[34,48,.82],exit:[12,10,.5],fence:[32,21,.92]}
function wildlife(clock,extra,place){
 const critters=[]
 for(let [id,x,y,span,offset] of [[20,21,61,12,0],[21,96,-55,26,3],[22,-176,-15,17,2],[23,9,129,18,5],[20,-426,-151,30,2],[21,-372,276,30,1],[22,352,234,26,0],[23,502,-264,31,6],...extra]){
  let t=clock*.43+offset,f=Math.floor(t/3),r=t%3,u=3*f+Math.min(r,1.5)*2;
  u=3*f+(r>1.5?3:1.5*(1-Math.cos(Math.PI*r/1.5)));
  if(place)[x,y]=place(x,y,span)
  critters.push({x:x+Math.sin(u)*span,y:y+Math.cos(u)*span*.66,id,vx:Math.cos(u),vy:-Math.sin(u)*.66,moving:r<1.5,step:u*span*.3})
 }
 return critters
}
// An animal whose patch of ground has been built on moves to the nearest free patch,
// so it never stands in or on a building.
const homes_=new Map();let homesKey=''
function roaming(g,clock,extra){
 let sum=g.worldSeed+':'+(g.base.built?g.base.x+','+g.base.y:'');for(const b of g.walls)sum+='|'+b.id+','+b.x+','+b.y
 if(sum!==homesKey){homesKey=sum;homes_.clear()}
 return wildlife(clock,extra,(x,y,span)=>{
  const key=x+','+y;let q=homes_.get(key);if(q)return q
  const clash=(x,y)=>g.walls.some(b=>b.s!==19&&Math.abs(b.x-x)<span+Town.span(b.s)*12+9&&Math.abs(b.y-y)<span*.7+Town.span(b.s)*12+9)||[...(g.base.built?[g.base]:[]),...Pine.places].some(b=>Math.abs(b.x-x)<span+47&&Math.abs(b.y-24-y)<span*.7+47)
  q=[x,y]
  if(clash(x,y))find:for(let r=1;r<34;r++)for(let i=0;i<8*r;i++){
   const s=i%(2*r)-r,e=i/(2*r)|0,[a,b]=[[s,-r],[r,s],[-s,r],[-r,-s]][e],u=x+a*24,v=y+b*24
   if(!clash(u,v)&&Pine.land.shore(u,v)>span+10){q=[u,v];break find}
  }
  homes_.set(key,q);return q
 })
}
// Draw features that share world coordinates with room colliders and triggers.
function expedition(g,z,p,add,light,top){
 const state=g.rooms[z],plan=state.plan,done=state.looted,locked=g.enemies.some(e=>e.z===z&&e.hp>0)
 const S=Delves.S,base=Delves.family(z),depth=Delves.depth(z),seal=Delves.isSeal(z),boss=Delves.isBoss(z),vault=Delves.isVault(z)
 // Decor below is laid out on the small plan. Live objects use real positions.
 const U=(x,y)=>S*(x-y)*A,V=(x,y)=>S*(x+y)*B,rU=(x,y)=>(x-y)*A,rV=(x,y)=>(x+y)*B
 const crypt=base===6,accent=Pine.room(z).tone
 const label=(x,y,title,color='#ffe7ae',lift=25)=>top.push([title,U(x,y),V(x,y)-lift,color,5.9])
 const prop=(key,turn,size,x,y,k='decor')=>add(k,x*S,y*S,{model:modelFrame(key,turn,size)})
 const real=(key,turn,size,x,y,k='decor')=>add(k,x,y,{model:modelFrame(key,turn,size)})
 const lamp=(x,y)=>{prop('105',0,17,x,y);light(U(x,y),V(x,y)-9,41,accent)}
 const tone=base===6?ROOT:base===7?CAVE:STONE,edges=roomEdges(g,z)
 // The way on: stairs against the back wall that climb or lead below.
 if(Delves.hasStairs(z)){
  const q=Delves.STAIR,open=done&&(!seal||state.seals===3),x=q.x-q.w+2,w=q.w*2-4,d=q.y+q.h-edges.y0,[nx,ny]=Delves.spots.next
  ;(Delves.climbs(z)?flight:descent)(add,x,edges.y0+1,w,d-1,tone,'way'+base,!open)
  const name=open?Delves.isBoss(Delves.next(z))?'Boss':base<6?'Next floor':'Descend':'Locked',col=open?accent:'#dccbb5'
  top.push([name,rU(q.x,edges.y0),rV(q.x,edges.y0)-(Delves.climbs(z)?92:30),col,5.9])
  if(open){light(rU(nx,ny),rV(nx,ny)-14,42,accent);marker(rU(nx,ny),rV(nx,ny)-9,accent)}
 }
 if(seal){const x=Delves.spots.vault[0];wallDoor(x,edges.y0,false,tone,'vault'+base,done);top.push(['Vault',rU(x,edges.y0),rV(x,edges.y0)-60,done?'#ffda73':'#b89f9d',5.9]);if(done){light(rU(x,edges.y0),rV(x,edges.y0)-18,40,'#ffda73');marker(rU(x,edges.y0+24),rV(x,edges.y0+24)-6,'#ffda73')}}
 if(depth>1){const y=Delves.spots.back[1];wallDoor(edges.x0,y,true,tone,'back'+base,true);top.push(['Back',rU(edges.x0,y),rV(edges.x0,y)-60,'#bbecff',5.9]);light(rU(edges.x0,y),rV(edges.x0,y)-18,32,'#9fdcff')}
 function danger(x,y,r,t,active,col){
  C.save();plane()
  oval(x,y,r,r,active?'#ff663bb5':t>.01?col+'52':'#190e172d',active?'#fff7ba':t>.01?'#ffb158':'#ac7f68',1)
  if(t>0)oval(x,y,r*(.12+.86*t),r*(.12+.86*t),active?'#ffde7f90':null,active?'#fff3ac':'#ff6551',2)
  if(r<22&&active)for(let i=-1;i<=1;i++){
   let u=x+i*5;line(u,y-8,u,y+8,t>.01?'#ff8b34':'#6d5761',2.3)
  }
  C.restore()
  if(active)light(rU(x,y),rV(x,y),45,'#ff822e')
 }
 for(let h of plan.hazards){
  const t=Delves.phase(g,h)
  drawModel(modelFrame('vent',0,h.r*1.94),rU(h.x,h.y),rV(h.x,h.y)+1.5)
  danger(h.x,h.y,h.r,clamp((t-2.3)/1.08,0,1),t>3.38,'#fa6441')
  if(t>3.38)for(let i=0;i<6;i++){
   const u=rU(h.x,h.y)+Math.sin(i*3.6)*7,v=rV(h.x,h.y)-((i/6+t*2)%1)*16
   oval(u,v,.85,2,'#ffd883')
  }
 }
 for(let b of g.enemies)if(b.z===z&&b.mark)danger(b.mark.x,b.mark.y,32,1-b.smash/.96,b.smash<.12,'#ff3425')
 for(let b of plan.blocks){
  if(b.stairs)continue
  const x=b.x,y=b.y
  C.save();plane()
  oval(x,y,b.w+1,b.h+1,'#1a0c2059')
  C.restore()
  if(base<6)real(['','','022','023','020','054'][base],b.turn,42,x,y)
  else if(crypt){
   real('114',b.turn,42,x,y)
   real('011',1,17,x+(b.turn?0:10),y+(b.turn?10:0))
  }else{
   real('080',b.turn,42,x,y);real('082',1,19,x+(b.turn?0:7),y+(b.turn?7:0))
  }
 }
 // Different silhouettes against the back walls make the rooms identifiable
 // even before the location banner appears.
 if(base<6){
  const set=[null,null,['052','025','092','094'],['023','050','035','050'],['020','055','035','090'],['054','054','035','032']][base]
  prop(set[0],0,43,-130,-58);prop(set[1],1,37,72,-64)
  prop(set[0],1,40,-148,-12);prop(set[1],3,36,146,18);prop(set[3],0,24,-60,-70);prop('102',0,20,146,58);prop(depth%2?'035':'023',depth%2?1:3,32,24,-76)
  prop(set[3],0,21,139,29)
  prop('093',3,31,-154,-14)
  if(z<6&&!state.searched){
   prop(set[2],0,25,-122,35)
   shine(U(-122,35),V(-122,35)-13,2)
   label(-122,35,['','','Medicine','Supplies','Armoury','Battery'][z],'#8cffe1',21)
  }
  if(base===3)prop('101',1,24,-80,-72)
  if(base===4)prop('090',2,24,65,-76)
  if(base===5)prop('013',3,26,65,-71)
  lamp(142,74);lamp(-90,-74);lamp(-148,30)
 }else{
  for(const x of [-149,149]){
   lamp(x,-14);lamp(x,-70)
   if(crypt){prop('053',0,boss?40:24,x,61);light(U(x,61),V(x,61)-9,38,accent)}
   else prop('102',0,21,x,58)
  }
  if(!seal&&!vault&&!boss){
   prop(crypt?'053':'083',3,47,-127,-56)
   prop(crypt?'011':'081',3,30,-87,63)
  }else if(seal){
   for(const [j,[sx,sy]] of Delves.sigils.entries()){
    const x=sx/S,y=sy/S
    const on=state.seals&(1<<j),u=U(x,y),v=V(x,y)
    C.save();plane();oval(sx,sy,14,14,on?accent+'60':'#472831b4',on?accent:'#eeaf50',1.1);C.restore()
    if(crypt)prop('rune',0,25,x,y)
    else prop('valve',0,23,x,y)
    if(on)light(u,v-11,45,accent);else{marker(u,v-21);shine(u+6,v-13,x)}
    label(x,y,on?'Active':crypt?'Rune':'Valve',on?'#82f9bf':'#ffe9a9',31)
   }
  }else if(vault){
   for(let x of [-121,-64,66,125])for(let d of [-9,9])prop(Math.abs(x)<100?'100':'035',d<0?3:2,24,x+d,-62)
  }else for(let x of [-126,126]){
   prop(crypt?'053':'083',x<0?3:0,41,x,-64)
   light(U(x,-64),V(x,-64)-17,43,accent)
  }
 }
 if(!done){
  add('cache',0,-59*S,{title:locked?'Locked':boss?'Claim relic':'Collect',mult:1.16})
  if(boss&&!locked)add('relic',0,-59*S,{model:arch(crypt?'charm':'core',crypt?3:0),lift:24+Math.sin(now*2)*1.8,order:1})
  if(!locked){light(U(0,-59),V(0,-59)-10,42,'#ffd461');marker(U(0,-59),V(0,-59)-23)}
 }else if(boss)label(0,-59,'Relic claimed','#94ffc9',11)
}

const shades=[]
/* Each biome has something in the air: snow, falling leaves, petals, dust or seeds.
   Pieces drift in the world, so they stay put while the camera moves. */
const air={
 1:{n:22,fall:5,side:11,col:['#fff8d8','#fff3b0'],size:1,shade:'#6f8a3a'},
 2:{n:26,fall:3,side:26,col:['#e8b27a','#f3cf9b'],size:1,shade:'#7a4a2a'},
 3:{n:22,fall:4,side:5,col:['#d9ffb0','#b8f08c'],size:1,shade:'#2f5a34'},
 4:{n:120,fall:26,side:9,col:['#ffffff','#eaf7ff','#ffffff'],size:2,shade:'#4d7da3'},
 5:{n:34,fall:17,side:13,col:['#f0912f','#e2632c','#f7c04a'],size:3,shade:'#5a2114'},
 6:{n:30,fall:12,side:12,col:['#e3b8ff','#f6d3ff','#ffe3ff'],size:2,shade:'#5b3a86'}
}
let airType=0,airLevel=0,airAt=0
function weather(v,p,w,h,ox,oy){
 const type=Pine.land.habitatAt(p.x,p.y).type,step=Math.min(.5,Math.max(0,now-airAt));airAt=now
 if(type!==airType){airLevel-=step*.7;if(airLevel<=0){airType=type;airLevel=0}}else airLevel=Math.min(1,airLevel+step*.5)
 const a=air[airType]
 if(!a||airLevel<=0)return
 const px=1/unit,W=w+40,H=h+40,n=Math.round(1.7*a.n*(lowCost?.5:1)*airLevel),wrap=(x,m)=>((x%m)+m)%m
 for(let i=0;i<n;i++){
  const s=.7+(i*7%10)/16,sway=Math.sin(now*(.8+s*.6)+i*2.1)*5
  const x=Math.round((wrap(i*97.3+now*a.side*s+sway+ox,W)-ox-20)*unit)*px,y=Math.round((wrap(i*61.7+now*a.fall*s+oy,H)-oy-20)*unit)*px
  const near=i%3===0,q=(a.size+(near?1:0))*px,flat=airType>4&&Math.sin(now*4+i)>0?px:q
  // A darker pixel below keeps snow readable on snow and leaves on leaves.
  C.globalAlpha=.4;rect(x+px*.5,y+px,q,flat,a.shade)
  C.globalAlpha=near?1:.85;rect(x,y,q,flat,a.col[i%a.col.length])
 }
 C.globalAlpha=1
}
// The black sun: its ring hangs over the camp for a moment and glows at the edge of the screen.
let veil=0,frame=0,began=-99
function corona(v,k){
 const W=v.w,H=v.h,x=W/2-v.ox,y=H*.27-v.oy,age=now-began,show=age<3.4?Math.min(1,age*1.6)*Math.min(1,(3.4-age)*1.1)*.9:0
 C.save();C.globalCompositeOperation='lighter'
 const g=C.createLinearGradient(0,-v.oy,0,H*.34-v.oy);g.addColorStop(0,'rgba(255,140,50,'+(.2*k).toFixed(3)+')');g.addColorStop(1,'rgba(255,120,40,0)');C.fillStyle=g;C.fillRect(-v.ox,-v.oy,W,H*.34)
 C.globalAlpha=show
 if(show){
  const r=Math.min(W,H)*.095;glow(C,x,y,r*3.1,'#ff8c32')
  for(let i=0;i<22;i++){const a=i*TAU/22+now*.12,l=r*(1.28+.3*Math.sin(i*5+now*2.4));poly([x+Math.cos(a-.07)*r,y+Math.sin(a-.07)*r,x+Math.cos(a)*l,y+Math.sin(a)*l,x+Math.cos(a+.07)*r,y+Math.sin(a+.07)*r],'#ffb45e88')}
  C.globalCompositeOperation='source-over';oval(x,y,r*1.07,r*1.07,'#fff0c0');oval(x,y,r,r,'#0b0610');oval(x+r*.74,y-r*.68,r*.13,r*.13,'#ffffff')
 }
 C.restore()
}
function vignette(v){
 const W=Math.ceil(v.ww*density),H=Math.ceil(v.hh*density)
 let im=shades[v.slot||0]
 if(!im||im.width!==W||im.height!==H){
  im=shades[v.slot||0]=Cast.canvas(W,H)
  const c=im.getContext('2d'),grad=c.createRadialGradient(W*.5,H*.45,Math.min(W,H)*.21,W*.5,H*.5,Math.hypot(W,H)*.54)
  grad.addColorStop(0,'#12271c00');grad.addColorStop(.67,'#1523230b');grad.addColorStop(1,'#14232165')
  c.fillStyle=grad;c.fillRect(0,0,W,H)
 }
 C.setTransform(1,0,0,1,0,0);C.drawImage(im,Math.round(v.l*density),Math.round(v.t*density));C.setTransform(unit,0,0,unit,originX,originY)
}
function paint(g,v,at,remove,way,flash){
 const grid=way.grid
 let ed=way.ed, {w,h,ox,oy,i}=v,p=g.p[i]||g.p[0],z=p.z,objects=[],lights=[],top=[],rings=[]
 unit=PX;originX=v.px;originY=v.py
 const visible=(x,y,m=35)=>x+ox>-m&&y+oy>-m&&x+ox<w+m&&y+oy<h+m
 C.save();C.setTransform(density,0,0,density,0,0);C.beginPath();C.rect(v.l,v.t,v.ww+4,v.hh+4);C.clip();C.setTransform(unit,0,0,unit,originX,originY)
 C.lineJoin=C.lineCap='round'
 rect(-ox-2,-oy-2,w+6,h+6,z?'#162736':'#35543c')
 const add=(k,x,y,a={})=>{
  let u=U(x,y),t=V(x,y);if(!visible(u,t,a.ridge?195:135))return
  let [width,height,anchor]=dims[k]||[33,32,.84],mult=a.mult||1;
  let ob={k,x,y,u,t,w:width*mult,h:height*mult,anchor,...a,order:t+(a.order||0)}
  let model=a.model,src=spriteFor(k,!!a.node?.quarry,!!a.ruin)
  if(!model&&src){
   let turn=src[1]
   if(k==='rock'&&a.node)turn=a.node.v%2?3:0
   model=modelFrame(src[0],turn,src[2]*mult)
  }
  if(model){
   ob.model=model;ob.anchor=model.ay;ob.w=ob.h=model.side
   if(a.lift)ob.t-=a.lift
  }
  // Cull at actual sprite bounds before sorting and checking occlusion.
  // Leave extra space for the ground shadow, lights and floating text.
  const pad=ob.a?22:ob.built||ob.door||k==='torch'||k==='fire'?63:8
  const dx=ob.w*(ob.model?Math.max(ob.model.ax,1-ob.model.ax):.56)+pad
  if(u+ox < -dx||u+ox>w+dx||ob.t+oy+ob.h*(1-ob.anchor)<-pad||ob.t+oy-ob.h*ob.anchor>h+pad)return
  objects.push(ob);return ob
 }
 function actor(q,k,i){
  if(!visible(U(q.x,q.y),V(q.x,q.y),q.boss?95:69))return
  let a=k==='hero'?Cast.player(q):k==='foe'?Cast.enemy(q):Cast.who(q)
  let size=a.height
  const o=add(k,q.x,q.y,{ref:q,a,i,w:size*.68,h:size,anchor:.91,order:k==='hero'?2:q.guard?3:0})
  if(o&&q.guard)o.t-=20.5
 }
 function light(x,y,r,col='#ffad39'){if(visible(x,y,r))lights.push({x,y,r,col})}
 let night=z?Pine.indoor(z)?g.night?.34:.1:Delves.family(z)>=6?.62:.34:g.night?1:clamp((g.clock/Pine.DAY-.76)/.24,0,1);
 if(!z&&!g.night&&g.day>1&&g.clock<4)night=1-g.clock/4
 const gone=Pine.dark(g);veil+=((gone?1:0)-veil)*Math.min(1,frame*1.4);if(!z&&!g.night&&veil>.01)night=Math.max(night,veil*1.06)
 if(!z){
  C.save();plane();
  const centre=inverse(w*.5-ox,h*.5-oy),span=.25*(w/A+h/B)+3
  const chunks=Pine.land.around(centre.x,centre.y,span+184)
  shaded=g
  Ground.draw(C,v.slot,centre,span,v,chunks.reduce((sum,c)=>(Math.imul(sum,31)+felled(g,c))|0,0),shadowLayer);C.restore()
  // Moving flow lines, gently closing ripples and glints, anchored in world space.
  C.save()
  for(const chunk of chunks)for(const a of chunk.ripples){
   let u=U(a.x,a.y),t=V(a.x,a.y)
   if(!visible(u,t,14)||(lowCost&&a.seed%3===0))continue
   const phi=now*(a.lake?.58:.95)+a.seed,life=phi%1,delta=(life-.5)*11,fade=Math.sin(life*Math.PI)
   u+=(a.vertical?-1:1)*delta;t+=delta*.48
   C.globalAlpha=fade*(.45+.15*Math.sin(phi))
   if(a.seed%7===0){
    C.beginPath();C.ellipse(u,t,2+life*6,.65+life*2.2,0,.08,2.91)
    C.strokeStyle='#d2fffd';C.lineWidth=.61;C.stroke()
   }else{
    const q=a.lake?0:a.vertical?-.65:.65,d=2+(a.seed%4)*.72
    line(u-d,t-d*q,u+d,t+d*q,'#c1ffff',.53)
    line(u-d+2,t+1.8-d*q,u+d+1,t+1.8+d*q,'#096c9277',.68)
   }
   if(a.seed%11===1)oval(u,t,1.27,.72,'#ffffff')
  }
  C.restore()
  for(let {i:riverIndex,b:crossings} of Pine.land.rivers(centre.x,centre.y,span+76)){
   for(let br of crossings){
    const x=Pine.land.stream(riverIndex,br)
    if(visible(U(x,br),V(x,br),98))drawModel(arch('bridge'),U(x,br),V(x,br)+3)
    for(let d of [-1,1])for(let f of [-1,1])add('torch',x+44*d,br+15.4*f,{mult:.66,lift:6,order:6})
   }
  }
  for(const b of g.walls)if(b.s===19&&visible(U(b.x,b.y),V(b.x,b.y)))pathTile(b.x,b.y,b.plus,b.turn)
  let site=g.base.built?g.base:null
  for(const chunk of chunks)for(let n of chunk.items){
   let {k,x,y}=n
   if(!visible(U(x,y),V(x,y),110))continue;
   
   if(g.taken[n.id]){
    if(g.taken[n.id]!==-1&&(k==='pine'||k==='oak')&&(!site||d2(n,site)>65)&&!Pine.closeBuildings(g,n.x,n.y).some(o=>Town.span(o.s)===3?Town.covers(o,n.x,n.y):d2(o,n)<15))add('stump',x,y)
    continue
   }
   add(k,x,y,{node:n,mult:grow(n),mirror:n.v%2===1})
  }
  // Rocks sit at independent positions along the back of the
  // plot. They sort with walkers, trees and the mine entrance.
  for(const m of Pine.land.nearbyRidges(centre.x,centre.y,span+190)){
   if(!visible(U(m.x,m.y),V(m.x,m.y),235))continue
   const quarry=m.kind==='quarry',f=m.h&1?1:-1
   const scale=Math.min(1,m.radius/100),snow=m.snow,back=quarry?-19:0
   // The loose skirt extends in front of the cliff. Sort the entire
   // formation at its walkable edge so it never buries nearby boots.
   const ridgeOrder=quarry?0:-13*scale
   function rock(k,side,depth,w,height,mirror=false){
    const x=m.x+A*(side*f+depth+back)*scale,y=m.y+A*(depth+back-side*f)*scale
    add(k,x,y,{ridge:true,order:ridgeOrder,w:w*scale,h:height*scale,anchor:.83,mirror:mirror!==(f===1)})
   }
   rock(snow?'snowpeak':'peak',-8,-43,137,(quarry?99:113)+(m.h>>4&15))
   rock(snow?'quartz':'step',quarry?-59:-51,quarry?-20:-14,81,62,true)
   rock(snow?'snowpeak':'crag',quarry?57:50,quarry?-23:-16,86,80+(m.h>>8&7),true)
   if(quarry){
    rock(snow?'quartz':'scree',49,15,51,snow?30:18)
    rock('scree',-52,14,54,22,true)
   }else{
    // Carry a continuous shelf behind the door. Its upper edge overlaps
    // both cliff faces. The two smaller stones join the jambs to the slope.
    rock(snow?'quartz':'step',0,1,108,49,true)
    rock('scree',-35,4,65,30,true)
    rock('scree',33,4,64,28)
    const toe=(u,t,w,h,mirror)=>add('scree',m.x+A*(u+t)*scale,m.y+A*(t-u)*scale,
      {ridge:true,order:ridgeOrder,w:w*scale,h:h*scale,anchor:.8,mirror})
    toe(-41,13,43,23,true)
    toe(41,15,49,25,false)
   }
   if(!quarry){
    // Every tie shares the straight projected axis of the entrance.
    const tip=m.radius-8,point=(x,y)=>[U(m.x+x,m.y+y),V(m.x+x,m.y+y)]
    for(let d=25;d<tip;d+=6){
     const a=point(-9,d),b=point(9,d)
     line(...a,...b,'#452e25',3.7)
     line(a[0],a[1]-.5,b[0],b[1]-.5,'#aa6935',2.2)
     line(a[0],a[1]-1,b[0],b[1]-1,'#e1ab60',.6)
    }
    for(const x of [-6,6]){
     const rail=[]
     for(let d=23;d<tip+2;d+=2)rail.push(...point(x,d))
     poly(rail,null,'#3b2e2f',2.6,true)
     poly(rail.map((v,i)=>i%2?v-.55:v),null,'#b3b0a1',1.31,true)
    }
   }
  }
  for(const chunk of chunks)for(const s of chunk.stops){
   if(!visible(U(s.x,s.y),V(s.x,s.y),166))continue
   if(s.v>3){
    add('ruin',s.x-4,s.y-14,{ruin:s,model:arch(Wilds.landmarks[s.v].key,(s.x/24&1)?0:3),order:3})
   }else if(s.v===1){
    add('place7',s.x,s.y-24,{door:s.ridge.door,model:arch('mine'),order:3})
   }else add(['mill',null,'tent','crystal'][s.v],s.x-13,s.y-16,{ruin:s,mult:[1.98,1,.84,2.1][s.v]})
   add('torch',s.x-31,s.y+22,{mult:.8})
   add('sign',s.x+45,s.y+15,{mult:.84})
   if(s.v===0||s.v===2)add('logs',s.x-50,s.y+11)
  }
  // Individual rock faces and equipment share depth sorting, shadows and
  // occlusion with the ranger. The five mineral nodes stay harvestable.
  if(visible(U(quarry.x,quarry.y),V(quarry.x,quarry.y),175)){
   const q=(k,dx,dy,style={})=>add(k,quarry.x+dx,quarry.y+dy,style)
   q('ledge',-72,-14,{mult:.84,mirror:true})
   q('ledge',-53,-60,{mult:1.15,ruin:quarry})
   q('ledge',-11,-79,{mult:.78})
   q('hoist',44,-40)
   q('cart',35,-9)
  }
  for(let o of props){
   if(!visible(U(o.x,o.y),V(o.x,o.y),120))continue
   if(o.k!=='fire'&&o.k!=='ruin'&&(Pine.closeBuildings(g,o.x,o.y).some(b=>Town.span(b.s)===3?Town.covers(b,o.x,o.y):d2(o,b)<19)||site&&Math.abs(o.x-site.x)<60&&Math.abs(o.y-site.y+22)<47))continue
   add(o.k==='ruin'?['mill',null,'tent','crystal'][o.v]:o.k,o.x,o.y,{ruin:o.k==='ruin'?Pine.sites[o.v]:null,mult:o.k==='ruin'?[2.1,1,.86,2.28][o.v]:1})
  }
  for(let q of Pine.places){
   const a=Pine.pad(q)
   add('place'+q.z,a.x,a.y,{door:q,model:arch(landmarks[q.z-2]),order:3})
  }
  if(site){
   const a=Pine.pad(site)
   add('shelter',a.x,a.y,{door:site,home:true,model:homeFrame(site.lvl,site.turn),order:3})
  }
  for(let b of g.walls){
   if(!visible(U(b.x,b.y),V(b.x,b.y),170))continue
   if(b.s===19){if(p.sel===6||b.hit>0)add('path',b.x,b.y,{built:b,order:-30});continue}
   if(b.s===20){add('gatehouse',b.x,b.y,{built:b,w:22,h:30,anchor:.8});continue}
   if(b.s===1){
    const key=Defense.key(b.kind,Defense.mask(grid,b.x,b.y),b.thorns)
    add('fence',b.x,b.y,{built:b,model:Defense.frame(key)})
   }else if(b.s===2){
    add('spikes',b.x,b.y,{built:b,model:Defense.frame(Defense.traps[Pine.tierOf(b)]),order:-9.9})
   }else add(Art.gears[b.s],b.x,b.y,{built:b,model:b.s===7?arch('turretbase'):(b.s===35||b.s===39)&&b.angle?arch(Art.gears[b.s],U(Math.cos(b.angle),Math.sin(b.angle))>0?3:0):campFrame(Art.gears[b.s],b.turn)})
  }
  for(let q of Pine.residents(g,b=>visible(U(b.x,b.y),V(b.x,b.y),120)))actor(q,'resident')
  for(let q of roaming(g,g.time,chunks.flatMap(c=>c.critters)))actor(q,'life')
 }else{
  let bg=C.createRadialGradient(0,-28,28,0,-28,269);bg.addColorStop(0,'#395458');bg.addColorStop(1,'#101928');rect(-ox,-oy,w,h,bg)
  const art=roomArt(g,z);C.setTransform(1,0,0,1,0,0);C.drawImage(art.pic,Math.round(art.x*unit)+originX-1,Math.round(art.y*unit)+originY-1);C.setTransform(unit,0,0,unit,originX,originY)
  if(Pine.indoor(z)){
   const den=Pine.nest(g,z)||g
   if(Pine.cabin.hasLoft(den)){
    const s=Pine.cabin.STAIR,x=Pine.cabin.left+24*s.c,y=Pine.cabin.top+24*s.r,foot=Pine.cabin.stairFoot(g)
    ;(Pine.floorOf(z)?descent:flight)(add,x+1,y,24*s.w+4,24*s.h-2,TIMBER,'home',false)
    if(!ed){const u=U(foot.x,foot.y),t=V(foot.x,foot.y);oval(u,t,11,5,'#f7c56a55','#ffe6a6',.9);marker(u,t-3,'#ffe6a6')}
   }
   const lamps={candles:[26,'#ffb347'],tablelamp:[38,'#ffd27a'],floorlamp:[60,'#ffd27a'],sconce:[34,'#ffb347'],stove:[40,'#ff9140'],aquarium:[36,'#7fe6ff'],'105':[34,'#ffc861'],'053':[34,'#8ff0ff']}
   const put=(a,q)=>{const l=lamps[a.key];if(l)light(q.u,q.t-8,l[0],l[1])},hosts=new Map(),tops=[],flat=[]
   const moving=ed?.sel?.id||-1
   for(let a of den.home.placed){
    if(a.id===moving||a.on===moving||(a.f||0)!==Pine.floorOf(z))continue
    if(a.on){tops.push(a);continue}
    const q=standing(den,a),{b,model,u,t}=q,hung=b.def.layer==='wall'
    put(a,q)
    if(b.def.layer==='rug'||hung){
     if(hung)flat.push([a,q]);else{drawModel(model,u,t);v.boxes.push({piece:a,model,u,t})}
     continue
    }
    let k=({'024':'hearth','025':'tank','022':'bed','105':'torch','053':'crystal','054':'gen','041':'torch'})[a.key]||'decor'
    const title=ed||den!==g?null:({rest:'Rest',hearth:'Hearth',tank:'Water'})[b.def.use]
    const o=add(k,b.x,b.y,{piece:a,model,title,order:Math.min(6,1.2*(b.w+b.h-2))})
    if(o)hosts.set(a.id,o)
   }
   for(const [a,{model,u,t}] of flat){drawModel(model,u,t);v.boxes.push({piece:a,model,u,t})}
   for(const a of tops.sort((a,b)=>a.at-b.at)){
    const q=standing(den,a)
    if(!q.host)continue
    put(a,q)
    if(q.b.def.layer==='wall'){drawModel(q.model,q.u,q.t);v.boxes.push({piece:a,model:q.model,u:q.u,t:q.t});continue}
    const h=hosts.get(a.on)
    if(h)add('decor',q.x,q.y,{piece:a,model:q.model,lift:q.lift,host:h,order:h.order-V(q.x,q.y)+.02+a.at*.004})
   }
   if(ed?.sel&&Pine.cabin.catalog[ed.sel.key].layer==='rug'){
    const b=Pine.cabin.box(ed.sel)
    C.save();C.globalAlpha=ed.issue?.5:.94
    drawModel(furnishingFrame(b),U(b.x,b.y),V(b.x,b.y));C.restore()
   }
   if(ed)furnishGrid(g,ed)
  }else{
   expedition(g,z,p,add,light,top)
  }
  if(!Pine.floorOf(z)){const q=Pine.indoor(z)?Pine.cabin.exit(Pine.nest(g,z)||g):{x:0,y:88*Delves.S};add('exit',q.x,q.y,{title:ed?null:'Exit'});light(U(q.x,q.y),V(q.x,q.y),23,'#82ffeb')}
 }
 if(Pine.inn(z))for(const q of Pine.insiders(g,z))actor(q,'resident')
 if(Pine.inn(z)&&Pine.host(g,z)?.s===68)for(const [i,q] of wildlife(g.time,[]).slice(0,4).entries()){const n=[[21,-105,-8,16],[21,-40,30,20],[21,45,-12,18],[21,75,30,12]][i],u=g.time*.3+i*2.3;actor({...q,id:23,x:n[1]+Math.sin(u)*n[3],y:n[2]+Math.cos(u*1.3)*9,vx:Math.cos(u),vy:-Math.sin(u*1.3)*.5,moving:Math.abs(Math.cos(u))>.35,step:g.time*5},'life')}
 if(!ed&&z===Number(g.companion.recruited)){
  const q=Pine.companionAt(g)
  if(q&&!q.live)actor(q,'resident')
 }
 g.p.forEach((q,i)=>{if(q.z===z)actor(q,'hero',i)})
 for(const c of Pine.realm.active(g))if(c.z===z)actor(c,'crew')
 for(let q of g.enemies)if(q.z===z)actor(q,'foe')
 for(const q of g.enemies)if(!z&&!q.z&&q.mark){
  // Where a siege boss is about to strike.
  const r=Pine.realm.bosses.find(b=>b.id===q.siege)?.smash||32,f=clamp(1-q.smash/1.05,0,1)
  C.save();plane();oval(q.mark.x,q.mark.y,r,r,'#ff3b2b44','#ffd0a0',1.6);oval(q.mark.x,q.mark.y,r*f,r*f,'#ff5a3a66');C.restore()
 }
 objects.sort((a,b)=>a.order-b.order)
 let chars=objects.filter(o=>o.k==='hero'||o.k==='foe'||o.k==='crew')
 for(let o of objects){
  let {k,u,t,w:width,h:ht,anchor}=o
  if(k==='exit'||k==='path'||k==='stairs')continue;
  if(k==='pine'||k==='oak')continue
  if(o.a){if(!o.ref.guard)shadow(u,t,ht*(k==='life'?.34:.302));continue}
  if(o.host)continue
  if(o.piece){
   contact(Pine.cabin.box(o.piece))
  }else if(o.door||Town.span(o.built?.s)===3){
   C.save();plane();oval(o.x,o.y,34,33,'#43261944');oval(o.x,o.y,27,24,'#2714254d');C.restore()
  }else if(k!=='fence')shadow(u,t,width*.41)
  else oval(u,t,12,4.8,'#47231853')
 }
 let aim=p.sel&&at?tile(at.x,at.y):null;
 if(way.cursor?.i===i&&p.sel)aim=way.cursor
 if(!aim&&p.sel&&p.sel!==12&&!matchMedia('(pointer:coarse)').matches)aim=front(p)
 floorgrid(g,p,aim,remove,visible)
 if(p.goal&&!p.sel)oval(U(p.goal.x,p.goal.y),V(p.goal.x,p.goal.y),7+Math.sin(now*6),3.8,'#ffec9d55','#fff3b4',.75)
 for(let f of fallen)if(f.z===z){
  let age=now-f.t;C.save();C.translate(U(f.x,f.y),V(f.x,f.y));C.globalAlpha=clamp((.58-age)*3.2,0,1);Cast.draw(C,Cast.enemy(f),f,now,false,Math.min(1,age*4.4));C.restore()
 }
 for(let o of objects){
  let {k,u,t,w:width,h:ht,anchor,ref:q,node,built,door,a}=o;
  let topY=t-ht*anchor;
  if(o.piece)v.boxes.push({piece:o.piece,model:o.model,u,t})
  if(k==='resident'||k==='crew')v.boxes.push({x:u,y:t,w:Math.max(27,width),h:ht*anchor,low:ht*(1-anchor),obj:q,kind:'resident'})
  if(node||built||door||k==='foe'){
   v.boxes.push({x:u,y:t,w:k==='foe'?Math.max(27,width):width,h:ht*anchor,low:ht*(1-anchor),obj:node||built||door||q,kind:node?'node':built?'built':door?'door':'foe'})
  }
  C.save();
  if(a){
   let hero=k==='hero',life=k==='life'||k==='resident',water=!z&&Pine.wet(q.x,q.y)&&!Pine.onDeck(g,q)
   if(k==='crew'){
    oval(u,t,ht*.33,ht*.13,'#5aa8ff2f','#bfe0ff',.6)
    if(d2(p,q)<60&&!chars.some(o=>Math.abs(o.u-u)<18&&o.t>t-ht-7&&o.t<t+9))top.push([q.name,u,t-ht-2,'#cfe6ff',4.8])
   }
   if(k==='resident'&&!q.guard){
    oval(u,t,ht*.33,ht*.13,'#4cb28d2f','#a9ffde',.6)
    if(q.companion&&(!z||d2(p,q)<70))top.push([z?'Companion':'Lost survivor',u,t-ht-3,'#ffedac'])
    else if(!q.companion&&(d2(p,q)<72||p.sel===6)&&!chars.some(o=>Math.abs(o.u-u)<22&&o.t>t-ht-7&&o.t<t+9))top.push([q.citizen?g.folk.find(f=>f.id===q.fid)?.name||'Neighbor':Pine.realm.names[q.id]||a.name,u,t-ht-3,'#a4ffdb'])
   }
   if(hero){
    v.boxes.push({x:u,y:t,w:Math.max(24,width),h:ht*anchor,low:ht*(1-anchor),obj:q,kind:'hero'})
    const aim=way.aims?.[o.i]
    if(aim!=null&&!q.dead&&Pine.tools[q.tool]?.ranged){
     const far=Pine.tools[q.tool].range,du=U(Math.cos(aim),Math.sin(aim)),dv=V(Math.cos(aim),Math.sin(aim)),dry=!Pine.hasArrow(g,q)
     for(let d=18;d<far;d+=9)oval(u+du*d,t-9+dv*d,1.9-d/far*.7,1.6-d/far*.6,dry?'#ff8a72':'#fff6cf','#43241b',.8)
     oval(u+du*far,t-9+dv*far,4.6,3.2,null,'#43241b',2.2);oval(u+du*far,t-9+dv*far,4.6,3.2,null,dry?'#ff8a72':'#ffe08a',1.1)
    }
    light(u,t-15,57,o.i?'#94f6ff':'#ffdd84')
    if(!q.dead)oval(u,t,ht*.31,ht*.125,'#fac85612',o.i?'#73faedca':'#ffec8ac9',.65)
   }
   C.translate(u,t)
   if(water){C.beginPath();C.rect(-65,-99,130,96);C.clip()}
   if(hero&&q.dash>0){C.save();C.globalAlpha=.28;C.translate(-U(q.dx,q.dy)*8,-V(q.dx,q.dy)*8);Cast.draw(C,a,q,now,true);C.restore()}
   Cast.draw(C,a,q,now,hero,0,ht===a.height?0:ht);
   if(water){line(-9,-3.4,7,-3.4,'#c6faff',.83);oval(0,-3,10+Math.sin(now*5),3.3,null,'#c2ffffb8',.5)}
   if(!life&&!q.dead){
    if(hero){
     let y=-ht*.94;
     if(g.p.length>1)rings.push([u,t+y-3,o.i?'#72f8ff':'#fce67e','P'+(o.i+1)]);
     else rings.push([u,t+y-2,'#ffdd64'])
    }else if(q.boss||q.k===3)top.push([q.siege?Pine.realm.bosses.find(b=>b.id===q.siege).name:q.boss?Delves.boss(q.z):a.name,u,t-ht-3,'#ffcf88'])
    if(k==='foe'&&q.burn>0)for(let j=0;j<3;j++){const f=(now*2.2+j*.33+q.id*.2)%1;oval(Math.sin(j*4+q.id)*6,-ht*.2-f*ht*.6,1.7*(1-f)+.4,2*(1-f)+.4,j%2?'#ffd75e':'#ff7a2e')}
    if(k==='foe'&&q.gloom)for(let j=0;j<4;j++){const f=(now*.9+j*.25+q.id*.17)%1;oval(Math.sin(j*2.2+q.id)*8,-ht*.15-f*ht*.8,2.4*(1-f)+.4,2.8*(1-f)+.4,j%2?'#7a2fa8aa':'#2a1038cc')}
    if(k==='foe'&&q.chill>0)for(let j=0;j<3;j++)oval(Math.sin(j*2.4+q.id)*7,-4-j*7,1,1,'#d8f6ff')
    if(q.hp<(hero?100:q.max))bar(0,hero||k==='crew'?5:-ht*.965,q.siege?46:hero?19:17,q.hp/(hero?100:q.max))
    if((hero?q.swing:q.attack)>0){
     let f=1-(hero?q.swing/.205:q.attack/.26),ang=Math.atan2(V(q.vx||0,q.vy??1),U(q.vx||0,q.vy??1));
     if(f>.12&&f<.93){C.save();C.translate(0,-ht*.36);C.scale(1,.68);C.rotate(ang-1.7+f*3)
      let l=ht*.69;C.beginPath();C.arc(0,0,l,-1.62,.6);C.quadraticCurveTo(l*.91,0,l*.48,-l*.69);C.fillStyle=hero?(Pine.tiers[g.kit[q.tool]]?.color||'#fff7c2')+'c5':'#ff676da3';C.fill();C.restore()}
    }
   }else if(q.dead)top.push([Math.ceil(q.dead)+'s',u,t-12,'#fff0dc'])
   C.restore();continue
  }
  if(k==='exit'){
   oval(u,t,12,6,'#50dbb945','#c6ffc9',1)
   poly([u-4,t-3,u,t+1,u+4,t-3,u+4,t,u,t+4,u-4,t],'#faffe5','#295742',.5)
  }else{
   let overlap=chars.some(other=>other.order<o.order&&Math.abs(other.u-u)<width*.42+other.h*.13&&other.t>topY+5&&other.t-other.h*.64<t+(1-anchor)*ht)
   if(o.host)overlap=o.host.faded
   if(!ed&&overlap&&(ht>27||o.host||built||door||o.ridge)&&k!=='fire'&&k!=='fence'&&k!=='spikes'&&k!=='stairs'){
    C.globalAlpha=.34;o.faded=true
    if(k==='pine'||k==='oak'){
     // Keep the player legible through multiple overlapping canopies.
     for(const other of chars)if(other.k==='hero'&&other.order<o.order){
      const dx=Math.abs(other.u-u),dy=other.t-topY
      if(dx<width*.57&&dy>0)C.globalAlpha=Math.min(C.globalAlpha,.09+.25*clamp(Math.max((dx/width-.36)*5,(19-dy)/19),0,1))
     }
    }
   }
   if(node&&now-(recoil[node.id]??-5)<.2)u+=Math.sin(now*62)*1.6
   if(k==='fence'&&built.hit>0)C.filter='brightness(1.21)'
   else if(built?.hit>0||o.home&&g.base.hit>0)u+=Math.sin(now*77)*1.14
   if(built?.s===38&&built.spent)C.globalAlpha=.4
   if(k==='derrick'){drawModel(arch('winchyard',built.turn),u,t);C.globalAlpha=Math.max(C.globalAlpha,o.faded?.5:1)}
   if(k==='gatehouse')gate(u,t,grid,o.x,o.y,built.plus,built.open||0,built.turn)
   else if(k==='path')tileBox(o.x,o.y,'#82e7b821','#ffe4a4')
   else if(o.model){drawModel(o.model,u,t);if(built?.s===7)turretHead(built,u,t,Pine.powered(g,built));if(o.piece?.key==='aquarium')tank(Pine.cabin.box(o.piece))}
   else{
    let im=S[k==='cache'?'chest':k==='ore'&&node?.quarry?'vein':k];
    if(k==='fire')ht+=Math.sin(now*14)*.8+Math.sin(now*9)*1.04;
    if(node&&(k==='pine'||k==='oak')){
     const species=treeSprite(node);im=S[species]
     if(species==='spruce')width*=.86
    }
    if(k==='fire')image(im,u,t,width,ht,anchor,o.mirror)
    else sprite(im,0,0,0,im.width,im.height,u-width*.5,t-ht*anchor,width,ht,o.mirror)
   }
   if(door||k==='ruin'||o.ruin){
    light(u,t-16,39,door?.tone||'#ffb34c')
    if(o.home){light(u-22,t-36,42);light(u+21,t-24,30)}
    if(door){
     const step=Pine.doorway(door,5)
     if(d2(p,step)<65||p.sel)rings.push([U(step.x,step.y),V(step.x,step.y)+2,'#ffebab'])
    }
    if(door&&!o.home&&d2(p,door)<145)top.push([door.name,u,topY-2,door.tone])
    if(o.ruin&&d2(p,o.ruin)<121){
     const titleY=topY-2
     if(titleY+oy>h*.16||Math.abs(u+ox-w*.5)>w*.22)top.push([o.ruin.name,u,titleY,'#fffad5'])
    }
    if(o.home&&g.base.built&&g.base.hp<g.base.max)bar(u,t+ht*.24,54,g.base.hp/g.base.max)
   }
   if((k==='sticks'||k==='pebbles')&&!p.sel&&!g.kit[0]){
    const cy=topY-4+Math.sin(now*3+o.x)*1.6
    oval(u,cy,4,4,'#fff1a02d')
    poly([u-3,cy,u-.7,cy-.8,u,cy-4,u+.7,cy-.8,u+3,cy,u+.7,cy+.8,u,cy+4,u-.7,cy+.8],'#fff9bb','#995920',.38)
   }
   if(k==='fire'||k==='hearth'){
    let cy=t-(k==='fire'?ht*.38:ht*.21)
    light(u,cy,66+Math.sin(now*8)*3.6)
    for(let f=0;f<10;f+=lowCost?3:1){
     let age=(now*.56+f*.1)%1;
     oval(u+Math.sin(f*5+age*7)*6+age*5,cy-age*31,.49*(1-age)+.23,.93*(1-age)+.24,f%2?'#ffcf43':'#fff0a4')
    }
   }
   if(k==='torch')light(u+ht*.12,t-ht*.544,built?(built.plus?102:68):40)
   if(k==='cistern'){oval(u,t-ht*.75,3.2,1.4,'#90deffe3');shine(u-2,t-ht*.79,o.x)}
   if(k==='coil'||k==='press'){
    let online=Pine.powered(g,built),color=online?'#72ffff':'#676074'
    if(k==='coil'){
     if(!online)oval(u,t-ht*.45,2,2,'#d65032')
     if(online)light(u,t-16,37,'#5aebff')
    }else{
     if(online)light(u+6,t-ht*.26,23,'#ff933a')
    }
   }
   if(k==='crystal'||k==='gen'&&!built)light(u,t-ht*.43,42,k==='crystal'?'#57e8ff':'#fcb234')
   if(node&&g.work[node.id])bar(u,t+3,17,g.work[node.id]/(k==='ore'?4:3),'#ffcc56')
   if(k==='ore'||k==='chest'||k==='cache')shine(u+width*.27,t-ht*.61,o.x+o.y)
   if(built){
    if([21,22,23,25,26,32,41,43,44].includes(built.s))light(u,t-ht*.29,42,'#ffbe58')
    if([8,10,17].includes(built.s))light(u,t-ht*.29,42,'#ffbe58')
    if(built.s===10){
     const on=Pine.makes(g,built)>0&&Pine.grid(g).fromCoal>0,[sx,sy]=Pine.turn(built.turn)%2?[-22,-91]:[22,-91]
     if(on)for(let j=0;j<5;j+=lowCost?2:1){const f=(now*.24+j*.2+built.id*.13)%1;oval(u+sx+f*9+Math.sin(f*6+j)*2,t+sy-f*26,2+f*4.6,1.7+f*3.6,'rgba(74,66,76,'+(.5*(1-f)).toFixed(2)+')')}
     else if(!Pine.makes(g,built))top.push(['Needs coal',u,topY-1,'#ffc7ae'])
    }
    if(built.s===69&&Pine.sunlight(g))for(let j=0;j<3;j++)shine(u-17+j*17,t-38-(j%2)*13,built.id+j*2)
    if(built.s===67)light(u,t-ht*.8,190,'#ffd98a')
    if(built.s===65)light(u+12,t-14,60,'#ff8a30')
    if(built.s===53)light(u,t-ht*.6,78,'#ffd27a')
    if(built.s===57)light(u,t-ht*.4,56,'#ffc05e')
    if(built.s===27)shine(u+2,t-ht*.54,built.id)
    if(built.s===31)for(let j=0;j<5;j+=lowCost?3:1){
     const f=(now*.29+j*.232+built.id)%1
     oval(u+Math.sin(j*13+f*3)*12+f*6,t-ht*.69*(1-f),.94,.65,'#ffacbfde')
    }
    if(built.s===22||built.s===23||built.s===21&&p.sel===6){
     if(d2(p,built)<90&&!p.sel)top.push([Pine.items[built.s].name,u,topY,'#ffe8a2'])
    }
    if(built.hp<built.max||p.sel===6)bar(u,t+4,17,built.hp/built.max)
    if(built.plus)shine(u+width*.21,topY+1,built.id)
    // One gold stud for each upgrade beyond the first.
    const tier=Pine.tierOf(built)
    if(tier>1)for(let j=0;j<tier;j++){const x=u+(j-(tier-1)/2)*5;poly([x-2,t+3,x,t+1,x+2,t+3,x,t+5],'#ffd45e','#5a2f22',.8)}
    if(built.s===40){light(u,t-30,46,'#ff8a30');const h=2+Math.sin(now*11+built.id)*1.2;oval(u+Math.sin(now*7)*1.2,t-40-h,2.4,3.4,'#ffd75e');oval(u,t-37,3,2.4,'#ff8a30')}
    if(built.s===36&&!Pine.realm.workers(g,built)&&d2(p,built)<120)top.push(['Needs a guard',u,topY-1,'#ffc7ae'])
    if([7,8,17,18].includes(built.s)&&!Pine.powered(g,built)&&(built.s!==8||d2(p,built)<130))top.push(['No power',u,topY-1,'#ffc7ae'])
   }
  }
  if(o.title){
   let place=k==='exit'?t-8:k==='tank'?t+14:k==='bed'?t+18:topY-3;
   top.push([o.title,u,place,k==='tank'||k==='exit'?'#bdf3ff':'#ffe6a6',6])
  }
  C.restore()
 }
 if(!z)for(let hero of chars)if(hero.k==='hero'&&!hero.ref.dead){
  revealRanger(hero,objects.filter(o=>o.k==='fence'&&o.order>hero.order&&o.t-hero.t<35&&Math.abs(o.u-hero.u)<42))
 }
 for(let q of g.shots)if(q.z===z){let u=U(q.x,q.y),t=V(q.x,q.y)-12;light(u,t,19,'#cafe40');oval(u,t,3.7,3.7,'#b7ef36','#335723',.9);oval(u-1,t-1,1,1,'#fbff9e')}
 for(let a of arcs)if((a.z||0)===z)arc(a)
 for(const e of waves)if((e.z||0)===z)wave(e)
 for(let q of g.arrows)if((q.z||0)===z){
  if(q.stone){const u=U(q.x,q.y),t=V(q.x,q.y)-26;oval(u,t+18,4,2,'#2a161855');oval(u,t,4.2,4.2,q.burn?'#ff9340':'#9a8f8a','#2b1b21',1);if(q.burn)light(u,t,26,'#ff8a30');continue}
  const bolt=Pine.tools[q.tool]?.chain;if(bolt||q.burn)light(U(q.x,q.y),V(q.x,q.y)-10,18,bolt?'#5ad2ff':'#ff9a3c')
  let u=U(q.x,q.y),t=V(q.x,q.y)-10,a=Math.atan2(V(Math.cos(q.a),Math.sin(q.a)),U(Math.cos(q.a),Math.sin(q.a)))
  C.save();C.translate(u,t);C.rotate(a);if(q.bolt)C.scale(1.9,1.9);line(-7,0,1,0,'#54271d',1.44);poly([4,0,-.8,-1.6,-.8,1.6],'#ffe6a7','#442615',.47);C.restore()
 }
 if(Pine.indoor(z)){
  C.save();C.globalCompositeOperation='screen'
  for(const o of objects)if(o.piece&&(o.k==='hearth'||o.k==='torch')){
   const fire=o.k==='hearth'
   glow(C,o.u,o.t-o.h*(fire?.21:.42),fire?48:26,fire?'#ff862b60':'#ffbf4050')
  }
  C.restore()
 }
 if(night>0){
  let scale=PX*(lowCost?.34:.5),W=Math.ceil(w*scale),H=Math.ceil(h*scale)
  if(shade.width!==W||shade.height!==H){shade.width=W;shade.height=H}
  lamp.setTransform(scale,0,0,scale,0,0);lamp.clearRect(0,0,w+1,h+1)
  const black=!z&&(veil>.01&&!g.night||g.night&&Pine.eclipse(g))
  let tone=black?'22,6,26':Pine.under(g,3)&&!z?'77,17,53':'14,22,64'
  lamp.fillStyle='rgba('+tone+','+(night*(black?.86:.709))+')';lamp.fillRect(0,0,w+1,h+1);lamp.globalCompositeOperation='destination-out'
  for(let l of lights)glow(lamp,l.x+ox,l.y+oy,l.r*1.72,'#000e')
  lamp.globalCompositeOperation='source-over';C.drawImage(shade,-ox,-oy,w,h)
  if(!z&&!g.night&&!black)rect(-ox,-oy,w,h,'rgba(255,119,48,'+Math.sin(night*Math.PI)*.245+')')
 }
 C.save();C.globalCompositeOperation='lighter'
 for(let l of lights)if((night||l.r!==57)&&(!lowCost||night||l.r>=50))halo(l.x,l.y,l.r*(.42+.47*night),l.col+(l.r===57?'1c':l.r>60?'48':'3a'))
 C.restore()
 for(let imote=0;!z&&imote<(lowCost?210:motes.length);imote++){
  const m=motes[imote]
  const x=m.x+Math.round((p.x-m.x)/1900)*1900,y=m.y+Math.round((p.y-m.y)/1460)*1460
  let u=U(x,y),t=V(x,y);if(!visible(u,t))continue
  let alpha=Math.sin(now*1.22+m.f*5)
  if(alpha>.25){let x=u+Math.sin(m.f+now*.45)*12,y=t+Math.cos(m.f*3+now*.6)*5;
   rect(Math.round(x*unit)/unit,Math.round(y*unit)/unit,1/unit,1/unit,night>.42?'#f1ff8e':'#fff6abcf');if(night>.3)glow(C,x,y,4,'#edff8160')}
 }
 if(!z&&!ed)weather(v,p,w,h,ox,oy)
 if(!z&&(veil>.01||g.night&&Pine.eclipse(g)))corona(v,g.night?.55:veil)
 if(!smoothMode)vignette(v)
 for(let a of top)text(...a);
 for(let [x,y,col,label] of rings){marker(x,y,col);if(label)text(label,x,y-5,col)}
 if(ed?.sel){
  const H=Pine.cabin,small=H.catalog[ed.sel.key].small,fl=ed.sel.f||0
  if(small)for(const o of slots(g,fl,ed.sel.id)){oval(o.u,o.t,4.2,2.3,'#fff3b466','#fffbe0',.8)}
  const {b,model:m,u,t}=standing(g,ed.sel)
  C.save()
  C.globalAlpha=ed.issue?.58:.91
  if(b.def.layer!=='rug'){
   drawModel(m,u,t)
   if(ed.sel.id)for(const a of g.home.placed.filter(a=>a.on===ed.sel.id).sort((a,b)=>a.at-b.at)){const q=standing(g,a,ed.sel);drawModel(q.model,q.u,q.t)}
  }
  C.restore()
  let col=ed.issue?'#ff9494':'#9bffb7'
  marker(u,t-m.side*m.ay-3,col)
 }
 if(at&&!p.sel&&!ed){
  let n=target(g,at),b=targetBuilding(g,at)
  if(n||b){let a=n||b;let ob=objects.find(o=>o.node===a||o.built===a);if(ob)text(n?(n.name||Pine.names[n.k]):Pine.details(b).name+' · '+b.hp,ob.u,ob.t-ob.h*ob.anchor-2)}
 }
 if(!z&&p.sel){
  let preview=way.preview?.i===i&&p.sel===1?way.preview:null
  if(preview){
   let {q,kind}=preview,ok=!q.error&&Pine.afford(g,q.cost)
   for(let a of q.tiles){
    tileBox(a.x,a.y,ok?'#4bf4a686':'#ff667488');C.save();C.globalAlpha=.82;fence(U(a.x,a.y),V(a.x,a.y),kind,Defense.mask(way.previewGrid,a.x,a.y));C.restore()
   }
   let end=q.tiles.at(-1)||aim;
   if(end)text(q.error||(!ok?'Need supplies':q.tiles.length+' × '+Pine.fences[kind].name),U(end.x,end.y),V(end.x,end.y)-27,ok?'#e6ffdb':'#ff9a82')
  }else if(aim){
   let {x,y}=aim,u=U(x,y),t=V(x,y),s=p.sel,issue=Pine.gridSpot(g,x,y,s,p)
   C.save();C.globalAlpha=.77;
   if(s===1)fence(u,t,p.fence||'log',Defense.mask(grid,x,y))
   else if(s===2)drawModel(Defense.frame('spikes'),u,t)
   else if(s===19)pathTile(x,y,false,p.placing)
   else if(s===20)gate(u,t,grid,x,y,false,0,p.placing)
   else if(s===6)image(I.hammer,u,t,14,14,.85)
   else {
    const a=s===12?Pine.pad(aim):aim
    u=U(a.x,a.y);t=V(a.x,a.y)
    const m=s===12?homeFrame(0,p.placing):campFrame(Art.gears[s],p.placing)
    if(m){
     if(issue)C.filter='saturate(0.45)'
     C.globalAlpha=issue?.51:.81
     if(s===14)drawModel(arch('winchyard',p.placing),u,t)
     drawModel(m,u,t)
     C.filter='none';C.globalAlpha=1
     if(Pine.canTurn(s)){
      const step=Pine.doorway({x,y:s===12?y:y+24,turn:p.placing},s===12||Town.span(s)===3?7:-20)
      const col=issue?'#ff9286':'#baffce'
      oval(U(step.x,step.y),V(step.x,step.y),5.3,2.7,'#251e20cc',col,.86)
      marker(U(step.x,step.y),V(step.x,step.y)-1,col)
     }
    }
   }
   C.restore()
   if(issue)text(issue,u,t-(s===12||Town.span(s)===3?68:30),'#ffc7a7')
  }
 }
 for(let o of sparks)if(o.z===z){
  let d=now-o.t;oval(o.x+o.u*d,o.y+o.v*d+76*d*d,.96,.83,o.col)
 }
 for(let e of labels)if(e.z===z){
  let u=U(e.x,e.y),t=V(e.x,e.y)-25-18*(now-e.t);
  C.save();C.globalAlpha=clamp((e.dur-now+e.t)*4,0,1)
  if(e.k==='loot'){
   let n=e.a.filter(Boolean).length,x=clamp(u-n*10,3-ox,w-ox-n*20);
   e.a.forEach((v,j)=>{if(v){image(I[Pine.resourceIcons[j]],x,t-2,9,9,.5);text('+'+v,x+5,t,'#fff7d2',5.6,'left');x+=21}})
  }else text(e.k==='build'||e.k==='turn'?e.a:'−'+e.a,u,t,e.k==='hurt'?'#ff8d7b':'#fff0ad',6.5)
  C.restore()
 }
 // Which way the raid is coming, on the edge of the screen.
 if(!z&&g.raid?.day===g.day&&g.base.built&&(g.night?g.q>0:Pine.realm.raidKnown(g,Pine.DAY)))for(const a of g.raid.dirs){
  const du=U(Math.cos(a),Math.sin(a)),dv=V(Math.cos(a),Math.sin(a)),k=Math.min((w*.5-24)/Math.max(.01,Math.abs(du)),(h*.5-(dv>0?62:34))/Math.max(.01,Math.abs(dv))),x=w*.5-ox+du*k,y=h*.5-oy+dv*k,pulse=1+.12*Math.sin(now*6)
  C.save();C.translate(x,y);C.rotate(Math.atan2(dv,du));C.scale(pulse,pulse);poly([9,0,-3,-7,0,0,-3,7],'#ff5a45','#4a1520',1.4);poly([1,0,-10,-6,-7,0,-10,6],'#ff9a6a','#4a1520',1.4);C.restore()
 }
 let pin=!z&&(way.pins?.[i]||(g.base.built?g.base:null))
 if(pin){
  let u=U(pin.x,pin.y),t=V(pin.x,pin.y);
  if(!visible(u,t,-11)){
   let a=Math.atan2(t-V(p.x,p.y),u-U(p.x,p.y)),x=w*.5-ox+(w*.5-31)*Math.cos(a),y=h*.5-oy+(h*.5-51)*Math.sin(a)
   oval(x,y,9,9,'#37251ee6','#f3c171',.51)
   if(pin===g.base){image(I.house,x,y,13,13,.5);text(Math.ceil(d2(pin,p)/24)+' tiles',x,y+16)}
   else {C.save();C.translate(x,y);C.rotate(a);poly([6,0,-5,-4,-3,0,-5,4],'#ffc76b');C.restore();text(Math.ceil(d2(pin,p)/24)+' tiles',x,y+16)}
  }else if(pin!==g.base){marker(u,t-33);text('Here',u,t-39)}
 }
 if(flash>0)rect(-ox,-oy,w,h,'rgba(255,67,45,'+flash*.18+')');
 C.restore()
}
function render(g,me,lan,dt,mouse,remove,flash,way={}){
 now+=dt;frame=dt;while(arcs.length&&now-arcs[0].t>.23)arcs.shift();while(waves.length&&now-waves[0].t>.8)waves.shift();shake-=dt;fallen=fallen.filter(o=>now-o.t<.58);labels=labels.filter(o=>now-o.t<o.dur);sparks=sparks.filter(o=>now-o.t<o.d)
 prepare(g);way.grid=Defense.index(g.walls)
 if(way.preview?.q)way.previewGrid=Defense.index(g.walls,way.preview.q.tiles)
 size(g,me,lan,dt);if(way.ed)arrangeView(way.ed,g);
 if(inked){pen.setTransform(1,0,0,1,0,0);pen.clearRect(0,0,ink.width,ink.height)}
 wrote=false;pen.globalAlpha=1
 let a=mouse&&locate(mouse.x,mouse.y)
 Ground.begin()
 for(let v of views)paint(g,v,a?.i===v.i?a:null,remove,way,flash)
 Ground.end(views.length)
 inked=wrote
 if(!lan)warmRoute(g)
 ctx.setTransform(density,0,0,density,0,0)
 if(split)if(innerWidth>=innerHeight)rect(views[0].ww-2,0,4,innerHeight,'#372122');else rect(0,views[0].hh-2,innerWidth,4,'#372122')
}
function reset(initialZoom){if(Number.isInteger(initialZoom)&&initialZoom>=0&&initialZoom<zoomIn.length)zoom=initialZoom;cams=[];views=[];fallen=[];labels=[];sparks=[];recoil={};arcs.length=0;split=false}
function floorMap(g,z,w,h){
 const state=g.rooms[z],plan=state.plan,col=Pine.room(z).tone
 const S=Delves.S,x=a=>w/2+a*w/(350*S),y=b=>h/2+(b-4*S)*h/(220*S),deep=Delves.family(z)>=6
 rect(0,0,w,h,'#212131')
 rect(x(-159*S),y(-88*S),w*.91,h*.85,!deep?'#4b6566':Delves.crypt(z)?'#5a436a':'#744837')
 for(let q of plan.blocks)rect(x(q.x-q.w),y(q.y-q.h),q.w*w/(175*S),q.h*h/(110*S),'#c19770')
 for(let q of plan.hazards)oval(x(q.x),y(q.y),5,5,Delves.phase(g,q)>2.3?'#ff7456':'#382837')
 const point=(a,b,t,r=4)=>oval(x(a),y(b),r,r,t,'#241420',1)
 const Z=Delves.spots,seal=Delves.isSeal(z)
 point(...Z.exit,'#95fbdb')
 if(Delves.prev(z))point(...Z.back,'#acd9ff')
 if(z<6&&!state.searched)point(...Z.case,'#c9ffe3')
 if(Delves.next(z)&&!Delves.isVault(z))point(...Z.next,state.looted&&(!seal||state.seals===3)?col:'#958182')
 if(seal){
  point(...Z.vault,'#f2c260')
  Delves.sigils.forEach(([a,b],j)=>point(a,b,state.seals&(1<<j)?'#78edc3':'#ffd86d',3))
 }
 if(!state.looted)point(...Z.cache,'#ffda75')
 for(let q of g.enemies)if(q.z===z)point(q.x,q.y,'#fa5e62',q.boss?6:3)
 g.p.forEach((q,i)=>{if(q.z===z)point(q.x,q.y,i?'#76efff':'#fffce6',5)})
}
function mapCenter(g,me=0,origin=false){
 const p=g.p[me]||g.p[0],q=p.z?Pine.entry(g,p.z,p):p
 if(origin||Math.abs(q.x)<420&&Math.abs(q.y)<292)return {x:0,y:0}
 return {x:Math.round(q.x/192)*192,y:Math.round(q.y/192)*192}
}
// Warm just one simulation chunk per idle callback as a solo player
// nears an edge. A split party already has two active neighborhoods.
let warmPending=false,lastWarm=''
function warmRoute(g){
 if(warmPending||g.p.length!==1||!globalThis.requestIdleCallback)return
 const p=g.p[0],N=Pine.land.SIZE
 if(p.z)return
 const id=g.worldSeed+':'+Math.floor(p.x*3/N)+','+Math.floor(p.y*3/N)
 if(lastWarm===id)return
 warmPending=true
 requestIdleCallback(deadline=>{
  warmPending=false
  if(g.worldSeed!==prepared||deadline.timeRemaining()<2)return
  if(!Pine.land.warmEdge(p))lastWarm=id
 })
}
function chart(g,x,y){
 const id=x+','+y
 if(!worldMap)worldMap=new Map()
 if(worldMap.has(id))return worldMap.get(id)
 const c=Cast.canvas(480,352),d=c.getContext('2d'),chunks=Pine.land.around(x,y,X,Y)
 d.fillStyle='#91b25c';d.fillRect(0,0,480,352)
 d.translate(240,176);d.scale(240/X,176/Y);d.translate(-x,-y)
 const sites=inkMap(d,chunks,x,y,X,Y)
 const page={c,sites};worldMap.set(id,page)
 if(worldMap.size>3)worldMap.delete(worldMap.keys().next().value)
 return page
}
function inkMap(d,chunks,x,y,rx,ry){
 const paths=new Map(),trees=[],sites=[],ridges=new Map()
 for(const q of chunks){
  for(const p of q.routes)paths.set(p[0].join()+':'+p.at(-1).join(),p)
  for(const n of q.items)if(n.k==='pine'||n.k==='oak')trees.push(n)
  for(const s of q.stops)sites.push(s)
  for(const m of q.ridges)ridges.set(m.x+','+m.y,m)
 }
 d.lineCap=d.lineJoin='round'
 // Atlas colors use the same absolute samples as the playable terrain.
 for(const q of chunks){
  const shade=Pine.land.climate(q)
  if(q.patches.length===1){
   d.fillStyle='rgb('+shade[0]+','+shade[1]+','+shade[2]+')'
   d.fillRect(q.left,q.top,385,385)
  }else for(let i=4;i<68;i+=4)for(let j=4;j<68;j+=4){
   const ix=(j*73+i)*4
   d.fillStyle='rgb('+Math.round(shade[ix])+','+Math.round(shade[ix+1])+','+Math.round(shade[ix+2])+')'
   d.fillRect(q.left+6*(i-4),q.top+6*(j-4),26,26)
  }
 }
 for(const t of [...Pine.trails,...paths.values()]){
  d.beginPath();for(let [u,v] of t)d.lineTo(u,v)
  d.lineWidth=24;d.strokeStyle='#916b3e72';d.stroke()
  d.lineWidth=17;d.strokeStyle='#e6bb72';d.stroke()
 }
 // Sample the same field as the landscape instead of tracing a separate map river.
 for(const q of chunks){
  const water=Pine.land.water.block(q.i,q.j)
  for(let j=4;j<68;j++)for(let i=4;i<68;i++){
   const h=water[j*73+i]
   if(h>6)continue
   d.fillStyle=h>0?'#98714f':h> -9?'#71d4c9':h> -30?'#269db6':'#21709b'
   d.fillRect(q.left+(i-4)*6-3,q.top+(j-4)*6-3,7,7)
  }
 }
 for(const {i,b} of Pine.land.rivers(x,y,rx,ry)){
  for(let v of b){
   let u=Pine.land.stream(i,v)
   d.fillStyle='#6e472e';d.fillRect(u-48,v-19,96,38)
   d.fillStyle='#ce8a48';d.fillRect(u-45,v-11,90,22)
  }
 }
 for(let n of trees){
  let u=n.x,v=n.y,t=n.k==='pine'
  d.fillStyle=t?'#245543':'#497a35';d.beginPath();d.arc(u,v,15,0,TAU);d.fill()
  d.fillStyle=n.biome===4?'#e5fbfb':n.biome===5?'#f6b349':n.biome===6?'#c793ed':t?'#397951':'#76a844';d.beginPath();d.arc(u-2,v-4,11,0,TAU);d.fill()
 }
 // Keep summit marks visible behind the quarry and entrance pins.
 for(const m of ridges.values()){
  d.drawImage(S[m.snow?'snowpeak':'peak'],m.x-66,m.y-92,126,108)
 }
 return sites
}
// Cache the small map in independent 96 px stamps. The detailed atlas
// stays available on demand. Map clicks and all markers use world units.
const miniTiles=new WeakMap()
let lastMini
function pocketMap(g,x,y){
 const L=Pine.land,n=L.SIZE,edge=96
 if(lastMini?.seed===g.worldSeed&&lastMini.x===x&&lastMini.y===y)return lastMini
 const c=lastMini?.c||Cast.canvas(288,208),d=c.getContext('2d',{alpha:false}),sites=[]
 const px=u=>Math.round((u-x+X)*c.width/(2*X)),py=v=>Math.round((v-y+Y)*c.height/(2*Y))
 for(let j=L.index(y-Y);j<=L.index(y+Y);j++)for(let i=L.index(x-X);i<=L.index(x+X);i++){
  const q=L.fringe(i,j)
  let im=miniTiles.get(q)
  if(!im){
   im=Cast.canvas(edge)
   const brush=im.getContext('2d',{alpha:false})
   brush.scale(edge/n,edge/n);brush.translate(-q.left,-q.top)
   inkMap(brush,[q],q.x,q.y,n/2,n/2)
   miniTiles.set(q,im)
  }
  const a=px(q.left),b=py(q.top)
  d.drawImage(im,a,b,px(q.left+n)-a,py(q.top+n)-b)
  for(const station of q.stops)sites.push(station)
 }
 return lastMini={seed:g.worldSeed,x,y,c,sites}
}
function mini(canvas,g,large=false,pins=[],me=0,origin=false){
 prepare(g)
 const w=canvas.width,h=canvas.height;C=canvas.getContext('2d')
 if(!large&&g.p[me]?.z>1&&!Pine.indoor(g.p[me].z)&&g.rooms[g.p[me].z]){floorMap(g,g.p[me].z,w,h);C=ctx;return}
 const center=mapCenter(g,me,origin),page=(large?chart:pocketMap)(g,center.x,center.y)
 const mx=x=>w*.5+(x-center.x)*w*.5/X,my=y=>h*.5+(y-center.y)*h*.5/Y
 canvas.center=center
 canvas.outposts=page.sites
 C.drawImage(page.c,0,0,w,h);rect(0,0,w,h,'#71442818')
 if(large){
  C.save();C.strokeStyle='#ffefac25';C.lineWidth=1
  C.beginPath()
  for(let x=Math.floor((center.x-X)/384)*384;x<center.x+X;x+=384){C.moveTo(mx(x),0);C.lineTo(mx(x),h)}
  for(let y=Math.floor((center.y-Y)/384)*384;y<center.y+Y;y+=384){C.moveTo(0,my(y));C.lineTo(w,my(y))}
  C.stroke();C.restore()
 }
 for(let t of page.sites){
  let x=mx(t.x),y=my(t.y),empty=g.taken[t.id]
  if(x<0||y<0||x>w||y>h)continue
  if(large){
   C.save();if(empty)C.globalAlpha=.55;image(S.chest,x,y,22,20,.5);C.restore()
   text(empty&&t.v!==1?'At dawn':t.name,clamp(x,48,w-48),y>h-25?y-13:y+21,empty?'#fffac4':'#ffdf9b',12)
  }else oval(x,y,3.3,3.3,empty?'#938365':'#ffd473','#39261e',1)
 }
 for(let [j,t] of Pine.sites.entries()){
  let x=mx(t.x),y=my(t.y),taken=g.taken[nodes.find(n=>n.k==='cache'&&n.v===j).id]
  if(x<0||y<0||x>w||y>h)continue
  if(large){
   image(S.chest,x,y,23,20,.5);text(t.name,clamp(x,38,w-38),y+(j===2&&!g.companion.recruited?36:23),'#fff4d8',13)
   if(taken)text('At dawn',x,y-14,'#fffdc3',12)
   else t.loot.slice(4).forEach((count,i)=>{if(count)image(I[Pine.resourceIcons[i+4]],x+(i-1)*15,y-21,17,17,.5)})
  }else oval(x,y,3.2,3.2,taken?'#9b9775':'#ffcd63','#312526',1)
 }
 for(let t of Pine.places){
  let x=mx(t.x),y=my(t.y)
  if(x<0||y<0||x>w||y>h)continue
  oval(x,y,large?6:3,large?6:3,t.tone,'#37242a',1.5)
  if(large)text(t.tag,clamp(x,28,w-28),y+18,'#fffbc8',12)
 }
 const edge=(o,pad)=>{
  let x=mx(o.x),y=my(o.y),r=Math.max(1,Math.abs(x-w*.5)/(w*.5-pad),Math.abs(y-h*.5)/(h*.5-pad))
  return {x:w*.5+(x-w*.5)/r,y:h*.5+(y-h*.5)/r,away:r>1}
 }
 if(large)for(const lake of Pine.land.water.valley()){
  const x=mx(lake.x),y=my(lake.y)
  if(x>30&&x<w-30&&y>20&&y<h-20)text(lake.name,x,y+3,'#d7fbff',11)
 }
 for(const b of g.walls)if((b.s>=21&&b.s<=26||b.s===33||b.s===43||b.s===44)){
  const x=mx(b.x),y=my(b.y)
  if(x<0||y<0||x>w||y>h)continue
  if(large)image(I['gear'+b.s],x,y,b.s===22?20:13,b.s===22?20:13,.62)
  else oval(x,y,b.s===22?2.8:1.4,b.s===22?2.8:1.4,b.s===22?'#ffc866':'#ffdcc0','#5c3427',.55)
 }
 const visitor=!g.companion.recruited&&Pine.companionAt(g)
 if(visitor){
  const x=mx(visitor.x),y=my(visitor.y)
  if(x>=0&&y>=0&&x<w&&y<h){
   const size=large?6:3
   poly([x,y-size*1.35,x+size,y,x,y+size*1.35,x-size,y],'#77f6e8','#143831',1.3)
  }
 }
 for(let t of pins)if(t){const a=edge(t,large?12:6);oval(a.x,a.y,large?11:5,large?11:5,null,'#fff68e',1.8)}
 if(g.base.built){
  const a=edge(Pine.pad(g.base),large?16:8)
  image(S.lodge[g.base.lvl-1]||S.tent,a.x,a.y,large?26:14,large?26:14,.6)
  if(large&&a.away)text('Home',clamp(a.x,20,w-20),a.y>h-27?a.y-13:a.y+17,'#ffe6bc',12)
 }
 for(let e of g.enemies)if(!e.z)oval(mx(e.x),my(e.y),large?4:2.5,large?4:2.5,'#fc6766','#521b26',1)
 g.p.forEach((q,i)=>{
  const o=q.z?Pine.entry(g,q.z,q):q,a=edge(o,large?10:5),r=large?6:4
  oval(a.x,a.y,r,r,i?'#72e6f5':'#fff7cf','#382026',1.8)
  if(large)text('P'+(i+1),a.x,a.y>21?a.y-9:a.y+19,'#fffed6',12)
 })
 C=ctx
}
return {slots,nearSlot,wall,smooth,mapCenter,render,locate,hitPiece,input,target,targetBuilding,targetHero,targetEnemy,targetResident,door,mini,fx,reset,front,cycleZoom,project:(x,y)=>[U(x,y),V(x,y)],inverse}
})()
