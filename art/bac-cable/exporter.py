"""Bac texturé, coords monde glTF X transversal, Y haut, Z descente du câble."""
from pathlib import Path
from math import cos,sin,tau
import random,bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.unit_settings.system='METRIC'
mat=bpy.data.materials.new('Bac : miel, bronze, schiste');mat.use_nodes=True;mat.use_backface_culling=False
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.92
im=mat.node_tree.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(str(D/'textures/bac-web.jpg'));im.image.pack();im.image.filepath='//textures/bac-web.jpg'
mat.node_tree.links.new(im.outputs['Color'],bs.inputs['Base Color'])
def b2g(p):return (p[0],-p[2],p[1])
def uv(k,u,v):return ((k%4+.031+.938*u)/4,1-(k//4+.050+.90*(1-v))/3)
def member(meshes,start,end,u,v,rings,tiles):
    a=Vector(start);d=Vector(end)-a;u=Vector(u);v=Vector(v)
    n=len(rings[0]);points=[a+d*i+u*x+v*y for i,ring in enumerate(rings) for x,y in ring]
    sides=[]
    for j in range(n):
        q=(j+1)%n;k=tiles[j%len(tiles)]
        band=.08+.27*(j%3);t=min(.98,band+.30)
        sides.append(((j,q,q+n,j+n),k,[(0,band),(0,t),(1,t),(1,band)]))
    limits=[max(abs(r[j]) for ring in rings for r in ring) for j in range(2)]
    cap=lambda ring:[(.5+.44*x/limits[0],.5+.44*y/limits[1]) for x,y in ring]
    sides += [(tuple(reversed(range(n))),4,cap(rings[0])[::-1]),(tuple(range(n,2*n)),4,cap(rings[1]))]
    meshes.append((points,sides))
def bevel(a,b,j=.23):
    return [(-a,-b*(1-j)),(-a*(1-j),-b),(a*(1-j),-b),(a,-b*(1-j)),(a,b*(1-j)),(a*(1-j),b),(-a*(1-j),b),(-a,b*(1-j))]
def rect(a,b):return [(-a,-b),(a,-b),(a,b),(-a,b)]
def radial(a,n):return [(a*cos(tau*j/n),a*sin(tau*j/n)) for j in range(n)]
def pole(meshes,a,b,r1,r2,t,n=5):
    d=(Vector(b)-Vector(a)).normalized();u=d.orthogonal().normalized();v=d.cross(u)
    member(meshes,a,b,u,v,[radial(r1,n),radial(r2,n)],[t])
def bake(name,parts):
    p=[];f=[];tex=[]
    for vs,faces in parts:
        off=len(p);p.extend(b2g(v) for v in vs)
        for ids,k,coords in faces:
            f.append(tuple(off+i for i in ids));tex.append([uv(k,u,v) for u,v in coords])
    g=bpy.data.meshes.new(name);g.from_pydata(p,[],f);g.update();g.materials.append(mat)
    layer=g.uv_layers.new(name='Atlas')
    for poly,coords in zip(g.polygons,tex):
        for li,co in zip(poly.loop_indices,coords):layer.data[li].uv=co
    o=bpy.data.objects.new(name,g);sc.collection.objects.link(o);o.select_set(True)
    g.calc_loop_triangles();print(name,len(g.loop_triangles))
    return o

bits=[]
# Fond sur cinq petites planches horizontales ; les fentes laissent le fond lisible en vue de dessus.
for i in range(5):
    z=(i-2)*.131
    a,b=rect(.057,.065),rect(.057,.064)
    member(bits,(-.524,-.200,z),(.524,-.200,z),(0,0,1),(0,-1,0),[a,b],[3,3,3,2])
for j in range(3):
    y=-.125+j*.143
    h=(.052,.049,.048)[j]
    for sign in (-1,1):
        a,b=bevel(.033,h),bevel(.032,h)
        member(bits,(-.520,y,.325*sign),(.519,y,.325*sign),(0,0,1),(0,-1,0),[a,b],[0,1,1,1,0,2,2,0])
        a,b=bevel(.031,h),bevel(.031,h,.26)
        member(bits,(.497*sign,y,-.315),(.497*sign,y,.315),(1,0,0),(0,1,0),[a,b],[0,1,1,1,0,2,2,0])
for sign in (-1,1):
    for side in (-1,1):
        x,z=.443*sign,.338*side
        a,b=rect(.046,.047),rect(.044,.045)
        member(bits,(x,-.240,z),(x,.26,z),(1,0,0),(0,0,-1),[a,b],[1,1,0,0])
        pole(bits,(x,.23,z),(.068*sign,.555,0),.028,.027,5,5)
# Axe déjà situé à Y=.57 et Z=0, reste aligné sur le câble à Y=.58 (ni crochet nouveau, ni amplitude).
pole(bits,(-.14,.57,0),(.14,.57,0),.101,.101,6,8)
for side in (-1,1):
    pole(bits,(.14*side,.57,0),(.17*side,.57,0),.126,.128,11,8)
    pole(bits,(.17*side,.57,0),(.184*side,.57,0),.066,.066,6,6)
basket=bake('Basket',bits)
bounds=[
  ((-.38844,-.05315,-.28030),(-.03156,.13315,.02030)),
  ((.03409,-.05874,-.31956),(.34591,.13874,.05956)),
  ((-.35289,-.01332,-.04139),(-.06711,.19532,.32139)),
  ((.01286,-.01891,-.07059),(.36714,.20091,.35059)),
]
def rock(i,ends):
    # Chaque pierre occupe sa propre enveloppe du jeu ; aucun déplacement de pile, même pour 1 seule.
    rng=random.Random(44471+i);n=6;p=[];faces=[]
    phases=(.08,.44,.77,.32)
    for k in range(3):
        for j in range(n):
            angle=phases[i]+j*tau/n+rng.uniform(-.11,.11)
            r=(.68,1.0,.67)[k]*rng.uniform(.86,1.14)
            # Une cassure sur un coin et une surface inclinée, pas de sommet globulaire.
            y=(.11,.42,.84)[k]+.107*cos(angle-.22)+rng.uniform(-.064,.048)
            p.append((r*cos(angle)+(.08*i-.21)*k/2,y,-r*sin(angle)+.035*k))
    lo,hi=ends
    mn=[min(v[j] for v in p) for j in range(3)];mx=[max(v[j] for v in p) for j in range(3)]
    p=[tuple(lo[j]+(v[j]-mn[j])/(mx[j]-mn[j])*(hi[j]-lo[j]) for j in range(3)) for v in p]
    k0=(7,9,10,7)[i]
    for k in (0,1):
        for j in range(n):
            q=(j+1)%n;w=(.09+.13*(j%4))
            faces.append(((k*n+j,k*n+q,(k+1)*n+q,(k+1)*n+j),k0,[(w,.22+k*.22),(w+.28,.18+k*.22),(w+.26,.53+k*.20),(w,.57+k*.20)]))
    cap=[(.50+.42*cos(tau*j/n),.50+.42*sin(tau*j/n)) for j in range(n)]
    faces += [(tuple(reversed(range(n))),9,cap[::-1]),(tuple(range(2*n,3*n)),8,cap)]
    return bake('Stone'+str(i+1),[(p,faces)])
for i,e in enumerate(bounds):rock(i,e)
bpy.context.view_layer.objects.active=basket
sc['Contrat']='Origine caisse et pierres à zéro. X transversal et Z descente. Aucun mouvement indépendant ni nouveau point d’accrochage.'
sc['Planche privée SHA-256']='6e3db86567a790ae660a95bb0a0659ae3e7ff4dd29231f773a7fbb9ab875139a'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Bac.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'Bac.glb'),export_format='GLB',use_selection=True,
    export_yup=True,export_skins=False,export_animations=False,export_vertex_color='NONE')
