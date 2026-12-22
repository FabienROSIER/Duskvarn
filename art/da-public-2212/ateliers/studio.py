"""Studio hors moteur : import des GLB exportés, comparaison vraie géométrie."""
import bpy,math,sys
from mathutils import Vector
from pathlib import Path
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
def load(p):
 bpy.ops.import_scene.gltf(filepath=str(p));return [o for o in bpy.context.selected_objects if o.type=='MESH']
i=load(D.parent.parent.parent/'src/assets/etabli.glb')[0]
load(D/'Ateliers.glb');ii=bpy.data.objects['WorkbenchII'];d=bpy.data.objects['Caillebotis']
i.location.x=-2.65;ii.location.x=0;d.location.x=2.48
def plane():
 bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.153))
 p=bpy.context.object;m=bpy.data.materials.new('Studio');m.diffuse_color=(.31,.35,.29,1);p.data.materials.append(m)
plane()
s=bpy.context.scene
def orient(obj,point):obj.rotation_euler=(Vector(point)-obj.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(4,-7.8,5.8));cam=bpy.context.object;orient(cam,(0,0,.49));cam.data.type='ORTHO';cam.data.ortho_scale=8.6;s.camera=cam
for pos,power,size in [((0,-4,7),1600,5),((-4,4,5),1050,5),((6,2,4),600,3)]:
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;orient(o,(0,0,.45))
s.world=bpy.data.worlds.new("Studio");s.world.color=(.28,.28,.28)
s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=2
s.render.resolution_x=1200;s.render.resolution_y=630;s.render.resolution_percentage=100;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=85;s.render.filepath=str(D/'ateliers-studio.jpg')
bpy.ops.render.render(write_still=True)
cam.location=(3.3,-4.8,8.0);orient(cam,(1.25,0,.40));cam.data.ortho_scale=5.1;s.render.resolution_x=950;s.render.resolution_y=700;s.render.filepath=str(D/'ateliers-dessus.jpg')
bpy.ops.render.render(write_still=True)
