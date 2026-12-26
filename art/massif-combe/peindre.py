"""Pigments alpins originaux; palette de la planche prospective. Peints en aplats et traces, pas photo."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import math,random
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
pal=[('ecorce',(125,91,62)),('aubier',(179,146,101)),('bout',(172,130,79)),('lichen',(91,100,75)),('aiguilles',(46,83,66)),('pousse',(76,116,83)),('ombre',(35,65,56)),('neige',(207,222,215)),('schiste',(121,146,146)),('cassure',(169,188,180)),('ombre-roche',(81,110,111)),('veine',(147,172,167)),('tiges',(137,112,68)),('epis',(201,165,94)),('lin',(223,195,132)),('feuilles',(136,154,92))]
atlas=Image.new('RGB',(512,512))
for i,(name,col) in enumerate(pal):
 r=random.Random(582+i);im=Image.new('RGB',(128,128),col);d=ImageDraw.Draw(im,'RGBA')
 for j in range(64):
  x=r.uniform(-20,128);y=r.uniform(-20,128);w=r.uniform(3,43);h=r.uniform(2,9);c=(238,235,201,r.randrange(9,28)) if j%2 else (30,60,55,r.randrange(11,35))
  d.polygon([(x,y),(x+w*.61,y-h*.4),(x+w,y+h*.14),(x+w*.23,y+h)],fill=c)
 if i in (0,1,3):
  for j in range(35):
   x=r.randint(0,127);y=r.randint(-20,127);l=r.randint(15,76);w=r.randint(1,4)
   d.line([(x,y),(x+w,y+l*.38),(x-w,y+l*.77),(x,y+l)],fill=(53,44,32,r.randrange(32,105)),width=1)
   if j%3==0:d.line([(x+3,y),(x+3+w,y+l*.38),(x-w+3,y+l*.77),(x+3,y+l)],fill=(224,197,143,45),width=2)
 if i==2:
  for k in range(11):
   t=4+k*5;d.ellipse((64-t,64-t,64+t,64+t),outline=(81,53,31,85),width=1)
  d.line((64,64,87,104),fill=(83,54,32,115),width=2)
 if i in (4,5,6):
  for j in range(110):
   x=r.uniform(0,128);y=r.uniform(-5,135);l=r.uniform(4,17);ang=r.choice([-1,1])*r.uniform(.35,.8);c=(152,188,131,32) if j%2 else (17,45,38,44)
   d.line((x,y,x+l*ang,y-l),fill=c,width=r.randrange(1,3))
 if i in (8,9,10,11):
  for j in range(25):
   x=r.uniform(-10,128);y=r.uniform(-10,128);l=r.uniform(8,27);d.line([(x,y),(x+l*.42,y-l*.2),(x+l,y-l*.34)],fill=(51,85,86,r.randrange(12,50)),width=1)
 if i in (13,14):
  for y in range(4,128,8):
   for x in range(4,128,12):
    d.ellipse((x,y,x+8,y+3),outline=(127,95,52,84),width=1)
 im=im.filter(ImageFilter.GaussianBlur(radius=.35));atlas.paste(im,((i%4)*128,(i//4)*128))
atlas.save(D/'combe-pigments.png',optimize=True);atlas.save(D/'combe-web.jpg',quality=84,optimize=True,subsampling=0)
