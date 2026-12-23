"""Modèle visuel de jeu dessiné, non fonctionnel. Planche préalable 6ffe3d1.
Coordonnées fixes dans l'espace Grip_R de Duskvarn, pas une construction réelle.
"""
from pathlib import Path
import bpy,bmesh,math
root=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
V=[];F=[];T=[];groups={}
def point(p):
    u,y,v=p
    # L'orientation locale de l'ancienne silhouette reste identique, le pivot est la paume.
    V.append((.6*u-.8*v,-(.8*u+.6*v),y));return len(V)-1
def face(f,t):F.append(tuple(f));T.append(t)
def piece(name,verts,faces,tiles):
    ids=[point(v) for v in verts];groups.setdefault(name,[]).extend(ids)
    for f,t in zip(faces,tiles):face([ids[i] for i in f],t)
def rings(name,rows,tiles,cap):
    # Les sections ci-dessous sont des sommets dessinés explicitement, aucun générateur de profil.
    ids=[]
    for y,ring in rows:ids.append([point((u,y,v)) for u,v in ring])
    groups.setdefault(name,[]).extend(sum(ids,[]));face(ids[0][::-1],cap)
    for a,b,t in zip(ids,ids[1:],tiles):
        for i in range(len(a)):face((a[i-1],a[i],b[i],b[i-1]),t)
    face(ids[-1],cap)
# Bois flotté : sections dessinées et légèrement courbes, centre de paume fixe.
rings('Bois',[
 (-.324,[(.046,0),(.040,.015),(.024,.020),(.008,.015),(.001,0),(.008,-.015),(.024,-.020),(.040,-.015)]),
 (-.270,[(.046,0),(.037,.021),(.015,.028),(-.007,.021),(-.015,0),(-.007,-.021),(.015,-.028),(.037,-.021)]),
 (-.110,[(.031,0),(.022,.020),(0,.027),(-.022,.020),(-.031,0),(-.022,-.020),(0,-.027),(.022,-.020)]),
 (0,[(.030,0),(.021,.020),(0,.027),(-.021,.020),(-.030,0),(-.021,-.020),(0,-.027),(.021,-.020)]),
 (.10,[(.031,0),(.022,.021),(0,.028),(-.022,.021),(-.031,0),(-.022,-.021),(0,-.028),(.022,-.021)]),
 (.22,[(.044,0),(.034,.024),(.010,.033),(-.014,.024),(-.024,0),(-.014,-.024),(.010,-.033),(.034,-.024)]),
 (.31,[(.046,0),(.034,.028),(.006,.038),(-.022,.028),(-.034,0),(-.022,-.028),(.006,-.038),(.034,-.028)]),
 (.405,[(.024,0),(.015,.019),(-.006,.026),(-.027,.019),(-.036,0),(-.027,-.019),(-.006,-.026),(.015,-.019)])], [0]*7,0)
# Poignée sombre à deux touches teal, lisible depuis la caméra éloignée.
rings('Poignée',[
 (-.235,[(.050,0),(.040,.025),(.014,.035),(-.011,.025),(-.021,0),(-.011,-.025),(.014,-.035),(.040,-.025)]),
 (-.210,[(.049,0),(.038,.026),(.012,.036),(-.014,.026),(-.025,0),(-.014,-.026),(.012,-.036),(.038,-.026)]),
 (-.185,[(.046,0),(.035,.026),(.010,.036),(-.016,.026),(-.027,0),(-.016,-.026),(.010,-.036),(.035,-.026)]),
 (-.090,[(.039,0),(.028,.026),(.002,.036),(-.025,.026),(-.036,0),(-.025,-.026),(.002,-.036),(.028,-.026)]),
 (-.065,[(.038,0),(.027,.026),(.001,.036),(-.026,.026),(-.036,0),(-.026,-.026),(.001,-.036),(.027,-.026)]),
 (0,[(.036,0),(.025,.026),(0,.036),(-.025,.026),(-.036,0),(-.025,-.026),(0,-.036),(.025,-.026)]),
 (.027,[(.034,0),(.024,.024),(0,.034),(-.024,.024),(-.034,0),(-.024,-.024),(0,-.034),(.024,-.024)])], [8,9,8,9,8,8],8)
