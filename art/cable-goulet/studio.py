"""Deux vues de contrôle CPU de la vraie source rouverte ; ne jamais enregistrer les changements studio."""
from pathlib import Path
import bpy,math,sys
from mathutils import Vector
D=Path(__file__).resolve().parent
out=Path(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else D/'proof';out.mkdir(parents=True,exist_ok=True)
s=bpy.context.scene
assert bpy.data.objects.get('Segment') and len([o for o in s.objects if o.type=='MESH'])==1
s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=False;s.cycles.device='CPU';s.render.resolution_x=960;s.render.resolution_y=600;s.render.resolution_percentage=100;s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=93
s.world=bpy.data.worlds.new('Studio neutre');s.world.color=(.10,.10,.10)
s.view_settings.view_transform='Standard'
def looking(obj,at):obj.rotation_euler=(Vector(at)-obj.location).to_track_quat('-Z','Y').to_euler()
for name,loc,power,size in [('Key',(1.2,-1.8,1.5),28,2.0),('Fill',(-1.1,-.8,.4),17,1.5),('Rim',(1.1,1.3,1.2),36,1.2)]:
 data=bpy.data.lights.new(name,'AREA');data.energy=power;data.shape='DISK';data.size=size;obj=bpy.data.objects.new(name,data);s.collection.objects.link(obj);obj.location=loc;looking(obj,(0,0,0))
data=bpy.data.cameras.new('Studio');data.type='ORTHO';camera=bpy.data.objects.new('Studio',data);s.collection.objects.link(camera);s.camera=camera
for name,loc,target,scale,roll in [('profil',(1.3,-1.8,.48),(0,0,0),1.14,math.pi/2),('detail',(.19,-.24,.64),(0,0,.42),.22,math.pi/3)]:
 camera.location=loc;looking(camera,target);camera.rotation_euler.rotate_axis('Z',roll);data.ortho_scale=scale;s.render.filepath=str(out/(name+'.jpg'));bpy.ops.render.render(write_still=True)
