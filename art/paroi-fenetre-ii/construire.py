"""Mur à fenêtre II — approved coted V2 9495224c9ed483fbd25aa9d4d45f56dae24ed6a3. Authored geometry only; no runtime. Blender X,-Z,Y."""
from pathlib import Path
from math import cos, sin, tau, atan2
from collections import Counter
import bpy

D=Path(__file__).resolve().parent
ATLAS=D.parent/'mur'/'textures'/'mur-web.jpg'
assert ATLAS.is_file(), ATLAS
bpy.ops.wm.read_factory_settings(use_empty=True)

# The existing project-owned timber atlas deliberately carries the same pigments/finish.
# Pack original pixels into the editable source and exported GLB; no external resource/render-time generation.
atlas=bpy.data.images.load(str(ATLAS),check_existing=False)
atlas.name='Atlas Mur – bois miel, grisé, bout, chanvre'
atlas.pack(); atlas.filepath='//../mur/textures/mur-web.jpg'
mat=bpy.data.materials.new('Bois de palissade – patine, chanvre et chevilles')
mat.use_nodes=True; mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF')
bs.inputs['Roughness'].default_value=.93
bs.inputs['Metallic'].default_value=0
tex=mat.node_tree.nodes.new('ShaderNodeTexImage'); tex.image=atlas
mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])

V=[]; F=[]; UV=[]; GROUPS={}; HIST=Counter()
def game(p):
    x,y,z=p
    return (x,-z,y)

def clamp(v):return max(0.,min(1.,v))
def span(v,a,b):return clamp((v-a)/max(1e-10,b-a))
def atlas_uv(tile,u,v):
    # Same 4x4 atlas insets as art/mur/exporter.py (avoids mipmap bleed).
    return ((tile%4+.038+.924*clamp(u))/4,1-(tile//4+.038+.924*(1-clamp(v)))/4)

def part(name,verts,faces,mapper):
    assert name not in GROUPS
    start=len(V);V.extend(game(p) for p in verts)
    for indices in faces:
        F.append(tuple(start+i for i in indices))
        UV.append([mapper(fi,verts[i],j,len(indices)) for j,i in enumerate(indices) for fi in (len(F)-1,)])
    GROUPS[name]=list(range(start,start+len(verts)));HIST[name.split(' / ')[0]]+=1

def prism(name,outline,z0,z1,tile,grain='vert',full_height=None):
    """Extruded convex CCW X/Y outline. Front and back real opaque faces, never cutout alpha.
    All boards sit in their authored coordinates; adjacent full-width strips touch.
    """
    assert z1>z0 and len(outline)>=3
    area=sum(x*y1-x1*y for (x,y),(x1,y1) in zip(outline,outline[1:]+outline[:1]))*.5
    if area<0:outline=list(reversed(outline))
    n=len(outline)
    vs=[(x,y,z) for z in (z0,z1) for x,y in outline]
    fs=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    x0,x1=min(p[0] for p in outline),max(p[0] for p in outline)
    y0,y1=min(p[1] for p in outline),max(p[1] for p in outline)
    # grain along the diagonal brace's long axis, not its bounding-box diagonal.
    angle=atan2(outline[3][1]-outline[0][1],outline[3][0]-outline[0][0]) if grain=='diagonal' else 0
    c,s=cos(angle),sin(angle); along=lambda p:p[0]*c+p[1]*s; across=lambda p:-p[0]*s+p[1]*c
    lo=min(along(p) for p in outline);hi=max(along(p) for p in outline)
    a0=min(across(p) for p in outline);a1=max(across(p) for p in outline)
    first_face=len(F)
    def uv(global_i,p,j,count):
        i=global_i-first_face;x,y,z=p
        if grain=='vert':
            # Avoid moving the atlas's low moss patch to upper cut fragments/jambs.
            v=span(y,0,full_height or 2.23)
            u=span(x,x0,x1) if i<2 else span(z,z0,z1)
            k=8 if i>=2 and abs(outline[(i-2+1)%n][1]-outline[i-2][1])<.025 else tile
        elif grain=='horizontal':
            u=span(x,x0,x1);v=span(y,y0,y1) if i<2 else span(z,z0,z1);k=tile
        elif grain=='diagonal':
            u=span(along(p),lo,hi);v=span(across(p),a0,a1) if i<2 else span(z,z0,z1);k=tile
        else:
            u=span(x,x0,x1);v=span(y,y0,y1);k=tile
        return atlas_uv(k,u,v)
    part(name,vs,fs,uv)
def box(name,x0,x1,y0,y1,z0,z1,tile,grain='vert'):
    prism(name,[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],z0,z1,tile,grain)

def ring(cx,cz,rx,rz,bevel=.22):
    # Octagonal hand-hewn section, with a square flat base. X/Z orientation is clockwise viewed from above.
    return [(cx-rx*(1-bevel),cz-rz),(cx+rx*(1-bevel),cz-rz),(cx+rx,cz-rz*(1-bevel)),
            (cx+rx,cz+rz*(1-bevel)),(cx+rx*(1-bevel),cz+rz),(cx-rx*(1-bevel),cz+rz),
            (cx-rx,cz+rz*(1-bevel)),(cx-rx,cz-rz*(1-bevel))]
def octbeam(name,r0,r1,y0,y1,tile,wood=False):
    vs=[(x,y,z) for r,y in [(r0,y0),(r1,y1)] for x,z in r];n=len(r0)
    fs=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,n+i,n+(i+1)%n,(i+1)%n) for i in range(n)]
    k0=len(F)
    def uv(global_i,p,j,count):
        i=global_i-k0;x,y,z=p
        if i<2:return atlas_uv(10 if wood else tile,span(x,min(q[0] for q in r0),max(q[0] for q in r0)),span(z,min(q[1] for q in r0),max(q[1] for q in r0)))
        v=span(y,-.22,2.035) if wood else span(y,y0,y1)
        u=((i-2)+(1 if j in (2,3) else 0))/n
        return atlas_uv(tile,u,v)
    part(name,vs,fs,uv)

