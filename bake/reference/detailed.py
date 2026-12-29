"""Detailed pictures for generating models, four pieces each.  python3 bake/reference/detailed.py [piece ...]
Measures match the pieces in game/furniture.js, so new models drop in without changing the rules."""
import bpy,sys,random,math
from math import pi,sin,cos,radians
from pathlib import Path
from mathutils import Vector
OUT=Path(__file__).resolve().parents[2]/'sources/detailed';OUT.mkdir(parents=True,exist_ok=True)
D=bpy.data
def rgb(h):
 c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in c)+(1,)
MATS={}
def mat(name,build):
 if name in MATS:return MATS[name]
 m=D.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];build(n,l,b);MATS[name]=m;return m
def edges(n,l,col,hi,lo,dist=.32):
 """Lighten worn edges and darken corners."""
 g=n.new('ShaderNodeNewGeometry');bv=n.new('ShaderNodeBevel');bv.inputs['Radius'].default_value=dist;bv.samples=6
 dt=n.new('ShaderNodeVectorMath');dt.operation='DOT_PRODUCT';l.new(bv.outputs[0],dt.inputs[0]);l.new(g.outputs['Normal'],dt.inputs[1])
 r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=.99;r.inputs[2].default_value=.86;l.new(dt.outputs['Value'],r.inputs[0])
 ns=n.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=.9;t=n.new('ShaderNodeTexCoord');l.new(t.outputs['Object'],ns.inputs['Vector'])
 mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';l.new(r.outputs[0],mu.inputs[0]);l.new(ns.outputs[0],mu.inputs[1]);m2=n.new('ShaderNodeMath');m2.operation='MULTIPLY';m2.inputs[1].default_value=1.5;m2.use_clamp=True;l.new(mu.outputs[0],m2.inputs[0])
 mx=n.new('ShaderNodeMix');mx.data_type='RGBA';l.new(m2.outputs[0],mx.inputs['Factor']);l.new(col,mx.inputs[6]);mx.inputs[7].default_value=hi
 ao=n.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=2.6;ao.samples=6
 rr=n.new('ShaderNodeMapRange');rr.inputs[1].default_value=.35;rr.inputs[2].default_value=.95;l.new(ao.outputs['AO'],rr.inputs[0])
 my=n.new('ShaderNodeMix');my.data_type='RGBA';l.new(rr.outputs[0],my.inputs['Factor']);my.inputs[6].default_value=lo;l.new(mx.outputs[2],my.inputs[7]);return my.outputs[2]
