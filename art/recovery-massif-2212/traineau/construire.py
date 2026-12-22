"""Reconstruction de l'asset Blender de laboratoire, axe glTF +Z avant."""
import bpy, math
from mathutils import Vector
from pathlib import Path
D=Path(__file__).resolve().parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for m in list(bpy.data.materials):bpy.data.materials.remove(m)
mat=bpy.data.materials.new('Traîneau · atlas frêne & lin');mat.use_nodes=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.89
im=bpy.data.images.load(str(D/'textures/traineau-web.jpg'));im.pack();im.filepath='//textures/traineau-web.jpg'
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=im
mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
parts=[]
def conv(p): return (p[0],-p[2],p[1])
def uv(k,u,v):
    return ((k%4+.026+.948*u)/4,1-((k//4)+.026+.948*(1-v))/2)
def part(name,v,fs,data):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata([conv(p) for p in v],[],fs);mesh.update()
    assert len(mesh.polygons)==len(data)
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    mesh.materials.append(mat)
    layer=mesh.uv_layers.new(name='Atlas')
    for poly,(tile,coords) in zip(mesh.polygons,data):
        assert len(poly.loop_indices)==len(coords)
        for i,(u,vv) in zip(poly.loop_indices,coords):layer.data[i].uv=uv(tile,u,vv)
        poly.use_smooth=False
    parts.append(obj);return obj

def sweep(name,path,profile,base,accent=False,preferred=(1,0,0),round_rope=False,end=3):
    path=[Vector(p) for p in path];profile=list(profile);N=len(profile);v=[];fs=[];data=[]
    distance=[0]
    for i in range(1,len(path)):distance.append(distance[-1]+(path[i]-path[i-1]).length)
    total=distance[-1]
    for i,p in enumerate(path):
        t=(path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
        u=Vector(preferred)-t*Vector(preferred).dot(t)
        if u.length<.05:
            u=Vector((0,1,0))-t*t.y
        if u.length<.05:u=Vector((0,0,1))-t*t.z
        u.normalize();w=t.cross(u).normalized()
        if round_rope and i:
            pre=uold-t*uold.dot(t)
            if pre.length>.05:u=pre.normalized();w=t.cross(u).normalized()
        uold=u
        v.extend(tuple(p+a*u+b*w) for a,b in profile)
    for i in range(len(path)-1):
        for j in range(N):
            jn=(j+1)%N
            fs.append((i*N+j,i*N+jn,(i+1)*N+jn,(i+1)*N+j))
            tone=base
            if not round_rope and base!=5:tone=(6 if j in (5,6,7) else base)
            if accent and i>=len(path)-4:tone=5
            z0=distance[i]/total;z1=distance[i+1]/total
            data.append((tone,[(.06,z0),(.94,z0),(.94,z1),(.06,z1)]))
    a=max(abs(x) for x,y in profile);b=max(abs(y) for x,y in profile)
    cap=[(.08+.84*(x+a)/(2*a),.08+.84*(y+b)/(2*b)) for x,y in profile]
    fs.append(tuple(reversed(range(N))));data.append((base if round_rope else end,list(reversed(cap))))
    fs.append(tuple((len(path)-1)*N+j for j in range(N)));data.append((base if round_rope else (5 if accent else end),cap))
    return part(name,v,fs,data)
def chamfer(w,h,c=.007):
    a=w/2;b=h/2;c=min(c,a*.45,b*.45)
    return [(a,-b+c),(a,b-c),(a-c,b),(-a+c,b),(-a,b-c),(-a,-b+c),(-a+c,-b),(a-c,-b)]
def plank(name,a,b,width,height,tile,preferred=(1,0,0),accent=False):
    a=Vector(a);b=Vector(b);t=b-a;path=[a,b]
    return sweep(name,path,chamfer(width,height),tile,accent=accent,preferred=preferred)
rail=[(-.516,.066),(-.47,.038),(-.40,.029),(-.28,.029),(0,.029),(.28,.029),(.40,.036),(.45,.060),(.49,.111),(.518,.190)]
for side,label in [(-1,'G'),(1,'D')]:
    sweep('Patin_'+label,[(side*.32,y,z) for z,y in rail],chamfer(.067,.058,.010),0,accent=True)
    for i,z in enumerate([-.255,.185]):
        plank(f'Montant_{label}_{i}',(side*.32,.056,z-.028),(side*.292,.266,z+.025),.081,.065,0,preferred=(1,0,0))
        plank(f'Entretoise_{label}_{i}',(side*.315,.075,z+(.112 if i==0 else -.10)),(side*.294,.226,z),.055,.046,2)
for i,z in enumerate([-.24,.21]):
    plank(f'Traverse_{i}',(-.354,.267,z),(.354,.267,z),.079,.062,0,preferred=(0,0,1))
for i,x in enumerate([-.184,0,.184]):
    z0=[-.421,-.430,-.416][i];z1=[.263,.283,.257][i]
    plank(f'Planche_assise_{i}',(x,.326,z0),(x,.326,z1),.171,.052,[1,2,1][i])
plank('Butée_avant_ocre',(-.285,.329,.290),(.285,.329,.290),.083,.055,5,preferred=(0,0,1))
plank('Barrette_arriere',(-.269,.302,-.393),(.269,.302,-.393),.045,.031,0,preferred=(0,0,1))
def rope(name,path,r=.010):
    profile=[(r*math.cos(2*math.pi*i/5),r*math.sin(2*math.pi*i/5)) for i in range(5)]
    return sweep(name,path,profile,4,preferred=(0,1,0),round_rope=True)
for side,tag in [(-1,'G'),(1,'D')]:
    for ix,z in enumerate([-.24,.21]):
        path=[]
        for j in range(17):
            a=2*math.pi*j/8
            xx=side*(.292+.034*(j/16))
            yy=.267+.050*math.cos(a)
            zz=z+.056*math.sin(a)
            path.append((xx,yy,zz))
        rope(f'Ligature_{tag}_{ix}',path,.0085)
        xx=side*.319
        rope(f'Noeud_{tag}_{ix}',[(xx,.227,z-.015),(xx+side*.007,.205,z-.008),(xx,.193,z+.013),(xx-side*.013,.211,z+.021)],.012)
rope('Poignee_de_traction',[(-.32,.171,.493),(-.284,.209,.484),(-.20,.245,.463),(-.10,.256,.452),(0,.262,.449),(.10,.256,.452),(.20,.245,.463),(.284,.209,.484),(.32,.171,.493)],.012)
for side,tag in [(-1,'G'),(1,'D')]:
    path=[]
    for i in range(9):
        a=2*math.pi*i/8
        path.append((side*(.32-.005*i/8)+.030*math.cos(a),.173+.035*math.sin(a),.489-.020*i/8))
    rope('Attache_poignee_'+tag,path,.008)
scene=bpy.context.scene
scene['Contract']='LAB: metre, pivot base (0,0,0), +Z glTF devant; aucun collider exporté. Contacts simulés x±.32,z±.45, carte au sol.'
scene['Pose héros proposée']='Seat centre (0,.352,-.12), pieds (±.21,.354,.22); ancrages non exportés. Nouvelle pose luge dédiée, pas rameur natif.'
for obj in parts: obj.select_set(True)
bpy.context.view_layer.objects.active=parts[0]
scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Traineau.blend'),compress=True)
bpy.ops.object.join()
obj=bpy.context.object;obj.name='Traineau';obj.data.name='Maillage_Traineau'
obj.data.calc_loop_triangles()
print('TRIS',len(obj.data.loop_triangles),'verts',len(obj.data.vertices),'parts_source',len(parts))
print('BLENDER_BOUNDS',[(min(v.co[k] for v in obj.data.vertices),max(v.co[k] for v in obj.data.vertices)) for k in range(3)])
bpy.ops.export_scene.gltf(filepath=str(D/'Traineau.glb'),export_format='GLB',use_selection=True,
 export_yup=True,export_skins=False,export_animations=False,export_vertex_color='NONE')
