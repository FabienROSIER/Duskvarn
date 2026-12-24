"""Original UI design boards, not runtime screenshots or asset renders."""
from pathlib import Path
from html import escape
from math import ceil
C={'bg':'#29484b','glass':'#15292c','line':'#637d76','ink':'#162a2d','foam':'#f0eedf','muted':'#a7bbb5','brass':'#e4a64a','light':'#f5cf82','btn':'#273f40','disabled':'#314447','paper':'#f5e6bf','paperink':'#132834','rust':'#953614','verdigris':'#165952','hair':'#a28b60'}
SYMS={
'D':'M2 7 12 2 22 7 12 12 2 7ZM2 7V10L12 15 22 10V7M5 12V22M19 12V22M12 15V23M3 5V2M21 5V2',
'L':'M2 7 9 3 15 6 22 10 15 14 9 11 2 7ZM9 3V11M15 6V14M2 7V10L15 17 22 13V10M4 12V21M13 16V23M20 15V22',
'B':'M2 21H6V18H10V15H14V12H18V9H22M2 21V23H22M6 18V22M14 12V22M4 16 20 4M4 16V21M20 4V9',
'H':'M2 16H6V13H10V10H14V7H18V4H22M2 16V19H6V16H10V13H14V10H18V7H22V4M4 19V23M12 12V23M20 7V23M4 11 20 0M4 11V16M20 0V4'}
labels={'D':'Dalle D','L':'Palier L','B':'Volée basse B','H':'Volée haute H'}
details={'D':'Indépendante · cap fermé','L':'Indépendant · 2 caps','B':'Dépend de L','H':'Dépend de D + L'}
class Draw:
 def __init__(self): self.a=[]
 def add(self,s): self.a.append(s)
 def rect(self,x,y,w,h,fill,stroke='none',r=5,sw=1,dash=''):
  self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>')
 def text(self,x,y,s,size=13,color=None,weight=500,anchor='start',serif=False):
  self.add(f'<text x="{x}" y="{y}" fill="{color or C["foam"]}" font-family="{"Georgia, serif" if serif else "DejaVu Sans, sans-serif"}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}">{escape(s)}</text>')
 def icon(self,x,y,id,size=24,color=None):
  self.add(f'<use href="#plan-j6-{id.lower()}" x="{x}" y="{y}" width="{size}" height="{size}" color="{color or C["light"]}"/>')
 def btn(self,x,y,w,label,disabled=False,primary=False,paper=False,icon=None):
  h=44;fill=C['disabled'] if disabled else (C['verdigris'] if paper else C['brass'] if primary else C['btn'])
  if paper and disabled:fill='#d8c79c'
  line=C['rust'] if paper and disabled else C['line']
  self.rect(x,y,w,h,fill,line,5,1,'4 3' if disabled else '')
  color='#6e482b' if paper and disabled else C['muted'] if disabled else C['ink'] if primary else C['foam']
  if icon:self.icon(x+7,y+10,icon,24,color);self.text(x+37,y+27,label,12,color,700)
  else:self.text(x+w/2,y+27,label,12,color,700,'middle')
 def canvas(self,w,h,label):
  self.rect(0,0,w,h,C['bg'],r=0)
  # Illustrative scene placeholder strictly not asset/render.
  self.add(f'<path d="M0 {h*.58} Q {w*.31} {h*.45} {w*.57} {h*.67} T {w} {h*.52} V{h}H0Z" fill="#49645c" opacity=".58"/>')
  for j in range(3):
   self.add(f'<path d="M0 {h*.60+j*20} Q {w*.35} {h*.40+j*20} {w*.70} {h*.63+j*20} T {w} {h*.55+j*20}" fill="none" stroke="#6c8473" stroke-width="1" opacity=".35"/>')
  if w<=320:self.text(w/2,30,label,12,C['muted'],700,'middle')
 def header(self,x,y,w,title,sub=None,paper=False):
  fill=C['paperink'] if paper else C['foam']
  self.text(x,y,title,16,fill,700,serif=paper)
  if sub:self.text(x,y+21,sub,11,C['rust'] if paper else C['muted'],600)
 def card(self,x,y,w,h,id,detail,disabled=False):
  self.rect(x,y,w,h,C['disabled'] if disabled else C['btn'],C['line'],5,1,'4 3' if disabled else '')
  self.icon(x+8,y+5,id,20)
  self.text(x+40,y+20,labels[id],12,C['foam'],700)
  self.text(x+8,y+h-9,detail,10,C['muted'] if disabled else C['light'],600)
 def preview_symbol(self,x,y,w,h,id='D'):
  self.rect(x,y,w,h,'#183338','#56756e',6)
  size=min(88,h-32);self.icon(x+w/2-size/2,y+(h-20-size)/2,id,size)
  self.btn(x+8,y+8,44,'‹');self.btn(x+w-52,y+8,44,'›')
  self.text(x+w/2,y+h-11,'Schéma de pose · non rendu',10,C['muted'],500,'middle')
 def paper_card(self,x,y,w,h,id='B',title='Volée basse B · pose-N',info='Retrait : devis natif exact'):
  self.rect(x,y,w,h,'#f8edce',C['hair'],5)
  self.icon(x+8,y+8,id,24,C['verdigris'])
  self.text(x+40,y+24,title,13,C['paperink'],700)
  self.text(x+8,y+44,info,11,C['verdigris'],600)
 def svg(self,w,h,title):
  defs=''.join(f'<symbol id="plan-j6-{k.lower()}" viewBox="0 0 24 24"><path d="{v}" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></symbol>' for k,v in SYMS.items())
  return f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><title>{escape(title)}</title><defs>{defs}</defs>'+''.join(self.a).replace('href="#plan-','xlink:href="#plan-')+'</svg>'
