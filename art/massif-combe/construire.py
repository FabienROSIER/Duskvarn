"""Combe alpine : géométries Blender originales d'après planche-combe.svg.
Coordonnées jeu +Y haut, pivot terrain; pas de matériau émissif ni collision exportée."""
import bpy,math,random
from pathlib import Path
from mathutils import Vector
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
m=bpy.data.materials.new('Pigments combe — pin, schiste, lin');m.use_nodes=True;m.use_backface_culling=True
bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.94
im=bpy.data.images.load(str(D/'textures/combe-web.jpg'));im.pack();im.filepath='//textures/combe-web.jpg';t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;m.node_tree.links.new(t.outputs['Color'],bs.inputs['Base Color'])
R=random.Random(582)
class B:
 def __init__(self):self.v=[];self.f=[];self.u=[]
 def add(self,vs,fs,tiles,tex=None):
  off=len(self.v);self.v.extend([(x,-z,y) for x,y,z in vs])
  for j,f in enumerate(fs):
   self.f.append(tuple(off+i for i in f));k=tiles[j] if isinstance(tiles,list) else tiles
   uvs=tex[j] if tex else [((.05,.05),(.95,.05),(.95,.95),(.05,.95))[i%4] for i in range(len(f))]
   self.u.append([((k%4+.03+.94*u)/4,1-(k//4+.03+.94*(1-v))/4) for u,v in uvs])
 def sweep(self,path,radii,n,tile,cap=2,phase=0):
  p=[Vector(q) for q in path];v=[];f=[];uv=[];ts=[]
  for i,q in enumerate(p):
   t=(p[min(i+1,len(p)-1)]-p[max(0,i-1)]).normalized();a=Vector((1,0,0));a=a-t*a.dot(t);a=a.normalized() if a.length>.01 else Vector((0,0,1));b=t.cross(a)
   v.extend(tuple(q+radii[i]*(1+.08*math.sin(3*k*math.tau/n+i))*(math.cos(k*math.tau/n+phase)*a+math.sin(k*math.tau/n+phase)*b)) for k in range(n))
  for i in range(len(p)-1):
   for j in range(n):
    k=(j+1)%n;f.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
    uv.append([(j/n,i/(len(p)-1)),((j+1)/n,i/(len(p)-1)),((j+1)/n,(i+1)/(len(p)-1)),(j/n,(i+1)/(len(p)-1))]);ts.append(tile[(j+i)%len(tile)] if isinstance(tile,list) else tile)
  f.extend([tuple(reversed(range(n))),tuple((len(p)-1)*n+i for i in range(n))]);uv.extend([[(.5+.45*math.cos(k*math.tau/n),.5+.45*math.sin(k*math.tau/n)) for k in reversed(range(n))],[(.5+.45*math.cos(k*math.tau/n),.5+.45*math.sin(k*math.tau/n)) for k in range(n)]]);ts.extend([cap,cap])
  self.add(v,f,ts,uv)
 def tier(self,cx,cz,rx,rz,y0,y1,n=9,phase=0,deco=False):
  # Wind-shaped foliage with irregular overhanging edge, faceted green undersides
  # and sparse matte snow on upper planes. Entire mesh explicitly closed.
  v=[];f=[];ts=[];uv=[];H=y1-y0
  for i,(y,scale,dx,dz) in enumerate([(y0+.09*H,.66,0,0),(y0+.23*H,1,0,0),(y0+.77*H,.29,.15*rx,.10*rz),(y1,.08,.23*rx,.15*rz)]):
   for j in range(n):
    a=j*math.tau/n+phase;rag=1+.09*math.sin(j*3.1+phase)
    # Edge lobes vary height, giving recognizable conifer profile rather than cylinders.
    yy=y+(.09*H*math.sin(2*a+phase) if i==1 else 0)
    v.append((cx+dx+math.cos(a)*rx*scale*rag,yy,cz+dz+math.sin(a)*rz*scale*rag))
  f.append(tuple(range(n)));ts.append(6);uv.append([(.5+.45*math.cos(j*math.tau/n),.5+.45*math.sin(j*math.tau/n)) for j in range(n)])
  for i in range(3):
   for j in range(n):
    k=(j+1)%n;f.append((i*n+j,(i+1)*n+j,(i+1)*n+k,i*n+k))
    uv.append([(0,i/3),(0,(i+1)/3),(1,(i+1)/3),(1,i/3)])
    ts.append((6 if deco else 4) if i==0 else ((6 if deco and j%2==0 else 4 if deco or j%3==0 else 5) if i==1 else 7))
  f.append(tuple(reversed(range(3*n,4*n))));ts.append(7);uv.append([(.5+.45*math.cos(j*math.tau/n),.5+.45*math.sin(j*math.tau/n)) for j in reversed(range(n))])
  self.add(v,f,ts,uv)
 def stone(self,cx,cz,rx,rz,y0,y1,n=7,phase=0,depleted=False):
  # Three interlocked angular fractured levels, each outer point follows author gabarit.
  v=[];f=[];ts=[];uv=[];H=y1-y0
  for i,(y,s,dx,dz) in enumerate([(y0,.68,0,0),(y0+.31*H,1,0,0),(y0+.82*H,.73,.11*rx,-.08*rz),(y1,.37,-.06*rx,-.03*rz)]):
   for j in range(n):
    a=j*math.tau/n+phase;rag=1+.08*math.sin(3*a+phase)
    yy=y+(0 if i in (0,3) else .08*H*math.sin(j*2.7+phase))
    v.append((cx+dx+s*rx*rag*math.cos(a),yy,cz+dz+s*rz*rag*math.sin(a)))
  f.append(tuple(range(n)));ts.append(10);uv.append([(.5+.45*math.cos(j*math.tau/n),.5+.45*math.sin(j*math.tau/n)) for j in range(n)])
  for i in range(3):
   for j in range(n):
    k=(j+1)%n;f.append((i*n+j,(i+1)*n+j,(i+1)*n+k,i*n+k));uv.append([(0,0),(0,1),(1,1),(1,0)]);ts.append((8 if j%2 else 10) if i==0 else ((8 if (j+i)%3 else 10) if i==1 else (9 if j%3 else 11)))
  f.append(tuple(reversed(range(3*n,4*n))));ts.append(9 if depleted else 7);uv.append([(.5+.45*math.cos(j*math.tau/n),.5+.45*math.sin(j*math.tau/n)) for j in reversed(range(n))])
  self.add(v,f,ts,uv)
 def leaf(self,a,b,width,tile):
  a,b=Vector(a),Vector(b);d=b-a;mid=a.lerp(b,.55);s=d.cross(Vector((0,1,0))).normalized()*width
  v=[a,mid-s,mid+Vector((0,.027,0)),mid+s,b,mid-Vector((0,.006,0))]
  # closed folded blade with real thickness, no duplicate coplanar faces or alpha.
  fs=[(0,1,2),(0,2,3),(1,4,2),(2,4,3),(5,1,0),(3,5,0),(5,4,1),(3,4,5)]
  self.add([tuple(q) for q in v],fs,tile,[[ (0,0),(.5,.2),(.5,.85)]]*8)
 def finish(self,name):
  me=bpy.data.meshes.new(name);me.from_pydata(self.v,[],self.f);me.validate();me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m);uv=me.uv_layers.new(name='Atlas')
  for p,coords in zip(me.polygons,self.u):
   for j,li in enumerate(p.loop_indices):uv.data[li].uv=coords[j]
  o['reference']='planche-combe.svg';return o
# Fût apparent et racines saines : base dans rayon physique .64. Cime asymétrique en haut / bois sel.
b=B();b.sweep([(0,-.17,0),(-.035,.16,.03),(.05,.79,.015),(.24,1.43,-.02),(.13,2.0,.03),(.39,2.65,-.04),(.44,3.02,-.02)],[.40,.36,.25,.18,.13,.073,.028],8,[0,1,0,1,0,0,3,1])
# Roots plateau around trunk; broad visual ground contact, not fake entire collision.
for a in [.20,2.35,4.52]:
 b.sweep([(math.cos(a)*.56,-.11,math.sin(a)*.56),(math.cos(a)*.35,.035,math.sin(a)*.35),(0,.2,0)],[.062,.12,.19],6,[0,3,0,1])
for path,rad in [([(.14,1.62,0),(-.47,1.97,-.11),(-.92,2.20,-.16)],[.115,.072,.022]),([(.18,1.78,.01),(.65,2.08,.24),(1.05,2.35,.32)],[.11,.07,.02]),([(.18,1.30,0),(-.32,1.55,.65),(-.72,1.72,.87)],[.095,.055,.02]),([(.20,2.08,.01),(.53,2.40,-.48),(.70,2.53,-.76)],[.085,.045,.02])]:
 b.sweep(path,rad,6,[0,1,0,3])
for c in [(-.72,-.16,.71,.67,1.90,2.65,.3),( .77,.27,.68,.66,2.05,2.83,1.1),(-.46,.65,.64,.65,1.53,2.29,1.7),(.50,-.65,.60,.59,2.22,2.88,2.2),(.29,-.06,.78,.70,2.39,3.20,.7)]:
 b.tier(*c[:6],9,c[6])
pin=b.finish('PinAlpin')
# Décor permanent bas réellement sombre et ramifié — aucun fût clair ni trace de coupe.
b=B();b.sweep([(0,-.16,0),(-.07,.10,.01),(-.14,.36,0),(.07,.82,.015),(.23,1.15,0)],[.32,.30,.21,.10,.035],7,[3,0,3])
for path in [[(-.08,.13,0),(-.36,.40,-.09),(-.43,.68,-.12)],[(.05,.17,0),(.38,.39,.17),(.52,.63,.17)],[(0,.17,.02),(.08,.38,.35),(.11,.55,.48)]]:
 b.sweep(path,[.145,.09,.04],6,[3,0,3])
for a in [.25,2.4,4.6]:b.sweep([(math.cos(a)*.56,-.075,math.sin(a)*.56),(math.cos(a)*.31,.035,math.sin(a)*.31),(0,.14,0)],[.035,.10,.13],5,[3,0,3])
for c in [(-.32,-.13,.37,.38,.45,1.06,1.3),(.25,.11,.44,.40,.50,1.30,.3),(.02,.38,.35,.32,.32,.93,2.1)]:
 b.tier(*c[:6],8,c[6],deco=True)
deco=b.finish('PinRampant')
# Souche très basse après récolte ; collision retirée nativement.
b=B();b.sweep([(0,-.12,0),(0,.04,0),(0,.098,0)],[.40,.39,.34],9,[0,3,1],cap=2)
for a in [.2,2.35,4.52]:b.sweep([(math.cos(a)*.49,-.10,math.sin(a)*.49),(math.cos(a)*.23,.035,math.sin(a)*.23)],[.045,.085],5,0,cap=2)
b.v=[(x,z,min(y,.099)) for x,z,y in b.v]
stump=b.finish('SoucheAlpine')
# Gisement clair : trois blocs jointifs de fracture naturelle, emprise rayon ≤1.15.
b=B();b.stone(-.32,0,.70,.70,-.16,1.10,9,.2);b.stone(.47,.12,.55,.58,-.16,.74,8,1.1);b.stone(.05,-.54,.56,.45,-.14,.55,7,2.2);rock=b.finish('GisementAlpin')
b=B()
for cx,cz,rx,rz,H in [(-.34,.10,.24,.21,.096),(.18,-.21,.19,.16,.083),(.43,.29,.15,.13,.073)]:
 b.stone(cx,cz,rx,rz,-.075,H,6,.45,depleted=True)
pebbles=b.finish('GisementEpuise')
# Fibre blonde, feuilles repliées et épis lisibles, terre enneigée. Non solide.
b=B()
for k in range(7):
 a=k*math.tau/7+.24;cx=.055*math.cos(a);cz=.055*math.sin(a);H=.365+.055*math.sin(k*3.1);ex=.18*math.cos(a);ez=.18*math.sin(a)
 b.sweep([(cx,-.055,cz),(cx+ex*.24,H*.49,cz+ez*.24),(ex,H,ez)],[.017,.014,.010],5,12,cap=12)
 b.sweep([(ex*.93,H-.013,ez*.93),(ex*1.03,H+.041,ez*1.03),(ex*1.07,H+.066,ez*1.07)],[.027,.041,.018],5,[13,13,14],cap=13)
 if k%2==0:b.leaf((cx,.08,cz),(ex*1.5,.24,ez*1.5),.041,15)
fiber=b.finish('FibreAlpine')
for o in [pin,deco,stump,rock,pebbles,fiber]:o.select_set(True);o.data.calc_loop_triangles();print(o.name,len(o.data.loop_triangles))
bpy.context.view_layer.objects.active=pin;bpy.context.preferences.filepaths.save_version=0
bpy.context.scene.unit_settings.system='METRIC';bpy.context.scene.unit_settings.scale_length=1
bpy.ops.wm.save_as_mainfile(filepath=str(D/'CombeAlpine.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(D/'CombeAlpine.glb'),export_format='GLB',use_selection=True,export_yup=True,export_skins=False,export_animations=False,export_image_format='AUTO')
