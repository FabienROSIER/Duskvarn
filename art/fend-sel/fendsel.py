"""Fend-Sel. Custom low-poly slate anatomy based on the approved orthographic sheet."""
from atelier_mesh import *

def crown_uv(p):
    x,y,_=p
    return (.5+x/2.42,(y+1.17)/2.39)

def orient(poly):
    coeff=sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(poly,poly[1:]+poly[:1]))
    return poly if coeff>0 else list(reversed(poly))

def slab(d,outline,mid,raised,weight,*,stone='crown',inner_salt=False,rough=.016):
    """Undercut, weathered bevel, then a shoulder skewed toward its stone ridge."""
    polygon=orient(outline);n=len(polygon);mx,my,_=mid
    layers=[]
    for layer,(sc,dz) in enumerate([(.867,-.103),(1,0),(.913,.076),(.60,.136)]):
      ids=[];row=[]
      for k,(x,y,z) in enumerate(polygon):
        eased=dz+rough*math.sin(5.41*k+.88*layer)*(0.4+layer*.23)
        q=(mx+(x-mx)*sc,my+(y-my)*sc,z+eased)
        if layer==3:
          q=(q[0],q[1],q[2]+.32*(raised[2]-z)*max(0,1.30-abs(q[0]-raised[0])))
        ids.append(d.vert(q,weight));row.append(q)
      layers.append((ids,row))
    for k in range(3):
      a,p=layers[k];b,q=layers[k+1]
      for i in range(n):
        j=(i+1)%n;f=[a[i],a[j],b[j],b[i]]
        if k>=1:
          d.face(f,[crown_uv(v) for v in [p[i],p[j],q[j],q[i]]],stone,False)
        else:
          use_salt=inner_salt and max(abs(p[i][0]),abs(p[j][0]))<.23
          d.face(f,[(i/n,.92),(j/n if j else 1,.89),(j/n if j else 1,.13),(i/n,.17)],
                 'salt' if use_salt else 'flank',False)
    a,p=layers[-1];ap=d.vert(raised,weight)
    for i in range(n):
      j=(i+1)%n;d.face([a[i],a[j],ap],[crown_uv(v) for v in [p[i],p[j],raised]],stone,False)
    base=list(reversed(layers[0][0]));uv=[(.50+math.cos(i*TAU/n)*.28,.50+math.sin(i*TAU/n)*.31) for i in range(n)]
    d.face(base,uv,'dark',False)

def hinge(d,a,b,r1,r2,weight,n=9,tiles=None,tile='joint'):
    """Tapered joint/exoskeleton: separate segments with a non-symmetric carved ridge."""
    P,Q=Vector(a),Vector(b); axis=(Q-P).normalized(); u=axis.cross(Vector((0,0,1)))
    if u.length<.05:u=axis.cross(Vector((0,1,0)))
    u.normalize();v=axis.cross(u)
    rings=[]
    for i,(p,r) in enumerate(zip([P,P.lerp(Q,.18),P.lerp(Q,.74),Q],
          [r1*.84,r1,r2,r2*.87])):
      ring=[]
      for j in range(n):
        c=math.cos(j*TAU/n);s=math.sin(j*TAU/n);shape=1+.09*math.cos(j*3.23+i*.51)+.06*math.sin(j+i*2.7)
        ring.append(tuple(p + r*shape*(u*pw(c,.80) + v*.86*pw(s,.84))))
      rings.append(ring)
    return d.rings(rings,tile,weight,smooth=True,tiles=tiles)

def pincer(d,x,y,sgn,z,w,stretch,weight,small=False):
    """An asymmetrical pair of rock jaws, not a sphere or a replicated claw scaled twice."""
    rows=[];n=10 if not small else 9
    # (depth, bias lateral, width, vertical center, max thickness).
    if small:
      profiles=[(0,0,.107,0,.107),(.10,.034,.163,.015,.166),(.225,.071,.164,.015,.141),
                (.34,.123,.114,-.018,.107),(.466,.159,.048,-.057,.069),(.520,.140,.012,-.066,.022)]
    else:
      profiles=[(0,0,.149,0,.123),(.105,.049,.257,.012,.221),(.225,.096,.313,.018,.258),
                (.350,.168,.247,-.006,.196),(.449,.218,.153,-.046,.139),
                (.540,.216,.080,-.063,.091),(.604,.180,.017,-.073,.029)]
    for k,(dep,bias,width,dz,ht) in enumerate(profiles):
      row=[]
      for j in range(n):
        a=j*TAU/n;c=math.cos(a);s=math.sin(a);warp=1+.072*math.cos(a*3+2.6*k)
        row.append((x+sgn*bias+w*width*pw(c,.68)*warp,
            y-stretch*dep+.050*c*dep+.025*s*dep,z+dz+ht*.63*pw(s,.71)*warp))
      rows.append(row)
    d.rings(rows,'claw',weight,smooth=False,tiles={0:'flank'})

