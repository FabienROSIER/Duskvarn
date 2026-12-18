"""Static validation on the delivered GLB, complementary to real Three.js draw/pose."""
from pathlib import Path
import math, struct, json, hashlib
from PIL import Image
from io import BytesIO
from optimiser_gltf import read

def check(gltf_path):
    g,b=read(gltf_path)
    assert gltf_path.stat().st_size<=400000
    assert len(g['meshes'])==len(g['skins'])==len(g['materials'])==1
    assert not g.get('animations') and not g.get('extensionsRequired')
    assert all(min(n.get('scale',[1]))>0 for n in g['nodes'])
    primitives=g['meshes'][0]['primitives'];assert len(primitives)==1
    m=primitives[0];assert m.get('mode',4)==4
    indices=g['accessors'][m['indices']]
    assert 0<indices['count']/3<=5000
    bounds=g['accessors'][m['attributes']['POSITION']]
    assert abs(bounds['min'][1])<.000001 and 2.343<bounds['max'][1]<2.355
    attrs=m['attributes'];assert 'JOINTS_1' not in attrs and 'WEIGHTS_1' not in attrs
    a=g['accessors'][attrs['WEIGHTS_0']];assert a['normalized'] and a['componentType']==5121
    v=g['bufferViews'][a['bufferView']];vv=b[v['byteOffset']:v['byteOffset']+v['byteLength']]
    weights=list(struct.iter_unpack('4B',vv));assert len(weights)==bounds['count']
    assert all(sum(row)==255 for row in weights)
    assert max(sum(i>0 for i in row) for row in weights)<=4
    nodes={n['name']:n for n in g['nodes']}
    required={'Hips','Spine','Cape','Head'}|{name+'_'+side for side in 'LR' for name in ('UpperArm','ForeArm','Hand','Thigh','Shin','Foot','Sole','Grip')}
    skin={g['nodes'][i]['name'] for i in g['skins'][0]['joints']}
    assert required<=set(nodes) and required<=skin,(required-skin)
    for side in 'LR':
        for marker,parent in [('Sole','Foot'),('Grip','Hand')]:
            assert g['nodes'][nodes[parent+'_'+side]['children'][0]]['name']==marker+'_'+side
    material=g['materials'][0];maps=material['pbrMetallicRoughness']
    assert maps['metallicRoughnessTexture']['index']==material['occlusionTexture']['index']
    assert maps['baseColorTexture']['index']!=material['occlusionTexture']['index']
    textures=[]
    for im in g['images']:
        v=g['bufferViews'][im['bufferView']];payload=b[v['byteOffset']:v['byteOffset']+v['byteLength']]
        assert 'uri' not in im
        img=Image.open(BytesIO(payload));img.verify()
        textures.append({'name':im['name'],'size':img.size,'mime':im['mimeType'],'bytes':len(payload)})
    assert sorted(t['size'] for t in textures)==[(512,512),(1024,1024)]
    cache=gltf_path.parent/'build-cache'/f'{gltf_path.stem}-brut.glb'
    original,bin0=read(cache) if cache.exists() else (None,None)
    precision={}
    if original:
      for attrib,fmt,max_value in [('WEIGHTS_0','4B',255),('TEXCOORD_0','<2H',65535)]:
        def buf(blob,binary):
            q=blob['accessors'][attrs[attrib]];x=blob['bufferViews'][q['bufferView']]
            return binary[x['byteOffset']:x['byteOffset']+x['byteLength']]
        new=list(struct.iter_unpack(fmt,buf(g,b)))
        old=list(struct.iter_unpack('<4f' if max_value==255 else '<2f',buf(original,bin0)))
        assert len(new)==len(old)==bounds['count']
        error=max(abs(i/max_value-j) for a,b0 in zip(new,old) for i,j in zip(a,b0))
        assert error<=1/max_value
        precision[attrib]=error
      for attrib in ('POSITION','NORMAL','JOINTS_0'):
        def vv(blob,binary):
            x=blob['bufferViews'][blob['accessors'][attrs[attrib]]['bufferView']]
            return binary[x['byteOffset']:x['byteOffset']+x['byteLength']]
        assert vv(original,bin0)==vv(g,b)
    return dict(bytes=gltf_path.stat().st_size,sha256=hashlib.sha256(gltf_path.read_bytes()).hexdigest(),
      triangles=indices['count']//3,exportedVertices=bounds['count'],primitives=1,skins=1,materials=1,bones=len(skin),bbox=[bounds['min'],bounds['max']],
      maxInfluences=max(sum(i>0 for i in row) for row in weights),textures=textures,precision=precision,clips=0,requiredExtensions=[])
if __name__=='__main__':
    path=Path(__file__).resolve().parent
    full=path/'Naufrage.glb';report=check(full)
    (path/'preuves'/'gltf.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
    print(json.dumps(report,indent=2,ensure_ascii=False))
    lite=path/'Naufrage-web.glb'
    if lite.exists():
        r=check(lite)
        assert 1700<=r['triangles']<=2300 and r['triangles']<report['triangles'] and r['bytes']<report['bytes']
        a,ba=read(full);b,bb=read(lite)
        assert a['nodes']==b['nodes'] and a['skins'][0]['joints']==b['skins'][0]['joints']
        def inverse(model, binary):
           a=model['accessors'][model['skins'][0]['inverseBindMatrices']]
           v=model['bufferViews'][a['bufferView']]
           return binary[v['byteOffset']:v['byteOffset']+v['byteLength']]
        assert inverse(a,ba)==inverse(b,bb)
        assert all(abs(a-b)<.044 for A,B in zip(report['bbox'],r['bbox']) for a,b in zip(A,B))
        def payload(model,binary,v):
           v=model['bufferViews'][v['bufferView']]
           return binary[v['byteOffset']:v['byteOffset']+v['byteLength']]
        assert [payload(a,ba,x) for x in a['images']]==[payload(b,bb,x) for x in b['images']]
        r['sameRigMatricesAndAtlases']=True
        (path/'preuves'/'gltf-web.json').write_text(json.dumps(r,indent=2,ensure_ascii=False)+'\n')
        print(json.dumps(r,indent=2,ensure_ascii=False))
