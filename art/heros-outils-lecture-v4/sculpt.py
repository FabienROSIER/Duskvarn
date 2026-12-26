import bpy,sys,hashlib
from pathlib import Path
D=Path(__file__).parent;R=Path(sys.argv[sys.argv.index('--')+1]);bpy.ops.wm.open_mainfile(filepath=str(R/'art/heros-haches-v3/HerosSilhouettes-C.blend'))
exp=bpy.data.collections['EXPORT'];plan=hashlib.sha256((D/'planche-prospective.svg').read_bytes()).hexdigest()
def bounds(vs):return tuple(min(v[i] for v in vs) for i in range(3))+tuple(max(v[i] for v in vs) for i in range(3))
def edit_pic(c):
 o=next(o for o in c.objects if 'carrier' in o.name.lower());old=[v.co.copy() for v in o.data.vertices]
 for i,dz in {1:.012,11:-.038,5:.012,7:.016}.items():
  for offset,f in [(0,1),(12,.68),(24,.68)]:o.data.vertices[i+offset].co.z+=dz*f
 o.data.update();assert bounds(old)==bounds([v.co for v in o.data.vertices]);assert all(t.area>1e-10 for t in (o.data.calc_loop_triangles() or o.data.loop_triangles))
 print('PIC',len(old),'changed',sum((v.co-p).length>1e-7 for v,p in zip(o.data.vertices,old)))
def edit_veste(c):
 for o in c.objects:
  old=[v.co.copy() for v in o.data.vertices];is_outer='Pelerine' in o.name
  o.data.calc_loop_triangles();historical_degenerate={tuple(t.vertices) for t in o.data.loop_triangles if t.area<=1e-10}
  ring=(56,140) if is_outer else (140,308)
  shape={18:.019,19:.031,20:.012,21:.043,22:.012,23:.031,24:.019} if is_outer else {}
  for offset in ring:
   for i,dz in shape.items():o.data.vertices[offset+i].co.z+=dz
  # Re-use the existing ochre textile on the outer cape only; no pixel or material changes.
  if is_outer:
   for v in o.data.uv_layers.active.data:v.uv.x=.50625+(v.uv.x-.50625)*(.1125/.3625)
  o.data.update();o.data.calc_loop_triangles();assert {tuple(t.vertices) for t in o.data.loop_triangles if t.area<=1e-10}==historical_degenerate
  print('VESTE',o.name,'changed',sum((v.co-p).length>1e-7 for v,p in zip(o.data.vertices,old)),bounds(old),bounds([v.co for v in o.data.vertices]))
def rebuild(name,fn):
 c=bpy.data.collections['Sources editables - '+name];fn(c)
 c.hide_render=False;c.hide_viewport=False
 old=exp.objects.get(name);props=dict(old.items());bpy.data.objects.remove(old,do_unlink=True)
 copies=[]
 for x in c.objects:
  y=x.copy();y.data=x.data.copy();exp.objects.link(y);copies.append(y)
 bpy.ops.object.select_all(action='DESELECT')
 for x in copies:x.select_set(True)
 bpy.context.view_layer.objects.active=copies[0];bpy.ops.object.join();o=bpy.context.object;o.name=name
 for k,v in props.items():o[k]=v
 o['Planche prospective V4']=plan;o['Sculpture V4']='Lisibilite native, ancrages historiques et atlas identique'
 c.hide_render=True;c.hide_viewport=True
rebuild('Pic',edit_pic);rebuild('Veste',edit_veste)
for m in list(bpy.data.meshes):
 if not m.users:bpy.data.meshes.remove(m)
bpy.ops.object.select_all(action='DESELECT')
for o in exp.objects:o.select_set(True)
assert len(exp.objects)==4 and len([im for im in bpy.data.images if im.packed_file])==1
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'HerosOutils-V4.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(R/'src/assets/heros-lisibilite-v2.glb'),use_selection=True,export_yup=True,export_extras=True)
