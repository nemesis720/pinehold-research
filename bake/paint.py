"""Puts the hand-made paintings of art/paintings into the game.

Every piece is shown from up to four sides. A painting shows the front seen from the
left; its mirror image is the front seen from the right. Buildings also have a painted
back. Pieces without one keep showing their front.

    python3 bake/paint.py            everything
    python3 bake/paint.py 024 keep   some pieces

bake/paint.json holds where each piece stands inside its picture, in fractions."""
import sys,json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import align
root=Path(__file__).resolve().parents[1];src=root/'art/paintings';media=root/'game/media';spots=root/'bake/paint.json'
SHEETS={
 'sheet08':(2,2,['100','102','105','101']),'sheet09':(2,2,['080','082','081','083']),'sheet10':(2,2,['120',None,'121','123']),
 'sheet11':(3,2,['022','024','025','020','021','023']),'sheet12':(3,2,['030','032','034','031','033','035']),'sheet13':(3,2,['012','014','015','010','011','013']),
 'sheet14':(3,2,['052','054','055','050','051','053']),'sheet15B':(3,2,[None,'044','045','040','041','043']),'sheet16B':(3,2,[None,'063','062','060','061','064']),
 'sheet17':(3,2,['075','077','079','070','073','076']),'sheet18':(3,2,['111','113','115','110','112','114']),'sheet19':(3,2,['092','094','095','090','091','093']),
 'land1':(3,2,['hospital','mart','outpost','bunker','crypt','mine']),'land4':(3,2,['lodge','hall','keep','citadel','press','coil']),
 'land7':(4,2,['ironGate','bridge','pavers','vent','rune','valve','charm','core']),
 'town1':(3,2,['cottage','townHall','market','windmill','glasshouse','fishery']),'town3':(3,2,['fountain','bench','planter','archway','sakura','clockpost'])}
BACKS={'land2':'land1','land5':'land4','town2':'town1','town4':'town3'}
ALIAS={'104':'121','065':'062'}
SOLID='010 012 014 015 021 022 035 050 053 060 061 070 075 077 092 094 095 100 110 113 120'.split()
def cut(im,holes=True):
 """Removes a white background, also inside handles and between posts."""
 a=np.asarray(im.convert('RGBA')).copy()
 if im.mode=='RGBA' and (a[...,3]<20).mean()>.1:return a
 rgb=a[...,:3].astype(int);white=(rgb.min(2)>=236)&(np.ptp(rgb,axis=2)<14);lab,n=nd.label(white);edge=np.unique(np.r_[lab[0],lab[-1],lab[:,0],lab[:,-1]])
 pure=(rgb.min(2)>=250);size=np.bincount(lab.ravel());clean=np.bincount(lab.ravel(),pure.ravel())/np.maximum(size,1)
 bg=np.isin(lab,edge[edge>0])|((lab>0)&(size>60)[lab]&(clean>.45)[lab]&holes);bg=nd.binary_dilation(bg,iterations=2)&(rgb.min(2)>120)|bg
 al=nd.gaussian_filter((~bg).astype(float),.7);a[...,3]=np.where(bg,0,np.clip(al*255*1.3-40,0,255)).astype('u1');return a
def green(p,box):
 """Medical crosses are green. The red one is a protected emblem."""
 H,W=p.shape[:2];x0,y0,x1,y1=[int(v*q) for v,q in zip(box,(W,H,W,H))];q=p[y0:y1,x0:x1];h=np.asarray(Image.fromarray(q[...,:3]).convert('HSV')).astype(float)/255
 m=((h[...,0]>.94)|(h[...,0]<.05))&(h[...,1]>.62)&(h[...,2]>.25);h[...,0]=np.where(m,(h[...,0]+.36)%1,h[...,0]);h[...,2]=np.where(m,h[...,2]*.82,h[...,2]);q[...,:3]=np.where(m[...,None],np.asarray(Image.fromarray((h*255).round().astype('u1'),'HSV').convert('RGB')),q[...,:3]);return p
