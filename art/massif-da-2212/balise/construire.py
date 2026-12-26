"""Planche 03 préexistante: balise côtière ocre de 2.60 m. Blender 4.3.2."""
import bpy,math
from pathlib import Path
out=Path(__file__).parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*c,1);return m
wood=mat('Bois brun',(.25,.15,.085));ochre=mat('Ocre mat',(.62,.27,.09));ivory=mat('Pointe ivoire',(.79,.78,.62));rope=mat('Corde sèche',(.53,.40,.22))
def box(n,p,s,m):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.name=n;o.dimensions=s;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m);return o
def cyl(n,z,r,d,m):
 bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=r,depth=d,location=(0,0,z));o=bpy.context.object;o.name=n;o.data.materials.append(m);return o
pieces=[cyl('Mât',1.25,.095,2.50,wood),cyl('Chapeau',2.55,.13,.10,wood),box('Panneau vers mer',(0,-.106,1.98),(.52,.05,.79),ochre),box('Panneau vers terre',(0,.106,1.98),(.52,.05,.79),ochre)]
for side in [-1,1]:
 me=bpy.data.meshes.new('Pointe');p=[(-.16,side*.132,2.17),(.16,side*.132,2.17),(0,side*.132,1.90)];me.from_pydata(p,[],[(0,1,2)] if side==1 else [(0,2,1)]);o=bpy.data.objects.new('Pointe ivoire',me);bpy.context.collection.objects.link(o);o.data.materials.append(ivory);pieces.append(o)
for i in range(3):pieces.append(cyl('Ligature',1.49+i*.043,.111,.032,rope))
bpy.ops.object.select_all(action='DESELECT')
for o in pieces:o.select_set(True)
bpy.context.view_layer.objects.active=pieces[0];bpy.ops.object.join();o=bpy.context.object;o.name='BaliseCotiere';bpy.context.scene.cursor.location=(0,0,0);bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
# Shared painted original pigment atlas from the board palette (not source imagery).
import random
palette=[wood,ochre,ivory,rope];img=bpy.data.images.new('Balise pigments',width=128,height=64,alpha=False);pix=[];random.seed(4)
for y in range(64):
 for x in range(128):
  i=x//32;c=palette[i].diffuse_color;v=.93+.10*random.random()+.026*math.sin(y*.2+x*.05)
  pix.extend([min(1,k*v) for k in c[:3]]+[1])
img.pixels=pix;img.filepath_raw=str(out/'balise-pigments.png');img.file_format='PNG';img.save();img.pack()
while len(o.data.uv_layers):o.data.uv_layers.remove(o.data.uv_layers[0])
uv=o.data.uv_layers.new(name='Atlas')
for face in o.data.polygons:
 i=palette.index(o.data.materials[face.material_index])
 for l in face.loop_indices:
  co=o.data.vertices[o.data.loops[l].vertex_index].co;uv.data[l].uv=((i*32+2+((co.x+co.y+.9)%1)*28)/128,(3+(co.z/2.6)*58)/64)
 face.material_index=0
o.data.materials.clear();m=mat('Pigments balise',(.7,.7,.7));nodes=m.node_tree.nodes;t=nodes.new('ShaderNodeTexImage');t.image=img;m.node_tree.links.new(t.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color']);o.data.materials.append(m);uv.active_render=True
bpy.ops.wm.save_as_mainfile(filepath=str(out/'BaliseCotiere.blend'),compress=True);bpy.ops.export_scene.gltf(filepath=str(out/'BaliseCotiere.glb'),export_format='GLB',export_apply=True,export_yup=True)
