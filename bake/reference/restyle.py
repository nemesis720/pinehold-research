"""Bakes the hand-made models of detailed.py, town.py and garden.py into the four views the game uses.
Run  bash bake/reference/restyle.sh [piece ...], then npm run build."""
import os,sys,json,struct,io
HERE=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[HERE]
import detailed as Q,town,garden
from town import NEW
from garden import GARDEN
for k in NEW:setattr(Q,k,getattr(town,k))
for k in [*GARDEN,'walls']:setattr(Q,k,getattr(garden,k))
NEW=NEW+GARDEN
from detailed import bpy,D
import numpy as np,random
from PIL import Image
os.chdir(HERE+'/../architecture');sys.path[:0]=['../props','.']
from project import run,ry,Path
from homes import view
OWN=['longtable','coffee','side','shelf','shelf2','piano','wardrobe','armchair','stove','dresser','openshelf','dining','desk','counter']
def evaluated():
 dg=bpy.context.evaluated_depsgraph_get();V=[];F=[];k=0
 for o in D.objects:
  if o.type not in('MESH','CURVE'):continue
  e=o.evaluated_get(dg);m=e.to_mesh();m.calc_loop_triangles();v=np.empty(len(m.vertices)*3);m.vertices.foreach_get('co',v);v=np.c_[v.reshape(-1,3),np.ones(len(m.vertices))]@np.array(e.matrix_world).T
  f=np.empty(len(m.loop_triangles)*3,'i4');m.loop_triangles.foreach_get('vertices',f);V.append(v[:,:3]);F.append(f.reshape(-1,3)+k);k+=len(v);e.to_mesh_clear()
 return np.concatenate(V),np.concatenate(F)
def paint(target,sources,size=1024):
 """Bake the colors of the reference onto the target's own texture."""
 s=bpy.context.scene;Q.setup(64,6);s.cycles.use_denoising=False;s.cycles.use_adaptive_sampling=False
 for m in D.materials:
  b=m.node_tree and m.node_tree.nodes.get('Principled BSDF')
  if b:b.inputs['Metallic'].default_value=0;b.inputs['Emission Strength'].default_value=0
 im=D.images.new('bake',size,size);
 if sources:m=D.materials.new('t');m.use_nodes=True;target.data.materials.clear();target.data.materials.append(m);mats=[m]
 else:mats=[m for m in target.data.materials]
 for m in mats:n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;m.node_tree.nodes.active=n
 bpy.ops.object.select_all(action='DESELECT')
 for o in sources:o.select_set(True)
 target.select_set(True);bpy.context.view_layer.objects.active=target
 kw=dict(use_selected_to_active=True,cage_extrusion=1.1,max_ray_distance=3.) if sources else {}
 bpy.ops.object.bake(type='DIFFUSE',pass_filter={'COLOR'},margin=6,**kw)
 a=np.empty(size*size*4,'f4');im.pixels.foreach_get(a);a=a.reshape(size,size,4)[::-1,:,:3];D.images.remove(im)
 # Image pixels are in display color already for byte images.
 return np.asarray(Image.fromarray((a.clip(0,1)*255).astype('u1')).resize((2048,2048),1))
def unwrap(o):
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
 while o.data.uv_layers:o.data.uv_layers.remove(o.data.uv_layers[0])
 o.data.uv_layers.new(name='b');bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.002);bpy.ops.object.mode_set(mode='OBJECT')
def corners(o,normals=None):
 m=o.data;m.calc_loop_triangles();n=len(m.loop_triangles);l=np.empty(n*3,'i4');m.loop_triangles.foreach_get('loops',l);vi=np.empty(len(m.loops),'i4');m.loops.foreach_get('vertex_index',vi)
 co=np.empty(len(m.vertices)*3);m.vertices.foreach_get('co',co);co=np.c_[co.reshape(-1,3),np.ones(len(m.vertices))]@np.array(o.matrix_world).T
 uv=np.empty(len(m.loops)*2);m.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)[l];uv[:,1]=1-uv[:,1]
 if normals is None:N=np.empty(len(m.loops)*3);m.corner_normals.foreach_get('vector',N);N=N.reshape(-1,3)[l];N=np.c_[N[:,0],N[:,2],-N[:,1]]
 else:N=normals[vi[l]]
 v=co[vi[l]][:,:3];return np.c_[v[:,0],v[:,2],-v[:,1]],N,uv.astype('f4'),np.arange(n*3).reshape(-1,3).astype('<i4')
def make(name):
 for o in list(D.objects):D.objects.remove(o)
 random.seed(name);getattr(Q,name)();bpy.context.view_layer.update();src=[o for o in D.objects if o.type in('MESH','CURVE')];rv,rf=evaluated();rv=np.c_[rv[:,0],rv[:,2],-rv[:,1]]
 bpy.ops.object.select_all(action='SELECT');bpy.context.view_layer.objects.active=next(o for o in src if o.type=='MESH');bpy.ops.object.convert(target='MESH');o=bpy.context.object;bpy.ops.object.join();o=bpy.context.object;unwrap(o);tex=paint(o,[]);geo=corners(o)
 v,n,u,f=geo;v=v.copy();v[:,1]-=v[:,1].min();return (v,n,u,f),tex
if __name__=='__main__':
 path=Path('../../game/media/architecture.json');meta=json.loads(path.read_text())
 DRAWN={'aquarium','armchair','bathtub','piano','stove','wardrobe','cart','oldbarn','wagon','gazebo','standingstones'}  # made by bake/pieces.py
 names=sys.argv[1:] or [k for k in [*OWN,*NEW] if k not in DRAWN]
 for name in names:
  (v,n,u,f),tex=make(name);Path('cache/tex60').write_bytes(tex.tobytes());Image.fromarray(tex).resize((512,512)).save(f'/tmp/tex-{name}.png')
  if name.startswith('shelf') and name!='openshelf':q=lambda a:np.c_[-a[:,2],a[:,1],a[:,0]];v,n=q(v),q(n);v[:,0]*=1
  p=run(60);view(p,name,(v,n,u,f),meta);p.stdin.close();p.wait();m=meta[name];big=max(m['dim']);print('   size',m['dim']);m['dim']=m['dim'] if name in NEW else [round(q/big,4) for q in m['dim']]
 path.write_text(json.dumps(meta,separators=(',',':')));Path('cache/realm.json').write_text(json.dumps(names))
