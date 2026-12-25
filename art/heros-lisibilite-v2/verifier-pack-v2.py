"""Exact GLB integrity, preservation of Pic/Veste geometry and atlas base pixels."""
import collections,hashlib,json,math,struct,sys
from io import BytesIO
from pathlib import Path
from PIL import Image
old,new,atlas=map(Path,sys.argv[1:4])
def glb(p):
 b=p.read_bytes();assert b[:4]==b'glTF';l=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+l]);return j,b[28+l:]
def vals(j,b,n):
 a=j['accessors'][n];v=j['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];fmt={5126:'f',5123:'H',5125:'I'}[a['componentType']];s=struct.calcsize(fmt)*k;off=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',s);return [struct.unpack_from('<'+fmt*k,b,off+i*stride) for i in range(a['count'])]
def mesh(j,b,n):
 obj=next(n0 for n0 in j['nodes'] if n0['name']==n);assert not any(k in obj for k in ('translation','rotation','scale','matrix'));ps=j['meshes'][obj['mesh']]['primitives'];assert len(ps)==1;pr=ps[0];assert set(pr['attributes'])=={'POSITION','NORMAL','TEXCOORD_0'} and pr['material']==0 and 'targets' not in pr
 pos,norm,uv=[vals(j,b,pr['attributes'][k]) for k in ['POSITION','NORMAL','TEXCOORD_0']];idx=[v[0] for v in vals(j,b,pr['indices'])];assert len(idx)%3==0 and len(pos)==len(norm)==len(uv) and all(0<=i<len(pos) for i in idx);assert all(math.isfinite(x) for seq in [pos,norm,uv] for v in seq for x in v) and all(0<=x<=1 for v in uv for x in v)
 triangles=collections.Counter(tuple(sorted((pos[i],norm[i],uv[i]) for i in idx[k:k+3])) for k in range(0,len(idx),3));positions=collections.Counter(tuple(sorted(pos[i] for i in idx[k:k+3])) for k in range(0,len(idx),3));bounds=[min(p[i] for p in pos) for i in range(3)]+[max(p[i] for p in pos) for i in range(3)]
 return triangles,positions,bounds,len(idx)//3
A,ab=glb(old);B,bb=glb(new);assert len(A['nodes'])==len(B['nodes'])==4 and set(n['name'] for n in B['nodes'])=={'Hache1','Hache2','Pic','Veste'} and len(B['materials'])==len(B['images'])==1 and not B.get('animations');assert B['materials'][0]['pbrMetallicRoughness'].get('metallicFactor',1)==A['materials'][0]['pbrMetallicRoughness'].get('metallicFactor',1)
for name in ['Pic','Veste','Hache1','Hache2']:
 t0,p0,b0,n0=mesh(A,ab,name);t,p,b,n=mesh(B,bb,name);assert n==n0;assert all(b[i]>=b0[i]-1e-5 for i in range(3)) and all(b[i]<=b0[i]+1e-5 for i in range(3,6)),(name,b0,b)
 if name in ['Pic','Veste']:assert t==t0,(name,'géométrie ou UV/normales modifiées')
 else:assert p!=p0,(name,'nouvelle tête absente: positions identiques au témoin')
 print(name,'tris',n,'enveloppe',b,'unchanged exact' if name in ['Pic','Veste'] else 'new actual triangles')
def image(j,b):
 v=j['bufferViews'][j['images'][0]['bufferView']];return b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
oldim=Image.open(BytesIO(image(A,ab))).convert('RGB');newraw=image(B,bb);assert newraw==atlas.read_bytes();im=Image.open(BytesIO(newraw)).convert('RGB');assert im.size==oldim.size==(512,256);assert im.crop((0,128,512,256)).tobytes()==oldim.crop((0,128,512,256)).tobytes();assert im.crop((0,0,512,128)).tobytes()!=oldim.crop((0,0,512,128)).tobytes();print('Atlas inférieur Pic/Veste/manches bit-identique, haut révisé, texture incorporée exacte.')
print('Nouveau GLB',new.stat().st_size,hashlib.sha256(new.read_bytes()).hexdigest())
