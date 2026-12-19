"""Pigments du Goulet Noir, création originale et déterministe."""
from pathlib import Path
import math,random
import numpy as np
from PIL import Image,ImageDraw
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
W,H=144,128
palette=[(160,105,56),(125,81,48),(179,123,72),(119,77,46),(144,94,59),(147,93,57),(124,94,58),(141,100,64)]
Y,X=np.mgrid[:H,:W]
def n(rng,w,h):
    return (np.asarray(Image.fromarray(np.uint8(rng.uniform(0,255,(h,w)))).resize((W,H),Image.Resampling.BICUBIC)).astype(float)-127)/64
atlas=Image.new('RGB',(W*4,H*2))
for k,base in enumerate(palette):
    r=random.Random(631+k);rng=np.random.default_rng(1160+k)
    coarse=n(rng,5,11);t=6.9*coarse+4.0*n(rng,5,27)+1.85*n(rng,26,43)
    t+=np.sin(Y*.63+np.sin(X*.043+k)*1.3+coarse*.35)*2.65
    pix=np.clip(np.array(base)+t[:,:,None]*np.array([1.13,.97,.81]),0,255).astype('uint8')
    im=Image.fromarray(pix);d=ImageDraw.Draw(im,'RGBA')
    if k==6:
        for i in range(2,18):d.arc((W*.48-i*6,H*.51-i*4,W*.48+i*6,H*.51+i*4),10+i*3,367-i,fill=(56,39,30,125))
    else:
        for i in range(38):
            x,y=r.uniform(-20,W),r.uniform(0,H)
            l,w,dy=r.uniform(5,54),r.uniform(.7,1.8),r.uniform(-3,3)
            c=r.choice([(255,219,155,73),(53,30,21,82),(117,68,31,96),(222,174,103,87)])
            d.polygon([(x,y),(x+l*.16,y-w*.49),(x+l*.76,y+dy-w),(x+l,y+dy),(x+l*.52,y+w)],fill=c)
        for i in range(2):
            x,y=r.randint(33,W-35),r.randint(26,H-23)
            for s in (5,8,11):d.arc((x-s*2,y-s*.57,x+s*2,y+s*.57),10,355,fill=(70,47,38,77))
    if k in (0,1,2):
        for x in (20,124):
            for y in (28,101):
                d.ellipse((x-3,y-3,x+3,y+3),fill=(56,39,23,200))
                d.ellipse((x-2,y-2,x+1,y+1),fill=(190,139,62,220));d.point((x-1,y-1),fill=(232,191,102,255))
        if k==1:
            for i in range(12):
                x,y=r.choice([r.uniform(2,11),r.uniform(W-18,W-6)]),r.uniform(15,H-15);l=r.uniform(1,6)
                d.polygon([(x,y),(x+l,y-2),(x+l*1.6,y+1),(x+l*.12,y+2)],fill=(62,79,47,r.randrange(66,148)))
    if k==5:
        for i in range(32):
            x,y=r.uniform(-1,34),r.uniform(1,H-1);l=r.uniform(.2,8)
            d.polygon([(x,y),(x+l,y-2),(x+l*.8,y+1),(x,y+2)],fill=(59,72,48,r.randrange(60,200)))
    atlas.paste(im,(k%4*W,k//4*H))
atlas.save(D/'ponton-pigments.png');atlas.save(D/'ponton-web.jpg',quality=89,subsampling=0,optimize=True)
