"""Blender studio : vrai GLB quai dérivé et canot original sur terrain Cloches natif.
Ancien cube compare uniquement preuve historique, pas asset final."""
import bpy,math,json,gzip,sys
from pathlib import Path
from mathutils import Vector,Matrix
D=Path(__file__).resolve().parent
def conv(p):return Vector((p[0],-p[2],p[1]))
C=Matrix(((1,0,0),(0,0,-1),(0,1,0)))
sites=json.loads(gzip.decompress((D/'terrain.json.gz').read_bytes()))
proof=json.loads((D/'contacts.json').read_text())
def create(name,vs,fs,col):
 me=bpy.data.meshes.new(name);me.from_pydata([conv(v) for v in vs],[],fs);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);m=bpy.data.materials.new(name);m.diffuse_color=col;o.data.materials.append(m);return o
def pose(o,loc,angles):
 a,b,c=angles;M=Matrix.Rotation(a,3,'X')@Matrix.Rotation(b,3,'Y')@Matrix.Rotation(c,3,'Z')
 o.location=conv(loc);o.rotation_mode='QUATERNION';o.rotation_quaternion=(C@M@C.inverted()).to_quaternion()
 return M
side='--side-only' in sys.argv
for site in sites:
 if side and site['seed']!=42:continue
 for old in ([True,False] if site['seed']==42 and not side else [False]):
  bpy.ops.wm.read_factory_settings(use_empty=True)
  grid=site['grid'];faces=[]
  for i in range(72):
   for j in range(96):
    k=i*97+j;faces.append((k,k+1,k+98,k+97))
  create('Relief natif échantillons',grid,faces,(.64,.59,.42,1))
  create('Eau témoin à .024', [(-8,.024,-8),(8,.024,-8),(8,.024,12),(-8,.024,12)],[(3,2,1,0)],(.18,.42,.44,1))
  if old:
   # Exact previously shipped cube, only to demonstrate its geometric overlap.
   bpy.ops.mesh.primitive_cube_add(size=1,location=conv((0,.46,3.25)));o=bpy.context.object;o.scale=(1.9,6.5,.2);ma=bpy.data.materials.new('Ancien cube preuve — pas modèle final');ma.diffuse_color=(.45,.31,.16,1);o.data.materials.append(ma)
  else:
   bpy.ops.import_scene.gltf(filepath=str(D/'QuaiCloches.glb'))
  bpy.ops.import_scene.gltf(filepath=str(D.parent.parent.parent/'src/assets/canot.glb'));parts={o.name:o for o in bpy.context.selected_objects if o.type=='MESH'}
  t=proof['maxT'];y=.12+math.sin(t*1.13)*.045+math.sin(t*1.8)*.026
  root=bpy.data.objects.new('Canot amarré natif',None);bpy.context.collection.objects.link(root);pose(root,(0,y,0),(math.cos(t*1.35)*.017,math.pi,math.sin(t*1.25)*.038))
  for name in ['hull','port','starboard']:
   o=parts[name];o.parent=root
   if name=='hull':pose(o,(0,0,0),(0,0,0))
   else:
    side=-1 if name=='port' else 1;pose(o,(.66*side,.396,-.22),(0,.14*side,.04*side))
  s=bpy.context.scene
  def orient(o,p):o.rotation_euler=(conv(p)-o.location).to_track_quat('-Z','Y').to_euler()
  bpy.ops.object.camera_add(location=conv((7,4.7,1.8) if side else (5,8,2)));cam=bpy.context.object;orient(cam,(0,.6,2.4));cam.data.type='ORTHO';cam.data.ortho_scale=11;s.camera=cam
  s.world=bpy.data.worlds.new('Ciel studio');s.world.color=(.38,.38,.38)
  for pos,power,size in [((0,8,-3),1500,7),((-5,7,5),950,5),((6,7,4),750,4)]:
   bpy.ops.object.light_add(type='AREA',location=conv(pos));o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;orient(o,(0,.4,2.4))
  s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=2
  s.render.resolution_x=1120;s.render.resolution_y=820;s.render.resolution_percentage=100;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=86;s.render.filepath=str(D/f"quai-{site['seed']}-{'ancien' if old else 'blender'}{'-profil' if side else ''}.jpg")
  bpy.ops.render.render(write_still=True)
