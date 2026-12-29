"""Hand-built structures and the terrace of the Sun Citadel, plus view(), which renders any model from
four sides. Run  bash bake/architecture/homes.sh, then npm run build."""
import sys,json
sys.path.insert(0,'../props')
from project import *
from solid import Solid
cache=Path('cache');cache.mkdir(exist_ok=True)
FLOOR=5.4
def solids():
 """A walled terrace around the Sun Citadel: curtain walls, a gate and four towers."""
 s=Solid(7);R=39;S=35.5;W=9
 cream=[168,149,128];pale=[188,170,146];gold=[205,142,44];shade=[132,113,98];teal=[38,120,124];dark=[74,56,58]
 s.box(-R,R,0,1.4,-R,R,shade);s.box(-R+.6,R-.6,1.4,FLOOR,-R+.6,R-.6,cream)
 q=2*S/6
 for i in range(6):
  for j in range(6):s.box(-S+i*q+.2,-S+i*q+q-.2,FLOOR,FLOOR+.4,-S+j*q+.2,-S+j*q+q-.2,s.tone(pale if (i+j)%2 else cream,5))
 for i in range(3):s.box(-11,11,0,FLOOR*(3-i)/4,R-.6+i*2.1,R-.6+(i+1)*2.1,s.tone(pale,4))
 def wall(a,b,side,h):
  n=int(round((b-a)/6.6));w=(b-a)/n
  for i in range(n):
   u,v=a+i*w,a+(i+1)*w
   for r in range(3):
    y=FLOOR+r*h/3;c=s.tone(cream,8)
    x=(u+.1,v-.1,y,y+h/3-.15)
    if side=='front':s.box(x[0],x[1],x[2],x[3],R-4.4,R-.9,c)
    if side=='back':s.box(x[0],x[1],x[2],x[3],-R+.9,-R+4.4,c)
    if side=='right':s.box(R-4.4,R-.9,x[2],x[3],x[0],x[1],c)
    if side=='left':s.box(-R+.9,-R+4.4,x[2],x[3],x[0],x[1],c)
   if i%2==0:
    y=FLOOR+h
    if side=='front':s.box(u+.6,v-.6,y,y+3,R-4.6,R-.7,pale)
    if side=='back':s.box(u+.6,v-.6,y,y+3,-R+.7,-R+4.6,pale)
    if side=='right':s.box(R-4.6,R-.7,y,y+3,u+.6,v-.6,pale)
    if side=='left':s.box(-R+.7,-R+4.6,y,y+3,u+.6,v-.6,pale)
 for a,b in ((-R+W,-13),(13,R-W)):wall(a,b,'front',W)
 for k in ('back','left','right'):wall(-R+W,R-W,k,W)
 for x in (-1,1):
  s.box(x*12-3,x*12+3,FLOOR,FLOOR+15,R-6.2,R-.2,pale);s.box(x*12-3.6,x*12+3.6,FLOOR+15,FLOOR+16.8,R-6.8,R+.4,gold)
  for z in (-1,1):
   cx,cz=x*(R-6),z*(R-6);h=15 if z>0 else 24
   s.tube(cx,cz,0,FLOOR+h,7.4,6.6,cream);s.tube(cx,cz,FLOOR+h-3.4,FLOOR+h-2,7.3,7.3,gold,cap=False)
   s.tube(cx,cz,FLOOR+h,FLOOR+h+2.6,8.3,8.3,pale)
   s.tube(cx,cz,FLOOR+h+2.6,FLOOR+h+19,8.6,.1,teal,cap=False,k=12);s.tube(cx,cz,FLOOR+h+17.5,FLOOR+h+23,1.1,.1,gold,n=8,cap=False)
   s.box(cx-1.3,cx+1.3,FLOOR+h-13,FLOOR+h-7,cz+5.6,cz+7.3,dark);s.box(cx+5.6,cx+7.3,FLOOR+h-13,FLOOR+h-7,cz-1.3,cz+1.3,dark)
   s.box(cx-7.3,cx-5.6,FLOOR+h-13,FLOOR+h-7,cz-1.3,cz+1.3,dark)
 return s.data()
