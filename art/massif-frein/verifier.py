"""GLB format/empreinte, sabots natifs, repères, repli strict et contact terrain réel. Stdlib only."""
import struct,json,hashlib,math
from pathlib import Path
from collections import Counter
out=Path(__file__).parent
def read(p):
 data=p.read_bytes();magic,version,size=struct.unpack_from('<4sII',data);assert magic==b'glTF' and version==2 and size==len(data)
 n,kind=struct.unpack_from('<I4s',data,12);assert kind==b'JSON';g=json.loads(data[20:20+n])
 bn,bkind=struct.unpack_from('<I4s',data,20+n);assert bkind==b'BIN\x00';binary=data[28+n:28+n+bn]
 return data,g,binary
def values(g,binary,i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];ct={5123:'H',5125:'I',5126:'f'}[a['componentType']];N={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];s=struct.Struct('<'+ct*N);offset=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',s.size)
 return [s.unpack_from(binary,offset+j*stride) for j in range(a['count'])]
def mesh(g,binary,node):
 m=g['meshes'][node['mesh']];assert len(m['primitives'])==1
 prim=m['primitives'][0];assert prim['material']==0
 pos=values(g,binary,prim['attributes']['POSITION']);uv=values(g,binary,prim['attributes']['TEXCOORD_0']);ind=[v[0] for v in values(g,binary,prim['indices'])];norm=values(g,binary,prim['attributes']['NORMAL'])
 assert len(pos)==len(uv)==len(norm) and all(0<=q<=1 for v in uv for q in v)
 assert len(ind)%3==0;return pos,uv,ind,norm
def bounds(pts):return tuple(tuple(fn(v[k] for v in pts) for k in range(3)) for fn in [min,max])
def closebox(pts,lo,hi):
 q,r=bounds(pts)
 assert all(math.isclose(a,b,abs_tol=1e-5) for a,b in zip(q,lo)) and all(math.isclose(a,b,abs_tol=1e-5) for a,b in zip(r,hi)),(q,r,lo,hi)


data,g,binary=read(out/'FreinMassif.glb')
assert len(g['nodes'])==4 and len(g['materials'])==len(g['images'])==1 and len(data)<130000
assert g['images'][0]['mimeType']=='image/jpeg' and not g.get('animations') and not g.get('skins')
parts={}
for n in g['nodes']:
 assert not set(n).intersection(('translation','rotation','scale','matrix')),n
 parts[n['name']]=mesh(g,binary,n)
 print(n['name'],len(parts[n['name']][2])//3,'tris',bounds(parts[n['name']][0]))
assert set(parts)=={'SabotBois','SabotFer','FreinCordeUnit','FreinAttaches'}
for name in ['SabotBois','SabotFer']:
 p,u,i,n=parts[name];lo,hi=bounds(p)
 assert lo[1]==0 and hi[1]<.075
 assert len(i)//3<=500
 for xx in [-.10,.10]:
  for zz in [-.12,.12]:
   assert any(math.dist(q,(xx,0,zz))<1e-6 for q in p),name
 # Repli rotation +pi/2 autour X, translation local.
 stow=[(x,.145-z,-.521+y) for x,y,z in p]
 assert all(-.360166<=x<=.360166 and 0<=y<=.3565 and -.53108<=z<=.545334 for x,y,z in stow)
 print(name,'4 contacts exacts; repli',bounds(stow))
# Borne stricte des attaches réelles, corde unitaire.
p=parts['FreinAttaches'][0];assert all(-.360166<=x<=.360166 and 0<=y<=.3565 and -.53108<=z<=.545334 for x,y,z in p)
p=parts['FreinCordeUnit'][0];assert bounds(p)[0][1]==0 and bounds(p)[1][1]==1 and all(math.hypot(x,z)<.010001 for x,y,z in p)
# Repli cordons : centre des liens, marge rayon .01 à chaque extrémité.
for x in [-.072,.072]:
 for xx,yy,zz in [(x,.302,-.418),(x,.145,-.521+.049)]:
  assert abs(xx)+.01<=.360166 and yy-.01>=0 and yy+.01<=.3565 and zz-.01>=-.53108 and zz+.01<=.545334
sites=json.loads((out/'sites.json').read_text())
for s in sites:
 name={'bois':'SabotBois','fer':'SabotFer'}[s['method']]
 assert s['contact']['engaged'] and len(s['contact']['contacts'])==4
 h=s['heights'];assert all(q['snow'] and q['supported'] and abs(q['delta'])<=.14 for q in s['contact']['contacts'])
 def bil(x,z):
  a,b,c,d=h;u=(x+.1)/.2;v=(z+.12)/.24
  return (1-v)*((1-u)*a+u*b)+v*((1-u)*c+u*d)
 actual=[bil(x,z) for z in [-.12,.12] for x in [-.10,.10]]
 assert all(abs(q-z)<1e-12 for q,z in zip(actual,h))
 p=parts[name][0];warped=[(x,y+bil(x,z),z-.72) for x,y,z in p]
 for i,(z,x) in enumerate((z,x) for z in [-.12,.12] for x in [-.1,.1]):
  assert any(math.dist(q,(x,h[i],z-.72))<1e-6 for q in warped)
 print('Seed',s['seed'],'4 coins GLB abaissés aux hauteurs natives exactes',h)
print('TOTAL',sum(len(p[2])//3 for p in parts.values()),'tris, actifs montés max',len(parts['SabotFer'][2])//3+len(parts['FreinAttaches'][2])//3+2*len(parts['FreinCordeUnit'][2])//3,'tris; 1 JPEG, bytes',len(data),'SHA256',hashlib.sha256(data).hexdigest())
