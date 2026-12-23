import bpy
from mathutils import Vector
from pathlib import Path
D=Path(__file__).parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(D.parents[2]/'src/assets/debris-rivage.glb'))
for n,x in [('CutMark',-2.7),('Pebble',0),('Flake',2.45)]:
 o=bpy.data.objects[n];o.location.x=x
 if n!='CutMark':o.location.z=.95
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.01))
floor=bpy.context.object;m=bpy.data.materials.new('Studio indépendant');m.diffuse_color=(.25,.31,.29,1);floor.data.materials.append(m)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=8;scene.cycles.use_denoising=False;scene.render.resolution_x=720;scene.render.resolution_y=480;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=88;scene.world.color=(.24,.28,.31)
def look(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.light_add(type='AREA',location=(-3,-6,8));key=bpy.context.object;key.data.energy=1700;key.data.size=6;look(key,(0,0,1.5))
bpy.ops.object.light_add(type='AREA',location=(5,3,7));fill=bpy.context.object;fill.data.energy=1200;fill.data.size=5;look(fill,(0,0,1.2))
bpy.ops.object.camera_add(location=(4,-12,7));cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=9.6;look(cam,(0,0,1));scene.camera=cam
scene.render.filepath=str(D/'studio.jpg');bpy.ops.render.render(write_still=True)
