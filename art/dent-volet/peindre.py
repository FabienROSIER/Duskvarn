"""Original revision atlas, after board b29e4df2; high contrast natural pigments only."""
from PIL import Image,ImageDraw
from pathlib import Path
import random,math
out=Path(__file__).parent/'textures';out.mkdir(exist_ok=True);r=random.Random(231223)
im=Image.new('RGB',(512,256));px=im.load()
for y in range(256):
 for x in range(512):
  k=x//128;xx=x%128
  if k==0: # woven worn ochre canvas
   base=(238,218,168);v=5*math.sin(xx*math.pi*.5)+5*math.cos(y*math.pi*.5)+7*math.sin(xx*.07+y*.016)+r.uniform(-4,4)
  elif k==1:
   base=(139,124,99);v=9*math.sin(y*.19+3*math.sin(xx*.025))+3*math.sin(y*.8)+r.uniform(-3,3)
  elif k==2:
   base=(73,92,97);v=6*math.sin(y*.2+xx*.03)+3*math.sin(y*.88)+r.uniform(-4,4)
  else:
   base=(231,222,186);v=5*math.sin(y*.35+xx*.062)+r.uniform(-4,4)
  px[x,y]=tuple(max(0,min(255,round(c+v))) for c in base)
d=ImageDraw.Draw(im)
for i in range(90):
 x=r.randrange(4,116);y=r.randrange(5,249);d.line((x,y,x+r.randrange(1,9),y+r.randrange(-1,2)),fill=(211,190,143),width=1)
d.rectangle((3,68,124,93),fill=(134,98,48))
d.rectangle((3,94,124,106),fill=(246,234,196))
# Fold UV repeats this reserved stripe through compressed pleat faces.
for yy in range(192,250):
    for xx in range(3,125):
        c=(115,86,52) if (yy-192)%14 < 4 else (235,216,167)
        px[xx,yy]=tuple(max(0,min(255,a+round(r.uniform(-5,5)))) for a in c)
for i in range(35):
 x=r.randrange(132,244);y=r.randrange(5,250);d.line((x,y,x+r.randrange(2,10),y),fill=(111,96,76),width=1)
im.save(out/'volet-atlas.png');im.save(out/'volet-atlas.jpg',quality=90,subsampling=0)
