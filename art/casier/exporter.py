"""Formes de la planche interne ; origine au sol et poignée vers l'avant (+Z en jeu)."""
from pathlib import Path
from math import sin,cos,tau
import hashlib,bpy,bmesh
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
v=[]; f=[]; uv=[]
def atlas(k,x,y):
    return ((k%4+.026+.948*x)/4,1-(k//4+.026+.948*(1-y))/2)
def part(points,faces):
    o=len(v);v.extend(points)
    for ids,tone,coords in faces:
        f.append([o+j for j in ids]);uv.append([atlas(tone,*p) for p in coords])
Q=[(0,0),(1,0),(1,1),(0,1)]
U=[(.08,0),(.92,0),(1,.08),(1,.92),(.92,1),(.08,1),(0,.92),(0,.08)]
def timber(x,y,z,w,d,h,k,b=.027,tilt=0,top=None):
    a=w/2;c=d/2;b=min(b,a*.85,c*.85)
    ring=[(-a+b,-c),(a-b,-c),(a,-c+b),(a,c-b),(a-b,c),(-a+b,c),(-a,c-b),(-a,-c+b)]
    points=[(x+u,y+wz,z+zz+tilt*wz) for zz in (0,h) for u,wz in ring]
    fs=[(tuple(reversed(range(8))),k,U[::-1]),(tuple(range(8,16)),k if top is None else top,U)]
    for j in range(8):
        n=(j+1)%8
        fs.append(((j,n,n+8,j+8),k if j in (0,2,4,6) else (5 if k in (0,1,6) else k),Q))
    part(points,fs)
# Deux patins, trois rangs de bois et leurs chants réellement visibles.
for x,k in ((-.36,0),(.35,6)):timber(x,0,0,.142,.74,.075,k,.032)
for i,(w,d,k) in enumerate(((1.00,.64,0),(1.025,.657,1),(1.034,.671,6))):
    timber((i-1)*.006,0,.074+i*.126,w,d,.121,k,.042, .010*(i-1))
# Cadres des faces ; deux renforts avant, deux arrière, épaisseur irrégulière.
for y in (-.34,.34):
    for x in (-.36,.355):
        timber(x,y,.068,.087,.038,.391,1,.012)
# Couvercle et toile ; pente discrète et corde sous la poignée.
timber(0,0,.447,1.116,.709,.132,1,.060,-.094)
timber(-.02,0,.581,.970,.594,.016,2,.057,-.094)
timber(0,-.367,.356,.151,.033,.100,3,.023)
def rope():
    points=[];faces=[]
    for j in range(10):
        a=tau*j/10
        for k in range(5):
            p=tau*k/5; d=.042+cos(p)*.009
            points.append((cos(a)*d,-.397+sin(p)*.009,.411+sin(a)*d*.71))
    for j in range(10):
        for k in range(5):
            n=(j+1)%10;m=(k+1)%5
            faces.append(((j*5+k,n*5+k,n*5+m,j*5+m),4,Q))
    part(points,faces)
rope()
mesh=bpy.data.meshes.new('Patins, lames, couvercle toilé et poignée');mesh.from_pydata(v,[],f);mesh.update()
layer=mesh.uv_layers.new(name='Atlas')
for polygon,coords in zip(mesh.polygons,uv):
    for loop,p in zip(polygon.loop_indices,coords):layer.data[loop].uv=p
bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
mat=bpy.data.materials.new('Bois de grève et toile ocre');mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.92
im=mat.node_tree.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(str(D/'textures/casier-web.jpg'));im.image.pack();im.image.filepath='//textures/casier-web.jpg'
mat.node_tree.links.new(im.outputs['Color'],bs.inputs['Base Color'])
mesh.materials.append(mat)
obj=bpy.data.objects.new('RetreatCrate',mesh);sc.collection.objects.link(obj)
obj.select_set(True);bpy.context.view_layer.objects.active=obj
mesh.calc_loop_triangles()
print('Métriques:',len(mesh.loop_triangles),'tris | dimensions',list(obj.dimensions))
sc['Planche privée SHA-256']=hashlib.sha256((D/'planche.svg').read_bytes()).hexdigest()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Casier.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'Casier.glb'),export_format='GLB',use_selection=True,
    export_yup=True,export_skins=False,export_animations=False,export_vertex_color='NONE')
