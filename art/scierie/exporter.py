"""Scierie Duskvarn. Conception en coordonnées du jeu (X, Y hauteur, Z)."""
from pathlib import Path
from math import sin,cos,pi
import random,bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
mat=bpy.data.materials.new('Pigments du rivage');mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.84
tx=mat.node_tree.nodes.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(str(D/'textures/scierie-web.jpg'));tx.image.pack();tx.image.filepath='//textures/scierie-web.jpg'
mat.node_tree.links.new(tx.outputs['Color'],bs.inputs['Base Color'])
R=random.Random(31277)
def axis(q):return (q[0],-q[2],q[1])
def uv(k,u,v):return ((k%4+.026+u*.948)/4,1-(k//4+.029+(1-v)*.942)/3)
class Asset:
    def __init__(self):self.v=[];self.f=[];self.uvs=[];self.groups={}
    def ring(self,coords,grp):
        ids=list(range(len(self.v),len(self.v)+len(coords)));self.v.extend([axis(q) for q in coords]);self.groups.setdefault(grp,[]).extend(ids);return ids
    def face(self,ids,tex,uvs):
        self.f.append(tuple(ids));self.uvs.append([uv(tex,u,v) for u,v in uvs])
    def obj(self,name,pos=(0,0,0)):
        m=bpy.data.meshes.new(name);m.from_pydata(self.v,[],self.f);m.update()
        o=bpy.data.objects.new(name,m);sc.collection.objects.link(o);o.location=axis(pos)
        for key,ids in self.groups.items():o.vertex_groups.new(name=key).add(ids,1,'REPLACE')
        lay=m.uv_layers.new(name='Atlas')
        for p,coords in zip(m.polygons,self.uvs):
            for i,c in zip(p.loop_indices,coords):lay.data[i].uv=c
        o.data.materials.append(mat);m.calc_loop_triangles();print(name,'TRIS',len(m.loop_triangles))
        return o

S,C,L=Asset(),Asset(),Asset()
def frame(a,b,normal):
    e=(b-a).normalized();v=Vector(normal);v=(v-v.dot(e)*e).normalized();u=v.cross(e);return e,u,v
def beam(S,g,a,b,w,h,k,*,mid=False,n=(0,1,0),roll=0,jitter=.02):
    a,b=Vector(a),Vector(b);e,u,v=frame(a,b,n);u,v=u*cos(roll)+v*sin(roll),v*cos(roll)-u*sin(roll)
    pr=[(-.5,-.35),(-.39,-.5),(.38,-.5),(.5,-.34),(.5,.31),(.36,.5),(-.4,.5),(-.5,.34)]
    ts=[0,.47,1] if mid else [0,1];rings=[]
    for j,t in enumerate(ts):
        rings.append(S.ring([a.lerp(b,t)+u*(w*(x+R.uniform(-jitter,jitter)))+v*(h*(y+R.uniform(-jitter,jitter)))+e*R.uniform(-jitter,jitter)*min(w,h) for x,y in pr],g))
    for j in range(len(ts)-1):
        for i in range(8):
            K=(i+1)%8;v0=.04+.07*((i+len(g))%4);v1=v0+(.50 if i%2 else .24)
            S.face((rings[j][i],rings[j][K],rings[j+1][K],rings[j+1][i]),k,[(ts[j],v0),(ts[j],v1),(ts[j+1],v1),(ts[j+1],v0)])
    cap=[(.5+x*.93,.5+y*.93) for x,y in pr]
    S.face(rings[0][::-1],5 if k!=6 else k,cap[::-1]);S.face(rings[-1],5 if k!=6 else k,cap)
def cylinder(S,g,a,b,r1,r2,k,N=8):
    a,b=Vector(a),Vector(b);e,u,v=frame(a,b,(1,0,0) if abs((b-a).normalized().x)<.8 else (0,1,0))
    cs=[(cos(i*2*pi/N),sin(i*2*pi/N)) for i in range(N)]
    aa=S.ring([a+u*x*r1+v*y*r1 for x,y in cs],g);bb=S.ring([b+u*x*r2+v*y*r2 for x,y in cs],g)
    cap=[(.5+x*.46,.5+y*.46) for x,y in cs]
    S.face(aa[::-1],k,cap[::-1]);S.face(bb,k,cap)
    for i in range(N):
        j=(i+1)%N;S.face((aa[i],aa[j],bb[j],bb[i]),k,[(0,i/N),(0,(i+1)/N),(1,(i+1)/N),(1,i/N)])
# Splayed legs, longitudinal timber shelf rails, deck of sawn boards.
for sign in (-1,1):
    for side in (-1,1):
        beam(S,'Pieds',(.86*sign,-.04,.398*side),(.815*sign,1.10,.36*side),.207,.180,1 if sign==side else 0,n=(0,0,1))
    beam(S,'Entretoises',(.845*sign,.28,-.38),(.845*sign,.28,.38),.125,.125,4)
for side in (-1,1):
    beam(S,'Lisses',(-.87,.31,side*.35),(.87,.31,side*.35),.12,.13,4)
    for sign in (-1,1):
        beam(S,'Contre-fiches',(.82*sign,.39,.39*side),(.35*sign,.89,.39*side),.102,.15,1)
    beam(S,'Passants',(-1.11,.932,.354*side),(1.11,.932,.354*side),.205,.18,0,mid=True)
for i,z in enumerate([-.367,-.122,.125,.367]):
    beam(S,'Table de sciage',(-1.12,1.04,z),(1.12,1.04,z),.224,.13,i%3,mid=True)
# Narrow wooden spacers under pile prevent floating at rest, but aren't required contacts.
for x in (-.58,.58): beam(S,'Calage',(x,.238,-.37),(x,.238,.37),.125,.105,2)
for sign in (-1,1):
    beam(S,'Piliers peints',(.812*sign,1.075,0),(.823*sign,2.075,0),.19,.182,4,n=(0,0,1),mid=True)
    beam(S,'Butées',(sign*.92,1.137,-.28),(sign*.92,1.137,.22),.095,.145,0)
    # Belting around joint, two broad slanted loops with trailing ends, not individual micro-strands.
    for j in (-1,1):
        x=sign*.842+j*.044
        beam(S,'Bandes de lin',(x,2.087,-.092),(x+.012,2.077,.095),.071,.17,6,n=(0,1,0),roll=j*.07)
        beam(S,'Bandes de lin',(x+.012,2.10,.095),(x-.027*sign,1.967,.099),.072,.026,6,n=(0,0,1))
    beam(S,'Pans de corde',(sign*.857,1.996,.101),(sign*.891,1.79,.138),.054,.024,6,n=(0,0,1))
beam(S,'Linteau ocre',(-1.07,2.059,.0),(1.07,2.059,.0),.196,.17,3,mid=True)
# The rear bearing occupies the opposite side of the cutter from the camera; four pegs ground the carpenter construction.
beam(S,'Chevalet de palier',(-.80,1.198,-.260),(.80,1.198,-.260),.105,.13,2)
beam(S,'Chevalet de palier',(0,1.20,-.26),(0,1.548,-.21),.155,.132,4,n=(0,0,1))
cylinder(S,'Palier fixe',(0,1.55,-.30),(0,1.55,-.055),.092,.078,10)
for x in (-.82,.82):
    for z in (-.47,.47):
        cylinder(S,'Chevilles',(x,.938,z*.93),(x,.938,z),.048,.043,5,7)
# Blade is centered in its own local frame and lies in XY, i.e. rotates about glTF +Z.
per=[]
for i in range(17):
    for frac,rad in [(0,.366),(.23,.383),(.77,.43)]:
        a=(i+frac)*2*pi/17;per.append((cos(a)*rad,sin(a)*rad))
N=len(per);cap=[(.5+x,.5+y) for x,y in per]
fore=C.ring([Vector((x,y,.031)) for x,y in per],'Dents');rear=C.ring([Vector((x,y,-.031)) for x,y in per],'Dents')
# Star faces subdivided into explicit triangles for unambiguous silhouette in glTF.
for rr,z,back in [(fore,.031,False),(rear,-.031,True)]:
    cc=C.ring([Vector((0,0,z))],'Flasques')[0]
    for i in range(N):
        j=(i+1)%N; ids=(cc,rr[i],rr[j]); texuv=[(.5,.5),cap[i],cap[j]]
        C.face(ids[::-1] if back else ids,8,texuv[::-1] if back else texuv)
for i in range(N):
    j=(i+1)%N;C.face((rear[i],rear[j],fore[j],fore[i]),7,[(0,.2),(1,.2),(1,.8),(0,.8)])
for side in (-1,1):
    cylinder(C,'Flasques',(0,0,side*.030),(0,0,side*.057),.120,.105,9,10)
    cylinder(C,'Écrou',(0,0,side*.056),(0,0,side*.087),.065,.058,3,6)
# Product stack near ground. Upper piece deliberately short, off-center and differently sawn.
for i,(y,z,x0,x1,k) in enumerate([(.147,-.138,-.90,.92,1),(.147,.14,-.94,.875,11),(.257,-.13,-.86,.89,1),(.257,.14,-.90,.83,11),(.363,-.11,-.81,.84,3),(.46,-.105,-.75,.74,11)]):
    beam(L,'Débit empilé',(x0,y+.200,z),(x1,y+.200+(.008 if i%2 else 0),z+(.012 if i%3 else -.02)),.232,.105,k,roll=.022*(i%3-1))
s=S.obj('Sawmill');c=C.obj('Cutter',(0,1.55,0));l=L.obj('Lumber')
for o in (s,c,l):o.select_set(True)
bpy.context.view_layer.objects.active=s
sc['Échelle']='Mètres. Réglage visuel : asset de jeu stylisé, pas un plan de fabrication.'
sc['Planche DA privée SHA-256']='fe533ea98eae8130c8c0c1cff3a5be5914169593c6e3db1e260dd8afb26327e0'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Scierie.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'Scierie.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
