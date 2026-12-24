"""Render actual exported WindowWallII GLB in a neutral studio (not in game).
Does not save studio objects into the authored source and does not export them.
"""
from pathlib import Path
import bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(D/'MurFenetreII.glb'))
sc=bpy.context.scene
assert len([o for o in sc.objects if o.type=='MESH'])==3
def lamp(name,loc,energy,size,color):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape='DISK';d.size=size;d.color=color
    a=bpy.data.objects.new(name,d);sc.collection.objects.link(a);a.location=loc
    a.rotation_euler=(-a.location).to_track_quat('-Z','Y').to_euler()
lamp('Jour studio',(-2,-3.3,4.6),610,4,(1,.91,.83))
lamp('Ciel',(2,1.8,3.8),440,5,(.85,.94,1))
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.003));floor=bpy.context.object
mat=bpy.data.materials.new('Studio');mat.diffuse_color=(.109,.12,.116,1);floor.data.materials.append(mat)
sc.world=bpy.data.worlds.new('Brise');sc.world.use_nodes=True
sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1)
sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.57
cam=bpy.data.cameras.new('Caméra');ob=bpy.data.objects.new('Caméra',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=32;sc.cycles.use_denoising=False
sc.render.threads_mode='FIXED';sc.render.threads=2
sc.render.resolution_x=720;sc.render.resolution_y=560;sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX';sc.render.image_settings.file_format='PNG'

for closed in (False,True):
    bpy.data.objects['WindowWallII_ShutterLeft'].location.x=.55 if closed else 0
    bpy.data.objects['WindowWallII_ShutterRight'].location.x=-.55 if closed else 0
    for name,loc,zoom in [('face',(0,-6,2.25),3.7),('oblique',(3.4,-5.7,3.15),3.95),('dos',(-3.3,5.6,3.0),3.95)]:
        ob.location=loc;ob.rotation_euler=(Vector((0,0,1.0))-ob.location).to_track_quat('-Z','Y').to_euler()
        cam.ortho_scale=zoom;sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=93
        sc.render.filepath=str(D/('studio-'+('ferme' if closed else 'ouvert')+'-'+name+'.jpg'));bpy.ops.render.render(write_still=True)
print('STUDIO GLB ONLY, true geometry translation')
