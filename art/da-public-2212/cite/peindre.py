"""Atlas de pigments originaux inspiré par planche-cite.svg, pas pixels de la planche."""
from PIL import Image,ImageDraw
from pathlib import Path
import math,random
out=Path(__file__).parent
random.seed(2212)
# 8 x 128 px tiles: dry planks, second plank, wet greenish timber, patinated iron,
# bronze, dark slate, light limestone, ochre accent.
pal=[(147,109,66),(169,132,82),(69,82,73),(171,164,134),(180,126,56),(105,107,91),(145,143,122),(199,153,75)]
im=Image.new('RGB',(512,256));pixels=im.load()
for i,c in enumerate(pal):
 ox=(i%4)*128;oy=(1-i//4)*128 # UV origin bottom
 for y in range(128):
  for x in range(128):
   if i in (0,1,2):
    k=math.sin(y*.30+math.sin(x*.038)*1.8)*.04+math.sin(y*.93+math.cos(x*.054))*.028
    # Deliberately subtle grain. No false cracks that look like navigation cues.
    k+=.032*math.sin(y*.081+x*.027)
   elif i in (3,4,7):
    k=.04*math.sin(x*.12)*math.cos(y*.11)+.02*math.sin((x+y)*.25)
   else:k=.045*math.sin(x*.15+math.cos(y*.12))*.7+.038*math.cos(y*.15+x*.06)
   k+=random.uniform(-.027,.027)
   px=tuple(max(0,min(255,round(v*(1+k)))) for v in c)
   pixels[ox+x,oy+y]=px
 if i==4:
  draw=ImageDraw.Draw(im);draw.arc((ox+12,oy+21,ox+115,oy+84),7,88,fill=(122,126,92),width=4)
im.save(out/'cite-pigments.png');im.save(out/'cite-web.jpg',quality=84,subsampling=0)
