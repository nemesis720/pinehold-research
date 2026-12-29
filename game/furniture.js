/* One layout in world units for rendering, input, collision, saves and LAN. */
const Furniture=(()=>{
'use strict'
const unit=24,left=-156,top=-91
// The room grows to the right and toward the door with each shelter tier, so
// furniture never moves. From the Ranger Lodge on, stairs lead to a second floor.
const plans=[[13,8],[13,8],[15,9],[17,10],[19,11],[21,12],[11,7]] // the last one is a small workshop, see interiors.js
const size=g=>{const [cols,rows]=plans[g.base.built?g.base.lvl:0]||plans[0];return {cols,rows}}
// A town building has an upstairs when its room says so.
const hasLoft=g=>g.shop?!!g.loft:g.base.built&&g.base.lvl>=2
// Upstairs rooms: 30 at home, 1000000 and up in the town's buildings.
const UP=1000000,upper=z=>z===30||z>=UP
const STAIR={c:13,r:0,w:2,h:3}
const stairFoot=()=>({x:left+unit*(STAIR.c+1),y:top+unit*(STAIR.r+STAIR.h)+12})
const exit=g=>({x:0,y:top+unit*size(g).rows-13})
const bounds=g=>{const {cols,rows}=size(g);return {x0:left+4,x1:left+cols*unit-4,y0:top+13,y1:top+rows*unit-11}}
const floor=a=>a.f||0
const catalog=Object.create(null),tabs=['Home','Decor','Tabletop','Walls','Stored']
// Tab -1 holds pieces that belong outdoors now. Homes that own one keep it.
const order=[]
function item(tab,key,name,w,h,turn,cost,length,layer='solid',use=''){
 order.push(key)
 catalog[key]={key,name,tab,w,h,turn,cost,length,layer,use}
}
// w and h describe the footprint at model rotation zero. Length preserves the
// proportions of a model even on square footprints. The front of some sets is -X.
item(0,'022','Oak bed',2,3,0,[6],62,'solid','rest')
item(0,'021','Nightstand',1,1,3,[2],23)
item(0,'023','Bookshelf',1,2,3,[4],44)
item(0,'020','Workbench',1,2,3,[6,2],42,'solid','bench')
item(0,'024','Fireplace',2,2,3,[2,5],52,'solid','hearth')
item(0,'025','Water barrel',1,1,0,[5,1],26,'solid','tank')
item(0,'100','Oak chest',1,1,0,[8],24,'solid','store')
item(0,'035','Field chest',2,1,0,[12,0,4],32,'solid','store')
item(0,'dining','Dining table',2,1,0,[10],44)
item(0,'longtable','Feast table',3,1,0,[18,0,1],68)
item(0,'side','Round side table',1,1,0,[4],19)
item(0,'coffee','Low table',2,1,0,[7],38)
item(0,'desk','Writing desk',2,1,0,[12,0,1],44)
item(0,'dresser','Dresser',2,1,0,[12,0,2],43)
item(0,'wardrobe','Wardrobe',2,1,0,[16,0,2],50)
item(0,'openshelf','Standing shelf',2,1,0,[10],47)
item(0,'counter','Kitchen counter',2,1,0,[10,6],45)
item(0,'stove','Iron stove',1,1,0,[2,6,6],44,'solid','hearth')
item(0,'bathtub','Bathtub',2,1,0,[4,10,2],43)
item(0,'070','Low stool',1,1,0,[2],21)
item(0,'armchair','Red armchair',1,1,0,[6,0,0,0,0,0,0,0,0,0,0,6],26)
item(0,'rack','Weapon rack',2,1,0,[10,0,5],43)
item(0,'052','First aid stand',2,1,0,[3,0,1],34)
item(0,'115','Oak divider',1,2,3,[3,0,1],48)
item(1,'aquarium','Aquarium',2,1,0,[10,6,4,0,1],43)
item(1,'012','Crimson rug',6,4,0,[3,0,0,1],142,'rug')
item(1,'014','Royal rug',4,2,0,[2,0,0,1],82,'rug')
item(1,'roundrug','Round rug',3,3,0,[0,0,0,0,0,0,0,0,0,0,0,6],71,'rug')
item(1,'starrug','Night sky rug',3,2,0,[0,0,0,0,0,0,0,0,0,0,0,6],70,'rug')
item(1,'floorlamp','Floor lamp',1,1,0,[3,0,2],41)
item(1,'palm','Potted palm',1,1,0,[1,0,0,3],38)
item(1,'tree','Indoor tree',1,1,0,[2,0,0,4,0,0,0,0,0,0,3],36)
item(1,'catbed','Sleeping cat',1,1,0,[1,0,0,3,0,0,0,0,0,0,0,3],20)
item(1,'screen','Folding screen',2,1,0,[6,0,0,0,0,0,0,0,0,0,0,4],41)
item(1,'easel','Painter’s easel',1,1,0,[5,0,0,1],34)
item(1,'globe','Great globe',1,1,0,[5,0,3],29)
item(1,'telescope','Telescope',1,1,0,[4,0,5,0,1],35)
item(1,'piano','Upright piano',2,1,0,[30,0,6,0,2,0,0,0,0,0,0,0,0,0,1],42)
item(1,'clock','Grandfather clock',1,1,0,[14,0,2,0,2],46)
item(1,'trophy','Champion cup',1,1,0,[4,0,2,0,0,1],29)
item(1,'011','Potted plant',1,1,0,[1,0,0,1],22)
item(1,'105','Lantern',1,1,0,[1,0,1],21)
item(1,'053','Sun crystal',1,1,0,[0,2,0,0,0,0,1],26)
item(1,'050','Carrot box',1,1,0,[2,0,0,1],23)
item(1,'102','Firewood',1,1,0,[2],22)
item(1,'079','Rail display',2,1,0,[2,0,1],42)
item(1,'111','Wood tile',1,1,0,[1],24,'rug')
item(2,'books','Stack of books',1,1,0,[1],10,'top')
item(2,'bookrow','Row of books',1,1,0,[2],10,'top')
item(2,'bookrow2','Blue books',1,1,0,[2],10,'top')
item(2,'jars','Jam jars',1,1,0,[0,1,0,2],10,'top')
item(2,'basket','Bread basket',1,1,0,[1,0,0,2],9.5,'top')
item(2,'candles','Candles',1,1,0,[0,0,0,1],10,'top')
item(2,'tablelamp','Table lamp',1,1,0,[1,0,1],13,'top')
item(2,'vase','Vase of flowers',1,1,0,[0,0,0,2,0,0,0,0,0,0,1],15,'top')
item(2,'cactus','Little cactus',1,1,0,[0,0,0,1,0,0,0,0,0,0,1],14,'top')
item(2,'fruit','Fruit bowl',1,1,0,[1,0,0,2],11,'top')
item(2,'bread','Bread board',1,1,0,[1,0,0,2],12,'top')
item(2,'cake','Berry cake',1,1,0,[0,0,0,4],11,'top')
item(2,'teaset','Tea set',1,1,0,[1,0,0,0,0,0,0,0,0,0,2],13,'top')
item(2,'mug','Foaming mug',1,1,0,[1],8,'top')
item(2,'photo','Family picture',1,1,0,[1],10,'top')
item(2,'scrolls','Old scrolls',1,1,0,[1,0,0,1],11,'top')
item(2,'potions','Potion bottles',1,1,0,[0,1,0,2],11,'top')
item(2,'jewelbox','Jewel box',1,1,0,[2,0,2],10,'top')
item(2,'fishbowl','Goldfish bowl',1,1,0,[0,2,0,1],11,'top')
item(2,'gramophone','Gramophone',1,1,0,[3,0,4,0,1],16,'top')
item(2,'orrery','Little planets',1,1,0,[1,0,3],13,'top')
item(2,'013','Radio',1,1,3,[1,0,2],18)
item(2,'094','Tonic bottle',1,1,0,[0,0,0,1],12)
item(2,'095','Linen roll',1,1,0,[1],16)
item(2,'092','Medic case',1,1,0,[1,0,1],18)
item(2,'030','Iron pot',1,1,0,[0,0,1],17)
item(2,'032','Bucket',1,1,0,[1],16)
item(2,'034','Tool caddy',1,1,3,[2,0,1],20)
item(2,'033','Chisel set',1,1,0,[1,0,1],15)
item(2,'031','Hammer',1,1,0,[1,0,1],17)
item(2,'076','Hatchet',1,1,0,[1,0,1],19)
item(2,'090','Rucksack',1,1,3,[2,0,0,1],20)
item(2,'091','Bedroll',1,1,0,[2],21)
item(3,'shelf','Wall shelf',1,2,3,[3],42,'wall')
item(3,'shelf2','Double wall shelf',1,2,3,[5],42,'wall')
item(3,'010','Window',1,2,3,[3,0,1],48,'wall')
item(3,'015','Mountain art',1,2,3,[2],40,'wall')
item(3,'093','Trail map',1,2,3,[1],36,'wall')
item(3,'photos','Family photos',1,2,3,[3],40,'wall')
item(3,'mirror','Gilded mirror',1,1,3,[1,2,2],27,'wall')
item(3,'wallclock','Cuckoo clock',1,1,3,[4,0,1,0,1],30,'wall')
item(3,'sconce','Wall candle',1,1,3,[0,0,1,1],16,'wall')
item(3,'shield','Sun shield',1,1,3,[3,0,2],22,'wall')
item(3,'swords','Crossed swords',1,1,3,[1,0,4],27,'wall')
item(3,'herbs','Drying herbs',1,1,3,[1,0,0,2],20,'wall')
item(3,'hangplant','Hanging plant',1,1,3,[1,0,0,2],28,'wall')
item(3,'wreath','Forest wreath',1,1,3,[1,0,0,2],22,'wall')
item(3,'quilt','Patchwork quilt',1,2,3,[1,0,0,0,0,0,0,0,0,0,0,6],40,'wall')
item(3,'wallbanner','Pine banner',1,1,3,[1,0,0,0,0,0,0,0,0,0,0,4],27,'wall')
item(3,'mountfish','Prize catch',1,1,3,[2,0,0,3],20,'wall')
item(3,'pennants','Pennant string',1,2,3,[0,0,0,0,0,0,0,0,0,0,0,3],42,'wall')
item(-1,'041','Lamp post',1,1,3,[3,0,1],44)
item(-1,'073','Trail sign',1,1,3,[2],33)
item(-1,'045','Stump seat',1,1,0,[2],24)
item(-1,'112','Half gate',1,2,3,[3,1],43)
item(-1,'113','Timber arch',1,2,3,[3],54)
item(-1,'114','Low wall',1,2,3,[2,3],47)
item(-1,'110','Wood steps',2,2,3,[4],43)
item(-1,'051','Log saw',1,2,3,[4,0,2],42)
item(-1,'054','Generator',1,1,3,[2,0,3],26)
// Tab -2 only furnishes the town's own buildings.
item(-2,'083','Winch',1,1,3,[],34)
item(-2,'082','Ore pile',1,1,0,[],22)
item(-2,'081','Cart',1,1,0,[],24)
item(-2,'medbed','Hospital bed',2,3,0,[],52)
item(-2,'medcab','Medicine cabinet',2,1,0,[],76)
item(-2,'exam','Examination table',2,1,0,[],70)
item(-2,'bookcase','Full bookcase',2,1,0,[],77)
item(-2,'pantry','Pantry shelf',2,1,0,[],77)
item(-2,'reception','Reception desk',2,1,0,[],52)
item(-2,'nestbox','Nest boxes',2,1,0,[],47)
item(-2,'coalbin','Coal bin',2,1,0,[],43)
item(-2,'switchboard','Switchboard',2,1,0,[],43)
item(-2,'boiler','Generator',3,2,0,[],68)
item(-2,'eggs','Nest of eggs',1,1,0,[],9.5,'top')
item(-2,'sacks','Flour sacks',1,1,0,[],10,'top')
// Places where small things can stand: how far along the piece (-.5 to .5), how far
// up it (0 to 1), how tall and how wide a thing fits there, and how many units the
// board lies in front of the middle. Measured on the paintings: a thing must never
// be deeper than its board, or it seems to float.
const row=(y,n,step,tall=26,wide=15.5,dep=0)=>Array.from({length:n},(_,i)=>[(i-(n-1)/2)*step,y,tall,wide,dep])
const spots={
 '021':row(.97,1,0),'100':row(.93,1,0),'035':row(.93,2,.42),'070':row(.72,1,0),'020':[[-.3,.98,26],[.04,.98,26]],
 '023':[...row(.32,3,.24,10.5,9.8,2.6),...row(.84,3,.24,20,10.5,2.2)],
 dining:row(1,3,.32),longtable:row(.98,4,.235),side:row(1,1,0),coffee:row(1,3,.3),desk:row(.92,3,.32),dresser:row(1,3,.32),
 wardrobe:row(1,3,.27,20),counter:row(.86,3,.32),piano:row(1,3,.32),aquarium:row(1,2,.3),
 openshelf:[...row(.13,3,.25,10,9.2,2.3),...row(.42,3,.25,10,9.2,2.3),...row(.71,3,.25,9.4,9.2,2.3),...row(.96,3,.25,18,10.5,.4)],
 shelf:row(1,3,.32,26),shelf2:[...row(.279,3,.32,15),...row(1,3,.32,26)]
}
for(const k in spots)catalog[k].spots=spots[k]
// Things from older versions that can stand on a table as well as on the floor.
for(const k of ['011','105','053','trophy','013','094','095','092','030','032','034','033','031','076','090'])catalog[k].small=true
for(const d of Object.values(catalog))if(d.layer==='top')d.small=true
// How high wall pieces can hang, in steps the editor uses for dragging too.
const RAISE=3,HIGH=54,hang=a=>Number.isInteger(a.up)?a.up:a.key==='010'?14:21
const tall={shelf:7,shelf2:23,'010':39,'015':28,'093':28,photos:16,mirror:21,wallclock:25,sconce:13,shield:18,swords:21,herbs:16,hangplant:22,wreath:17,quilt:20,wallbanner:21,mountfish:11,pennants:13}
// Walls and floors to choose from. The first of each is the original look.
const looks={
 wall:[['Warm plaster','#f2c693'],['Forest green','#8fb08a'],['Harbor blue','#86a9bd'],['Rose','#dd9f9a'],['Cream','#f3e6cb'],['Plum','#8c6f94']],
 floor:[['Oak',['#c68452','#cf915d','#cc8850','#d8955e']],['Pale birch',['#dcb988','#e2c294','#d8b280','#e8cba0']],['Walnut',['#7d5140','#875945','#74493a','#8f604a']],['Slate',['#7f8c93','#87959b','#78858d','#8f9ca2']],['Terracotta',['#b9694c','#c17254','#b06145','#c97c5c']]]
}
// Each model has its own forward axis. Preserve occupied cells in old saves.
function facing(key,t){
 const d=catalog[key]
 if(!d||d.layer==='wall'||!Number.isInteger(t)||t<0||t>3)return t
 return (t&1)===(d.turn&1)?d.turn:(d.turn+3)%4
}
// Every home starts bare. Players craft and place everything in it.
const seed=()=>({placed:[],stored:{},next:1,rev:0,look:[0,0]})
// Homes from before 4.2 came furnished. Take away the pieces that still stand
// exactly where the game had put them and leave everything a player placed.
const issued=['012,1,1','022,2,1','021,1,1','024,5,0','025,10,2','020,8,0','102,4,0','100,1,6','011,0,4','011,11,0','105,4,1','105,8,1','023,0,1','010,1,0','010,9,0','010,0,3','015,3,0','093,7,0']
function strip(g){
 g.home.placed=g.home.placed.filter(a=>a.f||a.id>18||issued[a.id-1]!==[a.key,a.c,a.r].join());g.home.rev++
}
// The pieces that make a camp a home, in the order they help most.
const basics=[['022','bed'],['100','chest'],['020','workbench'],['025','water barrel']]
// Bookshelves have two boards. Older versions had a third row that hung in the air.
// Its things move to a free spot, or to storage.
function settle(g){
 for(const a of g.home.placed.slice())if(a.on){
  const n=catalog[host(g,a)?.key]?.spots?.length
  if(!n||a.at<n)continue
  const k=Array.from({length:n},(_,i)=>i).find(i=>!taken(g,a.on,i,a.id))
  if(k!==undefined)a.at=k
  else{g.home.placed.splice(g.home.placed.indexOf(a),1);g.home.stored[a.key]=(g.home.stored[a.key]||0)+1}
  g.home.rev++
 }
}
const missing=g=>basics.find(([k])=>!g.home.placed.some(a=>a.key===k||k==='100'&&a.key==='035'))
const host=(g,a)=>a.on?g.home.placed.find(o=>o.id===a.on):null
const cell=(x,y)=>({c:Math.floor((x-left)/unit),r:Math.floor((y-top)/unit)})
const inside=(a,c,r)=>c>=a.c&&r>=a.r&&c<a.c+a.w&&r<a.r+a.h
const onStairs=(c,r)=>c>=STAIR.c&&c<STAIR.c+STAIR.w&&r>=STAIR.r&&r<STAIR.r+STAIR.h
// Tiles that must stay open: the entrance downstairs and the foot of the stairs.
const aisle=(c,r,f=0,loft=false)=>!f&&(r>=5&&c>=5&&c<=7||c===6&&r===4)||loft&&c>=STAIR.c&&c<STAIR.c+STAIR.w&&r===STAIR.r+STAIR.h
function box(a){
 let def=catalog[a.key],{c,r,t}=a,w=t%2?def.h:def.w,h=t%2?def.w:def.h;
 let x=left+unit*(c+w/2),y=top+unit*(r+h/2)
 if(def.layer==='wall'){if(t===3)y=top+4;else x=-160}
 return {...a,w,h,x,y,def}
}
// Slot k of a piece: its offset from the middle of the piece in the room, how
// far up it is and how tall a thing can stand there.
function perch(b,k){
 const s=b.def.spots[k],along=b.w>=b.h
 return {along:s[0],high:s[1],tall:s[2],wide:s[3]||15.5,dep:s[4]||0,alongX:along}
}
const taken=(g,id,k,except)=>g.home.placed.some(o=>o.on===id&&o.at===k&&o.id!==except)
function tiles(a,fn){
 for(let c=a.c;c<a.c+a.w;c++)for(let r=a.r;r<a.r+a.h;r++)if(fn(c,r))return true
 return false
}
function overlaps(a,b){return a.c<b.c+b.w&&a.r<b.r+b.h&&b.c<a.c+a.w&&b.r<a.r+a.h}
function blockedList(g,fl,except){
 const {cols,rows}=size(g),block=new Uint8Array(cols*rows)
 const fill=(c,r)=>{if(c<cols&&r<rows)block[r*cols+c]=1}
 for(const item of g.home.placed)if(floor(item)===fl&&!item.on&&item.id!==except&&catalog[item.key].layer==='solid')tiles(box(item),fill)
 if(hasLoft(g))tiles(STAIR,fill)
 block.cols=cols;return block
}
function neighbors(i,map){
 let n=[],cols=map.cols,c=i%cols
 if(c)n.push(i-1);if(c<cols-1)n.push(i+1)
 if(i>=cols)n.push(i-cols);if(i+cols<map.length)n.push(i+cols)
 return n
}
function index(g,x,y){const {cols,rows}=size(g),{c,r}=cell(x,y);return c<0||r<0||c>=cols||r>=rows?-1:r*cols+c}
function flood(map,from){
 const parent=new Int16Array(map.length).fill(-1),open=[from];parent[from]=from
 for(let i=0;i<open.length;i++)for(let j of neighbors(open[i],map))if(parent[j]<0&&!map[j]){
  parent[j]=open[i];open.push(j)
 }
 return parent
}
function issue(g,a){
 if(!a||typeof a.key!=='string'||!catalog[a.key]||![a.c,a.r,a.t].every(Number.isInteger)||a.t<0||a.t>3)return 'Invalid item'
 const {cols,rows}=size(g),fl=floor(a),loft=hasLoft(g)
 if(fl!==0&&!(fl===1&&loft))return 'Invalid item'
 let b=box(a),layer=b.def.layer
 if(a.on){
  const o=host(g,a),d=o&&catalog[o.key]
  if(!b.def.small||!d?.spots||o.on||o.id===a.id||floor(o)!==fl)return 'Choose a table or shelf'
  if(!Number.isInteger(a.at)||a.at<0||a.at>=d.spots.length)return 'Choose a table or shelf'
  return taken(g,a.on,a.at,a.id)?'Something stands here':''
 }
 if(layer==='top')return 'Put it on a table, shelf or chest'
 if(b.c<0||b.r<0||b.c+b.w>cols||b.r+b.h>rows)return 'Outside the room'
 if(layer==='wall'&&!(b.t===3&&b.r===0||b.t===2&&b.c===0))return 'Choose a back wall'
 if(layer!=='rug'&&loft&&layer==='solid'&&overlaps(b,STAIR)||layer==='wall'&&loft&&b.t===3&&b.c<STAIR.c+STAIR.w&&b.c+b.w>STAIR.c)return 'The stairs are here'
 if(layer==='solid'&&tiles(b,(c,r)=>aisle(c,r,fl,loft)))return fl?'Keep the stairs clear':'Keep the entry clear'
 if(layer==='wall'&&(hang(a)<3||hang(a)+tall[a.key]>70))return 'Hang it a little '+(hang(a)<3?'higher':'lower')
 for(let other of g.home.placed){
  if(other.id===a.id||other.on||floor(other)!==fl)continue
  let o=box(other)
  if(layer==='wall'&&o.def.layer==='wall'&&(o.t!==b.t||hang(o)>=hang(b)+tall[b.key]||hang(b)>=hang(o)+tall[o.key]))continue
  if(o.def.layer===layer&&overlaps(o,b))return 'Occupied by '+o.def.name.toLowerCase()
 }
 if(layer!=='solid')return ''
 let map=blockedList(g,fl,a.id)
 tiles(b,(c,r)=>{map[r*cols+c]=1})
 let reachable=flood(map,fl?(STAIR.r+STAIR.h)*cols+STAIR.c:(rows-1)*cols+6)
 for(let p of g.p)if(p.z===(fl?30:1)){
  const pos=cell(p.x,p.y)
  if(inside(b,pos.c,pos.r))return 'Move the ranger first'
  if(reachable[index(g,p.x,p.y)]<0)return 'Keep a path to the door'
 }
 for(let item of [...g.home.placed.filter(o=>o.id!==a.id&&!o.on&&floor(o)===fl),a]){
  if(!catalog[item.key].use)continue
  if(!tiles(box(item),(c,r)=>neighbors(r*cols+c,map).some(q=>reachable[q]>=0)))return 'Keep '+catalog[item.key].name.toLowerCase()+' accessible'
 }
 return ''
}
function edit(g,p,c){
 const h=g.home
 if(p.z!==1&&p.z!==30||!g.base.built)return 'Enter your shelter first'
 if(!h||c.rev!==h.rev)return 'Room changed · try again'
 if(c.op==='look'){
  if(!looks.wall[c.wall]||!looks.floor[c.floor])return 'Invalid look'
  h.look=[c.wall,c.floor];h.rev++;return ''
 }
 if(!Number.isSafeInteger(c.id)||c.id<0||typeof c.key!=='string'||!catalog[c.key])return 'Invalid furniture'
 let old=h.placed.find(a=>a.id===c.id)
 if(c.id&&(!old||old.key!==c.key))return 'Item has moved'
 let a={id:c.id,key:c.key,c:c.c,r:c.r,t:facing(c.key,c.t)}
 if(p.z===30)a.f=1
 if(c.on){
  // Whatever stands on a piece goes where the piece goes.
  const o=h.placed.find(q=>q.id===c.on)
  if(!o)return 'Choose a table or shelf'
  a.on=c.on;a.at=c.at;a.c=o.c;a.r=o.r
 }else if(catalog[c.key].layer==='wall'&&Number.isInteger(c.up))a.up=c.up
 if(old&&floor(old)!==floor(a))return 'Item is on another floor'
 if(c.op==='store'&&old){
  h.stored[a.key]=(h.stored[a.key]||0)+1
  h.placed.splice(h.placed.indexOf(old),1)
  for(const o of h.placed)if(o.on===old.id)h.stored[o.key]=(h.stored[o.key]||0)+1
  h.placed=h.placed.filter(o=>o.on!==old.id)
 }else if(c.op==='place'){
  let msg=issue(g,a);if(msg)return msg
  if(old){delete old.on;delete old.at;delete old.up;Object.assign(old,a)}
  else {
   if(c.stock===true){
    if(!h.stored[c.key])return 'No stored item'
    h.stored[c.key]--
   }else{
    if(catalog[c.key].tab<0)return 'This one belongs outdoors now'
    const cost=catalog[c.key].cost
    if(!g.creative){
     if(!cost.every((n,j)=>n<=g.r[j]))return 'Gather more supplies'
     cost.forEach((n,j)=>g.r[j]-=n)
    }
   }
   a.id=h.next++;h.placed.push(a)
  }
 }else return 'Invalid edit'
 h.rev++;g.started=true;return ''
}
const solid=(g,x,y,fl=0)=>{
 const {c,r}=cell(x,y)
 if(hasLoft(g)&&onStairs(c,r))return true
 return g.home.placed.some(a=>floor(a)===fl&&!a.on&&catalog[a.key].layer==='solid'&&inside(box(a),c,r))
}
function standClear(g,p){
 const fl=p.z===30?1:0
 if(p.z!==1&&!fl)return
 if(fl&&!hasLoft(g)){p.z=1;p.x=0;p.y=52;return}
 const e=bounds(g)
 if(solid(g,p.x,p.y,fl)||p.x<e.x0||p.x>e.x1||p.y<e.y0||p.y>e.y1){
  const q=fl?stairFoot():{x:0,y:52};p.x=q.x;p.y=q.y
 }
}
// A smaller shelter after a rebuild keeps every piece. Whatever no longer fits
// goes to storage.
function tidy(g,lvl){
 const [cols,rows]=plans[lvl]
 const before=g.home.placed.length
 const keep=new Set()
 g.home.placed=[...g.home.placed.filter(a=>!a.on),...g.home.placed.filter(a=>a.on)].filter(a=>{
  if(a.on){if(keep.has(a.on))return true;g.home.stored[a.key]=(g.home.stored[a.key]||0)+1;return false}
  const b=box(a)
  if(!floor(a)&&b.c+b.w<=cols&&b.r+b.h<=rows){keep.add(a.id);return true}
  g.home.stored[a.key]=(g.home.stored[a.key]||0)+1;return false
 })
 if(g.home.placed.length!==before)g.home.rev++
}
// Route tap-to-walk around static pieces. A tap on furniture targets its nearest reachable edge.
function route(g,p,goal){
 let map=blockedList(g,upper(p.z)?1:0),cols=map.cols,from=index(g,p.x,p.y)
 if(from<0)return null
 const parent=flood(map,from),end=index(g,goal.x,goal.y)
 let best=-1,dist=Infinity
 const center=i=>({x:left+(i%cols+.5)*unit,y:top+((i/cols|0)+.5)*unit})
 for(let j=0;j<map.length;j++)if(parent[j]>=0){
  let a=center(j),d=Math.hypot(a.x-goal.x,a.y-goal.y)
  if(d<dist){best=j;dist=d}
 }
 if(best<0)return null
 if(best===from)return best===end?goal:null
 while(parent[best]!==from)best=parent[best]
 return center(best)
}
return {UP,upper,settle,order,host,perch,taken,hang,tall,RAISE,looks,size,plans,hasLoft,STAIR,stairFoot,exit,bounds,floor,tidy,catalog,tabs,facing,seed,strip,basics,missing,cell,box,inside,issue,edit,unit,left,top,tiles,aisle,solid,route,standClear}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=Furniture
