"""Blender 4.3. Les coordonnées sont celles du jeu (Y haut, Z avant)."""
from math import cos, sin, tau
from pathlib import Path
import bpy
import bmesh
from mathutils import Vector

root = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
# Dans Blender, le matériau restitue les mêmes couleurs que Three.js.
material = bpy.data.materials.new('Pigments')
material.use_nodes = True
nodes = material.node_tree.nodes
tint = nodes.new('ShaderNodeVertexColor')
tint.layer_name = 'Tint'
tint.location = (-390,280)
shader = nodes.get('Principled BSDF')
shader.inputs['Roughness'].default_value = .89
material.node_tree.links.new(tint.outputs['Color'],shader.inputs['Base Color'])
vertices, faces, colors = [], [], []
wood, bark, honey, cord, teal = '976642','644534','c08b52','e1b976','377673'


def polygon(points, tint):
    start = len(vertices)
    vertices.extend((x,-z,y) for x,y,z in points)
    faces.append(range(start,len(vertices)))
    colors.append(tint)


def finish(name, location):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices,[],faces)
    assert not mesh.validate(), name
    mesh.update()
    attr = mesh.color_attributes.new(name='Tint',type='BYTE_COLOR',domain='CORNER')
    for face, color in zip(mesh.polygons,colors):
        rgb = [v/255 for v in bytes.fromhex(color)]
        for i in face.loop_indices:
            attr.data[i].color_srgb = (*rgb,1)
    # Souder les arêtes communes pour que les pièces restent éditables.
    # Les deux faces de la toile ont des orientations opposées nécessaires au jeu.
    if name not in ('canvas','sail'):
        edit = bmesh.new()
        edit.from_mesh(mesh)
        bmesh.ops.remove_doubles(edit,verts=list(edit.verts),dist=.00001)
        edit.to_mesh(mesh)
        edit.free()
        mesh.update()
    mesh.materials.append(material)
    obj = bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    x,y,z = location
    obj.location = (x,-z,y)
    mesh.calc_loop_triangles()
    print(name,len(mesh.loop_triangles))
    vertices.clear()
    faces.clear()
    colors.clear()


def join(a,b,palette):
    for i in range(len(a)):
        polygon([a[i-1],a[i],b[i],b[i-1]],palette[i%len(palette)])


def pole(a,b,r,s,color,n=5):
    axis = Vector(b)-Vector(a)
    u = axis.orthogonal().normalized()
    v = axis.normalized().cross(u)
    rays = [u*cos(i*tau/n)+v*sin(i*tau/n) for i in range(n)]
    lo = [Vector(a)+r*d for d in rays]
    hi = [Vector(b)+s*d for d in rays]
    join(lo,hi,[color])
    polygon(lo[::-1],color)
    polygon(hi,color)


def ring(x,y,z,w,d,n,turn=0):
    return [(x+w*cos(i*tau/n+turn),y,z-d*sin(i*tau/n+turn)) for i in range(n)]


def gem(x,y,z,w,h,d,shade,light,n=5,turn=0):
    belt = ring(x,y,z,w,d,n,turn)
    for i in range(n):
        polygon([belt[i-1],belt[i],(x+w*.15,y+h,z-d*.18)],light)
        polygon([belt[i],belt[i-1],(x,y-h*.78,z)],shade)


# Pin maritime. Le tronc suit la pente du vent, les deux plateaux restent indépendants.
for i in range(5):
    a = tau*i/5
    pole((.71*cos(a),-.09,.64*sin(a)),(.06,.49,0),.045,.14,bark,3)
for a,b,r,s,c in [
    ((0,-.17,0),(.14,1.56,-.1),.34,.235,bark),
    ((.14,1.5,-.1),(.48,2.77,-.27),.245,.19,wood),
    ((.45,2.68,-.25),(1.3,3.98,-.53),.19,.09,wood),
    ((.25,2,-.14),(-1.18,3.55,.47),.17,.085,'79523a'),
    ((.6,2.95,-.31),(1.99,3.59,-.3),.12,.055,bark),
    ((.15,1.44,-.06),(-.39,1.78,-.32),.105,.035,honey)]:
    pole(a,b,r,s,c,5)
