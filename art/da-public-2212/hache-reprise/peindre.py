"""Palette originale peinte d'après la planche scellée; pas de ressource tierce."""
from pathlib import Path
from PIL import Image,ImageDraw
root=Path(__file__).resolve().parent
im=Image.new('RGBA',(256,256),(0,0,0,255));d=ImageDraw.Draw(im)
colors=[('#a7754d','#c4905b','#80543b'),('#80543b','#a16f4b','#684632'),('#e5bc81','#f1d3a0','#b58b5b'),('#b68f64','#e2be83','#8e6648'),('#34515d','#496b74','#2a4652'),('#668796','#8caaa9','#476875'),('#a1b8b4','#bfd1c4','#759294'),('#dae9d7','#f0f4e1','#b1cac2'),('#453f38','#665b4e','#342e2b'),('#4c847d','#77a69a','#315e5a'),('#5e4a3a','#7d6450','#46382f'),('#c4a477','#e3c58f','#9b7853')]
def rgb(h):return tuple(bytes.fromhex(h[1:]))
for i,(base,light,dark) in enumerate(colors):
 x0=i%4*64;y0=i//4*64;b,l,k=map(rgb,(base,light,dark))
 for y in range(64):
  for x in range(64):
   # Broad pigments, never a gridded checker at small size.
   a=max(0,1-abs(x-28)/31)*.21;c=max(0,(abs(x-31)-18)/13)*.22
   im.putpixel((x0+x,y0+y),tuple(round(b[j]*(1-a-c)+l[j]*a+k[j]*c) for j in range(3))+(255,))
 if i in (0,1):
  for x in [10,18,31,45,53]:d.line([(x0+x,y0+7),(x0+x+2,y0+29),(x0+x,y0+55)],fill=(*tuple(round(b[j]*.7+k[j]*.3) for j in range(3)),255),width=1)
 elif i in (2,3,10,11):
  for y in [11,25,39,53]:d.line((x0+8,y0+y,x0+55,y0+y-8),fill=(*tuple(round(b[j]*.74+l[j]*.26) for j in range(3)),255),width=2)
 elif i in (4,5,6,7):
  d.line((x0+8,y0+45,x0+25,y0+21,x0+49,y0+18),fill=(*tuple(round(b[j]*.75+l[j]*.25) for j in range(3)),255),width=1)
 elif i in (8,9):
  for x in [12,35]:d.line((x0+x,y0+14,x0+x+7,y0+31,x0+x+2,y0+46),fill=(*tuple(round(b[j]*.6+l[j]*.4) for j in range(3)),255),width=2)
im.save(root/'textures/atlas.png')
