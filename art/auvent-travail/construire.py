"""Auvent haut: concept 1a3eef3feb6949df7da9cce924597e1ba9784b55, plan coté c7262dcb7d79b6ca213b4bcad8f51f6df2300991.
Deux meshes complets originaux Blender 4.3, aucune géométrie runtime.
"""
import bpy, bmesh, math, random
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
D=Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
# Atlas original bois de frêne et toile de pluie, fibres et pigments peints hors runtime.
W,H=512,192
im=bpy.data.images.new('Pigments originaux - auvent de chantier',width=W,height=H,alpha=False)
rnd=random.Random(241243);pix=[]
colors=[(.45,.28,.15),(.62,.41,.22),(.66,.52,.28),(.29,.38,.32),(.20,.39,.35),(.32,.47,.38),(.22,.31,.29),(.73,.63,.39)]
for y in range(H):
 for x in range(W):
  t=x//64;u=(x%64)/64;v=y/H;base=colors[t]
  grain=sin(u*67+sin(v*15)*2)+.45*sin(u*163+sin(v*6)*4)
  knots=sum(math.exp(-rr*rr*70)*cos(rr*115)*.085 for rr in (math.hypot((u-xk),2*(v-yk)) for xk,yk in [(.23,.32),(.72,.74),(.43,.12)]))
  weave=.6*sin(u*99)+.45*sin(v*189)+.4*sin(u*14+v*23)
  salt=max(0,sin(u*32+v*22)+cos(u*42-v*17)-1.25)*.05
  w=grain+knots if t<2 else weave if t in (2,4,5,7) else .6*sin(u*31+v*28)*cos(v*74)
  fade=-.035*max(0,(abs(u-.5)-.39)*10)
  shade=.031*w+salt+fade+rnd.uniform(-.018,.018)
  pix.extend([max(0,min(1,c+shade)) for c in base]+[1])
im.pixels.foreach_set(pix);im.filepath_raw=str(D/'auvent-pigments.png');im.file_format='PNG';im.save();im.pack()
mat=bpy.data.materials.new('Frene, toile goudronnee, chanvre, schiste');mat.use_nodes=True;bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.84
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=im;mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
FRAME=[];CLOTH=[]
def game(p):return Vector((p[0],-p[2],p[1]))
def mesh(name,V,F,T,group,uvkind='piece'):
 m=bpy.data.meshes.new(name);m.from_pydata(V,[],F);m.update()
 tiles={frozenset(f):t for f,t in zip(F,T)}
 bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free();m.update()
 uv=m.uv_layers.new(name='Atlas UV')
 for face in m.polygons:
  tile=tiles[frozenset(face.vertices)];pts=[m.vertices[k].co for k in face.vertices]
  axes=sorted(range(3),key=lambda i:max(v[i] for v in pts)-min(v[i] for v in pts),reverse=True)[:2]
  if uvkind=='roof':axes=[0,1]
  mins=[min(p[i] for p in pts) for i in axes];span=[max(1e-6,max(p[i] for p in pts)-mins[j]) for j,i in enumerate(axes)]
  for li,p in zip(face.loop_indices,pts):
   u=(p[axes[0]]-mins[0])/span[0];v=(p[axes[1]]-mins[1])/span[1]
   uv.data[li].uv=((tile+.06+.88*u)/8,.045+.91*v)
 m.materials.append(mat);o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);group.append(o);return o
def beam(name,p,q,w,h,tile=0,group=FRAME,cls='upper'):
 a,b=game(p),game(q);axis=(b-a).normalized();u=Vector((0,0,1)).cross(axis)
 if u.length<.001:u=Vector((1,0,0))
 else:u.normalize()
 v=axis.cross(u).normalized();w/=2;h/=2
 # 8 chamfered section points, carefully shaped ends, real closed timber
 section=[(-.8*w,-h),(.8*w,-h),(w,-.8*h),(w,.8*h),(.8*w,h),(-.8*w,h),(-w,.8*h),(-w,-.8*h)]
 V=[]
 simple=group is CLOTH or name.startswith('Ligature')
 if simple:section=[(-w,-h),(w,-h),(w,h),(-w,h)]
 rings=[(0,1),(1,1)] if simple else [(0,.97),(.035,1),(.965,1),(1,.96)]
 n=len(section)
 for t,s in rings:
  center=a.lerp(b,t);V.extend([tuple(center+u*x*s+v*y*s) for x,y in section])
 F=[tuple(range(n-1,-1,-1))]+[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(rings)-1) for i in range(n)]+[tuple(range((len(rings)-1)*n,len(rings)*n))]
 o=mesh(name,V,F,[tile]*len(F),group);o['type_enveloppe']=cls;return o
