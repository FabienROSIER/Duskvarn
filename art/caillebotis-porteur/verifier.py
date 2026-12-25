"""Preuve art offline : top des lattes et contact patins exacts, aucun changement de gameplay. Stdlib."""
import struct,json,hashlib,math,sys
from pathlib import Path
D=Path(__file__).resolve().parent
base=Path(sys.argv[1]) if len(sys.argv)>1 else D.parent/'da-public-2212/ateliers/Ateliers.glb'
new=Path(sys.argv[2]) if len(sys.argv)>2 else D/'caillebotis-porteur.glb'
assert base.is_file(),'GLB historique explicite requis'
assert new.is_file(),'RED: GLB CaillebotisPorteur absent'
BANDS=[(-.71535,-.585),(-.52935,-.399),(-.34335,-.213),(-.15735,-.027),(.02865,.159),(.21465,.345),(.40065,.531),(.58665,.717)]
EPS=2e-6
sha=lambda x:hashlib.sha256(x).hexdigest()
def read(path):
 raw=path.read_bytes();magic,version,size=struct.unpack_from('<4sII',raw);assert(magic,version,size)==(b'glTF',2,len(raw));n,k=struct.unpack_from('<I4s',raw,12);assert k==b'JSON';g=json.loads(raw[20:20+n]);bn,bk=struct.unpack_from('<I4s',raw,20+n);assert bk==b'BIN\x00';return raw,g,raw[28+n:28+n+bn]
def arr(g,b,i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];ct={5123:'H',5125:'I',5126:'f'}[a['componentType']];n={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];s=struct.Struct('<'+ct*n);off=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',s.size);return [s.unpack_from(b,off+j*stride) for j in range(a['count'])]
def mesh(g,b,name):
 nodes=[x for x in g['nodes'] if x.get('name')==name];assert len(nodes)==1;node=nodes[0];assert not set(node).intersection(('translation','rotation','scale','matrix')),node
 m=g['meshes'][node['mesh']];assert len(m['primitives'])==1;p=m['primitives'][0];assert p['material']==0;a=p['attributes'];pos=arr(g,b,a['POSITION']);uv=arr(g,b,a['TEXCOORD_0']);norm=arr(g,b,a['NORMAL']);idx=[x[0] for x in arr(g,b,p['indices'])];assert len(pos)==len(uv)==len(norm) and len(idx)%3==0
 assert all(math.isfinite(x) for v in pos+norm for x in v) and all(0<=x<=1 for v in uv for x in v) and all(0<=x<len(pos) for x in idx)
 return pos,uv,norm,idx
old,og,ob=read(base);raw,g,b=read(new);assert sha(old)=='68adc7da43c2aac0cc16fb097237d7770719d3abbb81f28f8a12aa66c45e7738';assert len(g['nodes'])==len(g['meshes'])==len(g['materials'])==len(g['images'])==1 and not g.get('animations') and not g.get('skins');assert g['images'][0]['mimeType']=='image/jpeg'
def tex(g,b):
 v=g['bufferViews'][g['images'][0]['bufferView']];o=v.get('byteOffset',0);return b[o:o+v['byteLength']]
