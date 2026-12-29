"""Garden pieces, curiosities, walls and the iron gate, modelled by hand. Baked by restyle.py."""
from town import *
import detailed as Q
def cap(a,b,r0,r1,m,n=16):
 """Tapered round bar between two points."""
 a,b=Vector(a),Vector(b);d=b-a;o=lathe(a.x,a.y,[(r0,0),(r1,d.length)],m,n,d.to_track_quat('Z','Y').to_euler(),a.z);return o
def turned(objs,angle,at=(0,0,0)):
 from mathutils import Matrix
 bpy.context.view_layer.update();T=Matrix.Translation(at);M=T@Matrix.Rotation(angle,4,'Z')@T.inverted()
 for o in objs:o.matrix_world=M@o.matrix_world
def since(n):return list(D.objects)[n:]
def track(fn):
 """Runs fn and returns only the objects it made."""
 old=set(D.objects);fn();return [o for o in D.objects if o not in old]
def cone(x,y,z,r,h,m,n=16,bot=.12):return lathe(x,y,[(r,0),(r*.98,h*bot),(.08,h)],m,n,z=z)
def leaves(x,y,z,r,m,n=9,s=.62):
 for i in range(n):
  a=random.random()*2*pi;h=random.uniform(-.7,.8);q=math.sqrt(max(0,1-h*h));ball(x+cos(a)*q*r*.62,y+sin(a)*q*r*.62,z+h*r*.55,r*s*random.uniform(.75,1.05),m)
green=lambda:cloth('leaf','4f8f34','a8d060',2.2)
green2=lambda:cloth('leaf2','3b7430','7fb648',2.2)
def bloom(x,y,z,c,r=1.1):
 m=plain('petal'+c,c,.6)
 for i in range(5):a=i*2*pi/5;ball(x+cos(a)*r*.62,y+sin(a)*r*.62,z,r*.52,m,(1,1,.6))
 ball(x,y,z+r*.22,r*.42,plain('heart','ffd23e',.5))
red=lambda a='Z':wood('barnred','7d231e','a8352a','c9513c',a)
white=lambda a='Z':wood('whitewood','c9b996','e9dcbc','fff4da',a)
slate=lambda:stone('slate','5b5568','8a8398',.3)
def wheel(x,y,z,r,side=False,t=1.3):
 """Spoked wheel. The axle runs from front to back, or left to right with side."""
 def go():
  k=16
  for i in range(k):
   a=(i+.5)*2*pi/k;w=pi*r/k*1.02;box(cos(a)*r*.9-r*.11,cos(a)*r*.9+r*.11,-t/2,t/2,sin(a)*r*.9-w,sin(a)*r*.9+w,walnut('Z'),.25,(0,-a,0))
  for i in range(8):a=i*pi/4;box(cos(a)*r*.45-r*.42,cos(a)*r*.45+r*.42,-t*.28,t*.28,sin(a)*r*.45-r*.07,sin(a)*r*.45+r*.07,oak(),.15,(0,-a,0))
  lathe(0,t*.75,[(r*.2,0),(r*.22,t*.3),(r*.22,t*1.2),(r*.13,t*1.5)],iron(),16,(pi/2,0,0))
 o=track(go);from mathutils import Matrix;bpy.context.view_layer.update();M=Matrix.Translation((x,y,z))@Matrix.Rotation(pi/2 if side else 0,4,'Z')
 for q in o:q.matrix_world=M@q.matrix_world
