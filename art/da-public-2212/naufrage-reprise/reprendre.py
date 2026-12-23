"""Retouche de sculpture sur la source Blender skinnée existante, après la planche scellée.
Aucun remaillage, rebinding, génération de primitives ou modification des ancres.
"""
from pathlib import Path
import sys,json,bpy
ROOT=Path(__file__).resolve().parent
OLD=ROOT.parents[1]/'naufrage'
sys.path.insert(0,str(OLD))
from optimiser_gltf import rewrite
bpy.ops.wm.open_mainfile(filepath=str(OLD/'Naufrage.blend'))
ob=bpy.data.objects['Naufrage'];mesh=ob.data;rig=ob.parent
assert len(mesh.vertices)==2528 and len(mesh.polygons)==2215 and len(rig.data.bones)==20
def immutable():
 return (tuple(tuple(p.vertices) for p in mesh.polygons),tuple(tuple(uv.uv) for uv in mesh.uv_layers.active.data),
         tuple(tuple((g.group,g.weight) for g in p.groups) for p in mesh.vertices),
         tuple((b.name,b.parent.name if b.parent else '',tuple(x for row in b.matrix_local for x in row)) for b in rig.data.bones))
before=immutable();coords=[p.co.copy() for p in mesh.vertices];ext=[(min(p[k] for p in coords),max(p[k] for p in coords)) for k in range(3)]
def export(target):
 bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);ob.select_set(True);bpy.context.view_layer.objects.active=rig
 raw=Path('/tmp/naufrage-122-raw.glb')
 bpy.ops.export_scene.gltf(filepath=str(raw),export_format='GLB',use_selection=True,export_yup=True,export_skins=True,export_animations=False,export_all_influences=False,export_def_bones=False,export_apply=False,export_texcoords=True,export_normals=True,export_materials='EXPORT',export_image_format='AUTO')
 rewrite(raw,target)
export('/tmp/naufrage-122-baseline.glb')
# The face consists of eight sculpt rows, fourteen vertices each.
# Artist control values from lower jaw to temple; narrow cheek, slightly lower chin,
# keep nose and eyes in the inherited positions and unchanged weights.
face_x=(.96,.91,.89,.94,.99,1.,1.,1.)
face_z=(-.010,-.008,-.006,-.003,0,0,0,0)
for i in range(370,482):
 p=mesh.vertices[i].co;row=(i-370)//14; p.x*=face_x[row];p.z+=face_z[row]
# Lower lip follows the altered jaw. The nose keeps a strong silhouette at the reduced cheeks.
for i in range(708,724):
 p=mesh.vertices[i].co;p.x*=.94;p.z-=.006
for i in range(668,708):
 p=mesh.vertices[i].co;row=(i-668)//8
 p.y+=(-.002,-.006,-.004,0,0)[row]
# The hood has ten ring rows of sixteen vertices. Pull the rounded bulge toward
# the traced angular contour, enlarge the light-catching entrance bead only.
# Preserve the brow opening, apex and furthest visor point.
hood_x=(.97,.97,.965,.95,.965,.98,1.012,1.02,1.005,1.)
hood_y=(.98,.985,.98,.99,1.,1.,1.,1.,1.,1.)
for i in range(482,642):
 p=mesh.vertices[i].co;row=(i-482)//16
 p.x*=hood_x[row];p.y*=hood_y[row]
# Coat hem panel control: modest slimming at lower side, not shoulders or belt.
# This leaves the long cape panel, sleeves and movement contact volumes untouched.
for i in range(70,214):
 p=mesh.vertices[i].co;row=(i-70)//16
 p.x*=(.98,.985,.99,1.,1.,1.,1.,1.,1.)[row]
# Restore exact extrema (height, span, front/back), never disturb contacts.
for i,p in enumerate(mesh.vertices):
 for k in range(3):
  if coords[i][k] in ext[k]:p.co[k]=coords[i][k]
mesh.update();mesh.calc_loop_triangles()
assert before==immutable()
assert len(mesh.loop_triangles)==4844
assert all((min(v.co[k] for v in mesh.vertices),max(v.co[k] for v in mesh.vertices))==ext[k] for k in range(3))
moved=sum((v.co-co).length>1e-7 for v,co in zip(mesh.vertices,coords));assert moved>180
for node in ob.data.materials[0].node_tree.nodes:
 if node.type=='TEX_IMAGE':
  base=node.image.colorspace_settings.name=='sRGB'
  img=bpy.data.images.load(str(ROOT/'textures'/('albedo.jpg' if base else 'orm.png')),check_existing=False)
  img.colorspace_settings.name='sRGB' if base else 'Non-Color';img.pack();node.image=img
# Remove unused old packed images. Preserve the rig, modifier, model and shader graph.
for img in list(bpy.data.images):
 if img.users==0:bpy.data.images.remove(img)
bpy.context.scene['DA_Planche']='bcb4f5f044265bc8cb50f3ad8e1c7d747e45d56e'
bpy.context.scene['Asset']='Duskvarn — Naufragé .122, sculpture contrôlée et atlas original. Rig historique invariant.'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Naufrage-Reprise.blend'),compress=True)
export('/tmp/naufrage-122-new.glb')
print('NAUFRAGE REPRISE moved',moved,'triangles',len(mesh.loop_triangles),'vertices',len(mesh.vertices),'bones',len(rig.data.bones))
