"""Ouvre réellement Quai.blend et assemble les poses de jeu (JSON calculé par le moteur)."""
from pathlib import Path
import math,json,sys,bpy
from mathutils import Vector,Euler,Matrix,Quaternion
D=Path(__file__).resolve().parent
proof,fixture=map(Path,sys.argv[sys.argv.index('--')+1:])
l=json.loads(fixture.read_text())
sc=bpy.context.scene
parts={o.name:o for o in sc.objects}
assert len(parts)==9 and all(len(o.data.uv_layers)==1 and len(o.material_slots)==1 and o.material_slots[0].material==parts['DeckA'].material_slots[0].material for o in parts.values())
assert any(i.packed_file for i in bpy.data.images)
for o in parts.values():o.hide_render=True
b=Matrix(((1,0,0),(0,0,-1),(0,1,0)))
def add(name,at,scale,r):
    o=parts[name].copy();o.data=parts[name].data;sc.collection.objects.link(o);o.hide_render=False
    o.location=b@Vector(at)
    o.rotation_mode='QUATERNION'
    o.rotation_quaternion=(b@r@b.transposed()).to_quaternion()
    o.scale=(scale[0],scale[2],scale[1])
for group,part in [('boards',None),('heads','Head'),('wreck',None)]:
    for s in l[group]:add(part or s['part'],s['at'],s['scale'],Euler(s['rotation'],'ZYX').to_matrix())
for group,part in [('piles','Pile'),('ribs','Rib')]:
    for s in l[group]:
        a=Vector(s['from']);d=Vector(s['to'])-a
        add(part,a+d*.5,(2*s['radius'],d.length,2*s['radius']),Vector((0,1,0)).rotation_difference(d).to_matrix())
def area(name,loc,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color
    a=bpy.data.objects.new(name,d);sc.collection.objects.link(a);a.location=loc
    a.rotation_euler=(Vector((0,-3,.4))-a.location).to_track_quat('-Z','Y').to_euler()
area('Soleil',(-4,-6,9),1750,6,(1,.89,.75));area('Ciel',(4,1,8),900,6,(.85,.94,1))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-l['origin'][1]-.30));ground=bpy.context.object
mat=bpy.data.materials.new('Studio');mat.diffuse_color=(.086,.118,.10,1);ground.data.materials.append(mat)
sc.world=bpy.data.worlds.new('Brise');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.5
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=6;sc.cycles.use_denoising=False
sc.render.resolution_x=850;sc.render.resolution_y=480;sc.render.resolution_percentage=100;sc.view_settings.view_transform='AgX'
for name,loc,focus,scale in [('iso',(6,-8,6),(1,-3,.12),10.75),('bordee',(7,-9,4),(2.6,-5.7,0),5.40)]:
    ob.location=loc;ob.rotation_euler=(Vector(focus)-ob.location).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=scale
    sc.render.filepath=str(proof/('quai-studio-'+name+'.png'));bpy.ops.render.render(write_still=True)
print('SOURCE RÉOUVERTE | 9 pièces, 1 atlas UV JPEG embarqué ; positions de la graine 42.')
