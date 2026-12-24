"""Supplemental exact GLB UV/material evidence; source/reimport camera independent."""
import bpy,struct,json,hashlib,math
from pathlib import Path
from collections import Counter,defaultdict
D=Path(__file__).parent
GLB=D/'construction-j6-dl.glb'
if not GLB.exists():GLB=D.parents[2]/'src/assets/construction-j6-dl.glb'
raw=GLB.read_bytes();n=struct.unpack_from('<I',raw,12)[0];j=json.loads(raw[20:20+n]);b=raw[28+n:]
def acc(i):
 a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];N={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
 fmt='<'+{5126:'f',5123:'H',5125:'I',5121:'B'}[a['componentType']]*N
 size=struct.calcsize(fmt);offset=v.get('byteOffset',0)+a.get('byteOffset',0)
 return [struct.unpack_from(fmt,b,offset+k*v.get('byteStride',size)) for k in range(a['count'])]
total=0;amin=1
for node in j['nodes']:
 p=j['meshes'][node['mesh']]['primitives'][0];attrs=p['attributes'];uv=acc(attrs['TEXCOORD_0']);norm=acc(attrs['NORMAL']);idx=[x[0] for x in acc(p['indices'])]
 assert all(math.isfinite(v) and 0<=v<=1 for p in uv for v in p)
 assert all(abs(math.hypot(*v)-1)<1e-5 for v in norm)
 for k in range(0,len(idx),3):
  (a,b2,c)=(uv[i] for i in idx[k:k+3]);area=abs((b2[0]-a[0])*(c[1]-a[1])-(b2[1]-a[1])*(c[0]-a[0]))/2
  assert area>1e-9,(node['name'],area);amin=min(area,amin);total+=1
def g(p):return (p.x,p.z,-p.y)
def bounds(o):
 p=[g(o.matrix_world@v.co) for v in o.data.vertices]
 return tuple(z for i in range(3) for z in (min(v[i] for v in p),max(v[i] for v in p)))
def tri_uv(o):
 m=o.data;m.calc_loop_triangles();uv=m.uv_layers.active.data
 pts=[g(o.matrix_world@v.co) for v in m.vertices]
 return Counter(tuple(sorted(tuple(round(v,5) for v in (*pts[i],*uv[l].uv)) for i,l in zip(t.vertices,t.loops))) for t in m.loop_triangles)
bpy.ops.wm.open_mainfile(filepath=str(D/'ConstructionJ6_DL.blend'))
imgs=[im for im in bpy.data.images if im.packed_file]
assert len(imgs)==1 and hashlib.sha256(imgs[0].packed_file.data).hexdigest()=='8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208'
source={o.name:tri_uv(o) for o in bpy.data.collections['EXPORT J6 — 13 meshes'].objects}
# Rail segments between actual source uprights must be narrower than body diameter
# 0.58 m. Whole upper and middle rail geometry is validated separately by rays.
maxgap=0
for col in bpy.data.collections:
 if not col.name.startswith('Sources editables'):continue
 rails=defaultdict(list)
 for o in col.objects:
  if o.get('part_kind')=='rail':rails[o['volume_id']].append(o)
 for vid,objects in rails.items():
  ps=[o for o in objects if 'Montant' in o.name];assert ps
  bs=[bounds(o) for o in objects];dx=max(b[1] for b in bs)-min(b[0] for b in bs);dz=max(b[5] for b in bs)-min(b[4] for b in bs)
  i=0 if dx>=dz else 4;sp=sorted((bounds(o)[i],bounds(o)[i+1]) for o in ps)
  for a,b in zip(sp,sp[1:]):maxgap=max(maxgap,b[0]-a[1])
assert maxgap<.58
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(GLB));bpy.context.view_layer.update()
imp={o.name:tri_uv(o) for o in bpy.context.scene.objects if o.type=='MESH'}
assert imp==source
print('PASS',total,'triangles: UV dans atlas [0,1], aucun UV dégénéré, aire UV min',amin,'normales unitaires.')
print('SOURCE/REIMPORT: triangles POSITION+UV égaux à 1e-5 ; atlas PNG source packé SHA256 exact.')
print('Rail : intervalles entre montants max',maxgap,'m < diamètre analytique .58m (mesure auteur ; pas une preuve mouvement).')