# Grande silhouette de silex à neuf/dix facettes et fil pâle pictural.
outline=[(-.115,.28),(-.102,.36),(.025,.38),(.192,.415),(.226,.383),(.24,.29),(.227,.231),(.195,.205),(.092,.253),(-.04,.260)]
ridge=[(-.074,.289),(-.066,.338),(.035,.358),(.149,.377),(.180,.355),(.191,.294),(.184,.255),(.155,.239),(.072,.280),(-.020,.282)]
rim=[point((u,y,0)) for u,y in outline];head= list(rim)
for side in [1,-1]:
    r=[point((u,y,.036*side)) for u,y in ridge];center=point((.075,.320,.054*side));head.extend(r+[center])
    for i in range(10):
        j=(i+1)%10
        # Palette de trois grandes facettes + tranche claire, pas de bruit de tessellation.
        t=[4,5,6,5,5,4,5,5,4,4][i]
        edges=[(center,r[i],r[j]),(r[i],rim[i],rim[j]),(r[i],rim[j],r[j])]
        for f,tile in zip(edges,[t,7 if 3<=i<=6 else t,6 if 3<=i<=6 else t]):face(f if side==1 else tuple(reversed(f)),tile)
groups['Silex']=head
# Petite touche teal du bois en tête, pure décision de silhouette.
rings('Pigment haut',[(.371,[(.035,0),(.025,.023),(-.006,.031),(-.033,.023),(-.044,0),(-.033,-.023),(-.006,-.031),(.025,-.023)]),(.397,[(.030,0),(.019,.023),(-.006,.031),(-.030,.023),(-.042,0),(-.030,-.023),(-.006,-.031),(.019,-.023)])],[9],9)
# Rubans visuels de l'image d'intention, nœud graphique sans spécification fonctionnelle.
# Un sommet conserve exactement l'extrémité historique X de l'enveloppe de jeu.
xx,zz=-.07385393232107162,-.028545061126351357
anchor=(.6*xx+.8*zz,.3799574375152588,-.8*xx+.6*zz)
# Chaque ruban a trois sections dessinées; le pli central surélève le pigment
# au-dessus de la facette visible, pour garder le X lisible au cadrage du jeu.
ribbon_faces=[(3,2,1,0),(8,9,10,11),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,9,8),(5,6,10,9),(6,7,11,10),(7,4,8,11)]
ribbon_a=[anchor,(-.031,.397,.040),(-.031,.397,.031),(-.063,.380,.032),
 (0,.326,.068),(.028,.344,.068),(.028,.344,.058),(0,.326,.058),
 (.064,.253,.047),(.090,.273,.047),(.090,.273,.034),(.064,.253,.034)]
ribbon_b=[(.063,.405,.041),(.087,.386,.043),(.087,.386,.031),(.063,.405,.030),
 (.007,.344,.070),(.030,.323,.070),(.030,.323,.060),(.007,.344,.060),
 (-.062,.270,.044),(-.044,.252,.046),(-.044,.252,.033),(-.062,.270,.033)]
ribbon_back_a=[(-.062,.380,-.041),(-.031,.397,-.040),(-.031,.397,-.030),(-.062,.380,-.030),
 (0,.326,-.068),(.028,.344,-.068),(.028,.344,-.058),(0,.326,-.058),
 (.064,.253,-.047),(.090,.273,-.047),(.090,.273,-.034),(.064,.253,-.034)]
ribbon_back_b=[(.063,.405,-.041),(.087,.386,-.043),(.087,.386,-.031),(.063,.405,-.030),
 (.007,.344,-.070),(.030,.323,-.070),(.030,.323,-.060),(.007,.344,-.060),
 (-.062,.270,-.044),(-.044,.252,-.046),(-.044,.252,-.033),(-.062,.270,-.033)]
