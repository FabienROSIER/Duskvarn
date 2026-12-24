"""Native .127 real skin/Grip_R samples; true candidate head triangle overlap with body."""
import json,bpy,math,sys
from pathlib import Path
from mathutils import Matrix,Vector
from mathutils.bvhtree import BVHTree
D=Path(__file__).parent
native=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else D/'native-poses.json'
d=json.loads(native.read_text())
bpy.ops.wm.open_mainfile(filepath=str(D/'HerosLisibilite.blend'))
heads={1:next(o for o in bpy.data.collections['Sources editables - Hache1'].objects if o.name.startswith('Silex')),2:next(o for o in bpy.data.collections['Sources editables - Hache2'].objects if o.name.startswith('Double silex'))}
def matrix(a):return Matrix([a[i::4] for i in range(4)])
def tv(o,mat):
 o.data.calc_loop_triangles()
 V=[mat@Vector((v.co.x,v.co.z,-v.co.y)) for v in o.data.vertices]
 return BVHTree.FromPolygons(V,[tuple(t.vertices) for t in o.data.loop_triangles],all_triangles=True)
for level,o in heads.items():
 hits=[]
 for f in d['snapshots']:
  mat=matrix(f['grip']);body=[]
  for m,xyz in zip(d['meta'],f['body']):
   V=[tuple(xyz[i:i+3]) for i in range(0,len(xyz),3)];F=[tuple(m['indices'][i:i+3]) for i in range(0,len(m['indices']),3)]
   body.append(BVHTree.FromPolygons(V,F,all_triangles=True))
  obj=tv(o,mat);n=sum(len(obj.overlap(b)) for b in body)
  if n:hits.append((f['name'],n))
 print('Hache',level,'new head, frames intersecting',len(hits),'of',len(d['snapshots']),'intersections',hits)
 assert not hits,hits
print('Real native pose samples, actual head meshes, PASS; no claim of exhaustive motion or gameplay.')
