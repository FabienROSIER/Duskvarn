"""Authored low-poly mesh coordinates from planche.svg. No runtime mesh generation."""
import bpy, math, os
from pathlib import Path
ROOT=Path.cwd(); ART=ROOT/'art/da-public-2212/debris'
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
image=bpy.data.images.load(str(ART/'atlas.png'));image.pack()
mat=bpy.data.materials.new('Pigments tracés du Rivage');mat.use_nodes=True
nodes=mat.node_tree.nodes; tex=nodes.new('ShaderNodeTexImage');tex.image=image
mat.node_tree.links.new(tex.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
nodes.get('Principled BSDF').inputs['Roughness'].default_value=.94
# Blender X/Z horizontal, Y depth; glTF exports (x,z,-y). Convert authored engine-space coordinates.
def create(name, vertices, faces, palette):
    data=bpy.data.meshes.new(name);data.from_pydata([(x,-z,y) for x,y,z in vertices],[],faces);data.update()
    obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj)
    data.materials.append(mat); data.uv_layers.new(name='Atlas')
    data.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='CORNER')
    uv=data.uv_layers['Atlas']; colors=data.color_attributes['Tint']
    for p in data.polygons:
        c=palette[p.index%len(palette)]; u,v,rgb=c
        # The hand-painted atlas is sampled per facet and the baked linear palette is retained for Clay batching.
        for j,k in enumerate(p.loop_indices):
            # small triangle/quad inset in the authored palette tile
            uv.data[k].uv=(u+(-.055 if j in (0,3) else .055),v+(-.06 if j<2 else .06))
            colors.data[k].color=(*rgb,1)
    data.update()
    assert all(.02 < loop.uv.x < .98 and .02 < loop.uv.y < .98 for loop in uv.data)
    return obj
wood=[(.17,.75,(.81,.59,.27)),(.48,.75,(.63,.43,.20))]
rock=[(.83,.75,(.81,.84,.76)),(.17,.25,(.75,.78,.74)),(.49,.25,(.62,.68,.67)),(.83,.25,(.51,.59,.62))]
# Split bands have explicit chipped silhouette; facet end caps close each band.
v=[(-.37,.96,-.37),(.47,.98,-.40),(.43,1.08,-.42),(-.39,1.09,-.36),(-.35,.96,.32),(.45,.98,.30),(.43,1.08,.31),(-.37,1.09,.32),
   (-.34,1.19,-.37),(.43,1.20,-.39),(.42,1.28,-.38),(-.37,1.28,-.34),(-.34,1.19,.28),(.42,1.20,.29),(.42,1.28,.29),(-.36,1.28,.28)]
f=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
create('CutMark',v,f+[tuple(i+8 for i in g) for g in f],wood)
# Stone outline drawn as unequal six-corner belts, flattened by existing historical placements.
faces=[(0,2,1),(0,3,2),(0,4,3),(0,5,4),(0,6,5),(0,1,6),
 (1,2,8,7),(2,3,9,8),(3,4,10,9),(4,5,11,10),(5,6,12,11),(6,1,7,12),
 (13,7,8),(13,8,9),(13,9,10),(13,10,11),(13,11,12),(13,12,7)]
create('Pebble',[(.06,.92,.05),(-.87,.28,-.49),(-.18,.44,-.91),(.81,.17,-.55),(.92,.31,.4),(.02,.25,.91),(-.83,.39,.39),(-.75,-.53,-.42),(-.12,-.72,-.83),(.78,-.44,-.49),(.81,-.41,.4),(.02,-.48,.84),(-.73,-.51,.38),(-.03,-.89,.02)],faces,rock)
create('Flake',[(.18,.91,-.17),(-.91,.37,-.34),(-.37,.53,-.91),(.83,.19,-.61),(.91,.32,.28),(.23,.41,.92),(-.76,.18,.59),(-.74,-.45,-.39),(-.26,-.61,-.77),(.72,-.53,-.48),(.82,-.31,.27),(.17,-.51,.85),(-.61,-.65,.53),(.02,-.91,.12)],faces,rock)
bpy.ops.wm.save_as_mainfile(filepath=str(ART/'Debris-Rivage.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(ROOT/'src/assets/debris-rivage.glb'),export_format='GLB',export_vertex_color="ACTIVE",export_all_vertex_colors=True)