def storehouse():
 s=Solid(3);wood=[150,92,50];light=[186,124,70];roof=[36,116,120];stone=[128,118,112];dark=[78,46,36]
 s.box(-32,32,0,4,-29,29,stone)
 for i in range(16):
  a=-31+i*3.875
  s.box(a+.1,a+3.7,4,27,27,28,s.tone(wood));s.box(a+.1,a+3.7,4,27,-28,-27,s.tone(wood))
 for i in range(14):
  a=-28+i*4
  s.box(30,31,4,27,a+.1,a+3.8,s.tone(wood));s.box(-31,-30,4,27,a+.1,a+3.8,s.tone(wood))
 s.box(-30.2,30.2,4,27,-27.2,27.2,wood)
 for x in (-31,31):
  for z in (-28,28):s.box(x-1.8,x+1.8,3,28,z-1.8,z+1.8,light)
 s.box(-32,32,25,27.6,27.4,29.4,light);s.box(-32,32,25,27.6,-29.4,-27.4,light);s.box(30.2,31.4,23,25,-29,29,light);s.box(-31.4,-30.2,23,25,-29,29,light)
 s.gable(-31,31,28,52,-28,28,roof,wood,'z',4)
 s.box(-13,13,3,23.5,28,29.4,dark)
 for x in (-1,1):
  s.box(x*6.4-5.8,x*6.4+5.8,3.6,22.6,29.2,30.2,light)
  s.box(x*6.4-5.8,x*6.4+5.8,12,14,30.1,30.9,dark);s.box(x*6.4-5.8,x*6.4+5.8,5,6.6,30.1,30.9,dark);s.box(x*6.4-5.8,x*6.4+5.8,19.4,21,30.1,30.9,dark)
 s.box(-6,6,32,43,28,29.2,dark);s.box(-5,5,33,42,29,29.8,[214,164,92])
 for x,z,h in ((-24,33.5,8),(-15.6,33.6,7),(-20,33.5,15)):
  y=0 if h<15 else 8
  s.box(x-3.9,x+3.9,y,y+7.6,z-3.6,z+3.6,s.tone(light));s.box(x-4.1,x+4.1,y+3,y+4.4,z-3.8,z+3.8,dark)
 for x in (21,28):
  s.tube(x,33.4,0,9.5,3.2,3.2,light,n=12);s.tube(x,33.4,2,3,3.5,3.5,dark,n=12);s.tube(x,33.4,6.5,7.5,3.5,3.5,dark,n=12)
 return s.data()
def smelter():
 s=Solid(5);brick=[158,82,58];stone=[128,118,114];dark=[62,44,46];glow=[250,150,46]
 s.box(-11,11,0,2.4,-11,11,stone)
 for r in range(5):
  k=9.6-r*.75
  for i in range(4):
   a=-k+i*k/2
   for z0,z1 in ((-k,k),):s.box(a+.1,a+k/2-.1,2.4+r*3.6,6-.2+r*3.6,z0,z1,s.tone(brick,14))
 s.box(-4.4,4.4,2.4,11.6,8.6,10.4,stone);s.box(-3.2,3.2,3,10,9.9,10.7,dark);s.box(-2.6,2.6,3,6.6,10.5,11,glow)
 s.tube(-1,-2,20,36,4.4,3.3,brick,n=12);s.tube(-1,-2,35,37.4,4.3,4.3,stone,n=12)
 s.box(7.2,11,2.4,6,3,9.6,[72,70,82]);s.box(7.8,10.4,6,7.4,3.8,8.6,[205,118,56])
 return s.data()
def ballista():
 s=Solid(9);wood=[150,92,50];light=[190,128,72];iron=[104,114,128];stone=[134,124,118]
 s.tube(0,0,0,5,10.4,9.4,stone,n=12);s.tube(0,0,5,12,3.4,3,wood,n=8)
 s.box(-2.2,2.2,12,15.4,-12,12,light);s.box(-1,1,15.4,16.2,-12,12,iron)
 for x in (-1,1):
  s.box(min(x*2,x*4.4),max(x*2,x*4.4),11,18.4,5.4,8.6,iron)
  for i in range(4):
   a,b=4+i*2.6,6.9+i*2.6
   s.box(min(x*a,x*b),max(x*a,x*b),14,16.8,6.4-i*1.5,8.6-i*1.5,s.tone(wood))
 s.box(-.6,.6,16,17.3,-9,15,[214,206,196]);s.box(-1.5,1.5,15.8,17.6,14.6,17,iron)
 s.box(-4.6,4.6,12.6,14.4,-12.4,-10.8,iron)
 return s.data()
