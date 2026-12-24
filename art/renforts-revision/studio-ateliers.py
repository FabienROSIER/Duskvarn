from pathlib import Path
import bpy,math
from mathutils import Vector
D=Path(__file__).parent;R=D.parents[1]
def setup():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False;s.render.resolution_x=1040;s.render.resolution_y=540;s.render.resolution_percentage=100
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
 bpy.ops.object.camera_add(location=(center.x+1.9,-9,center.z+2.6));cam=bpy.context.object;cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=width;s.camera=cam
 for p,energy,size in [((-3,-4,5),550,4),((4,-3,3),350,3),((0,3,5),600,3)]:
  bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=energy;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(center-o.location).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(D/out);bpy.ops.render.render(write_still=True)
for name,basefile,baseName in [('Mur','mur.glb',None),('Etabli','etabli.glb','Workbench'),('Scierie','scierie.glb','Sawmill'),('Jardin','potager.glb','Bed')]:
 s=setup()
 base=load(R/'src/assets'/basefile)
 if name=='Jardin':
  for o in list(base):
   if o.name.startswith(('Grow','Ripe')):bpy.data.objects.remove(o,do_unlink=True);base.remove(o)
 if name=='Scierie':
  for o in list(base):
   if o.name.startswith('Lumber'):bpy.data.objects.remove(o,do_unlink=True);base.remove(o)
  cutter=next(o for o in base if o.name=='Cutter');c=cutter.copy();c.data=cutter.data;bpy.context.scene.collection.objects.link(c)
 pivot(base,-1.7,0)
 upgrades=load(D/'ateliers-ameliorations.glb')
 for o in list(upgrades):
  if o.name!=name:bpy.data.objects.remove(o,do_unlink=True);upgrades.remove(o)
 if name=='Scierie':upgrades.add(c)
 pivot(upgrades,1.7,0)
 stage(s,Vector((0,0,1.03 if name in ('Mur','Scierie') else .68)),6.9,'comparatif-'+name.lower()+'.jpg')
