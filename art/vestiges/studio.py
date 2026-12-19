"""Contrôle réouverture et rendu des six pièces, sans réécrire la source."""
from pathlib import Path
import math,os
import bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
OUT=Path(os.environ.get('DUSKVARN_ART_OUT',D))
sc=bpy.context.scene
names=['Ashlar','Lintel','SplitRock','Slab','Cap','Chip']
assert len(sc.objects)==6 and set(sc.objects.keys())==set(names)
assert any(i.packed_file for i in bpy.data.images)
assert len({sc.objects[n].active_material.name for n in names})==1
for n,x,y,scale in zip(names,[-2.35,0,2.4,-2.35,0,2.4],[-1.11,-1.11,-1.11,1.08,1.08,1.08],
        [(1.13,1.09,.77),(1.54,1.0,.62),(.68,.57,.60),(1.28,1.14,.295),(.83,.62,.44),(.67,.52,.33)]):
    o=sc.objects[n]
    assert o.matrix_world.is_identity and len(o.data.uv_layers)==1
    o.data.calc_loop_triangles()
    print('FICHIER RÉOUVERT',n,len(o.data.loop_triangles))
    o.scale=scale;o.location=(x,y,-min(v.co.z for v in o.data.vertices)*scale[2])
def lamp(name,loc,at,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color
    a=bpy.data.objects.new(name,d);sc.collection.objects.link(a);a.location=loc
    a.rotation_euler=(Vector(at)-a.location).to_track_quat('-Z','Y').to_euler()
lamp('Ciel',(-2,-3,6),(0,0,.2),670,5,(1,.92,.79))
lamp('Large',(3,-1,4.2),(0,0,.2),360,5,(.86,.94,1))
lamp('Rasant',(0,4,4),(0,0,.2),390,4,(1,.87,.61))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.008))
g=bpy.context.object;mat=bpy.data.materials.new('Vert du studio');mat.diffuse_color=(.075,.088,.064,1);g.data.materials.append(mat)
sc.world=bpy.data.worlds.new('Lueur');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.55
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=False
sc.render.resolution_x=850;sc.render.resolution_y=550;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX'
for face,loc,scale in [('3q',(3.6,-7.2,6.6),7.8),('dessus',(.003,-.1,10.1),7.7)]:
    ob.location=loc;ob.rotation_euler=(Vector((0,0,.20))-ob.location).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=scale
    sc.render.filepath=str(OUT/('vestiges-studio-'+face+'.png'));bpy.ops.render.render(write_still=True)
