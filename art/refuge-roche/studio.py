"""Contrôle du fichier livré réouvert ; n'enregistre pas la scène de revue."""
import bpy
from pathlib import Path
from mathutils import Vector
D=Path(__file__).parent;sc=bpy.context.scene
names={'RefugeBody','RefugeOverhang'}
assert set(sc.objects.keys())==names
assert all(o.matrix_world.is_identity and len(o.data.uv_layers)==1 and len(o.material_slots)==1 and o.material_slots[0].material==sc.objects['RefugeBody'].material_slots[0].material for o in sc.objects)
assert any(i.packed_file for i in bpy.data.images)
print('SOURCE RÉOUVERTE | soubassement et dalle, UV et atlas JPEG embarqué confirmés.')
def light(name,loc,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color
    a=bpy.data.objects.new(name,d);sc.collection.objects.link(a);a.location=loc
    a.rotation_euler=(Vector((0,.5,1.3))-a.location).to_track_quat('-Z','Y').to_euler()
light('Sel',(-3,-6,7.6),590,4,(1,.86,.72));light('Ciel',(3,-1,5.2),320,4,(.85,.94,1));light('Revers',(1,2.4,6.2),390,2.8,(1,.82,.59))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.045));g=bpy.context.object
ma=bpy.data.materials.new('Studio');ma.diffuse_color=(.083,.097,.083,1);g.data.materials.append(ma)
sc.world=bpy.data.worlds.new('Brise');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.5
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=False
sc.render.resolution_x=720;sc.render.resolution_y=480;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX'
for name,loc,scale in [('iso',(2.4,-5.7,5.5),6.6),('face',(0,-7,2.38),6.44),('dalle-ouverte',(2.4,-5.7,5.5),6.6)]:
    sc.objects['RefugeOverhang'].hide_render=name.endswith('ouverte')
    ob.location=loc;ob.rotation_euler=(Vector((0,.55,1.1))-ob.location).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=scale
    sc.render.filepath=str(D/'proof'/('refuge-'+name+'.png'));bpy.ops.render.render(write_still=True)
