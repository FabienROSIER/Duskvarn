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
            x,y,z = mesh.vertices[mesh.loops[i].vertex_index].co
            # Rehauts directionnels sur les pointes, ombre colorée à la base.
            variation = .97+.044*sin(x*18+z*4+y*7)
            if name in ('trunk','berry','rocks','reeds','stump'):
                variation *= .72+.34*min(1,max(0,z*2.7))
            if name == 'crown':
                variation *= .91+.16*(z-3)/3+.052*cos(y*6+x*4)
            attr.data[i].color_srgb = (*(min(1,v*variation) for v in rgb),1)
    # Souder les arêtes communes pour que les pièces restent éditables.
    # Les deux faces de la toile ont des orientations opposées nécessaires au jeu.
    if name not in ('canvas','sail'):
        edit = bmesh.new()
        edit.from_mesh(mesh)
        bmesh.ops.remove_doubles(edit,verts=list(edit.verts),dist=.00001)
        edit.to_mesh(mesh)
        edit.free()
        mesh.update()
    if name in ('trunk','crown','berry','rocks','reeds','logs','stump','hearth','flame'):
        for face in mesh.polygons:
            face.use_smooth = True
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


def bud(x,y,z,w,h,d,c,n=7):
    """Volume de feuillage arrondi et dégradé par étages."""
    rows = [ring(x+.09*w*t,y+t*h,z,r*w,r*d,n) for t,r in
            [(-.83,.47),(-.28,.97),(.38,.91),(.86,.47)]]
    polygon(rows[0][::-1],c[0])
    for i in range(3):
        join(rows[i],rows[i+1],[c[i]])
    polygon(rows[-1],c[-1])


def frond(p,a,length,rise,width,tint):
    x,y,z = p
    v = Vector((cos(a),0,sin(a)))
    across = Vector((-sin(a),0,cos(a)))*width
    base = Vector(p)
    tip = base+v*length+Vector((0,rise,0))
    mid = base.lerp(tip,.54)+Vector((0,width*.67,0))
    crest = mid+Vector((0,width*.39,0))
    for side in (-1,1):
        edge = mid+across*side
        for tri in [[base,edge,crest],[crest,edge,tip]]:
            polygon(tri if side==1 else tri[::-1],tint)
    polygon([base,mid-across,tip,mid+across],'295044')


def mushroom(x,y,z,k):
    pole((x,y,z),(x,y+.22*k,z),.052*k,.035*k,'f6d69e')
    bud(x,y+.22*k,z,.143*k,.092*k,.143*k,['ffd98d','c54324','ff7c37','ffb45b'])


# Racines en contrefort et nervures en spirale du vieux pin.
spine = [(0,-.12,0,.49),(.06,.38,-.04,.34),(.13,1.21,-.06,.25),
         (.03,1.85,-.03,.22),(.27,2.52,-.1,.19),(.56,3.38,-.19,.145),
         (.68,4.36,-.17,.094),(.97,5.25,-.28,.04)]
rings = [ring(x,y,z,r,r*.9,12,i*.123) for i,(x,y,z,r) in enumerate(spine)]
for a,b in zip(rings,rings[1:]):
    join(a,b,['734236','975038','81412d','a7623c','5a342e','8a4c34'])
for i in range(6):
    a = i*tau/6
    pole((.84*cos(a),-.08,.8*sin(a)),(.06,.5,-.05),.05,.155,wood,5)
    for j in (0,1,2):
        x,y,z,r = spine[j+1]
        q = a-(j+1)*.123
        X,Y,Z,R = spine[j+2]
        pole((x+r*cos(q),y,z+r*.88*sin(q)),
             (X+R*cos(q-.123),Y,Z+R*.9*sin(q-.123)),.021,.003,'542d2a',3)
for i in range(8):
    a = 2.4*i
    y = 2.25+i*.145
    elbow = (.36+.75*cos(a),y+.23,.74*sin(a))
    pole((.31,y,-.09),elbow,.121,.092,bark)
    pole(elbow,(.4+1.23*cos(a),y+.92,1.15*sin(a)),.093,.043,wood)
pole((.1,1.42,0),(-.39,1.71,.14),.125,.081,bark,7)
pole((-.39,1.71,.14),(-.41,1.724,.147),.076,.071,'edb764',7)
for i in range(3):
    mushroom(-.38+.17*i,.014,.43+.07*sin(i*3),[.9,1.3,.68][i])
finish('trunk',(0,0,0))