for strip in [ribbon_a,ribbon_b,ribbon_back_a,ribbon_back_b]:piece('Rubans',strip,ribbon_faces,[3,3,2,3,3,3,2,3,3,3])
# Anneau décoratif stylisé, espace négatif visible, fond Y exactement historique.
outer=[(.023,-.439),(.060,-.419),(.077,-.382),(.060,-.344),(.029,-.325),(-.006,-.339),(-.031,-.379),(-.017,-.421)]
inner=[(.023,-.423),(.048,-.407),(.061,-.382),(.047,-.356),(.029,-.342),(.004,-.352),(-.015,-.379),(-.004,-.407)]
rings_loop=[[point((u,y,v)) for u,y in ring] for v in (-.008,.008) for ring in (outer,inner)]
lo,li,hi,ii=rings_loop;groups['Dragonne']=sum(rings_loop,[])
for i in range(8):
 j=(i+1)%8;tile=11 if i in (2,5) else 10
 for f in [(lo[i],lo[j],li[j],li[i]),(hi[i],ii[i],ii[j],hi[j]),(lo[i],hi[i],hi[j],lo[j]),(li[i],li[j],ii[j],ii[i])]:face(f,tile)
# Vérification d'enveloppe dans le repère glTF de jeu avant export, pas de modification du pivot.
points=[(x,z,-y) for x,y,z in V];lo=[min(p[i] for p in points) for i in range(3)];hi=[max(p[i] for p in points) for i in range(3)];print('AABB',lo,hi)
assert all(abs(x-y)<1e-6 for x,y in zip(lo+hi,[-.07385393232107162,-.439,-.092,.144,.415,.192]))
mesh=bpy.data.meshes.new('Hache · silex stylisé');mesh.from_pydata(V,[],F);assert not mesh.validate();mesh.update()
# Normales cohérentes pièce par pièce et faces éditables ; aucune triangulation procédurale runtime.
b=bmesh.new();b.from_mesh(mesh);bmesh.ops.recalc_face_normals(b,faces=list(b.faces));b.to_mesh(mesh);b.free();mesh.update()
# L'indice original de chaque face survit à la correction des normales; associer par ensemble de sommets.
face_tile={frozenset(f):t for f,t in zip(F,T)}
uv=mesh.uv_layers.new(name='Pigments originaux');
for poly in mesh.polygons:
 tile=face_tile[frozenset(poly.vertices)];u0=(tile%4)*.25;v0=(3-tile//4)*.25
 local=[points[mesh.loops[k].vertex_index] for k in poly.loop_indices]
 axes=sorted(range(3),key=lambda a:max(p[a] for p in local)-min(p[a] for p in local),reverse=True)[:2]
 mins=[min(p[a] for p in local) for a in axes];sizes=[max(max(p[a] for p in local)-mins[i],1e-6) for i,a in enumerate(axes)]
 for k,p in zip(poly.loop_indices,local):uv.data[k].uv=(u0+.016+.218*(p[axes[0]]-mins[0])/sizes[0],v0+.016+.218*(p[axes[1]]-mins[1])/sizes[1])
obj=bpy.data.objects.new('Hache de silex',mesh);bpy.context.collection.objects.link(obj)
for name,ids in groups.items():obj.vertex_groups.new(name=name).add(ids,1,'REPLACE')
obj['Planche originale préalable']='6ffe3d1df3ecd2b68e093f336f07fc1324845a6b';obj['Source de contrat historique']='6ad5139592d79b308773ff60d8ae220cc07a563e'
mat=bpy.data.materials.new('Hache · pigments peints');mat.use_nodes=True;bsdf=mat.node_tree.nodes.get('Principled BSDF');bsdf.inputs['Roughness'].default_value=.78;bsdf.inputs['Metallic'].default_value=0
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(root/'textures/atlas.png'));tex.image.pack();mat.node_tree.links.new(tex.outputs['Color'],bsdf.inputs['Base Color']);mesh.materials.append(mat)
mesh.calc_loop_triangles();print('Source',len(mesh.vertices),'vertices',len(mesh.loop_triangles),'tris',len(mesh.polygons),'facettes');assert len(mesh.loop_triangles)<1000
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Hache-Reprise.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root.parent.parent.parent/'src/assets/hache.glb'),export_format='GLB',export_yup=True,export_apply=False,export_image_format='AUTO',export_materials='EXPORT',export_animations=False)
