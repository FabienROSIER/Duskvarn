"""Copy exact GLB accessors and RGBA pixels of its embedded PNG; no geometry modeling."""
from pathlib import Path
import base64, json, struct, hashlib, io
from PIL import Image
here=Path(__file__).resolve().parent;root=here.parents[2]
b=(root/'src/assets/corde-treuil.glb').read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);raw=b[28+n:]
p,=g['meshes'][0]['primitives'];result={}
for key,idx in dict(p['attributes'],index=p['indices']).items():
 a=g['accessors'][idx];v=g['bufferViews'][a['bufferView']];assert 'byteStride' not in v and not a.get('byteOffset')
 s=v['byteOffset']; length=v['byteLength'];chunk=raw[s:s+length]
 result[key]=[a['componentType'],{'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']],base64.b64encode(chunk).decode()]
v=g['bufferViews'][g['images'][0]['bufferView']];png=raw[v['byteOffset']:v['byteOffset']+v['byteLength']];im=Image.open(io.BytesIO(png)).convert('RGBA');assert im.size==(64,64)
assert png==(here/'textures/atlas.png').read_bytes()
(root/'src/corde-treuil-data.ts').write_text('// Exact Blender GLB accessor bytes and embedded PNG pixels; SHA256 '+hashlib.sha256(b).hexdigest()+'.\nexport const data = '+json.dumps(result,separators=(',',':'))+' as const;\nexport const rgba = '+json.dumps(base64.b64encode(im.tobytes()).decode())+';\n')
print('PNG pixel SHA256',hashlib.sha256(im.tobytes()).hexdigest())
