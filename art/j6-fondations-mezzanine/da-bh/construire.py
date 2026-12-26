"""J6 B/H P18 Blender author pack only, prospective board approved 1d46171466f600aac88e8a6e2ef9e4442cfda959.
P0c contract fd77ae8f7e0519b905e21b759c0bffdfd67ec823. No runtime or changes to existing D/L/P28.
blender -b -t 1 -P construire.py -- /path/to/J2/j2-pigments.png
"""
import bpy,bmesh,math,hashlib,sys
from pathlib import Path
D=Path(__file__).parent
ATLAS=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else D.parents[1]/'construction-j2-060'/'j2-pigments.png'
assert hashlib.sha256(ATLAS.read_bytes()).hexdigest()=='8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208'
BOARD='1d46171466f600aac88e8a6e2ef9e4442cfda959'
CONTRACT='fd77ae8f7e0519b905e21b759c0bffdfd67ec823'
bpy.ops.wm.read_factory_settings(use_empty=True)
im=bpy.data.images.load(str(ATLAS));im.name='Pigments auteur J2 authentiques — J6';im.pack();im.filepath_raw='//../../construction-j2-060/j2-pigments.png'
mat=bpy.data.materials.new('Frêne, schiste, chanvre — pigments J2');mat.use_nodes=True
p=mat.node_tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.85
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=im;mat.node_tree.links.new(tex.outputs['Color'],p.inputs['Base Color'])
exp=bpy.data.collections.new('EXPORT J6 — 10 meshes');bpy.context.scene.collection.children.link(exp)
parts=[];exports=[];current=''
def game(x,y,z):return (x,-z,y)
def box(name,vid,x0,x1,z0,z1,y0,y1,top=1,side=None,bottom=None,kind='wood'):
 assert x0<x1 and z0<z1 and y0<y1,(name,vid)
 side=top if side is None else side;bottom=side if bottom is None else bottom
 V=[game(x,y,z) for y in (y0,y1) for x,z in [(x0,z0),(x1,z0),(x1,z1),(x0,z1)]]
 F=[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]
 T=[bottom,top,side,side,side,side]
 m=bpy.data.meshes.new(name);m.from_pydata(V,[],F);m.update();tiles={frozenset(f):t for f,t in zip(F,T)}
 bm=bmesh.new();bm.from_mesh(m);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(m);bm.free();m.update()
 uv=m.uv_layers.new(name='Atlas UV J2')
 for face in m.polygons:
  tile=tiles[frozenset(face.vertices)];pts=[m.vertices[i].co for i in face.vertices]
  axes=sorted(range(3),key=lambda i:max(v[i] for v in pts)-min(v[i] for v in pts),reverse=True)[:2][::-1]
  mins=[min(v[i] for v in pts) for i in axes];span=[max(1e-6,max(v[i] for v in pts)-mins[j]) for j,i in enumerate(axes)]
  for li,v in zip(face.loop_indices,pts):
   u=(v[axes[0]]-mins[0])/span[0];w=(v[axes[1]]-mins[1])/span[1]
   uv.data[li].uv=((tile+.04+.92*u)/8,.045+.91*w)
 m.materials.append(mat);o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o)
 o['asset']=current;o['volume_id']=vid;o['part_kind']=kind;parts.append(o);return o
def begin(name):
 global current;assert not parts;current=name
def slab(vid,x0,x1,z0,z1,bottom,top,n):
 # Actual solid contiguous full-height .18 timber lattes. No gaps, no hidden
 # underfloor collision volume; pigment on vertical faces distinguishes depth.
 for i in range(n):
  lo=x0+(x1-x0)*i/n;hi=x0+(x1-x0)*(i+1)/n
  box(vid+' / Latte '+str(i+1),vid,lo,hi,z0,z1,bottom,top,[1,2,1,7,2,1,7,2][i%8],0,0,'walk')
def rail(v,cap=False):
 vid,x0,x1,z0,z1,y=v
 along=(x1-x0)>=(z1-z0);length=x1-x0 if along else z1-z0
 width=z1-z0 if along else x1-x0
 # All pieces authored in the exact P0c rail AABB; top/lisse/post interfaces
 # touch with no positive overlap. No bevel/protrusion outside this envelope.
 def piece(label,a,b,y0,y1,tile,side=None,w0=0,w1=None):
  if w1 is None:w1=width
  if along:return box(vid+' / '+label,vid,x0+a,x0+b,z0+w0,z0+w1,y0,y1,tile,side,kind='rail')
  return box(vid+' / '+label,vid,x0+w0,x0+w1,z0+a,z0+b,y0,y1,tile,side,kind='rail')
 post_tile=1 if cap else 3;rail_tile=5 if cap else 1
 piece('Main courante',0,length,y+.87,y+.96,rail_tile,1 if cap else 0)
 if length<=.205:
  piece('Montant plein',0,length,y,y+.87,post_tile,0 if cap else 3)
  return
 n=max(1,math.ceil(length/.60));p=min(width,.10,length/(n+1))
 starts=[(length-p)*i/n for i in range(n+1)]
 for i,a in enumerate(starts):piece('Montant '+str(i+1),a,a+p,y,y+.87,post_tile,0 if cap else 3)
 for i,(a,b) in enumerate(zip(starts,starts[1:])):
  a+=p
  if b-a<1e-6:continue
  piece('Lisse médiane '+str(i+1),a,b,y+.39,y+.46,rail_tile,0)
  # Narrow lower infill for the permanent rail, in-board. Caps are intentionally
  # slightly more open, same visible amber profile as prospective elevation.
  if not cap and b-a>.24:
   c=(a+b)/2;half=min(.029,(b-a)/4)
   piece('Balustre bas '+str(i+1),c-half,c+half,y+.06,y+.39,0,0,width*.20,width*.80)
