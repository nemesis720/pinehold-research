"""The Pinehold logo, drawn pixel by pixel. Run  python3 bake/logo/logo.py, then npm run build.

Writes the wordmark, the round emblem and the app icons."""
from PIL import Image,ImageDraw
from pathlib import Path
R=Path(__file__).resolve().parents[2]
O=(43,24,28,255)
G={'P':["#######..","########.","###..####","###...###","###...###","###..####","########.","#######..","###......","###......","###......","###......"],
'I':["###"]*12,
'N':["###...###","####..###","####..###","#####.###","#####.###","#########","#########","###.#####","###.#####","###..####","###..####","###...###"],
'E':["########","########","###.....","###.....","###.....","#######.","#######.","###.....","###.....","###.....","########","########"],
'H':["###...###"]*5+["#########"]*2+["###...###"]*5,
'O':["..#####..",".#######.","####.####","###...###","###...###","###...###","###...###","###...###","###...###","####.####",".#######.","..#####.."],
'L':["###....."]*10+["########"]*2,
'D':["#######..","########.","###..####","###...###","###...###","###...###","###...###","###...###","###...###","###..####","########.","#######.."]}
RAMP=[(255,247,206),(255,238,172),(255,226,136),(255,212,104),(250,194,82),(242,174,66),(232,154,56),(218,134,50),(204,116,46),(188,100,42),(172,88,40),(158,78,38)]
def outline(im,col=O,n=1,corners=True):
 for _ in range(n):
  a=im.getchannel('A').point(lambda v:255 if v>90 else 0);b=Image.new('RGBA',im.size,(0,0,0,0));s=Image.new('RGBA',im.size,col)
  for dx in(-1,0,1):
   for dy in(-1,0,1):
    if corners or not dx or not dy:b.paste(s,(dx,dy),a)
  b.alpha_composite(im);im=b
 return im
def word():
 w=sum(len(G[c][0])+2 for c in 'PINEHOLD')+8;im=Image.new('RGBA',(w,24),(0,0,0,0));p=im.load();x=4
 for i,c in enumerate('PINEHOLD'):
  g=G[c]
  for y,row in enumerate(g):
   for j,q in enumerate(row):
    if q!='#':continue
    for d in(1,2,3):
     if y+4+d<24:p[x+j,y+4+d]=(112,50,34,255) if d<3 else (86,38,32,255)
  for y,row in enumerate(g):
   for j,q in enumerate(row):
    if q=='#':
     k=RAMP[y]
     if j and row[j-1]!='#' or not j:k=tuple(min(255,v+16) for v in k)
     if(x*7+j*13+y*29)%37==0 and y>2:k=tuple(int(v*.88) for v in k)
     p[x+j,y+4]=k+(255,)
  x+=len(g[0])+2
 return outline(im,n=2,corners=False)
