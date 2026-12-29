/* Everything that makes the camp a realm: raids, companions, trust, townsfolk
   and the long road of requirements. Runs in the browser and on the LAN host.
   The numbers live in tables at the top of each section. */
const Realm=(()=>{
'use strict'
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),d2=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)

/* ---- Enemies and raids ---- */
// speed is in world units a second. siege multiplies damage to buildings, armor
// is the share of arrow damage ignored and range is how far a shooter stands off.
const kinds=[
 {name:'Walker',hp:42,speed:27,dmg:8,infect:3,cd:.91},
 {name:'Runner',hp:27,speed:53,dmg:6,infect:2,cd:.76},
 {name:'Brute',hp:112,speed:20,dmg:18,infect:6,cd:1.35},
 {name:'Thorn King',hp:338,speed:22,dmg:26,infect:10,cd:1.13},
 {name:'Crawler',hp:32,speed:32,dmg:6,infect:7,cd:.9},
 {name:'Bloater',hp:52,speed:23,dmg:7,infect:8,cd:1.4},
 {name:'Breaker',hp:96,speed:24,dmg:11,infect:2,cd:1.15,art:27,siege:3.2,hint:'Drills through walls. Stop it first.'},
 {name:'Weaver',hp:44,speed:38,dmg:9,infect:6,cd:.95,art:17,climb:true,hint:'Climbs over fences and gates.'},
 {name:'Marksman',hp:58,speed:26,dmg:9,infect:0,cd:2.3,art:18,range:138,hint:'Shoots over your walls from a distance.'},
 {name:'Butcher',hp:150,speed:22,dmg:20,infect:4,cd:1.4,art:24,armor:.6,hint:'Shrugs off arrows. Fight it up close.'},
 {name:'Howler',hp:60,speed:30,dmg:5,infect:4,cd:1.2,art:9,howl:true,hint:'Its scream speeds up the horde.'},
 {name:'Reaper',hp:190,speed:30,dmg:24,infect:8,cd:1.5,art:19,lunge:true,hint:'Leaps at you from afar.'}
]
// [kind, first night, weight on that night, weight added each later night]
const horde=[[0,1,52,-1.6],[1,1,22,.2],[4,1,18,0],[2,2,11,.35],[5,2,11,.1],[6,4,7,.7],[7,5,8,.7],[8,6,7,.6],[10,7,4,.2],[9,8,5,.6],[11,11,3,.6]]
const bosses=[
 {id:'thorn',name:'Thorn King',art:11,hp:900,speed:17,summon:4,smash:46},
 {id:'rat',name:'Rat King',art:29,hp:1050,speed:24,summon:1,smash:38},
 {id:'iron',name:'Iron Warden',art:30,hp:1500,speed:15,armor:.5,siege:2.4,smash:54},
 {id:'grim',name:'Grim Harvester',art:31,hp:1400,speed:28,summon:7,smash:46}
]
const bossNight=day=>day%5===0
const bossOf=day=>bosses[(Math.floor(day/5)-1)%bosses.length]
const sides=['east','south-east','south','south-west','west','north-west','north','north-east']
const sideName=a=>sides[((Math.round(a/(Math.PI/4))%8)+8)%8]
function planRaid(g,rng){
 if(g.raid?.day===g.day)return g.raid
 const n=bossNight(g.day)?Math.min(4,2+Math.floor(g.day/10)):g.day<4?1:g.day<8?2:3,start=rng(g)*8|0,dirs=[]
 for(let i=0;i<n;i++)dirs.push(((start+Math.round(i*8/n))%8)*Math.PI/4)
 return g.raid={day:g.day,dirs}
}
const raidKnown=(g,DAY)=>g.night||g.clock>DAY-32||g.walls.some(b=>b.s===41&&b.hp>0)
const raidText=g=>g.raid?g.raid.dirs.map(sideName).join(', ').replace(/, ([^,]*)$/,' and $1'):''
function pickKind(g,u){
 let sum=0;const list=[]
 for(const [k,first,base,grow] of horde)if(g.day>=first){const w=Math.max(6,base+grow*(g.day-first));sum+=w;list.push([k,w])}
 u*=sum
 for(const [k,w] of list){if(u<w)return k;u-=w}
 return 0
}

