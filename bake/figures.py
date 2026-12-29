"""Turns the pixel art in art/pixel into the sheets of the game.

    python3 bake/figures.py            everyone
    python3 bake/figures.py m 12 24    only the heroes or ids named here

Heroes use their own walking and attack drawings. Everyone else is drawn standing, from five
directions, and gets steps and strikes by moving those pixels."""
import sys,json,os
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
root=Path(__file__).resolve().parents[1];art=root/'art/pixel';media=Path(os.environ.get('CAST_OUT',root/'game/media'));PX=1.27;INK=(40,24,34)
# id: picture, height in pixels, how it moves
CAST={1:('Companions/Medic',42,'walk'),2:('Companions/Scavenger',42,'walk'),3:('Companions/Soldier',42,'walk'),4:('Companions/Scientist',42,'walk'),5:('Companions/Hunter',42,'walk'),6:('Companions/Lumberjack',43,'walk'),7:('Companions/Biker',42,'walk'),
 8:('Enemies/Brute',56,'walk'),9:('Enemies/Screamer',43,'glide'),10:('Enemies/Spitter',40,'walk'),11:('Bosses/Thorn-King',80,'heavy'),12:('Enemies/Walker',42,'walk'),13:('Enemies/Runner',39,'walk'),14:('Enemies/Crawler',25,'crawl'),15:('Enemies/Bloater',50,'walk'),
 16:('Bosses/Rat-King',50,'heavy'),17:('Bosses/Brood-Queen',50,'spider'),18:('Bosses/Fallen-Commander',52,'walk'),19:('Bosses/Blood-Reaper',58,'hover'),20:('Animals/Fox',22,'paws'),21:('Animals/Raccoon',20,'paws'),22:('Animals/Crow',15,'bird'),23:('Animals/Rooster',20,'bird'),
 24:('Bosses/Butcher',52,'walk'),25:('Bosses/Matron',50,'glide'),26:('Bosses/Iron-Warden',58,'walk'),27:('Bosses/Excavator',50,'walk'),29:('Bosses/Rat-King',72,'heavy'),30:('Bosses/Iron-Warden',82,'walk'),31:('Bosses/Blood-Reaper',82,'hover'),
 32:('Townsfolk/Farmer',42,'walk'),33:('Townsfolk/Merchant',42,'walk'),34:('Townsfolk/Blacksmith',42,'walk'),35:('Townsfolk/Cook',44,'walk'),36:('Townsfolk/Fisherman',42,'walk'),37:('Townsfolk/Child',31,'walk')}
