"""Blender 4.3 : stock de basalte du Goulet, Y haut et pivot du jeu à l’origine en glTF."""
from pathlib import Path
from math import cos,sin,tau
import random,bpy

D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
mat=bpy.data.materials.new('Basalte du Goulet · coupe mate')
mat.use_nodes=True
bs=mat.node_tree.nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.92
bs.inputs['Specular IOR Level'].default_value=.26
im=mat.node_tree.nodes.new('ShaderNodeTexImage')
im.image=bpy.data.images.load(str(D/'textures/basalte-web.jpg'))
im.image.pack()
im.image.filepath='//textures/basalte-web.jpg'
mat.node_tree.links.new(im.outputs['Color'],bs.inputs['Base Color'])
verts,faces,tiles=[],[],[]
def uv(tile,u,v):
    return ((tile%3+.024+.952*u)/3,1-(tile//3+.024+.952*(1-v))/2)

def shard(x,z,rx,rz,h,angle,family,seed,n):
    rng=random.Random(seed)
    start=len(verts)
    base=[(rx*rng.uniform(.85,1.10),rz*rng.uniform(.90,1.10),rng.uniform(-.13,.13)) for _ in range(n)]
    leanx,leanz=rng.uniform(-.15,.12),rng.uniform(-.11,.12)
    for lvl,(height,spread) in enumerate([(-.18,.88),(.15,.99),(.74,.87),(1,.68)]):
        for i,(r,s,warp) in enumerate(base):
            th=angle+tau*i/n+warp
            slope=(.075*cos(th-.8)+rng.uniform(-.04,.04)) if lvl>1 else .018*cos(th)
            p=(x+cos(th)*r*spread+leanx*lvl/3,z+sin(th)*s*spread+leanz*lvl/3)
            verts.append((p[0],-p[1],h*height+slope))
    def face(ids,tile,coords):
        faces.append(tuple(start+i for i in ids));tiles.append((tile,coords))
    face(range(n),0,[(.5+.45*cos(tau*i/n),.5+.45*sin(tau*i/n)) for i in range(n)])
    for k in range(3):
        for i in range(n):
            j=(i+1)%n
            # The break bevel has its own mineral face, never a highlight sprite.
            tile=([0,1,2][(i+family)%3] if k<2 else [2,3,4][(i+family)%3])
            # Winding for (-Z,X) horizontal projection and Z-up in Blender.
            face(((k+1)*n+i,(k+1)*n+j,k*n+j,k*n+i),tile,[(.02,.92),(.96,.92),(.96,.06),(.02,.06)])
    ids=list(range(n))[::-1]
    face([3*n+i for i in ids],3+family%3,[(.5+.46*cos(tau*i/n),.5+.46*sin(tau*i/n)) for i in ids])

# The two banks leave a physical-looking empty seat for the pre-existing mast.
shard(-1.01,.04,.48,.41,1.05,.20,0,4109,7)
shard(-1.43,.31,.23,.27,.54,.42,1,4130,6)
shard(-.73,.40,.37,.31,.57,.10,2,4139,6)
shard(.91,-.07,.47,.38,.84,.38,1,4178,7)
shard(1.33,.16,.34,.34,.46,.24,2,4179,6)
shard(.77,.43,.28,.31,.54,.52,0,4192,5)

mesh=bpy.data.meshes.new('Dépôt de basalte · six éclats')
mesh.from_pydata(verts,[],faces)
mesh.materials.append(mat);mesh.update()
layer=mesh.uv_layers.new(name='Atlas')
for poly,(tile,coords) in zip(mesh.polygons,tiles):
    for li,(u,v) in zip(poly.loop_indices,coords):
        layer.data[li].uv=uv(tile,u,v)
obj=bpy.data.objects.new('ReserveBasalte',mesh)
sc.collection.objects.link(obj)
obj.select_set(True)
bpy.context.view_layer.objects.active=obj
mesh.calc_loop_triangles()
assert len(mesh.loop_triangles)<300
print('BASALTE_TRIANGLES',len(mesh.loop_triangles))
print('BASALTE_BOUNDS',[(round(min(p[i] for p in verts),4),round(max(p[i] for p in verts),4)) for i in range(3)])
bpy.ops.wm.save_as_mainfile(filepath=str(D/'ReserveBasalte.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'../../src/assets/reserve-basalte.glb'),export_format='GLB',use_selection=True,export_yup=True)
