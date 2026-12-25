"""Blender 4.3.2 — 5 maillages originaux, un atlas, unités exactes moteur. Pas de rendu runtime procédural."""
from pathlib import Path
from math import sin,cos,pi
import bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for mesh in bpy.data.meshes[:]:bpy.data.meshes.remove(mesh)
mat=bpy.data.materials.new('Assises / mélèze & schiste');mat.use_nodes=True;mat.use_backface_culling=True
bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.92
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(D/'textures/assises-atlas.png'));tex.image.pack();tex.image.filepath='//textures/assises-atlas.png';mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
class Unit:
 def __init__(self,name):self.name=name;self.v=[];self.f=[];self.uv=[]
 def prism(self,x0,x1,y0,y1,z0,z1,tile,axis='x',chamfer=.004,facecap=None):
  # coords glTF RH Y up; footprint chamfer in cross-section xz. cap/sides.
  r=min(chamfer,(x1-x0)*.25,(z1-z0)*.25);p=[(x0+r,z0),(x1-r,z0),(x1,z0+r),(x1,z1-r),(x1-r,z1),(x0+r,z1),(x0,z1-r),(x0,z0+r)]
  n=len(self.v);self.v += [(x,-z,y) for y in (y0,y1) for x,z in p]
  fs=[list(range(n,n+8)),list(reversed(range(n+8,n+16)))]+[[n+i,n+8+i,n+8+(i+1)%8,n+(i+1)%8] for i in range(8)]
  # bottom projected clockwise? Blender coordinates x,-z: reversed vs glTF xz; normals recalc below.
  for j,f in enumerate(fs):
   self.f.append(f);uv=[];k=tile if j==1 else (facecap if j==0 and facecap is not None else (3 if tile<5 and axis=='x' else tile))
   for vi in f:
    x,zz,y=self.v[vi];z=-zz
    if axis=='x':u=(x-x0)/(x1-x0);v=(z-z0)/(z1-z0) if j<2 else (y-y0)/(y1-y0)
    else:u=(y-y0)/(y1-y0);v=(x-x0)/(x1-x0) if j<2 or j in (2,3,6,7) else (z-z0)/(z1-z0)
    uv.append(((k%4+.035+.93*u)/4,1-(k//4+.035+.93*v)/2))
   self.uv.append(uv)
 def finish(self):
  mesh=bpy.data.meshes.new(self.name+'Mesh');mesh.from_pydata(self.v,[],self.f);mesh.update();ob=bpy.data.objects.new(self.name,mesh);bpy.context.collection.objects.link(ob);mesh.materials.append(mat)
  uv=mesh.uv_layers.new(name='Atlas');
  for p,coords in zip(mesh.polygons,self.uv):
   for li,v in zip(p.loop_indices,coords):uv.data[li].uv=v
  # Recalculate coherent outside normals, preserving per-loop UVs.
  import bmesh
  bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(mesh);bm.free();mesh.update()
  return ob
 def deck(self,x,z0,z1,h,boards):
  self.prism(-x,x,-h,-h*.78,z0,z1,3,chamfer=.005)
  for i in range(boards):
   a=z0+(z1-z0)*i/boards;b=z0+(z1-z0)*(i+1)/boards
   self.prism(-x,x,-h*.78,0,a+(.0015 if i else 0),b-(.0015 if i<boards-1 else 0),[0,1,2,0,1,0,2][i%7],chamfer=.004)
objs=[]
u=Unit('TopUnit');u.deck(1.1,-.85,.85,.10,7);objs.append(u.finish())
u=Unit('PostUnit');u.prism(-.11,.11,0,1,-.11,.11,2,axis='y',chamfer=.016);objs.append(u.finish())
u=Unit('StonePostUnit')
for i in range(4):
 widths=[.22,.205,.215,.21];z=widths[(i+2)%4];r=widths[i];u.prism(-r,r,i*.25,(i+1)*.25,-z,z,5+i%2,axis='y',chamfer=.029)
objs.append(u.finish())
u=Unit('BraceUnit');u.prism(-.045,.045,0,1,-.045,.045,4,axis='y',chamfer=.007);objs.append(u.finish())
u=Unit('RampUnit');u.deck(.45,0,1.2,.055,6);objs.append(u.finish())
# Export origins are canonical. Spread pieces only in source viewport via separate collection? No: identical canonical pivots essential for direct reexport.
bpy.ops.wm.save_as_mainfile(filepath=str(D/'Assises.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D.parents[1]/'src/assets/assises-massif.glb'),export_format='GLB',export_yup=True,export_apply=True,export_materials='EXPORT',export_animations=False)
