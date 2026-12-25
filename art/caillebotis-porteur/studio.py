"""Vraies captures studio Blender des GLB exportés. Camera à projection native sur deux résolutions.
Usage : blender -b -t 1 --python studio.py -- Ateliers.glb caillebotis-porteur.glb casier.glb dossier
Pas de HUD inventé, ni capture de jeu prétendue. Cote pixel issue du vrai camera projection Blender.
"""
import bpy,math,sys,json
from pathlib import Path
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
args=sys.argv[sys.argv.index('--')+1:];old,new,crate,D=map(lambda x:Path(x).resolve(),args[:4]);only45=len(args)==5 and args[4]=='--only-casier-45';bpy.ops.wm.read_factory_settings(use_empty=True)
def load(path,name):
 bpy.ops.object.select_all(action='DESELECT');bpy.ops.import_scene.gltf(filepath=str(path));objs=list(bpy.context.selected_objects);wanted=[o for o in objs if o.type=='MESH' and o.name==name];assert len(wanted)==1
 for o in objs:
  if o is not wanted[0]:bpy.data.objects.remove(o,do_unlink=True)
 return wanted[0]
a=load(old,'Caillebotis');b=load(new,'CaillebotisPorteur');c=load(crate,'RetreatCrate');d=c.copy();d.data=c.data; bpy.context.collection.objects.link(d)
# glTF importer may use quaternion rotation mode. Select Euler explicitly before yaw.
for obj in (a,b,c,d):obj.rotation_mode='XYZ'
for obj in (c,d):obj.hide_render=True;obj.hide_set(True)
# Equal sun lighting across both variants: no directional local-light advantage.
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.153));plane=bpy.context.object
mat=bpy.data.materials.new('Sol studio neutre');mat.use_nodes=True;bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(.24,.31,.20,1);bs.inputs['Roughness'].default_value=.97;plane.data.materials.append(mat)
bpy.ops.object.light_add(type='SUN',location=(-25,-37,35));sun=bpy.context.object;sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler();sun.data.energy=2.16;sun.data.angle=.11;sun.data.color=(1,.92,.79)
s=bpy.context.scene;s.world=bpy.data.worlds.new('Studio environnement');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs['Color'].default_value=(.39,.46,.39,1);s.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.54
bpy.ops.object.camera_add(location=(4,-7.8,5.8));cam=bpy.context.object;cam.data.type='ORTHO';cam.data.sensor_fit='HORIZONTAL';s.camera=cam
s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=10;s.cycles.use_denoising=False;s.render.threads_mode='FIXED';s.render.threads=1;s.render.resolution_percentage=100;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB';s.render.image_settings.compression=45;s.view_settings.view_transform='Standard'
results=[]
BANDS=[(-.71535,-.585),(-.52935,-.399),(-.34335,-.213),(-.15735,-.027),(.02865,.159),(.21465,.345),(.40065,.531),(.58665,.717)]
def orient(obj,target):obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def pose(sep,yaw=0,with_crates=False,ground=0):
 a.location=(-sep,0,0);b.location=(sep,0,0);a.rotation_euler.z=b.rotation_euler.z=yaw;plane.location.z=ground
 for o,deck in ((c,a),(d,b)):
  o.location=(deck.location.x,0,.1124);o.rotation_euler.z=yaw;o.hide_render=not with_crates;o.hide_set(not with_crates)
def render(name,w,h,location,target,width,yaw,with_crates,native=False):
 s.render.resolution_x=w;s.render.resolution_y=h;cam.location=location;orient(cam,target);cam.data.ortho_scale=width;bpy.context.view_layer.update();s.render.filepath=str(D/name)
 def point(world):
  q=world_to_camera_view(s,cam,world);return [round(q.x*w,3),round((1-q.y)*h,3)]
 def box(o):
  q=[point(o.matrix_world@v.co) for v in o.data.vertices];return [min(x for x,y in q),min(y for x,y in q),max(x for x,y in q),max(y for x,y in q)]
 def samples(o):return [[point(o.matrix_world@Vector((x,-(lo+hi)/2,.1124))) for x in [-.67,.67]] for lo,hi in BANDS]
 def middle(o):return [point(o.matrix_world@Vector((0,-(lo+hi)/2,.1124))) for lo,hi in BANDS]
 boxes=[box(o) for o in (a,b)];info={'file':name,'width':w,'height':h,'yaw_deg':math.degrees(yaw),'with_crates':with_crates,'native_camera_scale':native,'ortho_width_m':width,'boxes':boxes,'projected_width_px':[round(q[2]-q[0],3) for q in boxes],'key_points_base':samples(a),'key_points_porteur':samples(b),'center_points_base':middle(a),'center_points_porteur':middle(b)}
 print('PROJECTION',name,info['projected_width_px'],width,'m');results.append(info);bpy.ops.render.render(write_still=True)
if not only45:
 pose(1.48,ground=-.153);render('studio-comparatif.png',1120,640,(3.7,-8.5,6.1),(0,0,.0),5.65,0,False)
 render('studio-dessus.png',1000,570,(0,-.9,8.0),(0,0,.0),4.85,0,False)
def native(name,w,h,yaw=0,with_crates=False):
 aspect=w/h;vertical=max(20.7,min(28.7,23.9+(1-aspect)*7.4))*.84;horizontal=vertical*aspect
 pose(2.4,yaw,with_crates,ground=0)
 pitch=.785;target=(0,0,.39);location=(0,-math.cos(pitch)*62,.39+math.sin(pitch)*62)
 render(name,w,h,location,target,horizontal,yaw,with_crates,True)
if not only45:
 native('native-844x390.png',844,390)
 native('native-320x480.png',320,480)
else:
 results[:]=[r for r in json.loads((D/'studio-projection-initial.json').read_text()) if r['file']!='native-320x480-casiers-45.png']
native('native-320x480-casiers-45.png',320,480,math.pi/4,True)
assert results[-1]['projected_width_px'][0]>42 and results[-1]['projected_width_px'][1]>42, 'yaw doit être réellement appliqué'
(D/'studio-projection.json').write_text(json.dumps(results,indent=2)+'\n')
