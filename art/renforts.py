"""blender -b -t 2 -P art/renforts.py. Coordinates in game space."""
import bpy, math, pathlib
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
ops=bpy.ops
wood=0x9c5530
tar=0x273b47
gold=0xeaa340
steel=0x85acbe
edge=0xe2f4e9
blue=0x217780
parts=[]
def xyz(p):
    x,y,z=p
    return (x,-z,y)
def finish(color,bevel):
    o=bpy.context.object
    ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        m=o.modifiers.new('Chanfrein','BEVEL')
        m.width=bevel
        m.segments=2
        ops.object.modifier_apply(modifier=m.name)
    c=o.data.color_attributes.new(name='Color',type='BYTE_COLOR',domain='CORNER')
    for v in c.data:v.color_srgb=(*(k/255 for k in color.to_bytes(3,'big')),1)
    parts.append(o)
def bar(p,q,w,d,c,b=.01):
    a=Vector(xyz(p));v=Vector(xyz(q))-a
    ops.mesh.primitive_cube_add(size=1,location=a+v/2)
    o=bpy.context.object
    o.scale=(w,d,v.length)
    o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
    finish(c,b)
def box(x,y,z,w,h,d,c,b=.01):
    bar((x,y-h/2,z),(x,y+h/2,z),w,d,c,b)
def rivet(x,y,z,r,c):
    ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=r,location=xyz((x,y,z)))
    finish(c,0)
def blade(outline,width,color):
    # Profile in the plane of the haft and cutting edge
    verts=[xyz((.62*r+.785*t,y,.785*r-.62*t)) for t in (-width,width) for r,y in outline]
    n=len(outline)
    faces=[tuple(range(n)),tuple(reversed(range(n,n*2)))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    mesh=bpy.data.meshes.new('Fer')
    mesh.from_pydata(verts,[],faces)
    o=bpy.data.objects.new('Fer',mesh);bpy.context.collection.objects.link(o)
    ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    ops.object.mode_set(mode='EDIT');ops.mesh.normals_make_consistent(inside=False);ops.object.mode_set(mode='OBJECT')
    finish(color,.005)
def save(name):
    ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0]
    ops.object.join()
    ops.object.transform_apply(location=True,rotation=True,scale=True)
    bpy.context.object.name=name
    parts.clear()
for level in [1,2]:
    for y in [.16,.205,.41]:
        box(0,y,0,.097,.032,.097,gold,.006)
    blade([(-.09,.245),(-.08,.41),(.2,.44),(.264,.35),(.23,.2),(.1,.236)],.078,tar)
    blade([(.2,.44),(.265,.35),(.23,.2),(.275,.16),(.315,.34),(.27,.46)],.048,edge)
    for i in [-1,1]:
        rivet(.06*i,.33,-.05*i,.036,gold)
    if level==2:
        blade([(-.04,.39),(-.21,.49),(-.27,.46),(-.27,.24),(-.19,.25),(-.04,.285)],.067,steel)
        blade([(-.27,.465),(-.305,.48),(-.32,.22),(-.27,.24)],.053,edge)
        blade([(.03,.41),(.13,.43),(.16,.18),(.1,.12)],.085,gold)
        box(0,-.415,0,.092,.075,.09,gold)
    save('Hache'+str(level))
bar((-.33,.41,-.135),(-.17,.54,-.068),.068,.068,edge)
bar((-.2,.54,-.08),(.205,.51,.08),.105,.105,steel)
bar((.185,.51,.075),(.424,.343,.17),.085,.085,edge)
box(0,.485,0,.14,.18,.145,gold)
box(0,.32,0,.077,.055,.077,blue)
save('Pic')
for i in [-1,1]:
    bar((0,1.52,-.245),(.39*i,1.74,-.182),.064,.05,gold)
    bar((.26*i,1.81,0),(.49*i,1.648,0),.39,.11,blue)
    rivet(.4*i,1.74,-.153,.047,gold)
rivet(0,1.55,-.26,.085,steel)
save('Veste')
for x in [-1.23,1.23]:
    box(x,2.2,0,.29,.19,.38,tar)
    box(x,2.31,0,.235,.06,.31,gold)
for z in [-.135,.20]:
    for i in [-1,1]:
        bar((0,1.02,z),(1.22*i,1.97,z),.155,.07,blue)
        rivet(1.17*i,1.93,z,.062,gold)
    rivet(0,1.03,z,.064,gold)
save('Mur')
for x in [-.96,.96]:
    box(x,.66,-.34,.1,1.32,.11,wood)
    box(x,1.33,-.34,.14,.09,.15,gold)
for y in [.83,1.05,1.25]:box(0,y,-.34,1.95,.072,.062,blue)
for x in [-.66,-.33,0,.33,.66]:box(x,.86,-.38,.043,.9,.045,wood)
save('Jardin')
for x in [-.93,.93]:
    box(x,.98,-.31,.135,1.98,.14,wood)
    for y in [.62,1.9]:box(x,y,-.31,.17,.1,.18,gold)
    bar((x,1.5,-.31),(x*.54,2,-.31),.09,.09,tar)
box(0,2.05,-.31,2.14,.135,.21,tar)
for i in range(7):
    x=(i-3)*.3
    box(x,2.16,-.15,.297,.09,.62,blue if i%2 else gold)
    box(x,2.05,.15,.294,.2,.043,blue if i%2 else gold)
save('Scierie')
for x in [-.91,.91]:
    box(x,1.12,-.36,.09,.735,.1,tar)
    rivet(x,1.5,-.36,.078,gold)
box(0,1.42,-.36,1.9,.13,.115,blue)
for i in range(5):
    x=.28*(i-2)
    box(x,1.29,-.27,.053,.31,.065,gold)
    box(x,1.15,-.27,.135,.13,.08,steel)
save('Etabli')
ops.export_scene.gltf(filepath=str(pathlib.Path(__file__).resolve().parents[1]/'src/assets/renforts.glb'),export_texcoords=False,export_materials='NONE',export_vertex_color='ACTIVE')
