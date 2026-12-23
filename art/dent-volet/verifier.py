"""Validate actual exported GLB buffer topology, UV and exact native-compatible unit envelopes."""
import json,struct,hashlib,math
from pathlib import Path
p=Path(__file__).parent/'dent-volet.glb';raw=p.read_bytes();magic,v,total=struct.unpack_from('<4sII',raw);assert magic==b'glTF' and v==2 and total==len(raw)
n,t=struct.unpack_from('<I4s',raw,12);assert t==b'JSON';j=json.loads(raw[20:20+n]);n2,t2=struct.unpack_from('<I4s',raw,20+n);assert t2==b'BIN\0';buf=raw[28+n:28+n+n2]
def values(i):
 a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];code={5126:'f',5123:'H',5125:'I'}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];f='<'+code*k;sz=struct.calcsize(f);off=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',sz)
 return [struct.unpack_from(f,buf,off+i*stride) for i in range(a['count'])]
bounds={'VoletCadreUnit':(.10,1,.45),'VoletTenduUnit':(.10,1,.45),'VoletReplieUnit':(.10,.30,.45),'VoletLiaisonUnit':(1.25,.06,.05),'VoletPoigneeUnit':(.07,.40,.06)}
assert len(j['nodes'])==len(j['meshes'])==5 and len(j['materials'])==len(j['images'])==len(j['textures'])==1
metrics={}
for n in j['nodes']:
 name=n['name'];assert name in bounds and not any(x in n for x in ['translation','rotation','scale','matrix','children'])
 pr=j['meshes'][n['mesh']]['primitives'];assert len(pr)==1;pr=pr[0];a=pr['attributes'];assert set(a)>={'POSITION','NORMAL','TEXCOORD_0'}
 pos,norm,uv,ind=values(a['POSITION']),values(a['NORMAL']),values(a['TEXCOORD_0']),values(pr['indices'])
 assert len(pos)==len(norm)==len(uv);assert all(math.isfinite(x) for v in pos+norm+uv for x in v) and all(0<=x<=1 for v in uv for x in v);assert all(.97<=sum(z*z for z in v)<=1.03 for v in norm);assert all(0<=v[0]<len(pos) for v in ind) and len(ind)%3==0
 lo=[min(v[i] for v in pos) for i in range(3)];hi=[max(v[i] for v in pos) for i in range(3)];x,y,z=bounds[name]
 assert lo[0]>=-x-1e-5 and hi[0]<=x+1e-5 and lo[1]>=-1e-5 and hi[1]<=y+1e-5 and lo[2]>=-z-1e-5 and hi[2]<=z+1e-5,(name,lo,hi)
 if name in ('VoletCadreUnit','VoletTenduUnit','VoletPoigneeUnit'):assert abs(hi[1]-y)<1e-5
 metrics[name]={'tris':len(ind)//3,'verts':len(pos),'min':lo,'max':hi}
print(json.dumps({'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'nodes':metrics,'atlas':j['images'][0]},indent=2))
