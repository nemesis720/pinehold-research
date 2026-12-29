"""Cut the foot of the sentry turret out of its painting. The gun on top is drawn
in code (turretHead in game/view.js) so it can point anywhere."""
import json
from pathlib import Path
from PIL import Image
M=Path(__file__).resolve().parent.parent/'game/media'
src=Image.open(M/'p055.webp').convert('RGBA');n=src.width;i=src.crop((0,0,n,n));px=i.load();k=768/n
for y in range(n):
    for x in range(n):
        X,Y=x*k,y*k
        ring=((X-335)/108)**2+((Y-418)/42)**2<=1
        keep=ring or Y>=418 and (Y>434+(228-X)*.6 if X<228 else Y>438+(X-445)*.5 if X>445 else True)
        if not keep:px[x,y]=(0,0,0,0)
        elif ((X-335)/84)**2+((Y-410)/30)**2<=1:px[x,y]=(58,42,46,255)
out=Image.new('RGBA',(n,4*n))
for t in range(4):out.paste(i,(0,t*n))
out.save(M/'pturretbase.webp',quality=94,method=6)
T=json.loads((M/'town.json').read_text());P=json.loads((M/'props.json').read_text())
sc=P['055']['turns'][0][2]
T['turretbase']={'w':n,'dim':[.7,.5,.7],'length':23.8,'turns':[[328/768,.79,sc]]*4}
(M/'town.json').write_text(json.dumps(T,separators=(',',':')))
