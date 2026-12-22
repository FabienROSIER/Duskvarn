"""Reopen actual new GLB & historic Wall GLB. Render closed/open + comparison two faces."""
import bpy,math
from mathutils import Vector
from pathlib import Path
out=Path(__file__).parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(out/'ConstructionBois.glb'))
src={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
bpy.ops.import_scene.gltf(filepath=str(out.parent.parent.parent/'src/assets/mur.glb'))
src['Wall']=bpy.data.objects['Wall']
for o in src.values():o.hide_render=True
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.015));floor=bpy.context.object;m=bpy.data.materials.new('Studio terre mate');m.diffuse_color=(.42,.48,.33,1);floor.data.materials.append(m)
bpy.ops.object.camera_add(location=(4,-9,4.7));c=bpy.context.object;c.data.type='ORTHO';bpy.context.scene.camera=c
for loc,power,size in [((3,-5,9),2200,7),((-4,4,6),1800,7)]:
 bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.data.energy=power;l.data.shape='DISK';l.data.size=size;l.rotation_euler=(Vector((0,0,1))-l.location).to_track_quat('-Z','Y').to_euler()
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=14;s.cycles.use_denoising=False;s.render.resolution_x=1000;s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=87;s.world.color=(.25,.25,.25)
def cam(loc,t,span,w=1000,h=720):
 c.location=loc;c.rotation_euler=(Vector(t)-c.location).to_track_quat('-Z','Y').to_euler();c.data.ortho_scale=span;s.render.resolution_x=w;s.render.resolution_y=h
def render(n):s.render.filepath=str(out/n);bpy.ops.render.render(write_still=True)
def place(name,loc,ang=0):
 o=src[name].copy();o.data=src[name].data;bpy.context.collection.objects.link(o);o.hide_render=False;o.location=loc;o.rotation_mode='XYZ';o.rotation_euler.z=ang;return o
objects=[place('Wall',(-1.6,0,0)),place('WallII',(1.6,0,0))]
cam((0,-8,3.8),(0,0,1.05),6.8,1000,600);render('construction-mur-face.jpg')
cam((0,8,3.8),(0,0,1.05),6.8,1000,600);render('construction-mur-dos.jpg')
for o in objects:bpy.data.objects.remove(o,do_unlink=True)
# Door leaf origin in hinge space; native glTF rotation +Y maps Blender +Z rotation.
# Since Blender local -Y = world +Z, angle +90° rotates +X toward +Y (glTF -Z).
for x,angle in [(-1.7,0),(1.7,math.pi/2)]:
 place('DoorPosts',(x,0,0));place('DoorLeaf',(x-1.11,-.03,0),angle)
cam((4,-9,5),(0,.3,.85),7.4,1000,650);render('construction-porte.jpg')
cam((0,.55,9),(0,.55,0),7.6,1000,550);render('construction-porte-dessus.jpg')
