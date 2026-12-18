"""Reopen the delivered source scene in Blender and fail on unbound textures/bones."""
import bpy
import math
scene=bpy.context.scene
objects=[o for o in scene.objects]
rig=next(o for o in objects if o.type=='ARMATURE')
skin=next(o for o in objects if o.type=='MESH')
skin.data.calc_loop_triangles()
assert len(objects)==2 and len(rig.data.bones)==20 and len(skin.data.loop_triangles)==4844
assert rig.matrix_world.determinant()>0 and skin.matrix_world.determinant()>0
assert len(skin.material_slots)==1 and len(skin.data.uv_layers)==1
assert len(skin.modifiers)==1 and skin.modifiers[0].object==rig
assert len(bpy.data.actions)==0
img=[n.image for n in skin.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE']
assert sorted(tuple(i.size) for i in img)==[(512,512),(1024,1024)]
assert all(i.packed_file for i in img)
assert all(skin.vertex_groups.get(f'Thigh_{side}') is not None for side in 'LR')
assert not rig.data.bones['Sole_L'].use_deform
print('SOURCE RÉOUVERTE | 4 844 triangles ; peau, 20 bones, UV et 2 images embarquées ; aucune action.')
