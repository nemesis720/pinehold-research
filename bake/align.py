"""Lines paintings up with the tile grid.

Every painting was drawn from its own angle. SHAPES describes each piece as simple solids inside
its picture: A, C and B are the left, front and right corner of the base, in pixels of the cut-out
scaled to 600. u runs from C to A, v from C to B, both from 0 to 1, and heights are in the same pixels.
Each painted pixel is placed on those solids and drawn again from the camera of the game, so the
base follows the grid exactly and upright lines stay upright."""
import ctypes,subprocess
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import cv2
here=Path(__file__).resolve().parent
S38=np.sin(np.radians(38));C38=np.cos(np.radians(38));R2=np.sqrt(.5)
# ---- solids: lists of flat faces, each a list of (u,v,h) ----
def frustum(u0,u1,v0,v1,h0,h1,i=0):
 a,b,c,d=u0+i,u1-i,v0+i,v1-i
 return [[(u0,v0,h0),(u1,v0,h0),(b,c,h1),(a,c,h1)],[(u0,v0,h0),(u0,v1,h0),(a,d,h1),(a,c,h1)],[(a,c,h1),(b,c,h1),(b,d,h1),(a,d,h1)]]
box=frustum
def prism(v0,v1,prof):
 """A profile of (u,h) seen from the front, pushed back along v."""
 f=[[(u,v0,h) for u,h in prof]]
 return f+[[(a[0],v0,a[1]),(b[0],v0,b[1]),(b[0],v1,b[1]),(a[0],v1,a[1])] for a,b in zip(prof,prof[1:])]
def prism2(u0,u1,prof):
 f=[[(u0,v,h) for v,h in prof]]
 return f+[[(u0,a[0],a[1]),(u0,b[0],b[1]),(u1,b[0],b[1]),(u1,a[0],a[1])] for a,b in zip(prof,prof[1:])]
def gable(u0,u1,v0,v1,e,r):m=(u0+u1)/2;return prism(v0,v1,[(u0,e),(m,r),(u1,e)])
def gable2(u0,u1,v0,v1,e,r):m=(v0+v1)/2;return prism2(u0,u1,[(v0,e),(m,r),(v1,e)])
def hip(u0,u1,v0,v1,e,r,i):
 """Hipped roof, ridge along u. i insets both ends of the ridge."""
 m=(v0+v1)/2;a,b=(u0+i,m,r),(u1-i,m,r);return [[(u0,v0,e),(u1,v0,e),b,a],[(u0,v0,e),(u0,v1,e),a],[(u0,v1,e),(u1,v1,e),b,a],[(u1,v0,e),(u1,v1,e),b]]
def pyramid(u0,u1,v0,v1,e,r):p=((u0+u1)/2,(v0+v1)/2,r);c=[(u0,v0,e),(u1,v0,e),(u1,v1,e),(u0,v1,e)];return [[c[i],c[(i+1)%4],p] for i in range(4)]
class stick(tuple):
 """An upright or round part that keeps its shape: outline in pixels, then the point it stands on."""
 def __new__(s,foot,*p):o=super().__new__(s,p);o.foot=foot;return o
P=lambda *a:sum(a,[])
SHAPES={
'013':((5,500),(450,597),(598,505),P(box(0,1,0,1,0,368),box(.15,.85,.4,.6,368,500)),[]),
# Pixel art pieces of art/pixel/pieces
'armchair':((60,530),(295,595),(435,515),P(box(-.06,1.06,-.06,1.06,0,250),box(-.1,1.08,.72,1.1,250,505)),[]),
'cart':((40,540),(185,592),(435,480),P(box(0,1,0,1,0,310),prism(-.05,1.02,[(-.14,308),(.15,352),(.45,415),(.75,405),(1.16,328)])),[]),
'wagon':((95,535),(235,600),(560,450),P(box(0,1,0,1,0,205),prism(.03,1.02,[(-.03,200),(-.03,325),(.2,420),(.48,442),(.8,400),(1.02,300),(1.02,200)])),[])}
# These have gaps you can look through. All others are filled where the new angle opens a crack.
OPEN='cart wagon 013'.split()
# Every home upgrade has to stand taller than the last.
TALL={}
BEHIND=[]
def round_(p,width,depth,w,L,skip=0.):
 """A round piece has no edges to line up. It only gets its size and its center on the ground.
 width and depth are in units, skip is a step in front of it."""
 h_,w_=p.shape[:2];up=(p[...,3]>110);xs=np.nonzero(up.any(0))[0];ys=np.nonzero(up.any(1))[0];u=width/(xs.max()+1-xs.min());hu=h_*u;sc=.94*w/max(hu,w_*u);k=u*sc;im=Image.fromarray(p).convert('RGBa').resize((round(w_*k),round(h_*k)),Image.LANCZOS).convert('RGBA');o=Image.new('RGBA',(w,w));x=(w-im.width)//2;y=w-im.height-2;o.paste(im,(x,y))
 return o,[round((x+(xs.min()+xs.max()+1)/2*k)/w,6),round((y+(ys.max()+1)*k-(depth/2*S38+skip)*sc)/w,6),round(sc*L/w,6)]
