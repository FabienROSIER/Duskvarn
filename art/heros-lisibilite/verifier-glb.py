import json,struct,hashlib,collections
from pathlib import Path
from PIL import Image
D=Path(__file__).parent;R=D.parents[1]
def glb(path):
 b=path.read_bytes();l=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+l]);return j,b[28+l:]
def values(j,buf,acc):
 a=j['accessors'][acc];v=j['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];fmt={5126:'f',5123:'H',5125:'I'}[a['componentType']];sz=struct.calcsize(fmt)*k;stride=v.get('byteStride',sz);off=v.get('byteOffset',0)+a.get('byteOffset',0)
 return [struct.unpack_from('<'+fmt*k,buf,off+i*stride) for i in range(a['count'])]
def facts(j,buf,n,transform=False):
 p=j['meshes'][n['mesh']]['primitives'][0];P=values(j,buf,p['attributes']['POSITION']);UV=values(j,buf,p['attributes']['TEXCOORD_0']);I=values(j,buf,p['indices'])
 def v(i):
  u,w=UV[i]
  if transform:w=2*w-1
  return tuple(round(a,6) for a in P[i]),(u,w)
 out=collections.defaultdict(list)
 for k in range(0,len(I),3):
  pairs=sorted(v(I[k+t][0]) for t in range(3));out[tuple(p for p,uv in pairs)].append(tuple(uv for p,uv in pairs))
 return out
a,ab=glb(R/'src/assets/heros-ameliorations.glb');b,bb=glb(D/'heros-lisibilite.glb')
for f in ('HerosLisibilite.blend','heros-lisibilite.glb','heros-lisibilite-pigments.png'):
 print(f,hashlib.sha256((D/f).read_bytes()).hexdigest())
assert len(b['materials'])==len(b['images'])==1 and len(b['nodes'])==4
for n in b['nodes']:
 assert not any(k in n for k in ('translation','rotation','scale','matrix'))
 p=b['meshes'][n['mesh']]['primitives'];assert len(p)==1 and set(p[0]['attributes'])=={'POSITION','NORMAL','TEXCOORD_0'} and p[0]['material']==0
 p=p[0];m=b['accessors'][p['attributes']['POSITION']]
 print(n['name'],b['accessors'][p['indices']]['count']//3,'tris',m['min'],m['max'])
 if n['name'] in ('Pic','Veste'):
  prev=next(q for q in a['nodes'] if q['name']==n['name']);f0,f1=facts(a,ab,prev),facts(b,bb,n,True);assert f0.keys()==f1.keys()
  error=0
  for key in f0:
   v0,v1=sorted(f0[key]),sorted(f1[key]);assert len(v0)==len(v1)
   for p,q in zip(v0,v1):
    error=max(error,max(abs(x-y) for u,v in zip(p,q) for x,y in zip(u,v)))
  assert error<1e-6
  print('UV remap max error',error)
  print(n['name'],'position+UV triangles unchanged (old atlas normalization).')
v=b['bufferViews'][b['images'][0]['bufferView']];assert bb[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]==(D/'heros-lisibilite-pigments.png').read_bytes()
old=Image.open(R/'art/renforts-revision/heros-pigments.png').convert('RGB');new=Image.open(D/'heros-lisibilite-pigments.png').convert('RGB')
assert new.crop((0,128,512,256)).tobytes()==old.tobytes()
print('Shared atlas: old pixels unchanged, new texture exact embedded, 4 real meshes.')
