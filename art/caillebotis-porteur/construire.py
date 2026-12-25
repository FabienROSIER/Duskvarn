"""Fabrication Blender offline, après validation distante de planche-prospective.svg.
Usage: blender -b -t 1 --python construire.py -- Ateliers.blend exporter.py dossier_sortie
Aucun maillage n'est construit par le moteur de jeu. Source historique intacte.
"""
import bpy,math,sys,random
from pathlib import Path
from mathutils import Vector,Euler
args=sys.argv[sys.argv.index('--')+1:]
assert len(args)==3,'Ateliers.blend exporter.py dossier_sortie'
SOURCE,HELPER,D=map(lambda x:Path(x).resolve(),args)
PLAN='516ee9911d9dd1fda7fc390d529aa6d855d14ff8'
PLAN_SHA='a5895395e24769885b9662dadb4a70b09d81032a6d1d340210e147f145ef9d1d'
bpy.ops.wm.open_mainfile(filepath=str(SOURCE))
ref=bpy.data.objects['Caillebotis'];m=ref.data;mat=m.materials[0]
assert len(m.vertices)==256 and len(m.polygons)==180 and [g.name for g in ref.vertex_groups]==['Lattes','Traverses','Appuis pierre']
assert tuple(ref.location)==(0,0,0) and tuple(ref.rotation_euler)==(0,0,0) and tuple(ref.scale)==(1,1,1)
source_uv=m.uv_layers.active;assert source_uv
assert len(bpy.data.images)==1 and bpy.data.images[0].packed_file
# Keep the real historical mesh as hidden reference in the new editable .blend.
for o in bpy.data.objects[:]:
 if o is not ref:bpy.data.objects.remove(o,do_unlink=True)
scene=bpy.context.scene
oldcoll=bpy.data.collections.new('REFERENCE — Caillebotis historique exact (masqué)');scene.collection.children.link(oldcoll)
for c in list(ref.users_collection):c.objects.unlink(ref)
oldcoll.objects.link(ref);ref.name='REFERENCE_Caillebotis_original';ref.hide_render=True;ref.hide_set(True);oldcoll.hide_render=True;oldcoll.hide_viewport=True
ref['Provenance']='Ateliers.blend (Caillebotis historique, maillage et UV inchangés)'
coll=bpy.data.collections.new('PORTEUR — 17 composants éditables');scene.collection.children.link(coll)
objects=[]
def new_obj(name,verts,faces,uvs,groups=None):
 mesh=bpy.data.meshes.new(name+' • maillage');mesh.from_pydata(verts,[],faces);mesh.update(calc_edges=True);assert len(mesh.polygons)==len(uvs)
 ob=bpy.data.objects.new(name,mesh);coll.objects.link(ob);mesh.materials.append(mat)
 u=mesh.uv_layers.new(name='Atlas historique')
 for face,coords in zip(mesh.polygons,uvs):
  assert len(face.loop_indices)==len(coords)
  for i,t in zip(face.loop_indices,coords):u.data[i].uv=t
 for gn,ids in (groups or {}).items():ob.vertex_groups.new(name=gn).add(ids,1,'REPLACE')
 ob['Planche prospective']=PLAN;ob['SHA256 planche SVG']=PLAN_SHA;ob['Unité']='m';objects.append(ob);return ob
# The 8 source slats have identical endpoint sections along Blender X. Repartition
# each section along X into keyed faces. The central plank and both real keyed ends
# share seams, topology; no cap/overlay above the physical walking surface.
def lerp(a,b,t):return a.lerp(b,t)
def dark(uv):
 # Atlas tile « pied » = column 1, top row. Preserve UV coordinates within the
 # original wood tile, choosing the authored dark wood, not a synthetic tint.
 u,v=uv;return ((u*4-math.floor(u*4)+1)/4,(v*3-math.floor(v*3)+2)/3)
