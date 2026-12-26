"""Authored rigid shims and foot pad from the public bench's packed material.
One Blender mesh per length. No runtime mesh construction or stretching."""
import bpy, math, os, sys
from mathutils import Vector
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]).resolve();out.mkdir(parents=True,exist_ok=True)
src=bpy.data.objects.get('Workbench')
assert src and src.type=='MESH'
mat=src.data.materials[0]
assert any(n.type=='TEX_IMAGE' and n.image.packed_file for n in mat.node_tree.nodes)
src.hide_render=True
src.hide_set(True)
coll=bpy.data.collections.new('Assises rigides · 41 longueurs + 2 patins');bpy.context.scene.collection.children.link(coll)
objs=[]
def octagon(w,d,c):
    x,y=w/2,d/2
    return [(-x+c,-y), (x-c,-y),(x,-y+c),(x,y-c),(x-c,y),(-x+c,y),(-x,y-c),(-x,-y+c)]
def piece(name,levels,wood=True):
    verts=[(x,y,z) for z,w,d,cut in levels for x,y in octagon(w,d,cut)]
    faces=[tuple(range(7,-1,-1))]
    for j in range(len(levels)-1):
        for i in range(8):
            k=(i+1)%8
            faces.append((j*8+i,j*8+k,(j+1)*8+k,(j+1)*8+i))
    faces.append(tuple((len(levels)-1)*8+i for i in range(8)))
    mesh=bpy.data.meshes.new(name+' · edit');mesh.from_pydata(verts,[],faces);mesh.validate(verbose=False);mesh.update()
    obj=bpy.data.objects.new(name,mesh);coll.objects.link(obj);mesh.materials.append(mat)
    uv=mesh.uv_layers.new(name='Atlas public · bois')
    for poly in mesh.polygons:
        if len(poly.vertices)==8:
            # Same end-grain tile as original foot.
            for li in poly.loop_indices:
                p=mesh.vertices[mesh.loops[li].vertex_index].co
                uv.data[li].uv=(.625+p.x*1.25,.5+p.y*1.75)
        else:
            # Authored side patch taken from public leg UV layout.
            for corner,li in enumerate(poly.loop_indices):
                uv.data[li].uv=(.278 if corner in (0,1) else .453,.725 if corner in (0,3) else .826)
    objs.append(obj);return obj
for n in range(41):
    L=.04+n*.02
    # Narrow chamfered pin ends, full-length shaped wooden body,
    # explicit surfaces/edge breaks. 20 mm progression is actual mesh height.
    b=min(.008,L/5)
    piece(f'Assise_{n:02d}',[(0,.130,.114,.010),(b,.148,.132,.007),(L-b,.148,.132,.007),(L,.130,.114,.010)])
# Rigid angled-in-game base with authored upper and lower contact surfaces.
piece('Patin_056',[(0,.168,.146,.008),(.004,.184,.162,.008),(.050,.184,.162,.008),(.056,.168,.146,.008)])
piece('Patin_108',[(0,.168,.146,.008),(.005,.184,.162,.008),(.102,.176,.154,.008),(.108,.158,.138,.008)])
# All source variants share an immutable author atlas and an identity origin.
bpy.ops.object.select_all(action='DESELECT')
for o in objs:o.select_set(True)
bpy.context.view_layer.objects.active=objs[0]
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Assises-Etabli-V3.blend'))
bpy.ops.export_scene.gltf(filepath=str(out/'assises-etabli-v3.glb'),export_format='GLB',use_selection=True,export_yup=True,export_apply=True,export_texcoords=True,export_normals=True,export_materials='EXPORT')
print('ASSISES',len(objs),sum(len(o.data.polygons) for o in objs),[o.name for o in objs])
