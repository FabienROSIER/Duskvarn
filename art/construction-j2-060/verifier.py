"""J2 art-only test. Actual GLB triangle rays at every plank seam, socket surfaces and ramp profile."""
import bpy,json,struct,hashlib,math
from pathlib import Path
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
D=Path(__file__).parent
for f in ('ConstructionJ2_060.blend','construction-j2-060.glb','j2-pigments.png'):
 print(f,hashlib.sha256((D/f).read_bytes()).hexdigest())
raw=(D/'construction-j2-060.glb').read_bytes();l=struct.unpack_from('<I',raw,12)[0];j=json.loads(raw[20:20+l]);binary=raw[28+l:]
assert len(j['images'])==len(j['materials'])==1 and len(j['nodes'])==3
for n in j['nodes']:
 assert not any(k in n for k in ('translation','rotation','scale','matrix'))
 p=j['meshes'][n['mesh']]['primitives'];assert len(p)==1 and set(p[0]['attributes'])=={'POSITION','NORMAL','TEXCOORD_0'} and p[0]['material']==0
v=j['bufferViews'][j['images'][0]['bufferView']];assert binary[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]==(D/'j2-pigments.png').read_bytes()
print('3 meshes/3 primitives identité, 1 UV et matériau partagé, PNG original bit-identique.')
bpy.ops.wm.open_mainfile(filepath=str(D/'ConstructionJ2_060.blend'))
assert len([i for i in bpy.data.images if i.packed_file])==1
def g(p):return (p.x,p.z,-p.y)
def pts(o):return [g(o.matrix_world@v.co) for v in o.data.vertices]
# Source walk geometry: exact top plane and adjacent edge intervals, actual closed plank faces.
for name,count,slope,start,end in [('Palier150',8,0,-.75,.75),('Rampe150_072',10,.48,0,1.50)]:
 col=bpy.data.collections['Sources editables - '+name]
 walk=[o for o in col.objects if o['part_kind']=='walk'];assert len(walk)==count
 intervals=[]
 for o in walk:
  p=pts(o)
  top=max(y-slope*z for x,y,z in p)
  assert abs(top)<1e-6
  assert sum(abs(y-slope*z)<1e-6 for x,y,z in p)==4  # actual quadrilateral upper plane
  if slope:intervals.append((min(z for x,y,z in p),max(z for x,y,z in p)))
  else:intervals.append((min(x for x,y,z in p),max(x for x,y,z in p)))
 intervals.sort();assert abs(intervals[0][0]-start)<1e-6 and abs(intervals[-1][1]-end)<1e-6
 assert all(abs(a[1]-b[0])<1e-6 for a,b in zip(intervals,intervals[1:]))
 for o in col.objects:
  if o['part_kind']!='rail':continue
  for x,y,z in pts(o):
   if name=='Palier150':
    assert abs(x)>=.66-1e-6 or z>=.66-1e-6 or (z<=-.66+1e-6 and abs(x)>=.55-1e-6),(o.name,x,z)
    assert abs(x)<=.75+1e-6 and abs(z)<=.75+1e-6 and y<=.96+1e-6
   else:
    assert .51-1e-6<=abs(x)<=.55+1e-6 and -1e-6<=z<=1.5+1e-6 and y-slope*z<=.96+1e-6,(o.name,x,y,z)
 print(name, len(walk),'planches physiques contiguës et vrais rails strictement hors voies admises.')
