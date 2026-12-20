"""Atlas original du pic : bois droit, cuir cousu et tête froide martelée."""
from pathlib import Path
import math,random
from PIL import Image,ImageDraw

D=Path(__file__).parent/'textures'
D.mkdir(exist_ok=True)
W,H=64,64
atlas=Image.new('RGB',(4*W,2*H))
pigments=[(154,108,60),(110,71,45),(117,76,45),(213,169,94),
          (74,92,104),(133,157,164),(169,188,183),(95,114,124)]
for tile,base in enumerate(pigments):
    rng=random.Random(8091+tile)
    image=Image.new('RGB',(W,H))
    data=[]
    for y in range(H):
        for x in range(W):
            if tile<2:
                phase=x+.95*math.sin(y*.08)+.61*math.cos(y*.18)
                t=5.1*math.sin(phase*1.6)+2.8*math.sin(phase*3.1)
            elif tile<4:
                t=4.4*math.sin(x*.88+y*.76)*math.sin(y*.92)
            else:
                t=4.3*math.sin(y*.78+x*.25)+2.9*math.sin(y*.24+x*.56)+2.0*math.cos(x*.88)
            t+=rng.uniform(-7.3,7.3)
            data.append(tuple(max(0,min(255,round(c+t))) for c in base))
    image.putdata(data)
    ink=ImageDraw.Draw(image,'RGBA')
    for _ in range(24):
        x,y=rng.uniform(-6,W),rng.uniform(1,H)
        long=rng.uniform(3,14)
        color=rng.choice([(26,33,38,86),(211,214,188,69),(163,180,167,73)]) if tile>=4 else rng.choice([(62,38,28,92),(213,163,85,87)])
        if tile<2:ink.line((x,y,x+rng.uniform(-1.6,1.6),y+long),fill=color,width=1)
        elif tile>=4:ink.line((x,y,x+long,y+rng.uniform(-3.9,1.7)),fill=color,width=1)
        else:ink.point((x,y),fill=color)
    atlas.paste(image,((tile%4)*W,(tile//4)*H))
atlas.save(D/'pic-atlas.png')
atlas.save(D/'pic-web.jpg',quality=84,optimize=True)
