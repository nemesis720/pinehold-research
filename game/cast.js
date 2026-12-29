/* People, enemies and animals. Every sheet holds finished pixel frames for five
   directions. The other three are the same frames mirrored. */
const Cast=(()=>{
const all=[],names=['Survivor','Medic','Scavenger','Soldier','Scientist','Hunter','Lumberjack','Biker','Brute','Screamer','Spitter','Thorn King','Walker','Runner','Crawler','Bloater','Rat King','Weaver','Captain','Reaper','Fox','Raccoon','Raven','Rooster','Butcher','Nurse','Warden','Driller','Female Survivor','Rat King','Iron Warden','Grim Harvester','Farmer','Merchant','Blacksmith','Cook','Fisherman','Child'];
const boss=62,pictures={},models=Object.keys(SkinSheets)
function load(name){
 const image=new Image();pictures[name]=image
 return new Promise((ok,bad)=>{image.onload=()=>{image.painted=true;ok(image)};image.onerror=()=>bad(Error(name+' failed to load'));image.src=Media[name]})
}
function canvas(w,h=w){let e=document.createElement('canvas');e.width=w;e.height=h;return e}
// Portraits are cut from the front frame, so they always match the figure.
function portraits(a,sheet,rect){
 const [x,y,w,h]=rect,icon=canvas(96),card=canvas(320),d=icon.getContext('2d'),c=card.getContext('2d')
 const bg=d.createLinearGradient(0,0,0,96);bg.addColorStop(0,'#f3b955');bg.addColorStop(1,'#a25828');d.fillStyle=bg;d.fillRect(0,0,96,96)
 d.imageSmoothingEnabled=c.imageSmoothingEnabled=false
 const s=h>60?2:w>34?2.5:3,k=Math.max(1,Math.floor(Math.min(300/w,300/h)))
 d.drawImage(sheet,x,y,w,h,Math.round(48-w*s/2),h<24?Math.round(52-h*s/2):9,w*s,h*s)
 c.drawImage(sheet,x,y,w,h,Math.round(160-w*k/2),Math.round(300-h*k),w*k,h*k)
 a.icon=icon.toDataURL();a.card=card.toDataURL();a.pic=card
}
function prep(){
 for(const a of Frames){all[a.id]={...a,name:names[a.id]};portraits(all[a.id],pictures['actor'+a.id],a.rects[0])}
}
const ready=Promise.all(['highlands','camp','objects','defenses','quarry',...Frames.map(a=>'actor'+a.id),...Object.keys(Media).filter(k=>k.startsWith('coat')||k==='tools'),...models.flatMap(m=>['skin-'+m,'mask-'+m]),...Object.keys(Models).map(n=>'p'+n)].map(load)).then(prep)
// Outfits are painted once from the model's sheet and its map of materials.
const PARTS={skin:1,hair:2,shirt:3,pants:4,boots:5,pack:6},dressed=new Map(),base={}
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16))
function material(m){
 if(base[m])return base[m]
 const im=pictures[+m?'actor'+m:'skin-'+m],w=im.width,h=im.height,read=p=>{const e=canvas(w,h),c=e.getContext('2d',{willReadFrequently:true});c.drawImage(p,0,0);return c.getImageData(0,0,w,h)}
 const color=read(im),mask=read(pictures[+m?'coat'+m:'mask-'+m]),id=new Uint8Array(w*h),sum=new Float64Array(16),n=new Float64Array(16)
 for(let i=0;i<w*h;i++){
  id[i]=Math.round(mask.data[4*i]/16)
  if(color.data[4*i+3]){sum[id[i]]+=.3*color.data[4*i]+.59*color.data[4*i+1]+.11*color.data[4*i+2];n[id[i]]++}
 }
 return base[m]={w,h,color,id,mean:Array.from(sum,(v,i)=>v/Math.max(1,n[i]))}
}
function dress(m,outfit){
 const {w,h,color,id,mean}=material(m),o=Skins.find(outfit),paint={}
 for(const [k,i] of Object.entries(PARTS))if(o[k])paint[i]=hex(o[k])
 const out=canvas(w,h),c=out.getContext('2d'),im=c.createImageData(w,h),d=im.data
 d.set(color.data)
 for(let i=0;i<w*h;i++){
  const q=paint[id[i]]
  if(!q||!d[4*i+3])continue
  // Keep the light and shade of the original, on the new color.
  const v=(.3*d[4*i]+.59*d[4*i+1]+.11*d[4*i+2])/mean[id[i]],s=.35+.65*v
  for(let k=0;k<3;k++)d[4*i+k]=Math.min(255,s>1?q[k]+(255-q[k])*(s-1)*.8:q[k]*s)
 }
 c.putImageData(im,0,0);return out
}
const modelOf=q=>SkinSheets[q?.skin]?q.skin:q?.avatar===1?'f':'m'
function player(q){
 const m=modelOf(q),outfit=q?.outfit||'classic',key=m+'/'+outfit
 let a=dressed.get(key)
 if(!a){
  const meta=SkinSheets[m],sheet=dress(m,outfit)
  a={skin:m,outfit,sheet,meta,name:'Survivor',height:meta.height/Pixel.PX,rects:meta.rects,...meta.frames}
  portraits(a,sheet,meta.rects.body[0]);dressed.set(key,a)
 }
 return a
}
function choose(id){return id===28?player({avatar:1}):all[id]||player({})}
// One of the people from the cast in another outfit, for ordinary townsfolk.
function neighbor(id,outfit){
 if(!pictures['coat'+id]||!outfit||outfit==='classic')return all[id]
 const key=id+'/'+outfit
 let a=dressed.get(key)
 if(!a){a={...all[id],tint:dress(id,outfit)};portraits(a,a.tint,a.rects[0]);dressed.set(key,a)}
 return a
}
// Someone drawn from a record: a Survivor with a look, or a fixed character.
const who=q=>q.body?neighbor(q.body,q.outfit):q.avatar!=null||q.skin?player(q):choose(q.id)
function enemyKey(q){
 if(q.art!=null)return q.art
 let k=q.k,j=q.id,z=Delves.family(q.z);
 if(q.boss)return z===6?11:30
 if(z===2)return k===4?24:25;
 if(z===3)return k===1?13:24;
 if(z===4)return k===2?26:k===1?13:18;
 if(z===5)return k===2?26:k===5?10:12;
 if(z===6)return k===3?19:k===4?17:k===5?19:k===1?9:k===2?26:k===0?16:18;
 if(z===7)return k===2?26:k===4?17:k===5?19:k===1?13:k===0?27:18;
 return Pine.kinds[k]?.art??[j%4===0?9:12,13,8,11,14,j%2?15:10][k]??12
}
const enemy=q=>choose(enemyKey(q))
const facing=new WeakMap()
/* Draw at the context's origin. The figure lands on whole pixels and keeps its
   own size, unless a preview asks for another height. */
