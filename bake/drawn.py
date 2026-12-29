"""Puts the pictures of art/drawn into the game: powerhouse, solar plant, citadel and indoor pieces.

Each picture shows its base at slopes a little off the tiles, which run at .616. One linear map per
picture turns both base edges onto the grid and keeps uprights upright; the middle of the base
becomes the pivot. L, F and R are the left, front and right corner of the base in pixels, s1 and s2
the drawn slopes of its two sides. 'size' is the length of the longer side in world units.
Run  python3 bake/drawn.py [names]  then npm run build."""
import json,math,sys
from pathlib import Path
import numpy as np
from PIL import Image
root=Path(__file__).resolve().parents[1];src=root/'art/drawn';media=root/'game/media'
E=math.sin(math.radians(38));RISE=math.cos(math.radians(38));A=math.sqrt(.5)
# (picture, F, u to L, u to R, s1, s2). The second picture is the piece turned once; without one the first is mirrored.
P={
 'powerhouse':dict(n=348,size=69,pics=[('powerhouse0',(256,512),207,217,.540,.556),('powerhouse1',(245,511),219,206,.556,.540)]),
 'solar':dict(n=348,size=68,pics=[('solar0',(256,468),247,250,.580,.577),('solar1',(258,468),249,249,.580,.577)]),
 'citadel':dict(n=480,size=84,pics=[('citadel0',(318,822),339,276,.590,.585),('citadel1',(286,822),276,339,.585,.590)]),
 'bookcase':dict(n=256,size=44,pics=[('bookcase',(258,512),250,72,.327,.600)]),
 'pantry':dict(n=256,size=44,pics=[('pantry',(326,512),318,82,.326,.560)]),
 'medcab':dict(n=256,size=38,pics=[('medcab',(280,502),268,80,.327,.580)]),
 'medbed':dict(n=256,size=52,pics=[('medbed',(203,446),190,222,.393,.777)]),
 'exam':dict(n=256,size=43,flip=1,pics=[('exam',(142,488),130,240,.420,.640)]),
 'reception':dict(n=256,size=45,pics=[('reception',(340,416),328,112,.380,.580)]),
}
def shorten(im,F,s1,s2,y,h):
 """Take one row of books out: what lies above the line through the front corner moves down by h."""
 a=np.array(im);yy,xx=np.mgrid[:a.shape[0],:a.shape[1]]
 line=y-np.where(xx<F[0],(F[0]-xx)*s1,(xx-F[0])*s2);up=yy<line
 o=np.zeros_like(a);o[h:]=a[:-h];keep=yy>=line;o[keep]=a[keep]
 return Image.fromarray(o)
def level(name,F,l,r,s1,s2,n,size,flip):
 im=Image.open(src/f'{name}.webp').convert('RGBA')
 if name=='bookcase':im=shorten(im,F,s1,s2,*ROW)
 a=(s1+s2)/(2*E);c=E*a-s1;T=np.array([[a,0],[c,1.]]);F=np.array(F,float)
 L=F+(-l,-l*s1);R=F+(r,-r*s2);mid=(T@L+T@R)/2;ppu=max(l,r)*a/A/size
 box=np.array(im.getbbox());cor=np.array([T@np.array(p,float)-mid for p in((box[0],box[1]),(box[2],box[1]),(box[0],box[3]),(box[2],box[3]))])
 al=np.argwhere(np.array(im)[...,3]>8)[:,::-1]@T.T-mid;lo,hi=al.min(0),al.max(0)
 return im,T,mid,ppu,lo,hi,(l*a/A/ppu,r*a/A/ppu),-lo[1]/ppu/RISE
ROW=(392,88)
def main(only):
 metas={f:json.loads((media/f).read_text()) for f in('props.json','architecture.json','town.json')}
 for k in only or P:
  q=P[k];n=q['n'];V=[level(*p,n,q['size'],0) for p in q['pics']];mirror=len(V)==1
  # One square cell holds every view with a small margin, at one scale.
  span=[max(-v[4][0] for v in V)/1,0];wide=max(max(-v[4][0],v[5][0])/v[3] for v in V)*2;top=max(-v[4][1]/v[3] for v in V);bot=max(v[5][1]/v[3] for v in V)
  side=max(wide,top+bot)*1.04;pu=n/side;ay=(top+(side-top-bot)/2)*pu
  out=Image.new('RGBA',(n,4*n))
  for t in range(4):
   im,T,mid,ppu,*_=V[0 if mirror else t%2];g=ppu/pu;I=np.linalg.inv(T)*1.
   M=I*g;o=I@(mid-np.array([n/2,ay])*g);S=3 # sampled finer, then averaged
   pic=im.convert('RGBa').transform((n*S,n*S),Image.AFFINE,(M[0,0]/S,M[0,1]/S,o[0],M[1,0]/S,M[1,1]/S,o[1]),Image.BICUBIC).resize((n,n),Image.BOX).convert('RGBA')
   if mirror and (t+q.get('flip',0))%2:pic=pic.transpose(Image.FLIP_LEFT_RIGHT)
   out.paste(pic,(0,t*n))
  out.save(media/f'p{k}.webp',quality=78,alpha_quality=92,method=6)
  l,r=V[0][6];h=V[0][7]
  if q.get('flip'):l,r=r,l
  big=max(l,r,h) if n!=348 and n!=480 else 1
  m=next((v[k] for v in metas.values() if k in v),None)
  if m is None:m=metas['architecture.json'][k]={}
  m.clear();L=max(l,r,h);m.update(w=n,dim=[round(v/big,4) for v in(l,h,r)],length=round(L,4),turns=[[.5,round(ay/n,6),round(L*pu/n,6)]]*4)
  print(f'{k:11} {l:.1f} wide {r:.1f} deep {h:.1f} high')
 for f,v in metas.items():(media/f).write_text(json.dumps(v,separators=(',',':')))
if __name__=='__main__':main(sys.argv[1:])
