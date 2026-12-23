"""Lentille ferrugineuse appliquée sur la face réelle du GisementAlpin,
galet aplati éditable, planche originale scellée e8e74d2b avant ce script."""
import bpy, math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from pathlib import Path
D=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(D.parent/'massif-combe/CombeAlpine.blend'))
rock=bpy.data.objects['GisementAlpin']
for o in list(bpy.data.objects):
 if o!=rock:bpy.data.objects.remove(o,do_unlink=True)
rock.name='Reference_GisementAlpin_non_exporte'
rock.data.calc_loop_triangles()
bv=BVHTree.FromPolygons([v.co for v in rock.data.vertices],[tuple(t.vertices) for t in rock.data.loop_triangles],all_triangles=True)
m=bpy.data.materials.new('Schiste ferrugineux mat');m.use_nodes=True;m.use_backface_culling=True
bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.91
im=bpy.data.images.load(str(D/'textures/pierre-atlas.png'));im.pack();im.filepath='//textures/pierre-atlas.png'
t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;m.node_tree.links.new(t.outputs['Color'],bs.inputs['Base Color'])
def make(name,verts,faces,tiles):
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.validate();me.update()
 o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m)
 u=me.uv_layers.new(name='Atlas')
 for p,k in zip(me.polygons,tiles):
  for i,j in enumerate(p.loop_indices):
   a=(i+0.38)*math.tau/len(p.loop_indices);u.data[j].uv=((k%2+.5+.35*math.cos(a))/2,1-(k//2+.5+.35*math.sin(a))/2)
 o['planche']='e8e74d2b23cb16857fb32c74af6b2cce0a0165e1';return o
# Irregular authored perimeter in X/Z; every vertex follows the actual front face.
# Center and inner ring carry the ochre lens, outer ring is the fractured dark edge.
outline=[(-.67,.44),(-.58,.52),(-.43,.50),(-.29,.58),(-.13,.55),(-.16,.43),(-.33,.40),(-.47,.34),(-.62,.36)]
cx=sum(v[0] for v in outline)/len(outline);cz=sum(v[1] for v in outline)/len(outline)
verts=[]
for scale,lift in [(1,.009),(.78,.016),(.46,.022)]:
 for k,(x,z) in enumerate(outline):
  rag=scale if scale==1 else scale*(1+.11*math.sin(k*2.8+scale));x=cx+(x-cx)*rag;z=cz+(z-cz)*rag
  hit,n,i,d=bv.ray_cast(Vector((x,-3,z)),Vector((0,1,0)))
  if hit is None:raise RuntimeError('lentille hors roche '+str((x,z)))
  verts.append((hit.x,hit.y-lift,hit.z))
hit,*_=bv.ray_cast(Vector((cx,-3,cz)),Vector((0,1,0)));verts.append((hit.x,hit.y-.023,hit.z))
N=len(outline);faces=[];tiles=[]
for j in range(2):
 for i in range(N):
  k=(i+1)%N
  faces.append((j*N+i,(j+1)*N+i,(j+1)*N+k,j*N+k));tiles.append((1 if i in [1,6] else 0) if j==0 else (3 if i in [2,6] else 1))
for i in range(N):
 faces.append((2*N+i,3*N,2*N+(i+1)%N));tiles.append(2)
# Perimeter list clockwise from front; reverse any inward-facing face individually.
def outward(fs,vs):
 out=[]
 for f in fs:
  a,b,c=(Vector(vs[i]) for i in f[:3]);out.append(tuple(reversed(f)) if (b-a).cross(c-a).y>0 else f)
 return out
vein=make('VeineFerrugineuse',verts,outward(faces,verts),tiles)
# Galet : author topology, no sphere or runtime primitive, base on 0, flat layered face.
ring=[(-.065,-.028),(-.037,-.045),(.031,-.042),(.07,-.016),(.058,.035),(.009,.045),(-.047,.031)]
vs=[]
for j,(scale,z) in enumerate([(.77,0),(1,.016),(.98,.043),(.73,.057)]):
 for i,(x,y) in enumerate(ring):vs.append((x*scale,y*scale,z+(0 if j==0 else .003*math.sin(i*2.7+j))))
# Outline actual x range -.065..+.07 -> normalize exactly 14cm, depth 9cm.
lo=min(x for x,y,z in vs);hi=max(x for x,y,z in vs)
vs=[((x-(lo+hi)/2)*.14/(hi-lo),y,z) for x,y,z in vs]
N=len(ring);fs=[tuple(reversed(range(N)))];ts=[0]
for j in range(3):
 for i in range(N):
  k=(i+1)%N;fs.append((j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i));ts.append((0 if i%2==0 else 1) if j==0 else (1 if j==1 else 3))
vs.append((-.008,.003,.06))
for i in range(N):fs.append((3*N+i,3*N+(i+1)%N,4*N));ts.append(2 if i%3 else 1)
galet=make('GaletChauffe',vs,fs,ts)
for o in bpy.context.selected_objects:o.select_set(False)
for o in [vein,galet]:o.select_set(True);o.data.calc_loop_triangles();print(o.name,'triangles',len(o.data.loop_triangles),'bounds',[(min(v.co[i] for v in o.data.vertices),max(v.co[i] for v in o.data.vertices)) for i in range(3)])
rock.hide_render=True;rock.hide_viewport=True
bpy.context.view_layer.objects.active=vein
bpy.context.scene.unit_settings.system='METRIC';bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(D/'PierreChauffe.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'PierreChauffe.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
