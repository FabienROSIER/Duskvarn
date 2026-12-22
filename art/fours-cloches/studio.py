"""Étude du GLB Blender source réouvert, avec mêmes coordonnées et relief Cloches.
Ce sont des rendus de studio sans interface, pas des captures du jeu.
"""
from pathlib import Path
import math,sys,bpy
from mathutils import Vector
D=Path(sys.argv[sys.argv.index('--')+1]);D.mkdir(exist_ok=True,parents=True);sc=bpy.context.scene
def clamp(x):return min(1,max(0,x))
def smooth(x):a=clamp(x);return a*a*(3-2*a)
def h(x,z):
    inset=max((1-math.hypot(x/15,z/13))*13,2.7-math.hypot(x+8,z+14.6),2.8-math.hypot(x-3,z+15.5))
    if inset<=0:return 0
    ti=lambda v:max(0,1-v*v)
    needles=max(5.1*smooth(1-math.hypot(x+8,z+14.6)/2.7),7.2*smooth(1-math.hypot(x-3,z+15.5)/2.8))
    return max(needles,1.35*smooth(inset/3.3)+6.9*ti((x-4)/8.5)*ti((z-3)/6.7)*smooth(inset/5))
def pose(n,x,z,y=0):
    sc.objects[n].location=(x,-z,h(x,z)+y)
pose('Furnace',-6.8,3.8);pose('Anvil',-9.5,4.5)
for i in range(1,4):pose('Iron'+str(i),-8.5,1.3)
pose('Slat',-9,-1.2);pose('ShelterBroken',-8,7.5);pose('ShelterFixed',-8,7.5);pose('HearthOld',-8,7.5)
pose('WorkCold',-6.8,3.8,1.18);pose('WorkHot',-9.5,4.5,.82);pose('Pair',-9.5,4.5,.82)
for n in ('WorkCold','WorkHot','Pair','ShelterFixed','FootPlate','FootStem'):sc.objects[n].hide_render=True
# Terrain local véritable modèle de hauteur, couleurs propres à la craie; maillage isolé du GLB.
verts=[];faces=[];step=.4;nx,nz=85,104
for j in range(nz):
    z=-22+j*step
    for i in range(nx):
        x=-17+i*step;verts.append((x,-z,h(x,z)))
for j in range(nz-1):
    for i in range(nx-1):
        a=j*nx+i;faces.append((a,a+nx,a+nx+1,a+1))
g=bpy.data.meshes.new('Terrain témoin');g.from_pydata(verts,[],faces);g.update()
ground=bpy.data.objects.new('Terrain témoin',g);sc.collection.objects.link(ground)
m=bpy.data.materials.new('Calcaire studio');m.diffuse_color=(.66,.57,.39,1);g.materials.append(m)
sc.world=bpy.data.worlds.new('Brise des Cloches');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.275,.26,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.5
for loc,energy in [((-11,-10,11),2600),((4,2,9),1800)]:
    d=bpy.data.lights.new('area','AREA');d.energy=energy;d.shape='DISK';d.size=11
    a=bpy.data.objects.new('area',d);sc.collection.objects.link(a);a.location=loc
    a.rotation_euler=(Vector((-8,-3,1.5))-a.location).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.cameras.new('Vue');ob=bpy.data.objects.new('Vue',cam);sc.collection.objects.link(ob);sc.camera=ob
cam.type='ORTHO';sc.render.engine='CYCLES';sc.cycles.samples=6;sc.cycles.use_denoising=False;sc.render.resolution_percentage=100
sc.view_settings.view_transform='AgX'
def view(name,w,hh,zoom,focus,azimuth=0):
    sc.render.resolution_x=w;sc.render.resolution_y=hh
    target=Vector((focus[0],-focus[1],h(*focus)+.39))
    ob.location=target+Vector((math.sin(azimuth)*43.84,-math.cos(azimuth)*43.84,43.84))
    ob.rotation_euler=(target-ob.location).to_track_quat('-Z','Y').to_euler();cam.ortho_scale=zoom
    sc.render.filepath=str(D/(name+'.png'));bpy.ops.render.render(write_still=True)
view('portrait-casse',320,480,(23.9+(1-320/480)*7.4)*.84,(-7,3))
view('paysage-casse',844,390,20.7*.84*844/390,(-7,3))
view('four-detail',640,480,7.1,(-8.1,3.4),.15)
sc.objects['WorkHot'].hide_render=False
sc.objects['Iron1'].hide_render=True
sc.objects['Slat'].hide_render=True
sc.objects['ShelterBroken'].hide_render=True;sc.objects['ShelterFixed'].hide_render=False
view('portrait-restaure',320,480,(23.9+(1-320/480)*7.4)*.84,(-7,3))
view('abri-detail',640,480,6.1,(-8,7.5),-.7)
