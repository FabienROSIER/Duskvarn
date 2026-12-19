"""Contrôle du GLB et comparaison de tous les triangles avec le modèle Blender déjà déployé."""
from pathlib import Path
from collections import Counter
import os,json,struct,hashlib,io
from PIL import Image
D=Path(__file__).resolve().parent
OUT=Path(os.environ.get('DUSKVARN_ART_OUT',D))
p=OUT/'Ressources-Rivage.glb'
if not p.exists():p=D.parent.parent/'src/assets/ressources-rivage.glb'
def read(p):
 raw=p.read_bytes()
 magic,version,total=struct.unpack_from('<4sII',raw)
 assert (magic,version,total)==(b'glTF',2,len(raw))
 n,kind=struct.unpack_from('<I4s',raw,12);assert kind==b'JSON'
 j=json.loads(raw[20:20+n]);nb,tb=struct.unpack_from('<I4s',raw,20+n);assert tb==b'BIN\x00'
 return raw,j,raw[28+n:28+n+nb]
raw,j,b=read(p)
_,old,oldb=read(D.parent.parent/'src/assets/rivage.glb')
assert len(raw)<160_000
mat,=j['materials'];tt,=j['textures'];im,=j['images'];view=j['bufferViews'][im['bufferView']];off=view.get('byteOffset',0)
pic=Image.open(io.BytesIO(b[off:off+view['byteLength']]));assert pic.size==(768,384) and pic.format=='JPEG';pic.load()
assert mat['pbrMetallicRoughness']['baseColorTexture']['index']==0 and tt['source']==0
def data(j,b,i):
 a=j['accessors'][i];v=j['bufferViews'][a['bufferView']]
 f='<'+{5125:'I',5123:'H',5121:'B',5126:'f'}[a['componentType']]*{'SCALAR':1,'VEC3':3,'VEC2':2,'VEC4':4}[a['type']]
 start=a.get('byteOffset',0)+v.get('byteOffset',0);stride=v.get('byteStride',struct.calcsize(f))
 return [struct.unpack_from(f,b,start+k*stride) for k in range(a['count'])]
def geometry(j,b,prim):
 p=data(j,b,prim['attributes']['POSITION']);inds=data(j,b,prim['indices'])
 tri=Counter(tuple(sorted(tuple(round(a,6) for a in p[k[0]]) for k in inds[i:i+3])) for i in range(0,len(inds),3))
 return tri,len(inds)//3
models={}
assert len(j['nodes'])==3
for node in j['nodes']:
 name=node['name']; assert name in ('logs','rocks','reeds') and not set(node).intersection(('translation','scale','rotation','matrix'))
 prim,=j['meshes'][node['mesh']]['primitives']
 assert prim['material']==0 and set(prim['attributes'])=={'POSITION','NORMAL','TEXCOORD_0','COLOR_0'}
 origin=next(n for n in old['nodes'] if n['name']==name)
 orig,=old['meshes'][origin['mesh']]['primitives']
 a=j['accessors'][prim['attributes']['POSITION']];a0=old['accessors'][orig['attributes']['POSITION']]
 assert a['min']==a0['min'] and a['max']==a0['max']
 g,count=geometry(j,b,prim);g0,n0=geometry(old,oldb,orig)
 assert g==g0 and count==n0
 models[name]={'triangles':count,'vertices_avant':a0['count'],'vertices_apres':a['count'],'aabb':[a['min'],a['max']]}
out=json.dumps({'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'atlas':list(pic.size),'maillages':models,'topologie':'identique triangle par triangle'},indent=2,ensure_ascii=False)
print(out)
if OUT!=D:(OUT/'contrat.json').write_text(out+'\n')
