"""New buildings in the style of the user's own building models. Baked by restyle.py like the furniture."""
from detailed import *
teal=lambda:stone('shingle','175c61','2c868a',.25)
moss=lambda:stone('mshingle','47662a','75913a',.25)
rust=lambda:stone('rshingle','b5502c','e8854a',.25)
rock=lambda:stone('rock','8f8178','c4b5a6',.2)
dark=lambda:stone('darkrock','5f5a66','8c8794',.2)
cream=lambda:stone('plaster','dcc9a4','f3e6c8',.12)
timber=lambda a='Z':wood('timber','8a4a22','b5672f','d08a48',a)
glow=lambda:plain('glow','ffcf5a',.6)
def prism(w,d,z0,z1,m,x=0,y=0):
 """Gable body: ridge runs front to back."""
 me=D.meshes.new('g');me.from_pydata([(-w,-d,z0),(w,-d,z0),(0,-d,z1),(-w,d,z0),(w,d,z0),(0,d,z1)],[],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)]);o=D.objects.new('g',me);bpy.context.collection.objects.link(o);o.location=(x,y,0);done(o,m,.2);o.rotation_euler=(0,0,0);return o
def gable(w,d,z0,z1,m,x=0,y=0,n=6,tw=5,turn=False):
 """Overlapping shingles on both slopes. turn: ridge from left to right."""
 a=math.atan2(z1-z0,w);L=math.hypot(w,z1-z0);made=[]
 for s in(-1,1):
  for r in range(n):
   t=(r+.5)/n;px=s*w*(1-t);pz=z0+(z1-z0)*t;k=-d+random.uniform(-.4,.4);first=(r%2)*tw/2
   while k<d-.3:
    q=min(d+.3,k+(first or tw*random.uniform(.85,1.15)));first=0
    if q-k>.5:made.append(box(px-L/n*.66,px+L/n*.66,k+.07,q-.07,pz-.2,pz+1.5,m,.4,(0,s*(a-.09),0)))
    k=q
 made.append(box(-1.6,1.6,-d-.8,d+.8,z1-.2,z1+2,timber('Y'),.5))
 for s in(-1,1):
  for yy in(-d-.4,d+.4):made.append(box(s*w/2-L/2-.6,s*w/2+L/2+.6,yy-.6,yy+.6,(z0+z1)/2-.9,(z0+z1)/2+.8,timber('X'),.3,(0,s*a,0)))
 place(made,x,y,turn)
def place(objs,x,y,turn=False):
 from mathutils import Matrix
 bpy.context.view_layer.update();M=Matrix.Translation((x,y,0))@Matrix.Rotation(pi/2 if turn else 0,4,'Z')
 for o in objs:o.matrix_world=M@o.matrix_world
def course(x0,x1,y0,y1,z0,z1,n,m,b=5.5,t=1.6):
 """Rows of stone blocks around a rectangle."""
 h=(z1-z0)/n;box(x0+.5,x1-.5,y0+.5,y1-.5,z0,z1,m,.1)
 for r in range(n):
  for side in range(4):
   lo,hi=(x0,x1) if side<2 else (y0,y1);k=lo-(r%2)*b/2
   while k<hi:
    q=k+b*random.uniform(.85,1.15);a0,a1=max(lo,k)+.07,min(hi,q)-.07
    if a1-a0>.6:
     p=random.uniform(0,.45);z=(z0+r*h+.06,z0+(r+1)*h-.06)
     if side==0:box(a0,a1,y0-p,y0+t,*z,m,.35)
     if side==1:box(a0,a1,y1-t,y1+p,*z,m,.35)
     if side==2:box(x0-p,x0+t,a0,a1,*z,m,.35)
     if side==3:box(x1-t,x1+p,a0,a1,*z,m,.35)
    k=q
