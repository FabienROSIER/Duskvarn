"""Projection technique : vrais triangles/UV/atlas, annotations 2D prospectives.
Run from repo root after export.mjs -> .j6-carrier-projection.json.
No new model; rasterized orthographic views embedded in annotated vector board.
"""
import base64,io,json,math,struct
from pathlib import Path
import numpy as np
from PIL import Image
OUT=Path('docs/proofs/j6-stair-gait-24dec/opening-board');j=json.loads(Path('.retention-opening-geometry.json').read_text());plan=json.loads(Path('art/port-hache-retenues/retenues-plan.json').read_text())
def atlas(file):
 b=(Path('art/port-hache-retenues-mobile',file) if file=='RetenuesHache.glb' else Path('src/assets',file)).read_bytes();n,_=struct.unpack_from('<II',b,12);d=json.loads(b[20:20+n]);start=20+n+8
 mat=d['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index'];im=d['images'][d['textures'][mat]['source']];view=d['bufferViews'][im['bufferView']];off=start+view.get('byteOffset',0);return np.asarray(Image.open(io.BytesIO(b[off:off+view['byteLength']])).convert('RGB'),dtype=float)
skin=atlas('naufrage.glb');gear=atlas('heros-ameliorations.glb');strap=atlas('RetenuesHache.glb');parts=[]
def use(which):
 global parts
 parts=[(p['name'],np.array(p['verts']),np.array(p['uv']),np.array(p['index']).reshape(-1,3),skin if p['name']=='Naufrage' else strap if p['name'].startswith('Retenue') else gear) for p in j[which]]
# Camera direction is toward viewer; true orthographic projection, equal metres/pixel.
def axes(angle):
 t=math.radians(angle);return np.array([math.cos(t),0,-math.sin(t)]),np.array([math.sin(t),0,math.cos(t)])
def projector(angle,scale,cx,ground):
 r,d=axes(angle)
 return lambda p:(cx+float(np.dot(p,r))*scale,ground-p[1]*scale)
def render(angle,w,h,scale,cx,ground):
 r,d=axes(angle);canvas=np.zeros((h,w,4),np.uint8);zbuf=np.full((h,w),-np.inf);light=d*.72+np.array([.18,.75,.0]);light/=np.linalg.norm(light)
 for name,verts,uv,indices,tex in parts:
  proj=np.column_stack((cx+verts@r*scale,ground-verts[:,1]*scale,verts@d));th,tw,_=tex.shape
  for tri in indices:
   A,B,C=proj[tri];xmin=max(0,int(np.floor(min(A[0],B[0],C[0]))));xmax=min(w-1,int(np.ceil(max(A[0],B[0],C[0]))));ymin=max(0,int(np.floor(min(A[1],B[1],C[1]))));ymax=min(h-1,int(np.ceil(max(A[1],B[1],C[1]))));
   if xmin>xmax or ymin>ymax:continue
   v0=B[:2]-A[:2];v1=C[:2]-A[:2];den=v0[0]*v1[1]-v0[1]*v1[0]
   if abs(den)<1e-9:continue
   yy,xx=np.mgrid[ymin:ymax+1,xmin:xmax+1];px=xx+.5-A[0];py=yy+.5-A[1];b=(px*v1[1]-py*v1[0])/den;c=(v0[0]*py-v0[1]*px)/den;a=1-b-c;depth=a*A[2]+b*B[2]+c*C[2];z=zbuf[ymin:ymax+1,xmin:xmax+1];mask=(a>=-1e-7)&(b>=-1e-7)&(c>=-1e-7)&(depth>z)
   if not mask.any():continue
   raw=verts[tri];n=np.cross(raw[1]-raw[0],raw[2]-raw[0]);norm=np.linalg.norm(n);shade=.68+.32*max(0,float(np.dot(n/norm,light))) if norm>1e-10 else .68
   t0,t1,t2=uv[tri];U=np.clip(a*t0[0]+b*t1[0]+c*t2[0],0,1);V=np.clip(a*t0[1]+b*t1[1]+c*t2[1],0,1);rgb=np.clip(tex[np.minimum(th-1,(V*th).astype(int)),np.minimum(tw-1,(U*tw).astype(int))]*shade,0,255).astype(np.uint8)
   region=canvas[ymin:ymax+1,xmin:xmax+1];region[mask,:3]=rgb[mask];region[mask,3]=255;z[mask]=depth[mask]
 im=Image.fromarray(canvas,'RGBA');out=io.BytesIO();im.save(out,format='PNG',optimize=True);return base64.b64encode(out.getvalue()).decode(),im
