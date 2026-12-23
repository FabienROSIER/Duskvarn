"""Topologie explicitement dessinée d'après la planche scellée cba24ce.
Chaque pièce est un véritable mesh éditable Blender; aucun modificateur ni primitive.
"""
from pathlib import Path
import bpy, bmesh
root=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
mat=bpy.data.materials.new('Optiques maritimes · pigments satinés');mat.use_nodes=True
nodes=mat.node_tree.nodes; bsdf=nodes.get('Principled BSDF');bsdf.inputs['Roughness'].default_value=.82
bsdf.inputs['Metallic'].default_value=0
tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(root/'textures/atlas.png'));tex.image.pack();tex.interpolation='Linear'
mat.node_tree.links.new(tex.outputs['Color'],bsdf.inputs['Base Color'])
mat.node_tree.links.new(tex.outputs['Color'],bsdf.inputs['Emission Color']);bsdf.inputs['Emission Strength'].default_value=.65
# Les sommets sont les contours facettés dessinés sur la planche, stockés en mètres locaux glTF.
# La profondeur n'est pas inventée par le moteur. Chaque face fermée est éditable.
rect_amber=[(-.38,-.50,-.50),(.38,-.50,-.50),(.50,-.38,-.50),(.50,.38,-.50),(.38,.50,-.50),(-.38,.50,-.50),(-.50,.38,-.50),(-.50,-.38,-.50),(-.38,-.50,.50),(.38,-.50,.50),(.50,-.38,.50),(.50,.38,.50),(.38,.50,.50),(-.38,.50,.50),(-.50,.38,.50),(-.50,-.38,.50)]
rect_band=[(-.35,-.50,-.50),(.35,-.50,-.50),(.50,-.31,-.50),(.50,.31,-.50),(.35,.50,-.50),(-.35,.50,-.50),(-.50,.31,-.50),(-.50,-.31,-.50),(-.35,-.50,.50),(.35,-.50,.50),(.50,-.31,.50),(.50,.31,.50),(.35,.50,.50),(-.35,.50,.50),(-.50,.31,.50),(-.50,-.31,.50)]
rect_mint=[(-.32,-.50,-.50),(.32,-.50,-.50),(.50,-.33,-.50),(.50,.33,-.50),(.32,.50,-.50),(-.32,.50,-.50),(-.50,.33,-.50),(-.50,-.33,-.50),(-.32,-.50,.50),(.32,-.50,.50),(.50,-.33,.50),(.50,.33,.50),(.32,.50,.50),(-.32,.50,.50),(-.50,.33,.50),(-.50,-.33,.50)]
rect_faces=[(7,6,5,4,3,2,1,0),(8,9,10,11,12,13,14,15),(0,1,9,8),(1,2,10,9),(2,3,11,10),(3,4,12,11),(4,5,13,12),(5,6,14,13),(6,7,15,14),(7,0,8,15)]
diamond=[(0,1,0),(1,.12,0),(0,.12,1),(-1,.12,0),(0,.12,-1),(1,-.12,0),(0,-.12,1),(-1,-.12,0),(0,-.12,-1),(0,-1,0)]
diamond_faces=[(0,2,1),(0,3,2),(0,4,3),(0,1,4),(1,2,6,5),(2,3,7,6),(3,4,8,7),(4,1,5,8),(9,5,6),(9,6,7),(9,7,8),(9,8,5)]
for i,(name,verts,faces,radius) in enumerate([('VerreAmbre',rect_amber,rect_faces,.5),('BagueFeu',rect_band,rect_faces,.5),('EmboutFourche',rect_mint,rect_faces,.5),('LosangeDore',diamond,diamond_faces,1)]):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata([(x,-z,y) for x,y,z in verts],[],faces);mesh.update()
    b=bmesh.new();b.from_mesh(mesh);bmesh.ops.recalc_face_normals(b,faces=list(b.faces));b.to_mesh(mesh);b.free();mesh.update()
    uv=mesh.uv_layers.new(name='Pigments');u0=(i%2)*.5;v0=(1-i//2)*.5
    for face in mesh.polygons:
        # Projection explicite des faces dans leur case du dessin, marge 4 pixels.
        local=[verts[mesh.loops[j].vertex_index] for j in face.loop_indices]
        axes=sorted(range(3),key=lambda a:max(p[a] for p in local)-min(p[a] for p in local),reverse=True)[:2]
        for j,p in zip(face.loop_indices,local):
            uv.data[j].uv=(u0+.03125+.4375*(p[axes[0]]/(2*radius)+.5),v0+.03125+.4375*(p[axes[1]]/(2*radius)+.5))
    ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);mesh.materials.append(mat)
    mesh.calc_loop_triangles();print(name,len(mesh.vertices),len(mesh.loop_triangles))
    ob['Planche préalable']='cba24ceeb524c9b7cbb0080a1bc4e89805820174'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'OptiquesMaritimes.blend'))
bpy.ops.export_scene.gltf(filepath=str(root.parent.parent.parent/'src/assets/optiques-maritimes.glb'),export_format='GLB',export_yup=True,export_apply=False,export_image_format='AUTO',export_materials='EXPORT',export_animations=False)
