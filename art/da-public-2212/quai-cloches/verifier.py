"""GLB format/empreinte, quai dérivé vrai Blender, atlas identique, borne coque réelle. Stdlib only."""
import struct,json,hashlib,math
from pathlib import Path
from collections import Counter
out=Path(__file__).parent
def read(p):
 data=p.read_bytes();magic,version,size=struct.unpack_from('<4sII',data);assert magic==b'glTF' and version==2 and size==len(data)
 n,kind=struct.unpack_from('<I4s',data,12);assert kind==b'JSON';g=json.loads(data[20:20+n])
 bn,bkind=struct.unpack_from('<I4s',data,20+n);assert bkind==b'BIN\x00';binary=data[28+n:28+n+bn]
 return data,g,binary
def values(g,binary,i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];ct={5123:'H',5125:'I',5126:'f'}[a['componentType']];N={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];s=struct.Struct('<'+ct*N);offset=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',s.size)
 return [s.unpack_from(binary,offset+j*stride) for j in range(a['count'])]
def mesh(g,binary,node):
 m=g['meshes'][node['mesh']];assert len(m['primitives'])==1
 prim=m['primitives'][0];assert prim['material']==0
 pos=values(g,binary,prim['attributes']['POSITION']);uv=values(g,binary,prim['attributes']['TEXCOORD_0']);ind=[v[0] for v in values(g,binary,prim['indices'])];norm=values(g,binary,prim['attributes']['NORMAL'])
 assert len(pos)==len(uv)==len(norm) and all(0<=q<=1 for v in uv for q in v)
 assert len(ind)%3==0;return pos,uv,ind,norm
def bounds(pts):return tuple(tuple(fn(v[k] for v in pts) for k in range(3)) for fn in [min,max])
def closebox(pts,lo,hi):
 q,r=bounds(pts)
 assert all(math.isclose(a,b,abs_tol=1e-5) for a,b in zip(q,lo)) and all(math.isclose(a,b,abs_tol=1e-5) for a,b in zip(r,hi)),(q,r,lo,hi)


data,g,binary=read(out/'QuaiCloches.glb')
assert len(g['nodes'])==len(g['materials'])==len(g['images'])==1 and len(data)<130000
assert g['images'][0]['mimeType']=='image/jpeg' and not g.get('animations') and not g.get('skins')
n=g['nodes'][0];assert n['name']=='QuaiCloches' and not set(n).intersection(('translation','rotation','scale','matrix')),n
p,u,i,norm=mesh(g,binary,n);closebox(p,(-.95,-.10,1.86),(.95,.654,6.50));assert len(i)//3==796
# Underlying editable original modules exported in existing asset; same packed atlas bytes.
old,og,ob=read(out.parent.parent.parent/'src/assets/quai-rivage.glb')
def image(g,b):
 v=g['bufferViews'][g['images'][0]['bufferView']];return b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
assert image(g,binary)==image(og,ob)
srcuv=set();counts={}
for q in og['nodes']:
 pp,uu,ii,nn=mesh(og,ob,q);counts[q['name']]=len(ii)//3;srcuv.update(tuple(round(x,5) for x in v) for v in uu)
assert all(tuple(round(x,5) for x in v) in srcuv for v in u)
assert all(counts['Deck'+k]==44 for k in 'ABCD')
assert 11*counts['DeckA']+2*counts['DeckB']+4*counts['Pile']+2*counts['Head']+2*counts['DeckD']==len(i)//3
print('Atlas JPEG exact source, UV tous issus vrais modules, 21 modules assemblés, original SHA',hashlib.sha256(old).hexdigest())
c=json.loads((out/'contacts.json').read_text())
assert c['oldOverlap']>0 and c['newOverlap']==0 and c['analyticalBound']<1.86 and c['clearance']>.08
assert c['minLand']==c['maxLand']==1.35
assert all(q['launch'] and q['dock'] and abs(q['land']['z']-q['berth']['z']-6.5)<1e-8 for q in c['seedProof'])
print('Moored hull maxZ',c['maxZ'],'conservative bound',c['analyticalBound'],'gap',c['clearance'],'old overlap samples',c['oldOverlap'],'new',c['newOverlap'])
print('QuaiCloches',len(i)//3,'tris',bounds(p),'1 mesh draw, 1 matière/1 JPEG, bytes',len(data),'SHA256',hashlib.sha256(data).hexdigest())
