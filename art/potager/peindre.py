"""Pigments originaux ; aucun échantillon de la planche n'est utilisé."""
from pathlib import Path
import math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
W,H=192,128
names=['bois','chant','patine','terre','tige','lin-feuille','baie-feuille','lin-corolle','baie','granule','bois-clair','lin-coeur']
palette=[(133,83,47),(116,72,41),(62,86,76),(74,47,30),(87,108,52),(106,128,64),(92,113,47),(132,121,181),(157,52,35),(108,73,43),(154,100,60),(180,158,114)]
atlas=Image.new('RGB',(W*4,H*3))
for i,name in enumerate(names):
    rng=random.Random(5501+i);y,x=np.mgrid[0:H,0:W];u=x/W;v=y/H
    noise=np.array([rng.gauss(0,1.3) for p in range(W*H)]).reshape(H,W)
    if name.startswith('bois'):
        grain=6*np.sin((v+np.sin(u*9)*.018+np.sin(u*18+v*5)*.003)*100)+5*np.sin((v+.012*np.sin(u*11))*198)
        grain+=4*np.sin(v*33+np.sin(u*6))+.8*np.sin(u*60+v*120)
        shade=grain+11*np.maximum(0,(np.abs(v-.5)-.28)*5)-3*(1-v)
        for k in range(3):
            cx,cy=rng.uniform(.17,.8),rng.uniform(.2,.8); dis=np.sqrt(((u-cx)*.31)**2+(v-cy)**2)
            shade+=np.exp(-(dis/.068)**2)*(-18+7*np.sin(dis*500))
    elif name=='chant':
        d=np.sqrt(((u-.37)*1.5)**2+((v+.15)*.59)**2)
        shade=9*np.sin(d*88+np.sin(v*7)*.4)+14*(np.abs(v-.5)-.22)
    elif name=='patine':
        shade=6*np.sin(26*u*v+v*18+u*5)+3*np.sin(v*51+u*22)+12*np.clip((np.abs(v-.5)-.26)*4,0,1)
    elif name=='terre':
        shade=(6*np.sin(u*46+v*9+np.sin(v*15)*2)+2*np.sin(v*95+u*51)+8*np.sin(u*15+v*18+np.sin(u*26))+2*np.sin(v*179+u*133))*.69
        shade+=.6*np.cos((v+.021*np.sin(u*19))*H*3)
    elif name in ['lin-feuille','baie-feuille']:
        veins=np.exp(-np.power((v-.5)*53,2))*20
        veins+=np.maximum(0,np.cos((u-.38*np.abs(v-.5))*67))**8*7*np.exp(-np.abs(v-.5)*3)
        shade=veins+14*(.57-np.abs(v-.53))+(u-.6)*3
    elif name=='lin-corolle':
        shade=(1-u)*7-np.exp(-(u/.27)**2)*19+8*np.sin(v*24+u*9)*(.93-u)
    elif name=='baie':
        shade=13*np.exp(-(((u-.66)*5)**2+((v-.42)*5)**2))-5*np.abs(v-.58)
    else:
        shade=5*np.sin(u*39+v*18)+4*np.cos(u*11-v*13)
    pic=Image.fromarray(np.uint8(np.clip(np.array(palette[i])+((shade+noise)[:,:,None])*np.array([1.13,.91,.67]),0,255)))
    g=ImageDraw.Draw(pic,'RGBA')
    if name in ['terre','granule','patine','bois','bois-clair']:
        for k in range({'terre':1400,'granule':82,'patine':235,'bois-clair':82,'bois':115}[name]):
            a,b=rng.uniform(3,W-3),rng.uniform(3,H-3)
            l=rng.choice([.45,.75,1,1.5,2.4])
            h=max(.62,l*rng.uniform(.38,.85))
            color=rng.choice([(23,18,14,rng.randint(9,65)),(198,166,118,rng.randint(8,74))])
            if name in ['bois','bois-clair']: l*=2
            g.ellipse((a,b,a+l,b+h),fill=color)
    atlas.paste(pic,((i%4)*W,(i//4)*H))
atlas.save(D/'potager-pigments.png',optimize=True)
atlas.save(D/'potager-web.jpg',quality=84,optimize=True,subsampling=0)
