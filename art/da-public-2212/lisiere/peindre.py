"""Pigments originaux d'après la planche, texture créée localement; aucun pixel de référence projeté."""
from PIL import Image,ImageDraw
from pathlib import Path
import math,random
out=Path(__file__).parent
random.seed(2212)
pal=[(50,41,29),(76,56,37),(110,81,48),(94,113,65),(120,84,43),(152,94,32),(211,141,37),(228,185,75)]
im=Image.new('RGB',(512,256));pixels=im.load()
for i,c in enumerate(pal):
 ox=(i%4)*128;oy=(1-i//4)*128
 for y in range(128):
  for x in range(128):
   if i in (0,1,2,4):k=.055*math.sin(x*.31+1.5*math.sin(y*.055))+.026*math.cos(x*.89+y*.08)
   elif i==3:k=.07*math.sin(x*.08)*math.cos(y*.11)+.04*math.sin(x*.23+y*.16)
   else:k=.052*math.sin(y*.15+math.cos(x*.13))+.014*math.cos(x*.31)
   k+=random.uniform(-.027,.027)
   pixels[ox+x,oy+y]=tuple(max(0,min(255,round(v*(1+k)))) for v in c)
 draw=ImageDraw.Draw(im)
 if i in (1,2,4):
  for x in [22,58,98]:
   draw.line([(ox+x+int(math.sin(y*.045)*3),oy+y) for y in range(5,123)], fill=tuple(round(v*.90) for v in c),width=1)
 if i==3:
  for j in range(12):
   x=ox+random.randrange(10,113);y=oy+random.randrange(10,113);draw.ellipse((x,y,x+2,y+2),fill=(118,139,83))
im.save(out/'lisiere-pigments.png');im.save(out/'lisiere-web.jpg',quality=84,subsampling=0)
