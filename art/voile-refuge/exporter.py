"""Blender 4.3.2 : toile du premier choix, mesurée dans l'espace du refuge."""
from pathlib import Path
from math import cos,sin,tau
import bpy
import bmesh
from mathutils import Vector

D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
img=bpy.data.images.load(str(D/'textures/voile-web.jpg'))
img.pack()
img.filepath='//textures/voile-web.jpg'
def material(name,rough,double):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.use_backface_culling=not double
    nd=m.node_tree.nodes;bs=nd.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=rough;bs.inputs['Specular IOR Level'].default_value=.24
    t=nd.new('ShaderNodeTexImage');t.image=img;m.node_tree.links.new(t.outputs['Color'],bs.inputs['Base Color'])
    return m
fabric=material('Chanvre de récupération',.91,True)
wood=material('Bois de gréement et chanvre',.85,False)

class Sculpt:
    def __init__(self):
        self.v=[];self.f=[];self.uvs=[]
    def vert(self,p):
        # Blender z-up, axe avant -Y ; le GLB est y-up et avant +Z.
        self.v.append((p[0],-p[2],p[1]));return len(self.v)-1
    def face(self,ids,uv):
        self.f.append(tuple(ids));self.uvs.append(uv)
    def beam(self,a,b,r1,r2,tile,facets=8):
        a,b=Vector(a),Vector(b)
        w=(b-a).normalized()
        u=w.cross(Vector((.95,.11,.14))).normalized()
        v=w.cross(u)
        rings=[]
        for p,r in ((a,r1),(b,r2)):
            rings.append([self.vert(p+r*((1+(.09 if i%2 else -.04))*cos(tau*i/facets)*u+sin(tau*i/facets)*v)) for i in range(facets)])
        x0=(384+tile*32+2)/512;x1=(412+tile*32)/512
        self.face(rings[0][::-1],[(x0,.24)]*facets)
        self.face(rings[1],[(x0,.70)]*facets)
        for i in range(facets):
            n=(i+1)%facets
            self.face([rings[0][i],rings[0][n],rings[1][n],rings[1][i]],[(x0,.08),(x1,.08),(x1,.85),(x0,.85)])
    def build(self,name,mat,recalc=False):
        me=bpy.data.meshes.new(name)
        me.from_pydata(self.v,[],self.f);me.materials.append(mat);me.update()
        if recalc:
            bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(me);bm.free()
        lay=me.uv_layers.new(name='Atlas')
        for p,coords in zip(me.polygons,self.uvs):
            for i,uv in zip(p.loop_indices,coords):
                lay.data[i].uv=uv
        ob=bpy.data.objects.new(name,me);sc.collection.objects.link(ob);ob.select_set(True)
        me.calc_loop_triangles()
        print(name,len(me.loop_triangles))
        return ob

# Tous les points du textile restent en façade. Les deux appuis reposent
# sur les points X/Z historiques ; des liens courts reprennent dans le rocher.
frame=Sculpt()
for side in (-1,1):
    foot=(side*1.69,-.23,1.24);cap=(side*1.63,2.52,1.30)
    elbow=(side*1.53,2.47,1.52);nose=(side*1.16,2.54,1.89)
    frame.beam(foot,cap,.125,.095,0)
    frame.beam((side*1.64,2.25,1.28),elbow,.058,.053,1,7)
    frame.beam(cap,nose,.087,.055,1)
    frame.beam(elbow,nose,.052,.043,0,7)
    for i in range(3):
        y=2.425+i*.035
        frame.beam((side*1.67,y,1.25),(side*1.59,y+.018,1.36),.104-i*.007,.091-i*.006,2,7)
for a,b in [
   ((-.99,2.397,1.025),(-.98,2.62,1.125)),
   ((0.,2.382,1.462),(0.,2.62,1.545)),
   ((.98,2.378,.96),(.98,2.62,1.095)),
]:
    mid=tuple((a[i]+b[i])*.5 for i in range(3))
    frame.beam(a,(mid[0],mid[1]-.018,mid[2]+.025),.029,.025,2,6)
    frame.beam((mid[0],mid[1]-.018,mid[2]+.025),b,.025,.025,2,6)
    # Petit taquet visible là où la corde est fixée.
    frame.beam((a[0]-.064,a[1]+.045,a[2]-.033),(a[0]+.064,a[1]+.045,a[2]-.027),.052,.049,1,7)
frame.build('Frame',wood,True)

band=[(-1.18,.96,1.88),(-.60,1.38,2.12),(0,1.54,2.22),(.60,1.36,2.12),(1.18,.95,1.88)]
cloth=Sculpt()
N,M=20,6
grid=[]
for i in range(N+1):
    k=min(3,i*4//N);p=i*4/N-k
    x,z0,z1=[a+(b-a)*p for a,b in zip(band[k],band[k+1])]
    line=[]
    for j in range(M+1):
        v=j/M
        y=2.62-.079*v+.020*sin(tau*v*.5)*(.2+.8*abs(sin(tau*i/N*1.5)))
        line.append(cloth.vert((x,y,z0+(z1-z0)*v)))
    grid.append(line)
    def uv(ii,jj):
        return ((2+378*ii/N)/512,1-(3+250*jj/M)/256)
for i in range(N):
    for j in range(M):
        ids=[grid[i][j],grid[i][j+1],grid[i+1][j+1],grid[i+1][j]]
        uv0=[uv(i,j),uv(i,j+1),uv(i+1,j+1),uv(i+1,j)]
        cloth.face(ids,uv0)
cloth.build('Cloth',fabric)
bpy.ops.wm.save_as_mainfile(filepath=str(D/'VoileRefuge.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'../../src/assets/voile-refuge.glb'),export_format='GLB',use_selection=True,export_yup=True)
