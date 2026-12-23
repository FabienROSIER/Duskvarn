"""Authored octagonal rope section from pre-approved planche.svg. No runtime geometry."""
from pathlib import Path
import bpy
from mathutils import Vector
root=Path(__file__).resolve().parents[3];here=Path(__file__).resolve().parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
# Drawn section: 35 mm diameter. GLTF +Z longitudinal; Blender local -Y longitudinal.
section=[(.0175,0),(.01237436867,.01237436867),(0,.0175),(-.01237436867,.01237436867),(-.0175,0),(-.01237436867,-.01237436867),(0,-.0175),(.01237436867,-.01237436867)]
verts=[(x,-z,y) for z in [-.5,.5] for x,y in section]
faces=[(0,1,9,8),(1,2,10,9),(2,3,11,10),(3,4,12,11),(4,5,13,12),(5,6,14,13),(6,7,15,14),(7,0,8,15),(7,6,5,4,3,2,1,0),(8,9,10,11,12,13,14,15)]
mesh=bpy.data.meshes.new('CordeTreuilMesh');mesh.from_pydata(verts,[],faces);mesh.update()
obj=bpy.data.objects.new('CordeTreuil',mesh);bpy.context.collection.objects.link(obj)
uv=mesh.uv_layers.new(name='AtlasFibres')
for i,poly in enumerate(mesh.polygons):
 if i<8:
  poly.use_smooth=True
  for l,a in zip(poly.loop_indices,[(i/8,0),((i+1)/8,0),((i+1)/8,8),(i/8,8)]):uv.data[l].uv=a
 else:
  for l in poly.loop_indices:
   v=mesh.vertices[mesh.loops[l].vertex_index].co;uv.data[l].uv=(v.x/.035+.5,v.z/.035+.5)
mat=bpy.data.materials.new('Fibres torsadées mates');mat.use_nodes=True
nodes=mat.node_tree.nodes;bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=1;bs.inputs['Metallic'].default_value=0
image=bpy.data.images.load(str(here/'textures/atlas.png'));image.pack()
tex=nodes.new('ShaderNodeTexImage');tex.image=image;tex.extension='REPEAT';mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color']);mesh.materials.append(mat)
obj.select_set(True);bpy.context.view_layer.objects.active=obj
bpy.ops.wm.save_as_mainfile(filepath=str(here/'CordeTreuil.blend'))
bpy.ops.export_scene.gltf(filepath=str(root/'src/assets/corde-treuil.glb'),export_format='GLB',use_selection=True,export_yup=True)
