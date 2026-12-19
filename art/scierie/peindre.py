"""Palette et atlas d'origine. Le fil du bois court le long de l'axe U."""
from PIL import Image,ImageDraw
import numpy as np,math,random
from pathlib import Path
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
W,H=164,128
pal=[(142,90,51),(166,111,63),(106,69,44),(199,142,69),(55,100,95),(190,144,82),(182,154,103),(169,179,174),(112,131,132),(156,114,72),(92,74,55),(212,172,104)]
tiles=[]
Y,X=np.mgrid[:H,:W]
def noise(rng,w,h):
    a=Image.fromarray(np.uint8(rng.uniform(0,255,(h,w)))).resize((W,H),Image.Resampling.BICUBIC)
    return (np.asarray(a).astype(float)-127)/64
for k,col in enumerate(pal):
    r=random.Random(8227+k);rn=np.random.default_rng(692+k)
    fine=noise(rn,48,36);wide=noise(rn,6,9)
    t=3.1*noise(rn,24,28)+6.6*wide+1.9*fine
    if k in (0,1,2,3,4,11):t+=3.8*np.sin(Y*.46+np.sin(X*.09)+wide*.4)+4*noise(rn,4,30)
    if k==6:t+=6.2*np.sin(Y*1.25)+3*np.sin(X*1.6)+2*np.sin(Y*.63+X*.09)
    if k in (7,8):t+=3.5*np.sin(np.sqrt((X-W*.46)**2+(Y-H*.53)**2)*.75)
    a=np.clip(np.array(col)+t[:,:,None]*np.array([1.13,.97,.78]),0,255).astype('uint8')
    im=Image.fromarray(a);d=ImageDraw.Draw(im,'RGBA')
    if k in (0,1,2,3,4,11):
        for j in range(57):
            x0=r.uniform(-20,W);y0=r.uniform(0,H);l=r.uniform(4,44);w=r.uniform(.6,2.4);dy=r.uniform(-2.2,2.2)
            c=r.choice([(255,219,151,78),(47,36,26,81),(107,68,31,96),(222,174,103,88)])
            if k==4 and j>16:c=r.choice([(157,108,62,222),(195,141,76,216)])
            d.polygon([(x0,y0),(x0+l*.16,y0-w*.45),(x0+l*.7,y0+dy-w),(x0+l,y0+dy),(x0+l*.52,y0+w)],fill=c)
        for j in range(3):
            x=r.randint(18,W-20);y=r.randint(15,H-15)
            for s in (7,4):d.arc((x-s*2,y-s*.5,x+s*2,y+s*.5),15,325,fill=(73,53,35,135))
    if k==5:
        for i in range(2,20):d.arc((W*.46-i*6,H*.51-i*4,W*.46+i*6,H*.51+i*4),10+i*3,367-i,fill=(88,63,42,110))
    if k in (7,8):
        for j in range(78):
            x,y=r.randrange(W),r.randrange(H);sz=r.uniform(.8,5.6)
            d.polygon([(x,y),(x+sz*1.5,y-sz*.35),(x+sz*2,y),(x+sz*1.6,y+sz),(x+sz*.4,y+sz*.62)],fill=(144,87,46,r.randrange(50,165)))
        for j in range(25):
            x,y=r.randrange(W),r.randrange(H);d.line((x,y,x+r.randint(4,13),y+1),fill=(198,209,196,105))
    if k==6:
        for y in range(-5,H,10):
            d.line([(x,y+2*math.sin(x*.09)) for x in range(W)],fill=(114,83,56,110),width=1)
    tiles.append(im)
atlas=Image.new('RGB',(4*W,3*H))
for i,im in enumerate(tiles):atlas.paste(im,((i%4)*W,(i//4)*H))
atlas.save(D/'scierie-pigments.png');atlas.save(D/'scierie-web.jpg',quality=89,subsampling=0,optimize=True)
