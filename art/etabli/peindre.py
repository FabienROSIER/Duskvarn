"""Pigments du bois, du lin et du schiste. Création originale, sans image externe."""
from pathlib import Path
import math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
OUT=Path(__file__).parent/'textures';OUT.mkdir(exist_ok=True)
W,H=192,128
NOMS=['plateau','pied','boisclair','patine','fil','filbout','bout','fer','silex','manche','noeud','clou']
PAL=[(164,104,57),(113,75,47),(193,138,84),(66,101,93),(187,143,86),(196,151,88),(143,94,58),(71,76,71),(85,93,92),(137,91,49),(177,134,86),(99,108,103)]
def grille():
    tiles={}
    for i,nom in enumerate(NOMS):
        rgb=np.array(PAL[i]);rng=random.Random(31023+i)
        y,x=np.mgrid[0:H,0:W];xf=x/W;yf=y/H
        # Long brush marks rather than per-pixel amplified noise.
        def cloud(sx,sy):
            a=np.asarray(Image.fromarray(np.uint8(np.random.default_rng(i+sx+10*sy).uniform(60,200,(sy,sx)))).resize((W,H),Image.Resampling.BICUBIC)).astype(float)
            return (a-a.mean())/76.
        amp=1 if i not in (7,8,11) else .34
        tone=9.7*cloud(5,9)+2.9*cloud(18,33)+np.sin(y*.75 + np.cos(x*.033)*.8)*1.9*amp
        pix=rgb[None,None,:]+tone[:,:,None]*np.array([1.13,.97,.72])[None,None,:]
        tile=Image.fromarray(np.uint8(np.clip(pix,0,255))); d=ImageDraw.Draw(tile,'RGBA')
        if nom in ('plateau','pied','boisclair','patine','manche'):
            n=24 if nom!='patine' else 17
            for _ in range(n):
                xx=rng.uniform(-25,W);yy=rng.uniform(0,H);l=rng.uniform(14,79);b=rng.uniform(.8,2.7);sgn=rng.choice([-1,1]);tw=rng.uniform(-4,4)
                c=(252,194,127,rng.randrange(37,76)) if sgn==1 else (57,36,32,rng.randrange(33,76))
                d.polygon([(xx,yy),(xx+l*.37,yy-b),(xx+l*.78,yy+tw),(xx+l,yy+tw),(xx+l*.38,yy+b*.4)],fill=c)
            for _ in range(3):
                xx=rng.randrange(12,167);yy=rng.randrange(9,115)
                for j in (3,2,1):d.arc((xx-12*j,yy-2.0*j,xx+9*j,yy+j*2.7),15,305,fill=(73,45,34,65),width=1)
                d.ellipse((xx-4,yy-1,xx+5,yy+1),fill=(49,36,29,100))
            if nom=='patine':
                for _ in range(51):
                    xx=rng.randrange(W);yy=rng.choice([rng.randrange(0,19),rng.randrange(H-19,H),rng.randrange(0,H)])
                    l=rng.uniform(3,27);b=rng.uniform(1,4)
                    d.polygon([(xx,yy),(xx+l*.4,yy-b),(xx+l,yy-1),(xx+l*.55,yy+b),(xx+l*.1,yy+b*.4)],fill=(152,102,61,rng.randrange(145,245)))
        elif nom in ('fil','noeud'):
            for yy in range(-4,H+5,7):
                d.line([(x,yy+1.6*math.sin(x*.087)) for x in range(W)],fill=(79,51,32,115),width=2)
                for xx in range(-6,W+4,7):
                    y0=yy+1.6*math.sin(xx*.087)
                    d.line((xx,y0+1,xx+5,y0+5),fill=(241,196,115,157),width=2)
        elif nom in ('filbout','bout'):
            cx,cy=W*.50,H*.5
            for n in range(1,13):
                a=[]
                for u in range(121):
                    t=u*math.tau/120;r=(n*.051+(.015*math.sin(t*4+.29*n)+.008*math.cos(t*7)))
                    a.append((cx+W*r*math.cos(t),cy+H*r*math.sin(t)))
                d.line(a,fill=(90,55,33,124),width=2)
                if i==5:d.line([(a,b+1.4) for a,b in a],fill=(250,206,132,165),width=1)
            if i==6:
                d.line((8,71,41,68,71,61),fill=(69,43,29,155),width=2)
        else:
            for j in range(35):
                xx=rng.randrange(W);yy=rng.randrange(H)
                d.polygon([(xx,yy),(xx+rng.randint(3,17),yy-rng.randint(0,8)),(xx+rng.randint(8,21),yy+rng.randint(1,7))],fill=(170,181,165,rng.randrange(17,45)))
        tiles[nom]=tile
    return tiles
if __name__=='__main__':
    atlas=Image.new('RGB',(W*4,H*3))
    for i,(name,im) in enumerate(grille().items()):atlas.paste(im,((i%4)*W,(i//4)*H))
    atlas.save(OUT/'etabli-pigments.png',optimize=True)
    atlas.save(OUT/'etabli-web.jpg',quality=84,optimize=True,subsampling=0)