finish('trunk',(0,0,0))

# Écailles superposées, dessous sombre et pousses claires sur les crêtes.
for x,y,z,w,d in [(1.26,3.61,-.48,1.84,1.36),(-1.08,3.36,.51,1.23,.99)]:
    for j in range(3):
        k = 1-.22*j
        center = x+.15*j,y+.32*j,z-.09*j
        base = ring(*center,w*k,d*k,8,j*.37)
        base = [(a,b+.09*sin(i*4+j),c) for i,(a,b,c) in enumerate(base)]
        top = ring(center[0]+.13,center[1]+.37,center[2],w*k*.64,d*k*.62,8,j*.37+.17)
        polygon(base[::-1],'233f36')
        join(base,top,[['2c5240','365f49'],['406e4c','527b50'],['628754','709362']][j])
        polygon(top,['50794b','699054','8da765'][j])
finish('crown',(0,0,0))
pole((0,-.17,0),(.055,.48,0),.36,.265,bark,7)
pole((.055,.48,0),(.055,.515,0),.24,.24,cord,7)
pole((.055,.515,0),(.055,.522,0),.14,.14,honey,6)
for i in range(3):
    pole((.57*cos(i*2.1),-.05,.57*sin(i*2.1)),(0,.29,0),.045,.11,bark,3)
finish('stump',(3,0,1))
for i in range(2):
    a,b = (-.56,.14,.08+i*.28),(.56-i*.18,.2,-.2+i*.33)
    pole(a,b,.136,.105,[wood,bark][i])
    pole(b,(b[0]+.023,b[1],b[2]),.094,.088,cord)
    pole((.11,.17,i*.28),(.32,.43,i*.33-.12),.065,.024,wood,4)
finish('logs',(4.6,0,1))
for x,y,z,w,h,d in [(-.32,.16,.12,.43,.37,.45),(.2,.3,-.08,.46,.63,.4),(.45,.09,.38,.28,.26,.23)]:
    base = ring(x,-.1,z,w,d,5,x)
    peak = ring(x-.12,h,z-.04,w*.58,d*.6,5,x+.3)
    join(base,peak,['526470','637881','899595'])
    polygon(peak,'c5c6ae')
    polygon(base[::-1],'47505b')
finish('rocks',(6.2,0,1))
for i in range(7):
    a = i*2.4
    x,z = .68*cos(a),.68*sin(a)
    h = .88+i%3*.16
    pole((x*.4,-.05,z*.4),(x,h,z),.033,.017,'9b9b61',3)
    gem(x,h,z,.112,.266,.115,'d1ac6c','f8e6b2',4,a)
    gem(x*.68,.42,z*.68,.11,.44,.09,'4b744b','829c56',3,a)
finish('reeds',(3,0,-1))
for i in range(6):
    x,z = .31*cos(i*2.4),.31*sin(i*2.4)
    h = .29+i%3*.07
    gem(x,h,z,.38,.31,.34,'315638','628756',5,i)
    gem(x*1.35,h+.21,z*1.35,.116,.14,.12,'963843','f38459',4,i)
finish('berry',(4.6,0,-1))
for i in range(6):
    x,z = cos(i*2.4),sin(i*2.4)
    polygon([(x*.1-z*.065,-.03,z*.1+x*.065),(x*.1+z*.065,-.03,z*.1-x*.065),
             (x*.47,.19+.041*i,z*.47)],['53714a','788956','8d995d'][i%3])
finish('grass',(6.2,0,-1))
for i in range(3):
    gem(i*.25-.19,.06,i%2*.16,.23-i*.04,.12,.17,'645d56',['b8ac8c','889799','766f62'][i],4,i)
finish('shingle',(7,0,-1))

def box(x,y,z,w,h,d,c):
    def layer(t):
        return [(x+sx*w/2,y+t,z+sz*d/2) for sx,sz in [(-1,-1),(-1,1),(1,1),(1,-1)]]
    a,b = layer(-h/2),layer(h/2)
    join(a,b,[c])
    polygon(a[::-1],c)
    polygon(b,c)


