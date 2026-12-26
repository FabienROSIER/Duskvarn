from pathlib import Path
from io import BytesIO
import struct,json,math,hashlib,sys
from PIL import Image
D=Path(__file__).resolve().parent
OLD=D.parent/'recovery-massif-2212/abri-alpin/AbriAlpin.glb'
def read(p):
 r=p.read_bytes(); assert r[:4]==b'glTF' and struct.unpack_from('<I',r,8)[0]==len(r)
 n=struct.unpack_from('<I',r,12)[0]; return json.loads(r[20:20+n]),r[28+n:]
def acc(j,b,i):
 a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]
 q=struct.Struct('<'+{5126:'f',5123:'H',5125:'I'}[a['componentType']]*{'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']])
 off=v.get('byteOffset',0)+a.get('byteOffset',0);return [q.unpack_from(b,off+v.get('byteStride',q.size)*k) for k in range(a['count'])]
def mesh(j,b,n):
 o=next(o for o in j['nodes'] if o['name']==n);assert not set(o)&{'translation','rotation','scale','matrix'}
 p,=j['meshes'][o['mesh']]['primitives'];a=p['attributes'];return acc(j,b,a['POSITION']),acc(j,b,a['TEXCOORD_0']),[x[0] for x in acc(j,b,p['indices'])],p['material']
def ims(j,b):
 return [b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']] for im in j['images'] for v in [j['bufferViews'][im['bufferView']]]]
def bounds(p):return [(min(x[k] for x in p),max(x[k] for x in p)) for k in [0,2]]
old,ob=read(OLD); j,b=read(Path(sys.argv[1]) if len(sys.argv)>1 else D/'AbriAlpinM3.glb')
assert len(j['nodes'])==len(j['meshes'])==3 and len(j['materials'])==len(j['images'])==2 and not j.get('animations') and not j.get('skins')
for n,t in [('MassifRoofCloth',252),('MassifRoofFrame',1120),('MassifRoofPostUnit',60)]:
 p,u,i,m=mesh(j,b,n); op,ou,oi,om=mesh(old,ob,n)
 assert len(i)//3==t and all(0<=x<=1 for uv in u for x in uv) and all(math.isfinite(x) for q in p for x in q)
 assert all(abs(a-c)<1e-6 for q,r in zip(bounds(p),bounds(op)) for a,c in zip(q,r))
 assert len(p)==len(u) and max(i)<len(p)
 assert sorted(u)==sorted(ou)
 assert j['materials'][m].get('doubleSided',False)==(n=='MassifRoofCloth')
 if n.endswith('Cloth'):c,ci=p,i;assert min(y for x,y,z in p)>.075
 elif n.endswith('Frame'):f=p;assert min(y for x,y,z in p)>=-1e-6
 else:
  assert min(y for x,y,z in p)==0 and max(y for x,y,z in p)==1 and max(math.hypot(x,z) for x,y,z in p)<=.11
  assert (p,u,i)==(op,ou,oi)
 if not n.endswith('PostUnit'):assert p!=op,'RED: réelle sculpture absente '+n
tris=[[c[k] for k in ci[i:i+3]] for i in range(0,len(ci),3)]
def covered(x,z):
 for tri in tris:
  v=[(b[0]-a[0])*(z-a[2])-(b[2]-a[2])*(x-a[0]) for a,b in zip(tri,tri[1:]+tri[:1])]
  if all(q>=-1e-6 for q in v) or all(q<=1e-6 for q in v):return True
 return False
assert sum(covered(-1.85+3.7*i/32,-1.34+2.68*k/24) for i in range(33) for k in range(25))==825
for x,z in [(-1.7,-1.24),(1.7,-1.24),(-1.7,1.24),(1.7,1.24)]:
 assert sorted(q for q in f if q[1]==0 and math.hypot(q[0]-x,q[2]-z)<.102)==sorted(q for q in mesh(old,ob,'MassifRoofFrame')[0] if q[1]==0 and math.hypot(q[0]-x,q[2]-z)<.102)
assert sorted(Image.open(BytesIO(i)).size for i in ims(j,b))==[(256,256),(512,512)] and set(ims(j,b))!=set(ims(old,ob))
print('PASS 825/825 couverture, 4 douilles exactes, 1612 tris visibles, PostUnit exact, atlas 512/256, AABB XZ exact, UV conservées')
