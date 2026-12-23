"""Studio: true scierie/casier/établi GLBs + addon; static witnessed stock states, no runtime animator."""
from pathlib import Path
import bpy,json,sys,math
from mathutils import Vector
D=Path(__file__).resolve().parent;seed_s,state,mode=sys.argv[sys.argv.index('--')+1:];seed=int(seed_s);shade=state=='sans-vent';R=json.load(open(D/('MESURES-DA.json' if shade else 'MESURES-COMPARATEUR-DA.json')))['cases'];M=next(r for r in R if r['seed']==seed and r['shade']==shade);a=M['saw'];X,Z,Y=a['x'],a['z'],a['y'];src=D.parents[1]/'src/assets'
for asset in ('scierie.glb','casier.glb','etabli.glb'):bpy.ops.import_scene.gltf(filepath=str(src/asset))
proto={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
for o in bpy.context.scene.objects:o.hide_render=True
req=['RotorUnit','HeadUnit','DriveFrameUnit','DriveShaftUnit','DrivePinionUnit','RackBoardUnit','Sawmill','Cutter','Workbench'];assert all(n in proto for n in req),proto.keys()
crateName=next(n for n in proto if n not in req and n!='Lumber');print('CRATE',crateName)
def spawn(name,p,yaw=0):
 src=proto[name];o=src.copy();o.data=src.data;o.hide_render=False;bpy.context.collection.objects.link(o);o.parent=None;o.location=p;o.rotation_mode='XYZ';o.rotation_euler=(0,0,yaw);o.scale=(1,1,1);return o
def loc(p):return Vector((p['x']-X,-(p['z']-Z),p['y']-Y))
yaw=math.pi/2 if mode=='yaw90' else a['a'];c,s=math.cos(yaw),math.sin(yaw)
def local(x,y,z):return Vector((x*c+z*s,-(-x*s+z*c),y))
spawn('Sawmill',(0,0,0),yaw);b=spawn('Cutter',local(0,1.55,0),yaw);spawn('HeadUnit',(0,0,2.55));rot=spawn('RotorUnit',(0,0,2.55));spawn('DriveFrameUnit',(0,0,0),yaw);shaft=spawn('DriveShaftUnit',local(0,1.85,-.30),yaw);pin=spawn('DrivePinionUnit',local(0,1.55,-.328),yaw)
# Static pose snapshots only: no energy-to-speed law claimed by this art source.
phase=.62 if state=='travail' else .12;rot.rotation_euler.y=phase;shaft.rotation_euler.z=yaw+phase;pin.rotation_euler.y=phase;b.rotation_euler.y=phase
count={'travail':3,'rack-plein':12,'sans-vent':0,'source-vide':0}[state]
for i in range(count):spawn('RackBoardUnit',local(0,.2911+.066*(i//2),-.115 if i%2==0 else .115),yaw)
spawn(crateName,loc(M['crate']),M['crate']['a']);spawn('Workbench',loc(M['bench']),M['bench']['a']);
h=json.load(open(f'/tmp/moulin-ground-{seed}-'+('ombre' if shade else 'vent')+'.json'));nx,nz=h['nx'],h['nz'];fs=[]
for j in range(nz-1):
 for i in range(nx-1):
  k=j*nx+i;fs.extend([(k,k+nx,k+1),(k+1,k+nx,k+nx+1)])
gm=bpy.data.meshes.new('StudioTerrainExactSamples');gm.from_pydata(h['points'],[],fs);gm.update();go=bpy.data.objects.new('TerrainStudioSeulement',gm);bpy.context.collection.objects.link(go);sm=bpy.data.materials.new('Studio roche Goulet');sm.diffuse_color=(.42,.49,.43,1);gm.materials.append(sm)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.render.threads_mode='FIXED';sc.render.threads=3;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX';sc.render.image_settings.file_format='PNG';sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.17,.23,.27,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.55
for pos,power,size in [((2,-4,7),1100,5),((-3,2,6),750,4),((5,4,3),400,3)]:
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,1))-o.location).to_track_quat('-Z','Y').to_euler()
center=Vector((0,0,1.2));bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';sc.camera=cam
if mode in ('native','native-oblique'):
 cam.location=center+Vector((8,8,11.31) if mode=='native-oblique' else (0,-10,10));cam.data.ortho_scale=22.148;sc.render.resolution_x=320;sc.render.resolution_y=480
elif mode=='site':
 cam.location=center+Vector((6,-8,8));cam.data.ortho_scale=9.6;sc.render.resolution_x=900;sc.render.resolution_y=650
elif mode=='rear':
 cam.location=center+Vector((5,7,5));cam.data.ortho_scale=4.8;sc.render.resolution_x=840;sc.render.resolution_y=640
else:
 cam.location=center+Vector((5,-8,6));cam.data.ortho_scale=4.5;sc.render.resolution_x=840;sc.render.resolution_y=640
cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler();sc.render.filepath=str(D/f'studio-{seed}-{state}-{mode}.png');bpy.ops.render.render(write_still=True);print('state',state,'rack',count,'yaw',yaw,'seed',seed)
