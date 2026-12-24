"""Mesh/UV/embedded GLB and actual triangle rays. No gameplay or browser validation.
Run after fabrication: blender -b -t 2 --python-exit-code 9 -P verifier.py
"""
from pathlib import Path
import bpy,json,struct,hashlib
from mathutils import Vector
from mathutils.bvhtree import BVHTree

D=Path(__file__).resolve().parent
BLEND=D/'MurFenetreI.blend';GLB=D/'MurFenetreI.glb'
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

def inspect(label,source=False):
    obs=[o for o in bpy.context.scene.objects if o.type=='MESH']
    assert len(obs)==1,[o.name for o in obs]
    obj=obs[0];assert obj.name=='WindowWallI',obj.name
    assert len(obj.modifiers)==0
    assert all(near(v,(1. if i==j else 0.)) for i,row in enumerate(obj.matrix_world) for j,v in enumerate(row)),obj.matrix_world
    g=obj.data;g.calc_loop_triangles();tris=len(g.loop_triangles)
    assert 0<tris<=1654,tris
    assert len(g.materials)==1 and len(g.uv_layers)==1
    assert all(0<=q<=1 for loop in g.uv_layers.active.data for q in loop.uv)
    if source:
        assert len(obj.vertex_groups)>=30
        assert 'Atlas' in g.uv_layers
        tex=[node for node in g.materials[0].node_tree.nodes if node.type=='TEX_IMAGE']
        assert len(tex)==1 and tex[0].image.packed_file and tuple(tex[0].image.size)==(768,768)
    coords=[game(v.co) for v in g.vertices];lo=tuple(min(q[i] for q in coords) for i in range(3));hi=tuple(max(q[i] for q in coords) for i in range(3))
    assert all(near(a,b) for a,b in zip(lo,EXPECTED_LO)),lo
    assert all(near(a,b) for a,b in zip(hi,EXPECTED_HI)),hi
    # Stronger than a finite set of normal rays: every actual triangle is clipped in projection
    # against the open rectangle (minus a 10 micrometre edge tolerance). Every positive-area
    # projected triangle inside the aperture is a hard failure, even an invisible alpha sheet.
    aperture=[(0,-.49999,1),(0,.49999,-1),(1,.86001,1),(1,1.75999,-1)]
    for triangle in g.loop_triangles:
        poly=[coords[i][:2] for i in triangle.vertices]
        for ax,b,sign in aperture:poly=clip(poly,ax,b,sign)
        assert not poly or area(poly)<1e-10, (label,triangle.index,poly)
    bvh=BVHTree.FromObject(obj,bpy.context.evaluated_depsgraph_get())
    def hit(a,b):
        aa,bb=blender(a),blender(b);d=bb-aa
        return bvh.ray_cast(aa,d.normalized(),d.length)
    clear,solid=0,0
    # Both sides, every inboard grid point including 1 cm from nominal frame.
    for x in (-.49,-.40,-.25,0,.25,.40,.49):
        for y in (.87,1.0,1.15,1.30,1.45,1.60,1.75):
            for z0,z1 in [(-2.,2.),(2.,-2.)]:
                assert hit((x,y,z0),(x,y,z1))[0] is None,(label,'aperture',x,y,z0);clear+=1
    # Four diagonal view families clipping through the full depth, not just 2D front face.
    for c in (-.25,0,.25):
        for h in (1.05,1.30,1.55):
            for dx,dy in [(-.35,-.24),(-.35,.24),(.35,-.24),(.35,.24)]:
                for z0,z1 in [(-2.,2.),(2.,-2.)]:
                    a=(c+dx*(z0-.035),h+dy*(z0-.035),z0);b=(c+dx*(z1-.035),h+dy*(z1-.035),z1)
                    assert hit(a,b)[0] is None,(label,'oblique aperture',c,h,dx,dy,z0);clear+=1
    # The window is not a door: continuous lower wall, jambs, lintel and wings remain solid.
    tests=[(x,y) for x in (-1.20,-.94,-.63,-.35,0,.35,.63,.94,1.20) for y in (.20,.35,.65)]
    tests += [(-.57,1.30),(.57,1.30),(-.90,1.30),(.90,1.30),(0,.80),(0,1.82),(-1.25,1.80),(1.25,1.80)]
    for x,y in tests:
        for z0,z1 in [(-2.,2.),(2.,-2.)]:
            assert hit((x,y,z0),(x,y,z1))[0] is not None,(label,'solid',x,y,z0);solid+=1
    feet=[]
    for x in (-1.266,1.254):
        p=hit((x,-1,.134),(x,.10,.134))[0]
        assert p is not None and near(game(p)[1],-.220),(label,'support',x,p)
        feet.append(game(p))
    print(label,'triangles',tris,'AABB',lo,hi,'clear rays',clear,'solid rays',solid,'feet',feet)
    print(label,'zero projected triangle area across the free aperture; source groups' if source else label+' zero projected triangle area across the free aperture',len(obj.vertex_groups) if source else '')
    return tris

bpy.ops.wm.open_mainfile(filepath=str(BLEND));a=inspect('BLEND source',source=True)
data=GLB.read_bytes();magic,version,length=struct.unpack_from('<4sII',data)
assert magic==b'glTF' and version==2 and length==len(data)
jlen,jtype=struct.unpack_from('<II',data,12);assert jtype==0x4e4f534a
j=json.loads(data[20:20+jlen])
assert len(j['meshes'])==1 and len(j['meshes'][0]['primitives'])==1 and len(j['materials'])==1
prim=j['meshes'][0]['primitives'][0];assert all(k in prim['attributes'] for k in ('POSITION','NORMAL','TEXCOORD_0'))
assert j['accessors'][prim['indices']]['count']==3*a
assert j['materials'][0].get('alphaMode','OPAQUE')=='OPAQUE'
assert 'baseColorTexture' in j['materials'][0]['pbrMetallicRoughness']
assert len(j['images'])==1 and 'bufferView' in j['images'][0]
assert len(j['nodes'])==1 and j['nodes'][0]['name']=='WindowWallI'
node=j['nodes'][0]
assert all(near(x,y) for x,y in zip(node.get('translation',[0,0,0]),[0,0,0]))
assert all(near(x,y) for x,y in zip(node.get('scale',[1,1,1]),[1,1,1]))
assert all(near(x,y) for x,y in zip(node.get('rotation',[0,0,0,1]),[0,0,0,1]))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(GLB))
assert inspect('GLB reimport')==a
print('SHA256 BLEND',digest(BLEND),'bytes',BLEND.stat().st_size)
print('SHA256 GLB',digest(GLB),'bytes',GLB.stat().st_size)
print('SHA256 atlas existing Mur',digest(D.parent/'mur'/'textures'/'mur-web.jpg'))
print('PASS: ART CONTRACT ONLY – no runtime, player, combat, shelter or mission proof')
