#!/usr/bin/env python3
"""Atlas peint original, quatre matières de la planche, sans image externe."""
from PIL import Image,ImageDraw
import random,math
from pathlib import Path
r=random.Random(231222);out=Path(__file__).parent/'textures';out.mkdir(exist_ok=True)
im=Image.new('RGB',(512,512));px=im.load()
for y in range(512):
 for x in range(512):
  a=x%256;b=y%256;q=(x//256,y//256)
  if q==(0,0): # schiste laminated cross grain and fine frost
   v=7*math.sin(b*.18+a*.016)+4*math.sin(b*.65+a*.04)+r.uniform(-6,6);base=(69,88,96)
  elif q==(1,0): # weathered timber
   v=10*math.sin(b*.15+3*math.sin(a*.026))+4*math.sin(b*.78+2*math.sin(a*.07))+r.uniform(-4,4);base=(127,113,88)
  elif q==(0,1):
   v=4*math.sin(a*.05)*math.cos(b*.06)+r.uniform(-4,4);base=(218,232,226)
  else:
   v=5*math.sin(b*.1+a*.06)+r.uniform(-3,3);base=(201,155,79)
  px[x,y]=tuple(max(0,min(255,round(c+v))) for c in base)
d=ImageDraw.Draw(im)
for i in range(110):
 x=r.randrange(4,246);y=r.randrange(6,249);length=r.randrange(4,min(30,255-x))
 d.line([(x,y),(x+length//2,y+r.randrange(-1,2)),(x+length,y+r.randrange(-2,3))],fill=(102,121,125),width=1)
for i in range(65):
 x=r.randrange(260,480);y=r.randrange(5,251);l=r.randrange(6,min(28,512-x))
 d.line([(x,y),(x+l,y+r.randrange(-1,2))],fill=(98,86,68),width=1)
for i in range(56):
 x=r.randrange(4,249);y=r.randrange(259,509);d.ellipse((x,y,min(x+2,255),min(y+1,511)),fill=(189,210,207))
# ochre folded sign, tiny mottled pigmentation, not a direction marker
for i in range(35):
 x=r.randrange(260,508);y=r.randrange(259,509);d.line((x,y,min(x+3,511),y),fill=(170,130,69),width=1)
im.save(out/'dent-atlas.png');im.save(out/'dent-atlas.jpg',quality=89,subsampling=0)