# Rear lisses: both outside the 1.00 x .90 m clear opening.
box('Lisse / basse',-1.320,1.320,.400,.520,-.195,-.125,14,'horizontal')
# Le linteau forme la partie centrale de la lisse haute : aucun doublon coplanaire.
box('Lisse / haute-gauche',-1.320,-.500,1.790,1.910,-.195,-.125,13,'horizontal')
box('Lisse / haute-droite',.500,1.320,1.790,1.910,-.195,-.125,13,'horizontal')
# Eight slats of uneven crowns. Only middle strips are subdivided above and below the window.
# Explicit independent dimensions and chipped crown corners, not a rescaled stock mesh.
edges=[-1.157,-.868,-.579,-.290,0,.290,.579,.868,1.145]
tops=[1.93,2.04,2.13,1.99,2.10,1.96,2.06,1.92]
fronts=[.085,.100,.091,.088,.096,.081,.099,.085]
chips=[(.013,.025),(.008,.015),(.023,.011),(.012,.029),(.018,.012),(.011,.026),(.024,.014),(.009,.021)]
for i in range(8):
    a,b=edges[i:i+2];top=tops[i];z1=fronts[i]
    cuts=sorted({a,b}|{x for x in (-.5,.5) if a<x<b})
    for j,(lo,hi) in enumerate(zip(cuts,cuts[1:])):
        center=(lo+hi)*.5
        inside=abs(center)<.5
        # The jamb defines the visible edge. Set its neighbouring plank end .008 m inside
        # the timber instead of putting a coplanar face on the visible inner jamb. The
        # matching centre fragments extend to this shared join, so the bottom stays closed.
        if lo in (-.5,.5):lo=lo+(-.008 if lo<0 else .008)
        if hi in (-.5,.5):hi=hi+(-.008 if hi<0 else .008)
        # The cut fragments terminate within the sill/header, with a genuine overlap
        # but no coplanar face on either visible horizontal aperture boundary.
        if inside:
            prism(f'Lame / {i+1:02d}-{j}-bas',[(lo,0),(hi,0),(hi,.84),(lo,.84)],-.125,z1,i,'vert',top)
        base=1.78 if inside else 0
        # Outer crown chips face inwards in their own plank; cut fragments at bay keep exact boundary x.
        c0,c1=chips[i];c0=min(c0,(hi-lo)*.15);c1=min(c1,(hi-lo)*.15)
        outline=[(lo,base),(hi,base),(hi,top-c1),(hi-c1,top),(lo+c0,top),(lo,top-c0)]
        prism(f'Lame / {i+1:02d}-{j}-'+('haut' if inside else 'pleine'),outline,-.125,z1,i,'vert',top)

# Anchors retain exact support centres and flat soles at y=-.220. Tips preserve max y=2.230.
for side,cx,rx in [('gauche',-1.266,.119),('droite',1.254,.131)]:
    cz=.134
    r0=ring(cx,cz,rx-.011,.111);r1=ring(cx,cz,rx-.014,.107)
    octbeam('Poteau / '+side,r0,r1,-.220,2.035,9,wood=True)
    # Same silhouette cap, slightly irregular hand-cut chamfers.
    n=len(r1);vs=[(x,2.035,z) for x,z in r1]+[(cx+.004,2.230,cz-.007)]
    fs=[tuple(range(n))]+[(i,n,(i+1)%n) for i in range(n)]
    part('Pointe / '+side,vs,fs,lambda fi,p,j,count:atlas_uv(10,span(p[0],cx-rx,cx+rx),span(p[1],2.035,2.230)))
    # Six physical wrapped bands, each with chamfered section and separate loose geometry.
    r=ring(cx,cz,rx,.131,.20)
    for iy,y in enumerate((.58,1.79)):
        for turn in range(3):
            y0=y+turn*.025
            octbeam(f'Chanvre / {side}-{iy+1}-{turn+1}',r,r,y0,y0+.018,11)

