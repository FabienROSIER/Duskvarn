"""Contrôle binaire indépendant; comparaison des fichiers générés aux SHA-256 historiques."""
import struct,json,hashlib,math
from pathlib import Path
from PIL import Image
from io import BytesIO
D=Path(__file__).resolve().parent
REPO=D.parents[1] if (D.parents[1]/'src'/'assets'/'abri.glb').exists() else D.parent/'duskvarn-recovered-main'
def read(path):
 raw=path.read_bytes();magic,version,l=struct.unpack_from('<4sII',raw,0)
 assert magic==b'glTF' and version==2 and l==len(raw)
 n,t=struct.unpack_from('<II',raw,12);assert t==0x4e4f534a
 j=json.loads(raw[20:20+n]);n2,t2=struct.unpack_from('<II',raw,20+n);assert t2==0x004e4942
 return raw,j,raw[28+n:28+n+n2]
def accessor(j,b,idx):
 a=j['accessors'][idx];v=j['bufferViews'][a['bufferView']]
 q=struct.Struct('<'+{5126:'f',5123:'H',5125:'I'}[a['componentType']]*{'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']])
 off=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',q.size)
 return [q.unpack_from(b,off+st*i) for i in range(a['count'])]
def mesh(j,b,name):
 n=next(n for n in j['nodes'] if n['name']==name);assert not set(n)&{'matrix','translation','rotation','scale'}
 m=j['meshes'][n['mesh']]['primitives'];assert len(m)==1;m=m[0]
 pos=accessor(j,b,m['attributes']['POSITION']);uv=accessor(j,b,m['attributes']['TEXCOORD_0']);norm=accessor(j,b,m['attributes']['NORMAL']);ind=[x[0] for x in accessor(j,b,m['indices'])]
 assert len(pos)==len(uv)==len(norm) and len(ind)%3==0 and max(ind)<len(pos)
 assert all(math.isfinite(x) for v in pos+uv+norm for x in v)
 assert all(0<=u<=1 and 0<=v<=1 for u,v in uv)
 assert all(abs(sum(c*c for c in n)-1)<1e-4 for n in norm)
 print(name,len(ind)//3,'tris','AABB',[(min(p[k] for p in pos),max(p[k] for p in pos)) for k in range(3)])
 return pos,ind,uv,norm,m['material']
def images(j,b):
 result={}
 for im in j['images']:
  v=j['bufferViews'][im['bufferView']];off=v.get('byteOffset',0)
  result[im['mimeType']]=b[off:off+v['byteLength']]
 return result
raw,j,b=read(D/'traineau/Traineau.glb')
assert hashlib.sha256(raw).hexdigest()=='1cc84151088252a6c1701dfdbc48ed6d37075ae6521a6829de08d634474428fc'
assert len(j['meshes'])==len(j['nodes'])==len(j['materials'])==len(j['images'])==1 and not j.get('animations') and not j.get('skins')
p,ind,uv,norm,_=mesh(j,b,'Traineau')
assert len(ind)//3==1798 and len(p)==3358
assert max(abs(x) for x,y,z in p)<.361 and min(y for x,y,z in p)==0 and .35<max(y for x,y,z in p)<.37
assert -.56<min(z for x,y,z in p)<-.51 and .53<max(z for x,y,z in p)<.56
accent=[];deg=flip=0
for i in range(0,len(ind),3):
 ids=ind[i:i+3];a,b0,c=[p[k] for k in ids];u=[b0[k]-a[k] for k in range(3)];v=[c[k]-a[k] for k in range(3)]
 cross=(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])
 if sum(q*q for q in cross)<1e-15:deg+=1
 if sum(cross[k]*norm[ids[0]][k] for k in range(3))<=0:flip+=1
 if all(int(uv[k][0]*4)==1 and int(uv[k][1]*2)==1 for k in ids):accent.extend([a,b0,c])
