"""Vérifie et rend la source livrée, sans la réenregistrer."""
import bpy
from pathlib import Path
from mathutils import Vector
D=Path(__file__).parent;sc=bpy.context.scene
names={'UpperFrame','UpperWheel','LowerFrame','LowerDrum','LowerCrank'}
assert set(sc.objects.keys())==names
assert all(len(o.data.uv_layers)==1 and len(o.material_slots)==1 and o.material_slots[0].material==sc.objects['UpperFrame'].material_slots[0].material for o in sc.objects)
assert any(i.packed_file for i in bpy.data.images)
print('SOURCE RÉOUVERTE | deux bâtis, trois axes, UV et atlas JPEG embarqué confirmés.')
def light(name,loc,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color
    a=bpy.data.objects.new(name,d);sc.collection.objects.link(a);a.location=loc
    a.rotation_euler=(Vector((0,0,1.3))-a.location).to_track_quat('-Z','Y').to_euler()
light('Sel',(3,-4.7,5.6),430,4,(1,.86,.72));light('Ciel',(-2,-1,4.2),250,4,(.85,.94,1));light('Revers',(1,2.4,4.2),320,2.8,(1,.82,.59))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.045));g=bpy.context.object
ma=bpy.data.materials.new('Studio');ma.diffuse_color=(.083,.097,.083,1);g.data.materials.append(ma)
sc.world=bpy.data.worlds.new('Brise');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.5
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=False
sc.render.resolution_x=680;sc.render.resolution_y=550;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX'
for name,loc,scale in [('iso',(4,-6,4.5),4.6),('face',(0,-6,3),4.8),('dos',(-4.2,5.4,3.8),4.8)]:
    ob.location=loc;ob.rotation_euler=(Vector((-.38,0,1.20))-ob.location).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=scale
    sc.render.filepath=str(D/'proof'/('stations-'+name+'.png'));bpy.ops.render.render(write_still=True)
