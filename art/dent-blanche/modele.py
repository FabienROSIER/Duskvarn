"""Blender 4.3 original authoring after planche commit 17435035; only native unit envelopes."""
import bpy, math, random, sys
from mathutils import Vector
from pathlib import Path
ROOT=Path(__file__).resolve().parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for mat in list(bpy.data.materials):bpy.data.materials.remove(mat)
mat=bpy.data.materials.new('Dent / pigments originaux');mat.diffuse_color=(.34,.42,.44,1);mat.use_nodes=True
node=mat.node_tree.nodes.get('Principled BSDF');node.inputs['Roughness'].default_value=.91
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(ROOT/'textures/dent-atlas.jpg'));tex.image.pack()
mat.node_tree.links.new(tex.outputs['Color'],node.inputs['Base Color'])
rng=random.Random(231222)
# Atlas top-left origin in PNG. UV bottom-left uses V flipped.
Q={'stone':(0,0),'wood':(1,0),'snow':(0,1),'ochre':(1,1)}
def uv(obj,kind):
 mesh=obj.data;layer=mesh.uv_layers.new(name='UV Dent')
 qx,qy=Q[kind]
 # per-piece normalized local projected UV with padding; fixed original pigments
 for poly in mesh.polygons:
  n=poly.normal;drop=max(range(3),key=lambda k:abs(n[k]));ax=[i for i in range(3) if i!=drop]
  coords=[mesh.vertices[mesh.loops[index].vertex_index].co for index in poly.loop_indices]
  lo=[min(v[k] for v in coords) for k in ax];hi=[max(v[k] for v in coords) for k in ax]
  for index,v in zip(poly.loop_indices,coords):
   u=(v[ax[0]]-lo[0])/max(.0001,hi[0]-lo[0]);w=(v[ax[1]]-lo[1])/max(.0001,hi[1]-lo[1])
   layer.data[index].uv=((qx*256+5+u*246)/512,1-(qy*256+5+w*246)/512)
 obj.data.materials.append(mat)
 return obj
def raw(name,verts,faces,kind,bevel=0):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob)
 bpy.context.view_layer.objects.active=ob;ob.select_set(True)
 if bevel:
  b=ob.modifiers.new('Arêtes usées','BEVEL');b.width=bevel;b.segments=1
  bpy.ops.object.modifier_apply(modifier=b.name)
 # normals from actual topology, not a texture impostor
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 uv(ob,kind);ob.select_set(False);return ob
def box(name,x0,x1,y0,y1,z0,z1,kind,bevel=.006):
 return raw(name,[(x,y,z) for z in [z0,z1] for x,y in [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],kind,bevel)
def prism(name,profile,y0,y1,kind,bevel=0):
 n=len(profile);vs=[(x,y,z) for y in [y0,y1] for x,z in profile]
 faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 return raw(name,vs,faces,kind,bevel)
def join(name,parts):
 bpy.ops.object.select_all(action='DESELECT')
 for p in parts:p.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();ob=bpy.context.object;ob.name=name;ob.data.name=name;ob.select_set(False)
 # keep editable quad source, exporter triangulates; origin and all transforms identity
 return ob
# WallUnit native dimensionless X/Z +-0.5, Y 0..1. Bottom stone course at same footprint.
wall=[]
for row,z0 in enumerate([0,.15]):
 xs=[-.5,-.18,.14,.5] if row==0 else [-.5,-.30,.02,.33,.5]
 for i,(a,b) in enumerate(zip(xs,xs[1:])):
  wall.append(box('schiste-%d-%d'%(row,i),a+(0 if a==-.5 else .004),b-(0 if b==.5 else .004),-.5,.5,z0,z0+.145,'stone',.009))
# narrow backing keeps native opaque surface, no false open holes
wall.append(box('coeur-planche',-.5,.5,-.37,.37,.29,1,'wood',.004))
for i in range(5):
 z=.30+i*.14
 wall.append(box('planche-%d'%i,-.46,.46,-.48,.48,z,min(.995,z+.132),'wood',.006))
# dark endposts, caps and low seams within the existing envelope
for x in [-.465,.465]:
 wall.append(box('montant',x-.035,x+.035,-.5,.5,.285,1,'stone',.007))
wall.append(box('linteau',-.5,.5,-.5,.5,.954,1,'wood',.006))
W=join('DentWallUnit',wall)
# RoofUnit footprint exactly +/- .5, Y base 0; no extra overhang/collision.
roof=[prism('ossature profil', [(-.5,0),(.5,0),(.5,.095),(0,.34),(-.5,.095)],-.5,.5,'stone',.006)]
# Five snow/slate strips per incline. Surface ridge is snow, joints retain dark slate.
for sign in [-1,1]:
 for j in range(4):
  y0=-.5+j*.25+.005;y1=-.5+(j+1)*.25-.005
  a=0.008;b=.493
  # x mirrored along slope; top follows exact base profile, thin snow coat.
  poly=[(sign*a,.34-.49*a),(sign*b,.34-.49*b),(sign*b,.34-.49*b+.022),(sign*a,.34-.49*a+.028)]
  roof.append(prism('givre',poly,y0,y1,'snow',.003))
# Ridge cap, ends inside root footprint
roof.append(prism('faîtage givré',[(-.019,.334),(.019,.334),(.018,.367),(-.018,.367)],-.493,.493,'snow',.003))
R=join('DentRoofUnit',roof)
# Terrestrial marker: base .44m, sign no directional symbol, ochre contrast.
marker=[box('pied ardoise',-.22,.22,-.22,.22,0,.30,'stone',.025),
        box('mât gris',-.085,.085,-.085,.085,.28,2.10,'wood',.010)]
# outer diamond crown, bevel thickness, height 2.35m and no emission
center=2.01
marker.append(prism('losange pierre',[(-.32,center),(0,2.35),(.32,center),(0,1.67)],-.083,.083,'stone',.014))
for sign in [-1,1]:
 y0,y1=sorted((sign*.087,sign*.117))
 marker.append(prism('face ocre',[(-.248,center),(0,2.277),(.248,center),(0,1.743)],y0,y1,'ochre',.009))
 # two weathered wood ink-like narrow bands as true low-relief seams, no arrows
 for z0 in [1.944,2.045]:
  ylo,yhi=sorted((sign*.117,sign*.121))
  marker.append(box('ligne bois',-.16,.16,ylo,yhi,z0,z0+.018,'wood',.002))
M=join('DentCoastMarker',marker)
for o in [W,R,M]:
 o.location=(0,0,0);o.rotation_euler=(0,0,0);o.scale=(1,1,1)
 # vertex count and normals check later from GLB
 print(o.name,len(o.data.vertices),len(o.data.polygons))
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'DentBlanche.blend'),compress=True)
bpy.ops.object.select_all(action='DESELECT')
for o in [W,R,M]:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(ROOT/'dent-blanche.glb'),export_format='GLB',use_selection=True,export_yup=True,export_texcoords=True,export_normals=True,export_materials='EXPORT')
