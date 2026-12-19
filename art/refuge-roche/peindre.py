"""Pigments du refuge du Rivage : mousse organique, grains et fissures de roche."""
from pathlib import Path
import math,random
import numpy as np
from PIL import Image,ImageDraw
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
W=H=256;Y,X=np.mgrid[:H,:W];xf=X/W;yf=Y/H
pal=[(134,127,99),(111,104,86),(104,106,91),(88,93,85),(129,123,98),(106,104,88)]
patches=[
  [( .20,.23,.245,.19,1.15),(.38,.31,.19,.12,.87),(.58,.42,.18,.11,.73),(.77,.55,.13,.12,.81),(.87,.75,.19,.13,1.01),(.17,.70,.13,.17,.89),(.31,.82,.16,.13,.65)],
  [(.14,.02,.22,.21,.76),(.47,.04,.16,.19,.72),(.85,.05,.22,.19,.80)],
  [(.14,.18,.35,.21,.96),(.43,.39,.23,.22,.84),(.89,.71,.16,.26,.88)],
  [(.14,.91,.35,.29,.88),(.53,.90,.28,.15,.78),(.76,.87,.34,.19,1.02)],
  [(.08,.10,.26,.19,.88),(.66,.27,.12,.15,.78),(.91,.81,.20,.27,.88)],
  [(.18,.75,.33,.20,.92),(.42,.82,.30,.15,.82),(.91,.73,.19,.32,1.)],
]
def noise(rng,w,h):
    return (np.asarray(Image.fromarray(np.uint8(rng.uniform(0,255,(h,w)))).resize((W,H),Image.Resampling.BICUBIC)).astype(float)-127)/64
atlas=Image.new('RGB',(W*3,H*2))
for k,base in enumerate(pal):
    r=random.Random(8221+k*12);rn=np.random.default_rng(1160+k*19)
    low=noise(rn,8,7);med=noise(rn,19,17);fine=noise(rn,42,38)
    field=np.full((H,W),-2.)
    for x,y,wx,wy,g in patches[k]:
        f=g-((xf-x)/wx)**2-((yf-y)/wy)**2
        field=np.maximum(field,f)
    edge=field+.34*low+.23*med+.15*fine
    moss=np.clip((edge+.03)*3.9,0,1.0)*.94
    stone=np.clip(np.array(base)+(6.6*low+3.1*med+1.7*fine)[:,:,None]*np.array([1.13,.97,.81]),0,255)
    shadow=np.clip(-edge*.7,0,1)
    stone=(stone*(1-.055*(1-shadow[:,:,None])))
    green=np.clip(np.array((91,104,46))+(9.5*low+5.4*med+4.4*fine)[:,:,None]*np.array([.88,1.17,.54]),0,255)
    if k==1:green-=np.array([7,6,2])
    pix=(stone*(1-moss[:,:,None])+green*moss[:,:,None]).astype('uint8')
    im=Image.fromarray(pix);d=ImageDraw.Draw(im,'RGBA')
    # Long shallow strata and short branching fissures, not outline graphics.
    for i in range(24):
        x,y=r.uniform(-20,W),r.uniform(0,H)
        l,w,dy=r.uniform(5,42),r.uniform(.6,2.4),r.uniform(-7,7)
        c=r.choice([(218,202,161,65),(65,59,48,70),(99,95,71,82),(189,178,132,65)])
        d.polygon([(x,y),(x+l*.16,y-w*.49),(x+l*.76,y+dy-w),(x+l,y+dy),(x+l*.52,y+w)],fill=c)
    for i in range(11 if k==0 else 7):
        x,y=r.uniform(-18,W),r.uniform(10,H-5)
        points=[(x,y)]
        dx,dy=r.uniform(10,25),r.uniform(-5,5)
        for j in range(2+r.randrange(3)):
            x+=dx*r.uniform(.65,1.1);y+=dy*r.uniform(.55,1.1)+r.uniform(-4,4);points.append((x,y))
        d.line(points,fill=(53,51,43,114 if k==0 else 90),width=2 if k==0 and i in (0,2,7) else 1)
        d.line([(x,y+1) for x,y in points],fill=(199,182,146,68),width=1)
    for i in range(80):
        x,y=r.randrange(W),r.randrange(H)
        if edge[y,x]>.13 and r.random()<.30:
            d.line((x,y,x+r.randint(1,3),y+1),fill=r.choice([(196,167,73,170),(99,128,56,164),(140,146,73,173)]))
    atlas.paste(im,(k%3*W,k//3*H))
atlas.save(D/'refuge-pigments.png');atlas.save(D/'refuge-web.jpg',quality=90,subsampling=0,optimize=True)
