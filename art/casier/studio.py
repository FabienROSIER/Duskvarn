"""Revue hors jeu : ouvre le .blend livré et rend l'atlas aux couleurs de l'île."""
from pathlib import Path
import bpy
from mathutils import Vector
D=Path(__file__).resolve().parent
sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=32;sc.cycles.use_denoising=False
sc.render.resolution_x=720;sc.render.resolution_y=480;sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX'
sc.world=bpy.data.worlds.new('Brume de fond');sc.world.use_nodes=True
sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.105,.178,.208,1)
sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.48
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.006))
mat=bpy.data.materials.new('Sable grisé du goulet');mat.diffuse_color=(.21,.17,.115,1)
bpy.context.object.data.materials.append(mat)
def orient(obj,point):
    obj.rotation_euler=(Vector(point)-obj.location).to_track_quat('-Z','Y').to_euler()
def lamp(name,location,energy,color,size):
    lamp=bpy.data.lights.new(name,'AREA');lamp.energy=energy;lamp.color=color;lamp.shape='DISK';lamp.size=size
    obj=bpy.data.objects.new(name,lamp);sc.collection.objects.link(obj);obj.location=location;orient(obj,(0,0,.2))
lamp('Ocre du jour',(-2,-3,4),475,(1,.82,.59),3)
lamp('Reflet du chenal',(2,1.3,1.8),245,(.53,.81,1),2)
cam=bpy.data.cameras.new('Vue isométrique');cam.type='ORTHO';cam.ortho_scale=2.27
ob=bpy.data.objects.new('Vue isométrique',cam);sc.collection.objects.link(ob);ob.location=(2,-3,2.4);orient(ob,(0,0,.29));sc.camera=ob
sc.render.filepath=str(D/'studio-iso.png')
bpy.ops.render.render(write_still=True)
