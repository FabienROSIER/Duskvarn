"""Planche prospective 86c8fdb8be553bf5bacd8a93e7f68b1d19fbd807.
Four permanent complete upgrade meshes derived from actual editable Blender sources.
Separate crops, Cutter, Lumber, doors are deliberately outside the pack.
"""
import bpy,bmesh,math,random
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
D=Path(__file__).parent;R=D.parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
spec=[
 ('Mur','art/da-public-2212/construction/ConstructionBois.blend','WallII'),
 ('Etabli','art/da-public-2212/ateliers/Ateliers.blend','WorkbenchII'),
 ('Scierie','art/scierie/Scierie.blend','Sawmill'),
 ('Jardin','art/potager/Potager.blend','Bed')]
W,H=1024,1280;atlas=bpy.data.images.new('Ateliers - pigments et quatre bases authentiques',width=W,height=H,alpha=False)
from array import array
data=array('f',[0])*(W*H*4)
bases={}
for k,(name,path,original) in enumerate(spec):
 with bpy.data.libraries.load(str(R/path),link=False) as (src,dst):
  dst.objects=[original]
 o=dst.objects[0];bpy.context.collection.objects.link(o);o.name='Base editable '+name
 assert o.matrix_world.is_identity
 m=o.data;im=next(n.image for n in m.materials[0].node_tree.nodes if n.type=='TEX_IMAGE')
 im=im.copy();im.scale(512,512)
 pix=array('f',[0])*(512*512*4);im.pixels.foreach_get(pix)
 x0=k%2*512;y0=k//2*512
 for y in range(512):
  off=((y+y0)*W+x0)*4;data[off:off+512*4]=pix[y*512*4:(y+1)*512*4]
 uv=m.uv_layers.active;uv.name='Atlas UV'
 for li in uv.data:
  q=li.uv.copy();li.uv=((x0+2+508*q.x)/W,(y0+2+508*q.y)/H)
 bases[name]=o
 bpy.data.images.remove(im)
# New independent pigment strip: light split timber, dark reclaimed board, rope and shale.
rnd=random.Random(241230);colors=[(.64,.42,.21),(.28,.39,.33),(.76,.60,.34),(.39,.46,.41)]
for y in range(1024,1280):
 v=(y-1024)/256
 for x in range(W):
  j=x//256;u=(x%256)/256;base=colors[j]
  grain=sin(u*151+sin(v*11)*2)+.55*sin(u*283+sin(v*4)*3)
  knot=sum(math.exp(-rr*rr*120)*cos(rr*125)*.09 for rr in (math.hypot(u-xk,(v-yk)*2) for xk,yk in [(.22,.38),(.71,.81),(.51,.13)]))
  twist=sin(v*160+u*50)*.5+sin(u*95)
  mottle=sin(u*61+v*67)*sin(v*131-u*19)
  wave=grain if j<2 else twist if j==2 else mottle
  salt=max(0,sin(u*33+v*18)+cos(v*29-u*58)-1.4)*.06
  shade=.035*wave+(.6*knot if j<2 else 0)+salt+rnd.uniform(-.015,.015)
  off=(y*W+x)*4
  data[off:off+4]=array('f',[max(0,min(1,k+shade)) for k in base]+[1])
atlas.pixels.foreach_set(data);atlas.filepath_raw=str(D/'ateliers-pigments.png');atlas.file_format='PNG';atlas.save()
# JPEG diffusion keeps atlas size modest; PNG original remains source.
atlas.file_format='JPEG';atlas.filepath_raw=str(D/'ateliers-web.jpg');atlas.save()
im=bpy.data.images.load(str(D/'ateliers-web.jpg'));im.pack()
mat=bpy.data.materials.new('Ateliers complets - bois, corde et pigments originaux');mat.use_nodes=True
p=mat.node_tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.86
node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.image=im;mat.node_tree.links.new(node.outputs['Color'],p.inputs['Base Color'])
parts=[]
def conv(x):return Vector((x[0],-x[2],x[1]))
def bar(name,p,q,w,d,tile=0,rope=False):
 # Model a real hand-cut chamfered octagonal billet from two explicit sections.
 a=conv(p);b=conv(q);axis=(b-a).normalized()
 depth=Vector((0,1,0));u=depth.cross(axis).normalized();v=axis.cross(u).normalized()
 if u.length<.1:u=Vector((1,0,0));v=axis.cross(u).normalized()
 w/=2;d/=2
 sec=[(-.78*w,-d),(.78*w,-d),(w,-.72*d),(w,.72*d),(.78*w,d),(-.78*w,d),(-w,.72*d),(-w,-.72*d)]
 verts=[]
 for end,scale in [(a,.93),(a.lerp(b,.055),1),(a.lerp(b,.945),1),(b,.96)]:
  verts.extend([tuple(end+u*x*scale+v*y*scale) for x,y in sec])
 F=[tuple(range(7,-1,-1))]+[(k*8+i,k*8+(i+1)%8,(k+1)*8+(i+1)%8,(k+1)*8+i) for k in range(3) for i in range(8)]+[tuple(range(24,32))]
 m=bpy.data.meshes.new(name);m.from_pydata(verts,[],F);m.update()
 bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free();m.update()
 uv=m.uv_layers.new(name='Atlas UV')
 for face in m.polygons:
  for li in face.loop_indices:
   co=m.vertices[m.loops[li].vertex_index].co-a
   s=co.dot(axis)/(b-a).length;tu=.5+.4*((co.dot(u)/w) if abs(face.normal.dot(u))<.8 else (co.dot(v)/d))
   uv.data[li].uv=((256*tile+8+240*min(1,max(0,tu)))/W,(1032+240*min(1,max(0,s)))/H)
 m.materials.append(mat);o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);parts.append(o)
