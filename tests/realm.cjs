// Raids, companions, trust, townsfolk, special weapons, tiers and the road to each home.
'use strict'
const P=require('../game/core.js'),Rm=P.realm,assert=require('node:assert/strict'),{R}=P
let g,p
const cmd=(k,c={},i=0)=>P.command(g,i,{k,...c}),step=(n,inp=[{}])=>{while(n--)P.tick(g,inp,1/60)}
const copy=o=>JSON.parse(JSON.stringify(o)),tip=()=>g.ev.filter(e=>e.k==='tip').at(-1)?.a
const dawn=()=>{g.night=true;g.q=0;g.enemies=[];g.bossDue=false;step(1)}
const fresh=(seed=6712)=>{g=P.start(seed);p=g.p[0];cmd('avatar',{avatar:0});g.r=g.r.map(()=>5000);cmd('select',{s:12});cmd('build',{x:0,y:0});assert(g.base.built,tip())}
const clear=()=>{for(const n of P.land.list(0,0,420))if(n.k!=='cache')g.taken[n.id]=1}
function put(s){
 for(let r=3;r<14;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)if(Math.max(Math.abs(i),Math.abs(j))===r&&!P.spot(g,i*24,j*24,s)){
  cmd('select',{s});cmd('build',{x:i*24,y:j*24});const b=P.at(g,i*24,j*24);assert(b?.s===s,P.items[s].name+' '+tip());cmd('select',{s:0});return b}
 throw Error('No room for '+P.items[s].name+' '+P.spot(g,96,96,s))
}
/* Every home asks for its steps, in order, and says what is missing. */
fresh();clear()
g.town.land=4
cmd('upgrade',{key:'lvl'});assert.equal(g.base.lvl,0);assert.match(tip(),/first$/)
const meet=[
 ()=>{g.kit[0]=g.kit[1]=1;g.day=2;put(9);g.home.placed.push({key:'022',c:2,r:1,t:0,id:1},{key:'100',c:9,r:1,t:0,id:2})},
 ()=>{const m=put(4);cmd('assign',{role:6,id:m.id,expect:0});put(33);g.companion={recruited:true,day:2}},
 ()=>{g.village.rank=1;put(34);put(14);g.town.people=4;g.feats.caches=1},
 ()=>{g.village.rank=2;const s=g.walls.find(b=>b.s===33);cmd('manage',{id:s.id,mode:'improve'});assert(s.plus,tip());cmd('assign',{role:4,id:g.walls.find(b=>b.s===9).id,expect:0});g.town.people=10;g.feats.bosses.thorn=1},
 ()=>{g.village.rank=3;const s=put(33);cmd('manage',{id:s.id,mode:'improve'});g.town.people=18;g.happy=70;g.relics={12:true,13:true};g.feats.bosses.rat=1}
]
for(const [l,f] of meet.entries()){
 assert(!Rm.homeReady(g));cmd('upgrade',{key:'lvl'});assert.equal(g.base.lvl,l,'too early '+l)
 f();g.r=g.r.map(()=>5000);assert(Rm.homeReady(g),JSON.stringify(Rm.homeRoad(g).filter(t=>!t.done)));cmd('upgrade',{key:'lvl',expect:l});assert.equal(g.base.lvl,l+1,tip())
}
/* All new structures can be placed and taken through every tier, and each costs more. */
let worth=a=>a.reduce((s,n,i)=>s+(n||0)*P.worth[i],0)
for(let s=36;s<P.items.length;s++){
 const b=put(s);let last=worth(P.items[s].cost),n=0
 for(let next;next=P.nextTier(b);n++){assert(next.name&&next.hp>=b.max*.5,s);const before=g.r.slice();g.r=g.r.map(()=>5000);cmd('manage',{id:b.id,mode:'improve',expect:P.tierOf(b)});assert.equal(P.tierOf(b),n+1,P.items[s].name+' '+tip());assert.equal(P.details(b).name,next.name);const c=worth(next.cost);if(n)assert(c>last,next.name);last=c}
 if([36,37,38,39,40].includes(s))assert.equal(n,3)
}
for(const s of [2,3,5,7,18,35])assert.equal(P.elite[s].length,2)
g=P.migrate(copy(g));p=g.p[0];assert(g.walls.some(b=>b.tier===3))
console.log('OK  Five homes with ordered requirements, '+(P.items.length-36)+' new structures and every tier.')

