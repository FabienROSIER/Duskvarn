"""Exporter les objets du fichier ouvert par famille, sans écraser les sources."""
from pathlib import Path
import sys
import bpy

destination = Path(sys.argv[sys.argv.index('--')+1]).resolve()
destination.mkdir(parents=True,exist_ok=True)
groups = {
    'pin': ['trunk','crown'],
    'souche': ['stump'],
    'bois-sec': ['logs'],
    'schiste': ['rocks'],
    'fibres': ['reeds'],
    'baies': ['berry'],
    'herbe': ['grass'],
    'galets': ['shingle'],
    'abri': ['frame','canvas'],
    'palissade': ['wall'],
    'foyer': ['hearth','flame'],
    'treuil': ['winch','sail'],
    'caisse': ['cargo'],
    'canot': ['hull','port','starboard'],
    'bac': ['basket'],
    'basalte': ['basalt'],
    'herbe-du-goulet': ['bent'],
    'surplomb': ['ledge'],
    'stele': ['stele'],
    'pierre-taillee': ['ashlar'],
    'madrier': ['plank'],
    'bordage-epave': ['wreck'],
    'falaise': ['cliff'],
    'recif': ['reef'],
    'lanterne': ['lantern'],
    'balise-chenal': ['fork'],
    'balise-large': ['diamond'],
}
scene = bpy.context.scene
objects = {o.name:o for o in scene.objects if o.type == 'MESH'}
names = [name for group in groups.values() for name in group]
assert len(set(names)) == len(names) and set(names) == set(objects)
for label in groups:
    path = destination/(label+'.glb')
    if path.exists():
        raise FileExistsError(path)

for label,names in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    origin = objects[names[0]].location.copy()
    selected = [objects[name] for name in names]
    try:
        for obj in selected:
            obj.select_set(True)
            obj.location -= origin
        scene.view_layers[0].objects.active = selected[0]
        result = bpy.ops.export_scene.gltf(
            filepath=str(destination/(label+'.glb')),use_selection=True,
            export_format='GLB',export_animations=False,
            export_vertex_color='ACTIVE',export_materials='NONE')
        assert 'FINISHED' in result,label
    finally:
        for obj in selected:
            obj.location += origin
