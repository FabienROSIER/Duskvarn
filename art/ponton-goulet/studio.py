"""Contrôle du fichier livré réouvert ; n'enregistre pas la scène de revue."""
from pathlib import Path
import math,bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
sc=bpy.context.scene
names=['PlankA','PlankB','PlankC','Stringer','Pile']
parts={k:sc.objects[k] for k in names}
assert set(names)==set(sc.objects.keys())
assert all(len(p.data.uv_layers)==1 and len(p.material_slots)==1 and p.material_slots[0].material==parts['PlankA'].material_slots[0].material for p in parts.values())
assert any(i.packed_file for i in bpy.data.images)
for p in parts.values():p.hide_render=True
lay=sc.collection
def add(k,x,y,z):
    o=parts[k].copy();o.data=parts[k].data;lay.objects.link(o);o.hide_render=False;o.location=(x,-z,y);return o
for i,k in enumerate([0,1,2,0,2,1,0,2,1,0,1]):
    add(names[k],-6.8*(i+.50)/11,.42,0).rotation_euler=(.015,-.013,0)
for z in (-.65,.65):
    a=add('Stringer',-3.4,.37,z);a.scale.z=math.sqrt(6.8**2+.10**2)
    a.rotation_mode='QUATERNION';a.rotation_quaternion=Vector((-6.8,0,-.10)).to_track_quat('Z','Y')
    for x in (-1.70,-3.40,-5.10):add('Pile',x,.145,z)
def area(name,loc,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color
    a=bpy.data.objects.new(name,d);lay.objects.link(a);a.location=loc
    a.rotation_euler=(Vector((-3.4,0,.4))-a.location).to_track_quat('-Z','Y').to_euler()
area('Soleil',(-4,-5.2,6.6),650,5,(1,.86,.72));area('Ciel',(-2,3.8,5.1),410,5,(.85,.94,1))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.21));g=bpy.context.object
mat=bpy.data.materials.new('Studio');mat.diffuse_color=(.089,.116,.111,1);g.data.materials.append(mat)
sc.world=bpy.data.worlds.new('Brise');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.5
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);lay.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=False
sc.render.resolution_x=850;sc.render.resolution_y=480;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX'
for name,loc,scale in [('iso',(-6.9,-6.2,5.1),8.35),('dessus',(-3.399,-.001,8),7.65),('pres',(-5.4,-3.9,3.3),4.3)]:
    ob.location=loc;ob.rotation_euler=(Vector((-3.4,0,.30))-ob.location).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=scale
    sc.render.filepath=str(D/'proof'/('ponton-'+name+'.png'));bpy.ops.render.render(write_still=True)
print('SOURCE RÉOUVERTE | 5 pièces, un atlas UV JPEG embarqué ; 3 vues des placements.')
