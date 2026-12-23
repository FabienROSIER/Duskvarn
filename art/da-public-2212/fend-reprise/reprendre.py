"""Re-author on the genuine old articulated Blender source, after board seal.
Only selected existing vertices sculpted; rest/rig/weights/UV/topology preserved.
"""
from pathlib import Path
import sys,bpy
ROOT=Path(__file__).resolve().parent;REPO=ROOT.parents[2]
OLD=ROOT.parents[1]/'fend-sel';sys.path.insert(0,str(OLD))
from optimiser_gltf import rewrite
bpy.ops.wm.open_mainfile(filepath=str(OLD/'Fend-Sel.blend'))
obj=bpy.data.objects['FendSel'];mesh=obj.data;rig=obj.parent
assert len(mesh.vertices)==1855 and len(mesh.polygons)==1527 and len(rig.data.bones)==25
def immutable():
 return (tuple(tuple(p.vertices) for p in mesh.polygons),tuple(tuple(uv.uv) for uv in mesh.uv_layers.active.data),
 tuple(tuple((g.group,g.weight) for g in v.groups) for v in mesh.vertices),
 tuple((b.name,b.parent.name if b.parent else '',b.use_deform,tuple(x for row in b.matrix_local for x in row)) for b in rig.data.bones))
before=immutable();old=[v.co.copy() for v in mesh.vertices];ext=[(min(v[k] for v in old),max(v[k] for v in old)) for k in range(3)]
def export(target):
 bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);rig.select_set(True);bpy.context.view_layer.objects.active=rig
 raw=REPO/'.tmp/fend-raw.glb'
 bpy.ops.export_scene.gltf(filepath=str(raw),export_format='GLB',use_selection=True,export_yup=True,export_skins=True,export_animations=False,export_all_influences=False,export_def_bones=False,export_apply=False,export_texcoords=True,export_normals=True,export_materials='EXPORT',export_image_format='AUTO')
 rewrite(raw,target)
export(REPO/'.tmp/fend-baseline.glb')
# Paired socket and iris control groups traced from the original connected islands.
# Scale within the old face, keeping dark sockets and eyes distinct, not round lamps.
for begin,end,factor,dy in [(292,328,1.09,-.006),(328,368,1.22,-.010),(1061,1097,1.09,-.006),(1097,1137,1.22,-.010)]:
 center=sum((old[i] for i in range(begin,end)),old[begin]*0)/(end-begin)
 for i in range(begin,end):
  p=mesh.vertices[i].co;p[:]=center+(p-center)*factor;p.y+=dy
# Raise tactile facet along the asymmetric claw shoulders only; preserve tips,
# jaws, longitudinal reach, wrists and all four planted feet. Fixed rows
# correspond to the old deform islands, not to generated primitives.
for begin,end,rings,n,cx,cz,shape in [(956,1026,7,10,-.789,.335,(0,.025,.055,.046,.022,0,0)),(1725,1779,6,9,.703,.321,(0,.025,.055,.033,0,0))]:
 assert end-begin==rings*n
 for i in range(begin,end):
  row=(i-begin)//n;v=mesh.vertices[i].co;s=shape[row]
  v.z=cz+(v.z-cz)*(1+s)
  v.x=cx+(v.x-cx)*(1+s*.35)
# Restore exact historical extrema and ensure untouched contact/point rows.
for i,v in enumerate(mesh.vertices):
 for k in range(3):
  if old[i][k] in ext[k]:v.co[k]=old[i][k]
mesh.update();mesh.calc_loop_triangles();assert immutable()==before and len(mesh.loop_triangles)==3464
assert all((min(v.co[k] for v in mesh.vertices),max(v.co[k] for v in mesh.vertices))==ext[k] for k in range(3))
assert all(old[i]==mesh.vertices[i].co for a,b in [(520,848),(1016,1061),(1289,1617),(1770,1814)] for i in range(a,b))
moved=sum((v.co-p).length>1e-7 for v,p in zip(mesh.vertices,old));assert moved>175
assert max((v.co-p).length for v,p in zip(mesh.vertices,old))<.04
mat=obj.data.materials[0]
for node in mat.node_tree.nodes:
 if node.type=='TEX_IMAGE':
  base=node.image.colorspace_settings.name=='sRGB'
  img=bpy.data.images.load(str(ROOT/'textures'/('albedo.jpg' if base else 'orm.png')),check_existing=False)
  img.colorspace_settings.name='sRGB' if base else 'Non-Color';img.pack();node.image=img
  img.filepath='//textures/'+('albedo.jpg' if base else 'orm.png')
for img in list(bpy.data.images):
 if img.users==0:bpy.data.images.remove(img)
bpy.context.scene['DA_Planche']='02b6a72cd8bf2ea8b9e13e2aa828c073b1d639cd'
bpy.context.scene['Asset']='Fend-Sel .124 : sculpture locale du regard et pinces, sel mat, rig historique invariant'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Fend-Sel-Reprise.blend'),compress=True)
export(REPO/'.tmp/fend-reprise.glb')
print('FEND REPRISE moved',moved,'tris',len(mesh.loop_triangles),'verts',len(mesh.vertices),'bones',len(rig.data.bones))
