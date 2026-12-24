"""Actual author source / exported GLB triangle proof. No native game claims."""
import bpy,sys,json,struct,hashlib
from pathlib import Path
from collections import Counter
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
D=Path(__file__).parent
ORIG=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else D.parents[1]/'src/assets/construction-j2-060.glb'
assert hashlib.sha256(ORIG.read_bytes()).hexdigest()=='71e7c2aa4e3f9adf5f0b58c73dd220306f3434d6bac5fe0aa72e8e50566786d6'
def glb(p):
 raw=p.read_bytes();l=struct.unpack_from('<I',raw,12)[0]
 return json.loads(raw[20:20+l]),raw[28+l:]
GLB=D/'construction-j3-terrasse.glb'
if not GLB.exists():GLB=D.parents[1]/'src/assets/construction-j3-terrasse.glb'
j,b=glb(GLB);old,oldb=glb(ORIG)
names=['Palier150_RaccordArriere','Palier150_ExtensionAvant']
assert len(j['images'])==len(j['materials'])==1 and len(j['nodes'])==2
assert set(n['name'] for n in j['nodes'])==set(names)
for n in j['nodes']:
 assert not any(k in n for k in ('translation','rotation','scale','matrix'))
 p=j['meshes'][n['mesh']]['primitives'];assert len(p)==1 and set(p[0]['attributes'])=={'POSITION','NORMAL','TEXCOORD_0'} and p[0]['material']==0
 assert n['extras']['planche_commit']=='6ab178dbe545d7aa91ab86d0bc721e372eda5fbb'
