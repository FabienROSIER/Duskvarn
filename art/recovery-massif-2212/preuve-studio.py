from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
D=Path(__file__).resolve().parent
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
im=Image.new('RGB',(1260,680),'#e1e6e2');d=ImageDraw.Draw(im);d.rectangle((0,0,1260,80),fill='#243d43')
d.text((24,16),'DUSKVARN • MASSIF — GLB EXACTS RECONSTRUITS',font=ImageFont.truetype(bold,26),fill='#fff5d6')
d.text((26,52),'Rendus Blender frais, deux relevés du relief local. Aucun gameplay démontré ici.',font=ImageFont.truetype(font,15),fill='#d1e1dc')
items=[
 ('Traîneau • proue ocre',D/'traineau/apercu-avant.png','1798 tris / 133260 o • +Z avant'),
 ('Abri • graine 42, ouest yaw0',D/'abri-alpin/42-west-apercu.png','2.444 / 2.185 / 2.939 / 2.704 m'),
 ('Abri • graine 233, est yaw0,8',D/'abri-alpin/233-east-apercu.png','2.709 / 2.190 / 3.162 / 2.620 m')]
for i,(title,path,sub) in enumerate(items):
 x=20+i*415;d.text((x,98),title,font=ImageFont.truetype(bold,17),fill='#243d43')
 p=Image.open(path).convert('RGB');p.thumbnail((401,375),Image.Resampling.LANCZOS)
 im.paste(p,(x+(401-p.width)//2,130+(375-p.height)//2))
 d.text((x,516),sub,font=ImageFont.truetype(font,15),fill='#243d43')
img=Image.open(D/'traineau/portrait.png').convert('RGB');w,h=img.size;crop=img.crop((w//2-20,h//2-20,w//2+20,h//2+20))
im.paste(crop,(25,566));im.paste(crop.resize((100,100),Image.Resampling.NEAREST),(76,554))
d.text((190,559),'Mobile studio à taille native (gauche), crop agrandi (droite du crop).',font=ImageFont.truetype(font,17),fill='#243d43')
d.text((190,586),'La luge reste petite ; caméra, cap, pilote et pose à vérifier en jeu.',font=ImageFont.truetype(font,16),fill='#243d43')
d.text((190,612),'4 pieds sur terrain par site : transformations Blender 8/8, toile sans parois.',font=ImageFont.truetype(font,16),fill='#243d43')
im.save(D/'preuve-studio.jpg',quality=88,optimize=True)
