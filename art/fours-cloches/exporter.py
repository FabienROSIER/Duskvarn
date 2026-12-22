"""Fours des Cloches, maillages originaux éditables. Toutes positions en repère GLB (X,Y,Z), Y haut.
Chaque pièce est un mesh indépendant, origine (0,0,0), un atlas. Aucun collider ni script de jeu.
"""
from pathlib import Path
from math import sin,cos,pi,tau
import bpy,bmesh,random
from mathutils import Vector
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.unit_settings.system='METRIC'
mat=bpy.data.materials.new('Fours · pierre brûlée, fer et bois');mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.94
im=mat.node_tree.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(str(D/'textures/fours-web.jpg'));im.image.pack();im.image.filepath='//textures/fours-web.jpg'
mat.node_tree.links.new(im.outputs['Color'],bs.inputs['Base Color'])
def b2g(p):return (p[0],-p[2],p[1])
def uv(k,u,v):return ((k%4+.035+.93*u)/4,1-(k//4+.045+.91*(1-v))/4)
class Builder:
    def __init__(self):self.verts=[];self.faces=[];self.uvs=[]
    def add(self,ps,faces,k):
        off=len(self.verts);self.verts.extend(b2g(v) for v in ps)
        for f in faces:
            tile=k if isinstance(k,int) else k[len(self.faces)%len(k)]
            self.faces.append(tuple(off+i for i in f))
            us=[(.05,.05),(.95,.05),(.95,.95),(.05,.95)] if len(f)==4 else [(0.5+.45*cos(tau*j/len(f)),.5+.45*sin(tau*j/len(f))) for j in range(len(f))]
            self.uvs.append([uv(tile,u,v) for u,v in us])
    def block(self,c,size,k,angle=0,chamfer=.12):
        # thin bevel rings form irregular facets, not subdivision.
        x,y,z=size;hx,hz=x/2,z/2;cut=min(hx,hz)*chamfer
        loop=[(-hx+cut,-hz),(hx-cut,-hz),(hx,-hz+cut),(hx,hz-cut),(hx-cut,hz),(-hx+cut,hz),(-hx,hz-cut),(-hx,-hz+cut)]
        pts=[]
        for yy,r in [(-y/2,1),(y/2,.91)]:
            for a,b in loop:pts.append((c[0]+r*(a*cos(angle)+b*sin(angle)),c[1]+yy,c[2]+r*(-a*sin(angle)+b*cos(angle))))
        faces=[tuple(range(8)),tuple(range(15,7,-1))]
        for j in range(1):
            for i in range(8):
                q=(i+1)%8;faces.append((j*8+i,(j+1)*8+i,(j+1)*8+q,j*8+q))
        self.add(pts,faces,k)
    def beam(self,a,b,width,depth,k):
        a,b=Vector(a),Vector(b);d=(b-a).normalized();u=d.cross(Vector((0,0,1)))
        if u.length<.05:u=d.cross(Vector((1,0,0)))
        u.normalize();v=d.cross(u)
        ps=[]
        for end in (a,b):
            for x,z in [(-1,-1),(1,-1),(1,1),(-1,1)]:ps.append(end+u*(x*width/2)+v*(z*depth/2))
        self.add(ps,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],k)
    def wedge(self,profile,z0,z1,k):
        n=len(profile);p=[(x,y,z) for z in (z0,z1) for x,y in profile]
        faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]
        for i in range(n):j=(i+1)%n;faces.append((i,j,j+n,i+n))
        self.add(p,faces,k)
    def mesh(self,name):
        g=bpy.data.meshes.new(name+' · atlas');g.from_pydata(self.verts,[],self.faces);g.update();g.materials.append(mat)
        l=g.uv_layers.new(name='Atlas')
        for f,us in zip(g.polygons,self.uvs):
            for i,c in zip(f.loop_indices,us):l.data[i].uv=c
        # Correct winding on each disconnected, closed component, preserving UV corners.
        bm=bmesh.new();bm.from_mesh(g);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(g);bm.free()
        o=bpy.data.objects.new(name,g);sc.collection.objects.link(o);o.select_set(True);g.calc_loop_triangles()
        coords=[(v.co.x,v.co.z,-v.co.y) for v in g.vertices];lo=[round(min(v[i] for v in coords),5) for i in range(3)];hi=[round(max(v[i] for v in coords),5) for i in range(3)]
        print('CONTRAT',name,len(g.loop_triangles),lo,hi)
        return o

