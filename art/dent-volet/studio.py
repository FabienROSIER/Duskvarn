"""CPU studio genuine GLB over native sampled terrain; not gameplay."""
import bpy,json,sys,math
from mathutils import Vector
from pathlib import Path
root=Path(__file__).resolve().parent
args=sys.argv[sys.argv.index('--')+1:];d=json.loads(Path(args[0]).read_text());pose=args[1]
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(root/'dent-volet.glb'));src={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
for o in src.values():o.hide_render=True
N=len(d['rows']);R=d['R'];step=d['step'];rows=d['rows']
def ground(x,z):
 u=max(0,min(N-1,(x+R)/step));v=max(0,min(N-1,(z+R)/step));j=min(N-2,int(u));i=min(N-2,int(v));a=u-j;b=v-i
 return (1-b)*((1-a)*rows[i][j]+a*rows[i][j+1])+b*((1-a)*rows[i+1][j]+a*rows[i+1][j+1])
base=d['base'];top=d['top']
def inst(name):
 o=src[name].copy();o.data=o.data.copy();bpy.context.collection.objects.link(o);o.hide_render=False;return o
for n in ['VoletCadreUnit','VoletTenduUnit' if pose=='tendu' else 'VoletReplieUnit']:
 o=inst(n)
 for v in o.data.vertices:
  x,z,y=v.co.x,-v.co.y,v.co.z;g=ground(x,z);v.co.z=g+(top-g)*y-base
 o.data.update()
o=inst('VoletLiaisonUnit')
for v in o.data.vertices:v.co.z+=ground(v.co.x,-v.co.y)-base
o.data.update()
for h in d['handles']:
 o=inst('VoletPoigneeUnit');o.location=(h['x'],0,h['y']-base)
verts=[(-R+j*step,R-i*step,y-base) for i,row in enumerate(rows) for j,y in enumerate(row)];faces=[(i*N+j,(i+1)*N+j,(i+1)*N+j+1,i*N+j+1) for i in range(N-1) for j in range(N-1)]
mesh=bpy.data.meshes.new('Terrain studio');mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('Terrain studio',mesh);bpy.context.collection.objects.link(o)
m=bpy.data.materials.new('Givre / schiste');m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.98
c=mesh.color_attributes.new(name='pigment',type='FLOAT_COLOR',domain='POINT')
for v in mesh.vertices:
 # Centre rock is (0,-1.9) in local glTF XZ. Pigments only, exactly same native height.
 r=math.hypot(v.co.x,-v.co.y+1.9);c.data[v.index].color=(.25,.34,.37,1) if r<=2.4 else (.63,.75,.75,1)
attr=m.node_tree.nodes.new('ShaderNodeVertexColor');attr.layer_name='pigment';m.node_tree.links.new(attr.outputs['Color'],bs.inputs['Base Color']);mesh.materials.append(m)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=24;s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=3
s.world.use_nodes=True;b=s.world.node_tree.nodes.get('Background');b.inputs['Color'].default_value=(.43,.53,.60,1);b.inputs['Strength'].default_value=.65
target=Vector((0,0,.15))
for pos,energy,size in [((-3,2,7),850,5),((3,-5,4),600,7)]:
 bpy.ops.object.light_add(type='AREA',location=pos);l=bpy.context.object;l.data.energy=energy;l.data.size=size;l.rotation_euler=(target-l.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=target+Vector((9, -12,10)));c=bpy.context.object;c.rotation_euler=(target-c.location).to_track_quat('-Z','Y').to_euler();c.data.type='ORTHO';c.data.ortho_scale=6.8;s.camera=c
s.render.resolution_x=740;s.render.resolution_y=520;s.render.resolution_percentage=100;s.view_settings.view_transform='AgX';s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=92;s.render.filepath=str(root/('studio-'+pose+'.jpg'));bpy.ops.render.render(write_still=True)
