"""Geometric head visibility at exact .127 normal projection. Native skin occlusion; no lighting/gameplay."""
import bpy,json,math,sys,statistics
from pathlib import Path
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
D=Path(__file__).parent;R=D.parents[1];native=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else D/'native-poses.json';d=json.loads(native.read_text())
def heads(path):
 bpy.ops.wm.open_mainfile(filepath=str(path));out={}
 for lev in (1,2):
  o=next(o for o in bpy.data.collections['Sources editables - Hache%d'%lev].objects if 'silex' in o.name.lower())
  o.data.calc_loop_triangles();out[lev]=([Vector((v.co.x,v.co.z,-v.co.y)) for v in o.data.vertices],[tuple(t.vertices) for t in o.data.loop_triangles])
 return out
old=heads(R/'art/renforts-revision/HerosAmeliorations.blend');new=heads(D/'HerosLisibilite.blend')
frames=[f for f in d['snapshots'] if f['name']=='idle-II' or f['name'].startswith('walk-') or f['name'] in ['chop-false-5','chop-false-10','chop-false-15','slash-false-5','slash-false-10','slash-false-15']]
px=390/(20.7*.84);sub=2;step=1/(px*sub)
def area(V,tree,body,az):
 pitch=.785;normal=Vector((math.sin(az)*math.cos(pitch),math.sin(pitch),math.cos(az)*math.cos(pitch)));right=Vector((math.cos(az),0,-math.sin(az)));up=normal.cross(right)
 us=[v.dot(right) for v in V];vs=[v.dot(up) for v in V]
 total=vis=0
 for i in range(math.floor(min(us)/step),math.ceil(max(us)/step)+1):
  for j in range(math.floor(min(vs)/step),math.ceil(max(vs)/step)+1):
   p=right*((i+.5)*step)+up*((j+.5)*step)+normal*8
   hit=tree.ray_cast(p,-normal,20)
   if hit[3] is None:continue
   total+=1
   b=body.ray_cast(p,-normal,20)
   if b[3] is None or b[3]>hit[3]+1e-5:vis+=1
 return total/sub**2,vis/sub**2
stat={(lev,phase):[] for lev in (1,2) for phase in ('old','new')}
for f in frames:
 xyz=f['body'][0];V=[tuple(xyz[i:i+3]) for i in range(0,len(xyz),3)];ind=d['meta'][0]['indices'];F=[tuple(ind[i:i+3]) for i in range(0,len(ind),3)];body=BVHTree.FromPolygons(V,F,all_triangles=True)
 mat=Matrix([f['grip'][i::4] for i in range(4)])
 for phase,head in [('old',old),('new',new)]:
  for lev,(v,faces) in head.items():
   w=[mat@p for p in v];tree=BVHTree.FromPolygons(w,faces,all_triangles=True)
   for k in range(8):stat[(lev,phase)].append(area(w,tree,body,k*math.pi/4))
for key,values in stat.items():
 print(key,'n',len(values),'projected median px²',statistics.median(t for t,v in values),'visible median px²',statistics.median(v for t,v in values),'visible mean px²',round(statistics.mean(v for t,v in values),2),'visible <= 2px²',sum(v<=2 for t,v in values))
print('Pixel area silhouette only, actual body occlusion, 2×2 samples per pixel; not a perception test or native renderer.')
