"""GLB format/empreinte, source mur I conservée, pivots porte fermée/ouverte. Stdlib only."""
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
data,g,binary=read(out/'ConstructionBois.glb')
assert len(g['nodes'])==3 and len(g['materials'])==len(g['images'])==1 and len(data)<330000
assert g['images'][0]['mimeType']=='image/jpeg' and not g.get('animations') and not g.get('skins')
expect={'WallII':((-1.385,-.22,-.195),(1.385,2.23,.265),1800),'DoorPosts':((-1.385,-.22,-.195),(1.385,1.8,.265),100),'DoorLeaf':((.012,.085,-.108),(2.152,1.675,.078),600)}
parts={}
for node in g['nodes']:
 name=node['name'];assert name in expect and not set(node).intersection(('translation','rotation','scale','matrix')),node
 pos,uv,ind,norm=mesh(g,binary,node);lo,hi,budget=expect[name]
 closebox(pos,lo,hi);assert len(ind)//3<=budget
 parts[name]=(pos,uv,ind,norm);print(name,len(ind)//3,'triangles',bounds(pos),'pivot identité')
# Original Wall geometry triangle orientation exactly retained in WallII. Atlas UV transformed by .75 scaling.
old,og,ob=read(out.parent.parent.parent/'src/assets/mur.glb')
assert hashlib.sha256(old).hexdigest()=='06d9e28afca32d7d2a1309b64466a69db5924798af35b015deace74f1a3ff08a'
o=next(n for n in og['nodes'] if n['name']=='Wall')
op,ou,oi,on=mesh(og,ob,o);wp,wu,wi,wn=parts['WallII']
def oriented(pts,ind):
 result=Counter()
 for i in range(0,len(ind),3):
  vs=[tuple(round(v,5) for v in pts[j]) for j in ind[i:i+3]]
  result[min(tuple(vs[k:]+vs[:k]) for k in range(3))]+=1
 return result
original=oriented(op,oi);derivative=oriented(wp,wi)
assert not (original-derivative),(len(original-derivative))
assert len(oi)//3==1654
print('WallI preserved',sum(original.values()),'oriented triangles; additions',len(wi)//3-len(oi)//3)
# Source UV remapping verify per exported (position,UV) pair, tolerance round 4 on UV.
def pvkey(p,u):return tuple(round(x,5) for x in p)+tuple(round(x,4) for x in u)
mapping={pvkey(p,u) for p,u in zip(wp,wu)}
assert all(pvkey(p,(u[0]*.75,u[1]*.75)) in mapping for p,u in zip(op,ou)),'UV old not retained'
# Exact native OPEN_DOOR rectangles; leaf geometry world-local through hinge transform.
post=parts['DoorPosts'][0];leaf=parts['DoorLeaf'][0]
def within(p,lo,hi):return all(a-1e-5<=b<=c+1e-5 for a,b,c in zip(lo,p,hi))
for p in post:
 assert within((p[0],p[2]),(-1.385,-.195),(-1.11,.265)) or within((p[0],p[2]),(1.11,-.195),(1.385,.265))
hinge=(-1.11,0,.03)
closed=[(x+hinge[0],y,z+hinge[2]) for x,y,z in leaf]
opened=[(z+hinge[0],y,-x+hinge[2]) for x,y,z in leaf]
assert all(within((x,z),(-1.385,-.195),(1.385,.265)) for x,y,z in closed)
assert all(within((x,z),(-1.22,-2.14),(-1.03,.12)) for x,y,z in opened)
assert max(x for x,y,z in opened)<-.95
print('CLOSED',bounds(closed),'OPEN',bounds(opened),'all vertices within native footprints')
print('TOTAL',sum(len(p[2])//3 for p in parts.values()),'tris, single material/1 JPEG, bytes',len(data),'SHA256',hashlib.sha256(data).hexdigest())
