"""Reconstruction deterministe de l'atlas privé, sans source tierce."""
from PIL import Image,ImageDraw
import random, math
from pathlib import Path
D=Path(__file__).resolve().parent
P=['805237','bc8951','9c663e','70472d','c4ac75','c46c37','624432','927459']
def rgb(s): return tuple(int(s[i:i+2],16) for i in (0,2,4))
random.seed(9231)
tile=128; atlas=Image.new('RGB',(512,256))
for k,base in enumerate(P):
 b=rgb(base); t=Image.new('RGB',(tile,tile)); pix=t.load()
 phase=random.uniform(0,6.28)
 for y in range(tile):
  for x in range(tile):
   grain=2.8*math.sin(x*.31+1.8*math.sin(y*.038+phase))+3.1*math.sin(x*.115+y*.015+phase)+1.2*math.cos(x*.79+y*.06)
   if k==4:grain=5.0*math.cos((x+y*.6)*.6)+2.5*math.sin(y*.36)
   if k==3:grain=4.2*math.cos(math.hypot((x-40)*.9,(y-26)*1.3)*.52)
   if k==5:grain*=.65
   n=grain+random.uniform(-1.6,1.6)+(2.4*math.cos(y*.11+x*.037))
   pix[x,y]=tuple(max(0,min(255,round(c+n))) for c in b)
 dr=ImageDraw.Draw(t)
 if k in [0,1,2,5,6,7]:
  for j in range(17):
   x=random.randint(7,120); y=random.randint(0,60); le=random.randint(14,79); tone=random.uniform(-11,-4) if j%3 else random.uniform(4,8)
   points=[(x+math.sin((y+i)*.047+phase)*1.7,y+i) for i in range(min(le,127-y))]
   if len(points)>1:dr.line(points,fill=tuple(max(0,min(255,int(c+tone))) for c in b),width=1)
  if k in [0,1,2]:
   cx,cy=random.randint(23,105),random.randint(30,99)
   for rad in [4,7,10]:
    dr.ellipse((cx-rad*.56,cy-rad*1.6,cx+rad*.56,cy+rad*1.6),outline=tuple(max(0,int(c-8)) for c in b))
 atlas.paste(t,((k%4)*tile,(k//4)*tile))
(D/'textures').mkdir(exist_ok=True)
atlas.save(D/'textures/traineau-atlas.png',optimize=True)
atlas.save(D/'textures/traineau-web.jpg',quality=90,subsampling=0,optimize=True)
