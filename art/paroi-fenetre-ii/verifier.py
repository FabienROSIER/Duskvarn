from pathlib import Path
import bpy,json,struct,hashlib
from mathutils import Vector
from mathutils.bvhtree import BVHTree

D=Path(__file__).resolve().parent
BLEND=D/'MurFenetreII.blend';GLB=D/'MurFenetreII.glb'
EXPECTED_LO=(-1.385,-.220,-.195);EXPECTED_HI=(1.385,2.230,.265)

def blender(p):return Vector((p[0],-p[2],p[1]))
def game(v):return (float(v.x),float(v.z),float(-v.y))
def near(a,b,tol=2e-6):return abs(a-b)<=tol
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()

def clip(poly,index,bound,sign):
    if not poly:return []
    out=[]
    prev=poly[-1];previous=sign*(prev[index]-bound)>=0
    for p in poly:
        inside=sign*(p[index]-bound)>=0
        if previous!=inside:
            t=(bound-prev[index])/(p[index]-prev[index])
            out.append((prev[0]+t*(p[0]-prev[0]),prev[1]+t*(p[1]-prev[1])))
        if inside:out.append(p)
        prev,previous=p,inside
    return out

def area(poly):
    return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(poly,poly[1:]+poly[:1])))*.5

from math import radians,tan
NAMES=['WindowWallII_Frame','WindowWallII_ShutterLeft','WindowWallII_ShutterRight']
def inspect(label,source=False):
    objs=[bpy.data.objects[n] for n in NAMES]
    assert set(o.name for o in bpy.context.scene.objects if o.type=='MESH')==set(NAMES)
    meshes=[]; allpts=[]
    for o in objs:
        assert not o.modifiers
        assert all(near(v,1. if i==j else 0.) for i,row in enumerate(o.matrix_world) for j,v in enumerate(row)),o.matrix_world
        m=o.data;m.calc_loop_triangles()
        pts=[game(v.co) for v in m.vertices];allpts+=pts
        tris=[tuple(t.vertices) for t in m.loop_triangles];meshes.append((pts,tris))
        assert len(m.materials)==1 and len(m.uv_layers)==1
        assert all(0<=q<=1 for loop in m.uv_layers.active.data for q in loop.uv)
        if source:
            assert len(o.vertex_groups)>=(50 if o==objs[0] else 9)
            tex=[n for n in m.materials[0].node_tree.nodes if n.type=='TEX_IMAGE']
            assert len(tex)==1 and tex[0].image.packed_file and tuple(tex[0].image.size)==(768,768)
    aabb=lambda pts: (tuple(min(p[i] for p in pts) for i in range(3)),tuple(max(p[i] for p in pts) for i in range(3)))
    assert all(near(a,b) for pair,target in zip(aabb(allpts),(EXPECTED_LO,EXPECTED_HI)) for a,b in zip(pair,target)),aabb(allpts)
    for ix,(p,t) in enumerate(meshes[1:]):
        lo,hi=aabb(p);assert near(hi[0]-lo[0],.58) and near(lo[1],.85) and near(hi[1],1.77)
        assert near(lo[2],(.1375,.1975)[ix]);assert hi[2]<(.1975,.265)[ix]
        assert near(lo[0],(-1.10,.52)[ix]) and near(hi[0],(-.52,1.10)[ix])
        core_plane=(.155,.215)[ix]
        assert near(lo[2],core_plane-.0175) and any(near(q[2],core_plane+.0175) for q in p)
    left_lo,left_hi=aabb(meshes[1][0]);right_lo,right_hi=aabb(meshes[2][0])
    assert near((left_hi[0]+.55)-(right_lo[0]-.55),.060)
    assert near(-.5-(left_lo[0]+.55),.050) and near((right_hi[0]-.55)-.5,.050)
    assert near(right_lo[2]-(left_lo[2]+.035),.025)
    def bounds_tri(pts,tris,travel=0):
        boxes=[]
        for t in tris:
            lo,hi=aabb([pts[i] for i in t]);boxes.append(((lo[0]+min(0,travel),lo[1],lo[2]),(hi[0]+max(0,travel),hi[1],hi[2])))
        return boxes
    def sep(a,b):return any(a[1][i]<b[0][i]-1e-6 or b[1][i]<a[0][i]-1e-6 for i in range(3))
    # Every actual triangle's swept box is disjoint from each static triangle's box:
    # a continuous conservative proof, stronger than step samples.
    f= bounds_tri(*meshes[0]);l=bounds_tri(*meshes[1],.55);r=bounds_tri(*meshes[2],-.55)
    checks=0
    for aa,bb in [(f,l),(f,r),(l,r)]:
        for i,a in enumerate(aa):
            for j,b in enumerate(bb):
                assert sep(a,b),(label,'continuous sweep',i,j,a,b)
                checks+=1
    def pose(closed):
        points=[];faces=[]
        for i,(p,t) in enumerate(meshes):
            xshift=(0,.55,-.55)[i] if closed else 0
            offset=len(points);points += [(x+xshift,y,z) for x,y,z in p]
            faces += [tuple(offset+k for k in ids) for ids in t]
        return points,faces
    p,t=pose(False)
    aperture=[(0,-.49999,1),(0,.49999,-1),(1,.86001,1),(1,1.75999,-1)]
    for ii,tri in enumerate(t):
        poly=[p[i][:2] for i in tri]
        for ax,b,sign in aperture:poly=clip(poly,ax,b,sign)
        assert not poly or area(poly)<1e-10,(label,'open projection',ii,poly)
    def bvh(closed):
        pts,tr=pose(closed)
        return BVHTree.FromPolygons([blender(p) for p in pts],tr,all_triangles=True)
    openbv=bvh(False);closedbv=bvh(True)
    fpts, ftri=meshes[0]
    framebv=BVHTree.FromPolygons([blender(p) for p in fpts],ftri,all_triangles=True)
    for x,expected,leaf_back in [(-.75,.130,left_lo[2]),(.75,.190,right_lo[2])]:
        point=framebv.ray_cast(blender((x,1.3,.4)),blender((0.,0.,-1.)),1.)[0]
        assert point is not None and near(game(point)[2],expected) and near(leaf_back-expected,.0075),(label,'side receiver',point)

    def hit(tree,a,b):
        aa,bb=blender(a),blender(b);d=bb-aa
        return tree.ray_cast(aa,d.normalized(),d.length)[0]
    clears=blocked=0
    for x in [-.499+i*.998/100 for i in range(101)]+[-.051,-.031,-.030,-.029,-.001,0,.001,.029,.030,.031,.051]:
        for y in [.861+i*.898/18 for i in range(19)]:
            for ang in (0,-15,15,-30,30,-45,45,-54.55,54.55):
                dx=tan(radians(ang))
                a=(x+dx*(-2-.185),y,-2);b=(x+dx*(2-.185),y,2)
                for a1,b1 in ((a,b),(b,a)):
                    assert hit(closedbv,a1,b1) is not None,(label,'closed hole',x,y,ang)
                    blocked+=1
                    if all(abs(x+dx*(z-.185))<.4999 for z in (-.195,.265)):
                        assert hit(openbv,a1,b1) is None,(label,'open blocked',x,y,ang)
                        clears+=1
    for x in (-1.266,1.254):
        point=hit(openbv,(x,-1,.134),(x,.1,.134))
        assert point is not None and near(game(point)[1],-.220),(label,'sole',x)
    print(label,'triangles',[len(t) for p,t in meshes],'AABB',aabb(allpts),'continuous disjoint swept triangle boxes',checks,'clear rays',clears,'closed opaque rays',blocked,flush=True)
    return sum(len(t) for p,t in meshes)
