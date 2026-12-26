import json,sys,math,html
from pathlib import Path
measure=json.load(open(sys.argv[1])); G=measure['deck']['geometry']; A=G[0]['assise']; X,Z,Y=A['x'],A['z'],A['top']; c,s=math.cos(A['a']),math.sin(A['a'])
S=[]
def add(x):S.append(x)
def txt(x,y,t,size=16,color='#d0dbe1',weight=400):add(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" fill="{color}">{html.escape(t)}</text>')
def poly(p,fill,stroke='#211a17',w=1.6):add(f'<polygon points="'+ ' '.join(f'{x:.2f},{y:.2f}' for x,y in p)+f'" fill="{fill}" stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round"/>')
def line(p,q,fill='#d9b786',w=1.2,dash=''):add(f'<line x1="{p[0]}" y1="{p[1]}" x2="{q[0]}" y2="{q[1]}" stroke="{fill}" stroke-width="{w}" '+(f'stroke-dasharray="{dash}"' if dash else '')+' stroke-linecap="round"/>')
def tolocal(p):
 dx,dz=p['x']-X,p['z']-Z
 return (dx*c-dz*s,p.get('y',Y)-Y,dx*s+dz*c)
def panel(x,y,w,h,title,sub):
 add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="#19282e" stroke="#435760"/>');txt(x+20,y+33,title,22,'#f3d9aa',700);txt(x+20,y+60,sub,14)
def scene(gs,origin,scale):
 def pr(p):u,y,v=p;return (origin[0]+scale*(u*.87-v*.65),origin[1]+scale*(u*.29+v*.39-y*.88))
 def face(v,col):poly([pr(p) for p in v],col)
 feet={}; braces={}
 for g in gs:
  for p in g['feet']+g.get('ramp',{}).get('feet',[]): feet[tuple(round(p[k],5) for k in ('x','z','y'))]=p
  for b in g['braces']: braces[tuple(sorted(tuple(round(p[k],5) for k in ('x','z','y')) for p in (b['from'],b['to'])))]=b
 # illustrative ground connects surveyed foot contact locations, not terrain mesh
 pts=[tolocal(p) for p in feet.values()]; lo=min(p[0] for p in pts)-.35;hi=max(p[0] for p in pts)+.35; zlo=min(p[2] for p in pts)-.3;zhi=max(p[2] for p in pts)+.35
 def height(u,v):return min(pts,key=lambda p:(p[0]-u)**2+(p[2]-v)**2)[1]-.02
 face([(lo,height(lo,zlo),zlo),(hi,height(hi,zlo),zlo),(hi,height(hi,zhi),zhi),(lo,height(lo,zhi),zhi)],'#61767c')
 for p in sorted(feet.values(),key=lambda p: sum(tolocal(p)[::2])):
  u,y,v=tolocal(p); t=y+p['length'];r=.11
  face([(u-r,y,v+r),(u+r,y,v+r),(u+r,t,v+r),(u-r,t,v+r)],'#845533');face([(u+r,y,v+r),(u+r,y,v-r),(u+r,t,v-r),(u+r,t,v+r)],'#b2804c');
  line(pr((u-r*.35,y,v+r)),pr((u-r*.35,t,v+r)),'#d0a16b',.8)
 for b in braces.values():
  p,q=pr(tolocal(b['from'])),pr(tolocal(b['to']));line(p,q,'#36291f',7);line(p,q,'#ba854d',4)
 def deck(u0,u1,v0,v1,ya,yb,depth=.10):
  def h(v):return ya+(yb-ya)*(v-v0)/(v1-v0)
  for i in range(7):
   a=v0+(v1-v0)*i/7; b=v0+(v1-v0)*(i+1)/7
   face([(u0,h(a),a),(u1,h(a),a),(u1,h(b),b),(u0,h(b),b)],['#c49765','#b98756','#cb9f70','#ae7948'][i%4]);
   line(pr((u0+.09,h(a)+.002,a+.03)),pr((u1-.1,h(a)+.002,a+.03)),'#a16c43',.8)
  face([(u0,h(v1),v1),(u1,h(v1),v1),(u1,h(v1)-depth,v1),(u0,h(v1)-depth,v1)],'#754b31');face([(u1,ya,v0),(u1,yb,v1),(u1,yb-depth,v1),(u1,ya-depth,v0)],'#97653b')
 for g in gs:
  u,y,v=tolocal(g['assise']); deck(u-1.1,u+1.1,v-.85,v+.85,0,0)
  if g.get('ramp'):
   r=g['ramp']; ir=tolocal(r['inner']); orr=tolocal(r['outer']); assert abs(ir[0]-orr[0])<1e-4;deck(ir[0]-.45,ir[0]+.45,ir[2],orr[2],0,r['endY']-Y,.055)
 return pr
add('<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="1040" viewBox="0 0 1440 1040" font-family="DejaVu Sans, sans-serif">');add('<rect width="1440" height="1040" fill="#101b20"/>');txt(35,52,'DUSKVARN  /  ATELIER DU MASSIF',18,'#8da9b5',700);txt(35,99,'Assises — sur la pente, un vrai sol de bois',36,'#f5e1bb',700);txt(35,130,'Étude originale 01 • bois de mélèze patiné, chants sombres et jambes lisibles • aucune rambarde fictive',17)
panel(32,155,650,440,'01 / Une assise ancrée','4 pieds ajustés · terrain non retaillé · raccord sur appuis réels');scene(G[:1],(332,335),105);txt(55,575,'1,70 m × 2,20 m  /  platelage 0,10 m',16,'#e3bf84',700)
panel(705,155,703,440,'02 / Terrasse contiguë','Deux modules · 6 pieds uniques · diagonales partagées');scene(G,(950,317),80);txt(727,575,'7,48 m²  /  joint au même niveau, sans marche',16,'#e3bf84',700)
panel(32,615,650,365,'03 / Plan des appuis','Mesures natives en repère local, contour et raccord.');
def pp(u,v):return (127+(u+1.1)*105,785+v*75)
for i,g in enumerate(G):
 u,y,v=tolocal(g['assise']);poly([pp(u-1.1,v-.85),pp(u+1.1,v-.85),pp(u+1.1,v+.85),pp(u-1.1,v+.85)],'#a87849','#ebd29c',2)
 for k in range(1,7):line(pp(u-1.1,v-.85+k*1.7/7),pp(u+1.1,v-.85+k*1.7/7),'#825a3c')
 if g.get('ramp'):
  r=g['ramp']; a,b=tolocal(r['inner']),tolocal(r['outer']);poly([pp(a[0]-.45,a[2]),pp(a[0]+.45,a[2]),pp(b[0]+.45,b[2]),pp(b[0]-.45,b[2])],'#d2a266','#f5e0b0')
for g in G:
 for p in g['feet']:
  u,y,v=tolocal(p);a,b=pp(u,v);add(f'<circle cx="{a}" cy="{b}" r="7" fill="#202b2f" stroke="#f1d8a4" stroke-width="2"/>')
txt(55,960,'○  Appui   /   trait : joint affleurant   /   raccord 0,90 × 1,20 m',14)
panel(705,615,703,365,'04 / Coupe de principe','Deux plateaux horizontaux, pieds variables, ponton d’accès incliné.');
# section local x along v=-.85 : true native corner feet
pts=sorted({tuple(round(k,5) for k in tolocal(p)) for g in G for p in g['feet'] if abs(tolocal(p)[2]+.85)<1e-4})
def cp(u,y):return (800+(u+1.1)*108,760-y*78)
for (u,y,v),(u2,y2,v2) in zip(pts,pts[1:]):line(cp(u,y),cp(u2,y2),'#82999f',4)
for u,y,v in pts:line(cp(u,y),cp(u,-.10),'#c8935d',13);txt(cp(u,y)[0]-20,cp(u,y)[1]+25,f'{-.10-y:.2f}m',13)
for u in [0,2.2]:poly([cp(u-1.1,0),cp(u+1.1,0),cp(u+1.1,-.10),cp(u-1.1,-.10)],'#b98959','#edc58b')
for (u,y,v),(u2,y2,v2) in zip(pts,pts[1:]):line(cp(u,y+.12),cp(u2,-.20),'#a16a40',5);line(cp(u2,y2+.12),cp(u,-.20),'#a16a40',5)
txt(740,974,'Top Y partagé · aucune plateforme suspendue ni marche ajoutée',14);txt(35,1018,'Source : trace moteur, graine '+str(measure['seed'])+' · sol interpolé dans ce dessin seulement · accessoires hors gabarit exclus',13,'#8da9b5');add('</svg>')
Path(sys.argv[2]).write_text('\n'.join(S))
