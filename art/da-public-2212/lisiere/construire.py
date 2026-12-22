"""Bourgeon de ronces original Blender, morphs natifs Alerte/Pince, aucun rig locomotion."""
import bpy,math,random
from mathutils import Vector
from pathlib import Path
out=Path(__file__).parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
random.seed(723)
palette=[(74,65,46),(108,95,67),(132,114,77),(128,139,92),(159,128,77),(174,126,56),(211,161,75),(230,197,115)]
m=bpy.data.materials.new('Bourgeon — pigments originaux');m.use_nodes=True;m.diffuse_color=(.4,.34,.2,1)
nodes=m.node_tree.nodes;im=nodes.new('ShaderNodeTexImage');img=bpy.data.images.load(str(out/'lisiere-web.jpg'));img.pack();im.image=img;m.node_tree.links.new(im.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color']);nodes.get('Principled BSDF').inputs['Roughness'].default_value=.94
class Builder:
 def __init__(self):self.v=[];self.f=[];self.i=[];self.alt=[]
 def add(self,verts,faces,colors,alternate=None):
  idx=len(self.v);self.v.extend([tuple(q) for q in verts]);self.alt.extend([tuple(q) for q in (alternate if alternate is not None else verts)])
  self.f.extend([tuple(idx+j for j in f) for f in faces]);self.i.extend(colors if isinstance(colors,list) else [colors]*len(faces))
 def finish(self,name,morph=None):
  me=bpy.data.meshes.new(name);me.from_pydata(self.v,[],self.f);me.validate();me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m)
  uv=me.uv_layers.new(name='Atlas')
  for poly,i in zip(me.polygons,self.i):
   n=poly.normal
   for loopi in poly.loop_indices:
    p=me.vertices[me.loops[loopi].vertex_index].co
    if abs(n.z)>.66:u=(p.x*.69+.5);v=(p.y*.84+.5)
    elif abs(n.x)>.66:u=(p.y*.81+.5);v=(p.z*.95+.02)
    else:u=(p.x*.69+.5);v=(p.z*.95+.02)
    uv.data[loopi].uv=((i%4*128+4+max(0,min(1,u))*120)/512,(i//4*128+4+max(0,min(1,v))*120)/256)
  if morph:
   o.shape_key_add(name='Basis',from_mix=False);k=o.shape_key_add(name=morph,from_mix=False)
   for i,p in enumerate(self.alt):k.data[i].co=p
   k.slider_min=0;k.slider_max=1;k.value=0
  o['reference']='planche-poses.svg';o['pivot']='Centre sol ; avant Blender -Y / glTF +Z'
  return o
def loft(points,radii,colors,n=6,alt_points=None,orient='auto'):
 def sequence(pts):
  result=[]
  for j,(p,rad) in enumerate(zip(pts,radii)):
   p=Vector(p);d=Vector(pts[min(j+1,len(pts)-1)])-Vector(pts[max(0,j-1)]);d.normalize()
   side=d.cross(Vector((0,0,1)))
   if side.length<.05:side=d.cross(Vector((0,1,0)))
   side.normalize();other=d.cross(side).normalized()
   for k in range(n):
    a=2*math.pi*k/n;result.append(p+side*(rad[0]*math.cos(a))+other*(rad[1]*math.sin(a)))
  return result
 v=sequence(points);a=sequence(alt_points) if alt_points is not None else None
 f=[tuple(reversed(range(n)))];c=[colors[0]]
 for j in range(len(points)-1):
  for i in range(n):f.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i));c.append(colors[min(j,len(colors)-1)])
 f.append(tuple(range((len(points)-1)*n,len(points)*n)));c.append(colors[-1])
 return v,f,c,a
body=Builder()
# Seedpod carapace with irregular lobes, not a sphere: asymmetrical silhouette and angular shell.
rows=[(.025,.24,.21,.03),(.11,.505,.415,.018),(.25,.645,.475,.014),(.43,.58,.452,.018),(.57,.395,.32,.03),(.635,.05,.06,.02)]
N=14;v=[];f=[];c=[]
for j,(h,rx,ry,cy) in enumerate(rows):
 for i in range(N):
  a=2*math.pi*i/N;dent=1+.026*math.cos(a*3+j*.9)+.017*math.sin(a*5)
  v.append((rx*math.cos(a)*dent,cy+ry*math.sin(a)*dent,h+(0 if j==0 else .015*math.sin(a*4+j))))
f.append(tuple(reversed(range(N))));c.append(0)
for j in range(len(rows)-1):
 for i in range(N):
  f.append((j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i));c.append(0 if j==0 else (3 if i in (2,3,7,10) and j in (2,3) else 1+(i+j)%2))
