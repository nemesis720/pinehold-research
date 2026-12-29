/* Pinehold • simulation and world layout. This module runs unchanged in a browser or on the LAN host. */
const Pine = (() => {
'use strict';
const town=typeof module!=='undefined'&&module.exports?require('./town.js'):Town
const realm=typeof module!=='undefined'&&module.exports?require('./realm.js'):Realm
const outfits=typeof module!=='undefined'&&module.exports?require('./skins.js'):Skins
const cabin=typeof module!=='undefined'&&module.exports?require('./furniture.js'):Furniture;
const inner=typeof module!=='undefined'&&module.exports?require('./interiors.js'):Interiors;
const X=796, Y=588, TILE=24, DAY=140, NIGHT=48, TAU=Math.PI*2;
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)), d2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const rnd = seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const delve=typeof module!=='undefined'&&module.exports?require('./delves.js'):Delves;
const regions=typeof module!=='undefined'&&module.exports?require('./regions.js'):Regions;
const originalRiver=y=>-219+18*Math.sin(y/78)+11*Math.sin(y/41)-5*Math.cos(y/23);
let channel=originalRiver;
const river=y=>channel(y);
const bridges=[12,-451,472];
const wet=(x,y)=>land.wet(x,y);
const sites=[
 {x:-461,y:-241,kind:'mill',name:'Old Mill',loot:[19,4,4,1,2,0,0]},
 {x:414,y:-324,kind:'quarry',name:'High Quarry',loot:[6,15,8,1,0,3,0]},
 {x:486,y:272,kind:'camp',name:'Lost Camp',loot:[14,8,4,5,1,1,0]},
 {x:-417,y:328,kind:'shrine',name:'Sunken Shrine',loot:[8,8,9,3,0,0,1]}
];
const trails=[
 [[-813,145],[-700,121],[-551,62],[-428,9],[-292,11],[-212,12],[-132,12],[-69,27],[0,34],[95,21],[141,1],[202,-17],[315,0],[506,51],[618,83],[821,112]],
 [[-76,25],[-85,125],[-55,209],[-8,310],[8,449],[-33,600]],
 [[0,35],[0,4]], [[41,30],[65,67],[138,98],[223,96],[321,129],[369,191],[425,265],[490,291],[554,405],[541,605]],
 [[-116,14],[-107,-54],[-82,-123],[-90,-201],[-61,-293],[-94,-412],[-143,-451],[-285,-451],[-342,-378],[-426,-328],[-461,-222],[-433,-101],[-398,9],[-350,138],[-377,216],[-417,345],[-369,429],[-288,472],[-144,472],[8,449],[321,430],[555,405]],
 [[175,-8],[198,-86],[287,-164],[326,-268],[417,-302],[511,-330],[637,-465],[810,-520]],
 [[-63,-293],[48,-311],[94,-408],[110,-609]]
];
const segs=[];
function indexRoads(){segs.length=0;trails.forEach((t,i)=>t.slice(1).forEach(([x,y],j)=>{
 let [a,b]=t[j],dx=x-a,dy=y-b;
 segs.push({a,b,dx,dy,mag:dx*dx+dy*dy,w:[10,8,16,7,8,8,7][i]||8})
}));}
indexRoads()
function trail(x,y){
 let n=1e6;
 for(let s of segs){
 let t=clamp(((x-s.a)*s.dx+(y-s.b)*s.dy)/s.mag,0,1);
 n=Math.min(n,Math.hypot(x-s.a-t*s.dx,y-s.b-t*s.dy)-s.w);
 }return n;
}
const nodes=[];
function node(k,x,y,v=0) {
 if(k==='chest')v=0;
 let o={k,x:Math.round(x),y:Math.round(y),v,id:nodes.length}; nodes.push(o); return o;
}
const groups={
 pine:[[-168,-53,2],[-152,-95,1],[-167,-119],[-128,-129,3],[-101,-184],[-112,-208],[89,-143,1],[124,-128,2],[161,-99],[181,-79,1],[223,-75],[257,-91,3],[302,-61],[222,69,2],[194,96],[166,128,1],[244,153,2],[272,139,3],[300,127],[-160,110,2],[-129,143],[-155,177,3],[-110,190],[-285,-46],[-331,-23,2],[-308,-82,1],[-283,150,2],[-265,94,3],[124,203]],
 oak:[[-123,-71],[-49,-123,2],[56,-112,1],[147,-56,1],[209,-110],[279,-47,2],[-142,84,2],[125,134,1],[210,154],[277,79,1],[-290,62,1],[-331,-115,2],[-306,127]],
 rock:[[-142,-17,1],[-89,80,1],[-65,91,2],[124,-12,2],[206,43],[222,31,2],[112,-82],[29,-135],[-265,-24],[154,162,1],[-49,156],[-163,142]],
 ore:[[166,60,2],[-156,56,1],[236,-52],[-96,-102,1],[64,157,1]],
 bush:[[-109,-28,1],[-49,61],[90,-37],[138,56,1],[178,-105],[-126,125],[-308,-23],[247,95,1],[-33,-108],[79,110,1],[103,-125]],
 chest:[[108,49],[-312,48]]
};
for(let k in groups)for(let a of groups[k])node(k,...a);
for(let [i,s] of sites.entries()){
 node('cache',s.x+8,s.y+13,i);
 for(let j=-2;j<=2;j++)node(['pine',j%2?'rock':'ore','bush','ore'][i],s.x+35*j,s.y-58-Math.abs(j)*3,(j+2)%3)
}
const rand=rnd(62835);
for(let y=-Y-20;y<Y+40;y+=25) for(let x=-X-40;x<X+32;x+=25) {
 let a=x+rand()*18,b=y+rand()*18, r=rand();
 if(Math.abs(a)<321&&b>-223&&b<214||Math.abs(a-river(b))<43||trail(a,b)<10||sites.some(s=>Math.hypot(s.x-a,s.y-b)<75))continue;
 let density=.4+.17*Math.sin(a*.033+b*.02)+.18*Math.cos(b*.024-a*.012);
 if(Math.abs(x)<X-26&&Math.abs(y)<Y-26&&rand()>density)continue;
 if(nodes.some(n=>Math.hypot(n.x-a,n.y-b)<22))continue;
 node(r<.48?'pine':r<.67?'oak':r<.81?'rock':r<.90?'ore':r<.988?'bush':'chest',a,b,Math.floor(rand()*4));
}
// Arrange the ore seam and clear the foreground AFTER the forest is seeded.
// Existing saves key resources by their indices, so keep every node and ID.
{
 const q=sites.find(s=>s.kind==='quarry')
 const cache=nodes.find(n=>n.k==='cache'&&sites[n.v]===q)
 const seam=[[-66,8],[-54,-15],[-37,-36],[-12,-66],[23,-72]]
 seam.forEach(([x,y],j)=>Object.assign(nodes[cache.id+j+1],{x:q.x+x,y:q.y+y,quarry:true}))
 for(let [x,y,a,b] of [[62,54,134,156],[132,47,196,162],[-10,99,42,202],[42,108,84,192]]){
  let tree=nodes.find(n=>n.x===q.x+x&&n.y===q.y+y&&(n.k==='pine'||n.k==='oak'))
  if(tree)Object.assign(tree,{x:q.x+a,y:q.y+b})
 }
}
const loot={sticks:[4,0,0,0],pebbles:[0,3,0,0],pine:[7,0,0,0],oak:[8,0,0,0],rock:[0,6,0,0],ore:[0,2,3,0],bush:[0,0,0,3],chest:[6,4,2,1],
 coal:[0,1,0,0,0,0,0,0,0,4],clay:[0,0,0,0,0,0,0,0,0,0,5],flax:[0,0,0,0,0,0,0,0,0,0,0,4]};
const names={sticks:'Fallen wood',pebbles:'Loose stone',pine:'Pine',oak:'Oak',rock:'Stone',ore:'Iron vein',bush:'Berries',chest:'Supply chest',cache:'Supply cache',coal:'Coal seam',clay:'Clay bank',flax:'Flax'};
const goods=o=>{const c=[];for(const [k,v] of Object.entries(o))c[{wood:0,stone:1,iron:2,berries:3,gear:4,plate:5,core:6,flask:7,serum:8,coal:9,clay:10,fiber:11,brick:12,steel:13,cloth:14,coin:15,arrow:16}[k]]=v;return Array.from(c,v=>v||0)}
const items=[
 {name:'Field tool',hint:'Gather or fight',cost:[]},
 {name:'Fences',hint:'Choose a style, then drag a row',cost:[4,0,0,0],hp:118},
 {name:'Spike trap',hint:'Nine spikes deal 22 damage on contact',cost:[4,2,0,0],hp:115},
 {name:'Watchtower',hint:'Fires arrows automatically',cost:[12,6,2,0],hp:150},
 {name:'Sawmill',hint:'+12 wood at dawn',cost:[10,8,2,0],hp:105},
 {name:'Frost beacon',hint:'Slows enemies nearby',cost:[5,9,4,0],hp:125,level:2},
 {name:'Hammer',hint:'Upgrade, repair or salvage a building',cost:[]},
 {name:'Sentry turret',hp:190,cost:[9,7,5,0,1],hint:'Rapid fire. Uses 2 power.'},
 {name:'Hospital',hp:240,cost:[24,16,4,3],hint:'Two floors of care for wounds and infection. Uses 2 power, which lowers the price of treatment. 3 × 3 plot.'},
 {name:'Workbench',hp:145,cost:[10,5,2],hint:'Craft serum, gears and plates nearby.'},
 {name:'Powerhouse',hp:230,cost:[18,20,6],hint:'A generator indoors. Burns coal and makes 12 power for the whole camp. 3 × 3 plot.'},
 {name:'Farm plot',hp:90,cost:[6,2,0,1],hint:'Grows 4 food at dawn. 1 power adds 2.'},
 {name:'Canvas tent',hp:180,cost:[8],hint:'Pitch a new shelter on dry ground.'},
 {name:'Rain barrel',hp:108,cost:[6,2,1],hint:'Refill your flasks here. Collects 2 at dawn.'},
 {name:'Stone winch',hp:210,cost:[20,12,4,0,1],hint:'Extracts 7 stone and 2 iron at dawn. 3 × 3 plot.'},
 {name:'Fire pit',hp:110,cost:[5,5],hint:'Warms everyone within 60 units.'},
 {name:'Lantern post',hp:95,cost:[3,0,1],hint:'Lights your paths through the night.'},
 {name:'Salvage press',hp:220,cost:[20,14,6,0,1],hint:'Makes a gear at dawn. Needs 3 power. 3 × 3 plot.'},
 {name:'Storm coil',hp:155,level:2,cost:[7,9,6,0,1,1],hint:'Shocks up to 3 enemies. Needs 3 power.'},
 {name:'Boardwalk',hp:95,cost:[2],hint:'Move 25% faster on wooden tiles.'},
 {name:'Timber gate',hp:240,cost:[7,2,1],hint:'Joins a fence. Opens for rangers and blocks enemies.'},...town.catalog
];
// Days until a gathered place refills. Quick food and tinder, slow metal.
const regrow={sticks:1,pebbles:1,bush:1,flax:1,pine:2,oak:2,rock:2,clay:2,coal:3,ore:3,chest:4,cache:3}
const gold='#ffde80', red='#ff8173', cream='#fff4cf', mint='#90ffbf';
// Resource order is stable across versions. Special components occupy slots 4–6.
// Travel destinations use separate world IDs. Both seats share each room's loot and enemies.
const everyPlace=[
 {z:2,x:180,y:-261,name:'Hill Hospital',tag:'Hospital',goods:[3,2,1,2,0,0,0,3,3],mob:[0,4],tone:'#5ed2bc'},
 {z:3,x:-388,y:58,name:'Pine Mart',tag:'Market',goods:[9,2,1,9,1,0,0,7,1],mob:[1,0],tone:'#ffac58'},
 {z:4,x:591,y:-43,name:'Military Outpost',tag:'Outpost',goods:[10,8,12,1,1,1,0,1],mob:[1,0,2,1],tone:'#b4cb82'},
 {z:5,x:107,y:354,name:'Bunker 09',tag:'Bunker',goods:[6,12,7,1,1,1,0,2,1],mob:[2,5,4,0],tone:'#85bafb'},
 {z:6,x:-588,y:-65,name:'Root Crypt',tag:'Crypt',goods:[8,6,3,3,1,1,0,1,1],mob:[0,4,0,1],tone:'#cb8aff'},
 {z:7,x:230,y:96,name:'Ember Mine',tag:'Mine',goods:[4,17,10,1,1,1,0,2],mob:[0,1,0,4],tone:'#ff9560'}
];
// The old hospital moved to town in version 7. Its clearing stays, so every
// world keeps its trails and resources.
const places=everyPlace.filter(t=>t.z!==2)
// One live map per simulation. Preserve stable array references in the renderer.
function alignLandmarks(){
 for(const t of everyPlace){
  t.x=Math.round(t.x/TILE)*TILE
  t.y=Math.round(t.y/TILE)*TILE
 }
}
alignLandmarks()
const markers=[...sites,...everyPlace]
const classic={locations:markers.map(({x,y})=>({x,y})),river:originalRiver,bridges:bridges.slice(),trails:trails.slice(),nodes:nodes.slice(),zones:[]}
const zones=[]
const wild=(typeof module!=='undefined'&&module.exports?require('./wilds.js'):Wilds).landmarks
const land=(typeof module!=='undefined'&&module.exports?require('./wilds.js'):Wilds).create({sites,places:everyPlace,nodes,rnd,river,bridges,trails,zones,X,Y,family:z=>isHome(z)?1:delve.family(z)})
const {WORLD}=land
// Append after the original nodes so saves keep their resource IDs.
let groundPiles=[]
function fallen(){
 const first=nodes.length
 for(const [x,y] of [[-32,57],[33,76],[-24,102],[52,28],[-66,22],[4,-26]])node('sticks',x,y)
 for(const [x,y] of [[9,39],[-16,16],[7,98],[64,75],[-53,-17]])node('pebbles',x,y)
 groundPiles=nodes.slice(first)
}
let liveSeed=0
fallen()
land.reset(0)
function setWorld(value){
 const n=regions.valid(value)?value:0
 if(n===liveSeed)return
 const a=n?regions.make(n,{X,Y,rnd,clamp}):classic
 for(const [j,p] of markers.entries()){p.x=a.locations[j].x;p.y=a.locations[j].y}
 for(let [out,src] of [[nodes,a.nodes],[bridges,a.bridges],[trails,a.trails],[zones,a.zones]])out.splice(0,out.length,...src)
 fallen();alignLandmarks();channel=a.river;indexRoads();liveSeed=n;land.reset(n);if(n)land.refine(nodes)
}
const room=(z)=>places.find(t=>t.z===delve.family(z));
const LOFT=30,isHome=z=>z===1||z===LOFT,floorOf=z=>cabin.upper(z)?1:0
// Rooms inside the town's own buildings are numbered 1000 + building id.
const inn=inner.inn,indoor=z=>isHome(z)||inn(z)
const host=(g,z)=>inn(z)?g.walls.find(b=>b.id===inner.idOf(z)&&b.hp>0&&inner.has(b.s)):null
const den=(g,z)=>{const b=host(g,z);return b?inner.room(b.s):null}
// Whatever furniture.js should look at in this room: the home itself or a building.
const nest=(g,z)=>inn(z)?den(g,z):g
// The spot in front of a building's door.
const porch=(b,extra=0,offset=0)=>town.span(b.s)===3?doorway({x:b.x,y:b.y+24,turn:b.turn},extra,offset):{x:b.x+(turn(b.turn)?25+extra:offset),y:b.y+(turn(b.turn)?offset:25+extra)}
// Beside a building outdoors, or anywhere inside it.
const reaches=(g,p,b,r)=>p.z?inn(p.z)&&inner.idOf(p.z)===b.id&&inner.has(b.s):d2(b,p)<=r
const roomName=(g,z)=>inn(z)?(b=>b?details(b).name+(floorOf(z)?' · Upstairs':''):'')(host(g,z)):isHome(z)?homeNames[g.base.lvl]+(z===LOFT?' · Upstairs':''):z?delve.names[z]:'Forest';
const entry=(g,z,p)=>inn(z)?(b=>b?{x:b.x,y:b.y}:p?.stoop||g.base)(host(g,z)):isHome(z)?g.base:p?.mineReturn&&delve.family(z)===7?p.mineReturn:room(z);
const doors=(g)=>g.base.built?[g.base,...places]:places;
// Save files keep the original front-row tile as the anchor for a three by three plot.
// Rotation moves the entrance around the plot. Neither the plot nor saved tile IDs move.
// Old rear views fold onto the visible face of the same axis.
const turn=r=>Number.isInteger(r)&&(r&1)?3:0
const toggle=r=>turn(r)?0:3
const canTurn=s=>Number.isInteger(s)&&s>=3&&s<items.length&&s!==6
function pad(b){return {x:Math.round(b.x/TILE)*TILE,y:Math.round(b.y/TILE)*TILE-TILE}}
function doorway(b,extra=0,offset=0){
 const q=pad(b),r=turn(b.turn),dist=TILE*1.5+extra
 const u=[0,-1,0,1][r],v=[1,0,-1,0][r]
 return {x:q.x+dist*u+v*offset,y:q.y+dist*v-u*offset}
}
function inside(a,b){
 const q=pad(b)
 return Math.abs(a.x-q.x)<36&&Math.abs(a.y-q.y)<36
}
function gridSpot(g,x,y,s,p){
 const problem=spot(g,x,y,s,p?.movingId)
 if(problem)return problem
 if(s===12&&p&&Math.hypot(x-p.x,y-p.y)>206)return 'Move closer to the site'
 const cost=s===1?fences[p?.fence||'log'].cost:items[s]?.cost
 if(s!==6&&!p?.movingId&&cost&&!afford(g,cost))return 'Need supplies'
 return ''
}
function rotate(g,p,i,c){
 if(p.dead>0)return
 if(c.id==='home'){
  if(!g.base.built)return
  g.base.turn=toggle(g.base.turn)
  emit(g,'turn',g.base.x,g.base.y,'Home rotated',mint)
 }else if(c.id===undefined){
  if(!p.z&&canTurn(p.sel))p.placing=toggle(p.placing)
 }else{
  const b=g.walls.find(b=>b.id===c.id)
  if(!b||p.z||!canTurn(b.s))return
  if(b.s===20&&g.walls.some(a=>a!==b&&(a.s===1||a.s===20)&&d2(a,b)===TILE))return tip(g,'Gate follows the fence',i)
  b.turn=toggle(b.turn)
  emit(g,'turn',b.x,b.y,'Rotated',mint)
 }
}
const emptySite=n=>places.some(a=>Math.abs(n.x-a.x)<63&&Math.abs(n.y-a.y+15)<58);
const moonTypes=[
 {name:'Harvest Moon',color:'#ffcc7a',info:'Berry bushes give twice as much food tonight.'},
 {name:'Miner Moon',color:'#7de7fc',info:'Double stone and iron from rocks and ore. Brutes carry plates.'},
 {name:'Blood Moon',color:'#ff8071',info:'50% more zombies. They move faster and spread more infection.'},
 {name:'Frost Moon',color:'#b6d3ff',info:'Bitter cold. Stay close to fire, a powerhouse or a shelter.'},
 {name:'Thorn Moon',color:'#dda0ff',info:'The Thorn King arrives with his horde and drops rare parts.'}
];
/* An eclipse comes about once a week, never on the night of a siege boss. Around
   midday the sun goes black for half a minute: solar plants stop and shades walk.
   That night the Eclipse Moon takes the place of the usual one. */
const eclipseMoon={name:'Eclipse Moon',color:'#ffb45e',eclipse:true,info:'Total darkness. Enemies are a quarter tougher and more of them come, but many carry rare goods, and dawn brings a prize.'}
const omen=(seed,day)=>day>5&&day%5!==0&&(Math.imul((seed||6737)^Math.imul(day,7919),2654435761)>>>0)%5===0
const eclipseOn=(seed,day)=>omen(seed,day)&&!omen(seed,day-1)
const eclipse=(g,day=g.day)=>g.eclipse===day||eclipseOn(g.worldSeed,day)
const SHADE=[.42,.64]
const dark=g=>!g.night&&(g.shade>g.time||eclipse(g)&&!g.still&&g.clock>=DAY*SHADE[0]&&g.clock<DAY*SHADE[1])
const under=(g,k)=>g.day%5===k&&!eclipse(g)
const moon=(g,day=g.day)=>eclipse(g,day)?eclipseMoon:moonTypes[(day-1)%5];
const stats=[
 ['Vanguard','Power strike','Quick hands','Life steal','Increases melee damage','20% faster attacks','Kills restore 5 HP'],
 ['Forager','Trail boots','Salvager','Deep pockets','15% faster walking','+50% wood and ore','Find extra gears in chests'],
 ['Survivor','Rationing','Warm lining','Immunity','Needs drain 35% slower','Halves heat loss','Bites no longer infect']
];
function xp(g,p,n){
 if(!p||!p.skills)return;
 p.xp+=n;
 while(p.xp>=p.rank*20){p.xp-=p.rank*20;p.rank++;p.points++;tip(g,'Level '+p.rank+'  ·  Spend a skill point',g.p.indexOf(p))}
}
function zoneState(){
 return {z:0,hunger:100,thirst:100,heat:95,infection:0,xp:0,rank:1,points:0,skills:[0,0,0],suffer:0,undo:null}
}
function clearLand(g){
 for(const n of nodes)if(emptySite(n))g.taken[n.id]=-1
}
function tentSpot(g,x,y){
 if(g.base.built)return 'One shared shelter per camp';
 if(!Number.isFinite(x+y)||x%24||y%24||Math.abs(x)>WORLD-62||Math.abs(y)>WORLD-84)return 'Choose solid ground';
 if([y-52,y-25,y+6].some(ty=>land.shore(x,ty)<56||land.shore(x-32,ty)<27||land.shore(x+32,ty)<27))return 'Move away from the river';
 if([...sites,...places,...land.around(x,y,124).flatMap(q=>q.stops)].some(t=>Math.abs(t.x-x)<119&&Math.abs(t.y-y)<92))return 'Close to a landmark';
 if(g.walls.some(t=>town.plots(t.x,t.y,t.s).some(a=>inside(a,{x,y}))))return 'Occupied';
 if(land.list(x,y,70).some(n=>!g.taken[n.id]&&n.k==='chest'&&inside(n,{x,y})))return 'Loot the chest first';
 return ''
}
function pitch(g,p,i,x,y,r=0){
 let err=tentSpot(g,x,y);
 if(!err&&Math.hypot(p.x-x,p.y-y)>206)err='Move closer to the site';
 if(err)return tip(g,err,i);
 if(!pay(g,items[12].cost,i))return;
 g.started=true;
 cabin.tidy(g,0)
 Object.assign(g.base,{built:true,z:1,x,y,turn:turn(r),hp:180,max:180,lvl:0,hit:0,cd:0});
 for(let n of land.list(x,y,71))if(!g.taken[n.id]&&Math.abs(x-n.x)<60&&Math.abs(y-n.y-20)<47){g.taken[n.id]=g.day;delete g.work[n.id]}
 for(let a of g.p)if(!a.z){
 if(inside(a,g.base))Object.assign(a,doorway(g.base,6));stop(a)
 if(a.sel===12)a.sel=0
 }
 xp(g,p,8);emit(g,'build',x,y,'Canvas tent',gold)
}
// Index a building in every cell touched by its largest possible effect.
// Lists retain placement order for identical target selection at shared edges.
// Only the map geometry is cached. Current health and upgrade state stay live.
const passable=new Set([2,11,19,37,38])
const districtCache=new WeakMap(),none=[]
const district=(ix,iy)=>ix*16777216+iy
const nearby=(index,x,y)=>index.get(district(Math.floor(x/72),Math.floor(y/72)))||none
function districts(g){
 const walls=g.walls
 let last=districtCache.get(g)
 if(last&&last.walls===walls&&last.count===walls.length&&last.serial===g.bid)return last
 const blockers=new Map(),plots=new Map()
 function insert(map,b,r){
  const endX=Math.floor((b.x+r)/72),endY=Math.floor((b.y+r)/72)
  for(let i=Math.floor((b.x-r)/72);i<=endX;i++)for(let j=Math.floor((b.y-r)/72);j<=endY;j++){
   const key=district(i,j),set=map.get(key)
   if(set)set.push(b);else map.set(key,[b])
  }
 }
 for(const b of walls){
  const wide=town.span(b.s)===3
  if(!passable.has(b.s)||b.s===37)insert(blockers,b,b.s===5?102:wide?36:22)
  insert(plots,b,wide?36:20)
 }
 last={walls,count:walls.length,serial:g.bid,blockers,plots}
 districtCache.set(g,last)
 return last
}
function closeBuildings(g,x,y){
 return g.walls.length<24?g.walls:nearby(districts(g).plots,x,y)
}
/* Power. Powerhouses and solar plants feed one shared grid that reaches the whole
   camp, so nothing needs a cable. When there is not enough, whole groups go dark in
   the order the players chose. Coal burns only as fast as power is used. */
