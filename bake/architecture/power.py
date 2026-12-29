"""Version 7: the winch yard and the things that fill the rooms and shelves.
Run  python3 bake/architecture/power.py [names]  then npm run build."""
import os,sys
only=sys.argv[1:];os.chdir(os.path.dirname(os.path.abspath(__file__)));sys.path.insert(0,'.')
from realm import *
from PIL import Image
BR,BRD=[172,84,58],[126,58,46];BLUE,BLUEL=[44,86,168],[92,150,226];WHITE=[240,244,244];MINT=[74,178,120];COAL=[46,42,54];HAY,HAYD=[232,190,92],[190,140,58];BRASS=[214,158,66];VIOLET=[126,92,176]
def bricks(s,x0,x1,y0,y1,z0,z1,c=BR,h=4):
 n=int(round((y1-y0)/h))
 for i in range(n):s.box(x0,x1,y0+i*h+.12,y0+(i+1)*h-.12,z0,z1,s.tone(c,9))
def heap(s,cx,cz,r,c,n=16,seed=3):
 rng=np.random.default_rng(seed)
 for i in range(n):
  a,d=rng.uniform(0,6.28),r*rng.uniform(0,.85)**.6;h=(r-d)*.62;q=rng.uniform(1.5,2.6)
  s.box(cx+d*np.cos(a)-q,cx+d*np.cos(a)+q,0,h+q,cz+d*np.sin(a)-q,cz+d*np.sin(a)+q,s.tone(c,12))
def winchyard():
 s=Solid(72);s.box(-34,34,0,1.6,-34,34,[150,112,78])
 rng=np.random.default_rng(5)
 for i in range(34):x,z=rng.uniform(-31,31,2);r=rng.uniform(1,2.6);s.box(x-r,x+r,1.6,2.4,z-r,z+r,s.tone([128,92,66],12))
 for k in range(9):
  for x,z in((-34+k*8.5,-34),(-34+k*8.5,34),(-34,-34+k*8.5),(34,-34+k*8.5)):
   if z==34 and abs(x)<10:continue
   r=rng.uniform(2.6,3.8);s.box(x-r,x+r,0,rng.uniform(3,6.4),z-r,z+r,s.tone(ST,14))
 for x,z,y in((-24,-22,0),(-15,-23,0),(-20,-22.4,7),(24,22,0),(24,13,0),(23.6,17.6,7),(-25,22,0)):s.box(x-4.4,x+4.4,1.6+y,8.4+y,z-4,z+4,s.tone(SP,10));s.box(x-3.6,x+3.6,8.4+y,8.8+y,z-3.2,z+3.2,[196,186,176])
 return s.data()
# ---- rooms: x is the width, z the depth, drawn at a real size and then scaled to 1 ----
def jar(s,x,y,z,r,h,c,cap=W):s.tube(x,z,y,y+h,r,r*.94,c,n=8,k=5);s.tube(x,z,y+h,y+h+1.2,r*.72,r*.72,cap,n=8)
def shelfbooks(seed,cols):
 s=Solid(seed);rng=np.random.default_rng(seed);x=-5
 while x<4.4:
  w=rng.uniform(1.1,1.9);h=rng.uniform(6.4,9);c=cols[int(rng.integers(len(cols)))];b=min(x+w,5);s.box(x+.06,b-.06,0,h,-3,3,c);s.box(x+.06,b-.06,h*.68,h*.68+1,2.9,3.2,GOLD);x+=w
 return s.data()
def bookrow():return shelfbooks(5,[TEAL,RED,[202,140,60],VIOLET,[66,108,76]])
def bookrow2():return shelfbooks(12,[[72,96,160],[170,62,66],TEAL,[226,196,140],[126,74,48]])
def jars():
 s=Solid(76);jar(s,-3.2,0,.6,1.8,5.4,[214,92,72]);jar(s,.6,0,-1,1.9,6.6,[236,180,76]);jar(s,3.8,0,1,1.6,4.6,[112,170,92]);return s.data()
