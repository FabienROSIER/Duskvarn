"""Blender 4.3 : atlas peint sur les trois vrais maillages de Rivage, sommets et normales intacts."""
from collections import Counter
from math import atan2, cos, sin, tau, pi, sqrt
from pathlib import Path

import bpy

D=Path(__file__).resolve().parent
sc=bpy.context.scene
parts=[sc.objects[n] for n in ('winch','sail','cargo')]
for o in bpy.data.objects[:]:
    if o not in parts: bpy.data.objects.remove(o,do_unlink=True)

m=bpy.data.materials.new('Palan Rivage – bois flotté, cuivre, chanvre et pigments')
m.use_nodes=True;m.use_backface_culling=True
bs=m.node_tree.nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.93
bs.inputs['Metallic'].default_value=0
tex=m.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(D/'textures/treuil-web.jpg'))
tex.image.pack();tex.image.filepath='//textures/treuil-web.jpg';m.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
codes=['644534','976642','e1b976','377673','c08b52','f7c470','ebb35d','9f3522','d45d32','e7a548','195251','267a76','f8c874','9e3524','d25723','aa7346','ae7845','e3a947']
c0={k:tuple(j/255 for j in bytes.fromhex(k)) for k in codes}
def shade(rgb):
    def error(name):
        color=c0[name]
        f=max(.912,min(1.02,sum(a*b for a,b in zip(rgb,color))/sum(x*x for x in color)))
        return sum((a-f*b)**2 for a,b in zip(rgb,color))
    return min(codes,key=error)
def norm(x,a,b):return max(0,min(1,(x-a)/(b-a)))
def pcoord(v):
    x,y,z=v
    return (x,z,-y)
