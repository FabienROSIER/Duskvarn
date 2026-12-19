"""Maillage original Potager. Blender Z est l'altitude, sortie glTF Y."""
from pathlib import Path
import math,random
import bpy
from mathutils import Vector,Euler
D=Path(__file__).resolve().parent
R=random.Random(5829);TAU=math.tau
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
names=['bois','chant','patine','terre','tige','lin-feuille','baie-feuille','lin-corolle','baie','granule','bois-clair','lin-coeur']
def uv(tile,a,b):
    i=names.index(tile);return ((i%4+(4+184*a)/192)/4,1-(i//4+(4+120*b)/128)/3)
class Mesh:
    def __init__(self):self.v=[];self.f=[];self.uvs=[];self.groups={}
    def add(self,group,p):
        i=len(self.v);self.v.append(tuple(p));self.groups.setdefault(group,[]).append(i);return i
    def face(self,ids,tile,uvs=None):
        self.f.append(tuple(ids))
        self.uvs.append([uv(tile,*t) for t in (uvs if uvs else [(0,0),(1,0),(1,1),(0,1)][:len(ids)])])
    def create(self,name,mat):
        m=bpy.data.meshes.new(name+' • maillage');m.from_pydata(self.v,[],self.f);m.update()
        o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);o.data.materials.append(mat)
        l=m.uv_layers.new(name='Atlas')
        for f,coords in zip(m.polygons,self.uvs):
            for i,c in zip(f.loop_indices,coords):l.data[i].uv=c
        for g,ids in self.groups.items():o.vertex_groups.new(name=g).add(ids,1.,'REPLACE')
        m.calc_loop_triangles();print(name,len(m.vertices),len(m.loop_triangles))
        o.select_set(True);return o

def timber(m,group,a,b,w,h,tile,rag=.01,middle=False):
    a=Vector(a);b=Vector(b);unit=(b-a).normalized();up=Vector((0,0,1)) if abs(unit.z)<.92 else Vector((0,1,0))
    u=up.cross(unit).normalized();v=unit.cross(u).normalized()
    sec=[(-.5,-.35),(-.39,-.5),(.39,-.5),(.5,-.36),(.5,.36),(.4,.5),(-.4,.5),(-.5,.36)]
    rings=[];tset=(0,.48,1) if middle else (0,1)
    for t in tset:
        c=a.lerp(b,t)
        rings.append([m.add(group,c+unit*R.uniform(-rag,rag)+u*(w*x+R.uniform(-rag*.20,rag*.20))+v*(h*y+R.uniform(-rag*.33,rag*.33))) for x,y in sec])
    for q in range(len(rings)-1):
        a,b=rings[q:q+2]
        for j in range(8):
            k=(j+1)%8
            offset=(j*.21)%0.76
            m.face([a[j],a[k],b[k],b[j]],tile,[(tset[q],offset),(tset[q],offset+.20),(tset[q+1],offset+.20),(tset[q+1],offset)])
    coords=[(s+.5,t+.5) for s,t in sec]
    m.face(rings[0][::-1],tile if tile=='patine' else 'chant',coords[::-1])
    m.face(rings[-1],tile if tile=='patine' else 'chant',coords)

def branch(m,group,pts,radius,tile,sides=5):
    coords=[Vector(p) for p in pts];a=coords[0];b=coords[-1];unit=(b-a).normalized()
    n=unit.cross(Vector((0,0,1)) if abs(unit.z)<.93 else Vector((1,0,0))).normalized();k=unit.cross(n)
    rings=[]
    for p,r in zip(coords,radius):
        rings.append([m.add(group,p+r*(n*math.cos(TAU*i/sides)+k*math.sin(TAU*i/sides))) for i in range(sides)])
    for a,b in zip(rings,rings[1:]):
        for j in range(sides):
            l=(j+1)%sides
            m.face([a[j],a[l],b[l],b[j]],tile)
    m.face(rings[-1],tile,[(.5+math.cos(TAU*i/sides)*.45,.5+math.sin(TAU*i/sides)*.45) for i in range(sides)])

def leaf(m,group,base,theta,L,W,rise,tile,dent=False):
    p=Vector(base);d=Vector((math.cos(theta),math.sin(theta),0));side=Vector((-d.y,d.x,0))
    def q(t,k,z):return m.add(group,p+d*(t*L)+side*(k*W)+Vector((0,0,z*rise)))
    mid=q(.48,0,.68)
    seq=[(0,0,0),(.28,-.38,.42),(.49,-.50,.48),(.75,-.30,.71),(1,0,1),(.72,.31,.74),(.49,.50,.53),(.29,.36,.33)]
    if not dent:seq=[seq[i] for i in (0,2,4,6)]
    border=[q(*t) for t in seq]
    mapping=[(t,.5+k*.92) for t,k,v in seq]
    for j in range(len(border)):
        k=(j+1)%len(border);m.face([mid,border[j],border[k]],tile,[(.48,.5),mapping[j],mapping[k]])

def berry(m,group,center,r,phase):
    c=Vector(center)
    ring=[m.add(group,c+Vector((math.cos(phase+i*TAU/5)*r,math.sin(phase+i*TAU/5)*r,0))) for i in range(5)]
    p=m.add(group,c+Vector((0,0,.89*r)));q=m.add(group,c-Vector((0,0,r*.98)))
    for i in range(5):
        j=(i+1)%5;u=.16+.64*i/5;v=.16+.64*(i+1)/5
        m.face([ring[i],ring[j],p],'baie',[(u,.75),(v,.75),(.5,.26)])
        m.face([ring[j],ring[i],q],'baie',[(v,.75),(u,.75),(.5,.93)])

def blossom(m,base,r,phase):
    p=Vector(base);c=m.add('Corolles',p+Vector((0,0,-.013)))
    center=m.add('Corolles',p+Vector((0,0,.012)))
    for j in range(5):
        a=j*TAU/5+phase
        def at(theta,k,z):return m.add('Corolles',p+Vector((math.cos(a+theta)*k*r,math.sin(a+theta)*k*r,z*r)))
        a0=at(-.59,.70,.075);tip=at(-.03,1,.21);a1=at(.57,.72,.098);inn=at(.05,.23,.09)
        m.face([c,a0,tip],'lin-corolle',[(0,.50),(.72,.11),(.95,.50)])
        m.face([c,tip,a1],'lin-corolle',[(0,.50),(.95,.50),(.72,.89)])
        m.face([center,inn,tip],'lin-coeur',[(.35,.2),(.07,.84),(.93,.54)])

bed=Mesh()
for side in [-1,1]:
    timber(bed,'Longerons',(-1.045,.679*side,.211),(1.048,.681*side,.213),.122,.41,'bois-clair',.016,True)
    timber(bed,'Traverses',(side*.986,-.654,.21),(side*.988,.658,.218),.124,.414,'bois',.013,True)
    for y in [-.677,.677]:
        timber(bed,'Piquets',(side*.997,y,-.040),(side*.995,y,.543),.173,.173,'bois',.013)
        timber(bed,'Bagues patinées',(side*.997,y,.402),(side*.995,y,.493),.184,.184,'patine',.006)
# Vraies irrégularités de la terre, tout en conservant la surface de pousse autour de +.31.
X,Y=11,8;grid=[]
for i in range(X):
    row=[]
    for j in range(Y):
        u=i/(X-1);v=j/(Y-1);x=(u-.5)*1.89;y=(v-.5)*1.26
        z=.282+.016*math.sin(x*5+.6*math.cos(y*7))*math.cos(y*13)+.012*math.sin(y*12+x*7)+R.uniform(-.015,.009)
        if i in (0,X-1) or j in (0,Y-1):z-=.016
        row.append(bed.add('Lit de terre',(x,y,z)))
    grid.append(row)
for i in range(X-1):
    for j in range(Y-1):
        a,b,c,d=grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]
        A,B,C,E=(i/(X-1),j/(Y-1)),((i+1)/(X-1),j/(Y-1)),((i+1)/(X-1),(j+1)/(Y-1)),(i/(X-1),(j+1)/(Y-1))
        if (i+j)%2:bed.face((a,b,d),'terre',(A,B,E));bed.face((b,c,d),'terre',(B,C,E))
        else:bed.face((a,b,c),'terre',(A,B,C));bed.face((a,c,d),'terre',(A,C,E))