def basket():
 s=Solid(77);s.tube(0,0,0,4,3.6,4.8,[190,130,72],n=10,k=12);s.tube(0,0,3.4,4.4,5,5,D,n=10,cap=False)
 for x,z in((-1.9,.8),(1.7,1.2),(0,-1.8)):ball(s,x,4.8,z,2.1,[226,156,78],12,.8,8)
 return s.data()
def eggs():
 s=Solid(78);s.tube(0,0,0,2.4,3.8,5,HAYD,n=10,k=16);s.tube(0,0,2.2,3,4.9,4.7,HAY,n=10,k=14)
 for x,z in((-1.6,.6),(1.5,.9),(0,-1.4)):ball(s,x,3.8,z,1.6,[250,236,214],5,1.2,8)
 return s.data()
def sacks():
 s=Solid(79)
 for x,z,c in((-2.8,.4,[206,170,120]),(2.6,-.2,[188,148,98])):ball(s,x,3,z,3,c,8,1.1,9);s.tube(x,z,5.4,7.2,1.2,1.8,c,n=8);s.tube(x,z,5.2,5.9,1.5,1.5,RED,n=8,cap=False)
 return s.data()
def nestbox():
 s=Solid(80)
 for x in(-21,21):s.box(x-1.2,x+1.2,0,34,-8,8,W)
 s.box(-21,21,0,33,-8,-6.8,[150,96,58])
 for y in(4,18):
  s.box(-21,21,y,y+1.6,-8,8,L);s.box(-21,21,y+1.6,y+5,7,8.2,s.tone(W));s.box(-.8,.8,y+1.6,y+13,-7,7.6,W)
  for x in(-10.6,10.6):
   s.tube(x,.4,y+1.6,y+5.4,7.6,6.6,HAY,n=11,k=18)
   for i in range(9):a=i*.7;s.box(x+7*np.cos(a)-1.6,x+7*np.cos(a)+1.6,y+3.6,y+5.2,4*np.sin(a)-.8,4*np.sin(a)+.8,s.tone(HAYD,14))
   for a,b in((-2.4,1),(1.6,2.2),(.2,-1.8)):ball(s,x+a,y+6.6,b,1.9,[250,238,218],5,1.2,8)
 s.gable(-22.4,22.4,33,42,-8,8,RED,W,'x',1.4);return s.data()
def coalbin():
 s=Solid(81);s.box(-20,20,0,1.6,-8.6,8.6,W)
 for z,h in((-8,15),(8,8)):
  for y in range(0,int(h),4):s.box(-20,20,y+.2,min(y+3.8,h),z-1,z+1,s.tone(L))
 for x in(-20,20):s.box(x-1.2,x+1.2,0,12,-8.6,8.6,s.tone(W))
 rng=np.random.default_rng(2)
 for i in range(60):x,z=rng.uniform(-17.5,17.5),rng.uniform(-6,6);r=rng.uniform(1.5,2.7);y=8+3.6*(1-abs(x)/20)-z*.35;s.box(x-r,x+r,2,y+r*.6,z-r,z+r,s.tone(COAL,14))
 return s.data()
def switchboard():
 s=Solid(82);s.box(-20,20,0,5,-5,5,D);s.box(-19,19,5,42,-4,3,[92,104,120]);s.box(-20,20,42,44.4,-5,4.4,BRASS)
 for x in(-19,19):s.box(x-1.2,x+1.2,5,42,-4.4,3.8,BRASS)
 for x in(-11,0,11):
  s.box(x-4.4,x+4.4,29,38,3,4,WHITE);s.poly([(x-3,31,4.3),(x+3,31,4.3),(x+2,36.4,4.3),(x-2,36.4,4.3)],[250,232,180]);s.poly([(x-.5,31,4.6),(x+.7,31,4.6),(x+2.2,36,4.6)],RED)
 for i,x in enumerate((-14,-7,0,7,14)):s.box(x-1.5,x+1.5,23,26,3,4.2,[[96,232,132],[96,232,132],EMB,[96,232,132],RED][i]);s.box(x-1.8,x+1.8,9,20,3,3.8,IR);s.box(x-.8,x+.8,12+(i%2)*2,19,3.8,6.4,BRASS);ball(s,x,19+(i%2),6.4,1.6,RED)
 return s.data()
