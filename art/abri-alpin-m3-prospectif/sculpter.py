from pathlib import Path
from mathutils import Vector
import bpy,math
D=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(D.parent/'recovery-massif-2212/abri-alpin/AbriAlpin.blend'))
sc=bpy.context.scene
cloth=bpy.data.objects['MassifRoofCloth'];frame=bpy.data.objects['MassifRoofFrame'];pole=bpy.data.objects['MassifRoofPostUnit']
uv=lambda o:[tuple(d.uv) for d in o.data.uv_layers.active.data]
top=lambda o:[tuple(p.vertices) for p in o.data.polygons]
before={o.name:([v.co.copy() for v in o.data.vertices],uv(o),top(o)) for o in [cloth,frame,pole]}
# Tension folds on the interior: preserve the continuous projection and edge/socket contact.
for j in range(1,9):
 for i in range(2,13):
  v=cloth.data.vertices[j*15+i]; delta=.020*math.sin(math.pi*j/9)*math.sin(math.pi*(i-1)/12)*math.cos((i-7)*math.pi/4)
  v.co.z=max(.08166,v.co.z+delta)
# Sculpt each rope ring cross-section, wider flattened binding. Preserve wood/socket lower plane and outer bounds.
fb=before[frame.name][0]; mn=[min(v[k] for v in fb) for k in range(3)];mx=[max(v[k] for v in fb) for k in range(3)]
for corner in range(4):
 start=84*corner+24
 for ring in range(12):
  ids=range(start+ring*5,start+ring*5+5); center=sum((fb[i] for i in ids),Vector())/5
  for i in ids:
   q=fb[i]; v=frame.data.vertices[i]; d=q-center
   candidate=center+Vector((d.x*1.45,d.y*1.45,d.z*1.24))
   for k in range(3):
    if q[k]<=mn[k]+1e-7 or q[k]>=mx[k]-1e-7:candidate[k]=q[k]
    else:candidate[k]=max(mn[k]+1e-6,min(mx[k]-1e-6,candidate[k]))
   v.co=candidate
# Rolled hem with a little more volume. The last two strips are two 7-ring, four-sided tubes.
for start in (532,560):
 for ring in range(7):
  ids=range(start+ring*4,start+ring*4+4); center=sum((fb[i] for i in ids),Vector())/4
  for i in ids:
   q=fb[i]; candidate=center+(q-center)*1.4
   for k in range(3):
    if q[k]<=mn[k]+1e-7 or q[k]>=mx[k]-1e-7:candidate[k]=q[k]
    else:candidate[k]=max(mn[k]+1e-6,min(mx[k]-1e-6,candidate[k]))
   frame.data.vertices[i].co=candidate
for o in [cloth,frame,pole]:
 o.data.update();old,olduv,oldt=before[o.name];assert uv(o)==olduv and top(o)==oldt
 changed=[(v.co-co).length for v,co in zip(o.data.vertices,old)];print(o.name,'sculpted',sum(d>1e-6 for d in changed),'max',max(changed))
 assert (max(changed)==0)==(o==pole)
# Keep existing UVs and ORM. Repainted original color atlas packed in editable file.
oldimg=bpy.data.images['abri-albedo-web.jpg'];newimg=bpy.data.images.load(str(D/'alpin-albedo.jpg'),check_existing=False);newimg.pack()
for mat in bpy.data.materials:
 if mat.use_nodes:
  for n in mat.node_tree.nodes:
   if n.type=='TEX_IMAGE' and n.image==oldimg:n.image=newimg
bpy.data.images.remove(oldimg)
sc['Projet']='Abri alpin M3 prospectif non activé; planche originale 20949655 avant sculpture'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'AbriAlpinM3.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'AbriAlpinM3.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_texcoords=True,export_normals=True,export_materials='EXPORT',export_image_format='AUTO')