# Campement. Les liens de serrage reprennent le chanvre de la hache.
for x in [-1.7,1.7]:
    for z,h in [(-1.23,2.44),(1.23,1.91)]:
        pole((x,-.23,z),(x,h,z),.11,.083,wood)
        pole((x,h-.18,z),(x,h-.075,z),.116,.116,cord)
        pole((x,h-.63,z),(x*.71,h-.054,z),.055,.052,bark)
    pole((x,2.42,-1.34),(x,1.9,1.34),.074,.072,honey)
for z,h in [(-1.24,2.4),(1.24,1.88)]:
    pole((-1.87,h,z),(1.87,h,z),.075,.075,bark)
finish('frame',(-5,0,0))

# Toile tendue en bandes cousues, festons rouge garance sur la rive basse.
def canvas(i,j):
    return (-1.9+.38*i, [2.53,2.29,2.15,2.02][j]-.08*sin(i*tau/20),
            [-1.4,-.54,.48,1.4][j])


def cloth(points,c):
    polygon(points,c)
    polygon(points[::-1],c)


for i in range(10):
    for j in range(3):
        cloth([canvas(i,j),canvas(i,j+1),canvas(i+1,j+1),canvas(i+1,j)],
              ['b96342','edca8d','dab576','e4c185','eac58b'][min(i,9-i)])
    a,b = canvas(i,3),canvas(i+1,3)
    cloth([a,(a[0]+.19,a[1]-.19,1.42),b],'ac5239' if i%2 else 'd98e52')
    if i in (1,9):
        for j in range(3):
            pole(canvas(i,j),canvas(i,j+1),.018,.018,cord,4)
finish('canvas',(-5,0,0))
for i in range(8):
    x = -1.15+i*.329
    h = 1.77+(i*3%7)*.043
    box(x,h/2-.06,0,.316,h+.12,.164,[wood,'ac8058','815739','a47249'][i%4])
    box(x,h+.013,0,.315,.026,.16,cord)
for x in [-1.26,1.26]:
    pole((x,-.22,.14),(x,2.04,.14),.115,.09,bark)
    for h in [.56,1.51]:
        pole((x,h,.14),(x,h+.11,.14),.126,.126,cord)
for h in [.61,1.55]:
    box(0,h,-.14,2.77,.135,.11,bark)
pole((-1.24,.23,.112),(1.2,1.66,.112),.094,.094,honey,4)
finish('wall',(-5,0,-2.5))

for i in range(9):
    a = tau*i/9
    gem(.56*cos(a),.135,.56*sin(a),.245,.19+i%3*.026,.224,'454e50',
        ['7d8583','a99d81','677372'][i%3],5,a)
pole((0,.03,0),(0,.105,0),.49,.45,'432d29',9)
for i in range(3):
    x,z = .41*cos(i*tau/6),.41*sin(i*tau/6)
    pole((-x,.156,-z),(x,.215,z),.086,.072,'563629')
    pole((x,.215,z),(x*1.04,.218,z*1.04),.064,.061,'ee7c39')
finish('hearth',(-2,0,1))
for i in range(5):
    a = i*tau/5
    x,z = .17*cos(a),.17*sin(a)
    gem(x,.44,z,.19,.38+i%3*.16,.18,'d44b26','ff892f',4,a)
    gem(x*1.46,.375,z*1.46,.114,.28,.11,'ffbd4e','ffe09a',4,a)
finish('flame',(-2,0,1))

# Le ponton épouse le relief du monde. Le portique reste rigide.
for x in [-1.18,1.18]:
    box(x,1.36,.48,.21,3.02,.24,bark)
    for z in [-.71,1.55]:
        pole((x,.05,z),(x,2.74,.48),.109,.083,wood)
    for h in [2.47,2.7]:
        box(x,h,.48,.28,.105,.3,cord)
    box(x,2.93,.48,.29,.12,.3,teal)
