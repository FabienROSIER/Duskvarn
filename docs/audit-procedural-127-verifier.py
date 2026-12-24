"""Audit read-only of exact cfe5 source. Does not enter renderer or mutate repo.
Run from repository root: python docs/audit-procedural-127-verifier.py
"""
import subprocess,hashlib,struct,json,base64
ref='cfe5ab639074b4434c22175d69dc79f113561ca5'
def get(f):return subprocess.check_output(['git','show',ref+':'+f])
def parse(b):
 l=struct.unpack_from('<I',b,12)[0]
 return json.loads(b[20:20+l]),b[28+l:]
b=get('src/assets/rivage.glb');j,blob=parse(b)
d=get('src/rivage-resources-data.ts').decode();data=json.loads(d.split('export const data = ',1)[1].rsplit(' as const;',1)[0])
sha=hashlib.sha256(b).hexdigest()
print('Rivage.glb',sha);assert sha in d.splitlines()[0]
for name,attrs in data.items():
 mesh=next(x for x in j['meshes'] if x['name']==name);p,=mesh['primitives'];node=next(x for x in j['nodes'] if x['name']==name)
 assert all(k not in node for k in ('translation','rotation','scale','matrix'))
 for key,idx in dict(p['attributes'],index=p['indices']).items():
  a=j['accessors'][idx];v=j['bufferViews'][a['bufferView']]
  assert blob[v['byteOffset']:v['byteOffset']+v['byteLength']]==base64.b64decode(attrs[key][-1]),(name,key)
 print(name,j['accessors'][p['indices']]['count']//3,'triangles / exact accessor bytes')
print('Rivage.blend',hashlib.sha256(get('art/rivage/Rivage.blend')).hexdigest())
q,rb=parse(get('src/assets/rivage-restant.glb'))
for name in ('wall','hearth','frame','canvas','flame','cliff','ashlar','plank','wreck'):
 n=next(n for n in j['nodes'] if n['name']==name);m=next(n for n in q['nodes'] if n['name']==name)
 p=j['meshes'][n['mesh']]['primitives'][0];w=q['meshes'][m['mesh']]['primitives'][0]
 for key,idx in dict(p['attributes'],index=p['indices']).items():
  a=j['accessors'][idx];v=j['bufferViews'][a['bufferView']];aa=q['accessors'][dict(w['attributes'],index=w['indices'])[key]];vv=q['bufferViews'][aa['bufferView']]
  assert blob[v['byteOffset']:v['byteOffset']+v['byteLength']]==rb[vv['byteOffset']:vv['byteOffset']+vv['byteLength']]
 print('Rivage network fallback',name,'authored source exact accessors')
render=get('src/render.ts').decode();shoal=get('src/shoal-visual.ts').decode()
assert "const shoalModels={basalt:rivageBakedGeometry('basalt'),bent:rivageBakedGeometry('bent')}" in render
assert 'makeShoalVisual(s.seed,detail,shoalModels)' in render
assert 'models?.basalt??basaltSliver()' in shoal and 'models?.bent??bentTuft()' in shoal
calls=subprocess.check_output(['git','grep','-n','makeShoalVisual(',ref,'--','src']).decode().splitlines()
assert len(calls)==2, calls
print('Production showShoal call always supplies both baked authored models; optional procedural branch is not used.')
old=subprocess.check_output(['git','grep','-n','renforts()',ref,'--','src']).decode().splitlines()
assert len(old)==1 and 'src/renforts.ts:' in old[0]
print('Legacy renforts() declaration only, no production invocation.')