def cheek(d,sign,outer=(.294,-.980,.799)):
    x,y,z=outer; x*=sign
    # The amber ring is pigment on stone, with an inset iris and no illumination.
    d.loft([(z-.078,x,y+.002,.075,.062,.80),(z-.053,x,y-.020,.104,.083,.85),(z+.026,x,y-.007,.095,.086,.81),
            (z+.060,x,y+.018,.062,.067,.88)],9,'dark',fixed('Body'),smooth=True)
    d.loft([(z-.055,x,y-.080,.039,.037,.90),(z-.031,x,y-.096,.057,.044,.88),
            (z+.020,x,y-.088,.053,.041,.88),(z+.043,x,y-.076,.032,.030,.90)],
            10,'eye',fixed('Body'),smooth=True)

def feet(d,sign,row):
    is_front=row=='F';side='L' if sign>0 else 'R';short=row+side
    y=-.323 if is_front else .451
    xHip=sign*.747;leg=f'Leg_{short}';shin=f'Shin_{short}';socket=f'Sole_{short}'
    hx=(xHip,y,.694)
    knee=(sign*(1.189 if is_front else 1.142),y+(-.235 if is_front else .25),.563 if is_front else .504)
    toe=(sign*(1.370 if is_front else 1.329),y+(-.342 if is_front else .406),.069)
    # Dark narrow hinges. Two distinct blocks of stone on every limb (four, not six legs).
    d.loft([(.567,xHip,y,.140,.137,.83),(.628,xHip,y,.186,.166,.81),(.734,xHip,y,.193,.171,.77),
            (.802,xHip,y,.155,.132,.88)],9,'joint',fixed(leg),smooth=True)
    hinge(d,hx,knee,.166,.134,fixed(leg),n=8,tile='leg',tiles={0:'flank'})
    d.loft([(knee[2]-.099,knee[0],knee[1],.106,.084,.73),(knee[2]-.058,knee[0],knee[1],.136,.122,.78),
            (knee[2]+.038,knee[0],knee[1]+.016,.139,.128,.85),(knee[2]+.079,knee[0]-.028*sign,knee[1]+.019,.091,.109,.89)],
            8,'joint',fixed(shin),smooth=True)
    hinge(d,knee,toe,.143,.119,fixed(shin),n=8,tile='leg')
    d.loft([(0,toe[0]-.014*sign,toe[1]-.042,.130,.163,.70),(.035,toe[0],toe[1]-.033,.143,.174,.67),
            (.109,toe[0]-.001*sign,toe[1]-.006,.130,.148,.71),(.160,toe[0]-.013*sign,toe[1]+.016,.090,.100,.75)],
            8,'flank',fixed(shin),smooth=False,tiles={0:'dark'})
    return (leg,shin,socket,hx,knee,toe)

def arms(d,sign):
    side='L' if sign>0 else 'R'; small=sign>0
    base=f'Arm_{side}';pal=f'Claw_{side}';jaw=f'Jaw_{side}';tip=f'Tip_{side}'
    anchor=(sign*(.455 if small else .481),-.683,.583)
    kn=(sign*(.761 if small else .735),-.830,.472)
    wrist=(sign*(.703 if small else .789),-.988,.321 if small else .335)
    d.loft([(.456,anchor[0],anchor[1],.125,.135,.78),(.538,anchor[0],anchor[1],.162,.166,.79),
            (.629,anchor[0],anchor[1]+.023,.171,.137,.76),(.712,anchor[0],anchor[1]+.048,.118,.123,.82)],
            9,'joint',fixed(base),smooth=True)
    hinge(d,anchor,kn,.165,.138,fixed(base),n=9,tile='leg')
    hinge(d,kn,wrist,.141,.129,fixed(base),n=9,tile='joint',tiles={1:'leg'})
    pincer(d,wrist[0],wrist[1],sign,wrist[2],.80 if small else 1.,.96 if small else .995,fixed(pal),small)
    jawBase=(wrist[0]-sign*(.105 if small else .147),wrist[1]-.174,wrist[2]+(.040 if small else .049))
    # Chisel finger points inward; narrow real aperture remains visible at quarter view.
    d.lathe([jawBase,
        (jawBase[0]-sign*.114,jawBase[1]-.072,jawBase[2]+.062),
        (jawBase[0]-sign*.112,jawBase[1]-.190,jawBase[2]+.055),
        (jawBase[0]-sign*.079,jawBase[1]-.281,jawBase[2]+.031),
        (jawBase[0]+sign*.012,jawBase[1]-.328,jawBase[2]+.010)],
      [.090 if small else .112,.092 if small else .117,.071 if small else .099,.037 if small else .057,.014],
      7,'claw',fixed(jaw))
    end=(wrist[0]+sign*(.14 if small else .18),wrist[1]-(.499 if small else .599),wrist[2]-.071)
    return base,pal,jaw,tip,anchor,kn,wrist,jawBase,end

