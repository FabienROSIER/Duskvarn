"""GLB format/empreinte, Halle et fragments, correction pieds, toiture et inlay natif. Stdlib only."""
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


data,g,binary=read(out/'HalleCite.glb')
assert len(g['nodes'])==4 and len(g['materials'])==len(g['images'])==1 and len(data)<190000
assert g['images'][0]['mimeType']=='image/jpeg' and not g.get('animations') and not g.get('skins')
limits={'HallePortique':400,'HalleFragments':600,'CiteToitNoye':180,'CiteJardinInlay':800};parts={}
for n in g['nodes']:
 name=n['name'];assert name in limits;assert not set(n).intersection(('translation','rotation','scale','matrix')),n
 p,u,i,norm=mesh(g,binary,n);parts[name]=(p,u,i,norm)
 assert len(i)//3<=limits[name]
 print(name,len(i)//3,'tris',bounds(p))
assert set(parts)==set(limits)
samples=json.loads((out/'contacts.json').read_text())
origin=(32.15,8.28)
def inFoot(x,z,b):
 return abs((x+origin[0])-b['x'])<=b['w']/2+1e-5 and abs((z+origin[1])-b['z'])<=b['d']/2+1e-5
for b in samples['blocks']:
 name='HallePortique' if b['id'].startswith('pilier') else 'HalleFragments';p=parts[name][0]
 vertices=[v for v in p if inFoot(v[0],v[2],b) and (name!='HallePortique' or v[1]<=2.82)]
 assert vertices,b['id']
 assert b['variation']==0 and abs(min(v[1] for v in vertices)-b['newBase'])<1e-5
 assert min(v[1] for v in vertices)<=b['lo']-.039
 assert max(v[1] for v in vertices)<=b['top']+1e-5
 print(b['id'],'ancienne base',b['bottom'],'terrain',b['lo'],b['hi'],'base nouvelle',b['newBase'],'512 graines invariant, aucune extension XZ')
# All portico vertices within native boxes except vertical extension, preserved exact upper envelope.
for x,y,z in parts['HallePortique'][0]:
 assert (any(inFoot(x,z,b) and b['newBase']-1e-5<=y<=b['top']+1e-5 for b in samples['blocks'][:2]) or
 (abs(x)<=.36+1e-5 and abs(z)<=1.4+1e-5 and 2.82-1e-5<=y<=3.26+1e-5) or
 (abs(x)<=.425+1e-5 and abs(z)<=1.41+1e-5 and 3.24-1e-5<=y<=3.32+1e-5))
for x,y,z in parts['HalleFragments'][0]:
 assert any(inFoot(x,z,b) and b['newBase']-1e-5<=y<=b['top']+1e-5 for b in samples['blocks'][2:])
roof=parts['CiteToitNoye'][0];closebox(roof,(-.90,-.55,-.67),(.90,.975,.67))
garden=parts['CiteJardinInlay'][0];closebox(garden,(-3.225,.004,-1.475),(3.225,.028,1.475))
assert samples['garden']['min']==samples['garden']['max']==1.25
assert all(33.8-1e-5<=x+37.025<=40.25+1e-5 and 12.25-1e-5<=z+13.725<=15.2+1e-5 and 1.254-1e-5<=y+1.25<=1.278+1e-5 for x,y,z in garden)
print('Jardin exact zone constructible, terrain 1.25 pour 512 graines, dessin 4–28mm au-dessus; aucun socle.')
print('TOTAL',sum(len(p[2])//3 for p in parts.values()),'tris; max noyé',len(parts['HallePortique'][2])//3+len(parts['HalleFragments'][2])//3+4*len(parts['CiteToitNoye'][2])//3,'tris; max drainé',len(parts['HallePortique'][2])//3+len(parts['HalleFragments'][2])//3+len(parts['CiteJardinInlay'][2])//3,'tris, 1 matière/1 JPEG, bytes',len(data),'SHA256',hashlib.sha256(data).hexdigest())
