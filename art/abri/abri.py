"""Shelter volumes, authored only after opening the approved asset plate. Blender front -Y."""
from math import pi,tau,sin,cos,sqrt,copysign
from mathutils import Vector
from atlas_layout import uv

class Tape:
    def __init__(self):
        self.vertices=[];self.faces=[];self.maps=[];self.smooth=[]
    def add(self,p):
        i=len(self.vertices);self.vertices.append(tuple(p));return i
    def face(self,ids,coords,tile,smoothing=False):
        self.faces.append(ids);self.maps.append([uv(tile,*pair) for pair in coords]);self.smooth.append(smoothing)
    def tube(self,paths,radii,sectors,tile,*,rings_tile=None,v_scale=1.0,cap=None,smoothing=False,facets=0.):
        """Transport a consistent normal basis along the curved profile."""
        pts=[Vector(p) for p in paths];ids=[];last=None
        for k,p in enumerate(pts):
            tangent=(pts[min(k+1,len(pts)-1)]-pts[max(0,k-1)]).normalized()
            a=(last-tangent*last.dot(tangent)) if last is not None else tangent.cross(Vector((0,0,1)))
            if a.length<.05:a=tangent.cross(Vector((0,1,0)))
            a.normalize();b=tangent.cross(a);last=a
            row=[]
            for j in range(sectors):
                phi=j*tau/sectors
                drift=1+facets*(.68*cos(phi*3+.73*k)+.47*sin(phi*2-1.6))
                row.append(self.add(p+radii[k]*drift*(a*cos(phi)+b*sin(phi))))
            ids.append(row)
        levels=len(ids)-1
        for k in range(levels):
            u0=k/levels*v_scale;u1=(k+1)/levels*v_scale
            for j in range(sectors):
                j1=(j+1)%sectors
                # Wood runs along the profile; the rope sub-atlas has diagonal wrapped strands.
                if tile=='rope':coords=[(u0,j/sectors),(u0,(j+1)/sectors),(u1,(j+1)/sectors),(u1,j/sectors)]
                else:coords=[(j/sectors,1-u0),((j+1)/sectors,1-u0),((j+1)/sectors,1-u1),(j/sectors,1-u1)]
                use=rings_tile.get(k,tile) if rings_tile else tile
                self.face([ids[k][j],ids[k][j1],ids[k+1][j1],ids[k+1][j]],coords,use,smoothing)
        q=[(.50+.45*cos(j*tau/sectors),.50+.45*sin(j*tau/sectors)) for j in range(sectors)]
        self.face(list(reversed(ids[0])),list(reversed(q)),cap or tile,False)
        self.face(ids[-1],q,cap or tile,False)
        return ids

