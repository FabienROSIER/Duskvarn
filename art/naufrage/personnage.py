"""Authored volumes after approval of naufrage-planche-01.png (front + profile + back)."""
from atelier_mesh import *


def character():
    d=Tailleur(); spine=fixed('Spine'); hips=fixed('Hips'); head=fixed('Head')
    coat_weight=lambda p: between('Hips','Spine',sm(1.02,1.58,p[2]))
    cloth_weight=lambda p: between('Cape','Spine',sm(1.41,1.78,p[2]))
    hood_weight=lambda p: between('Spine','Head',sm(1.79,1.98,p[2]))
    # The unbleached smock emerges under the short split oilskin, as on the front and back plates.
    d.loft([(.845,0,.013,.323,.199,.73),(.880,0,.009,.337,.220,.70),(.972,0,.009,.319,.223,.75),
            (1.061,0,.005,.299,.204,.79),(1.124,0,0,.272,.187,.84)],14,'lining',hips,
            warp=lambda q,k,c,s:(q[0],q[1]-.014*c,q[2]+(.028*c+.015*math.cos(c*15))*max(0,1-k*.42)))
    def coat_cut(q,k,c,s):
        x,y,z=q
        if k<4:z+=(1-k*.30)*(.062*c+.063*max(0,-s)*math.sin(c*4.6)+.066*max(0,(-s-.83)*5.5))
        return x,y-.016*s*math.cos(c*6.4)*max(0,1-k*.22),z
    d.loft([(.966,0,.020,.338,.228,.77),(1.02,0,.018,.341,.226,.82),
            (1.12,-.005,.014,.325,.207,.81),(1.201,0,.004,.293,.200,.81),
            (1.304,0,.002,.315,.201,.82),(1.450,0,.002,.355,.223,.82),(1.59,0,.005,.373,.225,.85),
            (1.713,0,.011,.351,.198,.84),(1.772,0,.016,.217,.151,.89)],16,'coat',coat_weight,warp=coat_cut)
    # Belt angled as in the direct front view; buckle is dark metal rather than jewellery.
    d.loft([(1.184,0,.003,.302,.211,.77),(1.202,0,.003,.320,.219,.74),(1.248,0,.002,.315,.215,.74),
            (1.258,0,.002,.297,.208,.76)],14,'strap',coat_weight,warp=lambda q,k,c,s:(q[0],q[1],q[2]-.044*c))
    d.rivet((-.064,-.222,1.226),.092,.056,.025,'brass',coat_weight)
    d.rivet((-.061,-.237,1.226),.051,.032,.011,'strap',coat_weight)
    # The neck, tailored hood opening and a sharp layered face under a real visor.
    d.loft([(1.690,0,.006,.136,.137,.88),(1.817,0,-.013,.126,.132,.88),(1.955,0,-.016,.139,.136,.88)],12,'skin',hood_weight)
    d.loft([(1.843,-.003,-.062,.083,.086,.89),(1.878,-.008,-.064,.111,.111,.78),
           (1.928,-.007,-.068,.139,.142,.75),(1.990,-.003,-.061,.158,.173,.81),
           (2.057,0,-.056,.161,.176,.92),(2.116,0,-.051,.154,.161,.89),
           (2.168,0,-.030,.135,.138,.93),(2.203,0,-.02,.087,.102,.94)],14,'skin',head)
    outline=[(0,2.347),(-.106,2.311),(-.155,2.263),(-.174,2.185),(-.199,2.092),(-.217,1.973),
       (-.193,1.923),(-.117,1.890),(0,1.868),(.119,1.887),(.198,1.924),
       (.224,1.972),(.209,2.082),(.170,2.198),(.146,2.273),(.108,2.309)]
    layers=[(.228,.43,.48,-.012),(.220,.78,.70,-.012),(.151,.928,.82,-.006),(.031,1.023,.964,-.004),
        (-.122,1.009,.99,0),(-.211,1.00,1.0,0),(-.242,.966,.972,-.005),(-.265,.827,.856,-.015),
        (-.209,.803,.830,-.014),(-.085,.717,.765,-.012)]
    rows=[]
    for k,(y,wx,wz,shift) in enumerate(layers):
      row=[]
      for j,(xx,zz) in enumerate(outline):
        z=2.087+(zz-2.087)*wz+shift
        front=min(k/5,1.)
        sweep=front*(-.079*sm(2.07,2.31,zz)+.048*sm(.045,.222,abs(xx))-.026*(1-sm(1.879,1.985,zz)))
        row.append((xx*wx+.011*(zz-2.00), y+sweep,z))
      rows.append(row)
    hood_ids=d.rings(rows,'hood',head,caps=False,tiles={5:'cape_edge',6:'cape',7:'strap',8:'strap'})
    # Close both ends: outward waxed cap and dark concave lining behind the real face.
    # An empty tube would show the sky through the aperture.
    uv_cap=[(.5+math.cos(i*TAU/16)*.36,.5+math.sin(i*TAU/16)*.36) for i in range(16)]
    d.face(list(reversed(hood_ids[0])),list(reversed(uv_cap)),'hood',False)
    d.face(hood_ids[-1],uv_cap,'strap',False)
    # Fragmented brown bangs, small dark almond eyes and a face with a true nose bridge.
    fringe=[(-.138,-.225,2.106),(-.123,-.252,2.160),(-.079,-.253,2.205),(-.008,-.239,2.211),
       (.048,-.252,2.194),(.118,-.235,2.172),(.134,-.221,2.115),(.090,-.246,2.139),
       (.049,-.269,2.128),(.031,-.276,2.155),(-.013,-.273,2.136),(-.039,-.272,2.172),(-.082,-.259,2.141)]
    fringeBack=[(x*.94,y+.048,z+.004) for x,y,z in fringe];d.rings([fringe,fringeBack],'dark',head,smooth=False,flip=True)
    d.loft([(1.967,-.006,-.220,.024,.024,.81),(1.991,-.011,-.248,.030,.054,.78),
      (2.010,-.011,-.256,.030,.052,.83),(2.047,-.004,-.231,.019,.027,.86),(2.080,0,-.223,.012,.014,.93)],8,'skin',head,smooth=False)
    d.strap([(-.047,-.206,1.939,.010),(-.017,-.221,1.940,.012),
      (.010,-.222,1.939,.012),(.043,-.208,1.943,.009)],(0,-1,0),.005,'glove',head)
    for side in (-1,1):
      x=side*.071
      d.rivet((x,-.219,2.037),.052,.028,.021,'lining',head)
      d.rivet((x+.006*side,-.233,2.037),.018,.024,.012,'dark',head)
      d.strap([(x-.034,-.226,2.065+side*.007,.013),(x,-.232,2.073,.015),
        (x+.036,-.220,2.070-side*.009,.011)],(0,-1,0),.010,'dark',head)
    # A short angular capelet covers both shoulders. A long panel hangs only on the anatomical left.
    cd=[(1.577,.005,.006,.426,.268,.85),(1.618,.007,.008,.454,.283,.86),(1.700,.009,.012,.406,.272,.83),
        (1.789,.007,.017,.308,.227,.80),(1.872,0,.022,.204,.172,.87)]
    def capelet(q,k,c,s):
      x,y,z=q;lower=1-k/len(cd)
      return x,y-.019*max(0.,-s)*lower,z+.080*max(0.,-s)*lower+.026*c*lower+.022*s*math.cos(c*9.)*lower
    d.loft(cd,16,'cape',lambda p:between('Cape','Spine',sm(1.57,1.76,p[2])),warp=capelet,tiles={0:'cape_edge'})
    d.strap([(-.138,-.188,1.896,.105),(-.094,-.246,1.814,.124),(-.014,-.287,1.756,.106),
      (.062,-.275,1.783,.085),(.137,-.200,1.807,.064)],(0,-1,.37),.023,'cape',spine)
    # A single shoulder panel, falling into front/back leaves along the INSIDE of the left arm.
    # The open side cut is structural: neither leaf crosses the neutral swing plane of the arm.
    col=5;down=6
    for rear in (False,True):
      sign=1 if rear else -1; sheets=[]
      for inner in (False,True):
        sheet=[]
        for j in range(down+1):
          v=j/down; row=[]
          for i in range(col+1):
            u=i/col
            x=(.143+.205*u)+(.022+.048*u)*v-.033*math.sin(math.pi*v)*math.sin(math.pi*u)
            if rear:x-=.035*(1-u)*v
            hem=(.637 if not rear else .613)+.268*u**1.14+.027*(1-u)**5
            z=(1.68+.053*math.sin(math.pi*u))*(1-v)+hem*v
            y=sign*(.253+.017*math.sin(v*3.0)+.039*v-.009*u+
                .029*math.sin(u*math.pi)+.014*math.cos(u*math.tau*2+v*1.1)*min(1,v*3.)+
                (-.012 if inner else .006))
            row.append(d.vert((x,y,z),cloth_weight))
          sheet.append(row)
        sheets.append(sheet)
      for inner,sheet in enumerate(sheets):
        for j in range(down):
          for i in range(col):
            f=[sheet[j][i],sheet[j+1][i],sheet[j+1][i+1],sheet[j][i+1]]
            uv=[(i/col,j/down),(i/col,(j+1)/down),((i+1)/col,(j+1)/down),((i+1)/col,j/down)]
            if bool(rear)^bool(inner):f.reverse();uv.reverse()
            d.face(f,uv,'cape' if not inner else 'trim',True)
      a,b=sheets
      for j in range(down):
        for i in [0,col]:
          f=[a[j][i],a[j+1][i],b[j+1][i],b[j][i]]
          if not bool(i)^bool(rear):f.reverse()
          d.face(f,[(.012,j/down),(.012,(j+1)/down),(.028,(j+1)/down),(.028,j/down)],'lining',False)
      for i in range(col):
        f=[a[down][i],a[down][i+1],b[down][i+1],b[down][i]]
        if rear:f.reverse()
        d.face(f,[(i/col,.95),((i+1)/col,.95),((i+1)/col,.975),(i/col,.975)],'lining',False)
    # Existing motion contract: arm sleeves and boot cuff topology span the bend with blended weights.
    for sign in (-1,1):
      side='L' if sign>0 else 'R';up='UpperArm_'+side;fore='ForeArm_'+side;hand='Hand_'+side
      def sleeve_w(p):
        if p[2]>1.55:return between(up,'Spine',.42*sm(1.55,1.693,p[2]))
        return between(fore,up,sm(1.325,1.423,p[2]))
      d.loft([(1.131,sign*.522,-.052,.074,.074,.83),(1.189,sign*.510,-.054,.085,.092,.80),
         (1.235,sign*.490,-.047,.096,.090,.81),(1.331,sign*.454,-.026,.105,.106,.76),
         (1.389,sign*.435,-.016,.114,.104,.82),(1.472,sign*.407,.009,.114,.117,.86),
         (1.574,sign*.359,.024,.127,.120,.84),(1.651,sign*.337,.022,.116,.104,.88),
         (1.686,sign*.315,.017,.089,.082,.86)],10,'sleeve',sleeve_w,tiles={0:'lining',1:'lining'})
      d.loft([(.924,sign*.589,-.093,.040,.032,.78),(.964,sign*.576,-.093,.057,.044,.76),
              (1.032,sign*.557,-.081,.058,.050,.80),(1.070,sign*.544,-.068,.052,.054,.82),
              (1.135,sign*.524,-.057,.042,.053,.85),(1.157,sign*.516,-.052,.040,.044,.88)],8,'skin',fixed(hand))
      d.loft([(.982,sign*.520,-.133,.018,.021,.90),(1.011,sign*.515,-.129,.026,.027,.91),
              (1.066,sign*.517,-.103,.029,.035,.92),(1.097,sign*.535,-.079,.024,.024,.93)],6,'skin',fixed(hand))
      thigh='Thigh_'+side;shin='Shin_'+side;foot='Foot_'+side
      def lower_w(p):
        if p[2]>.956:return between(thigh,'Hips',.71*sm(.956,1.077,p[2]))
        return between(shin,thigh,sm(.495,.678,p[2]))
      d.loft([(.297,sign*.183,.007,.080,.086,.84),(.397,sign*.177,-.007,.092,.102,.82),
        (.504,sign*.173,-.062,.153,.144,.75),
        (.566,sign*.174,-.093,.149,.132,.82),(.629,sign*.181,-.071,.144,.139,.84),
        (.737,sign*.185,-.036,.140,.145,.83),(.864,sign*.186,-.008,.152,.151,.84),
        (.965,sign*.192,.014,.151,.155,.86),(1.035,sign*.193,.018,.143,.151,.80),
        (1.094,sign*.195,.020,.123,.138,.82)],10,'pants',lower_w)
      def boot_w(p):return between(foot,shin,sm(.213,.361,p[2]))
      outline=[(0,-.291),(.080,-.282),(.124,-.233),(.131,-.065),
         (.107,.097),(.067,.141),(0,.149),(-.068,.142),(-.110,.095),(-.131,-.065),(-.124,-.235),(-.081,-.279)]
      rows=[]
      for z,xscale,yscale,yoffset in [(0,.952,.969,0),(.025,1,1,0),(.067,.976,.985,0),
          (.101,.963,.944,.002),(.145,.852,.794,.015),(.225,.766,.538,.016),
          (.275,.834,.541,.014),(.309,.848,.544,.015)]:
        rows.append([(sign*.181+x*xscale,y*yscale+yoffset,z+.012*(1-(abs(y)/.291))*sm(.07,.21,z)*(1-sm(.23,.36,z))) for x,y in outline])
      d.rings(rows,'boot',boot_w,tiles={0:'sole',1:'sole'})
      # Both bindings modelled, so the off-white break remains visible under the broad olive trouser leg.
      d.loft([(.292,sign*.182,.016,.109,.106,.82),(.320,sign*.181,.011,.124,.119,.82),
        (.377,sign*.182,.016,.120,.124,.80),
        (.417,sign*.179,.012,.122,.127,.85),(.442,sign*.178,.012,.112,.116,.86)],10,'lining',boot_w,
        warp=lambda q,k,c,s:(q[0],q[1],q[2]+.024*c*((-1.)**k)+.012*s))
    # The front strap runs from anatomical left shoulder to right waist. It anchors a CENTRAL canvas backpack.
    chest=[(.322,-.206,1.682,.085),(.251,-.251,1.596,.084),(.169,-.265,1.520,.088),
      (.063,-.248,1.425,.095),(-.038,-.243,1.345,.095),(-.139,-.223,1.256,.094),
      (-.207,-.199,1.172,.092),(-.247,-.168,1.105,.075)]
    d.strap(chest,(0,-1,.32),.020,'strap',coat_weight)
    for side in (-1,1):
      d.strap([(side*.293,-.127,1.708,.079),(side*.275,.008,1.770,.083),(side*.236,.147,1.753,.088),
        (side*.198,.218,1.657,.079),(side*.179,.280,1.489,.054),(side*.169,.278,1.314,.062)],(side*.27,.42,.52),.022,'strap',spine)
    d.loft([(1.264,0,.252,.147,.072,.69),(1.312,0,.298,.205,.117,.67),(1.384,0,.315,.219,.127,.65),
            (1.528,0,.324,.223,.127,.61),(1.663,0,.307,.214,.123,.61),(1.728,0,.273,.173,.086,.69)],
            12,'bag',spine,warp=lambda q,k,c,s:(q[0]-.008*s,q[1],q[2]+.019*c))
    d.strap([(0,.229,1.737,.332),(0,.307,1.755,.394),(0,.405,1.696,.417),(0,.450,1.613,.414),
         (0,.449,1.570,.367)],(0,1,.44),.021,'bag',spine)
    for side in (-1,1):
      x=side*.117
      d.strap([(x,.368,1.723,.052),(x,.426,1.671,.054),(x,.450,1.602,.055),
               (x,.454,1.538,.057),(x,.442,1.444,.051),(x,.432,1.406,.046)],(0,1,.16),.017,'strap',spine)
      d.rivet((x,.470,1.484),.084,.071,.023,'brass',spine)
      d.rivet((x,.483,1.484),.043,.038,.012,'strap',spine)
    # The visible ship's rope lies at anatomical right, tightly bound to the side of the backpack.
    for i in range(2):
      cx=-.262+i*.027;cy=.368+i*.038;cz=1.323+i*.016
      curve=[(cx+.072*math.cos(t*TAU/12),cy+.014*math.cos(t*TAU/6),cz+.145*math.sin(t*TAU/12)) for t in range(14)]
      d.lathe(curve,.022,5,'rope',spine)
    d.lathe([(-.231,.367,1.452),(-.327,.344,1.451),(-.341,.378,1.490),(-.278,.422,1.490),
        (-.213,.418,1.456),(-.244,.368,1.420),(-.297,.349,1.440),(-.326,.371,1.411)],.022,6,'rope',spine)
    # A small flat leather slip (opposite the long pan) is secondary to the backpack and never crosses the arm.
    d.loft([(1.015,-.284,-.085,.080,.063,.76),(1.043,-.313,-.112,.105,.080,.70),
      (1.168,-.318,-.101,.095,.073,.73),(1.219,-.303,-.089,.065,.060,.82)],8,'strap',hips)
    return d


