"""Pigments du treuil du Goulet, une seule texture originale."""
from pathlib import Path
import math,random
import numpy as np
from PIL import Image,ImageDraw
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
W,H=144,128
pal=[(141,90,49),(177,115,58),(112,69,44),(199,147,78),(42,122,103),(156,115,55),(180,143,80),(91,89,60),(120,97,62),(93,70,43),(83,96,81),(142,109,66)]
Y,X=np.mgrid[:H,:W]
def n(rng,w,h):
    return (np.asarray(Image.fromarray(np.uint8(rng.uniform(0,255,(h,w)))).resize((W,H),Image.Resampling.BICUBIC)).astype(float)-127)/64
atlas=Image.new('RGB',(W*4,H*3))
for i,base in enumerate(pal):
    r=random.Random(631+i*97);rng=np.random.default_rng(1160+i)
    noise=n(rng,5,11);t=6.9*noise+4.0*n(rng,5,27)+1.85*n(rng,26,43)
    if i in (0,1,2,3,7,9,10):t+=np.sin(Y*.63+np.sin(X*.043+i)*1.3+noise*.35)*2.65
    if i==6:t+=9*np.cos((Y+X*.20)*.87)+3*np.sin(X*1.35)
    pix=np.clip(np.array(base)+t[:,:,None]*np.array([1.13,.97,.81]),0,255).astype('uint8')
    im=Image.fromarray(pix);d=ImageDraw.Draw(im,'RGBA')
    if i in (0,1,2,3,7,9,10):
        for j in range(41):
            x,y=r.uniform(-20,W),r.uniform(0,H)
            l,w,dy=r.uniform(5,54),r.uniform(.7,1.8),r.uniform(-3,3)
            c=r.choice([(255,219,155,73),(53,30,21,82),(117,68,31,96),(222,174,103,87)])
            d.polygon([(x,y),(x+l*.16,y-w*.49),(x+l*.76,y+dy-w),(x+l,y+dy),(x+l*.52,y+w)],fill=c)
    if i==8:
        for j in range(2,18):d.arc((W*.48-j*6,H*.51-j*4,W*.48+j*6,H*.51+j*4),10+j*3,367-j,fill=(56,39,30,125))
    if i in (0,2,10):
        for j in range(33):
            x,y=r.uniform(-3,25),r.uniform(0,H);l=r.uniform(1,8)
            d.polygon([(x,y),(x+l,y-2),(x+l*.9,y+1),(x,y+3)],fill=(64,85,54,r.randrange(70,170)))
    if i in (4,5,11):
        for j in range(34):
            x,y=r.uniform(0,W),r.uniform(0,H);l=r.uniform(1,6)
            d.line((x,y,x+l,y+.8),fill=r.choice([(229,197,122,128),(40,53,40,89),(162,123,71,100)]))
    atlas.paste(im,(i%4*W,i//4*H))
atlas.save(D/'stations-pigments.png');atlas.save(D/'stations-web.jpg',quality=90,subsampling=0,optimize=True)