# ---- indoors ----
def aquarium():
 """The fish swim in front of the glass between heights 17 and 30. See tank() in game/view.js."""
 box(-20.7,20.7,-8.5,8.5,0,2,walnut(),.35);box(-20,20,-7.8,7.8,1.8,14,oak(),.3)
 for x in(-20,-6.7,6.7,20):box(x-.9+(-x*.03),x+.9-(x*.03),-8.5,-7.3,1.8,14,walnut('Z'),.3)
 for x in(-13.4,0,13.4):panel(x-5.7,x+5.7,-8.4,2.4,13.2,oak,pine('Z'),1.2);knob(x+3.6,-8.4,8,brass(),.6)
 for s in(-1,1):panel_=[box(s*20.1-.35,s*20.1+.35,y-2,y+2,3,13,pine('Z'),.2) for y in(-5,0,5)]
 box(-20.8,20.8,-8.6,8.6,13.8,15.6,walnut(),.4)
 water=plain('water','2aa0cf',.2);deep=plain('deep','1b78ad',.2);sand=stone('sand','d9a95c','f4d48e',.6)
 box(-19.4,19.4,-7.4,7.4,15.6,31.6,water,.1)
 for z,c in((27.5,'48bfe2'),(23.5,'35afd9')):
  m=plain('w'+c,c,.2);box(-19.42,19.42,-7.43,7.43,z,31.5 if z>27 else 27.5,m,0)
 for i in range(5):x=-15+i*7.4;box(x-1.1,x+1.1,-7.46,-7.4,19,31.3,plain('ray','62cdea',.2),0,(0,.28,0))
 box(-19.5,19.5,-7.5,7.5,15.6,17.4,sand,.3)
 for i in range(14):ball(-18+i*2.7+random.uniform(-.8,.8),-7.3,17.4,random.uniform(.5,1.1),[sand,rock(),dark()][i%3],(1,.5,.7))
 weed=plain('weed','2f9a4c',.6);weed2=plain('weed2','6cc24a',.6)
 for x,h,m in((-17,11,weed),(-15.6,8,weed2),(-13.6,5,weed),(6,6,weed2),(12.6,9,weed),(17.2,11,weed2),(16,7,weed)):pipe([(x+sin(k*1.3)*.8,-7.5,17+h*k/5) for k in range(6)],.55,m)
 g=stone('keepstone','8d879d','bdb6c8',.4)
 for x,h in((-10.6,8),(-8,5.6),(-5.4,8)):box(x-1.4,x+1.4,-7.9,-6.9,17,17+h,g,.2);[box(x+d-.4,x+d+.4,-7.95,-6.9,17+h,18+h,g,.1) for d in(-1,0,1)]
 box(-8.7,-7.3,-8,-7.3,17,20,plain('arch','3a3350',.6),.3)
 for a in range(5):cap((1,-7.6,17),(1+(a-2)*1.3,-7.7,21.5-abs(a-2)*.8),.6,.4,plain('coral','ff8aa8',.6))
 for i in range(6):ball(10.4+sin(i*2)*.6,-7.5,19+i*1.9,.32,plain('bubble','d8f6ff',.2))
 for s in(-1,1):
  for k in range(3):pipe([(s*19.5,-5+k*4+sin(q*1.3)*.7,17+q*(1.6+k*.4)) for q in range(6)],.5,[weed,weed2,weed][k])
  for y in(-7.6,7.6):box(s*19.6-.75,s*19.6+.75,y-.7,y+.7,15.4,32.4,brass(),.25)
 for y in(-7.6,7.6):box(-20,20,y-.7,y+.7,31.4,32.7,brass(),.3)
 for x in(-19.6,19.6):box(x-.75,x+.75,-7.6,7.6,31.4,32.7,brass(),.3)
 box(-19,19,-7,7,31.4,32,plain('top','8fe4f6',.1),0);box(-10,10,-3.6,3.6,32,34,walnut(),.5);box(-8.8,8.8,-2.6,2.6,33.8,34.2,oak(),.2)
def bathtub():
 en=plain('enamel','f6f1e6',.15);inn=plain('enamel2','ded9d6',.2);N=48
 def oval(rows,m,smooth=True):
  v=[];f=[]
  for a,b,z in rows:
   for i in range(N):t=i*2*pi/N;c,s=cos(t),sin(t);v.append((a*abs(c)**.72*(1 if c>0 else -1),b*abs(s)**.8*(1 if s>0 else -1),z))
  for k in range(len(rows)-1):
   for i in range(N):j=(i+1)%N;f.append((k*N+i,k*N+j,k*N+N+j,k*N+N+i))
  f.append(tuple((len(rows)-1)*N+i for i in range(N)));f.append(tuple(range(N))[::-1]);me=D.meshes.new('o');me.from_pydata(v,[],f);o=D.objects.new('o',me);bpy.context.collection.objects.link(o);return done(o,m,0)
 oval([(14,6,2.6),(16.4,7.6,3.2),(18,8.6,6),(18.8,9,12),(19.2,9.2,16.8),(20.1,9.6,17.2),(20.2,9.7,18),(19.8,9.5,18.6),(18.8,8.7,18.6),(18.4,8.4,17.6)],en)
 oval([(18.3,8.3,17.0),(18.3,8.3,17.3)],plain('bath','5cc4e0',.1));oval([(19.0,9.3,12.6),(19.0,9.35,13.4)],brass())
 for x in(-13,13):
  for y in(-5.8,5.8):pipe([(x,y,4),(x*1.12,y*1.18,3.4),(x*1.14,y*1.22,1.4),(x*1.2,y*1.34,.7)],1.05,brass());ball(x*1.2,y*1.36,.9,1.2,brass(),(1,1,.75))
 foam=plain('foam','ffffff',.7)
 for i in range(26):a=random.random()*6.28;r=random.random()**.5;ball(-9+cos(a)*r*7,sin(a)*r*5.6,17.5+random.uniform(0,1.4)*(1.2-r),random.uniform(1,2),foam)
 y=plain('duck','ffc928',.35);ball(3.4,-1,18.4,1.9,y,(1.25,1,.8));ball(4.6,-1,20.3,1.25,y);cap((5.6,-1,20.2),(6.9,-1,20),.55,.2,plain('beak','f2752a',.4));ball(5.2,-2,20.7,.26,plain('eye','2a2028',.2))
 lathe(16,0,[(1.2,0),(1.2,.6),(.7,1),(.7,4)],brass(),16,z=18.4);pipe([(16,0,22),(16,0,24),(14,0,24.4),(12.2,0,23.4),(12,0,21.6)],.75,brass())
 for s in(-1,1):lathe(16,s*3.4,[(.9,0),(.9,.5),(.5,.8),(.5,2)],brass(),14,z=18.4);[box(16-1.6,16+1.6,s*3.4-.3,s*3.4+.3,20.2,20.8,brass(),.2,(0,0,a)) for a in(0,pi/2)]
