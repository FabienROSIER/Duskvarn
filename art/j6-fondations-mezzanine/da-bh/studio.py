"""J6 actual authored GLB studio, assemblies with intact D/L/P28 and new B/H/P18, flat datum. No gameplay."""
import bpy,sys,json,hashlib
from pathlib import Path
from mathutils import Vector
D=Path(__file__).parent
GLB=D/'construction-j6-bh.glb'
if not GLB.exists():GLB=D.parents[2]/'src/assets/construction-j6-bh.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False
s.render.resolution_x=1000;s.render.resolution_y=640;s.render.resolution_percentage=100
s.render.threads_mode='FIXED';s.render.threads=1
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;bg=s.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.16,.19,.20,1);bg.inputs[1].default_value=.65
s.view_settings.view_transform='AgX';s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=91
DL=Path(sys.argv[sys.argv.index('--')+1]);assert hashlib.sha256(DL.read_bytes()).hexdigest()=='e4f4502805839baab382da93b676301792ff527c6ed5ef14f2c4112e72d31d67'
bpy.ops.import_scene.gltf(filepath=str(GLB));bpy.ops.import_scene.gltf(filepath=str(DL))
assets={o.name:o for o in s.objects if o.type=='MESH'}
assert len(assets)==23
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
def photo(name,center,offset,scale):
 q=Vector(center);cam.data.ortho_scale=scale;cam.location=q+Vector(offset);cam.rotation_euler=(q-cam.location).to_track_quat('-Z','Y').to_euler()
 for o,dp in zip(lights,[(-5,4,7),(5,4,6),(0,-6,7)]):
  o.location=q+Vector(dp);o.rotation_euler=(q-o.location).to_track_quat('-Z','Y').to_euler()
 s.render.filepath=str(D/name);bpy.ops.render.render(write_still=True)

state_data=json.loads((D/'cotes.json').read_text())['states']
names={'D':'J6_D_Dalle','L':'J6_L_Palier','B':'J6_B_VoleeBasse','H':'J6_H_VoleeHaute'}
caps={'deck-front-cap':'J6_D_CapAvant','landing-low-cap':'J6_L_CapBas','landing-high-cap':'J6_L_CapHaut'}
def mount(state):
 begin();p=state_data[state]
 for m in state:show(names[m])
 for v in p['solids']:
  if v['id'] in caps:show(caps[v['id']])
 for f in p['stacks']:
  for part in f['parts']:
   fam,kind,n=part['variant'].split(':')
   name=fam+'_'+('Base' if kind=='base' else 'Coiffe' if kind=='head' else 'Segment')+'_'+f'{int(n):03d}'
   o=assets[name].copy();o.data=assets[name].data;o.hide_render=False;bpy.context.collection.objects.link(o);created.append(o);o.location=(f['x'],-f['z'],part['y0'])
if '--seul-h' in sys.argv:
 mount('DLH');photo('studio-h-pose.jpg',(.05,3.8,2.0),(9,9,8),14.7)
 raise SystemExit(0)
mount('DLBH');photo('studio-u-complet.jpg',(-.3,3.5,1.8),(11,10,8.5),13.8)
mount('LB');photo('studio-b-pose.jpg',(-.5,5.10,1.10),(-7,-9,4.8),9.5)
mount('DLH');photo('studio-h-pose.jpg',(.05,3.8,2.0),(9,9,8),14.7)
begin()
for i,name in enumerate(['P18_Base_006','P18_Coiffe_004']+[f'P18_Segment_{n:03d}' for n in (5,10,20,40,80,160)]):show(name,((i-3.5)*.45,0,0))
photo('studio-p18.jpg',(0,0,.65),(3.8,8,3.2),4.25)
