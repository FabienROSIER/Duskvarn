"""J6 actual authored GLB studio; flat datum closure examples only. No B/H or gameplay."""
import bpy,sys
from pathlib import Path
from mathutils import Vector
D=Path(__file__).parent
GLB=D/'construction-j6-dl.glb'
if not GLB.exists():GLB=D.parents[2]/'src/assets/construction-j6-dl.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False
s.render.resolution_x=1000;s.render.resolution_y=640;s.render.resolution_percentage=100
s.render.threads_mode='FIXED';s.render.threads=1
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;bg=s.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.16,.19,.20,1);bg.inputs[1].default_value=.65
s.view_settings.view_transform='AgX';s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=91
bpy.ops.import_scene.gltf(filepath=str(GLB))
assets={o.name:o for o in s.objects if o.type=='MESH'}
assert len(assets)==13
bpy.ops.mesh.primitive_plane_add(size=100,location=(0,0,0))
floor=bpy.context.object;floor_mat=bpy.data.materials.new('Sol datum studio');floor_mat.diffuse_color=(.12,.15,.13,1);floor.data.materials.append(floor_mat)
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';s.camera=cam
lights=[]
for energy,size in [(1100,6),(900,5),(1250,5)]:
 bpy.ops.object.light_add(type='AREA');o=bpy.context.object;o.data.energy=energy;o.data.size=size;lights.append(o)
created=[]
def begin():
 for o in created:bpy.data.objects.remove(o,do_unlink=True)
 created.clear()
 for o in assets.values():o.hide_render=True;o.location=(0,0,0)
def show(name,pos=None):
 o=assets[name];o.hide_render=False
 if pos is not None:o.location=pos
 return o
def stack(x,z,lengths,socket):
 seq=['P28_Base_006']+[f'P28_Segment_{n:03d}' for n in lengths]+['P28_Coiffe_004'];hs=[.06]+[n/100 for n in lengths]+[.04];y=socket-sum(hs)
 assert abs(y+.08)<1e-6
 for name,h in zip(seq,hs):
  o=assets[name].copy();o.data=assets[name].data;o.hide_render=False;bpy.context.collection.objects.link(o);created.append(o)
  o.location=(x,-z,y);y+=h
 assert abs(y-socket)<1e-8
def photo(name,center,offset,scale):
 q=Vector(center);cam.data.ortho_scale=scale;cam.location=q+Vector(offset);cam.rotation_euler=(q-cam.location).to_track_quat('-Z','Y').to_euler()
 for o,dp in zip(lights,[(-5,4,7),(5,4,6),(0,-6,7)]):
  o.location=q+Vector(dp);o.rotation_euler=(q-o.location).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(D/name);bpy.ops.render.render(write_still=True)
begin();show('J6_D_Dalle');show('J6_D_CapAvant')
for x in (-1.5,1.5):
 for z in (-1.2,1.2):stack(x,z,[160,80,40,10,5],2.97)
photo('studio-d-ferme.jpg',(0,0,2.1),(6,7,4.8),10.3)
if '--seul-d' in sys.argv:
 raise SystemExit(0)
begin();show('J6_L_Palier');show('J6_L_CapBas');show('J6_L_CapHaut')
for x,z in [(-2.33,-7.58),(-2.33,-5.66),(1.61,-7.58),(1.61,-5.26)]:stack(x,z,[80,40,10],1.32)
photo('studio-l-ferme.jpg',(-.36,6.42,1.3),(6,-6,4.6),8.1)
if '--seuls-dl' in sys.argv:
 raise SystemExit(0)
begin()
names=['P28_Base_006','P28_Coiffe_004']+[f'P28_Segment_{n:03d}' for n in (5,10,20,40,80,160)]
for i,name in enumerate(names):show(name,((i-3.5)*.45,0,0))
photo('studio-p28.jpg',(0,0,.65),(3.8,8,3.2),4.25)
