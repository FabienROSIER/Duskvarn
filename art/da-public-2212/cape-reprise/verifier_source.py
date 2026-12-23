"""Independent read-only verification of genuine old and new editable Blender sources."""
from pathlib import Path
import bpy,hashlib
ROOT=Path(__file__).resolve().parent
def snapshot(path):
 bpy.ops.wm.open_mainfile(filepath=str(path));obj=bpy.data.objects['CapeDoublee'];m=obj.data;m.calc_loop_triangles()
 assert obj.matrix_world.is_identity and obj.parent is None and not obj.modifiers and len(m.materials)==1
 assert len(m.vertices)==336 and len(m.polygons)==336 and len(m.loop_triangles)==672
 fingerprint=(tuple(tuple(p.vertices) for p in m.polygons),tuple(tuple(uv.uv) for uv in m.uv_layers.active.data),tuple(p.use_smooth for p in m.polygons))
 textures=[node.image for node in m.materials[0].node_tree.nodes if node.type=='TEX_IMAGE']
 assert len(textures)==1 and textures[0].packed_file and tuple(textures[0].size)==(256,128)
 return fingerprint,[v.co.copy() for v in m.vertices],hashlib.sha256(textures[0].packed_file.data).hexdigest()
orig,old,old_tex=snapshot(ROOT.parents[1]/'cape-doublee'/'CapeDoublee.blend')
current,new,new_tex=snapshot(ROOT/'Cape-Reprise.blend')
assert current==orig and old_tex!=new_tex
assert new_tex==hashlib.sha256((ROOT/'textures/cape-atlas.jpg').read_bytes()).hexdigest()
moved=sum((a-b).length>1e-7 for a,b in zip(old,new));max_d=max((a-b).length for a,b in zip(old,new))
assert moved==298 and max_d<.075
for layer in range(2):
 for j in (4,5):
  for i in (5,6):
   k=layer*168+j*28+i;assert new[k]==old[k]
print('SOURCES RÉOUVERTES : 336 sommets, 298 sculptés, déplacement max',max_d,'m ; 336 quads / 672 tris ; topology/UV/pivot, deux plis encoche sac exacts ; texture empaquetée exacte.')
