"""Goulet : stations modélisées à l’échelle du jeu, origine au pivot du câble."""
from pathlib import Path
from math import sin,cos,pi
import random,bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
mat=bpy.data.materials.new('Pigments du bois, du chanvre et du bronze');mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.82
tx=mat.node_tree.nodes.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(str(D/'textures/stations-web.jpg'));tx.image.pack();tx.image.filepath='//textures/stations-web.jpg'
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

def frame(a,b,normal):
    e=(b-a).normalized();v=Vector(normal);v=(v-v.dot(e)*e).normalized();u=v.cross(e);return e,u,v
def beam(S,g,a,b,w,h,k,*,mid=False,n=(0,0,1),taper=.9):
    a,b=Vector(a),Vector(b);e,u,v=frame(a,b,n)
    pr=[(-.5,-.35),(-.39,-.5),(.38,-.5),(.5,-.34),(.5,.31),(.36,.5),(-.4,.5),(-.5,.34)]
    ts=[0,.49,1] if mid else [0,1];rings=[]
    for t in ts:
        f=1-(1-taper)*t
        rings.append(S.ring([a.lerp(b,t)+u*(w*f*(x+R.uniform(-.02,.02)))+v*(h*f*(y+R.uniform(-.02,.02)))+e*R.uniform(-.018,.018)*min(w,h) for x,y in pr],g))
    for j in range(len(ts)-1):
        for i in range(8):
            K=(i+1)%8;v0=.04+.07*((i+len(g))%4);v1=v0+(.50 if i%2 else .24)
            S.face((rings[j][i],rings[j][K],rings[j+1][K],rings[j+1][i]),k,[(ts[j],v0),(ts[j],v1),(ts[j+1],v1),(ts[j+1],v0)])
    cap=[(.5+x*.93,.5+y*.93) for x,y in pr]
    S.face(rings[0][::-1],8,cap[::-1]);S.face(rings[-1],8,cap)

def lathe(S,g,a,b,profile,k,cap=None,N=10):
    a,b=Vector(a),Vector(b);e,u,v=frame(a,b,(1,0,0) if abs((b-a).normalized().x)<.8 else (0,1,0))
    cs=[(cos(i*2*pi/N),sin(i*2*pi/N)) for i in range(N)]
    rings=[S.ring([a.lerp(b,t)+u*x*r+v*y*r for x,y in cs],g) for t,r in profile]
    texcap=[(.5+x*.46,.5+y*.46) for x,y in cs];cap=k if cap is None else cap
    S.face(rings[0][::-1],cap,texcap[::-1]);S.face(rings[-1],cap,texcap)
    for q in range(len(rings)-1):
        low,high=profile[q][0],profile[q+1][0]
        for i in range(N):
            j=(i+1)%N
            S.face((rings[q][i],rings[q][j],rings[q+1][j],rings[q+1][i]),k,[(low,i/N),(low,(i+1)/N),(high,(i+1)/N),(high,i/N)])

H,L,W,Dm,C=Asset(),Asset(),Asset(),Asset(),Asset()
for S,foot,high in [(H,-2.55,True),(L,-2.05,False)]:
    for side in (-1,1):
        x=side*.475;top=side*.254
        beam(S,'Jambages', (x,foot-.10,.0),(top,.185,.0),.216,.220,0 if side>0 else 1,mid=True,taper=.77)
        beam(S,'Joues', (top,-.28,0),(top,.176,0),.142,.272,3)
        beam(S,'Éclisses jade',(side*.39,foot*.49,-.13),(side*.352,foot*.27,-.11),.105,.054,4)
        lathe(S,'Goujons',(side*.254,-.04,0),(side*.335,-.04,0),[(0,.073),(1,.057)],5,N=7)
    beam(S,'Étrésillon',(-.407,foot*.58,0),(.407,foot*.58,0),.124,.142,3)
    beam(S,'Contre-fiche bois',(-.218,foot-.08,.565),(-.245,-.18,.013),.135,.145,2)
    beam(S,'Semelle',(-.410,foot+.17,0),(.405,foot+.13,0),.098,.131,9)
# Liaison compacte sur le flanc aval, sans déplacer les axes.
beam(L,'Joue renforcée',(.311,-1.03,0),(.365,-.23,0),.185,.239,2)
lathe(L,'Porte-arbre',(.35,-.83,0),(.462,-.83,0),[(0,.147),(1,.114)],4,N=8)
lathe(W,'Réa bronze',(-.212,0,0),(.212,0,0),[(0,.085),(.17,.169),(.36,.129),(.64,.129),(.83,.169),(1,.085)],5,N=10)
lathe(W,'Moyeu',(-.25,0,0),(.25,0,0),[(0,.056),(.50,.063),(1,.056)],11,N=7)
lathe(Dm,'Tambour',(-.19,0,0),(.19,0,0),[(0,.100),(.10,.175),(.23,.132),(.77,.132),(.90,.175),(1,.100)],5,N=8)
lathe(Dm,'Chanvre',(-.126,0,0),(.126,0,0),[(0,.140),(.5,.145),(1,.140)],6,N=8)
lathe(C,'Accouplement',(-.035,0,0),(.060,0,0),[(0,.112),(1,.089)],5,N=9)
beam(C,'Manivelle',(.035,0,0),(.175,.274,0),.080,.086,11)
lathe(C,'Poignée jade',(.171,.274,0),(.301,.274,0),[(0,.045),(.21,.057),(.75,.057),(1,.042)],4,11,N=9)
parts=[
    (H.obj('UpperFrame'),(-1.6,0,0),(0,0,0)),(W.obj('UpperWheel'),(-1.6,-.04,0),(0,-.04,0)),
    (L.obj('LowerFrame'),(.65,0,0),(0,0,0)),(Dm.obj('LowerDrum'),(.65,-.04,0),(0,-.04,0)),
    (C.obj('LowerCrank'),(1.10,-.83,0),(.45,-.83,0)),
]
# Align the bases on the ground in the editable gallery, but export at original anchors.
for o,pos,export in parts:
    o.location=axis((pos[0],pos[1]+(2.55 if 'Upper' in o.name else 2.05),pos[2]));o.select_set(True)
bpy.context.view_layer.objects.active=parts[0][0]
sc['Contrat']='Origine Y=0 à l’attache du câble, +Z vers le haut du câble. Pivot des trois pièces mobiles sur l’axe X.'
sc['Planche privée SHA-256']='b9a9dfbc808f19e18dc9a9a7510a508711d78159a220d37918ac0663d06cd71a'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Stations.blend'),compress=True)
for o,pos,export in parts:o.location=axis(export)
bpy.ops.export_scene.gltf(filepath=str(D/'Stations.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
