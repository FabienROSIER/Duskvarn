"""Revue du .blend livré réouvert ; les attaches Three ne sont pas modifiées."""
from pathlib import Path
import math,sys,bpy
from mathutils import Vector
D=Path(sys.argv[sys.argv.index('--')+1]).resolve();sc=bpy.context.scene
parts=[sc.objects[name] for name in ['hull','port','starboard']]
assert sc.objects.keys()==['hull','port','starboard'] or set(sc.objects.keys())=={o.name for o in parts}
assert all(o.data.uv_layers.get('Atlas') and len(o.material_slots)==1 and o.material_slots[0].material==parts[0].material_slots[0].material for o in parts)
assert any(i.packed_file for i in bpy.data.images)
for o in parts:o.location=(0,0,.12)
for side,o in zip((-1,1),parts[1:]):
    o.location=(side*.66,.22,.516);o.rotation_euler=(0,-side*.04,side*.14)
def lamp(name,loc,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color
    a=bpy.data.objects.new(name,d);sc.collection.objects.link(a);a.location=loc
    a.rotation_euler=(-a.location).to_track_quat('-Z','Y').to_euler()
lamp('Soleil',(-3,-4.8,5.2),690,5,(1,.88,.72));lamp('Ciel',(2,3.8,5.1),410,5,(.85,.94,1))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.28));ground=bpy.context.object
mat=bpy.data.materials.new('Studio');mat.diffuse_color=(.078,.123,.114,1);ground.data.materials.append(mat)
sc.world=bpy.data.worlds.new('Brise');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.5
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=6;sc.cycles.use_denoising=False
sc.render.resolution_x=850;sc.render.resolution_y=480;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX'
for name,loc,zoom in [('iso',(6,-7.2,5.1),5.75),('assise',(3.7,2.1,5.0),5.2),('profil',(8.5,-1.7,1.05),4.8)]:
    ob.location=loc;ob.rotation_euler=(Vector((0,0,.29))-ob.location).to_track_quat('-Z','Y').to_euler()
    cam.ortho_scale=zoom;sc.render.filepath=str(D/('canot-studio-'+name+'.png'));bpy.ops.render.render(write_still=True)
print('SOURCE RÉOUVERTE | solives, lisses et avirons texturés ; atlas intégré.')
