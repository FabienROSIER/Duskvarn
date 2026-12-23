"""Independent GLB contract: two objects, hand-authored forms inside old geometry envelopes."""
from pathlib import Path
import struct,json,math,hashlib,sys
root=Path(__file__).parent
p=root/'CalcaireDetache.glb'
assert p.exists(),'RED: no exported Blender model yet'
b=p.read_bytes(); magic,version,length=struct.unpack_from('<4sII',b); assert magic==b'glTF' and version==2 and length==len(b)
n,t=struct.unpack_from('<II',b,12); assert t==0x4e4f534a; j=json.loads(b[20:20+n]); m,t=struct.unpack_from('<II',b,20+n); assert t==0x004e4942; raw=b[28+n:28+n+m]
a=j['accessors']; v=j['bufferViews']
def accessor(i):
 c=a[i]; view=v[c['bufferView']]; comps={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[c['type']]; f={5126:'f',5123:'H',5125:'I',5121:'B'}[c['componentType']]; size=struct.calcsize('<'+f)*comps; stride=view.get('byteStride',size); off=view.get('byteOffset',0)+c.get('byteOffset',0); return [struct.unpack_from('<'+f*comps,raw,off+k*stride) for k in range(c['count'])]
expected={'AiguilleCalcaire':([-.53693575,-.5,-.62],[.53693575,.5,.62],6,.62,.24),'LameCalcaire':([-.95105652,-.5,-.80901699],[.95105652,.5,1.],5,1.,.52)}
assert set(n['name'] for n in j['nodes'])==set(expected)
assert not j.get('animations') and not j.get('skins') and len(j['meshes'])==2 and len(j['materials'])==1 and len(j['images'])==1
mat=j['materials'][0]; assert mat.get('alphaMode','OPAQUE')=='OPAQUE' and mat['pbrMetallicRoughness']['baseColorTexture']['index']==0 and mat['pbrMetallicRoughness'].get('metallicFactor',1)==0; assert not mat.get('emissiveTexture')
tri=0
for node in j['nodes']:
 name=node['name']; assert not node.get('translation') and not node.get('rotation') and not node.get('scale') and not node.get('matrix'),node
 lo,hi,sides,base,top=expected[name]; mesh=j['meshes'][node['mesh']]; assert len(mesh['primitives'])==1
 prim=mesh['primitives'][0]; assert prim.get('mode',4)==4 and prim['material']==0; attr=prim['attributes']; coords=accessor(attr['POSITION']); uv=accessor(attr['TEXCOORD_0']); normals=accessor(attr['NORMAL']); idx=[x[0] for x in accessor(prim['indices'])]; assert len(coords)==len(uv)==len(normals) and all(0<=q<len(coords) for q in idx) and len(idx)%3==0
 # Dimensions strict to 1mm, no geometry outside native truncated regular prism in horizontal plane.
 for axis in range(3):
  assert abs(min(p[axis] for p in coords)-lo[axis])<.001,(name,axis,'min')
  assert abs(max(p[axis] for p in coords)-hi[axis])<.001,(name,axis,'max')
 for x,y,z in coords:
  assert all(math.isfinite(q) for q in (x,y,z)); radius=base+(top-base)*(y+.5)
  for k in range(sides):
   angle=(k+.5)*2*math.pi/sides
   assert x*math.sin(angle)+z*math.cos(angle)<=radius*math.cos(math.pi/sides)+.002,(name,'native cross-section exceeded',x,y,z,k)
 assert all(0<=u<=1 and 0<=w<=1 for u,w in uv)
 assert len(set(coords))>2*sides+2,'not a legacy cylinder mesh'
 assert len(set(round(p[1],3) for p in coords))>=8,'not a plain stacked cone'
 for i in range(0,len(idx),3):
  x,y,z=[coords[q] for q in idx[i:i+3]]; a0=[y[k]-x[k] for k in range(3)]; b0=[z[k]-x[k] for k in range(3)]; cp=(a0[1]*b0[2]-a0[2]*b0[1],a0[2]*b0[0]-a0[0]*b0[2],a0[0]*b0[1]-a0[1]*b0[0]); assert sum(q*q for q in cp)>1e-12
 num=len(idx)//3;tri+=num;print(name,f'{num} triangles, {len(set(coords))} positions, dimensions/section/pivot/UV valides')
assert tri<=200 and len(b)<200000
image=j['images'][0]; iv=v[image['bufferView']]; img=raw[iv.get('byteOffset',0):iv.get('byteOffset',0)+iv['byteLength']]; assert img==(root/'textures/calcaire-web.jpg').read_bytes(),'texture should match hand-painted JPEG byte-for-byte'
print('TOTAL',tri,'triangles,',len(b),'bytes, SHA256',hashlib.sha256(b).hexdigest())