def catbed():
 lathe(0,0,[(7.4,0),(8.4,.6),(8.8,2.6),(8.7,5),(7.8,6),(6.7,5.6),(6.4,3.6),(.1,3.4)],cloth('basket','b8612e','f0a868',5),40)
 for z in(1.4,3.2,4.9):lathe(0,0,[(8.75,0),(9.05,.35),(8.75,.7)],wood('wicker','8a4a22','b86f34','dc9a56'),40,z=z-.35)
 pillow(-6.2,6.2,-6.2,6.2,2.8,5,cloth('cushion','f0e2c4','fffaf0',4),2,puff=.5)
 f=cloth('fur','ef8f2c','ffc46a',2.4);s=cloth('fur2','c9641c','f0a04c',2.4);ball(.6,1.2,6.2,4.8,f,(1.08,.92,.72));ball(-3.6,-2,6.2,3,f,(1,1,.86))
 for k in range(5):a=.3+k*.36;pipe([(.6+cos(a)*4.6*q*.9-.2,1.2+sin(a)*4*q,6.1+3.4*math.sqrt(max(0,1-q*q*.9))) for q in(-.7,-.35,0,.35,.7)],.34,s) if k%2==0 else None
 for x in(-5.2,-2.2):cone(x,-1.8,8,1.05,2,f,8,.05);cone(x,-2.15,8.1,.6,1.3,plain('ear','f7b2a0',.7),8,.05)
 ball(-4,-4.4,5.7,1.1,plain('muzzle','fff2dc',.8),(1.1,.6,.75));ball(-4,-5.05,6.1,.3,plain('nose','d9606a',.5));[pipe([(x-.6,-4.7,6.9),(x,-4.95,6.6),(x+.6,-4.7,6.9)],.16,plain('lid','5a2f22',.6)) for x in(-5.1,-2.9)]
 pipe([(4.6,1,5.2),(5.4,-2,5.3),(3.4,-4.6,5.3),(0,-5,5.3)],1.15,f);ball(-.2,-5,5.4,1.2,plain('muzzle','fff2dc',.8))
# ---- garden ----
def gazebo():
 k=8;ST=cream();r=rock()
 lathe(0,0,[(32,0),(32,2.4),(30.4,2.6),(30.4,4.6)],r,8,(0,0,pi/8));lathe(0,0,[(29.6,0),(29.6,.5)],pine(),8,(0,0,pi/8),4.5)
 for i in range(11):x=-26+i*5.2;h=math.sqrt(max(0,28.4**2-x*x))*.93;box(x-2.5,x+2.5,-h,h,4.7,5.2,oak('Y'),.15)
 box(-7,7,-33.4,-28,0,1.6,r,.3);box(-6.4,6.4,-31.4,-27.6,1.5,3.3,r,.3)
 for i in range(k):
  a=i*2*pi/k+pi/8;x,y=26.5*cos(a),26.5*sin(a);lathe(x,y,[(2,0),(2,1.4),(1.3,2),(1.25,24),(1.7,25),(2,26)],white(),16,z=4.6)
  b=a+2*pi/k;x2,y2=26.5*cos(b),26.5*sin(b);dx,dy=x2-x,y2-y;L=math.hypot(dx,dy);t=math.atan2(dy,dx);mx,my=(x+x2)/2,(y+y2)/2
  box(mx-L/2,mx+L/2,my-.8,my+.8,28.4,31,white('X'),.3,(0,0,t))
  for s in(.17,.83):pipe([(x+dx*(s-.12 if s<.5 else s+.12),y+dy*(s-.12 if s<.5 else s+.12),24),(x+dx*s,y+dy*s,28.6)],.6,white())
  if abs(mx)<4 and my<0:continue
  for z in(8,13.4):box(mx-L/2+1.4,mx+L/2-1.4,my-.55,my+.55,z,z+1.1,white('X'),.2,(0,0,t))
  for q in range(1,7):lathe(x+dx*q/7,y+dy*q/7,[(.45,0),(.75,1.6),(.4,3),(.6,4.6)],white(),10,z=8.8)
 lathe(0,0,[(31,0),(31.4,1),(30,2)],timber('X'),8,(0,0,pi/8),30.4)
 for j in range(6):
  r0=31.5-j*4.3;z=31.6+j*3.5
  for i in range(k):
   a=i*2*pi/k;w=r0*math.sin(pi/k)*2;n=max(2,int(w/4.6))
   for q in range(n):
    u=(q+.5)/n-.5+(.5/n if j%2 and q<n-1 else 0)*0;rad=(r0-2.2)*cos(pi/k);cx,cy=rad*cos(a)-u*w*.93*sin(a),rad*sin(a)+u*w*.93*cos(a)
    box(cx-2.95,cx+2.95,cy-w/n*.47,cy+w/n*.47,z+.6,z+2,teal(),.35,(0,radians(33),a))
 for i in range(k):a=i*2*pi/k+pi/8;cap((31.6*cos(a),31.6*sin(a),32.4),(6*cos(a),6*sin(a),53.6),.95,.8,timber('X'))
 lathe(0,0,[(6.4,0),(6.4,5.4)],white(),8,(0,0,pi/8),52);lathe(0,0,[(8.8,0),(7.4,2.4),(4,6),(.6,8)],teal(),8,(0,0,pi/8),57);lathe(0,0,[(.8,0),(1.7,1),(1.9,2.2),(1,3.6),(.1,4.4)],brass(),16,z=64)
 lathe(0,3,[(3.4,0),(3.8,.6),(1.4,1.4),(1.3,6.6),(7.6,7.4),(7.8,8.6),(7.2,9)],oak(),32,z=5);[lathe(x,y,[(2.6,0),(2.9,.6),(2.9,5),(2.4,5.6)],walnut('Z'),20,z=5) for x,y in((-11,2),(11,5))]
