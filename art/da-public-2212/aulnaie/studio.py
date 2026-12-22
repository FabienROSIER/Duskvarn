"""Reopen the delivered GLB, position original meshes in studio and native seed 42 raised claie."""
import bpy, json
from mathutils import Vector
from pathlib import Path
out=Path(__file__).parent
native=json.loads((out/'sites.json').read_text())
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=str(out/'OuvragesAulnaie.glb'))
src={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
for o in src.values():o.hide_render=True
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.013));floor=bpy.context.object;m=bpy.data.materials.new('Studio eau mate');m.diffuse_color=(.31,.45,.43,1);floor.data.materials.append(m)
bpy.ops.object.camera_add(location=(11,-18,18));cam=bpy.context.object;cam.data.type='ORTHO';bpy.context.scene.camera=cam
for loc,power,size in [((3,-8,15),2600,10),((-9,9,9),1800,9)]:
 bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.data.energy=power;l.data.shape='DISK';l.data.size=size;l.rotation_euler=(Vector((0,0,0))-l.location).to_track_quat('-Z','Y').to_euler()
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False;s.render.resolution_x=1000;s.render.resolution_y=720;s.render.resolution_percentage=100;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=87;s.world.color=(.3,.3,.3)
def camera(p,t,span,w=1000,h=720):
 cam.location=p;cam.rotation_euler=(Vector(t)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=span;s.render.resolution_x=w;s.render.resolution_y=h
def render(n):s.render.filepath=str(out/n);bpy.ops.render.render(write_still=True)
def place(name,loc,scale=(1,1,1),own=False):
 o=src[name].copy();o.data=src[name].data.copy() if own else src[name].data;bpy.context.collection.objects.link(o);o.hide_render=False;o.location=loc;o.scale=scale;return o
gallery=[place('DigueOseraie',(0,4,.17)),place('DigueMare',(0,.8,.17)),place('ClaieCouchee',(0,-2.1,.17)),place('PontonVeillemer',(0,-5,1.108))]
camera((8,-17,18),(0,-1,.1),23);render('aulnaie-ouvrages.jpg')
for o in gallery:bpy.data.objects.remove(o,do_unlink=True)
# Actual native seed 42: terrain strip heightfield from shoalWorldHeight, side rail interpolated.
floor.hide_render=True
site=native['sites'][0];v=[(x+6.9,-(z-36.4),y) for row in site['terrain'] for x,y,z in row];f=[]
for i in range(len(site['terrain'])-1):
 for j in range(4):v0=i*5+j;f.append((v0,v0+1,v0+6,v0+5))
me=bpy.data.meshes.new('Terrain témoin natif');me.from_pydata(v,[],f);me.update();terrain=bpy.data.objects.new('Terrain témoin natif 42',me);bpy.context.collection.objects.link(terrain);mat=bpy.data.materials.new('Limon');mat.diffuse_color=(.33,.40,.25,1);me.materials.append(mat)
raised=[]
for p in site['posts']:
 if p['visible']:raised.append(place('ClaieMontantUnit',(p['x']+6.9,0,p['y']),(1,1,p['top']-p['y'])))
for r in site['rails']:
 x0,x1=r['x0'],r['x1'];length=x1-x0;center=(x0+x1)/2+6.9
 raised.append(place('ClaieLisseHauteUnit',(center,0,r['top']),(length,1,1)))
 o=place('ClaieLisseBasseUnit',(center,0,0),(1,1,1),True)
 for v in o.data.vertices:
  u=v.co.x+.5;v.co.x*=length;v.co.z+=r['y0']+(r['y1']-r['y0'])*u
 o.data.update();raised.append(o)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,.023));water=bpy.context.object;water.data.materials.append(m)
camera((4,-14,8),(0,0,.8),18.6,1000,460);render('aulnaie-claie-natif42.jpg')
for o in raised+[terrain,water]:bpy.data.objects.remove(o,do_unlink=True)
# Contact in exact native positions: Oseraie deck and lowered claie overlap 0.05, heights separated.
floor.hide_render=False
d=place('DigueOseraie',(-6.5,-34,.956));c=place('ClaieCouchee',(-6.9,-36.4,.978));floor.location.z=.5
bpy.ops.object.light_add(type='AREA',location=(-6,-34,5));l=bpy.context.object;l.data.energy=450;l.data.size=4;l.rotation_euler=(Vector((-6,-35.375,.9))-l.location).to_track_quat('-Z','Y').to_euler()
camera((-6,-33,4),(-6,-35.375,.9),3.7,720,540);render('aulnaie-contact.jpg')