def frame():
    d=Tape();corners={}
    for s in (-1,1):
      for t in (-1,1):
        rear=t>0; h=2.515 if rear else 1.997
        x=1.7*s;y=1.23*t
        # Positions at ground are the authoritative four supports, not the graphic extent of the knots.
        profiles=[]
        for i,k in enumerate([0.,.103,.31,.535,.76,.93,1.]):
            z=-.230+(h+.230)*k
            lx=x+(0 if i<=1 else (.027*cos(i*.81+t*.9)-.017*s*sin(i*1.6))*sin(pi*k)-.025*s*k)
            ly=y+(0 if i<=1 else (.028*sin(i*1.17+s*.8)-.011*t)*sin(pi*k)-.027*t*k)
            profiles.append((lx,ly,z))
        bx,by,_=profiles[-1]
        radii=[.095,.099,.100+.006*cos(t+s),.103,.094+.010*sin(s+t*.6),.103,.089]
        d.tube(profiles,radii,8,'wood',cap='endwood',facets=.135,rings_tile={4:'sawn'} if not rear and s<0 else None)
        corners[(s,t)]=(bx,by,h)
        # One genuine continuous lashing and a tucked crossing, both inside the existing mount envelope.
        a=.89+s*.93+t*1.14; n=14; points=[]; rs=[]
        for i in range(n+1):
            p=i/n; angle=a+tau*(1.9*p)
            rad=.116+.009*cos(angle*2.00+t)*sin(p*pi)
            z=h-.192+.153*p+.013*cos(angle*1.9+s)
            points.append((bx+rad*cos(angle),by+.82*rad*sin(angle),z))
            rs.append(.033-(.004 if i in (0,n) else .0))
        d.tube(points,rs,5,'rope',smoothing=True,facets=.035)
        ang=a+tau*.84
        ch=[(bx+.090*cos(ang-.46),by+.080*sin(ang-.46),h-.204),
             (bx+.123*cos(ang-.10),by+.100*sin(ang-.10),h-.166),
             (bx+.134*cos(ang+.31),by+.107*sin(ang+.31),h-.125),
             (bx+.090*cos(ang+.77),by+.074*sin(ang+.77),h-.084)]
        d.tube(ch,[.020,.028,.034,.019],4,'rope',smoothing=True)
    # A stout upper crossbar, two diagonal rakes and a narrow front cord leave the entrance free.
    backL=corners[-1,1];backR=corners[1,1]
    d.tube([(-1.77,1.233,2.426),(-1.26,1.239,2.408),(-.58,1.249,2.426),
            (.11,1.233,2.418),(.88,1.211,2.444),(1.777,1.226,2.429)],
           [.043,.058,.056,.046,.048,.045],7,'sawn',smoothing=False,facets=.155,cap='endwood')
    for s in (-1,1):
        rear=corners[s,1];fore=corners[s,-1]
        pts=[]
        for i in range(6):
            v=i/5;t=(1-v)
            x=(rear[0]*t+fore[0]*v)+s*(.026+.034*sin(pi*v))
            y=(rear[1]*t+fore[1]*v)+.02*sin(pi*v)*s
            z=(2.44*t+1.91*v)-.058*sin(pi*v)+.016*sin(i*1.41+s)
            pts.append((x,y,z))
        d.tube(pts,[.046,.049,.043,.039,.045,.043],7,'wood',facets=.092,cap='endwood')
    pts=[(-1.692,-1.233,1.924),(-1.23,-1.270,1.903),(-.55,-1.284,1.891),
         (.0,-1.299,1.883),(.603,-1.281,1.891),(1.19,-1.265,1.899),(1.692,-1.233,1.922)]
    d.tube(pts,[.021,.020,.019,.019,.019,.020,.021],4,'rope',smoothing=True,facets=.045)
    # A hand-hewn exterior bevel on the last few stake fibres leaves the footprint exactly 2.68 m.
    d.vertices=[(x,max(-1.34,min(1.34,y)),z) for x,y,z in d.vertices]
    return d

def canvas():
    d=Tape();Nu=14;Nv=9
    P=[];UV=[]
    for j in range(Nv+1):
      v=j/Nv
      row=[];tex=[]
      for i in range(Nu+1):
        u=i/Nu;k=2*u-1
        # Four rigid corner tie positions, softened sides, and a gently ragged low hem.
        w=1.727+.123*(sin(pi*v)/sin(pi*4/Nv))**.83
        x=w*k + .021*sin(u*tau*2.55+v*1.32)*sin(pi*v)*sin(pi*u)
        if i in (0,Nu):x=w*k
        notch=(.071 if i in (2,11) else .030 if i in (3,12) else .010 if i in (6,9) else 0)
        s=sin(pi*u)**1.39
        y=1.340-2.680*v+(v**6)*(.031*s+notch)-.021*sin(pi*u)*(1-v)**6
        if j in (0,Nv) and i in (0,Nu): y=1.34 if j==0 else -1.34
        spoon=.121*sin(pi*v)*s+.032*(v**5)*s+.028*((1-v)**5)*s
        pulls=(.050*sin(tau*(u*1.61+v*.39))+.031*sin(tau*(u*2.78-v*.95+.11))) * s*sin(pi*v)
        scallop=.019*sin(u*tau*4.86+.14)*s*(v**7)
        z=2.49-.54*v-spoon+pulls+scallop
        if j==0 and i in (0,Nu):z=2.49
        if j==Nv and i in (0,Nu):z=1.95
        row.append(d.add((x,y,z)));tex.append((u,v))
      P.append(row);UV.append(tex)
    # One single topological sheet; two orientations come from the double-sided material, never duplicate faces.
    for j in range(Nv):
      for i in range(Nu):
        ids=[P[j][i],P[j+1][i],P[j+1][i+1],P[j][i+1]]
        coords=[UV[j][i],UV[j+1][i],UV[j+1][i+1],UV[j][i+1]]
        trs=[(0,1,3),(1,2,3)] if ((i+j)&1) else [(0,1,2),(0,2,3)]
        for t in trs:d.face([ids[k] for k in t],[coords[k] for k in t],'canvas',True)
    return d
