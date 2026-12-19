"""Pigments du Rivage, peints avec trames et touches larges. Pas de référence projetée."""
from pathlib import Path
import math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
W,H=192,192
tiles=['taille','dessus','linteau','cassure','mousse','dalle','eclat','coiffe']
paints=[(174,166,143),(177,170,149),(180,164,143),(118,111,101),(125,128,100),(156,152,132),(156,151,131),(164,158,131)]
atlas=Image.new('RGB',(W*4,H*2));y,x=np.mgrid[0:H,0:W];u=x/W;v=y/H
for i,name in enumerate(tiles):
    rng=random.Random(6510+i)
    linen=.6*np.cos(x*1.6)+.59*np.sin(y*1.6)
    wash=4.8*np.sin(u*11+v*5+np.sin(v*11))+4*np.sin(v*8-u*3)+2.5*np.sin(u*21+v*18)
    dry=3.0*np.sin(v*57+np.sin(u*19)*.36)+2.2*np.sin(v*96+u*24)
    tint=wash+dry+linen+np.array([rng.gauss(0,.52) for p in range(W*H)]).reshape(H,W)
    if name in ['taille','linteau','dalle']:
        tint+=7*np.exp(-((v-.12)*21)**2)-5*np.exp(-((v-.87)*15)**2)
    if name=='cassure':
        tint+=8*np.sin(u*17+v*9)+6*np.sin((u+v*.49)*31)*np.exp(-abs(v-.43)*2)
    im=Image.fromarray(np.uint8(np.clip(np.array(paints[i])+tint[:,:,None]*np.array([1.13,.97,.68]),0,255)))
    marks=Image.new('RGBA',(W,H));d=ImageDraw.Draw(marks,'RGBA')
    if name in ['dessus','mousse','coiffe','dalle']:
        for _ in range(5 if name=='mousse' else 3):
            cx,cy=rng.randint(13,177),rng.randint(13,177)
            for k in range(3 if name!='mousse' else 6):
                a=rng.random()*math.tau;a0=rng.uniform(3,19);px=cx+math.cos(a)*a0;py=cy+math.sin(a)*a0
                w=rng.uniform(6,23);h=rng.uniform(4,16)
                coords=[(px+math.cos(j*math.tau/8)*w*rng.uniform(.65,1),py+math.sin(j*math.tau/8)*h*rng.uniform(.72,1.08)) for j in range(8)]
                d.polygon(coords,fill=rng.choice([(106,114,71,118),(151,154,100,150),(157,155,122,142),(113,119,78,129),(126,128,89,137)]))
    for k in range(29):
        px=rng.randint(9,173);py=rng.randint(11,179)
        length=rng.choice([2,4,8,15,20])
        d.line((px,py,px+length,py+rng.choice([-2,-1,0,1,1,2])),fill=rng.choice([(52,54,46,16),(222,213,181,31),(65,63,54,17)]),width=1)
    if name in ['taille','linteau','coiffe','dessus']:
        other=Image.new('RGBA',(W,H));sd=ImageDraw.Draw(other)
        for k in range(2 if name=='dessus' else 3):
            a,b=rng.uniform(20,140),rng.uniform(30,165);l=rng.uniform(11,40)
            sd.line([(a,b),(a+l*.21,b-2),(a+l*.54,b+2.2),(a+l,b+.8)],fill=(64,61,52,43),width=1)
            sd.line([(a+4,b+2),(a+l*.63,b+4)],fill=(222,213,187,53),width=1)
        marks=Image.alpha_composite(marks,other)
    im=Image.alpha_composite(im.convert('RGBA'),marks.filter(ImageFilter.GaussianBlur(.38))).convert('RGB')
    atlas.paste(im,((i%4)*W,(i//4)*H))
atlas.save(D/'vestiges-pigments.png',optimize=True)
atlas.save(D/'vestiges-web.jpg',quality=84,optimize=True,subsampling=0)
