"""Controlled compare from actual .127 pose samples, camera 45°/nominal game projection.
No game rendering claims: Blender studio lights, textures from actual GLBs, no browser.
"""
import bpy,math,json,sys
from pathlib import Path
from mathutils import Matrix,Vector
D=Path(__file__).parent;R=D.parents[1];native=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else D/'native-poses.json'
data=json.loads(native.read_text());f=next(f for f in data['snapshots'] if f['name']=='idle-II')
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=20;s.cycles.use_denoising=False
s.render.resolution_x=844;s.render.resolution_y=390;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG'
s.view_settings.view_transform='AgX'
s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True
bg=s.world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.34,.42,.34,1);bg.inputs[1].default_value=.65
def load(path):
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(path));bpy.context.view_layer.update()
 return set(bpy.data.objects)-before
body_original=load(R/'src/assets/naufrage.glb');mat=next(o.data.materials[0] for o in body_original if o.type=='MESH' and len(o.data.materials))
# Actual posed native skin coordinates, imported GLB material and exact original UVs.
def body_mesh(frame):
 meshes=[]
 for m,xyz in zip(data['meta'],frame['body']):
  V=[(xyz[i],-xyz[i+2],xyz[i+1]) for i in range(0,len(xyz),3)]
  F=[tuple(m['indices'][i:i+3]) for i in range(0,len(m['indices']),3)]
  mesh=bpy.data.meshes.new('Actual native pose');mesh.from_pydata(V,[],F);mesh.update();mesh.materials.append(mat)
  uv=mesh.uv_layers.new(name='Raw GLB UV')
  for p in mesh.polygons:
   p.use_smooth=True
   for k in p.loop_indices:
    vi=mesh.loops[k].vertex_index;uv.data[k].uv=(m['uv'][2*vi],1-m['uv'][2*vi+1])
  meshes.append(mesh)
 return meshes
bm=body_mesh(f)
for o in list(body_original):bpy.data.objects.remove(o,do_unlink=True)
bases=load(R/'src/assets/hache.glb');base=next(o for o in bases if o.type=='MESH' and len(o.data.materials))
old=load(R/'src/assets/heros-ameliorations.glb');old1=next(o for o in old if o.name=='Hache1');old2=next(o for o in old if o.name=='Hache2')
new=load(D/'heros-lisibilite.glb');new1=next(o for o in new if o.name.startswith('Hache1'));new2=next(o for o in new if o.name.startswith('Hache2'))
models=[base,old1,new1,old2,new2]
# Convert row-major matrices given as native Three column-major and game Y up.
nativeM=Matrix([f['grip'][i::4] for i in range(4)])
c=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
grip=c@nativeM@c.inverted()
# Rows: camera front is +Z game (Blender -Y). Turn same actor by 0/90/180 deg.
for j,angle in enumerate((0,math.pi/2,math.pi)):
 for i,tool in enumerate(models):
  xx=(i-2)*5.15;yy=(j-1)*6.3
  t=Matrix.Translation((xx,yy,0))@Matrix.Rotation(angle,4,'Z')
  for body in bm:
   o=bpy.data.objects.new('Posed hero',body);s.collection.objects.link(o);o.matrix_world=t
  o=tool.copy();o.data=tool.data;s.collection.objects.link(o);o.matrix_world=t@grip
for o in bases|old|new:
 if o.name in bpy.data.objects:bpy.data.objects.remove(o,do_unlink=True)
# Fixed light and ground; daylight/twilight are indicative controlled studio, not native shaders.
bpy.ops.mesh.primitive_plane_add(size=150,location=(0,0,-.05))
floor=bpy.context.object;ground=bpy.data.materials.new('Olive studio ground');ground.diffuse_color=(.14,.22,.07,1);floor.data.materials.append(ground)
center=Vector((0,0,.39));pitch=.785
bpy.ops.object.camera_add(location=(0,-62*math.cos(pitch),.39+62*math.sin(pitch)))
cam=bpy.context.object;cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO'
# Exact .127 fit: 844/390 => clamped y=20.7*.84/2; Blender scale is horizontal span.
cam.data.ortho_scale=20.7*.84*844/390;s.camera=cam
bpy.ops.object.light_add(type='SUN',location=(-25,-37,35));sun=bpy.context.object;sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler();sun.data.energy=2.16;sun.data.color=(1,.92,.78)
for name in ('comparatif-normal-jour.png','comparatif-normal-crepuscule.png'):
 if 'crepuscule' in name:
  bg.inputs[0].default_value=(.22,.30,.21,1);bg.inputs[1].default_value=.42;sun.data.energy=1.19;sun.data.color=(.82,.87,.74)
 s.render.filepath=str(D/name);bpy.ops.render.render(write_still=True)