const powerMake={10:[12,24],69:[8,14]},powerNight=5,powerUse={7:[2,2,3,4],8:[2],11:[1],17:[3],18:[3,4,5,6]}
const powerGroups=[{name:'Turrets and storm coils',s:[7,18]},{name:'Hospital',s:[8]},{name:'Salvage presses',s:[17]},{name:'Farm plots',s:[11]}]
// How long one coal keeps 12 power running, in seconds.
const COAL=26,hopper=b=>b.plus?40:20
const drawOf=b=>{const q=powerUse[b.s];return q?q[Math.min(tierOf(b),q.length-1)]:0}
const powerSeed=q=>({order:Array.isArray(q?.order)&&q.order.length===powerGroups.length&&powerGroups.every((_,i)=>q.order.includes(i))?q.order.slice():powerGroups.map((_,i)=>i),off:Array.isArray(q?.off)?q.off.filter(i=>powerGroups[i]):[],feed:q?.feed!==false})
const sunlight=g=>g.night||dark(g)?0:g.clock>DAY*.9&&!g.still?.5:1
const makes=(g,b)=>b.s===69?sunlight(g)?Math.round(powerMake[69][b.plus?1:0]*sunlight(g)):b.plus?powerNight:0:g.creative||b.fuel>0||g.power?.feed!==false&&g.r[9]>0?powerMake[10][b.plus?1:0]:0
const gridCache=new WeakMap()
function grid(g){
 const near=districts(g),set=g.power||powerSeed()
 let list=near.volt;if(!list)list=near.volt=g.walls.filter(b=>powerMake[b.s]||powerUse[b.s])
 let key=(g.night?1:0)+2*(dark(g)?1:0)+4*(set.feed?1:0)+8*(g.r[9]>0?1:0)+16*(g.creative?1:0)+32*(g.clock>DAY*.9?1:0)+':'+set.order+':'+set.off+':'
 for(const b of list)key+=b.id+(b.hp>0?'a':'d')+tierOf(b)+(b.fuel>0?'f':'')
 const old=gridCache.get(g);if(old?.key===key)return old
 let sun=0,coal=0,need=0,used=0
 const fed=new Set(),rows=powerGroups.map((q,i)=>({i,name:q.name,count:0,need:0,fed:0,on:!set.off.includes(i)}))
 for(const b of list)if(b.hp>0){if(b.s===69)sun+=makes(g,b);else if(b.s===10)coal+=makes(g,b)}
 let left=sun+coal
 for(const i of set.order)for(const b of list)if(b.hp>0&&powerGroups[i].s.includes(b.s)){
  const n=drawOf(b),r=rows[i];r.count++;r.need+=n
  if(!r.on)continue
  need+=n;if(n<=left){left-=n;used+=n;r.fed++;fed.add(b.id)}
 }
 const q={key,sun,coal,make:sun+coal,need,used,fed,rows:set.order.map(i=>rows[i]),fromCoal:Math.max(0,used-sun)}
 gridCache.set(g,q);return q
}
const powered=(g,b)=>grid(g).fed.has(b.id)
// Coal in the hoppers and, when they feed themselves, in the stores. In seconds, at today's use.
function fuelLeft(g){
 const q=grid(g);if(g.creative||!q.fromCoal)return Infinity
 let n=g.power?.feed===false?0:g.r[9]||0;for(const b of g.walls)if(b.s===10&&b.hp>0)n+=b.fuel||0
 return n*COAL*12/q.fromCoal
}
function stepPower(g,dt){
 if(g.creative)return
 const q=grid(g);if(!q.fromCoal||!q.coal)return
 for(const b of g.walls)if(b.s===10&&b.hp>0&&makes(g,b)){
  if(!(b.fuel>0)&&g.power?.feed!==false&&g.r[9]>0){const n=Math.min(2,g.r[9]);g.r[9]-=n;b.fuel=(b.fuel||0)+n}
  if(!(b.fuel>0))continue
  b.altered=true
  b.fuel=Math.max(0,b.fuel-dt*q.fromCoal*(makes(g,b)/q.coal)/(12*COAL)*(realm.workers(g,b)?.75:1))
  if(!b.fuel&&!(g.power?.feed!==false&&g.r[9]>0))tip(g,'A powerhouse ran out of coal')
 }
}
function powerOrder(g,p,i,c){
 const q=g.power;g.started=true
 if(c.op==='feed'){q.feed=!q.feed;return}
 if(c.op==='off'&&powerGroups[c.group]){q.off=q.off.includes(c.group)?q.off.filter(n=>n!==c.group):[...q.off,c.group];return}
 if(c.op==='up'&&powerGroups[c.group]){const at=q.order.indexOf(c.group);if(at>0)q.order.splice(at-1,2,c.group,q.order[at-1]);return}
 if(c.op==='load'){
  const b=g.walls.find(b=>b.id===c.id&&b.s===10&&b.hp>0);if(!b)return
  const n=Math.min(10,Math.floor(hopper(b)-(b.fuel||0)),g.creative?10:g.r[9]||0)
  if(n<=0)return tip(g,(b.fuel||0)>hopper(b)-1?'The hopper is full':'Dig coal at the dark seams first',i)
  if(!g.creative)g.r[9]-=n
  b.fuel=(b.fuel||0)+n;b.altered=true;tip(g,'Loaded '+n+' coal',i)
 }
}
function rememberBuild(g,p,count,cost){
 p.undo={ids:g.walls.slice(-count).map(b=>b.id),cost,t:g.time}
}
function undoable(g,p){
 let u=p.undo;
 return !!u&&g.time-u.t<14&&u.ids.every(id=>g.walls.some(b=>b.id===id&&!b.altered&&b.hp===b.max))
}
const limits=(g,z)=>indoor(z)?cabin.bounds(nest(g,z)||g):delve.bounds
function transit(g,p,z,x,y){
 const i=g.p.indexOf(p),pals=(g.crew||[]).filter(c=>c.order==='follow'&&(g.p[c.with]?c.with:0)===i&&!(c.down>0)&&c.z===p.z&&d2(c,p)<190)
 for(const [n,c] of pals.entries())Object.assign(c,{z,x:x-18-10*n,y:y+6,node:null})
 stop(p);p.sel=0;p.z=z;p.x=x;p.y=y;p.hurt=.5;
 if(isHome(z)){cabin.standClear(g,p);return}
 if(inn(z)||!z)return;
 let def=room(z);
 if(!g.rooms[z]){
 let state=g.rooms[z]={looted:false,day:g.day,seals:0,plan:delve.plan(g.worldSeed,z,g.day,rnd)};
 const pack=delve.mob(z,def),deep=delve.depth(z)-1
 pack.forEach((k,j)=>{
  let [x,y]=[[-102,-43],[102,-42],[3,-71],[129,6],[-126,1],[45,-20],[-48,14],[78,52],[-74,58]][j]
  addFoe(g,k,x*delve.S*state.plan.orientation,y*delve.S,z)
  const b=g.enemies.at(-1)
  Object.assign(b,delve.nearest(state,b))
  b.max=b.hp=Math.round(b.hp*(1+.11*deep))
  if(delve.isBoss(z)&&j===2){
   b.boss=true;b.smash=2.6;b.max=b.hp=Math.round((z===12?430:520)*(1+.07*(g.day-1)))
  }
 })
 }
}
function usePrompt(g,p){
 if(p.dead>0)return null;
 let u=[],add=(x,y,label,cmd,r=42,source)=>{let d=Math.hypot(x-p.x,y-p.y);if(d<=r)u.push({x,y,label,cmd,d,...(source?{source}:{})})};
 if(!p.z){

 for(let t of doors(g)){const door=doorway(t);add(door.x,door.y,'Enter '+(t===g.base?homeNames[t.lvl]:t.name),'enter'+t.z,58)}
 for(const m of land.nearbyRidges(p.x,p.y,85))if(m.door){
  const step=doorway(m.door)
  add(step.x,step.y,'Enter '+m.door.name,'enter7',52,m.door)
 }
 for(const b of g.walls)if(inner.has(b.s)&&b.hp>0){const q=porch(b),big=town.span(b.s)===3;if(Math.abs(b.x-p.x)<90&&Math.abs(b.y-p.y)<90)add(big?q.x:b.x,big?q.y:b.y,'Enter '+details(b).name.toLowerCase(),'enter'+inner.zOf(b),big?46:36)}
 for(let b of g.walls)if(b.resident&&!inner.has(b.s))add(b.x,b.y,'Trade · '+looks[b.resident],'station'+b.id,54)
 for(let b of g.walls)if(!b.resident&&b.s===9)add(b.x,b.y,'Use workbench','station'+b.id,40);
 for(let b of g.walls){
  if(b.s===13||b.s===27||b.s===42)add(b.x,b.y,'Refill flasks','tank',29)
  if(b.s===15&&p.heat<95)add(b.x,b.y,'Warm up','warm',29)
 }
 if(!u.length&&land.shore(p.x,p.y)<15)add(p.x,p.y,'Refill water','refill');

 }else if(inn(p.z)){
  const b=host(g,p.z);if(!b)return null
  const q=cabin.exit(den(g,p.z)),d=inner.plans[b.s],t=inner.tile(...d.desk)
  const up=floorOf(p.z)
  if(!up){add(q.x,q.y,'Go outside','leave',34);add(t.x,t.y,d.use,'station'+b.id,38)}
  if(d.up){const s=cabin.stairFoot();add(s.x,s.y,up?'Go downstairs':'Go upstairs',up?'downstairs':'upstairs',30)}
 }else{
 let z=p.z;
 if(z!==LOFT){const q=isHome(z)?cabin.exit(g):{x:0,y:88*delve.S};add(q.x,q.y,'Go outside','leave',z===1?43:32)}
 if(isHome(z)){
 if(cabin.hasLoft(g)){const s=cabin.stairFoot(g);add(s.x,s.y,z===1?'Go upstairs':'Go downstairs',z===1?'upstairs':'downstairs',30)}
 for(let a of g.home.placed){
  if((a.f||0)!==floorOf(z))continue
  let b=cabin.box(a),cmd=b.def.use
  if(!cmd)continue
  // Measure reach from the edge of the rotated footprint instead of a fixed location.
  let dx=clamp(p.x-b.x,-(b.w-1)*12,(b.w-1)*12),dy=clamp(p.y-b.y,-(b.h-1)*12,(b.h-1)*12)
  add(b.x+dx,b.y+dy,({rest:'Rest in bed',tank:'Fill flasks',hearth:'Tend hearth',bench:'Use workbench',store:'Open stores'})[cmd],cmd,cmd==='rest'?38:35)
 }
 }else{
 let r=g.rooms[z],left=g.enemies.filter(e=>e.z===z&&e.hp>0).length;
 if(!r?.looted)add(0,-59*delve.S,left?left+' guards left':'Open cache',left?'guard':'open',44);
 if(r)delve.option(g,p,r,left,add)
 }
 }
 if(p.z===Number(g.companion.recruited)){
  const q=companionAt(g)
  if(q&&!q.live)add(q.x,q.y,p.z?'Talk to '+realm.names[0]:'Meet survivor','companion',p.z?32:44)
 }
 return u.sort((a,b)=>a.d-b.d)[0]||null
}
function fieldAction(g,p,i,cmd){
 let option=usePrompt(g,p);if(!option||cmd!==option.cmd)return tip(g,'Step closer',i);
 g.started=true;
 if(cmd.startsWith('enter')){
 let z=+cmd.slice(5)
 if(z===7&&option.source)p.mineReturn={...option.source}
 else delete p.mineReturn
 if(inn(z)){
  const b=host(g,z);if(!b)return
  const q=porch(b,8,i?9:-9);p.stoop={x:q.x,y:q.y};return transit(g,p,z,i?14:-10,cabin.exit(den(g,z)).y-24)
 }
 transit(g,p,z,i?16:-14,isHome(z)?52:52*delve.S);
 return
 }
 if(cmd==='upstairs'||cmd==='downstairs'){
  const s=cabin.stairFoot(g),b=host(g,p.z);return transit(g,p,b?cmd==='upstairs'?inner.upOf(b):inner.zOf(b):cmd==='upstairs'?LOFT:1,s.x+(i?9:-9),s.y+14)
 }
 if(cmd==='store')return
 if(cmd==='leave'){
 if(inn(p.z)){const q=porch(host(g,p.z),8,i?9:-9);return transit(g,p,0,q.x,q.y)}
 let dest=doorway(entry(g,p.z,p),8,i?13:-13)
 delete p.mineReturn
 return transit(g,p,0,dest.x,dest.y)
 }
 if(cmd==='down'||cmd==='boss')return transit(g,p,delve.next(p.z),i?16:-14,52*delve.S)
 if(cmd==='up')return transit(g,p,delve.prev(p.z),i?16:-14,52*delve.S)
 if(cmd==='vault')return transit(g,p,delve.vault(p.z),i?16:-14,52*delve.S)
 if(cmd==='supply'){
  const s=g.rooms[p.z];s.searched=true;const a=put(g,delve.supplies[p.z])
  xp(g,p,6);emit(g,'loot',p.x,p.y,a,'cache',p.z)
  return tip(g,resources(a)||'Storage full · Add a chest or storehouse',i)
 }
 if(cmd==='seal0'||cmd==='seal1'){
  let s=g.rooms[p.z];s.seals|=cmd==='seal0'?1:2
  emit(g,'build',p.x,p.y,'',gold,p.z)
  return tip(g,s.seals===3?(s.looted?'Boss chamber open':'Both active · Collect the cache'):'One more to activate')
 }
 if(cmd==='guard'||cmd==='sealed')return tip(g,option.label,i);
 if(cmd==='refill'||cmd==='tank'){
 if(g.r[7]>=8&&p.thirst>=95)return tip(g,'Flasks full',i);
 g.r[7]=Math.max(g.r[7],8);p.thirst=100;tip(g,'Water refilled',i)
 }else if(cmd==='open'){
 let state=g.rooms[p.z];if(!state||state.looted)return;
 let a=put(g,delve.cache(p.z,room(p.z).goods));
 if(delve.isBoss(p.z))g.relics[p.z]=true
 state.looted=true;g.feats.caches=(g.feats.caches||0)+1;xp(g,p,12+6*delve.depth(p.z));
 emit(g,'loot',p.x,p.y,a,'cache',p.z);tip(g,delve.isBoss(p.z)?delve.relic(p.z):'Cache secured  ·  '+roomName(g,p.z),i)
 }else if(cmd==='rest'){
 if(p.hp>=100&&p.heat>=98)return tip(g,'Already rested',i);
 if(!pay(g,[0,0,0,1],i))return;
 p.hp=Math.min(100,p.hp+50);p.heat=100;p.en=100;tip(g,'Rested  ·  +50 HP',i)
 }else if(cmd==='warm'||cmd==='hearth'){p.heat=100;tip(g,'Warm again',i)}
}
function maintain(g,p,i,dt){
 if(p.dead>0)return;
 if(g.creative){Object.assign(p,{hunger:100,thirst:100,heat:100,infection:0,suffer:0,hp:100});return}
 let mult=p.skills[2]>=1?.65:1;
 p.hunger=Math.max(0,p.hunger-dt*.26*mult);
 p.thirst=Math.max(0,p.thirst-dt*.38*mult);
 const pit=!p.z&&g.walls.find(b=>b.s===15&&d2(p,b)<(b.plus?84:60))
 if(pit?.plus&&!p.hurt&&p.hp<100){
  p.healClock=(p.healClock||0)+dt
  if(p.healClock>=.5){p.healClock-=.5;p.hp++;pit.altered=true}
 }
 let warm=!!pit||indoor(p.z)||!p.z&&g.walls.some(b=>b.s===10&&d2(p,b)<66);
 let cold=(!p.z&&wet(p.x,p.y)&&!onDeck(g,p)?1.2:0)+(g.night&&!p.z?(under(g,4)?2.05:.84):p.z&&!indoor(p.z)&&delve.family(p.z)>=6?.23:0);
 p.heat=clamp(p.heat+dt*(warm?8:cold?-cold*(p.skills[2]>1?.5:1):.75),0,100);
 if(p.infection>0)p.infection=Math.min(100,p.infection+dt*.035);
 if(!p.hunger||!p.thirst||p.heat<15||p.infection>=75){
 p.suffer+=dt;if(p.suffer>=3){p.suffer=0;hurt(g,p,4)}
 }else p.suffer=0
}
function special(g,p,i,c){
 if(c.k==='action'){fieldAction(g,p,i,c.cmd);return true}
 if(c.k==='drink'||c.k==='cure'){
 let drink=c.k==='drink',j=drink?7:8;
 if(!g.r[j])tip(g,drink?'Refill at the river or shelter':'Make serum at a workbench, or search Pine Mart',i);
 else if(drink?p.thirst>=99:!p.infection&&p.hp===100)tip(g,drink?'Already hydrated':'Already healthy',i);
 else{g.r[j]--;if(drink)p.thirst=100;else{p.infection=0;p.hp=Math.min(100,p.hp+35)}g.started=true}
 return true
 }
 if(c.k==='skill'){
 let j=c.branch;
 if(Number.isInteger(j)&&j>=0&&j<3&&p.points>0&&p.skills[j]<3&&p.skills[j]===c.expect){
 p.points--;p.skills[j]++;if(p.skills[2]===3)p.infection=0;tip(g,stats[j][p.skills[j]]+' learned',i)
 }
 return true
 }
 if(c.k==='indoorCraft'){
  if(!isHome(p.z)||usePrompt(g,p)?.cmd!=='bench'||!Number.isInteger(c.recipe))return true
  const q=recipes[c.recipe];if(q&&pay(g,q.cost,i)){gain(g,q.yield);tip(g,'Crafted '+q.name,i)}return true
 }
 if(c.k==='station'){
 let b=g.walls.find(o=>o.id===c.id);
 if(!b||!reaches(g,p,b,48)){tip(g,'Stand beside the station',i);return true}
 if(b.s===8){
 if(!p.infection&&p.hp>=100)tip(g,'Already healthy',i);
 else if(pay(g,b.plus||powered(g,b)?[0,0,0,1]:[0,0,0,2,0,0,0,1],i)){
 p.hp=100;p.infection=0;tip(g,'Treated at the clinic',i)
 }
 }else if(b.s===9){
 let recipe=recipes[c.recipe];if(!Number.isInteger(c.recipe)||!recipe)return true;
 if(pay(g,recipe.cost,i)){gain(g,recipe.yield);if(b.plus)g.r[0]+=1;tip(g,'Crafted '+recipe.name,i)}
 }else if(b.s===34){
 const recipe=smelts[c.recipe];if(!Number.isInteger(c.recipe)||!recipe)return true
 if(recipe.plus&&!b.plus)return tip(g,'Needs a blast furnace',i),true
 if(pay(g,recipe.cost,i)){gain(g,recipe.yield);tip(g,'Made '+recipe.name,i)}
 }
 b.altered=true;g.started=true;return true
 }
 if(c.k==='undo'){
 if(undoable(g,p)){
 let set=new Set(p.undo.ids);
 g.walls=g.walls.filter(b=>!set.has(b.id));gain(g,p.undo.cost);g.placed-=set.size;p.undo=null;
 tip(g,'Build undone  ·  Materials returned',i)
 }else tip(g,'That build has changed',i);
 return true
 }
 return false
}
const recipes=[
 {name:'Serum',cost:[3,0,1,2,0,0,0,1],yield:[0,0,0,0,0,0,0,0,1]},
 {name:'Clockwork gear',cost:[5,3,3],yield:[0,0,0,0,1]},
 {name:'Tempered plate',cost:[3,6,5],yield:[0,0,0,0,0,1]},
 {name:'Cloth',cost:goods({fiber:5}),yield:goods({cloth:1})}
];
const smelts=[
 {name:'2 bricks',cost:goods({clay:5,coal:1}),yield:goods({brick:2})},
 {name:'Steel',cost:goods({iron:3,coal:2}),yield:goods({steel:1})},
 {name:'Sun core',plus:true,cost:goods({gear:1,plate:1,steel:2}),yield:goods({core:1})}
]