/* Townsfolk: jobs, needs, mood, production and leaving. */
fresh();clear();P.rules.roads=false;for(let i=0;i<3;i++)cmd('upgrade',{key:'lvl'});g.town.land=3
for(let i=0;i<3;i++)put(21)
g.town.people=12;step(70);assert.equal(g.folk.length,12);assert.equal(new Set(g.folk.map(f=>f.id)).size,12)
const farm=put(11),mill=put(4);cmd('job',{id:mill.id,n:1});cmd('job',{id:mill.id,n:1});cmd('job',{id:mill.id,n:1});assert.equal(Rm.workers(g,mill),2)
cmd('job',{id:mill.id,n:-1});assert.equal(Rm.workers(g,mill),1)
g.happy=60;g.r=g.r.map(()=>0);g.r[3]=100;dawn();assert.equal(g.lastYield[0],18,'one sawyer adds half');assert(g.lastYield[R.coin]>=0)
const bad=Rm.wish(g);for(const s of [42,15,15,43,44,36,36,27,28,45,46,47,48,49])put(s in P.items?(g.r=g.r.map(()=>5000),s):s)
cmd('autojobs');assert(g.folk.filter(f=>f.job).length>=6);const good=Rm.wish(g);assert(good>bad+25,[bad,good]);for(let i=0;i<5;i++)dawn();assert(g.happy>60,g.happy)
g.walls=g.walls.filter(b=>b.s===21);P.town.invalidate(g);g.walls=[...g.walls];g.r[3]=0;for(let i=0;i<8;i++){g.r[3]=0;dawn()};assert(g.happy<30,g.happy);assert(g.town.people<12);assert(g.folk.every(f=>!f.job))
console.log('OK  Jobs, limits, production, needs '+bad+' → '+good+' and an unhappy town that shrinks.')

/* Companions: every role does its work, levels, falls, returns and carries. */
fresh(592367);for(let i=0;i<3;i++)cmd('upgrade',{key:'lvl'});g.village.rank=2
Object.assign(p,{...P.companionAt(g),z:0});cmd('invite');assert.equal(g.crew.length,1);const c=g.crew[0]
assert(P.companionAt(g).z===1);Object.assign(p,P.doorway(g.base,20));p.z=0
for(const role of Object.keys(Rm.roles)){cmd('crew',{cid:c.cid,role});assert.equal(c.role,role)}
cmd('crew',{cid:c.cid,order:'gather'});assert(Rm.away(c));let before=g.r.slice(),got=false;g.kit[0]=g.kit[1]=1;g.r=g.r.map(()=>20)
for(let i=0;i<60*60&&!got;i++){g.clock=0;step(1);got=g.ev.some(e=>e.k==='loot'&&e.b==='crew')};assert(got,'gatherer never came home')
cmd('crew',{cid:c.cid,role:'builder'});cmd('crew',{cid:c.cid,order:'follow'});const wall=P.at(g,96,48)||(g.r=g.r.map(()=>5000),clear(),put(9));wall.hp=20
Object.assign(p,{x:wall.x+30,y:wall.y+30});for(let i=0;i<900;i++){g.clock=0;step(1)};assert(wall.hp>60,'builder '+wall.hp)
cmd('crew',{cid:c.cid,role:'healer'});p.hp=30;for(let i=0;i<600;i++){g.clock=0;step(1)};assert(p.hp>=50,'healer '+p.hp)
const foe=(k=0,x=p.x+60,y=p.y)=>{g.enemies.push({z:p.z,x,y,k,hp:60,max:60,cd:9,step:0,hurt:0,id:++g.serial,face:1,slow:1,rush:0});return g.enemies.at(-1)}
for(const role of ['fighter','scout']){cmd('crew',{cid:c.cid,role});Object.assign(p,{x:150,y:150});c.x=p.x-20;c.y=p.y;foe();const k=g.kills;for(let i=0;i<900&&g.kills===k;i++){g.clock=0;p.hp=100;step(1)};assert(g.kills>k,role+' never won '+JSON.stringify([c,g.enemies.slice(0,2),{x:p.x,y:p.y,z:p.z},g.base.x,g.base.y]))}
assert(c.xp>0||c.lvl>1);const hp=c.max;for(const gear of ['armor','weapon']){g.r=g.r.map(()=>500);cmd('crew',{cid:c.cid,gear,expect:0});assert.equal(c[gear],1)};assert(c.max>hp)
Object.assign(p,P.doorway(g.base,6));c.x=p.x+20;c.y=p.y;cmd('action',{cmd:'enter1'});assert.equal(p.z,1,tip());assert.equal(c.z,1);step(60)
Object.assign(p,{x:0,y:88});p.y=P.cabin.exit(g).y;cmd('action',{cmd:'leave'});assert.equal(p.z,0);step(5);assert.equal(c.z,0)
c.hp=1;c.hurt=0;for(let i=0;i<30&&!(c.down>0);i++){const e=foe(0,c.x+8,c.y);e.cd=0;step(20)};assert(c.down>0);g.enemies=[];for(let i=0;i<1800;i++){g.clock=0;step(1)};assert(!(c.down>0)&&c.hp>0)
g=P.migrate(copy(g));p=g.p[0];assert.equal(g.crew.length,1);assert.equal(g.crew[0].weapon,1)
/* Trust: daily limits, gifts, better trades and joining. */
g.r=g.r.map(()=>5000);clear();const med=put(8);cmd('assign',{role:1,id:med.id,expect:0});Object.assign(p,{x:med.x+20,y:med.y+20,z:0})
g.town.stock[1]=9;cmd('enlist',{role:1});assert.equal(g.crew.length,1);const t0=g.trust[1];cmd('greet',{role:1,id:med.id});cmd('greet',{role:1,id:med.id});assert.equal(g.trust[1],t0+5)
cmd('gift',{role:1,good:1});cmd('gift',{role:1,good:1});assert.equal(g.trust[1],t0+19);assert.equal(g.town.stock[1],8)
const plain=P.tradeYield(g,1)[8];g.trust[1]=62;assert(P.tradeYield(g,1)[8]>plain);cmd('enlist',{role:1});assert.equal(g.crew.length,2,tip());assert.equal(g.crew[1].role,'healer')
assert(!P.residents(g).some(r=>r.id===1&&r.building));cmd('crew',{cid:g.crew[1].cid,order:'home'});assert(P.insiders(g,P.inner.zOf(med)).some(r=>r.id===1))
console.log('OK  Companions gather, build, heal, fight, level, travel and recover. Trust, gifts and recruiting.')

