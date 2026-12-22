"""Dessin prospectif pour moulin éolien sur vraie scierie. Ne génère aucun mesh."""
from pathlib import Path
import sys,math,json,html
D=Path(sys.argv[1]);M=json.load(open(sys.argv[2])) if len(sys.argv)>2 else None;M=M['cases'][0] if M and 'cases' in M else M;S=[]
def add(s):S.append(s)
def txt(x,y,t,n=16,c='#d4e0df',w=400):add(f'<text x="{x}" y="{y}" font-size="{n}" fill="{c}" font-weight="{w}">{html.escape(t)}</text>')
def line(a,b,c='#bd9060',w=2,d=''):add(f'<line x1="{a[0]}" y1="{a[1]}" x2="{b[0]}" y2="{b[1]}" stroke="{c}" stroke-width="{w}" stroke-dasharray="{d}" stroke-linecap="round"/>')
def poly(p,c,stroke='#302c28',w=1.5):add('<polygon points="'+' '.join(f'{x:.2f},{y:.2f}' for x,y in p)+f'" fill="{c}" stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round"/>')
def circ(x,y,r,c,st='#302c28',w=2):add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}" stroke="{st}" stroke-width="{w}"/>')
def rect(x,y,w,h,c,st='#44575b',r=8):add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}" stroke="{st}"/>')
def panel(x,y,w,h,title,sub):rect(x,y,w,h,'#233236');txt(x+20,y+33,title,22,'#f5dab0',700);txt(x+20,y+59,sub,14)
def rotor(cx,cy,scale=140,rot=.1):
 for i in range(4):
  a=rot+i*math.pi/2
  def p(u,v):return(cx+scale*(u*math.cos(a)-v*math.sin(a)),cy+scale*(u*math.sin(a)+v*math.cos(a)))
  line(p(.04,0),p(.35,0),'#78573b',5);poly([p(.10,-.01),p(.315,-.012),p(.31,.105),p(.14,.11)],'#d9d4b8','#76583e',1.7);line(p(.14,.11),p(.31,.105),'#a69875',1.3)
 circ(cx,cy,scale*.065,'#aa8250','#3d3125');circ(cx,cy,scale*.025,'#514e40')
add('<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1040" viewBox="0 0 1440 1040" font-family="DejaVu Sans,sans-serif">');add('<rect width="1440" height="1040" fill="#132126"/>');txt(35,49,'DUSKVARN  /  ATELIERS DU GOULET',18,'#8fa6ae',700);txt(35,93,'Le moulin des relais — vent réel, réserve locale',34,'#f5dcb5',700);txt(35,125,'Étude mécanique prospective • scierie Blender conservée • une seule transmission • aucun convoyeur fictif',16)
panel(32,150,680,525,'01 / Élévation du poste','Rotor au-dessus du linteau, aucun passage barré au sol.')
# front from +Z: exact scale relative scierie GLB
ox,oy,sc=348,623,137
def p(x,y):return(ox+x*sc,oy-y*sc)
for x in (-.86,.86):line(p(x,0),p(x*.95,1.10),'#8f5f3b',22)
for x in (-.82,.82):line(p(x,1.075),p(x,2.075),'#668a79',24)
line(p(-1.07,2.059),p(1.07,2.059),'#b5834c',23)
line(p(-1.10,1.04),p(1.10,1.04),'#c99258',23)
line(p(-.87,.31),p(.87,.31),'#775b42',12)
for x in (-.86,.86):line(p(x,.39),p(x*.4,.89),'#9b7955',12)
circ(*p(0,1.55),.428*sc,'#9b9b8a','#323b3b',3)
for k in range(17):
 a=k*math.tau/17;line(p(.41*math.cos(a),1.55+.41*math.sin(a)),p(.445*math.cos(a),1.55+.445*math.sin(a)),'#303a3a',3)
circ(*p(0,1.55),.11*sc,'#987746')
# supports upper hub, vertical transmission behind blade (dashed hidden portion)
line(p(0,2.12),p(0,2.55),'#94754e',17);line(p(0,2.2),p(0,1.55),'#d0ab71',3,'4 4');rotor(*p(0,2.55),sc)
for row in range(6):
 y=.2911+.066*row;poly([p(-.8,y),p(.8,y),p(.8,y+.062),p(-.8,y+.062)],'#bf8e57','#62472e')
