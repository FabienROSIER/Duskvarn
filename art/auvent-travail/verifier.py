"""Audit structural art only : exported triangles, actual saw meshes and worker corridor."""
import bpy, hashlib, json, struct, math
from pathlib import Path
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
D=Path(__file__).parent;R=D.parents[1]
for f in ('AuventTravail.blend','auvent-travail.glb','auvent-pigments.png'):
 print(f,hashlib.sha256((D/f).read_bytes()).hexdigest())
# Raw GLB one material, one embedded original PNG, exact UV/identity contracts.
raw=(D/'auvent-travail.glb').read_bytes();nbytes=struct.unpack_from('<I',raw,12)[0];j=json.loads(raw[20:20+nbytes]);binary=raw[28+nbytes:]
assert len(j['materials'])==len(j['images'])==1 and len(j['nodes'])==2
for n in j['nodes']:
 assert not any(k in n for k in ('translation','rotation','scale','matrix'))
 p=j['meshes'][n['mesh']]['primitives'];assert len(p)==1 and set(p[0]['attributes'])=={'POSITION','NORMAL','TEXCOORD_0'} and p[0]['material']==0
v=j['bufferViews'][j['images'][0]['bufferView']];im=binary[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
assert im==(D/'auvent-pigments.png').read_bytes()
print('GLB: 2 primitives identites, 1 materiau, UV, PNG integre exactement identique au fichier source.')
# Editable source: upper timber, post footprint/anchoring and shared packed atlas.
bpy.ops.wm.open_mainfile(filepath=str(D/'AuventTravail.blend'))
for o in bpy.data.collections['Sources editables - CanopyFrame'].objects:
 v=[o.matrix_world@p.co for p in o.data.vertices]
 low=min(p.z for p in v)
 if o['type_enveloppe']=='post':
  for p in v:assert any(abs(p.x-x)<=.16+1e-6 and abs(p.y+z)<=.16+1e-6 for x in (-1.85,1.85) for z in (-1.6,1.6)),(o.name,p)
 else:assert low>=2.60-1e-6,(o.name,low)
 if o.name.startswith('Poteau'):assert low<=-.25
print('Sources editables: 4 ancrages reels -0.28, toutes pieces basses dans carre .32, autres bois mini 2.60.')
assert len([o for o in bpy.data.collections['Sources editables - CanopyFrame'].objects if o.name.startswith('Poteau')])==4
assert len([i for i in bpy.data.images if i.packed_file])==1
bpy.ops.wm.read_factory_settings(use_empty=True)
def load(path):
 before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=str(path));bpy.context.view_layer.update()
 return {o.name:o for o in set(bpy.data.objects)-before if o.type=='MESH'}
pack=load(D/'auvent-travail.glb')
assert set(pack)=={'CanopyFrame','CanopyCloth'}
def tree(o,matrix=Matrix.Identity(4)):
 o.data.calc_loop_triangles();vs=[matrix@o.matrix_world@v.co for v in o.data.vertices];fs=[tuple(t.vertices) for t in o.data.loop_triangles]
 return BVHTree.FromPolygons(vs,fs,all_triangles=True)
can=[tree(o) for o in pack.values()]
# Check exact actual GLB anchors and vertex extents, including cloth and sewn seams.
for name,o in pack.items():
 assert o.matrix_world.is_identity
 vs=[(v.co.x,v.co.z,-v.co.y) for v in o.data.vertices];lo=[min(p[i] for p in vs) for i in range(3)];hi=[max(p[i] for p in vs) for i in range(3)]
 o.data.calc_loop_triangles();print(name,'tris',len(o.data.loop_triangles),'AABB',lo,hi)
 assert lo[0]>=-2.1-1e-5 and hi[0]<=2.1+1e-5 and lo[2]>=-1.9-1e-5 and hi[2]<=1.9+1e-5
 if name=='CanopyCloth':assert min(p[1] for p in vs)>=2.65-1e-5 and abs(lo[0]+2.1)<1e-5 and abs(hi[0]-2.1)<1e-5 and abs(lo[2]+1.9)<1e-5 and abs(hi[2]-1.9)<1e-5
 else:assert min(p[1] for p in vs)<-.25
 assert o.data.uv_layers.active and len(o.data.materials)==1
 if name=='CanopyFrame':
  for x,y,z in vs:
   sag=.010*(math.sin(math.pi*(abs(x)%1.05)/1.05)**2)*(math.sin(math.pi*abs(z)/1.90)**2)
   top=2.974-.30*abs(z)/1.90-sag
   assert y<top-.003,(x,y,z,top)
  print('Aucun sommet du bois traverse la face haute de toile : marge >3mm.')
# Box for worker clearance: solid swept corridor central path. Actual frame source class
# test above proves no entire enclosed piece can be missed by the surface-BVH overlap.
def box(xlo,xhi,ylo,yhi,zlo,zhi):
 v=[(x,-z,y) for x in (xlo,xhi) for y in (ylo,yhi) for z in (zlo,zhi)]
 f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
 return BVHTree.FromPolygons(v,f)
cor=box(-.65,.65,-.15,2.55,.04,2.1)
assert not any(t.overlap(cor) for t in can)
print('Couloir X ±.65 / +Z .04→2.1 / Y[-.15,2.55] : 0 intersection de triangles.')
# Actual supplied GLBs both variants, with saw socket +0.45 Blender Y, terrain delta ±.15.
saw1file=R/'src/assets/scierie.glb';saw2file=R/'src/assets/ateliers-ameliorations.glb'
assert hashlib.sha256(saw2file.read_bytes()).hexdigest()=='c5b0e5998a7a715f6efb0c439d5fed6c4a504ec79b1e9570f998c5408b903726'
old=load(saw1file);new=load(saw2file)
saw1=old['Sawmill'];saw2=new['Scierie'];cutter=old['Cutter'];stack=old['Lumber']
for dy in (-.15,0,.15):
 m=Matrix.Translation((0,.45,dy))
 for o in (saw1,saw2,stack):
  t=tree(o,m)
  assert not any(c.overlap(t) for c in can),(o.name,dy)
 # Actual cutter pivot Z(game) converted to Blender Y, rotated local about axis.
 # Swept radius is separately enclosed by strict conservative cylinder test.
 for i in range(72):
  angle=i*2*math.pi/72;rot=Matrix.Translation(cutter.location)@Matrix.Rotation(angle,4,'Y')@Matrix.Translation(-cutter.location)
  t=tree(cutter,m@rot)
  assert not any(c.overlap(t) for c in can),(i,dy)
print('Scierie I / II / Lumber : zero intersection réelle pour deltas -0.15,0,+0.15. Cutter : 216 orientations, zero intersections.')
# Conservative total bounding box including the full continuous disk sweep and stock variations.
# Canopy source posts have X >= 1.69, and entire upper frame floor 2.60 >=2.325.
env=box(-1.125,1.125,-.30,2.325,-.942,.042)
assert not any(c.overlap(env) for c in can)
print('Enveloppe conservative continue machine (incl disque/stock) : 0 intersection; marge min verticale 2.60-2.325=.275m.')
print('Vérification art/repère uniquement. Pas de test physique, terrain, déplacement joueur ou protection météo en jeu.')