def wood(name,dark,mid,lite,axis='X',scale=1.):
 def f(n,l,b):
  t=n.new('ShaderNodeTexCoord');oi=n.new('ShaderNodeObjectInfo');ad=n.new('ShaderNodeVectorMath');ad.operation='ADD'
  sc=n.new('ShaderNodeVectorMath');sc.operation='SCALE';cb=n.new('ShaderNodeCombineXYZ');[l.new(oi.outputs['Random'],cb.inputs[k]) for k in range(3)];l.new(cb.outputs[0],sc.inputs[0]);sc.inputs['Scale'].default_value=90
  l.new(t.outputs['Object'],ad.inputs[0]);l.new(sc.outputs[0],ad.inputs[1]);mp=n.new('ShaderNodeMapping');l.new(ad.outputs[0],mp.inputs[0])
  s=[1.1,1.1,1.1];s['XYZ'.index(axis)]=.09;mp.inputs['Scale'].default_value=[v*scale for v in s]
  a=n.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=.55;a.inputs['Detail'].default_value=3;a.inputs['Distortion'].default_value=1.1;l.new(mp.outputs[0],a.inputs['Vector'])
  w=n.new('ShaderNodeMath');w.operation='MULTIPLY';w.inputs[1].default_value=19;l.new(a.outputs[0],w.inputs[0]);q=n.new('ShaderNodeMath');q.operation='SINE';l.new(w.outputs[0],q.inputs[0])
  r=n.new('ShaderNodeValToRGB');e=r.color_ramp;e.elements[0].position=.0;e.elements[0].color=rgb(dark);e.elements[1].position=.85;e.elements[1].color=rgb(lite);k=e.elements.new(.22);k.color=rgb(mid)
  h=n.new('ShaderNodeMapRange');h.inputs[1].default_value=-1;l.new(q.outputs[0],h.inputs[0]);l.new(h.outputs[0],r.inputs[0])
  hv=n.new('ShaderNodeHueSaturation');l.new(r.outputs[0],hv.inputs['Color']);vr=n.new('ShaderNodeMapRange');vr.inputs[3].default_value=.84;vr.inputs[4].default_value=1.14;l.new(oi.outputs['Random'],vr.inputs[0]);l.new(vr.outputs[0],hv.inputs['Value'])
  l.new(edges(n,l,hv.outputs[0],rgb('f3c98a'),rgb(dark[:0]+'3a1f16')),b.inputs['Base Color']);b.inputs['Roughness'].default_value=.62
  bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.22;l.new(h.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
 return mat(name+axis+str(scale),f)
def oak(a='X'):return wood('oak','8f5126','b06a30','cb8640',a)
def pine(a='X'):return wood('pine','b06f36','cb8a48','dfa65e',a)
def walnut(a='X'):return wood('walnut','55301f','6d3d29','875036',a)
def metal(name,col,hi,rough=.34,metallic=.85,bump=.25):
 def f(n,l,b):
  t=n.new('ShaderNodeTexCoord');a=n.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=.7;a.inputs['Detail'].default_value=5;l.new(t.outputs['Object'],a.inputs['Vector'])
  mx=n.new('ShaderNodeMix');mx.data_type='RGBA';l.new(a.outputs[0],mx.inputs['Factor']);c=rgb(col);mx.inputs[6].default_value=tuple(v*.72 for v in c[:3])+(1,);mx.inputs[7].default_value=tuple(min(1,v*1.25) for v in c[:3])+(1,)
  l.new(edges(n,l,mx.outputs[2],rgb(hi),tuple(v*.25 for v in c[:3])+(1,)),b.inputs['Base Color']);b.inputs['Metallic'].default_value=metallic;b.inputs['Roughness'].default_value=rough
  bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.3;l.new(a.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
 return mat(name,f)
iron=lambda:metal('iron','666a7a','c3c8d8',.5,.35,.5)
brass=lambda:metal('brass','d79a2c','ffe39a',.28,.75)
copper=lambda:metal('copper','c96a3a','ffc09a',.3,.75)
def cloth(name,col,hi,scale=3.2):
 def f(n,l,b):
  t=n.new('ShaderNodeTexCoord');c=rgb(col);a=n.new('ShaderNodeTexNoise');a.inputs['Scale'].default_value=.22;a.inputs['Detail'].default_value=4;l.new(t.outputs['Object'],a.inputs['Vector'])
  mx=n.new('ShaderNodeMix');mx.data_type='RGBA';l.new(a.outputs[0],mx.inputs['Factor']);mx.inputs[6].default_value=tuple(v*.6 for v in c[:3])+(1,);mx.inputs[7].default_value=tuple(min(1,v*1.35) for v in c[:3])+(1,)
  l.new(edges(n,l,mx.outputs[2],rgb(hi),tuple(v*.3 for v in c[:3])+(1,),.6),b.inputs['Base Color']);b.inputs['Roughness'].default_value=.95;b.inputs['Sheen Weight'].default_value=.4
  hs=[]
  for d in('X','Y','Z'):
   w=n.new('ShaderNodeTexWave');w.bands_direction=d;w.inputs['Scale'].default_value=scale*.35;l.new(t.outputs['Object'],w.inputs['Vector']);hs.append(w)
  s=n.new('ShaderNodeMath');s.operation='ADD';l.new(hs[0].outputs[1],s.inputs[0]);l.new(hs[2].outputs[1],s.inputs[1]);s2=n.new('ShaderNodeMath');s2.operation='ADD';l.new(s.outputs[0],s2.inputs[0]);l.new(hs[1].outputs[1],s2.inputs[1])
  bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.3;bp.inputs['Distance'].default_value=.12;l.new(s2.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
 return mat(name,f)
def plain(name,col,rough=.5,glow=0,spec=.5):
 def f(n,l,b):
  b.inputs['Base Color'].default_value=rgb(col);b.inputs['Roughness'].default_value=rough
  if glow:b.inputs['Emission Color'].default_value=rgb(col);b.inputs['Emission Strength'].default_value=glow
 return mat(name,f)
def stone(name,a,b_,scale=.35):
 def f(n,l,b):
  t=n.new('ShaderNodeTexCoord');q=n.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=scale;q.inputs['Detail'].default_value=7;q.inputs['Distortion'].default_value=.8;l.new(t.outputs['Object'],q.inputs['Vector'])
  r=n.new('ShaderNodeValToRGB');e=r.color_ramp;e.elements[0].position=.36;e.elements[0].color=rgb(a);e.elements[1].position=.62;e.elements[1].color=rgb(b_);l.new(q.outputs[0],r.inputs[0])
  l.new(edges(n,l,r.outputs[0],(1,1,1,1),rgb('4d4a55')),b.inputs['Base Color']);b.inputs['Roughness'].default_value=.45
  bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.25;bp.inputs['Distance'].default_value=.2;l.new(q.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
 return mat(name,f)
# ---- shapes: x along the front, y depth (front is -y), z up ----
def done(o,m,bev=.3,seg=3,smooth=True):
 o.data.materials.append(m)
 if bev:
  q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=seg;q.limit_method='ANGLE';q.angle_limit=radians(35)
 if smooth:
  for p in o.data.polygons:p.use_smooth=True
  o.modifiers.new('w','WEIGHTED_NORMAL')
 return o
def box(x0,x1,y0,y1,z0,z1,m,bev=.3,rot=(0,0,0)):
 bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),rotation=rot);o=bpy.context.object;o.scale=(x1-x0,y1-y0,z1-z0);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 return done(o,m,min(bev,(x1-x0)*.45,(y1-y0)*.45,(z1-z0)*.45))
def lathe(x,y,prof,m,n=32,rot=(0,0,0),z=0,bev=0):
 """prof: (radius, height) pairs."""
 v=[];f=[]
 for r,h in prof:
  for i in range(n):a=i*2*pi/n;v.append((r*cos(a),r*sin(a),h))
 for k in range(len(prof)-1):
  for i in range(n):j=(i+1)%n;f.append((k*n+i,k*n+j,k*n+n+j,k*n+n+i))
 f.append(tuple(range(n))[::-1]);f.append(tuple((len(prof)-1)*n+i for i in range(n)))
 me=D.meshes.new('l');me.from_pydata(v,[],f);o=D.objects.new('l',me);bpy.context.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=rot;done(o,m,bev or .12,2)
 return o
def ball(x,y,z,r,m,s=(1,1,1)):
 bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=28,ring_count=16);o=bpy.context.object;o.scale=s;return done(o,m,0)
def pipe(pts,r,m):
 c=D.curves.new('p','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=5;s=c.splines.new('NURBS');s.points.add(len(pts)-1);s.use_endpoint_u=True;s.order_u=3
 for p,q in zip(s.points,pts):p.co=(*q,1)
 o=D.objects.new('p',c);bpy.context.collection.objects.link(o);c.materials.append(m);return o
def pillow(x0,x1,y0,y1,z0,z1,m,r=2.2,rot=(0,0,0),puff=.12):
 o=box(x0,x1,y0,y1,z0,z1,m,0,rot);o.modifiers.clear();s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=5;s.subdivision_type='SIMPLE'
 q=o.modifiers.new('b','BEVEL');q.width=.01
 o.modifiers.remove(q);c=o.modifiers.new('c','CAST');c.factor=puff;c.size=0;s2=o.modifiers.new('sm','SMOOTH');s2.factor=.5;s2.iterations=int(5*r);return o
def knob(x,y,z,m,r=.75):lathe(x,y,[(r*.45,0),(r*.45,.6),(r,.9),(r*1.05,1.4),(r*.6,1.9),(.05,2)],m,20,(pi/2,0,0),z)
def bun(x,y,m,h=3,r=1.7):lathe(x,y,[(r*.5,0),(r*.85,h*.12),(r,h*.42),(r*.8,h*.72),(r*.55,h*.82),(r*.9,h)],m,24)
def ring(x,y,z,m,w=1.6):
 lathe(x,y,[(.95,0),(1.05,.25),(.5,.6)],m,16,(pi/2,0,0),z);pipe([(x-w,y-.7,z),(x-w,y-1.1,z-1.4),(x-.5,y-1.3,z-2),(x+.5,y-1.3,z-2),(x+w,y-1.1,z-1.4),(x+w,y-.7,z)],.26,m)
def planks(x0,x1,y0,y1,z0,z1,n,m,along='X',gap=.12,bev=.35):
 for i in range(n):
  if along=='X':d=(y1-y0)/n;box(x0+random.uniform(0,.25),x1-random.uniform(0,.25),y0+i*d+gap/2,y0+(i+1)*d-gap/2,z0,z1-random.uniform(0,.1),m,bev)
  else:d=(x1-x0)/n;box(x0+i*d+gap/2,x0+(i+1)*d-gap/2,y0,y1,z0,z1,m,bev)
def panel(x0,x1,y,z0,z1,frame,inner,w=1.6,t=1.):
 """Framed door or drawer front whose face is at y."""
 box(x0,x0+w,y,y+t,z0,z1,frame('Z'),.25);box(x1-w,x1,y,y+t,z0,z1,frame('Z'),.25);box(x0+w,x1-w,y,y+t,z1-w,z1,frame(),.25);box(x0+w,x1-w,y,y+t,z0,z0+w,frame(),.25)
 box(x0+w*.7,x1-w*.7,y+.55,y+t,z0+w*.7,z1-w*.7,inner,.1);box(x0+w+.8,x1-w-.8,y+.2,y+.8,z0+w+.8,z1-w-.8,inner,.35)
def bracket(x,y,z,dx,dz,m,t=1.1):
 """Curved corner support."""
 pts=[(0,0),(dx,0)]+[(dx*(1-sin(a*pi/12)),dz*(1-cos(a*pi/12))) for a in range(0,7)][1:];v=[];k=len(pts)
 for yy in(-t/2,t/2):v+=[(p[0],yy,p[1]) for p in pts]
 f=[tuple(range(k)),tuple(range(k,2*k))[::-1]]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)];me=D.meshes.new('k');me.from_pydata(v,[],f);me.validate();o=D.objects.new('k',me);bpy.context.collection.objects.link(o);o.location=(x,y,z);done(o,m,.15);import bmesh;b=bmesh.new();b.from_mesh(me);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me)
