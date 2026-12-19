"""Revue du .blend livré réouvert ; lumière de studio seulement, aucune flamme."""
from pathlib import Path
import sys,bpy
from mathutils import Vector
D=Path(sys.argv[sys.argv.index('--')+1]).resolve();sc=bpy.context.scene
o=sc.objects['Hearth']
assert list(sc.objects.keys())==['Hearth']
assert o.data.uv_layers.get('Atlas') and len(o.material_slots)==1 and any(i.packed_file for i in bpy.data.images)
assert tuple(o.location)==(0,0,0)
def lamp(name,loc,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color
    a=bpy.data.objects.new(name,d);sc.collection.objects.link(a);a.location=loc
    a.rotation_euler=(-a.location).to_track_quat('-Z','Y').to_euler()
lamp('Jour studio',(-2,-3.3,4.6),610,4,(1,.91,.83));lamp('Ciel',(2,1.8,3.8),440,5,(.85,.94,1))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.071));floor=bpy.context.object
mat=bpy.data.materials.new('Studio');mat.diffuse_color=(.109,.12,.116,1);floor.data.materials.append(mat)
sc.world=bpy.data.worlds.new('Brise');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.5
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=6;sc.cycles.use_denoising=False
sc.render.resolution_x=720;sc.render.resolution_y=480;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX'
for name,loc,zoom in [('dessus',(1.83,-2.62,3.21),2.02),('emprise',(-1.03,-4.21,.97),2.02)]:
    ob.location=loc;ob.rotation_euler=(Vector((0,0,.12))-ob.location).to_track_quat('-Z','Y').to_euler()
    cam.ortho_scale=zoom;sc.render.filepath=str(D/('foyer-studio-'+name+'.png'));bpy.ops.render.render(write_still=True)
print('SOURCE RÉOUVERTE | neuf pierres trois bûches et cendres ; aucun effet inclus.')
