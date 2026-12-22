"""Pigments originaux Halle, ardoises et terre. Dessin par matière, pas photo."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import math,random
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
pal=[('calcaire',(155,146,119)),('pierre-claire',(185,175,148)),('pierre-ombre',(117,120,105)),('lichen',(128,137,104)),('mortier',(102,105,91)),('sel',(193,187,163)),('pierre-terne',(150,145,128)),('ardoise',(83,117,118)),('ardoise-claire',(111,145,143)),('ardoise-ombre',(62,89,93)),('bois-noir',(99,82,59)),('chaux',(157,151,131)),('terre',(111,120,80)),('terre-brune',(126,117,84)),('bordure',(163,155,122)),('argile',(119,127,87))]
atlas=Image.new('RGB',(512,512))
for i,(name,col) in enumerate(pal):
 r=random.Random(511+i);im=Image.new('RGB',(128,128),col);d=ImageDraw.Draw(im,'RGBA')
 for j in range(90):
  x=r.uniform(-20,128);y=r.uniform(-20,128);w=r.uniform(3,55);h=r.uniform(1,8)
  c=(238,236,208,r.randrange(9,34)) if j%2 else (35,56,48,r.randrange(10,38))
  d.polygon([(x,y),(x+w*.61,y-h*.4),(x+w,y+h*.14),(x+w*.23,y+h)],fill=c)
 if i in [0,1,2,3,5,6,11,14]:
  for j in range(22):
   x=r.randint(0,127);y=r.randint(0,127);l=r.randint(2,20);d.line([(x,y),(x+l*.42,y-l*.2),(x+l,y-l*.34)],fill=(64,67,52,r.randrange(12,60)),width=1)
 if i in [7,8,9]:
  # each UV strip one row of slate blocks: offset vertical seams, natural flakes, no glowing markings
  for y in range(0,128,32):
   d.line((0,y,128,y),fill=(34,59,61,142),width=2)
   for x in range(-8 if y%64 else 9,128,21):
    d.line((x,y,x+1,y+32),fill=(33,56,57,132),width=1)
    d.line((x+3,y+1,x+4,y+29),fill=(173,198,188,73),width=1)
 if i in [12,13,15]:
  for j in range(70):
   x=r.randint(0,127);y=r.randint(0,127);d.ellipse((x,y,x+3,y+1.5),fill=(176,166,108,r.randrange(20,50)))
 im=im.filter(ImageFilter.GaussianBlur(radius=.35));atlas.paste(im,((i%4)*128,(i//4)*128))
atlas.save(D/'halle-pigments.png',optimize=True);atlas.save(D/'halle-web.jpg',quality=84,optimize=True,subsampling=0)
