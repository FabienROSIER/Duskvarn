"""Contrat du GLB Blender indépendant de l'exécution du jeu."""
from pathlib import Path
import os,json,struct,hashlib,io
from PIL import Image
D=Path(__file__).resolve().parent
OUT=Path(os.environ.get('DUSKVARN_ART_OUT',D))
p=OUT/'Vestiges-Rivage.glb'
if not p.exists():p=D.parent.parent/'src/assets/vestiges-rivage.glb'
r=p.read_bytes()
magic,version,total=struct.unpack_from('<4sII',r)
assert (magic,version,total)==(b'glTF',2,len(r)) and len(r)<80_000
n,kind=struct.unpack_from('<I4s',r,12);assert kind==b'JSON'
j=json.loads(r[20:20+n]);nb,tb=struct.unpack_from('<I4s',r,20+n);assert tb==b'BIN\x00'
b=r[28+n:28+n+nb]
radii={'Ashlar':.5,'Lintel':.5,'Slab':.5,'SplitRock':.93417233,'Cap':.85065079,'Chip':.85065079}
mat,=j['materials'];tt,=j['textures'];im,=j['images'];view=j['bufferViews'][im['bufferView']];off=view.get('byteOffset',0)
pic=Image.open(io.BytesIO(b[off:off+view['byteLength']]));assert pic.size==(768,384) and pic.format=='JPEG';pic.load()
assert mat['pbrMetallicRoughness']['baseColorTexture']['index']==0 and tt['source']==0
parts={}
for node in j['nodes']:
    name=node['name'];assert name in radii and not set(node).intersection(('translation','scale','rotation','matrix'))
    prim,=j['meshes'][node['mesh']]['primitives']
    assert prim['material']==0 and set(prim['attributes'])=={'POSITION','NORMAL','TEXCOORD_0'}
    g=j['accessors'][prim['attributes']['POSITION']]
    assert all(abs(n+radii[name])<.00003 for n in g['min'])
    assert all(abs(n-radii[name])<.00003 for n in g['max'])
    parts[name]=j['accessors'][prim['indices']]['count']//3
assert len(parts)==6
tris=sum(parts[k]*v for k,v in {'Ashlar':10,'Lintel':1,'Slab':7,'SplitRock':6,'Cap':1,'Chip':17}.items())
assert tris<=2200
data={'sha256':hashlib.sha256(r).hexdigest(),'bytes':len(r),'atlas':list(pic.size),'tris_templates':parts,'tris_rivage':tris,'draws_lot':1}
formatted=json.dumps(data,ensure_ascii=False,indent=2); print(formatted)
if OUT!=D:(OUT/'contrat.json').write_text(formatted+'\n')
