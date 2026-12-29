"""Folds a drawing over simple flat faces, like a paper model.

Every face lists its corners twice: where they are in the drawing (pixels of the cut-out scaled
to 600) and where they are on the piece, as (u,v,h). u runs from the front corner to the left one,
v to the right one, both 0 to 1. h is the height in the same pixels. Straight lines stay straight."""
import numpy as np,cv2
from PIL import Image
S38=np.sin(np.radians(38));C38=np.cos(np.radians(38));R2=np.sqrt(.5)
class Paper:
 """A, C and B are the left, front and right corner on the ground, in the drawing."""
 def __init__(s,A,C,B):s.A,s.C,s.B=[np.array(q,float) for q in(A,C,B)];s.faces=[];s.sticks=[];s.masks={}
 def front(s,x,y,v=0):
  """The point of the front plane that is drawn at x,y."""
  g=s.C+v*(s.B-s.C);u=(g[0]-x)/(s.C[0]-s.A[0]);return(u,v,g[1]+u*(s.A[1]-s.C[1])-y)
 def face(s,px,at,only=None,never=None):
  """only and never are outlines in the drawing: what this face takes, and what it leaves out."""
  s.faces.append((px,at));s.masks[len(s.faces)-1]=(only,never);return s
 def roof(s,L,F,R,K,t,h,u0=-.02,u1=1.02,v0=-.02,v1=1.02):
  """A flat lid: corners of its top in the drawing, thickness t, height h of its underside."""
  dn=lambda p:(p[0],p[1]+t);s.face([L,F,dn(F),dn(L)],[(u1,v0,h+t),(u0,v0,h+t),(u0,v0,h),(u1,v0,h)]);s.face([F,R,dn(R),dn(F)],[(u0,v0,h+t),(u0,v1,h+t),(u0,v1,h),(u0,v0,h)]);return s.face([L,F,R,K],[(u1,v0,h+t),(u0,v0,h+t),(u0,v1,h+t),(u1,v1,h+t)])
