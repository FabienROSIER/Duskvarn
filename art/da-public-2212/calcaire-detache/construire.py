"""Authored profile control points from planche-calcaire.svg; Blender mesh editing, not a random/generated rock.
Coordinates explicit in final glTF axes; no modifier, primitive or seed creates geometry.
"""
import bpy,bmesh
from pathlib import Path
D=Path(__file__).parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
mat=bpy.data.materials.new('Calcaire miel / strates / atlas partagé');mat.use_nodes=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Metallic'].default_value=0;bs.inputs['Roughness'].default_value=.94
im=bpy.data.images.load(str(D/'textures/calcaire-web.jpg'));im.pack();im.filepath='//textures/calcaire-web.jpg';t=mat.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;mat.node_tree.links.new(t.outputs['Color'],bs.inputs['Base Color'])
# Counter-clockwise rings in final glTF X/Y/Z coordinates. The bottom ring matches
# the historic prism envelope; all above it are individually drafted, inside its slopes.
needle=[
(0,-.5,.62),(.53693575,-.5,.31),(.53693575,-.5,-.31),(0,-.5,-.62),(-.53693575,-.5,-.31),(-.53693575,-.5,.31),
(-.035,-.31,.505),(.411,-.27,.234),(.412,-.29,-.207),(.020,-.24,-.499),(-.394,-.30,-.195),(-.422,-.32,.228),
(.045,-.07,.372),(.315,-.015,.145),(.290,-.045,-.153),(.004,.015,-.354),(-.257,-.08,-.174),(-.300,-.055,.173),
(-.032,.18,.244),(.225,.22,.115),(.199,.165,-.095),(-.008,.20,-.272),(-.223,.185,-.112),(-.229,.24,.096),
(.018,.39,.148),(.146,.375,.072),(.129,.415,-.071),(.035,.36,-.166),(-.101,.41,-.087),(-.123,.43,.048),
(.028,.5,.058),(.087,.48,.03),(.068,.47,-.021),(.005,.495,-.068),(-.065,.48,-.035),(-.059,.46,.028),
]
needle_faces=[(0,5,4,3,2,1),(0,1,7,6),(1,2,8,7),(2,3,9,8),(3,4,10,9),(4,5,11,10),(5,0,6,11),
(6,7,13,12),(7,8,14,13),(8,9,15,14),(9,10,16,15),(10,11,17,16),(11,6,12,17),
(12,13,19,18),(13,14,20,19),(14,15,21,20),(15,16,22,21),(16,17,23,22),(17,12,18,23),
(18,19,25,24),(19,20,26,25),(20,21,27,26),(21,22,28,27),(22,23,29,28),(23,18,24,29),
(24,25,31,30),(25,26,32,31),(26,27,33,32),(27,28,34,33),(28,29,35,34),(29,24,30,35),(30,31,32,33,34,35)]
# Five-sided broad slab. Native renderer later applies Z scale * .46; no scale on source.
blade=[
(0,-.5,1),(.95105652,-.5,.30901699),(.58778525,-.5,-.80901699),(-.58778525,-.5,-.80901699),(-.95105652,-.5,.30901699),
(-.025,-.29,.825),(.795,-.26,.224),(.469,-.31,-.643),(-.500,-.23,-.632),(-.793,-.275,.202),
(.071,-.035,.662),(.632,.025,.173),(.376,-.047,-.530),(-.414,.015,-.465),(-.660,-.055,.185),
(.009,.235,.475),(.459,.19,.096),(.271,.21,-.375),(-.330,.18,-.393),(-.450,.25,.143),
(.055,.37,.352),(.320,.39,.078),(.189,.36,-.263),(-.252,.38,-.264),(-.310,.42,.089),
(.058,.49,.190),(.192,.46,.053),(.129,.48,-.139),(-.148,.50,-.145),(-.193,.465,.038),
]
blade_faces=[(0,4,3,2,1),(0,1,6,5),(1,2,7,6),(2,3,8,7),(3,4,9,8),(4,0,5,9),
(5,6,11,10),(6,7,12,11),(7,8,13,12),(8,9,14,13),(9,5,10,14),
(10,11,16,15),(11,12,17,16),(12,13,18,17),(13,14,19,18),(14,10,15,19),
(15,16,21,20),(16,17,22,21),(17,18,23,22),(18,19,24,23),(19,15,20,24),
(20,21,26,25),(21,22,27,26),(22,23,28,27),(23,24,29,28),(24,20,25,29),(25,26,27,28,29)]
def create(name,verts,faces,sides,atlas_offset):
 m=bpy.data.meshes.new(name+' · sommets dessinés');m.from_pydata([(x,-z,y) for x,y,z in verts],[],faces);m.update()
 # Each piece has a manually authored atlas half, side strip seam only at back.
 uv=m.uv_layers.new(name='Calcaire_Atlas')
 for poly in m.polygons:
  iscap=len(poly.vertices)!=4
  if iscap:
   for loop in poly.loop_indices:
    x,y,z=verts[m.loops[loop].vertex_index];uv.data[loop].uv=(atlas_offset+.247+(x*.10),.12+z*.08)
  else:
   side=(poly.index-1)%sides
   for loop in poly.loop_indices:
    vi=m.loops[loop].vertex_index; x,y,z=verts[vi]; local=vi%sides; edge=0 if local==side else 1
    uv.data[loop].uv=(atlas_offset+.015+.47*(side+edge)/sides,.035+.93*(y+.5))
  poly.use_smooth=False
 bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free();m.update()
 obj=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(obj);m.materials.append(mat)
 obj['provenance']='planche-calcaire.svg ; coordonnées dessinées ; pas de primitive runtime importée';obj['planche_commit']='deda4729035a7be90b91e3ce707ca3f2e36db650';obj.select_set(True);return obj
needle_obj=create('AiguilleCalcaire',needle,needle_faces,6,0.)
blade_obj=create('LameCalcaire',blade,blade_faces,5,.5)
bpy.context.view_layer.objects.active=needle_obj
bpy.ops.wm.save_as_mainfile(filepath=str(D/'CalcaireDetache.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'CalcaireDetache.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
