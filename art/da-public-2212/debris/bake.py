"""Lossless transfer of Blender GLB attributes, not geometry generation."""
import json,struct
from pathlib import Path
src=Path('src/assets/debris-rivage.glb').read_bytes()
size=struct.unpack_from('<I',src,12)[0];doc=json.loads(src[20:20+size]);buf=src[28+size:]
def accessor(i):
 a=doc['accessors'][i];v=doc['bufferViews'][a['bufferView']];off=v.get('byteOffset',0)+a.get('byteOffset',0)
 width={'VEC2':2,'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]
 code={5126:'f',5123:'H'}[a['componentType']]
 return list(struct.unpack_from('<'+code*(a['count']*width),buf,off))
out={}
for n in doc['nodes']:
 p=doc['meshes'][n['mesh']]['primitives'][0];a=p['attributes']
 out[n['name']]={'positions':accessor(a['POSITION']),'normals':accessor(a['NORMAL']),'uvs':accessor(a['TEXCOORD_0']),'colors':accessor(a['COLOR_0']),'indices':accessor(p['indices'])}
Path('src/debris-baked.ts').write_text('// Export exact des buffers du GLB Blender; voir art/da-public-2212/debris/bake.py.\nexport const debrisBaked='+json.dumps(out,separators=(',',':'))+';\n')
