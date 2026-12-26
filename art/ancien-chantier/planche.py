"""Planche prospective originale avant Blender. Deux états selon relevés natifs, pas script de mesh."""
import json,html,sys
from pathlib import Path
D=Path(__file__).parent
R=json.load(open(D.parents[1]/'experiments/massif-ancien-chantier/MESURES.json'))['records'];G=R[0]['geometry'];A=G['full']['assise'];X,Z,Y=A['x'],A['z'],A['top'];S=[]
def add(s):S.append(s)
def t(x,y,v,n=17,c='#d9e3e4',w=400):add(f'<text x="{x}" y="{y}" fill="{c}" font-size="{n}" font-weight="{w}">{html.escape(v)}</text>')
def poly(p,c,stroke='#263334',w=1.5):add('<polygon points="'+' '.join(f'{x:.2f},{y:.2f}' for x,y in p)+f'" fill="{c}" stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round"/>')
def line(p,q,c,w=1.5,d=''):add(f'<line x1="{p[0]}" y1="{p[1]}" x2="{q[0]}" y2="{q[1]}" stroke="{c}" stroke-width="{w}" stroke-dasharray="{d}" stroke-linecap="round"/>')
def rect(x,y,w,h,c,st='#42575c'):add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="9" fill="{c}" stroke="{st}"/>')
def box(x,y,w,h,title,sub):rect(x,y,w,h,'#233236');t(x+18,y+32,title,22,'#f2dfb6',700);t(x+18,y+56,sub,14)
def loc(p):return (p['x']-X,p.get('y',Y)-Y,p['z']-Z)
def perspective(ox,oy,repair):
 def pr(p):x,y,z=p;return (ox+112*(x*.83-z*.62),oy+112*(x*.28+z*.37-y*.91))
 def f(p,c):poly([pr(q) for q in p],c)
 # native positions/ends, sketch ground connecting only foot samples not terrain mesh
 feet=G['full']['feet']+G['full']['ramp']['feet']; p=[loc(f) for f in feet];
 f([(-1.35,-.3,-2.14),(1.35,-.03,-2.14),(1.35,-.88,1.08),(-1.35,-1.15,1.08)],'#71888c')
 for b in G['full']['braces']:
  a,q=pr(loc(b['from'])),pr(loc(b['to']));line(a,q,'#443f36',7);line(a,q,'#9b8b73',4)
 for e in feet:
  x,y,z=loc(e);h=y+e['length'];r=.11;f([(x-r,y,z+r),(x+r,y,z+r),(x+r,h,z+r),(x-r,h,z+r)],'#796a57');f([(x+r,y,z+r),(x+r,y,z-r),(x+r,h,z-r),(x+r,h,z+r)],'#a28d71')
 def plank(x0,x1,z0,z1,h0,h1,depth,col):
  f([(x0,h0,z0),(x1,h0,z0),(x1,h1,z1),(x0,h1,z1)],col);f([(x0,h1,z1),(x1,h1,z1),(x1,h1-depth,z1),(x0,h1-depth,z1)],'#65523f');f([(x1,h0,z0),(x1,h1,z1),(x1,h1-depth,z1),(x1,h0-depth,z0)],'#7f6346')
  for i in (.3,.58,.79):line(pr((x0+.025,h0+(h1-h0)*i,z0+(z1-z0)*i)),pr((x1-.06,h0+(h1-h0)*i,z0+(z1-z0)*i)),'#6d6655' if col.startswith('#9') else '#a47245',1)
 r=G['full']['ramp'];plank(-.45,.45,-2.05,-.85,r['endY']-Y,0,.055,'#99836a')
 for j,p in enumerate((G['missingPlanks'] if repair else [])+G['retainedPlanks']):
  x,y,z=loc(p);plank(-1.1,1.1,z-p['hz'],z+p['hz'],0,0,.1,'#c38b52' if z<0 else '#9a8b72')
 # silhouette table, actual native footprint. Height illustrative here, existing asset remains unchanged
 for x in (-.88,.88):
  for z in (.12,.73):line(pr((x,0,z)),pr((x,.99,z)),'#4e4b40',8)
 f([(-1.015,1.04,.01),(1.015,1.04,.01),(1.015,1.04,.84),(-1.015,1.04,.84)],'#8b7b63');f([(-1.015,1.04,.84),(1.015,1.04,.84),(1.015,.93,.84),(-1.015,.93,.84)],'#564c3e')
