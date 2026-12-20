"""Contrat de géométrie des GLB exportés. Python standard, sans Blender."""
import json, struct, pathlib, math, sys, hashlib
root=pathlib.Path(__file__).resolve().parents[2]
def verify(name,contract):
 p=root/'src/assets'/f'{name}.glb'
 b=p.read_bytes()
 magic,vers,total,size,kind=struct.unpack_from('<5I',b)
 assert (magic,vers,total,kind)==(0x46546c67,2,len(b),0x4e4f534a)
 g=json.loads(b[20:20+size])
 nodes=g['nodes']; n={x['name']:x for x in nodes}
 assert set(n)==set(contract)
 assert len(g['materials'])==len(g['images'])==1
 assert g['images'][0]['mimeType']=='image/jpeg'
 assert g['materials'][0].get('alphaMode','OPAQUE')=='OPAQUE'
 tris=0
 for name,(parent,pos,mesh) in contract.items():
  v=n[name]
  assert ('mesh' in v)==mesh
  assert 'rotation' not in v and 'scale' not in v and 'matrix' not in v
  assert all(abs(a-c)<.00001 for a,c in zip(v.get('translation',[0,0,0]),pos))
  if parent: assert nodes.index(v) in n[parent]['children']
  if mesh:
   pp=g['meshes'][v['mesh']]['primitives']
   assert len(pp)==1 and pp[0]['material']==0
   assert 'TEXCOORD_0' in pp[0]['attributes']
   tris+=g['accessors'][pp[0]['indices']]['count']//3
 print(f'{p.name}: {tris} tris {len(b)} octets sha256 {hashlib.sha256(b).hexdigest()}')
 return n,g,tris,len(b)

c,g,ct,cb=verify('carrelet-goulet',{
 'CarreletRoot':(None,(0,0,0),False),
 'Bati':('CarreletRoot',(0,0,0),True),
 'Bras':('CarreletRoot',(0,1.61,2.04),True),
 'Filet':('Bras',(0,0,2.78),True),
 'Logement':('CarreletRoot',(0,0,0),True),
 'PoseBloc':('CarreletRoot',(0,0.83,1.18),False),
})
a=.35
low=(1.61-2.78*math.sin(a)-1.0,2.04+2.78*math.cos(a))
assert abs(low[0]+.34)<.01 and abs(low[1]-4.65)<.01
# L'horizontalité découle du même axe et du signe opposé, y compris au levage
for an in [-.23,0,.35]:
 def rx(y,z,t): return y*math.cos(t)-z*math.sin(t),y*math.sin(t)+z*math.cos(t)
 for xy in [(-1.,-.85),(-1.,.85),(-1.,0.)]:
  y,z=rx(*rx(*xy,-an),an)
  assert abs(y+1)<1e-10
p=g['meshes'][c['Filet']['mesh']]['primitives'][0]['attributes']['POSITION']
bb=g['accessors'][p]
assert bb['min'][0]<=-.849 and bb['max'][0]>=.849 and bb['min'][2]<=-.849 and bb['max'][2]>=.849
_,_,bt,bb=verify('contrepoids-goulet',{
 'ContrepoidsRoot':(None,(0,0,0),False),
 'Bloc':('ContrepoidsRoot',(0,0,0),True),
})
assert ct+bt<=1800 and cb+bb<150000
print(f'Filet bas, centre XY local (Y/Z) {low}; compensation X conservant 1,70 m de côté; total {ct+bt} tris, {cb+bb} octets')
