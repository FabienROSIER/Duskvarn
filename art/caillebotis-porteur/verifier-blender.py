"""Vraies données Blender source/réimport; contrôle du .blend éditable et BVH native."""
import bpy,sys,hashlib,struct,math
from pathlib import Path
from mathutils import Vector
from mathutils.bvhtree import BVHTree
args=sys.argv[sys.argv.index('--')+1:];assert len(args)==3
oldblend,oldglb,newglb=map(lambda x:Path(x).resolve(),args)
assert bpy.data.filepath.endswith('CaillebotisPorteur.blend')
ref=bpy.data.objects['REFERENCE_Caillebotis_original'];parts=bpy.data.collections['PORTEUR — 17 composants éditables'];objects=list(parts.objects)
assert len(objects)==17 and ref.hide_render and ref.users_collection[0].hide_viewport
assert all(o.type=='MESH' and tuple(o.location)==(0,0,0) and tuple(o.scale)==(1,1,1) and o.data.uv_layers.active and len(o.data.materials)==1 for o in objects)
materials={o.data.materials[0].name for o in objects};assert len(materials)==1
assert len(bpy.data.images)==1 and bpy.data.images[0].packed_file
with bpy.data.libraries.load(str(oldblend),link=False) as (src,dst):dst.objects=['Caillebotis']
original=dst.objects[0];assert original and original.data
# Original mesh exactly retained in hidden reference; compare vertices/polygons/UV floats.
def byte_mesh(obj):
 m=obj.data;raw=bytearray()
 for v in m.vertices:raw+=struct.pack('<3f',*v.co)
 for p in m.polygons:raw+=struct.pack('<I',len(p.vertices))+b''.join(struct.pack('<I',i) for i in p.vertices)
 for loop in m.uv_layers.active.data:raw+=struct.pack('<2f',*loop.uv)
 return bytes(raw)
assert byte_mesh(original)==byte_mesh(ref)
print('source historique .blend exact dans référence cachée',hashlib.sha256(byte_mesh(ref)).hexdigest())
# The separately appended unlinked source had the same object name as the GLB node.
# Remove only this transient reference after exact bytes compare; saved .blend untouched.
bpy.data.objects.remove(original,do_unlink=True)
print('editable 17 composants',[(o.name,len(o.data.vertices)) for o in objects], 'atlas',bpy.data.images[0].size[:],'packed')
def bvh(objs):
 v=[];f=[]
 for o in objs:
  mat=o.matrix_world;off=len(v);v.extend(mat@u.co for u in o.data.vertices);f.extend(tuple(off+i for i in p.vertices) for p in o.data.polygons)
 return BVHTree.FromPolygons(v,f),v
src0,v0=bvh([ref]);src1,v1=bvh(objects)
# Fresh import of each actual GLB, using the true Blender importer.
for o in bpy.context.selected_objects:o.select_set(False)
bpy.ops.import_scene.gltf(filepath=str(oldglb));a=[o for o in bpy.context.selected_objects if o.type=='MESH' and o.name=='Caillebotis'];assert len(a)==1
for o in bpy.context.selected_objects:o.select_set(False)
bpy.ops.import_scene.gltf(filepath=str(newglb));b=[o for o in bpy.context.selected_objects if o.type=='MESH' and o.name=='CaillebotisPorteur'];assert len(b)==1
bpy.context.view_layer.update();imp0,q0=bvh(a);imp1,q1=bvh(b)
def bounds(v):return tuple(tuple(fn(p[k] for p in v) for k in range(3)) for fn in (min,max))
b0,b1,bb0,bb1=map(bounds,[v0,v1,q0,q1]);assert all(abs(a-b)<2e-6 for a,b in zip(sum(b0,()),sum(b1,()))) and all(abs(a-b)<2e-6 for a,b in zip(sum(b0,()),sum(bb0,()))) and all(abs(a-b)<2e-6 for a,b in zip(sum(b0,()),sum(bb1,())))
print('bounds Blender source/GLB réimport exacts',b0,b1,bb0,bb1)
BANDS=[(-.71535,-.585),(-.52935,-.399),(-.34335,-.213),(-.15735,-.027),(.02865,.159),(.21465,.345),(.40065,.531),(.58665,.717)]
xs=sorted(set([-.76+i*1.52/100 for i in range(101)]+[-.748,.748,-.5,.5]));zs=sorted(set([-.75+i*1.5/120 for i in range(121)]+[v+e for lo,hi in BANDS for v in (lo,hi) for e in (-.001,.001)]));n=0;worst=0
for x in xs:
 for z in zs:
  if abs(abs(x)-.749)<2e-6 or any(abs(z-v)<2e-6 for pair in BANDS for v in pair):continue
  # Blender y=-game z; ray from actual physical top. Lower geometries may differ
  # in gaps below top, which is not an extra standing contact.
  results=[]
  for tree in (src0,src1,imp0,imp1):
   hit,normal,idx,d=tree.ray_cast(Vector((x,-z,.5)),Vector((0,0,-1)),1)
   results.append(None if hit is None or abs(hit.z-.1124)>=2e-6 else hit.z)
  assert all(q is None for q in results) or all(q is not None for q in results),(x,z,results)
  if results[0] is not None:worst=max(worst,max(results)-min(results))
  n+=1
print('Vrais rayons BVH quatre maillages source/réimport',n,'×4 =',n*4,'max top delta',worst)
print('GREEN Blender source/GLB réimport : 17 composants, vraie référence, contact égal')