def small(p,k,ink=True):
 """Shrinks art by a factor below one onto clean pixels: a middle color for each, hard edges, dark outline."""
 h,w=p.shape[:2];H,W=max(1,int(np.ceil(h*k))),max(1,int(np.ceil(w*k)));S=6
 im=Image.fromarray(p).convert('RGBa').resize((max(1,round(w*k*S)),max(1,round(h*k*S))),Image.BOX if k*S<1 else Image.NEAREST).convert('RGBA');o=Image.new('RGBA',(W*S,H*S));o.paste(im,((W*S-im.width)//2,H*S-im.height));return block(np.asarray(o),S,ink)
def block(a,S,ink=True):
 H,W=a.shape[0]//S,a.shape[1]//S;q=a.reshape(H,S,W,S,4).swapaxes(1,2).reshape(H,W,S*S,4).astype(float);on=q[...,3]>110;solid=on.mean(2)>.46;lum=np.where(on,q[...,:3]@[.3,.59,.11],np.nan)
 n=np.maximum(on.sum(2),1);order=np.argsort(np.where(on,lum,1e9),2);rank=np.argsort(order,2);mid=on&(rank>=(n*.3).astype(int)[...,None])&(rank<np.maximum((n*.72).astype(int)+1,1)[...,None]);c=(q[...,:3]*mid[...,None]).sum(2)/np.maximum(mid.sum(2),1)[...,None]
 o=np.zeros((H,W,4),'u1');o[solid,:3]=np.clip(c[solid],0,255);o[solid,3]=255
 if ink:
  pad=np.pad(solid,1);edge=solid&~(pad[:-2,1:-1]&pad[2:,1:-1]&pad[1:-1,:-2]&pad[1:-1,2:]);l=o[...,:3]@[.3,.59,.11];m=edge&(l>58);o[m,:3]=(o[m,:3]*.28+np.array(INK)*.72).astype('u1')
 return o
def views(name,tall):
 im=Image.open(art/f'characters/{name}.png').convert('RGBA');big=Image.open(art/f'characters-large/{name}.png').convert('RGBA');c=im.height;a=np.asarray(im);own=max(np.ptp(np.nonzero(a[:,i*c:i*c+c,3])[0])+1 for i in(0,));out=[]
 if abs(own-tall)<=2:
  for i in range(5):out.append((a[:,i*c:i*c+c].copy(),c/2,c-3))
  return out
 b=np.asarray(big).copy();C=big.height;b[b[...,3]<128]=0;bg=b[1,1].astype(int)
 if bg[3]:
  # Drop the green or magenta backdrop, and its shine on the outline.
  c=b[...,:3].astype(int);far=np.abs(c-bg[:3]).sum(2);key=(c[...,1]-np.maximum(c[...,0],c[...,2])>70) if bg[1]>200 else (np.minimum(c[...,0],c[...,2])-c[...,1]>95)&(np.abs(c[...,0]-c[...,2])<70);b[(far<150)|(key&nd.binary_dilation(far<150,iterations=4))]=0
 hs=[np.nonzero(b[:,i*C:i*C+C,3].any(1))[0] for i in range(5)];k=tall/(hs[0].max()+1-hs[0].min());foot=max(h.max() for h in hs)+1
 for i in range(5):
  p=b[:foot,i*C:i*C+C];q=small(p,k);out.append((q,q.shape[1]/2,q.shape[0]))
 return out
def canvas(v,m=22):
 """Puts a view on a roomy cell. Returns the picture and its ground point."""
 a,cx,cy=v;ys,xs=np.nonzero(a[...,3]);a=a[ys.min():ys.max()+1,xs.min():xs.max()+1];cx-=xs.min();cy=int(round(cy))-ys.min();h,w=a.shape[:2];W=2*int(max(cx,w-cx)+m);H=h+2*m;o=np.zeros((H,W,4),'u1');x=int(round(W/2-cx));o[m:m+h,x:x+w]=a;return o,W//2,m+cy,h
def over(o,p,dx=0,dy=0,dark=1.):
 """Pastes p moved by whole pixels."""
 h,w=o.shape[:2];y0,y1=max(0,dy),min(h,h+dy);x0,x1=max(0,dx),min(w,w+dx);s=p[y0-dy:y1-dy,x0-dx:x1-dx];m=s[...,3]>0;t=o[y0:y1,x0:x1];c=s.copy();c[...,:3]=(c[...,:3]*dark).astype('u1');t[m]=c[m]
def split(a,foot,part,feet=False):
 """Body and legs. With feet only the columns above the soles count as legs."""
 cut=foot-part;l=a.copy();l[:cut]=0
 if feet:
  g=np.nonzero(a[foot-max(2,part//3):foot,:,3].any(0))[0];l[:,:max(0,g.min()-1)]=0;l[:,g.max()+2:]=0
 u=a.copy();m=l[...,3]>0;m[:cut+2]=False;u[m]=0;return u,l,cut
def bend(a,foot,h,lean=0.,dx=0,dy=0,squash=1.):
 """Leans and squashes around the feet, row by row."""
 o=np.zeros_like(a);H=a.shape[0]
 for y in range(H):
  up=foot-1-(y-dy);s=foot-1-int(round(up/squash))
  if 0<=s<H and up>=-2:
   d=dx+int(round(lean*max(0,up)/h));r=a[s];o[y]=np.roll(r,d,0)
   if d>0:o[y,:d]=0
   if d<0:o[y,d:]=0
 return o
def step(a,cx,foot,h,view,kind,f):
 """One of eight walking pictures."""
 q=f//2;big=max(1,round(h/42));side=view in(1,2,3)
 if kind=='hover':return bend(a,foot,h,lean=[1,0,-1,0][q]*big,dy=[-2,-4,-3,-5][q]*big)
 if kind=='glide':return bend(a,foot,h,lean=[1.6,0,-1.6,0][q]*big,dy=[0,-1,0,-1][q]*big)
 if kind=='heavy':
  o=bend(a,foot,h,lean=[2,0,-2,0][q]*big);
  if q%2:o=bend(o,foot,h,dy=-big)
  return o
 if kind=='bird' and q%2:
  return bend(a,foot,h,dy=-1 if h<18 else -2)
 if kind in('paws','crawl','spider','bird'):
  part=max(3,round(h*(.26 if kind=='paws' else .3 if kind=='crawl' else .34 if kind=='spider' else .22)));u,l,cut=split(a,foot,part);o=np.zeros_like(a);xs=np.nonzero(l[...,3].any(0))[0];n={'paws':2,'crawl':3,'spider':6,'bird':2}[kind];w=(xs.max()+1-xs.min())/n
  for j in range(n):
   m=l.copy();x0,x1=int(xs.min()+j*w),int(xs.min()+(j+1)*w)
   if j<n-1:m[:,x1:]=0
   if j:m[:,:x0]=0
   up=(j%2==(q//2)) and q%2==0;over(o,m,(-1 if up else 1) if kind!='spider' and side and q%2==0 else 0,-big if up else 0)
  over(o,u,0,[0,-1,0,-1][q] if kind!='crawl' else [1,0,1,0][q]);return o
 part=max(4,round(h*.19));u,l,cut=split(a,foot,part,True);o=np.zeros_like(a);bob=[big,0,big,0][q]
 xs=np.nonzero(l[...,3].any(0))[0];mid=int(round((xs.min()+xs.max()+1)/2));L=l.copy();L[:,mid:]=0;R=l.copy();R[:,:mid]=0
 if view in(0,4):
  if q%2:over(o,l)
  else:
   lift,stay=(L,R) if q==0 else (R,L);over(o,lift,0,-2*big,.86);over(o,stay)
  over(o,bend(u,foot,h,lean=[1,0,-1,0][q]*big),0,bob);return o
 if view==2 or xs.max()-xs.min()<h*.30:
  # Seen from the side both legs share one drawing: one swings ahead, the darker one trails.
  d=[3,1,-3,-1][q]*big;over(o,l,d if q%2==0 else d,-big if q in(0,1) else 0,.7) ;over(o,l,-d if q%2==0 else 0,-big if q in(2,) else 0)
 else:
  d=[2,0,-2,0][q]*big;over(o,R,d,-big*(q in(1,)) - big*(q==0),.84);over(o,L,-d,-big*(q==3)-big*(q==2))
 over(o,bend(u,foot,h,lean=-1.*big),0,bob);return o
def strike(a,foot,h,view,f,kind):
 k=h/42;side=[0,.8,1,.8,0][view];lean=[4,5,-7,-6,-3,-1][f]*k*side;dx=[1,2,-4,-4,-2,0][f]*k*side;front=1 if view<2 else -1 if view>2 else 0;dy=[0,0,3,3,1,0][f]*k*front*(1-side*.5);sq=[.95,.91,1.05,1.03,.99,1][f]
 return bend(a,foot,h,lean=lean,dx=int(round(dx)),dy=int(round(dy)) ,squash=sq)
def breathe(a,foot,h):
 """Shoulders sink by one pixel."""
 cut=foot-round(h*.36);o=a.copy();o[1:cut]=a[:cut-1];o[0]=0;return o
def crop(img,cx,foot,mat=None):
 ys,xs=np.nonzero(img[...,3])
 if not len(ys):return None
 b=slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1);return img[b],None if mat is None else mat[b],int(xs.min()-cx),int(ys.min()-foot)
def sheet(cells,W):
 """Packs pictures into one sheet and shares repeats. cells: list of crop() results or None."""
 x=y=h=0;rects=[0]*len(cells);seen={};put=[]
 for j,c in sorted(((j,c) for j,c in enumerate(cells) if c),key=lambda e:-e[1][0].shape[0]):
  k=(c[0].shape,c[0].tobytes())
  if k not in seen:
   if x+c[0].shape[1]>W:x=0;y+=h+1;h=0
   seen[k]=(x,y);put.append((x,y,c));h=max(h,c[0].shape[0]);x+=c[0].shape[1]+1
  rects[j]=[*seen[k],c[0].shape[1],c[0].shape[0],c[2],c[3]]
 s=np.zeros((y+h,W,4),'u1');m=np.zeros((y+h,W),'u1')
 for x,y,c in put:
  s[y:y+c[0].shape[0],x:x+c[0].shape[1]]=c[0]
  if c[1] is not None:m[y:y+c[0].shape[0],x:x+c[0].shape[1]]=c[1]
 return s,m,rects
def actor(i):
 name,tall,kind=CAST[i];hit=0 if 20<=i<24 else 6;cells=[]
 for view,v in enumerate(views(name,tall)):
  a,cx,foot,h=canvas(v,int(14+tall*.3));H=tall
  frames=[a]+[step(a,cx,foot,H,view,kind,f) for f in range(8)]+[strike(a,foot,H,view,f,kind) for f in range(hit)]+[breathe(a,foot,H) if kind!='hover' else bend(a,foot,H,dy=-3)]
  if kind=='hover':frames[0]=bend(a,foot,H,dy=-1)
  cells+=[crop(f,cx,foot) for f in frames]
 s,_,rects=sheet(cells,512);Image.fromarray(s).save(media/f'actor{i}.webp',lossless=True,quality=100,method=6);print(i,name,s.shape[:2],flush=True)
 return dict(id=i,walk=8,attack=hit,idle=[.5],rects=rects,height=round(tall/PX,1))
# ---- heroes ----
TOOLS={'axe':('Axe',23,.20),'pickaxe':('Pickaxe',23,.18),'bat':('Bat',21,.12),'sword':('Sword',24,.13),'spear':('Spear',36,.40),'bow':('Bow',26,.5),'hammer':('Hammer',24,.18),'ember':('Fire-Sword',28,.13),'storm':('Storm-Bow',28,.5),'root':('Root-Hammer',27,.18),'frost':('Frost-Spear',37,.40)};BOWS=('bow','storm')
_t={}
def tool(key,angle,flip=False):
 """A weapon turned to an angle in degrees, 90 is upright. Returns a 72 pixel picture with the grip in the middle."""
 k=(key,round(angle)%360,flip)
 if k in _t:return _t[k]
 name,size,grip=TOOLS[key];im=Image.open(art/f'tools/{name}.png').convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255*(v>100)).getbbox())
 if flip:im=im.transpose(Image.FLIP_LEFT_RIGHT)
 S=8;N=72;s=size*S/im.height;im=im.convert('RGBa').resize((max(1,round(im.width*s)),round(im.height*s)),Image.BICUBIC if s>1 else Image.BOX);c=Image.new('RGBa',(N*S,N*S));ax=im.width/2 if key not in BOWS else im.width*(.72 if flip else .28);c.paste(im,(round(N*S/2-ax),round(N*S/2-im.height*(1-grip))));c=c.rotate(angle-90,Image.BICUBIC).convert('RGBA');_t[k]=block(np.asarray(c),S);return _t[k]
PACK=(116,104,58)
def pack(view,mat):
 """A small canvas rucksack as seen from each side, in the material that outfits recolor."""
 W,H={0:(0,0),1:(5,10),2:(6,12),3:(10,12),4:(13,13)}[view];o=np.zeros((H,W,4),'u1')
 if not W:return o
 c=np.array(PACK);y,x=np.mgrid[0:H,0:W];o[...,:3]=c;o[...,3]=255;o[y<H*.42,:3]=(c*1.16).clip(0,255);o[(y==int(H*.42)),:3]=(c*.72);o[(x>W-3),:3]=(o[(x>W-3),:3]*.82).astype('u1');o[1,1:-1,:3]=(c*1.34).clip(0,255)
 if view>=3:
  for q in((W//2-3,W//2+2) if view==4 else (W//2-2,)):o[int(H*.42)-1:int(H*.42)+3,q,:3]=(96,56,36);o[int(H*.42)+2,q,:3]=(228,176,72)
 o[[0,-1],:]=[*INK,255];o[:,[0,-1]]=[*INK,255]
 for p in((0,0),(0,-1),(-1,0),(-1,-1)):o[p]=0
 return o
def hero(k):
 g={'m':'Male','f':'Female'}[k];A=np.asarray(Image.open(art/f'heroes/{g}.png').convert('RGBA')).copy();M=np.asarray(Image.open(art/f'heroes/{g}-materials.png').convert('RGB'))[...,0]/16;M=np.round(M).astype('u1');A[A[...,3]<128]=0
 J={f['id']:f for f in json.loads((art/f'heroes/{g}.json').read_text())['frames']};D=['front','front-left','left','back-left','back'];rows=['stand','walk-1','walk-2','walk-3','walk-4','attack-1','attack-2','attack-3'];C=48;P=34;cx,foot=24+P,45+P
 # Frame order of the game: stand, 8 steps, 6 swings, 3 shots, 2 idle.
 plan=[(0,0)]+[(1+f//2,0) for f in range(8)]+[(5,0),(5,0),(6,0),(6,0),(7,0),(7,0)]+[(6,0)]*3+[(0,1),(0,0)]
 names=['body','pack',*TOOLS];cells=[];index={n:[] for n in names}
 REST=[112,112,118,70,68];SWING=[(66,50,205,232,215,170),(56,44,190,214,206,160),(58,40,178,206,196,150),(110,128,176,198,150,100),(112,130,70,40,46,60)];SHOT=[180,180,0,0,0]
 def add(n,img,mat):
  c=crop(img,cx,foot,mat);index[n].append(len(cells));cells.append(c)
 for v in range(5):
  for f,(r,low) in enumerate(plan):
   a=np.zeros((C+2*P,C+2*P,4),'u1');m=np.zeros(a.shape[:2],'u1');a[P:P+C,P:P+C]=A[r*C:r*C+C,v*C:v*C+C];m[P:P+C,P:P+C]=M[r*C:r*C+C,v*C:v*C+C]
   if low:cut=foot-15;a[1:cut]=a[:cut-1].copy();m[1:cut]=m[:cut-1].copy()
   on=a[...,3]>0;m[~on]=0;add('body',a,m);j=J[f"{rows[r]}_{D[v]}"]
   # Backpack: on the back from behind, a sliver from the side, straps from the front.
   p=pack(v,m);o=np.zeros_like(a);q=np.zeros_like(m);px,py=j['pack'];py+=low
   if v==0:
    for x in(-4,4):
     for y in range(-3,4):
      X,Y=int(px+P+x),int(py+P+y)
      if m[Y,X]==3:o[Y,X]=[108,64,40,255];q[Y,X]=7
   else:
    h,w=p.shape[:2];X=int(round(px+P-w/2+{3:3}.get(v,0)));Y=int(round(py+P-h/2+1))
    if v<3:X=int(np.nonzero(on[int(py+P)+1:int(py+P)+4].any(0))[0].max())-(1 if v==1 else 0)
    o[Y:Y+h,X:X+w]=p;q[Y:Y+h,X:X+w]=np.where(p[...,3]>0,np.where(p[...,:3].sum(2)<110,15,6),0)
    hide=on if v<3 else np.isin(m,[1,2]);o[hide]=0;q[hide]=0
   add('pack',o,q)
   hx,hy=j['rightHand'];hx+=P;hy+=P+low*1.;right=hx>cx+1
   for t in TOOLS:
    bow=t in BOWS;shoot=15<=f<18;swing=9<=f<15
    if swing and bow or shoot and not bow:index[t].append(None);continue
    if shoot:ang={0:180,1:112,2:90,3:68,4:0}[v];fl=False
    elif swing:ang=SWING[v][f-9];fl=right and v!=2
    else:
     ang=REST[v]+({1:4,3:-4}.get(r,0));fl=right
     if t in('spear','frost'):ang=90+(ang-90)*.35
     if bow:ang=90+(ang-90)*.3
    if v==4 and swing:fl=True
    w=tool(t,ang,fl);N=w.shape[0];o=np.zeros_like(a);X=int(round(hx-N/2));Y=int(round(hy-N/2));y0,x0=max(0,Y),max(0,X);y1,x1=min(o.shape[0],Y+N),min(o.shape[1],X+N);o[y0:y1,x0:x1]=w[y0-Y:y1-Y,x0-X:x1-X]
    yy,xx=np.mgrid[0:o.shape[0],0:o.shape[1]];near=np.hypot(xx+.5-hx,yy+.5-hy)
    # The fist closes around the handle. From behind the body covers the rest.
    hide=(near<2.6)&(m==1)
    if v==2 and not (swing and f>10) and not shoot:hide|=on
    if v in(3,4) and not swing and not shoot:hide|=on&(near>5)
    if v>2 and shoot:hide|=on
    o[hide]=0;add(t,o,np.where(o[...,3]>0,11,0).astype('u1'))
 s,mt,rects=sheet(cells,1024);R={n:[rects[i] if i is not None and rects[i] else 0 for i in index[n]] for n in names}
 Image.fromarray(s).save(media/f'skin-{k}.webp',lossless=True,quality=100,method=6);Image.fromarray(np.dstack([mt*16]*3)).save(media/f'mask-{k}.webp',lossless=True,quality=100,method=6)
 (media/f'skin-{k}.json').write_text(json.dumps(dict(id=k,name='Survivor',height=42,frames=dict(walk=8,slash=6,shoot=3,idle=2),rects=R),separators=(',',':')));print(k,s.shape[:2])
def icons():
 """All weapons side by side for menus."""
 o=Image.new('RGBA',(96*len(TOOLS),96))
 for i,(k,(n,*_)) in enumerate(TOOLS.items()):
  im=Image.open(art/f'tools/{n}.png').convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255*(v>100)).getbbox()).rotate(-45,Image.BICUBIC,expand=True);im=im.crop(im.getbbox());s=92/max(im.size);im=im.convert('RGBa').resize((round(im.width*s),round(im.height*s)),Image.LANCZOS).convert('RGBA');o.paste(im,(i*96+48-im.width//2,48-im.height//2))
 o.save(media/'tools.webp',quality=88,method=6)
if __name__=='__main__':
 want=sys.argv[1:]
 for k in 'mf':
  if not want or k in want:hero(k)
 if not want:icons()
 ids=[i for i in CAST if not want or str(i) in want];f=media/'frames.json';new={} if not want else {a['id']:a for a in json.loads(f.read_text())}
 for i in ids:new[i]=actor(i)
 if ids:f.write_text(json.dumps([new[k] for k in sorted(new)],separators=(',',':')))