# Four en pierre noircie, bouche en plein cintre réellement creuse vers +Z.
f=Builder();f.block((0,.09,0),(1.54,.18,1.22),(0,1,2),chamfer=.25)
rng=random.Random(954)
for h,y in enumerate([.31,.54,.77,.99]):
    size=.27 if h<3 else .22
    for side in (-1,1):
        for z in [-.39,-.07,.27]:
            f.block((side*(.57-h*.018),y,z),(size,.21,.33),(0,1,2),rng.uniform(-.06,.06),.24)
    for x in [-.32,0,.32]:
        f.block((x,y,-.47),(.35,.21,.27),(0,1),rng.uniform(-.07,.07),.19)
# rear soot chamber, floor; no illuminated oven without work.
f.block((0,.17,.13),(.81,.12,.87),3,chamfer=.16)
f.block((0,.51,-.24),(.64,.58,.14),3)
for side in (-1,1):
    for y in (.31,.53):
        f.block((side*.49,y,.47),(.30,.21,.24),(0,1),side*.015,.18)
for i in range(7):
    a0=i*pi/7+.025;a1=(i+1)*pi/7-.025
    p=[(.35*cos(a0),.55+.35*sin(a0)),(.63*cos(a0),.55+.63*sin(a0)),(.63*cos(a1),.55+.63*sin(a1)),(.35*cos(a1),.55+.35*sin(a1))]
    f.wedge(p,.31,.60,(0,1,2))
# crown slabs; back chimney retained low, soot cap and inset void.
for x in [-.35,.03,.35]:f.block((x,1.14,-.12),(.39,.17,.75),(0,1,2),rng.uniform(-.06,.06),.22)
for x,z,sx,sz in [(-.22,-.27,.14,.46),(.22,-.27,.14,.46),(0,-.48,.46,.13),(0,-.06,.46,.13)]:
    f.block((x,1.31,z),(sx,.20,sz),(0,1,3),0,.15)
f.mesh('Furnace')

# Enclume à bec net, chêne fendu, plat de frappe clair.
a=Builder()
a.block((0,.20,0),(.66,.40,.65),(4,5,12),.04,.26);a.block((0,.405,0),(.64,.06,.65),5,.04,.14)
a.block((0,.47,0),(.62,.10,.46),8);a.block((0,.57,0),(.40,.13,.33),7)
a.wedge([(-.31,.69),(-.23,.57),(.28,.59),(.55,.65),(.64,.78),(-.31,.78)],-.19,.19,(7,8))
# Bec véritable : section large au plateau, puis pointe sur l'axe du marteau.
a.add([(-.31,.62,-.18),(-.31,.78,-.18),(-.31,.78,.18),(-.31,.62,.18),(-.67,.70,-.025),(-.67,.75,-.025),(-.67,.75,.025),(-.67,.70,.025)],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],(7,8,15))
a.block((.09,.795,0),(.78,.045,.36),15,0,.08)
a.mesh('Anvil')

def rod(b,ps,w,k):
    for i in range(len(ps)-1):b.beam(ps[i],ps[i+1],w,w*.72,k)
for i,(x,z) in enumerate([(-.335,-.13),(0,.105),(.34,-.10)]):
    b=Builder();rod(b,[(x-.13,.035,z-.23),(x-.21,.075,z+.04),(x-.05,.055,z+.26),(x+.15,.085,z+.19)],.095,(6,8,7))
    b.mesh('Iron'+str(i+1))
b=Builder();b.block((0,.055,0),(.76,.11,.25),(4,5,12),.11,.22);b.mesh('Slat')

for name,k in [('WorkCold',6),('WorkHot',9)]:
    w=Builder();rod(w,[(-.24,.045,-.1),(-.12,.08,.08),(.20,.05,.12)],.08,k);w.mesh(name)

