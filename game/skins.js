/* Outfits recolor any character model. To add one, copy a line and change its
   colors. Leave a color out to keep the original. `need` is a goal from
   game/journey.js, or empty for an outfit that is free from the start.

   To add a new Survivor, add its pictures to art/pixel/heroes and a line in
   bake/figures.py, then run:  python3 bake/figures.py
   and  npm run build. It appears in the wardrobe by itself. */
const Skins=(()=>{
const outfits=[
 {id:'classic',name:'Classic'},
 {id:'forest',name:'Forester',shirt:'#5d8a44',pants:'#6b4a32',pack:'#a86a34'},
 {id:'harbor',name:'Harbor',shirt:'#e9ddc4',pants:'#3d6f9e',pack:'#c44d3b',boots:'#4a3a44'},
 {id:'ember',name:'Ember',shirt:'#c8472f',pants:'#45353d',pack:'#e29a3b',hair:'#8a3a1e'},
 {id:'frost',name:'Frostpine',shirt:'#8fd0e8',pants:'#4c5f8f',pack:'#e8f3fa',hair:'#d9dfe8',need:'delver'},
 {id:'meadow',name:'Meadow',shirt:'#f0c04a',pants:'#5e8a5a',pack:'#d8763d',hair:'#d8a24a',need:'neighbor'},
 {id:'night',name:'Night Watch',shirt:'#40425e',pants:'#2f2c3c',pack:'#6d5a9a',hair:'#2c2634',need:'survivor'},
 {id:'rose',name:'Blossom',shirt:'#e58aa8',pants:'#7a5a86',pack:'#f3d7a4',hair:'#9a4a5e',need:'mayor'},
 {id:'thorn',name:'Thornbane',shirt:'#6f9a3a',pants:'#4c3a5e',pack:'#a565d8',hair:'#4f7a34',need:'kingslayer'},
 {id:'sun',name:'Sun Warden',shirt:'#f2b23c',pants:'#8e3f34',pack:'#3f9aa0',boots:'#e0c27a',need:'warden'}
]
const find=id=>outfits.find(o=>o.id===id)||outfits[0]
return {outfits,find}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=Skins
