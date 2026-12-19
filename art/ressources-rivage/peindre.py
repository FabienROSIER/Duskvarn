"""Trames originales de l’écorce, des fibres et du schiste. Aucune image de référence n’est projetée."""
from pathlib import Path
import math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
W,H=192,192
tiles=['ecorce','coupe','schiste','cassure','lichen','tige','epi','feuille']
pal=[(136,91,52),(194,146,83),(107,123,136),(171,176,168),(136,143,102),(142,122,61),(232,213,160),(114,131,64)]
a=Image.new('RGB',(W*4,H*2));y,x=np.mgrid[0:H,0:W];u=x/W;v=y/H
for i,name in enumerate(tiles):
    rng=random.Random(582+i)
    noise=np.array([rng.gauss(0,.71) for _ in range(W*H)]).reshape(H,W)
    if name=='ecorce':
        d=v+.010*np.sin(u*19)+.020*np.sin(u*8+v*5)
        shade=8*np.sin(d*84)+3.6*np.sin(d*172.5+u*.16)+5*np.sin(d*27)
        for cx,cy in [(0.29,.34),(.74,.59),(.57,.84)]:
            p=np.sqrt(((u-cx)*.41)**2+(v-cy)**2)
            shade+=np.exp(-(p/.081)**2)*(8*np.sin(p*315)-12)
        shade+=12*np.exp(-((v-.43)*2.6)**2)
    elif name=='coupe':
        p=np.sqrt(((u-.45)*.93)**2+((v-.51)*1.02)**2)+.012*np.sin((u+v)*18)
        shade=9*np.sin(p*73)+3.7*np.sin(p*145)-12*p
    elif name in ['schiste','cassure','lichen']:
        shade=5*np.sin((u+v)*13+np.sin(v*8))+4*np.sin(v*47+u*5)+1.9*np.sin(v*121+u*27)
        if name=='cassure':shade+=7*np.exp(-((v-.60)*9)**2)-5*np.exp(-((v-.18)*14)**2)
        elif name=='lichen':shade+=8*np.cos(u*11+np.sin(v*18))*np.sin(v*13)
    elif name=='epi':
        shade=15*np.exp(-((v-.72)*2.8)**2)-26*np.exp(-((v-.03)*3.3)**2)
        for j in range(7):
            phase=(j%2)*.48;scale=np.sin(u*math.pi*19.0+phase)
            shade+=(6.5*scale + 2.8*np.sin(u*math.pi*36))*np.exp(-((v-.12-j*.122)*49)**2)
    else:
        d=abs(v-.48)
        shade=17*np.exp(-((d)*18)**2)+3.5*np.sin((u-.35*d)*58)+7.1*np.sin((d+.011*np.sin(u*4))*147)
    pic=Image.fromarray(np.uint8(np.clip(np.array(pal[i])+((shade+noise)[:,:,None])*np.array([1.13,.97,.72]),0,255)))
    marks=Image.new('RGBA',(W,H));brush=ImageDraw.Draw(marks,'RGBA')
    if name in ['schiste','lichen','cassure']:
        for _ in range(20 if name=='lichen' else 6):
            cx,cy=rng.randrange(9,W-9),rng.randrange(10,H-10)
            w,h=rng.uniform(3,18),rng.uniform(2,13)
            poly=[(cx+math.cos(j*math.tau/7)*w*rng.uniform(.65,1),cy+math.sin(j*math.tau/7)*h*rng.uniform(.72,1.08)) for j in range(7)]
            brush.polygon(poly,fill=rng.choice([(130,145,85,98),(176,171,103,116),(151,154,113,117),(103,118,76,108),(113,115,91,74)]))
        for _ in range(11):
            a0,b0=rng.randrange(7,155),rng.randrange(10,180);s=rng.randrange(9,30)
            brush.line([(a0,b0),(a0+s*.33,b0-2),(a0+s*.7,b0+1),(a0+s,b0+1)],fill=(36,41,43,61),width=1)
    if name in ['ecorce','coupe','tige','feuille']:
        for j in range(45):
            q0,q1=rng.randrange(5,163),rng.randrange(8,184)
            brush.line((q0,q1,q0+rng.randrange(2,30),q1+rng.choice((-1,0,0,1))),fill=(236,199,119,rng.randrange(18,64)),width=1)
    a.paste(Image.alpha_composite(pic.convert('RGBA'),marks.filter(ImageFilter.GaussianBlur(.34))).convert('RGB'),((i%4)*W,(i//4)*H))
a.save(D/'ressources-pigments.png',optimize=True)
a.save(D/'ressources-web.jpg',quality=84,optimize=True,subsampling=0)