def make_fend():
    d=Tailleur();f=fixed('Body');ankles=[];pincers=[]
    # Faceted dark cephalothorax; broad underside with clearance between the four planted feet.
    d.loft([(.224,0,.147,.46,.54,.79),(.321,0,.146,.67,.67,.73),
            (.460,0,.126,.79,.78,.70),(.610,0,.077,.857,.832,.68),
            (.763,0,.069,.830,.884,.71),(.921,0,.073,.731,.813,.76),
            (1.004,0,.076,.624,.690,.83)],14,'belly',f,smooth=True)
    d.loft([(.387,0,-.644,.405,.21,.76),(.481,0,-.666,.545,.264,.68),(.633,0,-.716,.536,.262,.67),
           (.763,0,-.717,.472,.215,.73),(.848,0,-.685,.341,.197,.85)],12,'dark',f,smooth=True)
    d.loft([(.569,0,-.885,.131,.086,.70),(.721,0,-.890,.192,.130,.70),
            (.801,0,-.907,.163,.135,.66),(.893,0,-.888,.116,.103,.75)],8,'belly',f,smooth=False)
    d.loft([(.84,0,.071,.356,.730,.71),(1.04,0,.018,.392,.752,.70),
            (1.163,0,-.021,.336,.748,.78),(1.294,0,-.033,.230,.643,.80),
            (1.427,-.015,.033,.131,.454,.84)],14,'flank',f,smooth=True,tiles={0:'belly'})
    # Pale mineral deposit on the recessed break face, not a light. Closed valves mostly hide this face.
    strata=[(-.884,1.144,-.142,.022,.104),(-.694,1.211,-.186,-.014,.135),
            (-.484,1.283,-.170,.037,.199),(-.260,1.329,-.148,.019,.157),
            (-.044,1.347,-.126,-.037,.156),(.161,1.335,-.142,-.013,.126),
            (.424,1.262,-.128,.021,.120),(.635,1.185,-.131,-.036,.138)]
    deposit=[]
    for y,z,l,c,r in strata:
      deposit.append([d.vert((l,y,z-.047),f),d.vert((c-.027,y-.012,z+.018),f),
                      d.vert((c+.028,y+.009,z+.012),f),d.vert((r,y,z-.061),f)])
    for k in range(len(deposit)-1):
      a,b=deposit[k:k+2]
      for j in range(3):
        q=[(j/3,k/7),((j+1)/3,k/7),((j+1)/3,(k+1)/7),(j/3,(k+1)/7)]
        d.face([a[j],a[j+1],b[j+1],b[j]],q,'flank' if j==1 else 'salt',False)
    for sign in (-1,1):
      cheek(d,sign)
      ribbon=[]
      spine=[(.148,-.682,1.228,.058),(.190,-.510,1.285,.105),(.205,-.260,1.320,.119),
             (.204,-.004,1.332,.115),(.177,.224,1.332,.089),(.156,.430,1.302,.083),
             (.143,.573,1.260,.054)]
      for k,(x,y,z,wed) in enumerate(spine):
        ribbon.append([d.vert((sign*(x-wed*.45),y,z+.005),f),
            d.vert((sign*(x+wed*.29),y+.005,z+.036),f),
            d.vert((sign*(x+wed*.71),y+.009,z-.029),f)])
      for k in range(len(ribbon)-1):
        for j in [0,1]:
          a,b=ribbon[k:k+2];p=[a[j],a[j+1],b[j+1],b[j]];UV=[(.11+j*.31,.11+k*.12),(.42+j*.31,.11+k*.12),(.42+j*.31,.23+k*.12),(.11+j*.31,.23+k*.12)]
          if sign<0:p.reverse();UV.reverse()
          d.face(p,UV,'salt' if j==0 else 'flank',False)

      # Closed profile wears its moss skirt low. The matte ivory fracture runs through three plaques.
      d.loft([(.674,sign*.777,.375,.104,.250,.79),(.745,sign*.814,.324,.175,.369,.72),
              (.883,sign*.806,.275,.218,.441,.78),(1.046,sign*.756,.281,.187,.384,.76)],
              11,'moss',f,smooth=False,
              warp=lambda q,k,c,s:(q[0],q[1],q[2]+(.052*math.cos(c*7)-.034*c)*(1-k*.19)))
      w=fixed('Plate_L' if sign>0 else 'Plate_R')
      coords=[(.035,-1.035,1.098),(.308,-1.065,1.095),(.662,-.958,1.028),
          (.883,-.743,.975),(1.032,-.363,.905),(1.052,.106,.931),
          (.952,.550,.912),(.773,.805,.887),(.503,.934,.898),(.229,.976,.973),(.034,.830,1.117)]
      outline=[(sign*x,y+.034*sign*abs(x),z+.025*sign*max(0,x-.25)) for x,y,z in coords]
      slab(d,outline,(sign*.47,.071,1.14),(sign*.373,.091+(sign*.032),1.422),w,inner_salt=True)
      # The lower eroded lip has broad natural chips, not additional load-bearing limbs.
      for k in range(2):
        sx=sign*(.88+.095*k); y=.46-.31*k; z=.983-.041*k
        d.loft([(z-.105,sx,y,.081,.099,.78),(z-.047,sx,y+.025,.125,.143,.73),
                (z+.073,sx-sign*.022,y,.097,.097,.81)],7,'flank' if k else 'moss',w,smooth=False)
      for row in 'FB':ankles.append(feet(d,sign,row))
      pincers.append(arms(d,sign))
    keel=[(-.472,-.315,1.455),(-.182,-.532,1.470),(.149,-.514,1.465),
          (.452,-.307,1.440),(.507,.036,1.434),(.415,.446,1.404),
          (.233,.634,1.409),(-.169,.670,1.392),(-.454,.462,1.433),(-.513,.104,1.442)]
    slab(d,keel,(-.025,.100,1.502),(-.067,.168,1.701),fixed('Plate_Center'),rough=.020)
    return d,ankles,pincers

