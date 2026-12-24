"""Projection technique : vrais triangles/UV/atlas, annotations 2D prospectives.
Run from repo root after export.mjs -> .j6-carrier-projection.json.
No new model; rasterized orthographic views embedded in annotated vector board.
"""
import base64,io,json,math,struct
from pathlib import Path
import numpy as np
from PIL import Image
OUT=Path('docs/proofs/j6-stair-gait-24dec/carrier-board');j=json.loads(Path('.j6-carrier-projection.json').read_text())
def atlas(file):
 b=Path('src/assets',file).read_bytes();n,_=struct.unpack_from('<II',b,12);d=json.loads(b[20:20+n]);start=20+n+8
 mat=d['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index'];im=d['images'][d['textures'][mat]['source']];view=d['bufferViews'][im['bufferView']];off=start+view.get('byteOffset',0);return np.asarray(Image.open(io.BytesIO(b[off:off+view['byteLength']])).convert('RGB'),dtype=float)
skin=atlas('naufrage.glb');gear=atlas('heros-ameliorations.glb');parts=[]
for p in j['parts']:
 parts.append((p['name'],np.array(p['verts']),np.array(p['uv']),np.array(p['index']).reshape(-1,3),skin if p['name']=='Naufrage' else gear))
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
def draw_bands(proj,ox,oy,labels=False):
 for i,b in enumerate(j['bands']):
  pts=[proj(p) for p in b['points']];pstr=' '.join(f'{x+ox:.1f},{y+oy:.1f}' for x,y in pts);svg.append(f'<polyline points="{pstr}" fill="none" stroke="#251c12" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><polyline points="{pstr}" fill="none" stroke="#ffca6a" stroke-width="5" stroke-dasharray="8 4" stroke-linejoin="round" stroke-linecap="round"/>')
  for a in [pts[0],pts[-1]]:svg.append(f'<circle cx="{a[0]+ox:.1f}" cy="{a[1]+oy:.1f}" r="4.1" fill="#1c2b2d" stroke="#ffca6a" stroke-width="2"/>')
  if labels:
   x,y=pts[-1];line(x+ox,y+oy,x+ox+55,y+oy+(-17 if i==0 else 16));text(x+ox+61,y+oy+(-13 if i==0 else 20),f'0{i+1}',15,'#ffca6a','700')
text(45,37,'DUSKVARN  /  ATELIER DE CONCEPTION',17,'#e8bf64','700');text(45,83,'Port de hache au dos',39,'#f0eee4','700');text(45,111,'J6 • étude de retenue visible — modèle original, aucun nouvel accessoire fabriqué',18,'#b3c7c1');text(1553,42,'LAB  /  PLAN 01',18,'#e8bf64','700','end');text(1553,73,'À VALIDER AVANT MODÉLISATION',14,'#f4a87b','700','end')
for i,(angle,title,sub) in enumerate([(180,'A  DOS','retenues sur le sac'),(90,'B  PROFIL DROIT','écartement à respecter'),(145,'C  OBLIQUE ARRIÈRE','lecture réelle de la silhouette')]):
 x=45+i*515;y=133;panel(x,y,480,625);text(x+18,y+30,title,19,'#e8bf64','700');text(x+18,y+54,sub,14,'#b3c7c1');ox=x+10;oy=y+21;data,im=render(angle,PW,PH,S,CX,GROUND);png(ox,oy,PW,PH,data);pr=projector(angle,S,CX,GROUND)
 # base datum and scale; labels/overlays are explicitly prospective.
 line(x+35,oy+GROUND,x+445,oy+GROUND,'#667b72',1,'5 4');draw_bands(pr,ox,oy,labels=i!=1)
 text(x+18,y+607,'Projection orthographique · échelle identique',12,'#aebdb6')
# Bottom left detail, true side projection magnified around measured gap.
x,y=45,780;panel(x,y,885,230);text(x+18,y+30,'D   DÉTAIL DE RETENUE — PROFIL AGRANDI',18,'#e8bf64','700')
# magnified crop near actual shaft/head/back vertices. Camera +X; screen x=-z.
dw,dh=365,165;ss=1100;cx=150-ss*.48;ground=80+ss*1.514;data,im=render(90,dw,dh,ss,cx,ground);ox=x+15;oy=y+47;png(ox,oy,dw,dh,data);pr=projector(90,ss,cx,ground)
# actual nearest measured vertex to triangle pair; dimension interval projected, exact 3.64cm value.
qa=[-.012507660332930028,1.5139479284452033,-.496098622675942];qb=[-.012507660332928916,1.514272061980492,-.4596898635163305];a=pr(qa);b=pr(qb)
for pt in [a,b]:svg.append(f'<circle cx="{ox+pt[0]:.1f}" cy="{oy+pt[1]:.1f}" r="3.5" fill="#ffdc91" stroke="#111c20" stroke-width="1.8"/>')
ydim=oy+35;line(ox+a[0],ydim,ox+b[0],ydim,'#ffe19b',1.5,markers=True);line(ox+a[0],ydim,ox+a[0],oy+a[1],'#ffe19b',1,'3 3');line(ox+b[0],ydim,ox+b[0],oy+b[1],'#ffe19b',1,'3 3');text(ox+(a[0]+b[0])/2,ydim-8,'3,64 cm',13,'#ffe19b','700','middle')
text(x+406,y+59,'Écart neutre échantillonné',18,'#f0eee4','700');text(x+406,y+85,'Manche → peau du sac : 3,64 cm minimum',15);text(x+406,y+108,'Médiane 8,53 cm · tête : minimum 4,39 cm',14,'#b3c7c1');text(x+406,y+134,'01 / 02 — deux liens à concevoir',17,'#ffca6a','700');text(x+406,y+160,'Appuis sur le sac ; boucle autour du manche.',14);text(x+406,y+183,'Pointillés = proposition, aucune sangle actuelle.',14,'#f4a87b');text(x+406,y+205,'Distance sommet→triangle, pas min universel.',12,'#aebdb6')
x,y=950,780;panel(x,y,605,230);text(x+18,y+30,'CONTRAT VISUEL & SUITE',18,'#e8bf64','700');text(x+18,y+60,'Hache II originale · échelle 1 · Spine',18,'#f0eee4','700');text(x+18,y+85,'Centre (−5, 169, −53,5) cm · inclinaison +12°',15);text(x+18,y+111,'579 poses mesurées : 0 clip hache/peau,',15);text(x+18,y+133,'vêtement ou rail à ce montage test.',15);text(x+18,y+159,'À créer : retenues visibles et main ↔ dos.',15,'#ffca6a','700');text(x+18,y+181,'Retour en main avant geste : à qualifier.',14);text(x+18,y+205,'Ni modèle J6, ni animation, ni production.',14,'#f4a87b')
text(45,1031,'Sources : vrai rig 133d31 · preuve 1e127602 · UV/atlas d’origine, éclairage technique CPU · pas un rendu jeu',11,'#8fa69d');text(1555,1031,'PLAN PROSPECTIF  •  24 DÉC.',11,'#8fa69d','700','end')
svg.append('</svg>');(OUT/'planche-port-hache.svg').write_text(''.join(svg))
