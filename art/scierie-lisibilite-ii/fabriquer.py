"""Rework only the decorative edited collection; Python runs once inside Blender, never runtime."""
from pathlib import Path
import bpy,bmesh,sys,hashlib,math
from mathutils import Vector
D=Path(__file__).parent;R=D.parents[1];old=R/'art/renforts-revision/AteliersAmeliorations.blend'
assert hashlib.sha256(old.read_bytes()).hexdigest()=='ea79fc0f5ec2367245f36021a7a2c509587f0a35cfa1ea4abec4f947ceead3c6'
bpy.ops.wm.open_mainfile(filepath=str(old));col=bpy.data.collections['Sources editables - Scierie'];exp=bpy.data.collections['EXPORT'];col.hide_viewport=False;col.hide_render=False
base=bpy.data.objects['Base editable Scierie'];mat=base.data.materials[0]
assert len(col.objects)==19 and len(exp.objects)==4
for o in list(col.objects):
 if o!=base:bpy.data.objects.remove(o,do_unlink=True)
bpy.data.objects.remove(exp.objects['Scierie'],do_unlink=True)
parts=[]
def convex_profile(name,points,z0,z1,tile,bevel=.022):
 # Four explicit profile sections make cut corners on the broad boards.
 cx=sum(x for x,y in points)/len(points);cy=sum(y for x,y in points)/len(points)
 w=max(x for x,y in points)-min(x for x,y in points);h=max(y for x,y in points)-min(y for x,y in points)
 n=len(points);v=[]
 for z,inset in [(z0,True),(z0+bevel,False),(z1-bevel,False),(z1,True)]:
  for x,y in points:
   if inset:x=cx+(x-cx)*(1-2*bevel/w);y=cy+(y-cy)*(1-2*bevel/h)
   v.append((x,-z,y))
 f=[tuple(range(n-1,-1,-1))]+[(i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k) for i in range(3) for k in range(n)]+[tuple(range(3*n,4*n))]
 m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.update();bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free();m.update();m.materials.append(mat)
 uv=m.uv_layers.new(name='Atlas UV');xmin=min(x for x,y in points);ymin=min(y for x,y in points)
 for p in m.polygons:
  for li in p.loop_indices:
   q=m.vertices[m.loops[li].vertex_index].co;u=(q.x-xmin)/w;t=(q.z-ymin)/h
   if abs(p.normal.y)<.5:u=(-q.y-z0)/(z1-z0)
   uv.data[li].uv=((256*tile+8+240*min(1,max(0,u)))/1024,(1032+240*min(1,max(0,t)))/1280)
 o=bpy.data.objects.new(name,m);col.objects.link(o);parts.append(o)
def rect(x0,x1,y0,y1,c=.025):return [(x0+c,y0),(x1-c,y0),(x1,y0+c),(x1,y1-c),(x1-c,y1),(x0+c,y1),(x0,y1-c),(x0,y0+c)]
# The cheeks are opaque articulated side silhouettes, outside the central
# service opening (|x| >= .67) at stock height (in fact above it); the upper angled cheeks remain separated from the blade plane.
profile=[(.83,1.095),(1.00,1.095),(1.035,1.155),(1.035,2.035),(.985,2.095),(.43,2.095),(.43,2.04),(.49,1.72),(.67,1.46),(.76,1.20)]
for sign,side in [(-1,'gauche'),(1,'droite')]:
 for lo,hi,s in [(-.445,-.18,'arrière'),(.18,.445,'avant')]:convex_profile(f'Joue charpentée {side} {s}',[(sign*x,y) for x,y in profile],lo,hi,1)
 # A solid transverse crown unifies each pair without enclosing the central opening.
 cx=sign*.86;convex_profile(f'Traverse haute en profondeur {side}',rect(cx-.13,cx+.13,1.995,2.151),-.445,.445,0,.022)
# The new reinforcement fascia ends above the separate stock even at full scale.
for lo,hi,s in [(-.465,-.24,'arrière'),(.24,.465,'avant')]:
 convex_profile(f'Bandeau de rive {s}',rect(-.95,.95,.82,1.01),lo,hi,0,.018)
 convex_profile(f'Couronne haute {s}',rect(-1.04,1.04,1.945,2.16),lo,hi,0,.022)
# Join only copies; original source collection stays editable.
copies=[]
for x in [base]+parts:
 y=x.copy();y.data=x.data.copy();exp.objects.link(y);copies.append(y)
bpy.ops.object.select_all(action='DESELECT')
for y in copies:y.select_set(True)
bpy.context.view_layer.objects.active=copies[0];bpy.ops.object.join();o=bpy.context.object;o.name='Scierie';o['Planche prospective']=hashlib.sha256((D/'planche-prospective.svg').read_bytes()).hexdigest();o['Modele complet']='Substitution entière du bâti permanent seulement, joues et traverses; stock et lame indépendants.'
col.hide_viewport=True;col.hide_render=True
for m in list(bpy.data.meshes):
 if not m.users:bpy.data.meshes.remove(m)
bpy.ops.object.select_all(action='DESELECT')
for o in exp.objects:o.select_set(True)
assert len(exp.objects)==4 and len(col.objects)==11
assert len([i for i in bpy.data.images if i.packed_file])==1
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'AteliersScierieII.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(R/'src/assets/ateliers-ameliorations.glb'),use_selection=True,export_yup=True,export_extras=True)
