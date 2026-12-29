"""Buildings, defenses, decorations and furniture of version 4, from flat-colored parts.

X runs along the front, Y is up, the front faces +Z. One tile is 24 units.
Run  bash bake/architecture/realm.sh  after a change, then npm run build.
"""
import sys;sys.argv=[sys.argv[0]]
from homes import *
W,L,D=[156,96,54],[200,138,80],[78,48,40];ST,SP=[136,126,120],[172,162,152];IR,IL=[92,100,116],[150,160,176]
TEAL,RED,GOLD,CREAM=[34,120,124],[198,62,50],[236,176,62],[240,222,184];LEAF,LEAFL=[74,134,58],[120,176,70];FIRE,EMB=[255,150,40],[255,214,90]
def ball(s,x,y,z,r,c,k=10,sq=1,n=10):
 for i in range(5):
  a,b=np.pi*i/5-np.pi/2,np.pi*(i+1)/5-np.pi/2
  s.tube(x,z,y+r*sq*np.sin(a),y+r*sq*np.sin(b),max(.02,r*np.cos(a)),max(.02,r*np.cos(b)),c,n=n,cap=False,k=k)
def post(s,x,z,y0,y1,r=1.3,c=W):s.box(x-r,x+r,y0,y1,z-r,z+r,c)
def guardpost():
 s=Solid(11)
 for x in(-8,8):
  for z in(-8,8):post(s,x,z,0,20)
 s.box(-9,9,8,9.6,-9.4,-7.6,L);s.box(-9,9,8,9.6,7.6,9.4,L);s.box(-9.4,-7.6,8,9.6,-9,9,L);s.box(7.6,9.4,8,9.6,-9,9,L)
 for i in range(6):s.box(-10.6+i*3.55,-7.3+i*3.55,19,20.6,-10.6,10.6,s.tone(L))
 for a in(-1,1):
  s.box(-10.6,10.6,20.6,25.6,a*9.6-1,a*9.6+1,s.tone(W));s.box(a*9.6-1,a*9.6+1,20.6,25.6,-10.6,10.6,s.tone(W))
 for i in range(5):s.box(-1.6,1.6,2+i*4,3.2+i*4,10.2,12,D)
 s.box(-2.4,-1.4,0,21,10.4,12,W);s.box(1.4,2.4,0,21,10.4,12,W);post(s,-9,-9,20,40,.8,D);s.poly([(-8.4,39,-9),(1,36,-9),(-8.4,32,-9)],TEAL);s.poly([(-8.4,32,-9.1),(1,36,-9.1),(-8.4,39,-9.1)],TEAL);return s.data()
def tarpit():
 s=Solid(12);s.tube(0,0,0,1.6,11.6,11.4,[92,74,64],n=14);s.tube(0,0,1.5,1.9,9.8,9.8,[30,24,34],n=14)
 for x,z,r in((-3,2,2.2),(4,-3,1.7),(3,5,1.3)):ball(s,x,1.9,z,r,[58,48,66],4)
 for i in range(9):
  a=i*.7;s.box(10.6*np.cos(a)-1.5,10.6*np.cos(a)+1.5,0,2.6,10.6*np.sin(a)-1.5,10.6*np.sin(a)+1.5,s.tone(ST,14))
 return s.data()
def keg():
 s=Solid(13);s.tube(0,0,0,4,6.4,7.4,W,n=12);s.tube(0,0,4,9,7.4,7.4,L,n=12);s.tube(0,0,9,13,7.4,6.4,W,n=12);s.tube(0,0,2.6,3.8,7.7,7.8,IR,n=12);s.tube(0,0,9.4,10.6,7.8,7.7,IR,n=12)
 s.box(-3.6,3.6,4.4,8.8,6.6,7.9,RED);s.box(-.7,.7,13,17,-.7,.7,CREAM);ball(s,0,18,0,1.7,EMB,4);return s.data()
