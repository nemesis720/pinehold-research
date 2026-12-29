"""Medical signs use a green cross. The red cross on white, and its reverse, are protected emblems.
Run  python3 tools/emblem.py  after rendering art again. Running it twice changes nothing."""
from PIL import Image
import numpy as np
from pathlib import Path
M=Path(__file__).resolve().parents[1]/'game/media'
def green(file,boxes,shift=.36,sat=1.,hue=(.95,.045),smin=.5):
 p=M/file;im=Image.open(p).convert('RGBA');a=np.asarray(im).copy();n=0
 for x0,y0,x1,y1 in boxes or [(0,0,im.width,im.height)]:
  part=a[y0:y1,x0:x1];h=np.asarray(Image.fromarray(part[...,:3]).convert('HSV')).astype(float)/255
  m=((h[...,0]>hue[0])|(h[...,0]<hue[1]))&(h[...,1]>smin)&(h[...,2]>.2)&(part[...,3]>20);n+=int(m.sum())
  h[...,0]=np.where(m,(h[...,0]+shift)%1,h[...,0]);h[...,2]=np.where(m,h[...,2]*.8,h[...,2]);h[...,1]=np.where(m,h[...,1]*sat,h[...,1])
  out=np.asarray(Image.fromarray((h*255).round().astype('u1'),'HSV').convert('RGB'));part[...,:3]=np.where(m[...,None],out,part[...,:3])
 if n:Image.fromarray(a).save(p,quality=95,method=6,exact=True)
 print(file,n)
if __name__=='__main__':
 # paint.py turns the crosses of the hospital and the medic case green by itself.
 green('objects.webp',[(150,440,250,545)]);green('camp.webp',[(572,776,640,832)])
