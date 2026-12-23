import bpy,math
from mathutils import Vector
from pathlib import Path
D=Path(__file__).parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(D/'CalcaireDetache.glb'))
needle=bpy.data.objects['AiguilleCalcaire'];blade=bpy.data.objects['LameCalcaire']
# Actual native scale/tilt from historical renderer (not terrain or actual gameplay).
for i,(x,h) in enumerate([(-3.9,2.4),(-2.2,3.8),(-.4,2.85)]):
 obj=needle if i==0 else needle.copy()
 if i!=0:bpy.context.collection.objects.link(obj)
 obj.location=(x,0,h/2-.2);obj.scale=(1,1,h);obj.rotation_euler.y=(i-1)*.11
blade.location=(2.65,0,2.1*.46);blade.scale=(1.75,1.75*.46,2.1);blade.rotation_euler.z=-.3
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.01));floor=bpy.context.object
m=bpy.data.materials.new('Studio neutral, non jeu');m.diffuse_color=(.24,.32,.31,1);floor.data.materials.append(m)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=False;scene.render.resolution_x=960;scene.render.resolution_y=630;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=91;scene.world.color=(.24,.28,.31);scene.view_settings.view_transform='AgX'
def look(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.light_add(type='AREA',location=(-3,-6,8));key=bpy.context.object;key.data.energy=1700;key.data.shape='DISK';key.data.size=6;look(key,(0,0,1.5))
bpy.ops.object.light_add(type='AREA',location=(5,3,7));fill=bpy.context.object;fill.data.energy=1200;fill.data.size=5;look(fill,(0,0,1.2))
bpy.ops.object.camera_add(location=(6,-12,8));cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=11;look(cam,(-.4,0,1.5));scene.camera=cam
scene.render.filepath=str(D/'calcaire-studio.jpg');bpy.ops.render.render(write_still=True)
# Profile comparison with native shape (actual asset only), separate camera angle.
cam.location=(7,-2,5);cam.data.ortho_scale=11.4;look(cam,(-.3,0,1.4));scene.render.filepath=str(D/'calcaire-profil.jpg');bpy.ops.render.render(write_still=True)
