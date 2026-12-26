from pathlib import Path
import bpy,math
from mathutils import Vector
D=Path(__file__).parent;R=D.parents[1]
def setup():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False;s.render.resolution_x=960;s.render.resolution_y=400;s.render.resolution_percentage=100
 s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.16,.19,.20,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.55
 s.view_settings.view_transform='AgX';s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=90
 return s
def load(path):
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(path));return set(bpy.data.objects)-before
def pivot(objects,x,z,angle=0):
 root=bpy.data.objects.new('Studio pivot',None);bpy.context.scene.collection.objects.link(root)
 for o in objects:
  if not o.parent:o.parent=root
 root.location=(x,0,z);root.rotation_euler.z=angle
def stage(s,center,width,out,elev=1.4):
 bpy.ops.object.camera_add(location=(center.x,-9,center.z+elev));cam=bpy.context.object;cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=width;s.camera=cam
 for p,energy,size in [((-3,-4,5),550,4),((4,-3,3),350,3),((0,3,5),600,3)]:
  bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=energy;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(center-o.location).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(D/out);bpy.ops.render.render(write_still=True)
s=setup()
for x,k in [(-1.25,'base'),(0,'C'),(1.25,'V4')]:
 if k=='base':items=load(R/'src/assets/pic-carrier.glb')
 else:
  items=load(D/'hero-pack-C-reference.glb' if k=='C' else R/'src/assets/heros-lisibilite-v2.glb')
  for o in list(items):
   if not o.name.startswith('Pic'):bpy.data.objects.remove(o,do_unlink=True);items.remove(o)
 pivot(items,x,-.09,math.atan2(.36756,.93))
stage(s,Vector((0,0,.03)),4.25,'studio-pics.jpg')
s=setup()
for x,k in [(-1.6,'base'),(0,'C'),(1.6,'V4')]:
 objs=load(R/'src/assets/naufrage.glb')
 if k=='base':items=load(R/'src/assets/cape-doublee.glb')
 else:
  items=load(D/'hero-pack-C-reference.glb' if k=='C' else R/'src/assets/heros-lisibilite-v2.glb')
  for o in list(items):
   if not o.name.startswith('Veste'):bpy.data.objects.remove(o,do_unlink=True);items.remove(o)
 pivot(objs|items,x,0)
stage(s,Vector((0,0,1.18)),6.25,'studio-vestes.jpg')
stage(s,Vector((0,0,1.18)),6.25,'studio-vestes-dessus.jpg',9)
