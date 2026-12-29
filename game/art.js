/* Atlas regions are bounds in the original transparent sheets. */
const Art=(()=>{
const {canvas,pictures}=Cast;
const groups=[
 ['pine',29,0,316,358],['oak',369,1,352,357],['bush',739,70,329,250],['rock',1092,65,348,254],
 ['chest',55,422,257,245],['torch',440,366,213,334],['logs',733,409,337,265],['fire',1100,356,329,333],
 ['tent',9,754,351,294],['house',722,721,365,360],['tower',1144,698,253,383]
]
const objects=[
 ['bed',23,16,289,292],['hearth',336,0,258,312],['tank',665,6,222,304],['work',948,20,293,292],
 ['clinic',18,312,292,314],['gen',330,323,279,294],['turret',636,320,271,301],['farm',933,329,320,278],
 ['mill',11,644,298,285],['crystal',343,627,237,301],['spikes',616,664,319,249],['ore',944,633,299,295],
 ['stump',22,982,291,230],['sign',365,949,204,293],['bunker',585,940,350,308],['mine',937,942,314,309]
]
const sprites={},icons={}
const gears=['axe','f_rail','spikes','tower','mill','crystal','hammer','turret','clinic','work','gen','farm','tent','cistern','derrick','fire','torch','press','coil','path','gatehouse',...Town.catalog.map(q=>q.key)]
const props=()=>[...Pine.sites.flatMap((s,i)=>s.kind==='quarry'?[
  ['torch',s.x-19,s.y+28],['sign',s.x+66,s.y+20],['logs',s.x-34,s.y+36]
 ]:[['ruin',s.x-12,s.y-14,i],['torch',s.x-36,s.y+14],['sign',s.x+53,s.y+11],['logs',s.x-58,s.y+17]])].map(([k,x,y,v=0])=>({k,x,y,v}))
function part(name,src,x,y,w,h){
 let e=canvas(w,h);e.getContext('2d').drawImage(pictures[src],x,y,w,h,0,0,w,h);sprites[name]=e
}
function svg(name,content){
 let e=canvas(108),c=e.getContext('2d'),im=new Image();icons[name]=e;
 const xml='<svg xmlns="http://www.w3.org/2000/svg" width="108" height="108" viewBox="0 0 32 32"><g stroke="#391f22" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="#ffdf93">'+content+'</g></svg>';
 return new Promise((yes,no)=>{im.onload=()=>{c.drawImage(im,0,0);yes()};im.onerror=no;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml)})
}
async function init(){
 await Cast.ready;
 for(let j=0;j<12;j++)part(['snowpine','spruce','snowoak','honey','maple','lilac','peak','step','crag','snowpeak','quartz','scree'][j],'highlands',j%3*320,Math.floor(j/3)*320,320,320)
 for(let [k,...b] of groups)part(k,'camp',...b);
 for(let [k,...b] of objects)part(k,'objects',...b);
 // The quarry painting has a white colour key. Read it once into the
 // runtime sprite cache. The full sheet stays unchanged in sources.
 for(let [key,x,y,w,h] of [['ledge',25,51,595,485],['vein',663,72,546,455],
    ['cart',78,698,475,492],['hoist',645,635,560,585]]){
  part(key,'quarry',x,y,w,h)
  const c=sprites[key].getContext('2d'),bitmap=c.getImageData(0,0,w,h),d=bitmap.data
  for(let i=0;i<d.length;i+=4){
   const m=Math.min(d[i],d[i+1],d[i+2])
   if(m>194)d[i+3]=Math.min(255,(242-m)*5.32)
  }
  c.putImageData(bitmap,0,0)
 }
 // New materials reuse the hand-painted sheet with their own colors.
 function recolor(name,from,fn){
  const src=sprites[from],e=canvas(src.width,src.height),c=e.getContext('2d')
  c.drawImage(src,0,0)
  const im=c.getImageData(0,0,e.width,e.height),d=im.data
  for(let i=0;i<d.length;i+=4)if(d[i+3]){
   const q=fn(d[i],d[i+1],d[i+2],(i/4)%e.width/e.width,Math.floor(i/4/e.width)/e.height);d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2]
  }
  c.putImageData(im,0,0);sprites[name]=e
 }
 const lum=(r,g,b)=>.3*r+.59*g+.11*b
 recolor('coal','ore',(r,g,b)=>{
  // The orange veins turn into glossy coal, the stone into dark slate.
  const l=lum(r,g,b)
  if(r>b*1.45&&r>95){const k=Math.max(0,l-120)*1.25;return [24+k*.8,24+k*.86,34+k]}
  return [l*.62+8,l*.62+9,l*.68+14]
 })
 recolor('clay','rock',(r,g,b)=>{
  const l=lum(r,g,b)
  return g>r*1.04&&g>b*1.2?[r,g,b]:[Math.min(255,l*1.24+26),l*.72+10,l*.5+6]
 })
 recolor('flax','bush',(r,g,b)=>{
  // Red berries become blue flowers on lighter leaves.
  if(r>g*1.35&&r>90){const l=Math.max(r,g,b)/255;return [92*l+40,122*l+34,238*l+10]}
  return [Math.min(255,r*1.06+8),Math.min(255,g*1.07+10),b*1.1+16]
 })
 const glyphs={
 brick:'<path fill="#b9513a" d="m3 20 9-5 9 5-9 5Z"/><path fill="#8f3a2f" d="m3 20 9 5v5l-9-5Z"/><path fill="#d56a49" d="m12 25 9-5v5l-9 5Z"/><path fill="#c85a40" d="m11 11 9-5 9 5-9 5Z"/><path fill="#98402f" d="m11 11 9 5v5l-9-5Z"/><path fill="#e07a55" d="m20 16 9-5v5l-9 5Z"/>',
 steel:'<path fill="#dcecf5" d="m3 19 16-9 9 4-16 9Z"/><path fill="#7d93a8" d="m3 19 9 4v6l-9-4Z"/><path fill="#a5bccd" d="m12 23 16-9v6l-16 9Z"/><path stroke="#fff" fill="none" d="m9 19 10-5.500"/>',
 cloth:'<path fill="#e9d9bd" d="M5 9q11-7 22 0v16q-11 6-22 0Z"/><path fill="#c9a77c" d="M5 9q11 7 22 0-11-7-22 0Z"/><path fill="none" stroke="#a8794f" d="M5 16q11 7 22 0M5 21q11 7 22 0"/>',
 fiber:'<path fill="none" stroke="#9db658" stroke-width="2.600" d="M10 30Q8 18 6 8m9 22q0-14 0-25m6 25q2-12 6-21"/><path fill="#7fa0f2" d="m6 8-4-3 4-4 4 4Zm9-3-4-3 4-1 4 2Zm12 4-4-3 4-4 3 4Z"/><path fill="#d8a45a" d="M8 20h16l-1 5H9Z"/>',
 coin:'<circle cx="16" cy="16" r="13" fill="#f3b63c"/><circle cx="16" cy="16" r="9" fill="#ffd768"/><path fill="#c9822c" stroke-width="1" d="m16 9 5 11h-4v4h-2v-4h-4Z"/>',
 pickaxe:'<path fill="#c87537" d="M3 26 22 5l4 3L7 30Z"/><path fill="#98b5bd" d="M4 4Q18 1 26 12q5 7 3 17l-6-11L12 8Z"/><path fill="#fff1c5" stroke="none" d="M6 4q18 0 22 19L24 15 13 6Z"/><path fill="#f1ad4c" d="m14 9 4-5 8 7-5 5Z"/>',
 bat:'<path fill="#b76934" d="m3 26 9-9L22 3Q26 0 30 5L29 9 15 21 6 30Z"/><path fill="#f2b965" stroke="none" d="m11 21 12-17q4-2 5 1L15 18Z"/><path fill="#5d4239" d="m3 25 6-6 5 4-7 7Z"/><path stroke="#ffe094" d="m6 24 3 3m-1-5 3 3"/><path fill="#535366" d="m18 8 2-3 7 7-3 2Z"/>',
 sword:'<path fill="#7fb4cc" d="m7 18 15-15 8-1-1 9-15 14Z"/><path fill="#fcffff" stroke="none" d="m9 18 14-14 5-1-16 18Z"/><path fill="#8d4633" d="m2 27 9-9 4 4-9 9Z"/><path fill="#f1ad4c" d="m4 15 4-1 10 10-1 4-3-4-7-6Z"/><circle cx="11" cy="21" r="2.6" fill="#75e5c5"/>',
 spear:'<path fill="#b8713a" d="m2 28 17-17 3 3L5 31Z"/><path fill="#c4d6de" d="m17 12 2-6L30 2l-4 11-6 2Z"/><path fill="#fff" stroke="none" d="m19 11 2-4 7-4-7 9Z"/><path fill="#f0b23f" d="m15 13 2-2 4 4-2 2Z"/>',
 bow:'<path fill="none" stroke="#f6ead0" stroke-width="1.300" d="M9 3v26"/><path fill="#c27a3e" d="M8 2q19 1 17 14T8 30l-1-3q13-1 13-11T7 5Z"/><path fill="#f0c98a" d="m2 14.500 20 0v3l-20 0Z"/><path fill="#c4d6de" d="m21 12 9 4-9 4 2-4Z"/>',
 warhammer:'<path fill="#a8623a" d="m3 28 14-16 4 4L7 31Z"/><path fill="#8fa3b1" d="M13 4 20 1l11 11-3 7-5 1L12 9Z"/><path fill="#eaf4f6" stroke="none" d="m14 5 5-2 10 10-1 3Z"/>',
 emberblade:'<path fill="#ff7a2e" d="m7 20 16-17 7-1-1 7-17 16Z"/><path fill="#ffe27a" stroke="none" d="m9 21 15-16 3-1-1 3-15 15Z"/><path fill="#4c3440" d="m2 28 7-7 3 3-7 7Z"/><path fill="#f0b23f" d="m5 17 3-1 9 9-1 3-4-3-6-5Z"/>',
 storm:'<path fill="none" stroke="#dffaff" stroke-width="1.300" d="M9 3v26"/><path fill="#4a86d8" d="M8 2q19 1 17 14T8 30l-1-3q13-1 13-11T7 5Z"/><path fill="#8fe6ff" d="m14 8 12 0-6 6h7L13 26l4-9h-6Z"/>',
 root:'<path fill="#5a3a52" d="m3 28 14-16 4 4L7 31Z"/><path fill="#6fae4a" d="M13 4 20 1l11 11-3 7-5 1L12 9Z"/><path fill="#c58cff" d="m20 1 11 11-2 4-13-13Z"/><path fill="none" stroke="#2f5a2a" d="m14 8 9 9m-5-12 8 9"/>',
 frost:'<path fill="#4f6fa8" d="m2 28 15-15 3 3L5 31Z"/><path fill="#9fe4ff" d="m15 13-2-6 7 1L30 2l-6 10 1 7-6-2Z"/><path fill="#fff" stroke="none" d="m18 12 3-3 6-4-6 7Z"/>',
 armor:'<path fill="#8c5a3a" d="M9 3q7 5 14 0l7 5-3 7-3-1v15H8V14l-3 1-3-7Z"/><path fill="#c4d3d7" d="M11 9q5 3 10 0v14q-5 5-10 0Z"/><path fill="none" d="M16 11v14"/>',
 shield:'<path fill="#b06a38" d="M16 2q6 4 12 3 1 17-12 25Q3 22 4 5q6 1 12-3Z"/><path fill="#3f9aa0" d="M16 6q4 2.500 8 2.500Q24 20 16 26Q8 20 8 8.500q4 0 8-2.500Z"/><path fill="#ffd768" d="m16 10 2 4 4 .5-3 3 .7 4.500L16 20l-3.700 2 .7-4.500-3-3 4-.5Z"/>',
 boots:'<path fill="#8a4f2e" d="M8 3h9v15l10 4q4 2 3 7H7Z"/><path fill="#c98a52" d="M7 3h11v5H7Z"/><path fill="#4c3440" d="M6 26h25v4H6Z"/>',
 crew:'<path fill="#e29b53" d="M1 29q0-11 9-11t9 11Z"/><path fill="#5d8a44" d="M15 29q0-13 9-13 8 0 7 13Z"/><circle cx="10" cy="10" r="6" fill="#ffd9a8"/><circle cx="23" cy="9" r="5.500" fill="#ffc48a"/><path fill="#6b3f22" d="M4 9q0-7 6-7t6 7q-6-4-12 0Zm14-1q0-6 5-6t6 6q-6-3-11 0Z"/>',
 city:'<path fill="#e9d9bd" d="M3 15h11v15H3Zm13-6h13v21H16Z"/><path fill="#227a7e" d="m1 15 7.500-8 7.500 8Zm13-6 8.500-7L31 9Z"/><path fill="#ffb84d" d="M6 19h4v4H6Zm14-6h4v5h-4Zm0 9h5v8h-5Z"/>',
 journey:'<path fill="#f3e2b8" d="M5 3h20q4 0 3 5l-3 0v18q0 4-4 4H5q3-1 3-5V8q0-5-3-5Z"/><path fill="none" stroke="#a8623a" stroke-width="2" d="m11 11 2 2 3-4m3 3h4M11 19l2 2 3-4m3 3h3"/>',
 wardrobe:'<path fill="#c8472f" d="M10 4q6 5 12 0l8 6-4 6-3-2v15H9V14l-3 2-4-6Z"/><path fill="#ffd768" d="M9 21h14v3H9Z"/>',
 flame:'<path fill="#ff7a2e" d="M17 1q1 7 6 11 6 5 3 12-3 7-11 7T5 23q-1-6 4-11 1 4 4 5-1-10 4-16Z"/><path fill="#ffe27a" stroke="none" d="M16 15q5 5 4 9-1 5-5 5t-5-5q0-3 2-5 1 2 3 2-1-3 1-6Z"/>',
 arrow:'<path fill="#c27a3e" d="m4 26 18-18 3 3L7 29Z"/><path fill="#dfeaf0" d="M19 6 30 2l-4 11Z"/><path fill="#e8574a" d="m2 24 5-5 1 4 4 1-5 6-1-4Z"/>',
 eclipse:'<circle cx="16" cy="16" r="14" fill="#ff9a3c" stroke="none"/><circle cx="16" cy="16" r="12" fill="#ffe9a8" stroke="none"/><circle cx="16" cy="16" r="10.500" fill="#120a18"/><circle cx="24" cy="8" r="2.500" fill="#fff" stroke="none"/>',
 fist:'<path fill="#ed9859" d="m5 23-2-9 1-5 4-1 1-4 5 1 3-2 5 2 4 1 3 4-2 11-6 7-12-1Z"/><path fill="#ffc481" d="M8 8v7l5-1 1-9m-1 9 6 1 2-10m-2 10 5 1 2-10M4 17l5-6 10 5-3 4-6-2-2 5"/><path fill="#9a5033" d="m6 24 17 2-2 4-13-1Z"/>',
 axe:'<path fill="#c37836" d="M3 26 20 6l4 3L7 30Z"/><path fill="#c4d3d7" d="m12 9 6-7 7 6 5 2q0 8-9 12l-4-8Z"/><path fill="#fff7d4" d="M29 10q-1 6-9 9l1 3q9-4 9-12Z"/>',
 hammer:'<path fill="#be7236" d="m4 26 14-18 5 4L9 30Z"/><path fill="#efba62" d="m10 5 5-4 5 3 7 6 3 5-6 5-4-3-1-3-5-4Z"/><path fill="#fff8cd" d="m24 8 4 3-5 6-3-3Z"/>',
 build:'<path fill="#e8ba68" d="m4 27 5-9 15-15 5 5-16 16-9 3Z"/><path fill="#f9ce73" d="M2 9 8 3l21 21-6 6Z"/><path fill="none" d="m8 9 3-3m0 6 2-2m1 5 3-3m0 6 2-2m1 5 3-3m0 6 2-2"/>',
 pack:'<rect x="11" y="2" width="10" height="8" rx="3" fill="#ad6b37"/><rect x="5" y="6" width="22" height="24" rx="6" fill="#b26932"/><rect x="6" y="6" width="20" height="11" rx="4" fill="#dc9149"/><rect x="9" y="20" width="14" height="8" rx="2" fill="#73915a"/><rect x="13" y="13" width="6" height="7" rx="1"/>',
 skill:'<path d="m16 29 0-21m0 13-9-6m9 6 9-6M11 29h10" stroke="#fce4a4" stroke-width="3"/><path fill="#b9e58c" d="m16 1 6 6-6 7-6-7ZM2 10l8 1 1 8-8-1Zm28 0-8 1-1 8 8-1Z"/>',
 guide:'<path d="M16 7Q10 3 2 5v21q5-2 14 2 8-4 14-2V5Q20 4 16 7Z"/><path fill="none" d="M16 7v20M6 10l6 1m-6 4 6 1m8-5 6-1m-6 6 6-1"/>',
 full:'<path fill="none" d="M4 12V4h8m8 0h8v8m0 8v8h-8m-8 0H4v-8" stroke="#ffdfa3" stroke-width="3"/>',
 zoom:'<circle cx="13" cy="13" r="9" fill="none" stroke="#ffdea0" stroke-width="3"/><path d="m20 20 8 8M9 13h8m-4-4v8" stroke="#ffdea0" stroke-width="3"/>',
 heart:'<path fill="#ec4b4c" d="M16 29C-12 11 7-4 16 8 25-4 44 11 16 29Z"/><path fill="none" stroke="#ffd69b" stroke-width="2.2" d="M6 13q.5-5 5-5"/>',
 dash:'<path d="M3 4h7l10 12-10 12H3l9-12Zm11 0h7l10 12-10 12h-7l9-12Z"/>',
 sun:'<path fill="#ffab37" d="m16 1 4 6 7-2-2 7 6 4-6 4 2 7-7-2-4 6-4-6-7 2 2-7-6-4 6-4-2-7 7 2Z"/><circle cx="16" cy="16" r="8" fill="#ffed7a"/>',
 moon:'<path d="M22 3C8 17 22 22 30 19 21 39-5 25 6 9q4-7 16-6Z" fill="#b8deed"/>',
 fast:'<path d="m2 6 13 10L2 26Zm14 0 13 10-13 10Z"/>',pause:'<rect x="6" y="4" width="7" height="24" rx="2"/><rect x="19" y="4" width="7" height="24" rx="2"/>',
 group:'<path d="M2 27Q2 15 11 15t9 12Zm15-9q11-8 13 9h-8q0-5-5-9Z"/><circle cx="11" cy="9" r="6"/><circle cx="23" cy="10" r="5"/>',
 sound:'<path d="M3 11h6l8-7v24l-8-7H3Z"/><path fill="none" stroke="#ffdf93" stroke-width="2.7" d="M21 10q5 6 0 12M25 5q9 11 0 22"/>',
 mute:'<path d="M3 11h6l8-7v24l-8-7H3Z"/><path fill="none" stroke="#f88" stroke-width="3" d="m21 11 8 10m0-10-8 10"/>',
 cog:'<path d="M12 2h8v4l3 1 3-2 4 6-4 3v4l4 3-4 6-3-2-3 1v4h-8v-4l-3-1-4 2-3-6 4-3v-4l-4-3 3-6 4 2 3-1Z"/><circle cx="16" cy="16" r="5" fill="#754628"/>',
 plate:'<path d="m3 22 6-11 17-3 4 11-9 6Z" fill="#c0d0dc"/><path d="m3 22 18 3-4-11-8-3ZM17 14l9-6" fill="#8396a9"/>',
 water:'<path fill="#61c9e9" d="M16 2Q-4 27 16 30 36 27 16 2Z"/><path d="m11 20 3-6" stroke="#fff"/>',
 serum:'<path d="M11 4h10v5l5 6v12H6V15l5-6Z" fill="#ae65bf"/><path d="M10 18h12m-6-6v12" stroke="white" stroke-width="3"/>'
 };
 for(let [k,col] of Object.entries({rail:'#dd9046',log:'#b75d31',thorn:'#ad785d',iron:'#73899a',stone:'#baa296'})){
 glyphs['f_'+k]='<g fill="'+col+'"><path d="M2 14v-4l28-2v5Zm0 8v-4l28-2v5Z"/>'+[4,14,24].map(x=>'<path d="M'+x+' 29V7l3-5 3 5v22Z"/>').join('')+'</g>'
 }
 await Promise.all(Object.entries(glyphs).map(([k,g])=>svg(k,g)));
 function from(k,id){
  let m=sprites[id]||icons[id];let e=canvas(108),s=e.getContext('2d'),w=106/Math.max(m.width,m.height);s.drawImage(m,54-m.width*w*.5,54-m.height*w*.5,m.width*w,m.height*w);icons[k]=e
 }
 for(let [k,id] of Object.entries({wood:'logs',berry:'bush',iron:'ore',stone:'rock',core:'crystal',coal:'coal',clay:'clay',parts:'cog',house:'house',gate:'f_rail',food:'bush',tent:'tent'}))from(k,id)
 // Weapons look the same in menus as in the hand.
 for(const [i,k] of ['axe','pickaxe','bat','sword','spear','bow','warhammer','emberblade','storm','root','frost'].entries()){
  const e=canvas(108);e.getContext('2d').drawImage(pictures.tools,i*96,0,96,96,4,4,100,100);icons[k]=e
 }
 for(let j=0;j<13;j++)from('gear'+j,gears[j])
 for(let [j,key] of ['025','083','043','041','054','053','111','112'].entries()){
  const e=canvas(140),size=Models[key].w
  e.getContext('2d').drawImage(pictures['p'+key],0,(j===3||j===1?3:0)*size,size,size,0,0,140,140)
  icons['gear'+(j+13)]=e
 }
 // Show exactly the same models on the toolbar, in the build list and on the ground.
 function defenseIcon(key,name){
  const m=Defense.frame(name),e=canvas(128)
  e.getContext('2d').drawImage(pictures.defenses,m.sx,m.sy,m.size,m.size,0,0,128,128)
  icons[key]=e
 }
 for(const kind of ['rail','log','thorn','stone','iron','stoneBarbs','ironBarbs'])defenseIcon('f_'+kind,kind+'5')

 icons.gear1=icons.f_log
 defenseIcon('gear2','spikes');for(const k of Defense.traps.slice(1))defenseIcon(k,k)
 for(let j=0;j<5;j++)icons['moon'+j]=icons.moon;
 icons.gear8=frame('hospital');icons.gear10=frame('powerhouse');icons.gear17=frame('press')
 function frame(key,t=0){
  const w=Models[key].w,e=canvas(224)
  e.getContext('2d').drawImage(pictures['p'+key],0,t*w,w,w,0,0,224,224)
  return e
 }
 for(const [i,key] of ['hospital','mart','outpost','bunker','crypt','mine'].entries())sprites['place'+(i+2)]=frame(key)
 sprites.lodge=['120','lodge','hall','keep','citadel'].map(key=>frame(key))
 for(const [i,key] of ['lodge','hall','keep','citadel'].entries())sprites['lodge'+(i+2)]=sprites.lodge[i+1]
 icons.fire=icons.flame
 for(const [id,key] of [[17,'press'],[18,'coil'],[12,'121']])icons['gear'+id]=frame(key)
 Town.catalog.forEach((t,i)=>{icons['gear'+(21+i)]=frame(t.key)})
 sprites.press=icons.gear17;sprites.coil=icons.gear18
 // Only the sliced images and the defense sheet are still needed.
 for(const sheet of ['camp','objects','highlands','quarry'])delete pictures[sheet]
 icons.charm=frame('charm',3);icons.ember=frame('core')
 icons.ironGate=frame('ironGate');icons.paving=frame('pavers')
}
return {ready:init(),icons,sprites,gears,props}
})();