def lib():
 so=here/'work/raster.so';so.parent.mkdir(exist_ok=True)
 if not so.exists():subprocess.run(['gcc','-O3','-ffast-math','-march=native','-shared','-fPIC',str(here/'raster.c'),'-o',str(so),'-lm'],check=True)
 return ctypes.CDLL(str(so))
def draw(key,p,W,D,H,w,L=1.):
 """Redraws painting p with a base of W by D. Returns the picture, the anchor and scale for the
 metadata, and the base corners in the picture. H is the height of the old model."""
 A,C,B,faces,sticks=SHAPES[key];q=600/max(p.shape[:2]);A,C,B=[np.array(v,float)/q for v in(A,C,B)];a=p[...,3]>110;h_,w_=a.shape;yy,xx=np.mgrid[0:h_,0:w_];X=xx+.5;Y=yy+.5
 U,V=A-C,B-C;src=lambda g:C+g[...,:1]*U+g[...,1:2]*V+g[...,2:]*np.array([0,-1.])
 pos=np.zeros((h_,w_,3));best=np.full((h_,w_),-1e9);who=np.zeros((h_,w_),int)-1;maps=[]
 for i,f in enumerate(faces):
  g=np.array(f,float);g[:,2]/=q;e=g-g[0];n=np.cross(e[1],e[2] if len(e)>2 else e[1])
  s=src(g);j=2;E=np.stack([s[1]-s[0],s[j]-s[0]],1)
  if abs(np.linalg.det(E))<1:maps.append(None);continue
  I=np.linalg.inv(E);G=np.stack([g[1]-g[0],g[j]-g[0]],1)@I;maps.append((g[0]-G@s[0],G));P3=maps[-1][0]+np.stack([X,Y],-1)@G.T
  ins=np.zeros((h_,w_),bool);k=len(s)
  for z in range(k):
   (x0,y0),(x1,y1)=s[z],s[(z+1)%k]
   if y0!=y1:ins^=((Y>=min(y0,y1))&(Y<max(y0,y1))&(X<x0+(Y-y0)*(x1-x0)/(y1-y0)))
  m=ins&(P3[...,2]>best);pos[m]=P3[m];best[m]=P3[...,2][m];who[m]=i
 sm=[]
 for t in sticks:
  o=np.array(t)/q;m=np.zeros((h_,w_),bool)
  for z in range(len(o)):
   (x0,y0),(x1,y1)=o[z],o[(z+1)%len(o)]
   if y0!=y1:m^=((Y>=min(y0,y1))&(Y<max(y0,y1))&(X<x0+(Y-y0)*(x1-x0)/(y1-y0)))
  sm.append(nd.binary_dilation(m,iterations=2))
 # Loose paint next to an upright part belongs to it.
 hit=who>=0
 for m in sm:
  if m.any():near=nd.distance_transform_edt(~m);m|=(~hit)&(near<16/q)&(near<=nd.distance_transform_edt(~(hit&~m)))
 # Paint beyond the solids continues the nearest face.
 _,(iy,ix)=nd.distance_transform_edt(who<0,return_indices=True);who2=who[iy,ix]
 for i,mp in enumerate(maps):
  m=(who<0)&(who2==i)
  if m.any():pos[m]=mp[0]+np.stack([X[m],Y[m]],-1)@mp[1].T
 # Units per pixel, from the width of the base.
 su=(W+D)*R2/(B[0]-A[0]);top=max(v[2] for f in faces for v in f)/q;sh=su*.97/C38*(np.clip(H/max(top*su/C38,1e-6),.9,1.12) if H else 1)*TALL.get(key,1)
 dst=lambda g:np.stack([(g[...,1]*D-g[...,0]*W)*R2,(g[...,0]*W+g[...,1]*D)*R2*S38+g[...,2]*sh*C38],-1)
 T=dst(pos);Zd=pos[...,2]*sh;chart=who2.copy()
 layers=[];cover=np.zeros((h_,w_),bool)
 for m in sm:cover|=m
 tex=np.ascontiguousarray(p[...,:3])
 if cover.any():
  # Guess the surface behind upright parts, so nothing opens when they move apart.
  hull=np.zeros((h_,w_),'u1')
  for i in range(len(faces)):
   g=np.argwhere(a&hit&~cover&(who==i))
   if len(g)>30:t=np.zeros((h_,w_),'u1');cv2.fillConvexPoly(t,cv2.convexHull(g[:,::-1].astype('i4')),1);hull|=(t>0)&(who==i)
  back=cv2.inpaint(tex.copy(),(nd.binary_dilation(cover,iterations=2)|~a).astype('u1'),4,cv2.INPAINT_TELEA);layers.append((T,Zd,(a&~cover)|(cover&((hull>0)|((key in BEHIND)&hit))),np.ascontiguousarray(back)))
 else:layers.append((T,Zd,a,tex))
 for i,(t,m) in enumerate(zip(sticks,sm)):
  if len(t.foot)==3:g=np.array([*t.foot[:2],t.foot[2]/q]);f0=src(g[None])[0]
  else:f0=np.array(t.foot,float)/q;g=pos[min(h_-1,int(f0[1])),min(w_-1,int(f0[0]))]
  e=dst(g);T2=np.stack([e[0]+(X-f0[0])*su,e[1]-(Y-f0[1])*sh*C38],-1);layers.append((T2,g[2]*sh+(f0[1]-Y)*sh+(2+i)*su,m&a,tex))
 # Draw the pixel mesh four times larger, then shrink it.
 k=4;pts=np.concatenate([l[0][l[2]] for l in layers]);lo,hi=pts.min(0),pts.max(0);base=dst(np.array([[1,0,0],[0,0,0],[0,1,0],[1,1,0]],float));lo=np.minimum(lo,base.min(0));hi=np.maximum(hi,base.max(0));sc=.94*w/max(hi-lo);org=np.array([w/2-(lo[0]+hi[0])/2*sc,w/2+(lo[1]+hi[1])/2*sc]);to=lambda t:np.stack([org[0]+t[...,0]*sc,org[1]-t[...,1]*sc],-1)
 M=w*k;out=np.zeros((M,M,4),'u1');rid=np.zeros((M,M),'u1');deep=np.full((M,M),-1e8,'f4');idx=np.arange(h_*w_).reshape(h_,w_);c=[(slice(0,-1),slice(0,-1)),(slice(0,-1),slice(1,None)),(slice(1,None),slice(1,None)),(slice(1,None),slice(0,-1))];z=lambda v:v.ctypes.data_as(ctypes.c_void_p)
 for n,(T,Zd,a,tex) in enumerate(layers):
  S=to(T)*k-.5;same=np.all([a[j] for j in c],0);ext=np.max([np.abs(S[c[0]]-S[j]).max(-1) for j in c[1:]],0);step=max(3*su*sc*k,2.5);same&=ext<step*2.2
  F=np.concatenate([np.stack([idx[c[0]][same],idx[c[1]][same],idx[c[2]][same]],1),np.stack([idx[c[0]][same],idx[c[2]][same],idx[c[3]][same]],1)]).astype('i4')
  if not len(F):continue
  Pq=np.ascontiguousarray(np.c_[S.reshape(-1,2),Zd.ravel()],'f4');N=np.zeros_like(Pq);N[:,2]=1;uv=np.ascontiguousarray(np.c_[X.ravel()/w_,Y.ravel()/h_],'f4');fl=np.full(h_*w_,-1,'i4');reg=np.ones((h_,w_),'u1');Z=np.empty((M,M),'f4');o=np.empty((M,M,4),'u1');r=np.empty((M,M),'u1')
  lib().raster(len(F),z(F),z(Pq),z(N),z(uv),z(fl),w_,h_,z(tex),z(reg),M,M,z(Z),z(o),z(r))
  put=(r>0) if n else r>0;out[put]=o[put];rid[put]=1
 on=rid>0;pad=np.pad(on,16);cl=nd.binary_closing(pad,nd.generate_binary_structure(2,2),iterations=5 if key in OPEN else 9)[16:-16,16:-16];cl=cl if key in OPEN else nd.binary_fill_holes(cl|on);iy,ix=nd.distance_transform_edt(~on,return_distances=False,return_indices=True);out=out[iy,ix];out[...,3]=np.where(cl|on,255,0)
 im=Image.fromarray(out).convert('RGBa').resize((w,w),Image.BOX).convert('RGBA');mid=to(dst(np.array([[.5,.5,0.]])))[0]
 return im,[round(float(mid[0]/w),6),round(float(mid[1]/w),6),round(float(sc*L/w),6)],to(base),su/ (sh)
