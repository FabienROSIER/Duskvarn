"""Pigments du foyer : craie sur ardoise, bois blond sous la croûte et cendres froides."""
from pathlib import Path
import math,random
import numpy as np
from PIL import Image,ImageDraw
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
W,H=144,96
Y,X=np.mgrid[:H,:W]
# ardoises, cassures et surfaces crayeuses, bois, bout fendu, cendres, charbon
palette=[(76,84,98),(103,106,108),(122,119,111),(106,103,97),(139,132,120),(102,111,118),
         (49,44,41),(80,64,48),(151,122,87),(55,53,52),(69,65,58),(112,104,96)]
def noise(rng,w,h):
    return (np.asarray(Image.fromarray(np.uint8(rng.uniform(0,255,(h,w)))).resize((W,H),Image.Resampling.BICUBIC)).astype(float)-127)/64
atlas=Image.new('RGB',(W*4,H*3))
for k,base in enumerate(palette):
    r=random.Random(9203+k);rng=np.random.default_rng(5500+k)
    coarse=noise(rng,5,8);cloud=noise(rng,25,30)
    coarse+=.38*noise(rng,36,19)
    var=(7.1*coarse+4.4*noise(rng,14,24)+1.55*cloud)
    pix=np.array(base,dtype=float)+var[:,:,None]*np.array([.95,1.0,1.06])
    if k in (0,1,2,3,4,5,11):
        cloudPatch=noise(rng,6,6)+.28*noise(rng,33,24)
        film=np.clip((cloudPatch-.18)*.58,0,.52)
        tone=np.array([(126,130,131),(148,145,133),(174,167,150),(155,144,126),(177,168,152),(151,145,130),
                       (0,0,0),(0,0,0),(0,0,0),(0,0,0),(0,0,0),(152,140,123)][k])
        pix=pix*(1-film[:,:,None])+tone*film[:,:,None]
    p=np.uint8(np.clip(pix,0,255))
    img=Image.fromarray(p).convert('RGBA');marks=Image.new('RGBA',(W,H));d=ImageDraw.Draw(marks)
    if k in (0,1,2,3,4,5,11):
        for i in range(22):
            x,y=r.uniform(-5,W),r.uniform(-3,H);l=r.uniform(6,25);h=r.uniform(1,4.2)
            d.polygon([(x,y),(x+l*.42,y-h),(x+l*.87,y-h*.42),(x+l,y),(x+l*.24,y+.28*h)],
                      fill=r.choice([(209,202,178,42),(184,177,157,63),(38,44,51,48),(47,51,56,58)]))
        for x,y in [(96,35),(38,75)]:
            d.line([(x-37,y+7),(x-22,y+2),(x-5,y+5),(x+8,y),(x+24,y+3),(x+29,y+2)],fill=(53,53,55,72),width=1)
    if k in (6,7,8):
        for i in range(37):
            x,y=r.uniform(-20,W),r.uniform(1,H-1);l=r.uniform(8,54);h=r.uniform(.55,1.8);dy=r.uniform(-2.2,2.2)
            c=r.choice([(38,30,27,84),(50,40,31,86),(211,180,132,69),(194,146,101,47)])
            d.polygon([(x,y),(x+l*.23,y-h),(x+l*.74,y+dy-h*.61),(x+l,y+dy),(x+l*.57,y+h)],fill=c)
        if k==8:
            for i in range(2,12):
                dx,dy=i*5.7,i*4.1
                d.arc((W*.46-dx,H*.48-dy,W*.46+dx,H*.48+dy),17+i*4,350-i,fill=(56,43,33,80),width=1)
            for x,y in [(17,24),(96,66),(85,27)]:
                d.line([(x-12,y+4),(x,y),(x+30,y-8)],fill=(49,39,30,150),width=1)
    if k in (9,10):
        for i in range(110):
            x,y=r.uniform(0,W),r.uniform(0,H);l=r.uniform(1,8)
            d.ellipse((x,y,x+l,y+l*.68),fill=r.choice([(112,106,99,51),(160,149,137,64),(31,29,28,92),(45,39,34,81)]))
    atlas.paste(Image.alpha_composite(img,marks).convert('RGB'),(k%4*W,k//4*H))
atlas.save(D/'foyer-pigments.png')
atlas.save(D/'foyer-web.jpg',quality=90,subsampling=0,optimize=True)