def mortar():
 s=Solid(14)
 for x in(-7.4,7.4):s.box(x-1.6,x+1.6,2,6,-11.5,11.5,W);s.poly([(x,6,-7),(x,6,7),(x,19,0)],L);s.poly([(x+.2,19,0),(x+.2,6,7),(x+.2,6,-7)],L);s.box(x-1.2,x+1.2,5,20,-1.6,1.6,L)
 for x in(-9.6,9.6):
  for z in(-8,8):s.tube(x,z,0,.1,.1,.1,D,n=6);s.box(x-1,x+1,0,7,z-3.4,z+3.4,D);s.box(x-1.2,x+1.2,2.6,4.4,z-1,z+1,IL)
 s.box(-8,8,18,20.4,-1.4,1.4,IR)
 for i in range(8):
  t=i/8;y=30-t*24;z=-13+t*20;s.box(-1.3,1.3,y-2,y+1.6,z-1.6,z+1.6,s.tone(L))
 ball(s,0,32,-14,4.2,ST,16);s.box(-5,5,1,8,6,12,s.tone(ST,14));return s.data()
def flame():
 s=Solid(15);s.tube(0,0,0,3,11,10.4,ST,n=10)
 for i in range(5):s.tube(0,0,3+i*4.4,7.2+i*4.4,9-i*.7,8.6-i*.7,s.tone([158,82,58],16),n=10,k=14)
 s.tube(0,0,25,27.4,8.6,9.4,IR,n=10);s.tube(0,0,27.4,31,9.4,10.4,IR,n=10);s.tube(0,0,29.6,30.2,8.6,8.6,EMB,n=10)
 for a,h,r in((0,13,4.4),(2.1,9,3),(4.2,10.5,3.2)):s.tube(3*np.cos(a)*(h<13),3*np.sin(a)*(h<13),30,30+h,r,.2,FIRE,n=7,cap=False,k=20)
 s.tube(0,0,30,37.5,2.2,.2,EMB,n=6,cap=False)
 s.box(-3,3,4,11,7,9.8,D);s.box(-2.2,2.2,4.8,9.6,9.4,10.2,FIRE);return s.data()
def bell():
 s=Solid(16);s.box(-9.5,9.5,0,3,-7,7,ST)
 for x in(-7,7):post(s,x,0,3,27,1.5)
 s.box(-9.6,9.6,26,28.6,-1.8,1.8,L);s.gable(-10,10,28.4,36,-6,6,TEAL,W,'x',1)
 s.tube(0,0,13,16,5.6,4.4,GOLD,n=12);s.tube(0,0,16,21,4.4,3,GOLD,n=12);s.tube(0,0,21,23,3,1,GOLD,n=12);s.tube(0,0,22,27,.6,.6,D,n=6);ball(s,0,12.4,0,1.4,D);return s.data()
def well():
 s=Solid(17);s.tube(0,0,0,9,10.4,10,ST,n=12,cap=False,k=16);s.tube(0,0,8.8,9.8,10.8,10.8,SP,n=12,cap=False);s.tube(0,0,8.6,8.7,9.6,9.6,[46,150,186],n=12)
 for x in(-9,9):post(s,x,0,7,27,1.2)
 s.box(-9,9,19,20.6,-.9,.9,L);s.gable(-11,11,25.6,35,-9,9,TEAL,W,'x',1);s.box(-.3,.3,13,20,-.3,.3,CREAM);s.tube(0,0,10,14,2,2.6,L,n=8);return s.data()
def house(s,x,z,h,wall,roof,rise=20,axis='z'):
 s.box(-x-1,x+1,0,3.4,-z-1,z+1,ST);s.box(-x,x,3.4,h,-z,z,wall)
 for a in(-1,1):
  for b in(-1,1):post(s,a*x,b*z,3,h+.6,1.6,W)
 s.box(-x,x,h-2,h,z,z+1,W);s.box(x,x+1,h-2,h,-z,z,W);s.box(-x-1,-x,h-2,h,-z,z,W);s.gable(-x,x,h,h+rise,-z,z,roof,wall,axis,4)
