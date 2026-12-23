import bpy, os
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(D,'PoissonVeillemer.glb'))
bpy.context.scene.world=bpy.data.worlds.new('Studio')
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=32;scene.cycles.use_denoising=False
scene.world.color=(.28,.33,.36)
scene.render.resolution_x=720;scene.render.resolution_y=480;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='JPEG'
# orthographic studio aimed down onto editable source; no alterations to production asset
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=.88;scene.camera=cam
for name,loc,power,size in [('Key',(-1,-1,2),40,2),('Fill',(1,1,1),20,1.5)]:
 bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.name=name;l.data.energy=power;l.data.shape='DISK';l.data.size=size;l.rotation_euler=(-l.location).to_track_quat('-Z','Y').to_euler()
for label,pos in [('profil',(0,-2,.5)),('dessus',(0,-.10,2))]:
 cam.location=pos;cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler();scene.render.filepath=os.path.join(D,'studio-'+label+'.jpg');bpy.ops.render.render(write_still=True)
print('STUDIOS faits depuis le GLB importé')
