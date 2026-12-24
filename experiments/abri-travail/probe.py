"""Read-only mesh SAT audit. Run from repository root with optional upgraded GLB.
Requires NumPy. No mesh authored or rewritten. Does not certify gameplay access.
"""
import json, struct, sys, hashlib
from pathlib import Path
import numpy as np

def meshes(path):
    d=Path(path).read_bytes(); n=struct.unpack_from('<I',d,12)[0]
    j=json.loads(d[20:20+n]); binary=d[28+n:]
    print(path,hashlib.sha256(d).hexdigest())
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']]
        dt={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
        k={'VEC3':3,'SCALAR':1}[a['type']]
        return np.ndarray((a['count'],k),dtype=dt,buffer=binary,
            offset=v.get('byteOffset',0)+a.get('byteOffset',0),
            strides=(v.get('byteStride',np.dtype(dt).itemsize*k),np.dtype(dt).itemsize))
    return {m['name']:acc(p['attributes']['POSITION'])[acc(p['indices']).ravel()].reshape(-1,3,3)
            for m in j['meshes'] for p in m['primitives']}

def intersects(a,b):
    ea=np.roll(a,-1,axis=0)-a;eb=np.roll(b,-1,axis=0)-b
    na=np.cross(ea[0],ea[1]);nb=np.cross(eb[0],eb[1])
    axes=[na,nb,*[np.cross(x,y) for x in ea for y in eb],
          *[np.cross(na,x) for x in ea],*[np.cross(nb,x) for x in eb]]
    for axis in axes:
        if np.linalg.norm(axis)<1e-10:continue
        p=a@axis;q=b@axis
        if p.min()>q.max()+1e-8 or q.min()>p.max()+1e-8:return False
    return True

def triangle_box(tri,lo,hi):
    c=(lo+hi)/2;h=(hi-lo)/2;v=tri-c;e=np.roll(v,-1,axis=0)-v
    axes=[*np.eye(3),np.cross(e[0],e[1]),*[np.cross(q,a) for q in e for a in np.eye(3)]]
    for a in axes:
        if np.linalg.norm(a)<1e-10:continue
        pr=v@a;r=np.abs(a)@h
        if pr.min()>r or pr.max()<-r:return False
    return True

roof=meshes('src/assets/abri.glb');saw=meshes('src/assets/scierie.glb')
variants={'I':saw['Sawmill']}
if len(sys.argv)>1:variants['II']=meshes(sys.argv[1])['Sawmill.001']
for y,z in [(-.0198960561734096,-.65),(0,-.65),(.02,-.65),(.04,-.65),(-.0198960561734096,.65)]:
    offset=np.array([0,y,z])
    for level,mesh in variants.items():
        solid=mesh+offset;lo=solid.min(1);hi=solid.max(1)
        r=np.linalg.norm(saw['Cutter'].reshape(-1,3)[:,:2],axis=1).max()
        blade_lo=np.array([-r,1.55-r,-.087])+offset
        blade_hi=np.array([r,1.55+r,.087])+offset
        lumber_lo=saw['Lumber'].reshape(-1,3).min(0)+offset
        lumber_hi=saw['Lumber'].reshape(-1,3).max(0)+offset
        result={}
        for name,tri in roof.items():
            count=0
            for t in tri:
                ids=np.where(np.all(lo<=t.max(0),axis=1)&np.all(hi>=t.min(0),axis=1))[0]
                count+=sum(intersects(t,solid[i]) for i in ids)
            result[name]={'body':count,'blade swept AABB':sum(triangle_box(t,blade_lo,blade_hi) for t in tri),
                          'lumber AABB':sum(triangle_box(t,lumber_lo,lumber_hi) for t in tri)}
        print(level,'deltaY',y,'offsetZ',z,result)
if 'II' in variants:
    print('II search closer to high eave (cloth/body only):')
    for z in [-.70,-.75,-.80,-.82,-.84]:
        for y in [-.019896,0,.02]:
            solid=variants['II']+[0,y,z];lo=solid.min(1);hi=solid.max(1)
            count=0
            for t in roof['Cloth']:
                ids=np.where(np.all(lo<=t.max(0),axis=1)&np.all(hi>=t.min(0),axis=1))[0]
                count+=sum(intersects(t,solid[i]) for i in ids)
            print('offsetZ',z,'deltaY',y,'triangles',count)