/* Special weapons open strictly in order. */
fresh();for(const s of Rm.sagas){assert(!P.unlocked(g,s.tool));cmd('forge',{tool:s.tool,expect:0});assert(!g.kit[s.tool])}
g.kills=999;g.goals={};step(70);assert.equal(g.saga.storm||0,0,'later steps cannot count early')
g.kit=g.kit.map((v,k)=>k<8&&k!==4?5:v);g.relics={12:true,13:true};g.trust=g.trust.map(()=>100);g.feats={bosses:{thorn:1},frost:2};g.walls.push(...[5,18,34].map((s,i)=>({id:900+i,s,x:900+i*99,y:900,hp:50,max:50,plus:true,cd:0,hit:0,angle:0,paid:[]})))
step(140);for(const s of Rm.sagas)assert.equal(g.saga[s.id],3,s.id)
g.town.stock=g.town.stock.map(()=>0);cmd('saga',{id:'storm',expect:3});assert.equal(g.saga.storm,3,'needs local goods')
g.town.stock=g.town.stock.map(()=>50);g.r=g.r.map(()=>5000);for(const s of Rm.sagas)cmd('saga',{id:s.id,expect:g.saga[s.id]});step(140)
for(const s of Rm.sagas){assert(Rm.sagaState(g,s.id).done,s.id+' '+g.saga[s.id]);for(let r=0;r<3;r++){cmd('forge',{tool:s.tool,expect:r});assert.equal(g.kit[s.tool],r+1,tip())}assert(P.strike(g,p,s.tool)>P.strike(g,p,3)*.9)}
for(let i=0;i<3;i++)for(let r=0;r<5;r++){const plan=P.suitPlan(g,i);g.base.lvl=5;put(9);cmd('suit',{suit:i,expect:r});assert.equal(g.suit[i],r+1,tip())}
cmd('outfit',{outfit:'thorn'});assert.equal(p.outfit,'thorn');g.goals={};cmd('outfit',{outfit:'sun'});assert.equal(p.outfit,'thorn')
/* Every weapon hurts, and the special ones leave their mark. */
g.walls=[];g.enemies=[];for(const [k,t] of P.tools.entries()){p.tool=k;p.cd=0;p.x=60;p.y=200;g.enemies=[];g.arrows=[];const a=foe(2,p.x+28,p.y),b=foe(2,p.x+28,p.y+16);a.hp=b.hp=a.max=b.max=900;cmd('attack');for(let i=0;i<20;i++){g.clock=0;step(1)}assert(a.hp<900,t.name);if(t.burn)assert(a.burn>0);if(t.chill)assert(a.chill>0);if(t.chain)assert(b.hp<900)}
console.log('OK  Four ordered quests, three awakenings, armor, outfits and '+P.tools.length+' weapons.')

