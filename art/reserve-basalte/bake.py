"""Extract exact existing dedicated GLB accessors and canonical RGBA JPEG pixels.
No geometry generation, recolour, repaint, resample, transform or texture edit."""
from pathlib import Path
import base64, hashlib, io, json, struct
from PIL import Image
ROOT=Path(__file__).resolve().parents[2]
src=ROOT/'src/assets/reserve-basalte.glb'
raw=src.read_bytes()
assert hashlib.sha256(raw).hexdigest()=='041210b9e473e24e93d3324c72ca29b078e8459602cd66f7be87515d4fd25f1d'
magic,version,size,n,typ=struct.unpack_from('<4s4I',raw)
assert (magic,version,size,typ)==(b'glTF',2,len(raw),0x4e4f534a)
j=json.loads(raw[20:20+n]);length,typ=struct.unpack_from('<2I',raw,20+n);assert typ==0x004e4942
buf=raw[28+n:28+n+length]
assert j['nodes']==[{'mesh':0,'name':'ReserveBasalte'}] and j['scenes']==[{'name':'Scene','nodes':[0]}]
assert len(j['meshes'])==len(j['materials'])==len(j['images'])==len(j['textures'])==len(j['samplers'])==1
pr,=j['meshes'][0]['primitives'];assert pr=={'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2},'indices':3,'material':0}
b64=lambda b:base64.b64encode(b).decode('ascii')
def view(idx):
 v=j['bufferViews'][idx];assert v['buffer']==0 and 'byteStride' not in v
 off=v.get('byteOffset',0);return buf[off:off+v['byteLength']]
data={}
for name,i in [('POSITION',0),('NORMAL',1),('TEXCOORD_0',2),('index',3)]:
 a=j['accessors'][i];assert 'sparse' not in a and not a.get('normalized',False)
 component,count,size=(5123,816,1) if name=='index' else (5126,518,2 if name=='TEXCOORD_0' else 3)
 assert a['componentType']==component and a['count']==count and a['type']=={1:'SCALAR',2:'VEC2',3:'VEC3'}[size]
 assert not a.get('byteOffset',0)
 b=view(a['bufferView']);assert len(b)==count*size*(2 if component==5123 else 4)
 data[name]=[component,size,b64(b)]
assert j['images']==[{'bufferView':4,'mimeType':'image/jpeg','name':'basalte-web'}]
jpg=view(4);assert jpg==(ROOT/'art/reserve-basalte/textures/basalte-web.jpg').read_bytes()
assert hashlib.sha256(jpg).hexdigest()=='9a19020653c2857161c799da503ff2f379b618078d44ad309a9f9c021612db17'
with Image.open(io.BytesIO(jpg)) as im:
 assert im.format=='JPEG' and im.mode=='RGB' and im.size==(288,192) and 'icc_profile' not in im.info and 'exif' not in im.info
 rgba=im.convert('RGBA').tobytes() # top-to-bottom identical UV orientation; no flip
assert hashlib.sha256(rgba).hexdigest()=='2ef8262ab5870ad33eb5dd8387c2b844832cccc60d8e498f139a630fe8ebbf94'
assert j['materials']==[{'doubleSided':True,'extensions':{'KHR_materials_specular':{'specularFactor':0.5199999809265137}},'name':'Basalte du Goulet · coupe mate','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':0.9200000166893005}}]
assert j['samplers']==[{'magFilter':9729,'minFilter':9987}] and j['textures']==[{'sampler':0,'source':0}]
out=ROOT/'src/reserve-basalte-data.ts'
out.write_text('// Existing dedicated Blender GLB accessors + canonical embedded JPEG RGBA; see art/reserve-basalte/bake.py.\nexport const data = '+json.dumps(data,separators=(',',':'))+' as const;\nexport const rgba = '+json.dumps(b64(rgba))+';\n',encoding='utf8')
print('GLB:',hashlib.sha256(raw).hexdigest(),'JPEG:',hashlib.sha256(jpg).hexdigest(),'RGBA:',hashlib.sha256(rgba).hexdigest(),'TS bytes:',out.stat().st_size)
