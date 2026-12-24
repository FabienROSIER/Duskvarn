"""Repair just invalid UV loops by transfer from the original real surface.
No vertex, topology, model placement or atlas changes."""
import bpy,json,hashlib,struct
from pathlib import Path
from mathutils.bvhtree import BVHTree
from mathutils.geometry import closest_point_on_tri
from mathutils import Vector
root=Path.cwd();a=root/'art/port-hache-retenues-mobile';ref=root/'art/port-hache-retenues'
def mesh_digest(m):
 h=hashlib.sha256()
 for v in m.vertices:h.update(struct.pack('3f',*v.co))
 for p in m.polygons:h.update(struct.pack('I',len(p.vertices)));h.update(struct.pack('I'*len(p.vertices),*p.vertices))
 return h.hexdigest()
with bpy.data.libraries.load(str(ref/'RetenuesHache.blend'),link=False) as (src,dst):
 dst.objects=[n for n in src.objects if n in {'RetenueHaute','RetenueBasse'}]
originals={o.name.split('.')[0]:o for o in dst.objects}
rows=[]
for o in bpy.context.scene.objects:
 m=o.data;old=originals[o.name].data;old.calc_loop_triangles()
 tree=BVHTree.FromPolygons([v.co for v in old.vertices],[t.vertices[:] for t in old.loop_triangles],all_triangles=True)
 u=m.uv_layers.active.data;source_uv=old.uv_layers.active.data;before=mesh_digest(m)
 for p in m.polygons:
  for li in p.loop_indices:
   prev=tuple(u[li].uv)
   if all(0<=v<=1 for v in prev):continue
   q=m.vertices[m.loops[li].vertex_index].co.copy()
   sample=q.lerp(p.center,.005)
   hits=tree.find_nearest_range(sample,.003)
   matching=[(pt,n,i,d) for pt,n,i,d in hits if n.dot(p.normal)>.5]
   assert matching,(o.name,li)
   pt,n,i,d=min(matching,key=lambda h:h[3])
   t=old.loop_triangles[i];a0,b0,c0=[old.vertices[k].co for k in t.vertices]
   projected=closest_point_on_tri(q,a0,b0,c0)
   v0,v1,v2=b0-a0,c0-a0,projected-a0
   d00,d01,d11=v0.dot(v0),v0.dot(v1),v1.dot(v1)
   den=d00*d11-d01*d01;assert den>0
   beta=(d11*v2.dot(v0)-d01*v2.dot(v1))/den;gamma=(d00*v2.dot(v1)-d01*v2.dot(v0))/den;alpha=1-beta-gamma
   weights=[alpha,beta,gamma];assert min(weights)>-1e-4 and max(weights)<1.0001
   mapped=sum((source_uv[k].uv*w for k,w in zip(t.loops,weights)),Vector((0,0)))
   assert all(0<=v<=1 for v in mapped)
   u[li].uv=mapped
   rows.append({'object':o.name,'loop':li,'previous':prev,'new':tuple(mapped),'sourceTriangle':i,'weights':weights,'distance':(projected-q).length,'normalDot':float(n.dot(p.normal))})
 assert mesh_digest(m)==before
 rows.append({'object':o.name,'geometryBefore':before,'geometryAfter':mesh_digest(m)})
for o in originals.values():bpy.data.objects.remove(o,do_unlink=True)
(a/'uv-repair.json').write_text(json.dumps(rows,indent=2));print(json.dumps(rows,indent=2))
bpy.ops.wm.save_as_mainfile(filepath=str(a/'RetenuesHache.blend'))
bpy.ops.object.select_all(action='SELECT');bpy.ops.export_scene.gltf(filepath=str(a/'RetenuesHache.glb'),export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_materials='EXPORT')
