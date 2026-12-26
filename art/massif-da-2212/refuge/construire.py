"""Refuge alpin : étude de planche 02, source Blender éditable. Aucune géométrie runtime créée."""
import bpy, math, random, os
from mathutils import Vector
from pathlib import Path
out=Path(__file__).parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
random.seed(72)
def mat(name,c):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*c,1);m.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.94;return m
stone=[mat('Ardoise '+str(i),c) for i,c in enumerate([(0.21,.27,.29),(.28,.35,.36),(.33,.40,.405),(.40,.44,.435),(.18,.22,.24)])]
ochre=mat('Liseré miel',(.56,.36,.15));ice=mat('Neige soufflée',(.74,.82,.80))
def cube(name,center,size,m,bev=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=center);o=bpy.context.object;o.name=name;o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if bev:
  mod=o.modifiers.new('Cassure courte','BEVEL');mod.width=bev;mod.segments=1;mod.affect='EDGES';bpy.ops.object.modifier_apply(modifier=mod.name)
 return o
def join(objs,name):
 bpy.ops.object.select_all(action='DESELECT')
 for o in objs:o.select_set(True)
 bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.join();o=bpy.context.object;o.name=name;bpy.context.scene.cursor.location=(0,0,0);bpy.ops.object.origin_set(type='ORIGIN_CURSOR');return o
# Unit wall: X long, Blender +Z up, local Y thickness, solid continuous core.
pieces=[cube('noyau continu', (0,0,.5),(.994,.83,1),stone[4])]
for row in range(5):
 n=5 if row%2==0 else 6
 for i in range(n):
  l=-.5+i/n+.008;r=-.5+(i+1)/n-.008;h=.2-.014
  # Interlocking staggered dark mortar strips; each ashlar has polygon chamfer.
  y=.008*random.uniform(-1,1);z=(row+.5)/5
  pieces.append(cube('moellon',((l+r)/2,y,z),(r-l,.972-2*abs(y),h),random.choice(stone[:4]),.012))
wall=join(pieces,'RefugeAlpinWallUnit')
# Roof unit X/Y rectangle 1m; actual height metres, anchor underside at 0.
parts=[cube('dalle continue',(0,0,.085),(1,1,.17),stone[1]),cube('front ocre',(0,-.483,.065),(.98,.024,.055),ochre)]
# Shallow plates and dust snow break straight edge while remaining in roof footprint.
for i in range(4):
 for j in range(3):
  x=-.375+i*.25;y=-1/3+j/3
  parts.append(cube('dalle schiste',(x,y,.18),(.242,.323,.042),random.choice(stone[:3]),.009))
for i,j in [(0,2),(1,2),(2,2),(3,2),(0,1),(3,1)]:
 x=-.375+i*.25;y=-1/3+j/3
 parts.append(cube('neige dessus',(x,y,.211),(.215,.27,.024),ice,.008))
roof=join(parts,'RefugeAlpinRoofUnit')
# Bake a painted original pigment atlas. Seven material swatches arranged in 4x2;
# controlled mottled slate, pale chalk linework, grain. One shared draw material.
palette=[*stone,ochre,ice]
atlas=bpy.data.images.new('RefugeAlpin pigments',width=256,height=128,alpha=False)
pix=[];random.seed(81)
for y in range(128):
 for x in range(256):
  i=min(len(palette)-1,(y//64)*4+x//64);c=palette[i].diffuse_color
  localx=x%64;localy=y%64
  grain=.91+.13*random.random()+.028*math.sin(localx*.32+localy*.11)
  if i<5 and (localx+localy*3)%43==0:grain+=.085
  if i==5:grain+=.03*math.sin(localy*.65)
  pix.extend([min(1,max(0,k*grain)) for k in c[:3]]+[1])
atlas.pixels=pix;atlas.filepath_raw=str(out/'refuge-pigments.png');atlas.file_format='PNG';atlas.save();atlas.pack()
paint=mat('Atlas pigments original',(.7,.7,.7));nodes=paint.node_tree.nodes;im=nodes.new('ShaderNodeTexImage');im.image=atlas;paint.node_tree.links.new(im.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
for o in [wall,roof]:
 while len(o.data.uv_layers):o.data.uv_layers.remove(o.data.uv_layers[0])
 uv=o.data.uv_layers.new(name='Atlas')
 for poly in o.data.polygons:
  old=o.data.materials[poly.material_index];i=palette.index(old)
  for loopi in poly.loop_indices:
   co=o.data.vertices[o.data.loops[loopi].vertex_index].co
   u=(co.x*.73+co.y*.31+.8)%1;v=(co.z*.83+co.y*.21+.4)%1
   uv.data[loopi].uv=((i%4*64+4+u*56)/256,(i//4*64+4+v*56)/128)
  poly.material_index=0
 o.data.materials.clear();o.data.materials.append(paint)
 o.data.uv_layers.active=uv;uv.active_render=True

for o in [wall,roof]:
 for poly in o.data.polygons:poly.use_smooth=False
 # separate editable material slots retained; mesh photos and original board are sources, not textures
 o['reference']='../planche-02-refuges.svg'
 o['gabarit']='unit: XZ glTF ±0.5; wall Y0..1, roof Y0..0.223; no extra collision'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'RefugeAlpin.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'RefugeAlpin.glb'),export_format='GLB',export_apply=True,export_yup=True,export_materials='EXPORT')
print('BUDGET',[(o.name,len(o.data.vertices),len(o.data.polygons)) for o in [wall,roof]])
