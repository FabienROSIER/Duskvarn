import bpy, os
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(D,'../../../src/assets/rivage.glb'))
frame=bpy.data.objects['lantern']
for o in list(bpy.data.objects):
 if o!=frame:bpy.data.objects.remove(o,do_unlink=True)
mat=bpy.data.materials.new('Pigments Rivage');mat.use_nodes=True;shader=mat.node_tree.nodes.get('Principled BSDF');shader.inputs['Roughness'].default_value=.98;colors=mat.node_tree.nodes.new('ShaderNodeVertexColor');colors.layer_name='Color';mat.node_tree.links.new(colors.outputs['Color'],shader.inputs['Base Color']);frame.data.materials.append(mat)
frame.location=(0,0,0);frame.rotation_euler=(0,0,0);frame.scale=(1,1,1)
low=min(v.co.z for v in frame.data.vertices);frame.scale=(.62,.62,.62);frame.location.z=-.62*low
bpy.ops.import_scene.gltf(filepath=os.path.join(D,'OptiqueAmers.glb'));opt=bpy.data.objects['OptiqueAmers'];opt.scale=(.62,.62,.62);opt.location.z=(2.23-low)*.62
scene=bpy.context.scene;scene.world=bpy.data.worlds.new('Studio');scene.world.use_nodes=True;scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=24;scene.cycles.use_denoising=False
scene.render.resolution_x=720;scene.render.resolution_y=480;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='JPEG'
center=Vector((0,0,.9));bpy.ops.object.camera_add(location=(2,-3.3,2.4));cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=3.45;cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler();scene.camera=cam
bpy.ops.object.light_add(type='AREA',location=(-1,-2,3));light=bpy.context.object;light.data.size=2;light.rotation_euler=(center-light.location).to_track_quat('-Z','Y').to_euler()
for label,strength,power in [('jour',.8,30),('nuit',.025,.8)]:
 scene.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=strength;light.data.energy=power
 scene.render.filepath=os.path.join(D,'ensemble-'+label+'.jpg');bpy.ops.render.render(write_still=True)
print('STUDIOS ensemble cadre GLB Rivage + optique GLB')
