"""Contrôle studio du fichier .blend sauvegardé; lumière/caméra non enregistrées."""
from pathlib import Path
import bpy
from mathutils import Vector
root=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root/'Hache-Reprise.blend'))
ob=bpy.data.objects['Hache de silex'];assert ob.type=='MESH' and not ob.modifiers and ob.data.uv_layers and len(ob.vertex_groups)==6
# Geometric contract independent of studio lighting.
assert ob.location.length<1e-7 and all(abs(x-1)<1e-7 for x in ob.scale)
scene=bpy.context.scene;scene.world=bpy.data.worlds.new('Fond contrôle');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.06,.11,.14,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.38
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=1.10;scene.camera=cam
for loc,energy,size in [((-1.8,-1.8,2.7),180,3.0),((1.5,1.8,.7),85,2.5)]:
 bpy.ops.object.light_add(type='AREA',location=loc);light=bpy.context.object;light.rotation_euler=(-light.location).to_track_quat('-Z','Y').to_euler();light.data.energy=energy;light.data.size=size
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=24;scene.cycles.use_denoising=False;scene.render.resolution_x=480;scene.render.resolution_y=560;scene.render.resolution_percentage=100;scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG'
for name,loc in [('face',(-1.6,-1.2,.28)),('trois-quarts',(-1.5,.8,.40))]:
 cam.location=loc;cam.rotation_euler=(Vector((.020,0,0))-cam.location).to_track_quat('-Z','Y').to_euler();scene.render.filepath='/tmp/dusk-hache-'+name+'.png';bpy.ops.render.render(write_still=True)
