"""Pigments originaux de la Patelle. Aucun pixel de la planche n'est réutilisé."""
from pathlib import Path
from math import sin,cos,tau,pi,sqrt
from random import Random
from PIL import Image,ImageDraw

ROOT=Path(__file__).resolve().parent/'textures'
ROOT.mkdir(exist_ok=True)
W,H=512,256
im=Image.new('RGB',(W,H))
rng=Random(170079)
for y in range(H):
    for x in range(W):
        if x<327:
            u=x/327;v=y/255
            fine=2*sin(x*1.7)+1.4*cos(y*1.33)+rng.uniform(-3.3,3.3)
            tide=sin(u*9*tau+.12*cos(v*5*pi))
            stria=max(0,(tide-.68)/.32)**1.7
            choke=.76+.24*cos(u*3*tau+v*1.4)
            rib=stria*choke*(.58+.42*sin(v*1.66+.8))
            crock=13*sin(u*4*tau+cos(v*9)) + 6*sin(u*tau*14+v*1.4) + 2.4*sin(v*47)
            k=fine+crock*.25+4*sin(v*9+u*7)
            mix=.55*rib
            if v>.79:
                mix=max(mix,(.87-v)*9.4 if v<.86 else .10)
                mix=max(.0,min(mix,.78))
            bed=(117,103,133);chalk=(195,181,173)
            base=tuple(a+(b-a)*mix for a,b in zip(bed,chalk))
            if .869<v<.888:k-=13
            if v<.28:k+=8
            if v>.88:base=(99,98,105);k-=4
            if y%29==0 and sin(u*11*tau+v)>-.15:k-=8
        elif x<420:
            # Sole vert salin, plis serrés. Sens horizontal = autour du corps.
            u=(x-327)/93;v=y/255
            base=(78,95,84)
            k=8*sin(u*8*tau+v*11)+4*sin(u*19*tau-v*8)+4*cos(y*.24)+rng.uniform(-3,3)
            if v<.43:k+=12*(1-v)
            if v>.60:k-=13*(v-.6)
        elif x<476:
            # Lèvre claire non lumineuse : nacre pâle, cœur plus vert-gris.
            u=(x-420)/56;v=y/255
            base=(185,175,145)
            k=8*sin(u*3*tau+.63*sin(v*13))+4*cos(v*28+u*7)+rng.uniform(-2.2,2.2)
            if v<.18:k+=12
            if v>.70:k-=32*(v-.7)
        else:
            u=(x-476)/36;v=y/255
            base=(211,205,185)
            k=8*cos(v*8+u*6)+2.5*sin(y*.28)+rng.uniform(-2,2)
        im.putpixel((x,y),tuple(round(max(0,min(255,c+k))) for c in base))
d=ImageDraw.Draw(im)
r=Random(773)
for i in range(62):
    x=r.uniform(12,310);y=r.uniform(11,244)
    if i%7==0:
        d.line([(x,y),(x+r.uniform(-4,6),y+5),(x+r.uniform(-2,5),y+11)],fill=(101,94,113),width=1)
    else:
        z=r.uniform(1,2.8)
        d.ellipse((x,y,x+z,y+z*.8),fill=r.choice([(170,154,158),(155,144,153),(99,89,116)]))
im.save(ROOT/'patelle-atlas.png')
im.save(ROOT/'patelle-web.jpg',quality=79,subsampling=2,optimize=True)
