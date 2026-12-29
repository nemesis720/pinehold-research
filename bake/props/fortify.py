"""Generate a shared depth-tested atlas of joined walls from the wall set of reference/garden.py.
Run  python3 ../reference/walls.py  first.

World X goes down-right and Z goes down-left. Each connected side extends
past the exact 12-unit half cell by a bevel allowance. Clamp only at junctions,
where the central pier covers the cut surface. One view per unique topology.
"""
from project import run,frame,rx,ry,np,Path,json
from math import sin,cos,pi
import subprocess
W=176
dest=Path('../../game/media')
materials=['stone','iron','thorn','log','rail','stoneBarbs','ironBarbs']
# A component is (packed position/normal/uv, triangle indices).
def merge(parts):
 parts=list(parts)
 count=0;v=[];f=[]
 for vs,fs in parts:
  v.append(vs);f.append(fs+count);count+=len(vs)
 return np.vstack(v),np.vstack(f).astype('<i4')

def surface(points,faces,colors):
 out=[];F=[]
 for j,face in enumerate(faces):
  q=np.asarray([points[k] for k in face])
  n=np.cross(q[1]-q[0],q[2]-q[0]);n/=max(np.linalg.norm(n),1e-8)
  col=colors[j%len(colors)]
  a=len(out)
  for pt in q:out.append([*pt,*n,-int(col,16),0])
  for k in range(2,len(q)):F.append([a,a+k-1,a+k])
 return np.array(out,dtype=float),np.array(F)

def block(x,y,z,w,h,d,color,bevel=.18):
 # Small chamfer keeps silhouette legible at mobile scale.
 a=w*.5;b=d*.5;r=min(a*.45,b*.45,bevel)
 ring=[(-a+r,-b),(-a,-b+r),(-a,b-r),(-a+r,b),(a-r,b),(a,b-r),(a,-b+r),(a-r,-b)]
 pts=[(x+u,Y,z+v) for Y in (y,y+h) for u,v in ring]
 return surface(pts,[[8+k for k in range(8)],list(reversed(range(8)))]+[[k,(k+1)%8,8+(k+1)%8,8+k] for k in range(8)],[color])

def point(x,y,z,r,h,color):
 pts=[(x+r*cos(-i*pi/3),y,z+r*sin(-i*pi/3)) for i in range(6)]+[(x,y+h,z)]
 return surface(pts,[[k,(k+1)%6,6] for k in range(6)],[color])

def turn(part,t):
 v,f=part;u=v.copy();R=ry(t).T
 u[:,:3]=v[:,:3]@R;u[:,3:6]=v[:,3:6]@R
 return u,f

def crop(part,side,cut):
 # Keep the requested local half. Terminate triangles inside the joint.
 u,f=part;v=u.copy();inside=v[:,2]*side>=cut
 f=f[inside[f].any(axis=1)]
 v[~inside,2]=side*cut
 ids,ix=np.unique(f,return_inverse=True)
 return v[ids],ix.reshape(-1,3)

def source():
 z=np.load('cache/walls.npz');data={}
 for k in range(6):
  ids,f=np.unique(z['f'][z['k']==k],return_inverse=True);v=z['v'][ids].copy();v[:,0]-=40*k;v[:,1]-=v[:,1].min();data[k]=np.column_stack((v,z['n'][ids],z['u'][ids])),f.reshape(-1,3)
 return data

def trap(m,steel):
 out=[m]
 # Riveted bindings on all four corners.
 for x in [-9.7,9.7]:
  for z in [-9.7,9.7]:
   out+=[block(x,.06,z,4.45,4.9,4.45,'69483e',.55),block(x,4.96,z,4.16,.52,4.16,'b4886c',.43),
         point(x,5.48,z,1.05,.7,'e9c697')]
   for dx,dz in [(np.sign(x)*2.2,0),(0,np.sign(z)*2.2)]:
    out.append(block(x+dx,1.97,z+dz,1.2,1.35,1.2,'dfa871',.43))
 if steel:
  for x in (-6.7,0,6.7):
   for z in (-6.7,0,6.7):
    out+=[point(x,5.6,z,2.7,8.3,'c3d8e7'),block(x,5.2,z,5.15,.84,5.15,'596173',.5)]
 return merge(out)

def bed(level):
 """The third and fourth spike trap, built without the painted wooden tray."""
 rim,face,cap,floor,stud=[('6d7690','4b5269','a9b5cf','352f42','f0c65c'),('54304a','3b2238','e0a63c','241523','ffde7a')][level]
 out=[block(0,0,0,21,1.6,21,floor,.3)]
 for q in(-10.2,10.2):out+=[block(q,.2,0,2.6,4.6,20,face,.4),block(q,4.8,0,2.9,.7,20,rim,.3),block(0,.2,q,20,4.6,2.6,face,.4),block(0,4.8,q,20,.7,2.9,rim,.3)]
 for x in(-10,10):
  for z in(-10,10):out+=[block(x,0,z,4.6,6.4,4.6,face,.55),block(x,6.4,z,4.9,1.1,4.9,cap,.5),point(x,7.5,z,1.5,2.6,stud)]
 if level==0:
  for x in(-6.4,0,6.4):
   for z in(-6.4,0,6.4):
    out+=[block(x,1.4,z,4.2,1.6,4.2,'4b5269',.5),point(x,2.8,z,2.1,12.5,'dbe7f3'),point(x,11.2,z,.95,4.3,'e2574a')]
    # Two barbs that hold on to whatever steps in.
    out+=[block(x+1.5,7,z,2.6,.9,.9,'b9c7da',.2),block(x-1.5,8.6,z,2.6,.9,.9,'b9c7da',.2),block(x,6.2,z+1.5,.9,.9,2.6,'b9c7da',.2)]
 else:
  for i,(x,z) in enumerate([(-7,-7),(0,-7.4),(7,-7),(-3.6,-3.6),(3.6,-3.6),(-7.4,0),(0,0),(7.4,0),(-3.6,3.6),(3.6,3.6),(-7,7),(0,7.4),(7,7)]):
   h=17 if i==6 else 13.5+(i%3);c=['c83a4c','e2574a','a92b48'][i%3]
   out+=[point(x,1.4,z,2.7,h,c),point(x,1.4+h*.62,z,1.15,h*.42,'ffd27a'),point(x+1.6,1.2,z+1.2,1.2,5,'7a2440')]
 return merge(out)

