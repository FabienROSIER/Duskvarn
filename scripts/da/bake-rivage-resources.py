"""Copy authored Blender accessors byte-for-byte, never create new vertices."""
from pathlib import Path
import base64, json, struct, hashlib
root=Path(__file__).resolve().parents[2]
b=(root/'src/assets/rivage.glb').read_bytes(); n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);bin=b[28+n:]
keys='trunk crown stump logs rocks reeds berry grass shingle basalt bent'.split()
result={}
for name in keys:
 m=next(x for x in g['meshes'] if x['name']==name); p,=m['primitives']; node=next(x for x in g['nodes'] if x['name']==name)
 assert all(k not in node for k in ('translation','rotation','scale','matrix'))
 assert p.get('mode',4)==4
 result[name]={}
 for key,idx in dict(p['attributes'],index=p['indices']).items():
  a=g['accessors'][idx]; v=g['bufferViews'][a['bufferView']]; assert 'byteStride' not in v and not a.get('byteOffset')
  s=v['byteOffset']; length=v['byteLength']; raw=bin[s:s+length]
  result[name][key]=[a['componentType'],{'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']],bool(a.get('normalized')),base64.b64encode(raw).decode()]
(root/'src/rivage-resources-data.ts').write_text('// Generated from the existing Blender Rivage GLB; SHA256 '+hashlib.sha256(b).hexdigest()+'. Do not edit.\nexport const data = '+json.dumps(result,separators=(',',':'))+' as const;\n')
