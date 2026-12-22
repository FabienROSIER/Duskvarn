"""Construction .109 : dérive Mur I source et porte originale, d'après planche-construction.svg.
Nœuds glTF +Y haut / +Z face, Blender (x,-z,y). Pas de changements moteur.
"""
import bpy,math
from pathlib import Path
from mathutils import Vector
out=Path(__file__).parent
wall=bpy.data.objects['Wall']
for o in bpy.data.objects[:]:
 if o is not wall:bpy.data.objects.remove(o,do_unlink=True)
wall.name='WallII'
old_uv=wall.data.uv_layers['Atlas']
for q in old_uv.data:q.uv=(q.uv[0]*.75,.25+q.uv[1]*.75)
m=bpy.data.materials.new('Construction — vieux bois et chanvre');m.use_nodes=True;m.use_backface_culling=True;m.diffuse_color=(.42,.3,.2,1);nodes=m.node_tree.nodes;t=nodes.new('ShaderNodeTexImage');img=bpy.data.images.load(str(out/'construction-web.jpg'));img.pack();t.image=img;m.node_tree.links.new(t.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color']);nodes.get('Principled BSDF').inputs['Roughness'].default_value=.94
wall.data.materials.clear();wall.data.materials.append(m)
class B:
 def __init__(self):self.v=[];self.f=[];self.uvs=[]
 def add(self,verts,faces,tiles,tex=None):
  off=len(self.v);self.v.extend([(x,-z,y) for x,y,z in verts])
  for j,face in enumerate(faces):
   self.f.append(tuple(off+i for i in face));mat=tiles[j] if isinstance(tiles,list) else tiles;coords=[]
   for k,i in enumerate(face):
    u,v=tex[j][k] if tex else ((0,0),(1,0),(1,1),(0,1))[k%4]
    # New tiles at right of 1024 atlas, from top row. Wood grain follows V.
    coords.append(((768+(mat%2)*128+4+u*120)/1024,1-((mat//2)*128+4+(1-v)*120)/1024))
   self.uvs.append(coords)
 def box(self,x0,x1,y0,y1,z0,z1,tile,top=4):
  verts=[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1),(x0,y1,z0),(x1,y1,z0),(x1,y1,z1),(x0,y1,z1)]
  f=[(0,1,2,3),(7,6,5,4),(0,4,5,1),(3,2,6,7),(0,3,7,4),(1,5,6,2)]
  tex=[[(0,0),(1,0),(1,1),(0,1)],[(0,1),(1,1),(1,0),(0,0)],[(0,0),(0,1),(1,1),(1,0)],[(0,0),(1,0),(1,1),(0,1)],[(0,0),(1,0),(1,1),(0,1)],[(0,0),(0,1),(1,1),(1,0)]]
  self.add(verts,f,[top,top,tile,tile,tile,tile],tex)
 def beam(self,a,b,width,zcenter,depth,tile):
  dx=b[0]-a[0];dy=b[1]-a[1];l=math.hypot(dx,dy);sx=-dy/l*width/2;sy=dx/l*width/2
  corners=[(a[0]-sx,a[1]-sy),(b[0]-sx,b[1]-sy),(b[0]+sx,b[1]+sy),(a[0]+sx,a[1]+sy)]
  v=[(x,y,zcenter+z) for z in [-depth/2,depth/2] for x,y in corners]
  f=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
  uv=[[(1,0),(1,1),(0,1),(0,0)],[(0,0),(0,1),(1,1),(1,0)],[(0,0),(0,1),(1,1),(1,0)],[(0,0),(1,0),(1,1),(0,1)],[(0,1),(0,0),(1,0),(1,1)],[(0,0),(1,0),(1,1),(0,1)]]
  self.add(v,f,[tile,tile,tile,4,tile,4],uv)
 def post(self,x0,x1,z0,z1,y0,y1,tile):
  # Weathered chamfer on post cap, native bounds maintained on shaft.
  verts=[]
  for y,inset in [(y0,0),(y1-.045,0),(y1,.022)]:
   verts.extend([(x0+inset,y,z0+inset),(x1-inset,y,z0+inset),(x1-inset,y,z1-inset),(x0+inset,y,z1-inset)])
  faces=[(0,1,2,3)]
  for i in range(2):
   for j in range(4):faces.append((i*4+j,(i+1)*4+j,(i+1)*4+(j+1)%4,i*4+(j+1)%4))
  faces.append((11,10,9,8))
  self.add(verts,faces,[4]+[tile]*8+[4],[[(0,0),(1,0),(1,1),(0,1)]]+ [[(0,0),(0,1),(1,1),(1,0)]]*8+[[(0,0),(1,0),(1,1),(0,1)]])
 def loop(self,x,y,z,rx,ry,r,mat):
  # A small wooden/rope latch pull in the existing leaf thickness, no additional collision.
  verts=[];faces=[];coords=[]
  for i in range(12):
   a=math.tau*i/12
   for j in range(5):
    q=math.tau*j/5
    verts.append((x+(rx+r*math.cos(q))*math.cos(a),y+(ry+r*math.cos(q))*math.sin(a),z+r*math.sin(q)))
  for i in range(12):
   for j in range(5):faces.append((i*5+j,((i+1)%12)*5+j,((i+1)%12)*5+(j+1)%5,i*5+(j+1)%5))
  self.add(verts,faces,mat)
 def finish(self,name):
  me=bpy.data.meshes.new(name);me.from_pydata(self.v,[],self.f);me.validate();me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m);uv=me.uv_layers.new(name='Atlas')
  for p,coords in zip(me.polygons,self.uvs):
   for j,li in enumerate(p.loop_indices):uv.data[li].uv=coords[j]
  o['reference']='planche-construction.svg';return o
# Actual original wall retained; two timber braces, no metal material. 
b=B();a=(-1.13,1.61);c=(1.11,.45)
b.beam(a,c,.185,.218,.056,3) # front, on top of existing diagonal without coincident faces
b.beam((-1.12,.36),(1.10,1.68),.185,-.157,.065,3) # back crosses old rear lisses
# Rope around crossing, entire top inside existing Z=.265; visible worn timber joint.
dx=c[0]-a[0];dy=c[1]-a[1];l=math.hypot(dx,dy);u=(dx/l,dy/l);v=(-u[1],u[0]);center=(0,1.025)
for t in [-.062,0,.062]:
 px=center[0]+u[0]*t;py=center[1]+u[1]*t
 b.beam((px-v[0]*.118,py-v[1]*.118),(px+v[0]*.118,py+v[1]*.118),.034,.254,.015,5)
extra=b.finish('Renforts bois et chanvre')
bpy.ops.object.select_all(action='DESELECT');wall.select_set(True);extra.select_set(True);bpy.context.view_layer.objects.active=wall;bpy.ops.object.join();wall.name='WallII'
wall['reference']='planche-construction.svg';wall['provenance']='Original Wall source Mur.blend retained, original UV preserved in atlas resized, 2 braces and rope prospectively added'
# Jambages at exactly native OPEN_DOOR endpoints. Root origin at building center; no lintel.
p=B()
p.post(-1.385,-1.11,-.195,.265,-.22,1.8,6);p.post(1.11,1.385,-.195,.265,-.22,1.8,6)
# Fiber bands painted onto the actual jamb surfaces: no extra volume.
posts=p.finish('DoorPosts')
# Leaf mesh already authored in hinge space: hinge native (-1.11,0,+.03).
leaf=B();start=.012;end=2.152;step=(end-start)/8
for i in range(8):
 x0=start+i*step;x1=start+(i+1)*step-(0 if i==7 else .013);ytop=1.675-(i%3)*.008
 leaf.post(x0,x1,-.075,.045,.085,ytop,[0,7,2,1][i%4])
for y in [.36,1.39]:
 leaf.box(.028,2.138,y-.055,y+.055,.045,.065,3)
 leaf.box(.028,2.138,y-.055,y+.055,-.107,-.075,3)
leaf.beam((.12,.32),(2.065,1.45),.10,.069,.018,2)
# Fiber loops hint at actual hinges and the wood latch. No metal hardware invented.
for y in [.36,1.39]:
 leaf.box(.023,.16,y-.018,y+.018,.065,.078,5)
 leaf.box(.023,.16,y-.018,y+.018,-.108,-.107,5)
# Wooden latch/rope loop, dual face, remains within OPEN_DOOR thickness.
leaf.box(1.79,2.06,.83,.94,.045,.058,3);leaf.box(1.79,2.06,.83,.94,-.09,-.075,3)
leaf.loop(1.89,.885,.061,.071,.047,.012,5);leaf.loop(1.89,.885,-.09,.071,.047,.012,5)
leaf_o=leaf.finish('DoorLeaf')
posts['pivot']='building origin, +X along panel';leaf_o['pivot']='Hinge local (-1.11,0,+.03), yaw 0 / +pi/2; mesh origin identity, no clip'
# source has only three named meshes; avoid unused old atlas duplicates. 
for _ in range(2):bpy.data.orphans_purge(do_local_ids=True,do_linked_ids=True,do_recursive=True)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'ConstructionBois.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'ConstructionBois.glb'),export_format='GLB',export_yup=True,export_skins=False,export_animations=False,export_vertex_color='NONE')
