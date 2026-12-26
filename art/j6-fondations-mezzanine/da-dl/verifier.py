"""J6 D/L author pack: actual source/reimport triangle proof, no game claim.
Uses extracted cotes from exact fd77ae8 native plan in prospective branch.
blender -b -t 1 -P verifier.py -- /path/to/verification-cotes.log
"""
import bpy,sys,json,struct,hashlib,itertools,math
from collections import Counter,defaultdict
from pathlib import Path
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
D=Path(__file__).parent
LOG=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else D/'verification-cotes.log'
assert hashlib.sha256(LOG.read_bytes()).hexdigest()=='4204bb1bd35eee2ebb581fdb90d88fd699bdc2db639ee4498611541286cf5b42'
GLB=D/'construction-j6-dl.glb'
if not GLB.exists():GLB=D.parents[2]/'src/assets/construction-j6-dl.glb'
BLEND=D/'ConstructionJ6_DL.blend'
volumes={};stacks={};states={}
for line in LOG.read_text().splitlines():
 if line.startswith('{'):
  r=json.loads(line)
  if 'x0' in r:volumes[r['id']]=(r['x0'],r['x1'],r['y0'],r['y1'],r['z0'],r['z1'])
  elif 'family' in r:stacks[r['id']]=r
 elif ' : ' in line and not line.startswith(('Catalogue','PASS')):
  state,cap=line.split(' : ',1)
  if cap!='refus':states[state]=[] if cap=='aucun cap' else cap.split(',')
assert len(volumes)==19 and len(stacks)==8 and len(states)==8,(len(volumes),len(stacks),len(states))
CAPS={'J6_D_CapAvant':'deck-front-cap','J6_L_CapBas':'landing-low-cap','J6_L_CapHaut':'landing-high-cap'}
NAMES={'J6_D_Dalle':[k for k in volumes if k.startswith('deck-') and not k.endswith('-cap')],
 'J6_L_Palier':[k for k in volumes if k.startswith('landing') and not k.endswith('-cap')]}
NAMES.update({k:[v] for k,v in CAPS.items()})
MODS={'P28_Base_006':('P28:base:6',.06),'P28_Coiffe_004':('P28:head:4',.04)}
MODS.update({f'P28_Segment_{n:03d}':(f'P28:segment:{n}',n/100) for n in (5,10,20,40,80,160)})
for name,(id,h) in MODS.items():volumes[id]=(-.14,.14,0,h,-.14,.14);NAMES[name]=[id]
assert len(NAMES)==13
limit={k:1100 if k=='J6_D_Dalle' else 1400 if k=='J6_L_Palier' else 100 if k in CAPS else 96 if k in {'P28_Base_006','P28_Coiffe_004'} else 64 for k in NAMES}
expected={'J6_D_Dalle':996,'J6_L_Palier':1068,**{k:96 for k in CAPS},'P28_Base_006':24,'P28_Coiffe_004':24,'P28_Segment_005':12,'P28_Segment_010':12,**{f'P28_Segment_{n:03d}':36 for n in (20,40,80,160)}}
eps=2e-6
def close(a,b):return abs(a-b)<eps
def eq(a,b):return all(close(x,y) for x,y in zip(a,b))
def g(p):return (p.x,p.z,-p.y)
def pts(o):return [g(o.matrix_world@v.co) for v in o.data.vertices]
def bounds(p):return tuple(q for i in range(3) for q in (min(v[i] for v in p),max(v[i] for v in p)))
def within(a,b):return all(a[i]>=b[i]-eps and a[i+1]<=b[i+1]+eps for i in (0,2,4))
def union(B):return tuple(q for i in (0,2,4) for q in (min(b[i] for b in B),max(b[i+1] for b in B)))
def overlap(a,b):return all(min(a[i+1],b[i+1])-max(a[i],b[i])>eps for i in (0,2,4))
def vol(b):return math.prod(b[i+1]-b[i] for i in (0,2,4))
def tri_set(o):
 o.data.calc_loop_triangles();points=pts(o)
 return Counter(tuple(sorted(tuple(round(v,6) for v in points[i]) for i in t.vertices)) for t in o.data.loop_triangles)
