"""Studio: réutilise les unités du .blend et place les appuis mesurés seed317, sans modifier la source."""
import bpy,json,math,sys
from pathlib import Path
from mathutils import Vector
D=Path(__file__).resolve().parent;G=json.load(open(D.parents[1]/'experiments/assises-pente/MESURES.json'))['deck']['geometry']; A=G[0]['assise']; X,Z,Y=A['x'],A['z'],A['top']; c,s=math.cos(A['a']),math.sin(A['a'])
proto={o.name:o for o in bpy.context.scene.objects};[setattr(o,'hide_render',True) for o in proto.values()]
mode=sys.argv[-1] if '--' in sys.argv else 'pair';gs=G if mode!='single' else G[:1]
def loc(p):
 dx,dz=p['x']-X,p['z']-Z;return Vector((dx*c-dz*s,-(dx*s+dz*c),p.get('y',Y)-Y))
def spawn(name,p,sy=1):
 o=proto[name].copy();o.data=proto[name].data;o.hide_render=False;bpy.context.collection.objects.link(o);o.location=p;o.scale.z=sy;return o
feet={};braces={};
for g in gs:
 a=g['assise'];o=spawn('TopUnit',loc(a));o.rotation_euler.z=-(a['a']-A['a']);
 for f in g['feet']+g.get('ramp',{}).get('feet',[]):feet[tuple(round(f[k],5) for k in ('x','z','y'))]=f
 for b in g['braces']:braces[tuple(sorted(tuple(round(p[k],5) for k in ('x','z','y')) for p in (b['from'],b['to'])))]=b
 if g.get('ramp'):
  r=g['ramp'];p=loc(r['inner']);q=loc(r['outer']);o=spawn('RampUnit',p);o.data=o.data.copy();dif=r['endY']-r['top'];
  for v in o.data.vertices:v.co.z+=(-v.co.y/1.2)*dif
  o.rotation_euler.z=math.atan2(q.x-p.x,-(q.y-p.y))
for f in feet.values():spawn('PostUnit',loc(f),f['length'])
for b in braces.values():
 p,q=loc(b['from']),loc(b['to']);o=spawn('BraceUnit',p,b['length']);o.rotation_mode='QUATERNION';o.rotation_quaternion=(q-p).normalized().to_track_quat('Z','Y')
# Studio-only mesh of real native height samples 7.5 cm, no terrain edit or collider.
h=json.load(open(D/'studio-ground.json'));nx,nz=h['nx'],h['nz'];points=h['points'];faces=[]
for j in range(nz-1):
 for i in range(nx-1):
  k=j*nx+i;faces.extend([(k,k+nx,k+1),(k+1,k+nx,k+nx+1)])
gm=bpy.data.meshes.new('StudioTerrainExactSamples');gm.from_pydata(points,[],faces);gm.update();go=bpy.data.objects.new('StudioTerrainOnly',gm);bpy.context.collection.objects.link(go);sm=bpy.data.materials.new('Studio Neige / roche');sm.diffuse_color=(.51,.60,.64,1);gm.materials.append(sm)

sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=32;sc.cycles.use_denoising=False;sc.render.threads_mode='FIXED';sc.render.threads=3;sc.render.resolution_percentage=100;sc.world.color=(.3,.3,.3);sc.view_settings.view_transform='AgX';sc.render.image_settings.file_format='PNG';
for pos,power,size in [((1,-4,7),1100,5),((-3,2,6),750,4),((5,4,3),400,3)]:
 bpy.ops.object.light_add(type='AREA',location=pos);o=bpy.context.object;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector((1,0,-.7))-o.location).to_track_quat('-Z','Y').to_euler()
sc.render.resolution_x=960 if mode!='native' else 320;sc.render.resolution_y=650 if mode!='native' else 480
center=Vector((.95 if len(gs)>1 else 0,-.18,-.9));bpy.ops.object.camera_add(location=center+Vector((-8,-8,11.31) if mode=='native' else (6,-8,6)));cam=bpy.context.object;cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=7.3 if mode=='pair' else (5.4 if mode=='single' else 22.148);sc.camera=cam
sc.render.film_transparent=False;sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.17,.23,.27,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.55
sc.render.filepath=str(D/f'studio-{mode}.png');bpy.ops.render.render(write_still=True)
print('units',len(gs),'posts',len(feet),'braces',len(braces),'ramps',sum(bool(g.get('ramp')) for g in gs))