def boiler():
 """The generator of the powerhouse, three tiles wide and two deep."""
 s=Solid(83);s.box(-34,34,0,3,-22,22,IR)
 for x in(-24,0,20):s.box(x-3,x+3,3,10,-14,14,D)
 # The tank lies on its side, built from slats.
 n=14
 for i in range(n):
  a,b=i/n*2*np.pi,(i+1)/n*2*np.pi;p=lambda q,x,r=13:(x,22+r*np.cos(q),r*np.sin(q)-3)
  s.poly([p(a,-28),p(b,-28),p(b,16),p(a,16)],s.tone([178,66,54],8));s.poly([p(b,16),p(a,16),(16,22,-3)][::-1],[134,48,44]);s.poly([p(a,-28),p(b,-28),(-28,22,-3)][::-1],[134,48,44])
  for x in(-24,-6,12):s.poly([p(a,x-1.2,13.6),p(b,x-1.2,13.6),p(b,x+1.2,13.6),p(a,x+1.2,13.6)],BRASS)
 s.box(16,32,3,31,-14,12,BR);s.box(15,33,31,33.6,-15,13,ST);s.box(19,29,6,17,12,13.6,IR);s.box(20.4,27.6,7.4,15.6,13.2,14.2,FIRE);s.box(23.4,24.6,7.4,15.6,14,14.8,IR)
 s.tube(24,-4,33,56,4.6,4,IR,n=10);s.tube(24,-4,54,57,5.2,5.2,BRASS,n=10)
 # Flywheel and dynamo at the front.
 for i in range(16):
  a,b=i/16*2*np.pi,(i+1)/16*2*np.pi;q=lambda t,r,z:(-14+r*np.cos(t),16+r*np.sin(t),z)
  s.poly([q(a,12,18.6),q(b,12,18.6),q(b,9,18.6),q(a,9,18.6)][::-1],BRASS);s.poly([q(a,12,18.6),q(a,12,15),q(b,12,15),q(b,12,18.6)][::-1],[150,104,46])
 for a in(0,1.05,2.1):
  c,d=np.cos(a)*9.4,np.sin(a)*9.4;e,f=-np.sin(a)*1,np.cos(a)*1;s.poly([(-14+c+e,16+d+f,18),(-14-c+e,16-d+f,18),(-14-c-e,16-d-f,18),(-14+c-e,16+d-f,18)],BRASS)
 s.box(-2,12,3,14,13,21,[70,120,128]);s.box(-1,11,14,16,14,20,BRASS)
 for x in(1.6,5,8.4):s.box(x-1,x+1,6,10,21,21.8,EMB)
 s.tube(-20,-3,34,40,2,2,BRASS,n=8);ball(s,-20,41,-3,2.6,EMB);return s.data()
BUILD=dict(winchyard=winchyard)
ROOM=dict(bookrow=bookrow,bookrow2=bookrow2,jars=jars,basket=basket,eggs=eggs,sacks=sacks,nestbox=nestbox,coalbin=coalbin,switchboard=switchboard,boiler=boiler)
if __name__=='__main__':
 path=Path('../../game/media/architecture.json');meta=json.loads(path.read_text());todo={k:v for k,v in {**BUILD,**ROOM}.items() if not only or k in only}
 with run(3) as p:
  for name,make in todo.items():
   view(p,name,make(),meta);m=meta[name]
   n=300 if name in BUILD else 200
   Image.frombytes('RGBA',(400,1600),Path('cache/'+name+'.rgba').read_bytes()).convert('RGBa').resize((n,4*n),Image.LANCZOS).convert('RGBA').save(f'../../game/media/p{name}.webp',quality=92,alpha_quality=100,method=5);m['w']=n
   if name in ROOM:big=max(m['dim']);m['dim']=[round(v/big,4) for v in m['dim']]
  p.stdin.close();p.wait();assert not p.returncode
 path.write_text(json.dumps(meta,separators=(',',':')))
