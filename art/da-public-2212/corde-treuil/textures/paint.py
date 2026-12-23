"""Raster copy of the explicitly drawn atlas.svg strokes, Pillow supersampling."""
from PIL import Image,ImageDraw
from pathlib import Path
S=4;im=Image.new('RGBA',(64*S,64*S),'#867052');d=ImageDraw.Draw(im)
def line(x1,y1,x2,y2,c,w):d.line([(x1*S,y1*S),(x2*S,y2*S)],fill=c,width=round(w*S))
for x in [-48,-32,-16,0,16,32,48]:line(x,64,x+64,0,'#48392e',9)
for x in [-45,-29,-13,3,19,35,51]:line(x,64,x+64,0,'#bca17c',5)
for x in [-42,-26,-10,6,22,38,54]:line(x,64,x+64,0,'#d7bb8d',1)
for p in [(1,34,8,27),(20,31,28,23),(37,25,44,18),(51,20,57,14),(8,57,14,51),(22,59,30,51),(38,54,45,47),(55,48,61,42)]:line(*p,'#9c815e',1.5)
im.resize((64,64),Image.Resampling.LANCZOS).save(Path(__file__).with_name('atlas.png'))
