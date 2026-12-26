"""Studio CPU, importe le GLB, terrain d'échantillons natifs (diagnostic non jeu)."""
import bpy,json,math,sys
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parent
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
d=json.loads(Path(args[0] if args else '/tmp/dent-native-studio.json').read_text());seed=int(args[1]) if len(args)>1 else 42
mode=args[2] if len(args)>2 else 'refuge';fmt=args[3] if len(args)>3 else 'portrait';d=next(x for x in d if x['seed']==seed)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(ROOT/'dent-blanche.glb'))
templates={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
# Imported Blender coordinate mapping: GLTF Y-up becomes Blender Z-up and -Z -> +Y.
for o in templates.values():o.hide_render=True
def instance(name,template):
 o=template.copy();o.data=template.data.copy();o.name=name;bpy.context.collection.objects.link(o);o.hide_render=False;return o
s=d['shelter'];marker=d['marker'];c=s['center'] if mode=='refuge' else marker
sample=d['refugeGround'] if mode=='refuge' else d['amerGround'];grid=sample['rows'];R=sample['radius'];step=sample['step'];N=len(grid)
def ground(x,z):
 u=max(0,min(N-1,(x-c['x']+R)/step));v=max(0,min(N-1,(z-c['z']+R)/step));i=min(N-2,int(v));j=min(N-2,int(u));a=u-j;b=v-i
 return ((1-a)*grid[i][j]+a*grid[i][j+1])*(1-b)+((1-a)*grid[i+1][j]+a*grid[i+1][j+1])*b
def native(x,z,y):return (x-c['x'],-(z-c['z']),y)
verts=[native(c['x']-R+j*step,c['z']-R+i*step,y) for i,row in enumerate(grid) for j,y in enumerate(row)]
faces=[(i*N+j,(i+1)*N+j,(i+1)*N+j+1,i*N+j+1) for i in range(N-1) for j in range(N-1)]
me=bpy.data.meshes.new('Native terrain (studio only)');me.from_pydata(verts,[],faces);me.update();ob=bpy.data.objects.new('Native terrain (studio only)',me);bpy.context.collection.objects.link(ob)
m=bpy.data.materials.new('Snow native study');m.diffuse_color=(.57,.68,.68,1);m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.96
# Native snowline 3.8; vertex tint is studio illustration, no geometry alteration.
color=me.color_attributes.new(name='GroundTint',type='FLOAT_COLOR',domain='POINT')
for v in me.vertices:
 h=v.co.z;w=max(0,min(1,(h-3.65)/.7));a=(.21,.28,.27);b=(.67,.77,.78)
 tint=[(1-w)*a[k]+w*b[k] for k in range(3)];color.data[v.index].color=(*tint,1)
attr=m.node_tree.nodes.new('ShaderNodeVertexColor');attr.layer_name='GroundTint';m.node_tree.links.new(attr.outputs['Color'],bs.inputs['Base Color']);me.materials.append(m)
if mode=='refuge':
 for i,w in enumerate(s['walls']):
  o=instance('Wall native %d'%i,templates['DentWallUnit']);long=w['hx']>=w['hz']
  for v in o.data.vertices:
   l=v.co.x*2;t=-v.co.y*2;h=v.co.z
   x=w['x']+(l if long else t)*w['hx'];z=w['z']+(t if long else -l)*w['hz']
   base=ground(x,z);v.co=native(x,z,base+(s['roofY']-base)*h)
  o.data.update()
 o=instance('Roof native',templates['DentRoofUnit']);o.location=native(s['center']['x'],s['center']['z'],s['roofY']);o.scale=(s['halfX']*2,s['halfZ']*2,1)
 target=Vector((0,0,ground(c['x'],c['z'])+1.35))
else:
 o=instance('Amer native',templates['DentCoastMarker']);o.location=native(marker['x'],marker['z'],marker['y']);target=Vector((0,0,marker['y']+1.0))
# Soft daylight, fixed 45° angle and no fake game signals.
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=32;scene.cycles.use_denoising=False
scene.render.threads_mode='FIXED';scene.render.threads=3
scene.world.use_nodes=True;scene.world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.43,.53,.60,1);scene.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=.55
bpy.ops.object.light_add(type='AREA',location=(target.x-3,target.y+1,target.z+7));light=bpy.context.object;light.data.energy=1050;light.data.shape='DISK';light.data.size=6
light.rotation_euler=(target-light.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.light_add(type='AREA',location=target+Vector((3,-5,4)));fill=bpy.context.object;fill.data.energy=650;fill.data.size=7;fill.rotation_euler=(target-fill.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=target+Vector((10,-13,13)));cam=bpy.context.object;cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO'
if fmt=='portrait':scene.render.resolution_x=320;scene.render.resolution_y=480;cam.data.ortho_scale=12.6
elif fmt=='mobile':scene.render.resolution_x=320;scene.render.resolution_y=480;cam.data.ortho_scale=22.15
elif fmt=='landscape':scene.render.resolution_x=844;scene.render.resolution_y=390;cam.data.ortho_scale=13.5
else:scene.render.resolution_x=700;scene.render.resolution_y=560;cam.data.ortho_scale=7
scene.camera=cam;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=92
scene.render.filepath=str(ROOT/f'studio-{mode}-{seed}-{fmt}.jpg');bpy.ops.render.render(write_still=True)
