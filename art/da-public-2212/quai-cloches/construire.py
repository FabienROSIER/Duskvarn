"""Adapter la vraie source Blender du quai de Rivage à Cloches (planche ae8d9dcc).
Assemblage artisanal de modules éditables, coordonnées jeu +Y haut +Z terre, pivot berth."""
import bpy,math
from pathlib import Path
from mathutils import Vector
D=Path(__file__).resolve().parent
A=D.parent.parent/'quai-rivage'
bpy.ops.wm.open_mainfile(filepath=str(A/'Quai.blend'))
src={o.name:o for o in bpy.data.objects if o.type=='MESH'}
names=['DeckA','DeckB','DeckC','DeckD','Pile','Head']
assert all(n in src for n in names)
parts=[]
def piece(module,name,lo,hi,turn=False):
 source=src[module];o=bpy.data.objects.new(name,source.data.copy());bpy.context.collection.objects.link(o)
 coords=[Vector((v.co.x,v.co.z,-v.co.y)) for v in o.data.vertices]
 if turn:coords=[Vector((-v.z,v.y,v.x)) for v in coords]
 mn=[min(v[i] for v in coords) for i in range(3)];mx=[max(v[i] for v in coords) for i in range(3)]
 for v,q in zip(o.data.vertices,coords):
  x,y,z=[lo[i]+(hi[i]-lo[i])*(q[i]-mn[i])/(mx[i]-mn[i]) for i in range(3)]
  v.co=(x,-z,y)
 o.data.update();o['module_source']=module;o['reference']='planche-quai-cloches.svg';parts.append(o);return o
# Lattes 11, front volontairement hors coque amarrée y compris pitch / roll.
start,end=1.86,6.50;step=(end-start)/11
for i in range(11):
 z0=start+i*step;z1=start+(i+1)*step-(0 if i==10 else .007)
 piece(names[i%4],f'Latte {i+1:02d}',(-.95,.39,z0),(.95,.56,z1))
# Two longrines within old deck thickness and width, grain follows quay length.
for i,x in enumerate([-.65,.65]):
 piece('DeckB',f'Longrine {i+1}',(x-.085,.36,start),(x+.085,.43,end),turn=True)
# Four real physical-looking wood supports, purely visual, lower ends safely underwater.
for i,z in enumerate([2.19,3.61]):
 for x in [-.65,.65]:
  piece('Pile',f'Pieu de soutien {i+1} {x:+}',(x-.095,-.10,z-.095),(x+.095,.435,z+.095))
# Two tiny passive cleats. Low, no light, no rope to boat that could leave.
for x in [-.73,.73]:
 piece('Head',f'Tête amarrage {x:+}',(x-.065,.548,2.095),(x+.065,.619,2.225))
 piece('DeckD',f'Taquet bois {x:+}',(x-.075,.609,2.025),(x+.075,.654,2.295),turn=True)
for o in bpy.data.objects[:]:
 if o not in parts:bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.object.select_all(action='DESELECT')
for o in parts:o.select_set(True)
bpy.context.view_layer.objects.active=parts[0]
sc=bpy.context.scene
sc['Contract']='Cloches, pivot berth, largeur1.90, top.56, z1.86..6.50 vers terre; pas collider ni changement navigation. Planche prospective.'
bpy.context.preferences.filepaths.save_version=0
# Editable .blend retains individually placed, actual source modules and packed atlas.
bpy.ops.wm.save_as_mainfile(filepath=str(D/'QuaiCloches.blend'),compress=True)
bpy.ops.object.join();o=bpy.context.object;o.name='QuaiCloches';o.data.name='QuaiCloches_maillage';o.data.calc_loop_triangles();print('TRIS',len(o.data.loop_triangles))
bpy.ops.export_scene.gltf(filepath=str(D/'QuaiCloches.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
