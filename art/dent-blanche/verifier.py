"""Read actual exported binary buffers, no Blender runtime assumptions."""
import json,struct,hashlib,math
from pathlib import Path
p=Path(__file__).resolve().parent/'dent-blanche.glb';raw=p.read_bytes()
magic,version,total=struct.unpack_from('<4sII',raw)
assert magic==b'glTF' and version==2 and total==len(raw)
n,t=struct.unpack_from('<I4s',raw,12);assert t==b'JSON';j=json.loads(raw[20:20+n]);n2,t2=struct.unpack_from('<I4s',raw,20+n);assert t2==b'BIN\0';buf=raw[28+n:28+n+n2]
def values(i):
 a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];code={5126:'f',5123:'H',5125:'I',5121:'B'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
 f='<'+code*k;sz=struct.calcsize(f);off=v.get('byteOffset',0)+a.get('byteOffset',0);step=v.get('byteStride',sz)
 return [struct.unpack_from(f,buf,off+k*step) for k in range(a['count'])]
expected={'DentWallUnit':([-.5,0,-.5],[.5,1,.5]),'DentRoofUnit':([-.5,0,-.5],[.5,.367,.5]),'DentCoastMarker':([-.32,0,-.22],[.32,2.35,.22])}
assert len(j['nodes'])==len(j['meshes'])==3 and len(j['images'])==len(j['textures'])==len(j['materials'])==1
metrics={}
for node in j['nodes']:
 name=node['name'];assert name in expected
 assert not any(k in node for k in ['translation','rotation','scale','matrix','children']),node
 primitives=j['meshes'][node['mesh']]['primitives'];assert len(primitives)==1;pr=primitives[0];a=pr['attributes'];assert set(a)>={'POSITION','NORMAL','TEXCOORD_0'} 
 ps=values(a['POSITION']);ns=values(a['NORMAL']);uv=values(a['TEXCOORD_0']);indices=values(pr['indices'])
 assert len(ps)==len(ns)==len(uv) and all(math.isfinite(x) for v in ps+ns+uv for x in v)
 assert all(0<=x<=1 for v in uv for x in v) and len(indices)%3==0 and all(0<=i[0]<len(ps) for i in indices)
 assert all(.97<=sum(x*x for x in v)<=1.03 for v in ns)
 lo=[min(v[k] for v in ps) for k in range(3)];hi=[max(v[k] for v in ps) for k in range(3)]
 # Beveled diamond top/edge can recess maximum by at most 1.5cm; wall/roof exact native envelope.
 if name=='DentCoastMarker':
  assert all(x>=a-1e-5 and y<=b+1e-5 for x,y,a,b in zip(lo,hi,*expected[name]))
  assert 2.33<=hi[1]<=2.35+1e-5 and abs(lo[1])<1e-5
 else:
  assert all(abs(x-y)<1e-5 for x,y in zip(lo,expected[name][0])) and all(abs(x-y)<1e-5 for x,y in zip(hi,expected[name][1])),(name,lo,hi)
 metrics[name]={'triangles':len(indices)//3,'vertices':len(ps),'min':lo,'max':hi}
print(json.dumps({'file':p.name,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest(),'nodes':metrics,'materials':len(j['materials']),'atlas':j['images'][0]},indent=2))
