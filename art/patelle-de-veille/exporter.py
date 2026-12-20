"""Patelle de veille : prototype art indépendant, Blender 4.3.2."""
from pathlib import Path
from math import cos,sin,pi,tau,exp
import bpy
import bmesh

D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
mat=bpy.data.materials.new('Patelle · ardoise, nacre, algues')
mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.84
bs.inputs['Specular IOR Level'].default_value=.27
im=mat.node_tree.nodes.new('ShaderNodeTexImage')
im.image=bpy.data.images.load(str(D/'textures/patelle-web.jpg'))
im.image.pack()
im.image.filepath='//textures/patelle-web.jpg'
mat.node_tree.links.new(im.outputs['Color'],bs.inputs['Base Color'])
mat.diffuse_color=(.35,.27,.39,1)
root=bpy.data.objects.new('PatelleRoot',None)
sc.collection.objects.link(root)
root.empty_display_type='ARROWS'
root.empty_display_size=.38
root['Contrat']='Origine entre les appuis. +Z avant en glTF (+X gauche), mètre. Coque pivot arrière, Lèvre pivot avant, Base au sol.'
root['Nature']='Gastéropode territorial. Prototype art (aucun agent de jeu ni collision).'

def xyz(p):return (p[0],-p[2],p[1])
zone={'coque':(2,324),'sole':(329,417),'levre':(422,472),'nacre':(478,510)}
def tex(tile,u,v):
    lo,hi=zone[tile]
    return ((lo+(hi-lo)*u)/512,1-(3+250*v)/256)

class Sculpt:
    def __init__(self):
        self.vertices=[];self.faces=[];self.uvs=[]
    def vert(self,p):
        self.vertices.append(p)
        return len(self.vertices)-1
    def face(self,ids,uv):
        self.faces.append(tuple(ids));self.uvs.append(uv)
    def ringed(self,rows,n,tile,point,dry=True):
        ring=[[self.vert(point(row,i/n*tau,i)) for i in range(n)] for row in rows]
        last=len(ring)-1
        self.face(ring[0][::-1],[tex(tile,.5+.28*cos(i/n*tau),.91+.045*sin(i/n*tau)) for i in range(n)][::-1])
        self.face(ring[last],[tex(tile,.5+.24*cos(i/n*tau),.09+.035*sin(i/n*tau)) for i in range(n)])
        for k in range(last):
            for i in range(n):
                j=(i+1)%n
                a,b,c,d=ring[k][i],ring[k+1][i],ring[k+1][j],ring[k][j]
                u0,u1=i/n,(i+1)/n
                v0,v1=rows[k][-1],rows[k+1][-1]
                if (i+k)%2:
                    self.face((a,b,d),[tex(tile,u0,v0),tex(tile,u0,v1),tex(tile,u1,v0)])
                    self.face((b,c,d),[tex(tile,u0,v1),tex(tile,u1,v1),tex(tile,u1,v0)])
                else:
                    self.face((a,b,c),[tex(tile,u0,v0),tex(tile,u0,v1),tex(tile,u1,v1)])
                    self.face((a,c,d),[tex(tile,u0,v0),tex(tile,u1,v1),tex(tile,u1,v0)])
    def build(self,name,pivot):
        verts=[xyz(tuple(p[i]-pivot[i] for i in range(3))) for p in self.vertices]
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(verts,[],self.faces);mesh.materials.append(mat);mesh.update()
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh);bm.free()
        lay=mesh.uv_layers.new(name='Atlas')
        # La recalculation des normales peut inverser une face fermée : les
        # UV suivent ses sommets d'origine plutôt que le sens des boucles.
        charts={tuple(sorted(ids)):dict(zip(ids,uvs)) for ids,uvs in zip(self.faces,self.uvs)}
        for p in mesh.polygons:
            mapping=charts[tuple(sorted(p.vertices))]
            for i in p.loop_indices:
                lay.data[i].uv=mapping[mesh.loops[i].vertex_index]
            if name!='Coque':p.use_smooth=True
        ob=bpy.data.objects.new(name,mesh)
        sc.collection.objects.link(ob)
        ob.parent=root;ob.location=xyz(pivot);ob.select_set(True)
        mesh.calc_loop_triangles()
        print('PATELLE',name,len(mesh.loop_triangles))
        return ob,len(mesh.loop_triangles)

