"""Checks that boxy pieces follow the tiles: both lower edges of the picture must run along the
lines of the floor, which slope 31.6 degrees on the screen."""
import json
from pathlib import Path
import numpy as np,cv2
from PIL import Image
root=Path(__file__).resolve().parents[1];m=root/'game/media'
M={}
for f in('props','architecture','town'):M.update(json.loads((m/f'{f}.json').read_text()))
bad=[];KEYS='hall bunker press glasshouse fishery 110 020 021 025 035 100 102 050 054 070 081 083 104 121 aquarium piano stove wardrobe oldbarn'.split()
for k in KEYS:
 d=M[k];w=d['w'];a=(np.asarray(Image.open(m/f'p{k}.webp').convert('RGBA').crop((0,0,w,w)))[...,3]>128).astype('u1');h=cv2.convexHull(np.argwhere(a)[:,::-1].astype('i4'))[:,0].astype(float);r=[]
 lo=h[h[:,1].argmax()]
 for s in(-1,1):
  # The longest downward-facing edge on this side.
  E=[]
  for p,q in zip(h,np.roll(h,-1,0)):
   if p[0]>q[0]:p,q=q,p
   e=q-p
   if e[0]>0 and min(p[1],q[1])>w*.35 and e[1]/e[0]*s<0 and np.degrees(np.arctan2(abs(e[1]),e[0]))<60:E.append((np.hypot(*e),np.degrees(np.arctan2(abs(e[1]),e[0]))))
  r.append(max(E,default=(0,0)))
 bad+=[(k,round(x,1)) for l,x in r if not 26.5<x<36.5]
assert not bad,bad;print('OK ',len(KEYS),'pieces follow the lines of the tiles on both sides.')
