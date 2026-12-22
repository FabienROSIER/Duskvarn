"""Atlas original du Canot des grèves. Aucune projection de la planche."""
from pathlib import Path
import math,random
import numpy as np
from PIL import Image,ImageDraw
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
W,H=160,80
Y,X=np.mgrid[:H,:W]
# bas humide, flanc, bois intérieur, lisse, vert-de-gris, liseré, banc, sole,
# cordage/boulons, poignées patinées, trait de l’œil, pupille claire, fanion, pale pied, pale, bout
colors=[(76,50,37),(110,68,42),(160,104,57),(173,119,64),(84,109,91),(199,150,84),
        (172,117,69),(120,80,54),(191,158,105),(73,110,101),(35,60,65),(234,217,156),
        (157,68,36),(144,93,53),(168,99,51),(224,173,95),(231,220,181)]
def noise(rng,w,h):
    return (np.asarray(Image.fromarray(np.uint8(rng.uniform(0,255,(h,w)))).resize((W,H),Image.Resampling.BICUBIC)).astype(float)-127)/64
atlas=Image.new('RGB',(W*5,H*4))
for k,base in enumerate(colors):
    r=random.Random(23690+k);rng=np.random.default_rng(5500+k);course=noise(rng,5,9)
    n=6.9*course+4.4*noise(rng,4,22)+1.55*noise(rng,31,20)
    n+=np.sin(Y*.59+np.sin(X*.050+k)*1.12+course*.41)*3.2
    if k in (8,9,10,11,12):n*=.64
    pixels=np.clip(np.array(base)+n[:,:,None]*np.array([1.13,.99,.86]),0,255).astype('uint8')
    img=Image.fromarray(pixels).convert('RGBA'); overlay=Image.new('RGBA',(W,H));d=ImageDraw.Draw(overlay)
    if k in (0,1,2,3,4,5,6,7,13,14,15,16):
        for i in range(34):
            x,y=r.uniform(-20,W),r.uniform(1,H-1);length=r.uniform(12,56);height=r.uniform(.6,2.1);dy=r.uniform(-3.2,3.2)
            col=r.choice([(42,22,12,76),(59,34,21,79),(248,207,139,70),(216,167,96,79)])
            d.polygon([(x,y),(x+length*.23,y-height),(x+length*.74,y+dy-height*.61),(x+length,y+dy),(x+length*.57,y+height)],fill=col)
        if k not in (4,5,13,15):
            for x,y in [(W*.28,H*.36),(W*.73,H*.65)]:
                x+=r.randrange(-10,10);y+=r.randrange(-8,8)
                for t in (3,6,10,17):
                    d.arc((x-t*2.35,y-t*.63,x+t*2.35,y+t*.63),9,350,fill=(56,32,19,88))
        if k in (0,4,9):
            for i in range(19):
                x,y=r.uniform(0,W-6),r.uniform(0,H);l=r.uniform(5,22)
                c=(107,133,98,r.randint(34,92)) if k==0 else (97,64,42,r.randint(55,146))
                d.polygon([(x,y),(x+l*.24,y-1.6),(x+l*.81,y-1.1),(x+l,y),(x+l*.45,y+1.5)],fill=c)
        if k in (3,5,14,15):
            for i in range(14):
                x=r.uniform(0,W);y=r.choice([r.uniform(1,13),r.uniform(H-14,H-1)]);l=r.uniform(3,14)
                d.polygon([(x,y),(x+l*.35,y-1.1),(x+l,y+.35),(x+l*.24,y+1.25)],fill=(245,213,167,r.randint(67,133)))
        if k==6:
            for x,y in [(19,26),(18,58),(141,27),(142,60)]:
                d.ellipse((x-2.7,y-2.45,x+2.7,y+2.45),fill=(59,40,25,142));d.point((x-1,y-1),fill=(255,214,145,185))
    if k==8:
        for i in range(-20,W,9):
            d.line((i,0,i+28,H),fill=(74,55,33,102),width=2)
    if k==12:
        for i in range(27):
            x,y=r.uniform(0,W),r.uniform(0,H)
            d.line((x,y,x+r.uniform(4,17),y+.5),fill=(249,165,83,r.randint(41,103)),width=1)
    atlas.paste(Image.alpha_composite(img,overlay).convert('RGB'),(4*W,0) if k==16 else (k%4*W,k//4*H))
atlas.save(D/'canot-pigments.png')
atlas.save(D/'canot-web.jpg',quality=90,subsampling=0,optimize=True)
