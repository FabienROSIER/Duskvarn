"""Reopen genuine sculpture; worn on the real .122 hero, static attachment
at the historical Spine rest transform; studio-only poses, no saves."""
from pathlib import Path
import bpy,math
from mathutils import Vector
ROOT=Path(__file__).resolve().parent;REPO=ROOT.parents[2]
bpy.ops.wm.open_mainfile(filepath=str(ROOT.parent/'naufrage-reprise'/'Naufrage-Reprise.blend'))
with bpy.data.libraries.load(str(ROOT/'Cape-Reprise.blend'),link=False) as (source,target):target.objects=['CapeDoublee']
cape=target.objects[0];bpy.context.collection.objects.link(cape)
rig=bpy.data.objects['Naufrage_Rig']
rest=cape.matrix_world.copy();cape.parent=rig;cape.parent_type='BONE';cape.parent_bone='Spine';bpy.context.view_layer.update();cape.matrix_world=rest;bpy.context.view_layer.update()
assert all(abs(cape.matrix_world[r][c]-rest[r][c])<1e-6 for r in range(4) for c in range(4))
scene=bpy.context.scene;scene.world=bpy.data.worlds.new('Fond contrôle');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.10,.15,.17,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.4
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=2.75;scene.camera=cam
for loc,energy,size in [((-3,-4,5),850,4),((3,3,3),600,3)]:
 bpy.ops.object.light_add(type='AREA',location=loc);light=bpy.context.object;light.rotation_euler=(Vector((0,0,1.15))-light.location).to_track_quat('-Z','Y').to_euler();light.data.energy=energy;light.data.size=size
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=24;scene.cycles.use_denoising=False;scene.render.resolution_x=480;scene.render.resolution_y=560;scene.render.resolution_percentage=100;scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG'
def shot(name,loc):
 cam.location=loc;cam.rotation_euler=(Vector((0,0,1.17))-cam.location).to_track_quat('-Z','Y').to_euler();scene.render.filepath=str(REPO/'.tmp'/('cape-new-'+name+'.png'));bpy.ops.render.render(write_still=True)
shot('face',(0,-5,1.75));shot('trois-quarts',(3,-4,3.1));shot('dos',(-3,4,2.55))
# Controlled articulated postures: gait-like opposite arms and seated lean,
# not game animation or saved poses.
for name,angles in [('marche',{'Thigh_R':24,'Thigh_L':-17,'Shin_R':-17,'Shin_L':4,'UpperArm_R':-21,'UpperArm_L':17,'ForeArm_R':-10,'ForeArm_L':-10,'Cape':4}),
                    ('assise',{'Spine':25,'UpperArm_R':-36,'UpperArm_L':-36,'ForeArm_R':-18,'ForeArm_L':-18,'Thigh_R':-40,'Thigh_L':-40,'Shin_R':50,'Shin_L':50})]:
 for p in rig.pose.bones:p.rotation_mode='XYZ';p.rotation_euler=(0,0,0)
 for bone,angle in angles.items():rig.pose.bones[bone].rotation_euler.x=math.radians(angle)
 bpy.context.view_layer.update();shot(name,(3,-4,3.1))
