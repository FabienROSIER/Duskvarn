"""Vrais modules Blender du sabot. Données en axes GLTF jeu; conversion Z haut pour Blender.
Dessiné après planche-frein.svg. Aucune géométrie runtime, aucun collider."""
import bpy,math
from pathlib import Path
from mathutils import Vector
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
m=bpy.data.materials.new('Sabot alpin - frêne chanvre pierre ferrure');m.use_nodes=True;m.use_backface_culling=True
bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.94
im=bpy.data.images.load(str(D/'textures/frein-web.jpg'));im.pack();im.filepath='//textures/frein-web.jpg'
tx=m.node_tree.nodes.new('ShaderNodeTexImage');tx.image=im;m.node_tree.links.new(tx.outputs['Color'],bs.inputs['Base Color'])
class B:
 def __init__(self):self.v=[];self.f=[];self.u=[]
 def add(self,verts,faces,tiles,tex=None):
  off=len(self.v);self.v.extend([(x,-z,y) for x,y,z in verts])
  for j,f in enumerate(faces):
   self.f.append(tuple(off+i for i in f))
   k=tiles[j] if isinstance(tiles,list) else tiles
   uvs=tex[j] if tex else [((0,0),(1,0),(1,1),(0,1))[i%4] for i in range(len(f))]
   self.u.append([((k%4+.03+.94*u)/4,1-(k//4+.03+.94*(1-v))/4) for u,v in uvs])
 def plate(self,xl,xh,zl,zh,y0,y1,tile,edge,lip=.008):
  # Full lower four corners at native supports. Chamfer only upper silhouette.
  vs=[(xl,y0,zl),(xh,y0,zl),(xh,y0,zh),(xl,y0,zh),
      (xl,y1-lip,zl),(xh,y1-lip,zl),(xh,y1-lip,zh),(xl,y1-lip,zh),
      (xl+lip,y1,zl+lip),(xh-lip,y1,zl+lip),(xh-lip,y1,zh-lip),(xl+lip,y1,zh-lip)]
  fs=[(0,1,2,3)]+[(j,j+4,(j+1)%4+4,(j+1)%4) for j in range(4)]+[(j+4,j+8,(j+1)%4+8,(j+1)%4+4) for j in range(4)]+[(11,10,9,8)]
  self.add(vs,fs,[edge]+[edge]*4+[edge]*4+[tile])
 def stone(self,cx,cz):
  rings=[]
  for y,w,d,dx,dz in [(.027,.06,.065,0,0),(.043,.079,.081,-.003,.002),(.065,.060,.065,.003,-.002)]:
   rings.extend([(cx+dx+w*.5*math.cos(i*math.tau/6),y,cz+dz+d*.5*math.sin(i*math.tau/6)) for i in range(6)])
  # ring order x,z CCW in plan -> normal −Y. Lower cap ascending, upper reverse.
  f=[tuple(range(6))]+[(i,i+6,(i+1)%6+6,(i+1)%6) for i in range(6)]+[(i+6,i+12,(i+1)%6+12,(i+1)%6+6) for i in range(6)]+[tuple(reversed(range(12,18)))]
  # use proper radial UV for caps, strip coordinates for faces
  uv=[[(.5+.45*math.cos(i*math.tau/6),.5+.45*math.sin(i*math.tau/6)) for i in range(6)]]+ [[(0,0),(1,0),(1,1),(0,1)]]*12+[[(.5+.45*math.cos(i*math.tau/6),.5+.45*math.sin(i*math.tau/6)) for i in reversed(range(6))]]
  self.add(rings,f,[12]+[8]*12+[8],uv)
 def rope(self,path,r=.006,n=6):
  # Corde maillée à profil conservé. Pivot unitaire Y pour les liens dynamiques.
  p=[Vector(q) for q in path];v=[];f=[];uv=[]
  for i,q in enumerate(p):
   t=(p[min(i+1,len(p)-1)]-p[max(0,i-1)]).normalized();a=Vector((1,0,0));a=(a-t*a.dot(t));a=a.normalized() if a.length>.01 else Vector((0,0,1));b=t.cross(a)
   v.extend(tuple(q+r*(math.cos(k*math.tau/n)*a+math.sin(k*math.tau/n)*b)) for k in range(n))
  for i in range(len(p)-1):
   for j in range(n):
    k=(j+1)%n;f.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
    uv.append([(j/n,i/(len(p)-1)),((j+1)/n,i/(len(p)-1)),((j+1)/n,(i+1)/(len(p)-1)),(j/n,(i+1)/(len(p)-1))])
  f.extend([tuple(reversed(range(n))),tuple((len(p)-1)*n+i for i in range(n))]);uv.extend([[(.5+.45*math.cos(k*math.tau/n),.5+.45*math.sin(k*math.tau/n)) for k in reversed(range(n))],[(.5+.45*math.cos(k*math.tau/n),.5+.45*math.sin(k*math.tau/n)) for k in range(n)]])
  self.add(v,f,4,uv)
 def finish(self,name):
  me=bpy.data.meshes.new(name);me.from_pydata(self.v,[],self.f);me.validate();me.update()
  o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m);uv=me.uv_layers.new(name='Atlas')
  for p,coords in zip(me.polygons,self.u):
   for j,li in enumerate(p.loop_indices):uv.data[li].uv=coords[j]
  o['reference']='planche-frein.svg';return o
# Bois : une semelle large, 4 coins inférieurs exacts et pierre ballast identifiée.
b=B();b.plate(-.10,.10,-.12,.12,0,.03,1,0,.006);b.stone(0,0)
for x in [-.028,.028]:
 # Ligature sur pierre, liant visiblement ballast et planche ; pas de tube pointu.
 b.rope([(x,.034,-.107),(x,.039,-.049),(x,.071,-.016),(x,.068,.025),(x,.039,.055),(x,.034,.107)],.004)
# petits brins au point d'attache des liens, couleurs claires sur bois
for x in [-.072,.072]:
 b.rope([(x,.033,-.027),(x,.046,-.016),(x,.049,0),(x,.046,.017),(x,.033,.026)],.006)
bois=b.finish('SabotBois')
# Fer : deux sabots ferrés émoussés, même rectangle de contact aux coins extrêmes. Pas de pointes.
b=B()
for xl,xh in [(-.10,-.013),(.013,.10)]:
 b.plate(xl,xh,-.12,.12,0,.035,9,14,.007)
 # Bords polis légèrement relevés, visuels seulement, aucun métal supplémentaire.
 b.plate(xl+.012,xl+.025,-.103,.103,.035,.045,10,9,.004)
 for z in [-.048,.048]:
  b.rope([(xl+.013,.037,z),(xl+.023,.055,z),(xh-.018,.055,z),(xh-.009,.037,z)],.006)
# corde traverse la paire centre; attaches x±.072 y.05
for z in [-.048,.048]:
 b.rope([(-.041,.051,z),(-.012,.052,z),(.012,.052,z),(.041,.051,z)],.006)
for x in [-.072,.072]:
 b.rope([(x,.034,-.025),(x,.044,-.016),(x,.049,0),(x,.044,.016),(x,.034,.025)],.006)
fer=b.finish('SabotFer')
# Deux instances de corde unitaire +Y: départ pied à Y=0, extrémité Y=1, rayon .010, scale Y distance.
b=B();b.rope([(0,0,0),(0,1,0)],.010);cord=b.finish('FreinCordeUnit')
# Ligatures autour de vraie barrette arrière du traîneau. Pivot identique à sa racine.
b=B()
for x in [-.072,.072]:
 p=[]
 for i in range(17):
  a=i*math.tau/8;p.append((x+(i/16-.5)*.021,.302+.023*math.cos(a),-.393+.029*math.sin(a)))
 b.rope(p,.006)
att=b.finish('FreinAttaches')
for o in [bois,fer,cord,att]:o.select_set(True);o.data.calc_loop_triangles();print(o.name,len(o.data.loop_triangles))
bpy.context.view_layer.objects.active=bois
bpy.context.scene.unit_settings.system='METRIC';bpy.context.scene.unit_settings.scale_length=1
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'FreinMassif.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'FreinMassif.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
