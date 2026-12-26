"""Actual Blender studio on native terrain samples for the verified steep pose."""
import bpy,json,sys,math
from mathutils import Vector,Matrix
from pathlib import Path
df=Path(sys.argv[sys.argv.index('--')+1]);output=Path(sys.argv[sys.argv.index('--')+2])
d=json.loads(df.read_text());p=d['p'];base=d['base']
for o in bpy.data.objects:
    if o.type=='MESH':o.hide_render=True
bench=bpy.data.objects['Workbench'];bench.hide_render=False;bench.hide_set(False);bench.rotation_euler.z=p['a']
C=Matrix(((1,0,0),(0,0,-1),(0,1,0)))
def clone(name,f,z,basis=None):
    original=bpy.data.objects[name];o=original.copy();o.data=original.data;bpy.context.scene.collection.objects.link(o);o.hide_render=False;o.hide_set(False)
    o.location=(f['x']-p['x'],-(f['z']-p['z']),z-base)
    if basis:
      mat=Matrix((tuple(basis['right'][k] for k in ['x','y','z']),tuple(basis['up'][k] for k in ['x','y','z']),tuple(basis['forward'][k] for k in ['x','y','z']))).transposed()
      o.rotation_mode='QUATERNION';o.rotation_quaternion=(C@mat@C.transposed()).to_quaternion()
    else:o.rotation_euler.z=p['a']
for f in d['plan']['feet']:
    clone('Patin_056' if f['padHeight']==.056 else 'Patin_108',f,f['padY'],f)
    if f['lengthIndex'] is not None:clone('Assise_%02d'%f['lengthIndex'],f,f['moduleY'])
n=d['n'];faces=[(i*n+j,(i+1)*n+j,(i+1)*n+j+1,i*n+j+1) for i in range(n-1) for j in range(n-1)]
mesh=bpy.data.meshes.new('Terrain témoin natif');mesh.from_pydata(d['verts'],[],faces);mesh.update()
terrain=bpy.data.objects.new('Terrain témoin',mesh);bpy.context.scene.collection.objects.link(terrain);mat=bpy.data.materials.new('Sol témoin');mat.diffuse_color=(.25,.29,.17,1);terrain.data.materials.append(mat)
def point(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.camera_add(location=(3.5,-4.8,2.7));cam=bpy.context.object;point(cam,(0,0,.2));cam.data.type='ORTHO';cam.data.ortho_scale=3.8;bpy.context.scene.camera=cam
for pos,power,size in [((1,-3,6),1300,4),((-4,1,4),850,4)]:
    bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;point(o,(0,0,0))
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=32;sc.cycles.use_denoising=False;sc.render.resolution_x=720;sc.render.resolution_y=480;sc.render.resolution_percentage=100;sc.render.filepath=str(output);bpy.ops.render.render(write_still=True)