def rig_make():
    arm=bpy.data.armatures.new('Armature marine — Naufrage'); rig=bpy.data.objects.new('Naufrage_Rig',arm)
    bpy.context.collection.objects.link(rig);rig.show_in_front=True;arm.display_type='OCTAHEDRAL';rig.select_set(True);bpy.context.view_layer.objects.active=rig
    bpy.ops.object.mode_set(mode='EDIT')
    def bone(name,head,tail,parent=None,*,marker=False):
      b=arm.edit_bones.new(name);b.head=head;b.tail=tail
      if parent:b.parent=arm.edit_bones[parent]
      b.use_connect=False;b.use_deform=not marker
      direction=(b.tail-b.head).normalized();front=Vector((0,-1,0))
      if abs(direction.dot(front))>.985:front=Vector((0,0,1))
      b.align_roll(front);return b
    bone('Hips',(0,0,.942),(0,.006,1.224));bone('Spine',(0,.006,1.224),(0,.013,1.763),'Hips')
    bone('Head',(0,-.024,1.771),(0,-.061,2.180),'Spine');bone('Cape',(.168,.05,1.729),(.421,.080,.94),'Spine')
    for sign in (-1,1):
      k='L' if sign>0 else 'R';up='UpperArm_'+k;fore='ForeArm_'+k;hand='Hand_'+k;thigh='Thigh_'+k;shin='Shin_'+k;foot='Foot_'+k
      bone(up,(sign*.327,.016,1.640),(sign*.438,-.017,1.392),'Spine')
      bone(fore,(sign*.438,-.017,1.392),(sign*.524,-.057,1.13),up)
      bone(hand,(sign*.524,-.057,1.13),(sign*.575,-.092,.963),fore)
      bone(thigh,(sign*.190,.018,.942),(sign*.174,-.142,.556),'Hips')
      bone(shin,(sign*.174,-.142,.556),(sign*.181,.013,.203),thigh)
      bone(foot,(sign*.181,.013,.203),(sign*.181,-.218,.085),shin)
      bone('Sole_'+k,(sign*.181,-.071,0),(sign*.181,-.195,0),foot,marker=True)
      bone('Grip_'+k,(sign*.558,-.137,1.035),(sign*.558,-.256,1.035),hand,marker=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    for b in arm.bones:
       b.inherit_scale='NONE'
       if b.name.startswith(('Sole_','Grip_')):b.color.palette='THEME04'
    rig['Origine']='z=0 entre les semelles ; unité mètre ; avant Blender -Y / glTF +Z.'
    rig['Axes des attaches']='Sole et Grip : +Y local du bone pointe dans le sens Blender -Y / glTF +Z en repos.'
    rig['Côtés']='Droite anatomique −X ; gauche +X. Pas de root motion ni de clip embarqué.'
    return rig
