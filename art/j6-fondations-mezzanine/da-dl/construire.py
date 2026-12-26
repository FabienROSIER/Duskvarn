"""J6 D/L P28 Blender author pack only, prospective board approved 66c5e7ec66f651297d955821c91030cafc5fc592.
P0c contract fd77ae8f7e0519b905e21b759c0bffdfd67ec823. No B/H or Runtime.
blender -b -t 1 -P construire.py -- /path/to/J2/j2-pigments.png
"""
import bpy,bmesh,math,hashlib,sys
from pathlib import Path
D=Path(__file__).parent
ATLAS=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else D.parents[1]/'construction-j2-060'/'j2-pigments.png'
assert hashlib.sha256(ATLAS.read_bytes()).hexdigest()=='8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208'
BOARD='66c5e7ec66f651297d955821c91030cafc5fc592'
CONTRACT='fd77ae8f7e0519b905e21b759c0bffdfd67ec823'
bpy.ops.wm.read_factory_settings(use_empty=True)
im=bpy.data.images.load(str(ATLAS));im.name='Pigments auteur J2 authentiques — J6';im.pack();im.filepath_raw='//../../construction-j2-060/j2-pigments.png'
mat=bpy.data.materials.new('Frêne, schiste, chanvre — pigments J2');mat.use_nodes=True
p=mat.node_tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.85
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=im;mat.node_tree.links.new(tex.outputs['Color'],p.inputs['Base Color'])
exp=bpy.data.collections.new('EXPORT J6 — 13 meshes');bpy.context.scene.collection.children.link(exp)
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
# Exact P0c deriveAutonomousGeometry D and L permanent volumes, caps excluded.
D_RAIL=[('deck-left',-1.8,-1.7,-1.5,1.5,3.15),('deck-right',1.7,1.8,-1.5,1.5,3.15),('deck-front-left',-1.7,-.25,-1.5,-1.4,3.15),('deck-front-right',1.55,1.7,-1.5,-1.4,3.15),('deck-back',-1.7,1.7,1.4,1.5,3.15)]
L_RAIL=[('landing-left',-2.57,-2.47,-7.72,-5.42,1.5),('landing-right',1.75,1.85,-7.72,-5.02,1.5),('landing-back',-2.57,1.85,-7.82,-7.72,1.5),('landing-low-front',-.47,-.36,-5.52,-5.42,1.5),('landing-low-outside-front',-2.47,-2.27,-5.52,-5.42,1.5),('landing-high-front',-.36,-.25,-5.12,-5.02,1.5),('landing-high-outside-front',1.55,1.75,-5.12,-5.02,1.5),('landing-notch-rail',-.36,-.26,-5.42,-5.12,1.5)]
CAPS=[('J6_D_CapAvant',('deck-front-cap',-.25,1.55,-1.5,-1.4,3.15)),('J6_L_CapBas',('landing-low-cap',-2.27,-.47,-5.52,-5.42,1.5)),('J6_L_CapHaut',('landing-high-cap',-.25,1.55,-5.12,-5.02,1.5))]
begin('J6_D_Dalle');slab('deck-slab',-1.8,1.8,-1.5,1.5,2.97,3.15,16)
for v in D_RAIL:rail(v)
finish('J6_D_Dalle','D','Pivot commun G: dalle Y[2.97,3.15], X±1.8/Z±1.5. 4 P28 à X±1.50/Z±1.20. Cap D séparé.')
begin('J6_L_Palier')
slab('landing:low-slab',-2.57,-.36,-7.82,-5.42,1.32,1.50,10)
slab('landing:high-slab',-.36,1.85,-7.82,-5.02,1.32,1.50,10)
for v in L_RAIL:rail(v)
finish('J6_L_Palier','L','Pivot commun G; deux dalles jointives X=-.36, top 1.50, sous-face 1.32. Deux caps L séparés.')
for name,v in CAPS:
 begin(name);rail(v,True);finish(name,'cap',v[0]+' ; pivot commun G ; volume exact; actif uniquement selon membre réel')
# Rigid 8 P28 catalogue objects, full .28×.28 square flat soles and faces.
for name,kind,height in [('P28_Base_006','base',.06),('P28_Coiffe_004','head',.04)]+[(f'P28_Segment_{int(h*100):03d}','segment',h) for h in [.05,.10,.20,.40,.80,1.60]]:
 begin(name);vid='P28:'+kind+':'+str(round(height*100))
 # True consecutive solid pieces, no geometry scale. Subtle pigment bands within square footprint.
 if kind=='base':bands=[(0,.045,4,4),(.045,.06,3,3)]
 elif kind=='head':bands=[(0,.026,3,3),(.026,.04,1,5)]
 elif height<=.10:bands=[(0,height,3,3)]
 else:
  b=min(.026,height*.12)
  bands=[(0,b,5,5),(b,height-b,3,3),(height-b,height,5,5)]
 for i,(lo,hi,t,s) in enumerate(bands):box(name+' / '+str(i+1),vid,-.14,.14,-.14,.14,lo,hi,t,s,t,'support')
 finish(name,'foundation:'+vid,vid+' ; pivot face basse (0,0,0), haut Y='+str(height)+' ; X/Z±.14 ; aucune scale')
assert len(exports)==13
bpy.ops.object.select_all(action='DESELECT')
for o in exports:o.select_set(True)
bpy.context.view_layer.objects.active=exports[0]
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'ConstructionJ6_DL.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'construction-j6-dl.glb'),use_selection=True,export_yup=True,export_extras=True)
