"""Atlas original moulin : mélèze, vert-de-gris, fer et lin, 512×256."""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,random
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True);W=128;A=Image.new('RGB',(512,256));Y,X=np.mgrid[:W,:W];P=[(137,90,52),(181,126,69),(90,121,110),(137,122,87),(213,204,170),(170,159,128),(97,104,97),(65,67,61)]
for k,p in enumerate(P):
 rng=np.random.default_rng(1284+k);r=random.Random(437+k);coarse=(np.asarray(Image.fromarray(np.uint8(rng.uniform(0,255,(25,5)))).resize((W,W),Image.Resampling.BICUBIC)).astype(float)-127)/64
 t=6*coarse+2.7*np.sin(Y*.63+np.sin(X*.04+k)*1.5)+rng.normal(0,1.3,(W,W));im=Image.fromarray(np.uint8(np.clip(np.array(p)+t[:,:,None]*[1,.9,.78],0,255)));d=ImageDraw.Draw(im,'RGBA')
 if k in (4,5):
  for i in range(0,W,4):d.line([(i,0),(i,W-1)],fill=(102,97,77,20));d.line([(0,i),(W-1,i)],fill=(242,230,196,26))
  for j in (5,8,119,122):d.line([(j,4),(j,123)],fill=(123,110,66,100));d.line([(4,j),(123,j)],fill=(123,110,66,100))
  for j in range(6,W-5,7):d.line([(j,7),(j+2,8)],fill=(84,76,53,130));d.line([(j,120),(j+2,121)],fill=(84,76,53,130))
 elif k<4:
  for i in range(65):
   x,y=r.uniform(-20,W),r.uniform(0,W);l=r.uniform(5,45);d.line([(x,y),(x+l*.55,y+r.uniform(-1,1)),(x+l,y+r.uniform(-1,1))],fill=r.choice([(55,35,23,70),(231,195,131,75)]),width=1)
  for j,a in [(5,170),(6,115),(7,60),(120,60),(121,115),(122,170)]:d.line([(0,j),(127,j)],fill=(59,37,23,a),width=1)
 else:
  for i in range(30):
   x,y=r.uniform(0,W),r.uniform(0,W);l=r.uniform(3,14);d.line([(x,y),(x+l,y+1)],fill=(201,192,153,43),width=1)
 A.paste(im,(k%4*W,k//4*W))
A.save(D/'moulin-atlas.png')
