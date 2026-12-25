# Run from repository root with Blender 4.3.2, no save.
import bpy,json,hashlib,collections,struct,os
def triangles(obj):
 m=obj.data;m.calc_loop_triangles();uv=m.uv_layers.active.data
 out=collections.defaultdict(list)
 for t in m.loop_triangles:
  vals=sorted((tuple(round(float(v),5) for v in m.vertices[m.loops[l].vertex_index].co),tuple(float(v) for v in uv[l].uv)) for l in t.loops)
  out[tuple(v[0] for v in vals)].append(tuple(k for v in vals for k in v[1]))
 return out
src=bpy.data.objects['reeds'];source=triangles(src);packed=bpy.data.images['ressources-web.jpg'].packed_file
raw=open('src/assets/ressources-rivage.glb','rb').read();n=struct.unpack_from('<I',raw,12)[0];j=json.loads(raw[20:20+n]);b=raw[28+n:];v=j['bufferViews'][j['images'][0]['bufferView']];off=v.get('byteOffset',0);jpg=b[off:off+v['byteLength']]
atlas={'source_sha':hashlib.sha256(bytes(packed.data)).hexdigest(),'glb_sha':hashlib.sha256(jpg).hexdigest(),'byte_equal':bytes(packed.data)==jpg}
old=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=os.path.abspath('src/assets/ressources-rivage.glb'));imp=next(o for o in bpy.data.objects if o not in old and o.name.startswith('reeds'));target=triangles(imp)
assert source.keys()==target.keys()
errors=[]
for k,vs in source.items():
 remaining=list(target[k]);assert len(vs)==len(remaining)
 for v in vs:
  ranked=[max(abs(a-b) for a,b in zip(v,f)) for f in remaining]
  i=min(range(len(ranked)),key=lambda i:ranked[i]);errors.append(ranked[i]);remaining.pop(i)
print("ATLAS",json.dumps(atlas))
print("COMPARE",json.dumps({'source_triangles':sum(map(len,source.values())),'import_triangles':sum(map(len,target.values())),'position_triangles_equal_5dp':True,'uv_max_abs':max(errors),'uv_equal_within_1e-6':max(errors)<1e-6,'transforms':[list(imp.location),list(imp.rotation_euler),list(imp.scale)]}))
assert sum(map(len,source.values()))==476
assert max(errors)<1e-6
assert atlas['byte_equal']
