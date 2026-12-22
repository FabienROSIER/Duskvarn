"""GLB format/empreinte, source Établi I conservée, gabarit caillebotis. Stdlib only."""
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

data,g,binary=read(out/'Ateliers.glb')
old,og,ob=read(out.parent.parent.parent/'src/assets/etabli.glb')
assert len(g['nodes'])==2 and len(g['materials'])==len(g['images'])==1 and len(data)<250000
assert g['images'][0]['mimeType']=='image/jpeg' and not g.get('animations') and not g.get('skins')
parts={}
for n in g['nodes']:
 assert not set(n).intersection(('translation','rotation','scale','matrix')),n
 parts[n['name']]=mesh(g,binary,n)
 print(n['name'],len(parts[n['name']][2])//3,'tris',bounds(parts[n['name']][0]))
op,ou,oi,on=mesh(og,ob,og['nodes'][0]);wp,wu,wi,wn=parts['WorkbenchII']
assert bounds(wp)==bounds(op)
def oriented(pts,uv,ind):
 result=Counter()
 for i in range(0,len(ind),3):
  vs=[tuple(round(v,5) for v in pts[j])+tuple(round(v,5) for v in uv[j]) for j in ind[i:i+3]]
  result[min(tuple(vs[k:]+vs[:k]) for k in range(3))]+=1
 return result
original=oriented(op,ou,oi);derivative=oriented(wp,wu,wi)
assert not (original-derivative),(len(original-derivative))
assert len(oi)//3==1620 and len(wi)//3<2000
print('I préservé exactement (géométrie orientée/UV) :',sum(original.values()),'triangles; ajouts',len(wi)//3-len(oi)//3)
def img(g,b):
 v=g['bufferViews'][g['images'][0]['bufferView']];return b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
assert img(g,binary)==img(og,ob),'atlas exact non conservé'
p,u,i,n=parts['Caillebotis'];closebox(p,(-.749,-.15,-.7335),(.749,.1124,.7335))
assert len(i)//3<=500
# Count eight physical surfaces on the plane and ensure no extra protrusion beyond old deck or native square.
topz=sorted(set(round(z,5) for x,y,z in p if y>.1123))
assert len(topz)==16 and max(topz)<.75 and min(topz)>-.75,topz
assert all(abs(x)<=.75 and abs(z)<=.75 for x,y,z in p)
assert all(y<=.1125 for x,y,z in p)
print('Caillebotis : 8 lames planes, dessous -.15; aucun vertex hors carré thermal ±.75; dessus ≤.1125; pas collider')
print('TOTAL',sum(len(p[2])//3 for p in parts.values()),'tris, 1 matériau et 1 JPEG d’origine, bytes',len(data),'SHA256',hashlib.sha256(data).hexdigest())
print('Workbench I SHA256',hashlib.sha256(old).hexdigest())
