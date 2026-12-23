import bpy, os
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(D,'OptiqueAmers.glb'))
scene=bpy.context.scene;scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=24;scene.cycles.use_denoising=False
scene.render.resolution_x=720;scene.render.resolution_y=480;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='JPEG'
bpy.ops.object.camera_add(location=(1.1,-1.7,.8));cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=1.05;cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler();scene.camera=cam
bpy.ops.object.light_add(type='AREA',location=(-1,-2,2));light=bpy.context.object;light.data.size=2;light.rotation_euler=(-light.location).to_track_quat('-Z','Y').to_euler()
for label,strength,power in [('jour',.8,30),('nuit',.025,.8)]:
 scene.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=strength;light.data.energy=power
 scene.render.filepath=os.path.join(D,'studio-'+label+'.jpg');bpy.ops.render.render(write_still=True)
print('STUDIOS du GLB importé jour/nuit')
