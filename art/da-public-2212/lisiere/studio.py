"""Reopen the delivered GLB, actual shape keys rendered in three native poses."""
import bpy
from mathutils import Vector
from pathlib import Path
out=Path(__file__).parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(out/'BeteLisiere.glb'))
src=[bpy.data.objects[n] for n in ['LisiereCorps','LisiereCollerette','LisiereMandibules']]
for pose,x in [('neutre',-1.6),('alerte',0),('pince',1.6)]:
 for original in src:
  o=original.copy();o.data=original.data.copy();bpy.context.collection.objects.link(o);o.name=pose+' '+original.name;o.location.x=x
  keys=o.data.shape_keys
  if keys:
   for k in keys.key_blocks:
    if k.name not in ['Basis']:k.value=1 if (pose=='alerte' and k.name=='Alerte') or (pose=='pince' and k.name=='Pince') else 0
for o in src:bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.015));g=bpy.context.object;m=bpy.data.materials.new('Sous bois');m.diffuse_color=(.42,.49,.33,1);g.data.materials.append(m)
bpy.ops.object.camera_add(location=(0,-7,4.7));c=bpy.context.object;c.rotation_euler=(Vector((0,0,.4))-c.location).to_track_quat('-Z','Y').to_euler();c.data.type='ORTHO';c.data.ortho_scale=5.1;bpy.context.scene.camera=c
for loc,power,size in [((2,-4,6),1300,5),((-4,4,5),900,6)]:
 bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.data.energy=power;l.data.shape='DISK';l.data.size=size;l.rotation_euler=(Vector((0,0,.35))-l.location).to_track_quat('-Z','Y').to_euler()
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=False;s.render.resolution_x=1152;s.render.resolution_y=480;s.render.resolution_percentage=100;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=87;s.world.color=(.2,.2,.2)
s.render.filepath=str(out/'lisiere-studio.jpg');bpy.ops.render.render(write_still=True)
c.data.ortho_scale=17.5;s.cycles.samples=10;s.render.resolution_x=320;s.render.resolution_y=160;s.render.filepath=str(out/'lisiere-petit.jpg');bpy.ops.render.render(write_still=True)
# closer rear three-quarter of alert, inspect bark vs amber shape.
c.location=(2,2.4,1.9);c.rotation_euler=(Vector((0,0,.40))-c.location).to_track_quat('-Z','Y').to_euler();c.data.ortho_scale=1.95
for o in s.objects:
 if o.name.startswith('neutre ') or o.name.startswith('pince '):o.hide_render=True
s.render.resolution_x=640;s.render.resolution_y=640;s.cycles.samples=16;s.render.filepath=str(out/'lisiere-dos.jpg');bpy.ops.render.render(write_still=True)
