"""Planche hero prerequise 96f966a1c9dea94d205538655c6b9e7b7392c866.
Full replacement variant meshes, not runtime overlays. Blender 4.3.2."""
from pathlib import Path
import bpy,bmesh,math,random
from mathutils import Vector
from math import sin,cos,pi
D=Path(__file__).parent;R=D.parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
W,H=512,128
im=bpy.data.images.new('Pigments equipement originaux',width=W,height=H,alpha=False)
rnd=random.Random(241229);pix=[]
colors=[(.45,.27,.15),(.20,.29,.28),(.42,.60,.59),(.68,.76,.70),(.67,.47,.23),(.22,.37,.31),(.49,.53,.27),(.29,.21,.13)]
for y in range(H):
 for x in range(W):
  j=x//64;u=(x%64)/64;v=y/128
  base=colors[j];wood=sin(u*29+sin(v*12)*2)+.55*sin(u*83+sin(v*5)*1.5)
  stone=sin(u*19+v*6)+.5*sin(u*39-v*32)+.25*sin(u*79+v*52)
  textile=.8*sin(u*84)+.4*sin(v*110)+.6*sin(u*13+v*11)
  wave=wood if j==0 else textile if j in (4,5,6,7) else stone
  salt=max(0,sin(u*31+v*16)+cos(u*17-v*21)-1.25)*.065
  shade=.035*wave+salt+rnd.uniform(-.015,.015)
  pix.extend([max(0,min(1,k+shade)) for k in base]+[1])
im.pixels.foreach_set(pix);im.filepath_raw=str(D/'heros-pigments.png');im.file_format='PNG';im.save();im.pack()
mat=bpy.data.materials.new('Pigments equipement - frene, silex, toile et lin');mat.use_nodes=True
p=mat.node_tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.79
node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.image=im;mat.node_tree.links.new(node.outputs['Color'],p.inputs['Base Color'])
parts=[]
def mesh(name,verts,faces,tiles):
 m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
 # Normals correct per closed mesh; face-to-tile mapping remains keyed by vertex set
 tileset={frozenset(f):t for f,t in zip(faces,tiles)}
 bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free();m.update()
 uv=m.uv_layers.new(name='Atlas UV')
 for p in m.polygons:
  t=tileset[frozenset(p.vertices)];xyz=[m.vertices[i].co for i in p.vertices]
  axes=sorted(range(3),key=lambda j:max(v[j] for v in xyz)-min(v[j] for v in xyz),reverse=True)[:2]
  # preserve longitudinal shaft grain along Blender Z.
  if 'manche' in name.lower() or 'poignee' in name.lower():
   if 2 in axes:axes=[a for a in axes if a!=2]+[2]
  mins=[min(v[j] for v in xyz) for j in axes];sizes=[max(1e-5,max(v[j] for v in xyz)-mins[k]) for k,j in enumerate(axes)]
  for li,co in zip(p.loop_indices,xyz):
   u=(co[axes[0]]-mins[0])/sizes[0];v=(co[axes[1]]-mins[1])/sizes[1]
   uv.data[li].uv=((t+.05+.90*u)/8,.045+.91*v)
 m.materials.append(mat);o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);parts.append(o);return o
def game(u,y,v,kind='axe'):
 # Axe exact historical head plane from source .121; Pic exact roll from historical exporter.
 a,b=(.6,.8) if kind=='axe' else (.93,.36756)
 return (a*u-b*v,-b*u-a*v,y)
def handle(rows,kind='axe',tile=0,name='manche'):
 n=8;V=[game(center+r*cos(2*pi*i/n),y,.89*r*sin(2*pi*i/n),kind) for y,r,center in rows for i in range(n)]
 F=[tuple(range(n-1,-1,-1))]+[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(rows)-1) for i in range(n)]+[tuple(range(n*(len(rows)-1),len(V)))]
 return mesh(name,V,F,[tile]*len(F))
