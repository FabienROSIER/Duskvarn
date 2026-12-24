"""Nouvel atlas : 512×256, moitié basse reprend bit-pour-bit les pigments .127.
Haut : silex blond/chalk et jade/ivoire en facettes peintes, pigments sans métal.
"""
from pathlib import Path
from PIL import Image
import math,random
D=Path(__file__).parent;R=D.parents[1]
old=Image.open(R/'art/renforts-revision/heros-pigments.png').convert('RGB')
assert old.size==(512,128)
out=Image.new('RGB',(512,256));out.paste(old,(0,128))
palette=[(205,169,100),(244,228,179),(177,127,61),(228,198,126),(52,123,121),(112,184,177),(225,239,221),(42,86,84)]
# Broad distinct pigment facettes at 40px; sparse hand-painted marks avoid
# high-entropy noise (invisible at this distance), preserve mobile budget.
from PIL import ImageDraw
rng=random.Random(241265)
draw=ImageDraw.Draw(out)
for t,c in enumerate(palette):
 x0=t*64;draw.rectangle((x0,0,x0+63,127),fill=c)
 def sh(k):return tuple(max(0,min(255,v+k)) for v in c)
 for k in range(7):
  y=11+k*17+rng.randint(-3,3);x=x0+rng.randint(2,21)
  draw.line([(x,y),(x+12,y+1),(min(x0+62,x+33),y-2)],fill=sh(-5 if k%2 else 6),width=1)
 for k in range(5):
  x=x0+rng.randint(4,53);y=rng.randint(5,112)
  draw.polygon([(x,y),(x+5,y-3),(x+8,y+2),(x+3,y+4)],fill=sh(4 if k%2 else -4))
out.save(D/'heros-lisibilite-pigments.png',optimize=True)
assert out.crop((0,128,512,256)).tobytes()==old.tobytes()
