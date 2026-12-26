from PIL import Image,ImageDraw
from pathlib import Path
import math
D=Path(__file__).resolve().parent
im=Image.open(D/'abri-albedo-web.jpg').convert('RGB')
# Original paint over recovered atlas: cold linen, a darker bound edge
p=im.load()
for y in range(4,298):
 for x in range(4,340):
  r,g,b=p[x,y]; l=(r+g+b)/3; f=1.2*math.sin(x*.8)+1.2*math.sin(y*1.6)
  p[x,y]=(int(max(0,min(255,.88*r+13+f))),int(max(0,min(255,.93*g+12+f))),int(max(0,min(255,.95*b+25+f))))
d=ImageDraw.Draw(im)
for x in (11,328):
 d.line((x,4,x,296),fill=(100,78,50),width=3)
 for y in range(10,293,11):d.line((x-2,y,x+3,y+1),fill=(207,184,138),width=2)
for x in range(15,328,13):
 d.line((x,285,x+3,288),fill=(221,201,154),width=2)
# Ligature tile: paired rope threads and shaded spiral, not emission.
for y in range(310,399):
 for x in range(4,340):
  r,g,b=p[x,y]; v=5*math.sin((x+y*.57)*1.1)
  p[x,y]=(int(max(0,min(255,r*1.05+v))),int(max(0,min(255,g*.99+v))),int(max(0,min(255,b*.86+v))))
im.save(D/'alpin-albedo.jpg',quality=91,subsampling=0)
