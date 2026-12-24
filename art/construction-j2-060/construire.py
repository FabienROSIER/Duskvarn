"""J2 060 ONLY. Prospective exact board 1618e6d335b68869b64f8f5b087ffcfdf3c7ee4a.
Numeric contract 0a864ca76b60dbb4e9f35786e21ffdfeb44908cd, no gameplay.
"""
import bpy,bmesh,math,random
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
D=Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
# Original hand-pigment atlas painted offline: timber tones, tar, schist and woven cord.
W,H=512,192
im=bpy.data.images.new('Pigments originaux - charpente 060',width=W,height=H,alpha=False)
rnd=random.Random(241252);pix=[]
colors=[(.48,.31,.17),(.61,.41,.23),(.56,.36,.19),(.23,.37,.32),(.36,.42,.36),(.69,.54,.31),(.43,.27,.15),(.54,.39,.25)]
for y in range(H):
 for x in range(W):
  tile=x//64;u=(x%64)/64;v=y/H;base=colors[tile]
  fib=sin(u*91+sin(v*12)*1.8)+.45*sin(u*187+sin(v*7)*4)
  knots=sum(math.exp(-rr*rr*70)*cos(rr*115)*.10 for rr in (math.hypot((u-xk)*1.4,(v-yk)*2) for xk,yk in [(.27,.37),(.72,.73),(.52,.08)]))
  weave=.6*sin(u*91)+.6*sin(v*188+u*48)
  mineral=sin(u*61+v*31)*cos(v*79-u*13)
  salt=max(0,sin(u*31+v*23)+cos(u*53-v*21)-1.35)*.055
  wave=weave if tile==5 else mineral if tile==4 else fib+knots
  shade=.032*wave+salt-.04*max(0,(abs(u-.5)-.39)*8)+rnd.uniform(-.012,.012)
  pix.extend([max(0,min(1,c+shade)) for c in base]+[1])
im.pixels.foreach_set(pix);im.filepath_raw=str(D/'j2-pigments.png');im.file_format='PNG';im.save();im.pack()
mat=bpy.data.materials.new('Frene, schiste, chanvre - peint pour J2');mat.use_nodes=True
p=mat.node_tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.85
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=im;mat.node_tree.links.new(tex.outputs['Color'],p.inputs['Base Color'])
parts=[]
def game(x,y,z):return (x,-z,y)
def mesh(name,V,F,T,cls='wood'):
 m=bpy.data.meshes.new(name);m.from_pydata(V,[],F);m.update()
 tiles={frozenset(f):t for f,t in zip(F,T)}
 bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free();m.update()
 uv=m.uv_layers.new(name='Atlas UV')
 for face in m.polygons:
  tile=tiles[frozenset(face.vertices)];pts=[m.vertices[i].co for i in face.vertices]
  axes=sorted(range(3),key=lambda i:max(v[i] for v in pts)-min(v[i] for v in pts),reverse=True)[:2]
  # Pigment fibers along longest axis of each actual wood piece.
  axes=axes[::-1]
  mins=[min(p[i] for p in pts) for i in axes];span=[max(1e-6,max(p[i] for p in pts)-mins[j]) for j,i in enumerate(axes)]
  for li,p in zip(face.loop_indices,pts):
   u=(p[axes[0]]-mins[0])/span[0];v=(p[axes[1]]-mins[1])/span[1]
   uv.data[li].uv=((tile+.04+.92*u)/8,.045+.91*v)
 m.materials.append(mat);o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);o['part_kind']=cls;parts.append(o);return o
def prism(name,xlo,xhi,zlo,zhi,lo,hi,tile=0,slope=0,cls='wood'):
 # Explicit watertight rectangular plank. Top and bottom are exact planes, zero cracks.
 V=[game(x,y+slope*z,z) for y in (lo,hi) for x,z in [(xlo,zlo),(xhi,zlo),(xhi,zhi),(xlo,zhi)]]
 F=[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]
 return mesh(name,V,F,[tile,tile,tile,tile,tile,tile],cls)
def post(name,x,z,lo,hi,wh,d,tile=3,slope=0,cls='rail'):
 return prism(name,x-wh/2,x+wh/2,z-d/2,z+d/2,lo,hi,tile,slope,cls)
def export(name,spec):
 col=bpy.data.collections.new('Sources editables - '+name);bpy.context.scene.collection.children.link(col)
 exp=bpy.data.collections.get('EXPORT')
 if not exp:exp=bpy.data.collections.new('EXPORT');bpy.context.scene.collection.children.link(exp)
 copies=[]
 for o in parts:
  for old in list(o.users_collection):old.objects.unlink(o)
  col.objects.link(o)
  c=o.copy();c.data=o.data.copy();exp.objects.link(c);copies.append(c)
 bpy.ops.object.select_all(action='DESELECT')
 for c in copies:c.select_set(True)
 bpy.context.view_layer.objects.active=copies[0];bpy.ops.object.join()
 o=bpy.context.object;o.name=name;o['planche_commit']='1618e6d335b68869b64f8f5b087ffcfdf3c7ee4a';o['contrat_commit']='0a864ca76b60dbb4e9f35786e21ffdfeb44908cd'
 o['socket_contract']=spec
 col.hide_render=True;col.hide_viewport=True;parts.clear()