for slat in range(8):
 off=slat*16;left=[m.vertices[off+i].co.copy() for i in range(8)];right=[m.vertices[off+8+i].co.copy() for i in range(8)]
 assert all(abs(q.x+.749)<1e-6 for q in left) and all(abs(q.x-.749)<1e-6 for q in right)
 assert all(abs(a.y-b.y)<1e-7 and abs(a.z-b.z)<1e-7 for a,b in zip(left,right));assert all(g.group==0 for v in m.vertices[off:off+16] for g in v.groups)
 # Top and bottom edges split at their exact midpoint; the V key boundary
 # consequently cuts through the true faces without changing their outline.
 section=[];meta=[]
 for i in range(8):
  section.append(left[i]);meta.append((i,0.))
  if i in (1,5):section.append(lerp(left[i],left[(i+1)%8],.5));meta.append((i,.5))
 L=len(section);assert L==10
 yc=(max(q.y for q in section)+min(q.y for q in section))/2;w=(max(q.y for q in section)-min(q.y for q in section))/2
 def kx(q):return .48+.16*abs((q.y-yc)/w)
 ring_x=[lambda q:-.749,lambda q:-kx(q),lambda q:kx(q),lambda q:.749]
 verts=[(fn(q),q.y,q.z) for fn in ring_x for q in section]
 faces=[];uvs=[]
 for j in range(3):
  for i in range(L):
   K=(i+1)%L;edge,t0=meta[i];edge2,t1=meta[K];t1=t1 if edge2==edge else 1.
   original=m.polygons[slat*10+edge];arr=[source_uv.data[l].uv.copy() for l in original.loop_indices]
   # Use the original UV tile and pose interpolation. Re-use authored dark wood
   # tile only for the existing keyed end volume, including bevels and underside.
   def edge_uv(t,x):return lerp(lerp(arr[0],arr[1],t),lerp(arr[3],arr[2],t),(x+.749)/1.498)
   ids=(j*L+i,j*L+K,(j+1)*L+K,(j+1)*L+i)
   fuv=[edge_uv(t0,verts[ids[0]][0]),edge_uv(t1,verts[ids[1]][0]),edge_uv(t1,verts[ids[2]][0]),edge_uv(t0,verts[ids[3]][0])]
   if j!=1:fuv=[dark(v) for v in fuv]
   faces.append(ids);uvs.append(fuv)
 for end,j in [(0,0),(1,3)]:
  oldcap=m.polygons[slat*10+8+end];uvmap={v%16%8:source_uv.data[l].uv.copy() for v,l in zip(oldcap.vertices,oldcap.loop_indices)}
  order=list(range(L))[::-1] if end==0 else list(range(L));faces.append(tuple(j*L+i for i in order));uvs.append([lerp(uvmap[e],uvmap[(e+1)%8],t) for e,t in [meta[i] for i in order]])
 new_obj(f'Latte {slat+1:02d} • clavettes affleurantes',verts,faces,uvs,{'Clavette G':list(range(2*L)),'Bois central':list(range(L,3*L)),'Clavette D':list(range(2*L,4*L))})
# Preserve all four true sculpted stone supports, positions, topology and UV exacts.
for k in range(4):
 lo=160+24*k;hi=lo+24;original=[m.vertices[i].co.copy() for i in range(lo,hi)];assert all(g.group==2 for v in m.vertices[lo:hi] for g in v.groups)
 f=[];u=[]
 for q in m.polygons:
  if all(lo<=i<hi for i in q.vertices):f.append(tuple(i-lo for i in q.vertices));u.append([source_uv.data[i].uv.copy() for i in q.loop_indices])
 assert len(f)==20
 new_obj(f'Appui pierre {k+1} • source historique exacte',original,f,u)
# The offline Blender wood tool previously used by the author provides the same
# sawn bevel profile and packed original UV atlas. New permanent lower assembly
# with two wider end rails, three crosspieces in their inner mortises; no member
# outside historical bounds or above the underside of the slats.
script=HELPER.read_text();helpers=script[script.index('TILES='):script.index('# +X is the vise end')].replace('bpy.ops.wm.read_factory_settings(use_empty=True)','');exec(helpers,globals())

def member(name,p0,p1,width,height,tile='pied'):
 V.clear();F.clear();Uvs.clear();GROUPS.clear();wood(name,p0,p1,width,height,tile,rag=0,mid=False)
 return new_obj(name,V.copy(),F.copy(),Uvs.copy(),GROUPS)
# z here is Blender up. Bottom -0.0724, top +0.0176; same stone support envelope.
for i,x in enumerate((-.63,.63)):member(f'Ceinture longitudinale {i+1} • bois sombre',(x,-.717,-.0274),(x,.717,-.0274),.18,.09)
for i,y in enumerate((-.61,0,.61)):member(f'Traverse porteuse {i+1} • bois sombre',(-.54,y,-.0274),(.54,y,-.0274),.13,.09)
assert len(objects)==17,len(objects)
for ob in objects:
 ob.data.calc_loop_triangles();print(ob.name,len(ob.data.loop_triangles),'tris')
scene.unit_settings.system='METRIC';scene.unit_settings.scale_length=1
for screen in bpy.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   v=area.spaces.active.region_3d;v.view_distance=3;v.view_location=(0,0,0);v.view_rotation=Euler((.97,0,.30),'XYZ').to_quaternion();area.spaces.active.shading.color_type='TEXTURE'
bpy.ops.object.select_all(action='DESELECT')
for ob in objects:ob.select_set(True)
bpy.context.view_layer.objects.active=objects[0]
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'CaillebotisPorteur.blend'),compress=True)
# Export joined duplicate from the saved editable scene. The .blend on disk still
# has 17 components and the hidden original; only the full one-node GLB is exported.
bpy.ops.object.select_all(action='DESELECT');copies=[]
for ob in objects:
 c=ob.copy();c.data=ob.data.copy();coll.objects.link(c);c.select_set(True);copies.append(c)
bpy.context.view_layer.objects.active=copies[0];bpy.ops.object.join();export=bpy.context.object;export.name='CaillebotisPorteur';export.data.name='CaillebotisPorteur_Art';export.data.calc_loop_triangles();print('EXPORT',len(export.data.loop_triangles),'triangles',len(export.data.vertices),'vertices, matériau',export.data.materials[0].name)
assert 456<len(export.data.loop_triangles)<=1200 and len(export.data.materials)==1
bpy.ops.export_scene.gltf(filepath=str(D/'caillebotis-porteur.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
