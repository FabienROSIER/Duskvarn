"""Blender : garde le panneau Rivage et ne modifie que son UV et son matériau."""
from collections import Counter, defaultdict
from math import atan2, cos, sin, tau
from pathlib import Path

import bpy

D=Path(__file__).resolve().parent
sc=bpy.context.scene
wall=sc.objects['wall']
for o in bpy.data.objects[:]:
    if o is not wall:
        bpy.data.objects.remove(o,do_unlink=True)
wall.name='Wall'; wall.location=(0,0,0)
g=wall.data; g.name='Palissade de bois récupéré'
parent=list(range(len(g.vertices)))
def root(i):
    if i!=parent[i]: parent[i]=root(parent[i])
    return parent[i]
for edge in g.edges:
    a,b=edge.vertices
    parent[root(b)]=root(a)
parts=defaultdict(list)
indices=defaultdict(set)
for f in g.polygons:
    i=root(f.vertices[0]);parts[i].append(f);indices[i].update(f.vertices)

mat=bpy.data.materials.new('Bois de lames, bout taillé et chanvre')
mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.93
bs.inputs['Metallic'].default_value=0
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(D/'textures/mur-web.jpg'))
tex.image.pack();tex.image.filepath='//textures/mur-web.jpg'
mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
g.materials.clear();g.materials.append(mat)
uv=g.uv_layers.new(name='Atlas')
history=Counter()
def span(v,a,b):
    return min(1,max(0,(v-a)/max(1e-10,b-a)))
def pcoord(i):
    x,y,z=g.vertices[i].co
    return (x,z,-y)
def polar(x,z,cx,cz):
    return (atan2(z-cz,x-cx)/tau+.5)%1
def atlas(k,u,v):
    # Garde des bords suffisants même avec le filtrage mipmap.
    return ((k%4+.038+.924*u)/4,1-(k//4+.038+.924*(1-v))/4)

for i,faces in parts.items():
    lo=tuple(min(t) for t in zip(*(pcoord(p) for p in indices[i])))
    hi=tuple(max(t) for t in zip(*(pcoord(p) for p in indices[i])))
    x0,z0=(lo[0]+hi[0])*.5,(lo[2]+hi[2])*.5
    width,height,depth=(b-a for a,b in zip(lo,hi))
    if width>2.65 and hi[2]<0:
        family='lisse haute' if lo[1]>1.0 else 'lisse basse'
        tile=13 if lo[1]>1.0 else 14
    elif width>2:
        family='diagonale';tile=12
    elif lo[1] < -.17 and height>1.8:
        family='poteau';tile=9
    elif height>.20 and lo[1]>=1.99 and abs(x0)>1.12:
        family='pointe';tile=10
    elif abs(x0)>1.15 and depth>.19 and .09<height<.13:
        family='chanvre';tile=11
    elif width>.28 and depth>.14 and height<.05:
        family='bout de lame';tile=8
    elif width>.28 and height>1.65:
        family='lame';tile=round((x0+1.15)/.329)
        assert 0<=tile<8,tile
    else:
        family='couture et chevilles';tile=15
    history[family]+=1
    for f in faces:
        absx,absy,absz=map(abs,f.normal)
        angled=[polar(*[pcoord(v)[j] for j in (0,2)],x0,z0) for v in f.vertices]
        seam=max(angled)-min(angled)>.48
        for li,angle in zip(f.loop_indices,angled):
            x,y,z=pcoord(g.loops[li].vertex_index);u=v=0
            k=tile
            if family in ('poteau','chanvre'):
                # Les bandes suivent le fût et sont continues à travers ses pans.
                u=angle+(1 if seam and angle<.5 else 0)
                if seam:u=.93+min(.069,max(0,u-.94))
                v=span(y,lo[1],hi[1])
            elif family in ('bout de lame','pointe'):
                u=span(x,lo[0],hi[0]); v=span(z,lo[2],hi[2])
                if absz<.72:
                    u=angle+(1 if seam and angle<.5 else 0)
                    if seam:u=.93+min(.069,max(0,u-.94))
                    v=.22+span(y,lo[1],hi[1])*.60
            elif family=='lame':
                u=span(x,lo[0],hi[0])
                if absx>absy:u=.62+.29*span(z,lo[2],hi[2])
                v=span(y,lo[1],hi[1])
            elif family.startswith('lisse'):
                u=span(x,lo[0],hi[0])
                v=span(z,lo[2],hi[2]) if absz>absy else span(y,lo[1],hi[1])
            elif family=='diagonale':
                # Longitudinal sur une vraie pièce inclinée, pas de grain vertical sur le raccord.
                angle=.53016;c=cos(angle);s=sin(angle);u=span(x*c+y*s,-.94,1.95)
                v=span(z,lo[2],hi[2]) if absy<.7 else span(-x*s+y*c,.745,.905)
            else:
                u=span(x,lo[0],hi[0]);v=span(y,lo[1],hi[1])
            uv.data[li].uv=atlas(k,min(1,max(0,u)),v)
print('éléments éditables',history)
assert history['lame']==8 and history['bout de lame']==8 and history['poteau']==2 and history['pointe']==2 and history['chanvre']==4
assert history['diagonale']==history['lisse haute']==history['lisse basse']==1
g.calc_loop_triangles();assert len(g.loop_triangles)==1654
wall.select_set(True);bpy.context.view_layer.objects.active=wall
sc['Contrat']='Paroi Rivage identique triangle par triangle. Origine au sol, axe X, même emprise et même pose ; atlas original.'
sc['Planche privée SHA-256']='745444b87196fa526d49c04c49865c466ecee0cf1f40fc263fcf27ffcce11c21'
# Conserver la matière, la topo et les catégories éditables ; pas les données inutilisées du lot original.
for _ in range(2):
    bpy.data.orphans_purge(do_local_ids=True,do_linked_ids=True,do_recursive=True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Mur.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'Mur.glb'),export_format='GLB',use_selection=True,
    export_yup=True,export_skins=False,export_animations=False,export_vertex_color='NONE')
