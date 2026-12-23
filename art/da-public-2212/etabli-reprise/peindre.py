"""Original matte wood, hemp and flint painted for the sealed .125 board.
Same twelve UV islands, 768×384, colors not sampled from the historical atlas.
"""
from pathlib import Path
from math import sin,cos,pi
import random
import numpy as np
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parent
W,H=192,128
tiles=['plateau','pied','boisclair','patine','fil','filbout','bout','fer','silex','manche','noeud','clou']
colors={'plateau':(157,102,57),'pied':(113,76,49),'boisclair':(191,137,82),'patine':(67,102,95),'fil':(203,169,108),'filbout':(209,178,113),'bout':(139,96,60),'fer':(96,116,124),'silex':(97,120,134),'manche':(121,85,53),'noeud':(201,169,105),'clou':(115,135,139)}
atlas=Image.new('RGB',(768,384))
for i,name in enumerate(tiles):
 u=np.linspace(0,1,W)[None,:];v=np.linspace(0,1,H)[:,None]
 tone=1+.038*np.sin(7*u+5*v)+.025*np.cos(9*v-3*u)+.014*np.sin(60*v+2*u)
 rgb=np.clip(np.array(colors[name])[None,None,:]*tone[:,:,None],0,255).astype('uint8')
 im=Image.fromarray(rgb).convert('RGBA');ol=Image.new('RGBA',(W,H));d=ImageDraw.Draw(ol)
 def path(coords,c,width):
  d.line([(round(x*W),round(y*H)) for x,y in coords],fill=c,width=max(1,round(width*min(W,H))),joint='curve')
 def poly(coords,c):
  d.polygon([(round(x*W),round(y*H)) for x,y in coords],fill=c)
 if name in ['plateau','pied','boisclair','patine','manche']:
  for k in range(22):
   rng=random.Random(547+i*41+k);v0=(k+.5)/22;u0=rng.uniform(-.08,.35);length=rng.uniform(.35,.8)
   pts=[(u0,v0),(u0+length*.28,v0-.012),(u0+length*.65,v0+.016),(u0+length,v0-.005)]
   path(pts,(67,43,32,70 if k%3 else 105),.009)
   if k%2==0:path([(x,y+.009) for x,y in pts],(235,181,113,68),.006)
  for xx,yy in [(.26,.35),(.73,.73)]:
   d.ellipse(((xx-.022)*W,(yy-.012)*H,(xx+.022)*W,(yy+.012)*H),fill=(85,55,33,130))
   d.arc(((xx-.09)*W,(yy-.04)*H,(xx+.085)*W,(yy+.04)*H),0,340,fill=(79,51,33,95),width=2)
  if name=='patine':
   poly([(0,.03),(.42,.08),(.60,.04),(1,.1),(1,.14),(.54,.12),(.37,.17),(0,.12)],(155,110,65,135))
   poly([(0,.88),(.45,.91),(.55,.85),(1,.95),(1,1),(0,1)],(146,102,65,150))
  elif name=='manche':
   # Grip at lower end of the existing tool UV, a worn blue-green band.
   poly([(0,.70),(.30,.69),(.70,.72),(1,.71),(1,1),(0,1)],(57,90,82,196))
   path([(0,.71),(1,.71)],(177,152,104,205),.026)
   path([(0,.93),(1,.93)],(191,165,112,218),.022)
  elif name=='boisclair':
   poly([(0,.04),(.38,.08),(.76,.03),(1,.07),(1,.18),(.53,.14),(.26,.21),(0,.16)],(235,180,112,90))
 elif name in ['fil','noeud']:
  for k in range(12):
   yy=(k+.35)/12;path([(0,yy),(.45,yy+.012),(1,yy-.014)],(134,98,53,210),.023)
   path([(0,yy-.018),(.45,yy-.006),(1,yy-.032)],(242,213,151,220),.020)
   for j in range(16):
    xx=(j+.25)/16;path([(xx,yy+.003),(xx+.037,yy+.027)],(230,207,149,130),.008)
 elif name in ['filbout','bout']:
  for j in range(1,10):
   rr=j*.050;coords=[(.5+rr*cos(k*2*pi/90),.5+rr*sin(k*2*pi/90)) for k in range(91)]
   path(coords,(107,78,44,175),.018)
  d.ellipse((.44*W,.44*H,.56*W,.56*H),fill=(104,74,42,220))
  if name=='filbout':path([(.5,.5),(.63,.56),(.72,.62)],(241,213,145,205),.027)
 elif name=='silex':
  poly([(0,.02),(.46,.04),(.62,.29),(.38,.47),(0,.42)],(167,181,177,190))
  poly([(.55,.31),(1,.24),(1,.91),(.68,.98),(.48,.70)],(61,78,92,160))
  path([(.22,.15),(.38,.30),(.30,.48),(.44,.63)],(51,69,78,170),.017)
  path([(.232,.15),(.392,.30),(.312,.48),(.452,.63)],(187,196,188,175),.009)
 else:
  poly([(0,.04),(.28,.05),(.56,.22),(.48,.61),(.23,.88),(0,.91)],(174,183,174,165))
  path([(0,.17),(.55,.21),(1,.16)],(199,202,181,160),.025)
  path([(.33,.68),(.45,.61),(.50,.54)],(55,78,85,170),.017)
 im.alpha_composite(ol);atlas.paste(im.convert('RGB'),((i%4)*W,(i//4)*H))
atlas.save(ROOT/'textures/albedo.png',compress_level=8)
atlas.save(ROOT/'textures/albedo.jpg',quality=86,subsampling=0,optimize=True)
