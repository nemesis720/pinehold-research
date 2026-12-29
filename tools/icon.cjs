const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs')
async function icon(){
 let c=createCanvas(256,256),b=c.getContext('2d'),im=await loadImage(fs.readFileSync('game/media/cards.webp'));
 let g=b.createLinearGradient(0,0,0,256);g.addColorStop(0,'#f3da8c');g.addColorStop(.6,'#cd8845');g.addColorStop(1,'#83432a');b.fillStyle=g;b.fillRect(0,0,256,256)
 b.drawImage(im,44,0,225,225,0,6,256,256);b.strokeStyle='#42231b';b.lineWidth=9;b.strokeRect(0,0,256,256);b.lineWidth=4;b.strokeStyle='#ffd569';b.strokeRect(7,7,242,242)
 fs.writeFileSync('android/res/drawable-nodpi/launcher.png',c.toBuffer('image/png'))
}
icon()
