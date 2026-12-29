"""Furniture, tabletop pieces, wall pieces and garden decorations of version 5.

X runs along the front, Y is up, the front faces +Z. Wall pieces are drawn the
same way and turned afterwards. Run  bash bake/architecture/decor.sh, then npm run build.
"""
from realm import *
BLUE,PINK,VIOLET,WHITE=[70,110,178],[232,142,160],[142,104,186],[250,246,236];CLAY=[186,100,66];INKY=[58,42,52];GLASS=[150,214,226]
sin,cos,pi=np.sin,np.cos,np.pi
def legs(s,x,z,h,r=1.2,c=W):
 for a in(-x,x):
  for b in(-z,z):post(s,a,b,0,h,r,c)
def leaf(s,x,y,z,a,l,h,c,w=1.6):
 """A bent blade seen from both sides."""
 u,v=cos(a),sin(a);p=[(x-v*w*.4,y,z+u*w*.4),(x+u*l*.5-v*w,y+h,z+v*l*.5+u*w),(x+u*l,y+h*.55,z+v*l),(x+u*l*.5+v*w,y+h,z+v*l*.5-u*w),(x+v*w*.4,y,z-u*w*.4)]
 s.poly(p,c);s.poly(p[::-1],s.tone(c))
# ---- For the floor indoors ----
def dining():
 s=Solid(32)
 for i in range(5):s.box(-20,20,13,15,-10+i*4,-6.1+i*4,s.tone(L,6))
 s.box(-18,18,11,13,-8,8,W);legs(s,17,7.4,12,1.5);s.box(-17,17,3,4.4,-.8,.8,W);return s.data()
def longtable():
 s=Solid(40)
 for i in range(5):s.box(-32,32,13,15,-9.5+i*3.8,-5.8+i*3.8,s.tone([184,120,70],6))
 s.box(-30,30,11,13,-7.5,7.5,W)
 for x in(-26,26):s.box(x-1.6,x+1.6,0,12,-6,6,W);s.box(x-2.4,x+2.4,0,1.8,-8,8,D)
 s.box(-26,26,4,5.6,-1,1,D);return s.data()
def coffee():
 s=Solid(41);s.box(-18,18,7.4,9.2,-9,9,L);s.box(-16.4,16.4,5.8,7.4,-7.6,7.6,W);legs(s,15.4,6.6,7,1.4,D);s.box(-14.4,14.4,2.4,3.4,-6,6,W);return s.data()
def side():
 s=Solid(42);s.tube(0,0,12,13.4,8.4,8.4,L,n=14);s.tube(0,0,10.6,12,7.2,7.2,W,n=14);s.tube(0,0,1.6,11,1.4,1.4,W,n=8)
 for a in range(3):x,z=6*cos(a*2.1+.5),6*sin(a*2.1+.5);s.box(min(0,x)-.8,max(0,x)+.8,0,1.8,min(0,z)-.8,max(0,z)+.8,D)
 return s.data()
def desk():
 s=Solid(43);s.box(-21,21,14,16,-9.6,9.6,L);s.box(8,20,0,14,-8.4,8.4,W)
 for y in(1.4,5.6,9.8):s.box(9,19,y,y+3.4,8.2,9.2,s.tone(L));s.box(12.6,15.4,y+1.2,y+2.2,9.1,9.9,GOLD)
 s.box(-20,-17,0,14,-8.4,8.4,W);s.box(-17,8,8,14,-8.4,-7,W);s.box(-16,7,10.8,14,7.2,8.6,s.tone(W));return s.data()
def dresser():
 s=Solid(44);s.box(-20,20,2,18,-8,8,W);s.box(-21,21,18,19.6,-9,9,L);legs(s,18,6.4,2,1.4,D)
 for i in(-1,1):
  for y in(3.4,8.4,13.2):s.box(i*10-8.6,i*10+8.6,y,y+3.9,7.8,8.9,s.tone(L));s.box(i*10-1.4,i*10+1.4,y+1.4,y+2.6,8.8,9.7,GOLD)
 return s.data()
def wardrobe():
 s=Solid(45);s.box(-19,19,0,3,-8,8,D);s.box(-18,18,3,42,-7.6,7.6,W);s.box(-20,20,42,45,-9,9,L);s.box(-17,17,45,46.4,-7,7,W)
 for i in(-1,1):s.box(i*8.6-7.8,i*8.6+7.8,5,40,7.4,8.6,L);s.box(i*8.6-5.8,i*8.6+5.8,23,38,8.5,9.1,[170,108,62]);s.box(i*8.6-5.8,i*8.6+5.8,7,20,8.5,9.1,[170,108,62]);s.box(i*2-.7,i*2+.7,19.6,23.6,8.8,10,GOLD)
 return s.data()
def stove():
 s=Solid(46);s.box(-9.4,9.4,3,17,-8.4,8.4,[66,62,78]);s.box(-10.4,10.4,17,18.8,-9.4,9.4,IR);legs(s,8,7,3,1.3,INKY);s.box(-6.4,6.4,5,13,8.2,9.6,INKY);s.box(-5,5,6.2,11.6,9.4,10,FIRE);s.box(-3.4,2,6.4,9.6,9.9,10.3,EMB);s.box(-6.6,6.6,14.2,15.4,8.6,10,GOLD)
 s.tube(-4.4,3,18.8,19.6,3.4,3.4,INKY,n=10);s.tube(4.6,1.6,18.8,25,3.2,3.6,CLAY,n=10);s.tube(4.6,1.6,25,26,3.9,3.9,[150,74,52],n=10);s.tube(-4,-5.6,18.8,44,2.2,2.2,INKY,n=8);s.tube(-4,-5.6,44,46.4,3.2,3.2,IR,n=8);return s.data()
def counter():
 s=Solid(47);s.box(-21,21,0,2,-7.6,7.4,D);s.box(-21,21,2,14,-8.6,8.4,[84,142,138]);s.box(-22,22,14,16,-9.6,9.8,[226,206,174])
 for x in(-15.4,-5.2,5.2,15.4):s.box(x-4.6,x+4.6,3.4,12.8,8.2,9.2,[116,172,164]);s.box(x+2.4,x+3.6,7,9.8,9.1,9.8,GOLD)
 return s.data()
def bathtub():
 s=Solid(48)
 for x in(-15,15):
  for z in(-6,6):s.box(x-1.4,x+1.4,0,3,z-1.4,z+1.4,GOLD)
 n=20;P=lambda r,k:(k*np.sign(cos(2*pi*r/n))*abs(cos(2*pi*r/n))**.6*20,k*np.sign(sin(2*pi*r/n))*abs(sin(2*pi*r/n))**.6*9.6)
 for i in range(n):
  a,b,c,d=P(i,.86),P(i+1,.86),P(i,1),P(i+1,1);s.poly([(a[0],2.4,a[1]),(c[0],15,c[1]),(d[0],15,d[1]),(b[0],2.4,b[1])],s.tone(WHITE,5));e,f=P(i,.88),P(i+1,.88);s.poly([(c[0],15,c[1]),(e[0],15,e[1]),(f[0],15,f[1]),(d[0],15,d[1])],[222,214,206])
  s.poly([(0,13.6,0),(f[0],13.6,f[1]),(e[0],13.6,e[1])],[96,196,220])
 for x,z,r in((-9,2,3),(-5,-2,3.4),(-12,-2,2.6),(-7,3,2.4)):ball(s,x,14,z,r,WHITE,4,.8)
 s.box(14,16,14,21,-1,1,GOLD);s.box(10,16,20,21.6,-1,1,GOLD);ball(s,4,15.4,1,1.9,GOLD,4);ball(s,4.4,17.6,1.6,1.3,GOLD,4);return s.data()