line(p(1.22,0),p(1.22,2.9),'#9caeaf',1);line(p(1.16,2.55),p(1.29,2.55),'#9caeaf',1);txt(533,277,'Y=2,55m',15,'#f4d0a0',700);txt(533,302,'D ≤ 0,70m',14);txt(53,651,'Pale claire · bois brun · acier ancien / rouage protégé.',15,'#e6c699',700)
panel(735,150,672,525,'02 / Coupe du renvoi mécanique','Axe rotor nord fixe ; axe disque selon yaw natif de la scierie.')
ox,oy,sc=1038,620,130
# Side section z horizontal; rotor leading north side left. Housing above crossbeam.
def q(z,y):return(ox+z*sc,oy-y*sc)
line(q(-.38,0),q(-.35,1.1),'#8d5f3f',21);line(q(.38,0),q(.35,1.1),'#8d5f3f',21);line(q(-.48,1.04),q(.48,1.04),'#c58f55',21);line(q(-.085,2.06),q(.085,2.06),'#ba8752',23)
line(q(-.10,2.12),q(-.10,2.54),'#99794d',19);line(q(-.12,2.55),q(.10,2.55),'#b09964',12);line(q(-.03,2.2),q(-.03,2.9),'#d8d1b3',9)
# gear train max lateral in native silhouette: rotary shaft through top beam to behind disc axle
line(q(.04,2.55),q(.04,2.20),'#b3a072',7);circ(*q(.04,2.47),9,'#806847');line(q(.04,2.21),q(-.21,2.21),'#b5a06e',7);circ(*q(-.21,2.21),8,'#806847');line(q(-.21,2.21),q(-.21,1.55),'#b5a06e',6);circ(*q(-.21,1.55),9,'#806847');line(q(-.30,1.55),q(.087,1.55),'#9b9d91',7);line(q(0,1.122),q(0,1.978),'#7a807e',6)
line(q(-.44,0),q(.44,0),'#607778',2);line(q(-.7,2.55),q(-.45,2.55),'#84aab5',4);txt(784,258,'Vent nord →',16,'#a5c9d1',700)
for y,x,lab in [(2.55,1070,'Moyeu / arbre horizontal'),(2.21,1070,'Renvoi vers axe du bâti'),(1.55,1070,'Palier natif, disque existant'),(.58,1070,'Rack 2 × 6 planches')]:line(q(.12,y),(x+40,q(.12,y)[1]),'#8faaaa',1);txt(x+43,q(.12,y)[1]+5,lab,13)
for i in range(6):
 y=.2911+i*.066
 for z in (-.115,.115):poly([q(z-.09,y),q(z+.09,y),q(z+.09,y+.062),q(z-.09,y+.062)],'#bd8d56','#785739',1)
txt(755,651,'Volume haut : rayon ≤0,35 ; liaison basse dans le bâti.',15,'#e6c699',700)
panel(32,697,680,302,'03 / Plan d’implantation par IDs','Casier réel voisin, établi local, aucun lien géométrique inventé.')
# shows native footprint and actual disk radius. positions filled when final measured contract supplies record.
if M is None:
 txt(55,815,'DRAFT PROSPECTIF — en attente positions moteur finales',19,'#ebc48b',700);txt(55,850,'Scierie : X ±1,075 / Z ±0,435. Rotor au centre.');txt(55,880,'Casier natif ≤3,5m par liaison praticable, rack sous table.');txt(55,910,'Pas de traversée d’un mur, ni voie de marche ajoutée.');txt(55,940,'Ne pas versionner cette projection avant validation moteur.')
else:
 # exact measured points normalized relative saw supplied by final motor evidence.
 a=M['saw'];b=M['crate'];c=M['bench'];yaw=a.get('a',0);scale=31;ox,oy=310,840
 def mp(x,z):return(ox+(x-a['x'])*scale,oy+(z-a['z'])*scale)
 def footprint(obj,hx,hz,col):
  a0=obj.get('a',0);poly([mp(obj['x']+u*math.cos(a0)+v*math.sin(a0),obj['z']-u*math.sin(a0)+v*math.cos(a0)) for u,v in [(-hx,-hz),(hx,-hz),(hx,hz),(-hx,hz)]],col,'#d0bd9b')
 footprint(a,1.075,.435,'#99754d');footprint(b,.558,.335,'#876d4e');footprint(c,1.015,.415,'#677d70');circ(*mp(a['x'],a['z']),.35*scale,'none','#ead9b5');line(mp(a['x'],a['z']),mp(b['x'],b['z']),'#8faeb8',1.5,'5 6');txt(385,842,'Scierie + rotor',14,'#edd3a0');txt(385,893,'Casier réel',14,'#d7c3a4');txt(385,930,'Établi existant',14,'#adc9be');txt(465,867,f'Distance {math.hypot(a["x"]-b["x"],a["z"]-b["z"]):.3f}m',14);txt(54,976,'Pointillé = relation vérifiée, jamais un tuyau ou convoyeur en jeu.',14)
panel(735,697,672,302,'04 / La matière indique l’état','Aucun témoin de production mensonger, information native contextuelle.')
for j,(lab,detail) in enumerate([('TRAVAIL','Rotor + arbre et vrai disque selon dose acquise; rack = stock réel.'),('SANS VENT / ARRÊT','Rotor, arbre et disque immobiles, lot conservé.'),('SOURCE VIDE / RACK PLEIN / LIAISON BLOQUÉE','Rotation arrêtée, aucune production nouvelle ni stock créé.')]):
 y=800+j*64;circ(770,y-6,9,('#d8d1b3' if j==0 else '#657674'),'#7d938c');txt(790,y,lab,16,'#e7d0a6',700);txt(790,y+22,detail,13)
txt(35,1025,'Croquis stylisé prospectif, pas de simulation ni jeu livré. Mécanique habituelle conservée ; phase moteur à vérifier avant Blender.',13,'#9db0b7');add('</svg>');D.write_text('\n'.join(S))