def image(g,data):
 v=g['bufferViews'][g['images'][0]['bufferView']]
 return data[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
assert image(j,b)==image(old,oldb)
assert hashlib.sha256(image(j,b)).hexdigest()=='8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208'
def accessor(g,data,i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']]
 n={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];typ={5126:'f',5123:'H',5125:'I',5121:'B'}[a['componentType']]
 fmt='<'+typ*n;size=struct.calcsize(fmt);offset=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',size)
 return [struct.unpack_from(fmt,data,offset+k*stride) for k in range(a['count'])]
def triangles(g,data,name):
 node=next(n for n in g['nodes'] if n['name']==name);p=g['meshes'][node['mesh']]['primitives'][0];a=p['attributes']
 attrs=[accessor(g,data,a[key]) for key in ('POSITION','NORMAL','TEXCOORD_0')]
 idx=[x[0] for x in accessor(g,data,p['indices'])]
 verts=list(zip(*attrs))
 # The original authored faces retain identical position, normal, UV even if export order changes.
 return Counter(tuple(sorted(verts[i] for i in idx[k:k+3])) for k in range(0,len(idx),3))
base=triangles(old,oldb,'Palier150')
for name,expected in zip(names,(576,624)):
 tr=triangles(j,b,name)
 assert sum(tr.values())==expected
 assert not tr-base,(name,sum((tr-base).values()))
 print(name,expected,'triangles, positions/normales/UV bit-identiques sous-ensemble du vrai Palier150')
for f in ('ConstructionJ3_Terrasse.blend','construction-j3-terrasse.glb'):
 print(f,hashlib.sha256((GLB if f.endswith('.glb') else D/f).read_bytes()).hexdigest())
print('PNG original intégré bit-identique, 2 objets/2 primitives identité, 1 UV / matériau partagé.')
bpy.ops.wm.open_mainfile(filepath=str(D/'ConstructionJ3_Terrasse.blend'))
assert len([i for i in bpy.data.images if i.packed_file])==1
def g(p):return (p.x,p.z,-p.y)
def pts(o):return [g(o.matrix_world@v.co) for v in o.data.vertices]
for name,num in zip(names,(48,52)):
 col=bpy.data.collections['Sources editables - '+name];assert len(col.objects)==num
 walk=[o for o in col.objects if o['part_kind']=='walk'];assert len(walk)==8
 intervals=[]
 for o in walk:
  p=pts(o);assert abs(max(y for x,y,z in p))<1e-6 and sum(abs(y)<1e-6 for x,y,z in p)==4
  assert abs(min(z for x,y,z in p)+.75)<1e-6 and abs(max(z for x,y,z in p)-.75)<1e-6
  intervals.append((min(x for x,y,z in p),max(x for x,y,z in p)))
 intervals.sort();assert abs(intervals[0][0]+.75)<1e-6 and abs(intervals[-1][1]-.75)<1e-6
 assert all(abs(a[1]-b[0])<1e-6 for a,b in zip(intervals,intervals[1:]))
 for o in col.objects:
  if o['part_kind']!='rail':continue
  for x,y,z in pts(o):
   assert abs(x)>=.66-1e-6 or (name==names[0] and z<=-.66+1e-6 and abs(x)>=.55-1e-6) or (name==names[1] and z>=.66-1e-6),(name,o.name,x,y,z)
   assert abs(x)<=.75+1e-6 and abs(z)<=.75+1e-6 and y<=.96+1e-6
 print(name,len(walk),'lattes affleurantes,',num,'composants éditables. Rails et ouvertures conformes.')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(GLB));bpy.context.view_layer.update()
objects={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'};assert set(objects)==set(names)
def tree(o,m=Matrix.Identity(4)):
 o.data.calc_loop_triangles();vs=[m@o.matrix_world@v.co for v in o.data.vertices];fs=[tuple(t.vertices) for t in o.data.loop_triangles]
 return BVHTree.FromPolygons(vs,fs,all_triangles=True)
def ray(t,x,z,y,up=False):
 loc,normal,index,d=t.ray_cast(Vector((x,-z,y)),Vector((0,0,1 if up else -1)),3)
 assert loc is not None,(x,z,y,up)
 return loc.z
def beam(t,x,z,y,dx,dz,maxd):
 return t.ray_cast(Vector((x,-z,y)),Vector((dx,-dz,0)),maxd)[0]
for name,o in objects.items():
 assert o.matrix_world.is_identity
 p=pts(o);actual=(min(x for x,y,z in p),max(x for x,y,z in p),min(y for x,y,z in p),max(y for x,y,z in p),min(z for x,y,z in p),max(z for x,y,z in p))
 assert max(abs(a-b) for a,b in zip(actual,(-.75,.75,-.18,.96,-.75,.75)))<1e-5
 print(name,'AABB réelle',actual)
a=tree(objects[names[0]]);c=tree(objects[names[1]],Matrix.Translation((0,-1.5,0)))
# Union before contraction: actual authored meshes meet on the common plane only.
vs=[];faces=[]
for o,m in [(objects[names[0]],Matrix.Identity(4)),(objects[names[1]],Matrix.Translation((0,-1.5,0)))]:
 o.data.calc_loop_triangles();off=len(vs);vs.extend(m@o.matrix_world@v.co for v in o.data.vertices)
 faces.extend(tuple(off+i for i in t.vertices) for t in o.data.loop_triangles)
t=BVHTree.FromPolygons(vs,faces,all_triangles=True)
assert abs(max(z for x,y,z in pts(objects[names[0]]))-.75)<1e-6
assert abs(min(z for x,y,z in pts(objects[names[1]]))+1.5-.75)<1e-6
print('Assemblage sans recouvrement volumique : limite arrière .75, limite avant enfant .75. Les seules faces de contact internes sont les abouts verticaux.')
nwalk=nseam=nrail=nslot=nclear=0
# Ray test the whole walk surface combined, including continuous centre clearance.
for ix in range(67):
 x=-.65+ix*1.3/66
 for iz in range(151):
  z=-.65+iz*2.80/150
  assert abs(ray(t,x,z,.025))<2e-6
  nwalk+=1
# Exact seam, both authored meshes independent, tiny deltas and native center disk footprint.
for i in range(131):
 x=-.65+i*.01
 assert abs(ray(a,x,.75,.025))<2e-6 and abs(ray(c,x,.75,.025))<2e-6
 nseam+=2
 for dz in (.00001,.0001,.001,.005,.015,.05):
  assert abs(ray(t,x,.75-dz,.025))<2e-6 and abs(ray(t,x,.75+dz,.025))<2e-6
  nseam+=2
for center in (-.37,-.185,0,.185,.37):
 for i in range(73):
  import math
  angle=math.radians(i*5);x=center+.29*math.cos(angle);z=.75+.29*math.sin(angle)
  assert abs(ray(t,x,z,.025))<2e-6;nclear+=1
# No vertical rail, return stub or lip crosses the open seam corridor.
for x in (-.659,-.60,-.37,0,.37,.60,.659):
 for y in (.01,.06,.22,.38,.43,.65,.87,.915,.95):
  assert beam(t,x,.60,y,0,1,.30) is None and beam(t,x,.90,y,0,-1,.30) is None
  nclear+=2
# True side top/inner faces and closed far-end main rail, uninterrupted outer rail across junction.
for x in (-.705,.705):
 for i in range(301):
  z=-.75+i*.01
  assert abs(ray(t,x,z,1.02)-.96)<2e-6;nrail+=1
 for z in (-.65,-.25,0,.55,.74999,.75,.75001,.95,1.7,2.1):
  loc=beam(t,0,z,.92,1 if x>0 else -1,0,.90)
  assert loc is not None and abs(abs(loc.x)-.66)<2e-6
  nrail+=1
for i in range(131):
 x=-.65+i*.01
 assert abs(ray(t,x,2.205,1.02)-.96)<2e-6
 loc=beam(t,x,2.0,.92,0,1,.30);assert loc is not None and abs(-loc.y-2.16)<2e-6
 nrail+=2
# Parent original front stubs retained and true clear aperture.
for x in (-.60,.60):assert abs(ray(t,x,-.705,1.02)-.96)<2e-6;nrail+=1
for x in (-.549,-.22,0,.22,.549):assert beam(t,x,-.85,.92,0,1,.20) is None;nclear+=1
# Eight supports: true lower bearing surface at each child/parent socket.
for zc,tt in [(0,a),(1.5,c)]:
 for x in (-.56,.56):
  for z in (-.56,.56):
   for dx in (-.06,0,.06):
    for dz in (-.06,0,.06):
     assert abs(ray(tt,x+dx,zc+z+dz,-.23,True)+.18)<1e-6;nslot+=1
print('Auteurs :',nwalk,'rayons tablier,',nseam,'rayons raccord,',nclear,'rayons dégagement/absence rail,',nrail,'rayons garde-corps,',nslot,'rayons sockets.')
# Verify original unchanged pilotis and ramp at exact parent locations, including attachment seam.
bpy.ops.import_scene.gltf(filepath=str(ORIG));bpy.context.view_layer.update()
p=tree(bpy.data.objects['Pilotis060']);r=tree(bpy.data.objects['Rampe150_072'],Matrix.Translation((0,2.25,-.72)))
for x in (-.07,0,.07):
 for z in (-.07,0,.07):
  assert abs(ray(p,x,z,.04))<1e-6 and abs(ray(p,x,z,-.65,True)+.6)<1e-6
for x in (-.50,-.22,0,.22,.50):
 for dz in (.0001,.001,.015):
  assert abs(ray(a,x,-.75+dz,.02))<2e-6 and abs(ray(r,x,-.75-dz,.02)+.48*dz)<2e-6
print('Original Pilotis060 et Rampe150_072 vérifiés à leur datum J2, aucun nouvel asset ni changement de coordonnées.')
print('PASS rayons Blender: aucun claim de validation native, terrain, collision gameplay ou sauvegarde.')
