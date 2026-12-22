"""Aulnaie, trois ouvrages natifs. Blender 4.3.2, source d'après planche-ouvrages.svg.
Units: factory Blender X=local X, Y=-local Z, Z=local Y (glTF).
"""
import bpy,math
from pathlib import Path
out=Path(__file__).parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
m=bpy.data.materials.new('Aulnaie — bois d’estran');m.use_nodes=True;m.diffuse_color=(.42,.3,.2,1);nodes=m.node_tree.nodes;t=nodes.new('ShaderNodeTexImage');img=bpy.data.images.load(str(out/'aulnaie-web.jpg'));img.pack();t.image=img;m.node_tree.links.new(t.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color']);nodes.get('Principled BSDF').inputs['Roughness'].default_value=.96
class B:
 def __init__(self):self.vertices=[];self.faces=[];self.uvs=[]
 def prism(self,x0,x1,z0,z1,top,depth,matgrain,endgrain=6,grain='z',bottom=None,sidegrain=None,vertical=False):
  # closed plank with exact edges. Adjacent seam only shares boundary, no overlapping top.
  # Native (x,y,z) corners; Blender convert (x,-z,y), a right-handed mapping.
  cross=[(x0,z0),(x0,z1),(x1,z1),(x1,z0)]
  actual=[(x,top(z),z) for x,z in cross]+[(x,top(z)-depth if bottom is None else bottom,z) for x,z in cross]
  verts=[(x,-z,y) for x,y,z in actual]
  off=len(self.vertices);self.vertices.extend(verts)
  faces=[(0,1,2,3),(7,6,5,4),(3,2,6,7),(1,0,4,5),(0,3,7,4),(2,1,5,6)]
  # Different pigment for end grain / moistened underside; one atlas for entire mesh.
  materials=[matgrain,sidegrain if sidegrain is not None else 7,
    (sidegrain if sidegrain is not None else matgrain) if grain=='z' else endgrain,
    (sidegrain if sidegrain is not None else matgrain) if grain=='z' else endgrain,
    endgrain if grain=='z' else (sidegrain if sidegrain is not None else matgrain),
    endgrain if grain=='z' else (sidegrain if sidegrain is not None else matgrain)]
  if vertical:materials=[6,7,*([matgrain]*4)]
  for face,mat in zip(faces,materials):
   self.faces.append(tuple(off+i for i in face))
   # Full plank U runs along grain independent of world orientation; side faces preserve vertical direction.
   coords=[]
   for i in face:
    x,y,z=actual[i];u=(z-z0)/(z1-z0) if grain=='z' else (x-x0)/(x1-x0);v=(x-x0)/(x1-x0) if grain=='z' else (z-z0)/(z1-z0)
    if vertical and face not in [faces[0],faces[1]]:
     u=1 if i<4 else 0;v=(x-x0)/(x1-x0) if face in [faces[4],faces[5]] else (z-z0)/(z1-z0)
    elif face not in [faces[0],faces[1]]:
     v=1 if i<4 else 0
     if mat==endgrain:u=(x-x0)/(x1-x0) if grain=='z' else (z-z0)/(z1-z0)
    coords.append(((mat%4*128+4+u*120)/512,(mat//4*128+4+v*120)/512))
   self.uvs.append(coords)
 def finish(self,name):
  me=bpy.data.meshes.new(name);me.from_pydata(self.vertices,[],self.faces);me.validate();me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(m);uv=me.uv_layers.new(name='Atlas')
  for poly,coords in zip(me.polygons,self.uvs):
   for j,loopi in enumerate(poly.loop_indices):uv.data[loopi].uv=coords[j]
  o['reference']='planche-ouvrages.svg';o['contract']='Dimensions natives, pas de collision ou interaction ajoutée';return o
def deck(name,length,depth,kind,prox):
 b=B();n=math.ceil(length/.56)
 for i in range(n):
  a=-length/2+length*i/n;e=-length/2+length*(i+1)/n;c=e-(0 if i==n-1 else .026)
  mat=8+i%3 if kind=='claie' else (13 if i in prox else i%5)
  b.prism(a,c,-depth/2,depth/2,lambda z:0,.17,mat,grain='z')
  if c<e:b.prism(c,e,-depth/2,depth/2,lambda z:-.004,.166,5,grain='z',sidegrain=5)
 return b.finish(name)
# Pivot at native wearing surface, center XZ; right/left proximity band opposite.
deck('DigueOseraie',17,2.8,'digue',[29,30])
deck('DigueMare',15,2.8,'digue',[0,1])
deck('ClaieCouchee',16.2,2.1,'claie',[])
# Upright module exact width and thickness, unit local y. Place from native bottom to 1.43; feet not baked.
b=B();b.prism(-.055,.055,-.07,.07,lambda z:1,1,12,grain='z',sidegrain=11,vertical=True);b.finish('ClaieMontantUnit')
# Rails along local X. Unit length and fixed transverse section. Top pivot at 1.45.
b=B();b.prism(-.5,.5,-.075,.075,lambda z:0,.092,11,grain='x',sidegrain=7);b.finish('ClaieLisseHauteUnit')
# Lower rail pivot at starting base height. Local Y0.. .075; terrain slope applied per local x by renderer.
b=B();b.prism(-.5,.5,-.049,.049,lambda z:.075,.075,11,grain='x',sidegrain=7);b.finish('ClaieLisseBasseUnit')
# Pontoon top local 0 at actual land, -0.19 at berth. Pivot at land center X; supports exact from native.
b=B();span=4.95;n=12;top=lambda z:-.19*z/span
for i in range(n):
 a=span*i/n;e=span*(i+1)/n;c=e-(0 if i==n-1 else .023)
 mat=14 if i==n-1 else i%5
 b.prism(-1.1,1.1,a,c,top,.14,mat,grain='x')
 if c<e:b.prism(-1.1,1.1,c,e,lambda z:top(z)-.004,.136,5,grain='x',sidegrain=5)
for z in [.28,1.85,4.60]:
 for x in [-.85,.85]:
  y=top(z)-.025
  b.prism(x-.08,x+.08,z-.08,z+.08,lambda _:y,0,12,bottom=-1.108,grain='x',sidegrain=12,vertical=True)
b.finish('PontonVeillemer')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'OuvragesAulnaie.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'OuvragesAulnaie.glb'),export_format='GLB',export_apply=True,export_yup=True)
