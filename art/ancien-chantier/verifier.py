"""Verify actual GLB: pivots, dimensions, UV, 56 triangles, non-occluding seam, original assets."""
from pathlib import Path
import struct,json,hashlib,math,sys
D=Path(__file__).parent;src=D.parents[1]/'src/assets';p=Path(sys.argv[1]) if len(sys.argv)>1 else src/'ancien-chantier.glb'
b=p.read_bytes();magic,v,n=struct.unpack_from('<4sII',b);assert magic==b'glTF' and v==2 and n==len(b);n,tag=struct.unpack_from('<I4s',b,12);assert tag==b'JSON';g=json.loads(b[20:20+n]);raw=b[28+n:];assert len(g['textures'])==len(g['materials'])==len(g['images'])==1
spec={'OldPanelUnit':.2125,'RepairPanelUnit':.85/6};out={}
for o in g['nodes']:
 name=o['name'];h=spec[name];assert not {'translation','rotation','scale','matrix'}&o.keys();m=g['meshes'][o['mesh']]['primitives'];assert len(m)==1;q=m[0];assert q['material']==0 and 'TEXCOORD_0' in q['attributes'];a=g['accessors'][q['attributes']['POSITION']];view=g['bufferViews'][a['bufferView']];off=view.get('byteOffset',0)+a.get('byteOffset',0);verts=[struct.unpack_from('<3f',raw,off+i*view.get('byteStride',12)) for i in range(a['count'])]
 for axis,lo,hi in [(0,-1.1,1.1),(1,-.10,0),(2,-h,h)]:assert abs(min(v[axis] for v in verts)-lo)<2e-6 and abs(max(v[axis] for v in verts)-hi)<2e-6
 assert all(abs(z)<=h-.0014 for x,y,z in verts if y<-.001),name
 tris=g['accessors'][q['indices']]['count']//3;assert tris==28;out[name]={'bounds':[a['min'],a['max']],'triangles':tris,'noLowerRingCoplanarity':True}
assert out.keys()==spec.keys();assert hashlib.sha256((src/'assises-massif.glb').read_bytes()).hexdigest()=='ba03935330ce19ca35f7b2e35dbb960cae8a34b3d86128a6e5338cddde2d2a7a';
# Native panel intervals: ruins only Z[0,.85], repaired [-.85,.85]. No overlap except top edge.
for rec in json.load(open(D.parents[1]/'experiments/massif-ancien-chantier/MESURES.json'))['records']:
 G=rec['geometry'];a=G['full']['assise'];z0=a['z'];old=sorted((p['z']-p['hz']-z0,p['z']+p['hz']-z0) for p in G['retainedPlanks']);allp=sorted(old+[(p['z']-p['hz']-z0,p['z']+p['hz']-z0) for p in G['missingPlanks']]);assert abs(old[0][0])<1e-8 and abs(old[-1][1]-.85)<1e-8 and abs(allp[0][0]+.85)<1e-8 and abs(allp[-1][1]-.85)<1e-8;assert all(abs(a[1]-b[0])<1e-8 for a,b in zip(allp,allp[1:]));assert abs(G['bench']['z']-z0-.425)<1e-8
print(json.dumps({'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b),'units':out,'nativeSeams':'exact top edge, lower rings inset, no overlap','atlas':1},indent=2))
