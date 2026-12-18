"""Blender 4.3.2 — Duskvarn : Le Naufragé (planche 01). Authored topology in metres, Blender -Y forward."""
from pathlib import Path
import sys, math
import bpy
from mathutils import Vector
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
from atlas_layout import uv

TAU=math.tau
OUT=HERE
TEX=HERE/'textures'

def sm(a,b,x):
    t=max(0,min(1,(x-a)/(b-a)))
    return t*t*(3-2*t)

def pw(x,p=.86):
    return math.copysign(abs(x)**p,x)

def fixed(bone):
    def f(_):return {bone:1.0}
    return f

def between(a,b,w):
    t=max(0.,min(1.,w))
    return {a:1.-t,b:t}

class Tailleur:
    def __init__(self):
        self.verts=[];self.weights=[];self.polys=[];self.uvs=[];self.smooth=[]
    def vert(self,p,weight):
        n=len(self.verts);self.verts.append(tuple(p));self.weights.append(weight(tuple(p)));return n
    def face(self,ids,coords,tile,smooth=True):
        self.polys.append(tuple(ids));self.uvs.append([uv(tile,*q) for q in coords]);self.smooth.append(smooth)
    def rings(self,rows,tile,weight,*,caps=True,smooth=True,flip=False,tiles=None):
        # Loop normals face the loft direction (CCW seen from the last ring); each UV seam is explicit.
        ids=[[self.vert(p,weight) for p in row] for row in rows]; n=len(ids[0]); last=len(ids)-1
        for k in range(last):
            v0=1-k/last;v1=1-(k+1)/last
            for j in range(n):
                f=(j+1)%n;idx=[ids[k][j],ids[k][f],ids[k+1][f],ids[k+1][j]]
                t=tiles.get(k,tile) if tiles else tile
                # Dedicated woven trim maps its full stitch row on just the selected strip of fabric.
                t0,t1=(.02,.98) if t=='cape_edge' else (v0,v1)
                q=[(j/n,t0),((j+1)/n,t0),((j+1)/n,t1),(j/n,t1)]
                if flip:idx.reverse();q.reverse()
                self.face(idx,q,t,smooth)
        if caps:
            q=[(.5+math.cos(j/n*TAU)*.345,.5+math.sin(j/n*TAU)*.345) for j in range(n)]
            bottom=list(reversed(ids[0]));top=list(ids[-1]);bot_uv=list(reversed(q));top_uv=list(q)
            if flip:bottom.reverse();top.reverse();bot_uv.reverse();top_uv.reverse()
            self.face(bottom,bot_uv,tiles.get(0,tile) if tiles else tile,False);self.face(top,top_uv,tile,False)
        return ids
    def loft(self,profiles,n,tile,weight,*,angle=math.pi/2,smooth=True,warp=None,tiles=None):
        # Profiles: (Z, centre X, centre Y, half X, half Y, squarish exponent).
        rows=[]
        for k,(z,x,y,rx,ry,power) in enumerate(profiles):
            row=[]
            for i in range(n):
                a=angle+i/n*TAU;c=math.cos(a);s=math.sin(a)
                q=(x+rx*pw(c,power),y+ry*pw(s,power),z)
                row.append(warp(q,k,c,s) if warp else q)
            rows.append(row)
        return self.rings(rows,tile,weight,smooth=smooth,tiles=tiles)
    def rivet(self,c,w,h,d,tile,weight):
        x,y,z=c
        return self.loft([(z-h/2,x,y,w*.39,d*.39,.36),(z-h*.31,x,y,w*.50,d*.50,.36),
              (z+h*.31,x,y,w*.50,d*.50,.36),(z+h/2,x,y,w*.41,d*.41,.36)],8,tile,weight,smooth=False)
    def lathe(self,points,r,n,tile,weight):
        for_points=[Vector(p) for p in points]; rings=[]
        prev=None
        for i,p in enumerate(for_points):
            tangent=(for_points[min(i+1,len(for_points)-1)]-for_points[max(0,i-1)]).normalized()
            q=tangent.cross(Vector((0,0,1))) if prev is None else prev-tangent*tangent.dot(prev)
            if q.length < .02:q=tangent.cross(Vector((0,1,0)))
            q.normalize();b=tangent.cross(q);prev=q
            rr=r[i] if isinstance(r,list) else r
            rings.append([p+rr*(q*math.cos(j*TAU/n)+b*math.sin(j*TAU/n)) for j in range(n)])
        ids=[[self.vert(p,weight) for p in row] for row in rings]; m=len(ids)-1
        for i in range(m):
            for j in range(n):
                self.face([ids[i][j],ids[i][(j+1)%n],ids[i+1][(j+1)%n],ids[i+1][j]],
                   [(i/m,j/n),(i/m,(j+1)/n),((i+1)/m,(j+1)/n),((i+1)/m,j/n)],tile)
        self.face(list(reversed(ids[0])),[(.11+i*.09,.2) for i in range(n)],tile,False)
        self.face(ids[-1],[(.11+i*.09,.7) for i in range(n)],tile,False)
    def strap(self,raw,normal,thick,tile,weight):
        # Narrow flat tube following the seam, not a projected stripe or a disconnected decal.
        points=[Vector(p[:3]) for p in raw]; n=Vector(normal).normalized();rows=[]
        for i,(p,data) in enumerate(zip(points,raw)):
            tangent=(points[min(i+1,len(raw)-1)]-points[max(0,i-1)]).normalized()
            side=n.cross(tangent).normalized()*data[3]/2
            normal_here=tangent.cross(side).normalized()*thick/2
            rows.append([p+side+normal_here,p-side+normal_here,p-side-normal_here,p+side-normal_here])
        ids=[[self.vert(v,weight) for v in row] for row in rows];last=len(ids)-1
        for i in range(last):
            for j,(va,vb) in enumerate([(0,1),(1,.95),(.95,.05),(.05,0)]):
                f=(j+1)%4
                self.face([ids[i][j],ids[i][f],ids[i+1][f],ids[i+1][j]],[(i/last,va),(i/last,vb),((i+1)/last,vb),((i+1)/last,va)],tile,False)
        self.face(list(reversed(ids[0])),[(0,0),(0,1),(.025,1),(.025,0)],tile,False)
        self.face(ids[-1],[(.98,0),(.98,1),(1,1),(1,0)],tile,False)
