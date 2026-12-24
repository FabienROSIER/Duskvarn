"""Projection technique : vrais triangles/UV/atlas, annotations 2D prospectives.
Run from repo root after export.mjs -> .j6-carrier-projection.json.
No new model; rasterized orthographic views embedded in annotated vector board.
"""
import base64,io,json,math,struct
from pathlib import Path
import numpy as np
from PIL import Image
OUT=Path('docs/proofs/hero-gear-audit-24dec');old=json.loads(Path('.hero-gear-audit-geometry.json').read_text());new=json.loads(Path('.hero-gear-audit-new-geometry.json').read_text())
def atlas(file):
 b=(Path('.hero-audit-new-pack.glb') if file=='heros-lisibilite.glb' else Path('src/assets',file)).read_bytes();n,_=struct.unpack_from('<II',b,12);d=json.loads(b[20:20+n]);start=20+n+8
 mat=d['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index'];im=d['images'][d['textures'][mat]['source']];view=d['bufferViews'][im['bufferView']];off=start+view.get('byteOffset',0);return np.asarray(Image.open(io.BytesIO(b[off:off+view['byteLength']])).convert('RGB'),dtype=float)
cache={};parts=[]
def use(j,label):
 global parts
 row=next(r for r in j['normal'] if r['label']==label)
 parts=[]
 for p in row['parts']:
  f=p['source'];assert f
  if f not in cache:cache[f]=atlas(f)
  parts.append((p['name'],np.array(p['verts']),np.array(p['uv']),np.array(p['index']).reshape(-1,3),cache[f]))
# Camera direction is toward viewer; true orthographic projection, equal metres/pixel.
def axes(angle):
 t=math.radians(angle);pitch=.785;r=np.array([math.cos(t),0,-math.sin(t)]);d=np.array([math.sin(t)*math.cos(pitch),math.sin(pitch),math.cos(t)*math.cos(pitch)]);return r,d,np.cross(d,r)
def render(angle,w,h,scale,cx,ground):
 r,d,u=axes(angle);canvas=np.zeros((h,w,4),np.uint8);labels=np.zeros((h,w),np.int16);zbuf=np.full((h,w),-np.inf);light=d*.72+np.array([.18,.75,.0]);light/=np.linalg.norm(light)
 for mi,(name,verts,uv,indices,tex) in enumerate(parts,1):
  proj=np.column_stack((cx+verts@r*scale,ground-verts@u*scale,verts@d));th,tw,_=tex.shape
  for tri in indices:
   A,B,C=proj[tri];xmin=max(0,int(np.floor(min(A[0],B[0],C[0]))));xmax=min(w-1,int(np.ceil(max(A[0],B[0],C[0]))));ymin=max(0,int(np.floor(min(A[1],B[1],C[1]))));ymax=min(h-1,int(np.ceil(max(A[1],B[1],C[1]))));
   if xmin>xmax or ymin>ymax:continue
   v0=B[:2]-A[:2];v1=C[:2]-A[:2];den=v0[0]*v1[1]-v0[1]*v1[0]
   if abs(den)<1e-9:continue
   yy,xx=np.mgrid[ymin:ymax+1,xmin:xmax+1];px=xx+.5-A[0];py=yy+.5-A[1];b=(px*v1[1]-py*v1[0])/den;c=(v0[0]*py-v0[1]*px)/den;a=1-b-c;depth=a*A[2]+b*B[2]+c*C[2];z=zbuf[ymin:ymax+1,xmin:xmax+1];mask=(a>=-1e-7)&(b>=-1e-7)&(c>=-1e-7)&(depth>z)
   if not mask.any():continue
   raw=verts[tri];n=np.cross(raw[1]-raw[0],raw[2]-raw[0]);norm=np.linalg.norm(n);shade=.68+.32*max(0,float(np.dot(n/norm,light))) if norm>1e-10 else .68
   t0,t1,t2=uv[tri];U=np.clip(a*t0[0]+b*t1[0]+c*t2[0],0,1);V=np.clip(a*t0[1]+b*t1[1]+c*t2[1],0,1);rgb=np.clip(tex[np.minimum(th-1,(V*th).astype(int)),np.minimum(tw-1,(U*tw).astype(int))]*shade,0,255).astype(np.uint8)
   region=canvas[ymin:ymax+1,xmin:xmax+1];region[mask,:3]=rgb[mask];region[mask,3]=255;z[mask]=depth[mask];labels[ymin:ymax+1,xmin:xmax+1][mask]=mi
 im=Image.fromarray(canvas,'RGBA');out=io.BytesIO();im.save(out,format='PNG',optimize=True);return im,{name:int((labels==i).sum()) for i,(name,*_) in enumerate(parts,1)}
