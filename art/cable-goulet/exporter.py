"""Vraie pièce Blender éditable de câble, d'après planche commit 957372ad. Jamais de génération de maillage dans le jeu."""
from pathlib import Path
import hashlib,math,bpy
D=Path(__file__).resolve().parent
assert hashlib.sha256((D/'planche-originale.png').read_bytes()).hexdigest()=='ef506aa35e260491bc830651bbffbd98eddd70212fbe2ece27d6e6b7486bc1d2'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.unit_settings.system='METRIC'
mat=bpy.data.materials.new('Chanvre sombre · pigments Goulet');mat.use_nodes=True;mat.use_backface_culling=True
nodes=mat.node_tree.nodes;bs=nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.92
tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(D/'textures/cable-web.jpg'));tex.image.pack();tex.image.filepath='//textures/cable-web.jpg'
mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
# Local Z in Blender becomes +Y in exported glTF. Eight-facet profile, identical
# circular envelope across repeats, shallow twisting facets and painterly fibres.
R=.023;rings=2;N=8;V=[];F=[];UV=[]
for i in range(rings):
    t=i/(rings-1)
    for j in range(N):
        th=2*math.pi*j/N+math.pi*t/4
        r=R*(.94+.06*math.cos(3*th-4*math.pi*t))
        V.append((r*math.cos(th),r*math.sin(th),t-.5))
def face(indices,uv):F.append(indices);UV.append(uv)
for i in range(rings-1):
    for j in range(N):
        k=(j+1)%N;v0=i/(rings-1);v1=(i+1)/(rings-1);u0=j/N;u1=(j+1)/N
        face((i*N+j,i*N+k,(i+1)*N+k,(i+1)*N+j),[(u0,v0),(u1,v0),(u1,v1),(u0,v1)])
def cap(ids):return [(.5+V[j][0]*10,.5+V[j][1]*10) for j in ids]
bottom=tuple(reversed(range(N)));top=tuple(range((rings-1)*N,rings*N));face(bottom,cap(bottom));face(top,cap(top))
mesh=bpy.data.meshes.new('SegmentChanvre');mesh.from_pydata(V,[],F);mesh.update();mesh.materials.append(mat)
uv=mesh.uv_layers.new(name='AtlasChanvre')
for poly,coords in zip(mesh.polygons,UV):
    for li,xy in zip(poly.loop_indices,coords):uv.data[li].uv=xy
obj=bpy.data.objects.new('Segment',mesh);scene.collection.objects.link(obj);obj.select_set(True);bpy.context.view_layer.objects.active=obj
mesh.calc_loop_triangles();assert len(mesh.loop_triangles)==28
scene['Planche Git avant modèle']='957372ad8778c8d19425d842d38c4cc2f33eaf42';scene['Planche SHA256']='ef506aa35e260491bc830651bbffbd98eddd70212fbe2ece27d6e6b7486bc1d2';scene['Contrat']='Segment unique, Y glTF longitudinal 1 m, rayon maximal .023 m, 28 triangles ; instances sur Sag natif.'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Cable.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'Cable.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
