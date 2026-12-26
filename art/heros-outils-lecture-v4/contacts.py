import gzip,json,sys,collections
from mathutils.bvhtree import BVHTree
from pathlib import Path
p=Path(sys.argv[sys.argv.index('--')+1]);v=json.load(gzip.open(p,'rt'));rows=[]
def tree(xyz,idx):return BVHTree.FromPolygons([tuple(xyz[i:i+3]) for i in range(0,len(xyz),3)],[tuple(idx[i:i+3]) for i in range(0,len(idx),3)],all_triangles=True)
for f in v['frames']:
 bs=[tree(x,m['indices']) for x,m in zip(f['bs'],v['meta'])]
 for n in ['Veste','Pic','Hache2']:
  if n not in f:continue
  pair=[]
  for i,t in enumerate(f[n]):
   a=tree(t['xyz'],t['idx']);body=sum(len(a.overlap(b)) for b in bs)
   cloth=len(a.overlap(tree(f['Veste'][i]['xyz'],f['Veste'][i]['idx']))) if n!='Veste' else 0
   pair.append((body,cloth))
  rows.append({'gear':n,'kind':f['kind'],'frame':f['i'],'reduced':f['reduced'],'C':pair[0],'V4':pair[1]})
for n in ['Veste','Pic','Hache2']:
 r=[x for x in rows if x['gear']==n];w=[x for x in r if any(b>a for a,b in zip(x['C'],x['V4']))];fresh=[x for x in r if any(a==0 and b>0 for a,b in zip(x['C'],x['V4']))]
 print(n,'frames',len(r),'sum old',tuple(map(sum,zip(*(x['C'] for x in r)))),'sum new',tuple(map(sum,zip(*(x['V4'] for x in r)))),'worsened',len(w),'new-frame',len(fresh),'examples',w[:5])
 # A new frame of contact is forbidden; total pair count must not rise.
 assert not fresh and not w
 assert all(sum(x['V4'][i] for x in r)<=sum(x['C'][i] for x in r) for i in [0,1])
Path(sys.argv[-1]).write_text(json.dumps(rows,indent=1))
