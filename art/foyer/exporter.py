"""Gabarit du foyer Rivage : neuf pierres, trois bûches et un lit sombre. Aucune flamme."""
from pathlib import Path
from math import cos,sin,tau
import random,bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.unit_settings.system='METRIC'
mat=bpy.data.materials.new('Foyer : ardoise, craie et charbon');mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.99
im=mat.node_tree.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(str(D/'textures/foyer-web.jpg'));im.image.pack();im.image.filepath='//textures/foyer-web.jpg'
mat.node_tree.links.new(im.outputs['Color'],bs.inputs['Base Color'])
def b2g(p):return (p[0],-p[2],p[1])
def uv(k,u,v):return ((k%4+.031+.938*u)/4,1-(k//4+.050+.90*(1-v))/3)
bits=[]
def quad(p,k,u0,v0,u1,v1):
    return (p,k,[(u0,v0),(u1,v0),(u1,v1),(u0,v1)])
def stone(i):
    rng=random.Random(78542+i);a=i*tau/9;n=7
    x,z=.58*cos(a),.58*sin(a)
    h=.21+i%3*.036
    p=[];faces=[]
    stations=[(-.83,.59),(-.25,.95),(.45,.88),(.86,.62)]
    ridge=[rng.uniform(-.09,.09) for j in range(n)]
    yaw=i*.35
    for k,(rise,r) in enumerate(stations):
        for j in range(n):
            angle=tau*j/n+yaw+ridge[j]+rng.uniform(-.072,.072)
            rj=r*rng.uniform(.90,1.04)
            dx=(k-1)*.008*sin(i*1.6)+.012*cos(i)*int(k==3)
            dz=(k-1)*.008*cos(i*1.6)+.009*sin(i)*int(k==3)
            xx=x+(rj*.242*cos(angle))+dx
            zz=z-(rj*.231*sin(angle))+dz
            risej=rise if k==0 else rise+ridge[j]-rng.uniform(0,.12 if k==3 else .06)
            yy=max(-.09905,min(.37751,.135+risej*h))
            p.append((max(-.78585,min(.80863,xx)),yy,max(-.79525,min(.79525,zz))))
    for k in (0,1,2):
        for j in range(n):
            q=(j+1)%n;idx=(i+j)%3
            k0=[(0,0,5),(0,1,5),(1,5,11)][k][idx]
            v0=.07+k*.27;v1=v0+.27
            faces.append(((k*n+j,k*n+q,(k+1)*n+q,(k+1)*n+j),k0,[(.06,v0),(.93,v0),(.94,v1),(.12,v1)]))
    cap=[(.50+.42*cos(tau*j/n),.50+.42*sin(tau*j/n)) for j in range(n)]
    faces += [(tuple(reversed(range(n))),0,cap[::-1]),(tuple(range(3*n,4*n)),(2,3,2,4,2,3,4,3,2)[i],cap)]
    bits.append((p,faces))
for i in range(9):stone(i)
def log(i):
    rng=random.Random(817+i);n=6;a=i*tau/6+[-.10,.055,-.22][i]
    x,z=.41*cos(a),.41*sin(a)
    shift=[-.024,.018,-.003][i]
    left=Vector((-x,.156+shift,-z));d=Vector((x,.215+shift,z))-left
    u=d.normalized().orthogonal().normalized();v=d.normalized().cross(u)
    rings=[(.0,.084),(.19,.084),(.81,.074),(1,.072)]
    p=[];faces=[]
    for k,(f,r) in enumerate(rings):
        for j in range(n):
            angle=tau*j/n+.05*i;radius=r*rng.uniform(.91,1.01)
            fj=f
            if k in (0,len(rings)-1):fj=f+(.017 if k==0 else -.017)*rng.random()
            p.append(left+d*fj+u*(radius*cos(angle))+v*(radius*sin(angle)))
    for k in range(len(rings)-1):
        for j in range(n):
            q=(j+1)%n
            tone=7 if k in (0,len(rings)-2) and j in (0,2,3,5) else 6
            faces.append(((k*n+j,k*n+q,(k+1)*n+q,(k+1)*n+j),tone,[(.02,.08+.14*j),(.02,.18+.14*j),(.98,.18+.14*j),(.98,.08+.14*j)]))
    cap=[(.50+.42*cos(tau*j/n),.50+.42*sin(tau*j/n)) for j in range(n)]
    faces += [(tuple(reversed(range(n))),8,cap[::-1]),(tuple(range(3*n,4*n)),8,cap)]
    bits.append((p,faces))
for i in range(3):log(i)
ash=[];ashFaces=[];nn=10
for i in range(nn):
    a=tau*i/nn
    ash.append((.490*cos(a),.028,-.490*sin(a)))
for i in range(nn):
    a=tau*i/nn
    ash.append(((.444+.021*sin(i*1.29))*cos(a),.10+.014*sin(i*.91),-(.444+.012*sin(i*1.29))*sin(a)))
for j in range(nn):
    q=(j+1)%nn
    ashFaces.append(quad((j,q,q+nn,j+nn),9,.12,.17,.89,.73))
cap=[(.50+.442*cos(tau*j/nn),.50+.442*sin(tau*j/nn)) for j in range(nn)]
ashFaces += [(tuple(reversed(range(nn))),9,cap[::-1]),(tuple(range(nn,2*nn)),10,cap)]
bits.append((ash,ashFaces))
verts=[];polys=[];atlas=[]
for ps,fs in bits:
    off=len(verts);verts.extend(b2g(v) for v in ps)
    for ids,k,coords in fs:
        polys.append(tuple(off+i for i in ids));atlas.append([uv(k,u,v) for u,v in coords])
geo=bpy.data.meshes.new('9 pierres · 3 bûches · lit de cendres');geo.from_pydata(verts,[],polys);geo.update();geo.materials.append(mat)
uvs=geo.uv_layers.new(name='Atlas')
for p,us in zip(geo.polygons,atlas):
    for li,co in zip(p.loop_indices,us):uvs.data[li].uv=co
o=bpy.data.objects.new('Hearth',geo);sc.collection.objects.link(o);o.select_set(True);bpy.context.view_layer.objects.active=o
geo.calc_loop_triangles();print(o.name,len(geo.loop_triangles))
sc['Contrat']='Origine sol, neuf pierres autour du rayon 0.58. Pas de flamme, pas de rouge peint, pas d’émission.'
sc['Planche privée SHA-256']='9021789bbd3be1fc5f33b47f3bac37c94a11a3688ef12aa7fa0e8e5dcee66948'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Foyer.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'Foyer.glb'),export_format='GLB',use_selection=True,
    export_yup=True,export_skins=False,export_animations=False,export_vertex_color='NONE')
