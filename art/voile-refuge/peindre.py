"""Atlas original pour la voile déposée, pas de projection de la planche."""
from pathlib import Path
from math import sin,cos,tau,hypot
from random import Random
from PIL import Image,ImageDraw

ROOT=Path(__file__).resolve().parent/'textures'
ROOT.mkdir(exist_ok=True)
W,H=512,256
im=Image.new('RGB',(W,H))
rng=Random(519077)
for y in range(H):
    for x in range(W):
        if x<384:
            u=x/383
            side=min(u,1-u)
            dist=min(side,y/130,(254-y)/190)
            base=(177,85,51) if dist<.043 else (91,145,128) if dist<.128 else (220,196,147)
            fibre=2.1*sin(x*2.7)+1.9*cos(y*2.4)
            fold=6*sin(u*tau*5+sin(y/100)*.3)+3.6*sin(u*tau*2.5-y*.008)
            salt=max(0.,sin(x*.09+y*.047)*cos(x*.021-y*.14))*(7+5*max(0,(y-155)/100))
            sheen= -.031*y
            k=fibre+fold+salt+sheen+rng.uniform(-2.2,2.2)
        else:
            strip=(x-384)//32
            base=[(132,100,69),(163,128,83),(161,137,94),(174,151,108)][strip]
            twig=8*cos(x*1.12+.55*sin(y/19))+4*sin(x*.31-y*.073)+2*cos(y*.24)
            k=twig+rng.uniform(-2,2)
        im.putpixel((x,y),tuple(round(max(0,min(255,c+k))) for c in base))
d=ImageDraw.Draw(im)
# Soleil brique, le même vocabulaire que la voile du treuil. L'usure est dans le
# pigment, il doit rester identifiable au cadrage de jeu.
cx,cy=192,158;rx,ry=43,45
pigment=(127,59,39)
d.ellipse((cx-rx,cy-ry,cx+rx,cy+ry),outline=pigment,width=10)
for i in range(8):
    a=tau*i/8;xx=cos(a);yy=sin(a)
    d.line([(cx+xx*50,cy+yy*53),(cx+xx*62,cy+yy*67)],fill=pigment,width=9)
for i in range(0,395,8):
    if i<384:d.line((i,231,min(i+4,383),232),fill=(156,122,87),width=1)
for x in (103,281):
    for y in range(11,243,10):
        d.line((x,y,x+1,y+4),fill=(154,123,88),width=1)
im.save(ROOT/'voile-atlas.png')
im.save(ROOT/'voile-web.jpg',quality=87,subsampling=0,optimize=True)
