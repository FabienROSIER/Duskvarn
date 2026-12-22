"""Studio de vraie géométrie GLB sur échantillons de terrain natifs; aucun jeu ni navigateur."""
import bpy,math,json,sys
from pathlib import Path
from mathutils import Vector,Matrix
D=Path(__file__).resolve().parent
src=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else D.parent.parent.parent/'duskvarn-recovered-assets/traineau/Traineau.glb'
def conv(p):return Vector((p[0],-p[2],p[1]))
C=Matrix(((1,0,0),(0,0,-1),(0,1,0)))
sites=json.loads((D/'sites.json').read_text())
for site in sites:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(src));sled=bpy.data.objects['Traineau']
 bpy.ops.import_scene.gltf(filepath=str(D/'FreinMassif.glb'));parts={name:bpy.data.objects[name] for name in ['SabotBois','SabotFer','FreinAttaches','FreinCordeUnit']}
 for o in [sled,*parts.values()]:o.hide_render=True
 def clone(o,x0):
  c=o.copy();c.data=o.data.copy();c.hide_render=False;bpy.context.collection.objects.link(c);return c
 B=Matrix((site['right'],site['up'],site['forward'])).transposed()
 def G(p,x0):
  v=B@Vector(p);v.y+=site['sledY'];v.x+=x0;return conv(v)
 def terrain(x0):
  g=site['grid'];verts=[conv((x+x0,y,z)) for x,y,z in g];faces=[]
  for i in range(24):
   for j in range(32):
    k=i*33+j;faces.append((k,k+1,k+34,k+33))
  me=bpy.data.meshes.new('Terrain témoin exact');me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new('Terrain échantillons natifs',me);bpy.context.collection.objects.link(o)
  ma=bpy.data.materials.new('Neige mate témoin');ma.diffuse_color=(.66,.77,.77,1);o.data.materials.append(ma)
 def bil(x,z):
  a,b,c,d=site['heights'];u=(x+.10)/.20;v=(z+.12)/.24
  return (1-v)*((1-u)*a+u*b)+v*((1-u)*c+u*d)
 for x0,deployed in [(-1.07,False),(1.07,True)]:
  terrain(x0)
  for source in [sled,parts['FreinAttaches']]:
   o=clone(source,x0);o.location=G((0,0,0),x0);o.rotation_mode='QUATERNION';o.rotation_quaternion=(C@B@C.inverted()).to_quaternion()
  pad=clone(parts['SabotBois' if site['method']=='bois' else 'SabotFer'],x0)
  if deployed:
   # Exact support heights; transform only Y of the authored Blender geometry.
   for v in pad.data.vertices:
    x,y,z=v.co.x,v.co.z,-v.co.y;v.co=conv((x+x0,y+bil(x,z),z-.72))
   def anchor(x):return conv((x+x0,.049+bil(x,0),-.72))
  else:
   Q=Matrix.Rotation(math.pi/2,3,'X')
   for v in pad.data.vertices:
    local=Vector((v.co.x,v.co.z,-v.co.y));q=Q@local+Vector((0,.145,-.521));v.co=G(q,x0)
   def anchor(x):return G(Q@Vector((x,.049,0))+Vector((0,.145,-.521)),x0)
  for x in [-.072,.072]:
   a=G((x,.302,-.418),x0);b=anchor(x);o=clone(parts['FreinCordeUnit'],x0);o.location=a;o.rotation_mode='QUATERNION';o.rotation_quaternion=Vector((0,0,1)).rotation_difference((b-a).normalized());o.scale.z=(b-a).length
 s=bpy.context.scene
 def orient(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
 bpy.ops.object.camera_add(location=(2.7,4.7,3.8));cam=bpy.context.object;orient(cam,(0,.15,.25));cam.data.type='ORTHO';cam.data.ortho_scale=4.5;s.camera=cam
 s.world=bpy.data.worlds.new('Neige studio');s.world.color=(.42,.42,.42)
 for pos,power,size in [((0,3,6),900,5),((-4,-3,4),700,4),((4,1,5),500,3)]:
  bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;orient(o,(0,0,.25))
 s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=2
 s.render.resolution_x=1180;s.render.resolution_y=740;s.render.resolution_percentage=100;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=86;s.render.filepath=str(D/f"frein-{site['seed']}-studio.jpg")
 bpy.ops.render.render(write_still=True)
