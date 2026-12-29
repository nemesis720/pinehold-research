/* The rooms inside the town's own buildings. Each room is laid out with pieces
   from furniture.js, so it shares their art, collision and paths. A room's
   number is 1000 plus the id of its building.
   To furnish another building, add its structure number to `plans`. */
const Interiors=(()=>{
'use strict'
const cabin=typeof module!=='undefined'&&module.exports?require('./furniture.js'):Furniture
const BASE=1000,UP=cabin.UP,inn=z=>z>=BASE,zOf=b=>BASE+b.id,upOf=b=>UP+b.id,idOf=z=>z>=UP?z-UP:z-BASE
// size: 0 is 13 x 8 tiles, 2 is 15 x 9 and 6 is 11 x 7.
// put: [piece, column, row, turn]. A fourth value of 'n@k' stands it on spot k of piece n.
// up and upPosts: the same for an upstairs, which needs a room of size 2 with stairs in its corner.
// posts: [column, row, and where that person strolls to]. desk: where you use the building.
const plans={
 3:{size:6,look:[0,2],use:'Check the tower',desk:[8,1],put:[['110',0,0],['rack',3,0],['100',9,0],['020',6,0],['022',9,3],['102',0,4],['105',4,3],['091',0,6],['013',2,3],['093',8,0]],posts:[[7,2,3,2],[4,5,8,5]]},
 8:{size:2,look:[4,1],use:'Get treatment',desk:[8,3],put:[['medcab',0,0],['medcab',2,0],['reception',5,1],['medcab',9,0],['025',12,0],['exam',0,3],['exam',0,6],['screen',2,5],['armchair',11,5],['side',12,5],['armchair',13,5],['palm',14,8],['011',9,8],['014',10,6],['105',4,0],['floorlamp',14,4],['vase','1','10@0'],['093',7,0],['herbs',11,0]],posts:[[5,0,7,0],[4,3,4,7],[9,4,8,6]],
  up:[['medbed',0,0],['021',2,0],['medbed',3,0],['021',5,0],['medbed',6,0],['021',8,0],['medbed',9,0],['medcab',11,0],['medbed',0,6],['021',2,6],['medbed',3,6],['screen',5,5],['desk',9,7],['070',11,7],['palm',14,8],['011',7,8],['105',12,8],['vase','1','2@0'],['tablelamp','1','4@0'],['candles','1','6@0'],['mug','1','10@0'],['books','1','13@0'],['tablelamp','1','13@2'],['010',0,3,2],['mirror',5,0],['herbs',8,0]],upPosts:[[2,4,10,4],[8,6,12,6]]},
 10:{size:0,look:[0,3],use:'Power controls',desk:[9,2],put:[['boiler',4,0],['coalbin',0,0],['coalbin',2,0],['switchboard',8,0],['switchboard',10,0],['020',0,3],['034',0,5],['025',12,7],['coalbin',0,6],['rack',11,3],['105',12,0],['105',3,5],['032',2,6],['wallclock',7,0],['093',0,3,2]],posts:[[3,2,8,3],[4,3,9,4]]},
 17:{size:6,look:[0,3],use:'Check the press',desk:[4,1],put:[['082',0,0],['082',1,0],['020',3,0],['openshelf',5,0],['rack',8,0],['035',0,3],['035',0,5],['051',9,3],['102',10,6],['105',3,3],['034',8,5]],posts:[[4,2,8,2]]},
 21:{size:0,look:[0,0],use:'Look around',desk:[6,2],put:[['022',0,0],['021',2,0],['022',3,0],['stove',6,0],['022',8,0],['021',10,0],['022',11,0],['dining',2,6],['070',1,6],['070',4,6],['roundrug',8,4],['armchair',11,5],['openshelf',0,3,3],['025',12,7],['011',0,7],['bread','1','8@0'],['mug','1','8@2'],['tablelamp','1','2@0'],['candles','1','6@0'],['photos',4,0],['wallclock',7,0]],posts:[[7,2,5,3],[2,4,4,4],[9,6,8,6],[2,5,4,5]]},
 22:{size:2,look:[2,2],use:'Town records',desk:[7,3],put:[['bookcase',0,0],['bookcase',2,0],['clock',4,0],['desk',6,2],['bookcase',11,0],['bookcase',13,0],['014',5,3],['longtable',0,5],['070',0,4],['070',2,4],['070',1,6],['dresser',11,4],['globe',14,4],['trophy',10,0],['floorlamp',9,2],['palm',0,8],['palm',14,8],['desk',11,7],['scrolls','1','4@0'],['books','1','4@2'],['vase','1','12@1'],['wallbanner',5,0],['wallbanner',9,0],['093',6,0]],posts:[[6,1,8,1],[12,6,9,6]]},
 23:{size:2,look:[0,0],use:'Trade',desk:[6,4],put:[['openshelf',0,0],['openshelf',2,0],['pantry',4,0],['openshelf',9,0],['pantry',11,0],['counter',2,3],['counter',4,3],['counter',8,3],['counter',10,3],['050',0,5],['050',1,5],['050',0,6],['100',13,0],['035',13,5],['102',14,7],['025',0,8],['090',11,8],['fruit','1','6@0'],['bread','1','7@1'],['cake','1','8@1'],['teaset','1','9@1'],['vase','1','6@2'],['potions','1','4@4'],['mug','1','1@4'],['books','1','2@1'],['pennants',6,0],['pennants',1,0]],posts:[[6,2,8,2],[12,6,10,5]]},
 24:{size:0,look:[4,1],use:'Check the mill',desk:[7,1],put:[['083',5,0],['050',0,0],['050',1,0],['091',0,2],['095',1,2],['095',0,3],['counter',9,0],['openshelf',11,0],['110',11,3],['020',0,5],['025',12,7],['102',3,7],['105',9,4],['bread','1','7@1']],posts:[[6,2,3,2],[8,2,8,6]]},
 25:{size:0,look:[1,4],use:'Check the plants',desk:[6,2],put:[['050',0,0],['050',1,0],['050',2,0],['050',3,0],['050',9,0],['050',10,0],['050',11,0],['050',12,0],['tree',0,3],['tree',12,3],['050',2,3],['050',3,3],['050',9,3],['050',10,3],['palm',0,7],['palm',12,7],['011',2,6],['011',3,6],['011',9,6],['011',10,6],['025',6,0],['hangplant',4,0],['hangplant',8,0]],posts:[[6,2,4,2],[8,5,11,5]]},
 26:{size:0,look:[2,1],use:'Check the catch',desk:[7,2],put:[['aquarium',0,0],['aquarium',3,0],['counter',6,0],['counter',8,0],['025',12,0],['025',12,1],['032',10,0],['035',0,4],['091',0,6],['stove',11,3],['dining',9,6],['070',11,6],['102',12,7],['fishbowl','1','4@1'],['mountfish',6,0],['mountfish',9,0],['093',10,0]],posts:[[7,2,3,2],[10,5,8,4]]},
 33:{size:0,look:[0,2],use:'Open stores',desk:[6,2],put:[['openshelf',0,0],['openshelf',2,0],['pantry',4,0],['pantry',7,0],['openshelf',9,0],['openshelf',11,0],['100',0,2],['100',0,3],['035',2,2],['100',12,2],['100',12,3],['035',9,2],['102',0,5],['102',1,5],['102',0,6],['050',11,5],['050',12,5],['025',12,7],['025',11,7],['desk',2,7],['090',3,4],['081',9,5],['scrolls','1','20@1'],['potions','1','1@4'],['books','1','2@4'],['jewelbox','1','5@4']],posts:[[6,1,8,3],[4,5,3,6]]},
 34:{size:6,look:[0,3],use:'Use smelter',desk:[4,2],put:[['024',0,0],['stove',2,0],['024',4,0],['stove',6,0],['020',8,0],['082',0,3],['082',0,4],['082',1,4],['102',10,3],['102',10,4],['025',10,6],['035',0,6],['swords',8,0]],posts:[[5,2,8,2]]},
 43:{size:0,look:[4,4],use:'Look around',desk:[6,3],put:[['stove',0,0],['stove',1,0],['024',2,0],['counter',5,0],['openshelf',7,0],['pantry',9,0],['050',12,0],['longtable',1,4],['counter',9,3],['counter',11,3],['025',0,7],['091',12,6],['102',0,2],['bread','1','8@0'],['cake','1','8@2'],['bread','1','9@1'],['cake','1','10@1'],['fruit','1','4@1'],['bread','1','5@4'],['herbs',4,0],['wallclock',11,0]],posts:[[3,3,6,2],[10,2,8,2]]},
 44:{size:2,look:[3,2],use:'Look around',desk:[10,4],put:[['024',0,0],['openshelf',8,0],['openshelf',10,0],['openshelf',12,0],['counter',8,3],['counter',10,3],['counter',12,3],['025',14,0],['025',14,5],['dining',1,4],['070',0,4],['070',3,4],['dining',1,7],['070',0,7],['070',3,7],['dining',11,6],['070',10,6],['070',13,6],['piano',4,0],['floorlamp',3,0],['palm',14,8],['mug','1','5@0'],['mug','1','6@2'],['mug','1','10@0'],['bread','1','13@1'],['candles','1','16@1'],['potions','1','2@4'],['potions','1','3@4'],['shield',7,0],['pennants',11,0]],posts:[[10,2,12,2],[4,5,4,7]]},
 65:{size:0,look:[0,3],use:'Look around',desk:[6,2],put:[['024',0,0],['024',3,0],['020',6,0],['rack',9,0],['rack',11,0],['025',0,3],['082',0,5],['082',0,6],['102',1,6],['035',10,3],['020',11,5],['105',9,6],['070',3,4],['swords',7,0],['shield',2,0],['shield',9,0]],posts:[[5,3,8,2],[9,4,8,5]]},
 66:{size:2,look:[1,2],use:'Look around',desk:[7,3],put:[['bookcase',0,0],['bookcase',2,0],['bookcase',4,0],['bookcase',9,0],['bookcase',11,0],['bookcase',13,0],['desk',7,1],['starrug',9,3],['armchair',13,3],['side',14,3],['bookcase',0,3],['bookcase',2,3],['bookcase',0,6],['bookcase',2,6],['longtable',10,6],['070',10,5],['070',12,5],['globe',14,6],['telescope',14,8],['floorlamp',6,0],['books','1','7@0'],['tablelamp','1','7@2'],['orrery','1','15@1'],['books','1','15@3'],['candles','1','10@0'],['015',7,0]],posts:[[8,2,6,3],[4,5,8,5]]},
 67:{size:6,look:[4,2],use:'Look around',desk:[5,1],put:[['110',0,0],['telescope',5,0],['stove',3,0],['022',9,0],['desk',7,0],['025',0,4],['091',0,6],['105',2,3],['105',8,4],['102',10,6],['shelf',6,0]],posts:[[6,2,4,2]]},
 68:{size:6,look:[1,1],use:'Collect eggs',desk:[5,1],put:[['nestbox',0,0],['nestbox',2,0],['nestbox',7,0],['nestbox',9,0],['050',0,3],['025',10,2],['102',0,6],['032',9,6],['openshelf',5,0],['105',10,6]],posts:[[4,2,8,2]]}
}
// Small things that fill every free spot of a kind of shelf, taken in turn.
const stock={
 33:{openshelf:['sacks','jars',null,'basket','sacks',null,'jars','fruit']},23:{openshelf:['fruit','jars','basket',null,'vase','teaset','cake']},
 43:{openshelf:['basket','bread',null,'jars','sacks']},44:{openshelf:['mug','potions','jars',null,'potions']},17:{openshelf:['jewelbox',null,'scrolls']},21:{openshelf:['bookrow',null,'teaset','jars','photo']},
 24:{openshelf:['sacks',null,'sacks','basket']},68:{openshelf:['eggs',null,'basket','eggs']}
}
const has=s=>!!plans[s],rooms={}
// The same shape as a home, which is all furniture.js needs.
function room(s){
 const q=plans[s];if(!q)return null
 if(rooms[s])return rooms[s]
 const lay=(put,from,f)=>put.map(([key,c,r,t],i)=>{
  const id=from+i+1,floor=f?{f}:{}
  if(typeof r==='string'){const [on,at]=r.split('@').map(Number),h=put[on-1];return {id,key,c:h[1],r:h[2],t:cabin.catalog[key].turn,on:from+on,at,...floor}}
  return {id,key,c,r,t:t??cabin.catalog[key].turn,...floor}
 })
 const placed=[...lay(q.put,0,0),...lay(q.up||[],500,1)]
 for(const [key,goods] of Object.entries(stock[s]||{})){
  let n=0
  for(const h of placed.filter(a=>a.key===key))cabin.catalog[key].spots.forEach((_,at)=>{
   const what=goods[n++%goods.length]
   if(what&&!placed.some(a=>a.on===h.id&&a.at===at))placed.push({id:1000+placed.length,key:what,c:h.c,r:h.r,t:cabin.catalog[what].turn,on:h.id,at})
  })
 }
 return rooms[s]={shop:true,loft:!!q.up,s,base:{built:true,lvl:q.size},home:{placed,stored:{},look:q.look,rev:0},p:[],r:[]}
}
const tile=(c,r)=>({x:cabin.left+24*(c+.5),y:cabin.top+24*(r+.5)})
// Where person n of a room is right now: they stand, stroll across and come back.
function stand(s,n,time,up=false){
 const q=plans[s],list=up?q.upPosts:q.posts,a=list[n%list.length],from=tile(a[0],a[1]),to=tile(a[2],a[3]),lift=Math.floor(n/list.length)*14
 from.x+=lift;to.x+=lift
 const dx=to.x-from.x,dy=to.y-from.y,walk=Math.max(.1,Math.hypot(dx,dy)/30),still=6+n*1.7,round=2*(walk+still),t=(time+n*4.3)%round
 const go=t<still?0:t<still+walk?(t-still)/walk:t<2*still+walk?1:1-(t-2*still-walk)/walk
 const moving=go>0&&go<1,back=t>=2*still+walk
 return {x:from.x+dx*go,y:from.y+dy*go,moving,step:moving?go*walk*30*Math.PI*2/30:0,vx:moving?(back?-dx:dx):.35,vy:moving?(back?-dy:dy):1}
}
return {BASE,inn,zOf,upOf,idOf,plans,has,room,tile,stand}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=Interiors