def telescope():
 s=Solid(49)
 for a in range(3):
  x,z=7*cos(a*2.09+.5),7*sin(a*2.09+.5)
  for k in range(6):t=k/6;s.box(x*(1-t)-.9,x*(1-t)+.9,t*17,t*17+3.2,z*(1-t)-.9,z*(1-t)+.9,W)
 s.tube(0,0,16,19,2,2,GOLD,n=8)
 for k in range(9):y=17+k*1.7;z=-9+k*2.4;r=1.7+k*.17;s.box(-r,r,y-r,y+r+1.2,z-1.4,z+1.4,[54,86,130] if k%4 else GOLD)
 return s.data()
def easel():
 s=Solid(50)
 for x in(-7,7):s.poly([(x-1,0,6),(x+1,0,6),(x*.3+1,34,-2),(x*.3-1,34,-2)],L);s.poly([(x+1,0,5),(x-1,0,5),(x*.3-1,34,-3),(x*.3+1,34,-3)],W)
 s.box(-.8,.8,0,30,-8,-6.4,W);s.box(-9.6,9.6,11,12.6,1.6,5.4,L);s.box(-9,9,12.6,29,1.4,2.6,CREAM);s.box(-8,8,13.6,28,2.5,2.9,[136,200,220]);s.box(-8,8,13.6,18.4,2.8,3.2,LEAFL);s.box(-6,0,18.4,23,2.8,3.2,[110,120,150]);s.box(-4.4,-1.6,23,25.4,2.8,3.2,WHITE);s.box(3.6,6.4,23,26,2.8,3.2,EMB);return s.data()
def floorlamp():
 s=Solid(51);s.tube(0,0,0,1.8,5.6,5,D,n=12);s.tube(0,0,1.8,30,.9,.9,GOLD,n=8);s.tube(0,0,29,39,7.4,4.6,[250,206,120],n=12,k=10);s.tube(0,0,28.6,29.6,7.6,7.6,RED,n=12,cap=False);s.tube(0,0,38.6,39.4,4.8,4.8,RED,n=12);return s.data()
def palm():
 s=Solid(52);s.tube(0,0,0,9,5.4,7,CLAY,n=12);s.tube(0,0,9,10.6,7.8,7.8,[210,124,82],n=12);s.tube(0,0,10.4,10.7,6.8,6.8,INKY,n=12);s.tube(0,0,10,22,1.2,1,W,n=6)
 for i in range(9):leaf(s,0,21+i%3,0,i*.7,11.5,7+i%3*2.4,s.tone(LEAF if i%2 else LEAFL,10),2.4)
 return s.data()
def catbed():
 s=Solid(53);s.tube(0,0,0,4.4,9,10,[176,92,96],n=14,cap=False);s.tube(0,0,4.2,4.6,10,8.2,[204,120,118],n=14,cap=False);s.tube(0,0,0,3,8.4,8.4,CREAM,n=14)
 o=[232,142,62];ball(s,-1,5,0,5.6,o,8,.68);ball(s,4.4,6.4,2.4,3.3,o,6)
 for z in(.8,4):s.poly([(4.6,8.8,z-1.1),(4.6,8.8,z+1.1),(4.6,11.6,z)],o);s.poly([(4.6,8.8,z+1.1),(4.6,8.8,z-1.1),(4.6,11.6,z)],o)
 for k in range(5):ball(s,-5.6+k*1.6,4.6,4.6+sin(k)*1,1.5,WHITE if k==4 else [206,112,46],4,.9,6)
 return s.data()
def screen():
 s=Solid(54);c=[TEAL,CREAM,TEAL]
 for i in range(3):
  x0=-20+i*13.6;z=(0,3.4)[i%2];s.box(x0,x0+12.8,1,34,z-1,z+1,W);s.box(x0+1.4,x0+11.4,3,32,z-1.4,z+1.4,c[i]);s.box(x0+5,x0+7.8,12,15,z+1.3,z+1.8,GOLD if i%2 else CREAM);s.box(x0+5.6,x0+7.2,15,24,z+1.3,z+1.8,LEAFL)
  for k in(18,22):s.box(x0+3,x0+9.8,k,k+1.6,z+1.3,z+1.8,LEAFL)
 return s.data()
def globe():
 s=Solid(55);s.tube(0,0,0,2,6.4,5.4,D,n=12);s.tube(0,0,2,12,1.4,1.4,W,n=8);s.tube(0,0,12,14,8.6,8.6,GOLD,n=14,cap=False);ball(s,0,20,0,7.4,BLUE,6,n=14)
 for x,y,z,r in((4,22,4.4,3),(-3,18,5.6,2.6),(6,17,-1,2.4),(0,26,1.4,2.6)):ball(s,x,y,z,r,LEAFL,8,n=8)
 return s.data()
def roundrug():
 s=Solid(56)
 for r,c in((34,[150,58,66]),(31,CREAM),(27,RED),(18,GOLD),(15,[150,58,66]),(6,CREAM)):s.tube(0,0,0,.8+(34-r)*.02,r,r,c,n=28,k=2)
 for i in range(12):a=i*pi/6;x,z=22.5*cos(a),22.5*sin(a);s.tube(x,z,0,1.6,2,2,CREAM,n=6)
 return s.data()
def starrug():
 s=Solid(57);s.box(-34,34,0,.8,-22,22,[44,62,112]);s.box(-32,32,.8,1,-20,20,GOLD);s.box(-31,31,1,1.2,-19,19,[58,84,146])
 rng=np.random.default_rng(3)
 for i in range(26):x,z=rng.uniform(-28,28),rng.uniform(-16,16);r=rng.choice([.7,1,1.5]);s.box(x-r,x+r,1.2,1.4,z-r,z+r,EMB if i%3 else WHITE)
 s.tube(12,-2,1.2,1.5,8,8,EMB,n=16);s.tube(15.4,-4,1.5,1.7,6.8,6.8,[58,84,146],n=16);return s.data()
