"""CPU-only static audit: project actual indexed GLB triangles at exact 94526c.
No authored model changes, no game/runtime. Identical pivot and scale for pair.
Usage: python silhouettes.py /path/to/git/repo
"""
import json,struct,subprocess,hashlib,math,sys
from collections import Counter
from PIL import Image,ImageDraw,ImageChops
from pathlib import Path
from functools import lru_cache
R=Path(sys.argv[1]);S='94526c72f1d3e14de3d673cd40b00cd4ac92438d'
@lru_cache
def read(f):
 return subprocess.check_output(['git','-C',str(R),'show',S+':'+f])
def get(f,name):
 raw=read(f);n=struct.unpack_from('<I',raw,12)[0];g=json.loads(raw[20:20+n]);data=raw[28+n:]
 def arr(i):
  a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];N={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];fmt='<'+{5126:'f',5123:'H',5125:'I',5121:'B'}[a['componentType']]*N
  size=struct.calcsize(fmt);offset=v.get('byteOffset',0)+a.get('byteOffset',0)
  return [struct.unpack_from(fmt,data,offset+k*v.get('byteStride',size)) for k in range(a['count'])]
 node=next(v for v in g['nodes'] if v['name']==name);assert not any(k in node for k in ('translation','rotation','scale','matrix')),(f,name,node)
 tris=[]
 for p in g['meshes'][node['mesh']]['primitives']:
  pts=arr(p['attributes']['POSITION']);idx=[a[0] for a in arr(p['indices'])] if 'indices' in p else list(range(len(pts)))
  assert len(idx)%3==0 and p.get('mode',4)==4
  tris.extend([tuple(pts[i] for i in idx[k:k+3]) for k in range(0,len(idx),3)])
 assert len(tris)>0
 points=[v for t in tris for v in t];bbox=[round(v,6) for a in range(3) for v in (min(p[a] for p in points),max(p[a] for p in points))]
 print(f,name,'tris',len(tris),'aabb',bbox,'sha256',hashlib.sha256(raw).hexdigest())
 return tris
assets='src/assets/'
up=assets+'ateliers-ameliorations.glb'
pairs=[('Mur I > révision II',assets+'mur.glb','Wall','Mur'),('Mur II historique > révision II',assets+'construction-bois.glb','WallII','Mur'),('Établi I > révision II',assets+'etabli.glb','Workbench','Etabli'),('Établi II historique > révision II','art/da-public-2212/ateliers/Ateliers.glb','WorkbenchII','Etabli'),('Scierie I > révision II',assets+'scierie.glb','Sawmill','Scierie'),('Jardin I > révision II',assets+'potager.glb','Bed','Jardin')]
def cross(a,b):return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def unit(a):l=math.hypot(*a);return tuple(x/l for x in a)
def dot(a,b):return sum(x*y for x,y in zip(a,b))
def project(dir,pts):
 d=unit(dir);r=unit(cross((0,1,0),d));u=unit(cross(d,r));return [(dot(p,r),dot(p,u)) for p in pts]
def masks(a,b,dir,N=384):
 p,q=[[project(dir,t) for t in z] for z in (a,b)]
 allpts=[v for t in p+q for v in t];xs=[x for x,y in allpts];ys=[y for x,y in allpts];x0,x1=min(xs),max(xs);y0,y1=min(ys),max(ys)
 scale=(N-20)/max(x1-x0,y1-y0)
 def convert(tris):
  im=Image.new('1',(N,N));dr=ImageDraw.Draw(im)
  for t in tris:dr.polygon([(N/2+(x-(x0+x1)/2)*scale,N/2-(y-(y0+y1)/2)*scale) for x,y in t],fill=1)
  return im
 return convert(p),convert(q)
for label,f,n,name in pairs:
 a=get(f,n);b=get(up,name)
 # canonical actual triangle coordinate comparison (not triangle count only)
 A=Counter(tuple(sorted(tuple(round(v,5) for v in pt) for pt in t)) for t in a)
 B=Counter(tuple(sorted(tuple(round(v,5) for v in pt) for pt in t)) for t in b)
 assert A!=B
 print(label,'shared geometric triangles at 1e-5',sum((A&B).values()))
 for desc,dir in [('front',(0,0,1)),('side',(1,0,0)),('oblique',(2,2.5,5))]:
  m,n=masks(a,b,dir)
  union=ImageChops.logical_or(m,n).histogram()[255];diff=ImageChops.logical_xor(m,n).histogram()[255]
  print(desc,'silhouette xor/union',round(100*diff/union,2),'%', 'mask',union)
print('PASS: six distinct true GLB pairs, same pivot + shared projection scale. Silhouette only, not visibility in gameplay.')
