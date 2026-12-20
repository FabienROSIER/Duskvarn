"""Blender 4.3+: blender -b -t 2 -P art/carrelet-goulet/exporter.py"""
import pathlib, bpy, math, mathutils, random
V=mathutils.Vector
out=pathlib.Path(__file__).resolve().parent
assets=out.parents[1]/'src/assets'
rng=random.Random(778)
def xyz(v): x,y,z=v; return (x,-z,y)
def empty(n,parent=None,p=(0,0,0)):
 o=bpy.data.objects.new(n,None); bpy.context.collection.objects.link(o)
 o.parent=parent; o.location=xyz(p); return o
def mat(name):
 m=bpy.data.materials.new(name); m.use_nodes=True
 p=m.node_tree.nodes.get('Principled BSDF'); p.inputs['Roughness'].default_value=.86
 p.inputs['Specular IOR Level'].default_value=.24
 t=m.node_tree.nodes.new('ShaderNodeTexImage')
 t.image=bpy.data.images.load(str(out/f'atlas-{name}.jpg')); t.image.pack()
 m.node_tree.links.new(t.outputs['Color'],p.inputs['Base Color'])
 return m
class Geo:
 def __init__(s):s.v=[];s.f=[];s.uv=[]
 def face(s,f,k,us=(.04,.96),vs=(.12,.88)):
  s.f.append(tuple(f))
  u,v=us; k=(3-k)*.25; w,z=(k+vs[0]*.25,k+vs[1]*.25)
  s.uv.append([(u,w),(v,w),(v,z),(u,z)][:len(f)] if len(f)<=4 else [(u+(v-u)*(.5+.5*math.cos(j*2*math.pi/len(f))),w+(z-w)*(.5+.5*math.sin(j*2*math.pi/len(f)))) for j in range(len(f))])
 def rings(s,aa,bb,k,stretch=None):
  i=len(s.v); n=len(aa); s.v.extend([*aa,*bb])
  s.face([i+j for j in reversed(range(n))],k)
  s.face([i+n+j for j in range(n)],k)
  for j in range(n):
   jj=(j+1)%n; s.face([i+j,i+jj,i+n+jj,i+n+j],k,us=(.025,.975),vs=stretch or (.10,.90))
 def beam(s,a,b,w,h,k=0,bevel=.014,sides=8):
  a,b=V(a),V(b); q=(b-a).normalized()
  ref=V((1,0,0)) if abs(q.x)<.90 else V((0,0,1))
  u=(ref-ref.dot(q)*q).normalized(); v=q.cross(u)
  w/=2;h/=2; f=min(bevel,w*.42,h*.42)
  coords=([(-w,-h),(w,-h),(w,h),(-w,h)] if sides==4 else [(-w+f,-h),(w-f,-h),(w,-h+f),(w,h-f),(w-f,h),(-w+f,h),(-w,h-f),(-w,-h+f)])
  s.rings([a+u*x+v*y for x,y in coords],[b+u*x+v*y for x,y in coords],k)
 def rope(s,a,b,d=.020):s.beam(a,b,d,d,1,0,4)
 def mesh(s,n,parent,m,p=(0,0,0)):
  mesh=bpy.data.meshes.new(n); mesh.from_pydata([xyz(v) for v in s.v],[],s.f); mesh.update()
  u=mesh.uv_layers.new(name='Atlas')
  for f,uv in zip(mesh.polygons,s.uv):
   for j,xy in zip(f.loop_indices,uv):u.data[j].uv=xy
  o=bpy.data.objects.new(n,mesh); bpy.context.collection.objects.link(o); o.parent=parent;o.location=xyz(p)
  mesh.materials.append(m); return o