# ---- The aquarium. Fish and bubbles are drawn live by the game. ----
def aquarium():
 s=Solid(34);dk=[112,66,46]
 s.box(-21,21,0,2,-8.6,8.6,D);s.box(-20.4,20.4,2,11,-8,8,dk);s.box(-21.4,21.4,11,13,-9,9,L)
 for x in(-13.6,0,13.6):s.box(x-6,x+6,3,10,7.8,8.8,W);s.box(x-.8,x+.8,6,7.4,8.7,9.6,GOLD)
 s.box(20.2,21.2,3,10,-6.4,6.4,W)
 # Water in bands, darkest at the bottom.
 for i,c in enumerate(([24,84,128],[28,100,146],[34,120,164],[44,142,182],[62,166,200],[94,192,216])):s.box(-19.4,19.4,15.4+i*2.6,18+i*2.6,-7.4,7.4,c)
 rng=np.random.default_rng(5)
 for i in range(26):
  x=-19.4+i*1.5;h=1.4+rng.random()*1.2;c=s.tone([228,190,126],18);s.box(x,x+1.5,13,15+h*.6,7,7.7,c)
 for i in range(11):z=-7.4+i*1.36;s.box(19,19.7,13,15.2+rng.random()*.8,z,z+1.36,s.tone([228,190,126],18))
 s.box(-19.4,19.4,13,15.4,-7.4,7.2,[212,170,108])
 for x,h,c in((-17,9,LEAF),(-15.4,12,LEAFL),(-13.6,7,LEAF),(15.6,11,LEAFL),(17.4,8,LEAF),(3.6,6,LEAFL)):
  for k in range(int(h)):s.box(x-.7+.5*sin(k*.9),x+.7+.5*sin(k*.9),15+k,16+k,7.3,7.9,c)
 for z,h,c in((-5,10,LEAFL),(-3.4,7,LEAF),(4.6,8,LEAF)):
  for k in range(h):s.box(19.3,19.9,15+k,16+k,z-.7+.5*sin(k),z+.7+.5*sin(k),c)
 # A sunken tower and coral.
 g=[132,128,150];s.box(-8,-2.4,15,22.4,7.2,8,g);s.box(-8.6,-1.8,22.4,23.6,7.2,8.1,[166,160,180])
 for x in(-8.4,-5.9,-3.4):s.box(x,x+1.6,23.6,25,7.2,8.1,g)
 s.box(-6.2,-4.2,15,18.6,7.9,8.2,[30,42,76]);s.box(-6,-4.4,19.8,21.2,7.9,8.2,[30,42,76])
 for x,h in((8,5),(9.6,7),(11.2,4.4),(6.6,3)):s.box(x-.7,x+.7,15,15+h,7.3,8,PINK);s.box(x-1.3,x+1.3,14.6+h,15.8+h,7.3,8,[246,176,180])
 s.box(-19.4,19.4,30.2,31,-7.4,7.4,[176,232,240]);b=[196,150,62]
 for x in(-20,20):
  for z in(-8,8):s.box(x-.8,x+.8,13,32,z-.8,z+.8,b)
 for z in(-8.2,7.4):s.box(-20.6,20.6,31,32.6,z,z+.9,b)
 for x in(-20.6,19.7):s.box(x,x+.9,31,32.6,-8.2,8.2,b)
 s.box(-20.4,20.4,13,13.8,7.8,8.6,b);s.box(20,20.8,13,13.8,-8,8,b)
 s.box(-12,12,32.6,35,-4.6,4.6,dk);s.box(-10.6,10.6,32.2,32.7,-4,4,EMB);s.box(-12.6,12.6,35,36,-5.2,5.2,L);return s.data()
def openshelf():
 s=Solid(58)
 for x in(-20,20):
  for z in(-6.4,6.4):s.box(x-1.2,x+1.2,0,44,z-1.2,z+1.2,W)
 s.box(-20,20,2,43,-7,-6,[122,72,46])
 for y in(3,17,31):s.box(-20,20,y,y+1.6,-7,7.4,L);s.box(-20,20,y-.8,y,6.6,7.4,W)
 s.box(-21.4,21.4,43.4,45,-8,8.2,L);return s.data()
# ---- For table tops. They stand well on the floor too. ----
def vase():
 s=Solid(60);s.tube(0,0,0,3,1.8,3.4,BLUE,n=10);s.tube(0,0,3,6.4,3.4,1.7,BLUE,n=10);s.tube(0,0,6.4,7.4,1.7,2.2,WHITE,n=10)
 for i,c in enumerate((RED,GOLD,PINK,WHITE,RED)):a=i*1.26;x,z=2.6*cos(a),2.6*sin(a);s.box(x*.5-.3,x*.5+.3,7,11+i%2*2,z*.5-.3,z*.5+.3,LEAF);ball(s,x,12+i%2*2,z,1.8,c,8,.9,7)
 return s.data()
def candles():
 s=Solid(61);s.tube(0,0,0,1,4.8,4.4,GOLD,n=12)
 for x,z,h in((-2,0,8),(1.6,1.8,5.4),(1.4,-1.8,6.6)):s.tube(x,z,1,h,1.2,1.2,CREAM,n=8);s.tube(x,z,h+.4,h+3,.9,.1,FIRE,n=6,cap=False)
 return s.data()
def fruit():
 s=Solid(62);s.tube(0,0,0,1,2.4,2.4,W,n=10);s.tube(0,0,1,4,2.4,5.4,L,n=12,cap=False);s.tube(0,0,3.4,3.6,4.8,4.8,W,n=12)
 for x,z,c,r in((-2.2,1,RED,2),(1.8,1.8,FIRE,2),(.4,-2,[150,190,70],2),(-.2,.6,RED,1.9)):ball(s,x,5+(r<2)*2.2,z,r,c,8)
 s.box(1,4.6,6.4,7.6,-1.4,0,EMB);return s.data()
def teaset():
 s=Solid(63);s.box(-6.4,6.4,0,.8,-4.4,4.4,W);ball(s,-1.6,3.2,-.4,2.8,WHITE,4,.86);s.tube(-1.6,-.4,5.2,5.8,1.6,1.4,BLUE,n=8);ball(s,-1.6,6.4,-.4,.7,GOLD,2,n=6);s.box(1,3.4,3.4,4.4,-.9,.1,WHITE);s.box(-5.2,-4.2,2,4.6,-.9,.1,WHITE);s.box(-4,1,2.8,3.5,2.1,2.6,BLUE)
 for x,z in((4.4,2),(3.8,-2.6)):s.tube(x,z,.8,2.8,.9,1.4,WHITE,n=8)
 return s.data()
def books():
 s=Solid(64)
 for i,(c,a) in enumerate(((TEAL,0),(RED,.8),(GOLD,-.5),(VIOLET,.4))):y=i*2;s.box(-4.6+a,4.6+a,y,y+1.9,-3.4,3.2,c);s.box(-4+a,4.9+a,y+.4,y+1.5,-3,3.5,CREAM)
 return s.data()
def tablelamp():
 s=Solid(65);s.tube(0,0,0,1,3.4,3,W,n=10);s.tube(0,0,1,6,1.9,1,TEAL,n=10);s.tube(0,0,6.4,12.4,4.8,2.8,[252,212,130],n=12,k=8);s.tube(0,0,6,6.7,5,5,GOLD,n=12,cap=False);return s.data()
def cactus():
 s=Solid(66);s.tube(0,0,0,4.4,2.6,3.6,CLAY,n=10);s.tube(0,0,4.4,5.2,4,4,[210,124,82],n=10);g=[86,152,84];s.tube(0,0,5,12,2,1.9,g,n=8);ball(s,0,12,0,1.9,g,6);s.box(1.8,4,7.6,9,-.8,.8,g);s.box(3,4.4,8,11.4,-.8,.8,g);s.box(-4,-1.8,6.4,7.8,-.8,.8,g);s.box(-4.4,-3,7,10,-.8,.8,g);ball(s,.4,14,.4,1.2,PINK,6,n=6);return s.data()