def models():
 M={}
 p=M['aquarium']=Paper((2,513),(325,600),(457,527))
 p.face([(2,312),(325,405),(325,600),(2,513)],[(1,0,200),(0,0,200),(0,0,0),(1,0,0)]).face([(325,405),(457,320),(457,527),(325,600)],[(0,0,200),(0,1,200),(0,1,0),(0,0,0)])
 p.face([(2,318),(325,412),(457,327),(134,233)],[(1,0,200),(0,0,200),(0,1,200),(1,1,200)])
 p.face([(20,106),(323,206),(323,404),(20,311)],[(.97,.03,397),(.02,.03,397),(.02,.03,200),(.97,.03,200)]).face([(323,206),(441,146),(441,323),(323,404)],[(.02,.03,397),(.02,.97,397),(.02,.97,200),(.02,.03,200)])
 p.roof((12,80),(325,180),(449,110),(150,2),27,396)
 p=M['piano']=Paper((8,492),(335,600),(486,520));k=.4
 p.face([(1,262),(330,378),(336,600),(8,492)],[(1,0,226),(0,0,226),(0,0,0),(1,0,0)]).face([(330,378),(395,340),(395,567),(336,600)],[(0,0,226),(0,k,226),(0,k,0),(0,0,0)])
 p.face([(1,262),(330,378),(395,340),(58,228)],[(1,0,226),(0,0,226),(0,k,226),(1,k,226)])
 p.face([(58,97),(395,215),(395,340),(58,228)],[(1,k,356),(0,k,356),(0,k,226),(1,k,226)]).face([(395,215),(475,170),(486,520),(395,567)],[(0,k,356),(0,1,356),(0,1,0),(0,k,0)])
 p.roof((49,72),(380,197),(486,135),(160,0),26,355,v0=.35)
 p=M['stove']=Paper((3,527),(228,600),(405,506))
 p.face([(12,222),(230,303),(228,600),(1,527)],[(1,0,296),(0,0,296),(0,0,0),(1,0,0)]).face([(230,303),(394,220),(406,506),(228,600)],[(0,0,296),(0,1,296),(0,1,0),(0,0,0)])
 p.roof((10,195),(230,275),(394,193),(174,113),30,295,-.03,1.03,-.03,1.03)
 p.sticks.append(([(146,15),(205,-5),(260,15),(260,108),(284,138),(284,172),(250,205),(205,214),(160,205),(124,172),(124,138),(146,108)],(205,172),(.57,.57,325)))
 p=M['wardrobe']=Paper((5,520),(298,600),(397,540));side=(101,-60)
 top=[(6,88),(50,90),(92,72),(130,54),(160,50),(188,58),(215,82),(245,122),(270,146),(300,160)]
 for a,b in zip(top,top[1:]):
  ga,gb=[p.front(*q) for q in(a,b)];p.face([a,b,(b[0],600-80*gb[0]),(a[0],600-80*ga[0])],[ga,gb,(gb[0],0,0),(ga[0],0,0)])
  p.face([a,b,(b[0]+side[0]*.45,b[1]+side[1]*.45),(a[0]+side[0]*.45,a[1]+side[1]*.45)],[ga,gb,(gb[0],1.03,gb[2]),(ga[0],1.03,ga[2])])
 p.face([(300,160),(401,98),(397,540),(298,600)],[(-.01,0,440),(-.01,1.03,440),(0,1,0),(0,0,0)])
 p=M['oldbarn']=Paper((28,500),(350,600),(580,464))
 L,k1,r,k2,E=(36,300),(74,196),(181,142),(292,256),(353,408);q={L:(.99,-.03,196),k1:(.85,-.03,322),r:(.515,-.03,402),k2:(.18,-.03,322),E:(-.02,-.03,186)}
 for a,b in((L,k1),(k1,r),(r,k2),(k2,E)):
  ga,gb=q[a],q[b];p.face([a,b,(b[0],600-100*(350-b[0])/322),(a[0],600-100*(350-a[0])/322)],[ga,gb,(min(1,max(0,gb[0])),0,0),(min(1,max(0,ga[0])),0,0)])
 rb,kb,eb=(436,2),(530,130),(592,268);far=lambda g:(g[0],1.03,g[2])
 p.face([r,k2,kb,rb],[q[r],q[k2],far(q[k2]),far(q[r])]).face([k2,E,eb,kb],[q[k2],q[E],far(q[E]),far(q[k2])])
 # The far side of the roof takes the tiles of the near side.
 p.face([r,k2,kb,rb],[q[r],q[k1],far(q[k1]),far(q[r])])
 p.face([(350,402),(578,282),(580,464),(350,600)],[(0,0,196),(0,1,196),(0,1,0),(0,0,0)])
 p=M['bathtub']=Paper((-92,570),(202,673),(629,417));at=lambda u,v,h:tuple(p.C+u*(p.A-p.C)+v*(p.B-p.C)-[0,h])
 rim=[(0,305),(5,285),(40,262),(290,122),(330,108),(430,118),(500,152),(530,185),(532,228),(512,254),(232,398),(180,414),(110,410),(50,384),(3,348)]
 # The sides stand on the feet, the rim reaches past them.
 for q in([(1.1,.21),(.17,.21)],[(.17,.21),(.17,1.1)]):
  c=[(*q[0],228),(*q[1],228),(*q[1],-8),(*q[0],-8)];p.face([at(*g) for g in c],c,never=rim)
 c=[(1,0,231),(0,0,231),(0,1,231),(1,1,231)];p.face([at(*g) for g in c],c,only=rim)
 p.sticks.append(([(262,95),(285,66),(300,0),(345,-5),(385,0),(400,70),(425,62),(472,85),(468,110),(452,160),(420,160),(405,142),(355,147),(332,130),(327,147),(292,147),(290,112)],(372,138),(.5,.93,231)))
 return M
