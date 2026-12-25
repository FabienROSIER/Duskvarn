"""Original hand-authored broad pigment facets, no generated runtime material.
The 512×128 lower half is retained byte-for-byte from genuine editable source atlas.
"""
from PIL import Image,ImageDraw
from pathlib import Path
import sys
old,new=map(Path,sys.argv[1:]);src=Image.open(old).convert('RGB');assert src.size==(512,256);out=src.copy();draw=ImageDraw.Draw(out)
# from prospective board: ivory warm edge / cold jade twin edge; no metal or emissive.
palette=[(205,163,91),(247,231,184),(145,106,58),(224,194,132),(39,103,101),(79,160,151),(229,239,215),(35,76,73)]
for i,rgb in enumerate(palette):
 x=i*64;draw.rectangle((x,0,x+63,127),fill=rgb)
 def shade(d):return tuple(max(0,min(255,c+d)) for c in rgb)
 # Few large asymmetric hand-painted stone planes, not fine high-entropy texture.
 draw.polygon([(x,0),(x+40,0),(x+21,77),(x,104)],fill=shade(5 if i not in (1,6) else -3))
 draw.polygon([(x+63,20),(x+48,64),(x+63,110)],fill=shade(-9 if i not in (1,6) else -5))
 draw.line([(x+3,100),(x+21,75),(x+39,63)],fill=shade(-7),width=2)
 draw.line([(x+25,24),(x+49,15)],fill=shade(6),width=2)
assert out.crop((0,128,512,256)).tobytes()==src.crop((0,128,512,256)).tobytes()
out.save(new,optimize=True)
