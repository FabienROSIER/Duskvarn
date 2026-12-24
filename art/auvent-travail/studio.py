"""Comparatifs studio réimportés depuis les vrais exports, aucune simulation du moteur."""
from pathlib import Path
import bpy
from mathutils import Vector
D=Path(__file__).parent;R=D.parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False
s.render.resolution_x=1280;s.render.resolution_y=570;s.render.resolution_percentage=100
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;bg=s.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.16,.19,.20,1);bg.inputs[1].default_value=.58
s.view_settings.view_transform='AgX';s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=91
def load(path):
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(path));return set(bpy.data.objects)-before
def pivot(objects,x,z=0,y=0):
 root=bpy.data.objects.new('Pivot studio',None);s.collection.objects.link(root)
 for o in objects:
  if not o.parent:o.parent=root
 root.location=(x,y,z)
for x,improved in [(-2.42,False),(2.42,True)]:
 canopy=load(D/'auvent-travail.glb');pivot(canopy,x)
 objs=load(R/'src/assets/scierie.glb')
 if improved:
  for o in list(objs):
   if o.name.startswith('Sawmill'):objs.remove(o);bpy.data.objects.remove(o,do_unlink=True)
  up=load(R/'src/assets/ateliers-ameliorations.glb')
  for o in list(up):
   if not o.name.startswith('Scierie'):up.remove(o);bpy.data.objects.remove(o,do_unlink=True)
  objs|=up
 else:
  for o in list(objs):
   if o.name.startswith('Lumber'):objs.remove(o);bpy.data.objects.remove(o,do_unlink=True)
 pivot(objs,x,.15,.45)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,0));floor=bpy.context.object;mat=bpy.data.materials.new('Sol studio');mat.diffuse_color=(.11,.15,.14,1);floor.data.materials.append(mat)
center=Vector((0,0,1.45))
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=10.4;s.camera=cam
for p,e,sz in [((-6,-6,8),1100,5),((5,-4,7),700,5),((0,6,8),900,5)]:
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=e;o.data.size=sz;o.rotation_euler=(center-o.location).to_track_quat('-Z','Y').to_euler()
for name,pos in [('comparatif-face.jpg',(1.2,-13,3.9)),('comparatif-dessus.jpg',(2.4,-10,9.4))]:
 cam.data.ortho_scale=10.4 if name=='comparatif-face.jpg' else 12.6
 cam.location=pos;cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(D/name);bpy.ops.render.render(write_still=True)