// Saves store supplies by position. Only ever append to these lists.
const resourceNames=['wood','stone','iron','berries','gear','plate','sun core','flask','serum','coal','clay','fiber','brick','steel','cloth','coin','arrow'];
const resourceIcons=['wood','stone','iron','berry','cog','plate','core','water','serum','coal','clay','fiber','brick','steel','cloth','coin','arrow'];
const R=Object.fromEntries(['wood','stone','iron','berries','gear','plate','core','flask','serum','coal','clay','fiber','brick','steel','cloth','coin','arrow'].map((k,i)=>[k,i]))
const counted=new Set([4,5,6,7,8,12,15,16])
// Raw goods fill the stores. Parts, medicine and worked goods do not.
const bulk=[0,1,2,3,9,10,11]
const homeStore=[120,150,200,260,340,450]
const CHESTS={100:25,'035':40}
function capacity(g){
 let n=g.base.built?homeStore[g.base.lvl]:homeStore[0]
 if(g.base.built)for(const a of g.home.placed)n+=CHESTS[a.key]||0
 for(const b of g.walls)if(b.s===33&&b.hp>0)n+=Math.round((b.plus?300:150)*(realm.workers(g,b)?1.25:1))
 return n
}
const room4=(g,i)=>g.creative?Infinity:bulk.includes(i)?Math.max(0,capacity(g)-(g.r[i]||0)):Infinity
// Everything found, won or harvested stops at the limit. Refunds of your own
// buildings and supplies already above it are never taken away.
function put(g,c){
 const kept=c.map((v,i)=>v>0?Math.min(v,room4(g,i)):v)
 gain(g,kept)
 return kept
}
// Loot from chests, caches and enemies. Says so when part of it had to stay behind.
function stow(g,c,i=-1){
 const kept=put(g,c)
 if(kept.some((v,k)=>v<c[k])&&!(g.p[i]?.fullUntil>g.time)){if(g.p[i])g.p[i].fullUntil=g.time+3;tip(g,'Storage full · Some of it was left behind',i)}
 return kept
}
const fits=(g,c)=>c.every((v,i)=>!v||room4(g,i)>=v)
// Rough worth of one unit in coins. Trades, crafting and costs follow this table.
const worth=[1,1.2,2.6,1,16,24,70,1,14,2,1.5,1.3,6,12,7,1,.4]
const lots=[10,10,5,10,1,1,1,3,1,5,5,5,2,1,1]
function price(i,buy){
 const v=worth[i]*lots[i]
 return buy?Math.ceil(v*1.3):Math.max(1,Math.floor(v*.6))
}
const dailyLots=g=>4*Math.max(1,g.walls.filter(b=>b.s===23&&b.hp>0).length)
const dealsLeft=g=>g.creative?99:g.town.deals?.day===g.day?Math.max(0,dailyLots(g)-g.town.deals.n):dailyLots(g)
const homeNames=['Canvas tent','Woodland Cabin','Ranger Lodge','Stone Hall','Watch Keep','Sun Citadel'];
const homeSkills=['An empty room to furnish yourself','Three tower slots','Stone walls and frost beacons','Iron walls and 35 HP of repairs to each defense at dawn','Automatic crossbow on the roof','Twin crossbows and 90 HP of repairs to each defense at dawn'];
const fences={
 rail:{name:'Rail fence',hp:64,cost:[2],next:'log',extra:[2],hint:'Cheap perimeter'},
 log:{name:'Palisade',hp:118,cost:[4],next:'stone',extra:[2,4,1],hint:'Strong timber posts'},
 thorn:{name:'Barbed fence',hp:94,cost:[3,0,1],next:'stone',extra:[2,5,1],hint:'Returns 10 damage per hit'},
 stone:{name:'Stone wall',hp:270,level:2,next:'iron',extra:goods({stone:4,steel:1}),hint:'Heavy masonry'},
 iron:{name:'Iron wall',hp:490,level:3,hint:'Heavy armor reduces each hit by 4'}
};
const upgrades={
 13:{name:'Rain cistern',level:1,hp:175,cost:[3,4,2],hint:'Collects 4 flasks at dawn'},
 14:{name:'Iron derrick',level:2,hp:230,cost:[7,8,4,0,1,1],hint:'Extracts 14 stone and 4 iron at dawn'},
 15:{name:'Healing hearth',level:1,hp:180,cost:[6,4,1,3],hint:'Restores 2 HP per second within 84 units while out of danger'},
 16:{name:'Beacon lamp',level:1,hp:150,cost:[3,1,2],hint:'Lights a wider area'},
 17:{name:'Machine shop',level:2,hp:245,cost:[9,7,4,0,1],hint:'Makes a gear and a plate at dawn with power'},
 18:{name:'Tempest coil',level:3,hp:235,cost:[8,6,4,0,2,0,1],hint:'Longer range and 38 damage to up to 5 enemies'},
 19:{name:'Paved walk',level:1,hp:160,cost:[0,2],hint:'Move 45% faster on this tile'},
 20:{name:'Portcullis',level:2,hp:520,cost:[4,5,4,0,0,1],hint:'A metal gate that returns 10 damage per strike'},
 7:{name:'Twin sentry',level:2,hp:300,cost:[8,6,5,0,1,2],hint:'Longer range and double damage'},
 8:{name:'City hospital',level:1,hp:330,cost:[8,6,2,0,1],hint:'Full treatment for one food even without power. The medic heals 40 HP at dawn'},
 9:{name:'Precision bench',level:1,hp:210,cost:[6,5,3,0,1],hint:'Recover one wood per craft'},
 10:{name:'Twin powerhouse',level:1,hp:340,cost:[10,14,6,0,0,2],hint:'Makes 24 power and holds twice the coal'},
 69:{name:'Battery field',level:2,hp:270,cost:[8,10,8,0,3,1],hint:'Makes 14 power by day and 5 at night'},
 11:{name:'Greenhouse',level:1,hp:160,cost:[7,6,2],hint:'Grows 8 food per dawn, plus 2 if powered'},
 33:{name:'Great storehouse',level:2,hp:420,cost:goods({wood:30,stone:20,brick:10,cloth:2}),hint:'Holds 300 of every raw material'},
 34:{name:'Blast furnace',level:2,hp:300,cost:goods({stone:18,gear:1,plate:1,brick:10}),hint:'Smelts up to 2 steel at dawn from your stores'},
 35:{name:'Twin ballista',level:3,hp:290,cost:goods({wood:16,gear:2,plate:1,steel:4}),hint:'Fires two bolts at once'},
 2:{name:'Steel spikes',hp:186,cost:goods({stone:3,steel:1}),hint:'36 damage on contact',level:2},
 3:{name:'Repeater tower',hp:230,cost:[8,4,3,0,1],hint:'Shoots 40% sooner, with longer reach',level:2},
 4:{name:'Powered mill',hp:210,cost:[8,6,3,0,1],hint:'Produces 26 wood per dawn',level:2},
 5:{name:'Glacier beacon',hp:240,cost:[0,8,3,0,0,0,1],hint:'Slows enemies by 70% over a larger area',level:3}
};
// Second and third upgrades. Each keeps what came before and adds to it.
const steps=(a,b)=>[a,b].map(([name,hp,hint,cost],i)=>({name,hp,hint,cost:goods(cost),level:i?4:3}))
const elite={
 2:steps(['Hooked spikes',280,'50 damage and slows what survives',{stone:6,steel:3}],['Thorn bed',400,'68 damage on contact',{stone:10,steel:5,plate:1}]),
 3:steps(['Longshot tower',330,'40% more damage and a longer reach',{wood:30,iron:12,gear:2,steel:4,brick:8}],['Dragon spire',460,'Almost double damage. Arrows burn',{wood:50,iron:20,gear:4,core:1,steel:10,brick:16}]),
 5:steps(['Winter beacon',330,'Slows a wider area',{stone:20,plate:2,core:1,steel:4}],['Heart of winter',430,'Slows and chips away at every enemy in reach',{stone:34,plate:4,core:2,steel:8}]),
 7:steps(['Gatling sentry',420,'40% more damage',{iron:20,gear:4,plate:2,steel:6}],['Storm sentry',560,'Almost double damage',{iron:34,gear:7,plate:4,core:1,steel:12}]),
 18:steps(['Thunder coil',330,'Stronger bolts for up to 7 enemies',{iron:18,gear:4,core:1,steel:6}],['Sky anchor',430,'The storm stays for up to 9 enemies',{iron:30,gear:7,core:3,steel:12}]),
 35:steps(['Siege ballista',400,'Bolts pass through armor',{wood:30,gear:3,plate:2,steel:8}],['Kingbreaker',540,'Made for the biggest thing out there',{wood:50,gear:6,plate:4,core:1,steel:16}]),
 36:steps(['Watch platform',360,'The guard shoots harder and farther',{wood:34,iron:14,steel:4,cloth:2}],['Champion’s post',500,'Fire arrows from a veteran guard',{wood:56,iron:24,gear:3,steel:9,cloth:4}]),
 37:steps(['Burning tar',260,'Tar that never stops burning',{coal:14,clay:10,iron:6}],['Pitch lake',360,'Twice the heat',{coal:28,clay:18,steel:4}]),
 38:steps(['Powder barrel',110,'160 damage in a wide circle',{coal:16,iron:10,steel:2}],['Doom cask',150,'230 damage in a wide circle',{coal:30,gear:2,steel:6}]),
 39:steps(['Trebuchet',380,'Bigger rocks, longer reach',{wood:44,stone:40,gear:3,steel:6}],['Skyfall engine',520,'Burning boulders',{wood:70,stone:70,gear:6,core:1,steel:12}]),
 40:steps(['Furnace tower',400,'A hotter, wider flame',{brick:16,coal:24,plate:2,steel:5}],['Dragon furnace',540,'Nothing crosses it twice',{brick:30,coal:40,plate:4,core:1,steel:10}])
}
Object.assign(upgrades,{
 36:{name:'Ranger post',level:2,hp:250,cost:goods({wood:18,iron:8,gear:1}),hint:'The guard shoots half again as hard'},
 37:{name:'Hot tar',level:2,hp:180,cost:goods({coal:8,clay:6}),hint:'Burns whatever wades through'},
 38:{name:'Iron keg',level:2,hp:80,cost:goods({coal:8,iron:6}),hint:'120 damage instead of 80'},
 39:{name:'Counterweight thrower',level:3,hp:290,cost:goods({wood:26,stone:24,gear:1,plate:1}),hint:'Heavier rocks'},
 40:{name:'Bellows tower',level:3,hp:310,cost:goods({brick:10,coal:14,gear:1,steel:2}),hint:'A longer flame'}
})
const tierOf=b=>b.tier||Number(!!b.plus)
// Damage by tier. Older defenses already grew with their first upgrade.
const might=b=>(b.s>=36?[1,1.5,2.1,2.9]:[1,1,1.4,1.9])[tierOf(b)]
const reachOf=(b,n)=>n*(1+.09*Math.max(0,tierOf(b)-(b.s>=36?0:1)))
function stop(p){
 p.goal=null;p.harvest=null;p.chase=0;p.dx=0;p.dy=0;p.step=0;p.dash=0;p.walkX=p.walkY=0
}
const loose=n=>n.k==='sticks'||n.k==='pebbles'
function clearPiles(g,x,y){
 if(Math.abs(x)>100||Math.abs(y)>130)return
 for(const n of groundPiles)if(Math.abs(x-n.x)<19&&Math.abs(y-n.y)<18)g.taken[n.id]=g.day
}
function freshWall(g,s,x,y,kind='log'){
 clearPiles(g,x,y)
 const u=s===1?fences[kind]:items[s];
 return {id:++g.bid,x,y,s,turn:0,kind:s===1?kind:null,thorns:s===1&&kind==='thorn',plus:false,hp:u.hp,max:u.hp,cd:0,hit:0,angle:0,paid:[...u.cost]}
}
function migrate(g){
 setWorld(g.worldSeed);g.worldSeed=liveSeed;
 const old=g.town?.deals;g.town=town.seed(g.town);if(old)g.town.deals=old
 // Versions before 3.0 used smaller rooms and fewer floors. Bring anyone who
 // saved below ground back to the entrance and let the rooms restock.
 if(g.v===3){
  for(const p of [...g.p,...(g.reserved?[g.reserved]:[])])if(p.z>1){
   const q=doorway(entry(g,p.z,p),8);p.z=0;p.x=q.x;p.y=q.y;delete p.mineReturn
  }
  g.rooms={};g.enemies=g.enemies.filter(e=>!e.z);g.shots=(g.shots||[]).filter(s=>!s.z)
  for(const [id,n] of Object.entries(g.taken))if(n>0)g.taken[id]=Math.min(n,g.day)
 }
 g.r=resourceNames.map((_,i)=>g.r[i]||0);
 g.bid=g.bid||0;
 for(let p of g.p){stop(p);p.sel=0;p.placing=0;p.movingId=0;p.fence=p.fence||'log'}
 for(let b of g.walls){
 clearPiles(g,b.x,b.y)
 if(!b.id)b.id=++g.bid;
 if(b.s===1&&!b.kind)b.kind='log';
 if(!b.paid)b.paid=[...(b.s===1?fences[b.kind]:items[b.s]).cost]
 }
 if(!g.v||g.v<3){
 g.base.built=true;g.base.y=0;g.base.z=1;g.rooms={};g.shots=[];g.r[7]=5;g.r[8]=1;
 g.p.forEach(p=>Object.assign(p,zoneState()));g.enemies.forEach(e=>e.z=0);
 clearLand(g)
 }
 const legacy=!Array.isArray(g.kit)
 if(legacy&&!g.started&&!g.base.built)g.r=provisions()
 g.kit=tools.map((_,k)=>k===4?0:k>4&&legacy?0:legacy?Number(!!(g.started||g.base.built)):Number.isInteger(g.kit[k])?clamp(g.kit[k],0,5):0)
 g.companion=g.companion?.recruited===true?{recruited:true,day:g.companion.day||g.day}:{recruited:false}
 for(const p of [...g.p,...(g.reserved?[g.reserved]:[])]){
  normalizeRanger(p)
  if(p.avatar!==0&&p.avatar!==1)p.avatar=null
  if(!unlocked(g,p.tool))p.tool=4
 }
 restoreVillage(g);
 if(!g.home)g.home=cabin.seed()
 if(g.v<6)cabin.strip(g)
 for(const a of g.home.placed)a.t=cabin.facing(a.key,a.t)
 if(!g.relics)g.relics={}
 for(let [id,s] of Object.entries(g.rooms)){
  if(!s.plan){
   s.plan=delve.plan(g.worldSeed,+id,s.day||g.day,rnd)
   for(const a of [...g.p,...g.enemies,...(g.reserved?[g.reserved]:[])])if(a.z===+id)Object.assign(a,delve.nearest(s,a))
  }
  s.seals=s.seals||0
  delve.addStairs(s.plan,+id)
  for(const a of [...g.p,...g.enemies,...(g.reserved?[g.reserved]:[])])if(a.z===+id)Object.assign(a,delve.nearest(s,a))
 }
 g.base.turn=turn(g.base.turn)
 for(const w of g.walls)w.turn=turn(w.turn)
 g.p.forEach(p=>{
  cabin.standClear(g,p)
  if(!p.z&&g.base.built&&inside(p,g.base))Object.assign(p,doorway(g.base,8))
 })
 realm.seed(g);realm.syncFolk(g,town.stats(g).people)
 if(g.v<7)enlarge(g)
 g.power=powerSeed(g.power);cabin.settle(g)
 g.v=7;g.ev=[];g.paused=false;land.sync(g);return g
}
/* Version 7: the hospital, powerhouse, winch and press need 3 x 3 tiles. In an older
   world each keeps its place if there is room, or else moves to the nearest free plot.
   If there is none, its full price comes back. */
function enlarge(g){
 land.sync(g)
 for(const p of [...g.p,...(g.reserved?[g.reserved]:[])])if(p.z&&delve.family(p.z)===2){const q=doorway(everyPlace[0],8);p.z=0;p.x=q.x;p.y=q.y;p.goal=null}
 for(const c of g.crew||[])if(delve.family(c.z)===2){c.z=0;c.x=g.p[0].x+14;c.y=g.p[0].y}
 for(const id of Object.keys(g.rooms))if(delve.family(+id)===2)delete g.rooms[id]
 g.enemies=g.enemies.filter(e=>delve.family(e.z)!==2)
 if(g.kit[6]>0)g.r[16]=(g.r[16]||0)+30
 const moved=[],gone=[]
 for(const b of g.walls.filter(b=>[8,10,14,17].includes(b.s))){
  const full=details(b).hp||items[b.s].hp;b.hp=Math.max(1,Math.round(b.hp/b.max*full));b.max=full
  if(b.s===10)b.fuel=20
  let best=null
  if(g.base.built)for(let r=0;r<=14&&!best;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   if(Math.max(Math.abs(i),Math.abs(j))!==r)continue
   const x=b.x+i*TILE,y=b.y+j*TILE
   if((!best||i*i+j*j<best.d)&&!plotTaken(g,x,y,b.s,b.id))best={x,y,d:i*i+j*j}
  }
  if(!best){gain(g,b.paid);g.walls.splice(g.walls.indexOf(b),1);gone.push(items[b.s].name);continue}
  if(best.d)moved.push(items[b.s].name)
  Object.assign(b,{x:best.x,y:best.y});clearPlot(g,b.x,b.y,b.s);town.invalidate(g);districtCache.delete(g)
 }
 for(const p of g.p)if(!p.z){const b=g.walls.find(b=>town.span(b.s)===3&&town.covers(b,p.x,p.y));if(b)Object.assign(p,porch(b,10))}
 g.news=(moved.length?'Moved to a bigger plot: '+[...new Set(moved)].join(', ')+'. ':'')+(gone.length?'No room for: '+[...new Set(gone)].join(', ')+'. Materials returned.':'')
}
// Trees and rocks give way. Water, landmarks and other buildings do not.
const plotTaken=(g,x,y,s,id)=>{const was=g.creative;g.creative=true;try{return spot(g,x,y,s,id)}finally{g.creative=was}}
const at=(g,x,y)=>closeBuildings(g,x,y).find(b=>town.covers(b,x,y));
function plan(g,x,y,ex,ey,kind,bend=false){
 // Snap to the dominant axis and check the whole line before spending anything.
 let u=fences[kind],tiles=[],error='';
 if(!['log','rail','thorn'].includes(kind)||![x,y,ex,ey].every(q=>Number.isInteger(q)&&Math.abs(q)<=WORLD&&q%24===0))
 return {tiles,cost:[],error:'Invalid fence line'};
 let dx=ex-x,dy=ey-y;
 if(!bend){if(Math.abs(dx)>=Math.abs(dy))dy=0;else dx=0}
 let nx=Math.abs(dx)/24,ny=Math.abs(dy)/24,len=nx+ny;
 if(len>36)return {tiles,cost:[],error:'Line too long'};
 for(let n=0;n<=len;n++){
 let tx=x+24*Math.min(n,nx)*Math.sign(dx),ty=y+24*Math.max(0,n-nx)*Math.sign(dy);
 if(len&&at(g,tx,ty)?.s===1)continue;
 let issue=spot(g,tx,ty,1);
 if(!error)error=issue;
 tiles.push({x:tx,y:ty,issue})
 }
 let cost=u.cost.map(v=>v*tiles.length);
 if(!tiles.length)error='Already fenced';
 return {tiles,cost,error}
}
function buildRow(g,p,i,c){
 const {x,y}=c;
 let kind=p.fence||'log',q=plan(g,x,y,c.ex??x,c.ey??y,kind,c.bend);
 if(q.error)return tip(g,q.error,i);
 if(!pay(g,q.cost,i))return;
 for(let t of q.tiles){
 g.walls.push(freshWall(g,1,t.x,t.y,kind));
 emit(g,'build',t.x,t.y,'',gold)
 }
 rememberBuild(g,p,q.tiles.length,q.cost);g.placed+=q.tiles.length;g.started=true
}
function details(b){return b.s===1?fences[b.kind]:tierOf(b)>1?elite[b.s][tierOf(b)-2]:b.plus?upgrades[b.s]:items[b.s]}
function nextTier(b){
 if(b.s!==1)return b.plus?elite[b.s]?.[tierOf(b)-1]||null:upgrades[b.s];
 let u=details(b);
 if(!u.next)return null;
 return {...fences[u.next],kind:u.next,cost:u.extra}
}
// Recompute the row on the host and compare IDs with the player's preview.
// A missing, replaced or extended section cancels the whole purchase.
function upgradeRow(g,b,axis){
 if(!b||b.s!==1||!nextTier(b)||!['x','y'].includes(axis))return null;
 let line=[b];
 for(const step of [-24,24]){
 let t=b;
 while(true){
 t=at(g,t.x+(axis==='x'?step:0),t.y+(axis==='y'?step:0));
 if(!t||t.s!==1||t.kind!==b.kind)break;
 if(step<0)line.unshift(t);else line.push(t)
 }
 }
 if(line.length<2)return null;
 return {line,cost:nextTier(b).cost.map(q=>q*line.length),ids:line.map(w=>w.id).join(',')}
}
function improve(g,b,i,order){
 let next=nextTier(b);
 if(!next)return tip(g,'Already fully upgraded',i);
 if(g.base.lvl<(next.level||0)&&!g.creative)return tip(g,'Requires '+homeNames[next.level],i);
 let line=[b],cost=next.cost;
 if(order.mode==='row'){
 let row=upgradeRow(g,b,order.axis);
 if(!row||row.ids!==order.ids)return tip(g,'Fence row changed. Select it again.',i);
 line=row.line;cost=row.cost
 }
 if(!pay(g,cost,i))return;
 for(let section of line){
 next.cost.forEach((a,j)=>section.paid[j]=(section.paid[j]||0)+a);
 if(section.s===1)section.kind=next.kind;else{section.tier=tierOf(section)+1;section.plus=true}
 section.hp=section.max=next.hp;section.altered=true;
 }
 g.started=true;emit(g,'build',b.x,b.y,(line.length===1?'':line.length+' × ')+next.name,gold)
}
function refund(b){
 return b.paid.map((a,i)=>i>=4?(b.hp>=b.max*.5?a:0):Math.floor(a*.6*b.hp/b.max))
}
function manage(g,b,i,mode,order={}){
 if(!b)return tip(g,'Select a building',i);
 if(mode==='improve'||mode==='row')return improve(g,b,i,order);
 if(mode==='salvage'){
 if(b.s===21)g.town.people=Math.min(g.town.people,Math.max(0,town.stats(g).beds-4))
 g.started=true;gain(g,refund(b));g.walls.splice(g.walls.indexOf(b),1);
 emit(g,'build',b.x,b.y,'Salvaged',gold);return
 }
 if(mode==='repair')fix(g,b,i)
}