def atlas(tile,u,v):
    return ((tile%4+.05+.90*norm(u,0,1))/4,1-(tile//4+.05+.90*(1-norm(v,0,1)))/4)
def wrap(u):
    return (.5+u/tau)%1
def cloth_uv(x,y):
    # Inversion du panneau source: largeur variable de 2,20 à 1,68 m, vaigrage intact.
    u=.5+x/2.0;t=norm(-y,0,1.5)
    for _ in range(6):
        u=norm(.5+x/(2.2-.52*t),0,1)
        t=norm((-y-.08*sin(u*3.14))/(1.28+.21*u),0,1)
    return (.015+.470*u,1-(.015+.470*t))
for ob in parts:
    role=ob.name
    ob.location=(0,0,0);ob.name=role.title()
    g=ob.data;layer=g.uv_layers.new(name='Atlas');pigments=g.color_attributes['Tint'];hits=Counter()
    for f in g.polygons:
        c=tuple(sum(pigments.data[li].color_srgb[k] for li in f.loop_indices)/len(f.loop_indices) for k in range(3))
        tag=shade(c)
        # Le soleil utilise de la vraie géométrie au-dessus de la toile. Les nuances rares, voisines
        # des bandes de bord, sont désambiguïsées par la zone centrale et le tiers supérieur de Z.
        x0,y0,z0=pcoord(f.center);Nx,Ny,Nz=map(abs,pcoord(f.normal))
        r=sqrt((y0-1.65)**2+(z0-.64)**2)
        if role=='winch':
            near_drum=abs(x0)<.31 and r<.25 and 1.37<y0<1.91
            if tag=='e1b976' and near_drum: group='wound'
            elif tag=='e1b976': group='cord'
            elif tag=='377673': group='verdigris'
            elif tag in ('f7c470','ebb35d'): group='cap'
            elif 0.47<x0<.89 and 1.08<y0<2.23 and r<.56: group='wheel'
            elif abs(x0)<1.07 and y0>2.65: group='beam'
            elif 1.03<abs(x0)<1.34 and y0<2.9: group='post'
            else: group='beam'
        elif role=='sail':
            if tag=='644534' and abs(y0)<.06 and abs(z0)<.13: group='yard'
            elif tag=='e1b976': group='cord'
            elif (tag in ('9e3524','d25723') and abs(x0)<.51 and y0<-.13 and z0>.35):group='sun'
            else: group='sheet'
        else:
            if tag=='e1b976':group='strap'
            elif tag in ('377673','e3a947'):group='latch'
            elif y0>.56:group='lid'
            elif tag=='644534':group='peg'
            else:group='crate'
        hits[group]+=1
        for li in f.loop_indices:
            x,y,z=pcoord(g.vertices[g.loops[li].vertex_index].co)
            if group=='sheet':
                layer.data[li].uv=cloth_uv(x,y);continue
            u=v=.5
            if group=='sun':
                tile=14 if tag=='9e3524' else 15;u=norm(x,-.45,.45);v=norm(y,-1.23,-.27)
            elif group=='yard':
                tile=11;u=norm(x,-1.17,1.17);v=wrap(atan2(z,y))
            elif group=='wound':
                tile=10
                # Les six vraies bobines axiales restent séparées : même fibre, repère absolu.
                u=norm(x,-.27,.28);v=wrap(atan2(z-.64,y-1.65))
            elif group=='cord':
                tile=9
                u=norm(abs(x),.89,1.27) if role=='sail' else wrap(atan2(z-.48,abs(x)-1.18))
                v=norm(y,-1.50,.08) if role=='sail' else (.04+.89*((y%1.0)))
            elif group=='strap':
                tile=9;u=norm(x,(-.29 if x<0 else .21),(-.21 if x<0 else .29))
                v=wrap(atan2(z,y-.34))
            elif group=='verdigris':
                tile=8;u=norm(y,1.2,2.1) if abs(x0)<.75 else norm(y,2.68,3.10);v=norm(z,.29,.96)
            elif group=='cap':
                tile=7;u=norm(abs(x),1.01,1.35);v=norm(z,.31,.65)
            elif group=='wheel':
                tile=11 if tag=='644534' else 8
                u=wrap(atan2(z-.64,y-1.65));v=norm(x,.49,.87)
            elif group=='beam':
                tile=6;u=norm(x,-1.41,1.41)
                v=norm(z,.31,.65) if Ny>Nz else norm(y,2.47,2.94)
            elif group=='post':
                tile=3 if tag=='644534' else 2
                u=norm(abs(x),1.05,1.31) if Nz>.60 else norm(z,-.83,1.62)
                v=norm(y,-.15,3.02)
            elif group=='lid':
                tile=13 if tag=='c08b52' else 12
                u=norm(z,-.41,.41);v=norm(x,-.40,.40)
            elif group=='crate':
                tile=13 if tag=='ae7845' else 12
                u=norm(x,-.40,.40) if Nz>=Nx else norm(z,-.42,.42)
                v=norm(y,.015,.64)
            elif group=='latch':
                tile=8;u=norm(x,x0-.085,x0+.085);v=norm(y,.20,.53)
            else:
                tile=7;u=norm(x,x0-.05,x0+.05);v=norm(y,y0-.04,y0+.04)
            layer.data[li].uv=atlas(tile,u,v)
    g.materials.clear();g.materials.append(m);g.calc_loop_triangles()
    print(role,len(g.loop_triangles),'tuiles',hits)
    assert len(g.loop_triangles)=={'winch':1338,'sail':1328,'cargo':488}[role]
    if role=='sail': assert hits['sun']>=16 and hits['sheet']>=470 and hits['yard']>=5 and hits['cord']>=50
    if role=='winch': assert hits['wound']>=45 and hits['verdigris']>10 and hits['post']>10
    ob.select_set(True)
bpy.context.view_layer.objects.active=parts[0]
sc['Contrat']='Trois originaux Rivage et mêmes normales/triangles; aucun sommet, pivot, ordre, cordage, animation ou attache modifiés.'
sc['Planche privée SHA-256']='a3a6de08e6d119069596dd525aab16191a43d21131b3bac02ee83786a022a5d1'
for _ in range(2): bpy.data.orphans_purge(do_local_ids=True,do_linked_ids=True,do_recursive=True)
bpy.context.preferences.filepaths.save_version=0
# Vue lisible de l'ensemble dans la source ; l'export garde les origines propres des trois meshes.
parts[1].location=(-.03,-1.37,2.66)
parts[2].location=(.0,-3.75,.10)
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Treuil.blend'),compress=True)
for ob in parts:ob.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=str(D/'Treuil.glb'),export_format='GLB',use_selection=True,
    export_yup=True,export_skins=False,export_animations=False,export_vertex_color='NONE')
