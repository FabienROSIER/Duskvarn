"""Vrais mécanismes originaux d'après planche-gestes.svg. Blender +Z up / glTF +Y up, +Z face."""
import bpy,math
from pathlib import Path
from mathutils import Vector
out=Path(__file__).parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
m=bpy.data.materials.new('Goulet — bois, bronze, chanvre');m.use_nodes=True;m.diffuse_color=(.42,.3,.2,1);nodes=m.node_tree.nodes;t=nodes.new('ShaderNodeTexImage');img=bpy.data.images.load(str(out/'gestes-web.jpg'));img.pack();t.image=img;m.node_tree.links.new(t.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color']);nodes.get('Principled BSDF').inputs['Roughness'].default_value=.94
class B:
 def __init__(self):self.v=[];self.f=[];self.uvs=[]
 def add(self,verts,faces,tiles,tex=None):
  idx=len(self.v);self.v.extend([(x,-z,y) for x,y,z in verts])
  for j,face in enumerate(faces):
   self.f.append(tuple(idx+i for i in face));mat=tiles[j] if isinstance(tiles,list) else tiles;coords=[]
   for k,i in enumerate(face):
    u,v=tex[j][k] if tex else ((0,0),(1,0),(1,1),(0,1))[k%4]
    coords.append(((mat%4*128+4+u*120)/512,(mat//4*128+4+v*120)/256))
   self.uvs.append(coords)
 def box(self,x0,x1,y0,y1,z0,z1,tile,top=None):
  verts=[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1),(x0,y1,z0),(x1,y1,z0),(x1,y1,z1),(x0,y1,z1)]
  f=[(0,1,2,3),(7,6,5,4),(0,4,5,1),(3,2,6,7),(0,3,7,4),(1,5,6,2)]
  tex=[[(0,0),(1,0),(1,1),(0,1)],[(0,1),(1,1),(1,0),(0,0)],[(0,0),(0,1),(1,1),(1,0)],[(0,0),(1,0),(1,1),(0,1)],[(0,0),(1,0),(1,1),(0,1)],[(0,0),(0,1),(1,1),(1,0)]]
  self.add(verts,f,[tile,top if top is not None else tile,tile,tile,tile,tile],tex)
 def loft(self,points,radii,colors,n=8):
  verts=[];faces=[tuple(reversed(range(n)))];tiles=[colors[0]];tex=[[(.5+.45*math.cos(math.tau*k/n),.5+.45*math.sin(math.tau*k/n)) for k in reversed(range(n))]]
  for j,(p,rad) in enumerate(zip(points,radii)):
   p=Vector(p);d=Vector(points[min(j+1,len(points)-1)])-Vector(points[max(0,j-1)]);d.normalize()
   side=d.cross(Vector((0,1,0)))
   if side.length<.05:side=d.cross(Vector((0,0,1)))
   side.normalize();other=d.cross(side).normalized()
   for k in range(n):
    a=math.tau*k/n;verts.append(p+side*(rad[0]*math.cos(a))+other*(rad[1]*math.sin(a)))
  for j in range(len(points)-1):
   for i in range(n):
    faces.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i));tiles.append(colors[min(j,len(colors)-1)]);tex.append([(i/n,0),((i+1)/n,0),((i+1)/n,1),(i/n,1)])
  faces.append(tuple(range((len(points)-1)*n,len(points)*n)));tiles.append(colors[-1]);tex.append([(.5+.45*math.cos(math.tau*k/n),.5+.45*math.sin(math.tau*k/n)) for k in range(n)])
  self.add(verts,faces,tiles,tex)
 def finish(self,name):
  me=bpy.data.meshes.new(name);me.from_pydata(self.v,[],self.f);me.validate();me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m);uv=me.uv_layers.new(name='Atlas')
  for p,coords in zip(me.polygons,self.uvs):
   for j,li in enumerate(p.loop_indices):uv.data[li].uv=coords[j]
  o['reference']='planche-gestes.svg';return o
# Existing .4 by .4 footprint. Base penetrates native terrain, not a platform.
b=B();b.box(-.20,.20,-.26,.11,-.20,.20,0)
b.loft([(0,.08,0),(0,.62,0),(0,.77,0)],[(.113,.113),(.102,.102),(.092,.092)],[1,1,2],n=8)
# Bronze hinge hub at (0,.72,.10), directly visible on +Z face.
b.loft([(0,.72,.04),(0,.72,.115)],[(.084,.084),(.084,.084)],[3,4],n=10)
b.box(-.13,.13,.17,.22,-.13,.13,2);b.finish('AiguillesLevierSocle')
# Handle in hinge-local coordinates. Rotate Z=pi after discharged, same native state; no clip.
b=B();b.loft([(0,0,0),(-.035,.44,0),(-.052,.61,0)],[(.044,.041),(.042,.038),(.04,.04)],[4,4,5],n=6)
# wide contrasting wood/bronze grip, no extra extent beyond .4 footprint.
b.loft([(-.18,.625,0),(-.052,.625,0),(.085,.625,0)],[(.042,.045),(.050,.050),(.042,.045)],[5,5,5],n=8);b.finish('AiguillesLevierPoignee')
# Manivelle: stable low pedestal, horizontal hand crank in footprint, gold accent to distinguish from passive posts.
b=B();b.loft([(0,0,0),(0,.11,0),(0,.64,0),(0,.70,0)],[(.24,.24),(.22,.22),(.123,.123),(.12,.12)],[0,1,2,2],n=8)
b.loft([(0,.65,0),(0,.765,0)],[(.055,.055),(.065,.065)],[3,4],n=8)
b.loft([(-.185,.765,-.035),(-.044,.765,-.035),(.188,.765,.035)],[(.034,.034),(.046,.037),(.034,.034)],[4,4,5],n=6)
b.loft([(.188,.765,.035),(.188,.86,.035)],[(.037,.037),(.029,.029)],[2,5],n=7)
b.finish('AulnaieManivelle')
# Passive markers use muted weathered wood, pale grain top, no crank nor bronze.
b=B();b.loft([(0,0,0),(0,.14,0),(0,.72,0),(0,.845,0),(0,.89,0)],[(.23,.23),(.19,.19),(.12,.12),(.108,.108),(.045,.045)],[7,7,7,2,2],n=7)
b.finish('AulnaieBorne')
# Foreground rope already a real native action, low prop no extra collider.
b=B();b.box(-.265,.265,0,.045,-.208,.208,1,top=2)
# compact elliptical winding: single continuous spiral, one raised loop on final end
pts=[];radii=[]
for i in range(49):
 u=i/48;a=math.tau*2.7*u;rx=.047+.18*u;rz=.032+.13*u
 pts.append((rx*math.cos(a),.068+.047*u,rz*math.sin(a)));radii.append((.023,.023))
# raise loose end into a small loop without implying rigid obstacle
x,y,z=pts[-1];pts.extend([(x*.8,.15,z*.8),(.10,.24,-.02),(.02,.23,-.025),(-.03,.15,-.025)]);radii.extend([(.022,.022)]*4)
b.loft(pts,radii,[6]*len(pts),n=5)
# Wooden cleat under rope, dark and low; no pickup indicator. 
b.box(-.045,.055,.045,.095,-.08,.08,1);b.finish('VeillemerCordage')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'GestesGoulet.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'GestesGoulet.glb'),export_format='GLB',export_apply=True,export_yup=True)
