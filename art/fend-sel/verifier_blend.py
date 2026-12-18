"""Smoke test of the actual editable file, not just its GLB."""
import bpy
scene=bpy.context.scene
objects=[o for o in scene.objects]
rig=next(o for o in objects if o.type=='ARMATURE')
skin=next(o for o in objects if o.type=='MESH')
skin.data.calc_loop_triangles()
assert len(objects)==2 and len(rig.data.bones)==25 and 3200<=len(skin.data.loop_triangles)<=3600
assert len(skin.material_slots)==1 and len(skin.modifiers)==1 and skin.modifiers[0].object==rig
assert len(skin.data.uv_layers)==1 and len(bpy.data.actions)==0
img=[n.image for n in skin.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE']
assert sorted(tuple(i.size) for i in img)==[(256,256),(512,512)] and all(i.packed_file for i in img)
assert all(not rig.data.bones[n].use_deform for n in ('Anchor','Sole_FL','Sole_FR','Sole_BL','Sole_BR','Tip_L','Tip_R'))
print(f'Fend-Sel source rouverte | {len(skin.data.loop_triangles)} triangles, 25 os, UV, 2 images embarquées, 0 actions.')