# Couronnes de rameaux retombants. Chaque panache possède un bord dentelé.
for level,(cx,y,r,h,n) in enumerate([(.24,3.34,1.98,1.22,9),(.45,3.87,1.69,1.12,8),
                                     (.65,4.46,1.31,1.01,7),(.81,5.01,.92,1.05,6)]):
    palette = [('123937','176052','398458'),('154741','237663','56a15c'),
               ('175044','368b59','75b755'),('276146','58a34d','a0c94f')][level]
    for i in range(n):
        a = i*tau/n+level*1.52
        length = r*(1+.11*sin(i*13.4+level))
        base = y+.1*sin(i*4.31)
        rows = []
        for j,(reach,alt,w) in enumerate([(.67,-.23,.29),(.71,.09,.38),(.48,.54,.32),(.19,.89,.16)]):
            row=[]
            for l in range(6):
                b = a+l*tau/6
                row.append((cx+length*(reach*cos(a)+w*cos(b)),
                            base+h*alt-.15*cos(b-a),-.18+length*(reach*sin(a)-w*sin(b))))
            rows.append(row)
        polygon(rows[0][::-1],palette[0])
        for j in range(3):
            join(rows[j],rows[j+1],[palette[j]])
        polygon(rows[-1],palette[2])
        for sign in (-1,1):
            frond((cx+length*.68*cos(a),base+.2,-.18+length*.68*sin(a)),
                  a+sign*.29,length*.49,-.34,length*.135,palette[2])
bud(.91,5.78,-.18,.34,.62,.34,['287657','539b51','95c955','c7d968'])
finish('crown',(0,0,0))

for i in range(5):
    a=i*tau/5
    pole((.58*cos(a),-.07,.58*sin(a)),(0,.35,0),.05,.116,bark)
pole((0,-.14,0),(.04,.48,0),.36,.282,bark,12)
for i,c in enumerate(['ebba71','a96535','efbc72','b77842','e2a563']):
    pole((.04,.48+.005*i,0),(.04,.485+.005*i,0),.251-i*.05,.251-i*.05,c,12)
for i in range(2):
    mushroom(.33,.04,.16*i,.91-i*.29)
finish('stump',(3,0,1))

for i in range(3):
    a,b = Vector((-.59,.13+.20*(i==2),.08+i*.28 if i<2 else .22)),Vector((.56-i*.09,.18+.2*(i==2),-.2+i*.16))
    pole(a,b,.136,.105,[wood,bark,'a46138'][i],8)
    d = (b-a).normalized()
    for p,s in [(a,-1),(b,1)]:
        for j,c in enumerate([cord,'a06033','f3bf7e']):
            pole(p+d*s*j*.008,p+d*s*(j+1)*.008,.1-.03*j,.1-.03*j,c,7)
    pole(a.lerp(b,.6),a.lerp(b,.6)+Vector((.21,.19,-.14)),.055,.019,wood)
finish('logs',(4.6,0,1))

for x,y,z,w,h,d in [(-.32,.16,.12,.43,.48,.45),(.2,.3,-.08,.46,.88,.4),(.45,.09,.38,.28,.31,.23)]:
    rows=[ring(x-.11*t,h*t,z-.07*t,w*k,d*k,7,x+.13*t) for t,k in
          [(-.22,.84),(.23,1),(.48,.93),(.53,.925),(.84,.8),(1,.54)]]
    for a,b,c in zip(rows,rows[1:],['394156','51607b','d6dac9','657592','92a5ac']):
        join(a,b,[c])
    polygon(rows[-1],'bfcab9')
    for j in range(3):
        bud(x-.22+j*.1,h-.025,z-.09,.128,.081,.105,['476045','70904a','98ab50','b1bf62'],5)
finish('rocks',(6.2,0,1))

for i in range(7):
    a = i*2.4
    x,z = .59*cos(a),.59*sin(a)
    h = .95+i%3*.185
    pole((x*.35,-.05,z*.35),(x,h,z),.033,.017,'b4984d',4)
    bud(x,h,z,.123,.285,.121,['ab6b31','dfad5e','ffe29d','fff8cc'],6)
    for j in (-1,1):
        frond((x*.34,.02,z*.34),a+j*.52,.54,.54+i%3*.11,.101,'6f9c46' if j==1 else 'a2b857')
finish('reeds',(3,0,-1))

for i in range(7):
    a=i*2.4
    x,z = .34*cos(a),.34*sin(a)
    h=.31+i%3*.095
    bud(x,h,z,.36,.33,.32,['143d3d','276540','519643','88b941'],6)
    for j in (-1,1):
        frond((x,h+.19,z),a+j*.77,.36,.1,.132,'77b83c')
        bud(x*1.34+.076*j,h+.256,z*1.34,.107,.121,.109,['941934','df2841','ff593d','ffae65'],5)