raw=GLB.read_bytes();n=struct.unpack_from('<I',raw,12)[0];j=json.loads(raw[20:20+n]);binary=raw[28+n:]
assert set(q['name'] for q in j['nodes'])==set(NAMES) and len(j['nodes'])==len(j['meshes'])==13
assert len(j['images'])==len(j['materials'])==1 and not j.get('animations')
v=j['bufferViews'][j['images'][0]['bufferView']];image=binary[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
assert hashlib.sha256(image).hexdigest()=='8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208'
for node in j['nodes']:
 name=node['name'];assert not any(k in node for k in ('translation','rotation','scale','matrix'))
 p=j['meshes'][node['mesh']]['primitives'];assert len(p)==1 and p[0]['material']==0 and set(p[0]['attributes'])=={'POSITION','NORMAL','TEXCOORD_0'}
 assert j['accessors'][p[0]['indices']]['count']//3==expected[name]
 assert node['extras']['planche_commit']=='66c5e7ec66f651297d955821c91030cafc5fc592'
 print(name,expected[name],'<=',limit[name],'triangles')
print('GLB:',len(raw),'octets; source/atlas/noms exacts, 13 nodes/13 primitives identité, UV/NORMAL/POSITION, 1 matériau et PNG auteur J2 bit-identique.')
bpy.ops.wm.open_mainfile(filepath=str(BLEND));bpy.context.view_layer.update()
assert len([i for i in bpy.data.images if i.packed_file])==1
source={o.name:o for o in bpy.data.collections['EXPORT J6 — 13 meshes'].objects}
assert set(source)==set(NAMES)
source_tri={k:tri_set(o) for k,o in source.items()}
component_total=0
for name,ids in NAMES.items():
 col=bpy.data.collections['Sources editables — '+name]
 assert len(col.objects)>0 and eq(bounds(pts(source[name])),union([volumes[i] for i in ids])) and source[name].matrix_world.is_identity
 grouped=defaultdict(list)
 for o in col.objects:
  assert o['asset']==name and o['volume_id'] in ids and o.type=='MESH' and o.data.uv_layers.active
  vid=o['volume_id'];b=bounds(pts(o));assert within(b,volumes[vid]),(name,vid,b,volumes[vid]);grouped[vid].append(b)
 assert set(grouped)==set(ids)
 BB=[]
 for vid,pieces in grouped.items():
  assert eq(union(pieces),volumes[vid]),(vid,union(pieces),volumes[vid])
  if vid.endswith('-slab') or vid.startswith('P28:'):
   assert close(sum(vol(b) for b in pieces),vol(volumes[vid])),(vid,pieces)
  BB.extend(pieces)
 for i,a in enumerate(BB):
  for b in BB[i+1:]:assert not overlap(a,b),(name,a,b)
 assert len(source_tri[name])<=expected[name] and sum(source_tri[name].values())==expected[name]
 component_total+=len(col.objects)
print(component_total,'composants source éditables, UV, faces portantes pleines, zéro chevauchement positif, AABB par volume P0c exactes.')
# Actual triangle ray helper for author export and imported GLB.
def tree(pairs):
 vs=[];fs=[]
 for o,dx,dy,dz in pairs:
  m=Matrix.Translation((dx,-dz,dy));o.data.calc_loop_triangles();off=len(vs)
  vs.extend(m@o.matrix_world@v.co for v in o.data.vertices)
  fs.extend(tuple(off+i for i in t.vertices) for t in o.data.loop_triangles)
 return BVHTree.FromPolygons(vs,fs,all_triangles=True)
def beam(t,x,y,z,dx,dy,dz,d):
 if t is None:return None
 return t.ray_cast(Vector((x,-z,y)),Vector((dx,-dz,dy)),d)[0]
def v_ray(t,x,z,y,up=False):
 hit=beam(t,x,y,z,0,1 if up else -1,0,5)
 assert hit is not None,(x,y,z,up)
 return hit.z
def grid(lo,hi,N):return [lo+(hi-lo)*i/(N-1) for i in range(N)]
def validate(objects,label):
 assert set(objects)==set(NAMES)
 tt={k:tree([(o,0,0,0)]) for k,o in objects.items()}
 stats=Counter()
 for name,ids in NAMES.items():
  o=objects[name];assert o.matrix_world.is_identity and o.data.uv_layers.active
  assert eq(bounds(pts(o)),union([volumes[i] for i in ids])),(label,name,bounds(pts(o)))
  # Every actual triangle fits at least one analytic owned volume (not overall bounding box).
  o.data.calc_loop_triangles();P=pts(o)
  for triangle in o.data.loop_triangles:
   b=bounds([P[i] for i in triangle.vertices]);assert any(within(b,volumes[id]) for id in ids),(label,name,b);stats['triangles']+=1
  assert tri_set(o)==source_tri[name],(label,name,'triangles changed during export')
  for vid in ids:
   x0,x1,y0,y1,z0,z1=volumes[vid]
   if vid.endswith('-slab'):
    # Actual full underside of each timber face across slab, not only supports.
    for x in grid(x0+.001,x1-.001,39):
     for z in grid(z0+.001,z1-.001,35):
      assert close(v_ray(tt[name],x,z,y0-.02,True),y0),(label,name,x,z)
      stats['underside']+=1
    # Actual upper walking faces inside rail strip. Include all internal plank seams.
    for x in grid(x0+.101,x1-.101,49):
     for z in grid(z0+.101,z1-.101,45):
      assert close(v_ray(tt[name],x,z,y1+.015),y1);stats['walk']+=1
    for i in range(1,(16 if name=='J6_D_Dalle' else 10)):
     x=x0+(x1-x0)*i/(16 if name=='J6_D_Dalle' else 10)
     for z in grid(z0+.101,z1-.101,17):
      assert close(v_ray(tt[name],x,z,y1+.015),y1);stats['plank_seams']+=1
   elif not vid.startswith('P28:'):
    # Exact continuous upper rail faces: narrow strip or short return included.
    for x in grid(x0+.0001,x1-.0001,5 if x1-x0<.15 else 41):
     for z in grid(z0+.0001,z1-.0001,5 if z1-z0<.15 else 41):
      assert close(v_ray(tt[name],x,z,y1+.015),y1),(label,vid,x,z)
      stats['rails']+=1
 if True:
  # Internal L seam both originally closed slabs, no rail across transverse path.
  L=tt['J6_L_Palier']
  for z in grid(-7.69,-5.55,71):
   for dx in (-.025,-.001,-.00001,0,.00001,.001,.025):
    assert close(v_ray(L,-.36+dx,z,1.52),1.5);stats['L_seam']+=1
   for y in (1.515,1.8,2.0,2.4):
    assert beam(L,-.42,y,z,1,0,0,.12) is None
    stats['L_clear']+=1
  for sid,stack in stacks.items():
   t=tt['J6_D_Dalle' if sid.startswith('deck') else 'J6_L_Palier']
   for x in grid(stack['x']-.139,stack['x']+.139,7):
    for z in grid(stack['z']-.139,stack['z']+.139,7):
     assert close(v_ray(t,x,z,stack['socket']-.02,True),stack['socket']);stats['sockets']+=1
  # All rigid modules have genuine full contact faces.
  for name,(_,h) in MODS.items():
   t=tt[name]
   for x in grid(-.139,.139,7):
    for z in grid(-.139,.139,7):
     assert close(v_ray(t,x,z,h+.012),h) and close(v_ray(t,x,z,-.012,True),0)
     stats['module_faces']+=2
  # Build 64 actual triangle assemblies, not arithmetic-only proof.
  base='P28_Base_006';head='P28_Coiffe_004'
  for n in range(64):
   lengths=[k for i,k in enumerate((160,80,40,20,10,5)) if n&(1<<(5-i))]
   seq=[base]+[f'P28_Segment_{k:03d}' for k in lengths]+[head];offset=0.0;spec=[];joints=[]
   for name in seq:
    spec.append((objects[name],0,offset,0));offset+=MODS[name][1]
    if name!=head:joints.append(offset)
   length=(10+5*n)/100;assert close(offset,length)
   t=tree(spec)
   for x in (-.139,-.07,0,.07,.139):
    for z in (-.139,-.07,0,.07,.139):
     assert close(v_ray(t,x,z,length+.015),length) and close(v_ray(t,x,z,-.015,True),0);stats['stack_top_bottom']+=2
   for y in joints:
    for dy in (-.00001,0,.00001):
     for cross in (-.13,0,.13):
      for direction in (1,-1):
       p=beam(t,-direction*.2,y+dy,cross,direction,0,0,.12)
       assert p is not None and close(p.x,-direction*.14),(label,n,y+dy,cross,direction)
       p=beam(t,cross,y+dy,-direction*.2,0,0,direction,.12)
       assert p is not None and close(-p.y,-direction*.14),(label,n,y+dy,cross,direction,'Z')
       stats['stack_joints']+=2
   stats['stacks']+=1
  # Exact D/L projection of all 8 legal P0c states. No imported B/H geometry.
  cap_to_asset={v:k for k,v in CAPS.items()};variant_to_asset={v[0]:k for k,v in MODS.items()}
  for state,caps in states.items():
   mounted=[]
   for m,name in [('D','J6_D_Dalle'),('L','J6_L_Palier')]:
    if m in state:mounted.append((objects[name],0,0,0))
   for cap in caps:mounted.append((objects[cap_to_asset[cap]],0,0,0))
   for sid,f in stacks.items():
    owner='D' if sid.startswith('deck') else 'L'
    if owner not in state:continue
    y=f['tip']
    for vid in f['parts']:
     name=variant_to_asset[vid];mounted.append((objects[name],f['x'],y,f['z']));y+=MODS[name][1]
    assert close(y,f['socket'])
   scene=tree(mounted) if mounted else None
   # A member not present has no slab/foundation/cap. A member present retains its floor.
   for m,x,z,y in [('D',0,0,3.15),('L',-1.37,-6.62,1.5)]:
    hit=beam(scene,x,y+.025,z,0,-1,0,.05)
    if m in state:assert hit is not None and close(hit.z,y)
    else:assert hit is None
    stats['state_slabs']+=1
   for cap,asset in cap_to_asset.items():
    x0,x1,y0,y1,z0,z1=volumes[cap];x=(x0+x1)/2;y=y1-.04
    # Cross actual cap thickness from inside or outside. Top rail makes cap visibly closed.
    for z,dir in [(z0-.05,1),(z1+.05,-1)]:
     hit=beam(scene,x,y,z,0,0,dir,.20)
     if cap in caps:assert hit is not None and close(-hit.y,z0 if dir>0 else z1),(label,state,cap)
     else:assert hit is None,(label,state,cap,hit)
     stats['state_caps']+=1
   for sid,f in stacks.items():
    m='D' if sid.startswith('deck') else 'L';x,z,h=f['x'],f['z'],f['socket']
    # Horizontal probe confirms actual coiffe in mounted subset. Internal
    # watertight contact faces of its two author components are not the socket.
    hit=beam(scene,x-.18,h-.025,z,1,0,0,.08)
    if m in state:
     assert hit is not None and close(hit.x,x-.14),(label,state,sid,hit)
     # Independent real stack and slab triangles confirm the exact bearing plane
     # from opposite sides, not an internal join ray in the complete scene.
     specs=[];y=f['tip']
     for vid in f['parts']:
      name=variant_to_asset[vid];specs.append((objects[name],x,y,z));y+=MODS[name][1]
     bearing=tree(specs);slab=tt['J6_D_Dalle' if m=='D' else 'J6_L_Palier']
     assert close(v_ray(bearing,x,z,h+.02),h) and close(v_ray(slab,x,z,h-.02,True),h)
     stats['bearing_planes']+=2
    else:assert hit is None
    stats['state_supports']+=1
   stats['states']+=1
 print(label,'PASS',dict(stats))
validate(source,'SOURCE BLENDER')
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(GLB));bpy.context.view_layer.update()
reimport={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
validate(reimport,'REIMPORT GLB')
for f in (BLEND,GLB):print(f.name,hashlib.sha256(f.read_bytes()).hexdigest())
print('PASS complet art D/L P28, deux vrais jeux de maillages, 64+64 piles et 8+8 projections d’états ; aucun test de jeu/terrain/placement/runtime.')