def window(s,x,y,z,side='z',w=4.6,h=6.4):
 if side=='z':s.box(x-w-1,x+w+1,y-1,y+h+1,z,z+.9,W);s.box(x-w,x+w,y,y+h,z+.8,z+1.2,EMB);s.box(x-.5,x+.5,y,y+h,z+1.1,z+1.5,W);s.box(x-w-1.6,x+w+1.6,y-2,y-.6,z,z+2.6,L)
 else:s.box(z,z+.9,y-1,y+h+1,x-w-1,x+w+1,W);s.box(z+.8,z+1.2,y,y+h,x-w,x+w,EMB);s.box(z+1.1,z+1.5,y,y+h,x-.5,x+.5,W);s.box(z,z+2.6,y-2,y-.6,x-w-1.6,x+w+1.6,L)
def bakery():
 s=Solid(18);house(s,29,25,24,CREAM,[196,96,58],22);s.box(-6,6,3,18,25,26.6,D);s.box(-5,5,3.4,17,26.2,27.2,L);window(s,-18,9,25);window(s,18,9,25);window(s,-10,9,29,'x');window(s,12,9,29,'x')
 for i in range(6):s.box(-27+i*9,-18+i*9,20,21,25,32,CREAM if i%2 else RED)
 s.box(12,22,24,56,-16,-6,[158,82,58]);s.box(11,23,55,58,-17,-5,ST)
 s.box(-24,-10,0,7,29,34,L)
 for x in(-21,-17,-13):ball(s,x,8.4,31.5,2.4,[222,150,70],10,.7)
 s.box(9,11,20,30,26,27,D);s.tube(10,29,26,27,5.4,5.4,GOLD,n=10);return s.data()
def tavern():
 s=Solid(19);house(s,31,27,21,CREAM,TEAL,2);s.box(-32,32,21,23,-28,28,W);s.box(-31,31,23,41,-27,27,CREAM)
 for x in(-31,-10,10,31):post(s,x,27.4,23,41,1.4)
 for z in(-27,-9,9,27):post(s,31.4,z,23,41,1.4)
 s.gable(-31,31,41,66,-27,27,TEAL,CREAM,'z',4);s.box(-7,7,3,19,27,28.6,D);s.box(-6,6,3.4,18,28.2,29.2,RED);s.box(3.4,4.6,10,11.4,29,29.8,GOLD)
 for x in(-20,20):window(s,x,8,27);window(s,x,28,27)
 window(s,0,28,27)
 for z in(-15,3):window(s,z,28,31,'x')
 window(s,-14,8,31,'x');s.box(-24,-15,40,74,-14,-5,ST);s.box(-25,-14,73,76,-15,-4,SP)
 post(s,12,30,0,24,.8,D);s.box(12,22,22,23.2,29.4,30.4,D);s.box(13.4,21.4,13,21,29.4,30.6,L);s.box(15,19,14.4,19.4,30.4,31.2,GOLD)
 for x in(-26,-19):s.tube(x,32.4,0,9,3.3,3.3,L,n=10);s.tube(x,32.4,2,3,3.6,3.6,IR,n=10);s.tube(x,32.4,6,7,3.6,3.6,IR,n=10)
 s.box(26,30,0,1.6,28,34,L);return s.data()
def statue():
 s=Solid(20);s.box(-9,9,0,3,-9,9,ST);s.box(-7,7,3,12,-7,7,SP);s.box(-3.6,3.6,6,9,7,7.6,GOLD);g=[126,142,138];h=[156,172,166]
 for x in(-2,2):s.box(x-1.5,x+1.5,12,19,-1.6,1.6,g)
 s.box(-3.8,3.8,19,27,-2.2,2.2,h);ball(s,0,31,0,4.2,h,6);s.box(-6,-3.8,20,27,-1.4,1.4,g);s.box(3.8,5.8,24,35,-1.4,1.4,g);s.box(4.2,5.4,34,46,-.6,.6,GOLD);s.box(2,7.6,35,36.4,-1,1,GOLD);s.poly([(-4,27,-2.4),(4,27,-2.4),(5.6,13,-5),(-5.6,13,-5)],TEAL);s.poly([(-5.6,13,-5.1),(5.6,13,-5.1),(4,27,-2.5),(-4,27,-2.5)],TEAL);return s.data()