# Clods and grit independent of the plants. Scatter is paintable and remains low.
for i in range(20):
    x=R.uniform(-.85,.85);y=R.uniform(-.542,.54);w=R.uniform(.012,.065)
    z=.287+R.uniform(-.009,.008);a=R.random()*TAU
    verts=[bed.add('Mottes', (x+math.cos(a+TAU*j/5)*w*R.uniform(.71,1.3),y+math.sin(a+TAU*j/5)*w*.78,z-.017)) for j in range(5)]
    c=bed.add('Mottes',(x+w*.21,y-w*.15,z+w*.43))
    for j in range(5):bed.face([verts[j],verts[(j+1)%5],c],'granule' if i%7==0 else 'terre',[(.2,.4),(.34,.37),(.29,.49)])

flax=Mesh()
for i,(x,y) in enumerate([(-.65,-.31),(0,-.30),(.63,-.33),(-.60,.31),(.05,.34),(.65,.29),(-.26,-.12),(.25,.105)]):
    h=R.uniform(.55,.75);sx=R.uniform(-.075,.07);sy=R.uniform(-.04,.04)
    branch(flax,'Cannes du lin',[(x,y,-.032),(x+.25*sx,y+.32*sy,h*.43),(x+.73*sx,y+.69*sy,h*.78),(x+sx,y+sy,h)],(.018,.012,.008,.003),'tige',4)
    for j in range(4):
        t=.19+j*.15
        leaf(flax,'Feuilles lancéolées',(x+sx*t,y+sy*t,h*t),i*1.1+j*2.7,R.uniform(.132,.215),.064,R.uniform(.075,.12),'lin-feuille')
    blossom(flax,(x+sx,y+sy,h),R.uniform(.065,.086),i*.71)
    if i%2==0:
        q=(x+sx+.092,y+sy-.048,h-.115)
        branch(flax,'Brindilles',[(x+.62*sx,y+.53*sy,h*.67),q],(.008,.0035),'tige',4)
        blossom(flax,q,R.uniform(.051,.069),i*.47)

