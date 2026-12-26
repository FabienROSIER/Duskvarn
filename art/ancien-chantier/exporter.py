"""Deux maillages Blender distincts, fermés, atlas original. Pas de sous-plancher invisible."""
from pathlib import Path
import bpy,bmesh
D=Path(__file__).resolve().parent;bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for m in bpy.data.meshes[:]:bpy.data.meshes.remove(m)
mat=bpy.data.materials.new('Chantier / bois ancien ou réparé');mat.use_nodes=True;mat.use_backface_culling=True;bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.94
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(D/'textures/chantier-atlas.png'));tex.image.pack();tex.image.filepath='//textures/chantier-atlas.png';mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
def panel(name,hz,old):
 # Horizontal top extends exactly to native edges; lower ring is inset by 1.5mm at Z seams.
 # Thus joined panels meet only by the upper boundary line, no coplanar overlapping vertical faces.
 # X also inset at underside; eight-point chamfers retain exact native bounding extents.
 def ring(x,z,y):
  r=.003;return [(a,-b,y) for a,b in [(-x+r,-z),(x-r,-z),(x,-z+r),(x,z-r),(x-r,z),(-x+r,z),(-x,z-r),(-x,-z+r)]]
 v=ring(1.0985,hz-.0015,-.10)+ring(1.1,hz,0);f=[list(range(8)),list(reversed(range(8,16)))]+[[i,8+i,8+(i+1)%8,(i+1)%8] for i in range(8)]
 me=bpy.data.meshes.new(name+'Mesh');me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(mat);uv=me.uv_layers.new(name='Atlas');
 for p in me.polygons:
  tile=(0 if old else 1) if p.index==1 else (2 if old else 3)
  for li in p.loop_indices:
   x,z,y=me.vertices[me.loops[li].vertex_index].co;u=(x+1.1)/2.2;t=(-z+hz)/(2*hz) if p.index<2 else (y+.10)/.10;uv.data[li].uv=((tile+.035+.93*u)/4,.035+.93*t)
 bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();me.update()
panel('OldPanelUnit',.2125,True);panel('RepairPanelUnit',.85/6,False)
bpy.ops.wm.save_as_mainfile(filepath=str(D/'AncienChantier.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D.parents[1]/'src/assets/ancien-chantier.glb'),export_format='GLB',export_yup=True,export_apply=True,export_animations=False)