const looks=['Survivor','Medic','Scavenger','Soldier','Scientist','Hunter','Lumberjack','Biker'];
const validLook=n=>n===0;
// The hand slot is per Survivor. Camp tool upgrades apply to both seats.
const tools=[
 {name:'Axe',icon:'axe',art:'axe',damage:28,hint:'Chop pine and oak'},
 {name:'Pickaxe',icon:'pickaxe',art:'pickaxe',damage:10,hint:'Mine stone and iron'},
 {name:'Bat',icon:'bat',art:'bat',damage:32,hint:'Heavy melee'},
 {name:'Sword',icon:'sword',art:'sword',damage:34,hint:'Strongest melee'},
 {name:'Fists',icon:'fist',damage:4,hint:'Empty hands'},
 {name:'Spear',icon:'spear',art:'spear',damage:30,range:56,pace:1.1,hits:3,hint:'Long reach, hits a line'},
 {name:'Bow',icon:'bow',art:'bow',damage:26,range:158,pace:1.55,ranged:true,ammo:true,hint:'Shoots from a safe distance. Uses arrows'},
 {name:'War hammer',icon:'warhammer',art:'hammer',damage:52,range:42,pace:1.75,hits:6,push:14,hint:'Slow, heavy, knocks back'},
 {name:'Emberfang',icon:'emberblade',art:'ember',damage:58,range:46,hits:5,burn:3,saga:'ember',hint:'Sets enemies on fire'},
 {name:'Stormcaller',icon:'storm',art:'storm',damage:46,range:176,pace:1.35,ranged:true,chain:3,saga:'storm',hint:'Lightning jumps between enemies'},
 {name:'Rootbreaker',icon:'root',art:'root',damage:84,range:66,pace:1.7,hits:12,push:22,saga:'root',hint:'Shakes the ground around you'},
 {name:'Frostpike',icon:'frost',art:'frost',damage:54,range:64,pace:1.05,hits:5,chill:3,saga:'frost',hint:'Freezes enemies to a crawl'}
];
// Armor, shield and boots are shared by both players, like the tools.
const suits=[
 {name:'Armor',icon:'armor',gain:'6% less damage per tier',cost:[8,0,4,0,0,0,0,0,0,0,0,6]},
 {name:'Shield',icon:'shield',gain:'6% chance per tier to block a hit',cost:[14,0,6]},
 {name:'Boots',icon:'boots',gain:'3% faster walking per tier',cost:[4,0,1,0,0,0,0,0,0,0,0,8]}
]
const suitNeed=['','Pitch a tent','Pitch a tent','Upgrade to a cabin','Raise the Ranger Lodge','Raise the Stone Hall']
const suitExtra=[null,[],goods({iron:6,fiber:4}),goods({iron:10,cloth:1,gear:1}),goods({iron:14,cloth:3,plate:1,steel:3}),goods({iron:20,cloth:5,plate:3,core:1,steel:8})]
function suitPlan(g,i){
 const rank=(g.suit[i]||0)+1
 if(!suits[i]||rank>5)return null
 if(g.creative)return {rank,cost:[],need:'',ready:true}
 const a=suits[i].cost,b=suitExtra[rank],cost=Array.from({length:16},(_,k)=>(a[k]||0)*rank+(b[k]||0))
 const need=!g.base.built||g.base.lvl<rank-2?suitNeed[rank]:rank>=3&&!g.walls.some(b=>b.s===9&&b.hp>0)&&!g.home.placed.some(b=>b.key==='020')?'Place a workbench':''
 return {rank,cost,need,ready:!need&&afford(g,cost)}
}
const toolOK=n=>Number.isInteger(n)&&n>=0&&n<tools.length;
const needed=n=>n?.k==='pine'||n?.k==='oak'?0:['ore','rock','coal','clay'].includes(n?.k)?1:-1;
// A blueprint is shared by the settlement. Equipping it only changes one hand.
const tiers=[
 {name:'Uncrafted',color:'#baa698',power:1},
 {name:'Common',color:'#e8e5d9',power:1},
 {name:'Rare',color:'#6cc1ff',power:1.25},
 {name:'Epic',color:'#d3a0ff',power:1.55},
 {name:'Legendary',color:'#ffbd45',power:1.95},
 {name:'Mythic',color:'#ff829d',power:2.45}
]
const special_=k=>!!tools[k]?.saga
const tierFor=(k,rank)=>special_(k)?{name:['Asleep','Awakened I','Awakened II','Awakened III'][rank]||'Awakened III',color:realm.sagas.find(s=>s.tool===k).color,power:[1,1,1.35,1.8][rank]||1}:tiers[rank]
const unlocked=(g,k)=>toolOK(k)&&(k===4||g.kit[k]>0)
function forgePlan(g,k){
 if(!toolOK(k)||k===4)return null
 const rank=(g.kit[k]||0)+1
 if(g.creative)return rank>(special_(k)?3:tiers.length-1)?null:{rank,cost:[],need:'',ready:true}
 if(special_(k)){
  if(rank>3)return null
  const done=realm.sagaState(g,tools[k].saga).done,cost=realm.awaken[rank-1]||[]
  return {rank,cost,need:done?'':'Finish its story',ready:done&&afford(g,cost)}
 }
 if(rank>=tiers.length)return null
 const cost=[null,[[3,2],[5,2],[7],[4,0,6],0,[7,2,3],[9,0,1,0,0,0,0,0,0,0,0,4],[8,9,4]][k],[5,3,2],[9,6,5,0,1],goods({wood:16,stone:10,gear:2,plate:1,steel:3,cloth:1}),goods({wood:24,stone:16,gear:3,plate:3,core:2,steel:7,cloth:2})][rank]
 let need=''
 if(!g.base.built&&(k===3||k>4||rank>=2))need='Pitch a tent'
 else if(rank>=3&&g.base.lvl<1)need='Upgrade to a cabin'
 else if(rank>=3&&!g.walls.some(b=>b.s===9&&b.hp>0)&&!g.home.placed.some(b=>b.key==='020'))need='Place a workbench'
 else if(rank>=4&&g.village.rank<rank-3)need='Reach '+ranks[rank-3]+' rank'
 return {rank,cost,need,ready:!need&&afford(g,cost)}
}
function forge(g,p,i,c){
 const plan=forgePlan(g,c.tool)
 if(!plan||c.expect!==plan.rank-1||p.avatar==null)return
 if(plan.need)return tip(g,plan.need,i)
 if(!pay(g,plan.cost,i))return
 const k=c.tool
 if(k===6&&plan.rank===1)g.r[16]=(g.r[16]||0)+20
 g.started=true;g.kit[k]=plan.rank;g.p.forEach(q=>q.undo=null)
 command(g,i,{k:'equip',tool:k})
 const t=tierFor(k,plan.rank);emit(g,'build',p.x,p.y,special_(k)?tools[k].name+' · '+t.name:t.name+' '+tools[k].name,t.color,p.z)
}
function strike(g,p,k=p.tool,rank=g.kit[k]){
 const amount=tools[toolOK(k)?k:4].damage
 const power=k===4?1:tierFor(k,rank)?.power||1
 return Math.round(amount*power*(1+(10*(g.base.axe-1)+(p.skills[0]?9:0))/28))+(g.relics[12]?4:0)
}
// Arrows are made by hand, anywhere. Some can be picked up again after a hit.
const fletching={cost:[3,1],n:10}
function fletch(g,p,i){
 if(!unlocked(g,6))return tip(g,'Craft a bow first',i)
 if(!pay(g,fletching.cost,i))return
 g.r[16]=(g.r[16]||0)+fletching.n;g.started=true;emit(g,'build',p.x,p.y,'+'+fletching.n+' arrows',gold,p.z)
}
const hasArrow=(g,p)=>!tools[p.tool]?.ammo||g.creative||g.r[16]>0
// The founder determines the one companion shared by both seats.
function companionAt(g){
 if(g.p[0].avatar==null)return null
 const avatar=1-g.p[0].avatar,home=g.companion.recruited
 const q={id:avatar?28:0,avatar,companion:true,packShown:!home,tool:4,z:home?1:0,heading:home?-.65:.67}
 if(home){
  const m=realm.member(g,0)
  if(m&&(realm.away(m)||m.down>0))return m.down>0?null:{...q,x:m.x,y:m.y,z:m.z,live:true,cid:m.cid}
  if(!g.base.built)return null
  // These tiles border the protected entrance aisle. Its top tile is always free.
  for(const x of [24,-24,0])if(!cabin.solid(g,x,17,0))return {...q,x,y:17}
  return {...q,x:0,y:41}
 }
 const site=sites[2]
 for(const [dx,dy] of [[42,47],[11,58],[-27,53],[50,-25],[-49,-28]]){
  const x=site.x+dx,y=site.y+dy
  if(!wet(x,y)&&!nodes.some(n=>Math.abs(n.x-x)<20&&Math.abs(n.y-y)<20))return {...q,x,y}
 }
 return {...q,x:site.x+27,y:site.y+28}
}
function invite(g,p,i){
 const q=companionAt(g)
 if(g.companion.recruited)return
 if(!q||p.avatar==null||p.z||d2(p,q)>44)return tip(g,'Meet the survivor at Lost Camp',i)
 if(!g.base.built)return tip(g,'Pitch a tent before inviting a companion',i)
 g.companion={recruited:true,day:g.day};g.started=true;stop(p)
 if(!realm.member(g,0))realm.enlist(g,0,'fighter')
 tip(g,'Your companion is waiting inside your home')
}
function canGather(g,p,n){
 const k=needed(n);if(k<0||p.tool===k)return true
 p.harvest=null;p.goal=null
 if(!(p.hintUntil>g.time)||p.hintTool!==k){
  p.hintTool=k;p.hintUntil=g.time+2
  tip(g,(unlocked(g,k)?'Equip ':'Craft ')+tools[k].name+' · Tap the first tool slot',g.p.indexOf(p))
 }
 return false
}
function normalizeRanger(p){
 p.look=0;p.undo=null
 if(!toolOK(p.tool))p.tool=0
 if(typeof p.packShown!=='boolean')p.packShown=true
}
const jobs=[null,
 {s:8, give:[0,0,0,4,0,0,0,1],get:[0,0,0,0,0,0,0,0,1], duty:'Tends wounds at dawn · +20 HP'},
 {s:17,give:[8,0,3],get:[0,0,0,0,1],duty:'Sorts scrap at dawn · +3 iron'},
 {s:3,give:[0,6,4],get:[0,0,0,0,0,1],duty:'Fires this tower 25% faster'},
 {s:9,give:[0,0,0,0,2,1],get:[0,0,0,0,0,0,1],duty:'Makes 1 serum at dawn'},
 {s:11,give:[5],get:[0,0,0,4],duty:'Brings 4 extra berries at dawn'},
 {s:4,give:[0,4],get:[8],duty:'Cuts 8 extra wood at dawn'},
 {s:10,give:[0,0,0,0,1],get:[0,0,6],duty:'Repairs all buildings by 15 HP at dawn'}
];
// Two hearts make every trade half again as generous.
const tradeYield=(g,j)=>jobs[j].get.map(v=>v&&realm.hearts(g,j)>=2?Math.ceil(v*1.5):v)
const jobFor=b=>jobs.findIndex(j=>j&&j.s===b?.s)
const post=(g,j)=>g.walls.find(b=>b.hp>0&&b.resident===j&&jobs[j]?.s===b.s)
const ranks=['Camp','Village','Town','Fortified City']
const grants=['','One extra building tile in every direction','Two extra tiles and 2 berries each dawn','Three extra tiles, 2 berries and 25 HP of repairs each dawn']
// Flood the home side using the same four edge neighbors as wall joining.
// A closed boundary has to contain a gate. An isolated gate elsewhere fails.
function enclosed(g){
 if(!g.base.built)return false
 const q=pad(g.base),blocks=new Map(),limit=Math.ceil(radius(g)/TILE)+2
 for(const b of g.walls)if((b.s===1||b.s===20)&&b.hp>0)blocks.set(b.x+','+b.y,b.s)
 const seen=new Set(),queue=[[q.x,q.y]],access=new Set()
 for(let i=0;i<queue.length;i++){
  const [x,y]=queue[i]
  if(Math.abs(x-q.x)>limit*TILE||Math.abs(y-q.y)>limit*TILE)return false
  for(const [nx,ny] of [[x-TILE,y],[x+TILE,y],[x,y-TILE],[x,y+TILE]]){
   const key=nx+','+ny
   if(blocks.has(key)){
    if(blocks.get(key)===20)access.add([nx+(nx-x),ny+(ny-y)].join(','))
   }else if(!seen.has(key)){seen.add(key);queue.push([nx,ny])}
  }
 }
 return [...access].some(k=>!seen.has(k)&&!blocks.has(k))
}
function progress(g){
 const rank=g.village.rank,staff=g.walls.filter(b=>b.hp>0&&b.resident&&jobs[b.resident]?.s===b.s).length
 let tasks=[]
 if(rank<3){
  const home=[1,2,4][rank],count=fn=>g.walls.filter(b=>b.hp>0&&fn(b)).length
  tasks=[[homeNames[home],Number(g.base.built&&g.base.lvl>=home),1],['Staffed buildings',staff,[2,4,7][rank]]]
  if(rank===0)tasks.push(['Farm plot or sawmill',count(b=>b.s===11||b.s===4),1])
  else tasks.push(['Gate',count(b=>b.s===20),1],rank===1?['Fence or wall sections',count(b=>b.s===1),8]:['Stone or iron walls',count(b=>b.s===1&&['stone','iron'].includes(b.kind)),16])
 }
 if(rank===2)tasks.push(['Enclose home with a gate',Number(enclosed(g)),1])
 return {rank,staff,tasks,ready:tasks.length>0&&tasks.every(([,have,need])=>have>=need)}
}
function restoreVillage(g){
 const v=g.village||{},rank=v.rank
 g.village={rank:Number.isInteger(rank)&&ranks[rank]?rank:0,used:{}}
 const claimed=new Set()
 for(let b of g.walls){
  if(!b.resident)continue
  const j=jobFor(b)
  if(j<1||b.resident!==j||claimed.has(j))delete b.resident
  else claimed.add(j)
 }
 for(let j=1;j<jobs.length;j++)if(v.used?.[j]===g.day)g.village.used[j]=g.day
}
// The staff assignment lives on the building, so a destroyed or salvaged
// workplace releases the specialist. Trade limits live on the village.
function villageOrder(g,p,i,c){
 if(c.k==='promote'){
  const info=progress(g)
  if((info.ready||g.creative&&info.rank<3)&&c.expect===info.rank){
   g.village.rank++;g.p.forEach(q=>q.undo=null)
   emit(g,'build',g.base.x,g.base.y,ranks[g.village.rank],gold)
   tip(g,'Welcome to your '+ranks[g.village.rank])
  }else tip(g,'Check your settlement goals',i)
  return
 }
 const b=g.walls.find(q=>q.id===c.id&&q.hp>0),j=jobFor(b)
 if(!b||j<1||c.role!==j)return tip(g,'Workplace unavailable',i)
 if(c.k==='assign'){
  const old=post(g,j)
  if(c.expect!==(old?.id||0))return tip(g,'Assignment has changed',i)
  if(c.release===true&&old!==b)return
  if(old)delete old.resident
  if(c.release!==true){b.resident=j;b.altered=true}
  tip(g,looks[j]+(c.release===true?' is available':' joined the '+items[b.s].name))
  return
 }
 if(b.resident!==j||!reaches(g,p,b,54))return tip(g,'Stand by the staffed building',i)
 if(c.day!==g.day||g.village.used[j]===g.day)return tip(g,'One trade per specialist each day',i)
 const give=jobs[j].give,get=tradeYield(g,j)
 if(!fits(g,get))return tip(g,'Storage full · Add a chest or storehouse',i)
 if(pay(g,give,i)){
  realm.addTrust(g,j,4)
  gain(g,get);g.village.used[j]=g.day;g.started=true
  emit(g,'loot',b.x,b.y,get,'trade');tip(g,looks[j]+' · Received '+resources(get),i)
 }
}
function residents(g,visible=()=>true){
 const out=[]
 for(let b of g.walls){
  const id=b.resident
  if(!id||jobs[id]?.s!==b.s||b.hp<=0||inner.has(b.s)||!visible(b)||realm.member(g,id)?.order&&realm.away(realm.member(g,id)))continue
  let point
  // Prefer the path or open foreground. Keep the resident within trade range.
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1],[-1,1],[0,-1],[-1,0],[-1,-1],[2,0],[0,2]]){
   let x=b.x+dx*24,y=b.y+dy*24,o=at(g,x,y)
   if(o&&o.s!==19||g.base.built&&inside({x,y},g.base)||wet(x,y)||out.some(q=>q.x===x&&q.y===y))continue
   if(land.list(x,y,17).some(n=>!g.taken[n.id]&&d2(n,{x,y})<16))continue
   point={x,y};break
  }
  out.push({...(point||{x:b.x+12,y:b.y+12}),id,building:b.id,heading:id%2?-.52:.52})
 }
 for(const q of townsfolk(g,out))if(visible(q))out.push(q)
 return out
}
// Every second neighbor without a job keeps the house by day. The rest go for walks.
const stays=(f,g)=>!g.night&&!f.job&&f.id%2===1
// Everyone inside a building right now, each at their own post.
function insiders(g,z){
 const b=host(g,z);if(!b)return []
 const up=floorOf(z)===1,list=[],put=q=>list.push({...q,...inner.stand(b.s,list.length,g.time,up),z,building:b.id,packShown:false})
 // By night the medic walks the ward upstairs.
 if((!inner.plans[b.s].up||up===!!g.night)&&b.resident&&jobs[b.resident]?.s===b.s&&!(realm.member(g,b.resident)?.order&&realm.away(realm.member(g,b.resident))))put({id:b.resident})
 if(up)return list
 const folk=g.folk||[],person=(f,work)=>({fid:f.id,id:f.id,citizen:true,tool:4,avatar:f.avatar,...body(f,work)})
 if(b.s===21){
  const at=town.stats(g).cottages.indexOf(b)
  folk.forEach((f,k)=>{if(k>>2===at&&(g.night||stays(f,g)))put(person(f))})
 }else if(!g.night||b.s===44)for(const f of folk)if(f.job===b.id)put(person(f,b))
 return list
}
/* Townsfolk walk between their work, their cottage and the places people like to
   meet, and stand still when they arrive. Only the picture depends on this, so
   every screen walks them on its own and nothing is saved or sent. */
const stroll={g:null,t:0,all:new Map()}
const meeting=new Set([22,23,27,28,42,43,44])
function townsfolk(g,staff){
 const people=g.folk||[],all=stroll.all
 let dt=g.time-stroll.t
 if(stroll.world!==g.worldSeed||stroll.g!==people.length&&!all.size||dt<0||dt>4){all.clear();dt=0}
 stroll.world=g.worldSeed;stroll.t=g.time;stroll.g=people.length
 const list=[]
 if(!people.length){all.clear();return list}
 const info=town.stats(g),live=new Set(people.map(f=>f.id))
 for(const id of all.keys())if(!live.has(id))all.delete(id)
 const taken=(x,y,me)=>staff.some(q=>Math.abs(q.x-x)<17&&Math.abs(q.y-y)<17)||[...all].some(([id,q])=>id!==me&&Math.abs(q.to.x-x)<17&&Math.abs(q.to.y-y)<17)
 const free=(x,y,me,b)=>{
  const o=at(g,x,y)
  return !(o&&o.s!==19||g.base.built&&inside({x,y},g.base)||land.shore(x,y)<(b.s===26?8:24)||bridges.some(v=>Math.abs(y-v)<34&&Math.abs(x-river(v))<64)||land.list(x,y,18).some(n=>!g.taken[n.id]&&d2(n,{x,y})<17)||taken(x,y,me))
 }
 // A free place to stand around a building, starting from a different side each time.
 function beside(b,me,turn){
  const big=town.span(b.s)===3,ring=big?[[2,0],[0,2],[2,1],[1,2],[-2,1],[1,-2],[2,2],[-2,0],[2,-1],[-1,2],[0,-2],[-2,2],[3,1],[1,3],[3,3]]:[[1,0],[0,1],[1,1],[-1,1],[1,-1],[-1,0],[0,-1],[2,0],[0,2],[2,1],[1,2]]
  for(let i=0;i<ring.length;i++){
   const [dx,dy]=ring[(i+turn)%ring.length],x=b.x+dx*24,y=b.y+dy*24
   if(free(x,y,me,b))return {x,y}
  }
  return null
 }
 const spots=g.walls.filter(b=>b.hp>0&&meeting.has(b.s))
 people.forEach((f,k)=>{
  const work=f.job&&g.walls.find(b=>b.id===f.job&&b.hp>0),look={fid:f.id,id:f.id,citizen:true,outfit:f.outfit,avatar:f.avatar,...body(f,work)}
  if(work?.s===36){all.delete(f.id);list.push({...look,body:0,x:work.x,y:work.y,guard:true,tool:6,packShown:false,building:work.id,swing:work.shot>0?work.shot:0,vx:Math.cos(work.angle||.8),vy:Math.sin(work.angle||.8)});return}
  const cottage=info.cottages[k>>2],post=g.night?cottage:work||cottage
  let q=all.get(f.id)
  if(!post||stays(f,g)){all.delete(f.id);return}
  // Someone with a room to work in spends the day inside it.
  const desk=!g.night&&work&&inner.has(work.s)
  if(!q){
   const p=beside(post,f.id,f.id)
   if(!p)return
   q={...p,to:p,at:post.id,wait:2+f.id*2.7%9,trip:f.id,step:0,vx:f.id%2?1:-.4,vy:1,moving:false,home:g.night};all.set(f.id,q)
  }
  if(dt>0){
   q.moving=false
   if(g.night&&!q.home){const p=beside(post,f.id,f.id);if(p){q.to=p;q.at=post.id;q.home=true}}
   if(!g.night&&q.home){q.home=false;q.wait=Math.min(q.wait,1+f.id%5)}
   const left=d2(q,q.to)
   if(left>2){
    // Walk around buildings, at a pace that matches the feet.
    const w=steer(g,q,q.to),dx=w.x-q.x,dy=w.y-q.y,d=Math.hypot(dx,dy)
    if(d>.3){
     const v=Math.min(d,dt*(g.night?52:33));let mx=dx/d*v,my=dy/d*v
     for(const [id,o] of all)if(id!==f.id){const ex=q.x-o.x,ey=q.y-o.y,e=Math.hypot(ex,ey);if(e<13&&e>.1){mx+=ex/e*v*.6;my+=ey/e*v*.6}}
     q.x+=mx;q.y+=my;q.step+=v*TAU/30;q.vx=dx/d;q.vy=dy/d;q.moving=true
     q.stuck=(q.stuck||0)+dt;if(q.stuck>40){q.x=q.to.x;q.y=q.to.y}
    }else{q.x=q.to.x;q.y=q.to.y}
   }else{
    q.stuck=0;q.wait-=dt
    if(q.wait<=0&&!g.night){
     q.trip=(q.trip*7+3)%101
     const visit=desk?[]:spots.filter(b=>b.id!==q.at&&d2(b,post)<260),b=q.at===post.id&&visit.length&&q.trip%3?visit[q.trip%visit.length]:post
     const p=beside(b,f.id,q.trip)
     if(p){q.to=p;q.at=b.id}
     q.wait=(b===post?14:7)+q.trip%9
    }else if(q.seen!==q.trip){
     // Settle once on arrival, turned toward the open side.
     q.seen=q.trip;q.vx=[.9,-.9,.2,.6][q.trip%4];q.vy=1
    }
   }
  }
  // After dark they are indoors once they reach the door.
  if(g.night&&q.home&&!q.moving&&d2(q,q.to)<3)return
  if(desk&&q.at===work.id&&!q.moving&&d2(q,q.to)<3)return
  list.push({...look,x:q.x,y:q.y,tool:4,packShown:false,building:q.at,moving:q.moving,step:q.step,vx:q.vx,vy:q.vy})
 })
 return list
}
// Who a neighbor looks like. Some trades have a face of their own.
const CHILD=37,bodies=[32,0,33,0,36,34,0,35,37,0,33,32,0,36],tradeBody={11:32,17:34,23:33,24:32,25:32,26:36,34:34,39:35,43:35,44:35}
function body(f,work){let b=work&&tradeBody[work.s]||bodies[f.id%bodies.length];if(work&&b===CHILD)b=0;return {body:b,outfit:f.outfit==='classic'?'harbor':f.outfit}}

