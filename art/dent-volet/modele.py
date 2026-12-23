"""Dent Volet visual revision after sealed board b29e4df2; identical geometry and native envelope."""
import bpy, math
from pathlib import Path
ROOT=Path(__file__).parent.resolve();bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for m in list(bpy.data.materials):bpy.data.materials.remove(m)
mat=bpy.data.materials.new('Volet / atlas original');mat.use_nodes=True;principled=mat.node_tree.nodes.get('Principled BSDF');principled.inputs['Roughness'].default_value=.95
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(ROOT/'textures/volet-atlas.jpg'));tex.image.pack();mat.node_tree.links.new(tex.outputs['Color'],principled.inputs['Base Color'])
Q={'cloth':0,'wood':1,'stone':2,'rope':3}
def raw(name,vs,faces,kind,bevel=0):
 me=bpy.data.meshes.new(name);me.from_pydata(vs,[],faces);me.update();ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob)
 bpy.context.view_layer.objects.active=ob;ob.select_set(True)
 if bevel:
  b=ob.modifiers.new('Usure','BEVEL');b.width=bevel;b.segments=1;bpy.ops.object.modifier_apply(modifier=b.name)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 me=ob.data;uv=me.uv_layers.new(name='UV Volet')
 for p in me.polygons:
  ax=[i for i in range(3) if i!=max(range(3),key=lambda k:abs(p.normal[k]))];coords=[me.vertices[me.loops[i].vertex_index].co for i in p.loop_indices]
  lo=[min(v[k] for v in coords) for k in ax];hi=[max(v[k] for v in coords) for k in ax]
  for i,v in zip(p.loop_indices,coords):
   u=(v[ax[0]]-lo[0])/max(1e-5,hi[0]-lo[0]);w=(v[ax[1]]-lo[1])/max(1e-5,hi[1]-lo[1]);uv.data[i].uv=((Q[kind]*128+3+u*122)/512,1-(3+w*250)/256)
 me.materials.append(mat);ob.select_set(False);return ob
def box(n,x0,x1,y0,y1,z0,z1,k,b=.003):
 return raw(n,[(x,y,z) for z in [z0,z1] for x,y in [(x0,y0),(x1,y0),(x1,y1),(x0,y1)]],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],k,b)
def join(n,parts):
 bpy.ops.object.select_all(action='DESELECT')
 for p in parts:p.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();o=bpy.context.object;o.name=o.data.name=n;o.select_set(False);return o
# Frame canonical X±.10, Z±.45, Y0..1, Y later maps native local height to fixed top.
frame=[box('montant nord',-.08,.08,-.45,-.395,0,1,'wood',.007),box('montant sud',-.08,.08,.395,.45,0,1,'wood',.007),
 box('traverse supérieure',-.10,.10,-.45,.45,.945,1,'wood',.006),
 box('sabot nord',-.10,.10,-.45,-.375,0,.07,'stone',.006),box('sabot sud',-.10,.10,.375,.45,0,.07,'stone',.006),
 box('traverse basse',-.065,.065,-.395,.395,.045,.09,'wood',.005)]
F=join('VoletCadreUnit',frame)
# Canvas taut has geometric shallow creases and closed thickness; top normalized Y1 exactly.
# Segmented y-axis where Blender y=-Z glTF, vertical z.
def canvas(name,ys,zs,fold=False):
 vs=[]
 for xsign in [-1,1]:
  for yy in ys:
   for zz in zs:
    v=(zz if not fold else .08+zz*(.13+.045*math.cos(yy*27)))
    bend=.012*math.cos(yy*21)*(1-((zz-.50)*2)**2) if not fold else .035*math.sin(yy*28)*zz
    vs.append((bend+xsign*.009,yy,v))
 n=len(ys)*len(zs);w=len(zs);faces=[]
 for i in range(len(ys)-1):
  for j in range(w-1):
   a=i*w+j;b=a+w;c=b+1;d=a+1;faces.extend([(a,d,c,b),(a+n,b+n,c+n,d+n)])
 for i in range(len(ys)-1):
  a=i*w;b=(i+1)*w;faces.append((a,b,b+n,a+n));a+=w-1;b+=w-1;faces.append((a,a+n,b+n,b))
 for j in range(w-1):faces.append((j,j+n,j+n+1,j+1));a=(len(ys)-1)*w+j;faces.append((a,a+1,a+n+1,a+n))
 return raw(name,vs,faces,'cloth')
T=join('VoletTenduUnit',[canvas('toile tendue',[-.395,-.24,-.08,.08,.24,.395],[.09,.27,.50,.73,1]),
 box('couture nord',-.023,.023,-.395,-.379,.09,1,'rope',.002),box('couture sud',-.023,.023,.379,.395,.09,1,'rope',.002),box('couture haute',-.018,.018,-.395,.395,.98,1,'rope',.002)])
S=join('VoletReplieUnit',[canvas('toile relâchée',[-.395,-.24,-.08,.08,.24,.395],[0,.24,.50,.76,1],True),box('lien repli',-.035,.035,-.07,.07,.085,.20,'rope',.003)])
# Horizontal link, warped only to native surface under mounting. X ±1.25, Z ±.035, Y0.. .06
L=join('VoletLiaisonUnit',[box('lisse',-1.25,1.25,-.035,.035,0,.045,'wood',.004),box('collier central',-.075,.075,-.05,.05,0,.06,'stone',.003)])
# Two handles share unit. H .40 maximum; origin ground. Footprint <= .14×.12.
H=join('VoletPoigneeUnit',[box('ancrage',-.07,.07,-.06,.06,0,.10,'stone',.008),
 box('pied',-.035,.035,-.035,.035,.08,.33,'wood',.003),
 box('levier',-.06,.06,-.055,.055,.31,.40,'rope',.008)])
# Cloth-only UV remap across the complete canvas, not repeated per polygon.
# Preserve geometry, seams, indices and canonical bounds exactly.
for o,fold in [(T,False),(S,True)]:
 me=o.data;uv=me.uv_layers.active
 for face in me.polygons:
  if not all(uv.data[i].uv.x < .25 for i in face.loop_indices): continue
  for i in face.loop_indices:
   v=me.vertices[me.loops[i].vertex_index].co
   u=(v.y+.395)/.79
   if fold: py=193+54*max(0,min(1,(v.z-.08)/(.25413126-.08)))
   else: py=4+181*(1-max(0,min(1,(v.z-.09)/.91)))
   uv.data[i].uv=((3+122*u)/512,1-py/256)
for o in [F,T,S,L,H]:
 o.location=(0,0,0);o.rotation_euler=(0,0,0);o.scale=(1,1,1)
 print(o.name,len(o.data.vertices),len(o.data.polygons))
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'DentVolet.blend'),compress=True)
bpy.ops.object.select_all(action='DESELECT')
for o in [F,T,S,L,H]:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(ROOT/'dent-volet.glb'),export_format='GLB',use_selection=True,export_yup=True,export_texcoords=True,export_normals=True,export_materials='EXPORT')