def trellis():
 for x in(-13.2,13.2):
  for y in(-5.4,5.4):box(x-1.15,x+1.15,y-1.15,y+1.15,0,32.6,oak('Z'),.35);box(x-1.7,x+1.7,y-1.7,y+1.7,0,2,rock(),.4)
  for z in(7,14,21,28):box(x-.5,x+.5,-5,5,z,z+1,oak('Y'),.2)
 for y in(-5.4,5.4):box(-15.7,15.7,y-.8,y+.8,32,34,oak(),.35)
 for i in range(7):x=-13.6+i*4.53;box(x-.65,x+.65,-7.2,7.2,33.8,35.2,pine('Y'),.3)
 for s in(-1,1):
  for i in range(26 if s>0 else 15):z=random.uniform(1,33) if s>0 else random.uniform(1,33)*.9;leaves(s*13.4+random.uniform(-1.6,1.6),random.uniform(-5.6,5.6),z,1.9,[green(),green2()][i%2],4)
 for i in range(24):leaves(random.uniform(-14,14.6),random.uniform(-5.6,5.6),35.2+random.uniform(0,1),2.1,[green(),green2()][i%2],4)
 for i in range(22):bloom(-14.6+i*1.4,-6.6+random.uniform(-.6,.6) if i%2 else random.uniform(-3,4),36.4+random.uniform(-.6,.8),['ff9ac0','ff7aa8','ffd0e0'][i%3],1.35)
 for z in(6,12,17,24,30):bloom(13+random.uniform(-1,1),-6.9,z,'ff9ac0',1.2);bloom(-13+random.uniform(-1,1),-6.8,z*.8+2,'ffd0e0',1.1)