def stairs():
 s=Solid(4);wood=[172,108,62];light=[208,144,88];dark=[96,56,42]
 n=9
 for i in range(n):
  z=30-i*6.4
  s.box(-17,17,0 if i<n-1 else 34,4.4*(i+1)-1.2,z-6.4,z,wood);s.box(-18,18,4.4*(i+1)-1.2,4.4*(i+1),z-6.8,z+.8,s.tone(light))
 for x in (-1,1):
  for i in range(0,n,2):
   z=26.8-i*6.4;s.box(x*17-1.1,x*17+1.1,4.4*(i+1),4.4*(i+1)+12,z-1.1,z+1.1,dark)
  for i in range(n-1):
   z=26.8-i*6.4;s.box(x*17-1.4,x*17+1.4,4.4*(i+1)+11,4.4*(i+1)+14.4,z-6.4,z,light)
 return s.data()
def bridge():
 """Both sides run parallel. The lamp posts of the game stand on its four corners."""
 s=Solid(11);plank=[182,110,54];beam=[140,80,42];light=[208,134,68];dark=[98,56,36];iron=[92,86,98]
 for z in(-14.6,14.6):s.box(-47,47,1.2,4.6,z-1.8,z+1.8,beam)
 for x in(-30,-10,10,30):s.box(x-2.2,x+2.2,-3.5,2,-13.5,13.5,dark)
 n=20;w=94/n
 for i in range(n):
  a=-47+i*w;s.box(a+.25,a+w-.25,4.2,6+.35*(i%2),-15.6,15.6,s.tone(plank if i%3 else light,12))
  for z in(-13.4,13.4):s.box(a+w/2-.5,a+w/2+.5,6.2,6.7,z-.5,z+.5,iron)
 for z in(-15.4,15.4):
  for x in(-29,-14.5,0,14.5,29):
   big=x==0;h=17 if big else 13.6;r=2 if big else 1.3
   s.box(x-r,x+r,3,h,z-r,z+r,beam)
   if big:s.box(x-2.7,x+2.7,h,h+2.2,z-2.7,z+2.7,light)
  s.box(-43,43,13,15.4,z-1.3,z+1.3,light);s.box(-43,43,9,10.3,z-.7,z+.7,beam)
 for x in(-44,44):
  for z in(-15.4,15.4):s.box(x-3.1,x+3.1,-3,8,z-3.1,z+3.1,beam);s.box(x-3.6,x+3.6,8,10,z-3.6,z+3.6,light)
 return s.data()
extra={'storehouse':storehouse,'smelter':smelter,'ballista':ballista,'stairs':stairs}
def bake_homes():
 path=Path('../../game/media/architecture.json');meta=json.loads(path.read_text())
 with run(3) as p:
  for name,make in extra.items():view(p,name,make(),meta)
  p.stdin.close();p.wait();assert not p.returncode
 path.write_text(json.dumps(meta,separators=(',',':')))
def view(p,name,geom,meta,check=False):
   v,n,u,f=geom
   length=float(max(np.ptp(v,axis=0)));turns=[]
   with open(cache/(name+'.rgba'),'wb') as out:
    for j in range(4):
     d,ctr=frame(p,v/length,n,u,f,rx(38)@ry(-45-90*j),400,3)
     out.write(d);turns.append([round(t,7) for t in ctr])
   new=dict(w=400,dim=np.ptp(v,axis=0).round(3).tolist(),length=round(length,5),turns=turns)
   if check:print(name,'matches saved metadata',new==meta[name])
   else:meta[name]=new;print(name,new['dim'],flush=True)
if __name__=='__main__':
 if len(sys.argv)>1:extra={'bridge':bridge}
 bake_homes()