# Exact free aperture at all depths: x[-.500,.500], y[.860,1.760].
box('Appui / seuil bois',-.500,.500,.745,.860,-.195,.130,12,'horizontal')
box('Linteau / traverse',-.500,.500,1.760,1.885,-.195,.130,13,'horizontal')
box('Jambage / gauche',-.640,-.500,.745,1.885,-.175,.130,9,'vert')
box('Jambage / droite',.500,.640,.745,1.885,-.175,.190,9,'vert')
prism('Contrevente / gauche',[(-1.140,.28),(-1.140,.42),(-.650,1.54),(-.650,1.39)],-.191,-.126,12,'diagonal')
prism('Contrevente / droite',[(1.120,.28),(1.120,.42),(.650,1.54),(.650,1.39)],-.191,-.126,12,'diagonal')

# Real wood dowels with non-perfect radial section; placed on slats and frame outside the opening.
def peg(name,x,y,z0,z1):
    r=.022
    outline=[(x+r*(1+(.025 if i%2 else -.03))*cos(tau*i/7),y+r*sin(tau*i/7)) for i in range(7)]
    prism('Cheville / '+name,outline,z0,z1,15,'peg')
for i in range(8):
    peg(f'lame-{i+1:02d}',(edges[i]+edges[i+1])*.5,.36,fronts[i]-.002,fronts[i]+.014)
for side in (-1,1):
    for y in (.819,1.802):
        peg(f'cadre-{side}-{y}',side*.570,y,.251,.265)


for side, lo,hi,z in [('gauche',-1.12,-.640,.130),('droite',.640,1.12,.190)]:
    for i in range(3):
        x0=lo+(hi-lo)*i/3; x1=lo+(hi-lo)*(i+1)/3
        box(f'Récepteur / {side}-{i+1}',x0,x1,.835,1.785,.078,z,9 if i==1 else 12,'vert')
# Four long rails, upper/lower faces outside the 0.850–1.770 leaf interval.
# Retainers at front and rear of channels remain outside its travel.
for label,y0,y1 in [('basse',.795,.842),('haute',1.778,1.825)]:
    box(f'Rail / {label}-traverse',-1.13,1.13,y0,y1,.130,.253,13,'horizontal')
    for x in (-1.08,-.7,.7,1.08):
        peg(f'Rail-{label}-{x}',x,(y0+y1)/2,.251,.265)

def finish(name,extra):
    mesh=bpy.data.meshes.new(name+' | bois éditable')
    mesh.from_pydata(V,[],F);mesh.update();assert not mesh.validate()
    mesh.materials.append(mat)
    uv=mesh.uv_layers.new(name='Atlas')
    for face,face_uv in zip(mesh.polygons,UV):
        assert len(face.loop_indices)==len(face_uv)
        for li,coord in zip(face.loop_indices,face_uv):uv.data[li].uv=coord
    obj=bpy.data.objects.new(name,mesh);bpy.context.scene.collection.objects.link(obj)
    for label,indices in GROUPS.items():
        g=obj.vertex_groups.new(name=label);g.add(indices,1.,'REPLACE')
    for k,v in extra.items():obj[k]=v
    obj['planche']='9495224c9ed483fbd25aa9d4d45f56dae24ed6a3'
    mesh.calc_loop_triangles();print(name,len(mesh.loop_triangles),'triangles',len(GROUPS),'pieces')
    V.clear();F.clear();UV.clear();GROUPS.clear();HIST.clear()
    return obj

frame=finish('WindowWallII_Frame',{'aperture':'X[-.500,.500] Y[.860,1.760] open','supports':'(-1.266,-.220,.134), (1.254,-.220,.134)'})
def leaf(name,side):
    # Authored rest positions in world-local coordinates; exact common origin and axes.
    x0,x1,z=(-1.10,-.52,.155) if side<0 else (.52,1.10,.215)
    for i in range(4):
        lo=x0+.145*i;hi=x0+.145*(i+1)
        box(f'Lame jointive / {i+1}',lo,hi,.850,1.770,z-.0175,z+.0175,[4,6,5,7][i],'vert')
    for iy,y in enumerate((.910,1.660)):
        box(f'Barrette / {iy+1}',x0+.027,x1-.027,y,y+.040,z+.0175-.002,z+.024,12,'horizontal')
    cx=x1-.076 if side<0 else x0+.076
    box('Poignée / patin bas',cx-.023,cx+.023,1.236,1.266,z+.0175-.002,z+.025,15)
    box('Poignée / patin haut',cx-.023,cx+.023,1.344,1.374,z+.0175-.002,z+.025,15)
    box('Poignée / poignée',cx-.014,cx+.014,1.260,1.350,z+.023,z+.030,10)
    return finish(name,{'travel_x':.55 if side<0 else -.55,'home':'open','leaf_plane_z':z,'leaf_core_thickness':.035,'leaf_width':.58})

left=leaf('WindowWallII_ShutterLeft',-1);right=leaf('WindowWallII_ShutterRight',1)
for o in (frame,left,right):
    assert tuple(o.location)==(0,0,0) and tuple(o.scale)==(1,1,1)
    o.select_set(True)
bpy.context.view_layer.objects.active=frame
bpy.context.scene.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'MurFenetreII.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'MurFenetreII.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_vertex_color='NONE')
