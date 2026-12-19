"""Contrôle du vrai .blend livré réouvert ; vues du même bac vide puis du même bac chargé."""
from pathlib import Path
import sys,bpy
from mathutils import Vector
D=Path(sys.argv[sys.argv.index('--')+1]).resolve();sc=bpy.context.scene
names=['Basket','Stone1','Stone2','Stone3','Stone4']
parts=[sc.objects[name] for name in names]
assert set(sc.objects.keys())==set(names)
assert all(o.data.uv_layers.get('Atlas') and len(o.material_slots)==1 and o.material_slots[0].material==parts[0].material_slots[0].material for o in parts)
assert any(i.packed_file for i in bpy.data.images)
def lamp(name,loc,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color
    a=bpy.data.objects.new(name,d);sc.collection.objects.link(a);a.location=loc
    a.rotation_euler=(-a.location).to_track_quat('-Z','Y').to_euler()
lamp('Soleil',(-2,-3.3,4.6),590,4,(1,.89,.76));lamp('Ciel',(2,1.8,3.8),410,5,(.85,.94,1))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.36));floor=bpy.context.object
mat=bpy.data.materials.new('Studio');mat.diffuse_color=(.078,.123,.114,1);floor.data.materials.append(mat)
sc.world=bpy.data.worlds.new('Brise');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.5
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=6;sc.cycles.use_denoising=False
sc.render.resolution_x=720;sc.render.resolution_y=480;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX'
for name,loc,zoom,loaded in [('vide',(2.5,-3.2,3.2),1.85,False),('charge',(2.5,-3.2,3.2),1.85,True),('emprise',(-2.2,-4.1,1.24),1.85,True)]:
    for o in parts[1:]:o.hide_render=not loaded
    ob.location=loc;ob.rotation_euler=(Vector((0,0,.24))-ob.location).to_track_quat('-Z','Y').to_euler()
    cam.ortho_scale=zoom;sc.render.filepath=str(D/('bac-studio-'+name+'.png'));bpy.ops.render.render(write_still=True)
print('SOURCE RÉOUVERTE | caisse et quatre pierres, atlas intégré.')
