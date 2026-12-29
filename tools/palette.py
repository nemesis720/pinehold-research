"""One shared set of colors for the painted props, so everything looks drawn by the same hand."""
import glob,json,numpy as np
from pathlib import Path
from PIL import Image
from scipy.cluster.vq import kmeans2
m=Path(__file__).parent/'../game/media';rng=np.random.default_rng(4);S=[]
for f in sorted(glob.glob(str(m/'p*.webp')))+[str(m/k) for k in('camp.webp','highlands.webp','objects.webp','defenses.webp')]:
 a=np.asarray(Image.open(f).convert('RGBA').reduce(4)).reshape(-1,4);a=a[a[:,3]>200][:,:3]
 if len(a):S.append(a[rng.choice(len(a),min(len(a),900))])
S=np.concatenate(S).astype(float)
# Extra weight for rare, vivid colors so crystals and flowers keep their hue.
sat=np.ptp(S,axis=1);S=np.r_[S,S[sat>130],S[(S[:,2]>S[:,1]*1.15)&(sat>50)],S[(S[:,2]>S[:,1]*1.15)&(sat>50)]]
W=np.array([.55,.77,.42]);c,l=kmeans2(S*W,120,seed=3,minit='++',iter=30);c=np.clip(c/W,0,255).round().astype(int)
extra=[[43,27,33],[255,255,255],[250,240,214],[20,22,34],[120,180,84],[96,156,74],[78,132,64],[62,110,58],[150,196,98],[42,150,178],[66,180,200],[30,112,150],[120,214,220],[214,170,104],[190,144,86],[232,196,132],[150,108,66],[244,250,252],[206,226,238],[176,150,206]]
(m/'palette.json').write_text(json.dumps([*c.tolist(),*extra],separators=(',',':')));print(len(c)+len(extra))