def make_rig(ankles,pincers):
    arm=bpy.data.armatures.new('Armature intertidale');rig=bpy.data.objects.new('FendSel_Rig',arm)
    bpy.context.collection.objects.link(rig);rig.show_in_front=True;arm.display_type='OCTAHEDRAL'
    rig.select_set(True);bpy.context.view_layer.objects.active=rig
    bpy.ops.object.mode_set(mode='EDIT')
    def add(name,a,b,parent=None,helper=False):
      bone=arm.edit_bones.new(name);bone.head=a;bone.tail=b
      if parent:bone.parent=arm.edit_bones[parent]
      bone.use_connect=False;bone.use_deform=not helper
      vec=(bone.tail-bone.head).normalized();aim=Vector((0,-1,0))
      if abs(aim.dot(vec))>.984:aim=Vector((0,0,1))
      bone.align_roll(aim)
      return bone
    add('Anchor',(0,0,0),(0,0,.45),helper=True)
    add('Body',(0,.10,.565),(0,.10,1.001),'Anchor')
    add('Plate_Center',(0,.04,1.391),(0,.04,1.638),'Body')
    for sign,side in [(-1,'R'),(1,'L')]:
      add('Plate_'+side,(sign*.201,.031,1.288),(sign*.201,.031,1.545),'Body')
    for leg,shin,socket,hip,knee,toe in ankles:
      add(leg,hip,knee,'Anchor');add(shin,knee,toe,leg)
      p=(toe[0],toe[1]-.038,0);add(socket,p,(p[0],p[1]-.142,0),shin,True)
    for base,pal,jaw,tip,anchor,kn,wrist,jawBase,end in pincers:
      add(base,anchor,wrist,'Body');add(pal,wrist,end,base)
      add(jaw,jawBase,(jawBase[0],jawBase[1]-.254,jawBase[2]+.024),pal)
      add(tip,end,(end[0],end[1]-.102,end[2]),pal,True)
    bpy.ops.object.mode_set(mode='OBJECT')
    for b in arm.bones:
      b.inherit_scale='NONE'
      if not b.use_deform:b.color.palette='THEME04'
    rig['Contrat']='Origine centre de collision, sol. Blender -Y et glTF +Z devant. Droite anatomique (grosse pince) -X.'
    rig['Alerte']='Valve L/R indépendantes, plaque médiane structurante. Les quatre Sole_* restent fixes en pose d’alerte.'
    return rig
