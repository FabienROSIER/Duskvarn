"""Refuge naturel, Z avant, origines GLB au centre physique du refuge."""
from pathlib import Path
from math import sin,cos,pi,hypot
import random,bpy
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
mat=bpy.data.materials.new('Schiste, sel et mousse de la clairière');mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.94
tx=mat.node_tree.nodes.new('ShaderNodeTexImage');tx.image=bpy.data.images.load(str(D/'textures/refuge-web.jpg'));tx.image.pack();tx.image.filepath='//textures/refuge-web.jpg'
mat.node_tree.links.new(tx.outputs['Color'],bs.inputs['Base Color'])
R=random.Random(3791)
def axis(q):return (q[0],-q[2],q[1])
def uv(k,u,v):return ((k%3+.022+u*.956)/3,1-(k//3+.025+(1-v)*.95)/2)
class Asset:
    def __init__(self):self.v=[];self.f=[];self.uvs=[];self.groups={}
    def ring(self,coords,grp):
        ids=list(range(len(self.v),len(self.v)+len(coords)));self.v.extend([axis(q) for q in coords]);self.groups.setdefault(grp,[]).extend(ids);return ids
    def face(self,ids,k,coords):
        self.f.append(tuple(ids));self.uvs.append([uv(k,u,v) for u,v in coords])
    def obj(self,name,pos=(0,0,0)):
        m=bpy.data.meshes.new(name);m.from_pydata(self.v,[],self.f);m.update()
        o=bpy.data.objects.new(name,m);sc.collection.objects.link(o);o.location=axis(pos)
        for key,ids in self.groups.items():o.vertex_groups.new(name=key).add(ids,1,'REPLACE')
        lay=m.uv_layers.new(name='Atlas')
        for p,coords in zip(m.polygons,self.uvs):
            for i,c in zip(p.loop_indices,coords):lay.data[i].uv=c
        o.data.materials.append(mat);m.calc_loop_triangles();print(name,'TRIS',len(m.loop_triangles));return o
def volume(A,label,rings,topTile,sideTile,bottomTile,topUV,topOffset=0):
    # Anneaux orientés x/z ; trois faces supérieures non coplanaires conservent les pans du schiste.
    N=len(rings[0]);ids=[A.ring(r,label) for r in rings]
    for j in range(len(rings)-1):
        for i in range(N):
            n=(i+1)%N
            t0=i/N;t1=(i+1)/N
            lo=j/(len(rings)-1);hi=(j+1)/(len(rings)-1)
            k=sideTile if n%4 or j%2 else bottomTile
            A.face((ids[j][n],ids[j][i],ids[j+1][i],ids[j+1][n]),k,[(t1,lo),(t0,lo),(t0,hi),(t1,hi)])
    low=rings[0];top=rings[-1]
    A.face(ids[0],bottomTile,[topUV(p) for p in low])
    c=tuple(sum(p[i] for p in top)/N+(topOffset if i==1 else 0) for i in range(3));center=A.ring([c],label)[0]
    for i in range(N):
        n=(i+1)%N
        A.face((center,ids[-1][n],ids[-1][i]),topTile,[topUV(c),topUV(top[n]),topUV(top[i])])
def rock(A,label,cx,bottom,cz,w,d,h,tilt=0,rough=1,topTile=2,side=3,N=8):
    params=[(tilt+2*pi*i/N+R.uniform(-.13,.13),R.uniform(.84,1.12),R.uniform(.87,1.05),R.uniform(-.05,.05)) for i in range(N)]
    rings=[]
    for j,(f,t) in enumerate([(0,.79),(.17,1),(.62,.95),(1,.73)]):
        ring=[]
        for a,sx,sz,dip in params:
            ring.append((cx+cos(a)*w*.5*sx*t+f*.08*sin(tilt),
                         bottom+h*(f+dip*rough*(.35+.65*f)),
                         cz+sin(a)*d*.5*sz*t-f*.06*cos(tilt)))
        rings.append(ring)
    x0,z0=cx-w*.65,cz-d*.68
    volume(A,label,rings,topTile,side,5,lambda p:((p[0]-x0)/(w*1.35),(p[2]-z0)/(d*1.40)),h*.023)
body=Asset();roof=Asset()
# Pieds latéraux hors de l’ouverture ; dos bas et rangé derrière la zone naturellement couverte.
for i,rs in enumerate([
    (-2.17,-.27,-1.22,1.04,1.27,1.51,.35,1,2,3),
    (-1.89,.83,-1.35,.90,1.10,1.47,.62,1,4,3),
    (2.07,-.25,-1.24,.99,1.23,1.40,-.28,1,4,3),
    (1.80,.77,-1.32,.82,1.06,1.52,-.43,1,2,3),
    (-1.79,-.23,-2.36,1.38,1.04,2.34,.12,1,4,3),
    (-.76,-.28,-2.43,1.40,1.02,2.15,.42,1,2,5),
    (.48,-.30,-2.45,1.65,1.03,2.51,.19,1,4,5),
    (1.61,-.27,-2.28,1.22,1.11,2.22,.25,1,2,3),
    (-2.56,-.24,-1.76,.81,.97,1.02,.16,1,4,5),
    (2.24,-.26,-1.98,.68,.82,1.07,.26,1,4,3),
    (-.11,2.12,-2.39,1.03,.86,.54,.36,.78,2,3),
    (.87,2.10,-2.35,.93,.91,.50,.23,.82,4,3),
]):
    rock(body,'Roche du soubassement %d'%(i+1),*rs)
# Petits témoins de sol collés au flanc, pas d’anneau décoratif ni de seuil physique implicite.
for i,(x,z,w,d,h) in enumerate([(-2.01,-.33,.42,.41,.26),(-1.78,-.31,.31,.43,.21),(1.86,-.38,.40,.48,.26),(2.14,-.47,.40,.46,.24),
                                (-2.47,-1.19,.40,.60,.34)]):
    rock(body,'Éclats au pied %d'%(i+1),x,-.18,z,w,d,h,.35+i*.53,.85,4,5,6)
# Rim ordered around X/Z. Front stays inside r=1,58 m; the wider rear wings bear on actual stone.
rim=[
    (1.42,.51,2.13),(1.24,.86,2.10),(.85,1.20,2.05),(.39,1.44,2.08),(-.15,1.51,2.11),
    (-.63,1.36,2.14),(-1.07,1.07,2.12),(-1.34,.71,2.14),(-1.49,.20,2.18),(-1.62,-.42,2.20),
    (-1.86,-1.04,2.22),(-1.78,-1.65,2.26),(-1.28,-2.09,2.27),(-.55,-2.25,2.30),
    (.38,-2.28,2.27),(1.12,-2.08,2.25),(1.77,-1.74,2.23),(1.86,-1.05,2.19),(1.62,-.42,2.15),
]
N=len(rim)
rings=[]
for i,(f,h) in enumerate([(.94,-.04),(1.0,.07),(.978,.25),(.919,.34)]):
    values=[]
    for j,(x,z,y) in enumerate(rim):
        values.append((x*f,y+h+(sin(j*1.76+i*.5)*(.014 if i<2 else .061) if i else 0),z*f))
    rings.append(values)
volume(roof,'Dalle en porte-à-faux',rings,0,1,5,lambda p:(.5+p[0]/4.24,.55+p[2]/4.35),.014)

objs=[body.obj('RefugeBody'),roof.obj('RefugeOverhang')]
for o in bpy.data.objects:o.select_set(o in objs)
bpy.context.view_layer.objects.active=objs[0]
sc['Contrat']='Origine centre de zone naturelle, Y=0 au sol et ouverture vers +Z. Pas de collision physique.'
sc['Planche privée SHA-256']='56451aa83b56e0b3d26b5cdb2493c37f9763cc7ed9d28074e894fa6aa63627d6'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Refuge.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'Refuge.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