bpy.ops.wm.open_mainfile(filepath=str(BLEND));a=inspect('BLEND source',True)
data=GLB.read_bytes();magic,version,length=struct.unpack_from('<4sII',data);assert magic==b'glTF' and version==2 and length==len(data)
jlen,jtype=struct.unpack_from('<II',data,12);assert jtype==0x4e4f534a
j=json.loads(data[20:20+jlen]);assert len(j['meshes'])==3 and len(j['nodes'])==3 and len(j['materials'])==1
assert set(n['name'] for n in j['nodes'])==set(NAMES)
for n in j['nodes']:
    assert n.get('translation',[0,0,0])==[0,0,0] and n.get('rotation',[0,0,0,1])==[0,0,0,1] and n.get('scale',[1,1,1])==[1,1,1]
count=0
for m in j['meshes']:
    assert len(m['primitives'])==1
    prim=m['primitives'][0];assert all(k in prim['attributes'] for k in ('POSITION','NORMAL','TEXCOORD_0'))
    count+=j['accessors'][prim['indices']]['count']//3
assert count==a
assert j['materials'][0].get('alphaMode','OPAQUE')=='OPAQUE' and 'baseColorTexture' in j['materials'][0]['pbrMetallicRoughness']
assert len(j['images'])==1 and 'bufferView' in j['images'][0]
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(GLB));assert inspect('GLB reimport')==a
print('SHA256 BLEND',digest(BLEND),BLEND.stat().st_size);print('SHA256 GLB',digest(GLB),GLB.stat().st_size)
print('PASS ART ONLY: no runtime/gameplay proof')
