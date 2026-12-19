"""Atlas original du casier : aucune photo ni texture téléchargée."""
from pathlib import Path
from math import sin, pi
from random import Random
from PIL import Image,ImageDraw
D=Path(__file__).parent
(D/'textures').mkdir(exist_ok=True)
im=Image.new('RGB',(512,256))
pix=im.load()
r=Random(6012)
for k,base in enumerate(((121,75,43),(160,106,65),(189,137,68),(85,58,38),(187,149,94),(105,67,41),(145,96,55),(215,178,110))):
    ox=(k%4)*128
    oy=(k//4)*128
    for y in range(128):
        for x in range(128):
            if k in (2,4,7):
                n=4*sin(y*pi*.93)+3*sin(x*pi*.79)+3*sin(y*.18+x*.12)+r.uniform(-7,7)
                if k==2 and (x in (9,10,117,118) and y%12 < 7 or y in (9,10,117,118) and x%12 < 7):
                    n+=42
            else:
                g=y+4*sin(x*.039+k)+1.4*sin(x*.091+y*.021)
                n=8*sin(g*.57)+4*sin(g*1.52)+4*sin(g*.13+x*.042)+r.uniform(-4,4)
            pix[ox+x,oy+y]=tuple(max(0,min(255,round(v+n))) for v in base)
    if k==2:
        draw=ImageDraw.Draw(im)
        poly=[(ox+26,oy+43),(ox+48,oy+37),(ox+71,oy+61),(ox+59,oy+73),(ox+31,oy+63)]
        draw.polygon(poly,fill=(122,80,40))
        for a,b in zip(poly,poly[1:]+poly[:1]):
            for f in (0,.25,.5,.75):
                x,y=(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)
                draw.line((x-1,y-1,x+2,y+2),fill=(229,189,111))
im.save(D/'textures/casier-pigments.png')
im.save(D/'textures/casier-web.jpg',quality=90,subsampling=0,optimize=True)
