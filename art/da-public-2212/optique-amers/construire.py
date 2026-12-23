"""Verre satiné sculpté en 16 sommets explicites après la planche originale."""
import bpy, os
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
# Coordinates in game space, X=.60 Y=.52 Z=.49. Hand-authored clipped corner profile.
V=[(-.25,-.26,-.245),(.25,-.26,-.245),(.30,-.26,-.195),(.30,-.26,.195),(.25,-.26,.245),(-.25,-.26,.245),(-.30,-.26,.195),(-.30,-.26,-.195),
(-.25,.26,-.245),(.25,.26,-.245),(.30,.26,-.195),(.30,.26,.195),(.25,.26,.245),(-.25,.26,.245),(-.30,.26,.195),(-.30,.26,-.195)]
F=[(0,1,2,3,4,5,6,7),(15,14,13,12,11,10,9,8),(0,8,9,1),(1,9,10,2),(2,10,11,3),(3,11,12,4),(4,12,13,5),(5,13,14,6),(6,14,15,7),(7,15,8,0)]
mesh=bpy.data.meshes.new('OptiqueAmers_Maillage');mesh.from_pydata([(x,-z,y) for x,y,z in V],[],F);mesh.update()
obj=bpy.data.objects.new('OptiqueAmers',mesh);bpy.context.collection.objects.link(obj);bpy.context.view_layer.objects.active=obj;obj.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
uv=mesh.uv_layers.new(name='Atlas')
for p in mesh.polygons:
 for i in p.loop_indices:
  v=mesh.vertices[mesh.loops[i].vertex_index].co
  # Each satin pane uses its own full horizontal stretch, no alpha.
  if abs(p.normal.z)>.5: u=(v.x+.30)/.60;w=(-v.y+.245)/.49
  elif abs(p.normal.x)>.5: u=(-v.y+.245)/.49;w=(v.z+.26)/.52
  else:u=(v.x+.30)/.60;w=(v.z+.26)/.52
  uv.data[i].uv=(.02+u*.96,.02+w*.96)
mat=bpy.data.materials.new('Ambre_satine');mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.8
tx=mat.node_tree.nodes.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(os.path.join(D,'atlas.png'));tx.image.pack()
mat.node_tree.links.new(tx.outputs['Color'],bs.inputs['Base Color'])
mat.node_tree.links.new(tx.outputs['Color'],bs.inputs['Emission Color']);bs.inputs['Emission Strength'].default_value=.82
obj.data.materials.append(mat)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(D,'OptiqueAmers.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=os.path.join(D,'OptiqueAmers.glb'),export_format='GLB',use_selection=True,export_yup=True)
print('AUTHORED',len(mesh.vertices),len(mesh.polygons),'triangles',len(mesh.loop_triangles))
