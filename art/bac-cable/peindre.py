"""Pigments du bac du Goulet Noir, sans décalquer la planche."""
from pathlib import Path
import math,random
import numpy as np
from PIL import Image,ImageDraw
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
W,H=144,88
Y,X=np.mgrid[:H,:W]
# madriers hauts, bois d'ombre, chanfreins, fond, bout, acier jaspé, vieux bronze, roche ardoise et faces rompues
palette=[(154,108,66),(112,75,47),(170,121,73),(132,89,54),(156,113,74),(122,120,86),
         (155,124,73),(83,96,106),(105,119,124),(72,85,96),(92,104,113),(137,119,76)]
def noise(rng,w,h):
    return (np.asarray(Image.fromarray(np.uint8(rng.uniform(0,255,(h,w)))).resize((W,H),Image.Resampling.BICUBIC)).astype(float)-127)/64
atlas=Image.new('RGB',(W*4,H*3))
for k,base in enumerate(palette):
    r=random.Random(74019+k);rng=np.random.default_rng(5500+k)
    coarse=noise(rng,5,8);cloud=noise(rng,23,30)
    var=(7.1*coarse+4.4*noise(rng,5,25)+1.55*cloud)
    if k<5:var+=np.sin(Y*.70+np.sin(X*.050+k)*1.12+coarse*.41)*3.2
    if 7<=k<=10:var=7.0*noise(rng,8,9)+2.35*cloud
    p=np.uint8(np.clip(np.array(base)+var[:,:,None]*np.array([1.13,.99,.86]),0,255))
    img=Image.fromarray(p).convert('RGBA');marks=Image.new('RGBA',(W,H));d=ImageDraw.Draw(marks)
    if k<5:
        for i in range(35):
            x,y=r.uniform(-20,W),r.uniform(1,H-1);l=r.uniform(12,48);h=r.uniform(.65,1.9);dy=r.uniform(-3.2,3.2)
            c=r.choice([(42,22,12,76),(59,34,21,79),(248,207,139,70),(216,167,96,79)])
            d.polygon([(x,y),(x+l*.23,y-h),(x+l*.74,y+dy-h*.61),(x+l,y+dy),(x+l*.57,y+h)],fill=c)
        for x,y in [(W*.28,H*.36),(W*.73,H*.65)]:
            x+=r.randrange(-10,10);y+=r.randrange(-8,8)
            for t in (3,6,10,17):
                d.arc((x-t*2.35,y-t*.63,x+t*2.35,y+t*.63),9,350,fill=(56,32,19,88))
        if k in (0,2):
            for x in (11,132):
                for y in (28,55):
                    d.ellipse((x-2.7,y-2.55,x+2.7,y+2.55),fill=(59,45,33,145))
                    d.point((x-1,y-1),fill=(255,214,145,185))
    if k in (5,6,11):
        for i in range(30):
            x,y=r.uniform(0,W),r.uniform(0,H)
            d.line((x,y,x+r.uniform(4,17),y+.5),fill=(63,90,69,r.randint(41,103)),width=2)
    if 7<=k<=10:
        for i in range(19):
            x,y=r.uniform(0,W),r.uniform(0,H);l=r.uniform(5,31)
            d.line((x,y,x+.72*l,y-.27*l,x+l,y-.23*l),fill=(179,186,173,r.randint(21,62)),width=1)
    atlas.paste(Image.alpha_composite(img,marks).convert('RGB'),(k%4*W,k//4*H))
atlas.save(D/'bac-pigments.png')
atlas.save(D/'bac-web.jpg',quality=90,subsampling=0,optimize=True)