def nail(x,y,z,m,r=.38,front=True):ball(x,y,z,r,m,(1,.55,1) if front else (1,1,.5))
# ---- the eight pieces ----
def openshelf():
 for x in(-20.4,20.4):
  for y in(-6.6,6.6):
   box(x-1.1,x+1.1,y-1.1,y+1.1,0,44.2,oak('Z'),.4);bun(x,y,walnut('Z'),2.4,1.7);lathe(x,y,[(1.2,0),(1.5,.5),(.8,1),(1.15,1.8),(.9,2.6),(.1,3)],brass(),20,z=44)
  for z in(9,23,37):box(x-.6,x+.6,-5.6,5.6,z,z+2,walnut('Y'),.3)
  pipe([(x,-5.4,12),(x,0,17.5),(x,5.4,22)],.5,walnut());pipe([(x,5.4,12),(x,0,17.5),(x,-5.4,22)],.5,walnut())
 for i in range(8):box(-19.2+i*4.8+.08,-14.4+i*4.8-.08,6.4,7.3,3,43,pine('Z'),.25)
 for z in(3,17,31,43):
  planks(-20.8,20.8,-7,6.4,z,z+1.6,3,pine(),gap=.14);box(-19.4,19.4,-7.5,-6.7,z-.9,z+1.1,walnut(),.3)
  if z>3:
   for s in(-1,1):bracket(s*19.3,-6.6,z-.7,-s*4,-3.6,walnut('Z'),1)
  for x in(-18,18):nail(x,-7.6,z+.1,brass(),.45)
 box(-13,13,-7.6,-6.8,42.4,44.2,walnut(),.35)
