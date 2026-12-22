"""Studio Blender à partir des 3 vrais GLB, deux profils et deux états. Terrain échantillonné natif seulement."""
from pathlib import Path
import bpy,json,sys,math
from mathutils import Vector
D=Path(__file__).resolve().parent;args=sys.argv[sys.argv.index('--')+1:];seed=int(args[0]);state=args[1];mode=args[2];G=next(r['geometry'] for r in json.load(open(D.parents[1]/'experiments/massif-ancien-chantier/MESURES.json'))['records'] if r['seed']==seed);a=G['full']['assise'];X,Z,Y=a['x'],a['z'],a['top'];src=D.parents[1]/'src/assets'
# Existing source .blend has old and repair objects. Other meshes imported unchanged.
for asset in ('assises-massif.glb','etabli.glb'):bpy.ops.import_scene.gltf(filepath=str(src/asset))
proto={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
for o in bpy.context.scene.objects:o.hide_render=True
req=['OldPanelUnit','RepairPanelUnit','PostUnit','BraceUnit','RampUnit','Workbench'];assert all(n in proto for n in req),proto.keys()
def loc(p):return Vector((p['x']-X,-(p['z']-Z),p.get('y',Y)-Y))
def spawn(name,p,sy=1):
 src=proto[name];o=src.copy();o.data=src.data;o.hide_render=False;bpy.context.collection.objects.link(o);o.parent=None;o.location=p;o.rotation_mode='XYZ';o.rotation_euler=(0,0,0);o.scale=(1,1,sy);return o
for p in G['retainedPlanks']:spawn('OldPanelUnit',loc(p))
if state=='repare':
 for p in G['missingPlanks']:spawn('RepairPanelUnit',loc(p))
full=G['full'];r=full['ramp'];feet=full['feet']+r['feet'];
for p in feet:spawn('PostUnit',loc(p),p['length'])
for b in full['braces']:
 p,q=loc(b['from']),loc(b['to']);o=spawn('BraceUnit',p,b['length']);o.rotation_mode='QUATERNION';o.rotation_quaternion=(q-p).normalized().to_track_quat('Z','Y')
p,q=loc(r['inner']),loc(r['outer']);o=spawn('RampUnit',p);o.data=o.data.copy();dif=r['endY']-r['top'];
for v in o.data.vertices:v.co.z+=(-v.co.y/1.2)*dif
o.rotation_euler.z=math.atan2(q.x-p.x,-(q.y-p.y))
# actual workbench envelope normalized only in this instance to historic 2.03x.83 body, with base,min Z=0.
w=spawn('Workbench',loc(G['bench']));w.data=w.data.copy();verts=[v.co.copy() for v in w.data.vertices];low=Vector(tuple(min(v[i] for v in verts) for i in range(3)));high=Vector(tuple(max(v[i] for v in verts) for i in range(3)));cx=(low.x+high.x)/2;cy=(low.y+high.y)/2;sx=2.03/(high.x-low.x);sy=.83/(high.y-low.y)
for v in w.data.vertices:v.co.x=(v.co.x-cx)*sx;v.co.y=(v.co.y-cy)*sy;v.co.z-=low.z
assert abs(min(v.co.z for v in w.data.vertices))<1e-6
print('BENCH_NATIVE',tuple(low),tuple(high),'scaleXY',sx,sy)
h=json.load(open(f'/tmp/chantier-ground-{seed}.json'));nx,nz=h['nx'],h['nz'];fs=[]
for j in range(nz-1):
 for i in range(nx-1):
  k=j*nx+i;fs.extend([(k,k+nx,k+1),(k+1,k+nx,k+nx+1)])
gm=bpy.data.meshes.new('TerrainStudioExactSamples');gm.from_pydata(h['points'],[],fs);gm.update();go=bpy.data.objects.new('TerrainStudioSeulement',gm);bpy.context.collection.objects.link(go);sm=bpy.data.materials.new('Studio neige/roche');sm.diffuse_color=(.42,.51,.53,1);gm.materials.append(sm)
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=24;sc.cycles.use_denoising=False;sc.render.threads_mode='FIXED';sc.render.threads=3;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX';sc.render.image_settings.file_format='PNG';sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.17,.23,.27,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.55
for pos,power,size in [((2,-4,7),1000,5),((-3,2,6),750,4),((5,4,3),400,3)]:
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((0,0,.2))-o.location).to_track_quat('-Z','Y').to_euler()
center=Vector((0,.3,.2));bpy.ops.object.camera_add();cam=bpy.context.object
if mode.startswith('los'):
 cam.location=Vector(h['observers'][int(mode[-1])]);target=Vector((0,0,.65));cam.data.type='PERSP';cam.data.lens=38;sc.render.resolution_x=640;sc.render.resolution_y=480
elif mode in ('native','native-oblique'):
 cam.location=center+Vector((8,8,11.31) if mode=='native-oblique' else (0,-10,10));target=center;cam.data.type='ORTHO';cam.data.ortho_scale=22.148;sc.render.resolution_x=320;sc.render.resolution_y=480
else:
 cam.location=center+Vector((5,7,5));target=center;cam.data.type='ORTHO';cam.data.ortho_scale=5.5;sc.render.resolution_x=840;sc.render.resolution_y=640
cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();sc.camera=cam;sc.render.filepath=str(D/f'studio-{seed}-{state}-{mode}.png');bpy.ops.render.render(write_still=True)
print('units',state,'posts',len(feet),'brace',len(full['braces']),'panels',2+(3 if state=='repare' else 0))
