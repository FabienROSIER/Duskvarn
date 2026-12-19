"""Atlas peint du panneau de survie : huit lames, bois de bout, poteaux, chanvre et lisses."""
from pathlib import Path
import math
import random

import numpy as np
from PIL import Image, ImageDraw

D = Path(__file__).parent / 'textures'
D.mkdir(exist_ok=True)
S = 192
Y, X = np.mgrid[:S, :S]
palette = [
    (148,105,70), (154,133,103), (104,78,60), (165,118,78),
    (141,126,97), (140,100,69), (116,93,72), (162,124,84),
    (173,141,96), (90,64,46), (192,154,107), (188,153,103),
    (178,137,85), (155,124,84), (164,128,81), (84,67,48),
]
def noise(rng, w, h):
    src = Image.fromarray(np.uint8(rng.uniform(0,255,(h,w))))
    return (np.asarray(src.resize((S,S),Image.Resampling.BICUBIC)).astype(float)-127)/64

atlas = Image.new('RGB',(4*S,4*S))
for tile, color in enumerate(palette):
    r=random.Random(74101+tile); rng=np.random.default_rng(43392+tile)
    horizontal=tile in (12,13,14)
    length = X if horizontal else Y
    grain_w,grain_h=(5,36) if horizontal else (37,5)
    scale = 1.0 if tile in range(8) else .85
    flecks = noise(rng,18,18)*1.5 + noise(rng,9,13)*3.2
    strength = scale*(5.8*noise(rng,grain_w,grain_h)+3.0*noise(rng,grain_w*2,grain_h*2))+flecks
    array = np.array(color)[None,None,:]+strength[:,:,None]*np.array([1.06,1.0,.95])
    if tile in (*range(8),9):
        # Rare bas humide ; pas de bande unie et pas de mousse à hauteur de visage.
        line = S * .88 + 19 * noise(rng,7,3)
        damp = np.clip((Y-line)/55,0,.53)
        moss = np.minimum(.51,np.maximum(0,(Y-line)/65))*np.clip(.65+noise(rng,9,15)*.29,0,1.0)
        array=array*(1-damp[:,:,None])+np.array([53,54,38])*damp[:,:,None]
        array=array*(1-moss[:,:,None])+np.array([83,88,49])*moss[:,:,None]
    img = Image.fromarray(np.uint8(np.clip(array,0,255))).convert('RGBA')
    marks=Image.new('RGBA',(S,S)); brush=ImageDraw.Draw(marks)
    if tile in (*range(8),9,12,13,14):
        def xy(l,c): return (l,c) if horizontal else (c,l)
        for _ in range(42 if tile<8 else 32):
            a,c=r.uniform(-35,175),r.uniform(-4,192)
            size=r.uniform(12,104); reach=r.uniform(1,7)
            hue=r.choice([(218,190,147,50),(196,155,112,62),(68,47,37,77),(52,40,31,49),(171,144,101,43)])
            pts=[xy(a,c),xy(a+size*.23,c-reach*.7),xy(a+size*.63,c-reach*.45),
                 xy(a+size,c+reach*.4),xy(a+size*.58,c+reach),xy(a+size*.26,c+reach*.55)]
            brush.polygon(pts,fill=hue)
        if tile in range(8) or tile in (12,14):
            knots=1 if tile in (1,3,7,12,14) else 2
            for i in range(knots):
                l=r.uniform(35,90)+(0 if i==0 else 66);c=r.uniform(38,155)
                hollow=[xy(l-17,c-1),xy(l-5,c-7),xy(l+8,c-5),xy(l+14,c+2),xy(l+3,c+6)]
                brush.polygon(hollow,fill=(56,39,29,111))
                brush.line([xy(l-32,c-5),xy(l-13,c-9),xy(l,c-11),xy(l+17,c-4),xy(l+25,c-1)],fill=(64,43,29,93),width=2)
                brush.line([xy(l-28,c+3),xy(l-8,c+12),xy(l+8,c+12),xy(l+26,c+5)],fill=(237,203,159,61),width=2)
        if tile==9:
            for c in (28,78,138,170):
                brush.line([(c,0),(c-4,38),(c+3,75),(c,130),(c-7,185)],fill=(44,36,29,100),width=4)
    elif tile in (8,10):
        for i in range(1,9):
            dx,dy=i*13.8,i*17.4
            brush.arc((83-dx,65-dy,83+dx,65+dy),13+i*3,351-i*4,fill=(83,58,40,95),width=2)
            brush.arc((87-dx,69-dy,87+dx,69+dy),16+i*3,356-i*4,fill=(223,196,149,63),width=2)
        brush.line([(89,68),(131,94),(147,108),(188,128)],fill=(62,45,33,90),width=3)
    elif tile == 11:
        # Deux coutures de chanvre et démarcations des trois tours.
        for j in [28,79,130,176]:
            brush.line([(0,j),(192,j+1)],fill=(78,62,43,165),width=6)
        for j in [31,82,135,181]:
            for x in range(-14,200,11):
                brush.line([(x,j+3),(x+18,j+33)],fill=(208,178,129,114),width=4)
    else:
        for i in range(30):
            x,y=r.randint(0,180),r.randint(0,180)
            brush.line([(x,y),(x+8,y+18),(x+6,y+34)],fill=(171,136,92,81),width=2)
    atlas.paste(Image.alpha_composite(img,marks).convert('RGB'),(tile%4*S,tile//4*S))
atlas.save(D/'mur-pigments.png')
atlas.save(D/'mur-web.jpg',quality=87,subsampling=0,optimize=True)
