import bpy,bmesh,json,math,hashlib
from pathlib import Path
root=Path.cwd();p=root/'art/port-hache-retenues-mobile';names=['RetenueBasse','RetenueHaute'];
def snapshot():
 out={}
 for o in bpy.context.scene.objects:
  if o.type!='MESH':continue
  assert o.name in names,o.name;assert max(abs(v) for v in o.location)<1e-6;assert max(abs(v) for v in o.rotation_euler)<1e-6;assert max(abs(v-1) for v in o.scale)<1e-6
  m=o.data;assert len(m.materials)==1;assert m.uv_layers and len(m.uv_layers.active.data)==len(m.loops);assert all(math.isfinite(v) for uv in m.uv_layers.active.data for v in uv.uv);assert all(-1e-6<=v<=1+1e-6 for uv in m.uv_layers.active.data for v in uv.uv)
  mat=m.materials[0];assert mat.use_nodes;images=[n.image for n in mat.node_tree.nodes if n.type=='TEX_IMAGE' and n.image];assert len(images)==1;assert tuple(images[0].size)==(256,128)
  m.calc_loop_triangles();tris=[];points=[tuple(v.co) for v in m.vertices];
  for tri in m.loop_triangles:
   assert tri.area>1e-10;tris.append(tuple(sorted(tuple(round(x,5) for x in points[k]) for k in tri.vertices)))
  bm=bmesh.new();bm.from_mesh(m);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=1e-6);nonmanifold=sum(not e.is_manifold for e in bm.edges);bm.free();
  out[o.name]={'triangles':len(tris),'canonical':sorted(tris),'boundsBlender':[tuple(min(v[k] for v in points) for k in range(3)),tuple(max(v[k] for v in points) for k in range(3))],'uv':len(m.uv_layers.active.data),'vertices':len(points),'nonmanifoldAfterWeld':nonmanifold,'atlas':tuple(images[0].size),'packed':bool(images[0].packed_file)}
 assert sorted(out)==names,sorted(out);return out
bpy.ops.wm.open_mainfile(filepath=str(p/'RetenuesHache.blend'));a=snapshot();assert all(x['packed'] and x['nonmanifoldAfterWeld']==0 for x in a.values());bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False);bpy.ops.import_scene.gltf(filepath=str(p/'RetenuesHache.glb'));b=snapshot();
for k in names:assert a[k]['canonical']==b[k]['canonical'],k;assert a[k]['triangles']==b[k]['triangles'];assert b[k]['nonmanifoldAfterWeld']==0
print(json.dumps({'source':{k:{q:v for q,v in x.items() if q!='canonical'} for k,x in a.items()},'reimport':{k:{q:v for q,v in x.items() if q!='canonical'} for k,x in b.items()},'canonicalTriangleEquality':True,'glbSha256':hashlib.sha256((p/'RetenuesHache.glb').read_bytes()).hexdigest()},indent=2))
