"""Reopen the actually exported GLB: no reconstructing a preview mesh."""
import bpy
from mathutils import Vector
from pathlib import Path
out=Path(__file__).parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(out/'CiteOuvrage.glb'))
caisson=bpy.data.objects['CiteCaisson'];caisson.location=(0,0,.42)
# Actual origins and clear space for comparison, not scene integration
ring=bpy.data.objects['CiteAnneauAppui'];ring.location=(-2.50,-3.0,.86)
wall=bpy.data.objects['CiteMuretAppui'];wall.location=(0,-3.0,0)
winch=bpy.data.objects['CiteTreuilAppui'];winch.location=(2.50,-3.0,0)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.015));g=bpy.context.object;m=bpy.data.materials.new('Studio slate');m.diffuse_color=(.42,.51,.51,1);g.data.materials.append(m)
bpy.ops.object.camera_add(location=(6,-11,8));cam=bpy.context.object;cam.rotation_euler=(Vector((0,-1.15,.45))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=11;bpy.context.scene.camera=cam
for loc,power,size in [((2,-5,9),2200,7),((-4,4,6),1400,7)]:
 bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.data.energy=power;l.data.shape='DISK';l.data.size=size;l.rotation_euler=(Vector((0,-1,0))-l.location).to_track_quat('-Z','Y').to_euler()
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=False;s.render.resolution_x=1000;s.render.resolution_y=780;s.render.resolution_percentage=100;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=87;s.world.color=(.2,.2,.2)
s.render.filepath=str(out/'cite-studio.jpg');bpy.ops.render.render(write_still=True)
cam.location=(0,0,9);cam.rotation_euler=(Vector((0,-1.20,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=9.6;s.render.resolution_x=540;s.render.resolution_y=540;s.cycles.samples=10;s.render.filepath=str(out/'cite-dessus.jpg');bpy.ops.render.render(write_still=True)
