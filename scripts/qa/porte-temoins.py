# Reproducible extraction of a small set of exact GLB triangle-pair witnesses.
# Run from repo: blender -b -t 1 --factory-startup --python-exit-code 1 --python scripts/qa/porte-temoins.py
import bpy, math, json, hashlib
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import intersect_ray_tri
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
def mesh(file,name=None):
    bpy.ops.import_scene.gltf(filepath=str(ROOT/'src/assets'/file))
    o=bpy.data.objects[name] if name else next(o for o in bpy.context.selected_objects if o.type=='MESH')
    o.data.calc_loop_triangles()
    v=[o.matrix_world@p.co for p in o.data.vertices]
    return [(p.x,p.z,-p.y) for p in v],[tuple(t.vertices) for t in o.data.loop_triangles]
W,WT=mesh('mur.glb'); L,LT=mesh('construction-bois.glb','DoorLeaf')
# Native seed118 worst-case junction at fully open 90 deg. Original mesh coordinates kept.
w=[(x-1.3,y,z) for x,y,z in W]
l=[(-x+.03,y-.06547377077229255,-1.3-(-1.11+z)) for x,y,z in L]
# Derivation for a=3pi/2: local x=-1.11+z, local z=.03-x; world x=local z, world z=-1.3-local x.
pairs=BVHTree.FromPolygons(w,WT,all_triangles=True,epsilon=0).overlap(BVHTree.FromPolygons(l,LT,all_triangles=True,epsilon=0))
def hits(A,B):
    for u,v in zip(A,A[1:]+A[:1]):
        d=v-u
        if d.length<1e-8: continue
        q=intersect_ray_tri(*B,d,u,True)
        if q is not None and .01<(q-u).dot(d)/d.length_squared<.99:
            yield q
rank=[]
for i,j in pairs:
    A=[Vector(w[k]) for k in WT[i]];B=[Vector(l[k]) for k in LT[j]]
    reach=max([math.hypot(q.x,q.z) for q in list(hits(A,B))+list(hits(B,A))]+[0])
    if reach>.7:rank.append((reach,i,j))
rank.sort(reverse=True)
# Diverse witnesses: limit repetition per triangle; include exact original triangles only.
seenw={};seenl={};out=[]
for reach,i,j in rank:
    if seenw.get(i,0)>=2 or seenl.get(j,0)>=2:continue
    seenw[i]=seenw.get(i,0)+1;seenl[j]=seenl.get(j,0)+1
    out.append([[list(W[k]) for k in WT[i]],[list(L[k]) for k in LT[j]]])
    if len(out)==24:break
assert len(out)>=8
h={f:hashlib.sha256((ROOT/'src/assets'/f).read_bytes()).hexdigest() for f in ['mur.glb','construction-bois.glb']}
text='// Generated from original authored triangles: scripts/qa/porte-temoins.py\nexport const doorWitnessAssets='+json.dumps(h,separators=(',',':'))+' as const;\nexport const doorWitnessPairs='+json.dumps(out,separators=(',',':'))+' as const;\n'
(ROOT/'src/porte-temoins.ts').write_text(text)
print('Generated',len(out),'real triangle pairs from',len(rank),'candidates')
