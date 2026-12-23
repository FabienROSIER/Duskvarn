"""Atlas original (512x128) : lames anciennes lavées par le vent / lames neuves sciées."""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,random
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True);W=128;A=Image.new('RGB',(512,128));Y,X=np.mgrid[:W,:W];P=[(117,113,99),(184,121,63),(86,83,73),(124,79,43)]
for k,p in enumerate(P):
 rng=np.random.default_rng(744+k);r=random.Random(822+k);coarse=(np.asarray(Image.fromarray(np.uint8(rng.uniform(0,255,(25,5)))).resize((W,W),Image.Resampling.BICUBIC)).astype(float)-127)/64
 t=8*coarse+3*np.sin(Y*.58+np.sin(X*.04+k)*1.5)+rng.normal(0,1.3,(W,W));im=Image.fromarray(np.uint8(np.clip(np.array(p)+t[:,:,None]*[1,.9,.78],0,255)));d=ImageDraw.Draw(im,'RGBA')
 for i in range(70):
  x,y=r.uniform(-20,W),r.uniform(0,W);l=r.uniform(8,45);d.line([(x,y),(x+l*.55,y+r.uniform(-1,1)),(x+l,y+r.uniform(-1,1))],fill=r.choice([(51,39,29,75),(215,205,172,78)]),width=1)
 for j,alpha in [(5,170),(6,115),(7,60),(120,60),(121,115),(122,170)]:d.line([(0,j),(127,j)],fill=(45,37,29,alpha),width=1)
 for x in (11,117):
  for y in (22,105):d.ellipse((x-2,y-2,x+2,y+2),fill=(43,37,28,192));d.point((x-1,y-1),fill=(190,175,141,230))
 if k in (0,2):
  for i in range(18):
   x,y=r.randrange(8,W-12),r.randrange(7,W-8);l=r.randint(3,18);d.line([(x,y),(x+l*.54,y-1),(x+l,y+1)],fill=(62,58,50,100),width=1)
 A.paste(im,(k*W,0))
A.save(D/'chantier-atlas.png')
