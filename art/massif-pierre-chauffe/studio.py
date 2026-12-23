"""Render actual exported GLB, with untouched Combe GLB in deposit view."""
import bpy, math
from pathlib import Path
from mathutils import Vector
D=Path(__file__).resolve().parent
def start():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(D/'PierreChauffe.glb'))
 scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False
 scene.render.resolution_x=900;scene.render.resolution_y=650;scene.render.resolution_percentage=100
 scene.render.image_settings.file_format='JPEG';scene.render.image_settings.quality=90
 scene.world=bpy.data.worlds.new('Studio');scene.world.color=(.35,.35,.35)
 return scene
def aim(o,p):o.rotation_euler=(Vector(p)-o.location).to_track_quat('-Z','Y').to_euler()
def shot(scene,focus,cam,scale,name,light):
 bpy.ops.object.camera_add(location=cam);c=bpy.context.object;aim(c,focus);c.data.type='ORTHO';c.data.ortho_scale=scale;scene.camera=c
 for loc,wat,size in light:
  bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=wat;o.data.shape='DISK';o.data.size=size;aim(o,focus)
 scene.render.filepath=str(D/name);bpy.ops.render.render(write_still=True)
scene=start();bpy.data.objects['GaletChauffe'].hide_render=True
bpy.ops.import_scene.gltf(filepath=str(D.parent/'massif-combe/CombeAlpine.glb'))
for o in list(bpy.context.selected_objects):
 if o.name!='GisementAlpin':o.hide_render=True
shot(scene,(-.03,0,.46),(-2.9,-5.4,2.8),2.55,'studio-gisement.jpg',[((-3,-4,5),750,4),((3,-1,2),180,3)])
scene=start();bpy.data.objects['VeineFerrugineuse'].hide_render=True
shot(scene,(0,0,.027),(.21,-.31,.21),.22,'studio-galet.jpg',[((-.16,-.20,.24),1.5,.2),((.18,.05,.12),.8,.2)])
