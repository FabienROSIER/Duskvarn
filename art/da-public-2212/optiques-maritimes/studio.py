"""Rouvre le .blend livré; mises en scène de contrôle non sauvegardées."""
import bpy
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root/'OptiquesMaritimes.blend'))
for i,name in enumerate(['VerreAmbre','BagueFeu','EmboutFourche','LosangeDore']):
    ob=bpy.data.objects[name];assert ob.type=='MESH' and not ob.modifiers and ob.data.uv_layers
    ob.location.x=(i-1.5)*1.6
    if name=='BagueFeu':ob.scale.z=.28
    if name=='LosangeDore':ob.scale=(.5,.5,.5)
scene=bpy.context.scene;scene.world=bpy.data.worlds.new('Fond studio');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.065,.13,.17,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.2
bpy.ops.object.camera_add(location=(.85,-6,3.7));camera=bpy.context.object;camera.rotation_euler=(Vector((0,0,0))-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=7.2;scene.camera=camera
bpy.ops.object.light_add(type='AREA',location=(-2,-3,6));lamp=bpy.context.object;lamp.data.energy=380;lamp.data.shape='DISK';lamp.data.size=5
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=24;scene.cycles.use_denoising=False
scene.render.resolution_x=960;scene.render.resolution_y=380;scene.render.resolution_percentage=100
scene.view_settings.view_transform='Standard';scene.render.image_settings.file_format='PNG';scene.render.filepath='/tmp/dusk-optiques-studio.png';bpy.ops.render.render(write_still=True)
