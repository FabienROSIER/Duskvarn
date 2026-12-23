"""Independent source reopen test, never modify saved .blend."""
from pathlib import Path
import bpy,hashlib
ROOT=Path(__file__).resolve().parent
def snapshot(path):
 bpy.ops.wm.open_mainfile(filepath=str(path));m=bpy.data.objects['FendSel'];r=m.parent;mesh=m.data
 mesh.calc_loop_triangles();assert len(mesh.vertices)==1855 and len(mesh.polygons)==1527 and len(mesh.loop_triangles)==3464 and len(r.data.bones)==25
 assert m.type=='MESH' and r.type=='ARMATURE' and len(m.modifiers)==1 and m.modifiers[0].object==r
 assert all(b.matrix_basis.is_identity for b in r.pose.bones)
 signature=(tuple(tuple(p.vertices) for p in mesh.polygons),tuple(tuple(uv.uv) for uv in mesh.uv_layers.active.data),
 tuple(tuple((g.group,g.weight) for g in v.groups) for v in mesh.vertices),
 tuple((b.name,b.parent.name if b.parent else '',b.use_deform,tuple(x for row in b.matrix_local for x in row)) for b in r.data.bones),
 tuple(x for row in r.matrix_world for x in row),tuple(x for row in m.matrix_world for x in row))
 textures={node.image.name:hashlib.sha256(node.image.packed_file.data).hexdigest() for node in mesh.materials[0].node_tree.nodes if node.type=='TEX_IMAGE'}
 return signature,[v.co.copy() for v in mesh.vertices],textures
orig,old,old_imgs=snapshot(ROOT.parents[1]/'fend-sel'/'Fend-Sel.blend')
current,new,imgs=snapshot(ROOT/'Fend-Sel-Reprise.blend');assert orig==current
moved=sum((p-q).length>1e-7 for p,q in zip(old,new));max_d=max((p-q).length for p,q in zip(old,new))
assert moved==219 and max_d<.04
assert all(old[i]==new[i] for a,b in [(520,848),(1016,1061),(1289,1617),(1770,1814)] for i in range(a,b))
assert all((min(v[k] for v in old),max(v[k] for v in old))==(min(v[k] for v in new),max(v[k] for v in new)) for k in range(3))
assert imgs=={f:hashlib.sha256((ROOT/'textures'/f).read_bytes()).hexdigest() for f in ['albedo.jpg','orm.png']}
print('SOURCES RÉOUVERTES : 1855 sommets, 219 sculptés max',max_d,'m ; 3464 tris, 25 os ; topologie, UV, weights, matrices, AABB, pattes et pointes exacts ; atlas empaqueté exact.')