/* ---- Trust ---- */
const people=['Companion','Medic','Scavenger','Soldier','Scientist','Hunter','Lumberjack','Biker']
const names=['Wren','Dr. Mara','Pike','Sergeant Holt','Iris','Rowan','Birch','Dex']
// The local good each of them loves most, from Town.goods.
const loves=[0,1,5,3,4,0,2,5]
const hearts=(g,j)=>Math.min(5,Math.floor((g.trust?.[j]||0)/20))
const heartPerks=['A stranger','Greets you by name','Trades give half as much again','Will join your crew','Daily duty pays double','A friend for life']
function addTrust(g,j,n){
 const was=hearts(g,j);g.trust[j]=clamp((g.trust[j]||0)+n,0,100)
 return hearts(g,j)>was?hearts(g,j):0
}

/* ---- Companions ---- */
const roles={
 fighter:{name:'Fighter',icon:'sword',tool:3,hp:1.3,dmg:1.35,hint:'Holds the front line and draws attention.'},
 healer:{name:'Healer',icon:'serum',tool:4,hp:.9,dmg:.6,hint:'Heals anyone nearby who is hurt.'},
 builder:{name:'Builder',icon:'hammer',tool:7,hp:1.1,dmg:.9,hint:'Repairs damaged walls and buildings.'},
 scout:{name:'Scout',icon:'bow',tool:6,hp:.85,dmg:1.05,ranged:true,hint:'Shoots from a distance and finds extra parts.'},
 gatherer:{name:'Gatherer',icon:'axe',tool:0,hp:1,dmg:.8,hint:'Collects supplies almost twice as fast.'}
}
// Specialists bring their own trade. The first companion can take any role.
const callings=[null,'healer','scout','fighter','healer','scout','gatherer','builder']
const orders={follow:'Follow me',guard:'Guard the town',gather:'Gather supplies',home:'Rest at home'}
const maxLevel=10
const crewCap=g=>g.base.built?1+Number(g.base.lvl>=1)+Number(g.base.lvl>=2)+Math.min(2,g.village.rank):1
const crewHP=c=>Math.round((58+13*c.lvl)*roles[c.role].hp*(1+.12*c.armor))
const crewHit=c=>Math.round((9+2.6*c.lvl)*roles[c.role].dmg*(1+.24*c.weapon))
const bagSize=c=>24+8*c.lvl+(c.role==='gatherer'?16:0)
const bagLoad=c=>c.bag.reduce((s,n)=>s+(n||0),0)
// Weapon and armor steps for a companion: cost by the rank being made.
const crewGear=[null,[10,6,6],[14,8,10,0,1,1],[20,12,8,0,2,2,0,0,0,0,0,0,0,4,2],[24,16,12,0,3,4,1,0,0,0,0,0,0,8,4]]
function enlist(g,who,role){
 const c={cid:(g.crewId=(g.crewId||0)+1),who,name:names[who],role,lvl:1,xp:0,hp:1,max:1,weapon:0,armor:0,order:'home',with:0,x:g.base.x,y:g.base.y+40,z:0,bag:[],step:0,cd:0,swing:0,attack:0,hurt:0,down:0,vx:0,vy:1,moving:false}
 if(who)c.id=who;else{c.avatar=1-(g.p[0].avatar||0);c.outfit='forest'}
 c.max=c.hp=crewHP(c);g.crew.push(c);return c
}
const away=c=>c.order!=='home'
const active=g=>g.crew?g.crew.filter(c=>away(c)&&!(c.down>0)):[]
const member=(g,who)=>g.crew?.find(c=>c.who===who)

