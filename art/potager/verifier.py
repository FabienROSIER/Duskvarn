"""Contrôle du GLB seul, sans Blender, CDN ni jeu."""
import hashlib,io,json,struct
from pathlib import Path
from PIL import Image
D=Path(__file__).resolve().parent
raw=(D/'Potager.glb').read_bytes()
magic,version,total=struct.unpack_from('<4sII',raw)
assert magic==b'glTF' and version==2 and total==len(raw)<250_000
n,kind=struct.unpack_from('<I4s',raw,12);assert kind==b'JSON'
j=json.loads(raw[20:20+n]);nb,tb=struct.unpack_from('<I4s',raw,20+n);assert tb==b'BIN\x00'
binary=raw[28+n:28+n+nb];assert len(binary)==nb
material,=j['materials'];texture,=j['textures'];im,=j['images']
assert material['pbrMetallicRoughness']['baseColorTexture']['index']==0 and texture['source']==0 and material['doubleSided']
view=j['bufferViews'][im['bufferView']];off=view.get('byteOffset',0)
bio=io.BytesIO(binary[off:off+view['byteLength']])
img=Image.open(bio);assert img.size==(768,384) and img.format=='JPEG';img.load()
pieces={}
assert len(j['scenes'])==1 and len(j['scenes'][0]['nodes'])==4 and len(j['nodes'])==4
for node in j['nodes']:
    assert node.get('translation',[0,0,0])==[0,0,0] and node.get('scale',[1,1,1])==[1,1,1] and node.get('rotation',[0,0,0,1])==[0,0,0,1] and 'matrix' not in node
    prim,=j['meshes'][node['mesh']]['primitives']
    assert prim['material']==0 and 'TEXCOORD_0' in prim['attributes'] and prim.get('mode',4)==4
    indices=j['accessors'][prim['indices']];assert indices['count']%3==0
    pos=j['accessors'][prim['attributes']['POSITION']]
    pieces[node['name']]={'tris':indices['count']//3,'box':[pos['min'],pos['max']],'verts':pos['count']}
assert set(pieces)=={'Bed','GrowFlax','GrowBerries','RipeBerries'}
a,b=pieces['Bed']['box'];assert -1.12<a[0]<-.99 and .99<b[0]<1.12 and -.81<a[2]<-.72 and .72<b[2]<.81
assert -.065<a[1]<=0 and .525<=b[1]<.59
for name in ['GrowFlax','GrowBerries']:
    a,b=pieces[name]['box'];assert -.065<a[1]<-.015 and .37<=b[1]<=.87
t={name:d['tris'] for name,d in pieces.items()}
visible={'empty':t['Bed'],'flax':t['Bed']+t['GrowFlax'],'berries_growing':t['Bed']+t['GrowBerries'],'berries_ripe':t['Bed']+t['GrowBerries']+t['RipeBerries']}
assert max(visible.values())<=1500
res={'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'atlas':list(img.size),'mesh':pieces,'visible':visible}
out=json.dumps(res,ensure_ascii=False,indent=2);(D/'preuves/contrat.json').write_text(out+'\n');print(out)