# Actual exported meshes and ray tests.
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(D/'construction-j2-060.glb'));bpy.context.view_layer.update()
objects={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
assert set(objects)=={'Pilotis060','Palier150','Rampe150_072'}
def tree(o,m=Matrix.Identity(4)):
 o.data.calc_loop_triangles();vs=[m@o.matrix_world@v.co for v in o.data.vertices];fs=[tuple(t.vertices) for t in o.data.loop_triangles]
 return BVHTree.FromPolygons(vs,fs,all_triangles=True)
def ray(t,x,z,y,up=False):
 loc,normal,index,d=t.ray_cast(Vector((x,-z,y)),Vector((0,0,1 if up else -1)),3)
 assert loc is not None,(x,z,y,up)
 return loc.z
bounds={'Pilotis060':(-.11,.11,-.60,0,-.11,.11),'Palier150':(-.75,.75,-.18,.96,-.75,.75),'Rampe150_072':(-.55,.55,-.10,1.68,0,1.50)}
for name,o in objects.items():
 assert o.matrix_world.is_identity
 p=pts(o);actual=(min(x for x,y,z in p),max(x for x,y,z in p),min(y for x,y,z in p),max(y for x,y,z in p),min(z for x,y,z in p),max(z for x,y,z in p))
 print(name,len(o.data.loop_triangles),'triangles AABB',actual)
 assert max(abs(a-b) for a,b in zip(actual,bounds[name]))<1e-5
p=tree(objects['Pilotis060']);a=tree(objects['Palier150']);r=tree(objects['Rampe150_072'])
# Actual solid contact cap and bottom at center and support pad interior points.
for x in (-.07,0,.07):
 for z in (-.07,0,.07):
  assert abs(ray(p,x,z,.04))<1e-6
  assert abs(ray(p,x,z,-.65,True)+.60)<1e-6
for x in (-.56,.56):
 for z in (-.56,.56):
  for dx in (-.06,0,.06):
   for dz in (-.06,0,.06):
    assert abs(ray(a,x+dx,z+dz,-.23,True)+.18)<1e-6
print('Pilotis contact cap0 et bas−.60, 4 surfaces portantes du palier−.18 vérifiées par raycast.')
# Real upper faces including plank seams. Keep ray starts below vertical rail tops.
n=0
for i in range(61):
 x=-.64+i*1.28/60
 for k in range(61):
  z=-.64+k*1.28/60
  assert abs(ray(a,x,z,.02))<2e-6
  n+=1
for i in range(1,8):
 x=-.75+i*1.5/8
 for z in (-.61,-.35,0,.35,.61):
  assert abs(ray(a,x,z,.02))<2e-6;n+=1
for i in range(49):
 x=-.50+i/48
 for j in range(61):
  z=j*1.5/60
  assert abs(ray(r,x,z,.48*z+.02)-.48*z)<2e-6;n+=1
for j in range(1,10):
 z=j*.15
 for x in (-.49,-.22,0,.22,.49):
  assert abs(ray(r,x,z,.48*z+.02)-.48*z)<2e-6;n+=1
# Ramp structural edge limons are actual contiguous high plane, not an overlap.
for x in (-.549,-.530,-.511,.511,.530,.549):
 for z in (.10,.18,.34,.40,.60,.68,.84,.90,1.08,1.17,1.34,1.40):
  # Samples chosen between guard-rail upright/infill positions.
  assert abs(ray(r,x,z,.48*z+.02)-.48*z)<2e-6;n+=1
# Actual assembly at given kit anchors: four pads upper y.54, deck top .72, ramp at z−2.25.
# Check common border from both sides across full admissible aperture, and true profile.
deck=tree(objects['Palier150'],Matrix.Translation((0,0,.72)))
ramp=tree(objects['Rampe150_072'],Matrix.Translation((0,2.25,0)))
for x in (-.50,-.22,0,.22,.50):
 z=-.75
 assert abs(ray(deck,x,z,.74)-.72)<2e-6 and abs(ray(ramp,x,z,.74)-.72)<2e-6
 for dz in (.0001,.001,.015):
  assert abs(ray(deck,x,z+dz,.74)-.72)<2e-6
  assert abs(ray(ramp,x,z-dz,.74)-(.72-.48*dz))<2e-6
print(n,'rayons sur faces de marche et joints de planches : Y=0 et Y=.48Z exacts, raccord haut commun H=.72 sans marche ni jour.')
print('Art uniquement. Aucun test de déplacement, collisions natives, terrain ou sauvegarde en jeu.')
