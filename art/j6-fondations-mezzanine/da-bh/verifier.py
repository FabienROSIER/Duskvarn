"""Actual editable Blender and reimport verification of J6 B/H/P18 and 8 states.
Run from authored folder with cotes.json produced from exact P0c and sealed D/L.
blender -b -t 1 -P verifier.py -- /path/to/ConstructionJ6_DL.blend /path/to/construction-j6-dl.glb
"""
import bpy,sys,json,struct,hashlib,itertools,math
from collections import Counter,defaultdict
from pathlib import Path
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
D=Path(__file__).parent
args=sys.argv[sys.argv.index('--')+1:]
DL_BLEND,DL_GLB=map(Path,args)
BLEND=D/'ConstructionJ6_BH.blend'
GLB=D/'construction-j6-bh.glb'
if not GLB.exists():GLB=D.parents[2]/'src/assets/construction-j6-bh.glb'
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
assert sha(DL_BLEND)=='71497c5843b630d338b2d6f1db85fc6c23944cbc08800478be453a8909ad2f3a'
assert sha(DL_GLB)=='e4f4502805839baab382da93b676301792ff527c6ed5ef14f2c4112e72d31d67'
P=json.loads((D/'cotes.json').read_text());STATES=P['states'];full=STATES['DLBH']
assert set(STATES)=={'','D','L','DL','LB','DLB','DLH','DLBH'}
B='J6_B_VoleeBasse';H='J6_H_VoleeHaute';DA='J6_D_Dalle';LA='J6_L_Palier'
caps={'deck-front-cap':'J6_D_CapAvant','landing-low-cap':'J6_L_CapBas','landing-high-cap':'J6_L_CapHaut'}
parts={'D':DA,'L':LA,'B':B,'H':H}
def bounds_v(v):return tuple(v[k] for k in ('x0','x1','y0','y1','z0','z1'))
volumes={v['id']:bounds_v(v) for v in STATES['DL']['solids']+full['solids']}
NAMES={B:[v for v in volumes if v.startswith('low:')],H:[v for v in volumes if v.startswith('high:')]}
assert len(NAMES[B])==30 and len(NAMES[H])==33
MODS={}
for fam in ('P18','P28'):
 MODS.update({f'{fam}_Base_006':(f'{fam}:base:6',.06),f'{fam}_Coiffe_004':(f'{fam}:head:4',.04)})
 MODS.update({f'{fam}_Segment_{n:03d}':(f'{fam}:segment:{n}',n/100) for n in (5,10,20,40,80,160)})
for name,(id,h) in MODS.items():
 if name.startswith('P18'):
  volumes[id]=(-.09,.09,0,h,-.09,.09);NAMES[name]=[id]
