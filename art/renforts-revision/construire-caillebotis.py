"""Planche c97b665820ede154bf01d1b23e8da9f6869d95b1. Offline Blender, 3 independent authored meshes."""
import bpy, math, random, pathlib
from math import tan, pi
OUT=pathlib.Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
W,H=384,128
im=bpy.data.images.new('Patine du sel - atlas original', width=W,height=H,alpha=False)
pix=[]; rnd=random.Random(241226)
for y in range(H):
 for x in range(W):
  j=x//128;u=(x%128)/128;v=y/128
  base=[(.45,.243,.115),(.64,.42,.21),(.23,.275,.267)][j]
  wav=math.sin(v*83+math.sin(u*19)*1.8+math.sin(u*3)*4)+.46*math.sin(v*191+2*math.cos(u*11))
  knots=sum(math.exp(-rr*rr*90)*math.cos(rr*98)*.07 for rr in (math.hypot((u-kx)*2.1,v-ky) for kx,ky in [(.2,.3),(.72,.74),(.52,.12)]))
  if j==2:wav=.65*math.cos(u*47+v*61)*math.sin(v*31-u*21)
  salt=max(0,math.sin(u*11+v*26)+math.cos(u*52-v*13)-1.4)*.06
  shade=.035*wav+knots+salt-.06*max(0,(abs(v-.5)-.38)*8)+rnd.uniform(-.021,.021)
  pix.extend([max(0,min(1,c+shade)) for c in base]+[1])
im.pixels.foreach_set(pix)
im.filepath_raw=str(OUT/'caillebotis-pigments.png');im.file_format='PNG';im.save();im.pack()
mat=bpy.data.materials.new('Pigments propres - chene, frene et schiste');mat.use_nodes=True
p=mat.node_tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.85
node=mat.node_tree.nodes.new('ShaderNodeTexImage');node.image=im
mat.node_tree.links.new(node.outputs['Color'],p.inputs['Base Color'])
parts=[]
def polygon(name,xy,hlo,hhi,tile=0,axis=0):
 n=len(xy)
 verts=[(x,-z,y) for y in (hlo,hhi) for x,z in xy]
 faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
 m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
 o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 uv=m.uv_layers.new(name='Atlas UV');ca,sa=math.cos(axis),math.sin(axis)
 for face in m.polygons:
  for idx in face.loop_indices:
   co=m.vertices[m.loops[idx].vertex_index].co;a=co.x*ca-co.y*sa;b=co.x*sa+co.y*ca
   u=.5+a*.48;v=.5+b*1.1 if abs(face.normal.z)>.5 else .5+co.z*1.7
   uv.data[idx].uv=((tile+.03+.94*max(0,min(1,u)))/3,.03+.94*max(0,min(1,v)))
 m.materials.append(mat);parts.append(o)
def piece(name,z0,z1,d,l,clear,hlo,hhi,tile=0):
 w0=l*(z0+d)/(2*d)-clear;w1=l*(z1+d)/(2*d)-clear
 if w0<.006 or w1<.006:return
 polygon(name,[(-w0,z0),(w0,z0),(w1,z1),(-w1,z1)],hlo,hhi,tile)
def deck(deg):
 t=tan(deg*pi/360);L=min(1.5,.75/t);d=L/2;l=L*t;q=l/L
 outer=[(0,-d),(l,d),(-l,d)]
 rail=min(.052,L*.13);zbase=d-rail;ztip=-d+rail*math.sqrt(1+q*q)/q
 xb=q*(zbase+d)-rail*math.sqrt(1+q*q);inner=[(0,ztip),(xb,zbase),(-xb,zbase)]
 for i in range(3):
  j=(i+1)%3;a,b=outer[i],outer[j]
  polygon('Rive de bois, onglet', [a,b,inner[j],inner[i]],.022,.1124,1,math.atan2(b[1]-a[1],b[0]-a[0]))
 n={45:8,90:5,135:3}[deg];zmin=ztip+.010;zmax=zbase-.010;spacing=(zmax-zmin)/n
 for k in range(n):
  piece('Latte taillee %02d'%k,zmin+k*spacing+.006,zmin+(k+1)*spacing-.006,d,l,rail*math.sqrt(1+q*q),.030,.1054,0)
 for f in (.42,.80):
  z=-d+L*f;w=min(.040,L*.11);piece('Traverse sous lattes',z-w,z+w,d,l,.04,-.055,.03,2)
 for x,z in [(0,-d+.40*L),(.47*l,d-.18*L),(-.47*l,d-.18*L)]:
  rx=min(.075,l*.12);rz=min(.064,L*.14)
  polygon('Appui schiste taille',[(x+.8*rx*math.cos(i*pi/3),z+rz*math.sin(i*pi/3)) for i in range(6)],-.15,-.055,2)
 col=bpy.data.collections.new('Sources editables - %d'%deg);bpy.context.scene.collection.children.link(col)
 for o in parts:
  for old in list(o.users_collection):old.objects.unlink(o)
  col.objects.link(o)
 exportcol=bpy.data.collections.get('EXPORT')
 if not exportcol:
  exportcol=bpy.data.collections.new('EXPORT');bpy.context.scene.collection.children.link(exportcol)
 copies=[]
 for o in parts:
  c=o.copy();c.data=o.data.copy();exportcol.objects.link(c);copies.append(c)
 bpy.ops.object.select_all(action='DESELECT')
 for o in copies:o.select_set(True)
 bpy.context.view_layer.objects.active=copies[0];bpy.ops.object.join()
 o=bpy.context.object;o.name='Caillebotis%d'%deg
 o['planche_commit']='c97b665820ede154bf01d1b23e8da9f6869d95b1'
 o['intent']='Triangle authentiquement dessine, pointe -Z, pivot terrain, Y haut; symetrique'
 o['footprint_m']=[l,d,.1124,-.15];col.hide_render=True;col.hide_viewport=True;parts.clear()
for deg in (45,90,135):deck(deg)
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.collections['EXPORT'].objects:o.select_set(True)
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'CaillebotisTriangles.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(OUT/'caillebotis-triangles.glb'),use_selection=True,export_yup=True,export_apply=True,export_extras=True)
