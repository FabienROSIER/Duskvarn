"""GLB format/empreinte, UV and true morph poses. Stdlib only, no browser/engine."""
from pathlib import Path
import struct,json,math,hashlib
p=Path(__file__).parent/'BeteLisiere.glb';data=p.read_bytes()
magic,version,size=struct.unpack_from('<4sII',data);assert magic==b'glTF' and version==2 and size==len(data)
n,kind=struct.unpack_from('<I4s',data,12);assert kind==b'JSON';g=json.loads(data[20:20+n])
bn,bkind=struct.unpack_from('<I4s',data,20+n);assert bkind==b'BIN\x00';binary=data[28+n:28+n+bn]
assert len(g['nodes'])==3 and len(g['materials'])==len(g['images'])==1 and len(data)<180000
assert g['images'][0]['mimeType']=='image/jpeg' and not g.get('animations') and not g.get('skins'),'no autonomous animation'
assert not any(g['materials'][0].get('emissiveFactor',[0,0,0]))
def values(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];ct={5123:'H',5125:'I',5126:'f'}[a['componentType']];N={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];s=struct.Struct('<'+ct*N);offset=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',s.size)
 return [s.unpack_from(binary,offset+j*stride) for j in range(a['count'])]
def bounds(pts):return tuple(tuple(fn(v[k] for v in pts) for k in range(3)) for fn in [min,max])
def contract(pts):
 lo,hi=bounds(pts);assert lo[0]>=-.71251 and hi[0]<=.71251,(lo,hi);assert lo[1]>=-1e-5 and hi[1]<=.981,(lo,hi);assert lo[2]>=-.52441 and hi[2]<=.52441,(lo,hi);return lo,hi
names={'LisiereCorps':None,'LisiereCollerette':'Alerte','LisiereMandibules':'Pince'};tri=0;neutral=[];alert=[];pinch=[]
for node in g['nodes']:
 name=node['name'];assert name in names and not set(node).intersection(('translation','rotation','scale','matrix')),node
 m=g['meshes'][node['mesh']];assert len(m['primitives'])==1
 prim=m['primitives'][0];assert prim['material']==0
 pos=values(prim['attributes']['POSITION']);uv=values(prim['attributes']['TEXCOORD_0']);ind=[v[0] for v in values(prim['indices'])];norm=values(prim['attributes']['NORMAL']);assert len(pos)==len(uv)==len(norm) and all(0<=q<=1 for v in uv for q in v);assert len(ind)%3==0;tri+=len(ind)//3
 contract(pos);neutral.extend(pos)
 if names[name]:
  assert m['extras']['targetNames']==[names[name]] and m['weights']==[0]
  target=prim['targets'][0];assert set(target)=={'POSITION','NORMAL'}
  delta=values(target['POSITION']);dnormal=values(target['NORMAL']);assert len(delta)==len(dnormal)==len(pos)
  q=[tuple(a+b for a,b in zip(x,y)) for x,y in zip(pos,delta)]
  contract(q)
  # Convex morph interpolation at quarter steps stays within the former silhouette.
  for f in [.25,.5,.75]:contract([tuple(x+y*f for x,y in zip(p,d)) for p,d in zip(pos,delta)])
  assert max(math.dist(x,y) for x,y in zip(pos,q))>.07
  if name=='LisiereCollerette':
   assert max(v[1] for v in q)-max(v[1] for v in pos)>.23
   alert.extend(q);pinch.extend(pos)
  else:
   gap0=min(abs(v[0]) for v in pos if v[2]>.47);gap1=min(abs(v[0]) for v in q if v[2]>.47)
   assert gap1<gap0*.55,(gap0,gap1)
   alert.extend(pos);pinch.extend(q)
  print(name,names[name],len(ind)//3,'tris','pose0',contract(pos),'pose1',contract(q))
 else:
  assert not prim.get('targets') and min(v[1] for v in pos)<.002
  alert.extend(pos);pinch.extend(pos)
  print(name,len(ind)//3,'tris',contract(pos),'sol',min(v[1] for v in pos))
assert tri<1800 and len(neutral)==len(alert)==len(pinch)
for name,pts in [('NEUTRE',neutral),('ALERTE',alert),('PINCE',pinch)]:print(name,contract(pts))
print('TOTAL',tri,'triangles, 3 primitives, 1 matière/1 JPEG, 2 morphs nommés, aucun clip autonome, octets',len(data),'SHA256',hashlib.sha256(data).hexdigest())