assert deg==flip==0 and len(accent)//3==124 and min(x[2] for x in accent)>.24
img=images(j,b)['image/jpeg'];assert img==(D/'traineau/textures/traineau-web.jpg').read_bytes() and Image.open(BytesIO(img)).size==(512,256)
print('TRAINEAU exact ancien SHA, UV, 124 triangles ocre proue +Z, atlas original incorporé')
raw,j,b=read(D/'abri-alpin/AbriAlpin.glb')
assert hashlib.sha256(raw).hexdigest()=='914451fe5cb271959fb70c1c29c5173e9ec42056ba49937683c610225e3a5190'
orig,oj,ob=read(REPO/'src/assets/abri.glb')
assert images(j,b)==images(oj,ob)
assert len(j['meshes'])==len(j['nodes'])==3 and len(j['materials'])==2 and len(j['images'])==2
c,ci,_,_,cm=mesh(j,b,'MassifRoofCloth');f,fi,_,_,fm=mesh(j,b,'MassifRoofFrame');pole,pi,_,_,pm=mesh(j,b,'MassifRoofPostUnit')
assert len(ci)//3==252 and len(fi)//3==1120 and len(pi)//3==60
assert cm!=fm and fm==pm and j['materials'][cm].get('doubleSided') and not j['materials'][fm].get('doubleSided')
assert min(y for x,y,z in c)>.075 and min(y for x,y,z in f)>=-1e-6
assert all(abs(x)<=1.85001 and abs(z)<=1.34001 for x,y,z in c+f)
assert all(math.hypot(x,z)<=.11001 and 0<=y<=1 for x,y,z in pole)
assert min(y for x,y,z in pole)==0 and max(y for x,y,z in pole)==1
tris=[[c[k] for k in ci[i:i+3]] for i in range(0,len(ci),3)]
def covered(x,z):
 for t in tris:
  values=[(b0[0]-a[0])*(z-a[2])-(b0[2]-a[2])*(x-a[0]) for a,b0 in zip(t,t[1:]+t[:1])]
  if all(v>=-1e-6 for v in values) or all(v<=1e-6 for v in values):return True
 return False
for i in range(33):
 for k in range(25):assert covered(-1.85+3.7*i/32,-1.34+2.68*k/24)
for x,z in [(-1.7,-1.24),(1.7,-1.24),(-1.7,1.24),(1.7,1.24)]:
 assert any(q[1]==0 and math.hypot(q[0]-x,q[2]-z)<.102 for q in f)
print('ABRI exact ancien SHA, 825/825 points couverts, 4 douilles au plafond, textures natives exactes, 1612 tris avec quatre instances')
raw,j,b=read(REPO/'src/assets/foyer.glb')
p,inds,_,_,_=mesh(j,b,'Hearth')
scale=.59;radius=max(math.hypot(x,z) for x,y,z in p);assert radius*scale<.48
assert hashlib.sha256(raw).hexdigest()=='6f3cdb52c9a6152f78d47d97d248cdbe5cb0c2e87bc6a148b7f6d8be4548669e'
dad=list(range(len(p)))
def find(x):
 while dad[x]!=x:x=dad[x]
 return x
def union(a,b):dad[find(a)]=find(b)
key={}
for i,v in enumerate(p):
 k=tuple(round(x,6) for x in v)
 if k in key:union(i,key[k])
 else:key[k]=i
for i in range(0,len(inds),3):
 a,b0,c0=inds[i:i+3];union(a,b0);union(a,c0)
groups={}
for i in range(len(p)):groups.setdefault(find(i),[]).append(i)
assert len(groups)==13 and len(p)==1194
parts=[]
for i,ids in enumerate(groups.values()):
 v=[p[x] for x in ids];mi=[min(x[i] for x in v) for i in range(3)];ma=[max(x[i] for x in v) for i in range(3)]
 c=[(a+b0)/2 for a,b0 in zip(mi,ma)]
 r=math.hypot(c[0],c[2])
 kind='stone' if r>.5 else 'bed' if len(ids)==60 else 'log'
 parts.append(dict(id=i,kind=kind,centerXZ=[c[0],c[2]],vertices=ids,baseVertices=[k for k in ids if p[k][1]<=mi[1]+.025],min=mi,max=ma))
assert [a['kind'] for a in parts].count('stone')==9
assert [a['kind'] for a in parts].count('bed')==1
assert [a['kind'] for a in parts].count('log')==3
assert sorted(v for a in parts for v in a['vertices'])==list(range(len(p)))
(D/'abri-alpin/foyer-islands.json').write_text(json.dumps(dict(assetSha256=hashlib.sha256(raw).hexdigest(),scale=scale,radius=radius,scaledRadius=scale*radius,vertexCount=len(p),primitive='Hearth',parts=parts),separators=(',',':')))
print('FOYER 13 îlots du vrai accessor, rayon base',radius,'scale .59 =>',radius*scale)
print('PASS')