# Feet and four uprights. Every geometry below 2.60 strictly inside its post's .32 square.
for x in (-1.85,1.85):
 for z in (-1.60,1.60):
  beam('Poteau frene ancre',(x,-.28,z),(x,2.692,z),.235,.25,0,cls='post')
  # wide split-schist foot, horizontal footprint <=.32.
  beam('Socle schiste',(x,-.08,z),(x,.11,z),.30,.30,3,cls='post')
  # visible dark collar strips and woven lashings within physical foot envelope
  for y in (.14,2.45,2.51):
   beam('Ligature serre-poteau',(x,y,z),(x,y+.035,z),.266,.275,2,cls='post')
# Forward and rear lintels at bottom 2.60; no sill or low beam across entry.
for z in (-1.6,1.6):
 beam('Sabliere longitudinale',(-1.97,2.645,z),(1.97,2.645,z),.13,.09,1)
 # long diagonal visual gussets high from edge beam to upper purlin plane
 for sign in (-1,1):
  beam('Jambe haute de charpente',(sign*1.85,2.635,z),(sign*1.48,2.746,z*.66),.071,.065,0)
# Gable rafters along Z, pitched below cloth with clear underside.
for x in (-1.86,-.62,.62,1.86):
 for sign in (-1,1):
  beam('Chevron taille',(x,2.912,0),(x,2.632,sign*1.84),.078,.055,0)
# Continuous ridge and purlins, all above plane 2.60.
for z,y in [(0,2.93),(-.87,2.782),(.87,2.782)]:
 beam('Panne de toile',(-2.01,y,z),(2.01,y,z),.073,.049,1)
# Raised cloth shell. Four panels with true seams and slight droop only above designed clearance.
# Exact global X ±2.10 / Z ±1.90; lowest undersurface 2.65; ridge 2.95, top +.024.
X=[-2.10,-1.58,-1.05,-.52,0,.52,1.05,1.58,2.10]
Z=[0,.48,.95,1.43,1.90]
def underside(x,z):
 sag=.010*(sin(pi*(abs(x)%1.05)/1.05)**2)*(sin(pi*abs(z)/1.90)**2)
 return 2.95-.30*abs(z)/1.90-sag
for side in (-1,1):
 n=len(X)*len(Z);V=[tuple(game((x,underside(x,side*z)+th,side*z))) for th in (0,.024) for x in X for z in Z]
 F=[];T=[]
 for layer in (0,1):
  for i in range(len(X)-1):
   for j in range(len(Z)-1):
    a=layer*n+i*len(Z)+j;F.append((a,a+len(Z),a+len(Z)+1,a+1));T.append(4 if i%4 not in (0,3) else 5)
 for i in range(len(X)-1):
  for j in (0,len(Z)-1):
   a=i*len(Z)+j;b=(i+1)*len(Z)+j;F.append((a,b,n+b,n+a));T.append(7 if j==len(Z)-1 else 6)
 for i in (0,len(X)-1):
  for j in range(len(Z)-1):
   a=i*len(Z)+j;F.append((a,a+1,n+a+1,n+a));T.append(7)
 mesh('Pan toile - cote '+str(side),V,F,T,CLOTH,'roof')
# Real raised stitched seams laid atop cloth (not over the footprint edge).
for x in (-1.575,-.525,.525,1.575):
 for side in (-1,1):
  for za,zb in zip(Z,Z[1:]):
   a,b=side*max(.04,za),side*min(1.88,zb)
   beam('Couture double chanvre',(x,underside(x,a)+.024,a),(x,underside(x,b)+.024,b),.022,.012,7,CLOTH,'cloth')
# Edge hem sewn as thin strip just inside footprint, no geometry beyond ±1.9.
for side in (-1,1):
 for xa,xb in zip(X,X[1:]):
  beam('Ourlet rive toile',(xa*.994,2.675,side*1.882),(xb*.994,2.675,side*1.882),.030,.015,7,CLOTH,'cloth')
def export(name,parts):
 col=bpy.data.collections.new('Sources editables - '+name);bpy.context.scene.collection.children.link(col)
 exp=bpy.data.collections.get('EXPORT')
 if not exp:exp=bpy.data.collections.new('EXPORT');bpy.context.scene.collection.children.link(exp)
 copies=[]
 for o in parts:
  for old in list(o.users_collection):old.objects.unlink(o)
  col.objects.link(o)
  c=o.copy();c.data=o.data.copy();exp.objects.link(c);copies.append(c)
 bpy.ops.object.select_all(action='DESELECT')
 for c in copies:c.select_set(True)
 bpy.context.view_layer.objects.active=copies[0];bpy.ops.object.join()
 o=bpy.context.object;o.name=name;o['planche_commit']='1a3eef3feb6949df7da9cce924597e1ba9784b55';o['contrat_commit']='c7262dcb7d79b6ca213b4bcad8f51f6df2300991'
 o['repere']='Origin terrain, +Y haut, +Z devant, scierie socket local (0,-.45)'
 col.hide_render=True;col.hide_viewport=True
export('CanopyFrame',FRAME);export('CanopyCloth',CLOTH)
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.collections['EXPORT'].objects:o.select_set(True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'AuventTravail.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'auvent-travail.glb'),use_selection=True,export_yup=True,export_extras=True)
