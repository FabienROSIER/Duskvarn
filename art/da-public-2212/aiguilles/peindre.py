"""Pigments originaux pour les gestes du Goulet, créations visuelles locales."""
from PIL import Image,ImageDraw
from pathlib import Path
import math,random
out=Path(__file__).parent
random.seed(2212)
# slate, old wood, ochre, patina, bronze, light amber, hemp, passive old wood
pal=[(103,112,101),(111,81,48),(156,119,70),(87,116,100),(165,111,52),(210,164,88),(204,178,118),(116,119,87)]
im=Image.new('RGB',(512,256));p=im.load()
for i,c in enumerate(pal):
 ox=(i%4)*128;oy=(1-i//4)*128
 for y in range(128):
  for x in range(128):
   if i in (1,2,7):k=.05*math.sin(x*.31+1.6*math.sin(y*.055))+.027*math.cos(x*.96+y*.035)
   elif i==6:k=.085*math.sin((y+x*.34)*1.17)+.029*math.cos(x*.17)
   else:k=.045*math.sin(x*.12)*math.cos(y*.11)+.02*math.sin((x+y)*.25)
   k+=random.uniform(-.025,.025)
   p[ox+x,oy+y]=tuple(max(0,min(255,round(v*(1+k)))) for v in c)
 draw=ImageDraw.Draw(im)
 if i in (1,2,7):
  for x in (23,65,108):draw.line([(ox+x,oy+4),(ox+x+2,oy+62),(ox+x-1,oy+122)],fill=tuple(round(q*.88) for q in c),width=1)
 if i==4:
  draw.arc((ox+12,oy+21,ox+115,oy+84),7,88,fill=(122,126,92),width=4)
im.save(out/'gestes-pigments.png');im.save(out/'gestes-web.jpg',quality=84,subsampling=0)
