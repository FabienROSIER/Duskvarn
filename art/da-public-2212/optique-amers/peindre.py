from PIL import Image,ImageDraw
from pathlib import Path
p=Path(__file__).parent
im=Image.new('RGB',(128,128),'#e9b86c');d=ImageDraw.Draw(im)
d.rounded_rectangle((7,6,120,121),radius=8,fill='#f7d88e')
d.polygon([(14,15),(42,11),(42,116),(16,119)],fill='#fff0b0')
d.polygon([(80,10),(101,14),(101,117),(90,119)],fill='#efbb71')
d.rectangle((7,6,120,11),fill='#c88a50');d.rectangle((7,117,120,121),fill='#d99955')
im=im.resize((256,256),Image.Resampling.BICUBIC)
im.save(p/'atlas.png')