function draw(c,a,q,t,hero,fall=0,override){
 let dx=q.vx??.31,dy=q.vy??1;
 // Camera projection of the heading, before floor foreshortening.
 let rad=q.heading??Math.atan2(dx-dy,dx+dy);
 let angle=Math.abs(rad)*4/Math.PI,d=Math.min(4,Math.round(angle));
 if(q.heading==null&&(hero||q.k!==undefined||q.role!==undefined)){
  // Avoid toggling poses when a thumb rests between two directions.
  const old=facing.get(q)
  if(old!==undefined&&Math.abs(old-angle)<.60&&!q.swing&&!q.attack)d=old
  facing.set(q,d)
 }
 const skin=!!a.sheet,tool=skin&&q.tool>=0?Pine.tools[q.tool]?.art:null,shoot=skin&&!!Pine.tools[q.tool]?.ranged
 let hit=hero||skin?(q.swing||0)/.205:(q.attack||0)/.26
 hit=Math.max(0,Math.min(1,hit))
 const run=(hero?q.step>0:q.moving)&&!fall&&!q.dead,phase=((q.step||0)/6.2831853%1+1)%1,hits=skin?a.slash:a.attack
 let frame=0
 if(hit>0&&hits){
  const f=1-hit
  frame=shoot?1+a.walk+a.slash+Math.min(a.shoot-1,Math.floor(f*a.shoot)):1+a.walk+Math.min(hits-1,Math.floor(f*hits))
 }else if(run)frame=1+Math.floor(phase*a.walk)
 else if(!q.dead&&!fall){
  const beat=(t*.55+(q.id||0)*.31)%1
  if(skin)frame=beat<.4?0:beat<.5||beat>.9?a.walk+a.slash+a.shoot+2:a.walk+a.slash+a.shoot+1
  else if(a.idle&&beat>.5)frame=1+a.walk+a.attack
 }
 if(q.dead>0)fall=1;
 const per=skin?1+a.walk+a.slash+a.shoot+a.idle:1+a.walk+a.attack+(a.idle?.length||0)
 const m=c.getTransform(),size=override?override/a.height:1,k=m.a/Pixel.PX*size
 c.save();c.setTransform(k,0,0,k,Math.round(m.e),Math.round(m.f));c.imageSmoothingEnabled=false
 if(fall){c.rotate(-1.45*fall);c.scale(1,.96-.44*fall)}
 if(rad>0&&d>0&&d<4)c.scale(-1,1);
 const sheet=skin?a.sheet:a.tint||pictures['actor'+a.id],i=d*per+frame
 const layers=!skin?[a.rects[i]]:[a.rects.body[i],...(q.packShown===false?[tool&&a.rects[tool][i]]:d<3?[a.rects.pack[i],tool&&a.rects[tool][i]]:[tool&&a.rects[tool][i],a.rects.pack[i]])]
 const paint=()=>{for(const r of layers)if(r)c.drawImage(sheet,r[0],r[1],r[2],r[3],r[4],r[5],r[2],r[3])}
 paint()
 if(q.hurt>0&&q.hurt<=.15){c.globalCompositeOperation='lighter';c.globalAlpha*=.6;paint()}
 c.restore();
}
return {ready,all,names,models,choose,who,enemy,enemyKey,player,boss,draw,pictures,canvas}
})();
