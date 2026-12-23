"""Model made in Blender after the committed original concept sheet.
The vertices and faces are explicitly authored; no mesh primitive or modifiers."""
import bpy, os, math
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
# nose, hexagonal widest ring, tail peduncle, fork lobes, dorsal/pectoral fin tips.
V=[(-.28,0,0),(-.08,.18,0),(-.08,.09,.19),(-.08,-.09,.19),(-.08,-.18,0),(-.08,-.09,-.19),(-.08,.09,-.19),(.17,0,0),
(.28,.11,.14),(.235,0,.03),(.28,-.11,-.14),(.235,0,-.03),(.04,.25,0),(.04,-.03,.22),(.04,-.03,-.22)]
F=[]
for i in range(1,7):
 j=1+i%6;F.extend([(0,i,j),(7,j,i)])
# fork seen from above + profile, joined at peduncle
F += [(7,8,9),(7,9,10),(7,10,11),(7,11,8),(1,12,7),(2,13,3),(5,14,6)]
mesh=bpy.data.meshes.new('PoissonVeillemer_Maillage');montage=.23818223178386688 # rayon AABB exact de l'ancien IcosahedronGeometry(.28,0)
# Normalize the EDITABLE Blender mesh, never runtime placement.
mesh.from_pydata([(x/.28*montage,-z/.22*montage,(y-.035)/.215*montage) for x,y,z in V],[],F);mesh.update()
obj=bpy.data.objects.new('PoissonVeillemer',mesh);bpy.context.collection.objects.link(obj)
bpy.context.view_layer.objects.active=obj;obj.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
# base atlas is hand-painted, body mapping preserves head eye and lateral stripe
uv=mesh.uv_layers.new(name='Atlas')
for p in mesh.polygons:
 for i in p.loop_indices:
  x,y,z=V[mesh.loops[i].vertex_index]
  if p.index<12:
   uv.data[i].uv=(.05+(x+.28)/.56*.67,.12+(y+.18)/.36*.76)
  else:
   uv.data[i].uv=(.80+(x+.28)/.56*.15,.20+(z+.22)/.44*.60)
mat=bpy.data.materials.new('Pigments_Nacre_Veillemer');mat.use_nodes=True;mat.use_backface_culling=False
nodes=mat.node_tree.nodes;bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.72
tx=nodes.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(os.path.join(D,'atlas.png'));tx.image.pack()
mat.node_tree.links.new(tx.outputs['Color'],bs.inputs['Base Color'])
bs.inputs['Emission Color'].default_value=(.012286488353353374,.13286832154414627,.10461648408208657,1) # Three.js Color(0x1d665b) linear
bs.inputs['Emission Strength'].default_value=1
obj.data.materials.append(mat)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(D,'PoissonVeillemer.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=os.path.join(D,'PoissonVeillemer.glb'),export_format='GLB',use_selection=True,export_yup=True)
print('AUTHORED',len(mesh.vertices),len(mesh.polygons),'triangles',len(mesh.loop_triangles))