def counter():
 box(-21,21,-6.6,8,0,2,walnut(),.3)
 box(-20.6,20.6,-6,8,2,13.6,oak('Z'),.2)
 for i in range(7):box(-20.95,-20.5,-5.8+i*2,-4+i*2,2.4,13,oak('Z'),.2);box(20.5,20.95,-5.8+i*2,-4+i*2,2.4,13,oak('Z'),.2)
 for x in(-20.4,-6.9,6.9,20.4):box(x-.9,x+.9,-7.7,-5.8,1.6,13.8,walnut('Z'),.35)
 for a in(-19.3,5.8+2.1):
  panel(a,a+5.7,-7.4,2.4,13.2,oak,pine('Z'),1.1);panel(a+5.8,a+11.5,-7.4,2.4,13.2,oak,pine('Z'),1.1)
  for x in(a+4.9,a+6.6):knob(x,-7.4,8.4,brass(),.6)
 for z in(2.4,6.1,9.8):box(-5.8,5.8,-7.4,-6.2,z,z+3.3,pine(),.35);[knob(x,-7.4,z+1.7,brass(),.55) for x in(-2.6,2.6)]
 box(-22,22,-8.8,8.6,13.8,16,stone('marble','8f98a8','c6c4c0'),.55);box(-22,22,7.4,8.6,16,19.2,stone('marble','8f98a8','c6c4c0'),.4)
 for i in range(10):box(-21.6+i*4.34,-17.4+i*4.34,6.9,7.6,16.1,18.7,plain('tile'+str(i%2),['5fb0a8','f0e4c8'][i%2],.25),.2)
def dining():
 planks(-20,20,-10,10,12.6,14.8,5,oak(),gap=.16,bev=.45)
 for x in(-18.6,18.6):box(x-1.3,x+1.3,-10.3,10.3,12.3,15.05,walnut('Y'),.4);[nail(x,y,15.05,iron(),.5,False) for y in(-8,-4,0,4,8)]
 for s in(-1,1):box(-15.4,15.4,s*7.6-.6,s*7.6+.6,9.4,12.5,walnut(),.3);box(s*15.6-.6,s*15.6+.6,-7,7,9.4,12.5,walnut('Y'),.3)
 for x in(-16,16):
  for y in(-7.6,7.6):
   box(x-1.6,x+1.6,y-1.6,y+1.6,8.8,12.6,oak('Z'),.4);lathe(x,y,[(1,0),(1.5,.3),(1.6,1.2),(1.1,2),(1.35,2.6),(1.5,4),(1.85,6),(1.5,7.8),(1.05,8.2),(1.6,8.6),(1.6,9)],oak('Z'),28)
   bracket(x-(1.5 if x>0 else -1.5),y,9.6,-4 if x>0 else 4,-3,walnut('Z'),.9)
 for x in(-16,16):box(x-.6,x+.6,-6.4,6.4,2.8,4.2,walnut('Y'),.3)
 box(-15.6,15.6,-.8,.8,2.8,4.3,walnut(),.3)
