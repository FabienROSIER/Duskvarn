"""Revue studio des GLB exacts. blender -b -t 4 -P …/studio.py -- /tmp/sortie"""
import sys,pathlib,math,bpy
from mathutils import Vector
out=pathlib.Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
root=pathlib.Path(__file__).resolve().parents[2]
def v(p):x,y,z=p;return (x,-z,y)
bpy.ops.wm.read_factory_settings(use_empty=True)
for stem in ['carrelet-goulet','contrepoids-goulet']:
 bpy.ops.import_scene.gltf(filepath=str(root/f'src/assets/{stem}.glb'))
bras=bpy.data.objects['Bras']; filet=bpy.data.objects['Filet'];bloc=bpy.data.objects['ContrepoidsRoot']
def mat(n,c):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);return m
def box(n,pos,scale,m):
 bpy.ops.mesh.primitive_cube_add(size=1,location=v(pos));o=bpy.context.object;o.name=n;o.dimensions=v((scale[0],scale[1],-scale[2]));o.data.materials.append(m)
box('eau étalon', (0,-.416,3.8),(14,.14,9),mat('eau',(.10,.24,.25)))
box('coupe du terrain',(0,-.43,-.65),(10,.87,5.7),mat('roche',(.19,.178,.166)))
def camera(p,t):
 bpy.ops.object.camera_add(location=v(p));o=bpy.context.object;o.rotation_euler=(Vector(v(t))-o.location).to_track_quat('-Z','Y').to_euler();o.data.type='ORTHO';o.data.ortho_scale=7.65;bpy.context.scene.camera=o
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=14;scene.cycles.use_denoising=False
scene.render.resolution_x=780;scene.render.resolution_y=480;scene.render.resolution_percentage=100
scene.world=bpy.data.worlds.new('gris marin');scene.world.use_nodes=True;scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.32,.42,.45,1)
scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.6
bpy.ops.object.light_add(type='AREA',location=v((-3,6,1)));ob=bpy.context.object;ob.data.energy=900;ob.data.shape='DISK';ob.data.size=6
ob.rotation_euler=(Vector(v((0,0,2)))-ob.location).to_track_quat('-Z','Y').to_euler()
camera((7.5,7.0,-3.3),(0,.7,2.44))
angles=[('01-leve-vide',-.23,(-1.3,0,.62)),('02-bas-arme',.35,(0,.83,1.18))]
for file,a,loc in angles:
 # Imported Y-up glTF is converted to Blender basis, +X unchanged.
 bras.rotation_mode='XYZ';filet.rotation_mode='XYZ';bras.rotation_euler.x=a;filet.rotation_euler.x=-a;bloc.location=v(loc)
 scene.render.filepath=str(out/(file+'.png'));bpy.ops.render.render(write_still=True)
