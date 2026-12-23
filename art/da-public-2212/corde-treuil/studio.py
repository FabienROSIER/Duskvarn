from pathlib import Path
import bpy
from mathutils import Vector
here=Path(__file__).resolve().parent;root=here.parents[2]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(root/'src/assets/corde-treuil.glb'))
obj=bpy.data.objects['CordeTreuil'];assert len(obj.modifiers)==0
bpy.ops.object.camera_add(location=(1.45,.17,.72));camera=bpy.context.object
camera.rotation_euler=(-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=1.08
s=bpy.context.scene;s.camera=camera;s.render.engine='BLENDER_WORKBENCH';s.render.resolution_x=720;s.render.resolution_y=480;s.render.resolution_percentage=100
s.display.shading.light='STUDIO';s.display.shading.color_type='TEXTURE';s.display.shading.background_type='WORLD';s.world.color=(.65,.60,.52);s.display.shading.show_shadows=False;s.display.shading.show_cavity=True
for m in obj.data.materials:
 if m.use_nodes:
  for n in m.node_tree.nodes:
   if n.type=='TEX_IMAGE':m.node_tree.nodes.active=n
s.render.image_settings.file_format='JPEG';s.render.filepath=str(here/'studio.jpg');bpy.ops.render.render(write_still=True)
camera.data.ortho_scale=.20;s.render.filepath=str(here/'studio-fibres.jpg');bpy.ops.render.render(write_still=True)