def hedge():
 s=Solid(21);s.tube(0,0,0,4,5.6,6,[176,98,66],n=10);s.tube(0,0,4,9,1.4,1.4,W,n=6);ball(s,0,15.5,0,8.6,LEAF,22);ball(s,0,27,0,5.6,LEAFL,22)
 for a in range(7):ball(s,7.6*np.cos(a*.9),15+4*np.sin(a*2.2),7.6*np.sin(a*.9),1.2,CREAM,4,n=6)
 return s.data()
def pumpkins():
 s=Solid(22);s.box(-11,11,0,1.6,-11,11,[112,74,48]);o=[236,126,38]
 for x,z,r in((-4,3,5.4),(5.4,-3,4.4),(5.6,6.6,3.3),(-5.6,-6.6,3.2)):
  for a in range(6):ball(s,x+r*.36*np.cos(a*1.05),r*.8+1,z+r*.36*np.sin(a*1.05),r*.72,s.tone(o,14),8,.95,7)
  s.box(x-.7,x+.7,r*1.5+1,r*1.5+4,z-.7,z+.7,LEAF)
 for x,z in((0,-7),(9,1),(-9,-2),(0,9)):s.box(x-2.4,x+2.4,1.6,3,z-1.8,z+1.8,s.tone(LEAFL))
 return s.data()
def banner():
 s=Solid(23);s.box(-5,5,0,3,-5,5,ST);post(s,0,0,3,46,1);ball(s,0,47.5,0,1.8,GOLD);s.box(-1,13,41,42.6,-.8,.8,W)
 for f in(0,1):
  z=.5 if f else -.5;p=[(1.4,41,z),(12,41,z),(12,20,z),(6.7,24.6,z),(1.4,20,z)];s.poly(p[::-1] if f else p,TEAL);e=z*1.3;q=[(4,37,e),(9.4,37,e),(6.7,28.4,e)];s.poly(q[::-1] if f else q,GOLD)
 return s.data()
def picnic():
 s=Solid(24)
 for i in range(4):s.box(-10.4,10.4,9,10.4,-5.4+i*2.8,-2.8+i*2.8,s.tone(L))
 for z in(-9,9):s.box(-10.4,10.4,5,6.2,z-1.8,z+1.8,s.tone(L));s.box(-8,-6.6,0,5,z-1,z+1,W);s.box(6.6,8,0,5,z-1,z+1,W)
 for x in(-7.4,7.4):s.box(x-.9,x+.9,0,9,-1,1,W);s.box(x-.9,x+.9,3.4,5,-9,9,W)
 s.box(-4,4,10.4,10.7,-5.6,5.6,RED);s.box(-1.4,1.4,10.6,10.9,-5.6,5.6,CREAM);s.tube(-6.4,0,10.4,14.6,1.5,1.2,[120,180,200],n=8);ball(s,2,12,1,1.6,RED);return s.data()
def swing():
 s=Solid(25)
 for x in(-10,10):
  for z in(-1,1):s.poly([(x-.9,0,z*8),(x+.9,0,z*8),(x+.9,31,z*.6),(x-.9,31,z*.6)][::int(z)],W);s.box(x-.9,x+.9,0,.1,z*8-1,z*8+1,W)
  s.box(x-1.2,x+1.2,14,15.6,-4.6,4.6,W);s.box(x-1.3,x+1.3,0,31,-1.2,1.2,L)
 s.box(-11.6,11.6,30,32.6,-1.4,1.4,L)
 for x in(-4.8,4.8):s.box(x-.35,x+.35,9,30,-.35,.35,CREAM)
 s.box(-6.4,6.4,8,9.4,-2.6,2.6,RED)
 for x in(-11,-5,1,7):ball(s,x+2,33,0,2,s.tone(LEAF,30),14,.7,7)
 return s.data()
