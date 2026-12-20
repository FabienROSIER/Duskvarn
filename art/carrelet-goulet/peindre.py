"""Atlas UV originaux, 4 bandes bois/lin/pierre/métal. Pas de source externe."""
from PIL import Image, ImageDraw
import random, math, pathlib
out=pathlib.Path(__file__).resolve().parent
colors=[(148,106,65),(189,168,122),(98,138,130),(154,130,86)]
for name,seed in [('carrelet',173),('contrepoids',779)]:
 r=random.Random(seed)
 img=Image.new('RGB',(512,256)); put=img.load()
 for row,col in enumerate(colors):
  grain=[r.uniform(-1,1) for _ in range(64)]
  veins=[r.uniform(-1,1) for _ in range(42)]
  for yy in range(64):
   for xx in range(512):
    t=grain[max(0,min(63,round(yy+1.55*math.sin(xx/47+yy*.08))))]*13
    v=veins[(xx//13+yy//17)%42]*5
    noise=r.uniform(-5,5)
    if row==1:t=(4 if xx%4<2 else -4)+(6 if yy%4<2 else -7)
    if row==2:t=math.sin(.2*yy+.05*xx+math.sin(xx*.031)*1.8)*7+math.sin(xx*.19-yy*.31)*3
    if row==3:t=math.sin(xx*.09+yy*.17)*5
    put[xx,row*64+yy]=tuple(max(0,min(255,round(c+t+v+noise))) for c in col)
 d=ImageDraw.Draw(img)
 for _ in range(66):
  x=r.randint(0,511); y=r.randint(130,190); l=r.randint(1,7)
  d.line((x,y,x+l,y-1),fill=(132,161,148),width=1)
 for _ in range(27):
  x=r.randint(0,511); y=r.randint(3,60); l=r.randint(4,26)
  d.line((x,y,x+l,y),fill=(100,73,53),width=1)
 img.save(out/f'atlas-{name}.jpg',quality=84,optimize=True)
