from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
D=Path(__file__).parent;raw=Image.open(D/'studio-natif-v2.png').convert('RGB');assert raw.size==(844,390)
out=Image.new('RGB',(800,316),(25,39,42));draw=ImageDraw.Draw(out);font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14);bold=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18);draw.text((18,10),'STUDIO BLENDER / vrais skins, poses et GLB / crops 80×100, sans resize',font=bold,fill=(229,215,179))
xs=[188,344,500,656];ys=[122,248];labels=['I courant –0°','I v2 B –10°','II courant –0°','II v2 B –10°']
for j,x in enumerate(xs):
 draw.text((40+j*190,44),labels[j],font=font,fill=(226,212,175))
 for i,y in enumerate(ys):
  crop=raw.crop((x-40,y-50,x+40,y+50));assert crop.size==(80,100);out.paste(crop,(40+j*190,70+i*114))
draw.text((18,298),'Ligne 1 face / ligne 2 est • éclairage studio, pas rendu jeu.',font=font,fill=(189,204,190));out.save(D/'studio-crops-v2.png')
