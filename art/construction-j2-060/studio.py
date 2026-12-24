"""Studio réel du kit 060, sol datum synthétique, modèle Naufrage comme échelle statique."""
import bpy
from pathlib import Path
from mathutils import Vector
D=Path(__file__).parent;R=D.parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False
s.render.resolution_x=1120;s.render.resolution_y=680;s.render.resolution_percentage=100
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;bg=s.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.16,.19,.20,1);bg.inputs[1].default_value=.60
s.view_settings.view_transform='AgX';s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=91
def load(path):
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(path));return set(bpy.data.objects)-before
pack=load(D/'construction-j2-060.glb')
p=bpy.data.objects['Pilotis060'];a=bpy.data.objects['Palier150'];r=bpy.data.objects['Rampe150_072']
for k,(x,z) in enumerate([(-.56,-.56),(-.56,.56),(.56,-.56),(.56,.56)]):
 o=p if k==0 else p.copy()
 if k:bpy.context.collection.objects.link(o)
 o.location=(x,-z,.54)
a.location=(0,0,.72);r.location=(0,2.25,0)
# Static real model to show human scale, deliberately outside the actual route.
hero=load(R/'src/assets/naufrage.glb')
g=bpy.data.objects.new('Echelle statique Naufrage',None);s.collection.objects.link(g)
for o in hero:
 if not o.parent:o.parent=g
g.location=(1.5,.65,0)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,0));floor=bpy.context.object;mat=bpy.data.materials.new('Sol datum studio');mat.diffuse_color=(.12,.15,.13,1);floor.data.materials.append(mat)
center=Vector((.28,.80,.95))
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';s.camera=cam
for p,e,sz in [((-4,4,6),870,5),((5,4,5),680,5),((0,-5,6),900,5)]:
 bpy.ops.object.light_add(type='AREA',location=p);o=bpy.context.object;o.data.energy=e;o.data.size=sz;o.rotation_euler=(center-o.location).to_track_quat('-Z','Y').to_euler()
for name,pos,ortho in [('studio-ensemble.jpg',(6,8,5.2),5.6),('studio-profil.jpg',(9,1.12,2.7),5.1),('studio-raccord.jpg',(-3.2,5.9,3.5),4.6)]:
 cam.data.ortho_scale=ortho;cam.location=pos;cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
 if name=='studio-raccord.jpg':
  for o in hero:o.hide_render=True
 s.render.filepath=str(D/name);bpy.ops.render.render(write_still=True)
