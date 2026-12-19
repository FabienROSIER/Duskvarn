"""Réouvrir le .blend livré et montrer les vrais états (pas de sauvegarde de la scène de cadrage)."""
from pathlib import Path
import math
import bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
sc=bpy.context.scene
names=['Bed','GrowFlax','GrowBerries','RipeBerries']
assert set(sc.objects.keys())==set(names)
assert len({sc.objects[n].active_material.name for n in names})==1
for n in names:
    ob=sc.objects[n]
    assert ob.matrix_world.is_identity and len(ob.data.uv_layers)==1 and len(ob.data.materials)==1
    ob.data.calc_loop_triangles()
    print('REOPEN',n, len(ob.data.loop_triangles))
assert any(im.packed_file for im in bpy.data.images)
def lamp(name,loc,at,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color
    a=bpy.data.objects.new(name,d);sc.collection.objects.link(a);a.location=loc
    a.rotation_euler=(Vector(at)-a.location).to_track_quat('-Z','Y').to_euler()
lamp('Ciel',(-3,-4,7),(0,0,0),680,7,(1,.91,.77))
lamp('Large',(3,-1,5),(0,0,.4),420,5,(.86,.94,1))
lamp('Rasant',(0,4,4),(0,0,.4),255,4,(1,.88,.62))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.015))
g=bpy.context.object;mat=bpy.data.materials.new('Vert du studio');mat.diffuse_color=(.081,.098,.066,1);g.data.materials.append(mat)
sc.world=bpy.data.worlds.new('Olivier');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.55
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=False
sc.render.resolution_x=670;sc.render.resolution_y=480;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX'
ob.location=(2.65,-4.8,4.2);ob.rotation_euler=(Vector((0,0,.41))-ob.location).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=2.86
for name,flax,berries,ripe,scale in [('vide',False,False,False,1),('lin',True,False,False,1),('baies',False,True,True,1),('germes',False,True,False,.12)]:
    for m,show in zip(names,[True,flax,berries,ripe]):
        actor=sc.objects[m];actor.hide_set(not show);actor.hide_render=not show
        if m!='Bed':actor.location.z=.31;actor.scale.z=scale
    sc.render.filepath=str(D/'preuves'/('potager-'+name+'.png'));bpy.ops.render.render(write_still=True)
