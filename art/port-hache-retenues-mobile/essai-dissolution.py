"""Blender offline only. Open original approved .blend before invoking."""
import bpy,json,math
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
root=Path.cwd();original=root/'art/port-hache-retenues';out=root/'art/port-hache-retenues-mobile'
plan=json.loads((original/'retenues-plan.json').read_text())
def tris(m):
 m.calc_loop_triangles();return len(m.loop_triangles)
def bvh(m):
 m.calc_loop_triangles();return BVHTree.FromPolygons([v.co for v in m.vertices],[t.vertices[:] for t in m.loop_triangles],all_triangles=True)
def to_bl(p):return Vector((p[0],-p[2],p[1]))
def distances(m,points):
 tree=bvh(m);return [tree.find_nearest(p)[3] for p in points]
report={}
for ob in sorted(bpy.context.scene.objects,key=lambda ob:ob.name):
 assert ob.type=='MESH'
 source=ob.data.copy();loop=next(x for x in plan['loops'] if x['name']==ob.name)
 # Limit dissolve to near coplanar geometry, preserve original UV seams/materials.
 bpy.context.view_layer.objects.active=ob;ob.select_set(True)
 modifier=ob.modifiers.new('Simplification plane conservatrice','DECIMATE')
 modifier.decimate_type='DISSOLVE';modifier.angle_limit=math.radians(.5);modifier.delimit={'MATERIAL','SEAM','UV'}
 bpy.ops.object.modifier_apply(modifier=modifier.name)
 probes=[to_bl(p) for k in ['anchorNearPack','saddleNearPack','saddleNearShaft'] for p in loop[k]]
 old=distances(source,probes);new=distances(ob.data,probes)
 # Compare source vertices plus triangle centroids in BOTH directions.
 def samples(m):
  m.calc_loop_triangles();return [v.co.copy() for v in m.vertices]+[sum((m.vertices[i].co for i in t.vertices),Vector())/3 for t in m.loop_triangles]
 report[ob.name]={'sourceTriangles':tris(source),'candidateTriangles':tris(ob.data),'sourceToCandidateMax':max(distances(ob.data,samples(source))),'candidateToSourceMax':max(distances(source,samples(ob.data))),'maxProbeDistSource':max(old),'maxProbeDistCandidate':max(new),'maxProbeDistanceIncrease':max(b-a for a,b in zip(old,new))}
 bpy.data.meshes.remove(source)
print(json.dumps(report,indent=2))
(out/'optimisation.json').write_text(json.dumps(report,indent=2))
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RetenuesHache.blend'))
bpy.ops.object.select_all(action='SELECT');bpy.ops.export_scene.gltf(filepath=str(out/'RetenuesHache.glb'),export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_materials='EXPORT')