/* ---- Townsfolk ---- */
const first=['Ada','Bo','Cleo','Dov','Elm','Fern','Gus','Hana','Ivo','June','Kit','Lark','Milo','Nell','Otis','Poppy','Quill','Ruth','Sol','Tess','Uma','Vic','Willa','Xan','Yara','Zeke']
const looks=['harbor','meadow','forest','rose','classic','ember']
// Open positions by building. Each worker adds half again to what it makes.
const slots={4:2,10:1,11:1,14:1,17:1,23:1,24:1,25:2,26:2,34:1,36:1,43:1,44:1,22:1,33:1,65:1,66:1,67:1,68:1}
const trade={4:'Sawyer',10:'Stoker',11:'Farmer',14:'Quarrier',17:'Tinkerer',23:'Trader',24:'Miller',25:'Gardener',26:'Fisher',34:'Smelter',36:'Guard',43:'Baker',44:'Innkeeper',22:'Clerk',33:'Storekeeper',65:'Smith',66:'Librarian',67:'Lightkeeper',68:'Poultry keeper'}
const workers=(g,b)=>g.folk?g.folk.filter(f=>f.job===b.id).length:0
const mood=g=>(g.happy??60)>=75?1.25:(g.happy??60)<40?.7:1
const boost=(g,b)=>1+.5*workers(g,b)*mood(g)
function syncFolk(g,people){
 if(!g.folk)g.folk=[]
 const f=g.folk
 while(f.length>people){const i=f.findLastIndex(q=>!q.job);f.splice(i<0?f.length-1:i,1)}
 while(f.length<people){const id=g.folkId=(g.folkId||0)+1;f.push({id,name:first[(id*7)%26],avatar:id%2,outfit:looks[id*5%6],job:0})}
 const used={}
 for(const q of f)if(q.job){
  const b=g.walls.find(b=>b.id===q.job&&b.hp>0);used[q.job]=(used[q.job]||0)+1
  if(!b||!slots[b.s]||used[q.job]>slots[b.s])q.job=0
 }
}
// Fill open positions: guards first, then food, then everything else.
function autoJobs(g){
 const order=[36,11,26,25,43,4,24,34,14,44,23,17,68,65,33,66,67,22]
 for(const s of order)for(const b of g.walls)if(b.s===s&&b.hp>0)while(workers(g,b)<slots[s]){const f=g.folk.find(f=>!f.job);if(!f)return;f.job=b.id}
}
// Six needs, each from 0 to 1. The town's mood drifts toward their average.
function needs(g){
 const n=Math.max(1,g.folk?.length||0),c=s=>g.walls.filter(b=>b.s===s&&b.hp>0),on=s=>c(s).filter(b=>workers(g,b)).length
 const decor=new Set(g.walls.filter(b=>(b.s>=27&&b.s<=32||b.s>=45&&b.s<=64)&&b.hp>0).map(b=>b.s)).size
 const walls=c(1).length,arms=c(3).length*2+c(7).length*2+c(35).length*3+on(36)*3+c(39).length*3+c(40).length*2
 const jobs=g.folk?.filter(f=>f.job).length||0
 return [
  ['Food',clamp((g.r[3]||0)/(n*1.5),0,1),'Keep berries in store. Staff farms and a bakery.','berry',1.3],
  ['Water',clamp((c(42).length*10+c(27).length*6+c(13).length*3)/n,0,1),'A well serves ten people, a fountain six.','water',1],
  ['Safety',clamp((arms*1.5+walls*.18)/n,0,1),'Build walls, towers and staffed guard posts.','f_stone',1.2],
  ['Warmth',clamp((c(15).length*8+c(10).length*8+c(44).length*6)/n,0,1),'Fire pits, a powerhouse and the tavern keep people warm.','fire',.8],
  ['Beauty',clamp(decor/Math.min(8,2+n/3),0,1),'Place different kinds of decoration.','gear31',.8],
  ['Work',clamp(jobs/(n*.7),0,1),'Give people jobs. Seven in ten is plenty.','hammer',.9]
 ].map(([name,value,hint,icon,weight])=>({name,value,hint,icon,weight}))
}
function wish(g){
 const a=needs(g);let s=0,w=0
 for(const n of a){s+=n.value*n.weight;w+=n.weight}
 return Math.round(100*s/w*.92+(g.walls.some(b=>b.s===44&&b.hp>0&&workers(g,b))?8:0))
}

