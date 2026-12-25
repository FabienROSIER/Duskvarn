"""Off-engine clearance audit using actual .127 native pose snapshots, never gameplay claim."""
import json,bpy,math
from pathlib import Path
from mathutils import Matrix,Vector
from mathutils.bvhtree import BVHTree
D=Path(__file__).parent;R=D.parents[1]
d=json.loads((D/'native-poses.json').read_text())
bpy.ops.wm.open_mainfile(filepath=str(R/'art/renforts-revision/HerosAmeliorations.blend'))
heads={1:next(o for o in bpy.data.collections['Sources editables - Hache1'].objects if o.name.startswith('Silex')),2:next(o for o in bpy.data.collections['Sources editables - Hache2'].objects if o.name.startswith('Silex'))}
def matrix(a):return Matrix([a[i::4] for i in range(4)])
def tv(o,mat,sr=1,st=1,direction=0):
 o.data.calc_loop_triangles()
 V=[]
 for v in o.data.vertices:
  x,y,z=v.co.x,v.co.z,-v.co.y
  u=.6*x+.8*z;t=-.8*x+.6*z
  f=sr if direction==0 or direction*u>0 else 1
  V.append(mat@Vector((.6*u*f-.8*t*st,y,.8*u*f+.6*t*st)))
 return BVHTree.FromPolygons(V,[tuple(t.vertices) for t in o.data.loop_triangles],all_triangles=True)
stats={}
for level,o in [(2,heads[2])]:
 for sr,st,direction in [(1.10,1,1),(1.10,1,-1),(1.15,1,1),(1.15,1,-1),(1,1.12,0),(1.10,1.08,1),(1.10,1.08,-1)]:
  hits=[]
  for f in d['snapshots']:
   mat=matrix(f['grip'])
   body=[]
   for m,xyz in zip(d['meta'],f['body']):
    V=[tuple(xyz[i:i+3]) for i in range(0,len(xyz),3)];F=[tuple(m['indices'][i:i+3]) for i in range(0,len(m['indices']),3)]
    body.append(BVHTree.FromPolygons(V,F,all_triangles=True))
   obj=tv(o,mat,sr,st,direction);n=sum(len(obj.overlap(b)) for b in body)
   if n:hits.append((f['name'],n))
  key=f'Hache{level}, radial {sr}, thickness {st}, direction {direction}'
  stats[key]=hits
  print(key,'frames with intersecting head triangles',len(hits),'of',len(d['snapshots']),'sum',sum(n for _,n in hits),'first',hits[:8])
print('Test-only scaled existing head geometry; no new asset produced.')
