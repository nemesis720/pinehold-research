/* Key and mouse binds for the computer. Every action holds up to two binds. To
   add one, append a line to `list`: id, name, group and its default binds. */
const Keys=(()=>{
const groups=['Move','Fight and use','Build','Menus']
const list=[
 ['up','Walk up',0,'KeyW','ArrowUp'],['down','Walk down',0,'KeyS','ArrowDown'],['left','Walk left',0,'KeyA','ArrowLeft'],['right','Walk right',0,'KeyD','ArrowRight'],
 ['dash','Dash',0,'ShiftLeft','Mouse2'],['halt','Stop walking',0,'KeyX',''],
 ['attack','Swing or shoot',1,'Mouse0','Space'],['use','Use, talk or gather',1,'KeyE','KeyG'],['eat','Eat',1,'KeyF',''],['cycle','Next weapon or fence',1,'KeyQ',''],['tools','Equipment',1,'KeyT','Digit1'],
 ['build','Build or furnish',2,'KeyB',''],['fence','Fences',2,'Digit2',''],['trap','Spike trap',2,'Digit3',''],['tower','Watchtower',2,'Digit4',''],['mill','Sawmill',2,'Digit5',''],['frost','Frost beacon',2,'Digit6',''],['manage','Manage buildings',2,'Digit7',''],['rotate','Rotate building',2,'KeyR',''],['undo','Undo last build',2,'KeyZ',''],
 ['map','Map',3,'KeyM',''],['home','Shelter',3,'KeyU',''],['stores','Supplies',3,'KeyI',''],['pack','Survival',3,'KeyV',''],['skills','Skills',3,'KeyK',''],['village','Village',3,'KeyJ',''],['journey','Journey',3,'KeyO',''],['guide','Field guide',3,'KeyH',''],['coop','Co-op',3,'KeyC',''],['zoom','Zoom',3,'KeyL',''],['pause','Pause',3,'KeyP','']
].map(([id,name,group,a,b])=>({id,name,group,binds:[a,b]}))
const locked=new Set(['Escape','Tab','ControlLeft','ControlRight','AltLeft','AltRight','MetaLeft','MetaRight','ContextMenu','F5','F11','F12'])
let binds={}
const known=c=>typeof c==='string'&&(c===''||/^(Key[A-Z]|Digit\d|Numpad\w+|Arrow\w+|Mouse[0-4]|F\d+|[A-Z][A-Za-z]+)$/.test(c)&&!locked.has(c))
function reset(){binds={};for(const a of list)binds[a.id]=a.binds.slice()}
reset()
try{const saved=JSON.parse(localStorage.getItem('pinehold.keys')||'{}');for(const a of list){const b=saved[a.id];if(Array.isArray(b)&&b.length===2&&b.every(known))binds[a.id]=b}}catch{}
const save=()=>{try{localStorage.setItem('pinehold.keys',JSON.stringify(binds))}catch{}}
const of=code=>list.find(a=>binds[a.id].includes(code))?.id
// Give a key to an action. Returns the action that lost it, if any.
function set(id,slot,code){
 if(!binds[id]||!known(code))return null
 let lost=null
 if(code)for(const a of list)for(const i of [0,1])if(binds[a.id][i]===code&&(a.id!==id||i!==slot)){binds[a.id][i]='';if(a.id!==id)lost=a}
 binds[id][slot]=code;save();return lost
}
const nice={ShiftLeft:'Left Shift',ShiftRight:'Right Shift',ControlLeft:'Left Ctrl',ControlRight:'Right Ctrl',AltLeft:'Left Alt',AltRight:'Right Alt',Mouse0:'Left click',Mouse1:'Wheel click',Mouse2:'Right click',Mouse3:'Mouse back',Mouse4:'Mouse forward',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',CapsLock:'Caps Lock'}
const label=code=>!code?'':nice[code]||code.replace(/^(Key|Digit)/,'').replace(/^Numpad/,'Num ')
const name=id=>label(binds[id].find(Boolean))||'unset'
const moves=()=>{const k=['up','left','down','right'].map(id=>label(binds[id][0]||binds[id][1])||'?');return k.every(s=>s.length===1)?k.join(''):k.join(' ')}
const held=(id,keys,solo=true)=>binds[id].some(c=>c&&keys.has(c)&&(solo||!/^Arrow|^(Enter|ShiftRight|Slash|KeyN|KeyY|Comma|Period)$/.test(c)))
return {list,groups,of,set,reset(){reset();save()},label,name,moves,held,locked,binds:id=>binds[id]}
})()
