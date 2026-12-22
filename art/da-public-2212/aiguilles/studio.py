"""Reopen delivered GLB, lever on real sampled terrain and distinct controls in studio."""
import bpy,math,json
from mathutils import Vector
from pathlib import Path
out=Path(__file__).parent
native=json.loads((out/'sites.json').read_text())
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(out/'GestesGoulet.glb'))
src={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
for o in src.values():o.hide_render=True
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.013));floor=bpy.context.object;m=bpy.data.materials.new('Studio terre');m.diffuse_color=(.42,.48,.33,1);floor.data.materials.append(m)
bpy.ops.object.camera_add(location=(4,-9,4.7));c=bpy.context.object;c.data.type='ORTHO';bpy.context.scene.camera=c
for loc,power,size in [((3,-5,9),2200,7),((-4,4,6),1800,7)]:
 bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.data.energy=power;l.data.shape='DISK';l.data.size=size;l.rotation_euler=(Vector((0,0,.7))-l.location).to_track_quat('-Z','Y').to_euler()
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=14;s.cycles.use_denoising=False;s.render.resolution_x=1000;s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=87;s.world.color=(.25,.25,.25)
def cam(loc,t,span,w=1000,h=720):
 c.location=loc;c.rotation_euler=(Vector(t)-c.location).to_track_quat('-Z','Y').to_euler();c.data.ortho_scale=span;s.render.resolution_x=w;s.render.resolution_y=h
def render(n):s.render.filepath=str(out/n);bpy.ops.render.render(write_still=True)
def place(name,loc,ang=0):
 o=src[name].copy();o.data=src[name].data;bpy.context.collection.objects.link(o);o.hide_render=False;o.location=loc;o.rotation_mode='XYZ';o.rotation_euler.y=ang;return o
objects=[]
# true lever mounted to hinge pivot: glTF Z rotation maps Blender -Y.
for x,angle in [(-1.6,0),(-.7,-math.pi)]:
 objects.append(place('AiguillesLevierSocle',(x,0,0)));objects.append(place('AiguillesLevierPoignee',(x,-.10,.72),angle))
objects.extend([place('AulnaieManivelle',(.25,0,0)),place('AulnaieBorne',(1.1,0,0)),place('VeillemerCordage',(1.95,0,0))])
cam((1,-7,4.6),(.2,0,.7),4.8,1000,620);render('gestes-studio.jpg')
for o in objects:bpy.data.objects.remove(o,do_unlink=True)
# Actual native ground 42,317,118, separate witnessed terrain patches normalized to center only
floor.hide_render=True
terrmat=bpy.data.materials.new('Roche locale');terrmat.diffuse_color=(.47,.45,.34,1)
for idx,site in enumerate(native['seeds'][:3]):
 offset=(idx-1)*1.95;p=site['visual'];h=site['ground'];v=[(x-p['x']+offset,-(z-p['z']),y-h) for row in site['terrain'] for x,y,z in row];f=[]
 for i in range(len(site['terrain'])-1):
  for j in range(len(site['terrain'][0])-1):
   k=i*17+j;f.append((k,k+1,k+18,k+17))
 me=bpy.data.meshes.new('Terrain témoin natif');me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new('Seed '+str(site['seed']),me);bpy.context.collection.objects.link(o);me.materials.append(terrmat)
 place('AiguillesLevierSocle',(offset,0,0));place('AiguillesLevierPoignee',(offset,-.10,.72),0)
cam((0,-7,5),(0,0,.5),6.2,1000,600);render('gestes-levier-sols.jpg')