/* ---- The long road ---- */
const count=(g,s,plus=0)=>g.walls.filter(b=>b.s===s&&b.hp>0&&(b.tier||Number(!!b.plus))>=plus).length
const duty=(g,j)=>Number(g.walls.some(b=>b.resident===j&&b.hp>0))
// What each home needs besides materials, in order. [label, have, need]
const roads=[
 g=>[['Craft an axe and a pickaxe',Number(g.kit[0]>0)+Number(g.kit[1]>0),2],['Place a bed and a chest',['022','100'].filter(k=>g.home.placed.some(a=>a.key===k||k==='100'&&a.key==='035')).length,2],['Survive a night',g.day-1,1],['Build a workbench',Math.max(count(g,9),Number(g.home.placed.some(a=>a.key==='020'))),1]],
 g=>[['Build a sawmill',count(g,4),1],['Lumberjack on duty',duty(g,6),1],['Build a storehouse',count(g,33),1],['Bring the lost survivor home',Number(g.companion.recruited),1]],
 g=>[['Become a Village',g.village.rank,1],['Build a smelter',count(g,34),1],['House townsfolk',g.town.people,4],['Clear a dungeon cache',g.feats.caches||0,1],['Build a stone winch',count(g,14),1]],
 g=>[['Become a Town',g.village.rank,2],['Great storehouse',count(g,33,1),1],['Scientist on duty',duty(g,4),1],['House townsfolk',g.town.people,10],['Town happiness',Math.round(g.happy),50],['Defeat a siege boss',Object.keys(g.feats.bosses||{}).length,1]],
 g=>[['Become a Fortified City',g.village.rank,3],['Two great storehouses',count(g,33,1),2],['House townsfolk',g.town.people,18],['Town happiness',Math.round(g.happy),65],['Boss relics from the deep',Number(!!g.relics[12])+Number(!!g.relics[13]),2],['Defeat two siege bosses',Object.keys(g.feats.bosses||{}).length,2]]
]
const homeRoad=g=>g.base.built&&roads[g.base.lvl]?roads[g.base.lvl](g).map(([label,have,need])=>({label,have:Math.min(have,need),need,done:have>=need})):[]
const homeReady=g=>homeRoad(g).every(t=>t.done)
// Special weapons. Steps open one after another. A step with `give` takes
// materials, `goods` takes local finds by their index in Town.goods.
const sagas=[
 {id:'ember',tool:8,name:'Emberfang',line:'A blade that never cooled.',power:'Sets enemies on fire',color:'#ff9340',steps:[
  ['Forge an Epic sword',g=>g.kit[3]>=3],['Win the Ember core in the mine',g=>!!g.relics[13]],['Raise a blast furnace',g=>count(g,34,1)>0],
  ['Feed the forge',null,{give:[0,0,0,0,0,0,2,0,0,30,0,0,0,12]}],['Defeat a siege boss',g=>Object.keys(g.feats.bosses||{}).length>0]]},
 {id:'storm',tool:9,name:'Stormcaller',line:'The string hums before the rain.',power:'Lightning jumps between enemies',color:'#7fd8ff',steps:[
  ['Craft an Epic bow',g=>g.kit[6]>=3],['Build a tempest coil',g=>count(g,18,1)>0],['Earn 4 hearts with the Scientist',g=>hearts(g,4)>=4],
  ['Wind the coil',null,{give:[20,0,0,0,6,0,3,0,0,0,0,0,0,0,6],goods:[[4,4]]}],['Defeat 250 enemies',g=>g.kills>=250]]},
 {id:'root',tool:10,name:'Rootbreaker',line:'Grown, not made.',power:'Shakes the ground around you',color:'#a6e06a',steps:[
  ['Craft an Epic war hammer',g=>g.kit[7]>=3],['Win the Root charm in the crypt',g=>!!g.relics[12]],['Earn 4 hearts with the Lumberjack',g=>hearts(g,6)>=4],
  ['Bind the roots',null,{give:[80,0,0,0,0,6,2,0,0,0,0,20],goods:[[3,4],[0,6]]}],['Defeat the Thorn King in a siege',g=>!!g.feats.bosses?.thorn]]},
 {id:'frost',tool:11,name:'Frostpike',line:'Cold enough to stop a river.',power:'Freezes enemies to a crawl',color:'#bff0ff',steps:[
  ['Craft an Epic spear',g=>g.kit[5]>=3],['Raise a glacier beacon',g=>count(g,5,1)>0],['Earn 4 hearts with the Hunter',g=>hearts(g,5)>=4],
  ['Set the crystal',null,{give:[0,0,0,0,0,4,2,0,0,0,0,0,0,10],goods:[[4,6]]}],['Survive a Frost Moon',g=>(g.feats.frost||0)>0]]}
]
const awaken=[null,[0,0,0,0,4,4,2,0,0,0,0,0,0,10,4],[0,0,0,0,8,8,4,0,0,0,0,0,0,20,8]]
function sagaState(g,id){
 const s=sagas.find(q=>q.id===id);let at=g.saga?.[id]||0
 return {s,at,done:at>=s.steps.length,rank:g.kit[s.tool]||0}
}
// Steps that only watch the world tick themselves off, strictly in order.
function watch(g,tell){
 for(const s of sagas){
  let at=g.saga[s.id]||0
  while(at<s.steps.length&&s.steps[at][1]&&s.steps[at][1](g)){at++;g.saga[s.id]=at;if(at>1||g.kit[s.tool-0]!=null)tell(s.name+' · '+(at<s.steps.length?'Step '+at+' complete':'Ready to forge'))}
 }
 for(const q of goals)if(!g.goals[q.id]&&q.done(g)){g.goals[q.id]=g.day;tell(q.name+' · New outfit in the wardrobe')}
}
const goals=[
 {id:'delver',name:'Into the deep',hint:'Win a relic from a dungeon boss',done:g=>!!(g.relics[12]||g.relics[13])},
 {id:'neighbor',name:'Good neighbor',hint:'Reach 3 hearts with anyone',done:g=>people.some((_,j)=>hearts(g,j)>=3)},
 {id:'survivor',name:'Ten sunrises',hint:'Reach day 10',done:g=>g.day>=10},
 {id:'mayor',name:'A real town',hint:'House 12 townsfolk',done:g=>g.town.people>=12},
 {id:'kingslayer',name:'Kingslayer',hint:'Defeat a siege boss',done:g=>Object.keys(g.feats.bosses||{}).length>0},
 {id:'warden',name:'Under the sun',hint:'Raise the Sun Citadel',done:g=>g.base.built&&g.base.lvl>=5}
]

