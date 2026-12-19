"""Rouvre la source et cadre les trois ressources, sans modifier la scène d’auteur."""
from pathlib import Path
import math,os
import bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
OUT=Path(os.environ.get('DUSKVARN_ART_OUT',D))
sc=bpy.context.scene
names=['logs','reeds','rocks']
assert set(sc.objects.keys())==set(names)
assert any(i.packed_file for i in bpy.data.images)
assert len({sc.objects[n].active_material.name for n in names})==1
for n,x,tri in zip(names,[-2.08,0,2.1],[564,476,549]):
    o=sc.objects[n]
    assert o.matrix_world.is_identity and len(o.data.uv_layers)==1
    o.data.calc_loop_triangles();assert len(o.data.loop_triangles)==tri
    o.location=(x,0,0)
    print('FICHIER RÉOUVERT',n,tri)
def lamp(name,loc,at,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color
    a=bpy.data.objects.new(name,d);sc.collection.objects.link(a);a.location=loc
    a.rotation_euler=(Vector(at)-a.location).to_track_quat('-Z','Y').to_euler()
lamp('Ciel',(-2,-3,6),(0,0,.2),640,5,(1,.92,.79))
lamp('Large',(3,-1,4.2),(0,0,.2),320,5,(.86,.94,1))
lamp('Rasant',(0,4,4),(0,0,.2),360,4,(1,.87,.61))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,0))
g=bpy.context.object;mat=bpy.data.materials.new('Vert du studio');mat.diffuse_color=(.075,.088,.064,1);g.data.materials.append(mat)
sc.world=bpy.data.worlds.new('Lueur');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.55
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=False
sc.render.resolution_x=850;sc.render.resolution_y=480;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX'
for face,loc,scale in [('3q',(2.7,-8.5,5.6),6.6),('jeu',(1.5,-7.0,7.0),7.2)]:
    ob.location=loc;ob.rotation_euler=(Vector((0,0,.48))-ob.location).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=scale
    sc.render.filepath=str(OUT/('ressources-studio-'+face+'.png'));bpy.ops.render.render(write_still=True)