const provisions=()=>resourceNames.map((_,i)=>i===3?2:i===7?3:0)
function hero(i){return {...zoneState(),look:0,avatar:null,tool:4,packShown:true,x:i?21:-12,y:i?52:48,hp:100,en:100,face:i?-1:1,step:0,swing:0,hurt:0,dead:0,dash:0,dx:0,dy:0,cd:0,sel:0,fence:'log',chase:0,goal:null,harvest:null}}
function start(worldSeed=0){
 setWorld(worldSeed);
 const g={worldSeed:liveSeed,power:powerSeed(),town:town.seed(),village:{rank:0,used:{}},relics:{},v:7,home:cabin.seed(),bid:0,rooms:{},shots:[],day:1,night:false,clock:0,time:0,started:false,over:false,paused:false,
  base:{x:0,y:0,z:1,built:false,hp:0,max:0,lvl:0,axe:1,bow:1,hit:0},r:provisions(),kit:tools.map(()=>0),companion:{recruited:false},p:[hero(0)],taken:{},work:{},walls:[],enemies:[],arrows:[],crew:[],folk:[],happy:60,saga:{},goals:{},feats:{},suit:[0,0,0],
  seq:0,ev:[],q:0,next:0,seed:24915,kills:0,collected:0,placed:0,serial:0};
 realm.seed(g);clearLand(g);land.sync(g);
 return g;
}
// An optional, playable example for an unused save slot. No changes to fresh starts.
// Examples and tests can build ahead of the story.
const rules={roads:true}
function townTour(avatar=0){
 const was=rules.roads;rules.roads=false;try{return buildTour(avatar)}finally{rules.roads=was}
}
function buildTour(avatar){
 const g=start(6712),p=g.p[0],issue=(k,c={})=>command(g,0,{k,...c})
 p.avatar=avatar===1?1:0;p.tool=0;for(const k of [0,1,2,3,6])g.kit[k]=2;g.r.fill(2000)
 pitch(g,p,0,0,0)
 issue('upgrade',{key:'lvl'})
 for(const n of nodes)if(n.x>=-142&&n.x<230&&n.y>-155&&n.y<=144)g.taken[n.id]=1
 function put(s,i,j,role=0){
  const x=i*24,y=j*24
  issue('select',{s});issue('build',{x,y})
  const b=at(g,x,y)
  if(!b||b.s!==s)throw Error('Tour plot unavailable '+[s,i,j,spot(g,x,y,s)])
  if(role)issue('assign',{role,id:b.id,expect:0})
  return b
 }
 const hall=put(22,0,-5)
 for(let expect=0;expect<2;expect++)issue('expand',{id:hall.id,expect})
 put(21,-4,1);put(21,-4,5);put(23,4,0);put(24,-4,-3);put(25,4,-4);put(26,8,0)
 put(27,0,2);put(28,-1,2);put(29,1,2);put(30,-2,3);put(31,-2,1);put(31,4,4);put(32,3,2)
 put(4,0,5,6);put(11,-2,-4,5);put(11,-2,-5);put(8,4,6,1);put(10,-8,-2);g.walls.at(-1).fuel=12
 put(16,-2,4);put(16,6,1);put(16,1,5);put(29,4,2)
 for(let j=-5;j<=5;j++)put(19,2,j)
 for(let i=-5;i<=7;i++)if(i!==2&&i!==-2)put(19,i,3)
 for(let j=-3;j<1;j++)put(19,-2,j)
 issue('select',{s:0});issue('promote',{expect:0})
 Object.assign(g.town,{people:7,arrived:2,stock:[3,4,2,3,1,2,3]})
 Object.assign(p,{x:48,y:44,vx:-.35,vy:1,rank:3,points:2,undo:null})
 g.companion={recruited:true,day:1}
 const mate=realm.enlist(g,0,'scout');Object.assign(mate,{lvl:3,order:'follow',x:p.x+26,y:p.y+14});mate.max=mate.hp=realm.crewHP(mate)
 g.trust=[70,48,30,64,20,44,82,12];g.happy=68;realm.syncFolk(g,7);realm.autoJobs(g)
 g.r=[104,82,36,40,9,4,1,5,2,18,22,16,12,4,5,60];g.day=2;g.clock=DAY*.21;g.time=DAY+NIGHT+g.clock
 g.started=true;g.ev=[];g.seq=0;return g
}
// Optional fresh local run modeled on the player's Day 6 photograph.
// Hidden inventory, attributes and the exact tile positions are estimates.
// Build with the same objects and upgrade accounting used in normal play.
function daySix(){
 const was=rules.roads;rules.roads=false;try{return buildSix()}finally{rules.roads=was}
}
function buildSix(){
 const g=start(),p=g.p[0],x=-24,y=0

 for(let k=0;k<4;k++)g.kit[k]=1;p.tool=0;p.avatar=0
 g.r.fill(5000)
 pitch(g,p,0,x,y)
 for(let i=0;i<3;i++)command(g,0,{k:'upgrade',key:'lvl'})
 g.day=6;g.clock=DAY*(17*60+15-480)/720
 g.time=5*(DAY+NIGHT)+g.clock
 for(const n of nodes)if(n.x>=x-147&&n.x<=x+198&&n.y>=y-236&&n.y<=y+115)g.taken[n.id]=6
 for(let a=-5;a<=5;a++)for(let b=-9;b<=3;b++){
  const row=b===-9||b===3
  if(!row&&Math.abs(a)!==5)continue
  const section=freshWall(g,1,x+a*TILE,y+b*TILE,'thorn')
  g.walls.push(section)
  improve(g,section,0,{})
  if(row)improve(g,section,0,{})
 }
 for(const [a,b] of [[-4,-6],[1,-7]])g.walls.push(freshWall(g,3,x+a*TILE,y+b*TILE))
 Object.assign(g.base,{axe:3,bow:3})
 Object.assign(p,{x:x+30,y:y-90,vx:1,vy:-1,hunger:71,thirst:79,heat:95,rank:5,xp:0,points:4})
 g.r=[415,90,10,108,12,5,2,5,1,14,16,12,8,5,4,40];g.placed=g.walls.length
 g.ev=[];g.seq=0;return g
}
function emit(g,k,x=0,y=0,a='',b='',z=0){
 g.ev.push({i:++g.seq,k,x,y,a,b,z,t:g.time});
 if(g.ev.length>80)g.ev.shift()
}
function tip(g,s,i=-1){emit(g,'tip',0,0,s,i)}
function rng(g){g.seed=(Math.imul(g.seed,1664525)+1013904223)>>>0;return g.seed/4294967296}
function afford(g,c){return g.creative||c.every((v,i)=>!v||(g.r[i]||0)>=v)}
function gain(g,c,sign=1){c.forEach((v,i)=>{if(v)g.r[i]=(g.r[i]||0)+v*sign})}
function resources(c){return c.map((v,i)=>v?v+' '+resourceNames[i]+(counted.has(i)&&v!==1?'s':''):'').filter(Boolean).join(' · ')}
function pay(g,c,i){
 if(g.creative)return true
 if(afford(g,c)){gain(g,c,-1);return true}
 tip(g,'Need '+resources(c.map((v,i)=>Math.max(0,(v||0)-(g.r[i]||0)))),i);return false
}
function team(g,n){
 if(n===2&&g.p.length===1){let p=g.reserved||hero(1);g.reserved=null;stop(p);p.sel=0;
 if(!p.z){p.x=g.p[0].z?(g.base.built?g.base.x+18:21):g.p[0].x+32;p.y=g.p[0].z?(g.base.built?g.base.y+28:52):g.p[0].y+4;
 if(g.base.built&&inside(p,g.base))p.y=g.base.y+18}
 g.p.push(p);tip(g,'Ranger 2 joined the camp')}
 if(n===1&&g.p.length===2){g.reserved=g.p.pop();g.reserved.z=0;tip(g,'Ranger 2 left the camp')}
}
const radius=g=>g.creative&&g.base.built?960:g.base.built?168+(g.base.lvl+(g.village?.rank||0)+6*(g.town?.land||0))*24:0;
const tile=(x,y)=>({x:Math.round(x/24)*24,y:Math.round(y/24)*24});
// Each home needs more than the last one can hold, so storage grows with the town.
const homeCosts=[
 goods({wood:30,stone:18,iron:4}),
 goods({wood:90,stone:60,iron:14,fiber:16}),
 goods({wood:150,stone:170,iron:36,gear:2,plate:2,brick:18,cloth:4}),
 goods({wood:240,stone:300,iron:60,coal:40,gear:4,plate:4,core:1,brick:40,steel:14,cloth:8}),
 goods({wood:380,stone:480,iron:110,coal:80,gear:8,plate:8,core:3,brick:75,steel:30,cloth:14})
]
function upgrade(g,k){
 if(!g.base.built)return null;
 let l=g.base[k];
 if(k==='lvl')return homeCosts[l]||null;
 if(k==='axe'||k==='bow')return l>=6?null:[5*l,3*l,2*l+1,0];
 if(k==='heal')return [4,3,0,0];
}
function spot(g,x,y,sel,ignore=0) {
 if(sel===12)return tentSpot(g,x,y);
 if(!Number.isFinite(x+y)||x%24||y%24||Math.abs(x)>WORLD-10||Math.abs(y)>WORLD-10)return 'Map edge';
 if(!g.base.built)return 'Pitch a tent first';
 if(sel===22&&g.walls.some(b=>b.s===22&&b.id!==ignore))return 'Only one town hall'
 const big=town.span(sel)===3
 if(sel===26&&!g.creative&&land.shore(x,y)>61)return 'Build closer to water'
 for(const a of town.plots(x,y,sel)){
  const u=a.x,v=a.y
  if(Math.hypot(u-g.base.x,v-g.base.y+16)>radius(g))return 'Outside camp'
  if(g.walls.some(b=>b.id!==ignore&&town.covers(b,u,v))||inside(a,g.base))return 'Occupied'
  if(land.nearbyRidges(u,v,0).some(m=>inside(a,{x:m.x,y:m.y+24})))return 'Landmark'
  if(places.some(t=>inside(a,t))||sites.some(t=>Math.hypot(u-t.x,v-t.y)<50)||land.around(u,v,64).some(c=>c.stops.some(t=>Math.hypot(u-t.x,v-t.y)<58)))return 'Landmark'
  if(sel!==19&&land.shore(u,v)<(sel===26&&!(x===u&&y===v)?-18:5))return 'Riverbank'
 }
 const dist=big?38:19
 for(const n of land.list(x,y,dist+2)){
  if(g.taken[n.id]||loose(n)||Math.abs(n.x-x)>=dist||Math.abs(n.y-y)>=dist-1)continue
  if((sel>=21||big)&&['bush','pine','oak','rock'].includes(n.k))continue
  if(g.creative)continue
  return 'Gather here first'
 }
 if(g.creative)return ''
 if(sel===3&&!ignore&&g.walls.filter(b=>b.s===3).length>=2*g.base.lvl+1)return g.base.lvl>=5?'Tower limit reached':'Expand lodge for more towers';
 if((items[sel].level||0)>g.base.lvl)return 'Requires '+homeNames[items[sel].level];
 return '';
}
function fix(g,b,index){
 if(b.hp>=b.max)return tip(g,'Already at full health',index);
 if(!pay(g,b===g.base?upgrade(g,'heal'):[2,1,0,0],index))return;
 b.hp=Math.min(b.max,b.hp+(b===g.base?120:130));emit(g,'build',b.x,b.y,'Repaired',mint)
}
function select(g,p,i,s){
 if(!Number.isInteger(s)||!items[s])return;
 if(s&&p.z)return tip(g,'Build outdoors',i);
 if(s===12&&g.base.built)return tip(g,'Shelter already built',i);
 if(s&&s!==12&&!g.base.built)return tip(g,'Pitch a tent first',i);
 if(items[s].level>g.base.lvl&&!g.creative)return tip(g,'Requires '+homeNames[items[s].level],i);
 p.movingId=0;p.sel=s;p.placing=0;stop(p);
}
function beginNight(g){
 g.started=true;g.clock=0;g.night=true;g.next=.9;
 realm.planRaid(g,rng)
 g.q=Math.floor((12+4*g.day+Math.pow(g.day,1.24)*.68)*(g.p.length===2?1.53:1)*(under(g,3)?1.5:eclipse(g)?1.3:1));
 g.bossDue=realm.bossNight(g.day)
 tip(g,moon(g).name+'  ·  '+g.q+' from the '+realm.raidText(g)+(g.bossDue?'  ·  '+realm.bossOf(g.day).name+' leads them':''));
 emit(g,'night');
}
function townOrder(g,p,i,c){
 const b=g.walls.find(t=>t.id===c.id&&t.hp>0),t=g.town
 const near=b&&reaches(g,p,b,76)
 if(c.k==='movePiece'){
  if(!b||b.s===1||p.z||!g.base.built)return
  select(g,p,i,b.s)
  if(p.sel===b.s){p.movingId=b.id;p.placing=turn(b.turn)}
  return
 }
 if(c.k==='expand'){
  const cost=town.price(g)
  if(!b||b.s!==22||!g.base.built||!cost||c.expect!==t.land)return tip(g,'Check the town hall',i)
  if(!pay(g,cost,i))return
  t.land++;b.altered=true;g.started=true
  return tip(g,'Charter '+t.land+' · Build radius grew by 6 tiles')
 }
 if(c.k==='exchange'){
  const k=c.good
  if(!b||b.s!==23||!near)return tip(g,'Visit a market stall',i)
  if(!Number.isInteger(k)||!town.goods[k]||t.stock[k]<2||t.sold!==c.expect)return tip(g,'Check the latest stock',i)
  const reward=town.goods[k].reward
  if(!fits(g,reward))return tip(g,'Storage full · Add a chest or storehouse',i)
  t.stock[k]-=2;t.sold++;b.altered=true
  gain(g,reward);tip(g,'Sold '+town.goods[k].name+' · Received '+resources(reward),i)
  return
 }
 if(c.k==='market'){
  const k=c.good
  if(!b||b.s!==23||!near)return tip(g,'Visit a market stall',i)
  if(!Number.isInteger(k)||!lots[k]||typeof c.buy!=='boolean')return
  if(dealsLeft(g)<=0)return tip(g,'The market is done for today',i)
  const give=[],get=[]
  if(c.buy){give[15]=price(k,true);get[k]=lots[k]}else{give[k]=lots[k];get[15]=price(k,false)}
  for(const a of [give,get])for(let j=0;j<16;j++)a[j]=a[j]||0
  if(c.buy&&room4(g,k)<lots[k])return tip(g,'Storage full · Add a chest or storehouse',i)
  if(!pay(g,give,i))return
  gain(g,get);b.altered=true;g.started=true
  t.deals={day:g.day,n:(t.deals?.day===g.day?t.deals.n:0)+1}
  return tip(g,(c.buy?'Bought ':'Sold ')+resources(c.buy?get:give)+' · '+resources(c.buy?give:get),i)
 }
 const j=c.role
 if(!Number.isInteger(j)||!town.tasks[j])return
 const pal=realm.member(g,j),beside=pal&&realm.away(pal)&&!(pal.down>0)&&pal.z===p.z&&d2(pal,p)<90
 if(!beside)if(j===0?!(g.companion.recruited&&isHome(p.z)&&g.base.built):!(near&&b.resident===j&&jobFor(b)===j))return tip(g,'Stand beside them to talk',i)
 if(c.k==='greet'){if(t.met[j]!==g.day)realm.addTrust(g,j,5);t.met[j]=g.day;return}
 const job=town.tasks[j],k=job.type
 if(c.day!==g.day||t.done[j]===g.day||t.stock[k]<2)return tip(g,'Check the request again',i)
 t.met[j]=t.done[j]=g.day;t.stock[k]-=2;put(g,job.reward);xp(g,p,12);realm.addTrust(g,j,12)
 tip(g,'Delivered '+town.goods[k].name+' · '+resources(job.reward)+' · 12 XP')
}
function onDeck(g,p){return closeBuildings(g,p.x,p.y).some(b=>b.s===19&&Math.abs(b.x-p.x)<=12&&Math.abs(b.y-p.y)<=12)}
function clearPlot(g,x,y,s){
 if(s<21&&town.span(s)<3&&!g.creative)return
 const radius=town.span(s)*12+2
 for(const n of land.list(x,y,radius))if(!g.taken[n.id]&&Math.abs(n.x-x)<radius&&Math.abs(n.y-y)<radius){
  g.taken[n.id]=g.day;delete g.work[n.id]
 }
}

// Companions, townsfolk, trust, special weapons and clothes.
function realmOrder(g,p,i,c){
 const k=c.k
 if(k==='outfit'){
  const o=outfits.outfits.find(o=>o.id===c.outfit)
  if(o&&(!o.need||g.goals[o.need]))p.outfit=o.id
  if(typeof c.skin==='string'&&/^[a-z0-9-]{1,24}$/.test(c.skin))p.skin=c.skin
  return
 }
 if(k==='gift'||k==='enlist'){
  const j=c.role
  if(!Number.isInteger(j)||!realm.names[j])return
  const b=j&&g.walls.find(t=>t.resident===j&&t.hp>0),c0=realm.member(g,j)
  const near=c0&&realm.away(c0)?c0.z===p.z&&d2(c0,p)<90:j?b&&reaches(g,p,b,76):g.companion.recruited&&isHome(p.z)
  if(!near)return tip(g,'Stand beside them first',i)
  if(k==='enlist'){
   if(c0||realm.hearts(g,j)<3)return
   if(g.crew.length>=realm.crewCap(g))return tip(g,'Your crew is full · Upgrade your home',i)
   const m=realm.enlist(g,j,realm.callings[j]);Object.assign(m,{order:'follow',with:i,x:p.x+20,y:p.y+10,z:p.z});return tip(g,m.name+' joined your crew')
  }
  if(!town.goods[c.good]||!(g.town.stock[c.good]>0)||g.gifts[j]===g.day)return tip(g,'One gift a day',i)
  g.town.stock[c.good]--;g.gifts[j]=g.day
  const up=realm.addTrust(g,j,realm.loves[j]===c.good?14:6)
  return tip(g,realm.names[j]+(realm.loves[j]===c.good?' loves it':' says thank you')+(up?'  ·  '+up+' hearts':''),i)
 }
 if(k==='crew'){
  const m=g.crew.find(m=>m.cid===c.cid)
  if(!m)return
  if(c.role&&m.who===0&&realm.roles[c.role]){m.role=c.role;m.max=realm.crewHP(m);m.hp=Math.min(m.hp,m.max);return}
  if(c.order&&realm.orders[c.order]){
   if(m.down>0)return tip(g,m.name+' needs a moment to recover',i)
   if(!g.base.built)return tip(g,'Pitch a tent first',i)
   if(!realm.away(m)&&c.order!=='home'){const at=c.order==='follow'?p:{...doorway(g.base,16),z:0};m.x=at.x+16;m.y=at.y+8;m.z=at.z||0}
   if(!realm.away(m)||c.order==='home')if(realm.bagLoad(m))unload(g,m)
   Object.assign(m,{order:c.order,with:i,node:null});return tip(g,m.name+' · '+realm.orders[c.order],i)
  }
  if(c.gear==='weapon'||c.gear==='armor'){
   const cost=realm.crewGear[m[c.gear]+1]
   if(!cost||c.expect!==m[c.gear]||!pay(g,cost,i))return
   m[c.gear]++;m.max=realm.crewHP(m);return emit(g,'build',p.x,p.y,m.name+' · New '+c.gear,gold,p.z)
  }
  return
 }
 if(k==='job'){
  const b=g.walls.find(b=>b.id===c.id&&b.hp>0),n=b&&realm.workers(g,b)
  if(c.who!==undefined){
   // One named person: give them this post, or take them off the one they have.
   const f=g.folk.find(f=>f.id===c.who);if(!f)return
   if(c.n<0){f.job=0;return tip(g,f.name+' is free',i)}
   if(!b||!realm.slots[b.s]||f.job===b.id)return
   if(n>=realm.slots[b.s]){const old=g.folk.find(o=>o.job===b.id);old.job=0}
   f.job=b.id;return tip(g,f.name+' · '+realm.trade[b.s]+' at the '+details(b).name.toLowerCase(),i)
  }
  if(!b||!realm.slots[b.s])return
  if(c.n>0){const f=g.folk.find(f=>!f.job);if(!f)return tip(g,'Nobody is free · Build a cottage',i);if(n<realm.slots[b.s])f.job=b.id}
  else{const f=g.folk.find(f=>f.job===b.id);if(f)f.job=0}
  return
 }
 if(k==='autojobs')return realm.autoJobs(g)
 if(k==='suit'){
  const plan=suitPlan(g,c.suit)
  if(!plan||c.expect!==plan.rank-1)return
  if(plan.need)return tip(g,plan.need,i)
  if(!pay(g,plan.cost,i))return
  g.suit[c.suit]=plan.rank;return emit(g,'build',p.x,p.y,tiers[plan.rank].name+' '+suits[c.suit].name.toLowerCase(),tiers[plan.rank].color,p.z)
 }
 if(k==='saga'){
  const q=realm.sagas.find(s=>s.id===c.id);if(!q)return
  const at=g.saga[q.id]||0,step=q.steps[at]
  if(at!==c.expect||!step?.[2])return
  const local=step[2].goods||[]
  const miss=local.find(([t,n])=>g.town.stock[t]<n)
  if(miss)return tip(g,'Need '+miss[1]+' '+town.goods[miss[0]].name,i)
  if(!pay(g,step[2].give,i))return
  for(const [t,n] of local)g.town.stock[t]-=n
  g.saga[q.id]=at+1;return tip(g,q.name+' · Step '+(at+1)+' complete',i)
 }
}
/* Creative mode, for trying out buildings. Nothing costs anything, nothing is
   locked, needs stand still and the day stays bright until someone changes it.
   A world is creative from its first moment or never. */
