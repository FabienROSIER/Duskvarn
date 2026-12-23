import bpy, os
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(D,'PoissonVeillemer.glb'))
# Blender Z corresponds to game Y, hence native scale game (1.45,.38,.72).
obj=bpy.data.objects['PoissonVeillemer'];obj.scale=(1.45,.72,.38)
scene=bpy.context.scene;scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=24;scene.cycles.use_denoising=False
scene.render.resolution_x=720;scene.render.resolution_y=480;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='JPEG'
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=.95;scene.camera=cam
bpy.ops.object.light_add(type='AREA',location=(-1,-2,2));light=bpy.context.object;light.data.size=2;light.rotation_euler=(-light.location).to_track_quat('-Z','Y').to_euler()
for label,pos,strength,power in [('profil',(0,-2,.5),.8,30),('dessus',(0,-.10,2),.8,30),('dessus-nuit',(0,-.10,2),.025,.8)]:
 cam.location=pos;cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=strength;light.data.energy=power
 scene.render.filepath=os.path.join(D,'studio-correctif-'+label+'.jpg');bpy.ops.render.render(write_still=True)
print('STUDIOS corrigés, GLB importé et scale native, jour/nuit')