W,H=1600,1050;S=235;PW,PH=460,610;GROUND=575;CX=230
svg=[f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W}" height="{H}" viewBox="0 0 {W} {H}">', '<defs><marker id="arr" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto-start-reverse"><path d="M0 1 L7 4 L0 7 Z" fill="#e8bf64"/></marker><pattern id="grid" width="23.5" height="23.5" patternUnits="userSpaceOnUse"><path d="M23.5 0H0V23.5" fill="none" stroke="#293b3a" stroke-width=".6"/></pattern></defs>', '<rect width="1600" height="1050" fill="#111c20"/>']
def text(x,y,t,size=18,fill='#e8e5d5',weight='400',anchor='start'):
 import html
 svg.append(f'<text x="{x}" y="{y}" fill="{fill}" font-family="DejaVu Sans, sans-serif" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}">{html.escape(t)}</text>')
def line(x1,y1,x2,y2,stroke='#e8bf64',w=1.5,dash='',markers=False):
 svg.append(f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="{stroke}" stroke-width="{w}" '+(f'stroke-dasharray="{dash}" ' if dash else '')+('marker-start="url(#arr)" marker-end="url(#arr)" ' if markers else '')+'/>')
def panel(x,y,w,h):svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="12" fill="#1c2b2d" stroke="#49615e" stroke-width="1.3"/>')
def png(x,y,w,h,data):svg.append(f'<image x="{x}" y="{y}" width="{w}" height="{h}" xlink:href="data:image/png;base64,{data}"/>')
# Entire lower panel is explicitly a 2D prospective mechanism sketch.
def poly(points,stroke,fill='none',width=2,dash=''):
 s=' '.join(f'{x:.1f},{y:.1f}' for x,y in points)
 svg.append(f'<polyline points="{s}" stroke="{stroke}" fill="{fill}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round" '+(f'stroke-dasharray="{dash}" ' if dash else '')+'/>')
def circle(x,y,r,stroke,fill):
 svg.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" stroke="{stroke}" fill="{fill}" stroke-width="2"/>')
def arrow(a,b,color='#e8bf64',dash=''):
 x,y=a;X,Y=b;line(x,y,X,Y,color,2,dash)
 v=np.array([X-x,Y-y]);v/=np.linalg.norm(v);n=np.array([-v[1],v[0]]);end=np.array([X,Y]);q=end-v*10
 poly([end,q+5*n,q-5*n,end],color,color,1)
text(45,35,'DUSKVARN / CONCEPTION ORIGINALE',17,'#e8bf64','700')
text(45,78,'Retenue ouvrante · accès latéral',38,'#f0eee4','700')
text(45,110,'Hache II : deux vraies poses de référence + mécanisme envisagé, non fabriqué',18,'#b3c7c1')
text(1555,39,'J6 / CONCEPT LAB',18,'#e8bf64','700','end')
text(1555,71,'PAS DE TRANSITION VALIDÉE',15,'#f4a87b','700','end')
# Actual models. Same orientation and exact projection scale.
for x,key,title,sub in [(45,'held','A  TENUE','vraie prise historique Grip_R'),(410,'stowed','B  DOS','vrai montage LOD fermé')]:
 panel(x,135,350,620);text(x+16,166,title,19,'#e8bf64','700');text(x+16,191,sub,14,'#b3c7c1')
 use(key);data,_=render(225,340,545,195,155,515);png(x+5,197,340,545,data)
 line(x+30,712,x+320,712,'#667b72',1,'5 4');text(x+16,740,'Référence · même échelle et cap',12,'#aebdb6')
# Real footprint projected from existing authored plan data; explicit schematic not 3D.
x0,y0,w,h=775,135,780,620;panel(x0,y0,w,h);text(x0+18,166,'C  COUPE DE PRINCIPE — RETENUE HAUTE',19,'#e8bf64','700')
text(x0+18,190,'Projection x/z depuis la vraie section du manche et le tracé d’appuis.',14,'#b3c7c1')
text(x0+18,214,'Les deux liens restent attachés au sac ; ouverture à l’opposé de la main.',14,'#b3c7c1')
loop=plan['loops'][0];path=np.array(loop['pathActor'])[:,[0,2]];anchor=np.array(loop['anchorCenters'])[:,[0,2]]
angle=math.pi/15;C,SN=math.cos(angle),math.sin(angle);yl=loop['axeLocalY'];hul=np.array([[(-.05+C*u-SN*yl),-.535+z] for u,z in loop['shaftHull']])
hinge=anchor[-1];latch=anchor[0];centre=np.array([-.05-SN*yl,-.535])
# Only the proposed wing is drawn rotated in this 2D diagram, not fabricated geometry.
turn=math.radians(112);rot=np.array([[math.cos(turn),-math.sin(turn)],[math.sin(turn),math.cos(turn)]])
opened=(path-hinge)@rot.T+hinge
for col,op in [(0,False),(1,True)]:
 x=x0+15+col*385;cx=x+160;cy=352;scale=1030
 def Q(p):return (cx+(p[0]-centre[0])*scale,cy-(p[1]+.465)*scale)
 text(x+10,251,'FERMÉ · tracé connu' if not op else 'OUVERT · hypothèse',17,'#f0eee4','700')
 text(x+10,272,'Vue en coupe, pivot et languette proposés',12,'#aebdb6')
 # Draw fixed bag surface schematically based on anchors, not a fake model.
 front=[np.array([latch[0]-.045,latch[1]+.025]),latch,hinge,np.array([hinge[0]+.045,hinge[1]+.025])]
 qfront=list(map(Q,front));poly(qfront,'#b48a58','none',7)
 text(x+17,319,'Sac : appuis fixes',13,'#e3bb88')
 # fixed saddle in front of shaft, schematic visual from actual shaft shape
 shaft=list(map(Q,hul));poly(shaft+[shaft[0]],'#f5ba69','#93622e',1.5)
 # current closed path as reference (faint dashed if open)
 poly(list(map(Q,path)),'#82918b' if op else '#deac70','none',2 if op else 8,'5 4' if op else '')
 if op:poly(list(map(Q,opened)),'#6dd7cc','none',8)
 lx,ly=Q(latch);hx,hy=Q(hinge);circle(lx,ly,7,'#d3a054','#876233');circle(hx,hy,7,'#6dd7cc','#245552')
 # Visible release tab on the actor's right flank, conceptual. Remains attached to latch base.
 tab=np.array([latch[0]-.028,latch[1]-.018]);poly([Q(latch),Q(tab)],'#ffca6a','none',5);circle(*Q(tab),4,'#ffca6a','#aa864a')
 text(x+3,ly-18,'Languette',11,'#ffca6a');text(hx+12,hy-12,'Pivot',12,'#6dd7cc')
 if not op:
  text(x+11,cy+186,'Le manche ne traverse pas le cuir.',13,'#f4a87b')
  text(x+11,cy+207,'Retrait axial RED mesuré à ≈39 mm.',13,'#f4a87b')
 else:
  # Proposed non-axial exit in free side; line is explicitly hypothetical, not a measured swept path.
  shaftloc=Q(centre);out=Q(np.array([centre[0]-.112,centre[1]-.03]));arrow(shaftloc,out,'#e8bf64','6 4')
  text(x+7,cy+186,'Sortie dos / flanc droit envisagée.',13,'#e8bf64')
  text(x+7,cy+207,'Course et obstacles à mesurer.',13,'#f4a87b')
 text(x+10,cy+236,'Droite du héros ←',12,'#aebdb6')
# right bottom under schematic
line(x0+18,615,x0+w-18,615,'#49615e',1)
text(x0+18,641,'Même principe aux deux niveaux (entraxe local réel 150 mm).',15,'#f0eee4','700')
text(x0+18,665,'Bandes originales 35 mm — espace nominal entre liens ≈115 mm, non qualifié pour la main.',13)
text(x0+18,689,'Les selles et pattes du sac restent fixes ; la partie mobile reste attachée au pivot.',13)
text(x0+18,713,'Languette côté droit proposée, accessible avant de passer le bras derrière (à tester).',13,'#ffca6a')
text(x0+18,738,'Aucun déplacement de la hache dans la pose dos validée.',13,'#b3c7c1')
# sequence and user interaction contract. No animation drawn or claimed.
panel(45,780,1510,230)
text(63,814,'D  ORDRE PROPOSÉ — LA HACHE RESTE SOUTENUE',19,'#e8bf64','700')
for x,title,l1,l2,l3 in [
 (63,'1. Ouvrir un lien','Languette latérale visible.','L’autre lien reste fermé.','Aucun objet flottant.'),
 (440,'2. Saisir puis libérer','Main en vrai contact ;','seconde commande à portée','à démontrer avant ouverture.'),
 (815,'3. Sortir latéralement','Trajet continu hors peau,','veste, cuir, rail ; inverse','pour déposer puis fermer.'),
 (1188,'4. Si obstacle, refuser','Hache tenue, déplacement','et demi-tour libres.','Pas de blocage global.')]:
 text(x,853,title,17,'#f0eee4','700');text(x,882,l1,14);text(x,904,l2,14);text(x,926,l3,14)
text(63,976,'CONTRAT : deux mains / points d’appui, ouverture et vraie pose de prise à valider avant Blender ou animation.',15,'#f4a87b','700')
text(45,1033,'Sources : rig 133d31, LOD f049b, diagnostics 564a · schémas plans, pas mouvements testés',11,'#8fa69d')
text(1555,1033,'PLAN ORIGINAL · 24 DÉC.',11,'#8fa69d','700','end')
svg.append('</svg>');(OUT/'planche-ouverture.svg').write_text(''.join(svg))
