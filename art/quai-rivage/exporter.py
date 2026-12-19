"""Modules sculptés du quai et de la bordée : un mètre unité à l'origine glTF."""
from pathlib import Path
import math,random,bpy
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
mat=bpy.data.materials.new('Quai de la première grève | pigments');mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.89
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(D/'textures/quai-web.jpg'));tex.image.pack();tex.image.filepath='//textures/quai-web.jpg'
mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
def b2g(p):return (p[0],-p[2],p[1])
def uv(k,u,v):return ((k%4+.026+.948*u)/4,1-(k//4+.045+.910*(1-v))/3)
def part(name,stations,ring,profile,faces,ends,display,reverse=False):
    v=[b2g(profile(t,j)) for t in stations for j in range(ring)]
    f=[];uvs=[]
    def add(ids,k,coords):
        src=[uv(k,u,y) for u,y in coords]
        f.append(ids[::-1] if reverse else ids)
        uvs.append(src[::-1] if reverse else src)
    for i in range(len(stations)-1):
        for j in range(ring):
            q=(j+1)%ring
            add((i*ring+j,i*ring+q,(i+1)*ring+q,(i+1)*ring+j),*faces(i,j))
    start=[profile(stations[0],j) for j in range(ring)]
    end=[profile(stations[-1],j) for j in range(ring)]
    axis=0 if name.startswith('Deck') else (2 if name.startswith('Border') else 1)
    ext=[j for j in range(3) if j!=axis]
    cap=lambda vs:[(.50+p[ext[0]]*.86,.50+p[ext[1]]*.86) for p in vs]
    add(tuple(reversed(range(ring))),ends[0],cap(start)[::-1])
    add(tuple(range(len(v)-ring,len(v))),ends[1],cap(end))
    geo=bpy.data.meshes.new(name);geo.from_pydata(v,[],f);geo.update();geo.materials.append(mat)
    layer=geo.uv_layers.new(name='Atlas')
    for p,q in zip(geo.polygons,uvs):
        for li,co in zip(p.loop_indices,q):layer.data[li].uv=co
    o=bpy.data.objects.new(name,geo);sc.collection.objects.link(o);o.location=b2g(display);o.select_set(True)
    geo.calc_loop_triangles();print(name,'TRIS',len(geo.loop_triangles))
    return o

def angular(i,left=.05,h=.13):
    return [(-.5,-.5+h),(-.5+left,-.5),(.5-left,-.5),(.5,-.5+h),
            (.5,.5-h),(.5-left,.5),(-.5+left,.5),(-.5,.5-h)][i]
def stretched(t,u,v):return [(t[0],u),(t[0],v),(t[1],v),(t[1],u)]
def deck(k):
    rng=random.Random(412+k);sections=[0,(.42,.59,.36,.63)[k],1]
    trim=[[rng.uniform(.002,.047) for j in range(8)] for t in sections]
    end=[[rng.uniform(.008,.025) for j in range(8)] for t in sections]
    def profile(t,j):
        i=sections.index(t);z,y=angular(j,.045,.22)
        top=trim[i][j];x=t-.5
        if i!=1:x*=1-end[i][j]
        return x, y*(1-top),z*(1-trim[i][(j+4)%8]*.78)
    def face(i,j):
        # L'axe du grain est X ; l'arête chanfreinée reprend le ton de la face courante.
        row=(.04,.18,.38,.56,.05,.06,.85,.66)[j]
        stop=(.22,.35,.58,.77,.13,.94,.96,.85)[j]
        return (k if j in (4,5,6) else 4,stretched(sections[i:i+2],row,stop))
    return part('Deck'+'ABCD'[k],sections,8,profile,face,(5,5),((k-1.5)*1.23,0,0),True)

def upright(name,n,atlas_id,ends,loc):
    rng=random.Random(89+n);phase=[rng.uniform(-1,1) for i in range(n)]
    def shape(t,j):
        a=j*math.tau/n
        if name=='Pile':
            # Dans le prisme du secours : six côtés, .52 au pied et .40 en tête.
            r=.506+(.381-.506)*t + phase[j]*.012
            # Les faces sont continues ; usure visible de la surface au niveau de l'eau.
            y=(t-.5)*.995
        else:
            r=.477+phase[j]*.017
            y=(t-.5)*(.97+phase[(j+2)%n]*.023)
        return math.sin(a)*r,y,math.cos(a)*r
    return part(name,[0,1],n,shape,lambda i,j:(atlas_id,stretched((0,1),.072+.102*(j%7),.24+.102*(j%7))),ends,loc)

def wreck(name,kind,loc):
    sections=[0,.47,1];rng=random.Random(532+kind)
    rag=[[rng.uniform(.012,.068) for j in range(8)] for t in sections]
    def profile(t,j):
        a,b=angular(j,.13,.14);i=sections.index(t)
        taper=[.76,.93,.88][i] if kind!=1 else [.91,.98,.69][i]
        bow=[-.052,.009,.038][i] if kind!=1 else [.050,-.006,-.03][i]
        axis=(t-.5)*(1-rag[i][j])
        if kind==2:
            return a*taper+bow,axis,b*(.95-rag[i][(j+4)%8])
        return a*(taper-rag[i][j])+bow,b*(taper-rag[i][(j+3)%8]),axis
    return part(name,sections,8,profile,lambda i,j:([8,11,10][kind],stretched(sections[i:i+2],.075+.115*(j%7),.24+.105*(j%7))),(9,9),loc,kind==2)

objs=[deck(k) for k in range(4)]
objs += [upright('Pile',6,6,(5,7),(-1.35,0,1.24)),upright('Head',8,6,(5,7),(-.1,0,1.24))]
objs += [wreck('BorderA',0,(1.13,0,1.18)),wreck('BorderB',1,(2.3,0,1.18)),wreck('Rib',2,(3.4,0,1.24))]
for o in bpy.context.selected_objects:o.select_set(o in objs)
bpy.context.view_layer.objects.active=objs[0]
sc['Contrat']='Origine centre de chaque module glTF ; poser sur les 23 lames, 16 fûts, 16 bouts, 16 fragments et 4 membrures existants.'
sc['Planche privée SHA-256']='225c286f59e8ee247bccee226ba28153a3e7d8bbbc379d88f14af9cca517f3f3'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Quai.blend'),compress=True)
for o in objs:o.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=str(D/'Quai.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
