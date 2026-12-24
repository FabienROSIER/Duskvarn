"""J3 authoring only. Board 6ab178dbe545d7aa91ab86d0bc721e372eda5fbb before model.
Contract c35fdda142cfa5ae5c71623052a9823146cf8b42. Original J2 author parts (not runtime mesh edits).
Usage: blender -b -t 2 -P construire.py -- /path/to/ConstructionJ2_060.blend
"""
import bpy,sys,hashlib
from pathlib import Path
D=Path(__file__).parent
ORIG=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else D.parent/'construction-j2-060'/'ConstructionJ2_060.blend'
assert hashlib.sha256(ORIG.read_bytes()).hexdigest()=='ac63afc3f0d56194ca55ed93de3f2a26de6ca0794535660699bcda39c1f8a12f'
bpy.ops.wm.open_mainfile(filepath=str(ORIG))
origin=bpy.data.collections['Sources editables - Palier150']
original_parts=list(origin.objects)
assert len([o for o in original_parts if o['part_kind']=='walk'])==8
old_objects=list(bpy.data.objects)
old_collections=list(bpy.data.collections)
export_col=bpy.data.collections.new('EXPORT J3')
bpy.context.scene.collection.children.link(export_col)
variants=[
 ('Palier150_RaccordArriere',lambda s:not(s.startswith('Main courante arriere') or s.startswith('Lisse mediane arriere') or s.startswith('Balustre arriere')), 'parent -Z rampe X±.55 / +Z joint ouvert à .75'),
 ('Palier150_ExtensionAvant',lambda s:not(s.startswith('Retour de rail avant') or s.startswith('Retour median avant')), 'enfant -Z joint ouvert à -.75 / +Z garde-corps fermé'),
]
export_objs=[]
for name,keep,contract in variants:
 col=bpy.data.collections.new('Sources editables - '+name);bpy.context.scene.collection.children.link(col)
 copies=[]
 for old in original_parts:
  if not keep(old.name):continue
  # Editable authoring component with original vertex data, UV and pigment.
  # This is a new complete Blender asset, never deleting rails on a runtime geometry.
  source=old.copy();source.data=old.data.copy();source.name=name+' / '+old.name
  col.objects.link(source)
  c=source.copy();c.data=source.data.copy();export_col.objects.link(c);copies.append(c)
 bpy.ops.object.select_all(action='DESELECT')
 for c in copies:c.select_set(True)
 bpy.context.view_layer.objects.active=copies[0]
 bpy.ops.object.join()
 o=bpy.context.object;o.name=name;o.data.name=name
 o['planche_commit']='6ab178dbe545d7aa91ab86d0bc721e372eda5fbb'
 o['contrat_commit']='c35fdda142cfa5ae5c71623052a9823146cf8b42'
 o['source_blend_sha256']='ac63afc3f0d56194ca55ed93de3f2a26de6ca0794535660699bcda39c1f8a12f'
 o['socket_contract']='Top Y0, X/Z±.75, sockets X/Z±.56 Y-.18; '+contract+'; rail side inner±.66'
 assert o.matrix_world.is_identity
 col.hide_render=True;col.hide_viewport=True;export_objs.append(o)
 print(name,'source parts',len(col.objects),'omitted author rail parts',len(original_parts)-len(col.objects))
for o in old_objects:bpy.data.objects.remove(o,do_unlink=True)
for c in old_collections:bpy.data.collections.remove(c)
for m in list(bpy.data.meshes):
 if m.users==0:bpy.data.meshes.remove(m)
bpy.ops.object.select_all(action='DESELECT')
for o in export_objs:o.select_set(True)
bpy.context.view_layer.objects.active=export_objs[0]
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'ConstructionJ3_Terrasse.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'construction-j3-terrasse.glb'),use_selection=True,export_yup=True,export_extras=True)