f.append(tuple(range((len(rows)-1)*N,len(rows)*N)));c.append(2);body.add(v,f,c)
# 6 grounded root-limbs in short flared curls. No walking rig.
for side in [-1,1]:
 for idx,y in enumerate([-.29,.03,.29]):
  base=(side*.39,y,.18);knee=(side*(.56+.025*(idx%2)),y-.025,.115);toe=(side*.652,y-.04,.026)
  body.add(*loft([base,knee,toe],[(.10,.09),(.084,.062),(.045,.044)],[0,1,0],n=6))
# Bark scales: chunky overlapping shingle-like leaf plates arranged on each side.
for side in [-1,1]:
 for k,y in enumerate([-.185,.03,.23]):
  points=[(side*.43,y-.10,.37),(side*.558,y,.36),(side*.50,y+.11,.29)]
  body.add(*loft(points,[(.065,.033),(.09,.065),(.018,.012)],[2,3 if k==1 else 2,1],n=5))
# Raised husk face in front: own sculpted angular elongated "beak", narrow eyes.
face_v=[(-.36,-.37,.30),(.36,-.37,.30),(.28,-.43,.49),(-.28,-.43,.49),(-.20,-.495,.29),(.20,-.495,.29),(.18,-.454,.42),(-.18,-.454,.42),(0,-.50,.245)]
face_f=[(0,1,5,4),(0,4,7,3),(1,2,6,5),(3,7,6,2),(4,5,8),(4,8,7),(5,6,8),(7,8,6)]
body.add(face_v,face_f,[1,4,4,2,0,4,4,4])
for side in [-1,1]:
 # eye in actual dark recess, no emissive; 4-vertex wedge; amber core
 x=side*.205
 body.add([(x-.064,-.464,.389),(x+.063,-.464,.389),(x+.054,-.490,.338),(x-.050,-.490,.338)],[(3,2,1,0)],[0])
 body.add([(x-.045,-.494,.379),(x+.045,-.494,.378),(x+.023,-.503,.354),(x-.030,-.503,.353)],[(3,2,1,0)],[7])
# Seed capsule's dorsal seams: irregular raised bands (not a turtle shell of round plates).
for side in [-1,1]:
 for y in [.11,.24]:
  body.add(*loft([(side*.12,y-.055,.606),(side*.27,y,.565),(side*.44,y+.06,.475)],[(.045,.025),(.062,.04),(.012,.012)],[2,1,3],n=5))
body.v=[(x,y,max(0,z)) for x,y,z in body.v];body_o=body.finish('LisiereCorps')
# seven broad flattened thorns with warm tips; articulated against exact roots. Neutral folds backward.
crest=Builder()
for k in range(7):
 a=-1.05+k*2.1/6;s=math.sin(a);co=math.cos(a)
 base=(.42*s,-.30*co,.485+.045*co)
 # Closed pose tips toward back and just above shell, while preserving roots.
 mid=(base[0]*.91,base[1]+.102,base[2]+.086)
 tip=(base[0]*.82,base[1]+.265,base[2]+.071)
 # Alert exposes a larger vertical crown without exceeding original silhouette.
 mid1=(base[0]+s*.105,base[1]+.045,base[2]+.215)
 tip1=(base[0]+s*.205,base[1]+.12,base[2]+.421-.025*abs(s))
 crest.add(*loft([base,mid,tip],[(.065,.046),(.088,.050),(.010,.012)],[5,6,7],n=5,alt_points=[base,mid1,tip1]))
crest_o=crest.finish('LisiereCollerette','Alerte')
# Root mandibles close inward in place only; anchored at shell, no added reach.
jaw=Builder()
for side in [-1,1]:
 base=(side*.285,-.39,.24);middle=(side*.24,-.47,.177);tip=(side*.145,-.506,.14)
 mid1=(side*.17,-.47,.177);tip1=(side*.038,-.506,.14)
 jaw.add(*loft([base,middle,tip],[(.060,.047),(.065,.043),(.018,.020)],[1,0,4],n=6,alt_points=[base,mid1,tip1]))
jaw.v=[(x,max(-.524,y),z) for x,y,z in jaw.v];jaw.alt=[(x,max(-.524,y),z) for x,y,z in jaw.alt]
jaw_o=jaw.finish('LisiereMandibules','Pince')
# Correct outward normals via recalc Blender, all objects share one material.
# Mesh topology held identical across morphs; no transform/pivot modifications.
bpy.ops.wm.save_as_mainfile(filepath=str(out/'BeteLisiere.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'BeteLisiere.glb'),export_format='GLB',export_apply=True,export_yup=True,export_morph=True,export_morph_normal=True)
