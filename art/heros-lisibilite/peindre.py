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
rng=random.Random(241265);p=out.load()
for y in range(128):
 for x in range(512):
  t=x//64;u=x%64/64;v=y/128
  grain=math.sin(u*24+v*8)+.45*math.sin(u*59-v*21)+.30*math.cos(u*87+v*67)
  patch=max(0,math.sin(u*13+v*19)+math.cos(u*31-v*23)-1.25)*6
  shade=grain*4+patch+rng.uniform(-2.7,2.7)
  p[x,y]=tuple(max(0,min(255,round(c+shade))) for c in palette[t])
out.save(D/'heros-lisibilite-pigments.png',optimize=True)
assert out.crop((0,128,512,256)).tobytes()==old.tobytes()
