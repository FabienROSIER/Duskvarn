"""Independent check of both genuine saved Blender sources, including contact pairs."""
from pathlib import Path
from mathutils.bvhtree import BVHTree
import bpy,hashlib
ROOT=Path(__file__).resolve().parent
pairs=[('Tête de silex','Débit de planches'),('Ligatures','Débit de planches'),
       ('Bobine de chanvre','Manche de maillet'),('Bobine de chanvre','Tête de silex'),('Tête de silex','Plateau'),
       ('Manche de maillet','Plateau'),('Bobine de chanvre','Plateau'),('Mors de bout','Plateau')]
def snapshot(path):
 bpy.ops.wm.open_mainfile(filepath=str(path));o=bpy.data.objects['Workbench'];m=o.data;m.calc_loop_triangles()
 assert len(m.vertices)==880 and len(m.polygons)==677 and len(m.loop_triangles)==1620 and o.matrix_world.is_identity and o.parent is None and len(m.materials)==1
 fingerprint=(tuple(tuple(p.vertices) for p in m.polygons),tuple(tuple(uv.uv) for uv in m.uv_layers.active.data),tuple(tuple((g.group,g.weight) for g in v.groups) for v in m.vertices))
 coords=[v.co.copy() for v in m.vertices]
 bygroup={g.name:[tuple(t.vertices) for t in m.loop_triangles if any(a.group==g.index for a in m.vertices[t.vertices[0]].groups)] for g in o.vertex_groups}
 trees={name:BVHTree.FromPolygons(coords,polys,all_triangles=True) for name,polys in bygroup.items()}
 overlap=[len(trees[a].overlap(trees[b]) or []) for a,b in pairs]
 images=[node.image for node in m.materials[0].node_tree.nodes if node.type=='TEX_IMAGE']
 assert len(images)==1 and images[0].packed_file and tuple(images[0].size)==(768,384)
 return fingerprint,coords,hashlib.sha256(images[0].packed_file.data).hexdigest(),overlap
a,old,tex0,overlap0=snapshot(ROOT.parents[1]/'etabli'/'Etabli.blend')
b,new,tex1,overlap1=snapshot(ROOT/'Etabli-Reprise.blend')
assert a==b and tex1!=tex0 and tex1==hashlib.sha256((ROOT/'textures/albedo.jpg').read_bytes()).hexdigest()
assert all(old[i]==new[i] for i in list(range(416))+list(range(544,608)))
assert all((min(v[k] for v in old),max(v[k] for v in old))==(min(v[k] for v in new),max(v[k] for v in new)) for k in range(3))
moved=sum((a-b).length>1e-7 for a,b in zip(old,new));max_d=max((a-b).length for a,b in zip(old,new));assert moved==400 and max_d<.14
assert overlap0==overlap1==[0,0,0,0,0,0,0,43]
print('SOURCES RÉOUVERTES : 880 sommets, 400 sculptés max',max_d,'m; 1620 tris ; topologie/UV/groupes, AABB, base/table/planches/mors fixe exacts ; atlas empaqueté exact.')
print('Paires BVH outils/planches/plateau:',list(zip(pairs,overlap0,overlap1)))
