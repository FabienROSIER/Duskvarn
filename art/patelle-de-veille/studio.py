"""Revue du prototype natif. Aucun objet studio n'est exporté ou sauvegardé."""
from pathlib import Path
import json
import sys
import bpy
from mathutils import Vector

OUT=Path(sys.argv[sys.argv.index('--')+1]).resolve()
OUT.mkdir(parents=True,exist_ok=True)
sc=bpy.context.scene
sc.render.engine='CYCLES'
sc.cycles.samples=22
sc.cycles.use_denoising=False
sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.view_settings.view_transform='AgX'
sc.world=bpy.data.worlds.new('Goulet, ciel couvert')
sc.world.use_nodes=True
sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.33,.41,1)
sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.36

prototype=bpy.data.objects['PatelleRoot']
source={n:bpy.data.objects[n] for n in ('Base','Coque','Levre')}
def point(ob,pos):
    ob.rotation_euler=(Vector(pos)-ob.location).to_track_quat('-Z','Y').to_euler()
def diffuse(name,color,rough):
    m=bpy.data.materials.new(name);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Roughness'].default_value=rough
    return m
stone=diffuse('Estran humide, revue seulement',(.043,.079,.102),.78)
def light(name,location,area,energy,color):
    d=bpy.data.lights.new(name,'AREA');d.size=area;d.energy=energy;d.color=color
    o=bpy.data.objects.new(name,d);sc.collection.objects.link(o);o.location=location;point(o,(0,0,.4))
def rig(at,phase):
    e=prototype.copy();sc.collection.objects.link(e);e.location=at
    x={}
    for n,o in source.items():
        c=o.copy();x[n]=c;sc.collection.objects.link(c);c.parent=e
    if phase=='menace':
        x['Coque'].rotation_euler.x=-.49
        x['Levre'].rotation_euler.x=-.20
        x['Levre'].location.z+=.045
    elif phase=='reprise':
        x['Coque'].scale.z=.72;x['Coque'].location.z-=.038
        x['Levre'].scale.z=.65;x['Levre'].location.z-=.021
    return e,list(x.values())
def clear_rig(pair):
    e,items=pair
    for o in items:bpy.data.objects.remove(o,do_unlink=True)
    bpy.data.objects.remove(e,do_unlink=True)

cam_data=bpy.data.cameras.new('Vue d’atelier, orthographique')
cam_data.type='ORTHO';cam=bpy.data.objects.new('Caméra',cam_data);sc.collection.objects.link(cam);sc.camera=cam
def render(file,xy,at,focus,scale):
    sc.render.resolution_x,sc.render.resolution_y=xy
    cam.location=at;cam_data.ortho_scale=scale;point(cam,focus)
    sc.render.filepath=str(OUT/file)
    bpy.ops.render.render(write_still=True)
for o in [prototype,*source.values()]:o.hide_render=True
bpy.ops.mesh.primitive_plane_add(size=200, location=(0,0,-.013))
ground=bpy.context.object;ground.data.materials.append(stone)
light('Ciel froid',(-4.2,-4.8,7.8),6.6,1260,(.72,.87,1.0))
light('Reflet du rivage',(4.9,-1.7,5.3),7.5,970,(1.0,.91,.75))
light('Rosée arrière',(1.0,5.4,6.6),6.3,735,(.64,.82,1.0))
def shown(pair):
    for o in (pair[0],*pair[1]):o.hide_render=False
    return pair
# Une vue identique des trois états, de gauche à droite.
trip=[shown(rig((x,0,0),p)) for x,p in [(-3.30,'calme'),(0,'menace'),(3.30,'reprise')]]
render('01-trois-poses.png',(1240,474),(3.1,-13.8,7.7),(0,0,.52),11.35)
for group in trip:clear_rig(group)
sol=shown(rig((0,0,0),'menace'))
render('02-menace-profil.png',(620,620),(5.2,-3.9,3.8),(0,0,.57),4.90)
clear_rig(sol)

# Échantillons du vrai heightfield, non livrés : vue d'appui, pas scène de jeu.
if (OUT/'relief-233.json').is_file():
    ground.hide_render=True
    data=json.loads((OUT/'relief-233.json').read_text())
    m=bpy.data.meshes.new('Crête Goulet, prélèvement déterministe graine 233')
    m.from_pydata(data['vertices'],[],data['tris']);m.update();m.materials.append(stone)
    o=bpy.data.objects.new('Prélèvement du relief',m);sc.collection.objects.link(o)
    group=shown(rig((0,0,data['h']+.023),'calme'))
    group[0].scale=(.85,.85,.85)
    norm=Vector((-data['gx'],data['gz'],1)).normalized()
    group[0].rotation_euler=Vector((0,0,1)).rotation_difference(norm).to_euler()
    render('03-pied-relief-233.png',(620,620),(4.4,-5.7,3.6),(0,0,.32),4.78)