def fishbowl():
 s=Solid(67);s.tube(0,0,0,1,3,3,W,n=10);ball(s,0,5.2,0,4.7,[96,190,214],6,.92,12);s.tube(0,0,8.8,9.8,3,3.4,[206,240,244],n=12);s.tube(0,0,1,2.4,3.4,4.2,GOLD,n=12)
 for x,z in((1,1),(-1,1),(1,-1),(-1,-1)):ball(s,x*2.7,5.4,z*2.7,1.7,FIRE,4,.7,7);ball(s,x*2.7+z*1.5,5.6,z*2.7-x*1.5,.9,FIRE,4,1.2,5)
 return s.data()
def photo():
 s=Solid(68);s.box(-4.6,4.6,0,9.4,-.6,.8,GOLD);s.box(-3.6,3.6,1.2,8.4,.7,1.1,[150,206,220]);s.box(-3.6,3.6,1.2,3.4,1,1.3,LEAFL);s.box(-2.2,-.4,2.4,6,1.2,1.5,RED);s.box(.4,2.2,2.4,5.4,1.2,1.5,BLUE);s.box(-1,1,0,5,-3,-.6,W);return s.data()
def cake():
 s=Solid(69);s.tube(0,0,0,1,1.6,1.6,WHITE,n=8);s.tube(0,0,1,1.8,5.2,5.2,WHITE,n=14);s.tube(0,0,1.8,4.6,4.2,4.2,[236,182,120],n=14);s.tube(0,0,4.6,6.2,4.4,4.4,PINK,n=14);s.tube(0,0,6.2,8.4,2.7,2.7,WHITE,n=12)
 for i in range(6):ball(s,3.5*cos(i*1.05),6.8,3.5*sin(i*1.05),.9,RED,4,n=6)
 ball(s,0,9.2,0,1.1,RED,4,n=6);return s.data()
def gramophone():
 s=Solid(70);s.box(-4.6,4.6,0,4.4,-4.4,4.4,W);s.box(-5,5,4.4,5.2,-4.8,4.8,L);s.tube(0,0,5.2,5.8,3.8,3.8,INKY,n=12);s.tube(0,0,5.8,6.1,1.3,1.3,RED,n=8);s.box(-4,-2.8,5.2,10,-3.8,-2.8,GOLD)
 for k in range(5):s.tube(-3+k*.7,-2.6+k*.7,9.6+k*1.3,11.2+k*1.3,1+k*.8,1.6+k*.9,GOLD,n=10,k=12)
 return s.data()
def bread():
 s=Solid(71);s.box(-6,6,0,1,-3.6,3.6,L);c=[214,142,72];ball(s,-1.6,3.2,0,2.7,c,6,.8);ball(s,1.2,3.2,0,2.7,c,6,.8)
 for x in(-2.4,0,2.2):s.box(x-.4,x+.4,4.7,5.6,-1.6,1.6,[240,196,130])
 s.box(4.4,5,1,1.6,-3,2,IL);return s.data()
def orrery():
 s=Solid(72);s.tube(0,0,0,1.4,3.6,3.2,D,n=10);s.tube(0,0,1.4,7,.7,.7,GOLD,n=6);ball(s,0,8.6,0,2.2,EMB,6);s.box(-5.6,5.6,6,6.6,-.3,.3,GOLD);s.box(-.3,.3,4.4,5,-5,5,GOLD);ball(s,5.6,7.4,0,1.4,BLUE,6,n=7);ball(s,-5.6,7.2,0,1.1,RED,6,n=7);ball(s,0,6,5,1.2,LEAFL,6,n=7);return s.data()
def scrolls():
 s=Solid(73);s.box(-6,6,0,1,-3,3,W)
 for x,y,c in((-3.6,2.6,CREAM),(0,2.6,[232,214,170]),(3.6,2.6,CREAM),(-1.8,5.6,[232,214,170]),(1.8,5.6,CREAM)):s.box(x-1.6,x+1.6,y-1.5,y+1.5,-4,4,c);s.box(x-.7,x+.7,y-.6,y+.6,3.9,4.3,[176,140,96]);s.box(x-1.7,x+1.7,y-1.6,y+1.6,1,1.8,RED)
 return s.data()
def potions():
 s=Solid(74)
 for x,z,h,c in((-3.6,0,5,RED),(.2,1.4,6.6,[96,200,170]),(3.8,-.4,4.6,VIOLET)):s.tube(x,z,0,h*.7,2.1,2.1,c,n=8);s.tube(x,z,h*.7,h,2.1,.8,c,n=8);s.tube(x,z,h,h+2.2,.8,.8,WHITE,n=6);s.tube(x,z,h+2.2,h+3.4,1,1,W,n=6)
 return s.data()
def mug():
 s=Solid(75);s.tube(0,0,0,6,2.8,2.8,L,n=10);s.tube(0,0,1,1.9,3.1,3.1,IR,n=10,cap=False);s.tube(0,0,4.2,5.1,3.1,3.1,IR,n=10,cap=False);ball(s,0,6.4,0,2.8,WHITE,4,.6);s.box(2.8,5,4,5,-.6,.6,W);s.box(4.2,5.2,1.6,5,-.6,.6,W);s.box(2.8,5,1.4,2.4,-.6,.6,W);return s.data()
def jewelbox():
 s=Solid(76);s.box(-4.8,4.8,0,4,-3.4,3.4,VIOLET);s.box(-5.1,5.1,3.6,4.6,-3.7,3.7,GOLD);s.box(-4.4,4.4,4.6,6.6,-3,3,s.tone(VIOLET));s.box(-1,1,2.4,5.4,3.3,4.2,EMB);ball(s,0,7,0,1.2,[96,220,230],6,n=6);return s.data()
# ---- For walls ----
def wallclock():
 s=Solid(80);s.box(-7,7,6,22,0,2,W);s.box(-8,8,21,23.4,0,2.8,L);s.gable(-7,7,23,28,0,2.6,RED,W,'z',.8);s.box(-5,5,10,20,1.9,2.6,WHITE);s.box(-.5,.5,14.6,19,2.5,3,INKY);s.box(-.5,3,14.6,15.6,2.5,3,INKY);s.box(-.4,.4,0,6,.4,1.2,GOLD);ball(s,0,0,1,1.8,GOLD,4,n=8);return s.data()
def mirror():
 s=Solid(81)
 for x,y,w,h in((0,0,6,26),(0,2,8,22),(0,5,9,16)):s.box(-w,w,y,y+h,0,1.4,GOLD)
 for y,h,w in((2,22,5),(5,16,7)):s.box(-w,w,y,y+h,1.3,2,[176,220,232])
 for k in range(5):s.box(-5+k*1.2,-3.2+k*1.2,9+k*2,11+k*2,1.9,2.3,WHITE)
 return s.data()
def sconce():
 s=Solid(82);s.box(-3,3,2,14,0,1.4,GOLD);s.box(-.8,.8,5,6.4,1,6,GOLD);s.tube(0,6,6,8,2.6,3.2,GOLD,n=8);s.tube(0,6,8,13,1.3,1.3,CREAM,n=8);s.tube(0,6,13.4,18,1.4,.1,FIRE,n=6,cap=False);s.tube(0,6,13.4,16,.8,.1,EMB,n=6,cap=False);return s.data()