def scarecrow():
 s=Solid(26);post(s,0,0,0,24,.9);s.box(-10.4,10.4,17,18.6,-.8,.8,W);s.box(-4.2,4.2,10,20,-2.4,2.4,[92,122,178]);s.box(-9,-4,15.6,19.6,-1.8,1.8,[92,122,178]);s.box(4,9,15.6,19.6,-1.8,1.8,[92,122,178]);s.box(-4,4,5,10,-2.2,2.2,[150,100,60])
 for x in(-10,10):s.box(x-1.4,x+1.4,14,19,-1.2,1.2,GOLD)
 ball(s,0,24.4,0,4.2,[232,196,132],8);s.tube(0,0,26.6,27.6,7.4,7.4,GOLD,n=10);s.tube(0,0,27.6,33,4,1.6,GOLD,n=10);s.box(-2.2,-1,24,25.4,3.6,4.6,D);s.box(1,2.2,24,25.4,3.6,4.6,D);return s.data()
def birdbath():
 s=Solid(27);s.tube(0,0,0,2.4,6,5.4,ST,n=10);s.tube(0,0,2.4,13,2.6,2,SP,n=8);s.tube(0,0,13,17,3,9.4,ST,n=12,cap=False);s.tube(0,0,17,18,9.4,9.4,SP,n=12,cap=False);s.tube(0,0,16.8,17,8.6,8.6,[70,184,214],n=12);ball(s,5.4,19.8,2,2,[70,64,92],4);s.box(6.8,8.6,19.6,20.4,1.6,2.4,GOLD);return s.data()
OUT=dict(guardpost=guardpost,tarpit=tarpit,keg=keg,mortar=mortar,flame=flame,bell=bell,well=well,bakery=bakery,tavern=tavern,statue=statue,hedge=hedge,pumpkins=pumpkins,banner=banner,picnic=picnic,swing=swing,scarecrow=scarecrow,birdbath=birdbath)
# ---- Furniture ----
def armchair():
 s=Solid(31);s.box(-9,9,2,8,-7,9,RED);s.box(-9,9,8,20,-9,-5,s.tone(RED));s.box(-10.4,-6.6,2,13,-8,9,[166,48,44]);s.box(6.6,10.4,2,13,-8,9,[166,48,44]);s.box(-6.4,6.4,8,9.8,-5,8,[226,96,72])
 for x in(-8,8):
  for z in(-7,7):post(s,x,z,0,2,1,D)
 return s.data()
def dining():
 s=Solid(32);s.box(-20,20,13,15,-10,10,L);s.box(-18,18,11,13,-8,8,W)
 for x in(-17,17):
  for z in(-7,7):post(s,x,z,0,12,1.3)
 s.box(-8,8,15,15.4,-10.2,10.2,CREAM);s.tube(0,0,15,18,2.6,3.4,[120,180,200],n=9)
 for i,c in enumerate((RED,GOLD,LEAFL)):ball(s,-2+i*2,19.4,(i%2)*1.4,1.6,c)
 for x in(-13,13):s.tube(x,3,15.2,15.8,3.2,3.2,CREAM,n=10);s.tube(x,-4,15,19,1.1,1.3,GOLD,n=7)
 return s.data()
def piano():
 s=Solid(33);c=[74,46,58];s.box(-20,20,0,28,-9,0,c);s.box(-20,20,13,17,0,8,c);s.box(-18,18,17,17.6,0,7.4,[248,244,232])
 for i in range(12):
  if i%7 not in(2,6):s.box(-16.6+i*2.9,-15.2+i*2.9,17.6,18.3,0,4.6,D)
 for x in(-18,18):post(s,x,6.4,0,13,1.4,c)
 s.box(-21,21,28,29.4,-9.6,.8,[104,66,78]);s.box(-6,6,20,26.6,0,1,CREAM);s.box(-16,-13.4,29.4,34,-5,-2.4,GOLD);s.box(13,16,29.4,33,-6,-3,LEAF);return s.data()
def aquarium():
 s=Solid(34);s.box(-20,20,0,11,-8,8,W);s.box(-20.6,20.6,11,12.4,-8.6,8.6,L);s.box(-19,19,12.4,15,-7,7,[222,190,120]);s.box(-19,19,15,27,-7,7,[70,184,214]);s.box(-19.6,19.6,27,28.6,-7.6,7.6,IR)
 for x,y,c in((-10,22,FIRE),(2,18.6,RED),(11,23,GOLD)):s.box(x-2.4,x+2.4,y-1.2,y+1.2,6.8,7.8,c);s.poly([(x-2.4,y,7.6),(x-4.6,y+1.8,7.6),(x-4.6,y-1.8,7.6)],c);s.box(18.8,19.8,y-1.2,y+1.2,x*.4-1.6,x*.4+1.6,c)
 for x in(-15,-4,6,15):s.box(x-.7,x+.7,15,20+abs(x)%5,7,7.6,LEAFL)
 return s.data()
