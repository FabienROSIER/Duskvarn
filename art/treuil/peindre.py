"""Atlas du palan des naufragés : bois flotté, cuivre rongé, chanvre et toile peinte."""
from pathlib import Path
import math
import random

import numpy as np
from PIL import Image, ImageDraw

D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
S=192
atlas=Image.new('RGB',(4*S,4*S))
colors={
  2:(133,113,85),3:(111,101,81),6:(149,124,91),7:(160,132,88),
  8:(57,112,101),9:(178,151,108),10:(196,173,135),11:(105,75,47),
  12:(141,106,65),13:(168,134,85),14:(123,53,38),15:(152,67,43),
}
def noise(rng,w,h,s=S):
    source=Image.fromarray(np.uint8(rng.uniform(0,255,(h,w))))
    return (np.asarray(source.resize((s,s),Image.Resampling.BICUBIC)).astype(float)-127)/64
for k,base in colors.items():
    r=random.Random(96879+k);rng=np.random.default_rng(84810+k)
    wood=k in (2,3,6,7,11,12,13)
    horizontal=k in (6,11,12,13)
    gw,gh=(6,38) if horizontal else (37,6)
    pattern=4.5*noise(rng,7,6)+1.4*noise(rng,35,22)
    if wood:pattern+=7.0*noise(rng,gw,gh)+2.4*noise(rng,gw*2,gh*2)
    if k==8:
        scar=np.clip(noise(rng,9,10)*.9+noise(rng,22,28)*.55-.38,0,1)*.52
        color=np.array(base)[None,None,:]+pattern[:,:,None]
        raw=color*(1-scar[:,:,None])+np.array([151,111,55])*scar[:,:,None]
    else:raw=np.array(base)[None,None,:]+pattern[:,:,None]
    if k in (2,3):
        Y,X=np.mgrid[:S,:S]
        damp=np.clip((Y-154+noise(rng,8,7)*13)/120,0,.32)
        wet=(57,61,51)
        raw=raw*(1-damp[:,:,None])+np.array(wet)*damp[:,:,None]
    img=Image.fromarray(np.uint8(np.clip(raw,0,255))).convert('RGBA')
    marks=Image.new('RGBA',(S,S));d=ImageDraw.Draw(marks)
    if wood and k!=7:
        xy=lambda l,c:(l,c) if horizontal else (c,l)
        for _ in range(46):
            a,c=r.uniform(-25,173),r.uniform(-2,193);L=r.uniform(13,111);h=r.uniform(1,7)
            shade=r.choice([(218,195,152,55),(180,158,121,68),(63,48,36,55),(83,71,55,78)])
            d.polygon([xy(a,c),xy(a+L*.21,c-h),xy(a+L*.75,c-h*.26),xy(a+L,c),xy(a+L*.55,c+h)],fill=shade)
        for l,c in [(62+15*r.random(),68+80*r.random()),(139+20*r.random(),28+120*r.random())]:
            d.polygon([xy(l-17,c-1),xy(l-3,c-7),xy(l+11,c-4),xy(l+15,c+3),xy(l,c+6)],fill=(50,40,31,116))
            d.line([xy(l-35,c-4),xy(l-14,c-8),xy(l,c-11),xy(l+19,c-5),xy(l+33,c)],fill=(63,51,39,100),width=2)
            d.line([xy(l-25,c+4),xy(l-4,c+12),xy(l+9,c+9),xy(l+21,c+5)],fill=(224,198,153,77),width=2)
    elif k==7:
        for i in range(1,10):
            x,y=i*11.7,i*17.6
            d.arc((88-x,90-y,88+x,90+y),7+i*2,359-i,fill=(59,46,34,81),width=2)
            d.arc((92-x,94-y,92+x,94+y),7+i*2,359-i,fill=(229,187,131,69),width=2)
        d.line([(27,26),(67,52),(88,89),(122,120),(159,153)],fill=(76,51,35,91),width=3)
    elif k in (9,10):
        # Courtes torsades, légèrement décentrées pour ne pas évoquer du métal frais.
        for x in range(-48,S+55,8 if k==10 else 11):
            d.line([(x,0),(x+18,51),(x+29,103),(x+52,191)],fill=(105,82,57,128),width=2)
            d.line([(x+3,0),(x+20,51),(x+32,103),(x+54,191)],fill=(227,207,167,133),width=2)
    elif k==8:
        for i in range(46):
            x,y=r.uniform(4,S-5),r.uniform(6,S-5);L=r.uniform(1,15);H=r.uniform(.5,4)
            d.polygon([(x,y),(x+L*.3,y-H),(x+L,y),(x+L*.67,y+H)],fill=r.choice([(168,128,63,76),(121,90,52,51),(86,157,137,62),(42,71,60,55)]))
    else:
        for x in range(0,S,5):
            d.line((x,0,x,S),fill=(194,138,84,38),width=1)
        for y in range(0,S,4):
            d.line((0,y,S,y),fill=(37,26,22,38),width=1)
    atlas.paste(Image.alpha_composite(img,marks).convert('RGB'),(k%4*S,k//4*S))
# Grande toile continue : le soleil et la géométrie des coutures ne sont pas repeints dans le tissu.
W=2*S
Y,X=np.mgrid[:W,:W];u=X/(W-1);v=Y/(W-1);band=np.minimum(u,1-u)
cloth=np.select([band<.038,band<.077,band<.118,band<.161,band<.205],[0,1,2,3,4],5)
pal=np.array([[131,55,35],[165,81,46],[175,133,77],[47,93,88],[64,117,105],[200,171,122]])
rng=np.random.default_rng(12902);r=random.Random(12902)
gr=4.6*noise(rng,13,16,W)+2.3*noise(rng,47,51,W)+2.6*np.cos(X*2.7)+2.0*np.cos(Y*2.8)
# +8 % en espace linéaire uniquement pour le chanvre principal, avant le grain,
# les taches de sel et les coutures : les bandes, le soleil et les autres tuiles restent identiques.
fabric=pal[cloth].astype(float)
linear=((fabric[cloth==5]/255+.055)/1.055)**2.4
fabric[cloth==5]=255*(1.055*(linear*1.08)**(1/2.4)-.055)
pig=fabric+gr[:,:,None]
salt=np.maximum(0,(noise(rng,13,10,W)+noise(rng,32,28,W)*.35-.59))*.16 + .14*np.clip((v-.83)*5,0,1)
pig=pig*(1-salt[:,:,None])+np.array([218,204,174])*salt[:,:,None]
stain=np.clip((noise(rng,13,15,W)+.55*noise(rng,8,9,W)-.9)*.26,0,.23)
pig=pig*(1-stain[:,:,None])+np.array([111,91,63])*stain[:,:,None]
image=Image.fromarray(np.uint8(np.clip(pig,0,255))).convert('RGBA');marks=Image.new('RGBA',(W,W));d=ImageDraw.Draw(marks)
for sgn in (1,-1):
    y0=130 if sgn==1 else 290;x0=87 if sgn==1 else 307
    d.line([(x0-18,y0-17),(x0-3,y0+3),(x0+15,y0+19)],fill=(112,86,57,111),width=2)
    for i in range(5):
        x,y=x0-13+i*5,y0-12+i*7
        d.line([(x-3,y+4),(x+8,y-5)],fill=(128,98,61,136),width=2)
        d.line([(x-2,y+5),(x+8,y-4)],fill=(222,185,132,120),width=1)
for x in range(20,W-20,6):
    d.line([(x,W-25),(x+3,W-28)],fill=(105,86,59,r.randrange(65,119)),width=2)
atlas.paste(Image.alpha_composite(image,marks).convert('RGB'),(0,0))
atlas.save(D/'treuil-pigments.png')
atlas.save(D/'treuil-web.jpg',quality=89,subsampling=0,optimize=True)
