const fs=require('node:fs'),path=require('node:path')
const folder=path.resolve(__dirname,'../game'),dir=path.join(folder,'media');
const defenses=JSON.parse(fs.readFileSync(path.join(dir,'defenses.json')));
const props=JSON.parse(fs.readFileSync(path.join(dir,'props.json')));
Object.assign(props,JSON.parse(fs.readFileSync(path.join(dir,"architecture.json"))));
Object.assign(props,JSON.parse(fs.readFileSync(path.join(dir,'town.json'))));
const frames=JSON.parse(fs.readFileSync(path.join(dir,'frames.json')));
const skins={}
for(const f of fs.readdirSync(dir))if(/^skin-.*\.json$/.test(f))skins[f.slice(5,-5)]=JSON.parse(fs.readFileSync(path.join(dir,f)))
// The first Survivors come first, then any models added later.
const order=Object.fromEntries(['m','f',...Object.keys(skins).filter(k=>k!=='m'&&k!=='f')].map(k=>[k,skins[k]]))
const unused=new Set(['forest.webp','upgrades.webp','landmarks.webp','cards.webp','banner.webp'])
let images={}
for(const f of fs.readdirSync(dir))if(f.endsWith('.webp')&&!unused.has(f))images[f.slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync(path.join(dir,f)).toString('base64');
fs.writeFileSync(path.join(folder,'sheets.js'),'const Palette='+fs.readFileSync(path.join(dir,'palette.json'),'utf8')+';\nconst SkinSheets='+JSON.stringify(order)+';\nconst DefenseAtlas='+JSON.stringify(defenses)+';\nconst Models='+JSON.stringify(props)+';\nconst Frames='+JSON.stringify(frames)+';\nconst Media='+JSON.stringify(images)+';\n');
