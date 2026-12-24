"""Actual Blender studio on synthetic datum; no in-game render claim."""
import bpy,sys
from pathlib import Path
from mathutils import Vector
D=Path(__file__).parent
ORIG=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else D.parents[1]/'src/assets/construction-j2-060.glb'
GLB=D/'construction-j3-terrasse.glb'
if not GLB.exists():GLB=D.parents[1]/'src/assets/construction-j3-terrasse.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=False
s.render.resolution_x=1024;s.render.resolution_y=640;s.render.resolution_percentage=100
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;bg=s.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.16,.19,.20,1);bg.inputs[1].default_value=.60
s.view_settings.view_transform='AgX';s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=91
def load(path):
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(path));return set(bpy.data.objects)-before
load(GLB);load(ORIG)
p=bpy.data.objects['Pilotis060'];r=bpy.data.objects['Rampe150_072']
bpy.data.objects.remove(bpy.data.objects['Palier150'],do_unlink=True)
a=bpy.data.objects['Palier150_RaccordArriere'];c=bpy.data.objects['Palier150_ExtensionAvant']
for k,(x,z) in enumerate([(x,zc+z) for zc in (0,1.5) for x in (-.56,.56) for z in (-.56,.56)]):
 o=p if k==0 else p.copy()
 if k:bpy.context.collection.objects.link(o)
 o.location=(x,-z,.54)
a.location=(0,0,.72);c.location=(0,-1.5,.72);r.location=(0,2.25,0)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,0));floor=bpy.context.object;mat=bpy.data.materials.new('Sol datum studio');mat.diffuse_color=(.12,.15,.13,1);floor.data.materials.append(mat)
center=Vector((.12,.0,.72))
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';s.camera=cam
for pos,e,sz in [((-4,4,6),870,5),((5,4,5),680,5),((0,-5,6),900,5)]:
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.data.energy=e;o.data.size=sz;o.rotation_euler=(center-o.location).to_track_quat('-Z','Y').to_euler()
for name,pos,scale,focus in [
 ('studio-ensemble.jpg',(6,7,5.3),6.2,(0,0,.8)),
 ('studio-raccord.jpg',(4,-.20,4.2),3.7,(0,-.75,.97)),
 ('studio-profil.jpg',(8,.1,2.1),5.5,(0,0,.7)),
]:
 cam.data.ortho_scale=scale;cam.location=pos;cam.rotation_euler=(Vector(focus)-cam.location).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(D/name);bpy.ops.render.render(write_still=True)
