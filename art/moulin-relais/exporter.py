"""Original Blender addon: six real articulated units; all pivots canonical, no runtime mesh."""
from pathlib import Path
from mathutils import Vector
from math import cos,sin,pi
import bpy,bmesh
D=Path(__file__).resolve().parent;bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
for m in bpy.data.meshes[:]:bpy.data.meshes.remove(m)
mat=bpy.data.materials.new('Relais / mélèze, fer et voile');mat.use_nodes=True;mat.use_backface_culling=True;bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.92
tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(D/'textures/moulin-atlas.png'));tex.image.pack();tex.image.filepath='//textures/moulin-atlas.png';mat.node_tree.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
class Unit:
 def __init__(self,name):self.name=name;self.v=[];self.f=[];self.tiles=[]
 def prism(self,p,q,k,cap=None):
  n=len(self.v);N=len(p);self.v += [tuple(v) for v in p+q];self.f.extend([list(range(n,n+N)),list(reversed(range(n+N,n+2*N)))]);self.tiles.extend([k if cap is None else cap,k if cap is None else cap]);
  for i in range(N):self.f.append([n+i,n+N+i,n+N+(i+1)%N,n+(i+1)%N]);self.tiles.append(k)
 def box(self,x0,x1,y0,y1,z0,z1,k,ch=0):
  r=min(ch,(x1-x0)*.20,(z1-z0)*.20);xy=[(x0,z0),(x1,z0),(x1,z1),(x0,z1)] if not r else [(x0+r,z0),(x1-r,z0),(x1,z0+r),(x1,z1-r),(x1-r,z1),(x0+r,z1),(x0,z1-r),(x0,z0+r)]
  self.prism([(x,y0,z) for x,z in xy],[(x,y1,z) for x,z in xy],k)
 def cyl(self,a,b,r1,r2,k,N=10):
  a,b=Vector(a),Vector(b);e=(b-a).normalized();u=e.cross(Vector((1,0,0)) if abs(e.x)<.85 else Vector((0,1,0))).normalized();v=e.cross(u);p=[];q=[]
  for i in range(N):
   d=u*cos(i*2*pi/N)+v*sin(i*2*pi/N);p.append(a+d*r1);q.append(b+d*r2)
  self.prism(p,q,k)
 def beam(self,a,b,w,h,k):
  a,b=Vector(a),Vector(b);e=(b-a).normalized();u=e.cross(Vector((0,0,1)) if abs(e.z)<.85 else Vector((1,0,0))).normalized();v=e.cross(u);pr=[(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)];self.prism([a+x*u+y*v for x,y in pr],[b+x*u+y*v for x,y in pr],k)
 def finish(self):
  mesh=bpy.data.meshes.new(self.name+'Mesh');mesh.from_pydata([(x,-z,y) for x,y,z in self.v],[],self.f);mesh.update();o=bpy.data.objects.new(self.name,mesh);bpy.context.collection.objects.link(o);mesh.materials.append(mat);uv=mesh.uv_layers.new(name='Atlas')
  for p,k in zip(mesh.polygons,self.tiles):
   # Project on two axes selected by face extents; large face gets usable linear grain.
   coords=[mesh.vertices[i].co for i in p.vertices];lo=[min(v[j] for v in coords) for j in range(3)];hi=[max(v[j] for v in coords) for j in range(3)];axes=sorted(range(3),key=lambda j:hi[j]-lo[j],reverse=True)[:2]
   for li in p.loop_indices:
    v=mesh.vertices[mesh.loops[li].vertex_index].co;u,t=((v[j]-lo[j])/max(1e-6,hi[j]-lo[j]) for j in axes);uv.data[li].uv=((k%4+.035+.93*u)/4,1-(k//4+.035+.93*t)/2)
  bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(mesh);bm.free();mesh.update();return o
# Rotor world north: axial shaft +Z; cloth on northward face; exact ≤ .35 swept radius.
r=Unit('RotorUnit')
for i in range(4):
 a=i*pi/2;c,s=cos(a),sin(a)
 def t(u,v,z):return (u*c-v*s,u*s+v*c,z)
 r.prism([t(u,v,-.13) for u,v in [(.035,-.012),(.347,-.012),(.347,.012),(.035,.012)]],[t(u,v,-.105) for u,v in [(.035,-.012),(.347,-.012),(.347,.012),(.035,.012)]],0)
 pts=[(.10,-.012),(.313,-.014),(.31,.103),(.15,.110)]
 r.prism([t(u,v,-.122+.14*v) for u,v in pts],[t(u,v,-.108+.14*v) for u,v in pts],5,4)
 # Linen edge spar (inside envelope) supported on actual arm, not an extra blade.
 r.beam(t(.15,.106,-.104),t(.306,.100,-.102),.012,.013,0)
r.cyl((0,0,-.165),(0,0,-.091),.064,.061,0,12);r.cyl((0,0,-.09),(0,0,.105),.035,.035,6,10);r.cyl((0,0,-.171),(0,0,-.161),.026,.028,7,8);r.finish()
# Fixed world-north head, localized around rotor pivot. Cloth maxZ=-.095, mast minZ=-.055 -> clearance.
h=Unit('HeadUnit');h.box(-.095,.095,-.42,-.33,-.055,.10,0,.015);h.box(-.052,.052,-.34,-.03,.026,.13,0,.010);h.box(-.090,.090,-.07,.08,.096,.20,2,.014);h.cyl((0,0,.079),(0,0,.132),.052,.055,6,10);h.box(-.060,.060,-.33,-.20,-.010,.041,6,.006);h.finish()
# Fixed scierie-local frame: adapter top at <=2.18; short transfer box rear shaft, real palier coupling.
f=Unit('DriveFrameUnit');f.box(-.11,.11,2.095,2.175,-.36,.06,0,.012);f.box(-.067,.067,2.055,2.165,-.345,-.245,2,.009);f.finish()
# Rotating rear shaft with small collar and a dark strip, pivot local Y1.85/Z-.30, axis +Y.
s=Unit('DriveShaftUnit');s.cyl((0,-.30,0),(0,.31,0),.027,.027,6,10);s.cyl((0,.12,0),(0,.165,0),.043,.043,3,10);s.cyl((0,-.29,0),(0,-.257,0),.048,.043,7,10);s.box(-.018,.018,-.22,.15,.018,.032,0);s.finish()
# Pinion pivot rear end of existing axle: Z axis; teeth lie wholly within local depth.
p=Unit('DrivePinionUnit');p.cyl((0,0,-.025),(0,0,.029),.071,.071,6,12);p.cyl((0,0,-.03),(0,0,.035),.027,.027,3,8)
for i in range(8):
 a=i*2*pi/8;c,s=cos(a),sin(a)
 def t(u,v,z):return(u*c-v*s,u*s+v*c,z)
 xy=[(.063,-.017),(.086,-.013),(.086,.013),(.063,.017)];p.prism([t(u,v,-.020) for u,v in xy],[t(u,v,.020) for u,v in xy],7)
p.finish()
# 12 genuine stock instances, same native stock envelope below table. Bottom pivot Y0.
b=Unit('RackBoardUnit');b.box(-.80,.80,0,.062,-.09,.09,1,.005);b.finish()
bpy.ops.wm.save_as_mainfile(filepath=str(D/'MoulinRelais.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D.parents[1]/'src/assets/moulin-relais.glb'),export_format='GLB',export_yup=True,export_apply=True,export_animations=False)