def trophy():
 s=Solid(35);s.box(-7,7,0,14,-7,7,W);s.box(-8,8,14,15.4,-8,8,L);s.tube(0,0,15.4,17,3.4,3.2,GOLD,n=10);s.tube(0,0,17,20,1.2,1.2,GOLD,n=8);s.tube(0,0,20,28,2.4,5,GOLD,n=12)
 for x in(-1,1):s.box(min(x*4.6,x*7.4),max(x*4.6,x*7.4),25.6,27,-.7,.7,GOLD);s.box(min(x*6.2,x*7.4),max(x*6.2,x*7.4),22,27,-.7,.7,GOLD);s.box(min(x*3,x*7.4),max(x*3,x*7.4),21.6,22.8,-.7,.7,GOLD)
 s.box(-4,4,5,10,6.8,7.6,GOLD);return s.data()
def rack():
 s=Solid(36)
 for x in(-20,20):post(s,x,-3,0,30,1.4)
 for y in(9,24):s.box(-21,21,y,y+2,-4.4,-1.6,L)
 s.box(-20,20,0,2,-7,3,W)
 for x,c in((-13,IL),(-5,[190,110,70]),(4,IL),(13,TEAL)):s.box(x-.8,x+.8,2,22,-1.4,.2,W);s.box(x-2.8,x+2.8,22,30,-1.6,.4,c)
 return s.data()
def tree():
 s=Solid(37);s.tube(0,0,0,7,6,7.4,[60,130,150],n=10);s.tube(0,0,6.6,7,6.6,6.6,D,n=10);s.tube(0,0,7,20,1.2,.9,W,n=6)
 for i in range(9):
  a=i*2.4;r=6.2-i*.3;ball(s,r*np.cos(a),18+i*1.9,r*np.sin(a),3.6,s.tone(LEAF if i%2 else LEAFL,14),14,.7,7)
 return s.data()
def clock():
 s=Solid(38);s.box(-6.4,6.4,0,6,-5,5,W);s.box(-5,5,6,28,-4,4,[128,74,44]);s.box(-6.4,6.4,28,40,-5,5,W);s.gable(-6.4,6.4,40,46,-5,5,[128,74,44],W,'z',.6);s.tube(0,0,0,.1,.1,.1,W,n=4)
 s.box(-4.4,4.4,29.6,38.4,4.8,5.6,CREAM);s.box(-.5,.5,33.6,37.4,5.4,6,D);s.box(-.5,2.8,33.6,34.6,5.4,6,D);s.box(-3,3,9,25,3.8,4.6,D);s.box(-.4,.4,14,25,4.5,5,GOLD);s.box(-1.8,1.8,11,14.6,4.5,5.2,GOLD);return s.data()
FURN=dict(armchair=armchair,dining=dining,piano=piano,aquarium=aquarium,trophy=trophy,rack=rack,tree=tree,clock=clock)
if __name__=='__main__':
 path=Path('../../game/media/architecture.json');meta=json.loads(path.read_text())
 # These parts carry their own colors, so any texture will do.
 if not Path('cache/tex3').exists():Path('cache').mkdir(exist_ok=True);Path('cache/tex3').write_bytes(bytes(2048*2048*3))
 with run(3) as p:
  for name,make in {**OUT,**FURN}.items():
   view(p,name,make(),meta)
   if name in FURN:
    m=meta[name];big=max(m['dim']);m['dim']=[round(v/big,4) for v in m['dim']]
  p.stdin.close();p.wait();assert not p.returncode
 path.write_text(json.dumps(meta,separators=(',',':')));Path('cache/realm.json').write_text(json.dumps([*OUT,*FURN]))
