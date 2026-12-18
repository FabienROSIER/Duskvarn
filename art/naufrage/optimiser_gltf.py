"""Lossless geometry; core glTF 2.0 normalized weights and UVs, no decoder/extension."""
import json, math, struct
from pathlib import Path

def read(path):
    data=Path(path).read_bytes()
    magic,version,length=struct.unpack_from('<4sII',data)
    assert (magic,version,length)==(b'glTF',2,len(data))
    n,kind=struct.unpack_from('<I4s',data,12);assert kind==b'JSON'
    gltf=json.loads(data[20:20+n])
    nbin,kind=struct.unpack_from('<I4s',data,20+n);assert kind==b'BIN\0'
    return gltf,data[28+n:28+n+nbin]

def rewrite(raw,output):
    gltf,binary=read(raw);by_view={}
    prim=gltf['meshes'][0]['primitives'][0]
    for attr in ['TEXCOORD_0','WEIGHTS_0']:
        accessor=gltf['accessors'][prim['attributes'][attr]]
        view=gltf['bufferViews'][accessor['bufferView']]
        assert accessor['componentType']==5126 and accessor.get('byteOffset',0)==0 and not view.get('byteStride')
        dim=4 if attr=='WEIGHTS_0' else 2
        assert accessor['type']==f'VEC{dim}' and view['byteLength']==accessor['count']*dim*4
        f=binary[view['byteOffset']:view['byteOffset']+view['byteLength']]
        out=bytearray()
        for vec in struct.iter_unpack('<'+'f'*dim, f):
            if attr=='WEIGHTS_0':
                assert abs(sum(vec)-1)<1e-4 and all(0<=v<=1 for v in vec)
                scaled=[v*255/sum(vec) for v in vec]
                lower=[int(v) for v in scaled]
                order=sorted(range(dim),key=lambda j:scaled[j]-lower[j],reverse=True)
                for j in order[:255-sum(lower)]:lower[j]+=1
                assert sum(lower)==255
                out.extend(lower)
            else:
                assert all(0<=v<=1 for v in vec)
                out.extend(struct.pack('<HH',*(round(v*65535) for v in vec)))
        accessor['componentType']=5121 if attr=='WEIGHTS_0' else 5123
        accessor['normalized']=True
        by_view[accessor['bufferView']]=bytes(out)
    newbin=bytearray()
    for i,view in enumerate(gltf['bufferViews']):
        old=view.get('byteOffset',0)
        payload=by_view.get(i,binary[old:old+view['byteLength']])
        newbin.extend(b'\0'*(-len(newbin)%4))
        view.update(byteOffset=len(newbin),byteLength=len(payload))
        newbin.extend(payload)
    gltf['buffers'][0]['byteLength']=len(newbin)
    newbin.extend(b'\0'*(-len(newbin)%4))
    js=json.dumps(gltf,separators=(',',':'),ensure_ascii=False).encode()
    js+=b' '*(-len(js)%4)
    result=struct.pack('<4sII',b'glTF',2,28+len(js)+len(newbin))
    result+=struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(newbin),b'BIN\0')+newbin
    Path(output).write_bytes(result)