def cart():
 box(-9.4,9.4,-6.2,6.2,5,6.4,oak(),.3)
 for y in(-6.4,6.4):
  for i in range(2):box(-9.8,9.8,y-.5,y+.5,6+i*2.3,8.2+i*2.3,oak(),.35)
 for x in(-9.6,9.6):
  for i in range(2):box(x-.5,x+.5,-6.4,6.4,6+i*2.3,8.2+i*2.3,oak('Y'),.35)
 for x in(-9.7,9.7):
  for y in(-6.5,6.5):box(x-.8,x+.8,y-.8,y+.8,5,11.4,walnut('Z'),.3)
 box(-9.2,9.2,-6,6,8.6,9.6,plain('soil','5a3524',.95),.2)
 for i in range(26):leaves(random.uniform(-8,8),random.uniform(-5,5),10,1.6,[green(),green2()][i%2],3)
 for i in range(28):bloom(-7.8+(i%7)*2.6+random.uniform(-.4,.4),-4.8+(i//7)*3.2+random.uniform(-.4,.4),11.6+random.uniform(0,1.2),['ff7aa8','ffd23e','ffffff','ff9a3c','c08af0'][(i*3+i//7)%5],1.3)
 for y in(-8.2,8.2):wheel(-4.6,y,4.9,4.9)
 cap((-4.6,-8,4.9),(-4.6,8,4.9),.6,.6,iron())
 for y in(-4.8,4.8):box(6.2,7.6,y-.7,y+.7,0,5.4,walnut('Z'),.3);box(8,14,y-.6,y+.6,6.6,7.8,walnut(),.35)
def gnome():
 lathe(0,0,[(4.7,0),(4.9,.5),(4.3,1.2)],cloth('grass','5c9a3a','a8d468',3),24)
 for x in(-1.7,1.7):ball(x,-1.6,1.7,1.6,walnut(),(1,1.35,.72))
 lathe(0,0,[(3.1,0),(3.5,1.4),(3.3,4),(2.5,6.6),(1.6,7.6)],cloth('coat','2f62b8','7fa8f0',3),28,z=1.5);lathe(0,0,[(3.5,0),(3.55,.9)],walnut(),28,z=4.2);box(-.8,.8,-3.8,-3.2,4,5.4,brass(),.2)
 for s in(-1,1):cap((s*2.4,0,7.6),(s*3.6,-1.6,5.4),1,.85,cloth('coat','2f62b8','7fa8f0',3));ball(s*3.6,-2,5,.85,plain('skin','f2b07c',.6))
 ball(0,0,9.9,2.5,plain('skin','f2b07c',.6));ball(0,-2.6,9.7,.72,plain('nose2','ee8f68',.5));[ball(x,-2.25,10.7,.3,plain('eye','2a2028',.2)) for x in(-.95,.95)]
 b=cloth('beard','efe8dc','ffffff',3);ball(0,-1.7,7.6,2.3,b,(1.05,.7,1.15));ball(0,-2,5.6,1.4,b,(.9,.6,1.2));[ball(s*1,-2.4,8.9,1,b,(1.1,.6,.6)) for s in(-1,1)]
 h=cloth('hat','c62f28','ff8a6a',3);lathe(0,.1,[(3.1,0),(3.2,.6),(2.5,2.6),(1.5,5.6),(.7,8.2),(.12,9.6)],h,28,z=11.2);lathe(0,.1,[(3.3,0),(3.45,.5),(3.2,1)],h,28,z=11)
 cap((3.9,-2.4,.6),(3.9,-2.4,11.4),.36,.32,oak('Z'));box(3.1,4.7,-2.75,-2.05,10.8,14,iron(),.25)
# ---- curiosities of the wild ----
def tuftgrass(x,y,m,n=5):
 for i in range(n):a=i*2*pi/n;cap((x,y,0),(x+cos(a)*1.2,y+sin(a)*1.2,random.uniform(1.8,3)),.32,.04,m,6)
def hay(x,y,r=5,h=7.5):
 lathe(x,y,[(r*.96,0),(r,h*.1),(r,h*.9),(r*.96,h)],wood('hay','c98a26','e8b440','ffdc78','Z'),24)
 for z in(.25,.7):lathe(x,y,[(r+.12,0),(r+.12,.5)],walnut(),24,z=h*z)
def oldbarn():
 course(-32,32,-23,23,0,2.2,1,rock(),7);box(-30,30,-21,21,1.6,2.6,cloth('dirt','8a6a4a','b89468',2),.2)
 # The left half still has its roof. The right half lost it, and the wall steps down.
 for i in range(20):
  x=-29+i*3.05
  if x<-4:h=24
  else:h=24-(x+4)*.62+random.uniform(-2,1.5)
  if not -18<x<-9:box(x-1.4,x+1.4,-22,-21,2,max(4,h if x<-4 else h-11),red(),.2)
  box(x-1.4,x+1.4,21,22,2,max(6,h+3),red(),.2)
 for i in range(14):y=-20+i*3.05;box(-30.8,-29.8,y-1.4,y+1.4,2,25+(1-abs(y)/21)*15,red(),.2);box(30,31,y-1.4,y+1.4,2,max(4,9+3*sin(i*1.7)),red(),.2);box(-4.4,-3.6,y-1.4,y+1.4,2,24+(1-abs(y)/21)*14 if y>-4 else 5,wood('barndark','4f1714','6e241e','8a342a','Z'),.2)
 for x in(-30.3,-4):
  for y in(-21.4,21.4):box(x-1.4,x+1.4,y-1.4,y+1.4,2,25,white(),.35)
 box(30.4-1.4,30.4+1.4,20,22.8,2,13,white(),.35)
 door(-13.5,-21.9,2.4,8,14);box(-30.8,-3.4,-22.6,-21.2,23.4,25.4,white('X'),.3);box(-21,-25,-22.4,-21.6,9,16,white('X'),.2) if False else None
 a=math.atan2(17,24)
 for s in(-1,1):
  for r in range(7):
   t=(r+.5)/7;y=s*24*(1-t);z=25+17*t;x=-33+random.uniform(-.4,.4)
   while x<-3.4:
    q=min(-2+random.uniform(-2.4,2.4) if x>-9 else 99,x+random.uniform(4.2,5.4))
    if random.random()>.05:box(x+.08,q-.08,y-2.4,y+2.4,z-.3,z+1.2,slate(),.35,(-s*(a-.08),0,0))
    x=q
 box(-33.4,8,-1,1,41.4,43.4,timber('X'),.4);cap((2,0,41.6),(16,-13,3),1,.9,timber('X'))
 for y in(-22,22):cap((-4,y,24.6),(-4,0,42),.9,.9,timber('Y'))
 for x,y in((8,-8),(19,-11),(15,-2)):hay(x,y,5,7)
 wheel(25.5,9,6.4,5.4,True)
 for x,y in((-24,-23.6),(-2,-23.4),(24,-22.6),(31,-20)):tuftgrass(x,y,green())
 for i in range(6):leaves(-30+random.uniform(-1,1),-22+random.uniform(-.6,.6),4+i*3.4,2,green2(),4)
def fallentower():
 g=stone('ruin','8d8794','c3bcb8',.25)
 for r in range(11):
  z=2+r*3.8;R=15.2-r*.16
  for i in range(15):
   a=(i+(r%2)*.5)*2*pi/15;top=44-37*(.5-.5*cos(a+1.0))*(.75+.25*sin(a*3))
   if z>top+random.uniform(-3,2):continue
   if r<4 and abs(((a+pi/2+pi)%(2*pi))-pi)<.24:continue
   x,y=R*cos(a),R*sin(a);w=R*pi/15*.97;box(x-2.4,x+2.4,y-w,y+w,z+.06,z+3.74,g,.55,(0,0,a))
 lathe(0,0,[(17.6,0),(17.4,2),(13,2.2)],rock(),20);lathe(0,0,[(13,0),(13,.6)],plain('hollow','3c3540',.9),20,z=2)
 box(-3.4,3.4,-14.6,-12.8,2,16,plain('gloom','2a242e',.9),.2);[box(s*4.4-1,s*4.4+1,-17.2,-13.6,2,14.4,g,.4) for s in(-1,1)];box(-6.2,6.2,-17.4,-13.6,14.2,17.4,g,.5)
 for x,y,s in((14,-13,4),(18,-8,2.6),(-15,-13,3.4),(-18.6,-6,2.4),(8,-17,2.4),(19,2,3),(-6,-18.4,2),(12,-17.6,1.8)):box(x-s*.6,x+s*.6,y-s*.5,y+s*.5,0,s*.9,g,.5,(random.uniform(-.2,.2),random.uniform(-.2,.2),random.uniform(0,3)))
 cap((3,4,2),(3,4,48),.8,.6,oak('Z'));ball(3,4,48.4,1,brass());me=[box(3.4+i*2.1,5.6+i*2.1,3.7,4.3,39.4-(i%2)*.6-i*.3,46.4-(i%2)*.6-i*.2,cloth('flag','c4412e','ff9a78',3),.15) for i in range(5)];box(6.6,9.6,3.5,4.5,41,44.6,cloth('sun','f0c050','fff0b0',3),.3)
 for i in range(16):leaves(-11.6+random.uniform(-3,3),-11.4+random.uniform(-2,2),3+i*1.7,2,[green(),green2()][i%2],4)
 for i in range(9):leaves(10+random.uniform(-3,4),-11+random.uniform(-3,2),random.uniform(2,12),1.8,green2(),4)
 for i in range(6):cap((10+i*1.4,-15.6,1+i*2.1),(12.8+i*1.4,-13.8,1+i*2.1),.5,.5,oak()) 
 for s in(0,1):cap((9.4+s*3,-16+s*2,0),(18+s*3,-14.6+s*2,14),.5,.5,oak('Z'))
def wagon():
 box(-21,16,-9,9,8.4,10,oak(),.35)
 for y in(-9.2,9.2):
  for i in range(2):box(-21.6,16.4,y-.5,y+.5,9.6+i*2.7,12.2+i*2.7,oak(),.35)
  for x in(-20,-8,4,15):box(x-.7,x+.7,y-.9,y+.9,8.6,15.6,walnut('Z'),.3)
 for i in range(2):box(-21.8,-20.8,-9,9,9.6+i*2.7,12.2+i*2.7,oak('Y'),.35);box(15.6,16.6,-9,9,9.6+i*2.7,12.2+i*2.7,oak('Y'),.35)
 c1,c2=cloth('canvas','efe2c4','fffaf0',3),cloth('canvasteal','2c8a8c','8fd8d0',3)
 for i in range(9):
  x=-21.4+i*3.5
  for k in range(13):
   a=pi*k/12;R=10.2+(.5 if i%2 else 0);y,z=R*cos(a),14.6+13*sin(a)*(1+(.03 if i in(0,8) else 0));box(x-1.85,x+1.85,y-1.6,y+1.6,z-.35,z+.45,c2 if i%2 else c1,.25,(-(pi/2-a) if False else a-pi/2,0,0))
 for x in(-23,9.6):
  pts=[(x,10.4*cos(pi*k/8),14.4+13.4*sin(pi*k/8)) for k in range(9)];pipe(pts,.55,walnut())
 box(-22.6,-22.2,-9.6,9.6,14,24,plain('gloom2','4a3440',.9),0) if False else None
 for x,r in((-14.6,7.2),(9.4,6.2)):
  for y in(-11.4,11.4):wheel(x,y,r,r)
  cap((x,-11,r),(x,11,r),.8,.8,walnut('Y'))
 for y in(-3.4,3.4):cap((15.6,y,8.8),(29.6,y*.8,1.4),.75,.6,oak())
 cap((24.6,-4,3.9),(24.6,4,3.9),.5,.5,walnut('Y'))
 for x,y,s in((20,-13.4,5),(25.8,-11.6,4.4),(21.8,-12.8,4)):
  z=5 if s==4 else 0
  for i in range(3):box(x-s/2,x+s/2,y-s/2,y+s/2,z+i*s/3+.05,z+(i+1)*s/3-.05,pine(),.25)
  [box(x+a*s/2-.4,x+a*s/2+.4,y-s/2-.3,y-s/2+.4,z,z+s,walnut('Z'),.15) for a in(-.85,.85)]
 barrel(13.4,-15.4,7,2.9,plain('apple','d8402e',.4));lantern(16.8,-8.9,11)
def standingstones():
 lathe(0,0,[(27,0),(27.2,.8),(25.4,1.7)],cloth('meadow','5f8a45','a8cc70',1.6),40);g=stone('menhir','6f7488','a9b0c4',.18);glowc=plain('runeglow','7af4ea',.3);moss_=cloth('mossy','5c8a38','a4cc5a',2)
 N=8
 for i in range(N):
  a=i*2*pi/N+pi/8;x,y=21*cos(a),21*sin(a);h=[24,20,27,18,22,16,19,25][i];h*=1.18;w=4.5
  o=track(lambda:([box(-w+k*.35,w-k*.35,-2.6+k*.2,2.6-k*.2,1+k*h/4,1.15+(k+1)*h/4,g,.9,(0,0,random.uniform(-.05,.05))) for k in range(4)],[box(-.35+dx,.35+dx,-3,-2.2,z,z+l,glowc,.1,(0,rr,0)) for dx,z,l,rr in((0,h*.36,h*.34,0),(-1,h*.55,h*.15,.7),(1,h*.42,h*.15,-.7))],ball(random.uniform(-1.4,1.4),0,h+1,1.9,moss_,(1.2,1,.4))))
  from mathutils import Matrix
  bpy.context.view_layer.update();M=Matrix.Translation((x,y,0))@Matrix.Rotation(a+pi/2+pi,4,'Z')@Matrix.Rotation(random.uniform(-.05,.05),4,'Y')
  if y>8:M=Matrix.Translation((x,y,0))
  if y<-8:M=Matrix.Translation((x,y,0))
  for q in o:q.matrix_world=M@q.matrix_world
  leaves(x+random.uniform(-3,3),y-3.4,1.6,1.4,green(),3)
 # A lintel still rests on the tallest pair at the back.
 a,b=[(21*cos(i*pi/4+pi/8),21*sin(i*pi/4+pi/8)) for i in(1,2)];box((a[0]+b[0])/2-12.6,(a[0]+b[0])/2+12.6,16.6,22.4,30.6,36.2,g,1);[leaves(x,19.4,36.4,1.6,moss_,4) for x in(-6,3)]
 lathe(0,0,[(6.4,0),(6.2,2),(4.6,2.4),(4.2,5),(5.2,5.6),(5.2,7)],g,8,z=1.2);lathe(0,0,[(2.4,0),(3.1,4),(2.2,8.4),(.1,12)],plain('orbglow','a8fff4',.2),6,z=8);[lathe(sin(i*2.1)*2.6,cos(i*2.1)*2.6,[(1,0),(1.2,1.6),(.1,4.4)],glowc,6,z=8) for i in range(3)]
 for i in range(8):t=i*pi/4;box(cos(t)*12-.5,cos(t)*12+.5,sin(t)*12-1.4,sin(t)*12+1.4,1.5,1.85,glowc,.1,(0,0,t))
# ---- walls: length along y, 40 apart ----
darkwood=lambda a='Y':wood('fence','6a2f16','96481f','bd6a32',a)
gun=lambda:metal('gunmetal','5a4d55','a8949a',.5,.3,.5)
L=12.67
def walls():
 # 0 stone with sandy caps
 m,s=stone('mauve','6f5a60','9a8284',.25),stone('capstone','bd7c3c','dda05a',.3);n=4
 box(-3.1,3.1,-L,L,0,15.4,m,0)
 for r in range(3):
  k=-L-(r%2)*3.4
  while k<L-.2:
   q=k+random.uniform(5.8,7);lo,hi=max(-L,k)+.06,min(L,q)-.06
   if hi-lo>.7:[box(g*3.1-.5,g*3.1+.5,lo,hi,r*5.1+.08,r*5.1+5.0,m,.45) for g in(-1,1)]
   k=q
 for y in(-1,1):[box(-3.3,3.3,y*L-.25,y*L+.25,r*5.1+.1,r*5.1+5,m,.2) for r in range(3)]
 for i in range(n):w=2*L/n;box(-4.3,4.3,-L+i*w+.05,-L+(i+1)*w-.05,15.3,19.4,s,.7)
 # 1 iron plates
 x=40;box(x-2.8,x+2.8,-L,L,0,19.6,gun(),.2)
 for r in range(3):[box(x+g*3-.8,x+g*3+.8,-L+.1,L-.1,.4+r*6.4,6.5+r*6.4,gun(),.5) for g in(-1,1)]
 for y in(-9.6,9.6):
  box(x-4.7,x+4.7,y-2.5,y+2.5,0,20.8,gun(),.7);box(x-5.1,x+5.1,y-2.9,y+2.9,19.6,22.1,gun(),.6)
  for z in(3,8.6,14.2,18.4):[ball(x+g*4.8,y+d,z,.55,plain('rivet','b9b2c0',.4)) for g in(-1,1) for d in(-1.5,1.5)]
 for r in range(3):[ball(x+g*3.9,y,3.4+r*6.4,.5,plain('rivet','b9b2c0',.4)) for g in(-1,1) for y in(-4.4,0,4.4)]
 # 2 barbed fence, 5 plain rails
 for x in(80,200):
  for y in(-10.9,10.9):box(x-1.9,x+1.9,y-1.77,y+1.77,0,17.4,darkwood('Z') if x==80 else oak('Z'),.45);[ball(x+g*1.95,y,z,.5,plain('rivet2','c0b8b4',.4)) for g in(-1,1) for z in(4.4,13)]
  for z in((3.6,) if x==80 else (3.2,10.8)):box(x-1.3,x+1.3,-9.6,9.6,z,z+3.6,darkwood() if x==80 else oak('Y'),.4)
 st=plain('wire','8d8792',.4)
 for k in(0,pi):pipe([(80+cos(q*1.4+k)*.55,-9.4+q*18.8/16,12.8+sin(q*1.4+k)*.7) for q in range(17)],.33,st)
 for i in range(5):y=-7.4+i*3.7;[cap((80,y,12.8),(80+a,y+b,12.8+c),.42,.06,st,8) for a,b,c in((1.6,.9,1.9),(-1.6,-.9,1.9),(1.5,-1,-1.7),(-1.5,1,-1.7),(0,1.6,1.4))]
 # 3 palisade
 for i in range(5):
  y=-10.13+i*5.066;h=22.8-[.9,0,.6,.1,1.1][i];lathe(120,y,[(2.45,0),(2.55,1),(2.5,h-5.6)],wood('log','7a3d1a','a85a26','c97a3c','Z'),14);lathe(120,y,[(2.45,0),(.12,5.6)],plain('tip','f2c27c',.7),14,z=h-5.6)
 for g in(-1,1):box(120+g*2.6-.6,120+g*2.6+.6,-L,L,8.6,11.8,oak('Y'),.4);[ball(120+g*3.3,-10.13+i*5.066,10.2,.5,plain('rivet2','c0b8b4',.4)) for i in range(5)]
 # 4 spike trap
 for g in(-1,1):box(160-11.9,160+11.9,g*10.3-1.5,g*10.3+1.5,.2,3.6,oak('X'),.4);box(160+g*10.3-1.5,160+g*10.3+1.5,-11.9,11.9,.2,3.6,oak('Y'),.4)
 for t in(-6.2,0,6.2):box(160-9,160+9,t-1.9,t+1.9,.3,2,darkwood('X'),.3);box(160+t-1.9,160+t+1.9,-9,9,1.4,2.8,darkwood('Y'),.3)
 for a in(-6.2,0,6.2):
  for b in(-6.2,0,6.2):lathe(160+a,b,[(1.9,0),(1.75,1.6),(.1,8.6)],wood('spike','a85a26','d08a44','ffd08a','Z'),10,z=2.6)
def gate(angle=0):
 d=stone('gatestone','5a4a4e','84706f',.3);w=metal('leaf iron','4c434a','94858c',.5,.3,.5);au=metal('gatecap','c0702a','f0ac60',.5,.2,.2)
 for s in(-1,1):
  for i,(a,z0,z1) in enumerate(((2.35,0,4.4),(2.05,4.3,9),(2.05,9,13.6),(2.2,13.5,17))):box(s*9.75-a,s*9.75+a,-a*1.12,a*1.12,z0,z1,d,.45)
  box(s*9.75-2.6,s*9.75+2.6,-2.9,2.9,16.6,18.8,au,.45);lathe(s*9.75,0,[(3.35,0),(.1,3.4)],au,4,(0,0,pi/4),18.7)
  for z in(6.6,11.2):[ball(s*9.75+q,-2.35,z,.42,brass()) for q in(-1,1)]
  def leaf():
   for i in range(4):x=s*(.1+i*1.88);xx=sorted((x,x+s*1.8));h=15.6-abs(i)*.55;box(*xx,-.75,.75,.5,h,w,.2)
   a,b=sorted((s*.1,s*7.5))
   for g in(-1,1):
    for z in(1.6,11.6):box(a,b,g*.95-.25,g*.95+.25,z,z+1.6,w,.2);[ball(a+(b-a)*t,g*1.25,z+.8,.3,plain('rivet','b9b2c0',.4)) for t in(.12,.5,.88)]
    cap((s*.9,g*1,3.2),(s*6.8,g*1,11.8),.6,.6,w,8)
    ringm=brass();pipe([(s*1.5+cos(t*pi/6)*.95,g*1.5,7.6+sin(t*pi/6)*1.05) for t in range(13)],.27,ringm);ball(s*1.5,g*1.35,8.8,.5,ringm)
    for z in(2.4,12.4):box(*sorted((s*5.8,s*7.9)),g*1.2-.25,g*1.2+.25,z-.55,z+.55,brass(),.2)
  turned(track(leaf),s*angle,(s*7.65,0,0))
for i in range(6):globals()['ironGate'+(str(i) if i else '')]=(lambda k:lambda:gate(radians(18*k)))(i)
GARDEN=['aquarium','bathtub','catbed','gazebo','trellis','cart','gnome','oldbarn','fallentower','wagon','standingstones','ironGate','ironGate1','ironGate2','ironGate3','ironGate4','ironGate5']