def bracketed(s,y):
 s.box(-21,21,y,y+1.8,0,8.4,L);s.box(-21,21,y-.9,y,7.6,8.4,W)
 for x in(-16,16):s.box(x-.9,x+.9,y-6,y,0,1.4,W);s.poly([(x-.9,y-5.4,1.2),(x+.9,y-5.4,1.2),(x+.9,y,7),(x-.9,y,7)],W);s.poly([(x+.9,y-5.4,1.2),(x+.9,y,1.2),(x+.9,y,7)],D)
def shelf():
 s=Solid(83);bracketed(s,6);return s.data()
def shelf2():
 s=Solid(92);bracketed(s,6);bracketed(s,26);return s.data()
def shield():
 s=Solid(93)
 for r,z,c in((9.6,1.2,GOLD),(8.4,1.8,[178,102,60]),(3.4,2.8,GOLD)):
  for i in range(18):
   a,b=i*pi/9,(i+1)*pi/9;s.poly([(0,11,z+.5),(r*cos(a),11+r*sin(a),z),(r*cos(b),11+r*sin(b),z)],c)
 for i in range(8):a=i*pi/4;l=7.4 if i%2==0 else 4.6;s.poly([(cos(a+1.57)*1.2,11+sin(a+1.57)*1.2,3.4),(cos(a-1.57)*1.2,11+sin(a-1.57)*1.2,3.4),(l*cos(a),11+l*sin(a),2.6)],EMB)
 return s.data()
def herbs():
 s=Solid(94);s.box(-9,9,21,22.4,0,1.6,W)
 for x,c,n in((-6,LEAF,8),(0,[166,120,190],9),(6,[196,160,84],8)):
  s.box(x-.3,x+.3,17,21.4,.8,1.4,CREAM);s.box(x-1.3,x+1.3,15.4,17.4,.4,2.4,RED)
  for k in range(n):s.box(x-2.6+k*.6,x-1.6+k*.6,5+(k*3)%4,15.6,.6,2.4,s.tone(c,18))
 return s.data()
def quilt():
 s=Solid(84);s.box(-20,20,27,28.6,0,1.8,W);c=[RED,CREAM,TEAL,GOLD]
 for i in range(6):
  for j in range(4):x=-18+i*6;y=3+j*6;s.box(x,x+6,y,y+6,.2,1.2,c[(i+j*2)%4]);s.box(x+1.8,x+4.2,y+1.8,y+4.2,1.1,1.5,c[(i+j*2+1)%4])
 return s.data()
def mountfish():
 s=Solid(85);s.box(-10,10,2,15,0,1.6,W);s.box(-9,9,3,14,1.5,2,L);f=[84,142,176];ball(s,-.6,8.6,3.4,4.4,f,8,.8);s.box(-5,4.4,6,11,2,4.6,f);s.box(-4.6,4,5.8,7.2,2.2,4.9,CREAM);s.poly([(4,8.4,3),(9,12.6,3),(9,4.4,3)],f);s.box(-3.6,-2.4,9.4,10.6,6,6.8,INKY);s.poly([(-2,11.4,3),(2.4,11.4,3),(1.6,14.4,3)],f);s.box(-4,4,2.6,4.2,1.9,2.6,GOLD);return s.data()
def swords():
 s=Solid(86);s.tube(0,0,0,.1,.1,.1,W,n=4)
 for k in range(14):
  t=k/13;y=1+t*24
  for g in(-1,1):x=g*(-10+20*t);c=W if k<2 else GOLD if k==2 else IL;w=3 if k==2 else 1.2;s.box(x-w,x+w,y,y+2.1,.6 if g>0 else 1.4,1.6 if g>0 else 2.4,c)
 s.box(-6,6,8,19,1.6,3.4,TEAL);s.box(-4,4,5.6,8,1.6,3.4,TEAL);s.box(-6.6,6.6,18,20,1.6,3.8,GOLD);s.box(-1,1,7,18,3.3,4,GOLD);s.box(-5,5,12.4,14.4,3.3,4,GOLD);return s.data()
def wreath():
 s=Solid(87)
 for i in range(14):a=i*2*pi/14;ball(s,7.4*cos(a),10+7.4*sin(a),1.8,2.6,s.tone(LEAF if i%2 else LEAFL,14),12,1,7)
 for i in range(5):a=i*1.26+.4;ball(s,7.2*cos(a),10+7.2*sin(a),4,1.3,RED,6,n=6)
 s.box(-3.6,3.6,.6,3.4,3,4.4,RED);s.box(-1,1,-2,2,3.4,4.8,[166,40,44]);return s.data()
def wallbanner():
 s=Solid(88);s.box(-9,9,27,28.8,0,1.8,GOLD);s.box(-7.4,7.4,8,27,.3,1.2,VIOLET);s.poly([(-7.4,8,1.2),(0,1.6,1.2),(7.4,8,1.2)],VIOLET);s.box(-7.4,-6,8,27,1.1,1.6,GOLD);s.box(6,7.4,8,27,1.1,1.6,GOLD)
 for y,w in((22,1.4),(19,3),(16,4.4),(13,5.6)):s.poly([(-w,y-1.4,1.7),(w,y-1.4,1.7),(0,y+3.2,1.7)],EMB)
 s.box(-.8,.8,9,12,1.2,1.7,EMB);return s.data()
def photos():
 s=Solid(89)
 for x,y,w,h,c in((-15,6,5,8,PINK),(-3,3,5,5,BLUE),(-3,15,6,5,LEAFL),(11,5,7,9,FIRE)):s.box(x-w,x+w,y,y+2*h-3,0,1.2,GOLD if x<0 else W);s.box(x-w+1.2,x+w-1.2,y+1.2,y+2*h-4.2,1.1,1.6,[190,222,226]);s.box(x-w+1.2,x+w-1.2,y+1.2,y+h-1,1.5,1.9,c)
 return s.data()
def hangplant():
 s=Solid(90);s.box(-1,1,24,26,0,8,D);s.box(-.3,.3,13,25,6,6.6,CREAM);s.tube(0,6.4,7,12.6,2.6,4.8,CLAY,n=10);s.tube(0,6.4,12.4,13.2,5.2,5.2,[210,124,82],n=10)
 for i in range(8):a=i*.8;ball(s,4*cos(a),13.6+i%2,6.4+4*sin(a),2.4,s.tone(LEAFL,16),12,1,7)
 for x,n in((-5,6),(4.4,8),(0,4)):
  for k in range(n):ball(s,x+sin(k),11-k*1.7,9+cos(k)*.6,1.3,s.tone(LEAF,16),10,1,6)
 return s.data()
def pennants():
 s=Solid(91);c=[RED,GOLD,TEAL,PINK,EMB,BLUE,RED]
 for i in range(7):
  x=-20+i*5.8;f=lambda q:9+((q/21)**2)*8;a,b=x,x+5.4;s.poly([(a,f(a),1),(a+2.7,f(a+2.7)-7.4,1),(b,f(b),1)],c[i]);s.poly([(a,f(a)-.4,1.1),(b,f(b)-.4,1.1),(b,f(b)+.9,1.1),(a,f(a)+.9,1.1)],D)
 return s.data()
