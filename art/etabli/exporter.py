"""L'établi du Naufragé. Blender 4.3+, dimensions en m. Génère .blend et GLB sans la scène studio."""
import math,sys,random
from pathlib import Path
import bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
TILES=['plateau','pied','boisclair','patine','fil','filbout','bout','fer','silex','manche','noeud','clou']
V=[];F=[];Uvs=[];GROUPS={};R=random.Random(274)
bpy.ops.wm.read_factory_settings(use_empty=True)
def uv(name,u,v):
    i=TILES.index(name);return ((i%4 + .018+.964*u)/4,1.-(i//4+.023+.954*(1-v))/3)
def face(ids,coords,tex):
    F.append(tuple(ids));Uvs.append([uv(tex,*t) for t in coords])
def ring(pos,coords,name):
    ix=len(V)
    V.extend([tuple(pos+offset) for offset in coords])
    ids=list(range(ix,ix+len(coords)));GROUPS.setdefault(name,[]).extend(ids);return ids
def wood(name,p0,p1,w,h,tex,*,rag=.020,roll=0,up=(0,0,1),mid=False):
    a=Vector(p0);b=Vector(p1);e=(b-a).normalized()
    top=Vector(up);top=(top-e*top.dot(e)).normalized()
    side=top.cross(e)
    c=math.cos(roll);s=math.sin(roll)
    side,top=side*c+top*s,top*c-side*s  # side x top = along
    # Octagonal sawn section. Long boards gain an individual nick along each waney edge.
    prof=[(-.5,-.35),(-.39,-.5),(.38,-.5),(.5,-.34),(.5,.32),(.39,.5),(-.40,.5),(-.5,.35)]
    rings=[];fractions=[0,.39,.68,1] if mid else [0,1]
    for j,t in enumerate(fractions):
        dys=[R.uniform(-rag,rag)*min(w,h) for _ in prof]
        cross=[side*(u*w + R.uniform(-rag,rag)*w)+top*(v*h + dys[k])+e*R.uniform(-rag,rag)*min(w,h) for k,(u,v) in enumerate(prof)]
        if mid and j==2:cross[5]-=(side*.028+top*.009)
        rings.append(ring(a.lerp(b,t),cross,name))
    for j in range(len(rings)-1):
        for k in range(8):
            K=(k+1)%8
            ul=.06+.80*fractions[j];ur=.06+.80*fractions[j+1]
            vv=.07+((k*3+len(name))%5)*.069; span=.43 if k%2==1 else .27
            face((rings[j][k],rings[j][K],rings[j+1][K],rings[j+1][k]),[(ul,vv),(ul,vv+span),(ur,vv+span),(ur,vv)],tex)
    for ids,end in [(rings[0][::-1],True),(rings[-1],False)]:
        capuv=[(u+.5,v+.5) for u,v in prof];face(ids,capuv[::-1] if end else capuv,'bout' if tex not in ('fer','silex') else tex)
def lathe(name,a,b,profile,tex,n=10,*,captex=None,irreg=0,ang=0):
    a,b=Vector(a),Vector(b);axis=(b-a).normalized()
    up=Vector((0,0,1)) if abs(axis.z)<.87 else Vector((0,1,0))
    u=(up.cross(axis)).normalized();v=axis.cross(u)
    rings=[]
    for j,(t,r) in enumerate(profile):
        dirs=[u*(math.cos(k*math.tau/n+ang)*(r*(1+irreg*math.sin(3*k+.7*j))))+v*(math.sin(k*math.tau/n+ang)*(r*(1+irreg*math.sin(3*k+.7*j)))) for k in range(n)]
        rings.append(ring(a.lerp(b,t),dirs,name))
    for j in range(len(profile)-1):
        for k in range(n):
            K=(k+1)%n;h=profile[j][0];H=profile[j+1][0]
            face((rings[j][k],rings[j][K],rings[j+1][K],rings[j+1][k]),[(k/n,h),( (k+1)/n,h),((k+1)/n,H),(k/n,H)],tex)
    uvs=[(.5+.48*math.cos(k*math.tau/n+ang),.5+.48*math.sin(k*math.tau/n+ang)) for k in range(n)]
    face(rings[0][::-1],uvs[::-1],captex or tex);face(rings[-1],uvs,captex or tex)
# +X is the vise end. -Y faces camera. Bevelled, crooked stiles anchor into ground.
for dx in (-1,1):
    for dy in (-1,1):
        wood('Quatre pieds',(.76*dx,dy*.35,-.11),(.73*dx,dy*.32,.97),.17,.155,'pied',up=(1,0,0),rag=.035)
for dy in (-1,1):
    wood('Traverses patinées',(-.75,dy*.335,.35),(.75,dy*.335,.35),.095,.135,'patine',rag=.05)
for dx in (-1,1):
    wood('Entretoises',(dx*.73,-.34,.40),(dx*.73,.34,.40),.105,.12,'pied')
for dx in (-1,1):
    wood('Contrefiches',(dx*.715,-.335,.63),(dx*.473,-.335,.933),.095,.105,'pied',up=(0,1,0))
    wood('Contrefiches',(dx*.717,.336,.66),(dx*.52,.336,.932),.09,.09,'pied',up=(0,1,0))
wood('Ceinture',(-.82,-.353,.905),(.82,-.353,.905),.115,.12,'pied')
wood('Ceinture',(-.82,.35,.905),(.82,.35,.905),.11,.12,'pied')
for j in range(4):
    y=-.381+j*.251
    wood('Plateau',(-1.045+R.uniform(-.015,.014),y,.998),(.868+R.uniform(-.01,.012),y+.002,.998),.246,.143,'plateau',mid=True,rag=.025)
# Small square dowel heads holding the top. They are nearly flush and not new metal fittings.
for x in (-.73,.73):
    for y in (-.38,.374):
        lathe('Chevilles',(x,y,1.065),(x,y,1.071),[(0,.018),(1,.015)],'bout',6)
# Timber vise on right: fixed and movable jaw, dark hand-cut pin with thread ridges.
for x in (.864,.986):
    wood('Mors de bout',(x,-.449,.986),(x,-.063,.987),.081,.236,'boisclair',rag=.026)
lathe('Vis étau',(.841,-.249,.968),(1.142,-.249,.968),[(0,.032),(.79,.033),(.82,.054),(.95,.055),(1,.043)],'fer',8,captex='clou',ang=.18)
for x in (.928,1.047,1.071):
    lathe('Filets',(x-.008,-.249,.968),(x+.008,-.249,.968),[(0,.034),(.47,.043),(1,.035)],'clou',8)
# Two split boards: long axis lies diagonally to the table and edges read individually even in iso.
def board(cx,cy,z,L,W,H,r):
    dx=math.cos(r)*L*.5;dy=math.sin(r)*L*.5
    wood('Débit de planches',(cx-dx,cy-dy,z),(cx+dx,cy+dy,z),W,H,'boisclair',rag=.047,mid=True)
board(.41,.028,1.105,.724,.219,.058,.075);board(.396,.061,1.177,.728,.213,.080,.207)
# Continuous spool wound in six thick helixes conveyed by silhouette and painted twist.
p0=(-.645,.022,1.071);p1=(-.645,.022,1.321)
profile=[(0,.122),(.075,.144)]
for j in range(4):profile+=[(.13+j*.194,.137),(.23+j*.194,.146)]
profile +=[(.947,.145),(1,.123)]
lathe('Bobine de chanvre',p0,p1,profile,'fil',11,captex='filbout',irreg=.022)
# Stone mallet lies across the tabletop. A polygonal stone hammerhead and two wrappings.
hs=Vector((-.328,-.324,1.111));he=Vector((-.121,.205,1.163));line=he-hs
lathe('Manche de maillet',hs,he,[(0,.028),(.05,.037),(.62,.031),(.90,.038),(1,.035)],'manche',8,captex='bout',irreg=.022)
st=Vector((-.117,.19,1.190));ax=Vector((.924,-.376,0)).normalized()
lathe('Tête de silex',st-ax*.159,st+ax*.159,[(0,.066),(.11,.092),(.34,.094),(.66,.086),(.87,.098),(1,.068)],'silex',6,irreg=.13,ang=.3)
for t in (.445,.60):
    q=st+ax*((t-.5)*.318)
    lathe('Ligatures',q-ax*.014,q+ax*.014,[(0,.088),(.27,.096),(.71,.096),(1,.087)],'noeud',8)
# Build one geometry and tangent-friendly UV atlas.
m=bpy.data.meshes.new('Etabli — maillage du rivage');m.from_pydata(V,[],F);m.update()
o=bpy.data.objects.new('Workbench',m);bpy.context.collection.objects.link(o)
for name,indices in GROUPS.items():o.vertex_groups.new(name=name).add(indices,1.,'REPLACE')
uvlay=m.uv_layers.new(name='Atlas');
for f,uvs in zip(m.polygons,Uvs):
    for j,uv0 in zip(f.loop_indices,uvs):uvlay.data[j].uv=uv0
mat=bpy.data.materials.new('Pigments — bois et pierre');mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.89
img=bpy.data.images.load(str(D/'textures/etabli-web.jpg'));img.pack()
node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.image=img;node.label='Atlas original : bois, corde, matière minérale';node.location=(-380,270)
mat.node_tree.links.new(node.outputs['Color'],bs.inputs['Base Color'])
o.data.materials.append(mat);o['Planche DA privée SHA-256']='2068290924fcf44d4eadac3c8725de8121d6437f49b91981bc26b73cc84a7051'
sc=bpy.context.scene;sc.unit_settings.system='METRIC';sc.unit_settings.scale_length=1
bpy.context.view_layer.objects.active=o;o.select_set(True)
from mathutils import Euler
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_distance=3.0
            area.spaces.active.region_3d.view_location=(0,0,.61)
            area.spaces.active.region_3d.view_rotation=Euler((1.06,0,.30),'XYZ').to_quaternion()
            area.spaces.active.shading.color_type='TEXTURE'
bpy.context.preferences.filepaths.save_version=0
m.calc_loop_triangles();print('TRIS:',len(m.loop_triangles))
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Etabli.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'Etabli.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
