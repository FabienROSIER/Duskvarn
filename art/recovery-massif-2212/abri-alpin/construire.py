"""Adapter l'Abri source Blender de Duskvarn aux quatre pieds indépendants du Massif.
Ne sauvegarde jamais au-dessus de l'asset natif. Repère moteur glTF X,Y-haut,Z-vers-avant,
soit Blender X,-Z, Y-haut. L'origine des deux éléments hauts correspond à la sous-face moteur.
Le PostUnit est un patron 1m à instancier indépendamment, pas un pied supplémentaire réel.
"""
from pathlib import Path
import bpy,sys,math
from mathutils import Vector
D=Path(__file__).resolve().parent
SOURCE=D.parents[1]/'abri'
if not (SOURCE/'Abri.blend').exists():SOURCE=D.parents[1]/'duskvarn-recovered-main'/'art'/'abri'
sys.path.insert(0,str(SOURCE))
from abri import Tape
bpy.ops.wm.open_mainfile(filepath=str(SOURCE/'Abri.blend'))
sc=bpy.context.scene
cloth=sc.objects['Cloth'];old=sc.objects['Frame'];wood=old.data.materials[0]
g=cloth.data
assert len(g.vertices)==150 and len(g.polygons)==252
uv_snapshot=[tuple(d.uv) for d in g.uv_layers.active.data]
rows=[]
for j in range(10):
 row=list(g.vertices[j*15:(j+1)*15]);xmax=max(abs(row[0].co.x),abs(row[-1].co.x))
 for i,v in enumerate(row):
  v.co.x*=1.850/xmax
  if i==0:v.co.x=-1.850
  if i==14:v.co.x=1.850
  v.co.y=1.34-(2.68*j/9)
  v.co.z-=1.82
 rows.append([(float(v.co.x),float(v.co.y),float(v.co.z)) for v in row])
g.update()
assert [tuple(d.uv) for d in g.uv_layers.active.data]==uv_snapshot
cloth.name='MassifRoofCloth';g.name='Toile_Abri_recalée'
assert min(v.co.z for v in g.vertices)>.075
bpy.data.objects.remove(old,do_unlink=True)

def sheet(x,y):
 fj=(1.34-y)/(2.68/9); j=max(0,min(8,math.floor(fj)));f=max(0,min(1,fj-j))
 def sample(row):
  for i in range(14):
   if x<=row[i+1][0]:
    x0,_,z0=row[i];x1,_,z1=row[i+1];a=max(0,min(1,(x-x0)/(x1-x0)))
    return z0+(z1-z0)*a
  return row[-1][2]
 return sample(rows[j])*(1-f)+sample(rows[j+1])*f
frm=Tape()
for x in [-1.70,1.70]:
 for y in [-1.24,1.24]:
  h=sheet(x,y)-.036
  assert h>.06,(x,y,h)
  frm.tube([(x,y,0),(x,y,h*.66),(x,y,h+.018)],[.092,.095,.086],8,'wood',cap='endwood',facets=.045)
  z0=max(.026,h-.10);z1=h+.012
  n=11;points=[]
  for i in range(n+1):
   a=math.tau*i/n*1.5+x*.43+y*.37;r=.106
   points.append((x+r*math.cos(a),y+.77*r*math.sin(a),z0+(z1-z0)*i/n))
  frm.tube(points,[.012]*len(points),5,'rope',smoothing=True)
for y in [-1.24,1.24]:
 points=[(x,y,sheet(x,y)-.037) for x in [-1.77,-1.18,-.59,0,.59,1.18,1.77]]
 frm.tube(points,[.034,.037,.036,.038,.036,.037,.034],7,'sawn',cap='endwood',facets=.024)
for x in [-1.70,1.70]:
 points=[(x,y,sheet(x,y)-.046) for y in [-1.26,-.84,-.42,0,.42,.84,1.26]]
 frm.tube(points,[.035,.039,.037,.039,.037,.039,.035],7,'wood',cap='endwood',facets=.024)
for y in [-1.303,1.303]:
 points=[(x,y,sheet(x,y)-.019) for x in [-1.80,-1.2,-.6,0,.6,1.2,1.8]]
 frm.tube(points,[.012]*7,4,'rope',smoothing=True)
post=Tape()
post.tube([(0,0,0),(0,0,.19),(0,0,.72),(0,0,1.0)],[.105,.103,.101,.092],8,'wood',cap='endwood',facets=.018)
def from_tape(name,t,mat):
 geo=bpy.data.meshes.new(name);geo.from_pydata(t.vertices,[],t.faces);geo.update()
 ob=bpy.data.objects.new(name,geo);sc.collection.objects.link(ob);geo.materials.append(mat)
 layer=geo.uv_layers.new(name='Atlas du rivage')
 for f,coords,smooth in zip(geo.polygons,t.maps,t.smooth):
  f.use_smooth=smooth
  for i,c in zip(f.loop_indices,coords):layer.data[i].uv=c
 geo.calc_loop_triangles();return ob
frame=from_tape('MassifRoofFrame',frm,wood);patron=from_tape('MassifRoofPostUnit',post,wood)
assert min(v.co.z for v in frame.data.vertices)>=-1e-6
assert max(math.hypot(v.co.x,v.co.y) for v in patron.data.vertices)<=.11
assert abs(min(v.co.z for v in patron.data.vertices))<1e-6 and abs(max(v.co.z for v in patron.data.vertices)-1)<1e-6
for o in bpy.data.objects:
 if o not in [frame,cloth,patron]:bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.object.select_all(action='DESELECT')
for o in [frame,cloth,patron]:o.select_set(True)
bpy.context.view_layer.objects.active=frame
sc['Projet']='Duskvarn • abri alpin LAB, toile et atlas du vrai Abri .106 réemployés. Aucun raccord produit.'
sc['Contrat']='MassifRoofCloth/Frame au centre XZ, y glTF=0 au niveau sous-face native. PostUnit : origine sol, hauteur unitaire, instance à chaque pied natif. +Z avant.'
sc['Dimensions']='Toit +/-1.85 X, +/-1.34 Z, pieds +/-1.70 X, +/-1.24 Z; rayon .11. Sous-face horizontale mondiale, toutes faces ouvertes.'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'AbriAlpin.blend'),compress=True)
for o in [cloth,frame,patron]:
 o.data.calc_loop_triangles()
 print(o.name,len(o.data.loop_triangles),'tris',[(min(v.co[k] for v in o.data.vertices),max(v.co[k] for v in o.data.vertices)) for k in range(3)])
bpy.ops.export_scene.gltf(filepath=str(D/'AbriAlpin.glb'),export_format='GLB',use_selection=True,
 export_yup=True,export_skins=False,export_animations=False,export_texcoords=True,
 export_normals=True,export_materials='EXPORT',export_image_format='AUTO')
