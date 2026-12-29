/* The pixel look. Everything in the world is drawn at PX art pixels per world
   unit, from one shared palette, then shown at a whole multiple of the screen. */
const Pixel=(()=>{
const PX=1.27,INK=[43,27,33]
function table(colors){
 // Nearest color for every 5 bit RGB triple.
 const lut=new Uint8Array(32768*3)
 for(let i=0;i<32768;i++){
  const r=(i>>10)*8+4,g=(i>>5&31)*8+4,b=(i&31)*8+4
  let best=1e9,at=0
  for(let j=0;j<colors.length;j++){
   const c=colors[j],x=(c[0]-r)*.55,y=(c[1]-g)*.77,z=(c[2]-b)*.42,d=x*x+y*y+z*z
   if(d<best){best=d;at=j}
  }
  lut.set(colors[at],i*3)
 }
 return lut
}
function snap(d,lut){
 for(let i=0;i<d.length;i+=4)if(d[i+3]){
  const k=((d[i]>>3)<<10|(d[i+1]>>3)<<5|d[i+2]>>3)*3
  d[i]=lut[k];d[i+1]=lut[k+1];d[i+2]=lut[k+2]
 }
}
let lut=null
const colors=()=>lut||(lut=table(Palette))
const work=document.createElement('canvas'),wc=work.getContext('2d',{willReadFrequently:true})
// Resample a picture to w x h pixels: average, sharpen, snap, then ink its edge.
function art(source,sx,sy,sw,sh,w,h,{ring=true,mirror=false,edge=112,own=false}={}){
 const S=3,W=w+2,H=h+2
 if(work.width<w*S)work.width=w*S
 if(work.height<h*S)work.height=h*S
 wc.setTransform(1,0,0,1,0,0);wc.clearRect(0,0,w*S,h*S)
 wc.imageSmoothingEnabled=true;wc.imageSmoothingQuality='high'
 if(mirror){wc.translate(w*S,0);wc.scale(-1,1)}
 wc.drawImage(source,sx,sy,sw,sh,0,0,w*S,h*S)
 const a=wc.getImageData(0,0,w*S,h*S).data,rgb=new Float32Array(W*H*3),on=new Uint8Array(W*H)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let r=0,g=0,b=0,s=0
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){
   const k=((y*S+j)*w*S+x*S+i)*4,q=a[k+3];r+=a[k]*q;g+=a[k+1]*q;b+=a[k+2]*q;s+=q
  }
  if(s<edge*S*S)continue
  const o=(y+1)*W+x+1;on[o]=1;rgb[3*o]=r/s;rgb[3*o+1]=g/s;rgb[3*o+2]=b/s
 }
 const out=document.createElement('canvas');out.width=W;out.height=H
 const c=out.getContext('2d'),im=c.createImageData(W,H),d=im.data,t=colors()
 for(let o=0;o<W*H;o++){
  if(on[o]){
   for(let k=0;k<3;k++){
    let n=0,s=0
    for(const q of [o-1,o+1,o-W,o+W])if(on[q]){n++;s+=rgb[3*q+k]}
    const v=rgb[3*o+k];d[4*o+k]=Math.max(0,Math.min(255,n?v+(own?.18:.42)*(v-s/n):v))
   }
   d[4*o+3]=255
  }
 }
 // Rooms keep the colors they were painted in. The shared palette would push
 // their soft greys toward green.
 if(!own)snap(d,t)
 if(ring)for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const o=y*W+x
  if(on[o])continue
  if(x&&on[o-1]||x<W-1&&on[o+1]||y&&on[o-W]||y<H-1&&on[o+W]){d[4*o]=INK[0];d[4*o+1]=INK[1];d[4*o+2]=INK[2];d[4*o+3]=255}
 }
 c.putImageData(im,0,0)
 return out
}
return {PX,art,snap,table,colors}
})()
