"""Recadrages des rendus Blender, affichage 1:1 et agrandissement entier x3, sans retoucher les pixels."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
D=Path(__file__).parent
def font(sz):
 try:return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',sz)
 except:return ImageFont.load_default()
imgs=[Image.open(D/f).convert('RGB') for f in ('comparatif-normal-jour.png','comparatif-normal-crepuscule.png')]
labels=('Base intacte','I ancien','I nouveau','II ancien','II nouveau');xs=(190,306,422,538,654);ys=(82,185,286)
for zoom in (1,3):
 w=5*(62*zoom+20)+32;h=2*(3*(60*zoom+15)+58)+28
 canvas=Image.new('RGB',(w,h),(26,40,43));draw=ImageDraw.Draw(canvas)
 draw.text((16,8),f'Échelle normale : 1:1 pixels' if zoom==1 else 'Recadrages agrandis ×3 (inspection seulement)',fill='#e2cfac',font=font(17))
 for i,label in enumerate(labels):draw.text((16+i*(62*zoom+20),32),label,fill='#d8c7a7',font=font(11 if zoom==1 else 17))
 for section,im in enumerate(imgs):
  yy=54+section*(3*(60*zoom+15)+58)
  draw.text((16,yy),('Jour studio' if section==0 else 'Crépuscule studio')+' — angles 0° / 90° / 180°',fill='#b8cfbd',font=font(14))
  for j,y in enumerate(ys):
   for i,x in enumerate(xs):
    patch=im.crop((x-31,y-29,x+31,y+31));patch=patch.resize((62*zoom,60*zoom),Image.Resampling.NEAREST)
    canvas.paste(patch,(16+i*(62*zoom+20),yy+22+j*(60*zoom+15)))
 canvas.save(D/f'comparatif-recadrages-x{zoom}.png')