berries=Mesh();ripe=Mesh()
for i,(x,y) in enumerate([(-.65,-.32),(-.025,-.31),(.63,-.32),(-.63,.32),(.03,.31),(.63,.34)]):
    H=R.uniform(.334,.461);a=R.random()*TAU
    branch(berries,'Pétioles',[(x,y,-.031),(x+.035,y-.015,H*.42),(x,y+.017,H)],(.028,.017,.007),'tige',5)
    for j in range(4):
        t=a+j*TAU/4
        dx=math.cos(t)*.125;dy=math.sin(t)*.122
        h=H*(.78+(.067 if j%2 else -.13));p=(x+dx,y+dy,h)
        branch(berries,'Pétioles',[(x,y,H*.43),p],(.012,.006),'tige',4)
        leaf(berries,'Feuilles lobées',p,t,R.uniform(.153,.192),.151,.04,'baie-feuille',True)
        if (i+j)%2==0:
            leaf(berries,'Petites feuilles',p,t-.89,.144,.123,.028,'baie-feuille')
            leaf(berries,'Petites feuilles',p,t+.89,.134,.116,.030,'baie-feuille')
    for j in range(3):
        t=a+.73+j*TAU/3;r=R.uniform(.048,.059)
        berry(ripe,'Baies mûres',(x+math.cos(t)*.072,y+math.sin(t)*.070,H+.008+R.uniform(-.032,.023)),r,t)
# Partage réel du matériau et de l'image embarquée pour limiter le coût.
mat=bpy.data.materials.new('Pigments • jardin du naufragé')
mat.use_nodes=True;mat.use_backface_culling=False
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.9
img=bpy.data.images.load(str(D/'textures/potager-web.jpg'));img.pack()
node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.image=img;node.location=(-400,220)
mat.node_tree.links.new(node.outputs['Color'],bs.inputs['Base Color'])
for m,name in [(bed,'Bed'),(flax,'GrowFlax'),(berries,'GrowBerries'),(ripe,'RipeBerries')]:
    o=m.create(name,mat);o['Origine']='UI: sol du bâtiment' if name=='Bed' else 'UI: surface de terre (+.31 m)'
    o['Planche-guide SHA-256']='f04d99bba492e02c4167b2b6f0bdd7651f502bb829330d50e7eb2fc8fe6d1a79'
bpy.context.view_layer.objects.active=bpy.data.objects['Bed']
for o in bpy.context.scene.objects:o.hide_set(o.name=='GrowBerries' or o.name=='RipeBerries')
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            s=area.spaces.active;s.region_3d.view_distance=3.0
            s.region_3d.view_location=(0,0,.38)
            s.region_3d.view_rotation=Euler((1,0,.43),'XYZ').to_quaternion()
            s.shading.color_type='TEXTURE'
bpy.context.preferences.filepaths.save_version=0
bpy.context.scene.unit_settings.system='METRIC'
# GLB : tous les objets exportés avec transform identité et la même origine. Le jeu translate les cultures.
for o in bpy.context.scene.objects:o.hide_set(False);o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(D/'Potager.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
for o in bpy.context.scene.objects:o.hide_set(o.name in ('GrowBerries','RipeBerries'))
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Potager.blend'),compress=True)
