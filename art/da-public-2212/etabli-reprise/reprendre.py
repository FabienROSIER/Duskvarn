"""Sculpt the true old editable Workbench mesh after the board-only commit.
No new meshes, geometry generated or pivot movement. Historic tabletop and feet exact.
"""
from pathlib import Path
import bpy
from mathutils import Vector
ROOT=Path(__file__).resolve().parent;REPO=ROOT.parents[2]
OLD=ROOT.parents[1]/'etabli'/'Etabli.blend'
bpy.ops.wm.open_mainfile(filepath=str(OLD))
o=bpy.data.objects['Workbench'];m=o.data
assert len(m.vertices)==880 and len(m.polygons)==677
def immutable():return (tuple(tuple(p.vertices) for p in m.polygons),tuple(tuple(uv.uv) for uv in m.uv_layers.active.data),tuple(tuple((g.group,g.weight) for g in v.groups) for v in m.vertices))
before=immutable();old=[v.co.copy() for v in m.vertices];ext=[(min(v[k] for v in old),max(v[k] for v in old)) for k in range(3)]
def export(path):
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
 bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
export(REPO/'.tmp/etabli-baseline.glb')
# The two existing vise jaws get a modest fuller cross-section. The screw and
# thread ridges have the same shaft center, maximum X and longitudinal position.
for start,cx in [(416,.986)]:
 for i in range(start,start+16):
  v=m.vertices[i].co;v.x=cx+(v.x-cx)*1.10;v.y=-.256+(v.y+.256)*1.12;v.z=.987+(v.z-.987)*1.16
for i in range(432,544):
 v=m.vertices[i].co;v.y=-.249+(v.y+.249)*1.30;v.z=.968+(v.z-.968)*1.30
# Wound hemp: broaden only existing rings, no volume added and exact height.
for i in range(608,740):
 v=m.vertices[i].co;v.x=-.645+(v.x+.645)*1.22;v.y=.022+(v.y-.022)*1.22
# Mallet: coherent chisel head and both bindings, same actual axis and grip,
# broaden the stone within the old table envelope and move slightly away from stacked boards.
axis=Vector((.924,-.376,0)).normalized();center=Vector((-.117,.19,1.190));shift=Vector((-.065,.052,.013))
for i in range(780,880):
 v=m.vertices[i].co;q=v-center;along=axis*q.dot(axis);across=q-along;v[:]=center+along*1.22+across*1.18+shift
# Existing handle stays across the tabletop; adjust thickness and follow the head's slight shift.
hs=Vector((-.328,-.324,1.111));he=Vector((-.121,.205,1.163));direction=(he-hs).normalized();length=(he-hs).length
for i in range(740,780):
 v=m.vertices[i].co;q=v-hs;t=q.dot(direction)/length
 along=direction*q.dot(direction);across=q-along;v[:]=hs+along+across*1.15+shift*max(0,min(1,t))+Vector((0,0,.009))
# Maintain all global extrema and all base/board geometry exactly.
for i,v in enumerate(m.vertices):
 for k in range(3):
  if old[i][k] in ext[k]:v.co[k]=old[i][k]
m.update();m.calc_loop_triangles()
assert immutable()==before and len(m.loop_triangles)==1620
assert all((min(v.co[k] for v in m.vertices),max(v.co[k] for v in m.vertices))==ext[k] for k in range(3))
assert all(old[i]==m.vertices[i].co for i in list(range(400))+list(range(544,608)))
changed=sum((v.co-p).length>1e-7 for v,p in zip(m.vertices,old));assert changed>330
max_d=max((v.co-p).length for v,p in zip(m.vertices,old));print("MAX_TOOL_SCULPT",max_d);assert max_d<.14
assert o.matrix_world.is_identity and o.parent is None
mat=m.materials[0];img=bpy.data.images.load(str(ROOT/'textures/albedo.jpg'),check_existing=False);img.pack();img.filepath='//textures/albedo.jpg'
for node in mat.node_tree.nodes:
 if node.type=='TEX_IMAGE':node.image=img
for image in list(bpy.data.images):
 if not image.users:bpy.data.images.remove(image)
bpy.context.scene['DA_Planche']='6485c97e16fc15bc4b844ea1784cfbe67a7f7b50'
bpy.context.scene['Asset']='Établi I reprise .125 : outils sculptés et atlas nouveau, base historique exacte.'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Etabli-Reprise.blend'),compress=True)
export(REPO/'.tmp/etabli-reprise.glb')
print('ETABLI REPRISE verts',len(m.vertices),'moved',changed,'tris',len(m.loop_triangles))
