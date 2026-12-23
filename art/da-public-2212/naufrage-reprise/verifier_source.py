"""Vérifie les deux sources Blender rouvertes, sans modification ni export."""
from pathlib import Path
import bpy,hashlib
ROOT=Path(__file__).resolve().parent
def snapshot(path):
 bpy.ops.wm.open_mainfile(filepath=str(path))
 m=bpy.data.objects['Naufrage'];r=m.parent
 assert m.type=='MESH' and r.type=='ARMATURE'
 assert len(m.modifiers)==1 and m.modifiers[0].type=='ARMATURE' and m.modifiers[0].object==r
 mesh=m.data;mesh.calc_loop_triangles()
 assert len(mesh.vertices)==2528 and len(mesh.loop_triangles)==4844 and len(r.data.bones)==20
 assert all(b.matrix_basis.is_identity for b in r.pose.bones)
 signature=(tuple(tuple(p.vertices) for p in mesh.polygons),tuple(tuple(uv.uv) for uv in mesh.uv_layers.active.data),
            tuple(tuple((g.group,g.weight) for g in p.groups) for p in mesh.vertices),
            tuple((b.name,b.parent.name if b.parent else '',b.use_deform,tuple(x for row in b.matrix_local for x in row)) for b in r.data.bones),
            tuple(x for row in r.matrix_world for x in row),tuple(x for row in m.matrix_world for x in row))
 images={node.image.name:hashlib.sha256(node.image.packed_file.data).hexdigest() for node in m.data.materials[0].node_tree.nodes if node.type=='TEX_IMAGE'}
 return signature,[v.co.copy() for v in mesh.vertices],images
orig,old,old_img=snapshot(ROOT.parents[1]/'naufrage'/'Naufrage.blend')
current,new,images=snapshot(ROOT/'Naufrage-Reprise.blend')
assert current==orig
moved=sum((p-q).length>1e-7 for p,q in zip(old,new))
assert moved==296
assert max((p-q).length for p,q in zip(old,new))<.04
assert all(old[i]==new[i] for i in range(1144,1960)) # all limbs, boots, soles, hands
assert images=={f:hashlib.sha256((ROOT/'textures'/f).read_bytes()).hexdigest() for f in ['albedo.jpg','orm.png']}
print('SOURCES RÉOUVERTES : topology, UV, weights, joints et matrices identiques; 296 sommets sculptés; membres strictement identiques; atlas incorporé exact')