function goCreative(g){
 g.creative=true;g.still=true;g.clock=DAY*.3
 g.r=g.r.map(()=>999);g.kit=tools.map((t,k)=>k===4?0:t.saga?1:3);g.town.stock=g.town.stock.map(()=>50)
}
function creativeOrder(g,p,i,c){
 if(!g.creative)return
 g.started=true
 if(c.op==='people'){
  const room=town.stats(g).beds-g.town.people
  if(room<=0)return tip(g,'Build a cottage first · Each holds 4',i)
  g.town.people+=Math.min(4,room);realm.syncFolk(g,town.stats(g).people);return tip(g,g.town.people+' townsfolk',i)
 }
 if(c.op==='jobs'){
  let n=0
  for(let j=1;j<jobs.length;j++)if(!post(g,j)){const b=g.walls.find(b=>b.s===jobs[j].s&&b.hp>0&&!b.resident);if(b){b.resident=j;n++}}
  const was=g.folk.filter(f=>f.job).length;realm.autoJobs(g);n+=g.folk.filter(f=>f.job).length-was
  return tip(g,n?n+' people started work':'No open positions',i)
 }
 if(c.op==='still'){g.still=!g.still;return tip(g,g.still?'Time stands still':'Time is running',i)}
 if(c.op==='dawn'){if(!g.night)return;g.enemies=g.enemies.filter(e=>e.z);g.q=0;g.bossDue=false;return dawn(g)}
 if(c.op==='foes'){
  if(!g.base.built)return tip(g,'Pitch a tent first',i)
  const a=rng(g)*TAU;for(let n=0;n<8;n++)addFoe(g,[0,1,0,4,6,0,8,2][n],g.base.x+Math.cos(a+n*.09)*(250+n*7),g.base.y+Math.sin(a+n*.09)*(250+n*7))
  return tip(g,'8 enemies are coming from the '+realm.sideName(a),i)
 }
 if(c.op==='eclipse'){g.eclipse=g.day;if(!g.night)g.shade=g.time+30;return}
 if(c.op==='calm'){g.enemies=g.enemies.filter(e=>e.z);return tip(g,'Enemies cleared',i)}
}
const REALM=new Set(['outfit','gift','enlist','crew','job','autojobs','suit','saga'])
function command(g,i,c) {
 if(liveSeed!==g.worldSeed)setWorld(g.worldSeed);
 let p=g.p[i];
 if(!p||!c||typeof c!=='object')return;
 if(c.k==='avatar'){
  if(p.avatar==null&&(c.avatar===0||c.avatar===1)){
   p.avatar=c.avatar
   if(c.creative===true&&i===0&&!g.started&&!g.base.built)goCreative(g)
  }
  return
 }
 if(p.avatar==null&&!['stop','pause'].includes(c.k))return
 if(c.k==='look')return
 if(c.k==='equip'){
  if(!unlocked(g,c.tool)||g.over||p.dead>0)return
  p.tool=c.tool;p.sel=0;p.movingId=0;p.placing=0;p.hintUntil=0;stop(p)
  return
 }
 if(c.k==='backpack'){if(typeof c.shown==='boolean')p.packShown=c.shown;return}
 if(c.k==='stop'){stop(p);return}
 if(c.k==='pause'&&!g.over){g.paused=!!c.value;g.p.forEach(stop);return}
 if(g.over||g.paused)return;
 if(c.k==='creative')return creativeOrder(g,p,i,c)
 if(c.k==='rotate')return rotate(g,p,i,c);
 if(c.k==='skip'&&!g.night){beginNight(g);return}
 if(c.k==='upgrade'){
 let k=c.key,b=g.base,a=upgrade(g,k);
 if(!a)return;
 if(k==='heal')return fix(g,b,i);
 if(c.expect!==undefined&&c.expect!==b[k])return tip(g,'Already upgraded',i);
 if(k==='lvl'&&!homeOpen(g))return tip(g,realm.homeRoad(g).find(t=>!t.done).label+' first',i);
 if(!pay(g,a,i))return;
 g.started=true;b[k]++;
 if(k==='lvl'){b.max=320+(b.lvl-1)*145;b.hp=b.max}
 emit(g,'build',b.x,b.y,(k==='lvl'?'Shelter':k==='bow'?'Bows':'Training')+' lv '+b[k],gold);return
 }
 if(REALM.has(c.k)){if(!(p.dead>0)||c.k==='outfit')realmOrder(g,p,i,c);return}
 if(p.dead>0)return;
 if(['movePiece','expand','exchange','market','greet','deliver'].includes(c.k))return townOrder(g,p,i,c)
 if(c.k==='invite')return invite(g,p,i)
 if(c.k==='forge')return forge(g,p,i,c)
 if(c.k==='fletch')return fletch(g,p,i)
 if(c.k==='power')return powerOrder(g,p,i,c)
 if(['assign','trade','promote'].includes(c.k))return villageOrder(g,p,i,c);
 if(c.k==='furnish'){
  const err=cabin.edit(g,p,c)
  if(err)return tip(g,err,i)
  stop(p);return
 }
 if(special(g,p,i,c))return;
 if(p.z&&['fence','build','manage','interact'].includes(c.k)&&!(c.k==='manage'&&inn(p.z)&&inner.idOf(p.z)===c.id))return;
 let {x,y}=c;
 if(c.k==='fence'&&['rail','log','thorn'].includes(c.kind)){
 p.fence=c.kind;select(g,p,i,1);return
 }
 if(c.k==='manage'){
 let b=g.walls.find(w=>w.id===c.id);
 if(b&&c.expect!==undefined&&c.expect!==(b.kind||tierOf(b)))return tip(g,'Structure changed',i);
 return manage(g,b,i,c.mode,c)
 }
 if(c.k==='interact'){
 let n=land.lookup(c.id);stop(p);
 if(!n||g.taken[c.id])return;
 if(d2(p,n)>=34)return tip(g,'Move closer to gather',i);
 if(!canGather(g,p,n))return;
 p.harvest=n.id;p.goal={x:p.x,y:p.y};g.started=true;return
 }
 if(c.k==='attack'){g.started=true;p.aim=Number.isFinite(c.a)?c.a:null;if(p.cd<=0&&p.dash<=0)swing(g,p);else if(!(g.time-p.struck<.06))p.click=g.time+CLICK;return}
 if(c.k==='chase'){let e=g.enemies.find(e=>e.id===c.id&&p.z===e.z);if(e){p.chase=e.id;p.goal=null;p.harvest=null}return}
 if(c.k==='select'){return select(g,p,i,c.s)}
 if(c.k==='eat'){
 if(p.hp>=100&&p.hunger>99)return tip(g,'Already full',i);
 if(!g.r[3])return tip(g,'Find a red berry bush',i);
 g.r[3]--;p.hunger=Math.min(100,p.hunger+45);p.hp=Math.min(100,p.hp+40);emit(g,'build',p.x,p.y,'Ate food',mint,p.z);return
 }
 if(c.k==='dash'&&p.dash<=0&&p.en>=36){
 let a=Number.isFinite(c.a)?c.a:p.face>0?0:Math.PI;
 p.chase=0;p.dash=.145;p.dx=Math.cos(a);p.dy=Math.sin(a);p.en-=36;p.goal=null;p.harvest=null;g.started=true;emit(g,'dash',p.x,p.y,'','',p.z);return
 }
 if(!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>WORLD||Math.abs(y)>WORLD)return;
 if(c.k==='go'){
 p.chase=0;
 if(p.z){const e=limits(g,p.z);p.goal=delve.nearest(g.rooms[p.z],{x:clamp(x,e.x0,e.x1),y:clamp(y,e.y0,e.y1)});p.harvest=null;return}
 let n=land.lookup(c.id);if(!n||g.taken[n.id]||Math.abs(n.x)>WORLD||Math.abs(n.y)>WORLD)n=null;
 p.goal=n?{x:n.x,y:n.y}:{x,y};
 let h=g.base;
 if(h.built&&inside(p.goal,h))p.goal=doorway(h,8);
 p.harvest=n?n.id:null;g.started=true;return;
 }
 if(c.k!=='build')return;
 let s=p.sel,u=items[s];if(!s)return;
 if(s===12)return pitch(g,p,i,x,y,p.placing);
 if(s===1)return buildRow(g,p,i,c);
 if(s===6){
 let b=at(g,x,y);
 if(!b&&g.base.built&&inside({x,y},g.base)){
 if(c.remove)return tip(g,'The lodge must stand',i);return fix(g,g.base,i)}
 return manage(g,b,i,c.remove?'salvage':'repair')
 }
 let problem=spot(g,x,y,s,p.movingId)
 if(problem)return tip(g,problem,i)
 if(p.movingId){
  const b=g.walls.find(b=>b.s===s&&b.id===p.movingId)
  if(!b||s===1){select(g,p,i,0);return tip(g,'Select the building again',i)}
  clearPlot(g,x,y,s)
  Object.assign(b,{x,y,turn:turn(p.placing),altered:true});town.invalidate(g);districtCache.delete(g)
  select(g,p,i,0);return emit(g,'build',x,y,'Moved',gold)
 }
 if(!pay(g,u.cost,i))return;
 clearPlot(g,x,y,s)
 const placed=freshWall(g,s,x,y);placed.turn=turn(p.placing);g.walls.push(placed);rememberBuild(g,p,1,u.cost);g.placed++;g.started=true;
 emit(g,'build',x,y,'',gold);
}
function nearest(g,p,range=32,usable=false){
 if(p.z)return null;let candidate=null,best=range;
 for(let n of land.list(p.x,p.y,range)){
 if(g.taken[n.id]||usable&&needed(n)>=0&&needed(n)!==p.tool)continue;
 let d=d2(p,n);if(d<best){candidate=n;best=d}
 }return candidate
}
function mine(g,p,n) {
 if(!n||g.taken[n.id]||!canGather(g,p,n))return;
 p.face=n.x<p.x?-1:1;p.vx=n.x-p.x;p.vy=n.y-p.y;
 let need={sticks:1,pebbles:1,bush:1,pine:3,oak:3,rock:3,ore:4,chest:1,cache:1,coal:4,clay:2,flax:1}[n.k];
 if(loot[n.k]&&n.k!=='chest'&&loot[n.k].every((v,i)=>!v||room4(g,i)<=0)){
  if(p.harvest===n.id){p.goal=null;p.harvest=null}
  if(!(p.fullUntil>g.time)){p.fullUntil=g.time+3;tip(g,'Storage full · Add a chest or storehouse',g.p.indexOf(p))}
  return
 }
 g.work[n.id]=(g.work[n.id]||0)+(1+Math.floor((g.base.axe-1)*.5)+Math.floor((g.kit[needed(n)]||0)/2));
 if(g.work[n.id]<need){emit(g,'chop',n.x,n.y,n.k,n.id);return}
 let a=n.k==='cache'?(sites[n.v]||wild[n.v]).loot:loot[n.k];
 if(n.k==='chest'&&n.x===108)a=[...a,1];
 if(n.k==='chest'&&Math.abs(n.x)>350&&rng(g)<.4)a=[...a,0,1];
 a=[...a];
 if(g.night&&under(g,2)&&['rock','ore','coal'].includes(n.k))a=a.map(v=>v*2)
 if(g.night&&under(g,1)&&n.k==='bush')a[3]*=2;
 if(p.skills[1]>=2&&['oak','pine','rock','ore','coal','clay'].includes(n.k))a=a.map(v=>Math.ceil(v*1.5));
 if(p.skills[1]>=3&&['cache','chest'].includes(n.k))a[4]=(a[4]||0)+1;
 if(n.k==='chest'){while(a.length<8)a.push(0);a[7]=1}
 a=['chest','cache'].includes(n.k)?stow(g,a,g.p.indexOf(p)):put(g,a)
 xp(g,p,n.k==='cache'?8:4);g.taken[n.id]=g.day;delete g.work[n.id];g.collected++;
 emit(g,'loot',n.x,n.y,a,n.k);
 const kind=town.drop(n,land)
 if(kind>=0){
  const units=n.k==='ore'||n.k==='oak'?2:1
  g.town.stock[kind]+=units
  emit(g,'turn',n.x,n.y-39,'+'+units+' '+town.goods[kind].name,town.goods[kind].color)
 }
 if(p.harvest===n.id){p.goal=null;p.harvest=null}
}
function hit(g,e,d,from){
 if(e.hp<=0)return;
 const lead=e.siege&&realm.bosses.find(b=>b.id===e.siege),armor=lead?lead.armor:kinds[e.k].armor
 if(armor&&from.damage&&!from.pierce)d=Math.max(1,Math.round(d*(1-armor)))
 e.hp-=d;e.hurt=.13;
 const arm=from.skills?tools[from.tool]:from.tool!==undefined&&from.damage?tools[from.tool]:null
 if(arm?.burn||from.burn)e.burn=3
 if(arm?.chill)e.chill=arm.chill
 let a=Math.atan2(e.y-from.y,e.x-from.x),push=e.boss?0:arm?.push&&from.skills?arm.push:e.k>1?2:6;e.x+=Math.cos(a)*push;e.y+=Math.sin(a)*push;
 if(e.z)Object.assign(e,delve.nearest(g.rooms[e.z],e))
 emit(g,'hit',e.x,e.y,d,red,e.z);
 if(e.hp<=0){
 g.kills++;let owner=from.skills?from:g.p.find(p=>p.z===e.z);
 if(owner){xp(g,owner,e.k===3?20:5);if(owner.skills[0]===3&&!owner.dead)owner.hp=Math.min(100,owner.hp+5)}
 if(e.siege){
  const first=!g.feats.bosses[e.siege];g.feats.bosses[e.siege]=(g.feats.bosses[e.siege]||0)+1
  const n=1+Math.floor(g.day/10),prize=goods({gear:3+n,plate:3+n,core:1+n,steel:4*n,coin:60*n})
  gain(g,prize);emit(g,'loot',e.x,e.y,prize,'enemy',0);for(const q of g.p)xp(g,q,40)
  tip(g,lead.name+' is defeated'+(first?'  ·  The valley will remember':''))
 }
 let drop=e.siege?null:e.gloom&&rng(g)<.24?goods([{gear:1,coin:6},{steel:1,coin:4},{plate:1},{cloth:1,coin:8},{serum:1,arrow:6}][Math.floor(rng(g)*5)]):g.night&&under(g,2)&&e.k===2?[0,3,3,0,0,1]:e.k===3?[14,10,7,4,2,2,1]:e.k>5&&rng(g)<.3?goods({iron:2,coin:4,gear:rng(g)<.25?1:0}):e.k===2?[1,0,1,0,rng(g)<.2?1:0]:rng(g)<.22?[0,0,1,0]:null;
 if(drop){drop=put(g,drop);if(drop.some(v=>v>0))emit(g,'loot',e.x,e.y,drop,'enemy',e.z)}
 emit(g,'poof',e.x,e.y,{id:e.id,k:e.k,face:e.face,art:e.art,boss:e.boss},'',e.z)
 }
}
// With an angle the arrow flies straight and hits whatever it meets. Without one it follows its target.
function shoot(g,p,angle,reach,foe){
 const t=tools[p.tool];if(t.ammo&&!g.creative)g.r[16]--
 const a={x:p.x,y:p.y-6,z:p.z,damage:strike(g,p),tool:p.tool}
 if(angle!=null)Object.assign(a,{dx:Math.cos(angle),dy:Math.sin(angle),left:reach+34,a:angle});else a.id=foe.id
 g.arrows.push(a);emit(g,'bow',p.x,p.y,'','',p.z)
}
function swing(g,p){
 const t=tools[p.tool]||tools[4],reach=t.range||39,open=e=>!p.z||delve.clear(g.rooms[p.z],p,e)
 let foes=g.enemies.filter(e=>e.z===p.z&&e.hp>0&&d2(p,e)<reach+(e.k>1?7:0)+(e.boss?12:0)&&open(e)).sort((a,b)=>d2(a,p)-d2(b,p));
 // With the mouse a ranger strikes where they point, and only there.
 const aim=p.aim,off=e=>Math.cos(Math.atan2(e.y-p.y,e.x-p.x)-aim)
 if(aim!=null){
  foes=foes.filter(e=>d2(e,p)<13||off(e)>(t.ranged?.8:.35))
  if(t.ranged)foes.sort((a,b)=>off(b)-off(a)+(d2(a,p)-d2(b,p))*.0012)
  p.vx=Math.cos(aim);p.vy=Math.sin(aim);p.face=p.vx<0?-1:1
 }
 // Someone aiming a bow shoots where they point, unless they reach for something close by.
 const loose_=t.ranged&&aim!=null&&!foes.length&&p.harvest===null&&!(!p.z&&land.list(p.x,p.y,34).some(n=>!g.taken[n.id]&&d2(n,p)<34&&off(n)>.3))
 if(t.ranged&&(foes.length||loose_)&&!hasArrow(g,p)){
  p.cd=.5;if(!(p.dryUntil>g.time)){p.dryUntil=g.time+2.5;tip(g,'Out of arrows  ·  Make more under Equipment',g.p.indexOf(p))}
  return
 }
 p.struck=g.time;p.swing=.205;p.cd=(.335-.014*g.base.axe)*(t.pace||1)*(p.skills[0]>=2?.8:1);
 if(loose_)shoot(g,p,aim,reach)
 else if(foes.length){
 p.vx=foes[0].x-p.x;p.vy=foes[0].y-p.y;p.face=foes[0].x<p.x?-1:1;p.harvest=null;p.goal=null;
 if(t.ranged)shoot(g,p,aim!=null&&off(foes[0])<.96?aim:null,reach,foes[0])
 else{
  // A spear only reaches what stands in line with the first target.
  const line=t.range&&t.hits===3||t.saga==='frost'?e=>{const a=Math.atan2(e.y-p.y,e.x-p.x)-Math.atan2(p.vy,p.vx);return Math.cos(a)>.86}:()=>true
  for(let e of foes.filter(line).slice(0,t.hits||4))hit(g,e,strike(g,p),p);
  if(t.saga==='root')emit(g,'quake',p.x,p.y,reach,'',p.z)
 }
 }else{
 let n=p.harvest!==null?land.lookup(p.harvest):(aim!=null&&!p.z?land.list(p.x,p.y,34).filter(n=>!g.taken[n.id]&&d2(n,p)<34&&off(n)>.3).sort((a,b)=>off(b)-off(a))[0]:null)||nearest(g,p,34,true)||nearest(g,p,34);
 if(n&&d2(p,n)<35)mine(g,p,n);else emit(g,'swing',p.x,p.y)
 }
}
function respawn(g,p,i){
 let leader=g.p.find(q=>q!==p&&!q.dead&&q.z===p.z&&d2(q,p)<26);
 let loc=leader?{x:leader.x,y:leader.y,z:p.z}:g.base.built?{...doorway(g.base,13),z:0}:{x:0,y:46,z:0};
 if(!loc.z)delete p.mineReturn
 stop(p);Object.assign(p,loc,{dead:0,hp:100,en:100,hurt:1.8,sel:0,infection:0,hunger:70,thirst:75,heat:90});emit(g,'build',p.x,p.y,'Revived',mint,p.z)
}
// Small visibility graph for the lodge, the sole solid obstacle. Use the
// shortest visible path through its four corners even for a moving target.
const corners=[{x:-39,y:-63},{x:39,y:-63},{x:39,y:15},{x:-39,y:15}];
function clear(a,b){
 let low=0,high=1;
 for(let [k,min,max] of [['x',-35.999,35.999],['y',-59.999,11.999]]){
 let d=b[k]-a[k];if(!d){if(a[k]<=min||a[k]>=max)return true;continue}
 let p=(min-a[k])/d,q=(max-a[k])/d;
 low=Math.max(low,Math.min(p,q));high=Math.min(high,Math.max(p,q))
 }
 return low>=high
}
function navigate(a,b){
 if(clear(a,b))return b;
 let best=Infinity,via=b;
 for(let u of corners){
 if(!clear(a,u))continue;
 for(let v of corners){
 if(!clear(u,v)||!clear(v,b))continue;
 let d=d2(a,u)+d2(u,v)+d2(v,b);
 if(d<best){best=d;via=u}
 }
 }
 return via
}
// The next point to walk to on the way to a goal, in any place.
function steer(g,q,goal){
 if(indoor(q.z)){const n=nest(g,q.z);return n&&cabin.route(n,q,goal)||q}
 if(q.z)return delve.route(g.rooms[q.z],q,goal)
 const street=g.base.built?town.streets(g):null
 if(street)return street.guide(q,street.outside(goal,q))
 if(!g.base.built)return goal
 const h=g.base,rel=u=>({x:u.x-h.x,y:u.y-h.y}),end=inside(goal,h)?doorway(h,8):goal,via=navigate(rel(q),rel(end))
 return {x:via.x+h.x,y:via.y+h.y}
}
const crewTool=c=>c.role==='gatherer'&&c.job==='rock'?1:realm.roles[c.role].tool
function stepCrew(g,c,dt){
 c.swing=Math.max(0,c.swing-dt);c.attack=Math.max(0,c.attack-dt);c.hurt=Math.max(0,c.hurt-dt);c.cd-=dt;c.moving=false
 const role=realm.roles[c.role]
 c.tool=crewTool(c);c.max=realm.crewHP(c);c.hp=Math.min(c.hp,c.max)
 if(c.down>0){c.down-=dt;if(c.down<=0){c.hp=Math.round(c.max*.6);c.z=0;const d=g.base.built?doorway(g.base,16,20):g.p[0];c.x=d.x;c.y=d.y;tip(g,c.name+' is back on their feet')}return}
 if(!realm.away(c)){c.hp=Math.min(c.max,c.hp+dt*2);return}
 if(!g.base.built&&c.order!=='follow')c.order='follow'
 const boss=g.p[c.with]||g.p[0],follow=c.order==='follow',home=g.base
 if(follow&&(c.z!==boss.z||!c.z&&d2(c,boss)>430)&&!(boss.dead>0)){c.z=boss.z;c.x=boss.x-14;c.y=boss.y+10;c.goal=null;if(isHome(c.z))cabin.standClear(g,c);else if(inn(c.z)){const q=cabin.exit(den(g,c.z)||g);c.x=q.x-16;c.y=q.y-20}else if(c.z)Object.assign(c,delve.nearest(g.rooms[c.z],c))}
 if(!follow&&c.z){c.z=0;const d=doorway(home,14);c.x=d.x;c.y=d.y}
 const anchor=follow?boss:{x:home.x,y:home.y+20},leash=follow?170:c.order==='guard'?250:130
 // Pick the closest threat inside the leash.
 let foe=null,best=c.order==='gather'?90:role.ranged?165:140
 for(const e of g.enemies)if(e.hp>0&&e.z===c.z&&d2(e,anchor)<leash){const d=d2(e,c);if(d<best&&(!c.z||indoor(c.z)||delve.clear(g.rooms[c.z],c,e))){best=d;foe=e}}
 let goal=null,near=0
 const face=q=>{c.vx=q.x-c.x;c.vy=q.y-c.y}
 if(c.role==='healer'&&!(c.mend>g.time)){
  const all=[...g.p.filter(p=>!(p.dead>0)).map(p=>[p,100]),...realm.active(g).map(q=>[q,q.max])].filter(([q,m])=>q.z===c.z&&q.hp<m*.8&&d2(q,c)<130).sort((a,b)=>a[0].hp/a[1]-b[0].hp/b[1])[0]
  if(all){const [q,m]=all,n=8+2*c.lvl;q.hp=Math.min(m,q.hp+n);if(q.infection)q.infection=Math.max(0,q.infection-n);c.mend=g.time+4.5;c.swing=.205;face(q);emit(g,'turn',q.x,q.y,'+'+n+' HP','#90ffbf',c.z);grow(g,c,2)}
 }
 if(foe){
  const reach=role.ranged?128:31+(foe.boss?14:0)
  if(best<=reach){
   face(foe)
   if(c.cd<=0){
    c.cd=role.ranged?1.05:.78;c.swing=.205;c.attack=.26
    const d=realm.crewHit(c)
    if(role.ranged){g.arrows.push({x:c.x,y:c.y-6,z:c.z,id:foe.id,damage:d});emit(g,'bow',c.x,c.y,'','',c.z)}
    else hit(g,foe,d,c)
    if(foe.hp<=0)grow(g,c,5)
   }
   if(role.ranged&&best<52)goal={x:c.x-(foe.x-c.x),y:c.y-(foe.y-c.y)}
  }else{goal=foe;near=reach-4}
 }else if(c.role==='builder'&&!c.z&&!(c.mend>g.time)){
  const all=[...g.walls,...(home.built?[home]:[])].filter(b=>b.hp>0&&b.hp<b.max&&d2(b,anchor)<(follow?150:420)).sort((a,b)=>d2(a,c)-d2(b,c)),b=all[0]
  if(b){
   if(d2(b,c)<(b===home||town.span(b.s)===3?58:32)){b.hp=Math.min(b.max,b.hp+12+3*c.lvl);b.altered=true;c.mend=g.time+.9;c.swing=.205;face(b);emit(g,'chop',b.x,b.y,'build',0);grow(g,c,.5)}
   else{goal=b;near=b===home||town.span(b.s)===3?52:26}
  }
 }
 const calm=!g.enemies.some(e=>e.z===c.z&&d2(e,c)<150)
 if(!foe&&!goal&&!c.z&&calm&&(c.order==='gather'||follow&&c.role==='gatherer'&&!g.night))[goal,near]=forage(g,c,dt,follow?boss:home)
 if(!c.z&&home.built&&realm.bagLoad(c)&&d2(c,home)<112)unload(g,c)
 if(!goal&&follow){
  // Trail the leader at arm's length, each on their own side.
  const n=g.crew.indexOf(c),a=n*2.3+2.2,spot={x:boss.x+Math.cos(a)*30,y:boss.y+Math.sin(a)*24}
  if(d2(c,boss)>(c.moved?34:58)){goal=spot;near=7}
 }
 if(!goal&&c.order==='guard'){
  const n=g.crew.indexOf(c),a=n*1.9+Math.floor(g.time/9)*1.3,far=Math.min(150,60+radius(g)*.25),spot={x:home.x+Math.cos(a)*far,y:home.y+20+Math.sin(a)*far}
  if(d2(c,spot)>26&&!land.wet(spot.x,spot.y)){goal=spot;near=20}
 }
 c.moved=false
 if(goal&&d2(c,goal)>near){
  const w=steer(g,c,goal),dx=w.x-c.x,dy=w.y-c.y,d=Math.hypot(dx,dy)
  if(d>.5){
   const gap=d2(c,boss),v=Math.min(d,dt*(follow&&gap>90?138:c.order==='guard'&&!foe?58:98)*(!c.z&&wet(c.x,c.y)&&!onDeck(g,c)?.55:1))
   c.x+=dx/d*v;c.y+=dy/d*v;c.step+=v*TAU/36;c.moving=c.moved=true;if(!c.swing){c.vx=dx;c.vy=dy}
   if(!c.z){const st=home.built?town.streets(g):null;if(st)Object.assign(c,st.outside(c));else if(home.built&&inside(c,home))Object.assign(c,doorway(home,8))}
  }
 }
}
function grow(g,c,n){
 c.xp+=n
 while(c.lvl<realm.maxLevel&&c.xp>=c.lvl*28){c.xp-=c.lvl*28;c.lvl++;c.max=realm.crewHP(c);c.hp=c.max;emit(g,'build',c.x,c.y,c.name+' · Level '+c.lvl,mint,c.z)}
}
function unload(g,c){
 const got=put(g,c.bag.map(v=>v||0))
 emit(g,'loot',c.x,c.y,got,'crew',c.z);c.bag=[]
}
// Look for whatever the stores need most, work on it, then carry it home.
function forage(g,c,dt,centre){
 if(realm.bagLoad(c)>=realm.bagSize(c)){return g.base.built?[doorway(g.base,16),20]:[null,0]}
 let n=c.node!=null?land.lookup(c.node):null
 if(!n||g.taken[n.id]||d2(n,centre)>420){
  c.node=null;n=null
  if(c.look>g.time)return [null,0]
  c.look=g.time+1.2
  const cap=capacity(g);let best=1e9
  for(const q of land.list(centre.x,centre.y,c.order==='gather'?330:120)){
   if(g.taken[q.id]||!loot[q.k]||q.k==='chest'||q.k==='cache'||needed(q)>=0&&!g.kit[needed(q)])continue
   if(g.crew.some(o=>o!==c&&o.node===q.id)||d2(q,centre)>(c.order==='gather'?330:120))continue
   const at=loot[q.k].findIndex(v=>v>0),full=(g.r[at]||0)/cap
   if(full>=1)continue
   const score=d2(q,c)+260*full
   if(score<best){best=score;n=q}
  }
  if(!n)return [null,0]
  c.node=n.id;c.work=0;c.job=needed(n)===1?'rock':'wood'
 }
 if(d2(n,c)>27)return [n,22]
 c.work+=dt*(c.role==='gatherer'?1.8:1)*(1+.05*c.lvl);c.vx=n.x-c.x;c.vy=n.y-c.y
 if(!(c.tap>g.time)){c.tap=g.time+.55;c.swing=.205;c.attack=.26;emit(g,'chop',n.x,n.y,n.k,n.id)}
 if(c.work>=2.6){
  loot[n.k].forEach((v,i)=>{if(v)c.bag[i]=(c.bag[i]||0)+v})
  if(c.role==='scout'&&rng(g)<.12)c.bag[4]=(c.bag[4]||0)+1
  g.taken[n.id]=g.day;delete g.work[n.id];c.node=null;grow(g,c,1.5)
 }
 return [null,0]
}
// A click during the last swing counts as soon as the hand is free again.
const CLICK=.3
function stepPlayer(g,p,i,input,dt){
 // The building around someone can fall or be taken down.
 if(inn(p.z)&&!host(g,p.z)){const q=p.stoop||doorway(g.base,8);transit(g,p,0,q.x,q.y);tip(g,'The building is gone',i)}
 // A restored co-op seat can stand inside the new footprint of an older camp.
 if(!p.z&&g.base.built&&inside(p,g.base))Object.assign(p,doorway(g.base,8))
 const street=!p.z&&g.base.built?town.streets(g):null
 if(street&&street.obstacle(p.x,p.y))Object.assign(p,street.outside(p))
 if(p.dead>0){
 let help=g.p.some(q=>q!==p&&q.z===p.z&&q.dead<=0&&d2(q,p)<26);
 p.dead-=dt*(help?3:1);
 if(p.dead<=0)respawn(g,p,i);return;
 }
 p.hurt=Math.max(0,p.hurt-dt);p.swing=Math.max(0,p.swing-dt);p.cd-=dt;
 p.en=Math.min(100,p.en+dt*(!p.z&&p.en<100&&g.walls.some(b=>b.s===28&&d2(p,b)<34)?46:13));p.dash=Math.max(0,p.dash-dt);
 let x=input.x||0,y=input.y||0,auto=false;
 if(x||y){
  p.goal=null;p.harvest=null;p.chase=0
  // Integrate an exponential response over each frame. The mean velocity
  // moves the ranger the same distance on a 30 Hz and a 120 Hz screen.
  if(!p.dash){
   const length=Math.max(1,Math.hypot(x,y))
   x/=length;y/=length
   let a=p.walkX||0,b=p.walkY||0
   if(a*x+b*y<0){a=b=0}
   if(!a&&!b){a=x*.3;b=y*.3}
   const tau=.033,k=-Math.expm1(-dt/tau),mean=dt>0?k*tau/dt:1
   p.walkX=a+(x-a)*k;p.walkY=b+(y-b)*k
   x+=(a-x)*mean;y+=(b-y)*mean
  }else p.walkX=p.walkY=0
 }else p.walkX=p.walkY=0
 if(p.chase){
 let e=g.enemies.find(e=>e.id===p.chase);
 if(!e){p.chase=0;p.goal=null}
 else if(d2(e,p)<31&&(!p.z||delve.clear(g.rooms[p.z],p,e))){auto=true;p.goal=null}
 else p.goal={x:e.x,y:e.y}
 }
 if(p.harvest!==null&&g.taken[p.harvest]){p.goal=null;p.harvest=null}
 if(p.goal){
 if(street)p.goal=street.outside(p.goal,p)
 let d=d2(p,p.goal);
 if(d<(p.harvest!==null?23:2.5)){
 if(p.harvest!==null)auto=true;else p.goal=null
 }else{
 let h=g.base,waypoint=p.goal;
 if(street)waypoint=street.guide(p,p.goal)
 else if(!p.z&&h.built){
 let rel=u=>({x:u.x-h.x,y:u.y-h.y}),via=navigate(rel(p),rel(p.goal));
 waypoint={x:via.x+h.x,y:via.y+h.y}
 }
 if(indoor(p.z)){
  waypoint=cabin.route(nest(g,p.z),p,p.goal)
  if(!waypoint){p.goal=null;waypoint=p}
 }
 else if(p.z)waypoint=delve.route(g.rooms[p.z],p,p.goal)
 let dist=d2(p,waypoint)||1;
 x=(waypoint.x-p.x)/dist;y=(waypoint.y-p.y)/dist;
 }
 }
 if(p.dash>0){x=p.dx;y=p.dy}
 let speed=dt*(p.dash>0?305:!p.z&&wet(p.x,p.y)&&!onDeck(g,p)?49:93*(p.skills[1]?1.15:1)*(1+.03*(g.suit[2]||0)))/Math.max(1,Math.hypot(x,y));
 if(!p.z&&!p.dash){
  let path=closeBuildings(g,p.x,p.y).find(b=>b.s===19&&Math.abs(b.x-p.x)<=12&&Math.abs(b.y-p.y)<=12)
  if(path)speed*=path.plus?1.45:1.25
 }
 if(x||y){
 if(Math.abs(x)>.1)p.face=Math.sign(x);
 if(!p.swing){p.vx=x;p.vy=y}
 p.dirX=Math.abs(x)>=Math.abs(y)?Math.sign(x):0;p.dirY=p.dirX?0:Math.sign(y);
 let x0=p.x,y0=p.y;
 let nx=clamp(p.x+speed*x,-WORLD,WORLD),ny=clamp(p.y+speed*y,-WORLD,WORLD);
 let h=g.base;
 if(p.z){
 const e=limits(g,p.z)
 nx=clamp(nx,e.x0,e.x1);ny=clamp(ny,e.y0,e.y1);
 if(indoor(p.z)?!cabin.solid(nest(g,p.z),nx,p.y,floorOf(p.z)):!delve.solid(g.rooms[p.z],nx,p.y))p.x=nx;
 if(indoor(p.z)?!cabin.solid(nest(g,p.z),p.x,ny,floorOf(p.z)):!delve.solid(g.rooms[p.z],p.x,ny))p.y=ny;
 }else{
 if(!h.built||(street?!street.obstacle(nx,p.y):!inside({x:nx,y:p.y},h)))p.x=nx;
 if(!h.built||(street?!street.obstacle(p.x,ny):!inside({x:p.x,y:ny},h)))p.y=ny
 }
 // Advance only by distance actually travelled, including along walls.
 let stride=Math.hypot(p.x-x0,p.y-y0);
 p.step=stride>1e-7?p.step+stride*TAU/36:0;
 }else p.step=0;
 // Walking to a resource can end just out of reach. Give up instead of swinging at nothing.
 if(auto&&p.harvest!==null&&!input.act){const n=land.lookup(p.harvest);if(!n||d2(p,n)>=35){auto=false;p.harvest=null;p.goal=null;tip(g,'Cannot reach that from here',i)}}
 if(input.tap&&p.cd>0&&!(g.time-p.struck<.06)){p.click=g.time+CLICK;p.aim=Number.isFinite(input.aim)?input.aim:null}
 const late=p.click>g.time
 if((input.act||auto||late)&&p.cd<=0&&p.dash<=0){if(input.act||auto)p.aim=Number.isFinite(input.aim)?input.aim:null;p.click=0;swing(g,p)}
}
const kinds=realm.kinds,zombieNames=kinds.map(k=>k.name)
function addFoe(g,k,x,y,z=0){
 let hp=Math.round(kinds[k].hp*(1+(g.day-1)*.105));
 g.enemies.push({z,x,y,k,hp,max:hp,cd:z?1:.4,step:0,hurt:0,id:++g.serial,face:1,slow:1,rush:0})
 return g.enemies.at(-1)
}
const darken=e=>{e.gloom=true;e.hp=e.max=Math.round(e.max*1.25)}
// While the sun is black, a few shades walk out of the woods. Daylight burns them away.
function stepEclipse(g,dt){
 const now=dark(g)
 if(now&&!g.wasDark){g.nextShade=2;emit(g,'eclipse');tip(g,'The sun goes black  ·  Solar plants stop')}
 if(!now&&g.wasDark&&!g.night)tip(g,'The sun is back')
 g.wasDark=now
 if(now&&(g.nextShade-=dt)<=0&&g.enemies.filter(e=>e.gloom&&!e.z).length<4+Math.floor(g.day/3)){
  g.nextShade=Math.max(1.8,5-g.day*.08)
  const q=g.p[Math.floor(rng(g)*g.p.length)],h=g.base.built?g.base:q.z?entry(g,q.z,q):q,a=rng(g)*TAU,r=210+rng(g)*60
  darken(addFoe(g,[0,4,1,0,2][Math.floor(rng(g)*(g.day>8?5:4))],clamp(h.x+Math.cos(a)*r,-WORLD,WORLD),clamp(h.y+Math.sin(a)*r,-WORLD,WORLD)))
 }
 if(!now&&!g.night)for(const e of g.enemies)if(e.gloom&&!e.z)e.burn=3
}
function spawn(g) {
 const plan=realm.planRaid(g,rng),dir=plan.dirs[Math.floor(rng(g)*plan.dirs.length)]
 let a=dir+(rng(g)-.5)*.62,r=250+rng(g)*70,focus=g.p[g.q%g.p.length];
 let h=g.base.built?g.base:focus.z?entry(g,focus.z,focus):focus;
 const lead=g.bossDue&&g.clock>5
 let k=realm.pickKind(g,rng(g));
 let x=h.x+Math.cos(a)*r,y=h.y-17+Math.sin(a)*r;
 if(Math.abs(x)>WORLD)x=h.x-Math.cos(a)*r;
 if(Math.abs(y)>WORLD)y=h.y-17-Math.sin(a)*r;
 const e=addFoe(g,lead?3:k,x,y);
 if(!lead&&eclipse(g))darken(e)
 if(lead){
  const b=realm.bossOf(g.day)
  g.bossDue=false;Object.assign(e,{boss:true,siege:b.id,art:b.art,smash:4,calls:7});e.hp=e.max=Math.round(b.hp*(1+.045*(g.day-5))*(g.p.length===2?1.5:1))
  tip(g,b.name+' has come for your walls');emit(g,'night')
 }
 g.q--;g.next=Math.max(.11,(NIGHT-4-g.clock)/Math.max(1,g.q+1))*(.62+rng(g)*.67)
}
function hurt(g,t,h,infect=0){
 if(t.lvl&&t.cid){
  // Companions fall back home when they are beaten.
  if(t.hurt>0||t.down>0)return
  t.hp=Math.max(0,t.hp-h);t.hurt=.4;emit(g,'hurt',t.x,t.y,h,'',t.z)
  if(!t.hp){t.down=26;t.moving=false;tip(g,t.name+' is hurt and heading home')}
  return
 }
 if(g.creative&&t.dead!==undefined)return
 if(t.dead!==undefined&&(t.dead>0||t.dash>0||t.hurt>0))return;
 if(t.dead!==undefined){
  if(rng(g)<.06*(g.suit[1]||0)){t.hurt=.3;return emit(g,'turn',t.x,t.y,'Blocked','#bfe6ff',t.z)}
  h=Math.max(1,Math.round(h*(1-.06*(g.suit[0]||0))))
 }
 t.hp=Math.max(0,t.hp-h);t.hit=.19;
 if(t.s)t.altered=true;
 if(t.dead!==undefined){
 t.hurt=.56;
 if(t.skills[2]<3)t.infection=Math.min(100,t.infection+infect*(g.night&&under(g,3)?1.5:1));
 if(!t.hp){t.dead=8;stop(t);tip(g,'Ranger down  ·  Stay near them to revive')}
 }
 emit(g,'hurt',t.x,t.y,h,t===g.base?'lodge':'',t.dead===undefined?0:t.z)
}
function combat(g,dt){
 let outdoors=g.enemies.filter(e=>!e.z),base=g.base;
 if(base.built&&base.lvl>=4&&outdoors.length){
 base.cd=(base.cd||0)-dt;
 if(base.cd<=0){
 let foes=outdoors.filter(e=>e.hp>0&&d2(e,base)<161).sort((a,b)=>d2(a,base)-d2(b,base));
 if(foes.length){
 for(let n=0;n<(base.lvl===5?2:1);n++){
 let e=foes[n%foes.length];
 g.arrows.push({x:base.x+(n===0?-37:37),y:base.y-57,id:e.id,damage:34})
 }
 base.cd=1.08;emit(g,'bow')
 }
 }
 }
 for(let b of g.walls){
 b.cd-=dt;b.hit-=dt;
 if(b.s===20){
  const open=g.p.some(p=>!p.z&&!p.dead&&d2(p,b)<25)
  b.open=clamp((b.open||0)+(open?1:-1)*dt*6,0,1)
 }
 if(!outdoors.length||b.cd>0&&b.s!==38){if(b.shot>0)b.shot-=dt;continue}
 if(b.s===18&&powered(g,b)){
  const victims=outdoors.filter(e=>e.hp>0&&d2(b,e)<reachOf(b,b.plus?115:85)).sort((a,c)=>d2(a,b)-d2(c,b)).slice(0,[3,5,7,9][tierOf(b)])
  if(victims.length){
   b.cd=b.plus?1.05:1.35;b.altered=true
   for(const t of victims){
    emit(g,'spark',b.x,b.y,t.x,t.y);hit(g,t,Math.round((b.plus?38:23)*might(b)),b)
   }
  }
 }
 let turret=b.s===7;
 if((b.s===3||turret&&powered(g,b))&&b.cd<=0){
 let t=null,d=reachOf(b,turret?(b.plus?176:145):b.plus?157:134);
 d*=d
 for(let e of outdoors){const x=b.x-e.x,y=b.y-e.y,v=x*x+y*y;if(e.hp>0&&v<d){t=e;d=v}}
 if(t){
 b.cd=turret?.38:(.91-.045*base.bow)*(b.plus?.6:1)*(b.resident===3?.8:1);b.angle=Math.atan2(t.y-b.y,t.x-b.x);if(turret){b.shot=.12;b.altered=true}
 g.arrows.push({x:b.x,y:b.y-24,id:t.id,damage:Math.round((turret?(b.plus?36:18):15+base.bow*8)*might(b)),burn:!turret&&tierOf(b)===3});
 emit(g,'bow',b.x,b.y)
 }
 }
 if(b.shot>0)b.shot-=dt
 if(b.s===36&&b.cd<=0&&realm.workers(g,b)){
  let t=null,d=reachOf(b,162)
  for(const e of outdoors){const v=d2(b,e);if(e.hp>0&&v<d){t=e;d=v}}
  if(t){b.cd=.95;b.shot=.205;b.angle=Math.atan2(t.y-b.y,t.x-b.x);b.altered=true;g.arrows.push({x:b.x,y:b.y-18,id:t.id,damage:Math.round((20+base.bow*4)*might(b)),burn:tierOf(b)===3});emit(g,'bow',b.x,b.y)}
 }
 if(b.s===39&&b.cd<=0){
  // Aim for the thick of the crowd, never at anything close.
  const far=reachOf(b,235),list=outdoors.filter(e=>{const d=d2(b,e);return e.hp>0&&d>62&&d<far})
  let t=null,most=0
  for(const e of list.slice(0,24)){const n=list.filter(o=>d2(o,e)<42).length+(e.boss?3:0);if(n>most){most=n;t=e}}
  if(t){b.cd=3.7;b.altered=true;b.angle=Math.atan2(t.y-b.y,t.x-b.x);g.arrows.push({x:b.x,y:b.y-20,id:t.id,damage:Math.round(56*might(b)),stone:true,blast:42,burn:tierOf(b)===3});emit(g,'bow',b.x,b.y)}
 }
 if(b.s===40&&b.cd<=0){
  const far=reachOf(b,66),list=outdoors.filter(e=>e.hp>0&&d2(b,e)<far)
  if(list.length){b.cd=.5;b.altered=true;b.glow=.3;emit(g,'flame',b.x,b.y,far);for(const e of list){hit(g,e,Math.round(9*might(b)),{x:b.x,y:b.y,burn:true})}}
 }
 if(b.s===38&&!b.spent){
  const t=outdoors.find(e=>e.hp>0&&d2(b,e)<17)
  if(t){b.spent=true;b.altered=true;const far=[54,62,70,80][tierOf(b)];emit(g,'blast',b.x,b.y,far);for(const e of outdoors)if(e.hp>0&&d2(e,b)<far)hit(g,e,[80,120,160,230][tierOf(b)],{x:b.x,y:b.y,burn:true})}
 }
 if(b.s===35&&b.cd<=0){
  const foes=outdoors.filter(e=>e.hp>0&&d2(e,b)<reachOf(b,232)).sort((a,c)=>c.hp-a.hp).slice(0,b.plus?2:1)
  if(foes.length){
   b.cd=2.7;b.altered=true
   for(const e of foes)g.arrows.push({x:b.x,y:b.y-14,id:e.id,damage:Math.round((74+base.bow*8)*might(b)),bolt:true,pierce:tierOf(b)>1})
   emit(g,'bow',b.x,b.y)
  }
 }
 if(b.s===2&&b.cd<=0){
 let victims=outdoors.filter(e=>e.hp>0&&Math.abs(e.x-b.x)<16&&Math.abs(e.y-b.y)<16);
 if(victims.length){b.cd=.57;b.hp-=3;b.altered=true;victims.forEach(e=>{hit(g,e,[22,36,50,68][tierOf(b)],b);if(tierOf(b)>1)e.chill=Math.max(e.chill||0,1)})}
 }
 }
 const strikeWith=(a,t)=>{
  const arm=tools[a.tool],base_=a.damage+(!a.z&&g.relics[13]?5:0)
  if(a.blast){emit(g,'blast',t.x,t.y,a.blast*.7);for(const e of g.enemies)if(e.z===t.z&&e.hp>0&&e!==t&&d2(e,t)<a.blast)hit(g,e,Math.round(base_*.7),a)}
  hit(g,t,base_,a)
  if(arm?.ammo&&!g.creative&&rng(g)<.3){g.r[16]++;emit(g,'turn',t.x,t.y-14,'+1 arrow','#ffe6a7',t.z)}
  if(arm?.chain){let at=t;const seen=new Set([t.id]);for(let n=0;n<arm.chain;n++){
   const q=g.enemies.filter(e=>e.z===t.z&&e.hp>0&&!seen.has(e.id)&&d2(e,at)<76).sort((x,y)=>d2(x,at)-d2(y,at))[0];if(!q)break
   seen.add(q.id);emit(g,'spark',at.x,at.y,q.x,q.y,t.z);hit(g,q,Math.round(base_*.6),a);at=q}}
 }
 g.arrows=g.arrows.filter(a=>{
 if(a.dx!==undefined){
  // Short steps, so a fast arrow never jumps over anyone.
  const v=dt*330,n=Math.max(1,Math.ceil(v/8))
  for(let j=0;j<n;j++){
   a.x+=a.dx*v/n;a.y+=a.dy*v/n
   if(a.z&&!indoor(a.z)&&g.rooms[a.z]&&delve.solid(g.rooms[a.z],a.x,a.y+6))return false
   const t=g.enemies.find(e=>e.hp>0&&e.z===(a.z||0)&&Math.hypot(e.x-a.x,e.y-a.y-6)<(e.boss||e.siege?20:e.k>1?15:12))
   if(t){strikeWith(a,t);return false}
  }
  return (a.left-=v)>0
 }
 let t=g.enemies.find(o=>o.id===a.id&&o.hp>0);if(!t||t.z!==(a.z||0))return false;
 let angle=Math.atan2(t.y-7-a.y,t.x-a.x),v=dt*(a.stone?190:260);a.a=angle;
 if(Math.hypot(t.x-a.x,t.y-7-a.y)<v+3){strikeWith(a,t);return false}
 a.x+=v*Math.cos(angle);a.y+=v*Math.sin(angle);return true
 });
 const blockMap=outdoors.length&&g.walls.length>=24?districts(g).blockers:null
 // For a large horde only earlier enemies can push the current one.
 // Store their final coordinates so separation follows the same update order.
 const crowd=g.enemies.length>=28?new Map():null
 const insertEnemy=e=>{
  const key=district(Math.floor(e.x/56),Math.floor(e.y/56))
  let list=crowd.get(key)
  if(!list)crowd.set(key,list=[])
  list.push(e)
 }
 const contacts=[],squad=realm.active(g)
 for(let e of g.enemies){
 if(e.hp<=0){if(crowd)insertEnemy(e);continue}
 e.attack=Math.max(0,(e.attack||0)-dt);e.moving=false;
 e.hurt=Math.max(0,e.hurt-dt);e.cd-=dt;e.rush=Math.max(0,(e.rush||0)-dt);
 e.slow=1;
 const kind=kinds[e.k],lead=e.siege?realm.bosses.find(b=>b.id===e.siege):null
 if(e.burn>0){e.burn-=dt;e.singe=(e.singe||0)+dt;if(e.singe>=.5){e.singe=0;hit(g,e,5+Math.round(e.max*.012),{x:e.x,y:e.y});if(e.hp<=0){if(crowd)insertEnemy(e);continue}}}
 if(e.chill>0){e.chill-=dt;e.slow=.42}
 if(e.zeal>0)e.zeal-=dt
 if(kind.howl&&!(e.howled>g.time)&&!e.z){e.howled=g.time+6;let any=0;for(const o of g.enemies)if(o!==e&&!o.z&&d2(o,e)<110){o.zeal=3.4;any++}if(any)emit(g,'howl',e.x,e.y)}
 let tx=clamp(e.x,base.x-35,base.x+35),ty=clamp(e.y,base.y-59,base.y+11);
 let target=base.built&&!e.z?base:null,best=target?Math.hypot(e.x-tx,e.y-ty):Infinity,reach=11;
 for(let p of g.p){
 if(p.dead>0||p.z!==e.z)continue;
 let d=d2(e,p);if(d<best&&(target!==base||d<115)){best=d;target=p;tx=p.x;ty=p.y;reach=14}
 }
 for(const c of squad)if(c.z===e.z){const d=d2(e,c)*(c.role==='fighter'?.8:1);if(d<best&&(target!==base||d<105)){best=d;target=c;tx=c.x;ty=c.y;reach=14}}
 if(!target){if(crowd)insertEnemy(e);continue}
 let block=99;
 if(!e.z)for(let b of blockMap?nearby(blockMap,e.x,e.y):g.walls){
 if(b.hp<=0||b.s===2||b.s===11||b.s===19||b.s===38)continue;
 if(b.s===37){if(Math.abs(e.x-b.x)<15&&Math.abs(e.y-b.y)<15){e.slow=Math.min(e.slow,.36);b.altered=true;if(b.plus&&!(e.tarred>g.time)){e.tarred=g.time+.5;hit(g,e,[0,4,8,14][tierOf(b)],{x:e.x,y:e.y})}}continue}
 if((kind.climb||lead?.id==='grim')&&(b.s===1||b.s===20))continue
 if(kind.range&&(b.s===1||b.s===20||b.s===36))continue
 const px=e.x-b.x,py=e.y-b.y,reach2=b.s===5?102:36
 if(Math.abs(px)>=reach2||Math.abs(py)>=reach2)continue
 let d=Math.sqrt(px*px+py*py);
 if(b.s===5&&d<(b.plus?102:77)){e.slow=Math.min(e.slow,b.plus?.30:.48);if(tierOf(b)===3&&!(e.frozen>g.time)){e.frozen=g.time+1;hit(g,e,6,{x:e.x,y:e.y})}}
 if(town.span(b.s)===3){
  const dx=e.x-b.x,dy=e.y-b.y
  const edge=Math.hypot(Math.max(0,Math.abs(dx)-28),Math.max(0,Math.abs(dy)-28))
  if(edge<8&&edge<block){block=edge;target=b;tx=b.x+clamp(dx,-28,28);ty=b.y+clamp(dy,-28,28);best=edge;reach=7}
 }else if(d<22&&d<block){block=d;target=b;tx=b.x;ty=b.y;best=d;reach=19}
 }
 if(lead?.summon&&(e.calls-=dt)<=0&&g.enemies.length<70){
  e.calls=9;emit(g,'howl',e.x,e.y)
  for(let j=0;j<3;j++)addFoe(g,lead.summon,e.x+Math.cos(j*2.1)*24,e.y+Math.sin(j*2.1)*24)
 }
 if(lead){
  e.smash-=dt
  if(e.smash<=1.05&&!e.mark&&best<76)e.mark={x:tx,y:ty}
  if(e.smash<=0){
   if(e.mark){
    for(const q of [...g.p,...squad])if(!q.z&&d2(q,e.mark)<lead.smash)hurt(g,q,20+Math.round(g.day*.5),2)
    for(const w of g.walls)if(w.hp>0&&d2(w,e.mark)<lead.smash)hurt(g,w,Math.round((34+g.day)*(lead.siege||1)))
    if(base.built&&Math.hypot(clamp(e.mark.x,base.x-36,base.x+36)-e.mark.x,clamp(e.mark.y,base.y-60,base.y+12)-e.mark.y)<lead.smash)hurt(g,base,34+g.day)
    emit(g,'quake',e.mark.x,e.mark.y,lead.smash)
   }
   e.attack=.26;e.mark=null;e.smash=e.hp<e.max*.5?2.6:3.9
  }
 }else if(e.boss){
  e.smash-=dt
  if(e.smash<=.96&&!e.mark)e.mark={x:target.x,y:target.y}
  if(e.smash<=0){
   for(let p of g.p)if(p.z===e.z&&d2(p,e.mark)<32)hurt(g,p,17,3)
   e.attack=.26;e.mark=null;e.smash=e.hp<e.max*.5?2.5:3.7
  }
 }
 if(e.z&&!delve.clear(g.rooms[e.z],e,target)){
  const via=delve.route(g.rooms[e.z],e,target);tx=via.x;ty=via.y;best=Infinity
 }
 let a=Math.atan2(ty-e.y,tx-e.x);e.face=tx<e.x?-1:1;e.vx=tx-e.x;e.vy=ty-e.y;
 if(e.k===5&&best<97&&best>22&&e.cd<=0){
 g.shots.push({x:e.x,y:e.y,z:e.z,dx:Math.cos(a)*98,dy:Math.sin(a)*98,t:1.3});e.cd=2.35;e.attack=.26
 }
 if(kind.range&&!e.z&&best<kind.range&&best>18){
  // Stand off and shoot, over walls if need be.
  if(e.cd<=0){e.cd=kind.cd;e.attack=.26;g.shots.push({x:e.x,y:e.y,z:0,dx:Math.cos(a)*150,dy:Math.sin(a)*150,t:kind.range/150+.15,d:Math.round(kind.dmg*(1+g.day*.05)),over:true})}
 }else if(best<reach+([2,3].includes(e.k)?5:0)){
 if(e.cd<=0){
 e.attack=.26;{const built=target===base||target.s!==undefined;hurt(g,target,Math.max(1,Math.floor(kind.dmg*(1+g.day*.05)*(built&&kind.siege||1))-(target.kind==='iron'?4:0)),kind.infect)}
 if(target.thorns||target.s===20&&target.plus)hit(g,e,10,target);
 e.cd=kind.cd}
 }else{
 if((e.k===4&&best<70||kind.lunge&&best<96&&best>30)&&e.cd<=0){e.rush=.32;e.cd=kind.lunge?2.4:.4}
 let v=dt*((lead?.speed??kind.speed)+(lead?0:Math.min(g.day,24)*1.4))*(e.zeal>0?1.4:1)*e.slow*(e.hurt>0?.36:1)*(e.rush?3:1)*(g.night&&under(g,3)&&!e.z?1.24:1);
 e.moving=true;e.step+=v*.23;e.x+=Math.cos(a)*v;e.y+=Math.sin(a)*v;
 }
 if(crowd){
  contacts.length=0
  const ix=Math.floor(e.x/56),iy=Math.floor(e.y/56)
  for(let x=ix-1;x<=ix+1;x++)for(let y=iy-1;y<=iy+1;y++){
   const bucket=crowd.get(district(x,y))
   if(bucket)for(const prior of bucket)if(prior.z===e.z)contacts.push(prior)
  }
  contacts.sort((a,b)=>a.id-b.id)
 }
 for(let z of crowd?contacts:g.enemies){
 if(z.z!==e.z||z.id>=e.id||Math.abs(e.x-z.x)>=16||Math.abs(e.y-z.y)>=16)continue;
 let d=d2(e,z);
 if(d<16&&d>0){let m=(16-d)*.15/d;e.x+=(e.x-z.x)*m;e.y+=(e.y-z.y)*m}
 }
 if(e.z){const q=limits(g,e.z);e.x=clamp(e.x,q.x0,q.x1);e.y=clamp(e.y,q.y0,q.y1);Object.assign(e,delve.nearest(g.rooms[e.z],e))}
 if(crowd)insertEnemy(e)
 }
 g.shots=g.shots.filter(s=>{
 s.x+=s.dx*dt;s.y+=s.dy*dt;s.t-=dt;
 if(s.z&&delve.solid(g.rooms[s.z],s.x,s.y))return false
 let t=g.p.find(p=>p.z===s.z&&!p.dead&&d2(p,s)<13)||squad.find(c=>c.z===s.z&&d2(c,s)<12);
 if(!t&&!s.z)t=g.walls.find(b=>!passable.has(b.s)&&!(s.over&&(b.s===1||b.s===20))&&d2(b,s)<14)||(base.built&&inside(s,base)?base:null);
 if(t){hurt(g,t,s.d||8,s.over?0:9);return false}return s.t>0
 });
 // A fleeing party without a camp can leave a pursuit behind. A distant
 // straggler must not prevent dawn forever. No kill or loot is awarded.
 g.enemies=g.enemies.filter(e=>e.hp>0&&(e.z||base.built||g.p.some(p=>{
  const q=p.z?entry(g,p.z,p):p
  return q&&d2(e,q)<=3*land.SIZE
 }))); 
 if(g.walls.some(b=>b.hp<=0))g.walls=g.walls.filter(b=>{if(b.hp>0)return true;if(b.s===21)g.town.people=Math.min(g.town.people,town.stats(g).beds);emit(g,'break',b.x,b.y);return false});
 if(base.built&&base.hp<=0){
 for(let p of g.p){if(isHome(p.z))transit(g,p,0,base.x,base.y+24);p.sel=0}
 emit(g,'break',base.x,base.y);base.built=false;base.lvl=0;base.max=0;
 tip(g,'Shelter lost  ·  Survive and rebuild')
 }
 if(!base.built&&g.p.every(p=>p.dead>0)){g.over=true;emit(g,'end')}
}

