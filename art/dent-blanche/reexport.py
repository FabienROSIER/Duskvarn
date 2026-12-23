"""Run blender -b DentBlanche.blend --python reexport.py -- /tmp/dent-reexport.glb"""
import bpy,sys
dst=sys.argv[sys.argv.index('--')+1]
bpy.ops.object.select_all(action='DESELECT')
for name in ['DentWallUnit','DentRoofUnit','DentCoastMarker']:bpy.data.objects[name].select_set(True)
bpy.ops.export_scene.gltf(filepath=dst,export_format='GLB',use_selection=True,export_yup=True,export_texcoords=True,export_normals=True,export_materials='EXPORT')
