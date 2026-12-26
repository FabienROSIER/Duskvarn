import bpy,sys
bpy.ops.export_scene.gltf(filepath=sys.argv[-1],export_format='GLB',export_yup=True,export_apply=True,export_materials='EXPORT',export_animations=False)
