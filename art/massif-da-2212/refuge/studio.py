import bpy, math
from mathutils import Vector
from pathlib import Path
out=Path(__file__).parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(out/'RefugeAlpin.glb'))
w=bpy.data.objects['RefugeAlpinWallUnit'];r=bpy.data.objects['RefugeAlpinRoofUnit']
# Native Massif wall footprints replicated: coordinate y neg forward in Blender.
for idx,(x,z,sx,sz,a) in enumerate([(0,-1.6,3.10,.24,0),(-1.6,-.525,2.05,.24,math.pi/2),(1.6,-.525,2.05,.24,math.pi/2)]):
 o=w.copy();o.data=w.data;bpy.context.collection.objects.link(o);o.name='Wall '+str(idx);o.location=(x,-z,0);o.rotation_euler.z=a;o.scale=(sx,sz,2.6)
bpy.data.objects.remove(w,do_unlink=True);r.scale=(3,3,1);r.location.z=2.6
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.01));g=bpy.context.object;m=bpy.data.materials.new('Neige');m.diffuse_color=(.7,.79,.79,1);g.data.materials.append(m)
bpy.ops.object.camera_add(location=(6,-8,5.6));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,1.3))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=7.5;bpy.context.scene.camera=cam
for loc,power,size in [((3,-5,9),1800,6),((-4,4,6),1000,7)]:
 bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.data.energy=power;l.data.shape='DISK';l.data.size=size;l.rotation_euler=(Vector((0,0,1))-l.location).to_track_quat('-Z','Y').to_euler()
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=10;s.cycles.use_denoising=False;s.render.resolution_x=720;s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=86;s.render.filepath=str(out/'refuge-studio.jpg');s.world.color=(.2,.2,.2);bpy.ops.render.render(write_still=True)
