"""Ne modifie pas le fichier source. Exécuter sur Scierie.blend déjà sauvegardé."""
import bpy,math
from pathlib import Path
from mathutils import Vector
D=Path(__file__).parent;sc=bpy.context.scene
assert set(sc.objects.keys())=={'Sawmill','Cutter','Lumber'}
assert all(len(o.data.uv_layers)==1 and len(o.material_slots)==1 and o.material_slots[0].material==sc.objects['Cutter'].material_slots[0].material for o in sc.objects)
assert sc.objects['Sawmill'].matrix_world.is_identity and sc.objects['Lumber'].matrix_world.is_identity
assert (sc.objects['Cutter'].location-Vector((0,0,1.55))).length<1e-5 and any(i.packed_file for i in bpy.data.images)
print('SOURCE RÉOUVERTE | 3 objets, pivots, UV et atlas JPEG embarqué confirmés.')
def light(name,loc,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color
    a=bpy.data.objects.new(name,d);sc.collection.objects.link(a);a.location=loc
    a.rotation_euler=(Vector((0,0,1))-a.location).to_track_quat('-Z','Y').to_euler()
light('Sel',(-3,-4,4.6),400,4,(1,.86,.72));light('Ciel',(3,-1,3.8),245,4,(.85,.94,1));light('Revers',(1,2.4,4.2),320,2.8,(1,.82,.59))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.045));g=bpy.context.object
ma=bpy.data.materials.new('Studio');ma.diffuse_color=(.083,.097,.083,1);g.data.materials.append(ma)
sc.world=bpy.data.worlds.new('Brise');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.5
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=False
sc.render.resolution_x=560;sc.render.resolution_y=496;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX'
for name,loc,stack,angle in [('iso-vide',(2.4,-5.7,3.35),False,0),('iso-debit',(2.4,-5.7,3.35),True,.38),('face',(0,-6,1.2),False,0),('profil',(6,-.33,1.72),False,0)]:
    sc.objects['Lumber'].hide_render=not stack;sc.objects['Cutter'].rotation_euler.y=angle
    ob.location=loc;ob.rotation_euler=(Vector((0,0,1.045))-ob.location).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=3.10
    sc.render.filepath=str(D/'proof'/('scierie-'+name+'.png'));bpy.ops.render.render(write_still=True)