def portrait(d,mode):
 w,h=320,480;d.canvas(w,h,'LAB · planche UI statique')
 if mode==0:
  d.btn(8,16,44,'‹');d.btn(268,16,44,'›')
  d.rect(8,70,304,402,C['glass'],C['line']);d.header(18,91,284,'Structure et planchers','Mezzanine · éléments séparés')
  d.btn(18,119,284,'Structure et planchers ▾')
  for i,id in enumerate('DLBH'):d.card(18,170+i*53,284,49,id,details[id],id in 'BH')
  d.text(18,396,'Devis calculé uniquement après sélection.',11,C['muted'])
  d.btn(18,420,137,'Fermer');d.btn(163,420,139,'Plan sélectionné',True)
 elif mode==1:
  d.preview_symbol(8,39,304,99)
  d.rect(8,144,304,328,C['glass'],C['line']);d.header(18,164,284,'Dalle D · nouvelle référence','Sol sec · exemple P1a plat G=2')
  d.btn(18,192,138,'Fixe');d.btn(164,192,138,'Pied de volée')
  d.text(18,251,'Sac : bois 18 · pierre 4',13,C['foam'],700);d.text(18,269,'Atelier : planches 2 · corde 1',13,C['foam'],700)
  d.text(18,288,'4 P28 · G lu au sol · aucun accès haut',10,C['muted'])
  d.text(18,307,'Cap avant fermé · pas de volée posée',11,C['light'])
  d.btn(18,317,138,'Pivoter');d.btn(164,317,138,'Changer de plan')
  d.text(18,382,'Devis LAB seulement · aucun débit',12,C['light'],700)
  d.btn(18,420,138,'Fermer');d.btn(164,420,138,'Poser ici',True)
 else:
  d.rect(8,8,304,464,C['paper'],C['hair']);d.header(18,30,284,'Carnet · Camp',None,True);d.btn(258,15,44,'×',paper=True)
  d.text(18,65,'Réf. j6-N · D/L/B · L plus bas',11,C['paperink'],700)
  
  for i,tab in enumerate(['Outils','Établi','Survie','Camp']):d.btn(18+i*72,75,68,tab,paper=True)
  d.paper_card(18,128,284,56,'D','Dalle D · pose-N','Cap selon membres réellement payés')
  d.paper_card(18,190,284,56,'B','Volée basse B · pose-M','Dépend de L · dernière issue ?')
  d.text(18,267,'Démontage de B',14,C['paperink'],700)
  d.text(18,287,'Facture enregistrée → sac / atelier',11,C['verdigris'])
  d.text(18,305,'Ex. plat : 6 bois · 4 pierre',12,C['paperink'],700)
  d.text(18,321,'3 planches · 1 corde',12,C['paperink'],700)
  d.text(18,348,'Ex. refus natif : dernier accès condamné.',11,C['rust'],700)
  d.btn(18,360,284,'Confirmer le démontage',True,paper=True)
  d.btn(18,420,284,'Annuler',paper=True)