def head(outline,ridge,thick,kind='axe',name='silex'):
 # double-sided, central relief, genuine sharpened faceted stone with narrow ridge.
 n=len(outline);V=[game(u,y,0,kind) for u,y in outline]
 V +=[game(u,y,side*thick,kind) for side in (-1,1) for u,y in ridge]
 F=[];T=[]
 for side in (0,1):
  o=n+side*n
  F.append(tuple(range(o,o+n)));T.append(2 if side else 1)
  for i in range(n):
   z=(i+1)%n;F.extend([(i,z,o+z),(i,o+z,o+i)])
   # stone biseau pale at blade perimeter, broad cheek dark elsewhere
   T.extend([3 if i in (2,3,4,5,6) or (kind=='axe' and i>=n-3) else 2,2])
 return mesh(name,V,F,T)
def exported(name,objects):
 col=bpy.data.collections.new('Sources editables - '+name);bpy.context.scene.collection.children.link(col)
 exp=bpy.data.collections.get('EXPORT')
 if not exp:exp=bpy.data.collections.new('EXPORT');bpy.context.scene.collection.children.link(exp)
 for o in objects:
  for c in list(o.users_collection):c.objects.unlink(o)
  col.objects.link(o)
 copies=[]
 for o in objects:
  c=o.copy();c.data=o.data.copy();exp.objects.link(c);copies.append(c)
 bpy.ops.object.select_all(action='DESELECT')
 for c in copies:c.select_set(True)
 bpy.context.view_layer.objects.active=copies[0];bpy.ops.object.join();o=bpy.context.object;o.name=name
 o['Planche prospective']='96f966a1c9dea94d205538655c6b9e7b7392c866'
 o['Modele complet']='Substitution au modele de base, ne pas rendre les deux'
 col.hide_render=True;col.hide_viewport=True;parts.clear()
def axe(level):
 handle([(-.439,.024,.021),(-.39,.033,.02),(-.25,.029,.012),(-.08,.031,0),(.07,.031,0),(.19,.035,.01),(.32,.041,.002),(.42,.025,-.005)])
 handle([(-.23,.035,.012),(-.18,.037,.005),(-.07,.037,0),(.024,.035,0)],tile=7,name='poignee cuir')
 handle([(.245,.047,.005),(.37,.046,.006)],tile=4,name='collier chanvre')
 if level==2:handle([(-.439,.032,.021),(-.39,.034,.02)],tile=4,name='talon gaine')
 if level==1:
  outline=[(-.112,.251),(-.108,.385),(.07,.409),(.21,.390),(.275,.456),(.318,.365),(.305,.20),(.229,.137),(.192,.253),(.01,.243)]
  ridge=[(-.07,.270),(-.06,.361),(.075,.373),(.205,.357),(.258,.406),(.274,.346),(.267,.225),(.232,.190),(.168,.278),(.02,.275)]
 else:
  outline=[(-.28,.448),(-.205,.486),(-.12,.349),(.10,.361),(.234,.47),(.31,.43),(.335,.33),(.31,.18),(.242,.14),(.112,.265),(-.093,.261),(-.207,.155),(-.282,.205),(-.313,.32)]
  ridge=[(-.242,.410),(-.202,.434),(-.12,.32),(.10,.329),(.233,.422),(.275,.386),(.288,.325),(.275,.212),(.242,.187),(.112,.293),(-.093,.29),(-.205,.20),(-.243,.239),(-.27,.32)]
 head(outline,ridge,.052,name='Silex taille - grande barbe' if level==1 else 'Silex double - deux tranchants')
 exported('Hache%d'%level,parts[:])