def desk():
 for s in(-1,1):
  x0,x1=(-20,-8.6) if s<0 else (8.6,20);box(x0,x1,-7.6,8,2.4,13,oak('Z'),.35)
  for x in(x0+1,x1-1):
   for y in(-6.6,7):bun(x,y,walnut('Z'),2.6,1.3)
  for z in(2.9,6.3,9.7):box(x0+.8,x1-.8,-8.5,-7.4,z,z+3,pine(),.35);ring((x0+x1)/2,-8.6,z+2,brass(),1.3)
  for y in(-4.4,.4,5.2):o=box(s*20-.25,s*20+.45*s if s>0 else s*20+.2,y-1.9,y+1.9,4,11.6,pine('Z'),.2)
 box(-8.6,8.6,-7.4,8,10.4,13,oak(),.3);box(-7.8,7.8,-8.3,-7.2,10.6,12.8,pine(),.3);[knob(x,-8.3,11.7,brass(),.6) for x in(-3.4,3.4)]
 for s in(-1,1):bracket(s*8.6,-7.2,10.5,-s*3.4,-3.4,walnut('Z'),1)
 box(-8.6,8.6,6.8,7.8,3,10.4,oak(),.2)
 planks(-21,21,-9.2,9.4,13,14.8,3,oak(),gap=.1,bev=.4);box(-14,14,-7.4,5.4,14.75,15.1,cloth('leather','3f7a5c','b8d8a0',6),.15)
 for a,b,c,d in((-14.4,14.4,-7.9,-7.4),(-14.4,14.4,5.4,5.9),(-14.4,-13.9,-7.4,5.4),(13.9,14.4,-7.4,5.4)):box(a,b,c,d,14.7,15.2,brass(),.1)
 for x in(-20.2,20.2):
  for y in(-8.5,8.7):lathe(x,y,[(.9,0),(.7,.3),(.1,.4)],brass(),16,z=14.7)
 box(-20.4,20.4,8.2,9.4,14.8,16.3,walnut(),.35)
def wardrobe():
 for x in(-17.6,17.6):
  for y in(-7,7):bun(x,y,walnut('Z'),3.2,2)
 box(-19.6,19.6,-9,9,3,6.4,walnut(),.6);box(-18.6,18.6,-8,8.6,6,41.6,oak('Z'),.3)
 for s in(-1,1):
  for y in(-5.6,-1.9,1.8,5.5):box(s*18.6-.3,s*18.6+.5,y-1.6,y+1.6,7.6,40,pine('Z'),.25)
  box(s*18-1.2,s*18+1.2,-9.1,-6.8,6.2,41.4,walnut('Z'),.4);lathe(s*18,-9.1,[(.7,0),(1,1),(.8,3),(.8,26),(1,28),(.7,29)],oak('Z'),20,z=9)
  a,b=(-16.6,-.2) if s<0 else (.2,16.6);panel(a,b,-9.1,14.4,40.6,oak,pine('Z'),2)
  for z in(17.5,36.8):box((a if s<0 else b-3.6),(a+3.6 if s<0 else b),-9.5,-8.9,z,z+1.4,iron(),.2);nail(s*13.9,-9.6,z+.7,iron(),.3);nail(s*15.6,-9.6,z+.7,iron(),.3)
  knob(s*1.7,-9.2,26.5,brass(),.85);box(s*1.7-.8,s*1.7+.8,-9.4,-8.9,23,29.6,brass(),.25)
  box(a,b,-9.2,-8,6.9,13.6,pine(),.45);ring((a+b)/2,-9.3,11,brass(),2)
  # A little carved pine on each door.
  c=(a+b)/2
  for k,(w,z) in enumerate(((4,26),(3.2,28.4),(2.2,30.8))):
   me=D.meshes.new('t');me.from_pydata([(-w,0,0),(w,0,0),(0,0,4),(-w,.7,0),(w,.7,0),(0,.7,4)],[],[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)]);import bmesh;q=bmesh.new();q.from_mesh(me);bmesh.ops.recalc_face_normals(q,faces=q.faces);q.to_mesh(me);o=D.objects.new('t',me);bpy.context.collection.objects.link(o);o.location=(c,-9.35-.12*k,z);done(o,walnut('Z'),.15)
  box(c-.6,c+.6,-9.3,-8.8,23.4,26.2,walnut('Z'),.15)
 box(-19.8,19.8,-9.8,9.2,41.2,43.2,walnut(),.6);box(-20.4,20.4,-10.3,9.4,43,44.8,oak(),.6);box(-19.4,19.4,-9.4,9,44.7,45.9,pine(),.4)
def dresser():
 for x in(-18.4,18.4):
  for y in(-6.8,6.8):bun(x,y,walnut('Z'),3,1.7)
 box(-20,20,-8.6,8.6,2.8,4.6,walnut(),.45);box(-19.4,19.4,-8,8.4,4.4,17.2,oak(),.3)
 for s in(-1,1):
  box(s*19.2-1,s*19.2+1,-9,-7,4.4,17.2,walnut('Z'),.4)
  for y in(-4.6,.2,5):box(s*19.4-.3,s*19.4+.45,y-2.1,y+2.1,5.6,16.2,pine('Z'),.25)
 for z in(4.9,11.1):
  for s in(-1,1):
   a,b=(-18,-.25) if s<0 else (.25,18);box(a,b,-9,-7.8,z,z+5.8,pine(),.45);box(a+1.3,b-1.3,-9.4,-8.6,z+1.1,z+4.7,oak(),.35);ring((a+b)/2,-9.4,z+3.6,brass(),1.8)
 box(-21,21,-9.7,9.2,17.2,19.2,oak(),.6);box(-20.4,20.4,-9.3,9,16.7,17.4,walnut(),.25)