# Une seule coque, nervures irrégulières et dos dissymétrique, pas de plaques.
shell=Sculpt()
coque=[
    (.255,1.015,1.30,0.,-.055,.96),(.288,1.055,1.34,0.,-.065,.842),
    (.369,.962,1.265,.008,-.081,.697),(.526,.818,1.09,-.014,-.122,.558),
    (.697,.632,.86,-.038,-.163,.42),(.862,.384,.611,-.091,-.204,.253),
    (.992,.204,.331,-.112,-.235,.133),(1.095,.079,.151,-.15,-.26,.067),
]
def top(row,a,i):
    y,rx,rz,x0,z0,_=row
    rib=.056*cos(a*8+.47)+.023*sin(a*3+1)+.018*cos(a*5)
    pinch=1-.12*sin(a)*max(0,cos(a))
    heave=(1-y/1.26)*(.023*sin(a*4+.24)+.014*cos(a*7))
    return (x0+(rx+rib)*sin(a)*pinch,y+heave,z0+(rz+rib*.81)*cos(a))
shell.ringed(coque,20,'coque',top)
shell_obj,shell_n=shell.build('Coque',(0,.27,-.97))

# Sole continue, ondulation discrète d'algues et quatre replis longs intégrés.
base=Sculpt()
sole=[(0.,.41,.56,0.,-.09,.94),(.073,.73,.96,.004,-.055,.75),(.151,1.06,1.36,-.005,-.048,.48),(.233,1.018,1.32,-.01,-.072,.22),(.300,.88,1.18,0.,-.13,.09)]
def under(row,a,i):
    y,rx,rz,x0,z0,_=row
    r=.033*sin(a*7+.4)+.017*cos(a*4-.8)
    return (x0+(rx+r)*sin(a),y if y==0 else y+.012*cos(a*11),z0+(rz+r)*cos(a))
base.ringed(sole,20,'sole',under)
base_obj,base_n=base.build('Base',(0,0,0))

# La lèvre antérieure vit sous le bord coquille. Le sourire est un pli de
# manteau, pas une bouche dentée ou des yeux ; deux gouttes nacrées inégales.
lip=Sculpt()
levre=[(.115,.55,.330,0.,1.02,.92),(.154,.716,.350,-.028,1.051,.70),(.221,.764,.361,-.032,1.05,.34),(.266,.678,.290,-.023,1.039,.13)]
def edge(row,a,i):
    y,rx,rz,x0,z0,_=row
    fold=.016*sin(a*7-.46)+.01*cos(a*11)
    return (x0+(rx+fold)*sin(a),y+.016*cos(a*9),z0+(rz+fold)*cos(a))
lip.ringed(levre,16,'levre',edge)
for cx,cy,cz,rx,rz in [(-.322,.228,1.362,.068,.035),(.154,.232,1.410,.041,.025)]:
    rows=[(cy-.026,.52,.78),(cy,.98,.18),(cy+.026,.55,.12),(cy+.033,.18,.09)]
    def droplet(row,a,i):
        y,r,_=row
        return (cx+r*rx*sin(a),y,cz+r*rz*cos(a))
    lip.ringed(rows,7,'nacre',droplet)
lip_obj,lip_n=lip.build('Levre',(0,.21,.45))
root.select_set(True)
bpy.context.view_layer.objects.active=root
assert shell_n+base_n+lip_n<=1000
assert all(abs(ob.scale[i]-1)<1e-8 for ob in (shell_obj,base_obj,lip_obj) for i in range(3))
bpy.ops.wm.save_as_mainfile(filepath=str(D/'PatelleDeVeille.blend'),compress=True)
out=D/'../../src/assets/patelle-de-veille.glb'
bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',use_selection=True,export_yup=True)
assert out.stat().st_size<85000