pole((-1.41,2.78,.48),(1.41,2.78,.48),.146,.146,honey,7)
pole((0,2.76,.48),(0,1.68,.64),.034,.034,cord)
pole((-.51,1.65,.64),(.58,1.65,.64),.112,.112,bark,8)
for x in [-.31,.31]:
    pole((x-.04,1.65,.64),(x+.04,1.65,.64),.31,.31,teal,10)
for i in range(6):
    x = -.26+.087*i
    pole((x,1.65,.64),(x+.079,1.65,.64),.21,.21,cord,8)
pole((.58,1.65,.64),(.58,1.27,.41),.064,.055,honey)
pole((.58,1.27,.41),(.84,1.27,.41),.064,.064,bark)
finish('winch',(-5,0,4))
pole((-1.17,0,0),(1.17,0,0),.046,.046,bark)
for i in range(6):
    def point(k,t):
        return ((k-3)*(.37-.1*t),-t*(1.28+.041*k),.04+t*.21+.24*sin(t*3.14)+.03*cos(k*2))
    for j in range(2):
        t = j*.5
        cloth([point(i,t),point(i,t+.5),point(i+1,t+.5),point(i+1,t)],
              ['b96140','d8ac6c','efd59d'][min(i,5-i)])
finish('sail',(-5,2.66,5.37))
box(0,.29,0,.77,.55,.78,wood)
for i in range(5):
    box(.16*(i-2),.59,0,.153,.075,.82,[honey,'aa7346'][i%2])
for x in [-.25,.25]:
    box(x,.34,0,.08,.644,.855,cord)
    box(x,.34,.436,.116,.14,.026,teal)
finish('cargo',(-3,0,4))

# Canot. Stations longitudinales de la coque, demi-largeur et franc-bord.
stations = [(-1.68,.09,.43),(-1.4,.43,.30),(-.96,.68,.26),(-.36,.78,.26),
            (.43,.78,.28),(1.02,.61,.32),(1.48,.37,.45),(1.87,.018,.68)]


def section(i,t,side):
    z,w,h = stations[i]
    return (side*w*t,h-(1-t)*(.66-.075*abs(z)),z)


def plank(i,t,u,side,tint):
    pts = [section(i,t,side),section(i+1,t,side),section(i+1,u,side),section(i,u,side)]
    polygon(pts[::-1] if side==1 else pts,tint)


for i in range(len(stations)-1):
    for side in (-1,1):
        for a,b,color in [(.23,.48,'46342d'),(.48,.68,bark),(.68,.81,wood),
                          (.81,.86,cord),(.86,1,teal)]:
            plank(i,a,b,side,color)
        pole(section(i,1,side),section(i+1,1,side),.038,.038,honey,4)
        if i in (2,3,4,5):
            pole(section(i,.45,side),section(i,.98,side),.044,.045,'684633',4)
    polygon([section(i,.23,-1),section(i,.23,1),section(i+1,.23,1),section(i+1,.23,-1)],bark)
for i in (0,7):
    polygon([section(i,.23,-1),section(i,.23,1),section(i,1,1),section(i,1,-1)],bark)
    z,w,h = stations[i]
    pole((0,h-.54,z),(0,h+.11,z),.054,.063,wood)
    pole((0,h+.026,z),(0,h+.084,z),.071,.072,cord)
for x in [-.225,-.075,.075,.225]:
    box(x,-.066,.02,.143,.044,2.38,'815637' if x<0 else '926443')
for z,w in [(-1.11,.85),(-.43,1.32),(.36,1.29),(1.23,.52)]:
    box(0,.235,z,w,.073,.22,'d0a575' if z==-.43 else wood)
    for sign in (-1,1):
        box(sign*(w/2-.078),.236,z,.044,.08,.23,cord)
for x in (-.66,.66):
    box(x,.3,-.22,.15,.16,.12,bark)
    box(x,.38,-.22,.16,.047,.13,honey)
# Une amarre lovée sur la plage arrière.
for radius in (.084,.135):
    points = ring(0,.294,-1.11,radius,.65*radius,10)
    for i in range(len(points)):
        pole(points[i-1],points[i],.018,.018,cord,3)
