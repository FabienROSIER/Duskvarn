from pathlib import Path
import math,sys,bpy
from mathutils import Vector
D=Path(sys.argv[sys.argv.index('--')+1]);sc=bpy.context.scene
parts=[sc.objects[name] for name in ['hull','port','starboard']]
for o in parts:o.location=(0,0,.12)
for side,o in zip((-1,1),parts[1:]):
    o.location=(side*.66,.22,.516);o.rotation_euler=(0,-side*.04,side*.14)
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.28));ground=bpy.context.object
mat=bpy.data.materials.new('Studio');mat.diffuse_color=(.075,.35,.37,1);ground.data.materials.append(mat)
sc.world=bpy.data.worlds.new('Brise');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.5
for loc,energy in [((-3,-4.8,5.2),690),((2,3.8,5.1),410)]:
    d=bpy.data.lights.new('area','AREA');d.energy=energy;d.shape='DISK';d.size=5
    a=bpy.data.objects.new('area',d);sc.collection.objects.link(a);a.location=loc;a.rotation_euler=(-a.location).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=4;sc.cycles.use_denoising=False;sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX'
for name,w,h,loc,zoom in [('portrait',320,480,(6,-7.2,15),34),('portrait-retour',320,480,(-6,7.2,15),34),('paysage',844,390,(6,-7.2,15),48),('detail',320,320,(6,-7.2,15),5.5)]:
    sc.render.resolution_x=w;sc.render.resolution_y=h
    ob.location=loc;ob.rotation_euler=(Vector((0,0,.3))-ob.location).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=zoom
    sc.render.filepath=str(D/(name+'.png'));bpy.ops.render.render(write_still=True)