# Controls: native poses identical body coordinates across candidates; ambient CPU shader, not game.
# 844×390 vertical 17.388m is historical normal landscape framing at .127, used as a comparator only.
W,H=1400,970;scale=390/17.388
svg=[f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{W}" height="{H}">','<rect width="1400" height="970" fill="#111c20"/>']
def text(x,y,t,size=16,fill='#e8e5d5',weight='400'):
 import html
 svg.append(f'<text x="{x}" y="{y}" fill="{fill}" font-family="DejaVu Sans,sans-serif" font-size="{size}" font-weight="{weight}">{html.escape(t)}</text>')
def panel(x,y,w,h):svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="10" fill="#1d2b2d" stroke="#49615e"/>')
def png(x,y,im):
 buf=io.BytesIO();im.save(buf,format='PNG');data=base64.b64encode(buf.getvalue()).decode();w,h=im.size
 svg.append(f'<image x="{x}" y="{y}" width="{w}" height="{h}" xlink:href="data:image/png;base64,{data}"/>')
rows=[('Base .131',old,'axe-base'),('I .131',old,'axe-I'),('I LAB',new,'axe-I'),('II .131',old,'axe-II'),('II LAB',new,'axe-II')]
text(30,40,'DUSKVARN / AUDIT ÉQUIPEMENT RÉEL',16,'#e8bf64','700');text(30,83,'Haches : modèle monté, cadrage égal',35,'#f0eee4','700')
text(30,111,'.131 / .132 cumul : pack ancien · LAB 3a543 : pack lisibilité · peau identique à chaque comparaison',16,'#b3c7c1')
metrics=[]
# 3 matched camera angles, show 1:1 raw and 4× inspection, actual color atlases.
for i,(title,j,label) in enumerate(rows):
 x=30+i*270;panel(x,132,255,486);text(x+15,163,title,19,'#e8bf64','700')
 use(j,label)
 for k,angle in enumerate([225,270,315]):
  # true 2x supersampling, then downsample to actual display size; larger inspection rendered separately.
  a,counts=render(angle,144,144,scale*2,72,98)
  small=a.resize((72,72),Image.Resampling.LANCZOS)
  large,_=render(angle,160,130,scale*2.4,80,95)
  y=175+k*143;text(x+9,y+15,f'{angle}°',12,'#aebdb6')
  png(x+7,y+23,small);png(x+85,y,large)
  stats={name:round(n/4,2) for name,n in counts.items()};metrics.append({'title':title,'label':label,'angle':angle,'visiblePixelArea2x':stats})
  gear=next((n for n in stats if n!='Naufrage'),None);text(x+9,y+116,f'{stats.get(gear,0):.1f} px² outil',12,'#b3c7c1')
# Other levels currently mounted, show same posture per pair. Pic mining pose and cape idle.
text(30,650,'Autres équipements : vrai niveau visuel .131, pas de nouveau modèle dans LAB haches',19,'#e8bf64','700')
others=[('Pic I · minage','pic-I-mine',270),('Pic II · minage','pic-II-mine',270),('Cape I · repos','cape-I',145),('Veste II · repos','veste-II',145)]
for i,(title,label,angle) in enumerate(others):
 x=30+i*340;panel(x,665,325,228);text(x+12,693,title,16,'#e8bf64','700');use(old,label);small,c=render(angle,144,144,scale*2,72,98);png(x+15,727,small.resize((72,72),Image.Resampling.LANCZOS));large,_=render(angle,205,185,scale*2.8,78,132);png(x+112,701,large)
text(30,925,'1:1 à gauche de chaque case (≈40 px, comparateur normal historique) · inspection agrandie à droite · pas rendu du jeu.',14,'#b3c7c1')
text(30,950,'Couleurs = atlas GLB vrais, lumière CPU simplifiée. Aire visible outil entier en px² : pas un test de perception ni de FPS.',14,'#f4a87b')
svg.append('</svg>');(OUT/'comparatif.svg').write_text(''.join(svg));(OUT/'projection-metrics.json').write_text(json.dumps(metrics,indent=2))
