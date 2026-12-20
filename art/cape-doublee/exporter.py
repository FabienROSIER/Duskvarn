"""Blender 4.3. Rebuild a light lined shoulder cloth in the Naufragé bind space."""
from pathlib import Path
from math import cos,sin,pi,exp
import bpy
import bmesh

D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
mat=bpy.data.materials.new('Cape doublée · toile passée, ourlet de lin')
mat.use_nodes=True
p=mat.node_tree.nodes.get('Principled BSDF')
p.inputs['Roughness'].default_value=.94
p.inputs['Specular IOR Level'].default_value=.21
im=mat.node_tree.nodes.new('ShaderNodeTexImage')
im.image=bpy.data.images.load(str(D/'textures/cape-web.jpg'))
im.image.pack()
im.image.filepath='//textures/cape-web.jpg'
mat.node_tree.links.new(im.outputs['Color'],p.inputs['Base Color'])
mat.use_backface_culling=True
N=28
verts,faces,uvs=[],[],[]
def vert(p):
    verts.append(p)
    return len(verts)-1
def face(ids,coords):
    faces.append(ids)
    uvs.append(coords)
def ellipse(a,rx,ry):
    c,s=cos(a),sin(a)
    return rx*(1 if c>=0 else -1)*abs(c)**.88, ry*(1 if s>=0 else -1)*abs(s)**.88
def lobe(a,center):
    d=(a-center+pi)%(2*pi)-pi
    return exp(-(d/.27)**2)

# Edge is broad enough to read when wet. Only the anatomical left has a short
# pointed extension; the back-center cut clears the pack and its rope.
base=[
    (1.879,.235,.190),(1.835,.298,.228),(1.767,.362,.256),
    (1.702,.432,.282),(1.644,.476,.300),(1.611,.479,.302),
]
fractions=[.02,.16,.36,.57,.80,.919]
loops=[]
for inner in (False,True):
    rings=[]
    for j,(z,rx,ry) in enumerate(base):
        ring=[]
        down=j/(len(base)-1)
        for i in range(N):
            a=2*pi*i/N
            x,y=ellipse(a,rx-(.019 if inner else 0),ry-(.017 if inner else 0))
            front=max(0.,-sin(a))
            back=max(0.,sin(a))
            left=max(0.,cos(a))
            # The central rear lifts out of the pack's footprint, not through its flap.
            y-=back**3*.068
            h=z+.021*sin(a*2)*down+.20*back**7*down
            if a>pi: h-=.13*lobe(a,5.63)*down**2
            if a<pi: h-=.11*lobe(a,.61)*down**2
            x-=.051*left*(front+back)*down**2
            h+=.026*front**6*down
            if inner:h-=.013
            ring.append(vert((x,y+.010,h)))
        rings.append(ring)
    loops.append(rings)
def uv(i,j,inner):
    return ((.896+.08*i/N if inner else .02+.82*i/N),1-fractions[j])
for inner,rings in zip((False,True),loops):
    for k in range(len(rings)-1):
        for i in range(N):
            j=(i+1)%N
            ids=[rings[k][i],rings[k+1][i],rings[k+1][j],rings[k][j]]
            coords=[uv(i,k,inner),uv(i,k+1,inner),uv(i+1,k+1,inner),uv(i+1,k,inner)]
            face(ids[::-1] if inner else ids,coords[::-1] if inner else coords)
for k,line in [(0,.12),(len(base)-1,.105)]:
    for i in range(N):
        j=(i+1)%N
        ids=[loops[0][k][i],loops[0][k][j],loops[1][k][j],loops[1][k][i]]
        coords=[(.02+.82*i/N,line),(.02+.82*(i+1)/N,line),(.02+.82*(i+1)/N,line+.059),(.02+.82*i/N,line+.059)]
        face(ids[::-1] if k else ids,coords[::-1] if k else coords)
mesh=bpy.data.meshes.new('Surpièce de pluie')
mesh.from_pydata(verts,[],faces)
mesh.materials.append(mat)
mesh.update()
bm=bmesh.new()
bm.from_mesh(mesh)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bm.to_mesh(mesh)
bm.free()
layer=mesh.uv_layers.new(name='Atlas')
for poly,coords in zip(mesh.polygons,uvs):
    for i,pair in zip(poly.loop_indices,coords):
        layer.data[i].uv=pair
    poly.use_smooth=True
obj=bpy.data.objects.new('CapeDoublee',mesh)
sc.collection.objects.link(obj)
obj.select_set(True)
bpy.context.view_layer.objects.active=obj
mesh.calc_loop_triangles()
assert len(mesh.loop_triangles)<=750
print('CAPE_TRIANGLES',len(mesh.loop_triangles))
bpy.ops.wm.save_as_mainfile(filepath=str(D/'CapeDoublee.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'../../src/assets/cape-doublee.glb'),export_format='GLB',use_selection=True,export_yup=True)
