"""Palette nouvelle, frêne/chanvre de l'asset existant + pierre et ferrures peintes.
Source originale du traîneau conservée pour reproductibilité, aucune image externe."""
from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
import math,random
D=Path(__file__).parent/'textures';img=Image.new('RGB',(512,512));img.paste(Image.open(D/'traineau-source.png').convert('RGB'),(0,0))
for i,(name,col) in enumerate([('pierre',(106,121,117)),('fer',(74,97,96)),('fer-lustre',(147,167,159)),('patine',(108,77,51)),('pierre-grain',(86,103,103)),('fer-oxyde',(98,119,114)),('fer-sombre',(58,79,80)),('bois-bout',(137,94,58))]):
 r=random.Random(286+i);im=Image.new('RGB',(128,128),col);d=ImageDraw.Draw(im,'RGBA')
 for j in range(90):
  x=r.uniform(-20,128);y=r.uniform(-20,128);w=r.uniform(3,43);h=r.uniform(1,8)
  c=(238,244,218,r.randrange(10,36)) if j%2 else (35,46,43,r.randrange(8,38))
  d.polygon([(x,y),(x+w*.6,y-h*.4),(x+w,y+h*.14),(x+w*.2,y+h)],fill=c)
 if name.startswith('fer'):
  for x in [9,20,109,117]:
   d.line([(x,0),(x+3,45),(x-1,86),(x+2,128)],fill=(220,231,211,34),width=2)
  for j in range(22):
   x=r.randint(0,126);y=r.randint(0,126);d.line((x,y,x+r.randint(1,12),y+r.randint(-2,2)),fill=(180,165,133,33),width=1)
 if name.startswith('pierre'):
  for j in range(32):
   x=r.randrange(128);y=r.randrange(128);d.polygon([(x,y),(x+6,y-2),(x+4,y+3),(x+2,y+4)],fill=(164,183,165,r.randrange(12,48)))
 im=im.filter(ImageFilter.GaussianBlur(radius=.35));img.paste(im,((i%4)*128,256+i//4*128))
img.save(D/'frein-pigments.png',optimize=True);img.save(D/'frein-web.jpg',quality=84,optimize=True,subsampling=0)
