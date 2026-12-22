"""Atlas de pigments originaux inspiré par planche-ouvrages.svg. Bois miel, sel, lisses et pieux."""
from PIL import Image,ImageDraw
from pathlib import Path
import math,random
out=Path(__file__).parent
random.seed(2212)
# 4x4 atlas: 0-4 warm planks; 5 joint; 6 endgrain; 7 wet; 8-10 claie with double lisse; 11 rails; 12 piling; 13 proximal worn plank; 14 pier end; 15 split wood
pal=[(147,114,74),(169,135,88),(138,105,66),(160,122,77),(149,118,78),(97,76,51),(175,139,92),(96,78,56),(141,110,74),(154,121,82),(132,102,70),(111,86,59),(101,84,63),(130,107,74),(118,92,65),(120,97,66)]
im=Image.new('RGB',(512,512));p=im.load()
for i,c in enumerate(pal):
 ox=(i%4)*128;oy=(3-i//4)*128
 for y in range(128):
  for x in range(128):
   if i==6:k=.045*math.sin(math.hypot((x-63)*1.0,(y-70)*.85)*.45)
   else:k=.04*math.sin(y*.38+1.6*math.sin(x*.038))+.027*math.cos(y*.96+x*.035)+.029*math.cos(y*.085+x*.071)
   k+=random.uniform(-.021,.021)
   # two continuous long rails on the lowered claie: u is along horizontal depth of each cross-board.
   shade=.77 if i in (8,9,10) and (23<x<32 or 96<x<105) else 1
   # the pier and proximal plank end is moisture-darkened, not lighted or labelled.
   if i in (7,12,14):shade*=.84+.16*math.cos((x-64)*.015)
   p[ox+x,oy+y]=tuple(max(0,min(255,round(v*(1+k)*shade))) for v in c)
 draw=ImageDraw.Draw(im)
 if i in (0,1,2,3,4,8,9,10,13,14):
  y=oy+39+(i*29)%45;x=ox+24+(i*17)%64
  draw.ellipse((x-5,y-2,x+7,y+3),outline=tuple(round(q*.73) for q in c),width=1)
  if i not in (8,9,10):
   draw.line([(ox+6,oy+11),(ox+71,oy+10),(ox+123,oy+12)],fill=tuple(round(q*.9) for q in c),width=1)
im.save(out/'aulnaie-pigments.png');im.save(out/'aulnaie-web.jpg',quality=84,subsampling=0)
