"""Copy authored Blender accessors byte-for-byte, never create new vertices."""
from pathlib import Path
import base64, json, struct, hashlib
root=Path(__file__).resolve().parents[2]
b=(root/'src/assets/rivage.glb').read_bytes(); n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);bin=b[28+n:]
keys='trunk crown stump logs rocks reeds berry grass shingle basalt bent reef lantern fork diamond'.split()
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
# Split out the exact remaining accessors for the network-only loader; the
# original source GLB remains unchanged and is the reference for tests.
import copy
res=copy.deepcopy(g);res['nodes']=[];res['meshes']=[];res['accessors']=[];res['bufferViews']=[];blob=bytearray()
for node in g['nodes']:
 if node['name'] in keys: continue
 new_node=copy.deepcopy(node);m=copy.deepcopy(g['meshes'][node['mesh']]);primitive,=m['primitives']
 def accessor(old):
  a=copy.deepcopy(g['accessors'][old]);v=copy.deepcopy(g['bufferViews'][a['bufferView']]);source=v['byteOffset'];length=v['byteLength']
  while len(blob)%4:blob.append(0)
  v['byteOffset']=len(blob);blob.extend(bin[source:source+length]);a['bufferView']=len(res['bufferViews']);res['bufferViews'].append(v)
  new=len(res['accessors']);res['accessors'].append(a);return new
 primitive['attributes']={k:accessor(v) for k,v in primitive['attributes'].items()};primitive['indices']=accessor(primitive['indices'])
 new_node['mesh']=len(res['meshes']);res['nodes'].append(new_node);res['meshes'].append(m)
res['scenes'][0]['nodes']=list(range(len(res['nodes'])));res['buffers'][0]['byteLength']=len(blob)
while len(blob)%4:blob.append(0)
j=json.dumps(res,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
header=struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(blob));rest=header+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(blob),b'BIN\0')+blob
(root/'src/assets/rivage-restant.glb').write_bytes(rest)