finish('hull',(3,0,5))
for sign,name in [(-1,'port'),(1,'starboard')]:
    pole((-.34*sign,0,0),(.97*sign,0,0),.035,.044,honey,6)
    for x,c in [(-.31,bark),(.04,cord),(.87,teal)]:
        pole((sign*x,0,0),(sign*(x+.088),0,0),.052,.052,c)
    sections = [(.91,.045,-.01),(1.11,.137,-.077),(1.42,.124,-.134),(1.56,.078,-.17)]
    strips = [[(sign*x,y+v,z*w) for v,z in [(-.026,0),(0,1),(.026,0),(0,-1)]]
              for x,w,y in sections]
    for i,c in enumerate([wood,'b85b30','f3cd82']):
        join(strips[i],strips[i+1],[c])
    polygon(strips[-1],cord)
    finish(name,(3+sign*.66,.28,4.78))

# Goulet noir. Les quatre pierres du bac sont ajoutées selon le chargement réel.
box(0,-.2,0,1.05,.13,.67,bark)
for sign in [-1,1]:
    for i,c in enumerate([wood,honey,wood]):
        box(0,-.125+i*.143,sign*.325,1.04,.112,.066,c)
        box(sign*.5,-.125+i*.143,0,.064,.112,.61,bark)
    for z in [-.338,.338]:
        box(.444*sign,0,z,.092,.52,.094,teal)
        box(.444*sign,.18,z,.101,.063,.108,cord)
        pole((.444*sign,.23,z),(.068*sign,.555,0),.026,.028,cord,4)
pole((-.14,.57,0),(.14,.57,0),.103,.103,honey,8)
finish('basket',(-1,1,4))

a = ring(0,-.18,0,.79,.78,6)
b = ring(.09,.31,-.04,.72,.68,6)
c = ring(.125,.36,-.056,.71,.67,6)
d = [(x,y+.19*x-.14*z,z) for x,y,z in ring(.21,.64,-.1,.6,.54,6)]
join(a,b,['30374a','384157'])
join(b,c,['6c7383'])
join(c,d,['475165','566379'])
polygon(d,'737f8c')
polygon(a[::-1],'292f3e')
finish('basalt',(4,0,-3))

for i in range(8):
    a,h = i*2.399,.43+.28*cos(i)**2
    sections = []
    for t,w in [(0,.032),(.48,.082),(.8,.045),(1,.004)]:
        x = (.1+.28*t)*cos(a)+.11*t*t
        z = (.1+.209*t)*sin(a)+.49*t*t
        sections.append([(x+s*w*sin(a),h*t,z-s*w*cos(a)) for s in [-1,1]])
    for p,q,c in zip(sections,sections[1:],['595538','859050','c5b87d']):
        polygon([*p,*q[::-1]],c)
finish('bent',(6,0,-3))

# Dalle en surplomb. L'origine est au sol, au centre de l'abri.
lo = ring(-.49,2.09,-.66,2.21,1.59,8,.2)
mid = ring(-.52,2.45,-.66,2.45,1.78,8,.2)
hi = ring(-.71,2.81,-.65,2.05,1.38,8,.2)
join(lo,mid,['586567','717e74'])
join(mid,hi,['938e78','ada589'])
polygon(lo[::-1],'4f5d60')
polygon(hi,'b3ab8e')
for i in range(4):
    gem(-1.68+.46*i,2.806,-.95+.16*i,.59,.14,.51,'6f7853','90955e',5,i)
finish('ledge',(-1,0,-4))

# Stèle gravée d'un cap et de trois vagues.
gem(0,.19,0,.8,.39,.73,'626b68','8d9280',7)
box(0,.88,-.14,.91,1.35,.305,'b3af93')
gem(0,1.505,-.14,.49,.28,.206,'a69f85','cbc4a6',5)
for sign in [-1,1]:
    pole((sign*.245,1.058,.024),(0,1.356,.024),.032,.032,'4b605a',4)
for i in range(3):
    box(0,.66+i*.132,.024,.59-i*.087,.041,.036,'63756d')
finish('stele',(2,0,-4))

