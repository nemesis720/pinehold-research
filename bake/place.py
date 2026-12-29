"""Puts the pictures of art/turned into the game.

These are the paintings of art/paintings, redrawn once from the angle of the game (45 degrees
round, 38 degrees down) so that every line follows the tiles. turned.json holds, for each picture,
the side of the piece it shows and where the middle of its base is, in fractions, with its scale.
To change a piece, edit or replace its picture and run  python3 bake/place.py, then npm run build."""
import sys,json
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1];src=root/'art/turned';media=root/'game/media'
def main(only):
 T=json.loads((src/'turned.json').read_text());metas={f:json.loads((media/f).read_text()) for f in('props.json','architecture.json','town.json')}
 for k in only or T:
  m=next(v[k] for v in metas.values() if k in v);w=m['w'];im=Image.open(src/f'{k}.webp').convert('RGBA').resize((w,w),Image.BOX);o=Image.new('RGBA',(w,4*w));x,y,s=T[k]['at']
  for t in range(4):own=(t-T[k]['turn'])%2==0;o.paste(im if own else im.transpose(Image.FLIP_LEFT_RIGHT),(0,t*w));m['turns'][t]=[x if own else round(1-x,6),y,s]
  o.save(media/f'p{k}.webp',quality=76,alpha_quality=92,method=6)
 for f,v in metas.items():(media/f).write_text(json.dumps(v,separators=(',',':')))
if __name__=='__main__':main(sys.argv[1:])
