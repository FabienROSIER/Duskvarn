"""Peinture originale après planche .122. Îlots UV historiques conservés."""
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parents[1]/'naufrage'))
from atlas_layout import TILES
# Pigments chosen from the new prospective design, not sampled from an earlier bitmap.
colors={'coat':(50,83,87),'cape':(190,131,52),'hood':(184,118,44),'pants':(85,82,58),'boot':(104,74,48),'bag':(149,113,65),'skin':(177,116,78),'sleeve':(49,78,82),'cape_edge':(214,164,82),'strap':(92,66,45),'rope':(182,151,99),'trim':(167,139,90),'sole':(49,43,37),'brass':(166,125,66),'dark':(51,39,31),'lining':(190,166,118),'glove':(104,69,43)}
rough={'coat':190,'cape':218,'hood':210,'pants':228,'boot':194,'bag':213,'skin':185,'sleeve':193,'cape_edge':226,'strap':196,'rope':235,'trim':226,'sole':241,'brass':155,'dark':225,'lining':235,'glove':208}
a=Image.new('RGB',(1024,1024),(41,58,60)); o=Image.new('RGB',(1024,1024),(250,220,0))
for tag,(x,y,w,h) in TILES.items():
 col=colors[tag]; u=np.linspace(0,1,w)[None,:];v=np.linspace(0,1,h)[:,None]
 # Subdued oilcloth brush pooling without busy speckles.
 shade=.045*np.sin(u*8+v*2)+.035*np.cos(v*7-u*2)+.015*np.cos(u*w*1.4+v*2)
 im=Image.fromarray(np.clip(np.array(col)[None,None,:]*(1+shade[:,:,None]),0,255).astype('uint8')).convert('RGBA')
 mark=Image.new('RGBA',(w,h)); d=ImageDraw.Draw(mark)
 def path(coords,c,wide):
  d.line([(round(xx*w),round(yy*h)) for xx,yy in coords],fill=c,width=max(1,round(wide*min(w,h))),joint='curve')
 def poly(coords,c):
  d.polygon([(round(xx*w),round(yy*h)) for xx,yy in coords],fill=c)
 def stitches(coords,c=(222,194,145,220),wide=.009,step=.045):
  path(coords,(43,48,39,135),wide*2.6)
  for (x1,y1),(x2,y2) in zip(coords,coords[1:]):
   n=max(1,round(((x2-x1)**2+(y2-y1)**2)**.5/step))
   for i in range(n):
    path([(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n),(x1+(x2-x1)*(i+.55)/n,y1+(y2-y1)*(i+.55)/n)],c,wide)
 if tag in ('coat','sleeve'):
  poly([(.08,0),(.33,0),(.40,.38),(.32,.86),(.18,1),(.10,.84)],(99,146,143,72))
  poly([(.66,0),(1,0),(1,1),(.76,1),(.70,.59)],(19,40,46,78))
  stitches([(.47,.02),(.485,.29),(.465,.6),(.50,.97)],(176,165,132,145),.005)
  if tag=='coat':
   for yy in [.25,.36,.48,.61]:d.ellipse((.49*w,yy*h,.516*w,(yy+.029)*h),fill=(201,153,78,240))
   stitches([(.20,.60),(.35,.60),(.37,.80),(.19,.81),(.20,.60)],(162,173,148,175),.008)
   poly([(0,.88),(.30,.92),(.58,.90),(1,.94),(1,1),(0,1)],(35,58,55,95))
  else:
   poly([(0,.85),(.49,.84),(1,.88),(1,1),(0,1)],(151,117,69,125))
   stitches([(0,.87),(.45,.88),(1,.89)],wide=.013)
 elif tag in ('cape','hood'):
  poly([(.06,0),(.32,0),(.41,.55),(.32,1),(.18,1),(.23,.62)],(242,185,94,80))
  poly([(.45,0),(.57,0),(.72,.42),(.65,1),(.54,1),(.59,.55)],(102,62,28,82))
  if tag=='cape':
   for xx in [.045,.95]:
    stitches([(xx,.03),(xx+.005,.47),(xx,.96)],(230,203,151,230),.018,.073)
   stitches([(.04,.94),(.3,.952),(.72,.941),(.96,.956)],(235,211,160,230),.018,.075)
   poly([(.22,.65),(.34,.64),(.37,.77),(.24,.80)],(119,76,39,95))
   stitches([(.22,.65),(.34,.64),(.37,.77),(.24,.80),(.22,.65)],wide=.007)
  else:
   stitches([(.48,.03),(.46,.43),(.50,.98)],(218,182,121,215),.011,.05)
   path([(0,.91),(.48,.88),(1,.91)],(131,88,48,180),.029)
 elif tag=='cape_edge':
  poly([(0,.12),(1,.12),(1,.79),(0,.83)],(239,191,111,210))
  for j in range(19):path([((j+.15)/19,.45),((j+.73)/19,.51)],(238,211,157,225),.13)
 elif tag=='skin':
  # Uneven lower cheek pigment and shaded jaw, no duplicated face printed into clothing.
  poly([(0,.65),(.2,.62),(.48,.79),(.71,.62),(1,.68),(1,1),(0,1)],(119,72,53,60))
  for xx in [.34,.64]:
   tint=Image.new('RGBA',(w,h));p=ImageDraw.Draw(tint);p.ellipse(((xx-.13)*w,.37*h,(xx+.13)*w,.70*h),fill=(222,143,108,125));mark.alpha_composite(tint.filter(ImageFilter.GaussianBlur(6)))
 elif tag=='bag':
  poly([(0,.05),(1,.03),(1,.51),(.64,.62),(.27,.55),(0,.53)],(202,166,104,150))
  stitches([(.02,.52),(.26,.55),(.63,.62),(.98,.52)],(240,207,152,240),.013)
  stitches([(.16,.09),(.17,.88)],wide=.01);stitches([(.83,.09),(.81,.91)],wide=.01)
  poly([(.42,.63),(.58,.63),(.58,.85),(.42,.85)],(88,91,72,180))
 elif tag in ('boot','pants','glove'):
  poly([(.04,.16),(.29,.12),(.43,.78),(.28,.98),(.05,.91)],(149,122,81,64))
  stitches([(.25,.02),(.22,.43),(.26,.96)],(169,144,111,180),.009)
  if tag=='boot':
   for yy in [.27,.78,.94]:path([(0,yy),(.45,yy+.015),(1,yy)],(58,47,35,145),.052)
 elif tag=='strap':
  for yy in [.19,.81]:stitches([(0,yy),(1,yy)],(203,165,104,245),.022,.043)
 elif tag=='rope':
  for j in range(16):path([(j/15,.0),((j+.75)/15,1)],(110,88,56,145),.06)
 elif tag=='sole':
  for j in range(5):
   for i in range(6):poly([(i/6,j/5),(i/6+.12,j/5),(i/6+.10,j/5+.13),(i/6-.012,j/5+.13)],(97,85,63,205))
 elif tag=='brass':
  poly([(0,0),(.3,0),(.72,1),(.4,1)],(227,188,108,150))
  for i in range(6):path([(.17+i*.12,.42),(.20+i*.12,.37)],(103,119,87,135),.012)
 elif tag in ('lining','trim'):
  for yy in [.15,.83]:stitches([(0,yy),(1,yy)],(226,198,143,200),.012)
 im.alpha_composite(mark); rgb=im.convert('RGB')
 # Extend each island's painted edges by four texels to prevent seam bleed.
 def pad(dst,img):
  arr=np.pad(np.asarray(img),((4,4),(4,4),(0,0)),mode='edge');dst.paste(Image.fromarray(arr),(x-4,y-4))
 pad(a,rgb); orm=Image.new('RGB',(w,h),(250,rough[tag],160 if tag=='brass' else 0));pad(o,orm)
a.save(ROOT/'textures/albedo.png',compress_level=8)
a.save(ROOT/'textures/albedo.jpg',quality=86,subsampling=1,optimize=True)
o.resize((512,512),Image.Resampling.LANCZOS).save(ROOT/'textures/orm.png',compress_level=9)
