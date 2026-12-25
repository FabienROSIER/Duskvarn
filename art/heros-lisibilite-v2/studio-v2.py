"""True Blender studio with real native .132 skin and evaluated offline candidate pose; not gameplay."""
import bpy,math,json,gzip,sys
from pathlib import Path
from mathutils import Matrix,Vector
root=Path(sys.argv[sys.argv.index('--')+1]);D=Path(__file__).parent
frames={};meta=None
with gzip.open(D/'native-poses.ndjson.gz','rt') as g:
 for line in g:
  f=json.loads(line)
  if f['kind']=='meta':meta=f['meta']
  if f['kind']=='frame' and f['cape']=='none' and f['reduced'] and f['phase']=='idle' and f['angle'] in (0,10):frames[f['tier'],f['angle']]=f
assert len(frames)==4
C=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
def real_scene(w,h):
 bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=1;s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.view_settings.view_transform='AgX';s.world=bpy.data.worlds.new('Studio');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.34,.42,.34,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.65;return s
def load(p):
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(p));bpy.context.view_layer.update();return set(bpy.data.objects)-before
def byname(objects,name):return next(x for x in objects if x.type=='MESH' and x.name.startswith(name))
def lighting(s):
 bpy.ops.mesh.primitive_plane_add(size=150,location=(0,0,-.055));floor=bpy.context.object;mat=bpy.data.materials.new('Olive studio ground');mat.diffuse_color=(.14,.22,.07,1);floor.data.materials.append(mat)
 bpy.ops.object.light_add(type='SUN',location=(-25,-37,35));sun=bpy.context.object;sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler();sun.data.energy=2.16;sun.data.color=(1,.92,.78)
def camera(s,loc,target,scale):
 bpy.ops.object.camera_add(location=loc);cam=bpy.context.object;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=scale;s.camera=cam
s=real_scene(844,390);body_original=load(root/'src/assets/naufrage.glb');mat=next(o.data.materials[0] for o in body_original if o.type=='MESH' and len(o.data.materials));old=load(root/'src/assets/heros-lisibilite.glb');new=load(D/'heros-lisibilite-v2.glb');models={(1,0):byname(old,'Hache1'),(1,10):byname(new,'Hache1'),(2,0):byname(old,'Hache2'),(2,10):byname(new,'Hache2')}
def actual_body(f):
 out=[]
 for m,xyz in zip(meta,f['body']):
  V=[(xyz[i],-xyz[i+2],xyz[i+1]) for i in range(0,len(xyz),3)];F=[tuple(m['indices'][i:i+3]) for i in range(0,len(m['indices']),3)];mesh=bpy.data.meshes.new('Actual native skin');mesh.from_pydata(V,[],F);mesh.update();mesh.materials.append(mat);uv=mesh.uv_layers.new(name='Source GLB UV')
  for p in mesh.polygons:
   p.use_smooth=True
   for k in p.loop_indices:
    vi=mesh.loops[k].vertex_index;uv.data[k].uv=(m['uv'][2*vi],1-m['uv'][2*vi+1])
  out.append(mesh)
 return out
# columns I current, I candidate B, II current, II candidate B; rows face/est.
for row,angle in enumerate([0,math.pi/2]):
 for col,(tier,roll) in enumerate([(1,0),(1,10),(2,0),(2,10)]):
  f=frames[tier,roll];transform=Matrix.Translation(((col-1.5)*7.0,(.5-row)*8.0,0))@Matrix.Rotation(angle,4,'Z');grip=C@Matrix([f['grip'][i::4] for i in range(4)])@C.inverted()
  for md in actual_body(f):
   o=bpy.data.objects.new('Native actual skin',md);s.collection.objects.link(o);o.matrix_world=transform
  o=models[tier,roll].copy();o.data=models[tier,roll].data;s.collection.objects.link(o);o.matrix_world=transform@grip
for o in body_original|old|new:
 if o.name in bpy.data.objects:bpy.data.objects.remove(o,do_unlink=True)
lighting(s);pitch=.785;camera(s,(0,-62*math.cos(pitch),.39+62*math.sin(pitch)),(0,0,.39),20.7*.84*844/390);s.render.filepath=str(D/'studio-natif-v2.png');bpy.ops.render.render(write_still=True)
# Actual authored complete tool meshes, larger inspection view (explicitly not normal game scale).
s=real_scene(1100,620);A=load(root/'src/assets/heros-lisibilite.glb');B=load(D/'heros-lisibilite-v2.glb');objects=[byname(A,'Hache1'),byname(B,'Hache1'),byname(A,'Hache2'),byname(B,'Hache2')]
for i,o in enumerate(objects):
 o.location=Vector((.6,-.8,0))*((i-1.5)*.84)+Vector((0,0,.50))
for o in A|B:
 if o not in objects:bpy.data.objects.remove(o,do_unlink=True)
# View along true blade-thickness direction, not a fictional render of the game.
lighting(s);camera(s,(-.8*5,-.6*5,1.80),(0,0,.50),3.7);s.render.filepath=str(D/'studio-pieces-v2.png');bpy.ops.render.render(write_still=True)
print('Studio real Blender assets and actual native pose images; no runtime screenshot claim.')
