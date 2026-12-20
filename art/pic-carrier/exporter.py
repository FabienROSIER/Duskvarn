"""Blender 4.3 : pic à silhouette asymétrique ; origine dans Grip_R, manche +Y glTF."""
from pathlib import Path
from math import cos,sin,tau
import bpy

D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
mat=bpy.data.materials.new('Pic · frêne, cuir et acier mat')
mat.use_nodes=True
bs=mat.node_tree.nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.79
bs.inputs['Specular IOR Level'].default_value=.27
im=mat.node_tree.nodes.new('ShaderNodeTexImage')
im.image=bpy.data.images.load(str(D/'textures/pic-web.jpg'))
im.image.pack()
im.image.filepath='//textures/pic-web.jpg'
mat.node_tree.links.new(im.outputs['Color'],bs.inputs['Base Color'])
verts,faces,tiles=[],[],[]
def vert(x,y,z):
    # Local +Y along shaft; roll the head toward the profile of the raised grip.
    a=.93;b=.36756
    verts.append((a*x-b*z,-b*x-a*z,y))
    return len(verts)-1
def face(ids,k,coords):
    faces.append(tuple(ids));tiles.append((k,coords))
def tube(rows,tileset,n=8):
    rings=[[vert(radius*cos(tau*i/n),y,.89*radius*sin(tau*i/n)) for i in range(n)] for y,radius in rows]
    uv=[(.5+.43*cos(tau*i/n),.5+.43*sin(tau*i/n)) for i in range(n)]
    face(rings[0],tileset[0],uv)
    for k,(lo,hi) in enumerate(zip(rings,rings[1:])):
        for i in range(n):
            j=(i+1)%n
            face((hi[i],hi[j],lo[j],lo[i]),tileset[(i+k)%len(tileset)],[(.05,.94),(.93,.94),(.93,.05),(.05,.05)])
    face(rings[-1][::-1],tileset[-1],uv[::-1])
tube([(-.18,.026),(-.161,.036),(-.108,.039),(-.064,.034),(.08,.032),(.40,.031),(.536,.039),(.587,.033)],[0,0,1,0])
# Extra leather around the actual grab, not a second phantom handhold.
tube([(-.064,.035),(-.057,.039),(.069,.038),(.083,.033)],[2,2,2,3,2,2,2,2])
for y in [-.054,-.032,-.01,.012,.034,.056]:
    tube([(y,.039),(y+.003,.041),(y+.006,.039)],[2,3,2,2,2,2,3,2])
# Section lengths describe a squat adze heel at left and the long broken point at right.
profile=[(-.224,.502,.522,.029),(-.192,.497,.551,.042),(-.10,.514,.571,.043),
         (-.054,.517,.587,.052),(.056,.514,.586,.051),(.142,.507,.560,.044),
         (.222,.477,.533,.031),(.303,.446,.483,.020),(.374,.395,.414,.007),(.391,.391,.399,.004)]
sections=[]
for x,lo,hi,z in profile:
    v=(hi-lo)*.22
    sections.append([vert(x,lo,0),vert(x,lo+v,z*.78),vert(x,hi-v,z),vert(x,hi,z*.55),vert(x,hi,-z*.55),vert(x,hi-v,-z),vert(x,lo+v,-z*.78)])
bounds=[(.12,.10),(.50,.03),(.88,.16),(.93,.50),(.72,.89),(.30,.89),(.08,.50)]
face(sections[0][::-1],7,bounds[::-1])
for k,(a,b) in enumerate(zip(sections,sections[1:])):
    for i in range(7):
        j=(i+1)%7
        idx=[6,5,6,6,5,7,4][i] if k>=5 or k<=1 else [4,5,7,6,7,5,4][i]
        face((a[i],a[j],b[j],b[i]),idx,[(.03,.10),(.92,.10),(.92,.90),(.03,.90)])
face(sections[-1],6,bounds)

mesh=bpy.data.meshes.new('Pic : manche, poignée et tête')
mesh.from_pydata(verts,[],faces);mesh.materials.append(mat);mesh.update()
# Recalculate outward normals for the closed pieces before the texture projection.
import bmesh
bm=bmesh.new();bm.from_mesh(mesh)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
layer=mesh.uv_layers.new(name='Atlas')
for poly,(tile,coords) in zip(mesh.polygons,tiles):
    for li,(u,v) in zip(poly.loop_indices,coords):
        layer.data[li].uv=((tile%4+.025+.95*u)/4,1-(tile//4+.025+.95*(1-v))/2)
obj=bpy.data.objects.new('PicCarrier',mesh)
sc.collection.objects.link(obj)
obj.select_set(True);bpy.context.view_layer.objects.active=obj
mesh.calc_loop_triangles()
assert len(mesh.loop_triangles)<=1000
print('PIC_TRIANGLES',len(mesh.loop_triangles))
bpy.ops.wm.save_as_mainfile(filepath=str(D/'PicCarrier.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'../../src/assets/pic-carrier.glb'),export_format='GLB',use_selection=True,export_yup=True)
