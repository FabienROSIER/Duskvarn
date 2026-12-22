"""Pigments originaux mélèze, coupes, chanvre et schiste. Déterministes, atlas 512x256."""
from pathlib import Path
import random, math
import numpy as np
from PIL import Image,ImageDraw
D=Path(__file__).parent/'textures';D.mkdir(exist_ok=True)
W=H=128;A=Image.new('RGB',(512,256));Y,X=np.mgrid[:H,:W]
P=[(163,111,66),(182,129,79),(146,96,59),(119,77,47),(102,64,43),(119,125,124),(145,143,128),(97,81,62)]
for k,p in enumerate(P):
 r=random.Random(921+k);n=np.random.default_rng(921+k)
 grain=(np.asarray(Image.fromarray(np.uint8(n.uniform(0,255,(25,5)))).resize((W,H),Image.Resampling.BICUBIC)).astype(float)-127)/64
 t=6*grain+2.6*np.sin(Y*.65+np.sin(X*.045+k)*1.6)+n.normal(0,1.35,(H,W)) if k<5 else 8*grain+n.normal(0,2,(H,W))
 im=Image.fromarray(np.uint8(np.clip(np.array(p)+t[:,:,None]*[1,.9,.72],0,255)));d=ImageDraw.Draw(im,'RGBA')
 if k<5:
  for i in range(60):
   x,y=r.uniform(-20,128),r.uniform(0,128);l=r.uniform(5,45);d.line([(x,y),(x+l*.55,y+r.uniform(-1,1)),(x+l,y+r.uniform(-1,1))],fill=r.choice([(66,36,21,75),(238,198,135,80)]),width=1)
  for cx,cy in [(35,42),(99,89)]:
   for s in (5,8,11):d.ellipse((cx-s*1.7,cy-s*.35,cx+s*1.7,cy+s*.35),outline=(67,36,25,74))
  if k<3:
   # Darkened board margins within the atlas UV crop, not a fictional physical gap.
   for j,alpha in [(5,170),(6,115),(7,60),(120,60),(121,115),(122,170)]:d.line([(0,j),(127,j)],fill=(73,41,23,alpha),width=1)
   for x in (10,118):
    for y in (35,93):d.ellipse((x-2,y-2,x+2,y+2),fill=(59,37,23,210));d.point((x-1,y-1),fill=(220,171,105,230))
 else:
  for i in range(55):
   x,y=r.uniform(0,W),r.uniform(0,H);l=r.uniform(2,30);d.line([(x,y),(x+l,y+r.uniform(-3,4))],fill=(42,48,48,r.randrange(12,65)),width=1)
 A.paste(im,(k%4*W,k//4*H))
A.save(D/'assises-atlas.png')