def wide(d,mode,w,h):
 d.canvas(w,h,'LAB · planche UI statique')
 landscape=w<1000
 panel=344 if landscape else 378
 left=10 if landscape else 18
 top=12 if landscape else 80
 ph=h-top-12
 x=left;y=top
 if mode==0:
  d.rect(x,y,panel,ph,C['glass'],C['line']);d.header(x+10,y+22,panel-20,'Structure et planchers','Mezzanine · éléments séparés')
  d.btn(x+10,y+52,panel-20,'Structure et planchers ▾')
  cy=y+104;cw=(panel-26)//2
  for i,id in enumerate('DLBH'):
   d.card(x+10+(i%2)*(cw+6),cy+(i//2)*62,cw,56,id,details[id],id in 'BH')
  d.text(x+10,cy+143,'B exige L · H exige D + L',11,C['light'],600)
  d.text(x+10,cy+161,'Devis natif à la sélection.',11,C['muted'])
  d.btn(x+10,y+ph-54,panel-20,'Fermer')
  d.preview_symbol(x+panel+15,top+30,w-x-panel-35,h-top-110)
 elif mode==1:
  d.rect(x,y,panel,ph,C['glass'],C['line']);d.header(x+10,y+22,panel-20,'Dalle D · nouvelle référence','Sol sec · exemple P1a plat G=2')
  cw=(panel-26)//2;d.btn(x+10,y+54,cw,'Fixe');d.btn(x+16+cw,y+54,cw,'Pied de volée')
  d.text(x+10,y+117,'Sac : bois 18 · pierre 4',13,C['foam'],700);d.text(x+10,y+137,'Atelier : planches 2 · corde 1',13,C['foam'],700)
  d.text(x+10,y+158,'4 P28 · G réel lu au sol',12,C['muted'])
  d.text(x+10,y+179,'Cap avant fermé · aucun accès haut',11,C['light'])
  d.text(x+10,y+201,'Devis LAB · aucun matériau débité',11,C['light'],700)
  d.btn(x+10,y+213,cw,'Pivoter');d.btn(x+16+cw,y+213,cw,'Changer de plan')
  d.btn(x+10,y+ph-54,cw,'Fermer');d.btn(x+16+cw,y+ph-54,cw,'Poser ici',True)
  d.preview_symbol(x+panel+15,top+30,w-x-panel-35,h-top-110)
 else:
  ww=min(730,w-24);xx=(w-ww)//2;yy=12 if landscape else 58;hh=h-2*yy
  d.rect(xx,yy,ww,hh,C['paper'],C['hair']);d.header(xx+14,yy+24,ww,'Carnet · Camp',None,True);d.btn(xx+ww-58,yy+8,44,'×',paper=True)
  d.text(xx+14,yy+48,'Référence j6-N · D/L/B · L dans la liste défilante',12,C['paperink'],700)
  
  for i,tab in enumerate(['Outils','Établi','Survie','Camp']):d.btn(xx+14+i*148,yy+59,140,tab,paper=True)
  cw=(ww-40)//2
  d.paper_card(xx+14,yy+111,cw,64,'D','Dalle D · pose-N','Cap selon membres réellement payés')
  d.paper_card(xx+26+cw,yy+111,cw,64,'B','Volée basse B · pose-M','Dépend de L · dernière issue ?')
  d.text(xx+14,yy+199,'Démontage de B · facture enregistrée',15,C['paperink'],700)
  d.text(xx+14,yy+220,'Ex. plat : sac +6 bois +4 pierre · atelier +3 planches +1 corde',12,C['verdigris'],600)
  d.text(xx+14,yy+241,'Ex. refus natif : dernier accès condamné — aucun remboursement.',12,C['rust'],700)
  d.btn(xx+14,yy+hh-58,cw,'Annuler',paper=True);d.btn(xx+26+cw,yy+hh-58,cw,'Confirmer le démontage',True,paper=True)
def board(w,h,name):
 gap=20;top=82;bw=w*3+gap*4;bh=h+top+50;d=Draw();d.rect(0,0,bw,bh,'#0e2024',r=0)
 d.text(gap,30,'DUSKVARN / J6 · Interface prospective',22,C['light'],700,serif=True)
 d.text(gap,53,f'{w} × {h} px · 3 états statiques, pas un rendu de jeu · commandes dessinées à 44 px',13,C['muted'])
 for i,label in enumerate(['01 · Catalogue','02 · Devis et datum','03 · Camp et retrait']):
  x=gap+i*(w+gap);d.text(x,73,label,14,C['foam'],700)
  d.add(f'<g transform="translate({x},{top})">');(portrait(d,i) if w==320 else wide(d,i,w,h));d.add('</g>')
 d.text(gap,bh-19,'Exemples devis P1a v1 G=2 — non équilibrés, non activés ; seule la future autorité native décide.',12,C['muted'])
 Path(name+'.svg').write_text(d.svg(bw,bh,name))
board(320,480,'01-portrait-320x480')
board(844,390,'02-paysage-844x390')
board(1280,720,'03-bureau-1280x720')
d=Draw();d.rect(0,0,1040,360,'#0e2024',r=0);d.text(20,36,'J6 · Quatre pictogrammes de plan (24×24)',22,C['light'],700);d.text(20,60,'Gravure ligne claire, 1,55 px, extrémités arrondies · silhouette + libellé, jamais couleur seule.',13,C['muted'])
for i,k in enumerate('DLBH'):
 x=20+i*255;d.rect(x,82,240,235,C['glass'],C['line'],9);d.icon(x+86,100,k,68);d.icon(x+14,185,k,24);d.text(x+48,204,labels[k],15,C['foam'],700);d.text(x+14,239,details[k],12,C['light']);d.text(x+14,268,'#plan-j6-'+k.lower(),12,C['muted']);d.text(x+14,294,'24 px dans carte / 44 px cible',11,C['muted'])
d.text(20,343,'B basse : au sol → L. H haute : L → D ; sans B, H ne donne pas accès au sol.',13,C['foam'])
Path('04-pictogrammes-j6.svg').write_text(d.svg(1040,360,'Pictogrammes J6 prospectifs'))
d=Draw();w,h=1040,650;d.rect(0,0,w,h,'#0e2024',r=0);d.text(20,36,'J6 · États réellement légaux et devis prospectifs',22,C['light'],700);d.text(20,61,'Contrat P0c · B dépend de L, H dépend de D et L ; ni accès ni cap ne se déduisent de l’icône.',13,C['muted'])
d.rect(20,80,646,522,C['glass'],C['line'],8);d.text(36,105,'État payé',14,C['foam'],700);d.text(184,105,'Caps réels',14,C['foam'],700);d.text(399,105,'Lecture de l’accès',14,C['foam'],700)
states=[('∅','Aucun','Aucun ouvrage'),('D','D avant','D fermée, sans montée'),('L','L bas + haut','L fermé, sans montée'),('DL','D avant + L bas + haut','D/L fermés, distincts'),('LB','L haut','B relie sol → L'),('DLB','D avant + L haut','L atteignable par B ; D fermée'),('DLH','L bas','H relie L ↔ D, isolés du sol'),('DLBH','Aucun','B → L → H → D (topologique)')]
for i,(state,caps,access) in enumerate(states):
 y=119+i*55;d.rect(32,y,622,48,'#273f40' if i%2==0 else '#203638',r=4)
 if state=='∅':d.text(48,y+29,'∅',16,C['foam'],700)
 else:
  for j,k in enumerate(state):d.icon(44+j*24,y+13,k,24)
 d.text(184,y+28,caps,12,C['light'],600);d.text(399,y+27,access,11,C['foam'],500)
d.rect(681,80,339,522,'#f5e6bf',C['hair'],8);d.text(698,106,'Devis v1 par membre',17,C['paperink'],700,serif=True);d.text(698,128,'Exemple natif synthétique plat G=2',12,C['rust'],700)
for i,(k,sac,atelier) in enumerate([('D','18 bois · 4 pierre','2 planches · 1 corde'),('L','10 bois · 4 pierre','2 planches · 1 corde'),('B','6 bois · 4 pierre','3 planches · 1 corde'),('H','13 bois · 6 pierre','4 planches · 1 corde')]):
 y=146+i*85;d.rect(695,y,311,76,'#f8edce',C['hair']);d.icon(705,y+8,k,24,C['verdigris']);d.text(739,y+25,labels[k],13,C['paperink'],700);d.text(705,y+45,'Sac : '+sac,12,C['paperink']);d.text(705,y+63,'Atelier : '+atelier,12,C['verdigris'],600)
d.text(698,507,'Toe réel P1b 42/233 : D18 / L9 bois',11,C['rust'],700);d.text(698,528,'Prix calculés sur vrais supports ;',11,C['paperink']);d.text(698,545,'ni module payé séparément, ni kit complet.',11,C['paperink']);d.text(698,574,'Facture enregistrée = remboursement.',11,C['verdigris'],700)
d.text(20,626,'Topologie ≠ accessibilité joueur : terrain, routes, dernier accès, gardes et montage doivent être validés par natif + vrai modèle.',13,C['muted'])
Path('05-etats-devis-j6.svg').write_text(d.svg(w,h,'États et devis J6'))
d=Draw();w,h=1040,612;d.rect(0,0,w,h,'#0e2024',r=0);d.text(20,31,'J6 · Référence, périmètre, connexion et retrait',22,C['light'],700);d.text(20,53,'320 × 480 px · variantes de devis, exemples P1a synthétiques, aucun ticket ni achat réel.',13,C['muted'])
for i,label in enumerate(['04 · L indépendante','05 · H liée à D/L','06 · Retrait possible (exemple)']):
 x=20+i*340;d.text(x,73,label,14,C['foam'],700);d.add(f'<g transform="translate({x},82)">');d.canvas(320,480,'LAB · prospectif')
 if i==0:
  d.rect(8,44,304,428,C['glass'],C['line']);d.header(18,65,284,'Palier L · nouvelle référence','Sol sec · G lu natif')
  d.btn(18,92,138,'Fixe');d.btn(164,92,138,'Pied de volée')
  d.text(18,154,'Choisir le périmètre au sol',13,C['foam'],700)
  d.btn(18,164,138,'Gauche');d.btn(164,164,138,'Droite')
  d.text(18,228,'Sac : 10 bois · 4 pierre',13,C['foam'],700);d.text(18,248,'Atelier : 2 planches · 1 corde',13,C['foam'],700)
  d.text(18,269,'4 P28 · exemple synthétique plat G=2',11,C['muted'])
  d.text(18,290,'Deux caps fermés · aucun accès haut',11,C['light'])
  d.btn(18,307,138,'Pivoter');d.btn(164,307,138,'Changer de plan')
  d.text(18,374,'Devis LAB · aucun matériau débité',12,C['light'],700)
  d.btn(18,420,138,'Fermer');d.btn(164,420,138,'Poser ici',True)
 elif i==1:
  d.rect(8,44,304,428,C['glass'],C['line']);d.header(18,65,284,'Volée haute H · ajouter','Choisir la référence réelle')
  d.btn(18,92,284,'Référence j6-N · D + L ▾')
  d.text(18,151,'G et orientation verrouillés',12,C['muted'])
  d.text(18,170,'D + L présentes · B absente',13,C['foam'],700)
  d.text(18,191,'Caps D avant et L haut retirés',11,C['light']);d.text(18,208,'Cap L bas reste fermé',11,C['light'])
  d.text(18,228,'H relie L ↔ D, îlot haut isolé du sol.',11,C['light'],700)
  d.text(18,254,'Sac : 13 bois · 6 pierre',13,C['foam'],700);d.text(18,273,'Atelier : 4 planches · 1 corde',13,C['foam'],700)
  d.text(18,295,'6 P18 · exemple G=2',11,C['muted'])
  d.text(18,325,'Montage complet requis avant débit.',11,C['muted'])
  d.text(18,374,'P1b : H non disponible en natif',12,C['light'],700)
  d.btn(18,420,138,'Fermer');d.btn(164,420,138,'Poser ici',True)
 else:
  d.rect(8,8,304,464,C['paper'],C['hair']);d.header(18,31,284,'Carnet · Camp',None,True);d.btn(258,15,44,'×',paper=True)
  d.text(18,65,'Réf. j6-N · D/L/B/H payées (exemple)',11,C['paperink'],700)
  for j,tab in enumerate(['Outils','Établi','Survie','Camp']):d.btn(18+j*72,75,68,tab,paper=True)
  d.paper_card(18,128,284,60,'H','Volée haute H · pose-M','Dépend de D/L · retrait ciblé')
  d.text(18,211,'Retrait de H : résultat projeté',14,C['paperink'],700)
  d.text(18,232,'Rétablit caps D avant + L haut.',12,C['verdigris'])
  d.text(18,253,'Facture H payée (ex. plat G=2)',12,C['paperink'],700)
  d.text(18,275,'Sac : +13 bois · +6 pierre',13,C['paperink'],700)
  d.text(18,294,'Atelier : +4 planches · +1 corde',13,C['paperink'],700)
  d.text(18,317,'Vérifier place stocks + dernières issues.',11,C['rust'])
  d.text(18,348,'P1c / paid CAS non activé.',12,C['rust'],700)
  d.btn(18,360,284,'Confirmer le démontage',True,paper=True);d.btn(18,420,284,'Annuler',paper=True)
 d.add('</g>')
d.text(20,593,'Périmètre L explicite ; aucun déplacement de référence ni prix statique pour une volée liée.',12,C['muted'])
Path('06-reference-connexion.svg').write_text(d.svg(w,h,'Référence et connexion J6'))
