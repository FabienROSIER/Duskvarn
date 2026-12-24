"""Projection technique : vrais triangles/UV/atlas, annotations 2D prospectives.
Run from repo root after export.mjs -> .j6-carrier-projection.json.
No new model; rasterized orthographic views embedded in annotated vector board.
"""
import base64,io,json,math,struct
from pathlib import Path
import numpy as np
from PIL import Image
OUT=Path('art/port-hache-retenues-mobile');j=json.loads(Path('.retenues-mobile-studio-geometry.json').read_text())
def atlas(file):
 b=(Path('art/port-hache-retenues-mobile',file) if file=='RetenuesHache.glb' else Path('src/assets',file)).read_bytes();n,_=struct.unpack_from('<II',b,12);d=json.loads(b[20:20+n]);start=20+n+8
 mat=d['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index'];im=d['images'][d['textures'][mat]['source']];view=d['bufferViews'][im['bufferView']];off=start+view.get('byteOffset',0);return np.asarray(Image.open(io.BytesIO(b[off:off+view['byteLength']])).convert('RGB'),dtype=float)
skin=atlas('naufrage.glb');gear=atlas('heros-ameliorations.glb');strap=atlas('RetenuesHache.glb');parts=[]
for p in j['parts']:
 parts.append((p['name'],np.array(p['verts']),np.array(p['uv']),np.array(p['index']).reshape(-1,3),skin if p['name']=='Naufrage' else strap if p['name'].startswith('Retenue') else gear))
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
text(45,37,'DUSKVARN / ATELIER BLENDER',17,'#e8bf64','700');text(45,83,'Retenues cuir · LOD mobile',39,'#f0eee4','700');text(45,111,'J6 • retient la hache originale au dos — géométrie Blender réelle, sans intégration moteur',18,'#b3c7c1');text(1553,42,'LAB / ASSET 01 LOD',18,'#e8bf64','700','end');text(1553,73,'POSE DE TEST · PAS UNE ANIMATION',14,'#f4a87b','700','end')
for i,(angle,title,sub) in enumerate([(180,'A  DOS','vrais liens de cuir et rivets'),(90,'B  PROFIL DROIT','selles entre sac et manche'),(145,'C  OBLIQUE ARRIÈRE','vraie silhouette du montage')]):
 x=45+i*515;y=133;panel(x,y,480,625);text(x+18,y+30,title,19,'#e8bf64','700');text(x+18,y+54,sub,14,'#b3c7c1');ox=x+10;oy=y+21;data,im=render(angle,PW,PH,S,CX,GROUND);png(ox,oy,PW,PH,data);line(x+35,oy+GROUND,x+445,oy+GROUND,'#667b72',1,'5 4');text(x+18,y+607,'Projection orthographique · même échelle',12,'#aebdb6')
x,y=45,780;panel(x,y,905,230);text(x+18,y+30,'D   DÉTAIL DU VRAI MONTAGE — DOS AGRANDI',18,'#e8bf64','700');dw,dh=395,166;ss=690;cx=dw/2;ground=80+ss*1.47;data,im=render(180,dw,dh,ss,cx,ground);png(x+15,y+47,dw,dh,data)
text(x+435,y+61,'Deux liens visibles, axe échelle 1',18,'#f0eee4','700');text(x+435,y+87,'Bande cuir 35 mm · épaisseur 4 mm',15);text(x+435,y+110,'Selles de retenue épousant le vrai manche',15);text(x+435,y+135,'Pattes sur le sac · contact contrôlé',15);text(x+435,y+160,'Appui du sac : jeu nominal 3 mm.',15,'#ffca6a','700');text(x+435,y+184,'Source .blend + UV/atlas + GLB réimporté.',13,'#b3c7c1');text(x+435,y+206,'Aucune transition main ↔ dos créée.',13,'#f4a87b')
x,y=970,780;panel(x,y,585,230);text(x+18,y+30,'CONTRAT AUTEUR',18,'#e8bf64','700');text(x+18,y+60,'RetenueHaute / RetenueBasse',18,'#f0eee4','700');text(x+18,y+85,'Maillages fermés · UV atlas 256×128',15);text(x+18,y+110,'Hache et rig existants non modifiés.',15);text(x+18,y+135,'Deux liens anatomiquement fixés au sac.',15);text(x+18,y+160,'Contrôle du jeu et des contacts : voir preuve.',14,'#ffca6a');text(x+18,y+184,'Résistance mécanique non simulée.',13,'#b3c7c1');text(x+18,y+206,'Pas de runtime ni publication.',13,'#f4a87b')
text(45,1031,'Sources : vrai rig 133d31 · axe exact1e127 · retentions Blender réimportées · UV/atlas d’origine · projection technique CPU',11,'#8fa69d');text(1555,1031,'STUDIO TECHNIQUE  •  24 DÉC.',11,'#8fa69d','700','end');svg.append('</svg>');(OUT/'studio-retenues.svg').write_text(''.join(svg))