# ---- For the garden ----
def streetlamp():
 s=Solid(100);s.tube(0,0,0,3,4.6,3.6,INKY,n=8);s.tube(0,0,3,30,1.2,1.1,IR,n=8);s.box(-4.4,4.4,29,30.4,-4.4,4.4,INKY);s.box(-3.4,3.4,30.4,38,-3.4,3.4,EMB)
 for x in(-3.6,3.6):
  for z in(-3.6,3.6):s.box(x-.6,x+.6,30.4,38,z-.6,z+.6,INKY)
 s.tube(0,0,38,42,6,.6,INKY,n=8);ball(s,0,42.6,0,1.1,GOLD,4,n=6);return s.data()
def signpost():
 s=Solid(101);post(s,0,0,0,30,1.5);s.box(-10,5,21,26,1.4,2.8,L);s.poly([(5,21,2.8),(8.6,23.5,2.8),(5,26,2.8)],L);s.box(-5,10,13.6,18.6,1.4,2.8,s.tone(L));s.poly([(-5,18.6,2.8),(-8.6,16.1,2.8),(-5,13.6,2.8)],L);s.box(-7,2,23,24,2.7,3.1,D);s.box(-2,7,15.6,16.6,2.7,3.1,D);s.tube(0,0,0,2,4,3,ST,n=8);return s.data()
def trellis():
 s=Solid(102)
 for x in(-10,10):
  for z in(-4,4):post(s,x,z,0,30,1)
  for y in(6,14,22):s.box(x-.7,x+.7,y,y+1.2,-4,4,L)
 for i in range(6):s.box(-12,12,30+[0,2,3,3,2,0][i]*.6,31.6+[0,2,3,3,2,0][i]*.6,-6+i*2.2,-4.8+i*2.2,L)
 for i in range(26):x=(-10,10)[i%2]+sin(i*3)*2;ball(s,x,2+i*1.2,4.6*cos(i*1.7),2.3,s.tone(LEAF,16),12,1,6)
 for i in range(12):ball(s,-11+i*2,33+sin(i)*1,4*cos(i*2.1),2.3,s.tone(PINK if i%3==0 else LEAFL,10),10,1,6)
 return s.data()
def flowerbed():
 s=Solid(103);s.box(-11,11,0,2,-11,11,[104,70,48])
 for i in range(8):
  a=-11+i*3.1
  for z in(-11,11):ball(s,a,1.6,z,1.9,ST,16,.8,6);ball(s,z,1.6,a,1.9,ST,16,.8,6)
 c=[RED,EMB,PINK,VIOLET,WHITE]
 for i in range(5):
  for j in range(5):x,z=-7.6+i*3.8,-7.6+j*3.8;h=4+(i*3+j*5)%4;s.box(x-.3,x+.3,2,h,z-.3,z+.3,LEAF);ball(s,x,h+1,z,1.7,c[(i+j)%5],10,.8,6);s.box(x-1.4,x+1.4,2,3,z-1,z+1,s.tone(LEAFL))
 return s.data()
def stonelantern():
 s=Solid(104);s.box(-6,6,0,2.6,-6,6,ST);s.tube(0,0,2.6,12,2.6,2.2,SP,n=8);s.box(-5,5,12,13.8,-5,5,ST);s.box(-3.8,3.8,13.8,20,-3.8,3.8,EMB)
 for x in(-4,4):
  for z in(-4,4):s.box(x-.9,x+.9,13.8,20,z-.9,z+.9,ST)
 s.tube(0,0,20,24.6,9.4,1.6,ST,n=4);s.box(-7,7,19.6,21,-7,7,SP);ball(s,0,25.6,0,1.6,SP,6,n=8)
 for x,z in((-5,4),(3,6)):s.box(x-1.4,x+1.4,2.6,3.2,z-1.4,z,LEAFL)
 return s.data()
def birdhouse():
 s=Solid(105);post(s,0,0,0,22,1.2);s.box(-5.4,5.4,22,32,-4.6,4.6,[92,150,178]);s.gable(-5.4,5.4,32,38,-4.6,4.6,RED,[92,150,178],'z',1.6);s.tube(0,0,0,1.4,3.4,3,ST,n=8);s.box(-1.8,1.8,26,29.6,4.5,5,INKY);s.box(-.4,.4,24,24.8,4.6,8,W);ball(s,0,26.2,7.6,1.8,EMB,6,n=7);s.box(-.5,.5,26,26.8,9,10,FIRE);return s.data()
def gnome():
 s=Solid(106);s.tube(0,0,0,1.6,4.6,4.2,[104,140,70],n=10)
 for x in(-2,2):s.box(x-1.7,x+1.7,1.6,3.6,-1.6,3.4,D)
 s.tube(0,0,3,9.6,4,3,BLUE,n=10);s.tube(0,0,5.4,6.6,4,3.9,D,n=10,cap=False);ball(s,0,11.4,0,3,[242,184,140],4);ball(s,0,9.6,1.8,2.9,WHITE,4,1.1);ball(s,0,11.6,3,.9,[230,140,112],4,n=6);s.tube(0,0,13,22,3.8,.2,RED,n=10,k=4)
 for x in(-1,1):s.box(x*1.3-.4,x*1.3+.4,12.2,13.2,2.4,3.1,INKY)
 s.box(4,4.8,1.6,13,1.4,2.2,W);s.box(3.2,5.6,12,15,1.2,2.4,IL);return s.data()
