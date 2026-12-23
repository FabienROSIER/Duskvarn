from PIL import Image,ImageDraw
from pathlib import Path
p=Path(__file__).parent
im=Image.new('RGB',(256,128),'#397c78');d=ImageDraw.Draw(im)
# broad painted colour fields matching the design, not random noise
d.polygon([(0,0),(184,0),(184,35),(130,46),(55,39),(0,52)],fill='#3c7779')
d.polygon([(0,34),(68,41),(130,46),(184,30),(184,85),(105,83),(0,88)],fill='#77b8a7')
d.polygon([(0,85),(78,78),(184,86),(184,128),(0,128)],fill='#d3d9b2')
d.polygon([(0,78),(80,70),(176,75),(184,85),(0,86)],fill='#96bfa7')
d.ellipse((25,57,38,70),fill='#f3d9a0');d.ellipse((28,59,35,67),fill='#26353a');d.ellipse((29,59,31,61),fill='#fff5d6')
d.arc((35,45,58,87),277,83,fill='#4d8580',width=3)
for x in [65,84,103,122,141]:
 d.line((x,62,x+8,59),fill='#a9d8bd',width=3)
d.rectangle((199,0,255,128),fill='#4a8f8b')
d.polygon([(200,22),(255,2),(255,20),(200,44)],fill='#81b5a0')
d.polygon([(200,99),(255,117),(255,128),(200,113)],fill='#34666c')
im.save(p/'atlas.png')