# Modules de paysage. Les dimensions et les teintes varient avec la graine.
def trimmed(y,scale,cut):
    return [(x*scale,y,z*scale) for x,z in
            [(-.5+cut,-.5),(-.5,-.5+cut),(-.5,.44),(-.42,.5),
             (.5-cut,.5),(.5,.5-cut),(.5,-.39),(.41,-.5)]]


def courses(rows,palettes):
    polygon(rows[0][::-1],'b5b4b1')
    for a,b,colors in zip(rows,rows[1:],palettes):
        join(a,b,colors)
    polygon(rows[-1],'ffffff')


courses([trimmed(-.5,.93,.12),trimmed(.31,1,.18),trimmed(.5,.88,.14)],
        [['e2e3dc','f6f7ef','d5d9d4'],['fffdf7','e6e9df']])
finish('ashlar',(8,0,-1))
courses([trimmed(-.5,.99,.064),trimmed(.36,1,.064),trimmed(.5,.96,.064)],
        [['dac8ba','ede3da'],['f3e8d2']])
for x in [-.41,.41]:
    pole((x,.496,0),(x,.545,0),.023,.022,'786d65',5)
finish('plank',(8,0,0))
courses([trimmed(-.5,.86,.12),trimmed(.28,1,.19),trimmed(.5,.81,.24)],
        [['e8e4d1','d5dacd'],['d4c8ad']])
box(.24,.51,.02,.088,.035,.71,'a49e78')
finish('wreck',(8,0,1))
courses([ring(0,-.8,0,1,.91,7),ring(0,.27,0,.98,1,7),
         ring(.024,.36,-.03,.96,.98,7),ring(-.11,.88,-.055,.69,.74,7)],
        [['c3c4cc','dddee4','f4f6f9'],['fffde5'],['ebece2','c8cbd1']])
finish('cliff',(8,0,3))
courses([ring(0,-.74,0,.78,.85,6),ring(0,.12,0,.97,.94,6),
         ring(-.22,.84,-.13,.53,.42,6)],
        [['ccd3df','e3e7ec'],['f8f6ed','d9dee4','e7e8ee']])
finish('reef',(8,0,5))

# Amers. Le feu possède sa propre matière lumineuse dans le moteur.
pole((0,-.22,0),(0,2.01,0),.164,.136,'785741',7)
pole((0,-.17,0),(0,.31,0),.36,.28,'514842',7)
for y in [.37,1.35,1.45]:
    pole((0,y,0),(0,y+.078,0),.18,.18,cord,7)
box(0,1.74,0,.59,.56,.4,wood)
for x in [-.29,.29]:
    for z in [-.24,.24]:
        box(x,2.24,z,.062,.61,.062,bark)
pole((0,2.51,0),(0,2.74,0),.52,.083,teal,6)
finish('lantern',(10,0,0))
for name,c in [('fork','50838a'),('diamond','987151')]:
    pole((0,-.04,0),(0,.48,0),.425,.32,'344e50',7)
    pole((0,.26,0),(0,1.77,0),.124,.092,c,6)
    for y in [.49,1.29]:
        pole((0,y,0),(0,y+.11,0),.145,.145,cord,6)
    if name == 'fork':
        for i in range(3):
            a = .27+i*tau/3
            pole((.13*cos(a),1.36,.13*sin(a)),(.77*cos(a),2.53,.77*sin(a)),.124,.101,c,5)
    else:
        gem(0,1.83,0,.49,.63,.49,'745339','b08a54',4,.785)
    finish(name,(10,0,2 if name=='fork' else 4))

for area in bpy.context.screen.areas:
    if area.type == 'VIEW_3D':
        space = area.spaces.active
        space.shading.color_type = 'VERTEX'
        space.region_3d.view_distance = 23
        space.region_3d.view_location = (2,-1,1)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Rivage.blend'),compress=True)
for obj in bpy.context.scene.objects:
    obj.location = (0,0,0)
bpy.ops.export_scene.gltf(filepath=str(root.parents[1]/'src/assets/rivage.glb'),
                          export_format='GLB',export_animations=False,
                          export_vertex_color='ACTIVE',export_materials='NONE')