finish('berry',(4.6,0,-1))
for i in range(6):
    x,z = cos(i*2.4),sin(i*2.4)
    polygon([(x*.1-z*.065,-.03,z*.1+x*.065),(x*.1+z*.065,-.03,z*.1-x*.065),
             (x*.47,.19+.041*i,z*.47)],['53714a','788956','8d995d'][i%3])
finish('grass',(6.2,0,-1))
for i in range(3):
    gem(i*.25-.19,.06,i%2*.16,.23-i*.04,.12,.17,'645d56',['b8ac8c','889799','766f62'][i],4,i)
for i in range(5):
    a=.49*i
    pole((.05,.11,.08),(.05+.18*cos(a),.18,.08+.18*sin(a)),.011,.036,'f1bc8a',3)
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
# Lanterne suspendue et anneaux de corde.
for x in (-1.7,1.7):
    for z,h in [(-1.23,2.44),(1.23,1.91)]:
        for i in range(4):
            y=h-.23+i*.05
            pole((x,y,z),(x,y+.035,z),.129,.129,'dfab5b',9)
        pole((x,0,z),(x,.3,z),.152,.125,'41342e',8)
pole((-1.29,1.9,1.24),(-1.29,1.51,1.24),.017,.017,bark)
pole((-1.29,1.19,1.24),(-1.29,1.49,1.24),.149,.124,'ffad32',8)
for y in [1.16,1.48]:
    pole((-1.29,y,1.24),(-1.29,y+.081,1.24),.195,.145,teal,8)
for i in range(4):
    x,z=-1.29+.14*cos(i*tau/4),1.24+.14*sin(i*tau/4)
    pole((x,1.18,z),(x,1.51,z),.018,.018,bark)

finish('frame',(-5,0,0))

# Auvent en toile huilée. Les coutures suivent la flèche du tissu.
def canvas(u,v,lift=0):
    return ((u-.5)*(3.92-.18*sin(v*3.14159)),
            2.64-.55*v-.145*sin(v*3.14159)-.09*sin(u*3.14159)*sin(v*3.14159)
            +.022*cos(12*tau*u)*abs(2*u-1)+lift,2.88*v-1.44)


def cloth(points,c):
    polygon(points,c)
    polygon(points[::-1],c)


def stitch(path,radius,c,n=5):
    for a,b in zip(path,path[1:]):
        pole(a,b,radius,radius,c,n)


