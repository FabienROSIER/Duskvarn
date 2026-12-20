"""Atlas minéral original : trois familles de faces et veines de coupe mates."""
from pathlib import Path
import math,random
from PIL import Image,ImageDraw

D=Path(__file__).parent/'textures'
D.mkdir(exist_ok=True)
W,H=96,96
atlas=Image.new('RGB',(3*W,2*H))
pigments=[(66,81,91),(85,104,116),(103,126,133),(139,159,159),(113,137,141),(157,174,166)]
for i,base in enumerate(pigments):
    rng=random.Random(31079+i)
    cloud=Image.new('L',(8,8))
    cloud.putdata([rng.randrange(15,240) for _ in range(64)])
    cloud=cloud.resize((W,H),Image.Resampling.BICUBIC)
    px=cloud.load()
    img=Image.new('RGB',(W,H))
    data=[]
    for y in range(H):
        for x in range(W):
            n=(px[x,y]-128)*.10+rng.uniform(-5.4,5.4)
            n+=2.6*math.sin(y*.57+x*.15+px[x,y]*.018)
            data.append(tuple(max(0,min(255,round(c+n))) for c in base))
    img.putdata(data)
    ink=ImageDraw.Draw(img,'RGBA')
    for _ in range(37):
        x,y=rng.uniform(-12,W),rng.uniform(0,H)
        dx,dy=rng.uniform(3,19),rng.uniform(-5,5)
        color=rng.choice([(35,45,51,100),(177,194,182,85),(91,121,131,95),(208,217,193,78)])
        ink.polygon(((x,y),(x+dx*.42,y+dy*.40-1),(x+dx,y+dy),(x+dx*.52,y+dy*.62+1)),fill=color)
    for _ in range(90):
        x,y=rng.randrange(W),rng.randrange(H)
        ink.point((x,y),fill=rng.choice([(30,42,45,95),(198,210,187,90),(147,149,131,80)]))
    atlas.paste(img,((i%3)*W,(i//3)*H))
atlas.save(D/'basalte-pigments.png')
atlas.save(D/'basalte-web.jpg',quality=84,optimize=True)
