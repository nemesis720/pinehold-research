"""Pixel art furniture and scenery of art/pixel/pieces, lined up with the tiles by align.py.
Run  python3 bake/pieces.py, then npm run build."""
import sys,json
from pathlib import Path
import numpy as np
from PIL import Image
import cv2,align,paper
root=Path(__file__).resolve().parents[1];src=root/'art/pixel/pieces';media=root/'game/media';W=256
# file, size of the base in units (or in parts of the longest side for furniture), side the painting shows.
LIST={'aquarium':('Aquarium',0),'armchair':('Armchair',0),'bathtub':('Bathtub',1),'piano':('Piano',0),'stove':('Stove',0),'wardrobe':('Wardrobe',0),'cart':('Flower-Cart',1),'oldbarn':('Old-Barn',0),'wagon':('Wagon',1)}
ROUND={'gazebo':('Gazebo',60,56,3),'standingstones':('Standing-Stones',56,46,0)}
SIZE={'aquarium':(41.6,19,38),'bathtub':(40.4,19.4,27),'cart':(28,17,31),'oldbarn':(64,54,58),'wagon':(56,29,42)}
# Height that the picture is stretched to, and where small things stand on top.
REF={'armchair':1,'piano':.7571,'stove':1,'wardrobe':1}
TOP={'aquarium':1.012,'piano':.81,'wardrobe':1.2}
# A little stretch upwards.
TALL={'aquarium':1.07,'stove':1.18,'wardrobe':1.04}
INDOOR={'aquarium','bathtub'}
def load(n):
 a=np.asarray(Image.open(src/f'{n}.png').convert('RGBA')).copy();c=a[...,:3].astype(int);a[(np.minimum(c[...,0],c[...,2])-c[...,1]>70)&(np.abs(c[...,0]-c[...,2])<70)&(c[...,1]<70)&(c.max(2)>90)&~((c[...,0]>c[...,2]+18))]=0
 ys,xs=np.nonzero(a[...,3]>90);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1];a[a[...,3]<90]=0;return a
def main(only):
 f=media/'architecture.json';M=json.loads(f.read_text())
 for k in only or [*LIST,*ROUND]:
  m=M[k]
  y=REF.get(k)
  if k in SIZE:x,z,y=SIZE[k];m['dim']=[x,y,z];m['length']=max(m['dim'])
  x,_,z=m['dim'];L=m['length'] if k in SIZE or k in ROUND else 1.;o=Image.new('RGBA',(W,4*W))
  if k in ROUND:
   n,w,d,skip=ROUND[k];y=m['dim'][1];m['dim']=[w,y,w];m['length']=L=max(w,y);im,(ax,ay,sc)=align.round_(load(n),w,d,W,L,skip);odd=0
  else:
   n,odd=LIST[k];p=load(n)
   if k=='aquarium':
    # The two painted fish make room for the ones that swim.
    s=600/max(p.shape[:2]);t=np.zeros(p.shape[:2],'u1')
    for x0,y0,x1,y1 in((95,178,212,250),(208,248,308,326)):t[int(y0/s):int(y1/s),int(x0/s):int(x1/s)]=1
    c=p[...,:3].astype(int);t&=((c[...,0]>c[...,2]+10)|(c.max(2)<75)).astype('u1');t=cv2.dilate(t,np.ones((5,5),'u1'));p[...,:3]=cv2.inpaint(p[...,:3].copy(),t,5,cv2.INPAINT_TELEA)
   a_,b_=(z,x) if odd else (x,z);q=1.12 if k=='bathtub' else 1  # its round rim may reach a little past the tiles
   a_*=q;b_*=q;im,(ax,ay,sc)=paper.draw(k,p,a_,b_,W,L,TALL.get(k,1)) if k in paper.models() else align.draw(k,p,a_,b_,None if k in SIZE else y,W,L)[:2]
  for t in range(4):
   own=t%2==odd;o.paste(im if own else im.transpose(Image.FLIP_LEFT_RIGHT),(0,t*W));m['turns'][t]=[ax if own else round(1-ax,6),ay,sc]
  if k in INDOOR:m['dim']=[round(v/L,4) for v in m['dim']]
  if k in TOP:m['dim'][1]=TOP[k]
  m['w']=W;o.save(media/f'p{k}.webp',quality=84,alpha_quality=95,method=6);print(k,m['dim'],m['turns'][odd])
 f.write_text(json.dumps(M,separators=(',',':')))
if __name__=='__main__':main(sys.argv[1:])