def window(x,y,z,w=5,h=6.5,side=False,arch=False):
 """Lit window. side: faces +x at x, else faces the front at y."""
 b=[box(-w/2,w/2,-.35,.3,0,h,glow(),.1),box(-w/2-1,w/2+1,-1.1,.3,-1.1,0,timber('X'),.25),box(-w/2-1,w/2+1,-.9,.3,h,h+1.1,timber('X'),.25)]
 for s in(-1,1):b.append(box(s*w/2-.55+s*.4,s*w/2+.55+s*.4,-.8,.3,0,h,timber(),.2))
 b+=[box(-.3,.3,-.6,.2,0,h,timber(),.1),box(-w/2,w/2,-.6,.2,h/2-.3,h/2+.3,timber('X'),.1)]
 from mathutils import Matrix
 bpy.context.view_layer.update();M=Matrix.Translation((x,y,z))@Matrix.Rotation(pi/2*(side if side in(-1,1) else 0),4,'Z')
 for o in b:o.matrix_world=M@o.matrix_world
def door(x,y,z,w=9,h=14):
 for i in range(4):box(x-w/2+i*w/4+.08,x-w/2+(i+1)*w/4-.08,y-.9,y,z,z+h,timber(),.25)
 for zz in(z+h*.2,z+h*.72):box(x-w/2,x+w/2,y-1.2,y-.7,zz,zz+1.1,iron(),.2)
 for s in(-1,1):box(x+s*(w/2+.8)-.9,x+s*(w/2+.8)+.9,y-1.4,y+.4,z,z+h+.4,walnut('Z'),.3)
 box(x-w/2-2.2,x+w/2+2.2,y-1.7,y+.4,z+h,z+h+2,walnut(),.35);ball(x+w*.3,y-1.3,z+h*.45,.6,brass())
def lantern(x,y,z):
 box(x-.3,x+.3,y-2.6,y,z+3.4,z+4,iron(),.1);box(x-1,x+1,y-3.4,y-1.4,z,z+2.8,glow(),.2);lathe(x,y-2.4,[(1.7,0),(.2,1.3)],iron(),8,z=z+2.7);box(x-1.2,x+1.2,y-3.6,y-1.2,z-.5,z,iron(),.1)
def chimney(x,y,z0,z1,m,r=3.4):course(x-r,x+r,y-r,y+r,z0,z1,int((z1-z0)/3.4),m,3.6,1);box(x-r-1,x+r+1,y-r-1,y+r+1,z1,z1+1.8,m,.4);box(x-r+1,x+r-1,y-r+1,y+r-1,z1+1.75,z1+1.95,plain('soot','2a2228',.9),0)
def barrel(x,y,h=8,r=3.2,top=None):
 lathe(x,y,[(r*.82,0),(r*.97,h*.25),(r,h*.5),(r*.97,h*.75),(r*.82,h)],oak('Z'),20)
 for z in(.18,.78):lathe(x,y,[(r*.98,0),(r*1.0,h*.08)],iron(),20,z=h*z)
 if top:[ball(x+cos(i*2.4)*r*.45,y+sin(i*2.4)*r*.45,h+.4,r*.42,top) for i in range(5)]
