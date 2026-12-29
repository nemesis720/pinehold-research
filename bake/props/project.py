from pathlib import Path
import json,struct,subprocess,math,numpy as np
from scipy.spatial.transform import Rotation
def rx(a):return Rotation.from_euler('x',a,degrees=True).as_matrix()
def ry(a):return Rotation.from_euler('y',a,degrees=True).as_matrix()
def rz(a):return Rotation.from_euler('z',a,degrees=True).as_matrix()
def frame(p,v,n,u,f,M,w,sub=2):
 q=v@M.T
 lo,hi=q.min(0),q.max(0);ctr=(lo+hi)*.5
 scale=.909/max((hi-lo)[:2])
 q=(q-ctr)*scale
 q[:,0]+=.5;q[:,1]=.5-q[:,1]
 a=np.column_stack((q,n@M.T,u,np.zeros(len(v)))).astype('f4')
 p.stdin.write(struct.pack('<4i',len(v),len(f),w,sub)+a.tobytes()+f.tobytes());p.stdin.flush()
 dat=p.stdout.read(w*w*4)
 assert len(dat)==w*w*4
 return dat,[float(-ctr[0]*scale+.5),float(.5+ctr[1]*scale),float(scale)]
def run(i):
 # Pieces with flat colors need no texture, but the renderer always reads one.
 t=Path('cache/tex%d'%i);t.parent.mkdir(exist_ok=True)
 if not t.exists():t.write_bytes(bytes(2048*2048*3))
 return subprocess.Popen(['../renderer','cache/tex%d'%i],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
