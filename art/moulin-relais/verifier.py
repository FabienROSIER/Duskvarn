"""Actual binary bounds & swept volumes; verify all yaw against old scierie footprint, no runtime geometry."""
from pathlib import Path
import struct,json,math,hashlib,sys
D=Path(__file__).parent;src=D.parents[1]/'src/assets';path=Path(sys.argv[1]) if len(sys.argv)>1 else src/'moulin-relais.glb'
def glb(path):
 b=path.read_bytes();m,v,n=struct.unpack_from('<4sII',b);assert m==b'glTF' and v==2 and n==len(b);n,t=struct.unpack_from('<I4s',b,12);assert t==b'JSON';g=json.loads(b[20:20+n]);raw=b[28+n:];return b,g,raw
b,g,raw=glb(path);assert len(g['textures'])==len(g['images'])==len(g['materials'])==1
names=['RotorUnit','HeadUnit','DriveFrameUnit','DriveShaftUnit','DrivePinionUnit','RackBoardUnit'];nodes={};out={}
for o in g['nodes']:
 name=o['name'];assert name in names and 'mesh' in o and not {'translation','rotation','scale','matrix'}&o.keys();m=g['meshes'][o['mesh']]['primitives'];assert len(m)==1;q=m[0];assert q['material']==0 and 'TEXCOORD_0' in q['attributes'] and 'NORMAL' in q['attributes'];a=g['accessors'][q['attributes']['POSITION']];view=g['bufferViews'][a['bufferView']];off=view.get('byteOffset',0)+a.get('byteOffset',0);v=[struct.unpack_from('<3f',raw,off+i*view.get('byteStride',12)) for i in range(a['count'])];nodes[name]=v;out[name]={'bounds':[a['min'],a['max']],'tris':g['accessors'][q['indices']]['count']//3}
assert set(nodes)==set(names);total=sum(p['tris'] for p in out.values());assert total<=800
# No root alignment assumption: rotating around world Z and arbitrary scierie yaw keeps rotor inside inscribed .435m circle.
rot=nodes['RotorUnit'];rr=max(math.hypot(x,y) for x,y,z in rot);rhor=max(math.sqrt(x*x+y*y+z*z) for x,y,z in rot);head=max(math.hypot(x,z) for x,y,z in nodes['HeadUnit']);assert rr<=.35 and rhor<=.435 and head<=.435
_,sg,_=glb(src/'scierie.glb');o=next(n for n in sg['nodes'] if n['name']=='Sawmill');a=sg['accessors'][sg['meshes'][o['mesh']]['primitives'][0]['attributes']['POSITION']];oldtop=a['max'][1];minRotor=2.55-rr;assert minRotor>oldtop+.015 and minRotor>max(y for x,y,z in nodes['DriveFrameUnit'])+.015
# Rotating rear shaft and pinion are contained in original furnitureBody. Board rows also use original Lumber envelope.
for x,y,z in nodes['DriveFrameUnit']:assert abs(x)<1.075 and abs(z)<.435
assert .30+max(math.hypot(x,z) for x,y,z in nodes['DriveShaftUnit'])<.435
assert .328+max(abs(z) for x,y,z in nodes['DrivePinionUnit'])<.435 and max(math.hypot(x,y) for x,y,z in nodes['DrivePinionUnit'])<1.075
v=nodes['RackBoardUnit'];assert all(abs(x)<=.800001 and 0<=y<=.062001 and abs(z)<=.090001 for x,y,z in v);slots=[]
for i in range(12):
 shift=(0,.2911+.066*(i//2),-.115 if i%2==0 else .115);lo=[min(p[j]+shift[j] for p in v) for j in range(3)];hi=[max(p[j]+shift[j] for p in v) for j in range(3)];assert lo[0]>=-.9421 and hi[0]<=.9226 and lo[1]>=.291099 and hi[1]<=.7208 and lo[2]>=-.2787 and hi[2]<=.2658
 assert all(any(hi[j]<l[j] or lo[j]>h[j] for j in range(3)) for l,h in slots);slots.append((lo,hi))
# Head mast separate from cloth plane, except real axial coupling near hub. All non-hub rotor vertices separated behind mast.
cloth=[(x,y,z) for x,y,z in rot if math.hypot(x,y)>.085];assert max(z for x,y,z in cloth)<min(z for x,y,z in nodes['HeadUnit'])-.02
print(json.dumps({'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'units':out,'triangles':total,'maxAddonAt12':total+11*out['RackBoardUnit']['tris'],'rotorRadius':rr,'maxSweptHorizontalRadiusAllYaw':rhor,'headHorizontalRadius':head,'minRotorY':minRotor,'nativeSawmillMaxY':oldtop,'verticalClearance':minRotor-oldtop,'rackSlotsUnique':len(slots),'atlas':1},indent=2))
