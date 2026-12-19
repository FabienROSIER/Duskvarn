"""Réouverture de la source .blend livrable, trois vues de contrôle sans le terrain."""
from pathlib import Path
import sys
import bpy
from mathutils import Vector

D=Path(sys.argv[sys.argv.index('--')+1]).resolve();sc=bpy.context.scene
names={'Winch','Sail','Cargo'}
assert set(sc.objects.keys())==names
assert all(sc.objects[k].data.uv_layers.get('Atlas') and len(sc.objects[k].material_slots)==1 for k in names)
assert len({sc.objects[k].active_material.name for k in names})==1 and any(i.packed_file for i in bpy.data.images)
winch,sail,cargo=[sc.objects[k] for k in ('Winch','Sail','Cargo')]
assert abs(sail.location.y+1.37)<1e-6 and abs(sail.location.z-2.66)<1e-6
def lamp(name,loc,at,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color
    a=bpy.data.objects.new(name,d);sc.collection.objects.link(a);a.location=loc
    a.rotation_euler=(Vector(at)-a.location).to_track_quat('-Z','Y').to_euler()
lamp('Jour studio',(-2,-5,6),(0,-1,1.3),840,5,(1,.91,.83))
lamp('Ciel',(4,1.8,4),(0,-1,.6),752,4,(.85,.94,1))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.076));floor=bpy.context.object
mat=bpy.data.materials.new('Studio');mat.diffuse_color=(.109,.12,.116,1);floor.data.materials.append(mat)
sc.world=bpy.data.worlds.new('Brise');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.59
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=False
sc.render.resolution_x=720;sc.render.resolution_y=480;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX'
for name,loc,at,zoom,shown in [
  ('semble', (4,-9,4.4),(0,-1.35,1.48),5.8,names),
  ('tambour',(2.75,-5.7,3.8),(0,-.4,1.52),4.3,{'Winch'}),
  ('caisse',(1.4,-5.9,1.45),(0,-3.74,.34),1.85,{'Cargo'}),
]:
    for k in names:sc.objects[k].hide_render=k not in shown
    ob.location=loc;ob.rotation_euler=(Vector(at)-ob.location).to_track_quat('-Z','Y').to_euler()
    cam.ortho_scale=zoom;sc.render.filepath=str(D/('treuil-studio-'+name+'.png'));bpy.ops.render.render(write_still=True)
print('SOURCE RÉOUVERTE | mêmes trois maillages indépendants et un atlas embarqué.')