/* Raids: sides, every kind of enemy, each defense, siege bosses, long wars. */
const seen=new Set();for(const day of [1,4,7,12,20,30]){for(let i=0;i<4000;i++){const k=Rm.pickKind({day},i/4000);seen.add(k);const row={6:4,7:5,8:6,9:8,10:7,11:11}[k];if(row)assert(day>=row)}}
assert.equal(seen.size,11)
fresh();clear();P.rules.roads=false;for(let i=0;i<5;i++)cmd('upgrade',{key:'lvl'});g.town.land=5;g.town.people=0
for(const [s,k] of [[36,0],[37,2],[38,0],[39,2],[40,2],[3,0],[35,2]]){
 g.walls=[];P.town.invalidate(g);g.r=g.r.map(()=>5000);const b=put(s);cmd('manage',{id:b.id,mode:'improve'})
 if(s===36){g.folk=[{id:1,name:'Ada',avatar:0,job:b.id}];g.town.people=1}
 g.enemies=[];g.arrows=[];p.x=b.x;p.y=b.y+400;g.base.lvl=3;const d=s===39?120:s===37||s===38?0:40,e=foe(k,b.x+d,b.y);e.z=0;e.hp=e.max=900;for(let i=0;i<150;i++){g.clock=0;g.look=g.time+9;g.base.cd=9;step(1)}assert(e.hp<900,P.items[s].name)
}
for(const day of [5,10,15,20]){
 fresh(777);clear();for(let i=0;i<3;i++)cmd('upgrade',{key:'lvl'});g.day=day;g.clock=P.DAY-20;step(2);assert.equal(g.raid.day,day);assert(g.ev.some(e=>e.k==='tip'&&/tonight/.test(e.a)))
 cmd('skip');for(let i=0;i<60*8;i++)step(1);const b=g.enemies.find(e=>e.siege);assert(b,'boss '+day);assert.equal(b.siege,Rm.bossOf(day).id)
 for(const e of g.enemies)if(!e.siege&&!g.raid.dirs.some(a=>Math.cos(a-Math.atan2(e.y+17-g.base.y,e.x-g.base.x))>.2)&&P.d2(e,g.base)>200)throw Error('Wrong side')
 b.hp=1;b.x=p.x+20;b.y=p.y;p.z=0;p.cd=0;p.hurt=0;for(let i=0;i<200&&b.hp>0;i++){p.hp=100;p.dead=0;b.x=p.x+20;b.y=p.y;p.cd=0;cmd('attack');step(1)}assert(g.feats.bosses[b.siege]===1)
}
/* Twenty nights with an undefended player never stall or produce bad numbers. */
for(const seed of [5,6712]){
 fresh(seed);clear();for(let i=0;i<5;i++)cmd('upgrade',{key:'lvl'});g.r=g.r.map(()=>9000);g.town.land=5
 for(const s of [3,3,3,3,7,10,35,35,36,39,39,40,40,18,37,38,42,21,21,15])put(s);for(const b of g.walls)while(P.nextTier(b)){g.r=g.r.map(()=>9000);const t=P.tierOf(b);cmd('manage',{id:b.id,mode:'improve'});if(P.tierOf(b)===t)break}
 g.town.people=8;step(70);cmd('autojobs');Rm.enlist(g,0,'fighter');Rm.enlist(g,3,'fighter');for(const c of g.crew)Object.assign(c,{order:'guard',lvl:8})
 g.companion={recruited:true,day:1};let ticks=0
 while(g.day<16&&!g.over&&ticks++<60*150*18){if(!g.night&&g.clock>2)cmd('skip');for(const q of g.p){q.hp=100;q.dead=0;q.hunger=q.thirst=q.heat=90;q.infection=0}if(ticks%600===0)for(const b of [g.base,...g.walls])b.hp=b.max;P.tick(g,[{}],1/30)}
 assert(g.day>=16,'stalled on day '+g.day+' with '+g.enemies.length+' left '+JSON.stringify(g.enemies.slice(0,3)))
 const walk=o=>{for(const [k,v] of Object.entries(o)){if(typeof v==='number')assert(Number.isFinite(v),k);else if(v&&typeof v==='object')walk(v)}};walk({...g,ev:[]})
}
console.log('OK  '+seen.size+' enemies, seven defenses, four siege bosses and two 15-night wars.')
