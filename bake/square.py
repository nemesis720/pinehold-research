"""Set the drawn buildings square on their plots.

Some paintings show the front wall at a flatter angle than the tiles. One linear
map per picture turns both base edges onto the axes of the grid and keeps
uprights upright. It is the same everywhere in the picture, so nothing creases.
The middle of the base then becomes the pivot.

L, F and R are the left, front and right corners of the base in world units from
the old pivot. s1 and s2 are the drawn slopes of the two walls.
Run once on fresh art (it changes the pictures and their pivots):  python3 bake/square.py [output folder]
"""
import json,math,sys
from pathlib import Path
from PIL import Image
M=Path(__file__).resolve().parent.parent/'game/media'
E=math.sin(math.radians(38))
#            s1    s2    left   front (x, y)   right
BASES={
 'storehouse':(.507,.625,-43.3,( 1.7,25.4),41.8),
 'bakery':    (.547,.643,-40.0,( 1.4,24.3),40.3),
 'tavern':    (.545,.590,-42.5,(  .6,25.4),40.0),
 'townHall':  (.540,.640,-28.2,( 8.0,18.4),38.1),
 'smithy':    (.552,.604,-45.0,(-  .4,25.3),44.0),
 'library':   (.550,.615,-43.0,( 1.7,25.6),43.3),
 'cottage':   (.570,.640,-31.3,(  .4,19.3),33.3),
 'glasshouse':(.570,.620,-40.0,(-3.1,22.4),40.6),
 'market':    (.596,.610,-30.8,(-1.9,14.0),25.6),
}
PAD=24 # room around the old picture, in source pixels

def square(img,ax,ay,unit,s1,s2,left,front,right):
    """unit is source pixels per world unit."""
    size=img.width
    d=1.0;a=d*(s1+s2)/(2*E);c=E*a-d*s1
    fx,fy=front
    L=(left,fy-(fx-left)*s1);R=(right,fy-(right-fx)*s2)
    m=lambda p:(a*p[0],c*p[0]+d*p[1])
    mid=((L[0]+R[0])/2,(L[1]+R[1])/2);mu,mv=m(mid)
    # Output pixel (x,y) shows world point q from the new pivot, where q=m(p)-m(mid).
    px,py=ax*size,ay*size
    # Inverse of [[a,0],[c,d]]
    ia,ic,id_=1/a,-c/(a*d),1/d
    x0=-(px+PAD)/unit+mu;y0=-(py+PAD)/unit+mv
    coef=(ia,0,(ia*x0)*unit+px, ic,id_,(ic*x0+id_*y0)*unit+py)
    return img.convert('RGBa').transform((size+2*PAD,)*2,Image.AFFINE,coef,Image.BICUBIC).convert('RGBA')

def main(out):
    town={f:json.loads((M/f).read_text()) for f in('town.json','architecture.json','props.json')}
    for key,spec in BASES.items():
        m=next(t[key] for t in town.values() if key in t)
        sheet=Image.open(M/f'p{key}.webp').convert('RGBA');n=sheet.width
        ax,ay,sc=m['turns'][0];unit=n*sc/m['length']
        pic=square(sheet.crop((0,0,n,n)),ax,ay,unit,*spec)
        N=n+2*PAD;box=pic.getbbox();h=sheet.height//n
        if min(box[:2])<1 or max(box[2:])>N-1:print(key,'touches the edge',box)
        res=Image.new('RGBA',(N,N*h))
        for t in range(h):res.paste(pic.transpose(Image.FLIP_LEFT_RIGHT) if t%2 else pic,(0,t*N))
        res.save(out/f'p{key}.webp',quality=94,method=6,alpha_quality=100)
        m['turns']=[[round((x*n+PAD)/N,6),round((y*n+PAD)/N,6),round(k*n/N,6)] for x,y,k in m['turns']];m['w']=N
    for f,t in town.items():(out/f).write_text(json.dumps(t,separators=(',',':')))
if __name__=='__main__':main(Path(sys.argv[1]) if len(sys.argv)>1 else M)
