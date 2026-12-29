/* Bake the overworld's illustration and map from the simulation's river and trail data. */
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas'),sharp=require('sharp'),P=require('../game/core.js')
const {rnd,river,trails,bridges,TAU}=P
const r=rnd(45017),X=960,Y=760,S=2,W=X*S*2,H=Y*S*2
const quarry=P.sites.find(s=>s.kind==='quarry')
const c=createCanvas(W,H),b=c.getContext('2d')
const l=(a,b,m)=>a+(b-a)*m,sat=t=>Math.max(0,Math.min(t,1))
const pick=p=>p[Math.floor(r()*p.length)]
const grain=Array.from({length:65536},()=>r())
function noise(x,y,s) {
 x/=s;y/=s;let u=x|0,v=y|0,h=(u+v*256)&65535
 let m=x-u,n=y-v;m=m*m*(3-2*m);n=n*n*(3-2*n);
 return l(l(grain[h],grain[h+1&65535],m),l(grain[h+256&65535],grain[h+257&65535],m),n)
}
function oval(x,y,w,h,col,rot=0){
 b.fillStyle=col;b.beginPath();b.ellipse(x,y,w,h,rot,0,TAU);b.fill()
}
function poly(x,y,pts,col){b.beginPath();for(let i=0;i<pts.length;i+=2)b.lineTo(x+pts[i],y+pts[i+1]);b.closePath();b.fillStyle=col;b.fill()}
b.setTransform(S,0,0,S,X*S,Y*S);b.lineJoin=b.lineCap='round'
for(let j=6;j>=0;j--){
 let col='rgba(255,255,255,'+(.16+j*.011)+')';b.strokeStyle=col;
 for(let [idx,p] of trails.entries()){
  b.beginPath();p.forEach(([x,y],i)=>i?b.lineTo(x,y):b.moveTo(x,y));b.lineWidth=[26,16,23,17,15,18,17][idx]+j*3.2;b.stroke()
 }
 for(let [x,y,ax,ay] of [[-2,32,43,29],[44,44,24,20],[-94,34,47,28],...P.sites.map(s=>[s.x,s.y,44,36]),...P.places.map(s=>[s.x,s.y,54,31])])oval(x,y,ax+j*3,ay+j*2,col)
}
const data=b.getImageData(0,0,W,H),D=data.data,alpha=new Uint8ClampedArray(W*H),field=new Uint8ClampedArray(W*H)
for(let i=0;i<W*H;i++)alpha[i]=D[i*4+3]
for(let j=0;j<H;j++){
 let y=j/S-Y,stream=river(y)
 for(let i=0;i<W;i++){
  let idx=j*W+i,k=idx*4,x=i/S-X,wave=noise(i,j,16)-.5,small=noise(i,j,4)-.5,large=noise(i,j,82)-.5,mid=noise(i,j,33)-.5,soft=noise(i,j,217)-.5,grit=r()-.5
  let xi=~~(i+mid*17+wave*11+small*5),yi=~~(j+wave*16+small*9+grit*3)
  let road=sat(((alpha[yi*W+xi]||0)/255-.28+small*.41+wave*.26+grit*.08)*2.56)
  let dist=Math.abs(x-stream)+wave*2.8+mid*2.4+small*.9
  let cool=sat((dist-29)*.075),woody=sat((Math.hypot(x/1.23,y)-80)/85)
  let light=large*27+wave*7+mid*17+small*8+grit*5+soft*19+9
  let shade=light+Math.floor((large*18+mid*10+wave*5+small*5)/4)*4-woody*6
  let hue=15*(1-cool)+10*woody
  let rr=l(138+shade*1.4-hue*1.3,225+light+mid*12,road)
  let gg=l(174+shade*.93-hue*.56,167+light*1.15+mid*13,road)
  let bb=l(66+shade*.38+hue*.82,86+light*1.04+mid*11,road)
  if(dist<37) {
    let f=sat((37-dist)/4);rr=l(rr,174+light*1.4,f);gg=l(gg,128+light,f);bb=l(bb,65+light,f)
    if(dist<32.5){rr=94+light;gg=77+light;bb=58+light}
    if(dist<31.2){
      let edge=sat((dist-21)/10),t=soft*19+large*12+mid*5+wave*4
      rr=32+edge*58+t;gg=138+edge*56+t*1.7;bb=162+edge*19+t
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
  D[k]=rr;D[k+1]=gg;D[k+2]=bb;D[k+3]=255
 }
}
b.resetTransform();b.putImageData(data,0,0);b.setTransform(S,0,0,S,X*S,Y*S)
for(let t=0;t<100000;t++){
 let x=(2*r()-1)*X,y=(2*r()-1)*Y,ty=field[(~~((y+Y)*S))*W+~~((x+X)*S)]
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
for(let y=-Y;y<Y;y+=.72){
 let x=river(y)+(r()*2-1)*28;oval(x,y,.35+r()*.27,1+r()*3,pick(['#69d2d27e','#a2fae766','#186f937b','#c6ffffaa']),.8);
 if(r()<.29)for(let j of [-1,1]){
   let px=river(y)+j*(29+r()*6),w=r()*3.2+1
   oval(px,y+1,w*1.25,w*.9,'#23333577');oval(px,y,w,w*.82,'#756452');oval(px,y-.55,w*.9,w*.64,'#ab9a7b')
 }
}
for(let y of bridges){
 let x=river(y)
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
const path='game/media/'
async function build(){
 const raw=await sharp(c.toBuffer('image/png')).webp({quality:80,effort:4}).toFile(path+'forest.webp')
 for(let file of ['camp','objects','quarry'])await sharp('sources/'+file+'.png').webp({quality:94,alphaQuality:96,effort:5}).toFile(path+file+'.webp')
}
build()