def cart():
 s=Solid(107);s.box(-9,9,6,7.4,-6,6,L)
 for z in(-6,6):s.box(-9,9,7,11,z-.7,z+.7,W)
 for x in(-9,9):s.box(x-.7,x+.7,7,11,-6,6,W)
 s.box(-8.4,8.4,9.4,10,-5.4,5.4,[104,70,48]);c=[RED,PINK,EMB,VIOLET,WHITE,FIRE]
 for i in range(18):x,z=-7+(i%6)*2.8,-3.8+(i//6)*3.8;ball(s,x,11.6+(i*7)%3*.7,z,1.7,c[i%6] if i%3 else LEAFL,10,.9,6)
 for z in(-7.2,7.2):
  for k in range(10):a=k*pi/5;s.box(-2+4.6*cos(a)-1,-2+4.6*cos(a)+1,5+4.6*sin(a)-1,5+4.6*sin(a)+1,z-.6,z+.6,D)
  s.box(-3,-1,4,6,z-.8,z+.8,GOLD);s.box(-6,2,4.6,5.4,z-.4,z+.4,W);s.box(-2.4,-1.6,1,9,z-.4,z+.4,W)
 for z in(-4,4):s.box(9,12,7,8.4,z-.6,z+.6,W);s.box(7,8.4,0,6,z-.7,z+.7,W)
 return s.data()
def sundial():
 s=Solid(108);s.tube(0,0,0,2.4,8,7.4,ST,n=8);s.tube(0,0,2.4,12,3.2,2.8,SP,n=8);s.tube(0,0,12,14,8.2,8.2,ST,n=16);s.tube(0,0,14,14.4,7.2,7.2,CREAM,n=16)
 for i in range(12):a=i*pi/6;s.box(6*cos(a)-.5,6*cos(a)+.5,14.4,14.8,6*sin(a)-.5,6*sin(a)+.5,INKY)
 s.poly([(-.4,14.4,-5),(-.4,14.4,3.4),(-.4,21,-5)],GOLD);s.poly([(.4,21,-5),(.4,14.4,3.4),(.4,14.4,-5)],GOLD);s.poly([(-.4,21,-5),(-.4,14.4,3.4),(.4,14.4,3.4),(.4,21,-5)],GOLD);return s.data()
def pond():
 s=Solid(109);s.tube(0,0,0,.8,10.4,10.4,[60,150,184],n=16);s.tube(0,0,.8,1,7,7,[84,178,206],n=14)
 for i in range(14):a=i*2*pi/14;ball(s,10.4*cos(a),1,10.4*sin(a),2.2+i%3*.4,ST,18,.75,6)
 for x,z,r in((-4,3,2.6),(4,-2,2.2),(1,5,1.8)):s.tube(x,z,1,1.6,r,r,LEAFL,n=9)
 ball(s,-4,2.4,3,1.5,PINK,8,.8,7);s.box(6,6.8,1,10,-6,-5.2,LEAF);s.box(7.6,8.4,1,12,-4.4,-3.6,LEAF);s.box(7.4,8.6,11,14,-4.6,-3.4,W);s.box(5.8,7,9,12,-6.2,-5,W);return s.data()
def windvane():
 s=Solid(110);s.tube(0,0,0,3,4.4,3.4,ST,n=8);post(s,0,0,3,34,1);s.box(-7,7,28,29,-.4,.4,INKY);s.box(-.4,.4,28,29,-7,7,INKY)
 for a in range(6):
  t=a*pi/3+.2;x,y=8*cos(t),38+8*sin(t);c=[RED,CREAM,TEAL][a%3];s.poly([(0,38,1.4),(x,y,1.4),(8*cos(t+.7),38+8*sin(t+.7),1.4)],c);s.poly([(8*cos(t+.7),38+8*sin(t+.7),1.2),(x,y,1.2),(0,38,1.2)],c)
 ball(s,0,38,1.6,1.5,GOLD,4,n=8);return s.data()
def gazebo():
 s=Solid(111);s.tube(0,0,0,3,31,31,ST,n=8);s.tube(0,0,3,4.4,29,29,L,n=8);s.box(-7,7,0,1.6,28,34,SP)
 for i in range(8):
  a=(i+.5)*pi/4;x,z=26*cos(a),26*sin(a);post(s,x,z,4,34,1.5,CREAM);b=a+pi/4;X,Z=26*cos(b),26*sin(b)
  if i!=1:
   for k in range(6):t=k/6;px,pz=x+(X-x)*t,z+(Z-z)*t;s.box(px-.7,px+.7,4,13,pz-.7,pz+.7,CREAM)
   for y in(12.4,):
    for k in range(9):t=k/9;px,pz=x+(X-x)*t,z+(Z-z)*t;s.box(px-1.6,px+1.6,y,y+1.6,pz-1.6,pz+1.6,L)
 s.tube(0,0,34,36,29,29,W,n=8);s.tube(0,0,36,52,31,7,TEAL,n=8,k=12);s.tube(0,0,52,58,7,7,CREAM,n=8);s.tube(0,0,58,66,9,.4,TEAL,n=8,k=12);ball(s,0,67,0,1.8,GOLD,4,n=8)
 s.tube(0,0,4.4,11,1.6,1.6,W,n=8);s.tube(0,0,11,12.6,7,7,L,n=12);return s.data()
# ---- Landmarks along the wild trails. An X position in a loop may stand for a plank. ----
def oldbarn():
 s=Solid(120);r=[170,66,56];s.box(-30,30,0,2,-20,20,ST)
 for i in range(15):
  x=-29+i*4;h=26-(i>9)*(i-9)*4;s.box(x,x+3.7,2,h,-19.4,-18,s.tone(r,12))
  if abs(x+1)>8:s.box(x,x+3.7,2,h if i<11 else h-3,18,19.4,s.tone(r,12))
 for i in range(10):
  z=-19+i*3.8;s.box(-29.4,-28,2,26+min(i,9-i)*2.4,z,z+3.5,s.tone(r,12))
  if i<5:s.box(28,29.4,2,8+i%3*3,z,z+3.5,s.tone(r,12))
 for x in(-29,-9,9):post(s,x,18.6,2,27,1.5,CREAM)
 s.box(-10,10,25,27.6,18,20.4,CREAM)
 for i in range(8):
  x=-31+i*4.6
  for k in range(7):s.box(x,x+4.3,26+k*2.1,28+k*2.1,21-k*3,24.4-k*3,s.tone([104,92,104],10)) if not(i>4 and k>9-i) else None
  for k in range(7):s.box(x,x+4.3,26+k*2.1,28+k*2.1,-24.4+k*3,-21+k*3,s.tone([104,92,104],10)) if i<7 else None
 s.box(-32,4,40,42,-1.6,1.6,W)
 for x,z in((14,4),(21,8),(17,-5)):s.tube(x,z,2,9,5,5,[226,186,92],n=10);s.tube(x,z,9,9.4,3.4,3.4,GOLD,n=8)
 s.box(-7,-1,2,20,20,21,[120,48,44]);s.box(-6.4,-1.6,3.4,4.8,21,21.6,CREAM);s.box(-6.4,-1.6,17,18.4,21,21.6,CREAM);return s.data()
def fallentower():
 s=Solid(121)
 for i in range(12):
  a=i*pi/6
  for k in range(3+(i*5)%4+(3 if i in(7,8,9) else 0)):
   b=a+(k%2)*.26;x,z=15*cos(b),15*sin(b);s.box(x-3.9,x+3.9,k*5,k*5+4.8,z-3.4,z+3.4,s.tone(ST if k%2 else SP,12))
 s.tube(0,0,0,2,14,14,[96,88,84],n=12)
 for x,z,r in((20,12,3),(24,4,2.2),(9,22,2.6),(-19,14,2.4),(27,16,1.8),(16,20,2)):ball(s,x,r*.7,z,r*1.3,SP,16,.8,6)
 for k in range(9):s.box(3+k*2.6,5.8+k*2.6,2+(9-k)*2.1,4.6+(9-k)*2.1,11.6,13.6,W)
 post(s,-6,-8,2,48,1.2);s.box(-5.4,9,36,46,-8.6,-7.6,RED);s.box(9,13,38,46,-8.6,-7.6,RED);s.box(-2,2,39,43,-7.7,-7.2,CREAM)
 for x,z in((14,-6),(-14,8),(2,-15)):ball(s,x,17,z,3.6,LEAF,14,.8,7)
 return s.data()
def wagon():
 s=Solid(122);s.box(-20,20,8,10.4,-9,9,L)
 for z in(-9,9):s.box(-20,20,10,16,z-.8,z+.8,W)
 for x in(-20,20):s.box(x-.8,x+.8,10,16,-9,9,W)
 for j in range(6):
  x0=-19+j*5.4;c=CREAM if j%2 else TEAL;n=8
  for i in range(n):
   a,b=i*pi/n,(i+1)*pi/n;A,B=(x0,16+11*sin(a),9.6*cos(a)),(x0,16+11*sin(b),9.6*cos(b));q=[A,(x0+5.4,A[1],A[2]),(x0+5.4,B[1],B[2]),B];s.poly(q,c);s.poly(q[::-1],s.tone(c))
 for x in(-13,13):
  for z in(-11,11):
   for k in range(12):a=k*pi/6;s.box(x+6.4*cos(a)-1.4,x+6.4*cos(a)+1.4,6.6+6.4*sin(a)-1.4,6.6+6.4*sin(a)+1.4,z-1,z+1,D)
   s.box(x-6,x+6,6,7.2,z-.6,z+.6,L);s.box(x-.6,x+.6,1,12.4,z-.6,z+.6,L);s.box(x-1.5,x+1.5,5,8.2,z-1.4,z+1.4,GOLD)
 s.box(20,34,5,6.6,-3.6,-2,W);s.box(20,34,5,6.6,2,3.6,W)
 for x,z,h in((27,15,8),(20,18,6),(34,18,6.4)):s.box(x-4,x+4,0,h,z-4,z+4,L);s.box(x-4.4,x+4.4,h*.4,h*.4+1.4,z-4.4,z+4.4,W)
 s.box(24,30,8,10,12.6,17.4,VIOLET);ball(s,20,7.6,18,2.4,EMB,8);return s.data()
def standingstones():
 s=Solid(123);s.tube(0,0,0,1.6,26,25,[112,124,96],n=16);c=[126,132,150]
 for i in range(8):
  a=i*pi/4;x,z=20*cos(a),20*sin(a);h=[26,18,30,22,28,12,30,24][i];s.box(x-3.6,x+3.6,1,h,z-3,z+3,s.tone(c,10));s.box(x-2.8,x+2.8,h,h+2,z-2.4,z+2.4,s.tone([150,156,172],8));s.box(x-1,x+1,h*.45,h*.45+5,z+2.9,z+3.4,[130,236,226]);s.box(x+3.5,x+4,h*.45,h*.45+5,z-1,z+1,[130,236,226])
 for i in(1,5):pass
 s.box(-21,-7,30,34,-3+0,3,s.tone(c));s.tube(0,0,1.6,4,8,7,SP,n=8);s.tube(0,0,4,4.6,5.4,5.4,[120,232,222],n=8);ball(s,0,11,0,3.2,[190,255,246],6,1.4,6);return s.data()
def fieldclinic():
 s=Solid(124);s.box(-20,20,0,2,-15,15,L);c=[236,232,218]
 for x in(-18,18):
  for z in(-13,13):post(s,x,z,2,24,1.2)
 s.gable(-20,20,24,36,-15,15,c,c,'z',.5) if False else None
 for i in range(8):
  x=-20+i*5;q=LEAF if i in(3,4) else c;s.poly([(x,23,16),(x+5,23,16),(x+5,36,0),(x,36,0)],q);s.poly([(x,36,0),(x+5,36,0),(x+5,23,-16),(x,23,-16)],q)
 s.box(-20,20,35.4,37,-1,1,W);s.box(-19,19,2,22,-14,-13,c);s.box(-19,-18,2,22,-14,13,c)
 s.box(-13,3,2,7,-10,0,W);s.box(-13,3,7,9,-10,0,WHITE);s.box(-13,-8,9,10.6,-9,-1,[190,214,226]);s.box(9,17,2,14,-11,-3,W);s.box(8,18,14,15.4,-12,-2,L)
 for x,q in((10,LEAF),(13,TEAL),(16,VIOLET)):s.tube(x,-7,15.4,19.4,1.2,1.2,q,n=7)
 s.box(12,21,2,9,6,14,CREAM);s.box(14.8,18.2,3.4,7.6,14,14.5,LEAF);s.box(13.4,19.6,4.7,6.3,14,14.5,LEAF);s.box(-20,-10,12,22,15,16,WHITE);s.box(-16.4,-13.6,13.4,20.6,16,16.5,LEAF);s.box(-18.6,-11.4,15.6,18.4,16,16.5,LEAF);return s.data()
FLOOR_=dict(dining=dining,longtable=longtable,coffee=coffee,side=side,desk=desk,dresser=dresser,wardrobe=wardrobe,stove=stove,counter=counter,bathtub=bathtub,telescope=telescope,easel=easel,openshelf=openshelf,floorlamp=floorlamp,palm=palm,catbed=catbed,screen=screen,globe=globe,roundrug=roundrug,starrug=starrug,aquarium=aquarium)
TOPS=dict(vase=vase,candles=candles,fruit=fruit,teaset=teaset,books=books,tablelamp=tablelamp,cactus=cactus,fishbowl=fishbowl,photo=photo,cake=cake,gramophone=gramophone,bread=bread,orrery=orrery,scrolls=scrolls,potions=potions,mug=mug,jewelbox=jewelbox)
WALLS=dict(wallclock=wallclock,mirror=mirror,sconce=sconce,shelf=shelf,shelf2=shelf2,shield=shield,herbs=herbs,quilt=quilt,mountfish=mountfish,swords=swords,wreath=wreath,wallbanner=wallbanner,photos=photos,hangplant=hangplant,pennants=pennants)
GARDEN=dict(streetlamp=streetlamp,signpost=signpost,trellis=trellis,flowerbed=flowerbed,stonelantern=stonelantern,birdhouse=birdhouse,gnome=gnome,cart=cart,sundial=sundial,pond=pond,windvane=windvane,gazebo=gazebo,oldbarn=oldbarn,fallentower=fallentower,wagon=wagon,standingstones=standingstones,fieldclinic=fieldclinic)
def turned(d):
 """Wall pieces hang facing +X, like the older window and map models."""
 v,n,u,f=d;q=lambda a:np.c_[-a[:,2],a[:,1],a[:,0]];return q(v),q(n),u,f
if __name__=='__main__':
 path=Path('../../game/media/architecture.json');meta=json.loads(path.read_text())
 if not Path('cache/tex3').exists():Path('cache').mkdir(exist_ok=True);Path('cache/tex3').write_bytes(bytes(2048*2048*3))
 import os
 only=os.environ.get('ONLY','').split();every={**FLOOR_,**TOPS,**WALLS,**GARDEN}
 # reference/restyle.py bakes the detailed versions of these.
 detailed='aquarium wardrobe dresser stove catbed piano bathtub armchair gazebo trellis cart gnome oldbarn fallentower wagon standingstones'.split()
 names=[k for k in every if (k in only if only else k not in detailed)];sizes={}
 with run(3) as p:
  for name in names:
   make=every[name]
   d=make();d=turned(d) if name in WALLS else d;view(p,name,d,meta);m=meta[name]
   if name not in GARDEN:big=max(m['dim']);sizes[name]=round(float(np.ptp(d[0],0).max()),1);m['dim']=[round(v/big,4) for v in m['dim']]
  p.stdin.close();p.wait();assert not p.returncode
 path.write_text(json.dumps(meta,separators=(',',':')));Path('cache/realm.json').write_text(json.dumps(names));print(sizes)
