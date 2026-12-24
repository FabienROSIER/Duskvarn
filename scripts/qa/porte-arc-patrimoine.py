# Blender 4.3: headless, original GLB triangles, no scene authoring or asset output.
import bpy, math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import intersect_ray_tri
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(ROOT/'src/assets/mur.glb'))
wall=next(o for o in bpy.context.scene.objects if o.type=='MESH')
bpy.ops.import_scene.gltf(filepath=str(ROOT/'src/assets/construction-bois.glb'))
leaf=bpy.data.objects['DoorLeaf']
def extract(obj):
    m=obj.data; m.calc_loop_triangles()
    v=[obj.matrix_world@p.co for p in m.vertices]
    # Blender imported axes are X,-Z,Y; return game X,Y,Z.
    return [(p.x,p.z,-p.y) for p in v], [tuple(t.vertices) for t in m.loop_triangles]
wv,wt=extract(wall); lv,lt=extract(leaf)
# From exact seed 118 art audit: relative world coordinates about actual junction,
# with door ground below wall by measured native .0654737707723 m.
wv=[(x-1.3,y,z) for x,y,z in wv]
W=BVHTree.FromPolygons(wv,wt,all_triangles=True,epsilon=0)
for a in (3*math.pi/2,math.pi/2):
    counts=[]; far=[]
    for deg in range(0,91,5):
        ang=math.radians(deg); c,s=math.cos(ang),math.sin(ang)
        ca,sa=math.cos(a),math.sin(a)
        v=[]
        for x,y,z in lv:
            qx,qz=-1.11+c*x+s*z,.03-s*x+c*z
            v.append((ca*qx-sa*qz,y-.0654737707723,-1.3+sa*qx+ca*qz))
        L=BVHTree.FromPolygons(v,lt,all_triangles=True,epsilon=0)
        pairs=W.overlap(L)
        counts.append(len(pairs))
        # Exact segment/triangle witness, not radius of unrelated vertices.
        # Test both directions; limit infinite rays to actual edge segments.
        def cross(A,B):
            hits=[]
            for u,w in zip(A,A[1:]+A[:1]):
                d=w-u
                if d.length<1e-8: continue
                q=intersect_ray_tri(*B,d,u,True)
                if q is not None and -1e-6<=(q-u).dot(d)/d.length_squared<=1+1e-6:
                    hits.append(q)
            return hits
        reach=0
        for i,j in pairs:
            A=[Vector(wv[k]) for k in wt[i]]; B=[Vector(v[k]) for k in lt[j]]
            for q in cross(A,B)+cross(B,A): reach=max(reach,math.hypot(q.x,q.z))
        far.append(round(reach,6))
    print(f'ANGLE={a:.6f} counts={counts} far={far}')
    if a>math.pi:
        assert far[-1]>1 and any(n>0 for n in counts[1:-1])
    else: assert not any(counts), 'Opposite orientation should remain clear in this particular L fixture'
print('PASS original geometry: remote penetration and alternate L orientation')