def export(stem):
 bpy.ops.object.select_all(action='SELECT')
 bpy.ops.wm.save_as_mainfile(filepath=str(out/f'{stem}.blend'))
 bpy.ops.export_scene.gltf(filepath=str(assets/f'{stem}.glb'),export_format='GLB',use_selection=True,export_yup=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
m=mat('carrelet'); r=empty('CarreletRoot')
g=Geo()
for x in [-.45,.45]:
 g.beam((x,-.59,.66),(x,.40,3.04),.13,.14)
 for z in [1.01,2.77]:
  g.beam((x,-.68,z),(x*.95,.30,z),.14,.14)
 # Natural checks to the A-frame. Ends don't stick into walkway.
 g.beam((x,-.27,1.66),(x*.67,1.59,2.04),.18,.18)
 g.beam((x,-.56,2.62),(x*.67,1.59,2.04),.17,.16)
for i in range(8):
 z=.79+i*.302
 g.beam((-.58+rng.uniform(-.058,.01),.31,z),(.59+rng.uniform(-.01,.058),.32,z+.012),.289,.12,0,.019)
g.beam((-.46,.91,2.15),(.46,.93,2.15),.13,.15)
g.beam((-.39,1.61,2.04),(.39,1.61,2.04),.16,.16,3)
g.mesh('Bati',r,m)

g=Geo()
g.beam((0,-.045,-1.69),(0,.045,2.66),.20,.19,0,.029)
g.beam((0,.045,2.60),(0,0,2.78),.096,.116)
# Warm wooden lever angled down to the near-shore player, not painted like a buoy.
g.beam((0,-.04,-1.60),(0,-.55,-1.88),.12,.12,0,.03)
g.beam((-.22,-.54,-1.89),(.22,-.56,-1.89),.103,.105,3,.034)
g.beam((-.105,.112,-.23),(.105,.113,-.23),.13,.14,3)
bras=g.mesh('Bras',r,m,(0,1.61,2.04))

g=Geo()
g.rope((0,.014,0),(0,-.27,0),.037)
corners=[(-.85,-1,-.85),(.85,-1,-.85),(.85,-1,.85),(-.85,-1,.85)]
for i,p in enumerate(corners):
 g.rope((0,-.26,0),p,.023)
 g.rope(p,corners[(i+1)%4],.032)
for axis in [0,2]:
 for j in range(1,8):
  k=(j-4)*.85/4
  sag=.23*(1-abs(k)/1.05)
  coords=[(-.85,-1.,k),(0,-1.-sag,k),(.85,-1.,k)]
  if axis==2: coords=[(z,y,x) for x,y,z in coords]
  # Reticular rods have no alpha sorting; overlaps are contained to the sink.
  for a,b in zip(coords,coords[1:]):g.rope(a,b,.012)
g.mesh('Filet',bras,m,(0,0,2.78))

g=Geo()
for x in [-.295,.295]:
 g.beam((x,.54,1.18),(x,1.38,1.18),.082,.13,0,.013)
 g.beam((x,.58,1.18),(x*.63,.47,1.18),.082,.105,3,.014)
 g.beam((x,1.37,1.18),(x,1.43,1.52),.071,.078)
g.beam((-.19,.47,1.18),(.19,.47,1.18),.084,.11,3)
g.beam((-.29,1.43,1.52),(.29,1.43,1.52),.090,.090)
g.mesh('Logement',r,m); empty('PoseBloc',r,(0,.83,1.18))
export('carrelet-goulet')

bpy.ops.wm.read_factory_settings(use_empty=True)
m=mat('contrepoids');r=empty('ContrepoidsRoot');g=Geo()
# Hewn trapezoidal weight. The same floor-origin asset is transferred between stations.
def ring(y,w,d):return [(x,y,z) for x,z in [(-w+.060,-d),(-w,-d+.036),(-w,d-.068),(-w+.050,d), (w-.052,d),(w,d-.041),(w,-d+.047),(w-.052,-d)]]
# ring in upward winding around Y (glTF).
rings=[ring(.012,.179,.124),ring(.088,.207,.158),ring(.440,.225,.161),ring(.501,.192,.131)]
i=len(g.v);g.v.extend([p for ringPts in rings for p in ringPts]);n=8
g.face([i+j for j in reversed(range(n))],2)
g.face([i+3*n+j for j in range(n)],2)
for k in range(3):
 for j in range(n):
  jj=(j+1)%n; base=i+k*n
  g.face([base+j,base+jj,base+n+jj,base+n+j],2)
# Two broad linen wraps with an easily recognized pale handle.
for x in [-.092,.092]:
 for a,b in [((x,.049,-.151),(x,.48,-.186)),((x,.48,-.186),(x,.510,.158)),((x,.510,.158),(x,.075,.186)),((x,.075,.186),(x,.024,.115))]:
  g.beam(a,b,.043,.022,1,.005)
g.rope((-.083,.500,.023),(-.066,.570,.025),.029);g.rope((-.066,.570,.025),(.066,.570,.025),.029);g.rope((.066,.570,.025),(.083,.500,.023),.029)
g.mesh('Bloc',r,m)
export('contrepoids-goulet')