/* ---- Saves ---- */
const int=(v,lo,hi,d=lo)=>Number.isInteger(v)?clamp(v,lo,hi):d
function seed(g){
 g.crew=(Array.isArray(g.crew)?g.crew:[]).filter(c=>c&&names[c.who]&&roles[c.role]).map(c=>({...c,lvl:int(c.lvl,1,maxLevel),weapon:int(c.weapon,0,4),armor:int(c.armor,0,4),order:orders[c.order]?c.order:'home',bag:Array.isArray(c.bag)?c.bag:[],moving:false,swing:0,attack:0}))
 g.trust=people.map((_,j)=>clamp(+g.trust?.[j]||0,0,100))
 g.gifts=people.map((_,j)=>+g.gifts?.[j]||0)
 g.saga={...g.saga};g.goals={...g.goals};g.feats={...g.feats};g.feats.bosses={...g.feats.bosses}
 g.suit=[0,1,2].map(i=>int(g.suit?.[i],0,5))
 g.happy=Number.isFinite(g.happy)?clamp(g.happy,0,100):60
 // A companion who already lives at home joins the crew.
 if(g.companion.recruited&&!member(g,0))enlist(g,0,'fighter')
 return g
}
return {kinds,bosses,bossNight,bossOf,sideName,planRaid,raidKnown,raidText,pickKind,people,names,loves,hearts,heartPerks,addTrust,
 roles,callings,orders,maxLevel,crewCap,crewHP,crewHit,bagSize,bagLoad,crewGear,enlist,away,active,member,
 slots,trade,workers,mood,boost,syncFolk,autoJobs,needs,wish,count,homeRoad,homeReady,sagas,awaken,sagaState,watch,goals,seed}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=Realm
