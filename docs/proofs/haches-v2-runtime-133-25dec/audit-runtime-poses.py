"""Actual V2 Blender heads against actual integrated .133 runtime pose samples; no post-update bone intervention."""
import bpy,gzip,json,sys,math,statistics
from pathlib import Path
from mathutils import Matrix,Vector
from mathutils.bvhtree import BVHTree
args=sys.argv[sys.argv.index('--')+1:];candidate=Path(args[0]);samples=Path(args[1]);output=Path(args[2])

def heads(path):
 bpy.ops.wm.open_mainfile(filepath=str(path));out={}
 for level in (1,2):
  x=next(o for o in bpy.data.collections['Sources editables - Hache%d'%level].objects if 'silex' in o.name.lower())
  x.data.calc_loop_triangles();V=[Vector((v.co.x,v.co.z,-v.co.y)) for v in x.data.vertices];F=[tuple(t.vertices) for t in x.data.loop_triangles]
  out[level]=(V,F)
 return out
newheads=heads(candidate)

def poly(xyz,indices):return BVHTree.FromPolygons([tuple(xyz[i:i+3]) for i in range(0,len(xyz),3)],[tuple(indices[i:i+3]) for i in range(0,len(indices),3)],all_triangles=True)
px=390/(20.7*.84);sub=2;step=1/(px*sub)
def area(V,tree,occluders,az):
 pitch=.785;normal=Vector((math.sin(az)*math.cos(pitch),math.sin(pitch),math.cos(az)*math.cos(pitch)));right=Vector((math.cos(az),0,-math.sin(az)));up=normal.cross(right)
 us=[v.dot(right) for v in V];vs=[v.dot(up) for v in V];total=vis=0
 for i in range(math.floor(min(us)/step),math.ceil(max(us)/step)+1):
  for j in range(math.floor(min(vs)/step),math.ceil(max(vs)/step)+1):
   p=right*((i+.5)*step)+up*((j+.5)*step)+normal*8;hit=tree.ray_cast(p,-normal,20)
   if hit[3] is None:continue
   total+=1;front=False
   for body in occluders:
    b=body.ray_cast(p,-normal,20)
    if b[3] is not None and b[3]<=hit[3]+1e-5:front=True;break
   if not front:vis+=1
 return round(total/sub**2,4),round(vis/sub**2,4)

def key(f):return (f['tier'],f['cape'],f['reduced'],f['phase'])
records=[];summary={};n=0
with gzip.open(samples,'rt') as g:
 for line in g:
  f=json.loads(line)
  if f['kind']=='meta':meta=f['meta'];assert 'actual makeBlenderHero runtime B' in f['scope'];continue
  if f['kind']=='summary':summary=f;continue
  n+=1;body=[poly(x,m['indices']) for m,x in zip(meta,f['body'])];cape=poly(f['cloak']['verts'],f['cloak']['indices']) if f['cloak'] else None;occ=body+([cape] if cape else [])
  mat=Matrix([f['grip'][i::4] for i in range(4)]);v,faces=newheads[f['tier']];V=[mat@p for p in v];tool=BVHTree.FromPolygons(V,faces,all_triangles=True)
  hitsBody=sum(len(tool.overlap(b)) for b in body);hitsCape=len(tool.overlap(cape)) if cape else 0
  nearest=min((b.find_nearest(p)[3] for b in occ for p in V if b.find_nearest(p)[3] is not None),default=None)
  rec={k:f[k] for k in ('tier','cape','reduced','phase','gripError','handError','carrierTranslation')};rec.update(bodyContacts=hitsBody,capeContacts=hitsCape,vertexDistance=nearest)
  if f['phase']=='idle':rec['proj']=[area(V,tool,occ,k*math.pi/4) for k in range(8)]
  records.append(rec)
assert n==876 and summary['frames']==n and summary['maxGrip']<1e-8 and summary['maxHand']<1e-8 and summary['maxCarrier']==0
hits=[r for r in records if r['bodyContacts'] or r['capeContacts']];idle=[r for r in records if r['phase']=='idle'];projected=[v for r in idle for _,v in r['proj']]
print('actual runtime frames',n,'body frames intersecting',sum(r['bodyContacts']>0 for r in records),'cape frames intersecting',sum(r['capeContacts']>0 for r in records),'vertexDistanceMin',min(r['vertexDistance'] for r in records),'idle mean',round(statistics.mean(projected),3),'p<=2',sum(v<=2 for v in projected),'faceMean',statistics.mean(r['proj'][0][1] for r in idle),'estMean',statistics.mean(r['proj'][6][1] for r in idle),'max grip/hand',summary['maxGrip'],summary['maxHand']);print('collision cases',hits[:20]);output.write_text(json.dumps({'frames':n,'summary':summary,'records':records},indent=1));assert not hits,'actual runtime collision detected';print('Actual V2 runtime, no candidate quaternion modification. PASS sampled head/skin/cape, no exhaustive collision or native camera perception claim.')
