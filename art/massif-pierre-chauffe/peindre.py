"""Atlas original de la pierre : couches de schiste et pigments ferrugineux, 256px."""
from PIL import Image,ImageDraw
from random import Random
from pathlib import Path
R=Random(1823);D=Path(__file__).parent
m=Image.new("RGB",(256,256));p=m.load()
colors=[(92,79,67),(143,120,95),(180,154,120),(217,190,151)]
for y in range(256):
 for x in range(256):
  k=(x//128)+(y//128)*2;r,g,b=colors[k]
  # restrained uneven strata and grain, no emissive pixels
  v=R.randrange(-9,10)+int(3*((x+int(y*.37))%19<3))
  p[x,y]=(max(0,r+v),max(0,g+v),max(0,b+v))
d=ImageDraw.Draw(m)
for k,(a,b) in enumerate([(0,0),(128,0),(0,128),(128,128)]):
 for i in range(16):
  x=R.randrange(a+4,a+96);y=R.randrange(b+10,b+119);L=R.randrange(4,27)
  base=colors[k];shade=R.choice([-13,-8,8,14]);d.line([(x,y),(x+L//2,y+R.randint(-2,2)),(x+L,y-2)],fill=tuple(v+shade for v in base),width=1)
m.save(D/"textures/pierre-atlas.png")