add('<svg xmlns="http://www.w3.org/2000/svg" width="1420" height="1000" viewBox="0 0 1420 1000" font-family="DejaVu Sans,sans-serif">');add('<rect width="1420" height="1000" fill="#132126"/>');t(35,47,'DUSKVARN / LE MASSIF',18,'#8fa6ae',700);t(35,91,'L’ancien chantier — réparer plutôt que chercher une clé',33,'#f6dfb4',700);t(35,123,'Planche originale DA 01 · formes conservées, atelier natif, vrai manque de sol et reprise volontaire',16)
box(32,148,665,448,'01 / Ruine active','2 panneaux arrière anciens · établi intact · 3 lames absentes');perspective(355,377,False);t(52,570,'Ne pas dessiner de passage au-dessus du vide.',16,'#efc892',700)
box(720,148,668,448,'02 / Service restauré','3 nouveaux panneaux en mélèze chaud · ressources réellement payées');perspective(1046,377,True);t(740,570,'Même table et mêmes appuis. Trois panneaux seulement.',16,'#efc892',700)
box(32,615,665,337,'03 / Plan de la ruine','Top unique : 42/233 = 30,893m ; 317 = 28,921m.');
def pp(u,v):return (270+u*115,755-v*75)
for p in G['missingPlanks']:
 x,y,z=loc(p);poly([pp(-1.1,z-p['hz']),pp(1.1,z-p['hz']),pp(1.1,z+p['hz']),pp(-1.1,z+p['hz'])],'#263438','#d9a95c',1);a,b=pp(1.14,z);t(a+10,b+4,'absent',12,'#e2af6d')
for p in G['retainedPlanks']:
 x,y,z=loc(p);poly([pp(-1.1,z-p['hz']),pp(1.1,z-p['hz']),pp(1.1,z+p['hz']),pp(-1.1,z+p['hz'])],'#9a8b72')
poly([pp(-.45,-2.05),pp(.45,-2.05),pp(.45,-.85),pp(-.45,-.85)],'#8f795c');poly([pp(-1.015,.01),pp(1.015,.01),pp(1.015,.84),pp(-1.015,.84)],'#625b4b','#f2d8ab',2)
for p in G['full']['feet']:
 u,y,v=loc(p);a,b=pp(u,v);add(f'<circle cx="{a}" cy="{b}" r="6" fill="#17252a" stroke="#e9c991" stroke-width="2"/>')
t(50,930,'Raccord sud .90 × 1.20 · table 2.03 × .83 · largeur 2.20',14)
box(720,615,668,337,'04 / Silhouette plutôt que balise','Vues LOS réelles de part et d’autre du versant ; pas de flèche en jeu.');
for j,r in enumerate(R):
 g=r['geometry'];a=g['full']['assise'];xx=875+300*j;yy=810;t(xx-95,700,'Graine '+str(r['seed']),17,'#e3ceaa',700)
 def p(p):return (xx+(p['x']-a['x'])*25,yy-(p['z']-a['z'])*25)
 poly([p({'x':a['x']+u,'z':a['z']+v}) for u,v in [(-1.1,-.85),(1.1,-.85),(1.1,.85),(-1.1,.85)]],'#977f63')
 for v in g['sight']:
  a1,b1=p(v);line((a1,b1),(xx,yy),'#98b1b8',1.8,'5 5');add(f'<circle cx="{a1}" cy="{b1}" r="5" fill="#e9c690"/>')
 t(xx-95,920,'2 vues LOS, 4.47 m',13)
t(35,980,'Relevés moteur : MESURES.json (42 et317). Sol gris de perspective = schéma interpolé ; aucun chemin, coffre ni levier inventé.',13,'#9eb1b9');add('</svg>');(D/'planche.svg').write_text('\n'.join(S))
