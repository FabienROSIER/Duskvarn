"""Original painted salt wear, slate and matte amber from planche .124.
Existing UV placement unchanged. No image projection or emissive texture.
"""
from pathlib import Path
from math import sin,cos,pi
import sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parents[1]/'fend-sel'))
from atlas_layout import SIZE,TILES
palette={'crown':(91,106,121),'flank':(83,98,113),'claw':(115,130,140),'leg':(94,114,127),'joint':(68,78,77),'belly':(44,58,65),'salt':(205,190,157),'eye':(195,153,83),'moss':(84,99,67),'dark':(36,49,57)}
rough={'crown':221,'flank':225,'claw':210,'leg':218,'joint':233,'belly':232,'salt':237,'eye':188,'moss':240,'dark':233}
a=Image.new('RGB',(SIZE,SIZE),(53,66,72));orm=Image.new('RGB',(SIZE,SIZE),(250,225,0))
def pack(dst,img,x,y):
 arr=np.pad(np.asarray(img),((4,4),(4,4),(0,0)),mode='edge');dst.paste(Image.fromarray(arr),(x-4,y-4))
for tag,(x,y,w,h) in TILES.items():
 U=np.linspace(0,1,w)[None,:];V=np.linspace(0,1,h)[:,None]
 # Broad painted tonal brush folds, quiet mineral grain, not pixels from an input.
 tone=1+.036*np.sin(7.7*U+3.3*V)+.026*np.cos(5.8*V-4.1*U)+.012*np.sin(38*U+29*V)
 rgb=np.clip(np.array(palette[tag])[None,None,:]*tone[:,:,None],0,255).astype('uint8')
 im=Image.fromarray(rgb).convert('RGBA');ol=Image.new('RGBA',(w,h));d=ImageDraw.Draw(ol)
 def line(coords,c,width):
  d.line([(round(u*w),round(v*h)) for u,v in coords],fill=c,width=max(1,round(width*min(w,h))),joint='curve')
 def poly(coords,c):d.polygon([(round(u*w),round(v*h)) for u,v in coords],fill=c)
 if tag=='crown':
  for coords,c in [
   ([(.015,.07),(.22,.12),(.32,.41),(.25,.66),(.02,.71)],(30,46,62,45)),
   ([(.58,.08),(.78,.13),(.9,.34),(.84,.52),(.63,.56)],(151,164,166,65)),
   ([(.15,.76),(.35,.70),(.40,.95),(.20,1)],(141,152,149,55)),
   ([(.63,.69),(.86,.62),(.99,.81),(.86,.96),(.72,.92)],(30,47,64,44))]:poly(coords,c)
  # The same painted field continues over all three stone plaques.
  p=[(.45,0),(.437,.09),(.472,.19),(.482,.28),(.455,.40),(.493,.48),(.528,.56),(.546,.67),(.509,.76),(.537,.87),(.523,1)]
  line(p,(174,165,139,185),.092);line(p,(219,204,166,240),.051)
  line([(.51,.52),(.57,.48),(.63,.43)],(194,180,153,180),.018)
  line([(.53,.87),(.59,.92),(.62,.97)],(186,171,145,180),.016)
  for p in [[(.07,.31),(.20,.30),(.26,.27),(.32,.28)],[(.65,.22),(.73,.29),(.85,.30)],[(.59,.81),(.68,.78),(.81,.83)]]:
   line(p,(39,53,65,135),.012);line([(u+.006,v-.006) for u,v in p],(156,164,158,150),.008)
  poly([(.0,.83),(.11,.77),(.22,.88),(.18,1),(0,1)],(94,107,70,140));poly([(.84,.88),(.98,.78),(1,1),(.86,1)],(92,103,67,125))
 elif tag=='claw':
  # Pale mineral abrasion as a wide irregular bevel; visible in dim light,
  # not a luminous outline and not a damage-state texture.
  poly([(.00,.0),(.38,.05),(.46,.31),(.37,.63),(.23,.84),(.0,.91)],(158,168,164,180))
  poly([(.65,.04),(.87,.08),(1,.22),(1,.68),(.82,.61),(.77,.38)],(137,151,151,145))
  poly([(.0,.74),(.19,.69),(.38,.78),(.63,.70),(1,.78),(1,.94),(.73,.90),(.41,.96),(.19,.87),(0,.92)],(192,180,151,185))
  line([(.18,.28),(.30,.37),(.29,.53),(.44,.60)],(53,75,86,145),.018)
  line([(.192,.28),(.312,.37),(.302,.53),(.452,.60)],(169,180,176,200),.010)
 elif tag=='leg':
  poly([(.0,.05),(.32,.04),(.42,.22),(.33,.74),(.12,.94),(0,.88)],(153,164,161,145))
  poly([(.73,.1),(1,.10),(1,.88),(.86,.87),(.74,.44)],(57,78,93,125))
  poly([(0,.13),(.4,.09),(.7,.12),(1,.08),(1,.22),(.55,.24),(0,.21)],(183,176,151,160))
  line([(.14,.68),(.26,.57),(.28,.34)],(61,82,94,155),.017)
 elif tag=='joint':
  for j in range(7):
   yy=(j+.4)/7;line([(0,yy),(.46,yy+.018),(1,yy-.01)],(37,47,51,155),.048)
   line([(0,yy-.018),(.46,yy),(1,yy-.025)],(119,139,130,112),.019)
 elif tag=='flank':
  poly([(0,0),(.20,.02),(.42,.14),(.61,.1),(1,.16),(1,.31),(.72,.27),(.38,.31),(0,.24)],(167,171,156,150))
  poly([(0,.71),(.23,.70),(.30,.83),(.50,.76),(.64,1),(0,1)],(94,103,66,136))
 elif tag=='salt':
  poly([(.0,.18),(.3,.14),(.62,.23),(1,.11),(1,.71),(.64,.78),(.35,.66),(0,.75)],(232,220,190,185))
  line([(0,.34),(.3,.31),(.57,.39),(1,.31)],(158,150,127,110),.035)
 elif tag=='eye':
  # Amber mineral pupil painted on the outer rounded eye; no luminous pixels.
  d.ellipse((.20*w,.12*h,.82*w,.88*h),fill=(217,167,85,220))
  poly([(.47,.12),(.62,.18),(.67,.44),(.59,.69),(.45,.87),(.39,.68),(.36,.40)],(71,62,48,245))
  poly([(.25,.16),(.37,.13),(.41,.30),(.30,.39)],(232,194,130,200))
 elif tag=='moss':
  poly([(.02,.17),(.2,.09),(.41,.31),(.35,.55),(.12,.6)],(115,124,82,180))
  poly([(.52,.46),(.7,.25),(.91,.39),(.86,.83),(.62,.86)],(111,123,77,145))
 elif tag in ['belly','dark']:
  for j in range(7):
   yy=(j+.4)/7
   line([(0,yy),(.45,yy+.02),(1,yy-.015)],(27,40,45,165),.032)
   line([(0,yy-.016),(.45,yy+.002),(1,yy-.028)],(102,121,119,85),.016)
 im.alpha_composite(ol);pack(a,im.convert('RGB'),x,y)
 # Matte rough materials, no metallic/emission. Restrained occlusion paint on true joints.
 AO=237 if tag in ('joint','dark','belly') else 250
 pack(orm,Image.new('RGB',(w,h),(AO,rough[tag],0)),x,y)
a.save(ROOT/'textures/albedo.png',compress_level=8)
a.save(ROOT/'textures/albedo.jpg',quality=87,subsampling=1,optimize=True)
orm.resize((256,256),Image.Resampling.LANCZOS).save(ROOT/'textures/orm.png',compress_level=9)
