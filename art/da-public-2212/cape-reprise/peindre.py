"""Original hand-directed marine cloth atlas after the prospective drawing.
Historic UV placement preserved, 256x128, no source photography.
"""
from pathlib import Path
from PIL import Image,ImageDraw
from math import sin,cos,pi
ROOT=Path(__file__).resolve().parent
W,H=256,128
im=Image.new('RGB',(W,H));pix=im.load()
for y in range(H):
 for x in range(W):
  outer=x<224
  u=x/213;v=y/128
  # Broad brush tonal folds; no photographic detail that disappears at play scale.
  f=3.4*sin(2*pi*u*4+.3*v)+2*cos(2*pi*u*2-.7*v)
  edge=1.1*((x%2)*2-1)+.9*((y%3)-1)
  if outer:
   # A sea-green covering distinct from the more blue petrol coat.
   base=(82,123,113)
   if 95<=y<121:base=(195,181,143);f=.7*sin(pi*x/11)
   elif y>121:base=(67,96,85)
  else:base=(52,82,73);f*=.35
  pix[x,y]=tuple(max(0,min(255,round(k+f+edge))) for k in base)
d=ImageDraw.Draw(im)
# Brush-shaped oilcloth panels, painted at broad scale.
for pts,colour in [
 ([(18,9),(31,10),(46,46),(44,74),(39,90),(27,91),(36,69),(28,34)],(104,145,130)),
 ([(75,8),(88,10),(89,34),(106,83),(97,91),(87,67),(80,46)],(67,103,94)),
 ([(133,8),(144,10),(155,48),(153,72),(150,91),(139,93),(145,63)],(102,141,128)),
 ([(185,3),(195,4),(203,32),(213,66),(206,92),(196,91),(203,63)],(70,106,96))]:
 d.polygon(pts,fill=colour)
# Weak broad fold seam; linen tape hem and widely spaced real stitched paint marks.
d.line([(6,94),(77,93),(135,94),(211,94)],fill=(54,83,75),width=2)
d.line([(6,97),(211,97)],fill=(219,204,162),width=2)
d.line([(6,119),(211,119)],fill=(101,116,93),width=2)
for x in range(7,213,10):
 d.line([(x,101),(x+5,101)],fill=(236,220,174),width=2)
 d.line([(x,115),(x+4,115)],fill=(154,143,111),width=1)
# Dark lining not a second exterior cape.
d.line([(230,7),(230,114)],fill=(78,105,86),width=2)
im.save(ROOT/'textures/cape-atlas.png',compress_level=8)
im.save(ROOT/'textures/cape-atlas.jpg',quality=88,subsampling=0,optimize=True)