def draw(key,p,W,D,w,L=1.,tall=1.,ss=4):
 """Returns the picture, and the anchor and scale for the metadata, like align.draw."""
 m=models()[key];q=600/max(p.shape[:2]);su=(W+D)*R2/(m.B[0]-m.A[0]);sh=su*tall
 pos=lambda g:np.array([(g[1]*D-g[0]*W)*R2,(g[0]*W+g[1]*D)*R2*S38+g[2]*sh*C38,g[2]*sh*S38-(g[0]*W+g[1]*D)*R2*C38])
 stick=[(np.array(o,float)/q,np.array(f,float)/q,pos(at)) for o,f,at in m.sticks]
 all_=[pos(g) for _,at in m.faces for g in at]
 for o,f,c in stick:all_+=[np.array([c[0]+(x-f[0])*q*su,c[1]-(y-f[1])*q*sh*C38,0]) for x,y in o]
 all_=np.array(all_);lo,hi=all_[:,:2].min(0),all_[:,:2].max(0);sc=.94*w/max(hi-lo);org=np.array([w/2-(lo[0]+hi[0])/2*sc,w/2+(lo[1]+hi[1])/2*sc]);n=w*ss
 tex=p.astype('f4').copy();on=(tex[...,3:]>110).astype('f4');body=np.dstack([tex[...,:3]*on,on])
 if stick:
  # What is behind an upright part is guessed from around it.
  h=np.zeros(p.shape[:2],'u1')
  for o,_,_ in stick:cv2.fillPoly(h,[o.round().astype('i4')],1)
  h=cv2.dilate(h,np.ones((5,5),'u1'));flat=cv2.inpaint(p[...,:3].copy(),(h|(on[...,0]==0)).astype('u1'),5,cv2.INPAINT_TELEA);fill=np.zeros_like(h)
  for px,_ in m.faces:cv2.fillPoly(fill,[(np.array(px,float)/q).round().astype('i4')],1)
  o2=np.where(h>0,fill,on[...,0]);body=np.dstack([np.where((h>0)[...,None],flat,p[...,:3])*o2[...,None],o2]).astype('f4')
 out=np.zeros((n,n,4),'f4');Z=np.full((n,n),-1e9,'f4');yy,xx=np.mgrid[0:n,0:n].astype('f4')
 for i,(px,at) in enumerate(m.faces):
  c=np.array([pos(g) for g in at]);s=np.c_[(org[0]+c[:,0]*sc)*ss-.5,(org[1]-c[:,1]*sc)*ss-.5].astype('f4');s0=(np.array(px,float)/q-.5).astype('f4')
  if abs(cv2.contourArea(s))<4:continue
  H=cv2.getPerspectiveTransform(s0,s);src=body
  for z,poly in enumerate(m.masks[i]):
   if poly:g=np.zeros(p.shape[:2],'f4');cv2.fillPoly(g,[(np.array(poly,float)/q).round().astype('i4')],1.);src=src*(g if z==0 else 1-g)[...,None]
  k=cv2.warpPerspective(src,H,(n,n),flags=cv2.INTER_LINEAR);a=np.zeros((n,n),'u1');cv2.fillPoly(a,[s.round().astype('i4')],1)
  P=np.linalg.lstsq(np.c_[s,np.ones(4)],c[:,2],rcond=None)[0];z=P[0]*xx+P[1]*yy+P[2];g=(a>0)&(k[...,3]>.5)&(z>Z-1e-4);out[g]=k[g]/k[g][:,3:];Z[g]=z[g]
 for o,f,c in stick:
  a=np.zeros(p.shape[:2],'u1');cv2.fillPoly(a,[o.round().astype('i4')],1);k0=np.dstack([tex[...,:3],np.full(p.shape[:2],1.,'f4')])*(a[...,None]*on);kx=q*su*sc*ss;ky=q*sh*C38*sc*ss
  k=cv2.warpAffine(k0,np.array([[kx,0,(org[0]+c[0]*sc)*ss-f[0]*kx],[0,ky,(org[1]-c[1]*sc)*ss-f[1]*ky]]),(n,n));g=k[...,3]>.5;out[g]=k[g]/k[g][:,3:]
 r=cv2.resize(out,(w,w),interpolation=cv2.INTER_AREA);a=r[...,3:];im=Image.fromarray(np.dstack([(r[...,:3]/np.maximum(a,.004)).clip(0,255),a*255]).round().astype('u1'),'RGBA');g=pos((.5,.5,0))
 return im,[round(float((org[0]+g[0]*sc)/w),6),round(float((org[1]-g[1]*sc)/w),6),round(float(sc*L/w),6)]
