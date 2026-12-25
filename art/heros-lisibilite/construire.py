"""Prospective board 06d1303cf612c9b8f3d833ed611e8f160b8eab68.
Re-author actual stone heads I/II, preserve base axe and genuine grips/Pic/Veste geometry.
"""
from pathlib import Path
import bpy,bmesh,math
D=Path(__file__).parent;R=D.parents[1]
bpy.ops.wm.open_mainfile(filepath=str(R/'art/renforts-revision/HerosAmeliorations.blend'))
# Existing complete exports are rebuilt from the genuine separated editable sources.
exp=bpy.data.collections['EXPORT']
for o in list(exp.objects):bpy.data.objects.remove(o,do_unlink=True)
src={n:bpy.data.collections['Sources editables - '+n] for n in ('Hache1','Hache2','Pic','Veste')}
for n,c in src.items():
 c.hide_viewport=False;c.hide_render=False
 if n.startswith('Hache'):
  for o in list(c.objects):
   if o.name.startswith('Silex'):bpy.data.objects.remove(o,do_unlink=True)
# Old atlas complete lower half, unchanged pixel colors; only UV vertical remap.
image=bpy.data.images.load(str(D/'heros-lisibilite-pigments.png'),check_existing=False);image.pack()
mat=bpy.data.materials.new('Silex blond, jade, UV heritage frene/toile');mat.use_nodes=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.79
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=image;mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
for c in src.values():
 for o in c.objects:
  m=o.data;m.materials.clear();m.materials.append(mat)
  for p in m.polygons:p.material_index=0
  for li in m.uv_layers.active.data:li.uv.y*=.5
def point(u,y,v):return (.6*u-.8*v,-(.8*u+.6*v),y)
def head(name,outline,ridge,thick,level):
 # True stone model from drawn outline, broad cheek planes and raised central facets
 n=len(outline);V=[point(u,y,0) for u,y in outline]
 V +=[point(u,y,s*thick) for s in (-1,1) for u,y in ridge]
 V +=[point(0.045 if level==1 else 0,.325,s*thick*1.05) for s in (-1,1)]
 F=[];T=[]
 for side in (0,1):
  off=n+side*n;hub=3*n+side
  for i in range(n):
   z=(i+1)%n
   F.extend([(hub,off+i,off+z),(i,z,off+z),(i,off+z,off+i)])
   if level==1:
    # Entire single blade reads as warm chalk; deep curved cutting edge references original drawing.
    T.extend([0 if i in (2,3,4,5,6,7,8) else 3,1 if i in (3,4,5,6,7,8) else 2,3 if i in (3,4,5,6,7,8) else 0])
   else:
    # Double ends: light cold wings and ivory bevels clearly separated by dark jade central web.
    wing=i in (0,1,4,5,6,7,8,11,12,13)
    outer=i in (0,5,6,7,8,11,12,13)
    T.extend([5 if wing else 4,6 if outer else 7,6 if outer else (5 if wing else 4)])
 m=bpy.data.meshes.new(name);m.from_pydata(V,[],F);m.update()
 tilemap={frozenset(f):t for f,t in zip(F,T)}
 bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free();m.update()
 uv=m.uv_layers.new(name='Atlas UV')
 for p in m.polygons:
  tile=tilemap[frozenset(p.vertices)];pts=[m.vertices[i].co for i in p.vertices]
  axes=sorted(range(3),key=lambda j:max(v[j] for v in pts)-min(v[j] for v in pts),reverse=True)[:2]
  mn=[min(v[j] for v in pts) for j in axes];ss=[max(1e-6,max(v[j] for v in pts)-mn[k]) for k,j in enumerate(axes)]
  for li,v in zip(p.loop_indices,pts):
   u=(v[axes[0]]-mn[0])/ss[0];w=(v[axes[1]]-mn[1])/ss[1]
   uv.data[li].uv=((tile+.045+.91*u)/8,.5+.5*(.045+.91*w))
 m.materials.append(mat);o=bpy.data.objects.new(name,m);src['Hache%d'%level].objects.link(o);o['planche']='06d1303cf612c9b8f3d833ed611e8f160b8eab68';return o
outline=[(-.112,.242),(-.108,.390),(.075,.421),(.194,.399),(.281,.468),(.345,.423),(.359,.324),(.333,.210),(.263,.115),(.20,.228),(.005,.241)]
ridge=[(-.066,.269),(-.06,.360),(.075,.383),(.185,.363),(.255,.413),(.298,.385),(.313,.324),(.285,.236),(.261,.164),(.173,.256),(.02,.268)]
head('Silex blond - barbe lisible',outline,ridge,.058,1)
outline=[(-.28,.448),(-.205,.486),(-.12,.349),(.095,.36),(.254,.481),(.333,.447),(.365,.337),(.34,.179),(.262,.128),(.112,.265),(-.093,.261),(-.207,.155),(-.282,.205),(-.313,.32)]
ridge=[(-.242,.410),(-.202,.434),(-.12,.32),(.095,.329),(.243,.429),(.293,.399),(.315,.329),(.301,.214),(.261,.179),(.112,.293),(-.093,.29),(-.205,.20),(-.243,.239),(-.27,.32)]
head('Double silex jade - deux biseaux lisibles',outline,ridge,.0535,2)
for name,c in src.items():
 copies=[]
 for o in c.objects:
  n=o.copy();n.data=o.data.copy();exp.objects.link(n);copies.append(n)
 bpy.ops.object.select_all(action='DESELECT')
 for o in copies:o.select_set(True)
 bpy.context.view_layer.objects.active=copies[0];bpy.ops.object.join();o=bpy.context.object;o.name=name
 o['Planche prospective']='06d1303cf612c9b8f3d833ed611e8f160b8eab68'
 o['Modele complet']='Substitution au modele de base, ne pas rendre les deux'
 c.hide_render=True;c.hide_viewport=True
for m in list(bpy.data.meshes):
 if not m.users:bpy.data.meshes.remove(m)
for m in list(bpy.data.materials):
 if not m.users:bpy.data.materials.remove(m)
for im in list(bpy.data.images):
 if not im.users:bpy.data.images.remove(im)
bpy.ops.object.select_all(action='DESELECT')
for o in exp.objects:o.select_set(True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'HerosLisibilite.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'heros-lisibilite.glb'),use_selection=True,export_yup=True,export_extras=True)
