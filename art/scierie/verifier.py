"""Validation autonome du GLB par lecture des accessors, des noeuds et de l'atlas."""
import struct,json,hashlib,io
from pathlib import Path
from PIL import Image
D=Path(__file__).parent;raw=(D/'Scierie.glb').read_bytes()
magic,version,total=struct.unpack_from('<4sII',raw); assert magic==b'glTF' and version==2 and len(raw)==total and total<=250000
n,typ=struct.unpack_from('<I4s',raw,12);assert typ==b'JSON';j=json.loads(raw[20:20+n]);binary=raw[28+n:]
assert len(j['meshes'])==3 and len(j['nodes'])==3 and len(j['materials'])==1 and len(j['textures'])==1 and len(j['images'])==1
result={};totaltri=0
for node in j['nodes']:
    name=node['name']; assert name in ('Sawmill','Cutter','Lumber')
    mv=j['meshes'][node['mesh']];p,=mv['primitives'];assert p['material']==0 and p.get('mode',4)==4
    assert set(p['attributes'])=={'NORMAL','POSITION','TEXCOORD_0'} and node.get('rotation',[0,0,0,1])==[0,0,0,1] and node.get('scale',[1,1,1])==[1,1,1]
    trans=node.get('translation',[0,0,0]);assert all(abs(a-b)<.00001 for a,b in zip(trans,([0,1.55,0] if name=='Cutter' else [0,0,0])))
    a=j['accessors'][p['attributes']['POSITION']];tri=j['accessors'][p['indices']]['count']//3;totaltri+=tri
    lo=[round(a['min'][k]+trans[k],5) for k in range(3)];hi=[round(a['max'][k]+trans[k],5) for k in range(3)]
    result[name]={'triangleCount':tri,'glTFTranslation':trans,'localMin':a['min'],'localMax':a['max'],'worldMin':lo,'worldMax':hi}
assert 1000<totaltri<=1800
mat=j['materials'][0];img=j['images'][j['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];assert img['mimeType']=='image/jpeg'
bv=j['bufferViews'][img['bufferView']];o=bv.get('byteOffset',0);tex=binary[o:o+bv['byteLength']];im=Image.open(io.BytesIO(tex));im.load();assert im.size==(656,384)
print(json.dumps({'SHA256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'triangles':totaltri,'atlas':im.size,'atlasBytes':len(tex),'meshes':result},indent=2))
