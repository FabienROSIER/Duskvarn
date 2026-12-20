"""Atlas original 256 × 128 : toile lavée, ourlet de lin et revers."""
from pathlib import Path
from math import sin, pi
from random import Random
from PIL import Image

D=Path(__file__).resolve().parent/'textures'
D.mkdir(exist_ok=True)
W,H=256,128
im=Image.new('RGB',(W,H))
rng=Random(17075)
for y in range(H):
    for x in range(W):
        u=x/W
        outer=x<224
        linen=outer and 95<=y<121
        seam=linen and (y in (98,115) and ((x+2*y)%13)<7)
        if linen:
            base=(232,222,184) if seam else (216,203,162)
        elif outer:
            base=(111,152,146)
        else:
            base=(50,78,79)
        weave=2.3*((x%2)*2-1)+1.4*((y%3)-1)+1.1*sin((x+y)*pi/7)
        bend=0 if linen else 5*sin(u*7*pi+.3*sin(y/16))+4*sin(u*3*pi)-.08*y
        wear=(11 if abs(sin(x*.07+y*.04))<.055 else 0)*min(1,y/62)
        noise=weave+bend+wear+rng.uniform(-3.2,3.2)
        im.putpixel((x,y),tuple(round(max(0,min(255,c+noise))) for c in base))
im.save(D/'cape-atlas.png')
im.save(D/'cape-web.jpg',quality=86,subsampling=0,optimize=True)