def armchair():
 r=lambda:cloth('red','b8332f','ff9a78',4);r2=lambda:cloth('red2','d2453a','ffb08a',4)
 for x in(-7.6,7.6):
  for y in(-7,7):lathe(x,y,[(.7,0),(1,.4),(1.3,2),(1.5,3.2)],walnut('Z'),20)
 box(-9.4,9.4,-8.4,8.6,2.8,4.4,walnut(),.5);pillow(-8.8,8.8,-8.2,8.4,4,9,r(),1.4,puff=.05)
 pillow(-6.3,6.3,-9.4,5,8,12.6,r2(),2.2,puff=.16)
 pillow(-8.6,8.6,4.4,9.6,7,24.5,r(),1.8,puff=.1);pillow(-6.2,6.2,2.6,6,12,23,r2(),2.2,puff=.16)
 for s in(-1,1):
  pillow(s*8.4-2.1,s*8.4+2.1,-8.4,8,5,13,r(),1.2,puff=.05);lathe(s*8.7,8.4,[(2.2,0),(2.6,.5),(2.6,16),(2.2,16.6)],r(),28,(pi/2,0,0),13.4,.5)
  lathe(s*8.7,-8.1,[(1.7,0),(1.9,.3),(1.2,.7),(.5,.9)],walnut(),24,(pi/2,0,0),13.4)
  for k in range(4):nail(s*8.6,-8.7,5.6+k*1.6,brass(),.36)
 for x in(-3.2,3.2):
  for z in(15,19.4):ball(x,2.6,z,.6,brass(),(1,.6,1))
 pipe([(-8.4,4.4,24),(-4,4.2,25.6),(0,4.2,26.2),(4,4.2,25.6),(8.4,4.4,24)],.8,walnut())
def stove():
 i=iron();dark=metal('iron2','4a4d5b','a0a6ba',.55,.3,.5)
 for x in(-7.6,7.6):
  for y in(-6.6,6.6):pipe([(x,y,4.4),(x*1.12,y*1.12,3),(x*1.02,y*1.02,1.4),(x*1.22,y*1.22,.5)],.95,dark)
 box(-9.6,9.6,-8.8,8.8,3.8,5.2,dark,.5);box(-9,9,-8.2,8.2,5,18.4,i,.9);box(-10.2,10.2,-9.4,9.4,18.2,20,dark,.6)
 for x,y in((-4.6,-4),(4.6,-4)):lathe(x,y,[(3,0),(3,.35),(2.4,.5),(2.3,.4),(.4,.45)],i,32,z=19.9)
 box(-6.4,6.4,-9.2,-8,7.2,16.6,dark,.6)
 box(-4.4,4.4,-9.45,-8.6,9.6,14.8,plain('fire','ff8a1c',.6,2.2),.6)
 for x in(-2.9,-1,1,2.9):box(x-.35,x+.35,-9.9,-9.1,9.3,15.1,dark,.15)
 box(-5,5,-9.85,-9.1,14.6,15.6,dark,.2);box(-5,5,-9.85,-9.1,8.8,9.7,dark,.2)
 for z in(8.8,14.6):lathe(6.9,-8.8,[(.6,0),(.75,.2),(.6,2)],brass(),16,z=z-.6)
 pipe([(-5.7,-9.2,13.4),(-5.9,-10.7,13),(-5.9,-10.7,10.8),(-5.7,-9.2,10.4)],.36,brass())
 box(-4,4,-8.9,-7.9,5.5,6.9,brass(),.3);pipe([(-10,-10.2,16.9),(0,-10.6,16.9),(10,-10.2,16.9)],.42,brass());[box(x-.4,x+.4,-10.4,-8.6,16.4,17.4,dark,.2) for x in(-9,9)]
 for x in(-8.2,8.2):
  for z in(6.2,17.2):nail(x,-8.3,z,brass(),.45)
 lathe(0,4.2,[(3.4,0),(3.6,.6),(2.7,1.1),(2.5,1.4),(2.5,11),(2.9,11.2),(2.9,12.2),(2.5,12.4),(2.5,20.6),(3.1,20.9),(3.1,21.8),(2.6,22)],i,32,z=19.9)
 for a in range(4):q=a*pi/2+pi/4;box(cos(q)*2-.25,cos(q)*2+.25,4.2+sin(q)*2-.25,4.2+sin(q)*2+.25,41.6,44,dark,.1)
 lathe(0,4.2,[(4.4,0),(4.5,.4),(2.4,1.7),(.3,2.4)],dark,32,z=43.6)
 lathe(-4.6,-4,[(2.6,0),(3.2,.5),(3.4,1.8),(2.8,3.4),(1.8,4.1),(1.8,4.4),(.5,4.8),(.5,5.4),(.8,5.8),(.1,6.3)],copper(),32,z=20.3);pipe([(-7.4,-4.6,21.8),(-8.8,-5,22.6),(-9.4,-5.2,24.4)],.55,copper());pipe([(-6.8,-4,23.8),(-6.6,-4,27.4),(-2.6,-4,27.4),(-2.4,-4,23.8)],.32,walnut())
