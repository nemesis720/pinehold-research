"""Set the garden pieces square on their tile.

Their paintings show the base at slopes from .30 to .79, while the tiles run at .616. One linear
map per picture turns both base edges onto the grid, keeps uprights upright, and puts the pivot in
the middle of the feet. Pieces wider than their plot shrink to fit.

L, F and R are the left, front and right corner of the base in pixels of a cell scaled to 470, and
s1 and s2 the painted slopes of the two sides. Run once on fresh art:  python3 bake/level.py"""
import json,math,sys
from pathlib import Path
import numpy as np
from PIL import Image
M=Path(__file__).resolve().parent.parent/'game/media'
E=math.sin(math.radians(38));A=math.sqrt(.5)
#            L         F         R         s1   s2   largest base side in world units
BASES={
 'trellis':     ((74,365),(293,462),(402,395),.443,.615,22),
 'archway':     ((65,371),(353,460),(405,429),.300,.580,23),
 'bench':       ((23,283),(320,458),(460,384),.590,.515,21.5),
 'planter':     ((30,275),(297,460),(435,400),.690,.440,21.5),
 'picnic':      ((48,303),(205,427),(425,320),.790,.490,22),
 'swing':       ((48,362),(277,462),(420,372),.430,.630,22),
 'cart':        ((118,372),(258,456),(392,384),.600,.520,19),
 'statue':      ((100,392),(247,462),(372,382),.476,.640,19),
 'stonelantern':((103,395),(233,460),(365,390),.500,.530,18),
 'banner':      ((148,425),(212,460),(277,430),.560,.460,11),
}
PAD=40
def main():
 metas={f:json.loads((M/f).read_text()) for f in('town.json','architecture.json','props.json')}
 for key,(L,F,R,s1,s2,most) in BASES.items():
  m=next(t[key] for t in metas.values() if key in t)
  if m.get('level'):print(key,'is level already');continue
  sheet=Image.open(M/f'p{key}.webp').convert('RGBA');n=sheet.width;f=n/470
  L,F,R=[np.array(p)*f for p in(L,F,R)]
  # Upright scale 1. Sideways scale and shear bring both slopes to E.
  a=(s1+s2)/(2*E);c=E*a-s1;T=np.array([[a,0],[c,1]])
  l,r=T@(F-L),T@(R-F);mid=(T@L+T@R)/2
  unit=n*m['turns'][0][2]/m['length'];side=max(l[0],r[0])/A/unit
  shrink=min(1,most/side);N=n+2*PAD
  # Output pixel q shows source pixel p with T p - mid = q - centre.
  centre=np.array([N/2,PAD+m['turns'][0][1]*n]);I=np.linalg.inv(T);o=I@(mid-centre)
  pic=sheet.crop((0,0,n,n)).convert('RGBa').transform((N,N),Image.AFFINE,(I[0,0],I[0,1],o[0],I[1,0],I[1,1],o[1]),Image.BICUBIC).convert('RGBA')
  box=pic.getbbox();assert box[0]>0 and box[1]>0 and box[2]<N and box[3]<N,(key,box)
  out=Image.new('RGBA',(N,4*N))
  for t in range(4):out.paste(pic.transpose(Image.FLIP_LEFT_RIGHT) if t%2 else pic,(0,t*N))
  out.save(M/f'p{key}.webp',quality=94,method=6,alpha_quality=100)
  ax,ay=centre/N;sc=m['turns'][0][2]*n/N/shrink
  m['turns']=[[round(1-ax if t%2 else ax,6),round(ay,6),round(sc,6)] for t in range(4)];m['w']=N;m['level']=1
  print(f'{key:13} base side {side:.1f} -> {side*shrink:.1f}, width x{a*shrink:.2f}, height x{shrink:.2f}')
 for f,t in metas.items():(M/f).write_text(json.dumps(t,separators=(',',':')))
if __name__=='__main__':main()
