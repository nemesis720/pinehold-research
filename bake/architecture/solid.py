"""Flat-colored building parts for the prop renderer: boxes, gables and round towers.

Colors are 0-255 RGB. X runs along the front, Y is up and the front faces +Z.
"""
import numpy as np
class Solid:
 def __init__(self,seed=7):
  self.V=[];self.N=[];self.U=[];self.F=[];self.k=0;self.rng=np.random.default_rng(seed)
 def tone(self,c,k=8):
  d=int(self.rng.integers(-k,k+1));return [int(np.clip(v+d,1,254)) for v in c]
 def poly(self,pts,col):
  p=np.array(pts,dtype=float);n=np.cross(p[1]-p[0],p[2]-p[0]);n=n/max(np.linalg.norm(n),1e-9)
  m=len(p);self.V.append(p);self.N.append(np.tile(n,(m,1)))
  self.U.append(np.tile([-float(int(col[0])*65536+int(col[1])*256+int(col[2])),0],(m,1)))
  self.F.extend([[self.k,self.k+i,self.k+i+1] for i in range(1,m-1)]);self.k+=m
 def box(self,x0,x1,y0,y1,z0,z1,col):
  a,b,c,d=(x0,z0),(x1,z0),(x1,z1),(x0,z1)
  self.poly([(p[0],y1,p[1]) for p in (d,c,b,a)],col);self.poly([(p[0],y0,p[1]) for p in (a,b,c,d)],col)
  for p,q in ((d,c),(c,b),(b,a),(a,d)):
   self.poly([(p[0],y0,p[1]),(q[0],y0,q[1]),(q[0],y1,q[1]),(p[0],y1,p[1])],col)
 def gable(self,x0,x1,y0,y1,z0,z1,roof,wall,along='x',over=0):
  """Pitched roof. The ridge runs along x or z."""
  t=1.6
  if along=='x':
   m=(z0+z1)/2;a,b=x0-over,x1+over
   self.poly([(x0,y0,z1),(x0,y1-t,m),(x0,y0,z0)],wall);self.poly([(x1,y0,z0),(x1,y1-t,m),(x1,y0,z1)],wall)
   f=lambda x,z,y:(x,y,z)
   e0,e1=z0-over,z1+over
  else:
   m=(x0+x1)/2;a,b=z0-over,z1+over
   self.poly([(x0,y0,z1),(x1,y0,z1),(m,y1-t,z1)],wall);self.poly([(x1,y0,z0),(x0,y0,z0),(m,y1-t,z0)],wall)
   f=lambda x,z,y:(z,y,x)
   e0,e1=x0-over,x1+over
  slope=(y1-y0)/((e1-e0)/2-over) if over else (y1-y0)/((e1-e0)/2)
  lo=y0-slope*over
  rows=5;n=max(3,int(round((b-a)/9)))
  for side,e in ((1,e1),(-1,e0)):
   for i in range(rows):
    u,v=i/rows,(i+1)/rows
    z_a,y_a=e+(m-e)*u,lo+(y1-lo)*u;z_b,y_b=e+(m-e)*v,lo+(y1-lo)*v
    for j in range(n):
     p,q=a+(b-a)*j/n,a+(b-a)*(j+1)/n;h=.55+.5*((i+j)%2)
     pts=[f(p,z_a,y_a+h),f(q,z_a,y_a+h),f(q,z_b,y_b+h),f(p,z_b,y_b+h)]
     if (side<0)!=(along=='z'):pts=pts[::-1]
     self.poly(pts,self.tone(roof,11))
   under=[f(a,e,lo-t),f(b,e,lo-t),f(b,m,y1-t),f(a,m,y1-t)]
   self.poly(under if (side<0)!=(along=='z') else under[::-1],[int(c*.6) for c in roof])
   edge=[f(a,e,lo-t),f(b,e,lo-t),f(b,e,lo+.6),f(a,e,lo+.6)]
   self.poly(edge if (side>0)!=(along=='z') else edge[::-1],[int(c*.72) for c in roof])
   for x,flip in ((a,0),(b,1)):
    q=[f(x,e,lo-t),f(x,e,lo+.8),f(x,m,y1+.8),f(x,m,y1-t)]
    if bool(flip)==(side>0):q=q[::-1]
    if along=='z':q=q[::-1]
    self.poly(q,[int(c*.72) for c in roof])
 def tube(self,x,z,y0,y1,r0,r1,col,n=16,cap=True,k=6):
  a=np.arange(n+1)/n*2*np.pi;c,s=np.cos(a),np.sin(a)
  for i in range(n):
   self.poly([(x+r0*c[i],y0,z+r0*s[i]),(x+r1*c[i],y1,z+r1*s[i]),(x+r1*c[i+1],y1,z+r1*s[i+1]),(x+r0*c[i+1],y0,z+r0*s[i+1])],self.tone(col,k))
  if cap and r1>.01:self.poly([(x+r1*c[i],y1,z+r1*s[i]) for i in range(n-1,-1,-1)],col)
 def data(self):
  return np.concatenate(self.V),np.concatenate(self.N),np.concatenate(self.U),np.array(self.F,dtype='<i4')