def smithy():
 course(-33,33,-30,30,0,4,1,rock(),7)
 # Closed workshop on the left, open forge on the right.
 course(-31,4,-20,28,4,14,3,rock());box(-30,3,-19,27,14,28,cream(),.2)
 for x,y in((-30.4,-19.6),(3.4,-19.6),(3.4,27.4),(-30.4,27.4),(-13,-19.6)):box(x-1.3,x+1.3,y-1.3,y+1.3,13,29,timber(),.35)
 for z in(14,26.4):box(-31.4,4.6,-20.8,-18.6,z,z+2,timber('X'),.35);box(2.6,4.8,-20,28,z,z+2,timber('Y'),.35);box(-31.8,-29.6,-20,28,z,z+2,timber('Y'),.35)
 door(-21,-20.4,4,9,15);window(-5,-20,17,6,7);window(-30.6,4,17,6,7,-1);lantern(-13.4,-20.8,18)
 prism(18.6,25,28,46,cream(),-13.5,4);gable(22,28,27.6,48.6,teal(),-13.5,4,6,5.4);window(-13.5,-21.4,32,5,6)
 for y in(-1,24):box(26.6,29.6,y-1.5,y+1.5,4,24,timber(),.4)
 box(4,31,-3,0,22.6,25,timber('X'),.4);box(4,31,23,26,24.6,27,timber('X'),.4);box(26.8,29.4,-3,26,22.8,25,timber('Y'),.4)
 for r in range(5):
  k=-2
  while k<27.5:
   q=min(28,k+random.uniform(4.6,6));x=6+r*5.6;box(x-3.6,x+3.6,k+.07,q-.07,30.8-r*1.75,32.4-r*1.75,rust(),.4,(0,.26,0));k=q
 course(8,24,8,26,4,15,3,dark(),5);box(10.5,21.5,7.2,9,7,12.6,plain('ember','ff8a1c',.7),.5);box(9.6,22.4,6.8,8.6,12.4,14,dark(),.3);box(9,23,9,25,14.9,15.6,plain('coals','ff6a1c',.8),.3)
 [ball(random.uniform(10,22),random.uniform(10,24),15.6,1.5,plain('coal','3a3038',.9)) for _ in range(16)];chimney(16,20,15.5,50,dark(),4)
 # Anvil on a stump, hammer, tongs, water butt and swords.
 lathe(15,-10,[(4.4,0),(4.2,6)],walnut('Z'),20,z=4);box(11.6,18.4,-11.6,-8.4,12.6,15.2,iron(),.5);box(13.4,16.6,-11,-9,10,13,iron(),.4);lathe(18.4,-10,[(1.4,0),(.2,5)],iron(),14,(0,pi/2,0),14);box(12.4,15.4,-11,-9.2,15.3,16.9,iron(),.3);box(8.4,13,-10.5,-9.7,15.7,16.5,oak(),.2)
 barrel(28,-9,9,3.6);lathe(28,-9,[(2.7,0),(2.7,.2)],plain('water','4fc3dc',.2),18,z=9)
 for i in range(3):box(-28.2+i*2.6,-27.2+i*2.6,-26,-25.2,5,17,metal('blade','a9b6c4','f0f6ff',.3,.6),.2);box(-29+i*2.6,-26.4+i*2.6,-26.3,-24.9,15,16,brass(),.2)
 box(-30,-20,-27.4,-24,4,8,walnut(),.4);box(-4.5,4.5,-26.6,-25.6,29,36,walnut(),.4);box(-3,3,-27.2,-26.4,32.4,34.2,iron(),.2);box(-1.2,1.2,-27.2,-26.4,30.2,32.6,iron(),.2);box(-.4,.4,-26.4,-20,36,36.9,iron(),.1)
