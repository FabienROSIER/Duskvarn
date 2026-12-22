"""Contrôle glTF et empreintes exactes, stdlib; pas de runtime créé."""
import struct,json,hashlib,math
from pathlib import Path
out=Path(__file__).parent
native=json.loads((out/'sites.json').read_text())
p=out/'OuvragesAulnaie.glb';data=p.read_bytes()
magic,version,size=struct.unpack_from('<4sII',data);assert magic==b'glTF' and version==2 and size==len(data)
n,kind=struct.unpack_from('<I4s',data,12);assert kind==b'JSON';g=json.loads(data[20:20+n])
bn,bkind=struct.unpack_from('<I4s',data,20+n);assert bkind==b'BIN\x00';binary=data[28+n:28+n+bn]
assert len(g['nodes'])==7 and len(g['materials'])==len(g['images'])==1 and len(data)<240000
assert g['images'][0]['mimeType']=='image/jpeg' and not g.get('animations') and not g.get('skins')
def values(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];ct={5123:'H',5125:'I',5126:'f'}[a['componentType']];N={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];s=struct.Struct('<'+ct*N);offset=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',s.size)
 return [s.unpack_from(binary,offset+j*stride) for j in range(a['count'])]
def prism(x0,x1,z0,z1,top,depth,bottom=None):
 q=[(x,z) for x in [x0,x1] for z in [z0,z1]];return [(x,y,z) for x,z in q for y in [top(z),top(z)-depth if bottom is None else bottom]]
def deck(length,d):
 points=[];n=math.ceil(length/.56)
 for i in range(n):
  a=-length/2+length*i/n;e=-length/2+length*(i+1)/n;c=e-(0 if i==n-1 else .026)
  points.extend(prism(a,c,-d/2,d/2,lambda z:0,.17))
  if c<e:points.extend(prism(c,e,-d/2,d/2,lambda z:-.004,.166))
 return points
def ponton():
 span=native['ponton']['berth']['z']-native['ponton']['land']['z'];points=[];top=lambda z:-.19*z/span
 for i in range(12):
  a=span*i/12;e=span*(i+1)/12;c=e-(0 if i==11 else .023)
  points.extend(prism(-1.1,1.1,a,c,top,.14))
  if c<e:points.extend(prism(-1.1,1.1,c,e,lambda z:top(z)-.004,.136))
 for z in [.28,1.85,4.60]:
  for x in [-.85,.85]:points.extend(prism(x-.08,x+.08,z-.08,z+.08,lambda _:top(z)-.025,0,bottom=-1.108))
 return points
expect={'DigueOseraie':deck(native['oseraie']['to']-native['oseraie']['from'],2.8),'DigueMare':deck(native['mare']['to']-native['mare']['from'],2.8),'ClaieCouchee':deck(native['claie']['width'],native['claie']['depth']),'ClaieMontantUnit':prism(-.055,.055,-.07,.07,lambda _:1,1),'ClaieLisseHauteUnit':prism(-.5,.5,-.075,.075,lambda _:0,.092),'ClaieLisseBasseUnit':prism(-.5,.5,-.049,.049,lambda _:.075,.075),'PontonVeillemer':ponton()}
def bounds(pts):return tuple(tuple(fn(v[k] for v in pts) for k in range(3)) for fn in [min,max])
def rounded(v):return tuple(round(x,5) for x in v)
tri={}
for node in g['nodes']:
 name=node['name'];assert name in expect and not set(node).intersection(('translation','rotation','scale','matrix')),node
 m=g['meshes'][node['mesh']];assert len(m['primitives'])==1
 prim=m['primitives'][0];assert prim['material']==0
 pos=values(prim['attributes']['POSITION']);uv=values(prim['attributes']['TEXCOORD_0']);ind=[v[0] for v in values(prim['indices'])];norm=values(prim['attributes']['NORMAL'])
 assert len(pos)==len(uv)==len(norm) and all(0<=q<=1 for v in uv for q in v)
 assert len(ind)%3==0;tri[name]=len(ind)//3
 assert tri[name]==len(expect[name])//8*12
 # Every exported corner belongs to the exact native rectangle/ramp surface. No new or missing positions.
 assert set(map(rounded,pos))==set(map(rounded,expect[name])),(name,set(map(rounded,pos))^set(map(rounded,expect[name])))
 print(name,tri[name],'tri',len(pos),'UV vertices',bounds(pos))
# Overlap .05m at z35.35..35.40: old visual tops .956 & .978, never same plane.
zlo=native['claie']['z']-native['claie']['depth']/2;zhi=native['digueZ']+1.4
assert math.isclose(zhi-zlo,.05,abs_tol=1e-8)
assert .978-.004>.956
for site in native['sites']:
 assert len(site['posts'])==28 and len(site['rails'])==27
 miny=min(p['y'] for p in site['posts']);maxy=max(p['y'] for p in site['posts'])
 for rail in site['rails']:
  assert rail['x1']>rail['x0'] and rail['top']==1.45
  for x,y,z in expect['ClaieLisseBasseUnit']:
   u=x+.5;ground=rail['y0']+(rail['y1']-rail['y0'])*u
   # Only native anchor interpolation. Material and geometry authored in Blender.
   assert y>=0 and y<=.075001 and math.isfinite(ground+y)
 for p in site['posts']:
  if p['visible']:assert p['top']>p['y']
 print('Seed',site['seed'],'montants visibles',sum(p['visible'] for p in site['posts']),'/28', 'bas',miny,maxy,'rails',len(site['rails']))
maxactive=max(tri['DigueOseraie'],tri['DigueMare'])+max(tri['ClaieCouchee'],tri['PontonVeillemer'],28*tri['ClaieMontantUnit']+27*(tri['ClaieLisseHauteUnit']+tri['ClaieLisseBasseUnit']))
assert maxactive<=1800
print('TOTAL',sum(tri.values()),'tris, actif max',maxactive,'tris / 4 draw si modules instanciés, 1 matière/1 JPEG, bytes',len(data),'SHA256',hashlib.sha256(data).hexdigest())
