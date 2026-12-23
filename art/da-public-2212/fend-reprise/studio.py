"""The reopened true Fend-Sel in neutral studio light, no saved lighting or pose; same real rock and reeds comparator as historical renders."""
from pathlib import Path
import bpy,sys
from mathutils import Vector
ART=Path(__file__).resolve().parent;ROOT=ART.parents[2]
ancestor='--ancestor' in sys.argv
source=ROOT/'art/fend-sel/Fend-Sel.blend' if ancestor else ART/'Fend-Sel-Reprise.blend'
bpy.ops.wm.open_mainfile(filepath=str(source))
print('FEND OBJECTS',[(o.name,o.type,tuple(round(x,2) for x in o.dimensions)) for o in bpy.context.scene.objects])
with bpy.data.libraries.load(str(ROOT/'art/ressources-rivage/Ressources-Rivage.blend'),link=False) as (source,target):target.objects=['rocks','reeds']
for ob,loc in zip(target.objects,[(-2.10,.35,0),(2.08,.35,0)]):
 bpy.context.collection.objects.link(ob);ob.location+=Vector(loc)
scene=bpy.context.scene
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.012));floor=bpy.context.object;mat=bpy.data.materials.new('Fond neutre studio');mat.diffuse_color=(.14,.17,.16,1);floor.data.materials.append(mat)
scene.world=bpy.data.worlds.new('Fond contrôle');scene.world.use_nodes=True;bg=scene.world.node_tree.nodes['Background']
bg.inputs[0].default_value=(.12,.16,.17,1);bg.inputs[1].default_value=.4
bpy.ops.object.camera_add();cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=6.2;scene.camera=cam
lights=[]
for loc,energy,size in [((-4,-4,6),950,5),((4,3,4),450,3.5)]:
 bpy.ops.object.light_add(type='AREA',location=loc);light=bpy.context.object;light.rotation_euler=(Vector((0,0,.65))-light.location).to_track_quat('-Z','Y').to_euler();light.data.energy=energy;light.data.size=size;lights.append(light)
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=20;scene.cycles.use_denoising=False;scene.render.resolution_x=760;scene.render.resolution_y=580;scene.render.resolution_percentage=100;scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG'
def shot(name,loc,night=False):
 if night:
  bg.inputs[0].default_value=(.07,.11,.24,1);bg.inputs[1].default_value=.22;lights[0].data.energy=110;lights[0].data.color=(.42,.56,1);lights[1].data.energy=45;lights[1].data.color=(.40,.53,.95)
 cam.location=loc;cam.rotation_euler=(Vector((0,0,.67))-cam.location).to_track_quat('-Z','Y').to_euler();scene.render.filepath=str(ROOT/'.tmp'/('fend-'+('old' if ancestor else 'new')+'-'+name+'.png'));bpy.ops.render.render(write_still=True)
shot('face',(3.8,-6,5.5));shot('dos',(-3.8,6,5.5));shot('nuit',(3.8,-6,5.5),True);shot('nuit-dos',(-3.8,6,5.5),True)
