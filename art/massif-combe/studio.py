"""GLB réimporté, terrain natif échantillonné; paysages studio, non captures jeu/tactile."""
import bpy,math,json,sys,gzip
from pathlib import Path
from mathutils import Vector
D=Path(__file__).resolve().parent
def conv(p):return (p[0],-p[2],p[1])
def setup():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(D/'CombeAlpine.glb'))
 parts={o.name:o for o in bpy.context.selected_objects if o.type=='MESH'}
 for o in parts.values():o.hide_render=True
 return parts
def clone(source,p,heading=0):
 o=source.copy();o.data=source.data;o.hide_render=False;bpy.context.collection.objects.link(o);o.location=conv(p);o.rotation_euler.z=-heading;return o
def mesh(name,verts,faces):
 me=bpy.data.meshes.new(name);me.from_pydata([conv(v) for v in verts],[],faces);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);m=bpy.data.materials.new('Neige mate témoin');m.diffuse_color=(.66,.77,.77,1);o.data.materials.append(m)
def lightcamera(loc,target,scale,res,filename,samples=12):
 s=bpy.context.scene
 def orient(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
 bpy.ops.object.camera_add(location=conv(loc));cam=bpy.context.object;orient(cam,conv(target));cam.data.type='ORTHO';cam.data.ortho_scale=scale;s.camera=cam
 s.world=bpy.data.worlds.new('Ciel froid');s.world.color=(.38,.38,.38)
 for pos,power,size in [((0,8,7),1600,7),((-5,6,-5),1000,5),((6,7,1),700,4)]:
  bpy.ops.object.light_add(type='AREA',location=conv(pos));o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;orient(o,conv(target))
 s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=2
 s.render.resolution_x,s.render.resolution_y=res;s.render.resolution_percentage=100;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=86;s.render.filepath=str(D/filename);bpy.ops.render.render(write_still=True)
parts=setup()
for n,p in [('PinAlpin',(-3,0,0)),('PinRampant',(0,0,0)),('GisementAlpin',(2.4,0,0)),('FibreAlpine',(4,0,0)),('SoucheAlpine',(-2.2,0,2.1)),('GisementEpuise',(2,0,2.0))]:clone(parts[n],p,.35 if n=='PinRampant' else 0)
mesh('Studio', [(-10,-.01,-10),(10,-.01,-10),(10,-.01,10),(-10,-.01,10)],[(3,2,1,0)])
lightcamera((4,5,8),(.2,1.15,.55),10.4,(1250,730),'combe-studio.jpg')
for site in json.loads(gzip.decompress((D/'sites.json.gz').read_bytes()))[:2]:
 parts=setup();faces=[]
 for i in range(64):
  for j in range(64):
   k=i*65+j;faces.append((k,k+1,k+66,k+65))
 mesh('Terrain exact échantillonné',site['grid'],faces)
 for i,n in enumerate(site['nodes']):clone(parts[n['model']],(n['x'],n['y'],n['z']),.8 if i==1 else 0)
 lightcamera((8,11,13),(0,.7,1),13,(1050,760),f"combe-{site['seed']}-studio.jpg")
