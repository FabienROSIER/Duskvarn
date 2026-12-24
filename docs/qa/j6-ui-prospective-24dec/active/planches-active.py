"""Editorial UI overlay on unchanged historic screenshots, not J6 game output."""
from pathlib import Path
from html import escape
from base64 import b64encode
C={'deep':'#0e2024','glass':'#15292c','line':'#91a599','foam':'#f0eedf','muted':'#a7bbb5','brass':'#e4a64a','light':'#f5cf82','btn':'#273f40','disabled':'#314447'}
class Board:
 def __init__(self,w,h,ref):
  self.w=w;self.h=h;self.a=[];self.ref='data:image/png;base64,'+b64encode(Path(ref).read_bytes()).decode()
 def add(self,s):self.a.append(s)
 def rect(self,x,y,w,h,color,stroke='none',r=5,dash='',op=1):
  self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{color}" stroke="{stroke}" stroke-width="1" opacity="{op}"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>')
 def txt(self,x,y,s,n=13,col=C['foam'],weight=500,anchor='start'):
  self.add(f'<text x="{x}" y="{y}" font-family="DejaVu Sans,sans-serif" font-size="{n}" fill="{col}" font-weight="{weight}" text-anchor="{anchor}">{escape(s)}</text>')
 def btn(self,x,y,w,s,off=False):
  self.rect(x,y,w,44,C['disabled'] if off else C['btn'],C['line'],4,'4 3' if off else '')
  self.txt(x+w/2,y+27,s,11,C['muted'] if off else C['foam'],700,'middle')
 def frame(self,x,y,w,h,label):self.txt(x,y-8,label,14,C['foam'],700);self.add(f'<g transform="translate({x},{y})"><use xlink:href="#ref" x="0" y="0" width="{w}" height="{h}"/>')
 def end(self):self.add('</g>')
 def historical_overlay(self,x,y,w,h):
  # The photo's old panel is occluded in history. Hatch, don't fabricate its hidden terrain.
  self.rect(x,y,w,h,'url(#old)','#e4a64a',0,'5 4')
  self.rect(x+3,y+4,w-6,34,C['deep'],'none',2,op=.94)
  self.txt(x+w/2,y+17,'Ancien panneau · zone à libérer',10,C['light'],700,'middle')
  self.txt(x+w/2,y+29,'Terrain masqué dans la capture source',8,C['muted'],500,'middle')
 def output(self,p):
  defs=f'<image id="ref" xlink:href="{self.ref}"/><pattern id="old" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#15292c" fill-opacity=".83"/><path d="M0 9 9 0" stroke="#e4a64a" stroke-opacity=".55" stroke-width="1"/></pattern>'
  Path(p).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{self.w}" height="{self.h}" viewBox="0 0 {self.w} {self.h}"><defs>{defs}</defs>' + ''.join(self.a)+'</svg>')
def portrait_panel(b,expanded=False):
 x=96;y=246 if expanded else 316;w=216;h=472-y
 if not expanded:b.historical_overlay(94,245,218,71)
 b.rect(x,y,w,h,C['glass'],C['brass'],5)
 b.txt(104,y+17,'Dalle D · Fixe',12,C['light'],700)
 b.txt(104,y+33,'↓ Détails défilants' if expanded else 'Nouvelle référence',10,C['muted'])
 b.btn(236,y+4,72,'Réduire' if expanded else 'Détails')
 if expanded:
  b.rect(100,296,208,72,'#203b3c',C['line'],3)
  b.btn(104,298,98,'Fixe');b.btn(206,298,98,'Pied de volée')
  b.txt(104,352,'Fixe : centre sec',11,C['foam'])
  b.txt(104,365,'Pied : seuil B sec (sans réserve)',10,C['muted'])
 sy=382 if expanded else 369
 b.txt(102,sy,'Sac : 18 bois · 4 pierre',11,C['foam'],700)
 b.txt(102,sy+15,'Atelier : 2 planches · 1 corde',11,C['foam'],700)
 b.txt(102,sy+30,'Devis LAB · pose désactivée',10,C['light'],600)
 b.btn(100,423,66,'Fermer');b.btn(170,423,66,'Pivoter');b.btn(240,423,68,'Poser ici',True)
b=Board(1040,650,'reference-130-j3-320x480.png');b.rect(0,0,b.w,b.h,C['deep'],r=0)
b.txt(20,28,'J6 · Pose active portrait : dégager la visée',22,C['light'],700)
b.txt(20,51,'Référence de jeu .130 réelle (J3) non retouchée ; overlays J6 prospectifs, aucun vrai ghost J6 joué.',12,C['muted'])
for i,label in enumerate(['Référence .130 · J3 réelle','Cible J6 · visée compacte','Cible J6 · détails repliables']):
 b.frame(20+i*340,78,320,480,label)
 if i:portrait_panel(b,i==2)
 b.end()
b.txt(20,581,'Zone de visée : héros et vrai ghost J3 au centre de la référence préservés ; joystick historique visible à gauche.',12,C['foam'])
b.txt(20,602,'Cible compacte 216×156 px, ancien panneau 218×227 observé : bande haute à libérer, pas de scène inventée.',12,C['muted'])
b.txt(20,623,'Fermer/Pivoter/Poser 66–68×44, Détails 72×44, devis P1a G=2 (non stocks capture), hit-tests futurs.',12,C['muted'])
b.output('07-pose-active-portrait.svg')
b=Board(1748,560,'reference-130-j2-844x390.png');b.rect(0,0,b.w,b.h,C['deep'],r=0);b.txt(20,28,'J6 · Pose active paysage : garder joystick et caméra',22,C['light'],700);b.txt(20,51,'Référence J2 .130 réelle ; overlay J6 prospectif sur le panneau ancien, aucune image de jeu J6.',12,C['muted'])
b.frame(20,78,844,390,'Référence .130 · J2 réelle');b.end()
b.frame(884,78,844,390,'Cible J6 · panneau latéral compact')
b.historical_overlay(566,137,269,81);b.rect(566,218,269,163,C['glass'],C['brass'],5)
b.txt(576,235,'Dalle D · Fixe',13,C['light'],700);b.txt(576,252,'Nouvelle référence · G natif',10,C['muted']);b.btn(753,222,78,'Détails')
b.txt(576,277,'Sac : 18 bois · 4 pierre',12,C['foam'],700);b.txt(576,294,'Atelier : 2 planches · 1 corde',12,C['foam'],700);b.txt(576,312,'Devis LAB · aucun débit',11,C['light'],600)
b.btn(570,331,84,'Fermer');b.btn(659,331,84,'Pivoter');b.btn(748,331,83,'Poser ici',True);b.end()
b.txt(20,494,'Joystick et flèches caméra historiques conservés à gauche ; héros/ghost réel J2 au centre (référence).',12,C['foam'])
b.txt(20,516,'Cible panneau 269×163 px, anciennes limites observées x566/y137–381 ; zone hachurée à libérer au rendu réel.',12,C['muted'])
b.txt(20,538,'P1a G=2 exemple : D 18 bois/4 pierre/2 planches/1 corde non équilibré. Validation uniquement future CAS + vrai montage.',12,C['muted'])
b.output('08-pose-active-paysage.svg')
