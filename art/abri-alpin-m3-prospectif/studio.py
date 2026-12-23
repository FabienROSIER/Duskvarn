"""Rejeu visuel sur deux relevés du relief reconstruit, pas un test de pose payée."""
from pathlib import Path
from mathutils import Vector
import bpy,json,os
D=Path(__file__).resolve().parent
SITE=json.loads((D/'sites-recovered.json').read_text())
def conv(p):return (p[0],-p[2],p[1])
def setup(data):
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 sc=bpy.context.scene
 bpy.ops.import_scene.gltf(filepath=str(D/'AbriAlpinM3.glb'))
 for name in ['MassifRoofCloth','MassifRoofFrame']:
  obj=sc.objects[name];obj.rotation_mode='XYZ';obj.rotation_euler=(0,0,data['a'])
 template=sc.objects['MassifRoofPostUnit']
 for i,p in enumerate(data['feet']):
  o=template.copy();o.name=f'Pied_réel_{i}';sc.collection.objects.link(o)
  o.location=conv(p);o.scale.z=-p[1];o.rotation_mode='XYZ';o.rotation_euler=(0,0,data['a'])
 bpy.data.objects.remove(template,do_unlink=True)
 bpy.context.view_layer.update();frame=sc.objects['MassifRoofFrame']
 for i,((x,z),p) in enumerate(zip([(-1.7,-1.24),(1.7,-1.24),(-1.7,1.24),(1.7,1.24)],data['feet'])):
  foot=sc.objects[f'Pied_réel_{i}'];base=Vector(conv(p));top=Vector((base.x,base.y,0))
  assert ((frame.matrix_world@Vector((x,-z,0)))-top).length<2e-6,'frame rotation'
  assert ((foot.matrix_world@Vector((0,0,0)))-base).length<2e-6,'foot base'
  assert ((foot.matrix_world@Vector((0,0,1)))-top).length<2e-6,'foot top'
 print('STUDIO_TRANSFORMS',data['seed'],data['a'],'4/4')
 g=data['grid'];N=41;faces=[]
 for i in range(N-1):
  for j in range(N-1):
   a=i*N+j;b=(i+1)*N+j;c=(i+1)*N+j+1;d=i*N+j+1;faces.append((a,d,c,b))
 mesh=bpy.data.meshes.new('Terrain_reconstruit');mesh.from_pydata([conv(v) for v in g],[],faces);mesh.update()
 terrain=bpy.data.objects.new('Terrain_reconstruit',mesh);sc.collection.objects.link(terrain)
 mat=bpy.data.materials.new('Neige bleutée');mat.diffuse_color=(.51,.64,.65,1);mat.use_nodes=True
 p=mat.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(.51,.64,.65,1);p.inputs['Roughness'].default_value=.94
 mesh.materials.append(mat)
 for poly in mesh.polygons:poly.use_smooth=True
 sc.world=bpy.data.worlds.new('Ciel froid');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.28,.34,.39,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.7
 for loc,energy,sz,col in [
 ((-4,-6,6),1250,6,(1,.91,.80)),((3,4,5),850,6,(.75,.87,1))]:
  d=bpy.data.lights.new('Area','AREA');d.energy=energy;d.shape='DISK';d.size=sz;d.color=col
  a=bpy.data.objects.new('Area',d);sc.collection.objects.link(a);a.location=loc;a.rotation_euler=(Vector((0,0,-1))-a.location).to_track_quat('-Z','Y').to_euler()
 cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
 cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=16;sc.cycles.use_denoising=False;sc.render.resolution_percentage=100
 sc.view_settings.view_transform='AgX';sc.render.threads_mode='FIXED';sc.render.threads=2
 return sc,cam,ob
for data in SITE:
 sc,cam,ob=setup(data);prefix=f"{data['seed']}-{data['side']}"
 for name,w,h,loc,zoom in [('apercu',560,480,(6,-7,4.4),7.4),('entree',560,420,(5,-6,-.3),6.5)]:
  sc.render.resolution_x=w;sc.render.resolution_y=h
  ob.location=loc;ob.rotation_euler=(Vector((0,0,-1.15))-ob.location).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=zoom
  sc.render.filepath=str(D/(prefix+'-'+name+'.png'));bpy.ops.render.render(write_still=True)
