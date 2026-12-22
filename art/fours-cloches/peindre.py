"""Pigments originaux des Fours, une seule planche peinte et patinée."""
from pathlib import Path
import math, random
import numpy as np
from PIL import Image,ImageDraw
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
W,H=128,96
# 0-3 vieux basalte, cendre, calcaire, noir du foyer ; 4-7 bois, bois brûlé, fer roux, fer gris;
# 8-11 fer noir, rougeoiement du fer préparé, couverture toile, roseau ; 12-15 caillebotis, arête, ronce, fer clair.
pal=[(73,67,61),(107,99,86),(147,134,104),(37,31,29),(138,91,53),(79,57,38),(137,76,45),(104,110,101),
     (63,70,72),(223,104,39),(186,156,98),(164,117,64),(153,106,65),(189,171,126),(105,111,72),(166,164,147)]
Y,X=np.mgrid[:H,:W]
def noise(rng,w,h):
    return (np.asarray(Image.fromarray(np.uint8(rng.uniform(0,255,(h,w)))).resize((W,H),Image.Resampling.BICUBIC)).astype(float)-127)/64
atlas=Image.new('RGB',(W*4,H*4))
for i,base in enumerate(pal):
    r=random.Random(85571+i*127);rng=np.random.default_rng(7633+i);n=4.8*noise(rng,5,8)+3.7*noise(rng,10,23)+1.4*noise(rng,29,39)
    if i in (4,5,12):n+=3.8*np.sin(Y*.57+np.sin(X*.06)*1.5)
    if i==10:n+=2*np.sin(X*1.65)+1.5*np.cos(Y*1.75)
    if i in (0,1,2,3,13):n+=2.8*noise(rng,12,10)
    if i==9:n+=11*np.sin(X*.13+np.cos(Y*.15))
    im=Image.fromarray(np.uint8(np.clip(np.array(base)+n[:,:,None]*[1.2,.97,.8],0,255)))
    d=ImageDraw.Draw(im,'RGBA')
    if i in (4,5,12,10,11):
        for j in range(37):
            x,y=r.uniform(-20,W),r.uniform(0,H);l=r.uniform(9,43);dy=r.uniform(-2.2,2.2)
            d.line((x,y,x+l*.4,y-.6,x+l,y+dy),fill=r.choice([(48,30,18,85),(246,205,149,68)]),width=1)
    if i in (0,1,2,3,13):
        for j in range(24):
            x,y=r.uniform(0,W),r.uniform(0,H);w=r.uniform(1,8)
            d.polygon([(x,y),(x+w,y-2),(x+w*.35,y+w*.5)],fill=r.choice([(28,25,24,65),(220,197,158,54)]))
    if i in (6,7,8,15):
        for j in range(45):
            x,y=r.uniform(0,W),r.uniform(0,H);w=r.uniform(1,5)
            d.line((x,y,x+w,y+r.uniform(-1,1)),fill=r.choice([(213,186,149,105),(34,35,31,83),(143,76,41,95)]))
    if i==9:
        for j in range(21):
            x,y=r.uniform(0,W),r.uniform(0,H);d.line((x,y,x+r.uniform(2,9),y+.5),fill=(255,183,63,101))
    atlas.paste(im,(i%4*W,i//4*H))
atlas.save(D/'fours-pigments.png')
atlas.save(D/'fours-web.jpg',quality=90,subsampling=0,optimize=True)