def library():
 course(-33,33,-30,30,0,4.4,1,rock(),7);[box(-12+i*1.6,12-i*1.6,-34+i*2.4,-28,0,1.5+i*1.5,rock(),.4) for i in range(3)]
 course(-29,29,-22,28,4.4,15,3,rock());box(-28,28,-21,27,15,34,cream(),.2)
 for x in(-28.4,-10,10,28.4):
  for y in(-21.4,27.4):box(x-1.3,x+1.3,y-1.3,y+1.3,14,35,timber(),.35)
 for y in(3,):[box(x-1.3,x+1.3,y-1.3,y+1.3,14,35,timber(),.35) for x in(-28.4,28.4)]
 for z in(14.6,32.6):box(-30,30,-22.8,-20.4,z,z+2.2,timber('X'),.35);[box(x-1.2,x+1.2,-22,28,z,z+2.2,timber('Y'),.35) for x in(-29,29)]
 for x in(-19,19):window(x,-21.6,18.6,8,11)
 for y in(-9,15):window(28.8,y,18.6,8,11,1);window(-28.8,y,18.6,8,11,-1)
 door(0,-22.6,4.4,11,16);prism(27,24,34,56,cream(),0,3);gable(32,28.4,33.6,58,moss(),0,3,7,5.4)
 lathe(0,-22.4,[(5.6,0),(5.6,.8),(4.8,1)],timber(),32,(pi/2,0,0),42);lathe(0,-23,[(4.5,0),(4.5,.4)],glow(),32,(pi/2,0,0),42);[box(-.35,.35,-24,-23.3,37.6,46.4,timber(),.1),box(-4.4,4.4,-24,-23.3,41.7,42.4,timber('X'),.1)]
 # Porch with two columns and an open book above the door.
 for x in(-10,10):lathe(x,-29,[(2,0),(2.2,1),(1.5,1.8),(1.35,15),(2,16),(2.2,17)],rock(),24,z=4.4)
 box(-13,13,-32,-22,21.4,23.6,timber('X'),.4);made=[]
 for r in range(3):
  for i in range(5):box(-13+i*5.3+.05,-7.9+i*5.3,-32.6+r*3.6,-28+r*3.6,23.9+r*1.4,25.2+r*1.4,moss(),.4,(.36,0,0))
 for s in(-1,1):box(min(0,s*6)+.1,max(0,s*6)-.1,-33.6,-32.4,24.6,31.6,plain('page','fbf2dc',.8),.4,(0,s*-.16,0));box(min(0,s*6.7),max(0,s*6.7),-32.7,-31.9,23.9,32,cloth('cover','2f5f9c','9cc4f0'),.4,(0,s*-.16,0))
 for s in(-1,1):[box(s*3.2-2,s*3.2+2,-33.9,-33.4,26.4+k*1.6,26.8+k*1.6,plain('ink','6a5a52',.9),0,(0,s*-.16,0)) for k in range(3)]
 lantern(-7.4,-23,16);lantern(7.4,-23,16);chimney(19,16,38,64,rock(),3.4)
 for s in(-1,1):box(s*19-5,s*19+5,-26,-23,12.4,15.4,timber('X'),.4);[ball(s*19-4+i*2,-24.6,16.4,1.5,cloth('leaf','4c8c34','a8d868')) for i in range(5)];[ball(s*19-3.4+i*2.4,-25.4,17.4,.8,plain('bloom'+str(i%3),['e8566a','f7c948','b07ae0'][i%3])) for i in range(4)]
 for i,c in enumerate(('b8332f','3f7a5c','d79a2c')):box(24-i*.3,31-i*.5,-27.6,-22.8,4.4+i*2,6.2+i*2,cloth('book'+c,c,'ffe2b0'),.3)
def lighthouse():
 for i in range(11):a=i*2*pi/11;ball(cos(a)*9.4,sin(a)*9.4,1.6,2.6+(i%3)*.4,rock(),(1,1,.8))
 lathe(0,0,[(9.6,0),(9.2,2),(8.4,3)],rock(),32)
 z=3.
 for k in range(6):
  r0,r1=7.8-k*.5,7.8-(k+1)*.5
  for i in range(14):
   a=(i+.5*(k%2))*2*pi/14;w=r0*2*pi/14
   o=box(-w/2+.05,w/2-.05,-r0,-r0+1.6,z+.05,z+5.9,(cream() if k%2 else stone('redbrick','a8362c','d8604a',.25)),.4);place([o],0,0);from mathutils import Matrix
   o.matrix_world=Matrix.Rotation(a,4,'Z')@o.matrix_world
  lathe(0,0,[(r0-.9,0),(r1-.9,5.9)],cream(),24,z=z);z+=5.95
 door(0,-7.6,3,4.4,7.6);window(0,-6.4,18,2.6,4);window(5.9,0,24,2.6,4,1);window(-5.9,0,24,2.6,4,-1)
 lathe(0,0,[(4.6,0),(7.2,1.4),(7.2,2.6)],rock(),32,z=38.4)
 for i in range(12):a=i*pi/6;box(cos(a)*6.6-.25,cos(a)*6.6+.25,sin(a)*6.6-.25,sin(a)*6.6+.25,41,44,iron(),.1)
 pipe([(cos(a*pi/12)*6.6,sin(a*pi/12)*6.6,44) for a in range(25)],.35,brass())
 lathe(0,0,[(3.8,0),(3.8,6.4)],glow(),24,z=41);[box(cos(a)*4-.35,cos(a)*4+.35,sin(a)*4-.35,sin(a)*4+.35,41,47.6,iron(),.1) for a in [i*pi/4 for i in range(8)]]
 for k in range(4):lathe(0,0,[(5.8-k*1.4,0),(5.6-k*1.4,.5),(4.2-k*1.38,2)],teal(),20,z=47.2+k*1.7)
 lathe(0,0,[(.5,0),(1,.8),(.2,3)],brass(),16,z=54);lantern(-4.4,-8.2,9)