for i in range(48):
    u,w = i/48,(i+1)/48
    panel=min(i,47-i)
    edge = ['752e27','b74428','d96432','b84428','f2bd66','236863','247371','1f5657']
    c=edge[panel] if panel<8 else ['e5ac61','ebb96c','f1c778','eeb76b'][i%4]
    for j in range(8):
        v,t=j/8,(j+1)/8
        cloth([canvas(u,v),canvas(u,t),canvas(w,t),canvas(w,v)],c)
    a,b=canvas(u,1),canvas(w,1)
    def hem(p,x):
        return (p[0],p[1]-.095-.18*sin(x*12*3.14159)**2,p[2]+.025)
    cloth([a,hem(a,u),hem(b,w),b],['a93525','bf5128','18585b','247773'][i//4%4])
for u in [1/12,11/12]:
    stitch([canvas(u,i/8,.02) for i in range(9)],.024,'ffdd84')
    a,b,c=canvas(u,1)
    pole((a,b,c),(a,b-.38,c),.024,.02,cord)
    bud(a,b-.36,c,.071,.084,.071,['8e431d','b8671f','ffb135','ffe291'])
    pole((a,b-.37,c),(a,b-.55,c),.035,.085,'b93927',9)
# Étoile des grèves, appliqué cousu sur le toit.
for i in range(8):
    a=tau*i/8
    for side in (-1,1):
        def patch(angle,r):
            return canvas(.5+.18*r*cos(angle),.5+.246*r*sin(angle),.019)
        cloth([patch(a,0),patch(a,1 if i%2==0 else .69),patch(a+side*tau/16,.34)],
              '206665' if side>0 else '183e4c')
for i in range(12):
    a=tau*i/12
    cloth([canvas(.5,.5,.052),canvas(.5+.029*cos(a),.5+.039*sin(a),.048),canvas(.5+.029*cos(a+tau/12),.5+.039*sin(a+tau/12),.048)],'b7482b')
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
for i in range(8):
    x=-1.15+i*.329
    for j in [-1,1]:
        stitch([(x+j*.08+.024*cos(i+t),.09+t*.21,.086) for t in range(8)],.009,'66402a',3)
    for y in [.61,1.55]:
        pole((x,y,.078),(x,y,.109),.041,.034,'55443e',7)
for x in [-1.26,1.26]:
    pole((x,2,.14),(x,2.23,.14),.125,.018,'f3b86b',8)

finish('wall',(-5,0,-2.5))

for i in range(9):
    a = tau*i/9
    bud(.58*cos(a),.135,.58*sin(a),.242,.21+i%3*.036,.231,
        ['373042','514c58',['7d8583','a99d81','677372'][i%3],'b1a99c'],8)
pole((0,.03,0),(0,.105,0),.49,.45,'432d29',9)
for i in range(3):
    x,z = .41*cos(i*tau/6),.41*sin(i*tau/6)
    pole((-x,.156,-z),(x,.215,z),.086,.072,'563629')
    pole((x,.215,z),(x*1.04,.218,z*1.04),.064,.061,'ee7c39')
finish('hearth',(-2,0,1))
for i in range(8):
    a = i*tau/8
    x,z = .208*cos(a),.208*sin(a)
    h = .53+.35*(i%3)
    rows = [ring(x+.14*t*sin(t*7+a),.21+h*t,z-.12*t*t,.19*r,.192*r,9)
            for t,r in [(0,.53),(.2,1),(.41,.78),(.68,.42),(.91,.17),(1,.008)]]
    for j in range(5):
        join(rows[j],rows[j+1],[['fffca4','ffda42','ff9726','ff5013','e93715'][j]])
    gem(x*1.65,.85+.097*i,z*1.41,.03,.063,.029,'ff8c26','ffdb48')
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
for x in (-1.18,1.18):
    for j in range(4):
        box(x,2.45+j*.072,.48,.33,.041,.354,honey)
    for h in (.31,2.23,2.84):
        pole((x,h,.59),(x,h,.655),.081,.065,'f7c470',9)
    pole((x,2.98,.48),(x,3.21,.48),.17,.018,'ebb35d',8)
    pole((x,2.39,.48),(x*.59,2.76,.48),.095,.087,wood)
# Roue à rayons et manivelle.
for i in range(12):
    a=i*tau/12
    def rim(t):
        return (.58,1.65+.47*cos(t),.64+.47*sin(t))
    pole(rim(a),rim(a+tau/12),.065,.065,honey,7)
    if i%2==0:
        pole((.58,1.65,.64),rim(a),.035,.043,bark)
        pole(rim(a),(.58,1.65+.62*cos(a),.64+.62*sin(a)),.043,.056,teal)

finish('winch',(-5,0,4))
pole((-1.17,0,0),(1.17,0,0),.046,.046,bark)
def point(u,t,lift=0):
    return ((u-.5)*(2.2-.52*t),-t*(1.28+.21*u)-.08*sin(u*3.14),
            .12+t*.28+.33*sin(t*3.14)+.025*cos(u*tau*6)+lift)
for i in range(24):
    for j in range(10):
        u,w,t,v=i/24,(i+1)/24,j/10,(j+1)/10
        c=['9f3522','d45d32','e7a548','195251','267a76','f8c874'][min(5,i,23-i)]
        cloth([point(u,t),point(u,v),point(w,v),point(w,t)],c)
for i in range(8):
    a=i*tau/8
    def mark(t,k):
        return point(.5+.207*cos(t)*k,.51+.31*sin(t)*k,.045)
    for side in (-1,1):
        cloth([mark(a,0),mark(a,.74 if i%2 else 1),mark(a+side*tau/16,.34)],
              '9e3524' if side==1 else 'd25723')
for u in [0,1]:
    stitch([point(u,i/10,.02) for i in range(11)],.021,cord)
finish('sail',(-5,2.66,5.37))
box(0,.29,0,.77,.55,.78,wood)
for i in range(5):
    box(.16*(i-2),.59,0,.153,.075,.82,[honey,'aa7346'][i%2])
for x in [-.25,.25]:
    box(x,.34,0,.08,.644,.855,cord)
    box(x,.34,.436,.116,.14,.026,teal)
for sign in [-1,1]:
    for j in range(4):
        box(0,.085+j*.133,sign*.392,.768,.119,.024,[wood,'ae7845'][j%2])
    for x in [-.25,.25]:
        for y in [.092,.526]:
            pole((x,y,sign*.424),(x,y,sign*.459),.029,.026,bark,7)
    box(0,.41,sign*.426,.149,.22,.043,teal)
    pole((0,.415,sign*.44),(0,.415,sign*.475),.047,.042,'e3a947',8)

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
                          (.81,.86,'ffd177'),(.86,1,'087e87')]:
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
# Étrave sculptée, œil de protection et banc peint.
for side in [-1,1]:
    pole((side*.17,.49,1.71),(side*.02,.85,1.92),.055,.065,'ce6530',5)
    for offset,r,c in [(0,.109,cord),(.016,.067,'163c46'),(.033,.023,'fff6be')]:
        pole((side*(.35+offset),.356,1.51),(side*(.369+offset),.356,1.51),r,r,c,7)
    for z in [-.43,.36]:
        box(side*.412,.276,z,.22,.012,.22,teal)
pole((0,.715,1.88),(0,.93,1.944),.084,.033,cord,8)

# Volute de proue et petit fanion safran fendu.
pole((0,.829,1.92),(0,1.14,1.88),.044,.025,wood,6)
for side in [-1,1]:
    polygon([(0,1.13,1.88),(.035,1.16,1.53),(.02,1.06,1.62),(.034,.99,1.49),(0,.96,1.9)][::side],'dc4b23')
for side in [-1,1]:
    for z in [-.43,.36]:
        gem(side*.41,.287,z,.061,.017,.067,'a76935','ffd575',4)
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
for sign in [-1,1]:
    for x in [-.444,.444]:
        for y in [-.105,.18]:
            pole((x,y,.377*sign),(x,y,.411*sign),.026,.028,'ffd777',8)
    for i in range(3):
        box(.52*sign,.072*i-.15,0,.033,.036,.51,honey)
for i in [-1,1]:
    pole((.14*i,.57,0),(.17*i,.57,0),.13,.13,teal,10)
    pole((.17*i,.57,0),(.184*i,.57,0),.067,.067,cord,8)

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
for i in range(12):
    a=tau*i/12
    x,z=-.61+1.97*cos(a),-.66+1.31*sin(a)
    bud(x,2.77,z,.41,.13,.299,['526241','6c813d','93ab54','bdc453'],6)
    if i in (1,2,5):
        mushroom(x,2.83,z,.74)

finish('ledge',(-1,0,-4))

# Stèle gravée d'un cap et de trois vagues.
gem(0,.19,0,.8,.39,.73,'626b68','8d9280',7)
box(0,.88,-.14,.91,1.35,.305,'b3af93')
gem(0,1.505,-.14,.49,.28,.206,'a69f85','cbc4a6',5)
for sign in [-1,1]:
    pole((sign*.245,1.058,.024),(0,1.356,.024),.032,.032,'4b605a',4)
for i in range(3):
    box(0,.66+i*.132,.024,.59-i*.087,.041,.036,'63756d')
# Rose des vents en incrustation dans la stèle.
for i in range(16):
    a=tau*i/16
    def inlay(t,r):
        return (r*cos(t),1.2+r*sin(t),.063)
    pole(inlay(a,.311),inlay(a+tau/16,.311),.018,.018,'356469')
    if i%2==0:
        cloth([inlay(a,0),inlay(a,.27 if i%4==0 else .19),inlay(a+.31,.092)],teal)
        cloth([inlay(a,0),inlay(a,.27 if i%4==0 else .19),inlay(a-.31,.092)],'c28037')
for i in range(6):
    bud(.36*cos(i),.38,.13+.14*sin(i),.147,.09,.16,['355349','547945','86a347','abb75c'])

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
for i in range(5):
    bud(.56*cos(i),.85,.56*sin(i),.238,.087,.19,['91a974','acc88a','d6e5ad','f0f9db'],5)
finish('cliff',(8,0,3))
courses([ring(0,-.74,0,.78,.85,6),ring(0,.12,0,.97,.94,6),
         ring(-.22,.84,-.13,.53,.42,6)],
        [['ccd3df','e3e7ec'],['f8f6ed','d9dee4','e7e8ee']])
for i in range(4):
    gem(.65*cos(i),.18,.65*sin(i),.24,.298,.181,'657285','a6b1c2')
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
for sign in [-1,1]:
    pole((-.3,2,sign*.25),(.3,2.48,sign*.25),.018,.018,bark)
    pole((.3,2,sign*.25),(-.3,2.48,sign*.25),.018,.018,bark)
for y in [1.42,1.93,2.49]:
    pole((0,y,0),(0,y+.045,0),.398,.398,honey,10)
bud(0,2.78,0,.107,.116,.107,['793926','b3652e','de893e','ffc969'])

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
    for i in range(3):
        pole((0,.73+.117*i,0),(0,.797+.117*i,0),.139,.139,'e6b458',9)
    for i in range(8):
        a=i*tau/8
        pole((.349*cos(a),.31,.349*sin(a)),(.385*cos(a),.31,.385*sin(a)),.044,.044,cord)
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
