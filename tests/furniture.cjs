'use strict'
const P=require('./stocked.cjs'),F=P.cabin,assert=require('node:assert/strict')
const models={...require('../game/media/props.json'),...require('../game/media/architecture.json')}
const g=P.start(),p=g.p[0],send=(cmd,i=0)=>P.command(g,i,{k:'furnish',op:'place',id:0,rev:g.home.rev,...cmd})
const copy=o=>JSON.parse(JSON.stringify(o))
const find=id=>g.home.placed.find(a=>a.id===id)
send({key:'021',c:8,r:7,t:1});assert.equal(g.home.rev,0)
P.command(g,0,{k:'restore'})
assert.equal(p.z,1)
const legacy=copy(g);delete legacy.home;legacy.p[0].x=-84;legacy.p[0].y=-31
P.migrate(legacy)
assert.deepEqual(legacy.home,F.seed())
assert(!F.solid(legacy,legacy.p[0].x,legacy.p[0].y))
assert.equal(Object.keys(F.catalog).length,122)
assert.equal(g.home.placed.length,18)
// New homes are empty. Old saves lose the furniture the game had placed, unless it was moved.
const bare=require('../game/core');assert.equal(bare.start().home.placed.length,0);assert.equal(F.missing(bare.start())[1],'bed')
const old=copy(g);old.v=5;old.home.placed[1].c=8;old.home.placed.push({key:'021',c:4,r:4,t:3,id:19});bare.migrate(old);assert.deepEqual(old.home.placed.map(a=>a.id),[2,19]);assert.equal(old.v,7)
// A new camp can craft every basic from loose wood and stone alone.
const n=bare.start();n.p[0].avatar=0;n.r=n.r.map((_,i)=>i<2?60:0);const go=(k,c={})=>bare.command(n,0,{k,...c})
go('select',{s:12});go('build',{x:0,y:0});Object.assign(n.p[0],bare.doorway(n.base,6));go('action',{cmd:'enter1'});assert.equal(n.p[0].z,1)
for(const [key,c,r,use] of [['022',2,1,'rest'],['100',9,1,'store'],['020',11,1,'bench'],['025',0,5,'tank']]){assert.equal(F.missing(n)[0],key);go('furnish',{op:'place',id:0,key,c,r,t:F.catalog[key].turn,rev:n.home.rev});assert.equal(n.home.placed.at(-1)?.key,key,n.ev.at(-1)?.a);const b=F.box(n.home.placed.at(-1));Object.assign(n.p[0],{x:b.x,y:b.y+b.h*12+9});assert.equal(bare.usePrompt(n,n.p[0])?.cmd,use)}
assert.equal(F.missing(n),undefined)
P.start()
for(let a of g.home.placed)assert.equal(F.issue(g,a),'',a.key)
for(let d of Object.values(F.catalog)){
 assert.equal(models[d.key].turns.length,4)
 for(let t=0;t<4;t++){
  let a={c:1,r:1,key:d.key,t},b=F.box(a),n=0
  assert.deepEqual([b.w,b.h],t%2?[d.h,d.w]:[d.w,d.h])
  F.tiles(b,(c,r)=>{n++;assert(F.inside(b,c,r))});assert.equal(n,d.w*d.h)
  if(d.layer!=='wall')assert.deepEqual([b.x,b.y],[F.left+24+12*b.w,F.top+24+12*b.h])
 }
}
let bed=find(2),bank=g.r.slice()
assert(F.solid(g,-84,-31))
assert(!F.solid(g,-84,17)) // rug
let blocked=[
 {...bed,c:12},{...bed,r:3.25},{...bed,t:4},{...bed,c:-1},{...bed,c:0,r:1},
 {...bed,c:5,r:5},{...bed,c:8,r:5,rev:-1},{...bed,c:8,r:5,key:'021'},
 {key:'011',c:12,r:6,t:0,stock:true},{key:'015',c:6,r:3,t:2},
 {key:'012',c:2,r:0,t:0},{key:'053',c:12,r:6,t:0}]
for(let q of blocked){send(q);assert.equal(g.home.rev,0)}
assert.deepEqual(bank,g.r)
send({...bed,c:8,r:5,t:1})
assert.equal(g.home.rev,1);assert.deepEqual(bank,g.r)
assert(!F.solid(g,-84,-31));assert(F.solid(g,72,53))
assert.equal(F.issue(g,{key:'021',t:0,c:10,r:6}),'Occupied by oak bed')
p.x=72;p.y=21;p.hp=42
assert.equal(P.usePrompt(g,p)?.cmd,'rest')
P.command(g,0,{k:'action',cmd:'rest'});assert.equal(p.hp,92)
bank=g.r.slice()
send({...bed,op:'store'})
assert.equal(g.home.stored['022'],1);assert(!find(2));assert(!F.solid(g,72,53))
assert.notEqual(P.usePrompt(g,p)?.cmd,'rest')
let stock=copy(g);P.migrate(stock);assert.deepEqual(stock.home,g.home)
send({key:'022',stock:true,c:2,r:1,t:2})
assert.equal(g.home.stored['022'],0);assert.deepEqual(bank,g.r)
assert.equal(g.home.placed.at(-1).t,0)
P.team(g,2);let other=g.p[1];Object.assign(other,{z:1,x:120,y:65})
let rev=g.home.rev
send({key:'021',t:3,c:11,r:6});assert.equal(g.home.rev,rev)
send({key:'021',t:3,c:12,r:6},1);assert.equal(g.home.rev,rev+1)
send({key:'021',t:3,c:12,r:7,rev})
assert.equal(g.r[0],bank[0]-2);assert.equal(g.home.rev,rev+1)
assert.deepEqual(P.migrate(copy(g)).home,g.home)
let wall={...find(15),c:0,r:6,t:2};send(wall)
assert.deepEqual(find(15),wall)
assert.equal(F.box(wall).h,2)
console.log('OK  52 designs, two visible faces, tile alignment, room access, crafting, moved bed, storage, migration and concurrent edits.')