def finish(name):
 base=bases[name];base.data.materials.clear();base.data.materials.append(mat)
 for ca in list(base.data.color_attributes):base.data.color_attributes.remove(ca)
 for p in base.data.polygons:p.material_index=0
 items=[base]+parts[:]
 col=bpy.data.collections.new('Sources editables - '+name);bpy.context.scene.collection.children.link(col)
 exp=bpy.data.collections.get('EXPORT')
 if not exp:exp=bpy.data.collections.new('EXPORT');bpy.context.scene.collection.children.link(exp)
 for o in items:
  for c in list(o.users_collection):c.objects.unlink(o)
  col.objects.link(o)
 copies=[]
 for o in items:
  c=o.copy();c.data=o.data.copy();exp.objects.link(c);copies.append(c)
 bpy.ops.object.select_all(action='DESELECT')
 for c in copies:c.select_set(True)
 bpy.context.view_layer.objects.active=copies[0];bpy.ops.object.join();o=bpy.context.object;o.name=name
 o['Planche prospective']='86c8fdb8be553bf5bacd8a93e7f68b1d19fbd807'
 o['Modele complet']='Substitution uniquement du bati permanent; accessoires independants conserves'
 col.hide_render=True;col.hide_viewport=True;parts.clear()
# Mur: bright half-lapped opposing braces on both faces, within historical collision envelope.
for sign,z1,z2,zr in [(1,.17,.225,.253),(-1,-.10,-.158,-.185)]:
 bar('Planche diagonale claire',(-1.14,.36,z1),(1.14,2.02,z1),.18,.065,0)
 bar('Planche diagonale claire',(1.14,.36,z2),(-1.14,2.02,z2),.18,.064,0)
 for dy in (-.06,.02,.1):
  bar('Ligature centrale',(-.12,1.19+dy,zr),(.12,1.35+dy,zr),.033,.020,2)
  bar('Ligature centrale',(.12,1.19+dy,zr),(-.12,1.35+dy,zr),.033,.020,2)
finish('Mur')
# Etabli: rear rack above tabletop. Base WorkbenchII retains stone and original table.
for x in (-.94,.94):
 bar('Montant arriere du ratelier',(x,.65,-.42),(x,1.56,-.42),.095,.10,1)
 for y in (1.41,1.47):bar('Ligature de montant',(x-.065,y,-.365),(x+.065,y+.025,-.365),.025,.025,2)
bar('Ratelier haut',(-.99,1.52,-.42),(.99,1.52,-.42),.15,.095,0)
bar('Traverse de suspension',(-.93,1.20,-.41),(.93,1.20,-.41),.09,.075,1)
for x,len_ in [(-.59,.23),(-.25,.17),(.13,.25),(.56,.20)]:
 bar('Outil suspendu - manche',(x,1.45,-.35),(x,1.45-len_,-.35),.055,.055,2)
 bar('Outil suspendu - pierre',(x-.09,1.44-len_,-.31),(x+.07,1.44-len_,-.31),.10,.075,3)
finish('Etabli')
# Scierie: frame cheeks & upper beam, not a roof; moving cutter/stack remain separate.
for z in (-.35,.35):
 bar('Bandeau charpentier',(-1.04,2.075,z),(1.04,2.075,z),.174,.19,0)
 for sign in (-1,1):
  bar('Joue inclinee',(sign*.985,1.93,z),(sign*.60,1.55,z),.156,.12,0)
  bar('Renfort de montant',(sign*.96,.82,z),(sign*.96,1.99,z),.105,.12,1)
  for y in (1.91,2.0):bar('Ligature de joue',(sign*.96-.08,y,z+.064),(sign*.96+.08,y+.03,z+.064),.024,.023,2)
finish('Scierie')
# Potager: real empty trellis at back; no additional crop geometry or growth effect.
z=-.675
for x in (-.96,.96):
 bar('Poteau espalier',(x,.26,z),(x,1.33,z),.095,.10,0)
 bar('Ligature du haut',(x-.065,1.27,z+.055),(x+.065,1.30,z+.055),.03,.024,2)
bar('Linteau espalier',(-1.014,1.31,z),(1.014,1.31,z),.11,.095,0)
for y in (.63,.98):bar('Barre ajouree',(-.94,y,z),(.94,y,z),.061,.07,1)
for k in (-1,0,1):
 a=k*.58
 for sign in (-1,1):
  bar('Corde treillis',(a-.28 if sign==1 else a+.28,.42,z+.05),(a+.28 if sign==1 else a-.28,1.23,z+.05),.036,.025,2)
finish('Jardin')
# Remove source images no longer used and save editable src collections.
for m in list(bpy.data.materials):
 if not m.users:bpy.data.materials.remove(m)
for i in list(bpy.data.images):
 if not i.users:bpy.data.images.remove(i)
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.collections['EXPORT'].objects:o.select_set(True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'AteliersAmeliorations.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'ateliers-ameliorations.glb'),use_selection=True,export_yup=True,export_extras=True)
