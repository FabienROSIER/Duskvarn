"""True editable Blender source invariants and stone contact topology."""
import bpy,bmesh,sys
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
old,new=map(Path,sys.argv[sys.argv.index('--')+1:]);
def collect(path):
 bpy.ops.wm.open_mainfile(filepath=str(path));unchanged={};heads={}
 for name in ('Hache1','Hache2','Pic','Veste'):
  c=bpy.data.collections['Sources editables - '+name];head=None;parts=[]
  for o in c.objects:
   m=o.data;m.calc_loop_triangles();V=[tuple(v.co) for v in m.vertices];P=[tuple(p.vertices) for p in m.polygons];UV=[tuple(u.uv) for u in m.uv_layers.active.data];M=tuple(tuple(r) for r in o.matrix_world)
   if 'silex' in o.name.lower() and name.startswith('Hache'):
    head=(o,V,P,UV,M,[tuple(t.vertices) for t in m.loop_triangles]);continue
   unchanged[name,o.name]=(V,P,UV,M);parts.append((o.name,V,[tuple(t.vertices) for t in m.loop_triangles]))
  if head:
   o,V,P,UV,M,F=head;b=bmesh.new();b.from_mesh(o.data);assert all(e.is_manifold for e in b.edges) and b.calc_volume(signed=True)>0;vol=b.calc_volume(signed=True);b.free();tree=BVHTree.FromPolygons(V,F,all_triangles=True);selfhit=[(i,j) for i,j in tree.overlap(tree) if i<j and not(set(F[i])&set(F[j]))]
   connections={key:len(tree.overlap(BVHTree.FromPolygons(v,f,all_triangles=True))) for key,v,f in parts if key.startswith(('manche','collier'))};heads[name]={'volume':vol,'selfhit':selfhit,'connections':connections,'verts':len(V),'faces':len(F)}
 return unchanged,heads
A,h0=collect(old);B,h1=collect(new);assert A==B,'Non-head editable source mesh changed';print('All',len(A),'non-head source parts vertex/face/UV/transform exact')
for k,a in h0.items():
 b=h1[k];print(k,'before',a,'after',b);assert not b['selfhit'],('Self-intersection',k,b['selfhit']);assert any(v>0 for v in b['connections'].values()),('Detached head',k,b['connections']);assert all(b['connections'].get(n,0)>0 for n,v in a['connections'].items() if v>0),('Lost existing head/shaft or collar contact',k)
assert len([i for i in bpy.data.images if i.packed_file])==1
print('Head manifold closed, positive volume, no disjoint-triangle self intersections; real shaft/collar contacts retained.')