def pier(kind,barbs):
 wood=kind not in ('stone','iron')
 h,w,c,trim,cap={'iron':(22.,10.35,'5e5158','483e44','93828a'),
                  'stone':(19.3,8.7,'7f6a6e','5f4c52','dc9f58'),
                  'log':(19.8,7.3,'ac5523','85431e','ed9845')}.get(kind,(17.9,5.6,'a95626','773821','df923d'))
 out=[block(0,0,0,w,h,w,c,.55)]
 if kind=='stone':
  for y in [4.7,9.4,14.1]:
   out.append(block(0,y,0,w+.05,.34,w+.05,trim))
 for y in [0,h-2.5]:
  out.append(block(0,y,0,w+.45,1.28,w+.45,trim,.5))
 out.append(block(0,h-1.45,0,w+.8,2.05,w+.8,cap,.64))
 if kind=='log':out.append(point(0,h+.56,0,4.7,3.75,'ffc46a'))
 if kind in ('iron','thorn') or barbs:out.append(point(0,h+.58,0,1.6,3.15,'d6c8b2'))
 return out

def wall(m,style,mask):
 barbs=style.endswith('Barbs');kind=style.removesuffix('Barbs')
 src=m[{'stone':0,'iron':1,'thorn':2,'log':3,'rail':5}[kind]]
 # Every mask uses the very same two local axes. For both rotations local
 # +Z points in the negative world direction (north or west).
 bend=(mask&5 and mask&10)
 parts=[]
 for positive,negative,turns in [(4,1,180),(2,8,-90)]:
  plus=bool(mask&positive);minus=bool(mask&negative)
  if not (plus or minus):continue
  half=bend and not(plus and minus)
  arm=crop(src,-1 if plus else 1,-.35) if half else src
  parts.append(turn(arm,turns))
  if barbs:
   lo,hi=((-12.5 if plus or not bend else 0),(12.5 if minus or not bend else 0))
   h=18.74 if kind=='stone' else 20.18
   parts.append(turn(block(0,h,(lo+hi)/2,1.9,1.03,hi-lo,'54434a'),turns))
   for k in range(-10,12,4):
    if lo<k<hi and (not bend or abs(k)>4.8):
     parts.append(turn(point(0,h+.9,k,1.16,3.6,'d5cabc'),turns))
 if bend:parts+=pier(kind,barbs)
 return merge(parts)

def build():
 data=source()
 lookup={};cells=[]
 with run(6) as proc,open('cache/defenses.rgba','wb') as stream:
  def add(key,part):
   v,f=part
   pixels,(ax,ay,scale)=frame(proc,v[:,:3],v[:,3:6],v[:,6:8],f,rx(38)@ry(-45),W,3)
   lookup[key]=dict(i=len(cells),ax=round(ax,7),ay=round(ay,7),side=round(1/scale,6))
   stream.write(pixels);cells.append(key)
  for style in materials:
   for mask in [5,10,3,6,9,12,7,11,13,14,15]:
    add(style+str(mask),wall(data,style,mask))
  add('spikes',trap(data[4],False));add('steelSpikes',trap(data[4],True))
  proc.stdin.close();proc.wait()
 Path('cache/defenses.json').write_text(json.dumps(dict(size=W,cols=10,frames=lookup),separators=(',',':')))
 subprocess.run(['node','fortify.cjs'],check=True)
def upgrades():
 """Adds the two upper traps to the finished atlas. They need nothing from the wall set."""
 from PIL import Image
 meta=json.loads((dest/'defenses.json').read_text());cols=meta['cols'];names=['hookedSpikes','thornBed'];first=meta['frames']['steelSpikes']['i']+1
 im=Image.open(dest/'defenses.webp').convert('RGBA');rows=-(-(first+2)//cols);out=Image.new('RGBA',(W*cols,W*rows));out.paste(im.crop((0,0,im.width,min(im.height,out.height))))
 with run(6) as proc:
  for k,name in enumerate(names):
   v,f=bed(k);px,(ax,ay,scale)=frame(proc,v[:,:3],v[:,3:6],v[:,6:8],f,rx(38)@ry(-45),W,3);i=first+k
   out.paste(Image.frombytes('RGBA',(W,W),px),(i%cols*W,i//cols*W));meta['frames'][name]=dict(i=i,ax=round(ax,7),ay=round(ay,7),side=round(1/scale,6))
  proc.stdin.close();proc.wait()
 out.save(dest/'defenses.webp',quality=90,alpha_quality=100,method=6);(dest/'defenses.json').write_text(json.dumps(meta,separators=(',',':')))
if __name__=='__main__':
 import sys
 if 'upgrades' not in sys.argv:build()
 upgrades()
