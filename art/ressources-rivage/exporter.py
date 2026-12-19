"""Réfection de matière UV des trois volumes originaux Blender, sans déplacer ni densifier leurs maillages."""
from pathlib import Path
import os,math
from collections import defaultdict
import bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
OUT=Path(os.environ.get('DUSKVARN_ART_OUT',D))
OUT.mkdir(exist_ok=True)
BASE=D.parent/'rivage/Rivage.blend'
NAMES=('logs','rocks','reeds')
tiles=['ecorce','coupe','schiste','cassure','lichen','tige','epi','feuille']
def uv(tile,u,v):
    i=tiles.index(tile);u=max(0,min(1,u));v=max(0,min(1,v))
    return ((i%4+(4+184*u)/192)/4,1-(i//4+(4+184*v)/192)/2)
def scaled(a,b,x):
    return (x-a)/max(b-a,.00001)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
with bpy.data.libraries.load(str(BASE),link=False) as (source,dest):
    assert set(NAMES).issubset(source.objects);dest.objects=list(NAMES)
nodes={}
for ob in dest.objects:
    sc.collection.objects.link(ob)
    ob.parent=None;ob.matrix_world.identity();ob.location=(0,0,0);ob.rotation_euler=(0,0,0);ob.scale=(1,1,1)
    nodes[ob.name]=ob
mat=bpy.data.materials.new('Rivage • écorce, schiste et épis')
mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.94
img=bpy.data.images.load(str(D/'textures/ressources-web.jpg'));img.pack()
node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.label='Pigments et trames originaux';node.image=img
mat.node_tree.links.new(node.outputs['Color'],bs.inputs['Base Color'])
for name in NAMES:
    o=nodes[name];m=o.data;m.update()
    original=m.color_attributes.active_color or m.color_attributes[0]
    colors=[]
    for f in m.polygons:
        colors.append(tuple(sum(original.data[i].color_srgb[k] for i in f.loop_indices)/len(f.loop_indices) for k in range(3)))
    while m.color_attributes:m.color_attributes.remove(m.color_attributes[0])
    shade=m.color_attributes.new(name='Relief',type='BYTE_COLOR',domain='POINT')
    while len(m.uv_layers):m.uv_layers.remove(m.uv_layers[0])
    layer=m.uv_layers.new(name='Atlas du rivage récoltable')
    shade=m.color_attributes["Relief"]
    # Les volumes contigus servent de repères UV. Ni décimation ni modification d’ancrage.
    adjacency=defaultdict(set)
    for edge in m.edges:
        i,j=edge.vertices;adjacency[i].add(j);adjacency[j].add(i)
    bounds={}
    for v in m.vertices:
        if v.index in bounds:continue
        queue=[v.index];indices={v.index}
        while queue:
            k=queue.pop()
            for v2 in adjacency[k]-indices:
                indices.add(v2);queue.append(v2)
        co=[m.vertices[i].co for i in indices]
        lo=Vector(tuple(min(p[k] for p in co) for k in range(3)))
        hi=Vector(tuple(max(p[k] for p in co) for k in range(3)))
        for i in indices:bounds[i]=(lo,hi,(lo+hi)*.5)
    for f,(r,g,b) in zip(m.polygons,colors):
        base=(r+g+b)/3;N=f.normal;C=f.center
        lo,hi,mid=bounds[f.vertices[0]]
        if name=='logs':
            tile='coupe' if abs(N.x)>.70 else 'ecorce'
        elif name=='rocks':
            tile='lichen' if g-r>.017 and g-b>.082 else 'cassure' if (base>.55 and abs(N.z)<.64 and C.z<hi.z-.065) or (N.z>.57 and C.z>lo.z+(hi.z-lo.z)*.76) else 'schiste'
        else:
            tile='epi' if C.z>.76 and r>g*.985 and g>b*1.07 else 'feuille' if g>r+.025 else 'tige'
        coords=[]
        for i in f.loop_indices:
            p=m.vertices[m.loops[i].vertex_index].co
            if tile=='ecorce':
                u=scaled(lo.x,hi.x,p.x)
                v=(math.atan2(p.y-mid.y,p.z-mid.z)/math.tau+.5)%1
            elif tile=='coupe':
                u=scaled(lo.y,hi.y,p.y);v=scaled(lo.z,hi.z,p.z)
                if hi.z-lo.z>.25:u=.5+(p.y-C.y)*3.6;v=.5+(p.z-C.z)*3.6
            elif tile in ('schiste','cassure','lichen'):
                if abs(N.z)>.64:
                    u=scaled(lo.x,hi.x,p.x);v=scaled(lo.y,hi.y,p.y)
                else:
                    ax=0 if abs(N.y)>abs(N.x) else 1
                    u=scaled(lo[ax],hi[ax],p[ax]);v=scaled(lo.z,hi.z,p.z)
                    if tile=='cassure':v=scaled(min(m.vertices[j].co.z for j in f.vertices),max(m.vertices[j].co.z for j in f.vertices),p.z)
            elif tile=='epi':
                u=(math.atan2(p.y-mid.y,p.x-mid.x)/math.tau+.5)%1
                v=scaled(max(lo.z,.74),hi.z,p.z)
            elif tile=='feuille':
                u=scaled(lo.z,hi.z,p.z);v=scaled(lo.x,hi.x,p.x) if abs(N.y)>abs(N.x) else scaled(lo.y,hi.y,p.y)
            else:
                u=scaled(lo.z,hi.z,p.z);v=(math.atan2(p.y-mid.y,p.x-mid.x)/math.tau+.5)%1
            coords.append([u,v])
        for axis in ([1] if tile=='ecorce' or tile=='tige' else [0] if tile=='epi' else []):
            span=[k[axis] for k in coords]
            if max(span)-min(span)>.61:
                for k in coords:
                    k[axis]=max(.71,k[axis]) if k[axis]>.5 else 1. if N.z<0 else 0.
        for i,(u,v) in zip(f.loop_indices,coords):
            layer.data[i].uv=uv(tile,u,v)
    # Une teinte neutre par sommet d’origine : pas de nouvelle séparation aux arêtes
    # pour des variations de couleur microscopiques ; les ruptures UV seules séparent.
    limits={'logs':(.12,.52),'rocks':(.01,.94),'reeds':(.18,1.20)}
    lo,hi=limits[name]
    for v in m.vertices:
        gray=.87+.13*max(0.,min(1.,scaled(lo,hi,v.co.z)))
        shade.data[v.index].color_srgb=(gray,gray,gray,1)
    m.materials.clear();m.materials.append(mat)
    m.calc_loop_triangles();print(name,len(m.vertices),len(m.loop_triangles))
    o['Source']='Volumes d’origine du Rivage, sommets et origine préservés ; reprise en UV et pigment original.'
    o['Planche-guide SHA-256']='68ba5dc000a3bef8fb65004ecf64858c342ab54b6d657efec225211ab59232f0'
    o.select_set(True)
sc.unit_settings.system='METRIC';sc.unit_settings.scale_length=1
bpy.context.preferences.filepaths.save_version=0
bpy.context.view_layer.objects.active=nodes['logs']
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'Ressources-Rivage.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(OUT/'Ressources-Rivage.glb'),export_format='GLB',use_selection=True,
    export_yup=True,export_skins=False,export_animations=False,export_vertex_color='ACTIVE',export_image_format='AUTO')
