"""Original models from planche-cite.svg. Blender 4.3.2, named pivots, glTF +Y up, +Z forward."""
import bpy,math,random
from pathlib import Path
out=Path(__file__).parent
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
palette=[(147,109,66),(169,132,82),(69,82,73),(171,164,134),(180,126,56),(105,107,91),(145,143,122),(199,153,75)]
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*(x/255 for x in c),1);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=m.diffuse_color;return m
mats=[mat(str(i),c) for i,c in enumerate(palette)]
def cube(n,p,size,i,bev=0,rot=0):
 bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.name=n;o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler.z=rot;bpy.ops.object.transform_apply(location=False,rotation=True,scale=False);o.data.materials.append(mats[i])
 if bev:
  mod=o.modifiers.new('Cassure courte','BEVEL');mod.width=bev;mod.segments=1;mod.affect='EDGES';bpy.ops.object.modifier_apply(modifier=mod.name)
 return o
def cyl(n,p,r,d,i,axis='z',verts=10):
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=d,location=p);o=bpy.context.object;o.name=n
 if axis=='y':o.rotation_euler.x=math.pi/2
 elif axis=='x':o.rotation_euler.y=math.pi/2
 bpy.ops.object.transform_apply(location=False,rotation=True,scale=False);o.data.materials.append(mats[i]);return o
def join(parts,n):
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();o=bpy.context.object;o.name=n;bpy.context.scene.cursor.location=(0,0,0);bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
 return o
# Caisson pivot exact centre du volume, X long. Keep old limits 7.77 × 2.42, y=-.42..+.415.
parts=[cube('caisson étanche',(0,0,-.045),(7.73,2.29,.61),0,.025)]
# Long flush planks. The top plane is 0.35m, no steps or false railings.
for i in range(8):
 center=-1.15+(i+.5)*2.30/8
 parts.append(cube('planche longitudinale',(0,center,.32),(7.75,2.30/8-.012,.060),i%2,.007))
for s in [-1,1]:
 parts.append(cube('bord humide',(0,s*1.13,-.17),(7.77,.16,.50),2,.012))
 parts.append(cube('rives bois',(0,s*1.08,-.075),(7.73,.12,.19),1,.008))
for x in [-3.72,3.72]:
 parts.append(cube('renfort bout',(x,0,.13),(.18,2.33,.10),2,.008))
# Three distinctive iron straps, actual previous top .415. Bolt heads within same total footprint.
for x in [-2.7,0,2.7]:
 parts.append(cube('traverse ferrée',(x,0,.35),(.18,2.34,.13),3,.012))
 for y in [-.98,-.44,.44,.98]:
  parts.append(cyl('rivure',(x,y,.408),.028,.014,5,verts=8))
caisson=join(parts,'CiteCaisson')
# Ring pivot at original local center (world y2.175), bottom support at y-.86.
# Torus default plane XY in Blender; rotate to XZ so glTF visible in XY plane.
bpy.ops.mesh.primitive_torus_add(major_segments=24,minor_segments=8,major_radius=.45,minor_radius=.08,location=(0,0,0),rotation=(math.pi/2,0,0))
r=bpy.context.object;r.name='anneau ouvert';bpy.ops.object.transform_apply(location=False,rotation=True,scale=False);r.data.materials.append(mats[4]);r.data.materials.append(mats[7])
for p in r.data.polygons:
 if p.center.z>.24 and p.index%4!=0:p.material_index=1
foot=cube('socle pierre',(0,0,-.695),(.52,.41,.33),5,.015);ring=join([r,foot],'CiteAnneauAppui')
# Broken support, distinct rough silhouette, bounds x±.52,z±.23,y0.. .895.
def shard(n,x,y,z,sx,sy,sz,i,lean=.05):
 # low poly irregular sloped fracture, no extra projection beyond the source bounding rect
 v=[(x+u*sx/2,y+v*sy/2,z) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 v += [(x+u*sx/2*(.86 if u>0 else .94)+lean*sz,y+v*sy/2*.86,z+sz*(.90 if u>0 else 1)) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]]
 me=bpy.data.meshes.new(n);me.from_pydata(v,[],[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]);me.update();o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);o.data.materials.append(mats[i]);return o
wall=join([cube('socle', (0,0,.17),(1.04,.46,.34),5,.018),shard('moellon gauche',-.28,0,.29,.38,.38,.50,6,-.015),shard('moellon droite',.31,0,.255,.37,.38,.31,6,.01),shard('éclat haut',-.36,0,.685,.22,.33,.21,5,.015)],'CiteMuretAppui')
# Treuil pivot world x34,z9.31*sign,y1.25. Existing overall max height .79.
parts=[cube('socle',(0,0,.27),(.86,.69,.54),5,.018),cube('châssis bois',(0,0,.55),(.78,.68,.12),2,.012)]
parts.append(cyl('tambour',(0,0,.66),.12,.48,4,axis='x',verts=12))
for x in [-.262,.262]:
 parts.append(cyl('flasque',(x,0,.66),.13,.052,3,axis='x',verts=12))
parts.append(cyl('manivelle',(.325,0,.66),.085,.06,4,axis='x',verts=10))
# poignée basse à l'intérieur du gabarit; no extra animated or gameplay state
parts.append(cube('manivelle visible',(.327,-.135,.678),(.095,.28,.078),4,.012))
parts.append(cube('poignée',(.365,-.262,.712),(.10,.105,.10),1,.015))
winch=join(parts,'CiteTreuilAppui')
# Shared atlas, one material/primitive per model. XY mapping by dominant face axes, no tile spill.
img=bpy.data.images.load(str(out/'cite-web.jpg'));img.pack()
paint=mat('Cité — pigments originaux',(170,155,128));nodes=paint.node_tree.nodes;im=nodes.new('ShaderNodeTexImage');im.image=img;paint.node_tree.links.new(im.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color']);nodes.get('Principled BSDF').inputs['Roughness'].default_value=.94
for o in [caisson,ring,wall,winch]:
 while len(o.data.uv_layers):o.data.uv_layers.remove(o.data.uv_layers[0])
 uv=o.data.uv_layers.new(name='Atlas')
 for face in o.data.polygons:
  i=mats.index(o.data.materials[face.material_index]);n=face.normal
  for loopi in face.loop_indices:
   co=o.data.vertices[o.data.loops[loopi].vertex_index].co
   if o==caisson:
    # coherent grain along seven metres. Top tiles use whole face span, seams in mesh.
    u=(co.x/7.77+.5);v=(co.y/2.42+.5) if abs(n.z)>.5 else (co.z+.42)/.835
   else:
    u=(co.x*.69+co.y*.24+.5)%1;v=(co.z*.72+co.y*.32+.5)%1
   uv.data[loopi].uv=((i%4*128+4+max(0,min(1,u))*120)/512,(i//4*128+4+max(0,min(1,v))*120)/256)
  face.material_index=0
 o.data.materials.clear();o.data.materials.append(paint);uv.active_render=True
 o['source_board']='../planche-cite.svg';o['mesh_contract']='No gameplay change, native pivot'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'CiteOuvrage.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'CiteOuvrage.glb'),export_format='GLB',export_apply=True,export_yup=True)
