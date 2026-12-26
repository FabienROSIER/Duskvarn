"""GLB format/empreinte, empreinte ressources combe, épuisement non solide. Stdlib only."""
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


data,g,binary=read(out/'CombeAlpine.glb')
assert len(g['nodes'])==6 and len(g['materials'])==len(g['images'])==1 and len(data)<205000
assert g['images'][0]['mimeType']=='image/jpeg' and not g.get('animations') and not g.get('skins')
limits={'PinAlpin':(3.2,1.65,720),'PinRampant':(1.3,.80,450),'SoucheAlpine':(.1,.64,120),'GisementAlpin':(1.1,1.15,200),'GisementEpuise':(.1,1.15,150),'FibreAlpine':(.45,.30,420)}
parts={}
for n in g['nodes']:
 name=n['name'];assert name in limits;assert not set(n).intersection(('translation','rotation','scale','matrix')),n
 p,u,i,norm=mesh(g,binary,n);parts[name]=(p,u,i,norm);h,r,budget=limits[name]
 assert max(y for x,y,z in p)<=h+1e-6 and min(y for x,y,z in p)<=0
 assert max(math.hypot(x,z) for x,y,z in p)<=r+1e-6
 assert len(i)//3<=budget
 if name in ['PinAlpin','PinRampant']:
  root=max(math.hypot(x,z) for x,y,z in p if y<=.25)
  assert root<=.64+1e-6 and root>=.55
  print(name,'racines visibles R',root,'collider natif R.64; houppier plus haut sans collision')
 print(name,len(i)//3,'tris',bounds(p),'rayon',max(math.hypot(x,z) for x,y,z in p))
assert set(parts)==set(limits)
visible=2*len(parts['PinAlpin'][2])//3+sum(len(parts[n][2])//3 for n in ('PinRampant','GisementAlpin','FibreAlpine'))
assert visible<2400
print('TOTAL',sum(len(p[2])//3 for p in parts.values()),'tris, actifs montés max',visible,'tris, 5 instances actuelles, 1 matière/1 JPEG, bytes',len(data),'SHA256',hashlib.sha256(data).hexdigest())