assert len(NAMES)==10
expected={B:2280,H:2508,'P18_Base_006':24,'P18_Coiffe_004':24,'P18_Segment_005':12,'P18_Segment_010':12,**{f'P18_Segment_{n:03d}':36 for n in (20,40,80,160)}}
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
assert set(q['name'] for q in j['nodes'])==set(NAMES) and len(j['nodes'])==len(j['meshes'])==10
assert len(j['images'])==len(j['materials'])==1 and not j.get('animations')
v=j['bufferViews'][j['images'][0]['bufferView']];image=binary[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
assert hashlib.sha256(image).hexdigest()=='8da1e7fc1e381a16f7974420dce377db40032f6957a214cdbbd0cf47b8003208'
for node in j['nodes']:
 name=node['name'];assert not any(k in node for k in ('translation','rotation','scale','matrix'))
 p=j['meshes'][node['mesh']]['primitives'];assert len(p)==1 and p[0]['material']==0 and set(p[0]['attributes'])=={'POSITION','NORMAL','TEXCOORD_0'}
 assert j['accessors'][p[0]['indices']]['count']//3==expected[name],(name,expected[name],j['accessors'][p[0]['indices']]['count']//3)
 assert node['extras']['planche_commit']=='1d46171466f600aac88e8a6e2ef9e4442cfda959'
 print(name,expected[name],'triangles')
print('GLB',len(raw),'octets; 10 nodes/primitives identité, UV/NORMAL/POSITION, 1 matériau, PNG auteur J2 bit-identique.')
bpy.ops.wm.open_mainfile(filepath=str(BLEND));bpy.context.view_layer.update()
assert len([i for i in bpy.data.images if i.packed_file])==1
source={o.name:o for o in bpy.data.collections['EXPORT J6 — 10 meshes'].objects}
assert set(source)==set(NAMES)
source_tri={k:tri_set(o) for k,o in source.items()}
total=0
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
  if '-rail-' not in vid:assert close(sum(vol(b) for b in pieces),vol(volumes[vid])),(vid,pieces)
  BB.extend(pieces)
 for i,a in enumerate(BB):
  for b in BB[i+1:]:assert not overlap(a,b),(name,a,b)
 total+=len(col.objects)
print(total,'composants source éditables; recouvrement positif nul, AABB et volumes pleins de marche/module exacts.')
def tree(pairs):
 vs=[];fs=[]
 for o,dx,dy,dz in pairs:
  m=Matrix.Translation((dx,-dz,dy));o.data.calc_loop_triangles();off=len(vs)
  vs.extend(m@o.matrix_world@v.co for v in o.data.vertices)
  fs.extend(tuple(off+i for i in t.vertices) for t in o.data.loop_triangles)
 return BVHTree.FromPolygons(vs,fs,all_triangles=True) if vs else None
def beam(t,x,y,z,dx,dy,dz,d):
 if t is None:return None
 return t.ray_cast(Vector((x,-z,y)),Vector((dx,-dz,dy)),d)[0]
def v_ray(t,x,z,y,up=False):
 hit=beam(t,x,y,z,0,1 if up else -1,0,5)
 assert hit is not None,(x,y,z,up)
 return hit.z
def grid(lo,hi,N):return [lo+(hi-lo)*i/(N-1) for i in range(N)]
def validate(objects,label):
 assert set(NAMES)<=set(objects) and len(objects)==23
 tt={k:tree([(o,0,0,0)]) for k,o in objects.items()}
 stats=Counter()
 for name,ids in NAMES.items():
  o=objects[name];assert o.matrix_world.is_identity and o.data.uv_layers.active
  assert eq(bounds(pts(o)),union([volumes[i] for i in ids])),(label,name,bounds(pts(o)))
  o.data.calc_loop_triangles();P=pts(o)
  for triangle in o.data.loop_triangles:
   b=bounds([P[i] for i in triangle.vertices]);assert any(within(b,volumes[id]) for id in ids),(label,name,b);stats['triangles']+=1
  assert tri_set(o)==source_tri[name],(label,name,'triangles changed')
  for vid in ids:
   x0,x1,y0,y1,z0,z1=volumes[vid];t=tt[name]
   if vid.startswith('P18:'):continue
   if '-rail-' in vid:
    for x in grid(x0+.0001,x1-.0001,5):
     for z in grid(z0+.0001,z1-.0001,13):
      assert close(v_ray(t,x,z,y1+.012),y1);stats['rail_top']+=1
   else:
    for x in grid(x0+.001,x1-.001,25):
     for z in grid(z0+.001,z1-.001,11):
      assert close(v_ray(t,x,z,y0-.012,True),y0);stats['underside']+=1
    for x in grid(x0+.101,x1-.101,29):
     for z in grid(z0+.001,z1-.001,17):
      assert close(v_ray(t,x,z,y1+.012),y1);stats['walk']+=1
    for i in range(1,9):
     x=x0+(x1-x0)*i/9
     for z in grid(z0+.001,z1-.001,11):
      assert close(v_ray(t,x,z,y1+.012),y1);stats['plank_seams']+=1
    # Actual centerline clearance above tread and across 1.8m channel.
    for z in grid(z0+.002,z1-.002,11):
     for y in (y1+.015,y1+.3,y1+.65,y1+.955):
      assert beam(t,x0+.1001,y,z,1,0,0,1.7998) is None,(name,vid,x0,y,z);stats['clear']+=1
 # Adjacent bays genuine post contact, and vertical .05 native gap clear in channel.
 for prefix,name,count,c,dir,start,baseY in [('low',B,10,-1.37,-1,-2.22,0),('high',H,11,.65,1,-5.02,1.5)]:
  t=tt[name]
  for i in range(1,count):
   z=start+dir*.32*i;lower=baseY+i*.15
   for x in grid(c-.89,c+.89,25):
    assert beam(t,x,lower+.025,z-dir*.004,0,0,dir,.008) is None,(name,i,x,z)
    stats['native_gap']+=1
   for delta in (-.00001,0,.00001):
    for y in (lower+.16,lower+.30,lower+.60,lower+.83):
     hit=beam(t,c-1.02,y,z+delta,1,0,0,.04);assert hit is not None and close(hit.x,c-1),(name,i,z,y)
     hit=beam(t,c+1.02,y,z+delta,-1,0,0,.04);assert hit is not None and close(hit.x,c+1),(name,i,z,y)
     stats['rail_post_seams']+=2
 # Socket underside of every P18 bearing plane.
 for s in full['stacks']:
  if s['family']!='P18':continue
  t=tt[B if s['owner'].startswith('low:') else H]
  for x in grid(s['x']-.089,s['x']+.089,7):
   for z in grid(s['z']-.089,s['z']+.089,7):
    assert close(v_ray(t,x,z,s['socket']-.012,True),s['socket']);stats['sockets']+=1
 # Real P18 rigid modules and all 64 stacks.
 for name,(_,h) in MODS.items():
  if not name.startswith('P18'):continue
  t=tt[name]
  for x in grid(-.089,.089,7):
   for z in grid(-.089,.089,7):
    assert close(v_ray(t,x,z,h+.012),h) and close(v_ray(t,x,z,-.012,True),0)
    stats['module_faces']+=2
 for n in range(64):
  lengths=[k for i,k in enumerate((160,80,40,20,10,5)) if n&(1<<(5-i))]
  seq=['P18_Base_006']+[f'P18_Segment_{k:03d}' for k in lengths]+['P18_Coiffe_004'];off=0;spec=[];joints=[]
  for name in seq:
   spec.append((objects[name],0,off,0));off+=MODS[name][1]
   if name!='P18_Coiffe_004':joints.append(off)
  length=(10+5*n)/100;assert close(off,length);t=tree(spec)
  for x in (-.089,-.045,0,.045,.089):
   for z in (-.089,-.045,0,.045,.089):
    assert close(v_ray(t,x,z,length+.015),length) and close(v_ray(t,x,z,-.015,True),0);stats['stack_top_bottom']+=2
  for y in joints:
   for dy in (-.00001,0,.00001):
    for cross in (-.08,0,.08):
     for direction in (1,-1):
      p=beam(t,-direction*.13,y+dy,cross,direction,0,0,.06);assert p is not None and close(p.x,-direction*.09)
      p=beam(t,cross,y+dy,-direction*.13,0,0,direction,.06);assert p is not None and close(-p.y,-direction*.09)
      stats['stack_joints']+=2
  stats['stacks']+=1
 # Two true bearing faces and same-level walking path. L.high/H1 portal is
 # checked for actual empty native .05 interval, not fictitious bearing.
 for left,right,z,d,x0,x1,y0,y1 in [(B,LA,-5.42,-1,-2.37,-.37,1.4,1.5),(H,DA,-1.50,1,-.35,1.65,3.05,3.15)]:
  for x in grid(x0+.001,x1-.001,39):
   for y in grid(y0+.001,y1-.001,7):
    a=beam(tt[left],x,y,z+d*.02,0,0,-d,.04);b=beam(tt[right],x,y,z-d*.02,0,0,d,.04)
    assert a is not None and b is not None and close(-a.y,z) and close(-b.y,z),(label,left,right,x,y,a,b)
    stats['seat_faces']+=2
  t=tree([(objects[left],0,0,0),(objects[right],0,0,0)])
  for x in grid(x0+.102,x1-.102,29):
   for dz in (-.01,-.00001,0,.00001,.01):
    assert close(v_ray(t,x,z+dz,y1+.012),y1);stats['seat_walk']+=1
 t=tree([(objects[LA],0,0,0),(objects[H],0,0,0)])
 for x in grid(-.249,1.549,37):
  for y in (1.501,1.525,1.549):
   assert beam(t,x,y,-5.024,0,0,1,.008) is None;stats['L_H_portal_gap']+=1
 # Actual eight states, mount owned meshes only, no broad proxy or ghost.
 vmap={v[0]:k for k,v in MODS.items()}
 for state,p in STATES.items():
  mounted=[(objects[parts[m]],0,0,0) for m in state]
  statecaps={v['id'] for v in p['solids'] if v['id'].endswith('-cap')}
  assert statecaps==set(caps)&{v['id'] for v in p['solids']}
  mounted += [(objects[caps[c]],0,0,0) for c in statecaps]
  for s in p['stacks']:
   for part in s['parts']:
    mounted.append((objects[vmap[part['variant']]],s['x'],part['y0'],s['z']))
  scene=tree(mounted)
  assert len(mounted)==len(state)+len(statecaps)+sum(len(s['parts']) for s in p['stacks'])
  # Every deck/landing/tread, not only a centroid of flight.
  for v in full['solids']:
   vid=v['id']
   if '-rail-' in vid or not ('-slab' in vid or vid.startswith(('low:','high:'))):continue
   m='D' if vid.startswith('deck') else 'L' if vid.startswith('landing') else 'B' if vid.startswith('low:') else 'H'
   x=(v['x0']+v['x1'])/2;z=(v['z0']+v['z1'])/2;y=v['y1']
   hit=beam(scene,x,y+.012,z,0,-1,0,.026)
   if m in state:assert hit is not None and close(hit.z,y),(state,vid)
   else:assert hit is None,(state,vid,hit)
   stats['state_treads_slabs']+=1
  for cap,name in caps.items():
   x0,x1,y0,y1,z0,z1=volumes[cap];x=(x0+x1)/2;y=y1-.04
   for z,dir in [(z0-.04,1),(z1+.04,-1)]:
    hit=beam(scene,x,y,z,0,0,dir,.19)
    if cap in statecaps:assert hit is not None and close(-hit.y,z0 if dir>0 else z1),(label,state,cap)
    else:assert hit is None,(label,state,cap,hit)
    stats['state_caps']+=1
  for s in full['stacks']:
   m='D' if s['owner']=='deck' else 'L' if s['owner'].startswith('landing') else 'B' if s['owner'].startswith('low:') else 'H'
   x,z,h=s['x'],s['z'],s['socket'];half=.09 if s['family']=='P18' else .14
   hit=beam(scene,x-half-.04,h-.025,z,1,0,0,.08)
   if m in state:
    assert hit is not None and close(hit.x,x-half),(label,state,s['id'],hit)
    specs=[(objects[vmap[part['variant']]],x,part['y0'],z) for part in s['parts']]
    bearing=tree(specs)
    assert close(v_ray(bearing,x,z,h+.012),h) and close(v_ray(tt[parts[m]],x,z,h-.012,True),h);stats['bearing_planes']+=2
   else:assert hit is None,(label,state,s['id'],hit)
   stats['state_supports']+=1
  stats['states']+=1
 print(label,'PASS',dict(stats))
with bpy.data.libraries.load(str(DL_BLEND),link=False) as (from_,to_):
 to_.collections=['EXPORT J6 — 13 meshes']
bpy.context.scene.collection.children.link(to_.collections[0]);bpy.context.view_layer.update()
source.update({o.name:o for o in to_.collections[0].objects})
validate(source,'SOURCE BLENDER')
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(GLB));bpy.ops.import_scene.gltf(filepath=str(DL_GLB));bpy.context.view_layer.update()
reimport={o.name:o for o in bpy.context.scene.objects if o.type=='MESH'}
validate(reimport,'REIMPORT GLB')
for f in (BLEND,GLB,DL_BLEND,DL_GLB):print(f.name,sha(f))
print('PASS 64+64 P18 actual stacks, 8+8 full states incl unchanged D/L/P28, actual seat/portal; not movement/structure/game.')
