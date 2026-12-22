"""Atlas prospectif: préserve pigments originaux Mur I et ajoute 8 tuiles porte / renfort bois-chanvre."""
from PIL import Image,ImageDraw
from pathlib import Path
import math,random
out=Path(__file__).parent
random.seed(2212)
old=Image.open(out.parent.parent/'mur/textures/mur-pigments.png').convert('RGB');assert old.size==(768,768)
im=Image.new('RGB',(1024,1024),(106,80,54));im.paste(old,(0,0));p=im.load()
pal=[(138,105,73),(159,130,92),(120,94,69),(99,73,45),(180,147,94),(179,153,107),(103,79,57),(131,126,101)]
for i,c in enumerate(pal):
 ox=768+(i%2)*128;oy=(i//2)*128
 for y in range(128):
  for x in range(128):
   if i==4:k=.042*math.sin(math.hypot((x-65)*.85,y-58)*.44)
   elif i==5:k=.095*math.sin((y+x*.34)*1.17)+.029*math.cos(x*.17)
   else:k=.052*math.sin(x*.31+1.6*math.sin(y*.055))+.027*math.cos(x*.96+y*.035)+.029*math.cos(x*.085+y*.071)
   k+=random.uniform(-.021,.021)
   color=[v*(1+k) for v in c]
   if i in (0,1,2,6,7) and y>98:color=[v*(.90+.10*(128-y)/30) for v in color]
   if i==6 and (21<=y<=25 or 90<=y<=94):
    color=[173+5*math.sin(x*.45+y),143+4*math.sin(x*.45+y),91+5*math.sin(x*.45+y)]
   p[ox+x,oy+y]=tuple(max(0,min(255,round(v))) for v in color)
 draw=ImageDraw.Draw(im)
 if i in (0,1,2,3,6,7):
  x=ox+24+(i*17)%64;y=oy+39+(i*29)%45;draw.ellipse((x-2,y-5,x+3,y+7),outline=tuple(round(q*.73) for q in c),width=1)
  draw.line([(ox+8,oy+6),(ox+10,oy+73),(ox+9,oy+123)],fill=tuple(round(q*.89) for q in c),width=1)
im.save(out/'construction-pigments.png');im.save(out/'construction-web.jpg',quality=84,subsampling=0)