# Sabots à joues ouvertes, petite paire distincte posée sur l'enclume.
b=Builder()
for x in (-.13,.13):
    b.block((x,.025,0),(.19,.035,.23),(7,8,15),0,.12)
    for side in (-1,1):b.block((x+side*.078,.10,0),(.034,.15,.22),(7,8,15),0,.08)
b.mesh('Pair')

# Abri : ±1.25m entre les deux appuis centraux, ±1m largeur de couverture.
# Les deux hauteurs descendront réellement à +.09 et -.47m relativement au pivot terrain centre (contrat).
def shelter(fixed):
    b=Builder()
    # base des pieds visibles au niveau constaté au site (sous la surface de .04m)
    for z,bottom in ((-1.25,.05),(1.25,-.51)):
        end=1.98 if fixed or z<0 else .92
        bx=0 if fixed or z<0 else -.27
        b.beam((0,bottom,z),(bx,end,z),.19,.20,(4,5,12))
        if fixed and z>0:
            b.block((0,bottom+.035,z),(.32,.08,.30),(7,8,15),0,.08)
            for x in (-.095,.095):b.beam((x,bottom+.06,z),(x,bottom+.49,z),.065,.16,(7,8,15))
    if fixed:
        b.beam((0,2.03,-1.25),(0,2.03,1.25),.15,.16,(4,5))
        for z in [-1.22,-.65,0,.65,1.22]:
            for side in (-1,1):
                b.beam((0,2.06,z),(side*.96,1.76,z),.075,.095,(4,5,12))
        # Overlapping woven runs, complete coverage. Angle comes from y(x), not terrain tilt.
        for side in (-1,1):
            for i in range(4):
                z0=-1.24+.62*i;z1=min(1.25,z0+.67)
                b.add([(0,2.13,z0),(side*.985,1.82,z0+.02),(side*.985,1.82,z1),(0,2.13,z1),
                       (0,2.09,z0),(side*.985,1.78,z0+.02),(side*.985,1.78,z1),(0,2.09,z1)],
                      [(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],(10,11,13))
        b.beam((0,2.15,-1.24),(0,2.15,1.24),.085,.10,5)
    else:
        b.beam((0,1.99,-1.25),(-.36,.98,.98),.16,.16,(4,5))
        for z,side in [(-1.09,-1),(-.55,1),(.26,-1)]:
            y=1.92-(z+1.25)*.36
            b.beam((-.09,y,z),(side*.89,max(.35,y-.74),z+.11),.095,.11,(4,5))
        # Ruined fragments on ground, visibly no full coverage.
        b.add([(-.86,.24,-.56),(-.39,.31,-.42),(-.22,.19,-.04),(-.75,.22,.07),(-.86,.18,-.56),(-.39,.25,-.42),(-.22,.13,-.04),(-.75,.16,.07)],
              [(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],(10,11))
    b.mesh('ShelterFixed' if fixed else 'ShelterBroken')
shelter(False);shelter(True)
# Ancien foyer sous la future couverture : pierres noircies et cendres froides.
b=Builder()
for i in range(8):
    a=tau*i/8;b.block((.30*cos(a),.065,.30*sin(a)),(.19,.13,.16),(0,1,3),a,.25)
b.block((0,.026,0),(.46,.052,.45),3,0,.24)
b.mesh('HearthOld')

# Mur : plaque articulable, face de contact exactement y=0 ; tige verticale de longueur unité.
b=Builder();b.block((0,.035,0),(.18,.07,.18),(7,8,15),0,.18);b.mesh('FootPlate')
b=Builder()
for side in (-1,1):
    b.block((side*.061,.5,0),(.045,1,.16),(7,8,15),0,.12)
b.block((0,.94,0),(.18,.12,.17),(7,8,15),0,.12)
b.mesh('FootStem')

sc['Contrat']='Origine GLB individuelle au sol pour tous les meshes; état et position gérés par le moteur. FootPlate face sol y=0. FootStem longueur 1m. Pas de collision.'
bpy.context.view_layer.objects.active=sc.objects['Furnace']
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Fours.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'Fours.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_vertex_color='NONE')
