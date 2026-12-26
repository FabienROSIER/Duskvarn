"""Verify binary glTF unit bounds, complete atlas / primitives, triangles and reproducible export."""
import json, struct,sys,hashlib,math
from pathlib import Path
D=Path(__file__).resolve().parent;p=Path(sys.argv[1]) if len(sys.argv)>1 else D.parents[1]/'src/assets/assises-massif.glb';data=p.read_bytes();magic,v,n=struct.unpack_from('<4sII',data);assert magic==b'glTF' and v==2 and n==len(data)
l,t=struct.unpack_from('<I4s',data,12);assert t==b'JSON';g=json.loads(data[20:20+l]);assert len(g['textures'])==len(g['images'])==len(g['materials'])==1
spec={'TopUnit':([-1.1,-.10,-.85],[1.1,0,.85]),'PostUnit':([-.11,0,-.11],[.11,1,.11]),'StonePostUnit':([-.22,0,-.22],[.22,1,.22]),'BraceUnit':([-.045,0,-.045],[.045,1,.045]),'RampUnit':([-.45,-.055,0],[.45,0,1.2])}
out={}
for node in g['nodes']:
 name=node['name']; assert name in spec and 'mesh' in node; assert not {'translation','rotation','scale','matrix'}&node.keys(),node
 m=g['meshes'][node['mesh']];assert len(m['primitives'])==1; q=m['primitives'][0];assert q.get('mode',4)==4 and q['material']==0 and 'TEXCOORD_0' in q['attributes']; xyz=g['accessors'][q['attributes']['POSITION']];idx=g['accessors'][q['indices']];assert idx['count']%3==0
 for k,v in zip(('min','max'),spec[name]):assert all(abs(a-b)<2e-6 for a,b in zip(xyz[k],v)),(name,k,xyz[k],v)
 out[name]={'bounds':[xyz['min'],xyz['max']],'tris':idx['count']//3}
assert out.keys()==spec.keys();assert sum(q['tris'] for q in out.values())<=650
print(json.dumps({'sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data),'units':out,'triangles':sum(q['tris'] for q in out.values()),'atlas':len(g['textures'])},indent=2))
