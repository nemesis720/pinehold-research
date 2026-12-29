"""Bakes the wall set of garden.py into one textured mesh for props/fortify.py."""
import restyle,numpy as np,json
from pathlib import Path
if __name__=='__main__':
 (v,n,u,f),tex=restyle.make('walls');c=Path('../props/cache');c.mkdir(exist_ok=True);(c/'tex6').write_bytes(tex.tobytes());k=np.round(v[f].mean(1)[:,0]/40).astype(int);np.savez(c/'walls.npz',v=v,n=n,u=u,f=f,k=k)
