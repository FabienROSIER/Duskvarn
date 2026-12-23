"""Contrôle studio CPU de la source sauvegardée, sans enregistrer caméra, lumière ni poses."""
from pathlib import Path
import bpy,math
from mathutils import Vector
ROOT=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'Naufrage-Reprise.blend'))
scene=bpy.context.scene;rig=bpy.data.objects['Naufrage_Rig']
scene.world=bpy.data.worlds.new('Fond contrôle');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.10,.15,.17,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.4
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=2.75;scene.camera=cam
for loc,energy,size in [((-3,-4,5),850,4),((3,3,3),600,3)]:
 bpy.ops.object.light_add(type='AREA',location=loc);light=bpy.context.object;light.rotation_euler=(Vector((0,0,1.15))-light.location).to_track_quat('-Z','Y').to_euler();light.data.energy=energy;light.data.size=size
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=24;scene.cycles.use_denoising=False;scene.render.resolution_x=480;scene.render.resolution_y=560;scene.render.resolution_percentage=100;scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG'
def shot(name,loc):
 cam.location=loc;cam.rotation_euler=(Vector((0,0,1.17))-cam.location).to_track_quat('-Z','Y').to_euler();scene.render.filepath='/tmp/naufrage-122-'+name+'.png';bpy.ops.render.render(write_still=True)
shot('face',(0,-5,1.75));shot('trois-quarts',(3,-4,3.1));shot('dos',(-3,4,2.55))
# Pose articulée de contrôle (non enregistrée, distincte de la gait runtime testée).
for direction in (1,-1):
 for name,angle in {'Thigh_R':24*direction,'Thigh_L':-17*direction,'Shin_R':-17 if direction==1 else 4,'Shin_L':-17 if direction==-1 else 4,'UpperArm_R':-21*direction,'UpperArm_L':17*direction,'ForeArm_R':-10,'ForeArm_L':-10,'Cape':4*direction}.items():
  p=rig.pose.bones[name];p.rotation_mode='XYZ';p.rotation_euler.x=math.radians(angle)
 bpy.context.view_layer.update();shot('pose-'+str(direction),(3,-4,3.1))