assert tex(og,ob)==tex(g,b),'atlas historique non conservé';assert g['materials']==og['materials'],'matériau PBR historique différent'
P,U,N,I=mesh(g,b,'CaillebotisPorteur');Q,V,M,J=mesh(og,ob,'Caillebotis')
def bounds(p):return tuple(tuple(fn(v[k] for v in p) for k in range(3)) for fn in (min,max))
b0,b1=bounds(Q),bounds(P)
for a,z in zip(sum(b0,()),sum(b1,())):assert abs(a-z)<EPS,(b0,b1)
for a,z in zip(sum(b1,()),(-.749,-.15,-.7335,.749,.1124,.7335)):assert abs(a-z)<EPS,b1
assert len(J)//3==456 and 456<len(I)//3<=1200,('budget',len(I)//3)
print('source historique',sha(old),'456 tris',b0);print('porteur',sha(raw),len(I)//3,'tris',b1,'bytes',len(raw));print('atlas original exact',sha(tex(g,b)))
# Geometry below the walking surface must actually differ, not a pure retexture.
def below(p,idx):
 return {tuple(sorted(tuple(round(q,5) for q in p[idx[i+j]]) for j in range(3))) for i in range(0,len(idx),3) if max(p[idx[i+j]][1] for j in range(3))<.018+EPS}
oldbelow,newbelow=below(Q,J),below(P,I);assert oldbelow-newbelow and newbelow-oldbelow;print('sous-face vraie géométrie différente',len(oldbelow-newbelow),'triangles remplacés',len(newbelow-oldbelow),'nouveaux')
def cross(a,z,p):return (z[0]-a[0])*(p[1]-a[1])-(z[1]-a[1])*(p[0]-a[0])
def signed(poly):return sum(poly[i][0]*p[1]-p[0]*poly[i][1] for i,p in enumerate(poly[1:]+poly[:1]))*.5
def top(p,uv,idx):
 ts=[]; dark={}
 for i in range(0,len(idx),3):
  ids=idx[i:i+3];pts=[p[j] for j in ids]
  if not all(abs(y-.1124)<EPS for x,y,z in pts):continue
  tri=[(x,z) for x,y,z in pts];a=abs(signed(tri));assert a>1e-10
  bands=[k for k,(lo,hi) in enumerate(BANDS) if all(lo-EPS<=z<=hi+EPS and -.749-EPS<=x<=.749+EPS for x,z in tri)]
  assert len(bands)==1,(tri,bands)
  if signed(tri)<0:tri.reverse()
  k=bands[0];ts.append(tri)
  # GLTF export flips Blender V. Authored dark wood « pied » = column 1, atlas image top row.
  if all(0.25<u<0.5 and 0<v<1/3 for u,v in [uv[j] for j in ids]):
   assert all(x>0 for x,z in tri) or all(x<0 for x,z in tri)
   side=1 if sum(x for x,z in tri)>0 else -1;dark[k,side]=dark.get((k,side),0)+a
 return ts,dark
T0,_=top(Q,V,J);T1,keys=top(P,U,I);area0=sum(abs(signed(t)) for t in T0);area1=sum(abs(signed(t)) for t in T1);assert abs(area0-area1)<2e-6,(area0,area1)
assert len(keys)==16 and .23<sum(keys.values())/area1<.37,keys
print('surface piétinée 8 bandes sans pont',len(T0),len(T1),'triangles',f'{area0:.9f}',f'{area1:.9f}','m²; vraies clés sombres 16',f'{100*sum(keys.values())/area1:.2f}%')
# Vertical ray proof across every gap and edge, using actual mesh triangles (not material/color).
def cover(ts,q):return any(all(cross(tri[i],tri[(i+1)%3],q)>=-1e-9 for i in range(3)) for tri in ts)
xs=sorted(set([-.76+i*1.52/100 for i in range(101)]+[-.749,-.748,.748,.749,-.5,.5]))
zs=sorted(set([-.75+i*1.5/120 for i in range(121)]+[v+e for lo,hi in BANDS for v in (lo,hi) for e in (-.001,0,.001)]))
# Float rounded band edge ±.000002 is a geometric tolerance, not a hole.
count=0
for x in xs:
 for z in zs:
  if abs(abs(x)-.749)<2e-6 or any(abs(z-v)<2e-6 for pair in BANDS for v in pair):continue
  a,b=cover(T0,(x,z)),cover(T1,(x,z));assert a==b,(x,z,a,b);count+=1
print('rayons verticaux dessous/dessus top comparés',count,'sans écart, tolérance frontière 2µm')
# Native contact proof: each convex crate runner overlap = sum of true top triangle intersections.
def clip(poly,a,b):
 out=[]
 for x,y in zip(poly,poly[1:]+poly[:1]):
  fa,fb=cross(a,b,x),cross(a,b,y);pa=fa>=-1e-12;pb=fb>=-1e-12
  if pa:out.append(x)
  if pa!=pb:
   t=fa/(fa-fb);out.append((x[0]+t*(y[0]-x[0]),x[1]+t*(y[1]-x[1])))
 return out
def contact(poly,ts):
 total=0
 for t in ts:
  q=poly
  for a,b in zip(t,t[1:]+t[:1]):
   if not q:break
   q=clip(q,a,b)
  if len(q)>=3:total+=abs(signed(q))
 return total
runners=[[(lo,-.338),(lo+.032,-.37),(hi-.032,-.37),(hi,-.338),(hi,.338),(hi-.032,.37),(lo+.032,.37),(lo,.338)] for lo,hi in [(-.431,-.289),(.279,.421)]]
poses=0;worst=0
for a in [0,15,30,45,60,90,135,180,270]:
 c,s=math.cos(math.radians(a)),math.sin(math.radians(a))
 for dx,dz in [(0,0),(.1,0),(-.1,0),(0,.1),(0,-.1),(.2,.15),(-.2,-.15),(.55,0),(0,.55)]:
  for runner in runners:
   p=[(x*c-z*s+dx,x*s+z*c+dz) for x,z in runner]
   a0,a1=contact(p,T0),contact(p,T1);worst=max(worst,abs(a0-a1));assert abs(a0-a1)<2e-6,(a,dx,dz,a0,a1)
   for edge in [[(-2,0),(2,0)],[(2,0),(-2,0)]]:
    q=clip(p,*edge)
    if len(q)>=3:assert abs(contact(q,T0)-contact(q,T1))<2e-6
  poses+=1
print('patins natifs, deux orientations de demi-latte',poses,'poses ×2 patins ×3 surfaces; erreur max',f'{worst:.10f}','m²')
print('GREEN : exact atlas et matériau, mêmes enveloppes/top/bandes/contact, maillage complet distinct, UV valides')
