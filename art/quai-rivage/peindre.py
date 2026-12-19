"""Pigments du quai d'échouage, peints pour Duskvarn : bois miel, sel, fûts et épave."""
from pathlib import Path
import math,random
import numpy as np
from PIL import Image,ImageDraw
D=Path(__file__).parent/'textures'
D.mkdir(exist_ok=True)
W,H=192,96
Y,X=np.mgrid[:H,:W]
palette=[(153,101,60),(175,122,73),(141,94,58),(160,111,72),
         (114,75,47),(137,95,60),(121,90,54),(179,134,82),
         (88,69,50),(141,105,66),(108,78,50),(81,69,52)]
def noise(rng,w,h):
    a=Image.fromarray(np.uint8(rng.uniform(0,255,(h,w)))).resize((W,H),Image.Resampling.BICUBIC)
    return (np.asarray(a).astype(float)-127)/64
atlas=Image.new('RGB',(W*4,H*3))
for k,base in enumerate(palette):
    r=random.Random(8261+k);rng=np.random.default_rng(945+k)
    coarse=noise(rng,5,9);fine=noise(rng,23,35)
    start=(Y*.66+np.sin(X*.030+k)*.65+coarse*.52)
    var=8*coarse+4.3*noise(rng,5,32)+2.25*fine+3.45*np.sin(start)+1.85*np.sin(start*2.7)
    rgb=np.array(base)[None,None,:]+var[:,:,None]*np.array([1.27,1.04,.82])
    if k==6:
        t=np.clip((.31-X/W)*2.12,0,.64)
        rgb=rgb*(1-t[:,:,None])+np.array([77,82,52])*t[:,:,None]
    base_img=Image.fromarray(np.uint8(np.clip(rgb,0,255)))
    paint=Image.new('RGBA',(W,H));d=ImageDraw.Draw(paint)
    if k in (5,7,9):
        x,y=(W*.52,H*.48)
        for i in range(2,17):
            q=4.7*i;h=2.18*i
            d.arc((x-q,y-h,x+q,y+h),i*2,359-i,fill=(73,42,26,r.randint(72,113)),width=(1 if i%4 else 2))
        for a,l in [(.15,.55),(1.6,.41),(3.36,.68),(4.33,.26),(5.5,.4)]:
            dx,dy=math.cos(a)*W*.58,math.sin(a)*H*.63
            d.polygon([(x+dx*l,y+dy*l),(x+dx,y+dy),(x+dx+2.7,y+dy+1.5)],fill=(62,36,23,136))
    else:
        for i in range(45):
            x,y=r.uniform(-20,W),r.uniform(2,H-2)
            l,w,curve=r.uniform(6,69),r.uniform(.7,1.8),r.uniform(-3.9,3.9)
            col=r.choice([(231,185,120,67),(66,41,26,88),(85,55,33,81),(239,207,147,72)])
            d.polygon([(x,y),(x+l*.18,y-w*.62),(x+l*.68,y+curve-w),(x+l,y+curve),(x+l*.47,y+w)],fill=col)
        for i in range(2):
            x,y=r.randint(30,162),r.randint(22,76)
            for s in (5,9,14,22):d.arc((x-s*2,y-s*.61,x+s*2,y+s*.61),8,353,fill=(69,43,29,100))
        if k<4:
            for i in range(21):
                x=r.choice([r.uniform(3,27),r.uniform(W-29,W-3)])
                y=r.uniform(9,H-8);l=r.uniform(2,13)
                d.polygon([(x,y-1),(x+l,y-2.1),(x+l*1.3,y-.3),(x+l*.26,y+1.6)],fill=(228,198,147,r.randrange(73,154)))
            for x in (21,172):
                for y in (22,73):
                    xx=x+r.uniform(-4,4);yy=y+r.uniform(-4,4)
                    d.ellipse((xx-2.5,yy-2.3,xx+2.5,yy+2.3),fill=(59,47,37,206))
                    d.point((xx-1,yy-1),fill=(217,193,142,230))
        if k in (6,8,11):
            for i in range(26):
                x,y=r.uniform(0,74),r.uniform(3,H-3);l=r.uniform(4,17)
                d.ellipse((x,y,x+l,y+1.8),fill=(62,74,45,r.randrange(48,127)))
    atlas.paste(Image.alpha_composite(base_img.convert('RGBA'),paint).convert('RGB'),(k%4*W,k//4*H))
atlas.save(D/'quai-pigments.png')
atlas.save(D/'quai-web.jpg',quality=89,subsampling=0,optimize=True)