def longtable():
 planks(-32,32,-9.6,9.6,13,15,5,oak(),gap=.16,bev=.45)
 for x in(-30.6,30.6):box(x-1.3,x+1.3,-9.9,9.9,12.7,15.1,walnut('Y'),.4);[nail(x,y,15.1,iron(),.5,False) for y in(-7.6,-3.8,0,3.8,7.6)]
 for s in(-1,1):box(-29,29,s*7.2-.6,s*7.2+.6,10.4,12.9,walnut(),.3)
 for x in(-25,25):
  box(x-1.8,x+1.8,-8.6,8.6,0,2.2,walnut('Y'),.6);box(x-1.6,x+1.6,-8,8,11,13,walnut('Y'),.4)
  for y in(-4.4,4.4):lathe(x,y,[(1.5,0),(1.8,.6),(1.2,1.4),(1.7,3.4),(1.9,5),(1.3,7.4),(1.1,8),(1.7,8.8)],oak('Z'),28,z=2.1)
  box(x-.7,x+.7,-4,4,5.2,6.8,walnut('Y'),.3)
 box(-26.6,26.6,-1,1,4.6,6.4,walnut(),.35)
def coffee():
 planks(-18,18,-9,9,7.4,9.2,4,oak(),gap=.14,bev=.45);box(-16.2,16.2,-7.4,7.4,5.8,7.5,walnut(),.3)
 for x in(-15,15):
  for y in(-6.6,6.6):lathe(x,y,[(.8,0),(1.2,.4),(.8,1),(1.3,3.2),(1.5,4.4),(1.1,5.4),(1.5,6)],oak('Z'),24)
  bracket(x-(1.2 if x>0 else -1.2),-7.2,5.9,-3 if x>0 else 3,-2,walnut(),.7)
 planks(-14,14,-5.8,5.8,2.2,3.2,4,pine(),gap=.3);[box(x-.5,x+.5,-6.4,6.4,1.8,3.4,walnut('Y'),.2) for x in(-14.6,14.6)]
def side():
 lathe(0,0,[(7.2,0),(8.1,.3),(8.4,1),(8.1,1.7),(7.6,1.9)],oak(),48,z=11.5,bev=.05);lathe(0,0,[(6,0),(7,.3),(7,1.2)],walnut(),40,z=10.4)
 [box(6.4*cos(q)-.42,6.4*cos(q)+.42,6.4*sin(q)-.2,6.4*sin(q)+.2,13.2,13.47,brass(),.05,(0,0,q+pi/2)) for q in [i*pi/12 for i in range(24)]];lathe(0,0,[(1.6,0),(2,.8),(1.3,1.8),(1.9,3.6),(2.1,5),(1.3,6.8),(1.2,7.4),(2.2,8.4),(2.8,9)],oak('Z'),28,z=1.6)
 for k in range(3):a=k*2*pi/3-pi/2;pipe([(cos(a)*1.2,sin(a)*1.2,4.2),(cos(a)*3.6,sin(a)*3.6,4.2),(cos(a)*5,sin(a)*5,1.4),(cos(a)*7.2,sin(a)*7.2,.9)],.95,walnut())
def wallboard(z):
 planks(-21,21,-8.4,0,z,z+1.8,2,oak(),gap=.12,bev=.4);box(-20,20,-8.7,-8,z+.1,z+1.2,walnut(),.25);box(-20.4,20.4,-1,0,z-3.4,z,walnut(),.3)
 for x in(-15,15):
  bracket(x,0,z,0,0,walnut()) if False else None
  box(x-.8,x+.8,-1.1,0,z-6,z,walnut('Z'),.3);box(x-.8,x+.8,-7,-.4,z-1.2,z,walnut('Y'),.25);pipe([(x,-6.4,z-.8),(x,-4.4,z-2.2),(x,-2.4,z-3),(x,-.8,z-5.4)],.7,oak('Y'));nail(x,-1.1,z-4.4,brass(),.4)
def shelf():wallboard(6)
def shelf2():
 wallboard(6);wallboard(26)
 for x in(-19.6,19.6):box(x-.7,x+.7,-1.3,0,5,27,oak('Z'),.3)