def coop():
 for x in(-7,7):
  for y in(-5,8):box(x-.9,x+.9,y-.9,y+.9,0,8,timber(),.25)
 planks(-9,9,-7,10,6,7.6,5,oak('Y'),'Y')
 for i in range(6):box(-8.6+i*2.87+.05,-8.6+(i+1)*2.87-.05,-6.4,-5.4,7.6,17,stone('coopred','a8362c','d8604a',.25),.25);box(-8.6+i*2.87+.05,-8.6+(i+1)*2.87-.05,8.4,9.4,7.6,17,stone('coopred','a8362c','d8604a',.25),.25)
 for i in range(5):[box(x-.5,x+.5,-6+i*3+.05,-6+(i+1)*3-.05,7.6,17,stone('coopred','a8362c','d8604a',.25),.25) for x in(-8.4,8.4)]
 for x in(-8.6,8.6):
  for y in(-6.2,9.2):box(x-.8,x+.8,y-.8,y+.8,7,17.6,cream(),.25)
 prism(8.6,7.4,17,25,stone('coopred','a8362c','d8604a',.25),0,1.5);gable(11,9.6,16.6,26.4,moss(),0,1.5,4,4)
 box(-2.4,2.4,-7,-6,8,14,plain('hole','2e1c20',.9),.8);[box(s*2.9-.5,s*2.9+.5,-7.4,-6.2,7.8,14.6,cream(),.2) for s in(-1,1)];box(-3.6,3.6,-7.4,-6.2,14.2,15.2,cream(),.2);window(8.8,1.5,10,3.6,4,1)
 box(-1.9,1.9,-15.6,-6.4,3.6,4.3,oak('Y'),.2,(.62,0,0));[box(-1.9,1.9,-8-i*1.7,-7.6-i*1.7,6.7-i*1.2,7.3-i*1.2,walnut(),.1) for i in range(5)]
 box(-14.4,-9,-3,5,8,12,oak('Y'),.3);[ball(-11.8,-1.6+i*2.4,12.2,1.2,plain('egg','fff0d8',.4),(1,1,1.2)) for i in range(3)];box(-14,-9.2,-2.6,4.6,11.6,12.2,plain('straw','e8c050',.95),.3)
 def hen(x,y,c,d=1,z=0):
  ball(x,y,z+2.8,2.3,c,(1.15,.9,.95));ball(x+d*1.9,y-.4,z+4.9,1.25,c);ball(x-d*2.3,y,z+4,1.1,c,(.7,.6,1.3));lathe(x+d*3,y-.5,[(.45,0),(.05,1)],brass(),10,(0,pi/2*d,0),z+4.8);ball(x+d*1.9,y-.4,z+6.2,.6,plain('comb','d8352c'),(1.2,.4,1));ball(x+d*2.5,y-1.4,z+5.2,.22,plain('eye','2b1f33'));[box(x+k-.15,x+k+.15,y-.2,y+.1,z,z+1.2,brass(),0) for k in(-.7,.7)]
 hen(-7,-11.4,plain('hen','fff4e0',.8));hen(7.4,-12,plain('hen2','b5672f',.8),-1);hen(0,-6.8,plain('hen','fff4e0',.8),1,15.2) if False else None
 for i in range(16):ball(random.uniform(-10,10),random.uniform(-15,-8),.15,.35,plain('grain','f0c94a',.9))
NEW=['smithy','library','lighthouse','coop']
