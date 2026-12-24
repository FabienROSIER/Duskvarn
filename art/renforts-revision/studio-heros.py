from pathlib import Path
import bpy,math
from mathutils import Vector
D=Path(__file__).parent;R=D.parents[1]
def setup():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False;s.render.resolution_x=1200;s.render.resolution_y=480;s.render.resolution_percentage=100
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
def stage(s,center,width,out):
 bpy.ops.object.camera_add(location=(center.x,-9,center.z+1.4));cam=bpy.context.object;cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=width;s.camera=cam
 for p,energy,size in [((-3,-4,5),550,4),((4,-3,3),350,3),((0,3,5),600,3)]:
  bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=energy;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(center-o.location).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(D/out);bpy.ops.render.render(write_still=True)
s=setup()
base=load(R/'src/assets/hache.glb');pivot(base,-2.1,0,math.atan2(.8,.6))
base=load(R/'src/assets/pic-carrier.glb');pivot(base,1.08,-.09,math.atan2(.36756,.93))
up=load(D/'heros-ameliorations.glb')
for name,x,z,a in [('Hache1',-1.10,0,math.atan2(.8,.6)),('Hache2',-.01,0,math.atan2(.8,.6)),('Pic',2.26,-.09,math.atan2(.36756,.93))]:
 o=bpy.data.objects[name];pivot({o},x,z,a)
bpy.data.objects.remove(bpy.data.objects['Veste'],do_unlink=True)
stage(s,Vector((.06,0,.03)),5.65,'comparatif-outils.jpg')
s=setup()
for x,upgrade in [(-.82,False),(.82,True)]:
 objs=load(R/'src/assets/naufrage.glb')
 if upgrade:
  items=load(D/'heros-ameliorations.glb')
  for o in list(items):
   if o.name.startswith(('Hache','Pic')):bpy.data.objects.remove(o,do_unlink=True);items.remove(o)
 else:items=load(R/'src/assets/cape-doublee.glb')
 pivot(objs|items,x,0)
stage(s,Vector((0,0,1.18)),4.9,'comparatif-surcape.jpg')
