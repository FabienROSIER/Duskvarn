"""Pierres taillées et effondrées des vestiges, maillages Blender à origine neutre."""
from pathlib import Path
import bpy,math,random,os
from mathutils import Vector
D=Path(__file__).resolve().parent
OUT=Path(os.environ.get('DUSKVARN_ART_OUT',D))
OUT.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
names=['taille','dessus','linteau','cassure','mousse','dalle','eclat','coiffe']
R=random.Random(28681)
cube=.5;peb=.9341723322868347;sharp=.8506507873535156
def uv(tile,u,v):
    i=names.index(tile)
    return ((i%4+(4+184*u)/192)/4,1-(i//4+(4+184*v)/192)/2)
class Stone:
    def __init__(self):self.v=[];self.f=[];self.uvs=[]
    def vertex(self,p):
        n=len(self.v);self.v.append(Vector(p));return n
    def face(self,ids,tile,co):
        self.f.append(tuple(ids));self.uvs.append([uv(tile,*q) for q in co])
    def prism(self,outline,sections,side,top,bottom='cassure',chips=(),phase=.0):
        loops=[]
        for k,(z,sx,sy,dx,dy) in enumerate(sections):
            ring=[]
            for j,(x,y) in enumerate(outline):
                # Broad asymmetric edges catch daylight; deterministic distortion within the original box.
                zz=z if k in (0,len(sections)-1) else z+.07*math.sin(1.7*j+phase)*math.cos(k)
                xx=x*sx+dx+.022*math.cos(j*1.9+k*.87+phase)
                yy=y*sy+dy+.019*math.sin(j*2.7+k*1.91+phase)
                ring.append(self.vertex((xx,yy,zz)))
            loops.append(ring)
        n=len(outline)
        offsets=[0.]
        for k in range(n):
            x,y=outline[k];u,v=outline[(k+1)%n]
            offsets.append(offsets[-1]+math.hypot(u-x,v-y))
        for k in range(len(loops)-1):
            t0=k/(len(loops)-1);t1=(k+1)/(len(loops)-1)
            for j in range(n):
                q=(j+1)%n;a,b=loops[k][j],loops[k][q];c,d=loops[k+1][q],loops[k+1][j]
                u0,u1=offsets[j]/offsets[-1],offsets[j+1]/offsets[-1]
                tex='cassure' if j in chips and k in (1,2) else side
                self.face([a,b,c,d],tex,[(u0,t0),(u1,t0),(u1,t1),(u0,t1)])
        for k,row,tile,flip in [(0,loops[0],bottom,True),(-1,loops[-1],top,False)]:
            p=[self.v[i] for i in row];c=sum(p,Vector())/n
            c.z+=.035 if k==-1 else -.006
            mid=self.vertex(c)
            for j in range(n):
                i,l=row[j],row[(j+1)%n]
                xy=lambda p:(.5+p.x*.72,.5+p.y*.72)
                if flip:i,l=l,i
                self.face([i,l,mid],tile,[xy(self.v[i]),xy(self.v[l]),xy(c)])
    def fissure(self,side=(-.50,0.),gap=.085):
        # Rayons durs et fente sombre : deux véritables surfaces, pas un trait projeté sur un cube.
        for sign in (-1,1):
            shape=[(-.45,-.29),(-.21,-.47),(.01,-.43),(.007,.31),(-.19,.47),(-.48,.21)]
            if sign>0:shape=[(-x,y) for x,y in reversed(shape)]
            X=sign*gap*.62
            upper=.43 if sign<0 else .30
            self.prism(shape,[(-.50,.80,.80,X,-.020),(-.29,1,1,X,.02),
                 (upper-.09,.88,.84,X,0),(upper,.64,.65,X-sign*.016,.02)],
                 'mousse','mousse',chips=((2,) if sign<0 else (3,)),phase=sign*.39)
    def create(self,name,bound,mat):
        lo=[min(p[i] for p in self.v) for i in range(3)]
        hi=[max(p[i] for p in self.v) for i in range(3)]
        verts=[tuple((p[i]-lo[i])/(hi[i]-lo[i])*2*bound-bound for i in range(3)) for p in self.v]
        m=bpy.data.meshes.new(name+' • pierre');m.from_pydata(verts,[],self.f);m.update()
        o=bpy.data.objects.new(name,m);sc.collection.objects.link(o);m.materials.append(mat)
        l=m.uv_layers.new(name='Atlas du rivage')
        for f,coords in zip(m.polygons,self.uvs):
            for i,c in zip(f.loop_indices,coords):l.data[i].uv=c
        o['Repère']='Axes du jeu ; enveloppe de l’ancien gabarit conservée ; ancrage neutre.'
        m.calc_loop_triangles();print(name,len(m.vertices),len(m.loop_triangles))
        o.select_set(True);return o
mat=bpy.data.materials.new('Vestiges • schiste et calcaire sous le sel');mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.94
img=bpy.data.images.load(str(D/'textures/vestiges-web.jpg'));img.pack()
node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.label='Pigments originaux brossés';node.image=img
mat.node_tree.links.new(node.outputs['Color'],bs.inputs['Base Color'])
blocks=[(-.49,-.31),(-.33,-.46),(.31,-.48),(.47,-.30),(.49,.26),(.30,.47),(-.31,.45),(-.48,.31)]
s=Stone();s.prism(blocks,[(-.50,.90,.89,.002,.003),(-.34,1,1,0,0),(.33,.99,1,.005,.004),(.50,.83,.88,-.012,-.023)],'taille','dessus',chips=(1,3),phase=.29);s.create('Ashlar',cube,mat)
s=Stone();s.prism([(-.49,-.19),(-.39,-.43),(.23,-.47),(.43,-.29),(.50,-.04),(.37,.33),(.12,.47),(-.40,.43),(-.50,.23)],
   [(-.48,.91,.89,-.026,-.014),(-.24,1,1,0,0),(.30,.95,.93,.003,.022),(.51,.81,.76,.006,-.013)],'linteau','dessus',chips=(3,4,5),phase=1.2);s.create('Lintel',cube,mat)
s=Stone();s.fissure();s.create('SplitRock',peb,mat)
s=Stone();s.prism([(-.48,-.25),(-.31,-.46),(.13,-.49),(.44,-.36),(.48,.17),(.21,.45),(-.37,.37)],
   [(-.49,.89,.88,0,0),(-.13,1,1,0,0),(.50,.83,.88,-.044,.013)],'cassure','dalle',phase=.7);s.create('Slab',cube,mat)
s=Stone();s.prism([(-.46,-.28),(.06,-.50),(.49,-.29),(.43,.17),(.14,.46),(-.40,.26)],
   [(-.42,.84,.86,-.03,.01),(-.02,1,1,0,0),(.47,.67,.84,-.015,.034)],'coiffe','dessus',chips=(1,4),phase=1.8);s.create('Cap',sharp,mat)
s=Stone();s.prism([(-.46,-.15),(-.10,-.44),(.49,-.25),(.30,.44),(-.22,.45)],
   [(-.47,.84,.88,0,0),(.022,1,1,.02,0),(.45,.44,.60,-.12,.053)],'cassure','eclat',phase=1.7);s.create('Chip',sharp,mat)
sc.unit_settings.system='METRIC';sc.unit_settings.scale_length=1
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'Vestiges-Rivage.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(OUT/'Vestiges-Rivage.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
