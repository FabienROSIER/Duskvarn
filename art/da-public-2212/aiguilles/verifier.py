"""GLB format/empreinte, véritables points terrain et gabarit du tablier réemployable."""
import struct,json,hashlib,math,sys
from pathlib import Path
out=Path(__file__).parent
native=json.loads((out/'sites.json').read_text())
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
def within(pts,lo,hi):
 q,r=bounds(pts);assert all(a>=b-1e-5 for a,b in zip(q,lo)) and all(a<=b+1e-5 for a,b in zip(r,hi)),(q,r,lo,hi);return q,r
data,g,binary=read(out/'GestesGoulet.glb')
assert len(g['nodes'])==5 and len(g['materials'])==len(g['images'])==1 and len(data)<140000
assert g['images'][0]['mimeType']=='image/jpeg' and not g.get('animations') and not g.get('skins')
limits={'AiguillesLevierSocle':((-.2,-.26,-.2),(.2,.8,.2),130),'AiguillesLevierPoignee':((-.18,-.004,-.05),(.085,.675,.05),90),'AulnaieManivelle':((-.25,0,-.25),(.25,.89,.25),160),'AulnaieBorne':((-.25,0,-.25),(.25,.89,.25),100),'VeillemerCordage':((-.275,0,-.225),(.275,.26,.225),650)}
parts={};tri=0
for node in g['nodes']:
 name=node['name'];assert name in limits and not set(node).intersection(('translation','rotation','scale','matrix')),node
 pos,uv,ind,norm=mesh(g,binary,node);lo,hi,budget=limits[name]
 within(pos,lo,hi);assert len(ind)//3<=budget
 parts[name]=pos;tri+=len(ind)//3;print(name,len(ind)//3,'triangles',bounds(pos),'pivot identité')
lever=parts['AiguillesLevierSocle'];handle=parts['AiguillesLevierPoignee']
# Pose native visual hinge at (0,.72,.10), before or after actual open state. No collision change.
up=lever+[(x,y+.72,z+.10) for x,y,z in handle]
down=lever+[(-x,-y+.72,z+.10) for x,y,z in handle]
for pose in [up,down]:within(pose,(-.2,-.26,-.2),(.2,1.4,.2))
assert max(p[1] for p in up)-max(p[1] for p in down)>.5
assert native['footRelative']['min']>=-.26 and native['footRelative']['max']<=.11
print('POSE UP',bounds(up),'DOWN',bounds(down),'512 seeds appuis relatifs',native['footRelative'])
for s in native['seeds']:
 assert s['actionDistance']<2.1
 assert s['ground']-.26<=s['baseMin'] and s['ground']+.11>=s['baseMax']
 assert all(abs(p['ground']-.93)<1e-6 for p in [s['manivelle'],*s['bornes'],s['cordage']])
 # Cordage centered on x=0 spans ±.265; in Mare only x>=0 is deck. Use top .956 when digue exists:
 # lower ground .93 leaves .026 m difference under half prop, not obstacle; asset base thickness .045.
 b=s['bridge'];assert b['width']==17 and b['depth']==2.8 and b['top']==1.275
 print('seed',s['seed'],'lever ground',s['ground'],'oldTop',s['oldTop'],'deck samples',b['n'],'terrain higher',b['buried'],'near top',b['nearCoplanar'])
# Optional true artifact input, no duplicate GLB saved here.
if len(sys.argv)>1:
 d,dg,db=read(Path(sys.argv[1]));assert hashlib.sha256(d).hexdigest()=='1e0df9e94df170249cc27708ba3a994bfff99778604df9cde6a1686de08046ef'
 n=next(n for n in dg['nodes'] if n['name']=='DigueOseraie');pos,_,ind,_=mesh(dg,db,n);lo,hi=bounds(pos)
 assert all(abs(a-b)<1e-5 for a,b in zip(lo,(-8.5,-.17,-1.4))) and all(abs(a-b)<1e-5 for a,b in zip(hi,(8.5,0,1.4)))
 assert len(ind)//3==732
 print('DigueOseraie existing Blender exact, reusable at Aiguilles center & y1.275, no duplicate.')
else:print('Optional artifact input omitted; reuse geometry not reverified in this run.')
assert tri<1100
print('TOTAL',tri,'tris, 5 primitives / 1 matter / 1 JPEG, bytes',len(data),'SHA256',hashlib.sha256(data).hexdigest())
