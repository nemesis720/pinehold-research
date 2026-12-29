"""Reference pictures for making new models, four pieces on white.  python3 bake/architecture/sheets.py"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from decor import *
from PIL import Image
import realm
W0=860
S={'1 Furniture':['wardrobe','dresser','aquarium','stove'],'2 Cozy pieces':['armchair','bathtub','piano','catbed'],'3 Garden':['gazebo','cart','trellis','gnome'],'4 Trail landmarks':['oldbarn','fallentower','wagon','standingstones']}
out=Path('../../sources/model-sheets');out.mkdir(parents=True,exist_ok=True)
with run(3) as p:
 for name,keys in S.items():
  sheet=Image.new('RGB',(2048,2048),'white')
  for i,k in enumerate(keys):
   v,n,u,f=globals()[k]();raw,_=frame(p,v/float(np.ptp(v,0).max()),n,u,f,rx(30)@ry(-38),W0,3)
   im=Image.frombytes('RGBA',(W0,W0),bytes(raw));sheet.paste(im,(82+i%2*1024,82+i//2*1024),im)
  sheet.save(out/f'{name}.png');print(name,flush=True)
 p.stdin.close();p.wait()
