"""Reopen true old/new .blend and render with equal studio light; never save floor, camera or light."""
from pathlib import Path
import bpy,sys
from mathutils import Vector
ART=Path(__file__).resolve().parent;root=ART.parents[2]
ancestor='--ancestor' in sys.argv
source=root/'art/etabli/Etabli.blend' if ancestor else ART/'Etabli-Reprise.blend'
bpy.ops.wm.open_mainfile(filepath=str(source))
scene=bpy.context.scene
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.125));floor=bpy.context.object;mat=bpy.data.materials.new('Fond studio');mat.diffuse_color=(.18,.22,.19,1);floor.data.materials.append(mat)
scene.world=bpy.data.worlds.new('Fond contrôle');scene.world.use_nodes=True
bg=scene.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.10,.16,.17,1);bg.inputs[1].default_value=.4
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=3.05;scene.camera=cam
for loc,energy,size in [((-3,-3,5),650,4),((3,3,4),450,3)]:
 bpy.ops.object.light_add(type='AREA',location=loc);light=bpy.context.object;light.rotation_euler=(Vector((0,0,.65))-light.location).to_track_quat('-Z','Y').to_euler();light.data.energy=energy;light.data.size=size
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=16;scene.cycles.use_denoising=False;scene.render.resolution_x=600;scene.render.resolution_y=460;scene.render.resolution_percentage=100;scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG'
def shot(name,loc):
 cam.location=loc;cam.rotation_euler=(Vector((0,0,.65))-cam.location).to_track_quat('-Z','Y').to_euler();scene.render.filepath=str(root/'.tmp'/('etabli-'+('old' if ancestor else 'new')+'-'+name+'.png'));bpy.ops.render.render(write_still=True)
shot('face',(3,-4,4.2));shot('inverse',(-3,4,4.2))
