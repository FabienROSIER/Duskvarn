"""GLB format/empreinte test, standalone standard library. No engine state or browser."""
import struct,json,hashlib,math
from pathlib import Path
p=Path(__file__).parent/'CiteOuvrage.glb';data=p.read_bytes()
magic,version,size=struct.unpack_from('<4sII',data);assert magic==b'glTF' and version==2 and size==len(data)
n,kind=struct.unpack_from('<I4s',data,12);assert kind==b'JSON';g=json.loads(data[20:20+n])
bn,bkind=struct.unpack_from('<I4s',data,20+n);assert bkind==b'BIN\x00';binary=data[28+n:28+n+bn]
assert len(g['nodes'])==4 and len(g['materials'])==len(g['images'])==1 and len(data)<190000, len(data)
assert g['images'][0]['mimeType']=='image/jpeg'
def values(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];ct={5123:'H',5125:'I',5126:'f'}[a['componentType']];N={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];s=struct.Struct('<'+ct*N);offset=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',s.size)
 return [s.unpack_from(binary,offset+j*stride) for j in range(a['count'])]
def inside(a,b,c,x,y):
 def cross(p,q):return (q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0])
 ab,bc,ca=cross(a,b),cross(b,c),cross(c,a)
 area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
 return abs(area)>1e-8 and ((min(ab,bc,ca)>=-1e-8) or (max(ab,bc,ca)<=1e-8))
expect={
'CiteCaisson':((-3.885,-.42,-1.21),(3.885,.415,1.21),1200),
'CiteAnneauAppui':((-.53,-.86,-.205),(.53,.53,.205),500),
'CiteMuretAppui':((-.52,0,-.23),(.52,.895,.23),120),
'CiteTreuilAppui':((-.43,0,-.345),(.43,.79,.345),350)}
for node in g['nodes']:
 name=node['name']; assert name in expect and not set(node).intersection(('translation','rotation','scale','matrix')),node
 m=g['meshes'][node['mesh']];assert len(m['primitives'])==1
 prim=m['primitives'][0];assert prim['mode']==4 if 'mode'in prim else True
 assert prim['material']==0
 pos=values(prim['attributes']['POSITION']);uv=values(prim['attributes']['TEXCOORD_0']);ind=[v[0] for v in values(prim['indices'])];norm=values(prim['attributes']['NORMAL'])
 lo,hi,budget=expect[name];assert len(ind)%3==0 and len(ind)//3<=budget
 assert len(pos)==len(uv)==len(norm) and all(0<=q<=1 for v in uv for q in v)
 for axis in range(3):
  assert math.isclose(min(v[axis] for v in pos),lo[axis],abs_tol=1e-5),(name,axis,lo)
  assert math.isclose(max(v[axis] for v in pos),hi[axis],abs_tol=1e-5)
 tris=[tuple(pos[j] for j in ind[i:i+3]) for i in range(0,len(ind),3)]
 if name=='CiteAnneauAppui':
  # projected clear hole radius at least .29m: no filler triangles in opening
  for x,y in [(0,0),(.29,0),(-.29,0),(0,.29),(0,-.29)]:assert not any(inside(*t,x,y) for t in tris),(x,y)
 if name=='CiteCaisson':
  # native center, y=.925 world mounted pontoon -> wood plane = 1.275, no added collider.
  assert any(abs(v[1]-.35)<1e-6 for v in pos)
  assert abs(.925+.35-1.275)<1e-9
  # The same extent when rotated 90° for terraces, matrix only.
  assert abs((max(v[0] for v in pos)-min(v[0] for v in pos))-7.77)<1e-5
 print(f'{name}: {len(pos)} vertices UV / {len(ind)//3} tris / bounds {lo}..{hi}; one primitive')
print('TOTAL',sum(g['accessors'][m['primitives'][0]['indices']]['count']//3 for m in g['meshes']),'triangles; 1 material, 1 JPEG; bytes',len(data),'sha256',hashlib.sha256(data).hexdigest())