def finish(name,kind,contract):
 assert current==name and parts
 col=bpy.data.collections.new('Sources editables — '+name);bpy.context.scene.collection.children.link(col)
 copies=[]
 for o in parts:
  for old in list(o.users_collection):old.objects.unlink(o)
  col.objects.link(o);d=o.copy();d.data=o.data.copy();exp.objects.link(d);copies.append(d)
 bpy.ops.object.select_all(action='DESELECT')
 for d in copies:d.select_set(True)
 bpy.context.view_layer.objects.active=copies[0];bpy.ops.object.join()
 o=bpy.context.object;o.name=name;o.data.name=name
 for key in list(o.keys()):del o[key]
 o['planche_commit']=BOARD;o['contrat_commit']=CONTRACT;o['asset_kind']=kind;o['socket_contract']=contract
 assert o.matrix_world.is_identity
 col.hide_render=True;col.hide_viewport=True
 o.data.calc_loop_triangles()
 print(name,len(col.objects),'composants éditables',len(o.data.loop_triangles),'triangles')
 exports.append(o);parts.clear()

# Native flight geometry. One real solid per continuous tread plank; all rail
# bands cut between posts, with end posts at each shared z face.
def tread(vid,x0,x1,z0,z1,y):
 for i in range(9):
  a=x0+(x1-x0)*i/9;b=x0+(x1-x0)*(i+1)/9
  box(vid+' / Marche, latte '+str(i+1),vid,a,b,z0,z1,y-.10,y,[1,2,1,7,2,1,7,2,1][i],0,0,'walk')
def stair_rail(vid,x0,x1,z0,z1,y):
 # Bands and posts have only shared boundaries, no positive volume overlap.
 # Top fills whole volume width; post faces meet at successive stair joints.
 w=.075
 box(vid+' / Main courante',vid,x0,x1,z0,z1,y+.845,y+.96,1,3,0,'rail')
 for a,b,lab in [(z0,z0+w,'Montant arriere'),(z1-w,z1,'Montant avant')]:
  box(vid+' / '+lab,vid,x0,x1,a,b,y,y+.845,3,3,0,'rail')
 for lo,hi,lab in [(.035,.135,'Lisse basse'),(.43,.49,'Lisse intermediaire')]:
  box(vid+' / '+lab,vid,x0,x1,z0+w,z1-w,y+lo,y+hi,1,0,0,'rail')
for name,prefix,n,c,start,dir,base in [('J6_B_VoleeBasse','low',10,-1.37,-2.22,-1,0),('J6_H_VoleeHaute','high',11,.65,-5.02,1,1.5)]:
 begin(name)
 for i in range(n):
  a=start+dir*.32*i;b=start+dir*.32*(i+1);z0=min(a,b);z1=max(a,b);y=base+.15*(i+1);vid=prefix+':'+str(i+1)
  tread(vid,c-1,c+1,z0,z1,y)
  stair_rail(vid+'-rail-l',c-1,c-.9,z0,z1,y)
  stair_rail(vid+'-rail-r',c+.9,c+1,z0,z1,y)
 finish(name,'B' if prefix=='low' else 'H',f'Pivot G commun. {n} marches x2.00, giron .32, .15 rise, .10 ep.; clair 1.80. Rails .10/.96; aucun limon ni faux bearing. P18 separes.')
for name,kind,height in [('P18_Base_006','base',.06),('P18_Coiffe_004','head',.04)]+[(f'P18_Segment_{int(h*100):03d}','segment',h) for h in [.05,.10,.20,.40,.80,1.60]]:
 begin(name);vid='P18:'+kind+':'+str(round(height*100))
 if kind=='base':bands=[(0,.045,4,4),(.045,.06,1,0)]
 elif kind=='head':bands=[(0,.026,1,0),(.026,.04,4,4)]
 elif height<=.10:bands=[(0,height,1,0)]
 else:
  b=min(.026,height*.12);bands=[(0,b,4,4),(b,height-b,1,0),(height-b,height,4,4)]
 for i,(lo,hi,t,s) in enumerate(bands):box(name+' / '+str(i+1),vid,-.09,.09,-.09,.09,lo,hi,t,s,t,'support')
 finish(name,'foundation:'+vid,vid+' ; pivot face basse (0,0,0), haut Y='+str(height)+' ; X/Z±.09 ; aucune scale')
assert len(exports)==10
bpy.ops.object.select_all(action='DESELECT')
for o in exports:o.select_set(True)
bpy.context.view_layer.objects.active=exports[0]
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'ConstructionJ6_BH.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'construction-j6-bh.glb'),use_selection=True,export_yup=True,export_extras=True)