def pine(d,x,y,h,dark,mid,lite,trunk=(108,62,42)):
 """A stepped pine whose tip is at x,y."""
 d.rectangle((x-1,y+h-2,x+1,y+h+2),fill=trunk);tiers=max(3,h//7)
 for t in range(tiers):
  a=y+int(t*h/(tiers+.6));b=int(h/(tiers)*1.35);m=3+t*2+h//9
  for i in range(b):
   if a+i>y+h:break
   w=int(m*(i+1)/b);d.line((x-w,a+i,x+w,a+i),fill=mid);d.line((x,a+i,x+w,a+i),fill=dark)
   if w>1:d.line((x-w,a+i,x-w+w//3,a+i),fill=lite)
def scene(s=64):
 """Moonlit home between the pines, 64 x 64."""
 im=Image.new('RGBA',(s,s),(0,0,0,0));d=ImageDraw.Draw(im)
 for y in range(s):
  t=y/s;c=[(28,48,92),(42,78,122),(74,122,146),(142,176,158),(246,196,128)];i=min(3,int(t*5.4));f=min(1,max(0,t*5.4-i));k=round(f*3)/3
  d.line((0,y,s,y),fill=tuple(int(c[i][j]*(1-k)+c[i+1][j]*k) for j in range(3)))
 d.ellipse((38,6,51,19),fill=(255,240,190));d.ellipse((41,9,44,12),fill=(240,216,158));d.point((47,14),fill=(240,216,158))
 for x,y in((9,9),(18,5),(27,12),(56,24),(5,21),(33,5)):d.point((x,y),fill=(255,250,220))
 for i in range(s):
  h=int(35+4*__import__('math').sin(i*.17)+3*__import__('math').sin(i*.41+1));d.line((i,h,i,s),fill=(64,108,118))
 d.rectangle((0,48,s,s),fill=(84,128,70))
 for x,y,h,k in((6,18,30,0),(58,20,28,0),(16,26,22,1),(49,27,21,1)):pine(d,x,y,h,*(((34,82,66),(46,104,76),(76,138,86)) if k else ((24,62,58),(34,82,66),(56,112,76))))
 pine(d,32,6,34,(38,92,62),(58,126,72),(104,170,86))
 # The lodge: warm windows under a red roof.
 d.rectangle((20,40,44,55),fill=(166,98,56))
 for y in(43,46,49,52):d.line((20,y,44,y),fill=(136,76,46))
 for i in range(9):d.line((17+i,40-i,47-i,40-i),fill=(196,66,52) if i%3 else (156,48,46))
 d.line((16,41,48,41),fill=(118,38,42));d.rectangle((38,29,41,36),fill=(138,126,132));d.rectangle((37,28,42,29),fill=(98,88,98))
 d.rectangle((29,45,35,55),fill=(92,48,38));d.rectangle((30,46,34,55),fill=(255,214,112));d.rectangle((30,51,34,55),fill=(255,176,74))
 for x in(22,38):d.rectangle((x,44,x+4,49),fill=(92,48,38));d.rectangle((x+1,45,x+3,48),fill=(255,226,128));d.point((x+2,46),fill=(255,250,210))
 d.rectangle((0,56,s,s),fill=(104,154,78));d.polygon([(29,55),(35,55),(40,64),(24,64)],fill=(226,186,120))
 for i in range(0,s,4):
  if not 23<i<41:d.line((i,54,i,60),fill=(214,150,90));d.point((i,53),fill=(255,214,150));d.line((i+1,54,i+1,60),fill=(150,90,56))
 d.line((0,57,23,57),fill=(182,116,70));d.line((41,57,s,57),fill=(182,116,70));return im
def emblem():
 im=scene();m=Image.new('L',(64,64),0);ImageDraw.Draw(m).ellipse((3,3,60,60),fill=255);o=Image.new('RGBA',(72,72),(0,0,0,0));o.paste(im,(4,4),m)
 r=Image.new('RGBA',(72,72),(0,0,0,0));d=ImageDraw.Draw(r)
 for k,c in((0,O),(1,(122,62,38)),(2,(230,166,80)),(3,(178,104,52)),(4,O)):d.ellipse((3+k,3+k,68-k,68-k),outline=c,width=1)
 o.alpha_composite(r);return o
def icon():
 im=scene();m=Image.new('L',(64,64),0);ImageDraw.Draw(m).rounded_rectangle((0,0,63,63),12,fill=255);o=Image.new('RGBA',(64,64),(0,0,0,0));o.paste(im,(0,0),m);d=ImageDraw.Draw(o)
 for k,c in((0,O),(1,(230,166,80)),(2,(150,84,46))):d.rounded_rectangle((k,k,63-k,63-k),12-k,outline=c)
 return o
def logo():
 w,e=word(),emblem();im=Image.new('RGBA',(w.width+2,72+17),(0,0,0,0));im.alpha_composite(e,((im.width-72)//2,0));im.alpha_composite(w,(1,89-24));return im
def up(im,k):return im.resize((im.width*k,im.height*k),0)
if __name__=='__main__':
 l=logo();up(l,4).save(R/'game/media/logo.png');up(word(),4).save(R/'game/media/wordmark.png')
 i=icon();up(i,2).save(R/'game/media/icon.png');up(i,8).save(R/'android/res/drawable-nodpi/launcher.png');up(i,8).save(R/'pc/icon.png');i.resize((256,256),0).save(R/'pc/icon.ico',sizes=[(256,256),(128,128),(64,64),(48,48),(32,32),(16,16)],bitmap_format='png')
 up(l,8).save(R/'bake/logo/Pinehold logo.png');print(l.size,i.size)
