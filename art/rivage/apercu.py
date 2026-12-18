"""Planche de présentation. Ouvrir Rivage.blend avant ce script."""
from pathlib import Path
from mathutils import Vector
import bpy

root = Path(__file__).resolve().parent
scene = bpy.context.scene
objects = list(scene.objects)
assert len(objects) == 33
for obj in objects:
    assert obj.type == 'MESH' and obj.data.color_attributes.get('Tint')
    assert obj.data.materials[0].name == 'Pigments'

scene.render.engine = 'CYCLES'
scene.cycles.samples = 32
scene.cycles.use_denoising = False
scene.render.resolution_x = 760
scene.render.resolution_y = 600
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.world = bpy.data.worlds.new('Brume')
scene.world.color = (.42,.5,.61)
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
bpy.ops.object.camera_add()
cam = bpy.context.object
scene.camera = cam
cam.data.type = 'ORTHO'


def aim(obj,target):
    obj.rotation_euler = (Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()


for pos,strength,color in [((-4,-5,9),1450,(1,.85,.66)),((3,4,6),920,(.72,.92,1))]:
    bpy.ops.object.light_add(type='AREA',location=pos)
    lamp = bpy.context.object
    lamp.data.size = 5
    lamp.data.energy = strength
    lamp.data.color = color
    aim(lamp,(0,0,0))

bpy.ops.mesh.primitive_plane_add(size=200)
ground = bpy.context.object
mat = bpy.data.materials.new('Fond')
ground.data.materials.append(mat)


def photo(name,items,target,delta,scale,color,level=0):
    for obj in objects:
        obj.hide_render = obj.name not in items
        if not obj.hide_render:
            x,y,z = items[obj.name]
            obj.location = (x,-z,y)
    ground.location.z = level
    mat.diffuse_color = (*color,1)
    cam.location = Vector(target)+Vector(delta)
    aim(cam,target)
    cam.data.ortho_scale = scale
    scene.render.filepath = str(root/(name+'.png'))
    bpy.ops.render.render(write_still=True)


origin = (0,0,0)
photo('pin',dict(trunk=origin,crown=origin,stump=(2.3,0,.8),berry=(-1,0,1.1),
                 rocks=(-2,0,-.8),logs=(.9,0,1.4),reeds=(1.74,0,-1.05),grass=(1.9,0,.94)),
      (.16,0,2.14),(4,-10,5),7.8,(.26,.305,.18))
photo('camp',dict(frame=origin,canvas=origin,wall=(0,0,-1.34),hearth=(.33,0,2.02),
                  flame=(.33,0,2.02),logs=(-1.1,0,2.05),cargo=(1.04,0,.68)),
      (0,-.42,1.16),(5,-9,5),6.36,(.39,.32,.217))
photo('treuil',dict(winch=origin,sail=(-.03,2.66,1.37),cargo=(.13,0,1.49),
                    basket=(-1.85,.27,1.28),basalt=(1.88,0,-.03),bent=(1.85,0,1)),
      (0,-.82,1.28),(-5,-10,4),6.17,(.28,.27,.25))
photo('canot',dict(hull=origin,port=(-.66,.28,-.22),starboard=(.66,.28,-.22)),
      (0,0,.15),(7,-5,6),5.65,(.065,.219,.225),-.31)