def pieces(name):
 """Splits a sheet into its cells. Parts that reach over the line stay with their piece."""
 cols,rows,keys=SHEETS[BACKS.get(name,name)];im=Image.open(src/f'{name}.webp');a=cut(im);whole=cut(im,False)
 for j,k in enumerate(keys):
  # These have pale paint inside, and no gaps to see through.
  if k in SOLID:r,c=divmod(j,cols);H,W=a.shape[:2];q=(slice(r*H//rows,(r+1)*H//rows),slice(c*W//cols,(c+1)*W//cols));a[q]=whole[q]
 if '051' in keys:H,W=a.shape[:2];j=keys.index('051');r,c=divmod(j,cols);q=(slice(r*H//rows,int((r+.45)*H/rows)),slice(c*W//cols,(c+1)*W//cols));a[q]=whole[q]
 on=nd.binary_dilation(a[...,3]>40,iterations=2);lab,n=nd.label(on);H,W=on.shape;out={}
 com=nd.center_of_mass(on,lab,range(1,n+1));sz=np.bincount(lab.ravel());cell=np.full(n+1,-1)
 for i,(y,x) in enumerate(com):
  if sz[i+1]>60:cell[i+1]=int(y*rows//H)*cols+int(x*cols//W)
 for j,k in enumerate(keys):
  if not k:continue
  m=(cell[lab]==j)&(a[...,3]>0);ys,xs=np.nonzero(m);b=a.copy();b[~m]=0;out[k]=b[ys.min():ys.max()+1,xs.min():xs.max()+1]
  if k=='092':out[k]=green(out[k],(0,0,1,1))
  if k=='hospital' and name=='land1':out[k]=green(out[k],(.08,.34,.52,.64))
 return out
def scale(p,box,w,lo=.92,hi=1.16):
 """Size in pixels of a painting that takes the place of the old picture. A little stretch is fine."""
 x0,y0,x1,y1=[v*w for v in box];h_,w_=p.shape[:2];sx,sy=(x1-x0)/w_,(y1-y0)/h_;s=float(np.sqrt(sx*sy));r=float(np.sqrt(np.clip(sy/sx,lo,hi)));return s/r,s*r
def fit(p,box,w,size=None):
 """Stands a painting on the same ground as the old picture."""
 x0,y0,x1,y1=[v*w for v in box];h_,w_=p.shape[:2];sx,sy=size or scale(p,box,w);k=min(1,w*.985/(w_*sx),(y1-1)/(h_*sy))
 q=Image.fromarray(p).convert('RGBa').resize((max(1,round(w_*sx*k)),max(1,round(h_*sy*k))),Image.LANCZOS).convert('RGBA');o=Image.new('RGBA',(w,w));cx=(x0+x1)/2
 x=int(round(min(max(cx-q.width/2,0),w-q.width)));o.alpha_composite(q,(x,max(0,int(round(y1-q.height)))));return o
# Flat and wall-mounted pieces must follow the lines of the floor exactly.
FLAT='010 012 014 015 060 061 062 063 064 065 079 111 112 113 114 115 pavers vent bridge archway bench'.split()
def warp(p,M,w):
 """M maps picture fractions of the game cell to fractions of the painting."""
 h_,w_=p.shape[:2];A=np.array(M).reshape(2,3);k=3;W=w*k;c=[A[0,0]*w_/W,A[0,1]*w_/W,A[0,2]*w_,A[1,0]*h_/W,A[1,1]*h_/W,A[1,2]*h_]
 return Image.fromarray(p).convert('RGBa').transform((W,W),Image.AFFINE,c,Image.BICUBIC).resize((w,w),Image.BOX).convert('RGBA')
def solve(p,o,w):
 """Finds the tilt that lays the painting over the old outline."""
 from scipy.optimize import minimize
 n=120;t=nd.gaussian_filter((np.asarray(o.resize((n,n),Image.BOX))[...,3]/255.),1.);a=nd.gaussian_filter(np.pad(np.asarray(Image.fromarray(p[...,3]).resize((n,n),Image.BOX))/255.,40),1.);yy,xx=np.mgrid[0:n,0:n];X=(xx+.5)/n;Y=(yy+.5)/n
 ys,xs=np.nonzero(t>.4);x0,x1,y0,y1=xs.min()/n,(xs.max()+1)/n,ys.min()/n,(ys.max()+1)/n
 def cost(m):u=m[0]*X+m[1]*Y+m[2];v=m[3]*X+m[4]*Y+m[5];return np.abs(nd.map_coordinates(a,[v*n-.5+40,u*n-.5+40],order=1)-t).mean()
 best=None
 for k in(0,.25,-.25,.5,-.5):
  m=np.array([1/(x1-x0),0,-x0/(x1-x0),k/(x1-x0),1/(y1-y0),-y0/(y1-y0)-k*.5]);
  for _ in range(2):r=minimize(cost,m,method='Nelder-Mead',options=dict(maxiter=1600,initial_simplex=np.vstack([m]+[m+np.eye(6)[i]*.12 for i in range(6)]),xatol=1e-4,fatol=1e-6));m=r.x
  if best is None or r.fun<best[0]:best=(r.fun,m)
 return [round(float(v),4) for v in best[1]],round(float(best[0]),4)
def old(key,w,meta):
 im=Image.open(media/f'p{key}.webp').convert('RGBA');r=[]
 for t in range(4):ys,xs=np.nonzero(np.asarray(im.crop((0,t*w,w,t*w+w)))[...,3]>30);r.append([round(float(v)/w,4) for v in (xs.min(),ys.min(),xs.max()+1,ys.max()+1)])
 return r
def like(a,b):
 """How alike two pictures are, in shape and color."""
 q=[np.asarray(i.resize((48,48),Image.BOX)).astype(float) for i in (a,b)];m=[i[...,3:]/255 for i in q];return -np.abs(q[0][...,:3]*m[0]-q[1][...,:3]*m[1]).mean()-60*np.abs(m[0]-m[1]).mean()
def main(only):
 front={};back={}
 for s in SHEETS:front.update(pieces(s))
 for s in BACKS:back.update(pieces(s))
 for a,b in ALIAS.items():front[a]=front[b]
 data=json.loads(spots.read_text()) if spots.exists() else {};metas={f:json.loads((media/f).read_text()) for f in ('props.json','architecture.json','town.json')}
 turned=json.loads((root/'art/turned/turned.json').read_text())  # see place.py
 for k in only or front:
  if k in('ironGate','citadel') or k in turned:continue
  m=next((v[k] for v in metas.values() if k in v));w=m['w']
  if k not in data:
   # First run: measure the old picture and find which side the painting shows.
   box=old(k,w,m);im=Image.open(media/f'p{k}.webp').convert('RGBA');P=front[k]
   sc=[[like(fit(P[:,::-1] if z else P,box[t],w),im.crop((0,t*w,w,t*w+w))) for t in range(4)] for z in(0,1)]
   if k in back:side=['f','B','b','F']
   else:
    # Even turns share one footprint, odd turns the other.
    plain=max(sc[0][0],sc[0][2])+max(sc[1][1],sc[1][3]);flip=max(sc[1][0],sc[1][2])+max(sc[0][1],sc[0][3]);side=['f','F','f','F'] if plain>=flip else ['F','f','F','f']
   best=[max((sc[z][t],t) for t in range(4))[1] for z in(0,1)]
   data[k]=dict(box=box,side=side,best=best);print(k,''.join(side),'front matches turn',best)
  d=data[k]
  if k in align.SHAPES:
   # Boxy pieces are redrawn from the angle of the game, so their base follows the tiles.
   o=Image.new('RGBA',(w,4*w));x,y,z=m['dim'];side=[{'B':'F','b':'f'}.get(c,c) for c in d['side']];W,D=(x,z) if side[0]=='f' else (z,x)
   im,(ax,ay,sc),_,_=align.draw(k,front[k],W,D,y,w,m.get('length',1.))
   for t,c in enumerate(side):o.paste(im if c=='f' else im.transpose(Image.FLIP_LEFT_RIGHT),(0,t*w));m['turns'][t]=[ax if c=='f' else round(1-ax,6),ay,sc]
   o.save(media/f'p{k}.webp',quality=74,alpha_quality=92,method=6);continue
  o=Image.new('RGBA',(w,4*w));pic=[(front if s in'fF' else back)[k][:,::-1 if s in'FB' else 1].copy() for s in d['side']]
  if k in FLAT and 'warp' not in d:
   im=Image.open(media/f'p{k}.webp').convert('RGBA');r=[solve(pic[t],im.crop((0,t*w,w,t*w+w)),w) for t in range(4)];print(k,'tilt miss',[q[1] for q in r])
   if k not in back:r=[min((r[t],r[t^2]),key=lambda q:q[1]) if False else r[t] for t in range(4)]
   d['warp']=[q[0] for q in r]
  # Both views of a side are the same size in the world.
  real=[np.array(scale(pic[t],d['box'][t],w))/m['turns'][t][2] for t in range(4)];group=[[0,3],[1,2]] if k in back else [[0,1,2,3]];size=[None]*4
  for g in group:
   q=np.mean([real[t] for t in g],0)
   for t in g:size[t]=tuple(q*m['turns'][t][2])
  for t in range(4):o.paste(warp(pic[t],d['warp'][t],w) if 'warp' in d else fit(pic[t],d['box'][t],w,size[t]),(0,t*w))
  o.save(media/f'p{k}.webp',quality=74,alpha_quality=92,method=6)
 for f,v in metas.items():(media/f).write_text(json.dumps(v,separators=(',',':')))
 spots.write_text(json.dumps(data,separators=(',',':')))
if __name__=='__main__':main(sys.argv[1:])
