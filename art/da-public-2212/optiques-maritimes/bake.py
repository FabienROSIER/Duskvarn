"""Extrait octet pour octet les accessors et l'atlas du GLB Blender scellé."""
from pathlib import Path
import base64, io, json, struct, hashlib
from PIL import Image
root=Path(__file__).resolve().parents[3];folder=Path(__file__).resolve().parent
raw=(root/'src/assets/optiques-maritimes.glb').read_bytes()
assert raw[:4]==b'glTF';n=struct.unpack_from('<I',raw,12)[0]; j=json.loads(raw[20:20+n]);bin=raw[28+n:]
assert len(j['nodes'])==len(j['meshes'])==4 and len(j['images'])==1 and len(j['materials'])==1
names=['VerreAmbre','BagueFeu','EmboutFourche','LosangeDore'];assert [x['name'] for x in j['nodes']]==names
enc=lambda b:base64.b64encode(b).decode()
def view(i):
 v=j['bufferViews'][i];assert v['buffer']==0 and 'byteStride' not in v
 off=v.get('byteOffset',0);return bin[off:off+v['byteLength']]
def attr(i):
 a=j['accessors'][i];assert 'sparse' not in a and a.get('byteOffset',0)==0 and not a.get('normalized',False)
 component=a['componentType'];size={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];b=view(a['bufferView']);assert len(b)==a['count']*size*{5123:2,5126:4}[component]
 return [component,size,enc(b)]
data={}
for node in j['nodes']:
 assert not any(x in node for x in ['matrix','translation','rotation','scale']);m=j['meshes'][node['mesh']];assert len(m['primitives'])==1
 p=m['primitives'][0];assert p['material']==0 and set(p['attributes'])=={'POSITION','NORMAL','TEXCOORD_0'}
 data[node['name']]={**{k:attr(i) for k,i in p['attributes'].items()},'index':attr(p['indices'])}
image=view(j['images'][0]['bufferView']);assert image==(folder/'textures/atlas.png').read_bytes()
atlas=Image.open(io.BytesIO(image)).convert('RGBA');assert atlas.size==(128,128);rgba=atlas.tobytes();(folder/'textures/atlas.rgba').write_bytes(rgba)
(root/'src/amers-optiques-data.ts').write_text('// Exact GLB accessors and decoded PNG pixels; do not hand-edit.\nexport const data='+json.dumps(data,separators=(',',':'))+' as const;\nexport const rgba='+json.dumps(enc(rgba))+';\n')
print('GLB SHA256',hashlib.sha256(raw).hexdigest(),'atlas RGBA SHA256',hashlib.sha256(rgba).hexdigest())