axe(1);axe(2)
# Pic II same Grip_R contract as historical PicCarrier but expanded asymmetric two-beak arc.
handle([(-.18,.026,0),(-.16,.036,0),(-.06,.034,0),(.08,.032,0),(.40,.031,0),(.536,.039,0),(.587,.033,0)],'pic')
handle([(-.062,.039,0),(.078,.038,0)],'pic',7,'poignee cuir')
handle([(.478,.052,0),(.578,.053,0)],'pic',4,'collet chanvre')
outline=[(-.35,.405),(-.26,.548),(-.12,.605),(.06,.597),(.19,.562),(.30,.512),(.45,.355),(.39,.381),(.24,.478),(.07,.535),(-.08,.538),(-.21,.501)]
ridge=[(-.30,.424),(-.245,.525),(-.12,.579),(.05,.574),(.18,.539),(.28,.493),(.392,.384),(.37,.401),(.235,.501),(.071,.555),(-.08,.56),(-.20,.516)]
head(outline,ridge,.048,'pic','Tete de carrier - deux becs')
exported('Pic',parts[:])
# Full textile II: real source cape preserved. The editable old shape is copied,
# sculpted at the hem and shoulders and given a separate waxed shoulder flap.
with bpy.data.libraries.load(str(R/'art/da-public-2212/cape-reprise/Cape-Reprise.blend'),link=False) as (src,dst):
 dst.objects=['CapeDoublee']
cape=dst.objects[0];bpy.context.collection.objects.link(cape);cape.name='Surcape - toile huilée'
m=cape.data;m.materials.clear();m.materials.append(mat)
for layer in range(2):
 for j in range(6):
  for i in range(28):
   v=m.vertices[layer*168+j*28+i];a=i*2*pi/28
   # rear cutout and neck untouched; express scalloped long front panels & shoulder drape
   front=max(0,-sin(a));back=max(0,sin(a));side=abs(cos(a))
   if j>=2:
    f=(j-1)/4
    v.co.z-=f*f*(.071*front+.07*side)*(1-back**3)
    v.co.x+=cos(a)*(.024*f*side)*(1-back**3)
    v.co.y-=front*(.020*f+.032*f*abs(cos(a)))
    if j>=4 and front>.55:v.co.z-=.042*f*abs(cos(3*a))
# project all cloth faces into textile tiles; UVs remain editable.
uv=m.uv_layers.active;uv.name='Atlas UV'
for p in m.polygons:
 rows=[(idx%168)//28 for idx in p.vertices]
 tile=4 if min(rows)==0 or max(rows)==5 else 5
 for li in p.loop_indices:
  q=uv.data[li].uv.copy()
  uv.data[li].uv=((tile+.04+.92*q.x)/8,.04+.92*q.y)
parts.append(cape)
# Separate overlapping short rain yoke (layered physical silhouette, no metal).
V=[];F=[];T=[]
for layer in (0,1):
 for j,source in enumerate((1,2,3)):
  for i in range(28):
   a=i*2*pi/28;v=m.vertices[source*28+i].co.copy();front=max(0,-sin(a));back=max(0,sin(a))
   f=(1-back**5);th=.012 if layer else .026
   v.x+=cos(a)*th*f;v.y+=sin(a)*th*f;v.z+=th*f
   if j==2:v.z-=.025*front*f
   V.append(tuple(v))
for layer in (0,1):
 for j in (0,1):
  for i in range(28):
   k=(i+1)%28;off=layer*84
   F.append((off+j*28+i,off+j*28+k,off+(j+1)*28+k,off+(j+1)*28+i));T.append(6 if j==0 else 5)
for j in (0,2):
 for i in range(28):
  k=(i+1)%28;off=j*28
  F.append((off+i,off+k,84+off+k,84+off+i));T.append(4)
mesh('Pelerine de pluie - piece cousue',V,F,T)
exported('Veste',parts[:])
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.collections['EXPORT'].objects:o.select_set(True)
for m in list(bpy.data.materials):
 if not m.users:bpy.data.materials.remove(m)
for i in list(bpy.data.images):
 if not i.users:bpy.data.images.remove(i)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'HerosAmeliorations.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'heros-ameliorations.glb'),use_selection=True,export_yup=True,export_extras=True)
