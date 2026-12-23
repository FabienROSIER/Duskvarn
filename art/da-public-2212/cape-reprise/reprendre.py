"""Sculpt the genuine editable former cape mesh after the sealed design.
Local vertex adjustments only. Same closed topology, UV and bind-space identity.
"""
from pathlib import Path
from math import cos,sin,pi
import bpy
ROOT=Path(__file__).resolve().parent
OLD=ROOT.parents[1]/'cape-doublee'/'CapeDoublee.blend'
bpy.ops.wm.open_mainfile(filepath=str(OLD))
obj=bpy.data.objects['CapeDoublee'];mesh=obj.data
assert len(mesh.vertices)==336 and len(mesh.polygons)==336
def fingerprint():
 return tuple(tuple(p.vertices) for p in mesh.polygons),tuple(tuple(uv.uv) for uv in mesh.uv_layers.active.data)
before=fingerprint();old=[v.co.copy() for v in mesh.vertices]
# Six rings from neckline to hem, mirrored inner/outer so cloth thickness
# remains intact. These six artist-authored offsets follow the drawing:
# collar untouched, upper folds raised, hem slightly relieved. Back-center
# (pack encoche) deliberately unaltered. Front-left clearance more pronounced
# at the original long panel junction. No extra geometry or arm envelope.
N=28
# per ring: lift, shoulder outward, front outward, left/front junction
controls=[(0,0,0,0),(.018,.014,.018,.008),(.032,.024,.025,.012),
          (.035,.028,.027,.012),(.019,.025,.023,.010),(.004,.012,.012,.004)]
for layer in range(2):
 for j,(lift,shoulder,front_extra,junction) in enumerate(controls):
  for i in range(N):
   k=layer*168+j*28+i;v=mesh.vertices[k];a=i*2*pi/N;c=cos(a);s=sin(a)
   front=max(0,-s);back=max(0,s);side=abs(c);left=max(0,c)
   # Preserve the deep cut in rear pack zone and existing center collar.
   cut=1-.93*back**5
   v.co.x+=c*(shoulder*(.25+.75*side)+junction*front*left)*cut
   v.co.y+=s*(front_extra*front + .50*shoulder*side + .005*back)*cut
   v.co.z+=lift*(.45+.55*max(side,front))*cut
   # Clean the front scarf pocket without touching the neckline or long pan.
   v.co.y-=front**2*(0,.007,.020,.025,.009,0)[j]
   v.co.y-=front*left*(0,.006,.014,.023,.012,0)[j]
# The two rear pack-notch corner pairs keep their exact old crease.
for layer in range(2):
 for j in (4,5):
  for i in (5,6):
   k=layer*168+j*28+i;mesh.vertices[k].co=old[k]
mesh.update();mesh.calc_loop_triangles()
assert fingerprint()==before and len(mesh.loop_triangles)==672
changed=sum((v.co-p).length>1e-7 for v,p in zip(mesh.vertices,old));assert changed>200
assert all((v.co-p).length<.075 for v,p in zip(mesh.vertices,old))
assert obj.matrix_world.is_identity and obj.parent is None
mat=mesh.materials[0]
img=bpy.data.images.load(str(ROOT/'textures/cape-atlas.jpg'),check_existing=False);img.pack();img.filepath='//textures/cape-atlas.jpg'
for node in mat.node_tree.nodes:
 if node.type=='TEX_IMAGE':node.image=img
for image in list(bpy.data.images):
 if not image.users:bpy.data.images.remove(image)
bpy.context.scene['DA_Planche']='333744d0e55f1e3b9e446c56921f80d0c9c96c5b'
bpy.context.scene['Asset']='Cape doublée — reprise sculptée .123, UV et montage historiques'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Cape-Reprise.blend'),compress=True)
bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
bpy.ops.export_scene.gltf(filepath=str(ROOT.parents[2]/'.tmp/cape-reprise.glb'),export_format='GLB',use_selection=True,export_yup=True)
print('CAPE REPRISE verts',len(mesh.vertices),'moved',changed,'triangles',len(mesh.loop_triangles))
