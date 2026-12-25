from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
import json, numpy as np
p=Path(__file__).resolve().parent;src=p.parent/'dusk-massif-overview-proof-25dec/browser/sealed'
j=json.load(open(p/'surface-preview-v2.json'));edge=json.load(open(p/'edge-recon.json'))
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def F(size,b=False):return ImageFont.truetype(bold if b else font,size)
bg=(20,35,45);paper=(225,235,238);muted=(166,193,203);gold=(242,195,112)
def txt(d,xy,t,size=15,b=False,col=paper):d.text(xy,t,font=F(size,b),fill=col)
def wrap(d,x,y,text,maxwidth,size=15,col=paper):
 words=text.split();line=''
 for w in words:
  candidate=(line+' '+w).strip()
  if d.textlength(candidate,font=F(size))>maxwidth:
   txt(d,(x,y),line,size,col=col);y+=size+5;line=w
  else:line=candidate
 txt(d,(x,y),line,size,col=col);return y+size+5
def place(im,x,y,img,w,h):
 img=img.copy();img.thumbnail((w,h),Image.Resampling.LANCZOS);im.paste(img,(x,y));return img.size
def analytic(k,v):
 z=j[k];a=np.array(z[v],dtype=np.uint8).reshape(z['ny'],z['nx'],3);return Image.fromarray(a)
def frame(d,x,y,w,h):d.rectangle((x,y,x+w-1,y+h-1),outline=(91,129,143),width=1)
im=Image.new('RGB',(1160,1045),bg);d=ImageDraw.Draw(im)
txt(d,(22,16),'MASSIF  /  Finition matière neige & ardoise',25,True);txt(d,(22,50),'PLAN PROSPECTIF • géométrie native conservée • pas de texture finale ni de capture retouchée',13,col=gold)
txt(d,(22,78),'1. Jeu réel actuel (Chrome)',18,True)
wide=Image.open(src/'camp-vue-montagne.png');portrait=Image.open(src/'combe-montagne-320.png')
w,h=place(im,22,104,wide,510,340);frame(d,22,104,w,h)
w,h=place(im,544,104,portrait,148,301);frame(d,544,104,w,h)
y=wrap(d,705,109,'Camp épuisé : neige et roche distinctes, relief encore trop lisse. Combe vivante : modèles existants lisibles, blanc homogène.',424,16)
y=wrap(d,705,y+8,'Objectif : détail de matière matte stylisée à échelle monde, sans faux rocher, sans faux sentier, sans changement de neige thermique.',424,16)
txt(d,(22,454),'2. Comparaison analytique même caméra et mêmes triangles (pas WebGL)',18,True)
txt(d,(22,480),'Pigment actuel • éclairage approximatif commun',14,col=muted);txt(d,(592,480),'Proposition • multiplicateurs matière seulement',14,col=gold)
for x,k in [(22,'baseline'),(592,'candidate')]:
 im.paste(analytic('campWide',k).resize((546,357),Image.Resampling.BILINEAR),(x,505));frame(d,x,505,546,357)
txt(d,(22,875),'3. Swatches conceptuelles 16 m (pas des assets Blender finaux)',17,True)
for x,k in [(22,'snow'),(202,'rock')]:
 z=j['swatches'][k];img=Image.fromarray(np.array(z['arr'],dtype=np.uint8).reshape(z['h'],z['w'],3));im.paste(img.resize((145,125),Image.Resampling.BILINEAR),(x,899));frame(d,x,899,145,125)
 txt(d,(x,1026),'Neige tassée' if k=='snow' else 'Ardoise fendue',13,b=True)
y=wrap(d,382,899,'Neige : grain doux et rides irrégulières (0,898–1,095). Ardoise : clivages brisés, matière mate (0,839–1,163).',745,14)
y=wrap(d,382,y+5,'À fabriquer uniquement après accord : deux swatches originales Blender, raccords sans couture, albédo multiplicatif neutralisé, UV monde stable. Normal légère éventuelle, sans déplacement.',745,14)
wrap(d,382,y+5,'39 896 rayons réels : mêmes hits, couleur de base inchangée ; moyenne du facteur 0,995 camp / 0,996 combe. Cette planche n’est pas un rendu du jeu.',745,13,muted)
im.save(p/'surface-planche.png')
# Edge board from actual capture and native ray error matrices
im=Image.new('RGB',(1140,560),bg);d=ImageDraw.Draw(im)
txt(d,(20,15),'MASSIF  /  Diagnostic bord anguleux du relief',25,True);txt(d,(20,48),'Rayons reconstruits depuis la caméra réelle du screenshot • pas de correction de gameplay',13,col=gold)
crop=wide.crop((0,595,124,711)).resize((300,280),Image.Resampling.NEAREST);im.paste(crop,(20,103));frame(d,20,103,300,280);txt(d,(20,77),'Crop PNG réel (×2,4)',15,True)
pts=edge['samples'];xs=sorted({q['x'] for q in pts});ys=sorted({q['y'] for q in pts});mx=max(q['nativeError'] if q['nativeError']>0 else -q['nativeError'] for q in pts)
def heat(kind):
 a=np.zeros((len(ys),len(xs),3),np.uint8)
 for q in pts:
  ix=xs.index(q['x']);iy=ys.index(q['y']);err=abs(q['near']['nativeError']) if kind=='near' and q['near'] else abs(q['nativeError'])
  t=min(1,err/.47);a[iy,ix]=[int(25+230*t),int(75+85*(1-t)),int(125-75*t)]
 return Image.fromarray(a).resize((300,280),Image.Resampling.NEAREST)
for x,k,title in [(356,'old','LOD distant actuel • erreur h'),(692,'near','Hypothèse tuile 1 m • erreur h')]:
 im.paste(heat(k),(x,103));frame(d,x,103,300,280);txt(d,(x,77),title,15,True)
txt(d,(22,401),'3060/3060 rayons touchent la terre native ; 2225 sur tuile distante 78:-237 (3 m). Aucun trou/mer détecté.',16,True)
txt(d,(22,428),'Erreur absolue h p95 0,374 m → 0,063 m • max 0,470 m → 0,085 m • pente max 1,427',16,col=gold)
txt(d,(1016,114),'Erreur',13,col=muted);txt(d,(1016,136),'0 m',13,col=muted);d.rectangle((1016,154,1085,168),fill=(25,160,125));txt(d,(1016,181),'0,47 m',13,col=muted);d.rectangle((1016,199,1085,213),fill=(255,75,50));
wrap(d,22,464,'Hypothèse de précision visuelle seulement : cette tuile passerait de 188 à 901 triangles (+713). Garder couture partagée, physique et LOD stables, ne pas couvrir l’artefact avec matière. La tuile 1 m est une sonde analytique, pas un nouveau mesh runtime.',1085,14)
im.save(p/'edge-planche.png')