# Pilotis060. Solid pad, genuine socket cap, no object extends beyond pad footprint.
# Stone receives actual ground contact; its top and bottom horizontal, corners cut within .22².
r=.11;cut=.023;plane=[(-r+cut,-r),(r-cut,-r),(r,-r+cut),(r,r-cut),(r-cut,r),(-r+cut,r),(-r,r-cut),(-r,-r+cut)]
V=[game(x,y,z) for y in (-.60,-.515) for x,z in plane];F=[tuple(range(8)),tuple(reversed(range(8,16)))]+[(i,(i+1)%8,(i+1)%8+8,i+8) for i in range(8)]
mesh('Pad schiste taille',V,F,[4]*len(F),'pad')
post('Pilotis goudronne',0,0,-.54,-.022,.16,.16,3,cls='support')
post('Contact tenon superieur',0,0,-.032,0,.16,.16,1,cls='socket')
for y in (-.49,-.055):
 post('Chanvre serre',0,0,y,y+.026,.169,.169,5,cls='ligature')
export('Pilotis060','Socket haut (0,0,0), pad pointe (0,-.60,0), kit X/Z ±.56, pivot monde G+.54')
# Palier150. Eight contiguous top planks, actual continuous Y=0.
for i in range(8):
 x0=-.75+i*1.5/8;x1=-.75+(i+1)*1.5/8
 prism('Latte porteuse %02d'%i,x0,x1,-.75,.75,-.075,0,[1,2,1,7,2,1,7,2][i],cls='walk')
# Joists with horizontal lower supports exactly Y=-.18 at four socket centers.
for x in (-.56,.56):
 prism('Lambourde porteuse - deux sockets',x-.09,x+.09,-.67,.67,-.18,-.065,3,cls='socket')
for z in (-.56,.56):
 prism('Traverse sous plancher',-.67,.67,z-.067,z+.067,-.145,-.06,0,cls='support')
# edge rives under floor, no upper lip.
for x in (-.71,.71):prism('Rive longitudinale',x-.035,x+.035,-.75,.75,-.14,-.075,0,cls='support')
for z in (-.71,.71):prism('Rive transversale',-.64,.64,z-.035,z+.035,-.14,-.075,0,cls='support')
# Visible protective sides: exact inner X ±.66; outer ±.75; rear inner Z+.66.
for sign in (-1,1):
 x=sign*.705;xlo=x-.045;xhi=x+.045
 zs=(-.705,-.235,.235,.705)
 for z in zs:post('Montant garde corps lateral',x,z,0,.87,.09,.09,3)
 prism('Main courante laterale',xlo,xhi,-.75,.75,.87,.96,1,cls='rail')
 for za,zb in zip(zs,zs[1:]):prism('Lisse mediane laterale',xlo,xhi,za+.045,zb-.045,.38,.46,0,cls='rail')
 for z in (-.49,0,.49):
  post('Balustre lateral bas',x,z,.06,.38,.065,.05,0)
  post('Balustre lateral haut',x,z,.46,.87,.065,.05,0)
 # Small front wing, never intrudes in X±.55.
 lo,hi=(.55,.66) if sign==1 else (-.66,-.55)
 prism('Retour de rail avant',lo,hi,-.75,-.66,.87,.96,1,cls='rail')
 prism('Retour median avant',lo,hi,-.75,-.66,.38,.46,0,cls='rail')
# Back rail and real infill, upright exactly behind inner +.66.
prism('Main courante arriere',-.66,.66,.66,.75,.87,.96,1,cls='rail')
prism('Lisse mediane arriere',-.66,.66,.66,.75,.38,.46,0,cls='rail')
for x in (-.44,0,.44):
 post('Balustre arriere bas',x,.705,.06,.38,.06,.09,3)
 post('Balustre arriere haut',x,.705,.46,.87,.06,.09,3)
export('Palier150','Top Y0, 4 supports (±.56,-.18,±.56), X/Z ±.75, entree -Z et X±.55, rail inner ±.66/+Z.66')
# Ramp: real solid slats meeting exactly along .48 Z slope, not stairs.
for i in range(10):
 z0=i*.15;z1=(i+1)*.15
 prism('Planche rampe continue %02d'%i,-.51,.51,z0,z1,-.10,0,[1,2,1,7,2,1,7,2,1,2][i],.48,'walk')
# dark real fascia below surface, within original thickness, rails in .04 strip.
for sign in (-1,1):
 x=sign*.53;lo=x-.02;hi=x+.02
 prism('Limon de rampe',lo,hi,0,1.50,-.10,0,3,.48,'support')
 zs=(.03,.51,.99,1.47)
 for z in zs:
  post('Montant de rampe',x,z,0,.875,.04,.06,3,.48,'rail')
 prism('Main courante rampe',lo,hi,0,1.50,.875,.96,1,.48,'rail')
 for za,zb in zip(zs,zs[1:]):prism('Lisse mediane rampe',lo,hi,za+.03,zb-.03,.39,.46,0,.48,'rail')
 for z in (.27,.75,1.23):
  post('Balustre rampe bas',x,z,.055,.39,.04,.055,0,.48,'rail')
  post('Balustre rampe haut',x,z,.46,.875,.04,.055,0,.48,'rail')
export('Rampe150_072','Pivot bas 0, haut (0,.72,1.50), X±.55, rail inner±.51, top continu .48Z, pose kit (0,G,-2.25)')
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.collections['EXPORT'].objects:o.select_set(True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'ConstructionJ2_060.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'construction-j2-060.glb'),use_selection=True,export_yup=True,export_extras=True)