def piano():
 red=lambda a='X':wood('rosewood','3f1d22','63303a','844450',a);ivory=plain('ivory','fff4dc',.25);ebony=plain('ebony','2a2030',.3)
 for x in(-18.6,18.6):lathe(x,-6,[(.9,0),(1.3,.5),(.9,1.2),(1.4,5),(1.7,8),(1.2,10.6),(1.8,12)],red('Z'),24);box(x-1.8,x+1.8,-7.8,8.6,0,2,red('Y'),.4)
 box(-20,20,0,8.6,1,30,red('Z'),.4);box(-20.6,20.6,-8.6,1,12,15.4,red(),.6);box(-18,18,-8.2,-.4,15.2,16.2,ivory,.12)
 for i in range(23):box(-18+i*1.565+.04,-18+(i+1)*1.565-.04,-8.4,-.6,15.6,16.5,ivory,.12)
 for i in range(22):
  if i%7 not in(2,6):box(-16.9+i*1.565,-15.95+i*1.565,-5.2,-.5,16.3,17.4,ebony,.15)
 for s in(-1,1):box(s*19.5-1.3,s*19.5+1.3,-8.8,.4,15.2,18.6,red('Y'),.6);panel(s*11.6-6.4,s*11.6+6.4,-.7,19.4,29,red,walnut('Z'),1.3)
 box(-5,5,-.8,.2,19.4,29,walnut('Z'),.4);box(-19.6,19.6,-.5,.4,3,11.6,walnut(),.4)
 box(-6.4,6.4,-2.8,-1,19,19.8,red(),.25);box(-4.6,4.6,-2.2,-1.7,19.7,26.8,plain('sheet','fbf2dc',.8),.1,(-.14,0,0));[box(-3.8,3.8,-2.75+k*.17*0,-2.2,21+k*1.5,21.25+k*1.5,ebony,0,(-.14,0,0)) for k in range(3)]
 box(-21,21,-1.2,9.4,30,31.8,red(),.6)
 for x in(-1.6,1.6):box(x-.5,x+.5,-2.4,.2,1.6,2.3,brass(),.2)
SHEETS={'Picture 1':['openshelf','counter','dining','desk'],'Picture 2':['wardrobe','dresser','armchair','stove']}
def setup(w,samples):
 s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_denoising=True;s.render.threads_mode='AUTO';s.cycles.max_bounces=5;s.cycles.use_adaptive_sampling=True
 s.render.resolution_x=s.render.resolution_y=w;s.render.film_transparent=True;s.view_settings.view_transform='Standard';s.view_settings.look='None'
 wd=s.world or D.worlds.new('w');s.world=wd;wd.use_nodes=True;b=wd.node_tree.nodes.get('Background') or wd.node_tree.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=(.93,.95,1,1);b.inputs[1].default_value=.75
def shoot(name,w=960,samples=48):
 for o in list(D.objects):D.objects.remove(o)
 random.seed(name);globals()[name]();bpy.context.view_layer.update()
 dg=bpy.context.evaluated_depsgraph_get();P=[o.matrix_world@Vector(c) for o in D.objects if o.type in('MESH','CURVE') for c in o.evaluated_get(dg).bound_box]
 lo=[min(p[k] for p in P) for k in range(3)];hi=[max(p[k] for p in P) for k in range(3)];mid=Vector([(a+b)/2 for a,b in zip(lo,hi)]);print(name,[round(b-a,1) for a,b in zip(lo,hi)],flush=True)
 el,az=radians(27),radians(-36);d=Vector((sin(az)*cos(el),-cos(az)*cos(el),sin(el)));cam=D.cameras.new('c');cam.type='PERSP';cam.lens=110;c=D.objects.new('c',cam);bpy.context.collection.objects.link(c)
 q=(-d).to_track_quat('-Z','Y');c.rotation_euler=q.to_euler();r=q.to_matrix();ex=max(max(abs((p-mid).dot(r.col[0])),abs((p-mid).dot(r.col[1]))) for p in P);c.location=mid+d*(ex*1.1/math.tan(cam.angle/2)+8);cam.clip_end=2000;bpy.context.scene.camera=c
 for loc,e,sz,col in(((-60,-70,95),78000,40,(1,.96,.88)),((80,-60,40),26000,60,(.86,.92,1)),((10,70,80),30000,50,(1,1,1))):
  L=D.lights.new('l','AREA');L.energy=e;L.size=sz;L.color=col;o=D.objects.new('l',L);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(mid-Vector(loc)).to_track_quat('-Z','Y').to_euler()
 setup(w,samples);bpy.context.scene.render.filepath=str(OUT/(name+'.png'));bpy.ops.render.render(write_still=True)
if __name__=='__main__':
 a=sys.argv[1:];fast='fast' in a;a=[k for k in a if k!='fast']
 for k in a or sum(SHEETS.values(),[]):shoot(k,420 if fast else 960,12 if fast else 48)
 from PIL import Image
 if not a:
  for n,ks in SHEETS.items():
   z=420 if fast else 960;o=Image.new('RGB',(z*2+128,z*2+128),'white')
   for i,k in enumerate(ks):
    im=Image.open(OUT/(k+'.png')).convert('RGBA');o.paste(im,(32+i%2*(z+64),32+i//2*(z+64)),im)
   o.save(OUT/(n+'.png'))