function dawn(g){
 if(under(g,4))g.feats.frost=(g.feats.frost||0)+1
 const prize=eclipse(g)
 g.bossDue=false;g.day++;g.night=false;g.clock=0;g.p.forEach(normalizeRanger);if(g.reserved)normalizeRanger(g.reserved);g.village.used={};
 let wood=0,food=0,extra=resourceNames.map(()=>0);
 for(let id of Object.keys(g.rooms)){
 if(![...g.p,...(g.reserved?[g.reserved]:[])].some(p=>p.z&&delve.family(p.z)===delve.family(+id))&&g.day-(g.rooms[id].day||0)>=2){
 delete g.rooms[id];g.shots=g.shots.filter(s=>s.z!==+id);g.enemies=g.enemies.filter(e=>e.z!==+id)
 }
 }
 const twice=j=>realm.hearts(g,j)>=4?2:1
 for(let b of g.walls){
 // Hands make more of every building, and a happy town more still.
 const f=realm.boost(g,b),up=n=>Math.round(n*f)
 if(b.s===25)g.town.stock[6]++
 if(b.s>=24&&b.s<=26||b.s===68)food+=up(town.production(g,b))
 if(b.s===13)extra[7]+=b.plus?4:2
 if(b.s===42)extra[7]+=8
 if(b.s===67)extra[R.coin]+=up(8)
 if(b.s===66)for(const p of g.p)if(!p.dead)xp(g,p,up(15))
 if(b.s===65)for(const q of g.walls)if(town.span(q.s)<3&&q.hp>0)q.hp=Math.min(q.max,q.hp+up(25))
 if(b.s===14){extra[1]+=up(b.plus?14:7);extra[2]+=up(b.plus?4:2)}
 if(b.s===34){const n=Math.min((b.plus?2:1)+Number(f>1),Math.floor((g.r[R.coal]||0)/2),Math.floor(g.r[R.iron]/3));if(n>0){extra[R.steel]+=n;extra[R.coal]-=2*n;extra[R.iron]-=3*n}}
 if(b.s===17&&powered(g,b)){extra[4]+=f>1?2:1;if(b.plus)extra[5]++}
 if(b.s===11)food+=up((b.plus?8:4)+(powered(g,b)?2:0));
 if(b.s===4)wood+=up(b.plus?26:12);
 if((b.s===23||b.s===22)&&f>1)extra[R.coin]+=up(6)
 if(b.s===38&&b.spent&&g.r[R.coal]+extra[R.coal]>=2){b.spent=false;extra[R.coal]-=2;b.hp=b.max}
 if(b.resident===2)extra[2]+=3*twice(2)
 if(b.resident===4)extra[8]=(extra[8]||0)+twice(4)
 if(b.resident===5)food+=4*twice(5)
 if(b.resident===6)wood+=8*twice(6)
 if(g.base.lvl>=3)b.hp=Math.min(b.max,b.hp+(g.base.lvl===5?90:35))
 }
 if(g.village.rank>=2)food+=2
 if(post(g,1))for(let p of g.p)if(!p.dead)p.hp=Math.min(100,p.hp+(post(g,1).plus?40:20)*twice(1))
 const repair=(post(g,7)?15*twice(7):0)+(g.village.rank===3?25:0)
 if(repair)for(let b of [g.base,...g.walls])if(b.hp>0)b.hp=Math.min(b.max,b.hp+repair)
 // The town pays its keep in coins, by how many work and how content they are.
 realm.syncFolk(g,town.stats(g).people)
 if(g.folk.length)g.happy=clamp(g.happy+(realm.wish(g)-g.happy)*.5,0,100)
 extra[R.coin]+=Math.floor(g.folk.filter(f=>f.job).length*1.4*g.happy/100)
 for(const c of g.crew)if(!realm.away(c)||c.down>0){c.down=0;c.max=realm.crewHP(c);c.hp=c.max}
 extra[7]=Math.min(extra[7],Math.max(0,8-g.r[7]))
 extra[0]=wood;extra[3]=food;town.morning(g,extra);realm.syncFolk(g,town.stats(g).people);g.lastYield=put(g,extra)
 // Regenerate only harvested wilderness chunks for the dawn pass. Never
 // hold or serialize a list of all locations the party has visited.
 const changed=new Set()
 for(const id in g.taken)if(land.validId(id))changed.add(id.slice(1,id.indexOf(':')))
 function* depleted(){
  yield* nodes
  for(const k of changed){
   const [i,j]=k.split(',').map(Number)
   for(let n of land.get(i,j).items)if(typeof n.id==='string')yield n
  }
 }
 for(let n of depleted()){
 if(!g.taken[n.id]||g.taken[n.id]===-1||g.base.built&&Math.abs(n.x-g.base.x)<60&&Math.abs(n.y-g.base.y+20)<47)continue;
 if(g.day-g.taken[n.id]>=(regrow[n.k]||2)){
 if(!g.walls.some(b=>Math.abs(b.x-n.x)<town.span(b.s)*12+7&&Math.abs(b.y-n.y)<town.span(b.s)*12+6))delete g.taken[n.id]
 }
 }
 for(let [i,p] of g.p.entries()){if(p.dead>0)respawn(g,p,i);p.hp=Math.min(100,p.hp+35)}
 if(prize){const win=goods({core:1,gear:2,plate:1,coin:30});gain(g,win);const at=g.p[0];emit(g,'loot',at.x,at.y,win,'cache',at.z)}
 tip(g,'Dawn  ·  Day '+g.day+(prize?'  ·  Eclipse survived · 1 sun core':wood?'  ·  +'+wood+' wood':'')+(extra[3]?'  ·  '+(extra[3]>0?'+':'')+extra[3]+' food':'')+(g.town.arrived?'  ·  '+g.town.arrived+' moved in':extra.some(Boolean)?' · See pack for harvest':''));emit(g,'dawn')
}
function tick(g,inputs,dt){
 if(liveSeed!==g.worldSeed)setWorld(g.worldSeed);
 if(g.over||g.paused)return;
 land.sync(g);
 if(!g.started&&inputs.some((o,i)=>g.p[i]?.avatar!=null&&o&&(o.x||o.y||o.act)))g.started=true;
 if(!g.started)return;
 g.time+=dt;if(!(g.creative&&g.still&&!g.night))g.clock+=dt;g.base.hit-=dt;
 if(!g.night&&g.clock>=DAY)beginNight(g);
 if(!g.night&&g.raid?.day!==g.day&&g.base.built&&realm.raidKnown(g,DAY)){realm.planRaid(g,rng);tip(g,(realm.bossNight(g.day)?realm.bossOf(g.day).name+' comes tonight from the ':'Raid tonight from the ')+realm.raidText(g))}
 if(!(g.look>g.time)){g.look=g.time+1;realm.watch(g,t=>tip(g,t));if(g.folk.length!==town.stats(g).people)realm.syncFolk(g,town.stats(g).people)}
 if(g.night&&g.q>0&&(g.next-=dt)<=0)spawn(g);
 g.p.forEach((p,i)=>{maintain(g,p,i,dt);stepPlayer(g,p,i,p.avatar==null?{}:inputs[i]||{},dt)});
 for(const c of g.crew)stepCrew(g,c,dt)
 for(let p of g.p)if(p.z>1&&!indoor(p.z)&&!p.dead){
  for(let h of g.rooms[p.z]?.plan.hazards||[])if(delve.phase(g,h)>3.38&&d2(p,h)<h.r)hurt(g,p,delve.isBoss(p.z)?10:6,0)
 }
 stepPower(g,dt);stepEclipse(g,dt)
 combat(g,dt);
 if(!g.over&&g.night&&g.q===0&&!g.enemies.some(e=>!e.z))dawn(g)
}
const homeOpen=g=>g.creative||!rules.roads||realm.homeReady(g)
return {gather:mine,inner,inn,indoor,host,nest,porch,reaches,insiders,body,homeOpen,rules,realm,kinds,suits,suitPlan,tierOf,tierFor,might,reachOf,tradeYield,elite,crewTool,outfits,R,bulk,capacity,put,worth,lots,price,dailyLots,dealsLeft,smelts,regrow,isHome,floorOf,LOFT,limits,goods,town,closeBuildings,grid,powerUse,drawOf,powerGroups,fuelLeft,hopper,sunlight,makes,dark,eclipse,under,fletching,hasArrow,everyPlace,onDeck,enclosed,tiers,unlocked,forgePlan,companionAt,tools,strike,needed,jobs,jobFor,post,progress,ranks,grants,residents,land,turn,gridSpot,pad,doorway,inside,canTurn,delve,zones,setWorld,rollSeed:regions.roll,seedValid:regions.valid,townTour,daySix,cabin,looks,validLook,zombieNames,undoable,stats,recipes,room,places,entry,doors,roomName,moon,moonTypes,usePrompt,powered,tentSpot,homeNames,homeSkills,resourceIcons,resourceNames,fences,upgrades,migrate,stop,at,plan,upgradeRow,nextTier,details,refund,X,Y,DAY,NIGHT,TAU,TILE,clamp,d2,rnd,river,bridges,wet,sites,trails,trail,nodes,names,items,start,team,afford,resources,radius,tile,upgrade,spot,nearest,command,tick}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Pine;
